/**
 * rds-11-5 — Redis · Chapter 11 · Lesson 11.5 "Choosing an architecture, honestly" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Redis · Chapter 11 · Lesson 11.5).
 * Mọi lệnh và output đều lấy nguyên từ bài web nguồn (không bịa số đo hay output).
 */
import { lamDeck, redisCli, runRedis, bang, two, cot, box, steps, cards, icards, iconSvg, layers, kw, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-11-5',
  code: 'RDS 11.5',
  title: 'Choosing an architecture, honestly',
  sub: 'Measure one instance first · 5 architectures · decision order · capacity arithmetic · Cluster trap',
};

/* SVG 1 — Ẩn dụ đời thường: 1 xe giao hàng (17% tải) vs đội 6 xe "phòng hờ". */
const vanVsFleet = () => `<svg viewBox="0 0 1110 266" width="1110" height="266" font-family="Arial">
  <rect x="8" y="8" width="512" height="250" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="264" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">One instance (one delivery van)</text>
  <text x="84" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">20k ops/s</text>
  <rect x="44" y="86" width="440" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="46" y="88" width="76" height="40" rx="6" fill="#2f7d4f"/>
  <text x="84" y="114" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">17%</text>
  <text x="302" y="114" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">83% headroom (up to ~120k)</text>
  <text x="264" y="168" text-anchor="middle" font-size="19" fill="#333">Simple operations · zero sharding rules</text>
  <text x="264" y="198" text-anchor="middle" font-size="19" fill="#333">Every multi-key command works normally</text>
  <text x="264" y="236" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Measure real load before adding boxes</text>

  <circle cx="555" cy="133" r="24" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="140" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">VS</text>

  <rect x="590" y="8" width="512" height="250" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="846" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">6-node Cluster &ldquo;just in case&rdquo;</text>
  <g font-size="16" font-weight="700">
    <rect x="624" y="64" width="136" height="40" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <rect x="626" y="96" width="132" height="6" rx="2" fill="#2f7d4f" opacity=".6"/>
    <text x="692" y="88" text-anchor="middle" fill="#a52a1d">Primary 1</text>
    <rect x="778" y="64" width="136" height="40" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <rect x="780" y="96" width="132" height="6" rx="2" fill="#2f7d4f" opacity=".6"/>
    <text x="846" y="88" text-anchor="middle" fill="#a52a1d">Primary 2</text>
    <rect x="932" y="64" width="136" height="40" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <rect x="934" y="96" width="132" height="6" rx="2" fill="#2f7d4f" opacity=".6"/>
    <text x="1000" y="88" text-anchor="middle" fill="#a52a1d">Primary 3</text>

    <rect x="624" y="114" width="136" height="40" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
    <text x="692" y="140" text-anchor="middle" fill="#666">Replica 1</text>
    <rect x="778" y="114" width="136" height="40" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
    <text x="846" y="140" text-anchor="middle" fill="#666">Replica 2</text>
    <rect x="932" y="114" width="136" height="40" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
    <text x="1000" y="140" text-anchor="middle" fill="#666">Replica 3</text>
  </g>
  <text x="846" y="186" text-anchor="middle" font-size="18" fill="#333">CROSSSLOT · {hash_tags} · 1 database only</text>
  <text x="846" y="212" text-anchor="middle" font-size="18" fill="#333">Per-node SCAN · resharding · 6 hosts to run</text>
  <text x="846" y="242" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Paying permanent tax for unmeasured load</text>
</svg>`;

/* SVG 2 — Biểu đồ cột ngang so sánh lưu lượng thực vs 1 máy Redis. */
const throughputBars = () => `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">
  <text x="285" y="22" font-size="16" font-weight="700" fill="#555">Operations per second (measured on one core, ordinary hardware)</text>
  <text x="1102" y="22" text-anchor="end" font-size="16" fill="#777">visual bar lengths compressed for 1M</text>

  <text x="272" y="68" text-anchor="end" font-size="18" font-weight="700" fill="#b85a2b">Busy web app (2k &times; 10)</text>
  <rect x="285" y="42" width="76" height="38" rx="7" fill="#e08a1e"/>
  <text x="374" y="67" font-size="18" font-weight="700" fill="#b85a2b">20,000 ops/s &mdash; ~17% of one unpipelined instance</text>

  <text x="272" y="120" text-anchor="end" font-size="18" font-weight="700" fill="#245077">1 KB GET (no pipeline)</text>
  <rect x="285" y="94" width="290" height="38" rx="7" fill="#336791" opacity=".82"/>
  <text x="588" y="119" font-size="18" font-weight="700" fill="#245077">104,167 ops/s &middot; p50 = 0.295 ms</text>

  <text x="272" y="172" text-anchor="end" font-size="18" font-weight="700" fill="#245077">Small GET (no pipeline)</text>
  <rect x="285" y="146" width="340" height="38" rx="7" fill="#336791"/>
  <text x="638" y="171" font-size="18" font-weight="700" fill="#245077">121,492 ops/s &middot; p50 = 0.255 ms</text>

  <text x="272" y="224" text-anchor="end" font-size="18" font-weight="700" fill="#1f6b40">GET pipelined (-P 16)</text>
  <rect x="285" y="198" width="815" height="38" rx="7" fill="#2f7d4f"/>
  <text x="692" y="223" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">1,000,000 GET/s &middot; 892,857 SET/s &middot; p50 = 0.703 ms</text>
</svg>`;

/* SVG 4 — Cây quyết định 4 câu hỏi theo đúng thứ tự. */
const decisionFlow = () => `<svg viewBox="0 0 1110 408" width="1110" height="408" font-family="Arial">
  <defs>
    <marker id="arD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
  </defs>

  <rect x="8" y="6" width="560" height="74" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="288" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1 &middot; Fits in one host&rsquo;s RAM, with headroom?</text>
  <text x="288" y="64" text-anchor="middle" font-size="16" fill="#555">Check used_memory_peak_human</text>
  <line x1="568" y1="43" x2="668" y2="43" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>
  <text x="618" y="33" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">NO</text>
  <rect x="676" y="6" width="426" height="74" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="889" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Shrink first &rarr; else Cluster</text>
  <text x="889" y="64" text-anchor="middle" font-size="16" fill="#555">TTLs, hash buckets, MAXLEN before sharding</text>

  <line x1="288" y1="80" x2="288" y2="106" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>
  <text x="302" y="100" font-size="16" font-weight="800" fill="#1f6b40">YES &mdash; keep going</text>

  <rect x="8" y="112" width="560" height="74" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="288" y="142" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">2 &middot; Near one-instance throughput ceiling?</text>
  <text x="288" y="170" text-anchor="middle" font-size="16" fill="#555">Check instantaneous_ops_per_sec (&gt;60k vs &lt;20k)</text>
  <line x1="568" y1="149" x2="668" y2="149" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>
  <text x="618" y="139" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">&gt;60k/s</text>
  <rect x="676" y="112" width="426" height="74" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="889" y="142" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Consider Redis Cluster</text>
  <text x="889" y="170" text-anchor="middle" font-size="16" fill="#555">Only Cluster adds write throughput</text>

  <line x1="288" y1="186" x2="288" y2="212" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>
  <text x="302" y="206" font-size="16" font-weight="800" fill="#1f6b40">&lt;20k &mdash; throughput is not the problem</text>

  <rect x="8" y="218" width="560" height="74" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="288" y="248" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">3 &middot; Is a manual failover acceptable?</text>
  <text x="288" y="276" text-anchor="middle" font-size="16" fill="#555">Can an engineer promote a replica on outage?</text>
  <line x1="568" y1="255" x2="668" y2="255" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>
  <text x="618" y="245" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">YES</text>
  <rect x="676" y="218" width="426" height="74" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="889" y="248" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Primary + replica</text>
  <text x="889" y="276" text-anchor="middle" font-size="16" fill="#555">Pair with a rehearsed failover runbook</text>

  <line x1="288" y1="292" x2="288" y2="318" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>
  <text x="302" y="312" font-size="16" font-weight="800" fill="#b85a2b">NO &mdash; need automatic failover</text>

  <rect x="8" y="324" width="560" height="74" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="288" y="354" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">4 &middot; Do you want to operate any of this?</text>
  <text x="288" y="382" text-anchor="middle" font-size="16" fill="#555">Patching, monitoring, 3 AM failover pages</text>
  <line x1="568" y1="361" x2="668" y2="361" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>
  <text x="618" y="351" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">NO / YES</text>
  <rect x="676" y="324" width="426" height="74" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="889" y="354" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Managed Redis (or Sentinel)</text>
  <text x="889" y="382" text-anchor="middle" font-size="16" fill="#555">NO &rarr; Managed (usually right) &middot; YES &rarr; Sentinel</text>
</svg>`;

/* SVG 5 — Hai quy tắc kiến trúc quan trọng: bản sao không tăng ghi & 2 máy thắng 1 cụm. */
const topoRulesSvg = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>

  <rect x="6" y="6" width="536" height="280" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="274" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Replicas do NOT add write capacity</text>

  <rect x="34" y="68" width="118" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="93" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">All Writes</text>
  <line x1="152" y1="90" x2="210" y2="90" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arR)"/>

  <rect x="218" y="60" width="170" height="60" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="303" y="86" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Primary</text>
  <text x="303" y="109" text-anchor="middle" font-size="16" fill="#555">single write core</text>

  <line x1="258" y1="120" x2="158" y2="176" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arG)"/>
  <line x1="348" y1="120" x2="424" y2="176" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arG)"/>
  <text x="298" y="162" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">async replication</text>

  <rect x="74" y="178" width="172" height="58" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="160" y="203" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Replica 1</text>
  <text x="160" y="225" text-anchor="middle" font-size="16" fill="#555">reads + failover</text>

  <rect x="316" y="178" width="172" height="58" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="402" y="203" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Replica 2</text>
  <text x="402" y="225" text-anchor="middle" font-size="16" fill="#555">reads + backup</text>

  <text x="274" y="268" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Write bottleneck? Only Cluster scales writes.</text>

  <rect x="568" y="6" width="536" height="280" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Two separate instances beat one Cluster</text>

  <rect x="598" y="66" width="222" height="162" rx="12" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <rect x="598" y="66" width="222" height="42" rx="10" fill="#336791"/>
  <text x="709" y="94" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Instance A: Cache</text>
  <text x="709" y="136" text-anchor="middle" font-size="18" font-weight="700" font-family="Menlo,monospace" fill="#7a3d12">allkeys-lru</text>
  <text x="709" y="168" text-anchor="middle" font-size="17" fill="#404040">Eviction is safe</text>
  <text x="709" y="196" text-anchor="middle" font-size="17" fill="#555">Rebuildable data</text>

  <rect x="852" y="66" width="222" height="162" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="852" y="66" width="222" height="42" rx="10" fill="#2f7d4f"/>
  <text x="963" y="94" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Instance B: Queue</text>
  <text x="963" y="136" text-anchor="middle" font-size="18" font-weight="700" font-family="Menlo,monospace" fill="#7a3d12">noeviction</text>
  <text x="963" y="168" text-anchor="middle" font-size="17" fill="#404040">Never drop jobs</text>
  <text x="963" y="196" text-anchor="middle" font-size="17" fill="#555">Isolated memory</text>

  <text x="836" y="268" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Simpler, safer &amp; cheaper than 1 shared Cluster</text>
</svg>`;

/* SVG 6 — Đo RAM theo mức đỉnh + dự phóng tăng trưởng 2x mỗi năm. */
const sizingSvg = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <rect x="6" y="6" width="536" height="280" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="274" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Size to PEAK at 60&ndash;70% of RAM</text>

  <text x="32" y="80" font-size="17" font-weight="700" fill="#245077">Current: 1.20 GB &rarr; 2 GB host (60%)</text>
  <rect x="32" y="90" width="480" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <rect x="34" y="92" width="286" height="36" rx="6" fill="#336791"/>
  <text x="177" y="116" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">1.20 GB data</text>
  <text x="415" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#555">fork headroom</text>

  <text x="32" y="166" font-size="17" font-weight="700" fill="#a52a1d">Peak: 2.84 GB &rarr; 4 GB host (71%)</text>
  <rect x="32" y="176" width="480" height="40" rx="8" fill="#fdf0ee" stroke="#e08a1e" stroke-width="2"/>
  <rect x="34" y="178" width="338" height="36" rx="6" fill="#e08a1e"/>
  <text x="203" y="202" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">2.84 GB peak data</text>
  <text x="441" y="202" text-anchor="middle" font-size="16" font-weight="700" fill="#555">fork room</text>

  <text x="274" y="258" text-anchor="middle" font-size="17" fill="#555">Leave 30&ndash;40% free for RDB/AOF fork() (Lesson 9.3)</text>

  <rect x="568" y="6" width="536" height="280" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="836" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Honest growth: 2&times; every year</text>
  <line x1="600" y1="220" x2="1074" y2="220" stroke="#8a9db0" stroke-width="2.5"/>

  <rect x="614" y="196" width="76" height="24" rx="5" fill="#336791"/>
  <text x="652" y="188" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">4 GB</text>
  <text x="652" y="244" text-anchor="middle" font-size="16" fill="#555">Now</text>

  <rect x="738" y="172" width="76" height="48" rx="5" fill="#336791"/>
  <text x="776" y="164" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">8 GB</text>
  <text x="776" y="244" text-anchor="middle" font-size="16" fill="#555">Year 1</text>

  <rect x="862" y="128" width="76" height="92" rx="5" fill="#e08a1e"/>
  <text x="900" y="120" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">16 GB</text>
  <text x="900" y="244" text-anchor="middle" font-size="16" fill="#555">Year 2</text>

  <rect x="986" y="76" width="76" height="144" rx="5" fill="#2f7d4f"/>
  <text x="1024" y="68" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">32 GB</text>
  <text x="1024" y="244" text-anchor="middle" font-size="16" fill="#555">Year 3</text>

  <text x="836" y="274" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">3 full years on 1 machine before sharding</text>
</svg>`;

/* Icon nét mảnh dùng cho thẻ icards. */
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#336791');
const icoGrid = iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', '#2f7d4f');
const icoScissors = iconSvg('<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.6 8.6L20 20M8.6 15.4L20 4"/>', '#b85a2b');
const icoArchive = iconSvg('<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8"/><path d="M10 12h4"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 11 — Scaling', bai: '11.5' }, [
  {
    cover: true,
    t: 'Choosing an architecture,<br>honestly',
    sub: 'Measure one instance first, walk four questions in order,<br>and avoid the one-way Cluster door.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: steps([
      'What <b>one ordinary Redis host</b> handles (~120k ops/s, ~1M pipelined)',
      'The <b>five Redis architectures</b> — what each adds, costs, and fails at',
      'The <b>four-question order</b>: RAM &rarr; throughput &rarr; failover &rarr; ops',
      '<b>Capacity arithmetic</b> from measured bytes/item at peak + fork room',
      'Why <b>Cluster is a one-way door</b> — and how to stay ready safely',
    ]).replace('class="steps"', 'class="steps" style="gap:15px"') + two(
      box('Core reality', 'Most Redis scaling choices come from <b>anxiety, not measurement</b> — and are made far too early.', 'lam'),
      box('Chapter 11 finale', 'Before drawing any cluster diagram, put <b>real numbers</b> next to <b>real traffic</b> and earn complexity.', 'xanh'),
    ),
  },

  {
    t: 'Everyday example first: one van vs a 6-truck fleet',
    body: `${vanVsFleet()}
<p style="font-size:22px;margin:0">Buying a six-truck logistics fleet when one delivery van is only <b>17% full</b> adds dispatch rules, extra drivers, and six engines to maintain — without solving your actual bottleneck.</p>
${two(
  box('Scaling from anxiety', 'Jump to Cluster &ldquo;because we might grow&rdquo;, then pay the <b>CROSSSLOT</b> and ops tax every day.', 'do2'),
  box('Scaling from measurement', 'Check real ops/s and peak RAM first — earn complexity only when numbers force it.', 'xanh'),
)}`,
  },

  {
    t: 'What one ordinary instance actually handles',
    body: `${runRedis(
      `redis-benchmark -t set,get -n 1000000 -c 50 -q
redis-benchmark -t set,get -n 1000000 -c 50 -P 16 -q          # pipelined
redis-benchmark -t get -n 1000000 -c 50 -d 1024 -q            # 1KB values
redis-cli INFO stats | grep instantaneous_ops_per_sec`,
      `SET: 118906.11 requests per second, p50=0.263 msec
GET: 121492.35 requests per second, p50=0.255 msec
SET: 892857.12 requests per second, p50=0.815 msec
GET: 1000000.00 requests per second, p50=0.703 msec
GET: 104166.67 requests per second, p50=0.295 msec
instantaneous_ops_per_sec:0`,
      { hlOut: [1, 2, 3, 4] },
    ).replace(/<span class="dim">(SET:[^<]*)<\/span>/g, '$1')}
${two(
  box('~120,000 ops/s unpipelined', '<b>118.9k SET</b> and <b>121.5k GET</b> at p50 ~0.26 ms — and still <b>104.2k GET/s</b> with 1 KB values.', 'lam'),
  box('Near 1,000,000 ops/s pipelined', `Batching 16 commands per round trip (${c('-P 16')}) hits <b>893k SET/s</b> and <b>1M GET/s</b> on one core.`, 'xanh'),
)}`,
  },

  {
    t: 'Put 120,000 ops/s next to real traffic',
    body: `${throughputBars()}
${box('Why most services do not need to scale Redis', `A busy web app at <b>2,000 req/s &times; 10 Redis calls</b> is <b>20,000 ops/s</b> (~17% of one unpipelined host). Most slow services actually suffer from an <b>O(N) command</b> (Lesson 6.5), a missing index, or a cheap memory fix. Measure ${c('instantaneous_ops_per_sec')} first — you often have <b>20&times; headroom</b>.`, 'do2')}
<div style="display:flex;gap:12px;flex-wrap:wrap;font-size:21px">${kw('redis-benchmark', 'single-host ceiling')} ${kw('Pipelining', 'batch commands &rarr; ~1M/s')} ${kw('instantaneous_ops_per_sec', 'live ops/s')}</div>`,
  },

  {
    t: 'Five Redis architectures: the ladder',
    body: `${layers([
      { t: '1 · One instance', s: '~120k ops/s · 1 host RAM', mau: '#336791', ben: 'Zero ops · host loss = full outage' },
      { t: '2 · Primary + replicas', s: 'read offload · backup fork', mau: '#2f7d4f', ben: 'Manual promote · baseline for prod' },
      { t: '3 · Sentinel', s: 'auto failover 10–30s · discovery', mau: '#e08a1e', ben: '+3 hosts · network-blip failovers' },
      { t: '4 · Cluster', s: '&gt;1 host RAM · &gt;1 core writes', mau: '#c0392b', ben: '6+ nodes · CROSSSLOT · hash tags' },
      { t: '5 · Managed Redis', s: 'ElastiCache · Upstash · Cloud', mau: '#b85a2b', ben: 'No ops · version lag · command limits' },
    ], { bh: 62, gap: 20, fs: 21 })}
${box('Climbing rule', 'Every step up adds a capability <b>and</b> a new failure mode. Move only when a measured constraint demands it.', 'lam')}`,
  },

  {
    t: 'Comparing the five architectures honestly',
    body: `${bang(
      ['Architecture', 'Adds', 'Costs / Fails', 'Right when'],
      [
        ['1 · One instance', '~120k ops/s, single-host RAM', 'Zero ops; host loss = full outage until backup restore', 'Dev, internal tools, rebuildable data, minutes of downtime OK'],
        ['2 · Primary + replicas', 'Backup forks &amp; reads off primary; warm standby', 'Extra host, replica lag (11.2), manual promote only', 'Minimum baseline for almost every production deployment'],
        ['3 · Sentinel', 'Auto failover (10–30 s), client address discovery', '3 extra hosts/processes, Sentinel client/proxy, blip failovers', 'Primary loss must not wait for a human to wake up'],
        ['4 · Cluster', 'Dataset &gt;1 host, multi-core writes, built-in failover', `${c('CROSSSLOT')}, hash tags, 1 DB, per-node ${c('SCAN')}, 6+ nodes`, 'Working set genuinely exceeds one host — rarely before'],
        ['5 · Managed', 'Provider runs, patches, monitors &amp; takes pages', 'Money, version lag (1+ yr), command &amp; persistence limits', 'Right answer for most teams — often reached too late'],
      ],
      { crit: true, co: 17 },
    )}
${box('Baseline takeaway', 'Almost every production Redis should start at <b>Primary + replica</b> — or go straight to <b>Managed</b> if you do not want to run it.', 'xanh')}`,
  },

  {
    t: 'The decision, in order: four questions',
    body: `${decisionFlow()}
${box('Order matters', 'Walk <b>1 &rarr; 2 &rarr; 3 &rarr; 4</b> strictly. Never debate Sentinel vs Cluster before proving RAM and throughput on one host.', 'lam')}`,
  },

  {
    t: 'Running the four-question check on your server',
    body: `${redisCli(
      `# 1 · Does the working set fit in one machine's RAM, with headroom?
redis-cli INFO memory | grep -E "used_memory_human|used_memory_peak_human"
#     no  → Cluster (or reduce the dataset first)
#     yes → keep going

# 2 · Are you anywhere near the throughput of one instance?
redis-cli INFO stats | grep instantaneous_ops_per_sec
#     >60k sustained → consider Cluster; <20k → throughput is not your problem

# 3 · Is a manual failover acceptable?
#     yes → primary + replica, with a rehearsed runbook
#     no  → Sentinel, or a managed service that does it for you
# 4 · Do you want to operate any of this?  no → managed (usually right)`,
      { sm: true, hl: [2, 7] },
    )}
${cards([
  ['Q1 · RAM first', 'Check <b>peak</b> memory, not average. If it does not fit, try shrinking the dataset before buying a cluster.'],
  ['Q2 · Ops second', 'Below <b>20k ops/s</b>? Throughput is not your problem. Sustained <b>&gt;60k</b>? Now Cluster enters the talk.'],
  ['Q3–Q4 · Ops honesty', 'Manual failover needs a <b>rehearsed runbook</b>. Saying &ldquo;no&rdquo; to operating Redis is valid and usually right.'],
], 3)}`,
  },

  {
    t: 'Shrink before you shard',
    giua: true,
    body: `${icards([
      [icoClock, 'Add missing TTLs', 'Find keys with no expiry (Lesson 2.2) so stale sessions and caches stop accumulating forever.'],
      [icoGrid, 'Use hash bucketing', 'Pack small key-value pairs into compact hashes (Lesson 5.2) to slash per-key metadata overhead.'],
      [icoScissors, 'Cap streams with MAXLEN', 'Trim Redis Streams with ' + c('MAXLEN') + ' (Lesson 8.2) instead of keeping unbounded history in RAM.'],
      [icoArchive, 'Move cold data out', 'Keep only the hot working set in Redis; leave archival or rarely read records in disk-backed storage.'],
    ], 2, { fs: 20 })}
${box('Cheaper than a Cluster, forever', 'These four fixes routinely reclaim <b>half an instance</b> — and every single one of them is simpler and cheaper than sharding, permanently.', 'xanh')}`,
  },

  {
    t: 'Two topology rules people get wrong',
    body: `${topoRulesSvg()}
${two(
  box('Replicas do not scale writes', 'Every write still hits the <b>one primary</b>. Replicas give read scaling and failover material; only <b>Cluster</b> scales writes.', 'do2'),
  box('Split different workloads', 'A cache that may evict and a queue that may not (Lesson 9.2) belong on <b>two separate instances</b>, not one shared Cluster.', 'xanh'),
)}`,
  },

  {
    t: 'Managed Redis: what changes, what stays yours',
    giua: true,
    body: `${two(
      cot(
        box('What the provider removes (operations)', 'Host provisioning, OS &amp; Redis patching, continuous monitoring, automatic failover, and getting paged at 3 AM for hardware failures.', 'xanh'),
        box('What still belongs to you (engineering)', `Key naming, TTLs, eviction policy, ${c('CROSSSLOT')} and hash tags if they give you a cluster, and your durability posture.`, 'do2'),
      ),
      cot(
        box('Verify version &amp; features in 30 seconds', `Several offerings still run <b>Redis 6.2 or 7.0</b>, disable ${c('EVAL')} / ${c('FUNCTION')}, or ship with persistence off (Lessons 7.4, 9.5):`, 'lam'),
        redisCli(`# Run against the real managed endpoint
redis-cli INFO server
redis-cli CONFIG GET appendonly
redis-cli COMMAND INFO fcall`, { sm: true }),
      ),
    )}
${box('Bottom line', 'Managed Redis removes <b>operations</b>, not <b>engineering</b> — always inspect the actual endpoint before committing your code to it.', '')}`,
  },

  {
    t: 'Capacity arithmetic: measure YOUR data, do not guess',
    body: `${runRedis(
      `# Bytes per item, measured on YOUR data rather than guessed
redis-cli MEMORY USAGE session:9f2a1c
redis-cli EVAL "return redis.call('MEMORY','USAGE',KEYS[1])/redis.call('HLEN',KEYS[1])" 1 bighash
redis-cli INFO memory | grep -E "^used_memory_human|^used_memory_peak_human"
redis-cli INFO keyspace`,
      `(integer) 312
(integer) 87
used_memory_human:1.20G
used_memory_peak_human:2.84G
db0:keys=1842033,expires=1799210,avg_ttl=241833`,
      { hlOut: [1, 3, 4] },
    )}
${two(
  box('Two-minute capacity plan', '<b>312 bytes/session &times; 1,000,000 concurrent sessions = 312 MB</b> — fits comfortably in one small machine, not a six-node cluster.', 'xanh'),
  box('Read the rest of the output', `<b>87 bytes/field</b> in ${c('bighash')}; 1.84M keys with 1.80M expiring. Notice peak (<b>2.84G</b>) is more than 2&times; current (<b>1.20G</b>).`, 'lam'),
)}`,
  },

  {
    t: 'Size to peak, leave fork headroom, project honestly',
    body: `${sizingSvg()}
${two(
  box('Use peak, not average', `Target <b>60&ndash;70%</b> of machine RAM against ${c('used_memory_peak_human')} so background RDB/AOF ${c('fork()')} has headroom (Lesson 9.3).`, 'lam'),
  box('Let future data inform the decision', 'At <b>2&times; growth per year</b> from 4 GB, a 32 GB single host gives you <b>three years</b> — decide Cluster with real data later.', 'xanh'),
)}`,
  },

  {
    t: 'Pitfall: adopting Cluster for an unmeasured future',
    giua: true,
    body: `${vsd(
      `<ul style="font-size:19px;margin:0;gap:6px">
<li><b>One-way door</b> paid for an 8 GB dataset &ldquo;in case we grow&rdquo;</li>
<li>${c('CROSSSLOT')} forces <b>{hash_tags}</b> into key names everywhere</li>
<li>Lose ${c('MGET')} across unrelated keys; ${c('SELECT')} disappears</li>
<li>${c('SCAN')} maintenance becomes per-node; code cannot easily move back</li>
</ul>`,
      `<p style="font-size:19px;margin:0 0 8px"><b>Write cluster-compatible code</b> on one instance (almost free):</p>
<ul style="font-size:19px;margin:0;gap:6px">
<li>Use <b>one database</b> (${c('DB 0')}) only</li>
<li>Keep multi-key ops inside one natural entity</li>
<li>Avoid full-keyspace ${c('SCAN')} on hot paths &rarr; migration = deploy, not rewrite</li>
</ul>`,
      '✗ Adopting Cluster too early',
      '✓ Stay ready on one instance',
    )}
${box('Set a written trigger instead of guessing', `&ldquo;When ${c('used_memory_peak')} exceeds <b>60% of the largest instance</b> we are willing to buy, we start the Cluster project.&rdquo; Write it down, monitor it, review quarterly — anxiety becomes a number.`, 'lam')}`,
  },

  {
    t: 'Exercise: pick an architecture for four workloads',
    giua: true,
    body: `${bang(
      ['System', 'Measured workload &amp; constraints', 'Honest choice'],
      [
        ['A · Internal cache', '800 MB peak · 3k ops/s · 5 min downtime OK · rebuildable from DB', '<b>1 · One instance</b> (fits RAM, tiny load, rebuildable)'],
        ['B · Web sessions', '1M &times; 312 B (312 MB) · 18k ops/s · 2 devs, no Redis on-call', '<b>5 · Managed</b> (fits 1 host, &lt;20k ops/s, no ops team)'],
        ['C · Cache + queue', '6 GB peak · 25k ops/s · cache may evict, queue must not drop', '<b>Two separate instances</b> (beats 1 shared Cluster)'],
        ['D · Live ingest', '180 GB peak (already trimmed) · 95k sustained writes/s · auto HA', '<b>4 · Cluster</b> (&gt;1 host RAM &amp; &gt;60k writes/s)'],
      ],
      { crit: true, co: 18 },
    )}
${box('Notice the pattern', `Only <b>System D</b> earns Cluster — trimming still exceeds one host and writes pass one core. Check managed endpoints with ${c('INFO server')}, ${c('CONFIG GET appendonly')}, and ${c('COMMAND INFO fcall')}.`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Your service runs <b>20,000 ops/s</b> on Redis and feels slow. Why is Cluster almost certainly the wrong first fix?</li>
<li>Adding two replicas sped up reads, but writes stay saturated. Why — and what scales writes?</li>
<li>${c('used_memory_human')} is <b>1.20 GB</b> and ${c('used_memory_peak_human')} is <b>2.84 GB</b>. Pick 2&nbsp;GB or 4&nbsp;GB, and explain why.</li>
</ol>
${box('Answers', '1) One unpipelined host does ~120k ops/s (~1M pipelined), so 20k is ~17% load — check O(N) commands or indexes first. 2) All writes hit one primary; only <b>Cluster</b> scales writes. 3) <b>4 GB</b> — size to peak (2.84 GB) at 60&ndash;70% RAM for fork() headroom.', 'xanh')}`,
  },

  {
    t: 'Summary &amp; key terms',
    giua: true,
    body: `<ul style="font-size:21px">
<li><b>Measure first:</b> ~120k ops/s unpipelined, ~1M pipelined on one host — most apps have huge headroom</li>
<li><b>Decide in order:</b> RAM &rarr; throughput ceiling &rarr; manual failover OK &rarr; want to operate it at all</li>
<li><b>Replicas scale reads &amp; failover, never writes;</b> two separate instances beat one shared Cluster</li>
<li><b>Capacity plan at peak</b> (60&ndash;70% RAM for fork room) and <b>shrink before you shard</b> (TTLs, hashes, ${c('MAXLEN')})</li>
<li><b>Cluster is a one-way door</b> — write cluster-ready code on one host and set a written trigger</li>
</ul>
<div style="display:flex;gap:10px;flex-wrap:wrap;font-size:18px">${kw('redis-benchmark', '~120k / ~1M')} ${kw('instantaneous_ops_per_sec', 'live ops/s')} ${kw('Pipelining', 'batch &rarr; ~1M/s')} ${kw('used_memory_peak', 'size to peak')} ${kw('Capacity planning', 'bytes &times; count')} ${kw('Managed Redis', 'no ops, still design')}</div>
${box('Practice &amp; connected lesson', 'Grade your choices for four systems on <b>cuongthai.com/code-lab</b> (Redis track) &middot; Related: <b>Node.js 12.1</b> — where Redis time goes &amp; why pipelining is so fast.', 'lam')}`,
  },
]);
