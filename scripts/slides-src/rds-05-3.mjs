/**
 * rds-05-3 — Redis · Chapter 5 · Lesson 5.3 "Modelling an object: hash, JSON or separate keys" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 5 · Lesson 5.3). Mọi lệnh và output đều lấy nguyên từ bài web.
 */
import { lamDeck, runRedis, bang, two, box, steps, icards, iconSvg, hub, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-05-3',
  code: 'RDS 5.3',
  title: 'Modelling an object: hash, JSON or separate keys',
  sub: 'JSON string · Hash · Separate keys · RedisJSON · Key naming',
};

/* SVG 1 — Ẩn dụ đời thường: phong bì dán kín, kẹp hồ sơ nhiều thẻ, hay năm hộp riêng. */
const filingSvg = () => `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">
  <!-- A: Sealed envelope -->
  <g>
    <text x="180" y="28" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">A · Sealed envelope</text>
    <rect x="82" y="54" width="196" height="118" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
    <path d="M84,58 L180,122 L276,58" fill="none" stroke="#e08a1e" stroke-width="3"/>
    <circle cx="180" cy="122" r="14" fill="#c0392b"/>
    <text x="180" y="206" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">JSON string</text>
    <text x="180" y="236" text-anchor="middle" font-size="17" fill="#555">Smallest — grab all at once</text>
    <text x="180" y="262" text-anchor="middle" font-size="17" fill="#555">Edit 1 line → rewrite &amp; reseal</text>
  </g>
  <!-- B: Tabbed folder -->
  <g>
    <text x="555" y="28" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">B · Tabbed folder</text>
    <rect x="462" y="44" width="52" height="22" rx="5" fill="#336791"/>
    <rect x="520" y="44" width="52" height="22" rx="5" fill="#e08a1e"/>
    <rect x="578" y="38" width="60" height="28" rx="5" fill="#2f7d4f"/>
    <rect x="457" y="62" width="196" height="110" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
    <line x1="485" y1="96" x2="625" y2="96" stroke="#2f7d4f" stroke-width="3" opacity=".5"/>
    <line x1="485" y1="118" x2="598" y2="118" stroke="#2f7d4f" stroke-width="3" opacity=".5"/>
    <line x1="485" y1="140" x2="612" y2="140" stroke="#2f7d4f" stroke-width="3" opacity=".5"/>
    <text x="555" y="206" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Hash (default)</text>
    <text x="555" y="236" text-anchor="middle" font-size="17" fill="#555">Slightly thicker on the shelf</text>
    <text x="555" y="262" text-anchor="middle" font-size="17" fill="#555">Update 1 tab without touching others</text>
  </g>
  <!-- C: Five separate boxes -->
  <g>
    <text x="930" y="28" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">C · Five separate boxes</text>
    <rect x="814" y="54" width="66" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <circle cx="872" cy="62" r="7" fill="#e08a1e"/>
    <rect x="897" y="54" width="66" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <circle cx="955" cy="62" r="7" fill="#e08a1e"/>
    <rect x="980" y="54" width="66" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <circle cx="1038" cy="62" r="7" fill="#e08a1e"/>
    <rect x="855" y="120" width="66" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <circle cx="913" cy="128" r="7" fill="#e08a1e"/>
    <rect x="939" y="120" width="66" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <circle cx="997" cy="128" r="7" fill="#e08a1e"/>
    <text x="930" y="206" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Separate keys</text>
    <text x="930" y="236" text-anchor="middle" font-size="17" fill="#555">5× boxes &amp; 5 trips to fetch</text>
    <text x="930" y="262" text-anchor="middle" font-size="17" fill="#555">Only worth it for per-box timers</text>
  </g>
</svg>`;

/* SVG 2 — Biểu đồ thanh tỉ lệ đo byte thật (Redis 7.4, đủ 6 trường): 176 B, 160 B, 400 B. */
const memBars = () => `<svg viewBox="0 0 1110 262" width="1110" height="262" font-family="Arial">
  <!-- u:json -->
  <text x="0" y="46" font-size="21" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">u:json</text>
  <text x="0" y="70" font-size="16" fill="#666">raw · 1 key</text>
  <rect x="210" y="24" width="246" height="46" rx="7" fill="#e08a1e"/>
  <text x="333" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">176 bytes</text>
  <text x="474" y="54" font-size="18" fill="#404040">field names, quotes and braces stored as text</text>
  <!-- u:hash -->
  <text x="0" y="130" font-size="21" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">u:hash</text>
  <text x="0" y="154" font-size="16" fill="#666">listpack · 1 key</text>
  <rect x="210" y="108" width="224" height="46" rx="7" fill="#2f7d4f"/>
  <text x="322" y="138" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">160 bytes</text>
  <text x="452" y="138" font-size="18" font-weight="700" fill="#1f6b40">smallest here, plus atomic field writes + HMGET</text>
  <!-- u:split:* -->
  <text x="0" y="214" font-size="21" font-weight="800" fill="#245077" font-family="Menlo,monospace">u:split:*</text>
  <text x="0" y="238" font-size="16" fill="#666">6 keys</text>
  <g font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#fff" text-anchor="middle">
    <rect x="210" y="192" width="90" height="46" rx="6" fill="#336791"/><text x="255" y="221">id</text>
    <rect x="304" y="192" width="90" height="46" rx="6" fill="#336791"/><text x="349" y="221">name</text>
    <rect x="398" y="192" width="90" height="46" rx="6" fill="#336791"/><text x="443" y="221">email</text>
    <rect x="492" y="192" width="90" height="46" rx="6" fill="#336791"/><text x="537" y="221">plan</text>
    <rect x="586" y="192" width="90" height="46" rx="6" fill="#336791"/><text x="631" y="221">bio</text>
    <rect x="680" y="192" width="90" height="46" rx="6" fill="#336791"/><text x="725" y="221">logins</text>
  </g>
  <text x="784" y="213" font-size="19" font-weight="800" fill="#c0392b">400 bytes in total</text>
  <text x="784" y="236" font-size="16" fill="#666">6 key overheads, not 1</text>
</svg>`;

/* SVG 3 — Cây quyết định 3 câu hỏi. */
const decisionTree = () => `<svg viewBox="0 0 1110 360" width="1110" height="360" font-family="Arial">
  <defs><marker id="dtA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Writes (Q2) -->
  <rect x="10" y="4" width="455" height="66" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="237" y="32" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Writes (Q2) · Any partial writes?</text>
  <text x="237" y="56" text-anchor="middle" font-size="16" fill="#555">update bio, last_seen, or HINCRBY logins</text>
  <line x1="467" y1="37" x2="606" y2="37" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <text x="536" y="27" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">YES</text>
  <rect x="615" y="4" width="485" height="66" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="857" y="32" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Hash — always</text>
  <text x="857" y="56" text-anchor="middle" font-size="16" fill="#555">atomic per-field writes, zero lost updates</text>
  <!-- NO arrow 1 -> 2 -->
  <line x1="237" y1="72" x2="237" y2="102" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <text x="255" y="93" font-size="17" font-weight="700" fill="#666">NO</text>
  <!-- Lifetimes (Q3) -->
  <rect x="10" y="108" width="455" height="66" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="237" y="136" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Lifetimes (Q3) · Different TTLs?</text>
  <text x="237" y="160" text-anchor="middle" font-size="16" fill="#555">30-min session token vs permanent profile</text>
  <line x1="467" y1="141" x2="606" y2="141" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <text x="536" y="131" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">YES</text>
  <rect x="615" y="108" width="485" height="66" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="857" y="136" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Separate keys · or HEXPIRE (7.4+)</text>
  <text x="857" y="160" text-anchor="middle" font-size="16" fill="#555">independent expiration per field (Lesson 5.4)</text>
  <!-- NO arrow 2 -> 3 -->
  <line x1="237" y1="176" x2="237" y2="206" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <text x="255" y="197" font-size="17" font-weight="700" fill="#666">NO</text>
  <!-- Reads (Q1) -->
  <rect x="10" y="212" width="455" height="66" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="237" y="240" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Reads (Q1) · Always read whole?</text>
  <text x="237" y="264" text-anchor="middle" font-size="16" fill="#555">whole user at once vs a few fields</text>
  <line x1="467" y1="245" x2="606" y2="245" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <text x="536" y="235" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">YES</text>
  <rect x="615" y="212" width="485" height="66" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="857" y="240" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">JSON string</text>
  <text x="857" y="264" text-anchor="middle" font-size="16" fill="#555">1 GET, 1 allocation, natural nesting</text>
  <!-- NO arrow 3 -> Hash HMGET -->
  <line x1="237" y1="280" x2="237" y2="308" stroke="#b85a2b" stroke-width="3" marker-end="url(#dtA)"/>
  <text x="255" y="300" font-size="17" font-weight="700" fill="#666">NO (few fields)</text>
  <rect x="10" y="314" width="455" height="42" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="237" y="341" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Hash — HMGET (only needed fields)</text>
</svg>`;

/* SVG 4 — Cuộc đua đọc-sửa-ghi trên JSON vs ghi nguyên tử trên Hash. */
const raceSvg = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="rcG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: JSON lost update -->
  <rect x="10" y="6" width="530" height="298" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="275" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ JSON string — lost update</text>
  <text x="145" y="68" text-anchor="middle" font-size="17" font-weight="700" fill="#555">Request (edits bio)</text>
  <text x="405" y="68" text-anchor="middle" font-size="17" font-weight="700" fill="#555">Bg job (last_seen)</text>
  <g font-family="Menlo,monospace" font-size="16" text-anchor="middle">
    <rect x="28" y="80" width="234" height="38" rx="7" fill="#fff" stroke="#d48c84" stroke-width="2"/>
    <text x="145" y="105" fill="#333">1. GET u:json</text>
    <rect x="288" y="80" width="234" height="38" rx="7" fill="#fff" stroke="#d48c84" stroke-width="2"/>
    <text x="405" y="105" fill="#333">2. GET u:json</text>
    <rect x="28" y="130" width="234" height="38" rx="7" fill="#fff" stroke="#d48c84" stroke-width="2"/>
    <text x="145" y="155" fill="#333">3. change bio</text>
    <rect x="288" y="130" width="234" height="38" rx="7" fill="#fff" stroke="#d48c84" stroke-width="2"/>
    <text x="405" y="155" fill="#333">4. change last_seen</text>
    <rect x="28" y="180" width="234" height="38" rx="7" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
    <text x="145" y="205" fill="#333">5. SET (new bio)</text>
    <rect x="288" y="180" width="234" height="38" rx="7" fill="#f8d7da" stroke="#c0392b" stroke-width="2.5"/>
    <text x="405" y="205" fill="#a52a1d" font-weight="700">6. SET (old bio!)</text>
  </g>
  <text x="275" y="254" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">bio change silently overwritten!</text>
  <text x="275" y="282" text-anchor="middle" font-size="16" fill="#666">Concurrency is not a scale problem — two tabs is enough.</text>
  <!-- Right: Hash atomic writes -->
  <rect x="570" y="6" width="530" height="298" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="835" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ Hash — atomic per-field writes</text>
  <text x="705" y="68" text-anchor="middle" font-size="17" font-weight="700" fill="#555">Request (edits bio)</text>
  <text x="965" y="68" text-anchor="middle" font-size="17" font-weight="700" fill="#555">Bg job (last_seen)</text>
  <g font-family="Menlo,monospace" font-size="16" text-anchor="middle">
    <rect x="586" y="84" width="238" height="44" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="705" y="112" fill="#1f6b40" font-weight="700">HSET u:hash bio …</text>
    <rect x="846" y="84" width="238" height="44" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="965" y="112" fill="#1f6b40" font-weight="700">HSET … last_seen …</text>
  </g>
  <line x1="705" y1="130" x2="775" y2="168" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rcG)"/>
  <line x1="965" y1="130" x2="895" y2="168" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rcG)"/>
  <rect x="615" y="172" width="440" height="48" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <text x="835" y="203" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">u:hash → { bio: NEW, last_seen: NEW }</text>
  <text x="835" y="254" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Both updates survive — non-event</text>
  <text x="835" y="282" text-anchor="middle" font-size="16" fill="#555">No read-modify-write cycle; each field writes atomically.</text>
</svg>`;

/* SVG 5 — Làm phẳng: dấu chấm vs trường JSON vs khoá Set riêng cho mảng. */
const flattenSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <!-- Option 1 -->
  <rect x="4" y="6" width="350" height="266" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="179" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Option 1 · Dotted fields</text>
  <rect x="22" y="52" width="314" height="128" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="36" y="80" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">u:1042 (Hash)</text>
  <g font-family="Menlo,monospace" font-size="16">
    <text x="36" y="108" fill="#333">name</text><text x="162" y="108" fill="#333">→ "Cuong"</text>
    <text x="36" y="136" font-weight="700" fill="#1f6b40">address.city</text><text x="162" y="136" font-weight="700" fill="#1f6b40">→ "Hanoi"</text>
    <text x="36" y="164" fill="#333">address.zip</text><text x="162" y="164" fill="#333">→ "100000"</text>
  </g>
  <text x="24" y="212" font-size="17" fill="#1f6b40" font-weight="700">✓ Atomic HSET on 1 field</text>
  <text x="24" y="240" font-size="17" fill="#555">✓ HSCAN MATCH "address.*"</text>
  <!-- Option 2 -->
  <rect x="380" y="6" width="350" height="266" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Option 2 · JSON in a field</text>
  <rect x="398" y="52" width="314" height="128" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="412" y="80" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">u:1042 (Hash)</text>
  <g font-family="Menlo,monospace" font-size="16">
    <text x="412" y="108" fill="#333">name</text><text x="488" y="108" fill="#333">→ "Cuong"</text>
    <text x="412" y="136" font-weight="700" fill="#b85a2b">address</text><text x="488" y="136" font-weight="700" fill="#b85a2b">→ '{"city":"Hanoi",</text>
    <text x="526" y="162" font-weight="700" fill="#b85a2b">"zip":"100000"}'</text>
  </g>
  <text x="400" y="212" font-size="17" fill="#1f6b40" font-weight="700">✓ Keeps real sub-object</text>
  <text x="400" y="240" font-size="17" fill="#c0392b" font-weight="700">✗ Race returns inside address</text>
  <!-- Arrays -->
  <rect x="756" y="6" width="350" height="266" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="931" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Arrays → Separate key</text>
  <rect x="774" y="52" width="314" height="128" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <text x="788" y="80" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">user:1042:roles (Set)</text>
  <rect x="792" y="98" width="120" height="36" rx="18" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="852" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">"admin"</text>
  <rect x="930" y="98" width="128" height="36" rx="18" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="994" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">"editor"</text>
  <text x="788" y="164" font-size="16" fill="#c0392b" font-weight="700">✗ Never tags.0, tags.1</text>
  <text x="776" y="212" font-size="17" fill="#245077" font-weight="700">✓ Separate Set or List key</text>
  <text x="776" y="240" font-size="17" fill="#555">referenced by the same ID</text>
</svg>`;

/* SVG 6 — Giải phẫu tên khoá type:id:aspect. */
const keyAnatomy = () => `<svg viewBox="0 0 1110 112" width="1110" height="112" font-family="Arial">
  <rect x="40" y="10" width="210" height="50" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="145" y="43" text-anchor="middle" font-size="25" font-weight="800" fill="#245077" font-family="Menlo,monospace">user</text>
  <text x="145" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">type (singular)</text>
  <text x="278" y="45" text-anchor="middle" font-size="34" font-weight="800" fill="#b85a2b">:</text>
  <rect x="306" y="10" width="210" height="50" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="411" y="43" text-anchor="middle" font-size="25" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">1042</text>
  <text x="411" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">id (fixed position)</text>
  <text x="544" y="45" text-anchor="middle" font-size="34" font-weight="800" fill="#b85a2b">:</text>
  <rect x="572" y="10" width="210" height="50" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="677" y="43" text-anchor="middle" font-size="25" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">prefs</text>
  <text x="677" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">aspect / sub-key</text>
  <rect x="820" y="12" width="250" height="46" rx="10" fill="#f3f0ea" stroke="#bfbfbf" stroke-width="2"/>
  <text x="945" y="42" text-anchor="middle" font-size="17" font-weight="700" fill="#404040" font-family="Menlo,monospace">SCAN "user:1042*"</text>
  <text x="945" y="92" text-anchor="middle" font-size="17" fill="#666">pattern works cleanly</text>
</svg>`;

/* SVG 7 — Sự cố 2 giờ sáng: tên khoá hỗn loạn vs có quy ước. */
const chaosVsOrder = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <!-- Chaos -->
  <rect x="10" y="6" width="530" height="266" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="275" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">✗ Invented per-feature (6 months in)</text>
  <g font-family="Menlo,monospace" font-size="18" font-weight="700" text-anchor="middle">
    <rect x="34" y="64" width="224" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
    <text x="146" y="93" fill="#a52a1d">user:1042</text>
    <rect x="282" y="64" width="234" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
    <text x="399" y="93" fill="#a52a1d">users/1043</text>
    <rect x="34" y="122" width="224" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
    <text x="146" y="151" fill="#a52a1d">u_1044</text>
    <rect x="282" y="122" width="234" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
    <text x="399" y="151" fill="#a52a1d">USER:1045:v2</text>
  </g>
  <text x="275" y="210" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">SCAN MATCH misses half the instance</text>
  <text x="275" y="240" text-anchor="middle" font-size="17" fill="#666">Cannot be swept, migrated, or debugged at 2am</text>
  <!-- Order -->
  <rect x="570" y="6" width="530" height="266" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="835" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">✓ Agreed on Day 1 (in README)</text>
  <g font-family="Menlo,monospace" font-size="18" font-weight="700" text-anchor="middle">
    <rect x="594" y="64" width="224" height="44" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
    <text x="706" y="93" fill="#1f6b40">user:1042</text>
    <rect x="842" y="64" width="234" height="44" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
    <text x="959" y="93" fill="#1f6b40">user:v2:1042</text>
    <rect x="594" y="122" width="224" height="44" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
    <text x="706" y="151" fill="#245077">tmp:export:99</text>
    <rect x="842" y="122" width="234" height="44" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
    <text x="959" y="151" fill="#245077">job:mail:501</text>
  </g>
  <text x="835" y="210" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">New version = new prefix (user:v2:*)</text>
  <text x="835" y="240" text-anchor="middle" font-size="17" fill="#555">At 2am, tmp:* and job:* are clearly safe to delete</text>
</svg>`;

/* Icon nét mảnh dùng cho icards. */
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e');
const icoTree = iconSvg('<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>', '#336791');
const icoPlug = iconSvg('<path d="M12 22v-5M9 8V2M15 8V2M7 8h10v4a5 5 0 0 1-10 0V8z"/>', '#c0392b');
const icoBolt = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 5 — Hashes', bai: '5.3' }, [
  {
    cover: true,
    t: 'Modelling an object:<br>hash, JSON or separate keys',
    sub: 'Four ways to store one user in Redis —<br>measured in bytes, decided by three questions.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `<p style="margin:0;font-size:25px">“Store a user in Redis” has <b>four reasonable answers</b> — and they are not interchangeable:</p>
${steps([
      'Measure <b>four models</b>: JSON string, Hash, separate keys, and RedisJSON',
      'Decide in 10 seconds with <b>three questions</b> (+ a nesting tie-break)',
      'Handle <b>nested objects and arrays</b> cleanly inside a flat hash',
      'Avoid splitting one object across keys <b>“for flexibility”</b>',
      'Agree a <b>key naming scheme</b> so ' + c('SCAN MATCH') + ' works at 2am',
    ])}
${box('Real measurements', 'Every byte count and command output in this lesson comes from a real Redis run — no guesses.', 'lam')}`,
  },

  {
    t: 'Everyday example first: envelope, folder, or five boxes',
    body: `${filingSvg()}
<p style="font-size:23px;margin:0">“Store a user in Redis” has <b>four reasonable answers</b>, and they are <b>not interchangeable</b>. Picking the wrong container costs memory, correctness, or both.</p>
${two(
  box('What decides it', 'How you <b>read</b> it, how you <b>write</b> it, and whether its parts have <b>different lifetimes</b>.', 'xanh'),
  box('The 4th option: RedisJSON', 'A special cabinet with nested drawers — great, but it is a <b>module</b>, not core Redis.', 'lam'),
)}`,
  },

  {
    t: 'The same user, three core encodings, measured',
    body: `${runRedis(
`# A — JSON in one string key (all 6 fields)
redis-cli SET u:json '{"id":1042,"name":"Cuong","email":"c@example.com",…,"logins":37}'
# B — one hash
redis-cli HSET u:hash id 1042 name Cuong email c@example.com plan pro \\
  bio "Backend engineer in Hanoi" logins 37 >/dev/null
# C — one key per field (6 keys)
for f in id:1042 name:Cuong email:c@example.com plan:pro 'bio:Backend…' logins:37; do
  redis-cli SET "u:split:\${f%%:*}" "\${f#*:}" >/dev/null
done
for k in u:json u:hash; do
  printf "%-14s %-10s %s\\n" "$k" "$(redis-cli OBJECT ENCODING $k)" "$(redis-cli MEMORY USAGE $k)"
done
# then add up MEMORY USAGE of the 6 u:split:* keys`,
`u:json         raw        176
u:hash         listpack   160
400`,
      { hlOut: [1, 2, 3], title: 'terminal · redis-cli · Redis 7.4' },
    )}
<p style="font-size:19px;margin:0;color:#555">A string over 44 bytes is stored as ${c('raw')}. For a big hash, add ${c('SAMPLES 0')} to measure <b>every field</b> instead of a sample.</p>`,
  },

  {
    t: 'Memory measured on Redis 7.4',
    body: `${memBars()}
${two(
  box('The numbers move with object size', 'At <b>6 short fields</b>, JSON and hash are close. At <b>60 fields</b>, the hash also wins on network transfer, because ' + c('HMGET') + ' sends only what you ask for.', 'lam'),
  box('Watch the 64-byte threshold', 'When values exceed <b>64 bytes</b>, a hash converts from ' + c('listpack') + ' to ' + c('hashtable') + ' and the hash becomes the bigger one (Lesson 5.2). <b>Measure your real objects.</b>', ''),
)}`,
  },

  {
    t: 'Four options side by side',
    body: `${bang(
      ['Model', 'Measured size', 'What it gives you', 'Cost / limit'],
      [
        ['A · JSON string', '<b>176 B</b> (raw)', '1 ' + c('GET') + ', natural nesting', 'Partial write = read-modify-write race (5.1)'],
        ['B · Hash', '<b>160 B</b> (listpack)', 'Smallest while small, atomic field writes, ' + c('HINCRBY') + ', selective ' + c('HMGET'), 'Flat only — no native nesting or arrays'],
        ['C · Separate keys', '<b>400 B</b> (6 keys)', 'Independent TTL per field', '6× key overhead, 6 round trips, leaky ' + c('DEL')],
        ['D · RedisJSON', '<i>module</i>', 'Real nesting, JSONPath, atomic sub-doc writes', 'Needs Redis Stack / module — absent on most hosts'],
      ],
      { crit: true, hl: [1], co: 20 },
    )}
${box('Default rule', 'Start with a <b>Hash</b>. In almost every case it is the right default — switch away only when one of the three questions forces you to.', 'xanh')}`,
  },

  {
    t: 'Decide with three questions',
    body: `${decisionTree()}
${box('The tie-break: is it deeply nested?', 'A hash is flat. Flattening works for 1–2 levels, but truly tree-shaped data belongs in a <b>JSON string</b> — or <b>RedisJSON</b> if your host runs the module.', 'lam')}`,
  },

  {
    t: 'Q1 & Q2: partial writes always mean a Hash',
    body: `${raceSvg()}
${two(
  box('Q1 · How do you read it?', 'Need ' + c('name') + ' and ' + c('avatar') + ' out of 40 fields? ' + c('HMGET') + ' sends <b>2 fields</b>; a JSON string sends all 40.', 'lam'),
  box('Q2 · Counters included', c('HINCRBY u:hash logins 1') + ' increments atomically on the server — no read, no parse, no race.', 'xanh'),
)}`,
  },

  {
    t: 'Q3 & tie-break: lifetimes, nesting, and RedisJSON',
    body: `${icards([
      [icoClock, 'Q3 · Different lifetimes', 'A session token expiring in <b>30 minutes</b> cannot share a key with a profile that never expires. Before Redis 7.4, TTL belonged to the whole key → <b>separate keys</b>, or ' + c('HEXPIRE') + ' on 7.4+ (Lesson 5.4).'],
      [icoTree, 'Tie-break · Deep nesting', 'Hashes are flat maps (' + c('field → string') + '). Genuinely tree-shaped objects (variants, rich configs) are a JSON string’s home turf.'],
      [icoPlug, 'RedisJSON is a module', c('JSON.SET') + ' / ' + c('JSON.GET') + ' give JSONPath and atomic sub-document updates — but require <b>Redis Stack</b> or the module, absent on most managed hosts.'],
      [icoBolt, 'When JSON string wins', 'Every read wants the <b>whole object</b> and writes replace the whole object: 1 ' + c('GET') + ', 1 allocation, 1 parse — smallest and hard to beat.'],
    ], 2, { fs: 20 })}
${box('Check your host first', 'Before designing around RedisJSON, verify what your managed Redis provider actually runs.', 'lam')}`,
  },

  {
    t: 'The flattening problem: two honest workarounds',
    body: `${runRedis(
`# Option 1 — dotted field names, flat hash
redis-cli HSET u:1042 name Cuong address.city Hanoi address.zip 100000 prefs.theme dark
redis-cli HMGET u:1042 address.city prefs.theme
redis-cli HSCAN u:1042 0 MATCH "address.*" NOVALUES

# Option 2 — a JSON string inside one field
redis-cli HSET u:1042 name Cuong address '{"city":"Hanoi","zip":"100000"}'
redis-cli HGET u:1042 address`,
`(integer) 4
1) "Hanoi"
2) "dark"
1) "0"
2) 1) "address.city"
   2) "address.zip"
"{\\"city\\":\\"Hanoi\\",\\"zip\\":\\"100000\\"}"`,
      { hl: [2, 4, 7], hlOut: [5, 6, 7] },
    )}
${box('Both are workable — neither is magic', 'Option 1 keeps per-field atomicity and ' + c('HSCAN') + ' matching; Option 2 restores nesting inside one field.', 'lam')}`,
  },

  {
    t: 'Flattening trade-offs — and where hashes give up',
    body: `${flattenSvg()}
${two(
  box('Field names cost RAM too', 'Every field name is stored in full in every hash. ' + c('address.city') + ' across <b>1 million users</b> is <b>12 MB</b> of just that string. Short names (' + c('ac') + ') save RAM at a real readability cost.', 'do2'),
  box('Scope the trade-off', 'Option 2 brings back the read-modify-write race — but <b>scoped to one sub-object</b>, which is fine if ' + c('address') + ' is always updated as a unit.', 'lam'),
)}`,
  },

  {
    t: 'Trap: splitting an object across keys “for flexibility”',
    giua: true,
    body: `${vsd(
`<p style="font-size:21px;margin:0"><b>6 separate keys:</b> ${c('u:1042:name')}, ${c('u:1042:email')}, ${c('u:1042:plan')}…</p>
<ul style="font-size:21px;margin-top:10px">
<li><b>6× key overhead</b> (400 B vs 160 B)</li>
<li><b>6 round trips</b> (or a pipeline you must remember to write)</li>
<li><b>No atomic multi-field write</b></li>
<li>${c('DEL')} must name every field — <b>forgetting one leaks it forever</b></li>
</ul>`,
`<p style="font-size:21px;margin:0"><b>1 Hash:</b> ${c('HSET u:1042 name Cuong … plan pro')}</p>
<ul style="font-size:21px;margin-top:10px">
<li><b>1 key overhead</b>, compact ${c('listpack')} encoding</li>
<li><b>1 round trip</b> via ${c('HMGET')} / ${c('HSET')}</li>
<li><b>Atomic</b> field updates + ${c('HINCRBY')}</li>
<li>One ${c('DEL u:1042')} deletes the <b>entire object</b> cleanly</li>
</ul>`,
      '✗ Wrong — split “for flexibility”',
      '✓ Right — one Hash',
    )}
${box('The only valid reason to split', 'Genuinely <b>different TTLs per field</b> on Redis older than 7.4. If that is not your reason, use a Hash.', 'do2')}`,
  },

  {
    t: 'Naming keys so you can still find things in a year',
    body: `${runRedis(
`redis-cli HSET user:1042 name Cuong >/dev/null            # type:id
redis-cli HSET user:1042:prefs theme dark >/dev/null      # type:id:aspect
redis-cli SADD user:1042:roles admin editor >/dev/null    # related collection
redis-cli ZADD leaderboard:2026-08 1500 user:1042 >/dev/null
redis-cli SCAN 0 MATCH "user:1042*" COUNT 100
redis-cli MEMORY USAGE user:1042`,
`1) "0"
2) 1) "user:1042"
   2) "user:1042:prefs"
   3) "user:1042:roles"
120`,
      { hl: [5], hlOut: [2, 3, 4] },
    )}
${keyAnatomy()}`,
  },

  {
    t: 'Production pitfall: the 2am full-memory incident',
    body: `${chaosVsOrder()}
${box('One shared namespace — SELECT will not save you', 'Keys share <b>one namespace</b> across the entire database. ' + c('SELECT') + ' (Lesson 2.5) is not real isolation — and <b>does not exist in Redis Cluster at all</b> (Chapter 11). Agree the naming pattern on day one.', 'do2')}`,
  },

  {
    t: 'Five key-naming rules to put in your README',
    giua: true,
    body: hub(
      ['Key', 'Naming'],
      [
        { t: 'Colon segments', s: 'type:id:aspect', mau: '#336791' },
        { t: 'Singular lowercase', s: 'user, not users/USER', mau: '#2f7d4f' },
        { t: 'Fixed ID slot', s: 'same position for SCAN', mau: '#e08a1e' },
        { t: 'Version prefix', s: 'user:v2:1042 to migrate', mau: '#b85a2b' },
        { t: 'Temp & job tags', s: 'tmp:, job: safe at 2am', mau: '#c0392b' },
      ],
      { h: 480, bw: 300, bh: 80, fs: 20 },
    ),
  },

  {
    t: 'Exercise: model four real objects',
    body: `<p style="font-size:21px;margin:0">Apply the <b>three questions + tie-break</b> to each object, choose a model, and pick a key name:</p>
${bang(
  ['Real object', 'Access pattern', 'Recommended model', 'Example key'],
  [
    ['Login session', 'Read whole, written once, 30m TTL', '<b>JSON string</b> (or Hash if updating ' + c('last_seen') + ')', c('session:abc9f')],
    ['Shopping cart', 'Per-SKU qty updates (' + c('HINCRBY') + '), partial reads', '<b>Hash</b> (' + c('sku → qty') + ')', c('cart:1042')],
    ['Product w/ variants', 'Deeply nested tree, read whole on page load', '<b>JSON string</b> (or RedisJSON if available)', c('product:v1:88')],
    ['User profile', 'Partial reads (' + c('HMGET') + '), partial writes + roles list', '<b>Hash</b> + separate <b>Set</b> for roles', c('user:1042') + '<br>' + c('user:1042:roles')],
  ],
  { crit: true, co: 19 },
)}
${box('Verify your pick', 'Always check ' + c('OBJECT ENCODING') + ' and ' + c('MEMORY USAGE <key> SAMPLES 0') + ' on realistic objects.', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>The same user takes <b>176 B</b> as a JSON string and <b>160 B</b> as a Hash. Besides size, why is a <b>Hash</b> the right default?</li>
<li>For a nested ${c('address')} inside a Hash, compare <b>dotted field names</b> vs a <b>JSON string field</b>.</li>
<li>What is the <b>only</b> good reason to split fields into separate keys — and what changes in <b>Redis 7.4</b>?</li>
</ol>
${box('Answers', '<b>1)</b> Atomic per-field writes (no race), ' + c('HINCRBY') + ', and selective ' + c('HMGET') + '.<br><b>2)</b> Dotted names keep atomicity &amp; ' + c('HSCAN MATCH') + ' (cost: convention + field-name RAM); a JSON field restores nesting but reintroduces the race inside ' + c('address') + '.<br><b>3)</b> Different TTLs per field on Redis &lt; 7.4; Redis 7.4 adds ' + c('HEXPIRE') + ' inside a Hash.', 'xanh')}`,
  },

  {
    t: 'Summary & what comes next',
    to: true,
    giua: true,
    body: `<ul>
<li>Partial writes → <b>Hash</b> · whole-object reads only → <b>JSON string</b></li>
<li>Different field lifetimes → <b>separate keys</b> or ${c('HEXPIRE')} (Redis 7.4+)</li>
<li>Nesting: dotted fields or JSON field · arrays → <b>separate Set/List</b></li>
<li>Never split keys <b>“for flexibility”</b> (6× overhead, leaky ${c('DEL')})</li>
<li>Key naming on Day 1: ${c('type:id:aspect')}, ${c('v2')} prefix, ${c('tmp:')}/${c('job:')}</li>
<li>Next: <b>5.4 — Per-field TTL (${c('HEXPIRE')})</b> · see <b>Node.js 12.3</b></li>
</ul>
${box('Practice on Code Lab', 'Model four real objects and measure your choices — <b>cuongthai.com/code-lab/redis</b>', 'lam')}`,
  },
]);
