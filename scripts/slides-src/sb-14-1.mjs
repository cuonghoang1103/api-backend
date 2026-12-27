/**
 * sb-14-1 — Spring Boot · Chapter 14 · Lesson 14.1 "@Async and executors" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (LabFlow c14 · Spring Boot 4.1.2 · Java 21 · PostgreSQL 16, 25/11/2026).
 * Mọi mã nguồn, thời gian đo, tên luồng và output đều lấy trực tiếp từ bài web nguồn.
 */
import {
  lamDeck, java, sql, term, bang, two, box, icards, iconSvg, steps, vsd, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-14-1',
  code: 'SB 14.1',
  title: '@Async and executors',
  sub: 'Proxy dispatch · thread pools & virtual threads · exceptions · SecurityContext · graceful shutdown',
};

/* Icon nét mảnh 1 màu cho icards */
const icBolt = (m = '#336791') => iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', m);
const icLayers = (m = '#2f7d4f') => iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', m);
const icAlert = (m = '#c0392b') => iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', m);
const icUser = (m = '#e08a1e') => iconSvg('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', m);
const icPower = (m = '#b85a2b') => iconSvg('<path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/>', m);
const icShield = (m = '#336791') => iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', m);
const icGauge = (m = '#2f7d4f') => iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', m);
const icTag = (m = '#e08a1e') => iconSvg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>', m);
const icCpu = (m = '#336791') => iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/>', m);

/* SVG #1: Everyday picture — phở shop cashier, ticket rail, kitchen pool. */
const phoShopSvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" style="flex:0 0 auto" font-family="Arial">
  <defs>
    <marker id="psA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="psG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="16" width="210" height="175" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="8" y="16" width="210" height="42" rx="12" fill="#336791"/>
  <text x="113" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Customer</text>
  <text x="113" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">HTTP Request</text>
  <text x="113" y="122" text-anchor="middle" font-size="16" fill="#444">Books a lab</text>
  <text x="113" y="150" text-anchor="middle" font-size="16" fill="#2f7d4f" font-weight="700">Gets #42 in 13 ms</text>
  <text x="113" y="176" text-anchor="middle" font-size="16" fill="#666">Does not wait 2 s</text>

  <line x1="220" y1="88" x2="262" y2="88" stroke="#b85a2b" stroke-width="3" marker-end="url(#psA)"/>
  <line x1="262" y1="132" x2="220" y2="132" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#psG)"/>
  <text x="241" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">order</text>
  <text x="241" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">202</text>

  <rect x="268" y="16" width="228" height="175" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="268" y="16" width="228" height="42" rx="12" fill="#e08a1e"/>
  <text x="382" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Cashier (Tomcat)</text>
  <text x="382" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#9a4a12">Takes order &amp; pays</text>
  <text x="382" y="122" text-anchor="middle" font-size="16" fill="#444">Clips ticket on rail</text>
  <text x="382" y="150" text-anchor="middle" font-size="16" fill="#444">Serves next customer</text>
  <text x="382" y="176" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Writes “An” on ticket</text>

  <line x1="498" y1="104" x2="540" y2="104" stroke="#b85a2b" stroke-width="3" marker-end="url(#psA)"/>

  <rect x="546" y="16" width="234" height="175" rx="14" fill="#f9f5ef" stroke="#b85a2b" stroke-width="2.5"/>
  <rect x="546" y="16" width="234" height="42" rx="12" fill="#b85a2b"/>
  <text x="663" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Ticket Rail (Queue)</text>
  <rect x="564" y="72" width="56" height="58" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="592" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#333">#42</text>
  <text x="592" y="120" text-anchor="middle" font-size="16" fill="#245077">An</text>
  <rect x="632" y="72" width="56" height="58" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="660" y="98" text-anchor="middle" font-size="16" font-weight="700" fill="#333">#43</text>
  <text x="660" y="120" text-anchor="middle" font-size="16" fill="#245077">Bình</text>
  <rect x="700" y="72" width="56" height="58" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="4 3"/>
  <text x="728" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">full!</text>
  <text x="663" y="156" text-anchor="middle" font-size="16" fill="#444">Queue capacity limit</text>
  <text x="663" y="178" text-anchor="middle" font-size="16" fill="#c0392b" font-weight="700">Full → reject ticket</text>

  <line x1="782" y1="104" x2="824" y2="104" stroke="#b85a2b" stroke-width="3" marker-end="url(#psA)"/>

  <rect x="830" y="16" width="272" height="175" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="830" y="16" width="272" height="42" rx="12" fill="#2f7d4f"/>
  <text x="966" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Kitchen (Thread Pool)</text>
  <rect x="848" y="72" width="110" height="42" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="903" y="99" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Cook 1</text>
  <rect x="972" y="72" width="110" height="42" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1027" y="99" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Cook 2…</text>
  <text x="966" y="144" text-anchor="middle" font-size="16" fill="#444">Cooks soup (2 s SMTP)</text>
  <text x="966" y="172" text-anchor="middle" font-size="16" fill="#c0392b" font-weight="700">Burned? Nobody hears!</text>

  <rect x="8" y="212" width="1094" height="72" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="555" y="242" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">Five parts of @Async in one picture:</text>
  <text x="555" y="270" text-anchor="middle" font-size="16" fill="#404040">Pool (cooks) · Queue (ticket rail) · Reject (rail full) · Lost error (burned soup) · Context (name on ticket)</text>
</svg>`;

/* SVG #2: Proxy dispatch vs self-invocation bypass. */
const proxySvg = () => `<svg viewBox="0 0 1110 280" width="1110" height="280" style="flex:0 0 auto" font-family="Arial">
  <defs>
    <marker id="pxG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="pxR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>

  <rect x="8" y="6" width="1094" height="124" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="34" font-size="18" font-weight="800" fill="#1f6b40">✓ External call goes through Spring CGLIB proxy → runs on TaskExecutor (13 ms HTTP 202)</text>

  <rect x="26" y="50" width="210" height="62" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="131" y="76" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Controller</text>
  <text x="131" y="100" text-anchor="middle" font-size="16" fill="#555">http-nio-8080-exec</text>
  <line x1="238" y1="81" x2="292" y2="81" stroke="#2f7d4f" stroke-width="3" marker-end="url(#pxG)"/>
  <text x="265" y="71" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">gui()</text>

  <rect x="298" y="50" width="235" height="62" rx="10" fill="#e08a1e" stroke="#b85a2b" stroke-width="2"/>
  <text x="415" y="76" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Spring Proxy</text>
  <text x="415" y="100" text-anchor="middle" font-size="16" fill="#fff7ef">submits &amp; returns fast</text>
  <line x1="535" y1="81" x2="588" y2="81" stroke="#2f7d4f" stroke-width="3" marker-end="url(#pxG)"/>

  <rect x="594" y="50" width="225" height="62" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="706" y="76" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">TaskExecutor</text>
  <text x="706" y="100" text-anchor="middle" font-size="16" fill="#555">picks thread task-1</text>
  <line x1="821" y1="81" x2="868" y2="81" stroke="#2f7d4f" stroke-width="3" marker-end="url(#pxG)"/>

  <rect x="874" y="50" width="210" height="62" rx="10" fill="#2f7d4f"/>
  <text x="979" y="76" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">ThongBaoAsync</text>
  <text x="979" y="100" text-anchor="middle" font-size="16" fill="#e6f7ed">2 s email on task-1</text>

  <rect x="8" y="146" width="1094" height="126" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="26" y="174" font-size="18" font-weight="800" fill="#a52a1d">✗ Self-invocation via this.gui() bypasses the proxy → runs synchronously (2,009 ms!)</text>

  <rect x="26" y="192" width="210" height="62" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="131" y="218" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Controller</text>
  <text x="131" y="242" text-anchor="middle" font-size="16" fill="#555">http-nio-8080-exec-5</text>
  <line x1="238" y1="223" x2="292" y2="223" stroke="#c0392b" stroke-width="3" marker-end="url(#pxR)"/>

  <rect x="298" y="192" width="170" height="62" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="383" y="218" text-anchor="middle" font-size="17" font-weight="700" fill="#999">Proxy</text>
  <text x="383" y="242" text-anchor="middle" font-size="16" fill="#c0392b">not @Async</text>
  <line x1="470" y1="223" x2="520" y2="223" stroke="#c0392b" stroke-width="3" marker-end="url(#pxR)"/>

  <rect x="526" y="192" width="558" height="62" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="805" y="218" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">guiVaGhiNhan() → this.gui()  (proxy skipped!)</text>
  <text x="805" y="242" text-anchor="middle" font-size="16" fill="#555">Blocks http-nio-8080-exec-5 for 2,009 ms (like @Transactional)</text>
</svg>`;

/* SVG #3: 100 x 1s jobs benchmark bar chart across 3 executors. */
const benchBarsSvg = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" style="flex:0 0 auto" font-family="Arial">
  <rect x="6" y="4" width="1098" height="196" rx="12" fill="#fafafa" stroke="#d8d8d8" stroke-width="2"/>
  <text x="26" y="34" font-size="18" font-weight="800" fill="#262626">Measured wall time for 100 × 1-second jobs (LabFlow · Java 21 · Spring Boot 4.1.2)</text>

  <text x="26" y="76" font-size="17" font-weight="700" fill="#245077">Default pool (8)</text>
  <rect x="220" y="54" width="650" height="32" rx="6" fill="#336791"/>
  <text x="884" y="77" font-size="17" font-weight="800" fill="#245077">13,014 ms · 100 done</text>

  <text x="26" y="124" font-size="17" font-weight="700" fill="#1f6b40">Virtual threads</text>
  <rect x="220" y="102" width="52" height="32" rx="6" fill="#2f7d4f"/>
  <text x="286" y="125" font-size="17" font-weight="800" fill="#1f6b40">1,014 ms · 100 concurrent · 100 done</text>

  <text x="26" y="172" font-size="17" font-weight="700" fill="#b85a2b">Bounded (4/8/20)</text>
  <rect x="220" y="150" width="200" height="32" rx="6" fill="#e08a1e"/>
  <text x="434" y="173" font-size="17" font-weight="800" fill="#b85a2b">4,009 ms · 28 done · <tspan fill="#c0392b">72 rejected fast!</tspan></text>
</svg>`;

/* SVG #4: ThreadPoolTaskExecutor growth order (core=4, queue=20, max=8). */
const poolGrowthSvg = () => `<svg viewBox="0 0 1110 305" width="1110" height="305" style="flex:0 0 auto" font-family="Arial">
  <defs><marker id="pgA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>

  <rect x="8" y="12" width="246" height="220" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="8" y="12" width="246" height="44" rx="12" fill="#336791"/>
  <text x="131" y="41" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">1 · Core threads</text>
  <text x="131" y="90" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Jobs 1 – 4</text>
  <text x="131" y="126" text-anchor="middle" font-size="17" fill="#333">Start core threads</text>
  <text x="131" y="154" text-anchor="middle" font-size="17" fill="#333">task-1 … task-4</text>
  <text x="131" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">4 running · 0 queued</text>

  <line x1="256" y1="122" x2="286" y2="122" stroke="#b85a2b" stroke-width="3" marker-end="url(#pgA)"/>

  <rect x="292" y="12" width="246" height="220" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="292" y="12" width="246" height="44" rx="12" fill="#e08a1e"/>
  <text x="415" y="41" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">2 · Fill the queue</text>
  <text x="415" y="90" text-anchor="middle" font-size="22" font-weight="800" fill="#9a4a12">Jobs 5 – 24</text>
  <text x="415" y="126" text-anchor="middle" font-size="17" fill="#333">Wait in 20-slot queue</text>
  <text x="415" y="154" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">NO new threads yet!</text>
  <text x="415" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">4 running · 20 queued</text>

  <line x1="540" y1="122" x2="570" y2="122" stroke="#b85a2b" stroke-width="3" marker-end="url(#pgA)"/>

  <rect x="576" y="12" width="246" height="220" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="576" y="12" width="246" height="44" rx="12" fill="#2f7d4f"/>
  <text x="699" y="41" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">3 · Grow to max</text>
  <text x="699" y="90" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Jobs 25 – 28</text>
  <text x="699" y="126" text-anchor="middle" font-size="17" fill="#333">Queue is FULL →</text>
  <text x="699" y="154" text-anchor="middle" font-size="17" fill="#333">spawn task-5 … task-8</text>
  <text x="699" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">8 running · 20 queued</text>

  <line x1="824" y1="122" x2="854" y2="122" stroke="#b85a2b" stroke-width="3" marker-end="url(#pgA)"/>

  <rect x="860" y="12" width="242" height="220" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="860" y="12" width="242" height="44" rx="12" fill="#c0392b"/>
  <text x="981" y="41" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">4 · Reject</text>
  <text x="981" y="90" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Jobs 29 – 100</text>
  <text x="981" y="126" text-anchor="middle" font-size="17" fill="#333">Pool &amp; queue full →</text>
  <text x="981" y="154" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">TaskRejectedException</text>
  <text x="981" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">72 rejected in caller</text>

  <rect x="8" y="248" width="1094" height="48" rx="10" fill="#fffaf5" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="278" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">Classic interview trap: ThreadPoolExecutor grows above core ONLY after the queue is completely full.</text>
</svg>`;

/* SVG #5: Exceptions — void vs CompletableFuture. */
const exceptionSvg = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" style="flex:0 0 auto" font-family="Arial">
  <defs>
    <marker id="exR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="exG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="6" width="536" height="192" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="8" y="6" width="536" height="40" rx="10" fill="#c0392b"/>
  <text x="276" y="33" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">@Async void — caller never knows</text>
  <rect x="26" y="62" width="185" height="52" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="118" y="85" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">HTTP Caller</text>
  <text x="118" y="106" text-anchor="middle" font-size="16" fill="#2f7d4f">got 202 already</text>
  <rect x="258" y="62" width="268" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="392" y="85" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">task-1 throws SMTP 552</text>
  <text x="392" y="106" text-anchor="middle" font-size="16" fill="#555">no caller waiting</text>
  <line x1="392" y1="116" x2="392" y2="140" stroke="#c0392b" stroke-width="3" marker-end="url(#exR)"/>
  <rect x="26" y="144" width="500" height="42" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="276" y="171" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">AsyncUncaughtExceptionHandler → 1 ERROR log line</text>

  <rect x="566" y="6" width="536" height="192" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="566" y="6" width="536" height="40" rx="10" fill="#2f7d4f"/>
  <text x="834" y="33" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">@Async CompletableFuture&lt;T&gt; — error travels</text>
  <rect x="584" y="62" width="222" height="52" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="695" y="85" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">task-1 throws 552</text>
  <text x="695" y="106" text-anchor="middle" font-size="16" fill="#555">stored inside Future</text>
  <line x1="808" y1="88" x2="848" y2="88" stroke="#2f7d4f" stroke-width="3" marker-end="url(#exG)"/>
  <rect x="854" y="62" width="230" height="52" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="969" y="85" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Caller sees error</text>
  <text x="969" y="106" text-anchor="middle" font-size="16" fill="#555">CompletionException</text>
  <rect x="584" y="144" width="500" height="42" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="834" y="171" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Use exceptionally() / handle() — join() blocks!</text>
</svg>`;

/* SVG #6: SecurityContext leak with MODE_INHERITABLETHREADLOCAL vs TaskDecorator. */
const contextLeakSvg = () => `<svg viewBox="0 0 1110 330" width="1110" height="330" style="flex:0 0 auto" font-family="Arial">
  <defs>
    <marker id="clB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="clR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>

  <rect x="8" y="6" width="1094" height="236" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="26" y="34" font-size="18" font-weight="800" fill="#a52a1d">✗ MODE_INHERITABLETHREADLOCAL + 2-thread pool: identity stuck from thread creation</text>

  <rect x="26" y="52" width="278" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="165" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">1 · An calls twice ($TA)</text>
  <text x="165" y="106" text-anchor="middle" font-size="16" fill="#444">Request ThreadLocal = An</text>
  <line x1="306" y1="88" x2="364" y2="88" stroke="#336791" stroke-width="3" marker-end="url(#clB)"/>
  <text x="335" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">creates</text>

  <rect x="370" y="52" width="320" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="530" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Pool spawns task-1 &amp; task-2</text>
  <text x="530" y="106" text-anchor="middle" font-size="16" fill="#333">Both inherit parent = An</text>
  <line x1="692" y1="88" x2="748" y2="88" stroke="#336791" stroke-width="3" marker-end="url(#clB)"/>

  <rect x="754" y="52" width="330" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="919" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">An's async job</text>
  <text x="919" y="106" text-anchor="middle" font-size="16" fill="#1f6b40">Sees: An (looks right!)</text>

  <rect x="26" y="148" width="278" height="74" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="165" y="176" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">2 · Bình calls next ($TB)</text>
  <text x="165" y="202" text-anchor="middle" font-size="16" fill="#444">Request ThreadLocal = Bình</text>
  <line x1="306" y1="185" x2="364" y2="185" stroke="#c0392b" stroke-width="3" marker-end="url(#clR)"/>
  <text x="335" y="173" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">reuses</text>

  <rect x="370" y="148" width="320" height="74" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="530" y="176" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Reuses task-1 &amp; task-2</text>
  <text x="530" y="202" text-anchor="middle" font-size="16" fill="#a52a1d">No new thread → still holds An!</text>
  <line x1="692" y1="185" x2="748" y2="185" stroke="#c0392b" stroke-width="3" marker-end="url(#clR)"/>

  <rect x="754" y="148" width="330" height="74" rx="10" fill="#c0392b"/>
  <text x="919" y="176" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">BREACH: runs AS AN!</text>
  <text x="919" y="204" text-anchor="middle" font-size="16" fill="#fde2e0">Wrong email / wrong audit log</text>

  <rect x="8" y="258" width="1094" height="64" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="286" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">✓ Right fix: pass userId as a method parameter — or use TaskDecorator (copy on submit, clear in finally)</text>
  <text x="555" y="311" text-anchor="middle" font-size="16" fill="#444">Boot automatically applies a single TaskDecorator bean to applicationTaskExecutor.</text>
</svg>`;

/* SVG #7: Graceful shutdown 40s vs Docker 10s SIGKILL. */
const shutdownSvg = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" style="flex:0 0 auto" font-family="Arial">
  <rect x="8" y="4" width="1094" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="30" font-size="17" font-weight="800" fill="#1f6b40">docker stop -t 40 labflow  (40 s grace period — Boot 4 drains executor)</text>
  <rect x="26" y="42" width="230" height="38" rx="6" fill="#336791"/>
  <text x="141" y="67" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Round 1: 8 jobs (5 s)</text>
  <rect x="262" y="42" width="230" height="38" rx="6" fill="#336791"/>
  <text x="377" y="67" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Round 2: 8 jobs (10 s)</text>
  <rect x="498" y="42" width="190" height="38" rx="6" fill="#2f7d4f"/>
  <text x="593" y="67" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Round 3: 4 (14 s)</text>
  <text x="708" y="67" font-size="17" font-weight="800" fill="#1f6b40">20 / 20 finished cleanly ✓</text>

  <rect x="8" y="106" width="1094" height="90" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="26" y="132" font-size="17" font-weight="800" fill="#a52a1d">docker stop labflow  (Docker default 10 s → SIGKILL · exit code 137)</text>
  <rect x="26" y="144" width="230" height="38" rx="6" fill="#336791"/>
  <text x="141" y="169" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Round 1: 8 jobs (5 s)</text>
  <rect x="262" y="144" width="230" height="38" rx="6" fill="#336791"/>
  <text x="377" y="169" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Round 2: 8 jobs (10 s)</text>
  <line x1="498" y1="136" x2="498" y2="190" stroke="#c0392b" stroke-width="4"/>
  <rect x="506" y="144" width="205" height="38" rx="6" fill="#c0392b"/>
  <text x="608" y="169" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">10.175 s · SIGKILL!</text>
  <text x="728" y="169" font-size="17" font-weight="800" fill="#a52a1d">16 done · 4 jobs gone ✗</text>
</svg>`;

/* SVG #8: Hacker corner — GitHub March 2021 session mix-up. */
const githubIncidentSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" style="flex:0 0 auto" font-family="Arial">
  <defs><marker id="ghA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="6" width="1094" height="200" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="28" y="36" font-size="19" font-weight="800" fill="#a52a1d">8 March 2021 · GitHub signed out EVERY user on github.com</text>

  <rect x="28" y="54" width="232" height="92" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="144" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">1 · Request moved</text>
  <text x="144" y="110" text-anchor="middle" font-size="16" fill="#444">Part of handling ran</text>
  <text x="144" y="132" text-anchor="middle" font-size="16" fill="#444">on a background thread</text>
  <line x1="262" y1="100" x2="294" y2="100" stroke="#c0392b" stroke-width="3" marker-end="url(#ghA)"/>

  <rect x="300" y="54" width="246" height="92" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="423" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">2 · Shared object race</text>
  <text x="423" y="110" text-anchor="middle" font-size="16" fill="#444">Per-request state crossed</text>
  <text x="423" y="132" text-anchor="middle" font-size="16" fill="#444">threads under rare timing</text>
  <line x1="548" y1="100" x2="580" y2="100" stroke="#c0392b" stroke-width="3" marker-end="url(#ghA)"/>

  <rect x="586" y="54" width="242" height="92" rx="10" fill="#c0392b"/>
  <text x="707" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">3 · Cookie swap</text>
  <text x="707" y="110" text-anchor="middle" font-size="16" fill="#fde2e0">User A's session cookie</text>
  <text x="707" y="132" text-anchor="middle" font-size="16" fill="#fde2e0">sent in User B's response</text>
  <line x1="830" y1="100" x2="862" y2="100" stroke="#c0392b" stroke-width="3" marker-end="url(#ghA)"/>

  <rect x="868" y="54" width="214" height="92" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="975" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">4 · Emergency fix</text>
  <text x="975" y="110" text-anchor="middle" font-size="16" fill="#444">Revoked all sessions;</text>
  <text x="975" y="132" text-anchor="middle" font-size="16" fill="#444">no cross-thread share</text>

  <text x="555" y="184" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Same root shape as MODE_INHERITABLETHREADLOCAL: one user's data read on a thread serving another user.</text>
</svg>`;

/* SVG #9: Chapter 14 roadmap strip for Slide 20. */
const ch14PathSvg = () => `<svg viewBox="0 0 1110 92" width="1110" height="92" style="flex:0 0 auto" font-family="Arial">
  <defs><marker id="c14A" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="6" width="245" height="80" rx="12" fill="#2f7d4f"/>
  <text x="130" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">14.1 · @Async ✓</text>
  <text x="130" y="66" text-anchor="middle" font-size="16" fill="#e6f7ed">Best-effort RAM jobs</text>
  <line x1="255" y1="46" x2="286" y2="46" stroke="#b85a2b" stroke-width="3" marker-end="url(#c14A)"/>

  <rect x="291" y="6" width="245" height="80" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="413" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">14.2 · @Scheduled</text>
  <text x="413" y="66" text-anchor="middle" font-size="16" fill="#444">Cron &amp; fixed-delay</text>
  <line x1="538" y1="46" x2="569" y2="46" stroke="#b85a2b" stroke-width="3" marker-end="url(#c14A)"/>

  <rect x="574" y="6" width="245" height="80" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="696" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">14.3 · Async + TX</text>
  <text x="696" y="66" text-anchor="middle" font-size="16" fill="#444">Transaction boundaries</text>
  <line x1="821" y1="46" x2="852" y2="46" stroke="#b85a2b" stroke-width="3" marker-end="url(#c14A)"/>

  <rect x="857" y="6" width="245" height="80" rx="12" fill="#f9f5ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="979" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="#8b421d">14.4–14.5 · Durable</text>
  <text x="979" y="66" text-anchor="middle" font-size="16" fill="#444">Outbox &amp; RabbitMQ</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 14 — Background work', bai: '14.1' }, [
  /* 1. Cover */
  {
    cover: true,
    t: '@Async and executors',
    sub: 'Move slow work off the request thread —<br>and measure pools, exceptions, security context &amp; shutdown.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will measure in this lesson',
    body: `${icards([
      [icBolt('#336791'), 'Proxy dispatch', 'How ' + c('@Async') + ' cuts a 2 s email from 2,026 ms to 13 ms — and why ' + c('this.gui()') + ' breaks it.'],
      [icLayers('#2f7d4f'), 'Executor pools', 'Default 8 threads vs Java 21 virtual threads vs bounded pool on 100 × 1 s jobs.'],
      [icAlert('#c0392b'), 'Lost exceptions', 'Where errors go in ' + c('void') + ' vs ' + c('CompletableFuture') + ' async methods.'],
      [icUser('#e08a1e'), 'SecurityContext', 'Why background threads see ' + c('null') + ' — and how one wrong flag leaks another user.'],
      [icPower('#b85a2b'), 'Graceful shutdown', 'Boot 4 drains jobs cleanly, while Docker’s default 10 s kills 4 of 20 jobs.'],
      [icShield('#336791'), 'Real-world lessons', 'GitHub’s March 2021 session mix-up, Node.js comparison, and 5 interview questions.'],
    ], 3, { fs: 18 })}
    ${box('Real measurements', 'Every timing, thread name, and JSON line in this deck ran on <b>LabFlow</b> (Spring Boot 4.1.2, Java 21, PostgreSQL 16).', 'lam')}`,
  },

  /* 3. Everyday picture first (SVG #1) */
  {
    t: 'Everyday picture first: the phở shop kitchen',
    body: `${phoShopSvg()}
    ${two(
      box('Why offload work?', 'A real SMTP server can take 2 seconds. Keeping the student staring at a spinner ties up a Tomcat request thread for the entire wait.', 'xanh'),
      box('Why it gets tricky', 'Once the cashier hands off the ticket, you must size the kitchen, cap the ticket rail, report burned bowls, and write <b>whose</b> order it is.', '')
    )}`,
  },

  /* 4. How @Async works (SVG #2) */
  {
    t: 'How @Async works: the Spring proxy',
    body: `${proxySvg()}
    ${two(
      box('Three requirements', '1) ' + c('@EnableAsync') + ' on a config/main class · 2) ' + c('public') + ' method · 3) called from <b>another bean</b> so it enters the proxy.', 'lam'),
      box('Proxy field trap (lesson 13.1)', 'A bean with ' + c('@Async') + ' is wrapped in a CGLIB proxy. Reading fields directly through the proxy returns ' + c('null') + ' — always read via methods.', 'do2')
    )}`,
  },

  /* 5. Test bean code */
  {
    t: 'The test bean: ThongBaoAsync',
    body: `${java(`@Component @Profile("c14") public class ThongBaoAsync {
  @Async public void gui(String toi, String nd) { email.gui(toi, nd); }
  public void guiVaGhiNhan(String toi) { // trap: this skips proxy!
    log.info("ghi nhận {} ({})", toi, Thread.currentThread().getName());
    this.gui(toi, "Lượt đặt đã ghi nhận");
  }
  @Async public void guiLoi(String toi) {
    throw new IllegalStateException("SMTP từ chối " + toi + ": 552 hộp thư đầy"); }
  @Async public CompletableFuture<String> guiCoKetQua(String toi, boolean hong) {
    if (hong) throw new IllegalStateException("SMTP từ chối " + toi + ": 552 hộp thư đầy");
    email.gui(toi, "có kết quả"); return CompletableFuture.completedFuture("đã gửi tới " + toi);
  }
}`, { sm: true, hl: [2, 5, 7, 9] })}
    ${two(
      box('Also in ThongBaoAsync', c('ai()') + ' reads ' + c('SecurityContextHolder') + ' on the background thread, and ' + c('viec(i, ms)') + ' simulates 1-second jobs for the 100-job benchmark.', 'lam'),
      box('Shell helpers in output', c('$D14') + ' is the demo base URL, ' + c('do1') + ' prints HTTP status and elapsed ms, and ' + c('tk') + ' reads live executor stats.', '')
    )}`,
  },

  /* 6. Real measurement: direct vs @Async vs this */
  {
    t: 'Measured: direct vs @Async vs self-call',
    body: `${term(`$ curl -s $D14/a/executor
{"lop":"ThreadPoolTaskExecutor","core":8,"max":2147483647,"queue":2147483647,"tienTo":"task-"}
$ do1 -X POST "$D14/a/dong-bo?toi=an@fpt.edu.vn"
HTTP 200 · 2026 ms · đã gửi
$ do1 -X POST "$D14/a/async?toi=an@fpt.edu.vn"
HTTP 202 · 13 ms · đã nhận, sẽ gửi sau
$ do1 -X POST "$D14/a/tu-goi?toi=an@fpt.edu.vn"
HTTP 202 · 2009 ms · đã nhận, sẽ gửi sau
13:12:20.144 [nio-8080-exec-3] [email giả] tới an@fpt.edu.vn (luồng http-nio-8080-exec-3)
13:12:22.181 [task-1]          [email giả] tới an@fpt.edu.vn (luồng task-1)
13:12:22.204 [nio-8080-exec-5] [email giả] tới an@fpt.edu.vn (luồng http-nio-8080-exec-5)`, { sm: true, hl: [4, 6, 8, 10] })}
    ${bang(
      ['Call style', 'HTTP & time', 'Thread that sends email', 'Why'],
      [
        ['Direct call', '200 · 2,026 ms', c('http-nio-8080-exec-3'), 'Tomcat request thread blocked 2 s'],
        ['Through @Async', '<span class="xanh">202 · 13 ms</span>', '<span class="xanh">' + c('task-1') + '</span>', 'Proxy hands off to executor immediately'],
        ['Through this', '<span class="do">202 · 2,009 ms</span>', '<span class="do">' + c('http-nio-8080-exec-5') + '</span>', 'Self-call skips proxy → synchronous again'],
      ],
      { crit: true, co: 18, hl: [1] }
    )}`,
  },

  /* 7. Three executor setups (table + SVG #3) */
  {
    t: 'Three executor setups for 100 × 1 s jobs',
    body: `${bang(
      ['Setup', 'Executor class', 'Shape', 'Result (100 × 1 s)', 'Risk / Trade-off'],
      [
        ['Default Boot', c('ThreadPoolTaskExecutor'), 'core 8, max ∞, queue ∞', '13.0 s · 100 done', 'Unbounded queue hides overload → OOM'],
        ['Virtual threads', c('SimpleAsyncTaskExecutor'), '1 virtual thread / job', '<span class="xanh">1.0 s · 100 at once</span>', 'No concurrency cap → can starve DB pool'],
        ['Bounded pool', c('ThreadPoolTaskExecutor'), 'core 4, max 8, queue 20', '4.0 s · 28 done · <span class="do">72 rejected</span>', 'Honest backpressure: fail fast or return 503'],
      ],
      { crit: true, co: 18, hl: [2] }
    )}
    ${benchBarsSvg()}`,
  },

  /* 8. Measured output + properties config */
  {
    t: 'Measured 100-job runs & bounded config',
    body: `${term(`# 1) Default (core 8, queue 2147483647): 100 × 1s jobs -> 13 rounds
$ curl -s -X POST "$D14/a/loat?n=100&ms=1000"    # -> {"tuChoi":0,"gui":100}
{"dongThoiToiDa":8,"xong":100,"soLuong":8,"msTuLucGui":13014}
# 2) Virtual threads (spring.threads.virtual.enabled=true) -> SimpleAsyncTaskExecutor
$ curl -s -X POST "$D14/a/loat?n=100&ms=1000"    # -> {"tuChoi":0,"gui":100}
{"dongThoiToiDa":100,"xong":100,"soLuong":100,"msTuLucGui":1014}
# 3) Bounded pool (core 4, max 8, queue 20) -> 72 rejected (TaskRejectedException)
$ curl -s -X POST "$D14/a/loat?n=100&ms=1000"    # -> {"gui":28,"tuChoi":72}
{"soLuong":8,"msTuLucGui":4009,"dongThoiToiDa":8,"xong":28}`, { sm: true, hl: [3, 6, 8, 9] })}
    ${sql(`# application.properties — bounded pool: fail fast instead of growing memory without limit
spring.task.execution.pool.core-size=4
spring.task.execution.pool.max-size=8
spring.task.execution.pool.queue-capacity=20
spring.task.execution.thread-name-prefix=email-
# or, for jobs that mostly wait on I/O (Java 21): spring.threads.virtual.enabled=true`, { lang: 'properties', sm: true })}
    ${box('Honest overload', 'When 72 of 100 jobs are rejected, you know immediately and can return <b>503</b> or write to durable storage (lessons 14.4–14.5).', 'xanh')}`,
  },

  /* 9. How ThreadPoolTaskExecutor grows (SVG #4) */
  {
    t: 'When does a thread pool grow past core size?',
    body: `${poolGrowthSvg()}
    ${two(
      box('Why default max-size never triggers', 'Boot’s default queue is ' + c('Integer.MAX_VALUE') + ' (2.1 billion). The queue never fills, so threads stay at 8 forever while RAM grows.', 'do2'),
      box('Virtual threads + DB pools', '100 virtual threads running DB queries will fight for a 10-connection Hikari pool (Ch. 16). Cap with ' + c('spring.task.execution.simple.concurrency-limit') + '.', 'lam')
    )}`,
  },

  /* 10. Where do exceptions go? (SVG #5 + real output) */
  {
    t: 'Where do exceptions go?',
    body: `${exceptionSvg()}
    ${term(`$ do1 -X POST "$D14/a/loi?toi=binh@fpt.edu.vn"   # -> HTTP 202 · 123 ms · đã nhận, sẽ gửi sau
13:17:38.973 [task-1] Unexpected exception occurred invoking async method: ...guiLoi(String)
java.lang.IllegalStateException: SMTP từ chối binh@fpt.edu.vn: 552 hộp thư đầy
$ do1 "$D14/a/ket-qua?toi=an@fpt.edu.vn"
HTTP 200 · 2013 ms · đã gửi tới an@fpt.edu.vn
$ do1 "$D14/a/ket-qua?toi=binh@fpt.edu.vn&hong=true"
HTTP 200 · 9 ms · lỗi: CompletionException: IllegalStateException: SMTP từ chối binh... 552`, { sm: true, hl: [2, 3, 7] })}
    ${box('Takeaway', 'For ' + c('void') + ' async methods, add an ' + c('AsyncUncaughtExceptionHandler') + ' (' + c('AsyncConfigurer') + ') to count errors. Calling ' + c('join()') + ' in a controller blocks (2,013 ms).', '')}`,
  },

  /* 11. SecurityContext is ThreadLocal (SVG #6) */
  {
    t: 'Background threads do not know who you are',
    body: `${contextLeakSvg()}
    ${box('Why this bug is so dangerous', 'Spring Security stores the logged-in user in a ' + c('ThreadLocal') + ' of the request thread (lesson 9.1). Many old Stack Overflow answers recommend ' + c('MODE_INHERITABLETHREADLOCAL') + ' — which works in a 1-thread demo, then <b>silently leaks user identity</b> once a pool reuses threads.', 'do2')}`,
  },

  /* 12. TaskDecorator code + real measured output */
  {
    t: 'Safe context propagation: TaskDecorator',
    body: `${java(`@Bean TaskDecorator chepNguCanhBaoMat() {
  return viec -> {
    SecurityContext ctx = SecurityContextHolder.getContext(); // runs on REQUEST thread
    return () -> {                                            // runs on ASYNC thread
      try { SecurityContextHolder.setContext(ctx); viec.run(); }
      finally { SecurityContextHolder.clearContext(); }       // clean reused pool thread
    };
  };
}`, { sm: true, hl: [3, 5, 6] })}
    ${term(`# 1) Default: request sees An, async thread sees null
{"async":"null (luồng task-1)","request":"an@fpt.edu.vn"}
# 2) MODE_INHERITABLETHREADLOCAL (pool 2): An creates task-1 & task-2 -> Bình runs AS AN!
{"async":"an@fpt.edu.vn (luồng task-1)","request":"binh@fpt.edu.vn"}
{"async":"an@fpt.edu.vn (luồng task-2)","request":"binh@fpt.edu.vn"}
# 3) TaskDecorator: copies at submit time, clears in finally -> Bình runs as Bình
{"request":"binh@fpt.edu.vn","async":"binh@fpt.edu.vn (luồng task-1)"}`, { sm: true, hl: [4, 5, 7] })}
    ${box('Built-in helpers', 'Prefer a ' + c('userId') + ' param. Need propagation? Use ' + c('DelegatingSecurityContextAsyncTaskExecutor') + ' or Boot’s ' + c('ContextPropagatingTaskDecorator') + ' (Ch. 15).', 'lam')}`,
  },

  /* 13. Graceful shutdown (SVG #7 + real output) */
  {
    t: 'Shutting down while jobs are running',
    body: `${shutdownSvg()}
    ${term(`# 20 × 5s jobs (8 threads = 3 rounds = 14s) · docker stop -t 40 labflow
real 0m14.139s  |  xong việc -> 20   (same with await-termination=true: 0m14.084s)
13:19:26.317 [ionShutdownHook] Commencing graceful shutdown. Waiting for active requests...
13:19:40.248 [task-6] xong việc 20
# Default docker stop (10s grace -> SIGKILL):
real 0m10.175s  |  xong việc -> 16  |  ExitCode -> 137  (4 jobs lost!)`, { sm: true, hl: [2, 6] })}
    ${box('RAM is not durable', 'Platform decides stop time (Docker 10 s, K8s 30 s). OOM or ' + c('kill -9') + ' wipes RAM queues — <b>@Async is for work you can lose or redo</b>; use outbox/queue (14.4–14.5) otherwise.', 'do2')}`,
  },

  /* 14. Hacker corner — GitHub March 2021 (SVG #8) */
  {
    t: 'Hacker corner — GitHub, March 2021',
    body: `${githubIncidentSvg()}
    <div style="font-size:20px;font-weight:800;color:#245077;margin-top:2px">Four rules to prevent cross-user leaks on background threads:</div>
    ${steps([
      '<span style="font-size:20px">Never store per-user state in thread-reused globals (' + c('InheritableThreadLocal') + ' + a pool is that exact bug).</span>',
      '<span style="font-size:20px">Pass identity explicitly as a method parameter (' + c('tb.gui(user.id(), ...)') + ') instead of reading globals.</span>',
      '<span style="font-size:20px">If context must cross threads, copy at <b>submit time</b> and always clear in ' + c('finally') + ' (' + c('TaskDecorator') + ').</span>',
      '<span style="font-size:20px">Write a 2-user pool-reuse test (the four ' + c('curl') + ' calls on slide 12 catch this leak immediately).</span>',
    ])}`,
  },

  /* 15. Compared with Node.js */
  {
    t: 'Compared with Node.js',
    body: `<p style="margin:0;font-size:21px;color:#444">Same goal (“do not block the caller”), opposite runtime design and failure defaults:</p>
    ${bang(
      ['Aspect', 'Spring Boot (@Async)', 'Node.js (Event loop)'],
      [
        ['Concurrency model', 'Thread pool (or Java 21 virtual threads)', 'Single JavaScript thread + event loop'],
        ['Fire-and-forget', c('@Async') + ' proxy submits to ' + c('TaskExecutor'), 'Don’t ' + c('await') + ': ' + c('sendMail(...).catch(log)')],
        ['Unhandled error', 'One quiet ERROR log line (caller unaware)', '<span class="do">Crashes the process</span> (since Node 15)'],
        ['Request context', c('ThreadLocal') + ' follows thread → copy via ' + c('TaskDecorator'), c('AsyncLocalStorage') + ' follows async chain automatically'],
        ['CPU-heavy work', 'Occupies one pool thread only', 'Blocks the only thread (needs ' + c('worker_threads') + ')'],
      ],
      { crit: true, co: 20 }
    )}
    ${box('Interview one-liner', '<b>“Spring gives you threads and you must bound them; Node gives you one thread and you must not block it.”</b>', 'lam')}`,
  },

  /* 16. At work */
  {
    t: 'At work: good vs bad uses of @Async',
    body: `${vsd(
      `<ul style="font-size:20px;gap:6px">
        <li>Anything that <b>must happen once</b> (payments, the booking itself) — RAM queues lose jobs on crash.</li>
        <li>Anything needing the <b>caller’s transaction</b> — async runs on another thread outside it (lesson 14.3).</li>
        <li>One shared unbounded default pool for every slow feature.</li>
      </ul>`,
      `<ul style="font-size:20px;gap:6px">
        <li>Non-critical confirmation emails or notifications.</li>
        <li>Warming a cache after a write or startup.</li>
        <li>Writing an audit row to a slow external system (safe to lose or redo).</li>
      </ul>`,
      '✗ Bad uses of @Async',
      '✓ Good uses in LabFlow'
    )}
    ${icards([
      [icTag('#336791'), 'Dedicated named pool', 'Separate bounded executor per workload so slow email cannot starve report generation.'],
      [icUser('#2f7d4f'), 'Explicit userId param', 'Pass identity as an argument instead of relying on thread-bound globals.'],
      [icGauge('#e08a1e'), 'Failure metrics', 'Count uncaught async errors in a custom handler so silent failures alert you.'],
    ], 3, { fs: 18 })}`,
  },

  /* 17. Interview questions */
  {
    t: 'What the interviewer will ask',
    body: `${steps([
      '<span style="font-size:19px"><b>How does ' + c('@Async') + ' work, and when does it silently fail?</b> — Proxy submits to ' + c('TaskExecutor') + ' and returns. Ignored on self-call (' + c('this') + '), non-public methods, or missing ' + c('@EnableAsync') + '.</span>',
      '<span style="font-size:19px"><b>What is Boot’s default async executor?</b> — ' + c('ThreadPoolTaskExecutor') + ' with 8 core threads and unbounded queue (max never matters). With virtual threads: ' + c('SimpleAsyncTaskExecutor') + ', 1 virtual thread per task.</span>',
      '<span style="font-size:19px"><b>When does a pool create threads beyond core size?</b> — Only after the <b>queue is full</b>; once max is also reached, new tasks are rejected (' + c('TaskRejectedException') + ').</span>',
      '<span style="font-size:19px"><b>Exception in a ' + c('void @Async') + ' method?</b> — Goes to ' + c('AsyncUncaughtExceptionHandler') + ' (logged only); caller never sees it. Return ' + c('CompletableFuture') + ' if caller must handle it.</span>',
      '<span style="font-size:19px"><b>Why is ' + c('SecurityContext') + ' empty in ' + c('@Async') + '?</b> — It’s a request ' + c('ThreadLocal') + '. Pass params or use ' + c('TaskDecorator') + ' — never ' + c('MODE_INHERITABLETHREADLOCAL') + ' with a pool (leaked An → Bình).</span>',
    ])}
    ${box('How to stand out', 'Mention the measured details: Boot’s unbounded default queue disables ' + c('max-size') + ', ' + c('join()') + ' undoes async, and pooled threads make ' + c('InheritableThreadLocal') + ' a security bug.', 'lam')}`,
  },

  /* 18. Practice + answers */
  {
    t: 'Practice (25 minutes) — predict & fix',
    body: `${steps([
      '<span style="font-size:20px">Pool has <b>core 4, max 8, queue 20</b>. You submit <b>25</b> one-second jobs. How many threads run at the start, and roughly how long until all 25 finish?</span>',
      '<span style="font-size:20px">Make ' + c('guiVaGhiNhan') + ' truly asynchronous <b>without</b> moving ' + c('gui') + ' into another class.</span>',
      '<span style="font-size:20px">Your background job reads ' + c('SecurityContextHolder') + ' for a "sent by" column. Rewrite it so it stays right even if another library sets ' + c('MODE_INHERITABLETHREADLOCAL') + '.</span>',
    ])}
    ${box('Answers',
      '<div style="font-size:19px;line-height:1.42">' +
      '<b>1)</b> First 4 jobs start 4 core threads; jobs 5–24 fill the 20-slot queue; job <b>25</b> sees a full queue and spawns a <b>5th thread</b>. 5 threads × 25 jobs → 5 rounds ≈ <b>5 s</b>. <i>(24 jobs = 4 threads = 6 s — fewer jobs, slower!)</i><br>' +
      '<b>2)</b> Go through the proxy: self-inject lazily (' + c('@Lazy ThongBaoAsync self; self.gui(...)') + '), or better, move ' + c('guiVaGhiNhan') + ' to the controller/service calling ' + c('tb.gui(...)') + '.<br>' +
      '<b>3)</b> Stop reading globals in background work: take ' + c('user.id()') + ' on the request thread and pass it as a parameter (' + c('tb.gui(user.id(), ...)') + '). No strategy or pool can corrupt it.' +
      '</div>', 'xanh')}`,
  },

  /* 19. Key terms */
  {
    t: 'Key terms to keep',
    body: `${icards([
      [icBolt('#336791'), 'TaskExecutor', 'Spring’s interface for running work elsewhere; Boot’s ' + c('applicationTaskExecutor') + ' backs ' + c('@Async') + '.'],
      [icLayers('#e08a1e'), 'Core / Max / Queue', 'Threads kept, max threads allowed, waiting jobs allowed; beyond all three → ' + c('TaskRejectedException') + '.'],
      [icCpu('#2f7d4f'), 'Virtual thread', 'Cheap JVM-managed thread (Java 21); one per task shines for I/O-waiting jobs.'],
      [icAlert('#c0392b'), 'AsyncUncaughtExceptionHandler', 'Receives uncaught exceptions from ' + c('void @Async') + ' methods (logs ERROR by default).'],
      [icShield('#336791'), 'TaskDecorator', 'Wraps each submitted runnable to copy context on submit and clear it in ' + c('finally') + '.'],
      [icPower('#b85a2b'), 'Graceful shutdown', 'Stop taking new work and drain running jobs within the platform’s stop timeout.'],
    ], 3, { fs: 18 })}
    ${box('Memory hook', 'Think of the phở shop: <b>cooks</b> (pool) + <b>ticket rail</b> (queue) + <b>name on ticket</b> (context) + <b>closing time</b> (shutdown).', 'lam')}`,
  },

  /* 20. Summary & next lesson */
  {
    t: 'Summary & next lesson',
    body: `${steps([
      '<span style="font-size:20px"><b>Proxy dispatch:</b> 2,026 ms synchronous vs 13 ms with ' + c('@Async') + '; calling via ' + c('this') + ' runs synchronously again (2,009 ms).</span>',
      '<span style="font-size:20px"><b>Sizing pools:</b> default 8 threads took 13 s for 100 jobs; virtual threads 1 s; bounded 4/8/20 rejected 72 fast.</span>',
      '<span style="font-size:20px"><b>Exceptions:</b> ' + c('void') + ' errors only hit a log line; return ' + c('CompletableFuture') + ' when the caller must know.</span>',
      '<span style="font-size:20px"><b>Context:</b> ' + c('MODE_INHERITABLETHREADLOCAL') + ' ran Bình’s job as An; pass parameters or use ' + c('TaskDecorator') + '.</span>',
      '<span style="font-size:20px"><b>Durability:</b> Docker’s 10 s stop killed 4 of 20 jobs (exit 137) — memory queues are never durable.</span>',
    ])}
    ${two(
      box('Rule of thumb', 'Use ' + c('@Async') + ' only for work you can afford to lose or redo. Need guaranteed delivery? Use an <b>outbox</b> or <b>RabbitMQ</b> (14.4–14.5).', 'lam'),
      box('Next: Lesson 14.2', '<b>@Scheduled</b> — cron &amp; fixed-delay jobs, overlap traps, and multi-instance locking (plus async + transactions in 14.3).', 'xanh')
    )}
    ${ch14PathSvg()}`,
  },
]);
