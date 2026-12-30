/**
 * rds-05-4 — Redis · Chapter 5 — Hashes · Lesson 5.4 "HEXPIRE: field-level TTL, finally" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Redis 7.4/8 real redis-cli output).
 * Gồm 19 slide, 7 sơ đồ SVG tự vẽ, bảng lệnh (bang crit:true), thẻ icon (icards), sai/đúng (vsd), steps, bài tập & tự kiểm.
 */
import { lamDeck, runRedis, bang, two, box, steps, icards, iconSvg, kw, vsd, c } from './_rds-chung.mjs';

const zm = (h, z = 0.94) => `<div style="zoom:${z}">${h}</div>`;

export const deck = {
  key: 'rds-05-4',
  code: 'RDS 5.4',
  title: 'HEXPIRE: field-level TTL, finally',
  sub: 'Per-field expiry · return codes · listpackex · bucketed caches',
};

/* SVG 1 — Ẩn dụ đời thường: một hộp tủ lạnh, ba món với hạn dùng riêng. */
const svgFridge = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs><marker id="af1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="504" height="256" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="260" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Before 7.4: ONE expiry sticker on the box</text>
  <rect x="30" y="64" width="460" height="148" rx="12" fill="#fff" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 5"/>
  <rect x="135" y="48" width="250" height="30" rx="7" fill="#c0392b"/>
  <text x="260" y="69" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">BOX EXPIRES: 2 days</text>
  <rect x="46" y="92" width="134" height="106" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="113" y="136" text-anchor="middle" font-size="36">🥛</text>
  <text x="113" y="168" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Milk</text>
  <text x="113" y="190" text-anchor="middle" font-size="16" fill="#666">needs 2d</text>
  <rect x="193" y="92" width="134" height="106" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="260" y="136" text-anchor="middle" font-size="36">🥪</text>
  <text x="260" y="168" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Sandwich</text>
  <text x="260" y="190" text-anchor="middle" font-size="16" fill="#666">needs 5d</text>
  <rect x="340" y="92" width="134" height="106" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="407" y="136" text-anchor="middle" font-size="36">🍯</text>
  <text x="407" y="168" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Honey</text>
  <text x="407" y="190" text-anchor="middle" font-size="16" fill="#666">forever</text>
  <text x="260" y="246" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Milk spoils → the WHOLE box gets thrown out!</text>

  <line x1="518" y1="136" x2="562" y2="136" stroke="#b85a2b" stroke-width="4" marker-end="url(#af1)"/>

  <rect x="572" y="8" width="530" height="256" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Since 7.4: ONE box, separate item stickers</text>
  <rect x="594" y="56" width="486" height="156" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="610" y="72" width="144" height="126" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="682" y="114" text-anchor="middle" font-size="34">🥛</text>
  <text x="682" y="144" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Milk</text>
  <rect x="630" y="156" width="104" height="30" rx="6" fill="#c0392b"/>
  <text x="682" y="177" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">TTL: 2d</text>
  <rect x="766" y="72" width="144" height="126" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="838" y="114" text-anchor="middle" font-size="34">🥪</text>
  <text x="838" y="144" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Sandwich</text>
  <rect x="786" y="156" width="104" height="30" rx="6" fill="#e08a1e"/>
  <text x="838" y="177" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">TTL: 5d</text>
  <rect x="922" y="72" width="144" height="126" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="994" y="114" text-anchor="middle" font-size="34">🍯</text>
  <text x="994" y="144" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Honey</text>
  <rect x="942" y="156" width="104" height="30" rx="6" fill="#2f7d4f"/>
  <text x="994" y="177" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">no TTL</text>
  <text x="837" y="246" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Keep the box — only the expired item leaves!</text>
</svg>`;

/* SVG 2 — 15 năm TTL theo khoá và hai cách vòng tránh tốn kém. */
const svgBefore = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs><marker id="ab1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="8" width="484" height="274" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="248" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">The old rule: EXPIRE takes a key only</text>
  <rect x="26" y="58" width="444" height="148" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <rect x="26" y="58" width="444" height="36" rx="10" fill="#336791"/>
  <text x="248" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" font-family="Menlo,monospace">sess:abc  (EXPIRE 1800s on WHOLE key)</text>
  <rect x="42" y="106" width="198" height="38" rx="7" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="141" y="131" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">token: t_9f2a</text>
  <rect x="256" y="106" width="198" height="38" rx="7" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="355" y="131" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">csrf: c_11b8</text>
  <rect x="42" y="154" width="198" height="38" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <text x="141" y="179" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">user: 1042</text>
  <rect x="256" y="154" width="198" height="38" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="1.8"/>
  <text x="355" y="179" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">theme: dark</text>
  <text x="248" y="236" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">Whole hash dies at the exact same instant</text>
  <text x="248" y="264" text-anchor="middle" font-size="16" fill="#555">Touch one field → key TTL stays untouched</text>

  <line x1="496" y1="145" x2="534" y2="145" stroke="#b85a2b" stroke-width="4" marker-end="url(#ab1)"/>

  <rect x="542" y="8" width="562" height="128" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="564" y="38" font-size="19" font-weight="800" fill="#b85a2b">Workaround 1: split into one key per expiring thing</text>
  <rect x="564" y="52" width="252" height="38" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="690" y="77" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">sess:abc:token (30m)</text>
  <rect x="832" y="52" width="250" height="38" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="957" y="77" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">sess:abc:user (∞)</text>
  <text x="564" y="118" font-size="16" fill="#555">2× key overhead · 2 round trips · no atomic write across them</text>

  <rect x="542" y="154" width="562" height="128" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="564" y="184" font-size="19" font-weight="800" fill="#245077">Workaround 2: companion ZSET + cron sweeper</text>
  <rect x="564" y="198" width="184" height="38" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="656" y="223" text-anchor="middle" font-size="16" fill="#245077" font-weight="700">ZSET (score = ts)</text>
  <line x1="752" y1="217" x2="782" y2="217" stroke="#b85a2b" stroke-width="3" marker-end="url(#ab1)"/>
  <rect x="788" y="198" width="120" height="38" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="848" y="223" text-anchor="middle" font-size="16" fill="#b85a2b" font-weight="700">Cron job</text>
  <line x1="912" y1="217" x2="942" y2="217" stroke="#b85a2b" stroke-width="3" marker-end="url(#ab1)"/>
  <rect x="948" y="198" width="134" height="38" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="1015" y="223" text-anchor="middle" font-size="16" fill="#c0392b" font-family="Menlo,monospace" font-weight="700">HDEL field</text>
  <text x="564" y="264" font-size="16" fill="#555">2 structures + background job just to say “lives 1 hour”</text>
</svg>`;

/* SVG 3 — Mã hoá listpack → listpackex (7.4) → hashtable. */
const svgEncoding = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs><marker id="ae1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="18" width="292" height="142" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="152" y="50" text-anchor="middle" font-size="22" font-weight="800" fill="#245077" font-family="Menlo,monospace">listpack</text>
  <rect x="24" y="68" width="256" height="38" rx="7" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="152" y="93" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">k1 | v1 | k2 | v2</text>
  <text x="152" y="138" text-anchor="middle" font-size="16" fill="#555">Small hash · no field TTLs</text>

  <line x1="302" y1="88" x2="372" y2="88" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ae1)"/>
  <text x="337" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">HEXPIRE</text>

  <rect x="378" y="8" width="350" height="160" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="463" y="16" width="180" height="24" rx="5" fill="#2f7d4f"/>
  <text x="553" y="34" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">NEW IN REDIS 7.4</text>
  <text x="553" y="68" text-anchor="middle" font-size="23" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">listpackex</text>
  <rect x="394" y="80" width="318" height="38" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="553" y="105" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">k1|v1|ttl1|k2|v2|ttl2</text>
  <text x="553" y="148" text-anchor="middle" font-size="16" fill="#555">TTL stored beside each entry — stays cheap</text>

  <line x1="732" y1="88" x2="802" y2="88" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ae1)"/>
  <text x="767" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">grows</text>

  <rect x="808" y="18" width="296" height="142" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="956" y="50" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">hashtable</text>
  <rect x="826" y="68" width="260" height="38" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="956" y="93" text-anchor="middle" font-size="16" fill="#333">+ companion expiry table</text>
  <text x="956" y="138" text-anchor="middle" font-size="16" fill="#555">Above usual listpack thresholds</text>
</svg>`;

/* SVG 4 — Giải mã 5 mã trả về (-2, -1, 0, 1, 2). */
const svgCodes = () => {
  const rows = [
    ['-2', '#c0392b', '#fdf0ee', 'No such field', 'Field not in hash — a missing KEY gives the same -2 for each field'],
    ['-1', '#336791', '#eef4fa', 'Exists, no TTL', 'From HTTL / HPERSIST — field lives forever, NOT missing'],
    ['0',  '#b85a2b', '#fff7ef', 'Condition refused', 'NX / XX / GT / LT guard rejected change — not an error'],
    ['1',  '#2f7d4f', '#f1f9f4', 'TTL set / cleared', 'Expiry applied by HEXPIRE, or removed by HPERSIST'],
    ['2',  '#7d3c98', '#f6effa', 'Deleted immediately', 'Deadline was 0 or already past — gone on the spot'],
  ];
  let s = `<svg viewBox="0 0 1110 318" width="1110" height="318" font-family="Arial">`;
  rows.forEach(([code, col, bg, title, desc], i) => {
    const y = 4 + i * 63;
    s += `<rect x="6" y="${y}" width="1098" height="54" rx="10" fill="${bg}" stroke="${col}" stroke-width="2.2"/>`;
    s += `<rect x="14" y="${y + 7}" width="84" height="40" rx="8" fill="${col}"/>`;
    s += `<text x="56" y="${y + 35}" text-anchor="middle" font-size="24" font-weight="800" fill="#fff" font-family="Menlo,monospace">${code}</text>`;
    s += `<text x="118" y="${y + 34}" font-size="21" font-weight="800" fill="${col}">${title}</text>`;
    s += `<line x1="358" y1="${y + 10}" x2="358" y2="${y + 44}" stroke="${col}" stroke-width="1.5" opacity=".45"/>`;
    s += `<text x="378" y="${y + 34}" font-size="19" fill="#333">${desc}</text>`;
  });
  return s + '</svg>';
};

/* SVG 5 — Vòng đời khi trường cuối cùng hết hạn (tiny → hexpired → del). */
const svgLastField = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs><marker id="al1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>

  <rect x="6" y="14" width="244" height="250" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="6" y="14" width="244" height="40" rx="12" fill="#336791"/>
  <text x="128" y="41" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">1 · t = 0 ms</text>
  <rect x="24" y="72" width="208" height="72" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="128" y="99" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">tiny</text>
  <text x="128" y="128" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">only: "value"</text>
  <rect x="44" y="160" width="168" height="32" rx="7" fill="#e08a1e"/>
  <text x="128" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">HPEXPIRE 200 ms</text>
  <text x="128" y="236" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">EXISTS tiny → 1</text>

  <line x1="254" y1="139" x2="286" y2="139" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#al1)"/>

  <rect x="291" y="14" width="244" height="250" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="291" y="14" width="244" height="40" rx="12" fill="#e08a1e"/>
  <text x="413" y="41" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">2 · t = 200 ms</text>
  <text x="413" y="94" text-anchor="middle" font-size="19" font-weight="700" fill="#b85a2b">Field only expires</text>
  <rect x="309" y="114" width="208" height="58" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="413" y="139" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Event #1 fired:</text>
  <text x="413" y="162" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">hexpired tiny</text>
  <text x="413" y="218" text-anchor="middle" font-size="17" fill="#555">Hash now has</text>
  <text x="413" y="242" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">0 fields left</text>

  <line x1="539" y1="139" x2="571" y2="139" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#al1)"/>

  <rect x="576" y="14" width="244" height="250" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="576" y="14" width="244" height="40" rx="12" fill="#c0392b"/>
  <text x="698" y="41" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">3 · Empty hash rule</text>
  <text x="698" y="94" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Empty hash deleted</text>
  <rect x="594" y="114" width="208" height="58" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="698" y="139" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Event #2 fired:</text>
  <text x="698" y="162" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">del tiny</text>
  <text x="698" y="218" text-anchor="middle" font-size="17" fill="#555">Same rule as HDEL</text>
  <text x="698" y="242" text-anchor="middle" font-size="17" fill="#555">on the last field</text>

  <line x1="824" y1="139" x2="856" y2="139" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#al1)"/>

  <rect x="861" y="14" width="243" height="250" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="861" y="14" width="243" height="40" rx="12" fill="#2f7d4f"/>
  <text x="982" y="41" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">4 · t = 500 ms</text>
  <rect x="879" y="76" width="207" height="42" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="982" y="103" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">EXISTS tiny → 0</text>
  <rect x="879" y="132" width="207" height="42" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="982" y="159" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">TYPE tiny → none</text>
  <text x="982" y="218" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Self-deleting key</text>
  <text x="982" y="242" text-anchor="middle" font-size="16" fill="#555">no key EXPIRE needed</text>
</svg>`;

/* SVG 6 — 4 mô hình thực tế được HEXPIRE mở khoá. */
const svgPatterns = () => `<svg viewBox="0 0 1110 368" width="1110" height="368" font-family="Arial">
  <rect x="5" y="6" width="540" height="170" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="24" y="36" font-size="20" font-weight="800" fill="#245077">1 · Session where only the token expires</text>
  <rect x="24" y="50" width="502" height="78" rx="9" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="40" y="74" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">sess:abc</text>
  <rect x="40" y="84" width="222" height="34" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="151" y="106" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">user: 1042 (no TTL)</text>
  <rect x="276" y="84" width="234" height="34" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="393" y="106" text-anchor="middle" font-size="16" fill="#b85a2b" font-family="Menlo,monospace">token: t_9f2a (1800s)</text>
  <text x="24" y="158" font-size="16" fill="#555">One key, atomic writes — user stays when token expires</text>

  <rect x="565" y="6" width="540" height="170" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="584" y="36" font-size="20" font-weight="800" fill="#1f6b40">2 · Bucketed cache (Lesson 5.2 unlocked!)</text>
  <rect x="584" y="50" width="502" height="78" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="600" y="74" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">cache:42  (100 objects / key → 3.4× less RAM)</text>
  <rect x="600" y="84" width="246" height="34" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="1.5"/>
  <text x="723" y="106" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">item:4201 → 300s TTL</text>
  <rect x="860" y="84" width="210" height="34" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="965" y="106" text-anchor="middle" font-size="16" fill="#b85a2b" font-family="Menlo,monospace">item:4202 → own TTL</text>
  <text x="584" y="158" font-size="16" fill="#555">Keep the 3.4× RAM win, give every item its own TTL</text>

  <rect x="5" y="192" width="540" height="170" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="24" y="222" font-size="20" font-weight="800" fill="#b85a2b">3 · Self-cleaning rate-limit buckets</text>
  <rect x="24" y="236" width="502" height="78" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="40" y="260" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">rl:user:1042</text>
  <rect x="40" y="270" width="290" height="34" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="1.5"/>
  <text x="185" y="292" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">min:29281583 → count: 1</text>
  <rect x="344" y="270" width="166" height="34" rx="6" fill="#e08a1e"/>
  <text x="427" y="292" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">120s NX</text>
  <text x="24" y="344" font-size="16" fill="#555">HINCRBY + HEXPIRE … NX — old buckets clean themselves</text>

  <rect x="565" y="192" width="540" height="170" rx="12" fill="#f6effa" stroke="#7d3c98" stroke-width="2.5"/>
  <text x="584" y="222" font-size="20" font-weight="800" fill="#6c3483">4 · Feature flags with an expiry date</text>
  <rect x="584" y="236" width="502" height="78" rx="9" fill="#fff" stroke="#7d3c98" stroke-width="1.8"/>
  <text x="600" y="260" font-size="16" font-weight="700" fill="#6c3483" font-family="Menlo,monospace">flags</text>
  <rect x="600" y="270" width="234" height="34" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <text x="717" y="292" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">new-editor: 1</text>
  <rect x="848" y="270" width="222" height="34" rx="6" fill="#7d3c98"/>
  <text x="959" y="292" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">HEXPIREAT sunset</text>
  <text x="584" y="344" font-size="16" fill="#555">Flag switches itself off on the target Unix date</text>
</svg>`;

/* SVG 7 — Bẫy production: lệch phiên bản (7.4 laptop vs <7.4 prod) → fail open! */
const svgFailOpen = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <defs>
    <marker id="aoG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="aoR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>

  <rect x="6" y="18" width="176" height="206" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="94" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Your App</text>
  <text x="94" y="130" text-anchor="middle" font-size="17" fill="#555">tested locally</text>
  <text x="94" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">on Redis 7.4+</text>

  <line x1="186" y1="62" x2="600" y2="62" stroke="#2f7d4f" stroke-width="3" marker-end="url(#aoG)"/>
  <text x="394" y="50" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">1) HSET sess:abc token "t_9f2a"</text>
  <line x1="600" y1="92" x2="192" y2="92" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#aoG)"/>
  <text x="394" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">✓ (integer) 1 — token WRITTEN</text>

  <line x1="186" y1="156" x2="600" y2="156" stroke="#c0392b" stroke-width="3" marker-end="url(#aoR)"/>
  <text x="394" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">2) HEXPIRE sess:abc 1800 FIELDS 1 token</text>
  <line x1="600" y1="188" x2="192" y2="188" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#aoR)"/>
  <text x="394" y="212" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">✗ (error) ERR unknown command</text>

  <rect x="606" y="18" width="206" height="206" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="709" y="86" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Prod / Managed</text>
  <text x="709" y="122" text-anchor="middle" font-size="22" font-weight="800" fill="#333">Redis &lt; 7.4</text>
  <text x="709" y="156" text-anchor="middle" font-size="16" fill="#555">lags upstream</text>
  <text x="709" y="180" text-anchor="middle" font-size="16" fill="#555">by 1+ year</text>

  <line x1="816" y1="121" x2="848" y2="121" stroke="#c0392b" stroke-width="4" marker-end="url(#aoR)"/>

  <rect x="854" y="18" width="250" height="206" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="979" y="64" text-anchor="middle" font-size="23" font-weight="800" fill="#c0392b">FAIL OPEN!</text>
  <text x="979" y="104" text-anchor="middle" font-size="18" fill="#333">Write already succeeded,</text>
  <text x="979" y="132" text-anchor="middle" font-size="18" fill="#333">TTL was never applied →</text>
  <text x="979" y="168" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">Token lives FOREVER</text>
  <text x="979" y="198" text-anchor="middle" font-size="17" fill="#555">and nothing warns you</text>
</svg>`;

/* Icon nét mảnh 24×24 cho Slide 12. */
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>', '#336791');
const icoCopy  = iconSvg('<rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2"/><path d="M11 12h2"/>', '#2f7d4f');
const icoDb    = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>', '#e08a1e');
const icoTrash = iconSvg('<polyline points="3 6 5 6 21 6"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 5 — Hashes', bai: '5.4' }, [
  {
    cover: true,
    t: 'HEXPIRE:<br>field-level TTL, finally',
    sub: 'Per-field expiration in Redis 7.4 · return codes ·<br>listpackex · bucketed caches &amp; version safety',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>Why <b>15 years of key-only TTL</b> hurt hashes — and the costly workarounds it forced</li>
<li>The Redis 7.4 <b>HEXPIRE command family</b>, the mandatory ${c('FIELDS numfields')} clause, and ${c('NX XX GT LT')}</li>
<li>All <b>five return codes</b> (${c('-2')}, ${c('-1')}, ${c('0')}, ${c('1')}, ${c('2')}) — and why ${c('-1')} ≠ ${c('-2')}</li>
<li>When the <b>last field expires</b>, ${c('listpackex')}, ${c('hexpired')} events, replicas &amp; RDB</li>
<li>Four unlocked patterns (especially <b>bucketed caches</b>) — and the <b>version-skew fail-open trap</b></li>
</ul>
${box('Builds on earlier lessons', `Uses ${c('NX/XX/GT/LT')} and lazy/active expiry (<b>Lesson 2.2</b>), keyspace notifications (<b>Lesson 2.4</b>), and hash bucketing’s 3.4× RAM win (<b>Lesson 5.2</b>).`, 'lam')}`,
  },

  {
    t: 'Everyday example: one fridge box, per-item expiry',
    body: `
${svgFridge()}
<p style="font-size:22px;margin:0">Grouping related fields into <b>one hash</b> saves memory and keeps writes atomic — you just never wanted a 30-minute token to destroy a whole session.</p>
${two(
  box('Before Redis 7.4', 'A hash had only <b>one key-level TTL</b>: either every field died at the same instant, or nothing expired.', 'do2'),
  box('Since Redis 7.4', `${c('HEXPIRE')} attaches an independent deadline to each field while keeping one compact hash.`, 'xanh'),
)}`,
  },

  {
    t: 'Fifteen years of key-only TTL: what broke',
    body: `
${svgBefore()}
${box('The cost that was never obvious — Lesson 5.2 bucketing', 'Packing many objects into one hash gave a <b>3.4× memory win</b>, but forced every object in the bucket to expire together. That single constraint ruled bucketing out for caches — and it is exactly what <b>Redis 7.4</b> removed.', 'lam')}`,
  },

  {
    t: 'Setting & inspecting field TTLs (1/2)',
    body: `
${zm(runRedis(`redis-cli DEL sess:abc >/dev/null
redis-cli HSET sess:abc token "t_9f2a" user 1042 csrf "c_11b8" theme dark
redis-cli HEXPIRE sess:abc 1800 FIELDS 1 token
redis-cli HEXPIRE sess:abc 600  FIELDS 1 csrf
redis-cli HTTL    sess:abc FIELDS 3 token csrf theme
redis-cli HPERSIST sess:abc FIELDS 1 csrf
redis-cli HTTL    sess:abc FIELDS 1 csrf`, `(integer) 4
1) (integer) 1
1) (integer) 1
1) (integer) 1800
2) (integer) 600
3) (integer) -1
1) (integer) 1
1) (integer) -1`, { hl: [3, 5, 6], hlOut: [4, 5, 6, 8] }), 0.94)}
${two(
  box('Mandatory FIELDS clause', `Always write ${c('FIELDS numfields …')} — even for <b>one</b> field. Count must match field names or Redis errors.`, ''),
  box('One integer per field', `${c('HTTL')} returns an array in order: ${c('1800')}, ${c('600')}, and ${c('-1')} (exists, no TTL). ${c('HPERSIST')} removes a TTL.`, 'lam'),
)}`,
  },

  {
    t: 'Absolute deadlines & the new listpackex encoding (2/2)',
    body: `
${zm(runRedis(`redis-cli HEXPIREAT sess:abc 1755960000 FIELDS 1 token
redis-cli HEXPIRETIME sess:abc FIELDS 1 token
redis-cli OBJECT ENCODING sess:abc`, `1) (integer) 1
1) (integer) 1755960000
"listpackex"`, { hl: [3], hlOut: [3] }), 0.95)}
${svgEncoding()}
${box('Why listpackex matters', `Redis 7.4 added ${c('listpackex')} so small hashes with field TTLs stay memory-cheap instead of immediately promoting to a full ${c('hashtable')}.`, 'xanh')}`,
  },

  {
    t: 'The HEXPIRE command family & condition flags',
    body: `
${bang(
  ['Purpose', 'Seconds', 'Milliseconds', 'Reply per field'],
  [
    ['Relative TTL', `${c('HEXPIRE')} key sec [NX|XX|GT|LT] FIELDS n f…`, `${c('HPEXPIRE')} key ms …`, `${c('-2 / 0 / 1 / 2')}`],
    ['Absolute Unix time', `${c('HEXPIREAT')} key ts [NX|XX|GT|LT] FIELDS n f…`, `${c('HPEXPIREAT')} key ms …`, `${c('-2 / 0 / 1 / 2')}`],
    ['Remaining TTL', `${c('HTTL')} key FIELDS n f…`, `${c('HPTTL')} key FIELDS n f…`, `${c('ttl / -1 / -2')}`],
    ['Absolute deadline', `${c('HEXPIRETIME')} key FIELDS n f…`, `${c('HPEXPIRETIME')} key FIELDS n f…`, `${c('ts / -1 / -2')}`],
    ['Remove TTL', `${c('HPERSIST')} key FIELDS n f…`, '—', `${c('1 / -1 / -2')}`],
  ],
  { crit: true, co: 18 },
)}
${two(
  box('Conditions: NX · XX · GT · LT', `Same flags as ${c('EXPIRE')} (Lesson 2.2), but <b>one flag per call</b>: ${c('XX GT')} together is a syntax error. ${c('HEXPIRE k 60 GT FIELDS 1 f')} only ever makes a TTL longer — safe refresh.`, 'lam'),
  box('HGETEX & HGETDEL came later', `<b>Redis 8.0</b> added read-and-expire and read-and-delete in one command. Check server version — <b>7.4</b> has the family above, not these two.`, ''),
)}`,
  },

  {
    t: 'Read the return codes: live probe',
    body: `
${zm(runRedis(`redis-cli HEXPIRE sess:abc 60 FIELDS 1 nosuchfield     # field missing
redis-cli HEXPIRE nosuchkey 60 FIELDS 1 f              # key missing
redis-cli HEXPIRE sess:abc 0 FIELDS 1 theme            # 0 seconds
redis-cli HEXISTS sess:abc theme
redis-cli HEXPIRE sess:abc 60 NX FIELDS 1 token        # token already has a TTL
redis-cli HTTL sess:abc FIELDS 1 user                  # exists, no TTL`, `1) (integer) -2
1) (integer) -2
1) (integer) 2
(integer) 0
1) (integer) 0
1) (integer) -1`, { hl: [1, 2, 3, 5], hlOut: [1, 2, 3, 5, 6] }), 0.96)}
${two(
  box('-2 has two meanings', `Missing <b>field</b> → ${c('-2')}. Missing <b>key</b> → also ${c('-2')} per field, <b>no error</b>. Use ${c('EXISTS')} if you must tell them apart.`, 'do2'),
  box('0 seconds deletes on the spot', `${c('HEXPIRE sess:abc 0 FIELDS 1 theme')} returned ${c('2')} and deleted ${c('theme')} immediately (${c('HEXISTS')} → ${c('0')}).`, 'lam'),
)}`,
  },

  {
    t: 'All five return codes are the API',
    body: `
${svgCodes()}
${box('Read every code — never collapse negatives', `Distinguishing ${c('-1')} (lives forever) from ${c('-2')} (not there) is essential; treating both as falsy is the classic bug. And ignoring ${c('0')} makes code falsely assume a TTL was set.`, 'do2')}`,
  },

  {
    t: 'What happens when the last field expires',
    body: `
${zm(runRedis(`redis-cli DEL tiny >/dev/null
redis-cli HSET tiny only "value" >/dev/null
redis-cli HPEXPIRE tiny 200 FIELDS 1 only
redis-cli EXISTS tiny
sleep 0.5
redis-cli EXISTS tiny
redis-cli TYPE tiny
# keyspace notifications fire for field expiry AND key deletion
redis-cli CONFIG SET notify-keyspace-events KEAg >/dev/null
redis-cli --timeout 2 PSUBSCRIBE '__keyevent@0__:*' &`, `1) (integer) 1
(integer) 1
(integer) 0
none
pmessage __keyevent@0__:* __keyevent@0__:hexpired tiny
pmessage __keyevent@0__:* __keyevent@0__:del tiny`, { hl: [3, 9, 10], hlOut: [3, 4, 5, 6] }), 0.92)}
${box('Empty hash cannot exist → key disappears too', `Expiring the last field auto-deletes the key. Redis 7.4 fires <b>both</b> ${c('hexpired tiny')} and <span style="white-space:nowrap">${c('del tiny')}</span>.`, 'xanh')}`,
  },

  {
    t: 'Lifecycle when the last field goes',
    body: `
${svgLastField()}
${two(
  box('Self-deleting key for free', `A hash whose every field has a TTL is a <b>self-deleting key</b> — no ${c('EXPIRE')} on the key itself is required.`, 'xanh'),
  box('Per-field keyspace event (7.4)', `The new ${c('hexpired')} notification carries the <b>key name</b>, not the field. A listener learns that some field of ${c('tiny')} expired and must read the hash to see which (Lesson 2.4).`, 'lam'),
)}`,
  },

  {
    t: 'Under the hood: memory, replicas & persistence',
    body: `
${icards([
  [icoClock, 'Lazy + active expiry', `Same engine as keys (Lesson 2.2): expired fields may linger in RAM until read or swept, while ${c('HLEN')} already hides them.`],
  [icoCopy, 'Replicas wait for primary', `Replicas never expire fields themselves. They hide logically expired reads and wait for the primary’s explicit ${c('HDEL')} (Ch. 11).`],
  [icoDb, 'RDB & AOF keep TTLs', `Both persist field deadlines. RDB format was bumped in 7.4 — <b>older Redis cannot load a 7.4 RDB with field TTLs</b> (Ch. 9).`],
  [icoTrash, 'Key deletion wipes all', `${c('DEL')}, ${c('RENAME')} onto the key, or ${c('maxmemory')} eviction removes the hash and all field deadlines with it.`],
], 2, { fs: 19 })}
${box('Use HPERSIST, never HEXPIRE … -1', `A negative TTL does <b>not</b> mean “remove expiry” — ${c('HEXPIRE … -1')} is refused (${c('ERR invalid expire time')}), while ${c('0')} or a past ${c('HEXPIREAT')} <b>deletes the field</b> (code ${c('2')}). Call ${c('HPERSIST')} to make a field permanent again.`, 'do2')}`,
  },

  {
    t: 'Common mistakes: syntax & return-code traps',
    giua: true,
    body: vsd(
      `<ul style="font-size:20px;gap:10px;padding-left:24px;margin:0">
<li><b>Omitting FIELDS:</b><br>${c('HEXPIRE sess:abc 60 token')} → syntax error!</li>
<li><b>Negative TTL to persist:</b><br>${c('HEXPIRE sess:abc -1 FIELDS 1 csrf')} → <b>error</b>, the TTL stays; ${c('0')} would delete ${c('csrf')}!</li>
<li><b>Treating &lt; 0 as missing:</b><br>${c('if (ttl < 0)')} mixes up permanent (${c('-1')}) and absent (${c('-2')})!</li>
<li><b>Ignoring return code 0:</b><br>Assuming ${c('HEXPIRE … NX')} set a TTL when the guard refused it.</li>
</ul>`,
      `<ul style="font-size:20px;gap:10px;padding-left:24px;margin:0">
<li><b>Always include count:</b><br>${c('HEXPIRE sess:abc 60 FIELDS 1 token')}</li>
<li><b>Clear TTL explicitly:</b><br>${c('HPERSIST sess:abc FIELDS 1 csrf')} → returns ${c('1')}, field stays!</li>
<li><b>Branch on exact codes:</b><br>${c('-2')} = missing · ${c('-1')} = no TTL · ${c('>= 0')} = remaining time.</li>
<li><b>Check the reply array:</b><br>Handle ${c('1')} (set), ${c('0')} (refused), ${c('2')} (deleted), ${c('-2')} (missing).</li>
</ul>`,
    ),
  },

  {
    t: 'Four patterns HEXPIRE unlocks',
    body: `
${svgPatterns()}
${box('The biggest unlock', 'Lesson 5.2’s <b>bucketing trick</b> (3.4× memory win) finally works for caches: pack 100 objects into one hash while giving each object its own lifetime.', 'xanh')}`,
  },

  {
    t: 'All four patterns in real redis-cli',
    body: `
${zm(runRedis(`# 1 · A session where only the token expires
redis-cli HSET sess:abc user 1042 token t_9f2a >/dev/null
redis-cli HEXPIRE sess:abc 1800 FIELDS 1 token >/dev/null
# 2 · Bucketed cache — 100 objects per key, each with its OWN lifetime
redis-cli HSET cache:42 item:4201 '{"v":1}' >/dev/null
redis-cli HEXPIRE cache:42 300 FIELDS 1 item:4201 >/dev/null
# 3 · Rate-limit buckets that clean themselves, no cron
redis-cli HINCRBY rl:user:1042 "min:29281583" 1
redis-cli HEXPIRE rl:user:1042 120 NX FIELDS 1 "min:29281583"
# 4 · Feature flags with an automatic expiry date
redis-cli HSET flags new-editor 1 >/dev/null
redis-cli HEXPIREAT flags 1756512000 FIELDS 1 new-editor`, `(integer) 1
1) (integer) 1
1) (integer) 1
1) (integer) 1`, { hl: [3, 6, 9, 12] }), 0.93)}
${box('Why NX on rate-limit buckets?', `${c('HEXPIRE … 120 NX')} sets the deadline <b>only on the first hit</b> — later increments in the same minute do not keep pushing expiry forward.`, 'lam')}`,
  },

  {
    t: 'Production trap: version skew & failing open',
    body: `
${svgFailOpen()}
${two(
  box('Check EVERY environment', `${c('redis-cli INFO server | grep redis_version')}<br>Managed Redis offerings often lag upstream by a year or more. Gate ${c('HEXPIRE')} explicitly at startup — never fail open.`, 'xanh'),
  box('Downgrade & Cluster checklist', `• A <b>7.4 RDB</b> carrying field TTLs will not load on older Redis — plan rollbacks.<br>• On <b>Cluster</b>, verify your specific deployment supports it (“Redis supports it” ≠ “my Redis supports it”).`, 'do2'),
)}`,
  },

  {
    t: 'Exercise: expire one field at a time',
    giua: true,
    body: `
<p style="margin:0;font-size:23px">Design the commands and interpret the replies for a rate-limit hash and a session hash:</p>
${steps([
  `Increment ${c('min:29281583')} inside ${c('rl:user:1042')} and set a <b>120 s TTL only if it has none yet</b>.`,
  `${c('HTTL sess:abc FIELDS 3 token user missing')} returns ${c('1800')}, ${c('-1')}, ${c('-2')}. What does each value mean?`,
  `Make ${c('csrf')} in ${c('sess:abc')} <b>permanent again</b> — why is ${c('HEXPIRE … -1')} wrong, and which command works?`,
  `Before shipping to production, which command verifies that the server supports ${c('HEXPIRE')}?`,
])}
${box('Solution', `<div style="line-height:1.52">1) ${c('HINCRBY rl:user:1042 "min:29281583" 1')} then ${c('HEXPIRE rl:user:1042 120 NX FIELDS 1 "min:29281583"')} (check ${c('1')} vs ${c('0')}).<br>2) ${c('token')} has 1800 s left · ${c('user')} exists permanently (no TTL) · ${c('missing')} is not in the hash.<br>3) A negative TTL is <b>refused</b> with an error — run ${c('HPERSIST sess:abc FIELDS 1 csrf')} instead (returns ${c('1')}).<br>4) ${c('redis-cli INFO server | grep redis_version')} — must be <b>≥ 7.4</b> (≥ 8.0 for ${c('HGETEX')}/${c('HGETDEL')}).</div>`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why does ${c('HEXPIRE sess:abc 60 token')} fail — and what do you get for a missing <b>field</b> or a missing <b>key</b>?</li>
<li>What happens when a hash’s <b>last field</b> expires, and how can a listener react to a single field expiring?</li>
<li>Why can deploying ${c('HEXPIRE')} onto an older managed Redis cause a <b>security bug</b> instead of just an error?</li>
</ol>
${box('Answers', `1) Missing mandatory ${c('FIELDS numfields')} clause. Missing field and missing key both return ${c('-2')} inside the array. 2) Empty hashes cannot exist, so the key auto-deletes; Redis fires ${c('hexpired')} (carrying the key name) then ${c('del')}. 3) ${c('HSET')} succeeds before ${c('HEXPIRE')} fails with ${c('ERR unknown command')} — failing open leaves the token alive forever.`, 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `
<ul style="font-size:22px">
<li><b>Redis 7.4</b> made TTL a property of a field: ${c('HEXPIRE')} and siblings, always with ${c('FIELDS numfields')}</li>
<li><b>Return codes are the API</b>: ${c('-2')} missing field · ${c('-1')} no TTL · ${c('0')} guard refused · ${c('1')} set · ${c('2')} deleted now</li>
<li><b>Empty hash auto-deletes</b>: fires ${c('hexpired')} + ${c('del')}; ${c('listpackex')} keeps small hashes compact</li>
<li><b>Unlocks bucketed caches</b> (3.4× RAM win) — always verify ${c('redis_version >= 7.4')} on every environment</li>
<li>Next: <b>5.5 — Hashes in practice</b> · Connected: <b>Node.js 12.3</b> (picking the right structure)</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:2px">
${kw('HEXPIRE', 'field TTL (7.4)')}
${kw('FIELDS numfields', 'mandatory clause')}
${kw('HTTL', '-1 permanent · -2 missing')}
${kw('HPERSIST', 'remove field TTL')}
${kw('listpackex', 'compact encoding + TTL')}
${kw('hexpired', 'per-field event')}
</div>
${box('Practice', 'Graded exercises: expiring session tokens, bucketed caches, all five return codes &amp; version gating — <b>cuongthai.com/code-lab</b>', 'lam')}`,
  },
]);
