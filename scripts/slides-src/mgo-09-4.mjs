/**
 * mgo-09-4 — MongoDB · Chapter 9 · Lesson 9.4 "Encryption, field-level encryption and auditing" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0 lab — mọi lệnh, lỗi và output đều lấy từ bài nguồn).
 */
import { lamDeck, js, term, runMongo, bang, two, cot, box, icards, iconSvg, kw, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-09-4',
  code: 'MGO 9.4',
  title: 'Encryption, field-level encryption and auditing',
  sub: 'At rest · in transit (TLS) · in use (CSFLE & QE) · auditing',
};

/* SVG 1 (Slide 3): Hình ảnh đời thường — 4 tầng bảo vệ của một lá thư. */
const letterSvg = () => `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">
  <defs><marker id="al" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- 1. Locked mailbox -->
  <rect x="2" y="6" width="254" height="274" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <path d="M96,88 L96,48 A33,33 0 0,1 162,48 L162,88 Z" fill="#fff" stroke="#336791" stroke-width="3"/>
  <rect x="114" y="88" width="30" height="16" fill="#336791"/>
  <rect x="148" y="62" width="26" height="22" rx="4" fill="#e08a1e" stroke="#b85a2b" stroke-width="2"/>
  <path d="M154,62 L154,54 A7,7 0 0,1 168,54 L168,62" fill="none" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="129" y="134" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Locked mailbox</text>
  <rect x="64" y="146" width="130" height="26" rx="13" fill="#336791"/>
  <text x="129" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">AT REST</text>
  <text x="129" y="200" text-anchor="middle" font-size="17" fill="#555">Protects the letter</text>
  <text x="129" y="223" text-anchor="middle" font-size="17" fill="#555">sitting in the box</text>
  <text x="129" y="258" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">→ Disk &amp; backup enc.</text>

  <!-- 2. Sealed envelope -->
  <line x1="258" y1="143" x2="278" y2="143" stroke="#b85a2b" stroke-width="3" marker-end="url(#al)"/>
  <rect x="284" y="6" width="254" height="274" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="361" y="38" width="100" height="64" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="3"/>
  <path d="M363,40 L411,76 L459,40" fill="none" stroke="#e08a1e" stroke-width="3"/>
  <circle cx="411" cy="74" r="10" fill="#c0392b"/>
  <text x="411" y="134" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. Sealed envelope</text>
  <rect x="342" y="146" width="138" height="26" rx="13" fill="#e08a1e"/>
  <text x="411" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">IN TRANSIT</text>
  <text x="411" y="200" text-anchor="middle" font-size="17" fill="#555">Protects the letter</text>
  <text x="411" y="223" text-anchor="middle" font-size="17" fill="#555">in the postman's bag</text>
  <text x="411" y="258" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">→ TLS on the wire</text>

  <!-- 3. Secret cipher -->
  <line x1="540" y1="143" x2="560" y2="143" stroke="#b85a2b" stroke-width="3" marker-end="url(#al)"/>
  <rect x="566" y="6" width="254" height="274" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="646" y="30" width="66" height="76" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <line x1="658" y1="50" x2="700" y2="50" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4"/>
  <line x1="658" y1="66" x2="692" y2="66" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="4 5"/>
  <line x1="658" y1="82" x2="698" y2="82" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="8 4"/>
  <circle cx="722" cy="84" r="14" fill="#e08a1e" stroke="#b85a2b" stroke-width="2.5"/>
  <line x1="734" y1="84" x2="754" y2="84" stroke="#b85a2b" stroke-width="4"/><line x1="748" y1="84" x2="748" y2="93" stroke="#b85a2b" stroke-width="3"/>
  <text x="693" y="134" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. Secret cipher</text>
  <rect x="615" y="146" width="156" height="26" rx="13" fill="#2f7d4f"/>
  <text x="693" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">IN USE (CSFLE)</text>
  <text x="693" y="200" text-anchor="middle" font-size="17" fill="#555">Safe even if the box,</text>
  <text x="693" y="223" text-anchor="middle" font-size="17" fill="#555">bag &amp; office are stolen</text>
  <text x="693" y="258" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">→ Field-level enc.</text>

  <!-- 4. Post-office logbook -->
  <line x1="822" y1="143" x2="842" y2="143" stroke="#b85a2b" stroke-width="3" marker-end="url(#al)"/>
  <rect x="848" y="6" width="260" height="274" rx="14" fill="#faf5f0" stroke="#b85a2b" stroke-width="2.5"/>
  <rect x="930" y="34" width="48" height="68" rx="4" fill="#fff" stroke="#b85a2b" stroke-width="2.5"/>
  <rect x="978" y="34" width="48" height="68" rx="4" fill="#fff" stroke="#b85a2b" stroke-width="2.5"/>
  <line x1="940" y1="54" x2="968" y2="54" stroke="#b85a2b" stroke-width="2.5"/><line x1="940" y1="70" x2="968" y2="70" stroke="#b85a2b" stroke-width="2.5"/>
  <path d="M990,70 L999,80 L1016,58" fill="none" stroke="#2f7d4f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="978" y="134" text-anchor="middle" font-size="20" font-weight="800" fill="#7a3d12">4. Office logbook</text>
  <rect x="913" y="146" width="130" height="26" rx="13" fill="#b85a2b"/>
  <text x="978" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">AUDITING</text>
  <text x="978" y="200" text-anchor="middle" font-size="17" fill="#555">"Who signed for</text>
  <text x="978" y="223" text-anchor="middle" font-size="17" fill="#555">what, and when?"</text>
  <text x="978" y="258" text-anchor="middle" font-size="16" font-weight="700" fill="#7a3d12">→ Profiler, logs, app</text>
</svg>`;

/* SVG 2 (Slide 4): Ba nơi dữ liệu nằm vs hàng rào Authentication. */
const threePlacesSvg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <rect x="10" y="6" width="1090" height="64" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="555" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Authentication (Lesson 9.2) ONLY checks who may ask mongod</text>
  <text x="555" y="58" text-anchor="middle" font-size="17" fill="#555">It does NOT protect files copied off disk, packets sniffed on the wire, or DBAs who already have read access.</text>

  <!-- Col 1: At rest -->
  <rect x="10" y="92" width="346" height="240" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="183" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">1. At rest</text>
  <text x="183" y="156" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">Disk files &amp; backups</text>
  <text x="32" y="196" font-size="17" fill="#404040">• WiredTiger .wt files in /data/db</text>
  <text x="32" y="224" font-size="17" fill="#404040">• VM snapshots &amp; Docker volumes</text>
  <text x="32" y="252" font-size="17" fill="#404040">• Plaintext mongodump BSON</text>
  <rect x="28" y="276" width="310" height="40" rx="8" fill="#336791"/>
  <text x="183" y="302" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">Lock: Disk &amp; backup encryption</text>

  <!-- Col 2: In transit -->
  <rect x="382" y="92" width="346" height="240" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">2. In transit</text>
  <text x="555" y="156" text-anchor="middle" font-size="18" font-weight="700" fill="#e08a1e">Bytes on the network</text>
  <text x="404" y="196" font-size="17" fill="#404040">• Café Wi-Fi or compromised LAN</text>
  <text x="404" y="224" font-size="17" fill="#404040">• Misconfigured cloud subnet</text>
  <text x="404" y="252" font-size="17" fill="#404040">• SCRAM hides password, not data</text>
  <rect x="400" y="276" width="310" height="40" rx="8" fill="#e08a1e"/>
  <text x="555" y="302" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">Lock: TLS (requireTLS + CA)</text>

  <!-- Col 3: In use -->
  <rect x="754" y="92" width="346" height="240" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="927" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">3. In use</text>
  <text x="927" y="156" text-anchor="middle" font-size="18" font-weight="700" fill="#2f7d4f">Inside the database</text>
  <text x="776" y="196" font-size="17" fill="#404040">• DBA or support with read role</text>
  <text x="776" y="224" font-size="17" fill="#404040">• Stolen API credentials</text>
  <text x="776" y="252" font-size="17" fill="#404040">• Backup restored on test server</text>
  <rect x="772" y="276" width="310" height="40" rx="8" fill="#2f7d4f"/>
  <text x="927" y="302" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">Lock: CSFLE / Queryable Enc.</text>
</svg>`;

/* SVG 3 (Slide 5): Community plaintext .wt / dump vs Encryption at rest. */
const atRestSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="6" y="8" width="510" height="196" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="261" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">MongoDB Community (no built-in at-rest enc.)</text>
  <rect x="24" y="54" width="474" height="52" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="261" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">/data/db/collection-121-….wt</text>
  <text x="261" y="97" text-anchor="middle" font-size="16" fill="#666">Snappy compression (Lesson 1.4) ≠ encryption</text>
  <rect x="24" y="118" width="474" height="40" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="261" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#333">mongodump output = plaintext BSON</text>
  <text x="261" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Anyone with the disk or snapshot skips mongod auth</text>

  <line x1="522" y1="106" x2="578" y2="106" stroke="#2f7d4f" stroke-width="4" marker-end="url(#ar)"/>

  <rect x="590" y="8" width="514" height="196" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="847" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">How to lock data at rest</text>
  <rect x="608" y="54" width="478" height="52" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="847" y="76" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Enterprise &amp; Atlas (default ON in Atlas)</text>
  <text x="847" y="97" text-anchor="middle" font-size="16" fill="#555">Built-in WiredTiger encrypted storage engine + KMIP</text>
  <rect x="608" y="118" width="478" height="52" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="847" y="140" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Community: encrypt below the database</text>
  <text x="847" y="161" text-anchor="middle" font-size="16" fill="#555">LUKS / dm-crypt · EBS / Persistent Disk · BitLocker</text>
  <text x="847" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">+ encrypt every backup archive (Chapter 10)</text>
</svg>`;

/* SVG 4 (Slide 6): Proxy nghe lén trên đường truyền không TLS. */
const mitmWireSvg = () => `<svg viewBox="0 0 1110 162" width="1110" height="162" font-family="Arial">
  <defs><marker id="am" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="10" y="26" width="230" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="125" y="68" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">mongosh client</text>
  <text x="125" y="100" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">:47026 (no TLS)</text>

  <line x1="244" y1="66" x2="352" y2="66" stroke="#c0392b" stroke-width="3" marker-end="url(#am)"/>
  <line x1="354" y1="98" x2="246" y2="98" stroke="#c0392b" stroke-width="3" marker-end="url(#am)"/>
  <text x="299" y="54" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">plaintext</text>

  <rect x="360" y="10" width="390" height="140" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="555" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">s09-nghe-len.mjs (TCP proxy)</text>
  <text x="555" y="74" text-anchor="middle" font-size="17" fill="#404040">Forwards bytes &amp; prints readable text</text>
  <text x="555" y="102" text-anchor="middle" font-size="16" fill="#666">Same café Wi-Fi · LAN · cloud subnet</text>
  <text x="555" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Sees: insert · ctshop · 0901000001</text>

  <line x1="754" y1="66" x2="862" y2="66" stroke="#c0392b" stroke-width="3" marker-end="url(#am)"/>
  <line x1="864" y1="98" x2="756" y2="98" stroke="#c0392b" stroke-width="3" marker-end="url(#am)"/>
  <text x="809" y="54" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">plaintext</text>

  <rect x="870" y="26" width="230" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="985" y="68" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">mongod server</text>
  <text x="985" y="100" text-anchor="middle" font-size="17" fill="#555" font-family="Menlo,monospace">:47027 (plain)</text>
</svg>`;

/* SVG 5 (Slide 9): Bẫy tlsAllowInvalidCertificates=true. */
const fakeCertSvg = () => `<svg viewBox="0 0 1110 200" width="1110" height="200" font-family="Arial">
  <defs>
    <marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ag2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="34" width="240" height="130" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="130" y="74" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Your Client</text>
  <text x="130" y="106" text-anchor="middle" font-size="16" fill="#a52a1d" font-family="Menlo,monospace">tlsAllowInvalid</text>
  <text x="130" y="128" text-anchor="middle" font-size="16" fill="#a52a1d" font-family="Menlo,monospace">Certificates=true</text>
  <text x="130" y="152" text-anchor="middle" font-size="16" fill="#555">trusts ANY cert</text>

  <line x1="254" y1="84" x2="366" y2="84" stroke="#c0392b" stroke-width="3.5" marker-end="url(#ar2)"/>
  <line x1="368" y1="118" x2="256" y2="118" stroke="#c0392b" stroke-width="3.5" marker-end="url(#ar2)"/>
  <text x="311" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">TLS #1</text>
  <text x="311" y="144" text-anchor="middle" font-size="16" fill="#a52a1d">fake cert OK!</text>

  <rect x="374" y="14" width="362" height="172" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="555" y="50" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Attacker in the Middle</text>
  <text x="555" y="82" text-anchor="middle" font-size="17" fill="#333">1. Presents self-signed fake cert</text>
  <text x="555" y="110" text-anchor="middle" font-size="17" fill="#333">2. Decrypts &amp; reads every query</text>
  <text x="555" y="138" text-anchor="middle" font-size="17" fill="#333">3. Re-encrypts to real server</text>
  <text x="555" y="168" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Encrypted — to the WRONG party!</text>

  <line x1="740" y1="84" x2="852" y2="84" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#ag2)"/>
  <line x1="854" y1="118" x2="742" y2="118" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#ag2)"/>
  <text x="797" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">TLS #2</text>

  <rect x="860" y="34" width="240" height="130" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="980" y="84" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Real mongod</text>
  <text x="980" y="116" text-anchor="middle" font-size="17" fill="#555">valid server cert</text>
  <text x="980" y="142" text-anchor="middle" font-size="16" fill="#555">never notices MITM</text>
</svg>`;

/* SVG 6 (Slide 10): Kiến trúc CSFLE & Envelope Encryption (CMK / DEK / __keyVault). */
const csfleSvg = () => `<svg viewBox="0 0 1110 318" width="1110" height="318" font-family="Arial">
  <defs>
    <marker id="ac" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="acb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Left: Client / Driver -->
  <rect x="8" y="8" width="464" height="302" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="240" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">App + MongoDB Driver (trusted)</text>
  <rect x="26" y="54" width="428" height="86" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="240" y="80" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Plaintext before sending</text>
  <text x="240" y="106" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">{ ten: "An", sdt: "0901000001",</text>
  <text x="240" y="128" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">  cccd: "046203001234" }</text>
  <text x="240" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Driver encrypts sdt &amp; cccd with DEK</text>
  <rect x="26" y="186" width="428" height="106" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="240" y="216" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">KMS (AWS / Azure / GCP / KMIP)</text>
  <text x="240" y="244" text-anchor="middle" font-size="17" font-weight="700" fill="#333">CMK — Customer Master Key</text>
  <text x="240" y="272" text-anchor="middle" font-size="16" fill="#666">Never stored in MongoDB (lab uses 96-B local key)</text>

  <!-- Arrow between Client and Server -->
  <line x1="476" y1="104" x2="604" y2="104" stroke="#b85a2b" stroke-width="4" marker-end="url(#ac)"/>
  <text x="540" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Ciphertext</text>
  <text x="540" y="135" text-anchor="middle" font-size="16" fill="#555">Binary sub. 6</text>

  <line x1="606" y1="238" x2="478" y2="238" stroke="#336791" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#acb)"/>
  <text x="540" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Fetch DEK</text>
  <text x="540" y="266" text-anchor="middle" font-size="16" fill="#555">unwrap via CMK</text>

  <!-- Right: MongoDB Server -->
  <rect x="612" y="8" width="490" height="302" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="857" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">MongoDB Server (never sees plaintext PII)</text>
  <rect x="630" y="54" width="454" height="100" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="857" y="80" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Collection: ch9_pii.khach</text>
  <text x="857" y="106" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">ten: "An"   (plaintext)</text>
  <text x="857" y="132" text-anchor="middle" font-size="16" fill="#a52a1d" font-family="Menlo,monospace">sdt, cccd: Binary(6, …)  82 &amp; 98 B</text>

  <rect x="630" y="170" width="454" height="72" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="857" y="198" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Key Vault: ch9_kms.__keyVault</text>
  <text x="857" y="224" text-anchor="middle" font-size="16" fill="#555">DEKs stored here — already encrypted by CMK</text>

  <rect x="630" y="256" width="454" height="38" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="857" y="281" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">DBA · Support · Stolen backup ⇒ ciphertext only</text>
</svg>`;

/* SVG 7 (Slide 14): 3 nguồn kiểm toán trên MongoDB Community. */
const auditStackSvg = () => `<svg viewBox="0 0 1110 294" width="1110" height="294" font-family="Arial">
  <defs><marker id="aa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="295" y="4" width="520" height="62" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="32" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Community Auditing = 3 Combined Sources</text>
  <text x="555" y="55" text-anchor="middle" font-size="16" fill="#555">Replacing Enterprise/Atlas auditLog without changing editions</text>

  <line x1="390" y1="66" x2="180" y2="108" stroke="#b85a2b" stroke-width="3" marker-end="url(#aa)"/>
  <line x1="555" y1="66" x2="555" y2="108" stroke="#b85a2b" stroke-width="3" marker-end="url(#aa)"/>
  <line x1="720" y1="66" x2="930" y2="108" stroke="#b85a2b" stroke-width="3" marker-end="url(#aa)"/>

  <!-- 1. Filtered Profiler -->
  <rect x="8" y="114" width="346" height="174" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="181" y="146" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Filtered Profiler</text>
  <text x="181" y="174" text-anchor="middle" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">db.system.profile</text>
  <text x="26" y="206" font-size="16" fill="#404040">• Filter only remove &amp; update ops</text>
  <text x="26" y="232" font-size="16" fill="#404040">• Captures user, IP, appName, query</text>
  <text x="26" y="258" font-size="16" fill="#a52a1d">• Capped 1 MiB — copy off-box</text>

  <!-- 2. mongod Logs -->
  <rect x="382" y="114" width="346" height="174" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="146" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">2. mongod Auth Logs</text>
  <text x="555" y="174" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">Lesson 9.2 §5</text>
  <text x="400" y="206" font-size="16" fill="#404040">• Auth successes &amp; failures</text>
  <text x="400" y="232" font-size="16" fill="#404040">• Source client IP &amp; TLS handshake</text>
  <text x="400" y="258" font-size="16" fill="#1f6b40">• Ship to central log system</text>

  <!-- 3. App Audit Trail -->
  <rect x="756" y="114" width="346" height="174" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="929" y="146" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">3. App Audit Trail</text>
  <text x="929" y="174" text-anchor="middle" font-size="16" font-weight="700" fill="#7a3d12">Most useful in practice</text>
  <text x="774" y="206" font-size="16" fill="#404040">• Logs the END USER (not API role)</text>
  <text x="774" y="232" font-size="16" fill="#404040">• Before/after in same transaction</text>
  <text x="774" y="258" font-size="16" fill="#1f6b40">• API user gets insert-only rights</text>
</svg>`;

/* SVG 8 (Slide 17): Góc hacker — bản chép không ai trông. */
const unwatchedSvg = () => `<svg viewBox="0 0 1110 336" width="1110" height="336" font-family="Arial">
  <defs><marker id="au" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <!-- Hardened prod DB -->
  <rect x="10" y="64" width="286" height="208" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="153" y="106" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Production DB</text>
  <rect x="44" y="124" width="218" height="32" rx="16" fill="#2f7d4f"/>
  <text x="153" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Auth · RBAC · TLS · FW</text>
  <text x="153" y="190" text-anchor="middle" font-size="17" fill="#404040">Hardened &amp; watched.</text>
  <text x="153" y="218" text-anchor="middle" font-size="17" fill="#555">Many big leaks never</text>
  <text x="153" y="244" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">touch this server.</text>

  <!-- Branch arrows -->
  <path d="M298,136 C350,136 350,82 404,82" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#au)"/>
  <path d="M298,200 C350,200 350,254 404,254" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#au)"/>
  <text x="352" y="174" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">copies</text>

  <!-- 4 unwatched copies -->
  <rect x="412" y="12" width="330" height="142" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="577" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1. Open cloud bucket</text>
  <text x="577" y="80" text-anchor="middle" font-size="17" fill="#404040">Unencrypted backup archive</text>
  <text x="577" y="108" text-anchor="middle" font-size="16" fill="#666">DB authentication never runs here</text>
  <text x="577" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Fix: Encrypt backups + CSFLE</text>

  <rect x="770" y="12" width="330" height="142" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="935" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">2. Old VM snapshot</text>
  <text x="935" y="80" text-anchor="middle" font-size="17" fill="#404040">Raw /data/db/*.wt on disk</text>
  <text x="935" y="108" text-anchor="middle" font-size="16" fill="#666">Plaintext grep extracts customer PII</text>
  <text x="935" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Fix: Cloud disk encryption</text>

  <rect x="412" y="182" width="330" height="142" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="577" y="218" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">3. Dev laptop dump</text>
  <text x="577" y="250" text-anchor="middle" font-size="17" fill="#404040">mongodump = plaintext BSON</text>
  <text x="577" y="278" text-anchor="middle" font-size="16" fill="#666">Copied once to debug, forgotten</text>
  <text x="577" y="308" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Fix: No prod dumps + CSFLE</text>

  <rect x="770" y="182" width="330" height="142" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="935" y="218" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">4. Test server restore</text>
  <text x="935" y="250" text-anchor="middle" font-size="17" fill="#404040">Production data loaded for QA</text>
  <text x="935" y="278" text-anchor="middle" font-size="16" fill="#666">Broader access, weaker controls</text>
  <text x="935" y="308" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Fix: CSFLE (no prod CMK in QA)</text>
</svg>`;

/* Icon nét mảnh 24x24 cho icards (Slide 16). */
const icoUser = iconSvg('<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>', '#336791');
const icoTx = iconSvg('<rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#2f7d4f');
const icoShield = iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"/><path d="M9 12l2 2 4-4"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 9 — Security', bai: '9.4' }, [
  {
    cover: true,
    t: 'Encryption, field-level<br>encryption and auditing',
    sub: 'At rest · in transit (TLS) · in use (CSFLE &amp; QE) · auditing<br>Closing every place where authentication never runs.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
<ul>
<li><b>At rest</b>: why Community ${c('.wt')} files and ${c('mongodump')} are plaintext — and how to encrypt below the DB</li>
<li><b>In transit</b>: watching real unencrypted traffic via a TCP proxy, then configuring <b>TLS in MongoDB 8.0</b></li>
<li><b>TLS errors &amp; traps</b>: the 3 errors every team hits, and why ${c('tlsAllowInvalidCertificates=true')} breaks security</li>
<li><b>In use (CSFLE &amp; QE)</b>: hiding PII even from DBAs, envelope encryption (CMK/DEK), and <b>crypto-shredding</b></li>
<li><b>Auditing on Community</b>: combining filtered profiler, ${c('mongod')} logs, and an insert-only app audit trail</li>
</ul>
${box('Core rule of this lesson', `<b>Authentication is not encryption.</b> Auth only decides who may ask ${c('mongod')} — data also lives on disk, on the wire, and in backups.`, 'lam')}`,
  },

  {
    t: 'Everyday example first: a letter',
    body: `
${letterSvg()}
<p style="font-size:21px;margin:0">A letter can be read in <b>three places</b>: in the mailbox, in the postman's bag, or when opened at the destination — plus tracked in a post-office logbook.</p>
${box('Why all four layers matter', 'An envelope does not lock the mailbox, and a locked mailbox cannot stop a sorting clerk. <b>Field-level encryption</b> is a cipher only the intended reader knows; <b>auditing</b> proves who handled what.', 'lam')}`,
  },

  {
    t: 'Three places data lives — and one blind spot',
    body: `
${threePlacesSvg()}
${box('The fourth question every security review ends with', 'Even after locking disk, wire, and database, regulators and clients ask: <b>"Can you show who did what, and when?"</b> That is <b>auditing</b>.', 'xanh')}`,
  },

  {
    t: '1. At rest: what is inside the .wt file',
    body: `
${term(`$ F=$(docker exec mgo-lab mongosh --quiet ctshop \\
    --eval 'print(db.customers.stats().wiredTiger.uri.split(":").pop())')
$ docker exec mgo-lab sh -c "grep -a -o -E 'kh1@example[.]com|0946155540' /data/db/$F.wt | head -3"
kh1@example.com
0946155540`, { sm: true, hl: [4, 5], title: 'terminal · WiredTiger file collection-121-1918405699346693209.wt' })}
${atRestSvg()}
${box('Why authentication does not help', `Plain ${c('grep')} finds the customer email and phone inside ${c('/data/db')}. Anyone with the disk, VM snapshot, or Docker volume reads the data without ever talking to <b>mongod</b>.`, 'do2')}`,
  },

  {
    t: '2. In transit: what a man in the middle sees',
    body: `
${mitmWireSvg()}
${two(
  term(`$ node node/s09-nghe-len.mjs 47027 6 & sleep 0.5
# mongosh inserts { ten: "An", sdt: "0901000001" }
An
C→S admin.$cmd
C→S insert
C→S 0901000001
C→S ctshop
C→S filter
S→C 0901000001
S→C ctshop.khach`, { sm: true, hl: [5, 6, 9], title: 'terminal · proxy capture (no TLS)' }),
  cot(
    box('Readable in both directions', `<span style="font-size:19px">Without TLS, the wire protocol carries ${c('insert')}, database ${c('ctshop')}, the filter, and phone ${c('0901000001')} in clear text.</span>`, 'do2'),
    box('What about SCRAM auth?', `<span style="font-size:19px">SCRAM (Lesson 9.2) sends a salted proof — password appears <b>0 times</b> on the wire, <b>but</b> every query and document after login is plaintext.</span>`, 'lam')
  ),
  'r64'
)}`,
  },

  {
    t: '3. Turning on TLS in MongoDB 8.0',
    body: two(
      cot(
        term(`$ bash tls/tao-chung-chi.sh
subject=CN=mgo-tls
issuer=CN=CT Shop Lab CA
X509v3 Subject Alternative Name:
  DNS:localhost, DNS:mgo-tls,
  IP Address:127.0.0.1`, { sm: true, hl: [5, 6], title: 'terminal · internal CA & SAN cert' }),
        box('SAN = Subject Alternative Name', `<span style="font-size:19px">Lists the exact hostnames &amp; IPs clients may dial. Clients check the host they connect to is listed here.</span>`, 'lam'),
        box('Certificate files', `<span style="font-size:19px">${c('tls/tao-chung-chi.sh')} creates ${c('ca.pem')} (internal CA) and ${c('may-chu.pem')} (server cert + key).</span>`, '')
      ),
      cot(
        term(`# 1) Only --tlsCertificateKeyFile (FAILS in 8.0):
"errmsg":"The use of TLS without specifying a chain
 of trust is no longer supported. See ...
 SERVER-72839 for details."

# 2) Working MongoDB 8.0 TLS server flags:
mongod --bind_ip_all --tlsMode requireTLS \\
  --tlsCertificateKeyFile /tls/may-chu.pem \\
  --tlsCAFile /tls/ca.pem \\
  --tlsAllowConnectionsWithoutCertificates`, { sm: true, hl: [2, 9, 10], title: 'terminal · mongod 8.0 TLS startup' }),
        box('Why the last flag is needed', `<span style="font-size:19px">Setting ${c('--tlsCAFile')} enables <b>mutual TLS</b> by default (requiring client certs). Add ${c('--tlsAllowConnectionsWithoutCertificates')} for password logins, or issue x.509 certs for services (Lesson 9.2).</span>`, 'xanh')
      ),
      'r46'
    ),
  },

  {
    t: 'Three TLS errors you will meet — and the fix',
    body: `
${bang(
  ['Client setup', 'Exact error / lab result', 'Cause &amp; fix'],
  [
    [`No ${c('--tls')} flag`, c('connection <monitor> to 127.0.0.1:47028 closed'), `Server runs ${c('requireTLS')} → add ${c('--tls')}`],
    [`${c('--tls')}, no CA file`, c('self-signed certificate in certificate chain'), `Client does not trust lab CA → pass ${c('--tlsCAFile')}`],
    ['Wrong hostname', c("Hostname/IP does not match certificate's altnames"), `${c('localhost.localdomain')} not in SAN → dial listed host`],
    [`${c('--tls')} + CA + SAN`, 'Returns <b>An</b> · proxy sees <b>0 readable bytes</b>', 'Identity verified + wire fully encrypted'],
  ],
  { crit: true, co: 18, hl: [3] }
)}
${term(`$ mongosh --quiet "mongodb://127.0.0.1:47028/ctshop" --eval 1
MongoServerSelectionError: connection <monitor> to 127.0.0.1:47028 closed
$ mongosh --quiet "mongodb://127.0.0.1:47028/ctshop" --tls --eval 1
MongoNetworkError: self-signed certificate in certificate chain
$ mongosh --quiet "mongodb://localhost.localdomain:47028/ctshop" --tls --tlsCAFile /tls/ca.pem --eval 1
MongoServerSelectionError: Hostname/IP does not match certificate's altnames: Host: localhost.localdomain...`, { sm: true, hl: [2, 4, 6], title: 'terminal · three real mongosh TLS errors (MongoDB 8.0)' })}`,
  },

  {
    t: 'Trap: tlsAllowInvalidCertificates=true',
    body: `
${fakeCertSvg()}
${vsd(
  `<p style="font-size:19px;margin:0">Adding ${c('tlsAllowInvalidCertificates=true')} to silence the self-signed error.</p>
<ul style="font-size:19px;margin:8px 0 0">
<li>Accepts <b>any</b> certificate — including a fake cert from an attacker on the network</li>
<li>Traffic is encrypted, <b>straight to the attacker</b></li>
</ul>`,
  `<p style="font-size:19px;margin:0">Verify both the CA and the certificate SAN.</p>
<ul style="font-size:19px;margin:8px 0 0">
<li>Give clients the real CA (${c('--tlsCAFile')} / ${c('tlsCAFile')}) and dial a listed SAN host</li>
<li>On <b>Atlas</b>, a public CA is already trusted by every OS, so ${c('mongodb+srv://')} needs no extra file</li>
</ul>`,
  '✗ Wrong — "just make it connect"',
  '✓ Right — verify identity + encrypt'
)}`,
  },

  {
    t: '4. In use: Client-side field encryption',
    body: `
<p style="font-size:21px;margin:0">TLS &amp; disk encryption stop outsiders — <b>not</b> DBAs, support staff, stolen API keys, or test restores (<b>CSFLE</b>).</p>
${csfleSvg()}
${box('Envelope encryption (CMK → DEK → field)', `The <b>CMK</b> lives in a KMS and encrypts <b>DEKs</b> stored in ${c('__keyVault')}. You can rotate the CMK without re-encrypting every document.`, 'lam')}`,
  },

  {
    t: 'Explicit CSFLE in Node.js (runs on Community)',
    body: `
${js(`// From _demo/csfle/ma-hoa.mjs — explicit CSFLE (works on Community)
const kms = { local: { key: randomBytes(96) } };   // lab only — prod: AWS/Azure/GCP KMS or KMIP
const ce = new ClientEncryption(client, { keyVaultNamespace: 'ch9_kms.__keyVault', kmsProviders: kms });
const dek = await ce.createDataKey('local', { keyAltNames: ['khach-pii'] });

const XD = 'AEAD_AES_256_CBC_HMAC_SHA_512-Deterministic';   // same input => same ciphertext
const NN = 'AEAD_AES_256_CBC_HMAC_SHA_512-Random';          // new ciphertext every time
await kh.insertOne({ _id: 1, ten: 'An',
  sdt:  await ce.encrypt('0901000001',   { keyId: dek, algorithm: XD }),
  cccd: await ce.encrypt('046203001234', { keyId: dek, algorithm: NN }) });

// Key-holding client auto-decrypts on read (bypassAutoEncryption keeps writes explicit)
const coKhoa = new MongoClient(URI, { autoEncryption: {
  keyVaultNamespace: 'ch9_kms.__keyVault', kmsProviders: kms, bypassAutoEncryption: true } });`, { sm: true, hl: [2, 6, 7, 14] })}
${two(
  box('Explicit vs Automatic', `<b>Explicit</b> ${c('ce.encrypt()')} works on <b>Community</b>. <b>Automatic</b> encryption driven by a JSON schema requires Enterprise or Atlas.`, 'lam'),
  box('Lab vs Production CMK', `A 96-byte ${c('local')} key in memory is strictly for labs. In production, keep the CMK in AWS, Azure, GCP KMS, or KMIP.`, 'do2')
)}`,
  },

  {
    t: 'Server view vs key-holder view',
    body: `
${term(`$ docker exec mgo-lab mongosh --quiet ch9_pii --eval 'db.khach.findOne({ _id: 1 })'
{
  _id: 1,
  ten: 'An',
  sdt: Binary.createFromBase64('AbzHAiXDxEn8gohTWJ1poOUCVIipzbQzLefpnWvPpmguov3AI5gtRFwd…', 6),
  cccd: Binary.createFromBase64('ArzHAiXDxEn8gohTWJ1poOUCHlE/CO1FwjZjCWeALYbblABSbdouAGlp…', 6)
}`, { sm: true, hl: [5, 6], title: 'terminal · mongosh (normal client / DBA view)' })}
${bang(
  ['Lab check', 'Measured real output (node ma-hoa.mjs)'],
  [
    ['1. Normal client / DBA / backup', `${c('sdt')} = Binary subtype 6 (<b>82 bytes</b>) · ${c('cccd')} = <b>98 bytes</b> · plaintext find ${c('{ sdt: "0901000001" }')} ⇒ <b>0</b>`],
    ['2. Client with key', `Finds by encrypted ${c('sdt')} ⇒ auto-decrypts ${c("{ _id: 2, ten: 'Bình', sdt: '0901000002', cccd: '046203005678' }")}`],
    ['3. Encrypt same value twice', 'Deterministic identical: <b>true</b> · Random identical: <b>false</b>'],
    ['4. Wrong / lost CMK', `${c('MongoCryptError: HMAC validation failure')} — losing CMK = losing data`],
    ['5. Delete DEK from vault', c('MongoCryptError: not all keys requested were satisfied')],
  ],
  { crit: true, co: 18, hl: [1] }
)}`,
  },

  {
    t: 'Deterministic, Random, QE & crypto-shredding',
    body: `
${bang(
  ['Scheme', 'Ciphertext', 'Supported queries', 'Use when &amp; notes'],
  [
    ['Deterministic<br>(CSFLE)', 'Same input ⇒<br>same bytes', `Equality (${c('=')}) only`, 'Phone, email — <b>leaks</b> which rows share a value'],
    ['Random<br>(CSFLE)', 'New bytes<br>every time', 'None (no queries)', 'CCCD, health notes, bank numbers you never search'],
    ['Queryable<br>Encryption', 'Randomized +<br>encrypted index', 'Equality, range (+ prefix,<br>suffix, substring in newer ver.)', 'Newer scheme — design for it when encrypted search is required'],
  ],
  { crit: true, co: 19, hl: [2] }
)}
${two(
  box('Crypto-shredding ("right to be forgotten")', `Encrypt each customer's data with their own <b>DEK</b>. To honor a deletion request — even across immutable backups — <b>delete that DEK</b>. Every copy in every backup becomes unreadable instantly.`, 'xanh'),
  box('The real cost of field encryption', `<ul style="margin:4px 0 0;font-size:19px"><li><b>No sorting</b> and no arbitrary aggregation on encrypted fields</li><li><b>Bigger documents</b> (82–98 bytes per short string)</li><li>Lose the <b>CMK</b> ⇒ lose the data permanently</li></ul>`, 'do2')
)}`,
  },

  {
    t: '5. Auditing: Community vs Enterprise',
    body: `
${term(`$ docker run --rm --network none mongo:8.0 mongod --auditDestination file \\
    --auditFormat JSON --auditPath /tmp/a.json 2>&1 | head -1
Error parsing command line: unrecognised option '--auditDestination'`, { sm: true, hl: [3], title: 'terminal · MongoDB 8.0 Community' })}
<p style="font-size:21px;margin:0">Built-in ${c('auditLog')} is <b>Enterprise / Atlas only</b>. On Community, combine three cheaper sources:</p>
${auditStackSvg()}`,
  },

  {
    t: 'Community auditing (1): filtered profiler',
    body: `
${runMongo(
  `// 1) Profile only remove & update   2) API deletes 2 orders (deletedCount: 2)
db.setProfilingLevel(2, { filter: { op: { $in: ['remove', 'update'] } } });
db.orders.deleteMany({ _id: { $gte: 2 } });
// 3) Admin queries db.system.profile
db.system.profile.find({ op: 'remove' },
  { _id: 0, ts: 1, ns: 1, 'command.q': 1, ndeleted: 1, user: 1, client: 1, appName: 1 }).toArray();`,
  `[ { ns: 'ctshop.orders', command: { q: { _id: { '$gte': 2 } } }, ndeleted: 2,
    ts: ISODate('2026-11-24T04:13:31.024Z'), client: '127.0.0.1',
    appName: 'mongosh 2.14.3', user: 'ctshopApi@ctshop' } ]
quantri> db.system.profile.stats().capped + ' · ' + db.system.profile.stats().maxSize + ' byte'
true · 1048576 byte`,
  { hl: [2], hlOut: [1, 3, 5], title: 'mongosh · ctshop (MongoDB 8.0)' }
)}
${two(
  box('What you get', `Authenticated DB user (${c('ctshopApi@ctshop')}), client IP, ${c('appName')}, exact query filter, and ${c('ndeleted: 2')}.`, 'xanh'),
  box('Two real limits', `${c('system.profile')} is a <b>1 MiB capped collection</b> (old entries roll off) and adds <b>one write per matched op</b>. Keep the filter narrow and copy entries elsewhere for history.`, 'do2')
)}`,
  },

  {
    t: 'Community auditing (2): app audit trail',
    body: `
${js(`// Business audit trail — works on EVERY MongoDB edition
// Records: who (end user), action, target object, timestamp, before/after, IP
async function ghiVet(session, { ai, viec, doiTuong, truoc, sau, ip }) {
  await db.collection('nhatKyKiemToan').insertOne(
    { luc: new Date(), ai, viec, doiTuong, truoc, sau, ip },
    { session }   // same transaction as the main write (Lesson 6.2): both or neither
  );
}
// Grant API DB user INSERT-ONLY on nhatKyKiemToan (no update/remove)`, { sm: true, hl: [6, 9] })}
${icards([
  [icoUser, 'End-user identity', `The profiler only sees ${c('ctshopApi')}. The app trail records <b>which person</b> triggered the action — plus before &amp; after values.`],
  [icoTx, 'Same transaction', `Passing ${c('{ session }')} binds the audit entry to the business write (Lesson 6.2): both commit together or neither does.`],
  [icoShield, 'Insert-only API role', `No ${c('update')} or ${c('remove')} on ${c('nhatKyKiemToan')} — even a compromised API cannot erase its own tracks.`],
], 3, { fs: 18 })}`,
  },

  {
    t: "Attacker's view: the copy nobody watches",
    body: `
${unwatchedSvg()}
${box('Defense in depth', `<b>Disk &amp; backup encryption</b> protects stolen media · <b>CSFLE</b> protects sensitive fields even inside a leaked backup · <b>Audit trails</b> answer the first question regulators and customers ask: <i>"which records did they read?"</i>`, 'xanh')}`,
  },

  {
    t: 'On the job: passing a security questionnaire',
    body: `
<p style="font-size:21px;margin:0">Foreign clients (Japan, Europe, US) ask four standard questions before go-live — answer with <b>evidence</b>:</p>
${bang(
  ['Client question', 'Your control', 'Evidence you can show'],
  [
    ['Encrypted in transit?', `${c('requireTLS')} + trusted CA + valid SAN`, `Log line: ${c('"Ingress TLS handshake complete"')}`],
    ['Encrypted at rest?', 'Encrypted cloud disks (EBS/PD/LUKS) + encrypted backups', 'Cloud disk &amp; backup encryption settings / IaC'],
    ['Personal data fields?', 'CSFLE for CCCD &amp; bank numbers; CMK in cloud KMS', `Stored doc with ${c('Binary subtype 6')} + KMS key policy`],
    ['90-day access logs?', `Filtered profiler + ${c('mongod')} auth logs + app audit trail`, 'Central log system + documented 90-day retention policy'],
  ],
  { crit: true, co: 18 }
)}
${box('How projects fail audits', `Writing <b>"Yes"</b> on a questionnaire without reproducible evidence is how real outsourcing projects fail security reviews.`, 'do2')}`,
  },

  {
    t: 'Practice: audit design & encrypted search',
    body: `
${two(
  cot(
    box('Task A — Searching a Random field', `<span style="font-size:19px">You add ${c('soTaiKhoan')} (bank account) encrypted with <b>Random</b> mode in ${c('ma-hoa.mjs')} and query by it. What happens, and how can you support search?</span>`, ''),
    box('Task B — CT Shop order audit trail', `<span style="font-size:19px">Design the audit trail for <b>"change order status"</b>: fields, indexes, retention policy, and API DB role.</span>`, 'lam')
  ),
  cot(
    box('Answer A', `<span style="font-size:19px">Returns <b>nothing</b> — Random yields new ciphertext every time. For search: use <b>Deterministic</b> (equality leakage), <b>Queryable Encryption</b>, or a keyed <b>HMAC</b> lookup field.</span>`, 'xanh'),
    js(`// Answer B — same tx; API role = insert-only
{ luc, ai: { userId, ten }, viec: 'doi-trang-thai',
  doiTuong: { loai: 'don', id },
  truoc: 'PAID', sau: 'SHIPPED', ip, requestId }
// Indexes: { 'doiTuong.id': 1, luc: -1 }
//          { 'ai.userId': 1, luc: -1 } · TTL / 1yr`, { sm: true, hl: [1, 5] })
  )
)}
${box('Bonus lab check (SCRAM without TLS)', `<span style="font-size:19px">Running the proxy on an auth container without TLS shows ${c('admin.quantri')}, ${c('saslStart')}/${c('SCRAM-SHA-256')} — password appears <b>0 times</b>, yet ${c('insert')} and phone number travel in clear. TLS is still mandatory.</span>`, 'lam')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li><i>"We enabled auth — is data encrypted?"</i> Explain using the <b>3 places</b>.</li>
<li>How do you honor <b>"right to be forgotten"</b> on immutable backups?</li>
<li>On <b>Community edition</b>, how do you prove who deleted an order?</li>
</ol>
${box('Answers', `<div style="display:flex;flex-direction:column;gap:8px;line-height:1.42">
<div><b>1) No</b> — auth only gates ${c('mongod')}; you still need <b>TLS</b> (in transit), <b>disk/backup encryption</b> (at rest), and <b>CSFLE / QE</b> (in use).</div>
<div><b>2) Crypto-shredding</b> — give each subject a unique <b>DEK</b>; delete that DEK and every copy across every backup turns unreadable.</div>
<div><b>3)</b> Combine <b>filtered profiler</b> (${c('remove')}/${c('update')}), ${c('mongod')} auth logs, and an <b>insert-only app audit trail</b> in the same transaction.</div>
</div>`, 'xanh')}`,
  },

  {
    t: 'Summary',
    body: `
<ul style="font-size:21px">
<li><b>Authentication ≠ encryption</b> — check all three places: disk, wire, and database</li>
<li><b>Community at rest</b>: ${c('.wt')} files and ${c('mongodump')} are plaintext → encrypt disks (LUKS/EBS) and backups</li>
<li><b>In transit</b>: ${c('requireTLS')} + ${c('--tlsCAFile')} + matching SAN; <b>never</b> ${c('tlsAllowInvalidCertificates')}</li>
<li><b>In use (CSFLE)</b>: for the few fields even DBAs must not read — Deterministic for ${c('=')}, Random otherwise; guard the CMK</li>
<li><b>Auditing on Community</b>: filtered profiler + ${c('mongod')} logs + insert-only application audit trail</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:19px">
${kw('At rest / In transit / In use')}
${kw('requireTLS · tlsCAFile · SAN')}
${kw('CSFLE · Binary subtype 6')}
${kw('CMK / DEK')}
${kw('Crypto-shredding')}
${kw('Queryable Encryption')}
${kw('auditLog vs profiler')}
</div>
${box('Up next — Chapter 10: Backup &amp; recovery', `Remember that ${c('mongodump')} writes plaintext BSON and backups are a top leak target. Chapter 10 covers safe backup, encryption, and verified restores.`, 'lam')}`,
  },
]);
