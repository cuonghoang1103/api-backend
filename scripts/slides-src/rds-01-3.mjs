/**
 * rds-01-3 — Redis · Chapter 1 · Lesson 1.3 "RESP, the protocol you can read" (slide EN, kiểu FU, 29/11/2026).
 * Nguồn: ngu-canh/bai-web.html (Chapter 1 · Lesson 1.3). Mọi lệnh và output đều lấy nguyên từ bài web nguồn.
 */
import { lamDeck, js, runRedis, bang, two, box, steps, cards, icards, iconSvg, hub, kw, vsd, c } from './_rds-chung.mjs';

const zm = (h, z = 1.0) => `<div style="zoom:${z}">${h}</div>`;

export const deck = {
  key: 'rds-01-3',
  code: 'RDS 1.3',
  title: 'RESP, the protocol you can read',
  sub: 'RESP2 · length-prefixed framing · RESP3 · protocol errors · TLS',
};

/* SVG 1 — Ẩn dụ đời thường: quét dấu phân cách vs bưu kiện ghi sẵn kích thước. */
const parcelSvg = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="8" width="510" height="248" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="263" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Delimiter-based (scan for stop sign)</text>
  <g font-family="Menlo,monospace" font-size="19" font-weight="700">
    <rect x="48" y="64" width="66" height="48" rx="6" fill="#fff" stroke="#c9b5b2" stroke-width="2"/><text x="81" y="95" text-anchor="middle" fill="#333">h</text>
    <rect x="120" y="64" width="66" height="48" rx="6" fill="#fff" stroke="#c9b5b2" stroke-width="2"/><text x="153" y="95" text-anchor="middle" fill="#333">e</text>
    <rect x="192" y="64" width="66" height="48" rx="6" fill="#fff" stroke="#c9b5b2" stroke-width="2"/><text x="225" y="95" text-anchor="middle" fill="#333">l</text>
    <rect x="264" y="64" width="66" height="48" rx="6" fill="#fde2e0" stroke="#c0392b" stroke-width="3"/><text x="297" y="95" text-anchor="middle" fill="#c0392b">\\n</text>
    <rect x="336" y="64" width="66" height="48" rx="6" fill="#fff" stroke="#c9b5b2" stroke-width="2"/><text x="369" y="95" text-anchor="middle" fill="#333">o</text>
    <rect x="408" y="64" width="66" height="48" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/><text x="441" y="95" text-anchor="middle" fill="#b85a2b">\\n</text>
  </g>
  <line x1="297" y1="142" x2="297" y2="115" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arR)"/>
  <text x="263" y="163" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">✗ data contains \\n → parser stops early</text>
  <text x="263" y="190" text-anchor="middle" font-size="17" fill="#555">must scan every byte &amp; escape special chars</text>
  <rect x="83" y="206" width="360" height="34" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="263" y="229" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">slower parsing · breaks on raw binary</text>

  <circle cx="555" cy="132" r="24" fill="#fff" stroke="#b85a2b" stroke-width="3"/>
  <text x="555" y="139" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">vs</text>

  <rect x="592" y="8" width="510" height="248" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="847" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Length-prefixed (labeled parcel — RESP)</text>
  <rect x="624" y="64" width="96" height="54" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="672" y="98" text-anchor="middle" font-family="Menlo,monospace" font-size="24" font-weight="800" fill="#b85a2b">$5</text>
  <line x1="724" y1="91" x2="756" y2="91" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <rect x="762" y="60" width="308" height="62" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <text x="916" y="87" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">5 exact bytes (sealed box)</text>
  <text x="916" y="110" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#555">hello · JPEG · \\0 · UTF-8</text>
  <text x="847" y="160" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">✓ read size once → grab exact N bytes</text>
  <text x="847" y="188" text-anchor="middle" font-size="17" fill="#555">never peeks inside · zero escaping needed</text>
  <rect x="667" y="206" width="360" height="34" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="847" y="229" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">fast jump · 100% binary-safe</text>
</svg>`;

/* SVG 2 — Ánh xạ 4 lệnh netcat sang 4 câu trả lời RESP2. */
const ncMapSvg = () => {
  const items = [
    ['PING', '+PONG', '+ Simple string', '#336791'],
    ['SET greeting hello', '+OK', '+ Simple string', '#336791'],
    ['GET greeting', '$5\\r\\nhello', '$ Bulk string', '#2f7d4f'],
    ['LLEN nolist', ':0', ': Integer', '#e08a1e'],
  ];
  const bw = 264, gap = 18;
  let s = `<svg viewBox="0 0 1110 144" width="1110" height="144" font-family="Arial">`;
  items.forEach(([cmd, rep, tag, mau], i) => {
    const x = i * (bw + gap);
    s += `<rect x="${x + 1}" y="4" width="${bw - 2}" height="136" rx="11" fill="${mau}12" stroke="${mau}" stroke-width="2.5"/>`;
    s += `<rect x="${x + 12}" y="14" width="${bw - 24}" height="32" rx="6" fill="#1e1e1e"/>`;
    s += `<text x="${x + bw / 2}" y="35" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#d4d4d4">${cmd}</text>`;
    s += `<text x="${x + bw / 2}" y="68" text-anchor="middle" font-size="17" font-weight="700" fill="#888">↓</text>`;
    s += `<text x="${x + bw / 2}" y="97" text-anchor="middle" font-family="Menlo,monospace" font-size="21" font-weight="800" fill="${mau}">${rep}</text>`;
    s += `<text x="${x + bw / 2}" y="126" text-anchor="middle" font-size="16" font-weight="700" fill="#555">${tag}</text>`;
  });
  return s + '</svg>';
};

/* SVG 3 — Giải phẫu khung dây *3 cho SET user:1 "Cường". */
const wireCmdSvg = () => `<svg viewBox="0 0 1110 158" width="1110" height="158" font-family="Arial">
  <defs><marker id="arW" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="2" y="14" width="166" height="88" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="85" y="54" text-anchor="middle" font-family="Menlo,monospace" font-size="22" font-weight="800" fill="#b85a2b">*3\\r\\n</text>
  <text x="85" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#555">array: 3 items</text>
  <line x1="170" y1="58" x2="188" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#arW)"/>

  <rect x="192" y="14" width="222" height="88" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="303" y="48" text-anchor="middle" font-family="Menlo,monospace" font-size="19" font-weight="800" fill="#245077">$3\\r\\nSET\\r\\n</text>
  <text x="303" y="84" text-anchor="middle" font-size="16" fill="#555">arg 1 · command (3 B)</text>
  <line x1="416" y1="58" x2="434" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#arW)"/>

  <rect x="438" y="14" width="268" height="88" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="572" y="48" text-anchor="middle" font-family="Menlo,monospace" font-size="19" font-weight="800" fill="#245077">$6\\r\\nuser:1\\r\\n</text>
  <text x="572" y="84" text-anchor="middle" font-size="16" fill="#555">arg 2 · key (6 B)</text>
  <line x1="708" y1="58" x2="726" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#arW)"/>

  <rect x="730" y="14" width="378" height="88" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="919" y="48" text-anchor="middle" font-family="Menlo,monospace" font-size="19" font-weight="800" fill="#1f6b40">$7\\r\\n"Cường" (UTF-8)\\r\\n</text>
  <text x="919" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">arg 3 · 5 chars, 7 bytes → STRLEN = 7</text>

  <text x="555" y="138" text-anchor="middle" font-size="18" fill="#404040">Every segment ends with <tspan font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">\\r\\n</tspan> (CRLF) — and every <tspan font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">$N</tspan> counts raw <tspan font-weight="800">bytes</tspan>, not characters.</text>
</svg>`;

/* SVG 4 — Yêu cầu bất đối xứng & bộ phân tích switch 1 byte. */
const parserSvg = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs><marker id="arP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="10" width="294" height="272" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="153" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Client Request</text>
  <text x="153" y="72" text-anchor="middle" font-size="17" fill="#555">Always one uniform shape:</text>
  <rect x="24" y="88" width="258" height="132" rx="9" fill="#1e1e1e"/>
  <g font-family="Menlo,monospace" font-size="16" fill="#d4d4d4">
    <text x="40" y="118" fill="#f2cc60">*3\\r\\n</text>
    <text x="40" y="146">$3\\r\\nSET\\r\\n</text>
    <text x="40" y="174">$6\\r\\nuser:1\\r\\n</text>
    <text x="40" y="202">$5\\r\\nhello\\r\\n</text>
  </g>
  <text x="153" y="256" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Array of bulk strings</text>

  <line x1="304" y1="146" x2="362" y2="146" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arP)"/>

  <rect x="368" y="10" width="356" height="272" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="546" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">1-Byte Switch Parser</text>
  <text x="546" y="70" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#666">switch (buf[0]) // no alloc</text>
  <g font-size="17">
    <rect x="386" y="86" width="320" height="32" rx="6" fill="#fff" stroke="#e3c9ae"/><text x="404" y="108" font-family="Menlo,monospace" font-weight="800" fill="#336791">+</text><text x="434" y="108" fill="#333">simple string (status line)</text>
    <rect x="386" y="124" width="320" height="32" rx="6" fill="#fff" stroke="#e3c9ae"/><text x="404" y="146" font-family="Menlo,monospace" font-weight="800" fill="#c0392b">-</text><text x="434" y="146" fill="#333">error (code + message)</text>
    <rect x="386" y="162" width="320" height="32" rx="6" fill="#fff" stroke="#e3c9ae"/><text x="404" y="184" font-family="Menlo,monospace" font-weight="800" fill="#e08a1e">:</text><text x="434" y="184" fill="#333">signed 64-bit integer</text>
    <rect x="386" y="200" width="320" height="32" rx="6" fill="#fff" stroke="#e3c9ae"/><text x="404" y="222" font-family="Menlo,monospace" font-weight="800" fill="#2f7d4f">$</text><text x="434" y="222" fill="#333">read N, copy N raw bytes</text>
    <rect x="386" y="238" width="320" height="32" rx="6" fill="#fff" stroke="#e3c9ae"/><text x="404" y="260" font-family="Menlo,monospace" font-weight="800" fill="#b85a2b">*</text><text x="434" y="260" fill="#333">read N, parse N elements</text>
  </g>

  <line x1="728" y1="146" x2="786" y2="146" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arP)"/>

  <rect x="792" y="10" width="312" height="272" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="948" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Server Reply</text>
  <text x="948" y="72" text-anchor="middle" font-size="17" fill="#555">Whichever type fits best:</text>
  <g font-family="Menlo,monospace" font-size="17" font-weight="700">
    <rect x="812" y="88" width="272" height="32" rx="6" fill="#fff" stroke="#9fd0b2"/><text x="828" y="110" fill="#336791">+OK\\r\\n</text>
    <rect x="812" y="128" width="272" height="32" rx="6" fill="#fff" stroke="#9fd0b2"/><text x="828" y="150" fill="#e08a1e">:1042\\r\\n</text>
    <rect x="812" y="168" width="272" height="32" rx="6" fill="#fff" stroke="#9fd0b2"/><text x="828" y="190" fill="#1f6b40">$5\\r\\nhello\\r\\n</text>
    <rect x="812" y="208" width="272" height="32" rx="6" fill="#fff" stroke="#e3a59c"/><text x="828" y="230" fill="#c0392b">-WRONGTYPE …\\r\\n</text>
  </g>
  <text x="948" y="266" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Compact on the wire</text>
</svg>`;

/* SVG 5 — RESP2 (2 kết nối) vs RESP3 (1 kết nối + push invalidation cho client-side cache). */
const pushSvg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arC" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arE" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="6" width="1098" height="142" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="26" y="34" font-size="19" font-weight="800" fill="#b85a2b">RESP2 — Pub/Sub requires a second dedicated connection</text>
  <rect x="26" y="48" width="210" height="82" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="131" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Your App</text>
  <text x="131" y="110" text-anchor="middle" font-size="16" fill="#666">needs 2 sockets</text>
  <line x1="240" y1="70" x2="774" y2="70" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>
  <text x="507" y="61" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Conn 1: normal commands (GET / SET)</text>
  <line x1="774" y1="114" x2="242" y2="114" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#arC)"/>
  <text x="507" y="105" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Conn 2: locked in SUBSCRIBE mode only</text>
  <rect x="780" y="48" width="294" height="82" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="927" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Redis Server</text>
  <text x="927" y="110" text-anchor="middle" font-size="16" fill="#555">RESP2 (default)</text>

  <rect x="6" y="164" width="1098" height="170" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="194" font-size="19" font-weight="800" fill="#1f6b40">RESP3 — One shared connection carries commands + push invalidations (&gt;4\\r\\n)</text>
  <rect x="26" y="210" width="230" height="106" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="141" y="242" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Your App</text>
  <rect x="44" y="256" width="194" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="141" y="284" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Local Cache (RAM)</text>

  <line x1="260" y1="240" x2="626" y2="240" stroke="#336791" stroke-width="3" marker-end="url(#arB)"/>
  <text x="443" y="230" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">HELLO 3 · CLIENT TRACKING ON · GET k</text>
  <line x1="626" y1="292" x2="262" y2="292" stroke="#2f7d4f" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#arE)"/>
  <text x="443" y="282" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">&gt;4\\r\\n push: key k changed → evict</text>

  <rect x="632" y="210" width="194" height="106" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="729" y="256" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Redis Server</text>
  <text x="729" y="284" text-anchor="middle" font-size="16" fill="#555">tracks cached keys</text>

  <line x1="930" y1="263" x2="832" y2="263" stroke="#c0392b" stroke-width="3" marker-end="url(#arC)"/>
  <text x="881" y="251" text-anchor="middle" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#c0392b">SET k</text>

  <rect x="934" y="220" width="150" height="86" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="1009" y="256" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Other</text>
  <text x="1009" y="282" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Client</text>
</svg>`;

/* SVG 6 — Giải phẫu khung lỗi: byte '-' + mã máy đọc được + chữ cho người. */
const errAnatomySvg = () => `<svg viewBox="0 0 1110 130" width="1110" height="130" font-family="Arial">
  <rect x="6" y="10" width="54" height="58" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="33" y="49" text-anchor="middle" font-family="Menlo,monospace" font-size="28" font-weight="800" fill="#c0392b">-</text>

  <rect x="68" y="10" width="206" height="58" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="171" y="48" text-anchor="middle" font-family="Menlo,monospace" font-size="24" font-weight="800" fill="#1f6b40">WRONGTYPE</text>

  <rect x="282" y="10" width="728" height="58" rx="8" fill="#f6f6f6" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="646" y="46" text-anchor="middle" font-family="Menlo,monospace" font-size="19" fill="#555">Operation against a key holding the wrong kind of value</text>

  <rect x="1018" y="10" width="86" height="58" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="1061" y="46" text-anchor="middle" font-family="Menlo,monospace" font-size="20" font-weight="700" fill="#b85a2b">\\r\\n</text>

  <text x="33" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">type</text>
  <text x="171" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">✓ stable error code</text>
  <text x="171" y="118" text-anchor="middle" font-size="16" fill="#1f6b40">match on this word</text>
  <text x="646" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#777">✗ human-readable prose — may change across versions</text>
  <text x="646" y="118" text-anchor="middle" font-size="16" fill="#888">never compare the full sentence in client code</text>
  <text x="1061" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">CRLF</text>
</svg>`;

/* SVG 7 — RESP không đổi khi bọc trong TLS. */
const tlsStackSvg = () => `<svg viewBox="0 0 1110 106" width="1110" height="106" font-family="Arial">
  <defs><marker id="arT" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="4" width="510" height="98" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="261" y="28" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Plaintext (default port 6379)</text>
  <rect x="34" y="42" width="198" height="46" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="133" y="71" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">RESP frames</text>
  <line x1="236" y1="65" x2="282" y2="65" stroke="#b85a2b" stroke-width="3" marker-end="url(#arT)"/>
  <rect x="288" y="42" width="198" height="46" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="387" y="71" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">TCP :6379</text>

  <text x="555" y="64" text-anchor="middle" font-size="22" font-weight="800" fill="#888">→</text>

  <rect x="594" y="4" width="510" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="849" y="28" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Encrypted (--tls / openssl s_client)</text>
  <rect x="612" y="42" width="148" height="46" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="686" y="71" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Same RESP</text>
  <line x1="764" y1="65" x2="788" y2="65" stroke="#b85a2b" stroke-width="3" marker-end="url(#arT)"/>
  <rect x="794" y="42" width="102" height="46" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="845" y="71" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">TLS</text>
  <line x1="900" y1="65" x2="924" y2="65" stroke="#b85a2b" stroke-width="3" marker-end="url(#arT)"/>
  <rect x="930" y="42" width="154" height="46" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="1007" y="71" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">TCP :6380</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 1 — The execution model', bai: '1.3' }, [
  {
    cover: true,
    t: 'RESP, the protocol<br>you can read',
    sub: 'RESP2 · length-prefixed framing · RESP3 ·<br>protocol errors &amp; speaking it over TLS',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `<p style="margin:0;font-size:23px;color:#555">By the end of this lesson, you will be able to:</p>
${steps([
      `Talk to Redis directly with ${c('nc')} — zero client library required`,
      `Read all <b>five RESP2 types</b> (${c('+ - : $ *')}) and why commands are arrays`,
      `Why <b>length-prefixed framing</b> is fast, binary-safe, and counts UTF-8 <b>bytes</b>`,
      `What <b>RESP3</b> (${c('HELLO 3')}) adds: maps, push frames &amp; client-side caching`,
      `Handle <b>error codes</b> safely (retry transient ones) and speak RESP over <b>TLS</b>`,
    ])}
${two(
  box('Why read raw wire traffic once?', 'Typing RESP by hand demystifies what client libraries do — and why Redis’s 2009 parser is still so cheap.', 'lam'),
  box('What stays true in Redis 8', 'RESP2 still powers most clients today; RESP3 is opt-in per connection, and TLS wraps the exact same frames.', 'xanh')
)}`,
  },

  {
    t: 'Everyday example first: a labeled parcel',
    body: `${parcelSvg()}
<p style="font-size:22px;margin:0">Think of a RESP bulk string like a <b>sealed parcel with its exact size printed on the outside</b>. The receiver reads the number, takes exactly that many bytes, and never searches inside for a stop mark.</p>
${two(
  box('Why it is fast', 'Read the length prefix once, then jump straight past the payload — no byte-by-byte scanning.', 'xanh'),
  box('Why it is binary-safe', 'Text, a JPEG photo, null bytes, or Vietnamese UTF-8 all travel untouched — nothing needs escaping.', 'lam')
)}`,
  },

  {
    t: 'Talk to Redis with netcat (no client library)',
    body: `${runRedis(
      `printf 'PING\\r\\nSET greeting hello\\r\\nGET greeting\\r\\nLLEN nolist\\r\\n' \\
  | nc -q1 localhost 6379 | cat -A | head -8`,
      `+PONG$
+OK$
$5$
hello$
:0$`,
      { sm: true, title: 'terminal · netcat → Redis :6379' }
    )}
${ncMapSvg()}
${box('Zero client library', `${c('cat -A')} prints ${c('$')} for each line ending. The inline syntax above is human-friendly; real client libraries always send the <b>array form</b> on the wire.`, 'lam')}`,
  },

  {
    t: 'The five RESP2 types, in full',
    body: `${bang(
      ['Prefix', 'Type', 'Wire example', 'What it carries'],
      [
        [c('+'), '<b style="white-space:nowrap">Simple string</b>', c('+OK\\r\\n'), `Short fixed status (${c('OK')}, ${c('PONG')}, ${c('QUEUED')}); cannot contain newlines`],
        [c('-'), '<b>Error</b>', c('-WRONGTYPE Operation…\\r\\n'), 'Same as simple string; <b>first word</b> is a machine-readable error code'],
        [c(':'), '<b>Integer</b>', c(':1042\\r\\n'), `64-bit signed integer; booleans in RESP2 arrive as ${c(':1')} and ${c(':0')}`],
        [c('$'), '<b>Bulk string</b>', c('$5\\r\\nhello\\r\\n'), `Length in <b>bytes</b> + payload (binary-safe: JPEG, null, UTF-8); ${c('$-1\\r\\n')} = nil`],
        [c('*'), '<b>Array</b>', c('*2\\r\\n$3\\r\\nfoo\\r\\n$3\\r\\nbar\\r\\n'), 'Count + nested elements of any type; <b>every command uses this</b>'],
      ],
      { co: 19, crit: true }
    )}
${box('Every command is an array of bulk strings', `Inline commands like ${c('PING\\r\\n')} exist for humans testing with netcat. Real clients always encode commands as ${c('*N')} arrays of ${c('$M')} bulk strings.`, 'xanh')}`,
  },

  {
    t: 'What your client really sends: SET user:1 "Cường"',
    body: `${runRedis(
      `# What your client library actually sends for: SET user:1 "Cường"
printf '*3\\r\\n$3\\r\\nSET\\r\\n$6\\r\\nuser:1\\r\\n$7\\r\\nC\\xc6\\xb0\\xe1\\xbb\\x9dng\\r\\n' \\
  | nc -q1 localhost 6379
redis-cli STRLEN user:1`,
      `+OK
(integer) 7`,
      { sm: true, hl: [2, 4], hlOut: [2] }
    )}
${wireCmdSvg()}
${box('Note $7 for a five-character name', `Redis has <b>no concept of text encoding</b> — it stores and returns raw byte sequences. Every “why is my string length wrong?” question is really about encoding in your own language. ${c('STRLEN')} agrees: <b>7</b>.`, 'xanh')}`,
  },

  {
    t: 'Why the design is what it is',
    body: `${hub(['RESP2', 'since 2009'], [
      { t: 'Length-prefixed', s: 'no scanning, no escaping', mau: '#2f7d4f' },
      { t: 'One-byte type tag', s: 'single switch on byte 0', mau: '#336791' },
      { t: 'Human-readable', s: 'debug via tcpdump or nc', mau: '#e08a1e' },
      { t: 'Asymmetric', s: 'array in, compact reply out', mau: '#b85a2b' },
      { t: 'Stable since 2009', s: '2014 clients still work', mau: '#5c4b8a' },
    ], { w: 1110, h: 414, bw: 295, bh: 76, fs: 20 })}
${box('A 2009 bet that still holds up', 'The author chose a text protocol over a binary one on purpose — so engineers can see what happens on the wire while keeping the parser trivially cheap.', 'lam')}`,
  },

  {
    t: 'Asymmetric frames & the 1-byte switch parser',
    body: `${parserSvg()}
${two(
  box('Why asymmetric?', 'Requests are always arrays of bulk strings so server parsing stays trivial; replies pick whichever of the five types is most compact.', 'lam'),
  box('Zero tokenizer, zero escaping', 'One <code class="i">switch</code> on the first byte picks the parse path — no state machine of any size, no allocation to classify a reply.', 'xanh')
)}`,
  },

  {
    t: 'RESP3 in action: typed replies',
    body: `${runRedis(
      `redis-cli -3 HGETALL user:1042
redis-cli    HGETALL user:1042
redis-cli -3 CLIENT INFO | tr ' ' '\\n' | grep resp`,
      `1# "name" => "C\\xc6\\xb0\\xe1\\xbb\\x9dng"
2# "plan" => "pro"
1) "name"
2) "C\\xc6\\xb0\\xe1\\xbb\\x9dng"
3) "plan"
4) "pro"
resp=3`,
      { sm: true, hl: [1, 3], hlOut: [1, 2, 7] }
    )}
${two(
  box('RESP2: <span style="text-transform:none">*4\\r\\n</span> (flat array)', `${c('HGETALL')} returns 4 items (${c('1)')}..${c('4)')}) that your client library has to pair up itself — a source of off-by-one bugs.`, ''),
  box('RESP3: <span style="text-transform:none">%2\\r\\n</span> (real map)', `Opt-in per connection via ${c('HELLO 3')} (or <span style="white-space:nowrap">${c('redis-cli -3')}</span>). Most libraries still default to RESP2, and mixing versions in a fleet is completely fine.`, 'xanh')
)}`,
  },

  {
    t: 'What RESP3 adds: four practical upgrades',
    body: `${icards([
      [
        iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M3 10h18M3 15h18"/>', '#336791'),
        'Maps are actually maps (%2\\r\\n)',
        `${c('HGETALL')} returns key-value pairs directly instead of a flat ${c('*4')} array — removes a whole class of pairing bugs.`,
      ],
      [
        iconSvg('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>', '#2f7d4f'),
        'Richer native types',
        `Real <b>double</b> (scores without string parsing), <b>boolean</b>, big number, verbatim string, and true <b>set</b> (${c('SMEMBERS')}).`,
      ],
      [
        iconSvg('<path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/>', '#e08a1e'),
        'Push messages (&gt;4\\r\\n)',
        'Pub/Sub messages arrive on the <b>same connection</b> — no dedicated subscribe-mode socket required.',
      ],
      [
        iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>', '#b85a2b'),
        'Client-side caching',
        `${c('CLIENT TRACKING ON')}: Redis pushes an invalidation message whenever a cached key changes (Chapter 6).`,
      ],
    ], 2, { fs: 20 })}
${box('When should you enable RESP3?', `Turn on ${c('HELLO 3')} when you want typed replies or client-side caching. Every command works identically on both versions — there is no urgency otherwise.`, 'lam')}`,
  },

  {
    t: 'Push frames & client-side caching',
    body: `${pushSvg()}
${box('Why push messages are the biggest practical win', 'A local cache with <b>correct invalidation</b> is normally the hardest part of caching. RESP3 push frames let Redis notify your client on the same socket whenever a tracked key changes (Chapter 6).', 'xanh')}`,
  },

  {
    t: 'Three protocol errors you will actually see',
    body: `${runRedis(
      `redis-cli LPUSH user:1042 x
redis-cli SET
printf 'GET\\r\\n' | nc -q1 localhost 6379
redis-cli SET big "$(head -c 600000000 /dev/zero | tr '\\0' 'a')" 2>&1 | tail -1`,
      `(error) WRONGTYPE Operation against a key holding the wrong kind of value
(error) ERR wrong number of arguments for 'set' command
-ERR wrong number of arguments for 'get' command
(error) ERR Protocol error: invalid bulk length`,
      { sm: true, hlOut: [1, 4] }
    )}
${cards([
  ['WRONGTYPE', 'Key exists and holds a different type. Almost always a <b>key-naming collision</b> — two features picked the same key (Chapter 2).'],
  ['ERR wrong number of args', `Arity is checked before execution from the command table. Often an unset shell var: ${c('SET key "$VAL"')} sends 2&nbsp;args.`],
  ['invalid bulk length', `Exceeds ${c('proto-max-bulk-len')} (<b>512&nbsp;MB</b>). Doesn’t belong in Redis — a single 512&nbsp;MB value blocks the server while copied.`],
], 3)}`,
  },

  {
    t: 'Error anatomy & the codes to know',
    body: `${errAnatomySvg()}
${bang(
  ['Code', 'Action', 'What it means in production'],
  [
    [c('WRONGTYPE'), 'Fix key bug', 'Key exists with a different data type (key-naming collision)'],
    [c('NOSCRIPT'), 'Reload script', 'Cached Lua script SHA is missing — send the script body'],
    [c('OOM'), 'Alert / evict', 'Memory limit reached — Redis refuses write commands'],
    [c('MOVED'), 'Follow slot', 'Redis Cluster slot moved to another node'],
    [c('LOADING'), '<b class="xanh">Retry (transient)</b>', 'Server still loading dataset from disk after a restart'],
    [`${c('READONLY')} / ${c('MASTERDOWN')}`, '<b class="xanh">Retry (transient)</b>', 'Write hit a replica / primary unavailable during failover (Ch 11)'],
  ],
  { co: 18, crit: true, hl: [4, 5] }
)}`,
  },

  {
    t: 'Pitfall: matching error text & failing on restarts',
    body: `${vsd(
      `${js(`if (err.message ===
  'WRONGTYPE Operation against a key ' +
  'holding the wrong kind of value') {
  handleWrongType();
}
// LOADING / READONLY -> fail request`, { sm: true })}
<ul style="font-size:19px;margin-top:8px">
<li>A Redis version bump rewords the sentence → handler silently stops firing</li>
<li>Failing fast on ${c('LOADING')} / ${c('READONLY')} turns a routine restart into an outage</li>
</ul>`,
      `${js(`const code = err.message.split(' ')[0];
if (code === 'WRONGTYPE') {
  handleWrongType();
} else if (code === 'LOADING' ||
           code === 'READONLY') {
  retryWithBackoff();
}`, { sm: true })}
<ul style="font-size:19px;margin-top:8px">
<li><b>First word</b> (${c('WRONGTYPE')}, ${c('OOM')}, ${c('MOVED')}…) is the stable contract</li>
<li><b>Retry</b> transient startup &amp; failover codes instead of crashing</li>
</ul>`,
      '✗ Wrong — fragile &amp; causes outages',
      '✓ Right — match code &amp; retry transient'
    )}
${box('Correctness, not just debugging', `${c('LOADING')} = server still reading dataset from disk after restart; ${c('READONLY')} = write hit a replica right after failover. Both are temporary — always retry them (Chapter 11).`, 'do2')}`,
  },

  {
    t: 'Speaking RESP over TLS',
    body: `${zm(runRedis(
      `openssl s_client -connect redis.example.com:6380 -quiet 2>/dev/null <<'EOF'
PING
INFO server
EOF`,
      `+PONG
$3129
# Server
redis_version:7.4.1
redis_mode:standalone
tcp_port:6380`,
      { sm: true, title: 'terminal · openssl s_client → :6380 (TLS)', hlOut: [1, 2, 6] }
    ), 0.94)}
${tlsStackSvg()}
${box('Same protocol, encrypted pipe', `That is all ${c('--tls')} does in ${c('redis-cli')}: enabling TLS changes nothing about RESP syntax, commands, or replies — only the transport layer (Chapter 10).`, 'xanh')}`,
  },

  {
    t: 'Practice: speak RESP by hand',
    body: `<p style="font-size:21px;margin:0">Decode five raw RESP2 replies, encode ${c('GET greeting')} as a real client, and explain ${c('STRLEN user:1 = 7')}:</p>
${bang(
  ['Raw wire bytes', 'RESP2 type', 'Decoded value / meaning'],
  [
    [c('+PONG\\r\\n'), 'Simple string (+)', `Status reply ${c('"PONG"')}`],
    [c('-WRONGTYPE …\\r\\n'), 'Error (-)', `Error code ${c('WRONGTYPE')} + human message`],
    [c(':0\\r\\n'), 'Integer (:)', `Integer ${c('0')} (also boolean false in RESP2, e.g. ${c('LLEN nolist')})`],
    [c('$-1\\r\\n'), 'Bulk string ($)', `${c('nil')} — key does not exist`],
    [c('*2\\r\\n$3\\r\\nfoo\\r\\n$3\\r\\nbar\\r\\n'), 'Array (*)', `2-element list ${c('["foo", "bar"]')}`],
  ],
  { co: 18, crit: true }
)}
${two(
  box('Encode GET greeting', `${c('*2\\r\\n$3\\r\\nGET\\r\\n$8\\r\\ngreeting\\r\\n')}<br>2-element array: 3-byte command + 8-byte key.`, 'lam'),
  box('Why STRLEN = 7 for "Cường"?', `5 chars, 7 UTF-8 bytes in the lesson run — RESP and ${c('STRLEN')} count raw <b>bytes</b>, not chars.`, 'xanh')
)}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why is RESP both <b>binary-safe</b> and cheap to parse without scanning or escaping?</li>
<li>What format does a real client send for every command — and what are two wins of <b>RESP3</b> (${c('HELLO 3')})?</li>
<li>Why must client code match the <b>first word</b> of an error, and which two error codes should you <b>retry</b>?</li>
</ol>
${box('Answers', `<b>1)</b> Length-prefixed framing gives the exact byte count up front, and a 1-byte ${c('switch')} picks the type — no scanning or escaping. <b>2)</b> An array of bulk strings (${c('*N')} of ${c('$M')}); RESP3 adds true maps (${c('%2')}) and same-connection push frames (${c('>4')}) for client-side caching. <b>3)</b> Only the first word (${c('WRONGTYPE')}, ${c('OOM')}…) is stable; retry ${c('LOADING')} and ${c('READONLY')}.`, 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `<ul style="font-size:21px">
<li><b>Length-prefixed &amp; binary-safe</b>: trivial 1-byte ${c('switch')} parser, carries a JPEG or UTF-8 untouched, and counts <b>bytes</b> (${c('STRLEN')})</li>
<li><b>Asymmetric wire format</b>: every command is an array of bulk strings (${c('*N')} of ${c('$M')}); replies use the five RESP2 types (${c('+ - : $ *')})</li>
<li><b>RESP3 (${c('HELLO 3')}) &amp; TLS</b>: opt-in per connection for maps (${c('%')}), richer types, push frames (${c('>')}), and client-side caching; ${c('--tls')} wraps the same frames</li>
<li><b>Error contract</b>: match the first word (${c('WRONGTYPE')}, ${c('NOSCRIPT')}, ${c('OOM')}, ${c('MOVED')}…); retry transient ${c('LOADING')} and ${c('READONLY')}</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:19px">
${kw('RESP2', '5 types since 2009')}${kw('Bulk string', 'byte-counted, binary-safe')}${kw('Length-prefixed', 'no scan, no escape')}${kw('RESP3', 'HELLO 3 · maps &amp; push')}${kw('Error code', 'stable first word')}${kw('STRLEN', 'counts UTF-8 bytes')}
</div>
${two(
  box('Practice on Code Lab', `Send commands with ${c('nc')} and decode raw replies at <b>cuongthai.com/code-lab/redis</b>`, 'lam'),
  box('Specs &amp; connected lesson', 'Official RESP spec &amp; client-side caching on <b>redis.io</b> · Connected: <b>Node.js 12.1</b> (round trips measured)', 'xanh')
)}`,
  },
]);
