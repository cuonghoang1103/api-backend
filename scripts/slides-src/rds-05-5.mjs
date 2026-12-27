/**
 * rds-05-5 — Redis · Chapter 5 · Lesson 5.5 "Hashes in practice: sessions, carts, counters, config"
 * Nguồn: ngu-canh/bai-web.html (Chapter 5 · Lesson 5.5). Output redis-cli = chạy thật từ bài web.
 */
import {
  lamDeck, redisCli, js, term, bang, two, cot, box, steps, icards, iconSvg, hub, flow, kw, vsd,
} from './_rds-chung.mjs';

export const deck = {
  key: 'rds-05-5',
  code: 'RDS 5.5',
  title: 'Hashes in practice: sessions, carts, counters, config',
  sub: 'Four backend patterns — and the one detail that keeps each safe in production',
};

/* Icon nét mảnh 1 màu nhấn cho icards. */
const icoKey = (m = '#336791') => iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>', m);
const icoCart = (m = '#e08a1e') => iconSvg('<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.2 11h11.3l2.5-8H6.5"/>', m);
const icoChart = (m = '#2f7d4f') => iconSvg('<path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/>', m);
const icoSliders = (m = '#b85a2b') => iconSvg('<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="#fff"/><circle cx="15" cy="12" r="2" fill="#fff"/><circle cx="11" cy="18" r="2" fill="#fff"/>', m);
const icoShield = (m = '#2f7d4f') => iconSvg('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', m);
const icoClock = (m = '#336791') => iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', m);
const icoPlug = (m = '#b85a2b') => iconSvg('<path d="M9 3v5M15 3v5M6 8h12v4a6 6 0 0 1-12 0V8zM12 18v3"/>', m);
const icoCode = (m = '#e08a1e') => iconSvg('<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13 5l-2 14"/>', m);
const icoAlert = (m = '#c0392b') => iconSvg('<path d="M12 3L2 20h20L12 3zM12 10v4M12 17h.01"/>', m);

/* Slide 3 — Ẩn dụ đời thường: quầy lễ tân khách sạn (sổ khách + thẻ phòng có hạn). */
const hotelDeskSvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs><marker id="hdA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="20" y="24" width="330" height="232" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="185" y="60" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Guest #1042 Ledger</text>
  <text x="185" y="86" text-anchor="middle" font-size="17" fill="#666">= reverse index (Set)</text>
  <rect x="46" y="102" width="278" height="32" rx="6" fill="#fff" stroke="#e3c9ae" stroke-width="1.5"/>
  <text x="185" y="124" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Card A  (Phone)</text>
  <rect x="46" y="142" width="278" height="32" rx="6" fill="#fff" stroke="#e3c9ae" stroke-width="1.5"/>
  <text x="185" y="164" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Card B  (Laptop)</text>
  <rect x="46" y="182" width="278" height="32" rx="6" fill="#fff" stroke="#e3c9ae" stroke-width="1.5"/>
  <text x="185" y="204" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Card C  (Tablet)</text>
  <text x="185" y="241" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">One click → cancel all 3</text>

  <text x="430" y="42" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">tracks</text>
  <line x1="352" y1="118" x2="506" y2="58" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#hdA)"/>
  <line x1="352" y1="158" x2="506" y2="142" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#hdA)"/>
  <line x1="352" y1="198" x2="506" y2="226" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#hdA)"/>

  <rect x="514" y="24" width="576" height="68" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="536" y="54" font-size="20" font-weight="800" fill="#245077">Keycard A · Phone</text>
  <text x="536" y="79" font-size="16" fill="#555">Hash fields: user, ip, ua, createdAt</text>
  <rect x="872" y="39" width="200" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="972" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">TTL 30m (slides)</text>

  <rect x="514" y="108" width="576" height="68" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="536" y="138" font-size="20" font-weight="800" fill="#245077">Keycard B · Laptop</text>
  <text x="536" y="163" font-size="16" fill="#555">Hash fields: user, ip, ua, createdAt</text>
  <rect x="872" y="123" width="200" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="972" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">TTL 30m (slides)</text>

  <rect x="514" y="192" width="576" height="68" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="536" y="222" font-size="20" font-weight="800" fill="#a52a1d">Keycard C · Lost tablet</text>
  <text x="536" y="247" font-size="16" fill="#a52a1d">Revoke guest → cancels A, B &amp; C at once</text>
  <rect x="872" y="207" width="200" height="38" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="972" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">DEL immediately</text>

  <text x="555" y="287" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Every keycard expires automatically — and the desk never has to check every room in the hotel.</text>
</svg>`;

/* Slide 6 — Sơ đồ chỉ mục ngược user:1042:sessions → các hash phiên. */
const revIndexSvg = () => `<svg viewBox="0 0 1110 228" width="1110" height="228" font-family="Arial">
  <defs><marker id="rvA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker></defs>
  <rect x="12" y="12" width="324" height="202" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="12" y="12" width="324" height="42" rx="10" fill="#e08a1e"/>
  <text x="174" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Menlo,monospace">SET user:1042:sessions</text>
  <text x="34" y="84" font-size="17" font-family="Menlo,monospace" fill="#333">• a1b2-9f01  (phone)</text>
  <text x="34" y="116" font-size="17" font-family="Menlo,monospace" fill="#333">• c3d4-7e22  (laptop)</text>
  <text x="34" y="148" font-size="17" font-family="Menlo,monospace" fill="#333">• e5f6-4c88  (tablet)</text>
  <rect x="32" y="168" width="284" height="32" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="174" y="190" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Give this Set a TTL too!</text>

  <text x="404" y="30" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">1. SMEMBERS</text>
  <line x1="338" y1="78" x2="466" y2="48" stroke="#336791" stroke-width="3" marker-end="url(#rvA)"/>
  <line x1="338" y1="112" x2="466" y2="112" stroke="#336791" stroke-width="3" marker-end="url(#rvA)"/>
  <line x1="338" y1="146" x2="466" y2="176" stroke="#336791" stroke-width="3" marker-end="url(#rvA)"/>
  <text x="404" y="210" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">2. DEL keys</text>

  <rect x="474" y="18" width="368" height="56" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="492" y="42" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#245077">HASH sess:a1b2-9f01</text>
  <text x="492" y="64" font-size="16" fill="#555">user: 1042 · ip · ua · TTL 30m</text>

  <rect x="474" y="84" width="368" height="56" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="492" y="108" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#245077">HASH sess:c3d4-7e22</text>
  <text x="492" y="130" font-size="16" fill="#555">user: 1042 · ip · ua · TTL 30m</text>

  <rect x="474" y="150" width="368" height="56" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="492" y="174" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#245077">HASH sess:e5f6-4c88</text>
  <text x="492" y="196" font-size="16" fill="#555">user: 1042 · ip · ua · TTL 30m</text>

  <rect x="866" y="34" width="232" height="158" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="982" y="70" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">revokeAll(1042)</text>
  <text x="982" y="104" text-anchor="middle" font-size="17" fill="#404040">Deletes all 3 hashes</text>
  <text x="982" y="128" text-anchor="middle" font-size="17" fill="#404040">plus the Set itself</text>
  <text x="982" y="168" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">No keyspace SCAN!</text>
</svg>`;

/* Slide 9 — Cuộc đua đọc-rồi-ghi giữa hai tab trình duyệt trên giỏ hàng. */
const cartRaceSvg = () => `<svg viewBox="0 0 1110 288" width="1110" height="288" font-family="Arial">
  <defs><marker id="rcA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <rect x="315" y="6" width="480" height="42" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="34" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#245077">Start: cart:1042 { sku:1002 = "1" }</text>

  <rect x="116" y="64" width="290" height="190" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 5"/>
  <text x="261" y="164" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">Read-then-write race</text>

  <text x="16" y="118" font-size="21" font-weight="800" fill="#336791">Tab A</text>
  <rect x="128" y="78" width="266" height="66" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="261" y="106" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#245077">HGET sku:1002 → "1"</text>
  <text x="261" y="131" text-anchor="middle" font-size="16" fill="#1f6b40">1 &gt; 0 → looks valid</text>

  <line x1="396" y1="111" x2="452" y2="111" stroke="#404040" stroke-width="3" marker-end="url(#rcA)"/>
  <rect x="460" y="78" width="286" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="603" y="106" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#245077">HINCRBY sku:1002 -1</text>
  <text x="603" y="131" text-anchor="middle" font-size="16" fill="#404040">quantity becomes 0</text>

  <text x="16" y="212" font-size="21" font-weight="800" fill="#e08a1e">Tab B</text>
  <rect x="128" y="174" width="266" height="66" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="261" y="202" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#b85a2b">HGET sku:1002 → "1"</text>
  <text x="261" y="227" text-anchor="middle" font-size="16" fill="#1f6b40">also sees 1 → valid</text>

  <line x1="396" y1="207" x2="778" y2="207" stroke="#404040" stroke-width="3" marker-end="url(#rcA)"/>
  <rect x="786" y="174" width="310" height="66" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="941" y="202" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#a52a1d">HINCRBY sku:1002 -1</text>
  <text x="941" y="227" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">returns -1 (negative cart!)</text>

  <text x="555" y="278" text-anchor="middle" font-size="17" fill="#666">t1: both tabs read 1    →    t2: Tab A decrements to 0    →    t3: Tab B decrements to -1</text>
</svg>`;

/* Slide 13 — Vòng nạp cấu hình nóng qua keyspace notifications + sàn hẹn giờ 30s. */
const configReloadSvg = () => `<svg viewBox="0 0 1110 148" width="1110" height="148" font-family="Arial">
  <defs><marker id="cfA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="10" width="234" height="76" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="125" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Admin change</text>
  <text x="125" y="67" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">HSET config:app …</text>

  <line x1="244" y1="48" x2="290" y2="48" stroke="#b85a2b" stroke-width="3" marker-end="url(#cfA)"/>

  <rect x="296" y="10" width="250" height="76" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="421" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Keyspace event</text>
  <text x="421" y="67" text-anchor="middle" font-size="16" fill="#555">__keyspace@0__:config:app</text>

  <line x1="548" y1="48" x2="594" y2="48" stroke="#b85a2b" stroke-width="3" marker-end="url(#cfA)"/>

  <rect x="600" y="10" width="222" height="76" rx="11" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="711" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">sub connection</text>
  <text x="711" y="67" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">redis.duplicate()</text>

  <line x1="824" y1="48" x2="870" y2="48" stroke="#b85a2b" stroke-width="3" marker-end="url(#cfA)"/>

  <rect x="876" y="10" width="226" height="76" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="989" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">App memory</text>
  <text x="989" y="67" text-anchor="middle" font-size="16" fill="#404040">loadConfig() refreshed</text>

  <rect x="296" y="102" width="806" height="38" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="699" y="127" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Safety floor: also reload on a 30-second timer (Pub/Sub is fire-and-forget)</text>
</svg>`;

/* Slide 16 — Bẫy chiều không có trần: từ listpack 10 trường sang hashtable 400.000 trường. */
const unboundedSvg = () => `<svg viewBox="0 0 1110 284" width="1110" height="284" font-family="Arial">
  <defs><marker id="ubA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="12" y="12" width="318" height="258" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="171" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">In testing (6 paths)</text>
  <rect x="38" y="68" width="266" height="80" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="171" y="101" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">listpack</text>
  <text x="171" y="131" text-anchor="middle" font-size="17" fill="#555">10 fields (&lt; 128)</text>
  <text x="171" y="190" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">HGETALL every 10s</text>
  <text x="171" y="220" text-anchor="middle" font-size="17" fill="#404040">compact · fast</text>
  <text x="171" y="250" text-anchor="middle" font-size="16" fill="#666">looks completely safe ✓</text>

  <rect x="362" y="24" width="344" height="84" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="534" y="56" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">+1 user-supplied dimension</text>
  <text x="534" y="88" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">path:  referrer:  query:  ua:</text>

  <line x1="342" y1="142" x2="726" y2="142" stroke="#c0392b" stroke-width="5" marker-end="url(#ubA)"/>
  <text x="534" y="182" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Crosses 128 fields in 1 hour</text>
  <text x="534" y="210" text-anchor="middle" font-size="17" fill="#555">grows with traffic, not features</text>

  <rect x="742" y="12" width="356" height="258" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="920" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">In production (1M reqs)</text>
  <rect x="768" y="68" width="304" height="80" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="920" y="101" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#c0392b">hashtable (Lesson 5.2)</text>
  <text x="920" y="131" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">400,000 fields!</text>
  <text x="920" y="190" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">HGETALL = O(400,000)</text>
  <text x="920" y="220" text-anchor="middle" font-size="17" fill="#404040">blocks Redis single thread</text>
  <text x="920" y="250" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">dashboard becomes an outage ✗</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 5 — Hashes', bai: '5.5' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Hashes in practice:<br>sessions, carts,<br>counters, config',
    sub: 'Four things almost every backend needs — and the one detail<br>that separates "works" from "works until it doesn’t".',
  },

  /* 2 · Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    body: `
${icards([
  [icoKey('#336791'), '1 · Revocable sessions', 'Store session data in a hash, slide TTL on read, and keep a reverse index so "log out everywhere" works.'],
  [icoCart('#e08a1e'), '2 · Race-free shopping cart', 'Use <code class="i">HINCRBY</code> for quantities — and see why clamping negative counts genuinely needs Lua.'],
  [icoChart('#2f7d4f'), '3 · Daily analytics counters', 'Pack a day’s fixed metrics into one compact <code class="i">listpack</code> hash with one TTL and one safe <code class="i">HGETALL</code>.'],
  [icoSliders('#b85a2b'), '4 · Hot-reloading config', 'Reload <code class="i">config:app</code> without a deploy using keyspace notifications, code defaults, and a 30s timer floor.'],
], 2, { fs: 20 })}
<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;font-size:18px">
  ${kw('sess:&lt;sid&gt;', 'sessions')}
  ${kw('cart:&lt;uid&gt;', 'carts')}
  ${kw('stats:YYYY-MM-DD', 'counters')}
  ${kw('config:app', 'hot config')}
</div>
${box('The unifying rule', 'All four patterns stay fast only because <b>something real bounds each hash</b>. Add one user-supplied dimension and a safe <code class="i">HGETALL</code> turns into an outage.', 'do2')}`,
  },

  /* 3 · Everyday example first */
  {
    t: 'Everyday example first: the hotel keycard desk',
    body: `
${hotelDeskSvg()}
${two(
  box('Why a Hash fits', 'Each keycard holds a small, fixed bundle of fields (guest, IP, device, timestamp) under one key with its own <b>sliding expiration</b>.', 'lam'),
  box('Why the safeguard matters', 'Without the front-desk ledger, cancelling one guest’s cards means knocking on <b>every door in the hotel</b> (<code class="i">SCAN</code>).', 'xanh'),
)}`,
  },

  /* 4 · Four patterns overview (hub SVG) */
  {
    t: 'Four hash patterns at a glance',
    body: `
${hub(['Redis', 'Hash'], [
  { t: '1 · Sessions', s: 'sess:&lt;sid&gt; + user:&lt;id&gt;:sessions', mau: '#336791' },
  { t: '2 · Shopping cart', s: 'cart:&lt;uid&gt; + atomic Lua clamp', mau: '#e08a1e' },
  { t: '3 · Daily counters', s: 'stats:YYYY-MM-DD (listpack)', mau: '#2f7d4f' },
  { t: '4 · Hot config', s: 'config:app + Pub/Sub + timer', mau: '#b85a2b' },
], { w: 1110, h: 386, bw: 320, bh: 82, fs: 20 })}
${box('Same structure, four critical details', 'Each pattern is easy to prototype in 10 minutes — and breaks in production if you miss its <b>one governing safeguard</b>.', 'lam')}`,
  },

  /* 5 · Pattern 1: Session store — create & read */
  {
    t: '1 · Session store: create & slide on read',
    body: `
${two(
  js(`const SESSION_TTL = 60 * 30; // 30 minutes
async function createSession(userId, meta) {
  const sid = crypto.randomUUID();
  const key = \`sess:\${sid}\`;
  await redis.multi()
    .hSet(key, {
      user: String(userId), ip: meta.ip,
      ua: meta.userAgent.slice(0, 120),
      createdAt: String(Date.now()), })
    .expire(key, SESSION_TTL)
    .sAdd(\`user:\${userId}:sessions\`, sid)
    .exec();
  return sid;
}`, { sm: true, hl: [10, 11] }),
  js(`async function readSession(sid) {
  const key = \`sess:\${sid}\`;
  // One round trip: read AND slide window
  const [fields] = await redis.multi()
    .hmGet(key, ['user', 'ip'])
    .expire(key, SESSION_TTL) // sliding
    .exec();
  if (!fields?.[0]) return null;
  return {
    userId: Number(fields[0]),
    ip: fields[1],
  };
}`, { sm: true, hl: [5, 6] }),
)}
${two(
  box('Sliding expiry = one extra command', 'Put <code class="i">EXPIRE</code> inside the same <code class="i">MULTI</code> as <code class="i">HMGET</code>. Without it, users are logged out mid-sentence 30 minutes after login.', 'xanh'),
  box('Why store the reverse index on create', '<code class="i">sAdd("user:" + id + ":sessions", sid)</code> records every active session ID so revocation takes one lookup, not a full scan.', 'lam'),
)}`,
  },

  /* 6 · Pattern 1: Reverse index & revokeAll */
  {
    t: '1 · Revoking every session with a reverse index',
    body: `
${revIndexSvg()}
${two(
  js(`async function revokeAll(userId) {
  const sids = await redis.sMembers(
    \`user:\${userId}:sessions\`
  );
  if (sids.length) {
    await redis.del(sids.map((s) => \`sess:\${s}\`));
  }
  await redis.del(\`user:\${userId}:sessions\`);
}`, { sm: true, hl: [2, 6, 8] }),
  box('Give the reverse index a TTL too', 'Sessions expire automatically; the <code class="i">Set</code> of their IDs does <b>not</b>. Either <code class="i">EXPIRE</code> the set to the longest possible session, or prune stale IDs on read — otherwise it grows forever (Lesson 4.2).', 'do2'),
  'r64',
)}`,
  },

  /* 7 · Pattern 1: 5 production details (JWT, TTL, Redis 7.4) */
  {
    t: '1 · Sessions: five production details',
    body: `
${bang(
  ['Detail', 'What goes wrong if skipped', 'Production fix'],
  [
    ['Sliding expiry', 'Session dies 30m after login while user is typing', 'Run <code class="i">EXPIRE</code> in the same <code class="i">MULTI</code> as <code class="i">HMGET</code>'],
    ['Reverse index', 'Must <code class="i">SCAN</code> entire keyspace to log a user out', 'Maintain <code class="i">user:&lt;id&gt;:sessions</code> Set'],
    ['Index TTL', 'Expired session IDs accumulate in the Set forever', '<code class="i">EXPIRE</code> the Set or clean stale IDs on read'],
    ['Why not JWT?', 'Stateless JWT cannot be revoked before expiry', 'A revocation list adds server state — just use the Hash'],
    ['Redis 7.4 token', 'Forcing token refresh kills the whole session', '<code class="i">HEXPIRE sess:abc 900 FIELDS 1 token</code> (Lesson 5.4)'],
  ],
  { crit: true, co: 20 },
)}
${two(
  box('Why not stateless JWT?', 'A signed JWT cannot be revoked before expiry. Adding a revocation list puts state back on the server — so keep the Hash and store session data too.', 'do2'),
  box('Two lifetimes in one key (Redis 7.4+)', '<code class="i">HEXPIRE sess:abc 900 FIELDS 1 token</code> expires only the short-lived token field while keeping the session record alive.', 'lam'),
)}`,
  },

  /* 8 · Pattern 2: Shopping cart with HINCRBY (real run) */
  {
    t: '2 · Shopping cart: HINCRBY goes negative!',
    body: `
${two(
  redisCli(`redis-cli DEL cart:1042 >/dev/null
redis-cli HINCRBY cart:1042 sku:1001 2
redis-cli HINCRBY cart:1042 sku:1002 1
redis-cli HINCRBY cart:1042 sku:1001 -1   # decrement
redis-cli HINCRBY cart:1042 sku:1002 -5   # goes negative!
redis-cli HGETALL cart:1042
redis-cli EXPIRE cart:1042 604800         # die in a week`, { sm: true, hl: [5] }),
  term(`(integer) 2
(integer) 1
(integer) 1
(integer) -4
1) "sku:1001"
2) "1"
3) "sku:1002"
4) "-4"
(integer) 1`, { sm: true, hl: [4, 8] }),
  'r64',
)}
${box('Redis has NO constraints', 'There is no <code class="i">CHECK (qty &gt; 0)</code> and no trigger. Pressing "remove one" five times on a cart holding 1 item leaves <b class="do">-4</b> — and checkout will cheerfully price a negative total.', 'do2')}
<p style="font-size:21px;margin:0">Setting <code class="i">EXPIRE cart:1042 604800</code> (7 days) ensures abandoned carts clean themselves up automatically.</p>`,
  },

  /* 9 · Pattern 2: Why two tabs corrupt a cart */
  {
    t: '2 · Why two tabs break read-then-validate',
    body: `
${cartRaceSvg()}
${two(
  box('Why MULTI does not fix it either', 'A two-command <code class="i">MULTI</code> cannot inspect the result of <code class="i">HINCRBY</code> and conditionally call <code class="i">HDEL</code> — <b>you cannot branch inside MULTI</b>.', 'do2'),
  box('First genuine need for Lua (Ch. 7)', 'Clamp <i>after</i> incrementing, atomically on the server: 5 lines of Lua run <code class="i">HINCRBY</code>, check <code class="i">&lt;= 0</code>, and <code class="i">HDEL</code> in one indivisible step.', 'xanh'),
)}`,
  },

  /* 10 · Pattern 2: Wrong vs Right */
  {
    t: '2 · Cart quantities: wrong vs right',
    body: `
${vsd(
  `<ul style="font-size:20px;margin:0">
<li><b>Pre-check in app:</b> <code class="i">HGET</code> then <code class="i">HINCRBY -1</code> → two tabs race to <b class="do">-1</b></li>
<li><b>Queue in MULTI:</b> cannot branch on the returned integer to call <code class="i">HDEL</code></li>
<li><b>No TTL:</b> abandoned guest carts stay in RAM forever</li>
</ul>`,
  `<ul style="font-size:20px;margin:0">
<li><b>Clamp after in Lua:</b> increment, check <code class="i">&lt;= 0</code>, and <code class="i">HDEL</code> in one atomic step</li>
<li><b>No negative rows:</b> item disappears cleanly at zero</li>
<li><b>7-day TTL:</b> <code class="i">EXPIRE cart:1042 604800</code></li>
</ul>`,
  '✗ Broken under concurrency',
  '✓ Safe across tabs',
)}
${steps([
  '<b>Increment atomically:</b> server runs <code class="i">HINCRBY cart:&lt;uid&gt; &lt;sku&gt; &lt;delta&gt;</code> inside a Lua script.',
  '<b>Clamp in the same step:</b> if the returned count is <code class="i">&lt;= 0</code>, immediately call <code class="i">HDEL</code> so checkout never sees negatives.',
  '<b>Bound lifetime:</b> set a 7-day TTL (<code class="i">604800</code>s) so abandoned carts expire without a cron job.',
])}`,
  },

  /* 11 · Pattern 3: Daily analytics counters (real run) */
  {
    t: '3 · Analytics counters: one hash per day',
    body: `
${two(
  cot(
    redisCli(`# One key per day; one field per dimension.
redis-cli HINCRBY stats:2026-08-23 pageviews 1
redis-cli HINCRBY stats:2026-08-23 signups 1
redis-cli HINCRBY stats:2026-08-23 "country:VN" 1
redis-cli HINCRBY stats:2026-08-23 "path:/courses" 1
redis-cli HINCRBYFLOAT stats:2026-08-23 revenue 149.50
redis-cli EXPIRE stats:2026-08-23 7776000  # 90 days
redis-cli HGETALL stats:2026-08-23
redis-cli OBJECT ENCODING stats:2026-08-23`, { sm: true, hl: [6, 7, 9] }),
    box('Why OBJECT ENCODING matters', 'With a small, fixed list of dimensions, Redis keeps the whole day inside a single compact <code class="i">listpack</code>.', 'xanh'),
  ),
  term(`(integer) 1
…
"149.5"
(integer) 1
1) "pageviews"
2) "1"
3) "signups"
4) "1"
5) "country:VN"
6) "1"
7) "path:/courses"
8) "1"
9) "revenue"
10) "149.5"
"listpack"`, { sm: true, hl: [3, 15] }),
  'r64',
)}
<p style="font-size:20px;margin:0">Set the 90-day retention with <code class="i">EXPIRE … NX</code> at creation time so later writes never reset the expiry window.</p>`,
  },

  /* 12 · Pattern 3: Redis as write buffer + comparison table */
  {
    t: '3 · Redis is the write buffer, not the warehouse',
    body: `
${flow([
  { t: 'App traffic', s: '1,000 HINCRBY / s', mau: '#e08a1e' },
  { t: 'Daily hash', s: 'stats:2026-08-23', mau: '#336791' },
  { t: 'Nightly job', s: '1 HGETALL → 1 row', mau: '#2f7d4f' },
  { t: 'Warehouse', s: 'Postgres history', mau: '#b85a2b' },
], { w: 1110, h: 128, fs: 21 })}
${bang(
  ['Criterion', '40 separate String keys', '1 Hash per day (stats:YYYY-MM-DD)'],
  [
    ['Memory & overhead', '40 top-level keys + 40 key headers', '<b>1 key, 1 compact <code class="i">listpack</code></b>'],
    ['Retention policy', '40 <code class="i">EXPIRE</code> calls to manage', '<b>1 <code class="i">EXPIRE … NX</code> (90 days)</b> — no cleanup cron'],
    ['Dashboard query', '40 reads or large <code class="i">MGET</code> list', '<b>The one safe <code class="i">HGETALL</code></b> (fixed dimension list)'],
    ['System role', 'Hot counters scattered in keyspace', '<b>Hot write buffer</b> ahead of Postgres / warehouse'],
  ],
  { crit: true, co: 19 },
)}
${box('Retention & role in one pattern', 'Set <code class="i">EXPIRE … NX</code> once at creation time (90 days) — <b>no cleanup job, no partition drop, no cron</b>. Redis absorbs hot real-time writes; Postgres / your warehouse holds long-term history.', 'xanh')}`,
  },

  /* 13 · Pattern 4: Hot config reload without a deploy */
  {
    t: '4 · Configuration that reloads without a deploy',
    body: `
${js(`let config = {};
async function loadConfig() {
  const raw = await redis.hGetAll('config:app'); // bounded: ~20 fields
  config = {
    maxUploadMb: Number(raw.maxUploadMb ?? 25),
    signupsOpen: raw.signupsOpen === '1',        // NEVER trust "true"
    bannerText: raw.bannerText ?? '',
  };
}
await loadConfig();
// CONFIG SET notify-keyspace-events KHh  (K=keyspace, H=hash, h=hset)
const sub = redis.duplicate();
await sub.connect();
await sub.pSubscribe('__keyspace@0__:config:app', () => loadConfig());`, { sm: true, hl: [5, 6, 12, 14] })}
${configReloadSvg()}`,
  },

  /* 14 · Pattern 4: Five production rules for hot config */
  {
    t: '4 · Hot config: five rules that prevent outages',
    body: `
${icards([
  [icoCode('#336791'), 'Coerce once, in one place', 'Check <code class="i">raw.signupsOpen === "1"</code>. In JavaScript, the string <code class="i">"false"</code> is truthy! (Lesson 5.1)'],
  [icoShield('#2f7d4f'), 'Defaults belong in code', '<code class="i">?? 25</code> lets the app boot against an empty Redis. Never require Redis to be pre-seeded to start.'],
  [icoClock('#e08a1e'), 'Pair Pub/Sub with a 30s timer', 'Keyspace notifications are fire-and-forget (at-most-once). Reconnecting apps miss events — reload every 30s as a floor.'],
  [icoPlug('#b85a2b'), 'Dedicated subscriber client', 'A connection in subscribe mode cannot run <code class="i">GET</code>/<code class="i">HGETALL</code>. Always call <code class="i">redis.duplicate()</code> (Lesson 1.5).'],
], 2, { fs: 19 })}
${box('Security rule: NEVER store secrets in Redis config', 'Anything with a connection can read <code class="i">config:app</code>; it also lands in <b>RDB snapshots</b> and appears in <code class="i">MONITOR</code>. Keep API keys and passwords in environment variables — Redis config is for <b>behaviour, not credentials</b> (Chapter 10).', 'do2')}`,
  },

  /* 15 · Security & reliability traps (Wrong vs Right) */
  {
    t: 'Production & security traps: what breaks after launch',
    body: `
${vsd(
  `<ul style="font-size:20px;margin:0">
<li><code class="i">Boolean(raw.signupsOpen)</code> → <code class="i">"false"</code> stays <b>ON</b></li>
<li>Require pre-seeded Redis → app crashes on empty boot</li>
<li>Subscribe on the main client → every <code class="i">GET</code> throws</li>
<li>Rely on Pub/Sub alone → reconnect drops flag update</li>
<li>Put API keys in <code class="i">config:app</code> → leaked via RDB / <code class="i">MONITOR</code></li>
<li>Stateless JWT only → cannot revoke a stolen account</li>
</ul>`,
  `<ul style="font-size:20px;margin:0">
<li>Explicit coerce: <code class="i">raw.signupsOpen === '1'</code></li>
<li>Defaults in code (<code class="i">?? 25</code>) → boots on empty Redis</li>
<li>Separate subscriber: <code class="i">const sub = redis.duplicate()</code></li>
<li>Pub/Sub push <b>+ 30-second timer</b> reload floor</li>
<li>Secrets in env vars; Redis holds <b>behaviour flags only</b></li>
<li>Hash <code class="i">sess:&lt;sid&gt;</code> + <code class="i">user:&lt;id&gt;:sessions</code> Set with TTL</li>
</ul>`,
  '✗ Works in dev, breaks in prod',
  '✓ Production-hardened',
)}
${box('Why staging rarely catches these', 'In local testing Redis is never empty, connections rarely flap, nobody runs <code class="i">MONITOR</code>, and test users don’t click across two browser tabs at once.', 'lam')}`,
  },

  /* 16 · The cross-cutting pitfall: unbounded dimension */
  {
    t: 'Pitfall: the unbounded dimension',
    body: `
${unboundedSvg()}
${two(
  box('Ask before adding any field', '<i>“What is this dimension’s cardinality at 1 million requests?”</i> If values come from users (<code class="i">path:</code>, <code class="i">referrer:</code>, <code class="i">query:</code>, <code class="i">userAgent:</code>), it is <b>unbounded</b>.', 'do2'),
  box('The right structure for unbounded top-N', 'Use a <b>Sorted Set</b> and trim it with <code class="i">ZREMRANGEBYRANK</code> to keep only the <b>top 100</b> (Lesson 4.4) — never add another hash field.', 'xanh'),
)}`,
  },

  /* 17 · Comparing all 4 patterns & what bounds them */
  {
    t: 'What keeps each pattern safe?',
    body: `
${bang(
  ['Pattern', 'Key shape', 'What bounds it', 'The one fatal mistake'],
  [
    ['Session store', '<code class="i">sess:&lt;sid&gt;</code> + Set', '30m sliding TTL + Set TTL', 'No reverse index (must <code class="i">SCAN</code>) or leaking Set'],
    ['Shopping cart', '<code class="i">cart:&lt;uid&gt;</code>', '7-day TTL + items per cart', 'No Lua clamp → negative qty under two-tab race'],
    ['Daily stats', '<code class="i">stats:YYYY-MM-DD</code>', 'Fixed dimensions + 90d TTL', 'Adding user URL / referrer → 400k hashtable fields'],
    ['Hot config', '<code class="i">config:app</code>', '~20 hand-written fields', 'Truthy <code class="i">"false"</code>, no 30s timer, or storing secrets'],
  ],
  { crit: true, co: 19 },
)}
${icards([
  [icoClock('#336791'), '1 · Time bound (TTL)', 'Every expiring key cleans itself up: 30m sessions, reverse-index sets, 7d carts, 90d daily stats.'],
  [icoSliders('#2f7d4f'), '2 · Feature bound', 'Field names come from your code (~20 config keys, fixed daily metrics) — never from user input.'],
  [icoShield('#e08a1e'), '3 · Cardinality cap', 'When values come from users, move to a Sorted Set trimmed to top 100 via <code class="i">ZREMRANGEBYRANK</code>.'],
], 3, { fs: 18 })}
${box('Golden rule of Redis Hashes', '<code class="i">HGETALL</code> is safe <b>only when your feature list bounds the field count</b> — never when user traffic does.', 'xanh')}`,
  },

  /* 18 · Exercise: spot and fix 3 bugs */
  {
    t: 'Exercise: spot and fix three production bugs',
    body: `
<p style="font-size:21px;margin:0">A backend ships these three Redis Hash handlers. Find the bug in each and write the fix:</p>
${steps([
  '<b>Sessions:</b> reads <code class="i">HGETALL sess:&lt;sid&gt;</code> without <code class="i">EXPIRE</code>, and has no <code class="i">user:&lt;id&gt;:sessions</code> set.',
  '<b>Cart:</b> checks <code class="i">if (await redis.hGet(k, sku) &gt; 0) await redis.hIncrBy(k, sku, -1)</code>.',
  '<b>Daily stats:</b> increments <code class="i">referrer:&lt;req.headers.referer&gt;</code> in <code class="i">stats:2026-08-23</code> and dashboard calls <code class="i">HGETALL</code> every 10s.',
])}
<p class="nho" style="margin:0">Hint: check sliding expiry &amp; revocation, two-tab races, and hash field cardinality at 1M requests.</p>
${box('Solution', `<ol style="margin:4px 0 0;padding-left:24px;gap:5px">
<li>Use <code class="i">MULTI</code> (<code class="i">HMGET</code> + <code class="i">EXPIRE</code>) for sliding expiry, and maintain <code class="i">user:&lt;id&gt;:sessions</code> (with a TTL) so revocation works without <code class="i">SCAN</code>.</li>
<li>Two tabs race past the <code class="i">HGET</code> check into <code class="i">-1</code> — move increment + clamp + <code class="i">HDEL</code> into one atomic server-side <b>Lua</b> script.</li>
<li>Unbounded user referrers explode into a huge hashtable — move them to a <b>Sorted Set</b> capped to top 100 via <code class="i">ZREMRANGEBYRANK</code>.</li>
</ol>`, 'xanh')}`,
  },

  /* 19 · Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why does a session store need <code class="i">user:&lt;id&gt;:sessions</code> — and why must that Set also have a TTL?</li>
<li>Why can neither app-side validation nor a <code class="i">MULTI</code> block prevent a cart quantity from going negative?</li>
<li>Why is <code class="i">HGETALL</code> safe on <code class="i">stats:2026-08-23</code> or <code class="i">config:app</code>, yet dangerous once you log raw URL paths?</li>
</ol>
${box('Answers', '1) The reverse index lets you revoke all devices without <code class="i">SCAN</code>ning the keyspace; without a TTL, stale session IDs grow forever. 2) Pre-validation has a two-tab read-then-write race, and <code class="i">MULTI</code> cannot branch on a return value — you need atomic Lua. 3) Fixed dimensions stay a tiny <code class="i">listpack</code>; arbitrary user URLs grow to 400k hashtable fields and block Redis.', 'xanh')}`,
  },

  /* 20 · Summary */
  {
    t: 'Summary: three things to remember',
    body: `
${icards([
  [icoKey('#336791'), 'Session = hash + reverse index', 'Slide the hash TTL inside the read <code class="i">MULTI</code>; keep <code class="i">user:N:sessions</code> (with TTL) so "log out everywhere" works.'],
  [icoCart('#e08a1e'), 'Cart = HINCRBY + Lua clamp', '<code class="i">HINCRBY</code> has no constraints. Clamping <code class="i">&lt;= 0</code> atomically is the first problem that genuinely needs Lua.'],
  [icoAlert('#c0392b'), 'Safety = bounded fields', 'Expiring keys, fixed daily dimensions, ~20 config fields. Put unbounded user values in a capped Sorted Set.'],
], 3, { fs: 18 })}
<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">
  ${kw('Sliding expiry', 're-EXPIRE on read')}
  ${kw('Reverse index', 'user:N:sessions Set')}
  ${kw('HINCRBY', 'no negative guard')}
  ${kw('One hash / day', 'safe HGETALL')}
  ${kw('Unbounded dim', 'breaks listpack')}
  ${kw('Keyspace pub/sub', '+ 30s timer')}
</div>
${two(
  box('Practice on Code Lab', 'Build all four patterns with graded checks — <b>cuongthai.com/code-lab/redis</b>', 'lam'),
  box('Up next & connected', 'Next: <b>Chapter 6 &amp; Chapter 7 (Lua scripts)</b> · Related: <b>PRJ301 CS.4</b> (Sessions vs JWT) · <b>Node.js 12.3</b> (95× RAM)', 'xanh'),
)}`,
  },
]);
