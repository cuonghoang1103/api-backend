/**
 * phong-van-big-tech — Chapter 10 — The multi-year ladder / Chương 10 — Bậc thang nhiều năm
 * Mọi nhân vật, website và sự cố trong ví dụ (Minh, notes.example, TaskHub, LabFlow) là tưởng tượng.
 * GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 10 — The multi-year ladder|||Chương 10 — Bậc thang nhiều năm",
  description: "Từ thực tập sinh tới big tech, từng bước có bằng chứng.",
  lessons: [
    {
      title: "10.1 — Step 1: making the most of an outsourcing internship and first job|||10.1 — Bậc 1: tận dụng tối đa kỳ thực tập và việc đầu tiên ở công ty outsourcing",
      slug: "pvbt-10-1-fpt",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách biến kỳ thực tập OJT và năm đầu ở công ty outsourcing thành bàn đạp thật cho công ty sản phẩm và big tech: tận dụng dự án khách hàng nước ngoài, ghi nhật ký thành tích có số không lộ NDA, học tiếng Anh/Nhật ngay trong giờ làm, và giữ nhịp đường ray đôi 12 tháng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.1 · The multi-year ladder</span>
<h2>Step 1 at an outsourcing firm is not a detour — turn foreign-client delivery, quantified impact logs, and on-the-job English or Japanese into your launchpad</h2>
<p class="lead">Across Chapters 1 through 9 you learned how big tech and regional product companies hire, how to solve timed coding and system design rounds, how SRE and ML/AI loops work, how to tell verifiable stories, and how to read offers with equity. Now Chapter 10 brings the entire multi-year ladder back to ground zero: <strong>Step 1 — an OJT (On-the-Job Training) internship and first year at an outsourcing firm</strong>. Most students treat an outsourcing internship as a temporary waiting room and coast through it; a year later they have a line on their CV but zero strong stories to pass a product-company or Shopee/Grab loop. After this lesson, you will know how to extract four high-signal advantages from foreign-client projects, run a weekly NDA-safe Brag Doc scored with Python/NumPy and linted with Node.js, turn paid work hours into a structured English or Japanese training loop, and execute a sustainable 12-month dual-track plan without burning out.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-1-mo-hinh-hop-dong">Software Teamwork 9.1 (Outsourcing contract models: ODC, fixed-price, T&amp;M, BrSE)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-4-phat-trien">Software Teamwork 8.4 (Feedback and 1:1 habits)</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt">Technical English at Work 8.5 (English OJT interview for an outsourcing firm)</a>, and <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2 (STAR stories from your projects)</a>: how outsourcing contracts work, how to onboard cleanly, how to pass the OJT interview, and basic STAR framing. Earlier in this course, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Start here (1/2)</a> laid out the four-rung ladder and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-7-thuc-tap">Lesson 1.7</a> covered big-tech student internship windows. This lesson does <strong>not</strong> repeat those basics — it focuses strictly on <strong>what you do from Week 1 to Month 12 inside an outsourcing firm so every month builds verifiable proof for Step 2 and Step 3</strong>.</p></div>

<h3>1. Why foreign-client projects at an outsourcing firm are a real advantage — if you treat Step 1 as Base Camp 1</h3>
<p><strong>Everyday analogy:</strong> climbing a 5,000-meter mountain is not one giant leap from sea level to the summit. Mountaineers set up <strong>Base Camp 1</strong> to acclimatize to thinner air, test boots and oxygen valves under real weather, and pack supplies for Base Camp 2. Treating your OJT and first year at an outsourcing firm as "just outsourcing, nothing like big tech" is like sitting inside your tent at Base Camp 1 complaining that you are not at the summit yet — you waste the altitude gain and arrive at Step 2 completely unprepared.</p>

<p>In Vietnam's engineering market, IT-services and outsourcing firms like FPT Software operate largely on projects for overseas enterprise clients (the US, Europe, Singapore, Australia, Japan, Korea). That environment has real limitations compared to owning a consumer product from scratch — you rarely choose the business roadmap or see full revenue metrics (which is why Step 2 in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Lesson 10.2</a> moves toward product companies). Yet for a university student transitioning from school projects (<code>LabFlow</code>) and solo self-hosting (<code>notes.example</code>), foreign-client projects offer <strong>four advantages that are hard to get anywhere else at Intern/Fresher level</strong>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 4 · Evidence &amp; Network</span><span class="lz-v">Verifiable employment history for future background checks (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Lesson 9.4</a>), senior leads who can act as real referees, and a peer network of engineers who later move to product companies, Shopee, Grab, and overseas offices.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Cross-Border Language</span><span class="lz-v">Daily exposure to real English tickets, architecture docs, pull requests, client Q&amp;A lists, and international accents — or Japanese specification discipline and <em>hourensou</em> (report-contact-consult) on Japan accounts.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Enterprise Ops &amp; Process</span><span class="lz-v">Strict separation of Dev / Staging / UAT / Production, CI/CD approval gates, security scans, IAM (Identity and Access Management) least-privilege roles, change tickets, and release checklists — gold if you are targeting Intern DevOps, Backend, or future AI platform roles.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · Delivery Discipline</span><span class="lz-v">Estimating work reliably, reading unfamiliar legacy codebases (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-1-onboarding">Software Teamwork 8.1</a>), writing reproducible bug reports, and communicating blockers early instead of disappearing for three days.</span></div>
</div>

<p>The biggest misconception among interns is believing that the <em>company logo</em> alone decides how much they grow. Two students can sit at adjacent desks on the exact same project for twelve months and walk out with completely different career trajectories:</p>

<table>
<thead>
<tr><th>Dimension</th><th>Intern A — Passive Ticket-Taker</th><th>Intern B — Strategic Step-1 Builder</th></tr>
</thead>
<tbody>
<tr><td><strong>Reading the codebase &amp; infra</strong></td><td>Only opens the single file assigned in the ticket; ignores how CI/CD, Dockerfiles, or databases connect.</td><td>Traces one request end-to-end (client → load balancer → API → DB → logs) in Week 2 and draws a personal high-level diagram (no client secrets).</td></tr>
<tr><td><strong>Handling boring or repetitive work</strong></td><td>Complains that tasks are manual or dull, clicks through the same steps slowly for months.</td><td>Finishes the assigned task cleanly first, then asks the lead if they can automate the repetitive validation, lint, or smoke-test step with a small script.</td></tr>
<tr><td><strong>Foreign-client exposure</strong></td><td>Lets the senior or BrSE read every English/Japanese spec and never drafts a Q&amp;A item or PR summary themselves.</td><td>Volunteers to draft Q&amp;A questions, PR descriptions, and weekly status notes in English for the mentor to review before sending to the client.</td></tr>
<tr><td><strong>Recording achievements</strong></td><td>Remembers nothing concrete after 12 months; writes "Worked on Node.js and Docker for an overseas client" on their CV.</td><td>Spends 10 minutes every Friday writing one NDA-safe bullet with a real before/after measurement in a personal Brag Doc.</td></tr>
<tr><td><strong>After 12 months</strong></td><td>Struggles to explain architecture trade-offs or give quantified STAR stories; feels "trapped in outsourcing."</td><td>Holds a solid fresher/junior track record, 6–10 crisp enterprise stories, cleaner spoken English, and steady coding speed ready for Step 2.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — looking down on outsourcing and coasting until you "get into a real product company."</strong> Hiring managers at Vietnamese product firms, Shopee, Grab, and big tech do not reject candidates simply because their first job was an outsourcing firm. They reject candidates who spent 12–18 months on a live team and still cannot explain how deployments worked, why a bug happened, or what they personally improved. Coasting at Step 1 makes your second job search <em>harder</em>, not easier.</p></div>

<h3>2. Logging quantified achievements every Friday — the Weekly Brag Doc without leaking NDA</h3>
<p><strong>Everyday analogy:</strong> a <strong>Weekly Brag Doc</strong> (work impact log) is like an aircraft's <strong>flight data recorder (black box)</strong>. If an airplane flies for a year without recording altitude and engine readings, nobody can reconstruct what happened on a specific Tuesday ten months ago. If you wait until you start applying for Step 2 to remember what you did during OJT, your brain deletes the exact latency numbers, build durations, error counts, and trade-offs — leaving only vague memories like "I fixed bugs and helped with Docker."</p>

<p>Interns and freshers often ask: <em>"I am just a DevOps or Node.js intern — I do not own revenue or millions of active users. What numbers can I honestly measure?"</em> You do not need revenue numbers to show real engineering impact. Measure the four operational axes you directly touch:</p>
<ul>
<li><strong>Time saved (duration):</strong> Docker image build duration before/after layer caching, local environment setup time for new teammates before/after a setup script, CI test runtime, or manual deployment checklist time.</li>
<li><strong>Error &amp; rework reduction (reliability):</strong> number of broken merges prevented after adding a lint/typecheck CI gate, recurring staging 502/404 defects caught by a smoke test, or flaky test retries eliminated.</li>
<li><strong>Coverage &amp; visibility (observability):</strong> unit/integration test cases added for a fragile module, structured log fields or alert thresholds added, or runbook/onboarding guides written that cut repeat mentor questions.</li>
<li><strong>Delivery scope (throughput):</strong> tickets or pull requests shipped cleanly within sprint estimates, endpoints migrated, or legacy modules documented — always paired with <em>quality</em> so it does not sound like mindless ticket-churning.</li>
</ul>

<div class="note-ct">Look at Minh's track record on <code>notes.example</code>: on <strong>10/03/2026</strong>, building the backend image with the wrong Dockerfile (Alpine/musl base with a glibc Prisma engine) passed build, push, and swap, then left the API returning <code>502</code> for roughly <strong>seven minutes</strong>; the same day another deploy failed because VPS disk dropped to <strong>1.8 GB</strong>; on <strong>23/01/2026</strong> two push-triggered deploys raced and broke the feed with <code>500</code>; on <strong>15/04/2026</strong> pushing <code>HEAD</code> leaked <strong>19</strong> undeployed commits. Notice why those stories immediately sound credible in a big-tech behavioral loop (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Lesson 7.4</a>): you recorded exact symptoms, dates, root causes, and concrete guardrails (pre-push check, smoke-test blocking 404, weekly disk-cleanup cron, pinned SHA). Carry that <strong>exact same evidence habit</strong> into Day 1 of your internship.</div>

<h4>The simple math behind a strong CV/interview bullet (hand calculation + NumPy)</h4>
<p>Instead of guessing whether a weekly log entry is strong enough for your CV or Story Bank, score every bullet on four 0–10 axes — <code>A</code> (Action clarity: concrete engineering verb &amp; mechanism), <code>M</code> (Measurable before/after metric), <code>O</code> (Individual ownership: what <em>you</em> did vs the team), and <code>N</code> (NDA safety: 10 if clean, 0 if it leaks any confidential client detail, acting as a hard compliance gate):</p>
<ul>
<li><strong>Plain-English rule:</strong> weighted average of the four axes, except if NDA safety is <code>0</code>, the entire bullet scores <code>0.00</code> because you can never legally put it on a CV or share it in an interview.</li>
<li><strong>Formula:</strong> <code>S = 0.25·A + 0.30·M + 0.25·O + 0.20·N</code> when <code>N &gt; 0</code>, and <code>S = 0</code> when <code>N = 0</code> (weights sum to <code>0.25 + 0.30 + 0.25 + 0.20 = 1.00</code>).</li>
<li><strong>Small hand-worked example:</strong>
  <ul>
    <li><em>Weak passive bullet</em> ("Helped team with Docker and CI/CD"): <code>A=2, M=0, O=2, N=10</code> ⇒ <code>0.25(2) + 0.30(0) + 0.25(2) + 0.20(10) = 0.50 + 0 + 0.50 + 2.00 = 3.00 / 10</code> (far below the <code>8.0</code> CV-ready bar).</li>
    <li><em>Strong NDA-safe bullet</em> (refactored Docker caching with measured build drop from 9.5 min to 3.8 min — synthetic example): <code>A=9, M=9, O=8, N=10</code> ⇒ <code>0.25(9) + 0.30(9) + 0.25(8) + 0.20(10) = 2.25 + 2.70 + 2.00 + 2.00 = 8.95 / 10</code> (CV-ready).</li>
    <li><em>NDA-leaking bullet</em> (same engineering work, but names the client and an internal IP): <code>N=0</code> ⇒ hard-gated to <code>0.00 / 10</code>.</li>
  </ul>
</li>
</ul>

<h4>Run it step by step (Demo 1): Weekly Brag Doc rubric scorer (Python + NumPy)</h4>
<p>Run <code>.venv/bin/python chay/pvbt-10-1-fpt/01-brag-doc-scorer.py</code> (on your own machine with Python 3.11+ and <code>numpy</code> installed). It verifies the hand arithmetic, scores a synthetic 12-week OJT progression across three months, draws a text bar chart, and benchmarks vectorized scoring:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-10-1-fpt/01-brag-doc-scorer.py</span>
<span class="tok-comment"># Scores weekly OJT / first-job achievement bullets using a transparent 4-axis rubric.</span>
<span class="tok-comment"># All entries below are SYNTHETIC planning examples (not real client or employer data).</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)

<span class="tok-comment"># Weights: Action clarity (0.25), Measurable before/after (0.30),</span>
<span class="tok-comment"># Individual ownership (0.25), NDA safety (0.20). Sum = 1.00.</span>
WEIGHTS = np.array([0.25, 0.30, 0.25, 0.20], dtype=float)


def score_bullets(matrix: np.ndarray, weights: np.ndarray = WEIGHTS) -&gt; np.ndarray:
    """Compute weighted score (0..10) for each row [action, metric, ownership, nda_safe].
    Any bullet with nda_safe == 0 is forced to 0.0 (hard compliance gate).
    """
    if matrix.ndim != 2 or matrix.shape[1] != 4:
        raise ValueError("matrix must have shape (n, 4)")
    if not np.isclose(weights.sum(), 1.0):
        raise ValueError("weights must sum to 1.0")
    raw = matrix @ weights
    nda_ok = matrix[:, 3] &gt; 0.0
    return np.where(nda_ok, raw, 0.0)


def run_unit_tests() -&gt; None:
    <span class="tok-comment"># 1. Weak bullet hand calculation: 0.25*2 + 0.30*0 + 0.25*2 + 0.20*10 = 3.00</span>
    weak = np.array([[2.0, 0.0, 2.0, 10.0]])
    assert np.isclose(score_bullets(weak)[0], 3.00)

    <span class="tok-comment"># 2. Strong bullet hand calculation: 0.25*9 + 0.30*9 + 0.25*8 + 0.20*10 = 8.95</span>
    strong = np.array([[9.0, 9.0, 8.0, 10.0]])
    assert np.isclose(score_bullets(strong)[0], 8.95)

    <span class="tok-comment"># 3. NDA leak hard-gate: even with 10/10 engineering, nda_safe=0 -&gt; 0.00</span>
    leak = np.array([[10.0, 10.0, 10.0, 0.0]])
    assert np.isclose(score_bullets(leak)[0], 0.00)

    <span class="tok-comment"># 4-6. Boundary &amp; batch checks</span>
    perfect = np.array([[10.0, 10.0, 10.0, 10.0]])
    assert np.isclose(score_bullets(perfect)[0], 10.00)
    assert np.isclose(score_bullets(np.array([[0.0, 0.0, 0.0, 0.0]]))[0], 0.00)
    batch = np.vstack([weak, strong, leak, perfect])
    assert np.allclose(score_bullets(batch), np.array([3.00, 8.95, 0.00, 10.00]))
    print("Unit tests: OK 6/6")


def main() -&gt; None:
    run_unit_tests()

    sample = np.array([
        [2.0, 0.0, 2.0, 10.0],   <span class="tok-comment"># Weak passive bullet</span>
        [9.0, 9.0, 8.0, 10.0],   <span class="tok-comment"># Strong NDA-safe bullet</span>
        [9.0, 9.0, 9.0, 0.0],    <span class="tok-comment"># Blocked: NDA leak</span>
    ])
    sample_scores = score_bullets(sample)
    print("&#92;n=== HAND-WORKED CHECK (weights = [0.25, 0.30, 0.25, 0.20]) ===")
    labels = ["Weak passive bullet   ", "Strong NDA-safe bullet", "NDA-leaking bullet    "]
    for lbl, row, sc in zip(labels, sample, sample_scores):
        print(f"{lbl} | axes={row.tolist()} -&gt; score={sc:5.2f}/10")

    <span class="tok-comment"># Synthetic 12-week OJT weekly log (3 months x 4 weeks)</span>
    ojt_weeks = np.array([
        [5.0, 3.0, 5.0, 10.0], [6.0, 4.0, 6.0, 10.0], [7.0, 5.0, 6.0, 10.0], [7.0, 6.0, 7.0, 10.0],
        [8.0, 7.0, 7.0, 10.0], [8.0, 8.0, 8.0, 10.0], [8.0, 8.0, 8.0, 10.0], [9.0, 8.0, 8.0, 10.0],
        [9.0, 9.0, 8.0, 10.0], [9.0, 9.0, 9.0, 10.0], [9.0, 9.0, 9.0, 10.0], [10.0, 9.0, 9.0, 10.0],
    ])
    week_scores = score_bullets(ojt_weeks)
    cv_ready_count = int(np.sum(week_scores &gt;= 8.0))

    print("&#92;n=== SYNTHETIC 12-WEEK OJT WEEKLY IMPACT LOG ===")
    print("Month   | Mean Score | CV-Ready (&gt;=8.0) | Bar Chart (max 10)")
    print("--------+------------+------------------+-------------------------")
    for m in range(3):
        sl = week_scores[m * 4 : (m + 1) * 4]
        mean_m = float(sl.mean())
        ready_m = int(np.sum(sl &gt;= 8.0))
        bar = "#" * int(round(mean_m * 2.5))
        print(f"Month {m + 1} | {mean_m:6.2f}/10  | {ready_m}/4 weeks        | {bar}")
    print("--------+------------+------------------+-------------------------")
    print(f"Total CV-ready bullets after 12 weeks: {cv_ready_count}/12 "
          f"(overall mean: {float(week_scores.mean()):.2f}/10)")

    rng = np.random.default_rng(42)
    large_batch = rng.uniform(0.0, 10.0, size=(100_000, 4))
    t0 = time.perf_counter()
    res = score_bullets(large_batch)
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    print(f"&#92;nBenchmark: scored N=100000 synthetic rows -&gt; mean={float(res.mean()):.4f} "
          f"in {elapsed_ms:.2f} ms (macOS arm64, Python 3.14, single run)")


if __name__ == "__main__":
    main()</code></pre>

<div class="out">Unit tests: OK 6/6

=== HAND-WORKED CHECK (weights = [0.25, 0.30, 0.25, 0.20]) ===
Weak passive bullet    | axes=[2.0, 0.0, 2.0, 10.0] -&gt; score= 3.00/10
Strong NDA-safe bullet | axes=[9.0, 9.0, 8.0, 10.0] -&gt; score= 8.95/10
NDA-leaking bullet     | axes=[9.0, 9.0, 9.0, 0.0] -&gt; score= 0.00/10

=== SYNTHETIC 12-WEEK OJT WEEKLY IMPACT LOG ===
Month   | Mean Score | CV-Ready (&gt;=8.0) | Bar Chart (max 10)
--------+------------+------------------+-------------------------
Month 1 |   6.41/10  | 0/4 weeks        | ################
Month 2 |   8.32/10  | 3/4 weeks        | #####################
Month 3 |   9.20/10  | 4/4 weeks        | #######################
--------+------------+------------------+-------------------------
Total CV-ready bullets after 12 weeks: 7/12 (overall mean: 7.98/10)

Benchmark: scored N=100000 synthetic rows -&gt; mean=4.9981 in 0.38 ms (macOS arm64, Python 3.14, single run)</div>

<p><em>(Measured on the authoring machine: macOS arm64, Python 3.14.6, NumPy 2.5.2, single run — timings on your machine will differ. The 12-week scores are synthetic examples illustrating how your weekly log matures from Month 1 onboarding to Month 3 ownership.)</em></p>

<h4>Sanitizing achievements for NDA compliance (before writing anything outside company systems)</h4>
<p>When working for an outsourcing firm, your client's name, internal URLs, private IP addresses, business logic, revenue figures, and source code are protected by strict NDAs. Yet you are <strong>always</strong> allowed to describe the <em>general engineering technique, abstract industry domain, and operational improvement</em> in your own words:</p>

<table>
<thead>
<tr><th>Raw Internal Detail (NEVER copy outside work)</th><th>NDA-Safe Version for Brag Doc / CV / Interview</th></tr>
</thead>
<tbody>
<tr><td>"Fixed 502 error on <code>10.12.4.9</code> for Client: Acme Logistics via Jira <code>OPS-42</code>"</td><td>"Diagnosed intermittent staging 502 errors for an overseas logistics web platform by isolating a reverse-proxy upstream timeout, cutting staging recovery steps from [before] to [after]."</td></tr>
<tr><td>"Copied Client X's GitHub Actions YAML and Prisma schema into my personal repo"</td><td>"Standardized multi-stage Docker caching and pre-merge lint/test checks for a Node.js/TypeScript service (rebuilt a clean demo of the same pattern from scratch on my personal <code>notes.example</code> / <code>LabFlow</code> repo)."</td></tr>
<tr><td>"Client Y processed $42M/month on our billing table <code>tbl_inv_v3</code>"</td><td>"Added database index and pagination validation to a high-volume invoicing query for a regional enterprise client, lowering p95 (95th-percentile) query latency in staging from [before ms] to [after ms]."</td></tr>
</tbody>
</table>

<h4>Run it step by step (Demo 2): Local NDA &amp; Impact Bullet Linter (Node.js)</h4>
<p>Run <code>node chay/pvbt-10-1-fpt/02-nda-sanitizer-linter.mjs</code> on your machine before moving any bullet from your Friday scratchpad to your CV or Story Bank. It catches private IPs, internal domains/tracker URLs, client names, secret tokens, passive verbs, missing metrics, and group-only pronouns:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-10-1-fpt/02-nda-sanitizer-linter.mjs</span>
<span class="tok-comment">// Local linter checking weekly brag-doc / CV bullets for NDA leaks,</span>
<span class="tok-comment">// passive verbs, missing metrics, and group-only wording (SYNTHETIC examples).</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const NDA_PATTERNS = [
  { name: 'private-ip', re: /&#92;b(?:10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|192&#92;.168&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|172&#92;.(?:1[6-9]|2&#92;d|3[0-1])&#92;.&#92;d{1,3}&#92;.&#92;d{1,3})&#92;b/ },
  { name: 'internal-domain', re: /&#92;b[a-z0-9-]+&#92;.(?:internal|corp|local|intranet)&#92;b/i },
  { name: 'named-client', re: /&#92;b(?:client|customer)&#92;s*:&#92;s*[A-Z][A-Za-z0-9 &amp;.-]+/i },
  { name: 'internal-tracker-url', re: /https?:&#92;/&#92;/(?:jira|confluence|gitlab|bitbucket)&#92;.[a-z0-9.-]+/i }
];

const SECRET_PATTERNS = [
  /&#92;bAKIA[0-9A-Z]{16}&#92;b/,
  /&#92;bghp_[A-Za-z0-9]{20,}&#92;b/,
  /&#92;bsk-[A-Za-z0-9]{16,}&#92;b/,
  /&#92;b(?:postgres|mysql|redis):&#92;/&#92;/[^:&#92;s]+:[^@&#92;s]+@/i,
  /&#92;bBearer&#92;s+[A-Za-z0-9._-]{16,}&#92;b/i
];

const PASSIVE_VERBS = [
  /^&#92;s*(?:helped|assisted|worked on|participated in|responsible for|involved in)&#92;b/i
];

const METRIC_PATTERN = /(?:&#92;b&#92;d+(?:&#92;.&#92;d+)?&#92;s*(?:%|(?:[a-z]+&#92;s+){0,2}(?:ms|s|sec|min|mins|hr|hrs|hours|days|weeks|gb|mb|kb|prs?|endpoints?|routes?|tests?|services?|pipelines?|files?|tickets?|rows?)&#92;b)|&#92;[&#92;s*replace with measured number&#92;s*&#92;])/i;

const INDIVIDUAL_OWNER = /^(?:Built|Refactored|Automated|Reduced|Added|Designed|Debugged|Migrated|Wrote|Implemented|Configured|Cut|Fixed|Created|Audited|Measured)&#92;b/;

export function lintBullet(text) {
  const issues = [];
  const s = String(text || '').trim();

  for (const p of NDA_PATTERNS) {
    if (p.re.test(s)) {
      issues.push({ code: 'NDA_LEAK_RISK', severity: 'BLOCK', detail: 'Matched ' + p.name + ' — remove client names, internal hosts, or private IPs.' });
    }
  }
  for (const re of SECRET_PATTERNS) {
    if (re.test(s)) {
      issues.push({ code: 'SECRET_EXPOSURE', severity: 'BLOCK', detail: 'Looks like a token, key, or credential string — never log secrets.' });
    }
  }
  for (const re of PASSIVE_VERBS) {
    if (re.test(s)) {
      issues.push({ code: 'WEAK_PASSIVE_VERB', severity: 'WARN', detail: 'Starts with passive filler verb; replace with a concrete action verb.' });
    }
  }
  if (!METRIC_PATTERN.test(s)) {
    issues.push({ code: 'MISSING_METRIC', severity: 'WARN', detail: 'No measurable unit found (time, %, count, size) or explicit placeholder.' });
  }
  if (/&#92;b(?:we|our team)&#92;b/i.test(s) &amp;&amp; !INDIVIDUAL_OWNER.test(s) &amp;&amp; !/&#92;bI&#92;b/.test(s)) {
    issues.push({ code: 'GROUP_PRONOUN_ONLY', severity: 'WARN', detail: 'Uses "we/our team" without clarifying your own specific action.' });
  }

  const hasBlock = issues.some((x) =&gt; x.severity === 'BLOCK');
  const status = hasBlock ? 'BLOCK_NDA' : issues.length &gt; 0 ? 'NEEDS_EDIT' : 'SAFE_AND_STRONG';
  return { status, issueCount: issues.length, issues };
}

function runUnitTests() {
  <span class="tok-comment">// 1. Clean strong DevOps bullet passes</span>
  const r1 = lintBullet('Refactored Docker layer caching in a Node.js CI workflow, cutting median build time from 9.5 min to 3.8 min across 14 PRs.');
  assert.equal(r1.status, 'SAFE_AND_STRONG');
  assert.equal(r1.issueCount, 0);

  <span class="tok-comment">// 2. Client name + private IP triggers BLOCK_NDA</span>
  const r2 = lintBullet('Fixed staging server 10.24.8.15 for Client: GlobalBank Corp reducing downtime by 40%.');
  assert.equal(r2.status, 'BLOCK_NDA');
  assert.ok(r2.issues.some((i) =&gt; i.code === 'NDA_LEAK_RISK'));

  <span class="tok-comment">// 3. Secret exposure triggers BLOCK_NDA</span>
  const r3 = lintBullet('Configured deploy script with token ghp_1234567890abcdefghij123456 cutting setup by 20 min.');
  assert.equal(r3.status, 'BLOCK_NDA');
  assert.ok(r3.issues.some((i) =&gt; i.code === 'SECRET_EXPOSURE'));

  <span class="tok-comment">// 4. Passive verb + missing metric + group pronoun triggers NEEDS_EDIT (3 warnings)</span>
  const r4 = lintBullet('Helped our team work on Docker and backend pipelines.');
  assert.equal(r4.status, 'NEEDS_EDIT');
  assert.equal(r4.issueCount, 3);

  <span class="tok-comment">// 5. Explicit placeholder allowed when real number is pending measurement</span>
  const r5 = lintBullet('Automated post-deploy smoke checks covering [replace with measured number] core GET routes to catch missing mounts before traffic switch.');
  assert.equal(r5.status, 'SAFE_AND_STRONG');

  <span class="tok-comment">// 6. Internal Jira URL triggers BLOCK_NDA</span>
  const r6 = lintBullet('Resolved 12 tickets listed at https://jira.megacorp.internal/browse/OPS-99 in 3 weeks.');
  assert.equal(r6.status, 'BLOCK_NDA');

  console.log('Unit tests: OK 6/6');
}

runUnitTests();

const samples = [
  {
    id: 'BULLET-1-NDA-LEAK',
    text: 'Debugged API 502 on 10.12.4.9 for Client: Pacific Retail using https://jira.pacific.internal/OPS-42, cutting recovery time by 50%.'
  },
  {
    id: 'BULLET-2-VAGUE-INTERN',
    text: 'Assisted our team with Node.js backend endpoints and Dockerfiles during internship.'
  },
  {
    id: 'BULLET-3-STRONG-CI',
    text: 'Refactored multi-stage Dockerfile caching for a TypeScript API service, reducing CI image build duration from 9.5 min to 3.8 min across 14 PRs per week.'
  },
  {
    id: 'BULLET-4-STRONG-OPS',
    text: 'Added a pre-push container startup check and post-deploy smoke test across 8 core GET endpoints, catching glibc/musl image mismatches before production cutover.'
  }
];

console.log('&#92;n=== NDA &amp; IMPACT BULLET LINTER (SYNTHETIC EXAMPLES) ===');
for (const item of samples) {
  const res = lintBullet(item.text);
  console.log(&#96;&#92;n[&#36;{item.id}] -&gt; &#36;{res.status} (issues: &#36;{res.issueCount})&#96;);
  console.log(&#96;  Text: &#36;{item.text}&#96;);
  if (res.issues.length === 0) {
    console.log('  [OK] Ready for CV / weekly brag doc (NDA-safe, active verb, measurable).');
  } else {
    for (const iss of res.issues) {
      console.log(&#96;  - [&#36;{iss.severity}] &#36;{iss.code}: &#36;{iss.detail}&#96;);
    }
  }
}

<span class="tok-comment">// Benchmark on 10,000 synthetic bullets</span>
const t0 = performance.now();
let safeCount = 0;
for (let i = 0; i &lt; 10000; i++) {
  const b = samples[i % samples.length].text;
  if (lintBullet(b).status === 'SAFE_AND_STRONG') safeCount++;
}
const ms = performance.now() - t0;
console.log(&#96;&#92;nBenchmark: linted N=10000 bullets (safe=&#36;{safeCount}) in &#36;{ms.toFixed(2)} ms (macOS arm64, Node v26.8.1, single run)&#96;);</code></pre>

<div class="out">Unit tests: OK 6/6

=== NDA &amp; IMPACT BULLET LINTER (SYNTHETIC EXAMPLES) ===

[BULLET-1-NDA-LEAK] -&gt; BLOCK_NDA (issues: 4)
  Text: Debugged API 502 on 10.12.4.9 for Client: Pacific Retail using https://jira.pacific.internal/OPS-42, cutting recovery time by 50%.
  - [BLOCK] NDA_LEAK_RISK: Matched private-ip — remove client names, internal hosts, or private IPs.
  - [BLOCK] NDA_LEAK_RISK: Matched internal-domain — remove client names, internal hosts, or private IPs.
  - [BLOCK] NDA_LEAK_RISK: Matched named-client — remove client names, internal hosts, or private IPs.
  - [BLOCK] NDA_LEAK_RISK: Matched internal-tracker-url — remove client names, internal hosts, or private IPs.

[BULLET-2-VAGUE-INTERN] -&gt; NEEDS_EDIT (issues: 3)
  Text: Assisted our team with Node.js backend endpoints and Dockerfiles during internship.
  - [WARN] WEAK_PASSIVE_VERB: Starts with passive filler verb; replace with a concrete action verb.
  - [WARN] MISSING_METRIC: No measurable unit found (time, %, count, size) or explicit placeholder.
  - [WARN] GROUP_PRONOUN_ONLY: Uses "we/our team" without clarifying your own specific action.

[BULLET-3-STRONG-CI] -&gt; SAFE_AND_STRONG (issues: 0)
  Text: Refactored multi-stage Dockerfile caching for a TypeScript API service, reducing CI image build duration from 9.5 min to 3.8 min across 14 PRs per week.
  [OK] Ready for CV / weekly brag doc (NDA-safe, active verb, measurable).

[BULLET-4-STRONG-OPS] -&gt; SAFE_AND_STRONG (issues: 0)
  Text: Added a pre-push container startup check and post-deploy smoke test across 8 core GET endpoints, catching glibc/musl image mismatches before production cutover.
  [OK] Ready for CV / weekly brag doc (NDA-safe, active verb, measurable).

Benchmark: linted N=10000 bullets (safe=5000) in 13.32 ms (macOS arm64, Node v26.8.1, single run)</div>

<p>Keep your Friday entry dead simple so you never skip it. Ten minutes at 16:45 every Friday using this 6-line NDA-safe template is enough to feed your entire future CV (<a href="/courses/interview-prep/learn?lessonSlug=pv-1-1-cv">IT Interview Prep 1.1</a>) and 12-story bank (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Lesson 7.4</a>):</p>

<pre><code class="language-text"># Weekly Impact Log (Personal, NDA-Safe — NO client names, code, IPs, or secrets)
Week: 2026-W42 | Role: DevOps / Backend OJT Intern | Domain: Overseas enterprise web platform
1. Problem / Context: CI builds on a Node.js/TypeScript service took ~[before min] per PR because dependencies reinstalled on every commit.
2. My Specific Action: Reordered Dockerfile COPY layers and added a lockfile-keyed cache step in the CI workflow; tested on 3 sample branches before opening the PR.
3. Measured Result: Median build time dropped to ~[after min] across [count] PRs the following week.
4. Trade-off / Lesson Learned: Cache invalidation still needed care when native modules updated; documented a 4-line fallback in the team README.
5. English/JP Rep This Week: Wrote the PR description and answered 2 reviewer questions in English without machine-translating full paragraphs.</code></pre>

<h3>3. Learning English and Japanese directly inside paid work hours</h3>
<p><strong>Everyday analogy:</strong> working on a foreign-client project is a <strong>gym that pays you to train</strong>. Most learners who feel weak in English try to finish an 8-hour workday completely in Vietnamese, go home exhausted at 19:00, and stare at a random vocabulary app for ten minutes before giving up. A far higher-leverage strategy is turning the <strong>real reading, writing, listening, and speaking moments already inside your 40-hour workweek</strong> into deliberate language reps.</p>

<p>You already studied workplace English formats in <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-5-1-qa-list">Technical English at Work 5.1 (Q&amp;A lists)</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-6-1-standup">6.1 (60-second standups)</a>, and <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-6-4-nghe">6.4 (Multiple accents)</a>, plus interview phrasing in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">Lesson 8.2</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">Lesson 8.3</a>. What changes at an outsourcing firm is <strong>deciding how to play English versus Japanese</strong> depending on the project you get assigned:</p>

<table>
<thead>
<tr><th>Project Language Track</th><th>How It Connects to the Step 1 → Step 3 Ladder</th><th>How to Train Inside Paid Hours</th></tr>
</thead>
<tbody>
<tr><td><strong>English-speaking global account</strong> (US, EU, Singapore, Australia)</td><td><strong>Direct fit</strong> for Shopee, Grab, Amazon/AWS, Google, Microsoft, Apple, NVIDIA, and Meta — all of which run technical and behavioral interviews in English. Request an English account first if you have a choice.</td><td>Read every Jira ticket and error doc in English first (no instant full-page Vietnamese translation); draft PR descriptions, commit messages, and Q&amp;A items in English; take live notes on technical phrases used by overseas engineers on calls.</td></tr>
<tr><td><strong>Japanese enterprise account</strong> (V-model / BD-DD / BrSE — see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-2-vong-doi-v-model">Software Teamwork 9.2</a> &amp; <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-7-bao-cao-hourensou">9.7</a>)</td><td><strong>Two valid paths:</strong> (a) keep English alive on Track B and rotate to a global English account or product firm at Step 2; or (b) intentionally build practical IT Japanese (JLPT N3 → N2 over 1–2 years) to unlock Japan onsite transfers or Tokyo tech roles (see official immigration link in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Lesson 9.5</a>).</td><td>Learn the 30 core Japanese engineering &amp; <em>hourensou</em> terms (e.g., <em>shiyousho</em> = spec, <em>ketsuron kara</em> = conclusion first, <em>soudan</em> = consult early) while still writing clean English code identifiers, commit logs, and personal weekly voice summaries.</td></tr>
</tbody>
</table>

<p>Regardless of whether your team speaks English daily or collaborates through a BrSE, run this lightweight <strong>5-Touchpoint Daily Workplace Language Loop</strong> so language improves automatically alongside your engineering work:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Touchpoint 1</span><span class="lz-t">Morning Read (10 min)</span><span class="lz-d">Read one ticket, log, or doc page in English first; look up only the 3–5 words blocking meaning instead of translating the whole page.</span></div>
<div class="lz-step"><span class="lz-k">Touchpoint 2</span><span class="lz-t">Async Written Update</span><span class="lz-d">Draft your daily standup or ticket comment in plain, short English sentences (Subject → Status → Blocker → Next step).</span></div>
<div class="lz-step"><span class="lz-k">Touchpoint 3</span><span class="lz-t">PR &amp; Q&amp;A Writing</span><span class="lz-d">Write every PR summary ("What changed, why, how I verified") and closed Q&amp;A question with a proposed option.</span></div>
<div class="lz-step"><span class="lz-k">Touchpoint 4</span><span class="lz-t">Call Shadowing</span><span class="lz-d">During client or cross-team calls, write down 3 natural phrases senior engineers use to clarify, push back, or confirm scope.</span></div>
<div class="lz-step"><span class="lz-k">Touchpoint 5</span><span class="lz-t">Friday 3-Min Voice</span><span class="lz-d">Record a 3-minute English voice summary of your weekly Brag Doc on your phone — directly training the speaking muscle needed for behavioral loops.</span></div>
</div>

<p>Notice how concise, high-clarity workplace English beats fancy vocabulary every time. Compare three everyday OJT situations side by side:</p>

<pre><code class="language-text">--- SITUATION 1: Clarifying an ambiguous ticket with an overseas reviewer ---
[Weak]   "Hi sir, the requirement is unclear. Please explain more."
[Strong] "Hi Alex, quick question on Ticket #148 (session timeout).
          Currently the API returns 401 after 30 minutes of inactivity.
          We assume the refresh endpoint should NOT extend an already expired session.
          Could you confirm if that matches your expectation, or should we return a specific error code?"

--- SITUATION 2: Reporting a CI/DevOps blocker early — e.g., exit 137 / OOM (Out Of Memory) (hourensou in English) ---
[Weak]   "The pipeline failed today. I am still checking."
[Strong] "Heads-up on the staging deploy pipeline: the backend container failed health check with exit 137 (OOM).
          Impact: staging deploy is paused; production is unaffected.
          What I checked: build memory spiked during asset compilation on the runner.
          Next step: testing a memory limit tweak on a feature branch; I will share an update by 15:00 ICT."

--- SITUATION 3: Parallel hourensou structure if working on a Japan-client team ---
[Structure] Conclusion first (Ketsuron) -&gt; Current status &amp; impact -&gt; Verified facts -&gt; Proposed options (A/B) -&gt; Deadline for confirmation.
[Why it transfers] This exact "headline -&gt; impact -&gt; verified facts -&gt; proposal" structure is ALSO how senior SREs and SWEs communicate at Google, Amazon, Shopee, and Grab.</code></pre>

<h3>4. The 12-month Step-1 Dual-Track Plan — compounding without burning out</h3>
<p><strong>Everyday analogy:</strong> think of your first year after starting OJT as a <strong>dual-track railway</strong>. <strong>Track A (Paid Job, ~40 hours/week)</strong> is your primary duty: ship reliable work, earn trust from your mentor and PM, convert your OJT to a full-time offer if it aligns with your plan, and collect real enterprise stories. <strong>Track B (Personal Investment, ~6–7 hours/week outside work)</strong> is the quiet side rail that keeps your Step-2 and Step-3 skills sharp: 2 timed coding sessions on <code>/codelab</code> (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Lesson 2.5</a>), 1 system/DevOps/AI deep-dive note, 1 Friday Brag Doc + 3-minute English recording.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Q1</span><div class="lz-nbody"><div class="lz-ntitle">Months 1–3 · OJT Survival, Trust &amp; Architecture Map</div><div class="lz-nsub">Deliver first tickets cleanly with zero silent delays; map the end-to-end architecture and CI/CD pipeline; start your Friday Brag Doc in Week 1; build the daily 5-touchpoint language loop.</div></div></div>
<div class="lz-node"><span class="lz-badge">Q2</span><div class="lz-nbody"><div class="lz-ntitle">Months 4–6 · Own One Slice &amp; Convert (or Decide)</div><div class="lz-nsub">Ask to own one small recurring area (CI speed, smoke tests, logging, or a backend module); volunteer to draft English PRs/Q&amp;As; hold a mid-point feedback 1:1 with your mentor using concrete written wins.</div></div></div>
<div class="lz-node"><span class="lz-badge">Q3</span><div class="lz-nbody"><div class="lz-ntitle">Months 7–9 · Technical Depth &amp; Operational Maturity</div><div class="lz-nsub">Handle at least one staging/production incident or performance investigation methodically (write an internal postmortem — <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Lesson 5.5</a>); keep Track B moving on timed coding and your target track (<a href="/roadmap/devops">DevOps</a>, <a href="/roadmap/backend">Backend</a>, or <a href="/roadmap/ai-engineer">AI Engineer</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q4</span><div class="lz-nbody"><div class="lz-ntitle">Months 10–12 · Readiness Audit for Step 2</div><div class="lz-nsub">Audit your 40+ weekly Brag Doc entries, distill the strongest 4–6 NDA-safe bullets onto your English CV, verify your Story Bank has fresh enterprise stories, and evaluate whether to stay another 6–12 months for higher scope or apply to Step 2 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Lesson 10.2</a>).</div></div></div>
</div>

<h4>Why steady 6.5 hours/week beats heroic 20-hour cramming (hand math + NumPy)</h4>
<p>Many ambitious interns start Month 1 swearing they will work 40 hours at an outsourcing firm <em>and</em> study 20 extra hours every week. By Week 7, sleep collapses, work quality slips, and they quit Track B completely for the rest of the year. Let us check the simple arithmetic first:</p>
<ul>
<li><strong>Hand-worked 4-week check (Sustainable Plan C: 6.5 h/wk outside work + 5 work-hours English reps + 1 Friday Brag Doc):</strong>
  <code>4 × 6.5 = 26.0</code> study hours, <code>4 × 5 = 20</code> English reps, and <code>4 × 1 = 4</code> Brag Doc entries in Month 1. Over 48 working weeks in a year, that compounds to <code>48 × 6.5 = 312.0</code> focused hours, <code>240</code> English reps, and <code>48</code> weekly entries.</li>
<li><strong>Compare against Burnout Plan B (synthetic burnout rule):</strong> if a plan tries <code>20 h/wk</code> on top of a full-time job (above a synthetic <code>12 h/wk</code> sustainable cap) and collapses to <code>10%</code> output after Week 6, the year yields only <code>6 × 20 + 42 × 2 = 120 + 84 = 204.0</code> hours and just <code>6</code> Brag Doc entries — <strong>over 100 hours less</strong> than the calm 6.5 h/wk habit!</li>
</ul>

<h4>Run it step by step (Demo 3): 48-Week Step-1 Habit Simulator (Python + NumPy)</h4>
<p>Run <code>.venv/bin/python chay/pvbt-10-1-fpt/03-step1-12month-tracker.py</code>. Remember that the burnout cutoff (<code>12.0 h/wk</code>) and drop-off ratio are <strong>synthetic teaching assumptions</strong> — not empirical survey data — meant to let you test your realistic weekly budget:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-10-1-fpt/03-step1-12month-tracker.py</span>
<span class="tok-comment"># Synthetic 48-week planning model comparing 3 Step-1 (OJT + Year 1) habits.</span>
<span class="tok-comment"># DISCLAIMER: Purely a synthetic arithmetic model to illustrate compounding vs burnout,</span>
<span class="tok-comment"># NOT empirical statistics of any company or cohort.</span>

import time
import numpy as np

np.set_printoptions(precision=2, suppress=True)


def simulate_plan(
    weeks: int,
    planned_study_hrs: float,
    work_english_reps_per_week: int,
    logs_brag_doc: bool,
    burnout_threshold_hrs: float = 12.0,
) -&gt; dict:
    """Model 48 weeks of off-work study + on-the-job habits.
    If planned_study_hrs exceeds burnout_threshold_hrs (on top of a 40h workweek),
    fatigue builds up and execution drops to 10% after 6 weeks (synthetic burnout rule).
    """
    study_hrs = np.zeros(weeks, dtype=float)
    eng_reps = np.zeros(weeks, dtype=int)
    brag_entries = np.zeros(weeks, dtype=int)

    for w in range(weeks):
        if planned_study_hrs &gt; burnout_threshold_hrs and w &gt;= 6:
            study_hrs[w] = planned_study_hrs * 0.10
            eng_reps[w] = max(0, work_english_reps_per_week // 3)
            brag_entries[w] = 0
        else:
            study_hrs[w] = planned_study_hrs
            eng_reps[w] = work_english_reps_per_week
            brag_entries[w] = 1 if logs_brag_doc else 0

    return {
        "total_study_hrs": float(study_hrs.sum()),
        "total_eng_reps": int(eng_reps.sum()),
        "total_brag_entries": int(brag_entries.sum()),
        "active_weeks": int(np.sum(study_hrs &gt;= 4.0)),
    }


def run_unit_tests() -&gt; None:
    <span class="tok-comment"># 1. Small hand-worked check: 4 weeks of sustainable plan (6.5h/wk, 5 eng reps, brag doc)</span>
    small = simulate_plan(4, 6.5, 5, True)
    assert np.isclose(small["total_study_hrs"], 26.0)
    assert small["total_eng_reps"] == 20
    assert small["total_brag_entries"] == 4
    assert small["active_weeks"] == 4

    <span class="tok-comment"># 2. Zero-effort coasting plan yields 0 across all axes</span>
    zero = simulate_plan(48, 0.0, 0, False)
    assert np.isclose(zero["total_study_hrs"], 0.0)
    assert zero["total_eng_reps"] == 0
    assert zero["total_brag_entries"] == 0

    <span class="tok-comment"># 3. Burnout plan (20h/wk &gt; 12h threshold): 6 * 20 + 42 * 2 = 204.0h</span>
    burn = simulate_plan(48, 20.0, 6, True)
    assert np.isclose(burn["total_study_hrs"], 204.0)
    assert burn["active_weeks"] == 6
    assert burn["total_brag_entries"] == 6

    <span class="tok-comment"># 4. Sustainable plan (6.5h/wk &lt;= 12h): 48 * 6.5 = 312.0h &gt; burnout's 204.0h</span>
    sust = simulate_plan(48, 6.5, 5, True)
    assert np.isclose(sust["total_study_hrs"], 312.0)
    assert sust["total_study_hrs"] &gt; burn["total_study_hrs"]

    <span class="tok-comment"># 5. Exactly on threshold (12.0h) does not trigger burnout rule</span>
    edge = simulate_plan(10, 12.0, 5, True)
    assert np.isclose(edge["total_study_hrs"], 120.0)
    assert edge["active_weeks"] == 10

    <span class="tok-comment"># 6. 1-week boundary check</span>
    one = simulate_plan(1, 6.5, 5, False)
    assert np.isclose(one["total_study_hrs"], 6.5)
    assert one["total_brag_entries"] == 0
    print("Unit tests: OK 6/6")


def main() -&gt; None:
    run_unit_tests()

    <span class="tok-comment"># Hand-worked 4-week verification</span>
    m1 = simulate_plan(4, 6.5, 5, True)
    print("&#92;n=== HAND-WORKED 4-WEEK CHECK (Plan C: 6.5h/wk, 5 work-EN reps, Friday log) ===")
    print(f"4 weeks -&gt; study={m1['total_study_hrs']:.1f}h (4 x 6.5), "
          f"work-EN reps={m1['total_eng_reps']} (4 x 5), "
          f"brag entries={m1['total_brag_entries']} (4 x 1)")

    <span class="tok-comment"># 48-week comparison</span>
    plans = [
        ("Plan A: Coasting (0h/wk)      ", simulate_plan(48, 0.0, 0, False)),
        ("Plan B: Burnout Cram (20h/wk) ", simulate_plan(48, 20.0, 6, True)),
        ("Plan C: Dual-Track (6.5h/wk)  ", simulate_plan(48, 6.5, 5, True)),
    ]

    print("&#92;n=== SYNTHETIC 48-WEEK STEP-1 COMPARISON (NOT EMPIRICAL DATA) ===")
    print("Plan                           | Study Hrs | EN Reps | Brag Logs | Active Wks | Study Bar")
    print("-------------------------------+-----------+---------+-----------+------------+------------------")
    for name, res in plans:
        bar = "#" * int(round(res["total_study_hrs"] / 20.0))
        print(f"{name} | {res['total_study_hrs']:8.1f}h | {res['total_eng_reps']:7d} | "
              f"{res['total_brag_entries']:9d} | {res['active_weeks']:6d}/48  | {bar}")
    print("-------------------------------+-----------+---------+-----------+------------+------------------")

    t0 = time.perf_counter()
    for _ in range(1000):
        simulate_plan(48, 6.5, 5, True)
    ms = (time.perf_counter() - t0) * 1000.0
    print(f"Runtime: 1000 synthetic 48-week simulations in {ms:.2f} ms (macOS arm64, Python 3.14, single run)")


if __name__ == "__main__":
    main()</code></pre>

<div class="out">Unit tests: OK 6/6

=== HAND-WORKED 4-WEEK CHECK (Plan C: 6.5h/wk, 5 work-EN reps, Friday log) ===
4 weeks -&gt; study=26.0h (4 x 6.5), work-EN reps=20 (4 x 5), brag entries=4 (4 x 1)

=== SYNTHETIC 48-WEEK STEP-1 COMPARISON (NOT EMPIRICAL DATA) ===
Plan                           | Study Hrs | EN Reps | Brag Logs | Active Wks | Study Bar
-------------------------------+-----------+---------+-----------+------------+------------------
Plan A: Coasting (0h/wk)       |      0.0h |       0 |         0 |      0/48  | 
Plan B: Burnout Cram (20h/wk)  |    204.0h |     120 |         6 |      6/48  | ##########
Plan C: Dual-Track (6.5h/wk)   |    312.0h |     240 |        48 |     48/48  | ################
-------------------------------+-----------+---------+-----------+------------+------------------
Runtime: 1000 synthetic 48-week simulations in 8.42 ms (macOS arm64, Python 3.14, single run)</div>

<p><em>(Measured on the authoring machine: macOS arm64, Python 3.14.6, NumPy 2.5.2, single run — timings on your machine will differ. To reinforce consistent daily habits without procrastination, combine this weekly rhythm with <a href="/courses/nang-cap-ban-than">Level Up Yourself</a>.)</em></p>

<h3>5. What if…? and the confidentiality / security trap in outsourcing projects</h3>
<p>Real OJT semesters rarely follow a textbook script. Here is how to handle the three most common Step-1 curveballs without losing momentum:</p>
<ul>
<li><strong>What if I get assigned manual testing, Excel checklists, or legacy maintenance instead of modern DevOps/Node.js?</strong> Do not sulk or do sloppy work — mentors never hand critical infrastructure tickets to someone who drops basic tasks. Complete the assigned maintenance accurately for 4–6 weeks, learn how the system's logs, database, and deploy scripts work around it, automate one safe repetitive check (with mentor approval), and then ask in your 1:1: <em>"I have kept our release checklist zero-defect for a month — could I shadow one Docker/CI or backend ticket next sprint?"</em></li>
<li><strong>What if I get placed on a Japanese project even though my long-term goal is English big tech?</strong> Treat the first 4–6 months as rigorous engineering discipline (edge-case test specs, zero-ambiguity Q&amp;As, structured <em>hourensou</em>). Keep English warm via Track B (your 3-minute Friday voice log and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">Lesson 8.3</a>), and respectfully request an English/global project rotation when your next allocation window opens.</li>
<li><strong>What if my project ends (bench time) or my OJT does not convert to full-time?</strong> Treat bench time or a non-conversion as paid preparation rather than failure: audit your Brag Doc, polish your personal projects, drill timed coding on <code>/codelab</code>, and apply for Step 1.5 / Step 2 roles (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Lesson 10.2</a>). Because you logged evidence every Friday, you are never starting from zero.</li>
</ul>

<h4>The bad-actor &amp; confidentiality angle: how one careless shortcut destroys an outsourcing career</h4>
<p>In an outsourcing company, you are entrusted with <strong>client intellectual property, credentials, and regulated data</strong> under a legally binding <strong>NDA (Non-Disclosure Agreement)</strong> and <strong>MSA (Master Services Agreement)</strong>. Security breaches and IP leaks rarely start with movie-style hackers — they start with impatient shortcuts:</p>
<ul>
<li><strong>Real supply-chain lesson (Ultralytics PyPI, December 2024):</strong> as documented in PyPI's official incident analysis (<code>blog.pypi.org</code>, 11/12/2024), compromised CI/CD workflows (GitHub Actions) and exposed publishing tokens allowed attackers to push malicious packages (<code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code>). For a DevOps/Backend intern, this proves why CI secrets, runner permissions, and unreviewed workflow changes are high-value attack surfaces — never hardcode tokens, never print secrets to CI logs, and never copy client workflows to public repos.</li>
<li><strong>Sample environment-isolation lesson (<code>notes.example</code>, 02/05/2026):</strong> running local dev/test against real production R2 keys left <strong>64 test files</strong> in the production bucket and sent real emails to fake addresses. On a foreign-client enterprise project, mixing staging/dev scripts with production credentials can trigger a formal client security incident.</li>
<li><strong>The Shadow-AI &amp; Portfolio-Leak trap:</strong> pasting proprietary client source code, database dumps, or customer logs into personal public AI chatbots — or uploading client Terraform/Dockerfiles to a public GitHub repo to "boost your portfolio" — violates NDA and data-protection rules.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — pasting client code into personal AI tools or pushing client files to your personal GitHub to impress future recruiters.</strong> Big-tech and regional interviewers do not reward leaked code; they immediately flag it as an integrity failure. Keep client work strictly inside approved company tools and networks. Use your <strong>own</strong> clean projects for public code (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">Lesson 10.4</a>), and run Demo 2's sanitizer before putting any work bullet on your CV.</p></div>

<h3>6. How companies actually evaluate this</h3>
<p>When a hiring manager or recruiter at a Vietnamese product company, Shopee, Grab, or global big tech reads a resume whose first role is <strong>Outsourcing firm</strong>, they do not apply a secret "outsourcing auto-reject" rule. Look at what official hiring pages actually state: Google's <em>How we hire</em> focuses on structured evaluation across role-related knowledge, general cognitive ability, leadership, and culture fit; Amazon's <em>Interviewing at Amazon</em> evaluates concrete past behavior against Leadership Principles (such as <em>Ownership</em>, <em>Dive Deep</em>, and <em>Deliver Results</em>); Microsoft's <em>Hiring tips</em> looks for technical clarity and a <em>Growth Mindset</em>.</p>

<p>Because these companies score <strong>signals</strong> rather than stereotypes, here is what really separates Step-1 outsourcing candidates who pass screening from those who get filtered out:</p>
<ul>
<li><strong>Signal that passes:</strong> clear personal ownership ("I profiled, built, automated, diagnosed"), verifiable operational metrics (build speed, test coverage, latency, incident recovery), understanding <em>why</em> the system was designed that way (not just blindly following a Jira checklist), and direct English communication with overseas stakeholders.</li>
<li><strong>Signal that fails:</strong> listing 15 buzzword technologies with zero outcomes, saying "we" for everything so the interviewer cannot isolate your contribution, blaming "the outsourcing environment" for not knowing how the database or deployment pipeline worked, or leaking confidential client names/details during the interview.</li>
<li><strong>Reference check bridge:</strong> your tech lead or mentor is often your very first professional reference when you move to Step 2 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Lesson 9.4</a>). Showing reliability, clean documentation, and zero drama at Step 1 directly pays off two years later.</li>
</ul>

<h3>7. What interviewers will ask</h3>
<p>Expect interviewers at Step 1 conversion, Step 2 product companies, and Step 3 regional/big tech loops to probe how much genuine engineering depth you built during your outsourcing year:</p>
<ul>
<li><strong>Intern / OJT → Fresher conversion:</strong> <em>"What was the most useful technical contribution you made during your OJT, and how did you verify it worked?"</em>
  <ul>
    <li><strong>Concise sample answer:</strong> "On an overseas web-service team, CI builds were slow because the Dockerfile reinstalled dependencies on every commit. I restructured the multi-stage build layers and lockfile caching, verified identical container startup on three test branches, and reduced median CI build time from [before] to [after] while documenting the cache rules in the README."</li>
    <li><strong>Deep-dive "why" follow-up:</strong> "Why did you choose that layer order instead of caching the entire directory, and what happens if a native binary dependency changes?"</li>
    <li><strong>Common mistake:</strong> Naming the confidential client, claiming credit for the whole team's sprint, or saying "I fixed some bugs and learned Docker" with zero specifics.</li>
  </ul>
</li>
<li><strong>Junior (1 year — moving from an outsourcing firm to a product company):</strong> <em>"Your first role was in IT services/outsourcing where specs are often provided. How do you handle ambiguity when a product team gives you only a user problem?"</em>
  <ul>
    <li><strong>Concise sample answer:</strong> "Even on client-spec projects, specs regularly had edge-case gaps — I practiced writing closed Q&amp;A proposals with trade-offs rather than waiting passively. Outside work, I also run my own live site where I had to define deployment guardrails, cost caps, and smoke tests from scratch after real incidents like a 7-minute 502 outage from an Alpine/glibc mismatch."</li>
    <li><strong>Deep-dive "why" follow-up:</strong> "Walk me through one time your proposed assumption in a Q&amp;A turned out wrong — how did you adjust?"</li>
    <li><strong>Common mistake:</strong> Bad-mouthing your previous employer ("outsourcing is boring and nobody thinks"), which signals low ownership rather than product mindset.</li>
  </ul>
</li>
<li><strong>Junior → Mid (1–2 years, DevOps / Backend):</strong> <em>"Tell me about a recurring operational or pipeline pain point you fixed without being asked."</em>
  <ul>
    <li><strong>Concise sample answer:</strong> "Manual pre-release checks were occasionally missed during busy sprints, causing staging 404/502 surprises. I proposed and wrote a lightweight post-deploy smoke-test script checking core health and route responses, ran it in staging first to confirm zero false positives, and added it to the release checklist so broken builds stopped reaching UAT."</li>
    <li><strong>Deep-dive "why" follow-up:</strong> "How did you convince your tech lead to merge a change outside your assigned ticket, and how did you measure whether it actually caught regressions?"</li>
    <li><strong>Common mistake:</strong> Changing a shared CI pipeline without mentor review or rollback plan ("cowboy ops").</li>
  </ul>
</li>
<li><strong>Mid (2–3+ years, Regional / Big Tech — cross-border communication):</strong> <em>"Describe a technical misunderstanding with an overseas client or engineer across time zones. How did you detect and resolve it?"</em>
  <ul>
    <li><strong>Concise sample answer:</strong> "During an async handoff across time zones, a requirement around session expiration was interpreted two ways. Before coding, I summarized our exact assumption in a 4-line English Q&amp;A with two concrete options and HTTP status examples; the client corrected Option A before implementation started, avoiding rework."</li>
    <li><strong>Deep-dive "why" follow-up:</strong> "What process change did you leave behind so similar spec gaps were caught earlier in future sprints?"</li>
    <li><strong>Common mistake:</strong> Saying "I just asked the BrSE/PM to handle all client communication," which shows zero direct international collaboration skill.</li>
  </ul>
</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run Demo 1 on your machine: <code>.venv/bin/python chay/pvbt-10-1-fpt/01-brag-doc-scorer.py</code> (or <code>python3</code> in a venv with <code>numpy</code>) and verify <code>Unit tests: OK 6/6</code> plus the hand-checked scores (<code>3.00</code>, <code>8.95</code>, <code>0.00</code>).</li>
<li>Run Demo 2 on your machine: <code>node chay/pvbt-10-1-fpt/02-nda-sanitizer-linter.mjs</code> and confirm all four synthetic cases produce the expected verdicts (<code>BLOCK_NDA</code>, <code>NEEDS_EDIT</code>, <code>SAFE_AND_STRONG</code>, <code>SAFE_AND_STRONG</code>).</li>
<li>Create a personal Markdown file (<code>weekly-brag-doc.md</code>) outside any work repository using the 6-line template from Section 2. Write <strong>3 real, NDA-safe bullets</strong> right now from your existing projects — use <code>[replace with measured number]</code> anywhere you have not measured a real number yet — and test all 3 through <code>lintBullet()</code> in <code>chay/pvbt-10-1-fpt/02-nda-sanitizer-linter.mjs</code> until every bullet returns <code>SAFE_AND_STRONG</code>.</li>
<li>Run Demo 3: <code>.venv/bin/python chay/pvbt-10-1-fpt/03-step1-12month-tracker.py</code>. Edit the <code>planned_study_hrs</code> value locally to match your honest OJT schedule (e.g., <code>5.0</code> to <code>8.0</code> hours/week) and block two recurring calendar slots for Track B plus a 10-minute Friday 16:45 Brag Doc reminder.</li>
<li>Draft one 4-line English Q&amp;A or blocker-update message using the Section 3 template for a realistic task in your target role (DevOps CI/Docker or Node.js/Java API), then record yourself reading it aloud cleanly in under 45 seconds.</li>
</ol>
<p><strong>Done when:</strong> All three scripts print <code>Unit tests: OK 6/6</code> on your machine; your 3 real bullets pass <code>lintBullet()</code> with <code>SAFE_AND_STRONG (issues: 0)</code>; you have a live <code>weekly-brag-doc.md</code> file and a realistic Track-B weekly calendar budget set up before Day 1 of OJT.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">OJT (On-the-Job Training)</span><span class="v">Mandatory university industry internship term (e.g., at your university) where you work inside a real delivery team and can convert into a fresher role.</span></div>
<div class="kv"><span class="k">Brag Doc (Weekly Impact Log)</span><span class="v">A private, NDA-safe running log updated weekly with problems solved, actions taken, and verified metrics so you never forget achievements before CV updates or reviews.</span></div>
<div class="kv"><span class="k">NDA (Non-Disclosure Agreement)</span><span class="v">Legally binding confidentiality agreement prohibiting disclosure of client names, source code, internal hosts, credentials, or business data outside approved channels.</span></div>
<div class="kv"><span class="k">Sanitization (NDA-safe abstraction)</span><span class="v">Removing confidential identifiers (client names, IPs, internal URLs, secrets) while preserving honest engineering mechanisms and operational metrics.</span></div>
<div class="kv"><span class="k">Hourensou</span><span class="v">Japanese workplace communication discipline — <em>Hokoku</em> (report), <em>Renraku</em> (contact/inform early), <em>Soudan</em> (consult with options) — valuable on Japan accounts and transferable to global engineering teams.</span></div>
<div class="kv"><span class="k">Dual-Track Plan</span><span class="v">Running Track A (excelling at your paid 40h/week job for trust and real stories) alongside a sustainable Track B (6–7h/week of coding, system depth, and English) without burnout.</span></div>
<div class="kv"><span class="k">Bench Time</span><span class="v">The interval between client projects at an IT-services company — best used for deliberate skill building, certifications/labs, and preparing for the next project or career step.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Treat Outsourcing OJT and Year 1 as <strong>Base Camp 1</strong>, not a waiting room: foreign-client enterprise projects give you real delivery discipline, CI/CD &amp; staging/prod separation, cross-border language reps, and verifiable referees.</li>
<li>Write one NDA-safe entry in a <strong>Weekly Brag Doc</strong> every Friday in 10 minutes — focus on operational metrics you directly touch (build/setup time, error prevention, test/alert coverage, incident recovery) rather than waiting for revenue numbers.</li>
<li>Never leak client names, internal IPs/URLs, credentials, or proprietary source code into public AI tools, personal GitHub repos, or CVs — run a local NDA linter and keep your public portfolio strictly on your own clean projects.</li>
<li>Turn paid work hours into a <strong>5-touchpoint language gym</strong>: prioritize English-speaking global accounts for the Shopee/Grab/big-tech ladder, or combine practical Japanese (<em>hourensou</em>) with a steady weekly English Track B if placed on a Japan project.</li>
<li>A calm <strong>6–7 hours/week Dual-Track</strong> habit compounds to over 300 focused hours and 48 logged wins in a year — beating heroic 20-hour cramming that collapses into burnout.</li>
<li>In Step 2 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Lesson 10.2</a>), product companies and regional players will judge you by <strong>ownership signals and verifiable stories</strong>, not by whether your first logo was outsourcing or product.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon (Official)</span><span class="lc-sub">See how Amazon evaluates concrete past behavior and measurable outcomes using STAR — the exact evidence your Friday Brag Doc builds from Day 1.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire (Official)</span><span class="lc-sub">Official overview of Google's structured hiring criteria, showing why role-related engineering signals matter more than a specific first-job label.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Tips (Official)</span><span class="lc-sub">Official guidance on Growth Mindset, learning agility, and communicating real engineering impact clearly during interviews.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture (Official)</span><span class="lc-sub">Free official chapter on blameless incident analysis and operational ownership — the exact mindset to practice on staging/CI issues during Step 1.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">PyPI Security Blog — Ultralytics Incident Analysis (Dec 2024)</span><span class="lc-sub">Real-world postmortem of how CI/CD workflow and token mistakes turn into supply-chain incidents — essential reading for DevOps and backend interns.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.1 · Bậc thang nhiều năm</span>
<h2>Bậc 1 ở công ty outsourcing không phải đường vòng — biến dự án khách nước ngoài, sổ thành tích có số và tiếng Anh/Nhật trong giờ làm thành bàn đạp thật</h2>
<p class="lead">Từ Chương 1 đến Chương 9 bạn đã học cách big tech và công ty sản phẩm khu vực tuyển người, cách giải coding và system design có giờ, vòng DevOps/SRE và ML/AI, kể chuyện behavioral có bằng chứng và đọc offer có cổ phiếu. Chương 10 kéo toàn bộ bậc thang nhiều năm về đúng điểm xuất phát của bạn ngay lúc này: <strong>Bậc 1 — kỳ thực tập OJT (On-the-Job Training — đào tạo tại doanh nghiệp) và năm đầu tiên ở công ty outsourcing</strong>. Nhiều sinh viên coi kỳ thực tập công ty gia công/dịch vụ CNTT là "phòng chờ cho qua môn" nên làm cầm chừng; một năm sau trên CV có thêm một dòng tên công ty nhưng gần như trống trơn câu chuyện đủ sức qua vòng công ty sản phẩm hay Shopee/Grab. Học xong bài này, bạn sẽ biết cách khai thác bốn lợi thế thật của dự án khách hàng nước ngoài, duy trì Sổ Thành Tích (Brag Doc) hằng tuần không lộ NDA được chấm điểm bằng Python/NumPy và rà lỗi bằng Node.js, biến 40 giờ làm việc thành phòng tập tiếng Anh/Nhật có cấu trúc, và chạy kế hoạch đường ray đôi 12 tháng bền vững không kiệt sức.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-1-mo-hinh-hop-dong">Software Teamwork 9.1 (Mô hình hợp đồng outsourcing: ODC, trọn gói, T&amp;M, BrSE)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-4-phat-trien">Software Teamwork 8.4 (Phản hồi và họp 1:1)</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt">Tiếng Anh kỹ thuật đi làm 8.5 (Phỏng vấn tiếng Anh xin OJT)</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2 (Câu chuyện STAR từ dự án của bạn)</a>: cách các loại hợp đồng gia công vận hành, quy trình làm quen dự án mới, cách vượt buổi phỏng vấn OJT và khung STAR cơ bản. Trong chính khoá này, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a> đã vẽ bốn bậc thang sự nghiệp và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-7-thuc-tap">Bài 1.7</a> đã phân tích kỳ thực tập ở big tech. Bài này <strong>không</strong> giảng lại các nền tảng đó — mà tập trung hoàn toàn vào <strong>cách làm từ Tuần 1 đến Tháng 12 bên trong công ty outsourcing để mỗi tháng đều sinh ra bằng chứng kiểm được cho Bậc 2 và Bậc 3</strong>.</p></div>

<h3>1. Vì sao dự án khách hàng nước ngoài ở công ty outsourcing là lợi thế thật — nếu bạn coi Bậc 1 là Trạm cơ sở 1</h3>
<p><strong>Liên tưởng đời thường:</strong> leo một ngọn núi cao 5.000 mét không phải là cú nhảy một phát từ mực nước biển lên đỉnh. Người leo núi luôn dựng <strong>Trạm cơ sở 1 (Base Camp 1)</strong> để cơ thể quen không khí loãng, kiểm tra giày và bình dưỡng khí trong thời tiết thật, rồi mới tích lực leo lên Trạm 2. Coi kỳ OJT và năm đầu ở công ty outsourcing là "chỉ là outsourcing (gia công phần mềm), chẳng liên quan gì big tech" giống như ngồi trong lều ở Trạm 1 than vãn mình chưa ở đỉnh núi — bạn bỏ phí cả giai đoạn lấy đà và bước sang Bậc 2 tay trắng.</p>

<p>Ở thị trường kỹ sư Việt Nam, các công ty dịch vụ phần mềm quy mô lớn như FPT Software vận hành phần lớn trên các dự án làm cho khách hàng doanh nghiệp nước ngoài (Mỹ, châu Âu, Singapore, Úc, Nhật Bản, Hàn Quốc). Môi trường này có giới hạn thật so với việc tự làm chủ một sản phẩm người dùng cuối từ đầu — bạn hiếm khi quyết định lộ trình kinh doanh hay nhìn thấy số liệu doanh thu trọn vẹn (đó là lý do Bậc 2 ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Bài 10.2</a> hướng sang công ty sản phẩm). Nhưng với một sinh viên đang bước từ đồ án trường (<code>LabFlow</code>) và web tự vận hành một mình (<code>notes.example</code>) ra thế giới doanh nghiệp, dự án khách hàng nước ngoài mang lại <strong>bốn lợi thế rất khó kiếm ở nơi khác ở mức Intern/Fresher</strong>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4 · Bằng chứng &amp; Quan hệ</span><span class="lz-v">Lịch sử làm việc chính thức dễ xác minh khi kiểm tra lý lịch sau này (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a>), anh/chị lead làm người tham chiếu (referee) đáng tin, và mạng lưới đồng nghiệp sau này toả sang công ty sản phẩm, Shopee, Grab và văn phòng nước ngoài.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Ngoại ngữ xuyên biên giới</span><span class="lz-v">Tiếp xúc hằng ngày với ticket tiếng Anh thật, tài liệu kiến trúc, pull request, bảng Q&amp;A list với khách và nhiều chất giọng quốc tế — hoặc kỷ luật tài liệu và <em>hourensou</em> (báo cáo – liên lạc – thảo luận) nếu vào dự án Nhật.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Vận hành &amp; Quy trình doanh nghiệp</span><span class="lz-v">Tách chặt môi trường Dev / Staging / UAT / Production, cổng duyệt CI/CD (tích hợp &amp; triển khai liên tục), quét bảo mật, phân quyền tối thiểu IAM (quản lý danh tính &amp; phân quyền), phiếu thay đổi và checklist phát hành — cực kỳ đắt giá cho hướng Intern DevOps, Backend hay AI platform sau này.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Kỷ luật giao hàng (Delivery)</span><span class="lz-v">Ước lượng thời gian thực tế, đọc nhanh codebase cũ lớn (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-1-onboarding">Software Teamwork 8.1</a>), viết bug report tái hiện được và báo sớm khi kẹt thay vì im lặng ba ngày liền.</span></div>
</div>

<p>Hiểu lầm lớn nhất của thực tập sinh là nghĩ rằng <em>tên công ty</em> quyết định mình giỏi lên bao nhiêu. Hai sinh viên ngồi cạnh nhau trong đúng một dự án công ty outsourcing suốt 12 tháng có thể bước ra với hai kết quả hoàn toàn trái ngược:</p>

<table>
<thead>
<tr><th>Khía cạnh</th><th>Intern A — Chờ giao gì làm nấy</th><th>Intern B — Xây bàn đạp Bậc 1 có chiến lược</th></tr>
</thead>
<tbody>
<tr><td><strong>Đọc mã nguồn &amp; hạ tầng</strong></td><td>Chỉ mở đúng một tệp được giao trong ticket; không quan tâm CI/CD, Dockerfile hay cơ sở dữ liệu nối với nhau thế nào.</td><td>Dò trọn một request từ đầu tới cuối (client → load balancer → API → DB → log) trong Tuần 2 và tự vẽ sơ đồ tổng thể cá nhân (không chứa bí mật khách hàng).</td></tr>
<tr><td><strong>Khi gặp việc nhàm/lặp lại</strong></td><td>Than việc chán, bấm tay lặp đi lặp lại đúng từng bước chậm chạp suốt nhiều tháng.</td><td>Làm xong phần được giao thật chuẩn trước, rồi hỏi mentor xem có thể viết script nhỏ tự động hoá bước kiểm tra, lint hoặc smoke-test lặp đi lặp lại không.</td></tr>
<tr><td><strong>Tiếp xúc khách nước ngoài</strong></td><td>Để anh senior hoặc BrSE (Bridge Software Engineer — kỹ sư cầu nối) đọc hết tài liệu Anh/Nhật, không bao giờ tự nháp câu hỏi Q&amp;A hay mô tả PR.</td><td>Chủ động nháp câu hỏi Q&amp;A, mô tả PR và báo cáo tuần bằng tiếng Anh nhờ mentor góp ý trước khi gửi khách.</td></tr>
<tr><td><strong>Ghi nhận thành tích</strong></td><td>Sau 12 tháng chẳng nhớ số liệu gì; viết lên CV một câu chung chung: "Làm Node.js và Docker cho khách hàng nước ngoài".</td><td>Mỗi chiều thứ Sáu dành 10 phút ghi 1 gạch đầu dòng sạch NDA có số trước/sau thật vào Sổ Thành Tích cá nhân.</td></tr>
<tr><td><strong>Kết quả sau 12 tháng</strong></td><td>Bí khi phỏng vấn hỏi về đánh đổi kiến trúc hay số liệu STAR; cảm thấy "mắc kẹt ở outsourcing".</td><td>Có nền fresher/junior vững, 6–10 câu chuyện doanh nghiệp sắc nét, tiếng Anh mượt hơn và tốc độ coding ổn định sẵn sàng cho Bậc 2.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi thường outsourcing rồi làm cầm chừng để chờ "vào công ty sản phẩm xịn mới cố gắng".</strong> Quản lý tuyển dụng ở công ty sản phẩm Việt Nam, Shopee, Grab hay big tech không tự động loại ứng viên chỉ vì việc đầu tiên là công ty outsourcing. Họ loại những ứng viên đã ở trong một đội sản xuất thật 12–18 tháng mà vẫn không giải thích nổi quy trình deploy chạy ra sao, lỗi xảy ra vì sao, hay bản thân đã cải thiện được điều gì cụ thể. Làm cầm chừng ở Bậc 1 khiến hành trình sang Bậc 2 <em>khó hơn</em>, chứ không hề nhẹ hơn.</p></div>

<h3>2. Ghi lại thành tích có số mỗi thứ Sáu — Sổ Thành Tích (Brag Doc) mà không lộ NDA</h3>
<p><strong>Liên tưởng đời thường:</strong> <strong>Sổ Thành Tích hằng tuần (Weekly Brag Doc)</strong> giống như <strong>hộp đen máy bay (flight data recorder)</strong>. Nếu máy bay bay suốt một năm mà không ghi lại độ cao và thông số động cơ, không ai dựng lại được chuyện gì đã xảy ra vào một ngày thứ Ba cách đây mười tháng. Nếu bạn đợi tới lúc nộp đơn Bậc 2 mới ngồi nhớ lại mình đã làm gì suốt kỳ OJT, trí nhớ sẽ xoá sạch thời gian build, độ trễ, số lỗi đã chặn và lý do chọn phương án — chỉ còn lại những câu mơ hồ kiểu "em có sửa bug và hỗ trợ Docker".</p>

<p>Sinh viên thực tập hay hỏi: <em>"Em mới là Intern DevOps hay Junior Node.js — em đâu có nắm doanh thu hay hàng triệu người dùng. Em lấy số liệu thật ở đâu?"</em> Bạn không cần số liệu doanh thu để chứng minh tác động kỹ thuật. Hãy đo đúng bốn trục vận hành mà chính tay bạn chạm vào hằng tuần:</p>
<ul>
<li><strong>Thời gian tiết kiệm được (thời lượng):</strong> thời gian build ảnh Docker trước/sau khi tối ưu cache tầng (layer caching), thời gian dựng môi trường chạy máy cá nhân cho người mới trước/sau khi viết script hướng dẫn, thời gian chạy bộ test CI, hay thời gian chạy checklist triển khai thủ công.</li>
<li><strong>Lỗi và việc làm lại giảm đi (độ tin cậy):</strong> số lần merge lỗi bị chặn sau khi thêm bước lint/typecheck trên CI, lỗi 502/404 lặp lại trên môi trường staging bị bắt sớm nhờ smoke-test (kiểm tra nhanh sau deploy), hoặc số lần test chập chờn (flaky test) được xử lý.</li>
<li><strong>Độ phủ và khả năng quan sát (observability):</strong> số ca kiểm thử đơn vị/tích hợp (unit/integration test) thêm cho mô-đun dễ vỡ, trường log có cấu trúc hoặc cảnh báo được bổ sung, hoặc tài liệu runbook (sổ tay xử lý vận hành) giúp giảm câu hỏi lặp lại cho mentor.</li>
<li><strong>Phạm vi giao hàng (năng suất đi kèm chất lượng):</strong> số ticket hoặc pull request bàn giao đúng ước lượng sprint, số API/endpoint được chuyển đổi, hoặc số mô-đun cũ được viết tài liệu — luôn gắn với <em>kết quả chất lượng</em> để không giống chạy số lượng vô nghĩa.</li>
</ul>

<div class="note-ct">Nhìn hồ sơ mẫu của Minh trên <code>notes.example</code>: ngày <strong>10/03/2026</strong>, dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc) khiến build xanh, đẩy xanh, tráo xanh nhưng API trả <code>502</code> khoảng <strong>bảy phút</strong>; cùng ngày một lần deploy khác chết vì đĩa VPS tụt còn <strong>1,8 GB</strong>; ngày <strong>23/01/2026</strong> hai quy trình deploy khi push lên <code>main</code> đua nhau làm feed lỗi <code>500</code>; ngày <strong>15/04/2026</strong> đẩy <code>HEAD</code> làm lọt <strong>19</strong> commit chưa deploy lên GitHub. Hãy để ý vì sao những câu chuyện này nghe cực kỳ thuyết phục trong vòng behavioral big tech (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Bài 7.4</a>): bạn ghi đúng ngày, triệu chứng, nguyên nhân gốc và chốt chặn cụ thể (chốt kiểm trước khi đẩy, smoke-test chặn 404, cron dọn đĩa hằng tuần, chốt mã SHA). Hãy mang <strong>đúng thói quen ghi bằng chứng đó</strong> vào Ngày 1 kỳ OJT.</div>

<h4>Toán đơn giản đằng sau một gạch đầu dòng CV/phỏng vấn mạnh (tính tay + NumPy)</h4>
<p>Thay vì cảm tính xem dòng nhật ký tuần này đã đủ tốt để đưa vào CV hay Kho Câu Chuyện chưa, hãy chấm mỗi gạch đầu dòng trên bốn trục điểm từ 0 đến 10 — <code>A</code> (Action clarity — độ rõ hành động kỹ thuật), <code>M</code> (Measurable metric — có số đo trước/sau kiểm được), <code>O</code> (Ownership — vai trò cá nhân của <em>chính bạn</em>), và <code>N</code> (NDA safety — an toàn bảo mật: 10 nếu sạch, 0 nếu lộ thông tin mật khách hàng, đóng vai trò chốt chặn cứng):</p>
<ul>
<li><strong>Câu đời thường:</strong> tính trung bình có trọng số của bốn trục, nhưng hễ vi phạm NDA (<code>N = 0</code>) thì cả gạch đầu dòng lập tức về <code>0,00</code> vì bạn tuyệt đối không được phép đưa lên CV hay kể lộ trong phỏng vấn.</li>
<li><strong>Ký hiệu chuẩn:</strong> <code>S = 0,25·A + 0,30·M + 0,25·O + 0,20·N</code> khi <code>N &gt; 0</code>, và <code>S = 0</code> khi <code>N = 0</code> (tổng bốn trọng số <code>0,25 + 0,30 + 0,25 + 0,20 = 1,00</code>).</li>
<li><strong>Ví dụ số nhỏ tính tay từng bước:</strong>
  <ul>
    <li><em>Gạch đầu dòng bị động, yếu</em> ("Hỗ trợ nhóm làm Docker và CI/CD"): <code>A=2, M=0, O=2, N=10</code> ⇒ <code>0,25×2 + 0,30×0 + 0,25×2 + 0,20×10 = 0,50 + 0 + 0,50 + 2,00 = 3,00 / 10</code> (thấp xa ngưỡng <code>8,0</code> để lên CV).</li>
    <li><em>Gạch đầu dòng mạnh, sạch NDA</em> (tối ưu cache Dockerfile giảm thời gian build từ 9,5 phút xuống 3,8 phút — ví dụ số giả định): <code>A=9, M=9, O=8, N=10</code> ⇒ <code>0,25×9 + 0,30×9 + 0,25×8 + 0,20×10 = 2,25 + 2,70 + 2,00 + 2,00 = 8,95 / 10</code> (đạt chuẩn CV).</li>
    <li><em>Gạch đầu dòng lộ NDA</em> (cùng công việc kỹ thuật giỏi nhưng ghi tên khách hàng thật và IP nội bộ): <code>N=0</code> ⇒ bị chặn cứng còn <code>0,00 / 10</code>.</li>
  </ul>
</li>
</ul>

<h4>Chạy thử từng bước (Demo 1): Bộ chấm điểm Sổ Thành Tích hằng tuần (Python + NumPy)</h4>
<p>Chạy <code>.venv/bin/python chay/pvbt-10-1-fpt/01-brag-doc-scorer.py</code> (trên máy bạn dùng Python 3.11+ đã cài <code>numpy</code>). Chương trình kiểm khớp phép tính tay ở trên, chấm tiến trình 12 tuần OJT tổng hợp qua ba tháng, vẽ biểu đồ cột chữ và đo tốc độ chấm hàng loạt bằng nhân ma trận NumPy:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-10-1-fpt/01-brag-doc-scorer.py</span>
<span class="tok-comment"># Chấm điểm gạch đầu dòng thành tích OJT/năm đầu theo 4 trục minh bạch.</span>
<span class="tok-comment"># Toàn bộ dữ liệu dưới đây là VÍ DỤ TỔNG HỢP (không phải số liệu khách hàng hay công ty nào).</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)

<span class="tok-comment"># Trọng số: Hành động rõ (0.25), Số đo trước/sau (0.30),</span>
<span class="tok-comment"># Sở hữu cá nhân (0.25), An toàn NDA (0.20). Tổng = 1.00.</span>
WEIGHTS = np.array([0.25, 0.30, 0.25, 0.20], dtype=float)


def score_bullets(matrix: np.ndarray, weights: np.ndarray = WEIGHTS) -&gt; np.ndarray:
    """Tính điểm có trọng số (0..10) cho mỗi hàng [action, metric, ownership, nda_safe].
    Bất kỳ dòng nào có nda_safe == 0 bị ép về 0.0 (chốt chặn tuân thủ cứng).
    """
    if matrix.ndim != 2 or matrix.shape[1] != 4:
        raise ValueError("matrix must have shape (n, 4)")
    if not np.isclose(weights.sum(), 1.0):
        raise ValueError("weights must sum to 1.0")
    raw = matrix @ weights
    nda_ok = matrix[:, 3] &gt; 0.0
    return np.where(nda_ok, raw, 0.0)


def run_unit_tests() -&gt; None:
    <span class="tok-comment"># 1. Kiểm tính tay dòng yếu: 0.25*2 + 0.30*0 + 0.25*2 + 0.20*10 = 3.00</span>
    weak = np.array([[2.0, 0.0, 2.0, 10.0]])
    assert np.isclose(score_bullets(weak)[0], 3.00)

    <span class="tok-comment"># 2. Kiểm tính tay dòng mạnh: 0.25*9 + 0.30*9 + 0.25*8 + 0.20*10 = 8.95</span>
    strong = np.array([[9.0, 9.0, 8.0, 10.0]])
    assert np.isclose(score_bullets(strong)[0], 8.95)

    <span class="tok-comment"># 3. Chốt chặn NDA: kỹ thuật 10/10 nhưng nda_safe=0 -&gt; 0.00</span>
    leak = np.array([[10.0, 10.0, 10.0, 0.0]])
    assert np.isclose(score_bullets(leak)[0], 0.00)

    <span class="tok-comment"># 4-6. Kiểm giá trị biên và chấm theo lô</span>
    perfect = np.array([[10.0, 10.0, 10.0, 10.0]])
    assert np.isclose(score_bullets(perfect)[0], 10.00)
    assert np.isclose(score_bullets(np.array([[0.0, 0.0, 0.0, 0.0]]))[0], 0.00)
    batch = np.vstack([weak, strong, leak, perfect])
    assert np.allclose(score_bullets(batch), np.array([3.00, 8.95, 0.00, 10.00]))
    print("Unit tests: OK 6/6")


def main() -&gt; None:
    run_unit_tests()

    sample = np.array([
        [2.0, 0.0, 2.0, 10.0],   <span class="tok-comment"># Dòng bị động, yếu</span>
        [9.0, 9.0, 8.0, 10.0],   <span class="tok-comment"># Dòng mạnh, sạch NDA</span>
        [9.0, 9.0, 9.0, 0.0],    <span class="tok-comment"># Bị chặn do lộ NDA</span>
    ])
    sample_scores = score_bullets(sample)
    print("&#92;n=== HAND-WORKED CHECK (weights = [0.25, 0.30, 0.25, 0.20]) ===")
    labels = ["Weak passive bullet   ", "Strong NDA-safe bullet", "NDA-leaking bullet    "]
    for lbl, row, sc in zip(labels, sample, sample_scores):
        print(f"{lbl} | axes={row.tolist()} -&gt; score={sc:5.2f}/10")

    <span class="tok-comment"># Dữ liệu tổng hợp 12 tuần OJT (3 tháng x 4 tuần)</span>
    ojt_weeks = np.array([
        [5.0, 3.0, 5.0, 10.0], [6.0, 4.0, 6.0, 10.0], [7.0, 5.0, 6.0, 10.0], [7.0, 6.0, 7.0, 10.0],
        [8.0, 7.0, 7.0, 10.0], [8.0, 8.0, 8.0, 10.0], [8.0, 8.0, 8.0, 10.0], [9.0, 8.0, 8.0, 10.0],
        [9.0, 9.0, 8.0, 10.0], [9.0, 9.0, 9.0, 10.0], [9.0, 9.0, 9.0, 10.0], [10.0, 9.0, 9.0, 10.0],
    ])
    week_scores = score_bullets(ojt_weeks)
    cv_ready_count = int(np.sum(week_scores &gt;= 8.0))

    print("&#92;n=== SYNTHETIC 12-WEEK OJT WEEKLY IMPACT LOG ===")
    print("Month   | Mean Score | CV-Ready (&gt;=8.0) | Bar Chart (max 10)")
    print("--------+------------+------------------+-------------------------")
    for m in range(3):
        sl = week_scores[m * 4 : (m + 1) * 4]
        mean_m = float(sl.mean())
        ready_m = int(np.sum(sl &gt;= 8.0))
        bar = "#" * int(round(mean_m * 2.5))
        print(f"Month {m + 1} | {mean_m:6.2f}/10  | {ready_m}/4 weeks        | {bar}")
    print("--------+------------+------------------+-------------------------")
    print(f"Total CV-ready bullets after 12 weeks: {cv_ready_count}/12 "
          f"(overall mean: {float(week_scores.mean()):.2f}/10)")

    rng = np.random.default_rng(42)
    large_batch = rng.uniform(0.0, 10.0, size=(100_000, 4))
    t0 = time.perf_counter()
    res = score_bullets(large_batch)
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    print(f"&#92;nBenchmark: scored N=100000 synthetic rows -&gt; mean={float(res.mean()):.4f} "
          f"in {elapsed_ms:.2f} ms (macOS arm64, Python 3.14, single run)")


if __name__ == "__main__":
    main()</code></pre>

<div class="out">Unit tests: OK 6/6

=== HAND-WORKED CHECK (weights = [0.25, 0.30, 0.25, 0.20]) ===
Weak passive bullet    | axes=[2.0, 0.0, 2.0, 10.0] -&gt; score= 3.00/10
Strong NDA-safe bullet | axes=[9.0, 9.0, 8.0, 10.0] -&gt; score= 8.95/10
NDA-leaking bullet     | axes=[9.0, 9.0, 9.0, 0.0] -&gt; score= 0.00/10

=== SYNTHETIC 12-WEEK OJT WEEKLY IMPACT LOG ===
Month   | Mean Score | CV-Ready (&gt;=8.0) | Bar Chart (max 10)
--------+------------+------------------+-------------------------
Month 1 |   6.41/10  | 0/4 weeks        | ################
Month 2 |   8.32/10  | 3/4 weeks        | #####################
Month 3 |   9.20/10  | 4/4 weeks        | #######################
--------+------------+------------------+-------------------------
Total CV-ready bullets after 12 weeks: 7/12 (overall mean: 7.98/10)

Benchmark: scored N=100000 synthetic rows -&gt; mean=4.9981 in 0.38 ms (macOS arm64, Python 3.14, single run)</div>

<p><em>(Đo trên máy soạn: macOS arm64, Python 3.14.6, NumPy 2.5.2, một lần chạy — thời gian trên máy bạn sẽ khác. Bảng điểm 12 tuần là ví dụ tổng hợp minh hoạ chất lượng ghi chép tăng dần từ Tháng 1 làm quen tới Tháng 3 tự chủ.)</em></p>

<h4>Làm sạch thành tích chuẩn NDA (trước khi ghi bất cứ gì ra ngoài hệ thống công ty)</h4>
<p>Khi làm ở công ty gia công/dịch vụ, tên khách hàng, đường dẫn nội bộ, địa chỉ IP riêng, nghiệp vụ độc quyền, số liệu doanh thu và mã nguồn đều được bảo vệ bởi NDA chặt chẽ. Nhưng bạn <strong>luôn</strong> được phép mô tả <em>kỹ thuật chung, lĩnh vực khái quát và kết quả cải thiện vận hành</em> bằng lời của chính mình:</p>

<table>
<thead>
<tr><th>Chi tiết nội bộ thô (TUYỆT ĐỐI không mang ra ngoài)</th><th>Phiên bản sạch NDA cho Sổ Thành Tích / CV / Phỏng vấn</th></tr>
</thead>
<tbody>
<tr><td>"Sửa lỗi 502 trên <code>10.12.4.9</code> cho Client: Acme Logistics theo Jira <code>OPS-42</code>"</td><td>"Chẩn đoán lỗi 502 ngắt quãng trên staging cho một nền tảng logistics nước ngoài bằng cách khoanh vùng timeout upstream ở reverse proxy, rút bước khôi phục staging từ [trước] xuống [sau]."</td></tr>
<tr><td>"Chép file GitHub Actions YAML và schema Prisma của Khách X lên GitHub cá nhân"</td><td>"Chuẩn hoá cache nhiều tầng cho Docker và chốt lint/test trước merge cho dịch vụ Node.js/TypeScript (tự dựng lại ví dụ minh hoạ sạch từ đầu trên dự án cá nhân <code>notes.example</code> / <code>LabFlow</code>)."</td></tr>
<tr><td>"Khách Y xử lý 42 triệu USD/tháng trên bảng <code>tbl_inv_v3</code>"</td><td>"Thêm chỉ mục cơ sở dữ liệu và kiểm tra phân trang cho truy vấn xuất hoá đơn lượng lớn của khách doanh nghiệp khu vực, hạ độ trễ p95 (ngưỡng độ trễ của 95% request nhanh nhất) trên staging từ [trước ms] xuống [sau ms]."</td></tr>
</tbody>
</table>

<h4>Chạy thử từng bước (Demo 2): Công cụ rà lỗi NDA &amp; chất lượng gạch đầu dòng tại máy (Node.js)</h4>
<p>Chạy <code>node chay/pvbt-10-1-fpt/02-nda-sanitizer-linter.mjs</code> trên máy bạn trước khi chuyển bất kỳ gạch đầu dòng nào từ nháp thứ Sáu sang CV hoặc Kho Câu Chuyện. Chương trình tự động bắt IP riêng, tên miền/URL Jira nội bộ, tên khách hàng, chuỗi giống token/khoá bí mật, động từ bị động, thiếu số đo và dùng đại từ nhóm ("we/our team") mơ hồ:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-10-1-fpt/02-nda-sanitizer-linter.mjs</span>
<span class="tok-comment">// Công cụ rà gạch đầu dòng Brag Doc / CV: bắt rò rỉ NDA, động từ yếu,</span>
<span class="tok-comment">// thiếu số đo và cách viết chỉ nói "chúng em" (các ví dụ đều TỔNG HỢP).</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const NDA_PATTERNS = [
  { name: 'private-ip', re: /&#92;b(?:10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|192&#92;.168&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|172&#92;.(?:1[6-9]|2&#92;d|3[0-1])&#92;.&#92;d{1,3}&#92;.&#92;d{1,3})&#92;b/ },
  { name: 'internal-domain', re: /&#92;b[a-z0-9-]+&#92;.(?:internal|corp|local|intranet)&#92;b/i },
  { name: 'named-client', re: /&#92;b(?:client|customer)&#92;s*:&#92;s*[A-Z][A-Za-z0-9 &amp;.-]+/i },
  { name: 'internal-tracker-url', re: /https?:&#92;/&#92;/(?:jira|confluence|gitlab|bitbucket)&#92;.[a-z0-9.-]+/i }
];

const SECRET_PATTERNS = [
  /&#92;bAKIA[0-9A-Z]{16}&#92;b/,
  /&#92;bghp_[A-Za-z0-9]{20,}&#92;b/,
  /&#92;bsk-[A-Za-z0-9]{16,}&#92;b/,
  /&#92;b(?:postgres|mysql|redis):&#92;/&#92;/[^:&#92;s]+:[^@&#92;s]+@/i,
  /&#92;bBearer&#92;s+[A-Za-z0-9._-]{16,}&#92;b/i
];

const PASSIVE_VERBS = [
  /^&#92;s*(?:helped|assisted|worked on|participated in|responsible for|involved in)&#92;b/i
];

const METRIC_PATTERN = /(?:&#92;b&#92;d+(?:&#92;.&#92;d+)?&#92;s*(?:%|(?:[a-z]+&#92;s+){0,2}(?:ms|s|sec|min|mins|hr|hrs|hours|days|weeks|gb|mb|kb|prs?|endpoints?|routes?|tests?|services?|pipelines?|files?|tickets?|rows?)&#92;b)|&#92;[&#92;s*replace with measured number&#92;s*&#92;])/i;

const INDIVIDUAL_OWNER = /^(?:Built|Refactored|Automated|Reduced|Added|Designed|Debugged|Migrated|Wrote|Implemented|Configured|Cut|Fixed|Created|Audited|Measured)&#92;b/;

export function lintBullet(text) {
  const issues = [];
  const s = String(text || '').trim();

  for (const p of NDA_PATTERNS) {
    if (p.re.test(s)) {
      issues.push({ code: 'NDA_LEAK_RISK', severity: 'BLOCK', detail: 'Matched ' + p.name + ' — remove client names, internal hosts, or private IPs.' });
    }
  }
  for (const re of SECRET_PATTERNS) {
    if (re.test(s)) {
      issues.push({ code: 'SECRET_EXPOSURE', severity: 'BLOCK', detail: 'Looks like a token, key, or credential string — never log secrets.' });
    }
  }
  for (const re of PASSIVE_VERBS) {
    if (re.test(s)) {
      issues.push({ code: 'WEAK_PASSIVE_VERB', severity: 'WARN', detail: 'Starts with passive filler verb; replace with a concrete action verb.' });
    }
  }
  if (!METRIC_PATTERN.test(s)) {
    issues.push({ code: 'MISSING_METRIC', severity: 'WARN', detail: 'No measurable unit found (time, %, count, size) or explicit placeholder.' });
  }
  if (/&#92;b(?:we|our team)&#92;b/i.test(s) &amp;&amp; !INDIVIDUAL_OWNER.test(s) &amp;&amp; !/&#92;bI&#92;b/.test(s)) {
    issues.push({ code: 'GROUP_PRONOUN_ONLY', severity: 'WARN', detail: 'Uses "we/our team" without clarifying your own specific action.' });
  }

  const hasBlock = issues.some((x) =&gt; x.severity === 'BLOCK');
  const status = hasBlock ? 'BLOCK_NDA' : issues.length &gt; 0 ? 'NEEDS_EDIT' : 'SAFE_AND_STRONG';
  return { status, issueCount: issues.length, issues };
}

function runUnitTests() {
  <span class="tok-comment">// 1. Gạch đầu dòng DevOps sạch, mạnh → đạt</span>
  const r1 = lintBullet('Refactored Docker layer caching in a Node.js CI workflow, cutting median build time from 9.5 min to 3.8 min across 14 PRs.');
  assert.equal(r1.status, 'SAFE_AND_STRONG');
  assert.equal(r1.issueCount, 0);

  <span class="tok-comment">// 2. Tên khách hàng + IP riêng → kích hoạt BLOCK_NDA</span>
  const r2 = lintBullet('Fixed staging server 10.24.8.15 for Client: GlobalBank Corp reducing downtime by 40%.');
  assert.equal(r2.status, 'BLOCK_NDA');
  assert.ok(r2.issues.some((i) =&gt; i.code === 'NDA_LEAK_RISK'));

  <span class="tok-comment">// 3. Lộ chuỗi giống token/khoá bí mật → kích hoạt BLOCK_NDA</span>
  const r3 = lintBullet('Configured deploy script with token ghp_1234567890abcdefghij123456 cutting setup by 20 min.');
  assert.equal(r3.status, 'BLOCK_NDA');
  assert.ok(r3.issues.some((i) =&gt; i.code === 'SECRET_EXPOSURE'));

  <span class="tok-comment">// 4. Động từ bị động + thiếu số đo + đại từ nhóm → NEEDS_EDIT (3 cảnh báo)</span>
  const r4 = lintBullet('Helped our team work on Docker and backend pipelines.');
  assert.equal(r4.status, 'NEEDS_EDIT');
  assert.equal(r4.issueCount, 3);

  <span class="tok-comment">// 5. Cho phép chỗ giữ số đo rõ ràng khi chưa kịp đo thực tế</span>
  const r5 = lintBullet('Automated post-deploy smoke checks covering [replace with measured number] core GET routes to catch missing mounts before traffic switch.');
  assert.equal(r5.status, 'SAFE_AND_STRONG');

  <span class="tok-comment">// 6. URL Jira nội bộ → kích hoạt BLOCK_NDA</span>
  const r6 = lintBullet('Resolved 12 tickets listed at https://jira.megacorp.internal/browse/OPS-99 in 3 weeks.');
  assert.equal(r6.status, 'BLOCK_NDA');

  console.log('Unit tests: OK 6/6');
}

runUnitTests();

const samples = [
  {
    id: 'BULLET-1-NDA-LEAK',
    text: 'Debugged API 502 on 10.12.4.9 for Client: Pacific Retail using https://jira.pacific.internal/OPS-42, cutting recovery time by 50%.'
  },
  {
    id: 'BULLET-2-VAGUE-INTERN',
    text: 'Assisted our team with Node.js backend endpoints and Dockerfiles during internship.'
  },
  {
    id: 'BULLET-3-STRONG-CI',
    text: 'Refactored multi-stage Dockerfile caching for a TypeScript API service, reducing CI image build duration from 9.5 min to 3.8 min across 14 PRs per week.'
  },
  {
    id: 'BULLET-4-STRONG-OPS',
    text: 'Added a pre-push container startup check and post-deploy smoke test across 8 core GET endpoints, catching glibc/musl image mismatches before production cutover.'
  }
];

console.log('&#92;n=== NDA &amp; IMPACT BULLET LINTER (SYNTHETIC EXAMPLES) ===');
for (const item of samples) {
  const res = lintBullet(item.text);
  console.log(&#96;&#92;n[&#36;{item.id}] -&gt; &#36;{res.status} (issues: &#36;{res.issueCount})&#96;);
  console.log(&#96;  Text: &#36;{item.text}&#96;);
  if (res.issues.length === 0) {
    console.log('  [OK] Ready for CV / weekly brag doc (NDA-safe, active verb, measurable).');
  } else {
    for (const iss of res.issues) {
      console.log(&#96;  - [&#36;{iss.severity}] &#36;{iss.code}: &#36;{iss.detail}&#96;);
    }
  }
}

<span class="tok-comment">// Đo tốc độ rà 10.000 gạch đầu dòng tổng hợp</span>
const t0 = performance.now();
let safeCount = 0;
for (let i = 0; i &lt; 10000; i++) {
  const b = samples[i % samples.length].text;
  if (lintBullet(b).status === 'SAFE_AND_STRONG') safeCount++;
}
const ms = performance.now() - t0;
console.log(&#96;&#92;nBenchmark: linted N=10000 bullets (safe=&#36;{safeCount}) in &#36;{ms.toFixed(2)} ms (macOS arm64, Node v26.8.1, single run)&#96;);</code></pre>

<div class="out">Unit tests: OK 6/6

=== NDA &amp; IMPACT BULLET LINTER (SYNTHETIC EXAMPLES) ===

[BULLET-1-NDA-LEAK] -&gt; BLOCK_NDA (issues: 4)
  Text: Debugged API 502 on 10.12.4.9 for Client: Pacific Retail using https://jira.pacific.internal/OPS-42, cutting recovery time by 50%.
  - [BLOCK] NDA_LEAK_RISK: Matched private-ip — remove client names, internal hosts, or private IPs.
  - [BLOCK] NDA_LEAK_RISK: Matched internal-domain — remove client names, internal hosts, or private IPs.
  - [BLOCK] NDA_LEAK_RISK: Matched named-client — remove client names, internal hosts, or private IPs.
  - [BLOCK] NDA_LEAK_RISK: Matched internal-tracker-url — remove client names, internal hosts, or private IPs.

[BULLET-2-VAGUE-INTERN] -&gt; NEEDS_EDIT (issues: 3)
  Text: Assisted our team with Node.js backend endpoints and Dockerfiles during internship.
  - [WARN] WEAK_PASSIVE_VERB: Starts with passive filler verb; replace with a concrete action verb.
  - [WARN] MISSING_METRIC: No measurable unit found (time, %, count, size) or explicit placeholder.
  - [WARN] GROUP_PRONOUN_ONLY: Uses "we/our team" without clarifying your own specific action.

[BULLET-3-STRONG-CI] -&gt; SAFE_AND_STRONG (issues: 0)
  Text: Refactored multi-stage Dockerfile caching for a TypeScript API service, reducing CI image build duration from 9.5 min to 3.8 min across 14 PRs per week.
  [OK] Ready for CV / weekly brag doc (NDA-safe, active verb, measurable).

[BULLET-4-STRONG-OPS] -&gt; SAFE_AND_STRONG (issues: 0)
  Text: Added a pre-push container startup check and post-deploy smoke test across 8 core GET endpoints, catching glibc/musl image mismatches before production cutover.
  [OK] Ready for CV / weekly brag doc (NDA-safe, active verb, measurable).

Benchmark: linted N=10000 bullets (safe=5000) in 13.32 ms (macOS arm64, Node v26.8.1, single run)</div>

<p>Giữ mẫu ghi chép chiều thứ Sáu cực gọn để không bao giờ ngại làm. Chỉ 10 phút lúc 16:45 mỗi thứ Sáu với mẫu 6 dòng sạch NDA dưới đây là đủ nuôi trọn CV (<a href="/courses/interview-prep/learn?lessonSlug=pv-1-1-cv">IT Interview Prep 1.1</a>) và kho 12 câu chuyện (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Bài 7.4</a>):</p>

<pre><code class="language-text"># Sổ Thành Tích Tuần (Cá nhân, Sạch NDA — KHÔNG ghi tên khách, mã nguồn, IP hay khoá bí mật)
Tuần: 2026-W42 | Vai trò: Intern DevOps / Backend | Lĩnh vực: Nền tảng web doanh nghiệp nước ngoài
1. Vấn đề / Bối cảnh: Pipeline CI dịch vụ Node.js/TypeScript build mất ~[số phút trước] mỗi PR vì cài lại gói mỗi lần commit.
2. Hành động của riêng em: Sắp xếp lại tầng COPY trong Dockerfile và thêm bước cache theo lockfile trong workflow CI; kiểm thử trên 3 nhánh mẫu trước khi mở PR.
3. Kết quả đo được: Thời gian build trung vị giảm còn ~[số phút sau] trên [số lượng] PR trong tuần tiếp theo.
4. Đánh đổi / Bài học: Vẫn cần lưu ý xoá cache khi cập nhật gói native; đã ghi 4 dòng hướng dẫn dự phòng vào README của đội.
5. Lượt luyện Anh/Nhật tuần này: Tự viết mô tả PR và trả lời 2 góp ý review bằng tiếng Anh không dịch máy nguyên đoạn.</code></pre>

<h3>3. Học tiếng Anh và tiếng Nhật ngay trong giờ làm việc được trả lương</h3>
<p><strong>Liên tưởng đời thường:</strong> làm trong dự án khách nước ngoài giống như có một <strong>phòng gym trả tiền cho bạn đến tập</strong>. Phần lớn sinh viên yếu tiếng Anh đi làm 8 tiếng hoàn toàn bằng tiếng Việt, 19:00 về tới phòng trọ mệt lử rồi mới cố mở app học từ vựng rời rạc 10 phút rồi bỏ cuộc. Cách thông minh hơn rất nhiều là biến <strong>chính những lần đọc, viết, nghe, nói có sẵn trong 40 giờ làm việc</strong> thành các lượt tập có chủ đích.</p>

<p>Bạn đã học các khuôn viết tiếng Anh đi làm ở <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-5-1-qa-list">Tiếng Anh kỹ thuật đi làm 5.1 (Q&amp;A list)</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-6-1-standup">6.1 (Standup 60 giây)</a> và <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-6-4-nghe">6.4 (Nghe nhiều giọng)</a>, cũng như mẫu câu phỏng vấn ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">Bài 8.2</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">Bài 8.3</a>. Phần quyết định riêng ở công ty outsourcing là <strong>chọn chiến lược giữa tiếng Anh và tiếng Nhật</strong> tuỳ dự án bạn được xếp vào:</p>

<table>
<thead>
<tr><th>Nhánh ngôn ngữ dự án</th><th>Nối vào bậc thang Bậc 1 → Bậc 3 thế nào</th><th>Cách tập ngay trong giờ làm</th></tr>
</thead>
<tbody>
<tr><td><strong>Dự án khách dùng tiếng Anh</strong> (Mỹ, châu Âu, Singapore, Úc)</td><td><strong>Khớp thẳng</strong> với Shopee, Grab, Amazon/AWS, Google, Microsoft, Apple, NVIDIA và Meta — nơi toàn bộ vòng coding, design và behavioral dùng tiếng Anh. Nếu được chọn khi phân dự án, hãy ưu tiên xin vào dự án tiếng Anh trước.</td><td>Đọc mọi ticket Jira và tài liệu lỗi bằng tiếng Anh trước (không bấm dịch cả trang sang tiếng Việt); tự nháp mô tả PR, commit message và Q&amp;A bằng tiếng Anh; ghi lại các cụm từ kỹ thuật tự nhiên kỹ sư nước ngoài hay nói trong cuộc họp.</td></tr>
<tr><td><strong>Dự án khách Nhật Bản</strong> (V-model / tài liệu BD-DD / BrSE — xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-2-vong-doi-v-model">Software Teamwork 9.2</a> &amp; <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-7-bao-cao-hourensou">9.7</a>)</td><td><strong>Hai hướng đi đều tốt:</strong> (a) giữ tiếng Anh nóng ở Đường ray B rồi xin luân chuyển sang dự án toàn cầu tiếng Anh hoặc công ty sản phẩm ở Bậc 2; hoặc (b) chủ động học tiếng Nhật IT thực chiến (mục tiêu JLPT N3 → N2 trong 1–2 năm) để mở cửa onsite Nhật hoặc các hãng công nghệ đặt văn phòng tại Tokyo (xem trang chính thức cơ quan xuất nhập cảnh ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Bài 9.5</a>).</td><td>Thuộc 30 từ vựng kỹ thuật &amp; khung <em>hourensou</em> hay dùng nhất (vd <em>shiyousho</em> = tài liệu đặc tả, <em>ketsuron kara</em> = nói kết luận trước, <em>soudan</em> = hỏi sớm kèm phương án) trong khi vẫn giữ tên biến, commit và bản ghi âm tổng kết thứ Sáu bằng tiếng Anh.</td></tr>
</tbody>
</table>

<p>Dù đội của bạn nói tiếng Anh trực tiếp hằng ngày hay làm qua BrSE, hãy duy trì <strong>Vòng lặp 5 điểm chạm ngoại ngữ hằng ngày</strong> này để trình độ lên đều ngay trong công việc:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Điểm chạm 1</span><span class="lz-t">Đọc sáng (10 phút)</span><span class="lz-d">Đọc một ticket, log hoặc trang tài liệu bằng tiếng Anh trước; chỉ tra 3–5 từ khoá chặn hiểu thay vì dịch máy cả trang.</span></div>
<div class="lz-step"><span class="lz-k">Điểm chạm 2</span><span class="lz-t">Cập nhật bất đồng bộ</span><span class="lz-d">Viết báo cáo standup hoặc bình luận ticket bằng câu tiếng Anh ngắn, rõ (Chủ đề → Trạng thái → Vướng gì → Bước tiếp theo).</span></div>
<div class="lz-step"><span class="lz-k">Điểm chạm 3</span><span class="lz-t">Viết PR &amp; Q&amp;A</span><span class="lz-d">Tự viết tóm tắt PR ("Đổi gì, vì sao, đã kiểm thế nào") và câu hỏi Q&amp;A dạng đóng có kèm đề xuất phương án.</span></div>
<div class="lz-step"><span class="lz-k">Điểm chạm 4</span><span class="lz-t">Bắt cụm từ trong họp</span><span class="lz-d">Trong buổi họp với khách hoặc liên nhóm, ghi lại 3 mẫu câu kỹ sư kỳ cựu dùng để hỏi làm rõ, phản biện lịch sự hoặc chốt phạm vi.</span></div>
<div class="lz-step"><span class="lz-k">Điểm chạm 5</span><span class="lz-t">Ghi âm 3 phút thứ Sáu</span><span class="lz-d">Tự ghi âm 3 phút bằng tiếng Anh kể lại Sổ Thành Tích tuần đó trên điện thoại — luyện trực tiếp cơ bắp nói cho vòng behavioral sau này.</span></div>
</div>

<p>Trong công việc kỹ thuật quốc tế, tiếng Anh <strong>ngắn, rõ, đi thẳng vào dữ kiện</strong> luôn thắng tiếng Anh hoa mỹ dài dòng. Hãy so sánh ba tình huống OJT quen thuộc:</p>

<pre><code class="language-text">--- TÌNH HUỐNG 1: Hỏi làm rõ ticket mơ hồ với người review nước ngoài ---
[Yếu]  "Hi sir, the requirement is unclear. Please explain more."
[Mạnh] "Hi Alex, quick question on Ticket #148 (session timeout).
        Currently the API returns 401 after 30 minutes of inactivity.
        We assume the refresh endpoint should NOT extend an already expired session.
        Could you confirm if that matches your expectation, or should we return a specific error code?"

--- TÌNH HUỐNG 2: Báo sớm lỗi pipeline CI/DevOps — ví dụ container dừng vì exit 137 / OOM (Out Of Memory — hết bộ nhớ RAM) (tư duy hourensou bằng tiếng Anh) ---
[Yếu]  "The pipeline failed today. I am still checking."
[Mạnh] "Heads-up on the staging deploy pipeline: the backend container failed health check with exit 137 (OOM).
        Impact: staging deploy is paused; production is unaffected.
        What I checked: build memory spiked during asset compilation on the runner.
        Next step: testing a memory limit tweak on a feature branch; I will share an update by 15:00 ICT."

--- TÌNH HUỐNG 3: Khung hourensou tương đương nếu bạn ở dự án khách Nhật ---
[Khung] Kết luận trước (Ketsuron) -&gt; Trạng thái &amp; phạm vi ảnh hưởng -&gt; Dữ kiện đã tự kiểm -&gt; Phương án đề xuất (A/B) -&gt; Mốc giờ cần xác nhận.
[Giá trị chuyển giao] Đúng cấu trúc "kết luận -&gt; ảnh hưởng -&gt; dữ kiện -&gt; đề xuất" này CŨNG là chuẩn giao tiếp của kỹ sư SRE/SWE cấp cao ở Google, Amazon, Shopee và Grab.</code></pre>

<h3>4. Lộ trình 12 tháng Đường ray đôi cho Bậc 1 — tích luỹ đều mà không kiệt sức</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy hình dung năm đầu từ khi bắt đầu OJT như một <strong>tuyến đường sắt đôi (Dual-Track Railway)</strong>. <strong>Đường ray A (Công việc trả lương, ~40 giờ/tuần)</strong> là nhiệm vụ chính: bàn giao chắc tay, tạo niềm tin với mentor và PM, đủ điều kiện chuyển sang hợp đồng chính thức nếu hợp kế hoạch, và tích luỹ câu chuyện doanh nghiệp thật. <strong>Đường ray B (Đầu tư cá nhân, ~6–7 giờ/tuần ngoài giờ làm)</strong> là đường ray âm thầm giữ kỹ năng Bậc 2 và Bậc 3 không bị cùn: 2 phiên coding có bấm giờ trên <code>/codelab</code> (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Bài 2.5</a>), 1 buổi đào sâu hệ thống/DevOps/AI, và 1 lượt Sổ Thành Tích + ghi âm tiếng Anh thứ Sáu.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Q1</span><div class="lz-nbody"><div class="lz-ntitle">Tháng 1–3 · Sống sót OJT, Tạo tin cậy &amp; Vẽ bản đồ kiến trúc</div><div class="lz-nsub">Hoàn thành những ticket đầu tiên sạch sẽ không im lặng trễ hạn; dò trọn kiến trúc và pipeline CI/CD; bắt đầu Sổ Thành Tích từ Tuần 1; bật vòng lặp 5 điểm chạm ngoại ngữ hằng ngày.</div></div></div>
<div class="lz-node"><span class="lz-badge">Q2</span><div class="lz-nbody"><div class="lz-ntitle">Tháng 4–6 · Làm chủ một mảng nhỏ &amp; Chuyển chính thức (hoặc quyết định hướng)</div><div class="lz-nsub">Xin phụ trách một mảnh nhỏ lặp lại (tốc độ CI, smoke-test, log hoặc một mô-đun backend); xung phong viết PR/Q&amp;A tiếng Anh; họp 1:1 giữa kỳ với mentor kèm danh sách thành tích bằng văn bản.</div></div></div>
<div class="lz-node"><span class="lz-badge">Q3</span><div class="lz-nbody"><div class="lz-ntitle">Tháng 7–9 · Đào sâu kỹ thuật &amp; Tư duy vận hành</div><div class="lz-nsub">Xử lý có phương pháp ít nhất một sự cố staging/production hoặc bài toán hiệu năng (tập viết postmortem nội bộ — <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Bài 5.5</a>); giữ Đường ray B chạy đều về coding có giờ và hướng chuyên môn (<a href="/roadmap/devops">DevOps</a>, <a href="/roadmap/backend">Backend</a> hoặc <a href="/roadmap/ai-engineer">AI Engineer</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q4</span><div class="lz-nbody"><div class="lz-ntitle">Tháng 10–12 · Kiểm toán độ sẵn sàng cho Bậc 2</div><div class="lz-nsub">Rà lại hơn 40 dòng Sổ Thành Tích tuần, chắt lọc 4–6 gạch đầu dòng sạch NDA mạnh nhất lên CV tiếng Anh, bổ sung chuyện doanh nghiệp mới vào Kho Câu Chuyện, rồi quyết định ở thêm 6–12 tháng lấy phạm vi rộng hơn hay ứng tuyển Bậc 2 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Bài 10.2</a>).</div></div></div>
</div>

<h4>Vì sao 6,5 giờ/tuần đều đặn thắng đứt kiểu "cày 20 giờ/tuần" (tính tay + NumPy)</h4>
<p>Rất nhiều thực tập sinh hừng hực khí thế ở Tháng 1 tuyên bố sẽ đi làm 40 giờ ở công ty outsourcing <em>cộng thêm</em> tự học 20 giờ mỗi tuần. Tới Tuần 7, thiếu ngủ tích tụ, hiệu suất công việc tụt xuống và họ bỏ hẳn Đường ray B suốt phần còn lại của năm. Hãy kiểm tra bằng phép tính tay cực đơn giản:</p>
<ul>
<li><strong>Kiểm tính tay 4 tuần (Kế hoạch C bền vững: 6,5 giờ/tuần ngoài giờ + 5 lượt tiếng Anh trong giờ làm + 1 Sổ Thành Tích thứ Sáu):</strong>
  <code>4 × 6,5 = 26,0</code> giờ tự học, <code>4 × 5 = 20</code> lượt tập tiếng Anh tại chỗ và <code>4 × 1 = 4</code> dòng Sổ Thành Tích ngay trong Tháng 1. Sau 48 tuần làm việc của một năm, con số cộng dồn lên <code>48 × 6,5 = 312,0</code> giờ tập trung, <code>240</code> lượt ngoại ngữ và <code>48</code> bản ghi thành tích.</li>
<li><strong>So với Kế hoạch B cày kiệt sức (quy tắc kiệt sức giả định):</strong> nếu đặt mục tiêu <code>20 giờ/tuần</code> chồng lên 40 giờ đi làm (vượt ngưỡng bền vững giả định <code>12 giờ/tuần</code>) rồi tụt còn <code>10%</code> nhịp độ sau Tuần 6, cả năm chỉ đạt <code>6 × 20 + 42 × 2 = 120 + 84 = 204,0</code> giờ và vỏn vẹn <code>6</code> dòng Sổ Thành Tích — <strong>thua hơn 100 giờ</strong> so với nhịp điềm tĩnh 6,5 giờ/tuần!</li>
</ul>

<h4>Chạy thử từng bước (Demo 3): Bộ mô phỏng thói quen 48 tuần Bậc 1 (Python + NumPy)</h4>
<p>Chạy <code>.venv/bin/python chay/pvbt-10-1-fpt/03-step1-12month-tracker.py</code>. Lưu ý rõ: ngưỡng kiệt sức (<code>12,0 giờ/tuần</code>) và mức tụt sau Tuần 6 là <strong>giả định mô hình giảng dạy tổng hợp</strong> — không phải số liệu khảo sát thực nghiệm — giúp bạn thử ngân sách giờ hợp lý cho chính mình:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-10-1-fpt/03-step1-12month-tracker.py</span>
<span class="tok-comment"># Mô hình tổng hợp 48 tuần so sánh 3 thói quen Bậc 1 (OJT + Năm 1).</span>
<span class="tok-comment"># LƯU Ý: Thuần là mô hình số học tổng hợp minh hoạ tích luỹ vs kiệt sức,</span>
<span class="tok-comment"># KHÔNG phải thống kê thực tế của công ty hay khoá sinh viên nào.</span>

import time
import numpy as np

np.set_printoptions(precision=2, suppress=True)


def simulate_plan(
    weeks: int,
    planned_study_hrs: float,
    work_english_reps_per_week: int,
    logs_brag_doc: bool,
    burnout_threshold_hrs: float = 12.0,
) -&gt; dict:
    """Mô phỏng 48 tuần tự học ngoài giờ + thói quen ngay trong giờ làm.
    Nếu planned_study_hrs vượt burnout_threshold_hrs (trên nền 40h đi làm/tuần),
    mệt mỏi tích tụ và nhịp thực thi tụt còn 10% từ tuần thứ 7 (giả định minh hoạ).
    """
    study_hrs = np.zeros(weeks, dtype=float)
    eng_reps = np.zeros(weeks, dtype=int)
    brag_entries = np.zeros(weeks, dtype=int)

    for w in range(weeks):
        if planned_study_hrs &gt; burnout_threshold_hrs and w &gt;= 6:
            study_hrs[w] = planned_study_hrs * 0.10
            eng_reps[w] = max(0, work_english_reps_per_week // 3)
            brag_entries[w] = 0
        else:
            study_hrs[w] = planned_study_hrs
            eng_reps[w] = work_english_reps_per_week
            brag_entries[w] = 1 if logs_brag_doc else 0

    return {
        "total_study_hrs": float(study_hrs.sum()),
        "total_eng_reps": int(eng_reps.sum()),
        "total_brag_entries": int(brag_entries.sum()),
        "active_weeks": int(np.sum(study_hrs &gt;= 4.0)),
    }


def run_unit_tests() -&gt; None:
    <span class="tok-comment"># 1. Kiểm tính tay nhỏ: 4 tuần kế hoạch bền vững (6.5h/tuần, 5 lượt EN, ghi Brag Doc)</span>
    small = simulate_plan(4, 6.5, 5, True)
    assert np.isclose(small["total_study_hrs"], 26.0)
    assert small["total_eng_reps"] == 20
    assert small["total_brag_entries"] == 4
    assert small["active_weeks"] == 4

    <span class="tok-comment"># 2. Kế hoạch làm cầm chừng (0h) cho kết quả 0 ở mọi trục</span>
    zero = simulate_plan(48, 0.0, 0, False)
    assert np.isclose(zero["total_study_hrs"], 0.0)
    assert zero["total_eng_reps"] == 0
    assert zero["total_brag_entries"] == 0

    <span class="tok-comment"># 3. Kế hoạch kiệt sức (20h/tuần &gt; ngưỡng 12h): 6 * 20 + 42 * 2 = 204.0h</span>
    burn = simulate_plan(48, 20.0, 6, True)
    assert np.isclose(burn["total_study_hrs"], 204.0)
    assert burn["active_weeks"] == 6
    assert burn["total_brag_entries"] == 6

    <span class="tok-comment"># 4. Kế hoạch bền vững (6.5h/tuần &lt;= 12h): 48 * 6.5 = 312.0h &gt; 204.0h của kiệt sức</span>
    sust = simulate_plan(48, 6.5, 5, True)
    assert np.isclose(sust["total_study_hrs"], 312.0)
    assert sust["total_study_hrs"] &gt; burn["total_study_hrs"]

    <span class="tok-comment"># 5. Đúng bằng ngưỡng (12.0h) chưa kích hoạt quy tắc kiệt sức</span>
    edge = simulate_plan(10, 12.0, 5, True)
    assert np.isclose(edge["total_study_hrs"], 120.0)
    assert edge["active_weeks"] == 10

    <span class="tok-comment"># 6. Kiểm tra biên 1 tuần</span>
    one = simulate_plan(1, 6.5, 5, False)
    assert np.isclose(one["total_study_hrs"], 6.5)
    assert one["total_brag_entries"] == 0
    print("Unit tests: OK 6/6")


def main() -&gt; None:
    run_unit_tests()

    <span class="tok-comment"># Kiểm khớp tính tay 4 tuần</span>
    m1 = simulate_plan(4, 6.5, 5, True)
    print("&#92;n=== HAND-WORKED 4-WEEK CHECK (Plan C: 6.5h/wk, 5 work-EN reps, Friday log) ===")
    print(f"4 weeks -&gt; study={m1['total_study_hrs']:.1f}h (4 x 6.5), "
          f"work-EN reps={m1['total_eng_reps']} (4 x 5), "
          f"brag entries={m1['total_brag_entries']} (4 x 1)")

    <span class="tok-comment"># So sánh 48 tuần</span>
    plans = [
        ("Plan A: Coasting (0h/wk)      ", simulate_plan(48, 0.0, 0, False)),
        ("Plan B: Burnout Cram (20h/wk) ", simulate_plan(48, 20.0, 6, True)),
        ("Plan C: Dual-Track (6.5h/wk)  ", simulate_plan(48, 6.5, 5, True)),
    ]

    print("&#92;n=== SYNTHETIC 48-WEEK STEP-1 COMPARISON (NOT EMPIRICAL DATA) ===")
    print("Plan                           | Study Hrs | EN Reps | Brag Logs | Active Wks | Study Bar")
    print("-------------------------------+-----------+---------+-----------+------------+------------------")
    for name, res in plans:
        bar = "#" * int(round(res["total_study_hrs"] / 20.0))
        print(f"{name} | {res['total_study_hrs']:8.1f}h | {res['total_eng_reps']:7d} | "
              f"{res['total_brag_entries']:9d} | {res['active_weeks']:6d}/48  | {bar}")
    print("-------------------------------+-----------+---------+-----------+------------+------------------")

    t0 = time.perf_counter()
    for _ in range(1000):
        simulate_plan(48, 6.5, 5, True)
    ms = (time.perf_counter() - t0) * 1000.0
    print(f"Runtime: 1000 synthetic 48-week simulations in {ms:.2f} ms (macOS arm64, Python 3.14, single run)")


if __name__ == "__main__":
    main()</code></pre>

<div class="out">Unit tests: OK 6/6

=== HAND-WORKED 4-WEEK CHECK (Plan C: 6.5h/wk, 5 work-EN reps, Friday log) ===
4 weeks -&gt; study=26.0h (4 x 6.5), work-EN reps=20 (4 x 5), brag entries=4 (4 x 1)

=== SYNTHETIC 48-WEEK STEP-1 COMPARISON (NOT EMPIRICAL DATA) ===
Plan                           | Study Hrs | EN Reps | Brag Logs | Active Wks | Study Bar
-------------------------------+-----------+---------+-----------+------------+------------------
Plan A: Coasting (0h/wk)       |      0.0h |       0 |         0 |      0/48  | 
Plan B: Burnout Cram (20h/wk)  |    204.0h |     120 |         6 |      6/48  | ##########
Plan C: Dual-Track (6.5h/wk)   |    312.0h |     240 |        48 |     48/48  | ################
-------------------------------+-----------+---------+-----------+------------+------------------
Runtime: 1000 synthetic 48-week simulations in 8.42 ms (macOS arm64, Python 3.14, single run)</div>

<p><em>(Đo trên máy soạn: macOS arm64, Python 3.14.6, NumPy 2.5.2, một lần chạy — thời gian trên máy bạn sẽ khác. Để giữ thói quen nhỏ hằng ngày mà không trì hoãn, bạn có thể học song song với khoá <a href="/courses/nang-cap-ban-than">Nâng cấp bản thân</a>.)</em></p>

<h3>5. Nếu… thì sao? và góc kẻ xấu / cái bẫy bảo mật ở công ty outsourcing</h3>
<p>Thực tế kỳ OJT hiếm khi đi thẳng tắp như trên giấy. Dưới đây là cách xử lý ba tình huống bất ngờ hay gặp nhất ở Bậc 1 mà không bị mất đà:</p>
<ul>
<li><strong>Nếu em bị xếp làm kiểm thử thủ công, điền bảng Excel hay bảo trì mã cũ thay vì DevOps/Node.js hiện đại thì sao?</strong> Đừng bất mãn hay làm ẩu — không anh lead nào giao ticket hạ tầng quan trọng cho người làm sót việc cơ bản. Hãy hoàn thành phần được giao thật chuẩn trong 4–6 tuần đầu, đồng thời học cách log, cơ sở dữ liệu và script deploy quanh hệ thống đó hoạt động, đề xuất tự động hoá một bước kiểm tra lặp lại an toàn (có mentor duyệt), rồi nói thẳng trong buổi 1:1: <em>"Em đã giữ checklist phát hành không sót lỗi suốt một tháng qua — sprint tới anh/chị có thể cho em bám cặp một ticket Docker/CI hoặc API backend được không ạ?"</em></li>
<li><strong>Nếu em bị xếp vào dự án Nhật trong khi mục tiêu dài hạn là big tech nói tiếng Anh thì sao?</strong> Hãy coi 4–6 tháng đầu là trại rèn kỷ luật kỹ thuật (đọc đặc tả chặt, nghĩ ca biên, <em>hourensou</em> rõ ràng). Giữ tiếng Anh không nguội ở Đường ray B (bản ghi âm thứ Sáu 3 phút và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">Bài 8.3</a>), rồi đề xuất nguyện vọng sang dự án khách hàng toàn cầu dùng tiếng Anh vào kỳ phân bổ dự án tiếp theo.</li>
<li><strong>Nếu dự án kết thúc bị ngồi chờ dự án (bench) hoặc kỳ OJT không chuyển được sang chính thức thì sao?</strong> Coi thời gian bench hoặc không chuyển tiếp là khoảng đệm tập trung thay vì thất bại: tổng kết lại Sổ Thành Tích, đánh bóng dự án cá nhân, luyện coding có giờ trên <code>/codelab</code> và nộp thẳng sang các vị trí Bậc 1.5 / Bậc 2 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Bài 10.2</a>). Nhờ ghi chép đều mỗi thứ Sáu, bạn không bao giờ bắt đầu lại từ con số 0.</li>
</ul>

<h4>Góc kẻ xấu &amp; bảo mật thông tin: một cú đi tắt bất cẩn có thể phá hỏng cả chặng đầu sự nghiệp</h4>
<p>Ở công ty dịch vụ phần mềm, bạn được giao quyền truy cập vào <strong>tài sản trí tuệ, khoá xác thực và dữ liệu của khách hàng</strong> dưới ràng buộc pháp lý của <strong>NDA (Non-Disclosure Agreement — thoả thuận bảo mật)</strong> và <strong>MSA (Master Services Agreement — hợp đồng dịch vụ khung)</strong>. Sự cố rò rỉ dữ liệu ngoài đời hiếm khi bắt đầu từ tin tặc phim ảnh — nó hay bắt đầu từ những cú đi tắt thiếu cảnh giác:</p>
<ul>
<li><strong>Bài học chuỗi cung ứng thật (Ultralytics PyPI, tháng 12/2024):</strong> theo báo cáo phân tích sự cố chính thức của PyPI (<code>blog.pypi.org</code>, ngày 11/12/2024), lỗ hổng trên workflow CI/CD (GitHub Actions) kèm token phát hành đã bị lợi dụng để đẩy các bản gói độc hại (<code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code>). Với thực tập sinh DevOps/Backend, đây là lời nhắc sống động rằng bí mật CI, quyền runner và file workflow chưa được review là mục tiêu tấn công hàng đầu — tuyệt đối không ghi cứng token, không in biến mật ra log CI và không chép file workflow của khách ra kho công khai.</li>
<li><strong>Bài học cô lập môi trường (notes.example<code></code>, ngày 02/05/2026):</strong> chạy thử/dev ở máy cá nhân nhưng dùng nhầm khoá R2 production đã làm rơi <strong>64 tệp rác test</strong> lên bucket thật và gửi hàng chục email thật tới địa chỉ giả. Trên dự án doanh nghiệp khách nước ngoài, trộn nhầm khoá dev với production có thể trở thành sự cố bảo mật phải báo cáo lên khách hàng.</li>
<li><strong>Bẫy Shadow-AI &amp; rò rỉ qua portfolio:</strong> dán mã nguồn nội bộ của khách, schema cơ sở dữ liệu hay log chứa dữ liệu người dùng vào chatbot AI công khai bằng tài khoản cá nhân — hoặc đẩy file Terraform/Dockerfile của dự án lên GitHub cá nhân để "làm đẹp hồ sơ" — đều là vi phạm NDA nghiêm trọng.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dán mã nguồn khách hàng vào công cụ AI cá nhân hoặc đẩy file dự án công ty lên GitHub cá nhân để gây ấn tượng với nhà tuyển dụng sau này.</strong> Phỏng vấn viên ở công ty sản phẩm và big tech không hề khen ngợi mã rò rỉ; họ lập tức đánh dấu đó là rủi ro trung thực và tuân thủ. Giữ toàn bộ tài sản khách hàng chặt bên trong công cụ và mạng được công ty cấp phép. Dùng <strong>chính dự án sạch của bạn</strong> cho hồ sơ công khai (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">Bài 10.4</a>), và luôn chạy bộ rà NDA ở Demo 2 trước khi đưa bất kỳ dòng thành tích nào lên CV.</p></div>

<h3>6. Ở công ty làm thế nào</h3>
<p>Khi quản lý tuyển dụng hoặc recruiter ở công ty sản phẩm Việt Nam, Shopee, Grab hay big tech đọc một bản CV có việc đầu tiên là <strong>Công ty outsourcing</strong>, không hề có quy tắc bí mật nào mang tên "cứ outsourcing là loại". Hãy đối chiếu với chính các trang tuyển dụng chính thức: trang <em>How we hire</em> của Google chấm theo thang chuẩn hoá gồm kiến thức chuyên môn, tư duy giải quyết vấn đề, năng lực dẫn dắt và độ khớp văn hoá; trang <em>Interviewing at Amazon</em> đào sâu hành vi thật qua các Nguyên tắc Lãnh đạo (như <em>Ownership</em> — làm chủ, <em>Dive Deep</em> — đào sâu, <em>Deliver Results</em> — giao kết quả); trang <em>Hiring tips</em> của Microsoft tìm sự rõ ràng kỹ thuật và tư duy cầu tiến (<em>Growth Mindset</em>).</p>

<p>Vì các hãng này chấm theo <strong>tín hiệu (signals)</strong> chứ không chấm theo định kiến, đây là ranh giới thật giữa ứng viên bước ra từ công ty outsourcing qua vòng và người bị loại:</p>
<ul>
<li><strong>Tín hiệu giúp qua vòng:</strong> vai trò cá nhân rõ ràng ("em đã đo, tối ưu, tự động hoá, chẩn đoán"), số liệu vận hành kiểm chứng được (tốc độ build, độ phủ test, độ trễ, tốc độ khắc phục lỗi), hiểu <em>vì sao</em> hệ thống được thiết kế như vậy (chứ không chỉ làm theo checklist mù quáng), và kinh nghiệm trao đổi trực tiếp bằng tiếng Anh với phía nước ngoài.</li>
<li><strong>Tín hiệu làm trượt:</strong> liệt kê 15 từ khoá công nghệ nhưng không có kết quả đo được, mở miệng là "nhóm em làm" khiến người phỏng vấn không tách được phần đóng góp của bạn, đổ lỗi cho "môi trường gia công" để biện minh cho việc không biết cơ sở dữ liệu hay pipeline deploy chạy thế nào, hoặc vô tình nói lộ tên khách hàng/thông tin mật ngay trong buổi phỏng vấn.</li>
<li><strong>Cầu nối người tham chiếu (Reference Check):</strong> anh/chị tech lead hoặc mentor ở công ty outsourcing rất thường là người tham chiếu nghề nghiệp đầu tiên của bạn khi nhảy sang Bậc 2 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a>). Làm việc đáng tin, viết tài liệu sạch và cư xử đàng hoàng ở Bậc 1 sẽ trả lãi trực tiếp cho bạn hai năm sau.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<p>Ở buổi xét chuyển chính thức sau OJT, vòng Bậc 2 công ty sản phẩm và vòng Bậc 3 khu vực/big tech, phỏng vấn viên thường xoáy vào chiều sâu kỹ thuật thật mà bạn tích luỹ được ở năm đầu:</p>
<ul>
<li><strong>Intern / OJT → Xét chuyển Fresher:</strong> <em>"Đóng góp kỹ thuật hữu ích nhất em làm được trong kỳ OJT là gì, và em kiểm chứng nó chạy đúng bằng cách nào?"</em>
  <ul>
    <li><strong>Câu trả lời mẫu ngắn:</strong> "Ở đội phát triển dịch vụ web cho khách nước ngoài, pipeline CI build khá chậm vì Dockerfile cài lại thư viện sau mỗi commit. Em sắp xếp lại tầng build nhiều bước và cache theo lockfile, kiểm tra container khởi động giống hệt trên ba nhánh thử trước khi mở PR, giúp giảm thời gian build trung vị từ [trước] xuống [sau] và ghi chú quy tắc cache vào README."</li>
    <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Vì sao em chọn thứ tự tầng đó thay vì cache cả thư mục dự án, và điều gì xảy ra nếu một gói thư viện biên dịch native thay đổi?"</li>
    <li><strong>Lỗi hay gặp:</strong> Nói lộ tên khách hàng bí mật, nhận công cả sprint của nhóm, hoặc trả lời chung chung "em sửa vài bug và học thêm Docker" mà không có chi tiết kỹ thuật.</li>
  </ul>
</li>
<li><strong>Junior (1 năm — từ công ty outsourcing sang công ty sản phẩm):</strong> <em>"Việc đầu tiên của em là ở công ty gia công vốn có sẵn tài liệu đặc tả. Em xử lý sự mơ hồ thế nào khi sang đội sản phẩm chỉ có bài toán người dùng?"</em>
  <ul>
    <li><strong>Câu trả lời mẫu ngắn:</strong> "Ngay cả trong dự án theo đặc tả của khách, tài liệu vẫn thường hở các ca biên — em luyện thói quen viết câu hỏi Q&amp;A dạng đóng kèm phương án và đánh đổi thay vì ngồi chờ. Ngoài giờ làm, em tự vận hành web notes.example<code></code>, nơi em phải tự thiết kế chốt chặn deploy, trần chi phí và smoke-test từ đầu sau những sự cố thật như lỗi 502 bảy phút do nhầm ảnh Alpine/glibc."</li>
    <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Kể một lần giả định em đề xuất trong bảng Q&amp;A bị khách bác bỏ — em đã điều chỉnh thiết kế thế nào?"</li>
    <li><strong>Lỗi hay gặp:</strong> Chê bai công ty cũ ("bên outsourcing chán lắm chẳng ai tư duy"), khiến người phỏng vấn thấy bạn thiếu tinh thần làm chủ thay vì thấy tư duy sản phẩm.</li>
  </ul>
</li>
<li><strong>Junior → Mid (1–2 năm, DevOps / Backend):</strong> <em>"Hãy kể một điểm nghẽn vận hành hoặc pipeline lặp lại mà em chủ động sửa dù không ai giao trực tiếp."</em>
  <ul>
    <li><strong>Câu trả lời mẫu ngắn:</strong> "Bước kiểm tra tay trước khi phát hành thỉnh thoảng bị sót vào cuối sprint, gây lỗi 404/502 bất ngờ trên staging. Em đề xuất và viết script smoke-test nhẹ kiểm tra các endpoint sức khoẻ và route cốt lõi, chạy thử trên staging trước để chắc không báo động giả, rồi đưa vào quy trình phát hành để bản build hỏng bị chặn trước khi lên UAT."</li>
    <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Em thuyết phục tech lead cho merge một thay đổi ngoài ticket được giao bằng cách nào, và em đo hiệu quả bắt lỗi hồi quy ra sao?"</li>
    <li><strong>Lỗi hay gặp:</strong> Tự ý sửa pipeline CI dùng chung mà không qua review của mentor hay không có kế hoạch quay lui ("làm kiểu cao bồi").</li>
  </ul>
</li>
<li><strong>Mid (2–3+ năm, Khu vực / Big Tech — giao tiếp xuyên biên giới):</strong> <em>"Kể về một lần hiểu nhầm kỹ thuật với khách hàng hoặc đồng nghiệp nước ngoài khác múi giờ. Em phát hiện và xử lý ra sao?"</em>
  <ul>
    <li><strong>Câu trả lời mẫu ngắn:</strong> "Trong một lần bàn giao bất đồng bộ khác múi giờ, yêu cầu về hết hạn phiên đăng nhập có hai cách hiểu. Trước khi viết mã, em tóm tắt giả định của đội trong 4 dòng Q&amp;A tiếng Anh kèm hai phương án cụ thể và mã HTTP minh hoạ; khách hàng chốt sửa phương án A ngay trước khi code nên cả đội tránh được việc làm lại."</li>
    <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Em đã để lại thay đổi quy trình gì để các lỗ hổng đặc tả tương tự được phát hiện sớm hơn ở các sprint sau?"</li>
    <li><strong>Lỗi hay gặp:</strong> Nói "mọi giao tiếp với khách em đều đẩy cho BrSE/PM", cho thấy bạn chưa từng trực tiếp cộng tác kỹ thuật quốc tế.</li>
  </ul>
</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy Demo 1 trên máy bạn: <code>.venv/bin/python chay/pvbt-10-1-fpt/01-brag-doc-scorer.py</code> (hoặc <code>python3</code> trong venv đã cài <code>numpy</code>) và xác nhận in ra <code>Unit tests: OK 6/6</code> cùng đúng ba mức điểm tính tay (<code>3.00</code>, <code>8.95</code>, <code>0.00</code>).</li>
<li>Chạy Demo 2 trên máy bạn: <code>node chay/pvbt-10-1-fpt/02-nda-sanitizer-linter.mjs</code> và kiểm chứng đủ bốn ca tổng hợp trả đúng kết luận (<code>BLOCK_NDA</code>, <code>NEEDS_EDIT</code>, <code>SAFE_AND_STRONG</code>, <code>SAFE_AND_STRONG</code>).</li>
<li>Tạo một tệp Markdown cá nhân (<code>weekly-brag-doc.md</code>) nằm hoàn toàn ngoài kho mã công ty theo mẫu 6 dòng ở Mục 2. Viết ngay <strong>3 gạch đầu dòng thật, sạch NDA</strong> từ các dự án hiện có của bạn — điền <code>[replace with measured number]</code> ở chỗ nào bạn chưa đo số thật — rồi chạy cả 3 dòng qua hàm <code>lintBullet()</code> trong <code>chay/pvbt-10-1-fpt/02-nda-sanitizer-linter.mjs</code> cho tới khi tất cả đều đạt <code>SAFE_AND_STRONG</code>.</li>
<li>Chạy Demo 3: <code>.venv/bin/python chay/pvbt-10-1-fpt/03-step1-12month-tracker.py</code>. Thử chỉnh biến <code>planned_study_hrs</code> về mức trung thực theo lịch OJT của bạn (vd <code>5.0</code> đến <code>8.0</code> giờ/tuần), rồi khoá cố định hai khung giờ tuần cho Đường ray B cộng thêm lịch nhắc 10 phút lúc 16:45 chiều thứ Sáu cho Sổ Thành Tích.</li>
<li>Viết nháp một tin nhắn tiếng Anh 4 dòng (hỏi làm rõ Q&amp;A hoặc báo sớm lỗi pipeline) theo mẫu Mục 3 cho đúng vị trí bạn nhắm tới (Intern DevOps CI/Docker hoặc Backend Node.js/Java), rồi tự ghi âm đọc to trôi chảy dưới 45 giây.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba chương trình đều in <code>Unit tests: OK 6/6</code> trên máy bạn; 3 gạch đầu dòng thật của bạn qua <code>lintBullet()</code> với trạng thái <code>SAFE_AND_STRONG (issues: 0)</code>; bạn có sẵn tệp <code>weekly-brag-doc.md</code> và lịch tuần Đường ray B thực tế trước Ngày 1 bước vào kỳ OJT.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">OJT — On-the-Job Training (Thực tập tại doanh nghiệp)</span><span class="v">Học kỳ thực tập bắt buộc tại doanh nghiệp (như một công ty phần mềm) nơi bạn làm trong đội sản xuất thật và có cơ hội chuyển sang nhân viên chính thức.</span></div>
<div class="kv"><span class="k">Brag Doc (Sổ Thành Tích hằng tuần)</span><span class="v">Nhật ký cá nhân sạch NDA cập nhật mỗi tuần ghi lại bài toán đã giải, hành động riêng và số đo thật để không quên thành tích khi cập nhật CV hoặc đánh giá định kỳ.</span></div>
<div class="kv"><span class="k">NDA — Non-Disclosure Agreement (Thoả thuận bảo mật)</span><span class="v">Ràng buộc pháp lý cấm tiết lộ tên khách hàng, mã nguồn, máy chủ nội bộ, khoá truy cập hay dữ liệu nghiệp vụ ra ngoài phạm vi được phép.</span></div>
<div class="kv"><span class="k">Sanitization (Làm sạch thông tin chuẩn NDA)</span><span class="v">Loại bỏ mọi dấu vết định danh mật (tên khách, IP, URL nội bộ, token) trong khi vẫn giữ nguyên kỹ thuật chung và số liệu cải thiện vận hành trung thực.</span></div>
<div class="kv"><span class="k">Hourensou (Báo cáo – Liên lạc – Thảo luận)</span><span class="v">Kỷ luật giao tiếp công việc của Nhật — <em>Hokoku</em> (báo cáo), <em>Renraku</em> (thông báo sớm), <em>Soudan</em> (tham vấn kèm phương án) — cốt lõi ở dự án Nhật và dùng rất tốt ở đội kỹ thuật toàn cầu.</span></div>
<div class="kv"><span class="k">Dual-Track Plan (Kế hoạch Đường ray đôi)</span><span class="v">Chạy song song Đường ray A (làm xuất sắc việc chính 40 giờ/tuần để tạo tin cậy và chuyện thật) với Đường ray B bền vững (6–7 giờ/tuần luyện coding, chiều sâu hệ thống và tiếng Anh) tránh kiệt sức.</span></div>
<div class="kv"><span class="k">Bench Time (Thời gian chờ dự án)</span><span class="v">Khoảng trống giữa hai dự án khách hàng ở công ty dịch vụ CNTT — thời điểm vàng để bổ sung lỗ hổng kỹ thuật, làm lab và chuẩn bị cho dự án hoặc bậc nghề tiếp theo.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Coi kỳ OJT và năm đầu ở công ty outsourcing là <strong>Trạm cơ sở 1</strong> chứ không phải phòng chờ: dự án khách hàng nước ngoài cho bạn kỷ luật giao hàng, quy trình CI/CD và tách môi trường doanh nghiệp, lượt luyện ngoại ngữ thật và người tham chiếu đáng tin.</li>
<li>Ghi một mục sạch NDA vào <strong>Sổ Thành Tích (Brag Doc)</strong> mỗi chiều thứ Sáu trong 10 phút — bám sát bốn trục số liệu bạn tự chạm vào được (thời gian build/cài đặt, lỗi ngăn chặn được, độ phủ test/cảnh báo, tốc độ xử lý sự cố) thay vì chờ có số doanh thu.</li>
<li>Tuyệt đối không làm rò rỉ tên khách hàng, IP/URL nội bộ, token hay mã nguồn công ty vào chatbot AI cá nhân, GitHub công khai hay CV — luôn chạy bộ rà NDA tại máy và giữ hồ sơ công khai thuần trên dự án của riêng bạn.</li>
<li>Biến giờ làm việc thành <strong>vòng lặp 5 điểm chạm ngoại ngữ</strong>: ưu tiên dự án khách tiếng Anh cho bậc thang Shopee/Grab/big tech, hoặc kết hợp tiếng Nhật thực chiến (<em>hourensou</em>) cùng Đường ray B giữ tiếng Anh đều đặn nếu vào dự án Nhật.</li>
<li>Nhịp <strong>Đường ray đôi 6–7 giờ/tuần</strong> đều đặn tích luỹ hơn 300 giờ tập trung và 48 bản ghi thành tích trong một năm — hiệu quả vượt xa kiểu cày 20 giờ/tuần rồi kiệt sức bỏ ngang.</li>
<li>Khi bước sang Bậc 2 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Bài 10.2</a>), công ty sản phẩm và hãng khu vực đánh giá bạn qua <strong>tín hiệu làm chủ và câu chuyện có bằng chứng</strong>, không phải qua định kiến việc đầu tiên là outsourcing hay product.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon (Trang chính thức)</span><span class="lc-sub">Xem cách Amazon chấm hành vi thật và kết quả đo được theo STAR — đúng loại bằng chứng Sổ Thành Tích thứ Sáu của bạn xây từ Ngày 1.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire (Trang chính thức)</span><span class="lc-sub">Tổng quan chính thức về thang chấm chuẩn hoá của Google, giải thích vì sao tín hiệu kỹ thuật thật quan trọng hơn nhãn công ty đầu tiên.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Tips (Trang chính thức)</span><span class="lc-sub">Hướng dẫn chính thức về Growth Mindset, khả năng học nhanh và cách trình bày tác động kỹ thuật rõ ràng trong phỏng vấn.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture (Tài liệu chính thức miễn phí)</span><span class="lc-sub">Chương sách về văn hoá phân tích sự cố không đổ lỗi và tinh thần làm chủ vận hành — thói quen nên tập ngay từ các lỗi staging/CI ở Bậc 1.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">PyPI Security Blog — Phân tích sự cố Ultralytics (12/2024)</span><span class="lc-sub">Báo cáo sự cố thật cho thấy lỗ hổng workflow CI/CD và rò rỉ token biến thành tấn công chuỗi cung ứng thế nào — bài học sát sườn cho intern DevOps/Backend.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.2 — Step 2: Vietnamese product companies and regional players|||10.2 — Bậc 2: công ty sản phẩm Việt Nam và công ty khu vực",
      slug: "pvbt-10-2-san-pham",
      type: "LESSON",
      isFreePreview: true,
      description: "Vì sao kinh nghiệm công ty sản phẩm được big tech đánh giá cao, cách dùng công ty sản phẩm Việt Nam và Shopee/Grab làm bàn đạp, và khung quyết định thời điểm chuyển việc có số liệu.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.2 · The multi-year ladder</span>
<h2>Step 2 is where you stop building features on contract and start owning live products — using Vietnamese product companies and Shopee/Grab as your launchpad to big tech</h2>
<p class="lead">In <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Lesson 10.1</a> you turned your OJT internship and first year at an outsourcing firm into Base Camp 1: delivery discipline, enterprise CI/CD habits, an NDA-safe Weekly Brag Doc, and paid English practice. Now comes the pivot that reshapes how global recruiters read your CV: <strong>Step 2 — moving into a Vietnamese product company (Step 2A) and/or a regional tech player such as Shopee or Grab (Step 2B)</strong>. After this lesson, you will understand exactly why product ownership carries disproportionate weight in big-tech hiring committees, how Shopee and Grab bridge the gap to global offices, how to tell a real product engineering team apart from a disguised feature factory, and how to time your career move with an evidence-based checklist and Python/Node.js models instead of jumping on impulse or staying stagnant for years.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/interview-prep/learn?lessonSlug=pv-0-1-tim-viec">IT Interview Prep 0.1 (Job search, reading JDs and spotting scams)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3 (Reading Vietnamese offers)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4 (SLOs, error budgets and designing for failure)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability &amp; Monitoring 9.3 (SLOs and burn rate)</a>, and <a href="/courses/llm-apps/learn?lessonSlug=llm-6-2-uoc-luong-chi-phi">Building AI Apps with LLMs 6.2 (Estimating and capping LLM cost)</a>: how to read basic job postings, compare Vietnamese offers, define SLOs, and cap AI spend. Earlier in this course, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-5-khu-vuc">Lesson 1.5</a> covered official Shopee/Grab career portals, Singapore vs Vietnam offices, and regional OA formats, while <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Lesson 10.1</a> covered Step 1 at an outsourcing firm. This lesson does <strong>not</strong> repeat portals, OA drills, or Brag Docs — it focuses on <strong>why product experience matters, how to use Vietnamese product firms and Shopee/Grab as a multi-year springboard, and when to make the move</strong>.</p></div>

<h3>1. Why product-company experience is valued so highly by big tech</h3>
<p><strong>Everyday analogy:</strong> imagine two civil engineers. One builds an apartment block strictly from a client's blueprint, hands over the keys on opening day, and immediately moves to another city — never hearing whether the plumbing leaks during monsoon season. The other designs the building <em>and lives inside it for two years</em>, paying the utility bill, fixing pipes at 2 a.m., and remodeling the lobby when resident traffic doubles. Outsourcing delivery projects build real craftsmanship, but <strong>product engineering forces you to live with the consequences of your own code, architecture, and operational shortcuts</strong>.</p>

<p>When an Amazon Bar Raiser, a Google Hiring Committee, or a Microsoft engineering manager evaluates a mid-level candidate for Backend, DevOps/SRE, or AI Engineer roles, they look for four compounding signals that are much easier to accumulate inside a healthy product company:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 4 · Business &amp; Cost Trade-offs</span><span class="lz-v">You do not stop at "the feature passed QA." You measure whether a change improved latency, reduced failure rate, saved cloud or LLM cost, or moved a real user workflow — and you learn to say no to over-engineering when simpler code wins.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Long-Term Code Ownership</span><span class="lz-v">You maintain the same service across 12–24 months: zero-downtime PostgreSQL migrations, schema evolution, cleaning up technical debt you personally introduced six months earlier, and keeping test suites fast as the codebase grows.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Live Production Reliability</span><span class="lz-v">You share on-call rotation, watch real dashboards and alerts, mitigate live user impact first, and write blameless postmortems (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Lesson 5.5</a>) that add durable guardrails instead of one-off hotfixes.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · Ambiguity to Architecture</span><span class="lz-v">Work starts from an open-ended user or operational problem ("checkout timeouts spike during flash sales" or "AI responses cost too much"), not a pre-written 40-page specification dictating every column and button.</span></div>
</div>

<p>Notice that Step 1 (outsourcing) and Step 2 (product companies) are <strong>complementary stages, not enemies</strong>. Compare the concrete hiring signals each stage typically produces:</p>

<table>
<thead>
<tr><th>Signal Big Tech Checks</th><th>Step 1 · Outsourcing / Services (e.g., FPT Software)</th><th>Step 2A · Vietnamese Product Company</th><th>Step 2B · Regional Player (Shopee / Grab)</th></tr>
</thead>
<tbody>
<tr><td><strong>Problem starting point</strong></td><td>Mostly client specifications, change requests, and milestone contracts.</td><td>Internal product roadmap, user pain points, and cross-team PM/engineering debates.</td><td>Multi-country product and infrastructure scale with formal design docs (RFCs) and review boards.</td></tr>
<tr><td><strong>Lifecycle visibility</strong></td><td>Strong on build, QA gates, and scheduled handover; post-launch metrics often sit with the client.</td><td>Full loop: design → deploy → production monitoring → bug fixing → next iteration on the same system.</td><td>Full loop at regional traffic spikes, strict SLAs/SLOs, automated rollouts, and on-call incident response.</td></tr>
<tr><td><strong>Failure &amp; cost accountability</strong></td><td>Focus on SLA compliance and zero regressions against spec.</td><td>Direct pain when a bad deploy breaks users or cloud/API bills spike — drives durable operational habits.</td><td>Structured blameless postmortems, capacity planning, and cost-per-request optimization at large scale.</td></tr>
<tr><td><strong>Cross-border English &amp; global signal</strong></td><td>High if placed on English-speaking overseas accounts; lower on domestic/Japanese accounts unless practiced outside work.</td><td>Varies widely — many strong Vietnamese product teams still discuss architecture primarily in Vietnamese.</td><td>Built-in cross-office collaboration (Vietnam ↔ Singapore) in English plus immediate brand recognition by global recruiters.</td></tr>
</tbody>
</table>

<div class="note-ct">Minh, the sample candidate, already practices product-ownership thinking<strong></strong> at one-person scale through <code>notes.example</code> and <code>TaskHub</code>. Nobody handed you a client spec telling you to build a multi-provider LLM gateway with a 10-minute circuit breaker on <code>401/403</code> and 30-second health probes, or a two-tier daily spend cap (soft cap disabling background jobs, hard cap pausing all calls), or to discover from real measurements that a model cheaper on unit pricing actually costs multiples more inside an agent tool loop due to hidden wrapper tokens and <code>reasoning_tokens</code>. Nor did a client ask you to add a 60-second lease-expiration scanner that flags stalled <code>TaskHub</code> AI agents as <code>Blocked</code>. Those are classic <strong>product-engineer instincts</strong>: seeing live failures and real bills, then building systemic guardrails. Step 2 moves those exact instincts from one 6 GB VPS to multi-team production systems.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming every company with a "Product" label on its careers page gives real product-engineering experience.</strong> Many small product companies operate as disguised <em>feature factories</em>: management dictates urgent UI tweaks every week, nobody writes automated tests, deployments happen by SSHing into a server and running <code>git pull</code>, observability is nonexistent, and engineers are punished for mentioning technical debt. Moving from a disciplined enterprise team into a chaotic feature factory is a step <em>backward</em>. Section 4 gives you six concrete checks and five reverse-interview questions to filter them out before you sign.</p></div>

<h3>2. Two sub-steps of Step 2: Vietnamese product companies vs Shopee and Grab as your regional springboard</h3>
<p><strong>Everyday analogy:</strong> think of a pole vaulter's <strong>runway</strong>. You do not walk up to a 5-meter bar from a standstill and jump. A <strong>Vietnamese product company (Step 2A)</strong> is the first half of your runway where you pick up speed owning live user-facing services end to end — whether on Backend (Node.js/Java), DevOps/SRE, or applied AI features. <strong>Shopee and Grab (Step 2B)</strong> are the high-speed launch zone where regional scale, standardized hiring loops, and cross-border English prepare you to clear the global big-tech bar in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Lesson 10.3</a>.</p>

<p>Why do engineers who spend 1.5–2 years at Shopee or Grab frequently convert cleanly into Amazon/AWS, Google, Microsoft, Apple, NVIDIA, or Meta? Four structural reasons make regional players an unusually effective springboard:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Regional Scale &amp; Distributed Reality</div><div class="lz-nsub">You work on real multi-market workloads: bursty campaigns, asynchronous queues, strict latency targets, and database contention — bridging your coursework in <a href="/courses/system-design">System Design</a> and future deep dives you will study in <a href="/courses/distributed-systems">Distributed Systems</a> and <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Shared Engineering Language with Big Tech</div><div class="lz-nsub">Written RFCs / Design Docs, peer code reviews, SLO-driven alerting, blameless postmortems (aligned with <a href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">Google's SRE Book</a>), and performance reviews anchored on <em>scope and measurable impact</em> — the exact vocabulary big-tech interviewers probe.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cross-Office English (Vietnam ↔ Singapore)</div><div class="lz-nsub">Both Shopee (<code>careers.shopee.vn</code>, <code>careers.shopee.sg</code>) and Grab (<code>grab.careers</code>) publish engineering roles across Vietnam and Singapore. Collaborating across regional teams turns technical English from an exam subject into a daily muscle.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Recruiter Signal &amp; Relocation Optionality</div><div class="lz-nsub">Global sourcers recognize standardized regional engineering bars immediately, reducing resume-screen friction at Step 3. Regional players also open legitimate paths toward Singapore-based roles (subject to official Ministry of Manpower rules on <a href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">mom.gov.sg Employment Pass</a>, covered in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Lesson 9.5</a>).</div></div></div>
</div>

<p><strong>Official-source boundary:</strong> always verify current open roles (Backend, DevOps/SRE, Data/ML/AI Engineer), required stacks, and office locations directly on <code>careers.shopee.vn</code>, <code>careers.shopee.sg</code>, and <code>grab.careers</code> — not from forum rumors. Compensation bands, stock terms, and exact loop counts change by team and hiring season; community-reported sites like <code>levels.fyi</code> are <em>self-reported and unofficial</em>, useful only as rough context alongside <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Lesson 9.2</a>.</p>

<p>Should you jump straight from Step 1 (Outsourcing firm) to Step 2B (Shopee/Grab), or route through Step 2A (a strong Vietnamese product company) first? Do not guess by gut feeling — measure your five readiness axes and watch out for the <strong>weakest-link veto</strong>.</p>

<h4>The math of the weakest-link veto (intuition → hand calculation → NumPy)</h4>
<ul>
<li><strong>Everyday intuition:</strong> a water barrel made of five wooden staves only holds water up to the height of its <em>shortest stave</em>. Big-tech and regional hiring loops work the same way: a <code>9.0/10</code> coding score cannot rescue a <code>3.5/10</code> spoken-English or system-ownership score.</li>
<li><strong>Formula (5-axis Readiness Score + Floor Gate):</strong> let <code>C</code> = Coding &amp; fundamentals (<code>0.25</code>), <code>P</code> = Product &amp; live-ops depth (<code>0.25</code>), <code>D</code> = System / SRE / AI design (<code>0.20</code>), <code>E</code> = Working &amp; interview English (<code>0.15</code>), and <code>B</code> = Quantified story bank (<code>0.15</code>), where weights sum to <code>0.25 + 0.25 + 0.20 + 0.15 + 0.15 = 1.00</code>:
  <br><code>R = 0.25·C + 0.25·P + 0.20·D + 0.15·E + 0.15·B</code>, with minimum-stave gate <code>min_axis = min(C, P, D, E, B)</code>.
  <br>Synthetic instructional bars: <strong>Step 2A (VN Product)</strong> needs <code>R &gt;= 6.5</code> and <code>min_axis &gt;= 5.0</code>; <strong>Step 2B (Regional Shopee/Grab)</strong> needs <code>R &gt;= 7.5</code> and <code>min_axis &gt;= 6.5</code>.
</li>
<li><strong>Small hand-worked comparison:</strong>
  <ul>
    <li><em>Profile P1 (Lopsided coder: <code>C=9.0, P=7.0, D=7.0, E=3.5, B=7.0</code>):</em> <code>R = 0.25(9.0) + 0.25(7.0) + 0.20(7.0) + 0.15(3.5) + 0.15(7.0) = 2.25 + 1.75 + 1.40 + 0.525 + 1.05 = 6.975</code> (rounds to <code>6.97</code>/<code>6.98</code>). Even though <code>6.975 &gt; 6.5</code>, <code>min_axis = 3.5 &lt; 5.0</code> ⇒ <strong><code>BLOCKED_WEAKEST_LINK</code></strong> (bottleneck: English).</li>
    <li><em>Profile P2 (Balanced Step 2A target: <code>C=7.0, P=7.0, D=6.5, E=6.0, B=7.0</code>):</em> <code>R = 0.25(7.0) + 0.25(7.0) + 0.20(6.5) + 0.15(6.0) + 0.15(7.0) = 1.75 + 1.75 + 1.30 + 0.90 + 1.05 = 6.75</code> and <code>min_axis = 6.0 &gt;= 5.0</code> ⇒ <strong><code>READY</code> for Step 2A</strong>, while still <code>BLOCKED_WEAKEST_LINK</code> for Step 2B (since <code>6.0 &lt; 6.5</code>).</li>
  </ul>
</li>
</ul>

<h4>Run it step by step (Demo 1): Step 2A vs Step 2B Readiness Scorer (Python + NumPy)</h4>
<p>Run <code>.venv/bin/python chay/pvbt-10-2-san-pham/01-product-readiness-scorer.py</code> (or your local Python 3.11+ venv with <code>numpy</code>). It checks the hand math with 6 unit tests, compares four synthetic profiles across Step 2A and Step 2B, draws a text bar chart, and evaluates 100,000 synthetic profiles:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-10-2-san-pham/01-product-readiness-scorer.py</span>
<span class="tok-comment"># Scores candidate readiness for Step 2A (Vietnamese product company) and</span>
<span class="tok-comment"># Step 2B (regional product company like Shopee/Grab) using a 5-axis rubric</span>
<span class="tok-comment"># with a weakest-link floor gate. All candidate rows are SYNTHETIC examples.</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)

<span class="tok-comment"># Axes order: [Coding, Product/Ops Depth, System Design/Domain, English, Story Bank]</span>
WEIGHTS = np.array([0.25, 0.25, 0.20, 0.15, 0.15], dtype=float)
AXIS_NAMES = ["Coding", "Product/Ops", "Design", "English", "Stories"]


def evaluate_readiness(
    scores: np.ndarray,
    weights: np.ndarray = WEIGHTS,
    target_tier: str = "step2b",
) -&gt; tuple[np.ndarray, np.ndarray, list[str]]:
    """Compute weighted readiness (0..10), minimum axis, and status verdict.
    Step 2A (VN Product): weighted &gt;= 6.5 and min_axis &gt;= 5.0
    Step 2B (Regional Shopee/Grab): weighted &gt;= 7.5 and min_axis &gt;= 6.5
    """
    if scores.ndim != 2 or scores.shape[1] != 5:
        raise ValueError("scores must have shape (n, 5)")
    if not np.isclose(weights.sum(), 1.0):
        raise ValueError("weights must sum to 1.0")

    weighted = scores @ weights
    mins = scores.min(axis=1)

    if target_tier == "step2a":
        bar, floor = 6.5, 5.0
    elif target_tier == "step2b":
        bar, floor = 7.5, 6.5
    else:
        raise ValueError("target_tier must be 'step2a' or 'step2b'")

    verdicts: list[str] = []
    for w, m in zip(weighted, mins):
        if m &lt; floor:
            verdicts.append("BLOCKED_WEAKEST_LINK")
        elif w &gt;= bar:
            verdicts.append("READY")
        else:
            verdicts.append("BUILD_GAP")
    return weighted, mins, verdicts


def run_unit_tests() -&gt; None:
    lopsided = np.array([[9.0, 7.0, 7.0, 3.5, 7.0]])
    w1, m1, v1 = evaluate_readiness(lopsided, target_tier="step2a")
    assert np.isclose(w1[0], 6.975) and np.isclose(m1[0], 3.5) and v1[0] == "BLOCKED_WEAKEST_LINK"

    balanced_2a = np.array([[7.0, 7.0, 6.5, 6.0, 7.0]])
    w2, _, v2 = evaluate_readiness(balanced_2a, target_tier="step2a")
    assert np.isclose(w2[0], 6.75) and v2[0] == "READY"

    _, _, v2b = evaluate_readiness(balanced_2a, target_tier="step2b")
    assert v2b[0] == "BLOCKED_WEAKEST_LINK"

    ready_2b = np.array([[8.0, 8.0, 7.5, 7.5, 8.0]])
    w4, m4, v4 = evaluate_readiness(ready_2b, target_tier="step2b")
    assert np.isclose(w4[0], 7.825) and np.isclose(m4[0], 7.5) and v4[0] == "READY"

    gap_2b = np.array([[7.0, 7.0, 7.0, 6.5, 7.0]])
    w5, _, v5 = evaluate_readiness(gap_2b, target_tier="step2b")
    assert np.isclose(w5[0], 6.925) and v5[0] == "BUILD_GAP"

    perfect = np.array([[10.0, 10.0, 10.0, 10.0, 10.0]])
    w6, m6, v6 = evaluate_readiness(perfect, target_tier="step2b")
    assert np.isclose(w6[0], 10.0) and np.isclose(m6[0], 10.0) and v6[0] == "READY"
    print("Unit tests: OK 6/6")


def main() -&gt; None:
    run_unit_tests()

    profiles = [
        ("P1: Lopsided Coder (EN=3.5)", [9.0, 7.0, 7.0, 3.5, 7.0]),
        ("P2: Balanced Step 2A Target", [7.0, 7.0, 6.5, 6.0, 7.0]),
        ("P3: Step 2B Near-Ready     ", [7.5, 7.0, 7.0, 6.5, 7.5]),
        ("P4: Balanced Step 2B Ready ", [8.0, 8.0, 7.5, 7.5, 8.0]),
    ]
    mat = np.array([row for _, row in profiles], dtype=float)
    w2a, m2a, v2a = evaluate_readiness(mat, target_tier="step2a")
    w2b, m2b, v2b = evaluate_readiness(mat, target_tier="step2b")

    print("&#92;n=== SYNTHETIC STEP-2 READINESS COMPARISON (WEIGHTS=[0.25,0.25,0.20,0.15,0.15]) ===")
    print("Profile                     | Score | MinAx | Bottleneck  | Step 2A (VN)         | Step 2B (Regional)")
    print("----------------------------+-------+-------+-------------+----------------------+---------------------")
    for idx, (name, row) in enumerate(profiles):
        bottleneck = AXIS_NAMES[int(np.argmin(row))]
        print(
            f"{name} | {w2a[idx]:5.2f} | {m2a[idx]:5.2f} | {bottleneck:11s} | "
            f"{v2a[idx]:20s} | {v2b[idx]}"
        )

    print("&#92;n=== WEIGHTED SCORE BAR CHART (max 10.0) ===")
    for idx, (name, _) in enumerate(profiles):
        bar = "#" * int(round(w2b[idx] * 2.5))
        print(f"{name} | {w2b[idx]:5.2f} | {bar}")

    rng = np.random.default_rng(42)
    large = rng.uniform(3.0, 10.0, size=(100_000, 5))
    t0 = time.perf_counter()
    w_big, m_big, _ = evaluate_readiness(large, target_tier="step2b")
    ready_pct = float(np.mean((w_big &gt;= 7.5) &amp; (m_big &gt;= 6.5)) * 100.0)
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    print(
        f"&#92;nBenchmark: evaluated N=100000 synthetic profiles -&gt; step2b_ready={ready_pct:.2f}% "
        f"in {elapsed_ms:.2f} ms (macOS arm64, Python 3.14, single run)"
    )


if __name__ == "__main__":
    main()</code></pre>

<div class="out">Unit tests: OK 6/6

=== SYNTHETIC STEP-2 READINESS COMPARISON (WEIGHTS=[0.25,0.25,0.20,0.15,0.15]) ===
Profile                     | Score | MinAx | Bottleneck  | Step 2A (VN)         | Step 2B (Regional)
----------------------------+-------+-------+-------------+----------------------+---------------------
P1: Lopsided Coder (EN=3.5) |  6.97 |  3.50 | English     | BLOCKED_WEAKEST_LINK | BLOCKED_WEAKEST_LINK
P2: Balanced Step 2A Target |  6.75 |  6.00 | English     | READY                | BLOCKED_WEAKEST_LINK
P3: Step 2B Near-Ready      |  7.12 |  6.50 | English     | READY                | BUILD_GAP
P4: Balanced Step 2B Ready  |  7.83 |  7.50 | Design      | READY                | READY

=== WEIGHTED SCORE BAR CHART (max 10.0) ===
P1: Lopsided Coder (EN=3.5) |  6.97 | #################
P2: Balanced Step 2A Target |  6.75 | #################
P3: Step 2B Near-Ready      |  7.12 | ##################
P4: Balanced Step 2B Ready  |  7.83 | ####################

Benchmark: evaluated N=100000 synthetic profiles -&gt; step2b_ready=2.93% in 8.88 ms (macOS arm64, Python 3.14, single run)</div>

<p><em>(Measured on the authoring machine: macOS arm64, Python 3.14.6, NumPy 2.5.2, single run — timings on your machine will differ. The thresholds <code>6.5/5.0</code> and <code>7.5/6.5</code> are synthetic planning benchmarks, not official company cutoffs.)</em></p>

<p>If you want to visualize your quarterly progress on your own machine with <code>pandas</code> and <code>matplotlib</code> (this snippet is not executed here because the authoring environment does not install <code>pandas</code> or <code>matplotlib</code>; on your machine run <code>uv add pandas matplotlib</code> or <code>pip install pandas matplotlib</code> and run it — it applies the exact same weighted formula and Step 2B thresholds from Demo 1 NumPy to a 4-quarter progression dataset <code>Q1..Q4</code>):</p>

<pre><code class="language-python"><span class="tok-comment"># Run on your own machine after: uv add pandas matplotlib</span>
import pandas as pd
import matplotlib.pyplot as plt

df = pd.DataFrame({
    "Quarter": ["Q1 (OJT)", "Q2 (Fresher)", "Q3 (Step 2A prep)", "Q4 (Step 2B prep)"],
    "Coding": [5.5, 6.5, 7.5, 8.0],
    "ProductOps": [5.0, 6.5, 7.5, 8.0],
    "Design": [4.5, 5.5, 6.5, 7.5],
    "English": [4.5, 5.5, 6.5, 7.5],
    "Stories": [5.0, 6.5, 7.5, 8.0],
})
weights = {"Coding": 0.25, "ProductOps": 0.25, "Design": 0.20, "English": 0.15, "Stories": 0.15}
df["Weighted"] = sum(df[col] * w for col, w in weights.items())
df["MinAxis"] = df[list(weights.keys())].min(axis=1)

ax = df.plot(x="Quarter", y=["Weighted", "MinAxis"], marker="o", ylim=(0, 10), title="Step-2 Readiness Tracker")
ax.axhline(7.5, linestyle="--", label="Step 2B Weighted Bar")
ax.axhline(6.5, linestyle=":", label="Step 2B Floor Gate")
plt.legend()
plt.tight_layout()
plt.savefig("step2-readiness-trend.png", dpi=150)</code></pre>

<h3>3. When to switch jobs: 4 green lights, 4 red flags, and two decision models</h3>
<p><strong>Everyday analogy:</strong> timing a career switch is like <strong>harvesting fruit from an orchard</strong>. Pick too early (jumping every 5–6 months before finishing one full production cycle) and the fruit is sour — recruiters see shallow tenure and unfinished stories. Wait too long (staying 4 years doing identical maintenance tickets out of comfort) and the fruit rots on the branch — your learning curve flattens while the market moves ahead.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Never quit on emotion</span><span class="lz-d">Wait out one bad sprint or frustrating meeting before making any career call.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Audit learning curve</span><span class="lz-d">Ask in 1:1 for harder scope first; confirm whether growth truly plateaued across two quarters.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Check near milestones</span><span class="lz-d">Check if OJT conversion, a major launch metric, or an equity vest (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Lesson 9.2</a>) is &lt;= 2 months away.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Prep discreetly (8–12 wks)</span><span class="lz-d">Sharpen timed coding on <code>/codelab</code>, system/SRE/AI design, and English on your own time and device.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Sign first, resign cleanly</span><span class="lz-d">Only give formal notice after a signed written offer and hand over cleanly (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Lesson 9.4</a>).</span></div>
</div>

<p>Use this concrete green-light vs red-flag table to separate strategic career moves from impulsive escapes:</p>

<table>
<thead>
<tr><th>Green Light — Good Window to Prepare &amp; Move</th><th>Red Flag — Hold Off or Fix Before Applying</th></tr>
</thead>
<tbody>
<tr><td><strong>Completed ≥ 1 full end-to-end cycle:</strong> you designed or changed a real system, shipped it, saw live incidents/feedback, and improved it (typically ~12–24 months at a rung — not a rigid rule, just enough time for real depth).</td><td><strong>Serial short stints (job hopping):</strong> two or more jobs under 6–8 months in the last three years raises immediate flags about onboarding ROI and ownership durability.</td></tr>
<tr><td><strong>Confirmed 2-quarter learning plateau:</strong> you proactively asked your lead for deeper architecture, reliability, or English-facing scope, and the organization genuinely cannot offer it.</td><td><strong>Single-week frustration:</strong> wanting to quit because of one tense code review or a temporary release crunch, while your overall skills are still growing fast.</td></tr>
<tr><td><strong>4–6 quantified, NDA-safe stories ready:</strong> your Friday Brag Doc (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Lesson 10.1</a>) already gives you crisp, verifiable examples for behavioral and design deep dives.</td><td><strong>Zero prep before applying:</strong> firing off resumes to Shopee, Grab, and top Vietnamese product teams before running timed coding mocks burns your cooldown window (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Lesson 10.3</a>).</td></tr>
<tr><td><strong>No major milestone &lt;= 2 months away:</strong> you are not forfeiting an imminent full-time conversion, a major launch result you spent 6 months building, or an upcoming vest cliff.</td><td><strong>Walking away right before payoff:</strong> leaving 4 weeks before a major release goes live means you lose the before/after production numbers for your CV.</td></tr>
</tbody>
</table>

<h4>Run it step by step (Demo 2): Career Move Timing Evaluator (Node.js)</h4>
<p>Run <code>node chay/pvbt-10-2-san-pham/02-move-timing-evaluator.mjs</code> on your machine to audit any candidate scenario against the four guardrails (job-hopping signal, full-cycle completion, near-term milestone, and interview preparation readiness):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-10-2-san-pham/02-move-timing-evaluator.mjs</span>
<span class="tok-comment">// Evaluates whether now is a good time to switch from Step 1 to Step 2A/2B</span>
<span class="tok-comment">// based on tenure, learning curve, shipped end-to-end cycles, story evidence,</span>
<span class="tok-comment">// interview readiness, and upcoming milestones. All scenarios are SYNTHETIC.</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

export function evaluateMoveTiming(input) {
  const warnings = [];
  const reasons = [];

  const {
    tenureMonths,
    recentJobsIn36Months,
    stagnantQuarters,
    endToEndCycles,
    quantifiedStories,
    prepWeeksCompleted,
    monthsToMajorMilestone
  } = input;

  if (tenureMonths &lt; 10 &amp;&amp; recentJobsIn36Months &gt;= 2) {
    warnings.push('JOB_HOPPING_SIGNAL: &lt;10 months in current role with 2+ jobs in 36 months.');
  }
  if (endToEndCycles &lt; 1) {
    warnings.push('NO_FULL_CYCLE: Finish at least one design -&gt; ship -&gt; operate -&gt; improve cycle first.');
  }
  if (monthsToMajorMilestone &gt; 0 &amp;&amp; monthsToMajorMilestone &lt;= 2) {
    warnings.push('NEAR_MILESTONE: Major milestone is &lt;= 2 months away; weigh waiting to capture it.');
  }
  if (quantifiedStories &lt; 4) {
    warnings.push('THIN_STORY_BANK: Need &gt;= 4 quantified NDA-safe stories before entering loops.');
  }
  if (prepWeeksCompleted &lt; 8) {
    warnings.push('UNDER_PREPARED: Complete &gt;= 8 weeks of timed coding/design/English prep first.');
  }

  const plateauConfirmed = stagnantQuarters &gt;= 2;

  if (tenureMonths &lt; 10 || endToEndCycles &lt; 1) {
    reasons.push('Current tenure or shipped cycle is too short to show deep ownership.');
    return { decision: 'STAY_AND_BUILD', warnings, reasons };
  }
  if (!plateauConfirmed &amp;&amp; tenureMonths &lt; 18) {
    reasons.push('Learning curve is still active; keep compounding skills before moving.');
    return { decision: 'STAY_AND_BUILD', warnings, reasons };
  }
  if (monthsToMajorMilestone &gt; 0 &amp;&amp; monthsToMajorMilestone &lt;= 2) {
    reasons.push('Move window is open, but waiting &lt;= 2 months secures a concrete milestone.');
    return { decision: 'WAIT_FOR_MILESTONE', warnings, reasons };
  }
  if (quantifiedStories &lt; 4 || prepWeeksCompleted &lt; 8) {
    reasons.push(
      plateauConfirmed
        ? 'Learning has plateaued — start discreet 8-12 week interview prep while still employed.'
        : 'Reached &gt;= 18m with full cycles (no 2-quarter plateau yet) — start discreet prep if targeting a step-up rung.'
    );
    return { decision: 'START_DISCREET_PREP', warnings, reasons };
  }
  if (plateauConfirmed) {
    reasons.push('Completed full cycles, plateau confirmed, story bank and prep meet readiness bar.');
  } else {
    reasons.push('Reached &gt;= 18m with full cycles (no 2-quarter plateau yet) — optional step-up; story bank and prep meet readiness bar.');
  }
  return { decision: 'READY_TO_INTERVIEW', warnings, reasons };
}

function runUnitTests() {
  const r1 = evaluateMoveTiming({
    tenureMonths: 5, recentJobsIn36Months: 2, stagnantQuarters: 0,
    endToEndCycles: 0, quantifiedStories: 2, prepWeeksCompleted: 2, monthsToMajorMilestone: 0
  });
  assert.equal(r1.decision, 'STAY_AND_BUILD');
  assert.ok(r1.warnings.some((w) =&gt; w.startsWith('JOB_HOPPING_SIGNAL')));

  const r2 = evaluateMoveTiming({
    tenureMonths: 12, recentJobsIn36Months: 1, stagnantQuarters: 0,
    endToEndCycles: 1, quantifiedStories: 5, prepWeeksCompleted: 10, monthsToMajorMilestone: 0
  });
  assert.equal(r2.decision, 'STAY_AND_BUILD');

  const r3 = evaluateMoveTiming({
    tenureMonths: 16, recentJobsIn36Months: 1, stagnantQuarters: 2,
    endToEndCycles: 2, quantifiedStories: 6, prepWeeksCompleted: 10, monthsToMajorMilestone: 1
  });
  assert.equal(r3.decision, 'WAIT_FOR_MILESTONE');

  const r4 = evaluateMoveTiming({
    tenureMonths: 18, recentJobsIn36Months: 1, stagnantQuarters: 2,
    endToEndCycles: 2, quantifiedStories: 3, prepWeeksCompleted: 4, monthsToMajorMilestone: 0
  });
  assert.equal(r4.decision, 'START_DISCREET_PREP');

  const r5 = evaluateMoveTiming({
    tenureMonths: 18, recentJobsIn36Months: 1, stagnantQuarters: 2,
    endToEndCycles: 2, quantifiedStories: 6, prepWeeksCompleted: 12, monthsToMajorMilestone: 0
  });
  assert.equal(r5.decision, 'READY_TO_INTERVIEW');
  assert.equal(r5.warnings.length, 0);
  assert.ok(r5.reasons[0].includes('plateau confirmed'));

  const r6 = evaluateMoveTiming({
    tenureMonths: 10, recentJobsIn36Months: 1, stagnantQuarters: 2,
    endToEndCycles: 1, quantifiedStories: 4, prepWeeksCompleted: 8, monthsToMajorMilestone: 3
  });
  assert.equal(r6.decision, 'READY_TO_INTERVIEW');

  const r7 = evaluateMoveTiming({
    tenureMonths: 24, recentJobsIn36Months: 1, stagnantQuarters: 1,
    endToEndCycles: 3, quantifiedStories: 7, prepWeeksCompleted: 10, monthsToMajorMilestone: 0
  });
  assert.equal(r7.decision, 'READY_TO_INTERVIEW');
  assert.ok(r7.reasons[0].includes('no 2-quarter plateau yet'));
  assert.ok(!r7.reasons[0].includes('plateau confirmed'));
  console.log('Unit tests: OK 7/7');
}

function main() {
  runUnitTests();
  const cases = [
    { label: 'Case A: Impulsive jump at 5m', input: { tenureMonths: 5, recentJobsIn36Months: 2, stagnantQuarters: 0, endToEndCycles: 0, quantifiedStories: 2, prepWeeksCompleted: 2, monthsToMajorMilestone: 0 } },
    { label: 'Case B: 16m + milestone in 1m', input: { tenureMonths: 16, recentJobsIn36Months: 1, stagnantQuarters: 2, endToEndCycles: 2, quantifiedStories: 6, prepWeeksCompleted: 10, monthsToMajorMilestone: 1 } },
    { label: 'Case C: 18m plateau, no prep', input: { tenureMonths: 18, recentJobsIn36Months: 1, stagnantQuarters: 2, endToEndCycles: 2, quantifiedStories: 3, prepWeeksCompleted: 3, monthsToMajorMilestone: 0 } },
    { label: 'Case D: 18m ready for Step 2', input: { tenureMonths: 18, recentJobsIn36Months: 1, stagnantQuarters: 2, endToEndCycles: 2, quantifiedStories: 6, prepWeeksCompleted: 12, monthsToMajorMilestone: 0 } }
  ];

  console.log('&#92;n=== SYNTHETIC CAREER MOVE TIMING AUDIT ===');
  for (const c of cases) {
    const res = evaluateMoveTiming(c.input);
    console.log(&#96;&#36;{c.label.padEnd(30)} -&gt; &#36;{res.decision} (warnings: &#36;{res.warnings.length})&#96;);
    console.log(&#96;  Reason: &#36;{res.reasons[0]}&#96;);
    for (const w of res.warnings) {
      console.log(&#96;  ! &#36;{w}&#96;);
    }
  }

  const N = 20000;
  const t0 = performance.now();
  let readyCount = 0;
  for (let i = 0; i &lt; N; i++) {
    const out = evaluateMoveTiming(cases[i % cases.length].input);
    if (out.decision === 'READY_TO_INTERVIEW') readyCount++;
  }
  const elapsedMs = (performance.now() - t0).toFixed(2);
  console.log(&#96;&#92;nBenchmark: evaluated N=&#36;{N} timing profiles (ready=&#36;{readyCount}) in &#36;{elapsedMs} ms (macOS arm64, Node &#36;{process.version}, single run)&#96;);
}

main();</code></pre>

<div class="out">Unit tests: OK 7/7

=== SYNTHETIC CAREER MOVE TIMING AUDIT ===
Case A: Impulsive jump at 5m   -&gt; STAY_AND_BUILD (warnings: 4)
  Reason: Current tenure or shipped cycle is too short to show deep ownership.
  ! JOB_HOPPING_SIGNAL: &lt;10 months in current role with 2+ jobs in 36 months.
  ! NO_FULL_CYCLE: Finish at least one design -&gt; ship -&gt; operate -&gt; improve cycle first.
  ! THIN_STORY_BANK: Need &gt;= 4 quantified NDA-safe stories before entering loops.
  ! UNDER_PREPARED: Complete &gt;= 8 weeks of timed coding/design/English prep first.
Case B: 16m + milestone in 1m  -&gt; WAIT_FOR_MILESTONE (warnings: 1)
  Reason: Move window is open, but waiting &lt;= 2 months secures a concrete milestone.
  ! NEAR_MILESTONE: Major milestone is &lt;= 2 months away; weigh waiting to capture it.
Case C: 18m plateau, no prep   -&gt; START_DISCREET_PREP (warnings: 2)
  Reason: Learning has plateaued — start discreet 8-12 week interview prep while still employed.
  ! THIN_STORY_BANK: Need &gt;= 4 quantified NDA-safe stories before entering loops.
  ! UNDER_PREPARED: Complete &gt;= 8 weeks of timed coding/design/English prep first.
Case D: 18m ready for Step 2   -&gt; READY_TO_INTERVIEW (warnings: 0)
  Reason: Completed full cycles, plateau confirmed, story bank and prep meet readiness bar.

Benchmark: evaluated N=20000 timing profiles (ready=5000) in 2.25 ms (macOS arm64, Node v26.8.1, single run)</div>

<p><em>(Measured on the authoring machine: macOS arm64, Node v26.8.1, single run — timings on your machine will differ.)</em></p>

<h4>Why timing compounds across 4 years (hand math + Demo 3 in Python/NumPy)</h4>
<p>To make the cost of switching <em>too often</em> vs <em>never switching</em> visible, look at a simple synthetic 48-month model (explicitly <strong>instructional assumptions, not empirical HR data</strong>). Every new job has roughly <code>3</code> onboarding months where you learn codebases and deployment pipelines (modeled at <code>0.35</code> depth-building efficiency), followed by active ownership months at <code>1.00</code> efficiency until month <code>15</code>, after which staying in an unchanging role gradually decays toward <code>0.25</code>. Meanwhile, moving up a rung increases the complexity multiplier of problems you touch (<code>1.00</code> at Step 1 → <code>1.35</code> at Step 2A VN Product → <code>1.70</code> at Step 2B Regional).</p>
<ul>
<li><strong>Hand calculation for one 15-month Step-1 stint (multiplier = <code>1.00</code>):</strong> <code>3 × 0.35 + 12 × 1.00 = 1.05 + 12.00 = 13.05</code> depth units, with <code>12</code> active ownership months and <code>1</code> full annual cycle.</li>
<li><strong>Hand calculation for one 6-month job-hop stint (multiplier = <code>1.00</code>):</strong> <code>3 × 0.35 + 3 × 1.00 = 1.05 + 3.00 = 4.05</code> depth units, <code>0</code> full annual cycles — half your stint was spent onboarding.</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-10-2-san-pham/03-career-growth-compounding.py</span>
<span class="tok-comment"># Synthetic 48-month simulation comparing three career move timing strategies.</span>
<span class="tok-comment"># NOTE: Purely synthetic instructional model — NOT empirical HR or salary statistics.</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)


def simulate_stint(
    months: int,
    env_multiplier: float,
    onboarding_months: int = 3,
    plateau_after_month: int = 15,
) -&gt; tuple[float, int]:
    """Compute cumulative synthetic depth units and deep-ownership months in one stint."""
    if months &lt;= 0:
        return 0.0, 0
    m_idx = np.arange(1, months + 1, dtype=float)
    eff = np.where(m_idx &lt;= onboarding_months, 0.35, 1.00)
    over = np.maximum(0.0, m_idx - plateau_after_month)
    decayed = np.maximum(0.25, 1.00 - 0.05 * over)
    eff = np.where(m_idx &gt; plateau_after_month, decayed, eff)
    depth = float(np.sum(eff * env_multiplier))
    ownership_months = int(np.sum(m_idx &gt; onboarding_months))
    return depth, ownership_months


def simulate_path(stints: list[tuple[int, float]]) -&gt; dict:
    total_depth = 0.0
    total_own = 0
    total_months = 0
    full_cycles = 0
    for months, mult in stints:
        d, own = simulate_stint(months, mult)
        total_depth += d
        total_own += own
        total_months += months
        if months &gt;= 12:
            full_cycles += months // 12
    return {
        "months": total_months,
        "depth": round(total_depth, 2),
        "ownership_months": total_own,
        "full_cycles": full_cycles,
        "job_switches": max(0, len(stints) - 1),
    }


def run_unit_tests() -&gt; None:
    d1, own1 = simulate_stint(15, 1.0)
    assert np.isclose(d1, 13.05) and own1 == 12
    d2, own2 = simulate_stint(6, 1.0)
    assert np.isclose(d2, 4.05) and own2 == 3
    d3, own3 = simulate_stint(15, 1.35)
    assert np.isclose(d3, 17.6175) and own3 == 12
    d0, own0 = simulate_stint(0, 1.0)
    assert d0 == 0.0 and own0 == 0
    d16, own16 = simulate_stint(16, 1.0)
    assert np.isclose(d16, 14.00) and own16 == 13
    path_c = simulate_path([(15, 1.0), (15, 1.35), (18, 1.70)])
    assert path_c["months"] == 48 and path_c["full_cycles"] == 3 and path_c["job_switches"] == 2
    print("Unit tests: OK 6/6")


def main() -&gt; None:
    run_unit_tests()
    d_15, own_15 = simulate_stint(15, 1.0)
    print("&#92;n=== HAND-WORKED CHECK (One 15-month stint, env_multiplier=1.00) ===")
    print(f"3m onboarding (3 x 0.35 = 1.05) + 12m ownership (12 x 1.00 = 12.00) -&gt; depth={d_15:.2f}, own_m={own_15}")

    plans = [
        ("Plan A: Hop every 6m (8 jobs) ", [(6, 1.0)] * 8),
        ("Plan B: Stay flat 48m (1 job) ", [(48, 1.0)]),
        ("Plan C: Step1-&gt;2A-&gt;2B (3 jobs)", [(15, 1.0), (15, 1.35), (18, 1.70)]),
    ]
    print("&#92;n=== SYNTHETIC 48-MONTH DEPTH COMPARISON (NOT EMPIRICAL DATA) ===")
    print("Strategy                       | Depth | Own Mo | Cycles | Switches | Depth Bar")
    print("-------------------------------+-------+--------+--------+----------+------------------------")
    for label, stints in plans:
        r = simulate_path(stints)
        bar = "#" * int(round(r["depth"] * 0.4))
        print(
            f"{label} | {r['depth']:5.2f} | {r['ownership_months']:4d}m  | "
            f"{r['full_cycles']:6d} | {r['job_switches']:8d} | {bar}"
        )
    print("-------------------------------+-------+--------+--------+----------+------------------------")

    t0 = time.perf_counter()
    for _ in range(1000):
        simulate_path([(15, 1.0), (15, 1.35), (18, 1.70)])
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    print(f"Runtime: 1000 synthetic 48-month simulations in {elapsed_ms:.2f} ms (macOS arm64, Python 3.14, single run)")


if __name__ == "__main__":
    main()</code></pre>

<div class="out">Unit tests: OK 6/6

=== HAND-WORKED CHECK (One 15-month stint, env_multiplier=1.00) ===
3m onboarding (3 x 0.35 = 1.05) + 12m ownership (12 x 1.00 = 12.00) -&gt; depth=13.05, own_m=12

=== SYNTHETIC 48-MONTH DEPTH COMPARISON (NOT EMPIRICAL DATA) ===
Strategy                       | Depth | Own Mo | Cycles | Switches | Depth Bar
-------------------------------+-------+--------+--------+----------+------------------------
Plan A: Hop every 6m (8 jobs)  | 32.40 |   24m  |      0 |        7 | #############
Plan B: Stay flat 48m (1 job)  | 26.55 |   45m  |      4 |        0 | ###########
Plan C: Step1-&gt;2A-&gt;2B (3 jobs) | 57.44 |   39m  |      3 |        2 | #######################
-------------------------------+-------+--------+--------+----------+------------------------
Runtime: 1000 synthetic 48-month simulations in 26.54 ms (macOS arm64, Python 3.14, single run)</div>

<p><em>(Measured on the authoring machine: macOS arm64, Python 3.14.6, NumPy 2.5.2, single run — timings on your machine will differ.)</em> Read the output: Plan A switches 7 times and finishes <strong>0 full annual cycles</strong>; Plan B stays comfortable for 4 years and ends with the lowest depth (<code>26.55</code>); Plan C switches only <strong>twice</strong> across four years, completes <strong>3 full ownership cycles</strong>, and reaches <code>57.44</code> depth units — ready for Step 3 global big tech.</p>

<h3>4. Vetting a Vietnamese product company before you join: real product team vs feature factory</h3>
<p>Before accepting a Step 2A offer in Vietnam — whether for <strong>Backend (Node.js/Java)</strong>, <strong>DevOps/SRE</strong>, or <strong>Applied AI Engineer</strong> — verify six operational health markers during your research and reverse-interview Q&amp;A:</p>
<ul>
<li><strong>Automated CI/CD &amp; staging isolation:</strong> do they separate dev, staging, and production cleanly (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploy VPS 14.1</a>), or do engineers SSH into one box and restart processes manually?</li>
<li><strong>Observability &amp; incident culture:</strong> can the team answer how they detect a <code>502</code> or latency regression before users complain, and do they write blameless postmortems?</li>
<li><strong>Real engineering voice in product trade-offs:</strong> are engineers invited into problem discovery with PMs, or only handed fixed pixel tickets on Monday morning?</li>
<li><strong>Code review &amp; testing discipline:</strong> do PRs require automated tests and peer review, or does "move fast" mean pushing untested code directly to <code>main</code>?</li>
<li><strong>Clear track depth for your goal:</strong> if you are targeting AI Engineer, ask whether AI features have real evaluation datasets, cost caps, and fallback gateways (like Minh built on <code>notes.example</code> and studied in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-6-3-llm-app-design">Lesson 6.3</a>), or whether "AI" is only a marketing wrapper around one unmonitored API call.</li>
<li><strong>Senior mentors you can learn from:</strong> is there at least one Staff/Senior engineer whose design docs, debugging style (<a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Debugging Methodically 1.1</a>), or incident leadership you genuinely want to learn from?</li>
</ul>

<p>Use these five polite, high-signal reverse-interview questions at the end of a hiring-manager round:</p>

<pre><code class="language-text">=== FIVE REVERSE-INTERVIEW QUESTIONS TO SPOT A REAL PRODUCT TEAM ===

1. Deployment &amp; Rollback:
   "Could you walk me through what happens from the moment a PR is merged
    until it reaches production — and how the team rolls back if a release breaks?"

2. Production Ownership &amp; Postmortems:
   "Think of a recent production incident the team handled. How did you detect it,
    and what permanent guardrail changed afterward?"

3. Engineering Input on Trade-offs:
   "When a product deadline clashes with reliability or technical debt,
    how do engineering and product decide what ships first?"

4. Measuring Impact (Backend / DevOps / AI):
   "How does the team measure whether a newly shipped feature — or an AI/LLM
    workflow — actually succeeded in production (latency, error rate, cost, evals)?"

5. Growth &amp; Scope over 12–18 Months:
   "What does strong performance look like at the 6-month and 12-month mark
    for this role, and what kind of system ownership could I grow into?"</code></pre>

<h3>5. What if… and the adversary / ethics angle when switching jobs</h3>
<p>Career ladders rarely run in a straight line. Here is how to handle three common forks at Step 2:</p>
<ul>
<li><strong>What if I fail my first Shopee or Grab loop after 12 months at an outsourcing firm?</strong> Do not panic or assume regional/big tech is closed to you. Check which axis caused the rejection using your own post-interview notes, take a strong Step 2A Vietnamese product role to deepen live ownership and metrics for 12–18 months, keep practicing timed coding and English (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">Lesson 8.3</a>), and re-apply cleanly once the cooldown window passes (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Lesson 10.3</a>).</li>
<li><strong>What if my current employer gives me a counter-offer (higher salary) the day I resign for a product company?</strong> Separate money from learning trajectory. If you were leaving <em>only</em> over pay and your current team still offers steep architectural growth, you can evaluate the offer calmly. If you were leaving because you hit a learning ceiling (no product ownership, no scale, no English exposure), a short-term raise does not fix the ceiling — and you risk losing another year of compounding.</li>
<li><strong>What if I start in DevOps/Backend at Step 1 but want to pivot toward AI Engineer at Step 2?</strong> Do not throw away your engineering foundation to restart from zero. Target product teams building <strong>applied AI systems in production</strong> (AI backend, LLM gateways, evaluation pipelines, MLOps — which you will deepen in <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>). Real Node.js/TypeScript, Docker, observability, and LLM cost-control experience from <code>notes.example</code> and <code>TaskHub</code> is exactly what many pure-notebook applicants lack.</li>
</ul>

<h4>Adversary &amp; ethics angle: recruitment scams, supply-chain traps, and IP theft during transitions</h4>
<p>Job transitions are high-trust moments — and adversaries plus careless shortcuts can derail a career quickly:</p>
<ul>
<li><strong>Why product companies take production hygiene seriously (GitLab.com, 31/01/2017):</strong> as documented in GitLab's official postmortem (<code>about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/</code>), an accidental database deletion during high load compounded by unverified backup paths caused a major outage — and GitLab won lasting engineering respect by publishing every root cause openly and hardening backup verification. Real product teams hire engineers who respect strict production access controls, backup verification, and transparency.</li>
<li><strong>Fake recruiters and malicious "take-home test" repos:</strong> scammers routinely impersonate regional players like Shopee or Grab via free webmail accounts or messaging apps, sending a zip archive or npm/Python repo with a hidden post-install script that steals SSH keys, browser cookies, or cloud tokens. Recall the real <strong>Ultralytics PyPI supply-chain incident (12/2024)</strong> reported on <code>blog.pypi.org</code> (11/12/2024), where compromised CI workflows shipped malicious packages (<code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code>). <strong>Defense:</strong> verify recruiter emails match official company domains and apply through official portals (<code>careers.shopee.vn</code>, <code>careers.shopee.sg</code>, <code>grab.careers</code>); never run an unknown candidate repo directly on your host OS with active SSH/cloud credentials — inspect <code>package.json</code>/scripts first and run inside an isolated container or VM.</li>
<li><strong>Never exfiltrate code, configs, or architecture docs when leaving your old company:</strong> copying Terraform modules, internal scripts, or client data from your Step 1 employer onto a personal USB or Google Drive "for future reference at Step 2" violates your NDA and employment contract. Reputable product companies explicitly forbid bringing previous employers' IP — doing so can trigger termination during onboarding or legal action.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — interviewing on your employer's laptop/network, or bad-mouthing your previous company to explain why you are leaving.</strong> Corporate laptops run endpoint monitoring and audit logs; always schedule interviews during approved leave on your personal computer and network. And when asked "Why are you leaving?", never insult your former team ("outsourcing is terrible, nobody cares about quality"). Frame your move positively toward growth: <em>"I learned strong delivery discipline and CI/CD fundamentals in my first year; now I want to own a live product lifecycle end-to-end and operate services under real user traffic."</em></p></div>

<h3>6. How companies actually evaluate Step-2 candidates</h3>
<p>Inside Vietnamese product companies, regional tech hubs (Shopee, Grab), and global big tech, hiring decisions follow standardized evidence — not vague prestige rules:</p>
<ul>
<li><strong>Signal beats raw years:</strong> two years of real product ownership (writing design proposals, debugging production regressions, owning cost and latency metrics) routinely outperforms four years of passively closing isolated UI/CRUD tickets.</li>
<li><strong>Leveling depends on scope (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Lesson 1.8</a>):</strong> when you later apply to Shopee, Grab, or big tech, interviewers calibrate your level (Junior vs Mid / SDE II) by the <em>ambiguity and scope</em> you owned at Step 2 — did you own a single endpoint, a whole microservice, or a cross-team reliability initiative?</li>
<li><strong>Independent scorecards catch shallow tenure:</strong> following the structured hiring philosophies published on official portals (Google's <em>How we hire</em>, Amazon's <em>Interviewing at Amazon</em>, Microsoft's <em>Hiring tips</em>), every interviewer submits independent written feedback on coding, design, and behavioral depth. Three 6-month stints with no completed post-launch outcomes trigger immediate skepticism on <em>Ownership</em> and <em>Deliver Results</em>.</li>
<li><strong>Reference and background checks verify integrity:</strong> your Step 1 and Step 2 leads are often contacted during reference checks (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Lesson 9.4</a>). Leaving each rung cleanly with clear handover docs turns past managers into long-term allies.</li>
</ul>

<h3>7. What interviewers will ask</h3>
<p>Across Step 1 → Step 2A, Step 2A → Step 2B (Shopee/Grab), and Step 2B → Step 3 (Big Tech), expect interviewers to test your product judgment and transition motives:</p>
<ul>
<li><strong>Intern / Fresher → Step 2A (Vietnamese product company):</strong> <em>"Why do you want to move from an outsourcing internship to a product team, and what proves you can handle ambiguous requirements?"</em>
  <ul>
    <li><strong>Short model answer:</strong> "My first role taught me structured delivery, code reviews, and CI/CD discipline. I want to move into a product team because I enjoy living with a system after launch — watching real metrics, fixing production issues, and iterating. Outside work I run <code>notes.example</code> on a 6 GB VPS, where ambiguity forced me to design concrete guardrails from real failures, such as adding a 404 smoke test after an incomplete build missed a route, and a pre-push image check after an Alpine/musl vs Prisma glibc Dockerfile mismatch caused roughly seven minutes of <code>502</code> errors."</li>
    <li><strong>Follow-up "why" probe:</strong> "If a product manager asks for a new feature by Friday, but your service has zero alerts and a risky database migration, how do you push back?"</li>
    <li><strong>Common mistake:</strong> Trash-talking your outsourcing employer or claiming "I want to learn product thinking" without showing any personal initiative or live project evidence.</li>
  </ul>
</li>
<li><strong>1–2 years → Step 2A / 2B (Backend / DevOps / AI Engineer):</strong> <em>"Tell me about a time you had to balance product speed against reliability or infrastructure cost."</em>
  <ul>
    <li><strong>Short model answer:</strong> "While building the AI features on <code>notes.example</code>, background LLM jobs and agent loops could easily burn budget if left uncapped. Instead of blocking all AI features or ignoring cost, I routed calls through a single gateway mapped by task rather than module, kept background generation off by default, and added a two-tier daily spend cap — a soft cap pausing background jobs first and a hard cap protecting total spend — while keeping interactive user requests running."</li>
    <li><strong>Follow-up "why" probe:</strong> "Why did you discover unit token pricing was misleading inside agent loops, and how did you verify actual spend?"</li>
    <li><strong>Common mistake:</strong> Answering with pure textbook theory ("I would use caching and autoscaling") without a concrete trade-off or failure scenario you personally lived through.</li>
  </ul>
</li>
<li><strong>2–3 years → Step 2B (Shopee / Grab regional loop):</strong> <em>"Why are you leaving your current product company after [15–18] months? What did you finish before deciding to move?"</em>
  <ul>
    <li><strong>Short model answer:</strong> "Over the past [16] months I shipped [fill in your measured feature/pipeline], took it through production incidents, and reduced [metric from before to after]. Recently my team's roadmap shifted mostly to routine maintenance with limited scale or cross-border collaboration. I want to tackle larger multi-market traffic, structured design reviews, and daily English engineering collaboration — which is why I targeted this team on your official careers site."</li>
    <li><strong>Follow-up "why" probe:</strong> "What is one architectural decision you made a year ago in that system that you would design differently today, and why?"</li>
    <li><strong>Common mistake:</strong> Saying "I was bored" or "the salary was too low" with no completed end-to-end achievement to show for your tenure.</li>
  </ul>
</li>
<li><strong>3+ years → Step 3 (Regional Step 2B → Global Big Tech):</strong> <em>"How did operating a regional high-traffic product change the way you design systems and handle incidents?"</em>
  <ul>
    <li><strong>Short model answer:</strong> "Operating live services taught me to design for partial failure and blast-radius isolation from day one. Even at small scale on <code>TaskHub</code>, I saw that long-running agent tasks can silently stall, so I used timed leases with heartbeats and a 60-second scanner marking expired work as <code>Blocked</code>. At regional product scale, I apply the same mindset with SLO burn-rate alerts, staged rollouts, and blameless postmortems so one bad release never cascades across markets."</li>
    <li><strong>Follow-up "why" probe:</strong> "Walk me through a postmortem you wrote where an initial hypothesis turned out to be wrong — how did data change your root-cause diagnosis?"</li>
    <li><strong>Common mistake:</strong> Describing your company's overall architecture ("we had 50 microservices") instead of isolating the specific design decisions, trade-offs, and incidents <em>you personally</em> owned.</li>
  </ul>
</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run Demo 1 on your machine: <code>.venv/bin/python chay/pvbt-10-2-san-pham/01-product-readiness-scorer.py</code> (or <code>python3</code> in your venv with <code>numpy</code>) and verify it prints <code>Unit tests: OK 6/6</code> and shows why lopsided Profile P1 is blocked despite a higher average than Profile P2.</li>
<li>Score <strong>your own current 5 axes</strong> honestly (<code>Coding</code>, <code>Product/Ops</code>, <code>Design</code>, <code>English</code>, <code>Stories</code> — 0 to 10) inside a copy of <code>01-product-readiness-scorer.py</code>, run it for both <code>step2a</code> and <code>step2b</code>, and write down your single lowest axis (your bottleneck to fix first, pairing timed coding on <code>/codelab</code> with daily speaking from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">Lesson 8.3</a>).</li>
<li>Run Demo 2: <code>node chay/pvbt-10-2-san-pham/02-move-timing-evaluator.mjs</code> and verify <code>Unit tests: OK 7/7</code>. Then test a realistic scenario for your own Month 12 and Month 18 at an outsourcing firm to see which milestones must be completed before switching.</li>
<li>Run Demo 3: <code>.venv/bin/python chay/pvbt-10-2-san-pham/03-career-growth-compounding.py</code> and confirm <code>Unit tests: OK 6/6</code>. Check how changing your planned Step 1 / Step 2A / Step 2B tenure changes total depth and full annual cycles.</li>
<li>Pick <strong>3 real Vietnamese product companies</strong> plus <strong>2 target tracks</strong> on <code>careers.shopee.vn</code>, <code>careers.shopee.sg</code>, or <code>grab.careers</code> matching your goal (Backend — <a href="/roadmap/backend">/roadmap/backend</a>, DevOps/SRE — <a href="/roadmap/devops">/roadmap/devops</a>, or AI Engineer — <a href="/roadmap/ai-engineer">/roadmap/ai-engineer</a>). Save a shortlist file listing: target role, required skills gap, and the 3 reverse-interview questions from Section 4 you will ask each hiring manager.</li>
</ol>
<p><strong>Done when:</strong> All three scripts pass their unit tests (<code>OK 6/6</code>, <code>OK 7/7</code>, <code>OK 6/6</code>) on your machine; you have your personal 5-axis bottleneck identified; and you have a written Step-2 shortlist of 5 real target roles/companies with your reverse-interview checklist ready for <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-5-lab">Lab 10</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Product Ownership</span><span class="v">End-to-end accountability for a live service or feature across design, launch, production reliability, cost, and iteration — not just closing isolated tickets.</span></div>
<div class="kv"><span class="k">Feature Factory</span><span class="v">A dysfunctional product organization that measures success purely by shipping UI/feature volume while neglecting automated tests, observability, reliability, and technical debt.</span></div>
<div class="kv"><span class="k">Regional Springboard (Step 2B)</span><span class="v">Multi-market regional tech companies such as Shopee and Grab that expose engineers to distributed scale, RFC culture, and Vietnam–Singapore English collaboration before big tech.</span></div>
<div class="kv"><span class="k">Weakest-Link Veto</span><span class="v">Hiring-committee behavior where one severely weak signal (such as English communication or lack of ownership) rejects a candidate even if their coding score is very high.</span></div>
<div class="kv"><span class="k">Learning Plateau</span><span class="v">A sustained period (typically two consecutive quarters) where your role no longer stretches your technical scope, reliability judgment, or communication skills despite proactively asking for harder work.</span></div>
<div class="kv"><span class="k">Job-Hopping Signal</span><span class="v">A pattern of multiple short stints (e.g., under 6–8 months each) without completed production cycles, causing recruiters to doubt whether you stay long enough to own outcomes.</span></div>
<div class="kv"><span class="k">Reverse Interview</span><span class="v">Structured questions you ask the hiring manager and engineers at the end of an interview to verify real engineering health (CI/CD, postmortems, trade-offs) before accepting an offer.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Big tech values product-company experience because living with your own production system forces four high-signal skills: turning ambiguity into architecture, owning live reliability/cost, maintaining code over years, and weighing real business trade-offs.</li>
<li>Treat Step 2 as a two-tier runway: <strong>Step 2A (a healthy Vietnamese product company)</strong> builds end-to-end product ownership, while <strong>Step 2B (Shopee or Grab)</strong> adds regional scale, RFC/postmortem rigor, and Vietnam–Singapore English collaboration.</li>
<li>Always fix your <strong>weakest axis first</strong>: as Demo 1 shows, a lopsided coder with weak English gets blocked by the floor gate even with a higher weighted average than a balanced candidate.</li>
<li>Time your move using objective signals — at least one complete end-to-end production cycle, a confirmed two-quarter learning plateau, no major milestone within 2 months, and 8–12 weeks of discreet prep — rather than jumping every 6 months or sitting flat for 4 years.</li>
<li>Vet every Vietnamese product company with reverse-interview questions on deployments, rollbacks, postmortems, and impact metrics so you never trade a disciplined Step-1 team for a chaotic feature factory.</li>
<li>Protect your career integrity during transitions: verify official career portals against recruitment scams, never run untrusted test repos on your host machine, never copy old employer IP, and resign cleanly only after signing a written offer (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Lesson 9.4</a>), preparing your launch into Step 3 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Lesson 10.3</a>).</li>
</ul>

<a class="link-card" href="https://careers.shopee.vn/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers Vietnam (Official Portal)</span><span class="lc-sub">Verify current Backend, DevOps/SRE, and Data/AI openings in Vietnam directly from Shopee instead of relying on second-hand forum lists.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers Singapore (Official Portal)</span><span class="lc-sub">Compare Singapore engineering role expectations and regional product scope when planning your Step 2B springboard.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">🚗</span>
  <span class="lc-body"><span class="lc-title">Grab Careers (Official Portal)</span><span class="lc-sub">Browse official Grab engineering teams across Vietnam and Singapore, including backend, infrastructure, and AI/ML roles.</span></span>
</a>
<a class="link-card" href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">
  <span class="lc-ico">🛂</span>
  <span class="lc-body"><span class="lc-title">Singapore Ministry of Manpower — Employment Pass (Official Government Source)</span><span class="lc-sub">Official eligibility criteria for working in Singapore — always consult government pages directly for relocation rules.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture (Official Free Book)</span><span class="lc-sub">The gold-standard reference for blameless incident ownership — a core engineering trait shared by strong product companies and big tech.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Postmortem — Database Outage of Jan 31, 2017</span><span class="lc-sub">A landmark real-world product-company postmortem illustrating backup verification, operational honesty, and systemic guardrails.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.2 · Bậc thang nhiều năm</span>
<h2>Bậc 2 là bước ngoặt từ làm tính năng theo hợp đồng sang làm chủ sản phẩm thật — dùng công ty sản phẩm Việt Nam và Shopee/Grab làm bàn đạp lên big tech</h2>
<p class="lead">Ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Bài 10.1</a> bạn đã biến kỳ thực tập OJT và năm đầu ở công ty outsourcing thành Trạm cơ sở 1: kỷ luật giao hàng, thói quen CI/CD doanh nghiệp, Sổ Thành Tích sạch NDA và luyện tiếng Anh ngay trong giờ làm. Bây giờ là bước rẽ quyết định cách nhà tuyển dụng toàn cầu nhìn vào hồ sơ của bạn: <strong>Bậc 2 — chuyển sang công ty sản phẩm Việt Nam (Bậc 2A) và/hoặc công ty công nghệ khu vực như Shopee, Grab (Bậc 2B)</strong>. Học xong bài này, bạn sẽ hiểu rõ vì sao kinh nghiệm làm chủ sản phẩm có trọng lượng đặc biệt trước hội đồng tuyển dụng big tech, vì sao Shopee và Grab là bàn đạp mạnh ra quốc tế, cách phân biệt đội sản phẩm thật với "xưởng tính năng" đội lốt, và cách chọn đúng thời điểm chuyển việc bằng mô hình số liệu thay vì nhảy theo cảm tính hay ngồi yên đến khi tụt hậu.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-0-1-tim-viec">IT Interview Prep 0.1 (Tìm việc, đọc tin tuyển dụng và nhận ra tin lừa đảo)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3 (Đọc offer ở Việt Nam)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4 (SLO, ngân sách lỗi và thiết kế cho hỏng hóc)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability &amp; Monitoring 9.3 (SLO và tốc độ đốt)</a> và <a href="/courses/llm-apps/learn?lessonSlug=llm-6-2-uoc-luong-chi-phi">Building AI Apps with LLMs 6.2 (Ước lượng và đặt trần chi phí LLM)</a>: cách đọc tin cơ bản, so sánh offer nội địa, đặt SLO và kiểm soát chi phí AI. Trước đó trong chính khoá này, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-5-khu-vuc">Bài 1.5</a> đã hướng dẫn cổng tuyển dụng chính thức của Shopee/Grab, văn phòng VN vs Singapore và luyện bài OA khu vực, còn <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Bài 10.1</a> đã xử lý trọn Bậc 1 ở công ty outsourcing. Bài này <strong>không</strong> giảng lại cổng tuyển dụng, đề OA hay Sổ Thành Tích — mà tập trung hoàn toàn vào <strong>vì sao kinh nghiệm sản phẩm được đánh giá cao, cách dùng công ty sản phẩm VN và Shopee/Grab làm bàn đạp, và thời điểm chuyển việc chuẩn</strong>.</p></div>

<h3>1. Vì sao kinh nghiệm ở công ty sản phẩm được big tech đánh giá cao</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy hình dung hai kỹ sư xây dựng. Người thứ nhất xây một khu chung cư bám sát bản vẽ có sẵn của chủ đầu tư, bàn giao chìa khoá xong là rời sang công trình khác — không bao giờ biết đường ống nước có bị rò vào mùa mưa năm sau hay không. Người thứ hai vừa thiết kế ngôi nhà vừa <em>sống ngay trong ngôi nhà đó suốt hai năm</em>: tự trả tiền điện nước, 2 giờ sáng dậy xử lý khi đường ống vỡ, và tự mở rộng sảnh khi lượng cư dân tăng gấp đôi. Dự án gia công theo hợp đồng rèn cho bạn tay nghề và kỷ luật tốt, nhưng <strong>làm công ty sản phẩm buộc bạn phải sống chung với hậu quả từ chính dòng code, quyết định kiến trúc và lối đi tắt của mình</strong>.</p>

<p>Khi một Bar Raiser (giám khảo giữ chuẩn chung) của Amazon, Hội đồng tuyển dụng (Hiring Committee) của Google hay quản lý kỹ thuật ở Microsoft chấm ứng viên mức mid cho vị trí Backend, DevOps/SRE hay AI Engineer, họ tìm bốn tầng tín hiệu tích luỹ rõ rệt nhất trong một công ty sản phẩm khoẻ mạnh:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4 · Đánh đổi kinh doanh &amp; chi phí</span><span class="lz-v">Bạn không dừng ở câu "tính năng đã qua QA". Bạn đo xem thay đổi đó giảm độ trễ, giảm tỉ lệ lỗi, tiết kiệm tiền máy chủ/LLM hay cải thiện luồng người dùng thật bao nhiêu — và biết từ chối thiết kế rườm rà khi giải pháp đơn giản hiệu quả hơn.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Sống cùng mã nguồn nhiều năm</span><span class="lz-v">Bạn bảo trì đúng một dịch vụ suốt 12–24 tháng: nâng cấp bảng PostgreSQL không gián đoạn, xử lý nợ kỹ thuật (technical debt) do chính đội bạn để lại 6 tháng trước, và giữ bộ test chạy nhanh khi mã nguồn phình to.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Độ tin cậy trên production thật</span><span class="lz-v">Bạn tham gia trực sự cố (on-call), nhìn biểu đồ giám sát thật, ưu tiên giảm thiệt hại cho người dùng trước rồi mới viết postmortem không đổ lỗi (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Bài 5.5</a>) để dựng chốt chặn bền vững thay vì vá tạm.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Đi từ mơ hồ tới kiến trúc</span><span class="lz-v">Công việc bắt đầu từ một bài toán mở của người dùng hoặc vận hành ("thanh toán bị timeout lúc cao điểm" hay "chi phí gọi AI tăng vọt"), chứ không phải bản đặc tả 40 trang vẽ sẵn từng nút bấm.</span></div>
</div>

<p>Hãy nhớ: Bậc 1 (công ty dịch vụ/gia công như FPT Software) và Bậc 2 (công ty sản phẩm) là <strong>hai nấc bổ trợ cho nhau, không phải đối lập</strong>. Bảng dưới đối chiếu đúng loại tín hiệu mà mỗi chặng tạo ra rõ nhất:</p>

<table>
<thead>
<tr><th>Tín hiệu big tech chấm</th><th>Bậc 1 · Dịch vụ / Gia công (vd FPT Software)</th><th>Bậc 2A · Công ty sản phẩm Việt Nam</th><th>Bậc 2B · Hãng khu vực (Shopee / Grab)</th></tr>
</thead>
<tbody>
<tr><td><strong>Điểm xuất phát bài toán</strong></td><td>Chủ yếu từ đặc tả khách hàng, yêu cầu thay đổi (CR) và mốc hợp đồng.</td><td>Lộ trình sản phẩm nội bộ, nỗi đau người dùng thật và thảo luận trực tiếp giữa kỹ sư với PM.</td><td>Bài toán sản phẩm và hạ tầng đa quốc gia kèm tài liệu thiết kế chuẩn (RFC / Design Doc) và hội đồng review.</td></tr>
<tr><td><strong>Tầm nhìn vòng đời hệ thống</strong></td><td>Mạnh về kỷ luật làm, cửa kiểm QA và bàn giao đúng hạn; số liệu sau phát hành thường nằm bên khách.</td><td>Đi trọn vòng: thiết kế → deploy → theo dõi production → xử lý lỗi → tối ưu cho chu kỳ sau trên cùng hệ thống.</td><td>Đi trọn vòng dưới đỉnh tải khu vực, cam kết SLA/SLO chặt, triển khai tự động và trực sự cố bài bản.</td></tr>
<tr><td><strong>Trách nhiệm trước lỗi &amp; chi phí</strong></td><td>Tập trung đáp ứng SLA hợp đồng và không gây lỗi hồi quy so với đặc tả.</td><td>Cảm nhận trực tiếp khi deploy hỏng làm ảnh hưởng người dùng hoặc hoá đơn cloud/API tăng vọt ⇒ rèn chốt chặn thật.</td><td>Postmortem không đổ lỗi chuẩn hoá, dự toán dung lượng (capacity planning) và tối ưu chi phí theo từng triệu yêu cầu.</td></tr>
<tr><td><strong>Tiếng Anh &amp; độ nhận diện toàn cầu</strong></td><td>Rất tốt nếu vào dự án khách nói tiếng Anh; thấp hơn ở dự án nội địa/Nhật nếu không tự luyện thêm.</td><td>Phân hoá mạnh — nhiều đội sản phẩm Việt Nam rất giỏi kỹ thuật nhưng vẫn họp và viết tài liệu chủ yếu bằng tiếng Việt.</td><td>Tích hợp sẵn cộng tác xuyên văn phòng (Việt Nam ↔ Singapore) bằng tiếng Anh cùng tín hiệu thương hiệu dễ kiểm chứng với recruiter toàn cầu.</td></tr>
</tbody>
</table>

<div class="note-ct">Ứng viên mẫu Minh đã tập tư duy làm chủ sản phẩm (product ownership) ở quy mô một người trên notes.example và TaskHub. Chẳng có bản đặc tả khách hàng nào yêu cầu bạn thiết kế cổng LLM nhiều nhà cung cấp có cầu dao nghỉ 10 phút khi gặp <code>401/403</code> kèm yêu cầu dò mỗi 30 giây, hay trần chi phí tiền theo ngày hai mức (mức mềm cắt việc chạy nền, mức cứng dừng tất cả), hay tự đo để phát hiện một model rẻ theo bảng giá lẻ lại đắt gấp nhiều lần trong vòng lặp agent vì token ẩn bọc thêm và <code>reasoning_tokens</code>. Cũng không có khách nào yêu cầu bạn viết bộ quét hết hạn <code>lease</code> mỗi 60 giây gắn cờ <code>Blocked</code> cho agent AI trên <code>TaskHub</code>. Đó chính là bản năng của một kỹ sư sản phẩm: thấy lỗi thật và hoá đơn thật rồi dựng chốt chặn ở tầng hệ thống. Bậc 2 đơn giản là mang đúng bản năng đó từ một VPS 6 GB RAM lên hệ thống nhiều đội ngũ và nhiều người dùng thật.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — cứ thấy công ty gắn mác "Product" trên tin tuyển dụng là tin ngay đó là môi trường sản phẩm xịn.</strong> Ngoài thị trường có không ít công ty sản phẩm nhỏ vận hành đúng kiểu <em>"xưởng tính năng" (feature factory)</em>: sếp giao tính năng gấp mỗi tuần, không ai viết test tự động, deploy bằng cách SSH thẳng vào server gõ <code>git pull</code>, không có giám sát lỗi, và ai nhắc tới nợ kỹ thuật thì bị xem là "làm chậm tiến độ". Rời một dự án doanh nghiệp bài bản ở công ty outsourcing để nhảy vào một xưởng tính năng hỗn loạn thực chất là đi <em>lùi</em>. Mục 4 sẽ cho bạn 6 tiêu chí soi và 5 câu hỏi lọc ngược trước khi ký offer.</p></div>

<h3>2. Hai chặng của Bậc 2: công ty sản phẩm Việt Nam vs Shopee và Grab làm bàn đạp ra toàn cầu</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy nghĩ tới <strong>đường chạy đà của vận động viên nhảy sào</strong>. Không ai đứng yên ngay dưới thanh xà 5 mét rồi bật thẳng qua được. <strong>Công ty sản phẩm Việt Nam (Bậc 2A)</strong> là nửa đầu đường chạy đà giúp bạn lấy tốc độ làm chủ dịch vụ chạy thật từ đầu tới cuối — dù ở nhánh Backend (Node.js/Java), DevOps/SRE hay tính năng AI ứng dụng. <strong>Shopee và Grab (Bậc 2B)</strong> là đoạn tăng tốc nước rút nơi quy mô khu vực, quy trình tuyển chuẩn hoá và tiếng Anh xuyên biên giới giúp bạn bật qua thanh xà big tech toàn cầu ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Bài 10.3</a>.</p>

<p>Vì sao nhiều kỹ sư sau 1,5–2 năm ở Shopee hoặc Grab chuyển tiếp rất mượt sang Amazon/AWS, Google, Microsoft, Apple, NVIDIA hoặc Meta? Có bốn trụ cột cấu trúc biến các hãng khu vực thành bàn đạp đặc biệt mạnh:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Quy mô khu vực &amp; bài toán phân tán thật</div><div class="lz-nsub">Bạn tiếp xúc tải đa quốc gia: chiến dịch khuyến mãi đột biến, hàng đợi bất đồng bộ, mục tiêu độ trễ chặt và tranh chấp cơ sở dữ liệu — nối liền kiến thức <a href="/courses/system-design">System Design</a> với những phần sâu hơn bạn sẽ học kỹ ở <a href="/courses/distributed-systems">Distributed Systems</a> và <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chung ngôn ngữ kỹ thuật với big tech</div><div class="lz-nsub">Viết RFC / Design Doc (tài liệu đề xuất thiết kế), review mã nghiêm túc, cảnh báo theo SLO, postmortem không đổ lỗi (đồng điệu với <a href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">sách SRE của Google</a>), và đánh giá hiệu năng theo <em>phạm vi ảnh hưởng &amp; tác động đo được</em> — đúng thứ ngôn ngữ phỏng vấn viên big tech dùng để chấm.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tiếng Anh xuyên văn phòng (Việt Nam ↔ Singapore)</div><div class="lz-nsub">Cả Shopee (<code>careers.shopee.vn</code>, <code>careers.shopee.sg</code>) và Grab (<code>grab.careers</code>) đều mở vị trí kỹ thuật ở cả Việt Nam lẫn Singapore. Thảo luận thiết kế và sự cố hằng tuần với đồng nghiệp quốc tế biến tiếng Anh từ môn ôn thi thành phản xạ làm việc hằng ngày.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tín hiệu recruiter mạnh &amp; tuỳ chọn chuyển vùng</div><div class="lz-nsub">Recruiter toàn cầu nhận diện ngay thang chuẩn kỹ thuật của các hãng khu vực, giảm ma sát ở vòng lọc CV Bậc 3. Hãng khu vực cũng mở ra cánh cửa hợp pháp sang các vị trí đặt tại Singapore (tuân theo quy định chính phủ tại <a href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">mom.gov.sg Employment Pass</a> như đã học ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Bài 9.5</a>).</div></div></div>
</div>

<p><strong>Nguyên tắc nguồn chính thức:</strong> luôn kiểm tra trực tiếp danh sách vị trí đang mở (Backend, DevOps/SRE, Data/ML/AI Engineer), công nghệ yêu cầu và địa điểm văn phòng trên chính <code>careers.shopee.vn</code>, <code>careers.shopee.sg</code> và <code>grab.careers</code> — không tin lời đồn trên diễn đàn. Khung lương, chính sách cổ phiếu và số vòng phỏng vấn thay đổi theo từng đội và từng mùa tuyển; các trang như <code>levels.fyi</code> chỉ là <em>dữ liệu do người dùng tự khai, không phải nguồn chính thức</em>, chỉ nên xem tham khảo nhẹ cùng cách đọc offer ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Bài 9.2</a>.</p>

<p>Vậy sau Bậc 1 ở công ty outsourcing, bạn nên nộp thẳng Bậc 2B (Shopee/Grab) hay đi qua Bậc 2A (công ty sản phẩm Việt Nam mạnh) trước? Đừng đoán theo cảm giác — hãy tự đo 5 trục sẵn sàng và chú ý tới <strong>quy tắc phủ quyết của mắt xích yếu nhất (weakest-link veto)</strong>.</p>

<h4>Toán học của mắt xích yếu nhất (trực giác → tính tay → NumPy)</h4>
<ul>
<li><strong>Trực giác đời thường:</strong> một thùng nước ghép từ 5 thanh gỗ chỉ chứa được lượng nước cao bằng <em>thanh gỗ ngắn nhất</em>. Vòng tuyển khu vực và big tech vận hành y hệt: điểm coding <code>9.0/10</code> không thể cứu nổi điểm tiếng Anh nói hay điểm chiều sâu vận hành chỉ <code>3.5/10</code>.</li>
<li><strong>Công thức (Điểm sẵn sàng 5 trục + Chốt sàn tối thiểu):</strong> gọi <code>C</code> = Coding &amp; nền tảng (<code>0.25</code>), <code>P</code> = Chiều sâu sản phẩm &amp; vận hành thật (<code>0.25</code>), <code>D</code> = Thiết kế hệ thống / SRE / AI (<code>0.20</code>), <code>E</code> = Tiếng Anh làm việc &amp; phỏng vấn (<code>0.15</code>), và <code>B</code> = Kho câu chuyện có số liệu (<code>0.15</code>), tổng trọng số <code>0.25 + 0.25 + 0.20 + 0.15 + 0.15 = 1.00</code>:
  <br><code>R = 0.25·C + 0.25·P + 0.20·D + 0.15·E + 0.15·B</code>, kèm chốt thanh ngắn nhất <code>min_axis = min(C, P, D, E, B)</code>.
  <br>Ngưỡng giả định minh hoạ cho việc tự lập kế hoạch: <strong>Bậc 2A (Sản phẩm VN)</strong> cần <code>R &gt;= 6.5</code> và <code>min_axis &gt;= 5.0</code>; <strong>Bậc 2B (Khu vực Shopee/Grab)</strong> cần <code>R &gt;= 7.5</code> và <code>min_axis &gt;= 6.5</code>.
</li>
<li><strong>Ví dụ số nhỏ tính tay:</strong>
  <ul>
    <li><em>Hồ sơ P1 (Học lệch coding: <code>C=9.0, P=7.0, D=7.0, E=3.5, B=7.0</code>):</em> <code>R = 0.25(9.0) + 0.25(7.0) + 0.20(7.0) + 0.15(3.5) + 0.15(7.0) = 2.25 + 1.75 + 1.40 + 0.525 + 1.05 = 6.975</code> (làm tròn <code>6.97</code>/<code>6.98</code>). Dù <code>6.975 &gt; 6.5</code>, trục nhỏ nhất <code>min_axis = 3.5 &lt; 5.0</code> ⇒ <strong><code>BLOCKED_WEAKEST_LINK</code></strong> (cổ chai: Tiếng Anh).</li>
    <li><em>Hồ sơ P2 (Cân bằng mức Bậc 2A: <code>C=7.0, P=7.0, D=6.5, E=6.0, B=7.0</code>):</em> <code>R = 0.25(7.0) + 0.25(7.0) + 0.20(6.5) + 0.15(6.0) + 0.15(7.0) = 1.75 + 1.75 + 1.30 + 0.90 + 1.05 = 6.75</code> và <code>min_axis = 6.0 &gt;= 5.0</code> ⇒ <strong><code>READY</code> cho Bậc 2A</strong>, nhưng vẫn bị <code>BLOCKED_WEAKEST_LINK</code> ở Bậc 2B (vì <code>6.0 &lt; 6.5</code>).</li>
  </ul>
</li>
</ul>

<h4>Chạy thử từng bước (Demo 1): Bộ chấm độ sẵn sàng Bậc 2A vs Bậc 2B (Python + NumPy)</h4>
<p>Chạy <code>.venv/bin/python chay/pvbt-10-2-san-pham/01-product-readiness-scorer.py</code> (trên máy bạn dùng Python 3.11+ trong venv đã cài <code>numpy</code>). Chương trình kiểm chứng phép tính tay bằng 6 unit test, đối chiếu 4 hồ sơ tổng hợp qua hai ngưỡng Bậc 2A và Bậc 2B, vẽ biểu đồ chữ thanh ngang và đo tốc độ trên 100.000 hồ sơ giả lập:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-10-2-san-pham/01-product-readiness-scorer.py</span>
<span class="tok-comment"># Chấm độ sẵn sàng cho Bậc 2A (công ty sản phẩm VN) và Bậc 2B (khu vực Shopee/Grab)</span>
<span class="tok-comment"># theo 5 trục có trọng số kèm chốt chặn mắt xích yếu nhất. Mọi dữ liệu đều là TỔNG HỢP.</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)

<span class="tok-comment"># Thứ tự 5 trục: [Coding, Chiều sâu sản phẩm/ops, Thiết kế, Tiếng Anh, Kho câu chuyện]</span>
WEIGHTS = np.array([0.25, 0.25, 0.20, 0.15, 0.15], dtype=float)
AXIS_NAMES = ["Coding", "Product/Ops", "Design", "English", "Stories"]


def evaluate_readiness(
    scores: np.ndarray,
    weights: np.ndarray = WEIGHTS,
    target_tier: str = "step2b",
) -&gt; tuple[np.ndarray, np.ndarray, list[str]]:
    """Tính điểm trọng số (0..10), trục thấp nhất và kết luận sẵn sàng.
    Bậc 2A (Sản phẩm VN): weighted &gt;= 6.5 và min_axis &gt;= 5.0
    Bậc 2B (Khu vực Shopee/Grab): weighted &gt;= 7.5 và min_axis &gt;= 6.5
    """
    if scores.ndim != 2 or scores.shape[1] != 5:
        raise ValueError("scores must have shape (n, 5)")
    if not np.isclose(weights.sum(), 1.0):
        raise ValueError("weights must sum to 1.0")

    weighted = scores @ weights
    mins = scores.min(axis=1)

    if target_tier == "step2a":
        bar, floor = 6.5, 5.0
    elif target_tier == "step2b":
        bar, floor = 7.5, 6.5
    else:
        raise ValueError("target_tier must be 'step2a' or 'step2b'")

    verdicts: list[str] = []
    for w, m in zip(weighted, mins):
        if m &lt; floor:
            verdicts.append("BLOCKED_WEAKEST_LINK")
        elif w &gt;= bar:
            verdicts.append("READY")
        else:
            verdicts.append("BUILD_GAP")
    return weighted, mins, verdicts


def run_unit_tests() -&gt; None:
    lopsided = np.array([[9.0, 7.0, 7.0, 3.5, 7.0]])
    w1, m1, v1 = evaluate_readiness(lopsided, target_tier="step2a")
    assert np.isclose(w1[0], 6.975) and np.isclose(m1[0], 3.5) and v1[0] == "BLOCKED_WEAKEST_LINK"

    balanced_2a = np.array([[7.0, 7.0, 6.5, 6.0, 7.0]])
    w2, _, v2 = evaluate_readiness(balanced_2a, target_tier="step2a")
    assert np.isclose(w2[0], 6.75) and v2[0] == "READY"

    _, _, v2b = evaluate_readiness(balanced_2a, target_tier="step2b")
    assert v2b[0] == "BLOCKED_WEAKEST_LINK"

    ready_2b = np.array([[8.0, 8.0, 7.5, 7.5, 8.0]])
    w4, m4, v4 = evaluate_readiness(ready_2b, target_tier="step2b")
    assert np.isclose(w4[0], 7.825) and np.isclose(m4[0], 7.5) and v4[0] == "READY"

    gap_2b = np.array([[7.0, 7.0, 7.0, 6.5, 7.0]])
    w5, _, v5 = evaluate_readiness(gap_2b, target_tier="step2b")
    assert np.isclose(w5[0], 6.925) and v5[0] == "BUILD_GAP"

    perfect = np.array([[10.0, 10.0, 10.0, 10.0, 10.0]])
    w6, m6, v6 = evaluate_readiness(perfect, target_tier="step2b")
    assert np.isclose(w6[0], 10.0) and np.isclose(m6[0], 10.0) and v6[0] == "READY"
    print("Unit tests: OK 6/6")


def main() -&gt; None:
    run_unit_tests()

    profiles = [
        ("P1: Lopsided Coder (EN=3.5)", [9.0, 7.0, 7.0, 3.5, 7.0]),
        ("P2: Balanced Step 2A Target", [7.0, 7.0, 6.5, 6.0, 7.0]),
        ("P3: Step 2B Near-Ready     ", [7.5, 7.0, 7.0, 6.5, 7.5]),
        ("P4: Balanced Step 2B Ready ", [8.0, 8.0, 7.5, 7.5, 8.0]),
    ]
    mat = np.array([row for _, row in profiles], dtype=float)
    w2a, m2a, v2a = evaluate_readiness(mat, target_tier="step2a")
    w2b, m2b, v2b = evaluate_readiness(mat, target_tier="step2b")

    print("&#92;n=== SYNTHETIC STEP-2 READINESS COMPARISON (WEIGHTS=[0.25,0.25,0.20,0.15,0.15]) ===")
    print("Profile                     | Score | MinAx | Bottleneck  | Step 2A (VN)         | Step 2B (Regional)")
    print("----------------------------+-------+-------+-------------+----------------------+---------------------")
    for idx, (name, row) in enumerate(profiles):
        bottleneck = AXIS_NAMES[int(np.argmin(row))]
        print(
            f"{name} | {w2a[idx]:5.2f} | {m2a[idx]:5.2f} | {bottleneck:11s} | "
            f"{v2a[idx]:20s} | {v2b[idx]}"
        )

    print("&#92;n=== WEIGHTED SCORE BAR CHART (max 10.0) ===")
    for idx, (name, _) in enumerate(profiles):
        bar = "#" * int(round(w2b[idx] * 2.5))
        print(f"{name} | {w2b[idx]:5.2f} | {bar}")

    rng = np.random.default_rng(42)
    large = rng.uniform(3.0, 10.0, size=(100_000, 5))
    t0 = time.perf_counter()
    w_big, m_big, _ = evaluate_readiness(large, target_tier="step2b")
    ready_pct = float(np.mean((w_big &gt;= 7.5) &amp; (m_big &gt;= 6.5)) * 100.0)
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    print(
        f"&#92;nBenchmark: evaluated N=100000 synthetic profiles -&gt; step2b_ready={ready_pct:.2f}% "
        f"in {elapsed_ms:.2f} ms (macOS arm64, Python 3.14, single run)"
    )


if __name__ == "__main__":
    main()</code></pre>

<div class="out">Unit tests: OK 6/6

=== SYNTHETIC STEP-2 READINESS COMPARISON (WEIGHTS=[0.25,0.25,0.20,0.15,0.15]) ===
Profile                     | Score | MinAx | Bottleneck  | Step 2A (VN)         | Step 2B (Regional)
----------------------------+-------+-------+-------------+----------------------+---------------------
P1: Lopsided Coder (EN=3.5) |  6.97 |  3.50 | English     | BLOCKED_WEAKEST_LINK | BLOCKED_WEAKEST_LINK
P2: Balanced Step 2A Target |  6.75 |  6.00 | English     | READY                | BLOCKED_WEAKEST_LINK
P3: Step 2B Near-Ready      |  7.12 |  6.50 | English     | READY                | BUILD_GAP
P4: Balanced Step 2B Ready  |  7.83 |  7.50 | Design      | READY                | READY

=== WEIGHTED SCORE BAR CHART (max 10.0) ===
P1: Lopsided Coder (EN=3.5) |  6.97 | #################
P2: Balanced Step 2A Target |  6.75 | #################
P3: Step 2B Near-Ready      |  7.12 | ##################
P4: Balanced Step 2B Ready  |  7.83 | ####################

Benchmark: evaluated N=100000 synthetic profiles -&gt; step2b_ready=2.93% in 8.88 ms (macOS arm64, Python 3.14, single run)</div>

<p><em>(Đo trên máy soạn: macOS arm64, Python 3.14.6, NumPy 2.5.2, một lần chạy — máy bạn sẽ khác. Hai cặp ngưỡng <code>6.5/5.0</code> và <code>7.5/6.5</code> là mốc tự kiểm giả định để lập kế hoạch, không phải điểm sàn công bố của bất kỳ công ty nào.)</em></p>

<p>Nếu muốn vẽ biểu đồ đường theo dõi tiến bộ từng quý trên máy cá nhân bằng <code>pandas</code> và <code>matplotlib</code> (đoạn này không chạy trong bài — máy soạn không cài <code>pandas</code> và <code>matplotlib</code>; trên máy bạn chạy <code>uv add pandas matplotlib</code> hoặc <code>pip install pandas matplotlib</code> rồi chạy — đoạn mã áp dụng đúng công thức trọng số và hai ngưỡng Bậc 2B của Demo 1 NumPy cho dữ liệu tiến độ 4 quý <code>Q1..Q4</code>):</p>

<pre><code class="language-python"><span class="tok-comment"># Chạy trên máy bạn sau khi cài: uv add pandas matplotlib</span>
import pandas as pd
import matplotlib.pyplot as plt

df = pd.DataFrame({
    "Quarter": ["Q1 (OJT)", "Q2 (Fresher)", "Q3 (Step 2A prep)", "Q4 (Step 2B prep)"],
    "Coding": [5.5, 6.5, 7.5, 8.0],
    "ProductOps": [5.0, 6.5, 7.5, 8.0],
    "Design": [4.5, 5.5, 6.5, 7.5],
    "English": [4.5, 5.5, 6.5, 7.5],
    "Stories": [5.0, 6.5, 7.5, 8.0],
})
weights = {"Coding": 0.25, "ProductOps": 0.25, "Design": 0.20, "English": 0.15, "Stories": 0.15}
df["Weighted"] = sum(df[col] * w for col, w in weights.items())
df["MinAxis"] = df[list(weights.keys())].min(axis=1)

ax = df.plot(x="Quarter", y=["Weighted", "MinAxis"], marker="o", ylim=(0, 10), title="Step-2 Readiness Tracker")
ax.axhline(7.5, linestyle="--", label="Step 2B Weighted Bar")
ax.axhline(6.5, linestyle=":", label="Step 2B Floor Gate")
plt.legend()
plt.tight_layout()
plt.savefig("step2-readiness-trend.png", dpi=150)</code></pre>

<h3>3. Thời điểm chuyển việc: 4 đèn xanh, 4 cờ đỏ và hai mô hình ra quyết định</h3>
<p><strong>Liên tưởng đời thường:</strong> chọn thời điểm chuyển việc giống như <strong>thu hoạch trái cây trong vườn</strong>. Hái quá sớm (nhảy việc sau 5–6 tháng khi chưa kịp đi hết một chu kỳ hệ thống chạy thật) thì quả còn xanh chát — nhà tuyển dụng nhìn thấy hồ sơ nông và thiếu câu chuyện trọn vẹn. Chờ quá lâu (ngồi yên 4 năm làm lặp đi lặp lại đúng một loại ticket cũ vì ngại bước ra vùng an toàn) thì quả chín nẫu — đường cong học tập đi ngang trong khi thị trường chạy đi rất xa.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Không nghỉ theo cảm xúc</span><span class="lz-d">Chờ qua một sprint căng hoặc một buổi họp bức xúc rồi mới đánh giá khách quan.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm đường cong học tập</span><span class="lz-d">Chủ động xin bài toán khó hơn trong 1:1 trước; xác nhận xem việc học có thật sự chững 2 quý liền không.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Soát cột mốc gần</span><span class="lz-d">Kiểm xem có sắp tới mốc chuyển chính thức, ngày ra mắt sản phẩm lớn hay mốc vest cổ phiếu (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Bài 9.2</a>) trong &lt;= 2 tháng không.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Luyện kín 8–12 tuần</span><span class="lz-d">Ôn coding có giờ trên <code>/codelab</code>, system/SRE/AI design và tiếng Anh ngoài giờ làm trên máy cá nhân.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Ký offer rồi mới báo nghỉ</span><span class="lz-d">Chỉ gửi đơn nghỉ khi đã có offer bằng văn bản đã ký và bàn giao đàng hoàng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a>).</span></div>
</div>

<p>Dùng bảng đối chiếu 4 đèn xanh và 4 cờ đỏ dưới đây để phân biệt bước nhảy chiến lược với kiểu chạy trốn cảm tính:</p>

<table>
<thead>
<tr><th>Đèn xanh — Thời điểm tốt để chuẩn bị &amp; chuyển</th><th>Cờ đỏ — Nên ở lại hoặc sửa lỗ hổng trước khi nộp</th></tr>
</thead>
<tbody>
<tr><td><strong>Đã đi trọn ≥ 1 chu kỳ sản phẩm/vận hành:</strong> tự thiết kế hoặc thay đổi hệ thống thật, đưa lên production, xử lý sự cố/phản hồi và cải tiến (thường khoảng 12–24 tháng ở một bậc — không phải luật cứng nhưng đủ để có chiều sâu).</td><td><strong>Chuỗi chặng ngắn liên tiếp (nhảy việc dày — job hopping):</strong> hai đến ba công ty mỗi nơi dưới 6–8 tháng trong 3 năm khiến recruiter nghi ngại bạn rời đi trước khi tạo ra giá trị thật.</td></tr>
<tr><td><strong>Đường cong học tập chững rõ suốt 2 quý:</strong> bạn đã chủ động trao đổi với lead xin thêm phạm vi kiến trúc, độ tin cậy hay tiếng Anh nhưng tổ chức hiện tại không có đất để giao.</td><td><strong>Bực dọc nhất thời một tuần:</strong> muốn xin nghỉ chỉ vì một buổi review code căng thẳng hay tuần cao điểm, trong khi chuyên môn của bạn vẫn đang lên nhanh từng tháng.</td></tr>
<tr><td><strong>Có sẵn 4–6 câu chuyện có số liệu sạch NDA:</strong> Sổ Thành Tích mỗi thứ Sáu (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Bài 10.1</a>) đã cho bạn đủ bằng chứng kiểm chứng được cho vòng behavioral và thiết kế.</td><td><strong>Chưa luyện đã nộp ồ ạt:</strong> rải CV vào Shopee, Grab và top công ty sản phẩm VN khi chưa tập coding có giờ sẽ làm "cháy" danh sách công ty và rơi vào thời gian chờ nộp lại (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Bài 10.3</a>).</td></tr>
<tr><td><strong>Không có cột mốc lớn trong &lt;= 2 tháng tới:</strong> bạn không đánh rơi ngay trước vạch đích kỳ chuyển chính thức, ngày go-live dự án lớn hay mốc vest cổ phiếu gần kề.</td><td><strong>Bỏ đi ngay trước lúc hái quả:</strong> nghỉ việc 4 tuần trước ngày ra mắt khiến bạn mất luôn con số thực tế trước/sau trên production để viết vào CV.</td></tr>
</tbody>
</table>

<h4>Chạy thử từng bước (Demo 2): Bộ kiểm tra thời điểm chuyển việc (Node.js)</h4>
<p>Chạy <code>node chay/pvbt-10-2-san-pham/02-move-timing-evaluator.mjs</code> trên máy bạn để kiểm tra bất kỳ kịch bản nào qua bốn chốt chặn an toàn (cờ nhảy việc dày, chu kỳ trọn vòng, cột mốc gần kề và độ chín ôn luyện phỏng vấn):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-10-2-san-pham/02-move-timing-evaluator.mjs</span>
<span class="tok-comment">// Đánh giá đã tới thời điểm hợp lý để chuyển từ Bậc 1 sang Bậc 2A/2B chưa</span>
<span class="tok-comment">// dựa trên thâm niên, độ chững học tập, chu kỳ trọn vòng, kho câu chuyện,</span>
<span class="tok-comment">// số tuần ôn luyện và cột mốc gần kề. Toàn bộ kịch bản là TỔNG HỢP.</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

export function evaluateMoveTiming(input) {
  const warnings = [];
  const reasons = [];

  const {
    tenureMonths,
    recentJobsIn36Months,
    stagnantQuarters,
    endToEndCycles,
    quantifiedStories,
    prepWeeksCompleted,
    monthsToMajorMilestone
  } = input;

  if (tenureMonths &lt; 10 &amp;&amp; recentJobsIn36Months &gt;= 2) {
    warnings.push('JOB_HOPPING_SIGNAL: &lt;10 months in current role with 2+ jobs in 36 months.');
  }
  if (endToEndCycles &lt; 1) {
    warnings.push('NO_FULL_CYCLE: Finish at least one design -&gt; ship -&gt; operate -&gt; improve cycle first.');
  }
  if (monthsToMajorMilestone &gt; 0 &amp;&amp; monthsToMajorMilestone &lt;= 2) {
    warnings.push('NEAR_MILESTONE: Major milestone is &lt;= 2 months away; weigh waiting to capture it.');
  }
  if (quantifiedStories &lt; 4) {
    warnings.push('THIN_STORY_BANK: Need &gt;= 4 quantified NDA-safe stories before entering loops.');
  }
  if (prepWeeksCompleted &lt; 8) {
    warnings.push('UNDER_PREPARED: Complete &gt;= 8 weeks of timed coding/design/English prep first.');
  }

  const plateauConfirmed = stagnantQuarters &gt;= 2;

  if (tenureMonths &lt; 10 || endToEndCycles &lt; 1) {
    reasons.push('Current tenure or shipped cycle is too short to show deep ownership.');
    return { decision: 'STAY_AND_BUILD', warnings, reasons };
  }
  if (!plateauConfirmed &amp;&amp; tenureMonths &lt; 18) {
    reasons.push('Learning curve is still active; keep compounding skills before moving.');
    return { decision: 'STAY_AND_BUILD', warnings, reasons };
  }
  if (monthsToMajorMilestone &gt; 0 &amp;&amp; monthsToMajorMilestone &lt;= 2) {
    reasons.push('Move window is open, but waiting &lt;= 2 months secures a concrete milestone.');
    return { decision: 'WAIT_FOR_MILESTONE', warnings, reasons };
  }
  if (quantifiedStories &lt; 4 || prepWeeksCompleted &lt; 8) {
    reasons.push(
      plateauConfirmed
        ? 'Learning has plateaued — start discreet 8-12 week interview prep while still employed.'
        : 'Reached &gt;= 18m with full cycles (no 2-quarter plateau yet) — start discreet prep if targeting a step-up rung.'
    );
    return { decision: 'START_DISCREET_PREP', warnings, reasons };
  }
  if (plateauConfirmed) {
    reasons.push('Completed full cycles, plateau confirmed, story bank and prep meet readiness bar.');
  } else {
    reasons.push('Reached &gt;= 18m with full cycles (no 2-quarter plateau yet) — optional step-up; story bank and prep meet readiness bar.');
  }
  return { decision: 'READY_TO_INTERVIEW', warnings, reasons };
}

function runUnitTests() {
  const r1 = evaluateMoveTiming({
    tenureMonths: 5, recentJobsIn36Months: 2, stagnantQuarters: 0,
    endToEndCycles: 0, quantifiedStories: 2, prepWeeksCompleted: 2, monthsToMajorMilestone: 0
  });
  assert.equal(r1.decision, 'STAY_AND_BUILD');
  assert.ok(r1.warnings.some((w) =&gt; w.startsWith('JOB_HOPPING_SIGNAL')));

  const r2 = evaluateMoveTiming({
    tenureMonths: 12, recentJobsIn36Months: 1, stagnantQuarters: 0,
    endToEndCycles: 1, quantifiedStories: 5, prepWeeksCompleted: 10, monthsToMajorMilestone: 0
  });
  assert.equal(r2.decision, 'STAY_AND_BUILD');

  const r3 = evaluateMoveTiming({
    tenureMonths: 16, recentJobsIn36Months: 1, stagnantQuarters: 2,
    endToEndCycles: 2, quantifiedStories: 6, prepWeeksCompleted: 10, monthsToMajorMilestone: 1
  });
  assert.equal(r3.decision, 'WAIT_FOR_MILESTONE');

  const r4 = evaluateMoveTiming({
    tenureMonths: 18, recentJobsIn36Months: 1, stagnantQuarters: 2,
    endToEndCycles: 2, quantifiedStories: 3, prepWeeksCompleted: 4, monthsToMajorMilestone: 0
  });
  assert.equal(r4.decision, 'START_DISCREET_PREP');

  const r5 = evaluateMoveTiming({
    tenureMonths: 18, recentJobsIn36Months: 1, stagnantQuarters: 2,
    endToEndCycles: 2, quantifiedStories: 6, prepWeeksCompleted: 12, monthsToMajorMilestone: 0
  });
  assert.equal(r5.decision, 'READY_TO_INTERVIEW');
  assert.equal(r5.warnings.length, 0);
  assert.ok(r5.reasons[0].includes('plateau confirmed'));

  const r6 = evaluateMoveTiming({
    tenureMonths: 10, recentJobsIn36Months: 1, stagnantQuarters: 2,
    endToEndCycles: 1, quantifiedStories: 4, prepWeeksCompleted: 8, monthsToMajorMilestone: 3
  });
  assert.equal(r6.decision, 'READY_TO_INTERVIEW');

  const r7 = evaluateMoveTiming({
    tenureMonths: 24, recentJobsIn36Months: 1, stagnantQuarters: 1,
    endToEndCycles: 3, quantifiedStories: 7, prepWeeksCompleted: 10, monthsToMajorMilestone: 0
  });
  assert.equal(r7.decision, 'READY_TO_INTERVIEW');
  assert.ok(r7.reasons[0].includes('no 2-quarter plateau yet'));
  assert.ok(!r7.reasons[0].includes('plateau confirmed'));
  console.log('Unit tests: OK 7/7');
}

function main() {
  runUnitTests();
  const cases = [
    { label: 'Case A: Impulsive jump at 5m', input: { tenureMonths: 5, recentJobsIn36Months: 2, stagnantQuarters: 0, endToEndCycles: 0, quantifiedStories: 2, prepWeeksCompleted: 2, monthsToMajorMilestone: 0 } },
    { label: 'Case B: 16m + milestone in 1m', input: { tenureMonths: 16, recentJobsIn36Months: 1, stagnantQuarters: 2, endToEndCycles: 2, quantifiedStories: 6, prepWeeksCompleted: 10, monthsToMajorMilestone: 1 } },
    { label: 'Case C: 18m plateau, no prep', input: { tenureMonths: 18, recentJobsIn36Months: 1, stagnantQuarters: 2, endToEndCycles: 2, quantifiedStories: 3, prepWeeksCompleted: 3, monthsToMajorMilestone: 0 } },
    { label: 'Case D: 18m ready for Step 2', input: { tenureMonths: 18, recentJobsIn36Months: 1, stagnantQuarters: 2, endToEndCycles: 2, quantifiedStories: 6, prepWeeksCompleted: 12, monthsToMajorMilestone: 0 } }
  ];

  console.log('&#92;n=== SYNTHETIC CAREER MOVE TIMING AUDIT ===');
  for (const c of cases) {
    const res = evaluateMoveTiming(c.input);
    console.log(&#96;&#36;{c.label.padEnd(30)} -&gt; &#36;{res.decision} (warnings: &#36;{res.warnings.length})&#96;);
    console.log(&#96;  Reason: &#36;{res.reasons[0]}&#96;);
    for (const w of res.warnings) {
      console.log(&#96;  ! &#36;{w}&#96;);
    }
  }

  const N = 20000;
  const t0 = performance.now();
  let readyCount = 0;
  for (let i = 0; i &lt; N; i++) {
    const out = evaluateMoveTiming(cases[i % cases.length].input);
    if (out.decision === 'READY_TO_INTERVIEW') readyCount++;
  }
  const elapsedMs = (performance.now() - t0).toFixed(2);
  console.log(&#96;&#92;nBenchmark: evaluated N=&#36;{N} timing profiles (ready=&#36;{readyCount}) in &#36;{elapsedMs} ms (macOS arm64, Node &#36;{process.version}, single run)&#96;);
}

main();</code></pre>

<div class="out">Unit tests: OK 7/7

=== SYNTHETIC CAREER MOVE TIMING AUDIT ===
Case A: Impulsive jump at 5m   -&gt; STAY_AND_BUILD (warnings: 4)
  Reason: Current tenure or shipped cycle is too short to show deep ownership.
  ! JOB_HOPPING_SIGNAL: &lt;10 months in current role with 2+ jobs in 36 months.
  ! NO_FULL_CYCLE: Finish at least one design -&gt; ship -&gt; operate -&gt; improve cycle first.
  ! THIN_STORY_BANK: Need &gt;= 4 quantified NDA-safe stories before entering loops.
  ! UNDER_PREPARED: Complete &gt;= 8 weeks of timed coding/design/English prep first.
Case B: 16m + milestone in 1m  -&gt; WAIT_FOR_MILESTONE (warnings: 1)
  Reason: Move window is open, but waiting &lt;= 2 months secures a concrete milestone.
  ! NEAR_MILESTONE: Major milestone is &lt;= 2 months away; weigh waiting to capture it.
Case C: 18m plateau, no prep   -&gt; START_DISCREET_PREP (warnings: 2)
  Reason: Learning has plateaued — start discreet 8-12 week interview prep while still employed.
  ! THIN_STORY_BANK: Need &gt;= 4 quantified NDA-safe stories before entering loops.
  ! UNDER_PREPARED: Complete &gt;= 8 weeks of timed coding/design/English prep first.
Case D: 18m ready for Step 2   -&gt; READY_TO_INTERVIEW (warnings: 0)
  Reason: Completed full cycles, plateau confirmed, story bank and prep meet readiness bar.

Benchmark: evaluated N=20000 timing profiles (ready=5000) in 2.25 ms (macOS arm64, Node v26.8.1, single run)</div>

<p><em>(Đo trên máy soạn: macOS arm64, Node v26.8.1, một lần chạy — máy bạn sẽ khác.)</em></p>

<h4>Vì sao chọn đúng nhịp tạo hiệu ứng tích luỹ suốt 4 năm (tính tay + Demo 3 bằng Python/NumPy)</h4>
<p>Để nhìn rõ cái giá của việc nhảy <em>quá dày</em> so với <em>ngồi yên quá lâu</em>, hãy xem một mô hình tổng hợp 48 tháng (ghi rõ: <strong>giả định giảng dạy minh hoạ, không phải thống kê nhân sự hay mức lương thật</strong>). Mỗi lần sang công ty mới bạn tốn khoảng <code>3</code> tháng hoà nhập (onboarding — đọc mã cũ, quen pipeline deploy, giả lập hiệu suất tích luỹ chiều sâu <code>0.35</code>), sau đó vào pha làm chủ sâu với hiệu suất <code>1.00</code> tới tháng thứ <code>15</code>, rồi nếu giữ nguyên một vai trò không đổi thách thức thì hiệu suất học mới giảm dần về sàn <code>0.25</code>. Ngược lại, mỗi lần leo đúng một bậc sẽ tăng hệ số độ khó bài toán tiếp xúc (<code>1.00</code> ở Bậc 1 → <code>1.35</code> ở Bậc 2A Sản phẩm VN → <code>1.70</code> ở Bậc 2B Khu vực).</p>
<ul>
<li><strong>Tính tay cho một chặng 15 tháng ở Bậc 1 (hệ số = <code>1.00</code>):</strong> <code>3 × 0.35 + 12 × 1.00 = 1.05 + 12.00 = 13.05</code> đơn vị chiều sâu, gồm <code>12</code> tháng làm chủ sâu và <code>1</code> chu kỳ năm trọn vẹn.</li>
<li><strong>Tính tay cho một chặng nhảy sớm 6 tháng (hệ số = <code>1.00</code>):</strong> <code>3 × 0.35 + 3 × 1.00 = 1.05 + 3.00 = 4.05</code> đơn vị chiều sâu, <code>0</code> chu kỳ năm trọn vẹn — mất đúng nửa thời gian chỉ để hoà nhập.</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-10-2-san-pham/03-career-growth-compounding.py</span>
<span class="tok-comment"># Mô phỏng tổng hợp 48 tháng so sánh ba chiến lược chọn thời điểm chuyển việc.</span>
<span class="tok-comment"># LƯU Ý: Mô hình minh hoạ giảng dạy tổng hợp — KHÔNG phải số liệu thống kê nhân sự thật.</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)


def simulate_stint(
    months: int,
    env_multiplier: float,
    onboarding_months: int = 3,
    plateau_after_month: int = 15,
) -&gt; tuple[float, int]:
    """Tính tổng đơn vị chiều sâu tổng hợp và số tháng làm chủ sâu trong một chặng."""
    if months &lt;= 0:
        return 0.0, 0
    m_idx = np.arange(1, months + 1, dtype=float)
    eff = np.where(m_idx &lt;= onboarding_months, 0.35, 1.00)
    over = np.maximum(0.0, m_idx - plateau_after_month)
    decayed = np.maximum(0.25, 1.00 - 0.05 * over)
    eff = np.where(m_idx &gt; plateau_after_month, decayed, eff)
    depth = float(np.sum(eff * env_multiplier))
    ownership_months = int(np.sum(m_idx &gt; onboarding_months))
    return depth, ownership_months


def simulate_path(stints: list[tuple[int, float]]) -&gt; dict:
    total_depth = 0.0
    total_own = 0
    total_months = 0
    full_cycles = 0
    for months, mult in stints:
        d, own = simulate_stint(months, mult)
        total_depth += d
        total_own += own
        total_months += months
        if months &gt;= 12:
            full_cycles += months // 12
    return {
        "months": total_months,
        "depth": round(total_depth, 2),
        "ownership_months": total_own,
        "full_cycles": full_cycles,
        "job_switches": max(0, len(stints) - 1),
    }


def run_unit_tests() -&gt; None:
    d1, own1 = simulate_stint(15, 1.0)
    assert np.isclose(d1, 13.05) and own1 == 12
    d2, own2 = simulate_stint(6, 1.0)
    assert np.isclose(d2, 4.05) and own2 == 3
    d3, own3 = simulate_stint(15, 1.35)
    assert np.isclose(d3, 17.6175) and own3 == 12
    d0, own0 = simulate_stint(0, 1.0)
    assert d0 == 0.0 and own0 == 0
    d16, own16 = simulate_stint(16, 1.0)
    assert np.isclose(d16, 14.00) and own16 == 13
    path_c = simulate_path([(15, 1.0), (15, 1.35), (18, 1.70)])
    assert path_c["months"] == 48 and path_c["full_cycles"] == 3 and path_c["job_switches"] == 2
    print("Unit tests: OK 6/6")


def main() -&gt; None:
    run_unit_tests()
    d_15, own_15 = simulate_stint(15, 1.0)
    print("&#92;n=== HAND-WORKED CHECK (One 15-month stint, env_multiplier=1.00) ===")
    print(f"3m onboarding (3 x 0.35 = 1.05) + 12m ownership (12 x 1.00 = 12.00) -&gt; depth={d_15:.2f}, own_m={own_15}")

    plans = [
        ("Plan A: Hop every 6m (8 jobs) ", [(6, 1.0)] * 8),
        ("Plan B: Stay flat 48m (1 job) ", [(48, 1.0)]),
        ("Plan C: Step1-&gt;2A-&gt;2B (3 jobs)", [(15, 1.0), (15, 1.35), (18, 1.70)]),
    ]
    print("&#92;n=== SYNTHETIC 48-MONTH DEPTH COMPARISON (NOT EMPIRICAL DATA) ===")
    print("Strategy                       | Depth | Own Mo | Cycles | Switches | Depth Bar")
    print("-------------------------------+-------+--------+--------+----------+------------------------")
    for label, stints in plans:
        r = simulate_path(stints)
        bar = "#" * int(round(r["depth"] * 0.4))
        print(
            f"{label} | {r['depth']:5.2f} | {r['ownership_months']:4d}m  | "
            f"{r['full_cycles']:6d} | {r['job_switches']:8d} | {bar}"
        )
    print("-------------------------------+-------+--------+--------+----------+------------------------")

    t0 = time.perf_counter()
    for _ in range(1000):
        simulate_path([(15, 1.0), (15, 1.35), (18, 1.70)])
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    print(f"Runtime: 1000 synthetic 48-month simulations in {elapsed_ms:.2f} ms (macOS arm64, Python 3.14, single run)")


if __name__ == "__main__":
    main()</code></pre>

<div class="out">Unit tests: OK 6/6

=== HAND-WORKED CHECK (One 15-month stint, env_multiplier=1.00) ===
3m onboarding (3 x 0.35 = 1.05) + 12m ownership (12 x 1.00 = 12.00) -&gt; depth=13.05, own_m=12

=== SYNTHETIC 48-MONTH DEPTH COMPARISON (NOT EMPIRICAL DATA) ===
Strategy                       | Depth | Own Mo | Cycles | Switches | Depth Bar
-------------------------------+-------+--------+--------+----------+------------------------
Plan A: Hop every 6m (8 jobs)  | 32.40 |   24m  |      0 |        7 | #############
Plan B: Stay flat 48m (1 job)  | 26.55 |   45m  |      4 |        0 | ###########
Plan C: Step1-&gt;2A-&gt;2B (3 jobs) | 57.44 |   39m  |      3 |        2 | #######################
-------------------------------+-------+--------+--------+----------+------------------------
Runtime: 1000 synthetic 48-month simulations in 26.54 ms (macOS arm64, Python 3.14, single run)</div>

<p><em>(Đo trên máy soạn: macOS arm64, Python 3.14.6, NumPy 2.5.2, một lần chạy — máy bạn sẽ khác.)</em> Nhìn kết quả: Plan A nhảy tới 7 lần nhưng hoàn thành <strong>0 chu kỳ năm trọn vẹn</strong>; Plan B ngồi êm 4 năm thì chiều sâu tụt xuống thấp nhất (<code>26.55</code>); còn Plan C chỉ chuyển đúng <strong>2 lần</strong> trong 4 năm, hoàn thành <strong>3 chu kỳ làm chủ trọn vẹn</strong> và đạt <code>57.44</code> đơn vị chiều sâu — đủ đà cho Bậc 3 big tech.</p>

<h3>4. Soi công ty sản phẩm Việt Nam trước khi ký: phân biệt "đội sản phẩm thật" và "xưởng tính năng"</h3>
<p>Trước khi nhận offer Bậc 2A ở Việt Nam — cho nhánh <strong>Backend (Node.js/Java)</strong>, <strong>DevOps/SRE</strong> hay <strong>AI Engineer ứng dụng</strong> — hãy tự kiểm sáu chỉ dấu sức khoẻ kỹ thuật qua tin tuyển dụng và phần hỏi ngược (reverse interview) cuối buổi:</p>
<ul>
<li><strong>CI/CD tự động &amp; tách môi trường rõ ràng:</strong> đội có tách dev, staging và production bài bản (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploy VPS 14.1</a>), hay kỹ sư vẫn SSH thẳng vào máy chủ gõ lệnh khởi động lại tay?</li>
<li><strong>Observability &amp; văn hoá xử lý sự cố:</strong> đội có biết hệ thống lỗi <code>502</code> hoặc chậm truy vấn trước khi khách gọi báo không, và sau sự cố có viết postmortem không đổ lỗi không?</li>
<li><strong>Tiếng nói kỹ sư trong đánh đổi sản phẩm:</strong> kỹ sư có được tham gia bàn bài toán với PM, hay chỉ nhận danh sách giao diện đóng cứng vào sáng thứ Hai?</li>
<li><strong>Kỷ luật review mã &amp; kiểm thử:</strong> PR có bắt buộc test tự động và người duyệt không, hay "làm nhanh" đồng nghĩa với đẩy code chưa test thẳng lên <code>main</code>?</li>
<li><strong>Độ sâu thật theo hướng nghề của bạn:</strong> nếu nhắm AI Engineer, hãy hỏi thẳng tính năng AI của họ có bộ đánh giá (evaluation), trần chi phí và cơ chế dự phòng cổng model (như Minh làm ở notes.example và bạn đã học ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-6-3-llm-app-design">Bài 6.3</a>) hay chỉ là vỏ bọc gọi một API không ai đo?</li>
<li><strong>Người dẫn dắt (mentor/senior) đáng học:</strong> trong đội có ít nhất một anh/chị Senior hoặc Staff mà cách viết tài liệu thiết kế, cách gỡ lỗi có phương pháp (<a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Gỡ lỗi có phương pháp 1.1</a>) hay cách điều phối sự cố khiến bạn thật sự muốn học theo không?</li>
</ul>

<p>Dùng 5 câu hỏi ngược lịch sự nhưng sắc bén dưới đây ở cuối buổi phỏng vấn với quản lý kỹ thuật:</p>

<pre><code class="language-text">=== NĂM CÂU HỎI NGƯỢC ĐỂ NHẬN RA ĐỘI SẢN PHẨM THẬT ===

1. Quy trình deploy &amp; quay lui (rollback):
   "Anh/chị có thể chia sẻ đường đi của một PR từ lúc merge cho tới khi lên production,
    và khi bản phát hành có lỗi thì đội quay lui (rollback) bằng cách nào không ạ?"

2. Làm chủ production &amp; postmortem:
   "Với một sự cố production gần đây đội từng gặp, đội đã phát hiện ra nó thế nào
    và sau đó đã thêm chốt chặn kỹ thuật gì để tránh lặp lại ạ?"

3. Tiếng nói kỹ thuật khi đánh đổi:
   "Khi hạn chót ra tính năng mới va chạm với độ ổn định hoặc nợ kỹ thuật,
    đội kỹ thuật và đội sản phẩm thường thống nhất ưu tiên theo cách nào ạ?"

4. Cách đo tác động (Backend / DevOps / AI):
   "Đội đo lường một tính năng mới — hoặc một luồng AI/LLM — có thành công thật trên
    production bằng những chỉ số nào (độ trễ, tỉ lệ lỗi, chi phí, bộ đánh giá) ạ?"

5. Phạm vi phát triển trong 12–18 tháng:
   "Nếu em làm tốt ở mốc 6 tháng và 12 tháng, phạm vi hệ thống hoặc bài toán khó hơn
    mà em có thể đảm nhận tiếp theo là gì ạ?"</code></pre>

<h3>5. Nếu… thì sao? và góc kẻ xấu / rủi ro đạo đức khi chuyển việc</h3>
<p>Bậc thang sự nghiệp hiếm khi đi thẳng một mạch không vấp. Dưới đây là cách xử lý ba ngã rẽ hay gặp nhất ở Bậc 2:</p>
<ul>
<li><strong>Nếu em nộp Shopee hoặc Grab ngay sau 1 năm ở công ty outsourcing mà bị trượt thì sao?</strong> Đừng hoảng và đừng nghĩ cánh cửa khu vực/big tech đã đóng. Ghi lại ngay trục nào khiến mình yếu nhất, chọn một công ty sản phẩm Việt Nam tốt (Bậc 2A) để tích luỹ 12–18 tháng làm chủ production và số liệu thật, tiếp tục giữ nhịp luyện coding có giờ và nói tiếng Anh (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">Bài 8.3</a>), rồi nộp lại bài bản khi qua thời gian chờ (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Bài 10.3</a>).</li>
<li><strong>Nếu công ty hiện tại đưa counter-offer (tăng lương giữ chân) đúng hôm em báo nghỉ sang công ty sản phẩm thì sao?</strong> Tách rạch ròi tiền với đường cong học tập. Nếu bạn định đi <em>chỉ vì lương</em> trong khi đội cũ vẫn còn nhiều bài toán kiến trúc/vận hành để học, có thể cân nhắc bình tĩnh. Nhưng nếu bạn đi vì đã đụng trần học tập (không có sở hữu sản phẩm, không có tải lớn, không có môi trường tiếng Anh), tăng lương ngắn hạn không phá được cái trần đó — bạn sẽ đánh đổi thêm một năm tăng trưởng quý giá.</li>
<li><strong>Nếu em làm DevOps/Backend ở Bậc 1 nhưng muốn rẽ dần sang AI Engineer ở Bậc 2 thì sao?</strong> Đừng vứt bỏ nền tảng kỹ thuật để quay về xin lại thực tập từ đầu. Hãy nhắm các đội sản phẩm đang xây <strong>hệ thống AI chạy được trong sản phẩm</strong> (AI backend, cổng LLM, pipeline đánh giá, MLOps — phần bạn sẽ học sâu thêm ở <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>). Kỹ năng Node.js/TypeScript, Docker, observability và trần chi phí LLM đã dùng trong một hệ thống chạy được là lợi thế so với ứng viên chỉ chạy notebook thử nghiệm.</li>
</ul>

<h4>Góc kẻ xấu &amp; rủi ro đạo đức: lừa đảo tuyển dụng, bẫy chuỗi cung ứng và đánh cắp tài sản trí tuệ khi chuyển việc</h4>
<p>Giai đoạn chuyển việc là lúc ứng viên dễ chủ quan nhất — và chỉ một sai lầm về bảo mật hay đạo đức nghề nghiệp có thể phá hỏng uy tín nhiều năm:</p>
<ul>
<li><strong>Vì sao công ty sản phẩm coi trọng kỷ luật production (sự cố thật GitLab.com, 31/01/2017):</strong> theo postmortem chính thức của GitLab (<code>about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/</code>), một thao tác xoá nhầm cơ sở dữ liệu trong lúc tải cao cộng với các đường sao lưu chưa được kiểm chứng đã gây gián đoạn lớn — và GitLab giữ được niềm tin cộng đồng nhờ công khai trung thực mọi nguyên nhân gốc cùng quy trình kiểm sao lưu chặt hơn. Các đội sản phẩm nghiêm túc luôn ưu tiên kỹ sư tôn trọng quyền truy cập production, kiểm sao lưu và trung thực tuyệt đối.</li>
<li><strong>Lừa đảo mạo danh recruiter và repo "bài tập về nhà" chứa mã độc:</strong> kẻ xấu thường giả danh nhà tuyển dụng Shopee/Grab qua email miễn phí hoặc tin nhắn lạ, gửi tệp zip hoặc repo Node.js/Python cài sẵn script độc hại đánh cắp khoá SSH, cookie trình duyệt hay token cloud ngay khi bạn chạy <code>npm install</code>. Hãy nhớ bài học thật <strong>chuỗi cung ứng Ultralytics trên PyPI (12/2024)</strong> công bố trên <code>blog.pypi.org</code> (11/12/2024), nơi lỗ hổng workflow CI đã đẩy gói độc hại (<code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code>) tới máy lập trình viên. <strong>Cách phòng:</strong> chỉ tin email từ tên miền chính thức và đối chiếu tin tuyển dụng trên cổng hãng (<code>careers.shopee.vn</code>, <code>careers.shopee.sg</code>, <code>grab.careers</code>); tuyệt đối không chạy kho mã người lạ trực tiếp trên máy chính đang chứa khoá SSH/cloud — luôn đọc <code>package.json</code>/script trước và chạy trong container hoặc máy ảo cô lập.</li>
<li><strong>Tuyệt đối không sao chép mã nguồn, cấu hình hay tài liệu kiến trúc của công ty cũ trước ngày nghỉ:</strong> chép module Terraform, script deploy nội bộ hay dữ liệu khách hàng từ công ty Bậc 1 vào USB/Google Drive cá nhân để "mang sang Bậc 2 tham khảo" là vi phạm NDA và hợp đồng lao động. Các công ty sản phẩm uy tín cấm tuyệt đối việc mang tài sản trí tuệ (IP) công ty cũ vào — bị phát hiện có thể bị chấm dứt hợp đồng ngay lúc thử việc hoặc rắc rối pháp lý.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng laptop/mạng công ty hiện tại để phỏng vấn chỗ mới, hoặc nói xấu công ty cũ để giải thích lý do chuyển việc.</strong> Máy tính doanh nghiệp thường có phần mềm giám sát thiết bị và nhật ký mạng; hãy luôn đặt lịch phỏng vấn vào ngày nghỉ phép hợp lệ trên máy cá nhân và mạng riêng của bạn. Khi được hỏi "Vì sao em muốn rời chỗ cũ?", tuyệt đối không chê bai đội cũ ("bên outsourcing chán lắm không ai quan tâm chất lượng"). Hãy diễn đạt tích cực theo hướng trưởng thành: <em>"Năm đầu ở công ty cũ cho em kỷ luật giao hàng và nền tảng CI/CD vững; giờ em muốn đi trọn vòng đời một sản phẩm thật và trực tiếp chịu trách nhiệm vận hành dưới tải người dùng."</em></p></div>

<h3>6. Ở công ty làm thế nào</h3>
<p>Bên trong công ty sản phẩm Việt Nam, văn phòng khu vực (Shopee, Grab) và các hãng big tech toàn cầu, việc đánh giá ứng viên Bậc 2 tuân theo cơ chế tín hiệu chuẩn hoá chứ không dựa vào cảm tính:</p>
<ul>
<li><strong>Tín hiệu vượt trội hơn số năm thâm niên:</strong> hai năm làm chủ sản phẩm thật (viết đề xuất thiết kế, gỡ lỗi sự cố production, nắm số đo độ trễ và chi phí) thường thắng áp đảo bốn năm chỉ đóng ticket CRUD rời rạc theo yêu cầu có sẵn.</li>
<li><strong>Xếp bậc (Leveling) bám vào phạm vi ảnh hưởng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Bài 1.8</a>):</strong> khi bạn nộp lên Shopee, Grab hoặc big tech, hội đồng phân biệt Junior với Mid / SDE II dựa trên <em>mức độ mơ hồ và phạm vi bạn đã gánh ở Bậc 2</em> — bạn chỉ làm một API nhỏ, làm chủ trọn một dịch vụ, hay dẫn một sáng kiến tăng độ tin cậy liên đội?</li>
<li><strong>Phiếu chấm độc lập dễ dàng phát hiện hồ sơ "nhảy việc nông":</strong> theo triết lý tuyển dụng chuẩn hoá công bố trên các trang chính thức (Google <em>How we hire</em>, Amazon <em>Interviewing at Amazon</em>, Microsoft <em>Hiring tips</em>), mỗi người phỏng vấn nộp phiếu chấm độc lập ngay sau buổi về coding, thiết kế và hành vi. Ba chặng 6 tháng liên tiếp không có kết quả sau phát hành sẽ ngay lập tức hạ tín hiệu về tinh thần làm chủ (<em>Ownership</em>) và năng lực giao kết quả (<em>Deliver Results</em>).</li>
<li><strong>Kiểm tra lý lịch và người tham chiếu (Reference Check) đo sự đàng hoàng:</strong> quản lý ở Bậc 1 và Bậc 2 thường là người được liên hệ khi bạn qua vòng ở bậc tiếp theo (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a>). Nghỉ việc đúng hẹn, viết tài liệu bàn giao rõ ràng biến sếp cũ thành đồng minh dài hạn cho cả sự nghiệp.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<p>Từ vòng Bậc 1 → Bậc 2A, Bậc 2A → Bậc 2B (Shopee/Grab) đến Bậc 2B → Bậc 3 (Big Tech), phỏng vấn viên thường xoáy sâu vào tư duy sản phẩm và động cơ chuyển việc của bạn:</p>
<ul>
<li><strong>Intern / Fresher → Bậc 2A (Công ty sản phẩm Việt Nam):</strong> <em>"Vì sao em muốn chuyển từ môi trường thực tập outsourcing sang đội sản phẩm, và bằng chứng nào cho thấy em xử lý được yêu cầu mơ hồ?"</em>
  <ul>
    <li><strong>Câu trả lời mẫu ngắn:</strong> "Môi trường đầu tiên rèn cho em kỷ luật giao hàng, review mã và CI/CD rất chặt. Em muốn sang đội sản phẩm vì thích cảm giác sống cùng hệ thống sau khi phát hành — theo dõi số liệu thật, xử lý sự cố và tối ưu liên tục. Ngoài giờ làm em tự vận hành <code>notes.example</code> trên VPS 6 GB RAM, nơi những sự cố buộc em phải tự thiết kế chốt chặn từ yêu cầu mở, như thêm smoke-test chặn 404 sau lần bản build cũ dựng dở làm thiếu route, và thêm chốt kiểm ảnh trước khi đẩy sau lần nhầm Dockerfile nền Alpine/musl với engine Prisma bản glibc làm API trả <code>502</code> khoảng bảy phút."</li>
    <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Nếu PM yêu cầu ra mắt tính năng mới vào thứ Sáu nhưng dịch vụ của em chưa có cảnh báo và migration cơ sở dữ liệu khá rủi ro, em sẽ thuyết phục lùi hoặc chia nhỏ thế nào?"</li>
    <li><strong>Lỗi hay gặp:</strong> Chê bai công ty cũ hoặc chỉ nói suông "em muốn học tư duy sản phẩm" mà không đưa được bất kỳ ví dụ chủ động hay dự án chạy thật nào.</li>
  </ul>
</li>
<li><strong>1–2 năm → Bậc 2A / 2B (Backend / DevOps / AI Engineer):</strong> <em>"Kể về một lần em phải cân bằng giữa tốc độ ra tính năng với độ ổn định hoặc chi phí hạ tầng."</em>
  <ul>
    <li><strong>Câu trả lời mẫu ngắn:</strong> "Khi làm các tính năng AI trên <code>notes.example</code>, các tác vụ LLM chạy nền và vòng lặp agent rất dễ đốt ngân sách nếu không có chốt. Thay vì chặn hết tính năng AI hoặc thả nổi chi phí, em gom toàn bộ lời gọi qua một cổng duy nhất phân model theo việc (không theo module), mặc định tắt tác vụ sinh nội dung chạy nền và đặt trần tiền theo ngày hai mức — mức mềm cắt việc chạy nền trước, mức cứng bảo vệ tổng ngân sách — để luồng người dùng tương tác trực tiếp vẫn chạy êm."</li>
    <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Vì sao em phát hiện bảng giá lẻ theo token bị sai lệch trong vòng lặp agent, và em kiểm chứng chi phí thực bằng cách nào?"</li>
    <li><strong>Lỗi hay gặp:</strong> Trả lời kiểu sách giáo khoa ("em sẽ dùng cache và autoscale") mà không gắn vào một đánh đổi thật có hậu quả bạn từng tự đo.</li>
  </ul>
</li>
<li><strong>2–3 năm → Bậc 2B (Vòng khu vực Shopee / Grab):</strong> <em>"Vì sao em rời công ty sản phẩm hiện tại sau [15–18] tháng? Trước khi quyết định đi, em đã hoàn thành trọn vẹn điều gì?"</em>
  <ul>
    <li><strong>Câu trả lời mẫu ngắn:</strong> "Trong [16] tháng qua em đã xây và đưa lên production [điền tính năng/pipeline thật của bạn], trực tiếp xử lý sự cố sau phát hành và cải thiện [chỉ số từ trước sang sau]. Hai quý gần đây lộ trình đội chuyển chủ yếu sang bảo trì nhẹ, ít bài toán mở rộng tải và ít môi trường làm việc bằng tiếng Anh. Em muốn thử sức ở bài toán tải đa quốc gia, quy trình review thiết kế chặt và cộng tác tiếng Anh hằng ngày — đó là lý do em nộp vị trí này trên cổng tuyển dụng chính thức của công ty."</li>
    <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Hãy chỉ ra một quyết định kiến trúc em từng chọn một năm trước trên hệ thống đó mà hôm nay nhìn lại em sẽ làm khác đi, và vì sao?"</li>
    <li><strong>Lỗi hay gặp:</strong> Trả lời "em thấy chán" hoặc "lương thấp quá" mà không chứng minh được mình đã hoàn thành trọn vẹn một vòng đời sản phẩm nào.</li>
  </ul>
</li>
<li><strong>3+ năm → Bậc 3 (Từ Bậc 2B khu vực lên Big Tech toàn cầu):</strong> <em>"Kinh nghiệm vận hành sản phẩm tải lớn cấp khu vực đã thay đổi cách em thiết kế hệ thống và xử lý sự cố như thế nào?"</em>
  <ul>
    <li><strong>Câu trả lời mẫu ngắn:</strong> "Vận hành hệ thống thật dạy em luôn thiết kế sẵn cho lỗi cục bộ và khoanh vùng ảnh hưởng (blast radius) ngay từ đầu. Ngay cả ở quy mô nhỏ trên <code>TaskHub</code>, khi thấy tác vụ agent chạy lâu có thể treo im lặng, em thiết kế cơ chế thuê việc có hạn (<code>lease</code>) kèm <code>heartbeat</code> và bộ quét mỗi 60 giây tự gắn cờ <code>Blocked</code>. Ở quy mô sản phẩm khu vực, em áp dụng đúng tư duy đó qua cảnh báo tốc độ đốt SLO, phát hành từng phần và postmortem không đổ lỗi để một bản build lỗi không bao giờ kéo sập nhiều thị trường."</li>
    <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Kể một bản postmortem em viết mà giả thuyết ban đầu bị sai — dữ liệu nào đã buộc em đổi hướng tìm nguyên nhân gốc?"</li>
    <li><strong>Lỗi hay gặp:</strong> Kể kiến trúc hoành tráng của cả công ty ("bên em có 50 microservice") nhưng không tách rõ quyết định thiết kế, đánh đổi và sự cố nào do <em>chính mình</em> trực tiếp làm chủ.</li>
  </ul>
</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy Demo 1 trên máy bạn: <code>.venv/bin/python chay/pvbt-10-2-san-pham/01-product-readiness-scorer.py</code> (hoặc <code>python3</code> trong venv đã cài <code>numpy</code>) và xác nhận in ra <code>Unit tests: OK 6/6</code> cùng bảng cho thấy hồ sơ P1 học lệch vẫn bị chặn bởi chốt mắt xích yếu dù điểm trung bình cao hơn P2.</li>
<li>Tự chấm trung thực <strong>5 trục hiện tại của chính bạn</strong> (<code>Coding</code>, <code>Product/Ops</code>, <code>Design</code>, <code>English</code>, <code>Stories</code> — thang 0 tới 10) trong một bản sao của <code>01-product-readiness-scorer.py</code>, chạy kiểm tra cho cả <code>step2a</code> và <code>step2b</code>, rồi ghi rõ trục thấp nhất (cổ chai ưu tiên vá trước — kết hợp luyện coding có giờ trên <code>/codelab</code> và luyện nói mỗi ngày theo <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">Bài 8.3</a>).</li>
<li>Chạy Demo 2: <code>node chay/pvbt-10-2-san-pham/02-move-timing-evaluator.mjs</code> và xác nhận <code>Unit tests: OK 7/7</code>. Thử thay dữ liệu thành kịch bản thực tế của chính bạn ở Tháng 12 và Tháng 18 tại công ty outsourcing để thấy cần hoàn tất mốc nào trước khi chuyển.</li>
<li>Chạy Demo 3: <code>.venv/bin/python chay/pvbt-10-2-san-pham/03-career-growth-compounding.py</code> và xác nhận <code>Unit tests: OK 6/6</code>. Thử đổi số tháng dự kiến cho Bậc 1 / Bậc 2A / Bậc 2B của bạn để xem tổng chiều sâu và số chu kỳ trọn vòng thay đổi thế nào.</li>
<li>Chọn <strong>3 công ty sản phẩm Việt Nam có thật</strong> cùng <strong>2 vị trí mục tiêu</strong> trên <code>careers.shopee.vn</code>, <code>careers.shopee.sg</code> hoặc <code>grab.careers</code> đúng nhánh bạn theo (Backend — <a href="/roadmap/backend">/roadmap/backend</a>, DevOps — <a href="/roadmap/devops">/roadmap/devops</a>, hoặc AI Engineer — <a href="/roadmap/ai-engineer">/roadmap/ai-engineer</a>). Lưu danh sách ngắn gồm: vị trí mục tiêu, lỗ hổng kỹ năng cần vá, và 3 câu hỏi ngược từ Mục 4 sẽ hỏi quản lý tuyển dụng.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba chương trình đều pass toàn bộ unit test (<code>OK 6/6</code>, <code>OK 7/7</code>, <code>OK 6/6</code>) trên máy bạn; bạn xác định được đúng 1 cổ chai thấp nhất trên 5 trục của bản thân; và có sẵn danh sách ngắn 5 vị trí/công ty Bậc 2 kèm bộ câu hỏi ngược sẵn sàng cho <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-5-lab">Lab 10</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Product Ownership (Làm chủ sản phẩm)</span><span class="v">Chịu trách nhiệm xuyên suốt vòng đời một dịch vụ hay tính năng sống: thiết kế, phát hành, độ tin cậy, chi phí vận hành và tối ưu sau ra mắt — không chỉ đóng ticket rời.</span></div>
<div class="kv"><span class="k">Feature Factory (Xưởng tính năng)</span><span class="v">Kiểu tổ chức sản phẩm chỉ chạy theo số lượng tính năng ra nhanh nhưng bỏ bê kiểm thử tự động, giám sát production, độ ổn định và nợ kỹ thuật.</span></div>
<div class="kv"><span class="k">Regional Springboard (Bàn đạp khu vực — Bậc 2B)</span><span class="v">Các hãng công nghệ sản phẩm cấp khu vực như Shopee và Grab giúp kỹ sư rèn quy mô tải đa quốc gia, văn hoá RFC/postmortem và tiếng Anh xuyên văn phòng Việt Nam – Singapore.</span></div>
<div class="kv"><span class="k">Weakest-Link Veto (Phủ quyết của mắt xích yếu nhất)</span><span class="v">Cơ chế chấm tuyển chuẩn hoá nơi một trục yếu rõ rệt (như tiếng Anh giao tiếp hoặc thiếu làm chủ hệ thống) có thể đánh trượt dù điểm coding rất cao.</span></div>
<div class="kv"><span class="k">Learning Plateau (Đường cong học tập đi ngang)</span><span class="v">Giai đoạn kéo dài (thường từ hai quý liên tiếp) mà vai trò hiện tại không còn mở rộng chiều sâu kỹ thuật, vận hành hay giao tiếp dù bạn đã chủ động xin bài toán khó hơn.</span></div>
<div class="kv"><span class="k">Job-Hopping Signal (Tín hiệu nhảy việc dày)</span><span class="v">Chuỗi nhiều chặng làm việc ngắn (vd dưới 6–8 tháng mỗi nơi) không có chu kỳ sản phẩm hoàn chỉnh, làm recruiter nghi ngại khả năng gắn bó và tạo kết quả bền vững.</span></div>
<div class="kv"><span class="k">Reverse Interview (Phỏng vấn ngược)</span><span class="v">Bộ câu hỏi có chủ đích bạn hỏi lại quản lý và kỹ sư cuối buổi phỏng vấn để kiểm chứng sức khoẻ kỹ thuật thật của công ty (CI/CD, postmortem, đánh đổi) trước khi nhận offer.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Big tech đánh giá cao kinh nghiệm công ty sản phẩm vì việc tự sống chung với hệ thống production rèn ra bốn tín hiệu khó thay thế: biến bài toán mơ hồ thành kiến trúc, làm chủ độ tin cậy và chi phí thật, bảo trì mã qua nhiều năm, và biết đánh đổi vì người dùng.</li>
<li>Coi Bậc 2 như đường chạy đà hai nấc: <strong>Bậc 2A (công ty sản phẩm Việt Nam khoẻ mạnh)</strong> rèn năng lực làm chủ sản phẩm trọn vòng, còn <strong>Bậc 2B (Shopee/Grab)</strong> cộng thêm quy mô khu vực, văn hoá RFC/postmortem và tiếng Anh xuyên văn phòng Việt Nam – Singapore.</li>
<li>Luôn vá <strong>trục yếu nhất trước</strong>: như Demo 1 chứng minh, ứng viên học lệch coding nhưng yếu tiếng Anh vẫn bị chặn bởi chốt sàn tối thiểu dù điểm trung bình cao hơn người học cân bằng.</li>
<li>Chọn thời điểm chuyển việc bằng tín hiệu khách quan — xong ít nhất một chu kỳ sản phẩm trọn vẹn, xác nhận chững học tập 2 quý, không bỏ rơi cột mốc lớn trong &lt;= 2 tháng và ôn luyện kín 8–12 tuần — tránh cả hai thái cực nhảy mỗi 6 tháng lẫn ngồi yên 4 năm.</li>
<li>Luôn kiểm chứng công ty sản phẩm Việt Nam bằng 5 câu hỏi ngược về deploy, rollback, postmortem và chỉ số đo tác động để không rơi nhầm vào "xưởng tính năng" hỗn loạn.</li>
<li>Giữ sạch uy tín và bảo mật khi chuyển việc: đối chiếu tin tuyển dụng trên cổng chính thức chống lừa đảo, không chạy repo lạ trên máy chính, không bao giờ chép tài sản trí tuệ công ty cũ, và chỉ báo nghỉ đàng hoàng sau khi ký offer bằng văn bản (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a>) để sẵn sàng bước lên Bậc 3 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Bài 10.3</a>).</li>
</ul>

<a class="link-card" href="https://careers.shopee.vn/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers Việt Nam (Cổng tuyển dụng chính thức)</span><span class="lc-sub">Tra cứu trực tiếp các vị trí Backend, DevOps/SRE và Data/AI tại Việt Nam trên cổng hãng thay vì tin danh sách truyền miệng.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers Singapore (Cổng tuyển dụng chính thức)</span><span class="lc-sub">So sánh yêu cầu vị trí kỹ thuật và phạm vi sản phẩm tại trung tâm khu vực Singapore khi lập kế hoạch Bậc 2B.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">🚗</span>
  <span class="lc-body"><span class="lc-title">Grab Careers (Cổng tuyển dụng chính thức)</span><span class="lc-sub">Xem trực tiếp các đội kỹ thuật của Grab tại Việt Nam và Singapore cho các nhánh Backend, hạ tầng và AI/ML.</span></span>
</a>
<a class="link-card" href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">
  <span class="lc-ico">🛂</span>
  <span class="lc-body"><span class="lc-title">Bộ Nhân lực Singapore (MOM) — Employment Pass (Nguồn chính phủ)</span><span class="lc-sub">Điều kiện chính thức để làm việc tại Singapore — luôn tra cứu trực tiếp trang chính phủ khi cân nhắc chuyển vùng.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture (Sách chính thức miễn phí)</span><span class="lc-sub">Chuẩn mực văn hoá phân tích sự cố không đổ lỗi — phẩm chất cốt lõi chung của công ty sản phẩm mạnh và big tech.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Postmortem chính thức của GitLab — Sự cố cơ sở dữ liệu 31/01/2017</span><span class="lc-sub">Bài học kinh điển từ một công ty sản phẩm về kiểm chứng sao lưu, minh bạch sau sự cố và dựng chốt chặn hệ thống.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.3 — Step 3: big tech — applying, referrals, re-applying after rejection|||10.3 — Bậc 3: big tech — nộp đơn, giới thiệu nội bộ, nộp lại sau khi trượt",
      slug: "pvbt-10-3-big-tech",
      type: "LESSON",
      isFreePreview: true,
      description: "Chiến lược Bậc 3 chinh phục big tech: nộp đơn theo đợt có chọn lọc, xin giới thiệu nội bộ đúng quy trình không đốt uy tín, kiểm thời gian chờ nộp lại theo trang chính thức thay vì tin đồn diễn đàn, và biến mỗi lần trượt thành postmortem không đổ lỗi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.3 · The multi-year ladder</span>
<h2>Step 3 at big tech is a multi-cycle campaign — apply in calibrated waves, earn high-trust referrals, verify official re-application rules, and turn every rejection into a blameless postmortem</h2>
<p class="lead">After building enterprise delivery discipline at Step 1 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Lesson 10.1</a>) and product ownership or regional scale at Step 2 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Lesson 10.2</a>), you are ready to step onto <strong>Step 3 — applying to global big tech (Amazon/AWS, Google, Microsoft, Apple, NVIDIA, Meta)</strong>. Unlike applying for a first internship where sending dozens of forms feels productive, big-tech hiring runs on centralized candidate profiles, strict portal rules, high-trust internal referrals, and multi-attempt learning cycles. After this lesson, you will know how to sequence Step-3 application waves without burning requisitions, assemble a verified referral packet audited by a Node.js script, check official re-application policies instead of forum folklore using a local wave planner, and run a blameless personal postmortem backed by a Python/NumPy multi-attempt probability simulation.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/interview-prep/learn?lessonSlug=pv-1-4-linkedin">IT Interview Prep 1.4 (LinkedIn profiles, alumni networking, and student referrals)</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-9-2-sau-phong-van">IT Interview Prep 9.2 (Post-interview thank-you emails, follow-ups, and handling rejection)</a>: setting up a clean LinkedIn profile, connecting with university alumni, sending polite post-interview follow-ups, and managing the first emotional sting of a "No." Earlier in this course, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-6-lay-phong-van">Lesson 1.6</a> covered big-tech ATS resume bullets and initial recruiter outreach, while <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-2-amazon">Lesson 1.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-3-google">Lesson 1.3</a>, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-4-microsoft-apple-nvidia">Lesson 1.4</a> explained each company's official hiring stages. This lesson does <strong>not</strong> repeat those basics — it focuses strictly on <strong>Step-3 campaign execution: high-trust referrals with real production proof, official cooling-off discipline, and systematically upgrading your candidacy between attempts</strong>.</p></div>

<h3>1. Applying at Step 3 — sequence your waves instead of spraying requisitions</h3>
<p><strong>Everyday analogy:</strong> climbing from Base Camp 2 to the summit is not a frantic sprint up ten different ridges at once. Experienced mountaineers watch weather windows, pick one or two well-scouted routes, and pace their push so they still have oxygen and stamina if the first window closes. At Step 3, applying to big tech works the same way: <strong>timing, role precision, and wave sequencing</strong> matter far more than raw submission volume.</p>

<p>When you have 1–3+ years of production experience across Step 1 and Step 2 (plus verifiable systems you run yourself), your application should follow a deliberate four-step campaign:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Lock Track &amp; Level</span><span class="lz-d">Choose one primary track per company — SWE Backend, DevOps/SRE, Cloud Support/SA, or AI/ML Engineer — matched honestly to your real proof (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Lesson 1.8</a>).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Secure Referral First</span><span class="lz-d">Shortlist 1–2 tightly matched Job IDs on the official careers portal, and check referral rules <em>before</em> clicking Submit on the public form.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Sequence Two Waves</span><span class="lz-d">Run Wave 1 (2–3 solid warm-up loops) two to three weeks ahead of Wave 2 (top target companies) so your coding/English rust clears before your highest-priority onsite.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Align Offer Windows</span><span class="lz-d">Keep Wave 2 timelines overlapping within a 2–4 week band so passing multiple loops produces real competing leverage for polite negotiation (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Lesson 9.3</a>).</span></div>
</div>

<p>Notice how radically Step-3 applying differs from a student job hunt:</p>

<table>
<thead>
<tr><th>Dimension</th><th>Early-Career Spray Approach</th><th>Step-3 Big-Tech Campaign</th></tr>
</thead>
<tbody>
<tr><td><strong>Requisitions per company</strong></td><td>Submits 10–15 open roles (Frontend, QA, Data, SRE, Backend) in one weekend.</td><td>Picks <strong>1–2 tightly matched Job IDs</strong> whose required stack and level match concrete production evidence.</td></tr>
<tr><td><strong>Portal vs. referral order</strong></td><td>Applies cold on the portal first, then asks engineers for a referral a week later.</td><td>Verifies the company's referral workflow <em>before</em> applying so the employee's link or internal submission actually attaches.</td></tr>
<tr><td><strong>Interview timing</strong></td><td>Schedules the dream company first while still rusty under a 40-minute English timer.</td><td>Places 2–3 real warm-up loops in Wave 1, fixes recurring habits, then enters Wave 2 at peak sharpness.</td></tr>
<tr><td><strong>Handling a rejection</strong></td><td>Either spirals and quits for two years, or rage-applies to another team two weeks later.</td><td>Confirms the official re-application window with the recruiter, runs a 48-hour blameless postmortem, and closes the diagnosed gap.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — mass-applying to 10+ unrelated Job IDs at the same big-tech company in a single week.</strong> Large tech companies track every submission under one unified ATS (Applicant Tracking System) profile. Applying simultaneously to iOS Engineer, Data Scientist, Solutions Architect, and Core Linux SRE tells recruiters you do not know your own craft — and some portals cap how many active applications you can hold in a rolling window, blocking you from the one role that genuinely fits. Stick to 1–2 closely aligned roles per company per cycle.</p></div>

<h3>2. Asking for referrals the right way at Step 3 — trust, portal order, and the 30-second Referral Dossier</h3>
<p><strong>Everyday analogy:</strong> an internal big-tech referral is not a free coupon code you beg from a stranger in a parking lot. It is closer to <strong>co-signing a bank loan or signing off on a production deployment review</strong>: the employee puts their internal reputation beside your name. On many internal referral forms, employees must explicitly state <em>how closely they worked with you</em> ("shipped production code together" vs. "met briefly online") and write a short endorsement explaining why you fit that specific team or role.</p>

<p>Because relationship depth directly shapes how strongly a referral reads, build and activate your network from the top layer downward rather than spamming strangers at the bottom:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tier 4 · Direct Collaborators (Strongest)</span><span class="lz-v">Former teammates, tech leads, or mentors from an outsourcing firm (Step 1) and your product/regional company (Step 2) who moved to Amazon/AWS, Google, Microsoft, Apple, NVIDIA, or Meta. They can vouch directly for your debugging, ownership, and code quality.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 3 · Technical Peers (Strong)</span><span class="lz-v">Engineers who have read your open-source PRs, technical postmortems, or system write-ups (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">Lesson 10.4</a>) and exchanged real engineering feedback with you.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 2 · Warm Alumni / Community (Moderate)</span><span class="lz-v">school alumni or meetup peers you previously had a genuine 15-minute chat or asynchronous Q&amp;A with — months before asking for any favor.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 1 · Cold Strangers (Weakest)</span><span class="lz-v">Random employees messaged cold with "Hi, refer me please." Most ignore it, and even if someone clicks submit to collect a referral bonus, a zero-context endorsement carries far less weight than a specific recommendation.</span></div>
</div>

<p>When you reach out to a Tier 4, Tier 3, or Tier 2 contact, make their job effortless in <strong>30 seconds</strong>. Follow four non-negotiable Step-3 referral rules:</p>
<ol>
<li><strong>Check portal order before applying:</strong> at many big-tech companies, if your email is already attached to a cold self-application for that Job ID, the employee cannot attach a referral afterward. Always check the portal FAQ or wait for the referrer's official referral invite link before submitting.</li>
<li><strong>Bring 1–2 exact Job IDs and links:</strong> never ask an engineer to "look through my resume and find a matching role for me." Do the matching work yourself on the official careers portal first.</li>
<li><strong>Include a ready-to-paste third-person blurb (30–85 words):</strong> write 3–4 crisp sentences in the third person ("Minh is…", not "I am…") packed with concrete production proof so the referrer can paste and adapt it straight into the internal form.</li>
<li><strong>Offer a zero-guilt opt-out and close the loop later:</strong> always add a line making it comfortable to say no, and send a two-line thank-you update later whether you pass, land an interview, or get rejected — that is how you turn a one-time ask into a lifelong engineering peer.</li>
</ol>

<div class="note-ct">Ground your third-person blurb strictly in verifiable engineering proof rather than hype. For example, from Minh's work on <code>notes.example</code> and <code>TaskHub</code> (combined later with sanitized Step 1 and Step 2 impact): eliminating deploy race conditions (500 schema lag and <code>Exited 137</code> orphan containers) by switching to a single pinned-SHA release script; moving Docker builds off a 6 GB VPS after a 7-minute <code>502</code> Alpine/glibc mismatch and <code>1.8 GB</code> disk crunch; or building a unified multi-provider LLM gateway with 3-provider fallback, a 10-minute <code>401/403</code> circuit breaker, two-tier daily spend caps, and a 60-second lease reaper for AI agent workers. Notice there are zero invented user counts — every detail survives five layers of technical questioning.</div>

<h4>Step-3 English Referral Request Template (warm former teammate or technical peer)</h4>
<pre><code class="language-text">Subject: Quick referral check — SRE / Backend role (Job ID: SRE-2026-771)

Hi Tuan,

Hope your new team in Singapore is going well! Since we worked together on CI/CD release
gates last year, I have been deepening my production backend and Docker/Nginx reliability
work and am now starting my Step-3 big-tech applications.

I spotted Job ID SRE-2026-771 ([official careers URL]) and have NOT applied on the portal
yet in case your referral link needs to go first. If you feel comfortable referring me,
I attached my 1-page English CV and a short blurb below you can edit or paste directly.
Totally fine if you are swamped or prefer not to refer — no pressure at all.

--- Short blurb (optional, feel free to edit) ---
[Invented example. Replace every fact below with work you did yourself.]
Minh is a backend and DevOps/SRE engineer experienced with Node.js, TypeScript,
PostgreSQL, Redis, Nginx, and Docker Compose in production. After a 7-minute 502 outage
from an Alpine/glibc image mismatch and a 1.8 GB VPS disk crunch, he moved builds
off-host, added pre-push checks and 404 smoke tests, and automated weekly disk cleanup.

Thanks either way, Tuan — let me know if you are ever back in HCMC for coffee!
Best,
Minh</code></pre>

<h4>Run it step by step (Demo 1): Step-3 Referral Packet Auditor (Node.js)</h4>
<p>Before you send a referral request, run it through an automated checklist. Run <code>node chay/pvbt-10-3-big-tech/01-referral-packet-auditor.mjs</code> on Node 22+ to test six validation rules (portal order, Job ID focus, relationship warmth, third-person blurb length &amp; metric density, zero-entitlement tone, and polite opt-out):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-10-3-big-tech/01-referral-packet-auditor.mjs</span>
<span class="tok-comment">// Audits Step-3 big-tech referral request packets before you message an engineer.</span>
<span class="tok-comment">// All packets below are SYNTHETIC teaching examples grounded in sample notes.example facts.</span>

const ENTITLEMENT_PHRASES = [
  'please refer me asap',
  'guarantee me an interview',
  'any open role',
  'whatever fits my cv',
  'just submit my resume',
];

const OPT_OUT_SIGNALS = [
  'no worries if',
  'totally fine if',
  'no pressure',
  'completely understand if',
];

function auditReferralPacket(packet) {
  const issues = [];
  const lowerMsg = packet.message.toLowerCase();
  const lowerBlurb = packet.forwardableBlurb.toLowerCase();

  <span class="tok-comment">// 1. Portal order check: applying cold before asking can block a referral link</span>
  if (packet.alreadyAppliedOnPortal &amp;&amp; !packet.confirmedPortalAllowsRetroReferral) {
    issues.push('PORTAL_ORDER: already applied cold without verifying retro-referral rules');
  }

  <span class="tok-comment">// 2. Job ID focus: 1-2 tightly matched Job IDs (never "any role")</span>
  if (!Array.isArray(packet.jobIds) || packet.jobIds.length === 0) {
    issues.push('JOB_ID: missing specific Job ID(s) from the official careers portal');
  } else if (packet.jobIds.length &gt; 2) {
    issues.push('JOB_ID: too many roles (' + packet.jobIds.length + ') — narrow to 1-2 tight fits');
  }

  <span class="tok-comment">// 3. Relationship warmth check</span>
  if (packet.relationship === 'cold_stranger' &amp;&amp; !packet.sharedContext) {
    issues.push('WARMTH: asking a cold stranger with zero prior context or shared thread');
  }

  <span class="tok-comment">// 4. Forwardable blurb: third-person, concise (30-85 words), contains concrete evidence</span>
  const blurbWords = packet.forwardableBlurb.trim() ? packet.forwardableBlurb.trim().split(/&#92;s+/).length : 0;
  if (blurbWords &lt; 30 || blurbWords &gt; 85) {
    issues.push('BLURB_LEN: forwardable blurb is ' + blurbWords + ' words (target 30-85)');
  }
  if (!/&#92;d/.test(packet.forwardableBlurb)) {
    issues.push('EVIDENCE: forwardable blurb lacks any concrete metric, scale, or time bound');
  }
  if (lowerBlurb.startsWith('i ') || lowerBlurb.includes(' i ')) {
    issues.push('PERSON: write the forwardable blurb in third-person so the referrer can paste it directly');
  }

  <span class="tok-comment">// 5. Tone &amp; opt-out check</span>
  for (const phrase of ENTITLEMENT_PHRASES) {
    if (lowerMsg.includes(phrase)) issues.push('TONE: pushy or vague phrase "' + phrase + '"');
  }
  if (!OPT_OUT_SIGNALS.some((sig) =&gt; lowerMsg.includes(sig))) {
    issues.push('OPT_OUT: missing a polite, zero-pressure way for the referrer to decline');
  }

  const verdict = issues.length === 0
    ? 'READY_TO_SEND'
    : issues.some((i) =&gt; i.startsWith('PORTAL_ORDER') || i.startsWith('WARMTH'))
      ? 'BLOCK_FIX_FIRST'
      : 'NEEDS_POLISH';
  return { id: packet.id, blurbWords, issues, verdict };
}</code></pre>

<div class="out">Unit tests: OK 6/6

=== STEP-3 REFERRAL PACKET AUDIT (SYNTHETIC EXAMPLES) ===
PKT-1-COLD-SPRAY | blurb=11w | verdict=BLOCK_FIX_FIRST | issues=9
   - PORTAL_ORDER: already applied cold without verifying retro-referral rules
   - JOB_ID: missing specific Job ID(s) from the official careers portal
   - WARMTH: asking a cold stranger with zero prior context or shared thread
   - BLURB_LEN: forwardable blurb is 11 words (target 30-85)
   - EVIDENCE: forwardable blurb lacks any concrete metric, scale, or time bound
   - PERSON: write the forwardable blurb in third-person so the referrer can paste it directly
   - TONE: pushy or vague phrase "please refer me asap"
   - TONE: pushy or vague phrase "any open role"
   - OPT_OUT: missing a polite, zero-pressure way for the referrer to decline
PKT-2-WARM-NEEDS-POLISH | blurb=20w | verdict=NEEDS_POLISH | issues=5
   - JOB_ID: too many roles (3) — narrow to 1-2 tight fits
   - BLURB_LEN: forwardable blurb is 20 words (target 30-85)
   - EVIDENCE: forwardable blurb lacks any concrete metric, scale, or time bound
   - PERSON: write the forwardable blurb in third-person so the referrer can paste it directly
   - OPT_OUT: missing a polite, zero-pressure way for the referrer to decline
PKT-3-STEP3-STRONG-SRE | blurb=52w | verdict=READY_TO_SEND | issues=0
PKT-4-STEP3-STRONG-AI-APP | blurb=47w | verdict=READY_TO_SEND | issues=0

Benchmark: 10000 packet audits (ready=5000) in 19.24 ms (macOS arm64, Node v26.8.1, single run)</div>

<p><em>(Measured on the authoring machine: macOS arm64, Node v26.8.1, single run — timing on your machine will differ.)</em></p>

<h3>3. Re-applying after rejection — official cooling-off rules vs. forum folklore</h3>
<p><strong>Everyday analogy:</strong> a big-tech <strong>cooling-off period (re-application waiting period)</strong> is like the mandatory retake interval on an engineering or cloud certification exam. It is not a punishment or a permanent blacklist — it exists so you have enough real months to close the technical gap and so five engineers are not pulled off production work to re-interview the exact same skill snapshot two weeks later.</p>

<p>Here is where internet forums mislead thousands of candidates every year. You will constantly see blog posts or anonymous threads claiming rigid universal numbers ("Company X is always exactly 6 months; Company Y is always 12 months; Company Z bans you for 24 months"). <strong>Treat those forum numbers as unverified anecdotes — never as official policy.</strong> In reality, across Amazon/AWS, Google, Microsoft, Apple, NVIDIA, and Meta, re-application eligibility depends on <strong>four variables that change by region and year</strong>:</p>
<ul>
<li><strong>Stage reached:</strong> failing an initial resume screen often carries a different re-application rule (or allows applying to a more aligned role sooner) than failing a full multi-round onsite loop.</li>
<li><strong>Role family and level:</strong> waiting periods for an SDE/SWE onsite loop do not automatically match rules for Cloud Support, Solutions Architect, or a different engineering track.</li>
<li><strong>Company structure (central pool vs. team-based):</strong> centralized hiring loops (like Google or Meta) evaluate against a company-wide bar, whereas team-based hiring (like Apple or Microsoft teams) often scopes evaluations more closely to specific teams or organizations.</li>
<li><strong>Recruiter guidance in writing:</strong> the single most authoritative source for <em>your</em> exact eligibility date is the rejection notice plus a polite email confirmation from your recruiter — paired with the company's official careers FAQ.</li>
</ul>

<table>
<thead>
<tr><th>Company (Official Portal)</th><th>What to verify on the official portal / with your recruiter</th><th>Why forum "fixed month" claims fail</th></tr>
</thead>
<tbody>
<tr><td><strong>Amazon &amp; AWS</strong><br><code>amazon.jobs</code></td><td>Check the official <em>How we hire</em> FAQ and ask your recruiter directly whether a waiting period applies to your role family and region (Amazon retail vs. AWS roles).</td><td>Candidates frequently share wildly different cooldown stories on forums because rules vary by stage (OA vs. full loop), role family, and regional recruiting policy — not one immutable number.</td></tr>
<tr><td><strong>Google</strong><br><code>google.com/about/careers</code></td><td>Check Google's official <em>How we hire</em> portal for active-application limits and confirm your re-application eligibility window with your recruiter after an onsite/HC decision.</td><td>Google updates application-cap and re-application guidance over time; relying on a three-year-old forum post can make you wait too long or apply too early.</td></tr>
<tr><td><strong>Microsoft</strong><br><code>jobs.careers.microsoft.com</code></td><td>Check the official <em>Hiring process</em> portal; because many Microsoft roles hire by organization/team, verify with your recruiter whether another matching team is open or whether a general pause is advised.</td><td>Treating Microsoft as a single rigid global timer ignores team-specific hiring dynamics and current portal rules.</td></tr>
<tr><td><strong>Apple</strong><br><code>apple.com/careers/us/</code></td><td>Check the official careers site; Apple hires directly by team (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-4-microsoft-apple-nvidia">Lesson 1.4</a>), so confirm with your recruiter whether a non-fit on Team A restricts applying to a genuinely different Team B.</td><td>Forum generalizations copied from pool-based companies do not map cleanly onto Apple's team-specific model.</td></tr>
<tr><td><strong>NVIDIA &amp; Meta</strong><br><code>nvidia.com</code> · <code>metacareers.com</code></td><td>Read the official careers FAQ and onsite prep guidance, and ask the recruiter explicitly when you should reconnect with updated production achievements.</td><td>Policy details shift across university recruiting vs. experienced roles and across hiring seasons; written recruiter confirmation beats hearsay every time.</td></tr>
</tbody>
</table>

<h4>Two short English emails that keep the door open after a rejection</h4>
<pre><code class="language-text">--- TEMPLATE A: Reply within 24–48 hours of a big-tech rejection ---
Subject: Re: Interview update — [Role Title] ([Job ID])

Hi [Recruiter Name],

Thank you for letting me know and for coordinating the loop over the past few weeks.
I really enjoyed speaking with the engineering team about [specific technical topic
discussed in the loop].

I know detailed interview feedback cannot always be shared, so no worries if policy
does not allow it — if you are able to share even one high-level area I should focus
on before trying again, I would genuinely appreciate it. Also, could you let me know
when I would be eligible to re-apply under your current guidelines?

Thanks again for your time, and I hope our paths cross again in the future.
Best regards,
Minh

--- TEMPLATE B: Re-engaging the same recruiter months later (after eligibility date) ---
Subject: Reconnecting with updated production work — [Target Track]

Hi [Recruiter Name],

Hope you are doing well! We spoke back in [Month Year] for [Previous Role], and you
mentioned I could reconnect after [confirmed eligibility timeframe].

Since then, I focused specifically on closing the gaps from that loop:
- [Proof 1 — e.g., owned production reliability / API migration with real before/after metric]
- [Proof 2 — e.g., completed 45-minute system design &amp; NALSD mocks and shipped [project]]

I saw [1–2 Job IDs + official links] open on your careers page and would love to be
considered again. I attached my updated 1-page CV — happy to share more whenever
convenient.

Best regards,
Minh</code></pre>

<h4>Run it step by step (Demo 2): Local Re-Application Wave Planner (Node.js)</h4>
<p>Never guess eligibility dates from memory or forum rumors. Run <code>node chay/pvbt-10-3-big-tech/02-cooldown-wave-planner.mjs</code> to track your multi-company applications locally. Notice the critical guardrail built into the code: if <code>recruiterConfirmedCooldownDays</code> is <code>null</code> (unconfirmed), the script <strong>refuses to guess</strong> and outputs <code>CONFIRM_WITH_RECRUITER_OR_OFFICIAL_PORTAL</code>. <em>(All dates and <code>180</code>/<code>365</code>-day inputs below are strictly hypothetical synthetic examples — replace them with the exact date your recruiter confirms in writing.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-10-3-big-tech/02-cooldown-wave-planner.mjs</span>
<span class="tok-comment">// IMPORTANT: All cooldown durations below are HYPOTHETICAL / SYNTHETIC inputs for</span>
<span class="tok-comment">// demonstration — ALWAYS replace them with the exact date confirmed on each company's</span>
<span class="tok-comment">// official careers page or in writing by your recruiter.</span>

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function evaluateReapplyPlan(records, todayIso) {
  const activeByCompany = new Map();
  for (const r of records) {
    if (r.status === 'ACTIVE') {
      activeByCompany.set(r.company, (activeByCompany.get(r.company) || 0) + 1);
    }
  }

  return records.map((r) =&gt; {
    const activeCount = activeByCompany.get(r.company) || 0;
    if (r.status === 'ACTIVE') {
      const flag = activeCount &gt; 2 ? 'WARN_TOO_MANY_ACTIVE_REQS (' + activeCount + ')' : 'IN_PROGRESS';
      return { company: r.company, stage: r.stageReached, eligibleDate: 'N/A (active)', daysRemaining: 0, action: flag };
    }

    <span class="tok-comment">// Re-apply eligibility comes ONLY from recruiter-confirmed days (never guessed)</span>
    if (r.recruiterConfirmedCooldownDays == null) {
      return {
        company: r.company, stage: r.stageReached, eligibleDate: 'UNKNOWN', daysRemaining: null,
        action: 'CONFIRM_WITH_RECRUITER_OR_OFFICIAL_PORTAL',
      };
    }

    const eligibleDate = addDays(r.decisionDate, r.recruiterConfirmedCooldownDays);
    const daysRemaining = daysBetween(todayIso, eligibleDate);
    let action;
    if (daysRemaining &gt; 30) {
      action = 'GAP_FIX_WINDOW (' + r.primaryGap + ') -&gt; warm recruiter ' + addDays(eligibleDate, -21);
    } else if (daysRemaining &gt; 0) {
      action = 'FINAL_MOCK_AND_CV_UPDATE -&gt; re-engage on ' + eligibleDate;
    } else {
      action = 'ELIGIBLE_NOW -&gt; send updated proof packet + confirm referral';
    }
    return { company: r.company, stage: r.stageReached, eligibleDate, daysRemaining, action };
  });
}</code></pre>

<div class="out">Unit tests: OK 6/6

=== STEP-3 RE-APPLICATION WAVE PLANNER (TODAY=2026-12-28, SYNTHETIC WINDOWS) ===
Target-A (Hypothetical Cloud/SDE) | stage=ONSITE_LOOP | eligible=2027-07-15 (199d)
   -&gt; GAP_FIX_WINDOW (System design deep-dive &amp; LP metrics) -&gt; warm recruiter 2027-06-24
Target-B (Hypothetical Search/SWE) | stage=PHONE_SCREEN | eligible=2027-01-06 (9d)
   -&gt; FINAL_MOCK_AND_CV_UPDATE -&gt; re-engage on 2027-01-06
Target-C (Hypothetical Enterprise/SRE) | stage=RESUME_SCREEN | eligible=UNKNOWN (n/a)
   -&gt; CONFIRM_WITH_RECRUITER_OR_OFFICIAL_PORTAL
Target-D (Hypothetical Regional Tech) | stage=OA | eligible=2026-10-28 (-61d)
   -&gt; ELIGIBLE_NOW -&gt; send updated proof packet + confirm referral
Target-E (Hypothetical AI Platform) | stage=TEAM_SCREEN | eligible=N/A (active) (0d)
   -&gt; IN_PROGRESS</div>

<h3>4. Learning from rejection — the Blameless Personal Postmortem and the math of multiple attempts</h3>
<p><strong>Everyday analogy:</strong> treat a big-tech rejection exactly the way Google's SRE Book treats a production outage — with a <strong>Blameless Postmortem</strong> (<code>sre.google/sre-book/postmortem-culture/</code>). When <strong>GitLab.com suffered its famous database outage on January 31, 2017</strong> (documented openly in GitLab's official February 10, 2017 postmortem), the team did not stop at "an engineer made a mistake, feel bad forever." They reconstructed the exact timeline, isolated every contributing system gap (backup verification, prompt clarity, replication checks), and shipped concrete guardrails so the failure could not repeat. Your job after a rejection is identical: <strong>separate your self-worth from your interview pipeline, inspect the exact stage that broke, and ship measurable upgrades before your next wave.</strong></p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Within 48 Hours · Raw Memory Dump (No Self-Blame)</div><div class="lz-nsub">Write down what happened while every detail is fresh: which rounds felt smooth, where you stalled, where you needed hints, which edge cases you missed, and which English or behavioral follow-ups shook your confidence.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Day 3 · Isolate the Failing Stage &amp; Primary Signal</div><div class="lz-nsub">Map the rejection to one or two concrete signal gaps (table below) instead of vague labels like "I am not smart enough" or "the interviewer hated me."</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Months 1–N · Execute a Measurable Gap-Fix Sprint</div><div class="lz-nsub">Attach one verifiable deliverable to each gap — e.g., 24 timed medium/hard sessions on <code>/codelab</code> (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Lesson 2.5</a>), 4 recorded 45-minute design mocks, or 2 new production reliability stories with real before/after numbers.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">T−21 Days · Refresh Proof Packet &amp; Re-engage</div><div class="lz-nsub">Update your 1-page English CV with new Step-2/personal proof, run two scored mock interviews (Chapter 11), and re-engage your recruiter or warm referrer once eligible.</div></div></div>
</div>

<p>Because big-tech companies often send brief, policy-safe rejection notes ("we decided not to move forward at this time"), use the <strong>stage where you stopped</strong> as your primary diagnostic compass:</p>

<table>
<thead>
<tr><th>Where You Stopped</th><th>Most Likely Weak Signal</th><th>Concrete, Measurable Fix Before Re-Applying</th></tr>
</thead>
<tbody>
<tr><td><strong>Resume Screen (no OA / no call)</strong></td><td>Role mismatch, weak quantified impact, unclear level fit, or cold submission lost in high volume.</td><td>Tighten target to 1–2 exact Job IDs, upgrade bullets with real production metrics (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-6-lay-phong-van">Lesson 1.6</a>), and earn a Tier 3–4 referral or public engineering proof (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">Lesson 10.4</a>).</td></tr>
<tr><td><strong>Online Assessment (OA)</strong></td><td>Speed under timer, unhandled edge cases on hidden tests, or I/O &amp; time-limit bugs.</td><td>Run weekly timed 2-problem sessions on <code>/codelab</code> + maintain an error log by bug type (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Lesson 2.5</a>) until you pass hidden edge tests cleanly.</td></tr>
<tr><td><strong>Technical Phone Screen</strong></td><td>Silent coding, jumping to code without clarifying constraints, or missing manual dry-run bugs.</td><td>Record yourself solving 10 medium problems aloud in English under 35 minutes; fix every silent gap longer than 20 seconds (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">Lesson 8.3</a>).</td></tr>
<tr><td><strong>Onsite · Coding</strong></td><td>Solved 1 problem slowly instead of 2 cleanly, needed heavy hints to optimize, or wrote messy untested code.</td><td>Drill pattern recognition (<a href="/courses/dsa-interview">Coding Interview Prep</a>) + Chapter 3 hard patterns; practice explicit dry-runs with boundary inputs.</td></tr>
<tr><td><strong>Onsite · System Design / SRE / ML</strong></td><td>Abstract buzzwords without numbers, weak trade-off justification, or losing control of the 45-minute clock.</td><td>Run 4–6 timed 45-minute mock designs with back-of-the-envelope estimates (Chapter 4), NALSD / live troubleshooting drills (Chapter 5), or ML/LLM evaluation design (Chapter 6).</td></tr>
<tr><td><strong>Onsite · Behavioral</strong></td><td>Vague "we did X" team stories, no verifiable metrics, defensiveness on failures, or weak ownership depth.</td><td>Rebuild your 12-story bank (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Lesson 7.4</a>) using incidents you handled yourself (Minh would use his 502, disk crunch, and LLM spend caps) and rehearse 5-layer "why" probes.</td></tr>
<tr><td><strong>Passed Bar · Team Match Stall</strong></td><td>You cleared the hiring bar, but headcount froze or your stack/preferences were too narrow for open teams.</td><td>Keep recruiter warm, broaden acceptable adjacent tracks (e.g., Backend + Platform/SRE), and maintain active Wave-2 loops elsewhere.</td></tr>
</tbody>
</table>

<h4>1-Page Blameless Interview Postmortem Template (fill within 48 hours)</h4>
<pre><code class="language-text">=== PERSONAL INTERVIEW POSTMORTEM (BLAMELESS) ===
Company / Track / Date:  [Target Company] — Backend / SRE — [YYYY-MM-DD]
Stage Reached:           Onsite Loop (4 rounds) -> Decision: No-Hire
Official Re-apply Rule:  Recruiter confirmed eligible after [YYYY-MM-DD] (do not guess)

1. ROUND-BY-ROUND TIMELINE (FACTS ONLY, NO SELF-INSULTS):
   - Coding 1: Solved in 28 min, caught empty-array bug on dry-run. (Strong)
   - Coding 2: Clarified late; coded O(n^2) first, ran out of time finishing O(n log n). (Weak)
   - System Design: Drew high-level diagram fine, froze when asked for QPS/storage math. (Weak)
   - Behavioral: Told notes.example 10/03/2026 502 story clearly with sample guardrails. (Strong)

2. ROOT CAUSES (TOP 2 SYSTEM GAPS, NOT PERSONALITY FLAWS):
   - Gap A: Did not budget 5 minutes upfront for complexity &amp; constraints in Coding 2.
   - Gap B: Skipped back-of-the-envelope storage/QPS math in System Design practice.

3. MEASURABLE ACTION ITEMS BEFORE NEXT WAVE:
   - [ ] Complete 20 timed 35-min medium/hard coding drills on /codelab; log every miss.
   - [ ] Run 4 timed 45-min System Design / NALSD mocks with explicit QPS &amp; disk math.
   - [ ] Ship 1 new verifiable reliability improvement at work + update 1-page English CV.
   - [ ] Calendar reminder on [T - 21 days]: send Template B with new proof to recruiter.</code></pre>

<h4>The simple math behind why re-applying after a postmortem works (hand calculation + NumPy)</h4>
<p>Many candidates treat one big-tech rejection as permanent proof they do not belong. Simple probability shows why that emotional conclusion is mathematically wrong — and also reveals why <strong>blindly re-applying without fixing gaps</strong> underperforms a disciplined postmortem:</p>
<ul>
<li><strong>Plain-English rule:</strong> if each independent interview cycle has pass probability <code>p</code>, then the chance of failing one cycle is <code>(1 − p)</code>. Failing <code>k</code> independent cycles in a row has probability <code>(1 − p)<sup>k</sup></code>, so the probability of earning <strong>at least one offer</strong> across <code>k</code> cycles is <code>1 − (1 − p)<sup>k</sup></code>. If a postmortem raises your pass probability across attempts from <code>p<sub>1</sub></code> to <code>p<sub>2</sub></code> to <code>p<sub>3</sub></code>, the chance of earning at least one offer is <code>1 − (1 − p<sub>1</sub>)(1 − p<sub>2</sub>)(1 − p<sub>3</sub>)</code>.</li>
<li><strong>Small hand-worked example (hypothetical teaching numbers — NOT real acceptance rates of any company):</strong>
  <ul>
    <li><em>Flat probability <code>p = 0.25</code> across 1, 2, and 3 cycles:</em>
      1 try ⇒ <code>25.00%</code>;
      2 tries ⇒ <code>1 − 0.75² = 1 − 0.5625 = 0.4375 = 43.75%</code>;
      3 tries ⇒ <code>1 − 0.75³ = 1 − 0.421875 = 0.578125 ≈ 57.81%</code>.</li>
    <li><em>Postmortem-upgraded trajectory <code>[0.20, 0.35, 0.50]</code> across 3 cycles:</em>
      chance of failing all three = <code>0.80 × 0.65 × 0.50 = 0.2600</code> ⇒ chance of earning <strong>at least one offer</strong> = <code>1 − 0.2600 = 0.7400 = 74.00%</code>!</li>
  </ul>
</li>
</ul>

<h4>Run it step by step (Demo 3): Multi-Attempt Re-Application Simulator (Python + NumPy)</h4>
<p>Run <code>.venv/bin/python chay/pvbt-10-3-big-tech/03-reapply-probability-sim.py</code> (or <code>python3</code> with <code>numpy</code> on Python 3.11+). It checks the exact hand arithmetic and simulates <code>50,000</code> synthetic Step-3 candidates (<code>seed=42</code>) comparing three post-rejection strategies:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-10-3-big-tech/03-reapply-probability-sim.py</span>
<span class="tok-comment"># NOTE: All probabilities (0.20, 0.25, 0.35, 0.50) are HYPOTHETICAL teaching inputs</span>
<span class="tok-comment"># to illustrate compounding improvement vs blind re-applying — NOT real pass rates.</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)


def exact_at_least_one(probs: np.ndarray) -&gt; float:
    """Exact P(&gt;= 1 offer) across independent attempts: 1 - prod(1 - p_i)."""
    return float(1.0 - np.prod(1.0 - probs))


def simulate_strategy(probs: np.ndarray, n_candidates: int, seed: int = 42) -&gt; dict:
    """Simulate n_candidates running up to len(probs) attempts; stop on first offer."""
    rng = np.random.default_rng(seed)
    k = probs.size
    draws = rng.random((n_candidates, k))
    passed = draws &lt; probs[None, :]
    got_offer = np.any(passed, axis=1)
    first_pass_idx = np.argmax(passed, axis=1) + 1
    attempts_used = np.where(got_offer, first_pass_idx, k)
    return {
        "exact_pct": exact_at_least_one(probs) * 100.0,
        "sim_pct": float(np.mean(got_offer)) * 100.0,
        "avg_attempts": float(np.mean(attempts_used)),
    }</code></pre>

<div class="out">Unit tests: OK 6/6

=== HAND-WORKED FORMULA CHECK (SYNTHETIC PROBABILITIES) ===
1 try at p=0.25                -&gt; exact P(&gt;=1 offer) =  25.00%
2 tries at flat p=0.25         -&gt; exact P(&gt;=1 offer) =  43.75%
3 tries at flat p=0.25         -&gt; exact P(&gt;=1 offer) =  57.81%
3 tries upgraded [0.20,0.35,0.50] -&gt; exact P(&gt;=1 offer) =  74.00%

=== SYNTHETIC MONTE CARLO (50000 CANDIDATES, SEED=42) ===
Strategy                                       | Exact   | Sim     | Avg Tries | Bar
-----------------------------------------------+---------+---------+-----------+----------------------
A. Give up after 1st rejection [0.20]          |  20.00% |  19.96% |      1.00 | #####
B. Blind re-apply, no fixes [0.20, 0.20, 0.20] |  48.80% |  49.07% |      2.43 | ############
C. Postmortem + gap-fix [0.20, 0.35, 0.50]     |  74.00% |  74.20% |      2.32 | ###################
-----------------------------------------------+---------+---------+-----------+----------------------
Runtime: 3 strategies x 50000 candidates in 17.78 ms (macOS arm64, Python 3.14, single run)</div>

<p>Look closely at two columns in that output: Strategy C (Blameless Postmortem + gap-fix) jumps from <code>49.07%</code> to <code>74.20%</code> <strong>while taking fewer average attempts</strong> (<code>2.32</code> vs. <code>2.43</code>) than blind re-applying. <em>(Measured on the authoring machine: macOS arm64, Python 3.14.6, NumPy 2.5.2, single run — timing on your machine will differ.)</em></p>

<h3>5. What if…? scenarios and the bad-actor / scam angle</h3>
<p>Real Step-3 campaigns rarely run smoothly on the first try. Here is how to handle the three most common curves without losing composure:</p>
<ul>
<li><strong>What if I have zero friends or school alumni working at my target big-tech company?</strong> Do not spam cold strangers with "refer me." Instead, run two parallel lanes: (1) apply cleanly with a sharp 1-page English CV + polite recruiter message (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-6-lay-phong-van">Lesson 1.6</a>) to 1–2 exact Job IDs — many engineers pass into big tech through direct portal or recruiter sourcing; and (2) over the next 6–12 months, build genuine technical proximity through public postmortems, open-source contributions, and thoughtful discussions (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">Lesson 10.4</a>) so your next wave has real Tier 3 peers.</li>
<li><strong>What if the recruiter ghosts me after an onsite or gives zero specific feedback?</strong> Send one polite check-in 5–7 business days after the promised date, and a second brief check-in 7 days after that; then move your focus to other active waves. Remember that legal/HR policy at many global companies prohibits recruiters from sharing itemized round scores — do not argue or demand a rubric copy. Rely on your own 48-hour blameless postmortem instead.</li>
<li><strong>What if I get rejected by my dream company twice, or get down-leveled instead of rejected?</strong> First, examine whether the same root gap caused both rejections (e.g., system design depth or English clarity under pressure) and consider doing paid mock loops or peer mocks (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Lesson 12.2</a>) for honest outside calibration. Second, if you are offered a <strong>down-level</strong> (for example, entry-level instead of mid-level — see <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Lesson 1.8</a>), compare the total compensation, equity, and growth ceiling calmly against staying 12 more months at Step 2 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Lesson 10.2</a>) to apply again at the higher level.</li>
</ul>

<h4>Bad-actor &amp; scam angle: shortcuts that get Step-3 candidates blacklisted or compromised</h4>
<p>Rejection hurts, and eager Step-3 candidates are prime targets for dishonest brokers and phishing campaigns. Know these three traps before you ever encounter them:</p>
<ul>
<li><strong>Paid "guaranteed referral" brokers:</strong> websites and social accounts selling big-tech referrals for money violate internal referral ethics policies. Employees caught selling referrals face termination, and associated candidate accounts can be permanently flagged — plus you hand your full resume, phone number, and employment history to an unaccountable third party.</li>
<li><strong>Creating duplicate emails to bypass a cooling-off period:</strong> some forums suggest applying again next month under a brand-new Gmail address or slightly altered name. Modern ATS platforms deduplicate profiles by phone number, LinkedIn/GitHub URLs, and work history — and even if a duplicate slips past screening, background checks (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Lesson 9.4</a>) catch it. Deliberately evading a policy turns a normal waiting period into an integrity red flag.</li>
<li><strong>Malicious "fast-track take-home repo" phishing:</strong> attackers impersonate big-tech recruiters offering a "skip-cooldown assessment" via a private Git repository or npm/Python package you must run locally. Remember the real <strong>Ultralytics PyPI supply-chain attack (December 2024)</strong> analyzed on PyPI's official security blog (<code>blog.pypi.org</code>, Dec 11, 2024), where compromised CI/CD workflows and tokens shipped malicious package versions (<code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code>), and Minh's isolation lesson on <code>notes.example</code> (<strong>02/05/2026</strong>, when local dev runs with real R2 keys left <strong>64 test files</strong> on production storage). Verify every recruiter's official corporate email domain, check that the Job ID exists on the official portal, and never execute untrusted code on a host that holds your SSH keys, cloud tokens, or real <code>.env</code> files.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — paying for a referral or using a second email address to dodge a cooling-off period.</strong> A cooling-off period is temporary; an integrity flag inside a company's ATS can follow your profile for years. Wait out the official window honestly, invest those months into shipping stronger production proof at Step 2, and re-enter through the front door with your reputation intact.</p></div>

<h3>6. How it works at companies</h3>
<p>Understanding what happens inside a big-tech recruiting pipeline removes 90% of the anxiety around referrals and re-applications:</p>
<ul>
<li><strong>What a referral actually unlocks (and what it does not):</strong> on official processes like Amazon's <em>How we hire</em>, Google's <em>How we hire</em>, and Microsoft's <em>Hiring process</em>, a strong referral typically helps your resume get a careful human review rather than vanishing in a massive queue — and occasionally speeds up recruiter outreach. It does <strong>not</strong> lower the coding, system design, SRE/ML, or behavioral bar, and your referrer is never placed on your interview panel to prevent bias.</li>
<li><strong>Why ATS history can help a disciplined re-applicant:</strong> recruiters can usually see that you interviewed before and whether you were a "close miss" (strong in three rounds, slightly short in one). When you reconnect after the waiting window with crisp evidence that you specifically fixed that weak area, recruiters frequently <em>welcome</em> you back — converting a strong past finalist is faster and lower-risk than sourcing an unknown stranger.</li>
<li><strong>Why feedback stays brief:</strong> across thousands of global loops, companies restrict detailed written scorecards for legal consistency and to protect interviewer candor. Silence or a template email rarely means you did horribly — it is standard corporate compliance.</li>
</ul>

<h3>7. What interviewers will ask</h3>
<p>When you enter a big-tech loop via a referral or on a second attempt, recruiters and hiring managers often ask pointed questions about your motivation, preparation, and growth since last time:</p>
<ul>
<li><strong>Intern / Fresher (Step 1 → early big-tech internship or new-grad retry):</strong> <em>"I see you applied for our internship last year and did not advance — what changed between then and today?"</em>
  <ul>
    <li><strong>Short model answer:</strong> "Last year I had only school projects and struggled with timed edge cases on the OA. Over the past year I completed my OJT delivery cycle, hardened my own production platform <code>notes.example</code> with automated smoke tests and pinned-SHA deploys after sample outages, and ran weekly timed coding sessions with an error log so I now dry-run boundary cases before submitting."</li>
    <li><strong>Follow-up "why" probe:</strong> "Which specific bug or mistake from last year's attempt taught you the most, and how did you verify it no longer happens?"</li>
    <li><strong>Common mistake:</strong> Blaming the previous OA ("the questions were unfair / the platform glitched") or saying "I just did more LeetCode" with zero concrete engineering growth.</li>
  </ul>
</li>
<li><strong>Junior (1–2 years, referred by an engineer):</strong> <em>"How do you know [Referrer Name], and why did you pick this specific role ID?"</em>
  <ul>
    <li><strong>Short model answer:</strong> "Minh and I shipped backend services together for over a year at my previous team — he reviewed my Docker and API reliability changes. When I saw Job ID [X] focusing on high-availability Node.js/Linux services, I asked him about the team's on-call culture first and confirmed the scope matched the operational work I enjoy most."</li>
    <li><strong>Follow-up "why" probe:</strong> "What part of this team's technical stack or problem space would be your steepest learning curve in the first 90 days?"</li>
    <li><strong>Common mistake:</strong> Saying "I don't really know them, they just accepted my LinkedIn request and referred me," which instantly weakens the referral's credibility.</li>
  </ul>
</li>
<li><strong>Mid-level (2–3 years, re-applying after a past onsite rejection):</strong> <em>"Tell me about a time you received a tough rejection or critical technical setback and systematically improved your performance afterward."</em>
  <ul>
    <li><strong>Short model answer:</strong> "After an earlier big-tech onsite where I stalled on capacity estimates during system design, I wrote a blameless postmortem within 48 hours just like we do for production incidents. Over the next nine months I practiced back-of-the-envelope QPS/storage math across six mock designs and led a production refactor adding a circuit breaker and two-tier spend caps on my LLM gateway, measuring latency and failure recovery directly."</li>
    <li><strong>Follow-up "why" probe:</strong> "How did you measure whether your design communication actually improved before stepping into another real loop?"</li>
    <li><strong>Common mistake:</strong> Getting defensive about the past rejection or giving an overly polished "my weakness is working too hard" cliché instead of a real, verifiable improvement loop.</li>
  </ul>
</li>
<li><strong>Senior / Experienced (3+ years, multi-company wave &amp; team fit):</strong> <em>"You are interviewing with several big-tech companies right now — why is this specific team and timing right for you?"</em>
  <ul>
    <li><strong>Short model answer:</strong> "I sequenced my applications around two areas where I have production ownership: distributed reliability and AI application infrastructure. What stands out about your team is owning both the serving layer and operational guardrails end-to-end, which aligns directly with my long-term track rather than just chasing a brand name."</li>
    <li><strong>Follow-up "why" probe:</strong> "If you receive multiple offers in this wave, what technical and team criteria will actually drive your final decision?"</li>
    <li><strong>Common mistake:</strong> Sounding evasive about interviewing elsewhere, or bragging arrogantly about other loops instead of explaining clear role-fit criteria.</li>
  </ul>
</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run Demo 1 on your machine: <code>node chay/pvbt-10-3-big-tech/01-referral-packet-auditor.mjs</code> and verify <code>Unit tests: OK 6/6</code> plus all four sample verdicts (<code>BLOCK_FIX_FIRST</code>, <code>NEEDS_POLISH</code>, <code>READY_TO_SEND</code>, <code>READY_TO_SEND</code>).</li>
<li>Draft your own Step-3 referral request (message + 3rd-person forwardable blurb of 30–85 words using real verified proof from <code>notes.example</code>, <code>TaskHub</code>, or <code>LabFlow</code>) for <strong>one</strong> real open Job ID from an official big-tech careers portal, and pass it through <code>auditReferralPacket()</code> in <code>chay/pvbt-10-3-big-tech/01-referral-packet-auditor.mjs</code> until it returns <code>READY_TO_SEND | issues=0</code>.</li>
<li>Run Demo 2: <code>node chay/pvbt-10-3-big-tech/02-cooldown-wave-planner.mjs</code> and confirm <code>Unit tests: OK 6/6</code>. Notice how <code>Target-C</code> (with <code>recruiterConfirmedCooldownDays: null</code>) outputs <code>CONFIRM_WITH_RECRUITER_OR_OFFICIAL_PORTAL</code> instead of guessing a forum number.</li>
<li>Run Demo 3: <code>.venv/bin/python chay/pvbt-10-3-big-tech/03-reapply-probability-sim.py</code> (or <code>python3</code> with <code>numpy</code>) and verify <code>Unit tests: OK 6/6</code> plus the hand-worked numbers (<code>25.00%</code>, <code>43.75%</code>, <code>57.81%</code>, <code>74.00%</code>) and Monte Carlo comparison.</li>
<li>Create a local Markdown file <code>interview-postmortem-template.md</code> using the 1-page template from Section 4, and fill out a practice retrospective for your most recent real or mock interview (or a recent timed <code>/codelab</code> session) with two root-cause gaps and two measurable action items.</li>
</ol>
<p><strong>Done when:</strong> All three scripts print <code>Unit tests: OK 6/6</code> on your machine; your personal referral packet passes <code>auditReferralPacket()</code> with <code>READY_TO_SEND | issues=0</code>; and you have a saved 1-page blameless postmortem template ready before your next real or mock loop.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Referral Packet</span><span class="v">A 30-second self-contained kit (1–2 exact Job IDs, tailored 1-page CV, third-person blurb with proof, and polite opt-out) that lets an employee refer you effortlessly.</span></div>
<div class="kv"><span class="k">Portal Order Rule</span><span class="v">Checking whether a company requires submitting via an employee's referral link <em>before</em> applying on the public portal so your referral is not disqualified.</span></div>
<div class="kv"><span class="k">Cooling-Off Period</span><span class="v">The waiting window after a rejection before you can re-apply to a similar role; varies by company, stage reached, role family, and region — always verify officially.</span></div>
<div class="kv"><span class="k">Application Wave</span><span class="v">Grouping applications into calibrated phases (Wave 1 warm-ups → Wave 2 top targets) to shake off interview rust and align competing offer timelines.</span></div>
<div class="kv"><span class="k">Blameless Postmortem</span><span class="v">An objective post-rejection review modeled on SRE incident culture that isolates failing interview signals and sets measurable fixes instead of self-blame.</span></div>
<div class="kv"><span class="k">ATS Candidate History</span><span class="v">The unified record inside a company's Applicant Tracking System linking your past applications, loop outcomes, and recruiter notes across cycles.</span></div>
<div class="kv"><span class="k">Down-Leveling</span><span class="v">Receiving an offer one level below the level you interviewed for when coding/potential is strong but scope or system-design signals match the earlier level.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Treat Step 3 as a <strong>calibrated multi-wave campaign</strong>: lock one clear track per company, shortlist 1–2 exact Job IDs instead of spraying 10+ unrelated roles, and run warm-up loops before your dream targets.</li>
<li>Earn <strong>high-trust referrals</strong> from Tier 4/3/2 contacts (former teammates, technical peers, warm alumni), verify the portal order before clicking Submit, and send a 30-second packet with a third-person blurb and zero-pressure opt-out.</li>
<li>Never trust anonymous forum claims about fixed cooling-off months — check each company's official careers portal and confirm your exact re-application eligibility date <strong>in writing from your recruiter</strong>.</li>
<li>Within 48 hours of any rejection, write a <strong>blameless personal postmortem</strong> (inspired by Google's SRE culture and GitLab's Jan 31, 2017 public postmortem) to isolate which stage failed and attach measurable fixes.</li>
<li>Simple multi-attempt probability shows why disciplined re-applicants win: fixing diagnosed gaps between cycles compounds your odds far faster — and with fewer attempts — than giving up after one "No" or blindly re-applying.</li>
<li>Never buy paid referrals, create duplicate emails to dodge a waiting window, or run untrusted "fast-track" code repositories on a machine holding real credentials; next, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">Lesson 10.4</a> shows how a public track record makes recruiters and peers come to you.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How We Hire (Official)</span><span class="lc-sub">Official Amazon hiring overview and application guidance — always verify current portal rules and re-application guidance here before submitting.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire (Official)</span><span class="lc-sub">Official explanation of Google's structured application, review, and hiring process, including guidance on applying selectively to matching roles.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Process (Official)</span><span class="lc-sub">Official walkthrough of Microsoft's application, screening, and interview stages so you align referrals and follow-ups with current policy.</span></span>
</a>
<a class="link-card" href="https://www.apple.com/careers/us/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apple Careers (Official Portal)</span><span class="lc-sub">Official team-based roles portal at Apple — useful for confirming exact Job IDs and understanding team-scoped hiring before asking for a referral.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep (Official)</span><span class="lc-sub">Meta's page about its software engineer onsite, with a link to the full interview guide.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture (Official Free Book)</span><span class="lc-sub">The blameless postmortem framework adapted in Section 4 to turn an interview rejection into concrete, ego-free engineering upgrades.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Postmortem — Database Outage of Jan 31, 2017</span><span class="lc-sub">A gold-standard real-world postmortem showing how timelines, root causes, and concrete guardrails replace self-blame after a major setback.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">PyPI Security Blog — Ultralytics Supply-Chain Attack Analysis (Dec 2024)</span><span class="lc-sub">Real supply-chain incident illustrating why you must never run untrusted "fast-track take-home" code or packages on a machine with real credentials.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.3 · Bậc thang nhiều năm</span>
<h2>Bậc 3 ở big tech là chiến dịch nhiều lượt — nộp đơn theo đợt có tính toán, xin giới thiệu nội bộ đáng tin, kiểm quy định nộp lại chính thức và biến mỗi lần trượt thành một postmortem không đổ lỗi</h2>
<p class="lead">Sau khi rèn kỷ luật giao hàng doanh nghiệp ở Bậc 1 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Bài 10.1</a>) và làm chủ sản phẩm hoặc quy mô khu vực ở Bậc 2 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Bài 10.2</a>), bạn đã sẵn sàng bước lên <strong>Bậc 3 — ứng tuyển vào big tech toàn cầu (Amazon/AWS, Google, Microsoft, Apple, NVIDIA, Meta)</strong>. Khác với lần đầu đi xin thực tập khi gửi vài chục đơn nghe có vẻ chăm chỉ, tuyển dụng big tech chạy trên hồ sơ ứng viên tập trung, quy định cổng chặt chẽ, giới thiệu nội bộ dựa trên uy tín thật và chu kỳ học qua nhiều lần thử. Học xong bài này, bạn sẽ biết cách chia đợt nộp đơn Bậc 3 mà không tự đốt cơ hội, chuẩn bị bộ hồ sơ xin giới thiệu nội bộ được kiểm tự động bằng Node.js, tra quy định thời gian chờ nộp lại theo trang chính thức thay vì tin đồn diễn đàn bằng công cụ lập kế hoạch cục bộ, và viết postmortem không đổ lỗi sau lần trượt kèm mô phỏng xác suất nhiều lượt bằng Python/NumPy.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-1-4-linkedin">IT Interview Prep 1.4 (LinkedIn cho sinh viên: hồ sơ, kết nối cựu sinh viên, xin giới thiệu cơ bản)</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-9-2-sau-phong-van">IT Interview Prep 9.2 (Sau phỏng vấn: email cảm ơn, hỏi tiếp và đối diện lời từ chối)</a>: cách dựng hồ sơ LinkedIn sạch, nhắn tin kết nối anh chị khoá trên, gửi thư cảm ơn sau buổi phỏng vấn và giữ bình tĩnh trước lời từ chối đầu tiên. Trước đó trong khoá này, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-6-lay-phong-van">Bài 1.6</a> đã đi sâu vào gạch đầu dòng CV tiếng Anh chuẩn ATS và nhắn recruiter lần đầu, còn <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-2-amazon">Bài 1.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-3-google">Bài 1.3</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-4-microsoft-apple-nvidia">Bài 1.4</a> đã phân tích quy trình chính thức của từng hãng. Bài này <strong>không</strong> giảng lại phần nền đó — mà tập trung hoàn toàn vào <strong>thực chiến Bậc 3: xin giới thiệu nội bộ có trọng lượng khi đã có sản phẩm thật, kỷ luật thời gian chờ nộp lại theo nguồn chính thức và cách nâng cấp hồ sơ có hệ thống giữa các lần nộp</strong>.</p></div>

<h3>1. Nộp đơn ở Bậc 3 — chia đợt có tính toán thay vì rải hàng chục vị trí</h3>
<p><strong>Liên tưởng đời thường:</strong> từ Trạm cơ sở 2 đánh lên đỉnh núi không phải là chạy tán loạn cùng lúc lên mười sườn dốc khác nhau. Người leo núi kinh nghiệm canh cửa sổ thời tiết, chọn một hoặc hai tuyến đã trinh sát kỹ, và chia nhịp để nếu đợt gió đầu buộc phải quay xuống, họ vẫn còn đủ sức lực và bình dưỡng khí cho lượt lên đỉnh kế tiếp. Nộp đơn Bậc 3 vào big tech cũng hệt như vậy: <strong>thời điểm, độ khớp vị trí và thứ tự chia đợt (wave sequencing)</strong> quan trọng hơn gấp nhiều lần số lượng đơn nộp.</p>

<p>Khi bạn đã có 1–3+ năm kinh nghiệm sản xuất qua Bậc 1 và Bậc 2 (cộng thêm hệ thống bạn tự vận hành), chiến dịch nộp đơn Bậc 3 nên đi đúng 4 bước:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chốt ngạch &amp; cấp bậc</span><span class="lz-d">Chọn đúng một ngạch chủ lực cho mỗi hãng — SWE Backend, DevOps/SRE, Cloud Support/SA hoặc AI/ML Engineer — khớp trung thực với bằng chứng thật của bạn (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Bài 1.8</a>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm referral trước khi nộp</span><span class="lz-d">Chốt 1–2 mã tuyển dụng (Job ID) khớp nhất trên cổng chính thức và kiểm quy định giới thiệu nội bộ <em>trước khi</em> tự bấm Submit trên trang công khai.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chia làm hai đợt (Waves)</span><span class="lz-d">Chạy Đợt 1 (2–3 vòng làm nóng thực chiến) trước Đợt 2 (các hãng mơ ước nhất) khoảng 2–3 tuần để gỡ sạch độ cứng khi code và nói tiếng Anh có bấm giờ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gom mốc offer song song</span><span class="lz-d">Giữ các vòng Đợt 2 diễn ra gần nhau trong khoảng 2–4 tuần để nếu đỗ từ 2 hãng trở lên, bạn có dữ kiện thực tế để thương lượng lịch sự (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Bài 9.3</a>).</span></div>
</div>

<p>Hãy nhìn thẳng sự khác biệt giữa kiểu rải đơn thời mới ra trường và chiến dịch Bậc 3 có kỷ luật:</p>

<table>
<thead>
<tr><th>Khía cạnh</th><th>Kiểu rải đơn đại trà</th><th>Chiến dịch Bậc 3 có tính toán</th></tr>
</thead>
<tbody>
<tr><td><strong>Số vị trí nộp tại một hãng</strong></td><td>Nộp 10–15 vị trí lẫn lộn (Frontend, QA, Data, SRE, Backend) chỉ trong một cuối tuần.</td><td>Chọn đúng <strong>1–2 mã Job ID khớp chặt</strong> với stack và cấp bậc có bằng chứng sản xuất thật.</td></tr>
<tr><td><strong>Thứ tự cổng tuyển dụng vs. referral</strong></td><td>Tự nộp nguội trên cổng trước rồi tuần sau mới đi nhắn nhờ người quen giới thiệu.</td><td>Kiểm quy trình referral của hãng <em>trước khi</em> nộp để đường dẫn hoặc phiếu giới thiệu gắn được vào hồ sơ.</td></tr>
<tr><td><strong>Thứ tự lịch phỏng vấn</strong></td><td>Đặt hãng mơ ước nhất lên buổi đầu tiên khi vẫn còn khớp tâm lý và gỉ tiếng Anh.</td><td>Đặt 2–3 vòng làm nóng ở Đợt 1, sửa lỗi lặp lại ngay, rồi mới bước vào Đợt 2 ở phong độ cao nhất.</td></tr>
<tr><td><strong>Cách phản ứng khi trượt</strong></td><td>Hoặc suy sụp bỏ cuộc hai năm, hoặc nóng vội nộp lại sang đội khác sau hai tuần.</td><td>Xác nhận mốc nộp lại chính thức từ recruiter, viết postmortem không đổ lỗi trong 48 giờ và lấp đúng lỗ hổng.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nộp cùng lúc hơn 10 mã Job ID không liên quan vào cùng một hãng big tech trong một tuần.</strong> Mọi đơn bạn gửi đều gom về chung một hồ sơ trong hệ thống <strong>ATS (Applicant Tracking System — hệ thống quản lý hồ sơ ứng viên)</strong> của hãng đó. Vừa nộp iOS Engineer, vừa nộp Data Scientist, vừa nộp Core Linux SRE khiến recruiter thấy bạn không rõ thế mạnh của mình — và nhiều cổng tuyển dụng có giới hạn số đơn hoạt động trong một khoảng thời gian, làm bạn bị chặn đúng lúc vị trí thực sự hợp mở ra. Giữ kỷ luật tối đa 1–2 vị trí khớp chặt cho mỗi hãng trong một đợt.</p></div>

<h3>2. Xin giới thiệu nội bộ đúng cách ở Bậc 3 — uy tín, thứ tự cổng và Gói Hồ Sơ 30 giây</h3>
<p><strong>Liên tưởng đời thường:</strong> <strong>giới thiệu nội bộ (referral)</strong> ở big tech không phải mã giảm giá đi xin người lạ ngoài bãi xe. Nó giống việc <strong>bảo lãnh vay ngân hàng hoặc ký duyệt một đợt phát hành lên production</strong>: nhân viên trong hãng đặt uy tín nội bộ của chính họ cạnh tên bạn. Trên nhiều biểu mẫu giới thiệu nội bộ, nhân viên phải khai rõ <em>mức độ làm việc cùng bạn</em> ("từng cùng giao hàng production" khác hẳn "mới chat vài câu trên mạng") và viết vài dòng nhận xét giải thích vì sao bạn hợp với đúng vị trí đó.</p>

<p>Vì độ gần gũi trong công việc quyết định sức nặng của lời giới thiệu, ở Bậc 3 hãy xây và kích hoạt mạng lưới từ tầng cao nhất đi xuống thay vì nhắn đại cho người lạ ở tầng đáy:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4 · Đồng đội từng làm chung (Mạnh nhất)</span><span class="lz-v">Anh chị đồng nghiệp, tech lead hoặc mentor từng làm chung ở công ty outsourcing (Bậc 1) và công ty sản phẩm/khu vực (Bậc 2) nay đã sang Amazon/AWS, Google, Microsoft, Apple, NVIDIA hoặc Meta. Họ bảo chứng trực tiếp cho cách bạn gỡ lỗi, làm chủ và viết mã.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Bạn kỹ thuật cùng chuyên môn (Mạnh)</span><span class="lz-v">Các kỹ sư từng đọc pull request mã nguồn mở, bài postmortem hoặc bài phân tích hệ thống công khai của bạn (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">Bài 10.4</a>) và đã có trao đổi kỹ thuật thật.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Cựu sinh viên / cộng đồng đã trò chuyện (Trung bình)</span><span class="lz-v">Anh chị cựu sinh viên hoặc người cùng cộng đồng kỹ thuật mà bạn đã từng trò chuyện hỏi han thật lòng từ nhiều tháng trước khi cần nhờ việc.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Người lạ hoàn toàn (Yếu nhất)</span><span class="lz-v">Nhắn nguội "Hi, refer me please" tới nhân viên không quen. Phần lớn bị lờ đi; kể cả khi có người bấm nộp đại để thử vận may tiền thưởng giới thiệu, một phiếu không có nhận xét thực chất vẫn yếu hơn nhiều so với lời bảo chứng thật.</span></div>
</div>

<p>Khi nhắn cho người ở Tầng 4, Tầng 3 hoặc Tầng 2, hãy giúp họ xử lý xong mọi thứ trong <strong>30 giây</strong> bằng đúng 4 nguyên tắc không nhân nhượng của Bậc 3:</p>
<ol>
<li><strong>Kiểm thứ tự cổng trước khi tự nộp:</strong> ở nhiều hãng big tech, nếu địa chỉ email của bạn đã tự nộp nguội cho mã Job ID đó trên cổng công khai, nhân viên sẽ không gắn thêm được phiếu referral nữa. Luôn kiểm FAQ của cổng hoặc đợi người giới thiệu gửi đường dẫn mời chính thức rồi mới bấm nộp.</li>
<li><strong>Đưa sẵn 1–2 mã Job ID và đường dẫn chính xác:</strong> tuyệt đối không nhờ kỹ sư đang bận "xem CV giúp em rồi chọn giùm vị trí nào hợp". Phần lọc Job ID trên trang chính thức là việc của chính bạn.</li>
<li><strong>Kèm sẵn đoạn giới thiệu ngôi thứ ba (forwardable blurb — đoạn tóm tắt chuyển tiếp được, 30–85 từ):</strong> viết 3–4 câu tiếng Anh ở ngôi thứ ba ("Minh is…", không phải "I am…") đầy bằng chứng vận hành thật để họ chỉ cần sửa nhẹ và dán thẳng vào biểu mẫu nội bộ.</li>
<li><strong>Luôn mở lối từ chối thoải mái và báo kết quả sau cùng:</strong> ghi rõ "không tiện thì hoàn toàn không sao" để giữ tình cảm, và vài tuần sau nhớ nhắn 2 dòng cập nhật kết quả (kể cả khi bạn trượt) kèm lời cảm ơn — đó là cách giữ một đồng nghiệp lâu dài cho cả sự nghiệp.</li>
</ol>

<div class="note-ct">Đoạn tóm tắt ngôi thứ ba phải đứng trên bằng chứng kỹ thuật thật, không nói chung chung. Chẳng hạn, rút từ chính trải nghiệm mẫu của Minh trên <code>notes.example</code> và <code>TaskHub</code> (sau này ghép thêm thành tích sạch NDA của Bậc 1 và Bậc 2): dứt điểm lỗi đua deploy (500 lệch schema và container mồ côi <code>Exited 137</code>) bằng một script chốt cứng mã SHA phát hành; chuyển bước dựng ảnh Docker khỏi VPS 6 GB sau sự cố <code>502</code> bảy phút do nhầm ảnh Alpine/glibc và cú tụt đĩa còn <code>1,8 GB</code>; hoặc dựng cổng LLM nhiều nhà cung cấp có chuỗi dự phòng 3 cổng, cầu dao <code>401/403</code> nghỉ 10 phút, trần tiền 2 mức và bộ quét lease 60 giây cho agent AI. Không hề có một con số người dùng bịa đặt nào — và mọi chi tiết đều chịu được năm tầng hỏi xoáy kỹ thuật.</div>

<h4>Mẫu tin nhắn xin giới thiệu nội bộ Bậc 3 bằng tiếng Anh (gửi đồng đội cũ hoặc bạn kỹ thuật)</h4>
<pre><code class="language-text">Subject: Quick referral check — SRE / Backend role (Job ID: SRE-2026-771)

Hi Tuan,

Hope your new team in Singapore is going well! Since we worked together on CI/CD release
gates last year, I have been deepening my production backend and Docker/Nginx reliability
work and am now starting my Step-3 big-tech applications.

I spotted Job ID SRE-2026-771 ([official careers URL]) and have NOT applied on the portal
yet in case your referral link needs to go first. If you feel comfortable referring me,
I attached my 1-page English CV and a short blurb below you can edit or paste directly.
Totally fine if you are swamped or prefer not to refer — no pressure at all.

--- Short blurb (optional, feel free to edit) ---
[Invented example. Replace every fact below with work you did yourself.]
Minh is a backend and DevOps/SRE engineer experienced with Node.js, TypeScript,
PostgreSQL, Redis, Nginx, and Docker Compose in production. After a 7-minute 502 outage
from an Alpine/glibc image mismatch and a 1.8 GB VPS disk crunch, he moved builds
off-host, added pre-push checks and 404 smoke tests, and automated weekly disk cleanup.

Thanks either way, Tuan — let me know if you are ever back in HCMC for coffee!
Best,
Minh</code></pre>

<h4>Chạy thử từng bước (Demo 1): Bộ kiểm toán Gói xin giới thiệu nội bộ Bậc 3 (Node.js)</h4>
<p>Trước khi bấm gửi bất kỳ tin nhắn xin referral nào, hãy chạy nó qua một bộ kiểm tự động. Chạy <code>node chay/pvbt-10-3-big-tech/01-referral-packet-auditor.mjs</code> trên máy bạn (Node 22+) để kiểm 6 chốt chặn (thứ tự cổng, độ tập trung mã Job ID, độ ấm quan hệ, độ dài và bằng chứng ngôi thứ ba của đoạn blurb, giọng điệu không đòi hỏi và lối từ chối lịch sự):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-10-3-big-tech/01-referral-packet-auditor.mjs</span>
<span class="tok-comment">// Kiểm toán gói xin giới thiệu nội bộ Bậc 3 trước khi nhắn cho kỹ sư trong hãng.</span>
<span class="tok-comment">// Các gói bên dưới là ví dụ TỔNG HỢP MINH HOẠ dựa trên sự kiện mẫu của notes.example.</span>

const ENTITLEMENT_PHRASES = [
  'please refer me asap',
  'guarantee me an interview',
  'any open role',
  'whatever fits my cv',
  'just submit my resume',
];

const OPT_OUT_SIGNALS = [
  'no worries if',
  'totally fine if',
  'no pressure',
  'completely understand if',
];

function auditReferralPacket(packet) {
  const issues = [];
  const lowerMsg = packet.message.toLowerCase();
  const lowerBlurb = packet.forwardableBlurb.toLowerCase();

  <span class="tok-comment">// 1. Kiểm thứ tự cổng: tự nộp nguội trước có thể làm mất hiệu lực link referral</span>
  if (packet.alreadyAppliedOnPortal &amp;&amp; !packet.confirmedPortalAllowsRetroReferral) {
    issues.push('PORTAL_ORDER: already applied cold without verifying retro-referral rules');
  }

  <span class="tok-comment">// 2. Độ tập trung Job ID: chỉ 1-2 mã khớp chặt (không bao giờ "vị trí nào cũng được")</span>
  if (!Array.isArray(packet.jobIds) || packet.jobIds.length === 0) {
    issues.push('JOB_ID: missing specific Job ID(s) from the official careers portal');
  } else if (packet.jobIds.length &gt; 2) {
    issues.push('JOB_ID: too many roles (' + packet.jobIds.length + ') — narrow to 1-2 tight fits');
  }

  <span class="tok-comment">// 3. Kiểm độ ấm quan hệ</span>
  if (packet.relationship === 'cold_stranger' &amp;&amp; !packet.sharedContext) {
    issues.push('WARMTH: asking a cold stranger with zero prior context or shared thread');
  }

  <span class="tok-comment">// 4. Đoạn chuyển tiếp: ngôi thứ ba, gọn 30-85 từ, có số liệu/mốc kiểm được</span>
  const blurbWords = packet.forwardableBlurb.trim() ? packet.forwardableBlurb.trim().split(/&#92;s+/).length : 0;
  if (blurbWords &lt; 30 || blurbWords &gt; 85) {
    issues.push('BLURB_LEN: forwardable blurb is ' + blurbWords + ' words (target 30-85)');
  }
  if (!/&#92;d/.test(packet.forwardableBlurb)) {
    issues.push('EVIDENCE: forwardable blurb lacks any concrete metric, scale, or time bound');
  }
  if (lowerBlurb.startsWith('i ') || lowerBlurb.includes(' i ')) {
    issues.push('PERSON: write the forwardable blurb in third-person so the referrer can paste it directly');
  }

  <span class="tok-comment">// 5. Kiểm giọng điệu và lối từ chối thoải mái</span>
  for (const phrase of ENTITLEMENT_PHRASES) {
    if (lowerMsg.includes(phrase)) issues.push('TONE: pushy or vague phrase "' + phrase + '"');
  }
  if (!OPT_OUT_SIGNALS.some((sig) =&gt; lowerMsg.includes(sig))) {
    issues.push('OPT_OUT: missing a polite, zero-pressure way for the referrer to decline');
  }

  const verdict = issues.length === 0
    ? 'READY_TO_SEND'
    : issues.some((i) =&gt; i.startsWith('PORTAL_ORDER') || i.startsWith('WARMTH'))
      ? 'BLOCK_FIX_FIRST'
      : 'NEEDS_POLISH';
  return { id: packet.id, blurbWords, issues, verdict };
}</code></pre>

<div class="out">Unit tests: OK 6/6

=== STEP-3 REFERRAL PACKET AUDIT (SYNTHETIC EXAMPLES) ===
PKT-1-COLD-SPRAY | blurb=11w | verdict=BLOCK_FIX_FIRST | issues=9
   - PORTAL_ORDER: already applied cold without verifying retro-referral rules
   - JOB_ID: missing specific Job ID(s) from the official careers portal
   - WARMTH: asking a cold stranger with zero prior context or shared thread
   - BLURB_LEN: forwardable blurb is 11 words (target 30-85)
   - EVIDENCE: forwardable blurb lacks any concrete metric, scale, or time bound
   - PERSON: write the forwardable blurb in third-person so the referrer can paste it directly
   - TONE: pushy or vague phrase "please refer me asap"
   - TONE: pushy or vague phrase "any open role"
   - OPT_OUT: missing a polite, zero-pressure way for the referrer to decline
PKT-2-WARM-NEEDS-POLISH | blurb=20w | verdict=NEEDS_POLISH | issues=5
   - JOB_ID: too many roles (3) — narrow to 1-2 tight fits
   - BLURB_LEN: forwardable blurb is 20 words (target 30-85)
   - EVIDENCE: forwardable blurb lacks any concrete metric, scale, or time bound
   - PERSON: write the forwardable blurb in third-person so the referrer can paste it directly
   - OPT_OUT: missing a polite, zero-pressure way for the referrer to decline
PKT-3-STEP3-STRONG-SRE | blurb=52w | verdict=READY_TO_SEND | issues=0
PKT-4-STEP3-STRONG-AI-APP | blurb=47w | verdict=READY_TO_SEND | issues=0

Benchmark: 10000 packet audits (ready=5000) in 19.24 ms (macOS arm64, Node v26.8.1, single run)</div>

<p><em>(Đo trên máy soạn: macOS arm64, Node v26.8.1, một lần chạy — thời gian trên máy bạn sẽ khác.)</em></p>

<h3>3. Thời gian chờ nộp lại sau khi trượt — kiểm theo trang chính thức thay vì tin đồn diễn đàn</h3>
<p><strong>Liên tưởng đời thường:</strong> <strong>thời gian chờ nộp lại (cooling-off period)</strong> ở big tech giống khoảng thời gian ôn tập tối thiểu giữa hai lần thi chứng chỉ kỹ sư hoặc thi lại kỳ sát hạch. Đó không phải hình phạt hay "danh sách đen vĩnh viễn" — nó tồn tại để bạn có đủ thời gian thật sự nâng cấp năng lực, và để năm kỹ sư không phải rời khỏi việc production chỉ để chấm lại đúng cùng một phiên bản hồ sơ của hai tuần trước.</p>

<p>Đây là chỗ các diễn đàn trên mạng làm hàng nghìn ứng viên hiểu sai mỗi năm. Bạn sẽ rất hay thấy bài đăng ẩn danh khẳng định chắc nịch như luật bất di bất dịch ("Hãng X luôn bắt chờ đúng 6 tháng; Hãng Y luôn đúng 12 tháng; Hãng Z cấm 24 tháng"). <strong>Hãy coi mọi con số truyền miệng đó chỉ là chuyện kể không chính thức — tuyệt đối không coi là quy định cứng.</strong> Trên thực tế, ở Amazon/AWS, Google, Microsoft, Apple, NVIDIA và Meta, điều kiện nộp lại phụ thuộc vào <strong>bốn yếu tố thay đổi theo khu vực và từng năm</strong>:</p>
<ul>
<li><strong>Vòng bạn dừng lại:</strong> trượt ngay vòng lọc CV thường có quy định khác (hoặc cho phép nộp sang vị trí khớp hơn sớm hơn) so với trượt cả vòng onsite nhiều buổi.</li>
<li><strong>Nhóm vị trí và cấp bậc:</strong> quy định chờ sau một vòng onsite SDE/SWE không tự động giống hệt Cloud Support, Solutions Architect hay một ngạch kỹ thuật khác.</li>
<li><strong>Cơ chế tuyển của hãng (hồ chung vs. tuyển theo đội):</strong> các hãng chấm theo thanh chung toàn công ty (như Google, Meta) đánh giá chuẩn chung, trong khi các hãng tuyển theo từng đội (như Apple hoặc nhiều nhóm ở Microsoft) thường gắn đánh giá sát hơn với nhu cầu của đội đó.</li>
<li><strong>Xác nhận bằng văn bản của chính recruiter:</strong> nguồn chính xác nhất cho mốc nộp lại của <em>riêng bạn</em> luôn là thư thông báo kết quả cộng với một email hỏi xác nhận lịch sự gửi recruiter — đi kèm phần FAQ trên cổng tuyển dụng chính thức của hãng.</li>
</ul>

<table>
<thead>
<tr><th>Công ty (Cổng chính thức)</th><th>Cần kiểm gì trên trang chính thức / hỏi recruiter</th><th>Vì sao con số "cố định theo tháng" trên diễn đàn dễ sai</th></tr>
</thead>
<tbody>
<tr><td><strong>Amazon &amp; AWS</strong><br><code>amazon.jobs</code></td><td>Đọc FAQ trên trang <em>How we hire</em> và hỏi trực tiếp recruiter xem có thời gian chờ nào áp dụng cho nhóm vị trí và khu vực của bạn (Amazon thương mại vs. AWS) hay không.</td><td>Ứng viên trên diễn đàn kể nhiều con số khác nhau vì thời gian chờ thay đổi theo vòng dừng (OA vs. full loop), nhóm vị trí và chính sách tuyển dụng từng vùng — không có một con số duy nhất bất biến.</td></tr>
<tr><td><strong>Google</strong><br><code>google.com/about/careers</code></td><td>Xem hướng dẫn giới hạn số đơn hoạt động trên trang <em>How we hire</em> chính thức và hỏi recruiter mốc đủ điều kiện nộp lại sau kết quả onsite/Hội đồng tuyển dụng.</td><td>Google cập nhật chính sách giới hạn đơn và mốc nộp lại theo từng giai đoạn; tin một bài đăng diễn đàn từ ba năm trước có thể khiến bạn chờ quá lâu hoặc nộp quá sớm.</td></tr>
<tr><td><strong>Microsoft</strong><br><code>jobs.careers.microsoft.com</code></td><td>Đọc trang <em>Hiring process</em> chính thức; vì nhiều vị trí Microsoft tuyển theo tổ chức/đội, hãy hỏi recruiter xem bạn có thể nộp cho đội khác khớp hơn hay nên chờ một khoảng rồi nộp lại.</td><td>Coi Microsoft như một đồng hồ đếm ngược cứng toàn cầu sẽ bỏ sót đặc thù tuyển theo đội và quy định mới nhất trên cổng.</td></tr>
<tr><td><strong>Apple</strong><br><code>apple.com/careers/us/</code></td><td>Kiểm trực tiếp trên trang tuyển dụng chính thức; Apple tuyển trực tiếp theo đội (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-4-microsoft-apple-nvidia">Bài 1.4</a>), nên hãy hỏi recruiter liệu chưa hợp Đội A có hạn chế nộp sang một Đội B thật sự khác hay không.</td><td>Đem quy tắc truyền miệng của các hãng tuyển hồ chung áp sang mô hình tuyển theo đội của Apple thường dẫn tới quyết định sai.</td></tr>
<tr><td><strong>NVIDIA &amp; Meta</strong><br><code>nvidia.com</code> · <code>metacareers.com</code></td><td>Đọc FAQ tuyển dụng và trang chuẩn bị onsite chính thức, đồng thời hỏi thẳng recruiter thời điểm phù hợp để bạn kết nối lại kèm thành tích mới.</td><td>Quy định thay đổi giữa nhóm sinh viên (University Recruiting) với người có kinh nghiệm và giữa các mùa tuyển; email xác nhận của recruiter luôn đáng tin hơn lời đồn.</td></tr>
</tbody>
</table>

<h4>Hai mẫu email tiếng Anh ngắn gọn giúp giữ nguyên cánh cửa sau lần trượt</h4>
<pre><code class="language-text">--- MẪU A: Trả lời trong 24–48 giờ sau khi nhận thư từ chối ---
Subject: Re: Interview update — [Role Title] ([Job ID])

Hi [Recruiter Name],

Thank you for letting me know and for coordinating the loop over the past few weeks.
I really enjoyed speaking with the engineering team about [specific technical topic
discussed in the loop].

I know detailed interview feedback cannot always be shared, so no worries if policy
does not allow it — if you are able to share even one high-level area I should focus
on before trying again, I would genuinely appreciate it. Also, could you let me know
when I would be eligible to re-apply under your current guidelines?

Thanks again for your time, and I hope our paths cross again in the future.
Best regards,
Minh

--- MẪU B: Nhắn lại cho chính recruiter đó nhiều tháng sau (khi tới mốc đủ điều kiện) ---
Subject: Reconnecting with updated production work — [Target Track]

Hi [Recruiter Name],

Hope you are doing well! We spoke back in [Month Year] for [Previous Role], and you
mentioned I could reconnect after [confirmed eligibility timeframe].

Since then, I focused specifically on closing the gaps from that loop:
- [Proof 1 — e.g., owned production reliability / API migration with real before/after metric]
- [Proof 2 — e.g., completed 45-minute system design &amp; NALSD mocks and shipped [project]]

I saw [1–2 Job IDs + official links] open on your careers page and would love to be
considered again. I attached my updated 1-page CV — happy to share more whenever
convenient.

Best regards,
Minh</code></pre>

<h4>Chạy thử từng bước (Demo 2): Bộ lập kế hoạch đợt nộp lại tại máy (Node.js)</h4>
<p>Đừng bao giờ đoán mốc nộp lại bằng trí nhớ hay lời truyền miệng. Chạy <code>node chay/pvbt-10-3-big-tech/02-cooldown-wave-planner.mjs</code> để theo dõi các đợt ứng tuyển nhiều hãng ngay trên máy bạn. Chú ý chốt an toàn quan trọng trong mã: nếu <code>recruiterConfirmedCooldownDays</code> là <code>null</code> (chưa có xác nhận), chương trình <strong>từ chối đoán bừa</strong> và in thẳng <code>CONFIRM_WITH_RECRUITER_OR_OFFICIAL_PORTAL</code>. <em>(Toàn bộ ngày tháng và con số <code>180</code>/<code>365</code> ngày bên dưới chỉ là dữ liệu giả định tổng hợp để minh hoạ công cụ — khi dùng thật bạn luôn thay bằng đúng mốc thời gian recruiter xác nhận bằng văn bản.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-10-3-big-tech/02-cooldown-wave-planner.mjs</span>
<span class="tok-comment">// LƯU Ý: Mọi số ngày chờ bên dưới chỉ là dữ liệu GIẢ ĐỊNH TỔNG HỢP để minh hoạ</span>
<span class="tok-comment">// cách công cụ tính lịch — LUÔN thay bằng mốc chính xác từ trang chính thức hoặc recruiter.</span>

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function evaluateReapplyPlan(records, todayIso) {
  const activeByCompany = new Map();
  for (const r of records) {
    if (r.status === 'ACTIVE') {
      activeByCompany.set(r.company, (activeByCompany.get(r.company) || 0) + 1);
    }
  }

  return records.map((r) =&gt; {
    const activeCount = activeByCompany.get(r.company) || 0;
    if (r.status === 'ACTIVE') {
      const flag = activeCount &gt; 2 ? 'WARN_TOO_MANY_ACTIVE_REQS (' + activeCount + ')' : 'IN_PROGRESS';
      return { company: r.company, stage: r.stageReached, eligibleDate: 'N/A (active)', daysRemaining: 0, action: flag };
    }

    <span class="tok-comment">// Mốc đủ điều kiện nộp lại CHỈ lấy từ số ngày recruiter xác nhận (không đoán bừa)</span>
    if (r.recruiterConfirmedCooldownDays == null) {
      return {
        company: r.company, stage: r.stageReached, eligibleDate: 'UNKNOWN', daysRemaining: null,
        action: 'CONFIRM_WITH_RECRUITER_OR_OFFICIAL_PORTAL',
      };
    }

    const eligibleDate = addDays(r.decisionDate, r.recruiterConfirmedCooldownDays);
    const daysRemaining = daysBetween(todayIso, eligibleDate);
    let action;
    if (daysRemaining &gt; 30) {
      action = 'GAP_FIX_WINDOW (' + r.primaryGap + ') -&gt; warm recruiter ' + addDays(eligibleDate, -21);
    } else if (daysRemaining &gt; 0) {
      action = 'FINAL_MOCK_AND_CV_UPDATE -&gt; re-engage on ' + eligibleDate;
    } else {
      action = 'ELIGIBLE_NOW -&gt; send updated proof packet + confirm referral';
    }
    return { company: r.company, stage: r.stageReached, eligibleDate, daysRemaining, action };
  });
}</code></pre>

<div class="out">Unit tests: OK 6/6

=== STEP-3 RE-APPLICATION WAVE PLANNER (TODAY=2026-12-28, SYNTHETIC WINDOWS) ===
Target-A (Hypothetical Cloud/SDE) | stage=ONSITE_LOOP | eligible=2027-07-15 (199d)
   -&gt; GAP_FIX_WINDOW (System design deep-dive &amp; LP metrics) -&gt; warm recruiter 2027-06-24
Target-B (Hypothetical Search/SWE) | stage=PHONE_SCREEN | eligible=2027-01-06 (9d)
   -&gt; FINAL_MOCK_AND_CV_UPDATE -&gt; re-engage on 2027-01-06
Target-C (Hypothetical Enterprise/SRE) | stage=RESUME_SCREEN | eligible=UNKNOWN (n/a)
   -&gt; CONFIRM_WITH_RECRUITER_OR_OFFICIAL_PORTAL
Target-D (Hypothetical Regional Tech) | stage=OA | eligible=2026-10-28 (-61d)
   -&gt; ELIGIBLE_NOW -&gt; send updated proof packet + confirm referral
Target-E (Hypothetical AI Platform) | stage=TEAM_SCREEN | eligible=N/A (active) (0d)
   -&gt; IN_PROGRESS</div>

<h3>4. Học từ lần trượt — Postmortem cá nhân không đổ lỗi và bài toán xác suất nhiều lượt</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy xử lý một lần trượt big tech đúng như cách sách SRE của Google xử lý sự cố production — bằng một bản <strong>Postmortem không đổ lỗi (Blameless Postmortem)</strong> (<code>sre.google/sre-book/postmortem-culture/</code>). Khi <strong>GitLab.com gặp sự cố cơ sở dữ liệu nổi tiếng ngày 31/01/2017</strong> (được chính GitLab công bố minh bạch trong postmortem ngày 10/02/2017), đội kỹ sư không dừng lại ở việc dằn vặt "một người gõ nhầm lệnh, thế là hết". Họ dựng lại từng mốc thời gian, chỉ ra từng lỗ hổng hệ thống góp phần gây ra lỗi (kiểm tra bản sao lưu, cảnh báo dòng lệnh, cơ chế nhân bản), rồi thêm chốt chặn cụ thể để lỗi không thể lặp lại. Việc của bạn sau lần trượt hệt như vậy: <strong>tách lòng tự trọng cá nhân khỏi đường ống phỏng vấn, chẩn đoán đúng tầng bị gãy và giao ra bản nâng cấp đo được trước đợt tiếp theo.</strong></p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trong 48 giờ · Ghi lại nguyên bản khi trí nhớ còn nóng</div><div class="lz-nsub">Viết thẳng mọi dữ kiện thực tế: vòng nào chạy trơn, chỗ nào bị khựng, chỗ nào phải xin gợi ý, ca biên nào sót khi tự chạy tay, và câu đào sâu tiếng Anh hay behavioral nào khiến bạn lúng túng.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ngày 3 · Khoanh vùng tầng lỗi &amp; tín hiệu yếu chính</div><div class="lz-nsub">Ánh xạ lần trượt vào 1–2 lỗ hổng tín hiệu cụ thể (bảng dưới) thay vì dán nhãn cảm tính kiểu "mình không đủ thông minh" hay "người phỏng vấn khó tính".</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tháng 1–N · Chạy sprint lấp lỗ hổng có đầu ra đo được</div><div class="lz-nsub">Gắn mỗi lỗ hổng với một sản phẩm kiểm chứng được — vd 24 phiên coding medium/hard có bấm giờ trên <code>/codelab</code> (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Bài 2.5</a>), 4 buổi mock system design 45 phút có ghi âm, hoặc 2 câu chuyện độ tin cậy production mới có số liệu trước/sau.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">T−21 ngày · Cập nhật bộ bằng chứng &amp; nối lại liên hệ</div><div class="lz-nsub">Cập nhật CV tiếng Anh 1 trang bằng thành tích mới ở Bậc 2/dự án riêng, chạy 2 buổi mock có chấm điểm (Chương 11), rồi nhắn lại cho recruiter hoặc người giới thiệu ấm khi tới mốc đủ điều kiện.</div></div></div>
</div>

<p>Vì nhiều hãng big tech chỉ gửi thư từ chối rất ngắn gọn theo quy chuẩn pháp lý ("chúng tôi quyết định chưa đi tiếp ở thời điểm này"), hãy dùng chính <strong>chặng bạn dừng lại</strong> làm la bàn chẩn đoán:</p>

<table>
<thead>
<tr><th>Chặng bạn dừng lại</th><th>Tín hiệu nhiều khả năng bị yếu</th><th>Cách sửa cụ thể, đo được trước khi nộp lại</th></tr>
</thead>
<tbody>
<tr><td><strong>Vòng lọc CV (không có OA / không gọi)</strong></td><td>Lệch vị trí, gạch đầu dòng thiếu số liệu tác động, lệch cấp bậc, hoặc đơn nộp nguội bị chìm trong lượng hồ sơ lớn.</td><td>Thu gọn còn 1–2 mã Job ID khớp chặt, nâng cấp gạch đầu dòng bằng số liệu thật (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-6-lay-phong-van">Bài 1.6</a>), và xây referral Tầng 3–4 hoặc hồ sơ công khai (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">Bài 10.4</a>).</td></tr>
<tr><td><strong>Bài kiểm tra trực tuyến (OA)</strong></td><td>Tốc độ dưới đồng hồ đếm ngược, sót test biên ẩn, hoặc lỗi đọc ghi/quá thời gian chạy.</td><td>Chạy phiên bấm giờ 2 bài mỗi tuần trên <code>/codelab</code> + ghi sổ lỗi theo nhóm sai (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Bài 2.5</a>) cho tới khi vượt test ẩn sạch sẽ.</td></tr>
<tr><td><strong>Vòng sơ loại kỹ thuật (Phone Screen)</strong></td><td>Im lặng lúc code, nhảy thẳng vào viết mã mà không hỏi làm rõ ràng buộc, hoặc quên chạy tay kiểm lỗi biên.</td><td>Tự quay video giải 10 bài medium vừa nói tiếng Anh vừa giải trong 35 phút; sửa mọi khoảng im lặng dài quá 20 giây (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">Bài 8.3</a>).</td></tr>
<tr><td><strong>Onsite · Vòng Coding</strong></td><td>Chỉ kịp giải chậm 1 bài thay vì 2 bài gọn, cần gợi ý nặng để tối ưu, hoặc mã rối và thiếu tự test.</td><td>Ôn chắc mẫu bài (<a href="/courses/dsa-interview">Coding Interview Prep</a>) + các dạng khó Chương 3; tập thói quen dò tay rõ ràng trên ca biên.</td></tr>
<tr><td><strong>Onsite · System Design / SRE / ML</strong></td><td>Nói từ khoá trừu tượng không có con số, đánh đổi mơ hồ, hoặc cháy giờ ở phút 30.</td><td>Chạy 4–6 buổi mock 45 phút có ước lượng nhanh (Chương 4), diễn tập NALSD / gỡ lỗi trực tiếp (Chương 5), hoặc thiết kế đánh giá ML/LLM (Chương 6).</td></tr>
<tr><td><strong>Onsite · Vòng Behavioral</strong></td><td>Kể "nhóm em làm" mờ nhạt, không có số liệu kiểm chứng, phòng thủ khi nói về thất bại, hoặc nông khi bị đào sâu.</td><td>Dựng lại kho 12 câu chuyện (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Bài 7.4</a>) bằng sự cố chính bạn đã xử lý (Minh dùng lỗi 502, đĩa đầy, trần tiền LLM) và tập bị hỏi xoáy 5 tầng "vì sao".</td></tr>
<tr><td><strong>Qua chuẩn · Kẹt ghép đội (Team Match)</strong></td><td>Bạn đã qua thanh chấm của hãng, nhưng chỉ tiêu đóng băng hoặc yêu cầu stack/đội của bạn quá hẹp.</td><td>Giữ liên lạc đều với recruiter, mở rộng sang các ngạch sát cạnh (vd Backend + Platform/SRE), và giữ các đợt nộp Đợt 2 ở hãng khác chạy song song.</td></tr>
</tbody>
</table>

<h4>Mẫu Postmortem phỏng vấn 1 trang không đổ lỗi (điền trong vòng 48 giờ)</h4>
<pre><code class="language-text">=== PERSONAL INTERVIEW POSTMORTEM (BLAMELESS) ===
Company / Track / Date:  [Target Company] — Backend / SRE — [YYYY-MM-DD]
Stage Reached:           Onsite Loop (4 rounds) -&gt; Decision: No-Hire
Official Re-apply Rule:  Recruiter confirmed eligible after [YYYY-MM-DD] (do not guess)

1. ROUND-BY-ROUND TIMELINE (FACTS ONLY, NO SELF-INSULTS):
   - Coding 1: Solved in 28 min, caught empty-array bug on dry-run. (Strong)
   - Coding 2: Clarified late; coded O(n^2) first, ran out of time finishing O(n log n). (Weak)
   - System Design: Drew high-level diagram fine, froze when asked for QPS/storage math. (Weak)
   - Behavioral: Told notes.example 10/03/2026 502 story clearly with real guardrails. (Strong)

2. ROOT CAUSES (TOP 2 SYSTEM GAPS, NOT PERSONALITY FLAWS):
   - Gap A: Did not budget 5 minutes upfront for complexity &amp; constraints in Coding 2.
   - Gap B: Skipped back-of-the-envelope storage/QPS math in System Design practice.

3. MEASURABLE ACTION ITEMS BEFORE NEXT WAVE:
   - [ ] Complete 20 timed 35-min medium/hard coding drills on /codelab; log every miss.
   - [ ] Run 4 timed 45-min System Design / NALSD mocks with explicit QPS &amp; disk math.
   - [ ] Ship 1 new verifiable reliability improvement at work + update 1-page English CV.
   - [ ] Calendar reminder on [T - 21 days]: send Template B with new proof to recruiter.</code></pre>

<h4>Bài toán trực giác: vì sao nộp lại sau khi viết postmortem hiệu quả vượt trội (tính tay + NumPy)</h4>
<p>Rất nhiều ứng viên coi một lần trượt big tech là bản án "mình không đủ tầm". Chỉ cần một phép toán xác suất phổ thông đã thấy kết luận cảm tính đó sai — đồng thời chỉ rõ vì sao <strong>nộp lại mù quáng mà không sửa lỗ hổng</strong> thua xa việc viết postmortem và nâng cấp năng lực:</p>
<ul>
<li><strong>Câu đời thường:</strong> nếu mỗi lượt thi độc lập có xác suất đỗ là <code>p</code>, thì xác suất trượt một lượt là <code>(1 − p)</code>. Trượt liên tiếp <code>k</code> lượt độc lập có xác suất <code>(1 − p)<sup>k</sup></code>, nên xác suất nhận được <strong>ít nhất một offer</strong> sau <code>k</code> lượt là <code>1 − (1 − p)<sup>k</sup></code>. Nếu sau mỗi postmortem bạn lấp đúng lỗ hổng để nâng xác suất từng lượt từ <code>p<sub>1</sub></code> lên <code>p<sub>2</sub></code> rồi <code>p<sub>3</sub></code>, xác suất có ít nhất một offer sẽ là <code>1 − (1 − p<sub>1</sub>)(1 − p<sub>2</sub>)(1 − p<sub>3</sub>)</code>.</li>
<li><strong>Ví dụ số nhỏ tính tay (con số giả định giảng dạy — KHÔNG phải tỉ lệ đỗ thật của bất kỳ hãng nào):</strong>
  <ul>
    <li><em>Giữ nguyên xác suất <code>p = 0,25</code> qua 1, 2 và 3 lượt:</em>
      1 lượt ⇒ <code>25,00%</code>;
      2 lượt ⇒ <code>1 − 0,75² = 1 − 0,5625 = 0,4375 = 43,75%</code>;
      3 lượt ⇒ <code>1 − 0,75³ = 1 − 0,421875 = 0,578125 ≈ 57,81%</code>.</li>
    <li><em>Lộ trình có postmortem nâng dần <code>[0,20; 0,35; 0,50]</code> qua 3 lượt:</em>
      xác suất trượt cả ba lượt = <code>0,80 × 0,65 × 0,50 = 0,2600</code> ⇒ xác suất có <strong>ít nhất một offer</strong> = <code>1 − 0,2600 = 0,7400 = 74,00%</code>!</li>
  </ul>
</li>
</ul>

<h4>Chạy thử từng bước (Demo 3): Bộ mô phỏng nộp lại nhiều lượt (Python + NumPy)</h4>
<p>Chạy <code>.venv/bin/python chay/pvbt-10-3-big-tech/03-reapply-probability-sim.py</code> (hoặc <code>python3</code> có <code>numpy</code> trên Python 3.11+). Chương trình kiểm lại đúng phép tính tay phía trên rồi mô phỏng <code>50.000</code> ứng viên tổng hợp (<code>seed=42</code>) so sánh 3 chiến lược sau lần trượt:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-10-3-big-tech/03-reapply-probability-sim.py</span>
<span class="tok-comment"># LƯU Ý: Mọi xác suất (0.20, 0.25, 0.35, 0.50) là số GIẢ ĐỊNH giảng dạy</span>
<span class="tok-comment"># để minh hoạ sức mạnh của postmortem so với nộp lại mù quáng — KHÔNG phải tỉ lệ thật của hãng nào.</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)


def exact_at_least_one(probs: np.ndarray) -&gt; float:
    """Xác suất chính xác có &gt;= 1 offer qua các lượt độc lập: 1 - prod(1 - p_i)."""
    return float(1.0 - np.prod(1.0 - probs))


def simulate_strategy(probs: np.ndarray, n_candidates: int, seed: int = 42) -&gt; dict:
    """Mô phỏng n_candidates chạy tối đa len(probs) lượt; dừng ngay khi có offer đầu tiên."""
    rng = np.random.default_rng(seed)
    k = probs.size
    draws = rng.random((n_candidates, k))
    passed = draws &lt; probs[None, :]
    got_offer = np.any(passed, axis=1)
    first_pass_idx = np.argmax(passed, axis=1) + 1
    attempts_used = np.where(got_offer, first_pass_idx, k)
    return {
        "exact_pct": exact_at_least_one(probs) * 100.0,
        "sim_pct": float(np.mean(got_offer)) * 100.0,
        "avg_attempts": float(np.mean(attempts_used)),
    }</code></pre>

<div class="out">Unit tests: OK 6/6

=== HAND-WORKED FORMULA CHECK (SYNTHETIC PROBABILITIES) ===
1 try at p=0.25                -&gt; exact P(&gt;=1 offer) =  25.00%
2 tries at flat p=0.25         -&gt; exact P(&gt;=1 offer) =  43.75%
3 tries at flat p=0.25         -&gt; exact P(&gt;=1 offer) =  57.81%
3 tries upgraded [0.20,0.35,0.50] -&gt; exact P(&gt;=1 offer) =  74.00%

=== SYNTHETIC MONTE CARLO (50000 CANDIDATES, SEED=42) ===
Strategy                                       | Exact   | Sim     | Avg Tries | Bar
-----------------------------------------------+---------+---------+-----------+----------------------
A. Give up after 1st rejection [0.20]          |  20.00% |  19.96% |      1.00 | #####
B. Blind re-apply, no fixes [0.20, 0.20, 0.20] |  48.80% |  49.07% |      2.43 | ############
C. Postmortem + gap-fix [0.20, 0.35, 0.50]     |  74.00% |  74.20% |      2.32 | ###################
-----------------------------------------------+---------+---------+-----------+----------------------
Runtime: 3 strategies x 50000 candidates in 17.78 ms (macOS arm64, Python 3.14, single run)</div>

<p>Hãy để ý cả hai cột trong kết quả chạy thật: Chiến lược C (Postmortem không đổ lỗi + lấp đúng lỗ hổng) đẩy xác suất có offer từ <code>49,07%</code> lên <code>74,20%</code> <strong>mà số lượt thi trung bình lại ÍT hơn</strong> (<code>2,32</code> so với <code>2,43</code>) so với nộp lại mù quáng. <em>(Đo trên máy soạn: macOS arm64, Python 3.14.6, NumPy 2.5.2, một lần chạy — thời gian trên máy bạn sẽ khác.)</em></p>

<h3>5. Nếu… thì sao? và góc kẻ xấu / lừa đảo ở Bậc 3</h3>
<p>Thực tế chiến dịch Bậc 3 hiếm khi đi thẳng một mạch ở lần đầu tiên. Đây là cách giữ vững tay lái trước ba tình huống khó hay gặp nhất:</p>
<ul>
<li><strong>Nếu em không có một người bạn hay anh chị nào đang làm ở hãng big tech mục tiêu thì sao?</strong> Đừng rải tin nhắn nguội cho người lạ kiểu "refer me please". Thay vào đó hãy chạy song song hai làn: (1) nộp thẳng thật chuẩn bằng CV tiếng Anh 1 trang gọn sắc + tin nhắn recruiter lịch sự (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-6-lay-phong-van">Bài 1.6</a>) cho 1–2 mã Job ID khớp chặt — rất nhiều kỹ sư vẫn vào big tech qua cổng chính thức và recruiter tìm tới; (2) trong 6–12 tháng tới, xây độ gần kỹ thuật thật qua bài viết postmortem, đóng góp mã nguồn mở và trao đổi chất lượng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">Bài 10.4</a>) để đợt nộp sau bạn có sẵn đồng nghiệp kỹ thuật Tầng 3.</li>
<li><strong>Nếu recruiter im lặng (ghost) sau buổi onsite hoặc từ chối chung chung không cho chút góp ý nào thì sao?</strong> Gửi một email hỏi thăm lịch sự sau 5–7 ngày làm việc kể từ mốc hẹn, và thêm một email ngắn nữa sau 7 ngày tiếp theo; rồi chuyển năng lượng sang các đợt khác. Nhớ rằng quy định pháp lý/nhân sự ở nhiều hãng toàn cầu cấm recruiter gửi chi tiết điểm từng vòng — đừng tranh cãi hay đòi bảng chấm. Hãy tin vào bản postmortem 48 giờ do chính bạn tự ghi lại.</li>
<li><strong>Nếu em trượt hãng mơ ước tới hai lần, hoặc bị hạ bậc (down-level) thay vì bị từ chối thì sao?</strong> Trước hết, kiểm xem cả hai lần trượt có vướng chung một điểm gãy không (vd chiều sâu system design hoặc độ mạch lạc tiếng Anh khi căng thẳng) và nhờ người có kinh nghiệm chấm buổi thử (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Bài 12.2</a>) để có góc nhìn khách quan bên ngoài. Thứ hai, nếu được đề nghị <strong>hạ bậc (down-leveling — xếp thấp hơn một bậc so với vị trí dự tuyển</strong>, xem <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Bài 1.8</a>), hãy bình tĩnh so sánh tổng đãi ngộ, cổ phiếu và biên độ phát triển với phương án ở thêm 12 tháng tại Bậc 2 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Bài 10.2</a>) rồi quay lại ứng tuyển ở bậc cao hơn.</li>
</ul>

<h4>Góc kẻ xấu &amp; lừa đảo: những lối tắt có thể làm cháy hồ sơ Bậc 3 hoặc mất sạch tài khoản</h4>
<p>Cảm giác trượt phỏng vấn rất dễ khiến ứng viên sốt ruột — và đó chính là mồi ngon cho cò môi giới không đàng hoàng lẫn kẻ lừa đảo kỹ thuật. Hãy nhận diện ba cái bẫy này từ xa:</p>
<ul>
<li><strong>Dịch vụ bán "referral đảm bảo có phỏng vấn":</strong> các trang web hay tài khoản rao bán suất giới thiệu nội bộ big tech thu tiền đều vi phạm quy định đạo đức tuyển dụng của hãng. Nhân viên bán referral đối mặt nguy cơ bị sa thải, còn hồ sơ ứng viên liên đới có thể bị gắn cờ dài hạn — chưa kể bạn vừa nộp trọn CV, số điện thoại và lịch sử nghề nghiệp cho một bên trung gian vô danh.</li>
<li><strong>Tạo email phụ để né thời gian chờ nộp lại:</strong> một số diễn đàn xúi ứng viên trượt tháng này thì tháng sau lập Gmail mới hoặc đổi nhẹ tên để nộp tiếp. Các hệ thống ATS hiện đại gom hồ sơ theo số điện thoại, đường dẫn LinkedIn/GitHub và lịch sử công việc — mà kể cả lọt qua vòng lọc, vòng kiểm tra lý lịch (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a>) cũng sẽ phát hiện. Cố tình lách quy định biến một khoảng chờ bình thường thành vết đen về sự trung thực.</li>
<li><strong>Bẫy giả mạo "kho mã bài test rút ngắn thời gian chờ":</strong> kẻ tấn công giả danh recruiter big tech mời bạn làm "bài kiểm tra đặc cách bỏ qua cooldown" bằng cách tải và chạy một kho Git hoặc gói npm/Python trên máy cá nhân. Hãy nhớ sự cố chuỗi cung ứng thật <strong>Ultralytics trên PyPI (tháng 12/2024)</strong> được phân tích trên blog bảo mật chính thức của PyPI (<code>blog.pypi.org</code>, ngày 11/12/2024) khi workflow CI/CD và token bị chiếm dụng để phát tán các bản độc hại (<code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code>), cùng chính bài học cô lập môi trường ngày <strong>02/05/2026</strong> của <code>notes.example</code> (khi chạy dev với khoá R2 thật làm rơi <strong>64 tệp rác</strong> lên kho production). Luôn kiểm tên miền email chính thức của recruiter, đối chiếu mã Job ID ngay trên trang tuyển dụng gốc, và tuyệt đối không chạy mã lạ trên máy đang chứa khoá SSH, token cloud hay tệp <code>.env</code> thật.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — mua referral bằng tiền hoặc lập email thứ hai để lách thời gian chờ nộp lại.</strong> Thời gian chờ chỉ là tạm thời; một cờ cảnh báo về trung thực trong ATS có thể theo hồ sơ bạn suốt nhiều năm. Hãy tôn trọng mốc chờ chính thức, dùng những tháng đó để giao ra thêm bằng chứng vận hành thật ở Bậc 2, rồi đi qua cửa chính với uy tín nguyên vẹn.</p></div>

<h3>6. Ở công ty làm thế nào</h3>
<p>Hiểu rõ chuyện gì thật sự diễn ra phía sau bức màn tuyển dụng ở big tech sẽ tháo bỏ phần lớn lo âu quanh chuyện referral và nộp lại:</p>
<ul>
<li><strong>Referral thật sự mở khoá điều gì (và KHÔNG làm điều gì):</strong> theo quy trình chính thức trên <em>How we hire</em> của Amazon, <em>How we hire</em> của Google và <em>Hiring process</em> của Microsoft, một lời giới thiệu nội bộ chất lượng thường giúp CV của bạn được người thật đọc kỹ thay vì chìm trong hàng nghìn đơn — và đôi khi rút ngắn thời gian recruiter liên hệ. Nó <strong>không</strong> hạ chuẩn coding, system design, SRE/ML hay behavioral, và người giới thiệu không bao giờ được ngồi trong hội đồng chấm bạn để tránh thiên vị.</li>
<li><strong>Vì sao lịch sử ATS lại là lợi thế cho người nộp lại có kỷ luật:</strong> recruiter thường nhìn thấy bạn từng phỏng vấn trước đây và thấy bạn từng là ca "suýt đạt" (mạnh ba vòng, hụt nhẹ một vòng). Khi bạn nhắn lại sau thời gian chờ với bằng chứng rõ ràng rằng bạn đã lấp đúng lỗ hổng cũ, recruiter thường rất <em>hoan nghênh</em> — chốt một ứng viên từng gần đạt nhanh hơn và ít rủi ro hơn nhiều so với tìm người mới hoàn toàn.</li>
<li><strong>Vì sao góp ý sau lần trượt luôn ngắn:</strong> với hàng nghìn vòng phỏng vấn toàn cầu, các tập đoàn hạn chế gửi phiếu chấm chi tiết để giữ chuẩn pháp lý nhất quán và bảo vệ sự thẳng thắn của người phỏng vấn. Thư từ chối theo mẫu không đồng nghĩa bạn làm tệ — đó chỉ là quy chuẩn vận hành chung.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<p>Khi bạn bước vào vòng big tech qua đường giới thiệu nội bộ hoặc ở lần nộp thứ hai, recruiter và quản lý tuyển dụng rất hay hỏi thẳng vào động lực, cách chuẩn bị và sự tiến bộ của bạn:</p>
<ul>
<li><strong>Intern / Fresher (Bậc 1 → nộp lại thực tập hoặc new grad big tech):</strong> <em>"Anh thấy năm ngoái em từng nộp vị trí thực tập bên mình nhưng chưa qua — điều gì đã thay đổi từ lúc đó tới hôm nay?"</em>
  <ul>
    <li><strong>Câu trả lời mẫu ngắn:</strong> "Năm ngoái em mới chỉ có đồ án ở trường và bị vấp ca biên khi làm OA có giờ. Một năm qua em đã hoàn thành trọn chu kỳ giao hàng OJT, gia cố hệ thống notes.example bằng smoke-test tự động và script deploy chốt SHA sau các sự cố, đồng thời luyện coding bấm giờ hằng tuần có sổ lỗi nên giờ em luôn chạy tay ca biên trước khi nộp."</li>
    <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Đúng một lỗi sai nào ở lần thi năm ngoái dạy em nhiều nhất, và em kiểm chứng bằng cách nào rằng lỗi đó không lặp lại nữa?"</li>
    <li><strong>Lỗi hay gặp:</strong> Đổ lỗi cho đề năm ngoái ("đề OA bất công / nền tảng lag") hoặc trả lời mơ hồ "em cày thêm nhiều bài thuật toán hơn" mà không có trưởng thành kỹ thuật cụ thể.</li>
  </ul>
</li>
<li><strong>Junior (1–2 năm, được kỹ sư giới thiệu nội bộ):</strong> <em>"Em quen anh/chị [Tên người giới thiệu] như thế nào, và vì sao em chọn đúng mã vị trí này?"</em>
  <ul>
    <li><strong>Câu trả lời mẫu ngắn:</strong> "Em và anh Minh từng làm chung dịch vụ backend hơn một năm ở đội cũ — anh ấy trực tiếp review các thay đổi Docker và độ tin cậy API của em. Khi thấy mã Job ID [X] tập trung vào dịch vụ Node.js/Linux độ sẵn sàng cao, em hỏi kỹ anh ấy về văn hoá trực on-call của đội trước rồi mới xin giới thiệu vì khớp đúng mảng vận hành em theo đuổi."</li>
    <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Phần nào trong stack kỹ thuật hoặc bài toán của đội anh sẽ là đường cong học dốc nhất với em trong 90 ngày đầu?"</li>
    <li><strong>Lỗi hay gặp:</strong> Trả lời "em cũng không quen lắm, chỉ nhắn LinkedIn rồi anh ấy giới thiệu giúp", làm giảm ngay sức nặng của phiếu referral.</li>
  </ul>
</li>
<li><strong>Mid-level (2–3 năm, nộp lại sau khi từng trượt vòng onsite):</strong> <em>"Kể về một lần em nhận lời từ chối hoặc cú vấp kỹ thuật khó chịu và cải thiện năng lực một cách có hệ thống sau đó."</em>
  <ul>
    <li><strong>Câu trả lời mẫu ngắn:</strong> "Sau một lần trượt onsite big tech vì bị khựng ở bước ước lượng tải trong system design, em viết bản postmortem không đổ lỗi trong 48 giờ hệt như sau sự cố production. Chín tháng sau đó em luyện tính nhẩm QPS/lưu trữ qua sáu buổi mock design và tự tay cải tiến cổng LLM với cầu dao ngắt lỗi và trần chi phí hai mức, tự đo độ trễ và khả năng hồi phục."</li>
    <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Em đo lường bằng cách nào để biết kỹ năng trình bày thiết kế của mình thật sự đã lên trước khi bước vào vòng thật tiếp theo?"</li>
    <li><strong>Lỗi hay gặp:</strong> Tỏ ra phòng thủ về lần trượt cũ hoặc trả lời sáo rỗng kiểu "điểm yếu của em là làm việc quá chăm" thay vì chỉ ra vòng lặp cải thiện thật.</li>
  </ul>
</li>
<li><strong>Senior / Có kinh nghiệm (3+ năm, chạy nhiều đợt song song &amp; độ khớp đội):</strong> <em>"Em đang phỏng vấn song song ở vài hãng big tech — vì sao đúng đội này và đúng thời điểm này lại hợp với em?"</em>
  <ul>
    <li><strong>Câu trả lời mẫu ngắn:</strong> "Em chia đợt ứng tuyển xoay quanh đúng hai mảng em có kinh nghiệm làm chủ production: độ tin cậy hệ thống phân tán và hạ tầng ứng dụng AI. Điểm khiến em muốn nói chuyện sâu với đội anh là đội tự sở hữu trọn tầng phục vụ lẫn các chốt an toàn vận hành từ đầu tới cuối, khớp lộ trình dài hạn của em chứ không chỉ chạy theo tên tuổi hãng."</li>
    <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Nếu đợt này em nhận nhiều offer cùng lúc, tiêu chí kỹ thuật và đội nhóm nào sẽ quyết định lựa chọn cuối cùng của em?"</li>
    <li><strong>Lỗi hay gặp:</strong> Né tránh thiếu tự nhiên khi bị hỏi về các hãng khác, hoặc khoe khoang các vòng đang phỏng vấn mà không nói được tiêu chí khớp kỹ thuật.</li>
  </ul>
</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy Demo 1 trên máy bạn: <code>node chay/pvbt-10-3-big-tech/01-referral-packet-auditor.mjs</code> và kiểm chứng output in <code>Unit tests: OK 6/6</code> cùng đủ bốn kết luận mẫu (<code>BLOCK_FIX_FIRST</code>, <code>NEEDS_POLISH</code>, <code>READY_TO_SEND</code>, <code>READY_TO_SEND</code>).</li>
<li>Tự viết một gói xin giới thiệu nội bộ Bậc 3 của chính bạn (lời nhắn + đoạn tóm tắt ngôi thứ ba 30–85 từ dùng bằng chứng thật từ việc của bạn<code></code>) cho <strong>một</strong> mã Job ID có thật trên cổng tuyển dụng chính thức của big tech, rồi chạy qua hàm <code>auditReferralPacket()</code> trong <code>chay/pvbt-10-3-big-tech/01-referral-packet-auditor.mjs</code> cho tới khi đạt <code>READY_TO_SEND | issues=0</code>.</li>
<li>Chạy Demo 2: <code>node chay/pvbt-10-3-big-tech/02-cooldown-wave-planner.mjs</code> và xác nhận <code>Unit tests: OK 6/6</code>. Chú ý cách <code>Target-C</code> (với <code>recruiterConfirmedCooldownDays: null</code>) trả về <code>CONFIRM_WITH_RECRUITER_OR_OFFICIAL_PORTAL</code> thay vì tự đoán theo lời đồn diễn đàn.</li>
<li>Chạy Demo 3: <code>.venv/bin/python chay/pvbt-10-3-big-tech/03-reapply-probability-sim.py</code> (hoặc <code>python3</code> đã cài <code>numpy</code>) và kiểm chứng <code>Unit tests: OK 6/6</code> cùng đúng bốn con số tính tay (<code>25.00%</code>, <code>43.75%</code>, <code>57.81%</code>, <code>74.00%</code>) và bảng so sánh Monte Carlo.</li>
<li>Tạo một tệp cục bộ <code>interview-postmortem-template.md</code> theo mẫu 1 trang ở Mục 4, rồi điền thử một bản tổng kết cho buổi phỏng vấn thật, phỏng vấn thử hoặc phiên bấm giờ <code>/codelab</code> gần nhất của bạn với đúng 2 nguyên nhân gốc và 2 hành động khắc phục đo được.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba script đều in <code>Unit tests: OK 6/6</code> trên máy bạn; gói xin giới thiệu nội bộ của bạn vượt qua <code>auditReferralPacket()</code> với kết quả <code>READY_TO_SEND | issues=0</code>; và bạn có sẵn mẫu postmortem 1 trang trên máy trước vòng thi thật hoặc mock kế tiếp.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Referral Packet (Gói hồ sơ xin giới thiệu)</span><span class="v">Bộ thông tin gọn trong 30 giây (1–2 mã Job ID cụ thể, CV 1 trang, đoạn tóm tắt ngôi thứ ba có số liệu và lối từ chối thoải mái) giúp nhân viên giới thiệu bạn nhanh gọn.</span></div>
<div class="kv"><span class="k">Portal Order Rule (Quy tắc thứ tự cổng tuyển dụng)</span><span class="v">Kiểm xem hãng có yêu cầu nộp qua đường dẫn giới thiệu nội bộ <em>trước khi</em> tự nộp trên cổng công khai hay không để tránh làm mất hiệu lực referral.</span></div>
<div class="kv"><span class="k">Cooling-Off Period (Thời gian chờ nộp lại)</span><span class="v">Khoảng thời gian chờ sau khi trượt trước khi nộp lại vị trí tương tự; thay đổi theo hãng, vòng dừng, nhóm vị trí và khu vực — luôn kiểm nguồn chính thức.</span></div>
<div class="kv"><span class="k">Application Wave (Đợt ứng tuyển)</span><span class="v">Chia danh sách nộp đơn thành các đợt (Đợt 1 làm nóng → Đợt 2 mục tiêu hàng đầu) để làm mềm kỹ năng trước vòng quan trọng và gom mốc offer gần nhau.</span></div>
<div class="kv"><span class="k">Blameless Postmortem (Phân tích sau sự cố không đổ lỗi)</span><span class="v">Bản tổng kết khách quan sau lần trượt học theo văn hoá SRE, tách cái tôi khỏi hệ thống để khoanh đúng tín hiệu yếu và lập kế hoạch sửa đo được.</span></div>
<div class="kv"><span class="k">ATS Candidate History (Lịch sử hồ sơ trên hệ thống tuyển dụng)</span><span class="v">Hồ sơ thống nhất trong ATS lưu lại các lần bạn từng nộp, vòng từng đi qua và ghi chú của recruiter xuyên suốt các chu kỳ tuyển dụng.</span></div>
<div class="kv"><span class="k">Down-Leveling (Hạ bậc xếp ngạch)</span><span class="v">Nhận được offer thấp hơn một bậc so với vị trí dự tuyển khi nền coding/tiềm năng tốt nhưng phạm vi ảnh hưởng hoặc system design khớp bậc dưới hơn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Coi Bậc 3 là <strong>chiến dịch chia đợt có tính toán</strong>: chốt một ngạch rõ cho mỗi hãng, chọn đúng 1–2 mã Job ID khớp chặt thay vì rải hơn 10 vị trí lẫn lộn, và đặt vòng làm nóng trước các hãng mục tiêu hàng đầu.</li>
<li>Xin <strong>giới thiệu nội bộ đáng tin</strong> từ mạng lưới Tầng 4/3/2 (đồng đội cũ, bạn kỹ thuật, cựu sinh viên đã trò chuyện), kiểm thứ tự cổng trước khi bấm Submit và gửi gói 30 giây có đoạn tóm tắt ngôi thứ ba cùng lối từ chối thoải mái.</li>
<li>Tuyệt đối không tin các con số "chờ cố định X tháng" truyền miệng trên diễn đàn — luôn kiểm trên trang tuyển dụng chính thức của từng hãng và xin <strong>xác nhận mốc nộp lại bằng văn bản từ recruiter</strong>.</li>
<li>Trong vòng 48 giờ sau bất kỳ lần trượt nào, viết ngay <strong>postmortem cá nhân không đổ lỗi</strong> (theo tinh thần sách SRE của Google và postmortem ngày 31/01/2017 của GitLab) để tách đúng chặng bị gãy và gắn đầu ra khắc phục đo được.</li>
<li>Bài toán xác suất nhiều lượt chứng minh sức mạnh của sự bền bỉ có phương pháp: sửa đúng lỗ hổng giữa các chu kỳ nâng xác suất đỗ lên cao hơn hẳn — với ít lượt thi hơn — so với bỏ cuộc sau lần đầu hay nộp lại mù quáng.</li>
<li>Không mua bán referral, không lập email phụ để né thời gian chờ và không chạy kho mã "bài test đặc cách" lạ trên máy có khoá thật; ở bài tiếp theo (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">Bài 10.4</a>), bạn sẽ xây hồ sơ công khai để recruiter và đồng nghiệp kỹ thuật chủ động tìm tới mình.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How We Hire (Trang chính thức)</span><span class="lc-sub">Hướng dẫn tuyển dụng chính thức của Amazon — luôn đối chiếu quy định cổng và câu hỏi thường gặp về nộp lại tại đây trước khi nộp đơn.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire (Trang chính thức)</span><span class="lc-sub">Mô tả chính thức về cách Google tiếp nhận hồ sơ, phỏng vấn chuẩn hoá và khuyến nghị chọn lọc vị trí khớp chặt khi ứng tuyển.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Process (Trang chính thức)</span><span class="lc-sub">Các chặng tuyển dụng chính thức tại Microsoft giúp bạn khớp thời điểm gửi giới thiệu nội bộ và theo dõi hồ sơ đúng quy trình.</span></span>
</a>
<a class="link-card" href="https://www.apple.com/careers/us/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apple Careers (Cổng tuyển dụng chính thức)</span><span class="lc-sub">Cổng việc làm tuyển trực tiếp theo đội của Apple — nơi kiểm đúng mã Job ID và đặc thù từng đội trước khi nhờ giới thiệu nội bộ.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep (Trang chính thức)</span><span class="lc-sub">Trang của Meta về buổi phỏng vấn kỹ sư phần mềm, có liên kết tới tài liệu hướng dẫn đầy đủ.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture (Sách chính thức miễn phí)</span><span class="lc-sub">Khung phân tích sự cố không đổ lỗi được áp dụng ở Mục 4 để biến một lần trượt phỏng vấn thành kế hoạch nâng cấp kỹ thuật cụ thể.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Postmortem — Sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Bản postmortem mẫu mực ngoài đời thật cho thấy dòng thời gian, nguyên nhân gốc và chốt chặn cụ thể thay thế hoàn toàn tâm lý đổ lỗi.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">PyPI Security Blog — Phân tích sự cố Ultralytics (12/2024)</span><span class="lc-sub">Sự cố chuỗi cung ứng thật minh hoạ vì sao tuyệt đối không chạy kho mã hay gói "bài test đặc cách" từ người lạ trên máy chứa khoá thật.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.4 — A public track record: open source, writing, talks|||10.4 — Hồ sơ công khai: mã nguồn mở, bài viết, bài nói",
      slug: "pvbt-10-4-ho-so-cong-khai",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách xây hồ sơ kỹ thuật công khai có sức nặng cho big tech qua đóng góp mã nguồn mở nhỏ mà đều, viết bài phân tích sự cố thật sạch NDA, dự án cá nhân có người dùng thật và bài nói ngắn cho kỹ sư hướng nội.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.4 · The multi-year ladder</span>
<h2>A public track record turns vague CV claims into verifiable engineering proof — through small consistent open source, real incident write-ups, live projects, and short talks</h2>
<p class="lead">Across <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Lesson 10.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Lesson 10.2</a>, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Lesson 10.3</a>, you mapped the multi-year climb from an outsourcing internship to product companies, regional tech players (Shopee, Grab), and global big tech. Yet thousands of applicants write the exact same lines on a one-page resume: "built REST APIs," "used Docker," "debugged production." What makes a hiring manager or referral contact pause for three minutes instead of skimming past in six seconds? A <strong>public track record</strong> — verifiable engineering artifacts anyone can inspect before ever calling you. After this lesson, you will know how to sustain small, high-signal open-source contributions, turn production incidents (Minh uses those on notes.example) into NDA-safe public write-ups, upgrade a side project from a dead tutorial clone into a living system with real users, and deliver your first 5-minute tech talk even if you are introverted or still building confidence in English.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/git/learn?lessonSlug=git-15-1-ho-so-github">Git &amp; GitHub 15.1 (GitHub profile as a CV)</a>, <a href="/courses/git/learn?lessonSlug=git-15-4-dong-gop-ma-nguon-mo">Git &amp; GitHub 15.4 (Your first open-source contribution)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">IT Interview Prep 1.3 (GitHub and portfolio backing your CV)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Software Teamwork 10.1 (NDA and what you may share publicly)</a>, and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Software Teamwork 5.4 (Postmortems)</a>: how to fork a repo, open a basic PR, pin clean repositories with good READMEs, and respect basic NDA boundaries. Earlier in this course, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-6-lay-phong-van">Lesson 1.6</a> covered big-tech resume screening and recruiter outreach, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Lesson 5.5</a> covered discussing blameless postmortems inside SRE interviews. This lesson does <strong>not</strong> repeat Git mechanics or profile layout — it focuses on <strong>the multi-year compounding strategy behind high-signal public proof: steady small OSS, public incident write-ups, living projects with real users, and low-stakes talks</strong>.</p></div>

<h3>1. Why a public track record compounds faster than a polished resume</h3>
<p><strong>Everyday analogy:</strong> imagine you want to hire a mechanic to overhaul your car's engine. Candidate A hands you a sleek printed flyer claiming "10/10 engine expert." Candidate B hands you a simple notebook containing six dated repair logs with photos of worn gaskets, exact torque measurements, a list of mistakes they caught before road-testing, and three neighbors whose cars still run cleanly after Candidate B fixed them. Even if Candidate A is technically skilled, <strong>Candidate B lowers the listener's risk immediately because the work is inspectable</strong>. In global hiring, a public track record is that dated mechanic's notebook.</p>

<p>A public track record is <strong>not</strong> about becoming a social-media influencer, posting viral hot takes, or building the next Linux kernel from scratch. It is a quiet, four-layer body of verifiable proof built over 12–36 months while you work on your day job and university projects:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 4 · Tech Talks &amp; Demos</span><span class="lz-v">Short 5–15 minute lightning talks (at a university club, internal team brown-bag, or local developer meetup) proving you can explain trade-offs clearly to live listeners and answer unscripted questions.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Incident &amp; Engineering Writing</span><span class="lz-v">Public postmortems, debugging deep dives, and architecture notes grounded in real logs and measurements — showing how you think when things break, not just when tutorials succeed.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Living Personal Project</span><span class="lz-v">One or two deployed systems with real users, real uptime constraints, and visible commit history across months — proving ownership, cost awareness, and iteration over time.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · Small, Steady Open Source</span><span class="lz-v">Merged bug fixes, missing unit tests, reproducible issue reports, and accurate documentation fixes in tools you genuinely use (Node.js/Express ecosystem, Prisma, Docker tooling, Python/AI libraries).</span></div>
</div>

<h4>Why consistency beats one-week bursts (intuition → hand calculation → NumPy)</h4>
<p>Many students treat public visibility like exam cramming: they open 20 trivial typo PRs during one October weekend, push four unfinished tutorial clones, and then leave their GitHub and blog untouched for the next two years. Hiring managers spot that pattern in ten seconds. Let us model why <strong>small, steady public artifacts</strong> compound dramatically better than bursts.</p>
<ul>
<li><strong>Everyday intuition:</strong> watering a plant with one cup of water every week for two years grows a tree; dumping 50 liters on it once and disappearing for 23 months leaves dead soil. Furthermore, low-effort spam PRs act like pouring salt water — maintainers and reviewers discount them to zero.</li>
<li><strong>Formula (Monthly Signal + Recency Decay + Consistency Multiplier):</strong> let a contributor's monthly quality vector be <code>q<sub>m</sub> = [OSS, Writing, LiveProj, Talks]</code> (each scored 0 to 10 in month <code>m</code>), with instructional weights <code>w = [0.25, 0.30, 0.30, 0.15]</code> (sum = <code>1.00</code>). If a month's OSS activity is flagged as spam (e.g., typo-only burst), its OSS component is zeroed before scoring:
  <br><code>s<sub>m</sub> = 0.25·OSS<sub>adj</sub> + 0.30·Writing + 0.30·LiveProj + 0.15·Talks</code>.
  <br>Over <code>N</code> months with gentle monthly memory decay <code>d = 0.94</code> (so recent work stays fresher while past work still contributes), let <code>decayed_sum = Σ s<sub>m</sub> · 0.94<sup>(N - 1 - m)</sup></code> and <code>consistency = active_months / N</code> (counting months where <code>s<sub>m</sub> &gt;= 1.5</code>). Then:
  <br><code>Index = decayed_sum · (0.5 + 0.5 · consistency)</code>.
</li>
<li><strong>Small hand-worked example (3 months of a realistic student cadence):</strong>
  <ul>
    <li><em>Month 1 (maintain live project = 5.5):</em> <code>s<sub>1</sub> = 0.30 × 5.5 = 1.65</code> (active).</li>
    <li><em>Month 2 (1 incident write-up = 7.5 + maintain live project = 5.5):</em> <code>s<sub>2</sub> = 0.30 × 7.5 + 0.30 × 5.5 = 2.25 + 1.65 = 3.90</code> (active).</li>
    <li><em>Month 3 (1 small real OSS PR = 6.5 + maintain live project = 5.5):</em> <code>s<sub>3</sub> = 0.25 × 6.5 + 0.30 × 5.5 = 1.625 + 1.65 = 3.275</code> (active).</li>
    <li><em>Decayed sum:</em> <code>1.65 × 0.94² + 3.90 × 0.94 + 3.275 = 1.65 × 0.8836 + 3.666 + 3.275 = 1.45794 + 3.666 + 3.275 = 8.39894 ≈ 8.40</code>.</li>
    <li><em>Consistency:</em> <code>3 / 3 = 1.0</code> ⇒ <code>Index = 8.40 × (0.5 + 0.5 × 1.0) = 8.40</code>.</li>
  </ul>
</li>
</ul>

<h4>Run it step by step (Demo 1): 24-Month Public Track Record Compounding Model (Python + NumPy)</h4>
<p>Run <code>.venv/bin/python chay/pvbt-10-4-ho-so-cong-khai/01-public-signal-compounding.py</code> (or <code>python3</code> in your own Python 3.11+ venv with <code>numpy</code>). All four contributor timelines and weights are <strong>synthetic instructional examples</strong> (not official recruiter scoring formulas). The script verifies our 3-month hand calculation with 6 unit tests, compares four 24-month strategies with a text bar chart, and benchmarks 50,000 synthetic timelines:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-10-4-ho-so-cong-khai/01-public-signal-compounding.py</span>
<span class="tok-comment"># Models how a public engineering track record compounds over 24 months across</span>
<span class="tok-comment"># 4 pillars: Open Source (OSS), Technical Writing, Live Project, and Tech Talks.</span>
<span class="tok-comment"># Compares consistency vs burst spam vs tutorial-clone graveyards.</span>
<span class="tok-comment"># All contributor timelines and weights are SYNTHETIC instructional examples.</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)

<span class="tok-comment"># Pillar weights: [OSS PRs, Technical Writing, Live Project Updates, Tech Talks]</span>
WEIGHTS = np.array([0.25, 0.30, 0.30, 0.15], dtype=float)
PILLARS = ["OSS", "Writing", "LiveProj", "Talks"]


def monthly_public_score(
    quality_events: np.ndarray,
    weights: np.ndarray = WEIGHTS,
    spam_flags: np.ndarray | None = None,
) -&gt; np.ndarray:
    """Compute effective monthly signal (0..10) for shape (months, 4).
    Each cell is a quality-weighted contribution score for that month (0..10).
    If spam_flags[m] is True (e.g., typo-only PR burst), that month's OSS
    pillar is penalized to 0.0 because maintainers and recruiters discount spam.
    """
    if quality_events.ndim != 2 or quality_events.shape[1] != 4:
        raise ValueError("quality_events must have shape (months, 4)")
    if not np.isclose(weights.sum(), 1.0):
        raise ValueError("weights must sum to 1.0")

    adj = quality_events.astype(float).copy()
    if spam_flags is not None:
        if spam_flags.shape != (quality_events.shape[0],):
            raise ValueError("spam_flags must have shape (months,)")
        adj[spam_flags, 0] = 0.0
    return adj @ weights


def track_record_index(
    monthly_scores: np.ndarray,
    decay: float = 0.94,
) -&gt; tuple[float, int, float]:
    """Compute recency-weighted 24-month Public Track Record Index.
    - Each month decays old memory slightly (decay=0.94/month) so a single
      old burst fades, while steady monthly/quarterly artifacts compound.
    - Consistency multiplier rewards active months (score &gt;= 1.5):
      consistency = active_months / total_months
      index = decayed_sum * (0.5 + 0.5 * consistency)
    Returns (index, active_months, decayed_sum).
    """
    if monthly_scores.ndim != 1 or monthly_scores.size == 0:
        raise ValueError("monthly_scores must be a non-empty 1D array")
    n = monthly_scores.size
    exponents = np.arange(n - 1, -1, -1, dtype=float)
    decayed_sum = float(np.sum(monthly_scores * (decay ** exponents)))
    active_months = int(np.sum(monthly_scores &gt;= 1.5))
    consistency = active_months / n
    index = decayed_sum * (0.5 + 0.5 * consistency)
    return round(index, 2), active_months, round(decayed_sum, 2)


def simulate_plan(plan_name: str, months: int = 24) -&gt; tuple[np.ndarray, np.ndarray]:
    """Generate synthetic (months, 4) quality matrices + spam_flags."""
    m = np.zeros((months, 4), dtype=float)
    spam = np.zeros(months, dtype=bool)

    if plan_name == "A_resume_only":
        pass
    elif plan_name == "B_burst_spam":
        m[1] = [8.0, 2.0, 0.0, 0.0]
        spam[1] = True
    elif plan_name == "C_tutorial_clones":
        for idx in (0, 3, 6, 9):
            m[idx] = [0.0, 0.0, 3.0, 0.0]
    elif plan_name == "D_steady_track":
        for idx in range(months):
            m[idx, 2] = 5.5
            if (idx + 1) % 2 == 0:
                m[idx, 1] = 7.5
            if (idx + 1) % 3 == 0:
                m[idx, 0] = 6.5
            if (idx + 1) % 6 == 0:
                m[idx, 3] = 7.0
    else:
        raise ValueError(f"unknown plan: {plan_name}")
    return m, spam


def render_bar(score: float, max_val: float = 70.0, width: int = 28) -&gt; str:
    filled = int(round(min(score / max_val, 1.0) * width))
    return "#" * filled + "." * (width - filled)


def run_tests() -&gt; None:
    sample = np.array([
        [0.0, 0.0, 5.5, 0.0],
        [0.0, 7.5, 5.5, 0.0],
        [6.5, 0.0, 5.5, 0.0],
    ])
    ms = monthly_public_score(sample)
    assert np.allclose(ms, [1.65, 3.90, 3.275]), f"got {ms}"

    idx, active, dsum = track_record_index(ms, decay=0.94)
    assert active == 3
    assert np.isclose(dsum, 8.40, atol=0.01), f"got {dsum}"
    assert np.isclose(idx, 8.40, atol=0.01), f"got {idx}"

    spam_m = np.array([[8.0, 2.0, 0.0, 0.0]])
    ms_spam = monthly_public_score(spam_m, spam_flags=np.array([True]))
    assert np.isclose(ms_spam[0], 0.60), f"expected 0.60, got {ms_spam[0]}"

    m_a, s_a = simulate_plan("A_resume_only")
    idx_a, act_a, _ = track_record_index(monthly_public_score(m_a, spam_flags=s_a))
    assert idx_a == 0.0 and act_a == 0

    m_b, s_b = simulate_plan("B_burst_spam")
    m_c, s_c = simulate_plan("C_tutorial_clones")
    m_d, s_d = simulate_plan("D_steady_track")
    idx_b, _, _ = track_record_index(monthly_public_score(m_b, spam_flags=s_b))
    idx_c, _, _ = track_record_index(monthly_public_score(m_c, spam_flags=s_c))
    idx_d, act_d, _ = track_record_index(monthly_public_score(m_d, spam_flags=s_d))
    assert idx_d &gt; idx_c * 10 and idx_d &gt; idx_b * 50 and act_d == 24

    try:
        monthly_public_score(np.zeros((3, 3)))
        assert False, "should raise ValueError"
    except ValueError:
        pass

    try:
        track_record_index(np.array([]))
        assert False, "should raise ValueError"
    except ValueError:
        pass

    print("Unit tests: OK 6/6")


def main() -&gt; None:
    run_tests()
    sample = np.array([
        [0.0, 0.0, 5.5, 0.0],
        [0.0, 7.5, 5.5, 0.0],
        [6.5, 0.0, 5.5, 0.0],
    ])
    ms_3 = monthly_public_score(sample)
    idx_3, act_3, dsum_3 = track_record_index(ms_3, decay=0.94)
    print(f"Hand-check (3 months): monthly={ms_3.round(3).tolist()} -&gt; decayed={dsum_3:.2f}, active={act_3}/3, index={idx_3:.2f}")

    print("&#92;n=== 24-Month Public Track Record Comparison (Synthetic Model) ===")
    plans = [
        ("Plan A: Resume only (private)", "A_resume_only"),
        ("Plan B: 1-week OSS typo burst", "B_burst_spam"),
        ("Plan C: 4 dead tutorial clones", "C_tutorial_clones"),
        ("Plan D: Small &amp; steady (3-4h/wk)", "D_steady_track"),
    ]
    for label, key in plans:
        mat, sp = simulate_plan(key, months=24)
        ms = monthly_public_score(mat, spam_flags=sp)
        idx, active, dsum = track_record_index(ms, decay=0.94)
        bar = render_bar(idx)
        print(f"{label:33s} | active={active:2d}/24 | decayed={dsum:5.2f} | index={idx:5.2f} | [{bar}]")

    rng = np.random.default_rng(42)
    n_profiles = 50_000
    t0 = time.perf_counter()
    rand_events = rng.uniform(0.0, 6.0, size=(n_profiles, 24, 4))
    monthly_all = rand_events @ WEIGHTS
    exponents = np.arange(23, -1, -1, dtype=float)
    decayed_all = monthly_all @ (0.94 ** exponents)
    active_ratio = (monthly_all &gt;= 1.5).mean(axis=1)
    indices = decayed_all * (0.5 + 0.5 * active_ratio)
    strong_pct = float((indices &gt;= 40.0).mean() * 100.0)
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    print(f"&#92;nBenchmark (N={n_profiles} synthetic 24-month timelines): mean_index={indices.mean():.2f}, strong(&gt;=40)={strong_pct:.2f}%, elapsed={elapsed_ms:.2f} ms")


if __name__ == "__main__":
    main()</code></pre>

<div class="out">Unit tests: OK 6/6
Hand-check (3 months): monthly=[1.65, 3.9, 3.275] -&gt; decayed=8.40, active=3/3, index=8.40

=== 24-Month Public Track Record Comparison (Synthetic Model) ===
Plan A: Resume only (private)     | active= 0/24 | decayed= 0.00 | index= 0.00 | [............................]
Plan B: 1-week OSS typo burst     | active= 0/24 | decayed= 0.15 | index= 0.08 | [............................]
Plan C: 4 dead tutorial clones    | active= 0/24 | decayed= 1.17 | index= 0.59 | [............................]
Plan D: Small &amp; steady (3-4h/wk)  | active=24/24 | decayed=46.26 | index=46.26 | [###################.........]

Benchmark (N=50000 synthetic 24-month timelines): mean_index=37.79, strong(&gt;=40)=22.54%, elapsed=38.90 ms</div>

<p><em>Measured once on the authoring machine (macOS arm64, Python 3.14.6, NumPy 2.5.2) — your machine's runtime will differ.</em> Notice the sharpest result: Plan D requires only <strong>3–4 hours per week</strong> (maintaining one live project monthly, writing one incident note every two months, landing one small real OSS PR per quarter, and giving one short lightning talk every six months), yet its 24-month index (<code>46.26</code>) dwarfs a one-week typo burst (<code>0.08</code>) and four dead tutorial clones (<code>0.59</code>).</p>

<p>If you want to plot your own monthly public activity log into a chart on your personal computer using <code>pandas</code> and <code>matplotlib</code> (this snippet is <strong>not</strong> run in the lesson because the authoring environment does not install <code>pandas</code> or <code>matplotlib</code>; on your machine run <code>uv add pandas matplotlib</code> or <code>pip install pandas matplotlib</code> — the calculation mirrors Demo 1 above):</p>

<pre><code class="language-python"><span class="tok-comment"># Run on your own machine after: uv add pandas matplotlib</span>
import pandas as pd
import matplotlib.pyplot as plt

df = pd.DataFrame({
    "month": [f"M{i:02d}" for i in range(1, 7)],
    "oss": [0.0, 0.0, 6.5, 0.0, 0.0, 6.5],
    "writing": [0.0, 7.5, 0.0, 7.5, 0.0, 7.5],
    "live_proj": [5.5, 5.5, 5.5, 5.5, 5.5, 5.5],
    "talks": [0.0, 0.0, 0.0, 0.0, 0.0, 7.0],
})
df["weighted"] = (
    0.25 * df["oss"] + 0.30 * df["writing"] + 0.30 * df["live_proj"] + 0.15 * df["talks"]
)
ax = df.plot(x="month", y="weighted", kind="bar", legend=False, title="Monthly Public Signal")
ax.set_ylabel("Weighted Score (0..10)")
plt.tight_layout()
plt.savefig("public-signal-6m.png")</code></pre>

<h3>2. Open source: small, steady, and useful beats ambitious and abandoned</h3>
<p><strong>Everyday analogy:</strong> if you walk into a busy restaurant kitchen as a brand-new volunteer and try to redesign the entire menu on day one, the head chef will politely show you the door. If instead you notice the salt shaker is broken, fix it cleanly, label two unlabeled spice jars, and leave the station spotless, the chef invites you back next week. <strong>Open-source maintainers feel the exact same way.</strong></p>

<p>Most students stall on open source because they picture having to rewrite a core scheduler inside Kubernetes or PyTorch. You do not need that — and for a student or junior engineer targeting Backend (Node.js/Java), DevOps/SRE, or AI Engineer roles, <strong>small, verifiable contributions to tools you actually use every week</strong> carry far higher signal than a massive unreviewed PR that gets closed.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Start from friction you actually hit</span><span class="lz-d">Use real tools in <code>notes.example</code>, <code>LabFlow</code>, or work (Express middleware, Prisma docs, Docker Compose tooling, FastAPI/Python SDKs, ESLint rules). Log every confusing error or doc mismatch you hit.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Check repository health first</span><span class="lz-d">Verify the repo had commits and merged PRs in the last 60 days, read <code>CONTRIBUTING.md</code>, and check existing issues so you do not duplicate work or submit to an abandoned repo.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Pick a bounded, high-value fix</span><span class="lz-d">Four ideal starter types: (a) minimal reproduction + bug report, (b) missing unit test for an edge case, (c) broken code example or outdated CLI flag in docs, (d) small scoped bug fix labeled <code>good first issue</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Submit a tiny, self-proving PR</span><span class="lz-d">Keep the diff focused (often 10–80 lines), include exact reproduction steps, run the project's test suite locally, and explain <em>why</em> the change is safe.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Handle code review calmly</span><span class="lz-d">Maintainers are volunteers. Thank them, apply requested changes cleanly without defensiveness, and keep your English polite and concise (<a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-1-2-loi-issue">Technical English at Work 1.2</a>).</span></div>
</div>

<p>Notice what makes a small PR look like a senior-mindset artifact when a recruiter or hiring manager clicks your GitHub link later — compare a low-signal PR with a high-signal one:</p>

<pre><code class="language-text">=== HIGH-SIGNAL SMALL OSS PULL REQUEST TEMPLATE ===

Title: fix(parser): handle empty query value without throwing TypeError (#418)

## Problem &amp; Reproduction
When a client sends &#96;/search?tag=&#96; (empty value), &#96;parseFilter()&#96; calls
&#96;rawValue.trim()&#96; on &#96;undefined&#96; and throws an unhandled &#96;TypeError&#96;.

Reproduced on Node v22+ with:
  node -e "import('./src/parser.js').then(m =&gt; m.parseFilter('tag='))"

## Root Cause
&#96;split('=')&#96; returned an empty string that a downstream helper converted to
&#96;undefined&#96; before validation.

## Change Summary
- Guard empty/undefined query values in &#96;src/parser.js&#96; (6 lines changed).
- Added 2 regression unit tests in &#96;test/parser.test.js&#96; covering &#96;tag=&#96; and
  &#96;tag&#96; (missing &#96;=&#96;).

## Verification
- Ran &#96;npm test&#96; locally: all 48 tests pass.
- Ran &#96;npm run lint&#96;: 0 warnings.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — "green-square farming" and Hacktoberfest typo-spam PRs.</strong> Opening 15 pull requests that change one comma in a <code>README.md</code>, or running an automated script to create fake daily commits just to turn your GitHub contribution graph solid green, backfires badly. Maintainers mark spam PRs as <code>invalid</code> or <code>spam</code>, and experienced engineering managers routinely click 2–3 PRs to inspect the actual diff. Four clean, merged PRs per year that include reproduction steps and passing unit tests carry far more weight than 50 trivial formatting edits.</p></div>

<h3>3. Writing about incidents you actually handled — without leaking secrets or NDA</h3>
<p><strong>Everyday analogy:</strong> anyone can copy a textbook recipe for phở and post it online. What makes chefs and diners trust a cook is reading a candid kitchen log: <em>"At 7:15 a.m. the broth turned cloudy because the pot boiled too hard for 12 minutes; here is how we measured the temperature, salvaged the batch, and installed a simmer mark on the stove knob so it never happens again."</em> In software engineering, <strong>writing clearly about a real bug or outage you resolved proves far more depth than summarizing official documentation</strong>.</p>

<p>Your strongest source of public technical articles is already sitting in your own terminals: incidents from your personal projects and your capstone — where you own 100% of the intellectual property — plus <strong>strictly generalized technical lessons</strong> (never client names, code, or private data) from work.</p>

<div class="note-ct">Here are write-up topics Minh could draw from <code>notes.example</code> and <code>TaskHub</code>: (1) <em>10/03/2026 — "Green Docker build, 7 minutes of 502: Alpine/musl vs Prisma glibc and the pre-push smoke check that stopped it"</em>; (2) <em>23/01 &amp; 26/01/2026 — "Why push-triggered deploys raced on a single 6 GB VPS (500 + Exited 137) and why we moved to one deterministic deploy script"</em>; (3) <em>15/04/2026 — "How pushing HEAD leaked 19 undeployed commits and why pinning the deployed SHA fixed it"</em>; (4) <em>02/05/2026 — "How dev tests polluted production R2 with 64 files and why mandatory sandbox guards matter"</em>; (5) <em>LLM Gateway — "Why unit token price lies inside agent tool loops (hidden wrapper tokens and reasoning_tokens) and how a two-tier daily cap protected our bill"</em>; (6) <em>TaskHub — "Preventing silently stalled AI agents with timed leases, heartbeats, and a 60-second Blocked scanner"</em>. Every single one is an authentic Backend/DevOps/AI engineering story!</div>

<p>Follow this four-step safe publishing pipeline every time you turn a solved incident into a public article (on your personal blog, GitHub repo docs, Dev.to, or LinkedIn):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Pick a real, bounded problem you personally solved</div><div class="lz-nsub">Prefer personal projects (<code>notes.example</code>, <code>LabFlow</code>) so there is zero employer NDA conflict. If the insight came from work, strip 100% of company/client context and rebuild a minimal public toy reproduction from scratch.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Run a hard Security &amp; NDA scrub</div><div class="lz-nsub">Remove every real IP address, VPS hostname, API key, email address, bucket name, internal URL, and client identifier. Run an automated linter (Demo 2 below) before hitting Publish.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Use the 6-part engineering structure</div><div class="lz-nsub">Context → Observable Symptom &amp; Impact → Investigation &amp; Wrong Turns → Exact Root Cause → Fix + Permanent Guardrail → Reproducible Takeaway. Keep prose short and concrete; attach sanitized logs or commands.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Connect the article to your hiring kit</div><div class="lz-nsub">Pin your top 2–3 articles on LinkedIn Featured, link one directly under the matching project bullet on your CV (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Lesson 12.1</a>), and convert the same story into a behavioral entry (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Lesson 7.4</a>).</div></div></div>
</div>

<p>Here is a complete, reusable 6-section blueprint modeled directly on <code>notes.example</code>'s real <code>10/03/2026</code> incident — notice zero secrets, no user numbers, and maximum engineering clarity:</p>

<pre><code class="language-text">=== 6-SECTION PUBLIC INCIDENT WRITE-UP BLUEPRINT ===

Title: Green Docker Build, 7 Minutes of 502: Catching an Alpine/glibc Mismatch Before Production

1. Context (2 sentences)
   I run a web platform (Next.js + Express/TypeScript + PostgreSQL/Prisma + Redis)
   on a single 6 GB VPS behind Cloudflare and nginx. Docker images are built on a
   local machine and pulled onto the VPS to avoid VPS OOM (exit 137) and build-cache bloat.

2. What Broke (Observable Symptom)
   On 10/03/2026, a backend deployment passed Docker build, registry push, and container
   swap cleanly — yet the production API entered a restart loop and returned HTTP 502
   for roughly seven minutes.

3. Investigation (What I Checked First)
   - Checked nginx upstream logs: connection refused to backend container.
   - Checked &#96;docker ps&#96; and &#96;docker logs&#96;: backend exited immediately on Prisma startup
     with a missing shared library error.

4. Root Cause
   The image was built using the wrong Dockerfile: an Alpine (musl libc) base image
   paired with a Prisma query engine binary compiled for glibc. Build succeeded because
   compilation never booted the runtime engine.

5. Fix &amp; Permanent Guardrail
   - Immediate mitigation: rolled back to the previous working image and rebuilt with
     the correct glibc-compatible Dockerfile.
   - Permanent guardrail: added a pre-push startup verification check (the container
     must boot cleanly before pushing to the registry) plus a post-deploy smoke-test
     verifying core GET routes so broken releases cannot silently slip through.

6. Key Takeaway for Readers
   "A green Docker build only proves the layers assembled — never that the binary boots
   against the base image's libc." Always test container startup before swapping traffic.</code></pre>

<h4>Run it step by step (Demo 2): Pre-Publish Public Write-up &amp; PR Safety Auditor (Node.js)</h4>
<p>Before publishing any blog post, LinkedIn note, or OSS PR description, run a local linter so you never accidentally leak an IP address, secret token, or NDA detail — and never publish empty motivation fluff. Run <code>node chay/pvbt-10-4-ho-so-cong-khai/02-public-post-safety-auditor.mjs</code> on Node 22+:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-10-4-ho-so-cong-khai/02-public-post-safety-auditor.mjs</span>
<span class="tok-comment">// Pre-publish linter for public engineering blog posts, incident write-ups,</span>
<span class="tok-comment">// and open-source PR descriptions.</span>
<span class="tok-comment">// Gate 1 (Hard Block): detects leaked IPs, API tokens, internal hostnames, or NDA client names.</span>
<span class="tok-comment">// Gate 2 (Signal Check): verifies concrete symptom, root cause, measurement, and guardrail.</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const SECURITY_RULES = [
  {
    code: 'LEAK_IP_ADDR',
    regex: /&#92;b(?:(?:25[0-5]|2[0-4]&#92;d|1?&#92;d?&#92;d)&#92;.){3}(?:25[0-5]|2[0-4]&#92;d|1?&#92;d?&#92;d)&#92;b/,
    message: 'Contains raw IPv4 address — replace with placeholder like &lt;VPS_IP&gt; or redact.',
  },
  {
    code: 'LEAK_SECRET_TOKEN',
    regex: /&#92;b(?:sk-[A-Za-z0-9]{12,}|ghp_[A-Za-z0-9]{12,}|AKIA[0-9A-Z]{16}|Bearer&#92;s+[A-Za-z0-9._-]{16,})&#92;b/,
    message: 'Contains credential/API token pattern — NEVER publish secrets or auth headers.',
  },
  {
    code: 'LEAK_INTERNAL_HOST',
    regex: /&#92;b[a-z0-9-]+&#92;.(?:internal|corp|local|fsoft&#92;.com&#92;.vn)&#92;b/i,
    message: 'Contains internal corporate hostname — remove employer/client infrastructure names.',
  },
  {
    code: 'LEAK_CLIENT_NDA',
    regex: /&#92;b(?:client&#92;s+[A-Z][a-zA-Z0-9]+|NDA&#92;s+project|internal&#92;s+repo&#92;s+https?:&#92;/&#92;/)/i,
    message: 'References specific client name or internal repository URL — generalize to public patterns.',
  },
];

const SIGNAL_CHECKS = [
  {
    code: 'MISSING_SYMPTOM_OR_CONTEXT',
    regex: /&#92;b(?:502|500|404|524|timeout|crash|outage|OOM|137|latency|error|stalled|Blocked|bug|reproduce)&#92;b/i,
    message: 'Add a concrete observable symptom (HTTP status, error code, or reproduction steps).',
  },
  {
    code: 'MISSING_ROOT_CAUSE',
    regex: /&#92;b(?:root cause|because|caused by|mismatch|glibc|musl|inode|race condition|expired|lease|misconfigured)&#92;b/i,
    message: 'Explain the actual technical root cause rather than only saying "we fixed it".',
  },
  {
    code: 'MISSING_VERIFIABLE_MEASURE',
    regex: /&#92;b(?:&#92;d+(?:&#92;.&#92;d+)?&#92;s*(?:min|mins|minutes|sec|seconds|ms|GB|MB|commits|files|hours|%)|smoke-test|unit test|assert|reproduced)&#92;b/i,
    message: 'Include a real measurement, duration, count, or reproducible check (never invent numbers).',
  },
  {
    code: 'MISSING_GUARDRAIL',
    regex: /&#92;b(?:guardrail|prevent|check|scanner|circuit breaker|smoke-test|sandbox|pin|SHA|automated|lesson)&#92;b/i,
    message: 'Close with the permanent guardrail or engineering lesson that prevents recurrence.',
  },
];

export function auditPublicDraft(text) {
  if (typeof text !== 'string' || text.trim().length === 0) {
    throw new Error('Draft text must be a non-empty string');
  }
  const securityHits = [];
  for (const rule of SECURITY_RULES) {
    if (rule.regex.test(text)) securityHits.push(rule.code);
  }
  const signalGaps = [];
  for (const check of SIGNAL_CHECKS) {
    if (!check.regex.test(text)) signalGaps.push(check.code);
  }

  let status = 'PUBLISH_READY';
  if (securityHits.length &gt; 0) {
    status = 'BLOCK_SECURITY_OR_NDA';
  } else if (signalGaps.length &gt; 0) {
    status = 'NEEDS_DEPTH';
  }
  return { status, securityHits, signalGaps };
}

function main() {
  <span class="tok-comment">// Full unit tests (7 assertions) + 4 draft checks + 10,000-draft benchmark in file</span>
  const drafts = [
    {
      id: 'DRAFT-1-LEAK',
      text: 'Fixed 502 on client GlobalPay at api-prod.internal (10.24.1.8) using token ghp_AbCdEf1234567890xyZ in 10 minutes because of glibc mismatch; added automated check.',
    },
    {
      id: 'DRAFT-2-FLUFF',
      text: 'Super proud of my weekend deployment! Coding is a journey and I am excited to grow as a software engineer.',
    },
    {
      id: 'DRAFT-3-NOTES-502',
      text: 'Postmortem: Backend API returned 502 for 7 minutes even though Docker build and push passed. Root cause: Dockerfile mismatch (Alpine/musl base with glibc Prisma engine). Guardrail: added a pre-push startup verification check and post-deploy smoke-test.',
    },
    {
      id: 'DRAFT-4-OSS-PR',
      text: 'Fix error 500 on malformed query string (reproduced in 2 unit test cases). Root cause: regex mismatch caused by unescaped parameter. Added automated regression check as a permanent guardrail.',
    },
  ];
  for (const d of drafts) {
    const res = auditPublicDraft(d.text);
    console.log(d.id, '-&gt;', res.status, res.securityHits, res.signalGaps);
  }
}</code></pre>

<div class="out">Unit tests: OK 7/7

=== Pre-Publish Public Write-up &amp; PR Audit ===
DRAFT-1-LEAK           -&gt; BLOCK_SECURITY_OR_NDA  | securityHits=4 ["LEAK_IP_ADDR","LEAK_SECRET_TOKEN","LEAK_INTERNAL_HOST","LEAK_CLIENT_NDA"] | signalGaps=0 []
DRAFT-2-FLUFF          -&gt; NEEDS_DEPTH            | securityHits=0 [] | signalGaps=4 ["MISSING_SYMPTOM_OR_CONTEXT","MISSING_ROOT_CAUSE","MISSING_VERIFIABLE_MEASURE","MISSING_GUARDRAIL"]
DRAFT-3-NOTES-502  -&gt; PUBLISH_READY          | securityHits=0 [] | signalGaps=0 []
DRAFT-4-OSS-PR         -&gt; PUBLISH_READY          | securityHits=0 [] | signalGaps=0 []

Benchmark (N=10000 drafts): publish_ready=5000, blocked=2500, elapsed=23.99 ms</div>

<p><em>Measured once on the authoring machine (macOS arm64, Node v26.8.1) — your machine's runtime will differ.</em> Notice the crucial design lesson: <code>DRAFT-1-LEAK</code> had <strong>zero</strong> signal gaps (it was technically detailed!), yet Gate 1 hard-blocked it because a single leaked IP, token, or client name can violate an NDA or invite an attack on your own VPS.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — pasting raw production screenshots, private logs, or employer architecture diagrams into a public post.</strong> A single uncropped terminal screenshot often exposes an SSH host IP, a <code>Bearer</code> header, an internal Jira/GitLab domain, or a customer email. Even worse, publishing an internal outage from your or product-company job without written approval breaks your NDA (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Software Teamwork 10.1</a>). Always publish real incidents from <em>your own</em> systems or recreate a generic, company-free demo from scratch.</p></div>

<h3>4. Personal projects with real users — and your first short tech talks</h3>
<p><strong>Everyday analogy:</strong> there is a world of difference between a plastic model airplane glued together from a box kit and a small remote-controlled plane that actually flies in the park, crashes once into a tree, gets its wing reinforced with tape, and flies ten more weekends. A weekend tutorial clone ("Todo app," "Netflix UI clone") is the plastic kit; <strong>a small project with real users — even 5–30 real classmates, lab assistants, or learners — is the plane that actually flies</strong>.</p>

<h4>What separates a "living project" from a tutorial clone</h4>
<p>You do <strong>not</strong> need ten thousand users for a side project to impress big-tech interviewers. You need <strong>verifiable proof that real people depend on it and that you operated it through real friction</strong>. Compare how recruiters and engineers read the two:</p>

<table>
<thead>
<tr><th>Dimension</th><th>Dead Tutorial Clone</th><th>Living Project with Real Users</th></tr>
</thead>
<tbody>
<tr><td><strong>Origin of requirements</strong></td><td>Copied step-by-step from a 6-hour video.</td><td>Solves a concrete real problem (learning platform, lab booking &amp; IoT device lending, personal issue tracker).</td></tr>
<tr><td><strong>Commit history</strong></td><td>30 commits in one weekend, then zero commits forever.</td><td>Iterative commits across months: bug fixes, schema updates, disk-cleanup cron, cost caps, user-driven improvements.</td></tr>
<tr><td><strong>Operations &amp; failure proof</strong></td><td>Runs only on <code>localhost:3000</code>; never broke under real usage.</td><td>Live URL behind HTTPS, smoke-test after deploy, documented real incidents (e.g., <code>502</code>, disk space, Cloudflare 524 timeout handling).</td></tr>
<tr><td><strong>User proof (honest!)</strong></td><td>No users, or suspiciously rounded fake claims ("10,000+ users").</td><td>Honest, verifiable scope: "[fill in real active users/classmates you actually measured]" + real bug reports or feature requests solved.</td></tr>
<tr><td><strong>Public safety boundary</strong></td><td>Hardcoded test keys or open admin routes.</td><td>Clear separation between dev/test sandboxes and production storage/email (lesson from <code>02/05/2026</code> on <code>notes.example</code>).</td></tr>
</tbody>
</table>

<h4>Run it step by step (Demo 3): Personal Project Public-Evidence Audit (Python + NumPy)</h4>
<p>Before featuring a project at the top of your CV, GitHub, and portfolio, score it honestly on five pillars: <code>LiveOps (0.20)</code>, <code>RealUsage (0.25)</code>, <code>Maintenance (0.20)</code>, <code>TradeoffDocs (0.20)</code>, and <code>SafeBoundary (0.15)</code>. Notice the safety gate: if <code>SafeBoundary &lt; 5.0</code> (for instance, dev tests writing to production R2 or sending real emails), the verdict is <strong><code>FIX_SAFETY_FIRST</code></strong> regardless of feature richness! And to reach <strong><code>STRONG_PORTFOLIO_PROOF</code></strong>, the project needs weighted score <code>&gt;= 7.5</code> <em>and</em> both <code>RealUsage &gt;= 6.0</code> and <code>Maintenance &gt;= 6.0</code>.</p>
<ul>
<li><strong>Hand-worked verification (3 synthetic archetypes):</strong>
  <ul>
    <li><em>Clone <code>[2, 0, 1, 2, 7]</code>:</em> <code>0.20(2) + 0.25(0) + 0.20(1) + 0.20(2) + 0.15(7) = 0.40 + 0 + 0.20 + 0.40 + 1.05 = 2.05</code> ⇒ <code>TUTORIAL_CLONE_NOISE</code>.</li>
    <li><em>Live app with prod keys in dev <code>[8, 7, 7, 7, 3]</code>:</em> <code>1.60 + 1.75 + 1.40 + 1.40 + 0.45 = 6.60</code>, but <code>SafeBoundary = 3.0 &lt; 5.0</code> ⇒ <code>FIX_SAFETY_FIRST</code>.</li>
    <li><em>Living platform <code>[9, 8, 8.5, 8.5, 9]</code>:</em> <code>1.80 + 2.00 + 1.70 + 1.70 + 1.35 = 8.55</code> ⇒ <code>STRONG_PORTFOLIO_PROOF</code>.</li>
  </ul>
</li>
</ul>

<p>Run <code>.venv/bin/python chay/pvbt-10-4-ho-so-cong-khai/03-project-evidence-verifier.py</code>:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-10-4-ho-so-cong-khai/03-project-evidence-verifier.py</span>
<span class="tok-comment"># Evaluates a personal project's "Live-User Evidence Score" (0..10) across 5 pillars:</span>
<span class="tok-comment"># [Live Deployment, Real Usage/Feedback Loop, Ongoing Maintenance, Design/Trade-off Docs, Safe Public Boundary]</span>
<span class="tok-comment"># All project profiles are SYNTHETIC instructional examples.</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)

WEIGHTS = np.array([0.20, 0.25, 0.20, 0.20, 0.15], dtype=float)
PILLARS = ["LiveOps", "RealUsage", "Maintenance", "TradeoffDocs", "SafeBoundary"]


def score_projects(matrix: np.ndarray, weights: np.ndarray = WEIGHTS) -&gt; tuple[np.ndarray, list[str]]:
    if matrix.ndim != 2 or matrix.shape[1] != 5:
        raise ValueError("matrix must have shape (n, 5)")
    if np.any((matrix &lt; 0.0) | (matrix &gt; 10.0)):
        raise ValueError("pillar scores must be within [0, 10]")

    weighted = matrix @ weights
    tiers: list[str] = []
    for row, w in zip(matrix, weighted):
        if row[4] &lt; 5.0:
            tiers.append("FIX_SAFETY_FIRST")
        elif w &gt;= 7.5 and row[1] &gt;= 6.0 and row[2] &gt;= 6.0:
            tiers.append("STRONG_PORTFOLIO_PROOF")
        elif w &gt;= 5.0:
            tiers.append("DEVELOPING_PROOF")
        else:
            tiers.append("TUTORIAL_CLONE_NOISE")
    return weighted, tiers


def bar_chart(val: float, width: int = 20) -&gt; str:
    n = int(round((val / 10.0) * width))
    return "#" * n + "." * (width - n)


def main() -&gt; None:
    <span class="tok-comment"># Full 6 unit tests + 5 synthetic project profiles + 50,000-project benchmark in file</span>
    profiles = [
        ("P1: Weekend Netflix/Todo Clone", [2.0, 0.0, 1.0, 2.0, 7.0]),
        ("P2: Deployed Once, Abandoned", [7.0, 3.0, 2.0, 5.0, 7.0]),
        ("P3: Live App, Prod Keys in Dev", [8.0, 7.0, 7.0, 7.0, 3.0]),
        ("P4: LabFlow / Student Pilot", [7.5, 6.5, 6.5, 7.5, 8.0]),
        ("P5: Living Production Platform", [9.0, 8.0, 8.5, 8.5, 9.0]),
    ]
    mat = np.array([row for _, row in profiles], dtype=float)
    weighted, tiers = score_projects(mat)
    for (name, _), score, tier in zip(profiles, weighted, tiers):
        print(f"{name:32s} | score={score:4.2f}/10 [{bar_chart(score)}] | {tier}")</code></pre>

<div class="out">Unit tests: OK 6/6

=== Personal Project Public-Evidence Audit (Synthetic Rubric) ===
P1: Weekend Netflix/Todo Clone   | score=2.05/10 [####................] | TUTORIAL_CLONE_NOISE
P2: Deployed Once, Abandoned     | score=4.60/10 [#########...........] | TUTORIAL_CLONE_NOISE
P3: Live App, Prod Keys in Dev   | score=6.60/10 [#############.......] | FIX_SAFETY_FIRST
P4: LabFlow / Student Pilot      | score=7.12/10 [##############......] | DEVELOPING_PROOF
P5: Living Production Platform   | score=8.55/10 [#################...] | STRONG_PORTFOLIO_PROOF

Benchmark (N=50000 synthetic projects): strong_proof=1.70%, elapsed=2.71 ms</div>

<p><em>Measured once on the authoring machine (macOS arm64, Python 3.14.6, NumPy 2.5.2) — your machine's runtime will differ.</em> Notice how <code>LabFlow</code> as a student pilot (even with one classroom of real testers booking rooms or logging lab equipment) already crosses out of tutorial-clone noise — and <code>notes.example</code>, once documented with its architecture, smoke-tests, cost guardrails, and sandbox separation, sits right in the top proof tier! (You will explore building and launching solo products further in future deep dives in <a href="/courses/solo-product">Solo Product</a> and <a href="/courses/inside-cuongthai">Inside cuongthai.com</a>.)</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — inflating user counts or claiming fake traffic on a personal project.</strong> Writing "10,000+ active users" when only your 4 project teammates clicked the site is one of the fastest ways to fail a big-tech behavioral deep dive. Experienced interviewers ask two follow-up questions ("How did you measure active users? What broke at peak traffic?") and spot exaggeration instantly. Honest scale — "built for [insert your real measured number] classmates/learners on a 6 GB VPS, handled real deploy and cost incidents" — earns immediate respect for integrity and ownership.</p></div>

<h4>Tech talks for introverted engineers (you do not start on a 500-person stage)</h4>
<p><strong>Everyday analogy:</strong> nobody learns to swim by jumping off a 10-meter Olympic diving board on day one. You start in waist-deep water where you can touch the floor. Tech talks follow the exact same four-rung ladder — especially if you are naturally quiet or still building spoken English fluency (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Level Up Yourself 3.4</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">Lesson 8.3</a>):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Rung 1</span><span class="lz-t">3-min solo screen recording</span><span class="lz-d">Walk through one diagram or one incident you wrote (e.g., 502 Alpine/glibc or LLM cost cap). Watch it back once, fix filler words, optionally embed in your README.</span></div>
<div class="lz-step"><span class="lz-k">Rung 2</span><span class="lz-t">5-min lightning talk to peers</span><span class="lz-d">Share one real debugging lesson with 5–15 classmates, your capstone team, or a campus tech club. Zero stage pressure; real Q&amp;A practice.</span></div>
<div class="lz-step"><span class="lz-k">Rung 3</span><span class="lz-t">10-min internal team brown-bag</span><span class="lz-d">During your internship or Step-2 product job, volunteer a 10-minute Friday lunch sharing on a clean tool/pattern (e.g., Docker multi-stage pitfalls or PostgreSQL indexing).</span></div>
<div class="lz-step"><span class="lz-k">Rung 4</span><span class="lz-t">15-min local meetup / community talk</span><span class="lz-d">Once you have 2–3 written incident posts and internal talks under your belt, submit a short lightning talk to a local Node.js, DevOps, or AI developer meetup (Vietnam or regional).</span></div>
</div>

<p>Reuse this exact 5-minute lightning talk outline so you never freeze on slide 1 — even in simple, clear English:</p>

<pre><code class="language-text">=== 5-MINUTE LIGHTNING TALK BLUEPRINT (5 SLIDES, ~1 MIN EACH) ===

Slide 1 — The Hook (0:00–0:45):
  "Hi everyone, I am [Name]. Last March, my Docker build passed, my push passed,
   and my API still returned HTTP 502 for seven minutes. Here is why — and the
   10-line check that prevented it from happening again."

Slide 2 — Architecture in 3 Boxes (0:45–1:45):
  Show a clean 3-box diagram (Local build -&gt; Registry -&gt; Single 6 GB VPS behind nginx).
  Point to WHERE the failure appeared.

Slide 3 — What Fooled Me (1:45–2:45):
  Explain the false assumption ("green build = runnable container") and the exact log
  clue showing Alpine/musl vs glibc Prisma mismatch.

Slide 4 — The Permanent Guardrail (2:45–3:45):
  Show the two guardrails: pre-push startup check + post-deploy 404 smoke-test.

Slide 5 — One Rule to Take Home + Q&amp;A (3:45–5:00):
  "Never trust a build step that never boots the runtime. Thank you — happy to take
   any questions; if I do not know something, I will say so honestly."</code></pre>

<h3>5. What if… and the adversary / security angle of being public</h3>
<p>Putting engineering work in public raises real questions and real risks. Here is how to navigate three common "What if…?" situations:</p>
<ul>
<li><strong>What if my English is still weak — should I write in Vietnamese or English?</strong> Use a <strong>bilingual stepping-stone rule</strong>: write your first draft in Vietnamese so your technical thinking stays sharp and natural, then publish a clean, simple-English summary (or parallel English version) using short sentences. Global recruiters and open-source maintainers do <em>not</em> expect literary prose — they value clear headings, exact error codes, and honest trade-offs.</li>
<li><strong>What if someone criticizes my code or points out a flaw in my blog post?</strong> Celebrate it instead of hiding! Saying <em>"Thank you for catching that edge case — I verified your reproduction, updated the post, and added a note at the top"</em> demonstrates the exact <strong>Growth Mindset</strong> described on <a href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">Microsoft's official hiring tips</a> and Google's collaborative culture. Defensive arguing in public comment threads damages your reputation far more than an honest technical bug ever could.</li>
<li><strong>What if I have zero time during final exams or intense OJT sprints?</strong> Never burn out trying to post weekly. One solid incident write-up every two months and one small OSS PR per quarter (the Plan D rhythm in Demo 1) equals <strong>6 deep articles and 4 merged PRs per year</strong> — already putting you ahead of the vast majority of student and junior applicants without harming your GPA or job performance.</li>
</ul>

<h4>Adversary, security &amp; ethics angle: public trust vs supply-chain and social-engineering threats</h4>
<p>Public visibility cuts both ways — two real documented incidents teach essential lessons for anyone publishing code or articles:</p>
<ul>
<li><strong>Why radical honesty in public postmortems earns lasting respect (GitLab.com, 31/01/2017):</strong> when GitLab suffered a major production database outage on 31/01/2017, they did not cover it up or blame a junior engineer. They published a detailed, blameless public postmortem (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab Official Postmortem, Feb 10, 2017</a>) documenting exact root causes, broken backup assumptions, and concrete engineering fixes. That single transparent article became an industry benchmark — proving that <em>owning a mistake publicly with rigor builds trust rather than shame</em>.</li>
<li><strong>Supply-chain risk in open source (Ultralytics PyPI, 12/2024):</strong> as documented by PyPI's security team (<a href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">PyPI Blog, Dec 11, 2024</a>), attackers exploited a vulnerable GitHub Actions pull-request workflow to steal a publishing token and ship malicious Ultralytics versions (<code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code>). <strong>Two practical defenses for you:</strong> (1) as an OSS contributor, understand why maintainers strictly scrutinize PRs touching <code>.github/workflows/</code>, dependency lockfiles, or build scripts — never submit unsolicited CI/dependency rewrites; (2) as an owner of public repos (like <code>LabFlow</code>), never run untrusted PR code with repository write tokens or production secrets, and keep GitHub secret scanning enabled.</li>
<li><strong>Beware AI-generated "slop" posts and credential harvesting:</strong> pasting an AI-generated blog post you never tested onto your portfolio is a silent career trap — when a big-tech interviewer probes line 3 of your own article and you cannot explain it, trust collapses immediately. Likewise, once your email/GitHub is public, expect phishing messages offering "paid sponsorships" or "urgent OSS collaborations" asking you to run an unknown script — verify everything and never run untrusted binaries on your main machine.</li>
</ul>

<h3>6. How companies actually evaluate a public track record</h3>
<p>Let us be completely realistic about how Shopee, Grab, Amazon/AWS, Google, Microsoft, Apple, NVIDIA, and Meta treat public work — no myths, no exaggeration:</p>
<ul>
<li><strong>A public track record does NOT bypass the hiring bar:</strong> as published on <a href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">Google's How We Hire</a> and Amazon's official hiring pages, every candidate still passes the standardized coding, design, and behavioral loops. An open-source PR or popular blog post will never excuse failing a timed coding interview.</li>
<li><strong>Where it DOES create an unfair legal advantage — getting past the resume screen and winning referrals:</strong> when you ask an engineer at Shopee, Grab, or Google for a referral (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Lesson 10.3</a>), or when a sourcer searches GitHub/LinkedIn, one link to a crisp incident write-up or live platform lets them verify in 90 seconds that you write clean code, debug real systems, and communicate clearly.</li>
<li><strong>It strengthens team matching and leveling signals:</strong> after clearing general loops (such as Google's team-matching stage or hiring-manager interviews at AWS/Microsoft/NVIDIA), hiring managers choose among multiple passing candidates. A candidate who has publicly documented real PostgreSQL/Docker/LLM gateway trade-offs (or published clean ML/MLOps experiments as you build toward <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>) gives the manager immediate confidence about ramp-up speed.</li>
<li><strong>It doubles as pre-rehearsed behavioral and design ammunition:</strong> every public incident post and 5-minute lightning talk forces you to organize context, root cause, metrics, and trade-offs — the exact muscles tested in system design, SRE, and behavioral rounds.</li>
</ul>

<h3>7. What interviewers will ask</h3>
<p>When you list an open-source contribution, a technical article, a live personal project, or a talk on your CV, expect interviewers to drill directly into it:</p>
<ul>
<li><strong>Intern / Fresher (OJT → Vietnamese product company):</strong> <em>"I clicked the link to your personal project / incident write-up on your CV. Walk me through the hardest bug you fixed there."</em>
  <ul>
    <li><strong>Short model answer:</strong> "On <code>notes.example</code>, a backend deploy passed Docker build and push cleanly on 10/03/2026, then entered a restart loop and returned <code>502</code> for about seven minutes. Checking container logs showed I had built with an Alpine/musl Dockerfile while Prisma's query engine required glibc. I rolled back, rebuilt with the matching Dockerfile, and added a pre-push startup check plus a post-deploy <code>404</code> smoke-test so a green build can never slip broken into production again."</li>
    <li><strong>Follow-up "why" probe:</strong> "Why did the Docker build succeed if the Prisma engine could not run, and how does your pre-push check verify runtime readiness without slowing down deploys too much?"</li>
    <li><strong>Common mistake:</strong> Listing a blog post or GitHub project you barely remember — or blaming "Docker acted weird" instead of naming the exact root cause and permanent guardrail.</li>
  </ul>
</li>
<li><strong>1–2 years (Backend / DevOps / AI Engineer → Step 2A/2B):</strong> <em>"Tell me about an open-source contribution you made — how did you choose it, and how did you handle review feedback?"</em>
  <ul>
    <li><strong>Short model answer:</strong> "While building [your real Node.js/Python feature], I hit an unhandled edge case in [library name] when [exact input]. I checked existing issues, wrote a minimal reproduction script, and opened a 25-line PR with two regression tests. The maintainer asked me to simplify the helper and avoid breaking backward compatibility for [old behavior]; I updated the branch, re-ran the full test suite, and the PR merged."</li>
    <li><strong>Follow-up "why" probe:</strong> "How did you verify your fix did not degrade performance or break existing callers?"</li>
    <li><strong>Common mistake:</strong> Overstating a one-line README typo fix as "I contributed core features to [famous repo]" — interviewers can click the PR URL in five seconds.</li>
  </ul>
</li>
<li><strong>2–3 years (Regional Step 2B → Shopee / Grab / Senior-leaning Mid):</strong> <em>"You built a live personal project and wrote about real trade-offs. What constraint forced a design decision you would not have learned from a tutorial?"</em>
  <ul>
    <li><strong>Short model answer:</strong> "Running <code>notes.example</code> on a single 6 GB VPS behind Cloudflare forced sample operational trade-offs: Cloudflare times out requests around 100–125 seconds (HTTP 524), so long AI tasks cannot sit on a synchronous HTTP request — they must stream or run in the background. On cost, measuring our LLM gateway showed that a cheaper per-token model cost multiples more inside an agent tool loop due to hidden wrapper tokens and <code>reasoning_tokens</code>, so we mapped models by task and added a two-tier daily spend cap."</li>
    <li><strong>Follow-up "why" probe:</strong> "If traffic grew tenfold tomorrow, which bottleneck on that single VPS would break first, and what metric would warn you before users noticed?"</li>
    <li><strong>Common mistake:</strong> Talking only about UI frameworks or claiming "it scales infinitely" without concrete resource ceilings (RAM, disk, timeouts, API budget).</li>
  </ul>
</li>
<li><strong>3+ years (Step 3 → Global Big Tech SWE / SRE / AI Engineer):</strong> <em>"Have you ever shared an engineering lesson or technical talk that changed how other engineers worked — and how did you handle pushback?"</em>
  <ul>
    <li><strong>Short model answer:</strong> "After documenting our deployment race conditions and adding a single deterministic deploy script pinning the deployed commit SHA, I gave a short internal talk showing the exact failure timeline and why simple CI queuing did not block duplicate releases. Two teammates pushed back that manual gates might slow hotfixes; we agreed to measure rollback speed and keep a fast, audited rollback path while enforcing the version lock."</li>
    <li><strong>Follow-up "why" probe:</strong> "What would you have done if the team still disagreed after your talk?"</li>
    <li><strong>Common mistake:</strong> Describing a one-way lecture ("I taught everyone the right way") instead of showing evidence-driven persuasion, listening to pushback, and measurable adoption.</li>
  </ul>
</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run Demo 1 on your machine: <code>.venv/bin/python chay/pvbt-10-4-ho-so-cong-khai/01-public-signal-compounding.py</code> (or <code>python3</code> in your venv with <code>numpy</code>) and verify it outputs <code>Unit tests: OK 6/6</code> and confirms why Plan D (small &amp; steady) beats Plan B (typo burst) and Plan C (dead tutorial clones).</li>
<li>Run Demo 2: <code>node chay/pvbt-10-4-ho-so-cong-khai/02-public-post-safety-auditor.mjs</code> and confirm <code>Unit tests: OK 7/7</code>. Then write a <strong>6–8 line draft</strong> of one real incident you personally solved (for example from <code>notes.example</code> or <code>LabFlow</code>) and pass it into <code>auditPublicDraft()</code> until it returns <code>PUBLISH_READY</code> with <code>securityHits=0</code> and <code>signalGaps=0</code>.</li>
<li>Run Demo 3: <code>.venv/bin/python chay/pvbt-10-4-ho-so-cong-khai/03-project-evidence-verifier.py</code> and confirm <code>Unit tests: OK 6/6</code>. Score your top personal project honestly on the 5 pillars (<code>LiveOps</code>, <code>RealUsage</code>, <code>Maintenance</code>, <code>TradeoffDocs</code>, <code>SafeBoundary</code>) and identify the single lowest pillar to upgrade this month.</li>
<li>Pick <strong>one concrete 90-day public deliverable</strong> aligned with your roadmap (<a href="/roadmap/devops">/roadmap/devops</a>, <a href="/roadmap/backend">/roadmap/backend</a>, or <a href="/roadmap/ai-engineer">/roadmap/ai-engineer</a>): (a) one small useful OSS issue/PR on a Node.js, Docker, or Python tool you actually use, (b) one published 6-section incident write-up (passing Demo 2), and (c) one 3–5 minute solo recorded lightning talk using the 5-slide outline in Section 4 — ready to integrate into <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-5-lab">Lab 10</a>.</li>
</ol>
<p><strong>Done when:</strong> All three scripts pass their unit tests (<code>OK 6/6</code>, <code>OK 7/7</code>, <code>OK 6/6</code>) on your machine; your real incident draft passes <code>auditPublicDraft()</code> with status <code>PUBLISH_READY</code>; and you have saved your 90-day public-track-record commitment (1 OSS target repo + 1 incident post title + 1 5-minute lightning talk topic).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Public Track Record</span><span class="v">A verifiable, dated body of public engineering evidence (merged OSS PRs, incident write-ups, maintained live projects, and tech talks) that backs up resume claims.</span></div>
<div class="kv"><span class="k">Maintainer</span><span class="v">A volunteer or core engineer responsible for reviewing PRs, guarding code quality, and shipping releases for an open-source repository.</span></div>
<div class="kv"><span class="k">Green-Square Farming</span><span class="v">Artificially inflating a GitHub contribution graph with trivial typo PRs or automated empty commits — easily spotted and discounted by hiring managers.</span></div>
<div class="kv"><span class="k">Blameless Public Postmortem</span><span class="v">A transparent technical write-up of a real outage focusing on timeline, systemic root causes, and permanent guardrails rather than blaming individuals.</span></div>
<div class="kv"><span class="k">Living Project</span><span class="v">A deployed personal system maintained across months for real users, featuring real operational constraints, bug fixes, and safe dev/prod boundaries.</span></div>
<div class="kv"><span class="k">Lightning Talk</span><span class="v">A short, focused 5–10 minute technical presentation centered on one concrete lesson or debugging story — ideal for introverted engineers starting out.</span></div>
<div class="kv"><span class="k">NDA Sanitization</span><span class="v">Stripping all client names, internal hostnames, IPs, credentials, and proprietary code before sharing a generalized engineering lesson publicly.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A public track record does not replace passing big-tech coding or design loops, but it dramatically lowers recruiter and referral skepticism by turning CV claims into inspectable proof.</li>
<li>Consistency beats intensity: Demo 1 shows that a sustainable 3–4 hours/week rhythm (maintaining 1 live project, 1 incident write-up every 2 months, 1 small real OSS PR per quarter, 1 short talk every 6 months) compounds far beyond one-week typo bursts or abandoned tutorial clones.</li>
<li>Start open source from friction you actually hit in tools you use daily — minimal bug reproductions, regression unit tests, accurate doc fixes, and small scoped bug fixes earn maintainer respect.</li>
<li>Turn real incidents from your own systems into structured 6-section write-ups, and always run a pre-publish safety audit (Demo 2) so zero IPs, tokens, or NDA details ever leak.</li>
<li>One living personal project with honest, verifiable real users and safe dev/prod isolation beats ten dead tutorial clones — never inflate user numbers.</li>
<li>Build speaking confidence gradually on the four-rung ladder (3-min solo recording → 5-min peer lightning talk → 10-min internal brown-bag → local meetup), carrying your strongest public artifacts straight into <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-5-lab">Lab 10</a> and your capstone kit (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Lesson 12.1</a>).</li>
</ul>

<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">Read a gold-standard public incident write-up to see how honest timelines, root causes, and guardrails build deep engineering credibility.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture (Official Free Book)</span><span class="lc-sub">Learn the blameless postmortem structure you can adapt directly for public engineering articles and interview discussions.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">PyPI Security Blog — Ultralytics Supply-Chain Attack Analysis (Dec 2024)</span><span class="lc-sub">Understand real open-source CI/CD supply-chain risks so you contribute safely and protect your own public repositories.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub Open-Source Reference)</span><span class="lc-sub">Inspect how a widely respected public engineering repository structures clear READMEs, diagrams, and contribution guidelines.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire (Official Guide)</span><span class="lc-sub">Verify directly how big tech evaluates concrete problem-solving evidence alongside standardized interview loops.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Tips (Official Guide)</span><span class="lc-sub">See how Microsoft frames growth mindset, continuous learning, and sharing lessons from mistakes during hiring.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.4 · Bậc thang nhiều năm</span>
<h2>Hồ sơ công khai biến những dòng tự nhận trên CV thành bằng chứng kỹ thuật kiểm chứng được — qua mã nguồn mở nhỏ mà đều, bài viết về sự cố thật, dự án sống và bài nói ngắn</h2>
<p class="lead">Qua <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Bài 10.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Bài 10.2</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Bài 10.3</a>, bạn đã vẽ ra bậc thang nhiều năm từ thực tập công ty outsourcing lên công ty sản phẩm, công ty khu vực (Shopee, Grab) rồi big tech toàn cầu. Nhưng hàng nghìn ứng viên đều ghi y hệt nhau trên CV một trang: "xây REST API", "dùng Docker", "gỡ lỗi production". Điều gì khiến một kỹ sư muốn giới thiệu nội bộ hoặc một hiring manager (quản lý tuyển dụng) dừng lại đọc ba phút thay vì lướt qua trong sáu giây? Câu trả lời là <strong>public track record (hồ sơ thành tích công khai)</strong> — những sản phẩm kỹ thuật thật ai cũng tự mở xem được trước khi gọi phỏng vấn. Học xong bài này, bạn sẽ biết cách duy trì đóng góp open source (mã nguồn mở) nhỏ mà đều, biến sự cố thật đã xử lý thành bài viết kỹ thuật sạch NDA, nâng cấp dự án cá nhân từ bản chép tutorial chết thành hệ thống có người dùng thật, và thực hiện bài nói ngắn đầu tiên ngay cả khi bạn hướng nội và còn yếu tiếng Anh.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-15-1-ho-so-github">Git &amp; GitHub 15.1 (Hồ sơ GitHub như một CV)</a>, <a href="/courses/git/learn?lessonSlug=git-15-4-dong-gop-ma-nguon-mo">Git &amp; GitHub 15.4 (Đóng góp mã nguồn mở lần đầu)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">IT Interview Prep 1.3 (GitHub và portfolio làm chỗ dựa cho CV)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Software Teamwork 10.1 (NDA và những gì được nói)</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Software Teamwork 5.4 (Báo cáo sau sự cố — postmortem)</a>: cách fork kho mã, mở PR cơ bản, ghim kho sạch đẹp với README rõ ràng và giữ ranh giới NDA nền tảng. Trước đó trong chính khoá này, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-6-lay-phong-van">Bài 1.6</a> đã dạy lọc CV big tech và nhắn recruiter, còn <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">Bài 5.5</a> dạy trình bày postmortem không đổ lỗi trong vòng SRE. Bài này <strong>không</strong> giảng lại thao tác Git hay bố cục hồ sơ GitHub — mà tập trung hoàn toàn vào <strong>chiến lược tích luỹ nhiều năm tạo bằng chứng công khai có tín hiệu cao: mã nguồn mở nhỏ mà đều, bài viết phân tích sự cố thật, dự án sống có người dùng thật và bài nói ngắn vừa sức</strong>.</p></div>

<h3>1. Vì sao hồ sơ công khai tích luỹ sức mạnh nhanh hơn một bản CV bóng bẩy</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy tưởng tượng bạn cần thuê thợ sửa máy ô tô. Thợ A đưa một tờ rơi in bóng loáng ghi "Chuyên gia động cơ 10/10". Thợ B đưa một cuốn sổ tay ghi ngày tháng rõ ràng của sáu ca sửa máy thật: ảnh ron máy mòn, thông số lực siết đã đo, lỗi tự bắt được trước khi chạy thử, và ba người hàng xóm có xe chạy êm sau khi Thợ B sửa. Dù Thợ A có thể cũng giỏi, <strong>Thợ B giảm rủi ro cho người thuê ngay lập tức vì công việc của họ kiểm chứng được</strong>. Trong tuyển dụng công nghệ toàn cầu, hồ sơ công khai chính là cuốn sổ tay ghi ngày tháng đó.</p>

<p>Xây hồ sơ công khai <strong>không</strong> có nghĩa là phải trở thành người nổi tiếng trên mạng xã hội, đăng bài gây tranh cãi hay tự viết ra nhân hệ điều hành mới. Đó là một bộ bằng chứng kỹ thuật âm thầm, kiểm chứng được, tích luỹ qua 12–36 tháng song song với việc học và đi làm, gồm 4 tầng:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4 · Bài nói kỹ thuật (Tech Talks)</span><span class="lz-v">Các bài lightning talk (bài nói nhanh 5–15 phút) tại câu lạc bộ trường, buổi brown-bag session (chia sẻ nội bộ giờ nghỉ trưa) ở công ty hoặc meetup cộng đồng — chứng minh bạn giải thích được đánh đổi kỹ thuật và trả lời câu hỏi bất ngờ.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Bài viết sự cố &amp; kiến trúc</span><span class="lz-v">Các bài postmortem (phân tích sau sự cố) công khai, nhật ký gỡ lỗi và ghi chú kiến trúc dựa trên log và số đo thật — cho thấy bạn tư duy ra sao khi hệ thống gãy, không chỉ khi làm theo hướng dẫn suôn sẻ.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Dự án cá nhân đang sống</span><span class="lz-v">Một hoặc hai hệ thống chạy thật có người dùng thật, ràng buộc vận hành thật và lịch sử commit đều qua nhiều tháng — chứng minh tinh thần làm chủ, ý thức chi phí và khả năng cải tiến dài hơi.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Mã nguồn mở nhỏ mà đều</span><span class="lz-v">Các Pull Request / PR (yêu cầu gộp mã) nhỏ đã được gộp: sửa lỗi nhỏ, thêm unit test bị thiếu, báo lỗi có ca tái hiện gọn hoặc sửa tài liệu sai ở chính các công cụ bạn dùng hằng tuần (hệ sinh thái Node.js/Express, Prisma, Docker, thư viện Python/AI).</span></div>
</div>

<h4>Vì sao đều đặn thắng đứt kiểu "cày bùng nổ một tuần" (trực giác → tính tay → NumPy)</h4>
<p>Nhiều sinh viên làm hồ sơ công khai theo kiểu ôn thi nước rút: dồn một cuối tuần tháng 10 mở 20 PR sửa lỗi chính tả lặt vặt, đẩy bốn bản chép tutorial bỏ dở lên GitHub, rồi im bặt suốt hai năm sau. Quản lý tuyển dụng nhìn ra kiểu đó trong mười giây. Ta hãy mô hình hoá vì sao <strong>đóng góp nhỏ mà đều</strong> lại tích luỹ vượt trội.</p>
<ul>
<li><strong>Trực giác đời thường:</strong> tưới cho cây một cốc nước mỗi tuần trong hai năm sẽ ra một cái cây khoẻ; dội 50 lít một lần rồi bỏ đi 23 tháng chỉ còn đất khô. Hơn nữa, PR rác sửa dấu phẩy giống như tưới nước muối — maintainer (người duy trì kho mã) và nhà tuyển dụng tính giá trị của nó bằng 0.</li>
<li><strong>Công thức (Điểm tháng + Suy hao theo độ mới + Hệ số đều đặn):</strong> gọi véc-tơ chất lượng tháng <code>m</code> là <code>q<sub>m</sub> = [OSS, Writing, LiveProj, Talks]</code> (mỗi trục từ 0 đến 10), với bộ trọng số giảng dạy <code>w = [0.25, 0.30, 0.30, 0.15]</code> (tổng = <code>1.00</code>). Nếu tháng đó bị gắn cờ spam (ví dụ đợt PR sửa chính tả hàng loạt), trục OSS bị đưa về 0 trước khi tính:
  <br><code>s<sub>m</sub> = 0.25·OSS<sub>adj</sub> + 0.30·Writing + 0.30·LiveProj + 0.15·Talks</code>.
  <br>Trong <code>N</code> tháng với hệ số suy hao trí nhớ nhẹ <code>d = 0.94</code> mỗi tháng (việc mới tươi hơn nhưng việc cũ vẫn còn cộng dồn), đặt <code>decayed_sum = Σ s<sub>m</sub> · 0.94<sup>(N - 1 - m)</sup></code> và <code>consistency = active_months / N</code> (đếm số tháng có <code>s<sub>m</sub> &gt;= 1.5</code>). Khi đó:
  <br><code>Index = decayed_sum · (0.5 + 0.5 · consistency)</code>.
</li>
<li><strong>Ví dụ số nhỏ tính tay (3 tháng với nhịp bền vững của sinh viên):</strong>
  <ul>
    <li><em>Tháng 1 (duy trì dự án sống = 5,5):</em> <code>s<sub>1</sub> = 0,30 × 5,5 = 1,65</code> (đạt tháng hoạt động).</li>
    <li><em>Tháng 2 (1 bài viết sự cố = 7,5 + duy trì dự án sống = 5,5):</em> <code>s<sub>2</sub> = 0,30 × 7,5 + 0,30 × 5,5 = 2,25 + 1,65 = 3,90</code> (hoạt động).</li>
    <li><em>Tháng 3 (1 PR mã nguồn mở nhỏ có ích = 6,5 + duy trì dự án sống = 5,5):</em> <code>s<sub>3</sub> = 0,25 × 6,5 + 0,30 × 5,5 = 1,625 + 1,65 = 3,275</code> (hoạt động).</li>
    <li><em>Tổng có suy hao:</em> <code>1,65 × 0,94² + 3,90 × 0,94 + 3,275 = 1,65 × 0,8836 + 3,666 + 3,275 = 1,45794 + 3,666 + 3,275 = 8,39894 ≈ 8,40</code>.</li>
    <li><em>Độ đều đặn:</em> <code>3 / 3 = 1,0</code> ⇒ <code>Index = 8,40 × (0,5 + 0,5 × 1,0) = 8,40</code>.</li>
  </ul>
</li>
</ul>

<h4>Chạy thử từng bước (Demo 1): Mô hình tích luỹ hồ sơ công khai 24 tháng (Python + NumPy)</h4>
<p>Chạy <code>.venv/bin/python chay/pvbt-10-4-ho-so-cong-khai/01-public-signal-compounding.py</code> (hoặc <code>python3</code> trong venv Python 3.11+ có cài <code>numpy</code> trên máy bạn). Toàn bộ bốn kịch bản và trọng số là <strong>dữ liệu tổng hợp minh hoạ giảng dạy</strong> (không phải công thức chấm chính thức của công ty nào). Chương trình kiểm lại phép tính tay 3 tháng bằng 6 unit test, so sánh 4 chiến lược 24 tháng kèm biểu đồ cột chữ, và đo tốc độ trên 50.000 dòng thời gian tổng hợp:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-10-4-ho-so-cong-khai/01-public-signal-compounding.py</span>
<span class="tok-comment"># Mô hình tích luỹ hồ sơ kỹ thuật công khai trong 24 tháng trên 4 trụ cột:</span>
<span class="tok-comment"># Mã nguồn mở (OSS), Bài viết kỹ thuật, Dự án sống, Bài nói.</span>
<span class="tok-comment"># So sánh đều đặn vs cày spam một đợt vs nghĩa địa clone tutorial.</span>
<span class="tok-comment"># Toàn bộ dữ liệu và trọng số là VÍ DỤ TỔNG HỢP MINH HOẠ.</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)

<span class="tok-comment"># Thứ tự trụ cột: [OSS PRs, Bài viết, Cập nhật dự án sống, Bài nói]</span>
WEIGHTS = np.array([0.25, 0.30, 0.30, 0.15], dtype=float)
PILLARS = ["OSS", "Writing", "LiveProj", "Talks"]


def monthly_public_score(
    quality_events: np.ndarray,
    weights: np.ndarray = WEIGHTS,
    spam_flags: np.ndarray | None = None,
) -&gt; np.ndarray:
    """Tính điểm tín hiệu tháng (0..10) cho mảng (months, 4).
    Nếu spam_flags[m] là True (vd đợt PR sửa lỗi chính tả), trục OSS của
    tháng đó bị phạt về 0.0 vì maintainer và nhà tuyển dụng bỏ qua PR rác.
    """
    if quality_events.ndim != 2 or quality_events.shape[1] != 4:
        raise ValueError("quality_events must have shape (months, 4)")
    if not np.isclose(weights.sum(), 1.0):
        raise ValueError("weights must sum to 1.0")

    adj = quality_events.astype(float).copy()
    if spam_flags is not None:
        if spam_flags.shape != (quality_events.shape[0],):
            raise ValueError("spam_flags must have shape (months,)")
        adj[spam_flags, 0] = 0.0
    return adj @ weights


def track_record_index(
    monthly_scores: np.ndarray,
    decay: float = 0.94,
) -&gt; tuple[float, int, float]:
    """Tính chỉ số hồ sơ công khai 24 tháng có suy hao theo độ mới.
    - Mỗi tháng cũ hơn giảm nhẹ theo decay=0.94 để đợt cày cũ mờ dần.
    - Hệ số đều đặn thưởng số tháng hoạt động (điểm &gt;= 1.5):
      consistency = active_months / total_months
      index = decayed_sum * (0.5 + 0.5 * consistency)
    Trả về (index, active_months, decayed_sum).
    """
    if monthly_scores.ndim != 1 or monthly_scores.size == 0:
        raise ValueError("monthly_scores must be a non-empty 1D array")
    n = monthly_scores.size
    exponents = np.arange(n - 1, -1, -1, dtype=float)
    decayed_sum = float(np.sum(monthly_scores * (decay ** exponents)))
    active_months = int(np.sum(monthly_scores &gt;= 1.5))
    consistency = active_months / n
    index = decayed_sum * (0.5 + 0.5 * consistency)
    return round(index, 2), active_months, round(decayed_sum, 2)


def simulate_plan(plan_name: str, months: int = 24) -&gt; tuple[np.ndarray, np.ndarray]:
    """Tạo ma trận chất lượng (months, 4) và cờ spam tổng hợp."""
    m = np.zeros((months, 4), dtype=float)
    spam = np.zeros(months, dtype=bool)

    if plan_name == "A_resume_only":
        pass
    elif plan_name == "B_burst_spam":
        m[1] = [8.0, 2.0, 0.0, 0.0]
        spam[1] = True
    elif plan_name == "C_tutorial_clones":
        for idx in (0, 3, 6, 9):
            m[idx] = [0.0, 0.0, 3.0, 0.0]
    elif plan_name == "D_steady_track":
        for idx in range(months):
            m[idx, 2] = 5.5
            if (idx + 1) % 2 == 0:
                m[idx, 1] = 7.5
            if (idx + 1) % 3 == 0:
                m[idx, 0] = 6.5
            if (idx + 1) % 6 == 0:
                m[idx, 3] = 7.0
    else:
        raise ValueError(f"unknown plan: {plan_name}")
    return m, spam


def render_bar(score: float, max_val: float = 70.0, width: int = 28) -&gt; str:
    filled = int(round(min(score / max_val, 1.0) * width))
    return "#" * filled + "." * (width - filled)


def run_tests() -&gt; None:
    sample = np.array([
        [0.0, 0.0, 5.5, 0.0],
        [0.0, 7.5, 5.5, 0.0],
        [6.5, 0.0, 5.5, 0.0],
    ])
    ms = monthly_public_score(sample)
    assert np.allclose(ms, [1.65, 3.90, 3.275]), f"got {ms}"

    idx, active, dsum = track_record_index(ms, decay=0.94)
    assert active == 3
    assert np.isclose(dsum, 8.40, atol=0.01), f"got {dsum}"
    assert np.isclose(idx, 8.40, atol=0.01), f"got {idx}"

    spam_m = np.array([[8.0, 2.0, 0.0, 0.0]])
    ms_spam = monthly_public_score(spam_m, spam_flags=np.array([True]))
    assert np.isclose(ms_spam[0], 0.60), f"expected 0.60, got {ms_spam[0]}"

    m_a, s_a = simulate_plan("A_resume_only")
    idx_a, act_a, _ = track_record_index(monthly_public_score(m_a, spam_flags=s_a))
    assert idx_a == 0.0 and act_a == 0

    m_b, s_b = simulate_plan("B_burst_spam")
    m_c, s_c = simulate_plan("C_tutorial_clones")
    m_d, s_d = simulate_plan("D_steady_track")
    idx_b, _, _ = track_record_index(monthly_public_score(m_b, spam_flags=s_b))
    idx_c, _, _ = track_record_index(monthly_public_score(m_c, spam_flags=s_c))
    idx_d, act_d, _ = track_record_index(monthly_public_score(m_d, spam_flags=s_d))
    assert idx_d &gt; idx_c * 10 and idx_d &gt; idx_b * 50 and act_d == 24

    try:
        monthly_public_score(np.zeros((3, 3)))
        assert False, "should raise ValueError"
    except ValueError:
        pass

    try:
        track_record_index(np.array([]))
        assert False, "should raise ValueError"
    except ValueError:
        pass

    print("Unit tests: OK 6/6")


def main() -&gt; None:
    run_tests()
    sample = np.array([
        [0.0, 0.0, 5.5, 0.0],
        [0.0, 7.5, 5.5, 0.0],
        [6.5, 0.0, 5.5, 0.0],
    ])
    ms_3 = monthly_public_score(sample)
    idx_3, act_3, dsum_3 = track_record_index(ms_3, decay=0.94)
    print(f"Hand-check (3 months): monthly={ms_3.round(3).tolist()} -&gt; decayed={dsum_3:.2f}, active={act_3}/3, index={idx_3:.2f}")

    print("&#92;n=== 24-Month Public Track Record Comparison (Synthetic Model) ===")
    plans = [
        ("Plan A: Resume only (private)", "A_resume_only"),
        ("Plan B: 1-week OSS typo burst", "B_burst_spam"),
        ("Plan C: 4 dead tutorial clones", "C_tutorial_clones"),
        ("Plan D: Small &amp; steady (3-4h/wk)", "D_steady_track"),
    ]
    for label, key in plans:
        mat, sp = simulate_plan(key, months=24)
        ms = monthly_public_score(mat, spam_flags=sp)
        idx, active, dsum = track_record_index(ms, decay=0.94)
        bar = render_bar(idx)
        print(f"{label:33s} | active={active:2d}/24 | decayed={dsum:5.2f} | index={idx:5.2f} | [{bar}]")

    rng = np.random.default_rng(42)
    n_profiles = 50_000
    t0 = time.perf_counter()
    rand_events = rng.uniform(0.0, 6.0, size=(n_profiles, 24, 4))
    monthly_all = rand_events @ WEIGHTS
    exponents = np.arange(23, -1, -1, dtype=float)
    decayed_all = monthly_all @ (0.94 ** exponents)
    active_ratio = (monthly_all &gt;= 1.5).mean(axis=1)
    indices = decayed_all * (0.5 + 0.5 * active_ratio)
    strong_pct = float((indices &gt;= 40.0).mean() * 100.0)
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    print(f"&#92;nBenchmark (N={n_profiles} synthetic 24-month timelines): mean_index={indices.mean():.2f}, strong(&gt;=40)={strong_pct:.2f}%, elapsed={elapsed_ms:.2f} ms")


if __name__ == "__main__":
    main()</code></pre>

<div class="out">Unit tests: OK 6/6
Hand-check (3 months): monthly=[1.65, 3.9, 3.275] -&gt; decayed=8.40, active=3/3, index=8.40

=== 24-Month Public Track Record Comparison (Synthetic Model) ===
Plan A: Resume only (private)     | active= 0/24 | decayed= 0.00 | index= 0.00 | [............................]
Plan B: 1-week OSS typo burst     | active= 0/24 | decayed= 0.15 | index= 0.08 | [............................]
Plan C: 4 dead tutorial clones    | active= 0/24 | decayed= 1.17 | index= 0.59 | [............................]
Plan D: Small &amp; steady (3-4h/wk)  | active=24/24 | decayed=46.26 | index=46.26 | [###################.........]

Benchmark (N=50000 synthetic 24-month timelines): mean_index=37.79, strong(&gt;=40)=22.54%, elapsed=38.90 ms</div>

<p><em>Đo trên máy soạn (macOS arm64, Python 3.14.6, NumPy 2.5.2), một lần chạy — máy bạn sẽ khác.</em> Con số đáng suy ngẫm nhất: Plan D chỉ tốn khoảng <strong>3–4 giờ mỗi tuần</strong> (duy trì một dự án sống hằng tháng, viết một bài sự cố mỗi hai tháng, gửi một PR mã nguồn mở nhỏ có ích mỗi quý, và làm một bài nói ngắn mỗi nửa năm), nhưng chỉ số sau 24 tháng (<code>46.26</code>) bỏ xa hoàn toàn đợt cày lỗi chính tả (<code>0.08</code>) và bốn bản chép tutorial bỏ chết (<code>0.59</code>).</p>

<p>Nếu bạn muốn vẽ biểu đồ tiến độ hồ sơ công khai hằng tháng ngay trên máy cá nhân bằng <code>pandas</code> và <code>matplotlib</code> (đoạn này không chạy trong bài — máy soạn không có <code>pandas</code>/<code>matplotlib</code>; trên máy bạn chạy <code>uv add pandas matplotlib</code> hoặc <code>pip install pandas matplotlib</code> rồi chạy, phép tính tương đương Demo 1 phía trên):</p>

<pre><code class="language-python"><span class="tok-comment"># Chạy trên máy cá nhân sau khi cài: uv add pandas matplotlib</span>
import pandas as pd
import matplotlib.pyplot as plt

df = pd.DataFrame({
    "month": [f"M{i:02d}" for i in range(1, 7)],
    "oss": [0.0, 0.0, 6.5, 0.0, 0.0, 6.5],
    "writing": [0.0, 7.5, 0.0, 7.5, 0.0, 7.5],
    "live_proj": [5.5, 5.5, 5.5, 5.5, 5.5, 5.5],
    "talks": [0.0, 0.0, 0.0, 0.0, 0.0, 7.0],
})
df["weighted"] = (
    0.25 * df["oss"] + 0.30 * df["writing"] + 0.30 * df["live_proj"] + 0.15 * df["talks"]
)
ax = df.plot(x="month", y="weighted", kind="bar", legend=False, title="Monthly Public Signal")
ax.set_ylabel("Weighted Score (0..10)")
plt.tight_layout()
plt.savefig("public-signal-6m.png")</code></pre>

<h3>2. Mã nguồn mở: đóng góp nhỏ mà đều ăn đứt tham vọng lớn rồi bỏ dở</h3>
<p><strong>Liên tưởng đời thường:</strong> nếu bạn bước vào một căn bếp nhà hàng đông khách với tư cách tình nguyện viên mới toanh rồi đòi viết lại toàn bộ thực đơn ngay ngày đầu, bếp trưởng sẽ mời bạn ra ngoài. Ngược lại, nếu bạn để ý lọ muối bị kẹt nắp, sửa sạch sẽ, dán nhãn lại hai lọ gia vị mờ chữ và lau gọn bàn trước khi về, bếp trưởng sẽ mời bạn quay lại tuần sau. <strong>Maintainer (người duy trì kho mã nguồn mở) cảm thấy y hệt như vậy.</strong></p>

<p>Phần lớn sinh viên chùn bước trước mã nguồn mở vì tưởng phải tự viết lại lõi của Kubernetes hay PyTorch. Bạn không cần làm vậy — với sinh viên hoặc kỹ sư junior hướng tới Backend (Node.js/Java), DevOps/SRE hay AI Engineer, <strong>những đóng góp nhỏ, kiểm chứng được vào chính công cụ bạn đang dùng hằng tuần</strong> mang tín hiệu mạnh hơn nhiều so với một PR khổng lồ không ai có thời gian review rồi bị đóng.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bắt đầu từ chỗ vướng thật của chính bạn</span><span class="lz-d">Khi làm dự án riêng hay đi làm (middleware Express, tài liệu Prisma, công cụ Docker Compose, thư viện Python/FastAPI), ghi lại mọi lỗi khó hiểu hoặc ví dụ tài liệu chạy sai.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm tra sức khoẻ kho mã trước</span><span class="lz-d">Xem kho có commit và PR được gộp trong 60 ngày gần nhất không, đọc kỹ tệp <code>CONTRIBUTING.md</code> và tìm issue cũ để không làm trùng hay gửi PR vào kho đã ngừng bảo trì.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chọn một mục tiêu nhỏ, giá trị rõ</span><span class="lz-d">Bốn dạng khởi đầu lý tưởng: (a) báo lỗi kèm reproduction case (ca tái hiện tối giản), (b) thêm unit test cho trường hợp biên bị thiếu, (c) sửa ví dụ hoặc cờ CLI sai trong tài liệu, (d) lỗi nhỏ có nhãn <code>good first issue</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gửi PR nhỏ, tự chứng minh được</span><span class="lz-d">Giữ diff gọn gàng (thường 10–80 dòng), ghi rõ lệnh tái hiện lỗi, chạy toàn bộ bộ test tại máy và giải thích ngắn <em>vì sao</em> bản sửa an toàn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tiếp nhận review bình tĩnh</span><span class="lz-d">Maintainer thường làm tình nguyện ngoài giờ. Cảm ơn họ, sửa theo góp ý gọn gàng không cãi cố, giữ tiếng Anh lịch sự ngắn gọn (<a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-1-2-loi-issue">Tiếng Anh kỹ thuật đi làm 1.2</a>).</span></div>
</div>

<p>Hãy xem một PR nhỏ nhưng mang "tư duy kỹ sư trưởng thành" trông như thế nào khi nhà tuyển dụng hoặc quản lý bấm vào link GitHub của bạn:</p>

<pre><code class="language-text">=== MẪU PULL REQUEST MÃ NGUỒN MỞ NHỎ NHƯNG TÍN HIỆU CAO ===

Title: fix(parser): handle empty query value without throwing TypeError (#418)

## Problem &amp; Reproduction
When a client sends &#96;/search?tag=&#96; (empty value), &#96;parseFilter()&#96; calls
&#96;rawValue.trim()&#96; on &#96;undefined&#96; and throws an unhandled &#96;TypeError&#96;.

Reproduced on Node v22+ with:
  node -e "import('./src/parser.js').then(m =&gt; m.parseFilter('tag='))"

## Root Cause
&#96;split('=')&#96; returned an empty string that a downstream helper converted to
&#96;undefined&#96; before validation.

## Change Summary
- Guard empty/undefined query values in &#96;src/parser.js&#96; (6 lines changed).
- Added 2 regression unit tests in &#96;test/parser.test.js&#96; covering &#96;tag=&#96; and
  &#96;tag&#96; (missing &#96;=&#96;).

## Verification
- Ran &#96;npm test&#96; locally: all 48 tests pass.
- Ran &#96;npm run lint&#96;: 0 warnings.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "cày ô xanh" (green-square farming) và xả PR sửa lỗi chính tả kiểu Hacktoberfest.</strong> Mở 15 PR chỉ đổi một dấu phẩy trong <code>README.md</code>, hoặc chạy script tự tạo commit rỗng mỗi ngày để bảng đóng góp GitHub xanh kín mít sẽ phản tác dụng. Maintainer gắn nhãn <code>invalid</code> hoặc <code>spam</code>, còn quản lý kỹ thuật giàu kinh nghiệm thường bấm vào 2–3 PR bất kỳ để đọc diff thật. Bốn PR gọn gàng được gộp mỗi năm có kèm ca tái hiện và unit test xanh nặng ký hơn năm mươi lần so với 50 lượt sửa dấu câu.</p></div>

<h3>3. Viết về sự cố thật đã xử lý — mà không làm lộ bí mật hay vi phạm NDA</h3>
<p><strong>Liên tưởng đời thường:</strong> ai cũng có thể chép công thức nấu phở từ sách giáo khoa rồi đăng mạng. Điều khiến thực khách và đầu bếp tin tưởng một người đứng bếp là đọc nhật ký bếp thật thà: <em>"Lúc 7 giờ 15 nước dùng bị đục vì nồi sôi quá mạnh suốt 12 phút; đây là cách tôi đo nhiệt, cứu nồi nước dùng và vạch sẵn mức lửa liu riu trên núm bếp để không tái diễn."</em> Trong phần mềm, <strong>viết mạch lạc về một sự cố hoặc lỗi thật bạn đã xử lý chứng minh chiều sâu gấp nhiều lần việc tóm tắt lại tài liệu chính thức</strong>.</p>

<p>Mỏ vàng bài viết kỹ thuật tốt nhất đang nằm ngay trên máy của bạn: <strong></strong>những sự cố thật từ dự án cá nhân của bạn — nơi bạn sở hữu 100% quyền chia sẻ — cộng với <strong>các bài học kỹ thuật đã được tổng quát hoá hoàn toàn</strong> (tuyệt đối không nêu tên khách hàng, mã nguồn hay dữ liệu nội bộ) từ công việc.</p>

<div class="note-ct">Đây là các đề tài Minh có thể viết từ notes.example và TaskHub: (1) <em>10/03/2026 — "Build Docker xanh nhưng API chết 502 bảy phút: lệch Alpine/musl với Prisma glibc và chốt kiểm trước khi đẩy"</em>; (2) <em>23/01 &amp; 26/01/2026 — "Vì sao hai quy trình deploy khi push đua nhau trên VPS 6 GB RAM (lỗi 500 + Exited 137) và cách đổi sang một script deploy cố định"</em>; (3) <em>15/04/2026 — "Lỗi đẩy HEAD làm lọt 19 commit chưa deploy lên GitHub và cách chốt đúng mã SHA"</em>; (4) <em>02/05/2026 — "Chạy test dev dính khoá R2 thật để lại 64 tệp rác trên production và thiết kế hộp cát lưu trữ/email"</em>; (5) <em>Cổng LLM — "Vì sao bảng giá lẻ mỗi lượt không suy ra được giá vòng lặp agent (token ẩn và reasoning_tokens) và trần tiền hai mức theo ngày"</em>; (6) <em>TaskHub — "Chống agent AI treo im lặng bằng thuê việc có hạn (lease), heartbeat và bộ quét 60 giây gắn cờ Blocked"</em>. Mỗi mục đều là một bài viết Backend/DevOps/AI cực kỳ thuyết phục!</div>

<p>Áp dụng quy trình 4 bước xuất bản an toàn dưới đây mỗi khi bạn biến một sự cố đã xử lý thành bài viết công khai (trên blog cá nhân, thư mục docs của repo GitHub, Dev.to hoặc LinkedIn):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chọn một vấn đề thật, có ranh giới rõ mà chính bạn đã giải</div><div class="lz-nsub">Ưu tiên dự án cá nhân để hoàn toàn không vướng NDA công ty. Nếu bài học đến từ nơi đi làm, gột sạch 100% ngữ cảnh công ty/khách hàng và tự dựng một ví dụ nhỏ độc lập từ đầu.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chạy vòng rà bảo mật &amp; NDA bắt buộc</div><div class="lz-nsub">Xoá mọi địa chỉ IP thật, tên máy chủ VPS, khoá API, địa chỉ email, tên bucket, đường dẫn nội bộ và tên khách hàng. Chạy bộ kiểm tự động (Demo 2 bên dưới) trước khi bấm Đăng.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dùng khung bài viết kỹ thuật 6 phần</div><div class="lz-nsub">Bối cảnh → Triệu chứng quan sát được → Quá trình điều tra &amp; hướng đoán sai → Nguyên nhân gốc chính xác → Cách sửa + Lá chắn vĩnh viễn → Bài học tái áp dụng được. Câu văn ngắn gọn, kèm log hoặc lệnh đã làm sạch.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nối bài viết vào bộ hồ sơ ứng tuyển</div><div class="lz-nsub">Ghim 2–3 bài hay nhất lên mục Nổi bật (Featured) của LinkedIn, gắn link ngay dưới gạch đầu dòng dự án tương ứng trên CV (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Bài 12.1</a>), và dùng chính câu chuyện đó cho kho câu chuyện behavioral (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Bài 7.4</a>).</div></div></div>
</div>

<p>Dưới đây là khung bài viết 6 phần trọn vẹn lấy mẫu trực tiếp từ sự cố mẫu ngày <code>10/03/2026</code> của <code>notes.example</code> — để ý bài hoàn toàn không có bí mật, không bịa số người dùng, mà vẫn toát lên chiều sâu kỹ thuật rõ ràng:</p>

<pre><code class="language-text">=== KHUNG 6 PHẦN CHO BÀI VIẾT SỰ CỐ CÔNG KHAI ===

Tiêu đề: Build Docker xanh, API vẫn chết 502 bảy phút: bắt lỗi lệch Alpine/glibc trước khi lên production

1. Bối cảnh (2 câu)
   Tôi tự vận hành một nền tảng web (Next.js + Express/TypeScript + PostgreSQL/Prisma + Redis)
   trên một VPS 6 GB RAM sau Cloudflare và nginx. Ảnh Docker được build ở máy nhà rồi đẩy lên
   registry để tránh VPS hết RAM (exit 137) và phình cache build.

2. Chuyện gì đã hỏng (Triệu chứng quan sát được)
   Ngày 10/03/2026, một lần deploy backend có bước build xanh, đẩy ảnh xanh, tráo container
   xanh — nhưng ngay sau đó backend khởi động lại liên tục và API trả lỗi HTTP 502 khoảng bảy phút.

3. Quá trình điều tra (Kiểm tra gì trước)
   - Xem log upstream của nginx: báo không kết nối được container backend.
   - Chạy &#96;docker ps&#96; và &#96;docker logs&#96;: backend thoát ngay khi Prisma khởi động vì thiếu
     thư viện động (shared library).

4. Nguyên nhân gốc
   Ảnh được dựng bằng nhầm Dockerfile: nền Alpine (dùng musl libc) nhưng engine Prisma lại
   là bản biên dịch cho glibc. Bước build vẫn xanh vì quá trình dựng ảnh chưa hề khởi chạy engine.

5. Cách sửa &amp; Lá chắn vĩnh viễn
   - Giảm thiệt hại ngay: quay về ảnh ổn định trước đó rồi dựng lại bằng đúng Dockerfile glibc.
   - Lá chắn vĩnh viễn: thêm chốt kiểm khởi động container trước khi đẩy ảnh lên registry, kèm
     cửa kiểm sau deploy (smoke-test) gọi các route GET cốt lõi chặn lỗi 404.

6. Bài học rút ra cho người đọc
   "Build Docker xanh chỉ chứng minh các lớp đã ghép xong — không chứng minh chương trình chạy
   được trên libc của ảnh nền." Luôn kiểm tra khởi động ảnh trước khi tráo lưu lượng thật.</code></pre>

<h4>Chạy thử từng bước (Demo 2): Bộ kiểm an toàn &amp; chiều sâu trước khi đăng bài / gửi PR (Node.js)</h4>
<p>Trước khi đăng bất kỳ bài blog, bài LinkedIn hay mô tả PR mã nguồn mở nào, hãy chạy một trình rà tự động tại máy để không bao giờ vô tình làm lộ địa chỉ IP, token hay chi tiết NDA — đồng thời tránh đăng những câu truyền cảm hứng sáo rỗng. Chạy <code>node chay/pvbt-10-4-ho-so-cong-khai/02-public-post-safety-auditor.mjs</code> trên Node 22+:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-10-4-ho-so-cong-khai/02-public-post-safety-auditor.mjs</span>
<span class="tok-comment">// Trình rà trước khi xuất bản bài viết kỹ thuật, phân tích sự cố và mô tả PR mã nguồn mở.</span>
<span class="tok-comment">// Cổng 1 (Chặn cứng): phát hiện IP thật, token/API key, tên miền nội bộ hoặc tên khách NDA.</span>
<span class="tok-comment">// Cổng 2 (Kiểm tín hiệu): kiểm triệu chứng cụ thể, nguyên nhân gốc, số đo/kiểm chứng và lá chắn.</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const SECURITY_RULES = [
  {
    code: 'LEAK_IP_ADDR',
    regex: /&#92;b(?:(?:25[0-5]|2[0-4]&#92;d|1?&#92;d?&#92;d)&#92;.){3}(?:25[0-5]|2[0-4]&#92;d|1?&#92;d?&#92;d)&#92;b/,
    message: 'Contains raw IPv4 address — replace with placeholder like &lt;VPS_IP&gt; or redact.',
  },
  {
    code: 'LEAK_SECRET_TOKEN',
    regex: /&#92;b(?:sk-[A-Za-z0-9]{12,}|ghp_[A-Za-z0-9]{12,}|AKIA[0-9A-Z]{16}|Bearer&#92;s+[A-Za-z0-9._-]{16,})&#92;b/,
    message: 'Contains credential/API token pattern — NEVER publish secrets or auth headers.',
  },
  {
    code: 'LEAK_INTERNAL_HOST',
    regex: /&#92;b[a-z0-9-]+&#92;.(?:internal|corp|local|fsoft&#92;.com&#92;.vn)&#92;b/i,
    message: 'Contains internal corporate hostname — remove employer/client infrastructure names.',
  },
  {
    code: 'LEAK_CLIENT_NDA',
    regex: /&#92;b(?:client&#92;s+[A-Z][a-zA-Z0-9]+|NDA&#92;s+project|internal&#92;s+repo&#92;s+https?:&#92;/&#92;/)/i,
    message: 'References specific client name or internal repository URL — generalize to public patterns.',
  },
];

const SIGNAL_CHECKS = [
  {
    code: 'MISSING_SYMPTOM_OR_CONTEXT',
    regex: /&#92;b(?:502|500|404|524|timeout|crash|outage|OOM|137|latency|error|stalled|Blocked|bug|reproduce)&#92;b/i,
    message: 'Add a concrete observable symptom (HTTP status, error code, or reproduction steps).',
  },
  {
    code: 'MISSING_ROOT_CAUSE',
    regex: /&#92;b(?:root cause|because|caused by|mismatch|glibc|musl|inode|race condition|expired|lease|misconfigured)&#92;b/i,
    message: 'Explain the actual technical root cause rather than only saying "we fixed it".',
  },
  {
    code: 'MISSING_VERIFIABLE_MEASURE',
    regex: /&#92;b(?:&#92;d+(?:&#92;.&#92;d+)?&#92;s*(?:min|mins|minutes|sec|seconds|ms|GB|MB|commits|files|hours|%)|smoke-test|unit test|assert|reproduced)&#92;b/i,
    message: 'Include a real measurement, duration, count, or reproducible check (never invent numbers).',
  },
  {
    code: 'MISSING_GUARDRAIL',
    regex: /&#92;b(?:guardrail|prevent|check|scanner|circuit breaker|smoke-test|sandbox|pin|SHA|automated|lesson)&#92;b/i,
    message: 'Close with the permanent guardrail or engineering lesson that prevents recurrence.',
  },
];

export function auditPublicDraft(text) {
  if (typeof text !== 'string' || text.trim().length === 0) {
    throw new Error('Draft text must be a non-empty string');
  }
  const securityHits = [];
  for (const rule of SECURITY_RULES) {
    if (rule.regex.test(text)) securityHits.push(rule.code);
  }
  const signalGaps = [];
  for (const check of SIGNAL_CHECKS) {
    if (!check.regex.test(text)) signalGaps.push(check.code);
  }

  let status = 'PUBLISH_READY';
  if (securityHits.length &gt; 0) {
    status = 'BLOCK_SECURITY_OR_NDA';
  } else if (signalGaps.length &gt; 0) {
    status = 'NEEDS_DEPTH';
  }
  return { status, securityHits, signalGaps };
}

function main() {
  <span class="tok-comment">// Bản đầy đủ trong tệp gồm 7 unit test + 4 bản nháp + benchmark 10.000 lượt</span>
  const drafts = [
    {
      id: 'DRAFT-1-LEAK',
      text: 'Fixed 502 on client GlobalPay at api-prod.internal (10.24.1.8) using token ghp_AbCdEf1234567890xyZ in 10 minutes because of glibc mismatch; added automated check.',
    },
    {
      id: 'DRAFT-2-FLUFF',
      text: 'Super proud of my weekend deployment! Coding is a journey and I am excited to grow as a software engineer.',
    },
    {
      id: 'DRAFT-3-NOTES-502',
      text: 'Postmortem: Backend API returned 502 for 7 minutes even though Docker build and push passed. Root cause: Dockerfile mismatch (Alpine/musl base with glibc Prisma engine). Guardrail: added a pre-push startup verification check and post-deploy smoke-test.',
    },
    {
      id: 'DRAFT-4-OSS-PR',
      text: 'Fix error 500 on malformed query string (reproduced in 2 unit test cases). Root cause: regex mismatch caused by unescaped parameter. Added automated regression check as a permanent guardrail.',
    },
  ];
  for (const d of drafts) {
    const res = auditPublicDraft(d.text);
    console.log(d.id, '-&gt;', res.status, res.securityHits, res.signalGaps);
  }
}</code></pre>

<div class="out">Unit tests: OK 7/7

=== Pre-Publish Public Write-up &amp; PR Audit ===
DRAFT-1-LEAK           -&gt; BLOCK_SECURITY_OR_NDA  | securityHits=4 ["LEAK_IP_ADDR","LEAK_SECRET_TOKEN","LEAK_INTERNAL_HOST","LEAK_CLIENT_NDA"] | signalGaps=0 []
DRAFT-2-FLUFF          -&gt; NEEDS_DEPTH            | securityHits=0 [] | signalGaps=4 ["MISSING_SYMPTOM_OR_CONTEXT","MISSING_ROOT_CAUSE","MISSING_VERIFIABLE_MEASURE","MISSING_GUARDRAIL"]
DRAFT-3-NOTES-502  -&gt; PUBLISH_READY          | securityHits=0 [] | signalGaps=0 []
DRAFT-4-OSS-PR         -&gt; PUBLISH_READY          | securityHits=0 [] | signalGaps=0 []

Benchmark (N=10000 drafts): publish_ready=5000, blocked=2500, elapsed=23.99 ms</div>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy — máy bạn sẽ khác.</em> Điểm thiết kế cực kỳ đáng nhớ: <code>DRAFT-1-LEAK</code> có <strong>0 lỗ hổng tín hiệu</strong> (viết rất đủ ý kỹ thuật!), nhưng Cổng 1 vẫn chặn cứng vì chỉ một địa chỉ IP, một token hay một tên khách hàng lọt ra ngoài có thể vi phạm NDA hoặc kéo tấn công thẳng vào VPS của bạn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dán nguyên ảnh chụp màn hình production, log nội bộ hoặc sơ đồ kiến trúc công ty vào bài đăng công khai.</strong> Chỉ một ảnh terminal chưa cắt gọn có thể làm lộ IP SSH, header <code>Bearer</code>, tên miền Jira/GitLab nội bộ hoặc email khách hàng. Nặng hơn, kể lại sự cố nội bộ tại công ty outsourcing hay công ty sản phẩm mà chưa có sự cho phép bằng văn bản là vi phạm NDA (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Software Teamwork 10.1</a>). Luôn ưu tiên viết về sự cố thật từ hệ thống <em>của riêng bạn</em> hoặc tự dựng ví dụ nhỏ không dính dữ liệu công ty.</p></div>

<h3>4. Dự án cá nhân có người dùng thật — và những bài nói ngắn đầu tiên</h3>
<p><strong>Liên tưởng đời thường:</strong> có sự khác biệt một trời một vực giữa mô hình máy bay nhựa dán sẵn từ hộp đồ chơi và chiếc máy bay điều khiển nhỏ thật sự bay ngoài công viên, từng đâm vào tán cây một lần, được gia cố lại cánh rồi bay tiếp mười cuối tuần nữa. Bản chép tutorial cuối tuần ("Todo app", "clone giao diện Netflix") là mô hình nhựa; <strong>một dự án nhỏ có người dùng thật — kể cả chỉ 5–30 bạn học, trợ giảng phòng lab hay người học thật — chính là chiếc máy bay thật sự bay được</strong>.</p>

<h4>Điều gì tách biệt một "dự án đang sống" với một bản chép tutorial</h4>
<p>Bạn <strong>không</strong> cần hàng chục nghìn người dùng để dự án cá nhân gây ấn tượng với phỏng vấn viên big tech. Bạn cần <strong>bằng chứng kiểm chứng được rằng có người thật phụ thuộc vào nó và bạn đã vận hành nó qua những va vấp thật</strong>. So sánh cách nhà tuyển dụng và kỹ sư đọc hai loại dự án:</p>

<table>
<thead>
<tr><th>Tiêu chí</th><th>Bản chép tutorial bỏ chết</th><th>Dự án đang sống có người dùng thật (vd <code>notes.example</code>, thử nghiệm <code>LabFlow</code>)</th></tr>
</thead>
<tbody>
<tr><td><strong>Nguồn gốc bài toán</strong></td><td>Chép từng dòng theo video hướng dẫn 6 tiếng.</td><td>Giải quyết một nhu cầu thật (nền tảng học tập, đặt phòng lab &amp; mượn thiết bị IoT, quản lý việc).</td></tr>
<tr><td><strong>Lịch sử commit</strong></td><td>30 commit trong một cuối tuần, sau đó đóng băng vĩnh viễn.</td><td>Commit trải dài nhiều tháng: sửa lỗi, đổi schema, cron dọn đĩa, trần chi phí, cải tiến theo phản hồi thật.</td></tr>
<tr><td><strong>Bằng chứng vận hành</strong></td><td>Chỉ chạy trên <code>localhost:3000</code>; chưa từng gãy khi có người dùng.</td><td>URL chạy thật có HTTPS, smoke-test sau deploy, ghi nhận sự cố thật (vd <code>502</code>, đầy đĩa, xử lý timeout 524 của Cloudflare).</td></tr>
<tr><td><strong>Bằng chứng người dùng (trung thực!)</strong></td><td>Không có ai dùng, hoặc bịa số tròn vo ("10.000+ người dùng").</td><td>Phạm vi trung thực, kiểm được: "[điền số người dùng/bạn học thật bạn đo được]" + các lỗi/yêu cầu thật đã xử lý.</td></tr>
<tr><td><strong>Ranh giới an toàn công khai</strong></td><td>Gắn cứng khoá test hoặc hở route quản trị.</td><td>Tách rõ hộp cát dev/test với lưu trữ và email production (bài học từ sự cố <code>02/05/2026</code> trên <code>notes.example</code>).</td></tr>
</tbody>
</table>

<h4>Chạy thử từng bước (Demo 3): Bộ chấm bằng chứng dự án cá nhân có người dùng thật (Python + NumPy)</h4>
<p>Trước khi đưa một dự án lên đầu CV, GitHub và portfolio, hãy tự chấm trung thực trên 5 trụ cột: <code>LiveOps (0,20)</code> (vận hành sống), <code>RealUsage (0,25)</code> (người dùng &amp; phản hồi thật), <code>Maintenance (0,20)</code> (bảo trì dài hơi), <code>TradeoffDocs (0,20)</code> (tài liệu kiến trúc &amp; đánh đổi) và <code>SafeBoundary (0,15)</code> (ranh giới an toàn). Chú ý chốt chặn an toàn: nếu <code>SafeBoundary &lt; 5,0</code> (ví dụ chạy test dev ghi thẳng vào bucket R2 production hay gửi email thật), kết luận lập tức là <strong><code>FIX_SAFETY_FIRST</code></strong> dù tính năng có đẹp đến đâu! Và để đạt mức <strong><code>STRONG_PORTFOLIO_PROOF</code></strong>, dự án cần điểm tổng <code>&gt;= 7,5</code> <em>đồng thời</em> cả <code>RealUsage &gt;= 6,0</code> và <code>Maintenance &gt;= 6,0</code>.</p>
<ul>
<li><strong>Kiểm tính tay nhỏ (3 mẫu dự án tổng hợp):</strong>
  <ul>
    <li><em>Bản chép tutorial <code>[2, 0, 1, 2, 7]</code>:</em> <code>0,20(2) + 0,25(0) + 0,20(1) + 0,20(2) + 0,15(7) = 0,40 + 0 + 0,20 + 0,40 + 1,05 = 2,05</code> ⇒ <code>TUTORIAL_CLONE_NOISE</code>.</li>
    <li><em>App chạy thật nhưng dùng khoá production ở máy dev <code>[8, 7, 7, 7, 3]</code>:</em> <code>1,60 + 1,75 + 1,40 + 1,40 + 0,45 = 6,60</code>, nhưng <code>SafeBoundary = 3,0 &lt; 5,0</code> ⇒ <code>FIX_SAFETY_FIRST</code>.</li>
    <li><em>Nền tảng đang vận hành chuẩn <code>[9, 8, 8,5, 8,5, 9]</code>:</em> <code>1,80 + 2,00 + 1,70 + 1,70 + 1,35 = 8,55</code> ⇒ <code>STRONG_PORTFOLIO_PROOF</code>.</li>
  </ul>
</li>
</ul>

<p>Chạy <code>.venv/bin/python chay/pvbt-10-4-ho-so-cong-khai/03-project-evidence-verifier.py</code>:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-10-4-ho-so-cong-khai/03-project-evidence-verifier.py</span>
<span class="tok-comment"># Đánh giá "Điểm bằng chứng người dùng thật" (0..10) của dự án cá nhân trên 5 trụ cột:</span>
<span class="tok-comment"># [Vận hành sống, Người dùng/phản hồi thật, Bảo trì dài hơi, Tài liệu đánh đổi, Ranh giới an toàn]</span>
<span class="tok-comment"># Toàn bộ hồ sơ dự án là VÍ DỤ TỔNG HỢP MINH HOẠ.</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)

WEIGHTS = np.array([0.20, 0.25, 0.20, 0.20, 0.15], dtype=float)
PILLARS = ["LiveOps", "RealUsage", "Maintenance", "TradeoffDocs", "SafeBoundary"]


def score_projects(matrix: np.ndarray, weights: np.ndarray = WEIGHTS) -&gt; tuple[np.ndarray, list[str]]:
    if matrix.ndim != 2 or matrix.shape[1] != 5:
        raise ValueError("matrix must have shape (n, 5)")
    if np.any((matrix &lt; 0.0) | (matrix &gt; 10.0)):
        raise ValueError("pillar scores must be within [0, 10]")

    weighted = matrix @ weights
    tiers: list[str] = []
    for row, w in zip(matrix, weighted):
        if row[4] &lt; 5.0:
            tiers.append("FIX_SAFETY_FIRST")
        elif w &gt;= 7.5 and row[1] &gt;= 6.0 and row[2] &gt;= 6.0:
            tiers.append("STRONG_PORTFOLIO_PROOF")
        elif w &gt;= 5.0:
            tiers.append("DEVELOPING_PROOF")
        else:
            tiers.append("TUTORIAL_CLONE_NOISE")
    return weighted, tiers


def bar_chart(val: float, width: int = 20) -&gt; str:
    n = int(round((val / 10.0) * width))
    return "#" * n + "." * (width - n)


def main() -&gt; None:
    <span class="tok-comment"># Bản đầy đủ trong tệp gồm 6 unit test + 5 mẫu dự án + benchmark 50.000 lượt</span>
    profiles = [
        ("P1: Weekend Netflix/Todo Clone", [2.0, 0.0, 1.0, 2.0, 7.0]),
        ("P2: Deployed Once, Abandoned", [7.0, 3.0, 2.0, 5.0, 7.0]),
        ("P3: Live App, Prod Keys in Dev", [8.0, 7.0, 7.0, 7.0, 3.0]),
        ("P4: LabFlow / Student Pilot", [7.5, 6.5, 6.5, 7.5, 8.0]),
        ("P5: Living Production Platform", [9.0, 8.0, 8.5, 8.5, 9.0]),
    ]
    mat = np.array([row for _, row in profiles], dtype=float)
    weighted, tiers = score_projects(mat)
    for (name, _), score, tier in zip(profiles, weighted, tiers):
        print(f"{name:32s} | score={score:4.2f}/10 [{bar_chart(score)}] | {tier}")</code></pre>

<div class="out">Unit tests: OK 6/6

=== Personal Project Public-Evidence Audit (Synthetic Rubric) ===
P1: Weekend Netflix/Todo Clone   | score=2.05/10 [####................] | TUTORIAL_CLONE_NOISE
P2: Deployed Once, Abandoned     | score=4.60/10 [#########...........] | TUTORIAL_CLONE_NOISE
P3: Live App, Prod Keys in Dev   | score=6.60/10 [#############.......] | FIX_SAFETY_FIRST
P4: LabFlow / Student Pilot      | score=7.12/10 [##############......] | DEVELOPING_PROOF
P5: Living Production Platform   | score=8.55/10 [#################...] | STRONG_PORTFOLIO_PROOF

Benchmark (N=50000 synthetic projects): strong_proof=1.70%, elapsed=2.71 ms</div>

<p><em>Đo trên máy soạn (macOS arm64, Python 3.14.6, NumPy 2.5.2), một lần chạy — máy bạn sẽ khác.</em> Để ý rằng chỉ cần đưa đồ án <code>LabFlow</code> ra cho một nhóm bạn cùng lớp dùng thử thật để đặt phòng lab hoặc mượn thiết bị là nó đã vượt khỏi nhóm bản chép tutorial — còn <code>notes.example</code>, khi được tài liệu hoá đầy đủ kiến trúc, smoke-test, trần chi phí AI và hộp cát dev/prod, nằm ngay ở tầng bằng chứng mạnh nhất! (Bạn sẽ học kỹ thêm về tự xây và vận hành sản phẩm độc lập ở <a href="/courses/solo-product">Solo Product</a> và <a href="/courses/inside-cuongthai">Inside cuongthai.com</a>.)</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — thổi phồng số lượng người dùng hoặc bịa lưu lượng truy cập cho dự án cá nhân.</strong> Ghi "10.000+ người dùng hoạt động" khi thực tế chỉ có 4 thành viên nhóm bấm vào trang là cách nhanh nhất để trượt vòng behavioral big tech. Phỏng vấn viên giàu kinh nghiệm chỉ cần hỏi hai câu đào sâu ("Bạn đo người dùng hoạt động bằng cách nào? Hệ thống nghẽn ở đâu lúc cao điểm?") là phát hiện ngay. Phạm vi trung thực — "xây cho [điền số thật bạn đo được] bạn học/người học trên VPS 6 GB RAM, đã xử lý các sự cố deploy và chi phí thật" — tạo sự tôn trọng ngay lập tức về độ trung thực và tinh thần làm chủ.</p></div>

<h4>Bài nói kỹ thuật cho kỹ sư hướng nội (bạn không cần bắt đầu trên sân khấu 500 người)</h4>
<p><strong>Liên tưởng đời thường:</strong> không ai tập bơi bằng cách nhảy từ cầu nhảy 10 mét ngay buổi đầu. Bạn bắt đầu ở mực nước ngang hông nơi chân vẫn chạm đáy. Luyện nói kỹ thuật đi theo đúng bậc thang 4 nấc — đặc biệt phù hợp nếu bạn vốn ít nói hoặc đang rèn sự tự tin và tiếng Anh nói (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Nâng cấp bản thân 3.4</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">Bài 8.3</a>):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nấc 1</span><span class="lz-t">Quay màn hình 3 phút nói một mình</span><span class="lz-d">Trình bày lại một sơ đồ hoặc một sự cố bạn vừa viết (vd lỗi 502 Alpine/glibc hoặc trần chi phí LLM). Xem lại một lần, bớt từ thừa, có thể nhúng làm demo trong README.</span></div>
<div class="lz-step"><span class="lz-k">Nấc 2</span><span class="lz-t">Lightning talk 5 phút với nhóm bạn</span><span class="lz-d">Chia sẻ một bài học gỡ lỗi thật với 5–15 bạn cùng lớp, nhóm đồ án hoặc câu lạc bộ công nghệ trường. Không áp lực sân khấu; luyện phản xạ hỏi đáp thật.</span></div>
<div class="lz-step"><span class="lz-k">Nấc 3</span><span class="lz-t">Chia sẻ nội bộ 10 phút (brown-bag)</span><span class="lz-d">Khi thực tập OJT hoặc làm ở công ty sản phẩm Bậc 2, xung phong chia sẻ 10 phút trưa thứ Sáu về một bẫy thực tế (vd bẫy Docker multi-stage hay index PostgreSQL).</span></div>
<div class="lz-step"><span class="lz-k">Nấc 4</span><span class="lz-t">Bài nói ngắn 15 phút tại meetup địa phương</span><span class="lz-d">Khi đã có 2–3 bài viết sự cố và vài buổi chia sẻ nội bộ làm vốn, gửi đăng ký một suất nói ngắn tại meetup Node.js, DevOps hoặc AI ở Việt Nam hay khu vực.</span></div>
</div>

<p>Dùng nguyên khung bài nói nhanh 5 phút (5 slide) dưới đây để không bao giờ đứng hình ở slide đầu tiên — kể cả khi nói bằng tiếng Anh đơn giản, rõ chữ:</p>

<pre><code class="language-text">=== KHUNG BÀI NÓI NHANH 5 PHÚT (5 SLIDE, ~1 PHÚT/SLIDE) ===

Slide 1 — Câu mở đầu kéo sự chú ý (0:00–0:45):
  "Hi everyone, I am [Name]. Last March, my Docker build passed, my push passed,
   and my API still returned HTTP 502 for seven minutes. Here is why — and the
   10-line check that prevented it from happening again."

Slide 2 — Kiến trúc trong 3 khối (0:45–1:45):
  Hiện sơ đồ 3 khối gọn (Build ở máy nhà -&gt; Registry -&gt; VPS 6 GB sau nginx).
  Chỉ đúng chỗ sự cố xuất hiện.

Slide 3 — Điều đã đánh lừa tôi (1:45–2:45):
  Giải thích giả định sai ("build xanh = container chạy được") và dòng log chỉ ra
  lệch Alpine/musl với engine Prisma glibc.

Slide 4 — Lá chắn vĩnh viễn (2:45–3:45):
  Trình bày hai chốt kiểm: kiểm khởi động ảnh trước khi đẩy + smoke-test chặn 404 sau deploy.

Slide 5 — Một nguyên tắc mang về + Hỏi đáp (3:45–5:00):
  "Never trust a build step that never boots the runtime. Thank you — happy to take
   any questions; if I do not know something, I will say so honestly."</code></pre>

<h3>5. Nếu… thì sao? và góc kẻ xấu / bảo mật khi công khai hồ sơ</h3>
<p>Đưa sản phẩm kỹ thuật ra công khai luôn kéo theo những câu hỏi thực tế và rủi ro thật. Dưới đây là cách xử lý ba tình huống "Nếu… thì sao?" hay gặp nhất:</p>
<ul>
<li><strong>Nếu tiếng Anh của tôi còn yếu — nên viết bằng tiếng Việt hay tiếng Anh?</strong> Hãy dùng <strong>quy tắc bước đệm song ngữ</strong>: viết nháp đầu bằng tiếng Việt để mạch kỹ thuật sắc và tự nhiên, rồi xuất bản thêm bản tóm tắt tiếng Anh ngắn gọn (hoặc bản song song) bằng câu ngắn. Nhà tuyển dụng toàn cầu và maintainer mã nguồn mở <em>không</em> chấm văn chương — họ cần tiêu đề rõ, mã lỗi chính xác và lập luận đánh đổi trung thực.</li>
<li><strong>Nếu có người góp ý chỉ ra lỗi sai trong code hoặc bài viết của tôi thì sao?</strong> Hãy vui mừng thay vì giấu! Trả lời <em>"Cảm ơn bạn đã bắt ra trường hợp biên này — mình đã kiểm chứng lại, cập nhật bài viết và ghi chú ở đầu bài"</em> thể hiện đúng <strong>Growth Mindset (tư duy cầu tiến)</strong> được nêu trên <a href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">trang hướng dẫn tuyển dụng chính thức của Microsoft</a> và văn hoá làm việc tại Google. Tranh cãi bảo thủ dưới phần bình luận công khai gây hại cho uy tín nặng hơn một lỗi kỹ thuật trung thực rất nhiều.</li>
<li><strong>Nếu tôi quá bận kỳ thi cuối kỳ hoặc sprint OJT căng thẳng thì sao?</strong> Tuyệt đối không ép bản thân đăng bài hằng tuần rồi kiệt sức. Chỉ cần một bài viết sự cố chất lượng mỗi hai tháng và một PR mã nguồn mở nhỏ mỗi quý (nhịp Plan D ở Demo 1) là đủ ra <strong>6 bài sâu và 4 PR đã gộp mỗi năm</strong> — đã bỏ xa đại đa số ứng viên sinh viên/junior mà không ảnh hưởng điểm trường hay công việc.</li>
</ul>

<h4>Góc kẻ xấu, bảo mật &amp; đạo đức: uy tín công khai vs rủi ro chuỗi cung ứng và lừa đảo</h4>
<p>Công khai hồ sơ là con dao hai lưỡi — hai sự cố có thật đã được công bố chính thức cho bạn bài học cực kỳ thiết thực:</p>
<ul>
<li><strong>Vì sao sự trung thực triệt để trong postmortem công khai lại tạo uy tín bền vững (GitLab.com, 31/01/2017):</strong> khi GitLab gặp sự cố mất dữ liệu cơ sở dữ liệu lớn ngày 31/01/2017, họ không giấu giếm hay đổ lỗi cho một kỹ sư. Họ công bố bản postmortem chi tiết, không đổ lỗi (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">Postmortem chính thức của GitLab, 10/02/2017</a>), ghi rõ nguyên nhân gốc, các giả định sao lưu bị hỏng và danh sách hành động khắc phục. Chính bài viết thẳng thắn đó trở thành chuẩn mực cả ngành — chứng minh <em>nhận lỗi minh bạch kèm kỷ luật kỹ thuật tạo niềm tin chứ không làm mất mặt</em>.</li>
<li><strong>Rủi ro tấn công chuỗi cung ứng (supply-chain attack) trong mã nguồn mở (Ultralytics trên PyPI, 12/2024):</strong> theo báo cáo chính thức của đội bảo mật PyPI (<a href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">Blog PyPI, 11/12/2024</a>), kẻ tấn công đã lợi dụng lỗ hổng trong workflow GitHub Actions xử lý pull request để đánh cắp token xuất bản và phát tán các phiên bản Ultralytics độc hại (<code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code>). <strong>Hai cách phòng cụ thể cho bạn:</strong> (1) khi đóng góp mã nguồn mở, hãy hiểu vì sao maintainer kiểm duyệt cực gắt mọi PR chạm vào <code>.github/workflows/</code>, tệp khoá phụ thuộc hay script build — đừng tự ý gửi PR sửa CI khi chưa được yêu cầu; (2) khi làm chủ kho công khai (như <code>LabFlow</code>), không bao giờ chạy mã từ PR người lạ cùng quyền ghi kho hay bí mật production, và luôn bật tính năng quét bí mật (secret scanning) trên GitHub.</li>
<li><strong>Cảnh giác với bài viết "AI rác" và tin nhắn lừa đảo nhắm vào hồ sơ công khai:</strong> dán bài blog do AI sinh ra mà chính bạn chưa từng chạy kiểm chứng là cái bẫy tự sát — chỉ cần phỏng vấn viên big tech hỏi xoáy dòng thứ 3 trong chính bài bạn ký tên mà bạn không giải thích được, độ tin cậy sụp đổ ngay. Tương tự, khi email/GitHub công khai, bạn sẽ gặp tin nhắn mạo danh mời "tài trợ dự án" hoặc "cộng tác mã nguồn mở gấp" kèm script lạ — luôn kiểm chứng và không bao giờ chạy mã không rõ nguồn trên máy chính.</li>
</ul>

<h3>6. Ở công ty làm thế nào</h3>
<p>Hãy nhìn thẳng và thực tế vào cách Shopee, Grab, Amazon/AWS, Google, Microsoft, Apple, NVIDIA và Meta đánh giá hồ sơ công khai — không thần thánh hoá, cũng không xem nhẹ:</p>
<ul>
<li><strong>Hồ sơ công khai KHÔNG thay thế được vòng thi chuẩn hoá:</strong> như đã công bố trên <a href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">trang How We Hire của Google</a> và các trang tuyển dụng chính thức của Amazon, mọi ứng viên vẫn phải vượt qua đủ các vòng coding, system design và behavioral theo thang chấm chung. Một PR mã nguồn mở hay một bài blog nhiều lượt đọc không bao giờ cứu được một vòng coding trượt.</li>
<li><strong>Nơi nó tạo lợi thế rõ rệt nhất — vượt vòng lọc CV và xin giới thiệu nội bộ:</strong> khi bạn nhờ một kỹ sư ở Shopee, Grab hay Google giới thiệu nội bộ (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Bài 10.3</a>), hoặc khi recruiter tìm ứng viên trên GitHub/LinkedIn, chỉ một đường dẫn tới bài phân tích sự cố mạch lạc hay nền tảng đang chạy thật giúp họ kiểm chứng trong 90 giây rằng bạn viết code sạch, biết gỡ lỗi thật và diễn đạt rõ ràng.</li>
<li><strong>Tăng trọng lượng ở vòng ghép đội (team matching) và xếp cấp bậc:</strong> sau khi qua vòng phỏng vấn chung (như bước ghép đội của Google hay vòng hiring manager ở AWS/Microsoft/NVIDIA), quản lý thường chọn giữa nhiều ứng viên cùng đỗ. Ứng viên đã công khai tài liệu hoá các đánh đổi thật về PostgreSQL/Docker/cổng LLM (hoặc thực nghiệm ML/MLOps sạch sẽ khi bạn học tiếp <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>) giúp quản lý yên tâm về tốc độ bắt nhịp công việc.</li>
<li><strong>Tự động biến thành kho đạn cho vòng design và behavioral:</strong> mỗi bài viết sự cố và bài nói nhanh 5 phút đều ép bạn hệ thống hoá bối cảnh, nguyên nhân gốc, số đo và đánh đổi — đúng kỹ năng bị kiểm tra gắt nhất trong phòng phỏng vấn.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<p>Khi bạn gắn link một đóng góp mã nguồn mở, một bài viết kỹ thuật, một dự án cá nhân sống hay một bài nói lên CV, hãy sẵn sàng cho các câu hỏi xoáy trực tiếp vào chính thứ bạn đã công khai:</p>
<ul>
<li><strong>Intern / Fresher (OJT → công ty sản phẩm Việt Nam):</strong> <em>"Anh vừa bấm vào link dự án cá nhân / bài viết sự cố trên CV của em. Kể cho anh nghe lỗi khó nhất em từng tự xử lý ở đó."</em>
  <ul>
    <li><strong>Câu trả lời mẫu ngắn:</strong> "Trên <code>notes.example</code>, ngày 10/03/2026 một lần deploy backend có bước build Docker và đẩy ảnh đều xanh, nhưng sau đó container khởi động lại liên tục và API trả <code>502</code> khoảng bảy phút. Em xem log container thì phát hiện dựng nhầm Dockerfile nền Alpine/musl trong khi engine Prisma cần glibc. Em rollback về ảnh cũ, dựng lại đúng Dockerfile và bổ sung chốt kiểm khởi động ảnh trước khi đẩy cùng smoke-test chặn <code>404</code> để lỗi này không lọt lên production nữa."</li>
    <li><strong>Câu đào sâu "vì sao" tiếp theo:</strong> "Vì sao bước build Docker vẫn báo xanh khi engine Prisma không chạy được, và chốt kiểm trước khi đẩy của em kiểm tra điều gì để không làm chậm quy trình deploy?"</li>
    <li><strong>Lỗi trả lời hay gặp:</strong> Gắn link một bài viết hay repo đã quên sạch chi tiết — hoặc đổ tại "Docker bị lỗi lạ" thay vì nêu chính xác nguyên nhân gốc và lá chắn vĩnh viễn.</li>
  </ul>
</li>
<li><strong>1–2 năm (Backend / DevOps / AI Engineer → Bậc 2A/2B):</strong> <em>"Kể về một đóng góp mã nguồn mở của bạn — bạn chọn nó thế nào và xử lý góp ý review ra sao?"</em>
  <ul>
    <li><strong>Câu trả lời mẫu ngắn:</strong> "Khi làm tính năng [nêu tính năng Node.js/Python thật của bạn], tôi gặp lỗi chưa bắt trường hợp biên trong [tên thư viện] khi đầu vào là [dữ liệu cụ thể]. Tôi tìm trong issue cũ, viết đoạn tái hiện tối giản và mở một PR dài 25 dòng kèm hai unit test chống hồi quy. Maintainer góp ý rút gọn hàm phụ để không phá tương thích ngược với [hành vi cũ]; tôi sửa lại nhánh, chạy xanh toàn bộ test suite và PR được gộp."</li>
    <li><strong>Câu đào sâu "vì sao" tiếp theo:</strong> "Bạn kiểm chứng bằng cách nào để chắc bản sửa không làm chậm hiệu năng hay ảnh hưởng người dùng hiện tại của thư viện?"</li>
    <li><strong>Lỗi trả lời hay gặp:</strong> Phóng đại một PR sửa một chữ trong README thành "tôi đóng góp tính năng lõi cho [repo nổi tiếng]" — phỏng vấn viên chỉ mất năm giây mở URL của PR để kiểm chứng.</li>
  </ul>
</li>
<li><strong>2–3 năm (Bậc 2B khu vực → Shopee / Grab / Mid hướng Senior):</strong> <em>"Bạn tự vận hành dự án cá nhân và viết về các đánh đổi thật. Giới hạn nào đã ép bạn đưa ra quyết định thiết kế mà làm theo tutorial không bao giờ dạy?"</em>
  <ul>
    <li><strong>Câu trả lời mẫu ngắn:</strong> "Tự chạy <code>notes.example</code> trên một VPS 6 GB RAM sau Cloudflare ép tôi đối mặt với giới hạn mẫu: Cloudflare cắt request quá khoảng 100–125 giây (lỗi 524), nên tác vụ AI chạy lâu không thể giữ một request đồng bộ mà phải stream hoặc chạy nền. Về chi phí, đo thật trên cổng LLM cho thấy model rẻ hơn theo bảng giá lẻ lại đắt hơn nhiều lần trong vòng lặp agent vì token ẩn và <code>reasoning_tokens</code>, nên tôi phân model theo việc và đặt trần tiền hai mức theo ngày."</li>
    <li><strong>Câu đào sâu "vì sao" tiếp theo:</strong> "Nếu lượng truy cập tăng gấp mười lần vào ngày mai, nút thắt nào trên chiếc VPS đó sẽ gãy đầu tiên, và chỉ số nào cảnh báo bạn trước khi người dùng thấy lỗi?"</li>
    <li><strong>Lỗi trả lời hay gặp:</strong> Chỉ kể tên framework giao diện hoặc tuyên bố "hệ thống mở rộng vô hạn" mà không nêu được các trần tài nguyên thật (RAM, đĩa, timeout, ngân sách API).</li>
  </ul>
</li>
<li><strong>3+ năm (Bậc 3 → Big Tech toàn cầu SWE / SRE / AI Engineer):</strong> <em>"Bạn đã bao giờ chia sẻ một bài học kỹ thuật hay bài nói giúp thay đổi cách làm việc của đồng đội chưa — và bạn xử lý phản biện thế nào?"</em>
  <ul>
    <li><strong>Câu trả lời mẫu ngắn:</strong> "Sau khi ghi lại sự cố hai quy trình deploy đua nhau và chuyển sang một script deploy cố định chốt đúng mã commit SHA, tôi trình bày một buổi chia sẻ ngắn cho thấy dòng thời gian sự cố và vì sao cơ chế xếp hàng của CI không chặn được phát hành trùng. Hai đồng đội lo ngại chốt kiểm sẽ làm chậm hotfix khẩn cấp; chúng tôi thống nhất đo thời gian rollback và giữ một lối rollback nhanh có kiểm soát trong khi vẫn khoá chặt số phiên bản."</li>
    <li><strong>Câu đào sâu "vì sao" tiếp theo:</strong> "Nếu sau buổi nói chuyện nhóm vẫn không đồng ý áp dụng, bạn sẽ làm gì tiếp theo?"</li>
    <li><strong>Lỗi trả lời hay gặp:</strong> Kể theo kiểu thuyết giảng một chiều ("tôi dạy cả nhóm cách làm đúng") thay vì thể hiện việc thuyết phục bằng bằng chứng, lắng nghe phản biện và kiểm chứng kết quả áp dụng.</li>
  </ul>
</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy Demo 1 trên máy bạn: <code>.venv/bin/python chay/pvbt-10-4-ho-so-cong-khai/01-public-signal-compounding.py</code> (hoặc <code>python3</code> trong venv có cài <code>numpy</code>) và xác nhận dòng <code>Unit tests: OK 6/6</code> cùng lý do Plan D (nhỏ mà đều) vượt xa Plan B (đợt PR sửa chính tả) và Plan C (bản chép tutorial bỏ chết).</li>
<li>Chạy Demo 2: <code>node chay/pvbt-10-4-ho-so-cong-khai/02-public-post-safety-auditor.mjs</code> và xác nhận <code>Unit tests: OK 7/7</code>. Sau đó viết một <strong>đoạn nháp 6–8 dòng</strong> về một sự cố thật chính bạn đã xử lý rồi kiểm bằng <code>auditPublicDraft()</code> cho tới khi đạt <code>PUBLISH_READY</code> với <code>securityHits=0</code> và <code>signalGaps=0</code>.</li>
<li>Chạy Demo 3: <code>.venv/bin/python chay/pvbt-10-4-ho-so-cong-khai/03-project-evidence-verifier.py</code> và xác nhận <code>Unit tests: OK 6/6</code>. Tự chấm dự án cá nhân mạnh nhất của bạn trên 5 trụ cột (<code>LiveOps</code>, <code>RealUsage</code>, <code>Maintenance</code>, <code>TradeoffDocs</code>, <code>SafeBoundary</code>) và khoanh tròn đúng 1 trụ cột thấp nhất để nâng cấp trong tháng này.</li>
<li>Chốt <strong>một cam kết hồ sơ công khai 90 ngày</strong> bám đúng lộ trình bạn chọn (<a href="/roadmap/devops">/roadmap/devops</a>, <a href="/roadmap/backend">/roadmap/backend</a> hoặc <a href="/roadmap/ai-engineer">/roadmap/ai-engineer</a>): (a) một issue/PR mã nguồn mở nhỏ có ích trên công cụ Node.js, Docker hoặc Python bạn đang dùng thật, (b) một bài viết sự cố 6 phần đã qua Demo 2, và (c) một video tự quay 3–5 phút nói theo khung 5 slide ở Mục 4 — sẵn sàng ghép vào <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-5-lab">Lab 10</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba chương trình đều pass toàn bộ unit test (<code>OK 6/6</code>, <code>OK 7/7</code>, <code>OK 6/6</code>) trên máy bạn; bản nháp sự cố thật của bạn qua <code>auditPublicDraft()</code> ở trạng thái <code>PUBLISH_READY</code>; và bạn đã lưu kế hoạch 90 ngày gồm đúng 1 kho OSS mục tiêu + 1 tiêu đề bài viết sự cố + 1 chủ đề bài nói 5 phút.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Public Track Record (Hồ sơ thành tích công khai)</span><span class="v">Tập hợp bằng chứng kỹ thuật công khai, có mốc thời gian và kiểm chứng được (PR mã nguồn mở đã gộp, bài viết sự cố, dự án sống, bài nói) làm chỗ dựa cho CV.</span></div>
<div class="kv"><span class="k">Maintainer (Người duy trì kho mã)</span><span class="v">Kỹ sư nòng cốt hoặc tình nguyện viên chịu trách nhiệm duyệt PR, giữ chất lượng mã và phát hành phiên bản cho một dự án mã nguồn mở.</span></div>
<div class="kv"><span class="k">Green-Square Farming (Cày ô xanh GitHub giả tạo)</span><span class="v">Cố tình làm đầy bảng đóng góp GitHub bằng PR sửa lỗi chính tả lặt vặt hoặc commit tự động rỗng — dễ bị quản lý tuyển dụng nhận ra và bỏ qua.</span></div>
<div class="kv"><span class="k">Blameless Public Postmortem (Báo cáo sự cố công khai không đổ lỗi)</span><span class="v">Bài viết kỹ thuật minh bạch về một sự cố thật, tập trung vào dòng thời gian, nguyên nhân hệ thống và lá chắn vĩnh viễn thay vì chỉ trích cá nhân.</span></div>
<div class="kv"><span class="k">Living Project (Dự án đang sống)</span><span class="v">Hệ thống cá nhân chạy thật được bảo trì xuyên suốt nhiều tháng cho người dùng thật, có ràng buộc vận hành, lịch sử sửa lỗi và tách ranh giới dev/prod an toàn.</span></div>
<div class="kv"><span class="k">Lightning Talk (Bài nói nhanh 5–10 phút)</span><span class="v">Bài trình bày kỹ thuật ngắn gọn xoay quanh đúng một bài học hoặc một câu chuyện gỡ lỗi thật — bước đệm lý tưởng cho kỹ sư hướng nội mới tập nói.</span></div>
<div class="kv"><span class="k">NDA Sanitization (Làm sạch thông tin chuẩn NDA)</span><span class="v">Gột sạch mọi tên khách hàng, tên miền nội bộ, địa chỉ IP, khoá bí mật và mã độc quyền trước khi chia sẻ bài học kỹ thuật đã tổng quát hoá ra công khai.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Hồ sơ công khai không thay thế việc đỗ các vòng coding hay system design chuẩn hoá của big tech, nhưng giúp giảm mạnh sự hoài nghi của recruiter và người giới thiệu nhờ biến dòng CV thành bằng chứng kiểm chứng được.</li>
<li>Đều đặn thắng cường độ bùng nổ: Demo 1 cho thấy nhịp 3–4 giờ/tuần bền vững (duy trì 1 dự án sống, 1 bài viết sự cố mỗi 2 tháng, 1 PR mã nguồn mở nhỏ mỗi quý, 1 bài nói ngắn mỗi 6 tháng) tích luỹ vượt xa đợt cày sửa chính tả hay nghĩa địa bản chép tutorial.</li>
<li>Bắt đầu mã nguồn mở từ đúng chỗ vướng bạn gặp hằng ngày — ca tái hiện lỗi tối giản, unit test chống hồi quy, sửa ví dụ tài liệu sai và bản sửa lỗi nhỏ gọn mới là thứ maintainer trân trọng.</li>
<li>Biến các sự cố thật trên hệ thống của chính bạn thành bài viết 6 phần mạch lạc, và luôn chạy bộ rà bảo mật (Demo 2) để không bao giờ lộ IP, token hay bí mật NDA.</li>
<li>Một dự án cá nhân đang sống có người dùng thật trung thực và hộp cát dev/prod an toàn ăn đứt mười bản chép tutorial bỏ chết — tuyệt đối không thổi phồng số lượng người dùng.</li>
<li>Rèn kỹ năng nói theo thang 4 nấc vừa sức (tự quay 3 phút → nói 5 phút với bạn → chia sẻ nội bộ 10 phút → meetup địa phương), rồi đưa những sản phẩm công khai mạnh nhất vào <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-5-lab">Lab 10</a> và bộ hồ sơ cuối khoá (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Bài 12.1</a>).</li>
</ul>

<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Postmortem chính thức của GitLab — Sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Đọc một bài phân tích sự cố công khai chuẩn mực để thấy cách dòng thời gian trung thực, nguyên nhân gốc và lá chắn kỹ thuật xây dựng uy tín lớn.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách SRE của Google — Văn hoá Postmortem (Sách chính thức miễn phí)</span><span class="lc-sub">Nắm cấu trúc postmortem không đổ lỗi để áp dụng trực tiếp vào bài viết kỹ thuật công khai và câu chuyện phỏng vấn.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Blog bảo mật PyPI — Phân tích sự cố chuỗi cung ứng Ultralytics (12/2024)</span><span class="lc-sub">Hiểu rủi ro bảo mật chuỗi cung ứng thật trong CI/CD mã nguồn mở để đóng góp an toàn và bảo vệ kho công khai của chính mình.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (Kho mã nguồn mở mẫu trên GitHub)</span><span class="lc-sub">Quan sát cách một kho mã nguồn mở được tôn trọng trình bày README sạch, sơ đồ rõ và hướng dẫn đóng góp bài bản.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google Careers — Cách Google tuyển dụng (Trang chính thức)</span><span class="lc-sub">Đối chiếu trực tiếp cách big tech đánh giá bằng chứng giải quyết vấn đề song song với quy trình phỏng vấn chuẩn hoá.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Gợi ý phỏng vấn (Trang chính thức)</span><span class="lc-sub">Xem cách Microsoft đề cao tư duy cầu tiến (growth mindset), học liên tục và cách chia sẻ bài học từ sai lầm.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.5 — 🧪 Lab 10: Multi-Year Career Ladder Audit & Milestone 10|||10.5 — 🧪 Lab 10: Kiểm toán Bậc thang Sự nghiệp & Mốc dự án 10",
      slug: "pvbt-10-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp trọn Chương 10 (10.1–10.4) qua lab thực chiến vá bộ mô hình Bậc thang 36 tháng (Đường ray đôi, chốt NDA, mắt xích yếu nhất, xác suất nộp lại sau postmortem và chỉ số hồ sơ công khai) bằng Python/NumPy và động cơ kiểm toán NDA, thời điểm chuyển việc, referral/cooldown và an toàn xuất bản bằng Node.js, rồi chốt Mốc dự án 10 qua cổng kiểm 7 chốt.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.5 · Lab &amp; Course Project Milestone 10</span>
<h2>Audit a 36-Month Career Ladder across Step 1 NDA Hygiene, Step 2 Move Timing, Step 3 Warm Referrals &amp; Public Evidence — and lock in Milestone 10</h2>
<p class="lead">Climbing from an outsourcing internship to regional product teams (Shopee, Grab) and global Big Tech fails most often not from lack of ambition, but when all four traps of Chapter 10 collide at once: cramming <code>24 hours/week</code> until burnout while leaking client details into a Brag Doc, jumping jobs every 6 months with weak English (<code>4.0/10</code>) into a feature factory, submitting cold portal applications before asking for referrals while trusting forum cooldown rumors, and chasing a 1-month green-square burst instead of 12 months of steady open-source PRs and NDA-clean incident posts. In this lab you will run, expose, and repair two broken Chapter 10 audit suites—Python/NumPy and Node.js—on a fresh 36-month career-ladder scenario, then lock in <strong>Course Project Milestone 10</strong> through an automated 7-gate validator.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-1-mo-hinh-hop-dong">Software Teamwork 9.1 (Contract Models)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">10.1 (NDA Boundaries)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">5.4 (Postmortems)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-1-cv">IT Interview Prep 1.1 (One-Page Tech CV)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">1.3 (GitHub Portfolio)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-4-linkedin">1.4 (LinkedIn)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-9-2-sau-phong-van">9.2 (After the Interview)</a>, <a href="/courses/git/learn?lessonSlug=git-15-4-dong-gop-ma-nguon-mo">Git 15.4 (First Open-Source PR)</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt">Technical English at Work 8.5 (OJT Interview)</a>, and <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Level Up Yourself 3.4 (Evidence-Based Confidence)</a>: you already know the foundations of ODC contracts, basic CVs, GitHub forks, and OJT interviews. This lab does not re-teach those basics; it integrates all four lessons of Chapter 10 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">10.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">10.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">10.3</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">10.4</a>) into one automated multi-year verification workflow.</p></div>

<div class="callout warn"><p><strong>Official-source discipline &amp; synthetic teaching models:</strong> Every weight, readiness floor, burnout cap, tenure multiplier, pass probability, and monthly point score in this lab is a <strong>100% synthetic teaching model</strong> built so you can verify career decisions quantitatively—not an official rubric or pass rate of an outsourcing firm, Shopee, Grab, Amazon, Google, Microsoft, Apple, NVIDIA, or Meta. Re-application cooldown rules, hiring timelines, and role tracks change by company, region, and stage; always verify directly on official career portals (<code>amazon.jobs</code>, <code>google.com/about/careers</code>, <code>careers.microsoft.com</code>, <code>careers.shopee.vn</code>, <code>careers.shopee.sg</code>, <code>grab.careers</code>) and confirm in writing with your recruiter.</p></div>

<p class="note-ct">Every formula in this lab (NDA-gated weighted Brag Doc score, weakest-link readiness veto, 36-month onboarding-adjusted depth, multi-wave probability <code>1 − Π(1 − p<sub>i</sub>)</code>, and recency-decayed public signal index) is explained from intuition first, computed by hand on tiny numbers, and verified in NumPy—no college math prerequisite required. Deeper statistical modeling and production incident systems will be covered later in upcoming courses <a href="/courses/statistics-data-science">Statistics &amp; Data Science</a>, <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, and <a href="/courses/inside-cuongthai">Inside cuongthai.com</a>.</p>

<h3>1. Context &amp; lab scenario: why a "green-looking" 36-month career plan collapses when four blind spots stack up</h3>
<p>Think of climbing a 2–5 year engineering ladder like climbing a high mountain through planned base camps instead of sprinting straight from sea level to the summit in flip-flops. Base Camp 1 (Step 1: Outsourcing internship &amp; first job) builds oxygen and discipline; Base Camp 2 (Step 2: Vietnamese product company → Shopee/Grab regional scale) proves you can own production through storms; Summit Push (Step 3: Big Tech) requires clean weather windows, a trusted climbing rope (warm referral), and an honest logbook of past climbs (public track record).</p>
<p>To keep this lab fresh without reusing the exact datasets from Lessons 10.1–10.4, meet <strong>Minh</strong>—a young DevOps/Backend engineer finishing Month 10 of a first outsourcing role (a different sample profile from the Minh of earlier lessons). Minh wrote two Node.js and Python/NumPy scripts to audit a 36-month plan from Step 1 to Step 3. Both starter scripts flash reassuring green banners (<code>864.0h</code>, <code>ready_2b=True</code>, <code>3 waves=90.0%</code>, <code>1-month burst=42.0</code>, <code>SAFE_BRAG_DOC</code>, <code>MOVE_NOW</code>, <code>READY_TO_SEND</code>, <code>PUBLISH_NOW</code>)—while quietly hiding <strong>8 fatal Chapter 10 blind spots</strong>:</p>
<ul>
  <li><strong>Step 1 Illusion (10.1):</strong> Minh plans <code>24 hours/week</code> on top of a 40-hour job assuming zero burnout across 36 weeks, and averages Brag Doc entries without zeroing out lines that leak client name <code>Client FinBankCorp</code>, private IP <code>10.22.4.18</code>, internal host <code>staging.finbank.internal</code>, and synthetic token <code>ghp_demo998877665544</code>.</li>
  <li><strong>Step 2 Illusion (10.2):</strong> Minh's weighted average hits <code>7.50/10</code> so the script marks Shopee/Grab <code>ready_2b=True</code> even though English is <code>4.0/10</code> (a hard weakest-link blocker). Worse, the script rewards hopping jobs every 6 months (5 switches in 36 months) and approves leaving 1 month before a major launch to join a target team with zero code reviews or on-call ownership (a feature factory).</li>
  <li><strong>Step 3 Illusion (10.3):</strong> Minh adds wave probabilities linearly (<code>0.25 + 0.30 + 0.35 = 90.0%</code>—which breaks past <code>100%</code> on 4 waves!), submits cold portal applications to 5 random Job IDs <em>before</em> asking for a referral, and guesses a "6-month cooldown" from an anonymous forum thread instead of confirming with the recruiter.</li>
  <li><strong>Public Profile Illusion (10.4):</strong> Minh assumes cramming 42 raw points into Month 12 (green-square burst) beats 12 steady months of 3 points/month, approves a public postmortem leaking an IP/key and claiming an unverified <code>25,000 active users</code>, and runs an untrusted open-source repo directly on a personal laptop holding live credentials.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pillar 10.1</span><span class="lz-t">Step 1 · Outsourcing Base Camp</span><span class="lz-d">Turn foreign-client delivery into NDA-clean Friday Brag Doc proof, practice English/Japanese on the clock, and protect sustainable Dual-Track hours (4–10h/wk).</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 10.2</span><span class="lz-t">Step 2 · Product &amp; Regional</span><span class="lz-d">Pass the weakest-link floor across all 5 axes, filter out feature factories via reverse interviews, and compound 36-month ownership depth instead of 6-month job-hopping.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 10.3</span><span class="lz-t">Step 3 · Big Tech Waves</span><span class="lz-d">Request warm referrals before applying to 1–2 Job IDs, verify cooldowns only via official portals/recruiters, and run 48-hour blameless postmortems to raise next-wave odds.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 10.4</span><span class="lz-t">Public Track Record</span><span class="lz-d">Compound small steady OSS PRs, publish NDA-clean incident posts from sample systems (notes.example, TaskHub), never fake user metrics, and isolate untrusted repos in a VM.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Sustainable Input &amp; NDA Gate (10.1)</span><span class="lz-v">Consistent Track-B cadence beats burnout bursts; any NDA or secret leak zeroes out a Brag Doc entry immediately.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Weakest-Link Veto &amp; Tenure Depth (10.2)</span><span class="lz-v">One weak axis (such as English <code>4.0/10</code>) blocks regional loops; every premature switch resets 3 months of onboarding ramp.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Referral Order &amp; Postmortem Lift (10.3)</span><span class="lz-v">Portal order matters; official cooldowns beat forum rumors; real probability compounds via <code>1 − Π(1 − p<sub>i</sub>)</code> when gaps are fixed.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Recency-Weighted Public Proof (10.4)</span><span class="lz-v">Twelve steady months of verified PRs and real incident write-ups beat last-minute green-square farming by more than 6×.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Supply-Chain &amp; Honesty Guardrails (10.1–10.4)</span><span class="lz-v">Zero client code on personal GitHub/Shadow AI, zero fabricated user counts, dev/prod sandboxes, and VM isolation for stranger repos.</span></div>
</div>

<h3>2. Required deliverables (5 tasks to complete)</h3>
<ol>
  <li><strong>Task 1 — Repair the 36-Month Career Ladder Math Suite (Python + NumPy):</strong> Fix all 4 mathematical blind spots from <code>01-starter-ladder-math.py</code> into <code>03-solution-ladder-math.py</code>:
    <ul>
      <li><em>Fix 1 (10.1 — Hard NDA Gate &amp; 36-Week Dual-Track):</em> Enforce <code>score = 0.0</code> whenever <code>nda_clean &lt;= 0</code> (proving clean entry = <code>8.95/10</code> vs leaked entry = <code>0.0/10</code>), and model burnout collapse after Week 5 when Track B exceeds <code>10.0h/wk</code>—proving steady <code>6.5h/wk</code> delivers <code>234.0h</code> and <code>36/36</code> Brag Doc entries vs cramming <code>24h/wk</code> collapsing to <code>231.6h</code> and only <code>5/36</code> entries.</li>
      <li><em>Fix 2 (10.2 — Weakest-Link Veto &amp; 36-Month Depth):</em> Apply a hard floor (<code>min &gt;= 5.0</code> for Step 2A, <code>min &gt;= 6.5</code> for Step 2B) so Weak-EN <code>[8.5, 8.2, 8.0, 4.0, 7.5]</code> is <code>BLOCKED_WEAKEST_LINK</code> while Balanced <code>[7.8, 7.8, 7.5, 7.2, 7.6]</code> is <code>READY</code>; then prove a deliberate <code>12+12+12</code> ladder (<code>depth=40.70</code>, <code>3</code> full cycles) beats flat stay (<code>28.94</code>) and 6×6-month job-hopping (<code>24.30</code>, <code>0</code> full cycles).</li>
      <li><em>Fix 3 (10.3 — Exact &amp; 10,000-Run Multi-Wave Re-apply Math):</em> Replace linear summing with <code>1 − Π(1 − p<sub>i</sub>)</code>, proving 3 flat attempts without a postmortem (<code>[0.18, 0.18, 0.18]</code> → <code>44.86%</code> exact / <code>44.83%</code> sim) lose decisively to 3 postmortem-improved waves (<code>[0.18, 0.30, 0.45]</code> → <code>68.43%</code> exact / <code>68.35%</code> sim), with an ASCII bar chart.</li>
      <li><em>Fix 4 (10.4 — Recency-Decayed Public Signal Index):</em> Weight each month by <code>0.92<sup>M−1−m</sup></code> and multiply by consistency <code>active_months / M</code>, proving 12 steady months (<code>3 pts/mo</code> → index <code>23.71</code>) beat a 1-month 42-point burst (index <code>3.50</code>) by over <code>6×</code>—verified with <code>OK 10/10</code> assertions.</li>
    </ul>
  </li>
  <li><strong>Task 2 — Repair the NDA, Move-Timing, Referral &amp; Public Safety Auditor (Node.js):</strong> Fix Bugs A–D from <code>02-starter-ladder-auditor.mjs</code> into <code>04-solution-ladder-auditor.mjs</code>:
    <ul>
      <li><em>Fix A (10.1):</em> Block leaked client name, private IP, internal domain, and synthetic token (<code>BLOCK_NDA_LEAK</code>) while approving quantified NDA-clean achievements (<code>CLEAN_CV_READY</code>).</li>
      <li><em>Fix B (10.2):</em> Flag early tenure, job-hop averages, 1-month launch proximity, and feature-factory targets (<code>AVOID_FEATURE_FACTORY</code>) while approving mature transitions (<code>READY_FOR_STEP2</code>).</li>
      <li><em>Fix C (10.3):</em> Block portal-order breaches, &gt;2 Job IDs, missing 30–85 word blurb, missing easy opt-out, and forum cooldown guessing (<code>CONFIRM_COOLDOWN_WITH_RECRUITER_OR_OFFICIAL_PORTAL</code>), while approving clean Step-3 packets (<code>READY_FOR_WAVE</code>).</li>
      <li><em>Fix D (10.4):</em> Block leaked secrets, unverified user-count claims, and untrusted repos run on your main laptop (<code>BLOCK_SAFETY_OR_FAKE_PROOF</code>) while approving clean, 4-part real incident write-ups (<code>PUBLISH_READY</code>)—passing a 5,000-audit stress test and <code>OK 10/10</code> assertions.</li>
    </ul>
  </li>
  <li><strong>Task 3 — Customize Your 1-Page Ladder &amp; Public Evidence Templates:</strong> Adapt the 4 ready-to-use templates in Part 3 (Friday NDA-clean Brag Doc, 48-hour blameless interview postmortem, English referral + post-cooldown reconnect emails, and 5-minute lightning talk outline) using only your real projects.</li>
  <li><strong>Task 4 — Prepare "What If…?" &amp; Adversary Defenses:</strong> Plan calm, verifiable responses for being placed on a legacy maintenance team, failing your first regional/Big Tech loop, or receiving suspicious OSS/recruiter PRs.</li>
  <li><strong>Task 5 — Package &amp; Verify Course Project Milestone 10:</strong> Create your personal <code>milestone10-pack.json</code> (22 required keys matching your registered Track A–E) and verify <code>PASS: 7/7 checks passed</code> by running <code>node chay/pvbt-10-5-lab/05-milestone10-validator.mjs milestone10-pack.json</code>.</li>
</ol>

<h3>3. Starter code — run both buggy files first to witness every illusion</h3>
<p>Before changing a single line, run both starter scripts locally. Notice how every naive formula flashes green—promising <code>864.0h</code> of burnout-free grinding, approving <code>English=4.0/10</code> for Shopee/Grab, summing wave probabilities to <code>130.0%</code>, and approving a public blog post that leaks a private IP and synthetic secret key.</p>
<pre><code class="language-python"># chay/pvbt-10-5-lab/01-starter-ladder-math.py (INTENTIONALLY BUGGY)
def buggy_step1_score(weekly_hours, weeks, nda_clean_flags, raw_scores):
    # BUG 1 (10.1): Assumes linear grinding (24h/wk) never burns out,
    # and averages brag-doc scores without zeroing out NDA-leaking entries!
    total_hours = weekly_hours * weeks
    avg_brag = sum(raw_scores) / len(raw_scores)
    return round(total_hours, 1), round(avg_brag, 2)

def buggy_step2_readiness(axes, weights, switches_in_36m):
    # BUG 2 (10.2): Uses weighted average only (ignores weakest-link floor like English=4.0)
    # and adds raw job-switch hype without subtracting onboarding ramp loss!
    weighted = sum(a * w for a, w in zip(axes, weights))
    ready_2b = weighted &gt;= 7.2
    depth_score = 36.0 * 1.2 + switches_in_36m * 5.0
    return round(weighted, 2), ready_2b, round(depth_score, 2)

def buggy_reapply_probability(probs):
    # BUG 3 (10.3): Sums probabilities linearly instead of 1 - prod(1 - p_i)!
    return round(sum(probs) * 100.0, 2)

def buggy_public_profile_index(monthly_points):
    # BUG 4 (10.4): Sums raw points equally — lets a 1-month green-square burst
    # beat 12 months of steady small open-source PRs and incident posts!
    return round(sum(monthly_points), 2)</code></pre>
<p>Run <code>.venv/bin/python chay/pvbt-10-5-lab/01-starter-ladder-math.py</code> (real output measured on the authoring machine, macOS arm64, Python 3.14.6, NumPy 2.5.2):</p>
<div class="out">=== STARTER CAREER LADDER MATH SUITE (BUGGY) — Chapter 10 (10.1-10.4) ===
Bug 1 (Step 1 Cram &amp; NDA): 24h/wk x 36w = 864.0h | brag_avg=8.68/10 (WRONG: ignores burnout collapse &amp; 2 NDA leaks!)
Bug 2 (Step 2 Veto &amp; Hops): weighted=7.5/10 ready_2b=True | 5-hop_depth=68.2 (WRONG: approves EN=4.0/10 &amp; rewards job-hopping!)
Bug 3 (Re-apply Math): 3 waves=90.0% | 4 waves=130.0% (WRONG: linear sum exceeds 100% and ignores postmortem lift!)
Bug 4 (Public Signal): 1-month burst=42.0 &gt; 12-month steady=36.0 (WRONG: rewards green-square burst over 12-month consistency!)</div>

<p>Now inspect and run the buggy Node.js auditor <code>02-starter-ladder-auditor.mjs</code> exposing Bugs A–D:</p>
<pre><code class="language-javascript">// chay/pvbt-10-5-lab/02-starter-ladder-auditor.mjs (INTENTIONALLY BUGGY)
// BUG A (10.1): Approves any Brag Doc bullet longer than 20 chars — misses IP, client name, token &amp; weak verbs!
function buggyAuditBragDoc(bullet) {
  const hasText = bullet.trim().length &gt; 20;
  return { hasText, status: hasText ? 'SAFE_BRAG_DOC' : 'TOO_SHORT' };
}

// BUG B (10.2): Approves job move once monthsInRole &gt;= 6 — misses job-hop risk, launch milestone &amp; feature factory!
function buggyAuditMoveTiming(ctx) {
  const ok = ctx.monthsInRole &gt;= 6;
  return { monthsInRole: ctx.monthsInRole, status: ok ? 'MOVE_NOW' : 'WAIT' };
}

// BUG C (10.3): Approves referral if message mentions "referral" — misses portal order, 5 Job IDs &amp; forum cooldown!
// BUG D (10.4): Approves public post if URL exists — misses leaked IP/key, fake user counts &amp; unsafe repo execution!</code></pre>
<p>Run <code>node chay/pvbt-10-5-lab/02-starter-ladder-auditor.mjs</code> (real output on macOS arm64, Node.js v26.8.1):</p>
<div class="out">=== STARTER LADDER &amp; PUBLIC EVIDENCE AUDITOR (BUGGY) — Chapter 10 (10.1-10.4) ===
Bug A (Brag/NDA): hasText=true status=SAFE_BRAG_DOC (WRONG: leaked client name, private IP, internal domain &amp; token!)
Bug B (Move/Product): monthsInRole=7 status=MOVE_NOW (WRONG: ignores job-hop risk, 1-month launch &amp; feature-factory target!)
Bug C (Referral/Cooldown): mentionsReferral=true status=READY_TO_SEND (WRONG: applied before referral, spammed 5 IDs &amp; guessed forum cooldown!)
Bug D (Public/Safety): hasUrl=true status=PUBLISH_NOW (WRONG: leaked IP/key, fabricated user count &amp; ran untrusted repo on main laptop!)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The "Shortcut Sprint" illusion.</strong> Many students try to skip the multi-year ladder by cramming 24 hours/week for one intense month, blasting cold applications to 10+ Big Tech Job IDs, and pushing noisy green-square commits to GitHub right before interviews. In reality, burnout kills consistency by Week 6, an unaddressed weakest link (like English or production ownership) blocks the loop, and applying before a warm referral can disqualify your contact from referring you on the official portal.</p></div>

<h3>4. Three-tier hints (attempt first; unlock one tier at a time)</h3>
<p>Try repairing both starter scripts yourself first. Unlock only one tier at a time if you get stuck:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Direction (what question to ask first)</div><div class="lz-nsub">In Python, ask: (a) what happens to a Brag Doc entry if it violates NDA—is it worth 8/10 or 0/10? (b) if an interviewer grades 5 axes and English is <code>4.0/10</code>, can high coding save the loop? (c) why is the chance of passing at least 1 of 3 waves equal to <code>1 minus the chance of failing ALL 3</code>? (d) how should older or one-shot public commits decay compared to steady monthly contributions? In Node.js, list the exact red flags that must hard-block NDA leaks, feature factories, wrong portal order, and fabricated user counts.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Exact formulas &amp; gate rules</div><div class="lz-nsub"><strong>Brag Doc (10.1):</strong> <code>S = 0</code> if <code>N &lt;= 0</code>, else <code>0.25A + 0.30M + 0.25O + 0.20N</code>. <strong>36-Month Depth (10.2):</strong> each stint has <code>ramp = min(m, 3) × 0.35 × mult</code> and <code>own = max(0, m − 3) × 1.0 × mult</code>, plus <code>cycles = own // 6</code>. <strong>Multi-Wave Odds (10.3):</strong> <code>P(&gt;=1) = 1 − Π(1 − p<sub>i</sub>)</code>. <strong>Public Signal Index (10.4):</strong> <code>Index = (Σ s<sub>m</sub> · 0.92<sup>M−1−m</sup>) × (active_months / M)</code> with <code>active_threshold = 2.0</code>. <strong>Node.js Gates:</strong> scan private IPs/internal domains/tokens/client names, check <code>monthsInRole &lt; 10</code>, <code>avgPriorTenureMonths &lt; 10</code>, <code>monthsToMajorLaunch &lt;= 2</code>, <code>!alreadySubmittedOnPortal</code>, <code>1 &lt;= jobIds.length &lt;= 2</code>, <code>30–85</code> word blurb, and <code>cooldownConfirmedDays !== null</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Implementation blueprint</div><div class="lz-nsub">In <code>03-solution-ladder-math.py</code>, use <code>np.random.default_rng(42)</code> for 10,000 wave simulations comparing flat <code>[0.18, 0.18, 0.18]</code> vs postmortem-improved <code>[0.18, 0.30, 0.45]</code>, print two ASCII bar charts, and assert all 10 numerical checks. In <code>04-solution-ladder-auditor.mjs</code>, use <code>NDA_SECRET_RE</code>, <code>WEAK_VERB_RE</code>, <code>METRIC_RE</code>, and <code>FORUM_COOLDOWN_RE</code> across 4 exported audit functions, then run a 5,000-iteration NDA stress loop and <code>assert.equal</code> on all 10 unit tests.</div></div></div>
</div>

<h3>5. Grading rubric (10 points total)</h3>
<p>Grade your work strictly on reproducible script outputs and verifiable checklists—never on wishful thinking:</p>
<table>
  <thead>
    <tr><th>Criterion</th><th>Max pts</th><th>Evidence required for full marks</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Step 1 NDA Gate &amp; Dual-Track (<code>03</code>)</strong></td><td>2.0</td><td>Clean Brag Doc = <code>8.95/10</code>, NDA leak = <code>0.0/10</code>; 36w steady <code>6.5h/wk</code> yields <code>234.0h</code> &amp; <code>36/36</code> entries beating <code>24h/wk</code> cram (<code>231.6h</code>, <code>5/36</code> entries).</td></tr>
    <tr><td><strong>2. Step 2 Veto &amp; 36m Depth (<code>03</code>)</strong></td><td>2.0</td><td>Weak-EN (<code>4.0/10</code>) returns <code>BLOCKED_WEAKEST_LINK</code>; Balanced returns <code>READY</code>; Deliberate Ladder (<code>40.70</code>, <code>3</code> cycles) beats Flat Stay (<code>28.94</code>) and 6×6m Hopping (<code>24.30</code>, <code>0</code> cycles).</td></tr>
    <tr><td><strong>3. Re-apply Math &amp; Public Index (<code>03</code>)</strong></td><td>2.0</td><td>Postmortem waves reach <code>68.43%</code> (sim <code>68.35%</code>) vs flat <code>44.86%</code> (sim <code>44.83%</code>); 12m steady public index (<code>23.71</code>) beats 1m burst (<code>3.50</code>) by &gt;6×; ASCII bars printed &amp; <code>OK 10/10</code> passed.</td></tr>
    <tr><td><strong>4. 4-Pillar Compliance Auditor (<code>04</code>)</strong></td><td>2.0</td><td>Catches NDA leak, feature factory, portal-order/forum-cooldown error, and fake-user/secret-leak post; approves all 4 clean counterparts; passes 5,000-audit stress test &amp; <code>OK 10/10</code>.</td></tr>
    <tr><td><strong>5. Course Project Milestone 10 Kit (<code>05</code>)</strong></td><td>2.0</td><td>Personal Milestone 10 pack covers registered Track (A–E), ≥3 official career portals, ≥3 NDA-clean bullets, 48h postmortem template, 12m public plan, and prints <code>PASS: 7/7 checks passed</code>.</td></tr>
  </tbody>
</table>

<h3>6. What if…? &amp; The adversary angle (real incidents + concrete defenses)</h3>
<ul>
  <li><strong>What if your internship or first team assigns mostly legacy maintenance or manual QA tickets instead of shiny greenfield microservices?</strong> Do not quit in Month 3 or coast passively. Treat maintenance as your training ground for reading large codebases (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-1-onboarding">Agile Teamwork 8.1</a>): automate one repetitive deployment check, add unit tests around a fragile module, document a tricky bug flow in clean English Q&amp;A tickets, and log every quantified result in your Friday NDA-clean Brag Doc. After 10–12 months of concrete ownership, ask for a scope upgrade internally or move cleanly to Step 2A.</li>
  <li><strong>What if you fail your first Shopee, Grab, or Big Tech onsite loop and feel like your 18 months of work were wasted?</strong> Run your 48-hour blameless postmortem (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Lesson 10.3</a>) immediately while memory is fresh: isolate which exact layer broke (edge-case coding, English clarity under pressure, system trade-offs, or behavioral depth), confirm your official re-application eligibility window in writing with the recruiter, and run a targeted gap-fix sprint. As Fix 3 proves mathematically, raising wave-by-wave readiness turns a single setback into a high-probability multi-wave plan.</li>
  <li><strong>What if you are introverted and terrified of giving a public tech talk or posting on a public blog?</strong> Start at waist-deep water (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">Lesson 10.4</a>): publish one 800-word written postmortem about a bug you already fixed in your own project<code></code>, record a private 3-minute screen-share walkthrough just for yourself, then share a 5-minute lightning talk with 3 classmates or teammates before ever speaking at a meetup.</li>
</ul>

<div class="callout danger"><p><strong>🕵️ The Adversary Angle — NDA breaches via Shadow AI, fake referral brokers, and supply-chain attacks on public OSS contributors (real incidents + concrete defenses):</strong></p>
<ul>
  <li><strong>Client-code leaks through Shadow AI &amp; public GitHub repos:</strong> Copying a client's proprietary schema, log file with private IP, or business logic into a personal ChatGPT/LLM account or pushing an "anonymized" work utility to a personal public GitHub repo violates NDAs and can terminate your career before Step 2. <em>Concrete defense:</em> write Brag Doc entries strictly as generalized engineering patterns and verified percentages (checked with <code>04-solution-ladder-auditor.mjs</code>), and build all public code exclusively in personal projects (<code>notes.example</code>, <code>TaskHub</code>, <code>LabFlow</code>).</li>
  <li><strong>Real supply-chain precedent — Ultralytics PyPI attack (Dec 2024, <code>blog.pypi.org</code>, published 11/12/2024):</strong> Attackers compromised a GitHub Actions workflow and PyPI token on the popular <code>ultralytics</code> package (versions <code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code>). Open-source contributors who blindly clone unfamiliar repos and run <code>npm install</code> or <code>pip install</code> on their primary machine risk exposing SSH keys, cloud tokens, and production configs. <em>Concrete defense:</em> inspect workflows and <code>package.json</code>/<code>pyproject.toml</code> scripts first, and contribute to unfamiliar OSS repos inside an isolated VM, DevContainer, or GitHub Codespace.</li>
  <li><strong>Sample operational precedent — <code>notes.example</code> dev/prod key mix-up (<code>02/05/2026</code>) &amp; GitLab.com database outage (<code>31/01/2017</code>):</strong> On <code>notes.example</code>, running local tests with live Cloudflare R2 production keys left 64 test files on the production bucket and sent real report emails to fake addresses—fixed by enforcing a local storage/email sandbox. And GitLab's official <code>10/02/2017</code> postmortem of its <code>31/01/2017</code> database outage proved that transparent, blameless incident write-ups earn global engineering trust without ever exposing customer credentials.</li>
  <li><strong>Paid "guaranteed referral" scams &amp; duplicate-email cooldown evasion:</strong> Paying strangers online for Big Tech referrals or creating a second Gmail account to bypass an official re-application cooldown violates company integrity policies and can trigger permanent applicant bans across ATS systems. Only ask people who genuinely know your work or reviewed your public proof, and always honor written recruiter cooldown dates.</li>
</ul></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Fabricating user metrics or inflating a tutorial clone into a "production platform."</strong> Writing "10,000 active users" on a weekend todo app without real logs or claiming sole authorship of a 5-person capstone project collapses in 30 seconds under five-level Big Tech follow-up probing. Real, modest, verifiable truth—such as fixing a 7-minute Alpine/glibc 502 outage on a 6 GB VPS (<code>10/03/2026</code>), eliminating a 19-commit deploy drift (<code>15/04/2026</code>), or building a 60-second AI agent lease scanner in <code>TaskHub</code>—carries ten times more credibility.</p></div>

<h3>How companies actually do this</h3>
<p>Hiring managers and recruiters across regional product companies (Shopee, Grab) and Big Tech (Amazon, Google, Microsoft, Apple, NVIDIA, Meta—per their official hiring pages) read a multi-year career ladder through consistent signals:</p>
<ul>
  <li><strong>Progression of ownership, not prestige of first employer:</strong> Recruiters know many strong regional and global engineers started at outsourcing firms. What gets you through CV screening is clear evidence that your scope grew from executing clear tickets (Step 1) → owning services, SLOs, and trade-offs (Step 2) → solving ambiguous problems with measurable reliability (Step 3).</li>
  <li><strong>Independent scorecards prevent one-axis shortcuts:</strong> As documented on official hiring pages from Amazon and Google, loops evaluate coding, design/domain depth, and behavioral/leadership signals separately. A public blog or warm referral helps you get an interview and enriches team matching—it never waives the standardized interview bar.</li>
  <li><strong>Integrity &amp; confidentiality are non-negotiable signals:</strong> An engineer who carelessly shares a previous employer's confidential metrics or internal architecture during an interview signals to the hiring committee that they will leak the new company's secrets next. Clean NDA hygiene in your Brag Doc and public posts is itself a senior engineering signal.</li>
</ul>

<h3>What interviewers will ask</h3>
<p>Expect career-progression, transition, and public-work questions tailored to each rung of your ladder:</p>
<ol>
  <li><strong>Intern / OJT (Step 1) — "You are starting in an outsourcing project—how do you make sure you grow strong engineering fundamentals here?"</strong>
    <br /><em>Short sample answer:</em> "I treat client delivery discipline as a foundation: I clarify requirements early in written English Q&amp;A tickets, write automated tests before opening PRs, and keep a private weekly log of bugs fixed and latency or deploy improvements without storing any client secrets. Outside work, I maintain sustainable weekly practice on coding and operating my own VPS platform."
    <br /><em>Follow-up "why" question:</em> "Tell me about one specific production or deployment mistake you fixed on your own project—why did it happen and what guardrail did you add?"
    <br /><em>Common mistake:</em> badmouthing your outsourcing project as "boring maintenance" or failing to describe a single concrete improvement you drove.</li>
  <li><strong>Junior / 1–2 years (Step 1 → Step 2) — "Why do you want to move from outsourcing to a product company now?"</strong>
    <br /><em>Short sample answer:</em> "Over the past 14 months I shipped two full delivery cycles for an international client and learned strict CI/CD and cross-border English communication. Now I want to stay with one product across multiple years—owning production metrics, on-call reliability, and architectural trade-offs after launch rather than handing off right after release."
    <br /><em>Follow-up "why" question:</em> "Can you give an example of a trade-off you made where you had to live with the operational consequence later?"
    <br /><em>Common mistake:</em> jumping after 6 months with no finished delivery cycle, or saying "I just heard product companies pay more."</li>
  <li><strong>Mid-level / 2–3 years (Step 2 → Step 3) — "I noticed you applied to us last year and did not pass—what concrete changes did you make before re-applying?"</strong>
    <br /><em>Short sample answer:</em> "Right after that loop I wrote a blameless postmortem within 48 hours and confirmed my official re-application timeline with my recruiter. My main gap was structuring 45-minute design trade-offs clearly in English under time pressure. Over the next nine months I led two production RFCs at work, documented real incident guardrails on my public engineering blog, and completed timed English design mocks with a rubric."
    <br /><em>Follow-up "why" question:</em> "How did you measure that the gap was actually closed before re-applying?"
    <br /><em>Common mistake:</em> blaming the previous interviewer ("the question was unfair") or re-applying with the exact same CV and habits.</li>
  <li><strong>Senior / 3+ years (Step 3 / Public Track Record) — "Tell me about a public technical post or open-source contribution you are proud of—and how you ensured zero confidential data leaked."</strong>
    <br /><em>Short sample answer:</em> "I published a postmortem from my personal platform <code>notes.example</code> explaining why an Alpine/musl Docker image passed CI yet caused roughly seven minutes of 502 errors with a glibc Prisma engine, and how adding a pre-push boot check and 404 smoke test prevented recurrence. Before publishing, I stripped all hostnames, keys, and IPs using an automated regex check—and I never publish client code or internal company data."
    <br /><em>Follow-up "why" question:</em> "What would you change about that architecture if traffic grew 100×?"
    <br /><em>Common mistake:</em> linking a repository full of copied tutorial boilerplate, claiming unverified user counts, or pasting raw workplace logs.</li>
</ol>

<h3>🛠 Course Project Milestone 10 — Your 2–5 Year Career Ladder Roadmap, Readiness Audit &amp; Public Evidence Plan</h3>
<p>In <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Lesson 0.8</a>, you registered your target Track (A, B, C, D, or E) for <strong>Your Big-Tech Application Kit</strong>, and in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Milestone 9</a> you verified your hypothetical offer and international checklist. <strong>Milestone 10</strong> locks in your realistic 2–5 year career ladder, NDA-clean Brag Doc habit, referral/cooldown tracker, blameless failure postmortem template, and 12-month public track record plan—preparing you directly for <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-1-mock-coding">Chapter 11 (Full Mock Interviews)</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Chapter 12 (Capstone Application Kit)</a>.</p>

<table>
  <thead>
    <tr><th>Registered Track (from Lesson 0.8)</th><th>3-Step Career Ladder (Official Portals Only)</th><th>Key Milestone 10 Deliverables</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Track A — Backend / Fullstack New Grad</strong></td><td>Outsourcing OJT → VN Product Co → Shopee/Grab → Amazon/Google SDE</td><td>NDA-clean Friday Brag Doc, <code>LabFlow</code> + <code>notes.example</code> Express/PostgreSQL postmortems, 12m small OSS PR plan</td></tr>
    <tr><td><strong>Track B — DevOps / SRE / Cloud</strong></td><td>Outsourcing Intern DevOps → VN/Regional SRE → AWS Cloud Support / Google SRE</td><td>Runbook &amp; incident write-ups (10/03/2026 502, 23/01 deploy race, 15/04 SHA pin), reverse-interview SRE questions, VM isolation rule</td></tr>
    <tr><td><strong>Track C — Product AI / ML Engineer</strong></td><td>Backend/AI Intern → VN Product AI → Regional/Global AI/ML Engineer</td><td>Public write-ups on <code>notes.example</code> multi-provider LLM gateway (two-tier caps, circuit breaker) &amp; <code>TaskHub</code> 60s agent lease scanner</td></tr>
    <tr><td><strong>Track D — International Remote / Relocation</strong></td><td>VN Product → Singapore / Japan / Germany roles via official portals</td><td>Daily workplace English routine, English technical blog &amp; 5-min recorded lightning talk, official cooldown + warm referral log</td></tr>
    <tr><td><strong>Track E — Custom (Self-Chosen)</strong></td><td>Your exact 3-step ladder mapped to ≥3 official target company portals</td><td>All 7 Milestone 10 gates verified cleanly with zero fabricated user numbers and zero NDA/secret leaks</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gates 1–2</span><span class="lz-t">3-Step Map &amp; Step 1 Habit</span><span class="lz-d">Valid Track (A–E), 3-step ladder citing ≥3 official portals, ≥3 quantified NDA-clean Brag Doc bullets, sustainable Track B (4–10h/wk), and workplace language routine.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">Step 2 Readiness &amp; Filter</span><span class="lz-d">All 5 Step-2 axes scored (no axis &lt;5.0 for Step 2A), ≥3 reverse-interview questions to avoid feature factories, and move-timing rules completed.</span></div>
  <div class="lz-step"><span class="lz-k">Gates 4–5</span><span class="lz-t">Referral, Cooldown &amp; Postmortem</span><span class="lz-d">Enforce <code>applyAfterReferralOnly=true</code>, 1–2 Job IDs, 30–85 word blurb, <code>noForumCooldownGuessing=true</code>, plus 48h blameless postmortem template &amp; ≥2 gap-fix actions.</span></div>
  <div class="lz-step"><span class="lz-k">Gates 6–7</span><span class="lz-t">Public Evidence &amp; Hygiene</span><span class="lz-d">12m steady cadence, ≥2 NDA-clean post outlines, 1 talk outline, <code>noFabricatedUserCounts=true</code>, zero client code on GitHub/Shadow AI, dev/prod sandbox, and VM isolation.</span></div>
</div>

<p><strong>Starter schema for <code>milestone10-pack.json</code> (all 22 required keys):</strong> Copy the JSON template below (which matches <code>validSample</code> in <code>chay/pvbt-10-5-lab/05-milestone10-validator.mjs</code>) into a new file named <code>milestone10-pack.json</code>, then replace every example value with your real Track (A–E), 3-step ladder, official career URLs, NDA-clean Brag Doc bullets, honest 5-axis scores, third-person blurb, and public post outlines:</p>
<pre><code class="language-json">{
  "track": "B",
  "ladderSteps": [
    "Step 1 (Months 1-12): Outsourcing DevOps Intern -&gt; Fresher (NDA-clean Brag Doc + English standups)",
    "Step 2 (Months 13-30): VN Product Co -&gt; Shopee/Grab Regional SRE (on-call, SLOs, RFCs)",
    "Step 3 (Months 31-48): AWS Cloud Support / Google SRE via Warm Referral + Public Postmortems"
  ],
  "officialCareerPortals": [
    "https://careers.shopee.sg/",
    "https://www.grab.careers/",
    "https://www.amazon.jobs/content/en/how-we-hire",
    "https://www.google.com/about/careers/applications/how-we-hire/"
  ],
  "bragDocBullets": [
    "Replaced manual SSH deploys with a SHA-pinned script on a personal VPS, eliminating 19-commit drift incidents.",
    "Added pre-push Docker glibc/boot verification and 404 smoke tests after a 7-minute 502 outage.",
    "Configured a 2-tier daily LLM budget cap and 10-minute 401/403 circuit breaker with 30-second health probes."
  ],
  "trackBHoursPerWeek": 6.5,
  "workplaceLanguageRoutine": "Daily 60s English standup + 2 closed Q&amp;A tickets/week + Friday 5-min recorded recap",
  "step2Axes": [7.5, 7.8, 7.6, 6.8, 7.4],
  "reverseInterviewQuestions": [
    "How does the team run blameless postmortems and track recurring incidents?",
    "What does on-call rotation and error-budget prioritization look like?",
    "Who writes RFCs or design docs before major schema or infra changes?"
  ],
  "moveTimingChecklistDone": true,
  "applyAfterReferralOnly": true,
  "wave1JobIds": ["AWS-CSE-2028-01"],
  "referralBlurb": "Minh is a DevOps and Node.js engineer who built and operates notes.example on Docker, nginx, and PostgreSQL, prevented recurring 502 and disk-full deploy failures with SHA-pinned smoke tests and cron cleanup, and runs a multi-provider LLM gateway with daily spend caps.",
  "noForumCooldownGuessing": true,
  "blamelessPostmortemTemplateReady": true,
  "gapFixSprintActions": [
    "Log every missed edge case in Code Lab error log within 24h and re-solve spaced at Day 3 and Day 10.",
    "Record two 15-minute English SRE troubleshooting mocks per week and trim filler pauses."
  ],
  "monthlyPublicCadenceReady": true,
  "publicPostDrafts": [
    "Postmortem: Why an Alpine/musl Docker image passed CI build yet triggered 7 minutes of 502 errors on notes.example.",
    "Designing a 60-second lease scanner and Blocked alert loop for AI agents in TaskHub."
  ],
  "lightningTalkOutlineReady": true,
  "noFabricatedUserCounts": true,
  "zeroClientCodeOnPersonalGithubOrShadowAI": true,
  "devProdSandboxEnforced": true,
  "untrustedReposIsolatedInVm": true
}</code></pre>
<p><strong>How the 22 keys map to the 7 gates:</strong> Gate 1 checks <code>track</code>, <code>ladderSteps</code>, and <code>officialCareerPortals</code>; Gate 2 checks <code>bragDocBullets</code>, <code>trackBHoursPerWeek</code>, and <code>workplaceLanguageRoutine</code>; Gate 3 checks <code>step2Axes</code>, <code>reverseInterviewQuestions</code>, and <code>moveTimingChecklistDone</code>; Gate 4 checks <code>applyAfterReferralOnly</code>, <code>wave1JobIds</code>, <code>referralBlurb</code>, and <code>noForumCooldownGuessing</code>; Gate 5 checks <code>blamelessPostmortemTemplateReady</code> and <code>gapFixSprintActions</code>; Gate 6 checks <code>monthlyPublicCadenceReady</code>, <code>publicPostDrafts</code>, <code>lightningTalkOutlineReady</code>, and <code>noFabricatedUserCounts</code>; Gate 7 checks <code>zeroClientCodeOnPersonalGithubOrShadowAI</code>, <code>devProdSandboxEnforced</code>, and <code>untrustedReposIsolatedInVm</code>.</p>

<p>Run the automated 7-gate validator <code>chay/pvbt-10-5-lab/05-milestone10-validator.mjs</code> with no argument to self-test the built-in samples, or pass your own file via <code>node chay/pvbt-10-5-lab/05-milestone10-validator.mjs milestone10-pack.json</code>:</p>
<pre><code class="language-javascript">// chay/pvbt-10-5-lab/05-milestone10-validator.mjs (excerpt of the 7-gate checks &amp; CLI runner)
import fs from 'node:fs';

const VALID_TRACKS = new Set(['A', 'B', 'C', 'D', 'E']);
const OFFICIAL_CAREER_DOMAINS = [
  'amazon.jobs', 'aws.amazon.com/careers', 'google.com/about/careers',
  'careers.google.com', 'careers.microsoft.com', 'apple.com/careers',
  'nvidia.com', 'metacareers.com', 'careers.shopee.vn', 'careers.shopee.sg', 'grab.careers',
];
const SECRET_OR_NDA_RE =
  /&#92;b(10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|192&#92;.168&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|[a-z0-9-]+&#92;.(internal|corp)|ghp_[a-z0-9]{10,}|sk-(?:live|proj)-[a-z0-9_-]+|client&#92;s+[A-Z][a-zA-Z]+Corp)&#92;b/i;

export function validateMilestone10(pack) {
  const issues = [];
  let passedChecks = 0;
  // Gate 1 (10.1-10.3): Valid Track (A-E) + 3-step ladder + &gt;=3 official career portals
  // Gate 2 (10.1): &gt;=3 NDA-clean quantified Brag Doc bullets + Track B (4-10h/wk) + language routine
  // Gate 3 (10.2): 5 Step-2 axes (min &gt;= 5.0) + &gt;=3 reverse-interview questions + move-timing checklist
  // Gate 4 (10.3): applyAfterReferralOnly=true + 1-2 Job IDs + 30-85w blurb + noForumCooldownGuessing=true
  // Gate 5 (10.3): 48h blameless interview postmortem template + &gt;=2 measurable gap-fix actions
  // Gate 6 (10.4): 12m public cadence + &gt;=2 NDA-clean post outlines + 1 talk outline + noFabricatedUserCounts=true
  // Gate 7 (10.1 &amp; 10.4): zeroClientCodeOnPersonalGithubOrShadowAI + devProdSandboxEnforced + untrustedReposIsolatedInVm
  return { passedChecks, totalChecks: 7, ok: passedChecks === 7 &amp;&amp; issues.length === 0, issues };
}

// CLI mode: pass a JSON file path (sets process.exitCode = 1 on failure), or omit to run built-in samples
const fileArg = process.argv[2];
if (fileArg) {
  const pack = JSON.parse(fs.readFileSync(fileArg, 'utf8'));
  const res = validateMilestone10(pack);
  printValidation(fileArg, res);
  if (!res.ok) process.exitCode = 1;
} else {
  for (const [label, sample] of [['BROKEN SAMPLE', brokenSample], ['VALID SAMPLE', validSample]]) {
    printValidation(label, validateMilestone10(sample));
  }
}</code></pre>
<p>Real self-test output of <code>node chay/pvbt-10-5-lab/05-milestone10-validator.mjs</code> (no argument; macOS arm64, Node.js v26.8.1). To validate your own file, run <code>node chay/pvbt-10-5-lab/05-milestone10-validator.mjs milestone10-pack.json</code>:</p>
<div class="out">BROKEN SAMPLE: FAIL: 7 issue(s) found (0/7 checks passed)
  - Gate 1: choose valid Track (A-E), define 3 ladder steps (Step 1 -&gt; Step 2 -&gt; Step 3), and cite &gt;=3 official career portals
  - Gate 2: include &gt;=3 NDA-clean quantified Brag Doc bullets, sustainable Track B pace (4-10h/wk), and a workplace English/Japanese routine
  - Gate 3: score all 5 Step-2 axes (no axis &lt;5.0 for Step 2A), add &gt;=3 reverse-interview questions to filter feature factories, and finish move-timing rules
  - Gate 4: enforce applyAfterReferralOnly=true, 1-2 Job IDs per company, 30-85 word third-person blurb, and noForumCooldownGuessing=true
  - Gate 5: include a 48-hour blameless interview postmortem template and &gt;=2 measurable gap-fix sprint actions
  - Gate 6: define 12-month public cadence, &gt;=2 NDA-clean incident/tech post outlines, 1 lightning-talk outline, and noFabricatedUserCounts=true
  - Gate 7: enforce zeroClientCodeOnPersonalGithubOrShadowAI=true, devProdSandboxEnforced=true, and untrustedReposIsolatedInVm=true
VALID SAMPLE: PASS: 7/7 checks passed — Milestone 10 kit is verified and ready for Chapter 11 mocks.</div>

<div class="callout ok"><p><strong>🎯 Milestone 10 Done when:</strong></p>
<ul>
  <li>Your repository folder <code>milestone-10-ladder-kit/</code> contains your 3-step ladder roadmap (with ≥3 official company career URLs), Friday NDA-clean Brag Doc log, Step-2 reverse-interview checklist, 1-page 48-hour blameless interview postmortem template, English referral &amp; post-cooldown email drafts, and 12-month public evidence plan (≥2 real incident outlines + 1 lightning talk outline).</li>
  <li>Running <code>node chay/pvbt-10-5-lab/05-milestone10-validator.mjs milestone10-pack.json</code> on your own filled-out JSON file prints <code>PASS: 7/7 checks passed</code> (and exits with code <code>0</code>).</li>
  <li>Zero client code/secrets, zero forum cooldown guesses, and zero fabricated user counts appear anywhere in your kit.</li>
</ul>
<p><strong>Submit:</strong> Commit/tag <code>milestone-10</code> in your interview-prep repo, save your validator output screenshot, and continue to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-6-quiz">Lesson 10.6 (Chapter 10 Quiz)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-1-mock-coding">Chapter 11 (Scored Mock Interviews)</a>, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Lesson 12.1 (Full Application Kit)</a>. You can also cross-check your role track on <a href="/roadmap/devops">DevOps</a>, <a href="/roadmap/backend">Backend</a>, or <a href="/roadmap/ai-engineer">AI Engineer</a>.</p></div>

<h3>✅ Reference solutions (attempt first, read after)</h3>
<p>Read and compare these reference solutions <em>only after</em> attempting both starter files yourself.</p>

<h4>Part 1 — Hand-Verified Math + Fixed Python/NumPy Career Ladder Suite (<code>03-solution-ladder-math.py</code>)</h4>
<p>Before reading the NumPy code, verify all four tiny hand calculations so every number feels transparent:</p>
<ul>
  <li><strong>Fix 1 (Brag Doc &amp; Dual-Track):</strong> With weights <code>[0.25, 0.30, 0.25, 0.20]</code> on <code>[Action, Metric, Ownership, NDA]</code>, clean entry <code>[9, 9, 8, 10]</code> = <code>2.25 + 2.70 + 2.00 + 2.00 = 8.95/10</code>, while any entry with <code>NDA = 0</code> is hard-zeroed to <code>0.0/10</code>. Over 36 weeks, cramming <code>24h/wk</code> holds 5 weeks (<code>120.0h</code>) then collapses to <code>15%</code> (<code>3.6h/wk × 31 = 111.6h</code>) = <code>231.6h</code> and only <code>5/36</code> Brag Doc entries, whereas steady <code>6.5h/wk</code> yields <code>234.0h</code> and <code>36/36</code> entries.</li>
  <li><strong>Fix 2 (Weakest-Link Veto &amp; 36-Month Depth):</strong> Profile Weak-EN <code>[8.5, 8.2, 8.0, 4.0, 7.5]</code> averages <code>7.50/10</code> yet fails both 2A (<code>floor 5.0</code>) and 2B (<code>floor 6.5</code>) because <code>min = 4.0</code>. For 36-month depth, each 6-month stint spends 3 months ramping at <code>0.35×</code> (<code>1.05</code>) + 3 months owning (<code>3.00</code>) = <code>4.05</code>; six stints total <code>24.30</code> with <code>0</code> full 6-month production cycles. By contrast, a deliberate <code>12+12+12</code> ladder (<code>10.05 × (1.0 + 1.35 + 1.70)</code>) reaches <code>40.70</code> with <code>3</code> full cycles.</li>
  <li><strong>Fix 3 (Multi-Wave Re-apply Odds):</strong> Failing all 3 flat waves (<code>p = 0.18</code>) happens with probability <code>(1 − 0.18)<sup>3</sup> = 0.82<sup>3</sup> = 0.5514</code>, so passing ≥1 wave is <code>1 − 0.5514 = 44.86%</code>. Fixing gaps after each postmortem (<code>[0.18, 0.30, 0.45]</code>) drops failure odds to <code>0.82 × 0.70 × 0.55 = 0.3157</code>, lifting pass odds to <code>68.43%</code>.</li>
  <li><strong>Fix 4 (Recency-Decayed Public Signal):</strong> Over 3 steady months <code>[3, 3, 3]</code> with decay <code>0.92</code>: <code>3×0.92<sup>2</sup> + 3×0.92 + 3 = 8.30</code>, consistency <code>3/3 = 1.0</code> → index <code>8.30</code>. Over 12 months, a 1-month 42-point burst scores <code>42.0 × (1/12) = 3.50</code>, whereas 12 steady months of <code>3 pts/mo</code> score <code>23.71 × (12/12) = 23.71</code>—over <code>6×</code> stronger.</li>
</ul>

<pre><code class="language-python"># chay/pvbt-10-5-lab/03-solution-ladder-math.py
# Synthetic teaching data ONLY — verifies all 4 Chapter 10 (10.1-10.4) quantitative models.
import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)

def score_brag_entry(action, metric, ownership, nda_clean):
    # Hard gate: any NDA leak immediately scores 0.0 (unusable on CV/interview)
    if nda_clean &lt;= 0:
        return 0.0
    weights = np.array([0.25, 0.30, 0.25, 0.20], dtype=float)
    vals = np.array([action, metric, ownership, nda_clean], dtype=float)
    return round(float(np.dot(weights, vals)), 2)

def simulate_dual_track(weekly_hours, weeks=36, sustainable_cap=10.0, crash_after_week=5):
    effective_hours = np.zeros(weeks, dtype=float)
    brag_entries = 0
    for w in range(weeks):
        if weekly_hours == 0:
            effective_hours[w] = 0.0
        elif weekly_hours &lt;= sustainable_cap:
            effective_hours[w] = weekly_hours
            brag_entries += 1
        elif w &lt; crash_after_week:
            effective_hours[w] = weekly_hours
            brag_entries += 1
        else:
            effective_hours[w] = round(weekly_hours * 0.15, 2)
    return {
        "total_effective_hours": round(float(effective_hours.sum()), 1),
        "consistent_weeks": brag_entries,
        "brag_entries": brag_entries,
    }

STEP2_WEIGHTS = np.array([0.25, 0.25, 0.20, 0.15, 0.15], dtype=float)

def evaluate_step2_readiness(axes):
    arr = np.array(axes, dtype=float)
    weighted = round(float(np.dot(arr, STEP2_WEIGHTS)), 2)
    min_axis = round(float(arr.min()), 2)
    def verdict(min_weighted, min_floor):
        if min_axis &lt; min_floor:
            return "BLOCKED_WEAKEST_LINK"
        return "READY" if weighted &gt;= min_weighted else "BUILD_GAP"
    return {
        "weighted": weighted,
        "min_axis": min_axis,
        "step2a_vn_product": verdict(6.5, 5.0),
        "step2b_regional": verdict(7.5, 6.5),
    }

def simulate_36m_depth(stints):
    total_depth, ownership_months, full_cycles = 0.0, 0, 0
    for months, mult in stints:
        ramp = min(months, 3)
        own = max(0, months - 3)
        total_depth += ramp * 0.35 * mult + own * 1.00 * mult
        ownership_months += own
        full_cycles += own // 6
    return {
        "depth_score": round(total_depth, 2),
        "ownership_months": ownership_months,
        "full_cycles": full_cycles,
        "switches": max(0, len(stints) - 1),
    }

def exact_at_least_one(probs):
    arr = np.array(probs, dtype=float)
    return round(float((1.0 - np.prod(1.0 - arr)) * 100.0), 2)

def simulate_reapply_waves(probs, n_runs=10000, seed=42):
    rng = np.random.default_rng(seed)
    arr = np.array(probs, dtype=float)
    passes = rng.random((n_runs, len(arr))) &lt; arr
    passed_any = passes.any(axis=1)
    first_pass = np.where(passed_any, passes.argmax(axis=1) + 1, len(arr))
    return {
        "exact_pct": exact_at_least_one(probs),
        "sim_pct": round(float(passed_any.mean() * 100.0), 2),
        "avg_waves": round(float(first_pass.mean()), 2),
    }

def compute_public_signal_index(monthly_points, decay=0.92, active_threshold=2.0):
    pts = np.array(monthly_points, dtype=float)
    n = len(pts)
    ages = np.arange(n - 1, -1, -1, dtype=float)
    decayed_sum = float(np.sum(pts * (decay ** ages)))
    active_months = int(np.sum(pts &gt;= active_threshold))
    return {
        "raw_sum": round(float(pts.sum()), 2),
        "decayed_sum": round(decayed_sum, 2),
        "active_months": active_months,
        "total_months": n,
        "index": round(decayed_sum * (active_months / n), 2),
    }</code></pre>
<p>Real output of <code>.venv/bin/python chay/pvbt-10-5-lab/03-solution-ladder-math.py</code> (measured on authoring machine macOS arm64, Python 3.14.6, NumPy 2.5.2, single run—your machine will differ):</p>
<div class="out">=== FIXED CAREER LADDER MATH SUITE (SOLVED) — Chapter 10 (10.1-10.4) ===
(100% synthetic teaching models on authoring machine macOS arm64, Python 3.14.6, NumPy 2.5.2)

--- Fix 1 (10.1): Brag Doc Hard NDA Gate &amp; 36-Week Dual-Track ---
Brag Doc Hand Check: clean_strong=8.95/10 | nda_leaked=0.0/10 (hard-zeroed)
36w Cram (24h/wk): effective=231.6h | brag_entries=5/36
36w Steady (6.5h/wk): effective=234.0h | brag_entries=36/36

--- Fix 2 (10.2): Weakest-Link Veto &amp; 36-Month Depth ---
Profile Weak-EN [8.5,8.2,8.0,4.0,7.5]: weighted=7.5 min=4.0 -&gt; 2A=BLOCKED_WEAKEST_LINK | 2B=BLOCKED_WEAKEST_LINK
Profile Balanced [7.8,7.8,7.5,7.2,7.6]: weighted=7.62 min=7.2 -&gt; 2A=READY | 2B=READY
36m 6x6m Job-Hopping: depth=24.3 | own=18m | cycles=0 | switches=5
36m Flat Stay (0.85x): depth=28.94 | own=33m | cycles=5 | switches=0
36m Deliberate Ladder (12+12+12): depth=40.7 | own=27m | cycles=3 | switches=2

--- Fix 3 (10.3): Multi-Wave Re-apply Probability (10,000 Runs, seed=42) ---
No Postmortem [0.18, 0.18, 0.18]: exact=44.86% | sim=44.83% | avg_waves=2.49
With Postmortem [0.18, 0.30, 0.45]: exact=68.43% | sim=68.35% | avg_waves=2.39
ASCII Comparison (Simulated Pass Probability %):
  No Postmortem (flat 0.18x3)    | #############............... | 44.83
  With Postmortem (0.18-&gt;0.45)   | ###################......... | 68.35

--- Fix 4 (10.4): 12-Month Public Signal Index (decay=0.92) ---
Hand 3m [3,3,3]: decayed=8.3 | active=3/3 | index=8.3
1-Month Burst (42 pts in M12): raw=42.0 | active=1/12 | index=3.5
12-Month Steady (3 pts/mo): raw=36.0 | active=12/12 | index=23.71
ASCII Comparison (12-Month Public Signal Index):
  1-Month Green-Square Burst     | ###......................... | 3.50
  12-Month Steady PR + Posts     | ######################...... | 23.71

OK 10/10 assertions passed in 15.93 ms (single run).</div>

<p><em>Optional plotting on your own machine (not executed in this lesson—the authoring machine does not install <code>pandas</code> or <code>matplotlib</code>; on your machine run <code>uv add pandas matplotlib</code> or <code>pip install pandas matplotlib</code> to render charts matching the ASCII bars above):</em></p>
<pre><code class="language-python"># Optional local visualization (run on your own machine after installing pandas &amp; matplotlib)
import pandas as pd
import matplotlib.pyplot as plt

df = pd.DataFrame({
    "Strategy": ["6x6m Job-Hop", "36m Flat Stay", "12+12+12 Ladder"],
    "DepthScore": [24.30, 28.94, 40.70],
})
ax = df.plot(kind="bar", x="Strategy", y="DepthScore", legend=False, title="36-Month Engineering Depth (Synthetic)")
ax.set_ylabel("Compounded Depth Score")
plt.tight_layout()
plt.savefig("ladder_depth_36m.png", dpi=150)</code></pre>

<h4>Part 2 — Fixed Node.js 4-Pillar Compliance Auditor (<code>04-solution-ladder-auditor.mjs</code>)</h4>
<pre><code class="language-javascript">// chay/pvbt-10-5-lab/04-solution-ladder-auditor.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const NDA_SECRET_RE =
  /&#92;b(10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|192&#92;.168&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|[a-z0-9-]+&#92;.(internal|corp|local)|ghp_[a-z0-9]{10,}|sk-(?:live|proj)-[a-z0-9_-]+|client&#92;s+[A-Z][a-zA-Z]+Corp)&#92;b/gi;
const WEAK_VERB_RE = /&#92;b(helped|assisted|worked on|participated in|was responsible for)&#92;b/i;
const METRIC_RE =
  /&#92;b&#92;d+(?:&#92;.&#92;d+)?(?:&#92;s*%|&#92;s*(?:ms|s|min|minutes|hours|days|commits|files|x|endpoints|services|tests)&#92;b)/i;
const FORUM_COOLDOWN_RE = /&#92;b(forum|reddit|blind|rumor|heard)&#92;b.*&#92;b(cooldown|months|year)&#92;b/i;

export function auditBragDoc(bullet) {
  const flags = [];
  const ndaHits = bullet.match(NDA_SECRET_RE) || [];
  if (ndaHits.length &gt; 0) flags.push(&#96;NDA_OR_SECRET_LEAK(&#36;{ndaHits.length})&#96;);
  if (WEAK_VERB_RE.test(bullet)) flags.push('WEAK_PASSIVE_VERB');
  if (!METRIC_RE.test(bullet)) flags.push('MISSING_VERIFIABLE_METRIC');
  const status = ndaHits.length &gt; 0 ? 'BLOCK_NDA_LEAK' : flags.length &gt; 0 ? 'NEEDS_METRICS' : 'CLEAN_CV_READY';
  return { status, flags };
}

export function auditMoveTiming(ctx) {
  const flags = [];
  if (ctx.monthsInRole &lt; 10) flags.push('TOO_EARLY_IN_ROLE(&lt;10m)');
  if (ctx.avgPriorTenureMonths &lt; 10) flags.push('JOB_HOP_SIGNAL(&lt;10m_avg)');
  if (ctx.monthsToMajorLaunch !== null &amp;&amp; ctx.monthsToMajorLaunch &lt;= 2) flags.push(&#96;WAIT_FOR_LAUNCH(&#36;{ctx.monthsToMajorLaunch}m)&#96;);
  if (!ctx.targetHasCodeReviewAndOnCall) flags.push('TARGET_LOOKS_LIKE_FEATURE_FACTORY');
  if (!ctx.ndaCleanStoriesReady) flags.push('MISSING_NDA_CLEAN_STORIES');
  let status = 'READY_FOR_STEP2';
  if (!ctx.targetHasCodeReviewAndOnCall) status = 'AVOID_FEATURE_FACTORY';
  else if (ctx.monthsToMajorLaunch !== null &amp;&amp; ctx.monthsToMajorLaunch &lt;= 2) status = 'WAIT_MILESTONE';
  else if (flags.length &gt; 0) status = 'STAY_BUILD_PROOF';
  return { status, flags };
}

export function auditReferralAndCooldown(packet) {
  const flags = [];
  if (packet.alreadySubmittedOnPortal) flags.push('PORTAL_ORDER_BREACH(applied_before_referral)');
  if (!Array.isArray(packet.jobIds) || packet.jobIds.length === 0 || packet.jobIds.length &gt; 2) {
    flags.push(&#96;JOB_ID_COUNT_INVALID(&#36;{packet.jobIds?.length ?? 0})&#96;);
  }
  const blurbWords = (packet.thirdPersonBlurb || '').trim().split(/&#92;s+/).filter(Boolean).length;
  if (blurbWords &lt; 30 || blurbWords &gt; 85) flags.push(&#96;BLURB_LENGTH_OUT_OF_RANGE(&#36;{blurbWords}w)&#96;);
  if (!packet.hasEasyOptOut) flags.push('MISSING_EASY_OPT_OUT');
  if (FORUM_COOLDOWN_RE.test(packet.message || '') || packet.cooldownConfirmedDays === null) {
    flags.push('CONFIRM_COOLDOWN_WITH_RECRUITER_OR_OFFICIAL_PORTAL');
  }
  return { status: flags.length === 0 ? 'READY_FOR_WAVE' : 'BLOCK_REFERRAL_OR_COOLDOWN', blurbWords, flags };
}

export function auditPublicEvidence(item) {
  const securityFlags = [];
  const depthGaps = [];
  const leaks = (item.body || '').match(NDA_SECRET_RE) || [];
  if (leaks.length &gt; 0) securityFlags.push(&#96;SECRET_OR_NDA_LEAK(&#36;{leaks.length})&#96;);
  if (item.claimsUserNumbers &amp;&amp; !item.verifiedUsersClaim) securityFlags.push('FABRICATED_OR_UNVERIFIED_USERS');
  if (item.ranUntrustedRepoOnMainLaptop) securityFlags.push('UNISOLATED_UNTRUSTED_REPO_RISK');
  if (!item.hasSymptomAndTimeline) depthGaps.push('MISSING_SYMPTOM_TIMELINE');
  if (!item.hasRootCause) depthGaps.push('MISSING_ROOT_CAUSE');
  if (!item.hasFixAndGuardrail) depthGaps.push('MISSING_FIX_GUARDRAIL');
  if (!item.hasLessonLearned) depthGaps.push('MISSING_LESSON');
  const status = securityFlags.length &gt; 0 ? 'BLOCK_SAFETY_OR_FAKE_PROOF' : depthGaps.length &gt; 0 ? 'NEEDS_TECHNICAL_DEPTH' : 'PUBLISH_READY';
  return { status, securityFlags, depthGaps };
}</code></pre>
<p>Real output of <code>node chay/pvbt-10-5-lab/04-solution-ladder-auditor.mjs</code> (measured on authoring machine macOS arm64, Node.js v26.8.1, single run):</p>
<div class="out">=== FIXED LADDER &amp; PUBLIC EVIDENCE AUDITOR (SOLVED) — Chapter 10 (10.1-10.4) ===
Fix A (Brag/NDA): Bad=BLOCK_NDA_LEAK (3 flags) | Good=CLEAN_CV_READY (0 flags)
Fix B (Move/Product): Bad=AVOID_FEATURE_FACTORY (5 flags) | Good=READY_FOR_STEP2 (0 flags)
Fix C (Referral/Cooldown): Bad=BLOCK_REFERRAL_OR_COOLDOWN (5 flags) | Good=READY_FOR_WAVE (40w, 0 flags)
Fix D (Public/Safety): Bad=BLOCK_SAFETY_OR_FAKE_PROOF (sec=3, depth=4) | Good=PUBLISH_READY (sec=0, depth=0)
Stress test: 5,000 NDA audits (blocked=5000/5000) in 3.64 ms (single run).
OK 10/10 assertions passed.</div>

<h4>Part 3 — Ready-to-Use Chapter 10 Templates (Brag Doc, 48h Postmortem, English Referral &amp; 5-Min Talk)</h4>
<pre><code class="language-text">=== TEMPLATE 1: NDA-CLEAN FRIDAY BRAG DOC (10.1) ===
Date: YYYY-MM-DD | Domain: CI/CD &amp; Reliability (no client names, IPs, internal domains, or keys)
- Action: Replaced ad-hoc deploy trigger with a single SHA-pinned deploy script and 404 smoke test.
- Verified Metric: Eliminated 19-commit drift and caught missing-route builds before traffic cutover.
- Ownership &amp; Link to Interview Story: Maps to Ownership &amp; Insist on the Highest Standards.

=== TEMPLATE 2: 48-HOUR BLAMELESS INTERVIEW POSTMORTEM (10.3) ===
Company / Role / Stage Stopped: [Company] / [Role] / [e.g., Onsite System Design]
Official Re-apply Date Confirmed by Recruiter (written): [YYYY-MM-DD — NEVER guessed from forums]
1. Observable Gap (facts, zero self-blame): Missed write-contention bottleneck at min 28; English paused when probing trade-offs.
2. Root Cause: Practiced reading architectures passively instead of speaking timed 45-min trade-offs aloud.
3. Measurable 90-Day Gap-Fix Sprint:
   - Complete 6 timed 45-min English design mocks with a scoring rubric; record &amp; review all 6.
   - Solve 24 spaced problems on Code Lab (re-solve missed edge cases at Day 3 and Day 10).
4. Gate Before Re-applying: Score &gt;= 4/5 on two consecutive mocks before requesting Wave 2 referral.

=== TEMPLATE 3: WARM ENGLISH REFERRAL REQUEST (10.3 — BEFORE APPLYING ON PORTAL) ===
Subject: Quick referral check — [Role Title] ([Job ID])
Hi [Name],
Hope your week is going well! I noticed [Company] is hiring for [Role Title] ([Job ID] - [official link]). I have NOT submitted on the portal yet so I wanted to check first whether you would feel comfortable referring me—totally fine if you are busy or prefer not to.
Short blurb you can paste if helpful:
"Minh is a DevOps and Node.js engineer who built and operates notes.example on Docker, nginx, and PostgreSQL, eliminated a 7-minute Alpine/glibc 502 outage with pre-push boot checks and 404 smoke tests, and runs a multi-provider LLM gateway with daily spend caps."
Thank you either way, and I will keep you posted on the outcome!

=== TEMPLATE 4: 5-MINUTE INTROVERT-FRIENDLY LIGHTNING TALK OUTLINE (10.4) ===
Slide 1 (0:45): Real symptom — "Build green, push green, swap green... yet API returned 502 for ~7 minutes."
Slide 2 (1:00): Architecture in 3 boxes — Cloudflare -&gt; nginx -&gt; Docker Compose on 6 GB VPS.
Slide 3 (1:15): Root cause — Alpine/musl Dockerfile paired with glibc Prisma engine.
Slide 4 (1:15): Guardrail added — pre-push boot check + 404 smoke test + SHA pinning.
Slide 5 (0:45): Takeaway — "Green CI only proves it compiled; production safety starts at runtime verification."</code></pre>

<h3>🚀 Extra challenges</h3>
<ul>
  <li><strong>Challenge 1 (Multi-company Wave Calendar):</strong> Extend <code>04-solution-ladder-auditor.mjs</code> to track a 4-company JSON pipeline (2 Step-2B regional companies + 2 Step-3 Big Tech companies) and automatically block any company whose written recruiter cooldown date is still in the future.</li>
  <li><strong>Challenge 2 (Personalized 36-Month Sensitivity Test):</strong> Add a parameter sweep in <code>03-solution-ladder-math.py</code> testing Track B hours from <code>3h/wk</code> to <code>16h/wk</code> and print an ASCII curve showing the exact point where burnout flips cumulative 36-week output downward.</li>
  <li><strong>Challenge 3 (Publish Your First NDA-Clean Post):</strong> Draft an 800-word English or bilingual postmortem about one real bug you fixed in your own project<code></code>, run <code>04-solution-ladder-auditor.mjs</code> on it until <code>PUBLISH_READY</code>, and commit it to your Milestone 10 folder.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>.venv/bin/python chay/pvbt-10-5-lab/01-starter-ladder-math.py</code> and <code>node chay/pvbt-10-5-lab/02-starter-ladder-auditor.mjs</code> on your machine to observe all 8 Chapter 10 blind spots firsthand.</li>
    <li>Run <code>.venv/bin/python chay/pvbt-10-5-lab/03-solution-ladder-math.py</code> and <code>node chay/pvbt-10-5-lab/04-solution-ladder-auditor.mjs</code> and verify both print <code>OK 10/10 assertions passed</code>.</li>
    <li>Edit a copy of <code>03-solution-ladder-math.py</code> with your own honest 5-axis Step-2 scores (<code>[Coding, ProductOwnership, Design/Ops, English, Behavioral]</code>) to see which single weakest axis currently blocks your next rung—and schedule timed practice on <code>/codelab</code> plus your weakest skill.</li>
    <li>Create <code>milestone10-pack.json</code> by copying the 22-key JSON starter template from the Milestone 10 section above (or copying <code>validSample</code> from <code>chay/pvbt-10-5-lab/05-milestone10-validator.mjs</code>), then replace every sample field with your own registered Track (A–E), ≥3 official career portal URLs, ≥3 NDA-clean Brag Doc entries, honest 5-axis scores, a 30–85 word referral blurb, and ≥2 real incident post outlines.</li>
    <li>Run <code>node chay/pvbt-10-5-lab/05-milestone10-validator.mjs milestone10-pack.json</code> against your own JSON file (run without arguments first if you want to inspect the built-in <code>BROKEN SAMPLE</code> vs <code>VALID SAMPLE</code> self-test), fix any failing gates until the command exits <code>0</code>, and save the passing output into your Milestone 10 repository folder.</li>
  </ol>
  <p><strong>Done when:</strong> Both solution scripts print <code>OK 10/10 assertions passed</code>, running <code>node chay/pvbt-10-5-lab/05-milestone10-validator.mjs milestone10-pack.json</code> prints <code>PASS: 7/7 checks passed</code> (exit code <code>0</code>) with zero NDA leaks or fake user counts, and you can explain in 60 seconds of spoken English which single weakest axis you are closing over the next 90 days.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dual-Track Schedule</span><span class="v">Running a 40h/week day job (Track A) alongside sustainable 4–10h/week interview and portfolio growth (Track B) without burnout.</span></div>
  <div class="kv"><span class="k">NDA-Clean Brag Doc</span><span class="v">A weekly quantified achievement log scrubbed of client names, private IPs, internal domains, proprietary code, and secrets.</span></div>
  <div class="kv"><span class="k">Weakest-Link Veto</span><span class="v">The rule that one critical below-floor axis (such as English or design depth) blocks an interview loop regardless of high average scores.</span></div>
  <div class="kv"><span class="k">Feature Factory</span><span class="v">A team that ships rapid UI/ticket output with little code review, architectural ownership, SLO monitoring, or postmortem learning.</span></div>
  <div class="kv"><span class="k">Portal-Order Rule</span><span class="v">Requesting a warm referral before submitting your own application on the company portal so the referral remains eligible.</span></div>
  <div class="kv"><span class="k">Blameless Postmortem</span><span class="v">A structured, fact-based review after an incident or rejected interview focused on fixing the process and skill gap rather than blaming people.</span></div>
  <div class="kv"><span class="k">Public Signal Index</span><span class="v">A recency-weighted, consistency-multiplied measure showing why 12 steady months of real PRs and write-ups beat a 1-month burst.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Climbing from an outsourcing firm to regional product firms and Big Tech is a deliberate multi-year ladder, not a single burnout sprint: sustainable <code>6.5h/wk</code> Track B practice produces more effective hours and <code>36/36</code> NDA-clean Brag Doc entries than crashing after 5 weeks of <code>24h/wk</code> cramming.</li>
  <li>Step 2 readiness is governed by your weakest link—not your average—and a deliberate 36-month ladder (<code>depth=40.70</code>, <code>3</code> full cycles) compounds far deeper ownership than 6-month job-hopping (<code>24.30</code>, <code>0</code> cycles) or drifting into a feature factory.</li>
  <li>At Step 3, request warm referrals <em>before</em> applying to 1–2 specific Job IDs, verify re-application cooldowns only via official portals or written recruiter emails, and run a 48-hour blameless postmortem after any rejection to raise next-wave pass odds from <code>44.86%</code> to <code>68.43%</code> in our synthetic model.</li>
  <li>Twelve steady months of small open-source PRs and NDA-clean incident write-ups from sample systems (<code>notes.example</code>, <code>TaskHub</code>, <code>LabFlow</code>) outperform a 1-month green-square burst by more than <code>6×</code>—without ever faking user counts or leaking credentials.</li>
  <li>Protect your career with hard security boundaries: zero client code on personal GitHub or Shadow AI, strict dev/prod sandboxes, and VM isolation for unfamiliar open-source or take-home repositories.</li>
  <li>Completing Milestone 10 (<code>PASS: 7/7 checks passed</code>) bridges your long-term strategy directly into Chapter 11's full scored interview simulations.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How We Hire</span><span class="lc-sub">Official overview of Amazon's hiring stages, application process, and Leadership Principles evaluation.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Official guide to Google's structured interviews, hiring committee review, and team matching.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Tips</span><span class="lc-sub">Official guidance on growth mindset, technical preparation, and interviewing at Microsoft.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.vn/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers — Vietnam</span><span class="lc-sub">Official Shopee Vietnam portal for regional product engineering, backend, DevOps, and AI roles.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers — Singapore</span><span class="lc-sub">Official Shopee Singapore portal for regional hub roles and cross-border progression.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grab Careers — Official Portal</span><span class="lc-sub">Official Grab careers site covering engineering teams across Vietnam, Singapore, and Southeast Asia.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture</span><span class="lc-sub">Official reference on blameless postmortems—the foundation for both incident write-ups and post-rejection learning.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Postmortem — Jan 31, 2017 Database Outage</span><span class="lc-sub">Real gold-standard example of publishing a transparent, blameless incident report that builds engineering trust.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">PyPI Security Blog — Ultralytics Attack Analysis (Dec 2024)</span><span class="lc-sub">Official supply-chain incident report explaining why untrusted open-source repos must run inside an isolated VM.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">GitHub — System Design Primer</span><span class="lc-sub">Reference open-source repository showing clean README structure, contribution hygiene, and system design depth.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.5 · Lab &amp; Mốc dự án 10</span>
<h2>Kiểm toán Bậc thang Sự nghiệp 36 tháng qua Kỷ luật NDA Bậc 1, Thời điểm Chuyển việc Bậc 2, Giới thiệu Nội bộ Bậc 3 &amp; Hồ sơ Công khai — và chốt Mốc dự án 10</h2>
<p class="lead">Leo từ kỳ thực tập công ty outsourcing lên công ty sản phẩm khu vực (Shopee, Grab) rồi big tech toàn cầu hay thất bại nhất không phải vì thiếu tham vọng, mà khi cả bốn cái bẫy của Chương 10 va vào nhau cùng lúc: cày <code>24 giờ/tuần</code> tới kiệt sức trong khi làm lộ thông tin khách hàng vào Sổ Thành Tích (Brag Doc), nhảy việc mỗi 6 tháng với tiếng Anh yếu (<code>4,0/10</code>) rồi chui vào "xưởng tính năng" (feature factory), tự nộp lạnh trên cổng trước khi xin giới thiệu nội bộ (referral) trong khi tin tin đồn thời gian chờ (cooldown) trên diễn đàn, và cày 1 tháng ô xanh GitHub (green-square burst) thay vì 12 tháng đều đặn đóng góp mã nguồn mở nhỏ cùng bài phân tích sự cố sạch NDA. Trong bài lab này, bạn sẽ chạy, lật tẩy và sửa trọn hai bộ kiểm toán Chương 10 đang lỗi — Python/NumPy và Node.js — trên một tình huống bậc thang 36 tháng hoàn toàn mới, rồi chốt <strong>Mốc dự án 10</strong> qua bộ kiểm tự động 7 chốt.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-1-mo-hinh-hop-dong">Làm việc nhóm Phần mềm 9.1 (Mô hình hợp đồng ODC/T&amp;M)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">10.1 (Ranh giới NDA)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">5.4 (Báo cáo sau sự cố)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-1-cv">IT Interview Prep 1.1 (CV kỹ thuật một trang)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">1.3 (GitHub &amp; Portfolio)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-4-linkedin">1.4 (LinkedIn sinh viên)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-9-2-sau-phong-van">9.2 (Sau phỏng vấn)</a>, <a href="/courses/git/learn?lessonSlug=git-15-4-dong-gop-ma-nguon-mo">Git 15.4 (Đóng góp mã nguồn mở lần đầu)</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt">Tiếng Anh kỹ thuật đi làm 8.5 (Phỏng vấn OJT)</a> và <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Nâng cấp bản thân 3.4 (Tự tin từ bằng chứng)</a>: bạn đã nắm nền tảng hợp đồng outsourcing, CV căn bản, thao tác fork/PR và phỏng vấn OJT. Bài lab này không giảng lại những nền tảng đó; nó gom cả bốn bài dạy của Chương 10 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">10.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">10.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">10.3</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">10.4</a>) vào một quy trình kiểm toán bậc thang nhiều năm khép kín.</p></div>

<div class="callout warn"><p><strong>Kỷ luật nguồn chính thức &amp; mô hình giảng dạy tổng hợp:</strong> Mọi trọng số, điểm sàn sẵn sàng, ngưỡng kiệt sức, hệ số môi trường, xác suất đỗ và điểm tháng trong bài lab này đều là <strong>MÔ HÌNH GIẢNG DẠY TỔNG HỢP 100%</strong> được dựng để bạn tự kiểm chứng quyết định sự nghiệp bằng con số — không phải thang điểm hay tỉ lệ đỗ chính thức của công ty outsourcing, Shopee, Grab, Amazon, Google, Microsoft, Apple, NVIDIA hay Meta. Quy định thời gian chờ nộp lại (cooldown), lịch tuyển dụng và ngạch vị trí thay đổi theo từng hãng, khu vực và chặng dừng; hãy luôn kiểm trực tiếp trên cổng tuyển dụng chính thức (<code>amazon.jobs</code>, <code>google.com/about/careers</code>, <code>careers.microsoft.com</code>, <code>careers.shopee.vn</code>, <code>careers.shopee.sg</code>, <code>grab.careers</code>) và hỏi xác nhận bằng văn bản từ recruiter (nhân sự tuyển dụng).</p></div>

<p class="note-ct">Mọi công thức định lượng trong bài lab này (điểm Sổ Thành Tích có chốt NDA, phủ quyết mắt xích yếu nhất, chiều sâu 36 tháng trừ chi phí làm quen, xác suất nhiều đợt <code>1 − Π(1 − p<sub>i</sub>)</code> và chỉ số hồ sơ công khai suy hao theo độ mới) đều được giải thích từ trực giác trước, tính tay trên ví dụ nhỏ rồi kiểm lại bằng NumPy — không cần nền toán đại học trước. Phần xác suất thống kê bài bản và vận hành sự cố chuyên sâu bạn sẽ học kỹ hơn ở các khoá sắp tới như <a href="/courses/statistics-data-science">Statistics &amp; Data Science</a>, <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> và <a href="/courses/inside-cuongthai">Inside cuongthai.com</a>.</p>

<h3>1. Bối cảnh &amp; đề bài thực chiến: vì sao một kế hoạch 36 tháng "toàn màu xanh" lại sụp đổ khi bốn điểm mù chồng lên nhau</h3>
<p>Hãy hình dung việc leo bậc thang sự nghiệp 2–5 năm giống như leo một ngọn núi cao theo từng trạm nghỉ (base camp) thay vì mang dép lê chạy thẳng từ chân núi lên đỉnh. Trạm 1 (Bậc 1: thực tập &amp; việc đầu tiên ở công ty outsourcing) giúp bạn quen áp lực giao hàng và kỷ luật; Trạm 2 (Bậc 2: công ty sản phẩm Việt Nam → Shopee/Grab quy mô khu vực) chứng minh bạn đủ sức ôm hệ thống thật qua mưa bão; Chặng lên đỉnh (Bậc 3: big tech toàn cầu) đòi hỏi chọn đúng cửa sổ thời tiết, có sợi dây bảo hiểm đáng tin (lời giới thiệu nội bộ ấm — warm referral) và cuốn nhật ký leo núi trung thực (hồ sơ công khai).</p>
<p>Để giữ dữ liệu mới tinh và không lặp lại đúng các bộ số đã dùng ở Bài 10.1–10.4, hãy gặp <strong>Minh</strong> — một kỹ sư trẻ DevOps/Backend vừa xong tháng thứ 10 ở công việc outsourcing đầu tiên (một hồ sơ mẫu khác với Minh ở các bài trước). Minh viết hai script Python/NumPy và Node.js để kiểm toán kế hoạch 36 tháng từ Bậc 1 lên Bậc 3. Cả hai tệp khởi đầu đều in kết quả xanh rờn rất nịnh mắt (<code>864.0h</code>, <code>ready_2b=True</code>, <code>3 waves=90.0%</code>, <code>1-month burst=42.0</code>, <code>SAFE_BRAG_DOC</code>, <code>MOVE_NOW</code>, <code>READY_TO_SEND</code>, <code>PUBLISH_NOW</code>) — nhưng đang âm thầm che giấu <strong>8 điểm mù chí tử của Chương 10</strong>:</p>
<ul>
  <li><strong>Ảo ảnh Bậc 1 (10.1):</strong> Minh lên lịch cày <code>24 giờ/tuần</code> ngoài 40 giờ đi làm với giả định không bao giờ kiệt sức suốt 36 tuần, đồng thời tính trung bình Sổ Thành Tích mà quên ép về 0 điểm các dòng làm lộ tên khách hàng <code>Client FinBankCorp</code>, IP riêng <code>10.22.4.18</code>, tên miền nội bộ <code>staging.finbank.internal</code> và token giả lập <code>ghp_demo998877665544</code>.</li>
  <li><strong>Ảo ảnh Bậc 2 (10.2):</strong> Điểm trung bình có trọng số của Minh đạt <code>7,50/10</code> nên script đánh dấu Shopee/Grab <code>ready_2b=True</code> dù trục Tiếng Anh mới <code>4,0/10</code> (mắt xích yếu nhất làm trượt ngay vòng đầu). Tệ hơn, script còn cộng thưởng cho việc nhảy việc 5 lần trong 36 tháng (mỗi chỗ 6 tháng) và duyệt nghỉ trước cột mốc phát hành lớn 1 tháng để vào một đội không có code review hay trực on-call (xưởng tính năng — feature factory).</li>
  <li><strong>Ảo ảnh Bậc 3 (10.3):</strong> Minh cộng thẳng xác suất các đợt (<code>0,25 + 0,30 + 0,35 = 90,0%</code> — sang đợt 4 vọt lên <code>130,0%</code> vô lý!), tự nộp lạnh trên cổng cho 5 mã Job ID rời rạc <em>trước</em> khi nhắn xin referral, và tự đoán thời gian chờ nộp lại "6 tháng" từ bài đăng vô danh trên diễn đàn thay vì hỏi xác nhận từ recruiter.</li>
  <li><strong>Ảo ảnh Hồ sơ Công khai (10.4):</strong> Minh tưởng dồn 42 điểm thô vào Tháng 12 (cày ô xanh — green-square burst) ăn đứt 12 tháng đều đặn 3 điểm/tháng, duyệt một bài postmortem công khai bị rò IP/khoá bí mật và thổi phồng chưa kiểm chứng <code>25,000 active users</code>, đồng thời chạy thẳng mã nguồn mở lạ trên máy cá nhân đang chứa khoá thật.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trụ cột 10.1</span><span class="lz-t">Bậc 1 · Trạm outsourcing</span><span class="lz-d">Biến kỷ luật giao hàng cho khách nước ngoài thành Sổ Thành Tích thứ Sáu sạch NDA, luyện tiếng Anh/Nhật ngay trong giờ làm và giữ Đường ray B bền vững (4–10h/tuần).</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 10.2</span><span class="lz-t">Bậc 2 · Sản phẩm &amp; Khu vực</span><span class="lz-d">Qua điểm sàn mắt xích yếu nhất ở đủ 5 trục, lọc ngược để né xưởng tính năng và tích luỹ chiều sâu sở hữu 36 tháng thay vì nhảy việc mỗi 6 tháng.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 10.3</span><span class="lz-t">Bậc 3 · Đợt Big Tech</span><span class="lz-d">Xin referral ấm trước khi nộp 1–2 Job ID cụ thể, chỉ kiểm cooldown qua cổng chính thức/recruiter và làm postmortem 48 giờ không đổ lỗi để nâng xác suất đợt sau.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 10.4</span><span class="lz-t">Hồ sơ Công khai</span><span class="lz-d">Tích luỹ PR mã nguồn mở nhỏ mà đều, viết bài sự cố thật sạch NDA, không bịa số người dùng và cô lập repo lạ trong máy ảo VM.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Nhịp bền vững &amp; Chốt cứng NDA (10.1)</span><span class="lz-v">Nhịp Đường ray B đều đặn thắng đứt cày dồn rồi sập; bất kỳ rò rỉ NDA hay bí mật nào đều ép điểm dòng thành tích về 0 ngay lập tức.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Phủ quyết Mắt xích Yếu &amp; Chiều sâu 36 tháng (10.2)</span><span class="lz-v">Một trục dưới sàn (như Tiếng Anh <code>4,0/10</code>) chặn cả vòng khu vực; mỗi lần nhảy việc non mất lại 3 tháng làm quen (onboarding ramp).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Thứ tự Cổng &amp; Lực nâng Postmortem (10.3)</span><span class="lz-v">Thứ tự xin referral trước khi nộp là bắt buộc; cooldown chính thức thắng tin đồn diễn đàn; xác suất nhiều đợt tính bằng <code>1 − Π(1 − p<sub>i</sub>)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Bằng chứng Công khai có Suy hao Độ mới (10.4)</span><span class="lz-v">12 tháng đều đặn đóng góp PR nhỏ và bài sự cố thật mạnh gấp hơn 6 lần kiểu cày ô xanh dồn vào tháng cuối.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Rào chắn Chuỗi cung ứng &amp; Trung thực (10.1–10.4)</span><span class="lz-v">Không đẩy mã khách hàng lên GitHub cá nhân/Shadow AI, không bịa số người dùng, tách hộp cát dev/prod và cô lập repo lạ trong VM.</span></div>
</div>

<h3>2. Yêu cầu bắt buộc (5 việc phải hoàn thành)</h3>
<ol>
  <li><strong>Việc 1 — Sửa bộ mô hình toán học Bậc thang 36 tháng (Python + NumPy):</strong> Vá trọn 4 điểm mù toán học từ <code>01-starter-ladder-math.py</code> sang <code>03-solution-ladder-math.py</code>:
    <ul>
      <li><em>Sửa 1 (10.1 — Chốt cứng NDA &amp; Đường ray đôi 36 tuần):</em> Ép <code>score = 0.0</code> mỗi khi <code>nda_clean &lt;= 0</code> (chứng minh dòng sạch mạnh đạt <code>8,95/10</code> vs dòng rò NDA bị <code>0,0/10</code>), và mô hình hoá cú sập kiệt sức sau Tuần 5 khi Đường ray B vượt ngưỡng <code>10,0h/tuần</code> — chứng minh đều đặn <code>6,5h/tuần</code> đạt <code>234,0h</code> và <code>36/36</code> bản ghi Brag Doc, thắng cày dồn <code>24h/tuần</code> tụt còn <code>231,6h</code> và chỉ <code>5/36</code> bản ghi.</li>
      <li><em>Sửa 2 (10.2 — Phủ quyết mắt xích yếu nhất &amp; Chiều sâu 36 tháng):</em> Áp sàn cứng (<code>min &gt;= 5,0</code> cho Bậc 2A, <code>min &gt;= 6,5</code> cho Bậc 2B) để hồ sơ Tiếng Anh yếu <code>[8.5, 8.2, 8.0, 4.0, 7.5]</code> bị <code>BLOCKED_WEAKEST_LINK</code> trong khi hồ sơ cân bằng <code>[7.8, 7.8, 7.5, 7.2, 7.6]</code> đạt <code>READY</code>; sau đó chứng minh bậc thang có tính toán <code>12+12+12</code> (<code>depth=40,70</code>, <code>3</code> chu kỳ trọn) thắng ở ì (<code>28,94</code>) và nhảy việc 6×6 tháng (<code>24,30</code>, <code>0</code> chu kỳ trọn).</li>
      <li><em>Sửa 3 (10.3 — Xác suất nhiều đợt nộp lại chính xác &amp; 10.000 lượt mô phỏng):</em> Thay phép cộng sai bằng <code>1 − Π(1 − p<sub>i</sub>)</code>, chứng minh 3 đợt nộp lại y hệt không làm postmortem (<code>[0.18, 0.18, 0.18]</code> → <code>44,86%</code> lý thuyết / <code>44,83%</code> mô phỏng) thua rõ rệt 3 đợt có postmortem lấp lỗ hổng (<code>[0.18, 0.30, 0.45]</code> → <code>68,43%</code> lý thuyết / <code>68,35%</code> mô phỏng), kèm biểu đồ thanh chữ ASCII.</li>
      <li><em>Sửa 4 (10.4 — Chỉ số Hồ sơ Công khai suy hao theo độ mới):</em> Nhân từng tháng với hệ số suy hao <code>0,92<sup>M−1−m</sup></code> và nhân hệ số đều đặn <code>active_months / M</code>, chứng minh 12 tháng đều đặn (<code>3 điểm/tháng</code> → chỉ số <code>23,71</code>) thắng đợt cày 1 tháng 42 điểm (chỉ số <code>3,50</code>) hơn <code>6 lần</code> — chốt kiểm <code>OK 10/10</code> assertion.</li>
    </ul>
  </li>
  <li><strong>Việc 2 — Sửa động cơ kiểm toán NDA, Thời điểm Chuyển việc, Referral &amp; An toàn Xuất bản (Node.js):</strong> Vá lỗi A–D từ <code>02-starter-ladder-auditor.mjs</code> sang <code>04-solution-ladder-auditor.mjs</code>:
    <ul>
      <li><em>Sửa A (10.1):</em> Chặn rò tên khách hàng, IP riêng, domain nội bộ và token giả lập (<code>BLOCK_NDA_LEAK</code>), duyệt dòng thành tích có số sạch NDA (<code>CLEAN_CV_READY</code>).</li>
      <li><em>Sửa B (10.2):</em> Bắt cờ thâm niên non, trung bình nhảy việc thấp, sát cột mốc phát hành 1 tháng và mục tiêu kiểu xưởng tính năng (<code>AVOID_FEATURE_FACTORY</code>), duyệt bước chuyển chín muồi (<code>READY_FOR_STEP2</code>).</li>
      <li><em>Sửa C (10.3):</em> Chặn sai thứ tự cổng (nộp trước khi xin referral), spam &gt;2 Job ID, thiếu đoạn chuyển tiếp 30–85 từ, thiếu lối từ chối thoải mái và tự đoán cooldown từ diễn đàn (<code>CONFIRM_COOLDOWN_WITH_RECRUITER_OR_OFFICIAL_PORTAL</code>), duyệt gói chuẩn (<code>READY_FOR_WAVE</code>).</li>
      <li><em>Sửa D (10.4):</em> Chặn rò bí mật, bịa số người dùng chưa kiểm chứng và chạy repo lạ trên máy chính (<code>BLOCK_SAFETY_OR_FAKE_PROOF</code>), duyệt bài postmortem sự cố thật đủ 4 phần (<code>PUBLISH_READY</code>) — qua bài kiểm tải 5.000 lượt và <code>OK 10/10</code> assertion.</li>
    </ul>
  </li>
  <li><strong>Việc 3 — Tuỳ biến bộ mẫu 1 trang cho Chương 10:</strong> Cá nhân hoá 4 mẫu dùng ngay ở Phần 3 (Sổ Thành Tích thứ Sáu sạch NDA, Postmortem phỏng vấn 48 giờ không đổ lỗi, Email xin referral tiếng Anh trước khi nộp cổng, và Dàn ý bài nói nhanh 5 phút) bằng đúng dự án thật của bạn.</li>
  <li><strong>Việc 4 — Chuẩn bị phương án "Nếu… thì sao?" &amp; Phòng thủ trước rủi ro:</strong> Luyện cách xử lý bình tĩnh khi bị xếp vào đội bảo trì mã cũ, khi trượt vòng onsite khu vực/big tech lần đầu, hoặc khi gặp PR/repo nguồn mở đáng ngờ.</li>
  <li><strong>Việc 5 — Đóng gói &amp; Kiểm chứng Mốc dự án 10:</strong> Tạo tệp <code>milestone10-pack.json</code> cá nhân (đủ 22 khoá bắt buộc theo đúng Track A–E đã đăng ký) và chạy <code>node chay/pvbt-10-5-lab/05-milestone10-validator.mjs milestone10-pack.json</code> tới khi in ra <code>PASS: 7/7 checks passed</code>.</li>
</ol>

<h3>3. Mã khởi đầu — chạy cả hai tệp lỗi trước để thấy tận mắt từng ảo ảnh</h3>
<p>Trước khi sửa dù chỉ một dòng, hãy chạy cả hai script khởi đầu trên máy bạn. Chú ý cách mọi công thức ngây thơ đều bật đèn xanh — hứa hẹn <code>864,0 giờ</code> cày không mệt mỏi, duyệt <code>English=4,0/10</code> vào Shopee/Grab, cộng xác suất 4 đợt lên tới <code>130,0%</code> và duyệt luôn bài blog làm lộ IP riêng cùng khoá bí mật giả lập.</p>
<pre><code class="language-python"># chay/pvbt-10-5-lab/01-starter-ladder-math.py (CỐ Ý CÓ LỖI)
def buggy_step1_score(weekly_hours, weeks, nda_clean_flags, raw_scores):
    # LỖI 1 (10.1): Giả định cày tuyến tính (24h/tuần) không bao giờ kiệt sức,
    # và lấy trung bình Sổ Thành Tích mà quên ép về 0 các dòng rò rỉ NDA!
    total_hours = weekly_hours * weeks
    avg_brag = sum(raw_scores) / len(raw_scores)
    return round(total_hours, 1), round(avg_brag, 2)

def buggy_step2_readiness(axes, weights, switches_in_36m):
    # LỖI 2 (10.2): Chỉ lấy trung bình có trọng số (bỏ qua sàn mắt xích yếu như EN=4.0)
    # và cộng thưởng nhảy việc mà quên trừ chi phí làm quen (onboarding ramp)!
    weighted = sum(a * w for a, w in zip(axes, weights))
    ready_2b = weighted &gt;= 7.2
    depth_score = 36.0 * 1.2 + switches_in_36m * 5.0
    return round(weighted, 2), ready_2b, round(depth_score, 2)

def buggy_reapply_probability(probs):
    # LỖI 3 (10.3): Cộng thẳng xác suất thay vì công thức 1 - prod(1 - p_i)!
    return round(sum(probs) * 100.0, 2)

def buggy_public_profile_index(monthly_points):
    # LỖI 4 (10.4): Cộng thô điểm các tháng — để đợt cày ô xanh 1 tháng cuối
    # thắng cả 12 tháng đều đặn đóng góp PR nhỏ và viết bài sự cố!
    return round(sum(monthly_points), 2)</code></pre>
<p>Chạy <code>.venv/bin/python chay/pvbt-10-5-lab/01-starter-ladder-math.py</code> (output đo thật trên máy soạn macOS arm64, Python 3.14.6, NumPy 2.5.2):</p>
<div class="out">=== STARTER CAREER LADDER MATH SUITE (BUGGY) — Chapter 10 (10.1-10.4) ===
Bug 1 (Step 1 Cram &amp; NDA): 24h/wk x 36w = 864.0h | brag_avg=8.68/10 (WRONG: ignores burnout collapse &amp; 2 NDA leaks!)
Bug 2 (Step 2 Veto &amp; Hops): weighted=7.5/10 ready_2b=True | 5-hop_depth=68.2 (WRONG: approves EN=4.0/10 &amp; rewards job-hopping!)
Bug 3 (Re-apply Math): 3 waves=90.0% | 4 waves=130.0% (WRONG: linear sum exceeds 100% and ignores postmortem lift!)
Bug 4 (Public Signal): 1-month burst=42.0 &gt; 12-month steady=36.0 (WRONG: rewards green-square burst over 12-month consistency!)</div>

<p>Tiếp theo, xem và chạy tệp kiểm toán Node.js đang lỗi <code>02-starter-ladder-auditor.mjs</code> phơi bày Lỗi A–D:</p>
<pre><code class="language-javascript">// chay/pvbt-10-5-lab/02-starter-ladder-auditor.mjs (CỐ Ý CÓ LỖI)
// LỖI A (10.1): Duyệt mọi dòng Brag Doc dài &gt; 20 ký tự — bỏ lọt IP riêng, tên khách, token &amp; động từ yếu!
function buggyAuditBragDoc(bullet) {
  const hasText = bullet.trim().length &gt; 20;
  return { hasText, status: hasText ? 'SAFE_BRAG_DOC' : 'TOO_SHORT' };
}

// LỖI B (10.2): Duyệt chuyển việc ngay khi đủ 6 tháng — bỏ qua cờ nhảy việc, cột mốc sắp ra mắt &amp; xưởng tính năng!
function buggyAuditMoveTiming(ctx) {
  const ok = ctx.monthsInRole &gt;= 6;
  return { monthsInRole: ctx.monthsInRole, status: ok ? 'MOVE_NOW' : 'WAIT' };
}

// LỖI C (10.3): Duyệt referral hễ có chữ "referral" — bỏ lọt sai thứ tự cổng, spam 5 Job ID &amp; đoán cooldown diễn đàn!
// LỖI D (10.4): Duyệt bài công khai hễ có URL — bỏ lọt rò IP/khoá, bịa số người dùng &amp; chạy repo lạ trên máy chính!</code></pre>
<p>Chạy <code>node chay/pvbt-10-5-lab/02-starter-ladder-auditor.mjs</code> (output thật trên macOS arm64, Node.js v26.8.1):</p>
<div class="out">=== STARTER LADDER &amp; PUBLIC EVIDENCE AUDITOR (BUGGY) — Chapter 10 (10.1-10.4) ===
Bug A (Brag/NDA): hasText=true status=SAFE_BRAG_DOC (WRONG: leaked client name, private IP, internal domain &amp; token!)
Bug B (Move/Product): monthsInRole=7 status=MOVE_NOW (WRONG: ignores job-hop risk, 1-month launch &amp; feature-factory target!)
Bug C (Referral/Cooldown): mentionsReferral=true status=READY_TO_SEND (WRONG: applied before referral, spammed 5 IDs &amp; guessed forum cooldown!)
Bug D (Public/Safety): hasUrl=true status=PUBLISH_NOW (WRONG: leaked IP/key, fabricated user count &amp; ran untrusted repo on main laptop!)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ảo tưởng "chạy nước rút đốt giai đoạn".</strong> Nhiều sinh viên muốn bỏ qua bậc thang nhiều năm bằng cách cày 24 giờ/tuần trong một tháng cuối, rải lạnh 10+ mã Job ID vào big tech và đẩy hàng loạt commit rác tô xanh GitHub ngay trước mùa tuyển. Thực tế, kiệt sức sẽ đánh sập lịch học từ Tuần 6, một mắt xích yếu chưa vá (như tiếng Anh hoặc sở hữu production) sẽ chặn cả vòng phỏng vấn, còn việc tự nộp trên cổng trước khi xin referral có thể khiến người quen mất quyền giới thiệu bạn trên hệ thống chính thức.</p></div>

<h3>4. Gợi ý theo 3 bậc (tự làm trước; kẹt mới mở từng bậc)</h3>
<p>Hãy tự sửa cả hai tệp khởi đầu trước. Chỉ đọc từng bậc gợi ý một khi bạn thực sự vướng:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng nghĩ (câu hỏi cần đặt trước tiên)</div><div class="lz-nsub">Ở Python, hãy hỏi: (a) một dòng Sổ Thành Tích vi phạm NDA đáng giá 8/10 hay phải bằng 0/10 vì không thể đưa lên CV? (b) nếu vòng tuyển chấm 5 trục mà Tiếng Anh mới <code>4,0/10</code>, điểm coding cao có cứu nổi không? (c) vì sao xác suất đỗ ít nhất 1 trong 3 đợt bằng <code>1 trừ đi xác suất trượt CẢ 3 đợt</code>? (d) đóng góp cũ hay cày 1 tháng cuối nên bị giảm trọng số thế nào so với 12 tháng đều đặn? Ở Node.js, liệt kê đúng các cờ đỏ buộc phải chặn cứng rò NDA, xưởng tính năng, sai thứ tự cổng và bịa số người dùng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Công thức chính xác &amp; luật chốt kiểm</div><div class="lz-nsub"><strong>Brag Doc (10.1):</strong> <code>S = 0</code> nếu <code>N &lt;= 0</code>, ngược lại <code>0,25A + 0,30M + 0,25O + 0,20N</code>. <strong>Chiều sâu 36 tháng (10.2):</strong> mỗi chặng có <code>ramp = min(m, 3) × 0,35 × mult</code> và <code>own = max(0, m − 3) × 1,0 × mult</code>, cộng <code>cycles = own // 6</code>. <strong>Xác suất nhiều đợt (10.3):</strong> <code>P(&gt;=1) = 1 − Π(1 − p<sub>i</sub>)</code>. <strong>Chỉ số Hồ sơ Công khai (10.4):</strong> <code>Index = (Σ s<sub>m</sub> · 0,92<sup>M−1−m</sup>) × (active_months / M)</code> với <code>active_threshold = 2,0</code>. <strong>Chốt Node.js:</strong> quét IP riêng/domain nội bộ/token/tên khách, kiểm <code>monthsInRole &lt; 10</code>, <code>avgPriorTenureMonths &lt; 10</code>, <code>monthsToMajorLaunch &lt;= 2</code>, <code>!alreadySubmittedOnPortal</code>, <code>1 &lt;= jobIds.length &lt;= 2</code>, đoạn giới thiệu <code>30–85</code> từ và <code>cooldownConfirmedDays !== null</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Khung cài đặt chi tiết</div><div class="lz-nsub">Trong <code>03-solution-ladder-math.py</code>, dùng <code>np.random.default_rng(42)</code> mô phỏng 10.000 lượt cho 3 đợt giữ nguyên <code>[0.18, 0.18, 0.18]</code> so với có postmortem <code>[0.18, 0.30, 0.45]</code>, in hai biểu đồ thanh ASCII và chạy đủ 10 <code>assert</code>. Trong <code>04-solution-ladder-auditor.mjs</code>, dùng <code>NDA_SECRET_RE</code>, <code>WEAK_VERB_RE</code>, <code>METRIC_RE</code> và <code>FORUM_COOLDOWN_RE</code> trong 4 hàm audit xuất khẩu, rồi chạy vòng lặp stress test 5.000 lượt cùng 10 <code>assert.equal</code>.</div></div></div>
</div>

<h3>5. Rubric chấm điểm (tổng 10 điểm)</h3>
<p>Tự chấm bài chặt chẽ bằng output tái lập được và bảng kiểm chứng — tuyệt đối không chấm theo cảm tính:</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Bằng chứng cần có để đạt trọn điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Chốt NDA &amp; Đường ray đôi Bậc 1 (<code>03</code>)</strong></td><td>2,0</td><td>Brag Doc sạch đạt <code>8,95/10</code>, rò NDA bị <code>0,0/10</code>; đều đặn 36 tuần <code>6,5h/tuần</code> đạt <code>234,0h</code> &amp; <code>36/36</code> bản ghi, thắng cày <code>24h/tuần</code> (<code>231,6h</code>, <code>5/36</code> bản ghi).</td></tr>
    <tr><td><strong>2. Phủ quyết Bậc 2 &amp; Chiều sâu 36 tháng (<code>03</code>)</strong></td><td>2,0</td><td>Hồ sơ EN yếu (<code>4,0/10</code>) trả <code>BLOCKED_WEAKEST_LINK</code>; hồ sơ cân bằng trả <code>READY</code>; Bậc thang chủ đích (<code>40,70</code>, <code>3</code> chu kỳ) thắng ở ì (<code>28,94</code>) và nhảy việc 6×6m (<code>24,30</code>, <code>0</code> chu kỳ).</td></tr>
    <tr><td><strong>3. Xác suất Nộp lại &amp; Chỉ số Công khai (<code>03</code>)</strong></td><td>2,0</td><td>Đợt có postmortem đạt <code>68,43%</code> (sim <code>68,35%</code>) so với không sửa <code>44,86%</code> (sim <code>44,83%</code>); 12m đều đặn (<code>23,71</code>) thắng cày 1m (<code>3,50</code>) hơn 6×; có biểu đồ ASCII &amp; <code>OK 10/10</code>.</td></tr>
    <tr><td><strong>4. Bộ Kiểm toán 4 Trụ cột (<code>04</code>)</strong></td><td>2,0</td><td>Chặn sạch rò NDA, xưởng tính năng, sai thứ tự cổng/đoán cooldown diễn đàn, bịa số người dùng/rò khoá; duyệt cả 4 mẫu sạch; qua 5.000 lượt stress test &amp; <code>OK 10/10</code>.</td></tr>
    <tr><td><strong>5. Bộ hồ sơ Mốc dự án 10 (<code>05</code>)</strong></td><td>2,0</td><td>Hồ sơ Mốc 10 đúng Track đã chọn (A–E), có ≥3 cổng tuyển dụng chính thức, ≥3 dòng Brag Doc sạch NDA, mẫu postmortem 48h, lịch công khai 12 tháng và in <code>PASS: 7/7 checks passed</code>.</td></tr>
  </tbody>
</table>

<h3>6. Nếu… thì sao? &amp; Góc kẻ xấu (sự cố thật + cách phòng cụ thể)</h3>
<ul>
  <li><strong>Nếu kỳ OJT hoặc dự án đầu tiên giao cho bạn chủ yếu bảo trì mã cũ hay test tay thay vì dựng microservice mới?</strong> Đừng bỏ ngang ở Tháng 3 và cũng đừng làm cầm chừng. Hãy coi bảo trì là phòng tập đọc mã nguồn lớn (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-1-onboarding">Làm việc nhóm Phần mềm 8.1</a>): tự động hoá một bước kiểm deploy lặp lại, viết thêm unit test quanh mô-đun dễ gãy, hỏi Q&amp;A bằng tiếng Anh rõ ràng và ghi mọi kết quả có số vào Sổ Thành Tích thứ Sáu sạch NDA. Sau 10–12 tháng có bằng chứng thật, hãy xin nâng phạm vi nội bộ hoặc bước sang Bậc 2A gọn gàng.</li>
  <li><strong>Nếu bạn trượt vòng onsite đầu tiên ở Shopee, Grab hay big tech và thấy 18 tháng chuẩn bị như đổ sông đổ biển?</strong> Chạy ngay bản Postmortem cá nhân không đổ lỗi trong 48 giờ (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Bài 10.3</a>) khi trí nhớ còn nguyên: khoanh đúng tầng bị gãy (test biên coding, nói tiếng Anh dưới áp lực giờ, đánh đổi thiết kế hay chiều sâu behavioral), hỏi recruiter xác nhận mốc đủ điều kiện nộp lại bằng văn bản rồi chạy sprint vá đúng lỗ hổng. Như Sửa 3 đã chứng minh bằng toán, nâng xác suất từng đợt biến một lần trượt thành chiến lược nhiều đợt có tỉ lệ thành công cao.</li>
  <li><strong>Nếu bạn là người hướng nội, rất sợ đứng thuyết trình hay đăng bài công khai?</strong> Tập bơi từ mực nước ngang hông (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">Bài 10.4</a>): đăng trước một bài viết 800 chữ phân tích một lỗi thật bạn đã sửa trong dự án của mình<code></code>, tự quay video màn hình 3 phút chỉ cho mình xem, rồi chia sẻ bài nói nhanh 5 phút với 3 người bạn cùng nhóm trước khi từng nghĩ tới meetup cộng đồng.</li>
</ul>

<div class="callout danger"><p><strong>🕵️ Góc kẻ xấu — Lộ NDA qua Shadow AI, cò bán referral giả và tấn công chuỗi cung ứng nhắm vào người đóng góp mã nguồn mở (sự cố thật + cách phòng cụ thể):</strong></p>
<ul>
  <li><strong>Rò rỉ mã khách hàng qua Shadow AI &amp; GitHub cá nhân:</strong> Dán schema độc quyền của khách hàng, tệp log còn IP nội bộ hoặc logic nghiệp vụ vào tài khoản ChatGPT/LLM cá nhân hay đẩy tiện ích viết trong giờ làm lên GitHub công khai là vi phạm NDA nghiêm trọng, có thể chấm dứt sự nghiệp trước cả khi tới Bậc 2. <em>Cách phòng cụ thể:</em> mọi dòng Brag Doc chỉ giữ mẫu kỹ thuật tổng quát và tỉ lệ cải thiện đã kiểm sạch bằng <code>04-solution-ladder-auditor.mjs</code>; mọi mã nguồn công khai chỉ viết từ dự án cá nhân hoàn toàn độc lập.</li>
  <li><strong>Sự cố chuỗi cung ứng thật — Ultralytics trên PyPI (12/2024, <code>blog.pypi.org</code>, công bố 11/12/2024):</strong> Kẻ tấn công chiếm quyền workflow GitHub Actions và token PyPI của gói <code>ultralytics</code> phổ biến (các phiên bản bị ảnh hưởng <code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code>). Người đóng góp mã nguồn mở tải bừa repo lạ rồi chạy <code>npm install</code> hoặc <code>pip install</code> trên máy chính rất dễ lộ khoá SSH, token cloud và cấu hình production. <em>Cách phòng cụ thể:</em> đọc kỹ workflow và mục scripts trong <code>package.json</code>/<code>pyproject.toml</code> trước khi cài, và chạy mọi repo mã nguồn mở lạ trong máy ảo (VM), DevContainer hoặc GitHub Codespace tách biệt.</li>
  <li><strong>Sự cố vận hành mẫu — nhầm khoá dev/prod trên <code>notes.example</code> (<code>02/05/2026</code>) &amp; sự cố CSDL GitLab.com (<code>31/01/2017</code>):</strong> Trên <code>notes.example</code>, chạy dev/test bằng khoá Cloudflare R2 production đã để lại 64 tệp rác trên bucket thật và gửi email báo cáo thật ra ngoài tới địa chỉ giả — buộc phải dựng hộp cát lưu trữ và email tự bật ngoài production. Trong khi đó, bản postmortem chính thức ngày <code>10/02/2017</code> của GitLab về sự cố CSDL ngày <code>31/01/2017</code> cho thấy viết phân tích sự cố minh bạch, không đổ lỗi và sạch bí mật giúp xây uy tín kỹ thuật rất mạnh.</li>
  <li><strong>Lừa đảo "bán referral bao đậu" &amp; tạo email phụ né cooldown:</strong> Trả tiền mua referral từ người lạ trên mạng hoặc lập Gmail thứ hai để lách thời gian chờ nộp lại vi phạm chuẩn trung thực của công ty và có thể dẫn tới cấm ứng tuyển dài hạn trên hệ thống ATS (Applicant Tracking System — hệ thống quản lý hồ sơ). Chỉ xin người thật sự biết năng lực của bạn hoặc đã đọc bằng chứng công khai của bạn, và luôn tôn trọng mốc nộp lại bằng văn bản của recruiter.</li>
</ul></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bịa số liệu người dùng hoặc thổi phồng bản chép tutorial thành "nền tảng production".</strong> Ghi "10.000 người dùng hoạt động" cho một ứng dụng todo cuối tuần không có log thật hay nhận hết công của đồ án 5 người sẽ sụp đổ chỉ sau 30 giây khi gặp câu hỏi đào sâu năm tầng của big tech. Sự thật khiêm tốn nhưng kiểm chứng được — như xử lý sự cố 502<code></code> khoảng 7 phút do nhầm ảnh Alpine/musl với Prisma glibc trên VPS 6 GB (<code>10/03/2026</code>), chặn lọt 19 commit chưa deploy bằng chốt SHA (<code>15/04/2026</code>), hay xây bộ quét lease 60 giây cho agent AI trong <code>TaskHub</code> — đáng tin hơn gấp mười lần.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Quản lý tuyển dụng (hiring manager) và recruiter tại các công ty sản phẩm khu vực (Shopee, Grab) cùng big tech (Amazon, Google, Microsoft, Apple, NVIDIA, Meta — theo trang tuyển dụng chính thức của từng hãng) đọc bậc thang sự nghiệp nhiều năm qua những tín hiệu nhất quán:</p>
<ul>
  <li><strong>Tiến triển về phạm vi sở hữu (ownership), không phải mác công ty đầu tiên:</strong> Recruiter biết rất nhiều kỹ sư khu vực và toàn cầu xuất phát từ công ty outsourcing. Điều giúp CV qua vòng lọc là bằng chứng rõ ràng rằng phạm vi của bạn tăng dần từ thực thi ticket rõ ràng (Bậc 1) → làm chủ dịch vụ, SLO và đánh đổi kiến trúc (Bậc 2) → giải bài toán mơ hồ với độ tin cậy đo được (Bậc 3).</li>
  <li><strong>Phiếu chấm độc lập chặn mọi đường tắt một chiều:</strong> Như mô tả trên trang tuyển dụng chính thức của Amazon và Google, vòng tuyển đánh giá riêng rẽ coding, thiết kế/chuyên môn và tín hiệu hành vi. Blog công khai hay referral ấm giúp bạn có buổi phỏng vấn và hỗ trợ ghép đội (team matching) — chúng không bao giờ miễn qua chuẩn vòng tuyển chung.</li>
  <li><strong>Trung thực &amp; bảo mật là tín hiệu bắt buộc:</strong> Một ứng viên vô tư tiết lộ số liệu mật hay sơ đồ nội bộ của công ty cũ trong buổi phỏng vấn sẽ gửi tín hiệu ngược tới hội đồng rằng họ cũng sẽ làm lộ bí mật của công ty mới. Giữ Sổ Thành Tích và bài viết công khai sạch NDA chính là dấu hiệu của một kỹ sư chín chắn.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Chuẩn bị trước các câu hỏi về lộ trình phát triển, lý do chuyển bậc và bằng chứng công khai theo từng cấp độ:</p>
<ol>
  <li><strong>Thực tập sinh / OJT (Bậc 1) — "Em bắt đầu ở một dự án outsourcing — em làm sao để chắc chắn mình xây được nền kỹ thuật vững ở đây?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Em coi kỷ luật giao hàng cho khách nước ngoài là nền móng: em làm rõ yêu cầu sớm bằng phiếu Q&amp;A tiếng Anh, viết test tự động trước khi mở PR và giữ nhật ký cá nhân mỗi tuần về các lỗi đã sửa hoặc độ trễ/deploy đã cải thiện mà tuyệt đối không lưu bí mật khách hàng. Ngoài giờ làm, em giữ nhịp luyện coding đều đặn và tự vận hành nền tảng VPS của riêng mình."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Kể một lỗi deploy hoặc vận hành thật em từng sửa trên dự án cá nhân — vì sao nó xảy ra và em đã thêm chốt chặn gì?"
    <br /><em>Lỗi hay gặp:</em> chê dự án outsourcing "toàn việc bảo trì chán" hoặc không nêu nổi một cải tiến cụ thể nào mình chủ động làm.</li>
  <li><strong>Junior / 1–2 năm (Bậc 1 → Bậc 2) — "Vì sao em muốn chuyển từ outsourcing sang công ty sản phẩm vào lúc này?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Trong 14 tháng qua em đã đi trọn hai chu kỳ phát hành cho khách nước ngoài, rèn được kỷ luật CI/CD và giao tiếp tiếng Anh xuyên biên giới. Lúc này em muốn gắn bó với một sản phẩm nhiều năm — trực tiếp chịu trách nhiệm chỉ số production, trực on-call và sống cùng hệ quả của các quyết định kiến trúc sau khi ra mắt thay vì bàn giao xong là kết thúc."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Em có thể kể một đánh đổi kỹ thuật mà sau đó chính em phải xử lý hệ quả vận hành của nó không?"
    <br /><em>Lỗi hay gặp:</em> nhảy việc sau 6 tháng chưa đi hết một chu kỳ phát hành, hoặc trả lời "vì nghe nói công ty sản phẩm lương cao hơn".</li>
  <li><strong>Mid-level / 2–3 năm (Bậc 2 → Bậc 3) — "Anh thấy năm ngoái em từng ứng tuyển bên anh nhưng chưa đạt — em đã thay đổi cụ thể điều gì trước khi nộp lại?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Ngay sau vòng đó em viết một bản postmortem không đổ lỗi trong 48 giờ và hỏi recruiter xác nhận mốc nộp lại chính thức. Lỗ hổng lớn nhất của em là trình bày đánh đổi thiết kế 45 phút bằng tiếng Anh dưới áp lực giờ chưa mạch lạc. Trong chín tháng qua em đã dẫn hai bản RFC (Request for Comments — tài liệu đề xuất thiết kế) ở công ty, viết bài phân tích sự cố trên blog kỹ thuật công khai và hoàn thành các buổi mock design tiếng Anh có chấm theo rubric."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Em đo bằng cách nào để biết lỗ hổng đó đã thật sự được vá trước khi nộp lại?"
    <br /><em>Lỗi hay gặp:</em> đổ lỗi cho người phỏng vấn cũ ("đề hôm đó khó bất công") hoặc nộp lại với đúng bản CV và thói quen y hệt lần trước.</li>
  <li><strong>Senior / 3+ năm (Bậc 3 / Hồ sơ công khai) — "Hãy kể về một bài viết kỹ thuật công khai hoặc đóng góp mã nguồn mở em tự hào nhất — và cách em đảm bảo không rò rỉ dữ liệu mật."</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Em viết một bài postmortem từ chính nền tảng cá nhân <code>notes.example</code> giải thích vì sao ảnh Docker nền Alpine/musl chạy build CI xanh nhưng vẫn gây lỗi 502 khoảng bảy phút với engine Prisma glibc, và cách thêm chốt kiểm khởi động trước khi đẩy cùng smoke-test 404 để chặn tái diễn. Trước khi đăng, em chạy bộ kiểm regex tự động rà sạch tên máy chủ, khoá và IP — và em không bao giờ đăng mã hay dữ liệu nội bộ của công ty cũ."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Nếu lưu lượng tăng gấp 100 lần, em sẽ đổi phần nào trong kiến trúc đó?"
    <br /><em>Lỗi hay gặp:</em> dẫn link kho mã toàn bài chép tutorial, bịa con số người dùng chưa kiểm chứng hoặc dán nguyên log công ty lên blog.</li>
</ol>

<h3>🛠 Mốc dự án 10 — Lộ trình Bậc thang Sự nghiệp 2–5 năm, Kiểm toán Sẵn sàng &amp; Kế hoạch Bằng chứng Công khai</h3>
<p>Ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Bài 0.8</a>, bạn đã đăng ký Track mục tiêu (A, B, C, D hoặc E) cho dự án xuyên suốt <strong>Bộ hồ sơ big tech của bạn</strong>, và ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Mốc 9</a> bạn đã kiểm chứng bảng offer giả định cùng checklist quốc tế. <strong>Mốc 10</strong> khoá chặt lộ trình 2–5 năm thực tế, thói quen Sổ Thành Tích sạch NDA, nhật ký referral/cooldown chính thức, mẫu postmortem 48 giờ sau khi trượt và kế hoạch 12 tháng hồ sơ công khai — nối thẳng sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-1-mock-coding">Chương 11 (Mô phỏng phỏng vấn có phiếu chấm)</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Chương 12 (Bộ hồ sơ hoàn chỉnh)</a>.</p>

<table>
  <thead>
    <tr><th>Track đã đăng ký (từ Bài 0.8)</th><th>Bậc thang 3 chặng (Chỉ dẫn Cổng Chính thức)</th><th>Đầu ra trọng tâm của Mốc 10</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Track A — Backend / Fullstack New Grad</strong></td><td>Outsourcing OJT → Sản phẩm VN → Shopee/Grab → SDE Amazon/Google</td><td>Sổ Thành Tích thứ Sáu sạch NDA, bài postmortem từ <code>LabFlow</code> + <code>notes.example</code> (Express/PostgreSQL), lịch 12 tháng PR mã nguồn mở nhỏ</td></tr>
    <tr><td><strong>Track B — DevOps / SRE / Cloud</strong></td><td>Outsourcing Intern DevOps → SRE VN/Khu vực → AWS Cloud Support / Google SRE</td><td>Runbook &amp; bài phân tích sự cố (10/03/2026 502, 23/01 đua deploy, 15/04 chốt SHA), câu hỏi lọc ngược SRE, quy tắc cô lập máy ảo VM</td></tr>
    <tr><td><strong>Track C — Product AI / ML Engineer</strong></td><td>Thực tập Backend/AI → AI Sản phẩm VN → Kỹ sư AI/ML Khu vực/Toàn cầu</td><td>Bài viết công khai về cổng LLM nhiều nhà cung cấp trên <code>notes.example</code> (trần tiền hai mức, cầu dao) &amp; bộ quét lease 60s của <code>TaskHub</code></td></tr>
    <tr><td><strong>Track D — Remote Quốc tế / Chuyển vùng</strong></td><td>Sản phẩm VN → Vị trí Singapore / Nhật / Đức qua cổng chính thức</td><td>Thói quen tiếng Anh trong giờ làm, blog kỹ thuật tiếng Anh &amp; bài nói nhanh 5 phút ghi âm, nhật ký referral ấm &amp; cooldown chính thức</td></tr>
    <tr><td><strong>Track E — Tự chọn</strong></td><td>Bậc thang 3 chặng khớp đúng mục tiêu cá nhân kèm ≥3 cổng tuyển dụng chính thức</td><td>Đạt trọn 7 chốt Mốc 10 với không số người dùng bịa và không rò rỉ NDA/bí mật</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chốt 1–2</span><span class="lz-t">Bản đồ 3 bậc &amp; Thói quen Bậc 1</span><span class="lz-d">Track hợp lệ (A–E), bậc thang 3 chặng dẫn ≥3 cổng chính thức, ≥3 dòng Brag Doc có số sạch NDA, Đường ray B bền vững (4–10h/tuần) và lịch ngoại ngữ giờ làm.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 3</span><span class="lz-t">Sẵn sàng Bậc 2 &amp; Lọc ngược</span><span class="lz-d">Tự chấm đủ 5 trục Bậc 2 (không trục nào &lt;5,0 cho Bậc 2A), ≥3 câu hỏi lọc ngược né xưởng tính năng và hoàn tất bảng thời điểm chuyển việc.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 4–5</span><span class="lz-t">Referral, Cooldown &amp; Postmortem</span><span class="lz-d">Giữ chặt <code>applyAfterReferralOnly=true</code>, 1–2 Job ID, đoạn giới thiệu 30–85 từ, <code>noForumCooldownGuessing=true</code>, kèm mẫu postmortem 48h &amp; ≥2 hành động vá lỗ hổng.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 6–7</span><span class="lz-t">Hồ sơ Công khai &amp; Vệ sinh Bảo mật</span><span class="lz-d">Nhịp 12 tháng đều đặn, ≥2 dàn ý bài sự cố sạch NDA, 1 dàn ý bài nói nhanh, <code>noFabricatedUserCounts=true</code>, không mã khách trên GitHub/Shadow AI, hộp cát dev/prod và VM cô lập.</span></div>
</div>

<p><strong>Khung JSON mẫu cho <code>milestone10-pack.json</code> (đủ 22 khoá bắt buộc):</strong> Hãy chép nguyên khung JSON dưới đây (khớp đúng đối tượng <code>validSample</code> trong <code>chay/pvbt-10-5-lab/05-milestone10-validator.mjs</code>) vào một tệp mới tên <code>milestone10-pack.json</code>, rồi thay toàn bộ giá trị mẫu bằng thông tin thật của riêng bạn: Track (A–E), bậc thang 3 chặng, URL cổng tuyển dụng chính thức, các dòng Brag Doc sạch NDA, điểm 5 trục trung thực, đoạn giới thiệu ngôi thứ ba và dàn ý bài công khai:</p>
<pre><code class="language-json">{
  "track": "B",
  "ladderSteps": [
    "Step 1 (Months 1-12): Outsourcing DevOps Intern -&gt; Fresher (NDA-clean Brag Doc + English standups)",
    "Step 2 (Months 13-30): VN Product Co -&gt; Shopee/Grab Regional SRE (on-call, SLOs, RFCs)",
    "Step 3 (Months 31-48): AWS Cloud Support / Google SRE via Warm Referral + Public Postmortems"
  ],
  "officialCareerPortals": [
    "https://careers.shopee.sg/",
    "https://www.grab.careers/",
    "https://www.amazon.jobs/content/en/how-we-hire",
    "https://www.google.com/about/careers/applications/how-we-hire/"
  ],
  "bragDocBullets": [
    "Replaced manual SSH deploys with a SHA-pinned script on a personal VPS, eliminating 19-commit drift incidents.",
    "Added pre-push Docker glibc/boot verification and 404 smoke tests after a 7-minute 502 outage.",
    "Configured a 2-tier daily LLM budget cap and 10-minute 401/403 circuit breaker with 30-second health probes."
  ],
  "trackBHoursPerWeek": 6.5,
  "workplaceLanguageRoutine": "Daily 60s English standup + 2 closed Q&amp;A tickets/week + Friday 5-min recorded recap",
  "step2Axes": [7.5, 7.8, 7.6, 6.8, 7.4],
  "reverseInterviewQuestions": [
    "How does the team run blameless postmortems and track recurring incidents?",
    "What does on-call rotation and error-budget prioritization look like?",
    "Who writes RFCs or design docs before major schema or infra changes?"
  ],
  "moveTimingChecklistDone": true,
  "applyAfterReferralOnly": true,
  "wave1JobIds": ["AWS-CSE-2028-01"],
  "referralBlurb": "Minh is a DevOps and Node.js engineer who built and operates notes.example on Docker, nginx, and PostgreSQL, prevented recurring 502 and disk-full deploy failures with SHA-pinned smoke tests and cron cleanup, and runs a multi-provider LLM gateway with daily spend caps.",
  "noForumCooldownGuessing": true,
  "blamelessPostmortemTemplateReady": true,
  "gapFixSprintActions": [
    "Log every missed edge case in Code Lab error log within 24h and re-solve spaced at Day 3 and Day 10.",
    "Record two 15-minute English SRE troubleshooting mocks per week and trim filler pauses."
  ],
  "monthlyPublicCadenceReady": true,
  "publicPostDrafts": [
    "Postmortem: Why an Alpine/musl Docker image passed CI build yet triggered 7 minutes of 502 errors on notes.example.",
    "Designing a 60-second lease scanner and Blocked alert loop for AI agents in TaskHub."
  ],
  "lightningTalkOutlineReady": true,
  "noFabricatedUserCounts": true,
  "zeroClientCodeOnPersonalGithubOrShadowAI": true,
  "devProdSandboxEnforced": true,
  "untrustedReposIsolatedInVm": true
}</code></pre>
<p><strong>Ánh xạ 22 khoá vào 7 chốt kiểm:</strong> Chốt 1 kiểm <code>track</code>, <code>ladderSteps</code>, <code>officialCareerPortals</code>; Chốt 2 kiểm <code>bragDocBullets</code>, <code>trackBHoursPerWeek</code>, <code>workplaceLanguageRoutine</code>; Chốt 3 kiểm <code>step2Axes</code>, <code>reverseInterviewQuestions</code>, <code>moveTimingChecklistDone</code>; Chốt 4 kiểm <code>applyAfterReferralOnly</code>, <code>wave1JobIds</code>, <code>referralBlurb</code>, <code>noForumCooldownGuessing</code>; Chốt 5 kiểm <code>blamelessPostmortemTemplateReady</code>, <code>gapFixSprintActions</code>; Chốt 6 kiểm <code>monthlyPublicCadenceReady</code>, <code>publicPostDrafts</code>, <code>lightningTalkOutlineReady</code>, <code>noFabricatedUserCounts</code>; Chốt 7 kiểm <code>zeroClientCodeOnPersonalGithubOrShadowAI</code>, <code>devProdSandboxEnforced</code>, <code>untrustedReposIsolatedInVm</code>.</p>

<p>Chạy bộ kiểm tự động 7 chốt <code>chay/pvbt-10-5-lab/05-milestone10-validator.mjs</code> không tham số để xem tự kiểm 2 mẫu sẵn, hoặc truyền tệp của chính bạn qua lệnh <code>node chay/pvbt-10-5-lab/05-milestone10-validator.mjs milestone10-pack.json</code>:</p>
<pre><code class="language-javascript">// chay/pvbt-10-5-lab/05-milestone10-validator.mjs (trích đoạn 7 chốt kiểm &amp; nhánh đọc CLI)
import fs from 'node:fs';

const VALID_TRACKS = new Set(['A', 'B', 'C', 'D', 'E']);
const OFFICIAL_CAREER_DOMAINS = [
  'amazon.jobs', 'aws.amazon.com/careers', 'google.com/about/careers',
  'careers.google.com', 'careers.microsoft.com', 'apple.com/careers',
  'nvidia.com', 'metacareers.com', 'careers.shopee.vn', 'careers.shopee.sg', 'grab.careers',
];
const SECRET_OR_NDA_RE =
  /&#92;b(10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|192&#92;.168&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|[a-z0-9-]+&#92;.(internal|corp)|ghp_[a-z0-9]{10,}|sk-(?:live|proj)-[a-z0-9_-]+|client&#92;s+[A-Z][a-zA-Z]+Corp)&#92;b/i;

export function validateMilestone10(pack) {
  const issues = [];
  let passedChecks = 0;
  // Chốt 1 (10.1-10.3): Track hợp lệ (A-E) + bậc thang 3 chặng + &gt;=3 cổng tuyển dụng chính thức
  // Chốt 2 (10.1): &gt;=3 dòng Brag Doc có số sạch NDA + Đường ray B (4-10h/tuần) + thói quen ngoại ngữ
  // Chốt 3 (10.2): Đủ 5 trục Bậc 2 (min &gt;= 5.0) + &gt;=3 câu hỏi lọc ngược + bảng thời điểm chuyển việc
  // Chốt 4 (10.3): applyAfterReferralOnly=true + 1-2 Job ID + blurb 30-85 từ + noForumCooldownGuessing=true
  // Chốt 5 (10.3): Mẫu postmortem phỏng vấn 48h không đổ lỗi + &gt;=2 hành động sprint vá lỗ hổng đo được
  // Chốt 6 (10.4): Nhịp công khai 12 tháng + &gt;=2 dàn ý bài sạch NDA + 1 dàn ý bài nói + noFabricatedUserCounts=true
  // Chốt 7 (10.1 &amp; 10.4): zeroClientCodeOnPersonalGithubOrShadowAI + devProdSandboxEnforced + untrustedReposIsolatedInVm
  return { passedChecks, totalChecks: 7, ok: passedChecks === 7 &amp;&amp; issues.length === 0, issues };
}

// Chế độ CLI: truyền đường dẫn tệp JSON (đặt process.exitCode = 1 khi không đạt), bỏ trống để chạy 2 mẫu sẵn
const fileArg = process.argv[2];
if (fileArg) {
  const pack = JSON.parse(fs.readFileSync(fileArg, 'utf8'));
  const res = validateMilestone10(pack);
  printValidation(fileArg, res);
  if (!res.ok) process.exitCode = 1;
} else {
  for (const [label, sample] of [['BROKEN SAMPLE', brokenSample], ['VALID SAMPLE', validSample]]) {
    printValidation(label, validateMilestone10(sample));
  }
}</code></pre>
<p>Output tự kiểm chạy thật của <code>node chay/pvbt-10-5-lab/05-milestone10-validator.mjs</code> (không tham số; macOS arm64, Node.js v26.8.1). Để kiểm tệp của chính bạn, chạy <code>node chay/pvbt-10-5-lab/05-milestone10-validator.mjs milestone10-pack.json</code>:</p>
<div class="out">BROKEN SAMPLE: FAIL: 7 issue(s) found (0/7 checks passed)
  - Gate 1: choose valid Track (A-E), define 3 ladder steps (Step 1 -&gt; Step 2 -&gt; Step 3), and cite &gt;=3 official career portals
  - Gate 2: include &gt;=3 NDA-clean quantified Brag Doc bullets, sustainable Track B pace (4-10h/wk), and a workplace English/Japanese routine
  - Gate 3: score all 5 Step-2 axes (no axis &lt;5.0 for Step 2A), add &gt;=3 reverse-interview questions to filter feature factories, and finish move-timing rules
  - Gate 4: enforce applyAfterReferralOnly=true, 1-2 Job IDs per company, 30-85 word third-person blurb, and noForumCooldownGuessing=true
  - Gate 5: include a 48-hour blameless interview postmortem template and &gt;=2 measurable gap-fix sprint actions
  - Gate 6: define 12-month public cadence, &gt;=2 NDA-clean incident/tech post outlines, 1 lightning-talk outline, and noFabricatedUserCounts=true
  - Gate 7: enforce zeroClientCodeOnPersonalGithubOrShadowAI=true, devProdSandboxEnforced=true, and untrustedReposIsolatedInVm=true
VALID SAMPLE: PASS: 7/7 checks passed — Milestone 10 kit is verified and ready for Chapter 11 mocks.</div>

<div class="callout ok"><p><strong>🎯 Mốc dự án 10 đạt khi:</strong></p>
<ul>
  <li>Thư mục repo <code>milestone-10-ladder-kit/</code> chứa đủ bản đồ bậc thang 3 chặng (kèm ≥3 URL cổng tuyển dụng chính thức), Sổ Thành Tích thứ Sáu sạch NDA, bảng câu hỏi lọc ngược Bậc 2, mẫu postmortem phỏng vấn 48 giờ không đổ lỗi, mẫu email referral &amp; nối lại sau cooldown bằng tiếng Anh và kế hoạch 12 tháng hồ sơ công khai (≥2 dàn ý bài sự cố thật + 1 dàn ý bài nói nhanh).</li>
  <li>Chạy <code>node chay/pvbt-10-5-lab/05-milestone10-validator.mjs milestone10-pack.json</code> với tệp JSON đã điền của riêng bạn in ra <code>PASS: 7/7 checks passed</code> (và thoát mã <code>0</code>).</li>
  <li>Không có bất kỳ mã/bí mật khách hàng nào, không đoán số tháng cooldown theo diễn đàn và không bịa con số người dùng giả ở bất cứ đâu trong bộ hồ sơ.</li>
</ul>
<p><strong>Nộp bài:</strong> Commit/tag <code>milestone-10</code> vào repo luyện phỏng vấn của bạn, lưu ảnh chụp kết quả validator rồi bước tiếp sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-6-quiz">Bài 10.6 (Kiểm tra Chương 10)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-1-mock-coding">Chương 11 (Mô phỏng phỏng vấn có phiếu chấm)</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Bài 12.1 (Bộ hồ sơ hoàn chỉnh)</a>. Bạn cũng có thể đối chiếu thêm lộ trình nghề tại <a href="/roadmap/devops">DevOps</a>, <a href="/roadmap/backend">Backend</a> hoặc <a href="/roadmap/ai-engineer">AI Engineer</a>.</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ đối chiếu phần lời giải tham khảo dưới đây <em>sau khi</em> bạn đã tự tay thử sửa cả hai tệp khởi đầu.</p>

<h4>Phần 1 — Tính tay đối chiếu + Bộ Python/NumPy Bậc thang Sự nghiệp đã sửa (<code>03-solution-ladder-math.py</code>)</h4>
<p>Trước khi đọc mã NumPy, hãy tự kiểm lại 4 phép tính tay nhỏ sau để thấy từng con số đều rõ như ban ngày:</p>
<ul>
  <li><strong>Sửa 1 (Brag Doc &amp; Đường ray đôi):</strong> Với trọng số <code>[0.25, 0.30, 0.25, 0.20]</code> trên <code>[Hành động, Số đo, Sở hữu, Sạch NDA]</code>, dòng sạch <code>[9, 9, 8, 10]</code> = <code>2,25 + 2,70 + 2,00 + 2,00 = 8,95/10</code>, còn bất kỳ dòng nào có <code>NDA = 0</code> lập tức bị ép về <code>0,0/10</code>. Trong 36 tuần, cày <code>24h/tuần</code> trụ được 5 tuần (<code>120,0h</code>) rồi sập xuống <code>15%</code> (<code>3,6h/tuần × 31 = 111,6h</code>) = <code>231,6h</code> và chỉ <code>5/36</code> dòng Brag Doc, trong khi đều đặn <code>6,5h/tuần</code> cho <code>234,0h</code> và trọn <code>36/36</code> dòng.</li>
  <li><strong>Sửa 2 (Phủ quyết Mắt xích Yếu &amp; Chiều sâu 36 tháng):</strong> Hồ sơ EN yếu <code>[8.5, 8.2, 8.0, 4.0, 7.5]</code> có trung bình <code>7,50/10</code> nhưng vẫn trượt cả 2A (<code>sàn 5,0</code>) lẫn 2B (<code>sàn 6,5</code>) vì <code>min = 4,0</code>. Về chiều sâu 36 tháng, mỗi chặng 6 tháng tốn 3 tháng làm quen hệ số <code>0,35×</code> (<code>1,05</code>) + 3 tháng làm chủ (<code>3,00</code>) = <code>4,05</code>; sáu chặng chỉ đạt <code>24,30</code> với <code>0</code> chu kỳ production trọn 6 tháng. Ngược lại, bậc thang chủ đích <code>12+12+12</code> (<code>10,05 × (1,0 + 1,35 + 1,70)</code>) đạt <code>40,70</code> với <code>3</code> chu kỳ trọn.</li>
  <li><strong>Sửa 3 (Xác suất Nộp lại Nhiều đợt):</strong> Trượt cả 3 đợt giữ nguyên <code>p = 0,18</code> có xác suất <code>(1 − 0,18)<sup>3</sup> = 0,82<sup>3</sup> = 0,5514</code>, nên đỗ ≥1 đợt là <code>1 − 0,5514 = 44,86%</code>. Khi vá lỗ hổng sau từng bản postmortem (<code>[0.18, 0.30, 0.45]</code>), xác suất trượt cả 3 đợt giảm còn <code>0,82 × 0,70 × 0,55 = 0,3157</code>, kéo xác suất đỗ lên <code>68,43%</code>.</li>
  <li><strong>Sửa 4 (Chỉ số Hồ sơ Công khai có Suy hao):</strong> Trong 3 tháng đều <code>[3, 3, 3]</code> với hệ số suy hao <code>0,92</code>: <code>3×0,92<sup>2</sup> + 3×0,92 + 3 = 8,30</code>, độ đều <code>3/3 = 1,0</code> → chỉ số <code>8,30</code>. Trong 12 tháng, kiểu cày dồn 42 điểm vào tháng cuối chỉ đạt <code>42,0 × (1/12) = 3,50</code>, còn 12 tháng đều đặn <code>3 điểm/tháng</code> đạt <code>23,71 × (12/12) = 23,71</code> — mạnh gấp hơn <code>6 lần</code>.</li>
</ul>

<pre><code class="language-python"># chay/pvbt-10-5-lab/03-solution-ladder-math.py
# Dữ liệu giảng dạy TỔNG HỢP 100% — kiểm chứng đủ 4 mô hình Chương 10 (10.1-10.4).
import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)

def score_brag_entry(action, metric, ownership, nda_clean):
    # Chốt cứng: bất kỳ rò rỉ NDA nào lập tức về 0.0 (không dùng được trên CV/phỏng vấn)
    if nda_clean &lt;= 0:
        return 0.0
    weights = np.array([0.25, 0.30, 0.25, 0.20], dtype=float)
    vals = np.array([action, metric, ownership, nda_clean], dtype=float)
    return round(float(np.dot(weights, vals)), 2)

def simulate_dual_track(weekly_hours, weeks=36, sustainable_cap=10.0, crash_after_week=5):
    effective_hours = np.zeros(weeks, dtype=float)
    brag_entries = 0
    for w in range(weeks):
        if weekly_hours == 0:
            effective_hours[w] = 0.0
        elif weekly_hours &lt;= sustainable_cap:
            effective_hours[w] = weekly_hours
            brag_entries += 1
        elif w &lt; crash_after_week:
            effective_hours[w] = weekly_hours
            brag_entries += 1
        else:
            effective_hours[w] = round(weekly_hours * 0.15, 2)
    return {
        "total_effective_hours": round(float(effective_hours.sum()), 1),
        "consistent_weeks": brag_entries,
        "brag_entries": brag_entries,
    }

STEP2_WEIGHTS = np.array([0.25, 0.25, 0.20, 0.15, 0.15], dtype=float)

def evaluate_step2_readiness(axes):
    arr = np.array(axes, dtype=float)
    weighted = round(float(np.dot(arr, STEP2_WEIGHTS)), 2)
    min_axis = round(float(arr.min()), 2)
    def verdict(min_weighted, min_floor):
        if min_axis &lt; min_floor:
            return "BLOCKED_WEAKEST_LINK"
        return "READY" if weighted &gt;= min_weighted else "BUILD_GAP"
    return {
        "weighted": weighted,
        "min_axis": min_axis,
        "step2a_vn_product": verdict(6.5, 5.0),
        "step2b_regional": verdict(7.5, 6.5),
    }

def simulate_36m_depth(stints):
    total_depth, ownership_months, full_cycles = 0.0, 0, 0
    for months, mult in stints:
        ramp = min(months, 3)
        own = max(0, months - 3)
        total_depth += ramp * 0.35 * mult + own * 1.00 * mult
        ownership_months += own
        full_cycles += own // 6
    return {
        "depth_score": round(total_depth, 2),
        "ownership_months": ownership_months,
        "full_cycles": full_cycles,
        "switches": max(0, len(stints) - 1),
    }

def exact_at_least_one(probs):
    arr = np.array(probs, dtype=float)
    return round(float((1.0 - np.prod(1.0 - arr)) * 100.0), 2)

def simulate_reapply_waves(probs, n_runs=10000, seed=42):
    rng = np.random.default_rng(seed)
    arr = np.array(probs, dtype=float)
    passes = rng.random((n_runs, len(arr))) &lt; arr
    passed_any = passes.any(axis=1)
    first_pass = np.where(passed_any, passes.argmax(axis=1) + 1, len(arr))
    return {
        "exact_pct": exact_at_least_one(probs),
        "sim_pct": round(float(passed_any.mean() * 100.0), 2),
        "avg_waves": round(float(first_pass.mean()), 2),
    }

def compute_public_signal_index(monthly_points, decay=0.92, active_threshold=2.0):
    pts = np.array(monthly_points, dtype=float)
    n = len(pts)
    ages = np.arange(n - 1, -1, -1, dtype=float)
    decayed_sum = float(np.sum(pts * (decay ** ages)))
    active_months = int(np.sum(pts &gt;= active_threshold))
    return {
        "raw_sum": round(float(pts.sum()), 2),
        "decayed_sum": round(decayed_sum, 2),
        "active_months": active_months,
        "total_months": n,
        "index": round(decayed_sum * (active_months / n), 2),
    }</code></pre>
<p>Output chạy thật của <code>.venv/bin/python chay/pvbt-10-5-lab/03-solution-ladder-math.py</code> (đo trên máy soạn macOS arm64, Python 3.14.6, NumPy 2.5.2, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== FIXED CAREER LADDER MATH SUITE (SOLVED) — Chapter 10 (10.1-10.4) ===
(100% synthetic teaching models on authoring machine macOS arm64, Python 3.14.6, NumPy 2.5.2)

--- Fix 1 (10.1): Brag Doc Hard NDA Gate &amp; 36-Week Dual-Track ---
Brag Doc Hand Check: clean_strong=8.95/10 | nda_leaked=0.0/10 (hard-zeroed)
36w Cram (24h/wk): effective=231.6h | brag_entries=5/36
36w Steady (6.5h/wk): effective=234.0h | brag_entries=36/36

--- Fix 2 (10.2): Weakest-Link Veto &amp; 36-Month Depth ---
Profile Weak-EN [8.5,8.2,8.0,4.0,7.5]: weighted=7.5 min=4.0 -&gt; 2A=BLOCKED_WEAKEST_LINK | 2B=BLOCKED_WEAKEST_LINK
Profile Balanced [7.8,7.8,7.5,7.2,7.6]: weighted=7.62 min=7.2 -&gt; 2A=READY | 2B=READY
36m 6x6m Job-Hopping: depth=24.3 | own=18m | cycles=0 | switches=5
36m Flat Stay (0.85x): depth=28.94 | own=33m | cycles=5 | switches=0
36m Deliberate Ladder (12+12+12): depth=40.7 | own=27m | cycles=3 | switches=2

--- Fix 3 (10.3): Multi-Wave Re-apply Probability (10,000 Runs, seed=42) ---
No Postmortem [0.18, 0.18, 0.18]: exact=44.86% | sim=44.83% | avg_waves=2.49
With Postmortem [0.18, 0.30, 0.45]: exact=68.43% | sim=68.35% | avg_waves=2.39
ASCII Comparison (Simulated Pass Probability %):
  No Postmortem (flat 0.18x3)    | #############............... | 44.83
  With Postmortem (0.18-&gt;0.45)   | ###################......... | 68.35

--- Fix 4 (10.4): 12-Month Public Signal Index (decay=0.92) ---
Hand 3m [3,3,3]: decayed=8.3 | active=3/3 | index=8.3
1-Month Burst (42 pts in M12): raw=42.0 | active=1/12 | index=3.5
12-Month Steady (3 pts/mo): raw=36.0 | active=12/12 | index=23.71
ASCII Comparison (12-Month Public Signal Index):
  1-Month Green-Square Burst     | ###......................... | 3.50
  12-Month Steady PR + Posts     | ######################...... | 23.71

OK 10/10 assertions passed in 15.93 ms (single run).</div>

<p><em>Biểu đồ tuỳ chọn chạy trên máy cá nhân (đoạn này không chạy trong bài — máy soạn không cài <code>pandas</code> và <code>matplotlib</code>; trên máy bạn chạy <code>uv add pandas matplotlib</code> hoặc <code>pip install pandas matplotlib</code> rồi chạy, kết quả sẽ tương tự biểu đồ chữ ASCII phía trên):</em></p>
<pre><code class="language-python"># Tuỳ chọn vẽ biểu đồ trên máy cá nhân (cài pandas &amp; matplotlib trước khi chạy)
import pandas as pd
import matplotlib.pyplot as plt

df = pd.DataFrame({
    "Strategy": ["6x6m Job-Hop", "36m Flat Stay", "12+12+12 Ladder"],
    "DepthScore": [24.30, 28.94, 40.70],
})
ax = df.plot(kind="bar", x="Strategy", y="DepthScore", legend=False, title="36-Month Engineering Depth (Synthetic)")
ax.set_ylabel("Compounded Depth Score")
plt.tight_layout()
plt.savefig("ladder_depth_36m.png", dpi=150)</code></pre>

<h4>Phần 2 — Bộ Kiểm toán 4 Trụ cột bằng Node.js đã sửa (<code>04-solution-ladder-auditor.mjs</code>)</h4>
<pre><code class="language-javascript">// chay/pvbt-10-5-lab/04-solution-ladder-auditor.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const NDA_SECRET_RE =
  /&#92;b(10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|192&#92;.168&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|[a-z0-9-]+&#92;.(internal|corp|local)|ghp_[a-z0-9]{10,}|sk-(?:live|proj)-[a-z0-9_-]+|client&#92;s+[A-Z][a-zA-Z]+Corp)&#92;b/gi;
const WEAK_VERB_RE = /&#92;b(helped|assisted|worked on|participated in|was responsible for)&#92;b/i;
const METRIC_RE =
  /&#92;b&#92;d+(?:&#92;.&#92;d+)?(?:&#92;s*%|&#92;s*(?:ms|s|min|minutes|hours|days|commits|files|x|endpoints|services|tests)&#92;b)/i;
const FORUM_COOLDOWN_RE = /&#92;b(forum|reddit|blind|rumor|heard)&#92;b.*&#92;b(cooldown|months|year)&#92;b/i;

export function auditBragDoc(bullet) {
  const flags = [];
  const ndaHits = bullet.match(NDA_SECRET_RE) || [];
  if (ndaHits.length &gt; 0) flags.push(&#96;NDA_OR_SECRET_LEAK(&#36;{ndaHits.length})&#96;);
  if (WEAK_VERB_RE.test(bullet)) flags.push('WEAK_PASSIVE_VERB');
  if (!METRIC_RE.test(bullet)) flags.push('MISSING_VERIFIABLE_METRIC');
  const status = ndaHits.length &gt; 0 ? 'BLOCK_NDA_LEAK' : flags.length &gt; 0 ? 'NEEDS_METRICS' : 'CLEAN_CV_READY';
  return { status, flags };
}

export function auditMoveTiming(ctx) {
  const flags = [];
  if (ctx.monthsInRole &lt; 10) flags.push('TOO_EARLY_IN_ROLE(&lt;10m)');
  if (ctx.avgPriorTenureMonths &lt; 10) flags.push('JOB_HOP_SIGNAL(&lt;10m_avg)');
  if (ctx.monthsToMajorLaunch !== null &amp;&amp; ctx.monthsToMajorLaunch &lt;= 2) flags.push(&#96;WAIT_FOR_LAUNCH(&#36;{ctx.monthsToMajorLaunch}m)&#96;);
  if (!ctx.targetHasCodeReviewAndOnCall) flags.push('TARGET_LOOKS_LIKE_FEATURE_FACTORY');
  if (!ctx.ndaCleanStoriesReady) flags.push('MISSING_NDA_CLEAN_STORIES');
  let status = 'READY_FOR_STEP2';
  if (!ctx.targetHasCodeReviewAndOnCall) status = 'AVOID_FEATURE_FACTORY';
  else if (ctx.monthsToMajorLaunch !== null &amp;&amp; ctx.monthsToMajorLaunch &lt;= 2) status = 'WAIT_MILESTONE';
  else if (flags.length &gt; 0) status = 'STAY_BUILD_PROOF';
  return { status, flags };
}

export function auditReferralAndCooldown(packet) {
  const flags = [];
  if (packet.alreadySubmittedOnPortal) flags.push('PORTAL_ORDER_BREACH(applied_before_referral)');
  if (!Array.isArray(packet.jobIds) || packet.jobIds.length === 0 || packet.jobIds.length &gt; 2) {
    flags.push(&#96;JOB_ID_COUNT_INVALID(&#36;{packet.jobIds?.length ?? 0})&#96;);
  }
  const blurbWords = (packet.thirdPersonBlurb || '').trim().split(/&#92;s+/).filter(Boolean).length;
  if (blurbWords &lt; 30 || blurbWords &gt; 85) flags.push(&#96;BLURB_LENGTH_OUT_OF_RANGE(&#36;{blurbWords}w)&#96;);
  if (!packet.hasEasyOptOut) flags.push('MISSING_EASY_OPT_OUT');
  if (FORUM_COOLDOWN_RE.test(packet.message || '') || packet.cooldownConfirmedDays === null) {
    flags.push('CONFIRM_COOLDOWN_WITH_RECRUITER_OR_OFFICIAL_PORTAL');
  }
  return { status: flags.length === 0 ? 'READY_FOR_WAVE' : 'BLOCK_REFERRAL_OR_COOLDOWN', blurbWords, flags };
}

export function auditPublicEvidence(item) {
  const securityFlags = [];
  const depthGaps = [];
  const leaks = (item.body || '').match(NDA_SECRET_RE) || [];
  if (leaks.length &gt; 0) securityFlags.push(&#96;SECRET_OR_NDA_LEAK(&#36;{leaks.length})&#96;);
  if (item.claimsUserNumbers &amp;&amp; !item.verifiedUsersClaim) securityFlags.push('FABRICATED_OR_UNVERIFIED_USERS');
  if (item.ranUntrustedRepoOnMainLaptop) securityFlags.push('UNISOLATED_UNTRUSTED_REPO_RISK');
  if (!item.hasSymptomAndTimeline) depthGaps.push('MISSING_SYMPTOM_TIMELINE');
  if (!item.hasRootCause) depthGaps.push('MISSING_ROOT_CAUSE');
  if (!item.hasFixAndGuardrail) depthGaps.push('MISSING_FIX_GUARDRAIL');
  if (!item.hasLessonLearned) depthGaps.push('MISSING_LESSON');
  const status = securityFlags.length &gt; 0 ? 'BLOCK_SAFETY_OR_FAKE_PROOF' : depthGaps.length &gt; 0 ? 'NEEDS_TECHNICAL_DEPTH' : 'PUBLISH_READY';
  return { status, securityFlags, depthGaps };
}</code></pre>
<p>Output chạy thật của <code>node chay/pvbt-10-5-lab/04-solution-ladder-auditor.mjs</code> (đo trên máy soạn macOS arm64, Node.js v26.8.1, một lần chạy):</p>
<div class="out">=== FIXED LADDER &amp; PUBLIC EVIDENCE AUDITOR (SOLVED) — Chapter 10 (10.1-10.4) ===
Fix A (Brag/NDA): Bad=BLOCK_NDA_LEAK (3 flags) | Good=CLEAN_CV_READY (0 flags)
Fix B (Move/Product): Bad=AVOID_FEATURE_FACTORY (5 flags) | Good=READY_FOR_STEP2 (0 flags)
Fix C (Referral/Cooldown): Bad=BLOCK_REFERRAL_OR_COOLDOWN (5 flags) | Good=READY_FOR_WAVE (40w, 0 flags)
Fix D (Public/Safety): Bad=BLOCK_SAFETY_OR_FAKE_PROOF (sec=3, depth=4) | Good=PUBLISH_READY (sec=0, depth=0)
Stress test: 5,000 NDA audits (blocked=5000/5000) in 3.64 ms (single run).
OK 10/10 assertions passed.</div>

<h4>Phần 3 — Bộ 4 mẫu dùng ngay cho Chương 10 (Brag Doc, Postmortem 48h, Email Referral &amp; Bài nói 5 phút)</h4>
<pre><code class="language-text">=== MẪU 1: SỔ THÀNH TÍCH THỨ SÁU SẠCH NDA (10.1) ===
Date: YYYY-MM-DD | Domain: CI/CD &amp; Reliability (không tên khách, không IP, không domain nội bộ, không khoá)
- Action: Replaced ad-hoc deploy trigger with a single SHA-pinned deploy script and 404 smoke test.
- Verified Metric: Eliminated 19-commit drift and caught missing-route builds before traffic cutover.
- Ownership &amp; Link to Interview Story: Maps to Ownership &amp; Insist on the Highest Standards.

=== MẪU 2: POSTMORTEM PHỎNG VẤN 48 GIỜ KHÔNG ĐỔ LỖI (10.3) ===
Company / Role / Stage Stopped: [Company] / [Role] / [e.g., Onsite System Design]
Official Re-apply Date Confirmed by Recruiter (written): [YYYY-MM-DD — KHÔNG đoán theo diễn đàn]
1. Observable Gap (facts, zero self-blame): Missed write-contention bottleneck at min 28; English paused when probing trade-offs.
2. Root Cause: Practiced reading architectures passively instead of speaking timed 45-min trade-offs aloud.
3. Measurable 90-Day Gap-Fix Sprint:
   - Complete 6 timed 45-min English design mocks with a scoring rubric; record &amp; review all 6.
   - Solve 24 spaced problems on Code Lab (re-solve missed edge cases at Day 3 and Day 10).
4. Gate Before Re-applying: Score &gt;= 4/5 on two consecutive mocks before requesting Wave 2 referral.

=== MẪU 3: EMAIL XIN REFERRAL ẤM BẰNG TIẾNG ANH (10.3 — TRƯỚC KHI NỘP TRÊN CỔNG) ===
Subject: Quick referral check — [Role Title] ([Job ID])
Hi [Name],
Hope your week is going well! I noticed [Company] is hiring for [Role Title] ([Job ID] - [official link]). I have NOT submitted on the portal yet so I wanted to check first whether you would feel comfortable referring me—totally fine if you are busy or prefer not to.
Short blurb you can paste if helpful:
"Minh is a DevOps and Node.js engineer who built and operates notes.example on Docker, nginx, and PostgreSQL, eliminated a 7-minute Alpine/glibc 502 outage with pre-push boot checks and 404 smoke tests, and runs a multi-provider LLM gateway with daily spend caps."
Thank you either way, and I will keep you posted on the outcome!

=== MẪU 4: DÀN Ý BÀI NÓI NHANH 5 PHÚT CHO KỸ SƯ HƯỚNG NỘI (10.4) ===
Slide 1 (0:45): Triệu chứng thật — "Build green, push green, swap green... yet API returned 502 for ~7 minutes."
Slide 2 (1:00): Kiến trúc 3 khối — Cloudflare -&gt; nginx -&gt; Docker Compose trên VPS 6 GB.
Slide 3 (1:15): Nguyên nhân gốc — Nhầm Dockerfile Alpine/musl với engine Prisma glibc.
Slide 4 (1:15): Chốt chặn đã thêm — Kiểm khởi động trước khi đẩy + smoke-test 404 + chốt SHA.
Slide 5 (0:45): Bài học chốt — "Green CI only proves it compiled; production safety starts at runtime verification."</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 (Lịch Đợt Ứng tuyển Nhiều Công ty):</strong> Mở rộng <code>04-solution-ladder-auditor.mjs</code> để đọc một tệp JSON gồm 4 công ty (2 công ty khu vực Bậc 2B + 2 hãng big tech Bậc 3) và tự động chặn bất kỳ hãng nào mà mốc cooldown bằng văn bản của recruiter vẫn nằm ở tương lai.</li>
  <li><strong>Thử thách 2 (Quét độ nhạy Đường ray B 36 tuần):</strong> Thêm vòng lặp quét giờ Đường ray B từ <code>3h/tuần</code> tới <code>16h/tuần</code> vào <code>03-solution-ladder-math.py</code> và in biểu đồ chữ ASCII chỉ ra đúng ngưỡng giờ khiến kiệt sức làm tổng giờ hiệu quả tụt ngược.</li>
  <li><strong>Thử thách 3 (Xuất bản bài Postmortem sạch NDA đầu tiên):</strong> Soạn một bài viết 800 chữ bằng tiếng Anh hoặc song ngữ về một sự cố thật chính bạn đã xử lý<code></code>, chạy qua <code>04-solution-ladder-auditor.mjs</code> tới khi đạt <code>PUBLISH_READY</code> rồi commit vào thư mục Mốc 10.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>.venv/bin/python chay/pvbt-10-5-lab/01-starter-ladder-math.py</code> và <code>node chay/pvbt-10-5-lab/02-starter-ladder-auditor.mjs</code> trên máy bạn để nhìn tận mắt cả 8 điểm mù của Chương 10.</li>
    <li>Chạy <code>.venv/bin/python chay/pvbt-10-5-lab/03-solution-ladder-math.py</code> và <code>node chay/pvbt-10-5-lab/04-solution-ladder-auditor.mjs</code>, kiểm tra cả hai đều in <code>OK 10/10 assertions passed</code>.</li>
    <li>Nhân bản <code>03-solution-ladder-math.py</code> với điểm 5 trục Bậc 2 trung thực của chính bạn (<code>[Coding, Sở hữu sản phẩm, Thiết kế/Vận hành, Tiếng Anh, Behavioral]</code>) để tìm ra một mắt xích yếu nhất đang chặn bậc tiếp theo — và xếp lịch luyện có giờ trên <code>/codelab</code> cùng kỹ năng yếu nhất đó.</li>
    <li>Tạo tệp <code>milestone10-pack.json</code> bằng cách chép khung JSON 22 khoá ở mục Mốc dự án 10 phía trên (hoặc chép <code>validSample</code> trong <code>chay/pvbt-10-5-lab/05-milestone10-validator.mjs</code>), rồi thay toàn bộ dữ liệu mẫu bằng Track đã đăng ký (A–E), ≥3 URL cổng tuyển dụng chính thức, ≥3 dòng Brag Doc sạch NDA, điểm 5 trục trung thực, đoạn chuyển tiếp referral 30–85 từ và ≥2 dàn ý bài sự cố thật của chính bạn.</li>
    <li>Chạy <code>node chay/pvbt-10-5-lab/05-milestone10-validator.mjs milestone10-pack.json</code> để kiểm tệp JSON của bạn (có thể chạy không tham số trước để xem tự kiểm <code>BROKEN SAMPLE</code> vs <code>VALID SAMPLE</code>), sửa mọi chốt chưa đạt tới khi lệnh thoát mã <code>0</code> và lưu output đạt vào thư mục Mốc 10 trong repo.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả hai script lời giải in <code>OK 10/10 assertions passed</code>, chạy <code>node chay/pvbt-10-5-lab/05-milestone10-validator.mjs milestone10-pack.json</code> in <code>PASS: 7/7 checks passed</code> (mã thoát <code>0</code>) không có rò NDA hay số người dùng bịa, và bạn nói rõ được trong 60 giây tiếng Anh mắt xích yếu nhất nào mình đang đóng trong 90 ngày tới.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dual-Track Schedule (Lịch Đường ray đôi)</span><span class="v">Chạy song song công việc chính 40h/tuần (Đường ray A) với 4–10h/tuần luyện phỏng vấn và xây hồ sơ (Đường ray B) bền vững không kiệt sức.</span></div>
  <div class="kv"><span class="k">NDA-Clean Brag Doc (Sổ Thành Tích sạch NDA)</span><span class="v">Nhật ký thành tích có số ghi hằng tuần đã loại sạch tên khách hàng, IP riêng, domain nội bộ, mã độc quyền và khoá bí mật.</span></div>
  <div class="kv"><span class="k">Weakest-Link Veto (Phủ quyết mắt xích yếu nhất)</span><span class="v">Quy tắc một trục cốt lõi dưới sàn (như Tiếng Anh hay chiều sâu thiết kế) sẽ chặn cả vòng phỏng vấn bất chấp điểm trung bình cao.</span></div>
  <div class="kv"><span class="k">Feature Factory (Xưởng tính năng)</span><span class="v">Đội chỉ đẩy nhanh ticket/giao diện mà thiếu code review thực chất, quyền sở hữu kiến trúc, theo dõi SLO và rút kinh nghiệm sau sự cố.</span></div>
  <div class="kv"><span class="k">Portal-Order Rule (Quy tắc thứ tự cổng)</span><span class="v">Xin giới thiệu nội bộ ấm trước khi tự nộp đơn trên cổng tuyển dụng để lời giới thiệu còn hợp lệ trong hệ thống ATS.</span></div>
  <div class="kv"><span class="k">Blameless Postmortem (Phân tích sau sự cố không đổ lỗi)</span><span class="v">Báo cáo dựa trên sự kiện sau một sự cố hệ thống hoặc buổi phỏng vấn trượt, tập trung sửa quy trình và vá lỗ hổng thay vì đổ lỗi cá nhân.</span></div>
  <div class="kv"><span class="k">Public Signal Index (Chỉ số tín hiệu công khai)</span><span class="v">Thước đo có suy hao theo độ mới và nhân hệ số đều đặn, chứng minh 12 tháng đóng góp đều thắng kiểu cày ô xanh 1 tháng cuối.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đi từ công ty outsourcing lên công ty sản phẩm khu vực và big tech là bậc thang nhiều năm có tính toán, không phải cú chạy nước rút kiệt sức: Đường ray B bền vững <code>6,5h/tuần</code> cho nhiều giờ hiệu quả hơn và đủ <code>36/36</code> bản ghi Brag Doc sạch NDA so với cú sập sau 5 tuần cày <code>24h/tuần</code>.</li>
  <li>Độ sẵn sàng Bậc 2 do mắt xích yếu nhất quyết định chứ không phải điểm trung bình — và lộ trình 36 tháng chủ đích (<code>depth=40,70</code>, <code>3</code> chu kỳ trọn) tích luỹ chiều sâu vượt xa nhảy việc mỗi 6 tháng (<code>24,30</code>, <code>0</code> chu kỳ) hay chui vào xưởng tính năng.</li>
  <li>Ở Bậc 3, luôn xin referral ấm <em>trước</em> khi tự nộp cho 1–2 Job ID cụ thể, chỉ kiểm thời gian chờ nộp lại qua cổng chính thức hoặc văn bản của recruiter, và viết postmortem 48 giờ không đổ lỗi sau khi trượt để nâng xác suất đỗ từ <code>44,86%</code> lên <code>68,43%</code> trong mô hình tổng hợp.</li>
  <li>12 tháng đều đặn đóng góp PR mã nguồn mở nhỏ và bài viết sự cố sạch NDA từ hệ thống thật mạnh gấp hơn <code>6 lần</code> kiểu cày ô xanh 1 tháng cuối — mà không cần bịa số người dùng hay làm lộ bí mật.</li>
  <li>Bảo vệ sự nghiệp bằng các rào chắn bảo mật cứng: tuyệt đối không đưa mã khách hàng lên GitHub cá nhân hay Shadow AI, tách hộp cát dev/prod và cô lập repo nguồn mở/bài test lạ trong máy ảo VM.</li>
  <li>Hoàn thành Mốc dự án 10 (<code>PASS: 7/7 checks passed</code>) nối thẳng chiến lược dài hạn của bạn vào 4 buổi mô phỏng phỏng vấn có chấm điểm ở Chương 11.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Quy trình tuyển dụng (How We Hire)</span><span class="lc-sub">Trang chính thức giải thích các vòng tuyển, quy trình ứng tuyển và cách đánh giá theo Leadership Principles của Amazon.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — Cách Google tuyển dụng (How We Hire)</span><span class="lc-sub">Hướng dẫn chính thức về phỏng vấn chuẩn hoá, hội đồng tuyển dụng (hiring committee) và ghép đội của Google.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Gợi ý phỏng vấn (Hiring Tips)</span><span class="lc-sub">Tài liệu chính thức về tư duy cầu tiến (growth mindset) và cách chuẩn bị cho các vòng tuyển tại Microsoft.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.vn/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers — Cổng tuyển dụng Việt Nam</span><span class="lc-sub">Trang chính thức của Shopee tại Việt Nam cho các vị trí kỹ sư sản phẩm backend, DevOps và AI.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers — Cổng tuyển dụng Singapore</span><span class="lc-sub">Trang chính thức của Shopee Singapore cho các đội kỹ thuật khu vực và lộ trình phát triển xuyên biên giới.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grab Careers — Cổng tuyển dụng chính thức</span><span class="lc-sub">Trang chính thức của Grab cập nhật các đội kỹ thuật tại Việt Nam, Singapore và khu vực Đông Nam Á.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Văn hoá Postmortem không đổ lỗi</span><span class="lc-sub">Tài liệu chuẩn mực về postmortem không đổ lỗi — nền tảng cho cả bài viết sự cố lẫn tự phân tích sau khi trượt phỏng vấn.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Postmortem chính thức của GitLab — Sự cố CSDL 31/01/2017</span><span class="lc-sub">Ví dụ mẫu mực có thật về việc công bố báo cáo sự cố minh bạch, không đổ lỗi giúp xây uy tín kỹ thuật toàn cầu.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">PyPI Security Blog — Phân tích sự cố Ultralytics (12/2024)</span><span class="lc-sub">Báo cáo sự cố chuỗi cung ứng chính thức giải thích vì sao mọi repo nguồn mở lạ phải chạy trong máy ảo VM cô lập.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">GitHub — System Design Primer</span><span class="lc-sub">Kho mã nguồn mở tham chiếu mẫu về cấu trúc README sạch, quy chuẩn đóng góp và chiều sâu tài liệu hệ thống.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.6 — Chapter 10 quiz|||10.6 — Kiểm tra Chương 10",
      slug: "pvbt-10-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 10: Sổ Thành Tích thứ Sáu, bộ lọc sạch NDA và lộ trình 12 tháng Đường ray đôi ở công ty outsourcing (10.1); phân biệt đội sản phẩm thật với xưởng tính năng, chốt mắt xích yếu nhất Bậc 2 và mô hình thời điểm chuyển việc 48 tháng (10.2); chiến dịch Bậc 3, Gói Hồ Sơ giới thiệu nội bộ 30 giây, thời gian chờ nộp lại theo trang chính thức và postmortem cá nhân kèm toán xác suất (10.3); tích luỹ mã nguồn mở nhỏ mà đều 24 tháng, viết bài sự cố sạch NDA, dự án cá nhân có người dùng thật và bậc thang bài nói cho kỹ sư hướng nội (10.4).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.6 · Chapter 10 Quiz</span>
<h2>Check whether you can climb the multi-year ladder from an outsourcing firm to product companies and big tech with verifiable evidence</h2>
<p class="lead">Eight scenario-based questions covering all four teaching lessons of Chapter 10 in exact order: treating Step 1 at an outsourcing firm as Base Camp 1 with Friday Brag Docs, NDA-safe scrubbing, paid work-hour language reps, and a sustainable 12-month Dual-Track cadence (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">10.1</a>); vetting real product teams versus feature factories, passing the Step-2 Weakest-Link Gate for Vietnamese product companies and Shopee/Grab, and timing moves across a 48-month compounding horizon (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">10.2</a>); running sequenced Step-3 waves with 30-second third-person Referral Dossiers, verifying cooling-off rules strictly on official portals, and turning rejection into a Blameless Personal Postmortem backed by multi-attempt probability (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">10.3</a>); and building a compounding 24-month public track record through small steady open-source PRs, NDA-safe incident write-ups, living personal projects with a hard safety boundary, and an introvert-friendly tech-talk ladder (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">10.4</a>). Take this 12-minute check from memory before completing <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-5-lab">Lab 10</a> and entering the full mock loops in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-1-mock-coding">Chapter 11</a>.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-1-mo-hinh-hop-dong">Agile Teamwork 9.1 &mdash; Outsourcing Contract Models</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-7-bao-cao-hourensou">9.7 &mdash; Daily Reports &amp; Hourensou</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">10.1 &mdash; NDA Boundaries</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">5.4 &mdash; Team Postmortems</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt">Technical English at Work 8.5 &mdash; Outsourcing OJT Interview</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-1-2-loi-issue">1.2 &mdash; Bug Reports &amp; GitHub Issues</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">IT Interview Prep 1.3 &mdash; GitHub Portfolio Basics</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-4-linkedin">1.4 &mdash; Student LinkedIn Networking</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-9-2-sau-phong-van">9.2 &mdash; Post-Interview Follow-Up</a>, <a href="/courses/git/learn?lessonSlug=git-15-4-dong-gop-ma-nguon-mo">Git 15.4 &mdash; First Open-Source PR</a>, and <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Self-Upgrade 3.4 &mdash; Evidence-Based Confidence</a>: foundational outsourcing workflows, basic NDA rules, OJT interview mechanics, Git fork/PR mechanics, and basic LinkedIn/GitHub profiles. This quiz does not re-test those basics &mdash; it tests the multi-year career ladder strategy unique to Chapter 10. All scoring rubrics, readiness thresholds, cooling-off windows, and simulation numbers in these scenarios are <strong>synthetic teaching models</strong>, never official company hiring cutoffs or fixed policy promises. Aim for at least <strong>7/8</strong>; revisit any linked lesson where you hesitate.</p></div>

<h3>Self-check before you start</h3>
<p>Run this six-point pre-flight check from memory before clicking Start &mdash; just like inspecting your base-camp gear, route timing, and safety ropes before a multi-stage climb:</p>
<ul>
  <li><strong>I can harvest NDA-safe weekly proof and sustain a 12-month Dual-Track routine at Step 1 (10.1):</strong> rewrite vague team tasks into measurable solo bullets with zero client names, private IPs, or internal URLs, turn paid work hours into daily English/Japanese practice, and protect a steady weekly study pace without burning out.</li>
  <li><strong>I can tell real product teams from feature factories and spot my weakest bottleneck for Step 2 (10.2):</strong> use reverse-interview questions on telemetry, SLOs, RFCs, and postmortems to verify real ownership, fix my lowest readiness axis instead of relying on an average, and check regional roles and visa rules strictly on official portals.</li>
  <li><strong>I can time career moves across a multi-year horizon without ethical shortcuts (10.2):</strong> wait to finish full design&ndash;ship&ndash;operate cycles instead of hopping impulsively or staying flat too long, prepare discreetly on personal hardware after hours, and stay alert against untrusted recruiter test repositories.</li>
  <li><strong>I can run sequenced Step-3 waves and send a 30-second third-person Referral Dossier (10.3):</strong> prioritize warm former teammates over cold strangers, check portal referral order before applying cold, narrow to one or two matched official Job IDs with verifiable proof and an easy opt-out, and refuse paid-referral brokers.</li>
  <li><strong>I can verify cooling-off windows officially and turn rejection into a Blameless Personal Postmortem (10.3):</strong> confirm re-apply timelines directly with recruiters or official portals instead of trusting forum rumors or using duplicate emails, isolate the exact failing layer within 48 hours, and close measurable gaps before trying again.</li>
  <li><strong>I can compound a safe public track record across open source, incident writing, live projects, and short talks (10.4):</strong> build steady high-signal contributions instead of noisy typo bursts, audit public write-ups for both zero NDA/secret leaks and real technical depth, keep strict dev/prod secret isolation on living projects without faking user numbers, and climb the introvert-friendly talk ladder step by step.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; the two mistakes learners make most often across Chapter 10 questions.</strong> First, optimizing for noisy vanity shortcuts instead of compounding engineering proof: rushing an impulsive jump at Month 5 before finishing one full design&ndash;ship&ndash;operate cycle, grinding 20 hours/week until burning out at Week 6, spraying 10+ cold requisitions or buying paid referrals, farming green GitHub squares with typo PRs, or inflating fake user counts on a weekend tutorial clone. Second, violating security, NDA, or official-process boundaries while trying to look impressive: leaving a client name, private IP, or internal Jira URL in a Brag Doc or public blog post, pasting proprietary code into public AI tools, keeping production R2/API keys in local dev setups, trusting forum rumors about fixed cooling-off periods, or creating a second email to bypass a waiting window. On a multi-year climb to big tech, steady verifiable depth and strict integrity always compound faster than shortcuts.</p></div>

<h3>Chapter 10 map &mdash; what these 8 questions test</h3>
<p>The eight questions follow Chapter 10 in exact lesson order &mdash; two scenario-based questions per teaching lesson across Lessons 10.1, 10.2, 10.3, and 10.4:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Q1 · 10.1 (Part 1)</span><span class="lz-t">Brag Doc &amp; Hard NDA Gate</span><span class="lz-d"><code>N = 0 &rarr; 0.00/10</code>, catching <code>BULLET-1-NDA-LEAK</code> (4 issues) and <code>BULLET-2-VAGUE</code>, turning work into <code>SAFE_AND_STRONG</code> proof.</span></div>
  <div class="lz-step"><span class="lz-k">Q2 · 10.1 (Part 2)</span><span class="lz-t">Work-Hour EN/JP &amp; Dual-Track</span><span class="lz-d">5 paid language touchpoints, EN vs JP branch, and <code>Plan C (6.5h/wk &rarr; 312h, 48 logs)</code> beating <code>Plan B</code> burnout (<code>6/48</code> wks).</span></div>
  <div class="lz-step"><span class="lz-k">Q3 · 10.2 (Part 1)</span><span class="lz-t">Product Vetting &amp; Weakest Link</span><span class="lz-d">Real product team vs feature factory, <code>P1 (6.97, EN=3.5)</code> blocked vs <code>P2 (6.75)</code> ready, and official Shopee/Grab/MOM portals.</span></div>
  <div class="lz-step"><span class="lz-k">Q4 · 10.2 (Part 2)</span><span class="lz-t">Move Timing &amp; 48m Compounding</span><span class="lz-d"><code>Case A..D</code> timing gates, <code>Plan C (57.44, 3 cycles)</code> beating 6m hopping (<code>32.40</code>) &amp; flat 48m (<code>26.55</code>), plus ethical switching.</span></div>
  <div class="lz-step"><span class="lz-k">Q5 · 10.3 (Part 1)</span><span class="lz-t">Step-3 Waves &amp; 30s Dossier</span><span class="lz-d">Warm Tier-4 teammates, portal order before cold apply, <code>1&ndash;2</code> Job IDs, <code>30&ndash;85w</code> third-person blurb (<code>PKT-3/4</code> vs <code>PKT-1</code>), no paid brokers.</span></div>
  <div class="lz-step"><span class="lz-k">Q6 · 10.3 (Part 2)</span><span class="lz-t">Cooldowns &amp; Re-apply Math</span><span class="lz-d">Official portals over forum rumors (<code>Target-C</code>), 48h blameless postmortem, and gap-fix <code>74.00%</code> vs blind re-apply <code>48.80%</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Q7 · 10.4 (Part 1)</span><span class="lz-t">24m OSS &amp; Safe Incident Posts</span><span class="lz-d"><code>Plan D (46.26, 24/24m)</code> vs typo burst (<code>0.08</code>), blocking <code>DRAFT-1-LEAK</code> &amp; <code>DRAFT-2-FLUFF</code>, approving <code>DRAFT-3-NOTES-502</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Q8 · 10.4 (Part 2)</span><span class="lz-t">Live Projects &amp; Talk Ladder</span><span class="lz-d">Hard safety gate blocking <code>P3 (6.60 &rarr; FIX_SAFETY_FIRST)</code> vs <code>P4/P5</code>, no fake user numbers, and 4-rung introvert talk ladder.</span></div>
</div>

<p>Quick visual recap of the four Chapter 10 pillars:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Step 1 &mdash; Outsourcing Base Camp (10.1)</span><span class="lz-v">Harvest NDA-safe weekly metrics every Friday, practice English/Japanese inside 40 paid work hours, and sustain 6&ndash;7h/week on Track B.</span></div>
  <div class="lz-layer"><span class="lz-k">Step 2 &mdash; Product &amp; Regional Springboard (10.2)</span><span class="lz-v">Vet real product ownership, clear the Weakest-Link Gate across all five axes, and move only after completing full ship&ndash;operate cycles.</span></div>
  <div class="lz-layer"><span class="lz-k">Step 3 &mdash; Big Tech Campaigns (10.3)</span><span class="lz-v">Sequence targeted waves, respect portal order with 30-second third-person Referral Dossiers, verify cooldowns officially, and run blameless postmortems.</span></div>
  <div class="lz-layer"><span class="lz-k">Cross-Step Lever &mdash; Public Track Record (10.4)</span><span class="lz-v">Compound small steady OSS contributions, NDA-safe incident write-ups, safe living projects, and progressive lightning talks over 24+ months.</span></div>
</div>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs &mdash; How We Hire (Official)</span><span class="lc-sub">Official reference for application waves, role matching, Leadership Principles evidence, and verified hiring policies.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">How Google Hires &mdash; Official Hiring Process</span><span class="lc-sub">Official guide on standardized evaluation, structured loops, team matching, and re-applying with stronger evidence.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers Singapore &mdash; Official Portal</span><span class="lc-sub">Official portal for regional Step-2B engineering roles, requirements, and Singapore office opportunities.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">🚗</span>
  <span class="lc-body"><span class="lc-title">Grab Careers &mdash; Official Portal</span><span class="lc-sub">Official portal for Vietnam and Singapore product engineering, SRE, and ML/AI roles across Southeast Asia.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Postmortem Culture (Official)</span><span class="lc-sub">The official blameless postmortem framework applied both to production reliability and to learning systematically from interview rejections.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">GitLab.com &mdash; Postmortem of Database Outage of January 31, 2017 (Official)</span><span class="lc-sub">Benchmark public blameless incident write-up showing transparent timeline, root cause, and measurable guardrails without leaking sensitive secrets.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.6 · Kiểm tra Chương 10</span>
<h2>Kiểm tra xem bạn đã nắm vững chiến lược leo bậc thang nhiều năm từ công ty outsourcing tới công ty sản phẩm và big tech bằng bằng chứng kiểm chứng được chưa</h2>
<p class="lead">Tám câu hỏi tình huống phủ trọn cả bốn bài dạy của Chương 10 theo đúng thứ tự: biến Bậc 1 ở công ty outsourcing thành Trạm cơ sở 1 với Sổ Thành Tích mỗi thứ Sáu, chốt chặn sạch NDA, năm điểm chạm ngoại ngữ ngay trong giờ làm và lộ trình 12 tháng Đường ray đôi bền vững (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Bài 10.1</a>); phân biệt đội sản phẩm thật với xưởng tính năng, vượt chốt mắt xích yếu nhất Bậc 2 cho công ty sản phẩm Việt Nam cùng Shopee/Grab, và chọn thời điểm chuyển việc trên trục tích luỹ 48 tháng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Bài 10.2</a>); triển khai chiến dịch Bậc 3 chia đợt bằng Gói Hồ Sơ giới thiệu nội bộ 30 giây viết ngôi thứ ba, kiểm thời gian chờ nộp lại hoàn toàn theo trang chính thức và biến lần trượt thành Postmortem cá nhân không đổ lỗi gắn bài toán xác suất nhiều lượt (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Bài 10.3</a>); và tích luỹ hồ sơ công khai 24 tháng qua đóng góp mã nguồn mở nhỏ mà đều, bài viết sự cố sạch NDA, dự án cá nhân đang sống có chốt an toàn và bậc thang bài nói cho kỹ sư hướng nội (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">Bài 10.4</a>). Hãy tự làm bằng trí nhớ trong 12 phút trước khi hoàn tất <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-5-lab">Lab 10</a> và bước vào chuỗi buổi phỏng vấn thử trọn vẹn ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-1-mock-coding">Chương 11</a>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-1-mo-hinh-hop-dong">Agile Teamwork 9.1 &mdash; Mô hình hợp đồng outsourcing</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-7-bao-cao-hourensou">9.7 &mdash; Báo cáo ngày/tuần &amp; Hourensou</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">10.1 &mdash; Ranh giới NDA</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">5.4 &mdash; Báo cáo sau sự cố nhóm</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt">Tiếng Anh kỹ thuật đi làm 8.5 &mdash; Phỏng vấn OJT</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-1-2-loi-issue">1.2 &mdash; Báo lỗi &amp; Issue GitHub</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">IT Interview Prep 1.3 &mdash; Hồ sơ GitHub nền tảng</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-4-linkedin">1.4 &mdash; Kết nối LinkedIn cho sinh viên</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-9-2-sau-phong-van">9.2 &mdash; Theo dõi sau phỏng vấn</a>, <a href="/courses/git/learn?lessonSlug=git-15-4-dong-gop-ma-nguon-mo">Git 15.4 &mdash; Đóng góp mã nguồn mở lần đầu</a> và <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Nâng cấp bản thân 3.4 &mdash; Tự tin xây từ bằng chứng</a>: quy trình outsourcing cơ bản, luật NDA nền, cách thi OJT, thao tác fork/PR và dựng hồ sơ GitHub/LinkedIn bước đầu. Bài kiểm tra này không hỏi lại phần nền đó mà kiểm tra trọn chiến lược bậc thang nhiều năm đặc thù của Chương 10. Mọi công thức chấm điểm, ngưỡng sẵn sàng, mốc ngày chờ và con số mô phỏng trong đề đều là <strong>mô hình giảng dạy tổng hợp</strong>, không phải điểm sàn hay quy định cố định của bất kỳ công ty nào. Hãy nhắm tối thiểu <strong>7/8</strong>; phân vân câu nào thì mở đúng bài đã gắn link ôn lại.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<p>Trước khi bấm Bắt đầu, tự rà nhanh sáu gạch đầu dòng dưới đây &mdash; giống kiểm dây an toàn, hành trang từng trạm nghỉ và cửa sổ thời tiết trước hành trình leo núi nhiều chặng:</p>
<ul>
  <li><strong>Tôi làm được &mdash; thu hoạch bằng chứng sạch NDA hằng tuần và giữ nhịp Đường ray đôi 12 tháng ở Bậc 1 (10.1):</strong> viết lại việc nhóm mơ hồ thành dòng thành tích cá nhân có số đo trước&ndash;sau mà không lọt tên khách, IP riêng hay link nội bộ, tận dụng giờ làm việc để luyện tiếng Anh/Nhật mỗi ngày và giữ nhịp ôn tập đều đặn tránh kiệt sức.</li>
  <li><strong>Tôi làm được &mdash; phân biệt đội sản phẩm thật với xưởng tính năng và gỡ mắt xích yếu nhất cho Bậc 2 (10.2):</strong> dùng câu hỏi lọc ngược về chỉ số vận hành, SLO, RFC và postmortem để kiểm chứng quyền sở hữu thật, ưu tiên kéo trục yếu nhất thay vì ỷ vào điểm trung bình, và tra vị trí khu vực cùng quy định visa hoàn toàn trên trang chính thức.</li>
  <li><strong>Tôi làm được &mdash; chọn đúng thời điểm chuyển việc trên tầm nhìn nhiều năm và giữ sạch đạo đức nghề (10.2):</strong> kiên nhẫn đi hết các chu kỳ thiết kế&ndash;phát hành&ndash;vận hành trọn vòng thay vì nhảy việc vội hay ngồi im quá lâu, ôn tập kín đáo ngoài giờ trên máy cá nhân và cảnh giác trước các kho bài test đáng ngờ.</li>
  <li><strong>Tôi làm được &mdash; triển khai chiến dịch Bậc 3 chia đợt và gửi Gói Hồ Sơ giới thiệu nội bộ 30 giây (10.3):</strong> ưu tiên đồng đội cũ hiểu rõ năng lực thay vì nhắn lạnh người lạ, kiểm thứ tự cổng trước khi tự nộp lạnh, chốt gọn một đến hai mã Job ID chính thức kèm bằng chứng kiểm chứng được cùng lối từ chối thoải mái và tránh xa dịch vụ mua referral.</li>
  <li><strong>Tôi làm được &mdash; kiểm thời gian chờ nộp lại trên nguồn chính thức và biến lần trượt thành Postmortem cá nhân không đổ lỗi (10.3):</strong> xác minh mốc nộp lại với recruiter hoặc trang tuyển dụng chính thức thay vì tin lời đồn hay lập email phụ, khoanh đúng tầng lỗi trong 48 giờ và chạy kế hoạch vá lỗ hổng đo được trước khi quay lại.</li>
  <li><strong>Tôi làm được &mdash; tích luỹ hồ sơ công khai an toàn qua mã nguồn mở, bài viết sự cố, dự án thật và bài nói ngắn (10.4):</strong> duy trì đóng góp nhỏ mà đều thay vì cày PR sửa chính tả ồn ào, rà bài viết công khai vừa sạch NDA/bí mật vừa đủ chiều sâu kỹ thuật, tách chặt bí mật dev/prod trên dự án đang sống mà không bịa số người dùng và tập nói tăng dần theo bậc thang cho người hướng nội.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; hai lỗi học viên hay chọn nhầm nhất trong bài kiểm tra Chương 10.</strong> Thứ nhất là chạy theo đường tắt tạo cảm giác nhanh thay vì tích luỹ bằng chứng kỹ thuật thật: vội nhảy việc ở Tháng 5 trước khi kịp đi hết một chu kỳ thiết kế&ndash;phát hành&ndash;vận hành, cày 20 giờ/tuần rồi gãy sức ngay Tuần 6, rải 10+ đơn lạnh hoặc mua dịch vụ referral, cày ô xanh GitHub bằng PR sửa lỗi chính tả, hay bịa số lượng người dùng giả cho một dự án chép tutorial cuối tuần. Thứ hai là đánh đổi ranh giới bảo mật, NDA hoặc quy định chính thức chỉ để trông ấn tượng hơn: để lọt tên khách hàng, IP nội bộ hoặc URL Jira nội bộ trong Sổ Thành Tích hay bài blog công khai, dán mã khách hàng vào công cụ AI công cộng, dùng chung khoá R2/API production trên máy dev cá nhân, tin lời đồn diễn đàn về mốc chờ nộp lại cố định, hoặc tạo email phụ né thời gian chờ. Trên chặng leo nhiều năm tới big tech, chiều sâu tích luỹ đều và kỷ luật trung thực luôn thắng mọi đường tắt.</p></div>

<h3>Mạch Chương 10 &mdash; tám câu hỏi kiểm tra những gì</h3>
<p>Tám câu hỏi đi đúng theo thứ tự các bài dạy Chương 10 &mdash; mỗi bài dạy hai câu tình huống phủ trọn các mô hình, chốt chặn và bài học thực tế từ Bài 10.1 đến Bài 10.4:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Câu 1 · 10.1 (Phần 1)</span><span class="lz-t">Sổ Thành Tích &amp; Chốt NDA</span><span class="lz-d">Chốt <code>N = 0 &rarr; 0,00/10</code>, bắt <code>BULLET-1-NDA-LEAK</code> (4 lỗi) &amp; <code>BULLET-2-VAGUE</code>, biến việc làm thành dòng <code>SAFE_AND_STRONG</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 2 · 10.1 (Phần 2)</span><span class="lz-t">Ngoại ngữ giờ làm &amp; Ray đôi</span><span class="lz-d">5 điểm chạm trong giờ làm, nhánh Anh vs Nhật, và <code>Plan C (6,5h/tuần &rarr; 312h, 48 bản ghi)</code> thắng <code>Plan B</code> kiệt sức (<code>6/48</code> tuần).</span></div>
  <div class="lz-step"><span class="lz-k">Câu 3 · 10.2 (Phần 1)</span><span class="lz-t">Soi đội sản phẩm &amp; Mắt xích yếu</span><span class="lz-d">Đội sản phẩm thật vs xưởng tính năng, <code>P1 (6,97, EN=3,5)</code> bị chặn vs <code>P2 (6,75)</code> đạt, và cổng chính thức Shopee/Grab/MOM.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 4 · 10.2 (Phần 2)</span><span class="lz-t">Thời điểm chuyển &amp; Tích luỹ 48th</span><span class="lz-d">Cổng <code>Case A..D</code>, <code>Plan C (57,44, 3 chu kỳ)</code> thắng nhảy 6 tháng (<code>32,40</code>) &amp; ngồi im 48 tháng (<code>26,55</code>), cùng đạo đức chuyển việc.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 5 · 10.3 (Phần 1)</span><span class="lz-t">Chia đợt Bậc 3 &amp; Hồ sơ 30s</span><span class="lz-d">Ưu tiên đồng đội cũ Tầng 4, thứ tự cổng trước khi nộp lạnh, <code>1&ndash;2</code> Job ID, đoạn ngôi thứ ba <code>30&ndash;85 từ</code> (<code>PKT-3/4</code> vs <code>PKT-1</code>), cấm mua referral.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 6 · 10.3 (Phần 2)</span><span class="lz-t">Cooldown chính thức &amp; Toán nộp lại</span><span class="lz-d">Trang chính thức thay lời đồn (<code>Target-C</code>), postmortem không đổ lỗi 48h, và vá lỗ hổng <code>74,00%</code> vượt nộp mù <code>48,80%</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 7 · 10.4 (Phần 1)</span><span class="lz-t">OSS 24 tháng &amp; Viết bài sạch NDA</span><span class="lz-d"><code>Plan D (46,26, 24/24th)</code> vs sửa chính tả 1 tuần (<code>0,08</code>), chặn <code>DRAFT-1-LEAK</code> &amp; <code>DRAFT-2-FLUFF</code>, duyệt <code>DRAFT-3-NOTES-502</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 8 · 10.4 (Phần 2)</span><span class="lz-t">Dự án sống &amp; Bậc thang bài nói</span><span class="lz-d">Chốt an toàn chặn <code>P3 (6,60 &rarr; FIX_SAFETY_FIRST)</code> vs <code>P4/P5</code>, cấm bịa số người dùng, và 4 nấc luyện nói cho người hướng nội.</span></div>
</div>

<p>Nhìn nhanh bốn trụ cột của Chương 10:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 &mdash; Trạm cơ sở công ty outsourcing (10.1)</span><span class="lz-v">Thu hoạch số liệu sạch NDA mỗi chiều thứ Sáu, luyện tiếng Anh/Nhật ngay trong 40 giờ làm việc, và duy trì 6&ndash;7 giờ/tuần ở Đường ray B.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 &mdash; Công ty sản phẩm &amp; Bàn đạp khu vực (10.2)</span><span class="lz-v">Lọc ngược quyền sở hữu sản phẩm thật, vượt chốt mắt xích yếu nhất trên cả 5 trục, và chỉ chuyển khi đã đi hết ít nhất một chu kỳ trọn vòng.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 &mdash; Chiến dịch Big Tech (10.3)</span><span class="lz-v">Chia đợt có tính toán, giữ đúng thứ tự cổng cùng Gói Hồ Sơ 30 giây ngôi thứ ba, kiểm cooldown theo nguồn chính thức và viết postmortem sau mỗi lần trượt.</span></div>
  <div class="lz-layer"><span class="lz-k">Đòn bẩy xuyên bậc &mdash; Hồ sơ công khai (10.4)</span><span class="lz-v">Tích luỹ đóng góp OSS nhỏ mà đều, bài viết sự cố sạch NDA, dự án cá nhân an toàn đang sống và bài nói ngắn tăng dần qua 24+ tháng.</span></div>
</div>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs &mdash; Quy trình tuyển dụng chính thức (How We Hire)</span><span class="lc-sub">Nguồn chính thức về các bước nộp đơn, khớp vai trò, bằng chứng theo Leadership Principles và quy định tuyển dụng hiện hành.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">How Google Hires &mdash; Quy trình tuyển dụng chính thức</span><span class="lc-sub">Hướng dẫn chính thức về đánh giá chuẩn hoá, các vòng phỏng vấn, ghép đội và nộp lại khi hồ sơ đã mạnh hơn.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers Singapore &mdash; Cổng tuyển dụng chính thức</span><span class="lc-sub">Trang chính thức cho các vị trí kỹ sư khu vực Bậc 2B, yêu cầu kỹ thuật và cơ hội văn phòng Singapore.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">🚗</span>
  <span class="lc-body"><span class="lc-title">Grab Careers &mdash; Cổng tuyển dụng chính thức</span><span class="lc-sub">Trang chính thức cho các vị trí kỹ sư sản phẩm, SRE và ML/AI tại Việt Nam, Singapore và Đông Nam Á.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Văn hoá Postmortem không đổ lỗi (Chính thức)</span><span class="lc-sub">Khung postmortem không đổ lỗi chính thức áp dụng được cho cả độ tin cậy hệ thống lẫn rút kinh nghiệm có hệ thống sau mỗi lần trượt phỏng vấn.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">GitLab.com &mdash; Postmortem sự cố cơ sở dữ liệu ngày 31/01/2017 (Chính thức)</span><span class="lc-sub">Bài viết sự cố công khai chuẩn mực thể hiện dòng thời gian minh bạch, nguyên nhân gốc và chốt chặn đo được mà không lộ bí mật nhạy cảm.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In Lesson 10.1 (synthetic teaching models, not official company cutoffs), you treat your internship and first year as Base Camp 1 and log achievements every Friday. Demo 1 scores bullets via S = 0.25A + 0.30M + 0.25O + 0.20N (where A = Action clarity, M = Metric before/after, O = Ownership, N = NDA safety) when N > 0, with a hard NDA gate forcing S = 0.00/10 whenever N = 0 (hand-check: weak passive bullet = 3.00/10, strong NDA-safe bullet = 8.95/10, NDA-leaking bullet with 9/9/9 impact = 0.00/10; 12 synthetic weeks yield 7/12 CV-ready bullets >= 8.0, mean 7.98/10). Demo 2 flags BULLET-1-NDA-LEAK as BLOCK_NDA (4 issues: private IP 10.12.4.9, internal domain jira.pacific.internal, named client Pacific Retail, internal tracker URL) and BULLET-2-VAGUE-INTERN as NEEDS_EDIT (3 issues: WEAK_PASSIVE_VERB, MISSING_METRIC, GROUP_PRONOUN_ONLY), while approving BULLET-3-STRONG-CI (multi-stage Dockerfile caching cutting CI build 9.5 -> 3.8 min across 14 PRs/wk) and BULLET-4-STRONG-OPS (pre-push check + 8-endpoint smoke test catching glibc/musl mismatches, inspired by notes.example's 10/03/2026 502 incident). During Week 7 of OJT, you fix a slow CI Dockerfile for a foreign retail client. How should you record it in your Friday Brag Doc?|||Trong Bài 10.1 (mô hình giảng dạy tổng hợp, không phải chuẩn chấm chính thức của công ty nào), bạn coi kỳ OJT và năm đầu ở công ty outsourcing là Trạm cơ sở 1 và ghi lại thành tích mỗi chiều thứ Sáu. Demo 1 chấm dòng thành tích theo S = 0,25A + 0,30M + 0,25O + 0,20N (với A = hành động rõ, M = số đo trước–sau, O = sở hữu cá nhân, N = an toàn NDA) khi N > 0, kèm chốt cứng NDA ép S = 0,00/10 hễ N = 0 (kiểm tay: dòng thụ động = 3,00/10, dòng mạnh sạch NDA = 8,95/10, dòng lộ NDA dù ba trục tác động đạt 9/9/9 vẫn = 0,00/10; 12 tuần tổng hợp ra 7/12 dòng đạt chuẩn CV >= 8,0, trung bình 7,98/10). Demo 2 chặn BULLET-1-NDA-LEAK với BLOCK_NDA (4 lỗi: IP riêng 10.12.4.9, domain nội bộ jira.pacific.internal, tên khách Pacific Retail, URL tracker nội bộ) và gắn NEEDS_EDIT cho BULLET-2-VAGUE-INTERN (3 lỗi: WEAK_PASSIVE_VERB, MISSING_METRIC, GROUP_PRONOUN_ONLY), còn duyệt BULLET-3-STRONG-CI (tối ưu cache multi-stage Dockerfile giảm thời gian build CI từ 9,5 xuống 3,8 phút trên 14 PR/tuần) và BULLET-4-STRONG-OPS (chốt kiểm trước đẩy + smoke test 8 endpoint bắt lỗi lệch glibc/musl, lấy cảm hứng từ sự cố 502 ngày 10/03/2026 trên notes.example). Ở Tuần 7 OJT, bạn vừa tối ưu một Dockerfile CI chạy chậm cho khách bán lẻ nước ngoài. Bạn nên ghi gì vào Sổ Thành Tích thứ Sáu?",
            "options": [
              "Paste the client name, internal Jira link, and staging server IP 10.12.4.9 straight into your public CV and upload the refactored client Dockerfile to your personal GitHub so big-tech recruiters can verify your exact work|||Dán thẳng tên khách hàng, đường link Jira nội bộ và IP staging 10.12.4.9 vào CV công khai rồi đẩy tệp Dockerfile của khách lên GitHub cá nhân để recruiter big tech đối chiếu tận mắt",
              "Write one short line saying 'Assisted our team with Dockerfiles and backend tasks during internship' without recording timing numbers, because waiting until month 12 to reconstruct metrics from memory is simpler|||Chỉ ghi một dòng ngắn 'Hỗ trợ nhóm làm Dockerfile và các tác vụ backend trong kỳ thực tập' không cần đo thời gian, vì đợi tới tháng 12 rồi nhớ lại số liệu sau sẽ đỡ tốn công hơn",
              "Log your concrete solo action and real before/after measurement (e.g., build time and weekly PR volume) while stripping all client names, internal hosts, private IPs, and proprietary code so the bullet stays 100% NDA-safe|||Ghi rõ hành động trực tiếp của riêng bạn kèm số đo trước/sau có thật (như thời gian build và lượng PR mỗi tuần) đồng thời xoá sạch tên khách, host nội bộ, IP riêng và mã nguồn độc quyền để dòng thành tích sạch NDA 100%",
              "Skip documenting Step-1 outsourcing work altogether because regional and big-tech recruiters automatically ignore outsourcing experience regardless of engineering metrics or operational discipline|||Bỏ luôn việc ghi chép thành tích ở Bậc 1 outsourcing vì nhà tuyển dụng công ty khu vực và big tech mặc định bỏ qua kinh nghiệm tại công ty outsourcing bất chấp số liệu kỹ thuật hay kỷ luật vận hành"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Lesson 10.1 shows that Step 1 at an outsourcing firm builds strong engineering signals (delivery discipline, enterprise CI/CD, cross-border communication) ONLY when you capture verifiable weekly evidence while strictly obeying NDA boundaries. Enforcing the hard NDA gate (removing client names, internal tracker URLs, private IPs, and proprietary code — avoiding BLOCK_NDA like BULLET-1) while replacing passive group verbs with your concrete action and real before/after metrics (like BULLET-3-STRONG-CI and BULLET-4-STRONG-OPS) turns weekly work into high-signal CV and STAR material. A is the most tempting trap for eager interns who think including exact client names, server IPs, or client Dockerfiles on personal GitHub makes proof 'more authentic' — in reality it violates NDA and triggers an instant trust red flag (0.00/10 hard gate).|||C đúng: Bài 10.1 chỉ rõ Bậc 1 ở công ty outsourcing tạo ra tín hiệu kỹ thuật rất tốt (kỷ luật giao hàng, CI/CD doanh nghiệp, giao tiếp xuyên biên giới) CHỈ KHI bạn thu hoạch bằng chứng đo được mỗi tuần trong khi giữ chặt ranh giới NDA. Áp chốt cứng NDA (xoá tên khách, URL tracker nội bộ, IP riêng và mã độc quyền — tránh cờ BLOCK_NDA như BULLET-1) đồng thời thay động từ bị động ăn theo nhóm bằng hành động riêng kèm số đo trước/sau có thật (như BULLET-3-STRONG-CI và BULLET-4-STRONG-OPS) sẽ biến việc hằng ngày thành vốn CV và chuyện STAR sắc nét. A là bẫy hấp dẫn nhất với thực tập sinh muốn chứng minh 'làm thật' bằng cách giữ nguyên tên khách, IP hoặc đẩy Dockerfile khách lên GitHub cá nhân — thực tế lại vi phạm NDA và bị đánh rớt uy tín ngay lập tức (chốt cứng 0,00/10)."
          },
          {
            "question": "In Lesson 10.1 (Demo 3 — synthetic 48-week Step-1 model, illustrative only), you compare three ways to combine a 40-hour work week at an outsourcing firm (Track A) with long-term big-tech preparation (Track B). Hand-checking 4 weeks of Plan C (6.5h/wk study, 5 work-hour English touchpoints/wk, 1 Friday brag log/wk) gives 26.0h study, 20 EN reps, and 4 logs. Across 48 synthetic weeks: Plan A (Coasting at 0h/wk) yields 0.0h study, 0 EN reps, and 0/48 active weeks; Plan B (Burnout Cram at 20h/wk) collapses after Week 6 to 204.0h study, 120 EN reps, 6 brag logs, and 6/48 active weeks; whereas Plan C (Dual-Track at 6.5h/wk) compounds steadily to 312.0h study, 240 work-EN reps, 48 brag logs, and 48/48 active weeks. Suppose you are placed on a maintenance-heavy project with foreign clients during your first year. Which strategy best compounds your Step-1 progress?|||Trong Bài 10.1 (Demo 3 — mô hình tổng hợp 48 tuần cho Bậc 1, chỉ mang tính minh hoạ), bạn so sánh ba cách kết hợp 40 giờ làm việc ở công ty outsourcing (Đường ray A) với việc chuẩn bị dài hạn cho big tech (Đường ray B). Tính tay 4 tuần của Plan C (6,5h/tuần học, 5 điểm chạm tiếng Anh trong giờ làm/tuần, 1 bản ghi thứ Sáu/tuần) cho ra 26,0h học, 20 lượt tiếng Anh và 4 bản ghi. Qua 48 tuần tổng hợp: Plan A (thả trôi 0h/tuần) đạt 0,0h học, 0 lượt EN và 0/48 tuần hoạt động; Plan B (cày kiệt sức 20h/tuần) gãy nhịp sau Tuần 6 còn 204,0h học, 120 lượt EN, 6 bản ghi và 6/48 tuần; còn Plan C (Đường ray đôi 6,5h/tuần) tích luỹ đều đạt 312,0h học, 240 lượt EN trong giờ làm, 48 bản ghi và 48/48 tuần hoạt động. Giả sử năm đầu bạn được xếp vào một dự án thiên về bảo trì với khách hàng nước ngoài. Chiến lược nào tích luỹ tốt nhất cho Bậc 1?",
            "options": [
              "Turn the 40 paid work hours into daily language and engineering reps (structured Q&A proposals, early hourensou CI escalations, tests/docs on maintenance tickets) while protecting a sustainable 6-7h/wk Track B and Friday NDA-safe logs|||Biến 40 giờ làm được trả lương thành điểm tập ngoại ngữ và kỹ thuật mỗi ngày (câu hỏi Q&A có đề xuất, báo sớm lỗi CI theo hourensou, thêm test/tài liệu trên ticket bảo trì) đồng thời giữ nhịp Đường ray B bền bỉ 6-7 giờ/tuần và ghi sổ sạch NDA mỗi thứ Sáu",
              "Cram 20 hours every week on algorithms while doing the bare minimum at work and ignoring client Q&A or standups, because extreme short bursts always out-produce steady weekly study over a full 48-week year|||Cày 20 giờ thuật toán mỗi tuần đồng thời làm cầm chừng ở công ty và né hết Q&A hay standup với khách, vì những đợt nước rút cường độ cực cao luôn tạo ra tổng sản lượng lớn hơn nhịp học đều suốt 48 tuần",
              "Paste legacy maintenance files from the client repository into a free public LLM web chat after hours so you finish tickets faster and leave more time for grinding coding puzzles|||Dán mã nguồn bảo trì cũ từ kho của khách hàng vào một trang chat LLM công cộng miễn phí ngoài giờ để xong ticket nhanh hơn và còn nhiều thời gian cày bài thuật toán",
              "Wait passively on the bench or inside maintenance tickets for a manager to assign a brand-new AI microservice from scratch, doing zero Track-B study and zero English practice until that ideal project arrives|||Ngồi chờ thụ động trên bench hoặc trong các ticket bảo trì đợi quản lý giao hẳn một microservice AI làm mới từ đầu, tạm dừng hoàn toàn Đường ray B lẫn luyện tiếng Anh cho tới khi có dự án trong mơ"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Lesson 10.1 frames your 40 paid hours as a gym that pays you to train: even on maintenance tickets, writing concise Q&A proposals, reporting CI exit-137 risks early using hourensou (which maps straight to global SRE/SWE communication), and adding missing tests or runbooks build real Track-A ownership and daily English/Japanese reps. Pairing that with a sustainable 6-7h/week Track-B rhythm (Plan C: 312.0h, 240 EN reps, 48/48 active weeks) beats burnout cramming (Plan B collapsing to 6/48 weeks) and coasting (Plan A = 0h). B is the most tempting trap because ambitious students believe pushing 20h/week on top of a 40h job will 'fast-track' them — in reality fatigue destroys both day-job reputation (losing your manager reference) and long-term consistency. (And C is a severe Shadow-AI NDA violation.)|||A đúng: Bài 10.1 ví 40 giờ làm việc như phòng gym trả lương cho bạn đến tập: ngay cả trên ticket bảo trì, viết câu hỏi Q&A đóng có đề xuất, báo sớm rủi ro pipeline CI exit 137 theo tinh thần hourensou (khớp thẳng chuẩn giao tiếp SWE/SRE toàn cầu) và bổ sung test/runbook còn thiếu đều tạo tín hiệu sở hữu thật trên Đường ray A cùng điểm chạm ngoại ngữ hằng ngày. Kết hợp thêm Đường ray B bền bỉ 6-7 giờ/tuần (Plan C: 312,0h, 240 lượt EN, 48/48 tuần) thắng áp đảo kiểu cày kiệt sức (Plan B gãy còn 6/48 tuần) lẫn thả trôi (Plan A = 0h). B là bẫy hấp dẫn nhất vì sinh viên quyết tâm cao dễ tin rằng ép 20 giờ/tuần bên cạnh 40 giờ làm sẽ giúp 'đi tắt' — thực tế kiệt sức vừa làm hỏng đánh giá công việc chính (mất người tham chiếu tốt) vừa làm gãy chuỗi tích luỹ. (Còn C là lỗi Shadow-AI vi phạm NDA nghiêm trọng.)"
          },
          {
            "question": "In Lesson 10.2 (Demo 1 — synthetic Step-2 readiness rubric, weights [0.25, 0.25, 0.20, 0.15, 0.15] with a Weakest-Link Gate: Step 2A VN product requires score >= 6.5 and min axis >= 5.0; Step 2B Regional Shopee/Grab requires score >= 7.5 and min axis >= 6.5), four illustrative profiles yield: P1 (Lopsided Coder, EN=3.50) scores 6.97 overall yet is BLOCKED_WEAKEST_LINK for BOTH Step 2A and Step 2B; P2 (Balanced Step 2A Target, min=6.00) scores 6.75 overall and is READY for Step 2A (BLOCKED_WEAKEST_LINK for 2B); P3 (Step 2B Near-Ready, min=6.50) scores 7.12 and is READY for 2A (BUILD_GAP for 2B); and P4 (Balanced Step 2B Ready, min=7.50) scores 7.83 and is READY for both. Alongside readiness scoring, Lesson 10.2 warns against 'feature factories' disguised as Vietnamese product companies and reminds you to check Shopee/Grab roles on official portals (careers.shopee.vn, careers.shopee.sg, grab.careers) and Singapore work-pass rules on mom.gov.sg rather than treating levels.fyi as official. Which Step-2 evaluation move is soundest?|||Trong Bài 10.2 (Demo 1 — bộ chấm sẵn sàng Bậc 2 tổng hợp, trọng số [0,25, 0,25, 0,20, 0,15, 0,15] kèm chốt mắt xích yếu nhất: Bậc 2A sản phẩm VN cần tổng >= 6,5 và trục thấp nhất >= 5,0; Bậc 2B khu vực Shopee/Grab cần tổng >= 7,5 và trục thấp nhất >= 6,5), bốn hồ sơ minh hoạ cho ra: P1 (Lệch trục, EN=3,50) đạt tổng 6,97 nhưng bị BLOCKED_WEAKEST_LINK ở CẢ Bậc 2A lẫn 2B; P2 (Cân bằng mục tiêu 2A, trục thấp nhất 6,00) đạt tổng 6,75 lại READY cho Bậc 2A (BLOCKED_WEAKEST_LINK ở 2B); P3 (Sát ngưỡng 2B, trục thấp nhất 6,50) đạt 7,12 và READY cho 2A (BUILD_GAP ở 2B); còn P4 (Cân bằng 2B, trục thấp nhất 7,50) đạt 7,83 và READY cho cả hai. Song song đó, Bài 10.2 cảnh báo bẫy 'xưởng tính năng' đội lốt công ty sản phẩm Việt Nam và nhắc kiểm vị trí Shopee/Grab trên trang chính thức (careers.shopee.vn, careers.shopee.sg, grab.careers) cùng giấy phép Singapore trên mom.gov.sg thay vì coi levels.fyi là nguồn chính thức. Quyết định đánh giá Bậc 2 nào dưới đây chuẩn nhất?",
            "options": [
              "Assume that because P1's weighted average (6.97) beats P2's (6.75), P1 can skip improving spoken English and still clear regional product interviews smoothly as long as coding stays above 8.5|||Cho rằng vì điểm trung bình có trọng số của P1 (6,97) cao hơn P2 (6,75) nên P1 có thể bỏ qua việc nâng tiếng Anh nói mà vẫn qua vòng phỏng vấn công ty khu vực dễ dàng miễn coding giữ trên 8,5",
              "Accept any company that calls itself a 'product startup' without asking reverse-interview questions about production metrics, SLOs, RFCs, or postmortems, because having a company-owned app guarantees real engineering ownership|||Nhận ngay bất kỳ công ty nào tự gọi là 'startup sản phẩm' mà không cần hỏi ngược về chỉ số production, SLO, RFC hay postmortem, vì cứ có ứng dụng riêng là chắc chắn có quyền sở hữu kỹ thuật thật",
              "Plan your Step-2B salary negotiation and Singapore transfer timeline using user-submitted levels.fyi entries and anonymous forum threads as official contractual benchmarks|||Lập kế hoạch thương lượng lương Bậc 2B và lộ trình chuyển sang Singapore dựa trên các mục người dùng tự khai ở levels.fyi cùng bài viết diễn đàn ẩn danh như quy định hợp đồng chính thức",
              "Fix your weakest bottleneck axis first (like P1's EN=3.50), vet Step-2A product teams via reverse-interview questions on telemetry/SLOs/postmortems, and verify Step-2B roles and visa pathways strictly on official portals|||Kéo trục mắt xích yếu nhất trước (như EN=3,50 của P1), lọc ngược đội sản phẩm Bậc 2A bằng câu hỏi về telemetry/SLO/postmortem, và kiểm vị trí Bậc 2B cùng lộ trình visa hoàn toàn trên trang chính thức"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Lesson 10.2 highlights three Step-2 realities: (1) Big tech and regional loops act like a chain — a single axis below bar (P1's EN=3.50) blocks you even when your weighted average (6.97) exceeds a balanced candidate (P2's 6.75); (2) Not every company with an in-house app gives true product depth — you must ask reverse-interview questions about SLOs, error budgets, RFC design reviews, and postmortems to distinguish a sample product team from a 'feature factory' (mirroring the real reliability ownership you already practice on notes.example's LLM circuit breaker and TaskHub's 60s lease scanner); and (3) Verify regional roles on careers.shopee.vn, careers.shopee.sg, and grab.careers (plus mom.gov.sg for Singapore), treating levels.fyi strictly as non-official crowd-sourced data. A is the most tempting trap because students raised on school GPA averages assume a high coding score compensates for weak English or missing design skills.|||D đúng: Bài 10.2 nhấn mạnh ba thực tế của Bậc 2: (1) Vòng tuyển công ty khu vực và big tech chấm theo kiểu dây xích — một trục dưới chuẩn (EN=3,50 của P1) đủ chặn bạn ngay cả khi điểm trung bình (6,97) cao hơn ứng viên cân bằng (P2 = 6,75); (2) Không phải cứ có app riêng là đội sản phẩm thật — phải hỏi ngược về SLO, ngân sách lỗi, RFC và postmortem để tránh 'xưởng tính năng' (cùng tư duy sở hữu thật bạn đã tập trên cầu dao cổng LLM của notes.example và bộ quét lease 60s của TaskHub); và (3) Kiểm vị trí khu vực trên careers.shopee.vn, careers.shopee.sg, grab.careers (kèm mom.gov.sg cho Singapore), chỉ xem levels.fyi là dữ liệu tự khai không chính thức. A là bẫy hấp dẫn nhất vì sinh viên quen tính điểm trung bình môn ở trường nên tưởng điểm thuật toán cao sẽ kéo bù được trục tiếng Anh quá thấp."
          },
          {
            "question": "In Lesson 10.2 (Demo 2 & Demo 3 — synthetic career timing and 48-month compounding models, illustrative only), you evaluate when to switch from Step 1 to Step 2. Demo 2 classifies four cases: Case A (impulsive jump at 5m -> STAY_AND_BUILD with 4 warnings: JOB_HOPPING_SIGNAL, NO_FULL_CYCLE, THIN_STORY_BANK, UNDER_PREPARED); Case B (16m with a major launch milestone 1 month away -> WAIT_FOR_MILESTONE with 1 warning: NEAR_MILESTONE <= 2m); Case C (18m plateau with thin stories & <8 wks prep -> START_DISCREET_PREP with 2 warnings); and Case D (18m ready -> READY_TO_INTERVIEW with 0 warnings). Demo 3 models 48-month engineering depth (hand-check: a 15m stint = 3m onboarding x 0.35 + 12m ownership x 1.00 = 13.05): Plan A (hop every 6m across 8 jobs) scores 32.40 with 0 completed cycles; Plan B (stay flat 48m in 1 job) scores 26.55; and Plan C (Step 1 -> Step 2A -> Step 2B across 3 jobs) reaches 57.44 with 39 months of ownership and 3 full cycles. Suppose you are at Month 16 at Step 1, your first full release-and-on-call milestone lands in 4 weeks, and your learning curve has started flattening. What is your best move?|||Trong Bài 10.2 (Demo 2 & Demo 3 — mô hình tổng hợp đánh giá thời điểm chuyển việc và tích luỹ chiều sâu 48 tháng, chỉ mang tính minh hoạ), bạn quyết định lúc nào chuyển từ Bậc 1 sang Bậc 2. Demo 2 phân loại bốn ca: Case A (nhảy vội ở Tháng 5 -> STAY_AND_BUILD với 4 cảnh báo: JOB_HOPPING_SIGNAL, NO_FULL_CYCLE, THIN_STORY_BANK, UNDER_PREPARED); Case B (16 tháng và sắp chốt cột mốc phát hành lớn sau 1 tháng -> WAIT_FOR_MILESTONE với 1 cảnh báo: NEAR_MILESTONE <= 2 tháng); Case C (18 tháng chững lại nhưng kho chuyện mỏng & ôn <8 tuần -> START_DISCREET_PREP với 2 cảnh báo); và Case D (18 tháng đủ chuẩn -> READY_TO_INTERVIEW với 0 cảnh báo). Demo 3 mô phỏng chiều sâu kỹ thuật 48 tháng (kiểm tay: 1 chặng 15 tháng = 3 tháng làm quen x 0,35 + 12 tháng sở hữu x 1,00 = 13,05): Plan A (nhảy mỗi 6 tháng qua 8 chỗ) đạt 32,40 với 0 chu kỳ trọn; Plan B (ngồi yên 48 tháng 1 chỗ) đạt 26,55; còn Plan C (Bậc 1 -> 2A -> 2B qua 3 chỗ) đạt 57,44 với 39 tháng sở hữu và 3 chu kỳ trọn. Giả sử bạn đang ở Tháng 16 của Bậc 1, cột mốc phát hành và vận hành trọn vòng đầu tiên sẽ chốt sau 4 tuần nữa, và đường cong học tập bắt đầu đi ngang. Nước đi nào tối ưu nhất?",
            "options": [
              "Quit immediately this week before the 4-week milestone lands so you can jump every 6 months across 7-8 companies to maximize title changes on your CV|||Nghỉ việc ngay tuần này trước khi cột mốc 4 tuần nữa kịp chốt để nhảy việc mỗi 6 tháng qua 7-8 công ty nhằm gom thật nhiều chức danh trên CV",
              "Stay the 4 weeks to finish and document that full cycle cleanly (WAIT_FOR_MILESTONE), use your personal laptop after hours to finish 8+ weeks of discreet prep and NDA-safe stories, and stay alert against fake recruiter test repos|||Ở lại thêm 4 tuần hoàn tất và ghi số đo chu kỳ trọn vòng đó (WAIT_FOR_MILESTONE), dùng laptop cá nhân ngoài giờ hoàn thiện 8+ tuần ôn tập kín đáo cùng chuyện sạch NDA, và cảnh giác với repo bài test mạo danh recruiter",
              "Stay flat in the exact same low-growth role for all 48 months without switching, accepting any small counter-offer raise automatically even when technical scope has plateaued for two quarters|||Ngồi yên trong đúng vai trò ít tăng trưởng đó đủ 48 tháng không chuyển, tự động nhận bất kỳ đề nghị tăng lương giữ chân (counter-offer) nhỏ nào dù phạm vi kỹ thuật đã đi ngang suốt hai quý",
              "Take external interview calls on your employer's laptop during work hours and copy internal architecture diagrams and production incident docs onto your personal drive so you have real material to present|||Tham gia gọi phỏng vấn ngoài trên laptop công ty trong giờ làm và chép sơ đồ kiến trúc nội bộ cùng tài liệu sự cố production ra ổ cá nhân để có tài liệu thật mang đi trình bày"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Lesson 10.2 treats job timing like harvesting fruit — neither picking green (Case A at 5m; Plan A hopping every 6m leaves 0 completed cycles and only 32.40 depth) nor leaving it overripe (Plan B staying flat 48m drops to 26.55). At Month 16 with a major launch only 4 weeks away (<= 2m), WAIT_FOR_MILESTONE captures a complete design -> ship -> operate -> improve story while you discreetly build 8+ weeks of prep on your personal machine (never employer hardware, never copying company IP) and stay vigilant against malicious recruiter take-home repos (echoing the real Dec 2024 Ultralytics PyPI supply-chain attack). A is the most tempting trap for restless juniors who think moving faster always builds a stronger resume — Demo 3 proves repeated 3-month onboarding penalties leave zero full-cycle ownership to discuss in behavioral and design rounds.|||B đúng: Bài 10.2 ví chọn thời điểm chuyển việc như thu hoạch trái cây — không hái non (Case A ở Tháng 5; Plan A nhảy mỗi 6 tháng để lại 0 chu kỳ trọn và chiều sâu chỉ 32,40) cũng không để chín nẫu (Plan B ngồi yên 48 tháng chỉ đạt 26,55). Ở Tháng 16 khi cột mốc phát hành lớn chỉ còn 4 tuần (<= 2 tháng), WAIT_FOR_MILESTONE giúp bạn thu hoạch trọn câu chuyện thiết kế -> phát hành -> vận hành -> cải tiến trong khi ôn tập kín đáo 8+ tuần trên máy cá nhân (tuyệt đối không dùng máy công ty hay sao chép tài sản trí tuệ) và cảnh giác với repo bài test gài mã độc từ recruiter giả mạo (gắn vụ tấn công chuỗi cung ứng Ultralytics PyPI tháng 12/2024). A là bẫy hấp dẫn nhất với kỹ sư trẻ sốt ruột tưởng cứ nhảy nhanh là CV đẹp hơn — Demo 3 chứng minh việc liên tục chịu phạt 3 tháng làm quen khiến bạn không có lấy một chu kỳ sở hữu trọn vẹn để kể ở vòng behavioral hay system design."
          },
          {
            "question": "In Lesson 10.3 (Demo 1 — Step-3 Referral Packet Auditor, synthetic examples), you plan a big-tech application campaign after building Step-1 and Step-2 proof. Lesson 10.3 emphasizes sequencing targeted waves instead of spraying 10+ unrelated Job IDs, prioritizing warm Tier-4 former teammates over cold Tier-1 strangers, and following four non-negotiable referral rules. Demo 1 audits four packets: PKT-1-COLD-SPRAY (11w -> BLOCK_FIX_FIRST, 9 issues: PORTAL_ORDER already applied cold without checking retro-referral rules, missing JOB_ID, cold WARMTH, short BLURB_LEN, missing EVIDENCE, wrong PERSON, pushy TONE 'please refer me asap' / 'any open role', missing OPT_OUT); PKT-2-WARM-NEEDS-POLISH (20w -> NEEDS_POLISH, 5 issues: 3 roles too many, short blurb, no metric, first-person, no opt-out); and PKT-3-STEP3-STRONG-SRE (52w) & PKT-4-STEP3-STRONG-AI-APP (47w) -> READY_TO_SEND (0 issues). A former teammate who reviewed your PRs and on-call runbooks now works at a target big-tech company. How should you request their referral?|||Trong Bài 10.3 (Demo 1 — Bộ kiểm toán Gói Hồ Sơ giới thiệu nội bộ Bậc 3, ví dụ tổng hợp), bạn triển khai chiến dịch nộp đơn big tech sau khi đã tích đủ bằng chứng Bậc 1 và Bậc 2. Bài 10.3 nhấn mạnh chia đợt có tính toán thay vì rải 10+ Job ID rời rạc, ưu tiên đồng đội cũ Tầng 4 hơn người lạ Tầng 1, và giữ bốn nguyên tắc không nhân nhượng khi xin referral. Demo 1 kiểm bốn gói: PKT-1-COLD-SPRAY (11 từ -> BLOCK_FIX_FIRST, 9 lỗi: PORTAL_ORDER tự nộp lạnh trước khi kiểm quy định giới thiệu bổ sung, thiếu JOB_ID, WARMTH người lạ hoàn toàn, BLURB_LEN quá ngắn, thiếu EVIDENCE, sai PERSON, TONE giục 'please refer me asap' / 'any open role', thiếu OPT_OUT); PKT-2-WARM-NEEDS-POLISH (20 từ -> NEEDS_POLISH, 5 lỗi: 3 vị trí quá nhiều, đoạn ngắn, thiếu số đo, viết ngôi thứ nhất, thiếu lối từ chối); còn PKT-3-STEP3-STRONG-SRE (52 từ) & PKT-4-STEP3-STRONG-AI-APP (47 từ) -> READY_TO_SEND (0 lỗi). Một đồng đội cũ từng review PR và runbook trực sự cố của bạn nay đang làm ở hãng big tech mục tiêu. Bạn nên xin họ giới thiệu thế nào?",
            "options": [
              "Submit cold applications to 12 open Job IDs on the portal tonight first, then message your former teammate tomorrow saying 'I already applied — please refer me asap to any open role that fits'|||Tự nộp lạnh 12 mã Job ID trên cổng tuyển dụng ngay tối nay trước, rồi ngày mai nhắn đồng đội cũ 'Em nộp rồi — anh giới thiệu gấp giúp em vào vị trí nào mở cũng được'",
              "Pay an online 'guaranteed big-tech referral' broker who promises an internal link from an anonymous employee you have never worked with, so you avoid bothering your former teammate|||Trả tiền cho một dịch vụ 'bao có referral big tech' trên mạng hứa cấp link nội bộ từ một nhân viên ẩn danh bạn chưa từng làm cùng, để khỏi làm phiền đồng đội cũ",
              "Check portal order BEFORE applying cold, pick 1-2 tightly matched official Job IDs, send a 30-85 word third-person blurb with verifiable metrics (without inventing fake user counts), include a zero-pressure opt-out, and report back the outcome|||Kiểm thứ tự cổng TRƯỚC khi tự nộp lạnh, chọn 1-2 mã Job ID chính thức khớp chặt, gửi đoạn chuyển tiếp ngôi thứ ba 30-85 từ kèm bằng chứng có số thật (không bịa số người dùng), thêm lối từ chối thoải mái và báo lại kết quả",
              "Send a 20-word first-person message listing 3-4 different teams without metrics or an opt-out so your former teammate can spend time rewriting your summary and deciding which role suits you best|||Gửi tin nhắn ngôi thứ nhất dài 20 từ liệt kê 3-4 đội khác nhau không có số đo hay lối từ chối để đồng đội cũ tự bỏ công viết lại phần tóm tắt và chọn hộ vị trí phù hợp nhất cho bạn"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Lesson 10.3 explains that a referral is reputational co-signing, not a lottery ticket. Respecting portal order BEFORE applying cold prevents disqualifying the referral link; narrowing to 1-2 official Job IDs shows focus; writing a 30-85 word third-person forwardable blurb with sample verifiable evidence (matching PKT-3 52w and PKT-4 47w, using real projects like notes.example/TaskHub without fabricated user numbers) lets your former teammate paste it into the internal portal in 30 seconds; and giving an easy opt-out protects the relationship. A is the most tempting trap because candidates think applying cold first 'gets them in the queue faster' — in reality many big-tech portals block or weaken retro-referrals once a cold profile exists, and spraying 12 unrelated roles signals low focus. (And B risks both fraud and violating company hiring-integrity policies.)|||C đúng: Bài 10.3 chỉ rõ referral là lời bảo lãnh uy tín, không phải vé xổ số. Giữ đúng thứ tự cổng TRƯỚC khi tự nộp lạnh giúp không làm hỏng cơ chế gắn link giới thiệu; chốt 1-2 mã Job ID chính thức thể hiện sự tập trung; viết đoạn chuyển tiếp ngôi thứ ba 30-85 từ có bằng chứng kiểm chứng được (chuẩn PKT-3 52 từ và PKT-4 47 từ, dùng dự án mẫu như notes.example/TaskHub mà không bịa con số người dùng) giúp đồng đội cũ dán vào hệ thống chỉ trong 30 giây; và luôn mở lối từ chối thoải mái để giữ tình đồng nghiệp. A là bẫy hấp dẫn nhất vì ứng viên tưởng nộp lạnh trước sẽ 'xếp hàng sớm hơn' — thực tế nhiều cổng big tech khoá hoặc giảm hiệu lực giới thiệu bổ sung khi hồ sơ lạnh đã tồn tại, còn rải 12 mã rời rạc lại gửi tín hiệu thiếu định hướng. (Còn B vừa dễ bị lừa tiền vừa vi phạm quy chuẩn liêm chính tuyển dụng.)"
          },
          {
            "question": "In Lesson 10.3 (Demo 2 & Demo 3 — synthetic cooling-off dates and illustrative probabilities, NOT official company waiting periods or pass rates), you analyze how to handle a big-tech rejection systematically. Demo 2 (at TODAY=2026-12-28) assigns Target-A (ONSITE_LOOP, 199d left) to GAP_FIX_WINDOW with a T-21d recruiter warm-up, Target-B (9d left) to FINAL_MOCK_AND_CV_UPDATE, Target-D (-61d) to ELIGIBLE_NOW, and Target-C (eligible=UNKNOWN) to CONFIRM_WITH_RECRUITER_OR_OFFICIAL_PORTAL rather than guessing from forum rumors. Demo 3 computes 1 - (1 - p)^k and 1 - prod(1 - p_i) across 50,000 seeded candidates (seed=42): Strategy A (give up after 1st rejection [0.20]) = 20.00% exact (19.96% sim); Strategy B (blind re-apply without fixes [0.20, 0.20, 0.20]) = 48.80% exact (49.07% sim); and Strategy C (48-hour Blameless Personal Postmortem + measurable gap-fix sprint [0.20, 0.35, 0.50]) = 74.00% exact (74.20% sim, avg 2.32 tries). You just received a polite rejection after an onsite loop at Target-C, and the email did not state an exact re-apply date. What should you do next?|||Trong Bài 10.3 (Demo 2 & Demo 3 — mốc ngày chờ tổng hợp và xác suất minh hoạ, KHÔNG phải thời hạn chờ cố định hay tỉ lệ đỗ chính thức của bất kỳ hãng nào), bạn phân tích cách xử lý có hệ thống sau một lần trượt big tech. Demo 2 (tại TODAY=2026-12-28) xếp Target-A (ONSITE_LOOP, còn 199 ngày) vào GAP_FIX_WINDOW kèm hẹn làm ấm recruiter trước 21 ngày, Target-B (còn 9 ngày) vào FINAL_MOCK_AND_CV_UPDATE, Target-D (-61 ngày) vào ELIGIBLE_NOW, còn Target-C (eligible=UNKNOWN) vào CONFIRM_WITH_RECRUITER_OR_OFFICIAL_PORTAL thay vì đoán theo tin đồn diễn đàn. Demo 3 tính 1 - (1 - p)^k và 1 - tích(1 - p_i) trên 50.000 ứng viên tổng hợp (seed=42): Chiến lược A (bỏ cuộc sau lần 1 [0,20]) = 20,00% đúng (19,96% mô phỏng); Chiến lược B (nộp lại mù không sửa lỗi [0,20, 0,20, 0,20]) = 48,80% đúng (49,07% mô phỏng); còn Chiến lược C (Postmortem cá nhân không đổ lỗi trong 48h + sprint vá lỗ hổng đo được [0,20, 0,35, 0,50]) = 74,00% đúng (74,20% mô phỏng, TB 2,32 lượt). Bạn vừa nhận thư từ chối lịch sự sau vòng onsite ở Target-C, và thư không ghi rõ ngày được nộp lại. Bước tiếp theo nào là đúng nhất?",
            "options": [
              "Write a 48-hour Blameless Personal Postmortem to isolate the failing layer, thank the recruiter politely while asking for high-level guidance and the official re-apply window, run a measurable gap-fix sprint, and re-engage with new proof when eligible|||Viết Postmortem cá nhân không đổ lỗi trong 48 giờ để khoanh đúng tầng lỗi, cảm ơn recruiter lịch sự kèm hỏi góp ý mức cao và mốc nộp lại chính thức, chạy sprint vá lỗ hổng đo được, rồi nối lại kèm bằng chứng mới khi đủ điều kiện",
              "Register a brand-new secondary email address with a slightly altered name and re-apply to the exact same role next Monday so you bypass any waiting period while the interview questions are still fresh|||Tạo ngay một địa chỉ email phụ mới với tên viết khác đi một chút rồi nộp lại đúng vị trí đó vào thứ Hai tới để lách thời gian chờ trong lúc đề phỏng vấn vẫn còn mới",
              "Trust an anonymous forum comment claiming 'every big-tech company uses a strict 6-month wait for all roles' and re-submit the exact same unchanged CV on Day 181 without fixing the system-design or behavioral gaps that tripped you up|||Tin một bình luận ẩn danh trên diễn đàn khẳng định 'mọi hãng big tech đều chờ đúng 6 tháng cho mọi vị trí' rồi nộp lại y nguyên bản CV cũ vào ngày thứ 181 mà không sửa lỗ hổng system design hay behavioral vừa khiến mình trượt",
              "Conclude that failing one onsite loop means you are permanently blacklisted from big tech, delete your prep notes, and stop applying to global companies altogether|||Kết luận rằng trượt một vòng onsite nghĩa là đã bị đưa vào danh sách đen vĩnh viễn ở big tech, xoá hết ghi chú ôn tập và dừng hẳn việc ứng tuyển các công ty toàn cầu"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Lesson 10.3 combines three disciplines after rejection: (1) Official verification — cooling-off windows vary by stage, role family, level, and time, so never rely on forum folklore (Target-C -> CONFIRM_WITH_RECRUITER_OR_OFFICIAL_PORTAL) and never dodge cooldowns with duplicate emails (which ATS deduplication flags as an integrity breach); (2) A 48-hour Blameless Personal Postmortem (inspired by Google SRE's postmortem culture and GitLab.com's 31/01/2017 incident report) to isolate which exact layer failed (coding, design, SRE/ML, behavioral, English); and (3) Upgrading your pass probability before re-applying (Strategy C reaching 74.00% vs blind re-applying at 48.80% or quitting at 20.00%). C is the most tempting trap because fixed forum numbers like '6 months' feel reassuring and re-applying with an unchanged CV feels easier than doing a disciplined gap-fix sprint.|||A đúng: Bài 10.3 kết hợp ba kỷ luật sau khi trượt: (1) Xác minh chính thức — thời gian chờ thay đổi theo vòng dừng, nhóm vị trí, cấp bậc và thời điểm nên tuyệt đối không tin truyền miệng diễn đàn (Target-C -> CONFIRM_WITH_RECRUITER_OR_OFFICIAL_PORTAL) và không bao giờ tạo email phụ để lách (hệ thống ATS phát hiện trùng lặp sẽ đánh cờ liêm chính); (2) Viết Postmortem cá nhân không đổ lỗi trong 48 giờ (theo tinh thần sách SRE của Google và postmortem ngày 31/01/2017 của GitLab.com) để khoanh đúng tầng lỗi (coding, design, SRE/ML, behavioral, tiếng Anh); và (3) Nâng xác suất đỗ trước khi nộp lại (Chiến lược C đạt 74,00% so với nộp mù 48,80% hay bỏ cuộc 20,00%). C là bẫy hấp dẫn nhất vì con số truyền miệng như '6 tháng' nghe có vẻ chắc chắn và nộp lại CV y nguyên nhẹ công hơn chạy sprint vá đúng lỗ hổng."
          },
          {
            "question": "In Lesson 10.4 (Demo 1 & Demo 2 — synthetic 24-month compounding and pre-publish audit models, illustrative only), you evaluate how open-source contributions and technical incident write-ups build a public track record. Demo 1 applies recency decay (0.94) and active-month consistency across 24 months: Plan A (Resume only) = 0.00; Plan B (1-week OSS typo burst) = 0.08 (0/24 active); Plan C (4 dead tutorial clones) = 0.59 (0/24 active); whereas Plan D (Small & steady, 3-4h/wk) compounds to 46.26 (24/24 active). Demo 2 runs a pre-publish safety & depth audit: DRAFT-1-LEAK is blocked (BLOCK_SECURITY_OR_NDA, securityHits=4: LEAK_IP_ADDR, LEAK_SECRET_TOKEN, LEAK_INTERNAL_HOST, LEAK_CLIENT_NDA); DRAFT-2-FLUFF fails depth (NEEDS_DEPTH, signalGaps=4: MISSING_SYMPTOM_OR_CONTEXT, MISSING_ROOT_CAUSE, MISSING_VERIFIABLE_MEASURE, MISSING_GUARDRAIL); while DRAFT-3-NOTES-502 (documenting notes.example's real 10/03/2026 Alpine/musl vs glibc 502 ~7-min incident) and DRAFT-4-OSS-PR pass as PUBLISH_READY. Which public track-record habit should you follow?|||Trong Bài 10.4 (Demo 1 & Demo 2 — mô hình tích luỹ 24 tháng và bộ kiểm trước khi xuất bản tổng hợp, chỉ mang tính minh hoạ), bạn đánh giá cách đóng góp mã nguồn mở và viết bài sự cố xây dựng hồ sơ công khai. Demo 1 áp suy hao theo độ mới (0,94) và độ đều tháng hoạt động qua 24 tháng: Plan A (chỉ có CV kín) = 0,00; Plan B (1 tuần sửa lỗi chính tả OSS) = 0,08 (0/24 tháng hoạt động); Plan C (4 dự án chép tutorial bỏ chết) = 0,59 (0/24); còn Plan D (nhỏ mà đều, 3-4 giờ/tuần) tích luỹ lên 46,26 (24/24). Demo 2 rà an toàn và chiều sâu trước khi đăng: DRAFT-1-LEAK bị chặn (BLOCK_SECURITY_OR_NDA, securityHits=4: LEAK_IP_ADDR, LEAK_SECRET_TOKEN, LEAK_INTERNAL_HOST, LEAK_CLIENT_NDA); DRAFT-2-FLUFF thiếu chiều sâu (NEEDS_DEPTH, signalGaps=4: MISSING_SYMPTOM_OR_CONTEXT, MISSING_ROOT_CAUSE, MISSING_VERIFIABLE_MEASURE, MISSING_GUARDRAIL); còn DRAFT-3-NOTES-502 (kể sự cố mẫu ngày 10/03/2026 trên notes.example về nhầm Alpine/musl với Prisma glibc gây API 502 ~7 phút) và DRAFT-4-OSS-PR đạt PUBLISH_READY. Thói quen xây hồ sơ công khai nào dưới đây là đúng?",
            "options": [
              "Run a script that opens 30 trivial typo PRs across popular repositories during one week before job hunting so your GitHub contribution graph turns solid green overnight|||Chạy một đợt mở 30 PR sửa lỗi chính tả lặt vặt trên các kho nổi tiếng trong một tuần ngay trước mùa nộp đơn để bảng ô GitHub xanh kín chỉ sau một đêm",
              "Publish raw screenshots of your employer's internal production Grafana dashboards, private IPs, and client names so readers can verify your incident postmortem is from a real enterprise system|||Đăng nguyên ảnh chụp màn hình Grafana nội bộ của công ty, kèm IP riêng và tên khách hàng để người đọc tin rằng bài postmortem sự cố của bạn lấy từ hệ thống doanh nghiệp thật",
              "Write vague motivational posts ('today I learned Docker is awesome!') without symptoms, root cause, verifiable measurements, or guardrails, and install any unverified OSS workflow scripts blindly without checking supply-chain risks|||Viết những bài chia sẻ chung chung kiểu cảm nghĩ ('hôm nay mình thấy Docker rất hay!') không có triệu chứng, nguyên nhân gốc, số đo hay chốt chặn, và chạy thử mọi script workflow OSS chưa kiểm chứng mà không để ý rủi ro chuỗi cung ứng",
              "Ship small, steady, high-signal OSS PRs (repro tests, verified bug or doc fixes) over 24 months, audit every public incident write-up for zero NDA/secret leaks plus 4-part technical depth, and stay vigilant on supply-chain security|||Đóng góp PR mã nguồn mở nhỏ, đều, tín hiệu cao (test tái hiện, vá lỗi hoặc tài liệu đã kiểm mã) suốt 24 tháng, rà mọi bài viết sự cố công khai sạch NDA/bí mật kèm đủ 4 phần chiều sâu kỹ thuật, và giữ cảnh giác bảo mật chuỗi cung ứng"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Lesson 10.4 shows that a public track record compounds through sustained, verifiable quality (Plan D: 46.26 across 24/24 active months) rather than noisy bursts (Plan B: 0.08) or fluff posts (DRAFT-2-FLUFF). High-signal OSS means small reproducible tests, verified bug fixes, or docs checked against source code — while staying alert to supply-chain attacks in OSS workflows (such as the real Dec 2024 Ultralytics PyPI incident affecting versions 8.3.41, 8.3.42, 8.3.45, and 8.3.46). And every public incident write-up (modeled on GitLab.com 31/01/2017 and DRAFT-3-NOTES-502) must pass BOTH gates: zero leaked IPs/tokens/internal hosts/client NDA names (avoiding DRAFT-1-LEAK) AND full 4-part technical depth (symptom/context, root cause, verifiable measure, and concrete guardrail). A is the most tempting trap because students equate 'green squares' with strong GitHub proof — maintainers and senior reviewers immediately recognize typo-spam PRs as noise.|||D đúng: Bài 10.4 chứng minh hồ sơ công khai tích luỹ nhờ chất lượng kiểm chứng được duy trì đều đặn (Plan D: 46,26 suốt 24/24 tháng) chứ không phải đợt chạy nước rút ồn ào (Plan B: 0,08) hay bài cảm nghĩ rỗng (DRAFT-2-FLUFF). OSS tín hiệu cao nghĩa là PR nhỏ kèm test tái hiện, vá lỗi thật hoặc sửa tài liệu đã đối chiếu mã nguồn — đồng thời luôn cảnh giác rủi ro chuỗi cung ứng trong workflow (như vụ tấn công thật Ultralytics PyPI tháng 12/2024 ảnh hưởng các bản 8.3.41, 8.3.42, 8.3.45 và 8.3.46). Và mọi bài viết sự cố công khai (học chuẩn GitLab.com 31/01/2017 và DRAFT-3-NOTES-502) phải qua ĐỦ hai chốt: sạch hoàn toàn IP/token/host nội bộ/tên khách NDA (tránh DRAFT-1-LEAK) VÀ đủ 4 phần chiều sâu (triệu chứng/bối cảnh, nguyên nhân gốc, số đo kiểm chứng và chốt chặn cụ thể). A là bẫy hấp dẫn nhất vì sinh viên hay đánh đồng 'nhiều ô xanh' với hồ sơ GitHub mạnh — thực tế người duy trì kho và kỹ sư review nhận ra ngay PR sửa chính tả rác."
          },
          {
            "question": "In Lesson 10.4 (Demo 3 — synthetic 5-pillar personal project verifier, weights [0.20, 0.25, 0.20, 0.20, 0.15] with a hard safety gate: SafeBoundary < 5.0 -> FIX_SAFETY_FIRST), five illustrative projects score: P1 (Weekend Netflix/Todo Clone) = 2.05/10 (TUTORIAL_CLONE_NOISE); P2 (Deployed Once, Abandoned) = 4.60/10 (TUTORIAL_CLONE_NOISE); P3 (Live App, Prod Keys in Dev) = 6.60/10 (FIX_SAFETY_FIRST — blocked despite strong features, echoing notes.example's real 02/05/2026 incident where dev/test with real R2 keys left 64 test files on production and sent real emails); P4 (LabFlow / Student Pilot) = 7.12/10 (DEVELOPING_PROOF); and P5 (Living Production Platform) = 8.55/10 (STRONG_PORTFOLIO_PROOF). Lesson 10.4 also outlines a 4-rung tech-talk ladder for introverted engineers (3-min private recording -> 5-min talk with university peers -> 10-min internal brown-bag -> 15-min meetup) and notes that a public track record amplifies screening, referrals, and team matching without replacing standardized loops. How should you present your personal projects and start giving talks?|||Trong Bài 10.4 (Demo 3 — bộ kiểm toán 5 trụ cột dự án cá nhân tổng hợp, trọng số [0,20, 0,25, 0,20, 0,20, 0,15] kèm chốt an toàn cứng: SafeBoundary < 5,0 -> FIX_SAFETY_FIRST), năm dự án minh hoạ đạt: P1 (Bản chép Netflix/Todo cuối tuần) = 2,05/10 (TUTORIAL_CLONE_NOISE); P2 (Deploy 1 lần rồi bỏ) = 4,60/10 (TUTORIAL_CLONE_NOISE); P3 (App đang chạy nhưng dùng chung khoá prod ở máy dev) = 6,60/10 (FIX_SAFETY_FIRST — bị chặn dù tính năng tốt, nhắc sự cố mẫu ngày 02/05/2026 trên notes.example khi chạy dev/test bằng khoá R2 thật làm sót 64 tệp rác trên production và gửi email thật); P4 (LabFlow / Thử nghiệm sinh viên) = 7,12/10 (DEVELOPING_PROOF); còn P5 (Nền tảng production đang sống) = 8,55/10 (STRONG_PORTFOLIO_PROOF). Bài 10.4 cũng vạch bậc thang 4 nấc luyện nói cho kỹ sư hướng nội (tự quay 3 phút -> 5 phút với bạn trường -> 10 phút brown-bag nội bộ -> 15 phút meetup) và lưu ý hồ sơ công khai khuếch đại vòng lọc CV, referral và ghép đội chứ không thay thế các vòng thi chuẩn hoá. Bạn nên trình bày dự án cá nhân và bắt đầu tập nói thế nào?",
            "options": [
              "Pin four unfinished weekend tutorial clones on GitHub, invent '50,000 active users' in the README to look impressive, and skip preparing for coding/system-design loops because a public portfolio replaces technical interviews|||Ghim bốn bản chép tutorial cuối tuần làm dở lên GitHub, tự bịa '50.000 người dùng hoạt động' trong README cho ấn tượng, và bỏ qua việc luyện vòng coding/system design vì portfolio công khai sẽ thay thế phỏng vấn kỹ thuật",
              "Keep 1-2 living projects with strict dev/prod secret isolation (clearing the SafeBoundary gate), document honest architecture and real incidents without inventing user counts, and climb the 4-rung talk ladder starting with a 3-min recording while still preparing for standardized loops|||Duy trì 1-2 dự án đang sống tách chặt bí mật dev/prod (vượt chốt SafeBoundary), mô tả trung thực kiến trúc và sự cố thật mà không bịa số lượng người dùng, leo bậc thang 4 nấc bắt đầu từ bản tự quay 3 phút đồng thời vẫn luyện đủ các vòng thi chuẩn hoá",
              "Keep shipping new features on P3 while sharing production R2 and email credentials in local dev/test scripts, because senior reviewers only look at UI screenshots and never ask about environment boundaries or operational safety|||Cứ tiếp tục thêm tính năng mới cho P3 mà vẫn dùng chung khoá R2 và email production trong script dev/test cá nhân, vì người review chỉ xem ảnh giao diện chứ không bao giờ hỏi về ranh giới môi trường hay an toàn vận hành",
              "Refuse to practice any short talks until you are invited to keynote a 500-person international conference in English, because 3-minute recordings and 5-minute peer lightning talks are too small to matter|||Từ chối luyện mọi bài nói ngắn cho tới khi được mời diễn thuyết chính ở hội nghị quốc tế 500 người bằng tiếng Anh, vì bản tự quay 3 phút hay bài nói nhanh 5 phút với bạn cùng lớp quá nhỏ không có tác dụng"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Lesson 10.4 emphasizes depth, safety, and honesty: maintaining 1-2 living projects (like notes.example and a real LabFlow pilot) with strict dev/prod secret isolation (passing SafeBoundary >= 5.0 instead of getting blocked like P3 = 6.60 -> FIX_SAFETY_FIRST) provides far stronger evidence than four abandoned tutorial clones (P1/P2). Never fabricate user counts — honest engineering trade-offs and real postmortems earn trust. Likewise, introverted students build speaking fluency step by step (3-min self-recording -> 5-min peer talk -> 10-min brown-bag -> 15-min meetup) while remembering that public proof amplifies screening, referrals, and team matching rather than replacing official coding, design, or behavioral loops. C is the most tempting trap because developers often prioritize shiny features on a live side project while leaving prod credentials in local dev — which both causes sample production outages (like the 02/05/2026 R2 incident) and raises immediate red flags in SRE/backend interviews.|||B đúng: Bài 10.4 đề cao chiều sâu, an toàn và trung thực: duy trì 1-2 dự án đang sống (như notes.example và bản thử nghiệm LabFlow) tách chặt bí mật dev/prod (vượt chốt SafeBoundary >= 5,0 thay vì bị chặn như P3 = 6,60 -> FIX_SAFETY_FIRST) tạo bằng chứng mạnh hơn hẳn bốn bản chép tutorial bỏ chết (P1/P2). Tuyệt đối không bịa con số người dùng — đánh đổi kỹ thuật thật và postmortem thật mới tạo niềm tin. Tương tự, sinh viên hướng nội xây sự tự tin khi nói theo từng nấc (tự quay 3 phút -> 5 phút với bạn -> 10 phút brown-bag -> 15 phút meetup) và luôn nhớ hồ sơ công khai hỗ trợ lọc CV, referral và ghép đội chứ không thay thế các vòng thi chuẩn hoá. C là bẫy hấp dẫn nhất vì lập trình viên hay ưu tiên thêm tính năng mới trên dự án đang chạy mà để chung khoá production ở môi trường dev cá nhân — vừa dễ gây sự cố thật (như vụ R2 ngày 02/05/2026) vừa tạo cờ đỏ ngay khi phỏng vấn SRE/backend."
          }
        ]
      },
    },
  ],
};
