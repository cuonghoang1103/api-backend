/**
 * sb-14-2 — Spring Boot · Chapter 14 · Lesson 14.2 "@Scheduled jobs" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (LabFlow c14 · Spring Boot 4.1.2 · ShedLock 7.12.0 · PostgreSQL 16, 25/11/2026).
 * Mọi mã nguồn, mốc thời gian, SQL và output đều lấy trực tiếp từ bài web nguồn.
 */
import {
  lamDeck, java, sql, yml, term, bang, two, cot, box, icards, iconSvg, steps, c, cap,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-14-2',
  code: 'SB 14.2',
  title: '@Scheduled jobs',
  sub: 'fixedRate vs fixedDelay · scheduler pool · cron & time zones · BR-13 · ShedLock & SKIP LOCKED',
};

/* Icon nét mảnh 1 màu cho icards */
const icClock = (m = '#336791') => iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', m);
const icCpu = (m = '#2f7d4f') => iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/>', m);
const icGlobe = (m = '#e08a1e') => iconSvg('<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>', m);
const icCheck = (m = '#2f7d4f') => iconSvg('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>', m);
const icLock = (m = '#336791') => iconSvg('<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', m);
const icAlert = (m = '#c0392b') => iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', m);
const icRepeat = (m = '#2f7d4f') => iconSvg('<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>', m);
const icLayers = (m = '#e08a1e') => iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', m);
const icServer = (m = '#b85a2b') => iconSvg('<rect x="2" y="2" width="20" height="8" rx="2" ry="2"/><rect x="2" y="14" width="20" height="8" rx="2" ry="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/>', m);
const icCalendar = (m = '#336791') => iconSvg('<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>', m);
const icToggle = (m = '#e08a1e') => iconSvg('<rect x="1" y="5" width="22" height="14" rx="7" ry="7"/><circle cx="16" cy="12" r="3"/>', m);
const icChart = (m = '#b85a2b') => iconSvg('<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>', m);

/* SVG #1: Everyday picture — Dormitory guard and the 3 scheduling failures. */
const dormGuardSvg = () => `<svg viewBox="0 0 1110 318" width="1110" height="318" style="flex:0 0 auto" font-family="Arial">
  <rect x="8" y="8" width="348" height="302" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="8" y="8" width="348" height="46" rx="12" fill="#e08a1e"/>
  <text x="182" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">1 · One guard, one list</text>
  <rect x="28" y="72" width="308" height="58" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="182" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">Earlier chore takes 1 hour</text>
  <text x="182" y="119" text-anchor="middle" font-size="16" fill="#555">Rule: lock main gate at 22:00</text>
  <rect x="28" y="148" width="308" height="58" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="182" y="172" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Gate locked at 23:00!</text>
  <text x="182" y="195" text-anchor="middle" font-size="16" fill="#555">Slow task stalls every other task</text>
  <rect x="28" y="224" width="308" height="68" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <text x="182" y="250" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">In Spring Boot:</text>
  <text x="182" y="276" text-anchor="middle" font-size="16" fill="#333">1 thread by default → pool.size</text>

  <rect x="381" y="8" width="348" height="302" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="381" y="8" width="348" height="46" rx="12" fill="#336791"/>
  <text x="555" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">2 · Watch on London time</text>
  <rect x="401" y="72" width="308" height="58" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="555" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Guard’s watch = UTC (London)</text>
  <text x="555" y="119" text-anchor="middle" font-size="16" fill="#555">22:00 UTC = 05:00 in Vietnam</text>
  <rect x="401" y="148" width="308" height="58" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="555" y="172" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Gate locked at 05:00 AM!</text>
  <text x="555" y="195" text-anchor="middle" font-size="16" fill="#555">7:00 UTC cron fires at 14:00 VN</text>
  <rect x="401" y="224" width="308" height="68" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="555" y="250" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">In Spring Boot:</text>
  <text x="555" y="276" text-anchor="middle" font-size="16" fill="#333">Set zone = "Asia/Ho_Chi_Minh"</text>

  <rect x="754" y="8" width="348" height="302" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="754" y="8" width="348" height="46" rx="12" fill="#c0392b"/>
  <text x="928" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">3 · Second guard, same list</text>
  <rect x="774" y="72" width="308" height="58" rx="8" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="928" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Two guards run at 22:00</text>
  <text x="928" y="119" text-anchor="middle" font-size="16" fill="#555">Locking gate twice = harmless</text>
  <rect x="774" y="148" width="308" height="58" rx="8" fill="#c0392b"/>
  <text x="928" y="172" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Billed &amp; emailed TWICE!</text>
  <text x="928" y="195" text-anchor="middle" font-size="16" fill="#fde2e0">Double mail &amp; electricity bills</text>
  <rect x="774" y="224" width="308" height="68" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="928" y="250" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">In Spring Boot:</text>
  <text x="928" y="276" text-anchor="middle" font-size="16" fill="#333">ShedLock or SKIP LOCKED</text>
</svg>`;

/* SVG #2: fixedRate vs fixedDelay timeline for a 3-second job with a 2-second period. */
const rateVsDelaySvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" style="flex:0 0 auto" font-family="Arial">
  <rect x="8" y="6" width="1094" height="102" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="26" y="34" font-size="18" font-weight="800" fill="#9a4a12">fixedRate = 2000 ms (3 s job) — next run due at +2 s, starts right when #1 ends (back-to-back)</text>
  <rect x="26" y="48" width="210" height="44" rx="7" fill="#e08a1e"/>
  <text x="131" y="76" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">#1 runs (0 → 3 s)</text>
  <rect x="240" y="48" width="210" height="44" rx="7" fill="#b85a2b"/>
  <text x="345" y="76" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">#2 runs (3 → 6 s)</text>
  <rect x="454" y="48" width="210" height="44" rx="7" fill="#e08a1e"/>
  <text x="559" y="76" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">#3 runs (6 → 9 s)</text>
  <rect x="668" y="48" width="145" height="44" rx="7" fill="#b85a2b"/>
  <text x="740" y="76" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">#4 (9 s…)</text>
  <text x="832" y="68" font-size="16" font-weight="800" fill="#a52a1d">No overlap, no rest!</text>
  <text x="832" y="90" font-size="16" fill="#555">Runs non-stop if &gt; period</text>

  <rect x="8" y="122" width="1094" height="102" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="26" y="150" font-size="18" font-weight="800" fill="#245077">fixedDelay = 2000 ms (3 s job) — waits 2 s AFTER previous run ends (one start every 5 s)</text>
  <rect x="26" y="164" width="210" height="44" rx="7" fill="#336791"/>
  <text x="131" y="192" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">#1 runs (0 → 3 s)</text>
  <rect x="240" y="164" width="136" height="44" rx="7" fill="#fff" stroke="#336791" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="308" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">rest 2 s</text>
  <rect x="380" y="164" width="210" height="44" rx="7" fill="#336791"/>
  <text x="485" y="192" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">#2 runs (5 → 8 s)</text>
  <rect x="594" y="164" width="136" height="44" rx="7" fill="#fff" stroke="#336791" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="662" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">rest 2 s</text>
  <rect x="734" y="164" width="118" height="44" rx="7" fill="#2f7d4f"/>
  <text x="793" y="192" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">#3 (10 s)</text>
  <text x="868" y="184" font-size="16" font-weight="800" fill="#1f6b40">3 s + 2 s = 5 s</text>
  <text x="868" y="206" font-size="16" fill="#555">Ideal for outbox polling</text>
</svg>`;

/* SVG #3: Default 1 scheduler thread blocking heartbeat vs pool.size=2. */
const poolStarvationSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" style="flex:0 0 auto" font-family="Arial">
  <rect x="8" y="6" width="1094" height="114" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="26" y="34" font-size="18" font-weight="800" fill="#a52a1d">✗ Default (pool.size = 1): 5 s slow report blocks 1 s heartbeat on scheduling-1</text>
  <text x="26" y="78" font-size="16" font-weight="700" fill="#404040">scheduling-1</text>
  <rect x="148" y="50" width="330" height="44" rx="7" fill="#c0392b"/>
  <text x="313" y="78" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Slow report (5 s: 58.7 → 03.7)</text>
  <rect x="484" y="50" width="84" height="44" rx="7" fill="#e08a1e"/>
  <text x="526" y="78" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Beat!</text>
  <rect x="574" y="50" width="330" height="44" rx="7" fill="#c0392b"/>
  <text x="739" y="78" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Slow report (5 s: 03.7 → 08.7)</text>
  <rect x="910" y="50" width="84" height="44" rx="7" fill="#e08a1e"/>
  <text x="952" y="78" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Beat!</text>
  <text x="1008" y="78" font-size="16" font-weight="800" fill="#a52a1d">1 / 5 s!</text>

  <rect x="8" y="134" width="1094" height="156" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="162" font-size="18" font-weight="800" fill="#1f6b40">✓ spring.task.scheduling.pool.size=2: heartbeat ticks every 1 s on scheduling-2</text>
  <text x="26" y="206" font-size="16" font-weight="700" fill="#404040">scheduling-1</text>
  <rect x="148" y="178" width="446" height="40" rx="7" fill="#336791"/>
  <text x="371" y="204" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Slow report (5 s: 20.386 → 25.386)</text>
  <rect x="600" y="178" width="260" height="40" rx="7" fill="#336791"/>
  <text x="730" y="204" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Next slow report (25.387…)</text>

  <text x="26" y="258" font-size="16" font-weight="700" fill="#404040">scheduling-2</text>
  <rect x="148" y="232" width="82" height="38" rx="6" fill="#2f7d4f"/><text x="189" y="257" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">:20</text>
  <rect x="238" y="232" width="82" height="38" rx="6" fill="#2f7d4f"/><text x="279" y="257" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">:21</text>
  <rect x="328" y="232" width="82" height="38" rx="6" fill="#2f7d4f"/><text x="369" y="257" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">:22</text>
  <rect x="418" y="232" width="82" height="38" rx="6" fill="#2f7d4f"/><text x="459" y="257" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">:23</text>
  <rect x="508" y="232" width="82" height="38" rx="6" fill="#2f7d4f"/><text x="549" y="257" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">:24</text>
  <rect x="598" y="232" width="82" height="38" rx="6" fill="#2f7d4f"/><text x="639" y="257" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">:25</text>
  <rect x="688" y="232" width="82" height="38" rx="6" fill="#2f7d4f"/><text x="729" y="257" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">:26</text>
  <rect x="778" y="232" width="82" height="38" rx="6" fill="#2f7d4f"/><text x="819" y="257" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">:27</text>
  <text x="880" y="257" font-size="16" font-weight="800" fill="#1f6b40">Every 1 s on time ✓</text>
</svg>`;

/* SVG #4: Spring 6-field cron anatomy + shortcuts + 5-field rejection. */
const cronFieldsSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" style="flex:0 0 auto" font-family="Arial">
  <rect x="8" y="6" width="1094" height="176" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Spring Cron = 6 fields (seconds first) · example: "0 0 7 * * MON-FRI"</text>

  <rect x="28" y="54" width="154" height="106" rx="10" fill="#e08a1e"/>
  <text x="105" y="92" text-anchor="middle" font-size="28" font-weight="800" fill="#fff">0</text>
  <text x="105" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">Second</text>
  <text x="105" y="146" text-anchor="middle" font-size="16" fill="#fff7ef">0–59 (new!)</text>

  <rect x="198" y="54" width="154" height="106" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="275" y="92" text-anchor="middle" font-size="28" font-weight="800" fill="#245077">0</text>
  <text x="275" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Minute</text>
  <text x="275" y="146" text-anchor="middle" font-size="16" fill="#555">0–59</text>

  <rect x="368" y="54" width="154" height="106" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="445" y="92" text-anchor="middle" font-size="28" font-weight="800" fill="#245077">7</text>
  <text x="445" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Hour</text>
  <text x="445" y="146" text-anchor="middle" font-size="16" fill="#555">0–23</text>

  <rect x="538" y="54" width="154" height="106" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="615" y="92" text-anchor="middle" font-size="28" font-weight="800" fill="#245077">*</text>
  <text x="615" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Day</text>
  <text x="615" y="146" text-anchor="middle" font-size="16" fill="#555">1–31 / L</text>

  <rect x="708" y="54" width="154" height="106" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="785" y="92" text-anchor="middle" font-size="28" font-weight="800" fill="#245077">*</text>
  <text x="785" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Month</text>
  <text x="785" y="146" text-anchor="middle" font-size="16" fill="#555">1–12</text>

  <rect x="878" y="54" width="204" height="106" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="980" y="92" text-anchor="middle" font-size="24" font-weight="800" fill="#245077">MON-FRI</text>
  <text x="980" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Weekday</text>
  <text x="980" y="146" text-anchor="middle" font-size="16" fill="#555">SUN–SAT / MON#1</text>

  <rect x="8" y="198" width="536" height="74" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.2"/>
  <text x="276" y="226" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">✗ Linux 5-field "0 7 * * *" fails at startup!</text>
  <text x="276" y="254" text-anchor="middle" font-size="16" fill="#444">Fail-fast on boot beats a job that silently never runs.</text>

  <rect x="566" y="198" width="536" height="74" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="834" y="226" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">✓ Handy Spring macros &amp; symbols</text>
  <text x="834" y="254" text-anchor="middle" font-size="16" fill="#444">@hourly · @daily · L (month end) · MON#1 (1st Mon)</text>
</svg>`;

/* SVG #5: Two instances running a 20-reminder job — 3 strategies compared. */
const twoInstancesSvg = () => `<svg viewBox="0 0 1110 252" width="1110" height="252" style="flex:0 0 auto" font-family="Arial">
  <defs>
    <marker id="miR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="miB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="miG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="8" y="4" width="1094" height="72" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.2"/>
  <text x="26" y="34" font-size="18" font-weight="800" fill="#a52a1d">1 · No lock</text>
  <text x="26" y="60" font-size="16" fill="#555">20 pending rows</text>
  <rect x="200" y="16" width="210" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="305" y="46" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Instance A → 20</text>
  <rect x="430" y="16" width="210" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="535" y="46" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Instance B → 20</text>
  <line x1="646" y1="40" x2="704" y2="40" stroke="#c0392b" stroke-width="3" marker-end="url(#miR)"/>
  <rect x="712" y="16" width="372" height="48" rx="8" fill="#c0392b"/>
  <text x="898" y="46" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">40 emails for 20 students (2×) ✗</text>

  <rect x="8" y="90" width="1094" height="72" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="26" y="120" font-size="18" font-weight="800" fill="#245077">2 · ShedLock</text>
  <text x="26" y="146" font-size="16" fill="#555">Lock whole job</text>
  <rect x="200" y="102" width="210" height="48" rx="8" fill="#336791"/>
  <text x="305" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">A wins lock → 20</text>
  <rect x="430" y="102" width="210" height="48" rx="8" fill="#fff" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="535" y="132" text-anchor="middle" font-size="17" font-weight="700" fill="#666">B skips run (0)</text>
  <line x1="646" y1="126" x2="704" y2="126" stroke="#336791" stroke-width="3" marker-end="url(#miB)"/>
  <rect x="712" y="102" width="372" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="898" y="132" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">20 emails · 1 row in shedlock ✓</text>

  <rect x="8" y="176" width="1094" height="72" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="26" y="206" font-size="18" font-weight="800" fill="#1f6b40">3 · SKIP LOCKED</text>
  <text x="26" y="232" font-size="16" fill="#555">Lock batch of 5</text>
  <rect x="200" y="188" width="210" height="48" rx="8" fill="#2f7d4f"/>
  <text x="305" y="218" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Instance A → 10</text>
  <rect x="430" y="188" width="210" height="48" rx="8" fill="#2f7d4f"/>
  <text x="535" y="218" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Instance B → 10</text>
  <line x1="646" y1="212" x2="704" y2="212" stroke="#2f7d4f" stroke-width="3" marker-end="url(#miG)"/>
  <rect x="712" y="188" width="372" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="898" y="218" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">20 emails · shared work, scales ✓</text>
</svg>`;

/* SVG #6: ShedLock lockAtLeastFor & lockAtMostFor window with DB time. */
const shedLockWindowSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" style="flex:0 0 auto" font-family="Arial">
  <rect x="8" y="4" width="1094" height="168" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="26" y="32" font-size="18" font-weight="800" fill="#9a4a12">How ShedLock sets lock_until in PostgreSQL (usingDbTime = one shared DB clock)</text>

  <line x1="36" y1="80" x2="1074" y2="80" stroke="#bfbfbf" stroke-width="3"/>
  <rect x="36" y="52" width="170" height="56" rx="8" fill="#336791"/>
  <text x="121" y="86" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">A runs (0.3 s)</text>

  <rect x="210" y="52" width="248" height="56" rx="8" fill="#2f7d4f"/>
  <text x="334" y="76" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">lockAtLeastFor (2 s)</text>
  <text x="334" y="98" text-anchor="middle" font-size="16" fill="#e6f7ed">Blocks B’s skewed clock</text>

  <rect x="466" y="52" width="330" height="56" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="631" y="76" text-anchor="middle" font-size="16" font-weight="800" fill="#9a4a12">If A crashes before unlock…</text>
  <text x="631" y="98" text-anchor="middle" font-size="16" fill="#555">lock stays until lockAtMostFor</text>

  <rect x="804" y="52" width="270" height="56" rx="8" fill="#c0392b"/>
  <text x="939" y="76" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">lockAtMostFor (5 m)</text>
  <text x="939" y="98" text-anchor="middle" font-size="16" fill="#fde2e0">Safety expiry → B takes over</text>

  <text x="555" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">Rule: lockAtMostFor &gt; longest realistic run; lockAtLeastFor &gt; max clock skew between instances.</text>
</svg>`;

/* SVG #7: Real incident — Microsoft Azure leap day, 29 February 2012. */
const azureIncidentSvg = () => `<svg viewBox="0 0 1110 222" width="1110" height="222" style="flex:0 0 auto" font-family="Arial">
  <defs>
    <marker id="azR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="6" width="1094" height="210" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="28" y="36" font-size="19" font-weight="800" fill="#a52a1d">29 February 2012 · Windows Azure outage lasting many hours</text>

  <rect x="28" y="54" width="228" height="100" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="142" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">1 · Leap day boot</text>
  <text x="142" y="112" text-anchor="middle" font-size="16" fill="#444">VM agent creates a</text>
  <text x="142" y="136" text-anchor="middle" font-size="16" fill="#444">1-year certificate</text>
  <line x1="258" y1="104" x2="292" y2="104" stroke="#c0392b" stroke-width="3" marker-end="url(#azR)"/>

  <rect x="298" y="54" width="248" height="100" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="422" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">2 · Hand date math</text>
  <text x="422" y="112" text-anchor="middle" font-size="16" fill="#444">year + 1 on 29/02/2012</text>
  <text x="422" y="136" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">→ 29 Feb 2013 (invalid!)</text>
  <line x1="548" y1="104" x2="582" y2="104" stroke="#c0392b" stroke-width="3" marker-end="url(#azR)"/>

  <rect x="588" y="54" width="228" height="100" rx="10" fill="#c0392b"/>
  <text x="702" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">3 · Cert fails</text>
  <text x="702" y="112" text-anchor="middle" font-size="16" fill="#fde2e0">Certificate fails to</text>
  <text x="702" y="136" text-anchor="middle" font-size="16" fill="#fde2e0">create; VMs won’t boot</text>
  <line x1="818" y1="104" x2="852" y2="104" stroke="#c0392b" stroke-width="3" marker-end="url(#azR)"/>

  <rect x="858" y="54" width="224" height="100" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="970" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">4 · Cascade</text>
  <text x="970" y="112" text-anchor="middle" font-size="16" fill="#444">Auto-recovery retries</text>
  <text x="970" y="136" text-anchor="middle" font-size="16" fill="#444">spread failure widely</text>

  <text x="555" y="192" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Time-based code fails on calendar edges — always use java.time + an injected Clock in tests.</text>
</svg>`;

/* SVG #8: Chapter 14 roadmap strip for Slide 22. */
const ch14PathSvg = () => `<svg viewBox="0 0 1110 92" width="1110" height="92" style="flex:0 0 auto" font-family="Arial">
  <defs><marker id="c14A" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="6" width="245" height="80" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="130" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">14.1 · @Async ✓</text>
  <text x="130" y="66" text-anchor="middle" font-size="16" fill="#444">Executors &amp; context</text>
  <line x1="255" y1="46" x2="286" y2="46" stroke="#b85a2b" stroke-width="3" marker-end="url(#c14A)"/>

  <rect x="291" y="6" width="245" height="80" rx="12" fill="#2f7d4f"/>
  <text x="413" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">14.2 · @Scheduled ✓</text>
  <text x="413" y="66" text-anchor="middle" font-size="16" fill="#e6f7ed">Pools, cron &amp; locks</text>
  <line x1="538" y1="46" x2="569" y2="46" stroke="#b85a2b" stroke-width="3" marker-end="url(#c14A)"/>

  <rect x="574" y="6" width="245" height="80" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="696" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">14.3 · Events</text>
  <text x="696" y="66" text-anchor="middle" font-size="16" fill="#444">ApplicationEvent + TX</text>
  <line x1="821" y1="46" x2="852" y2="46" stroke="#b85a2b" stroke-width="3" marker-end="url(#c14A)"/>

  <rect x="857" y="6" width="245" height="80" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="979" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">14.4–14.5 · Durable</text>
  <text x="979" y="66" text-anchor="middle" font-size="16" fill="#444">Outbox &amp; RabbitMQ</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 14 — Background work', bai: '14.2' }, [
  /* 1. Cover */
  {
    cover: true,
    t: '@Scheduled jobs',
    sub: 'Run work by the clock — and fix slow-job blocking,<br>UTC time zones &amp; multi-instance duplicates.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will measure in this lesson',
    body: `${icards([
      [icClock('#336791'), 'fixedRate vs fixedDelay', 'How a 3-second job behaves under a 2-second period: back-to-back vs 5 s cadence.'],
      [icCpu('#2f7d4f'), 'Scheduler thread pool', 'Why Boot’s single ' + c('scheduling-1') + ' thread delays heartbeats — and how ' + c('pool.size=2') + ' fixes it.'],
      [icGlobe('#e08a1e'), 'Cron & time zones', 'Why "7:00" in a UTC container fires at 14:00 Vietnam time, and why 5-field cron fails boot.'],
      [icCheck('#2f7d4f'), 'LabFlow BR-13 job', 'Auto-reject unapproved bookings 2 hours before start using ' + c('Clock') + ' and ' + c('BookingDecided') + '.'],
      [icLock('#336791'), 'Two instances, two runs', 'Measure 40 vs 20 emails: ShedLock (' + c('@SchedulerLock') + ') vs PostgreSQL ' + c('SKIP LOCKED') + '.'],
      [icAlert('#c0392b'), 'Real incident & craft', 'Microsoft Azure leap day (29 Feb 2012), Node.js comparison, and idempotent job design.'],
    ], 3, { fs: 18 })}
    ${box('Real measurements', 'Every log, SQL query, and count in this deck was run on <b>LabFlow</b> (Spring Boot 4.1.2, ShedLock 7.12.0, PostgreSQL 16) with 1 and 2 instances.', 'lam')}`,
  },

  /* 3. Everyday picture first */
  {
    t: 'Everyday picture first: the dormitory guard',
    body: `${dormGuardSvg()}
    ${box('The whole lesson in one story', 'Scheduling is the guard’s checklist. The three classic production bugs are <b>the slow chore</b> (1 thread), <b>the wrong watch</b> (UTC vs VN), and <b>the second guard</b> (multiple app instances).', 'lam')}`,
  },

  /* 4. Three ways to say "when" */
  {
    t: 'Three ways to say "when" with @Scheduled',
    body: `${java(`@Scheduled(fixedRate = 2000)                      // start every 2 s from previous START
@Scheduled(fixedDelay = 2000)                     // wait 2 s after previous run ENDS
@Scheduled(cron = "0 0 7 * * MON-FRI", zone = "Asia/Ho_Chi_Minh")  // sec min hr day mon dow
@Scheduled(cron = "\${labflow.booking.het-han.cron:0 * * * * *}")    // config with default`, { sm: true })}
    ${rateVsDelaySvg()}
    ${box('Rule of thumb', 'Turn scheduling on with ' + c('@EnableScheduling') + '. Use ' + c('fixedDelay') + ' when you mean "finish, rest, then run again" (like polling an outbox in lesson 14.4).', 'xanh')}`,
  },

  /* 5. Measured: fixedRate vs fixedDelay */
  {
    t: 'Measured: 3 s job with a 2 s period',
    body: `${two(
      term(`$ docker logs labflow | grep fixedRate | gon
13:21:10.785 [scheduling-1] fixedRate #1 bắt đầu
13:21:13.786 [scheduling-1] fixedRate #1 xong
13:21:13.788 [scheduling-1] fixedRate #2 bắt đầu
13:21:16.788 [scheduling-1] fixedRate #2 xong
13:21:16.789 [scheduling-1] fixedRate #3 bắt đầu
13:21:19.789 [scheduling-1] fixedRate #3 xong
13:21:19.790 [scheduling-1] fixedRate #4 bắt đầu`, { sm: true, title: 'fixedRate = 2000 (job takes 3 s)', hl: [3, 4] }),
      term(`$ docker logs labflow | grep fixedDelay | gon
13:21:34.712 [scheduling-1] fixedDelay #1 bắt đầu
13:21:37.713 [scheduling-1] fixedDelay #1 xong
13:21:39.714 [scheduling-1] fixedDelay #2 bắt đầu
13:21:42.715 [scheduling-1] fixedDelay #2 xong
13:21:44.715 [scheduling-1] fixedDelay #3 bắt đầu`, { sm: true, title: 'fixedDelay = 2000 (job takes 3 s)', hl: [3, 4] })
    )}
    ${bang(
      ['Property', 'fixedRate = 2000', 'fixedDelay = 2000'],
      [
        ['Clock starts at', 'Previous run <b>START</b>', 'Previous run <b>END</b>'],
        ['Measured cadence (3 s job)', '<b>Back-to-back</b> (13.786 ⇒ 13.788, no rest)', '<b>Every 5 s</b> (3 s work + 2 s rest)'],
        ['Overlap on same scheduler?', 'No — runs pile up, never overlap', 'No — always waits the full delay'],
      ],
      { crit: true, co: 19 }
    )}`,
  },

  /* 6. One thread for every job */
  {
    t: 'One thread for every job (Boot’s default)',
    body: `${poolStarvationSvg()}
    ${two(
      box('Why this hurts in production', 'If the delayed 1 s job is a <b>lock renewal</b> or <b>keep-alive</b>, a 5 s report makes the rest of the system think this instance is dead.', 'do2'),
      box('Java 21 virtual threads', 'With ' + c('spring.threads.virtual.enabled=true') + ', Boot uses a scheduler that runs each execution on a new virtual thread — no shared thread starvation.', 'lam')
    )}`,
  },

  /* 7. Measured: pool starvation vs pool.size=2 */
  {
    t: 'Measured: 1 thread vs pool.size=2',
    body: `${two(
      term(`$ docker logs labflow | grep -E "báo cáo|nhịp tim"
13:21:58.796 [scheduling-1] báo cáo chậm bắt đầu
13:22:03.796 [scheduling-1] báo cáo chậm xong
13:22:03.798 [scheduling-1] nhịp tim
13:22:03.798 [scheduling-1] báo cáo chậm bắt đầu
13:22:08.799 [scheduling-1] báo cáo chậm xong
13:22:08.799 [scheduling-1] nhịp tim
13:22:08.867 [scheduling-1] báo cáo chậm bắt đầu`, { sm: true, title: 'default: 1 scheduler thread', hl: [4, 7] }),
      term(`$ docker logs labflow | grep -E "báo cáo|nhịp tim"
13:22:20.386 [scheduling-2] nhịp tim
13:22:20.386 [scheduling-1] báo cáo chậm bắt đầu
13:22:21.379 [scheduling-2] nhịp tim
13:22:22.379 [scheduling-2] nhịp tim
13:22:23.379 [scheduling-2] nhịp tim
13:22:24.379 [scheduling-2] nhịp tim
13:22:25.386 [scheduling-1] báo cáo chậm xong
13:22:26.379 [scheduling-2] nhịp tim`, { sm: true, title: 'spring.task.scheduling.pool.size=2', hl: [2, 3] })
    )}
    ${two(
      yml(`# application.properties — give scheduler a pool
spring.task.scheduling.pool.size=2
# or on Java 21:
spring.threads.virtual.enabled=true`, { sm: true }),
      box('What changed', 'Heartbeat moved to ' + c('scheduling-2') + ' and fired every second (:20–:26) while ' + c('scheduling-1') + ' stayed busy with the 5 s report.', 'xanh')
    )}`,
  },

  /* 8. Exceptions do not stop the schedule */
  {
    t: 'Exceptions do not stop the schedule',
    body: `${term(`$ docker logs labflow | grep -E "lượt|Unexpected error" | gon | cut -c1-150
13:22:39.767 [scheduling-1] lượt 1 chạy xong
13:22:40.757 [scheduling-1] Unexpected error occurred in scheduled task
java.lang.IllegalStateException: lượt 2: máy chủ thư không trả lời
13:22:41.756 [scheduling-1] lượt 3 chạy xong
13:22:42.756 [scheduling-1] Unexpected error occurred in scheduled task
java.lang.IllegalStateException: lượt 4: máy chủ thư không trả lời
13:22:43.756 [scheduling-1] lượt 5 chạy xong
13:22:44.756 [scheduling-1] Unexpected error occurred in scheduled task
java.lang.IllegalStateException: lượt 6: máy chủ thư không trả lời`, { sm: true, title: 'job throws IllegalStateException on even runs', hl: [3, 4, 5] })}
    ${icards([
      [icRepeat('#2f7d4f'), 'Next run still fires', 'Run 2 threw at 13:22:40 — run 3 still executed 1 second later at 13:22:41.'],
      [icAlert('#c0392b'), 'Logged, then swallowed', 'Default ' + c('TaskUtils$LoggingErrorHandler') + ' only prints an ERROR line — no caller exists to catch it.'],
      [icChart('#b85a2b'), 'Count every failure', 'Export a failure counter (Chapter 15) — otherwise a job can fail every minute for a month unnoticed.'],
    ], 3, { fs: 18 })}`,
  },

  /* 9. Cron anatomy & "7:00 where?" */
  {
    t: 'Cron syntax & the question "7:00 where?"',
    body: `${cronFieldsSvg()}
    ${two(
      box('UTC container trap', 'Containers normally run with ' + c('TZ=UTC') + '. Without ' + c('zone') + ', Spring reads the JVM default: <b>07:00 UTC fires at 14:00 Vietnam time</b>.', 'do2'),
      box('Daylight saving time (DST)', 'Vietnam has no DST, but in DST zones a <b>02:30</b> job can run <b>twice or never</b> on clock-change days — another reason to make jobs idempotent.', 'lam')
    )}`,
  },

  /* 10. Measured: UTC vs Asia/Ho_Chi_Minh & 5-field failure */
  {
    t: 'Measured: time zones & 5-field Linux cron',
    body: `${term(`$ curl -s -G $D14/s/cron --data-urlencode "bt=0 0 7 * * MON-FRI" \\
    --data-urlencode "tu=2026-11-27T00:00:00Z" --data-urlencode "zone=UTC" | jq -r '.[]'
2026-11-27T07:00Z[UTC]  =  2026-11-27T14:00 giờ VN
2026-11-30T07:00Z[UTC]  =  2026-11-30T14:00 giờ VN

$ curl -s -G $D14/s/cron --data-urlencode "bt=0 0 7 * * MON-FRI" \\
    --data-urlencode "tu=2026-11-27T00:00:00Z" --data-urlencode "zone=Asia/Ho_Chi_Minh" | jq -r '.[]'
2026-11-30T07:00+07:00[Asia/Ho_Chi_Minh]  =  2026-11-30T07:00 giờ VN
2026-12-01T07:00+07:00[Asia/Ho_Chi_Minh]  =  2026-12-01T07:00 giờ VN`, { sm: true, title: 'UTC vs explicit Asia/Ho_Chi_Minh', hl: [3, 8] })}
    ${term(`$ bash $R app "--labflow.booking.het-han.cron=0 7 * * *" | grep -o "Encountered invalid.*"
Encountered invalid @Scheduled method 'chay':
  Cron expression must consist of 6 fields (found 5 in "0 7 * * *")`, { sm: true, title: '5-field Linux cron rejected at startup', hl: [2, 3] })}
    ${box('Always be explicit', 'Pass ' + c('zone = "Asia/Ho_Chi_Minh"') + ' on every business-hour cron so the schedule does not change when you deploy from a laptop to a UTC container.', 'xanh')}`,
  },

  /* 11. Real LabFlow job: BR-13 HetHanDuyet */
  {
    t: 'Real LabFlow job: BR-13 (expire unapproved bookings)',
    body: `${java(`@Component // + @ConditionalOnProperty("labflow.scheduling.enabled", matchIfMissing = true)
class HetHanDuyet {
  @Scheduled(cron = "\${labflow.booking.het-han.cron:0 * * * * *}", zone = "Asia/Ho_Chi_Minh")
  @SchedulerLock(name = "booking.hetHanDuyet", lockAtMostFor = "PT5M", lockAtLeastFor = "PT5S")
  @Transactional public void chay() {
    LocalDateTime han = LocalDateTime.now(clock).plusHours(2);
    for (Booking b : bookings.choDuyetBatDauTruoc(han)) {
      b.tuChoi("Hết hạn duyệt: chưa được duyệt trước giờ bắt đầu 2 giờ");
      String lab = catalog.theoIds(List.of(b.getLabId())).get(b.getLabId()).code();
      events.publishEvent(new BookingDecided(
          b.getId(), b.getOwnerId(), lab, b.getStatus().name(), b.getRejectReason()));
    }
  }
}`, { sm: true, hl: [1, 3, 4, 6] })}
    ${icards([
      [icToggle('#e08a1e'), 'Easy kill switch', c('labflow.scheduling.enabled=false') + ' turns all jobs off cleanly in tests or one-off tools.'],
      [icClock('#336791'), 'Injected Clock', 'Reads ' + c('LocalDateTime.now(clock)') + ' so tests jump to 09:05 or 29/02 without sleeping.'],
      [icRepeat('#2f7d4f'), 'Reuses domain event', 'Publishes ' + c('BookingDecided') + ' so An receives the rejection notification automatically.'],
    ], 3, { fs: 18 })}`,
  },

  /* 12. BR-13 query + measured run */
  {
    t: 'BR-13 query (SKIP LOCKED) & measured run',
    body: `${java(`@Lock(LockModeType.PESSIMISTIC_WRITE)
@QueryHints(@QueryHint(name = "jakarta.persistence.lock.timeout", value = "-2"))  // -2 = SKIP LOCKED
@Query("select b from Booking b where b.status = 'PENDING' and b.startAt < :han order by b.id")
List<Booking> choDuyetBatDauTruoc(@Param("han") LocalDateTime han);`, { sm: true, hl: [1, 2] })}
    ${term(`## 08:00 An books AI-03 (40 seats ⇒ needs approval): #1 at 11:00, #2 at 15:00
## 09:05 nobody approved; 2 instances running
{"id":1,"startAt":"2026-11-25T11:00:00","status":"REJECTED","rejectReason":"Hết hạn duyệt: ..."}
{"id":2,"startAt":"2026-11-25T15:00:00","status":"PENDING","rejectReason":null}
$ (docker logs labflow; docker logs labflow-b) | grep -E "tự từ chối" | gon
13:28:20.153 [scheduling-1] tự từ chối 1 lượt chờ quá hạn: [1]
$ docker logs labflow | grep -o "from bookings b1_0 where b1_0.status=.PENDING.*" | head -1
from bookings b1_0 where b1_0.status='PENDING' and b1_0.start_at<? order by b1_0.id
  for no key update of b1_0 skip locked
$ psql -c "select name, locked_by, lock_until - locked_at as giu from shedlock"
 booking.hetHanDuyet | 05eb4de45317 | 00:00:05`, { sm: true, title: 'LabFlow · 2 instances · Hibernate 7 SQL', hl: [6, 9, 11] })}
    ${box('Defense in depth', 'Two instances ran, yet the log printed <b>once</b> (ShedLock) and Hibernate emitted ' + c('for no key update ... skip locked') + ' so the job never fights a manager approving at the same moment.', 'xanh')}`,
  },

  /* 13. Two instances, two runs — overview */
  {
    t: 'Two instances, two runs: three strategies',
    body: `${twoInstancesSvg()}
    ${bang(
      ['Strategy', 'Emails (20 students)', 'How instances behave', 'Best fit'],
      [
        ['No lock (naive)', '<span class="do">40 (20 + 20)</span>', 'Both select the same 20 rows before marking', 'Never in multi-instance prod'],
        ['ShedLock', '<span class="lam">20 (20 + 0)</span>', 'One acquires lock row; others skip this slot', 'Periodic jobs (BR-13, reports)'],
        ['FOR UPDATE SKIP LOCKED', '<span class="xanh">20 (10 + 10)</span>', 'Each locks a batch of 5 unmarked rows', 'High-volume queues / outbox'],
      ],
      { crit: true, co: 19, hl: [2] }
    )}`,
  },

  /* 14. Code: naive vs ShedLock vs SKIP LOCKED */
  {
    t: 'Code: ShedLock vs row-level SKIP LOCKED',
    body: `${two(
      java(`// 1) Naive — 2 instances ⇒ 2× emails
@Scheduled(cron = "*/5 * * * * *")
void chay() { nhacTatCa(); }

// 2) ShedLock — 1 instance wins per slot
@Scheduled(cron = "*/5 * * * * *")
@SchedulerLock(
  name = "d14.nhacLich",
  lockAtMostFor = "PT1M",
  lockAtLeastFor = "PT2S"
)
public void chay() { nhacTatCa(); }`, { sm: true, hl: [7, 8, 9, 10] }),
      java(`// 3) Row lock — instances split batches of 5
@Scheduled(cron = "*/5 * * * * *")
void chay() {
  int n; do {
    n = tx.execute(s -> {
      List<Long> ids = db.sql("""
        select id from d14_lich where nhac_luc is null
        order by id limit 5 for update skip locked
        """).query(Long.class).list();
      ids.forEach(this::nhacMot);
      return ids.size();
    });
  } while (n > 0);
}`, { sm: true, hl: [8] })
    )}
    ${box('Why LabFlow BR-13 uses BOTH', '<b>ShedLock</b> ensures the job runs once per minute across instances; <b>SKIP LOCKED</b> ensures the job skips any booking row a manager is actively approving right now.', 'lam')}`,
  },

  /* 15. Measured: 40 vs 20 vs 10+10 */
  {
    t: 'Measured: two instances on 20 reminders',
    body: `${two(
      cot(
        term(`## 1 No lock (cron */5 s, 20 rows)
 instance | email | lich
----------+-------+------
 A        |    20 |   20
 B        |    20 |   20
-- total: 40 emails for 20 students!`, { sm: true, title: 'psql · naive (duplicate bug)', hl: [6] }),
        term(`## 2 @SchedulerLock (ShedLock)
 instance | email | lich
----------+-------+------
 A        |    20 |   20
-- shedlock: d14.nhacLich | 05eb4de45317 | 00:00:02`, { sm: true, title: 'psql · ShedLock (only A runs)', hl: [4, 5] })
      ),
      cot(
        term(`## 3 FOR UPDATE SKIP LOCKED (batch 5)
 instance | email | lich
----------+-------+------
 A        |    10 |   10
 B        |    10 |   10
(2 rows)

 tong_email | so_lich
------------+---------
         20 |      20`, { sm: true, title: 'psql · SKIP LOCKED (shared, 0 dupes)', hl: [4, 5, 10] }),
        box('Zero duplicates, 2× throughput', 'A and B claimed disjoint batches of 5 rows: <b>10 + 10 = 20</b> emails, and adding a 3rd instance scales work further.', 'xanh')
      )
    )}`,
  },

  /* 16. ShedLock setup & clock safety */
  {
    t: 'Configuring ShedLock in PostgreSQL',
    body: `${two(
      java(`@Configuration @EnableScheduling
@EnableSchedulerLock(defaultLockAtMostFor = "PT5M")
@ConditionalOnProperty(
  name = "labflow.scheduling.enabled",
  havingValue = "true", matchIfMissing = true)
class LichCauHinh {
  @Bean LockProvider lockProvider(DataSource ds) {
    var cfg = JdbcTemplateLockProvider.Configuration
      .builder().withJdbcTemplate(new JdbcTemplate(ds))
      .usingDbTime().build();
    return new JdbcTemplateLockProvider(cfg);
  }
}`, { sm: true, hl: [2, 10] }),
      cot(
        sql(`-- One row per scheduled job name
create table shedlock (
  name       varchar(64)  not null primary key,
  lock_until timestamptz  not null,
  locked_at  timestamptz  not null,
  locked_by  varchar(255) not null
);`, { sm: true }),
        box('Why usingDbTime() matters', 'ShedLock compares timestamps using <b>PostgreSQL’s clock</b>, so two app servers whose system clocks drift by a few seconds still agree who holds the lock.', 'lam')
      )
    )}
    ${shedLockWindowSvg()}`,
  },

  /* 17. Real incident — Microsoft Azure, 29 Feb 2012 */
  {
    t: 'Real incident: Microsoft Azure, 29 Feb 2012',
    body: `${azureIncidentSvg()}
    ${icards([
      [icCalendar('#336791'), 'Never hand-roll date math', 'Use ' + c('java.time') + ' (' + c('plusYears(1)') + ' turns 29 Feb 2012 into 28 Feb 2013 safely).'],
      [icClock('#2f7d4f'), 'Test awkward dates', 'Inject ' + c('Clock') + ' and run tests with ' + c('Clock.fixed') + ' on 29/02, 31/12, month ends, and DST days.'],
      [icAlert('#c0392b'), 'See failures early', 'Alert on failing scheduled jobs before automatic retries or recovery loops spread the outage.'],
    ], 3, { fs: 18 })}
    ${cap('Source: Bill Laing, Microsoft (09/03/2012) — "Summary of Windows Azure Service Disruption on Feb 29th, 2012".')}`,
  },

  /* 18. Compared with Node.js & at work */
  {
    t: 'Compared with Node.js & production habits',
    body: `${bang(
      ['Aspect', 'Spring Boot (@Scheduled)', 'Node.js (setInterval / node-cron / BullMQ)'],
      [
        ['Cron syntax', '6 fields: ' + c('0 0 7 * * MON-FRI') + ' + ' + c('zone'), '5 fields: ' + c('0 7 * * 1-5') + ' + ' + c('timezone')],
        ['Multi-instance trap', '2 instances run every job 2×', 'PM2 cluster (4 workers) runs every cron 4×'],
        ['Slow job impact', 'Default 1 thread delays other scheduled jobs', 'Single-threaded: sync job also delays HTTP requests'],
        ['Shared coordination', 'ShedLock (DB/Redis) or ' + c('SKIP LOCKED'), 'BullMQ repeatable jobs stored in Redis'],
      ],
      { crit: true, co: 19 }
    )}
    ${icards([
      [icRepeat('#2f7d4f'), 'Make jobs idempotent', 'Assume every job will run twice. Expiring PENDING bookings is idempotent; reminders need a sent marker.'],
      [icLayers('#e08a1e'), 'Small batches, short TX', 'Never load 100,000 rows in one transaction — it locks them all and risks OOM.'],
      [icServer('#b85a2b'), 'Pick the right tool', c('@Scheduled') + ' + ShedLock fits LabFlow; use K8s ' + c('CronJob') + ' for heavy rare jobs or Quartz JDBC for dynamic schedules.'],
    ], 3, { fs: 18 })}
    ${box('Same rule across stacks', 'In both Spring (' + c('@Scheduled') + ' + ShedLock) and Node (' + c('node-cron') + ' → BullMQ), in-process timers fire per instance — scale-out needs a <b>shared lock</b> or <b>external scheduler</b>.', 'lam')}`,
  },

  /* 19. Interview questions */
  {
    t: 'What the interviewer will ask',
    body: `${steps([
      '<span style="font-size:19px"><b>' + c('fixedRate') + ' vs ' + c('fixedDelay') + '?</b> — Rate counts from previous <b>start</b>; delay from previous <b>end</b>. On one thread runs never overlap; a slow ' + c('fixedRate') + ' job runs back-to-back.</span>',
      '<span style="font-size:19px"><b>Why did my second scheduled job stop running on time?</b> — Boot gives the scheduler <b>1 thread</b> by default; a long job blocks the rest. Increase ' + c('spring.task.scheduling.pool.size') + ' or offload to an executor.</span>',
      '<span style="font-size:19px"><b>How do you run a job once across multiple instances?</b> — Distributed lock (<b>ShedLock</b> in DB/Redis) or row-level claiming with ' + c('SELECT … FOR UPDATE SKIP LOCKED') + ' so instances share work.</span>',
      '<span style="font-size:19px"><b>What does ' + c('lockAtLeastFor') + ' protect against?</b> — Clock skew and fast jobs: stops instance A from finishing and releasing before instance B’s trigger fires for the same slot.</span>',
      '<span style="font-size:19px"><b>How do you test time-dependent jobs?</b> — Inject ' + c('Clock') + '; pass ' + c('Clock.fixed') + ' in tests and call the job method directly, including 29/02 and DST boundaries.</span>',
    ])}
    ${box('Interview one-liner', '<i>"In-process schedulers run once per instance; you need a shared lock (ShedLock, Redis, or the database) or a single external scheduler."</i>', 'lam')}`,
  },

  /* 20. Practice + answers */
  {
    t: 'Practice (30 minutes) — predict & fix',
    body: `${steps([
      '<span style="font-size:20px">A job with ' + c('fixedRate = 60000') + ' usually takes 10 s, but once took <b>150 s</b>. When do the next runs start, and do any run in parallel (1 scheduler thread)?</span>',
      '<span style="font-size:20px">Write the Spring cron for <b>"every 15 minutes between 07:00 and 21:00, Monday to Saturday, Vietnam time"</b>.</span>',
      '<span style="font-size:20px">A reminder job uses ShedLock with ' + c('lockAtMostFor = "PT1M"') + ', but sending all reminders takes <b>3 minutes</b>. What happens?</span>',
    ])}
    ${box('Answers',
      '<div style="font-size:19px;line-height:1.42">' +
      '<b>1)</b> Missed runs do <b>not</b> overlap; when the 150 s run ends, the next starts immediately, then the schedule resumes. Nothing runs in parallel on 1 thread — runs are just late.<br>' +
      '<b>2)</b> ' + c('@Scheduled(cron = "0 */15 7-20 * * MON-SAT", zone = "Asia/Ho_Chi_Minh")') + ' — hours ' + c('7-20') + ' cover 07:00…20:45 (add a separate trigger if exact 21:00 is required).<br>' +
      '<b>3)</b> After 1 min the lock expires while A is still sending; B grabs the lock and sends unmarked reminders ⇒ <b>duplicates</b>. Set ' + c('lockAtMostFor') + ' &gt; longest realistic run and mark rows per item (or use ' + c('SKIP LOCKED') + ').' +
      '</div>', 'xanh')}`,
  },

  /* 21. Key terms */
  {
    t: 'Key terms to keep',
    body: `${icards([
      [icClock('#336791'), 'fixedRate / fixedDelay', 'Period counted from previous <b>start</b> vs counted from previous <b>end</b>.'],
      [icCalendar('#e08a1e'), 'Spring cron (6 fields)', 'Second, minute, hour, day-of-month, month, weekday; always pair with ' + c('zone') + '.'],
      [icCpu('#2f7d4f'), 'TaskScheduler', 'Spring component that triggers ' + c('@Scheduled') + ' methods; 1 thread by default in Boot.'],
      [icLock('#336791'), 'ShedLock', 'Library ensuring only one app instance executes a given scheduled slot via a shared lock table.'],
      [icAlert('#c0392b'), 'lockAtMostFor / LeastFor', 'Safety expiry if the holder crashes / minimum hold window against clock skew.'],
      [icLayers('#b85a2b'), 'SKIP LOCKED', 'PostgreSQL row lock that skips rows held by others so multiple workers split work cleanly.'],
    ], 3, { fs: 18 })}
    ${box('Idempotent job', 'Running a job twice produces the same result as running it once. Design every scheduled job to be idempotent — retries, clock skew, and DST changes will eventually trigger duplicates.', 'lam')}`,
  },

  /* 22. Summary & next lesson */
  {
    t: 'Summary & next lesson',
    body: `${steps([
      '<span style="font-size:19px"><b>Cadence:</b> slow ' + c('fixedRate') + ' jobs pile up back-to-back; ' + c('fixedDelay') + ' always waits after each run ends.</span>',
      '<span style="font-size:19px"><b>Scheduler pool:</b> default 1 thread slowed a 1 s heartbeat to 5 s; ' + c('pool.size=2') + ' fixed it. Exceptions never stop the schedule.</span>',
      '<span style="font-size:19px"><b>Time zones &amp; cron:</b> UTC "7:00" = 14:00 VN without ' + c('zone') + '; 5-field Linux cron fails fast at startup.</span>',
      '<span style="font-size:19px"><b>LabFlow BR-13:</b> expires PENDING bookings 2 h before start with injected ' + c('Clock') + ', ShedLock, and ' + c('SKIP LOCKED') + '.</span>',
      '<span style="font-size:19px"><b>Multi-instance:</b> no lock sent 40/20 emails; ShedLock 20 from A; ' + c('SKIP LOCKED') + ' split 10 + 10 with zero duplicates.</span>',
    ])}
    ${two(
      box('Habit to keep', 'Explicit ' + c('zone') + ', pool size &gt; 1, ' + c('usingDbTime()') + ', injected ' + c('Clock') + ', and idempotent small batches.', 'lam'),
      box('Next: Lesson 14.3', '<b>ApplicationEvent</b> — decouple side effects cleanly and fire listeners only after the transaction commits.', 'xanh')
    )}
    ${ch14PathSvg()}`,
  },
]);
