/**
 * rds-00-8 — Redis · Section 0 · Lesson 0.0 "Start here (1/2) — What Redis is, and why it is worth learning" (slide EN).
 * Nguồn: ngu-canh/bai-web.html (phần ml-en & ml-vi).
 */
import { lamDeck, bang, two, box, steps, icards, iconSvg, hub, flow, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-00-8',
  code: 'RDS 0.0',
  title: 'What Redis is, and why it is worth learning',
  sub: 'Start here (1/2): in-memory speed, data structures, and where Redis fits',
};

/* Slide 3: Ẩn dụ đời thường — bàn làm việc (RAM / Redis) vs phòng lưu trữ (Disk / PostgreSQL). */
const deskVsArchive = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <rect x="10" y="8" width="522" height="254" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="271" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Your Desk (RAM · Redis)</text>
  <rect x="85" y="132" width="372" height="16" rx="4" fill="#e08a1e"/>
  <rect x="104" y="148" width="14" height="40" rx="2" fill="#b85a2b"/>
  <rect x="424" y="148" width="14" height="40" rx="2" fill="#b85a2b"/>
  <rect x="116" y="78" width="92" height="50" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="162" y="109" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">session</text>
  <rect x="225" y="78" width="92" height="50" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="271" y="109" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">counter</text>
  <rect x="334" y="78" width="92" height="50" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="380" y="109" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">top 10</text>
  <text x="271" y="218" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Arm’s-reach access (microseconds)</text>
  <text x="271" y="244" text-anchor="middle" font-size="17" fill="#666">small, finite space · for active work</text>

  <circle cx="555" cy="135" r="20" fill="#e08a1e"/>
  <text x="555" y="144" text-anchor="middle" font-size="28" font-weight="800" fill="#fff">+</text>

  <rect x="578" y="8" width="522" height="254" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="839" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Archive Room (Disk · PostgreSQL)</text>
  <rect x="729" y="60" width="220" height="128" rx="8" fill="#fff" stroke="#336791" stroke-width="3"/>
  <rect x="743" y="72" width="192" height="31" rx="4" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="839" y="93" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">users &amp; accounts</text>
  <rect x="743" y="109" width="192" height="31" rx="4" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="839" y="130" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">orders &amp; payments</text>
  <rect x="743" y="146" width="192" height="31" rx="4" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="839" y="167" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">permanent history</text>
  <text x="839" y="218" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Huge, durable, structured records</text>
  <text x="839" y="244" text-anchor="middle" font-size="17" fill="#666">safe across restarts · slower to reach</text>
</svg>`;

/* Slide 4: Thước tỉ lệ RAM vs SSD (~1,000x). */
const ramVsSsd = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <rect x="10" y="10" width="1090" height="255" rx="14" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2.5"/>
  <text x="555" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#404040">The one number that explains Redis’s speed</text>

  <text x="38" y="108" font-size="21" font-weight="800" fill="#336791">Disk (SSD)</text>
  <rect x="210" y="80" width="850" height="40" rx="8" fill="#336791" opacity=".88"/>
  <text x="635" y="107" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">Ordinary databases eventually wait on the disk</text>

  <text x="38" y="176" font-size="21" font-weight="800" fill="#1f6b40">RAM (Redis)</text>
  <rect x="210" y="148" width="16" height="40" rx="4" fill="#2f7d4f"/>
  <rect x="244" y="144" width="640" height="48" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="564" y="175" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">~1,000× faster than an SSD — finishes in microseconds</text>

  <text x="555" y="238" text-anchor="middle" font-size="18" fill="#666">At true 1,000× scale, the green RAM bar above would be less than 1 pixel wide.</text>
</svg>`;

/* Slide 5: Thời gian thực tế trôi đi đâu — mạng vs Redis. */
const networkVsRedis = () => `<svg viewBox="0 0 1110 285" width="1110" height="285" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="20" y="18" width="210" height="86" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="125" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Your App</text>
  <text x="125" y="82" text-anchor="middle" font-size="17" fill="#555">sends command</text>

  <line x1="234" y1="46" x2="424" y2="46" stroke="#b85a2b" stroke-width="3" marker-end="url(#arO)"/>
  <text x="329" y="36" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">network request</text>
  <line x1="428" y1="80" x2="238" y2="80" stroke="#b85a2b" stroke-width="3" marker-end="url(#arO)"/>
  <text x="329" y="106" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">network reply</text>

  <rect x="434" y="18" width="246" height="86" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="557" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Redis (in RAM)</text>
  <text x="557" y="82" text-anchor="middle" font-size="17" fill="#555">runs in a few µs</text>

  <rect x="720" y="14" width="370" height="94" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="905" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Practical effect</text>
  <text x="905" y="74" text-anchor="middle" font-size="17" fill="#404040">The command finishes faster than</text>
  <text x="905" y="96" text-anchor="middle" font-size="17" fill="#404040">the network round trip carrying it.</text>

  <text x="20" y="156" font-size="19" font-weight="800" fill="#404040">Where a single request spends its time:</text>
  <rect x="20" y="172" width="510" height="52" rx="8" fill="#e08a1e" opacity=".85"/>
  <text x="275" y="204" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">Network trip to Redis</text>

  <rect x="535" y="172" width="40" height="52" rx="4" fill="#2f7d4f"/>
  <line x1="555" y1="226" x2="555" y2="248" stroke="#1f6b40" stroke-width="2.5"/>
  <text x="555" y="272" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Redis execution (a few microseconds)</text>

  <rect x="580" y="172" width="510" height="52" rx="8" fill="#e08a1e" opacity=".85"/>
  <text x="835" y="204" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">Network reply back to app</text>
</svg>`;

/* Slide 7: Read-Modify-Write vs Atomic command trong Redis. */
const atomicDiagram = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>

  <rect x="10" y="10" width="525" height="255" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="272" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Without atomic structures (3 steps)</text>

  <rect x="30" y="70" width="135" height="68" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="97" y="100" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">1. Read</text>
  <text x="97" y="124" text-anchor="middle" font-size="16" fill="#555">whole value</text>
  <line x1="167" y1="104" x2="201" y2="104" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR)"/>

  <rect x="205" y="70" width="135" height="68" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="272" y="100" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">2. Edit</text>
  <text x="272" y="124" text-anchor="middle" font-size="16" fill="#555">in app code</text>
  <line x1="342" y1="104" x2="376" y2="104" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR)"/>

  <rect x="380" y="70" width="135" height="68" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="447" y="100" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">3. Write</text>
  <text x="447" y="124" text-anchor="middle" font-size="16" fill="#555">back again</text>

  <rect x="30" y="166" width="485" height="76" rx="9" fill="#fde2e0"/>
  <text x="272" y="196" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Two users at once can overwrite each other</text>
  <text x="272" y="224" text-anchor="middle" font-size="17" fill="#666">→ needs locks, retries, or extra round trips</text>

  <rect x="575" y="10" width="525" height="255" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">With a Redis atomic command (1 step)</text>

  <rect x="600" y="70" width="170" height="68" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="685" y="100" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Your App</text>
  <text x="685" y="124" text-anchor="middle" font-size="16" fill="#555">sends 1 command</text>

  <line x1="774" y1="104" x2="844" y2="104" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <text x="809" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">atomic</text>

  <rect x="850" y="70" width="225" height="68" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="962" y="100" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Redis updates RAM</text>
  <text x="962" y="124" text-anchor="middle" font-size="16" fill="#555">directly on structure</text>

  <rect x="600" y="166" width="475" height="76" rx="9" fill="#dff3e6"/>
  <text x="837" y="196" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Happens completely or not at all — no locks</text>
  <text x="837" y="224" text-anchor="middle" font-size="17" fill="#555">→ leaderboard, queue, counter in 1–2 commands</text>
</svg>`;

/* Slide 10: Kiến trúc đồng hành — App + Redis (fast store) + PostgreSQL (source of truth). */
const companionArch = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <defs>
    <marker id="acG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="acB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
    <marker id="acO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>

  <rect x="15" y="98" width="160" height="104" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="95" y="142" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Users</text>
  <text x="95" y="172" text-anchor="middle" font-size="17" fill="#555">Web · Mobile</text>

  <line x1="178" y1="150" x2="246" y2="150" stroke="#b85a2b" stroke-width="3" marker-end="url(#acO)"/>
  <text x="212" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">API</text>

  <rect x="252" y="86" width="215" height="128" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="359" y="134" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Your App</text>
  <text x="359" y="164" text-anchor="middle" font-size="17" fill="#555">decides which data</text>
  <text x="359" y="188" text-anchor="middle" font-size="17" fill="#555">belongs where</text>

  <path d="M467,124 L608,68" stroke="#2f7d4f" stroke-width="3.5" fill="none" marker-end="url(#acG)"/>
  <text x="530" y="76" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">fast path</text>

  <path d="M467,176 L608,236" stroke="#336791" stroke-width="3.5" fill="none" marker-end="url(#acB)"/>
  <text x="530" y="236" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">durable</text>

  <rect x="616" y="8" width="478" height="114" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="640" y="44" font-size="22" font-weight="800" fill="#1f6b40">Redis — Fast in-memory store</text>
  <text x="640" y="74" font-size="18" fill="#404040">Holds what benefits from being fast:</text>
  <text x="640" y="100" font-size="17" fill="#555">caches · sessions · counters · queues · ranks</text>

  <line x1="805" y1="178" x2="805" y2="128" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#acO)"/>
  <text x="822" y="158" font-size="16" font-weight="700" fill="#b85a2b">refill cache on miss</text>

  <rect x="616" y="180" width="478" height="114" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="640" y="216" font-size="22" font-weight="800" fill="#245077">PostgreSQL — Source of truth</text>
  <text x="640" y="246" font-size="18" fill="#404040">Owns the authoritative data on disk:</text>
  <text x="640" y="272" font-size="17" fill="#555">users · orders · payments · joins · history</text>
</svg>`;

/* Slide 12: Cây quyết định — dữ liệu nào đặt ở đâu. */
const whereDataLives = () => `<svg viewBox="0 0 1110 300" width="1110" height="300" font-family="Arial">
  <defs>
    <marker id="arD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="10" y="102" width="235" height="94" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="127" y="140" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Where does</text>
  <text x="127" y="168" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">this data live?</text>

  <path d="M245,126 L318,48" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#arD)"/>
  <path d="M245,149 L318,149" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#arD)"/>
  <path d="M245,172 L318,252" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#arD)"/>

  <rect x="325" y="10" width="380" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="515" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">PostgreSQL (Truth)</text>
  <text x="515" y="68" text-anchor="middle" font-size="17" fill="#555">durable · joins · query planner</text>

  <rect x="325" y="112" width="380" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="515" y="144" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Redis as a Cache (+ PG)</text>
  <text x="515" y="170" text-anchor="middle" font-size="17" fill="#555">fast copy of expensive answers</text>

  <rect x="325" y="214" width="380" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="515" y="246" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Redis Data Structures</text>
  <text x="515" y="272" text-anchor="middle" font-size="17" fill="#555">atomic ops · microsecond state</text>

  <text x="728" y="40" font-size="19" font-weight="800" fill="#245077">users, orders, payments</text>
  <text x="728" y="66" font-size="17" fill="#555">authoritative — must never vanish</text>

  <text x="728" y="142" font-size="19" font-weight="800" fill="#b85a2b">hot pages, query results</text>
  <text x="728" y="168" font-size="17" fill="#555">can always be rebuilt from SQL</text>

  <text x="728" y="244" font-size="19" font-weight="800" fill="#1f6b40">sessions, rate limits, ranks</text>
  <text x="728" y="270" font-size="17" fill="#555">high-churn or awkward in SQL</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Section 0 — What Redis solves', bai: '0.0' }, [
  {
    cover: true,
    t: 'What Redis is —<br>and why it is worth learning',
    sub: 'Start here (1/2): in-memory speed,<br>data structures, and where Redis fits.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>Why keeping data in <b>RAM</b> makes Redis <b>~1,000× faster</b> than an SSD</li>
<li>Why the <b>network round trip</b> costs more than Redis itself</li>
<li>Why Redis is a <b>data structure server</b>, not “just a cache”</li>
<li>How Redis acts as a <b>companion</b> to PostgreSQL, not a replacement</li>
<li>How Redis compares to <b>Memcached</b> and fits real app features</li>
</ul>
${box('The core question', 'Nearly every production system runs both a durable database and Redis. The real skill is deciding <b>which data belongs where</b>.', 'lam')}`,
  },

  {
    t: 'Everyday example first: your desk vs the archive',
    body: `
${deskVsArchive()}
<p style="font-size:23px;margin:0">You keep active notes right on your <b>desk</b> so grabbing one is instant, while permanent contracts live in the <b>archive room</b> — huge and safe, but slower to walk to.</p>
${two(
  box('Desk = Redis (RAM)', 'Small, finite, instant access — ideal for what you touch right now.', 'xanh'),
  box('Archive = PostgreSQL (Disk)', 'Large, durable, structured — the authoritative <b>source of truth</b>.', 'lam'),
)}`,
  },

  {
    t: 'A database that lives in memory',
    body: `
${ramVsSsd()}
${two(
  box('Ordinary disk databases', 'Every traditional database eventually waits on disk I/O so your data survives crashes and power loss — reliable, but bound by storage latency.', 'lam'),
  box('Redis (in-memory store)', 'Holds all of its data in <b>RAM</b> — roughly a thousand times faster than an SSD. A typical command finishes in a few <b>microseconds</b>.', 'xanh'),
)}`,
  },

  {
    t: 'Where the time goes: Redis vs the network',
    body: `
${networkVsRedis()}
<p style="font-size:23px;margin:0">Because a Redis command typically finishes in a few microseconds, it completes <b>faster than the network round trip</b> used to carry the request and reply.</p>
${box('Takeaway', 'For most workloads, <b>the network is the cost</b> and Redis itself is effectively free — which is why minimizing extra round trips matters so much later.', '')}`,
  },

  {
    t: 'More than “just a cache”: a toolbox of data structures',
    body: `
${hub(['Redis', 'Server'], [
  { t: 'Strings', s: 'counters, cache, sessions', mau: '#336791' },
  { t: 'Lists', s: 'job queues, recent feeds', mau: '#e08a1e' },
  { t: 'Sets', s: 'unique tags, “who liked this”', mau: '#2f7d4f' },
  { t: 'Sorted Sets', s: 'leaderboards, trending lists', mau: '#b85a2b' },
  { t: 'Hashes', s: 'objects with named fields', mau: '#336791' },
  { t: 'Streams', s: 'append-only event logs', mau: '#2f7d4f' },
], { h: 385, bw: 290, bh: 74, fs: 20 })}
${box('Why “just a cache” undersells Redis', 'Instead of rows and columns, Redis gives you <b>real data structures</b> and commands that operate on them directly. Choosing the right structure is most of the skill (Chapters 3–5).', 'lam')}`,
  },

  {
    t: 'Atomic commands: why built-in structures win',
    body: `
${atomicDiagram()}
${two(
  box('Atomic command', 'An operation that either happens <b>completely or not at all</b>, with <b>no locks needed</b> in your application code.', 'xanh'),
  box('Why it changes how you build', 'Problems that need multi-step logic or locking in SQL collapse into <b>one or two Redis commands</b>.', 'lam'),
)}`,
  },

  {
    t: 'Real features backed by Redis',
    body: `
${icards([
  [iconSvg('<path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/>', '#e08a1e'), 'Leaderboard', 'Keep scores ranked live with a <b>Sorted Set</b> — no heavy re-sorting on every page load.'],
  [iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/>', '#c0392b'), 'Rate limiter', 'Count API calls per user per window and stop bursts in microseconds.'],
  [iconSvg('<rect x="3" y="4" width="18" height="4" rx="1"/><rect x="3" y="10" width="18" height="4" rx="1"/><rect x="3" y="16" width="18" height="4" rx="1"/>', '#336791'), 'Job queue', 'Push background tasks onto a <b>List</b> or <b>Stream</b> for workers to consume cleanly.'],
  [iconSvg('<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/>', '#2f7d4f'), '“Who liked this”', 'Track unique user IDs and check membership instantly with a <b>Set</b>.'],
  [iconSvg('<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>', '#b85a2b'), 'Views &amp; trending', 'Absorb high-frequency view counters and “trending” lists without hammering disk.'],
  [iconSvg('<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>', '#336791'), 'Sessions &amp; cache', 'Keep login sessions and expensive query answers ready in RAM.'],
], 3, { fs: 19 })}
${box('Pattern to notice', 'Every feature above is <b>1–2 commands in Redis</b> — and awkward or expensive when recomputed constantly on a disk-based database.', 'xanh')}`,
  },

  {
    t: 'Why SQL feels awkward for these problems',
    body: `
${bang(['Feature', 'In a disk-based SQL database', 'In Redis'], [
  ['Leaderboard / trending', `Repeated ${c('ORDER BY')} scans or heavy index churn on every score change`, '<b>Sorted Set</b> keeps rank ordered on every write'],
  ['Rate limiter', 'Constant tiny writes and window cleanups hammer disk I/O', '<b>Atomic counter</b> in RAM finishes in microseconds'],
  ['Job queue', `Polling tables + row locking (${c('FOR UPDATE')}) creates contention`, '<b>List / Stream</b> pushes and pops directly'],
  ['“Who liked this”', 'Join-table lookups and uniqueness checks on hot posts', '<b>Set</b> tests membership in a single command'],
  ['Hot read / session', 'Recomputes the exact same expensive answer over and over', '<b>Cache</b> returns the fast copy immediately'],
], { crit: true, co: 20 })}
${box('Where the real skill lives', 'Knowing commands is easy — choosing the <b>right data structure</b> for the shape of your problem is what Chapters 3 to 5 focus on.', 'lam')}`,
  },

  {
    t: 'A companion, not a replacement',
    body: `
${companionArch()}
${two(
  box('PostgreSQL holds the truth', 'Your durable <b>source of truth</b>: relational integrity, joins, query planner, and permanent storage on disk.', 'lam'),
  box('Redis holds what needs speed', 'Fast copies, active sessions, counters, queues, and live structures that benefit from RAM speed.', 'xanh'),
)}`,
  },

  {
    t: 'Three reasons Redis does not replace PostgreSQL',
    body: `
${icards([
  [iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>', '#c0392b'), 'RAM is expensive &amp; finite', 'Memory costs far more per gigabyte than disk. You cannot keep years of archive history in RAM.'],
  [iconSvg('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>', '#b85a2b'), 'No joins or query planner', 'Redis excels at direct key and structure operations — not ad-hoc multi-table joins or complex reports.'],
  [iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#336791'), 'Speed over durability', 'Redis’s default settings favour microsecond speed over strict disk durability on every single write.'],
], 3, { fs: 20 })}
${two(
  box('Keep in PostgreSQL', 'Authoritative business data you must never lose or query in many different ways.', 'lam'),
  box('Put in Redis', 'Fast copies of expensive queries, live rankings, queues, rate limits, and short-lived state.', 'xanh'),
)}
${box('In production', 'Almost every serious backend runs <b>both</b> — never “Redis or PostgreSQL”, always <b>“which data belongs where?”</b>', '')}`,
  },

  {
    t: 'Which data belongs where?',
    body: `
${whereDataLives()}
${box('One sentence to remember', 'Your real database <b>holds the truth</b>; Redis <b>holds what benefits from being fast</b>.', 'xanh')}`,
  },

  {
    t: 'Redis vs Memcached (and in-app caches)',
    body: `
${bang(['Criterion', 'In-app cache (e.g. Caffeine)', 'Memcached', 'Redis'], [
  ['Where it lives', 'Inside one app process', 'Separate RAM server', 'Separate RAM server'],
  ['Data types', 'Local language objects', '<b>Pure strings</b> only', '<b>Strings, lists, sets, sorted sets, hashes, streams…</b>'],
  ['Shared by many servers?', 'No (isolated per instance)', 'Yes', 'Yes'],
  ['Persistence &amp; extras', 'Lost on process restart', 'Pure volatile cache', '<b>Optional persistence</b>, atomic commands &amp; more'],
], { crit: true, co: 21 })}
${box('When Redis takes over', '<b>Memcached</b> is a pure string cache. <b>In-app caches</b> (like Caffeine behind Spring’s ' + c('@Cacheable') + ') stop being enough once multiple servers must share state — that is when Redis steps in.', 'xanh')}`,
  },

  {
    t: 'Two traps to avoid from day one',
    giua: true,
    body: `
${vsd(
  `<p style="font-size:20px;margin:0"><b>“Redis is just a key-value cache.”</b></p><p style="font-size:19px;margin:6px 0 0">You store giant serialized strings, fetch the whole blob into your app, edit one item, and write it all back — slow, race-prone, and wasting Redis’s real strengths.</p>`,
  `<p style="font-size:20px;margin:0"><b>“Redis is a data structure server.”</b></p><p style="font-size:19px;margin:6px 0 0">Pick the structure that matches the problem (Set, Sorted Set, List, Hash) and let Redis update it <b>atomically</b> in 1–2 commands.</p>`,
  '✗ Trap 1 — Underselling Redis',
  '✓ Right mental model',
)}
${vsd(
  `<p style="font-size:20px;margin:0"><b>“Redis is so fast, let’s drop PostgreSQL!”</b></p><p style="font-size:19px;margin:6px 0 0">You hit finite RAM ceilings, lose joins and ad-hoc queries, and risk losing authoritative records under default durability settings.</p>`,
  `<p style="font-size:20px;margin:0"><b>“Redis is a companion to PostgreSQL.”</b></p><p style="font-size:19px;margin:6px 0 0">Keep authoritative truth in PostgreSQL; use Redis for caches, sessions, counters, queues, and live rankings.</p>`,
  '✗ Trap 2 — Replacing your SQL DB',
  '✓ Right architecture',
)}
${box('Rule of thumb', 'Before writing a single key, ask: <b>(1) Which native Redis structure fits this shape?</b> and <b>(2) Does PostgreSQL still own the source of truth?</b>', 'lam')}`,
  },

  {
    t: 'Six key terms to lock in',
    giua: true,
    body: `
${bang(['Term', 'Meaning'], [
  ['In-memory store', 'A database that keeps its data in RAM, not on disk — the reason Redis answers in microseconds.'],
  ['Data structure server', 'Redis’s real nature: strings, lists, sets, sorted sets, hashes, and streams with commands that act on them.'],
  ['Atomic command', 'An operation that either happens completely or not at all, with no locks needed.'],
  ['Cache', 'A fast copy of an answer that is expensive to recompute.'],
  ['Source of truth', 'The durable database (here PostgreSQL) that owns the authoritative data.'],
  ['Redis vs Memcached', 'Memcached is a pure string cache; Redis adds data structures, persistence, and more.'],
], { crit: true, co: 21 })}`,
  },

  {
    t: 'Practice: spot Redis-shaped problems',
    body: `
${steps([
  'Name <b>three features</b> in an app you use that are almost certainly backed by Redis (e.g., view counter, “trending” list, rate limit, login session).',
  'For <b>one</b> of them, write one sentence on why a disk-based database is a poor fit (same answer recomputed constantly, or awkward in SQL).',
  'Write in your own words the difference between <b>“holds the truth”</b> and <b>“holds what benefits from being fast”</b>.',
])}
${box('Example answer (compare after writing yours)', '<b>1) Three features:</b> API rate limiter, “trending now” list, login session.<br><b>2) Why SQL is a poor fit (rate limiter):</b> Every single API call would require a disk write and time-window cleanup — noisy and slow on a relational table.<br><b>3) Truth vs fast store:</b> PostgreSQL owns permanent records you cannot lose; Redis holds high-speed state or copies that can expire or be rebuilt.', 'xanh')}
${box('', '<b>Done when:</b> you can name three Redis-shaped problems and explain, for one, why SQL is the wrong tool.', 'lam')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why does Redis answer in microseconds — and where does most request time go?</li>
<li>Why is “just a cache” incomplete? Name three native Redis data structures.</li>
<li>Give two reasons Redis pairs with PostgreSQL, and one difference from Memcached.</li>
</ol>
${box('Answers',
  '<div style="display:flex;flex-direction:column;gap:8px">' +
  '<div><b>1)</b> Data lives in <b>RAM</b> (~1,000× faster than an SSD), so the <b>network round trip</b> dominates request time.</div>' +
  '<div><b>2)</b> It is a <b>data structure server</b> with atomic ops — e.g. strings, lists, sets, sorted sets, hashes, and streams.</div>' +
  '<div><b>3)</b> RAM is finite/costly, no joins/planner, speed over durability by default; unlike Memcached (pure strings), Redis adds structures and persistence.</div>' +
  '</div>',
  'xanh')}`,
  },

  {
    t: 'Summary',
    body: `
${flow([
  { t: 'In-memory (RAM)', s: '~1,000× faster than SSD', mau: '#2f7d4f' },
  { t: 'Data structures', s: 'atomic 1–2 command ops', mau: '#e08a1e' },
  { t: 'Companion to SQL', s: 'fast store + source of truth', mau: '#336791' },
], { h: 112, fs: 21 })}
<ul style="font-size:23px">
<li>Redis lives in memory and answers in <b>microseconds</b> — often faster than the network carrying the request.</li>
<li>Its real value is <b>data structures</b>: problems that are awkward in SQL become one or two atomic commands.</li>
<li>It is a <b>companion</b> to PostgreSQL, not a replacement — always ask which data belongs where.</li>
<li><b>Memcached</b> is a pure string cache; Redis adds structures, persistence, and far more.</li>
</ul>
${box('Next &amp; connected lessons', 'Continue to <b>Start here (2/2)</b>. Want client-side perspective? See <b>Node.js 12.1</b> (where each millisecond goes) or <b>PRJ301 CS.5</b> (when Caffeine gives way to Redis).', 'lam')}`,
  },
]);
