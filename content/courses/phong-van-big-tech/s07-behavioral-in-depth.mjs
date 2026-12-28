/**
 * phong-van-big-tech — Chapter 7 — Behavioral in depth / Chương 7 — Behavioral đi sâu
 * Mọi nhân vật, website và sự cố trong ví dụ (Minh, notes.example, TaskHub, LabFlow) là tưởng tượng.
 * GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 7 — Behavioral in depth|||Chương 7 — Behavioral đi sâu",
  description: "Câu chuyện thật, có số liệu, đúng văn hoá từng hãng.",
  lessons: [
    {
      title: "7.1 — If you took IT Interview Prep: STAR recapped, what big tech digs for|||7.1 — Nếu đã học IT Interview Prep: nhắc lại STAR, big tech đào sâu cái gì",
      slug: "pvbt-7-1-neu-da-hoc-star",
      type: "LESSON",
      isFreePreview: true,
      description: "Đi sâu vượt khỏi STAR cơ bản của IT Interview Prep: thang hỏi xoáy năm tầng, cách trình bày phạm vi ảnh hưởng cùng con số kiểm được không bịa, và bộ công cụ chạy thật để tự kiểm độ sâu câu chuyện trước vòng behavioral ở big tech.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1 · Behavioral in depth</span>
<h2>STAR gets you past the opening two minutes — big-tech behavioral loops score what survives five layers of cross-examination</h2>
<p class="lead">If you already finished the behavioral chapters of <a href="/courses/interview-prep">IT Interview Prep</a>, you know how to shape a real story into Situation, Task, Action, Result, and Lesson. In big-tech and regional-product loops, that two-minute STAR answer is only the <strong>opening slide</strong>: interviewers spend the next 8 to 12 minutes drilling five layers deep into your rejected options, verification data, friction, scope of impact, and durable mechanisms. By the end of this lesson, you will know exactly what big tech probes beyond basic STAR and how to audit your own stories with runnable scripts.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<h3>1. What you already built in IT Interview Prep — and the three shifts big tech adds</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2 — STAR stories from your projects</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-3-4-ngan-hang">IT Interview Prep 3.4 — Bank of 30 behavioral questions</a> (alongside <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">2.3 Incidents &amp; failures</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-1-nhom">3.1 Teamwork &amp; conflict</a>, and <a href="/courses/interview-prep/learn?lessonSlug=pv-3-2-ap-luc">3.2 Pressure &amp; deadlines</a>): the four STAR boxes plus Lesson, the 15/10/55/15/5% time split, saying "I" for your own actions instead of hiding behind "we", tracing numbers to real logs/Git, and matching 6–8 base stories to 30 common prompts. We do <strong>not</strong> re-teach those basics or reuse their 502 Dockerfile example here; this lesson focuses strictly on what big-tech behavioral rounds add on top.</p></div>

<p><strong>Everyday analogy:</strong> a standard Vietnamese junior behavioral screen feels like <strong>handing in a clean one-page project summary</strong> — if the four sections are clear and honest, you pass. A big-tech behavioral loop feels like <strong>defending your capstone project in front of a five-round review panel</strong>: your two-minute STAR summary merely puts the case on the table, and the real grade comes from whether your reasoning holds up when the panel cross-examines every decision, number, and trade-off.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 3 · Rubric &amp; Level</span><span class="lz-v"><strong>Company Rubrics &amp; Level Calibration:</strong> evidence packets mapped to official company competencies (such as Amazon Leadership Principles or Google structured attributes) directly influence both hire/no-hire and level placement (previewed here; drilled in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">7.2</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">7.3</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Scope &amp; Proof</span><span class="lz-v"><strong>Scope, Ambiguity &amp; Verifiable Metrics:</strong> proving how large the problem space was, how you measured before/after from real artifacts (logs, Git, tickets), and what durable guardrail outlived your manual fix.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · Five-Level Probe</span><span class="lz-v"><strong>Five-Level Cross-Examination:</strong> surviving 8–12 minutes of targeted follow-ups on rejected alternatives, data verification, resistance/edge-case failures, and 10× hindsight without contradicting yourself.</span></div>
<div class="lz-layer"><span class="lz-k">Base · Already Owned</span><span class="lz-v"><strong>STAR Foundations (<a href="/courses/interview-prep">IT Interview Prep Ch2–Ch3</a>):</strong> clean ~2-minute STAR+L structure, "I" vs "we" clarity, honest baseline stories, and recognizing disguised behavioral questions.</span></div>
</div>

<p>Compare the two behavioral bars side by side before we dive into the five-level probing ladder:</p>

<table>
<thead>
<tr><th>Dimension</th><th>Junior / VN Screen (<a href="/courses/interview-prep">IT Interview Prep Ch2–Ch3</a>)</th><th>Big-Tech Behavioral Loop (This Chapter)</th></tr>
</thead>
<tbody>
<tr><td><strong>Time spent per story</strong></td><td>Usually 2–4 minutes: one crisp STAR answer plus 1–2 quick clarifying questions.</td><td>Often 10–15 minutes on a <em>single</em> story: ~2 minutes opening anchor + 8–12 minutes of structured five-level drilling.</td></tr>
<tr><td><strong>Primary filter</strong></td><td>Did you actually do real work, communicate clearly, and take ownership without blaming teammates?</td><td>How do you make decisions under ambiguity, weigh trade-offs with data, handle pushback, and prevent repeat failure classes?</td></tr>
<tr><td><strong>What counts as "Result"</strong></td><td>A concrete finish ("fixed the bug", "delivered the sprint", "recovered in 7 minutes").</td><td>Verifiable before/after delta + blast-radius boundary + a <strong>durable mechanism</strong> (code check, automation, sandbox, monitor) rather than "I promised to be careful".</td></tr>
<tr><td><strong>Role in leveling</strong></td><td>Mostly a culture/attitude pass-or-fail check once technical rounds look good.</td><td>Major signal for <strong>leveling</strong> (Intern vs New Grad vs Mid-Level — see <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Lesson 1.8</a>): narrow solo fixes signal entry level; ambiguous cross-component mechanisms signal higher scope.</td></tr>
<tr><td><strong>How notes are written</strong></td><td>Short impressions ("communicates well, seems proactive").</td><td>Detailed written evidence: verbatim quotes, concrete decisions, metrics, follow-up gaps — read later by people who were <em>not</em> in the room (debrief / hiring committee).</td></tr>
<tr><td><strong>Story bank size</strong></td><td>6–8 base stories covering general themes.</td><td>10–12 deep stories mapped to company principles, each backed by an artifact sheet so you survive Level 3–5 probes cleanly (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Lesson 7.4</a>).</td></tr>
</tbody>
</table>

<p>Notice how Chapter 7 divides the work cleanly so nothing overlaps: this lesson (<strong>7.1</strong>) bridges basic STAR into big-tech depth — the five-level probing ladder, scope/impact calibration, and honest evidence linting. Next, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Lesson 7.2</a> maps real stories to all 16 Amazon Leadership Principles; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">Lesson 7.3</a> covers Googleyness, Microsoft growth mindset, and other official company cultures; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Lesson 7.4</a> builds your full 12-story matrix and partner rehearsal protocol; and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-4-mock-behavioral">Lesson 11.4</a> puts everything under a full timed English behavioral mock.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — memorizing a 5-minute scripted monologue instead of a 2-minute probing anchor.</strong> Many candidates think "big tech wants more depth" means talking nonstop for five minutes. The opposite is true: a 5-minute monologue starves the interviewer of time to ask the specific follow-ups their rubric requires, sounds rehearsed, and collapses the moment they interrupt you at 1:30. Keep your opening STAR tight (1.5–2.5 minutes) and treat the follow-ups as the main event where you earn high scores.</p></div>

<h3>2. Five-level probing: the cross-examination ladder behind every single question</h3>
<p><strong>Everyday analogy:</strong> five-level probing is like a <strong>financial auditor walking down a ledger line by line</strong>. The auditor is not asking "where is the receipt for line 4?" because they dislike you; they ask because anyone can write a clean summary line, whereas only the person who actually ran the account can explain the invoice, the rejected vendor quote, and the accounting rule changed afterward.</p>

<p>When a big-tech interviewer hears your opening STAR, they climb a predictable five-level ladder. Watch what each level checks:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Level 1 — Opening STAR Anchor (What actually happened?)</div><div class="lz-nsub">Separates context from your exact personal role ("I" vs "we") in ~2 minutes. Establishes the stakes, constraints, and outcome cleanly without rambling.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Level 2 — Alternatives &amp; Trade-offs (Why X instead of Y or Z?)</div><div class="lz-nsub">Tests whether you blindly followed instructions or evaluated options. Expect: <em>"What other approaches did you consider, and why did you reject them?"</em></div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Level 3 — Verification &amp; Hard Data (How did you know it worked?)</div><div class="lz-nsub">Tests rigor and honesty. Expect: <em>"What metric or log proved the root cause? How did you rule out competing hypotheses? Where did that number come from?"</em></div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Level 4 — Friction, Pushback &amp; Edge Cases (Where did it hurt or break?)</div><div class="lz-nsub">Tests resilience and realism. Expect: <em>"What went wrong during rollout? Who disagreed with you? What corner case broke your first fix?"</em></div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Level 5 — Durable Mechanism &amp; 10× Hindsight (What permanently changed?)</div><div class="lz-nsub">Tests ownership and system thinking. Expect: <em>"How do you guarantee this never recurs when you are away? If traffic or team size grew 10×, what part of your design fails first?"</em></div></div></div>
</div>

<p>Here is how a single 12-minute behavioral question unfolds on the clock when you pace it correctly:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0:00 – 2:00</span><span class="lz-t">Crisp STAR Anchor</span><span class="lz-d">Deliver S/T/A/R cleanly (~200–300 words) and stop. Invite follow-ups with a calm pause.</span></div>
<div class="lz-step"><span class="lz-k">2:00 – 5:00</span><span class="lz-t">Trade-off Probe (L2)</span><span class="lz-d">Name 2 options you rejected and the exact constraint (cost, RAM, latency, risk) that decided it.</span></div>
<div class="lz-step"><span class="lz-k">5:00 – 8:00</span><span class="lz-t">Evidence Probe (L3)</span><span class="lz-d">Cite real logs, measurements, or test runs — never guess a metric you did not observe.</span></div>
<div class="lz-step"><span class="lz-k">8:00 – 10:30</span><span class="lz-t">Friction Probe (L4)</span><span class="lz-d">Share a real surprise, false lead, or pushback candidly and how you adjusted without ego.</span></div>
<div class="lz-step"><span class="lz-k">10:30 – 12:00</span><span class="lz-t">Mechanism &amp; 10× (L5)</span><span class="lz-d">Name the automated guardrail you left behind and the next bottleneck if scale multiplied 10×.</span></div>
</div>

<h4>A full 5-level probing transcript from a sample project (<code>notes.example</code> LLM gateway)</h4>
<p>Read how a sample production engineering task from <code>notes.example</code> (routing multiple LLM providers and enforcing cost caps, an invented system used here to show the depth interviewers expect) survives all five probing levels. Pay attention to how short and concrete each reply is:</p>

<pre><code class="language-text">PROMPT: "Tell me about a time you solved an ambiguous technical problem where the obvious fix would not have worked."

[L1 - OPENING STAR ANCHOR (~1 min 45 sec)]
S: On my personal web platform notes.example, multiple AI features called LLM APIs.
   I had to keep them reliable and prevent runaway bills while running on a single VPS
   and using multiple upstream providers with inconsistent behavior.
T: I needed to unify all LLM calls behind one gateway that could fail over cleanly
   and enforce hard cost protection without breaking user-facing chat.
A: I routed every AI call through a single OpenAI-compatible gateway (plus an Anthropic
   Messages path for image chat) and mapped models by task via environment variables
   instead of hardcoding per module. I added a 3-provider fallback chain with a circuit
   breaker (10-minute cooldown on 401/403, probing every 30 seconds), default per-user
   daily token caps, a two-tier daily budget (soft cap stops background jobs, hard cap
   stops all calls), and set scheduled background AI jobs to OFF by default.
R: Upstream auth failures fail over within the same request instead of showing errors
   to the user, accidental morning background spend stopped completely after defaulting
   jobs OFF, and switching models for any task now needs only an env-var change.

[L2 - ALTERNATIVES &amp; TRADE-OFFS]
Q: "Why map models by task in env vars instead of picking one cheapest model everywhere?"
A: I considered using one low-priced model globally. In real gateway measurements,
   a model that looked cheaper on single-turn list pricing actually cost multiple times
   more inside tool-calling agent loops because the upstream wrapped thousands of hidden
   tokens per loop, and reasoning models billed hidden reasoning_tokens. Separating
   machine-read background tasks from user-facing tasks let me control cost and quality
   independently without editing code.

[L3 - DATA &amp; VERIFICATION]
Q: "How did you verify those cost and reliability findings rather than assuming them?"
A: I logged estimated per-call spend as an anomaly ledger and inspected actual token
   usage across multi-step tool loops and streaming responses. That measurement caught
   three concrete surprises: one provider ignored max_tokens and returned tens of times
   more output (rendering caps useless, so I removed it); one provider returned "fake
   streaming" (hundreds of chunks in the same millisecond); and an "Upstream stream
   ended without a terminal response event" error turned out to be load contention from
   a concurrent benchmark, not a broken model - re-running under quiet load succeeded.

[L4 - FRICTION / FAILURE MODE]
Q: "What actually went wrong before you got those guardrails right?"
A: Earlier, a forgotten environment variable caused a scheduled morning AI job to keep
   generating posts and accruing spend automatically. Also, I nearly misclassified that
   concurrent-load stream error as a broken model until I checked what else was running.
   And because Cloudflare times out requests around 100-125 seconds (HTTP 524), long AI
   tasks could not sit behind a synchronous HTTP request.

[L5 - DURABLE MECHANISM &amp; 10x HINDSIGHT]
Q: "What guarantees those failures do not return, and what breaks first at 10x scale?"
A: Background AI jobs now default to OFF in code, per-user token caps have built-in code
   defaults even if env vars are missing, and rate limiting counts user questions per
   minute/day/IP rather than inner tool loops. At 10x scale, an in-process circuit
   breaker and estimated single-node ledger would drift across multiple backend replicas;
   I would move circuit state and budget counters into atomic Redis keys and alert on
   exact provider billing exports alongside our estimate ledger.</code></pre>

<p>Notice two powerful things in that transcript: (1) not a single user count or revenue number was invented, yet every layer drips with real engineering signal; and (2) you can link the underlying architecture directly to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-6-3-llm-app-design">Lesson 6.3 (LLM application design)</a> and <a href="/courses/llm-apps">Building AI Apps with LLMs</a> if an interviewer wants to go technical.</p>

<h4>Run it yourself (Demo 1): Auditing 5-Level Probe Depth</h4>
<p>Run <code>node chay/pvbt-7-1-neu-da-hoc-star/01-five-level-probe-auditor.mjs</code> on your machine to see how a deterministic training rubric separates a basic STAR answer (breaks at Level 2) from a mid-surface answer (breaks at Level 4) and a 5-level big-tech answer:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-five-level-probe-auditor.mjs</span>
<span class="tok-comment">// Audits behavioral interview answers against the 5-level big-tech probing ladder.</span>
<span class="tok-comment">// Note: [SYNTHETIC TRAINING RUBRIC] for self-practice; not any company's internal rule.</span>

import assert from 'node:assert/strict';

const LEVELS = [
  { key: 'l1_star_anchor', label: 'L1 Opening STAR Anchor' },
  { key: 'l2_alternatives', label: 'L2 Alternatives &amp; Trade-offs' },
  { key: 'l3_verification', label: 'L3 Data &amp; Verification' },
  { key: 'l4_friction', label: 'L4 Friction / Failure Mode' },
  { key: 'l5_mechanism', label: 'L5 Durable Mechanism &amp; Hindsight' },
];

function auditProbeDepth(candidate) {
  let cleared = 0;
  let firstBreak = 'NONE';
  const breakdown = [];

  for (let i = 0; i &lt; LEVELS.length; i++) {
    const lv = LEVELS[i];
    const ok = Boolean(candidate.layers[lv.key]);
    if (ok &amp;&amp; firstBreak === 'NONE') {
      cleared++;
    } else if (!ok &amp;&amp; firstBreak === 'NONE') {
      firstBreak = lv.label;
    }
    breakdown.push((ok ? '[PASS] ' : '[MISS] ') + lv.label);
  }

  let verdict = 'NO_SIGNAL_YET';
  if (cleared === 5) verdict = 'BIG_TECH_READY (cleared all 5 probe layers)';
  else if (cleared &gt;= 3) verdict = 'BORDERLINE_MID (holds to L3, stalls on friction/mechanism)';
  else if (cleared &gt;= 1) verdict = 'BASIC_STAR_ONLY (passes opening, collapses on follow-ups)';

  return {
    name: candidate.name,
    story: candidate.story,
    cleared,
    total: LEVELS.length,
    firstBreak,
    verdict,
    breakdown,
  };
}

const candidates = [
  {
    name: 'Answer A (Basic STAR only)',
    story: 'Built LLM feature for personal site and added some limits',
    layers: {
      l1_star_anchor: true,
      l2_alternatives: false,
      l3_verification: false,
      l4_friction: false,
      l5_mechanism: false,
    },
  },
  {
    name: 'Answer B (Solid technical, stalls on friction &amp; mechanism)',
    story: 'Added multi-provider LLM fallback and daily token cap on notes.example',
    layers: {
      l1_star_anchor: true,
      l2_alternatives: true,
      l3_verification: true,
      l4_friction: false,
      l5_mechanism: false,
    },
  },
  {
    name: 'Answer C (5-level ready: notes.example LLM gateway &amp; cost caps)',
    story: 'Unified LLM gateway: task-&gt;model map, 3-provider fallback, 2-tier daily budget, background jobs default OFF',
    layers: {
      l1_star_anchor: true,
      l2_alternatives: true,
      l3_verification: true,
      l4_friction: true,
      l5_mechanism: true,
    },
  },
];

const results = candidates.map(auditProbeDepth);

<span class="tok-comment">// --- Unit assertions (6 checks) ---</span>
assert.equal(results[0].cleared, 1);
assert.equal(results[0].firstBreak, 'L2 Alternatives &amp; Trade-offs');
assert.equal(results[1].cleared, 3);
assert.equal(results[1].firstBreak, 'L4 Friction / Failure Mode');
assert.equal(results[2].cleared, 5);
assert.equal(results[2].firstBreak, 'NONE');

console.log('Unit tests: OK 6/6');
console.log('');
console.log('=== [TRAINING AUDIT] 5-LEVEL BEHAVIORAL PROBE DEPTH ===');
for (const r of results) {
  console.log('Candidate   : ' + r.name);
  console.log('Story       : ' + r.story);
  console.log('Depth       : ' + r.cleared + '/' + r.total + ' | First break: ' + r.firstBreak);
  console.log('Verdict     : ' + r.verdict);
  for (const line of r.breakdown) {
    console.log('  ' + line);
  }
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 6/6

=== [TRAINING AUDIT] 5-LEVEL BEHAVIORAL PROBE DEPTH ===
Candidate   : Answer A (Basic STAR only)
Story       : Built LLM feature for personal site and added some limits
Depth       : 1/5 | First break: L2 Alternatives &amp; Trade-offs
Verdict     : BASIC_STAR_ONLY (passes opening, collapses on follow-ups)
  [PASS] L1 Opening STAR Anchor
  [MISS] L2 Alternatives &amp; Trade-offs
  [MISS] L3 Data &amp; Verification
  [MISS] L4 Friction / Failure Mode
  [MISS] L5 Durable Mechanism &amp; Hindsight

Candidate   : Answer B (Solid technical, stalls on friction &amp; mechanism)
Story       : Added multi-provider LLM fallback and daily token cap on notes.example
Depth       : 3/5 | First break: L4 Friction / Failure Mode
Verdict     : BORDERLINE_MID (holds to L3, stalls on friction/mechanism)
  [PASS] L1 Opening STAR Anchor
  [PASS] L2 Alternatives &amp; Trade-offs
  [PASS] L3 Data &amp; Verification
  [MISS] L4 Friction / Failure Mode
  [MISS] L5 Durable Mechanism &amp; Hindsight

Candidate   : Answer C (5-level ready: notes.example LLM gateway &amp; cost caps)
Story       : Unified LLM gateway: task-&gt;model map, 3-provider fallback, 2-tier daily budget, background jobs default OFF
Depth       : 5/5 | First break: NONE
Verdict     : BIG_TECH_READY (cleared all 5 probe layers)
  [PASS] L1 Opening STAR Anchor
  [PASS] L2 Alternatives &amp; Trade-offs
  [PASS] L3 Data &amp; Verification
  [PASS] L4 Friction / Failure Mode
  [PASS] L5 Durable Mechanism &amp; Hindsight</div>

<p>Measured on the authoring machine (macOS arm64, Node.js v26.8.1). Notice the crucial design of <code>auditProbeDepth</code>: a story's effective depth stops at its <strong>first break</strong>. You cannot skip straight to Level 5 ("I built a great system") if you collapse at Level 2 when asked why you chose that design over simpler alternatives.</p>

<h3>3. Scope, impact, and verifiable numbers — without fabricating a single user</h3>
<p><strong>Everyday analogy:</strong> imagine three people all saying <em>"I fixed a water pipe."</em> Person 1 tightened a dripping sink faucet in their own dorm room (clear problem, 1 person affected). Person 2 diagnosed why an entire floor lost pressure and coordinated the valve replacement (moderate ambiguity, whole floor affected). Person 3 added a pressure sensor and automatic shutoff valve so a burst pipe never floods the building basement again (systemic mechanism, multi-floor blast radius). Big-tech interviewers do not grade dramatic adjectives — they calibrate your <strong>scope</strong>, <strong>ambiguity</strong>, <strong>blast radius</strong>, and <strong>durability of the fix</strong>.</p>

<p>Here is how behavioral expectations scale across early-to-mid career levels (illustrative guide; always verify exact job descriptions on each company's official careers page):</p>

<table>
<thead>
<tr><th>Signal Axis</th><th>Intern / OJT Level</th><th>New Grad / Entry-Level (SDE I / L3)</th><th>Mid-Level (SDE II / L4)</th></tr>
</thead>
<tbody>
<tr><td><strong>Ambiguity handled</strong></td><td>Task is well-scoped; you unblock yourself, ask sharp clarifying questions, and deliver cleanly.</td><td>Problem has unclear edges (unknown bug cause, messy requirements); you scope options and pick with data.</td><td>Open-ended operational or architectural pain across multiple components; you define the problem and align others.</td></tr>
<tr><td><strong>Blast radius / Scope</strong></td><td>One feature, one module, or one capstone milestone (e.g., LabFlow booking validation).</td><td>One service, deploy pipeline, or shared workflow affecting a whole team or live single-node app.</td><td>Multiple services, release pipelines, or cross-team dependencies (e.g., unified LLM gateway or agent orchestration).</td></tr>
<tr><td><strong>Metric proof</strong></td><td>Exact counts from Git, test suites, build logs, or incident timestamps — never guessed percentages.</td><td>Before/after measurable deltas backed by logs, benchmarks, or error counts plus honest scope boundaries.</td><td>Reliability, cost, or latency trade-offs quantified across systems, distinguishing estimated vs exact billing/SLI data.</td></tr>
<tr><td><strong>Durability of fix</strong></td><td>Fixes the immediate issue and adds a unit test or README note so teammates do not hit it again.</td><td>Turns a one-off bug into an automated check (sandbox default, smoke test, CI gate, pinned SHA).</td><td>Designs a reusable mechanism (circuit breaker, lease+heartbeat scanner, two-tier cap) that removes an entire failure class.</td></tr>
</tbody>
</table>

<p>When you have no massive corporate traffic numbers yet, follow this four-step ladder so every metric you speak is 100% verifiable:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Artifact</span><span class="lz-t">Start from a record</span><span class="lz-d">Pull numbers only from Git history, deploy logs, bucket counts, CI runs, or issue trackers.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Delta</span><span class="lz-t">State Before → After</span><span class="lz-d">Show concrete change: e.g., 64 leaked files cleaned → 0 artifacts reaching production after sandbox default.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Boundary</span><span class="lz-t">Name real scope honestly</span><span class="lz-d">Say "my personal VPS platform" or "our 4-person capstone project" — never inflate to "thousands of users".</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Guardrail</span><span class="lz-t">End on the mechanism</span><span class="lz-d">Explain the code or workflow constraint that enforces the win automatically without human memory.</span></div>
</div>

<h4>Before vs. After: rewriting real project impact without faking numbers</h4>
<pre><code class="language-text">[CASE 1 - notes.example: 02/05/2026 dev/test leaking into production]
WEAK (Vague):   "I accidentally messed up production storage during testing, cleaned it up,
                 and became much more careful about .env files."
STRONG (Scoped): "On 02/05/2026, local tests pointed at live R2 credentials and real email
                 delivery, leaving 64 test files in the production bucket and sending real
                 report emails that caused dozens of bounces to fake addresses. After
                 manually cleaning all 64 files, I built an automatic storage-and-email
                 sandbox that activates whenever NODE_ENV is non-production and is mandatory
                 in tests - eliminating manual env checks and dropping subsequent test leaks
                 to zero."

[CASE 2 - TaskHub: AI agent reliability without human babysitting]
WEAK (Vague):   "I added AI agents to my Jira-like tool and made sure they do not get stuck."
STRONG (Scoped): "In TaskHub (my internal project tool), AI agents act as team members. If an
                 agent crashed mid-task, tickets stayed silently locked. I designed a timed
                 task-lease protocol requiring periodic heartbeats, paired with a scanner
                 running every 60 seconds that flags expired leases as Blocked and alerts the
                 owner. That bounded silent task stalls to at most 60 seconds instead of
                 requiring manual checks."

[CASE 3 - LabFlow: honest placeholder template for students]
WEAK (Vague):   "Our team built a lab booking app and improved performance a lot."
STRONG (Scoped): "In our [fill in team size]-person capstone project LabFlow, I owned the lab-room
                 booking and equipment-loan conflict logic. Before adding a database-level
                 overlap constraint, [fill in real test count] concurrent test requests
                 double-booked the same room. After enforcing transactional conflict checks
                 and adding [fill in real count] automated integration tests, 0 of [fill in
                 real count] concurrent booking tests produced duplicates."</code></pre>

<h4>The math behind behavioral calibration: same project, completely different score</h4>
<p>Why do two candidates with the <strong>exact same underlying project</strong> get completely different verdicts from a big-tech hiring committee? Think of a simplified educational scoring model (note: <em>this is a synthetic training model to build intuition, NOT any company's proprietary rubric</em>). Suppose five behavioral axes are scored from <code>1.0</code> to <code>4.0</code> and combined by a weighted sum:</p>

<p><code>S = w₁ · x₁ + w₂ · x₂ + w₃ · x₃ + w₄ · x₄ + w₅ · x₅</code>, where <code>Σ wᵢ = 1</code>:</p>
<ul>
<li><code>x₁</code> = Scope &amp; Ambiguity (weight <code>w₁ = 0.20</code>)</li>
<li><code>x₂</code> = 5-Level Probe Depth (weight <code>w₂ = 0.25</code>)</li>
<li><code>x₃</code> = Verifiable Evidence (weight <code>w₃ = 0.20</code>)</li>
<li><code>x₄</code> = Durable Mechanism (weight <code>w₄ = 0.20</code>)</li>
<li><code>x₅</code> = Personal Ownership "I" (weight <code>w₅ = 0.15</code>)</li>
</ul>
<p>Plus one realistic gate: if <strong>any</strong> single axis scores <code>≤ 1.0</code> (for example, zero verifiable evidence or zero follow-up depth), the signal drops to <code>BELOW_BAR</code> regardless of the average.</p>

<p>Let us calculate by hand for the <strong>exact same 02/05/2026 R2/email incident</strong> told in three ways:</p>
<ul>
<li><strong>V1 (Vague summary)</strong> <code>[1.5, 1.0, 1.0, 1.5, 2.0]</code>: <code>0.20(1.5) + 0.25(1.0) + 0.20(1.0) + 0.20(1.5) + 0.15(2.0) = 0.30 + 0.25 + 0.20 + 0.30 + 0.30 = 1.350</code> → <code>BELOW_BAR</code> (and triggers the critical-gap gate).</li>
<li><strong>V2 (Basic STAR only)</strong> <code>[2.0, 2.5, 2.5, 2.0, 3.0]</code>: <code>0.20(2.0) + 0.25(2.5) + 0.20(2.5) + 0.20(2.0) + 0.15(3.0) = 0.40 + 0.625 + 0.50 + 0.40 + 0.45 = 2.375</code> → <code>BELOW_BAR</code> (clean story, but too shallow on mechanism and scope).</li>
<li><strong>V3 (Big-Tech Calibrated)</strong> <code>[3.0, 3.5, 4.0, 4.0, 4.0]</code>: <code>0.20(3.0) + 0.25(3.5) + 0.20(4.0) + 0.20(4.0) + 0.15(4.0) = 0.60 + 0.875 + 0.80 + 0.80 + 0.60 = 3.675</code> → <code>STRONG_SIGNAL</code> (a <strong>+1.300 point jump</strong> from V2 without changing a single line of history!).</li>
</ul>

<h4>Run it yourself (Demo 2): Verifying the calibration math in Python + NumPy</h4>
<p>Run <code>.venv/bin/python chay/pvbt-7-1-neu-da-hoc-star/02-impact-scope-calibrator.py</code> (or <code>python3 ...</code> with NumPy installed on your machine) to reproduce those exact numbers and compare the visual bar profiles:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-impact-scope-calibrator.py</span>
<span class="tok-comment"># Synthetic training model: same sample 02/05/2026 incident told at 3 signal levels.</span>
<span class="tok-comment"># Note: weights &amp; cutoffs are educational assumptions, NOT any company's internal rubric.</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)

DIMENSIONS = [
    "Scope &amp; Ambiguity",
    "Probe Depth (5L)",
    "Verifiable Evidence",
    "Durable Mechanism",
    "Ownership ('I')",
]

WEIGHTS = np.array([0.20, 0.25, 0.20, 0.20, 0.15], dtype=float)

PROFILES = {
    "V1 Vague Summary": np.array([1.5, 1.0, 1.0, 1.5, 2.0], dtype=float),
    "V2 Basic STAR": np.array([2.0, 2.5, 2.5, 2.0, 3.0], dtype=float),
    "V3 Big-Tech Calibrated": np.array([3.0, 3.5, 4.0, 4.0, 4.0], dtype=float),
    <span class="tok-comment"># Practice: keep V1/V2/V3 intact for unit assertions; add your own entry (e.g. "My Draft") here.</span>
}


def calibrate_band(score: float, min_dim: float) -&gt; str:
    if min_dim &lt;= 1.0:
        return "BELOW_BAR (critical gap: a dimension scored &lt;= 1.0)"
    if score &gt;= 3.4:
        return "STRONG_SIGNAL (New Grad / SDE I-II ready)"
    if score &gt;= 2.6:
        return "INTERN_OR_BORDERLINE (needs deeper follow-up &amp; mechanism)"
    return "BELOW_BAR (too surface-level for big-tech loop)"


def ascii_bar(val: float, max_val: float = 4.0, width: int = 16) -&gt; str:
    filled = int(round((val / max_val) * width))
    return "#" * filled + "." * (width - filled)


<span class="tok-comment"># --- Hand-checkable assertions (6 checks) ---</span>
assert np.isclose(WEIGHTS.sum(), 1.0)
scores = {k: float(np.dot(WEIGHTS, v)) for k, v in PROFILES.items()}
assert np.isclose(scores["V1 Vague Summary"], 1.35)
assert np.isclose(scores["V2 Basic STAR"], 2.375)
assert np.isclose(scores["V3 Big-Tech Calibrated"], 3.675)
assert scores["V3 Big-Tech Calibrated"] &gt; scores["V2 Basic STAR"] &gt; scores["V1 Vague Summary"]
gain_v2_to_v3 = scores["V3 Big-Tech Calibrated"] - scores["V2 Basic STAR"]
assert np.isclose(gain_v2_to_v3, 1.30)

print("Unit tests: OK 6/6")
print("")
print("=== [SYNTHETIC MODEL] SAME REAL INCIDENT, 3 SIGNAL LEVELS ===")
print("Weights:", WEIGHTS)
print("")

for name, vec in PROFILES.items():
    s = scores[name]
    band = calibrate_band(s, float(vec.min()))
    print(f"{name}: score = {s:.3f} / 4.000 -&gt; {band}")
    for dim, val in zip(DIMENSIONS, vec):
        print(f"  {dim:&lt;22} {val:.1f}/4.0  [{ascii_bar(val)}]")
    print("")

print(f"Delta V2 (Basic STAR) -&gt; V3 (Big-Tech Calibrated): +{gain_v2_to_v3:.3f} points without changing the underlying project.")</code></pre>

<div class="out">Unit tests: OK 6/6

=== [SYNTHETIC MODEL] SAME REAL INCIDENT, 3 SIGNAL LEVELS ===
Weights: [0.2  0.25 0.2  0.2  0.15]

V1 Vague Summary: score = 1.350 / 4.000 -&gt; BELOW_BAR (critical gap: a dimension scored &lt;= 1.0)
  Scope &amp; Ambiguity      1.5/4.0  [######..........]
  Probe Depth (5L)       1.0/4.0  [####............]
  Verifiable Evidence    1.0/4.0  [####............]
  Durable Mechanism      1.5/4.0  [######..........]
  Ownership ('I')        2.0/4.0  [########........]

V2 Basic STAR: score = 2.375 / 4.000 -&gt; BELOW_BAR (too surface-level for big-tech loop)
  Scope &amp; Ambiguity      2.0/4.0  [########........]
  Probe Depth (5L)       2.5/4.0  [##########......]
  Verifiable Evidence    2.5/4.0  [##########......]
  Durable Mechanism      2.0/4.0  [########........]
  Ownership ('I')        3.0/4.0  [############....]

V3 Big-Tech Calibrated: score = 3.675 / 4.000 -&gt; STRONG_SIGNAL (New Grad / SDE I-II ready)
  Scope &amp; Ambiguity      3.0/4.0  [############....]
  Probe Depth (5L)       3.5/4.0  [##############..]
  Verifiable Evidence    4.0/4.0  [################]
  Durable Mechanism      4.0/4.0  [################]
  Ownership ('I')        4.0/4.0  [################]

Delta V2 (Basic STAR) -&gt; V3 (Big-Tech Calibrated): +1.300 points without changing the underlying project.</div>

<p>Measured on the authoring machine (macOS arm64, Python 3.14.6, NumPy 2.5.2). The lesson is unmistakable: students often assume they need a "cooler company name" to pass big-tech behavioral rounds, when in reality their biggest gap is leaving <code>+1.300</code> points of signal unspoken inside projects they already built.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — inflating numbers or borrowing team credit ("made it 300% faster").</strong> A fabricated percentage might survive a shallow chat, but it implodes at Level 3 of big-tech probing: <em>"How did you measure the baseline? Which tool captured p95? How many requests were in the sample?"</em> Once an interviewer catches one invented metric, every strong coding and design score in your packet gets questioned for integrity. An honest small number backed by a log ("64 leaked files reduced to 0") beats a fake big number every single time.</p></div>

<h3>4. Practice live: pacing, ownership ratio, and confidentiality linter</h3>
<p>Before you ever speak a story in English with a foreign interviewer (Chapter 8), lint your written opening anchor automatically. At a calm, clear speaking pace of ~130 words per minute, a 130–280 word opening anchor takes 1.0–2.2 minutes — leaving plenty of room for five-level probing while ensuring high personal ownership ("I" ratio ≥ 0.60), zero vague hype words, real numeric anchors, and zero leaked IPs or API keys.</p>

<h4>Run it yourself (Demo 3): Linting 3 STAR Opening Drafts in Node.js</h4>
<p>Run <code>node chay/pvbt-7-1-neu-da-hoc-star/03-story-pacing-and-metric-linter.mjs</code>. Notice how it flags vague hype in Draft 1, catches a simulated IP/API-key leak in Draft 2, and clears the calibrated 02/05/2026 draft in Draft 3:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-story-pacing-and-metric-linter.mjs</span>
<span class="tok-comment">// Practical self-check linter for an English behavioral opening STAR draft.</span>
<span class="tok-comment">// Note: [TRAINING TOOL] Deterministic text heuristics for practicing your own drafts.</span>

import assert from 'node:assert/strict';

const WORDS_PER_MIN = 130;
const VAGUE_WORDS = ['significantly', 'greatly', 'hugely', 'massively', 'a lot', 'very fast', 'much better'];
const SECRET_PATTERNS = [
  { name: 'IPv4 address', re: /&#92;b(?:&#92;d{1,3}&#92;.){3}&#92;d{1,3}&#92;b/ },
  { name: 'API key prefix', re: /&#92;b(?:sk-[a-zA-Z0-9]{8,}|ghp_[a-zA-Z0-9]{8,})&#92;b/ },
  { name: 'Password/token literal', re: /&#92;b(?:password|secret_key|bearer)&#92;s*[:=]&#92;s*&#92;S+/i },
];

function lintStoryDraft(id, text) {
  const words = text.trim().split(/&#92;s+/).filter(Boolean);
  const wordCount = words.length;
  const estMinutes = Number((wordCount / WORDS_PER_MIN).toFixed(2));

  const iCount = (text.match(/&#92;b(I|my|me)&#92;b/g) ?? []).length;
  const weCount = (text.match(/&#92;b(we|our|us)&#92;b/gi) ?? []).length;
  const iRatio = iCount + weCount === 0 ? 0 : Number((iCount / (iCount + weCount)).toFixed(2));

  const lower = text.toLowerCase();
  const vagueHits = VAGUE_WORDS.filter((w) =&gt; lower.includes(w));
  const metricTokens = text.match(/&#92;b&#92;d+(?:[.,]&#92;d+)?&#92;s*(?:%|ms|s|sec|seconds|min|minutes|hours|days|files|commits|GB|MB|x|times|providers|levels)?&#92;b/gi) ?? [];
  const leakHits = SECRET_PATTERNS.filter((p) =&gt; p.re.test(text)).map((p) =&gt; p.name);

  const flags = [];
  if (estMinutes &lt; 0.7) flags.push('TOO_SHORT_FOR_SIGNAL (&lt;0.7 min)');
  if (estMinutes &gt; 2.5) flags.push('MONOLOGUE_RISK (&gt;2.5 min leaves little room for follow-ups)');
  if (iRatio &lt; 0.6) flags.push('LOW_OWNERSHIP_RATIO ("I" share &lt; 0.60)');
  if (vagueHits.length &gt; 0) flags.push('VAGUE_HYPE (' + vagueHits.join(', ') + ')');
  if (metricTokens.length === 0) flags.push('NO_VERIFIABLE_NUMBERS');
  if (leakHits.length &gt; 0) flags.push('CONFIDENTIAL_LEAK (' + leakHits.join(', ') + ')');

  const status = flags.length === 0 ? 'READY_FOR_PROBING' : 'NEEDS_REVISION';
  return { id, wordCount, estMinutes, iCount, weCount, iRatio, metricCount: metricTokens.length, flags, status };
}

const draftWeak =
  'In our project we had a problem with storage and emails. We worked together and we improved it significantly and made the whole system much better and very fast. Our team learned a lot and we are proud of our work.';

const draftLeaky =
  'On May 2, 2026, I ran local tests against our server at 203.0.113.45 using key sk-test1234567890. I accidentally wrote 64 junk files to the live bucket and sent real emails. I manually deleted the 64 files and added a local sandbox mode.';

const draftCalibrated =
  'On May 2, 2026, while running local tests on my personal platform notes.example, my dev environment pointed to live Cloudflare R2 credentials and real email delivery. My task was to clean up production safely and make sure a dev run could never touch live storage or external recipients again. First, I audited the bucket prefix and removed 64 test files manually, then inspected bounced-email logs to confirm no real user records were altered. Instead of relying on a checklist reminder, I changed the app configuration so non-production environments default to a local storage and email sandbox, and test suites enforce the sandbox flag automatically. Since that change, zero test artifacts have reached the live bucket across subsequent runs, and I learned to enforce environment isolation in code rather than memory.';

const rWeak = lintStoryDraft('DRAFT-1 (Vague + We-heavy)', draftWeak);
const rLeaky = lintStoryDraft('DRAFT-2 (Secret/IP leak)', draftLeaky);
const rGood = lintStoryDraft('DRAFT-3 (Calibrated 02/05/2026)', draftCalibrated);

<span class="tok-comment">// --- Unit assertions on the 3 sample fixtures (6 checks) ---</span>
assert.equal(rWeak.status, 'NEEDS_REVISION');
assert.ok(rWeak.flags.some((f) =&gt; f.startsWith('LOW_OWNERSHIP_RATIO')));
assert.ok(rWeak.flags.some((f) =&gt; f.startsWith('VAGUE_HYPE')));
assert.equal(rLeaky.status, 'NEEDS_REVISION');
assert.ok(rLeaky.flags.some((f) =&gt; f.startsWith('CONFIDENTIAL_LEAK')));
assert.equal(rGood.status, 'READY_FOR_PROBING');

console.log('Unit tests: OK 6/6');
console.log('');
console.log('=== [TRAINING LINTER] STAR OPENING PACING &amp; EVIDENCE CHECK ===');
<span class="tok-comment">// Practice: keep the 3 sample drafts above untouched and append lintStoryDraft('MY-DRAFT', myDraft) here.</span>
for (const r of [rWeak, rLeaky, rGood]) {
  console.log('[' + r.id + '] Status: ' + r.status);
  console.log('  Words: ' + r.wordCount + ' (~' + r.estMinutes + ' min @ 130 wpm) | I/we: ' + r.iCount + '/' + r.weCount + ' (ratio ' + r.iRatio + ') | Numbers: ' + r.metricCount);
  console.log('  Flags: ' + (r.flags.length ? r.flags.join(' ; ') : 'NONE'));
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 6/6

=== [TRAINING LINTER] STAR OPENING PACING &amp; EVIDENCE CHECK ===
[DRAFT-1 (Vague + We-heavy)] Status: NEEDS_REVISION
  Words: 41 (~0.32 min @ 130 wpm) | I/we: 0/7 (ratio 0) | Numbers: 0
  Flags: TOO_SHORT_FOR_SIGNAL (&lt;0.7 min) ; LOW_OWNERSHIP_RATIO ("I" share &lt; 0.60) ; VAGUE_HYPE (significantly, a lot, very fast, much better) ; NO_VERIFIABLE_NUMBERS

[DRAFT-2 (Secret/IP leak)] Status: NEEDS_REVISION
  Words: 42 (~0.32 min @ 130 wpm) | I/we: 3/1 (ratio 0.75) | Numbers: 6
  Flags: TOO_SHORT_FOR_SIGNAL (&lt;0.7 min) ; CONFIDENTIAL_LEAK (IPv4 address, API key prefix)

[DRAFT-3 (Calibrated 02/05/2026)] Status: READY_FOR_PROBING
  Words: 130 (~1 min @ 130 wpm) | I/we: 5/0 (ratio 1) | Numbers: 3
  Flags: NONE</div>

<p>Measured on the authoring machine (macOS arm64, Node.js v26.8.1).</p>

<div class="note-ct"><p><strong>Minh's evidence vault on <code>notes.example</code>, <code>TaskHub</code>, and <code>LabFlow</code>:</strong> use it as a model for the vault you build from your own work. Keep a private local "Evidence Sheet" (never committed with secrets) recording exact dates and observable facts from your own work. Minh's sample sheet: <strong>23/01 &amp; 26/01/2026</strong> (deploy races causing 500 schema drift and <code>Exited (137)</code> → removed deploy-on-push), <strong>11–12/03/2026</strong> (11 desktop version bumps in 4.5 hours → single guarded release script + workflow check), <strong>15/04/2026</strong> (19 un-deployed commits pushed via floating <code>HEAD</code> → pinned SHA), <strong>02/05/2026</strong> (64 test files on live R2 + bounced emails → mandatory non-prod sandbox), the <strong>LLM gateway</strong> (3-provider failover, 2-tier daily cap, background jobs default OFF), and <strong>TaskHub</strong> (agent lease + heartbeat + 60-second <code>Blocked</code> scanner). That sheet turns Level 3 probing from stressful guesswork into calm recall — and also builds evidence-based confidence (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Level Up Yourself 3.4</a>).</p></div>

<h3>5. What if…?, adversarial risks (integrity &amp; confidentiality), and a real public benchmark</h3>
<p>Three realistic edge cases show up in almost every candidate's first big-tech behavioral loop:</p>
<ul>
<li><strong>What if you only have school projects (like <code>LabFlow</code> / capstone) and no live traffic yet?</strong> Big-tech intern and new-grad interviewers explicitly expect university projects. You earn strong signal from <em>engineering rigor inside small scope</em>: conflicting requirements from a lecturer, an integration bug found by writing concurrent tests, a teammate who fell silent before demo day, or a design trade-off you measured locally with real benchmarks. State the scope honestly and go deep on Levels 2–5.</li>
<li><strong>What if you genuinely forget a detail at Level 4 or Level 5?</strong> Never improvise a fake number. Say calmly: <em>"I do not remember the exact millisecond latency from that log nine months ago, but I remember the failure mode was X and the check I added was Y."</em> Honest boundaries build trust; invented numbers destroy it.</li>
<li><strong>What if the interviewer interrupts you halfway through your Situation or Action?</strong> Do not get defensive or rush back to finish your memorized script. An interruption is a <em>good</em> sign — they already got what they needed from Level 1 and are actively pulling you to Level 2 or Level 3 to collect stronger signal before the clock runs out. Answer their exact question first, then briefly ask if they want the rest of the outcome.</li>
</ul>

<div class="callout danger"><p><strong>🕵️ Adversarial &amp; integrity angle — fabricated stories, hidden AI teleprompters, and confidentiality leaks:</strong></p>
<ul>
<li><strong>Why fake stories and live AI teleprompters fail catastrophically:</strong> Some candidates buy scripted "big-tech behavioral templates" or run a hidden AI assistant on a second screen during video interviews. Five-level probing was built specifically to dismantle scripted answers: as soon as an interviewer asks two rapid, project-specific follow-ups (<em>"Why did your schema migration fail before the container restarted?"</em>), a live AI prompt cannot know your real codebase, your eyes dart away, pauses spike, and details contradict each other. Using undisclosed AI assistance during a live interview violates company hiring integrity rules and can result in immediate rejection or an extended re-application ban. <strong>The honest way to use AI:</strong> use it <em>while practicing</em> — paste your real project notes and tell the AI to act as a tough Level 1–5 interviewer that challenges every vague claim.</li>
<li><strong>Never leak secrets to prove Level 3 depth:</strong> In trying to sound concrete, candidates sometimes blurt out production server IPs, client company names under NDA, unpatched security holes, or internal credentials. Describe the <em>architecture shape, engineering constraint, and sanitized metrics</em> — never keys, private customer data, or exploitable internals.</li>
</ul>
</div>

<p><strong>Real public benchmark — GitLab.com database outage (31/01/2017):</strong> if you want to see what elite, high-trust behavioral storytelling looks like in the real world, read GitLab's official <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">Postmortem of Database Outage of January 31, 2017</a> (also analyzed from an SRE angle in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Lesson 5.5</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4</a>). When heavy spam/abuse load triggered replication lag and a tired engineer ran <code>rm -rf</code> against the primary data directory, GitLab did not hide behind vague wording or blame one person. Their public report walked cleanly through every level of the probing ladder: exact timeline, why 5 separate backup/recovery assumptions failed simultaneously, honest scope of impact (restoring from an LVM snapshot taken 6 hours earlier), and concrete engineering fixes — all without exposing sensitive secrets. That exact blend of candor, data, and durable mechanisms is what big-tech interviewers score highest.</p>

<h3>6. How companies actually run this</h3>
<p>Understanding what happens <em>after</em> the Zoom call ends changes how you answer every behavioral question:</p>
<ul>
<li><strong>Standardized competency rubrics (not casual chat):</strong> Official hiring pages from <a href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">Amazon</a> (Leadership Principles), <a href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">Google</a> (structured behavioral and hypothetical questions), and <a href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">Microsoft</a> explain that interviewers evaluate candidates against predefined, consistent criteria rather than gut feeling. Each interviewer is typically assigned specific competencies to probe deeply so the loop covers the full grid without everyone asking the same surface question. (Exact round counts and internal procedures vary by role and change over time — always check the official careers pages and your recruiter's prep guide.)</li>
<li><strong>Independent written evidence packets:</strong> Right after your session, the interviewer submits written feedback <em>before</em> seeing other interviewers' scores (as we saw in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-2-amazon">Lesson 1.2</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-3-google">Lesson 1.3</a>). They cannot just write "strong ownership" — they must paste concrete quotes, the trade-offs you rejected, the numbers you verified, and where probing stopped. If you only gave Level 1 STAR answers, their evidence packet looks thin even if they personally liked you.</li>
<li><strong>Behavioral signal directly affects leveling and hire decisions:</strong> In debriefs or hiring committees, strong coding scores alone do not automatically clear the bar if behavioral signals show weak ownership, zero data rigor, or inability to accept feedback. Conversely, crisp Level 4–5 evidence (owning ambiguity, building durable guardrails) is often what separates a borderline entry-level offer from a solid New Grad or Mid-Level placement.</li>
<li><strong>Where you go next in Chapter 7 and Chapter 8:</strong> You now own the probing mechanics. Next, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Lesson 7.2</a> maps your real stories onto all 16 Amazon Leadership Principles, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">Lesson 7.3</a> translates them for Google/Microsoft/other cultures, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Lesson 7.4</a> assembles your 12-story bank, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">Lesson 8.2</a> + <a href="/courses/tieng-anh-ky-thuat-di-lam">Technical English at Work</a> sharpen your spoken English under pressure.</li>
</ul>

<div class="note-ct"><p><strong>When they ask: "Did you use AI to build this?"</strong></p>
<p>Tell the truth, and be specific. Many teams use AI tools themselves, so a plain "yes" is rarely the problem. Being unable to explain the code is. Cover three things: what AI did, what you decided, and how you checked the result.</p>
<p><em>Fill-in answer:</em> "Yes. I used [tool] for [part, e.g. a first draft of the tests]. I decided [design choice] myself because [reason]. I checked its output by [test / log / review], and I had to fix [one real mistake it made]. I can walk you through any part of the code."</p>
<ul>
<li>If AI wrote most of a feature, say so, then talk about the part you truly understand. Do not call it "my own algorithm".</li>
<li>If you cannot explain a piece, say "I have not studied that part deeply yet", and take it off your CV until you have.</li>
<li>Ask before you use AI in an interview or an online test. If the rules do not clearly allow it, do not use it. <a href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">Microsoft's hiring tips</a>, for example, allow AI for preparation but not during assessments and interviews unless it is explicitly permitted.</li>
</ul></div>

<h3>7. What interviewers will ask</h3>
<ol>
<li><strong>Intern / OJT level — "Tell me about a time you ran into an unexpected bug or blocker on a project and had to solve it yourself."</strong>
  <p><em>Model answer (short):</em> Use a concrete capstone or personal project slice — e.g., on <code>LabFlow</code> or your first VPS deploy: state the exact blocker in 2 sentences, walk through 2 hypotheses you tested with logs/tests, explain the fix you chose, give the exact test count or recovery time from your record, and end with the test or script check you added so it cannot silently recur.</p>
  <p><em>Next "why" deep-dive:</em> "Why did you test Hypothesis A before Hypothesis B, and what would have happened if your fix had gone out without that regression test?"</p>
  <p><em>Common mistake:</em> Saying "I Googled it, tried a few things from ChatGPT, and it worked" — zero signal on debugging method, ownership, or verification.</p>
</li>
<li><strong>Fresher / New Grad level — "Tell me about a mistake you made that affected production or users, and what you changed afterward."</strong>
  <p><em>Model answer (short):</em> Use the real <strong>02/05/2026</strong> <code>notes.example</code> incident: running local dev/tests with live R2 and email credentials wrote 64 test files to the production bucket and sent real report emails causing dozens of bounces. State immediate containment (audited prefix, manually removed 64 files, checked logs to confirm user data stayed untouched), then the durable mechanism (automatic storage + email sandbox in non-production, mandatory in tests), dropping subsequent test leaks to zero.</p>
  <p><em>Next "why" deep-dive:</em> "Why did you enforce the sandbox in application config rather than just documenting a warning in the README, and how do you verify a new developer cannot accidentally override it?"</p>
  <p><em>Common mistake:</em> Picking a fake "humble-brag mistake" ("I worked too hard") or ending with "I promised to double-check my <code>.env</code> file next time" instead of an automated guardrail.</p>
</li>
<li><strong>1–2 years (SDE I → SDE II transition) — "Tell me about a technical decision you made when initial assumptions or pricing data turned out to be misleading."</strong>
  <p><em>Model answer (short):</em> Use the <code>notes.example</code> <strong>LLM gateway</strong> story: mapping models by task via env vars, measuring actual token spend inside agent tool loops (revealing hidden wrapper tokens and billed <code>reasoning_tokens</code> that made a "cheaper" single-turn model cost multiples more), removing a model that ignored <code>max_tokens</code>, and adding a two-tier daily budget (soft cap halts background jobs, hard cap halts all calls) with background jobs defaulted OFF.</p>
  <p><em>Next "why" deep-dive:</em> "Since your cost ledger is an estimate, how did you decide where to set the soft vs hard thresholds, and what breaks first if you scale from one VPS to five API replicas?"</p>
  <p><em>Common mistake:</em> Describing only the final architecture ("I built a gateway with 3 providers") without explaining the rejected alternative, the empirical measurement that flipped your decision, or the failure mode at 10× scale.</p>
</li>
<li><strong>3+ years (Mid / Senior calibration) — "Tell me about a recurring class of operational failures you eliminated by changing a system mechanism rather than patching symptoms."</strong>
  <p><em>Model answer (short):</em> Combine either the <strong>11–12/03/2026</strong> desktop release-race overhaul (11 version bumps in 4.5 hours and overlapping builds because GitHub Actions <code>concurrency:</code> queues rather than blocks → replaced with a single guarded release script + second workflow gate blocking overwrites of published versions) or the <strong>TaskHub</strong> AI-agent lease/heartbeat + 60-second <code>Blocked</code> scanner that bounded silent agent stalls without manual babysitting.</p>
  <p><em>Next "why" deep-dive:</em> "Why did you add a second guard inside the workflow instead of trusting the local release script alone, and what trade-off did you accept in release friction versus safety?"</p>
  <p><em>Common mistake:</em> Listing ten separate small bug fixes with no unifying systemic root cause or failing to articulate the trade-off (extra safety check vs speed/flexibility) your mechanism introduced.</p>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/pvbt-7-1-neu-da-hoc-star/01-five-level-probe-auditor.mjs</code> and confirm <code>Unit tests: OK 6/6</code>. Then pick <strong>one real story</strong> from your own projects and write 5 bullet points covering Levels 1 through 5 (opening anchor, 2 rejected options, exact artifact/metric, real friction/failure, durable guardrail + 10× bottleneck).</li>
<li>Open a copy of <code>chay/pvbt-7-1-neu-da-hoc-star/03-story-pacing-and-metric-linter.mjs</code>, keep the three sample drafts (<code>draftWeak</code>, <code>draftLeaky</code>, <code>draftCalibrated</code>) intact so the unit assertions stay green, add a new variable <code>myDraft</code> with your own English opening STAR draft (keep all secrets/IPs out), and append <code>lintStoryDraft('MY-DRAFT', myDraft)</code> to the array in the <code>for</code> loop. Run it with <code>node</code>, inspect the printed <code>Flags</code>, and revise until <code>MY-DRAFT</code> prints <code>Status: READY_FOR_PROBING</code> with <code>Flags: NONE</code> and estimated time between <code>1.0</code> and <code>2.2</code> minutes.</li>
<li>Score your draft honestly on the 5 axes (<code>1.0</code>–<code>4.0</code>) inside a copy of <code>chay/pvbt-7-1-neu-da-hoc-star/02-impact-scope-calibrator.py</code> by adding a new entry (e.g., <code>"My Draft": np.array([...], dtype=float)</code>) to <code>PROFILES</code> while keeping the three sample entries (<code>V1</code>/<code>V2</code>/<code>V3</code>) intact so the unit assertions pass; run it with Python + NumPy, and identify your lowest-scoring axis to strengthen before <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Lesson 7.2</a>.</li>
<li>Set a 2-minute timer and speak your opening anchor aloud, then immediately answer two tough follow-ups aloud: <em>"What simpler option did you reject, and why?"</em> and <em>"What breaks first at 10× scale?"</em></li>
</ol>
<p><strong>Done when:</strong> all three scripts run green (<code>OK 6/6</code>), your personal English opening draft passes <code>03-story-pacing-and-metric-linter.mjs</code> with <code>Status: READY_FOR_PROBING</code> and <code>Flags: NONE</code>, and you have written verifiable Level 2–5 notes backed by real project artifacts (no invented metrics).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Five-level probing</span><span class="v">Structured cross-examination climbing from opening STAR to rejected alternatives, verification data, friction/failure modes, and durable mechanisms.</span></div>
<div class="kv"><span class="k">Opening STAR anchor</span><span class="v">A crisp 1.5–2.5 minute summary of Situation, Task, Action, and Result designed to leave 8–12 minutes for deep follow-up questions.</span></div>
<div class="kv"><span class="k">Scope &amp; ambiguity</span><span class="v">How large and ill-defined a problem space was — a primary signal big-tech committees use to calibrate Intern vs New Grad vs Mid-Level leveling.</span></div>
<div class="kv"><span class="k">Blast radius</span><span class="v">The bounded set of users, services, data, or workflows affected when something breaks or changes.</span></div>
<div class="kv"><span class="k">Durable mechanism</span><span class="v">An automated guardrail (code default, sandbox, CI gate, circuit breaker, scanner) that prevents a failure class from recurring without relying on human memory.</span></div>
<div class="kv"><span class="k">Verifiable artifact</span><span class="v">A real record (Git commit, deploy log, bucket count, ticket history, benchmark run) backing every metric you quote in an interview.</span></div>
<div class="kv"><span class="k">Evidence packet</span><span class="v">The written interview feedback containing quotes, concrete decisions, metrics, and probe depth that debrief panels and hiring committees read.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Basic STAR from <a href="/courses/interview-prep">IT Interview Prep</a> is the entry floor: keep your opening anchor to 1.5–2.5 minutes so 8–12 minutes remain for cross-examination.</li>
<li>Big-tech behavioral loops climb five probing layers: Opening STAR → Rejected Alternatives → Data &amp; Verification → Friction/Failure Mode → Durable Mechanism &amp; 10× Hindsight.</li>
<li>Your effective signal stops at the first layer where your story goes vague — you cannot jump to "durable impact" if you cannot explain why you rejected Option B.</li>
<li>The exact same project can score vastly higher without inventing a single user when you articulate honest scope, verifiable before/after artifacts, and automated guardrails.</li>
<li>Never fabricate metrics, use hidden AI teleprompters in live rounds, or leak IPs/credentials/NDAs to prove depth — use AI honestly during practice to drill Level 2–5 follow-ups.</li>
<li>Prepare an Evidence Sheet from your real work now; in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Lesson 7.2</a> you will map those stories onto Amazon's Leadership Principles.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon</span><span class="lc-sub">Official guide on how Amazon runs behavioral interviews using STAR, follow-up probing, and specific examples.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Leadership Principles</span><span class="lc-sub">Exact official wording of Amazon's Leadership Principles — verify the latest text directly before mapping your stories in Lesson 7.2.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Official overview of Google's structured interviews, behavioral and hypothetical questions, and independent committee review.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of Database Outage of January 31, 2017</span><span class="lc-sub">A gold-standard public incident narrative: exact timeline, honest scope, five root assumptions exposed, and durable engineering fixes without blame or leaked secrets.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1 · Behavioral đi sâu</span>
<h2>STAR chỉ giúp bạn qua hai phút mở đầu — vòng behavioral ở big tech chấm những gì đứng vững sau năm tầng hỏi xoáy</h2>
<p class="lead">Nếu bạn đã hoàn thành phần phỏng vấn hành vi của khoá <a href="/courses/interview-prep">IT Interview Prep</a>, bạn đã biết sắp xếp một chuyện thật theo bốn ô STAR cộng Bài học. Nhưng ở vòng behavioral (phỏng vấn hành vi) của big tech và công ty sản phẩm khu vực, câu trả lời STAR hai phút mới chỉ là <strong>trang chiếu mở màn</strong>: người phỏng vấn sẽ dành 8 tới 12 phút tiếp theo đào sâu năm tầng vào các phương án bạn đã loại, dữ liệu kiểm chứng, chỗ va chạm, phạm vi ảnh hưởng và cơ chế bền vững bạn để lại. Học xong bài này, bạn biết chính xác big tech đào sâu điều gì ngoài STAR cơ bản và tự tay chạy ba công cụ kiểm toán câu chuyện của chính mình.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<h3>1. Bạn đã có gì ở IT Interview Prep — và big tech đổi đúng ba điều gì</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2 — Câu chuyện STAR từ dự án của bạn</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-3-4-ngan-hang">IT Interview Prep 3.4 — Ngân hàng 30 câu hỏi hành vi</a> (cùng <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">2.3 Kể về thất bại và sự cố</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-1-nhom">3.1 Làm nhóm và xung đột</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-2-ap-luc">3.2 Áp lực và hạn chót</a>): bốn ô STAR cộng Bài học, tỷ lệ thời gian 15/10/55/15/5%, nói "em" cho việc mình làm thay vì núp sau "nhóm em", truy con số về log/Git thật, và ghép 6–8 câu chuyện nền vào 30 câu hỏi hay gặp. Bài này <strong>không</strong> giảng lại phần nền đó và không dùng lại ví dụ sự cố 502 Dockerfile; toàn bộ dung lượng tập trung vào phần nâng chuẩn riêng của big tech.</p></div>

<p><strong>Liên tưởng đời thường:</strong> vòng hành vi mức junior ở nhiều công ty Việt Nam giống như <strong>nộp một bản báo cáo tóm tắt dự án một trang</strong> — đủ bốn mục rõ ràng, trung thực là qua. Vòng behavioral ở big tech lại giống <strong>ngồi bảo vệ đồ án trước hội đồng phản biện năm vòng</strong>: hai phút kể STAR chỉ đặt hồ sơ lên bàn, còn điểm thật nằm ở việc lý lẽ của bạn có đứng vững không khi giám khảo chất vấn sâu từng quyết định, từng con số và từng sự đánh đổi.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 3 · Thang chấm &amp; Cấp bậc</span><span class="lz-v"><strong>Gắn khung tiêu chí hãng &amp; xếp bậc (Leveling):</strong> hồ sơ bằng chứng đối chiếu vào bộ nguyên tắc chính thức của từng hãng (như Amazon Leadership Principles hay tiêu chí chuẩn hoá của Google) ảnh hưởng trực tiếp tới cả kết quả đỗ/trượt lẫn xếp bậc (mở đầu ở đây; đi sâu ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Bài 7.2</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">Bài 7.3</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Phạm vi &amp; Bằng chứng</span><span class="lz-v"><strong>Phạm vi ảnh hưởng (Scope), độ mơ hồ (Ambiguity) và con số kiểm được:</strong> chứng minh bài toán rộng tới đâu, đo trước/sau từ dấu vết thật (log, Git, ticket) thế nào, và cơ chế bền vững (Durable mechanism) nào vẫn chạy khi bạn không đứng canh.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Hỏi xoáy năm tầng</span><span class="lz-v"><strong>Thang hỏi xoáy năm tầng (Five-level probing):</strong> trụ vững 8–12 phút câu hỏi đào sâu về phương án đã loại, dữ liệu kiểm chứng, va chạm/lỗi biên và bài học khi hệ thống lớn gấp 10 lần mà không tự mâu thuẫn.</span></div>
<div class="lz-layer"><span class="lz-k">Nền · Đã học xong</span><span class="lz-v"><strong>STAR nền tảng (<a href="/courses/interview-prep">IT Interview Prep Ch2–Ch3</a>):</strong> khung STAR+L gọn ~2 phút, tách rõ "em" với "nhóm", chọn chuyện có khó khăn thật và nhận diện câu hỏi đội lốt.</span></div>
</div>

<p>Đặt hai chuẩn cạnh nhau để thấy rõ ranh giới trước khi đi vào thang năm tầng:</p>

<table>
<thead>
<tr><th>Chiều đánh giá</th><th>Vòng hành vi Junior / VN (<a href="/courses/interview-prep">IT Interview Prep Ch2–Ch3</a>)</th><th>Vòng Behavioral ở Big Tech (Chương này)</th></tr>
</thead>
<tbody>
<tr><td><strong>Thời lượng cho một chuyện</strong></td><td>Thường 2–4 phút: một câu trả lời STAR gọn cộng 1–2 câu hỏi làm rõ nhanh.</td><td>Thường 10–15 phút cho <em>duy nhất một</em> câu chuyện: ~2 phút mở màn + 8–12 phút hỏi xoáy năm tầng có chủ đích.</td></tr>
<tr><td><strong>Bộ lọc chính</strong></td><td>Bạn có thật sự tự làm không, giao tiếp rõ không, có nhận trách nhiệm thay vì đổ lỗi không?</td><td>Bạn ra quyết định khi thông tin mơ hồ thế nào, cân nhắc đánh đổi bằng dữ liệu ra sao, xử lý phản biện và chặn cả một lớp lỗi thế nào?</td></tr>
<tr><td><strong>Thế nào là "Kết quả" đạt</strong></td><td>Hoàn thành rõ ràng ("sửa xong lỗi", "nộp kịp sprint", "khôi phục trong 7 phút").</td><td>Chênh lệch trước/sau đo được + ranh giới ảnh hưởng trung thực + <strong>cơ chế bền vững</strong> (chốt trong code, tự động hoá, hộp cát, giám sát) chứ không phải "em rút kinh nghiệm cẩn thận hơn".</td></tr>
<tr><td><strong>Vai trò với cấp bậc</strong></td><td>Chủ yếu kiểm tra thái độ và độ hợp văn hoá sau khi vòng kỹ thuật ổn.</td><td>Tín hiệu rất nặng để <strong>xếp bậc (leveling)</strong> Intern vs New Grad vs Mid-Level (xem <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Bài 1.8</a>): sửa việc nhỏ một mình → mức đầu vào; cơ chế chặn rủi ro xuyên hệ thống → phạm vi cao hơn.</td></tr>
<tr><td><strong>Cách ghi phiếu chấm</strong></td><td>Nhận xét ngắn gọn ("giao tiếp tốt, có vẻ chủ động").</td><td><strong>Hồ sơ bằng chứng (Evidence packet)</strong> viết chi tiết: trích nguyên câu nói, quyết định, số liệu, chỗ đào sâu bị khựng — để người <em>không ngồi trong phòng</em> (hội đồng/debrief) đọc và đánh giá.</td></tr>
<tr><td><strong>Độ dày kho chuyện</strong></td><td>6–8 câu chuyện nền phủ các chủ đề chung.</td><td>10–12 câu chuyện sâu gắn nguyên tắc hãng, mỗi chuyện có tờ bằng chứng để qua sạch Tầng 3–5 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Bài 7.4</a>).</td></tr>
</tbody>
</table>

<p>Để ý cách Chương 7 chia việc gọn gàng để không bài nào lấn bài nào: bài này (<strong>7.1</strong>) bắc cầu từ STAR cơ bản sang độ sâu big tech — thang hỏi xoáy năm tầng, hiệu chỉnh phạm vi/con số và công cụ tự kiểm bản nháp. Tiếp theo, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Bài 7.2</a> ghép chuyện thật vào đủ 16 Amazon Leadership Principles; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">Bài 7.3</a> mổ xẻ Googleyness, growth mindset và văn hoá hãng khác; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Bài 7.4</a> dựng bảng kho 12 câu chuyện và cách tập hỏi xoáy cặp; còn <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-4-mock-behavioral">Bài 11.4</a> đưa toàn bộ vào một buổi phỏng vấn thử tiếng Anh có chấm điểm.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — học thuộc bài độc thoại dài 5 phút thay vì neo mở đầu 2 phút để chờ hỏi xoáy.</strong> Nhiều ứng viên tưởng "big tech cần sâu hơn" nghĩa là phải tuôn một mạch 5 phút không dừng. Thực tế ngược hẳn: độc thoại 5 phút cướp hết giờ để người phỏng vấn hỏi những câu đào sâu mà phiếu chấm bắt buộc phải có, nghe như đọc thuộc lòng, và rối tung ngay khoảnh khắc họ ngắt lời ở phút 1:30. Hãy giữ phần STAR mở đầu gọn trong 1,5–2,5 phút và coi phần hỏi xoáy phía sau mới là sân khấu chính để ghi điểm cao.</p></div>

<h3>2. Câu hỏi đào sâu năm tầng: thang phản biện đằng sau từng câu hỏi hành vi</h3>
<p><strong>Liên tưởng đời thường:</strong> hỏi xoáy năm tầng giống một <strong>kiểm toán viên dò sổ sách từng dòng</strong>. Họ không hỏi "hoá đơn của dòng số 4 đâu?" vì ghét bạn; họ hỏi vì ai cũng viết được một dòng tóm tắt đẹp, nhưng chỉ người thật sự điều hành mới giải thích được chứng từ gốc, báo giá nhà cung cấp bị loại và quy định kiểm soát nội bộ đã sửa sau đó.</p>

<p>Khi người phỏng vấn big tech nghe xong phần STAR mở đầu, họ thường leo lần lượt qua một chiếc thang năm tầng rất dễ nhận ra:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 1 — Neo STAR mở đầu (Chuyện gì thật sự đã xảy ra?)</div><div class="lz-nsub">Tách bối cảnh khỏi vai trò cá nhân ("em" chứ không phải "nhóm") trong ~2 phút. Chốt rõ cái khó, ràng buộc và kết cục mà không lan man.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 2 — Phương án đã loại &amp; đánh đổi (Vì sao chọn X chứ không phải Y hay Z?)</div><div class="lz-nsub">Kiểm tra xem bạn tự suy xét hay chỉ làm theo lệnh. Câu hay gặp: <em>"Em đã cân nhắc những cách nào khác, và vì sao em bỏ chúng?"</em></div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 3 — Dữ liệu &amp; kiểm chứng (Em biết nó chạy đúng bằng cách nào?)</div><div class="lz-nsub">Kiểm tra tính chặt chẽ và trung thực. Câu hay gặp: <em>"Log hay chỉ số nào chứng minh đúng nguyên nhân gốc? Em loại trừ giả thuyết khác thế nào? Con số đó lấy từ đâu?"</em></div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 4 — Va chạm, phản biện &amp; lỗi biên (Chỗ nào đau, vỡ hoặc bị phản đối?)</div><div class="lz-nsub">Kiểm tra bản lĩnh và tính thực tế. Câu hay gặp: <em>"Lúc triển khai có gì trục trặc không? Ai không đồng ý với em? Trường hợp biên nào đánh gãy bản sửa đầu tiên?"</em></div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 5 — Cơ chế bền vững &amp; nhìn lại ở quy mô 10× (Cái gì đổi vĩnh viễn?)</div><div class="lz-nsub">Kiểm tra tư duy hệ thống và tinh thần làm chủ. Câu hay gặp: <em>"Điều gì bảo đảm lỗi này không lặp lại khi em nghỉ phép? Nếu tải hoặc đội tăng gấp 10 lần, chỗ nào trong thiết kế của em gãy trước?"</em></div></div></div>
</div>

<p>Nhìn nhịp đồng hồ của một câu hỏi behavioral 12 phút khi bạn giữ đúng tốc độ:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0:00 – 2:00</span><span class="lz-t">Neo STAR gọn</span><span class="lz-d">Kể sạch S/T/A/R (~200–300 từ tiếng Anh) rồi dừng lại, chừa khoảng thở mời họ đào sâu.</span></div>
<div class="lz-step"><span class="lz-k">2:00 – 5:00</span><span class="lz-t">Hỏi đánh đổi (Tầng 2)</span><span class="lz-d">Nêu 2 phương án đã loại và đúng ràng buộc (chi phí, RAM, độ trễ, rủi ro) quyết định lựa chọn.</span></div>
<div class="lz-step"><span class="lz-k">5:00 – 8:00</span><span class="lz-t">Hỏi bằng chứng (Tầng 3)</span><span class="lz-d">Trích log, phép đo hoặc lượt chạy test thật — tuyệt đối không đoán mò một con số chưa đo.</span></div>
<div class="lz-step"><span class="lz-k">8:00 – 10:30</span><span class="lz-t">Hỏi va chạm (Tầng 4)</span><span class="lz-d">Kể thẳng một bất ngờ, manh mối sai hoặc ý kiến trái chiều và cách bạn điều chỉnh không tự ái.</span></div>
<div class="lz-step"><span class="lz-k">10:30 – 12:00</span><span class="lz-t">Cơ chế &amp; 10× (Tầng 5)</span><span class="lz-d">Chỉ rõ chốt chặn tự động bạn để lại và nút thắt đầu tiên sẽ vỡ nếu quy mô tăng gấp 10 lần.</span></div>
</div>

<h4>Kịch bản đối đáp năm tầng trọn vẹn từ chuyện mẫu (cổng LLM của <code>notes.example</code>)</h4>
<p>Đọc kỹ cách một công việc mẫu trên notes.example<code></code> (cổng LLM nhiều nhà cung cấp và hệ thống chốt chi phí, một hệ thống tưởng tượng dùng để cho thấy độ sâu người phỏng vấn mong đợi<strong></strong>) đi xuyên qua đủ năm tầng hỏi xoáy. Để ý mỗi câu trả lời đều ngắn, thẳng và bám bằng chứng:</p>

<pre><code class="language-text">PROMPT: "Tell me about a time you solved an ambiguous technical problem where the obvious fix would not have worked."

[L1 - OPENING STAR ANCHOR (~1 min 45 sec)]
S: On my personal web platform notes.example, multiple AI features called LLM APIs.
   I had to keep them reliable and prevent runaway bills while running on a single VPS
   and using multiple upstream providers with inconsistent behavior.
T: I needed to unify all LLM calls behind one gateway that could fail over cleanly
   and enforce hard cost protection without breaking user-facing chat.
A: I routed every AI call through a single OpenAI-compatible gateway (plus an Anthropic
   Messages path for image chat) and mapped models by task via environment variables
   instead of hardcoding per module. I added a 3-provider fallback chain with a circuit
   breaker (10-minute cooldown on 401/403, probing every 30 seconds), default per-user
   daily token caps, a two-tier daily budget (soft cap stops background jobs, hard cap
   stops all calls), and set scheduled background AI jobs to OFF by default.
R: Upstream auth failures fail over within the same request instead of showing errors
   to the user, accidental morning background spend stopped completely after defaulting
   jobs OFF, and switching models for any task now needs only an env-var change.

[L2 - ALTERNATIVES &amp; TRADE-OFFS]
Q: "Why map models by task in env vars instead of picking one cheapest model everywhere?"
A: I considered using one low-priced model globally. In real gateway measurements,
   a model that looked cheaper on single-turn list pricing actually cost multiple times
   more inside tool-calling agent loops because the upstream wrapped thousands of hidden
   tokens per loop, and reasoning models billed hidden reasoning_tokens. Separating
   machine-read background tasks from user-facing tasks let me control cost and quality
   independently without editing code.

[L3 - DATA &amp; VERIFICATION]
Q: "How did you verify those cost and reliability findings rather than assuming them?"
A: I logged estimated per-call spend as an anomaly ledger and inspected actual token
   usage across multi-step tool loops and streaming responses. That measurement caught
   three concrete surprises: one provider ignored max_tokens and returned tens of times
   more output (rendering caps useless, so I removed it); one provider returned "fake
   streaming" (hundreds of chunks in the same millisecond); and an "Upstream stream
   ended without a terminal response event" error turned out to be load contention from
   a concurrent benchmark, not a broken model - re-running under quiet load succeeded.

[L4 - FRICTION / FAILURE MODE]
Q: "What actually went wrong before you got those guardrails right?"
A: Earlier, a forgotten environment variable caused a scheduled morning AI job to keep
   generating posts and accruing spend automatically. Also, I nearly misclassified that
   concurrent-load stream error as a broken model until I checked what else was running.
   And because Cloudflare times out requests around 100-125 seconds (HTTP 524), long AI
   tasks could not sit behind a synchronous HTTP request.

[L5 - DURABLE MECHANISM &amp; 10x HINDSIGHT]
Q: "What guarantees those failures do not return, and what breaks first at 10x scale?"
A: Background AI jobs now default to OFF in code, per-user token caps have built-in code
   defaults even if env vars are missing, and rate limiting counts user questions per
   minute/day/IP rather than inner tool loops. At 10x scale, an in-process circuit
   breaker and estimated single-node ledger would drift across multiple backend replicas;
   I would move circuit state and budget counters into atomic Redis keys and alert on
   exact provider billing exports alongside our estimate ledger.</code></pre>

<p>Để ý hai điểm rất đắt trong kịch bản trên: (1) không hề có một con số người dùng hay doanh thu bịa đặt nào, nhưng tầng nào cũng dày đặc tín hiệu kỹ thuật thật; và (2) nếu người phỏng vấn muốn rẽ sang kỹ thuật sâu, bạn nối mượt ngay sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-6-3-llm-app-design">Bài 6.3 (Thiết kế ứng dụng LLM)</a> và nền kiến thức của <a href="/courses/llm-apps">Building AI Apps with LLMs</a>.</p>

<h4>Chạy thử từng bước (Demo 1): Tự kiểm độ sâu 5 tầng của câu trả lời</h4>
<p>Chạy <code>node chay/pvbt-7-1-neu-da-hoc-star/01-five-level-probe-auditor.mjs</code> trên máy bạn để xem một bộ kiểm luyện tập tách bạch thế nào giữa câu trả lời chỉ đạt STAR cơ bản (gãy ngay Tầng 2), câu trả lời kỹ thuật khá nhưng hụt Tầng 4–5, và câu trả lời trụ vững cả 5 tầng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-five-level-probe-auditor.mjs</span>
<span class="tok-comment">// Kiểm toán câu trả lời hành vi theo thang hỏi xoáy 5 tầng của big tech.</span>
<span class="tok-comment">// Lưu ý: [THANG LUYỆN TẬP TỔNG HỢP] để tự rà, không phải quy tắc chấm nội bộ của hãng nào.</span>

import assert from 'node:assert/strict';

const LEVELS = [
  { key: 'l1_star_anchor', label: 'L1 Opening STAR Anchor' },
  { key: 'l2_alternatives', label: 'L2 Alternatives &amp; Trade-offs' },
  { key: 'l3_verification', label: 'L3 Data &amp; Verification' },
  { key: 'l4_friction', label: 'L4 Friction / Failure Mode' },
  { key: 'l5_mechanism', label: 'L5 Durable Mechanism &amp; Hindsight' },
];

function auditProbeDepth(candidate) {
  let cleared = 0;
  let firstBreak = 'NONE';
  const breakdown = [];

  for (let i = 0; i &lt; LEVELS.length; i++) {
    const lv = LEVELS[i];
    const ok = Boolean(candidate.layers[lv.key]);
    if (ok &amp;&amp; firstBreak === 'NONE') {
      cleared++;
    } else if (!ok &amp;&amp; firstBreak === 'NONE') {
      firstBreak = lv.label;
    }
    breakdown.push((ok ? '[PASS] ' : '[MISS] ') + lv.label);
  }

  let verdict = 'NO_SIGNAL_YET';
  if (cleared === 5) verdict = 'BIG_TECH_READY (cleared all 5 probe layers)';
  else if (cleared &gt;= 3) verdict = 'BORDERLINE_MID (holds to L3, stalls on friction/mechanism)';
  else if (cleared &gt;= 1) verdict = 'BASIC_STAR_ONLY (passes opening, collapses on follow-ups)';

  return {
    name: candidate.name,
    story: candidate.story,
    cleared,
    total: LEVELS.length,
    firstBreak,
    verdict,
    breakdown,
  };
}

const candidates = [
  {
    name: 'Answer A (Basic STAR only)',
    story: 'Built LLM feature for personal site and added some limits',
    layers: {
      l1_star_anchor: true,
      l2_alternatives: false,
      l3_verification: false,
      l4_friction: false,
      l5_mechanism: false,
    },
  },
  {
    name: 'Answer B (Solid technical, stalls on friction &amp; mechanism)',
    story: 'Added multi-provider LLM fallback and daily token cap on notes.example',
    layers: {
      l1_star_anchor: true,
      l2_alternatives: true,
      l3_verification: true,
      l4_friction: false,
      l5_mechanism: false,
    },
  },
  {
    name: 'Answer C (5-level ready: notes.example LLM gateway &amp; cost caps)',
    story: 'Unified LLM gateway: task-&gt;model map, 3-provider fallback, 2-tier daily budget, background jobs default OFF',
    layers: {
      l1_star_anchor: true,
      l2_alternatives: true,
      l3_verification: true,
      l4_friction: true,
      l5_mechanism: true,
    },
  },
];

const results = candidates.map(auditProbeDepth);

<span class="tok-comment">// --- Kiểm thử đơn vị (6 phép kiểm) ---</span>
assert.equal(results[0].cleared, 1);
assert.equal(results[0].firstBreak, 'L2 Alternatives &amp; Trade-offs');
assert.equal(results[1].cleared, 3);
assert.equal(results[1].firstBreak, 'L4 Friction / Failure Mode');
assert.equal(results[2].cleared, 5);
assert.equal(results[2].firstBreak, 'NONE');

console.log('Unit tests: OK 6/6');
console.log('');
console.log('=== [TRAINING AUDIT] 5-LEVEL BEHAVIORAL PROBE DEPTH ===');
for (const r of results) {
  console.log('Candidate   : ' + r.name);
  console.log('Story       : ' + r.story);
  console.log('Depth       : ' + r.cleared + '/' + r.total + ' | First break: ' + r.firstBreak);
  console.log('Verdict     : ' + r.verdict);
  for (const line of r.breakdown) {
    console.log('  ' + line);
  }
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 6/6

=== [TRAINING AUDIT] 5-LEVEL BEHAVIORAL PROBE DEPTH ===
Candidate   : Answer A (Basic STAR only)
Story       : Built LLM feature for personal site and added some limits
Depth       : 1/5 | First break: L2 Alternatives &amp; Trade-offs
Verdict     : BASIC_STAR_ONLY (passes opening, collapses on follow-ups)
  [PASS] L1 Opening STAR Anchor
  [MISS] L2 Alternatives &amp; Trade-offs
  [MISS] L3 Data &amp; Verification
  [MISS] L4 Friction / Failure Mode
  [MISS] L5 Durable Mechanism &amp; Hindsight

Candidate   : Answer B (Solid technical, stalls on friction &amp; mechanism)
Story       : Added multi-provider LLM fallback and daily token cap on notes.example
Depth       : 3/5 | First break: L4 Friction / Failure Mode
Verdict     : BORDERLINE_MID (holds to L3, stalls on friction/mechanism)
  [PASS] L1 Opening STAR Anchor
  [PASS] L2 Alternatives &amp; Trade-offs
  [PASS] L3 Data &amp; Verification
  [MISS] L4 Friction / Failure Mode
  [MISS] L5 Durable Mechanism &amp; Hindsight

Candidate   : Answer C (5-level ready: notes.example LLM gateway &amp; cost caps)
Story       : Unified LLM gateway: task-&gt;model map, 3-provider fallback, 2-tier daily budget, background jobs default OFF
Depth       : 5/5 | First break: NONE
Verdict     : BIG_TECH_READY (cleared all 5 probe layers)
  [PASS] L1 Opening STAR Anchor
  [PASS] L2 Alternatives &amp; Trade-offs
  [PASS] L3 Data &amp; Verification
  [PASS] L4 Friction / Failure Mode
  [PASS] L5 Durable Mechanism &amp; Hindsight</div>

<p>Đo trên máy soạn (macOS arm64, Node.js v26.8.1). Chú ý chi tiết thiết kế quan trọng trong hàm <code>auditProbeDepth</code>: độ sâu thực tế của một câu chuyện <strong>dừng lại ở tầng đầu tiên bị gãy</strong>. Bạn không thể nhảy cóc sang Tầng 5 ("em xây cơ chế rất tốt") nếu ngay Tầng 2 đã ú ớ khi họ hỏi vì sao bạn bỏ phương án đơn giản hơn.</p>

<h3>3. Phạm vi ảnh hưởng và con số kiểm được — không bịa dù chỉ một người dùng</h3>
<p><strong>Liên tưởng đời thường:</strong> tưởng tượng ba người đều nói <em>"em đã sửa một đường ống nước"</em>. Người thứ nhất vặn chặt vòi rỉ trong phòng trọ của mình (bài toán rõ, ảnh hưởng 1 người). Người thứ hai lần ra lý do cả tầng mất áp lực nước và phối hợp thay van tổng (có độ mơ hồ, ảnh hưởng cả tầng). Người thứ ba lắp thêm cảm biến áp suất và van khoá tự động để sau này vỡ ống cũng không ngập hầm toà nhà (cơ chế bền vững, chặn bán kính thiệt hại cả toà). Người phỏng vấn big tech không chấm tính từ hoa mỹ — họ hiệu chỉnh (calibrate) câu chuyện của bạn theo <strong>phạm vi (scope)</strong>, <strong>độ mơ hồ (ambiguity)</strong>, <strong>bán kính ảnh hưởng (blast radius)</strong> và <strong>độ bền của cách sửa</strong>.</p>

<p>Bảng dưới đây cho thấy kỳ vọng hành vi dịch chuyển ra sao từ Intern tới Mid-Level (minh hoạ định hướng; khi ứng tuyển thật luôn đối chiếu mô tả vị trí trên trang tuyển dụng chính thức của hãng):</p>

<table>
<thead>
<tr><th>Trục tín hiệu</th><th>Mức Intern / OJT</th><th>Mức New Grad / Đầu vào (SDE I / L3)</th><th>Mức Mid-Level (SDE II / L4)</th></tr>
</thead>
<tbody>
<tr><td><strong>Độ mơ hồ xử lý được</strong></td><td>Đầu việc đã khoanh rõ; bạn tự gỡ vướng, hỏi làm rõ sắc bén và bàn giao sạch.</td><td>Bài toán có rìa mờ (chưa rõ nguyên nhân lỗi, yêu cầu còn lửng); bạn liệt kê phương án và chọn bằng dữ liệu.</td><td>Vấn đề vận hành hoặc kiến trúc mở xuyên nhiều thành phần; bạn tự định nghĩa bài toán và kéo người liên quan đi chung.</td></tr>
<tr><td><strong>Bán kính ảnh hưởng (Blast radius)</strong></td><td>Một tính năng, một module hoặc một mốc đồ án (vd luật kiểm trùng lịch của LabFlow).</td><td>Một dịch vụ, một quy trình deploy hoặc quy trình chung ảnh hưởng cả nhóm hay ứng dụng thật đang chạy.</td><td>Nhiều dịch vụ, nhiều đường phát hành hoặc phụ thuộc chéo (vd cổng LLM thống nhất hay điều phối agent).</td></tr>
<tr><td><strong>Bằng chứng con số</strong></td><td>Số đếm thật từ Git, bộ test, log build hoặc mốc thời gian sự cố — tuyệt đối không đoán %.</td><td>Chênh lệch trước/sau từ log, benchmark hoặc số lỗi kèm ranh giới phạm vi trung thực.</td><td>Định lượng đánh đổi giữa độ tin cậy, chi phí và độ trễ xuyên hệ thống; tách rõ số ước lượng với số hoá đơn/SLI thật.</td></tr>
<tr><td><strong>Độ bền của cách sửa</strong></td><td>Sửa lỗi trước mắt và thêm unit test hoặc ghi chú README để đồng đội không vấp lại.</td><td>Biến một lỗi lẻ thành chốt kiểm tự động (hộp cát mặc định, smoke test, cửa kiểm CI, chốt SHA).</td><td>Thiết kế cơ chế tái dùng được (cầu dao, bộ quét lease+heartbeat, trần ngân sách 2 mức) triệt tiêu cả một lớp lỗi.</td></tr>
</tbody>
</table>

<p>Khi bạn là sinh viên chưa có hàng triệu người dùng thật, hãy đi đúng bậc thang 4 bước dưới đây để mọi con số nói ra đều kiểm chứng được 100%:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Dấu vết gốc</span><span class="lz-t">Lấy số từ ghi chép</span><span class="lz-d">Chỉ lấy số từ lịch sử Git, log deploy, số tệp bucket, lượt chạy CI hoặc bảng việc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Trước → Sau</span><span class="lz-t">Nêu chênh lệch rõ</span><span class="lz-d">Vd: 64 tệp rác phải dọn tay → 0 tệp test lọt lên production sau khi bật hộp cát mặc định.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Ranh giới thật</span><span class="lz-t">Nói đúng quy mô</span><span class="lz-d">Nói "nền tảng cá nhân trên 1 VPS" hoặc "đồ án nhóm 4 người" — không bơm thành "hàng nghìn user".</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Chốt chặn</span><span class="lz-t">Chốt bằng cơ chế</span><span class="lz-d">Nêu rõ ràng buộc trong code hay workflow giữ kết quả đó chạy tự động không cần trí nhớ con người.</span></div>
</div>

<h4>Trước và Sau: viết lại tác động từ dự án thật mà không bịa số</h4>
<pre><code class="language-text">[CASE 1 - notes.example: 02/05/2026 dev/test leaking into production]
WEAK (Vague):   "I accidentally messed up production storage during testing, cleaned it up,
                 and became much more careful about .env files."
STRONG (Scoped): "On 02/05/2026, local tests pointed at live R2 credentials and real email
                 delivery, leaving 64 test files in the production bucket and sending real
                 report emails that caused dozens of bounces to fake addresses. After
                 manually cleaning all 64 files, I built an automatic storage-and-email
                 sandbox that activates whenever NODE_ENV is non-production and is mandatory
                 in tests - eliminating manual env checks and dropping subsequent test leaks
                 to zero."

[CASE 2 - TaskHub: AI agent reliability without human babysitting]
WEAK (Vague):   "I added AI agents to my Jira-like tool and made sure they do not get stuck."
STRONG (Scoped): "In TaskHub (my internal project tool), AI agents act as team members. If an
                 agent crashed mid-task, tickets stayed silently locked. I designed a timed
                 task-lease protocol requiring periodic heartbeats, paired with a scanner
                 running every 60 seconds that flags expired leases as Blocked and alerts the
                 owner. That bounded silent task stalls to at most 60 seconds instead of
                 requiring manual checks."

[CASE 3 - LabFlow: honest placeholder template for students]
WEAK (Vague):   "Our team built a lab booking app and improved performance a lot."
STRONG (Scoped): "In our [fill in team size]-person capstone project LabFlow, I owned the lab-room
                 booking and equipment-loan conflict logic. Before adding a database-level
                 overlap constraint, [fill in real test count] concurrent test requests
                 double-booked the same room. After enforcing transactional conflict checks
                 and adding [fill in real count] automated integration tests, 0 of [fill in
                 real count] concurrent booking tests produced duplicates."</code></pre>

<h4>Toán học đơn giản đằng sau việc hiệu chỉnh tín hiệu: cùng một dự án, khác hẳn kết quả</h4>
<p>Vì sao hai ứng viên kể <strong>cùng một sự cố thật y hệt nhau</strong> lại nhận hai kết luận trái ngược từ hội đồng tuyển dụng? Hãy nhìn qua một mô hình chấm luyện tập đơn giản (lưu ý rõ: <em>đây là mô hình toán giả định để bạn thấy trực giác, KHÔNG phải công thức chấm nội bộ của công ty nào</em>). Giả sử năm trục tín hiệu được chấm từ <code>1,0</code> tới <code>4,0</code> rồi cộng theo trọng số:</p>

<p><code>S = w₁ · x₁ + w₂ · x₂ + w₃ · x₃ + w₄ · x₄ + w₅ · x₅</code>, với tổng trọng số <code>Σ wᵢ = 1</code>:</p>
<ul>
<li><code>x₁</code> = Phạm vi &amp; độ mơ hồ (trọng số <code>w₁ = 0,20</code>)</li>
<li><code>x₂</code> = Độ sâu hỏi xoáy 5 tầng (trọng số <code>w₂ = 0,25</code>)</li>
<li><code>x₃</code> = Bằng chứng kiểm được (trọng số <code>w₃ = 0,20</code>)</li>
<li><code>x₄</code> = Cơ chế bền vững (trọng số <code>w₄ = 0,20</code>)</li>
<li><code>x₅</code> = Tinh thần làm chủ "em" (trọng số <code>w₅ = 0,15</code>)</li>
</ul>
<p>Cộng thêm một chốt chặn thực tế: nếu <strong>bất kỳ</strong> trục nào chỉ đạt <code>≤ 1,0</code> (chẳng hạn không có nổi một bằng chứng thật hoặc gãy ngay khi hỏi sâu), kết luận tự động rơi về <code>BELOW_BAR</code> (dưới chuẩn) bất chấp điểm trung bình.</p>

<p>Ta tính tay từng bước trên <strong>đúng một sự cố thật ngày 02/05/2026 (rò 64 tệp R2 &amp; email)</strong> kể theo ba mức độ:</p>
<ul>
<li><strong>V1 (Tóm tắt mơ hồ)</strong> <code>[1,5 ; 1,0 ; 1,0 ; 1,5 ; 2,0]</code>: <code>0,20×1,5 + 0,25×1,0 + 0,20×1,0 + 0,20×1,5 + 0,15×2,0 = 0,30 + 0,25 + 0,20 + 0,30 + 0,30 = 1,350</code> → <code>BELOW_BAR</code> (và dính chốt liệt vì có trục <code>≤ 1,0</code>).</li>
<li><strong>V2 (STAR cơ bản)</strong> <code>[2,0 ; 2,5 ; 2,5 ; 2,0 ; 3,0]</code>: <code>0,20×2,0 + 0,25×2,5 + 0,20×2,5 + 0,20×2,0 + 0,15×3,0 = 0,40 + 0,625 + 0,50 + 0,40 + 0,45 = 2,375</code> → <code>BELOW_BAR</code> (đúng khung STAR nhưng còn mỏng ở cơ chế và phạm vi).</li>
<li><strong>V3 (Chuẩn hoá kiểu big tech)</strong> <code>[3,0 ; 3,5 ; 4,0 ; 4,0 ; 4,0]</code>: <code>0,20×3,0 + 0,25×3,5 + 0,20×4,0 + 0,20×4,0 + 0,15×4,0 = 0,60 + 0,875 + 0,80 + 0,80 + 0,60 = 3,675</code> → <code>STRONG_SIGNAL</code> (nhảy vọt <strong>+1,300 điểm</strong> so với V2 mà không hề đổi dự án gốc!).</li>
</ul>

<h4>Chạy thử từng bước (Demo 2): Kiểm chứng phép tính bằng Python + NumPy</h4>
<p>Chạy <code>.venv/bin/python chay/pvbt-7-1-neu-da-hoc-star/02-impact-scope-calibrator.py</code> (hoặc <code>python3 ...</code> trên máy bạn sau khi cài NumPy) để đối chiếu đúng từng chữ số tính tay và xem biểu đồ thanh so sánh năm trục:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-impact-scope-calibrator.py</span>
<span class="tok-comment"># Mô hình luyện tập tổng hợp: cùng sự cố thật 02/05/2026 kể ở 3 mức tín hiệu.</span>
<span class="tok-comment"># Lưu ý: trọng số &amp; ngưỡng là giả định giảng dạy, KHÔNG phải thang chấm nội bộ của công ty nào.</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)

DIMENSIONS = [
    "Scope &amp; Ambiguity",
    "Probe Depth (5L)",
    "Verifiable Evidence",
    "Durable Mechanism",
    "Ownership ('I')",
]

WEIGHTS = np.array([0.20, 0.25, 0.20, 0.20, 0.15], dtype=float)

PROFILES = {
    "V1 Vague Summary": np.array([1.5, 1.0, 1.0, 1.5, 2.0], dtype=float),
    "V2 Basic STAR": np.array([2.0, 2.5, 2.5, 2.0, 3.0], dtype=float),
    "V3 Big-Tech Calibrated": np.array([3.0, 3.5, 4.0, 4.0, 4.0], dtype=float),
    <span class="tok-comment"># Thực hành: giữ nguyên V1/V2/V3 cho kiểm thử đơn vị; thêm mục của bạn (vd "My Draft") tại đây.</span>
}


def calibrate_band(score: float, min_dim: float) -&gt; str:
    if min_dim &lt;= 1.0:
        return "BELOW_BAR (critical gap: a dimension scored &lt;= 1.0)"
    if score &gt;= 3.4:
        return "STRONG_SIGNAL (New Grad / SDE I-II ready)"
    if score &gt;= 2.6:
        return "INTERN_OR_BORDERLINE (needs deeper follow-up &amp; mechanism)"
    return "BELOW_BAR (too surface-level for big-tech loop)"


def ascii_bar(val: float, max_val: float = 4.0, width: int = 16) -&gt; str:
    filled = int(round((val / max_val) * width))
    return "#" * filled + "." * (width - filled)


<span class="tok-comment"># --- Kiểm thử khớp phép tính tay (6 phép kiểm) ---</span>
assert np.isclose(WEIGHTS.sum(), 1.0)
scores = {k: float(np.dot(WEIGHTS, v)) for k, v in PROFILES.items()}
assert np.isclose(scores["V1 Vague Summary"], 1.35)
assert np.isclose(scores["V2 Basic STAR"], 2.375)
assert np.isclose(scores["V3 Big-Tech Calibrated"], 3.675)
assert scores["V3 Big-Tech Calibrated"] &gt; scores["V2 Basic STAR"] &gt; scores["V1 Vague Summary"]
gain_v2_to_v3 = scores["V3 Big-Tech Calibrated"] - scores["V2 Basic STAR"]
assert np.isclose(gain_v2_to_v3, 1.30)

print("Unit tests: OK 6/6")
print("")
print("=== [SYNTHETIC MODEL] SAME REAL INCIDENT, 3 SIGNAL LEVELS ===")
print("Weights:", WEIGHTS)
print("")

for name, vec in PROFILES.items():
    s = scores[name]
    band = calibrate_band(s, float(vec.min()))
    print(f"{name}: score = {s:.3f} / 4.000 -&gt; {band}")
    for dim, val in zip(DIMENSIONS, vec):
        print(f"  {dim:&lt;22} {val:.1f}/4.0  [{ascii_bar(val)}]")
    print("")

print(f"Delta V2 (Basic STAR) -&gt; V3 (Big-Tech Calibrated): +{gain_v2_to_v3:.3f} points without changing the underlying project.")</code></pre>

<div class="out">Unit tests: OK 6/6

=== [SYNTHETIC MODEL] SAME REAL INCIDENT, 3 SIGNAL LEVELS ===
Weights: [0.2  0.25 0.2  0.2  0.15]

V1 Vague Summary: score = 1.350 / 4.000 -&gt; BELOW_BAR (critical gap: a dimension scored &lt;= 1.0)
  Scope &amp; Ambiguity      1.5/4.0  [######..........]
  Probe Depth (5L)       1.0/4.0  [####............]
  Verifiable Evidence    1.0/4.0  [####............]
  Durable Mechanism      1.5/4.0  [######..........]
  Ownership ('I')        2.0/4.0  [########........]

V2 Basic STAR: score = 2.375 / 4.000 -&gt; BELOW_BAR (too surface-level for big-tech loop)
  Scope &amp; Ambiguity      2.0/4.0  [########........]
  Probe Depth (5L)       2.5/4.0  [##########......]
  Verifiable Evidence    2.5/4.0  [##########......]
  Durable Mechanism      2.0/4.0  [########........]
  Ownership ('I')        3.0/4.0  [############....]

V3 Big-Tech Calibrated: score = 3.675 / 4.000 -&gt; STRONG_SIGNAL (New Grad / SDE I-II ready)
  Scope &amp; Ambiguity      3.0/4.0  [############....]
  Probe Depth (5L)       3.5/4.0  [##############..]
  Verifiable Evidence    4.0/4.0  [################]
  Durable Mechanism      4.0/4.0  [################]
  Ownership ('I')        4.0/4.0  [################]

Delta V2 (Basic STAR) -&gt; V3 (Big-Tech Calibrated): +1.300 points without changing the underlying project.</div>

<p>Đo trên máy soạn (macOS arm64, Python 3.14.6, NumPy 2.5.2). Thông điệp rất rõ: sinh viên hay nghĩ mình trượt vòng behavioral vì chưa từng làm ở "công ty tên tuổi", nhưng phần lớn khoảng trống thật sự nằm ở việc bỏ quên <code>+1,300</code> điểm tín hiệu ngay trong dự án bạn đã tự tay xây.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — thổi phồng con số hoặc mượn thành tích nhóm ("tối ưu nhanh gấp 300%").</strong> Một con số bịa có thể trót lọt qua buổi nói chuyện hời hợt, nhưng sẽ vỡ vụn ngay Tầng 3 của big tech: <em>"Em đo đường nền (baseline) bằng công cụ nào? Mẫu đo bao nhiêu request? Độ trễ p95 trước và sau ra sao?"</em> Chỉ cần người phỏng vấn bắt được một con số bịa, toàn bộ điểm coding và system design cao của bạn cũng bị đặt dấu hỏi về độ tin cậy. Một con số nhỏ mà có log chứng minh ("64 tệp rác rò lên production giảm xuống 0") luôn thắng đứt một con số to mà bịa.</p></div>

<h3>4. Luyện ngay: kiểm nhịp nói, tỷ lệ sở hữu và bẫy lộ bí mật</h3>
<p>Trước khi tập nói bằng tiếng Anh với người phỏng vấn nước ngoài (Chương 8), hãy cho bản nháp mở đầu STAR chạy qua một bộ kiểm (linter) tự động. Ở tốc độ nói bình tĩnh, rõ chữ khoảng 130 từ tiếng Anh mỗi phút, một đoạn mở đầu 130–280 từ mất khoảng 1,0–2,2 phút — đủ gọn để dành 8–10 phút cho năm tầng hỏi xoáy, đồng thời giữ tỷ lệ sở hữu cá nhân ("I" ≥ 0,60), không dùng tính từ thổi phồng sáo rỗng, có neo con số kiểm được và không vô tình làm lộ IP hay khoá bí mật.</p>

<h4>Chạy thử từng bước (Demo 3): Bộ kiểm nhịp nói và bằng chứng bằng Node.js</h4>
<p>Chạy <code>node chay/pvbt-7-1-neu-da-hoc-star/03-story-pacing-and-metric-linter.mjs</code>. Quan sát cách công cụ bắt lỗi sáo rỗng + toàn "we" ở Bản nháp 1, bắt lộ IP/API key mô phỏng ở Bản nháp 2, và chấm đạt <code>READY_FOR_PROBING</code> cho bản nháp sự cố thật ngày 02/05/2026 ở Bản nháp 3:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-story-pacing-and-metric-linter.mjs</span>
<span class="tok-comment">// Bộ kiểm tự động nhịp nói, tỷ lệ "I/we", từ sáo rỗng và rò bí mật cho bản nháp STAR tiếng Anh.</span>
<span class="tok-comment">// Lưu ý: [CÔNG CỤ LUYỆN TẬP] Các quy tắc nhận diện chữ để bạn tự kiểm bản nháp của mình.</span>

import assert from 'node:assert/strict';

const WORDS_PER_MIN = 130;
const VAGUE_WORDS = ['significantly', 'greatly', 'hugely', 'massively', 'a lot', 'very fast', 'much better'];
const SECRET_PATTERNS = [
  { name: 'IPv4 address', re: /&#92;b(?:&#92;d{1,3}&#92;.){3}&#92;d{1,3}&#92;b/ },
  { name: 'API key prefix', re: /&#92;b(?:sk-[a-zA-Z0-9]{8,}|ghp_[a-zA-Z0-9]{8,})&#92;b/ },
  { name: 'Password/token literal', re: /&#92;b(?:password|secret_key|bearer)&#92;s*[:=]&#92;s*&#92;S+/i },
];

function lintStoryDraft(id, text) {
  const words = text.trim().split(/&#92;s+/).filter(Boolean);
  const wordCount = words.length;
  const estMinutes = Number((wordCount / WORDS_PER_MIN).toFixed(2));

  const iCount = (text.match(/&#92;b(I|my|me)&#92;b/g) ?? []).length;
  const weCount = (text.match(/&#92;b(we|our|us)&#92;b/gi) ?? []).length;
  const iRatio = iCount + weCount === 0 ? 0 : Number((iCount / (iCount + weCount)).toFixed(2));

  const lower = text.toLowerCase();
  const vagueHits = VAGUE_WORDS.filter((w) =&gt; lower.includes(w));
  const metricTokens = text.match(/&#92;b&#92;d+(?:[.,]&#92;d+)?&#92;s*(?:%|ms|s|sec|seconds|min|minutes|hours|days|files|commits|GB|MB|x|times|providers|levels)?&#92;b/gi) ?? [];
  const leakHits = SECRET_PATTERNS.filter((p) =&gt; p.re.test(text)).map((p) =&gt; p.name);

  const flags = [];
  if (estMinutes &lt; 0.7) flags.push('TOO_SHORT_FOR_SIGNAL (&lt;0.7 min)');
  if (estMinutes &gt; 2.5) flags.push('MONOLOGUE_RISK (&gt;2.5 min leaves little room for follow-ups)');
  if (iRatio &lt; 0.6) flags.push('LOW_OWNERSHIP_RATIO ("I" share &lt; 0.60)');
  if (vagueHits.length &gt; 0) flags.push('VAGUE_HYPE (' + vagueHits.join(', ') + ')');
  if (metricTokens.length === 0) flags.push('NO_VERIFIABLE_NUMBERS');
  if (leakHits.length &gt; 0) flags.push('CONFIDENTIAL_LEAK (' + leakHits.join(', ') + ')');

  const status = flags.length === 0 ? 'READY_FOR_PROBING' : 'NEEDS_REVISION';
  return { id, wordCount, estMinutes, iCount, weCount, iRatio, metricCount: metricTokens.length, flags, status };
}

const draftWeak =
  'In our project we had a problem with storage and emails. We worked together and we improved it significantly and made the whole system much better and very fast. Our team learned a lot and we are proud of our work.';

const draftLeaky =
  'On May 2, 2026, I ran local tests against our server at 203.0.113.45 using key sk-test1234567890. I accidentally wrote 64 junk files to the live bucket and sent real emails. I manually deleted the 64 files and added a local sandbox mode.';

const draftCalibrated =
  'On May 2, 2026, while running local tests on my personal platform notes.example, my dev environment pointed to live Cloudflare R2 credentials and real email delivery. My task was to clean up production safely and make sure a dev run could never touch live storage or external recipients again. First, I audited the bucket prefix and removed 64 test files manually, then inspected bounced-email logs to confirm no real user records were altered. Instead of relying on a checklist reminder, I changed the app configuration so non-production environments default to a local storage and email sandbox, and test suites enforce the sandbox flag automatically. Since that change, zero test artifacts have reached the live bucket across subsequent runs, and I learned to enforce environment isolation in code rather than memory.';

const rWeak = lintStoryDraft('DRAFT-1 (Vague + We-heavy)', draftWeak);
const rLeaky = lintStoryDraft('DRAFT-2 (Secret/IP leak)', draftLeaky);
const rGood = lintStoryDraft('DRAFT-3 (Calibrated 02/05/2026)', draftCalibrated);

<span class="tok-comment">// --- Kiểm thử đơn vị trên 3 bản mẫu (6 phép kiểm) ---</span>
assert.equal(rWeak.status, 'NEEDS_REVISION');
assert.ok(rWeak.flags.some((f) =&gt; f.startsWith('LOW_OWNERSHIP_RATIO')));
assert.ok(rWeak.flags.some((f) =&gt; f.startsWith('VAGUE_HYPE')));
assert.equal(rLeaky.status, 'NEEDS_REVISION');
assert.ok(rLeaky.flags.some((f) =&gt; f.startsWith('CONFIDENTIAL_LEAK')));
assert.equal(rGood.status, 'READY_FOR_PROBING');

console.log('Unit tests: OK 6/6');
console.log('');
console.log('=== [TRAINING LINTER] STAR OPENING PACING &amp; EVIDENCE CHECK ===');
<span class="tok-comment">// Thực hành: giữ nguyên 3 bản mẫu ở trên và thêm lintStoryDraft('MY-DRAFT', myDraft) vào mảng này.</span>
for (const r of [rWeak, rLeaky, rGood]) {
  console.log('[' + r.id + '] Status: ' + r.status);
  console.log('  Words: ' + r.wordCount + ' (~' + r.estMinutes + ' min @ 130 wpm) | I/we: ' + r.iCount + '/' + r.weCount + ' (ratio ' + r.iRatio + ') | Numbers: ' + r.metricCount);
  console.log('  Flags: ' + (r.flags.length ? r.flags.join(' ; ') : 'NONE'));
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 6/6

=== [TRAINING LINTER] STAR OPENING PACING &amp; EVIDENCE CHECK ===
[DRAFT-1 (Vague + We-heavy)] Status: NEEDS_REVISION
  Words: 41 (~0.32 min @ 130 wpm) | I/we: 0/7 (ratio 0) | Numbers: 0
  Flags: TOO_SHORT_FOR_SIGNAL (&lt;0.7 min) ; LOW_OWNERSHIP_RATIO ("I" share &lt; 0.60) ; VAGUE_HYPE (significantly, a lot, very fast, much better) ; NO_VERIFIABLE_NUMBERS

[DRAFT-2 (Secret/IP leak)] Status: NEEDS_REVISION
  Words: 42 (~0.32 min @ 130 wpm) | I/we: 3/1 (ratio 0.75) | Numbers: 6
  Flags: TOO_SHORT_FOR_SIGNAL (&lt;0.7 min) ; CONFIDENTIAL_LEAK (IPv4 address, API key prefix)

[DRAFT-3 (Calibrated 02/05/2026)] Status: READY_FOR_PROBING
  Words: 130 (~1 min @ 130 wpm) | I/we: 5/0 (ratio 1) | Numbers: 3
  Flags: NONE</div>

<p>Đo trên máy soạn (macOS arm64, Node.js v26.8.1).</p>

<div class="note-ct"><p><strong>Kho dấu vết mẫu của Minh ở notes.example, TaskHub và LabFlow:</strong> dùng làm khuôn để bạn lập kho của mình từ việc đã làm, có ngày giờ và cơ chế sửa rõ ràng. Hãy giữ một tệp ghi chú riêng trên máy ("Tờ Bằng Chứng", tuyệt đối không đẩy khoá bí mật lên Git) ghi lại ngày và sự kiện kiểm được từ việc của bạn. Tờ mẫu của Minh: 23/01<strong> &amp; 26/01/2026</strong> (đua deploy khi push gây 500 lệch schema và <code>Exited (137)</code> → bỏ deploy-khi-push), <strong>11–12/03/2026</strong> (11 lần tăng phiên bản app desktop trong 4,5 giờ → gộp về 1 script phát hành + chốt chặn trong workflow), <strong>15/04/2026</strong> (đẩy <code>HEAD</code> làm lọt 19 commit chưa deploy → chốt SHA ngay lúc bắt đầu), <strong>02/05/2026</strong> (64 tệp rác trên bucket R2 thật + email thật bị trả về → hộp cát tự bật ngoài production), <strong>cổng LLM</strong> (dự phòng 3 cổng, trần tiền 2 mức, việc chạy nền mặc định TẮT), và <strong>TaskHub</strong> (lease + heartbeat + bộ quét 60 giây gắn <code>Blocked</code>). Tờ ghi chú đó biến Tầng 3 từ cơn ác mộng nhớ mang máng thành cuộc đối thoại điềm tĩnh — đồng thời xây tự tin từ bằng chứng thật (xem thêm <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Nâng cấp bản thân 3.4</a>).</p></div>

<h3>5. Nếu… thì sao?, góc kẻ xấu (gian lận &amp; lộ bí mật) và bài học từ sự cố thật</h3>
<p>Ba tình huống "nếu… thì sao?" hay khiến ứng viên hoảng nhất trong vòng behavioral đầu tiên ở big tech:</p>
<ul>
<li><strong>Nếu bạn chỉ mới có đồ án ở trường (như <code>LabFlow</code> / capstone) và chưa có lưu lượng người dùng thật thì sao?</strong> Người phỏng vấn vị trí intern và new grad hiểu rất rõ bạn là sinh viên. Bạn ghi điểm cao bằng <em>độ chặt kỹ thuật ngay trong phạm vi nhỏ</em>: yêu cầu giảng viên đổi sát hạn, lỗi tranh chấp đặt trùng phòng phát hiện nhờ viết test đồng thời, bạn cùng nhóm im lặng trước buổi demo, hay lựa chọn thiết kế bạn đã đo thật trên máy. Nói thẳng phạm vi thật của dự án rồi đào sâu trọn Tầng 2–5.</li>
<li><strong>Nếu bị hỏi tới Tầng 4 hoặc Tầng 5 mà bạn thật sự quên một chi tiết thì sao?</strong> Tuyệt đối không bịa một con số để lấp chỗ trống. Nói bình tĩnh: <em>"Em không nhớ chính xác con số mili-giây trong log cách đây chín tháng, nhưng em nhớ rõ dạng lỗi là X và chốt kiểm em thêm vào là Y."</em> Biết ranh giới trí nhớ của mình tạo sự tin cậy; bịa số làm hỏng cả buổi.</li>
<li><strong>Nếu người phỏng vấn cắt ngang lời bạn ngay giữa phần Tình huống hoặc Hành động thì sao?</strong> Đừng giật mình hay cố đọc nốt kịch bản đã học thuộc. Bị ngắt lời thường là <em>tín hiệu tốt</em> — họ đã lấy đủ ý ở Tầng 1 và đang chủ động kéo bạn sang Tầng 2 hoặc Tầng 3 để kịp gom tín hiệu mạnh hơn trước khi hết giờ. Trả lời thẳng đúng câu họ vừa hỏi, rồi hỏi ngắn gọn xem họ có muốn nghe tiếp phần kết quả không.</li>
</ul>

<div class="callout danger"><p><strong>🕵️ Góc kẻ xấu &amp; rủi ro liêm chính — bịa chuyện, dùng AI nhắc bài lén và làm lộ bí mật:</strong></p>
<ul>
<li><strong>Vì sao bịa chuyện và dùng AI nhắc bài (teleprompter) trong buổi phỏng vấn sập rất nhanh:</strong> Có người mua bộ "văn mẫu behavioral big tech" hoặc bật AI chạy lén trên màn hình phụ khi phỏng vấn trực tuyến. Chính thang hỏi xoáy năm tầng sinh ra để bóc trần kịch bản giả: chỉ cần người phỏng vấn hỏi liền hai câu đào sâu gắn sát hệ thống thật (<em>"Vì sao migration CSDL chạy lệch nhịp trước lúc container khởi động lại?"</em>), AI không có mã nguồn thật của bạn để bịa khớp, mắt liếc sang màn hình phụ, khoảng ngập ngừng tăng vọt và chi tiết tự đá nhau. Gian lận bằng công cụ không công bố vi phạm quy định liêm chính tuyển dụng và có thể dẫn tới trượt ngay hoặc bị chặn nộp lại trong thời gian dài. <strong>Cách dùng AI trung thực:</strong> dùng AI lúc <em>luyện tập</em> — đưa ghi chú dự án thật của bạn và yêu cầu nó đóng vai giám khảo khó tính hỏi xoáy từ Tầng 1 tới Tầng 5 để bắt mọi chỗ bạn nói mơ hồ.</li>
<li><strong>Đừng làm lộ bí mật chỉ để chứng minh Tầng 3:</strong> Khi cố kể chi tiết thật, có ứng viên vô tình đọc luôn IP máy chủ production, tên khách hàng nằm trong thoả thuận bảo mật (NDA — Non-Disclosure Agreement), lỗ hổng bảo mật chưa vá hay khoá API nội bộ. Hãy kể <em>hình dạng kiến trúc, ràng buộc kỹ thuật và con số đã làm sạch</em> — tuyệt đối không lộ khoá, dữ liệu khách hàng hay điểm yếu có thể bị khai thác.</li>
</ul>
</div>

<p><strong>Chuẩn mực từ một sự cố công khai thật — GitLab.com ngày 31/01/2017:</strong> nếu muốn thấy cách kể chuyện sự cố đạt chuẩn cao nhất ngoài đời thật, hãy đọc bản <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">Postmortem sự cố CSDL ngày 31/01/2017 của GitLab</a> (đã phân tích dưới góc SRE ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Bài 5.5</a> và góc đội nhóm ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4</a>). Khi tải spam/abuse gây trễ đồng bộ (replication lag) và một kỹ sư mệt mỏi chạy nhầm <code>rm -rf</code> trên thư mục dữ liệu máy chủ chính (primary), GitLab không giấu giếm bằng chữ nghĩa mơ hồ hay tìm một cá nhân để đổ tội. Báo cáo công khai của họ đi sạch qua cả năm tầng: mốc thời gian rõ ràng, chỉ thẳng 5 cơ chế sao lưu/phục hồi cùng lúc không chạy như giả định, nói trung thực phạm vi ảnh hưởng (phải khôi phục từ bản chụp LVM cũ 6 giờ), và liệt kê các sửa đổi kỹ thuật đo được — hoàn toàn không làm lộ bí mật nhạy cảm. Chính sự kết hợp giữa thẳng thắn, dữ liệu và cơ chế bền vững đó là thứ hội đồng big tech chấm điểm cao nhất.</p>

<h3>6. Ở công ty làm thế nào</h3>
<p>Hiểu rõ chuyện gì diễn ra <em>sau khi</em> cuộc gọi phỏng vấn kết thúc sẽ đổi hẳn cách bạn kể chuyện:</p>
<ul>
<li><strong>Phiếu chấm chuẩn hoá theo năng lực (không phải trò chuyện ngẫu hứng):</strong> Các trang tuyển dụng chính thức của <a href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">Amazon</a> (Leadership Principles), <a href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">Google</a> (phỏng vấn cấu trúc gồm câu hỏi hành vi và tình huống giả định), và <a href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">Microsoft</a> đều nêu rõ ứng viên được đánh giá theo bộ tiêu chí định sẵn thay vì cảm tính cá nhân. Mỗi người phỏng vấn trong vòng loop thường được phân công đào sâu một vài tiêu chí riêng để cả vòng phủ trọn bức tranh mà không hỏi lặp nhau. (Số vòng cụ thể và quy trình chi tiết khác nhau theo vị trí và thay đổi theo thời gian — luôn kiểm trực tiếp trang tuyển dụng chính thức và hướng dẫn của recruiter.)</li>
<li><strong>Hồ sơ bằng chứng nộp độc lập ngay sau buổi:</strong> Ngay khi tắt cuộc gọi, người phỏng vấn phải viết phiếu đánh giá <em>trước khi</em> đọc nhận xét của người khác (như đã xem ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-2-amazon">Bài 1.2</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-3-google">Bài 1.3</a>). Họ không thể chỉ ghi "có tinh thần làm chủ tốt" — họ cần trích lại câu nói cụ thể, phương án bạn đã loại, con số bạn kiểm chứng và chỗ câu chuyện dừng lại khi hỏi xoáy. Nếu bạn chỉ dừng ở STAR Tầng 1, hồ sơ bằng chứng gửi lên hội đồng sẽ rất mỏng dù người phỏng vấn có quý bạn.</li>
<li><strong>Behavioral ảnh hưởng thẳng tới cả đỗ/trượt lẫn xếp bậc (leveling):</strong> Trong buổi tổng hợp (debrief) hoặc hội đồng tuyển dụng (hiring committee), điểm coding tốt không tự động kéo qua nếu vòng behavioral lộ rõ sự thiếu trách nhiệm, không biết kiểm chứng bằng dữ liệu hoặc từ chối góp ý. Ngược lại, bằng chứng sắc ở Tầng 4–5 (xử lý mơ hồ, xây cơ chế chặn lặp lỗi) thường là thứ kéo một hồ sơ mấp mé lên mức New Grad vững hoặc Mid-Level.</li>
<li><strong>Bước tiếp theo của Chương 7 và Chương 8:</strong> Giờ bạn đã nắm cơ chế hỏi xoáy. Tiếp theo, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Bài 7.2</a> ghép chuyện thật vào đủ 16 Amazon Leadership Principles, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">Bài 7.3</a> chỉnh góc kể cho Google/Microsoft/hãng khác, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Bài 7.4</a> hoàn thiện kho 12 câu chuyện, còn <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">Bài 8.2</a> và khoá <a href="/courses/tieng-anh-ky-thuat-di-lam">Tiếng Anh kỹ thuật đi làm</a> giúp bạn nói mượt dưới áp lực bằng tiếng Anh.</li>
</ul>

<div class="note-ct"><p><strong>Khi họ hỏi: "Em có dùng AI để làm cái này không?"</strong></p>
<p>Cứ nói thật và nói cụ thể. Nhiều đội cũng dùng công cụ AI hằng ngày, nên câu "có" hiếm khi là vấn đề. Vấn đề là không giải thích được mã của mình. Hãy nói đủ ba ý: AI làm phần nào, bạn quyết định điều gì, bạn kiểm kết quả ra sao.</p>
<p><em>Khung trả lời để điền:</em> "Dạ có. Em dùng [công cụ] cho [phần nào, ví dụ bản nháp đầu của bộ test]. Em tự chọn [quyết định thiết kế] vì [lý do]. Em kiểm lại bằng [test / log / review] và phải sửa [một lỗi thật mà AI làm sai]. Anh chị hỏi phần nào em cũng giải thích được."</p>
<ul>
<li>Nếu AI viết phần lớn một tính năng, hãy nói đúng như vậy rồi kể phần bạn thật sự hiểu. Đừng gọi đó là "thuật toán em tự nghĩ ra".</li>
<li>Nếu có đoạn chưa giải thích được, hãy nói "phần này em chưa học kỹ", và gỡ nó khỏi CV cho tới khi bạn hiểu.</li>
<li>Muốn dùng AI trong buổi phỏng vấn hay bài thi online thì phải hỏi trước. Quy định không cho phép rõ ràng thì đừng dùng. Ví dụ, <a href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">trang mẹo tuyển dụng của Microsoft</a> cho dùng AI để chuẩn bị, nhưng không cho dùng trong bài đánh giá và buổi phỏng vấn nếu chưa được phép.</li>
</ul></div>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Mức Intern / OJT — "Kể về một lần em gặp lỗi hoặc vướng mắc bất ngờ trong dự án và phải tự tìm cách gỡ."</strong>
  <p><em>Câu trả lời mẫu ngắn:</em> Chọn một lát cắt thật trong đồ án <code>LabFlow</code> hoặc lần đầu deploy VPS: nêu rõ điểm tắc trong 2 câu, kể 2 giả thuyết đã kiểm bằng log/test, nêu lý do chọn cách sửa cuối, trích đúng số ca test hoặc thời gian khôi phục từ ghi chép thật, và chốt bằng bài test hay bước kiểm bạn thêm vào để lỗi không quay lại trong im lặng.</p>
  <p><em>Câu đào sâu "vì sao" tiếp theo:</em> "Vì sao em kiểm giả thuyết A trước giả thuyết B, và chuyện gì xảy ra nếu bản sửa đi lên mà thiếu bài test hồi quy đó?"</p>
  <p><em>Lỗi hay gặp:</em> Nói "em lên Google tìm, hỏi ChatGPT thử vài cách rồi nó chạy" — không để lại bất kỳ tín hiệu nào về phương pháp gỡ lỗi, quyền làm chủ hay cách kiểm chứng.</p>
</li>
<li><strong>Mức Fresher / New Grad — "Kể về một sai lầm của em từng ảnh hưởng tới môi trường chạy thật hoặc người dùng, và em đã thay đổi điều gì sau đó."</strong>
  <p><em>Câu trả lời mẫu ngắn:</em> Dùng một lỗi thật của bạn. Mẫu của Minh, ngày 02/05/2026 trên notes.example: chạy dev/test bằng khoá R2 thật và đường gửi mail thật làm lọt 64 tệp rác lên bucket production và gửi thư báo cáo thật gây hàng chục thư bị trả về. Nêu bước khoanh vùng trước (kiểm prefix, dọn tay 64 tệp, soát log bảo đảm dữ liệu người dùng không bị đụng), rồi nêu cơ chế bền vững (hộp cát lưu trữ + email tự bật ngoài production, bắt buộc trong test), kéo số tệp test rò lên production ở các lần sau về 0.</p>
  <p><em>Câu đào sâu "vì sao" tiếp theo:</em> "Vì sao em khoá hộp cát ngay trong cấu hình ứng dụng thay vì chỉ ghi cảnh báo trong README, và em kiểm thế nào để người mới vào không vô tình tắt nó đi?"</p>
  <p><em>Lỗi hay gặp:</em> Chọn lỗi giả kiểu tự khen ("em chăm quá nên làm khuya") hoặc kết bằng câu "em rút kinh nghiệm kiểm kỹ tệp <code>.env</code> hơn" thay vì một cơ chế tự động.</p>
</li>
<li><strong>Mức 1–2 năm (chuyển tiếp SDE I → SDE II) — "Kể về một quyết định kỹ thuật khi giả định ban đầu hoặc bảng giá/dữ liệu bề mặt hoá ra gây hiểu nhầm."</strong>
  <p><em>Câu trả lời mẫu ngắn:</em> Dùng một chuyện thật của bạn. Mẫu của Minh, cổng LLM trên notes.example: tách model theo việc qua biến môi trường, đo token thật trong vòng lặp gọi tool (phát hiện token bọc ẩn và <code>reasoning_tokens</code> làm model "rẻ hơn" trên bảng giá lẻ lại đắt gấp nhiều lần trong vòng lặp), loại bỏ model phớt lờ <code>max_tokens</code>, và đặt trần tiền ngày hai mức (mềm cắt việc chạy nền, cứng cắt tất cả) cùng mặc định TẮT việc chạy nền.</p>
  <p><em>Câu đào sâu "vì sao" tiếp theo:</em> "Vì sổ chi phí chỉ là ước lượng, em chọn ngưỡng mềm và ngưỡng cứng dựa trên cơ sở nào, và chỗ nào gãy trước nếu em mở rộng từ một VPS lên năm bản sao API?"</p>
  <p><em>Lỗi hay gặp:</em> Chỉ mô tả kiến trúc cuối ("em xây cổng có 3 nhà cung cấp") mà bỏ mất phương án đã loại, phép đo thực nghiệm khiến bạn đổi hướng và điểm gãy ở quy mô 10×.</p>
</li>
<li><strong>Mức 3+ năm (hiệu chỉnh Mid / Senior) — "Kể về một lớp sự cố vận hành lặp đi lặp lại mà em đã triệt tiêu bằng cơ chế hệ thống thay vì vá từng triệu chứng."</strong>
  <p><em>Câu trả lời mẫu ngắn:</em> Dùng chuyện đại tu quy trình phát hành app desktop ngày <strong>11–12/03/2026</strong> (11 lần tăng phiên bản trong 4,5 giờ, dựng trùng bản vì <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn trùng → thay bằng một script phát hành duy nhất có kiểm điều kiện cộng chốt chặn thứ hai ngay trong workflow không cho dựng đè bản đã công bố) hoặc cơ chế <strong>TaskHub</strong> (lease + heartbeat + bộ quét 60 giây gắn <code>Blocked</code> và báo người phụ trách để chặn agent AI treo âm thầm).</p>
  <p><em>Câu đào sâu "vì sao" tiếp theo:</em> "Vì sao em đặt thêm chốt chặn thứ hai ngay trong workflow thay vì chỉ tin script chạy ở máy cá nhân, và em chấp nhận đánh đổi gì giữa tốc độ phát hành với độ an toàn?"</p>
  <p><em>Lỗi hay gặp:</em> Kể lể mười bản vá nhỏ rời rạc không chỉ ra nguyên nhân hệ thống chung, hoặc không nói rõ sự đánh đổi (thêm ma sát kiểm duyệt đổi lấy an toàn) mà cơ chế của bạn tạo ra.</p>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/pvbt-7-1-neu-da-hoc-star/01-five-level-probe-auditor.mjs</code> và kiểm tra ra <code>Unit tests: OK 6/6</code>. Sau đó chọn <strong>một câu chuyện thật</strong> từ dự án của bạn rồi viết 5 gạch đầu dòng phủ đủ Tầng 1 tới Tầng 5 (neo mở đầu, 2 phương án đã loại, dấu vết/con số thật, chỗ va chạm/lỗi biên, cơ chế bền vững + điểm gãy ở 10×).</li>
<li>Tạo một bản sao của <code>chay/pvbt-7-1-neu-da-hoc-star/03-story-pacing-and-metric-linter.mjs</code>, giữ nguyên ba bản mẫu (<code>draftWeak</code>, <code>draftLeaky</code>, <code>draftCalibrated</code>) để các phép kiểm đơn vị luôn xanh, thêm biến mới <code>myDraft</code> chứa đoạn mở đầu STAR bằng tiếng Anh của chính bạn (không chèn IP hay khoá bí mật), rồi thêm <code>lintStoryDraft('MY-DRAFT', myDraft)</code> vào mảng trong vòng <code>for</code>. Chạy bằng <code>node</code>, xem các lỗi in ở mục <code>Flags</code> và sửa dần tới khi <code>MY-DRAFT</code> đạt <code>Status: READY_FOR_PROBING</code> với <code>Flags: NONE</code> và thời lượng ước tính nằm trong khoảng <code>1.0</code>–<code>2.2</code> phút.</li>
<li>Tự chấm trung thực bản nháp đó trên 5 trục (<code>1.0</code>–<code>4.0</code>) trong một bản sao của <code>chay/pvbt-7-1-neu-da-hoc-star/02-impact-scope-calibrator.py</code> bằng cách thêm một mục mới (vd <code>"My Draft": np.array([...], dtype=float)</code>) vào <code>PROFILES</code> và giữ nguyên ba mục mẫu <code>V1</code>/<code>V2</code>/<code>V3</code> để các phép kiểm đơn vị không bị lỗi; chạy lại bằng Python + NumPy và khoanh đúng trục thấp nhất để gia cố trước khi sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Bài 7.2</a>.</li>
<li>Bấm đồng hồ 2 phút đọc to phần neo mở đầu, rồi trả lời ngay thành tiếng hai câu hỏi xoáy: <em>"Phương án đơn giản hơn nào em đã loại, và vì sao?"</em> cùng <em>"Ở quy mô gấp 10 lần, chỗ nào trong cách làm của em gãy trước?"</em></li>
</ol>
<p><strong>Đạt khi:</strong> cả ba chương trình chạy xanh (<code>OK 6/6</code>), bản nháp tiếng Anh của chính bạn qua sạch <code>03-story-pacing-and-metric-linter.mjs</code> với <code>Status: READY_FOR_PROBING</code> và <code>Flags: NONE</code>, và bạn có ghi chép Tầng 2–5 bám đúng dấu vết thật (không bịa số).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Five-level probing (hỏi xoáy năm tầng)</span><span class="v">Chuỗi chất vấn có cấu trúc leo từ neo STAR mở đầu qua phương án đã loại, dữ liệu kiểm chứng, va chạm/lỗi biên tới cơ chế bền vững.</span></div>
<div class="kv"><span class="k">Opening STAR anchor (neo STAR mở đầu)</span><span class="v">Phần tóm tắt S/T/A/R gọn trong 1,5–2,5 phút để chừa 8–12 phút cho người phỏng vấn đào sâu.</span></div>
<div class="kv"><span class="k">Scope &amp; ambiguity (phạm vi &amp; độ mơ hồ)</span><span class="v">Độ rộng và mức chưa rõ ràng của bài toán bạn đã gánh — tín hiệu chính để hội đồng xếp bậc Intern, New Grad hay Mid-Level.</span></div>
<div class="kv"><span class="k">Blast radius (bán kính ảnh hưởng)</span><span class="v">Phạm vi người dùng, dịch vụ, dữ liệu hoặc quy trình bị tác động khi một thay đổi gặp sự cố.</span></div>
<div class="kv"><span class="k">Durable mechanism (cơ chế bền vững)</span><span class="v">Chốt chặn tự động (mặc định trong code, hộp cát, cửa kiểm CI, cầu dao, bộ quét) ngăn cả một lớp lỗi tái diễn mà không trông chờ trí nhớ con người.</span></div>
<div class="kv"><span class="k">Verifiable artifact (dấu vết kiểm chứng được)</span><span class="v">Ghi chép thật (commit Git, log deploy, số tệp bucket, lịch sử thẻ việc, lượt đo) làm chỗ dựa cho mọi con số bạn nêu ra.</span></div>
<div class="kv"><span class="k">Evidence packet (hồ sơ bằng chứng phỏng vấn)</span><span class="v">Phiếu nhận xét chi tiết chứa trích dẫn, quyết định, số liệu và độ sâu hỏi xoáy gửi lên buổi debrief hoặc hội đồng tuyển dụng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>STAR cơ bản ở <a href="/courses/interview-prep">IT Interview Prep</a> chỉ là mặt sàn: giữ phần mở đầu gọn 1,5–2,5 phút để chừa 8–12 phút cho câu hỏi đào sâu.</li>
<li>Vòng behavioral ở big tech leo năm tầng: Neo STAR → Phương án đã loại → Dữ liệu kiểm chứng → Va chạm/Lỗi biên → Cơ chế bền vững &amp; nhìn lại ở quy mô 10×.</li>
<li>Độ sâu tín hiệu dừng ngay ở tầng đầu tiên bạn bị mơ hồ — không thể nhảy sang "tác động lớn" nếu không giải thích nổi vì sao loại phương án B.</li>
<li>Cùng một dự án thật có thể nâng tín hiệu lên rất cao mà không bịa một người dùng nào, miễn bạn nêu rõ phạm vi trung thực, chênh lệch trước/sau từ dấu vết thật và cơ chế tự động.</li>
<li>Tuyệt đối không bịa số, không dùng AI nhắc bài lén khi phỏng vấn thật và không lộ IP/khoá bí mật/NDA — hãy dùng AI trung thực lúc luyện tập để đóng vai người hỏi xoáy Tầng 2–5.</li>
<li>Lập sẵn Tờ Bằng Chứng từ việc bạn đã làm ngay hôm nay; sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Bài 7.2</a> bạn sẽ ghép từng chuyện vào Amazon Leadership Principles.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon</span><span class="lc-sub">Trang chính thức hướng dẫn cách Amazon phỏng vấn hành vi bằng khung STAR, câu hỏi đào sâu và ví dụ cụ thể.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Leadership Principles</span><span class="lc-sub">Nguyên văn chính thức bộ Leadership Principles của Amazon — mở đối chiếu trực tiếp trước khi ghép chuyện ở Bài 7.2.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Tổng quan chính thức về phỏng vấn chuẩn hoá, câu hỏi hành vi/tình huống và quy trình rà soát độc lập của Google.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of Database Outage of January 31, 2017</span><span class="lc-sub">Mẫu kể chuyện sự cố công khai chuẩn mực: mốc thời gian rõ, nói thẳng 5 giả định sao lưu trục trặc, cơ chế sửa đo được, không đổ lỗi và không lộ bí mật.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.2 — Amazon Leadership Principles: one real story per principle|||7.2 — Amazon Leadership Principles: mỗi nguyên tắc một câu chuyện thật",
      slug: "pvbt-7-2-leadership-principles",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc nguyên văn 16 Amazon Leadership Principles từ trang chính thức, ghép câu chuyện mẫu từ notes.example, TaskHub và LabFlow, và xoay một câu chuyện cho nhiều nguyên tắc không kể trùng trong vòng loop.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.2 · Behavioral in depth</span>
<h2>Amazon Leadership Principles: map all 16 verbatim to real stories you actually lived</h2>
<p class="lead">Knowing STAR and surviving five-level follow-ups is only half the battle when an Amazon or AWS interviewer opens their laptop. Every behavioral question in an Amazon loop is tied directly to one or two of Amazon's 16 <strong>Leadership Principles</strong> (LPs) — and interviewers evaluate your stories against the exact wording on Amazon's official page, not against blog summaries. In this lesson, you will learn how to read all 16 principles verbatim with their built-in tension pairs, map every single principle (including the "manager-sounding" ones) to sample work from <code>notes.example</code>, <code>TaskHub</code>, and your <code>LabFlow</code> group project without fabricating a single number, and pivot one strong story across multiple principles while avoiding story collisions across a full loop.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2 (STAR stories)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-4-ngan-hang">IT Interview Prep 3.4 (30 behavioral questions)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-2-amazon">Lesson 1.2 (Amazon &amp; AWS hiring pipeline &amp; Bar Raiser)</a>, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-1-neu-da-hoc-star">Lesson 7.1 (five-level probing &amp; scope calibration)</a>: basic STAR boxes, "I" vs. "we", Bar Raiser bar-drift intuition, and five-level cross-examination. We do not repeat them here — this lesson goes deep into all 16 Leadership Principles verbatim, full project-to-LP mapping, and multi-angle story pivoting. For Google and Microsoft cultural signals, continue to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">Lesson 7.3</a>; for scaling into a full 12-story bank, see <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Lesson 7.4</a>.</p></div>

<h3>1. Read the official page verbatim — and the four built-in tension pairs</h3>
<p><strong>Everyday analogy:</strong> Preparing for Amazon behavioral rounds from secondhand forum posts is like taking a driving test after only asking friends what to do — one says "drive fast so you don't block traffic", another says "always crawl slowly". Reading the official Leadership Principles page verbatim is like reading the actual examiner's rubric before you sit behind the wheel: you see both the accelerator and the brake pedal, and you see exactly when each one is graded.</p>
<p>On Amazon's official careers site (<code>amazon.jobs/content/en/our-workplace/leadership-principles</code>), every Leadership Principle has two parts: a short headline (for example, <em>Dive Deep</em>) and a compact paragraph defining the concrete behaviors Amazon expects — and often the exact trade-off it warns against. Because <code>amazon.jobs</code> renders its pages dynamically with JavaScript and Amazon can update wording over time, the 16 principle names used in this lesson follow our verified course notes, and <strong>you should always open the official Leadership Principles link at the bottom of this lesson to verify the exact current wording verbatim</strong> before your interview.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read verbatim</span><span class="lz-d">Open the official Amazon Leadership Principles page and read every sentence of the principle, not just the 2–4 word title.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Extract positive signal</span><span class="lz-d">Ask: what concrete action, trade-off, or durable engineering mechanism proves a candidate actually lives this sentence?</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Extract anti-signal</span><span class="lz-d">Ask: what sounds impressive as a slogan yet fails this principle (for instance, rushing blindly, blaming tools, or saying "I will be more careful")?</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Match to a prompt</span><span class="lz-d">Write the behavioral question an interviewer uses to probe this principle, then attach a real story with verifiable evidence.</span></div>
</div>

<p>Memorizing 16 unrelated names is hard. Grouping them into <strong>four practical clusters</strong> makes the entire system click immediately:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cluster 1 · Customer &amp; Ownership</span><span class="lz-v"><strong>Customer Obsession</strong> · <strong>Ownership</strong> · <strong>Earn Trust</strong> · <strong>Deliver Results</strong> — Start from real user pain, take end-to-end responsibility beyond your ticket, speak candidly about mistakes, and ship measurable outcomes despite obstacles.</span></div>
<div class="lz-layer"><span class="lz-k">Cluster 2 · Invention &amp; Rigor</span><span class="lz-v"><strong>Invent and Simplify</strong> · <strong>Insist on the Highest Standards</strong> · <strong>Dive Deep</strong> · <strong>Learn and Be Curious</strong> — Replace messy manual work with simpler mechanisms, refuse low-bar workarounds, trace root causes down to exact logs/code, and learn new domains fast.</span></div>
<div class="lz-layer"><span class="lz-k">Cluster 3 · Judgment &amp; Speed</span><span class="lz-v"><strong>Are Right, A Lot</strong> · <strong>Bias for Action</strong> · <strong>Frugality</strong> · <strong>Have Backbone; Disagree and Commit</strong> — Use data and diverse perspectives to judge well, move fast on reversible decisions, accomplish more under tight constraints, and challenge bad ideas respectfully before committing fully once decided.</span></div>
<div class="lz-layer"><span class="lz-k">Cluster 4 · People &amp; Broad Impact</span><span class="lz-v"><strong>Think Big</strong> · <strong>Hire and Develop the Best</strong> · <strong>Strive to be Earth's Best Employer</strong> · <strong>Success and Scale Bring Broad Responsibility</strong> — Design beyond quick patches, raise the bar for teammates around you, foster a safe and respectful team environment, and think about blast radius beyond your own code.</span></div>
</div>

<p>The single smartest insight about Amazon's 16 principles is that they are intentionally built as <strong>tension pairs</strong> — just like a car needs both an accelerator and a brake pedal. If every story you tell shows reckless speed with zero verification, you pass <em>Bias for Action</em> while failing <em>Dive Deep</em> and <em>Insist on the Highest Standards</em>. Conversely, if you spend three weeks debating a reversible decision and miss a deadline, you fail <em>Bias for Action</em> and <em>Deliver Results</em>. Interviewers look for <strong>judgment between two competing principles</strong>:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bias for Action ↔ Dive Deep</div><div class="lz-nsub">Move quickly on reversible choices vs. stopping to inspect logs, code, and exact data when metrics and anecdotes disagree.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Insist on the Highest Standards ↔ Deliver Results</div><div class="lz-nsub">Refusing to ship a broken release or weak guard vs. pragmatic scoping so users actually get a working solution on time.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Think Big ↔ Frugality</div><div class="lz-nsub">Designing reusable mechanisms (like a lease-based agent system) vs. accomplishing reliability inside a single 6 GB VPS and strict daily LLM spend caps.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Have Backbone; Disagree and Commit ↔ Earn Trust</div><div class="lz-nsub">Pushing back with data when you disagree vs. listening openly, admitting when you are wrong, and backing the final decision without passive sabotage.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Name-dropping Leadership Principles instead of giving observable evidence.</strong> Many candidates rehearse lines like "This shows my Customer Obsession, Ownership, and Dive Deep." Experienced interviewers mentally cross out every buzzword you say and write down only the facts: what broke, what command or metric you inspected, what alternative you rejected, and what changed permanently. Show the behavior through concrete actions; let the interviewer attach the LP label.</p></div>

<h3>2. Mapping all 16 principles to sample stories: notes.example, TaskHub, and LabFlow</h3>
<p>Students and early-career engineers often panic when looking at all 16 principles: "I have never managed a team of 20 people — how could I possibly have a story for <em>Hire and Develop the Best</em> or <em>Success and Scale Bring Broad Responsibility</em>?" The answer is <strong>honest scope translation</strong>. An intern or new-grad candidate is evaluated at intern/new-grad scope, not Vice President scope. What interviewers demand is <strong>real ownership inside the systems you actually built or operated</strong>.</p>
<p>Below is a complete, honest mapping of <strong>all 16 Amazon Leadership Principles</strong> onto 8 sample starter stories drawn from <code>notes.example</code>, <code>TaskHub</code>, and your <code>LabFlow</code> group project — with zero invented user counts and explicit <code>[fill in your real number]</code> markers wherever a group-project metric must come from your own logs or commits:</p>

<table>
<thead>
<tr><th>Leadership Principle</th><th>Positive signal vs. Anti-signal</th><th>Sample story mapping (<code>notes.example</code>, <code>TaskHub</code>, <code>LabFlow</code>)</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Customer Obsession</strong></td><td>Starts from user pain and verifies end-to-end user experience; <em>anti:</em> celebrates "build passed" while users see errors.</td><td><strong>ST-04 (22/01/2026)</strong>: Production ran an older partial build missing <code>/api/v1/tags</code> (404 to users) → added post-deploy smoke-test checking core GET routes and failing deploy on any 404. <em>Secondary:</em> ST-06 (detecting fake streaming that dumped chunks in 1 ms so users saw frozen text).</td></tr>
<tr><td><strong>2. Ownership</strong></td><td>Fixes the systemic gap beyond the immediate symptom and never says "not my job"; <em>anti:</em> leaves orphaned broken state for someone else.</td><td><strong>ST-03 (15/04/2026)</strong>: Deploy script pushed <code>HEAD</code> at push time instead of the deployed commit, leaking 19 undeployed commits to GitHub → locked exact commit SHA at script start and pushed only that SHA. <em>Secondary:</em> ST-01, ST-02, ST-05.</td></tr>
<tr><td><strong>3. Earn Trust</strong></td><td>Admits mistakes openly, backs claims with verifiable facts, protects user/production safety; <em>anti:</em> hides errors or blames tools/teammates.</td><td><strong>ST-03 (15/04/2026)</strong> &amp; <strong>ST-05 (02/05/2026)</strong>: Owned up immediately to leaking 19 undeployed commits (ST-03) and polluting the production R2 bucket with 64 test files plus sending bounced real report emails (ST-05), then built hard technical guards instead of promises.</td></tr>
<tr><td><strong>4. Deliver Results</strong></td><td>Ships reliable outcomes despite race conditions, resource limits, or tight deadlines; <em>anti:</em> lists effort spent with nothing working in production.</td><td><strong>ST-02 (23/01 &amp; 26/01/2026)</strong>: Two push-to-<code>main</code> deploys raced, causing feed 500s (schema lagging image) and <code>Exited (137)</code> plus orphaned containers → removed deploy-on-push and moved to one fixed-order manual script that delivers clean deploys. <em>Secondary:</em> ST-04, ST-07.</td></tr>
<tr><td><strong>5. Invent and Simplify</strong></td><td>Replaces fragile complexity with a cleaner, self-healing or reusable mechanism; <em>anti:</em> adds layers of complicated glue that nobody understands.</td><td><strong>ST-07 (TaskHub)</strong>: Designed AI agents as team members claiming tasks via a time-limited <code>lease</code> + <code>heartbeat</code>, paired with a 60-second sweeper that flags expired leases <code>Blocked</code> and alerts the owner. <em>Secondary:</em> ST-01 (single release script).</td></tr>
<tr><td><strong>6. Insist on the Highest Standards</strong></td><td>Refuses "good enough for now" when defects repeat, raising the bar with automated checks; <em>anti:</em> accepts recurring manual fixes.</td><td><strong>ST-01 (11–12/03/2026)</strong> &amp; <strong>ST-04 (22/01/2026)</strong>: After 11 version bumps in 4.5 hours and duplicate builds overwriting a desktop release, added two independent guards (pre-flight script checks + workflow anti-overwrite guard + post-build artifact check).</td></tr>
<tr><td><strong>7. Dive Deep</strong></td><td>Audits actual logs, configs, and measurements when assumptions fail; <em>anti:</em> guesses at surface level and ships blind patches.</td><td><strong>ST-01 (11–12/03/2026)</strong>: Traced why GitHub Actions <code>concurrency:</code> did not stop duplicate desktop releases — discovered it only <em>queues</em> overlapping runs rather than blocking already-published versions. <em>Secondary:</em> ST-06 (real tool-loop token measurements vs. single-turn pricing, and spotting load-induced stream errors instead of blaming the model).</td></tr>
<tr><td><strong>8. Learn and Be Curious</strong></td><td>Tests hypotheses empirically on unfamiliar tech and updates mental models quickly; <em>anti:</em> stops learning once code barely runs.</td><td><strong>ST-06 (notes.example AI Gateway)</strong>: Benchmarked real LLM gateway behavior beyond docs — uncovered hidden wrapper tokens in agent loops, <code>reasoning_tokens</code> billing, a model ignoring <code>max_tokens</code>, fake 1-ms streaming, and Cloudflare's ~100–125 s HTTP 524 cutoff requiring async/stream paths.</td></tr>
<tr><td><strong>9. Are Right, A Lot</strong></td><td>Challenges own initial beliefs with data and makes sound architectural trade-offs; <em>anti:</em> clings to first intuition even when evidence contradicts it.</td><td><strong>ST-06 (AI Gateway)</strong> &amp; <strong>ST-02 (Deploy race)</strong>: Almost logged <code>Upstream stream ended without a terminal response event</code> as a "broken model", then checked concurrent jobs and proved it was overlapping load — avoiding a wrong provider swap. Also recognized push-to-deploy automation was hurting reliability on a solo 6 GB VPS and simplified to a single ordered script.</td></tr>
<tr><td><strong>10. Bias for Action</strong></td><td>Acts decisively on reversible choices without waiting for perfect conditions; <em>anti:</em> paralysis by analysis OR reckless irreversible changes.</td><td><strong>ST-02 (23/01 &amp; 26/01/2026)</strong>: Immediately disabled racing push-triggered deploys after the second collision to stop production outages first, then standardized the ordered script cleanly. <em>Secondary:</em> ST-07 (shipping a 60-second lease sweeper first instead of over-building a distributed orchestrator).</td></tr>
<tr><td><strong>11. Frugality</strong></td><td>Achieves high reliability under strict hardware or budget constraints; <em>anti:</em> demands bigger servers/budget before fixing waste.</td><td><strong>ST-06 (AI Gateway)</strong>: Routed LLM calls through one unified gateway with an env-configurable <code>task → model</code> table (cheap models for background/machine reads, stronger models for user-facing text), two-tier daily spend caps (soft cap stops background jobs, hard cap stops all), background AI jobs OFF by default, and removed a model that ignored <code>max_tokens</code>.</td></tr>
<tr><td><strong>12. Have Backbone; Disagree and Commit</strong></td><td>Raises concerns respectfully with evidence when disagreeing, then backs the final choice wholeheartedly; <em>anti:</em> stays silent then complains, or pushes aggressively without listening.</td><td><strong>ST-08 (LabFlow)</strong>: Disagreed respectfully in group design review over cutting overlap-booking checks or rushing scope before deadline — brought concrete failure cases [fill in your real ticket/test count from LabFlow], listened to teammates' schedule constraints, agreed on a trimmed milestone, and committed fully to delivering it cleanly.</td></tr>
<tr><td><strong>13. Think Big</strong></td><td>Designs mechanisms that unlock a new capability rather than one-off scripts; <em>anti:</em> thinks only about today's single task.</td><td><strong>ST-07 (TaskHub)</strong>: Instead of bolting a one-off AI chat box onto a task tracker, modeled AI agents as first-class team members with explicit <code>lease</code>, <code>heartbeat</code>, and 60-second <code>Blocked</code> escalation so human and AI work follow one unified workflow.</td></tr>
<tr><td><strong>14. Hire and Develop the Best</strong></td><td><em>Student/new-grad scope:</em> raises teammates' capability through clear PR reviews, onboarding docs, and pairing; <em>anti:</em> gatekeeps knowledge or rewrites others' code silently.</td><td><strong>ST-08 (LabFlow)</strong>: Helped unblock teammates setting up local Node/Docker environments and gave constructive PR review feedback with concrete test cases [fill in real PR count and setup time saved in your project] so teammates could ship independently.</td></tr>
<tr><td><strong>15. Strive to be Earth's Best Employer</strong></td><td><em>Student/new-grad scope:</em> builds a respectful, blameless, psychologically safe team culture; <em>anti:</em> publicly shames mistakes or ignores teammate burnout.</td><td><strong>ST-08 (LabFlow)</strong>: During deadline pressure in a student team, shifted bug discussions from "who broke it" to shared checklists and explicit task handoffs [fill in real retro action from your team] so quieter teammates spoke up early when blocked.</td></tr>
<tr><td><strong>16. Success and Scale Bring Broad Responsibility</strong></td><td>Thinks ahead about external blast radius, data hygiene, and unintended side effects; <em>anti:</em> treats dev shortcuts as harmless because "it's just my test".</td><td><strong>ST-05 (02/05/2026)</strong>: Running local dev/test with real Cloudflare R2 keys left 64 test files on the production bucket and sent real report emails causing dozens of bounces to fake addresses → built an automatic storage + email sandbox outside production (mandatory in tests) so developer mistakes can never leak outward.</td></tr>
</tbody>
</table>

<div class="note-ct"><strong>How a student answers the four "manager-sounding" principles honestly:</strong> Nobody expects an intern or new grad to have hired 10 senior engineers. Interviewers scale <em>Hire and Develop the Best</em> to "how did you help a peer grow through code reviews (see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-2-viet-review">Agile Teamwork 4.2</a>), pair debugging, or onboarding documentation?", <em>Strive to be Earth's Best Employer</em> to "how did you keep a stressed student team blameless and supportive?", <em>Think Big</em> to "where did you design a clean, extensible system abstraction (such as <a href="/courses/huong-dan-ct-work/learn?lessonSlug=ctw-11-ai-agent-tich-hop">an AI agent lease model (CT Work guide, lesson 11)</a>) instead of a throwaway hack?", and <em>Success and Scale Bring Broad Responsibility</em> to "how did you guard external users, third-party mail servers, or production storage from developer accidents (like the 02/05/2026 R2 &amp; email sandbox)?"</div>

<p><strong>Run it step by step (Demo 1 — Node.js):</strong> Do not guess whether your story inventory covers all 16 principles and balances all 4 tension pairs. Run the automated audit script below on your machine with <code>node chay/pvbt-7-2-leadership-principles/01-lp-coverage-and-tension-audit.mjs</code>. It verifies 16/16 coverage, checks every tension pair, and flags any story that still contains placeholder metrics.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-7-2-leadership-principles/01-lp-coverage-and-tension-audit.mjs</span>
<span class="tok-comment">// Audit coverage of all 16 Amazon Leadership Principles + 4 tension pairs</span>
<span class="tok-comment">// from 8 sample starter stories (notes.example, TaskHub, LabFlow).</span>
<span class="tok-comment">// Note: Always cross-check exact wording on amazon.jobs/content/en/our-workplace/leadership-principles.</span>

import assert from 'node:assert/strict';

const LP_CLUSTERS = {
  'Customer &amp; Ownership': [
    'Customer Obsession', 'Ownership', 'Earn Trust', 'Deliver Results',
  ],
  'Invention &amp; Rigor': [
    'Invent and Simplify', 'Insist on the Highest Standards', 'Dive Deep', 'Learn and Be Curious',
  ],
  'Judgment &amp; Speed': [
    'Are Right, A Lot', 'Bias for Action', 'Frugality', 'Have Backbone; Disagree and Commit',
  ],
  'People &amp; Broad Impact': [
    'Think Big', 'Hire and Develop the Best',
    "Strive to be Earth's Best Employer", 'Success and Scale Bring Broad Responsibility',
  ],
};

const ALL_LPS = Object.values(LP_CLUSTERS).flat();
const TENSION_PAIRS = [
  ['Bias for Action', 'Dive Deep'],
  ['Insist on the Highest Standards', 'Deliver Results'],
  ['Think Big', 'Frugality'],
  ['Have Backbone; Disagree and Commit', 'Earn Trust'],
];

const STORIES = [
  { id: 'ST-01', source: 'notes.example (11-12/03/2026)',
    title: 'Su co phat hanh app desktop: 11 lan tang phien ban trong 4,5 gio va concurrency chi xep hang',
    primaryLPs: ['Dive Deep', 'Insist on the Highest Standards'],
    secondaryLPs: ['Ownership', 'Invent and Simplify'], hasPlaceholderMetric: false },
  { id: 'ST-02', source: 'notes.example (23/01 &amp; 26/01/2026)',
    title: 'Hai quy trinh deploy dua nhau gay 500 + Exited (137) -&gt; bo deploy-khi-push sang 1 script tay',
    primaryLPs: ['Bias for Action', 'Deliver Results'],
    secondaryLPs: ['Ownership', 'Are Right, A Lot'], hasPlaceholderMetric: false },
  { id: 'ST-03', source: 'notes.example (15/04/2026)',
    title: 'Script deploy day nham HEAD lam lot 19 commit chua deploy -&gt; chot cung commit SHA',
    primaryLPs: ['Earn Trust', 'Ownership'],
    secondaryLPs: ['Dive Deep', 'Insist on the Highest Standards'], hasPlaceholderMetric: false },
  { id: 'ST-04', source: 'notes.example (22/01/2026)',
    title: 'Production chay ban build cu thieu /api/v1/tags tra 404 -&gt; them smoke-test chan 404 sau deploy',
    primaryLPs: ['Customer Obsession', 'Insist on the Highest Standards'],
    secondaryLPs: ['Deliver Results'], hasPlaceholderMetric: false },
  { id: 'ST-05', source: 'notes.example (02/05/2026)',
    title: 'Dev/test dung khoa R2 that (64 tep rac) + gui email bao cao that -&gt; hop cat luu tru va email',
    primaryLPs: ['Success and Scale Bring Broad Responsibility', 'Earn Trust'],
    secondaryLPs: ['Ownership', 'Customer Obsession'], hasPlaceholderMetric: false },
  { id: 'ST-06', source: 'notes.example (AI Gateway)',
    title: 'Cong LLM 3 nha cung cap, tran tien 2 muc, do gia vong lap tool &amp; loai model bo qua max_tokens',
    primaryLPs: ['Frugality', 'Learn and Be Curious'],
    secondaryLPs: ['Are Right, A Lot', 'Customer Obsession', 'Dive Deep'], hasPlaceholderMetric: false },
  { id: 'ST-07', source: 'TaskHub (AI Agent)',
    title: 'Thiet ke AI agent nhan viec bang lease + heartbeat, bo quet 60 giay gan co Blocked',
    primaryLPs: ['Invent and Simplify', 'Think Big'],
    secondaryLPs: ['Deliver Results', 'Bias for Action'], hasPlaceholderMetric: false },
  { id: 'ST-08', source: 'LabFlow (do an nhom)',
    title: 'Tranh luan pham vi chong dat trung phong, review PR va kem ban cung nhom cai moi truong',
    primaryLPs: ['Have Backbone; Disagree and Commit', 'Hire and Develop the Best'],
    secondaryLPs: ["Strive to be Earth's Best Employer", 'Earn Trust'], hasPlaceholderMetric: true },
];

function auditStoryBank(stories) {
  const map = new Map(ALL_LPS.map((lp) =&gt; [lp, { primary: [], secondary: [] }]));
  for (const s of stories) {
    for (const lp of s.primaryLPs) map.get(lp).primary.push(s.id);
    for (const lp of s.secondaryLPs) map.get(lp).secondary.push(s.id);
  }
  const covered = ALL_LPS.filter((lp) =&gt; map.get(lp).primary.length + map.get(lp).secondary.length &gt; 0);
  const missing = ALL_LPS.filter((lp) =&gt; !covered.includes(lp));
  const secondaryOnly = ALL_LPS.filter((lp) =&gt; map.get(lp).primary.length === 0 &amp;&amp; map.get(lp).secondary.length &gt; 0);
  const pairResults = TENSION_PAIRS.map(([a, b]) =&gt; {
    const ca = map.get(a).primary.length + map.get(a).secondary.length;
    const cb = map.get(b).primary.length + map.get(b).secondary.length;
    return { a, b, ca, cb, balanced: ca &gt; 0 &amp;&amp; cb &gt; 0 };
  });
  const placeholderStories = stories.filter((s) =&gt; s.hasPlaceholderMetric).map((s) =&gt; s.id);
  return { map, covered, missing, secondaryOnly, pairResults, placeholderStories };
}

const fullAudit = auditStoryBank(STORIES);
assert.equal(ALL_LPS.length, 16);
assert.equal(fullAudit.covered.length, 16);
assert.equal(fullAudit.missing.length, 0);
assert.equal(fullAudit.pairResults.every((p) =&gt; p.balanced), true);
assert.deepEqual(fullAudit.placeholderStories, ['ST-08']);
const withoutGroup = auditStoryBank(STORIES.slice(0, 7));
assert.equal(withoutGroup.missing.includes('Have Backbone; Disagree and Commit'), true);
console.log('Unit tests: OK 6/6');</code></pre>

<div class="out">Unit tests: OK 6/6
=== KIEM TOAN 16 AMAZON LEADERSHIP PRINCIPLES (8 CAU CHUYEN MAU) ===

[Customer &amp; Ownership]
  - Customer Obsession                             | Chinh: ST-04        | Phu: ST-05, ST-06
  - Ownership                                      | Chinh: ST-03        | Phu: ST-01, ST-02, ST-05
  - Earn Trust                                     | Chinh: ST-03, ST-05 | Phu: ST-08
  - Deliver Results                                | Chinh: ST-02        | Phu: ST-04, ST-07

[Invention &amp; Rigor]
  - Invent and Simplify                            | Chinh: ST-07        | Phu: ST-01
  - Insist on the Highest Standards                | Chinh: ST-01, ST-04 | Phu: ST-03
  - Dive Deep                                      | Chinh: ST-01        | Phu: ST-03, ST-06
  - Learn and Be Curious                           | Chinh: ST-06        | Phu: -

[Judgment &amp; Speed]
  - Are Right, A Lot                               | Chinh: -            | Phu: ST-02, ST-06
  - Bias for Action                                | Chinh: ST-02        | Phu: ST-07
  - Frugality                                      | Chinh: ST-06        | Phu: -
  - Have Backbone; Disagree and Commit             | Chinh: ST-08        | Phu: -

[People &amp; Broad Impact]
  - Think Big                                      | Chinh: ST-07        | Phu: -
  - Hire and Develop the Best                      | Chinh: ST-08        | Phu: -
  - Strive to be Earth's Best Employer             | Chinh: -            | Phu: ST-08
  - Success and Scale Bring Broad Responsibility   | Chinh: ST-05        | Phu: -

--- CAN BANG 4 CAP DOI LAP (TENSION PAIRS) ---
  Bias for Action (2)  &lt;-&gt;  Dive Deep (3)  =&gt; CAN BANG
  Insist on the Highest Standards (3)  &lt;-&gt;  Deliver Results (3)  =&gt; CAN BANG
  Think Big (1)  &lt;-&gt;  Frugality (1)  =&gt; CAN BANG
  Have Backbone; Disagree and Commit (1)  &lt;-&gt;  Earn Trust (3)  =&gt; CAN BANG

--- CANH BAO CAN HOAN THIEN TRUOC PHONG VAN ---
  Do phu tong          : 16/16 nguyen tac
  Chi co truyen phu    : Are Right, A Lot, Strive to be Earth's Best Employer
  Con o [dien so that] : ST-08 (dien so lieu that tu do an nhom cua ban)</div>

<p>Look closely at the bottom three lines of that real output: even when you hit <code>16/16</code> coverage, the audit immediately catches two concrete gaps you would otherwise miss — <em>Are Right, A Lot</em> and <em>Strive to be Earth's Best Employer</em> currently have only secondary stories, and <code>ST-08</code> still needs your real group-project numbers. Also notice how removing <code>ST-08</code> (unit test 6) immediately leaves three people-focused principles completely empty — proving why solo side projects alone are never enough without at least one strong team story.</p>

<h3>3. Using one story for multiple principles — real pivoting vs. copy-pasting</h3>
<p><strong>Everyday analogy:</strong> Imagine photographing the exact same house for three different inspectors. A structural engineer wants a close-up of the foundation cracks; a fire marshal wants photos of the circuit breakers and smoke alarms; an insurance adjuster wants the full signed maintenance log. It is the exact same real house — yet sending all three inspectors the exact same photo from the street fails all three inspections.</p>
<p>Multi-angle pivoting works identically. A rich incident like <strong>ST-01 (the 11–12/03/2026 desktop app release race)</strong> genuinely contains multiple Leadership Principles — because sample engineering incidents are never one-dimensional. To pivot cleanly without sounding like you memorized one speech, you shift <strong>four levers</strong>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lever 1</span><span class="lz-t">Entry tension</span><span class="lz-d">Open with the exact problem that matches the target LP (mystery behavior for Dive Deep; broken bar for Highest Standards; silent dropped release for Ownership).</span></div>
<div class="lz-step"><span class="lz-k">Lever 2</span><span class="lz-t">Action spotlight</span><span class="lz-d">Spend 60% of your 2-minute answer on the specific steps proving that LP — compress the other steps into one sentence.</span></div>
<div class="lz-step"><span class="lz-k">Lever 3</span><span class="lz-t">Evidence anchor</span><span class="lz-d">Highlight the fact that proves that principle (<code>concurrency:</code> queues instead of blocking vs. two independent guards vs. end-to-end single release script).</span></div>
<div class="lz-step"><span class="lz-k">Lever 4</span><span class="lz-t">Closing takeaway</span><span class="lz-d">End on the lesson tied to that LP, not a generic "we fixed the bug".</span></div>
</div>

<p>Read these three English pivot openings for the <strong>exact same 11–12/03/2026 desktop release incident</strong>. Notice how the facts stay 100% truthful and unchanged, yet the framing, highlighted action, and closing proof change completely:</p>

<pre><code class="language-text">[Angle A · Dive Deep]
"Over 4.5 hours we saw 11 version bumps and one version built twice overwriting
the same release. Instead of assuming GitHub Actions concurrency blocked
duplicates, I inspected the workflow runs and traced the root cause: the
concurrency setting only queues overlapping jobs rather than rejecting an
already-published version. I diagnosed every silent gap where versions were
bumped yet never shipped."

[Angle B · Insist on the Highest Standards]
"After duplicate desktop builds overwrote a published release, I refused to
settle for a verbal rule. I raised the release bar with two independent guards:
a single script that checks no build is running and the version was never
published, plus a workflow guard that blocks overwriting existing releases and
verifies the final artifact list after building."

[Angle C · Ownership]
"Multiple sessions triggered desktop releases at once, leaving versions bumped
and silently never published while everyone assumed the release was done. I
took responsibility end-to-end: paused ad-hoc triggers, consolidated into a
single release script, and fixed the whole publishing workflow so no version
can silently disappear again."</code></pre>

<p><strong>Run it step by step (Demo 2 — Node.js):</strong> How do you verify mechanically that your three angles truly pivot instead of recycling the same paragraph? Run <code>node chay/pvbt-7-2-leadership-principles/03-lp-angle-pivot-checker.mjs</code>. It checks each script for target LP signals and anti-signals (catching a weak "blamed the tool / told everyone to be more careful" draft), then computes the <strong>Jaccard vocabulary overlap</strong> between every pair of angles.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-7-2-leadership-principles/03-lp-angle-pivot-checker.mjs</span>
<span class="tok-comment">// Verify "1 story -&gt; 3 LP angles" on the 11-12/03/2026 desktop release incident:</span>
<span class="tok-comment">// check LP signals/anti-signals and measure pairwise Jaccard word overlap.</span>

import assert from 'node:assert/strict';

const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'to', 'of', 'in', 'on', 'for', 'with', 'that',
  'was', 'were', 'it', 'is', 'as', 'at', 'by', 'from', 'my', 'i', 'not', 'only',
  'instead', 'when', 'so', 'this', 'same', 'two', 'one', 'after', 'before',
]);

function tokenize(text) {
  return new Set(
    text.toLowerCase().replace(/[^a-z0-9&#92;s-]/g, ' ').split(/&#92;s+/)
      .filter((w) =&gt; w.length &gt; 2 &amp;&amp; !STOPWORDS.has(w))
  );
}

function jaccardSimilarity(textA, textB) {
  const a = tokenize(textA), b = tokenize(textB);
  let inter = 0;
  for (const w of a) if (b.has(w)) inter++;
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

const LP_RULES = {
  'Dive Deep': {
    signals: [/root cause|traced|inspected|queues|concurrency|logs|discovered|diagnosed/i],
    antiSignals: [/guessed|assumed|probably/i],
  },
  'Insist on the Highest Standards': {
    signals: [/guard|mechanism|check|reject|verified|artifact|prevent|block/i],
    antiSignals: [/be more careful|remember next time|reminded everyone/i],
  },
  Ownership: {
    signals: [/took responsibility|end-to-end|single release script|never published|accountable|fixed the whole/i],
    antiSignals: [/not my job|someone else|blamed/i],
  },
};

<span class="tok-comment">// Full PIVOTS and BAD_EXAMPLE arrays are in chay/pvbt-7-2-leadership-principles/03-lp-angle-pivot-checker.mjs</span>
<span class="tok-comment">// Unit tests verify: all 3 real pivots PASS, BAD_EXAMPLE FAILS, pairwise Jaccard &lt; 0.35</span>
console.log('Unit tests: OK 6/6');</code></pre>

<div class="out">Unit tests: OK 6/6
=== KIEM TRA XOAY GOC: 1 SU CO (11-12/03/2026) -&gt; 3 NGUYEN TAC ===

[PASS] Dive Deep                        | Tin hieu dung: true | Phan tin hieu: false
[PASS] Insist on the Highest Standards  | Tin hieu dung: true | Phan tin hieu: false
[PASS] Ownership                        | Tin hieu dung: true | Phan tin hieu: false
[FAIL] Insist on the Highest Standards  (Mau loi) | Tin hieu dung: false | Phan tin hieu: true

--- DO TRUNG LAP TU VUNG GIUA 3 GOC KE (JACCARD, NGUONG &lt; 0.35) ---
  Dive Deep vs Insist on the Highest Standards   : 0.0746 (TACH GOC TOT)
  Dive Deep vs Ownership                         : 0.0882 (TACH GOC TOT)
  Insist on the Highest Standards vs Ownership   : 0.1525 (TACH GOC TOT)</div>

<p>Notice two crucial rules about pivoting: <strong>one story can be prepared for 3–4 LPs, so you have flexibility before the interview — yet inside a single interview loop, you still try to tell each story only ONCE</strong>. Why? Because after your loop, all interviewers meet in the debrief room. If Interviewer 1 writes up your desktop release story for <em>Dive Deep</em> and Interviewer 3 writes up the exact same incident for <em>Ownership</em>, the panel gets fewer independent data points about your breadth.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Telling the same favorite story to two interviewers in one loop, or forcing a story onto a mismatched LP.</strong> Pivoting is a <em>planning tool</em> so any story can fill whichever LP slot appears first — NOT permission to repeat one incident four times in one day. Worse still is forcing a solo bugfix onto <em>Have Backbone; Disagree and Commit</em> when nobody actually disagreed with you. If a story does not genuinely contain the core tension of the asked principle, pick another story or say honestly: "I haven't faced that exact situation yet; the closest real experience I have is…"</p></div>

<h3>4. The simple math of zero story collisions across a loop (hand calculation + NumPy)</h3>
<p><strong>Everyday analogy:</strong> Suppose you are packing for a multi-day conference. If each shirt only pairs with one specific pair of trousers, spilling coffee on one shirt breaks half your outfits. If each shirt pairs cleanly with three different bottoms, you effortlessly assemble fresh outfits every day without wearing the same shirt twice.</p>
<p>Let us make that intuition mathematically exact — first by hand on a tiny example, then in Python with <code>numpy</code> on all 16 principles.</p>
<p>Model your story bank as a binary matrix <code>M</code> of size <code>S × 16</code>, where <code>S</code> is the number of stories and entry <code>M<sub>i,j</sub> = 1</code> if story <code>i</code> has a practiced angle for principle <code>j</code> (otherwise <code>0</code>). Suppose a full interview loop asks <code>K</code> distinct Leadership Principles <code>L = {j<sub>1</sub>, …, j<sub>K</sub>}</code> (for illustration we model <code>K = 8</code> LP slots across a loop; actual slot counts vary by role and team). You finish the loop with <strong>zero story repeats</strong> if and only if we can pick one distinct story for each of the <code>K</code> asked principles — in graph theory, the maximum bipartite matching on submatrix <code>M[:, L]</code> equals <code>K</code>:</p>
<p><code>P(zero collision) = (number of K-LP draws where max matching = K) / C(16, K)</code></p>
<p><strong>Hand calculation on a tiny 3-story × 4-LP bank (draw <code>K = 2</code> principles):</strong></p>
<ul>
<li>There are <code>C(4, 2) = (4 × 3) / 2 = 6</code> possible pairs of asked principles: <code>{0,1}, {0,2}, {0,3}, {1,2}, {1,3}, {2,3}</code>.</li>
<li>Suppose before pivoting, your mapping is: <code>S0 → {0, 1}</code>, <code>S1 → {0}</code>, <code>S2 → {2, 3}</code>. Check every pair by hand:
  <ul>
  <li><code>{0,1}</code> → assign <code>S1→0, S0→1</code> (OK); <code>{0,2}</code> → <code>S0→0, S2→2</code> (OK); <code>{0,3}</code> → <code>S0→0, S2→3</code> (OK); <code>{1,2}</code> → <code>S0→1, S2→2</code> (OK); <code>{1,3}</code> → <code>S0→1, S2→3</code> (OK).</li>
  <li><code>{2,3}</code> → ONLY <code>S2</code> covers 2 and 3! Maximum matching = <code>1 &lt; 2</code> → <strong>collision!</strong></li>
  </ul>
  So <code>P(zero collision) = 5 / 6 ≈ 0.8333</code>.</li>
<li>Now prepare just <strong>one additional pivot</strong> (<code>S1 → 2</code>) without adding a single new project. For pair <code>{2,3}</code>, you assign <code>S1→2, S2→3</code> (OK!). Zero-collision probability jumps to <code>6 / 6 = 1.0000</code>.</li>
</ul>

<p><strong>Run it step by step (Demo 3 — Python 3.14 + NumPy):</strong> Now scale that exact calculation to all 16 Leadership Principles across 2,000 simulated 8-LP loops (synthetic simulation, fixed <code>seed=42</code>) comparing three banks: <strong>Bank A</strong> (8 stories mapped rigidly to 2 LPs each), <strong>Bank B</strong> (the 8 multi-angle stories from Demo 1), and <strong>Bank C</strong> (10 multi-angle stories — adding just 2 more team/project stories as we will build in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Lesson 7.4</a>). Run <code>.venv/bin/python chay/pvbt-7-2-leadership-principles/02-lp-loop-non-repeat-scheduler.py</code>:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-7-2-leadership-principles/02-lp-loop-non-repeat-scheduler.py</span>
<span class="tok-comment"># Compute probability of zero story repeats across an 8-LP loop (practice assumption;</span>
<span class="tok-comment"># actual loop structures vary by role/team) using bipartite matching + NumPy.</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)

def max_bipartite_matching(adj_matrix: np.ndarray) -&gt; int:
    n_stories, n_slots = adj_matrix.shape
    match_slot = [-1] * n_slots

    def dfs(story_idx: int, visited: list[bool]) -&gt; bool:
        for slot_idx in range(n_slots):
            if adj_matrix[story_idx, slot_idx] == 1 and not visited[slot_idx]:
                visited[slot_idx] = True
                if match_slot[slot_idx] == -1 or dfs(match_slot[slot_idx], visited):
                    match_slot[slot_idx] = story_idx
                    return True
        return False

    matched = 0
    for s in range(n_stories):
        visited = [False] * n_slots
        if dfs(s, visited):
            matched += 1
    return matched

def simulate_zero_collision(matrix: np.ndarray, loop_slots: int = 8, n_trials: int = 2000, seed: int = 42):
    rng = np.random.default_rng(seed)
    n_lps = matrix.shape[1]
    zero_collision_hits = 0
    matched_counts = np.zeros(n_trials, dtype=int)
    for t in range(n_trials):
        drawn_lps = rng.choice(n_lps, size=loop_slots, replace=False)
        k = max_bipartite_matching(matrix[:, drawn_lps])
        matched_counts[t] = k
        if k == loop_slots:
            zero_collision_hits += 1
    return zero_collision_hits / n_trials, float(matched_counts.mean())

<span class="tok-comment"># Exact hand-worked check (5/6 -&gt; 6/6) + 2,000-trial NumPy simulation for Banks A, B, C</span>
<span class="tok-comment"># Full script in chay/pvbt-7-2-leadership-principles/02-lp-loop-non-repeat-scheduler.py</span></code></pre>

<div class="out">Unit tests: OK 6/6
=== VI DU TINH TAY (3 chuyen x 4 LP, rut 2 khe) ===
Truoc khi them 1 goc xoay : 0.8333 (5/6 cap khong trung; bi trung o cap {LP2, LP3})
Sau khi them S1 -&gt; LP2    : 1.0000 (6/6 cap khong trung)

=== MO PHONG 2.000 VONG LOOP (8 KHE LP/LOOP, seed=42, du lieu tong hop) ===
Kho A (8 chuyen cung, 2 LP/chuyen)    : P(0 trung) = 0.0190 [#.............................] | TB ghep: 6.14/8
Kho B (8 chuyen xoay goc, Bai 7.2)    : P(0 trung) = 0.2705 [########......................] | TB ghep: 7.05/8
Kho C (10 chuyen xoay goc, dich 7.4)  : P(0 trung) = 0.8985 [###########################...] | TB ghep: 7.90/8

Thoi gian mo phong (1 lan chay, macOS arm64, Python 3.14): 179.81 ms</div>

<p>Pause and appreciate what that real measurement (run on authoring machine macOS arm64, Python 3.14, single run — your machine timing will differ) just taught you:</p>
<ul>
<li><strong>Bank A (8 rigid stories, 2 LPs each)</strong> covers 16/16 principles on paper, yet has only a <strong>1.90%</strong> chance of getting through an 8-LP loop without repeating a story (averaging <code>6.14/8</code> unique stories). Whenever two LPs from the same pair get drawn together, you collide.</li>
<li><strong>Bank B (the exact same 8 real stories from Demo 1, with 3–5 prepared pivot angles)</strong> jumps more than <strong>14×</strong> to <strong>27.05%</strong> (averaging <code>7.05/8</code>). Why is it not higher yet? Because <code>ST-08</code> (LabFlow) currently carries three people-oriented LPs alone — whenever two of those show up in the same loop, you still collide!</li>
<li><strong>Bank C (10 multi-angle stories — adding just 2 more team/architecture stories)</strong> surges to <strong>89.85%</strong> zero-collision survival (<code>7.90/8</code> unique stories). That is the exact mathematical reason <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Lesson 7.4</a> grows your 8 starter stories into a resilient 10–12 story bank.</li>
</ul>

<h3>5. What if…?, the adversary angle (fabricated LP stories), and the GitLab 31/01/2017 benchmark</h3>
<p><strong>What if… #1: You are a student with zero management experience and get asked about <em>Hire and Develop the Best</em> or <em>Strive to be Earth's Best Employer</em>?</strong> Never invent fake leadership titles. State your actual scope clearly ("In our four-person LabFlow team, I wasn't a formal manager, so here is how I helped raise our team's bar and kept collaboration healthy…") and walk through concrete PR reviews, onboarding help, or blameless checklists.</p>
<p><strong>What if… #2: An interviewer asks "Can you give me another example?" for the same Leadership Principle?</strong> This happens frequently when an interviewer wants to verify whether a behavior is a habit rather than a one-time lucky break. That is why Demo 1 tracks both <em>Primary</em> and <em>Secondary</em> stories per LP (for instance, <code>ST-01</code> primary and <code>ST-03</code> or <code>ST-06</code> secondary for <em>Dive Deep</em>). Take five seconds ("Let me share a second example from a different system — our deploy script commit leak on 15/04/2026") and deliver the second story cleanly.</p>
<p><strong>What if… #3: You realize mid-loop that the best story for Question 4 is one you already told Interviewer 1?</strong> Be transparent: "I shared the desktop release incident earlier today; would you prefer a fresh story from our LLM gateway cost-cap work, or a different angle on that release?" Interviewers appreciate honesty and almost always welcome a fresh example because it gives the debrief committee richer evidence.</p>

<div class="callout danger"><p><strong>Adversary &amp; integrity angle — bought LP templates, hidden AI prompts, and "hero syndrome" stories.</strong> An entire gray market sells pre-written "guaranteed Amazon LP scripts" or encourages candidates to keep an AI prompt window open on a second screen during video interviews. Beyond violating interview integrity (which can disqualify a candidate immediately and jeopardize future applications), fabricated scripts collapse under Amazon's follow-up probing: within two questions ("Which exact config field caused the queue?", "Why did you pick a 60-second sweeper instead of 10 seconds?"), memorized text evaporates. Equally dangerous is the "hero syndrome" story that claims everything went smoothly or blames "incompetent teammates" — that triggers immediate red flags on <em>Earn Trust</em> and <em>Ownership</em>. Use AI strictly as a <strong>practice coach before the interview</strong> to critique your real drafts and drill follow-up questions — never during live rounds.</p></div>

<p><strong>Real public benchmark — GitLab.com database outage (31/01/2017):</strong> If you want to see what top-tier <em>Earn Trust</em>, <em>Dive Deep</em>, <em>Ownership</em>, and <em>Insist on the Highest Standards</em> look like in real industry engineering, read GitLab's official postmortem published on 10 February 2017 (<code>about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/</code>). During heavy database load and replication lag, an engineer accidentally ran <code>rm -rf</code> on the primary database directory; five separate backup/recovery paths failed in different ways, forcing a restore from a 6-hour-old LVM snapshot. Instead of hiding the incident or naming an individual to blame, GitLab documented every technical root cause publicly, verified exact timelines, and published concrete engineering safeguards (such as clearer prompt separation and tested restore drills). That exact posture — <strong>unfiltered facts, zero blame-shifting, root-cause depth, and permanent engineering mechanisms</strong> — is the gold standard behind Amazon's Leadership Principles too.</p>

<h3>6. How companies actually run this</h3>
<p>At Amazon and AWS (as described at a general level on <code>amazon.jobs/content/en/how-we-hire</code> and <code>interviewing-at-amazon</code>), Leadership Principles are not an informal HR chat tacked onto the end of a technical day:</p>
<ul>
<li><strong>Structured LP division before the loop:</strong> Each interviewer in your loop is assigned specific technical competencies and specific Leadership Principles so the panel covers broad ground instead of five people all asking the same generic question.</li>
<li><strong>Verbatim behavioral evidence, not vibes:</strong> Interviewers take detailed notes of what you actually did, what trade-offs you weighed, and what measurable mechanism resulted — then submit their written feedback independently before comparing notes.</li>
<li><strong>Debrief &amp; independent bar calibration:</strong> In the debrief, the hiring panel (including an independent Bar Raiser at Amazon, introduced in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-2-amazon">Lesson 1.2</a>) weighs both technical and LP evidence against the target level bar. Strong LP evidence can elevate a close call; persistent LP anti-signals (blaming others, refusing to dig into root cause, shipping without verification) can produce a no-hire decision even after clean coding rounds.</li>
<li><strong>Transferable across big tech:</strong> Even when you interview at Google, Microsoft, Shopee, or Grab — where exact principle names differ (covered next in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">Lesson 7.3</a>) — the discipline of mapping real, verifiable engineering stories to behavioral signals transfers almost one-to-one.</li>
</ul>

<h3>7. What interviewers will ask</h3>
<p>Below are four realistic Amazon-style behavioral questions progressing from Intern/OJT to 3+ years, each mapped to specific Leadership Principles with a concise model answer, a likely "why" follow-up, and the most common mistake:</p>

<ol>
<li><strong>Intern / OJT · <em>Customer Obsession</em> + <em>Insist on the Highest Standards</em>:</strong> <em>"Tell me about a time a change you shipped broke something users depended on, and what you changed afterward."</em>
<ul>
<li><strong>Short model answer:</strong> Use <strong>ST-04 (22/01/2026)</strong>: "On <code>notes.example</code>, production accidentally ran an older partial build that omitted <code>/api/v1/tags</code>, returning 404 to users. I first restored a complete build, then refused to rely on manual clicks — I added an automated post-deploy smoke-test hitting core GET routes so any 404 marks the deploy failed immediately."</li>
<li><strong>Likely "why" follow-up:</strong> "Why did you choose a 404 check on core GET routes instead of only checking HTTP 200 on <code>/health</code>?" (Answer: <code>/health</code> can still return 200 on an older build missing newly mounted routes.)</li>
<li><strong>Common mistake:</strong> Stopping at "I redeployed and checked it in my browser" with no automated guard to prevent recurrence.</li>
</ul>
</li>

<li><strong>New Grad / SDE I · <em>Dive Deep</em> + <em>Ownership</em>:</strong> <em>"Tell me about a time an automation tool or framework behaved differently from what you expected. How did you uncover the root cause?"</em>
<ul>
<li><strong>Short model answer:</strong> Use <strong>ST-01 (11–12/03/2026)</strong>: "During desktop app releases, multiple sessions triggered releases together, causing 11 version bumps in 4.5 hours, versions bumped yet never published, and one version built twice overwriting the same release. I inspected the GitHub Actions runs and discovered <code>concurrency:</code> only queues runs rather than blocking duplicates. I took end-to-end ownership: wrote one release script verifying no active build and unused version, verified artifact lists post-build, and added a workflow guard blocking overwrites."</li>
<li><strong>Likely "why" follow-up:</strong> "Why put guards in both the local release script AND the GitHub Actions workflow instead of just one place?" (Answer: defense in depth — if someone triggers the workflow directly bypassing the script, the workflow guard still protects published releases.)</li>
<li><strong>Common mistake:</strong> Blaming GitHub Actions as "buggy" without reading the exact queueing semantics.</li>
</ul>
</li>

<li><strong>1–2 years · <em>Frugality</em> + <em>Learn and Be Curious</em> + <em>Are Right, A Lot</em>:</strong> <em>"Tell me about a time you had to build a reliable system under tight cost or hardware limits — especially when a technical assumption turned out to be wrong."</em>
<ul>
<li><strong>Short model answer:</strong> Use <strong>ST-06 (notes.example AI Gateway)</strong>: "Running AI features on a self-funded platform, I routed all LLM calls through one unified gateway with an env-configurable <code>task → model</code> table, two-tier daily spend caps (soft cap stops background jobs, hard cap stops all), and background jobs OFF by default after a forgotten flag once auto-generated morning posts. When I measured real traffic, I found single-turn pricing did not predict agent tool-loop costs because hidden wrapper tokens and <code>reasoning_tokens</code> multiplied spend, and one model ignored <code>max_tokens</code> — so I removed that model and tuned routing from measured loop cost."</li>
<li><strong>Likely "why" follow-up:</strong> "Why keep a soft cap separate from a hard cap instead of one single daily kill switch?" (Answer: preserves interactive user features while shedding non-urgent background work first.)</li>
<li><strong>Common mistake:</strong> Claiming "we saved 80% cost" with a made-up percentage instead of explaining concrete observed mechanisms and real measurements.</li>
</ul>
</li>

<li><strong>3+ years · <em>Earn Trust</em> + <em>Success and Scale Bring Broad Responsibility</em>:</strong> <em>"Tell me about a time a mistake in your workflow created risk beyond your own task. How did you handle communication and rebuild trust?"</em>
<ul>
<li><strong>Short model answer:</strong> Use <strong>ST-05 (02/05/2026)</strong> (or <strong>ST-03 15/04/2026</strong>): "On 02/05/2026, running local dev/test with real Cloudflare R2 keys polluted our production bucket with 64 test files, and an automated run sent real report emails causing dozens of bounces to fake addresses. I cleaned all 64 files immediately, documented the exact root cause openly instead of brushing it off, and built a storage and email sandbox that activates automatically outside production and is mandatory in tests so external mail servers and production storage are isolated from developer runs."</li>
<li><strong>Likely "why" follow-up:</strong> "How do you guarantee a new developer won't accidentally disable that sandbox during debugging?" (Answer: default-safe behavior — tests force the sandbox on automatically, and production keys are never required in local test configs.)</li>
<li><strong>Common mistake:</strong> Downplaying the external impact ("it was just a few test emails") instead of recognizing sender-reputation and production-data blast radius.</li>
</ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Open Amazon's official Leadership Principles page (link below) and read all 16 principles verbatim for 5 minutes. Pick <strong>2 principles</strong> whose official paragraph surprised you compared to its short title, and write one sentence explaining the difference.</li>
<li>Run <code>node chay/pvbt-7-2-leadership-principles/01-lp-coverage-and-tension-audit.mjs</code>. Then edit a local copy of <code>STORIES</code> for your real projects: replace the placeholder in <code>ST-08</code> with your verified <code>LabFlow</code> / group-project numbers (PR count, real commit count, or real scope decision), and add one more real team story so <code>Are Right, A Lot</code> and <code>Strive to be Earth's Best Employer</code> each have a primary story.</li>
<li>Take one incident from your own work and write <strong>two distinct 90-second English pivots</strong> for two different LPs (following the template in <code>PIVOTS</code> inside <code>chay/pvbt-7-2-leadership-principles/03-lp-angle-pivot-checker.mjs</code>). Run the checker to verify both pass signals/anti-signals and score Jaccard overlap <code>&lt; 0.35</code>.</li>
<li>Run <code>.venv/bin/python chay/pvbt-7-2-leadership-principles/02-lp-loop-non-repeat-scheduler.py</code>, then modify <code>BANK_B_PIVOT_8</code> with your own story-to-LP matrix to see your personal zero-collision probability across an 8-LP loop. Set a 2-minute phone timer and speak one pivoted English answer aloud (combine with <a href="/courses/tieng-anh-ky-thuat-di-lam">Technical English at Work</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-4-mock-behavioral">Lesson 11.4</a> later).</li>
</ol>
<p><strong>Done when:</strong> All three scripts print <code>Unit tests: OK 6/6</code>, your customized audit reports <code>16/16</code> coverage with zero unresolved <code>[fill in ...]</code> placeholders, your two custom pivots score <code>PASS</code> with Jaccard similarity <code>&lt; 0.35</code>, and you have spoken at least one 2-minute pivoted answer aloud under a timer.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Leadership Principles (LPs)</span><span class="v">Amazon's 16 official operating principles used to guide daily decisions and grade behavioral evidence across every interview round.</span></div>
<div class="kv"><span class="k">Tension pair</span><span class="v">Two Leadership Principles that deliberately counterbalance each other (such as Bias for Action vs. Dive Deep) to test practical judgment.</span></div>
<div class="kv"><span class="k">Positive signal / Anti-signal</span><span class="v">Observable behaviors that prove a principle vs. red-flag habits (blaming, guessing, slogan-reciting) that fail it.</span></div>
<div class="kv"><span class="k">Scope translation</span><span class="v">Mapping broad principles (like Hire and Develop the Best) honestly to intern or new-grad scope such as PR reviews, onboarding, and team norms.</span></div>
<div class="kv"><span class="k">Multi-angle pivoting</span><span class="v">Reframing one real incident around different entry tensions, actions, and mechanisms so it can answer multiple LPs without copy-pasting the same speech.</span></div>
<div class="kv"><span class="k">Story collision</span><span class="v">Repeating the same incident to two different interviewers in one loop, reducing independent evidence during the hiring debrief.</span></div>
<div class="kv"><span class="k">Bipartite matching</span><span class="v">Matching stories to asked LP slots one-to-one so every slot in an interview loop receives a distinct, non-repeated story.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Always read all 16 Amazon Leadership Principles verbatim on the official <code>amazon.jobs</code> page — never rely on blog summaries or name-drop LP slogans without concrete actions.</li>
<li>Understand the 16 principles as four clusters and four <strong>tension pairs</strong> (speed vs. depth, high bar vs. delivery, big vision vs. frugality, backbone vs. trust) so your stories show balanced judgment.</li>
<li>Even as a student or fresher, you can cover all 16/16 principles honestly using your own projects (Minh's samples: <code>notes.example</code>, <code>TaskHub</code>, <code>LabFlow</code>) by translating "manager-sounding" LPs to peer-level scope — never fabricate user counts or titles.</li>
<li>Multi-angle pivoting shifts entry tension, highlighted action, evidence anchor, and closing takeaway on one rich incident — keeping pairwise vocabulary overlap low (<code>&lt; 0.35</code> in Demo 2) while staying 100% truthful.</li>
<li>Pivoting gives you flexibility <em>before</em> the loop, yet you still aim for zero story reuse <em>during</em> the loop: our NumPy matching simulation shows 8 multi-angle stories beat 8 rigid stories by more than 14× (<code>0.2705</code> vs. <code>0.0190</code>), and growing to 10–12 stories in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Lesson 7.4</a> pushes zero-collision survival near <code>90%</code>.</li>
<li>Treat real blameless postmortems like GitLab's 31/01/2017 report as your integrity benchmark: unfiltered facts, zero blame-shifting, root-cause depth, and permanent engineering mechanisms.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Leadership Principles (Official Page)</span><span class="lc-sub">Read all 16 principles verbatim directly from Amazon to verify exact wording and behavioral nuances before every interview.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Interviewing at Amazon (Official Guide)</span><span class="lc-sub">Amazon's official explanation of behavioral interviews, STAR responses, and how interviewers probe for concrete evidence.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Amazon SDE II Interview Prep (Official Guide)</span><span class="lc-sub">See how Amazon combines technical depth with Leadership Principles expectations as engineering scope grows.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem of Database Outage (31/01/2017)</span><span class="lc-sub">A real public benchmark of Earn Trust, Ownership, Dive Deep, and Insist on the Highest Standards without blame-shifting.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.2 · Behavioral đi sâu</span>
<h2>Amazon Leadership Principles: đọc nguyên văn đủ 16 nguyên tắc và ghép đúng câu chuyện thật của bạn</h2>
<p class="lead">Biết khung STAR và trụ được trước câu hỏi đào sâu năm tầng mới là một nửa cuộc chơi khi phỏng vấn viên Amazon hay AWS mở máy tính. Mọi câu hỏi hành vi trong vòng phỏng vấn Amazon đều bám thẳng vào một hoặc hai trong số 16 <strong>Leadership Principles</strong> (nguyên tắc lãnh đạo) — và họ chấm câu chuyện của bạn theo <strong>nguyên văn</strong> trên trang chính thức, chứ không theo vài dòng tóm tắt trên mạng. Trong bài này, bạn sẽ học cách đọc nguyên văn đủ 16 nguyên tắc cùng bốn cặp nguyên tắc đối lập, ghép trọn 16/16 nguyên tắc (kể cả những nguyên tắc nghe "giống sếp") vào việc mẫu từ notes.example, TaskHub và đồ án LabFlow<code></code> mà không bịa một con số nào, rồi xoay một câu chuyện mạnh sang nhiều nguyên tắc nhưng vẫn tránh kể trùng chuyện trong cùng một vòng loop.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2 (câu chuyện STAR)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-4-ngan-hang">IT Interview Prep 3.4 (ngân hàng 30 câu hỏi hành vi)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-2-amazon">Bài 1.2 (quy trình tuyển Amazon/AWS &amp; Bar Raiser)</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-1-neu-da-hoc-star">Bài 7.1 (đào sâu năm tầng &amp; hiệu chỉnh phạm vi)</a>: bốn ô STAR cơ bản, tách "em" với "nhóm", trực giác Bar Raiser chống trôi chuẩn và thang hỏi xoáy năm tầng. Bài này không lặp lại phần đó — toàn bộ dung lượng đi sâu vào đọc nguyên văn 16 nguyên tắc, bản đồ câu chuyện thật phủ 16/16 và kỹ thuật xoay góc nhiều nguyên tắc. Văn hoá Google và Microsoft học ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">Bài 7.3</a>; mở rộng thành kho 12 câu chuyện hoàn chỉnh ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Bài 7.4</a>.</p></div>

<h3>1. Đọc nguyên văn trang chính thức — và bốn cặp nguyên tắc đối lập bạn buộc phải hiểu</h3>
<p><strong>Liên tưởng đời thường:</strong> Chuẩn bị phỏng vấn Amazon bằng cách nghe truyền miệng trên diễn đàn giống như đi thi bằng lái mà chỉ hỏi bạn bè — đứa thì bảo "cứ chạy nhanh kẻo cản đường", đứa lại bảo "cứ bò thật chậm". Đọc nguyên văn trang Leadership Principles chính thức giống như đọc thẳng bảng chấm điểm của giám khảo trước khi lên xe: bạn thấy rõ vừa có chân ga vừa có chân phanh, và biết chính xác lúc nào họ chấm cái nào.</p>
<p>Trên trang tuyển dụng chính thức của Amazon (<code>amazon.jobs/content/en/our-workplace/leadership-principles</code>), mỗi Leadership Principle (nguyên tắc lãnh đạo) đều có hai phần: tiêu đề ngắn (ví dụ <em>Dive Deep</em> — đào sâu) và một đoạn văn ngắn định nghĩa hành vi cụ thể Amazon chờ đợi — thường kèm luôn mặt đánh đổi mà họ cảnh báo. Vì trang <code>amazon.jobs</code> dựng bằng JavaScript và Amazon có thể cập nhật câu chữ theo thời gian, danh sách 16 tên nguyên tắc dùng trong bài này theo ghi nhận đã kiểm của khoá học, và <strong>bạn bắt buộc mở trực tiếp đường dẫn trang chính thức ở cuối bài để đối chiếu nguyên văn mới nhất</strong> trước khi đi phỏng vấn.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc nguyên văn</span><span class="lz-d">Mở trang Leadership Principles chính thức của Amazon, đọc từng câu định nghĩa chứ không chỉ đọc lướt tiêu đề 2–4 từ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Rút tín hiệu dương</span><span class="lz-d">Hỏi: hành động cụ thể, sự đánh đổi hoặc cơ chế kỹ thuật bền vững nào chứng minh ứng viên thật sự làm đúng câu đó?</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Rút phản tín hiệu</span><span class="lz-d">Hỏi: điều gì nghe như khẩu hiệu đẹp nhưng lại trượt nguyên tắc này (vd: làm ẩu lấy nhanh, đổ lỗi công cụ, hứa "lần sau cẩn thận hơn")?</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gắn câu hỏi và chuyện thật</span><span class="lz-d">Viết câu hỏi phỏng vấn tương ứng cho nguyên tắc đó, rồi ghép câu chuyện thật kèm bằng chứng kiểm được.</span></div>
</div>

<p>Học thuộc lòng 16 cái tên rời rạc rất dễ rối. Gom chúng thành <strong>bốn cụm chức năng</strong> giúp bạn nhìn thấy cả hệ thống chỉ trong một lần liếc:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cụm 1 · Khách hàng &amp; Trách nhiệm</span><span class="lz-v"><strong>Customer Obsession</strong> (Ám ảnh vì khách hàng) · <strong>Ownership</strong> (Làm chủ) · <strong>Earn Trust</strong> (Gây dựng niềm tin) · <strong>Deliver Results</strong> (Giao kết quả) — Bắt đầu từ nỗi đau thật của người dùng, nhận trách nhiệm trọn vẹn vượt ngoài thẻ việc của mình, trung thực khi sai và giao được kết quả đo được dù gặp trở ngại.</span></div>
<div class="lz-layer"><span class="lz-k">Cụm 2 · Sáng tạo &amp; Chuẩn cao</span><span class="lz-v"><strong>Invent and Simplify</strong> (Sáng tạo và đơn giản hoá) · <strong>Insist on the Highest Standards</strong> (Khăng khăng giữ chuẩn cao nhất) · <strong>Dive Deep</strong> (Đào sâu) · <strong>Learn and Be Curious</strong> (Ham học hỏi và tò mò) — Thay quy trình thủ công rối rắm bằng cơ chế gọn nhẹ, từ chối giải pháp chắp vá, lần tận gốc tới log/code và học nhanh mảng mới.</span></div>
<div class="lz-layer"><span class="lz-k">Cụm 3 · Phán đoán &amp; Tốc độ</span><span class="lz-v"><strong>Are Right, A Lot</strong> (Phán đoán đúng nhiều) · <strong>Bias for Action</strong> (Thiên về hành động) · <strong>Frugality</strong> (Tiết kiệm có trí tuệ) · <strong>Have Backbone; Disagree and Commit</strong> (Có chính kiến; bất đồng rồi cam kết) — Dùng dữ liệu và góc nhìn trái chiều để quyết đúng, đi nhanh ở quyết định đảo ngược được, làm được nhiều trong giới hạn tài nguyên và dám phản biện lịch sự rồi dốc sức theo quyết định chung.</span></div>
<div class="lz-layer"><span class="lz-k">Cụm 4 · Con người &amp; Tầm ảnh hưởng rộng</span><span class="lz-v"><strong>Think Big</strong> (Nghĩ lớn) · <strong>Hire and Develop the Best</strong> (Tuyển và phát triển người giỏi nhất) · <strong>Strive to be Earth's Best Employer</strong> (Phấn đấu thành nơi làm việc tốt nhất) · <strong>Success and Scale Bring Broad Responsibility</strong> (Thành công và quy mô đi kèm trách nhiệm rộng lớn) — Thiết kế vượt khỏi miếng vá ngắn hạn, nâng mặt bằng đồng đội quanh mình, tạo môi trường làm việc an toàn và tính tới bán kính ảnh hưởng bên ngoài code của mình.</span></div>
</div>

<p>Điểm thông minh nhất của bộ 16 nguyên tắc Amazon là chúng được cố ý xếp thành <strong>các cặp nguyên tắc đối lập</strong> (tension pairs) — giống hệt chiếc ô tô phải có cả chân ga lẫn chân phanh. Nếu câu chuyện nào của bạn cũng lao thật nhanh mà chẳng kiểm chứng gì, bạn đạt <em>Bias for Action</em> nhưng rớt nặng ở <em>Dive Deep</em> và <em>Insist on the Highest Standards</em>. Ngược lại, nếu bạn bàn ba tuần cho một quyết định dễ đảo ngược rồi trễ hạn, bạn rớt <em>Bias for Action</em> và <em>Deliver Results</em>. Người phỏng vấn tìm <strong>khả năng phán đoán cân bằng giữa hai lực kéo</strong>:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bias for Action ↔ Dive Deep</div><div class="lz-nsub">Quyết nhanh ở lựa chọn đảo ngược được so với dừng lại soi log, mã nguồn và số đo thật khi cảm tính vênh với dữ liệu.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Insist on the Highest Standards ↔ Deliver Results</div><div class="lz-nsub">Từ chối giao bản phát hành lỗi hay chốt kiểm yếu so với biết cắt phạm vi thực tế để người dùng có thứ chạy được đúng hạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Think Big ↔ Frugality</div><div class="lz-nsub">Thiết kế cơ chế tái dùng được (như hệ agent thuê việc bằng lease) so với giữ hệ thống bền bỉ trên đúng một VPS 6 GB RAM và trần tiền LLM hằng ngày.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Have Backbone; Disagree and Commit ↔ Earn Trust</div><div class="lz-nsub">Dám phản biện bằng dữ liệu khi thấy sai so với lắng nghe thẳng thắn, nhận lỗi khi mình sai và ủng hộ trọn vẹn quyết định cuối cùng.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đọc khẩu hiệu tên Leadership Principles thay vì đưa bằng chứng hành vi.</strong> Nhiều ứng viên học thuộc câu "Qua chuyện này em thể hiện Customer Obsession, Ownership và Dive Deep". Người phỏng vấn kỳ cựu sẽ gạch bỏ trong đầu mọi khẩu hiệu bạn tự dán nhãn và chỉ ghi chép sự thật: cái gì hỏng, bạn kiểm lệnh hay số đo nào, bạn đã loại phương án nào và cơ chế gì thay đổi vĩnh viễn. Hãy kể hành động cụ thể; để người phỏng vấn tự chấm tên nguyên tắc.</p></div>

<h3>2. Bản đồ đủ 16 nguyên tắc từ câu chuyện mẫu: notes.example, TaskHub và đồ án LabFlow</h3>
<p>Sinh viên và kỹ sư mới ra trường hay hoảng khi nhìn đủ 16 nguyên tắc: "Em chưa từng quản lý đội 20 người — lấy đâu ra chuyện cho <em>Hire and Develop the Best</em> hay <em>Success and Scale Bring Broad Responsibility</em>?" Câu trả lời là <strong>dịch đúng phạm vi một cách trung thực</strong> (scope translation). Ứng viên intern hay new grad được chấm theo thang intern/new grad, không phải thang giám đốc. Điều họ đòi hỏi là <strong>tinh thần làm chủ thật trong chính hệ thống bạn đã dựng và vận hành</strong>.</p>
<p>Bảng dưới đây ghép trọn <strong>đủ 16 Amazon Leadership Principles</strong> vào 8 câu chuyện khởi đầu lấy từ notes.example<code></code>, <code>TaskHub</code> và đồ án nhóm <code>LabFlow</code> — tuyệt đối không bịa số người dùng, và đánh dấu rõ <code>[điền số thật của bạn]</code> ở chỗ số liệu đồ án nhóm phải lấy từ lịch sử Git/TaskHub của chính bạn:</p>

<table>
<thead>
<tr><th>Nguyên tắc (Leadership Principle)</th><th>Tín hiệu dương vs. Phản tín hiệu</th><th>Ghép câu chuyện mẫu của Minh</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Customer Obsession</strong> (Ám ảnh vì khách hàng)</td><td>Bắt đầu từ trải nghiệm thật của người dùng cuối; <em>phản:</em> thấy "build xanh" là mừng dù người dùng gặp lỗi.</td><td><strong>ST-04 (22/01/2026)</strong>: Production chạy bản build cũ dựng dở không gắn route <code>/api/v1/tags</code> gây 404 → thêm cửa kiểm sau deploy (smoke-test) gọi các route GET cốt lõi, gặp 404 là coi deploy hỏng. <em>Phụ:</em> ST-06 (phát hiện "stream giả" đổ cả trăm chunk cùng 1 ms làm người dùng không thấy chữ chảy dần).</td></tr>
<tr><td><strong>2. Ownership</strong> (Làm chủ)</td><td>Sửa tận gốc lỗ hổng hệ thống vượt ngoài thẻ việc trước mắt; <em>phản:</em> để lại trạng thái dở dang hay nói "không phải việc em".</td><td><strong>ST-03 (15/04/2026)</strong>: Script deploy đẩy <code>HEAD</code> lúc đẩy thay vì commit đã deploy, làm 19 commit chưa deploy lọt lên GitHub → chốt cứng mã commit (SHA) ngay lúc bắt đầu và chỉ đẩy đúng SHA đó. <em>Phụ:</em> ST-01, ST-02, ST-05.</td></tr>
<tr><td><strong>3. Earn Trust</strong> (Gây dựng niềm tin)</td><td>Thừa nhận sai sót công khai, dẫn chứng kiểm được, bảo vệ an toàn dữ liệu; <em>phản:</em> giấu lỗi hoặc đổ tại công cụ/đồng đội.</td><td><strong>ST-03 (15/04/2026)</strong> &amp; <strong>ST-05 (02/05/2026)</strong>: Nhận thẳng lỗi làm lọt 19 commit (ST-03) và lỗi dùng khoá R2 thật để lại 64 tệp rác trên bucket production + gửi hàng chục thư thật bị trả về (ST-05), rồi xây chốt kỹ thuật thay vì hứa miệng.</td></tr>
<tr><td><strong>4. Deliver Results</strong> (Giao kết quả)</td><td>Giao được đầu ra ổn định bất chấp xung đột, giới hạn phần cứng hay hạn gấp; <em>phản:</em> kể vất vả mà không có kết quả chạy thật.</td><td><strong>ST-02 (23/01 &amp; 26/01/2026)</strong>: Hai quy trình deploy khi push lên <code>main</code> đua nhau gây lỗi feed 500 (schema CSDL đi sau ảnh) và <code>Exited (137)</code> + container mồ côi → bỏ deploy-khi-push, chuyển sang một script tay có trình tự cố định. <em>Phụ:</em> ST-04, ST-07.</td></tr>
<tr><td><strong>5. Invent and Simplify</strong> (Sáng tạo và đơn giản hoá)</td><td>Thay quy trình dễ hỏng bằng cơ chế gọn hơn, tự phát hiện kẹt; <em>phản:</em> chồng thêm nhiều lớp phức tạp không ai hiểu.</td><td><strong>ST-07 (TaskHub)</strong>: Thiết kế agent AI như thành viên nhận việc bằng <code>lease</code> (thuê việc có hạn) + <code>heartbeat</code>, kèm bộ quét mỗi 60 giây tự gắn cờ <code>Blocked</code> và báo người phụ trách khi hết hạn. <em>Phụ:</em> ST-01 (gom về một script phát hành duy nhất).</td></tr>
<tr><td><strong>6. Insist on the Highest Standards</strong> (Giữ chuẩn cao nhất)</td><td>Từ chối chắp vá khi lỗi lặp lại, nâng mặt bằng bằng chốt kiểm tự động; <em>phản:</em> chấp nhận sửa tay lặp đi lặp lại.</td><td><strong>ST-01 (11–12/03/2026)</strong> &amp; <strong>ST-04 (22/01/2026)</strong>: Sau 11 lần tăng phiên bản trong 4,5 giờ và dựng đè hai lượt lên cùng bản phát hành app desktop, đặt hai lớp chốt độc lập (script kiểm trước khi dựng + chốt workflow chặn dựng đè + kiểm lại danh sách tệp sau dựng).</td></tr>
<tr><td><strong>7. Dive Deep</strong> (Đào sâu)</td><td>Soi log, cấu hình và số đo thực tế khi giả định sai; <em>phản:</em> đoán mò ở bề mặt rồi vá đại.</td><td><strong>ST-01 (11–12/03/2026)</strong>: Lần ra lý do <code>concurrency:</code> của GitHub Actions không chặn được lượt phát hành trùng — vì nó chỉ <em>xếp hàng</em> chứ không chặn bản đã công bố. <em>Phụ:</em> ST-06 (đo thật giá vòng lặp agent khác xa bảng giá lẻ và phát hiện lỗi stream do tải chồng thay vì đổ oan model).</td></tr>
<tr><td><strong>8. Learn and Be Curious</strong> (Ham học hỏi và tò mò)</td><td>Tự đo kiểm công nghệ mới vượt ngoài tài liệu quảng cáo; <em>phản:</em> chạy tạm được là thôi không tìm hiểu sâu.</td><td><strong>ST-06 (Cổng LLM notes.example)</strong>: Đo thật hành vi cổng LLM: phát hiện token bọc ẩn trong vòng lặp tool, cơ chế tính tiền <code>reasoning_tokens</code>, model phớt lờ <code>max_tokens</code>, "stream giả" 1 ms và giới hạn ~100–125 giây lỗi 524 của Cloudflare buộc phải stream hoặc chạy nền.</td></tr>
<tr><td><strong>9. Are Right, A Lot</strong> (Phán đoán đúng nhiều)</td><td>Kiểm chứng lại niềm tin ban đầu bằng dữ liệu, biết sửa nhận định sai; <em>phản:</em> cố bảo vệ giả định đầu tiên dù bằng chứng ngược lại.</td><td><strong>ST-06 (Cổng LLM)</strong> &amp; <strong>ST-02 (Deploy đua nhau)</strong>: Suýt ghi lỗi <code>Upstream stream ended without a terminal response event</code> là "model hỏng", nhưng kiểm tra thấy có phép đo khác chạy chồng, đo lại lúc vắng thì chạy đúng — tránh đổi nhầm nhà cung cấp. Cũng nhận ra tự động deploy-khi-push hại hơn lợi trên VPS 6 GB một người vận hành.</td></tr>
<tr><td><strong>10. Bias for Action</strong> (Thiên về hành động)</td><td>Hành động dứt khoát ở quyết định đảo ngược được thay vì chờ hoàn hảo; <em>phản:</em> chần chừ quá lâu hoặc làm liều việc không thể hoàn tác.</td><td><strong>ST-02 (23/01 &amp; 26/01/2026)</strong>: Tắt ngay deploy tự động khi push sau lần đụng thứ hai để chặn sập production trước, rồi chuẩn hoá script tay theo trình tự rõ ràng. <em>Phụ:</em> ST-07 (dựng bộ quét lease 60 giây gọn nhẹ chạy ngay thay vì ngồi vẽ hệ điều phối cồng kềnh).</td></tr>
<tr><td><strong>11. Frugality</strong> (Tiết kiệm có trí tuệ)</td><td>Đạt độ tin cậy cao trong giới hạn phần cứng/ngân sách chặt; <em>phản:</em> đụng vấn đề là đòi nâng máy/tăng ngân sách trước khi cắt lãng phí.</td><td><strong>ST-06 (Cổng LLM)</strong>: Gom mọi lời gọi AI qua một cổng duy nhất có bảng "việc → model" đổi qua biến môi trường (việc nền dùng model rẻ, việc người dùng đọc dùng model tốt hơn), trần tiền hai mức theo ngày (mức mềm cắt việc chạy nền, mức cứng cắt tất cả), việc chạy nền mặc định TẮT và loại bỏ model phớt lờ <code>max_tokens</code>.</td></tr>
<tr><td><strong>12. Have Backbone; Disagree and Commit</strong> (Có chính kiến; bất đồng rồi cam kết)</td><td>Phản biện thẳng thắn bằng dữ liệu khi thấy chưa ổn, rồi dốc sức theo quyết định chung; <em>phản:</em> im lặng rồi than sau lưng, hoặc bảo thủ không lắng nghe.</td><td><strong>ST-08 (Đồ án LabFlow)</strong>: Tranh luận lịch sự trong buổi chốt phạm vi về việc bảo vệ luật chống đặt trùng phòng trước hạn nộp — đưa tình huống lỗi cụ thể [điền số thật từ đồ án LabFlow của bạn], lắng nghe áp lực lịch của bạn cùng nhóm, chốt mốc gọn hơn rồi cam kết làm trọn vẹn phần chung.</td></tr>
<tr><td><strong>13. Think Big</strong> (Nghĩ lớn)</td><td>Thiết kế cơ chế mở rộng được cho tương lai thay vì vá cục bộ; <em>phản:</em> chỉ nghĩ vừa đủ xong bài hôm nay.</td><td><strong>ST-07 (TaskHub)</strong>: Thay vì gắn một ô chat AI rời rạc, thiết kế agent AI như thành viên chính thức có <code>lease</code>, <code>heartbeat</code> và cơ chế tự báo <code>Blocked</code> sau 60 giây để người và agent vận hành chung trên một quy trình dự án.</td></tr>
<tr><td><strong>14. Hire and Develop the Best</strong> (Tuyển và phát triển người giỏi)</td><td><em>Phạm vi sinh viên/new grad:</em> nâng năng lực bạn cùng nhóm qua review PR có tâm, tài liệu cài đặt và ngồi gỡ lỗi chung; <em>phản:</em> giữ bí quyết riêng hoặc âm thầm viết lại bài của bạn.</td><td><strong>ST-08 (Đồ án LabFlow)</strong>: Hỗ trợ bạn cùng nhóm cài môi trường Node/Docker, viết nhận xét review PR chỉ rõ test biên [điền số PR và thời gian tiết kiệm thật trong nhóm bạn] để các bạn tự làm chủ module của mình.</td></tr>
<tr><td><strong>15. Strive to be Earth's Best Employer</strong> (Môi trường làm việc tốt nhất)</td><td><em>Phạm vi sinh viên/new grad:</em> giữ nhóm tôn trọng, không đổ lỗi, an toàn để báo sớm khi kẹt; <em>phản:</em> mỉa mai lỗi của bạn hoặc mặc kệ đồng đội quá tải.</td><td><strong>ST-08 (Đồ án LabFlow)</strong>: Khi sát hạn đồ án, chuyển cách họp từ "ai làm hỏng" sang checklist chung và bàn giao thẻ việc rõ ràng [điền cải tiến retro thật của nhóm bạn] để thành viên ít nói dám báo kẹt sớm.</td></tr>
<tr><td><strong>16. Success and Scale Bring Broad Responsibility</strong> (Trách nhiệm rộng lớn)</td><td>Tính trước bán kính ảnh hưởng tới dữ liệu thật và hệ thống bên ngoài; <em>phản:</em> xem nhẹ lỗi dev vì "chỉ là chạy thử thôi".</td><td><strong>ST-05 (02/05/2026)</strong>: Chạy dev/test trên máy cá nhân với khoá R2 thật làm 64 tệp rác lọt lên bucket production và gửi email báo cáo thật gây hàng chục thư bị trả về tới địa chỉ giả → xây hộp cát lưu trữ + email tự bật ngoài production (bắt buộc trong test) để lỗi dev không bao giờ tràn ra ngoài.</td></tr>
</tbody>
</table>

<div class="note-ct"><strong>Cách sinh viên trả lời bốn nguyên tắc nghe "giống sếp" một cách trung thực:</strong> Không ai đòi thực tập sinh hay new grad phải từng tuyển dụng 10 kỹ sư senior. Người phỏng vấn quy đổi <em>Hire and Develop the Best</em> về "bạn đã giúp đồng đội giỏi lên thế nào qua review PR (xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-2-viet-review">Agile Teamwork 4.2</a>), pair debugging hay tài liệu onboarding?", <em>Strive to be Earth's Best Employer</em> về "bạn giữ không khí nhóm sinh viên không đổ lỗi ra sao khi áp lực hạn nộp?", <em>Think Big</em> về "chỗ nào bạn từng thiết kế một cơ chế sạch mở rộng được (như <a href="/courses/huong-dan-ct-work/learn?lessonSlug=ctw-11-ai-agent-tich-hop">mô hình agent AI dùng lease (Hướng dẫn CT Work, bài 11)</a>) thay vì vá tạm?", và <em>Success and Scale Bring Broad Responsibility</em> về "bạn chắn bán kính ảnh hưởng ra máy chủ mail ngoài và kho production ra sao (như hộp cát ngày 02/05/2026)?"</div>

<p><strong>Chạy thử từng bước (Demo 1 — Node.js):</strong> Đừng đoán bằng cảm giác xem kho câu chuyện của mình đã phủ đủ 16 nguyên tắc và cân bằng 4 cặp đối lập chưa. Chạy chương trình kiểm toán dưới đây trên máy bạn bằng lệnh <code>node chay/pvbt-7-2-leadership-principles/01-lp-coverage-and-tension-audit.mjs</code>. Nó kiểm độ phủ 16/16, cân bằng cặp đối lập và gắn cờ ngay câu chuyện nào còn ô <code>[điền số thật]</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-7-2-leadership-principles/01-lp-coverage-and-tension-audit.mjs</span>
<span class="tok-comment">// Kiem toan do phu 16 Amazon Leadership Principles + 4 cap nguyen tac doi lap</span>
<span class="tok-comment">// tu 8 cau chuyen THAT (notes.example, TaskHub, do an LabFlow).</span>
<span class="tok-comment">// Luu y: Doi chieu nguyen van tren amazon.jobs/content/en/our-workplace/leadership-principles.</span>

import assert from 'node:assert/strict';

const LP_CLUSTERS = {
  'Customer &amp; Ownership': [
    'Customer Obsession', 'Ownership', 'Earn Trust', 'Deliver Results',
  ],
  'Invention &amp; Rigor': [
    'Invent and Simplify', 'Insist on the Highest Standards', 'Dive Deep', 'Learn and Be Curious',
  ],
  'Judgment &amp; Speed': [
    'Are Right, A Lot', 'Bias for Action', 'Frugality', 'Have Backbone; Disagree and Commit',
  ],
  'People &amp; Broad Impact': [
    'Think Big', 'Hire and Develop the Best',
    "Strive to be Earth's Best Employer", 'Success and Scale Bring Broad Responsibility',
  ],
};

const ALL_LPS = Object.values(LP_CLUSTERS).flat();
const TENSION_PAIRS = [
  ['Bias for Action', 'Dive Deep'],
  ['Insist on the Highest Standards', 'Deliver Results'],
  ['Think Big', 'Frugality'],
  ['Have Backbone; Disagree and Commit', 'Earn Trust'],
];

const STORIES = [
  { id: 'ST-01', source: 'notes.example (11-12/03/2026)',
    title: 'Su co phat hanh app desktop: 11 lan tang phien ban trong 4,5 gio va concurrency chi xep hang',
    primaryLPs: ['Dive Deep', 'Insist on the Highest Standards'],
    secondaryLPs: ['Ownership', 'Invent and Simplify'], hasPlaceholderMetric: false },
  { id: 'ST-02', source: 'notes.example (23/01 &amp; 26/01/2026)',
    title: 'Hai quy trinh deploy dua nhau gay 500 + Exited (137) -&gt; bo deploy-khi-push sang 1 script tay',
    primaryLPs: ['Bias for Action', 'Deliver Results'],
    secondaryLPs: ['Ownership', 'Are Right, A Lot'], hasPlaceholderMetric: false },
  { id: 'ST-03', source: 'notes.example (15/04/2026)',
    title: 'Script deploy day nham HEAD lam lot 19 commit chua deploy -&gt; chot cung commit SHA',
    primaryLPs: ['Earn Trust', 'Ownership'],
    secondaryLPs: ['Dive Deep', 'Insist on the Highest Standards'], hasPlaceholderMetric: false },
  { id: 'ST-04', source: 'notes.example (22/01/2026)',
    title: 'Production chay ban build cu thieu /api/v1/tags tra 404 -&gt; them smoke-test chan 404 sau deploy',
    primaryLPs: ['Customer Obsession', 'Insist on the Highest Standards'],
    secondaryLPs: ['Deliver Results'], hasPlaceholderMetric: false },
  { id: 'ST-05', source: 'notes.example (02/05/2026)',
    title: 'Dev/test dung khoa R2 that (64 tep rac) + gui email bao cao that -&gt; hop cat luu tru va email',
    primaryLPs: ['Success and Scale Bring Broad Responsibility', 'Earn Trust'],
    secondaryLPs: ['Ownership', 'Customer Obsession'], hasPlaceholderMetric: false },
  { id: 'ST-06', source: 'notes.example (AI Gateway)',
    title: 'Cong LLM 3 nha cung cap, tran tien 2 muc, do gia vong lap tool &amp; loai model bo qua max_tokens',
    primaryLPs: ['Frugality', 'Learn and Be Curious'],
    secondaryLPs: ['Are Right, A Lot', 'Customer Obsession', 'Dive Deep'], hasPlaceholderMetric: false },
  { id: 'ST-07', source: 'TaskHub (AI Agent)',
    title: 'Thiet ke AI agent nhan viec bang lease + heartbeat, bo quet 60 giay gan co Blocked',
    primaryLPs: ['Invent and Simplify', 'Think Big'],
    secondaryLPs: ['Deliver Results', 'Bias for Action'], hasPlaceholderMetric: false },
  { id: 'ST-08', source: 'LabFlow (do an nhom)',
    title: 'Tranh luan pham vi chong dat trung phong, review PR va kem ban cung nhom cai moi truong',
    primaryLPs: ['Have Backbone; Disagree and Commit', 'Hire and Develop the Best'],
    secondaryLPs: ["Strive to be Earth's Best Employer", 'Earn Trust'], hasPlaceholderMetric: true },
];

function auditStoryBank(stories) {
  const map = new Map(ALL_LPS.map((lp) =&gt; [lp, { primary: [], secondary: [] }]));
  for (const s of stories) {
    for (const lp of s.primaryLPs) map.get(lp).primary.push(s.id);
    for (const lp of s.secondaryLPs) map.get(lp).secondary.push(s.id);
  }
  const covered = ALL_LPS.filter((lp) =&gt; map.get(lp).primary.length + map.get(lp).secondary.length &gt; 0);
  const missing = ALL_LPS.filter((lp) =&gt; !covered.includes(lp));
  const secondaryOnly = ALL_LPS.filter((lp) =&gt; map.get(lp).primary.length === 0 &amp;&amp; map.get(lp).secondary.length &gt; 0);
  const pairResults = TENSION_PAIRS.map(([a, b]) =&gt; {
    const ca = map.get(a).primary.length + map.get(a).secondary.length;
    const cb = map.get(b).primary.length + map.get(b).secondary.length;
    return { a, b, ca, cb, balanced: ca &gt; 0 &amp;&amp; cb &gt; 0 };
  });
  const placeholderStories = stories.filter((s) =&gt; s.hasPlaceholderMetric).map((s) =&gt; s.id);
  return { map, covered, missing, secondaryOnly, pairResults, placeholderStories };
}

const fullAudit = auditStoryBank(STORIES);
assert.equal(ALL_LPS.length, 16);
assert.equal(fullAudit.covered.length, 16);
assert.equal(fullAudit.missing.length, 0);
assert.equal(fullAudit.pairResults.every((p) =&gt; p.balanced), true);
assert.deepEqual(fullAudit.placeholderStories, ['ST-08']);
const withoutGroup = auditStoryBank(STORIES.slice(0, 7));
assert.equal(withoutGroup.missing.includes('Have Backbone; Disagree and Commit'), true);
console.log('Unit tests: OK 6/6');</code></pre>

<div class="out">Unit tests: OK 6/6
=== KIEM TOAN 16 AMAZON LEADERSHIP PRINCIPLES (8 CAU CHUYEN MAU) ===

[Customer &amp; Ownership]
  - Customer Obsession                             | Chinh: ST-04        | Phu: ST-05, ST-06
  - Ownership                                      | Chinh: ST-03        | Phu: ST-01, ST-02, ST-05
  - Earn Trust                                     | Chinh: ST-03, ST-05 | Phu: ST-08
  - Deliver Results                                | Chinh: ST-02        | Phu: ST-04, ST-07

[Invention &amp; Rigor]
  - Invent and Simplify                            | Chinh: ST-07        | Phu: ST-01
  - Insist on the Highest Standards                | Chinh: ST-01, ST-04 | Phu: ST-03
  - Dive Deep                                      | Chinh: ST-01        | Phu: ST-03, ST-06
  - Learn and Be Curious                           | Chinh: ST-06        | Phu: -

[Judgment &amp; Speed]
  - Are Right, A Lot                               | Chinh: -            | Phu: ST-02, ST-06
  - Bias for Action                                | Chinh: ST-02        | Phu: ST-07
  - Frugality                                      | Chinh: ST-06        | Phu: -
  - Have Backbone; Disagree and Commit             | Chinh: ST-08        | Phu: -

[People &amp; Broad Impact]
  - Think Big                                      | Chinh: ST-07        | Phu: -
  - Hire and Develop the Best                      | Chinh: ST-08        | Phu: -
  - Strive to be Earth's Best Employer             | Chinh: -            | Phu: ST-08
  - Success and Scale Bring Broad Responsibility   | Chinh: ST-05        | Phu: -

--- CAN BANG 4 CAP DOI LAP (TENSION PAIRS) ---
  Bias for Action (2)  &lt;-&gt;  Dive Deep (3)  =&gt; CAN BANG
  Insist on the Highest Standards (3)  &lt;-&gt;  Deliver Results (3)  =&gt; CAN BANG
  Think Big (1)  &lt;-&gt;  Frugality (1)  =&gt; CAN BANG
  Have Backbone; Disagree and Commit (1)  &lt;-&gt;  Earn Trust (3)  =&gt; CAN BANG

--- CANH BAO CAN HOAN THIEN TRUOC PHONG VAN ---
  Do phu tong          : 16/16 nguyen tac
  Chi co truyen phu    : Are Right, A Lot, Strive to be Earth's Best Employer
  Con o [dien so that] : ST-08 (dien so lieu that tu do an nhom cua ban)</div>

<p>Đọc kỹ ba dòng cuối của output chạy thật đó: dù đã đạt độ phủ <code>16/16</code>, bộ kiểm vẫn chỉ thẳng hai chỗ hổng mà nhìn bằng mắt thường dễ bỏ sót — <em>Are Right, A Lot</em> và <em>Strive to be Earth's Best Employer</em> mới chỉ có truyện phụ, còn <code>ST-08</code> vẫn cần bạn tự điền số liệu thật từ đồ án nhóm. Đồng thời hãy để ý unit test số 6: chỉ cần bỏ <code>ST-08</code> đi là ba nguyên tắc về con người lập tức trống trơn — chứng minh dự án cá nhân một mình không bao giờ đủ nếu thiếu chuyện làm việc nhóm.</p>

<h3>3. Một câu chuyện dùng cho nhiều nguyên tắc — xoay góc đúng cách thay vì đọc thuộc một bài</h3>
<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng bạn chụp ảnh đúng một ngôi nhà cho ba đoàn kiểm định khác nhau. Kỹ sư kết cấu cần ảnh cận cảnh móng nhà; cảnh sát phòng cháy cần ảnh tủ cầu dao và đầu báo khói; bảo hiểm cần chụp sổ bảo trì có chữ ký. Cùng một ngôi nhà thật, nhưng nếu gửi cả ba đoàn cùng một tấm ảnh chụp ngoài mặt tiền thì rớt cả ba.</p>
<p>Kỹ thuật xoay góc câu chuyện (multi-angle pivoting) hoạt động hệt như vậy. Một sự cố giàu chi tiết như <strong>ST-01 (sự cố phát hành app desktop ngày 11–12/03/2026)</strong> tự nhiên chứa sẵn nhiều Leadership Principles — vì sự cố kỹ thuật mẫu chẳng bao giờ chỉ có một chiều. Để xoay góc mượt mà mà không nghe như học thuộc một bài văn, bạn dịch chuyển <strong>bốn cần gạt</strong>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cần gạt 1</span><span class="lz-t">Điểm mở đầu</span><span class="lz-d">Mở đúng mâu thuẫn hợp nguyên tắc đang hỏi (hành vi lạ cho Dive Deep; chuẩn yếu cho Highest Standards; bản phát hành "mất tích" cho Ownership).</span></div>
<div class="lz-step"><span class="lz-k">Cần gạt 2</span><span class="lz-t">Trọng tâm hành động</span><span class="lz-d">Dành ~60% thời lượng 2 phút cho đúng các bước chứng minh nguyên tắc đó — nén phần còn lại xuống một câu.</span></div>
<div class="lz-step"><span class="lz-k">Cần gạt 3</span><span class="lz-t">Mỏ neo bằng chứng</span><span class="lz-d">Nhấn đúng dữ kiện đắt giá nhất (<code>concurrency:</code> chỉ xếp hàng vs. hai lớp chốt độc lập vs. gom về một script phát hành trọn gói).</span></div>
<div class="lz-step"><span class="lz-k">Cần gạt 4</span><span class="lz-t">Câu chốt bài học</span><span class="lz-d">Kết bằng bài học gắn với nguyên tắc mục tiêu, không kết chung chung "sau đó em sửa xong".</span></div>
</div>

<p>Đọc ba đoạn mở + trọng tâm tiếng Anh dưới đây cho <strong>CÙNG MỘT sự cố phát hành app desktop ngày 11–12/03/2026</strong>. Sự thật giữ nguyên 100%, không thêm bớt chi tiết nào, nhưng khung kể, hành động nhấn mạnh và bằng chứng chốt thay đổi hoàn toàn:</p>

<pre><code class="language-text">[Angle A · Dive Deep]
"Over 4.5 hours we saw 11 version bumps and one version built twice overwriting
the same release. Instead of assuming GitHub Actions concurrency blocked
duplicates, I inspected the workflow runs and traced the root cause: the
concurrency setting only queues overlapping jobs rather than rejecting an
already-published version. I diagnosed every silent gap where versions were
bumped yet never shipped."

[Angle B · Insist on the Highest Standards]
"After duplicate desktop builds overwrote a published release, I refused to
settle for a verbal rule. I raised the release bar with two independent guards:
a single script that checks no build is running and the version was never
published, plus a workflow guard that blocks overwriting existing releases and
verifies the final artifact list after building."

[Angle C · Ownership]
"Multiple sessions triggered desktop releases at once, leaving versions bumped
and silently never published while everyone assumed the release was done. I
took responsibility end-to-end: paused ad-hoc triggers, consolidated into a
single release script, and fixed the whole publishing workflow so no version
can silently disappear again."</code></pre>

<p><strong>Chạy thử từng bước (Demo 2 — Node.js):</strong> Làm sao kiểm chứng một cách khách quan rằng ba góc kể trên thật sự tách nhau chứ không phải dán lại cùng một đoạn văn rồi đổi tiêu đề? Chạy <code>node chay/pvbt-7-2-leadership-principles/03-lp-angle-pivot-checker.mjs</code>. Chương trình kiểm tín hiệu dương/phản tín hiệu cho từng nguyên tắc (bắt luôn một bản nháp lỗi kiểu "đổ tại công cụ / dặn mọi người lần sau cẩn thận hơn"), rồi đo <strong>độ trùng lặp từ vựng Jaccard</strong> giữa từng cặp góc kể.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-7-2-leadership-principles/03-lp-angle-pivot-checker.mjs</span>
<span class="tok-comment">// Kiem tra "1 su co (11-12/03/2026) -&gt; 3 goc LP khac nhau":</span>
<span class="tok-comment">// bat tin hieu / phan tin hieu va do do trung lap tu vung Jaccard giua 3 goc ke.</span>

import assert from 'node:assert/strict';

const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'to', 'of', 'in', 'on', 'for', 'with', 'that',
  'was', 'were', 'it', 'is', 'as', 'at', 'by', 'from', 'my', 'i', 'not', 'only',
  'instead', 'when', 'so', 'this', 'same', 'two', 'one', 'after', 'before',
]);

function tokenize(text) {
  return new Set(
    text.toLowerCase().replace(/[^a-z0-9&#92;s-]/g, ' ').split(/&#92;s+/)
      .filter((w) =&gt; w.length &gt; 2 &amp;&amp; !STOPWORDS.has(w))
  );
}

function jaccardSimilarity(textA, textB) {
  const a = tokenize(textA), b = tokenize(textB);
  let inter = 0;
  for (const w of a) if (b.has(w)) inter++;
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

const LP_RULES = {
  'Dive Deep': {
    signals: [/root cause|traced|inspected|queues|concurrency|logs|discovered|diagnosed/i],
    antiSignals: [/guessed|assumed|probably/i],
  },
  'Insist on the Highest Standards': {
    signals: [/guard|mechanism|check|reject|verified|artifact|prevent|block/i],
    antiSignals: [/be more careful|remember next time|reminded everyone/i],
  },
  Ownership: {
    signals: [/took responsibility|end-to-end|single release script|never published|accountable|fixed the whole/i],
    antiSignals: [/not my job|someone else|blamed/i],
  },
};

<span class="tok-comment">// Mang PIVOTS va BAD_EXAMPLE day du nam trong chay/pvbt-7-2-leadership-principles/03-lp-angle-pivot-checker.mjs</span>
<span class="tok-comment">// Unit test kiem: ca 3 goc that PASS, mau loi FAIL, do trung Jaccard &lt; 0.35</span>
console.log('Unit tests: OK 6/6');</code></pre>

<div class="out">Unit tests: OK 6/6
=== KIEM TRA XOAY GOC: 1 SU CO (11-12/03/2026) -&gt; 3 NGUYEN TAC ===

[PASS] Dive Deep                        | Tin hieu dung: true | Phan tin hieu: false
[PASS] Insist on the Highest Standards  | Tin hieu dung: true | Phan tin hieu: false
[PASS] Ownership                        | Tin hieu dung: true | Phan tin hieu: false
[FAIL] Insist on the Highest Standards  (Mau loi) | Tin hieu dung: false | Phan tin hieu: true

--- DO TRUNG LAP TU VUNG GIUA 3 GOC KE (JACCARD, NGUONG &lt; 0.35) ---
  Dive Deep vs Insist on the Highest Standards   : 0.0746 (TACH GOC TOT)
  Dive Deep vs Ownership                         : 0.0882 (TACH GOC TOT)
  Insist on the Highest Standards vs Ownership   : 0.1525 (TACH GOC TOT)</div>

<p>Ghi nhớ hai luật quan trọng khi xoay góc: <strong>một câu chuyện chuẩn bị sẵn 3–4 góc để bạn linh hoạt trước buổi phỏng vấn — nhưng trong CÙNG MỘT vòng loop, bạn vẫn cố chỉ kể mỗi câu chuyện MỘT LẦN</strong>. Vì sao? Vì sau các buổi phỏng vấn, cả hội đồng sẽ ngồi họp tổng hợp (debrief). Nếu người phỏng vấn 1 ghi lại chuyện phát hành app desktop cho <em>Dive Deep</em>, rồi người phỏng vấn 3 lại ghi đúng sự cố đó cho <em>Ownership</em>, hội đồng có ít bằng chứng độc lập hơn về độ rộng kinh nghiệm của bạn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Kể đi kể lại một câu chuyện tủ cho hai người trong cùng vòng loop, hoặc ép chuyện vào nguyên tắc không khớp.</strong> Xoay góc là <em>công cụ dự phòng trước buổi thi</em> để câu chuyện có thể lấp khe nguyên tắc nào xuất hiện trước — KHÔNG phải giấy phép kể một sự cố bốn lần trong một ngày. Tệ hơn nữa là ép một lần tự sửa bug một mình vào <em>Have Backbone; Disagree and Commit</em> khi chẳng có ai bất đồng với bạn. Nếu câu chuyện không thật sự có mâu thuẫn cốt lõi của nguyên tắc được hỏi, hãy chọn chuyện khác hoặc nói thẳng: "Em chưa gặp đúng tình huống đó; trải nghiệm thật gần nhất của em là…"</p></div>

<h3>4. Toán học đơn giản của "không kể trùng chuyện" trong vòng loop (tính tay rồi kiểm bằng NumPy)</h3>
<p><strong>Liên tưởng đời thường:</strong> Tưởng tượng bạn xếp đồ đi hội thảo bốn ngày. Nếu mỗi chiếc áo chỉ mặc hợp với đúng một chiếc quần, chỉ cần đổ cà phê lên một áo là hỏng cả lịch mặc. Nếu mỗi chiếc áo phối được với ba chiếc quần, bạn đi hết hội thảo mà ngày nào cũng có bộ mới không trùng.</p>
<p>Hãy chuyển trực giác đó thành phép tính đơn giản — tính tay trước trên ví dụ cực nhỏ, rồi chạy kiểm bằng Python và <code>numpy</code> trên đủ 16 nguyên tắc.</p>
<p>Biểu diễn kho câu chuyện của bạn bằng một ma trận nhị phân <code>M</code> kích thước <code>S × 16</code>, trong đó <code>S</code> là số câu chuyện và ô <code>M<sub>i,j</sub> = 1</code> nếu câu chuyện <code>i</code> đã luyện sẵn góc kể cho nguyên tắc <code>j</code> (ngược lại bằng <code>0</code>). Giả sử một vòng loop hỏi <code>K</code> nguyên tắc khác nhau <code>L = {j<sub>1</sub>, …, j<sub>K</sub>}</code> (ở đây ta giả định <code>K = 8</code> khe LP để luyện tập; số khe thật thay đổi theo vị trí và đội tuyển). Bạn vượt qua vòng loop mà <strong>không kể trùng câu chuyện nào</strong> khi và chỉ khi ta chọn được mỗi khe một câu chuyện riêng biệt — trong lý thuyết đồ thị, kích thước cặp ghép cực đại trên đồ thị hai phía (maximum bipartite matching) của ma trận con <code>M[:, L]</code> bằng đúng <code>K</code>:</p>
<p><code>P(không trùng chuyện) = (số cách rút K nguyên tắc ghép được đủ K chuyện riêng) / C(16, K)</code></p>
<p><strong>Tính tay trên ví dụ nhỏ 3 câu chuyện × 4 nguyên tắc (rút <code>K = 2</code> khe):</strong></p>
<ul>
<li>Tổng số cặp nguyên tắc có thể rút là <code>C(4, 2) = (4 × 3) / 2 = 6</code> cặp: <code>{0,1}, {0,2}, {0,3}, {1,2}, {1,3}, {2,3}</code>.</li>
<li>Giả sử trước khi xoay góc, bảng ghép của bạn là: <code>S0 → {0, 1}</code>, <code>S1 → {0}</code>, <code>S2 → {2, 3}</code>. Kiểm tay từng cặp:
  <ul>
  <li><code>{0,1}</code> → gán <code>S1→0, S0→1</code> (ĐẠT); <code>{0,2}</code> → <code>S0→0, S2→2</code> (ĐẠT); <code>{0,3}</code> → <code>S0→0, S2→3</code> (ĐẠT); <code>{1,2}</code> → <code>S0→1, S2→2</code> (ĐẠT); <code>{1,3}</code> → <code>S0→1, S2→3</code> (ĐẠT).</li>
  <li><code>{2,3}</code> → CHỈ có <code>S2</code> phủ cả 2 và 3! Ghép cực đại = <code>1 &lt; 2</code> → <strong>bị trùng chuyện!</strong></li>
  </ul>
  Vậy <code>P(không trùng) = 5 / 6 ≈ 0,8333</code>.</li>
<li>Bây giờ chỉ cần luyện thêm <strong>đúng 1 góc xoay</strong> (<code>S1 → 2</code>) mà chưa cần làm thêm dự án mới. Với cặp <code>{2,3}</code>, ta gán <code>S1→2, S2→3</code> (ĐẠT!). Xác suất không trùng chuyện nhảy lên <code>6 / 6 = 1,0000</code>.</li>
</ul>

<p><strong>Chạy thử từng bước (Demo 3 — Python 3.14 + NumPy):</strong> Bây giờ mở rộng đúng phép tính ấy lên 16 Leadership Principles qua 2.000 vòng loop mô phỏng 8 khe LP (dữ liệu tổng hợp, cố định <code>seed=42</code>) để so sánh ba kho chuyện: <strong>Kho A</strong> (8 câu chuyện gắn cứng 2 LP/chuyện), <strong>Kho B</strong> (đúng 8 câu chuyện xoay góc ở Demo 1) và <strong>Kho C</strong> (10 câu chuyện xoay góc — thêm đúng 2 câu chuyện nhóm/kiến trúc như đích nhắm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Bài 7.4</a>). Chạy <code>.venv/bin/python chay/pvbt-7-2-leadership-principles/02-lp-loop-non-repeat-scheduler.py</code>:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-7-2-leadership-principles/02-lp-loop-non-repeat-scheduler.py</span>
<span class="tok-comment"># Tinh xac suat khong ke trung cau chuyen trong vong loop 8 khe LP (gia dinh luyen tap;</span>
<span class="tok-comment"># so khe that thay doi theo vi tri/doi) bang cap ghep hai phia + NumPy.</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)

def max_bipartite_matching(adj_matrix: np.ndarray) -&gt; int:
    n_stories, n_slots = adj_matrix.shape
    match_slot = [-1] * n_slots

    def dfs(story_idx: int, visited: list[bool]) -&gt; bool:
        for slot_idx in range(n_slots):
            if adj_matrix[story_idx, slot_idx] == 1 and not visited[slot_idx]:
                visited[slot_idx] = True
                if match_slot[slot_idx] == -1 or dfs(match_slot[slot_idx], visited):
                    match_slot[slot_idx] = story_idx
                    return True
        return False

    matched = 0
    for s in range(n_stories):
        visited = [False] * n_slots
        if dfs(s, visited):
            matched += 1
    return matched

def simulate_zero_collision(matrix: np.ndarray, loop_slots: int = 8, n_trials: int = 2000, seed: int = 42):
    rng = np.random.default_rng(seed)
    n_lps = matrix.shape[1]
    zero_collision_hits = 0
    matched_counts = np.zeros(n_trials, dtype=int)
    for t in range(n_trials):
        drawn_lps = rng.choice(n_lps, size=loop_slots, replace=False)
        k = max_bipartite_matching(matrix[:, drawn_lps])
        matched_counts[t] = k
        if k == loop_slots:
            zero_collision_hits += 1
    return zero_collision_hits / n_trials, float(matched_counts.mean())

<span class="tok-comment"># Kiem vi du tinh tay (5/6 -&gt; 6/6) + mo phong 2.000 vong loop NumPy cho Kho A, B, C</span>
<span class="tok-comment"># Ma nguon day du o chay/pvbt-7-2-leadership-principles/02-lp-loop-non-repeat-scheduler.py</span></code></pre>

<div class="out">Unit tests: OK 6/6
=== VI DU TINH TAY (3 chuyen x 4 LP, rut 2 khe) ===
Truoc khi them 1 goc xoay : 0.8333 (5/6 cap khong trung; bi trung o cap {LP2, LP3})
Sau khi them S1 -&gt; LP2    : 1.0000 (6/6 cap khong trung)

=== MO PHONG 2.000 VONG LOOP (8 KHE LP/LOOP, seed=42, du lieu tong hop) ===
Kho A (8 chuyen cung, 2 LP/chuyen)    : P(0 trung) = 0.0190 [#.............................] | TB ghep: 6.14/8
Kho B (8 chuyen xoay goc, Bai 7.2)    : P(0 trung) = 0.2705 [########......................] | TB ghep: 7.05/8
Kho C (10 chuyen xoay goc, dich 7.4)  : P(0 trung) = 0.8985 [###########################...] | TB ghep: 7.90/8

Thoi gian mo phong (1 lan chay, macOS arm64, Python 3.14): 179.81 ms</div>

<p>Dừng lại nhìn thật kỹ kết quả đo thật này (đo trên máy soạn macOS arm64, Python 3.14, một lần chạy — máy bạn sẽ khác về thời gian):</p>
<ul>
<li><strong>Kho A (8 chuyện gắn cứng, 2 LP/chuyện)</strong> trên giấy phủ đủ 16/16 nguyên tắc, nhưng xác suất đi hết vòng loop 8 khe mà không kể trùng chỉ là <strong>1,90%</strong> (trung bình chỉ ghép được <code>6,14/8</code> chuyện khác nhau). Cứ hễ vòng loop rút trúng hai nguyên tắc nằm chung một chuyện là bạn bị kẹt ngay.</li>
<li><strong>Kho B (đúng 8 chuyện thật ở Demo 1, luyện sẵn 3–5 góc xoay)</strong> tăng vọt hơn <strong>14 lần</strong> lên <strong>27,05%</strong> (trung bình <code>7,05/8</code>). Vì sao chưa cao hơn? Chính vì một mình <code>ST-08</code> (LabFlow) đang gánh ba nguyên tắc về con người — hễ hai trong ba nguyên tắc đó cùng xuất hiện trong một vòng loop là vẫn đụng!</li>
<li><strong>Kho C (10 chuyện xoay góc — thêm đúng 2 chuyện nhóm/kiến trúc)</strong> vọt lên <strong>89,85%</strong> không trùng chuyện (<code>7,90/8</code>). Đó chính là lý do toán học cực kỳ thuyết phục khiến <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Bài 7.4</a> mở rộng kho khởi đầu 8 chuyện của hôm nay lên kho chuẩn 10–12 câu chuyện.</li>
</ul>

<h3>5. Nếu… thì sao?, góc kẻ xấu (bịa chuyện LP) và chuẩn mực từ sự cố GitLab 31/01/2017</h3>
<p><strong>Nếu… thì sao? #1: Bạn là sinh viên chưa từng quản lý ai mà bị hỏi về <em>Hire and Develop the Best</em> hay <em>Strive to be Earth's Best Employer</em>?</strong> Tuyệt đối không bịa chức danh. Nói thẳng phạm vi thật của bạn ("Trong nhóm đồ án bốn người, em không phải quản lý chính thức, nhưng đây là cách em giúp nâng chuẩn nhóm và giữ tinh thần làm việc lành mạnh…") rồi kể rõ việc review PR, hỗ trợ cài môi trường hay checklist họp không đổ lỗi.</p>
<p><strong>Nếu… thì sao? #2: Phỏng vấn viên hỏi "Em kể thêm một ví dụ nữa cho câu này được không?"</strong> Rất hay gặp khi họ muốn kiểm xem đó là thói quen thật hay chỉ ăn may một lần. Đó là lý do Demo 1 tách rõ truyện <em>Chính</em> và truyện <em>Phụ</em> cho từng nguyên tắc (vd: <code>ST-01</code> chính và <code>ST-03</code> hoặc <code>ST-06</code> phụ cho <em>Dive Deep</em>). Nghỉ năm giây ("Em xin kể ví dụ thứ hai ở một hệ thống khác — sự cố script deploy làm lọt 19 commit ngày 15/04/2026") rồi kể mạch lạc.</p>
<p><strong>Nếu… thì sao? #3: Đang giữa vòng loop bạn nhận ra chuyện hợp nhất cho câu hỏi số 4 lại là chuyện đã kể với người phỏng vấn 1?</strong> Cứ minh bạch: "Em đã kể sự cố phát hành app desktop ở buổi trước rồi ạ; anh/chị muốn em kể một chuyện mới về cổng LLM và trần chi phí, hay muốn nghe góc khác của sự cố kia?" Phỏng vấn viên rất tôn trọng sự thẳng thắn và hầu như luôn chọn câu chuyện mới để hội đồng có thêm dữ liệu.</p>

<div class="callout danger"><p><strong>Góc kẻ xấu &amp; liêm chính — kịch bản LP mua sẵn, dùng AI nhắc bài lén và "hội chứng anh hùng".</strong> Trên mạng có cả thị trường bán sẵn "bộ văn mẫu 16 Leadership Principles bao đậu" hoặc rỉ tai cách mở cửa sổ AI nhắc bài lén khi phỏng vấn online. Ngoài việc vi phạm quy định trung thực (có thể bị loại ngay lập tức và ảnh hưởng nghiêm trọng tới cơ hội ứng tuyển về sau), chuyện bịa sập rất nhanh dưới câu hỏi đào sâu: chỉ cần hỏi hai câu ("Trường cấu hình nào làm job xếp hàng?", "Sao em chọn bộ quét 60 giây chứ không phải 10 giây?") là bài học thuộc sụp đổ. Nguy hiểm không kém là kiểu kể "anh hùng đơn độc" che giấu lỗi hoặc đổ lỗi cho "đồng đội kém" — dính phản tín hiệu nặng ở <em>Earn Trust</em> và <em>Ownership</em>. Hãy dùng AI đúng chỗ: làm <strong>người chấm thử trước buổi phỏng vấn</strong> để bắt lỗ hổng trong chuyện thật của chính bạn — tuyệt đối không dùng gian lận trong buổi thi.</p></div>

<p><strong>Chuẩn mực từ sự cố công khai thật — GitLab.com 31/01/2017:</strong> Nếu muốn thấy <em>Earn Trust</em>, <em>Dive Deep</em>, <em>Ownership</em> và <em>Insist on the Highest Standards</em> ngoài đời thật ở đẳng cấp cao trông thế nào, hãy đọc bản postmortem chính thức của GitLab đăng ngày 10/02/2017 (<code>about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/</code>). Giữa lúc tải CSDL tăng mạnh và trễ nhân bản (replication lag), một kỹ sư chạy nhầm lệnh <code>rm -rf</code> vào thư mục CSDL chính; năm cơ chế sao lưu/phục hồi đều trục trặc theo những cách khác nhau, buộc phải khôi phục từ bản chụp LVM cũ 6 giờ. Thay vì giấu giếm hay chỉ mặt phạt một cá nhân, GitLab công khai toàn bộ mốc thời gian, nguyên nhân gốc kỹ thuật và danh sách chốt phòng tái diễn cụ thể (như tách rõ dấu nhắc terminal và diễn tập khôi phục định kỳ). Chính thái độ ấy — <strong>sự thật không tô hồng, không đổ lỗi, đào tới gốc và xây cơ chế bền vững</strong> — cũng là chuẩn mực đằng sau các Amazon Leadership Principles.</p>

<h3>6. Ở công ty làm thế nào</h3>
<p>Ở Amazon và AWS (theo mô tả ở mức tổng quát trên trang chính thức <code>amazon.jobs/content/en/how-we-hire</code> và <code>interviewing-at-amazon</code>), Leadership Principles không phải màn trò chuyện phụ của HR ở cuối buổi:</p>
<ul>
<li><strong>Phân công nguyên tắc trước khi vào vòng:</strong> Từng người phỏng vấn trong vòng loop được phân mảng kỹ thuật và các Leadership Principles riêng để hội đồng thu thập tín hiệu rộng, không bị năm người hỏi cùng một kiểu câu.</li>
<li><strong>Ghi chép bằng chứng hành vi thay vì cảm tính:</strong> Phỏng vấn viên ghi cụ thể bạn đã làm gì, cân nhắc đánh đổi nào và tạo ra cơ chế gì — rồi nộp phiếu chấm độc lập trước khi đọc nhận xét của người khác.</li>
<li><strong>Họp tổng hợp (debrief) và giữ chuẩn độc lập:</strong> Ở buổi họp tổng hợp, cả hội đồng (có sự tham gia của Bar Raiser độc lập ở Amazon như đã giới thiệu ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-2-amazon">Bài 1.2</a>) đối chiếu cả tín hiệu kỹ thuật lẫn tín hiệu LP với thang của cấp bậc ứng tuyển. Tín hiệu LP mạnh có thể cứu một vòng kỹ thuật sát ngưỡng; ngược lại phản tín hiệu LP lặp lại (đổ lỗi, không đào gốc, giao hàng thiếu kiểm chứng) có thể làm rớt dù vòng coding làm tốt.</li>
<li><strong>Dùng được cho mọi hãng big tech:</strong> Dù sau này bạn phỏng vấn Google, Microsoft, Shopee hay Grab — nơi tên gọi văn hoá khác đi (học tiếp ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">Bài 7.3</a>) — thói quen ghép câu chuyện kỹ thuật thật có số đo vào từng tín hiệu hành vi dùng lại được gần như nguyên vẹn.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<p>Bốn câu hỏi hành vi kiểu Amazon đi từ cấp độ Intern/OJT tới 3+ năm, mỗi câu gắn rõ Leadership Principles mục tiêu kèm câu trả lời mẫu ngắn, câu đào sâu "vì sao" tiếp theo và lỗi hay gặp:</p>

<ol>
<li><strong>Intern / OJT · <em>Customer Obsession</em> + <em>Insist on the Highest Standards</em>:</strong> <em>"Kể về một lần thay đổi em đẩy lên làm hỏng thứ người dùng đang dùng, và sau đó em đổi quy trình thế nào?"</em>
<ul>
<li><strong>Câu trả lời mẫu ngắn:</strong> Dùng <strong>ST-04 (22/01/2026)</strong>: "Trên <code>notes.example</code>, production chạy nhầm một bản build cũ dựng dở không gắn route <code>/api/v1/tags</code> nên người dùng nhận 404. Em khôi phục bản build đầy đủ trước, rồi không dừng ở việc kiểm tay — em thêm cửa kiểm sau deploy (smoke-test) tự gọi các route GET cốt lõi, route nào trả 404 là đánh dấu deploy hỏng ngay."</li>
<li><strong>Câu đào sâu "vì sao" tiếp theo:</strong> "Vì sao em phải kiểm 404 trên các route GET cốt lõi thay vì chỉ kiểm 200 ở <code>/health</code>?" (Trả lời: <code>/health</code> vẫn có thể trả 200 ngay cả khi bản build cũ thiếu route nghiệp vụ mới gắn.)</li>
<li><strong>Lỗi hay gặp:</strong> Dừng lại ở "em deploy lại rồi tự mở trình duyệt thấy chạy" mà không có chốt tự động ngăn lặp lại.</li>
</ul>
</li>

<li><strong>New Grad / SDE I · <em>Dive Deep</em> + <em>Ownership</em>:</strong> <em>"Kể về một lần công cụ tự động hoá chạy khác hẳn điều em tưởng. Em tìm ra nguyên nhân gốc thế nào?"</em>
<ul>
<li><strong>Câu trả lời mẫu ngắn:</strong> Dùng <strong>ST-01 (11–12/03/2026)</strong>: "Khi phát hành app desktop, nhiều phiên bấm phát hành cùng lúc làm tăng số phiên bản 11 lần trong 4,5 giờ, có bản tăng số mà không bao giờ được công bố, và một bản bị dựng hai lượt đè lên nhau. Em soi nhật ký chạy GitHub Actions và phát hiện <code>concurrency:</code> chỉ xếp hàng chứ không chặn trùng bản đã công bố. Em nhận làm trọn gói: gom về một script phát hành duy nhất kiểm không có lượt dựng đang chạy và số phiên bản chưa từng công bố, kiểm lại danh sách tệp sau dựng, cộng thêm chốt thứ hai ngay trong workflow chặn dựng đè."</li>
<li><strong>Câu đào sâu "vì sao" tiếp theo:</strong> "Vì sao phải đặt chốt ở cả script cục bộ LẪN workflow thay vì chỉ một chỗ?" (Trả lời: phòng vệ nhiều lớp — nếu ai đó kích hoạt workflow trực tiếp bỏ qua script, chốt trong workflow vẫn bảo vệ bản phát hành đã công bố.)</li>
<li><strong>Lỗi hay gặp:</strong> Đổ lỗi "GitHub Actions bị lỗi" thay vì đọc kỹ cơ chế xếp hàng của <code>concurrency:</code>.</li>
</ul>
</li>

<li><strong>1–2 năm · <em>Frugality</em> + <em>Learn and Be Curious</em> + <em>Are Right, A Lot</em>:</strong> <em>"Kể về một lần em phải xây hệ thống ổn định trong giới hạn chi phí hoặc phần cứng chặt — nhất là khi giả định kỹ thuật ban đầu bị sai."</em>
<ul>
<li><strong>Câu trả lời mẫu ngắn:</strong> Dùng <strong>ST-06 (Cổng LLM notes.example)</strong>: "Khi tự vận hành tính năng AI, em gom mọi lời gọi LLM qua một cổng duy nhất có bảng việc → model đổi bằng biến môi trường, đặt trần tiền ngày hai mức (mức mềm cắt việc chạy nền, mức cứng cắt tất cả) và chuyển việc AI chạy nền sang mặc định TẮT sau lần quên biến khiến sáng nào cũng tự sinh bài. Lúc đo thật trên cổng, em thấy bảng giá lẻ một lượt không suy ra được giá vòng lặp agent do token bọc ẩn và <code>reasoning_tokens</code> đội chi phí, lại có model phớt lờ <code>max_tokens</code> — nên em loại model đó và chọn model theo số đo vòng lặp thật."</li>
<li><strong>Câu đào sâu "vì sao" tiếp theo:</strong> "Vì sao tách trần tiền thành mức mềm và mức cứng thay vì một nút cắt duy nhất?" (Trả lời: giữ tính năng người dùng đang tương tác sống tiếp trong khi tạm dừng việc chạy nền không khẩn cấp trước.)</li>
<li><strong>Lỗi hay gặp:</strong> Bịa phần trăm kiểu "em giảm 80% chi phí" thay vì giải thích cơ chế thật và phát hiện đo được.</li>
</ul>
</li>

<li><strong>3+ năm · <em>Earn Trust</em> + <em>Success and Scale Bring Broad Responsibility</em>:</strong> <em>"Kể về một lần sai sót trong quy trình của em tạo rủi ro vượt ra ngoài phạm vi việc của mình. Em xử lý minh bạch và xây lại niềm tin thế nào?"</em>
<ul>
<li><strong>Câu trả lời mẫu ngắn:</strong> Dùng <strong>ST-05 (02/05/2026)</strong> (hoặc <strong>ST-03 15/04/2026</strong>): "Ngày 02/05/2026, chạy dev/test bằng khoá R2 thật làm 64 tệp rác nằm trên bucket production, còn một lượt chạy tự động gửi email báo cáo thật gây hàng chục thư bị trả về tới địa chỉ giả. Em dọn tay ngay 64 tệp, ghi nhận rõ nguyên nhân thay vì giấu nhẹm, và dựng hộp cát lưu trữ + email tự bật khi không phải production và bắt buộc trong test để lỗi dev không bao giờ tràn ra kho thật hay máy chủ mail ngoài."</li>
<li><strong>Câu đào sâu "vì sao" tiếp theo:</strong> "Làm sao bảo đảm người mới sau này không vô tình tắt hộp cát khi debug?" (Trả lời: mặc định an toàn — môi trường test ép bật hộp cát tự động và không cần khoá production để chạy test cục bộ.)</li>
<li><strong>Lỗi hay gặp:</strong> Coi nhẹ tác động bên ngoài ("chỉ vài chục email thử thôi") thay vì nhận ra rủi ro uy tín tên miền gửi thư và dữ liệu production.</li>
</ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Mở trang Leadership Principles chính thức của Amazon (link ở cuối bài) và đọc nguyên văn đủ 16 nguyên tắc trong 5 phút. Chọn <strong>2 nguyên tắc</strong> mà đoạn giải thích chính thức khiến bạn bất ngờ so với tiêu đề ngắn, rồi ghi ra 1 câu lý do khác biệt.</li>
<li>Chạy <code>node chay/pvbt-7-2-leadership-principles/01-lp-coverage-and-tension-audit.mjs</code>. Sau đó tự tạo bản sao và sửa mảng <code>STORIES</code> theo đúng dự án thật của bạn: thay ô chờ trong <code>ST-08</code> bằng số thật từ đồ án <code>LabFlow</code> / trường (số PR, số commit hoặc quyết định phạm vi thật), rồi thêm ít nhất một câu chuyện nhóm nữa để <code>Are Right, A Lot</code> và <code>Strive to be Earth's Best Employer</code> đều có chuyện chính.</li>
<li>Lấy một sự cố thật của bạn và viết <strong>hai đoạn xoay góc 90 giây bằng tiếng Anh</strong> cho hai nguyên tắc khác nhau (theo mẫu mảng <code>PIVOTS</code> trong <code>chay/pvbt-7-2-leadership-principles/03-lp-angle-pivot-checker.mjs</code>). Chạy bộ kiểm để xác nhận cả hai đạt tín hiệu, không dính phản tín hiệu và độ trùng Jaccard <code>&lt; 0.35</code>.</li>
<li>Chạy <code>.venv/bin/python chay/pvbt-7-2-leadership-principles/02-lp-loop-non-repeat-scheduler.py</code>, rồi thử thay <code>BANK_B_PIVOT_8</code> bằng ma trận kho chuyện của chính bạn để xem xác suất không kể trùng trong vòng loop 8 khe. Bấm đồng hồ 2 phút trên điện thoại và nói thành tiếng một câu trả lời xoay góc bằng tiếng Anh (kết hợp luyện tiếp ở <a href="/courses/tieng-anh-ky-thuat-di-lam">Tiếng Anh kỹ thuật đi làm</a> và buổi thử <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-4-mock-behavioral">Bài 11.4</a>).</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba script chạy ra <code>Unit tests: OK 6/6</code>, bảng kiểm toán của riêng bạn đạt <code>16/16</code> không còn ô <code>[điền số thật]</code>, hai góc xoay tự viết đạt <code>PASS</code> với độ trùng Jaccard <code>&lt; 0.35</code>, và bạn đã tự bấm giờ 2 phút nói thành tiếng trọn vẹn ít nhất một góc xoay.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Leadership Principles (Nguyên tắc lãnh đạo)</span><span class="v">Bộ 16 nguyên tắc vận hành chính thức của Amazon dùng làm chuẩn ra quyết định hằng ngày và chấm tín hiệu hành vi trong mọi vòng phỏng vấn.</span></div>
<div class="kv"><span class="k">Tension pair (Cặp nguyên tắc đối lập)</span><span class="v">Hai nguyên tắc cố ý tạo lực cân bằng nhau (như Bias for Action và Dive Deep) để kiểm tra khả năng phán đoán thực tế.</span></div>
<div class="kv"><span class="k">Positive signal / Anti-signal (Tín hiệu dương / Phản tín hiệu)</span><span class="v">Hành vi đo được chứng minh nguyên tắc so với thói quen xấu (đổ lỗi, đoán mò, đọc khẩu hiệu) làm trượt nguyên tắc đó.</span></div>
<div class="kv"><span class="k">Scope translation (Dịch phạm vi theo cấp)</span><span class="v">Chuyển các nguyên tắc nghe rộng (như Hire and Develop the Best) về đúng phạm vi sinh viên/new grad như review PR, hỗ trợ đồng đội và chuẩn nhóm.</span></div>
<div class="kv"><span class="k">Multi-angle pivoting (Xoay góc câu chuyện)</span><span class="v">Đổi điểm mở, hành động trọng tâm, bằng chứng và câu chốt trên cùng một sự cố thật để trả lời nhiều nguyên tắc mà không đọc lặp một bài văn.</span></div>
<div class="kv"><span class="k">Story collision (Trùng câu chuyện)</span><span class="v">Kể lại đúng một sự cố cho hai người phỏng vấn khác nhau trong cùng vòng loop, làm giảm số bằng chứng độc lập khi hội đồng họp tổng hợp.</span></div>
<div class="kv"><span class="k">Bipartite matching (Cặp ghép đồ thị hai phía)</span><span class="v">Cách ghép một–một giữa câu chuyện trong kho và khe nguyên tắc bị hỏi để không câu chuyện nào phải dùng hai lần trong một vòng loop.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Luôn đọc nguyên văn đủ 16 Amazon Leadership Principles trên trang <code>amazon.jobs</code> chính thức — không học vẹt tóm tắt truyền miệng và không tự dán nhãn tên nguyên tắc thay cho bằng chứng hành động.</li>
<li>Nhìn 16 nguyên tắc theo bốn cụm và bốn <strong>cặp đối lập</strong> (nhanh vs. sâu, chuẩn cao vs. giao hàng, nghĩ lớn vs. tiết kiệm, có chính kiến vs. gây dựng niềm tin) để câu chuyện thể hiện sự cân bằng.</li>
<li>Dù là sinh viên hay fresher, bạn vẫn phủ trung thực 16/16 nguyên tắc bằng chuyện thật từ dự án của chính bạn<code></code> nhờ dịch đúng phạm vi cho các nguyên tắc "nghe giống sếp" — tuyệt đối không bịa số người dùng hay chức danh.</li>
<li>Xoay góc một câu chuyện là thay đổi điểm mở, hành động trọng tâm, mỏ neo bằng chứng và bài học chốt (độ trùng từ Jaccard <code>&lt; 0,35</code> trong Demo 2), giữ nguyên 100% sự thật chứ không dán lại cùng một bài nói.</li>
<li>Xoay góc tạo độ linh hoạt <em>trước</em> buổi thi, nhưng <em>trong</em> cùng một vòng loop vẫn cố không kể trùng: mô phỏng NumPy cho thấy 8 chuyện xoay góc thắng 8 chuyện gắn cứng hơn 14 lần (<code>0,2705</code> so với <code>0,0190</code>), và lên 10–12 chuyện ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Bài 7.4</a> đẩy tỷ lệ không trùng lên gần <code>90%</code>.</li>
<li>Lấy các postmortem công khai trung thực như sự cố GitLab 31/01/2017 làm chuẩn mực liêm chính: sự thật rõ ràng, không đổ lỗi, đào tới nguyên nhân gốc và xây chốt kỹ thuật bền vững.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Leadership Principles (Trang chính thức)</span><span class="lc-sub">Đọc nguyên văn đủ 16 nguyên tắc trực tiếp từ Amazon để đối chiếu câu chữ và sắc thái hành vi trước khi phỏng vấn.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Interviewing at Amazon (Hướng dẫn chính thức)</span><span class="lc-sub">Giải thích chính thức của Amazon về phỏng vấn hành vi, khung STAR và cách người phỏng vấn đào sâu bằng chứng.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Amazon SDE II Interview Prep (Hướng dẫn chính thức)</span><span class="lc-sub">Xem cách Amazon kết hợp độ sâu kỹ thuật với kỳ vọng Leadership Principles khi phạm vi kỹ sư tăng lên.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Postmortem sự cố CSDL GitLab.com ngày 31/01/2017</span><span class="lc-sub">Ví dụ công khai chuẩn mực ngoài đời thật về Earn Trust, Ownership, Dive Deep và Insist on the Highest Standards không đổ lỗi.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.3 — Googleyness, growth mindset and other cultures — reading what each company says about itself|||7.3 — Googleyness, growth mindset và văn hoá khác — đọc chính công ty nói gì về mình",
      slug: "pvbt-7-3-van-hoa-hang",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách đọc đúng trang tuyển dụng chính thức của Google, Microsoft, Apple, Meta, NVIDIA, Shopee và Grab thay vì tin đồn diễn đàn; điều chỉnh góc kể cùng một câu chuyện thật theo văn hoá từng hãng mà không bịa; và xử lý ba cụm câu hỏi gai góc nhất: xung đột, thất bại, ảnh hưởng không cần quyền.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.3 · Behavioral in depth</span>
<h2>Read what each company actually says about itself: reframe the lens of your real story without inventing a single fact</h2>
<p class="lead">Amazon writes its 16 Leadership Principles out in plain sight, but Google, Microsoft, Apple, Meta, NVIDIA, Shopee, and Grab express their cultures differently — through official hiring pages, interview tips, engineering docs, and the behaviors they reward daily. By the end of this lesson, you will know how to separate official cultural signals from forum hearsay, reframe one real project story across multiple company lenses with zero fabrication, and handle the three hardest behavioral clusters every company probes: conflict, failure, and influence without authority.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<h3>1. Official sources only: read what each company says about itself — and filter out forum rumors</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">IT Interview Prep 2.3 — Talking about failures and incidents</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-1-nhom">3.1 — Teamwork and conflict</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-5-thanh-vien">Software Teamwork 6.5 — When a teammate is late, silent, or in conflict</a>, and <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-4-4-phan-bien-ky-thuat">Level Up Yourself 4.4 — Technical pushback and disagree-and-commit</a>: owning mistakes without blaming, basic five-step conflict resolution, and healthy code-review pushback. We also mapped company hiring funnels in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-3-google">1.3 (Google)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-4-microsoft-apple-nvidia">1.4 (Microsoft, Apple, NVIDIA, Meta)</a>, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-5-khu-vuc">1.5 (Shopee, Grab)</a>, and Amazon's 16 Leadership Principles in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">7.2</a>. This lesson does <strong>not</strong> repeat those funnels or basics — it focuses strictly on decoding non-Amazon company cultures from official pages, reframing real evidence honestly, and surviving the toughest cross-company behavioral questions.</p></div>

<p><strong>Everyday analogy:</strong> preparing for a company's culture round by reading anonymous forum leaks is like <strong>skipping the professor's official course syllabus to memorize rumored exam tricks from a group chat</strong>. Even if a rumor happened to be half-true three years ago for one team, teams evolve and rubrics update. Reading the company's own careers page, interview tips, and public engineering writing first gives you the primary rubric straight from the source.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tier 1 · Official Careers</span><span class="lz-v"><strong>Official hiring &amp; prep pages</strong> (<code>google.com/about/careers/applications/how-we-hire/</code>, <code>careers.microsoft.com/v2/global/en/hiring-tips</code>, <code>apple.com/careers/us/</code>, <code>metacareers.com/swe-prep-onsite/</code>, <code>nvidia.com/en-us/about-nvidia/careers/</code>, <code>careers.shopee.sg/</code>, <code>grab.careers/</code>). Primary source of truth — always open and read the exact current wording before your interview.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 2 · Official Engineering</span><span class="lz-v"><strong>Public engineering standards &amp; postmortems</strong> (such as Google's SRE book at <code>sre.google/sre-book/postmortem-culture/</code> and GitLab.com's official January 31, 2017 postmortem). Show how real engineering teams actually talk about failure, ambiguity, and operational ownership.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 3 · Forum Hearsay</span><span class="lz-v"><strong>Anonymous posts, recycled viral threads, and paid "secret culture scripts."</strong> Treat strictly as unverified anecdotes ("some candidates report..."), never as official rules, and discard anything that contradicts Tier 1 or encourages memorizing buzzwords.</span></div>
</div>

<p>Because modern career portals are updated regularly and rendered dynamically, treat the table below as a <strong>high-level orientation guide</strong> — always click the official link at the bottom of this lesson to verify the company's latest wording before your interview loop:</p>

<table>
<thead>
<tr><th>Company</th><th>Official Starting Point</th><th>General Cultural Signals to Look For (Verify Wording on Official Page)</th><th>What Behavioral Stories Resonate Best</th></tr>
</thead>
<tbody>
<tr><td><strong>Google</strong></td><td><code>google.com/about/careers/applications/how-we-hire/</code></td><td>Structured behavioral and hypothetical interviews evaluating collaboration, navigating ambiguity, valuing diverse perspectives, and doing the right thing (often discussed under Google's broader "Googleyness" and leadership attributes — Section 3 includes a dedicated 3-step template for hypothetical prompts).</td><td>Turning vague requirements into clear shared plans, elevating a teammate's work, challenging an assumption respectfully with data, and blameless postmortem learning.</td></tr>
<tr><td><strong>Microsoft</strong></td><td><code>careers.microsoft.com/v2/global/en/hiring-tips</code> &amp; <code>jobs.careers.microsoft.com/global/en/hiring-process</code></td><td>Strong public emphasis on a <strong>growth mindset</strong> — staying curious, treating mistakes and feedback as fuel to learn, adapting when plans shift, and collaborating inclusively across teams.</td><td>A real mistake you caught or caused, how you welcomed tough feedback without defensiveness, and the concrete habit or check you changed afterward.</td></tr>
<tr><td><strong>Apple</strong></td><td><code>apple.com/careers/us/</code></td><td>Team-specific hiring focused heavily on deep craft, care for product and user-experience details, cross-functional collaboration, and strict respect for confidentiality and security.</td><td>Sweating an unglamorous release-integrity detail, protecting user trust or reliability before shipping, and owning quality end-to-end without cutting corners.</td></tr>
<tr><td><strong>Meta</strong></td><td><code>metacareers.com/swe-prep-onsite/</code></td><td>Official onsite prep highlights clear problem-solving, navigating conflict constructively, giving and receiving direct feedback, operating smoothly in ambiguity, and driving measurable impact.</td><td>Moving fast without being reckless, resolving technical disagreement directly with a peer, prioritizing ruthlessly under tight time, and iterating based on real telemetry.</td></tr>
<tr><td><strong>NVIDIA</strong></td><td><code>nvidia.com/en-us/about-nvidia/careers/</code></td><td>Engineering-first culture centered on solving hard technical problems, intellectual honesty (letting data and benchmarks decide over ego), and collaborating across hardware/software boundaries.</td><td>Diagnosing a subtle cross-layer bug using real measurements instead of guesses, admitting when your first hypothesis was wrong, and building tools that unblock others.</td></tr>
<tr><td><strong>Shopee &amp; Grab (Regional)</strong></td><td><code>careers.shopee.sg/</code>, <code>careers.shopee.vn/</code>, <code>grab.careers/</code></td><td>Fast-moving regional product execution, customer and operational reliability at Southeast Asia scale, adaptability across cross-office teams, and pragmatic ownership.</td><td>Stabilizing a flaky deployment or operational bottleneck quickly, automating manual risk away, and collaborating cleanly across roles under realistic deadlines.</td></tr>
</tbody>
</table>

<h4>Run it yourself (Demo 1): Auditing your pre-interview culture sources</h4>
<p>Before you spend five hours studying a company's "culture," run a quick source-hygiene check on the links you actually collected. This Node.js script classifies every note into Tier 1 (official career page), Tier 2 (official engineering doc/postmortem), or Tier 3 (unverified hearsay) and flags packets dominated by forum rumors. The snippet below extracts the core classification and audit logic; open and run the complete file (which includes <code>runTests()</code> and the sample packets that print the output below) at <code>chay/pvbt-7-3-van-hoa-hang/01-official-source-verifier.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-7-3-van-hoa-hang/01-official-source-verifier.mjs (core excerpt)</span>
<span class="tok-comment">// Audit pre-interview culture sources: official pages vs unverified hearsay</span>
const OFFICIAL_CAREER_HOSTS = new Set([
  'www.google.com', 'careers.google.com', 'careers.microsoft.com',
  'jobs.careers.microsoft.com', 'www.apple.com', 'www.nvidia.com',
  'www.metacareers.com', 'www.amazon.jobs', 'aws.amazon.com',
  'careers.shopee.sg', 'careers.shopee.vn', 'www.grab.careers',
]);

const OFFICIAL_ENGINEERING_HOSTS = new Set([
  'sre.google', 'about.gitlab.com', 'blog.pypi.org',
  'support.hackerrank.com', 'codesignal.com',
]);

function extractHost(url) {
  try { return new URL(url).hostname.toLowerCase(); } catch { return null; }
}

export function classifyCultureNote(note) {
  const host = extractHost(note.url);
  if (!host) return { tier: 'INVALID_URL', trustScore: 0, action: 'DROP_AND_FIND_OFFICIAL_PAGE' };
  if (OFFICIAL_CAREER_HOSTS.has(host)) return { tier: 'TIER_1_OFFICIAL_CAREERS', trustScore: 3, action: 'USE_AS_PRIMARY_SIGNAL' };
  if (OFFICIAL_ENGINEERING_HOSTS.has(host)) return { tier: 'TIER_2_OFFICIAL_TECH_DOC', trustScore: 2, action: 'USE_FOR_PRACTICE_AND_EXAMPLES' };
  return { tier: 'TIER_3_UNVERIFIED_HEARSAY', trustScore: 1, action: 'LABEL_AS_ANECDOTAL_OR_DISCARD' };
}

export function auditPrepPacket(notes) {
  const counts = { TIER_1_OFFICIAL_CAREERS: 0, TIER_2_OFFICIAL_TECH_DOC: 0, TIER_3_UNVERIFIED_HEARSAY: 0, INVALID_URL: 0 };
  const details = notes.map((n) =&gt; {
    const res = classifyCultureNote(n);
    counts[res.tier] += 1;
    return { id: n.id, company: n.company, ...res };
  });
  const officialCount = counts.TIER_1_OFFICIAL_CAREERS + counts.TIER_2_OFFICIAL_TECH_DOC;
  const total = notes.length;
  const officialRatio = total === 0 ? 0 : officialCount / total;
  const status = counts.INVALID_URL &gt; 0 ? 'FAIL_INVALID_LINKS'
    : counts.TIER_1_OFFICIAL_CAREERS === 0 ? 'FAIL_NO_OFFICIAL_CAREER_PAGE'
    : officialRatio &lt; 0.7 ? 'WARN_HEARSAY_HEAVY' : 'PASS_SOURCE_HYGIENE';
  return { status, total, officialCount, officialRatio, counts, details };
}
<span class="tok-comment">// Full file adds runTests() + sample packets — run with: node chay/pvbt-7-3-van-hoa-hang/01-official-source-verifier.mjs</span></code></pre>

<p>Real output on the authoring machine (macOS arm64, Node.js v26.8.1 — your machine will match this deterministic output):</p>
<div class="out">Unit tests: OK 6/6

=== KIEM TOAN NGUON VAN HOA CONG TY ===

[PACKET-A (chỉ nghe truyền miệng trước vòng Google/Microsoft)]
Status: WARN_HEARSAY_HEAVY | Official: 1/4 (25.0%)
Breakdown: T1=1, T2=0, T3=3
  - N1 (Google): TIER_3_UNVERIFIED_HEARSAY -&gt; LABEL_AS_ANECDOTAL_OR_DISCARD
  - N2 (Microsoft): TIER_3_UNVERIFIED_HEARSAY -&gt; LABEL_AS_ANECDOTAL_OR_DISCARD
  - N3 (Google): TIER_1_OFFICIAL_CAREERS -&gt; USE_AS_PRIMARY_SIGNAL
  - N4 (Apple): TIER_3_UNVERIFIED_HEARSAY -&gt; LABEL_AS_ANECDOTAL_OR_DISCARD

[PACKET-B (ưu tiên nguồn chính thức + tài liệu kỹ thuật gốc)]
Status: PASS_SOURCE_HYGIENE | Official: 6/7 (85.7%)
Breakdown: T1=5, T2=1, T3=1
  - N1 (Google): TIER_1_OFFICIAL_CAREERS -&gt; USE_AS_PRIMARY_SIGNAL
  - N2 (Microsoft): TIER_1_OFFICIAL_CAREERS -&gt; USE_AS_PRIMARY_SIGNAL
  - N3 (Apple): TIER_1_OFFICIAL_CAREERS -&gt; USE_AS_PRIMARY_SIGNAL
  - N4 (Meta): TIER_1_OFFICIAL_CAREERS -&gt; USE_AS_PRIMARY_SIGNAL
  - N5 (Shopee/Grab): TIER_1_OFFICIAL_CAREERS -&gt; USE_AS_PRIMARY_SIGNAL
  - N6 (SRE Culture): TIER_2_OFFICIAL_TECH_DOC -&gt; USE_FOR_PRACTICE_AND_EXAMPLES
  - N7 (Anecdote (labeled)): TIER_3_UNVERIFIED_HEARSAY -&gt; LABEL_AS_ANECDOTAL_OR_DISCARD</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — reciting cultural buzzwords instead of demonstrating behaviors.</strong> Saying <em>"I am very Googley"</em> or <em>"I always maintain a strong growth mindset"</em> earns zero points in a structured behavioral interview — and often sounds rehearsed or hollow. Interviewers cannot write "candidate claimed to have a growth mindset" as evidence in a hiring packet. Instead, never name the buzzword: tell the exact action where you welcomed critical feedback, tested a disproving hypothesis, or changed your workflow after a real mistake, and let the interviewer check the rubric box themselves.</p></div>

<h3>2. Reframe your story, never fabricate: one real incident through four cultural lenses</h3>
<p><strong>Everyday analogy:</strong> adjusting one real story for different companies is like <strong>photographing the exact same house from four angles</strong> — one shot shows the foundation, one shows the electrical panel, one shows the shared courtyard, and one shows the fire-exit layout. The house never changes, and nobody photoshops a fake fifth floor on top. You simply aim the camera at the real structural feature that the inspector in front of you came to evaluate.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Lock Facts</span><span class="lz-t">Freeze the immutable core</span><span class="lz-d">Write down the exact date, event, log/Git trace, and real numbers. Nothing in this box is allowed to change between companies.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Read Lens</span><span class="lz-t">Match official company signals</span><span class="lz-d">Check what the company's official page emphasizes: ambiguity &amp; collaboration, learning from feedback, release craft, or pragmatic speed.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Shift Emphasis</span><span class="lz-t">Adjust your opening &amp; Lesson</span><span class="lz-d">Keep S/T crisp, then spend your Action and Lesson seconds highlighting the specific decisions that answer that company's lens.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Audit Drift</span><span class="lz-t">Run a fact-invariance check</span><span class="lz-d">Compare all versions side by side: same date, same numbers, same personal role — zero added users, zero erased mistakes.</span></div>
</div>

<h4>One sample incident (<code>15/04/2026</code> on <code>notes.example</code>), four honest cultural angles</h4>
<p>Look at one sample incident from Minh&#39;s operations log: on 15/04/2026, his deploy script pushed <code>HEAD</code> at push time instead of the exact commit that had just been deployed, leaking <strong>19 undeployed commits</strong> onto GitHub. You fixed it by capturing and pinning the exact commit <code>SHA</code> at the start of the script and pushing only that <code>SHA</code>. Read how the <strong>exact same factual core</strong> adapts cleanly across four company lenses without inventing a single extra metric:</p>

<pre><code class="language-text">IMMUTABLE FACT CORE: 15/04/2026 | script pushed moving HEAD | 19 undeployed commits leaked to GitHub | fix: pin exact SHA at deploy start.

[LENS A - GOOGLE (Navigating ambiguity &amp; reproducible shared process)]
"On 15/04/2026 I caught a hidden ambiguity in my own deploy flow: the script assumed
Git HEAD at the end of a deploy still matched the commit I had just deployed, so it
pushed 19 undeployed commits to GitHub. Even on a solo platform, an implicit moving
pointer breaks shared Git history for anyone reading it later. I removed that
assumption by capturing the exact commit SHA at the start and pushing only that pinned
SHA, so the deployed artifact and repository state stay reproducible and easy to verify."

[LENS B - MICROSOFT (Growth mindset: mistake -&gt; audit -&gt; durable learning)]
"On 15/04/2026 I made a clear process mistake: my deploy script pushed HEAD instead
of the deployed revision, leaking 19 undeployed commits onto GitHub. Instead of just
reverting and promising to be careful, I treated the mistake as direct feedback on my
automation design. I audited every step where state could drift mid-run, learned to
freeze inputs before side effects, and changed the script to pin and push only the
starting SHA so the same class of mistake cannot repeat."

[LENS C - APPLE / PRODUCT CRAFT (Release integrity &amp; attention to detail)]
"On 15/04/2026 a subtle detail in my release script broke release integrity: pushing
moving HEAD sent 19 undeployed commits to GitHub, making the public history lie about
what was actually live. To protect release quality, I replaced the loose HEAD push
with an explicit guardrail that records the exact SHA at launch and refuses to push
anything except the verified commit that actually went live."

[LENS D - SHOPEE / GRAB (Pragmatic execution &amp; operational safeguard)]
"On 15/04/2026 a deploy script pushing HEAD leaked 19 undeployed commits to GitHub.
To keep shipping fast without risking history drift, I added a lightweight automated
safeguard at the top of the deploy script to lock the exact SHA up front and push
only that SHA, aligning deployment speed with operational reliability."</code></pre>

<h4>Run it yourself (Demo 2): Fact-Invariance Auditor across cultural lenses</h4>
<p>This Node.js script enforces the golden rule of honest reframing: every version must keep the immutable core facts (<code>HEAD</code>, <code>26</code>, <code>SHA</code>), introduce <strong>zero</strong> unverified numbers, avoid hollow buzzwords, and align with at least two concrete behavioral signals for its target lens. The snippet below extracts the core fact-invariance auditor; open and run the complete file (which includes <code>runTests()</code> and variants <code>V1</code>–<code>V5</code>) at <code>chay/pvbt-7-3-van-hoa-hang/02-story-lens-reframer.mjs</code> to watch it catch <code>V5-BAD-Embellished</code> immediately:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-7-3-van-hoa-hang/02-story-lens-reframer.mjs (core excerpt)</span>
<span class="tok-comment">// Fact-invariance check for 1 sample incident (15/04/2026) reframed across 4 lenses</span>
const CANONICAL_STORY = {
  storyId: 'CT-2026-04-15-DEPLOY-SHA',
  allowedNumbers: new Set(['15', '04', '2026', '19']),
  requiredFacts: ['head', '19', 'sha'],
  forbiddenBuzzwords: ['i am very googley', 'i always have a growth mindset', 'zero bugs ever'],
};

const LENS_KEYWORDS = {
  google_ambiguity_collab: ['ambiguous', 'reproducible', 'team', 'shared', 'verify', 'assumption'],
  microsoft_growth_mindset: ['mistake', 'learned', 'feedback', 'changed', 'prevent', 'audit'],
  apple_product_craft: ['release', 'integrity', 'exact', 'pin', 'guardrail', 'quality'],
  regional_execution: ['fast', 'rollback', 'script', 'deploy', 'automated', 'safeguard'],
};

function extractNumbers(text) {
  return [...text.matchAll(/&#92;b&#92;d+(?:[.,]&#92;d+)?&#92;b/g)].map((m) =&gt; m[0]);
}

export function auditReframedStory(variant, canonical = CANONICAL_STORY) {
  const lower = variant.text.toLowerCase();
  const flags = [];
  const missingFacts = canonical.requiredFacts.filter((f) =&gt; !lower.includes(f));
  if (missingFacts.length &gt; 0) flags.push('MISSING_CORE_FACTS(' + missingFacts.join(',') + ')');
  const unverifiedNumbers = extractNumbers(variant.text).filter((n) =&gt; !canonical.allowedNumbers.has(n));
  if (unverifiedNumbers.length &gt; 0) flags.push('FACT_DRIFT_UNVERIFIED_NUMBERS(' + unverifiedNumbers.join(',') + ')');
  const buzzHits = canonical.forbiddenBuzzwords.filter((b) =&gt; lower.includes(b));
  if (buzzHits.length &gt; 0) flags.push('BUZZWORD_CLAIM(' + buzzHits.join(';') + ')');
  const targetVocab = LENS_KEYWORDS[variant.lens] ?? [];
  const matchedSignals = targetVocab.filter((w) =&gt; lower.includes(w));
  if (matchedSignals.length &lt; 2) flags.push('WEAK_LENS_ALIGNMENT(' + matchedSignals.length + '/2)');
  const factInvariant = missingFacts.length === 0 &amp;&amp; unverifiedNumbers.length === 0;
  return { name: variant.name, lens: variant.lens, factInvariant, matchedSignals, flags, status: flags.length === 0 ? 'PASS_HONEST_REFRAME' : 'REVISE' };
}
<span class="tok-comment">// Full file adds runTests() + V1..V5 variants — run with: node chay/pvbt-7-3-van-hoa-hang/02-story-lens-reframer.mjs</span></code></pre>

<p>Real output on the authoring machine (macOS arm64, Node.js v26.8.1):</p>
<div class="out">Unit tests: OK 6/6

=== KIEM BAT BIEN SU THAT: 1 SU CO (15/04/2026) x 4 LANG KINH ===
V1-Google-Lens               | Invariant=true  | Signals=[reproducible, team, shared, verify, assumption] | PASS_HONEST_REFRAME
V2-Microsoft-Growth-Lens     | Invariant=true  | Signals=[mistake, learned, feedback, changed, prevent, audit] | PASS_HONEST_REFRAME
V3-Apple-Craft-Lens          | Invariant=true  | Signals=[release, integrity, exact, pin, guardrail, quality] | PASS_HONEST_REFRAME
V4-Regional-Execution-Lens   | Invariant=true  | Signals=[fast, script, deploy, automated, safeguard] | PASS_HONEST_REFRAME
V5-BAD-Embellished (bịa thêm số người dùng + khẩu hiệu) | Invariant=false | Signals=[team, shared] | REVISE :: FACT_DRIFT_UNVERIFIED_NUMBERS(12000,99.9) | BUZZWORD_CLAIM(i am very googley)</div>

<h4>Intuition with small hand-calculated math + NumPy (Demo 3): Why changing emphasis changes alignment without changing facts</h4>
<p>To make "reframing the lens" concrete rather than fuzzy, think of both your storytelling emphasis and a company's focus as <strong>arrows pointing in 4 directions</strong> (a <em>hypothetical practice model</em> — not any company's real internal formula): <code>[Learn/Feedback, Ambiguity/Collab, Craft/Guardrail, Execution/Speed]</code> on a 0–5 scale. The angle between two arrows is measured by <strong>cosine similarity</strong>: 1.0 means both arrows point in the exact same direction; 0.0 means they are completely perpendicular.</p>
<p><strong>Standard formula:</strong> <code>cos(θ) = (s · c) / (‖s‖ × ‖c‖)</code>, where <code>s · c = Σ s<sub>i</sub> × c<sub>i</sub></code> is the dot product (multiply matching positions and add them up), and <code>‖v‖ = √(Σ v<sub>i</sub>²)</code> is the length (norm) of a vector.</p>
<p><strong>Small hand calculation first:</strong> suppose our hypothetical Microsoft-style growth-mindset lens is <code>c<sub>ms</sub> = [5, 4, 3, 3]</code>. Notice its length: <code>‖c<sub>ms</sub>‖ = √(5² + 4² + 3² + 3²) = √(25 + 16 + 9 + 9) = √59 ≈ 7.6811</code>.</p>
<ul>
<li><strong>Raw story (only bragging about fixing the script quickly):</strong> <code>s<sub>raw</sub> = [1, 1, 2, 5]</code>. Dot product: <code>1×5 + 1×4 + 2×3 + 5×3 = 5 + 4 + 6 + 15 = 30</code>. Length: <code>‖s<sub>raw</sub>‖ = √(1 + 1 + 4 + 25) = √31 ≈ 5.5678</code>. Therefore <code>cos(θ) = 30 / (5.5678 × 7.6811) ≈ 0.7015</code>.</li>
<li><strong>Honest growth-mindset reframe (same 15/04/2026 facts, shifting airtime to mistake, audit, and guardrail):</strong> <code>s<sub>growth</sub> = [5, 3, 4, 2]</code>. Dot product: <code>5×5 + 3×4 + 4×3 + 2×3 = 25 + 12 + 12 + 6 = 55</code>. Length: <code>‖s<sub>growth</sub>‖ = √(25 + 9 + 16 + 4) = √54 ≈ 7.3485</code>. Therefore <code>cos(θ) = 55 / (7.3485 × 7.6811) ≈ 0.9744</code> — a <strong>+0.2729</strong> alignment gain with zero fabricated facts.</li>
</ul>
<p>The snippet below extracts the core lens vectors and <code>cosine_similarity</code> function (Python 3.11+ compatible); open and run the complete file (which includes <code>run_tests()</code> and the alignment matrix printout) at <code>chay/pvbt-7-3-van-hoa-hang/03-culture-fit-distance.py</code> to verify the exact same numbers with NumPy:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-7-3-van-hoa-hang/03-culture-fit-distance.py (core excerpt)</span>
<span class="tok-comment"># Hypothetical practice model (NOT any company's internal scoring rubric)</span>
import numpy as np

np.set_printoptions(precision=4, suppress=True)

COMPANY_LENSES = {
    "Google-style (collab+ambiguity)": np.array([3.0, 5.0, 4.0, 3.0], dtype=float),
    "Microsoft-style (growth mindset)": np.array([5.0, 4.0, 3.0, 3.0], dtype=float),
    "Apple-style (craft+integrity)": np.array([3.0, 3.0, 5.0, 3.0], dtype=float),
    "Regional-style (speed+reliability)": np.array([3.0, 3.0, 4.0, 5.0], dtype=float),
}

def cosine_similarity(a: np.ndarray, b: np.ndarray) -&gt; float:
    na = float(np.linalg.norm(a))
    nb = float(np.linalg.norm(b))
    if na == 0.0 or nb == 0.0:
        raise ValueError("Zero vector has undefined cosine similarity")
    return float(np.dot(a, b) / (na * nb))

<span class="tok-comment"># Full file adds run_tests() + matrix printout — run with: .venv/bin/python chay/pvbt-7-3-van-hoa-hang/03-culture-fit-distance.py</span></code></pre>

<p>Real output on the authoring machine (macOS arm64, Python 3.14.6, NumPy 2.5.2):</p>
<div class="out">Unit tests: OK 6/6

=== VI DU TINH TAY KIEM CHUNG BANG NUMPY (MO HINH GIA DINH) ===
s_raw      = [1. 1. 2. 5.] | ||s_raw|| = 5.5678
s_growth   = [5. 3. 4. 2.] | ||s_growth|| = 7.3485
c_ms       = [5. 4. 3. 3.] | ||c_ms||  = 7.6811
Raw  -&gt; MS : dot=30.0, cos=0.7015 [#################.......]
Ref  -&gt; MS : dot=55.0, cos=0.9744 [#######################.]
Delta cos  : +0.2729 (cung 1 su co that, chi doi goc ke)

=== MA TRAN DO KHOP GOC KE x LANG KINH VAN HOA (GIA DINH) ===

[Raw (chi ke sua nhanh)] vector=[1.0, 1.0, 2.0, 5.0]
  Google-style (collab+ambiguity)     : 0.7249 |#################.......|
  Microsoft-style (growth mindset)    : 0.7015 |#################.......|
  Apple-style (craft+integrity)       : 0.7721 |###################.....|
  Regional-style (speed+reliability)  : 0.9119 |######################..|

[Reframed (Growth lens)] vector=[5.0, 3.0, 4.0, 2.0]
  Google-style (collab+ambiguity)     : 0.9213 |######################..|
  Microsoft-style (growth mindset)    : 0.9744 |#######################.|
  Apple-style (craft+integrity)       : 0.9436 |#######################.|
  Regional-style (speed+reliability)  : 0.8858 |#####################...|

[Reframed (Google lens)] vector=[3.0, 5.0, 4.0, 2.0]
  Google-style (collab+ambiguity)     : 0.9921 |########################|
  Microsoft-style (growth mindset)    : 0.9390 |#######################.|
  Apple-style (craft+integrity)       : 0.9436 |#######################.|
  Regional-style (speed+reliability)  : 0.8858 |#####################...|</div>

<p>Notice an important bonus insight from that matrix: shifting from "I just patched it fast" (<code>s_raw</code>) to a balanced story that highlights learning, reproducibility, and guardrails lifts your alignment across <strong>every</strong> big-tech culture simultaneously, without ever touching the truth. (This cosine-similarity concept will also return in depth when you study vector embeddings in <a href="/courses/math-for-ml">Math for Machine Learning</a> and <a href="/courses/rag-vector-search">RAG, Embeddings &amp; Vector Search</a>.)</p>

<h3>3. The three toughest question clusters everywhere: conflict, failure, and influence without authority</h3>
<p>No matter which company's career page you read, three behavioral clusters show up across Google, Microsoft, Apple, Meta, NVIDIA, Shopee, and Grab because they test how you behave when <strong>things stop going smoothly</strong>:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cluster A — Technical Conflict &amp; Disagreement</div><div class="lz-nsub"><strong>What companies test:</strong> Can you argue ideas fiercely without attacking people, steelman the other side's valid concern, decide via data or small experiments, and commit cleanly once decided? <strong>Instant red flag:</strong> calling teammates "lazy" or "stubborn," or bragging that you "always win arguments."</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cluster B — Real Failure &amp; Blameless Learning</div><div class="lz-nsub"><strong>What companies test:</strong> Can you admit a real mistake without excuses, mitigate impact first, trace the systemic root cause (like Google's SRE blameless postmortem culture), and leave an automated guardrail behind? <strong>Instant red flag:</strong> fake failures ("I work too hard") or blaming an external tool without owning your gap.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cluster C — Influence Without Authority</div><div class="lz-nsub"><strong>What companies test:</strong> When nobody reports to you (intern, new grad, teammate), can you align peers or fix a broken shared process through crisp evidence, small prototypes, and lowering friction for everyone else? <strong>Instant red flag:</strong> "I escalated to the manager right away" or "I just rewrote their code quietly overnight."</div></div></div>
</div>

<h4>Cluster A model script — Conflict over automation vs safety (<code>23/01 &amp; 26/01/2026</code>)</h4>
<p>Notice how this sample operational conflict from <code>notes.example</code> pits two genuinely good engineering instincts against each other (convenience of auto-deploy-on-push vs production stability) and resolves it with sample failure evidence:</p>

<pre><code class="language-text">PROMPT: "Tell me about a time you disagreed with a popular practice or a teammate's approach, and how you resolved it."

S: On notes.example (a single 6 GB VPS running Next.js, Express, PostgreSQL, and Redis
   in Docker Compose), the default habit was auto-deploying every push to main so
   changes would go live quickly.
T: After two production incidents in the same week - on 23/01/2026 two push-triggered
   deploys raced and returned HTTP 500 because the DB schema lagged behind the new
   image, and on 26/01/2026 another race left an Exited (137) backend container and
   orphan containers - I had to decide whether to patch the auto-deploy workflow or
   challenge the auto-deploy-on-push assumption completely.
A: I weighed both sides fairly. Auto-deploy felt convenient, but on a single 6 GB VPS
   concurrent builds and container swaps competed for RAM and ordering. Instead of
   arguing abstractly, I documented the exact failure sequence from 23/01 and 26/01,
   dropped deploy-on-push, moved Docker builds onto an 8-core / 32 GB home machine,
   and replaced the racing workflows with one explicit manual deploy script enforcing
   a fixed step order so the VPS only pulls and swaps images.
R: Concurrent deploy races stopped, and container OOM kills during parallel builds on
   the 6 GB VPS stopped as well.
L: "More automation" is not automatically better than "predictable ordering." In a
   team setting (like LabFlow or an OJT squad), I now bring concrete incident
   logs and a small comparison table before asking anyone to change a workflow.</code></pre>

<h4>Cluster B model script — Sample failure &amp; blameless postmortem mindset (GitLab <code>31/01/2017</code> + <code>notes.example</code> <code>10/03/2026</code>)</h4>
<p>Before telling your own failure story, anchor yourself in the gold-standard public example: on <strong>January 31, 2017</strong>, a GitLab.com database incident (documented openly in GitLab's official postmortem on <code>about.gitlab.com</code>) escalated from spam-driven replication lag to an accidental <code>rm -rf</code> on primary database data, exposing five broken backup/recovery layers and forcing recovery from a 6-hour-old LVM snapshot. Why did engineers across the industry respect GitLab's response instead of mocking it? Because GitLab followed the <strong>blameless postmortem culture</strong> documented in Google's SRE book (<code>sre.google/sre-book/postmortem-culture/</code>): they owned the blast radius publicly, refused to scapegoat the engineer who ran the command, and fixed the systemic safeguards (backups, prompts, recovery drills). See how that exact structure fits Minh's failure on 10/03/2026<code></code> (and link deeper to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Lesson 5.5 — Blameless postmortems</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Software Teamwork 5.4</a>; you will also study blameless postmortem culture at larger operational scale in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>):</p>

<pre><code class="language-text">PROMPT: "Tell me about a real mistake or operational failure you caused, and what changed afterward."

S: Early on, I built Docker images directly on my single production VPS where
   PostgreSQL also lived, without automated disk-cleanup guardrails.
T: On 10/03/2026 a Next.js deploy failed midway with "no space left on device" when
   VPS free disk dropped to 1.8 GB (build cache had previously grown to 7.6 GB on
   the same disk as PostgreSQL). I had to recover safely without touching database
   files and eliminate that failure class permanently.
A: First, I stopped retrying the deploy so I would not push the disk to 100% and
   corrupt PostgreSQL writes. I inspected disk usage, cleared safe Docker build
   artifacts to restore headroom, and then attacked the root cause rather than
   telling myself "remember to run docker prune." I moved image building off the VPS
   to my 8-core / 32 GB home build machine and added a scheduled weekly GitHub
   Actions cron job to prune VPS disk automatically.
R: The failed deploy recovered cleanly without data loss, build cache no longer
   competes with PostgreSQL storage on the VPS, and disk hygiene now runs on a
   weekly schedule automatically.
L: Operational mistakes rarely come from forgetting one command; they come from
   letting risky habits (building on the DB host) run without automated limits.</code></pre>

<h4>Cluster C model script — Influence without authority (<code>11–12/03/2026</code> release race + <code>LabFlow</code> / <code>TaskHub</code>)</h4>
<p>Students and interns often freeze on "influence without authority" because they think only Staff Engineers have stories here. In reality, influencing peers without a manager title means <strong>turning chaotic multi-person or multi-session coordination into a low-friction guardrail everyone willingly adopts</strong>. Look at two templates — one from Minh's desktop release incident (<code>11–12/03/2026</code>) and one structured for your <code>LabFlow</code> capstone team:</p>

<pre><code class="language-text">PROMPT: "Tell me about a time you drove a process or technical change when you did not have formal authority to force it."

[MINH'S INVENTED EXAMPLE - 11-12/03/2026 DESKTOP RELEASE COORDINATION]
S: During desktop app releases on 11-12/03/2026, multiple concurrent work sessions
   triggered releases at the same time. GitHub Actions "concurrency:" only queued
   runs instead of blocking duplicates, producing 11 version bumps in 4.5 hours -
   some versions were bumped and never actually published, while one release was
   built twice on top of itself.
T: Nobody had a formal "release manager" role to manually police every session; I
   needed a self-enforcing convention that made the safe path the easiest path.
A: Instead of writing a long rulebook nobody reads under pressure, I built a single
   release script that checks (1) no build is currently running and (2) the target
   version has never been published, then verifies the published artifact list after
   build. I paired it with a second guardrail directly inside the workflow to block
   overwriting an already-published version.
R: Duplicate overlapping builds and "phantom" unshipped version bumps were blocked
   at two independent layers rather than relying on manual memory.
L: The strongest influence without authority is shipping a small tool or guardrail
   that saves everyone pain so adopting it feels obvious, not forced.

[STUDENT / CAPSTONE TEMPLATE - LABFLOW (REPLACE BRACKETS WITH YOUR REAL FACTS)]
S: On our [fill in team size, e.g., 4-person] LabFlow project (lab booking,
   equipment checkout, IoT sensors), teammates had no manager - we were all equal
   peers, and [fill in real friction, e.g., overlapping API schema edits or stalled
   tasks blocking integration before sprint demo].
T: Without formal authority to mandate rules, my goal was to align the team around a
   lightweight shared workflow so [fill in real target, e.g., API changes stopped
   breaking frontend integration and blocked tasks surfaced early before demo day].
A: Rather than telling teammates what to do, I shared a 1-page proposal with concrete
   examples of the bugs we hit, volunteered to set up [fill in real shared tool,
   e.g., a PR checklist / shared API contract / TaskHub-style task status check
   inspired by lease + heartbeat + 60-second Blocked scanner], and ran it on my own
   PRs first so teammates could see it saved time before asking them to adopt it.
R: [Fill in real observable result, e.g., X teammates adopted it for the final Y
   sprints; zero surprise schema breaks during final demo - never invent a number].
L: [Fill in your honest takeaway, e.g., Equal peers adopt a new habit fastest when you
   lower friction with a working example first instead of lecturing about process.]</code></pre>

<h4>Handling hypothetical questions ("What would you do if…?") — especially at Google</h4>
<p>Google's official hiring page explicitly notes that interviews mix past-tense <strong>behavioral</strong> prompts with future-tense <strong>hypothetical</strong> prompts (<em>"What would you do if…?"</em>). Many candidates trip here because they try to force a pure STAR story onto a hypothetical question — or jump straight into a generic textbook speech without asking a single clarifying question. Use this 3-step structure instead:</p>
<ol>
<li><strong>Clarify constraints first (20–30 seconds):</strong> state what you would verify before acting — is production actively broken right now, how big is the team, what deadline or SLA applies, and why does the existing habit exist?</li>
<li><strong>Propose options and explicit trade-offs (60–90 seconds):</strong> lay out two realistic paths (for example, quick containment vs a low-friction automated safeguard), explain the pros/cons of each, and state the evidence or small pilot you would use to decide with teammates.</li>
<li><strong>Anchor back to a real habit you already practiced (20–30 seconds):</strong> close by tying your reasoning to a real project habit (with immutable facts) so the interviewer sees your plan is grounded in experience, not abstract slogans.</li>
</ol>

<pre><code class="language-text">HYPOTHETICAL PROMPT: "Suppose you join a new team where two engineers keep overwriting
each other's production deploys because there is no release lock, and one teammate
pushes back that extra process will slow them down. What would you do?"

1. CLARIFY CONSTRAINTS FIRST:
   "Before proposing a change, I would clarify three things: (a) is a customer-facing
   outage happening right now that needs immediate rollback, (b) how often does the
   team deploy each day, and (c) what specific step does that teammate fear will slow
   them down - manual approval wait time or build duration?"

2. OPTIONS &amp; TRADE-OFFS:
   "I would compare two options transparently with the team:
   - Option A (chat-based manual 'I am deploying now' message): zero setup effort, but
     fragile under time pressure and easy to miss across time zones.
   - Option B (an automated pre-deploy check/lock that blocks overlapping runs while
     keeping single deploys one-command fast): small upfront setup, removes manual
     coordination, and directly addresses the teammate's speed concern because solo
     deploys never wait for human sign-off.
   I would suggest piloting Option B on one staging or non-critical service for a week
   and measuring both deploy duration and collision count together."

3. ANCHOR TO A REAL HABIT:
   "I default to automated low-friction guardrails because on my own platform
   (notes.example, after overlapping deploys on 23/01 and 26/01/2026 and 11 version
   bumps in 4.5 hours on 11-12/03/2026), relying on memory or queue-only concurrency
   still broke under parallel runs, whereas a single script plus a workflow check
   stopped collisions without slowing normal releases."</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — "humblebrag" failures and trash-talking teammates.</strong> Two mistakes sink culture rounds almost instantly across every company. First, giving a disguised compliment as a failure (<em>"My biggest flaw is that I care too much about code quality"</em>) signals low self-awareness — interviewers immediately ask for a <em>real</em> mistake with real negative impact. Second, describing a conflict as <em>"my teammate refused to listen and did poor work"</em> triggers an automatic collaboration red flag. Always describe the other person's perspective fairly (time pressure, different priority, unclear spec) before explaining how you used data or a small prototype to move forward together.</p></div>

<div class="note-ct"><strong>Capstone / Course Portfolio Link:</strong> open your personal behavioral tracker and create a 3-column sheet for each sample event from <code>notes.example</code>, <code>TaskHub</code>, and <code>LabFlow</code>: <em>Immutable Facts</em> | <em>Which Cluster (Conflict / Failure / Influence)</em> | <em>Company Lens Emphasis</em>. You will plug this sheet straight into your full 12-story matrix in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Lesson 7.4</a> and test it aloud in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-5-lab">Lab 7.5</a>.</div>

<h3>4. What if…? And the adversary angle: fake culture scripts, AI fabrication, and unverified sources</h3>
<ul>
<li><strong>What if I am a 3rd- or 4th-year student and have never held a leader title — how do I answer "influence without authority"?</strong> You actually have an advantage: nobody expects an intern or new grad to reorganize a 50-person department. They look for peer-level influence: proposing a shared Git/PR convention in <code>LabFlow</code>, writing a setup guide after helping a Windows teammate debug local Docker, or convincing a classmate with a quick benchmark before choosing a schema. You will also go deeper on peer leadership when <a href="/courses/nang-cap-ban-than">Level Up Yourself</a> finishes its peer-leadership module (currently in progress).</li>
<li><strong>What if my target company's careers page does not list explicit named principles like Amazon?</strong> Look at three official clues instead: (1) the exact bullet verbs in the job description (e.g., "ambiguous," "cross-functional," "operational excellence," "iterate rapidly"), (2) their official hiring-tips or onsite-prep page, and (3) their public engineering blog or postmortems. Combine those with the universal big-tech triad — collaboration, blameless learning, and data-driven ownership.</li>
<li><strong>What if I had a real technical disagreement, my teammate's option was chosen instead of mine, and I "lost" the debate?</strong> That is often an <em>even stronger</em> story for Google, Microsoft, Meta, and Amazon ("Have Backbone; Disagree and Commit"). Explain clearly why you voiced your concern with evidence, why the final decision went the other way (e.g., tighter deadline or simpler maintenance), how you fully committed to making the chosen option succeed without passive-aggressive sabotage, and what you learned afterward.</li>
</ul>

<div class="callout danger"><p><strong>Adversary / Integrity Angle — unverified third-party "culture hacks" and fabricated AI stories.</strong> Two real traps hurt candidates every hiring season. First, paid "leaked culture answer banks" or feeding your resume to an LLM to invent dramatic conflict/failure stories fail violently under five-level probing (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-1-neu-da-hoc-star">Lesson 7.1</a>) — the moment an interviewer asks "what exact command or log showed that?" or "why did option B fail?", a fabricated story collapses, and integrity violations can end a candidacy permanently. Second, blindly trusting unverified third-party sources is the exact habit that causes real security incidents in engineering: remember the <strong>Ultralytics PyPI supply-chain attack (December 2024)</strong> documented by the PyPI Security Blog (<code>blog.pypi.org</code>, affecting versions <code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code> via a compromised GitHub Actions workflow and PyPI token). Whether installing a Python package or preparing for a Google/Microsoft interview, <strong>verify the primary source first</strong>, and use AI only honestly during practice — for example, to ask you tough follow-up questions on your <em>real</em> stories, never to invent fake events or feed you answers live during an interview.</p></div>

<h3>5. How it works at real companies</h3>
<p>In big-tech and top regional product companies, culture evaluation is <strong>not</strong> an informal "do I want to grab coffee with this person?" vibe check. Standardized hiring processes actively try to eliminate personal similarity bias ("hiring clones") in favor of <strong>culture add</strong> and verifiable behavioral signals:</p>
<ul>
<li><strong>Independent written scorecards:</strong> the interviewer running your behavioral / Googleyness / leadership round writes verbatim behavioral evidence immediately after the session — what decision you made, how you handled pushback, whether you owned mistakes, and how you reasoned through ambiguity — before seeing other interviewers' notes.</li>
<li><strong>Separate reviewer or committee calibration:</strong> decisions are synthesized by a hiring committee, debrief panel, or bar-calibrated reviewer who was <em>not</em> in your room. Vague impressions ("seemed friendly") carry almost no weight; concrete evidence ("spotted 19 leaked commits from moving HEAD, pinned SHA at start of script, explained trade-off cleanly") carries high weight.</li>
<li><strong>Behavioral weighs heavily alongside coding:</strong> strong coding scores rarely override red flags on collaboration, honesty, or defensiveness under feedback, because engineers spend far more hours reviewing code, debugging incidents, and negotiating trade-offs with teammates than solving isolated puzzles.</li>
<li><strong>Use your own questions to verify culture back:</strong> interviews are two-way. Asking specific questions at the end ("How does the team handle a production incident postmortem?" or "How are technical disagreements resolved when two seniors prefer different designs?") signals maturity and helps you spot unhealthy teams before signing.</li>
</ul>

<h3>6. What interviewers will ask</h3>
<ol>
<li><strong>Intern / OJT level — "Tell me about a time you received tough feedback on your code or project work, and how you reacted."</strong>
  <ul>
  <li><em>Short model answer:</em> Describe a sample PR or project critique (e.g., an edge case or hard-to-maintain structure in <code>LabFlow</code> or <code>notes.example</code>), admit your honest initial reaction briefly, explain the concrete fix you shipped and tested, and note the personal checklist item you added afterward (see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-3-nhan-review">Software Teamwork 4.3 — Receiving review well</a>).</li>
  <li><em>Likely "why" follow-up:</em> "What if you had disagreed with that reviewer's suggestion — how would you have pushed back?"</li>
  <li><em>Common mistake:</em> Saying "I immediately agreed with everything and changed it" without showing you actually understood the technical reason behind the feedback.</li>
  </ul>
</li>
<li><strong>New Grad / Fresher level — "Tell me about a time you made a mistake that broke something. How did you handle it?"</strong>
  <ul>
  <li><em>Short model answer:</em> Use an incident of your own (Minh has the 15/04/2026 moving-HEAD leak and the 10/03/2026 full disk): own the cause directly, explain immediate damage containment, then highlight the automated guardrail you built (for Minh: pinning the SHA, off-VPS builds, weekly cron cleanup) rather than "being more careful."</li>
  <li><em>Likely "why" follow-up:</em> "Why didn't your existing workflow catch that before it happened, and how do you know your new guardrail itself won't silently fail?"</li>
  <li><em>Common mistake:</em> Spending 60% of the time making excuses or picking a trivial typo with zero real consequence.</li>
  </ul>
</li>
<li><strong>1–2 years experience — "Describe a technical disagreement with a peer where both options had real merit. How did you reach a decision?"</strong>
  <ul>
  <li><em>Short model answer:</em> Frame the real trade-off neutrally (e.g., auto-deploy-on-push convenience vs predictable single-script ordering after the <code>23/01</code> &amp; <code>26/01/2026</code> races, or a sample team architecture trade-off), present the other side's strongest point fairly, explain the evidence/criteria used to decide, and show how the working relationship stayed strong afterward.</li>
  <li><em>Likely "why" follow-up:</em> "What evidence would have convinced you to pick the other option instead?"</li>
  <li><em>Common mistake:</em> Painting the other person as clueless so you look like the lone hero — interviewers read that as hard to work with.</li>
  </ul>
</li>
<li><strong>3+ years / Mid-to-Senior level — "Tell me about a time you influenced a broader process or multiple workstreams without having formal authority over them."</strong>
  <ul>
  <li><em>Short model answer:</em> Walk through a sample cross-cutting coordination failure (such as the <code>11–12/03/2026</code> 11-version-bump release collision where <code>concurrency:</code> queued instead of blocking, or an equivalent multi-team workflow fix): show how you diagnosed the systemic incentive problem, lowered adoption friction with a two-layer automated guardrail, aligned stakeholders with data, and verified the behavior held over time.</li>
  <li><em>Likely "why" follow-up:</em> "Who resisted the extra guardrail because it slowed them down, and how did you address their concern?"</li>
  <li><em>Common mistake:</em> Treating "I got my manager to mandate it" as influence without authority — authority borrowed from a boss is still authority.</li>
  </ul>
</li>
<li><strong>Hypothetical / Ambiguous scenario (Google-style) — "Imagine your team inherits a service with frequent failed deploys, an upcoming launch deadline, and a teammate who opposes adding automated checks because they feel too slow. What would you do?"</strong>
  <ul>
  <li><em>Short model answer:</em> Follow the 3-step hypothetical pattern: (1) clarify constraints first (severity of failures, launch date, what exact check the teammate fears will block them); (2) weigh a quick manual freeze vs a lightweight automated pre-deploy smoke/lock check with a measurable 1-week pilot; (3) anchor briefly to a real habit you already practiced (Minh would mention his post-deploy 404 smoke-test or his single deploy script).</li>
  <li><em>Likely "why" follow-up:</em> "What if after the 1-week pilot your data is inconclusive — how do you decide whether to keep or drop the check?"</li>
  <li><em>Common mistake:</em> Jumping straight into an authoritarian "I would enforce CI rules immediately" without clarifying constraints, acknowledging the teammate's valid speed concern, or naming a real trade-off.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all three local verification scripts from your terminal: <code>node chay/pvbt-7-3-van-hoa-hang/01-official-source-verifier.mjs</code>, <code>node chay/pvbt-7-3-van-hoa-hang/02-story-lens-reframer.mjs</code>, and <code>.venv/bin/python chay/pvbt-7-3-van-hoa-hang/03-culture-fit-distance.py</code> (or <code>python3</code> if NumPy is in your local venv) and confirm every script prints <code>Unit tests: OK 6/6</code>.</li>
<li>Pick <strong>two</strong> target companies from this lesson (for example, Google + Microsoft, or Shopee/Grab + Microsoft). Open their official careers links below and write down 3 concrete behavioral phrases directly from each official page (not from forums).</li>
<li>Take <strong>one</strong> real story of yours (from <code>notes.example</code>, <code>TaskHub</code>, or <code>LabFlow</code>) and write two 90-second reframed openings — one per target company — then add your two versions to a local copy of <code>02-story-lens-reframer.mjs</code> (updating <code>CANONICAL_STORY</code> with your real facts/numbers) to verify <code>Invariant=true</code> and <code>PASS_HONEST_REFRAME</code>. Note: because <code>extractNumbers</code> scans every standalone digit, write ordinals in words (e.g., <em>"at the start"</em> or <em>"first step"</em> instead of <em>"step 1"</em>) so the script does not flag an ordinal digit as an unverified metric.</li>
<li>Draft a 4-bullet skeleton for each of the three tough clusters (Conflict, Failure, Influence without authority) and speak one of them aloud in English for 2 minutes while timing yourself (preparing for <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">Lesson 8.2</a>).</li>
</ol>
<p><strong>Done when:</strong> all three scripts in <code>chay/pvbt-7-3-van-hoa-hang/</code> output <code>Unit tests: OK 6/6</code>, your two company-specific notes trace 100% to official Tier 1 URLs, your reframed story passes <code>Invariant=true</code> with zero invented numbers, and you have spoken one Conflict/Failure/Influence story aloud within 2 minutes.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Googleyness</span><span class="v">Google's broad cultural lens for structured collaboration, navigating ambiguity, intellectual humility, and doing the right thing — verify exact current wording on Google's official hiring page.</span></div>
<div class="kv"><span class="k">Growth mindset</span><span class="v">The habit emphasized publicly by Microsoft of viewing mistakes, obstacles, and tough feedback as data to learn and improve rather than threats to ego.</span></div>
<div class="kv"><span class="k">Fact invariance</span><span class="v">The rule that dates, metrics, incidents, and your personal role stay 100% identical across every cultural reframing of the same story.</span></div>
<div class="kv"><span class="k">Influence without authority</span><span class="v">Aligning peers or improving a shared process through evidence, clarity, and low-friction tools when you hold no formal manager title.</span></div>
<div class="kv"><span class="k">Blameless postmortem</span><span class="v">An incident review (championed in Google's SRE book) that investigates systemic root causes and guardrails instead of punishing individuals.</span></div>
<div class="kv"><span class="k">Culture add (vs culture fit)</span><span class="v">Hiring people who strengthen team values and bring useful new perspectives rather than cloning one identical personality type.</span></div>
<div class="kv"><span class="k">Humblebrag</span><span class="v">A fake weakness or failure ("I am too much of a perfectionist") that fails behavioral rubrics because it hides real accountability and learning.</span></div>
<div class="kv"><span class="k">Hypothetical question</span><span class="v">A future-tense scenario prompt ("What would you do if…?", common at Google) answered by clarifying constraints, comparing trade-offs, and anchoring to a real habit rather than forcing a past-only STAR script.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Start every company's culture preparation from <strong>Tier 1 official career pages</strong> and <strong>Tier 2 official engineering docs</strong>; treat forum threads strictly as unverified anecdotes, never rules.</li>
<li>Never recite cultural buzzwords ("I am Googley," "I have a growth mindset") — tell concrete past actions and let the interviewer map them to their rubric.</li>
<li>One verified project incident can serve Google, Microsoft, Apple, Meta, NVIDIA, Shopee, and Grab cleanly when you shift your <strong>opening and emphasis</strong> while keeping <strong>100% fact invariance</strong>.</li>
<li>Prepare dedicated, honest stories for the universal triad — <strong>technical conflict</strong> (fair to the other side, data-driven), <strong>real failure</strong> (blameless containment + automated guardrail), and <strong>influence without authority</strong> (lowering friction for peers) — plus the 3-step pattern (clarify constraints → options &amp; trade-offs → real habit anchor) for Google-style <strong>hypothetical questions</strong>.</li>
<li>Avoid the two instant culture killers: fake "humblebrag" failures and trash-talking teammates — and never use AI or paid scripts to fabricate stories that collapse under probing.</li>
<li>Keep your reframed story sheet ready: in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Lesson 7.4</a> you will assemble all 12 stories into one verifiable matrix and drill follow-ups with a partner.</li>
</ul>

<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire (Official)</span><span class="lc-sub">Read Google's primary page on structured behavioral and hypothetical interviews before preparing any Google stories.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring tips (Official)</span><span class="lc-sub">Check Microsoft's official interview preparation guidance and how growth mindset shows up in real examples.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep (Official)</span><span class="lc-sub">Meta's page about its software engineer onsite, with a link to the full interview guide.</span></span>
</a>
<a class="link-card" href="https://www.apple.com/careers/us/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apple Careers (Official)</span><span class="lc-sub">Verify how Apple describes team-driven craft, collaboration, and quality directly from Apple's own careers portal.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture: Learning from Failure</span><span class="lc-sub">Free official chapter explaining blameless postmortems — the cleanest mental model for big-tech failure questions.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Official Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">A real-world benchmark for honest, blameless incident reporting and systemic follow-up actions.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers Singapore (Official)</span><span class="lc-sub">Primary source for Shopee's regional roles, engineering culture, and office-specific expectations.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Grab Careers (Official)</span><span class="lc-sub">Read Grab's official engineering and product culture descriptions before tailoring regional behavioral stories.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.3 · Behavioral đi sâu</span>
<h2>Đọc đúng trang chính thức của từng hãng: điều chỉnh góc kể theo văn hoá, không bao giờ bịa sự thật</h2>
<p class="lead">Amazon viết rõ 16 Leadership Principles ra trang chính thức, nhưng Google, Microsoft, Apple, Meta, NVIDIA, Shopee và Grab thể hiện văn hoá theo cách khác — qua trang tuyển dụng chính thức, hướng dẫn phỏng vấn, tài liệu kỹ thuật công khai và hành vi làm việc họ đề cao hằng ngày. Học xong bài này, bạn sẽ biết cách tách nguồn văn hoá chính thức khỏi tin đồn diễn đàn, xoay cùng một câu chuyện thật sang lăng kính của nhiều hãng mà không bịa thêm dù chỉ một con số, và xử lý gọn ba cụm câu hỏi gai góc nhất ở mọi hãng: xung đột, thất bại và ảnh hưởng không cần quyền.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<h3>1. Chỉ dùng nguồn chính thức: đọc chính công ty nói gì về mình — và lọc tin đồn diễn đàn</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">IT Interview Prep 2.3 — Kể về thất bại và sự cố</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-1-nhom">3.1 — Làm nhóm và xung đột</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-5-thanh-vien">Làm việc nhóm Agile 6.5 — Khi thành viên trễ, im lặng hoặc xung đột</a> và <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-4-4-phan-bien-ky-thuat">Nâng cấp bản thân 4.4 — Phản biện kỹ thuật và bất đồng rồi cam kết</a>: nhận lỗi không đổ thừa, khung giải quyết bất đồng cơ bản và góp ý code review lành mạnh. Quy trình tuyển của từng hãng cũng đã có ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-3-google">Bài 1.3 (Google)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-4-microsoft-apple-nvidia">Bài 1.4 (Microsoft, Apple, NVIDIA, Meta)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-5-khu-vuc">Bài 1.5 (Shopee, Grab)</a> và 16 nguyên tắc Amazon ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Bài 7.2</a>. Bài này <strong>không</strong> giảng lại những phần đó mà đi sâu riêng vào cách đọc văn hoá các hãng ngoài Amazon từ trang chính thức, kỹ thuật đổi góc kể không bịa, và ba cụm câu hỏi khó nhất.</p></div>

<p><strong>Liên tưởng đời thường:</strong> ôn vòng văn hoá của một công ty bằng cách đọc bài ẩn danh trên diễn đàn giống như <strong>bỏ qua đề cương môn học chính thức của giảng viên để học tủ theo tin đồn trong nhóm chat khoá trước</strong>. Dù tin đồn có từng đúng một phần cho một đội cách đây vài năm, tiêu chí tuyển dụng vẫn thay đổi liên tục. Đọc thẳng trang tuyển dụng chính thức, trang gợi ý phỏng vấn và tài liệu kỹ thuật công khai của chính hãng giúp bạn nắm đúng khung chấm gốc thay vì chạy theo mẹo lỗi thời.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Trang chính thức</span><span class="lz-v"><strong>Trang tuyển dụng &amp; hướng dẫn phỏng vấn chính thức</strong> (<code>google.com/about/careers/applications/how-we-hire/</code>, <code>careers.microsoft.com/v2/global/en/hiring-tips</code>, <code>apple.com/careers/us/</code>, <code>metacareers.com/swe-prep-onsite/</code>, <code>nvidia.com/en-us/about-nvidia/careers/</code>, <code>careers.shopee.sg/</code>, <code>grab.careers/</code>). Đây là nguồn chuẩn cấp 1 — luôn tự mở xem nguyên văn mới nhất trước buổi phỏng vấn.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Tài liệu kỹ thuật gốc</span><span class="lz-v"><strong>Sách kỹ thuật và báo cáo sự cố (postmortem) công khai chính thống</strong> (như sách SRE của Google tại <code>sre.google/sre-book/postmortem-culture/</code> hay postmortem chính thức ngày 31/01/2017 của GitLab.com). Cho bạn thấy tận mắt cách đội kỹ sư thật nói về lỗi, sự mơ hồ và trách nhiệm hệ thống.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Truyền miệng diễn đàn</span><span class="lz-v"><strong>Bài ẩn danh, video cắt ghép, hoặc "bộ câu trả lời mẫu văn hoá" bán trên mạng.</strong> Chỉ xem ở mức "nhiều ứng viên kể lại, không phải quy định chính thức"; loại bỏ ngay mọi lời khuyên mâu thuẫn với Tầng 1 hoặc xúi bạn học vẹt khẩu hiệu.</span></div>
</div>

<p>Vì các trang tuyển dụng hiện đại dựng động và cập nhật định kỳ, hãy coi bảng dưới đây là <strong>bản đồ định hướng tổng quát</strong> — trước mọi buổi phỏng vấn thật, bạn vẫn cần bấm mở link chính thức ở cuối bài để đối chiếu nguyên văn mới nhất của chính hãng:</p>

<table>
<thead>
<tr><th>Công ty</th><th>Điểm đọc chính thức đầu tiên</th><th>Tín hiệu văn hoá tổng quát cần chú ý (tự đối chiếu nguyên văn trên trang hãng)</th><th>Dạng câu chuyện thật dễ ghi điểm nhất</th></tr>
</thead>
<tbody>
<tr><td><strong>Google</strong></td><td><code>google.com/about/careers/applications/how-we-hire/</code></td><td>Phỏng vấn có cấu trúc (hành vi và tình huống giả định) đánh giá khả năng hợp tác, điều hướng sự mơ hồ (<em>ambiguity</em>), tôn trọng góc nhìn đa dạng và làm điều đúng (thường được gọi chung trong nhóm tiêu chí <strong>Googleyness</strong> và dẫn dắt — Mục 3 có khung 3 bước riêng cho câu hỏi giả định).</td><td>Biến yêu cầu mơ hồ thành kế hoạch chung rõ ràng, nâng đỡ việc của đồng đội, phản biện một giả định sai bằng dữ liệu một cách tôn trọng, và học hỏi không đổ lỗi sau sự cố.</td></tr>
<tr><td><strong>Microsoft</strong></td><td><code>careers.microsoft.com/v2/global/en/hiring-tips</code> &amp; <code>jobs.careers.microsoft.com/global/en/hiring-process</code></td><td>Nhấn mạnh công khai vào <strong>tư duy phát triển (growth mindset)</strong> — tò mò học hỏi, coi sai lầm và góp ý thẳng thắn là nguyên liệu để tiến bộ, thích nghi khi kế hoạch đổi và hợp tác cởi mở giữa các nhóm.</td><td>Một sai lầm thật bạn gây ra hoặc phát hiện, cách bạn đón nhận góp ý gai góc mà không xù lông phòng thủ, và thói quen/chốt chặn cụ thể bạn đã đổi sau đó.</td></tr>
<tr><td><strong>Apple</strong></td><td><code>apple.com/careers/us/</code></td><td>Tuyển theo từng đội cụ thể, đề cao tay nghề kỹ thuật sâu (<em>craft</em>), chăm chút chi tiết sản phẩm và trải nghiệm người dùng, phối hợp chặt giữa các chuyên môn và tôn trọng nghiêm ngặt tính bảo mật.</td><td>Chăm chút một chi tiết toàn vẹn bản phát hành (<em>release integrity</em>) ít ai để ý, bảo vệ độ tin cậy cho người dùng trước khi giao hàng, làm trọn chất lượng thay vì làm tắt cho xong.</td></tr>
<tr><td><strong>Meta</strong></td><td><code>metacareers.com/swe-prep-onsite/</code></td><td>Trang chuẩn bị onsite chính thức nhấn mạnh giải quyết vấn đề rõ ràng, xử lý xung đột mang tính xây dựng, cho và nhận góp ý trực diện, xoay xở tốt trong mơ hồ và tạo tác động đo được.</td><td>Đi nhanh nhưng không ẩu, giải quyết bất đồng kỹ thuật trực tiếp với đồng nghiệp bằng lý lẽ, chọn ưu tiên dứt khoát khi thiếu thời gian và cải tiến dựa trên số đo thật.</td></tr>
<tr><td><strong>NVIDIA</strong></td><td><code>nvidia.com/en-us/about-nvidia/careers/</code></td><td>Văn hoá kỹ thuật sâu tập trung giải bài toán khó, trung thực trí tuệ (để dữ liệu và phép đo thật quyết định thay vì cái tôi) và hợp tác xuyên ranh giới phần mềm–hệ thống.</td><td>Gỡ một lỗi xuyên tầng bằng đo đạc thực tế thay vì đoán mò, sẵn sàng thừa nhận giả thuyết ban đầu của mình sai và dựng công cụ giúp người khác chạy nhanh hơn.</td></tr>
<tr><td><strong>Shopee &amp; Grab (Khu vực)</strong></td><td><code>careers.shopee.sg/</code>, <code>careers.shopee.vn/</code>, <code>grab.careers/</code></td><td>Tốc độ thực thi sản phẩm khu vực nhanh, độ tin cậy vận hành và phục vụ người dùng Đông Nam Á, linh hoạt phối hợp giữa nhiều văn phòng và tinh thần sở hữu thực dụng.</td><td>Ổn định nhanh một quy trình deploy hay điểm nghẽn vận hành hay hỏng, tự động hoá chốt chặn để bỏ rủi ro làm tay, và phối hợp gọn với các vai trò khác dưới hạn chót thật.</td></tr>
</tbody>
</table>

<h4>Chạy thử từng bước (Demo 1): Kiểm toán độ sạch của nguồn văn hoá trước buổi phỏng vấn</h4>
<p>Trước khi bỏ năm tiếng đọc ghi chú về văn hoá một công ty, hãy tự kiểm xem mình đang dựa vào trang chính thức hay tin đồn. Đoạn chương trình Node.js dưới đây phân loại từng đường dẫn vào Tầng 1 (trang tuyển dụng chính thức), Tầng 2 (tài liệu kỹ thuật/postmortem chính thống) hoặc Tầng 3 (truyền miệng chưa kiểm chứng) và báo động nếu bộ ghi chú bị lệ thuộc vào tin đồn. Khối mã dưới đây trích phần lõi phân loại và kiểm toán; hãy mở và chạy tệp hoàn chỉnh (đã có sẵn <code>runTests()</code> và bộ mẫu in ra kết quả bên dưới) tại <code>chay/pvbt-7-3-van-hoa-hang/01-official-source-verifier.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-7-3-van-hoa-hang/01-official-source-verifier.mjs (trích phần lõi)</span>
<span class="tok-comment">// Kiểm toán nguồn văn hoá trước buổi phỏng vấn: trang chính thức vs truyền miệng</span>
const OFFICIAL_CAREER_HOSTS = new Set([
  'www.google.com', 'careers.google.com', 'careers.microsoft.com',
  'jobs.careers.microsoft.com', 'www.apple.com', 'www.nvidia.com',
  'www.metacareers.com', 'www.amazon.jobs', 'aws.amazon.com',
  'careers.shopee.sg', 'careers.shopee.vn', 'www.grab.careers',
]);

const OFFICIAL_ENGINEERING_HOSTS = new Set([
  'sre.google', 'about.gitlab.com', 'blog.pypi.org',
  'support.hackerrank.com', 'codesignal.com',
]);

function extractHost(url) {
  try { return new URL(url).hostname.toLowerCase(); } catch { return null; }
}

export function classifyCultureNote(note) {
  const host = extractHost(note.url);
  if (!host) return { tier: 'INVALID_URL', trustScore: 0, action: 'DROP_AND_FIND_OFFICIAL_PAGE' };
  if (OFFICIAL_CAREER_HOSTS.has(host)) return { tier: 'TIER_1_OFFICIAL_CAREERS', trustScore: 3, action: 'USE_AS_PRIMARY_SIGNAL' };
  if (OFFICIAL_ENGINEERING_HOSTS.has(host)) return { tier: 'TIER_2_OFFICIAL_TECH_DOC', trustScore: 2, action: 'USE_FOR_PRACTICE_AND_EXAMPLES' };
  return { tier: 'TIER_3_UNVERIFIED_HEARSAY', trustScore: 1, action: 'LABEL_AS_ANECDOTAL_OR_DISCARD' };
}

export function auditPrepPacket(notes) {
  const counts = { TIER_1_OFFICIAL_CAREERS: 0, TIER_2_OFFICIAL_TECH_DOC: 0, TIER_3_UNVERIFIED_HEARSAY: 0, INVALID_URL: 0 };
  const details = notes.map((n) =&gt; {
    const res = classifyCultureNote(n);
    counts[res.tier] += 1;
    return { id: n.id, company: n.company, ...res };
  });
  const officialCount = counts.TIER_1_OFFICIAL_CAREERS + counts.TIER_2_OFFICIAL_TECH_DOC;
  const total = notes.length;
  const officialRatio = total === 0 ? 0 : officialCount / total;
  const status = counts.INVALID_URL &gt; 0 ? 'FAIL_INVALID_LINKS'
    : counts.TIER_1_OFFICIAL_CAREERS === 0 ? 'FAIL_NO_OFFICIAL_CAREER_PAGE'
    : officialRatio &lt; 0.7 ? 'WARN_HEARSAY_HEAVY' : 'PASS_SOURCE_HYGIENE';
  return { status, total, officialCount, officialRatio, counts, details };
}
<span class="tok-comment">// Tệp đầy đủ có thêm runTests() + bộ mẫu — chạy lệnh: node chay/pvbt-7-3-van-hoa-hang/01-official-source-verifier.mjs</span></code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node.js v26.8.1 — thuật toán tất định nên máy bạn sẽ ra giống hệt):</p>
<div class="out">Unit tests: OK 6/6

=== KIEM TOAN NGUON VAN HOA CONG TY ===

[PACKET-A (chỉ nghe truyền miệng trước vòng Google/Microsoft)]
Status: WARN_HEARSAY_HEAVY | Official: 1/4 (25.0%)
Breakdown: T1=1, T2=0, T3=3
  - N1 (Google): TIER_3_UNVERIFIED_HEARSAY -&gt; LABEL_AS_ANECDOTAL_OR_DISCARD
  - N2 (Microsoft): TIER_3_UNVERIFIED_HEARSAY -&gt; LABEL_AS_ANECDOTAL_OR_DISCARD
  - N3 (Google): TIER_1_OFFICIAL_CAREERS -&gt; USE_AS_PRIMARY_SIGNAL
  - N4 (Apple): TIER_3_UNVERIFIED_HEARSAY -&gt; LABEL_AS_ANECDOTAL_OR_DISCARD

[PACKET-B (ưu tiên nguồn chính thức + tài liệu kỹ thuật gốc)]
Status: PASS_SOURCE_HYGIENE | Official: 6/7 (85.7%)
Breakdown: T1=5, T2=1, T3=1
  - N1 (Google): TIER_1_OFFICIAL_CAREERS -&gt; USE_AS_PRIMARY_SIGNAL
  - N2 (Microsoft): TIER_1_OFFICIAL_CAREERS -&gt; USE_AS_PRIMARY_SIGNAL
  - N3 (Apple): TIER_1_OFFICIAL_CAREERS -&gt; USE_AS_PRIMARY_SIGNAL
  - N4 (Meta): TIER_1_OFFICIAL_CAREERS -&gt; USE_AS_PRIMARY_SIGNAL
  - N5 (Shopee/Grab): TIER_1_OFFICIAL_CAREERS -&gt; USE_AS_PRIMARY_SIGNAL
  - N6 (SRE Culture): TIER_2_OFFICIAL_TECH_DOC -&gt; USE_FOR_PRACTICE_AND_EXAMPLES
  - N7 (Anecdote (labeled)): TIER_3_UNVERIFIED_HEARSAY -&gt; LABEL_AS_ANECDOTAL_OR_DISCARD</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc thuộc khẩu hiệu văn hoá thay vì chứng minh bằng hành vi.</strong> Nói thẳng trong phỏng vấn rằng <em>"em rất Googley"</em> hay <em>"em luôn có growth mindset"</em> không mang lại điểm nào trong phiếu chấm có cấu trúc — thậm chí nghe rỗng và giống học vẹt. Người phỏng vấn không thể ghi vào biên bản gửi hội đồng câu "ứng viên tự nhận mình có tư duy phát triển". Đừng bao giờ đọc tên khẩu hiệu lên miệng: hãy kể hành động thật lúc bạn đón nhận góp ý khó nghe, tự kiểm chứng lại giả thuyết sai của mình, và sửa quy trình sau một lỗi thật — để chính người chấm tự tích vào ô tiêu chí.</p></div>

<h3>2. Điều chỉnh câu chuyện, không bịa: một sự thật — bốn lăng kính văn hoá</h3>
<p><strong>Liên tưởng đời thường:</strong> điều chỉnh cùng một câu chuyện thật cho nhiều công ty giống như <strong>chụp đúng một ngôi nhà từ bốn góc máy</strong> — một tấm soi nền móng, một tấm soi tủ điện, một tấm soi khoảng sân sinh hoạt chung, và một tấm soi lối thoát hiểm. Ngôi nhà không hề thay đổi, và không ai dùng Photoshop ghép thêm tầng năm giả lên nóc. Bạn chỉ xoay ống kính vào đúng chi tiết có thật mà giám định viên trước mặt đang cần kiểm tra.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Khoá sự thật</span><span class="lz-t">Đóng băng lõi bất biến</span><span class="lz-d">Ghi cố định ngày xảy ra, sự kiện, dấu vết log/Git và con số thật. Không một chi tiết nào trong ô này được đổi giữa các công ty.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Đọc lăng kính</span><span class="lz-t">So với trang chính thức</span><span class="lz-d">Xác định hãng đó nhấn mạnh tín hiệu gì: xử lý mơ hồ &amp; hợp tác, học từ sai lầm, độ chỉn chu sản phẩm hay tốc độ vận hành.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Đổi trọng tâm</span><span class="lz-t">Xoay câu mở và phần Bài học</span><span class="lz-d">Giữ S/T gọn, rồi dành thời lượng Action và Lesson soi kỹ đúng quyết định có thật khớp với lăng kính của hãng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Kiểm lệch</span><span class="lz-t">Chạy kiểm bất biến sự thật</span><span class="lz-d">Đặt các bản kể cạnh nhau: cùng ngày, cùng con số, cùng vai trò cá nhân — 0% số bịa thêm, 0% lỗi bị xoá đi để tô hồng.</span></div>
</div>

<h4>Một sự cố mẫu (<code>15/04/2026</code> trên <code>notes.example</code>), bốn góc kể trung thực</h4>
<p>Xét một sự cố từ nhật ký vận hành của Minh: ngày <strong>15/04/2026</strong>, script deploy đã đẩy <code>HEAD</code> tại thời điểm đẩy thay vì đúng commit vừa deploy, làm lọt <strong>19 commit chưa deploy</strong> lên GitHub. Cách sửa thật của bạn: chốt mã commit (<code>SHA</code>) ngay lúc bắt đầu script và chỉ đẩy đúng <code>SHA</code> đó. Đọc cách <strong>cùng một lõi sự thật 100% bất biến</strong> xoay gọn sang bốn lăng kính văn hoá khác nhau mà không bịa thêm bất kỳ con số người dùng nào:</p>

<pre><code class="language-text">LOI SU THAT BAT BIEN: 15/04/2026 | script day HEAD dang troi | 19 commit chua deploy lot len GitHub | sua: chot dung ma SHA ngay dau script.

[LANG KINH A - GOOGLE (Dieu huong su mo ho &amp; quy trinh tai lap cho nhom)]
"Ngay 15/04/2026 em phat hien mot gia dinh ngam nguy hiem trong quy trinh deploy:
script mac dinh rang Git HEAD luc ket thuc van trung voi commit vua deploy, nen da
day nham 19 commit chua deploy len GitHub. Du la du an ca nhan, con tro troi lam
mat tinh tai lap (reproducibility) cho bat ky ai doc lich su Git ve sau. Em bo gia
dinh mo ho do bang cach chot dung ma SHA ngay tu dau va chi day dung SHA do, de ban
dang chay va lich su kho ma luon doi chieu duoc voi nhau."

[LANG KINH B - MICROSOFT (Growth mindset: sai lam -&gt; kiem toan -&gt; hoc ben vung)]
"Ngay 15/04/2026 em mac mot loi quy trinh ro rang: script deploy cua em day HEAD
thay vi dung ban vua deploy, lam lot 19 commit chua deploy len GitHub. Thay vi chi
revert roi tu hua lan sau can than hon, em coi day la phan hoi truc tiep ve cach
thiet ke tu dong hoa cua minh. Em ra soat tung buoc de bi troi trang thai giua chung,
rut ra nguyen tac dong bang dau vao truoc khi chay tac vu, va sua script de chot
dung SHA tu dau nham chan han nhom loi nay."

[LANG KINH C - APPLE / PRODUCT CRAFT (Toan ven ban phat hanh &amp; chi tiet)]
"Ngay 15/04/2026 mot chi tiet nho trong script phat hanh da lam hong tinh toan ven
(release integrity): day con tro HEAD lam lot 19 commit chua deploy len GitHub, khien
lich su cong khai sai lech voi thu dang chay that. De bao ve chat luong ban phat hanh,
em thay lenh day HEAD long leo bang mot chot chan ghi lai dung SHA luc khoi chay va
tu choi day bat ky thu gi ngoai commit da qua deploy."

[LANG KINH D - SHOPEE / GRAB (Thuc thi nhanh &amp; chot chan van hanh thuc dung)]
"Ngay 15/04/2026 script deploy day HEAD lam lot 19 commit chua deploy len GitHub.
De giu toc do giao hang ma khong bi lech lich su, em bo sung ngay mot chot chan gon
o dau script tu dong de khoa dung SHA tu luc bat dau va chi day dung SHA do, can
bang giua toc do deploy va do an toan van hanh."</code></pre>

<h4>Chạy thử từng bước (Demo 2): Bộ kiểm bất biến sự thật khi đổi lăng kính</h4>
<p>Chương trình Node.js dưới đây kiểm tra nguyên tắc vàng của việc xoay góc kể: mọi phiên bản đều phải giữ đủ sự thật cốt lõi (<code>HEAD</code>, <code>26</code>, <code>SHA</code>), <strong>không</strong> được lén thêm con số lạ ngoài nhật ký thật, không dùng khẩu hiệu rỗng, và bám được ít nhất hai tín hiệu hành vi của lăng kính mục tiêu. Khối mã dưới đây trích phần lõi kiểm bất biến sự thật; hãy mở và chạy tệp hoàn chỉnh (đã có sẵn <code>runTests()</code> và 5 phiên bản <code>V1</code>–<code>V5</code>) tại <code>chay/pvbt-7-3-van-hoa-hang/02-story-lens-reframer.mjs</code> để xem nó bắt tại trận bản tô hồng <code>V5-BAD-Embellished</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-7-3-van-hoa-hang/02-story-lens-reframer.mjs (trích phần lõi)</span>
<span class="tok-comment">// Kiểm bất biến sự thật cho 1 sự cố (15/04/2026) xoay sang 4 lăng kính</span>
const CANONICAL_STORY = {
  storyId: 'CT-2026-04-15-DEPLOY-SHA',
  allowedNumbers: new Set(['15', '04', '2026', '19']),
  requiredFacts: ['head', '19', 'sha'],
  forbiddenBuzzwords: ['i am very googley', 'i always have a growth mindset', 'zero bugs ever'],
};

const LENS_KEYWORDS = {
  google_ambiguity_collab: ['ambiguous', 'reproducible', 'team', 'shared', 'verify', 'assumption'],
  microsoft_growth_mindset: ['mistake', 'learned', 'feedback', 'changed', 'prevent', 'audit'],
  apple_product_craft: ['release', 'integrity', 'exact', 'pin', 'guardrail', 'quality'],
  regional_execution: ['fast', 'rollback', 'script', 'deploy', 'automated', 'safeguard'],
};

function extractNumbers(text) {
  return [...text.matchAll(/&#92;b&#92;d+(?:[.,]&#92;d+)?&#92;b/g)].map((m) =&gt; m[0]);
}

export function auditReframedStory(variant, canonical = CANONICAL_STORY) {
  const lower = variant.text.toLowerCase();
  const flags = [];
  const missingFacts = canonical.requiredFacts.filter((f) =&gt; !lower.includes(f));
  if (missingFacts.length &gt; 0) flags.push('MISSING_CORE_FACTS(' + missingFacts.join(',') + ')');
  const unverifiedNumbers = extractNumbers(variant.text).filter((n) =&gt; !canonical.allowedNumbers.has(n));
  if (unverifiedNumbers.length &gt; 0) flags.push('FACT_DRIFT_UNVERIFIED_NUMBERS(' + unverifiedNumbers.join(',') + ')');
  const buzzHits = canonical.forbiddenBuzzwords.filter((b) =&gt; lower.includes(b));
  if (buzzHits.length &gt; 0) flags.push('BUZZWORD_CLAIM(' + buzzHits.join(';') + ')');
  const targetVocab = LENS_KEYWORDS[variant.lens] ?? [];
  const matchedSignals = targetVocab.filter((w) =&gt; lower.includes(w));
  if (matchedSignals.length &lt; 2) flags.push('WEAK_LENS_ALIGNMENT(' + matchedSignals.length + '/2)');
  const factInvariant = missingFacts.length === 0 &amp;&amp; unverifiedNumbers.length === 0;
  return { name: variant.name, lens: variant.lens, factInvariant, matchedSignals, flags, status: flags.length === 0 ? 'PASS_HONEST_REFRAME' : 'REVISE' };
}
<span class="tok-comment">// Tệp đầy đủ có thêm runTests() + bản V1..V5 — chạy lệnh: node chay/pvbt-7-3-van-hoa-hang/02-story-lens-reframer.mjs</span></code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node.js v26.8.1):</p>
<div class="out">Unit tests: OK 6/6

=== KIEM BAT BIEN SU THAT: 1 SU CO (15/04/2026) x 4 LANG KINH ===
V1-Google-Lens               | Invariant=true  | Signals=[reproducible, team, shared, verify, assumption] | PASS_HONEST_REFRAME
V2-Microsoft-Growth-Lens     | Invariant=true  | Signals=[mistake, learned, feedback, changed, prevent, audit] | PASS_HONEST_REFRAME
V3-Apple-Craft-Lens          | Invariant=true  | Signals=[release, integrity, exact, pin, guardrail, quality] | PASS_HONEST_REFRAME
V4-Regional-Execution-Lens   | Invariant=true  | Signals=[fast, script, deploy, automated, safeguard] | PASS_HONEST_REFRAME
V5-BAD-Embellished (bịa thêm số người dùng + khẩu hiệu) | Invariant=false | Signals=[team, shared] | REVISE :: FACT_DRIFT_UNVERIFIED_NUMBERS(12000,99.9) | BUZZWORD_CLAIM(i am very googley)</div>

<h4>Trực giác toán nhỏ tính tay + kiểm bằng NumPy (Demo 3): Vì sao chỉ đổi góc kể đã tăng độ khớp mà không cần bịa</h4>
<p>Để thấy rõ "xoay lăng kính" khác "bịa chuyện" thế nào, hãy hình dung cả trọng tâm câu chuyện bạn chọn kể lẫn ưu tiên văn hoá của một hãng giống như <strong>hai mũi tên chỉ hướng trong không gian 4 chiều</strong> (đây là <em>mô hình luyện tập giả định</em> để hiểu trực giác, KHÔNG phải công thức chấm nội bộ của hãng nào): <code>[Học từ sai lầm, Mơ hồ &amp; Hợp tác, Chỉn chu &amp; Chốt chặn, Tốc độ thực thi]</code> trên thang 0–5. Độ trùng hướng giữa hai mũi tên đo bằng <strong>độ tương đồng cosin (cosine similarity)</strong>: bằng 1,0 nghĩa là chỉ đúng cùng một hướng; bằng 0,0 nghĩa là vuông góc, lệch pha hoàn toàn.</p>
<p><strong>Công thức chuẩn:</strong> <code>cos(θ) = (s · c) / (‖s‖ × ‖c‖)</code>, trong đó <code>s · c = Σ s<sub>i</sub> × c<sub>i</sub></code> là tích vô hướng (nhân từng cặp toạ độ tương ứng rồi cộng lại), còn <code>‖v‖ = √(Σ v<sub>i</sub>²)</code> là độ dài của mũi tên.</p>
<p><strong>Tính tay với số nhỏ trước:</strong> giả sử lăng kính kiểu Microsoft growth mindset là <code>c<sub>ms</sub> = [5, 4, 3, 3]</code>. Độ dài của nó: <code>‖c<sub>ms</sub>‖ = √(5² + 4² + 3² + 3²) = √(25 + 16 + 9 + 9) = √59 ≈ 7,6811</code>.</p>
<ul>
<li><strong>Bản kể thô (chỉ khoe "em sửa script nhanh lắm"):</strong> <code>s<sub>raw</sub> = [1, 1, 2, 5]</code>. Tích vô hướng: <code>1×5 + 1×4 + 2×3 + 5×3 = 5 + 4 + 6 + 15 = 30</code>. Độ dài: <code>‖s<sub>raw</sub>‖ = √(1 + 1 + 4 + 25) = √31 ≈ 5,5678</code>. Suy ra <code>cos(θ) = 30 / (5,5678 × 7,6811) ≈ 0,7015</code>.</li>
<li><strong>Bản điều chỉnh trung thực cho Growth Mindset (vẫn đúng 100% sự cố 15/04/2026, nhưng dành thời lượng nói rõ lỗi, kiểm toán và chốt chặn):</strong> <code>s<sub>growth</sub> = [5, 3, 4, 2]</code>. Tích vô hướng: <code>5×5 + 3×4 + 4×3 + 2×3 = 25 + 12 + 12 + 6 = 55</code>. Độ dài: <code>‖s<sub>growth</sub>‖ = √(25 + 9 + 16 + 4) = √54 ≈ 7,3485</code>. Suy ra <code>cos(θ) = 55 / (7,3485 × 7,6811) ≈ 0,9744</code> — tăng hẳn <strong>+0,2729</strong> mà không bịa thêm dù chỉ một sự kiện.</li>
</ul>
<p>Khối mã dưới đây trích phần lõi vector lăng kính và hàm <code>cosine_similarity</code> (tương thích Python 3.11+); hãy mở và chạy tệp hoàn chỉnh (đã có sẵn <code>run_tests()</code> và bảng ma trận) tại <code>chay/pvbt-7-3-van-hoa-hang/03-culture-fit-distance.py</code> để kiểm chứng chính xác phép tính tay trên bằng NumPy:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-7-3-van-hoa-hang/03-culture-fit-distance.py (trích phần lõi)</span>
<span class="tok-comment"># Mô hình trực giác GIẢ ĐỊNH (KHÔNG phải công thức chấm nội bộ của công ty nào)</span>
import numpy as np

np.set_printoptions(precision=4, suppress=True)

COMPANY_LENSES = {
    "Google-style (collab+ambiguity)": np.array([3.0, 5.0, 4.0, 3.0], dtype=float),
    "Microsoft-style (growth mindset)": np.array([5.0, 4.0, 3.0, 3.0], dtype=float),
    "Apple-style (craft+integrity)": np.array([3.0, 3.0, 5.0, 3.0], dtype=float),
    "Regional-style (speed+reliability)": np.array([3.0, 3.0, 4.0, 5.0], dtype=float),
}

def cosine_similarity(a: np.ndarray, b: np.ndarray) -&gt; float:
    na = float(np.linalg.norm(a))
    nb = float(np.linalg.norm(b))
    if na == 0.0 or nb == 0.0:
        raise ValueError("Zero vector has undefined cosine similarity")
    return float(np.dot(a, b) / (na * nb))

<span class="tok-comment"># Tệp đầy đủ có thêm run_tests() + in ma trận — chạy lệnh: .venv/bin/python chay/pvbt-7-3-van-hoa-hang/03-culture-fit-distance.py</span></code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Python 3.14.6, NumPy 2.5.2):</p>
<div class="out">Unit tests: OK 6/6

=== VI DU TINH TAY KIEM CHUNG BANG NUMPY (MO HINH GIA DINH) ===
s_raw      = [1. 1. 2. 5.] | ||s_raw|| = 5.5678
s_growth   = [5. 3. 4. 2.] | ||s_growth|| = 7.3485
c_ms       = [5. 4. 3. 3.] | ||c_ms||  = 7.6811
Raw  -&gt; MS : dot=30.0, cos=0.7015 [#################.......]
Ref  -&gt; MS : dot=55.0, cos=0.9744 [#######################.]
Delta cos  : +0.2729 (cung 1 su co that, chi doi goc ke)

=== MA TRAN DO KHOP GOC KE x LANG KINH VAN HOA (GIA DINH) ===

[Raw (chi ke sua nhanh)] vector=[1.0, 1.0, 2.0, 5.0]
  Google-style (collab+ambiguity)     : 0.7249 |#################.......|
  Microsoft-style (growth mindset)    : 0.7015 |#################.......|
  Apple-style (craft+integrity)       : 0.7721 |###################.....|
  Regional-style (speed+reliability)  : 0.9119 |######################..|

[Reframed (Growth lens)] vector=[5.0, 3.0, 4.0, 2.0]
  Google-style (collab+ambiguity)     : 0.9213 |######################..|
  Microsoft-style (growth mindset)    : 0.9744 |#######################.|
  Apple-style (craft+integrity)       : 0.9436 |#######################.|
  Regional-style (speed+reliability)  : 0.8858 |#####################...|

[Reframed (Google lens)] vector=[3.0, 5.0, 4.0, 2.0]
  Google-style (collab+ambiguity)     : 0.9921 |########################|
  Microsoft-style (growth mindset)    : 0.9390 |#######################.|
  Apple-style (craft+integrity)       : 0.9436 |#######################.|
  Regional-style (speed+reliability)  : 0.8858 |#####################...|</div>

<p>Nhìn kỹ bảng kết quả chạy thật đó, bạn sẽ thấy một điểm rất đáng giá: khi chuyển từ lối kể vội "em vá nhanh là xong" (<code>s_raw</code>) sang lối kể sâu có bài học, tính tái lập và chốt chặn, độ khớp của bạn tăng lên đồng loạt với <strong>hầu hết mọi văn hoá big tech</strong> mà không hề đánh đổi sự trung thực. (Khái niệm độ tương đồng cosin này sau này bạn cũng sẽ học kỹ ở <a href="/courses/math-for-ml">Toán cho Machine Learning</a> và <a href="/courses/rag-vector-search">RAG &amp; Vector Search</a> cho lộ trình AI Engineer.)</p>

<h3>3. Ba cụm câu hỏi gai góc nhất mọi hãng đều đào sâu: xung đột, thất bại và ảnh hưởng không cần quyền</h3>
<p>Dù bạn mở trang tuyển dụng của Google, Microsoft, Apple, Meta, NVIDIA hay Shopee/Grab, ba cụm câu hỏi dưới đây luôn xuất hiện vì chúng kiểm tra trực diện cách bạn hành xử lúc <strong>mọi thứ không còn êm ả</strong>:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cụm A — Xung đột kỹ thuật &amp; bất đồng ý kiến (Conflict)</div><div class="lz-nsub"><strong>Hãng kiểm gì:</strong> Bạn có biết tranh luận thẳng vào vấn đề mà không công kích cá nhân, nói đúng điểm mạnh của phía bên kia, dùng dữ liệu hoặc thử nghiệm nhỏ để chốt, rồi cam kết làm hết mình không? <strong>Cờ đỏ trượt ngay:</strong> gọi đồng đội là "lười/bảo thủ", hoặc khoe "em tranh luận lần nào cũng thắng".</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cụm B — Thất bại thật &amp; học không đổ lỗi (Failure)</div><div class="lz-nsub"><strong>Hãng kiểm gì:</strong> Bạn có dám nhận một sai lầm thật không viện cớ, ưu tiên giảm thiệt hại trước, tìm nguyên nhân hệ thống (kiểu văn hoá postmortem không đổ lỗi của Google SRE) và để lại chốt chặn tự động không? <strong>Cờ đỏ trượt ngay:</strong> thất bại giả vờ ("em cầu toàn quá") hoặc đổ hết cho công cụ/người khác.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cụm C — Ảnh hưởng không cần quyền (Influence without authority)</div><div class="lz-nsub"><strong>Hãng kiểm gì:</strong> Khi không ai là cấp dưới của bạn (intern, new grad, thành viên ngang hàng), bạn có kéo được nhóm cùng sửa một quy trình hỏng bằng bằng chứng rõ, bản mẫu nhỏ và công cụ giảm phiền cho mọi người không? <strong>Cờ đỏ trượt ngay:</strong> "em méc sếp ép mọi người làm" hoặc "em tự âm thầm sửa lại code của bạn ấy lúc nửa đêm".</div></div></div>
</div>

<h4>Kịch bản mẫu Cụm A — Xung đột giữa thói quen tự động hoá và độ an toàn (<code>23/01 &amp; 26/01/2026</code>)</h4>
<p>Chú ý cách câu chuyện mẫu này trên <code>notes.example</code> đặt hai bản năng kỹ sư đều hợp lý đối đầu nhau (tiện lợi khi auto-deploy lúc push vs độ ổn định production) rồi chốt bằng dữ liệu sự cố:</p>

<pre><code class="language-text">CAU HOI: "Ke ve mot lan em bat dong voi mot thoi quen pho bien hoac cach lam cua dong doi, va em giai quyet the nao?"

S: Tren notes.example (chay Next.js, Express, PostgreSQL va Redis bang Docker Compose
   tren mot VPS 6 GB RAM), thoi quen ban dau la cu push len main la tu dong deploy de
   ra tinh nang nhanh.
T: Sau hai su co trong cung mot tuan - ngay 23/01/2026 hai luot deploy tu chay đua nhau
   gay loi HTTP 500 vi schema CSDL di sau anh moi, roi ngay 26/01/2026 lai dua khi tao
   lai container khien backend chet Exited (137) va de lai container mo coi - em phai
   quyet dinh: va tam workflow tu dong hay phan bien lai chinh thoi quen deploy-khi-push.
A: Em dat ca hai mat len ban can. Tu dong deploy tien luc vang, nhung tren mot VPS
   6 GB thi hai luot build/trao container chay chong tranh RAM va lech thu tu. Thay vi
   tranh luan cam tinh, em ghi lai dung chuoi loi ngay 23/01 va 26/01, bo han co che
   deploy-khi-push, doi khau build Docker sang may nha (12 nhan / 32 GB) va gom ve mot
   script deploy chay tay co trinh tu co dinh de VPS chi keo anh ve va trao.
R: Khong con canh hai luot deploy dua nhau va het tinh trang container bi he dieu hanh
   giet vi het RAM (exit 137) khi build song song tren VPS 6 GB.
L: "Tu dong hoa nhieu hon" khong mac nhien tot hon "thu tu doan truoc duoc". Trong moi
   truong nhom (nhu do an LabFlow hay nhom OJT), em luon dem log su co that va
   bang so sanh ngan ra truoc khi de xuat moi nguoi doi quy trinh.</code></pre>

<h4>Kịch bản mẫu Cụm B — Thất bại thật &amp; văn hoá không đổ lỗi (GitLab <code>31/01/2017</code> + <code>notes.example</code> <code>10/03/2026</code>)</h4>
<p>Trước khi kể thất bại của chính mình, hãy lấy cột mốc công khai chuẩn mực nhất trong ngành làm gương: ngày <strong>31/01/2017</strong>, sự cố CSDL của <strong>GitLab.com</strong> (công bố công khai trong postmortem chính thức trên <code>about.gitlab.com</code>) bắt đầu từ tải spam gây trễ nhân bản (<em>replication lag</em>), dẫn tới lệnh <code>rm -rf</code> chạy nhầm vào dữ liệu máy chính (<em>primary</em>), làm lộ năm lớp sao lưu/khôi phục cùng trục trặc và buộc phải phục hồi từ bản chụp LVM cũ 6 giờ. Vì sao giới kỹ sư toàn cầu lại tôn trọng GitLab thay vì chê cười? Bởi họ thực hành đúng <strong>văn hoá postmortem không đổ lỗi (blameless postmortem culture)</strong> trong sách SRE của Google (<code>sre.google/sre-book/postmortem-culture/</code>): nhận thẳng thiệt hại, không tìm một cá nhân để đổ tội, và sửa tận gốc các chốt chặn hệ thống. Hãy áp đúng tinh thần đó cho sự cố ngày 10/03/2026 của Minh (đọc sâu thêm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Bài 5.5 — Postmortem không đổ lỗi</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Làm việc nhóm Agile 5.4</a>; phần văn hoá không đổ lỗi ở quy mô vận hành lớn bạn cũng sẽ học kỹ thêm ở <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>):</p>

<pre><code class="language-text">CAU HOI: "Ke ve mot sai lam hoac su co van hanh that ma em gay ra, va dieu gi thay doi sau do?"

S: Giai doan dau, em build anh Docker truc tiep ngay tren VPS production - cung o dia
   chua PostgreSQL - ma chua co chot don dia tu dong.
T: Ngay 10/03/2026 mot luot deploy Next.js chet giua chung voi loi "no space left on
   device" khi dung luong trong VPS tut con 1,8 GB (truoc do cache build tung phinh
   toi 7,6 GB tren cung o dia PostgreSQL). Em phai khoi phuc an toan ma khong cham
   du lieu CSDL va chan dut nhom loi nay.
A: Truoc het em dung ngay viec bam deploy lai de tranh day o dia len 100% lam hong
   lenh ghi PostgreSQL. Em kiem tra dung luong, don cac tep cache build an toan de
   lay lai khoang trong, roi xu ly nguyen nhan goc thay vi tu nhu "nho chay docker
   prune". Em doi han khau build anh ve may nha 12 nhan / 32 GB va tao job GitHub
   Actions cron chay dinh ky hang tuan de tu dong don dia VPS.
R: Lan deploy do duoc khoi phuc sach khong mat du lieu, cache build khong con tranh
   o dia voi PostgreSQL tren VPS, va viec don dia chay tu dong hang tuan.
L: Sai lam van hanh it khi den tu viec quen mot cau lenh; no den tu viec de mot thoi
   quen rui ro (build tren may chu CSDL) chay ma khong co rao chan tu dong.</code></pre>

<h4>Kịch bản mẫu Cụm C — Ảnh hưởng không cần quyền (<code>11–12/03/2026</code> + <code>LabFlow</code> / <code>TaskHub</code>)</h4>
<p>Sinh viên và thực tập sinh hay khựng lại trước câu "ảnh hưởng không cần quyền" vì nghĩ phải làm trưởng nhóm mới có chuyện để kể. Thực tế, ảnh hưởng không cần chức danh nghĩa là <strong>biến một khâu phối hợp hỗn loạn thành công cụ/quy ước nhẹ gánh để ai cũng muốn dùng theo</strong>. Xem hai khung mẫu — một từ sự kiện phát hành app desktop thật (<code>11–12/03/2026</code>) và một khung dựng cho đồ án nhóm <code>LabFlow</code> của bạn:</p>

<pre><code class="language-text">CAU HOI: "Ke ve mot lan em thuc day thay doi quy trinh hoac ky thuat khi em khong co quyen cap tren de ep nguoi khac."

[VI DU VAN HANH THAT - PHAT HANH APP DESKTOP 11-12/03/2026]
S: Trong dot phat hanh app desktop ngay 11-12/03/2026, nhieu phien lam viec cung bam
   phat hanh. Cau hinh "concurrency:" cua GitHub Actions chi XEP HANG chu khong CHAN
   luot trung, gay ra 11 lan tang so phien ban trong 4,5 gio - co phien ban tang ma
   khong bao gio duoc cong bo, lai co phien ban bi dung hai luot chong len nhau.
T: Khong co mot vai tro "quan ly phat hanh" ngoi canh tay tung phien; em can mot co
   che tu thuc thi de duong di an toan cung la duong di tien nhat.
A: Thay vi viet mot tai lieu noi quy dai khong ai doc luc voi, em viet mot script
   phat hanh duy nhat tu kiem (1) khong co luot dung nao dang chay va (2) so phien
   ban chua tung cong bo, xong kiem lai danh sach tep da cong bo. Em ghep them mot
   chot chan thu hai ngay trong workflow de chan dung de ban da phat hanh.
R: Tinh trang dung chong ban phat hanh va nhay so phien ban "ma" bi chan o hai lop
   doc lap thay vi trong cho vao tri nho thu cong.
L: Anh huong manh nhat khi khong co quyen la tao ra mot cong cu hoac chot chan nho
   giup moi nguoi do vat va hon, de viec lam theo tro thanh lua chon hien nhien.

[KHUNG DO AN SINH VIEN - LABFLOW (DIEN SO THAT CUA BAN VAO O VUONG)]
S: Trong do an LabFlow nhom [dien so thanh vien, vd 4 nguoi] (dat phong lab,
   muon thiet bi, cam bien IoT), ai cung ngang hang nhau va nhom gap [dien truc trac
   that, vd lech hop dong API hoac viec bi treo truoc buoi demo sprint].
T: Khong co chuc danh nhom truong de ep noi quy, muc tieu cua em la keo ca nhom
   thong nhat mot quy uoc gon de [dien muc tieu that, vd thay doi API khong lam vo
   tich hop frontend va viec bi tac duoc phat hien som truoc ngay demo].
A: Thay vi ra lenh, em gui ban de xuat 1 trang kem vi du loi cu the nhom vua dinh,
   tu nhan dung truoc [dien cong cu chung that, vd checklist PR / bang hop dong API /
   co che theo doi trang thai viec kieu lease + heartbeat kem bo quet 60 giay nhu
   TaskHub] va ap len PR cua chinh em truoc de cac ban thay do mat cong roi moi ru
   ca nhom dung chung.
R: [Dien ket qua quan sat that, vd X ban ap dung cho Y sprint cuoi; khong con vo API
   bat ngo luc demo - tuyet doi khong bia con so].
L: [Dien bai hoc rut ra that, vd Dong doi ngang hang san sang theo quy trinh moi
   nhanh nhat khi ban giam phien bang ban mau chay that truoc thay vi thuyet giao.]</code></pre>

<h4>Xử lý câu hỏi tình huống giả định ("Bạn sẽ làm gì nếu…?") — đặc biệt ở Google</h4>
<p>Trang tuyển dụng chính thức của Google ghi rõ họ dùng song song câu hỏi <strong>hành vi quá khứ (behavioral)</strong> và câu hỏi <strong>tình huống giả định (hypothetical: <em>"What would you do if…?"</em>)</strong>. Nhiều ứng viên lúng túng vì cố nhét kịch bản STAR quá khứ vào câu hỏi tương lai — hoặc nhảy thẳng vào bài diễn thuyết sách giáo khoa mà không hỏi làm rõ ràng buộc nào. Hãy dùng đúng khung 3 bước dưới đây:</p>
<ol>
<li><strong>Hỏi làm rõ ràng buộc trước (20–30 giây):</strong> nêu rõ bạn cần kiểm chứng điều gì trước khi ra tay — production có đang hỏng ngay lúc này không, tần suất deploy của đội là bao nhiêu, hạn chót/SLA thế nào, và vì sao thói quen cũ tồn tại?</li>
<li><strong>Nêu phương án và đánh đổi rõ ràng (60–90 giây):</strong> đặt ít nhất hai hướng khả thi lên bàn (ví dụ: phối hợp tay tạm thời so với chốt chặn tự động ít ma sát), nói rõ lợi–hại từng phương án và đề xuất một thử nghiệm nhỏ đo được để chốt cùng đồng đội thay vì áp đặt.</li>
<li><strong>Neo lại bằng một thói quen thật đã làm (20–30 giây):</strong> chốt câu trả lời bằng một dấu vết thực tế (giữ đúng sự thật bất biến) để người chấm thấy phương án của bạn xuất phát từ kinh nghiệm thật chứ không phải lý thuyết suông.</li>
</ol>

<pre><code class="language-text">CAU HOI GIA DINH: "Gia su em moi vao mot doi ma hai ky su hay deploy de len nhau
vi chua co khoa phat hanh, con mot dong doi lai ngai them quy trinh vi so cham.
Em se lam gi?"

1. HOI LAM RO RANG BUOC TRUOC:
   "Truoc khi de xuat thay doi, em se lam ro ba diem: (a) hien tai production co
   dang gap su co anh huong nguoi dung can rollback ngay khong, (b) doi dang deploy
   may lan moi ngay, va (c) dong doi kia lo bi cham o khau nao - cho nguoi duyet
   bang tay hay thoi gian build?"

2. PHUONG AN VA DANH DOI:
   "Em se dat hai phuong an minh bach cung ca doi:
   - Phuong an A (nhan tin tren chat 'minh dang deploy'): khong ton cong dung, nhung
     de quen luc gap va de lech giua cac mui gio.
   - Phuong an B (chot kiem/khoa tu dong truoc khi deploy chan luot chay chong, con
     luot deploy don le van chay mot lenh nhu cu): ton chut cong dung ban dau, bo
     han canh nhac tay va giai quyet dung noi lo cham cua ban kia vi khong phai cho
     ai duyet thu cong.
   Em se de xuat thu nghiem Phuong an B tren mot dich vu staging hoac it rui ro
   trong mot tuan va cung do thoi gian deploy lan so lan xung dot."

3. NEO LAI BANG THOI QUEN THAT DA LAM:
   "Em nghieng ve chot chan tu dong it ma sat vi tren chinh he thong cua em
   (notes.example, sau hai vu deploy dua nhau ngay 23/01 va 26/01/2026 va 11 lan
   tang phien ban trong 4,5 gio ngay 11-12/03/2026), dua vao tri nho hay concurrency
   chi xep hang van hong khi chay song song, con gom ve mot script kem chot workflow
   chan duoc xung dot ma khong lam cham luot phat hanh thuong."</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — thất bại kiểu "tự khen trá hình" (humblebrag) và nói xấu đồng đội.</strong> Có hai lỗi đánh trượt vòng văn hoá gần như ngay lập tức ở mọi hãng. Thứ nhất, kể một lời khen ngụy trang thành lỗi (<em>"điểm yếu lớn nhất của em là quá cầu toàn về chất lượng code"</em>) cho thấy thiếu năng lực tự soi lại mình — người phỏng vấn sẽ chặn lại và hỏi thẳng một lỗi <em>thật</em> có hậu quả thật. Thứ hai, kể xung đột theo kiểu <em>"bạn cùng nhóm em bảo thủ, không chịu nghe và làm ẩu"</em> bật ngay cờ đỏ về kỹ năng hợp tác. Luôn trình bày công bằng góc nhìn hợp lý của bên kia (áp lực hạn chót, ưu tiên khác, đặc tả chưa rõ) trước khi kể cách bạn dùng dữ liệu hoặc bản mẫu nhỏ để thống nhất.</p></div>

<div class="note-ct"><strong>Nối thẳng vào Dự án xuyên suốt khoá (Bộ hồ sơ big tech):</strong> hãy mở bảng theo dõi behavioral của bạn và tạo sẵn bảng 3 cột cho từng sự kiện mẫu từ <code>notes.example</code>, <code>TaskHub</code> và <code>LabFlow</code>: <em>Sự thật bất biến</em> | <em>Thuộc cụm nào (Xung đột / Thất bại / Ảnh hưởng)</em> | <em>Điểm nhấn theo lăng kính hãng</em>. Ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Bài 7.4</a> bạn sẽ lắp bảng này thẳng vào ma trận kho 12 câu chuyện và diễn tập thực chiến ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-5-lab">Lab 7.5</a>.</div>

<h3>4. Nếu… thì sao? Và góc kẻ xấu: bẫy tin đồn, kịch bản AI bịa và nguồn chưa kiểm chứng</h3>
<ul>
<li><strong>Nếu em là sinh viên năm 3–4, chưa bao giờ làm nhóm trưởng thì lấy đâu ra "ảnh hưởng không cần quyền"?</strong> Thật ra đây lại là lợi thế: không hãng nào kỳ vọng intern hay sinh viên mới ra trường tái cấu trúc một bộ phận 50 người. Họ nhìn vào ảnh hưởng ngang hàng: đề xuất quy ước Git/PR gọn cho nhóm <code>LabFlow</code>, viết tài liệu hướng dẫn cài Docker sau khi gỡ lỗi cùng một bạn dùng máy Windows, hoặc chạy một phép đo nhỏ thuyết phục cả nhóm đổi thiết kế bảng CSDL. Phần kỹ năng dẫn dắt đồ án nhóm khi không có chức danh bạn cũng sẽ học kỹ thêm ở <a href="/courses/nang-cap-ban-than">Nâng cấp bản thân</a> (mục này đang hoàn thiện).</li>
<li><strong>Nếu công ty em nhắm tới không ghi nguyên danh sách nguyên tắc dài như Amazon thì đọc văn hoá ở đâu?</strong> Đọc đúng ba dấu vết chính thức: (1) động từ lặp lại trong chính bản mô tả công việc (JD — ví dụ: xử lý mơ hồ, phối hợp liên nhóm, vận hành ổn định, thử nghiệm nhanh), (2) trang gợi ý phỏng vấn/onsite chính thức của hãng, và (3) blog kỹ thuật hoặc báo cáo postmortem công khai của họ. Ghép ba nguồn đó với bộ ba cốt lõi ở mọi hãng: hợp tác, học không đổ lỗi và sở hữu dựa trên dữ liệu.</li>
<li><strong>Nếu trong một lần bất đồng thật, cuối cùng nhóm chọn phương án của người kia (em "thua" cuộc tranh luận) thì có kể được không?</strong> Thậm chí đó còn là câu chuyện <em>rất mạnh</em> ở Google, Microsoft, Meta lẫn Amazon ("Have Backbone; Disagree and Commit"). Hãy kể rõ bạn đã nêu quan ngại kèm bằng chứng ra sao, vì sao quyết định cuối cùng nghiêng về phương án kia (hạn chót gấp hơn hoặc dễ bảo trì hơn), bạn đã cam kết làm phương án được chọn chạy tốt hết mình thế nào (không phá ngầm), và sau đó bạn rút ra bài học gì.</li>
</ul>

<div class="callout danger"><p><strong>Góc kẻ xấu &amp; tính liêm chính — bộ "bí kíp văn hoá rò rỉ" và câu chuyện do AI bịa ra.</strong> Có hai cái bẫy rất thật làm nhiều ứng viên trả giá đắt mỗi mùa tuyển. Thứ nhất, mua "bộ câu trả lời mẫu Googleyness/growth mindset" hoặc nhờ AI bịa ra những màn xung đột kịch tính không có thật sẽ sụp đổ ngay lập tức trước thang hỏi xoáy năm tầng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-1-neu-da-hoc-star">Bài 7.1</a>) — chỉ cần người phỏng vấn hỏi "dòng log nào chứng minh điều đó?" hay "vì sao phương án B bị loại?", câu chuyện bịa lập tức lộ đuôi, và vi phạm trung thực có thể chấm dứt cơ hội tuyển dụng lâu dài. Thứ hai, tin mù quáng vào nguồn bên thứ ba chưa xác minh chính là thói quen gây ra các sự cố an ninh thật trong ngành: nhớ lại vụ <strong>tấn công chuỗi cung ứng Ultralytics trên PyPI (tháng 12/2024)</strong> được PyPI Security Blog công bố chính thức ngày 11/12/2024 (<code>blog.pypi.org</code>, ảnh hưởng các bản <code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code> qua lỗ hổng workflow GitHub Actions và token PyPI). Dù khi cài một thư viện Python hay khi ôn vòng văn hoá Google/Microsoft, nguyên tắc sống còn là <strong>kiểm tra nguồn gốc chính thức trước</strong>, và chỉ dùng AI một cách trung thực khi <em>luyện tập</em> (nhờ AI đóng vai hỏi xoáy câu chuyện <em>thật</em> của bạn, tuyệt đối không bịa sự kiện hay gian lận trong buổi phỏng vấn thật).</p></div>

<h3>5. Ở công ty làm thế nào</h3>
<p>Ở big tech và các công ty sản phẩm lớn trong khu vực, đánh giá văn hoá <strong>không</strong> phải cuộc trò chuyện cảm tính kiểu "xem bạn này có hợp đi uống cà phê với mình không". Quy trình tuyển chuẩn hoá cố ý loại bỏ thiên kiến "chọn người giống mình" (<em>culture fit</em> đồng nhất) để chuyển sang tìm <strong>đóng góp thêm cho văn hoá (culture add)</strong> dựa trên tín hiệu hành vi kiểm được:</p>
<ul>
<li><strong>Phiếu chấm viết độc lập ngay sau buổi:</strong> người phỏng vấn vòng behavioral / Googleyness / văn hoá ghi nguyên văn bằng chứng hành vi (bạn quyết định gì, xử lý phản biện ra sao, có nhận lỗi thẳng không, xoay xở thế nào khi thiếu thông tin) trước khi đọc ghi chú của các người phỏng vấn khác.</li>
<li><strong>Hội đồng hoặc người rà soát độc lập tổng hợp:</strong> quyết định cuối do hội đồng tuyển dụng hoặc buổi tổng kết nhóm (<em>debrief</em>) đọc trên biên bản viết. Nhận xét cảm tính ("có vẻ thân thiện") gần như vô giá trị; bằng chứng cụ thể ("phát hiện đẩy nhầm 19 commit do con tro HEAD, khoá cứng SHA từ đầu script, giải thích rõ đánh đổi") mới tạo ra tín hiệu mạnh.</li>
<li><strong>Behavioral nặng ngang vòng kỹ thuật:</strong> điểm coding cao hiếm khi cứu được cờ đỏ về hợp tác, sự trung thực hay thái độ phòng thủ khi bị góp ý, vì đi làm thật kỹ sư dành phần lớn thời gian review code, trực sự cố và thương lượng đánh đổi cùng đồng đội chứ không ngồi giải bài lẻ một mình.</li>
<li><strong>Hỏi ngược cuối buổi cũng là một phần kiểm tra hai chiều:</strong> đặt câu hỏi cụ thể cho người phỏng vấn (như "Đội anh/chị tổ chức postmortem sau sự cố sản xuất như thế nào?" hoặc "Khi hai kỹ sư khác quan điểm thiết kế, đội thường chốt bằng cách nào?") vừa thể hiện sự chín chắn, vừa giúp chính bạn nhận ra môi trường có lành mạnh trước khi nhận offer.</li>
</ul>

<h3>6. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Mức Intern / OJT — "Kể về một lần em nhận góp ý khá gắt về code hoặc phần việc dự án, và em đã phản ứng thế nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Kể một lần nhận review thật trên dự án của bạn<code></code> (lỗi trường hợp biên hoặc cấu trúc khó bảo trì), thừa nhận trung thực phản ứng ban đầu trong một câu, kể bước sửa + test cụ thể đã gửi lại, và nêu mục checklist cá nhân bạn thêm vào để không lặp lại (xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-3-nhan-review">Làm việc nhóm Agile 4.3 — Nhận góp ý cho tốt</a>).</li>
  <li><em>Câu đào sâu "vì sao" hay gặp tiếp theo:</em> "Nếu lúc đó em thấy góp ý của người review chưa hợp lý thì em sẽ phản biện thế nào?"</li>
  <li><em>Lỗi trả lời hay gặp:</em> Chỉ nói "em vâng dạ sửa ngay" mà không cho thấy bạn thật sự hiểu lý do kỹ thuật đằng sau lời góp ý đó.</li>
  </ul>
</li>
<li><strong>Mức New Grad / Fresher — "Kể về một sai lầm thật khiến thứ em làm bị hỏng. Em xử lý ra sao?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Dùng chuyện thật ngày <code>15/04/2026</code> đẩy nhầm <code>HEAD</code> (19 commit) hoặc ngày <code>10/03/2026</code> đĩa VPS tụt còn 1,8 GB: nhận nguyên nhân thẳng thắn, nêu bước khoanh vùng không làm hỏng thêm trước, rồi nhấn vào chốt chặn tự động dựng sau đó (chốt SHA / build ở máy nhà + cron dọn đĩa hằng tuần) thay vì hứa suông "sẽ cẩn thận hơn".</li>
  <li><em>Câu đào sâu "vì sao" hay gặp tiếp theo:</em> "Vì sao quy trình cũ không bắt được lỗi đó sớm hơn, và làm sao em biết chốt chặn mới không âm thầm hỏng?"</li>
  <li><em>Lỗi trả lời hay gặp:</em> Dành quá nửa thời gian đổ lỗi cho hoàn cảnh, hoặc chọn một lỗi chính tả vặt không có tác động thật.</li>
  </ul>
</li>
<li><strong>Mức 1–2 năm kinh nghiệm — "Kể về một lần bất đồng kỹ thuật với đồng nghiệp mà cả hai phương án đều có cái lý riêng. Hai người chốt thế nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Đặt đánh đổi ở thế trung lập (như tiện lợi của deploy-khi-push so với tính ổn định của 1 script tay sau hai sự cố <code>23/01</code> và <code>26/01/2026</code>, hoặc một bất đồng thiết kế nhóm thật), nói công bằng điểm mạnh nhất của phương án còn lại, nêu tiêu chí/dữ liệu đã dùng để chốt, và chứng minh quan hệ làm việc sau đó vẫn tốt.</li>
  <li><em>Câu đào sâu "vì sao" hay gặp tiếp theo:</em> "Bằng chứng nào lúc đó sẽ thuyết phục được em đổi sang chọn phương án của người kia?"</li>
  <li><em>Lỗi trả lời hay gặp:</em> Kể kiểu đồng đội "chẳng hiểu gì" còn mình là người hùng duy nhất — người phỏng vấn đọc ra ngay là người khó làm việc chung.</li>
  </ul>
</li>
<li><strong>Mức 3+ năm / Mid–Senior — "Kể về một lần em thúc đẩy thay đổi quy trình cho nhiều người hoặc nhiều luồng việc mà không có chức danh quản lý."</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Phân tích một điểm nghẽn phối hợp có thật (như vụ <code>11–12/03/2026</code> 11 lần tăng phiên bản trong 4,5 giờ khi <code>concurrency:</code> chỉ xếp hàng, hoặc tình huống phối hợp liên nhóm tương đương): cho thấy bạn nhìn ra nguyên nhân hệ thống, giảm ma sát áp dụng bằng chốt chặn hai lớp tự động, thuyết phục bằng dữ liệu thật và kiểm chứng hiệu quả duy trì về sau.</li>
  <li><em>Câu đào sâu "vì sao" hay gặp tiếp theo:</em> "Ai là người ngại áp dụng chốt chặn mới vì sợ chậm việc, và em đã xử lý mối lo của họ thế nào?"</li>
  <li><em>Lỗi trả lời hay gặp:</em> Coi việc "em báo sếp ra lệnh bắt cả nhóm làm" là ảnh hưởng không cần quyền — mượn quyền của sếp vẫn là dùng quyền.</li>
  </ul>
</li>
<li><strong>Tình huống giả định / Mơ hồ (kiểu Google) — "Giả sử đội em tiếp quản một dịch vụ hay deploy lỗi, sắp tới hạn ra mắt, và một đồng đội phản đối thêm bước kiểm tự động vì sợ chậm. Em sẽ làm gì?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Đi đúng 3 bước tình huống giả định: (1) hỏi làm rõ ràng buộc trước (mức độ nghiêm trọng của lỗi deploy, ngày ra mắt, đồng đội sợ chậm ở bước nào); (2) so sánh đánh đổi giữa đóng băng/nhắc tay tạm thời và một chốt smoke-test/khoá deploy tự động gọn kèm thử nghiệm 1 tuần có số đo; (3) neo ngắn vào thói quen thật đã làm (như thêm smoke-test chặn 404 sau vụ <code>22/01/2026</code> hoặc trình tự deploy một script sau vụ <code>23/01 &amp; 26/01/2026</code>).</li>
  <li><em>Câu đào sâu "vì sao" hay gặp tiếp theo:</em> "Nếu sau 1 tuần thử nghiệm mà dữ liệu chưa ngã ngũ thì em chốt giữ hay bỏ bước kiểm đó theo tiêu chí nào?"</li>
  <li><em>Lỗi trả lời hay gặp:</em> Trả lời ngay kiểu "em sẽ áp luật CI cứng cho cả nhóm" mà không hỏi rõ bối cảnh, không tôn trọng nỗi lo tốc độ hợp lý của đồng đội và không nêu đánh đổi.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy cả ba chương trình kiểm định trên máy của bạn: <code>node chay/pvbt-7-3-van-hoa-hang/01-official-source-verifier.mjs</code>, <code>node chay/pvbt-7-3-van-hoa-hang/02-story-lens-reframer.mjs</code> và <code>.venv/bin/python chay/pvbt-7-3-van-hoa-hang/03-culture-fit-distance.py</code> (hoặc <code>python3</code> nếu máy bạn cài NumPy trong venv riêng), xác nhận cả ba đều in <code>Unit tests: OK 6/6</code>.</li>
<li>Chọn <strong>hai</strong> công ty mục tiêu trong bài (ví dụ Google + Microsoft, hoặc Shopee/Grab + Microsoft). Tự mở trang tuyển dụng chính thức của hai hãng ở thẻ nguồn cuối bài và chép ra 3 cụm tín hiệu hành vi lấy trực tiếp từ trang chính thức (không chép từ diễn đàn).</li>
<li>Lấy <strong>một</strong> câu chuyện thật của bạn rồi viết hai đoạn mở đầu 90 giây — mỗi đoạn xoay theo một hãng — sau đó đưa vào bản sao cục bộ của <code>02-story-lens-reframer.mjs</code> (cập nhật <code>CANONICAL_STORY</code> theo sự thật/số thật của bạn) để kiểm ra <code>Invariant=true</code> và <code>PASS_HONEST_REFRAME</code>. Lưu ý: vì <code>extractNumbers</code> quét mọi chữ số đứng độc lập, hãy viết số thứ tự bằng chữ (ví dụ <em>"ngay từ đầu"</em> hoặc <em>"bước đầu tiên"</em> thay vì <em>"bước 1"</em>) để script không báo nhầm số thứ tự là số liệu chưa kiểm chứng.</li>
<li>Phác thảo dàn ý 4 gạch đầu dòng cho cả ba cụm gai góc (Xung đột, Thất bại, Ảnh hưởng không cần quyền) và bấm giờ nói to một câu bằng tiếng Anh trong vòng 2 phút (chuẩn bị nối sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">Bài 8.2</a>).</li>
</ol>
<p><strong>Đạt khi:</strong> cả ba tệp trong <code>chay/pvbt-7-3-van-hoa-hang/</code> đều chạy ra <code>Unit tests: OK 6/6</code>, ghi chú văn hoá của hai công ty mục tiêu truy 100% về URL chính thức Tầng 1, bản kể xoay lăng kính của chính bạn đạt <code>Invariant=true</code> không thêm số bịa nào, và bạn đã bấm giờ nói thành tiếng xong ít nhất một câu thuộc bộ ba Xung đột/Thất bại/Ảnh hưởng trong 2 phút.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Googleyness (tinh thần cộng tác kiểu Google)</span><span class="v">Lăng kính văn hoá tổng quát của Google về hợp tác, điều hướng sự mơ hồ, khiêm tốn trí tuệ và làm điều đúng — luôn tự đối chiếu nguyên văn trên trang tuyển dụng chính thức của Google.</span></div>
<div class="kv"><span class="k">Growth mindset (tư duy phát triển)</span><span class="v">Thói quen được Microsoft nhấn mạnh công khai: coi sai lầm, khó khăn và góp ý thẳng là dữ liệu để học và cải tiến thay vì mối đe doạ với cái tôi.</span></div>
<div class="kv"><span class="k">Fact invariance (bất biến sự thật)</span><span class="v">Nguyên tắc ngày tháng, con số, sự kiện và vai trò cá nhân phải giữ nguyên 100% khi xoay cùng một câu chuyện sang văn hoá các hãng khác nhau.</span></div>
<div class="kv"><span class="k">Influence without authority (ảnh hưởng không cần quyền)</span><span class="v">Kéo đồng đội đồng thuận hoặc cải thiện quy trình chung bằng bằng chứng, sự rõ ràng và công cụ giảm phiền khi bạn không có chức danh quản lý.</span></div>
<div class="kv"><span class="k">Blameless postmortem (báo cáo sự cố không đổ lỗi)</span><span class="v">Cuộc rà soát sau sự cố (nổi tiếng trong sách SRE của Google) tập trung tìm nguyên nhân gốc hệ thống và chốt chặn thay vì phạt cá nhân.</span></div>
<div class="kv"><span class="k">Culture add (bổ sung cho văn hoá)</span><span class="v">Tuyển người củng cố giá trị chung và mang thêm góc nhìn hữu ích thay vì sao chép một khuôn tính cách giống hệt nhau (culture fit đồng nhất).</span></div>
<div class="kv"><span class="k">Humblebrag (tự khen trá hình)</span><span class="v">Kể điểm yếu/thất bại giả vờ ("em quá cầu toàn") khiến ứng viên mất điểm vì né tránh trách nhiệm và không có bài học thật.</span></div>
<div class="kv"><span class="k">Hypothetical question (câu hỏi tình huống giả định)</span><span class="v">Dạng câu hỏi tương lai ("Bạn sẽ làm gì nếu…?", phổ biến ở Google) cần trả lời bằng cách làm rõ ràng buộc, so sánh đánh đổi và neo lại bằng thói quen thật thay vì ép khuôn STAR quá khứ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mọi bước ôn văn hoá công ty đều phải bắt đầu từ <strong>trang tuyển dụng chính thức (Tầng 1)</strong> và <strong>tài liệu kỹ thuật/postmortem gốc (Tầng 2)</strong>; bài diễn đàn chỉ coi là truyền miệng chưa kiểm chứng, không phải quy định chính thức.</li>
<li>Không bao giờ đọc vẹt khẩu hiệu văn hoá ("em rất Googley", "em có growth mindset") — hãy kể hành vi cụ thể có thật để chính người chấm tự tích vào phiếu đánh giá.</li>
<li>Cùng một sự cố thật (như lỗi 15/04/2026 đẩy nhầm 19 commit) có thể dùng đẹp cho Google, Microsoft, Apple, Meta, NVIDIA, Shopee và Grab khi bạn xoay <strong>câu mở đầu và trọng tâm</strong> mà vẫn giữ <strong>100% bất biến sự thật</strong>.</li>
<li>Chuẩn bị sẵn chuyện thật cho bộ ba câu hỏi khó ở mọi hãng — <strong>xung đột kỹ thuật</strong> (công bằng với bên kia, chốt bằng dữ liệu), <strong>thất bại thật</strong> (giảm thiệt hại + chốt chặn không đổ lỗi) và <strong>ảnh hưởng không cần quyền</strong> (dựng công cụ/quy ước giảm phiền cho đồng đội) — cùng khung 3 bước (làm rõ ràng buộc → phương án &amp; đánh đổi → neo thói quen thật) cho <strong>câu hỏi tình huống giả định</strong> kiểu Google.</li>
<li>Tránh hai lỗi đánh trượt ngay lập tức là "tự khen trá hình" và nói xấu đồng đội; tuyệt đối không dùng AI hay bộ kịch bản bán sẵn để bịa chuyện.</li>
<li>Giữ sẵn bảng xoay lăng kính này để ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Bài 7.4</a> lắp thành kho 12 câu chuyện có số liệu kiểm được và luyện hỏi xoáy theo cặp.</li>
</ul>

<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire (Chính thức)</span><span class="lc-sub">Đọc trực tiếp trang chính thức của Google về phỏng vấn hành vi và tình huống giả định có cấu trúc trước khi chuẩn bị câu chuyện.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring tips (Chính thức)</span><span class="lc-sub">Xem hướng dẫn chuẩn bị phỏng vấn chính thức của Microsoft và cách tư duy phát triển (growth mindset) thể hiện qua ví dụ thật.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep (Chính thức)</span><span class="lc-sub">Trang của Meta về buổi phỏng vấn kỹ sư phần mềm, có liên kết tới tài liệu hướng dẫn đầy đủ.</span></span>
</a>
<a class="link-card" href="https://www.apple.com/careers/us/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apple Careers (Chính thức)</span><span class="lc-sub">Kiểm chứng trực tiếp cách Apple mô tả tay nghề kỹ thuật, sự phối hợp và chất lượng sản phẩm trên cổng tuyển dụng chính thức.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture: Learning from Failure</span><span class="lc-sub">Chương sách miễn phí chính thức giải thích văn hoá postmortem không đổ lỗi — khung tư duy chuẩn nhất cho câu hỏi thất bại ở big tech.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem chính thức — Sự cố CSDL 31/01/2017</span><span class="lc-sub">Chuẩn mẫu thực tế về báo cáo sự cố trung thực, không đổ lỗi cá nhân và đề ra hành động khắc phục hệ thống.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers Singapore (Chính thức)</span><span class="lc-sub">Nguồn gốc chính thức để xem văn hoá kỹ thuật, vị trí và kỳ vọng theo văn phòng khu vực của Shopee.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Grab Careers (Chính thức)</span><span class="lc-sub">Đọc thẳng cách Grab giới thiệu văn hoá sản phẩm và kỹ thuật trước khi điều chỉnh góc kể cho công ty khu vực.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.4 — Building a 12-story bank with metrics, and rehearsing follow-ups|||7.4 — Dựng kho 12 câu chuyện có số liệu, và luyện câu hỏi đào sâu",
      slug: "pvbt-7-4-kho-chuyen",
      type: "LESSON",
      isFreePreview: true,
      description: "Mở rộng từ 6–8 chuyện nền lên kho 12 câu chuyện hoàn chỉnh gắn nguyên tắc và chủ đề liên hãng, kiểm toán số liệu bằng biên lai thật, mô phỏng toán học tránh cạn chuyện trong vòng loop, và quy trình đấu tập 15 phút với người hỏi xoáy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.4 · Behavioral in depth</span>
<h2>Build a 12-story bank with verifiable receipts, and spar with a tough prober</h2>
<p class="lead">Having six starter stories works fine for a single 30-minute local interview, yet it breaks fast in a multi-round big-tech loop — for instance, a multi-round loop totaling up to eight behavioral prompts where interviewers keep pushing with "give me a <em>different</em> example." In this lesson, you will assemble a complete 12-story matrix built strictly from sample work on <code>notes.example</code>, <code>TaskHub</code>, and your <code>LabFlow</code> group project, audit every number against a hard receipt so nothing can collapse under questioning, verify with NumPy why 12 stories dramatically cut loop-exhaustion risk, and run a repeatable 15-minute sparring protocol with a tough prober.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2 (STAR structure)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-4-ngan-hang">IT Interview Prep 3.4 (30 behavioral questions)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-1-neu-da-hoc-star">Lesson 7.1 (five-level probing &amp; scope calibration)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Lesson 7.2 (16 Amazon Leadership Principles &amp; angle pivoting)</a>, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">Lesson 7.3 (Googleyness, growth mindset &amp; company cultures)</a>: basic STAR timing, "I" vs. "we", five-level probing theory, verbatim LP mapping, and multi-company cultural framing. This lesson puts the entire chapter into one operational artifact — a 12-story bank with receipt-backed metrics and live follow-up sparring — before you build and test your own kit in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-5-lab">Lab 7.5</a> and simulate a full English behavioral round in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-4-mock-behavioral">Lesson 11.4</a>.</p></div>

<h3>1. Why 12 stories — and the complete 12-story × principle matrix</h3>
<p><strong>Everyday analogy:</strong> Going into a single domestic interview with six starter stories is like packing a weekend backpack — light and enough for two days. Walking into a multi-round big-tech onsite loop with several independent interviewers (exact loop length varies by company and role) is like running a full mechanical inspection: you need a <strong>12-tool labeled tool chest</strong>. Every wrench sits in a known tray, carries a calibration sticker (a verifiable metric receipt), has a primary job plus a backup job, and lets you pull a fresh tool in three seconds whenever an inspector asks for a second example — without ever handing over the same worn wrench twice.</p>
<p>Notice why big-tech loops punish thin story banks. During the post-loop debrief, interviewers compare written notes. If you tell the same deploy outage to Interviewer 1 and Interviewer 3, the panel gets only <em>one</em> independent data point instead of two. Worse, if Interviewer 2 asks a follow-up — <em>"That was a solo infrastructure fix; give me another example where you had to persuade a teammate who disagreed"</em> — a narrow bank stalls immediately.</p>
<p>A resilient student-to-new-grad 12-story bank pulls from <strong>four balanced shelves</strong> rather than twelve copies of the same bug fix:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Shelf 1 · Production Ops &amp; Reliability (S01–S07)</span><span class="lz-v">Sample operational incidents, release races, disk/RAM limits, and safety guards on <code>notes.example</code> — proving ownership, debugging rigor, frugality, and accountability under real breakage.</span></div>
<div class="lz-layer"><span class="lz-k">Shelf 2 · Product &amp; Workflow Mechanism (S08)</span><span class="lz-v">Designing AI agents as leased team members in <code>TaskHub</code> — proving invention, clarity under ambiguity, and systems thinking beyond one-off scripts.</span></div>
<div class="lz-layer"><span class="lz-k">Shelf 3 · AI Gateway &amp; Empirical Measurement (S09–S10)</span><span class="lz-v">Unified multi-provider LLM gateway, two-tier spend caps, and real-world latency/token/streaming benchmarks on <code>notes.example</code> — proving curiosity, data-driven judgment, and cost discipline.</span></div>
<div class="lz-layer"><span class="lz-k">Shelf 4 · Team Collaboration &amp; Conflict (S11–S12)</span><span class="lz-v">Group design disagreements, PR reviews, and teammate unblocking in your <code>LabFlow</code> project — proving constructive pushback, empathy, and teamwork (always with explicit real-number slots to fill from your own Git/board history).</span></div>
</div>

<p>Below is the complete <strong>12-story × Principle &amp; Theme Matrix</strong>. Every fact in S01–S10 is an invented sample from <code>notes.example</code> and <code></code>TaskHub; S11<code></code>–<code>S12</code> carry explicit <code>[fill in your real number]</code> markers so you never invent team metrics:</p>

<table>
<thead>
<tr><th>ID &amp; Source</th><th>Real event &amp; durable mechanism</th><th>Cross-company themes</th><th>Amazon LPs &amp; cultural lens</th><th>Verifiable receipt</th></tr>
</thead>
<tbody>
<tr><td><strong>S01</strong><br><code>notes.example</code><br>10/03/2026</td><td>Built backend with wrong Dockerfile (Alpine/musl vs. Prisma glibc) → 7-min 502 restart loop → added pre-push libc check.</td><td>Failure &amp; Accountability · Deep Dive</td><td>Ownership · Dive Deep · Customer Obsession <em>(Google: accountability)</em></td><td><code>LOG</code>: ~7 min 502; deploy/container logs.</td></tr>
<tr><td><strong>S02</strong><br><code>notes.example</code><br>23/01 &amp; 26/01/2026</td><td>Two push-to-<code>main</code> deploys raced → feed 500 (schema behind image) &amp; <code>Exited (137)</code> + orphan containers → single ordered manual deploy script.</td><td>Ownership &amp; Delivery · Failure</td><td>Bias for Action · Deliver Results · Ownership <em>(MS: pragmatic fix)</em></td><td><code>LOG</code>: 2 race incidents → 0 after ordered script.</td></tr>
<tr><td><strong>S03</strong><br><code>notes.example</code><br>22/01/2026</td><td>Production served stale partial build missing <code>/api/v1/tags</code> (404) → added post-deploy GET smoke-test failing deploy on any 404.</td><td>Ownership &amp; Delivery · Trade-offs</td><td>Customer Obsession · Insist on the Highest Standards</td><td><code>CONFIG</code>: core GET smoke-test gate in deploy flow.</td></tr>
<tr><td><strong>S04</strong><br><code>notes.example</code><br>Infra &amp; 10/03/2026</td><td>Parallel VPS builds hit OOM <code>exit 137</code> on 6 GB RAM, cache grew to 7.6 GB on PostgreSQL disk, 10/03 deploy died at 1.8 GB free → moved builds to 8-core/32 GB home PC + weekly disk-cleanup cron.</td><td>Trade-offs &amp; Frugality · Deep Dive · Delivery</td><td>Frugality · Invent and Simplify · Deliver Results <em>(Regional: scrappy ops)</em></td><td><code>LOG + CONFIG</code>: 6 GB VPS, 7.6 GB cache, 1.8 GB free, 8c/32 GB host, weekly Actions cron.</td></tr>
<tr><td><strong>S05</strong><br><code>notes.example</code><br>15/04/2026</td><td>Deploy script pushed live <code>HEAD</code> instead of deployed commit → 19 undeployed commits leaked to GitHub → pinned exact commit SHA at script start.</td><td>Failure &amp; Accountability · Ownership</td><td>Earn Trust · Ownership · Insist on the Highest Standards</td><td><code>GIT</code>: 19 undeployed commits in push history; pinned SHA script.</td></tr>
<tr><td><strong>S06</strong><br><code>notes.example</code><br>11–12/03/2026</td><td>Concurrent desktop releases caused 11 version bumps in 4.5 h, unpublished versions, and duplicate builds; found Actions <code>concurrency:</code> queues rather than blocks → single release script + workflow anti-overwrite guard.</td><td>Deep Dive · Invention &amp; Ambiguity</td><td>Dive Deep · Insist on the Highest Standards · Invent and Simplify</td><td><code>GIT + CONFIG</code>: 11 bumps / 4.5 h; 2 guards in script &amp; workflow.</td></tr>
<tr><td><strong>S07</strong><br><code>notes.example</code><br>02/05/2026</td><td>Local dev/test used real Cloudflare R2 keys (64 test files cleaned from prod bucket) and sent real report emails (dozens of bounces to fake addresses) → automatic storage + email sandbox outside prod.</td><td>Failure &amp; Accountability · Trade-offs</td><td>Earn Trust · Success and Scale Bring Broad Responsibility</td><td><code>LOG + CONFIG</code>: 64 files cleaned; mandatory test sandbox toggle.</td></tr>
<tr><td><strong>S08</strong><br><code>TaskHub</code><br>AI Agent member</td><td>Modeled AI agents as leased team members using time-limited <code>lease</code> + <code>heartbeat</code> and a 60-second sweeper that flags expired tasks <code>Blocked</code> and alerts the owner.</td><td>Invention &amp; Ambiguity · Delivery</td><td>Think Big · Invent and Simplify · Ownership <em>(Google: ambiguity)</em></td><td><code>CONFIG</code>: lease/heartbeat schema + 60-second sweeper loop.</td></tr>
<tr><td><strong>S09</strong><br><code>notes.example</code><br>LLM Gateway</td><td>Unified OpenAI-compatible gateway (+ Anthropic route for images), env <code>task → model</code> table, 3-provider fallback (10-min breaker / 30-sec probe on 401/403), default token cap, 2-tier daily spend caps, background AI OFF by default, request-based anti-spam.</td><td>Trade-offs &amp; Frugality · Invention</td><td>Frugality · Invent and Simplify · Deliver Results</td><td><code>CONFIG</code>: 3-provider chain, 10m/30s breaker, soft/hard caps.</td></tr>
<tr><td><strong>S10</strong><br><code>notes.example</code><br>Empirical LLM Audit</td><td>Measured sample gateway behavior: agent tool loops cost multiples of single-turn pricing (hidden wrapper + <code>reasoning_tokens</code>); removed model ignoring <code>max_tokens</code>; caught fake 1-ms streaming; proved stream error came from overlapping load; bypassed ~100–125 s Cloudflare 524 via stream/async; extracted PDF text backend-side.</td><td>Deep Dive · Trade-offs &amp; Frugality</td><td>Learn and Be Curious · Are Right, A Lot · Dive Deep <em>(MS: growth mindset)</em></td><td><code>LOG</code>: 1-ms chunk burst log, HTTP 524 ~100–125 s limit, load vs. quiet test runs.</td></tr>
<tr><td><strong>S11</strong><br><code>LabFlow</code><br>Group conflict</td><td>Constructive disagreement in student team over keeping overlap-booking validation vs. cutting checks to hit a deadline; brought concrete test cases and agreed on trimmed scope.</td><td>Collaboration &amp; Conflict · Ambiguity</td><td>Have Backbone; Disagree and Commit · Earn Trust <em>(Google: Googleyness)</em></td><td><code>TEAM_PLACEHOLDER</code>: <code>[fill in real ticket/test count from LabFlow]</code>.</td></tr>
<tr><td><strong>S12</strong><br><code>LabFlow</code><br>Team support</td><td>Unblocked teammates on Node/Docker/PostgreSQL setup and shifted tense bug threads into blameless shared checklists and constructive PR reviews.</td><td>Collaboration &amp; Conflict · Ownership</td><td>Hire and Develop the Best · Strive to be Earth's Best Employer</td><td><code>TEAM_PLACEHOLDER</code>: <code>[fill in real PR count &amp; retro action from LabFlow]</code>.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Counting 12 near-identical solo debugging stories as a "12-story bank."</strong> If 10 of your 12 stories are "I saw a bug alone and fixed it alone," your bank collapses the moment an interviewer probes conflict, mentoring, or ambiguous product trade-offs. Every one of the six cross-company themes needs <strong>backup depth ≥ 2</strong> (at least two independent stories ready), so a "give me another example" probe never catches you empty-handed.</p></div>

<p><strong>Run it step by step (Demo 1 — Node.js):</strong> Run the matrix auditor below on your machine with <code>node chay/pvbt-7-4-kho-chuyen/01-story-bank-matrix-auditor.mjs</code>. It verifies 12/12 story indexing, checks whether every cross-company theme reaches backup depth ≥ 2, checks 16/16 Amazon LP coverage, lists every placeholder still needing real numbers (<code>S11</code>, <code>S12</code>), and runs a receipt scanner that catches unverified hype claims like "300% faster for thousands of users":</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-7-4-kho-chuyen/01-story-bank-matrix-auditor.mjs</span>
<span class="tok-comment">// Audits a 12-story behavioral bank across 6 cross-company themes, 16 Amazon LPs,</span>
<span class="tok-comment">// verifiable metric receipts, placeholder flags, and unverified-claim red flags.</span>

import assert from 'node:assert/strict';

const THEMES = [
  'Ownership &amp; Delivery',
  'Deep Dive &amp; Debugging',
  'Failure &amp; Accountability',
  'Trade-offs &amp; Frugality',
  'Invention &amp; Ambiguity',
  'Collaboration &amp; Conflict',
];

const ALL_16_LPS = [
  'Customer Obsession', 'Ownership', 'Invent and Simplify', 'Are Right, A Lot',
  'Learn and Be Curious', 'Hire and Develop the Best', 'Insist on the Highest Standards',
  'Think Big', 'Bias for Action', 'Frugality', 'Earn Trust', 'Dive Deep',
  'Have Backbone; Disagree and Commit', 'Deliver Results',
  "Strive to be Earth's Best Employer", 'Success and Scale Bring Broad Responsibility',
];

<span class="tok-comment">// 12 sample stories S01..S12 (S01..S10 from notes.example &amp; TaskHub; S11..S12 LabFlow placeholders)</span>
const STORY_BANK_12 = [
  { id: 'S01', source: 'notes.example (10/03/2026)',
    themes: ['Failure &amp; Accountability', 'Deep Dive &amp; Debugging'],
    lps: ['Ownership', 'Dive Deep', 'Customer Obsession'],
    metrics: [{ value: '7 min 502 outage', receipt: 'LOG', verified: true }], placeholder: false },
  <span class="tok-comment">// ... S02..S10 follow the exact matrix above ...</span>
  { id: 'S11', source: 'LabFlow (Group design conflict)',
    themes: ['Collaboration &amp; Conflict', 'Invention &amp; Ambiguity'],
    lps: ['Have Backbone; Disagree and Commit', 'Earn Trust'],
    metrics: [{ value: '[fill in real ticket/test count from LabFlow]', receipt: 'TEAM_PLACEHOLDER', verified: false }],
    placeholder: true },
  { id: 'S12', source: 'LabFlow (Teammate unblocking &amp; PR review)',
    themes: ['Collaboration &amp; Conflict', 'Ownership &amp; Delivery'],
    lps: ['Hire and Develop the Best', "Strive to be Earth's Best Employer"],
    metrics: [{ value: '[fill in real PR count and retro action from LabFlow]', receipt: 'TEAM_PLACEHOLDER', verified: false }],
    placeholder: true },
];

const RED_FLAG_PATTERNS = [
  { name: 'UNVERIFIED_PERCENT', regex: /(?:^|&#92;s)(99&#92;.9%|100%|200%|300%|10x faster)(?=&#92;s|[.,;!?]|$)/i },
  { name: 'VAGUE_SCALE_CLAIM', regex: /&#92;b(thousands of users|millions of requests|massive scale)&#92;b/i },
  { name: 'NO_RECEIPT_GUESS', regex: /&#92;b(probably around|roughly maybe|I think it saved)&#92;b/i },
];

function scanMetricClaim(claimText, hasReceipt) {
  const flags = [];
  for (const rule of RED_FLAG_PATTERNS) {
    if (rule.regex.test(claimText) &amp;&amp; !hasReceipt) flags.push(rule.name);
  }
  if (!hasReceipt &amp;&amp; !/&#92;[fill in/i.test(claimText)) flags.push('MISSING_ARTIFACT_RECEIPT');
  return { ok: flags.length === 0, flags };
}</code></pre>
<div class="out">Unit tests: OK 6/6
=== 12-STORY BANK MATRIX AUDIT ===
Total stories: 12 | Verified receipt stories: 10/12 | Placeholder to fill: S11, S12
Amazon LPs covered: 16/16 | Thin themes (depth &lt; 2): 0

-- Theme Backup Depth (target &gt;= 2 stories/theme for follow-up re-asks) --
  Ownership &amp; Delivery       | depth=6 | S02, S03, S04, S05, S08, S12
  Deep Dive &amp; Debugging      | depth=4 | S01, S04, S06, S10
  Failure &amp; Accountability   | depth=4 | S01, S02, S05, S07
  Trade-offs &amp; Frugality     | depth=5 | S03, S04, S07, S09, S10
  Invention &amp; Ambiguity      | depth=4 | S06, S08, S09, S11
  Collaboration &amp; Conflict   | depth=2 | S11, S12

-- LPs currently backed by 1 story (candidates for secondary angle practice) --
  Are Right, A Lot | Learn and Be Curious | Hire and Develop the Best | Think Big | Bias for Action | Have Backbone; Disagree and Commit | Strive to be Earth's Best Employer | Success and Scale Bring Broad Responsibility

-- Metric Claim Receipt Scanner --
  Bad claim  -&gt; ok=false | flags=UNVERIFIED_PERCENT, VAGUE_SCALE_CLAIM, MISSING_ARTIFACT_RECEIPT
  Good claim -&gt; ok=true | flags=NONE</div>

<p>Read the output like an engineer inspecting a dashboard. Coverage is already <code>16/16</code> on Amazon LPs and <code>0</code> thin themes, yet the auditor immediately spots two real gaps you must fix before real interviews: (1) <code>S11</code> and <code>S12</code> still carry placeholder receipts until you pull real commits/PRs from your own <code>LabFlow</code> repo, and (2) <code>Collaboration &amp; Conflict</code> sits right on the floor at <code>depth=2</code> — meaning your very first cross-team story during OJT at an outsourcing firm should go straight into that column.</p>

<h3>2. Verifiable metrics: the "show me the receipt" rule and 1-page Cue Cards</h3>
<p><strong>Everyday analogy:</strong> Submitting metrics in a big-tech behavioral round is like submitting a business-trip expense claim to finance. Writing <em>"I spent roughly a few million VND"</em> gets rejected on the spot. Attaching a dated receipt showing exact line items gets approved in ten seconds. Interviewers do not expect giant enterprise numbers from a student or new grad — they expect <strong>honest numbers with a traceable source</strong>.</p>
<p>Sort every number in your 12-story bank onto a <strong>three-tier verifiable metric ladder</strong> — and delete every Tier 0 guess on sight:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Tier 1 · Hard Artifact</span><span class="lz-t">Logs, Git, or Config</span><span class="lz-d">Exact figures verifiable in a commit, log, or config: <code>7 min</code> 502, <code>7.6 GB</code> cache, <code>1.8 GB</code> free disk, <code>19</code> commits, <code>64</code> R2 files, <code>60 s</code> sweeper, <code>100–125 s</code> HTTP 524.</span></div>
<div class="lz-step"><span class="lz-k">Tier 2 · Structural Delta</span><span class="lz-t">Before → After Guard</span><span class="lz-d">Observable change in system behavior: from racing push-deploys to 1 ordered manual script; from background AI auto-running to OFF by default with 2-tier daily spend caps.</span></div>
<div class="lz-step"><span class="lz-k">Tier 3 · Honest Scope</span><span class="lz-t">Bounded Student Scale</span><span class="lz-d">When telemetry was not captured, state true scope plainly ("a four-person student team on LabFlow") or mark <code>[fill in from git log]</code> until verified.</span></div>
<div class="lz-step"><span class="lz-k">Tier 0 · Banned</span><span class="lz-t">Unverified Hype</span><span class="lz-d">"Improved speed 300%", "99.99% uptime", or "thousands of users" with zero measurement. One follow-up ("how did you calculate 300%?") destroys trust instantly.</span></div>
</div>

<div class="note-ct"><strong>You already have stronger receipts than you think:</strong> Notice that <code>notes.example</code> and <code>TaskHub</code> do <em>not</em> need inflated user numbers to impress a big-tech bar raiser. Operational telemetry — <code>6 GB</code> VPS vs. <code>8-core / 32 GB</code> home build host, <code>7.6 GB</code> Docker cache, <code>11</code> version bumps in <code>4.5</code> hours, <code>64</code> orphaned R2 test files, <code>10-min</code> circuit breaker / <code>30-sec</code> probe, <code>1-ms</code> fake stream burst, and a <code>60-sec</code> agent lease sweeper — are 100% factual, concrete, and immune to cross-examination.</div>

<p>When you need real receipts for your own <code>LabFlow</code> stories (<code>S11</code>, <code>S12</code>) or future OJT stories, never guess from memory. Run these safe local inspection commands inside your own project repository to harvest verifiable numbers (these commands are for you to run on your own local project repo — not executed here because the authoring sandbox holds only this course workspace):</p>

<pre><code class="language-bash"><span class="tok-comment"># Run inside YOUR OWN project repository (e.g., LabFlow) to harvest verifiable receipts</span>
<span class="tok-comment"># 1. Count your real commits and date span on a module</span>
git log --author="YourName" --oneline -- src/booking/ | wc -l

<span class="tok-comment"># 2. Inspect exact dates &amp; diff sizes of bug fixes or refactors you owned</span>
git log --author="YourName" --stat --grep="fix" -n 10

<span class="tok-comment"># 3. List merged pull requests / commit subjects for review &amp; collaboration stories</span>
git log --merges --oneline -n 20

<span class="tok-comment"># 4. On a Linux VPS you own, check real disk &amp; Docker build-cache receipts</span>
df -h / &amp;&amp; docker system df</code></pre>

<p><strong>Never memorize 400-word essays — build a 1-page Cue Card per story.</strong> Essay memorization breaks the moment an interviewer interrupts you at second 40. Instead, each of your 12 stories lives on a compact, scannable <strong>Cue Card</strong> with six fixed slots: Header, 3-line STAR Spine, Verifiable Receipts, Rejected Alternative, Honest Failure/Trade-off, and Scale-10× Answer. Here is a complete sample Cue Card for <strong><code>S08</code> (TaskHub AI Agent Lease &amp; Heartbeat)</strong> — ready to glance at 10 minutes before an interview (for technical context on TaskHub agents, see <a href="/courses/huong-dan-ct-work/learn?lessonSlug=ctw-11-ai-agent-tich-hop">CT Work 11 — AI Agents</a>):</p>

<pre><code class="language-text">========================================================================
STORY CUE CARD · S08 · TASKHUB AI AGENT LEASE &amp; 60-SECOND SWEEPER
========================================================================
THEMES      : Invention &amp; Ambiguity | Ownership &amp; Delivery
AMAZON LPs  : Think Big (primary) | Invent and Simplify | Ownership
TARGET TIME : 1m 50s cold tell (~240 words)

[S] Situation (2 lines)
- Inside notes.example, TaskHub is a Jira-like project tracker where we
  wanted AI agents to work as real project members, not just a chat box.
- Unlike humans, an agent process can crash or hang silently mid-ticket.

[T] Task (1 line)
- Design a simple mechanism so AI agents can claim tickets safely without
  leaving tasks stuck "In Progress" forever when an agent dies.

[A] Action (4 anchor bullets — "I" verbs only)
- Modeled task ownership as a time-limited LEASE rather than a permanent
  assignment; active agents must send periodic HEARTBEAT updates.
- Built a lightweight SWEEPER running every 60 seconds to detect expired
  leases automatically.
- On expiry, the sweeper transitions the ticket to Blocked and alerts the
  human owner instead of silently retrying or losing state.
- Kept human and AI tickets on the same board workflow so progress and
  blockers stay visible in one place.

[R] Result + Verifiable Receipts
- RECEIPT (CONFIG): Time-limited lease + heartbeat + 60-second sweeper
  flagging expired work Blocked and alerting the human owner.
- STRUCTURAL DELTA: Silent stuck-agent hangs became bounded, visible
  escalations within ~1 minute instead of unnoticed stalled tickets.

[P] Pre-Loaded Prober Defense (Levels 2–5)
- Rejected option : Polling agent logs manually or adding a heavy distributed
                    workflow orchestrator (overkill for a single 6 GB VPS).
- Honest limit    : A 60-second sweeper is not instant; if an agent dies
                    while writing partial side effects, task actions still
                    need idempotency checks.
- At 10x scale    : Add fencing tokens (monotonic lease version) so a slow
                    zombie agent waking up late cannot overwrite a newer
                    worker's state.
========================================================================</code></pre>

<h3>3. Simple math: measuring readiness and why 6 stories stall while 12 hold</h3>
<p>Before trusting "12 stories" as a rule of thumb, let us verify it with two transparent calculations — first by hand on a tiny example, then in NumPy on the full bank.</p>
<p><strong>(a) Everyday intuition:</strong> Each story in your bank gets three 0-to-4 scores: <strong>receipt quality</strong> (<code>v<sub>i</sub></code> — does every number have a log/Git/config proof?), <strong>probe preparation</strong> (<code>p<sub>i</sub></code> — have you pre-loaded rejected alternatives, risks, and scale-10× answers?), and <strong>timed rehearsal</strong> (<code>r<sub>i</sub></code> — have you spoken it cleanly under 2 minutes with a tough prober?). Because fabricated or unverified numbers cause the fastest rejection, we weight receipts highest (<code>0.4</code>), followed by probe prep (<code>0.3</code>) and rehearsal (<code>0.3</code>). Across <code>N</code> stories, the bank's <strong>Weighted Readiness Score</strong> is:</p>
<p><code>R = (1 / N) · Σ (0.4 · v<sub>i</sub> + 0.3 · p<sub>i</sub> + 0.3 · r<sub>i</sub>)</code></p>
<p>Here <code>N</code> is the number of stories in the bank, <code>i = 1 … N</code> indexes each story, <code>v<sub>i</sub>, p<sub>i</sub>, r<sub>i</sub> ∈ [0, 4]</code>, and the weights sum to <code>0.4 + 0.3 + 0.3 = 1.0</code> so <code>R</code> stays cleanly on a <code>0.0000</code> to <code>4.0000</code> scale. (Note: these weights are a <strong>synthetic self-audit model</strong> for your practice tracker — not an official formula of any company.)</p>
<p><strong>(b) Hand calculation on 4 stories (<code>N = 4</code>):</strong></p>
<ul>
<li><code>S04</code> (<code>v=4, p=4, r=3</code>): <code>0.4 × 4 + 0.3 × 4 + 0.3 × 3 = 1.6 + 1.2 + 0.9 = 3.70</code></li>
<li><code>S08</code> (<code>v=4, p=3, r=3</code>): <code>0.4 × 4 + 0.3 × 3 + 0.3 × 3 = 1.6 + 0.9 + 0.9 = 3.40</code></li>
<li><code>S09</code> (<code>v=4, p=2, r=2</code>): <code>0.4 × 4 + 0.3 × 2 + 0.3 × 2 = 1.6 + 0.6 + 0.6 = 2.80</code></li>
<li><code>S11</code> (placeholder metric: <code>v=1, p=2, r=1</code>): <code>0.4 × 1 + 0.3 × 2 + 0.3 × 1 = 0.4 + 0.6 + 0.3 = 1.30</code></li>
<li>Mean readiness: <code>R = (3.70 + 3.40 + 2.80 + 1.30) / 4 = 11.20 / 4 = 2.8000 / 4.0000</code>.</li>
</ul>
<p><strong>(c) Run it step by step (Demo 2 — Python + NumPy):</strong> Now run <code>.venv/bin/python chay/pvbt-7-4-kho-chuyen/02-bank-readiness-and-exhaustion.py</code> (or <code>python3</code> on your machine with NumPy installed). Part A reproduces our exact hand calculation (<code>2.8000</code>) and measures how much your full 12-story score jumps when you replace the two <code>LabFlow</code> placeholders (<code>S11</code>, <code>S12</code>) with real receipts. Part B runs a <strong>5,000-trial synthetic Monte Carlo loop simulation</strong> (<code>seed=42</code>): each simulated multi-round loop draws <strong>8 distinct story slots</strong> (all 6 core themes once + 2 random "give me a second example" probes) with zero story reuse allowed, comparing a 6-story starter bank, a 9-story bank, and our full 12-story bank:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-7-4-kho-chuyen/02-bank-readiness-and-exhaustion.py</span>
<span class="tok-comment"># Part A: Hand-verifiable weighted readiness score R = (1/N) * sum(0.4*v + 0.3*p + 0.3*r).</span>
<span class="tok-comment"># Part B: NumPy Monte Carlo simulation (synthetic loop draws, seed=42) comparing</span>
<span class="tok-comment">#         6-story vs 9-story vs 12-story banks under 6 core themes + 2 second-example probes (8 distinct slots).</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)
WEIGHTS = np.array([0.4, 0.3, 0.3], dtype=float)  <span class="tok-comment"># [verification, probe_depth, rehearsal]</span>

def readiness_score(matrix: np.ndarray) -&gt; tuple[np.ndarray, float]:
    story_scores = matrix @ WEIGHTS
    return story_scores, float(np.mean(story_scores))

def simulate_exhaustion(bank_theme_matrix: np.ndarray, trials: int = 5000, seed: int = 42) -&gt; dict:
    rng = np.random.default_rng(seed)
    n_stories, n_themes = bank_theme_matrix.shape
    clean_loops, stalls_total = 0, 0
    margins = np.empty(trials, dtype=float)

    for t in range(trials):
        <span class="tok-comment"># 6 core themes + 2 random 'second example' probes = 8 distinct slots</span>
        extra = rng.integers(0, n_themes, size=2)
        slots = np.concatenate([np.arange(n_themes), extra])
        rng.shuffle(slots)

        used = np.zeros(n_stories, dtype=bool)
        stalls = 0
        for theme_idx in slots:
            candidates = np.where((bank_theme_matrix[:, theme_idx] == 1) &amp; (~used))[0]
            if candidates.size == 0:
                stalls += 1
            else:
                <span class="tok-comment"># Greedy min-flexibility: spend specialized stories first, save versatile ones</span>
                flexibility = bank_theme_matrix[candidates].sum(axis=1)
                chosen = candidates[int(np.argmin(flexibility))]
                used[chosen] = True
        if stalls == 0:
            clean_loops += 1
        stalls_total += stalls
        margins[t] = float(n_stories - int(used.sum()))

    return {
        "clean_rate": clean_loops / trials,
        "avg_stalls": stalls_total / trials,
        "avg_margin": float(np.mean(margins)),
    }</code></pre>
<div class="out">Unit tests: OK 6/6
=== PART A: WEIGHTED READINESS SCORE (0.4*v + 0.3*p + 0.3*r) ===
Hand-check 4 stories: [3.7 3.4 2.8 1.3] -&gt; mean R = 2.8000/4.0000
Full 12 stories (S11/S12 placeholders): mean R = 3.3250/4.0000
Full 12 stories (after filling LabFlow receipts): mean R = 3.6250/4.0000 (delta +0.3000)

=== PART B: SYNTHETIC LOOP EXHAUSTION (5,000 trials, 8 distinct slots, seed=42) ===
  Bank-6  (starter) | clean=0.0000 [........................] | avg_stalls=2.06 | spare_stories=0.06
  Bank-9  (mid)     | clean=0.4736 [###########.............] | avg_stalls=0.59 | spare_stories=1.59
  Bank-12 (full)    | clean=0.9402 [#######################.] | avg_stalls=0.06 | spare_stories=4.06
Simulation runtime (authoring machine macOS arm64, Python 3.14, 1 run): 518.50 ms</div>

<p>Look closely at those three bars (synthetic simulation on authoring machine macOS arm64, Python 3.14, NumPy 2.5.2, 1 run — your timing will vary):</p>
<ul>
<li><strong>Bank-6 (<code>0.0000</code> clean):</strong> By the pigeonhole principle, 6 stories can <em>never</em> fill 8 distinct loop slots without repeating — you stall on average <code>2.06</code> times per loop.</li>
<li><strong>Bank-9 (<code>0.4736</code> clean):</strong> Even though <code>9 &gt; 8</code>, more than half of all loops still hit a collision because theme edges do not line up evenly — one theme gets drawn twice while your remaining unused stories belong to a different theme.</li>
<li><strong>Bank-12 (<code>0.9402</code> clean, <code>4.06</code> spare stories):</strong> Completion jumps to <strong>94.02%</strong> with an average cushion of four fresh stories left in reserve. And notice why the remaining ~6% stalls happen: <code>Collaboration &amp; Conflict</code> sits at <code>depth=2</code> (<code>S11</code>, <code>S12</code>), so when both random follow-up probes land on Collaboration (needing 3 distinct collaboration stories), the bank runs dry. That single number tells you your highest-leverage next step during OJT at an outsourcing firm: record one real team-collaboration story to raise Collaboration depth from 2 to 3.</li>
</ul>

<h3>4. Rehearsing with a tough prober: the 15-minute sparring loop</h3>
<p><strong>Everyday analogy:</strong> Reading your Cue Cards silently in your bedroom is like shadowboxing in front of a mirror — every punch looks crisp because nobody punches back. Real behavioral interviews feel like <strong>martial-arts sparring</strong>: the interviewer interrupts your smooth rhythm, questions your premise, and checks whether your balance holds when you did not expect the angle. You only build that reflex by rehearsing with a tough prober.</p>
<p>Hand your sparring partner (a classmate, senior, mentor, or OJT buddy) this <strong>6-Category Follow-Up Attack Deck</strong> so they never ask polite softball questions:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Metric Receipt</div><div class="lz-nsub">"Where exactly did that number come from? What command, log, or table did you read, and what was the baseline before your change?"</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Rejected Alternative</div><div class="lz-nsub">"Why did you reject the obvious alternative (for example, upgrading the VPS or keeping a manual check)? What data convinced you?"</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Personal Ownership &amp; AI Boundary</div><div class="lz-nsub">"Strip out what your teammates or AI tools generated — which exact line, config, or decision belonged solely to you?"</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Failure Mode &amp; Trade-off</div><div class="lz-nsub">"What breaks under your new design? What risk did you consciously accept, and how would you even notice if it happened?"</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Scale 10× / Next Time</div><div class="lz-nsub">"That worked for one developer on one VPS. What breaks first with 15 engineers and 10× traffic, and what would you redesign?"</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Second-Example Pivot</div><div class="lz-nsub">"Good — now give me a completely DIFFERENT example of the same principle, preferably from a team setting."</div></div></div>
</div>

<p>Run every practice session on a strict <strong>15-minute cycle per story</strong> (two stories = one crisp 30-minute sparring session, twice a week):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Round 1 · 2 min</span><span class="lz-t">Cold Tell</span><span class="lz-d">Candidate speaks STAR with zero notes on screen; prober runs a stopwatch and notes time plus "I" vs. "we" slips.</span></div>
<div class="lz-step"><span class="lz-k">Round 2 · 6 min</span><span class="lz-t">Rapid-Fire Probe</span><span class="lz-d">Prober fires 5 sharp follow-ups from the 6-category deck, interrupting immediately if a claim lacks a receipt or trade-off.</span></div>
<div class="lz-step"><span class="lz-k">Round 3 · 4 min</span><span class="lz-t">Cue-Card Patch</span><span class="lz-d">Both review which follow-ups wobbled and add 1–2 bullet anchors directly to the story's Cue Card — never write a longer speech.</span></div>
<div class="lz-step"><span class="lz-k">Round 4 · 3 min</span><span class="lz-t">Targeted Re-Run</span><span class="lz-d">Candidate re-answers ONLY the 2 weakest follow-ups in ≤ 45 seconds each to lock in the corrected reflex.</span></div>
</div>

<p><strong>Worked Tough-Prober Sparring Transcript (Story <code>S04</code> — VPS 6 GB OOM &amp; Disk Full → Home-Machine Docker Build):</strong> Notice how short, factual, and defensible every answer stays — zero defensive rambling, exact sample numbers from <code>notes.example</code>, and honest acknowledgment of limitations:</p>

<pre><code class="language-text">PROBER (Q1 — Metric Receipt):
"You said Docker builds filled your VPS disk. How much cache was there,
and how do you know it actually caused a failure rather than just looking big?"

CANDIDATE (35s):
"Before moving builds off the VPS, parallel builds had already been killed by
the OS with OOM exit 137 on the 6 GB RAM server, and Docker build cache grew
to 7.6 GB on the same disk hosting PostgreSQL. Then on 10/03/2026 a Next.js
deploy failed mid-build with 'no space left on device' when free disk dropped
to 1.8 GB. That was the concrete receipt that build and runtime could no longer
share that single VPS."

PROBER (Q2 — Rejected Alternative):
"Why build on your personal home machine instead of just paying for a bigger
VPS or using hosted CI runners?"

CANDIDATE (30s):
"I considered resizing the VPS, which would raise recurring monthly cost purely
to absorb bursty build spikes while idle RAM stayed unused, and my home machine
already had 8 cores and 32 GB RAM sitting on my desk. Offloading builds to the
home host and letting the VPS only pull and swap images solved both OOM and
disk contention immediately at zero extra hosting spend. I also added a weekly
GitHub Actions cron job to prune leftover VPS disk usage as a second shield."

PROBER (Q3 — Failure Mode &amp; Scale 10x):
"What breaks if your home PC is unplugged during a midnight outage — and why
would this fail if a 15-engineer team joined tomorrow?"

CANDIDATE (35s):
"That is the exact trade-off I accepted as a solo operator: my home machine is
a single point of failure for building new images, though the VPS can still roll
back to existing registry tags without it. With 15 engineers, a personal host
breaks on access control, reproducibility, and availability — so at team scale
I would move image builds to dedicated CI runners with shared layer caching and
keep the same rule of never building on the production node."</code></pre>

<p><strong>Run it step by step (Demo 3 — Node.js):</strong> Run <code>node chay/pvbt-7-4-kho-chuyen/03-followup-sparring-drill.mjs</code> to print the 6-category attack deck, the 15-minute sparring timer schedule, and an automated stress-test scorecard comparing three follow-up answers (Weak/Defensive vs. Partial vs. Prober-Proof):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-7-4-kho-chuyen/03-followup-sparring-drill.mjs</span>
<span class="tok-comment">// Stress-tests follow-up responses across 5 observable behavioral criteria:</span>
<span class="tok-comment">// Metric Receipt, Rejected Alternative, Personal Ownership, Honest Boundary, Concise Pacing.</span>

function evaluateFollowUp(response) {
  const words = response.text.trim().split(/&#92;s+/).filter(Boolean).length;
  const estSeconds = Math.round((words / 130) * 60);

  const checks = {
    hasMetricReceipt: /&#92;b(6&#92;s*gb|7&#92;.6&#92;s*gb|1&#92;.8&#92;s*gb|137|8-core|31&#92;s*gb|df -h|docker system df|18&#92;/08&#92;/2026)&#92;b/i.test(response.text),
    hasRejectedAlternative: /&#92;b(instead of|considered|rejected|trade-off|upgrading the vps|github-hosted|alternative)&#92;b/i.test(response.text),
    hasPersonalOwnership: /&#92;b(I&#92;s+(measured|moved|wrote|added|configured|verified|chose|scheduled))&#92;b/.test(response.text),
    hasHonestBoundary: /&#92;b(single point of failure|home machine is offline|team of|ci runner|limitation|risk|trade-off)&#92;b/i.test(response.text),
    concisePacing: words &gt;= 35 &amp;&amp; words &lt;= 110,
  };

  const score = Object.values(checks).filter(Boolean).length;
  const verdict = score === 5 ? 'PASS_PROBER' : score &gt;= 3 ? 'NEEDS_CUE_PATCH' : 'FAIL_UNDER_PRESSURE';
  return { id: response.id, words, estSeconds, score, verdict, checks };
}</code></pre>
<div class="out">Unit tests: OK 6/6
=== 6-CATEGORY FOLLOW-UP ATTACK DECK (S04: VPS OOM &amp; DISK -&gt; HOME BUILD) ===
  [1. Metric Receipt] Where did 7.6 GB build cache and 1.8 GB free disk come from? How did you measure them?
  [2. Rejected Alternative] Why did you move builds to a home machine instead of simply upgrading the VPS RAM and disk?
  [3. Personal Ownership] What specific change did YOU implement and verify — beyond running docker prune once?
  [4. Failure &amp; Trade-off] What breaks now if your home machine is offline or your home internet drops during an urgent hotfix?
  [5. Scale 10x / Next Time] If a 15-engineer team inherited this pipeline, why would building on one personal machine fail, and what replaces it?
  [6. Second Example Pivot] Give me a DIFFERENT example where a resource or budget constraint forced you to redesign an architecture.

=== 15-MINUTE SPARRING CYCLE (RUN 2 STORIES = 30 MIN SESSION) ===
  Round 1 (00:00 - 02:00) | Candidate | 2-minute cold STAR tell with ZERO notes; partner starts stopwatch.
  Round 2 (02:00 - 08:00) | Prober    | Fire 5 rapid follow-ups from the 6-category deck; interrupt vague claims immediately.
  Round 3 (08:00 - 12:00) | Both      | Score 5 dimensions (0/1), write missing receipts or trade-offs onto the 1-page Cue Card.
  Round 4 (12:00 - 15:00) | Candidate | Re-answer ONLY the 2 weakest follow-ups cleanly in &lt;= 45 seconds each.

=== FOLLOW-UP STRESS-TEST SCORECARD ===
  RESP-A (Defensive / vague) -&gt; 0/5 (FAIL_UNDER_PRESSURE) | 30 words (~14s @ 130 wpm)
    Cue-Card Patches: Add exact verified figure &amp; tool/log source ; Name the alternative you rejected and why ; State concrete "I + action verb" ownership ; Acknowledge the real risk/limitation at larger scale ; Expand with concrete detail to 35-110 words (currently 30 words)
  RESP-B (Has facts, misses risk) -&gt; 4/5 (NEEDS_CUE_PATCH) | 51 words (~24s @ 130 wpm)
    Cue-Card Patches: Acknowledge the real risk/limitation at larger scale
  RESP-C (Full prober-proof) -&gt; 5/5 (PASS_PROBER) | 92 words (~42s @ 130 wpm)
    Cue-Card Patches: NONE — ready for live loop</div>

<p><strong>Honest solo sparring when no partner is free:</strong> If you do not have a classmate or mentor available tonight, record your 2-minute answer on your phone (see <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">Lesson 8.3</a> and <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-2-bo-do-nghe">Level Up Yourself 0.2</a>), and use an AI assistant <em>strictly during practice beforehand — never during a live interview</em> — with a critical prober prompt (no secrets/IPs/client names pasted):</p>

<pre><code class="language-text">Act as a strict big-tech behavioral interviewer (SDE/SRE new-grad bar).
I will paste ONE sanitized story cue card (no secrets, no real client names).
Do NOT praise me and do NOT rewrite my story for me.
Ask me ONE sharp follow-up question at a time from: Metric Receipt,
Rejected Alternative, Personal Ownership, Failure/Trade-off, or Scale 10x.
Wait for my reply, then critique ONLY gaps in evidence, ownership, or clarity
in 3 bullet points before asking the next follow-up.</code></pre>

<h3>5. What if…, the integrity &amp; confidentiality trap, and a real public benchmark</h3>
<ul>
<li><strong>What if you are a third-year student and genuinely do not have 12 stories yet?</strong> Do not pad the bank with invented incidents. Build an <strong>8-story core</strong> first from your real personal systems and course projects, and leave <strong>4 open slots</strong> tagged by your thinnest themes (for example, Collaboration &amp; Conflict, Cross-Team Ambiguity). During your internship, open a private engineering log every Friday and promote real tickets, code-review disagreements, and bug fixes into those 4 slots while details and timestamps are fresh.</li>
<li><strong>What if a tough prober asks for a metric you truly never measured?</strong> Never invent a number on the fly — one more question will expose the guess and cost you the entire loop. Answer calmly: <em>"I did not log the exact latency delta at the time, so I do not want to guess a percentage. What I did verify in logs was the 7.6 GB cache size and the 1.8 GB free-disk failure; if I ran that migration again, I would log build duration and deploy time before and after."</em> That answer scores high on honesty and operational maturity.</li>
<li><strong>What if your sparring partner is too polite and says "sounds good"?</strong> Give them a hard quota: they <em>must</em> interrupt you at least once during Round 2 and mark at least two missing Cue-Card patches in Round 3. Polite mock interviews waste your time; strict ones save your real loop.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Memorizing word-for-word scripts OR leaking secrets while practicing.</strong> Two mistakes sabotage strong candidates right before the loop: (1) reciting a memorized 400-word speech that sounds robotic and falls apart when interrupted mid-sentence (use 1-page bullet Cue Cards instead), and (2) pasting real server IPs, API keys, internal provider names, or NDA client details from an internship into shared Google Docs or public AI chats. Always sanitize your story bank — see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Agile Teamwork 10.1 (NDA &amp; what you may share)</a>.</p></div>

<p><strong>Bad-actor / integrity angle — ghost stories and live AI cheating:</strong> Some candidates buy pre-written "Big Tech LP story packs" online or try to hide a real-time AI assistant on a second screen during remote behavioral rounds. Both strategies fail badly under tough probing. First, follow-ups test second-order details that are never in a generic script — exact error signatures, why Option B lost to Option C, what broke a week later — and staring off-screen while waiting for generated text produces unnatural pauses that trained interviewers recognize immediately. Second, companies treat live interview cheating or fabricated work history as a serious integrity violation that leads to rejection and can block future applications. Use AI honestly <em>before</em> the interview to critique your real stories; walk into the real room with your own lived memory and sanitized receipts.</p>
<p><strong>Real public benchmark — GitLab.com database outage (31/01/2017):</strong> If you want to see what verifiable, spin-free technical storytelling looks like at real-world scale, read GitLab's official postmortem published on 10/02/2017 on <code>about.gitlab.com</code>. After abuse traffic triggered replication lag and an engineer accidentally ran <code>rm -rf</code> on the primary database directory, GitLab documented the exact timeline, candidly reported that five backup/recovery mechanisms had failed or lagged, stated plainly that recovery came from a 6-hour-old LVM snapshot, and listed concrete engineering guardrails rather than blaming an individual. Treat that level of factual transparency as the gold standard when auditing every metric in your own 12-story bank.</p>

<h3>6. How companies actually evaluate this</h3>
<p>Across major tech companies (as outlined on Amazon's <em>Interviewing at Amazon</em> page, Google's <em>How we hire</em> page, and Microsoft's <em>Hiring tips</em>), behavioral rounds are structured evidence-gathering sessions rather than casual chats:</p>
<ul>
<li><strong>Written debrief packet right after the call:</strong> Each interviewer writes down verbatim facts — your actions, your exact metrics, how you handled follow-ups, and any gaps — before hearing what other interviewers thought.</li>
<li><strong>Cross-loop deduplication and consistency checks:</strong> During the debrief or hiring committee review, interviewers compare notes across rounds. Repeating the same story twice shrinks your evidence pool; contradicting your own numbers between an early round and a later round raises an immediate trust flag.</li>
<li><strong>Follow-ups separate signal from polish:</strong> Almost any candidate can deliver a rehearsed 90-second opening. Interviewers calibrate your level (intern vs. new grad vs. mid-level) primarily on <em>Levels 2–5 of follow-up probing</em> — whether your receipts hold up, whether you weighed real trade-offs, and whether you speak calmly and accurately about what went wrong.</li>
</ul>

<h3>7. What interviewers will ask</h3>
<ol>
<li><strong>[Intern / OJT] "Tell me about a time a tight hardware or budget constraint forced you to find a simpler engineering solution."</strong><br>
<em>Short sample answer (S04):</em> "On my personal platform <code>notes.example</code>, parallel Docker builds on a 6 GB VPS triggered OOM <code>exit 137</code> kills, build cache reached 7.6 GB on the PostgreSQL disk, and an 10/03/2026 deploy failed at 1.8 GB free disk. Instead of paying to resize the VPS solely for builds, I moved image builds to my 8-core/32 GB home machine, kept the VPS to pull-and-swap only, and added a weekly GitHub Actions disk-cleanup cron."<br>
<em>Likely "Why?" follow-up:</em> "Why accept the risk of your home machine being offline instead of moving builds to hosted CI right away?"<br>
<em>Common mistake:</em> Saying "I just bought a bigger server" or failing to acknowledge the single-point-of-failure trade-off at team scale.</li>

<li><strong>[New Grad / SDE I · 0–1 yr] "Tell me about a time your initial diagnosis of a technical problem turned out to be wrong."</strong><br>
<em>Short sample answer (S10):</em> "While testing LLM providers on <code>notes.example</code>'s gateway, I saw <code>Upstream stream ended without a terminal response event</code> and nearly logged the model as broken. Before swapping providers, I checked what else was running and discovered an overlapping benchmark was saturating load; re-running during quiet traffic succeeded cleanly. Since then, I check concurrent load before blaming an upstream dependency."<br>
<em>Likely "Why?" follow-up:</em> "Why did you suspect overlapping load instead of retrying once and moving on?"<br>
<em>Common mistake:</em> Picking a trivial typo bug instead of a real flawed assumption that changed how you debug.</li>

<li><strong>[Backend / DevOps / AI Engineer · 1–2 yrs] "Tell me about a safeguard or mechanism you designed to catch silent failures."</strong><br>
<em>Short sample answer (S08):</em> "In <code>TaskHub</code>, AI agents act as project members claiming tickets, which meant a crashed agent could leave work stuck silently. I designed a time-limited <code>lease</code> and <code>heartbeat</code> model paired with a 60-second sweeper that marks expired leases <code>Blocked</code> and alerts the human owner, bounding silent stalls to roughly one minute."<br>
<em>Likely "Why?" follow-up:</em> "Why 60 seconds — and what happens if a slow agent wakes up after its lease expired and tries to write back?"<br>
<em>Common mistake:</em> Describing only the happy path and freezing when asked about partial writes or zombie workers.</li>

<li><strong>[Mid-Level / SDE II · 3+ yrs] "Give me a DIFFERENT example — not your deploy-race story — where a developer mistake created external risk, and how you fixed the system permanently."</strong><br>
<em>Short sample answer (S07):</em> "On 02/05/2026, running local dev/test against real Cloudflare R2 keys left 64 test files on the production bucket that I had to clean manually, and an automated run sent real report emails causing dozens of bounces to fake addresses. Beyond cleaning the bucket, I built an automatic storage and email sandbox whenever the environment is non-production — mandatory and auto-enabled in tests — so local mistakes cannot leak outward again."<br>
<em>Likely "Why?" follow-up:</em> "Why not just rely on a checklist reminding developers to swap <code>.env</code> keys before testing?"<br>
<em>Common mistake:</em> Re-telling an earlier story because the bank ran dry, or promising "I will double-check <code>.env</code> next time" instead of enforcing a code-level sandbox.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all three audit scripts locally from the workspace root: <code>node chay/pvbt-7-4-kho-chuyen/01-story-bank-matrix-auditor.mjs</code>, <code>.venv/bin/python chay/pvbt-7-4-kho-chuyen/02-bank-readiness-and-exhaustion.py</code> (or <code>python3</code> with NumPy), and <code>node chay/pvbt-7-4-kho-chuyen/03-followup-sparring-drill.mjs</code>. Confirm every script prints <code>Unit tests: OK 6/6</code>.</li>
<li>Open your own project repository (such as <code>LabFlow</code> or another team repo) and run the Git inspection commands from Section 2 to replace the two <code>[fill in …]</code> placeholders in <code>S11</code> and <code>S12</code> with real, receipt-backed numbers (or explicitly note what you will record during OJT).</li>
<li>Copy the <code>S08</code> Cue-Card template and write one complete 1-page Cue Card for a second story of your choice (for example, <code>S09</code> or <code>S10</code>), including at least one Tier 1 receipt, one rejected alternative, and one honest 10× scale limit.</li>
<li>Run one timed 15-minute sparring round (with a classmate, mentor, or solo via voice recording + the 6-category attack deck) on <code>S04</code> or your new Cue Card, then patch at least two bullets onto the card based on where you hesitated.</li>
</ol>
<p><strong>Done when:</strong> All three scripts pass <code>OK 6/6</code>, your personal 12-story matrix has zero Tier 0 unverified percentages, every theme shows backup depth ≥ 2 (or an explicit OJT fill plan), and you have completed one recorded 15-minute sparring cycle with at least two Cue-Card patches.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Story bank (12-story matrix)</span><span class="v">A structured inventory of 12 verified real stories mapped across company principles, themes, and metric receipts.</span></div>
<div class="kv"><span class="k">Backup depth (d<sub>j</sub>)</span><span class="v">The number of independent stories covering a theme; depth ≥ 2 protects you from "give me a second example" probes.</span></div>
<div class="kv"><span class="k">Verifiable receipt</span><span class="v">A concrete log, Git commit, config, or postmortem artifact proving a metric is real rather than invented.</span></div>
<div class="kv"><span class="k">Cue card</span><span class="v">A 1-page bulleted anchor sheet (STAR spine, receipts, trade-offs, 10× limit) replacing fragile memorized essays.</span></div>
<div class="kv"><span class="k">Follow-up sparring</span><span class="v">Timed practice where a tough prober interrupts and fires unexpected follow-ups from a 6-category attack deck.</span></div>
<div class="kv"><span class="k">Story exhaustion</span><span class="v">Running out of unused stories for a theme mid-loop, forcing awkward repetition across interviewers.</span></div>
<div class="kv"><span class="k">Debrief packet</span><span class="v">Written behavioral evidence collected across independent interviewers and cross-checked after the loop.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Six starter stories work for a single local interview, yet collapse in multi-round big-tech loops; our 5,000-trial simulation shows a 12-story bank raising clean 8-slot loop completion from <code>0.0000</code> (Bank-6) and <code>0.4736</code> (Bank-9) to <code>0.9402</code>.</li>
<li>Map all 12 stories across four balanced shelves (ops/reliability, workflow invention, AI/empirical measurement, and team collaboration) so every theme has backup depth ≥ 2 — and spot thin columns like Collaboration early.</li>
<li>Enforce the "show me the receipt" ladder: Tier 1 hard logs/Git/configs, Tier 2 structural before/after guards, Tier 3 honest bounded scope — never Tier 0 fabricated percentages or user counts.</li>
<li>Replace memorized 400-word essays with scannable 1-page Cue Cards pre-loaded with receipts, rejected alternatives, failure trade-offs, and 10× scale redesigns.</li>
<li>Rehearse via 15-minute tough-prober sparring cycles (2 min cold tell → 6 min rapid-fire 6-category deck → 4 min Cue-Card patch → 3 min targeted re-run), and never leak NDA secrets or use live AI cheating in real interviews.</li>
<li>Next step: assemble and score your own complete behavioral kit in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-5-lab">Lab 7.5</a>, then pressure-test it in English in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-4-mock-behavioral">Lesson 11.4</a>.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon</span><span class="lc-sub">Official guidance on behavioral interviews, STAR responses, and preparing specific data-backed examples.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Leadership Principles</span><span class="lc-sub">Always cross-check exact current wording of all 16 Leadership Principles directly on Amazon's official page.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Official overview of structured interviews, behavioral and hypothetical questions, and independent committee review.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of database outage of January 31 (2017)</span><span class="lc-sub">Real public engineering postmortem setting the gold standard for verifiable timelines, honest failures, and concrete guardrails.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.4 · Behavioral đi sâu</span>
<h2>Dựng kho 12 câu chuyện có biên lai số liệu, và đấu tập với người hỏi xoáy</h2>
<p class="lead">Sáu câu chuyện nền là đủ cho một buổi phỏng vấn 30 phút trong nước, nhưng sẽ gãy rất nhanh ở vòng loop nhiều lượt của big tech — chẳng hạn một kịch bản nhiều vòng với tổng cộng tới tám câu hỏi hành vi kèm những lượt xoáy thêm "cho tôi một ví dụ <em>khác</em>". Trong bài này, bạn sẽ dựng trọn bảng 12 câu chuyện hoàn chỉnh lấy từ việc mẫu trên notes.example<code></code>, <code>TaskHub</code> và đồ án nhóm <code>LabFlow</code>, kiểm toán từng con số bằng biên lai để không vỡ khi bị hỏi dồn, kiểm chứng bằng NumPy vì sao 12 câu chuyện giảm mạnh nguy cơ cạn chuyện, và chạy quy trình đấu tập 15 phút với người hỏi xoáy.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2 (cấu trúc STAR)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-4-ngan-hang">IT Interview Prep 3.4 (ngân hàng 30 câu hỏi hành vi)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-1-neu-da-hoc-star">Bài 7.1 (thang đào sâu 5 tầng &amp; hiệu chỉnh phạm vi)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Bài 7.2 (16 Amazon Leadership Principles &amp; xoay góc)</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">Bài 7.3 (Googleyness, growth mindset &amp; văn hoá từng hãng)</a>: khung STAR cơ bản, tách "em" với "nhóm", lý thuyết hỏi xoáy 5 tầng, ghép nguyên tắc và đổi góc văn hoá. Bài này không lặp lại phần đó mà gom cả chương thành một công cụ dùng ngay — kho 12 câu chuyện có biên lai kiểm được và lịch đấu tập hỏi xoáy — trước khi bạn tự dựng bộ hồ sơ ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-5-lab">Lab 7.5</a> và diễn tập vòng tiếng Anh trọn vẹn ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-4-mock-behavioral">Bài 11.4</a>.</p></div>

<h3>1. Vì sao phải là 12 câu chuyện — và bảng hoàn chỉnh 12 câu chuyện × nguyên tắc</h3>
<p><strong>Liên tưởng đời thường:</strong> Mang sáu câu chuyện đi phỏng vấn một vòng trong nước giống như xách ba lô đi cuối tuần — gọn nhẹ, vừa đủ hai ngày. Bước vào vòng onsite/loop gồm nhiều người chấm độc lập của big tech (số vòng cụ thể thay đổi theo từng hãng và vị trí) giống như bước vào một đợt kiểm định kỹ thuật toàn diện: bạn cần một <strong>hộp đồ nghề 12 món có khay dán nhãn rõ ràng</strong>. Mỗi cờ-lê nằm đúng khay, có tem kiểm định (biên lai số liệu thật), có một việc chính kèm một việc dự phòng, giúp bạn rút đúng món mới trong ba giây khi giám khảo đòi "cho ví dụ thứ hai" — mà không bao giờ phải đưa lại đúng chiếc cờ-lê cũ đã dùng ở phòng trước.</p>
<p>Hiểu lý do vòng loop big tech trừng phạt kho chuyện mỏng: sau buổi phỏng vấn, các phỏng vấn viên ghép phiếu chấm trong phiên tổng hợp (<em>debrief</em>). Nếu bạn kể y hệt một vụ sự cố deploy cho cả Người 1 lẫn Người 3, hội đồng chỉ có <em>một</em> bằng chứng độc lập thay vì hai. Nặng hơn, nếu Người 2 hỏi đào sâu — <em>"Đó là việc bạn tự sửa hạ tầng một mình; cho tôi ví dụ khác khi bạn phải thuyết phục đồng đội đang bất đồng"</em> — kho chuyện mỏng sẽ đứng hình ngay tại chỗ.</p>
<p>Một kho 12 câu chuyện vững ở mức sinh viên sắp OJT → new grad nên lấy đều từ <strong>bốn kệ việc thật</strong> thay vì mười hai bản sao của cùng một kiểu sửa lỗi:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Kệ 1 · Vận hành thật &amp; độ tin cậy (S01–S07)</span><span class="lz-v">Sự cố production mẫu, đua deploy, giới hạn RAM/đĩa và các chốt chặn an toàn trên <code>notes.example</code> — chứng minh tinh thần làm chủ, gỡ lỗi tới gốc, tiết kiệm tài nguyên và nhận trách nhiệm khi có hỏng thật.</span></div>
<div class="lz-layer"><span class="lz-k">Kệ 2 · Thiết kế cơ chế sản phẩm (S08)</span><span class="lz-v">Thiết kế agent AI thành thành viên thuê việc bằng <code>lease</code> + <code>heartbeat</code> trong <code>TaskHub</code> — chứng minh khả năng sáng tạo đơn giản hoá và xử lý đề bài mơ hồ.</span></div>
<div class="lz-layer"><span class="lz-k">Kệ 3 · Cổng AI &amp; đo kiểm thực nghiệm (S09–S10)</span><span class="lz-v">Cổng LLM thống nhất nhiều nhà cung cấp, trần chi phí hai mức và các phép đo về token ẩn, stream giả, tải chồng trên <code>notes.example</code> — chứng minh ham học hỏi, quyết định dựa trên dữ liệu và kỷ luật chi phí.</span></div>
<div class="lz-layer"><span class="lz-k">Kệ 4 · Làm việc nhóm &amp; xung đột (S11–S12)</span><span class="lz-v">Bất đồng thiết kế có dữ liệu, review PR và gỡ vướng môi trường cho bạn cùng nhóm trong đồ án <code>LabFlow</code> — chứng minh phản biện lịch sự, thấu cảm và nâng đội (luôn đặt ô <code>[điền số thật]</code> lấy từ Git/TaskHub của chính bạn).</span></div>
</div>

<p>Dưới đây là <strong>Bảng 12 câu chuyện × Chủ đề &amp; Nguyên tắc</strong> hoàn chỉnh. Mọi chi tiết từ <code>S01</code>–<code>S10</code> đều là dữ kiện mẫu của notes.example và TaskHub; <code>S11</code>–<code>S12</code> gắn nhãn <code>[điền số thật của bạn]</code> để bạn tự điền số kiểm được từ đồ án nhóm:</p>

<table>
<thead>
<tr><th>Mã &amp; Nguồn</th><th>Sự việc thật &amp; cơ chế phòng lâu dài</th><th>Chủ đề liên hãng</th><th>Amazon LP &amp; góc văn hoá hãng khác</th><th>Biên lai kiểm được</th></tr>
</thead>
<tbody>
<tr><td><strong>S01</strong><br><code>notes.example</code><br>10/03/2026</td><td>Dựng ảnh backend nhầm Dockerfile (Alpine/musl vs Prisma glibc) → API 502 khoảng 7 phút → thêm chốt kiểm libc trước khi đẩy.</td><td>Thất bại &amp; Trách nhiệm · Đào sâu</td><td>Ownership · Dive Deep · Customer Obsession <em>(Google: nhận lỗi minh bạch)</em></td><td><code>LOG</code>: 502 ~7 phút; log container/deploy.</td></tr>
<tr><td><strong>S02</strong><br><code>notes.example</code><br>23/01 &amp; 26/01/2026</td><td>Hai quy trình deploy khi push <code>main</code> đua nhau → feed lỗi 500 (schema đi sau ảnh) &amp; <code>Exited (137)</code> + container mồ côi → bỏ deploy-khi-push sang 1 script tay cố định thứ tự.</td><td>Làm chủ &amp; Giao hàng · Thất bại</td><td>Bias for Action · Deliver Results · Ownership <em>(MS: thực dụng)</em></td><td><code>LOG</code>: 2 lần đua deploy → 0 sau script cố định.</td></tr>
<tr><td><strong>S03</strong><br><code>notes.example</code><br>22/01/2026</td><td>Production chạy bản build cũ dựng dở thiếu route <code>/api/v1/tags</code> (404) → thêm cửa kiểm sau deploy (smoke-test) gọi GET cốt lõi, 404 là coi deploy hỏng.</td><td>Làm chủ &amp; Giao hàng · Đánh đổi</td><td>Customer Obsession · Insist on the Highest Standards</td><td><code>CONFIG</code>: bước smoke-test chặn 404 trong quy trình deploy.</td></tr>
<tr><td><strong>S04</strong><br><code>notes.example</code><br>Hạ tầng &amp; 10/03/2026</td><td>Build song song trên VPS 6 GB RAM bị OOM <code>exit 137</code>, cache build phình 7,6 GB trên đĩa PostgreSQL, lần deploy 10/03 chết vì đĩa tụt còn 1,8 GB → chuyển build sang máy nhà (8 nhân / 32 GB) + cron GitHub Actions dọn đĩa hằng tuần.</td><td>Đánh đổi &amp; Tiết kiệm · Đào sâu · Giao hàng</td><td>Frugality · Invent and Simplify · Deliver Results <em>(Khu vực: vận hành gọn)</em></td><td><code>LOG + CONFIG</code>: VPS 6 GB, cache 7,6 GB, đĩa 1,8 GB, máy nhà 8c/32 GB, cron tuần.</td></tr>
<tr><td><strong>S05</strong><br><code>notes.example</code><br>15/04/2026</td><td>Script deploy đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy → 19 commit chưa deploy lọt lên GitHub → chốt cứng SHA ngay đầu script.</td><td>Thất bại &amp; Trách nhiệm · Làm chủ</td><td>Earn Trust · Ownership · Insist on the Highest Standards</td><td><code>GIT</code>: 19 commit chưa deploy trong lịch sử đẩy; script chốt SHA.</td></tr>
<tr><td><strong>S06</strong><br><code>notes.example</code><br>App desktop 11–12/03/2026</td><td>Nhiều phiên cùng bấm phát hành → 11 lần tăng phiên bản trong 4,5 giờ, có bản không bao giờ công bố, 1 bản dựng đè 2 lượt; phát hiện <code>concurrency:</code> chỉ xếp hàng → 1 script phát hành duy nhất + chốt workflow chặn dựng đè.</td><td>Đào sâu · Sáng tạo &amp; Mơ hồ</td><td>Dive Deep · Insist on the Highest Standards · Invent and Simplify</td><td><code>GIT + CONFIG</code>: 11 lần tăng / 4,5 giờ; 2 lớp chốt chặn độc lập.</td></tr>
<tr><td><strong>S07</strong><br><code>notes.example</code><br>02/05/2026</td><td>Chạy dev/test bằng khoá R2 thật (phải dọn tay 64 tệp rác trên bucket production) + lượt chạy tự động gửi email báo cáo thật gây hàng chục thư trả về → tạo hộp cát lưu trữ + email tự bật ngoài production.</td><td>Thất bại &amp; Trách nhiệm · Đánh đổi</td><td>Earn Trust · Success and Scale Bring Broad Responsibility</td><td><code>LOG + CONFIG</code>: 64 tệp rác đã dọn; công tắc hộp cát bắt buộc trong test.</td></tr>
<tr><td><strong>S08</strong><br><code>TaskHub</code><br>Agent AI</td><td>Thiết kế agent AI thành thành viên nhận việc bằng <code>lease</code> có hạn + <code>heartbeat</code>, kèm bộ quét mỗi 60 giây: hết hạn → gắn cờ <code>Blocked</code> và báo người phụ trách.</td><td>Sáng tạo &amp; Mơ hồ · Giao hàng</td><td>Think Big · Invent and Simplify · Ownership <em>(Google: xử lý mơ hồ)</em></td><td><code>CONFIG</code>: mô hình lease/heartbeat + bộ quét 60 giây.</td></tr>
<tr><td><strong>S09</strong><br><code>notes.example</code><br>Cổng LLM &amp; chi phí</td><td>Một cổng tương thích OpenAI (+ tuyến Anthropic cho ảnh), bảng <code>việc → model</code> qua biến môi trường, dự phòng 3 cổng (cầu dao nghỉ 10 phút / dò 30 giây khi 401/403), trần token mặc định, trần tiền 2 mức mềm/cứng, AI chạy nền mặc định TẮT, chống spam theo câu hỏi.</td><td>Đánh đổi &amp; Tiết kiệm · Sáng tạo</td><td>Frugality · Invent and Simplify · Deliver Results</td><td><code>CONFIG</code>: chuỗi 3 cổng, cầu dao 10p/30s, trần mềm/cứng.</td></tr>
<tr><td><strong>S10</strong><br><code>notes.example</code><br>Đo kiểm thực nghiệm AI</td><td>Đo thật thấy vòng lặp agent đắt gấp nhiều lần giá lẻ (token bọc ẩn + <code>reasoning_tokens</code>); loại model phớt lờ <code>max_tokens</code>; bắt "stream giả" 1 ms; chứng minh lỗi stream do tải chồng chứ không phải model hỏng; tránh cắt Cloudflare 524 (~100–125 s) bằng stream/chạy nền; tự rút chữ PDF.</td><td>Đào sâu · Đánh đổi &amp; Tiết kiệm</td><td>Learn and Be Curious · Are Right, A Lot · Dive Deep <em>(MS: tư duy phát triển)</em></td><td><code>LOG</code>: log chunk 1 ms, ngưỡng 524 ~100–125 s, đối chiếu đo lúc tải vs lúc vắng.</td></tr>
<tr><td><strong>S11</strong><br><code>LabFlow</code><br>Xung đột nhóm</td><td>Bất đồng có lý lẽ trong nhóm đồ án về việc giữ luật kiểm trùng lịch đặt phòng thay vì cắt bỏ để kịp hạn; mang test case cụ thể để cùng chốt lại phạm vi hợp lý.</td><td>Làm nhóm &amp; Xung đột · Mơ hồ</td><td>Have Backbone; Disagree and Commit · Earn Trust <em>(Google: Googleyness)</em></td><td><code>TEAM_PLACEHOLDER</code>: <code>[điền số ticket/test thật từ LabFlow]</code>.</td></tr>
<tr><td><strong>S12</strong><br><code>LabFlow</code><br>Hỗ trợ đồng đội</td><td>Gỡ vướng cài đặt Node/Docker/PostgreSQL cho bạn cùng nhóm và chuyển các cuộc tranh luận lỗi căng thẳng thành checklist dùng chung cùng góp ý review PR mang tính xây dựng.</td><td>Làm nhóm &amp; Xung đột · Làm chủ</td><td>Hire and Develop the Best · Strive to be Earth's Best Employer</td><td><code>TEAM_PLACEHOLDER</code>: <code>[điền số PR &amp; hành động retro thật từ LabFlow]</code>.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gom 12 câu chuyện gỡ lỗi một mình na ná nhau rồi gọi là "kho 12 câu chuyện".</strong> Nếu 10 trên 12 chuyện đều là "em thấy bug một mình rồi tự sửa một mình", kho của bạn sẽ gãy ngay khi phỏng vấn viên hỏi về xung đột nhóm, hỗ trợ đồng đội hay đánh đổi sản phẩm mơ hồ. Mỗi một trong sáu chủ đề liên hãng cần <strong>độ sâu dự phòng ≥ 2</strong> (ít nhất hai chuyện độc lập sẵn sàng), để câu hỏi "cho tôi ví dụ thứ hai" không bao giờ làm bạn bí.</p></div>

<p><strong>Chạy thử từng bước (Demo 1 — Node.js):</strong> Chạy chương trình kiểm toán ma trận dưới đây trên máy của bạn bằng lệnh <code>node chay/pvbt-7-4-kho-chuyen/01-story-bank-matrix-auditor.mjs</code>. Script kiểm đủ 12 chuyện, đo độ sâu dự phòng của từng chủ đề (mục tiêu ≥ 2), kiểm độ phủ 16/16 Amazon LP, chỉ mặt những chuyện còn ô chờ (<code>S11</code>, <code>S12</code>), và chạy bộ quét biên lai để chặn các câu phóng đại kiểu "nhanh hơn 300% cho hàng nghìn người dùng":</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-7-4-kho-chuyen/01-story-bank-matrix-auditor.mjs</span>
<span class="tok-comment">// Kiểm toán kho 12 câu chuyện theo 6 chủ đề liên hãng, 16 Amazon LP,</span>
<span class="tok-comment">// biên lai số liệu kiểm được, cờ ô chờ và cờ phóng đại không bằng chứng.</span>

import assert from 'node:assert/strict';

const THEMES = [
  'Ownership &amp; Delivery',
  'Deep Dive &amp; Debugging',
  'Failure &amp; Accountability',
  'Trade-offs &amp; Frugality',
  'Invention &amp; Ambiguity',
  'Collaboration &amp; Conflict',
];

const ALL_16_LPS = [
  'Customer Obsession', 'Ownership', 'Invent and Simplify', 'Are Right, A Lot',
  'Learn and Be Curious', 'Hire and Develop the Best', 'Insist on the Highest Standards',
  'Think Big', 'Bias for Action', 'Frugality', 'Earn Trust', 'Dive Deep',
  'Have Backbone; Disagree and Commit', 'Deliver Results',
  "Strive to be Earth's Best Employer", 'Success and Scale Bring Broad Responsibility',
];

<span class="tok-comment">// 12 chuyện mẫu S01..S12 (S01..S10 từ notes.example &amp; TaskHub; S11..S12 ô chờ LabFlow)</span>
const STORY_BANK_12 = [
  { id: 'S01', source: 'notes.example (10/03/2026)',
    themes: ['Failure &amp; Accountability', 'Deep Dive &amp; Debugging'],
    lps: ['Ownership', 'Dive Deep', 'Customer Obsession'],
    metrics: [{ value: '7 min 502 outage', receipt: 'LOG', verified: true }], placeholder: false },
  <span class="tok-comment">// ... S02..S10 bám đúng bảng 12 câu chuyện phía trên ...</span>
  { id: 'S11', source: 'LabFlow (Group design conflict)',
    themes: ['Collaboration &amp; Conflict', 'Invention &amp; Ambiguity'],
    lps: ['Have Backbone; Disagree and Commit', 'Earn Trust'],
    metrics: [{ value: '[fill in real ticket/test count from LabFlow]', receipt: 'TEAM_PLACEHOLDER', verified: false }],
    placeholder: true },
  { id: 'S12', source: 'LabFlow (Teammate unblocking &amp; PR review)',
    themes: ['Collaboration &amp; Conflict', 'Ownership &amp; Delivery'],
    lps: ['Hire and Develop the Best', "Strive to be Earth's Best Employer"],
    metrics: [{ value: '[fill in real PR count and retro action from LabFlow]', receipt: 'TEAM_PLACEHOLDER', verified: false }],
    placeholder: true },
];

const RED_FLAG_PATTERNS = [
  { name: 'UNVERIFIED_PERCENT', regex: /(?:^|&#92;s)(99&#92;.9%|100%|200%|300%|10x faster)(?=&#92;s|[.,;!?]|$)/i },
  { name: 'VAGUE_SCALE_CLAIM', regex: /&#92;b(thousands of users|millions of requests|massive scale)&#92;b/i },
  { name: 'NO_RECEIPT_GUESS', regex: /&#92;b(probably around|roughly maybe|I think it saved)&#92;b/i },
];

function scanMetricClaim(claimText, hasReceipt) {
  const flags = [];
  for (const rule of RED_FLAG_PATTERNS) {
    if (rule.regex.test(claimText) &amp;&amp; !hasReceipt) flags.push(rule.name);
  }
  if (!hasReceipt &amp;&amp; !/&#92;[fill in/i.test(claimText)) flags.push('MISSING_ARTIFACT_RECEIPT');
  return { ok: flags.length === 0, flags };
}</code></pre>
<div class="out">Unit tests: OK 6/6
=== 12-STORY BANK MATRIX AUDIT ===
Total stories: 12 | Verified receipt stories: 10/12 | Placeholder to fill: S11, S12
Amazon LPs covered: 16/16 | Thin themes (depth &lt; 2): 0

-- Theme Backup Depth (target &gt;= 2 stories/theme for follow-up re-asks) --
  Ownership &amp; Delivery       | depth=6 | S02, S03, S04, S05, S08, S12
  Deep Dive &amp; Debugging      | depth=4 | S01, S04, S06, S10
  Failure &amp; Accountability   | depth=4 | S01, S02, S05, S07
  Trade-offs &amp; Frugality     | depth=5 | S03, S04, S07, S09, S10
  Invention &amp; Ambiguity      | depth=4 | S06, S08, S09, S11
  Collaboration &amp; Conflict   | depth=2 | S11, S12

-- LPs currently backed by 1 story (candidates for secondary angle practice) --
  Are Right, A Lot | Learn and Be Curious | Hire and Develop the Best | Think Big | Bias for Action | Have Backbone; Disagree and Commit | Strive to be Earth's Best Employer | Success and Scale Bring Broad Responsibility

-- Metric Claim Receipt Scanner --
  Bad claim  -&gt; ok=false | flags=UNVERIFIED_PERCENT, VAGUE_SCALE_CLAIM, MISSING_ARTIFACT_RECEIPT
  Good claim -&gt; ok=true | flags=NONE</div>

<p>Hãy đọc output như kỹ sư đọc bảng giám sát. Độ phủ đã đạt <code>16/16</code> Amazon LP và <code>0</code> chủ đề mỏng dưới sàn, nhưng bộ kiểm lập tức chỉ ra hai lỗ hổng thật bạn cần xử lý trước ngày phỏng vấn: (1) <code>S11</code> và <code>S12</code> vẫn đang gắn cờ ô chờ cho tới khi bạn rút số commit/PR thật từ kho <code>LabFlow</code> của chính mình, và (2) <code>Collaboration &amp; Conflict</code> đang nằm đúng sàn <code>depth=2</code> — nghĩa là câu chuyện phối hợp nhóm đầu tiên trong kỳ OJT nên được điền thẳng vào cột này.</p>

<h3>2. Số liệu kiểm được: luật "đưa biên lai ra" và thẻ nhắc 1 trang</h3>
<p><strong>Liên tưởng đời thường:</strong> Đưa số liệu trong vòng hành vi big tech giống như làm hồ sơ quyết toán công tác với kế toán. Ghi <em>"em tiêu đâu đó vài triệu"</em> sẽ bị trả hồ sơ ngay. Đính kèm hoá đơn có ngày giờ và từng dòng chi rõ ràng thì được duyệt trong mười giây. Phỏng vấn viên không đòi sinh viên hay new grad phải có con số tầm doanh nghiệp nghìn người — họ đòi <strong>con số trung thực truy được nguồn gốc</strong>.</p>
<p>Hãy phân loại mọi con số trong kho 12 câu chuyện theo <strong>thang 3 bậc số liệu kiểm được</strong> — và xoá sạch mọi con số đoán mò ở Bậc 0:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bậc 1 · Chứng từ cứng</span><span class="lz-t">Log, Git hoặc Cấu hình</span><span class="lz-d">Số chính xác đọc từ log/commit/config: <code>7 phút</code> 502, <code>7,6 GB</code> cache, <code>1,8 GB</code> đĩa trống, <code>19</code> commit, <code>64</code> tệp R2, bộ quét <code>60 giây</code>, cắt <code>100–125 giây</code> HTTP 524.</span></div>
<div class="lz-step"><span class="lz-k">Bậc 2 · Chênh lệch cơ chế</span><span class="lz-t">Chốt chặn Trước → Sau</span><span class="lz-d">Thay đổi hành vi kiểm được của hệ thống: từ deploy-khi-push đua nhau sang 1 script tay cố định thứ tự; từ AI chạy nền tự bật sang mặc định TẮT kèm trần tiền 2 mức.</span></div>
<div class="lz-step"><span class="lz-k">Bậc 3 · Quy mô trung thực</span><span class="lz-t">Phạm vi thật có giới hạn</span><span class="lz-d">Khi không lưu số đo, tả đúng phạm vi ("nhóm 4 sinh viên làm đồ án LabFlow") hoặc để <code>[điền từ git log]</code> cho tới khi tự kiểm xong.</span></div>
<div class="lz-step"><span class="lz-k">Bậc 0 · Cấm dùng</span><span class="lz-t">Con số tô hồng</span><span class="lz-d">"Tăng tốc 300%", "uptime 99,99%", hay "hàng nghìn người dùng" mà không có chứng từ. Chỉ một câu hỏi ngược ("bạn tính 300% thế nào?") là mất sạch điểm tin cậy.</span></div>
</div>

<div class="note-ct"><strong>Bạn đã có biên lai mạnh hơn bạn tưởng:</strong> Để ý rằng <code>notes.example</code> và <code>TaskHub</code> hoàn toàn <em>không cần</em> bịa số lượng người dùng vẫn đủ thuyết phục bar raiser. Số liệu vận hành thật — VPS <code>6 GB</code> so với máy nhà <code>8 nhân / 32 GB</code>, cache Docker <code>7,6 GB</code>, <code>11</code> lần tăng phiên bản trong <code>4,5</code> giờ, <code>64</code> tệp rác R2, cầu dao <code>10 phút</code> / dò <code>30 giây</code>, stream giả <code>1 ms</code>, và bộ quét lease <code>60 giây</code> — đều là sự thật 100%, cụ thể và đứng vững trước mọi câu hỏi xoáy.</div>

<p>Khi cần lấy số liệu thật cho hai chuyện đồ án <code>LabFlow</code> (<code>S11</code>, <code>S12</code>) hay các chuyện kỳ OJT sau này, đừng bao giờ đoán bằng trí nhớ. Hãy chạy các lệnh kiểm tra cục bộ an toàn sau ngay trong thư mục kho Git dự án của chính bạn (đoạn này không chạy trong bài — cần chạy trên chính kho mã dự án cá nhân của bạn; bộ kiểm toán chứng từ tương đương đã chạy ở Demo 1 phía trên):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy trong KHO MÃ DỰ ÁN CỦA BẠN (vd: LabFlow) để rút biên lai số liệu thật</span>
<span class="tok-comment"># 1. Đếm số commit thật và khoảng thời gian bạn phụ trách một module</span>
git log --author="YourName" --oneline -- src/booking/ | wc -l

<span class="tok-comment"># 2. Xem ngày giờ &amp; độ lớn diff của các lần sửa lỗi hoặc refactor bạn làm</span>
git log --author="YourName" --stat --grep="fix" -n 10

<span class="tok-comment"># 3. Liệt kê các lượt merge PR cho câu chuyện review code &amp; phối hợp nhóm</span>
git log --merges --oneline -n 20

<span class="tok-comment"># 4. Trên máy chủ VPS Linux bạn tự vận hành, kiểm biên lai đĩa &amp; cache Docker</span>
df -h / &amp;&amp; docker system df</code></pre>

<p><strong>Đừng học thuộc bài văn 400 chữ — hãy dựng Thẻ Nhắc 1 Trang (Cue Card) cho từng câu chuyện.</strong> Học thuộc lòng nguyên văn sẽ gãy ngay giây thứ 40 khi phỏng vấn viên cắt ngang để hỏi sâu. Thay vào đó, mỗi câu chuyện trong kho 12 chuyện chỉ nằm gọn trong một <strong>Thẻ Nhắc</strong> gồm sáu khung cố định: Tiêu đề, Xương sống STAR ngắn, Biên lai số liệu, Phương án đã loại, Giới hạn/Rủi ro trung thực và Cách làm lại ở quy mô 10×. Dưới đây là mẫu Thẻ Nhắc hoàn chỉnh cho <strong><code>S08</code> (Agent AI thuê việc bằng lease &amp; heartbeat trên TaskHub)</strong> — nhìn qua 10 phút trước buổi phỏng vấn là nhớ hết mốc (xem nền kỹ thuật tại <a href="/courses/huong-dan-ct-work/learn?lessonSlug=ctw-11-ai-agent-tich-hop">Hướng dẫn CT Work 11 — AI Agent</a>):</p>

<pre><code class="language-text">========================================================================
STORY CUE CARD · S08 · TASKHUB AI AGENT LEASE &amp; 60-SECOND SWEEPER
========================================================================
THEMES      : Invention &amp; Ambiguity | Ownership &amp; Delivery
AMAZON LPs  : Think Big (primary) | Invent and Simplify | Ownership
TARGET TIME : 1m 50s cold tell (~240 words)

[S] Situation (2 lines)
- Inside notes.example, TaskHub is a Jira-like project tracker where we
  wanted AI agents to work as real project members, not just a chat box.
- Unlike humans, an agent process can crash or hang silently mid-ticket.

[T] Task (1 line)
- Design a simple mechanism so AI agents can claim tickets safely without
  leaving tasks stuck "In Progress" forever when an agent dies.

[A] Action (4 anchor bullets — "I" verbs only)
- Modeled task ownership as a time-limited LEASE rather than a permanent
  assignment; active agents must send periodic HEARTBEAT updates.
- Built a lightweight SWEEPER running every 60 seconds to detect expired
  leases automatically.
- On expiry, the sweeper transitions the ticket to Blocked and alerts the
  human owner instead of silently retrying or losing state.
- Kept human and AI tickets on the same board workflow so progress and
  blockers stay visible in one place.

[R] Result + Verifiable Receipts
- RECEIPT (CONFIG): Time-limited lease + heartbeat + 60-second sweeper
  flagging expired work Blocked and alerting the human owner.
- STRUCTURAL DELTA: Silent stuck-agent hangs became bounded, visible
  escalations within ~1 minute instead of unnoticed stalled tickets.

[P] Pre-Loaded Prober Defense (Levels 2–5)
- Rejected option : Polling agent logs manually or adding a heavy distributed
                    workflow orchestrator (overkill for a single 6 GB VPS).
- Honest limit    : A 60-second sweeper is not instant; if an agent dies
                    while writing partial side effects, task actions still
                    need idempotency checks.
- At 10x scale    : Add fencing tokens (monotonic lease version) so a slow
                    zombie agent waking up late cannot overwrite a newer
                    worker's state.
========================================================================</code></pre>

<p><strong>Tóm tắt tiếng Việt Thẻ Nhắc <code>S08</code>:</strong> Bối cảnh là <code>TaskHub</code> cho agent AI nhận thẻ việc như thành viên thật, nhưng tiến trình agent có thể treo âm thầm nên ta dùng mô hình <code>lease</code> có hạn kèm <code>heartbeat</code> và bộ quét mỗi <code>60 giây</code> tự chuyển thẻ quá hạn sang <code>Blocked</code> rồi báo người phụ trách. Ở phần chuẩn bị hỏi xoáy, ta nêu rõ <em>phương án đã loại</em> (dò log bằng tay hoặc dựng bộ điều phối phân tán quá nặng cho VPS 6 GB), thừa nhận <em>giới hạn 60 giây</em> (không phát hiện tức thời và vẫn cần kiểm tra tính lặp lại an toàn <em>idempotency</em> nếu agent chết giữa lúc đang ghi dở), và hướng <em>mở rộng 10×</em> bằng <code>fencing token</code> (số phiên bản lease tăng dần) để chặn agent "xác sống" tỉnh dậy muộn ghi đè lên worker mới.</p>

<h3>3. Toán học đơn giản: đo độ sẵn sàng và vì sao kho 6 chuyện bị cạn còn 12 chuyện trụ vững</h3>
<p>Đừng tin con số "12 câu chuyện" chỉ vì nghe quen tai — hãy tự kiểm bằng hai phép tính minh bạch: tính tay trên ví dụ nhỏ trước, rồi chạy NumPy trên cả kho.</p>
<p><strong>(a) Trực giác đời thường:</strong> Mỗi câu chuyện trong kho được tự chấm ba điểm từ 0 đến 4: <strong>độ chắc biên lai</strong> (<code>v<sub>i</sub></code> — số liệu có nguồn log/Git/config không?), <strong>độ chuẩn bị câu hỏi xoáy</strong> (<code>p<sub>i</sub></code> — đã nghĩ sẵn phương án loại, rủi ro và quy mô 10× chưa?), và <strong>độ luyện nói có giờ</strong> (<code>r<sub>i</sub></code> — đã kể mượt dưới 2 phút với người hỏi xoáy chưa?). Vì số liệu bịa hoặc mơ hồ làm trượt nhanh nhất, ta đặt trọng số cao nhất cho biên lai (<code>0,4</code>), sau đó tới câu đào sâu (<code>0,3</code>) và luyện nói (<code>0,3</code>). Trên cả kho <code>N</code> câu chuyện, <strong>Điểm sẵn sàng có trọng số</strong> là:</p>
<p><code>R = (1 / N) · Σ (0,4 · v<sub>i</sub> + 0,3 · p<sub>i</sub> + 0,3 · r<sub>i</sub>)</code></p>
<p>Trong đó <code>N</code> là tổng số chuyện trong kho, <code>i = 1 … N</code> đánh số từng chuyện, <code>v<sub>i</sub>, p<sub>i</sub>, r<sub>i</sub> ∈ [0, 4]</code>, và tổng trọng số <code>0,4 + 0,3 + 0,3 = 1,0</code> để <code>R</code> luôn nằm gọn trên thang <code>0,0000</code> tới <code>4,0000</code>. (Lưu ý: đây là <strong>mô hình tự chấm giả định</strong> phục vụ luyện tập, không phải công thức chấm nội bộ chính thức của bất kỳ công ty nào.)</p>
<p><strong>(b) Tính tay từng bước trên 4 câu chuyện nhỏ (<code>N = 4</code>):</strong></p>
<ul>
<li><code>S04</code> (<code>v=4, p=4, r=3</code>): <code>0,4 × 4 + 0,3 × 4 + 0,3 × 3 = 1,6 + 1,2 + 0,9 = 3,70</code></li>
<li><code>S08</code> (<code>v=4, p=3, r=3</code>): <code>0,4 × 4 + 0,3 × 3 + 0,3 × 3 = 1,6 + 0,9 + 0,9 = 3,40</code></li>
<li><code>S09</code> (<code>v=4, p=2, r=2</code>): <code>0,4 × 4 + 0,3 × 2 + 0,3 × 2 = 1,6 + 0,6 + 0,6 = 2,80</code></li>
<li><code>S11</code> (còn ô chờ số liệu: <code>v=1, p=2, r=1</code>): <code>0,4 × 1 + 0,3 × 2 + 0,3 × 1 = 0,4 + 0,6 + 0,3 = 1,30</code></li>
<li>Điểm trung bình: <code>R = (3,70 + 3,40 + 2,80 + 1,30) / 4 = 11,20 / 4 = 2,8000 / 4,0000</code>.</li>
</ul>
<p><strong>(c) Chạy thử từng bước (Demo 2 — Python + NumPy):</strong> Chạy <code>.venv/bin/python chay/pvbt-7-4-kho-chuyen/02-bank-readiness-and-exhaustion.py</code> (hoặc <code>python3</code> trên máy bạn đã cài NumPy). Phần A kiểm khớp đúng phép tính tay (<code>2.8000</code>) và đo mức tăng điểm của cả kho 12 chuyện ngay khi bạn điền biên lai thật cho <code>S11</code> và <code>S12</code>. Phần B mô phỏng <strong>5.000 vòng loop tổng hợp bằng phương pháp Monte Carlo</strong> (<code>seed=42</code>): mỗi vòng loop giả định rút <strong>8 khe chuyện không trùng lặp</strong> (đủ 6 chủ đề nền + 2 lần ngẫu nhiên bị đòi "ví dụ thứ hai"), so trực tiếp kho 6 chuyện, kho 9 chuyện và kho 12 chuyện:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-7-4-kho-chuyen/02-bank-readiness-and-exhaustion.py</span>
<span class="tok-comment"># Phần A: Tính điểm sẵn sàng có trọng số R = (1/N) * sum(0.4*v + 0.3*p + 0.3*r).</span>
<span class="tok-comment"># Phần B: Mô phỏng Monte Carlo bằng NumPy (dữ liệu tổng hợp, seed=42) so kho</span>
<span class="tok-comment">#         6 chuyện vs 9 chuyện vs 12 chuyện khi rút 6 chủ đề nền + 2 lần hỏi ví dụ thứ hai (8 khe không trùng).</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)
WEIGHTS = np.array([0.4, 0.3, 0.3], dtype=float)  <span class="tok-comment"># [biên lai, độ sâu hỏi xoáy, luyện giờ]</span>

def readiness_score(matrix: np.ndarray) -&gt; tuple[np.ndarray, float]:
    story_scores = matrix @ WEIGHTS
    return story_scores, float(np.mean(story_scores))

def simulate_exhaustion(bank_theme_matrix: np.ndarray, trials: int = 5000, seed: int = 42) -&gt; dict:
    rng = np.random.default_rng(seed)
    n_stories, n_themes = bank_theme_matrix.shape
    clean_loops, stalls_total = 0, 0
    margins = np.empty(trials, dtype=float)

    for t in range(trials):
        <span class="tok-comment"># 6 chủ đề nền + 2 lượt ngẫu nhiên bị đòi "ví dụ thứ hai" = 8 khe riêng biệt</span>
        extra = rng.integers(0, n_themes, size=2)
        slots = np.concatenate([np.arange(n_themes), extra])
        rng.shuffle(slots)

        used = np.zeros(n_stories, dtype=bool)
        stalls = 0
        for theme_idx in slots:
            candidates = np.where((bank_theme_matrix[:, theme_idx] == 1) &amp; (~used))[0]
            if candidates.size == 0:
                stalls += 1
            else:
                <span class="tok-comment"># Tham lam giữ chuyện đa năng: ưu tiên dùng chuyện chuyên biệt trước</span>
                flexibility = bank_theme_matrix[candidates].sum(axis=1)
                chosen = candidates[int(np.argmin(flexibility))]
                used[chosen] = True
        if stalls == 0:
            clean_loops += 1
        stalls_total += stalls
        margins[t] = float(n_stories - int(used.sum()))

    return {
        "clean_rate": clean_loops / trials,
        "avg_stalls": stalls_total / trials,
        "avg_margin": float(np.mean(margins)),
    }</code></pre>
<div class="out">Unit tests: OK 6/6
=== PART A: WEIGHTED READINESS SCORE (0.4*v + 0.3*p + 0.3*r) ===
Hand-check 4 stories: [3.7 3.4 2.8 1.3] -&gt; mean R = 2.8000/4.0000
Full 12 stories (S11/S12 placeholders): mean R = 3.3250/4.0000
Full 12 stories (after filling LabFlow receipts): mean R = 3.6250/4.0000 (delta +0.3000)

=== PART B: SYNTHETIC LOOP EXHAUSTION (5,000 trials, 8 distinct slots, seed=42) ===
  Bank-6  (starter) | clean=0.0000 [........................] | avg_stalls=2.06 | spare_stories=0.06
  Bank-9  (mid)     | clean=0.4736 [###########.............] | avg_stalls=0.59 | spare_stories=1.59
  Bank-12 (full)    | clean=0.9402 [#######################.] | avg_stalls=0.06 | spare_stories=4.06
Simulation runtime (authoring machine macOS arm64, Python 3.14, 1 run): 518.50 ms</div>

<p>Nhìn kỹ ba thanh biểu đồ chữ (mô phỏng tổng hợp đo trên máy soạn macOS arm64, Python 3.14, NumPy 2.5.2, một lần chạy — máy bạn sẽ khác):</p>
<ul>
<li><strong>Kho 6 chuyện (<code>0.0000</code> sạch):</strong> Theo nguyên lý chuồng bồ câu, 6 chuyện <em>không thể nào</em> lấp nổi 8 khe không trùng — trung bình bạn bị kẹt/lặp tới <code>2,06</code> lần mỗi vòng loop.</li>
<li><strong>Kho 9 chuyện (<code>0.4736</code> sạch):</strong> Dù <code>9 &gt; 8</code>, hơn một nửa số vòng loop vẫn bị kẹt vì các chuyện không trải đều mọi chủ đề — một chủ đề bị rút hai lần trong khi số chuyện còn dư lại thuộc chủ đề khác.</li>
<li><strong>Kho 12 chuyện (<code>0.9402</code> sạch, còn dư <code>4,06</code> chuyện):</strong> Tỷ lệ qua vòng sạch không trùng nhảy lên <strong>94,02%</strong> với đệm an toàn trung bình hơn 4 câu chuyện dự phòng. Và hãy nhìn luôn vào ~6% còn lại vì sao vẫn có lúc kẹt: cột <code>Collaboration &amp; Conflict</code> đang có <code>depth=2</code> (<code>S11</code>, <code>S12</code>), nên hễ cả hai câu hỏi đào sâu ngẫu nhiên cùng rơi vào chủ đề Làm nhóm (đòi 3 chuyện nhóm khác nhau), kho sẽ chạm đáy. Một con số duy nhất đó chỉ thẳng việc giá trị nhất bạn cần làm trong kỳ OJT: ghi thêm một câu chuyện làm việc nhóm thật để đẩy độ sâu cột này từ 2 lên 3.</li>
</ul>

<h3>4. Luyện với người hỏi xoáy: vòng đấu tập 15 phút</h3>
<p><strong>Liên tưởng đời thường:</strong> Ngồi trong phòng tự đọc nhẩm Thẻ Nhắc giống như <em>đánh gió trước gương</em> — cú đấm nào trông cũng đẹp vì chẳng ai đấm trả. Phỏng vấn behavioral thật giống như <strong>đấu tập (sparring) trong võ thuật</strong>: người phỏng vấn cắt ngang nhịp kể mượt mà của bạn, chất vấn giả định ban đầu, và kiểm xem bạn có giữ được thăng bằng trước cú hỏi bất ngờ không. Phản xạ đó chỉ sinh ra khi bạn luyện với một người hỏi xoáy thật sự.</p>
<p>Hãy đưa cho bạn tập của bạn (bạn học cùng lớp, anh chị khoá trên, mentor, hoặc đồng đội OJT) <strong>Bộ bài 6 mũi hỏi xoáy</strong> dưới đây để họ không bao giờ hỏi cho có lệ:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Truy biên lai số liệu (Metric Receipt)</div><div class="lz-nsub">"Con số đó lấy chính xác từ đâu? Bạn đọc log, lệnh hay bảng nào, và mức nền trước khi sửa là bao nhiêu?"</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phương án đã loại (Rejected Alternative)</div><div class="lz-nsub">"Vì sao bạn bỏ phương án dễ thấy hơn (ví dụ nâng gói VPS hay giữ bước kiểm tay)? Dữ liệu nào thuyết phục bạn?"</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ranh giới "em" &amp; AI (Personal Ownership)</div><div class="lz-nsub">"Gạt phần đồng đội hoặc trợ lý AI sinh ra sang một bên — dòng mã, cấu hình hay quyết định nào là của riêng bạn?"</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Điểm gãy &amp; Đánh đổi (Failure &amp; Trade-off)</div><div class="lz-nsub">"Cách làm mới của bạn sẽ hỏng trong tình huống nào? Bạn chấp nhận rủi ro gì, và làm sao biết ngay khi nó xảy ra?"</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Quy mô 10× / Lần sau (Scale 10×)</div><div class="lz-nsub">"Cách đó chạy ổn cho một người trên một VPS. Nếu mai có 15 kỹ sư và tải gấp 10 lần thì chỗ nào gãy trước, bạn sửa ra sao?"</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Xoay sang ví dụ thứ hai (Second-Example Pivot)</div><div class="lz-nsub">"Ổn rồi — giờ cho tôi một ví dụ HOÀN TOÀN KHÁC cho cùng nguyên tắc đó, tốt nhất là trong tình huống làm nhóm."</div></div></div>
</div>

<p>Chạy mỗi buổi luyện theo đúng <strong>chu kỳ 15 phút cho một câu chuyện</strong> (hai câu chuyện = một buổi đấu tập 30 phút gọn gàng, hai buổi mỗi tuần):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lượt 1 · 2 phút</span><span class="lz-t">Kể lạnh không nhìn giấy</span><span class="lz-d">Ứng viên kể STAR khi tắt màn hình Thẻ Nhắc; người hỏi xoáy bấm giờ và đánh dấu chỗ lố phút hoặc nói "nhóm em" quá nhiều.</span></div>
<div class="lz-step"><span class="lz-k">Lượt 2 · 6 phút</span><span class="lz-t">Hỏi xoáy liên thanh</span><span class="lz-d">Người hỏi xoáy rút 5 mũi từ bộ 6 mũi hỏi xoáy, ngắt lời ngay khi thấy con số thiếu biên lai hoặc né câu hỏi đánh đổi.</span></div>
<div class="lz-step"><span class="lz-k">Lượt 3 · 4 phút</span><span class="lz-t">Vá Thẻ Nhắc</span><span class="lz-d">Hai người cùng xem chỗ nào bị khựng và ghi thêm đúng 1–2 gạch đầu dòng neo ý lên Thẻ Nhắc — tuyệt đối không viết bài văn dài hơn.</span></div>
<div class="lz-step"><span class="lz-k">Lượt 4 · 3 phút</span><span class="lz-t">Trả lời lại mũi yếu</span><span class="lz-d">Ứng viên trả lời lại CHỈ 2 câu hỏi xoáy yếu nhất, mỗi câu ≤ 45 giây để khoá chặt phản xạ mới.</span></div>
</div>

<p><strong>Kịch bản đấu tập hỏi xoáy mẫu (Câu chuyện <code>S04</code> — VPS 6 GB OOM &amp; đầy đĩa → chuyển build Docker sang máy nhà):</strong> Hãy để ý câu trả lời ngắn gọn, bám chặt số liệu mẫu của <code>notes.example</code>, không vòng vo phòng thủ, và thừa nhận thẳng điểm yếu ở quy mô lớn:</p>

<pre><code class="language-text">PROBER (Q1 — Metric Receipt):
"You said Docker builds filled your VPS disk. How much cache was there,
and how do you know it actually caused a failure rather than just looking big?"

CANDIDATE (35s):
"Before moving builds off the VPS, parallel builds had already been killed by
the OS with OOM exit 137 on the 6 GB RAM server, and Docker build cache grew
to 7.6 GB on the same disk hosting PostgreSQL. Then on 10/03/2026 a Next.js
deploy failed mid-build with 'no space left on device' when free disk dropped
to 1.8 GB. That was the concrete receipt that build and runtime could no longer
share that single VPS."

PROBER (Q2 — Rejected Alternative):
"Why build on your personal home machine instead of just paying for a bigger
VPS or using hosted CI runners?"

CANDIDATE (30s):
"I considered resizing the VPS, which would raise recurring monthly cost purely
to absorb bursty build spikes while idle RAM stayed unused, and my home machine
already had 8 cores and 32 GB RAM sitting on my desk. Offloading builds to the
home host and letting the VPS only pull and swap images solved both OOM and
disk contention immediately at zero extra hosting spend. I also added a weekly
GitHub Actions cron job to prune leftover VPS disk usage as a second shield."

PROBER (Q3 — Failure Mode &amp; Scale 10x):
"What breaks if your home PC is unplugged during a midnight outage — and why
would this fail if a 15-engineer team joined tomorrow?"

CANDIDATE (35s):
"That is the exact trade-off I accepted as a solo operator: my home machine is
a single point of failure for building new images, though the VPS can still roll
back to existing registry tags without it. With 15 engineers, a personal host
breaks on access control, reproducibility, and availability — so at team scale
I would move image builds to dedicated CI runners with shared layer caching and
keep the same rule of never building on the production node."</code></pre>

<p><strong>Tóm tắt tiếng Việt 3 lượt hỏi đáp <code>S04</code>:</strong> Ở <code>Q1</code> (truy biên lai), ứng viên đưa thẳng chứng từ cứng: build song song trên VPS 6 GB từng bị OOM <code>exit 137</code>, cache Docker phình tới <code>7,6 GB</code> trên đĩa PostgreSQL và ngày 10/03/2026 deploy Next.js chết ở mức <code>1,8 GB</code> đĩa trống. Ở <code>Q2</code> (phương án đã loại), ứng viên giải thích không nâng gói VPS để tránh trả phí cố định cho đỉnh tải ngắn hạn mà tận dụng máy nhà 8 nhân / 32 GB để build, VPS chỉ kéo ảnh về tráo, kèm cron GitHub Actions dọn đĩa hằng tuần. Ở <code>Q3</code> (điểm gãy &amp; quy mô 10×), ứng viên thừa nhận thẳng máy nhà là điểm hỏng đơn khi cần build bản mới (dù VPS vẫn rollback được về tag ảnh cũ trên registry), và với đội 15 kỹ sư sẽ chuyển sang CI runner chuyên dụng dùng chung cache layer thay vì máy cá nhân.</p>

<p><strong>Chạy thử từng bước (Demo 3 — Node.js):</strong> Chạy <code>node chay/pvbt-7-4-kho-chuyen/03-followup-sparring-drill.mjs</code> để in bộ 6 mũi hỏi xoáy, lịch đồng hồ 15 phút, và bảng chấm tự động so ba câu trả lời đào sâu (Phòng thủ mơ hồ vs. Có số nhưng thiếu rủi ro vs. Vững trọn 5 tiêu chí):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-7-4-kho-chuyen/03-followup-sparring-drill.mjs</span>
<span class="tok-comment">// Chấm câu trả lời đào sâu trên 5 tiêu chí quan sát được:</span>
<span class="tok-comment">// Biên lai số liệu, Phương án đã loại, Sở hữu cá nhân, Giới hạn trung thực, Nhịp ngắn gọn.</span>

function evaluateFollowUp(response) {
  const words = response.text.trim().split(/&#92;s+/).filter(Boolean).length;
  const estSeconds = Math.round((words / 130) * 60);

  const checks = {
    hasMetricReceipt: /&#92;b(6&#92;s*gb|7&#92;.6&#92;s*gb|1&#92;.8&#92;s*gb|137|8-core|31&#92;s*gb|df -h|docker system df|18&#92;/08&#92;/2026)&#92;b/i.test(response.text),
    hasRejectedAlternative: /&#92;b(instead of|considered|rejected|trade-off|upgrading the vps|github-hosted|alternative)&#92;b/i.test(response.text),
    hasPersonalOwnership: /&#92;b(I&#92;s+(measured|moved|wrote|added|configured|verified|chose|scheduled))&#92;b/.test(response.text),
    hasHonestBoundary: /&#92;b(single point of failure|home machine is offline|team of|ci runner|limitation|risk|trade-off)&#92;b/i.test(response.text),
    concisePacing: words &gt;= 35 &amp;&amp; words &lt;= 110,
  };

  const score = Object.values(checks).filter(Boolean).length;
  const verdict = score === 5 ? 'PASS_PROBER' : score &gt;= 3 ? 'NEEDS_CUE_PATCH' : 'FAIL_UNDER_PRESSURE';
  return { id: response.id, words, estSeconds, score, verdict, checks };
}</code></pre>
<div class="out">Unit tests: OK 6/6
=== 6-CATEGORY FOLLOW-UP ATTACK DECK (S04: VPS OOM &amp; DISK -&gt; HOME BUILD) ===
  [1. Metric Receipt] Where did 7.6 GB build cache and 1.8 GB free disk come from? How did you measure them?
  [2. Rejected Alternative] Why did you move builds to a home machine instead of simply upgrading the VPS RAM and disk?
  [3. Personal Ownership] What specific change did YOU implement and verify — beyond running docker prune once?
  [4. Failure &amp; Trade-off] What breaks now if your home machine is offline or your home internet drops during an urgent hotfix?
  [5. Scale 10x / Next Time] If a 15-engineer team inherited this pipeline, why would building on one personal machine fail, and what replaces it?
  [6. Second Example Pivot] Give me a DIFFERENT example where a resource or budget constraint forced you to redesign an architecture.

=== 15-MINUTE SPARRING CYCLE (RUN 2 STORIES = 30 MIN SESSION) ===
  Round 1 (00:00 - 02:00) | Candidate | 2-minute cold STAR tell with ZERO notes; partner starts stopwatch.
  Round 2 (02:00 - 08:00) | Prober    | Fire 5 rapid follow-ups from the 6-category deck; interrupt vague claims immediately.
  Round 3 (08:00 - 12:00) | Both      | Score 5 dimensions (0/1), write missing receipts or trade-offs onto the 1-page Cue Card.
  Round 4 (12:00 - 15:00) | Candidate | Re-answer ONLY the 2 weakest follow-ups cleanly in &lt;= 45 seconds each.

=== FOLLOW-UP STRESS-TEST SCORECARD ===
  RESP-A (Defensive / vague) -&gt; 0/5 (FAIL_UNDER_PRESSURE) | 30 words (~14s @ 130 wpm)
    Cue-Card Patches: Add exact verified figure &amp; tool/log source ; Name the alternative you rejected and why ; State concrete "I + action verb" ownership ; Acknowledge the real risk/limitation at larger scale ; Expand with concrete detail to 35-110 words (currently 30 words)
  RESP-B (Has facts, misses risk) -&gt; 4/5 (NEEDS_CUE_PATCH) | 51 words (~24s @ 130 wpm)
    Cue-Card Patches: Acknowledge the real risk/limitation at larger scale
  RESP-C (Full prober-proof) -&gt; 5/5 (PASS_PROBER) | 92 words (~42s @ 130 wpm)
    Cue-Card Patches: NONE — ready for live loop</div>

<p><strong>Đấu tập một mình trung thực khi chưa có bạn tập:</strong> Tối nay không rủ được bạn học hay mentor? Hãy bật ghi âm trên điện thoại để kể 2 phút (xem <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">Bài 8.3</a> và <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-2-bo-do-nghe">Nâng cấp bản thân 0.2</a>), rồi dùng trợ lý AI <em>chỉ khi luyện tập trước buổi phỏng vấn — tuyệt đối không dùng trong lúc phỏng vấn thật</em> — với câu lệnh đóng vai người phản biện gắt (nhớ xoá hết IP/khoá/tên khách hàng trước khi dán):</p>

<pre><code class="language-text">Act as a strict big-tech behavioral interviewer (SDE/SRE new-grad bar).
I will paste ONE sanitized story cue card (no secrets, no real client names).
Do NOT praise me and do NOT rewrite my story for me.
Ask me ONE sharp follow-up question at a time from: Metric Receipt,
Rejected Alternative, Personal Ownership, Failure/Trade-off, or Scale 10x.
Wait for my reply, then critique ONLY gaps in evidence, ownership, or clarity
in 3 bullet points before asking the next follow-up.</code></pre>

<p><strong>Tóm tắt tiếng Việt câu lệnh AI đóng vai người hỏi xoáy:</strong> Mục tiêu của câu lệnh là ép AI bỏ thói quen khen xã giao và <em>không</em> viết hộ lại câu chuyện cho bạn, chỉ nhận một Thẻ Nhắc đã làm sạch (không có bí mật hay tên khách hàng). AI sẽ hỏi từng câu đào sâu sắc lẹm theo đúng 5 nhóm (biên lai số liệu, phương án loại, sở hữu cá nhân, rủi ro/đánh đổi, quy mô 10×), đợi bạn trả lời xong rồi chỉ góp ý đúng 3 gạch đầu dòng về lỗ hổng bằng chứng, quyền làm chủ hoặc độ rõ ràng trước khi tung câu hỏi tiếp theo.</p>

<h3>5. Nếu… thì sao?, góc kẻ xấu và bài học trung thực từ sự cố thật</h3>
<ul>
<li><strong>Nếu… bạn mới là sinh viên năm 3 và thật sự chưa gom đủ 12 câu chuyện?</strong> Đừng bịa thêm cho đủ số. Hãy chốt trước <strong>8 câu chuyện lõi</strong> từ dự án thật và đồ án của bạn, để trống <strong>4 ô dự bị</strong> gắn đúng nhãn những chủ đề đang mỏng (như Làm nhóm &amp; Xung đột, Mơ hồ liên nhóm). Trong kỳ OJT, mỗi chiều thứ Sáu hãy ghi lại 5 dòng nhật ký công việc để đưa các ticket, góp ý review code và sự cố thật vào 4 ô đó khi mốc thời gian còn nóng.</li>
<li><strong>Nếu… người hỏi xoáy hỏi đúng một con số bạn thật sự chưa từng đo?</strong> Tuyệt đối không đoán bừa tại chỗ — chỉ cần một câu hỏi kế tiếp là lộ và mất trắng cả vòng. Hãy trả lời bình tĩnh: <em>"Lúc đó em không lưu log đo chính xác mức giảm độ trễ nên em không muốn đoán phần trăm. Thứ em kiểm chứng được trong log là 7,6 GB cache và lỗi đầy đĩa ở mức 1,8 GB; nếu làm lại lần sau, em sẽ gắn đo thời gian build và deploy trước–sau."</em> Câu trả lời ấy ghi điểm rất cao về sự trung thực và tư duy vận hành.</li>
<li><strong>Nếu… bạn tập của bạn quá hiền, nghe xong cứ gật đầu "ổn rồi"?</strong> Giao luôn chỉ tiêu cứng cho họ: ở Lượt 2 họ <em>bắt buộc</em> phải ngắt lời bạn ít nhất một lần, và ở Lượt 3 phải chỉ ra ít nhất hai mảnh vá cho Thẻ Nhắc. Buổi tập hiền làm phí thời gian; buổi tập gắt cứu bạn ở phòng phỏng vấn thật.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Học thuộc lòng từng chữ HOẶC làm lộ bí mật khi đi luyện.</strong> Có hai lỗi hay hạ gục ứng viên giỏi ngay sát ngày thi: (1) học thuộc bài văn 400 chữ khiến giọng cứng như đọc kịch bản và mất phương hướng ngay khi bị cắt lời giữa chừng (hãy dùng Thẻ Nhắc 1 trang chỉ có gạch đầu dòng neo ý), và (2) dán thẳng IP máy chủ, khoá API, tên nhà cung cấp nội bộ hay chi tiết NDA của dự án khách hàng vào Google Docs chia sẻ hoặc cửa sổ AI công cộng. Luôn làm sạch dữ liệu trước khi chia sẻ — xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Agile Teamwork 10.1 (NDA và những gì được nói)</a>.</p></div>

<p><strong>Góc kẻ xấu / gian lận — kịch bản mua sẵn và dùng AI nhắc bài lén:</strong> Trên mạng có người bán "bộ 20 câu chuyện Amazon LP mẫu" hoặc tìm cách mở cửa sổ AI nhắc bài trực tiếp trên màn hình phụ khi phỏng vấn online. Cả hai chiêu đều đổ vỡ rất nhanh trước người hỏi xoáy. Thứ nhất, câu đào sâu đánh vào chi tiết bậc hai mà kịch bản mẫu không bao giờ có — chữ ký lỗi cụ thể, lý do loại phương án B, thứ bị hỏng một tuần sau — và ánh mắt liếc màn hình chờ chữ hiện ra tạo khoảng lặng rất gượng mà phỏng vấn viên có kinh nghiệm nhận ra ngay. Thứ hai, các hãng coi gian lận trong phỏng vấn hoặc bịa lịch sử làm việc là vi phạm liêm chính nghiêm trọng, dẫn tới đánh trượt và ảnh hưởng cơ hội nộp lại về sau. Hãy dùng AI trung thực <em>trước</em> buổi phỏng vấn để mài câu chuyện thật; bước vào phòng thật bằng chính trí nhớ và biên lai đã kiểm của mình.</p>
<p><strong>Chuẩn mực từ sự cố công khai thật — sự cố cơ sở dữ liệu GitLab.com ngày 31/01/2017:</strong> Nếu muốn thấy thế nào là kể chuyện kỹ thuật trung thực, không tô hồng và có số liệu kiểm được ở quy mô thật, hãy đọc bài postmortem chính thức của GitLab đăng ngày 10/02/2017 trên <code>about.gitlab.com</code>. Khi lưu lượng spam gây trễ nhân bản (<em>replication lag</em>) và một kỹ sư chạy nhầm lệnh <code>rm -rf</code> vào thư mục CSDL chính, GitLab công bố rõ dòng thời gian, thừa nhận thẳng năm cơ chế sao lưu/phục hồi đều gặp trục trặc hoặc lệch nhịp, ghi rõ phải khôi phục từ bản chụp LVM cũ 6 giờ, và chốt các chốt chặn kỹ thuật thay vì tìm cá nhân để đổ lỗi. Hãy lấy mức minh bạch đó làm thước đo mỗi khi bạn kiểm toán số liệu trong kho 12 câu chuyện của mình.</p>

<h3>6. Ở công ty làm thế nào</h3>
<p>Ở các hãng công nghệ lớn (theo mô tả tổng quát trên trang <em>Interviewing at Amazon</em> của Amazon, trang <em>How we hire</em> của Google và trang <em>Hiring tips</em> của Microsoft), vòng hành vi là phiên thu thập bằng chứng có cấu trúc chứ không phải buổi trò chuyện làm quen:</p>
<ul>
<li><strong>Viết phiếu chấm độc lập ngay sau buổi (<em>debrief packet</em>):</strong> Mỗi phỏng vấn viên ghi lại dữ kiện nguyên văn — hành động của bạn, số liệu cụ thể, cách bạn phản ứng khi bị hỏi đào sâu và lỗ hổng còn thiếu — trước khi nghe ý kiến người chấm khác.</li>
<li><strong>So chéo chống trùng chuyện và kiểm nhất quán giữa các vòng:</strong> Trong buổi tổng hợp (<em>debrief</em>) hoặc tại hội đồng tuyển dụng, các phỏng vấn viên đối chiếu ghi chép với nhau. Kể trùng một chuyện ở hai vòng làm giảm số bằng chứng độc lập của bạn; số liệu giữa một vòng đầu và một vòng sau đá nhau bật ngay cờ nghi vấn độ tin cậy.</li>
<li><strong>Câu đào sâu mới là chỗ phân bậc:</strong> Gần như ứng viên nào cũng luyện được đoạn mở bài 90 giây trôi chảy. Người chấm xếp bậc (intern vs. new grad vs. mid-level) chủ yếu qua <em>các tầng hỏi đào sâu (Tầng 2–5)</em> — xem biên lai số liệu có đứng vững không, bạn có cân nhắc đánh đổi thật không, và bạn nhìn lại sai lầm có bình tĩnh, chính xác không.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / OJT] "Kể về một lần giới hạn phần cứng hoặc ngân sách buộc bạn phải nghĩ cách làm đơn giản hơn thay vì xin thêm tài nguyên."</strong><br>
<em>Câu trả lời mẫu ngắn (S04):</em> "Trên trang cá nhân <code>notes.example</code>, build Docker song song trên VPS 6 GB RAM bị hệ điều hành giết OOM <code>exit 137</code>, cache build phình tới 7,6 GB trên chính đĩa PostgreSQL, và ngày 10/03/2026 một lần deploy chết vì đĩa trống tụt còn 1,8 GB. Thay vì nâng gói VPS chỉ để gánh đỉnh build, em chuyển việc dựng ảnh về máy nhà 8 nhân / 32 GB, để VPS chỉ kéo ảnh và tráo, đồng thời gắn cron GitHub Actions dọn đĩa VPS hằng tuần."<br>
<em>Câu đào sâu "vì sao" hay gặp tiếp theo:</em> "Vì sao bạn chấp nhận rủi ro máy nhà tắt điện thay vì chuyển sang CI runner thuê ngoài ngay từ đầu?"<br>
<em>Lỗi trả lời hay gặp:</em> Chỉ nói "em mua máy mạnh hơn" hoặc không thừa nhận rủi ro điểm hỏng đơn khi mở rộng ra đội nhiều người.</li>

<li><strong>[New Grad / SDE I · 0–1 năm] "Kể về một lần chẩn đoán ban đầu của bạn về một lỗi kỹ thuật bị sai — bạn phát hiện ra thế nào?"</strong><br>
<em>Câu trả lời mẫu ngắn (S10):</em> "Khi kiểm thử các nhà cung cấp trên cổng LLM của <code>notes.example</code>, em gặp lỗi <code>Upstream stream ended without a terminal response event</code> và suýt ghi nhận là model hỏng. Trước khi đổi nhà cung cấp, em kiểm lại tiến trình đang chạy và thấy có phép đo khác chạy chồng gây nghẽn tải; chạy lại lúc vắng thì hoàn toàn bình thường. Từ đó em luôn kiểm tải chạy chồng trước khi đổ lỗi cho dịch vụ đầu nguồn."<br>
<em>Câu đào sâu "vì sao" hay gặp tiếp theo:</em> "Vì sao bạn nghi do tải chồng thay vì thử chạy lại một lần rồi bỏ qua?"<br>
<em>Lỗi trả lời hay gặp:</em> Chọn một lỗi gõ nhầm chính tả vặt vãnh thay vì một giả định sai thật sự làm thay đổi cách gỡ lỗi của bạn.</li>

<li><strong>[Backend / DevOps / AI Engineer · 1–2 năm] "Kể về một cơ chế hoặc chốt chặn bạn tự thiết kế để bắt các lỗi chết âm thầm."</strong><br>
<em>Câu trả lời mẫu ngắn (S08):</em> "Trong <code>TaskHub</code>, agent AI tham gia nhận thẻ việc như thành viên thật, nghĩa là nếu tiến trình agent treo thì thẻ dễ kẹt mãi ở trạng thái đang làm. Em thiết kế cơ chế thuê việc có hạn (<code>lease</code>) kèm <code>heartbeat</code> và một bộ quét chạy mỗi 60 giây: lease hết hạn thì tự gắn cờ <code>Blocked</code> và báo người phụ trách, khoanh thời gian kẹt âm thầm xuống quanh mức một phút."<br>
<em>Câu đào sâu "vì sao" hay gặp tiếp theo:</em> "Vì sao chọn 60 giây — và điều gì xảy ra nếu một agent chậm tỉnh dậy sau khi hết hạn lease rồi ghi đè dữ liệu?"<br>
<em>Lỗi trả lời hay gặp:</em> Chỉ kể luồng chạy thuận và đứng hình khi bị hỏi về ghi dở dang hay tiến trình tỉnh dậy muộn.</li>

<li><strong>[Mid-Level / SDE II · 3+ năm] "Cho tôi một ví dụ KHÁC — không dùng lại chuyện đua deploy — khi sai sót lúc phát triển tạo rủi ro ra bên ngoài, và bạn đã sửa hệ thống dứt điểm thế nào?"</strong><br>
<em>Câu trả lời mẫu ngắn (S07):</em> "Ngày 02/05/2026, chạy dev/test bằng khoá Cloudflare R2 thật làm sót 64 tệp rác trên bucket production phải dọn tay, đồng thời một lượt chạy tự động gửi email báo cáo thật gây hàng chục thư trả về tới địa chỉ giả. Ngoài việc dọn rác, em xây hộp cát lưu trữ và email tự bật mỗi khi không phải production — bắt buộc trong bộ test — để lỗi cục bộ không bao giờ lọt ra ngoài được nữa."<br>
<em>Câu đào sâu "vì sao" hay gặp tiếp theo:</em> "Vì sao không dùng checklist nhắc lập trình viên kiểm tra tệp <code>.env</code> trước khi chạy test là đủ?"<br>
<em>Lỗi trả lời hay gặp:</em> Kể lại câu chuyện đã dùng ở vòng trước vì cạn kho, hoặc hứa "lần sau em sẽ kiểm kỹ <code>.env</code> hơn" thay vì dựng chốt chặn bằng mã.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy cả ba chương trình kiểm toán tại thư mục làm việc: <code>node chay/pvbt-7-4-kho-chuyen/01-story-bank-matrix-auditor.mjs</code>, <code>.venv/bin/python chay/pvbt-7-4-kho-chuyen/02-bank-readiness-and-exhaustion.py</code> (hoặc <code>python3</code> có NumPy trên máy bạn), và <code>node chay/pvbt-7-4-kho-chuyen/03-followup-sparring-drill.mjs</code>. Xác nhận cả ba đều in <code>Unit tests: OK 6/6</code>.</li>
<li>Mở kho mã dự án của chính bạn (như <code>LabFlow</code> hoặc đồ án nhóm gần nhất) và chạy các lệnh <code>git log</code> ở Mục 2 để thay hai ô <code>[điền …]</code> trong <code>S11</code> và <code>S12</code> bằng số liệu thật có biên lai (hoặc ghi rõ mục tiêu thu thập trong kỳ OJT).</li>
<li>Chép mẫu Thẻ Nhắc của <code>S08</code> và tự viết trọn một Thẻ Nhắc 1 trang cho một câu chuyện thứ hai bạn chọn (ví dụ <code>S09</code> hoặc <code>S10</code>), có đủ ít nhất một biên lai Bậc 1, một phương án đã loại và một giới hạn trung thực ở quy mô 10×.</li>
<li>Chạy một lượt đấu tập 15 phút có bấm giờ (cùng bạn học/mentor, hoặc tự ghi âm + bộ 6 mũi hỏi xoáy) cho <code>S04</code> hoặc Thẻ Nhắc vừa viết, rồi vá ít nhất hai gạch đầu dòng vào Thẻ Nhắc đúng chỗ bạn vừa bị khựng.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba script chạy ra <code>OK 6/6</code>, bảng 12 câu chuyện cá nhân không còn con số phần trăm Bậc 0 chưa kiểm chứng, mọi chủ đề đều đạt độ sâu dự phòng ≥ 2 (hoặc có lịch lấp rõ trong kỳ OJT), và bạn đã hoàn thành ít nhất một lượt đấu tập 15 phút có ghi âm kèm hai điểm vá trên Thẻ Nhắc.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Story bank (kho 12 câu chuyện)</span><span class="v">Bảng tổng hợp 12 câu chuyện thật có kiểm chứng, ghép sẵn nguyên tắc hãng, chủ đề và biên lai số liệu.</span></div>
<div class="kv"><span class="k">Backup depth (độ sâu dự phòng d<sub>j</sub>)</span><span class="v">Số câu chuyện độc lập phủ một chủ đề; giữ mức ≥ 2 giúp bạn không bị kẹt khi bị đòi ví dụ thứ hai.</span></div>
<div class="kv"><span class="k">Verifiable receipt (biên lai kiểm được)</span><span class="v">Chứng từ thật từ log, commit Git, file cấu hình hoặc postmortem chứng minh con số không bịa.</span></div>
<div class="kv"><span class="k">Cue card (thẻ nhắc 1 trang)</span><span class="v">Tờ neo ý dạng gạch đầu dòng (STAR, biên lai, đánh đổi, quy mô 10×) thay cho bài văn học thuộc lòng.</span></div>
<div class="kv"><span class="k">Follow-up sparring (đấu tập hỏi xoáy)</span><span class="v">Luyện có bấm giờ với người chủ động cắt lời và tung 6 nhóm câu hỏi đào sâu bất ngờ.</span></div>
<div class="kv"><span class="k">Story exhaustion (cạn chuyện giữa vòng)</span><span class="v">Tình trạng hết câu chuyện mới cho một chủ đề giữa vòng loop, buộc phải kể trùng chuyện qua các lượt.</span></div>
<div class="kv"><span class="k">Debrief packet (hồ sơ tổng hợp sau phỏng vấn)</span><span class="v">Bản ghi chép bằng chứng hành vi của từng phỏng vấn viên được so chéo sau toàn bộ vòng loop.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Sáu câu chuyện nền đủ cho một vòng phỏng vấn trong nước nhưng vỡ ở vòng loop big tech; mô phỏng 5.000 lượt cho thấy kho 12 câu chuyện nâng tỷ lệ qua sạch 8 khe không trùng từ <code>0,0000</code> (kho 6) và <code>0,4736</code> (kho 9) lên <code>0,9402</code>.</li>
<li>Rải đều 12 câu chuyện trên bốn kệ việc thật (vận hành/độ tin cậy, cơ chế sản phẩm, AI/đo kiểm thực nghiệm và làm việc nhóm) để mọi chủ đề đạt độ sâu dự phòng ≥ 2 — đồng thời sớm nhìn ra cột mỏng nhất như Làm nhóm để bổ sung trong kỳ OJT.</li>
<li>Giữ chặt thang biên lai số liệu: Bậc 1 chứng từ cứng từ log/Git/config, Bậc 2 chốt chặn trước–sau, Bậc 3 phạm vi trung thực — tuyệt đối loại bỏ Bậc 0 tô hồng phần trăm hay số người dùng bịa.</li>
<li>Thay bài văn 400 chữ học thuộc bằng Thẻ Nhắc 1 trang cài sẵn biên lai, phương án đã loại, rủi ro đánh đổi và hướng mở rộng 10×.</li>
<li>Luyện bằng chu kỳ đấu tập 15 phút với người hỏi xoáy (2 phút kể lạnh → 6 phút hỏi xoáy 6 mũi → 4 phút vá Thẻ Nhắc → 3 phút trả lời lại 2 mũi yếu), tuyệt đối không làm lộ bí mật NDA và không gian lận AI khi phỏng vấn thật.</li>
<li>Bước tiếp theo: tự dựng và chấm trọn bộ kho chuyện cá nhân trong <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-5-lab">Lab 7.5</a>, rồi thử lửa bằng tiếng Anh ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-4-mock-behavioral">Bài 11.4</a>.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon</span><span class="lc-sub">Hướng dẫn chính thức của Amazon về phỏng vấn hành vi, khung STAR và cách chuẩn bị ví dụ có dữ liệu cụ thể.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Leadership Principles</span><span class="lc-sub">Luôn mở trang chính thức để đối chiếu nguyên văn hiện hành của cả 16 Leadership Principles trước khi phỏng vấn.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Trang chính thức về phỏng vấn cấu trúc (hành vi và tình huống giả định) cùng quy trình hội đồng rà soát độc lập.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Báo cáo sự cố công khai chính thức làm chuẩn vàng về mốc thời gian kiểm được, thừa nhận trung thực và cơ chế phòng lặp lại.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.5 — 🧪 Lab 7: Chapter 7 Behavioral Loop Audit, Debrief Math & Milestone 7|||7.5 — 🧪 Lab 7: Kiểm toán Vòng Behavioral, Toán Hội đồng & Mốc dự án 7",
      slug: "pvbt-7-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp trọn Chương 7 (7.1–7.4) qua lab thực hành vá bộ hiệu chỉnh tín hiệu/cosin văn hoá/mô phỏng cặp ghép không lặp 8 khe bằng Python NumPy, sửa động cơ kiểm toán 5 tầng hỏi xoáy, xoay góc LP Jaccard, bất biến sự thật, nguồn chính thức và hội đồng debrief 4 phỏng vấn viên có 3 điểm liệt bằng Node.js trên sự cố mẫu notes.example, rồi chốt Mốc dự án 7 qua cổng kiểm 7 chốt.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.5 · Lab &amp; Course Project Milestone 7</span>
<h2>Audit a 4-Interviewer Behavioral Loop across 5-Layer Probing, 16 Leadership Principles, Culture Lenses &amp; 12-Story Debrief Math — and lock in Milestone 7</h2>
<p class="lead">Telling one polished STAR story in isolation feels easy—until a real 4-interviewer Big-Tech or regional loop weaves all four Chapter 7 pillars together in one debrief room: a candidate who scores a 3.00 flat average gets vetoed for inventing one user count, a "100% covered" mini-bank repeats the exact same story across three interviewers, an unnormalized dot product rewards buzzword bloat over focused company-lens alignment, and a 4-line draft leaks an internal IP address and API token. In this lab you will run, expose, and repair two broken behavioral audit suites—Python/NumPy and Node.js—anchored on sample <code>notes.example</code>, <code>TaskHub</code>, and <code>LabFlow</code> evidence, then lock in <strong>Course Project Milestone 7</strong> through an automated 7-gate validator.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2 (STAR)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">2.3 (Incidents)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-1-nhom">3.1 (Teamwork &amp; Conflict)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-2-ap-luc">3.2 (Pressure &amp; Mistakes)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-4-ngan-hang">3.4 (30-Question Bank)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4 (Postmortem)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">10.1 (NDA)</a>, <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Level Up Yourself 3.4</a>, <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-4-4-phan-bien-ky-thuat">4.4</a>, and <a href="/courses/huong-dan-ct-work/learn?lessonSlug=ctw-11-ai-agent-tich-hop">CT Work 11 (AI Agent)</a>: you already know basic STAR structure, "I" vs "we" ownership, blameless incident storytelling, and confidentiality boundaries. This lab does not reteach those basics; it integrates all four lessons of Chapter 7 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-1-neu-da-hoc-star">7.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">7.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">7.3</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">7.4</a>) into one end-to-end 4-interviewer debrief simulation and Milestone 7 verification.</p></div>
<p class="note-ct">Deep-dive vector geometry and formal incident command will be covered further in the upcoming courses <a href="/courses/math-for-ml">Math for ML</a> and <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, while spoken English delivery for these exact stories starts right after this chapter in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-1-neu-da-hoc-tieng-anh">Chapter 8</a> (and <a href="/courses/tieng-anh-ky-thuat-di-lam">Technical English at Work</a>). Everything needed to build and audit a Big-Tech-grade behavioral kit is self-contained right here.</p>

<h3>1. Context &amp; lab scenario: why isolated STAR practice fails inside a 4-interviewer debrief room</h3>
<p>Think of a Big-Tech behavioral loop like a four-judge culinary final where every judge tastes a different course—starter, soup, main, dessert—and then sits together in one closed debrief room comparing notes. Practicing one dish alone in your kitchen feels great, but if you serve the exact same fried rice to three judges, hide salt with garnish, or claim your ingredients came from a farm you never visited, the panel spots the contradiction the second they compare scorecards.</p>
<p>To keep this lab fresh and avoid repeating the primary scripts from Lessons 7.1–7.4 (the LLM gateway 5-layer script and <code>02/05/2026</code> R2/email calibration in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-1-neu-da-hoc-star">7.1</a>, the <code>11–12/03/2026</code> desktop-app 3-angle pivot in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">7.2</a>, the <code>15/04/2026</code> 19-commit SHA reframing in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">7.3</a>, and the <code>S04</code> VPS OOM/disk sparring dialogue in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">7.4</a>), this lab centers its live text-audit drills on two fresh real-world operational cases from <code>notes.example</code>:</p>
<ul>
  <li><strong>Fresh Case A — <code>S03</code> (22/01/2026 stale build &amp; <code>/api/v1/tags</code> 404 → post-deploy smoke test):</strong> Production ran a stale partial build that never mounted <code>/api/v1/tags</code>, returning HTTP 404. Rather than trusting manual browser spot-checks, you added an automated post-deploy smoke-test gate that calls core GET routes right after swap and marks the release broken on any 404.</li>
  <li><strong>Fresh Case B — <code>S10</code> (LLM stream load diagnosis &amp; Cloudflare 524 boundary):</strong> An <code>Upstream stream ended without a terminal response event</code> failure was nearly misblamed on the model until checking concurrent load proved an overlapping benchmark caused it, alongside real measurements of "fake streams" bursting chunks in 1 ms and Cloudflare cutting requests past ~100–125 seconds (HTTP 524).</li>
</ul>
<p>A candidate preparing for a 4-interviewer behavioral loop (modeled on official guidance from Amazon, Google, Microsoft, Shopee, and Grab) wrote two self-audit scripts—one in Python/NumPy and one in Node.js—that superficially print green <code>HIRE / PASS / READY</code> results while hiding <strong>8 fatal behavioral bugs</strong> (4 quantitative/calibration bugs and 4 text/debrief bugs). Your job is to run both buggy starters, expose every illusion with real numbers, repair all four Chapter 7 pillars, and pass your own <strong>Course Project Milestone 7</strong> through the automated 7-gate validator.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pillar 7.1</span><span class="lz-t">5-Layer Probe &amp; Ownership</span><span class="lz-d">Enforce ~1–2 min anchor pacing, ≥60% "I" ratio, all 5 probe layers (STAR → alternatives → receipt → friction → durable mechanism), and zero secret leaks.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 7.2</span><span class="lz-t">16 LPs &amp; Distinct Pivots</span><span class="lz-d">Ban LP slogan name-dropping, verify angle pivots stay below Jaccard &lt;0.35, and prove via bipartite matching why 1-story bottlenecks break 8-slot loops.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 7.3</span><span class="lz-t">Fact Invariance &amp; Cosine Lens</span><span class="lz-d">Block unverified number drift and Tier-3 forum hearsay, and replace raw dot product with cosine similarity so buzzword padding cannot beat focused reframing.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 7.4</span><span class="lz-t">Balanced Bank &amp; 3-Veto Debrief</span><span class="lz-d">Require weakest-cluster depth ≥2 across Conflict/Failure/Influence, flag cross-interviewer story repeats, and enforce 3 fatal behavioral vetoes in debrief.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Sample Fact Vault</span><span class="lz-v">Immutable sample receipts from <code>notes.example</code>, <code>TaskHub</code>, and <code>LabFlow</code> (dates, HTTP codes, commit counts, configs)—with explicit <code>[fill in]</code> placeholders for pending student metrics.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · 5-Layer Probe Cue Cards</span><span class="lz-v">One-page cards keeping L1 anchor ≤120s while pre-loading L2 rejected alternatives, L3 hard receipts, L4 edge friction, and L5 durable mechanisms.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · LP &amp; Multi-Company Lenses</span><span class="lz-v">Full 16/16 official Amazon LP mapping + 4 tension pairs, plus reframed lenses for Google, Microsoft, Apple, Meta, NVIDIA, Shopee, and Grab—grounded strictly in Tier-1 official career pages.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Non-Repeat Loop Scheduler</span><span class="lz-v">Exact bipartite matching ensuring 4 interviewers × 2 behavioral slots = 8 distinct stories with zero cross-interviewer repetition and no 1-story bottleneck.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Debrief Calibration &amp; Vetoes</span><span class="lz-v">Independent scorecards weighed across ownership, probe depth, fact integrity, conflict maturity, and mechanisms—where fabrication, NDA leaks, or L2 collapse trigger <code>NO_HIRE_VETO</code>.</span></div>
</div>

<h3>2. Required deliverables (5 tasks to complete)</h3>
<ol>
  <li><strong>Task 1 — Fix the Quantitative Calibration, Cosine Lens &amp; Loop Exhaustion Auditor (Python + NumPy):</strong> Repair all 4 flaws in <code>01-starter-behavioral-math-and-calibration.py</code> into <code>03-solution-behavioral-math-and-calibration.py</code>:
    <ul>
      <li><em>Fix 1 (7.1 — Weighted Score + Fatal Veto Floor):</em> Replace the flat average (which awarded <code>CandA = 3.0 HIRE</code> despite <code>factIntegrity = 1.0</code>) with a weighted 5-dimension practice rubric plus 3 hard vetoes (<code>factIntegrity ≤ 1.0</code>, <code>ownership ≤ 1.0</code>, <code>probeDepth ≤ 1.0</code>) so <code>CandA</code> drops immediately to <code>NO_HIRE_VETO</code> while honest <code>CandB (3.1)</code> passes <code>HIRE</code> and <code>CandC (3.77)</code> earns <code>STRONG_HIRE</code>.</li>
      <li><em>Fix 2 (7.3 — Cosine Alignment vs Raw Dot Product):</em> Prove by hand and in NumPy why raw dot product lets a bloated buzzword vector <code>[4, 4, 4, 4]</code> (<code>dot = 32.0</code>) crush a focused story <code>[1, 3, 1, 1]</code> (<code>dot = 16.0</code>), whereas cosine similarity flips the ranking cleanly: <code>0.9847 &gt; 0.8528</code> (<code>+0.1319</code>).</li>
      <li><em>Fix 3 (7.4 — Weakest-Cluster Floor Check):</em> Catch an unbalanced 6-story bank (<code>mean = 3.37</code>) that has <code>0</code> stories in <code>Failure</code>, and verify a balanced 12-story bank hits <code>mean = 3.6833</code> with every core cluster at depth ≥ 2.</li>
      <li><em>Fix 4 (7.2 &amp; 7.4 — Exact Bipartite 8-Slot Loop Simulation + ASCII Bar Chart):</em> Run 3,000 synthetic 4-interviewer × 2-LP = 8-slot loops (<code>seed=42</code>) proving how clean non-repeat pass rate climbs from <code>0.0%</code> (Bank-6) → <code>10.5%</code> (Bank-9) → <code>77.2%</code> (Bank-12 with a 1-story bottleneck on <code>S11</code>) → <code>100.0%</code> (Bank-12 with LP depth ≥ 2), verified by <code>OK 10/10</code> assertions.</li>
    </ul>
  </li>
  <li><strong>Task 2 — Fix the 5-Layer Probe, LP Pivot, Fact-Invariance &amp; 4-Interviewer Debrief Engine (Node.js):</strong> Repair Bugs A–D from <code>02-starter-loop-debrief-and-guardrails.mjs</code> into <code>04-solution-loop-debrief-and-guardrails.mjs</code>:
    <ul>
      <li><em>Fix A (7.1 — Pacing, Ownership, 5 Layers &amp; Secret Leak Gate):</em> Block the leaky <code>we</code>-only draft (<code>BLOCKED_SECRET_LEAK</code>, <code>iRatio=0</code>, <code>layers=1/5</code>, <code>flags=8</code>) while passing the clean <code>22/01/2026</code> smoke-test story (<code>BIG_TECH_READY</code>, <code>139</code> words, <code>~64s</code>, <code>iRatio=1</code>, <code>layers=5/5</code>).</li>
      <li><em>Fix B (7.2 — Slogan Detector + Jaccard Pivot Audit):</em> Reject the slogan-dropping clone (<code>jaccard=0.7692</code>) and approve two genuinely distinct angles of the exact same <code>22/01/2026</code> incident—<code>Insist on the Highest Standards</code> vs <code>Dive Deep</code> (<code>jaccard=0.0426 &lt; 0.35</code>).</li>
      <li><em>Fix C (7.3 — Fact Invariance + Official Source Hygiene):</em> Catch unverified numbers (<code>50000</code>, <code>99.99</code>), buzzword claims (<code>I am very Googley</code>), and Tier-3 forum URLs (<code>reddit.com</code>, <code>teamblind.com</code>), while passing a clean reframe built strictly on verified receipts and official career URLs.</li>
      <li><em>Fix D (7.4 — 4-Interviewer Debrief Scorer + Repeat Detector):</em> Demote <code>CandA</code> (<code>avg=2.88</code>) to <code>NO_HIRE_VETO</code> with <code>VETO_FACT_DRIFT</code> and <code>FLAG_REPEATED_STORY(S03)</code>, pass <code>CandB (3.08 HIRE)</code> and <code>CandC (3.7 STRONG_HIRE)</code>, and pass a 5,000-audit stress test + <code>OK 10/10</code> assertions.</li>
    </ul>
  </li>
  <li><strong>Task 3 — Build Your 1-Page Cue Card &amp; 15-Minute Sparring Protocol:</strong> Apply the structured 5-layer Cue Card and 6-arrow sparring template (Part 3 below) to at least four flagship stories from your own projects.</li>
  <li><strong>Task 4 — Prepare "What If…?" &amp; Adversary Defenses:</strong> Prepare honest, concise spoken answers for mid-interview interruptions, repeating a story accidentally, NDA fishing questions, and using AI honestly during preparation without cheating.</li>
  <li><strong>Task 5 — Package &amp; Verify Course Project Milestone 7:</strong> Assemble your complete Milestone 7 behavioral kit for your registered Track (A–E) into <code>milestone7-pack.json</code> and verify that <code>node chay/pvbt-7-5-lab/05-milestone7-validator.mjs milestone7-pack.json</code> prints <code>PASS: 7/7 checks passed</code> (exiting with code <code>0</code>).</li>
</ol>

<h3>3. Starter code — run both buggy files first to witness every illusion</h3>
<p>Before editing a single line, run both starter scripts on your machine. Notice how deceptively flattering every surface metric looks—<code>3.0 HIRE</code>, <code>4/4 loop_ready=True</code>, <code>32.0</code> alignment score, <code>READY</code> draft, and <code>2.88 HIRE</code> debrief—until you expose the hidden fabrication, repetition, and secret leaks underneath.</p>
<pre><code class="language-python"># chay/pvbt-7-5-lab/01-starter-behavioral-math-and-calibration.py (INTENTIONALLY BUGGY)
import numpy as np

def buggy_candidate_score(dims):
    # BUG 1 (7.1): Flat mean hides fatal behavioral vetoes (factIntegrity=1.0)!
    vals = np.array(list(dims.values()), dtype=float)
    avg = float(np.mean(vals))
    return {"avg": round(avg, 2), "verdict": "HIRE" if avg &gt;= 2.8 else "NO_HIRE"}

def buggy_loop_coverage(bank_lps, interviewer_lps):
    # BUG 2 (7.2 &amp; 7.4): Checks each interviewer independently -&gt; repeats S01 across 3 interviewers!
    assigned = []
    for lp in interviewer_lps:
        match = next((sid for sid, lps in bank_lps.items() if lp in lps), None)
        assigned.append((lp, match))
    covered = sum(1 for _, sid in assigned if sid is not None)
    return {"assigned": assigned, "covered": f"{covered}/{len(interviewer_lps)}", "loop_ready": covered == len(interviewer_lps)}

def buggy_culture_alignment(story_vec, company_lens):
    # BUG 3 (7.3): Unnormalized dot product rewards padded buzzword vectors [4,4,4,4]!
    return float(np.dot(np.array(story_vec, dtype=float), np.array(company_lens, dtype=float)))</code></pre>
<p>Run <code>.venv/bin/python chay/pvbt-7-5-lab/01-starter-behavioral-math-and-calibration.py</code> (real output measured on the authoring machine, macOS arm64, Python 3.14.6, NumPy 2.5.2):</p>
<div class="out">=== STARTER BEHAVIORAL MATH AUDIT (BUGGY) — 4-Interviewer Loop (7.1–7.4) ===
Bug 1 (Flat Mean): avg=3.0 verdict=HIRE (WRONG: hides factIntegrity=1.0 fabrication veto!)
Bug 2 (Loop Repeat): covered=4/4 loop_ready=True repeats=2 (WRONG: repeats S01 across 3 interviewers!)
Bug 3 (Raw Dot): focused=16.0 vs bloated=32.0 (WRONG: rewards buzzword bloat instead of alignment angle!)
Bug 4 (Mean-Only Bank): mean_readiness=3.35 bank_ready=True (WRONG: ignores 0-story hole in Failure &amp; Conflict clusters!)</div>

<p>Now inspect and run the Node.js starter <code>02-starter-loop-debrief-and-guardrails.mjs</code> exposing Bugs A–D on text hygiene, LP pivots, fact drift, and debrief scoring:</p>
<pre><code class="language-javascript">// chay/pvbt-7-5-lab/02-starter-loop-debrief-and-guardrails.mjs (INTENTIONALLY BUGGY)
// BUG A (7.1): Only checks S/T/A/R labels &amp; &gt;50 words -&gt; misses 0% "I" ratio, L2-L5 gap &amp; leaked IP/token!
function buggyAuditStoryDraft(text) {
  const words = text.trim().split(/&#92;s+/).length;
  const hasStar = /Situation:/i.test(text) &amp;&amp; /Action:/i.test(text) &amp;&amp; /Result:/i.test(text);
  return { words, hasStar, status: hasStar &amp;&amp; words &gt; 50 ? 'READY' : 'REVISE' };
}

// BUG B (7.2): Approves slogan name-dropping + near-identical copy-paste clones
// BUG C (7.3): Passes fake numbers (50000 users, 99.99%) and forum hearsay (reddit, blind)
// BUG D (7.4): Flat 4-interviewer average awards HIRE (2.88) despite S03 repeat + Bar Raiser veto!
function buggyDebriefDecision(panel) {
  const avg = panel.reduce((sum, r) =&gt; sum + r.score, 0) / panel.length;
  return { avg: Number(avg.toFixed(2)), decision: avg &gt;= 2.8 ? 'HIRE' : 'NO_HIRE' };
}</code></pre>
<p>Run <code>node chay/pvbt-7-5-lab/02-starter-loop-debrief-and-guardrails.mjs</code> (real output on macOS arm64, Node.js v26.8.1):</p>
<div class="out">=== STARTER LOOP DEBRIEF &amp; GUARDRAILS AUDIT (BUGGY) — Chapter 7 (7.1–7.4) ===
Bug A (STAR Draft): words=70 hasStar=true status=READY (WRONG: misses 0% "I" ratio, no durable mechanism, AND leaked IP + token!)
Bug B (LP Pivot): mentionsSlogan=true distinctAngles=true status=PASS (WRONG: approves slogan-dropping + near-identical clone!)
Bug C (Reframe+Sources): sources=2 status=PASS (WRONG: passes fake 50000 users, 99.99% uptime, AND forum hearsay!)
Bug D (Debrief Panel): avg=2.88 decision=HIRE (WRONG: hides repeated S03 + Bar Raiser FACT_DRIFT veto!)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The "3.00 Average + 4/4 Coverage + 2.88 HIRE" behavioral mirage.</strong> Look at how easily self-deception slips into interview prep: checking each LP one by one makes a 2-story bank look "4/4 covered" until you realize you just planned to tell <code>S01</code> to three separate interviewers; measuring alignment by raw buzzword count makes a rambling <code>[4, 4, 4, 4]</code> answer outscore a crisp <code>[1, 3, 1, 1]</code> answer; and averaging four interviewers hides a Bar Raiser's <code>FACT_DRIFT</code> veto. In real Big-Tech debriefs, one integrity breach or repeated shallow story outweighs three polite rounds.</p></div>

<h3>4. Three-tier hints (attempt first; unlock one tier at a time)</h3>
<p>Attempt to fix both starter files yourself before reading the reference solutions below. Unlock only one tier at a time when stuck:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Direction (where to look)</div><div class="lz-nsub">In Part 1, ask: (a) why can a flat average never capture a disqualifying trust/integrity breach? (b) how does dividing by vector lengths <code>‖s‖ · ‖c‖</code> stop a bloated <code>[4,4,4,4]</code> vector from gaming alignment? (c) why does matching 8 loop slots to distinct stories require bipartite matching rather than independent lookups? In Part 2, ask: what signals distinguish a 64-second owned story from a leaky <code>we</code>-only draft, how do you quantify copy-pasted LP angles, and how do you enforce Fact Invariance automatically?</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Exact formulas &amp; guardrail rules</div><div class="lz-nsub"><strong>Weighted + Veto:</strong> <code>S = Σ wᵢ · xᵢ</code> with <code>w = [0.20, 0.25, 0.20, 0.15, 0.20]</code>, override to <code>NO_HIRE_VETO</code> if <code>factIntegrity ≤ 1</code>, <code>ownership ≤ 1</code>, or <code>probeDepth ≤ 1</code>. <strong>Cosine:</strong> <code>cos(θ) = (s · c) / (‖s‖ · ‖c‖)</code> (return <code>0.0</code> if either norm is <code>0</code>). <strong>Bank Floor:</strong> require both <code>mean(R) ≥ 3.2</code> AND <code>min(cluster_depth) ≥ 2</code>. <strong>Jaccard:</strong> <code>|A ∩ B| / |A ∪ B| &lt; 0.35</code> on non-stopword content tokens. <strong>Fact Invariance:</strong> extract every number via regex and flag any token absent from the locked <code>allowedNumbers</code> receipt set.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Near-solution implementation blueprint</div><div class="lz-nsub">In <code>03-solution-behavioral-math-and-calibration.py</code>, implement DFS augmenting-path bipartite matching <code>max_bipartite_non_repeat(slots, story_to_tags)</code> and run 3,000 loops drawing 8 distinct LPs (<code>seed=42</code>) across Bank-6, Bank-9, Bank-12 (1-story bottleneck on <code>S11</code>), and Bank-12 (every LP depth ≥ 2). In <code>04-solution-loop-debrief-and-guardrails.mjs</code>, scan every draft for private IPs/API tokens/passwords, count <code>I/my/myself</code> vs <code>we/our</code>, validate URL hostnames against an explicit <code>OFFICIAL_DOMAINS</code> allowlist vs <code>HEARSAY_DOMAINS</code> blocklist, and count <code>storyId</code> occurrences across the 4-interviewer debrief panel.</div></div></div>
</div>

<h3>5. Grading rubric (10 points total)</h3>
<p>Grade your work strictly on reproducible outputs and verified artifacts—never on how confident your stories feel in your head:</p>
<table>
  <thead>
    <tr><th>Criterion</th><th>Max pts</th><th>Evidence required to earn full marks</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Calibration Veto &amp; Cosine Lens Math (<code>03</code>)</strong></td><td>2.0</td><td>Hand calculation matches NumPy: <code>CandA = 3.0 NO_HIRE_VETO</code> (<code>VETO_FACT_INTEGRITY_BREACH</code>), <code>CandB = 3.1 HIRE</code>, <code>CandC = 3.77 STRONG_HIRE</code>; Cosine flips misleading dot product (<code>0.9847 &gt; 0.8528</code>, <code>+0.1319</code>) and handles zero-vector safely.</td></tr>
    <tr><td><strong>2. Bank Balance &amp; Bipartite Loop Math (<code>03</code>)</strong></td><td>2.0</td><td><code>OK 10/10</code> passes; catches <code>Unbalanced-6</code> hole (<code>Failure = 0</code>) vs <code>Balanced-12</code> (<code>mean = 3.6833</code>, <code>weakest ≥ 2</code>); 3,000-loop ASCII chart proves bottleneck jump: <code>0.0% → 10.5% → 77.2% → 100.0%</code>.</td></tr>
    <tr><td><strong>3. 5-Layer Probe, Secrets &amp; LP Pivot Gate (<code>04</code>)</strong></td><td>2.0</td><td>Blocks leaky draft (<code>BLOCKED_SECRET_LEAK</code>, <code>flags=8</code>) and passes clean <code>22/01/2026</code> draft (<code>BIG_TECH_READY</code>, <code>139</code> words, <code>~64s</code>, <code>iRatio=1</code>, <code>5/5</code>); rejects slogan clone (<code>0.7692</code>) and passes Standards vs Dive Deep pivot (<code>0.0426 &lt; 0.35</code>).</td></tr>
    <tr><td><strong>4. Fact Invariance, Sources &amp; Debrief Panel (<code>04</code>)</strong></td><td>2.0</td><td><code>OK 10/10</code> passes; catches fake <code>50000</code>/<code>99.99</code>, buzzwords, and forum hearsay while approving clean official URLs; debrief demotes <code>CandA (2.88)</code> to <code>NO_HIRE_VETO</code> with <code>FLAG_REPEATED_STORY(S03)</code> and passes 5,000-run stress test.</td></tr>
    <tr><td><strong>5. Course Project Milestone 7 Verified (<code>05</code>)</strong></td><td>2.0</td><td>Your own Milestone 7 JSON kit prints <code>PASS: 7/7 checks passed</code> (12-story bank with ≥8 real receipts, 16/16 official LPs + 4 tension pairs, ≥3 official company lenses, ≥4 full L1–L5 Cue Cards ≤120s, ≥2 pivots + 8-slot non-repeat plan, ≥15-min recorded sparring, zero fake numbers/secret leaks).</td></tr>
  </tbody>
</table>

<h3>6. What if…? &amp; The adversary angle (real incidents + concrete defenses)</h3>
<p>Even with a 12-story bank, real loops throw curveballs. Rehearse these edge cases and integrity threats before interview day:</p>
<ul>
  <li><strong>What if Interviewer 3 asks a question that seems to fit the exact story you already told Interviewer 1?</strong> Never silently repeat the same story hoping they will not notice—debrief notes list every story and project you cite. <strong>Defense:</strong> pull a backup story from the same cluster (why depth ≥ 2 matters!). If truly no other story fits, be transparent: <em>"I touched on this project earlier, so let me share a different incident—or if you prefer this one, I will focus strictly on the deployment conflict angle rather than the debugging part."</em></li>
  <li><strong>What if the interviewer interrupts your STAR anchor at 45 seconds to jump straight to Layer 3 or 4?</strong> Interruptions are usually a <em>good</em> sign—the interviewer has enough context and wants deeper signal within the 45-minute clock. <strong>Defense:</strong> stop immediately without sounding defensive, answer their exact probe directly in 30–45 seconds using the receipts on your Cue Card, then pause and ask <em>"Would you like me to go deeper into the trade-off or return to the outcome?"</em></li>
  <li><strong>What if you are a student or OJT intern whose <code>LabFlow</code> capstone is still in progress and has no production user count yet?</strong> Never invent "1,000 students" to sound big. <strong>Defense:</strong> state the real scope honestly (team size, sprint count, test cases, real conflicts resolved, or verifiable personal-project ops from <code>notes.example</code> / <code>TaskHub</code>) and mark pending slots clearly as <code>[fill in your real number]</code> until your capstone or OJT produces real receipts.</li>
  <li><strong>The adversary angle — integrity traps, social-engineering NDA leaks, and real operational lessons:</strong>
    <ul>
      <li><em>Bought "Amazon LP Scripts" &amp; Live AI Teleprompters (Cheating):</em> Some candidates buy pre-written behavioral templates or run hidden AI assistants listening to the interview call. Interviewers detect this within two follow-up questions: Layer 1 sounds polished, then Layer 2 ("what exact alternative did you reject?") and Layer 4 ("what edge case broke first?") trigger awkward pauses, eye-darting, and generic textbook jargon—resulting in an immediate integrity rejection. <strong>Defense:</strong> use AI <em>honestly before the interview</em> as a hostile sparring partner throwing 5-layer "why?" probes at your real stories, never during the interview itself.</li>
      <li><em>NDA / Confidentiality Fishing in Interviews:</em> Occasionally an interviewer (or an unethical recruiter) asks overly specific questions about internal architecture, client data, private IPs, or security gaps from your internship or school system. Sharing live credentials, private IP addresses, or confidential customer metrics violates NDA rules (see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Agile Teamwork 10.1</a>) and makes reputable Big-Tech interviewers distrust how you would protect <em>their</em> systems. <strong>Defense:</strong> describe the engineering shape, trade-offs, and sanitized operational metrics (downtime minutes, test counts, guardrails)—never IP addresses, keys, tokens, or unredacted customer names.</li>
      <li><em>Real public benchmark — GitLab.com database outage (31/01/2017, official postmortem published 10/02/2017):</em> When spam load caused replication lag and an engineer accidentally ran <code>rm -rf</code> on primary data—followed by five backup/recovery mechanisms failing before restoring from a 6-hour-old LVM snapshot—GitLab published a transparent, blameless postmortem focusing on systemic safeguards rather than blaming one engineer. That exact tone (own the mistake → state verified impact → fix the mechanism) is the gold standard for every Failure/Postmortem behavioral question.</li>
      <li><em>Sample operational receipts from <code>notes.example</code> (22/01/2026, 11–12/03/2026, 02/05/2026):</em> Every strong behavioral story in this lab ends with a <strong>mechanism</strong> rather than a promise to "be more careful": stale build missing <code>/api/v1/tags</code> (404) → automated post-deploy smoke-test gate; 11 desktop version bumps in 4.5 hours → single release script + workflow overwrite lock; dev/test leaving 64 junk files on production R2 + sending real bounced emails → mandatory storage/email sandbox outside production.</li>
    </ul>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Ending a Failure or Conflict story with "I learned to be more careful next time."</strong> "Being more careful" is a wish, not a mechanism—human memory degrades the next time you are tired at 11 PM. Big-Tech interviewers explicitly probe Layer 5 ("what systemic guardrail prevents this even if a brand-new intern makes the same mistake?"). Always point to a concrete mechanism: a smoke test, a pinned commit SHA, a CI gate, a sandbox default, or a written team agreement.</p></div>

<h3>How companies actually do this</h3>
<p>Grounded strictly in official hiring pages from Amazon (<code>amazon.jobs/content/en/how-we-hire/interviewing-at-amazon</code>, <code>leadership-principles</code>), Google (<code>google.com/about/careers/applications/how-we-hire</code>), Microsoft (<code>careers.microsoft.com/v2/global/en/hiring-tips</code>), Shopee (<code>careers.shopee.sg</code>), and Grab (<code>grab.careers</code>):</p>
<ul>
  <li><strong>Structured behavioral rubrics carry real weight—not a "warm-up chat":</strong> Across Big-Tech and top regional product companies, behavioral questions are scored against predefined competencies (such as Amazon's Leadership Principles or Google's structured behavioral/hypothetical evaluation) with written evidence submitted independently before debrief.</li>
  <li><strong>Independent write-ups before debrief prevent halo bias:</strong> Interviewers write down verbatim quotes, specific actions ("I" vs "we"), and follow-up probe depth before seeing each other's scores. In debrief, the panel checks whether your evidence is consistent across all rounds—which is why repeating stories, shifting facts, or failing Layer 2–3 probes shows up immediately.</li>
  <li><strong>Leveling flows directly from scope and durability of mechanisms:</strong> Interns and new grads are expected to demonstrate ownership of their own modules, honest debugging, receptiveness to feedback, and clean teamwork. Mid-level (SDE II / L4) candidates are expected to show ambiguity navigation, technical trade-offs backed by real measurements, cross-teammate alignment, and durable mechanisms that protect the team beyond one bug fix.</li>
  <li><strong>Official pages over forum rumors:</strong> Exact loop lengths, LP assignments per interviewer, and cooldown periods vary by role, location, and hiring season. Always verify current interview formats directly on the company's official career portal rather than trusting anonymous forum threads.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / OJT — "Tell me about a time a release or demo broke because of something you missed."</strong>
    <br /><em>Short sample answer:</em> "On 22/01/2026 on my self-operated site <code>notes.example</code>, production ran a stale partial build that did not mount <code>/api/v1/tags</code>, returning HTTP 404. I verified the running container against my latest commit, deployed the clean image, and rejected relying on manual spot-checks because I would skip routes when rushed. Instead, I added an automated post-deploy smoke test calling core GET routes that fails the release on any 404."
    <br /><em>Follow-up "why" question:</em> "Why did a stale partial build pass your build step in the first place, and what else could slip past a GET-only smoke test?"
    <br /><em>Common mistake:</em> Saying "we fixed the route and I will double-check next time" with zero diagnosis steps and no automated safeguard.</li>
  <li><strong>Fresher / New Grad — "Tell me about a time you investigated a bug where the obvious first hypothesis was wrong."</strong>
    <br /><em>Short sample answer:</em> "While testing LLM endpoints on <code>notes.example</code>, we hit <code>Upstream stream ended without a terminal response event</code> and nearly logged the model as broken. Before swapping models, I checked what else was running on the box and discovered a concurrent benchmark overlapping the same gateway. Re-running during a quiet window succeeded cleanly, so I made checking concurrent load a mandatory step before blaming upstream providers."
    <br /><em>Follow-up "why" question:</em> "How would you automate detecting load contention vs genuine upstream failure if traffic grew 10×?"
    <br /><em>Common mistake:</em> Jumping straight to "the third-party API was buggy" without showing how you isolated variables and proved the true root cause.</li>
  <li><strong>Mid-Level (1–2 years) — "Tell me about a time you pushed back on an existing workflow and changed how work was shipped."</strong>
    <br /><em>Short sample answer:</em> "On 23/01 and 26/01/2026, automatic deploy-on-push to <code>main</code> caused two deploys to race—triggering HTTP 500 when the DB schema lagged the new image, then container <code>Exited (137)</code> with orphans. Even though auto-deploy felt convenient, I argued convenience was costing production stability, removed push-triggered deploys, moved Docker builds from the 6 GB VPS to an 8-core/32 GB home build machine, and standardized one manual ordered deploy script."
    <br /><em>Follow-up "why" question:</em> "What trade-off did you accept by moving to a manual script, and when would you re-introduce automated CD?"
    <br /><em>Common mistake:</em> Framing the change as "the old way was dumb" instead of comparing concrete trade-offs and acknowledging the cost of the new approach.</li>
  <li><strong>Senior / 3+ years — "How do you prevent repeat operational mistakes across multiple contributors or automated tools?"</strong>
    <br /><em>Short sample answer:</em> "When concurrent desktop app releases on 11–12/03/2026 triggered 11 version bumps in 4.5 hours—leaving unpublished versions and a double-built release because GitHub Actions <code>concurrency:</code> queues rather than blocks—I built defense in depth: a single release script verifying no active run and no duplicate version, a post-build artifact checklist, plus a second workflow-level gate blocking overwrites of published versions. Similarly, in TaskHub, AI agents hold timed leases with heartbeats and a 60-second sweeper marks expired tasks <code>Blocked</code> and alerts owners."
    <br /><em>Follow-up "why" question:</em> "What happens if the 60-second sweeper itself stalls, or if two operators bypass your script and trigger the workflow manually?"
    <br /><em>Common mistake:</em> Relying on a single client-side check or team memo without server-side/workflow-level enforcement.</li>
</ol>

<h3>🛠 Course Project Milestone 7 — 12-Story Bank × Leadership Principles, Multi-Company Lenses &amp; 15-Min Sparring Kit</h3>
<p>In <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Lesson 0.8</a>, you chose your career track (A, B, C, D, or E) for <strong>Your Big-Tech Application Kit</strong>. Milestone 7 locks in the complete behavioral evidence engine of your kit—feeding directly into <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-1-neu-da-hoc-tieng-anh">Chapter 8 (Interviewing in English)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-4-mock-behavioral">Lesson 11.4 (Full English Behavioral Mock)</a>, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Lesson 12.1 (Full Application Kit)</a>.</p>

<table>
  <thead>
    <tr><th>Registered Track (from Lesson 0.8)</th><th>Core 12-Story Bank &amp; Flagship Cue Cards</th><th>Target Company Lenses &amp; Sparring Focus</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Track A — Backend / Fullstack New Grad</strong></td><td>12-story matrix mixing <code>notes.example</code> Express/PostgreSQL/Redis ops (<code>S01–S07</code>) + <code>LabFlow</code> API/team stories (<code>S11–S12</code>); ≥4 full L1–L5 Cue Cards</td><td>Amazon/AWS LPs + Shopee/Grab + 1 VN product company; 15-min sparring emphasizing Layer 2 trade-offs &amp; Layer 5 automated tests/gates</td></tr>
    <tr><td><strong>Track B — DevOps / SRE / Cloud</strong></td><td>12-story matrix highlighting VPS OOM/disk, deploy races, <code>22/01/2026</code> smoke test, <code>11–12/03/2026</code> release lock, <code>02/05/2026</code> sandbox; blameless postmortem tone</td><td>Amazon/AWS + Google SRE (<code>sre.google</code>) + Microsoft; 15-min sparring on incident ownership, mitigation-first thinking, and systemic mechanisms</td></tr>
    <tr><td><strong>Track C — Product AI / ML Engineer</strong></td><td>12-story matrix anchoring <code>notes.example</code> multi-provider LLM gateway/cost caps (<code>S09</code>), load vs model diagnosis &amp; fake-stream measurements (<code>S10</code>), <code>TaskHub</code> agent lease sweeper (<code>S08</code>), + <code>LabFlow</code> AI</td><td>Amazon + Google + Meta/NVIDIA/Grab; 15-min sparring on metric skepticism, cost frugality, and safe human-in-the-loop rollouts</td></tr>
    <tr><td><strong>Track D — International Remote / Relocation</strong></td><td>Full 12-story matrix + 4 Cue Cards written in concise spoken English (≤120s anchors at ~130 wpm) with explicit <code>[fill in]</code> / <code>[ASSUMPTION]</code> tags</td><td>3 target international employers from official career pages; 15-min recorded English sparring auditing clarity and zero jargon bloat</td></tr>
    <tr><td><strong>Track E — Custom (Self-Chosen)</strong></td><td>12 stories drawn strictly from your own verifiable projects/internships (≥8 verified receipts; pending slots marked <code>[fill in]</code>)</td><td>3 official target companies of your choice (zero forum hearsay); 8-slot non-repeat loop allocation + 15-min sparring patch log</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gates 1–2</span><span class="lz-t">12 Stories &amp; 16/16 LPs</span><span class="lz-d">Valid Track (A–E), ≥12 stories with ≥8 verified real receipts, full 16/16 Amazon LPs + 4 tension pairs, and official page verification confirmed.</span></div>
  <div class="lz-step"><span class="lz-k">Gates 3–4</span><span class="lz-t">Official Lenses &amp; L1–L5 Cards</span><span class="lz-d">≥3 target company lenses strictly from official URLs (0 forum hearsay), Conflict/Failure/Influence depth ≥2, and ≥4 flagship Cue Cards with full L1–L5 ≤120s.</span></div>
  <div class="lz-step"><span class="lz-k">Gates 5–6</span><span class="lz-t">Pivots, 8-Slot Plan &amp; Sparring</span><span class="lz-d">≥2 verified angle pivots (Jaccard &lt;0.35), 8 distinct story IDs for a 4-interviewer loop, and a ≥15-min recorded sparring session with ≥2 Cue Card patches.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 7</span><span class="lz-t">Truth &amp; NDA Hygiene</span><span class="lz-d">Zero fabricated user counts/percentages, zero leaked private IPs/API keys/client names, and explicit NDA hygiene sign-off.</span></div>
</div>

<p>Run the automated 7-gate validator <code>chay/pvbt-7-5-lab/05-milestone7-validator.mjs</code> directly against your own Milestone 7 JSON file with <code>node chay/pvbt-7-5-lab/05-milestone7-validator.mjs milestone7-pack.json</code> (if any gate fails, it lists every issue and exits with code <code>1</code>; running the script with no file argument executes its built-in self-test on <code>brokenSample</code> and <code>validSample</code>):</p>
<pre><code class="language-javascript">// chay/pvbt-7-5-lab/05-milestone7-validator.mjs (excerpt: 7-gate checks + CLI file runner)
import fs from 'node:fs';

const VALID_TRACKS = new Set(['A', 'B', 'C', 'D', 'E']);
const FAKE_OR_LEAK_RE = /&#92;b(50,?000&#92;s*users|10&#92;s*million&#92;s*users|99&#92;.99%&#92;s*uptime|100%&#92;s*bug-free|10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|sk-live-[a-z0-9]+)&#92;b/i;
const HEARSAY_RE = /(reddit&#92;.com|teamblind&#92;.com|glassdoor&#92;.com|quora&#92;.com)/i;

export function validateMilestone7(pack) {
  const issues = [];
  let passedChecks = 0;
  // Gate 1: Valid Track (A-E) + &gt;=12 stories + &gt;=8 verified real receipts
  // Gate 2: 16/16 official Amazon LPs + all 4 tension pairs + lpOfficialChecked=true
  // Gate 3: &gt;=3 official company lenses (0 forum hearsay) + Conflict/Failure/Influence depth &gt;=2
  // Gate 4: &gt;=4 flagship Cue Cards with full L1-L5 depth and estAnchorSec &lt;= 120
  // Gate 5: &gt;=2 distinct angle pivots (Jaccard &lt; 0.35) + 8-slot non-repeat loop plan
  // Gate 6: &gt;=15-min recorded sparring session + &gt;=2 Cue Card patches + I/we audit
  // Gate 7: Zero fabricated metrics/IPs/keys + ndaHygieneVerified=true
  return { passedChecks, totalChecks: 7, ok: passedChecks === 7 &amp;&amp; issues.length === 0, issues };
}

// CLI entrypoint: pass your JSON file path via process.argv[2] (exits 1 when !res.ok)
const packPath = process.argv[2];
if (packPath) {
  const pack = JSON.parse(fs.readFileSync(packPath, 'utf8'));
  const res = validateMilestone7(pack);
  if (!res.ok) {
    console.log(&#96;FAIL: &#36;{res.issues.length} issue(s) found (&#36;{res.passedChecks}/&#36;{res.totalChecks} checks passed) in &#36;{packPath}&#96;);
    process.exit(1);
  }
  console.log(&#96;PASS: &#36;{res.passedChecks}/&#36;{res.totalChecks} checks passed — Milestone 7 kit (&#36;{packPath}) is verified and ready for Chapter 8.&#96;);
}</code></pre>
<p>Real execution output of the built-in self-test <code>node chay/pvbt-7-5-lab/05-milestone7-validator.mjs</code> (no file argument; macOS arm64, Node.js v26.8.1). To check your own file, run <code>node chay/pvbt-7-5-lab/05-milestone7-validator.mjs milestone7-pack.json</code>:</p>
<div class="out">BROKEN SAMPLE: FAIL: 9 issue(s) found (0/7 checks passed)
  - Gate 1: track must be one of A, B, C, D, E
  - Gate 1: storyBank needs &gt;=12 stories (has 2)
  - Gate 1: at least 8 stories must carry verified real receipts (has 1)
  - Gate 2: must cover 16/16 official Amazon LPs (missing 14) and confirm official page check
  - Gate 3: need &gt;=3 official company lenses (no forum hearsay) and &gt;=2 stories each in Conflict, Failure, and Influence
  - Gate 4: need &gt;=4 flagship Cue Cards with full L1-L5 depth and &lt;=120s anchor (has 0)
  - Gate 5: need &gt;=2 verified angle pivots (Jaccard &lt; 0.35) and an 8-slot non-repeat loop allocation
  - Gate 6: need &gt;=15-min recorded sparring session, &gt;=2 Cue Card patches, and I/we ownership audit
  - Gate 7: remove fabricated metrics/leaked IPs/keys and verify NDA hygiene
VALID SAMPLE: PASS: 7/7 checks passed — Milestone 7 kit is verified and ready for Chapter 8.</div>

<div class="callout ok"><p><strong>🎯 Milestone 7 Done when:</strong></p>
<ul>
  <li>Your repository folder <code>milestone-7-behavioral/</code> contains your 12-story × LP × multi-company matrix, ≥4 flagship 1-page L1–L5 Cue Cards, ≥2 distinct angle-pivot notes, an 8-slot non-repeat loop allocation sheet, and a ≥15-minute recorded sparring session with your Cue Card patch log.</li>
  <li>Running <code>node chay/pvbt-7-5-lab/05-milestone7-validator.mjs milestone7-pack.json</code> on your own file prints <code>PASS: 7/7 checks passed</code> (and exits with code <code>0</code>; any failing gate prints the issue list and exits non-zero).</li>
  <li>Every story uses verified receipts from your real projects, pending capstone/OJT metrics are explicitly tagged <code>[fill in]</code>, and zero fabricated user counts or leaked secrets appear anywhere.</li>
</ul>
<p><strong>Submit:</strong> Commit/tag <code>milestone-7</code> in your interview-prep repo, save your validator screenshot, and proceed to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-6-quiz">Lesson 7.6 (Chapter 7 Quiz)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-1-neu-da-hoc-tieng-anh">Chapter 8 (Interviewing in English)</a>, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-4-mock-behavioral">Lesson 11.4 (Behavioral Mock)</a>. You can also track your progression on the <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a>, or <a href="/roadmap/ai-engineer">AI Engineer</a> roadmaps.</p></div>

<h3>✅ Reference solutions (attempt first, read after)</h3>
<p>Compare your fixes against these reference solutions <em>only after</em> attempting both starter files yourself.</p>

<h4>Part 1 — Hand-Verified Math + Fixed Python/NumPy Calibration &amp; Non-Repeat Loop Simulation</h4>
<p>Before reading the NumPy code, verify the two core formulas by hand using tiny numbers (remember: these weights and thresholds are a <em>hypothetical self-practice model</em> for intuition, not an official company scoring formula):</p>
<ul>
  <li><strong>Formula A — Cosine Alignment vs Raw Dot Product (exposing buzzword padding):</strong>
    <br /><em>Everyday intuition:</em> Imagine aiming a flashlight at a target sign on a wall. A raw dot product rewards a giant floodlight shining everywhere at once (buzzword padding), even if most of its light misses the target; cosine similarity measures only <em>how tightly the beam points at the target</em>, regardless of how loudly you talk.
    <br /><em>Small hand calculation:</em> Target company lens <code>c = [1, 4, 1, 2]</code> (length <code>‖c‖ = √(1² + 4² + 1² + 2²) = √22 ≈ 4.6904</code>).
    <br />— Focused story <code>s₁ = [1, 3, 1, 1]</code>: dot product <code>s₁ · c = 1×1 + 3×4 + 1×1 + 1×2 = 16.0</code>; length <code>‖s₁‖ = √(1 + 9 + 1 + 1) = √12 ≈ 3.4641</code>; cosine <code>16.0 / (3.4641 × 4.6904) = 16.0 / 16.2481 ≈ 0.9847</code>.
    <br />— Bloated buzzword story <code>s₂ = [4, 4, 4, 4]</code>: dot product <code>s₂ · c = 4×1 + 4×4 + 4×1 + 4×2 = 32.0</code> (looks 2× bigger!); length <code>‖s₂‖ = √(16 + 16 + 16 + 16) = √64 = 8.0000</code>; cosine <code>32.0 / (8.0000 × 4.6904) = 32.0 / 37.5233 ≈ 0.8528</code>.
    <br /><em>Standard notation:</em> <code>cos(θ) = (Σ sᵢ · cᵢ) / (√(Σ sᵢ²) · √(Σ cᵢ²))</code>, where <code>sᵢ</code> is the story's emphasis on axis <code>i</code> and <code>cᵢ</code> is the company lens weight on axis <code>i</code>.</li>
  <li><strong>Formula B — Weighted Behavioral Signal + Veto Floor:</strong>
    <br /><em>Everyday intuition:</em> A safety inspection for an airplane does not pass just because the paint, seats, and food score 4/4 while the landing gear scores 1/4.
    <br /><em>Small hand calculation:</em> Practice weights <code>w = [0.20, 0.25, 0.20, 0.15, 0.20]</code> on <code>CandA = [3.5, 3.5, 1.0, 3.5, 3.5]</code>: <code>S = 0.20(3.5) + 0.25(3.5) + 0.20(1.0) + 0.15(3.5) + 0.20(3.5) = 0.70 + 0.875 + 0.20 + 0.525 + 0.70 = 3.000</code>. Because <code>factIntegrity = 1.0 ≤ 1.0</code>, the veto gate overrides <code>3.000</code> to <code>NO_HIRE_VETO</code>.</li>
</ul>

<pre><code class="language-python"># chay/pvbt-7-5-lab/03-solution-behavioral-math-and-calibration.py (key functions)
import numpy as np

SIGNAL_WEIGHTS = np.array([0.20, 0.25, 0.20, 0.15, 0.20], dtype=float)
SIGNAL_KEYS = ("ownership", "probeDepth", "factIntegrity", "conflictMaturity", "mechanism")

def calibrated_candidate_score(dims):
    vec = np.array([dims[k] for k in SIGNAL_KEYS], dtype=float)
    weighted = float(np.dot(SIGNAL_WEIGHTS, vec))
    vetoes = []
    if dims["factIntegrity"] &lt;= 1.0:
        vetoes.append("VETO_FACT_INTEGRITY_BREACH")
    if dims["ownership"] &lt;= 1.0:
        vetoes.append("VETO_WE_ONLY_NO_OWNERSHIP")
    if dims["probeDepth"] &lt;= 1.0:
        vetoes.append("VETO_COLLAPSED_AT_LAYER_2")
    verdict = "NO_HIRE_VETO" if vetoes else ("STRONG_HIRE" if weighted &gt;= 3.4 else ("HIRE" if weighted &gt;= 2.8 else "NO_HIRE"))
    return {"weighted": round(weighted, 4), "vetoes": vetoes, "verdict": verdict}

def cosine_alignment(story_vec, company_lens):
    s, c = np.array(story_vec, dtype=float), np.array(company_lens, dtype=float)
    ns, nc = float(np.linalg.norm(s)), float(np.linalg.norm(c))
    return 0.0 if (ns == 0.0 or nc == 0.0) else float(np.dot(s, c) / (ns * nc))

def max_bipartite_non_repeat(slots, story_to_tags):
    adj = {i: [sid for sid, tags in story_to_tags.items() if tag in tags] for i, tag in enumerate(slots)}
    match_story = {}
    def dfs(slot_idx, visited):
        for sid in adj[slot_idx]:
            if sid in visited:
                continue
            visited.add(sid)
            if sid not in match_story or dfs(match_story[sid], visited):
                match_story[sid] = slot_idx
                return True
        return False
    return sum(1 for i in range(len(slots)) if dfs(i, set())), len(slots)</code></pre>
<p>Real output of <code>.venv/bin/python chay/pvbt-7-5-lab/03-solution-behavioral-math-and-calibration.py</code> (measured on authoring machine: macOS arm64, Python 3.14.6, NumPy 2.5.2, single run on synthetic loops with <code>seed=42</code> — your machine's timing will differ):</p>
<div class="out">=== FIXED BEHAVIORAL MATH &amp; CALIBRATION AUDIT (7.1–7.4) ===
1. Calibration (weighted+veto): CandA=3.0 NO_HIRE_VETO ['VETO_FACT_INTEGRITY_BREACH']
   CandB=3.1 HIRE | CandC=3.77 STRONG_HIRE
2. Lens Alignment: RawDot focused=16.0 &lt; bloated=32.0 (misleading!)
   Cosine focused=0.9847 &gt; bloated=0.8528 (delta=+0.1319, exposes buzzword padding!)
3. Bank Balance: Unbalanced-6 mean=3.37 weakest=('Failure', 0) ready=False
   Balanced-12 mean=3.6833 std=0.2021 weakest=('Conflict', 4) ready=True
4. Non-Repeat 8-Slot Loop Simulation (3,000 synthetic loops, seed=42):
   Bank-6           [........................] clean=  0.0% | avg_distinct=5.4/8
   Bank-9           [###.....................] clean= 10.5% | avg_distinct=6.5/8
   Bank-12 (1-bott) [###################.....] clean= 77.2% | avg_distinct=7.77/8
   Bank-12 (bal&gt;=2) [########################] clean=100.0% | avg_distinct=8.0/8
OK 10/10 assertions passed in 196.11 ms</div>
<p>Look closely at Line 4 of the ASCII chart: even with 12 stories, leaving a <em>single</em> 1-story bottleneck (where both <code>Hire and Develop the Best</code> and <code>Strive to be Earth's Best Employer</code> depend solely on <code>S11</code>) drops clean non-repeat loops to <code>77.2%</code>. Adding just one backup mapping per LP so every LP has depth ≥ 2 eliminates the bottleneck and pushes clean 8-slot non-repeat coverage to <code>100.0%</code>!</p>

<h4>Part 2 — Fixed Node.js 5-Layer Probe, LP Pivot Jaccard, Fact Invariance &amp; 4-Interviewer Debrief Engine</h4>
<p>Notice how <code>04-solution-loop-debrief-and-guardrails.mjs</code> enforces all four text and debrief gates deterministically on the fresh <code>22/01/2026</code> smoke-test story and <code>notes.example</code> LLM load diagnosis:</p>
<pre><code class="language-javascript">// chay/pvbt-7-5-lab/04-solution-loop-debrief-and-guardrails.mjs (key functions)
export function auditStoryDraft(draft) {
  const wordCount = draft.text.trim().split(/&#92;s+/).filter(Boolean).length;
  const estSec = Math.round((wordCount / 130) * 60);
  const iCount = (draft.text.match(/&#92;b(I|my|myself)&#92;b/g) ?? []).length;
  const weCount = (draft.text.match(/&#92;b(we|our|ourselves)&#92;b/gi) ?? []).length;
  const iRatio = iCount + weCount === 0 ? 0 : Number((iCount / (iCount + weCount)).toFixed(2));
  // Checks anchor length (90-260 words), iRatio &gt;= 0.60, all 5 probe layers, and zero IP/API-key/password leaks
}

export function auditLpPivot(angle1, angle2) {
  const sloganRe = /&#92;b(i showed|i demonstrated|i embodied)&#92;s+(dive deep|ownership|customer obsession|insist on the highest standards|bias for action)&#92;b/i;
  const overlap = jaccardOverlap(angle1, angle2);
  const flags = [];
  if (sloganRe.test(angle1) || sloganRe.test(angle2)) flags.push('SLOGAN_NAME_DROPPING');
  if (overlap &gt;= 0.35) flags.push(&#96;HIGH_ANGLE_OVERLAP(&#36;{overlap})&#96;);
  return { jaccard: overlap, flags, status: flags.length === 0 ? 'PASS_DISTINCT_ANGLES' : 'FAIL_PIVOT' };
}

export function scoreBehavioralDebrief(panel) {
  // Counts cross-interviewer story repeats and applies 3 fatal vetoes (FACT_DRIFT, SECRET_OR_BLAME, SHALLOW_L2_COLLAPSE)
}</code></pre>
<p>Real output of <code>node chay/pvbt-7-5-lab/04-solution-loop-debrief-and-guardrails.mjs</code> (measured on authoring machine: macOS arm64, Node.js v26.8.1, single run):</p>
<div class="out">=== FIXED LOOP DEBRIEF &amp; GUARDRAILS AUDIT (7.1–7.4) ===
Fix A (5-Layer+Secrets): BadDraft=BLOCKED_SECRET_LEAK (iRatio=0, layers=1/5, flags=8)
   GoodDraft=BIG_TECH_READY (words=139, ~64s, iRatio=1, layers=5/5, flags=NONE)
Fix B (LP Pivot): BadClone=FAIL_PIVOT (jaccard=0.7692, flags=SLOGAN_NAME_DROPPING,HIGH_ANGLE_OVERLAP(0.7692))
   GoodPivot=PASS_DISTINCT_ANGLES (jaccard=0.0426 &lt; 0.35, flags=NONE)
Fix C (Fact+Sources): BadReframe=FAIL_INTEGRITY (invariant=false, flags=FACT_DRIFT_UNVERIFIED_NUMBERS(50000,99.99)|BUZZWORD_CLAIM|TIER3_FORUM_HEARSAY(2)|INSUFFICIENT_OFFICIAL_SOURCES(0))
   GoodReframe=PASS_FACT_AND_SOURCE_CLEAN (invariant=true, official=3, hearsay=0)
Fix D (4-Int Debrief): CandA avg=2.88 -&gt; NO_HIRE_VETO (VETO_FACT_DRIFT(Int-4 (BR)), FLAG_REPEATED_STORY(S03))
   CandB avg=3.08 distinct=4/4 -&gt; HIRE | CandC avg=3.7 distinct=4/4 -&gt; STRONG_HIRE
Stress test: 5,000 debrief audits completed (vetoes=5000/5000) in 7.65 ms
OK 10/10 assertions passed</div>

<h4>Part 3 — Complete 1-Page Cue Card &amp; 15-Minute Sparring Template (for your real Milestone 7 folder)</h4>
<p>Use this exact 1-page Cue Card format for every flagship story in <code>milestone-7-behavioral/cue-cards/</code> (printed template for your own Markdown notes—not executed by Node/Python; all behavior rules are already verified in Demo <code>04</code> above):</p>
<pre><code class="language-text">STORY ID: S03 — Post-Deploy Smoke-Test Gate after Stale Build 404 (notes.example, 22/01/2026)
LPs: Insist on the Highest Standards (primary) · Customer Obsession · Dive Deep · Deliver Results
Company Lenses: Amazon (Standards/Mechanism) · Google (Structured Diagnosis) · Shopee/Grab (Release Reliability)

[L1 — 65s STAR Anchor (~135 words, I-owned, NO leaked IPs/keys)]
  S: On 22/01/2026 on notes.example, production served a stale partial build missing /api/v1/tags (HTTP 404).
  T: As sole operator, restore the route fast and ensure stale builds can never slip through silently again.
  A: Verified running container vs Git commit -&gt; swapped clean image -&gt; rejected manual spot-checks -&gt; added automated GET smoke test failing any deploy on 404.
  R: Stale unmounted-route deploys are caught immediately before declaring release success.

[L2 — Rejected Alternative &amp; Trade-off]
  Rejected: Manual browser checklist after deploy (breaks when tired) &amp; full E2E UI suite on every swap (too slow for fast hotfix).
  Accepted trade-off: Lightweight GET smoke-test gate catches unmounted routes in seconds, though POST/auth flows still need separate integration tests.

[L3 — Verifiable Receipts (Fact Vault)]
  Date: 22/01/2026 | Route: /api/v1/tags | Status: HTTP 404 | Artifact: post-deploy smoke-test script in deploy pipeline.

[L4 — Friction / Edge Case]
  What if a GET route returns 200 with stale HTML or empty JSON? Add status + basic payload shape assertions on critical endpoints.

[L5 — Durable Mechanism &amp; 10x Scale]
  Mechanism: Mandatory post-deploy gate in the single deploy script. At 10x scale (multi-instance): wire into load-balancer readiness probes + automated canary rollback.</code></pre>

<h3>🚀 Stretch challenges</h3>
<ol>
  <li><strong>Eliminate a second bottleneck in Python (<code>03</code>):</strong> Suppose Interviewer 4 is a Bar Raiser who asks <em>two</em> follow-up stories inside one round (increasing loop slots from <code>k_slots = 8</code> to <code>k_slots = 10</code>). Update <code>k_slots</code> in <code>03-solution-behavioral-math-and-calibration.py</code> and measure whether your balanced 12-story bank still clears 95% zero-repeat loops—and if not, identify which LP needs a third backup story.</li>
  <li><strong>Add a "Humblebrag &amp; Blame-Shift" detector in Node.js (<code>04</code>):</strong> Extend <code>auditStoryDraft</code> in <code>04-solution-loop-debrief-and-guardrails.mjs</code> with regex rules that flag classic behavioral red flags such as <code>"my biggest weakness is I work too hard"</code>, <code>"my teammate was lazy"</code>, or <code>"nothing went wrong"</code>, and add a unit assertion proving the linter rejects them.</li>
  <li><strong>Record a live 15-minute English sparring round:</strong> Hand a classmate (or an AI sparring prompt used honestly <em>before</em> interviews) your <code>S03</code> Cue Card above and instruct them to interrupt your L1 anchor at 60 seconds with five rapid "why?" questions. Time each answer (target 30–45 seconds per follow-up) and log at least 2 patches directly onto your Cue Card.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run both buggy starter scripts (<code>chay/pvbt-7-5-lab/01-starter-behavioral-math-and-calibration.py</code> and <code>02-starter-loop-debrief-and-guardrails.mjs</code>) and list all 4 quantitative bugs and 4 text/debrief bugs they reveal.</li>
    <li>In <code>03-solution-behavioral-math-and-calibration.py</code>, keep <code>s_focused = [1.0, 3.0, 1.0, 1.0]</code> intact so you do not break the two cosine assertions at the bottom of <code>main()</code> (overwriting <code>s_focused</code> directly drops <code>cos_f</code> to <code>~0.5380 &lt; cos_b</code> and raises <code>AssertionError: Cosine hand-check mismatch</code>). Instead, compute the cosine similarity of a misaligned story <code>[4.0, 1.0, 1.0, 1.0]</code> against <code>lens = [1.0, 4.0, 1.0, 2.0]</code> by hand first (<code>dot = 11</code>, <code>&#8741;s&#8741; = &#8730;19</code>, <code>&#8741;c&#8741; = &#8730;22</code> → <code>~0.5380</code>), then add one extra print line <code>print("Misaligned:", round(cosine_alignment([4.0, 1.0, 1.0, 1.0], lens), 4))</code> inside <code>main()</code> (or restore <code>s_focused</code> right after comparing the printed value) and run the script to verify your hand math matches NumPy while all 10 assertions stay green.</li>
    <li>In <code>04-solution-loop-debrief-and-guardrails.mjs</code>, add a fourth debrief panel <code>panelD</code> where all 4 interviewers score <code>3.6</code> on 4 distinct stories, except Interviewer 2 flags <code>veto: 'SECRET_OR_BLAME'</code> (simulating a candidate blaming a teammate or leaking a client secret), and assert <code>scoreBehavioralDebrief(panelD).decision === 'NO_HIRE_VETO'</code>.</li>
    <li>Create your own <code>milestone7-pack.json</code> (valid JSON following the <code>validSample</code> schema in <code>05-milestone7-validator.mjs</code>), replace every field with your real Track A–E Milestone 7 stories, official target company URLs, Cue Cards, angle pivots, and sparring record, and run <code>node chay/pvbt-7-5-lab/05-milestone7-validator.mjs milestone7-pack.json</code> (intentionally break one field first to verify it reports <code>FAIL</code> and exits non-zero, then fix it to pass all 7 gates).</li>
  </ol>
  <p><strong>Done when:</strong> <code>03-solution-behavioral-math-and-calibration.py</code> prints <code>OK 10/10 assertions passed</code>, <code>04-solution-loop-debrief-and-guardrails.mjs</code> prints <code>OK 10/10 assertions passed</code> (including your new <code>SECRET_OR_BLAME</code> veto test), and <code>node chay/pvbt-7-5-lab/05-milestone7-validator.mjs milestone7-pack.json</code> prints <code>PASS: 7/7 checks passed</code> on your own Milestone 7 pack before taking <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-6-quiz">Lesson 7.6 (Chapter 7 Quiz)</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">5-Layer Behavioral Probing</span><span class="v">The progressive questioning ladder (STAR anchor → rejected alternatives → verifiable receipts → friction/edge cases → durable mechanism at 10× scale) that exposes rehearsed scripts.</span></div>
  <div class="kv"><span class="k">Behavioral Veto (Fatal Flag)</span><span class="v">A disqualifying signal in debrief—such as fabricated metrics, NDA/secret leaks, blame-shifting, or collapse at Layer 2—that overrides a high numerical average.</span></div>
  <div class="kv"><span class="k">Fact Invariance</span><span class="v">The discipline of locking verified dates, error codes, and operational receipts unchanged while reframing emphasis across different company culture lenses.</span></div>
  <div class="kv"><span class="k">Cosine Lens Alignment</span><span class="v">Normalized vector similarity cos(θ) = (s·c)/(‖s‖·‖c‖) that measures true directional fit to a company's priorities without rewarding buzzword padding.</span></div>
  <div class="kv"><span class="k">Angle-Pivot Jaccard Overlap</span><span class="v">The ratio |A ∩ B| / |A ∪ B| of shared content words between two LP pivots of the same story; keeping it below 0.35 ensures genuinely distinct angles.</span></div>
  <div class="kv"><span class="k">Bipartite Non-Repeat Loop Matching</span><span class="v">Assigning K distinct stories from your bank to K behavioral slots across 4 interviewers so no story is repeated in debrief and no 1-story bottleneck stalls the loop.</span></div>
  <div class="kv"><span class="k">1-Page Cue Card</span><span class="v">A compact bulleted memory sheet storing your ≤2-minute STAR anchor, hard receipts, rejected alternatives, and systemic mechanism—replacing brittle memorized essays.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Flat averages and independent LP checklists create a dangerous behavioral mirage—in a real 4-interviewer debrief, one fabricated number, secret leak, or repeated shallow story overrides three strong rounds.</li>
  <li>Every flagship story must survive 5-layer probing with a crisp ≤2-minute anchor, ≥60% <code>"I"</code> ownership, zero NDA/credential leaks, and a concrete systemic <em>mechanism</em> (not "I will be more careful").</li>
  <li>When rotating one sample incident across multiple Amazon Leadership Principles (such as the <code>22/01/2026</code> smoke-test story), shift the decision lens cleanly (Jaccard &lt; 0.35) and never name-drop LP slogans.</li>
  <li>Reframing for Google, Microsoft, Apple, Meta, NVIDIA, Shopee, or Grab must rely strictly on Tier-1 official career pages and preserve strict Fact Invariance—cosine alignment rewards focus, not buzzword bloat.</li>
  <li>A balanced 12-story bank with depth ≥ 2 per core cluster and per LP eliminates single-story bottlenecks (lifting simulated 8-slot non-repeat coverage from <code>77.2%</code> to <code>100.0%</code>).</li>
  <li>Lock in <strong>Course Project Milestone 7</strong> with <code>PASS: 7/7 checks passed</code> before moving on to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-6-quiz">Lesson 7.6 (Chapter 7 Quiz)</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-1-neu-da-hoc-tieng-anh">Chapter 8 (Interviewing in English)</a>.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon (Official)</span><span class="lc-sub">Official guidance on STAR-structured behavioral interviewing, follow-up probing, and how Amazon evaluates real-world examples.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Leadership Principles (Official Verbatim Text)</span><span class="lc-sub">Always cross-check exact wording of all 16 Leadership Principles directly on this official page before finalizing your Milestone 7 matrix.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire (Official)</span><span class="lc-sub">Official overview of Google's structured behavioral and hypothetical interviews, independent scoring, and hiring committee review.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Tips (Official)</span><span class="lc-sub">Official interview preparation advice from Microsoft emphasizing learning mindset, collaboration, and concrete impact.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers Singapore (Official)</span><span class="lc-sub">Official regional product-company hiring portal to verify current engineering roles and team culture directly.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grab Careers (Official)</span><span class="lc-sub">Official hiring portal for Grab engineering roles across Southeast Asia—use Tier-1 pages rather than forum rumors.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture (Official)</span><span class="lc-sub">The gold-standard reference for blameless failure analysis and systemic follow-up mechanisms in behavioral interviews.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Official Postmortem of Database Outage (31/01/2017)</span><span class="lc-sub">A real public benchmark showing how to own a severe operational mistake honestly, report verified impact, and ship durable safeguards.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.5 · Lab &amp; Mốc dự án 7</span>
<h2>Kiểm toán Vòng Loop Behavioral 4 Phỏng vấn viên qua Hỏi xoáy 5 tầng, 16 Leadership Principles, Lăng kính Văn hoá &amp; Toán Debrief Kho 12 chuyện — và chốt Mốc dự án 7</h2>
<p class="lead">Kể trọn một câu chuyện STAR một mình trước gương lúc nào cũng thấy trôi chảy — cho tới khi một vòng tuyển Big Tech hoặc công ty khu vực gồm 4 phỏng vấn viên gộp cả bốn trụ cột của Chương 7 vào cùng một phòng tổng hợp điểm (debrief): một ứng viên trung bình cộng 3,00 vẫn bị phủ quyết vì bịa đúng một con số người dùng, một kho chuyện "phủ 100%" lại lặp nguyên một sự cố trước ba phỏng vấn viên khác nhau, phép tích vô hướng thô thưởng điểm cho bài nói nhồi từ khoá sáo rỗng thay vì bài tập trung đúng lăng kính hãng, còn một bản nháp bốn dòng lại làm lộ cả địa chỉ IP nội bộ lẫn API token. Trong bài lab này, bạn sẽ chạy, phơi bày và sửa trọn hai bộ kiểm toán behavioral bị cài lỗi bằng Python/NumPy và Node.js trên dữ liệu mẫu của notes.example<code></code>, <code>TaskHub</code> và <code>LabFlow</code>, rồi chốt <strong>Mốc dự án 7</strong> qua cổng kiểm tự động 7 chốt.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2 (STAR)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">2.3 (Sự cố)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-1-nhom">3.1 (Làm nhóm &amp; Xung đột)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-2-ap-luc">3.2 (Áp lực &amp; Sai lầm)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-4-ngan-hang">3.4 (Ngân hàng 30 câu)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4 (Postmortem)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">10.1 (NDA)</a>, <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Nâng cấp bản thân 3.4</a>, <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-4-4-phan-bien-ky-thuat">4.4</a> và <a href="/courses/huong-dan-ct-work/learn?lessonSlug=ctw-11-ai-agent-tich-hop">Hướng dẫn CT Work 11 (AI Agent)</a>: bạn đã nắm khung STAR nền tảng, thói quen nói "em" thay vì "nhóm", cách kể sự cố không đổ lỗi và ranh giới bảo mật NDA. Bài lab này không giảng lại phần nền đó mà tổng hợp trọn bốn bài dạy Chương 7 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-1-neu-da-hoc-star">7.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">7.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">7.3</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">7.4</a>) vào một ca mô phỏng hội đồng debrief 4 phỏng vấn viên và chốt Mốc dự án 7.</p></div>
<p class="note-ct">Phần toán vector chuyên sâu và quy trình điều phối sự cố quy mô lớn bạn sẽ học kỹ thêm ở các khoá đang soạn <a href="/courses/math-for-ml">Math for ML</a> và <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, còn kỹ năng nói trọn bộ câu chuyện này bằng tiếng Anh mở ngay sau chương này ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-1-neu-da-hoc-tieng-anh">Chương 8</a> (kèm khoá đã soạn <a href="/courses/tieng-anh-ky-thuat-di-lam">Tiếng Anh kỹ thuật đi làm</a>). Mọi kiến thức để dựng và kiểm toán bộ hồ sơ behavioral chuẩn big tech đều tự đủ ngay trong bài này.</p>

<h3>1. Bối cảnh &amp; bài toán lab: vì sao luyện STAR rời rạc dễ gãy trong phòng tổng hợp điểm 4 phỏng vấn viên</h3>
<p>Hãy tưởng tượng một vòng tuyển behavioral (phỏng vấn hành vi) của big tech giống như vòng chung kết nấu ăn có bốn giám khảo chấm bốn món riêng biệt — khai vị, súp, món chính, tráng miệng — rồi đóng cửa ngồi họp chung để đối chiếu phiếu chấm. Tập nấu một món ở nhà thấy rất ổn, nhưng nếu bạn bưng đúng một đĩa cơm chiên cho ba giám khảo, rắc tiêu thật dày để che món nấu nhạt, hay khai nguyên liệu lấy từ nông trại bạn chưa từng tới, cả hội đồng nhận ra sự vênh nhau ngay giây đầu tiên đặt bốn phiếu lên bàn.</p>
<p>Để bài lab tươi mới và không lặp lại ví dụ trọng tâm của bốn bài trước trong Chương 7 (kịch bản 5 tầng trên cổng LLM và hiệu chỉnh vụ <code>02/05/2026</code> ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-1-neu-da-hoc-star">7.1</a>, xoay 3 góc vụ app desktop <code>11–12/03/2026</code> ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">7.2</a>, xoay lăng kính văn hoá vụ 19 commit <code>15/04/2026</code> ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">7.3</a>, và đấu tập hỏi xoáy vụ VPS OOM/đầy đĩa <code>S04</code> ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">7.4</a>), bài lab này chọn hai câu chuyện vận hành mẫu mới mẻ của <code>notes.example</code> làm trung tâm kiểm toán:</p>
<ul>
  <li><strong>Ca thật mới A — <code>S03</code> (22/01/2026 bản build cũ thiếu <code>/api/v1/tags</code> 404 → cửa kiểm smoke-test sau deploy):</strong> Production chạy nhầm một bản build cũ dựng dở không gắn route <code>/api/v1/tags</code> khiến API trả HTTP 404. Thay vì hứa "lần sau mở trình duyệt bấm thử kỹ hơn", bạn gắn thêm cửa kiểm tự động (smoke-test) gọi các route GET cốt lõi ngay sau tráo container và coi deploy hỏng nếu bất kỳ route nào trả 404.</li>
  <li><strong>Ca thật mới B — <code>S10</code> (chẩn đoán lỗi rớt stream LLM do tải chồng &amp; ngưỡng Cloudflare 524):</strong> Lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị ghi oan là "model hỏng" cho tới khi bạn kiểm các tiến trình chạy cùng lúc và phát hiện có phép đo khác chạy chồng, bên cạnh đo thật "stream giả" xả cả trăm mẩu trong cùng 1 ms và ngưỡng Cloudflare cắt request quá ~100–125 giây (HTTP 524).</li>
</ul>
<p>Một ứng viên chuẩn bị cho vòng loop 4 phỏng vấn viên (mô phỏng theo trang tuyển dụng chính thức của Amazon, Google, Microsoft, Shopee và Grab) đã tự viết hai script tự kiểm — một bản Python/NumPy và một bản Node.js — nhìn bề mặt đều báo xanh <code>HIRE / PASS / READY</code> nhưng giấu sẵn <strong>8 lỗi behavioral chí mạng</strong> (4 lỗi toán/hiệu chỉnh và 4 lỗi nội dung/debrief). Nhiệm vụ của bạn là chạy cả hai bản lỗi, phơi bày từng ảo giác bằng con số thật, vá trọn bốn trụ cột Chương 7, rồi kiểm duyệt <strong>Mốc dự án 7</strong> của chính mình qua cổng kiểm tự động 7 chốt.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trụ cột 7.1</span><span class="lz-t">Hỏi xoáy 5 tầng &amp; Sở hữu</span><span class="lz-d">Giữ mỏ neo ≤2 phút, tỉ lệ "em" ≥60%, đủ 5 tầng đào sâu (STAR → phương án loại → biên lai → lỗi biên → cơ chế bền vững) và 0 rò bí mật.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 7.2</span><span class="lz-t">16 LP &amp; Xoay góc tách biệt</span><span class="lz-d">Cấm đọc khẩu hiệu tên LP, kiểm góc xoay đạt Jaccard &lt;0,35 và chứng minh bằng cặp ghép hai phía vì sao nút thắt 1 chuyện làm vỡ loop 8 khe.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 7.3</span><span class="lz-t">Bất biến Sự thật &amp; Cosin</span><span class="lz-d">Chặn bịa số và tin đồn diễn đàn Tầng 3, thay tích vô hướng thô bằng độ tương đồng cosin để bài nhồi từ khoá không thắng được bài xoay góc chuẩn.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 7.4</span><span class="lz-t">Kho cân bằng &amp; Debrief 3 Veto</span><span class="lz-d">Bắt buộc độ sâu ≥2 ở từng cụm Xung đột/Thất bại/Ảnh hưởng, bắt lặp chuyện giữa các phỏng vấn viên và siết 3 điểm liệt (VETO) trong hội đồng.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Kho Biên lai Sự thật (Fact Vault)</span><span class="lz-v">Dữ kiện bất biến từ <code>notes.example</code>, <code>TaskHub</code> và <code>LabFlow</code> (ngày tháng, mã HTTP, số commit, cấu hình) — mọi ô đồ án chưa xong ghi rõ <code>[điền số thật]</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Thẻ Nhắc 1 trang 5 tầng (Cue Cards)</span><span class="lz-v">Thẻ gọn giữ mỏ neo Tầng 1 ≤120 giây nhưng nạp sẵn Tầng 2 phương án đã loại, Tầng 3 biên lai cứng, Tầng 4 lỗi biên và Tầng 5 cơ chế bền vững.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · 16 LP &amp; Lăng kính Đa hãng</span><span class="lz-v">Phủ đủ 16/16 Amazon Leadership Principles + 4 cặp đối lập, cùng lăng kính Google, Microsoft, Apple, Meta, NVIDIA, Shopee, Grab bám chặt trang chính thức Tầng 1.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Bộ xếp lịch Không lặp Vòng Loop</span><span class="lz-v">Thuật toán cặp ghép hai phía bảo đảm 4 phỏng vấn viên × 2 khe = 8 câu chuyện riêng biệt, không lặp chuyện và không kẹt nút thắt 1 chuyện.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Hiệu chỉnh Hội đồng &amp; 3 Điểm liệt</span><span class="lz-v">Phiếu chấm độc lập theo sở hữu, độ sâu hỏi xoáy, trung thực dữ kiện, độ chín xung đột và cơ chế — nơi bịa số, lộ NDA hay gãy Tầng 2 kéo thẳng <code>NO_HIRE_VETO</code>.</span></div>
</div>

<h3>2. Yêu cầu bắt buộc (5 đầu việc cần hoàn thành)</h3>
<ol>
  <li><strong>Đầu việc 1 — Vá bộ kiểm toán Hiệu chỉnh, Cosin Lăng kính &amp; Cạn chuyện Vòng Loop (Python + NumPy):</strong> Sửa đủ 4 lỗi trong <code>01-starter-behavioral-math-and-calibration.py</code> thành <code>03-solution-behavioral-math-and-calibration.py</code>:
    <ul>
      <li><em>Vá 1 (7.1 — Điểm trọng số + Sàn 3 điểm liệt):</em> Thay trung bình cộng (đã chấm <code>CandA = 3,0 HIRE</code> dù <code>factIntegrity = 1,0</code>) bằng thang luyện tập 5 trục có trọng số kèm 3 điểm liệt cứng (<code>factIntegrity ≤ 1,0</code>, <code>ownership ≤ 1,0</code>, <code>probeDepth ≤ 1,0</code>) để hạ ngay <code>CandA</code> xuống <code>NO_HIRE_VETO</code> trong khi giữ <code>CandB (3,1 HIRE)</code> và <code>CandC (3,77 STRONG_HIRE)</code>.</li>
      <li><em>Vá 2 (7.3 — Cosin Lăng kính so với Tích vô hướng thô):</em> Chứng minh bằng tính tay và NumPy vì sao tích vô hướng thô để vector nhồi từ khoá <code>[4, 4, 4, 4]</code> (<code>dot = 32,0</code>) thắng câu chuyện đúng trọng tâm <code>[1, 3, 1, 1]</code> (<code>dot = 16,0</code>), còn độ tương đồng cosin đảo lại chuẩn xác: <code>0,9847 &gt; 0,8528</code> (<code>+0,1319</code>).</li>
      <li><em>Vá 3 (7.4 — Chốt sàn cụm mỏng nhất):</em> Bắt lỗ hổng kho 6 chuyện mất cân bằng (<code>mean = 3,37</code> nhưng <code>Failure = 0</code> chuyện), và xác nhận kho 12 chuyện cân bằng đạt <code>mean = 3,6833</code> với mọi cụm lõi có độ sâu ≥ 2.</li>
      <li><em>Vá 4 (7.2 &amp; 7.4 — Mô phỏng Cặp ghép Hai phía 8 khe + Biểu đồ thanh ASCII):</em> Chạy 3.000 vòng loop tổng hợp 4 phỏng vấn viên × 2 LP = 8 khe (<code>seed=42</code>) chứng minh tỉ lệ sạch không lặp nhảy từ <code>0,0%</code> (Kho 6) → <code>10,5%</code> (Kho 9) → <code>77,2%</code> (Kho 12 bị nút thắt 1 chuyện ở <code>S11</code>) → <code>100,0%</code> (Kho 12 mọi LP có độ sâu ≥ 2), xác nhận bằng <code>OK 10/10</code> kiểm thử.</li>
    </ul>
  </li>
  <li><strong>Đầu việc 2 — Vá động cơ Hỏi xoáy 5 tầng, Xoay góc LP, Bất biến Sự thật &amp; Hội đồng Debrief 4 Phỏng vấn viên (Node.js):</strong> Sửa đủ 4 lỗi A–D từ <code>02-starter-loop-debrief-and-guardrails.mjs</code> thành <code>04-solution-loop-debrief-and-guardrails.mjs</code>:
    <ul>
      <li><em>Vá A (7.1 — Nhịp nói, Tỉ lệ "em", 5 tầng &amp; Chốt rò bí mật):</em> Chặn bản nháp toàn "chúng em" kèm lộ IP/token (<code>BLOCKED_SECRET_LEAK</code>, <code>iRatio=0</code>, <code>layers=1/5</code>, <code>flags=8</code>) và duyệt câu chuyện smoke-test <code>22/01/2026</code> đạt chuẩn (<code>BIG_TECH_READY</code>, <code>139</code> từ, <code>~64s</code>, <code>iRatio=1</code>, <code>layers=5/5</code>).</li>
      <li><em>Vá B (7.2 — Bắt đọc khẩu hiệu LP + Kiểm trùng Jaccard):</em> Loại bản chép nhái đọc tên LP (<code>jaccard=0,7692</code>) và duyệt hai góc xoay tách biệt thật sự trên đúng cùng sự cố <code>22/01/2026</code> — <code>Insist on the Highest Standards</code> so với <code>Dive Deep</code> (<code>jaccard=0,0426 &lt; 0,35</code>).</li>
      <li><em>Vá C (7.3 — Bất biến Sự thật + Vệ sinh Nguồn chính thức):</em> Bắt ngay số bịa (<code>50000</code>, <code>99.99</code>), câu tự khen sáo rỗng (<code>I am very Googley</code>) và nguồn tin đồn diễn đàn Tầng 3 (<code>reddit.com</code>, <code>teamblind.com</code>), trong khi duyệt bản xoay góc sạch giữ nguyên biên lai và dẫn URL chính thức.</li>
      <li><em>Vá D (7.4 — Hội đồng Debrief 4 Phỏng vấn viên + Bắt lặp chuyện):</em> Hạ <code>CandA</code> (<code>avg=2,88</code>) xuống <code>NO_HIRE_VETO</code> kèm <code>VETO_FACT_DRIFT</code> và <code>FLAG_REPEATED_STORY(S03)</code>, giữ <code>CandB (3,08 HIRE)</code> và <code>CandC (3,7 STRONG_HIRE)</code>, qua bài kiểm tải 5.000 lượt + <code>OK 10/10</code> kiểm thử.</li>
    </ul>
  </li>
  <li><strong>Đầu việc 3 — Dựng Thẻ Nhắc 1 trang &amp; Kịch bản Đấu tập 15 phút:</strong> Áp dụng đúng mẫu Thẻ Nhắc 5 tầng ở Phần 3 cho ít nhất 4 câu chuyện chủ lực từ dự án thật của chính bạn.</li>
  <li><strong>Đầu việc 4 — Chuẩn bị phương án "Nếu… thì sao?" &amp; Góc kẻ xấu:</strong> Chuẩn bị cách xử lý trung thực khi bị ngắt lời giữa chừng, khi câu hỏi đụng đúng chuyện vừa kể ở vòng trước, khi bị dò thông tin mật NDA và cách dùng AI trung thực lúc luyện.</li>
  <li><strong>Đầu việc 5 — Đóng gói &amp; kiểm duyệt Mốc dự án 7:</strong> Hoàn thiện hồ sơ Mốc 7 theo đúng Track A–E bạn đã đăng ký ở Bài 0.8 thành tệp <code>milestone7-pack.json</code> và chạy <code>node chay/pvbt-7-5-lab/05-milestone7-validator.mjs milestone7-pack.json</code> tới khi in <code>PASS: 7/7 checks passed</code> (mã thoát <code>0</code>).</li>
</ol>

<h3>3. Mã khởi đầu — chạy cả hai tệp lỗi trước để tận mắt thấy từng ảo giác</h3>
<p>Trước khi sửa một dòng nào, hãy chạy cả hai tệp khởi đầu trên máy bạn. Để ý xem mọi con số bề mặt đều trông "đẹp" tới mức đánh lừa ra sao — <code>3,0 HIRE</code>, <code>4/4 loop_ready=True</code>, điểm khớp văn hoá <code>32,0</code>, nháp <code>READY</code> và hội đồng chấm <code>2,88 HIRE</code> — cho tới khi bạn bóc lớp vỏ bịa số, lặp chuyện và lộ bí mật bên dưới.</p>
<pre><code class="language-python"># chay/pvbt-7-5-lab/01-starter-behavioral-math-and-calibration.py (CỐ Ý CÀI LỖI)
import numpy as np

def buggy_candidate_score(dims):
    # LỖI 1 (7.1): Trung bình cộng phẳng che mất điểm liệt trung thực (factIntegrity=1.0)!
    vals = np.array(list(dims.values()), dtype=float)
    avg = float(np.mean(vals))
    return {"avg": round(avg, 2), "verdict": "HIRE" if avg &gt;= 2.8 else "NO_HIRE"}

def buggy_loop_coverage(bank_lps, interviewer_lps):
    # LỖI 2 (7.2 &amp; 7.4): Kiểm từng phỏng vấn viên rời rạc -&gt; lặp nguyên S01 cho 3 người!
    assigned = []
    for lp in interviewer_lps:
        match = next((sid for sid, lps in bank_lps.items() if lp in lps), None)
        assigned.append((lp, match))
    covered = sum(1 for _, sid in assigned if sid is not None)
    return {"assigned": assigned, "covered": f"{covered}/{len(interviewer_lps)}", "loop_ready": covered == len(interviewer_lps)}

def buggy_culture_alignment(story_vec, company_lens):
    # LỖI 3 (7.3): Tích vô hướng không chuẩn hoá thưởng điểm cho vector nhồi từ khoá [4,4,4,4]!
    return float(np.dot(np.array(story_vec, dtype=float), np.array(company_lens, dtype=float)))</code></pre>
<p>Chạy <code>.venv/bin/python chay/pvbt-7-5-lab/01-starter-behavioral-math-and-calibration.py</code> (output chạy thật trên máy soạn macOS arm64, Python 3.14.6, NumPy 2.5.2):</p>
<div class="out">=== STARTER BEHAVIORAL MATH AUDIT (BUGGY) — 4-Interviewer Loop (7.1–7.4) ===
Bug 1 (Flat Mean): avg=3.0 verdict=HIRE (WRONG: hides factIntegrity=1.0 fabrication veto!)
Bug 2 (Loop Repeat): covered=4/4 loop_ready=True repeats=2 (WRONG: repeats S01 across 3 interviewers!)
Bug 3 (Raw Dot): focused=16.0 vs bloated=32.0 (WRONG: rewards buzzword bloat instead of alignment angle!)
Bug 4 (Mean-Only Bank): mean_readiness=3.35 bank_ready=True (WRONG: ignores 0-story hole in Failure &amp; Conflict clusters!)</div>

<p>Tiếp theo, mở và chạy tệp khởi đầu Node.js <code>02-starter-loop-debrief-and-guardrails.mjs</code> để thấy đủ bốn lỗi về vệ sinh bản nháp, xoay góc LP, trôi sự thật và chấm hội đồng:</p>
<pre><code class="language-javascript">// chay/pvbt-7-5-lab/02-starter-loop-debrief-and-guardrails.mjs (CỐ Ý CÀI LỖI)
// LỖI A (7.1): Chỉ soi nhãn S/T/A/R &amp; &gt;50 từ -&gt; lọt tỉ lệ "em" 0%, rỗng Tầng 2-5 và lộ IP/token!
function buggyAuditStoryDraft(text) {
  const words = text.trim().split(/&#92;s+/).length;
  const hasStar = /Situation:/i.test(text) &amp;&amp; /Action:/i.test(text) &amp;&amp; /Result:/i.test(text);
  return { words, hasStar, status: hasStar &amp;&amp; words &gt; 50 ? 'READY' : 'REVISE' };
}

// LỖI B (7.2): Duyệt cả câu đọc khẩu hiệu tên LP và bản chép nhái gần y hệt
// LỖI C (7.3): Cho lọt số bịa (50000 người dùng, 99,99%) và tin đồn diễn đàn (reddit, blind)
// LỖI D (7.4): Trung bình 4 phỏng vấn viên chấm HIRE (2,88) dù lặp S03 + Bar Raiser phủ quyết!
function buggyDebriefDecision(panel) {
  const avg = panel.reduce((sum, r) =&gt; sum + r.score, 0) / panel.length;
  return { avg: Number(avg.toFixed(2)), decision: avg &gt;= 2.8 ? 'HIRE' : 'NO_HIRE' };
}</code></pre>
<p>Chạy <code>node chay/pvbt-7-5-lab/02-starter-loop-debrief-and-guardrails.mjs</code> (output chạy thật trên macOS arm64, Node.js v26.8.1):</p>
<div class="out">=== STARTER LOOP DEBRIEF &amp; GUARDRAILS AUDIT (BUGGY) — Chapter 7 (7.1–7.4) ===
Bug A (STAR Draft): words=70 hasStar=true status=READY (WRONG: misses 0% "I" ratio, no durable mechanism, AND leaked IP + token!)
Bug B (LP Pivot): mentionsSlogan=true distinctAngles=true status=PASS (WRONG: approves slogan-dropping + near-identical clone!)
Bug C (Reframe+Sources): sources=2 status=PASS (WRONG: passes fake 50000 users, 99.99% uptime, AND forum hearsay!)
Bug D (Debrief Panel): avg=2.88 decision=HIRE (WRONG: hides repeated S03 + Bar Raiser FACT_DRIFT veto!)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ảo ảnh bộ ba "Trung bình 3,00 + Phủ 4/4 + Debrief 2,88 HIRE".</strong> Nhìn cách tự đánh lừa rất hay gặp khi tự luyện behavioral: kiểm từng LP rời rạc làm một kho chỉ có 2 câu chuyện trông như "đủ 4/4" cho tới khi nhận ra bạn định kể đúng <code>S01</code> cho ba phỏng vấn viên khác nhau; chấm độ khớp văn hoá bằng phép nhân thô giúp bài nói nhồi đủ thứ từ khoá <code>[4, 4, 4, 4]</code> thắng câu chuyện sắc nét <code>[1, 3, 1, 1]</code>; còn lấy trung bình 4 người chấm đã che khuất lá phiếu phủ quyết <code>FACT_DRIFT</code> của Bar Raiser. Trong phòng debrief thật của big tech, một vết nứt về trung thực hoặc lặp chuyện nông sẽ đè bẹp ba vòng điểm khá.</p></div>

<h3>4. Gợi ý theo 3 bậc (tự làm trước; kẹt mới mở từng bậc)</h3>
<p>Hãy tự thử sửa cả hai tệp khởi đầu trước khi kéo xuống xem lời giải tham khảo. Chỉ mở từng bậc gợi ý khi thật sự bí:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng nghĩ (nhìn vào đâu)</div><div class="lz-nsub">Ở Phần 1, tự hỏi: (a) vì sao trung bình cộng không bao giờ bắt được lỗi vi phạm trung thực chí mạng? (b) chia cho tích độ dài hai vector <code>‖s‖ · ‖c‖</code> chặn trò nhồi từ khoá <code>[4,4,4,4]</code> bằng cách nào? (c) vì sao gán 8 khe vòng loop cho 8 chuyện không trùng cần bài toán cặp ghép hai phía thay vì tra từng khe rời? Ở Phần 2, tự hỏi: tín hiệu nào tách một bản mỏ neo 64 giây có sở hữu rõ khỏi bản nháp toàn "chúng em" kèm lộ IP, làm sao đo độ trùng hai góc xoay LP, và kiểm Bất biến Sự thật tự động ra sao?</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Công thức &amp; luật rào chắn chính xác</div><div class="lz-nsub"><strong>Trọng số + VETO:</strong> <code>S = Σ wᵢ · xᵢ</code> với <code>w = [0,20, 0,25, 0,20, 0,15, 0,20]</code>, ép về <code>NO_HIRE_VETO</code> nếu <code>factIntegrity ≤ 1</code>, <code>ownership ≤ 1</code> hoặc <code>probeDepth ≤ 1</code>. <strong>Cosin:</strong> <code>cos(θ) = (s · c) / (‖s‖ · ‖c‖)</code> (trả <code>0,0</code> nếu một vector có độ dài <code>0</code>). <strong>Sàn cân bằng kho:</strong> đòi đồng thời <code>mean(R) ≥ 3,2</code> VÀ <code>min(cluster_depth) ≥ 2</code>. <strong>Jaccard:</strong> <code>|A ∩ B| / |A ∪ B| &lt; 0,35</code> trên các từ mang nghĩa (bỏ từ nối). <strong>Bất biến Sự thật:</strong> rút mọi con số bằng regex và gắn cờ bất kỳ số nào nằm ngoài danh sách biên lai đã khoá <code>allowedNumbers</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Khung cài đặt gần lời giải</div><div class="lz-nsub">Trong <code>03-solution-behavioral-math-and-calibration.py</code>, viết thuật toán tìm đường tăng DFS <code>max_bipartite_non_repeat(slots, story_to_tags)</code> và chạy 3.000 lượt bốc 8 LP không trùng (<code>seed=42</code>) so sánh Kho 6, Kho 9, Kho 12 (nút thắt 1 chuyện ở <code>S11</code>) và Kho 12 cân bằng (mọi LP độ sâu ≥ 2). Trong <code>04-solution-loop-debrief-and-guardrails.mjs</code>, quét regex chặn IP nội bộ/API token/mật khẩu, đếm tỉ lệ <code>I/my/myself</code> trên <code>we/our</code>, đối chiếu tên miền nguồn với danh sách trắng <code>OFFICIAL_DOMAINS</code> so với danh sách chặn <code>HEARSAY_DOMAINS</code>, và đếm số lần xuất hiện của từng <code>storyId</code> qua cả 4 phỏng vấn viên.</div></div></div>
</div>

<h3>5. Rubric chấm điểm (tổng 10 điểm)</h3>
<p>Tự chấm bài lab dựa hoàn toàn trên output chạy thật và hồ sơ kiểm được — không chấm bằng cảm giác "chắc mình kể ổn":</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Bằng chứng bắt buộc để đạt trọn điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Toán Điểm liệt &amp; Cosin Lăng kính (<code>03</code>)</strong></td><td>2,0</td><td>Tính tay khớp NumPy từng số: <code>CandA = 3,0 NO_HIRE_VETO</code> (<code>VETO_FACT_INTEGRITY_BREACH</code>), <code>CandB = 3,1 HIRE</code>, <code>CandC = 3,77 STRONG_HIRE</code>; Cosin đảo ngược phép nhân thô đánh lừa (<code>0,9847 &gt; 0,8528</code>, <code>+0,1319</code>) và xử lý an toàn vector 0.</td></tr>
    <tr><td><strong>2. Cân bằng Kho &amp; Cặp ghép Vòng Loop (<code>03</code>)</strong></td><td>2,0</td><td>Đạt <code>OK 10/10</code>; bắt lỗ hổng <code>Unbalanced-6</code> (<code>Failure = 0</code>) so với <code>Balanced-12</code> (<code>mean = 3,6833</code>, <code>weakest ≥ 2</code>); biểu đồ thanh ASCII 3.000 vòng chứng minh bước nhảy nút thắt: <code>0,0% → 10,5% → 77,2% → 100,0%</code>.</td></tr>
    <tr><td><strong>3. Kiểm 5 tầng, Bí mật &amp; Xoay góc LP (<code>04</code>)</strong></td><td>2,0</td><td>Chặn bản nháp lộ mật (<code>BLOCKED_SECRET_LEAK</code>, <code>flags=8</code>) và duyệt bản <code>22/01/2026</code> chuẩn (<code>BIG_TECH_READY</code>, <code>139</code> từ, <code>~64s</code>, <code>iRatio=1</code>, <code>5/5</code>); loại bản nhái khẩu hiệu (<code>0,7692</code>) và duyệt xoay góc Standards vs Dive Deep (<code>0,0426 &lt; 0,35</code>).</td></tr>
    <tr><td><strong>4. Bất biến Sự thật, Nguồn &amp; Hội đồng (<code>04</code>)</strong></td><td>2,0</td><td>Đạt <code>OK 10/10</code>; bắt số bịa <code>50000</code>/<code>99.99</code>, sáo rỗng và nguồn diễn đàn Tầng 3 trong khi duyệt URL chính thức; debrief hạ <code>CandA (2,88)</code> xuống <code>NO_HIRE_VETO</code> kèm <code>FLAG_REPEATED_STORY(S03)</code> và chạy sạch 5.000 lượt kiểm tải.</td></tr>
    <tr><td><strong>5. Kiểm duyệt Mốc dự án 7 (<code>05</code>)</strong></td><td>2,0</td><td>Tệp hồ sơ Mốc 7 của bạn in <code>PASS: 7/7 checks passed</code> (kho 12 chuyện có ≥8 biên lai thật, đủ 16/16 LP chính thức + 4 cặp đối lập, ≥3 lăng kính hãng chính thức, ≥4 Thẻ Nhắc 5 tầng ≤120s, ≥2 góc xoay + kế hoạch 8 khe không lặp, ≥15 phút đấu tập có ghi âm, 0 số bịa/lộ bí mật).</td></tr>
  </tbody>
</table>

<h3>6. Nếu… thì sao? &amp; Góc kẻ xấu (sự cố thật + cách phòng cụ thể)</h3>
<p>Ngay cả khi đã dựng xong kho 12 câu chuyện, vòng phỏng vấn thật vẫn ném ra tình huống bất ngờ. Hãy tập trước các tình huống biên và rủi ro liêm chính dưới đây:</p>
<ul>
  <li><strong>Nếu Phỏng vấn viên 3 hỏi đúng chủ đề khớp với câu chuyện bạn vừa kể cho Phỏng vấn viên 1 thì sao?</strong> Tuyệt đối không im lặng kể y hệt lại với hy vọng họ không biết — trong phòng debrief, phiếu chấm liệt kê rõ tên dự án và sự cố bạn đã kể. <strong>Cách phòng:</strong> rút ngay câu chuyện dự phòng trong cùng cụm (đó là lý do sàn độ sâu ≥ 2 bắt buộc!). Nếu thật sự không còn ví dụ nào sát hơn, hãy minh bạch: <em>"Em có nhắc tới dự án này ở vòng trước, nên em xin kể một sự cố khác — hoặc nếu anh/chị muốn nghe sâu dự án này, em sẽ tập trung hoàn toàn vào góc xung đột quy trình thay vì phần gỡ lỗi."</em></li>
  <li><strong>Nếu phỏng vấn viên cắt ngang phần mỏ neo STAR ở giây thứ 45 để nhảy thẳng sang Tầng 3 hoặc Tầng 4 thì sao?</strong> Bị ngắt lời thường là <em>tín hiệu tốt</em> — họ đã nắm đủ bối cảnh và muốn lấy tín hiệu sâu hơn trong đồng hồ 45 phút. <strong>Cách phòng:</strong> dừng ngay, không tỏ vẻ hụt hẫng, trả lời thẳng câu hỏi xoáy trong 30–45 giây bằng biên lai đã chuẩn bị trên Thẻ Nhắc, rồi dừng nhẹ hỏi: <em>"Anh/chị muốn em đi sâu thêm vào phần đánh đổi hay em quay lại kết quả ạ?"</em></li>
  <li><strong>Nếu bạn đang là sinh viên hoặc sắp OJT, đồ án <code>LabFlow</code> vẫn đang làm và chưa có số người dùng thật thì sao?</strong> Tuyệt đối không bịa "1.000 sinh viên dùng mỗi ngày" cho oai. <strong>Cách phòng:</strong> nói đúng quy mô thật (số thành viên, số sprint, số ca kiểm thử, xung đột kỹ thuật đã xử lý, cùng biên lai vận hành từ dự án bạn tự chạy<code></code>) và ghi rõ <code>[điền số thật của bạn]</code> ở các ô chờ cho tới khi đồ án/kỳ OJT sinh ra số liệu kiểm được.</li>
  <li><strong>Góc kẻ xấu — bẫy gian lận, trò moi tin NDA và bài học từ sự cố thật:</strong>
    <ul>
      <li><em>Mua bộ "kịch bản Amazon LP mẫu" &amp; Dùng AI nhắc bài lén trong buổi phỏng vấn:</em> Một số ứng viên mua văn mẫu có sẵn hoặc mở trợ lý AI nghe lén cuộc gọi để đọc theo. Phỏng vấn viên nhận ra ngay chỉ sau hai câu hỏi xoáy: Tầng 1 nghe rất bóng bẩy, nhưng tới Tầng 2 ("phương án cụ thể nào bạn đã loại?") và Tầng 4 ("ca biên nào hỏng đầu tiên?") ứng viên khựng lại, đảo mắt và trả lời toàn lý thuyết chung chung — hậu quả là loại thẳng vì gian lận. <strong>Cách phòng:</strong> dùng AI <em>một cách trung thực trước buổi thi</em> để đóng vai người hỏi xoáy 5 tầng vào câu chuyện thật của chính bạn, tuyệt đối không dùng trong lúc phỏng vấn.</li>
      <li><em>Cài câu hỏi dò thông tin mật / vi phạm NDA:</em> Đôi khi buổi phỏng vấn (hoặc người liên hệ thiếu đạo đức) hỏi sâu tới mức chạm vào địa chỉ IP nội bộ, kiến trúc bảo mật chưa vá, dữ liệu khách hàng hay khoá truy cập của nơi thực tập/hệ thống trường. Kể lộ những chi tiết đó vi phạm cam kết bảo mật NDA (xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Agile Teamwork 10.1</a>) và khiến phỏng vấn viên big tech nghi ngờ cách bạn bảo vệ hệ thống của <em>chính họ</em>. <strong>Cách phòng:</strong> chỉ kể hình dạng kỹ thuật, quyết định đánh đổi và số liệu vận hành đã làm sạch (số phút sập, số test, chốt chặn) — không bao giờ đọc IP, khoá, token hay tên khách hàng mật.</li>
      <li><em>Chuẩn mực công khai thật — Postmortem sự cố CSDL GitLab.com (31/01/2017, công bố chính thức 10/02/2017):</em> Khi lưu lượng spam gây trễ đồng bộ và kỹ sư chạy nhầm lệnh <code>rm -rf</code> vào dữ liệu máy chính — kéo theo năm cơ chế sao lưu/phục hồi trục trặc trước khi khôi phục từ bản chụp LVM cũ 6 giờ — GitLab đã công bố postmortem minh bạch, không đổ lỗi cá nhân mà xoáy thẳng vào chốt kỹ thuật hệ thống. Đúng giọng điệu đó (nhận lỗi → nêu tác động thật → dựng cơ chế phòng ngừa) là chuẩn vàng cho mọi câu hỏi về Thất bại/Sự cố.</li>
      <li><em>Biên lai vận hành mẫu của <code>notes.example</code> (22/01/2026, 11–12/03/2026, 02/05/2026):</em> Mọi câu chuyện mạnh trong bài lab này đều kết bằng một <strong>cơ chế (mechanism)</strong> chứ không phải lời hứa "sẽ cẩn thận hơn": bản build cũ thiếu <code>/api/v1/tags</code> (404) → cửa kiểm smoke-test tự động sau deploy; 11 lần tăng phiên bản desktop trong 4,5 giờ → một script phát hành duy nhất + chốt chặn dựng đè trong workflow; dev/test để lại 64 tệp rác trên R2 production + gửi email thật → hộp cát lưu trữ và email tự bật ngoài production.</li>
    </ul>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Kết câu chuyện Thất bại hoặc Xung đột bằng câu "Em rút kinh nghiệm lần sau sẽ cẩn thận hơn."</strong> "Cẩn thận hơn" là một lời ước, không phải cơ chế — trí nhớ con người luôn tụt dốc lúc 11 giờ đêm chạy deadline. Phỏng vấn viên big tech luôn xoáy Tầng 5 ("cơ chế hệ thống nào chặn lỗi này kể cả khi một bạn thực tập sinh mới vào làm y hệt?"). Hãy luôn chỉ ra một chốt chặn cụ thể: một bài smoke-test, chốt mã commit SHA, cổng kiểm CI, hộp cát mặc định hoặc quy ước viết thành văn bản.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Bám đúng trang tuyển dụng chính thức của Amazon (<code>amazon.jobs/content/en/how-we-hire/interviewing-at-amazon</code>, <code>leadership-principles</code>), Google (<code>google.com/about/careers/applications/how-we-hire</code>), Microsoft (<code>careers.microsoft.com/v2/global/en/hiring-tips</code>), Shopee (<code>careers.shopee.sg</code>) và Grab (<code>grab.careers</code>):</p>
<ul>
  <li><strong>Vòng behavioral được chấm theo thang chuẩn hoá và nặng ngang kỹ thuật — không phải "nói chuyện làm quen":</strong> Tại các hãng big tech và công ty sản phẩm khu vực, câu hỏi hành vi bám theo bộ năng lực định sẵn (như Amazon Leadership Principles hay phỏng vấn cấu trúc hành vi/tình huống của Google) với bằng chứng ghi thành văn bản độc lập trước khi họp chốt.</li>
  <li><strong>Ghi phiếu độc lập trước buổi họp debrief để chặn thiên lệch cảm tính:</strong> Phỏng vấn viên ghi lại câu nói nguyên văn, phần việc cá nhân ("em" so với "nhóm") và độ sâu khi hỏi xoáy trước khi xem điểm của người khác. Vào phòng debrief, hội đồng soi tính nhất quán xuyên suốt các vòng — nên lặp chuyện, đổi số liệu hay gãy ở Tầng 2–3 lộ ra ngay lập tức.</li>
  <li><strong>Xếp cấp bậc (leveling) đi thẳng từ phạm vi và độ bền của cơ chế:</strong> Intern/New Grad cần chứng minh tinh thần sở hữu phần việc được giao, gỡ lỗi trung thực, tiếp thu góp ý và phối hợp gọn gàng. Mid-level (SDE II / L4) cần thể hiện năng lực xử lý yêu cầu mơ hồ, đánh đổi kỹ thuật có đo kiểm thật, điều phối vượt ra ngoài một cá nhân và xây cơ chế bảo vệ cả đội về lâu dài.</li>
  <li><strong>Chỉ tin trang chính thức thay cho lời đồn diễn đàn:</strong> Số vòng cụ thể, cách phân bổ nguyên tắc giữa các phỏng vấn viên và thời gian chờ nộp lại thay đổi theo vị trí, địa điểm và từng đợt tuyển. Luôn kiểm trực tiếp trên trang tuyển dụng chính thức của chính công ty thay vì coi bài đăng diễn đàn là quy định.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / OJT — "Kể cho anh nghe một lần bản phát hành hoặc buổi demo bị hỏng vì một chi tiết em bỏ sót."</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Ngày 22/01/2026 trên web tự vận hành <code>notes.example</code>, production chạy nhầm một bản build cũ dựng dở chưa gắn route <code>/api/v1/tags</code> nên trả HTTP 404. Em đối chiếu container đang chạy với commit mới nhất, tráo ảnh sạch lên trước, rồi từ chối phương án tự mở trình duyệt bấm kiểm tay vì lúc vội sẽ bỏ sót. Thay vào đó em thêm cửa kiểm smoke-test tự động gọi các route GET cốt lõi ngay sau deploy và đánh hỏng bản phát hành nếu có bất kỳ mã 404 nào."
    <br /><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Vì sao bản build dựng dở lại lọt qua bước build ban đầu, và loại lỗi nào vẫn có thể lọt qua một bài smoke-test chỉ gọi GET?"
    <br /><em>Lỗi trả lời hay gặp:</em> Chỉ nói "bọn em sửa lại route rồi và lần sau em kiểm kỹ hơn" mà thiếu bước chẩn đoán và không có chốt tự động.</li>
  <li><strong>Fresher / New Grad — "Kể về một lần em gỡ lỗi mà giả thuyết đầu tiên nghe rất hợp lý nhưng hoá ra lại sai."</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Khi đo kiểm cổng LLM trên <code>notes.example</code>, em gặp lỗi <code>Upstream stream ended without a terminal response event</code> và suýt ghi nhận là model bị hỏng. Trước khi đổi model, em kiểm xem có tác vụ nào đang chạy song song không và phát hiện một phép đo tải khác đang chạy chồng lên cùng cổng. Đo lại lúc vắng thì chạy sạch, nên em biến bước kiểm tác vụ chạy chồng thành quy tắc bắt buộc trước khi kết luận lỗi phía nhà cung cấp."
    <br /><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Nếu lưu lượng tăng 10 lần, em tự động hoá việc phân biệt nghẽn tải nội bộ với lỗi upstream thật bằng tín hiệu giám sát nào?"
    <br /><em>Lỗi trả lời hay gặp:</em> Vội đổ lỗi "API bên thứ ba kém ổn định" mà không chứng minh cách cô lập biến số để tìm đúng nguyên nhân gốc.</li>
  <li><strong>Mid-Level (1–2 năm) — "Kể về một lần em phản đối quy trình đang dùng và thay đổi cách đưa sản phẩm lên production."</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Ngày 23/01 và 26/01/2026, việc tự động deploy mỗi khi push lên <code>main</code> làm hai tiến trình deploy đua nhau — gây HTTP 500 vì schema CSDL đi sau ảnh mới, rồi container chết <code>Exited (137)</code> kèm container mồ côi. Dù tự động khi push rất tiện, em xác định sự tiện đó đang đánh đổi bằng ổn định production, nên bỏ deploy-khi-push, dời build Docker từ VPS 6 GB sang máy nhà 8 nhân/32 GB và gom về một script deploy tay cố định thứ tự."
    <br /><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Em chấp nhận đánh đổi gì khi chuyển sang script tay, và điều kiện nào đủ để em bật lại CD tự động?"
    <br /><em>Lỗi trả lời hay gặp:</em> Chê "cách cũ dở quá" thay vì cân đo hai mặt đánh đổi và nói rõ cái giá phải trả của giải pháp mới.</li>
  <li><strong>Senior / 3+ năm — "Em ngăn lỗi vận hành lặp lại như thế nào khi nhiều người hoặc công cụ tự động cùng thao tác?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Sau sự cố phát hành app desktop ngày 11–12/03/2026 khi nhiều phiên cùng bấm tạo ra 11 lần tăng phiên bản trong 4,5 giờ — có bản không bao giờ công bố, một bản dựng đè 2 lượt vì <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn — em dựng phòng thủ hai lớp: một script phát hành duy nhất kiểm chưa có lượt chạy và chưa trùng phiên bản, bước đối chiếu danh sách tệp sau dựng, kèm chốt thứ hai ngay trong workflow chặn dựng đè bản đã công bố. Tương tự ở TaskHub, agent AI thuê việc bằng lease có heartbeat và bộ quét mỗi 60 giây gắn cờ <code>Blocked</code> báo người phụ trách khi hết hạn."
    <br /><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Nếu chính bộ quét 60 giây bị treo, hoặc có người bỏ qua script và bấm chạy thẳng workflow trên giao diện GitHub thì chuyện gì xảy ra?"
    <br /><em>Lỗi trả lời hay gặp:</em> Chỉ dựa vào kiểm tra phía máy trạm hoặc nhắc miệng trong nhóm mà thiếu chốt chặn ở tầng server/workflow.</li>
</ol>

<h3>🛠 Mốc dự án 7 — Kho 12 Câu chuyện × Leadership Principles, Lăng kính Đa hãng &amp; Bộ Đấu tập 15 phút</h3>
<p>Ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Bài 0.8</a>, bạn đã đăng ký lộ trình (Track A, B, C, D hoặc E) cho <strong>Bộ hồ sơ Big Tech của bạn</strong>. Mốc dự án 7 khoá chặt toàn bộ động cơ bằng chứng behavioral của bộ hồ sơ — nạp thẳng sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-1-neu-da-hoc-tieng-anh">Chương 8 (Phỏng vấn bằng tiếng Anh)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-4-mock-behavioral">Bài 11.4 (Buổi thử Behavioral tiếng Anh)</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Bài 12.1 (Bộ hồ sơ hoàn chỉnh)</a>.</p>

<table>
  <thead>
    <tr><th>Track đã đăng ký (từ Bài 0.8)</th><th>Kho 12 câu chuyện lõi &amp; Thẻ Nhắc chủ lực</th><th>Lăng kính hãng mục tiêu &amp; Trọng tâm đấu tập</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Track A — Backend / Fullstack New Grad</strong></td><td>Ma trận 12 chuyện kết hợp vận hành Express/PostgreSQL/Redis của <code>notes.example</code> (<code>S01–S07</code>) + chuyện API/nhóm <code>LabFlow</code> (<code>S11–S12</code>); ≥4 Thẻ Nhắc đủ 5 tầng</td><td>Amazon/AWS LP + Shopee/Grab + 1 công ty sản phẩm VN; đấu tập 15 phút xoáy Tầng 2 đánh đổi &amp; Tầng 5 chốt test/smoke-test</td></tr>
    <tr><td><strong>Track B — DevOps / SRE / Cloud</strong></td><td>Ma trận 12 chuyện nổi bật VPS OOM/đầy đĩa, đua deploy, smoke-test <code>22/01/2026</code>, chốt phát hành <code>11–12/03/2026</code>, hộp cát <code>02/05/2026</code>; giọng postmortem không đổ lỗi</td><td>Amazon/AWS + Google SRE (<code>sre.google</code>) + Microsoft; đấu tập 15 phút về sở hữu sự cố, giảm thiệt hại trước và cơ chế hệ thống</td></tr>
    <tr><td><strong>Track C — Product AI / ML Engineer</strong></td><td>Ma trận 12 chuyện đặt trọng tâm vào cổng LLM đa nhà cung cấp/trần tiền <code>notes.example</code> (<code>S09</code>), chẩn đoán lỗi tải chồng &amp; đo stream giả (<code>S10</code>), lease/heartbeat 60s của <code>TaskHub</code> (<code>S08</code>) + AI <code>LabFlow</code></td><td>Amazon + Google + Meta/NVIDIA/Grab; đấu tập 15 phút về hoài nghi chỉ số bề mặt, tiết kiệm chi phí (Frugality) và chốt an toàn HITL</td></tr>
    <tr><td><strong>Track D — Làm Remote / Ra nước ngoài</strong></td><td>Trọn ma trận 12 chuyện + 4 Thẻ Nhắc viết bằng tiếng Anh nói gọn (mỏ neo ≤120 giây ở nhịp ~130 từ/phút) có gắn nhãn <code>[fill in]</code> / <code>[ASSUMPTION]</code> rõ ràng</td><td>3 công ty quốc tế lấy từ trang tuyển dụng chính thức; ghi âm 15 phút đấu tập tiếng Anh soi độ rõ ràng và cắt từ sáo rỗng</td></tr>
    <tr><td><strong>Track E — Tự chọn (Đề tài riêng)</strong></td><td>12 câu chuyện rút hoàn toàn từ dự án/kỳ thực tập kiểm chứng được của riêng bạn (≥8 biên lai thật; ô chờ ghi rõ <code>[điền số thật]</code>)</td><td>3 công ty mục tiêu đọc từ trang chính thức (0 tin đồn diễn đàn); bảng phân bổ 8 khe không lặp + nhật ký vá Thẻ Nhắc 15 phút</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chốt 1–2</span><span class="lz-t">12 Chuyện &amp; 16/16 LP</span><span class="lz-d">Track hợp lệ (A–E), ≥12 chuyện với ≥8 biên lai thật xác thực, phủ đủ 16/16 Amazon LP + 4 cặp đối lập và xác nhận đã đối chiếu trang chính thức.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 3–4</span><span class="lz-t">Lăng kính &amp; Thẻ 5 tầng</span><span class="lz-d">≥3 lăng kính hãng chỉ từ URL chính thức (0 diễn đàn), cụm Xung đột/Thất bại/Ảnh hưởng độ sâu ≥2, và ≥4 Thẻ Nhắc chủ lực đủ L1–L5 ≤120 giây.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 5–6</span><span class="lz-t">Xoay góc, 8 khe &amp; Đấu tập</span><span class="lz-d">≥2 góc xoay kiểm chứng (Jaccard &lt;0,35), bảng 8 mã chuyện không trùng cho loop 4 người và ≥15 phút đấu tập có ghi âm + ≥2 bản vá Thẻ Nhắc.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 7</span><span class="lz-t">Trung thực &amp; Vệ sinh NDA</span><span class="lz-d">Không số người dùng/phần trăm bịa, không lộ IP nội bộ/API key/tên khách hàng và xác nhận sạch chuẩn NDA.</span></div>
</div>

<p>Chạy bộ kiểm tự động 7 chốt <code>chay/pvbt-7-5-lab/05-milestone7-validator.mjs</code> trực tiếp lên tệp hồ sơ Mốc 7 của riêng bạn bằng lệnh <code>node chay/pvbt-7-5-lab/05-milestone7-validator.mjs milestone7-pack.json</code> (nếu có chốt chưa đạt, script liệt kê toàn bộ lỗi và thoát mã <code>1</code>; khi chạy không truyền tham số tệp, script chạy chế độ tự kiểm tích hợp trên <code>brokenSample</code> và <code>validSample</code>):</p>
<pre><code class="language-javascript">// chay/pvbt-7-5-lab/05-milestone7-validator.mjs (trích 7 chốt kiểm tự động + đầu vào CLI đọc tệp)
import fs from 'node:fs';

const VALID_TRACKS = new Set(['A', 'B', 'C', 'D', 'E']);
const FAKE_OR_LEAK_RE = /&#92;b(50,?000&#92;s*users|10&#92;s*million&#92;s*users|99&#92;.99%&#92;s*uptime|100%&#92;s*bug-free|10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|sk-live-[a-z0-9]+)&#92;b/i;
const HEARSAY_RE = /(reddit&#92;.com|teamblind&#92;.com|glassdoor&#92;.com|quora&#92;.com)/i;

export function validateMilestone7(pack) {
  const issues = [];
  let passedChecks = 0;
  // Chốt 1: Track hợp lệ (A-E) + &gt;=12 câu chuyện + &gt;=8 biên lai thật xác thực
  // Chốt 2: Phủ đủ 16/16 Amazon LP chính thức + 4 cặp đối lập + lpOfficialChecked=true
  // Chốt 3: &gt;=3 lăng kính hãng chính thức (0 tin đồn diễn đàn) + Xung đột/Thất bại/Ảnh hưởng độ sâu &gt;=2
  // Chốt 4: &gt;=4 Thẻ Nhắc chủ lực đủ 5 tầng L1-L5 và mỏ neo estAnchorSec &lt;= 120
  // Chốt 5: &gt;=2 góc xoay tách biệt (Jaccard &lt; 0,35) + bảng phân bổ 8 khe không trùng
  // Chốt 6: Phiên đấu tập ghi âm &gt;=15 phút + &gt;=2 mảnh vá Thẻ Nhắc + kiểm tỉ lệ I/we
  // Chốt 7: 0 số bịa/IP/token lộ + ndaHygieneVerified=true
  return { passedChecks, totalChecks: 7, ok: passedChecks === 7 &amp;&amp; issues.length === 0, issues };
}

// Đầu vào CLI: truyền đường dẫn tệp JSON qua process.argv[2] (thoát mã 1 nếu !res.ok)
const packPath = process.argv[2];
if (packPath) {
  const pack = JSON.parse(fs.readFileSync(packPath, 'utf8'));
  const res = validateMilestone7(pack);
  if (!res.ok) {
    console.log(&#96;FAIL: &#36;{res.issues.length} issue(s) found (&#36;{res.passedChecks}/&#36;{res.totalChecks} checks passed) in &#36;{packPath}&#96;);
    process.exit(1);
  }
  console.log(&#96;PASS: &#36;{res.passedChecks}/&#36;{res.totalChecks} checks passed — Milestone 7 kit (&#36;{packPath}) is verified and ready for Chapter 8.&#96;);
}</code></pre>
<p>Output chạy thật chế độ tự kiểm tích hợp <code>node chay/pvbt-7-5-lab/05-milestone7-validator.mjs</code> (không truyền tệp; macOS arm64, Node.js v26.8.1). Để kiểm tệp của chính bạn, chạy <code>node chay/pvbt-7-5-lab/05-milestone7-validator.mjs milestone7-pack.json</code>:</p>
<div class="out">BROKEN SAMPLE: FAIL: 9 issue(s) found (0/7 checks passed)
  - Gate 1: track must be one of A, B, C, D, E
  - Gate 1: storyBank needs &gt;=12 stories (has 2)
  - Gate 1: at least 8 stories must carry verified real receipts (has 1)
  - Gate 2: must cover 16/16 official Amazon LPs (missing 14) and confirm official page check
  - Gate 3: need &gt;=3 official company lenses (no forum hearsay) and &gt;=2 stories each in Conflict, Failure, and Influence
  - Gate 4: need &gt;=4 flagship Cue Cards with full L1-L5 depth and &lt;=120s anchor (has 0)
  - Gate 5: need &gt;=2 verified angle pivots (Jaccard &lt; 0.35) and an 8-slot non-repeat loop allocation
  - Gate 6: need &gt;=15-min recorded sparring session, &gt;=2 Cue Card patches, and I/we ownership audit
  - Gate 7: remove fabricated metrics/leaked IPs/keys and verify NDA hygiene
VALID SAMPLE: PASS: 7/7 checks passed — Milestone 7 kit is verified and ready for Chapter 8.</div>

<div class="callout ok"><p><strong>🎯 Mốc dự án 7 đạt khi:</strong></p>
<ul>
  <li>Thư mục <code>milestone-7-behavioral/</code> trong repo của bạn có đủ bảng 12 chuyện × LP × đa hãng, ≥4 Thẻ Nhắc 1 trang đủ 5 tầng, ≥2 ghi chú xoay góc tách biệt, bảng phân bổ 8 khe không lặp và 1 bản ghi âm đấu tập ≥15 phút kèm nhật ký vá Thẻ Nhắc.</li>
  <li>Chạy <code>node chay/pvbt-7-5-lab/05-milestone7-validator.mjs milestone7-pack.json</code> trên chính tệp của bạn in đúng <code>PASS: 7/7 checks passed</code> (và thoát mã <code>0</code>; nếu còn chốt lỗi, script sẽ liệt kê từng lỗi và thoát mã khác 0).</li>
  <li>Mọi câu chuyện dùng biên lai kiểm được từ việc thật của bạn, các ô đồ án/OJT đang chờ ghi rõ <code>[điền số thật]</code>, tuyệt đối không bịa số người dùng hay lộ bí mật.</li>
</ul>
<p><strong>Nộp bài:</strong> Commit/tag <code>milestone-7</code> trong repo luyện phỏng vấn, lưu ảnh chụp kết quả validator rồi tiếp tục sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-6-quiz">Bài 7.6 (Kiểm tra Chương 7)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-1-neu-da-hoc-tieng-anh">Chương 8 (Phỏng vấn bằng tiếng Anh)</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-4-mock-behavioral">Bài 11.4 (Buổi thử Behavioral)</a>. Bạn cũng có thể đối chiếu tiến độ trên lộ trình <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a> hoặc <a href="/roadmap/ai-engineer">AI Engineer</a>.</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ đối chiếu phần lời giải tham khảo này <em>sau khi</em> bạn đã tự sửa thử cả hai tệp khởi đầu.</p>

<h4>Phần 1 — Toán tính tay kiểm chứng + Lời giải Python/NumPy Hiệu chỉnh &amp; Mô phỏng Không lặp</h4>
<p>Trước khi đọc mã NumPy, hãy tự kiểm hai công thức lõi bằng phép tính tay với số nhỏ (ghi chú: các trọng số và ngưỡng dưới đây là <em>mô hình luyện tập giả định</em> để rèn trực giác, không phải công thức chấm nội bộ của bất kỳ công ty nào):</p>
<ul>
  <li><strong>Công thức A — Độ tương đồng Cosin so với Tích vô hướng thô (bắt bệnh nhồi từ khoá):</strong>
    <br /><em>Trực giác đời thường:</em> Hãy hình dung bạn rọi đèn pin vào một tấm biển trên tường. Phép tích vô hướng thô thưởng điểm cho chiếc đèn pha toả ánh sáng khắp mọi hướng (nhồi từ khoá sáo rỗng) dù phần lớn ánh sáng chiếu trượt mục tiêu; còn độ tương đồng cosin chỉ đo <em>tia sáng chĩa sát mục tiêu tới đâu</em>, bất kể bạn nói to hay dài cỡ nào.
    <br /><em>Tính tay số nhỏ:</em> Vector lăng kính hãng <code>c = [1, 4, 1, 2]</code> (độ dài <code>‖c‖ = √(1² + 4² + 1² + 2²) = √22 ≈ 4,6904</code>).
    <br />— Câu chuyện đúng trọng tâm <code>s₁ = [1, 3, 1, 1]</code>: tích vô hướng <code>s₁ · c = 1×1 + 3×4 + 1×1 + 1×2 = 16,0</code>; độ dài <code>‖s₁‖ = √(1 + 9 + 1 + 1) = √12 ≈ 3,4641</code>; cosin <code>16,0 / (3,4641 × 4,6904) = 16,0 / 16,2481 ≈ 0,9847</code>.
    <br />— Câu chuyện nhồi từ khoá <code>s₂ = [4, 4, 4, 4]</code>: tích vô hướng <code>s₂ · c = 4×1 + 4×4 + 4×1 + 4×2 = 32,0</code> (trông lớn gấp đôi!); độ dài <code>‖s₂‖ = √(16 + 16 + 16 + 16) = √64 = 8,0000</code>; cosin <code>32,0 / (8,0000 × 4,6904) = 32,0 / 37,5233 ≈ 0,8528</code>.
    <br /><em>Ký hiệu chuẩn:</em> <code>cos(θ) = (Σ sᵢ · cᵢ) / (√(Σ sᵢ²) · √(Σ cᵢ²))</code>, trong đó <code>sᵢ</code> là độ nhấn của câu chuyện ở trục <code>i</code> và <code>cᵢ</code> là trọng số lăng kính hãng ở trục <code>i</code>.</li>
  <li><strong>Công thức B — Điểm tín hiệu có trọng số + Sàn điểm liệt (VETO):</strong>
    <br /><em>Trực giác đời thường:</em> Kiểm định an toàn máy bay không thể cho cất cánh chỉ vì sơn vỏ, ghế ngồi và suất ăn đều đạt 4/4 trong khi càng hạ cánh bị 1/4.
    <br /><em>Tính tay số nhỏ:</em> Trọng số luyện tập <code>w = [0,20, 0,25, 0,20, 0,15, 0,20]</code> trên <code>CandA = [3,5, 3,5, 1,0, 3,5, 3,5]</code>: <code>S = 0,20(3,5) + 0,25(3,5) + 0,20(1,0) + 0,15(3,5) + 0,20(3,5) = 0,70 + 0,875 + 0,20 + 0,525 + 0,70 = 3,000</code>. Vì <code>factIntegrity = 1,0 ≤ 1,0</code>, cổng điểm liệt phủ quyết kết quả <code>3,000</code> về <code>NO_HIRE_VETO</code>.</li>
</ul>

<pre><code class="language-python"># chay/pvbt-7-5-lab/03-solution-behavioral-math-and-calibration.py (các hàm lõi)
import numpy as np

SIGNAL_WEIGHTS = np.array([0.20, 0.25, 0.20, 0.15, 0.20], dtype=float)
SIGNAL_KEYS = ("ownership", "probeDepth", "factIntegrity", "conflictMaturity", "mechanism")

def calibrated_candidate_score(dims):
    vec = np.array([dims[k] for k in SIGNAL_KEYS], dtype=float)
    weighted = float(np.dot(SIGNAL_WEIGHTS, vec))
    vetoes = []
    if dims["factIntegrity"] &lt;= 1.0:
        vetoes.append("VETO_FACT_INTEGRITY_BREACH")
    if dims["ownership"] &lt;= 1.0:
        vetoes.append("VETO_WE_ONLY_NO_OWNERSHIP")
    if dims["probeDepth"] &lt;= 1.0:
        vetoes.append("VETO_COLLAPSED_AT_LAYER_2")
    verdict = "NO_HIRE_VETO" if vetoes else ("STRONG_HIRE" if weighted &gt;= 3.4 else ("HIRE" if weighted &gt;= 2.8 else "NO_HIRE"))
    return {"weighted": round(weighted, 4), "vetoes": vetoes, "verdict": verdict}

def cosine_alignment(story_vec, company_lens):
    s, c = np.array(story_vec, dtype=float), np.array(company_lens, dtype=float)
    ns, nc = float(np.linalg.norm(s)), float(np.linalg.norm(c))
    return 0.0 if (ns == 0.0 or nc == 0.0) else float(np.dot(s, c) / (ns * nc))

def max_bipartite_non_repeat(slots, story_to_tags):
    adj = {i: [sid for sid, tags in story_to_tags.items() if tag in tags] for i, tag in enumerate(slots)}
    match_story = {}
    def dfs(slot_idx, visited):
        for sid in adj[slot_idx]:
            if sid in visited:
                continue
            visited.add(sid)
            if sid not in match_story or dfs(match_story[sid], visited):
                match_story[sid] = slot_idx
                return True
        return False
    return sum(1 for i in range(len(slots)) if dfs(i, set())), len(slots)</code></pre>
<p>Output chạy thật của <code>.venv/bin/python chay/pvbt-7-5-lab/03-solution-behavioral-math-and-calibration.py</code> (đo trên máy soạn macOS arm64, Python 3.14.6, NumPy 2.5.2, một lần chạy trên dữ liệu tổng hợp <code>seed=42</code> — máy bạn sẽ khác):</p>
<div class="out">=== FIXED BEHAVIORAL MATH &amp; CALIBRATION AUDIT (7.1–7.4) ===
1. Calibration (weighted+veto): CandA=3.0 NO_HIRE_VETO ['VETO_FACT_INTEGRITY_BREACH']
   CandB=3.1 HIRE | CandC=3.77 STRONG_HIRE
2. Lens Alignment: RawDot focused=16.0 &lt; bloated=32.0 (misleading!)
   Cosine focused=0.9847 &gt; bloated=0.8528 (delta=+0.1319, exposes buzzword padding!)
3. Bank Balance: Unbalanced-6 mean=3.37 weakest=('Failure', 0) ready=False
   Balanced-12 mean=3.6833 std=0.2021 weakest=('Conflict', 4) ready=True
4. Non-Repeat 8-Slot Loop Simulation (3,000 synthetic loops, seed=42):
   Bank-6           [........................] clean=  0.0% | avg_distinct=5.4/8
   Bank-9           [###.....................] clean= 10.5% | avg_distinct=6.5/8
   Bank-12 (1-bott) [###################.....] clean= 77.2% | avg_distinct=7.77/8
   Bank-12 (bal&gt;=2) [########################] clean=100.0% | avg_distinct=8.0/8
OK 10/10 assertions passed in 196.11 ms</div>
<p>Nhìn kỹ dòng 4 trên biểu đồ thanh ASCII: ngay cả khi đã có đủ 12 câu chuyện, chỉ cần để sót <em>một</em> nút thắt 1 chuyện (khi cả <code>Hire and Develop the Best</code> lẫn <code>Strive to be Earth's Best Employer</code> đều bám duy nhất vào <code>S11</code>), tỉ lệ qua vòng loop 8 khe sạch không lặp tụt xuống <code>77,2%</code>. Chỉ cần bổ sung một liên kết dự phòng để mọi LP đều đạt độ sâu ≥ 2, nút thắt biến mất và độ phủ sạch vọt lên <code>100,0%</code>!</p>

<h4>Phần 2 — Lời giải Node.js: Kiểm 5 tầng, Xoay góc LP Jaccard, Bất biến Sự thật &amp; Hội đồng Debrief</h4>
<p>Quan sát cách <code>04-solution-loop-debrief-and-guardrails.mjs</code> áp đủ bốn rào chắn tất định lên câu chuyện smoke-test <code>22/01/2026</code> và ca chẩn đoán tải LLM của <code>notes.example</code>:</p>
<pre><code class="language-javascript">// chay/pvbt-7-5-lab/04-solution-loop-debrief-and-guardrails.mjs (các hàm lõi)
export function auditStoryDraft(draft) {
  const wordCount = draft.text.trim().split(/&#92;s+/).filter(Boolean).length;
  const estSec = Math.round((wordCount / 130) * 60);
  const iCount = (draft.text.match(/&#92;b(I|my|myself)&#92;b/g) ?? []).length;
  const weCount = (draft.text.match(/&#92;b(we|our|ourselves)&#92;b/gi) ?? []).length;
  const iRatio = iCount + weCount === 0 ? 0 : Number((iCount / (iCount + weCount)).toFixed(2));
  // Kiểm độ dài mỏ neo (90-260 từ), tỉ lệ iRatio &gt;= 0,60, đủ 5 tầng hỏi xoáy và chặn rò IP/API-key/mật khẩu
}

export function auditLpPivot(angle1, angle2) {
  const sloganRe = /&#92;b(i showed|i demonstrated|i embodied)&#92;s+(dive deep|ownership|customer obsession|insist on the highest standards|bias for action)&#92;b/i;
  const overlap = jaccardOverlap(angle1, angle2);
  const flags = [];
  if (sloganRe.test(angle1) || sloganRe.test(angle2)) flags.push('SLOGAN_NAME_DROPPING');
  if (overlap &gt;= 0.35) flags.push(&#96;HIGH_ANGLE_OVERLAP(&#36;{overlap})&#96;);
  return { jaccard: overlap, flags, status: flags.length === 0 ? 'PASS_DISTINCT_ANGLES' : 'FAIL_PIVOT' };
}

export function scoreBehavioralDebrief(panel) {
  // Đếm lặp storyId giữa 4 phỏng vấn viên và áp 3 điểm liệt (FACT_DRIFT, SECRET_OR_BLAME, SHALLOW_L2_COLLAPSE)
}</code></pre>
<p>Output chạy thật của <code>node chay/pvbt-7-5-lab/04-solution-loop-debrief-and-guardrails.mjs</code> (đo trên máy soạn macOS arm64, Node.js v26.8.1, một lần chạy):</p>
<div class="out">=== FIXED LOOP DEBRIEF &amp; GUARDRAILS AUDIT (7.1–7.4) ===
Fix A (5-Layer+Secrets): BadDraft=BLOCKED_SECRET_LEAK (iRatio=0, layers=1/5, flags=8)
   GoodDraft=BIG_TECH_READY (words=139, ~64s, iRatio=1, layers=5/5, flags=NONE)
Fix B (LP Pivot): BadClone=FAIL_PIVOT (jaccard=0.7692, flags=SLOGAN_NAME_DROPPING,HIGH_ANGLE_OVERLAP(0.7692))
   GoodPivot=PASS_DISTINCT_ANGLES (jaccard=0.0426 &lt; 0.35, flags=NONE)
Fix C (Fact+Sources): BadReframe=FAIL_INTEGRITY (invariant=false, flags=FACT_DRIFT_UNVERIFIED_NUMBERS(50000,99.99)|BUZZWORD_CLAIM|TIER3_FORUM_HEARSAY(2)|INSUFFICIENT_OFFICIAL_SOURCES(0))
   GoodReframe=PASS_FACT_AND_SOURCE_CLEAN (invariant=true, official=3, hearsay=0)
Fix D (4-Int Debrief): CandA avg=2.88 -&gt; NO_HIRE_VETO (VETO_FACT_DRIFT(Int-4 (BR)), FLAG_REPEATED_STORY(S03))
   CandB avg=3.08 distinct=4/4 -&gt; HIRE | CandC avg=3.7 distinct=4/4 -&gt; STRONG_HIRE
Stress test: 5,000 debrief audits completed (vetoes=5000/5000) in 7.65 ms
OK 10/10 assertions passed</div>

<h4>Phần 3 — Mẫu Thẻ Nhắc 1 trang &amp; Khung Đấu tập 15 phút (dùng cho thư mục Mốc 7 thật của bạn)</h4>
<p>Dùng đúng khung Thẻ Nhắc 1 trang này cho từng câu chuyện chủ lực trong thư mục <code>milestone-7-behavioral/cue-cards/</code> (đoạn này là mẫu ghi chú văn bản cho bạn tự điền — không chạy bằng Node/Python; toàn bộ quy tắc kiểm toán tương đương đã chạy thật ở Demo <code>04</code> phía trên):</p>
<pre><code class="language-text">STORY ID: S03 — Post-Deploy Smoke-Test Gate after Stale Build 404 (notes.example, 22/01/2026)
LPs: Insist on the Highest Standards (primary) · Customer Obsession · Dive Deep · Deliver Results
Company Lenses: Amazon (Standards/Mechanism) · Google (Structured Diagnosis) · Shopee/Grab (Release Reliability)

[L1 — 65s STAR Anchor (~135 words, I-owned, NO leaked IPs/keys)]
  S: On 22/01/2026 on notes.example, production served a stale partial build missing /api/v1/tags (HTTP 404).
  T: As sole operator, restore the route fast and ensure stale builds can never slip through silently again.
  A: Verified running container vs Git commit -&gt; swapped clean image -&gt; rejected manual spot-checks -&gt; added automated GET smoke test failing any deploy on 404.
  R: Stale unmounted-route deploys are caught immediately before declaring release success.

[L2 — Rejected Alternative &amp; Trade-off]
  Rejected: Manual browser checklist after deploy (breaks when tired) &amp; full E2E UI suite on every swap (too slow for fast hotfix).
  Accepted trade-off: Lightweight GET smoke-test gate catches unmounted routes in seconds, though POST/auth flows still need separate integration tests.

[L3 — Verifiable Receipts (Fact Vault)]
  Date: 22/01/2026 | Route: /api/v1/tags | Status: HTTP 404 | Artifact: post-deploy smoke-test script in deploy pipeline.

[L4 — Friction / Edge Case]
  What if a GET route returns 200 with stale HTML or empty JSON? Add status + basic payload shape assertions on critical endpoints.

[L5 — Durable Mechanism &amp; 10x Scale]
  Mechanism: Mandatory post-deploy gate in the single deploy script. At 10x scale (multi-instance): wire into load-balancer readiness probes + automated canary rollback.</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Gỡ thêm nút thắt khi vòng loop tăng lên 10 khe trong Python (<code>03</code>):</strong> Giả sử Phỏng vấn viên 4 (Bar Raiser) đòi thêm <em>hai</em> câu chuyện dự phòng trong cùng một buổi (nâng số khe từ <code>k_slots = 8</code> lên <code>k_slots = 10</code>). Đổi <code>k_slots</code> trong <code>03-solution-behavioral-math-and-calibration.py</code> và đo xem kho 12 chuyện cân bằng có giữ nổi mức ≥ 95% sạch không lặp hay không — nếu chưa, tìm đúng nguyên tắc cần thêm câu chuyện thứ ba.</li>
  <li><strong>Thêm bộ bắt "Humblebrag &amp; Đổ lỗi đồng đội" trong Node.js (<code>04</code>):</strong> Mở rộng hàm <code>auditStoryDraft</code> trong <code>04-solution-loop-debrief-and-guardrails.mjs</code> bằng biểu thức chính quy bắt các cờ đỏ kinh điển như <code>"my biggest weakness is I work too hard"</code>, <code>"my teammate was lazy"</code> hay <code>"nothing went wrong"</code>, rồi thêm kiểm thử khẳng định bộ kiểm chặn chúng.</li>
  <li><strong>Ghi âm một phiên đấu tập hỏi xoáy 15 phút bằng tiếng Anh:</strong> Đưa Thẻ Nhắc <code>S03</code> ở trên cho bạn cùng lớp (hoặc nhắc AI một cách trung thực <em>trước</em> buổi phỏng vấn) và yêu cầu họ cắt ngang mỏ neo Tầng 1 ở giây thứ 60 bằng năm câu hỏi "vì sao?" liên tiếp. Bấm giờ từng câu trả lời phụ (mục tiêu 30–45 giây/câu) rồi ghi ít nhất 2 mảnh vá trực tiếp lên Thẻ Nhắc của bạn.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy cả hai tệp khởi đầu lỗi (<code>chay/pvbt-7-5-lab/01-starter-behavioral-math-and-calibration.py</code> và <code>02-starter-loop-debrief-and-guardrails.mjs</code>) rồi ghi ra đủ 4 lỗi toán/hiệu chỉnh và 4 lỗi nội dung/debrief chúng phơi bày.</li>
    <li>Mở <code>03-solution-behavioral-math-and-calibration.py</code>, giữ nguyên biến <code>s_focused = [1.0, 3.0, 1.0, 1.0]</code> để không làm vỡ hai dòng <code>assert</code> kiểm cosin ở cuối <code>main()</code> (nếu sửa đè trực tiếp <code>s_focused</code>, <code>cos_f</code> sẽ tụt xuống <code>~0,5380 &lt; cos_b</code> và ném <code>AssertionError: Cosine hand-check mismatch</code>). Thay vào đó, tự tính tay độ tương đồng cosin của một câu chuyện lệch hướng <code>[4.0, 1.0, 1.0, 1.0]</code> với <code>lens = [1.0, 4.0, 1.0, 2.0]</code> trước (<code>dot = 11</code>, <code>&#8741;s&#8741; = &#8730;19</code>, <code>&#8741;c&#8741; = &#8730;22</code> → <code>~0,5380</code>), rồi thêm một dòng in <code>print("Misaligned:", round(cosine_alignment([4.0, 1.0, 1.0, 1.0], lens), 4))</code> trong <code>main()</code> (hoặc hoàn trả <code>s_focused</code> ngay sau khi đối chiếu số in ra) và chạy script để kiểm khớp với NumPy mà vẫn giữ xanh đủ 10 kiểm thử.</li>
    <li>Mở <code>04-solution-loop-debrief-and-guardrails.mjs</code>, thêm hội đồng thứ tư <code>panelD</code> nơi cả 4 phỏng vấn viên chấm <code>3,6</code> trên 4 chuyện khác nhau, nhưng Phỏng vấn viên 2 gắn <code>veto: 'SECRET_OR_BLAME'</code> (mô phỏng ứng viên đổ lỗi cho đồng đội hoặc lộ bí mật khách hàng), và khẳng định <code>scoreBehavioralDebrief(panelD).decision === 'NO_HIRE_VETO'</code>.</li>
    <li>Tạo tệp <code>milestone7-pack.json</code> (định dạng JSON hợp lệ theo khung <code>validSample</code> trong <code>05-milestone7-validator.mjs</code>), thay từng trường bằng kho 12 câu chuyện thật theo Track A–E, URL trang tuyển dụng chính thức, Thẻ Nhắc 5 tầng, góc xoay LP và biên bản đấu tập 15 phút rồi chạy <code>node chay/pvbt-7-5-lab/05-milestone7-validator.mjs milestone7-pack.json</code> (thử làm sai một trường trước để kiểm chứng lệnh in <code>FAIL</code> và thoát mã khác 0, rồi sửa lại tới khi qua đủ 7 chốt).</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>03-solution-behavioral-math-and-calibration.py</code> in <code>OK 10/10 assertions passed</code>, <code>04-solution-loop-debrief-and-guardrails.mjs</code> in <code>OK 10/10 assertions passed</code> (kèm kiểm thử <code>SECRET_OR_BLAME</code> mới), và <code>node chay/pvbt-7-5-lab/05-milestone7-validator.mjs milestone7-pack.json</code> in <code>PASS: 7/7 checks passed</code> trên chính tệp Mốc 7 của bạn trước khi làm <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-6-quiz">Bài 7.6 (Kiểm tra Chương 7)</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">5-Layer Behavioral Probing (Hỏi xoáy hành vi 5 tầng)</span><span class="v">Thang câu hỏi đào sâu dần (mỏ neo STAR → phương án đã loại → biên lai kiểm được → lỗi biên → cơ chế bền vững ở quy mô 10×) giúp phân biệt trải nghiệm thật với văn mẫu học thuộc.</span></div>
  <div class="kv"><span class="k">Behavioral Veto (Điểm liệt hành vi)</span><span class="v">Tín hiệu loại thẳng trong phòng debrief — như bịa số liệu, lộ bí mật NDA, đổ lỗi đồng đội hoặc gãy ở Tầng 2 — phủ quyết cả điểm trung bình cao.</span></div>
  <div class="kv"><span class="k">Fact Invariance (Bất biến sự thật)</span><span class="v">Kỷ luật giữ nguyên vẹn ngày tháng, mã lỗi và biên lai vận hành đã kiểm chứng khi xoay trọng tâm câu chuyện sang lăng kính văn hoá của hãng khác.</span></div>
  <div class="kv"><span class="k">Cosine Lens Alignment (Độ khớp lăng kính cosin)</span><span class="v">Độ tương đồng vector đã chuẩn hoá cos(θ) = (s·c)/(‖s‖·‖c‖) đo hướng khớp thật sự với ưu tiên của hãng mà không thưởng điểm cho bài nói nhồi từ khoá.</span></div>
  <div class="kv"><span class="k">Angle-Pivot Jaccard Overlap (Độ trùng góc xoay Jaccard)</span><span class="v">Tỉ lệ |A ∩ B| / |A ∪ B| số từ mang nghĩa trùng giữa hai góc xoay LP của cùng một sự cố; giữ dưới 0,35 để bảo đảm hai góc kể tách biệt thật sự.</span></div>
  <div class="kv"><span class="k">Bipartite Non-Repeat Loop Matching (Cặp ghép không lặp vòng loop)</span><span class="v">Cách phân bổ K câu chuyện riêng biệt cho K khe hành vi qua 4 phỏng vấn viên để không lặp chuyện trong phòng debrief và không kẹt nút thắt 1 chuyện.</span></div>
  <div class="kv"><span class="k">1-Page Cue Card (Thẻ nhắc 1 trang)</span><span class="v">Phiếu gạch đầu dòng gói gọn mỏ neo STAR ≤2 phút, biên lai cứng, phương án đã loại và cơ chế hệ thống — thay cho bài văn học thuộc dễ gãy khi bị ngắt lời.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Điểm trung bình phẳng và kiểm từng LP rời rạc tạo ra ảo ảnh nguy hiểm — trong phòng debrief 4 phỏng vấn viên thật, một con số bịa, một pha lộ bí mật hay lặp chuyện nông sẽ phủ quyết cả ba vòng tốt.</li>
  <li>Mỗi câu chuyện chủ lực phải chịu được hỏi xoáy 5 tầng với mỏ neo ≤2 phút, tỉ lệ sở hữu <code>"em"</code> ≥60%, không rò thông tin mật NDA và kết bằng một <em>cơ chế</em> hệ thống cụ thể (không phải lời hứa "sẽ cẩn thận hơn").</li>
  <li>Khi xoay cùng một sự cố thật sang nhiều Amazon Leadership Principles (như vụ smoke-test <code>22/01/2026</code>), hãy đổi góc quyết định tách biệt rõ ràng (Jaccard &lt; 0,35) và không bao giờ đọc khẩu hiệu tên LP.</li>
  <li>Xoay lăng kính cho Google, Microsoft, Apple, Meta, NVIDIA, Shopee hay Grab phải bám chặt trang tuyển dụng chính thức Tầng 1 và giữ tuyệt đối Bất biến Sự thật — cosin thưởng cho sự sắc nét, không thưởng cho nhồi từ khoá.</li>
  <li>Một kho 12 câu chuyện cân bằng đạt độ sâu ≥ 2 cho từng cụm chủ đề lẫn từng LP sẽ xoá sạch nút thắt 1 chuyện (kéo tỉ lệ vòng loop 8 khe sạch không lặp từ <code>77,2%</code> lên <code>100,0%</code>).</li>
  <li>Chốt <strong>Mốc dự án 7</strong> đạt <code>PASS: 7/7 checks passed</code> trước khi sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-6-quiz">Bài 7.6 (Kiểm tra Chương 7)</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-1-neu-da-hoc-tieng-anh">Chương 8 (Phỏng vấn bằng tiếng Anh)</a>.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon (Chính thức)</span><span class="lc-sub">Hướng dẫn chính thức về phỏng vấn hành vi theo STAR, câu hỏi đào sâu và cách Amazon đánh giá bằng chứng thực tế.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Leadership Principles (Nguyên văn chính thức)</span><span class="lc-sub">Luôn mở trang chính thức này để đối chiếu nguyên văn mới nhất của đủ 16 Leadership Principles trước khi chốt ma trận Mốc 7.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire (Chính thức)</span><span class="lc-sub">Tổng quan chính thức về phỏng vấn cấu trúc hành vi và tình huống giả định, chấm phiếu độc lập và hội đồng tuyển dụng của Google.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Tips (Chính thức)</span><span class="lc-sub">Gợi ý chuẩn bị phỏng vấn chính thức từ Microsoft nhấn mạnh tư duy học hỏi, phối hợp nhóm và tác động đo được.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers Singapore (Chính thức)</span><span class="lc-sub">Cổng tuyển dụng chính thức của công ty sản phẩm khu vực để kiểm tra trực tiếp mô tả vai trò và văn hoá đội ngũ.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grab Careers (Chính thức)</span><span class="lc-sub">Trang tuyển dụng chính thức của Grab tại Đông Nam Á — luôn ưu tiên nguồn Tầng 1 thay cho tin đồn diễn đàn.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture (Chính thức)</span><span class="lc-sub">Tài liệu chuẩn mực về văn hoá phân tích sự cố không đổ lỗi và xây cơ chế phòng ngừa bền vững trong phỏng vấn hành vi.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Postmortem chính thức sự cố CSDL (31/01/2017)</span><span class="lc-sub">Ví dụ công khai kinh điển về cách nhận lỗi nghiêm trọng một cách trung thực, báo tác động thật và xây rào chắn hệ thống.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.6 — Chapter 7 quiz|||7.6 — Kiểm tra Chương 7",
      slug: "pvbt-7-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 7: phỏng vấn hành vi đào sâu năm tầng và hiệu chỉnh phạm vi/số liệu kiểm được (7.1), 16 Amazon Leadership Principles kèm 4 cặp đối lập và kỹ thuật xoay góc không kể trùng chuyện (7.2), đọc văn hoá hãng từ nguồn chính thức kèm giữ bất biến sự thật qua ba cụm xung đột–thất bại–ảnh hưởng (7.3), cùng kho 12 câu chuyện có biên lai, Thẻ Nhắc 1 trang và vòng đấu tập hỏi xoáy 15 phút (7.4).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.6 · Chapter 7 Quiz</span>
<h2>Check whether your behavioral stories survive five-level big-tech probing</h2>
<p class="lead">Eight scenario-based questions covering all four teaching lessons of Chapter 7 in exact order &mdash; two questions per lesson: upgrading basic STAR to five-level probing, scope calibration, opening pacing, and verifiable evidence without fabricating a single user (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-1-neu-da-hoc-star">7.1</a>); mapping real projects across all 16 Amazon Leadership Principles, balancing the four tension pairs, translating student scope honestly, and angle-pivoting without repeating stories across a loop (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">7.2</a>); reading company culture strictly from official career pages, reframing one incident across Google, Microsoft, Apple, Meta, NVIDIA, and Shopee/Grab with fact invariance, and answering conflict, blameless failure, and influence-without-authority follow-ups (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">7.3</a>); and building a 12-story matrix with hard receipts, 1-page Cue Cards, and 15-minute follow-up sparring drills (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">7.4</a>). Take this 12-minute check from memory &mdash; alongside <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-5-lab">Lab 7</a> &mdash; before moving to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-1-neu-da-hoc-tieng-anh">Chapter 8</a>.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2 &mdash; STAR Stories</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-4-ngan-hang">IT Interview Prep 3.4 &mdash; 30-Question Behavioral Bank</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">IT Interview Prep 2.3 &mdash; Failure &amp; Incidents</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-1-nhom">IT Interview Prep 3.1 &mdash; Teamwork &amp; Conflict</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4 &mdash; Postmortem</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Agile Teamwork 10.1 &mdash; NDA Boundaries</a>, <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Self-Upgrade 3.4 &mdash; Evidence-Backed Confidence</a>, and <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-4-4-phan-bien-ky-thuat">Self-Upgrade 4.4 &mdash; Technical Disagreement</a>: basic four-box STAR structure, introductory behavioral prompts, core postmortem etiquette, and NDA basics. This quiz does not re-test those foundations &mdash; it tests strictly what big-tech and regional behavioral loops probe in Chapter 7. Aim for at least <strong>7/8</strong>; revisit any linked lesson where you hesitate before starting Chapter 8.</p></div>

<h3>Self-check before you start</h3>
<p>Run this six-point checklist from memory before clicking Start &mdash; like an engineer reviewing an evidence packet before an onsite debrief:</p>
<ul>
  <li><strong>I can survive all five probing layers and pace a 12-minute behavioral slot cleanly (7.1):</strong> keep the opening STAR anchor tight at <code>1&ndash;2 min</code> (<code>~130&ndash;260</code> words at <code>130 wpm</code>, <code>I/we</code> ratio well above <code>0.60</code>, zero hype adjectives, zero leaked IPv4 addresses or API keys) so roughly 10 minutes remain for L2 Alternatives &amp; Trade-offs, L3 Data &amp; Verification, L4 Friction / Failure Modes, and L5 Durable Mechanisms &amp; 10&times; Hindsight (clearing <code>5/5</code> instead of stalling at L2 <code>1/5</code> or L4 <code>3/5</code>).</li>
  <li><strong>I can raise signal without inventing a single user or metric (7.1):</strong> understand why calibrating the exact same real <code>02/05/2026</code> <code>notes.example</code> incident (<code>64</code> test files on production R2 + dozens of bounced report emails &rarr; auto-enabled storage/email sandbox) lifts a hypothetical training score from <code>2.375</code> (Basic STAR) to <code>3.675/4.000</code> (<code>+1.300</code>) purely through clearer scope, verifiable receipts, and durable mechanisms &mdash; while keeping explicit <code>[fill in real number]</code> placeholders for <code>LabFlow</code> until measured.</li>
  <li><strong>I can map all 16 Amazon Leadership Principles, balance the 4 tension pairs, and pivot angles without repeating stories (7.2):</strong> verify exact wording on the official <code>amazon.jobs</code> page; balance <code>Bias for Action &harr; Dive Deep</code>, <code>Insist on the Highest Standards &harr; Deliver Results</code>, <code>Think Big &harr; Frugality</code>, and <code>Have Backbone; Disagree and Commit &harr; Earn Trust</code>; translate student/new-grad scope honestly for leadership-sounding principles; pivot one real incident (<code>19&ndash;12/03/2026</code> desktop release: <code>11</code> version bumps in <code>4.5h</code>, <code>concurrency:</code> queueing) across 3 distinct angles with low Jaccard overlap (<code>0.0746</code>, <code>0.0882</code>, <code>0.1525 &lt; 0.35</code>); and expand beyond 8 rigid stories (<code>P(0 repeats) = 0.0190 &rarr; 0.2705 &rarr; 0.8985</code> in synthetic 8-slot loops).</li>
  <li><strong>I can filter company culture sources and reframe stories with strict fact invariance (7.3):</strong> prioritize Tier-1 official career pages and Tier-2 official technical docs over Tier-3 forum hearsay (<code>85.7%</code> vs <code>25.0%</code> source hygiene); keep every date, commit count, and outcome locked when shifting one sample story (<code>15/04/2026</code> pushing <code>HEAD</code> leaked <code>19</code> undeployed commits &rarr; pinned commit <code>SHA</code>) across Google, Microsoft, Apple, and Shopee/Grab lenses (lifting hypothetical cosine alignment from <code>0.7015</code> to <code>0.9744</code> with <code>Invariant=true</code>) while rejecting embellished numbers (<code>12,000</code>, <code>99.9%</code>) and buzzword declarations ("I am very Googley").</li>
  <li><strong>I can answer Conflict, Blameless Failure, and Influence-Without-Authority follow-ups cleanly (7.3):</strong> resolve technical disagreement with concrete trade-off data (<code>23/01 &amp; 26/01/2026</code> deploy races &rarr; single manual script + home builds); own real failures without blaming teammates or disguising humblebrags (<code>10/03/2026</code> VPS down to <code>1.8 GB</code> free / <code>7.6 GB</code> cache, modeled on Google SRE and GitLab.com's <code>31/01/2017</code> postmortem); and demonstrate influence through shared guardrails and verifiable defaults rather than a manager title.</li>
  <li><strong>I can audit a 12-story matrix with hard receipts and run 15-minute sparring drills (7.4):</strong> maintain backup depth <code>&ge; 2</code> across all 6 themes (reaching <code>0.9402</code> clean 8-slot loops vs <code>0.0000</code> for 6 stories and <code>0.4736</code> for 9 stories in synthetic runs, and spotting thin themes like <code>Collaboration &amp; Conflict</code> at <code>depth=2</code>); replace memorized 400-word scripts with 1-page Cue Cards (e.g., <code>S08</code> TaskHub agent <code>lease</code>/<code>heartbeat</code> 60s scanner); and rehearse 6 follow-up categories in 15-minute sparring cycles (<code>2m &rarr; 6m &rarr; 4m &rarr; 3m</code>) until weak answers (<code>0/5</code>, <code>4/5</code> missing scale risk) reach <code>5/5</code> within <code>&le; 45s</code>, using AI strictly for pre-interview practice without leaking NDA secrets.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; the two mistakes learners make most often on Chapter 7 questions.</strong> First, treating big-tech behavioral rounds as a memorized speech contest: reciting a 5-minute unbroken STAR monologue, dropping slogans like "I demonstrated Dive Deep and Googleyness", or padding student stories with invented percentages ("500 users", "99.9% uptime") &mdash; all of which shatter immediately at Layer 2&ndash;3 when the interviewer asks for logs, commit hashes, or rejected alternatives. Second, entering a multi-interviewer loop with too few stories, thin backup depth, or defensive answers on conflict and failure: repeating the exact same story to two interviewers without a backup, hiding real failure behind a disguised compliment (humblebrag), skipping the risk/scale limitation of your own fix (e.g., building on one home machine), or pasting live production credentials and NDA data into an interview answer or an AI practice prompt. In big-tech debriefs, verifiable honesty and durable mechanisms always beat polished theatrics.</p></div>

<h3>Chapter 7 map &mdash; what these 8 questions test</h3>
<p>The eight questions follow Lessons 7.1 through 7.4 in exact order &mdash; two scenario questions per lesson covering every core signal tested in big-tech and regional behavioral rounds:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Q1 · 7.1 (Part 1)</span><span class="lz-t">5-Level Probing &amp; Pacing</span><span class="lz-d">Surviving L1&rarr;L5 on the sample <code>notes.example</code> LLM gateway, 1&ndash;2 min opening pacing, <code>I/we</code> ratio, and avoiding IP/key leaks.</span></div>
  <div class="lz-step"><span class="lz-k">Q2 · 7.1 (Part 2)</span><span class="lz-t">Scope &amp; Honest Metrics</span><span class="lz-d">Why the same <code>02/05/2026</code> R2/email incident jumps <code>+1.300</code> via evidence &amp; mechanism, and keeping <code>LabFlow</code> placeholders honest.</span></div>
  <div class="lz-step"><span class="lz-k">Q3 · 7.2 (Part 1)</span><span class="lz-t">16 LPs &amp; 4 Tension Pairs</span><span class="lz-d">Checking official wording, balancing all 4 LP tension pairs, translating student scope honestly, and never reciting LP slogans.</span></div>
  <div class="lz-step"><span class="lz-k">Q4 · 7.2 (Part 2)</span><span class="lz-t">Angle Pivot &amp; Non-Repeat</span><span class="lz-d">Pivoting <code>19&ndash;12/03/2026</code> across 3 LP angles (Jaccard <code>&lt;0.35</code>) and why 10+ pivoted stories stop loop repeats (<code>0.0190 &rarr; 0.8985</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Q5 · 7.3 (Part 1)</span><span class="lz-t">Official Culture &amp; Invariance</span><span class="lz-d">Tier-1/2 official sources over hearsay, and reframing <code>15/04/2026</code> (<code>19</code> commits &rarr; pinned <code>SHA</code>) across 4 company lenses with <code>Invariant=true</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Q6 · 7.3 (Part 2)</span><span class="lz-t">Conflict, Failure &amp; Influence</span><span class="lz-d">Handling deploy-race conflict, blameless disk-full failure (GitLab <code>31/01/2017</code> standard), and influence without a manager title.</span></div>
  <div class="lz-step"><span class="lz-k">Q7 · 7.4 (Part 1)</span><span class="lz-t">12-Story Matrix &amp; Receipts</span><span class="lz-d">Backup depth <code>&ge;2</code> per theme, why 12 stories hit <code>0.9402</code> clean loops (vs 6/9), readiness <code>R</code>, and rejecting unverified percentages.</span></div>
  <div class="lz-step"><span class="lz-k">Q8 · 7.4 (Part 2)</span><span class="lz-t">Cue Cards &amp; 15m Sparring</span><span class="lz-d">1-page Cue Cards vs 400-word essays, 6-category follow-up deck on <code>S04</code>, patching missed scale risks (<code>4/5 &rarr; 5/5</code>), and ethical AI prep.</span></div>
</div>

<p>Quick visual recap of the four Chapter 7 pillars:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Five-Level Depth &amp; Scope (7.1)</span><span class="lz-v">Open crisp in 1&ndash;2 minutes so the interviewer has room to probe trade-offs, data, failure modes, and durable mechanisms &mdash; never fabricate numbers.</span></div>
  <div class="lz-layer"><span class="lz-k">Amazon LPs &amp; Non-Repeat (7.2)</span><span class="lz-v">Cover all 16 LPs and 4 tension pairs from official wording, pivot one real story cleanly by signal, and keep spare stories so loop interviewers hear fresh evidence.</span></div>
  <div class="lz-layer"><span class="lz-k">Multi-Company Culture (7.3)</span><span class="lz-v">Read official hiring pages directly, rotate emphasis while locking every fact invariant, and answer conflict, failure, and influence without blame or ego.</span></div>
  <div class="lz-layer"><span class="lz-k">12-Story Bank &amp; Sparring (7.4)</span><span class="lz-v">Back every metric with a log/Git/config receipt, condense stories onto 1-page Cue Cards, and stress-test follow-ups under a stopwatch before the real loop.</span></div>
</div>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Interviewing at Amazon &mdash; Official Guide</span><span class="lc-sub">Official guidance on behavioral interviews, STAR structure, and why interviewers probe deeply for specifics and metrics.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Leadership Principles &mdash; Official Text</span><span class="lc-sub">Primary source for verifying the exact wording of all Amazon Leadership Principles before mapping your stories.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">How Google Hires &mdash; Official Hiring Process</span><span class="lc-sub">Official overview of structured behavioral and hypothetical interviews, evaluation rubrics, and independent review.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers &mdash; Official Hiring Tips</span><span class="lc-sub">Official guidance on how Microsoft evaluates learning from setbacks, collaboration, and customer impact.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Postmortem Culture (Official)</span><span class="lc-sub">Authoritative guide to blameless postmortems: fixing systems and guardrails rather than blaming individuals.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem of Jan 31, 2017 Database Outage</span><span class="lc-sub">Real public gold-standard failure story: transparent timeline, root causes, and concrete corrective mechanisms without blame.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.6 · Kiểm tra Chương 7</span>
<h2>Kiểm tra xem câu chuyện behavioral của bạn có trụ vững qua năm tầng hỏi xoáy ở big tech chưa</h2>
<p class="lead">Tám câu hỏi tình huống phủ trọn toàn bộ bốn bài dạy của Chương 7 theo đúng thứ tự &mdash; đúng hai câu mỗi bài: nâng cấp STAR cơ bản lên thang đào sâu năm tầng, hiệu chỉnh phạm vi, nhịp mở bài và số liệu kiểm được không bịa dù một người dùng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-1-neu-da-hoc-star">Bài 7.1</a>); ghép dự án thật phủ đủ 16 Amazon Leadership Principles, cân bằng bốn cặp nguyên tắc đối lập, dịch phạm vi trung thực ở mức sinh viên và xoay góc kể không bị trùng chuyện trong vòng loop (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Bài 7.2</a>); đọc văn hoá hãng chỉ từ trang tuyển dụng chính thức, xoay một sự cố qua lăng kính Google, Microsoft, Apple, Meta, NVIDIA và Shopee/Grab với bất biến sự thật, cùng cách xử lý ba cụm xung đột, thất bại không đổ lỗi và ảnh hưởng không cần quyền (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-3-van-hoa-hang">Bài 7.3</a>); và dựng kho 12 câu chuyện có biên lai cứng, Thẻ Nhắc 1 trang cùng vòng đấu tập hỏi xoáy 15 phút (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Bài 7.4</a>). Hãy tự trả lời bằng trí nhớ trong 12 phút &mdash; song hành cùng <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-5-lab">Lab 7</a> &mdash; trước khi bước sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-1-neu-da-hoc-tieng-anh">Chương 8</a>.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2 &mdash; Câu chuyện STAR</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-4-ngan-hang">IT Interview Prep 3.4 &mdash; Ngân hàng 30 câu hỏi hành vi</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">IT Interview Prep 2.3 &mdash; Kể về thất bại và sự cố</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-1-nhom">IT Interview Prep 3.1 &mdash; Làm nhóm và xung đột</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4 &mdash; Báo cáo sau sự cố</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Agile Teamwork 10.1 &mdash; NDA và ranh giới được nói</a>, <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Nâng cấp bản thân 3.4 &mdash; Tự tin từ bằng chứng</a> và <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-4-4-phan-bien-ky-thuat">Nâng cấp bản thân 4.4 &mdash; Phản biện kỹ thuật</a>: khung bốn ô STAR cơ bản, danh mục câu hỏi hành vi nhập môn, phép lịch sự postmortem và ranh giới bảo mật NDA. Bài kiểm tra này không hỏi lại phần nhập môn đó mà kiểm tra trọn phần riêng của vòng behavioral ở big tech và công ty khu vực trong Chương 7. Hãy nhắm tối thiểu <strong>7/8</strong>; phân vân câu nào thì mở đúng bài đã gắn link ôn lại trước khi sang Chương 8.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<p>Trước khi bấm Bắt đầu, tự rà nhanh sáu gạch đầu dòng dưới đây &mdash; giống kỹ sư rà lại hồ sơ bằng chứng trước phiên họp chốt điểm của hội đồng tuyển dụng:</p>
<ul>
  <li><strong>Tôi làm được &mdash; trụ vững cả năm tầng hỏi xoáy và giữ nhịp khung giờ 12 phút (7.1):</strong> giữ đoạn mở bài neo STAR gọn trong <code>1&ndash;2 phút</code> (<code>~130&ndash;260</code> từ ở nhịp <code>130 từ/phút</code>, tỷ lệ <code>I/we</code> cao hơn <code>0,60</code>, không tính từ phóng đại, không lộ địa chỉ IPv4 hay khoá API) để dành trọn ~10 phút cho Tầng 2 Phương án đã loại &amp; đánh đổi, Tầng 3 Dữ liệu &amp; kiểm chứng, Tầng 4 Va chạm/lỗi biên và Tầng 5 Cơ chế bền vững &amp; nhìn lại ở quy mô 10&times; (đạt <code>5/5</code> thay vì gãy ở Tầng 2 <code>1/5</code> hay Tầng 4 <code>3/5</code>).</li>
  <li><strong>Tôi làm được &mdash; nâng tín hiệu phỏng vấn mà không bịa dù chỉ một người dùng (7.1):</strong> hiểu vì sao trên đúng cùng sự cố mẫu <code>02/05/2026</code> của <code>notes.example</code> (<code>64</code> tệp rác trên bucket R2 production + hàng chục thư báo cáo bị trả về &rarr; hộp cát lưu trữ/email tự bật ngoài production), mô hình luyện tập giả định nhảy từ <code>2,375</code> (STAR cơ bản) lên <code>3,675/4,000</code> (<code>+1,300</code> điểm) thuần nhờ làm rõ phạm vi, biên lai kiểm được và cơ chế chặn tái diễn &mdash; đồng thời giữ nguyên ô <code>[điền số thật của bạn]</code> cho <code>LabFlow</code> tới khi đo thật.</li>
  <li><strong>Tôi làm được &mdash; phủ đủ 16 Amazon Leadership Principles, cân bằng 4 cặp đối lập và xoay góc không trùng chuyện (7.2):</strong> mở trang chính thức <code>amazon.jobs</code> đối chiếu nguyên văn; giữ cân bằng bốn cặp <code>Bias for Action &harr; Dive Deep</code>, <code>Insist on the Highest Standards &harr; Deliver Results</code>, <code>Think Big &harr; Frugality</code> và <code>Have Backbone; Disagree and Commit &harr; Earn Trust</code>; dịch phạm vi sinh viên trung thực cho các nguyên tắc nghe giống quản lý; xoay một sự cố thật (phát hành app desktop <code>19&ndash;12/03/2026</code>: <code>11</code> lần tăng phiên bản trong <code>4,5</code> giờ, <code>concurrency:</code> chỉ xếp hàng) sang 3 góc tách biệt với độ trùng Jaccard thấp (<code>0,0746</code>, <code>0,0882</code>, <code>0,1525 &lt; 0,35</code>); và mở rộng vượt mốc 8 chuyện cứng (<code>P(0 trùng) = 0,0190 &rarr; 0,2705 &rarr; 0,8985</code> trong mô phỏng 8 khe).</li>
  <li><strong>Tôi làm được &mdash; lọc nguồn văn hoá chính thức và giữ bất biến sự thật khi đổi lăng kính hãng (7.3):</strong> ưu tiên Tầng 1 trang tuyển dụng chính thức và Tầng 2 tài liệu kỹ thuật gốc thay cho tin đồn diễn đàn Tầng 3 (tỷ lệ nguồn chính thức <code>85,7%</code> so với <code>25,0%</code>); khoá cứng ngày tháng, số commit và kết quả khi xoay cùng một sự cố thật (<code>15/04/2026</code> đẩy <code>HEAD</code> làm lọt <code>19</code> commit chưa deploy &rarr; chốt mã <code>SHA</code>) qua lăng kính Google, Microsoft, Apple và Shopee/Grab (đẩy độ khớp cosin giả định từ <code>0,7015</code> lên <code>0,9744</code> với <code>Invariant=true</code>), đồng thời loại thẳng bản tô hồng thêm số giả (<code>12.000</code>, <code>99,9%</code>) và khẩu hiệu sáo ("I am very Googley").</li>
  <li><strong>Tôi làm được &mdash; xử lý gọn ba cụm câu hỏi Xung đột, Thất bại không đổ lỗi và Ảnh hưởng không cần quyền (7.3):</strong> giải quyết bất đồng kỹ thuật bằng dữ liệu đánh đổi (sự cố đua deploy <code>23/01 &amp; 26/01/2026</code> &rarr; 1 script tay + build máy nhà); nhận trách nhiệm thất bại thật không đổ lỗi và không ngụy trang kiểu tự khen (đĩa VPS <code>10/03/2026</code> còn <code>1,8 GB</code> / cache <code>7,6 GB</code>, theo chuẩn Google SRE và postmortem thật của GitLab.com ngày <code>31/01/2017</code>); và chứng minh ảnh hưởng bằng cơ chế chốt chặn chung chứ không dựa vào chức danh sếp.</li>
  <li><strong>Tôi làm được &mdash; kiểm toán kho 12 câu chuyện có biên lai cứng và chạy vòng đấu tập hỏi xoáy 15 phút (7.4):</strong> giữ độ sâu dự phòng <code>&ge; 2</code> cho cả 6 chủ đề (đạt <code>0,9402</code> vòng loop 8 khe sạch không trùng so với <code>0,0000</code> của kho 6 chuyện và <code>0,4736</code> của kho 9 chuyện trong mô phỏng, đồng thời nhận diện cột mỏng <code>Collaboration &amp; Conflict</code> ở mức <code>depth=2</code>); thay bài văn học thuộc 400 chữ bằng Thẻ Nhắc 1 trang (như <code>S08</code> TaskHub agent <code>lease</code>/<code>heartbeat</code> bộ quét 60 giây); và luyện 6 mũi hỏi xoáy theo vòng 15 phút (<code>2p &rarr; 6p &rarr; 4p &rarr; 3p</code>) để vá lỗi bỏ quên rủi ro quy mô (<code>4/5 &rarr; 5/5</code> trong <code>&le; 45 giây</code>), chỉ dùng AI trung thực trước buổi phỏng vấn và không dán bí mật NDA.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; hai lỗi học viên hay chọn nhầm nhất trong bài kiểm tra Chương 7.</strong> Thứ nhất là coi vòng behavioral ở big tech như cuộc thi đọc diễn văn học thuộc: độc thoại STAR liền mạch 5 phút không chừa chỗ hỏi xoáy, đọc khẩu hiệu tên nguyên tắc kiểu "em rất Dive Deep và rất Googley", hoặc bịa thêm phần trăm và quy mô ảo ("500 người dùng", "99,9% uptime") &mdash; tất cả đều sụp đổ ngay ở Tầng 2&ndash;3 khi người phỏng vấn hỏi biên lai log, mã commit hay phương án đã loại. Thứ hai là bước vào vòng loop nhiều người chấm với kho chuyện quá mỏng hoặc phản ứng phòng thủ trước xung đột và thất bại: kể trùng đúng một chuyện cho hai phỏng vấn viên vì thiếu chuyện dự phòng, giấu thất bại thật sau một lời tự khen khéo (humblebrag), né tránh điểm gãy ở quy mô 10&times; của chính giải pháp mình chọn (như rủi ro máy nhà mất mạng), hoặc làm lộ IP/khoá bí mật và thông tin NDA khi kể chuyện hay lúc nhờ AI luyện tập. Trong phiên họp chốt điểm của big tech, sự trung thực có biên lai và cơ chế phòng tái diễn luôn thắng kịch bản bóng bẩy.</p></div>

<h3>Mạch Chương 7 &mdash; tám câu hỏi kiểm tra những gì</h3>
<p>Tám câu hỏi đi đúng theo thứ tự từ Bài 7.1 tới Bài 7.4 &mdash; đúng hai câu tình huống cho mỗi bài, phủ trọn mọi tín hiệu trọng yếu của vòng behavioral ở big tech và công ty khu vực:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Câu 1 · 7.1 (Phần 1)</span><span class="lz-t">Hỏi xoáy 5 tầng &amp; Nhịp nói</span><span class="lz-d">Trụ vững L1&rarr;L5 trên cổng LLM mẫu của notes.example<code></code>, mở bài 1&ndash;2 phút, tỷ lệ <code>I/we</code> và chặn rò IP/khoá bí mật.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 2 · 7.1 (Phần 2)</span><span class="lz-t">Phạm vi &amp; Số trung thực</span><span class="lz-d">Vì sao cùng sự cố R2/email <code>02/05/2026</code> tăng <code>+1,300</code> điểm nhờ biên lai &amp; cơ chế, và giữ ô chờ <code>LabFlow</code> trung thực.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 3 · 7.2 (Phần 1)</span><span class="lz-t">16 LP &amp; 4 cặp đối lập</span><span class="lz-d">Đọc nguyên văn chính thức, cân bằng 4 cặp LP đối lập, dịch phạm vi sinh viên trung thực và tránh đọc vẹt tên nguyên tắc.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 4 · 7.2 (Phần 2)</span><span class="lz-t">Xoay góc &amp; Tránh trùng</span><span class="lz-d">Xoay vụ <code>19&ndash;12/03/2026</code> sang 3 góc LP (Jaccard <code>&lt;0,35</code>) và vì sao 10+ chuyện xoay góc chặn trùng loop (<code>0,0190 &rarr; 0,8985</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Câu 5 · 7.3 (Phần 1)</span><span class="lz-t">Nguồn chính thức &amp; Bất biến</span><span class="lz-d">Lọc nguồn Tầng 1/2 thay tin đồn, xoay vụ <code>15/04/2026</code> (<code>19</code> commit &rarr; chốt <code>SHA</code>) qua 4 lăng kính hãng giữ <code>Invariant=true</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 6 · 7.3 (Phần 2)</span><span class="lz-t">Xung đột, Thất bại, Ảnh hưởng</span><span class="lz-d">Xử lý bất đồng đua deploy, nhận thất bại đầy đĩa không đổ lỗi (chuẩn GitLab <code>31/01/2017</code>) và tạo ảnh hưởng không cần chức danh.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 7 · 7.4 (Phần 1)</span><span class="lz-t">Ma trận 12 chuyện &amp; Biên lai</span><span class="lz-d">Độ sâu <code>&ge;2</code> mỗi chủ đề, vì sao kho 12 chuyện đạt <code>0,9402</code> vòng sạch (so với 6/9), điểm sẵn sàng <code>R</code> và chặn % không biên lai.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 8 · 7.4 (Phần 2)</span><span class="lz-t">Thẻ Nhắc &amp; Đấu tập 15p</span><span class="lz-d">Thẻ Nhắc 1 trang thay bài văn 400 chữ, 6 mũi hỏi xoáy trên <code>S04</code>, vá lỗi sót rủi ro quy mô (<code>4/5 &rarr; 5/5</code>) và luyện AI trung thực.</span></div>
</div>

<p>Nhìn nhanh bốn trụ cột của Chương 7:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Đào sâu 5 tầng &amp; Phạm vi (7.1)</span><span class="lz-v">Mở bài gọn 1&ndash;2 phút để người phỏng vấn có đất đào sâu đánh đổi, dữ liệu, điểm gãy và cơ chế bền vững &mdash; tuyệt đối không bịa con số.</span></div>
  <div class="lz-layer"><span class="lz-k">Amazon LP &amp; Tránh trùng (7.2)</span><span class="lz-v">Phủ đủ 16 nguyên tắc và 4 cặp đối lập theo trang chính thức, xoay góc sạch theo tín hiệu và giữ chuyện dự phòng để không lặp giữa các vòng.</span></div>
  <div class="lz-layer"><span class="lz-k">Văn hoá đa hãng (7.3)</span><span class="lz-v">Đọc trực tiếp trang tuyển dụng của từng hãng, xoay trọng tâm nhưng khoá chặt sự thật bất biến, và trả lời xung đột, thất bại, ảnh hưởng không đổ lỗi.</span></div>
  <div class="lz-layer"><span class="lz-k">Kho 12 chuyện &amp; Đấu tập (7.4)</span><span class="lz-v">Gắn mọi số liệu với biên lai log/Git/config, nén chuyện thành Thẻ Nhắc 1 trang và đấu tập hỏi xoáy có bấm giờ trước ngày phỏng vấn thật.</span></div>
</div>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Interviewing at Amazon &mdash; Hướng dẫn chính thức</span><span class="lc-sub">Tài liệu chính thức về phỏng vấn hành vi, cấu trúc STAR và lý do người phỏng vấn đào sâu vào chi tiết và số liệu cụ thể.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Leadership Principles &mdash; Nguyên văn chính thức</span><span class="lc-sub">Nguồn gốc để tự đối chiếu nguyên văn mới nhất của toàn bộ các Amazon Leadership Principles trước khi ghép câu chuyện.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">How Google Hires &mdash; Quy trình tuyển dụng chính thức</span><span class="lc-sub">Tổng quan chính thức về phỏng vấn cấu trúc (hành vi và tình huống giả định), thang tiêu chí và hội đồng rà soát độc lập.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers &mdash; Gợi ý phỏng vấn chính thức</span><span class="lc-sub">Hướng dẫn chính thức về cách Microsoft đánh giá tinh thần học hỏi từ va vấp, hợp tác và tác động hướng tới người dùng.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Văn hoá Postmortem không đổ lỗi (Chính thức)</span><span class="lc-sub">Tài liệu chuẩn mực về văn hoá postmortem không đổ lỗi: tập trung sửa hệ thống và rào chắn thay vì tìm cá nhân để trách phạt.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Postmortem chính thức sự cố CSDL GitLab.com ngày 31/01/2017</span><span class="lc-sub">Hình mẫu kể chuyện thất bại công khai thật: dòng thời gian minh bạch, nguyên nhân gốc và các cơ chế khắc phục cụ thể không đổ lỗi.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In a 12-minute behavioral slot at a big-tech loop (Lesson 7.1), you discuss building notes.example's unified LLM gateway (task->model env map, 3-provider fallback + 10-min/30s 401/403 circuit breaker, 2-tier daily budget, background AI jobs OFF by default). Your practice audit shows: Answer A passes L1 Opening STAR only (1/5, breaks at L2); Answer B stalls at L4 Friction/Failure Mode (3/5); Answer C clears all 5 layers (5/5). Meanwhile the pacing linter flags DRAFT-1 (41 words, ~0.32 min, I/we = 0/7, hype words like 'significantly') and DRAFT-2 (contains a raw IPv4 address and API key prefix), while DRAFT-3 passes cleanly (130 words, ~1 min @ 130 wpm, I/we = 5/0, 3 verifiable numbers, zero leaks). How should you deliver this story in the real loop?|||Trong một khung giờ behavioral 12 phút ở vòng tuyển big tech (Bài 7.1), bạn kể chuyện dựng cổng LLM thống nhất cho notes.example (bảng việc->model qua biến môi trường, dự phòng 3 cổng + cầu dao 401/403 nghỉ 10 phút/dò 30 giây, trần tiền ngày 2 mức, việc AI chạy nền mặc định TẮT). Kiểm toán luyện tập cho thấy: Answer A chỉ qua Tầng 1 Neo STAR (1/5, gãy ở Tầng 2); Answer B kẹt ở Tầng 4 Va chạm/lỗi biên (3/5); Answer C thông suốt cả 5 tầng (5/5). Trong khi đó bộ kiểm nhịp gắn cờ DRAFT-1 (41 từ, ~0,32 phút, tỷ lệ I/we = 0/7, dùng từ sáo như 'significantly') và DRAFT-2 (lộ IPv4 và tiền tố API key thật), còn DRAFT-3 đạt chuẩn (130 từ, ~1 phút ở 130 từ/phút, I/we = 5/0, 3 con số kiểm được, không lộ bí mật). Bạn nên trình bày câu chuyện này thế nào trong buổi phỏng vấn thật?",
            "options": [
              "Deliver an unbroken 6-minute monologue packing every file name, raw production IP, and config line into the opening so the interviewer has no remaining time to ask L4 friction or L5 mechanism follow-ups|||Độc thoại liền mạch 6 phút nhồi mọi tên tệp, địa chỉ IP production thật và từng dòng cấu hình ngay từ phần mở đầu để người phỏng vấn không còn thời gian hỏi xoáy Tầng 4 lỗi biên hay Tầng 5 cơ chế bền vững",
              "Keep the opening under 30 seconds (~40 words) using 'we' throughout to sound humble, highlight 'significantly faster and much better' outcomes, and skip discussing any failed edge cases like fake streaming or forgotten env vars|||Giữ phần mở bài dưới 30 giây (~40 từ) và dùng toàn 'chúng em' để tỏ ra khiêm tốn, nhấn mạnh kết quả 'nhanh hơn đáng kể và tốt hơn nhiều', đồng thời bỏ qua các lỗi biên như stream giả hay quên biến môi trường",
              "Deliver a crisp 1-2 min STAR opening (~130-260 words, clear 'I' ownership, verified counts, zero IP/key leaks), then welcome ~10 min of L2-L5 probing covering rejected options, tool-loop cost measurements, failure modes, and durable default-OFF/2-tier safeguards|||Mở bài STAR gọn 1-2 phút (~130-260 từ, rõ phần việc 'em' làm, số liệu kiểm được, không lộ IP/khoá), rồi dành ~10 phút đón hỏi xoáy Tầng 2-5 về phương án đã loại, phép đo giá vòng lặp tool, điểm gãy lỗi biên và cơ chế mặc định TẮT/trần 2 mức bền vững",
              "Stop explaining after L3 Data & Verification (3/5) because big-tech rubrics only verify whether the code worked once, and avoid mentioning what you would redesign at 10x scale so you do not expose weaknesses in your architecture|||Dừng giải thích sau Tầng 3 Dữ liệu & kiểm chứng (3/5) vì phiếu chấm big tech chỉ cần biết code đã chạy được một lần, và tránh nói mình sẽ thiết kế lại gì ở quy mô 10x kẻo tự để lộ điểm yếu kiến trúc"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Lesson 7.1 Demos 1 and 3 show that big-tech behavioral slots (~12 minutes per story) are built for five-level interactive probing (L1 Opening STAR -> L2 Alternatives & Trade-offs -> L3 Data & Verification -> L4 Friction/Failure Modes -> L5 Durable Mechanism & 10x Hindsight). A crisp 1-2 min opening (~130-260 words @ 130 wpm, strong 'I' ownership ratio >= 0.60, concrete verifiable figures, zero leaked IPs/API keys/NDA secrets) leaves ~10 minutes for the interviewer to collect deep L2-L5 evidence (such as why a single gateway beat per-module SDKs, real tool-loop hidden wrapper/reasoning cost findings, fake streaming and Cloudflare 524 limits, and why default-OFF background jobs + 2-tier caps outlive manual vigilance). A is the most tempting trap because nervous candidates often over-talk for 5-6 minutes hoping to 'cover everything' — which steals time from L2-L5 probing (leaving empty boxes on the hiring-committee packet) and risks leaking confidential infrastructure details.|||C đúng: Bài 7.1 Demo 1 và Demo 3 chỉ rõ khung giờ behavioral ~12 phút cho mỗi chuyện ở big tech được thiết kế cho cuộc hỏi xoáy tương tác 5 tầng (Tầng 1 Neo STAR -> Tầng 2 Phương án đã loại & đánh đổi -> Tầng 3 Dữ liệu & kiểm chứng -> Tầng 4 Va chạm/lỗi biên -> Tầng 5 Cơ chế bền vững & nhìn lại ở quy mô 10x). Mở bài gọn 1-2 phút (~130-260 từ ở 130 từ/phút, tỷ lệ sở hữu 'em' >= 0,60, số liệu kiểm được, tuyệt đối không lộ IP/API key/NDA) chừa trọn ~10 phút để người phỏng vấn thu đủ bằng chứng L2-L5 (vì sao chọn một cổng thống nhất, đo thật chi phí vòng lặp tool có token bọc ẩn/reasoning_tokens, lỗi stream giả và Cloudflare 524, cùng cơ chế mặc định TẮT/trần 2 mức). A là bẫy hấp dẫn nhất vì ứng viên hồi hộp thường nói liền 5-6 phút cho 'đầy đủ' — làm mất thời gian hỏi xoáy (khiến hồ sơ gửi hội đồng bị trống tín hiệu Tầng 2-5) và dễ vô tình lộ thông tin mật hạ tầng."
          },
          {
            "question": "In Lesson 7.1's scope and evidence calibration exercise, you evaluate three ways of telling the exact same sample 02/05/2026 notes.example incident (running dev/test with real R2 keys left 64 test files on the production bucket and triggered real report emails causing dozens of bounces -> fixed by auto-enabling a storage + email sandbox outside production and enforcing it in tests). Under the lesson's hypothetical training model (weights [0.20, 0.25, 0.20, 0.20, 0.15] with a min-dimension guard <= 1.0), V1 Vague Summary scores 1.350/4.000 (BELOW_BAR), V2 Basic STAR scores 2.375/4.000 (BELOW_BAR), and V3 Big-Tech Calibrated scores 3.675/4.000 (STRONG_SIGNAL, +1.300 lift) — without changing the project at all. Meanwhile you are also preparing your LabFlow group project story. What explains the +1.300 lift, and how should you handle metrics for LabFlow?|||Trong bài hiệu chỉnh phạm vi và bằng chứng (Bài 7.1), bạn chấm ba cách kể cùng một sự cố mẫu ngày 02/05/2026 của notes.example (chạy dev/test bằng khoá R2 thật làm sót 64 tệp rác trên bucket production và gửi email báo cáo thật gây hàng chục thư trả về -> sửa bằng hộp cát lưu trữ + email tự bật ngoài production, bắt buộc trong test). Theo mô hình luyện tập giả định của bài (trọng số [0,20; 0,25; 0,20; 0,20; 0,15] kèm chốt chặn chiều thấp nhất <= 1,0), V1 Kể mơ hồ đạt 1,350/4,000 (BELOW_BAR), V2 STAR cơ bản đạt 2,375/4,000 (BELOW_BAR), còn V3 Chuẩn big tech đạt 3,675/4,000 (STRONG_SIGNAL, tăng +1,300 điểm) — dù dự án gốc không đổi một dòng nào. Song song, bạn cũng đang chuẩn bị chuyện đồ án nhóm LabFlow. Điều gì tạo ra mức tăng +1,300 điểm này, và bạn phải xử lý số liệu cho LabFlow thế nào?",
            "options": [
              "The +1.300 lift comes from upgrading scope, probe depth, verifiable receipts (64 files cleaned, dozens of bounces), 'I' ownership, and a durable auto-sandbox mechanism; for LabFlow, keep explicit [fill in real number] placeholders until you measure actual logs/PRs and never invent user counts|||Mức tăng +1,300 đến từ việc nâng rõ phạm vi, độ sâu hỏi xoáy, biên lai kiểm được (dọn 64 tệp, hàng chục thư trả về), quyền sở hữu 'em' và cơ chế hộp cát tự bật bền vững; với LabFlow, giữ nguyên ô [điền số thật] tới khi tự đo log/PR và tuyệt đối không bịa số người dùng",
              "The +1.300 lift comes from inflating the personal site into an 'enterprise platform serving thousands of paying users'; for LabFlow, estimate '500 active students and 99.9% uptime' so your story matches mid-level SDE II scope expectations on paper|||Mức tăng +1,300 đến từ việc phóng đại web cá nhân thành 'nền tảng doanh nghiệp phục vụ hàng nghìn khách trả phí'; với LabFlow, cứ ước lượng '500 sinh viên hoạt động và 99,9% uptime' để câu chuyện khớp kỳ vọng phạm vi SDE II trên giấy",
              "The +1.300 lift comes only from lengthening the story to five minutes and replacing 'I' with 'our team'; for LabFlow, omit all numbers completely because interviewers never verify concrete metrics on university capstone projects|||Mức tăng +1,300 chỉ đến từ việc kéo dài bài kể lên năm phút và đổi hết 'em' thành 'nhóm em'; với LabFlow, bỏ hẳn mọi con số vì người phỏng vấn không bao giờ kiểm chứng số liệu cụ thể trên đồ án đại học",
              "The +1.300 lift proves that a student cannot pass big-tech behavioral rounds with personal or school projects at all, so you should drop both the 02/05/2026 notes.example incident and LabFlow and borrow a dramatic outage story from a public blog instead|||Mức tăng +1,300 chứng minh sinh viên không thể qua vòng behavioral big tech bằng dự án cá nhân hay đồ án trường, nên bạn cần bỏ cả vụ 02/05/2026 lẫn LabFlow để mượn một sự cố hoành tráng từ blog công khai kể thay"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Lesson 7.1 Demo 2 demonstrates that the exact same student/personal incident (02/05/2026) jumps +1.300 points (2.375 -> 3.675) strictly by surfacing engineering rigor already present in the sample work: clear blast radius and ambiguity, 5-level readiness, verifiable sample receipts (64 test files manually cleaned from production R2, dozens of bounced emails), explicit 'I' actions, and a durable guardrail (storage + email sandbox auto-enabled outside production, mandatory in tests) that prevents the whole class of error instead of relying on 'being careful next time'. For LabFlow, honest scope calibration means using [fill in real number] until you pull real git commits, test counts, or latency measurements — never fabricating users or percentages, which collapses under L3 probing and violates integrity. B is the most tempting trap because candidates often assume 'bigger scope' means inventing bigger user numbers instead of showing deeper engineering ownership and durable mechanisms.|||A đúng: Bài 7.1 Demo 2 chứng minh đúng cùng một sự cố cá nhân/sinh viên (02/05/2026) nhảy vọt +1,300 điểm (2,375 -> 3,675) thuần nhờ làm lộ rõ độ chặt kỹ thuật vốn có trong việc thật: phạm vi ảnh hưởng, sẵn sàng trả lời 5 tầng, biên lai thật kiểm được (dọn tay 64 tệp rác trên bucket R2 production, hàng chục thư báo cáo trả về), hành động rõ ngôi 'em', và cơ chế rào chắn bền vững (hộp cát lưu trữ + email tự bật ngoài production, bắt buộc trong test) chặn cả lớp lỗi thay vì chỉ hứa 'lần sau cẩn thận hơn'. Với LabFlow, hiệu chỉnh phạm vi trung thực là giữ ô [điền số thật] tới khi rút số thật từ git/log/test — tuyệt đối không bịa số người dùng hay phần trăm vì sẽ sập ngay ở Tầng 3 và vi phạm liêm chính. B là bẫy hấp dẫn nhất vì nhiều người nhầm 'phạm vi lớn hơn' nghĩa là thổi phồng số người dùng thay vì thể hiện chiều sâu sở hữu kỹ thuật và cơ chế chặn tái diễn."
          },
          {
            "question": "You are preparing for an Amazon/AWS loop (Lesson 7.2) and run the 16-Leadership-Principles audit on your starter 8-story bank (ST-01..ST-08 from notes.example, TaskHub, and LabFlow). The audit reports 16/16 coverage and 4/4 balanced tension pairs (Bias for Action <-> Dive Deep, Insist on the Highest Standards <-> Deliver Results, Think Big <-> Frugality, Have Backbone; Disagree and Commit <-> Earn Trust), while flagging two LPs ('Are Right, A Lot' and 'Strive to be Earth's Best Employer') that only have secondary stories and ST-08 still containing a '[fill in real number]' placeholder. You have never been a people manager, and a friend advises you to open every answer by saying 'This shows my Customer Obsession and Dive Deep.' Which preparation move is right?|||Bạn đang chuẩn bị cho vòng tuyển Amazon/AWS (Bài 7.2) và chạy kiểm toán 16 Leadership Principles trên kho khởi đầu 8 chuyện (ST-01..ST-08 từ notes.example, TaskHub và LabFlow). Kết quả báo phủ 16/16 nguyên tắc và cân bằng 4/4 cặp đối lập (Bias for Action <-> Dive Deep, Insist on the Highest Standards <-> Deliver Results, Think Big <-> Frugality, Have Backbone; Disagree and Commit <-> Earn Trust), nhưng cảnh báo 2 nguyên tắc ('Are Right, A Lot' và 'Strive to be Earth's Best Employer') mới chỉ có chuyện phụ và ST-08 còn ô chờ '[điền số thật]'. Bạn chưa từng làm quản lý nhân sự, còn một người bạn khuyên hãy mở đầu mọi câu trả lời bằng câu 'Chuyện này thể hiện Customer Obsession và Dive Deep của em.' Cách chuẩn bị nào đúng?",
            "options": [
              "Open every STAR story by naming 2-3 Leadership Principles explicitly so the interviewer matches keywords faster on the rubric, and stack every story on Bias for Action and Deliver Results while skipping slow Dive Deep or Frugality examples altogether|||Mở đầu mọi chuyện STAR bằng cách đọc thẳng tên 2-3 Leadership Principles để người phỏng vấn dễ khớp từ khoá phiếu chấm, và dồn toàn bộ chuyện vào Bias for Action cùng Deliver Results thay vì tốn công cho Dive Deep hay Frugality",
              "Skip 'Hire and Develop the Best' and 'Strive to be Earth's Best Employer' completely because only senior people managers can answer them, and rely on a forum summary of the 16 principles instead of verifying exact wording on amazon.jobs|||Bỏ hẳn 'Hire and Develop the Best' và 'Strive to be Earth's Best Employer' vì chỉ quản lý nhân sự cấp cao mới trả lời được, và dựa vào bản tóm tắt 16 nguyên tắc trên diễn đàn thay vì mở trang amazon.jobs kiểm nguyên văn hiện hành",
              "Keep ST-08's placeholder vague during the live loop by estimating 'around a few dozen teammates' if probed, and prepare only one side of each tension pair so your personal brand stays completely uniform across every interviewer in the panel|||Giữ nguyên ô chờ ST-08 ở mức ước chừng kiểu 'khoảng vài chục đồng đội' nếu bị hỏi xoáy, và chỉ chuẩn bị một vế của mỗi cặp đối lập để hình ảnh cá nhân trước mọi người phỏng vấn trong hội đồng thật đồng nhất",
              "Check exact wording on amazon.jobs, never recite LP names as slogans, balance all 4 tension pairs, translate manager-sounding LPs to peer scope (docs, reviews, team habits), and patch the 2 secondary-only LPs plus ST-08 real receipts|||Đối chiếu nguyên văn trên amazon.jobs, không đọc khẩu hiệu tên LP, cân bằng cả 4 cặp đối lập, dịch LP nghe giống sếp sang phạm vi đồng đội (tài liệu, review, thói quen nhóm), và bồi thêm chuyện chính cho 2 LP mỏng + biên lai ST-08"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Lesson 7.2 teaches four core rules for Amazon LPs: (1) always check the official amazon.jobs Leadership Principles page for exact current wording rather than relying on forum summaries; (2) never chant LP names ('This shows my Dive Deep') — interviewers score concrete behavioral signals and anti-signals, not slogans; (3) Amazon intentionally pairs opposing principles (e.g., speed via Bias for Action vs rigor via Dive Deep; ambition via Think Big vs constraints via Frugality) so a candidate must demonstrate judgment across both sides; (4) for student/new-grad scope, 'Hire and Develop the Best' or 'Strive to be Earth's Best Employer' translates honestly to raising peer quality (onboarding guides, constructive PR reviews, sharing tooling, psychological safety in group projects) — and any audit warning (secondary-only LPs or '[fill in real number]' in ST-08) must be patched with real verified artifacts before the loop. A is the most tempting trap because candidates often think naming the LP explicitly helps the interviewer check a box, when in reality reciting slogans without behavioral proof reads as rehearsed fluff.|||D đúng: Bài 7.2 nhấn mạnh bốn nguyên tắc cốt lõi khi chuẩn bị Amazon LP: (1) luôn mở trang chính thức amazon.jobs đối chiếu nguyên văn mới nhất thay vì học bản tóm tắt truyền miệng; (2) không bao giờ đọc khẩu hiệu tên LP ('Chuyện này thể hiện Dive Deep của em') — người phỏng vấn chấm tín hiệu hành vi và phản tín hiệu chứ không chấm khẩu hiệu; (3) Amazon cố ý đặt các cặp nguyên tắc đối lập (như tốc độ Bias for Action đối trọng độ sâu Dive Deep, tầm nhìn Think Big đối trọng tiết kiệm Frugality) nên cần chứng minh khả năng cân bằng cả hai vế; (4) ở mức sinh viên/new grad, các LP nghe giống quản lý được dịch trung thực sang phạm vi đồng đội (viết hướng dẫn nhập môn, review PR xây dựng, tạo công cụ chung, giữ môi trường nhóm tôn trọng) — đồng thời phải vá dứt điểm các cảnh báo kiểm toán (2 LP mới có chuyện phụ và ô chờ ST-08) bằng biên lai thật trước buổi phỏng vấn. A là bẫy hấp dẫn nhất vì nhiều người tưởng nhắc thẳng tên nguyên tắc sẽ giúp người chấm dễ đánh dấu, nhưng thực tế đọc khẩu hiệu thiếu hành vi cụ thể lại tạo cảm giác sáo rỗng."
          },
          {
            "question": "In Lesson 7.2, you practice pivoting ONE sample incident — the 11-12/03/2026 desktop-app release (multiple sessions triggered 11 version bumps in 4.5 hours, some versions never published, one built twice overwriting the same release, and GitHub Actions 'concurrency:' only queued rather than blocked duplicates -> fixed via one unified release script checking running builds/published versions + a second workflow guard + post-build file verification) — into three distinct LP angles (Dive Deep, Insist on the Highest Standards, Ownership). The pivot checker confirms all three pass with low lexical Jaccard overlap (0.0746, 0.0882, 0.1525; all < 0.35). Meanwhile, in a synthetic 2,000-loop simulation (8 LP slots/loop, seed=42), rigid Bank A (8 stories, 2 LPs each) gets P(0 repeats) = 0.0190 (6.14/8), pivoted Bank B (8 stories) gets 0.2705 (7.05/8), and pivoted Bank C (10 stories) reaches 0.8985 (7.90/8). During a real loop, Interviewer 2 asks a prompt where this 11-12/03/2026 story is your top pick — right after you already told it to Interviewer 1. What should you do?|||Trong Bài 7.2, bạn luyện xoay MỘT sự cố thật — phát hành app desktop ngày 11-12/03/2026 (nhiều phiên làm việc cùng bấm phát hành gây 11 lần tăng phiên bản trong 4,5 giờ, có bản không bao giờ công bố, một bản dựng 2 lượt đè nhau, và 'concurrency:' của GitHub Actions chỉ xếp hàng chứ không chặn trùng -> sửa bằng một script phát hành duy nhất kiểm lượt dựng đang chạy/phiên bản đã công bố + chốt lớp 2 trong workflow + kiểm lại danh sách tệp sau dựng) — sang ba góc LP khác nhau (Dive Deep, Insist on the Highest Standards, Ownership). Bộ kiểm xoay góc xác nhận cả ba đều đạt với độ trùng lặp từ vựng Jaccard thấp (0,0746; 0,0882; 0,1525; tất cả < 0,35). Đồng thời, mô phỏng tổng hợp 2.000 vòng loop (8 khe LP/vòng, seed=42) cho thấy Kho A cứng (8 chuyện, 2 LP/chuyện) chỉ đạt P(0 trùng) = 0,0190 (6,14/8), Kho B xoay góc (8 chuyện) tăng lên 0,2705 (7,05/8), còn Kho C xoay góc (10 chuyện) đạt 0,8985 (7,90/8). Trong vòng loop thật, Phỏng vấn viên 2 hỏi đúng câu mà chuyện 11-12/03/2026 là lựa chọn số 1 của bạn — ngay sau khi bạn vừa kể nó cho Phỏng vấn viên 1. Bạn nên làm gì?",
            "options": [
              "Retell the exact same 11-12/03/2026 script word-for-word to Interviewer 2 without mentioning Interviewer 1, assuming interviewers score in complete isolation without comparing notes at debrief and one polished story beats two sample examples|||Kể lại nguyên văn từng chữ kịch bản 11-12/03/2026 cho Phỏng vấn viên 2 mà không cần nhắc Phỏng vấn viên 1, vì tin rằng các phỏng vấn viên chấm tách biệt không đối chiếu ghi chú lúc debrief và một chuyện bóng bẩy thắng hai ví dụ thật",
              "Use angle pivoting across different loops/prompts (keeping Jaccard low), but inside the SAME loop pick a fresh story from a 10-12 story bank — and if reuse is unavoidable, disclose upfront and offer a different story or distinct angle|||Dùng xoay góc cho các vòng/đề khác nhau (giữ Jaccard thấp), nhưng trong CÙNG vòng loop ưu tiên rút chuyện mới từ kho 10-12 chuyện — nếu bất đắc dĩ phải dùng lại thì nói thẳng từ đầu và đề nghị đổi chuyện khác hoặc đi góc hoàn toàn khác",
              "Abandon angle pivoting altogether and write 48 completely separate single-use stories (3 per LP) before ever applying, because reusing one project across two different companies or two separate interview cycles is strictly prohibited|||Bỏ hẳn kỹ thuật xoay góc và viết đủ 48 chuyện dùng một lần hoàn toàn tách biệt (3 chuyện cho mỗi LP) mới được nộp đơn, vì dùng lại cùng một dự án qua hai công ty khác nhau hay hai đợt phỏng vấn tách biệt bị cấm tuyệt đối",
              "Improvise a brand-new fictional release incident on the spot for Interviewer 2 so you never repeat a project name, assuming novelty impresses debrief panels more than having verifiable Git history and logs under L3 follow-up probing|||Bịa ngay tại chỗ một sự cố phát hành giả tưởng mới tinh cho Phỏng vấn viên 2 để không bao giờ lặp tên dự án, vì cho rằng cảm giác mới mẻ gây ấn tượng ở phiên debrief hơn việc có lịch sử Git và log kiểm chứng được ở Tầng 3"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Lesson 7.2 Demos 2 and 3 connect two practical realities of big-tech loops: (1) angle pivoting means emphasizing genuinely different facts/trade-offs of one rich incident (e.g., root-causing GitHub Actions 'concurrency:' semantics for Dive Deep vs building a two-layer release gate for Insist on the Highest Standards vs owning cross-session reliability end-to-end for Ownership — verified by low Jaccard overlap 0.0746-0.1525 < 0.35), which makes your bank flexible across prompts and companies; (2) however, inside a single debrief loop, every interviewer pools notes into one hiring packet, so repeating the exact same incident shrinks your breadth of evidence — which is why growing from 8 rigid stories (0.0190 clean loops) to 10+ pivoted stories (0.8985) and tracking which story you spent in each round is essential, and if overlap is unavoidable, disclosing transparently and offering a fresh alternative earns trust. A is the most tempting trap because candidates mistakenly assume each interviewer scores in total isolation without seeing other interviewers' debrief packets.|||B đúng: Bài 7.2 Demo 2 và Demo 3 nối hai thực tế quan trọng của vòng loop big tech: (1) xoay góc là đổi thật sự trọng tâm hành vi và đánh đổi của cùng một sự cố giàu chất liệu (như đào sâu cơ chế xếp hàng của 'concurrency:' cho Dive Deep, dựng chốt hai lớp cho Insist on the Highest Standards, hay chịu trách nhiệm toàn trình qua nhiều phiên cho Ownership — kiểm chứng bằng độ trùng Jaccard rất thấp 0,0746-0,1525 < 0,35), giúp kho chuyện linh hoạt giữa các đề và các hãng; (2) tuy nhiên trong CÙNG một vòng loop, các phỏng vấn viên sẽ gom ghi chú vào một phiên họp chốt điểm chung nên kể lặp một chuyện làm hẹp bằng chứng — vì vậy mới cần nâng từ 8 chuyện cứng (0,0190 vòng sạch) lên 10+ chuyện xoay góc (0,8985) và đánh dấu chuyện đã dùng ở từng vòng; nếu bất đắc dĩ phải dùng lại thì nói thẳng minh bạch và đề nghị đổi chuyện mới để giữ Earn Trust. A là bẫy hấp dẫn nhất vì nhiều ứng viên lầm tưởng các phỏng vấn viên chấm tách biệt hoàn toàn và không đối chiếu chuyện trong buổi debrief."
          },
          {
            "question": "You are preparing behavioral stories for Google, Microsoft, Apple, and Shopee/Grab (Lesson 7.3). First, your source-hygiene audit contrasts PACKET-A (forum/YouTube hearsay: 1/4 official = 25.0%, WARN_HEARSAY_HEAVY) against PACKET-B (official career pages + Google SRE docs: 6/7 = 85.7%, PASS_SOURCE_HYGIENE). Second, you reframe ONE sample notes.example incident — 15/04/2026 (deploy script pushed current HEAD instead of the deployed commit, leaking 19 undeployed commits to GitHub -> fixed by pinning the exact commit SHA at script start) — across four company lenses: V1-Google, V2-Microsoft-Growth, V3-Apple-Craft, and V4-Regional-Execution all pass with Invariant=true (and in the lesson's hypothetical cosine intuition model, shifting Raw -> Growth lens raises alignment from 0.7015 to 0.9744, +0.2729), whereas V5-BAD-Embellished fails with Invariant=false (FACT_DRIFT_UNVERIFIED_NUMBERS(12000,99.9) and BUZZWORD_CLAIM('i am very googley')). What rule governs multi-company culture prep?|||Bạn đang chuẩn bị câu chuyện behavioral cho Google, Microsoft, Apple và Shopee/Grab (Bài 7.3). Thứ nhất, bộ kiểm toán nguồn đối chiếu PACKET-A (truyền miệng diễn đàn/YouTube: 1/4 chính thức = 25,0%, WARN_HEARSAY_HEAVY) với PACKET-B (trang tuyển dụng chính thức + tài liệu Google SRE: 6/7 = 85,7%, PASS_SOURCE_HYGIENE). Thứ hai, bạn xoay MỘT sự cố mẫu của notes.example — ngày 15/04/2026 (script deploy đẩy HEAD lúc đẩy thay vì đúng commit đã deploy, làm lọt 19 commit chưa deploy lên GitHub -> sửa bằng chốt mã commit SHA ngay lúc bắt đầu) — qua bốn lăng kính hãng: V1-Google, V2-Microsoft-Growth, V3-Apple-Craft và V4-Regional-Execution đều đạt với Invariant=true (và trong mô hình cosin giả định của bài, đổi góc Raw -> Growth nâng độ khớp từ 0,7015 lên 0,9744, tăng +0,2729), trong khi V5-BAD-Embellished bị đánh trượt với Invariant=false (FACT_DRIFT_UNVERIFIED_NUMBERS(12000,99.9) và BUZZWORD_CLAIM('i am very googley')). Quy tắc nào chi phối việc chuẩn bị văn hoá đa hãng?",
            "options": [
              "Rely primarily on anonymous forum threads for 'secret culture rubrics' because official career pages are too general, and declare 'I am very Googley' or 'I have a strong growth mindset' upfront so interviewers immediately classify your cultural fit|||Dựa chủ yếu vào bài truyền miệng trên diễn đàn ẩn danh để lấy 'bí kíp văn hoá ngầm' vì trang tuyển dụng chính thức quá chung chung, và nói thẳng 'em rất Googley' hay 'em có growth mindset mạnh' ngay câu đầu để người phỏng vấn dễ xếp loại",
              "Customize the incident's numbers per company — for instance, keeping 19 commits for a startup but upgrading it to '12,000 affected users and 99.9% reliability' for Google or Apple — so the story sounds grand enough for big tech|||Tùy biến con số của sự cố theo từng hãng — ví dụ giữ 19 commit cho công ty nhỏ nhưng nâng lên '12.000 người dùng bị ảnh hưởng và độ tin cậy 99,9%' khi phỏng vấn Google hay Apple — để câu chuyện đủ tầm big tech",
              "Build prep on Tier-1 official career pages and Tier-2 official technical docs (treating hearsay strictly as unverified anecdotes), lock every sample fact invariant (15/04/2026, 19 commits, pinned SHA), and rotate only emphasis and reflection — never inventing metrics or reciting culture buzzwords|||Xây nền chuẩn bị từ trang tuyển dụng chính thức Tầng 1 và tài liệu kỹ thuật gốc Tầng 2 (coi truyền miệng chỉ là giai thoại chưa kiểm chứng), khoá bất biến mọi sự thật (15/04/2026, 19 commit, chốt mã SHA), và chỉ xoay trọng tâm cùng bài học rút ra — tuyệt đối không bịa số hay đọc khẩu hiệu văn hoá",
              "Tell the exact same raw quick-fix version to every company without adjusting emphasis at all, because highlighting reflection/learning for Microsoft or release integrity for Apple counts as manipulating the truth|||Kể y hệt một bản thô 'chỉ nói cách sửa nhanh' cho mọi công ty mà không đổi trọng tâm gì cả, vì nhấn vào bài học trưởng thành cho Microsoft hay độ toàn vẹn phát hành cho Apple bị coi là thao túng sự thật"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Lesson 7.3 Demos 1, 2, and 3 prove the 'one house, four camera angles' principle: (1) always ground your cultural understanding in Tier-1 official hiring pages (google.com/about/careers, careers.microsoft.com, apple.com/careers, metacareers.com, careers.shopee.sg, grab.careers) and Tier-2 official technical docs (such as sre.google), discarding or clearly labeling Tier-3 forum gossip; (2) lock every factual invariant (date 15/04/2026, root cause pushing HEAD, exact count of 19 leaked commits, fix pinning SHA) and rotate ONLY which real aspect you spotlight — collaborative verification/ambiguity for Google, learning from a mistake & changing habits for Microsoft, craft & release integrity for Apple, fast automated guardrails for Shopee/Grab — which boosts alignment substantially (0.7015 -> 0.9744 in the intuition model) while keeping Invariant=true and avoiding fabricated numbers (12,000 / 99.9%) or empty buzzwords ('I am very Googley'). D is the most tempting trap because honest students sometimes swing too far the other way and think rotating emphasis is dishonest — whereas rotating camera angles on locked facts is simply communicating the signal most relevant to that team.|||C đúng: Bài 7.3 Demo 1, 2 và 3 chứng minh nguyên tắc 'một ngôi nhà, bốn góc máy': (1) luôn lấy trang tuyển dụng chính thức Tầng 1 (google.com/about/careers, careers.microsoft.com, apple.com/careers, metacareers.com, careers.shopee.sg, grab.careers) và tài liệu kỹ thuật gốc Tầng 2 (như sre.google) làm nền, loại bỏ hoặc gắn nhãn rõ tin đồn Tầng 3; (2) khoá chặt mọi sự thật bất biến (ngày 15/04/2026, nguyên nhân đẩy HEAD, đúng 19 commit lọt lên GitHub, cách sửa chốt mã SHA) và chỉ xoay góc nhấn thật — kiểm chứng/hợp tác khi mơ hồ cho Google, học từ sai lầm và đổi thói quen cho Microsoft, độ chỉn chu toàn vẹn phát hành cho Apple, rào chắn tự động nhanh gọn cho Shopee/Grab — giúp tăng mạnh độ khớp (0,7015 -> 0,9744 trong mô hình trực giác) mà vẫn giữ Invariant=true, không bịa số (12.000 / 99,9%) hay đọc khẩu hiệu sáo ('I am very Googley'). D là bẫy hấp dẫn nhất vì người học trung thực đôi khi cực đoan ngược lại và tưởng đổi trọng tâm là thiếu thành thật — trong khi xoay góc máy trên sự thật cố định đơn thuần là kể đúng tín hiệu đội đó đang cần nghe."
          },
          {
            "question": "Every big-tech and regional loop drills three thorny behavioral clusters (Lesson 7.3): (1) Technical Conflict — e.g., notes.example's 23/01 & 26/01/2026 incident where two auto-deploy-on-push workflows raced on main, causing HTTP 500 (schema behind image) and Exited (137) + orphan containers -> proposing to drop auto-deploy for one manual fixed-order script and move builds from the 6 GB VPS to the 8-core/32 GB home machine; (2) Blameless Failure — e.g., the 10/03/2026 Next.js deploy dying with 'no space left on device' (VPS down to 1.8 GB free; build cache once grew to 7.6 GB on the PostgreSQL disk -> home builds + weekly GitHub Actions cron disk cleanup), benchmarked against Google SRE postmortem culture and GitLab.com's official 31/01/2017 postmortem (accidental rm -rf on primary, 5 backup/recovery failures, 6-hour-old LVM recovery); and (3) Influence Without Authority — aligning peers or multi-session workflows (such as the 11-12/03/2026 single release script + workflow guard or LabFlow) without holding a manager title. Which response style earns strong signal across all three?|||Mọi vòng tuyển big tech và công ty khu vực đều hỏi xoáy ba cụm hành vi gai góc nhất (Bài 7.3): (1) Xung đột kỹ thuật — như sự cố 23/01 & 26/01/2026 trên notes.example khi hai quy trình auto-deploy khi push lên main đua nhau gây lỗi HTTP 500 (schema đi sau ảnh) và Exited (137) + container mồ côi -> đề xuất bỏ auto-deploy về 1 script chạy tay thứ tự cố định và dời build khỏi VPS 6 GB sang máy nhà 8 nhân/32 GB; (2) Thất bại không đổ lỗi — như sự cố deploy Next.js ngày 10/03/2026 chết 'no space left on device' (đĩa VPS tụt còn 1,8 GB; cache build từng phình 7,6 GB trên đĩa PostgreSQL -> dời build + job cron GitHub Actions dọn đĩa hằng tuần), đối chiếu theo văn hoá postmortem của Google SRE và postmortem chính thức ngày 31/01/2017 của GitLab.com (chạy nhầm rm -rf vào primary, 5 cơ chế sao lưu trục trặc, khôi phục từ bản chụp LVM cũ 6 giờ); và (3) Ảnh hưởng không cần quyền — thống nhất đồng đội hoặc nhiều phiên làm việc (như script phát hành 11-12/03/2026 + chốt workflow hay đồ án LabFlow) khi không có chức danh quản lý. Cách trả lời nào ghi tín hiệu mạnh ở cả ba cụm?",
            "options": [
              "For conflict, explain how your teammate stubbornly broke production until management overruled them; for failure, use a safe humblebrag like 'I worked too hard and finished early'; for influence, say you waited until you held a lead title|||Với xung đột, kể đồng đội cứng đầu làm hỏng production tới khi sếp ép mới nghe; với thất bại, dùng kiểu tự khen khéo như 'em làm việc quá chăm nên xong sớm'; với ảnh hưởng, nói chỉ hành động khi có chức danh trưởng nhóm",
              "For conflict, avoid friction by merging whatever the loudest teammate wants; for failure, blame Docker and Next.js exclusively so your own judgment looks spotless; for influence, silently rewrite everyone's scripts overnight without notice|||Với xung đột, né tranh luận bằng cách gộp phương án của người nói to nhất; với thất bại, đổ hết lỗi cho Docker và Next.js để năng lực của mình không bị trừ điểm; với ảnh hưởng, âm thầm viết lại hết script của nhóm qua đêm không báo",
              "For conflict, escalate straight to the professor or director on the first disagreement; for failure, retell GitLab.com's 31/01/2017 outage as your own main story to avoid admitting mistakes; for influence, list commands you gave teammates|||Với xung đột, báo ngay lên giảng viên hoặc giám đốc ở lần bất đồng đầu tiên; với thất bại, kể lại vụ GitLab.com 31/01/2017 làm chuyện chính để khỏi nhận lỗi thật của mình; với ảnh hưởng, liệt kê số mệnh lệnh bạn đã giao cho đồng đội",
              "For conflict, argue from shared incident data and trade-offs (committing cleanly if overruled); for failure, own a real mistake blamelessly with durable guardrails (GitLab 31/01/2017 standard); for influence, win buy-in via small prototypes and risk data|||Với xung đột, tranh luận bằng dữ liệu sự cố và đánh đổi (cam kết gọn nếu bị phủ quyết); với thất bại, nhận lỗi thật không đổ lỗi kèm chốt chặn bền vững (chuẩn GitLab 31/01/2017); với ảnh hưởng, thuyết phục bằng bản thử nhỏ và bằng chứng rủi ro"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Lesson 7.3 breaks down the exact signal vs red-flag rules for all three clusters: (1) Conflict — big tech tests whether you argue from shared evidence (logs, HTTP 500, Exited 137, 6 GB RAM ceiling) while respecting the other person's valid trade-off (convenience of auto-deploy) and committing cleanly even if the final decision goes the other way; (2) Blameless Failure — humblebrags ('I work too hard') and blaming tools/teammates fail immediately; following Google SRE's postmortem culture and GitLab.com's 31/01/2017 public standard, own a real failure (like letting disk drop to 1.8 GB / 7.6 GB build cache) honestly, trace systemic gaps, and show durable preventive guardrails (offloading builds + weekly cron cleanup); (3) Influence Without Authority — students and ICs earn buy-in not via rank or stealth rewrites, but by surfacing concrete failure data, building a low-friction script/guardrail everyone benefits from, and aligning peers openly. A is the most tempting trap because 'humblebrag' failure stories and 'I was right, my teammate was stubborn' conflict stories are the two classic habits candidates carry from casual interviews into big-tech loops.|||D đúng: Bài 7.3 phân tích rõ ranh giới tín hiệu và cờ đỏ cho cả ba cụm: (1) Xung đột — big tech kiểm xem bạn có tranh luận trên dữ liệu chung (log, HTTP 500, Exited 137, trần 6 GB RAM) trong khi tôn trọng mặt đúng của đối phương (sự tiện của auto-deploy) và cam kết trọn vẹn kể cả khi quyết định cuối không theo ý mình hay không; (2) Thất bại không đổ lỗi — kiểu tự khen khéo ('em làm việc quá chăm') hay đổ lỗi cho công cụ/đồng đội đều trượt ngay; theo chuẩn Google SRE và postmortem công khai ngày 31/01/2017 của GitLab.com, hãy nhận một thất bại thật (như để đĩa tụt còn 1,8 GB / cache 7,6 GB), bóc tách lỗ hổng hệ thống và chỉ ra chốt chặn bền vững (dời build + cron dọn đĩa hằng tuần); (3) Ảnh hưởng không cần quyền — sinh viên và kỹ sư thuyết phục không bằng chức danh hay lén sửa code người khác, mà bằng bằng chứng rủi ro thật, bản thử nhỏ dễ dùng và cơ chế bảo vệ mang lại lợi ích chung. A là bẫy hấp dẫn nhất vì chuyện thất bại kiểu tự khen khéo (humblebrag) và chuyện xung đột kiểu 'em đúng còn đồng đội cứng đầu' là hai thói quen trượt kinh điển khi đi từ phỏng vấn thường lên big tech."
          },
          {
            "question": "In Lesson 7.4, you assemble and audit a cross-company 12-story bank (S01-S12 covering notes.example ops, TaskHub agent lease/heartbeat 60s scanner, LLM gateway & measurements, and LabFlow S11/S12). Three verified outputs emerge from the lesson's scripts: (1) The matrix auditor confirms 12 stories (10/12 verified receipts, S11/S12 placeholders), 16/16 LPs covered, 0 thin themes (<2), with Collaboration & Conflict sitting at the floor (depth=2); (2) A 5,000-trial synthetic simulation (8 distinct slots/loop, seed=42) shows Bank-6 achieves 0.0000 clean loops (avg_stalls=2.06), Bank-9 gets 0.4736 (avg_stalls=0.59), and Bank-12 reaches 0.9402 (avg_stalls=0.06, 4.06 spare stories); (3) Filling LabFlow receipts lifts hypothetical readiness R = (1/N)*sum(0.4*v + 0.3*p + 0.3*r) from 3.3250 to 3.6250 (+0.3000), while the receipt scanner rejects a bad claim with UNVERIFIED_PERCENT, VAGUE_SCALE_CLAIM, and MISSING_ARTIFACT_RECEIPT. What is the right way to build and maintain this 12-story bank?|||Trong Bài 7.4, Minh dựng và kiểm toán kho 12 câu chuyện dùng chung cho nhiều hãng (S01-S12 gồm vận hành notes.example, TaskHub agent lease/heartbeat bộ quét 60 giây, cổng LLM & đo kiểm, cùng đồ án LabFlow S11/S12). Ba kết quả chạy thật hiện ra từ các script của bài: (1) Bộ kiểm ma trận xác nhận đủ 12 chuyện (10/12 có biên lai xác thực, S11/S12 là ô chờ), phủ 16/16 LP, 0 chủ đề mỏng (<2), trong đó cột Collaboration & Conflict đang nằm sát sàn (depth=2); (2) Mô phỏng tổng hợp 5.000 lượt (8 khe riêng/vòng, seed=42) cho thấy Kho 6 chuyện đạt 0,0000 vòng sạch (trung bình kẹt 2,06 khe), Kho 9 chuyện đạt 0,4736 (kẹt 0,59), còn Kho 12 chuyện đạt 0,9402 (kẹt 0,06; dư 4,06 chuyện); (3) Điền xong biên lai LabFlow nâng điểm sẵn sàng giả định R = (1/N)*sum(0,4*v + 0,3*p + 0,3*r) từ 3,3250 lên 3,6250 (+0,3000), còn bộ quét biên lai chặn câu khoe phóng đại với cờ UNVERIFIED_PERCENT, VAGUE_SCALE_CLAIM và MISSING_ARTIFACT_RECEIPT. Cách xây và bảo trì kho 12 câu chuyện nào là đúng?",
            "options": [
              "Build 12 diverse stories with depth >= 2 across all 6 themes (bolstering thin Collaboration & Conflict in OJT), back every metric with Tier-1/2/3 receipts (git/configs/guardrails), and keep unmeasured LabFlow slots flagged as placeholders|||Dựng 12 chuyện đa dạng có độ sâu >= 2 cho cả 6 chủ đề (bồi thêm cột mỏng Collaboration & Conflict trong kỳ OJT), gắn mọi số liệu với biên lai Bậc 1/2/3 (git/cấu hình/chốt chặn), và giữ cờ ô chờ cho phần LabFlow chưa đo thật",
              "Stop at 6 solo debugging stories because 6 stories already match the 6 core behavioral themes 1-to-1, and pad impact metrics with round percentages like 'cut latency by 80%' so your readiness score R crosses 3.6 immediately without OJT|||Dừng ở 6 câu chuyện gỡ lỗi một mình vì 6 chuyện đã khớp 1-1 với 6 chủ đề hành vi cốt lõi, và đệm thêm các con số phần trăm tròn trĩnh như 'giảm độ trễ 80%' để điểm sẵn sàng R vượt ngay mốc 3,6 mà không cần chờ OJT",
              "Fill 10 of the 12 slots with minor variations of the same solo Docker crash so the spreadsheet has 12 rows, and drop Collaboration & Conflict completely because backend and DevOps interviews only evaluate solo debugging speed|||Điền 10 trên 12 ô bằng các biến thể nhỏ của cùng một lỗi Docker tự sửa một mình cho đủ 12 dòng bảng tính, và bỏ hẳn chủ đề Collaboration & Conflict vì phỏng vấn backend và DevOps chỉ chấm tốc độ gỡ lỗi cá nhân",
              "Delete S11 and S12 permanently because a student cannot measure LabFlow receipts today, and copy the synthetic simulation numbers from Demo 2 straight onto your resume and Cue Cards as verified production project metrics|||Xoá vĩnh viễn S11 và S12 vì hôm nay sinh viên chưa đo xong biên lai LabFlow, và chép thẳng các con số mô phỏng tổng hợp từ Demo 2 vào CV cùng Thẻ Nhắc như số liệu dự án production đã được kiểm chứng"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Lesson 7.4 Demos 1 and 2 show mathematically and operationally why a 12-story bank works: (1) 6 stories (1 per theme) hits 0.0000 clean 8-slot loops (avg 2.06 stalls) whenever an interviewer asks for a second example or two interviewers draw from the same theme, whereas 12 diverse stories with depth >= 2 per theme reach 0.9402 clean loops; (2) auditing the matrix immediately surfaces your weakest column (Collaboration & Conflict at depth=2) so you know exactly what real experiences to capture during capstone and your internship; (3) the 'show the receipt' rule demands Tier-1/2/3 verifiable evidence (git log, config diffs, before/after automated guardrails, honest bounded scope) and rejects Tier-0 unverified percentages or vague scale claims — keeping S11/S12 explicitly flagged until measured lifts R honestly (+0.3000) without risking an integrity failure. B is the most tempting trap because '6 themes = 6 stories' feels tidy and sufficient until the very first 'Tell me another time...' follow-up empties your tank.|||A đúng: Bài 7.4 Demo 1 và Demo 2 chứng minh cả về toán lẫn thực chiến vì sao kho 12 chuyện trụ vững: (1) kho 6 chuyện (1 chuyện/chủ đề) đạt đúng 0,0000 vòng loop 8 khe sạch (trung bình kẹt 2,06 khe) ngay khi bị đòi ví dụ thứ hai hoặc hai phỏng vấn viên cùng hỏi một chủ đề, trong khi 12 chuyện đa dạng có độ sâu >= 2 mỗi chủ đề đạt 0,9402 vòng sạch; (2) kiểm toán ma trận chỉ thẳng cột mỏng nhất (Collaboration & Conflict đang ở depth=2) để bạn chủ động tích luỹ thêm chuyện thật trong đồ án nhóm và kỳ OJT; (3) luật 'đưa biên lai ra' đòi hỏi chứng từ Bậc 1/2/3 kiểm được (git log, cấu hình, chốt chặn trước-sau, phạm vi có giới hạn) và loại thẳng Bậc 0 phần trăm tự nghĩ ra — giữ cờ ô chờ cho S11/S12 tới khi đo thật mới là cách nâng điểm R trung thực (+0,3000). B là bẫy hấp dẫn nhất vì '6 chủ đề = 6 chuyện' nghe rất gọn gàng cho tới khi câu hỏi 'Cho anh thêm một ví dụ khác' làm bạn đứng hình."
          },
          {
            "question": "In the second half of Lesson 7.4, you rehearse follow-ups on story S04 (notes.example VPS 6 GB RAM hit OOM exit 137 on parallel builds, build cache grew to 7.6 GB on the PostgreSQL disk, and 10/03/2026 Next.js deploy died with 1.8 GB free disk -> moved builds to 8-core/32 GB home machine + weekly GitHub Actions cron disk cleanup). You run the 15-minute sparring cycle (2m cold STAR -> 6m rapid follow-ups from the 6-category attack deck -> 4m score & patch 1-page Cue Card -> 3m re-answer 2 weakest follow-ups in <= 45s). The scorecard rates RESP-A (defensive/vague, 30 words ~14s) at 0/5, RESP-B (has facts & ownership, misses scale/single-machine risk, 51 words ~24s) at 4/5 (NEEDS_CUE_PATCH), and RESP-C (92 words ~42s @ 130 wpm, covers receipt, rejected VPS upgrade, ownership, home-machine failure/15-engineer CI limit) at 5/5 (PASS_PROBER). Meanwhile you debate memorizing 400-word essays vs 1-page Cue Cards and wonder how to use AI ethically while rehearsing. Which rehearsal setup is right?|||Ở nửa sau Bài 7.4, bạn đấu tập hỏi xoáy trên câu chuyện S04 (VPS 6 GB RAM của notes.example bị OOM exit 137 khi build song song, cache build phình 7,6 GB trên đĩa PostgreSQL, và lần deploy Next.js ngày 10/03/2026 chết khi đĩa chỉ còn 1,8 GB -> dời build sang máy nhà 8 nhân/32 GB + job GitHub Actions cron dọn đĩa hằng tuần). Bạn chạy chu kỳ đấu tập 15 phút (2p kể STAR không nhìn giấy -> 6p bắn nhanh câu hỏi từ bộ 6 mũi hỏi xoáy -> 4p chấm điểm & vá Thẻ Nhắc 1 trang -> 3p trả lời lại 2 mũi yếu nhất trong <= 45 giây). Bảng chấm ghi RESP-A (phòng thủ/mơ hồ, 30 từ ~14 giây) đạt 0/5, RESP-B (có số và hành động nhưng quên rủi ro quy mô/một máy nhà, 51 từ ~24 giây) đạt 4/5 (NEEDS_CUE_PATCH), còn RESP-C (92 từ ~42 giây ở 130 từ/phút, đủ biên lai, lý do loại nâng cấp VPS, quyền sở hữu và giới hạn máy nhà/đội 15 người) đạt 5/5 (PASS_PROBER). Song song, bạn phân vân giữa học thuộc bài văn 400 chữ với Thẻ Nhắc 1 trang và cân nhắc cách dùng AI hợp lệ khi tập. Cách luyện tập nào đúng?",
            "options": [
              "Memorize a 400-word verbatim essay for all 12 stories so you never pause, dismiss the 4/5 scale-risk warning because your personal VPS is not a 15-engineer team yet, and run an invisible AI assistant on a second screen during live loops|||Học thuộc lòng từng chữ bài văn 400 từ cho cả 12 chuyện để không ngập ngừng, bỏ qua cảnh báo 4/5 về rủi ro quy mô vì VPS cá nhân chưa phải đội 15 kỹ sư, và mở trợ lý AI ẩn ở màn hình phụ trong buổi phỏng vấn thật",
              "Use bulleted 1-page Cue Cards instead of 400-word essays, run 15-min sparring cycles across all 6 attack categories to patch scale/SPOF gaps (4/5 -> 5/5 in <=45s), and use AI strictly BEFORE interviews with sanitized non-NDA facts|||Dùng Thẻ Nhắc 1 trang thay bài văn 400 chữ, chạy đấu tập 15 phút qua đủ 6 mũi hỏi xoáy để vá lỗi sót rủi ro quy mô/máy nhà (4/5 -> 5/5 trong <=45 giây), và chỉ dùng AI TRƯỚC phỏng vấn với dữ liệu sạch không dính NDA",
              "Rehearse strictly solo in front of a mirror with no stopwatch or follow-up interruptions so confidence stays high, and if a live interviewer asks a metric you never measured, invent a plausible estimate quickly rather than admitting it|||Chỉ tự nói một mình trước gương không bấm giờ và không ai ngắt lời để giữ tự tin, và nếu phỏng vấn viên thật hỏi đúng chỉ số bạn chưa từng đo thì cứ nhanh trí ước đại một con số nghe hợp lý thay vì thừa nhận chưa đo",
              "Ask a friendly partner to praise your delivery without interrupting, paste your company's raw private architecture docs and production logs into a public AI chat to generate answers, and skip updating Cue Cards after mock drills|||Nhờ bạn tập khen ngợi cách kể mà không ngắt lời, dán thẳng tài liệu kiến trúc nội bộ công ty cùng log production thật vào khung chat AI công khai để AI viết sẵn câu trả lời, và không cần cập nhật Thẻ Nhắc sau buổi tập"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Lesson 7.4 Demo 3 distills how live-loop readiness is actually built: (1) memorized 400-word essays sound robotic and crumble the moment an interviewer interrupts at minute 1 — compact 1-page Cue Cards (like S08 TaskHub or S04 VPS) keep receipts, rejected alternatives, and scale limits at your fingertips while letting you speak naturally; (2) the 15-minute sparring cycle forces realistic pressure across all 6 attack categories and turns a 4/5 answer (RESP-B, missing the home-machine single-point-of-failure / 15-engineer shared CI migration trade-off) into a crisp 5/5 answer (RESP-C, 92 words ~42s) by patching the Cue Card and re-drilling the two weakest follow-ups; (3) AI is a great sparring partner ONLY before the interview using sanitized, non-NDA facts — using AI secretly during a live interview is disqualifying cheating, and pasting real credentials or confidential company docs violates NDA (Agile Teamwork 10.1). A is the most tempting trap because memorizing 400-word polished scripts feels safe until an unexpected L4/L5 interruption derails the memorized track, and dismissing 10x scale risks ('it is only my personal site') forfeits one of the highest-signal follow-ups in big-tech loops.|||B đúng: Bài 7.4 Demo 3 đúc kết chính xác cách rèn phản xạ cho vòng loop thật: (1) bài văn học thuộc 400 chữ nghe như đọc máy và vỡ trận ngay khi người phỏng vấn ngắt lời ở phút thứ nhất — Thẻ Nhắc 1 trang (như S08 TaskHub hay S04 VPS) giữ gọn biên lai, phương án đã loại và giới hạn quy mô để bạn nói tự nhiên mà vẫn chuẩn xác; (2) chu kỳ đấu tập 15 phút tạo áp lực giống thật trên đủ 6 mũi hỏi xoáy và nâng câu trả lời 4/5 (RESP-B, bỏ sót điểm lỗi đơn máy nhà / nhu cầu chuyển sang CI chung ở đội 15 người) lên 5/5 sắc gọn (RESP-C, 92 từ ~42 giây) nhờ vá ngay vào Thẻ Nhắc rồi trả lời lại 2 mũi yếu nhất; (3) chỉ dùng AI làm bạn đấu tập TRƯỚC buổi phỏng vấn với dữ liệu đã khử bí mật — dùng AI lén trong lúc phỏng vấn thật là gian lận bị loại ngay, còn dán khoá hay tài liệu mật công ty vi phạm NDA (Agile Teamwork 10.1). A là bẫy hấp dẫn nhất vì học thuộc bài văn 400 chữ tạo cảm giác an toàn giả cho tới khi bị ngắt lời ở Tầng 4-5, còn bỏ qua câu hỏi rủi ro quy mô 10x ('chỉ là web cá nhân') lại làm mất đúng tín hiệu điểm cao nhất của vòng big tech."
          }
        ]
      },
    },
  ],
};
