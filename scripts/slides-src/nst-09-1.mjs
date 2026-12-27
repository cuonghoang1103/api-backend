/**
 * nst-09-1 — NestJS · Chapter 9 · Lesson 9.1 "Queues with @nestjs/bullmq: producers, processors, retries and idempotency"
 * Source: ngu-canh/bai-web.html (Chapter 9 · Lesson 9.1). All code & terminal outputs come verbatim from real runs in the article.
 */
import { lamDeck, ts, term, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-09-1',
  code: 'NEST 9.1',
  title: 'Queues with @nestjs/bullmq',
  sub: 'producers · processors · retries · idempotency · graceful shutdown',
};

const meta = { chuong: 'Chapter 9 — Work outside the request', bai: '9.1' };

/* SVG 1 (Slide 3): Everyday analogy — the laundry counter. */
const laundrySvg = () => `<svg viewBox="0 0 1110 285" width="1110" height="285" font-family="Arial">
  <defs>
    <marker id="m-s3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-s3g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="15" y="34" width="275" height="190" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="152" y="84" text-anchor="middle" font-size="40">🧺</text>
  <text x="152" y="126" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Customer</text>
  <text x="152" y="154" text-anchor="middle" font-size="17" fill="#555">= HTTP request (Producer)</text>
  <text x="152" y="186" text-anchor="middle" font-size="16" fill="#404040">drops bag, gets ticket,</text>
  <text x="152" y="208" text-anchor="middle" font-size="16" fill="#404040">leaves immediately</text>

  <rect x="395" y="18" width="320" height="222" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="555" y="68" text-anchor="middle" font-size="38">🎟️ 🗄️</text>
  <text x="555" y="110" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Counter &amp; Ticket Rack</text>
  <text x="555" y="138" text-anchor="middle" font-size="17" fill="#555">= Redis Queue (BullMQ)</text>
  <text x="555" y="172" text-anchor="middle" font-size="16" fill="#404040">ticket = job in Redis</text>
  <text x="555" y="196" text-anchor="middle" font-size="16" fill="#404040">waits safely even if</text>
  <text x="555" y="220" text-anchor="middle" font-size="16" fill="#404040">the back room is closed</text>

  <rect x="820" y="34" width="275" height="190" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="957" y="84" text-anchor="middle" font-size="40">⚙️</text>
  <text x="957" y="126" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Back-Room Staff</text>
  <text x="957" y="154" text-anchor="middle" font-size="17" fill="#555">= Worker (@Processor)</text>
  <text x="957" y="186" text-anchor="middle" font-size="16" fill="#404040">washes later,</text>
  <text x="957" y="208" text-anchor="middle" font-size="16" fill="#404040">retries when a step fails</text>

  <line x1="294" y1="100" x2="387" y2="100" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s3)"/>
  <text x="342" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">drop bag</text>
  <line x1="389" y1="162" x2="296" y2="162" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s3)"/>
  <text x="342" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">ticket #1</text>

  <line x1="719" y1="129" x2="812" y2="129" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#m-s3g)"/>
  <text x="767" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">pick next</text>

  <text x="555" y="274" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Nobody makes you stand beside the washing machine while your clothes spin.</text>
</svg>`;

/* SVG 2 (Slide 4): Sync SMTP inside request vs Async queue. */
const syncVsAsyncSvg = () => `<svg viewBox="0 0 1110 308" width="1110" height="308" font-family="Arial">
  <defs>
    <marker id="m-s4r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-s4g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-s4b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="6" y="6" width="1098" height="138" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2.5"/>
  <text x="24" y="34" font-size="18" font-weight="800" fill="#a52a1d">✗ INSIDE THE HTTP REQUEST (synchronous)</text>
  <rect x="24" y="48" width="200" height="78" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="124" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Lecturer clicks</text>
  <text x="124" y="106" text-anchor="middle" font-size="16" fill="#666">POST /approve</text>

  <line x1="226" y1="87" x2="278" y2="87" stroke="#c0392b" stroke-width="3" marker-end="url(#m-s4r)"/>
  <rect x="284" y="48" width="210" height="78" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="389" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Nest API</text>
  <text x="389" y="106" text-anchor="middle" font-size="16" fill="#666">updates DB, calls SMTP</text>

  <line x1="496" y1="87" x2="548" y2="87" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#m-s4r)"/>
  <rect x="554" y="48" width="230" height="78" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="669" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Wait for SMTP…</text>
  <text x="669" y="106" text-anchor="middle" font-size="16" fill="#666">421 temp error / timeout</text>

  <line x1="786" y1="87" x2="838" y2="87" stroke="#c0392b" stroke-width="3" marker-end="url(#m-s4r)"/>
  <rect x="844" y="48" width="242" height="78" rx="10" fill="#c0392b"/>
  <text x="965" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Approval fails!</text>
  <text x="965" y="106" text-anchor="middle" font-size="16" fill="#fde2e0">waits or gets HTTP 500</text>

  <rect x="6" y="160" width="1098" height="142" rx="12" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2.5"/>
  <text x="24" y="188" font-size="18" font-weight="800" fill="#1f6b40">✓ WITH A QUEUE (asynchronous)</text>
  <rect x="24" y="202" width="195" height="82" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="121" y="238" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Nest API</text>
  <text x="121" y="262" text-anchor="middle" font-size="16" fill="#666">email.add(job)</text>

  <line x1="221" y1="243" x2="271" y2="243" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-s4g)"/>
  <rect x="277" y="202" width="215" height="82" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="384" y="238" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Redis Queue</text>
  <text x="384" y="262" text-anchor="middle" font-size="16" fill="#555">durable job stored</text>

  <line x1="494" y1="243" x2="544" y2="243" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-s4g)"/>
  <rect x="550" y="202" width="215" height="82" rx="10" fill="#2f7d4f"/>
  <text x="657" y="238" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">202 Accepted</text>
  <text x="657" y="262" text-anchor="middle" font-size="16" fill="#d9f2e3">returns in ms</text>

  <line x1="767" y1="243" x2="817" y2="243" stroke="#336791" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#m-s4b)"/>
  <rect x="823" y="202" width="263" height="82" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="954" y="238" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Worker sends later</text>
  <text x="954" y="262" text-anchor="middle" font-size="16" fill="#555">retries on SMTP 421</text>
</svg>`;

/* SVG 3 (Slide 5): Four pieces of @nestjs/bullmq wiring. */
const wiringSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="m-s5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-s5g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="12" width="242" height="118" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="129" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. BullModule.forRoot</text>
  <text x="129" y="74" text-anchor="middle" font-size="16" fill="#404040">shared Redis URL</text>
  <text x="129" y="100" text-anchor="middle" font-size="16" fill="#666">for every queue</text>

  <line x1="252" y1="71" x2="286" y2="71" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s5)"/>
  <rect x="292" y="12" width="246" height="118" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="415" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2. registerQueue</text>
  <text x="415" y="74" text-anchor="middle" font-size="16" fill="#404040">name: 'email'</text>
  <text x="415" y="100" text-anchor="middle" font-size="16" fill="#666">+ defaultJobOptions</text>

  <line x1="540" y1="71" x2="574" y2="71" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s5)"/>
  <rect x="580" y="12" width="240" height="118" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="700" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">3. @InjectQueue</text>
  <text x="700" y="74" text-anchor="middle" font-size="16" fill="#404040">BookingsController</text>
  <text x="700" y="100" text-anchor="middle" font-size="16" fill="#666">calls email.add(…)</text>

  <rect x="862" y="12" width="240" height="118" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="982" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">4. @Processor</text>
  <text x="982" y="74" text-anchor="middle" font-size="16" fill="#404040">extends WorkerHost</text>
  <text x="982" y="100" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">constructor DI → HopThu</text>

  <rect x="292" y="168" width="810" height="42" rx="10" fill="#336791"/>
  <text x="697" y="195" text-anchor="middle" font-size="18" font-weight="700" fill="#fff" font-family="Menlo,monospace">Redis · bull:email:wait  →  bull:email:active  →  completed / failed</text>

  <line x1="700" y1="132" x2="700" y2="162" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s5)"/>
  <text x="748" y="156" font-size="16" font-weight="700" fill="#b85a2b">enqueue</text>
  <line x1="982" y1="168" x2="982" y2="137" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-s5g)"/>
  <text x="1032" y="156" font-size="16" font-weight="700" fill="#1f6b40">process</text>
</svg>`;

/* SVG 4 (Slide 8): Separate API and Worker processes. */
const twoProcSvg = () => `<svg viewBox="0 0 1110 154" width="1110" height="154" font-family="Arial">
  <defs>
    <marker id="m-s8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-s8g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="12" width="320" height="130" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="170" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">API Process (VAI=api)</text>
  <text x="170" y="76" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">NestFactory.create()</text>
  <text x="170" y="104" text-anchor="middle" font-size="16" fill="#555">BookingsController only</text>
  <text x="170" y="128" text-anchor="middle" font-size="16" fill="#245077" font-weight="700">HTTP :41911 · no Worker</text>

  <line x1="334" y1="77" x2="404" y2="77" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-s8)"/>
  <text x="369" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">add()</text>

  <rect x="412" y="12" width="286" height="130" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Redis Queue</text>
  <text x="555" y="80" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#7a3d12">bull:email:wait</text>
  <text x="555" y="114" text-anchor="middle" font-size="16" fill="#555">jobs wait safely here</text>

  <line x1="702" y1="77" x2="772" y2="77" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-s8g)"/>
  <text x="737" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">drain</text>

  <rect x="780" y="12" width="320" height="130" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="940" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Worker (VAI=worker)</text>
  <text x="940" y="76" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">createApplicationContext()</text>
  <text x="940" y="104" text-anchor="middle" font-size="16" fill="#555">EmailProcessor + HopThu</text>
  <text x="940" y="128" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">no HTTP · scale separately</text>
</svg>`;

/* SVG 5 (Slide 10): Exponential backoff timeline (1,850 ms real run). */
const backoffSvg = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <defs><marker id="m-s10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <line x1="30" y1="142" x2="1080" y2="142" stroke="#404040" stroke-width="3" marker-end="url(#m-s10)"/>
  <text x="50" y="168" font-size="16" fill="#666">0 ms</text>
  <text x="415" y="168" font-size="16" fill="#666">~600 ms</text>
  <text x="900" y="168" font-size="16" fill="#666">~1,700 ms</text>
  <text x="1025" y="168" font-size="16" font-weight="700" fill="#1f6b40">1,850 ms</text>

  <rect x="30" y="34" width="150" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="105" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Attempt 1</text>
  <text x="105" y="96" text-anchor="middle" font-size="16" fill="#c0392b">421 (100 ms)</text>

  <rect x="192" y="54" width="210" height="48" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="297" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">backoff: 500 ms</text>

  <rect x="414" y="34" width="150" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="489" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Attempt 2</text>
  <text x="489" y="96" text-anchor="middle" font-size="16" fill="#c0392b">421 (100 ms)</text>

  <rect x="576" y="54" width="310" height="48" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="731" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">exponential backoff: 1,000 ms</text>

  <rect x="898" y="34" width="176" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="986" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Attempt 3 ✓</text>
  <text x="986" y="96" text-anchor="middle" font-size="16" fill="#1f6b40">đã gửi (100 ms)</text>

  <text x="555" y="197" text-anchor="middle" font-size="17" fill="#336791" font-weight="700">Real run: finishedOn (1795484497682) − timestamp (1795484495832) = 1,850 ms</text>
</svg>`;

/* SVG 6 (Slide 11): 4 ways one approval becomes two emails. */
const fourWaysSvg = () => `<svg viewBox="0 0 1110 336" width="1110" height="336" font-family="Arial">
  <rect x="8" y="8" width="538" height="152" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="28" y="42" font-size="21" font-weight="800" fill="#a52a1d">a) Lecturer double-clicks</text>
  <text x="28" y="76" font-size="18" fill="#404040">Two POST /bookings/7/approve requests</text>
  <text x="28" y="106" font-size="17" font-family="Menlo,monospace" fill="#7a3d12">emailJob: "1"  +  emailJob: "2"</text>
  <text x="28" y="140" font-size="18" font-weight="700" fill="#c0392b">→ 2 separate jobs → 2 emails sent</text>

  <rect x="564" y="8" width="538" height="152" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="584" y="42" font-size="21" font-weight="800" fill="#1f6b40">b) Deterministic jobId (dedup)</text>
  <text x="584" y="76" font-size="18" fill="#404040">Pass fixed id: { jobId: 'approved-7' }</text>
  <text x="584" y="106" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">2nd add() sees existing id → ignored</text>
  <text x="584" y="140" font-size="18" font-weight="700" fill="#1f6b40">→ 1 job → 1 email ✓ (while job exists)</text>

  <rect x="8" y="176" width="538" height="152" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="28" y="210" font-size="21" font-weight="800" fill="#b85a2b">c) jobId + removeOnComplete: true</text>
  <text x="28" y="244" font-size="18" fill="#404040">Job finishes → BullMQ deletes it from Redis</text>
  <text x="28" y="274" font-size="17" font-family="Menlo,monospace" fill="#7a3d12">approved-7 is free again on page reload</text>
  <text x="28" y="308" font-size="18" font-weight="700" fill="#c0392b">→ 2nd click accepted → 2 emails sent</text>

  <rect x="564" y="176" width="538" height="152" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="584" y="210" font-size="21" font-weight="800" fill="#a52a1d">d) Worker crashes after send (kill -9)</text>
  <text x="584" y="244" font-size="18" fill="#404040">Email sent, then process dies before ack</text>
  <text x="584" y="274" font-size="17" font-family="Menlo,monospace" fill="#7a3d12">lock expires → stalled → ats=2, atm=1</text>
  <text x="584" y="308" font-size="18" font-weight="700" fill="#c0392b">→ new worker re-runs → 2 emails sent</text>
</svg>`;

/* SVG 7 (Slide 13): removeOnComplete: true erases jobId deduplication. */
const removeOnCompleteSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="m-s13" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-s13r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="22" width="180" height="114" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="96" y="56" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. Click #1</text>
  <text x="96" y="86" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">approved-7</text>
  <text x="96" y="114" text-anchor="middle" font-size="16" fill="#555">added to Redis</text>

  <line x1="188" y1="79" x2="216" y2="79" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s13)"/>
  <rect x="222" y="22" width="180" height="114" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="312" y="56" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">2. Completed</text>
  <text x="312" y="86" text-anchor="middle" font-size="16" fill="#1f6b40">email #1 sent ✓</text>
  <text x="312" y="114" text-anchor="middle" font-size="16" fill="#555">job finishes</text>

  <line x1="404" y1="79" x2="432" y2="79" stroke="#c0392b" stroke-width="3" marker-end="url(#m-s13r)"/>
  <rect x="438" y="14" width="234" height="130" rx="10" fill="#c0392b"/>
  <text x="555" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">3. Auto-removed</text>
  <text x="555" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#fff3c4">removeOnComplete: true</text>
  <text x="555" y="108" text-anchor="middle" font-size="16" fill="#fde2e0">job DELETED now!</text>
  <text x="555" y="132" text-anchor="middle" font-size="16" fill="#fde2e0">id is free again</text>

  <line x1="674" y1="79" x2="702" y2="79" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s13)"/>
  <rect x="708" y="22" width="180" height="114" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="798" y="56" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">4. Click #2</text>
  <text x="798" y="86" text-anchor="middle" font-size="16" fill="#404040">page reloaded</text>
  <text x="798" y="114" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#7a3d12">approved-7 OK!</text>

  <line x1="890" y1="79" x2="918" y2="79" stroke="#c0392b" stroke-width="3" marker-end="url(#m-s13r)"/>
  <rect x="924" y="22" width="180" height="114" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="1014" y="56" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">5. Duplicate</text>
  <text x="1014" y="86" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">email #2 sent ✗</text>
  <text x="1014" y="114" text-anchor="middle" font-size="16" fill="#555">dedup was lost</text>

  <text x="555" y="192" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">A jobId only deduplicates WHILE the job still exists in Redis.</text>
</svg>`;

/* SVG 8 (Slide 14): Stalled job crash window (kill -9 after send). */
const stalledSvg = () => `<svg viewBox="0 0 1110 154" width="1110" height="154" style="flex-shrink:0" font-family="Arial">
  <defs><marker id="m-s14" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="6" width="374" height="110" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="193" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Worker 1 (pid 3772843)</text>
  <rect x="22" y="46" width="152" height="54" rx="8" fill="#2f7d4f"/>
  <text x="98" y="79" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">1. Email sent ✓</text>
  <rect x="184" y="46" width="180" height="54" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="274" y="69" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">2. DB work (3s)</text>
  <text x="274" y="91" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">💥 kill -9 at 1s</text>

  <line x1="384" y1="61" x2="424" y2="61" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s14)"/>
  <rect x="430" y="6" width="286" height="110" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="573" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Lock expires (3s)</text>
  <text x="573" y="68" text-anchor="middle" font-size="16" fill="#404040">stalledInterval (1s) checks</text>
  <text x="573" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">moves job 1 → wait (stc = 1)</text>

  <line x1="720" y1="61" x2="760" y2="61" stroke="#c0392b" stroke-width="3" marker-end="url(#m-s14)"/>
  <rect x="766" y="6" width="338" height="110" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="935" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Worker 2 (pid 3780779)</text>
  <text x="935" y="68" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">3. Re-runs job 1 → 2nd email!</text>
  <text x="935" y="96" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">ats=2  atm=1  stc=1</text>

  <text x="555" y="144" text-anchor="middle" font-size="17" fill="#555">A sent email cannot be rolled back when the process dies between send and job completion.</text>
</svg>`;

/* SVG 9 (Slide 16): NestJS 3-phase shutdown collision on SIGTERM. */
const shutdownSvg = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" style="flex-shrink:0" font-family="Arial">
  <defs><marker id="m-s16" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <rect x="6" y="66" width="136" height="84" rx="10" fill="#404040"/>
  <text x="74" y="102" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">SIGTERM</text>
  <text x="74" y="128" text-anchor="middle" font-size="16" fill="#ddd">deploy / scale</text>
  <line x1="144" y1="108" x2="174" y2="108" stroke="#404040" stroke-width="3" marker-end="url(#m-s16)"/>

  <rect x="180" y="6" width="356" height="212" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="358" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Phase 1 · onModuleDestroy</text>
  <rect x="196" y="46" width="324" height="54" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="358" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">@nestjs/bullmq → worker.close()</text>
  <text x="358" y="92" text-anchor="middle" font-size="16" fill="#555">waits 2.5s for in-flight job</text>
  <rect x="196" y="112" width="324" height="54" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="358" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">✗ HopThu.onModuleDestroy()</text>
  <text x="358" y="158" text-anchor="middle" font-size="16" fill="#a52a1d">calls r.quit() AT THE SAME TIME!</text>
  <text x="358" y="198" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">⇒ Connection is closed.</text>

  <line x1="538" y1="108" x2="566" y2="108" stroke="#404040" stroke-width="3" marker-end="url(#m-s16)"/>
  <rect x="572" y="42" width="210" height="132" rx="12" fill="#f5f5f5" stroke="#999" stroke-width="2"/>
  <text x="677" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#555">Phase 2</text>
  <text x="677" y="108" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">beforeApplication</text>
  <text x="677" y="130" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">Shutdown</text>
  <text x="677" y="158" text-anchor="middle" font-size="16" fill="#666">after Phase 1</text>

  <line x1="784" y1="108" x2="812" y2="108" stroke="#404040" stroke-width="3" marker-end="url(#m-s16)"/>
  <rect x="818" y="6" width="286" height="212" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="961" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Phase 3 · onAppShutdown</text>
  <rect x="834" y="62" width="254" height="82" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="961" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">✓ HopThu / Prisma close</text>
  <text x="961" y="120" text-anchor="middle" font-size="16" fill="#555">runs AFTER worker.close()</text>
  <text x="961" y="176" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">In-flight job finishes</text>
  <text x="961" y="200" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">and sends email ✓</text>
</svg>`;

/* Thin-stroke 24x24 icons for Slide 2 icards. */
const icoPlug = iconSvg('<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v4a6 6 0 0 1-12 0V8z"/>', '#336791');
const icoSplit = iconSvg('<rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/><path d="M10 12h4"/>', '#2f7d4f');
const icoRetry = iconSvg('<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>', '#e08a1e');
const icoPower = iconSvg('<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/>', '#c0392b');

export const slides = lamDeck(meta, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Queues with @nestjs/bullmq:<br>producers, processors &amp; retries',
    sub: 'Wiring, DI, separate workers, idempotency —<br>and the Nest graceful-shutdown trap.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `
<p style="margin:0;font-size:22px">Every command and log in this lesson ran on real <b>Node 22 · Nest 12 · Redis · BullMQ 6</b>.</p>
${icards([
  [icoPlug, 'Nest wiring & DI', `Four pieces: ${c('forRoot')}, ${c('registerQueue')}, ${c('@InjectQueue')}, and ${c('@Processor')} with full constructor DI.`],
  [icoSplit, 'Separate processes', `Run API with ${c('create()')} and workers with ${c('createApplicationContext()')} — scale each on its own.`],
  [icoRetry, 'Retries & 4 duplicate traps', `Why retries are off by default, and four measured ways one approval becomes two emails.`],
  [icoPower, 'Shutdown & unit tests', `Why ${c('onModuleDestroy')} kills in-flight jobs, the ${c('onApplicationShutdown')} fix, and testing without Redis.`],
], 2, { fs: 19 })}
${box('Scope · Node.js Chapter 13', `How BullMQ stores jobs in Redis is taught in <b>Node.js 13.2–13.5</b>. This lesson focuses on the <b>NestJS integration</b> and production failure modes.`, 'lam')}`,
  },

  /* 3. Everyday analogy */
  {
    t: 'Everyday analogy: the laundry counter',
    body: `
${laundrySvg()}
${two(
  box('Failure 1 · Producer duplicate', 'You hand in the <b>same bag twice</b> → two tickets, washed twice. Stopping this takes a fixed ticket id.', 'do2'),
  box('Failure 2 · Worker quits mid-load', 'One washer stops halfway → the next person <b>starts the load again</b>. Most of queue engineering is about these two cases.', ''),
)}`,
  },

  /* 4. Why a queue */
  {
    t: 'Why move email out of the HTTP request?',
    body: `
${syncVsAsyncSvg()}
${two(
  box('What @nestjs/bullmq gives you', `Module wiring, DI inside processors, separate worker entry points, and automatic ${c('worker.close()')} on shutdown.`, 'xanh'),
  box('What it does NOT give you', `<b>No default retries</b>, no automatic deduplication, and <b>never exactly-once</b> delivery — you must design those in.`, 'do2'),
)}`,
  },

  /* 5. Wiring: four pieces */
  {
    t: 'Wiring @nestjs/bullmq: four pieces',
    body: `
${wiringSvg()}
${bang(
  ['Piece', 'Role in NestJS'],
  [
    [c('BullModule.forRoot'), `Shared Redis connection for all queues (use ${c('forRootAsync')} + ${c('ConfigService')} in production, Milestone 9.5).`],
    [c('BullModule.registerQueue'), `Creates the ${c('Queue')} provider and sets ${c('defaultJobOptions')} (${c('attempts')}, ${c('backoff')}, ${c('removeOnComplete')}).`],
    [c("@InjectQueue('email')"), `Injects a typed ${c('Queue<DuyetJob>')} into any controller or service so it can call ${c('add()')}.`],
    [c('@Processor') + ' + ' + c('WorkerHost'), `Nest’s explorer spawns a BullMQ ${c('Worker')} calling ${c('process(job)')}; second arg passes ${c('concurrency')}, ${c('lockDuration')}, ${c('stalledInterval')}.`],
  ],
  { co: 18, crit: true },
)}`,
  },

  /* 6. Module & Producer code */
  {
    t: 'AppModule & Producer (BookingsController)',
    body: `
${two(
  ts(`const VAI = process.env.VAI ?? 'all';
@Module({
  imports: [
    BullModule.forRoot({
      connection: { url: process.env.REDIS_URL },
    }),
    BullModule.registerQueue({ name: 'email' }),
  ],
  controllers: VAI === 'worker'
    ? [] : [BookingsController],
  providers: VAI === 'api'
    ? [] : [EmailProcessor, HopThu],
})
export class AppModule91 {}`, { sm: true, hl: [4, 7, 9, 11] }),
  ts(`@Controller('bookings')
export class BookingsController {
  constructor(@InjectQueue('email')
    private readonly email: Queue<DuyetJob>) {}
  @Post(':id/approve') @HttpCode(202)
  async approve(
    @Param('id', ParseIntPipe) id: number) {
    const job = await this.email.add(
      'booking-approved',
      { bookingId: id, to: \`sv\${id}@fpt.edu.vn\` },
      process.env.JOB_ID
        ? { jobId: \`approved-\${id}\` } : {});
    return { status: 'APPROVED', emailJob: job.id };
  } }`, { sm: true, hl: [3, 5, 8] }),
)}
${box('One module, two roles', `The ${c('VAI')} env flag boots the same module as ${c('all')}, ${c('api')} (controller only), or ${c('worker')} (processor only). Returning <b>202 Accepted</b> tells the client the job is queued.`, 'lam')}`,
  },

  /* 7. Processor with DI & first real run */
  {
    t: 'Processor with DI & first real run',
    body: `
${ts(`@Processor('email', { concurrency: 5, lockDuration: 3000, stalledInterval: 1000 })
export class EmailProcessor extends WorkerHost {
  constructor(private readonly hopThu: HopThu) { super(); } // DI like any provider
  async process(job: Job<DuyetJob>) {
    switch (job.name) {
      case 'booking-approved': {
        const key = process.env.IDEM ? \`approved:\${job.data.bookingId}\` : undefined;
        const kq = await this.hopThu.gui(job.data.to, \`Lịch #\${job.data.bookingId} đã được duyệt\`, key);
        this.log.log(\`job \${job.id} lần \${job.attemptsMade + 1}: \${kq}\`); return kq; }
      default: throw new Error(\`job lạ: \${job.name}\`);
    } } }`, { sm: true, hl: [1, 3, 10] })}
${term(`$ curl -s -X POST localhost:41911/bookings/7/approve
{"status":"APPROVED","emailJob":"1"}
$ curl -s -X POST localhost:41911/bookings/8/approve
{"status":"APPROVED","emailJob":"2"}
$ redis-cli LRANGE nst:hopthu 0 -1
sv7@fpt.edu.vn | Lịch #7 đã được duyệt
sv8@fpt.edu.vn | Lịch #8 đã được duyệt
[Nest] LOG [EmailProcessor] job 1 lần 1: đã gửi`, { sm: true, hl: [6, 8] })}
<p class="nho" style="margin:0"><b>HopThu</b> appends to Redis list ${c('nst:hopthu')} — like real SMTP, sent mail survives crashes and cannot be undone.</p>`,
  },

  /* 8. Separate processes */
  {
    t: 'API and worker in separate processes',
    body: `
${twoProcSvg()}
${two(
  cot(
    ts(`const app = process.env.VAI === 'worker'
  ? await NestFactory
      .createApplicationContext(AppModule91)
  : await NestFactory.create(AppModule91);
if (process.env.HOOKS)
  app.enableShutdownHooks();
if (process.env.VAI !== 'worker')
  await (app as any).listen(41911, '127.0.0.1');`, { sm: true, hl: [3] }),
    box('Independent scaling', 'With no worker running, jobs wait safely in Redis. Start workers and they drain the queue — e.g. <b>3 API replicas + 2 workers</b>.', 'xanh'),
  ),
  term(`$ curl -s -X POST localhost:41911/bookings/9/approve
{"status":"APPROVED","emailJob":"1"}
$ redis-cli LLEN bull:email:wait
1
$ redis-cli LLEN nst:hopthu
0
# start worker (createApplicationContext, no HTTP)
$ redis-cli LLEN bull:email:wait
0
$ redis-cli LRANGE nst:hopthu 0 -1
sv9@fpt.edu.vn | Lịch #9 đã được duyệt`, { sm: true, hl: [4, 9, 11] }),
)}`,
  },

  /* 9. Retries are NOT on by default */
  {
    t: 'Retries are NOT on by default',
    body: `
${ts(`BullModule.registerQueue({
  name: 'email',
  defaultJobOptions: { attempts: 3, backoff: { type: 'exponential', delay: 500 } },
})`, { sm: true, hl: [3] })}
${two(
  cot(
    term(`$ curl -s -X POST …/bookings/7/approve
{"status":"APPROVED","emailJob":"1"}
$ redis-cli ZCARD bull:email:failed
1
$ redis-cli HMGET bull:email:1 ats atm failedReason
1
1
421 SMTP tạm thời từ chối
[Nest] WARN … job 1 hỏng lần 1: 421 SMTP…`, { sm: true, hl: [4, 8], title: 'default · no attempts (FAIL=2)' }),
    box('Failed forever', `One transient SMTP 421 error moves the job to ${c('bull:email:failed')} with <b>0 emails sent</b>.`, 'do2'),
  ),
  cot(
    term(`$ redis-cli HMGET bull:email:1 atm timestamp finishedOn
3
1795484495832
1795484497682
$ redis-cli LRANGE nst:hopthu 0 -1
sv7@fpt.edu.vn | Lịch #7 đã được duyệt
[Nest] WARN … job 1 hỏng lần 1: 421 SMTP…
[Nest] WARN … job 1 hỏng lần 2: 421 SMTP…
[Nest] LOG  … job 1 lần 3: đã gửi`, { sm: true, hl: [2, 6, 9], title: 'ATTEMPTS=3 · exponential 500ms (FAIL=2)' }),
    box('Recovered on attempt 3', `Set ${c('attempts')} + ${c('backoff')} once in ${c('registerQueue({ defaultJobOptions })')} — never per call site.`, 'xanh'),
  ),
)}`,
  },

  /* 10. Backoff timeline & BullMQ 6 Redis fields */
  {
    t: 'Backoff timeline & BullMQ 6 Redis fields',
    body: `
${backoffSvg()}
${bang(
  ['Redis field', 'Meaning in BullMQ 6 (bull:email:&lt;id&gt;)'],
  [
    [c('atm'), `<b>Attempts made</b> — incremented when an attempt finishes or fails. Does <b>not</b> count stalled re-runs.`],
    [c('ats'), `<b>Attempts started</b> — incremented every time a worker starts the job (including stalled re-runs).`],
    [c('stc'), `<b>Stalled count</b> — how many times the worker lock expired while the job was active.`],
    [c('failedReason'), `Message of the last error thrown by ${c('process(job)')} (e.g. ${c('421 SMTP tạm thời từ chối')}).`],
  ],
  { co: 19, crit: true, cap: 'Inspect any job hash with redis-cli HMGET bull:email:&lt;id&gt; ats atm stc failedReason' },
)}`,
  },

  /* 11. Four ways overview */
  {
    t: 'Four ways one approval becomes two emails',
    body: `
${fourWaysSvg()}
${box('Two distinct sources of duplicates', `<b>Producer side (a–c):</b> duplicate ${c('add()')} calls — defend with deterministic ${c('jobId')} + keeping completed jobs (or DB uniqueness). <b>Worker side (d):</b> crash after side effect — defend with an <b>idempotent handler</b>.`, 'lam')}`,
  },

  /* 12. Double-click vs jobId */
  {
    t: 'Producer duplicates: double-click vs jobId',
    body: `
${vsd(
  term(`$ curl -s -X POST …/bookings/7/approve
{"status":"APPROVED","emailJob":"1"}
$ curl -s -X POST …/bookings/7/approve
{"status":"APPROVED","emailJob":"2"}
$ redis-cli LRANGE nst:hopthu 0 -1
sv7@fpt.edu.vn | Lịch #7 đã được duyệt
sv7@fpt.edu.vn | Lịch #7 đã được duyệt
[Nest] LOG … job 1 lần 1: đã gửi
[Nest] LOG … job 2 lần 1: đã gửi`, { sm: true, hl: [2, 4, 6, 7], title: 'no jobId (double-click)' }),
  term(`$ curl -s -X POST …/bookings/7/approve
{"status":"APPROVED","emailJob":"approved-7"}
$ curl -s -X POST …/bookings/7/approve
{"status":"APPROVED","emailJob":"approved-7"}
$ redis-cli LRANGE nst:hopthu 0 -1
sv7@fpt.edu.vn | Lịch #7 đã được duyệt
[Nest] LOG … job approved-7 lần 1: đã gửi`, { sm: true, hl: [2, 4, 6], title: 'JOB_ID=1 → jobId: approved-7' }),
  '✗ Without jobId — 2 jobs, 2 emails',
  '✓ With deterministic jobId — 1 email',
)}
${box('Why it works', `Passing ${c('{ jobId: `approved-${id}` }')} tells BullMQ to <b>ignore</b> any second ${c('add()')} while a job with that id still exists in Redis — including after completion, as long as completed jobs are kept.`, 'xanh')}`,
  },

  /* 13. The removeOnComplete: true trap */
  {
    t: 'The removeOnComplete: true trap',
    body: `
${removeOnCompleteSvg()}
${vsd(
  `${ts(`defaultJobOptions: {
  removeOnComplete: true,
}`, { sm: true, hl: [2] })}<p style="font-size:19px;margin:8px 0 0">Copied into many projects to keep Redis small — but it <b>frees the jobId</b> the instant the job completes, so a reload sends email #2.</p>`,
  `${ts(`defaultJobOptions: {
  removeOnComplete: { age: 7 * 86400 },
}`, { sm: true, hl: [2] })}<p style="font-size:19px;margin:8px 0 0">Keep completed jobs for the entire deduplication window (e.g. 7 days), or enforce uniqueness in your <b>database</b>.</p>`,
  '✗ Erases deduplication immediately',
  '✓ Retain for the dedup window (or DB)',
)}`,
  },

  /* 14. Stalled jobs: kill -9 after sending */
  {
    t: 'Stalled jobs: worker dies after sending (kill -9)',
    body: `
${stalledSvg()}
${two(
  term(`$ redis-cli LRANGE nst:hopthu 0 -1   # 1s in
sv7@fpt.edu.vn | Lịch #7 đã được duyệt
$ kill -9 <pid>    # crash, OOM, forced deploy
# start a new worker, wait 5s
$ redis-cli HMGET bull:email:1 ats atm stc
2
1
1
$ redis-cli LRANGE nst:hopthu 0 -1
sv7@fpt.edu.vn | Lịch #7 đã được duyệt
sv7@fpt.edu.vn | Lịch #7 đã được duyệt`, { sm: true, hl: [6, 10, 11], title: 'SAU_GUI_MS=3000 · kill -9' }),
  cot(
    box('Two traps in one output', `<span style="font-size:19px">1) Student got <b>two emails</b> from one job.<br>2) Both logged ${c('job 1 lần 1')} — ${c('attemptsMade')} ignores stalls; check ${c('attemptsStarted')} (${c('ats=2')}).</span>`, 'do2'),
    box('At-least-once delivery', `<span style="font-size:19px">Retries, ${c('jobId')}, and locks cannot close this crash window. Queues give <b>at-least-once</b> delivery — handlers must be <b>idempotent</b>.</span>`, 'lam'),
  ),
  'r64',
)}`,
  },

  /* 15. Idempotent handler (IDEM=1) */
  {
    t: 'Fixing the crash window: idempotent handlers',
    body: `
${ts(`async gui(to: string, subject: string, idemKey?: string) {
  await new Promise((ok) => setTimeout(ok, Number(process.env.MAIL_MS ?? 100)));
  if (this.loiConLai > 0) { this.loiConLai--; throw new Error('421 SMTP tạm thời từ chối'); }
  if (idemKey && !(await this.r.set(\`nst:idem:\${idemKey}\`, '1', 'EX', 86400, 'NX')))
    return 'trùng khoá — bỏ qua';
  await this.r.rpush('nst:hopthu', \`\${to} | \${subject}\`);
  return 'đã gửi';
}`, { sm: true, hl: [4, 5] })}
${term(`$ redis-cli HMGET bull:email:1 ats atm stc
2
1
1
$ redis-cli LRANGE nst:hopthu 0 -1
sv7@fpt.edu.vn | Lịch #7 đã được duyệt
[Nest] LOG [EmailProcessor] job 1 lần 1: đã gửi
[Nest] LOG [EmailProcessor] job 1 lần 1: trùng khoá — bỏ qua`, { sm: true, hl: [6, 8], title: 'IDEM=1 · SAU_GUI_MS=3000 · kill -9' })}
${box('Real providers support this', `Pass a deterministic key (${c('approved:7')}) to <b>Stripe</b>, <b>Resend</b>, or <b>Postmark</b> — or guard DB mutations with a ${c('UNIQUE')} constraint / state check.`, 'xanh')}`,
  },

  /* 16. Graceful shutdown: the Nest-specific trap */
  {
    t: 'Graceful shutdown: the Nest-specific trap',
    body: `
${shutdownSvg()}
${bang(
  ['Setup (MAIL_MS=3000, SIGTERM at 0.5s)', 'Exit time', 'Active left', 'Result'],
  [
    [`No ${c('enableShutdownHooks()')}`, '.052 s', '1', 'Exits at once; job stranded until lock expires → stalled re-run'],
    [`Hooks + close in ${c('onModuleDestroy')}`, '2.50 s', '0', `<span class="do">Fails: Connection is closed.</span> (0 emails sent)`],
    [`Hooks + close in ${c('onApplicationShutdown')}`, '2.54 s', '0', `<span class="xanh">Email sent ✓</span> — clean drain before Redis closes`],
  ],
  { co: 18, crit: true, hl: [2] },
)}`,
  },

  /* 17. Graceful shutdown: real runs & PrismaService warning */
  {
    t: 'Shutdown runs & the PrismaService trap',
    body: `
${vsd(
  term(`$ kill -TERM 3902412
tiến trình thoát sau 2.50 s
$ redis-cli LRANGE nst:hopthu 0 -1

$ redis-cli LLEN bull:email:active
0
[Nest] WARN … job 1 hỏng lần 1: Connection is closed.`, { sm: true, hl: [2, 7], title: 'HopThu closes in onModuleDestroy' }),
  term(`$ kill -TERM 3931137
tiến trình thoát sau 2.54 s
$ redis-cli LRANGE nst:hopthu 0 -1
sv7@fpt.edu.vn | Lịch #7 đã được duyệt
$ redis-cli LLEN bull:email:active
0
[Nest] LOG … job 1 lần 1: đã gửi`, { sm: true, hl: [2, 4, 7], title: 'HopThu closes in onApplicationShutdown' }),
  '✗ Same phase as worker.close() → fails',
  '✓ Phase 3 waits for worker.close() → succeeds',
)}
${two(
  ts(`// inside @nestjs/bullmq (Phase 1)
onModuleDestroy() {
  return Promise.all(
    this.workers.map((worker) => worker.close()),
  );
}`, { sm: true, hl: [2, 4] }),
  box('Watch out for PrismaService!', `Chapter 6’s ${c('PrismaService')} disconnects in ${c('onModuleDestroy()')} — the exact same bug once workers write to PostgreSQL. Milestone 9.5 moves it to ${c('onApplicationShutdown()')}.`, 'do2'),
)}`,
  },

  /* 18. Real incident & On the job */
  {
    t: 'Real incident & on-the-job debugging',
    body: two(
      cot(
        box('⚠️ HBO Max · 17 June 2021', 'Subscribers received <b>“Integration Test Email #1”</b> (template for integration tests only). HBO Max apologised: <i>“yes, it was the intern”</i> (BleepingComputer, 18/06/2021). One bulk job multiplies a mistake by the entire list — and cannot be recalled.', 'do2'),
        box('Three practical guards', `<ul style="margin:4px 0 0;font-size:19px"><li><b>Never</b> store prod recipients or credentials in non-prod (Ch 5)</li><li>Add a <b>recipient allow-list</b> in the dev mailer</li><li><b>Cap</b> how many emails a single job may enqueue</li></ul><p style="margin:6px 0 0;font-size:17px;color:#666">Blaming the intern is the joke; letting a test reach the real list is the bug.</p>`, ''),
      ),
      cot(
        box('💼 On the job: “Students sometimes get 2 emails”', 'Nobody can reproduce it locally — nothing gets killed locally. Debug in this exact order:', 'lam'),
        steps([
          `Is there a deterministic ${c('jobId')}?`,
          `Is ${c('removeOnComplete: true')} erasing it?`,
          `Is the handler <b>idempotent</b> if run twice?`,
          `Read Redis hash: ${c('ats=2')} with ${c('atm=1')} ⇒ stalled re-run; match timestamp to pod restarts.`,
        ]),
        box('From “sometimes” to a test', 'Once the stalled re-run is confirmed, turn the race into a deterministic test (<b>Lab 9.4</b>).', 'xanh'),
      ),
    ),
  },

  /* 19. Exercise: unit-test processor without Redis */
  {
    t: 'Exercise: unit-test EmailProcessor without Redis',
    body: `
<p style="margin:0;font-size:20px"><b>15 min:</b> Unit-test ${c('EmailProcessor')} with a fake ${c('HopThu')} — (1) right recipient &amp; subject, (2) SMTP error rethrown for retry, (3) unknown job name throws.</p>
${ts(`const job = (n: string, data: object) => ({ id: '1', name: n, data, attemptsMade: 0 }) as unknown as Job;
describe('EmailProcessor', () => {
  const hopThu = { gui: vi.fn() }, p = new EmailProcessor(hopThu as unknown as HopThu);
  beforeEach(() => { hopThu.gui.mockReset().mockResolvedValue('đã gửi'); });
  it('booking-approved ⇒ sends & returns', async () => {
    const r = p.process(job('booking-approved', { bookingId: 7, to: 'sv7@fpt.edu.vn' }));
    await expect(r).resolves.toBe('đã gửi'); });
  it('SMTP 421 ⇒ rethrown', async () => { hopThu.gui.mockRejectedValue(new Error('421'));
    await expect(p.process(job('booking-approved', { bookingId: 7, to: 'x' }))).rejects.toThrow('421'); });
  it('unknown job ⇒ throws', async () => {
    await expect(p.process(job('booking-aproved', { bookingId: 7 }))).rejects.toThrow('job lạ'); });
});`, { sm: true, hl: [4] })}
${two(
  term(` RUN  v4.1.12 /home/sv/app
 ✓ src/b91/bt.spec.ts > booking-approved ⇒ … 6ms
 ✓ src/b91/bt.spec.ts > lỗi SMTP ⇒ … 1ms
 ✓ src/b91/bt.spec.ts > tên job lạ ⇒ … 1ms
 Test Files  1 passed (1)
      Tests  3 passed (3)  (Duration 579ms)`, { sm: true, hl: [5, 6], title: 'vitest run' }),
  box('Vitest gotcha: braces in beforeEach', `Without ${c('{ }')}, an arrow function <b>returns</b> the mock fn. Vitest treats a returned function as a cleanup hook and runs it after each test — failing the SMTP test!`, 'do2'),
)}`,
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself (interview questions)',
    giua: true,
    body: `
${steps([
  `Does BullMQ guarantee a job runs <b>exactly once</b>?`,
  `How do you stop a double-click from creating two jobs — and what setting breaks it?`,
  `How do you run workers separately from the HTTP API in NestJS?`,
  `What happens to an in-flight job during a deploy (${c('SIGTERM')})?`,
])}
${box('Answers', `<ol style="margin:4px 0 0;font-size:19px;gap:5px">
<li><b>No — at-least-once.</b> A worker can die after the side effect and before ack; the stalled job re-runs. Make handlers idempotent.</li>
<li>Use a deterministic ${c('jobId')}; do <b>not</b> pair with ${c('removeOnComplete: true')} (use ${c('age')} or deduplicate in the DB).</li>
<li>Register processors only in the worker role and boot with ${c('NestFactory.createApplicationContext()')} — Nest without HTTP.</li>
<li>With ${c('enableShutdownHooks()')}, ${c('@nestjs/bullmq')} calls ${c('worker.close()')} in ${c('onModuleDestroy')}; close shared resources in ${c('onApplicationShutdown')}.</li>
</ol>`, 'xanh')}`,
  },

  /* 21. Summary & Key terms */
  {
    t: 'Summary & key terms',
    body: `
${bang(
  ['Term', 'What to remember'],
  [
    ['Producer / Processor', `Enqueues jobs (${c('@InjectQueue')}) / runs them (${c('@Processor')} + ${c('WorkerHost')}, with full DI).`],
    [c('createApplicationContext'), 'Nest without HTTP — entry point for a dedicated worker process.'],
    [`${c('attempts')} / ${c('backoff')}`, `How many tries and how long to wait — <b>off by default</b>; set in ${c('defaultJobOptions')}.`],
    [`${c('jobId')} / Stalled job`, `Producer dedup while job exists / lock expired on crash → moved back to ${c('wait')}.`],
    ['At-least-once / Idempotent', 'A job may run more than once / running it twice has the exact effect of once.'],
  ],
  { co: 18, crit: true },
)}
${two(
  box('Production checklist', `<ul style="margin:4px 0 0;font-size:18px;gap:4px"><li>Split API &amp; worker processes; jobs wait safely in Redis</li><li>Set ${c('attempts')} + ${c('backoff')} once in ${c('registerQueue')}</li><li>Pair ${c('jobId')} with retention (${c('age')}) + idempotent handlers</li><li>Call ${c('enableShutdownHooks()')} &amp; close DB/Redis in ${c('onApplicationShutdown')}</li></ul>`, 'xanh'),
  box('Cross-links & next', `<p style="margin:0;font-size:18px"><b>Review:</b> Node.js 13.2–13.5 (BullMQ in Redis) · NestJS 2.4 (Lifecycle hooks).</p><p style="margin:8px 0 0;font-size:18px"><b>Coming up in Chapter 9:</b> Lab 9.4 (turn “sometimes 2 emails” into a test) &amp; Milestone 9.5 (${c('forRootAsync')} + moving ${c('PrismaService')} shutdown).</p>`, 'lam'),
)}`,
  },
]);
