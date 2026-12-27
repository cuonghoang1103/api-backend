/**
 * mgo-02-6 — MongoDB · Chapter 2 · Lesson 2.6 "Sorting, Vietnamese collation and keyset pagination" (slide EN, kiểu FU).
 * Nguồn: content/courses/mongodb/s02-crud.mjs › mgo-2-6-sap-xep-phan-trang.
 * Mọi lệnh và output mongosh chép từ kết quả chạy thật trên MongoDB 8.0 trong bài web.
 */
import { lamDeck, mongosh, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-02-6',
  code: 'MGO 2.6',
  title: 'Sorting, Vietnamese collation & keyset pagination',
  sub: 'collation · strength · skip vs keyset · tie-breaker · cursor safety',
};

/* SVG 1: Sổ điểm danh (chữ Việt vs byte) & Danh bạ (skip vs kẹp sách). */
const everydaySvg = () => `<svg viewBox="0 0 1110 300" width="1110" height="300" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="8" width="538" height="284" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="277" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Class register: alphabet vs bytes</text>
  <text x="26" y="74" font-size="16" font-weight="700" fill="#1f6b40">Vietnamese alphabet (collation 'vi'):</text>
  <g font-size="18" font-weight="800" text-anchor="middle">
    <rect x="26" y="86" width="52" height="36" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="52" y="110" fill="#333">A</text>
    <rect x="86" y="86" width="52" height="36" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="112" y="110" fill="#333">Ă</text>
    <rect x="146" y="86" width="52" height="36" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="172" y="110" fill="#333">Â</text>
    <rect x="206" y="86" width="52" height="36" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="232" y="110" fill="#333">B</text>
    <rect x="266" y="86" width="52" height="36" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="292" y="110" fill="#333">C</text>
    <rect x="326" y="86" width="52" height="36" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="352" y="110" fill="#333">D</text>
    <rect x="386" y="86" width="54" height="36" rx="6" fill="#2f7d4f"/><text x="413" y="110" fill="#fff">Đ</text>
    <rect x="448" y="86" width="76" height="36" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="486" y="110" fill="#555">E …</text>
  </g>
  <text x="413" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Đặng right after D ✓</text>
  <text x="26" y="188" font-size="16" font-weight="700" fill="#c0392b">Default UTF-8 byte comparison:</text>
  <rect x="26" y="202" width="210" height="50" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="131" y="233" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">'Vũ' (V = 0x56)</text>
  <text x="262" y="234" text-anchor="middle" font-size="24" font-weight="800" fill="#c0392b">&lt;</text>
  <rect x="288" y="202" width="236" height="50" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="406" y="233" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">'Đặng' (U+0110)</text>
  <text x="277" y="276" text-anchor="middle" font-size="16" fill="#555">Bytes put Đặng and Đỗ at the very end, after Vũ</text>

  <rect x="564" y="8" width="538" height="284" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="833" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Phone book: skip vs bookmark</text>
  <text x="584" y="74" font-size="16" font-weight="700" fill="#c0392b">skip(5000) — count every entry from page 1:</text>
  <g font-size="16" font-weight="700" text-anchor="middle">
    <rect x="584" y="90" width="66" height="38" rx="6" fill="#fff" stroke="#c0392b" stroke-width="1.8"/><text x="617" y="115" fill="#555">p.1</text>
    <line x1="652" y1="109" x2="678" y2="109" stroke="#c0392b" stroke-width="2.2" marker-end="url(#arR)"/>
    <rect x="684" y="90" width="66" height="38" rx="6" fill="#fff" stroke="#c0392b" stroke-width="1.8"/><text x="717" y="115" fill="#555">p.2</text>
    <line x1="752" y1="109" x2="778" y2="109" stroke="#c0392b" stroke-width="2.2" marker-end="url(#arR)"/>
    <rect x="784" y="90" width="66" height="38" rx="6" fill="#fff" stroke="#c0392b" stroke-width="1.8"/><text x="817" y="115" fill="#555">p.3</text>
    <line x1="852" y1="109" x2="878" y2="109" stroke="#c0392b" stroke-width="2.2" marker-end="url(#arR)"/>
    <text x="902" y="115" font-size="20" fill="#c0392b">…</text>
    <line x1="924" y1="109" x2="964" y2="109" stroke="#c0392b" stroke-width="2.2" marker-end="url(#arR)"/>
    <rect x="970" y="90" width="110" height="38" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.2"/><text x="1025" y="115" fill="#a52a1d">p.5000</text>
  </g>
  <text x="833" y="152" text-anchor="middle" font-size="16" fill="#a52a1d">Walks every skipped entry on every request</text>
  <text x="584" y="188" font-size="16" font-weight="700" fill="#1f6b40">keyset — open straight to the bookmark:</text>
  <rect x="584" y="202" width="266" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="717" y="233" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">after "Nguyễn Văn Nam"</text>
  <line x1="854" y1="227" x2="962" y2="227" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>
  <text x="908" y="216" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">seek</text>
  <rect x="970" y="202" width="110" height="50" rx="8" fill="#2f7d4f"/>
  <text x="1025" y="233" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">p.5000 ✓</text>
  <text x="833" y="276" text-anchor="middle" font-size="16" fill="#555">Same cost on page 5,000 as on page 1</text>
</svg>`;

/* SVG 2: Ba phạm vi đặt collation + quy tắc khớp chỉ mục. */
const collationScopeSvg = () => `<svg viewBox="0 0 1110 230" width="1110" height="230" font-family="Arial">
  <defs>
    <marker id="csG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="csR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="8" width="500" height="62" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="26" y="34" font-size="18" font-weight="800" fill="#245077">1. Collection default</text>
  <text x="26" y="57" font-size="16" fill="#555">createCollection('customers', { collation })</text>

  <rect x="8" y="84" width="500" height="62" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="26" y="110" font-size="18" font-weight="800" fill="#b85a2b">2. Index level</text>
  <text x="26" y="133" font-size="16" fill="#555">Inherits collection default, or sets its own collation</text>

  <rect x="8" y="160" width="500" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="26" y="186" font-size="18" font-weight="800" fill="#1f6b40">3. Per query</text>
  <text x="26" y="209" font-size="16" fill="#555">.collation({ locale: 'vi', strength: 2 })</text>

  <rect x="536" y="8" width="566" height="214" rx="12" fill="#fafafa" stroke="#bfbfbf" stroke-width="2.2"/>
  <text x="819" y="39" text-anchor="middle" font-size="19" font-weight="800" fill="#336791">Index is used ONLY when collations match</text>

  <rect x="554" y="56" width="150" height="58" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="629" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Query</text>
  <text x="629" y="103" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">vi, s:2</text>
  <text x="724" y="92" text-anchor="middle" font-size="22" font-weight="800" fill="#2f7d4f">=</text>
  <rect x="744" y="56" width="150" height="58" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="819" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Index</text>
  <text x="819" y="103" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">vi, s:2</text>
  <line x1="898" y1="85" x2="932" y2="85" stroke="#2f7d4f" stroke-width="3" marker-end="url(#csG)"/>
  <rect x="938" y="56" width="148" height="58" rx="8" fill="#2f7d4f"/>
  <text x="1012" y="91" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">✓ Index used</text>

  <rect x="554" y="138" width="150" height="58" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="629" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Query</text>
  <text x="629" y="185" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">none</text>
  <text x="724" y="174" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">≠</text>
  <rect x="744" y="138" width="150" height="58" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="819" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Index</text>
  <text x="819" y="185" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">vi, s:2</text>
  <line x1="898" y1="167" x2="932" y2="167" stroke="#c0392b" stroke-width="3" marker-end="url(#csR)"/>
  <rect x="938" y="138" width="148" height="58" rx="8" fill="#c0392b"/>
  <text x="1012" y="173" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">✗ Ignored!</text>
</svg>`;

/* SVG 3: Biểu đồ thanh tỉ lệ totalKeysExamined (số đo thật trên 200.000 tài liệu). */
const skipChartSvg = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <text x="0" y="26" font-size="19" font-weight="800" fill="#262626">Index keys walked (totalKeysExamined) to return 20 documents from 200,000</text>
  <g font-size="18">
    <text x="218" y="72" text-anchor="end" font-weight="700" fill="#336791" font-family="Menlo,monospace">skip(0)</text>
    <rect x="234" y="52" width="6" height="28" rx="3" fill="#336791"/>
    <text x="252" y="72" fill="#404040">20 keys · 0 ms</text>

    <text x="218" y="120" text-anchor="end" font-weight="700" fill="#336791" font-family="Menlo,monospace">skip(1,000)</text>
    <rect x="234" y="100" width="12" height="28" rx="3" fill="#336791"/>
    <text x="258" y="120" fill="#404040">1,020 keys · 0 ms</text>

    <text x="218" y="168" text-anchor="end" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">skip(100,000)</text>
    <rect x="234" y="148" width="310" height="28" rx="4" fill="#e08a1e"/>
    <text x="556" y="168" font-weight="700" fill="#b85a2b">100,020 keys · 27 ms</text>

    <text x="218" y="216" text-anchor="end" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">skip(199,980)</text>
    <rect x="234" y="196" width="620" height="28" rx="4" fill="#c0392b"/>
    <text x="866" y="216" font-weight="800" fill="#c0392b">200,000 keys · 52 ms</text>

    <line x1="0" y1="244" x2="1110" y2="244" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="7 5"/>

    <text x="218" y="284" text-anchor="end" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">keyset &gt; 199960</text>
    <rect x="234" y="264" width="6" height="28" rx="3" fill="#2f7d4f"/>
    <text x="252" y="284" font-weight="800" fill="#1f6b40">20 keys · 0 ms  ← 10,000× fewer keys on the exact same last page!</text>
  </g>
</svg>`;

/* SVG 4: Trang bị xô khi chèn thêm với skip vs ổn định với keyset. */
const shiftSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <rect x="8" y="6" width="538" height="164" rx="10" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="277" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">skip(4): new doc #11 arrives between requests</text>
  <g font-size="16" font-weight="700" text-anchor="middle" font-family="Menlo,monospace">
    <text x="24" y="64" text-anchor="start" font-family="Arial" fill="#555">Page 1:</text>
    <rect x="96" y="42" width="52" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="122" y="63" fill="#333">#10</text>
    <rect x="156" y="42" width="52" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="182" y="63" fill="#333">#9</text>
    <rect x="216" y="42" width="52" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="242" y="63" fill="#333">#8</text>
    <rect x="276" y="42" width="52" height="32" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.2"/><text x="302" y="63" fill="#b85a2b">#7</text>

    <text x="24" y="116" text-anchor="start" font-family="Arial" fill="#555">Page 2:</text>
    <rect x="96" y="94" width="48" height="32" rx="6" fill="#f3f0ea" stroke="#999" stroke-width="1.5"/><text x="120" y="115" fill="#888">#11</text>
    <rect x="149" y="94" width="48" height="32" rx="6" fill="#f3f0ea" stroke="#999" stroke-width="1.5"/><text x="173" y="115" fill="#888">#10</text>
    <rect x="202" y="94" width="44" height="32" rx="6" fill="#f3f0ea" stroke="#999" stroke-width="1.5"/><text x="224" y="115" fill="#888">#9</text>
    <rect x="251" y="94" width="44" height="32" rx="6" fill="#f3f0ea" stroke="#999" stroke-width="1.5"/><text x="273" y="115" fill="#888">#8</text>
    <rect x="304" y="94" width="50" height="32" rx="6" fill="#c0392b"/><text x="329" y="115" fill="#fff">#7</text>
    <rect x="360" y="94" width="50" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="385" y="115" fill="#333">#6</text>
    <rect x="416" y="94" width="50" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="441" y="115" fill="#333">#5</text>
    <rect x="472" y="94" width="50" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="497" y="115" fill="#333">#4</text>
  </g>
  <text x="277" y="154" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">#7 shows up on Page 1 AND Page 2 (duplicate!)</text>

  <rect x="564" y="6" width="538" height="164" rx="10" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="833" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">keyset (_id &lt; 7): anchored to the last key</text>
  <g font-size="16" font-weight="700" text-anchor="middle" font-family="Menlo,monospace">
    <text x="580" y="64" text-anchor="start" font-family="Arial" fill="#555">Page 1:</text>
    <rect x="652" y="42" width="52" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="678" y="63" fill="#333">#10</text>
    <rect x="712" y="42" width="52" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="738" y="63" fill="#333">#9</text>
    <rect x="772" y="42" width="52" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/><text x="798" y="63" fill="#333">#8</text>
    <rect x="832" y="42" width="52" height="32" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.2"/><text x="858" y="63" fill="#b85a2b">#7</text>
    <text x="900" y="63" text-anchor="start" font-family="Arial" font-size="16" fill="#b85a2b">← cursor = 7</text>

    <text x="580" y="116" text-anchor="start" font-family="Arial" fill="#555">Page 2:</text>
    <rect x="652" y="94" width="52" height="32" rx="6" fill="#f3f0ea" stroke="#999" stroke-width="1.5"/><text x="678" y="115" fill="#888">#11</text>
    <text x="770" y="115" font-family="Arial" font-size="16" fill="#666">ignored →</text>
    <rect x="832" y="94" width="54" height="32" rx="6" fill="#2f7d4f"/><text x="859" y="115" fill="#fff">#6</text>
    <rect x="894" y="94" width="54" height="32" rx="6" fill="#2f7d4f"/><text x="921" y="115" fill="#fff">#5</text>
    <rect x="956" y="94" width="54" height="32" rx="6" fill="#2f7d4f"/><text x="983" y="115" fill="#fff">#4</text>
    <rect x="1018" y="94" width="54" height="32" rx="6" fill="#2f7d4f"/><text x="1045" y="115" fill="#fff">#3</text>
  </g>
  <text x="833" y="154" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Continues cleanly at #6 — no duplicates, no gaps</text>
</svg>`;

/* SVG 5: Con trỏ hai phần (luc, _id) cho trường không duy nhất. */
const twoPartCursorSvg = () => `<svg viewBox="0 0 1110 154" width="1110" height="154" font-family="Arial">
  <defs><marker id="tpA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="320" height="54" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="168" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Page 1:  10 · 9 · 8 · 7</text>

  <line x1="332" y1="35" x2="378" y2="35" stroke="#b85a2b" stroke-width="3" marker-end="url(#tpA)"/>
  <rect x="386" y="8" width="236" height="54" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="504" y="41" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">cuoi = (luc, 7)</text>

  <line x1="626" y1="35" x2="672" y2="35" stroke="#b85a2b" stroke-width="3" marker-end="url(#tpA)"/>
  <rect x="680" y="8" width="422" height="54" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="891" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Page 2:  6 · 5 · 4 · 3  (deterministic ✓)</text>

  <rect x="8" y="82" width="320" height="62" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="168" y="108" text-anchor="middle" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">luc &lt; cuoi.luc</text>
  <text x="168" y="132" text-anchor="middle" font-size="16" fill="#555">strictly earlier timestamp</text>

  <circle cx="364" cy="113" r="22" fill="#e08a1e"/>
  <text x="364" y="119" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">OR</text>

  <rect x="400" y="82" width="372" height="62" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="586" y="108" text-anchor="middle" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">luc == cuoi.luc &amp; _id &lt; 7</text>
  <text x="586" y="132" text-anchor="middle" font-size="16" fill="#555">same timestamp, smaller tie-breaker</text>

  <rect x="794" y="82" width="308" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="948" y="108" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">Index: { luc: -1, _id: -1 }</text>
  <text x="948" y="132" text-anchor="middle" font-size="16" fill="#555">makes it O(1) — Lab 2.7 pattern</text>
</svg>`;

/* SVG 6: Sắp xếp trong RAM (tràn đĩa 100 MB) vs chỉ mục có sẵn thứ tự. */
const sortMemorySvg = () => `<svg viewBox="0 0 1110 300" width="1110" height="300" font-family="Arial">
  <defs>
    <marker id="smR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="smG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="8" width="538" height="284" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">No matching index — in-memory SORT</text>

  <rect x="34" y="56" width="486" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="277" y="86" text-anchor="middle" font-size="18" font-weight="700" fill="#333">1. Read ALL matching documents</text>
  <line x1="277" y1="106" x2="277" y2="128" stroke="#c0392b" stroke-width="3" marker-end="url(#smR)"/>

  <rect x="34" y="134" width="486" height="64" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="277" y="161" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2. Sort in RAM (100 MB limit per stage)</text>
  <text x="277" y="185" text-anchor="middle" font-size="16" fill="#a52a1d">&gt; 100 MB → spills to disk (default since 6.0, much slower)</text>
  <line x1="277" y1="200" x2="277" y2="222" stroke="#c0392b" stroke-width="3" marker-end="url(#smR)"/>

  <rect x="34" y="228" width="486" height="48" rx="8" fill="#c0392b"/>
  <text x="277" y="258" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">3. Take top 20 (full scan cost already paid)</text>

  <rect x="564" y="8" width="538" height="284" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="833" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Matching index — already in order</text>

  <rect x="590" y="56" width="486" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="833" y="86" text-anchor="middle" font-size="18" font-weight="700" fill="#333">1. Index keys already stored in sort order</text>
  <line x1="833" y1="106" x2="833" y2="128" stroke="#2f7d4f" stroke-width="3" marker-end="url(#smG)"/>

  <rect x="590" y="134" width="486" height="64" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="833" y="161" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">2. Walk 20 entries and STOP immediately</text>
  <text x="833" y="185" text-anchor="middle" font-size="16" fill="#555">No SORT stage · 0 MB sort buffer · no disk spill</text>
  <line x1="833" y1="200" x2="833" y2="222" stroke="#2f7d4f" stroke-width="3" marker-end="url(#smG)"/>

  <rect x="590" y="228" width="486" height="48" rx="8" fill="#2f7d4f"/>
  <text x="833" y="258" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">3. Return top 20 in milliseconds ✓</text>
</svg>`;

/* SVG 7: Vòng lặp xuất 3 triệu đơn hàng ra CSV bằng keyset. */
const exportSvg = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <defs><marker id="exA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="242" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="129" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Batch 1</text>
  <text x="129" y="67" text-anchor="middle" font-size="16" fill="#555">_id &gt; 0 · limit 5000</text>
  <line x1="254" y1="47" x2="290" y2="47" stroke="#b85a2b" stroke-width="3" marker-end="url(#exA)"/>

  <rect x="296" y="8" width="246" height="78" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="419" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Stream to CSV</text>
  <text x="419" y="67" text-anchor="middle" font-size="16" fill="#555">log last_id after batch</text>
  <line x1="546" y1="47" x2="582" y2="47" stroke="#b85a2b" stroke-width="3" marker-end="url(#exA)"/>

  <rect x="588" y="8" width="246" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="711" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Next batch</text>
  <text x="711" y="67" text-anchor="middle" font-size="16" fill="#555">_id &gt; last_id · limit 5000</text>
  <line x1="838" y1="47" x2="874" y2="47" stroke="#b85a2b" stroke-width="3" marker-end="url(#exA)"/>

  <rect x="880" y="8" width="222" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="991" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Crash-resumable</text>
  <text x="991" y="67" text-anchor="middle" font-size="16" fill="#555">restart from last_id</text>

  <text x="555" y="118" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Every batch walks 5,000 keys (constant cost) — 3 million orders finish in minutes, not hours.</text>
</svg>`;

/* Icon nét mảnh dùng cho thẻ icards. */
const icoSort = iconSvg('<path d="M4 6h11M4 12h7M4 18h4M17 4v16m0 0l-3-3m3 3l3-3"/>', '#336791');
const icoCase = iconSvg('<path d="M4 19L9 5l5 14M6 14h6M16 12a3 3 0 1 1 6 0v7m0-4h-6"/>', '#b85a2b');
const icoFast = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#2f7d4f');
const icoShield = iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8.5-8 9.5-4.5-1-8-4.5-8-9.5V7l8-4z"/><path d="M9 12l2 2 4-4"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 2 — CRUD and advanced queries', bai: '2.6' }, [
  { cover: true, t: 'Sorting, Vietnamese collation<br>&amp; keyset pagination', sub: 'Sort names the way Vietnamese readers expect —<br>and paginate 200,000 documents at constant cost.' },

  { t: 'What you will get from this lesson', body: `
${icards([
  [icoSort, 'Vietnamese sorting', 'Why UTF-8 byte order puts <b>Đặng</b> after <b>Vũ</b> — and how <code class="i">collation({ locale: \'vi\' })</code> fixes it.'],
  [icoCase, 'Collation strength', 'Case-insensitive matching (<b>strength 2</b>) vs Vietnamese letters <code class="i">ă, â, ê, ô, ơ, ư, đ</code>.'],
  [icoFast, 'Keyset vs skip', 'Measured on <b>200,000 docs</b>: <code class="i">skip(199980)</code> walks 200,000 keys; keyset walks 20.'],
  [icoShield, 'Deterministic &amp; safe cursors', 'Tie-breakers with <code class="i">_id</code>, 100 MB sort memory, and stopping cursor operator injection.'],
], 2, { fs: 20 })}
${flow([
  { t: '1. Collation', s: "locale: 'vi' · strength", mau: '#336791' },
  { t: '2. Keyset', s: '200,000 keys → 20 keys', mau: '#2f7d4f' },
  { t: '3. Tie-breaker', s: '(value, _id) · 100 MB', mau: '#e08a1e' },
  { t: '4. Production', s: 'safe cursor · 3M CSV', mau: '#c0392b' },
], { h: 102, fs: 21 })}
${box('Measured on a real server', 'Every query and <code class="i">explain(\'executionStats\')</code> number in this deck ran on <b>MongoDB 8.0</b> against CT Shop and a 200,000-document collection.', 'lam')}` },

  { t: 'Everyday picture: class register & phone book', body: `
${everydaySvg()}
${two(
  box('Class register → Collation', 'A Vietnamese teacher reads <b>A, Ă, Â, B, C, D, Đ, E…</b> Computers comparing raw bytes only see that <code class="i">Đ</code> has a larger code than <code class="i">V</code>.', 'lam'),
  box('Phone book → Keyset pagination', '<code class="i">skip</code> counts every entry from page 1. A bookmark (<i>“after Nguyễn Văn Nam”</i>) opens straight to the target page.', 'xanh')
)}` },

  { t: 'Byte order vs Vietnamese order: real output', body: `
${two(
  cot(
    mongosh(`// Default: UTF-8 byte order (200 customers)
db.customers.find({}, { name: 1, _id: 0 })
  .sort({ name: 1 })
  .toArray()
  .map((c) => c.name.split(' ')[0])
  .filter((h, i, a) => a.indexOf(h) === i)`, { sm: true }),
    term(`[
  'Bùi',  'Hoàng',
  'Lê',   'Nguyễn',
  'Ngô',  'Phạm',
  'Trần', 'Vũ',
  'Đặng', 'Đỗ'
]`, { sm: true, hl: [3, 4, 6], title: 'ctshop · default byte order' })
  ),
  cot(
    mongosh(`// With Vietnamese collation (ICU rules)
db.customers.find({}, { name: 1, _id: 0 })
  .sort({ name: 1 })
  .collation({ locale: 'vi' }).toArray()
  .map((c) => c.name.split(' ')[0])
  .filter((h, i, a) => a.indexOf(h) === i)`, { sm: true, hl: [4] }),
    term(`[
  'Bùi',    'Đặng',
  'Đỗ',     'Hoàng',
  'Lê',     'Ngô',
  'Nguyễn', 'Phạm',
  'Trần',   'Vũ'
]`, { sm: true, hl: [2, 3, 4, 5], title: "ctshop · collation({ locale: 'vi' })" })
  )
)}
${box('Why it changed', '<code class="i">Đ</code> (U+0110) sorts after ASCII <code class="i">V</code>, and <code class="i">u</code> sorts before <code class="i">ô</code> in UTF-8 bytes. <b>Collation</b> applies ICU language rules (same library browsers and Java use): <b>Đ</b> after <b>D</b>, <b>o, ô, ơ … u</b>.', 'xanh')}` },

  { t: 'Collation strength: matching “an” in Vietnamese', body: `
${runMongo(`// ch2.ten has 6 spellings of "an" + control value
db.ten.find({ t: 'an' }, { _id: 0 }).toArray()
db.ten.find({ t: 'an' }, { _id: 0 }).collation({ locale: 'vi', strength: 2 }).toArray()
db.ten.find({ t: 'an' }, { _id: 0 }).collation({ locale: 'vi', strength: 1 }).toArray()
db.ten.find({ t: 'an' }, { _id: 0 }).collation({ locale: 'en', strength: 1 }).toArray()`,
`// no collation:
[ { t: 'an' } ]
// vi, strength 2:
[ { t: 'an' }, { t: 'An' }, { t: 'AN' } ]
// vi, strength 1:
[ { t: 'an' }, { t: 'An' }, { t: 'án' }, { t: 'àn' }, { t: 'AN' } ]
// en, strength 1:
[ { t: 'an' }, { t: 'An' }, { t: 'án' }, { t: 'àn' }, { t: 'Ân' }, { t: 'ăn' }, { t: 'AN' } ]`, { sm: true, hlOut: [6, 8], title: 'ch2 · mongosh · MongoDB 8.0' })}
${box('The Vietnamese detail English tutorials miss', 'Under <code class="i">vi</code> strength 1, tone marks (<code class="i">án</code>, <code class="i">àn</code>) are ignored — but <code class="i">Ân</code> and <code class="i">ăn</code> do <b>not</b> match <code class="i">an</code>: in Vietnamese, <b>ă</b> and <b>â</b> are distinct letters, not “a with an accent”.', 'lam')}` },

  { t: 'Picking the right strength (and search boxes)', body: `
${bang(['Setting', 'Compares', 'Matches for "an"', 'Use it for'], [
  ['No collation', 'Byte-exact', `${c('an')}`, 'Exact codes, IDs'],
  [`${c('vi')}, strength 3`, 'Letters + accents + case (default)', `${c('an')}`, '<b>Sorting Vietnamese names</b>'],
  [`${c('vi')}, strength 2`, 'Ignores case', `${c('an')}, ${c('An')}, ${c('AN')}`, '<b>Usernames &amp; emails</b>'],
  [`${c('vi')}, strength 1`, 'Ignores case &amp; tone marks', `+ ${c('án')}, ${c('àn')} (not ${c('Ân')}, ${c('ăn')})`, 'Still misses unaccented letters'],
  [`${c('en')}, strength 1`, 'Ignores everything', `All 7 (${c('ăn')} = ${c('an')}!)`, '<span class="do">Wrong for Vietnamese</span>'],
], { crit: true, co: 19, hl: [1, 2] })}
${two(
  box('Unaccented search box', 'Typing <code class="i">"nguyen"</code> to find <code class="i">"Nguyễn"</code> fails even at <code class="i">vi</code> strength 1 (<code class="i">ê</code> is its own letter). Keep a separate <b>accent-stripped search field</b> (Lesson 2.2).', 'do2'),
  box('Rule of thumb', 'Use collation for <b>sorting</b> (strength 3, default) and for <b>case-insensitive equality</b> (strength 2). Pair with a normalized field for accent-free search.', 'xanh')
)}` },

  { t: 'Where collation lives & the index-matching rule', body: `
${collationScopeSvg()}
${mongosh(`db.createCollection('customers', { collation: { locale: 'vi' } });
// Database-side fix for An@Example.com vs an@example.com (Lesson 2.1):
db.createCollection('nguoiDung', { collation: { locale: 'vi', strength: 2 } });
db.nguoiDung.createIndex({ email: 1 }, { unique: true }); // inherits collation`, { sm: true, hl: [3, 4] })}
${box('Common Chapter 4 trap', 'An index is only used by a query with the <b>exact same collation</b>. Mismatched collations are a top cause of “why was my index ignored?”.', 'do2')}` },

  { t: 'skip is not free: measured on 200,000 documents', body: `
${runMongo(`db.big.countDocuments() // -> 200000
const doTrang = (skip) => {
  const e = db.big.find().sort({ _id: 1 }).skip(skip).limit(20).explain('executionStats').executionStats;
  return { skip, khoaDaQuet: e.totalKeysExamined,
    taiLieuDaDoc: e.totalDocsExamined, tra: e.nReturned, ms: e.executionTimeMillis };
};
[0, 1000, 100000, 199980].map(doTrang)`,
`[
  { skip: 0,      khoaDaQuet: 20,     taiLieuDaDoc: 20, tra: 20, ms: 0  },
  { skip: 1000,   khoaDaQuet: 1020,   taiLieuDaDoc: 20, tra: 20, ms: 0  },
  { skip: 100000, khoaDaQuet: 100020, taiLieuDaDoc: 20, tra: 20, ms: 27 },
  { skip: 199980, khoaDaQuet: 200000, taiLieuDaDoc: 20, tra: 20, ms: 52 }
]`, { sm: true, hl: [3], hlOut: [5], title: 'ch2 · explain("executionStats") · 200,000 docs' })}
${box('skip walks — it never jumps', 'Returning 20 docs on the last page walked <b>200,000 index keys</b>. A crawler or “go to last page” using <code class="i">?page=N</code> costs O(N) per request — <b>O(N²)</b> for a full crawl.', 'do2')}` },

  { t: 'Visualizing the work: skip O(N) vs keyset O(1)', body: `
${skipChartSvg()}
${two(
  box('totalKeysExamined', 'The honest <code class="i">explain</code> counter of how many index entries the server walked. Milliseconds vary by laptop; keys walked stay exact.', 'lam'),
  box('Why keyset stays flat', 'Instead of counting from zero, the index seeks straight to <code class="i">_id &gt; 199960</code> and reads only the next <b>20</b> entries — same cost on page 1 or page 10,000.', 'xanh')
)}` },

  { t: 'Keyset pagination: real output on the last page', body: `
${runMongo(`const e = db.big.find({ _id: { $gt: 199960 } })
  .sort({ _id: 1 }).limit(20)
  .explain('executionStats').executionStats;
({ cach: 'keyset _id > 199960',
   khoaDaQuet: e.totalKeysExamined, taiLieuDaDoc: e.totalDocsExamined,
   tra: e.nReturned, ms: e.executionTimeMillis })`,
`{
  cach: 'keyset _id > 199960',
  khoaDaQuet: 20,
  taiLieuDaDoc: 20,
  tra: 20,
  ms: 0
}`, { sm: true, hl: [1], hlOut: [3, 6], title: 'ch2 · keyset on the exact same last page' })}
${flow([
  { t: 'Page 1', s: 'no filter → last = 20', mau: '#336791' },
  { t: 'Client sends', s: '?after=20', mau: '#e08a1e' },
  { t: 'Server seeks', s: '_id: { $gt: 20 }', mau: '#2f7d4f' },
  { t: 'Page 2', s: '20 keys → last = 40', mau: '#336791' },
], { h: 118, fs: 21 })}` },

  { t: 'skip/limit vs keyset pagination', body: `
${bang(['Criterion', 'skip / limit (?page=N)', 'Keyset (?after=&lt;last key&gt;)'], [
  ['Cost per page', '<span class="do">Grows with N — O(N)</span>', '<span class="xanh">Constant O(1)</span> with index on sort key'],
  ['Random page jump', 'Yes — can jump to page 731', 'No — next / previous only'],
  ['Inserts between requests', '<span class="do">Shifts pages</span> (duplicates, gaps)', '<span class="xanh">Stable</span> — anchored to last seen key'],
  ['Rule of thumb', 'Small admin tables (cap max page!)', '<b>Feeds, APIs, infinite scroll, exports</b>'],
], { crit: true, co: 19, hl: [3] })}
${shiftSvg()}` },

  { t: 'Sorting on a non-unique field: the tie trap', body: `
${runMongo(`// How many totals in CT Shop are shared by more than one order?
db.orders.aggregate([
  { $group: { _id: '$total', n: { $sum: 1 } } }, { $match: { n: { $gt: 1 } } },
  { $count: 'soMucTongTienBiTrung' }
])`, `[ { soMucTongTienBiTrung: 256 } ]`, { sm: true, title: 'ctshop · 256 tied totals' })}
${two(
  cot(runMongo(`// 10 comments (6 in same second) — Page 1
db.bl.find({}, { _id: 1 }).sort({ luc: -1 })
  .limit(4).toArray().map((x) => x._id)`, `[ 10, 9, 8, 7 ]`, { sm: true, title: 'ch2 · page 1' })),
  cot(runMongo(`// Page 2 with skip(4) — arbitrary tie order!
db.bl.find({}, { _id: 1 }).sort({ luc: -1 })
  .skip(4).limit(4).toArray().map((x) => x._id)`, `[ 4, 2, 5, 1 ]`, { sm: true, hlOut: [1], title: 'ch2 · page 2' }))
)}
${box('No guaranteed tie order', 'MongoDB does not promise any order among tied documents (<code class="i">total</code>, <code class="i">createdAt</code>, <code class="i">status</code>). Between pages, an item can appear <b>twice</b> or <b>disappear</b>.', 'do2')}` },

  { t: 'The cure: tie-breaker + two-part keyset cursor', body: `
${runMongo(`// 1) Add unique _id as last sort key so order is total & deterministic
db.bl.find({}, { _id: 1 }).sort({ luc: -1, _id: -1 }).limit(4).toArray().map((x) => x._id)
// 2) Next page: earlier luc, OR same luc with smaller _id
const cuoi = db.bl.find().sort({ luc: -1, _id: -1 }).skip(3).limit(1).next();
db.bl.find(
  { $or: [{ luc: { $lt: cuoi.luc } }, { luc: cuoi.luc, _id: { $lt: cuoi._id } }] },
  { _id: 1 }
).sort({ luc: -1, _id: -1 }).limit(4).toArray().map((x) => x._id)`,
`[ 10, 9, 8, 7 ]
[ 6, 5, 4, 3 ]`, { sm: true, hl: [2, 6], hlOut: [2], title: 'ch2 · deterministic page 1 & page 2' })}
${twoPartCursorSvg()}` },

  { t: 'Sorting needs memory — or an index', body: `
${sortMemorySvg()}
${two(
  box('sort + limit without an index', 'Even with <code class="i">.limit(20)</code>, MongoDB must read <b>every matching document</b> to find which 20 belong at the top.', 'do2'),
  box('Preview of Chapter 4', 'You will read <code class="i">SORT</code> vs index scans in <code class="i">explain</code> and design compound indexes with the <b>ESR rule</b> (Equality, <b>Sort</b>, Range).', 'lam')
)}` },

  { t: 'Security trap: forged keyset cursors', body: `
${vsd(
  mongosh(`// Raw JSON from client:
// ?after={"luc":{"$gt":""},"_id":0}
const cur = JSON.parse(req.query.after);
db.bl.find({
  luc: { $lt: cur.luc } // operator injected!
});`, { sm: true, hl: [2, 5] }),
  mongosh(`// Opaque base64 token: ?after=eyJsdWMi...
const [ms, id] = decodeCursor(req.query.after);
if (!Number.isFinite(ms) || !Number.isInteger(id))
  throw new BadRequest('invalid cursor');
const luc = new Date(ms); // typed values only
db.bl.find({ $or: [{ luc: { $lt: luc } }, …] });`, { sm: true, hl: [3, 5] }),
  '✗ Raw JSON filter from client', '✓ Base64 + strict type validation'
)}
${flow([
  { t: 'Encode', s: 'base64([luc, _id])', mau: '#336791' },
  { t: 'Client passes', s: 'opaque ?after=…', mau: '#e08a1e' },
  { t: 'Decode & check', s: 'Date + integer only', mau: '#c0392b' },
  { t: 'Build filter', s: 'from values only', mau: '#2f7d4f' },
], { h: 112, fs: 21 })}
${box('Same rule as Lesson 2.2', 'Never trust a raw query object from the client — always validate primitive types and construct MongoDB operators on the server.', 'do2')}` },

  { t: 'At work: the export that never finished', body: `
${vsd(
  `<ul style="font-size:19px;margin:0;gap:5px">
<li>Task: <b>export all 3M orders to CSV</b></li>
<li>v1 looped <code class="i">?page=1…N</code> with <code class="i">skip</code> → <b>O(N²)</b> work</li>
<li>Ran for <b>hours</b>, DB CPU at <b>100%</b>, live users complained</li>
<li>Every page re-walked all previous orders</li>
</ul>`,
  mongosh(`// Keyset batch loop on _id
db.orders.find({ _id: { $gt: last } })
  .sort({ _id: 1 })
  .limit(5000)`, { sm: true }) + `<p style="font-size:18px;margin:8px 0 0">Stream rows to CSV, log <code class="i">last</code> every batch. <b>Finishes in minutes.</b></p>`,
  '✗ v1 — ?page=1…N with skip', '✓ Code review fix — keyset on _id'
)}
${exportSvg()}
${box('How to win the code review', 'Showing the real <code class="i">totalKeysExamined</code> numbers (200,000 vs 20) convinces the team immediately.', 'lam')}` },

  { t: 'What an interviewer will ask', body: `
${bang(['Interview question', 'Crisp, senior-level answer'], [
  ['Why does <code class="i">skip</code> slow down?', 'The server walks past every skipped entry; cost grows linearly <b>O(N)</b> with the offset.'],
  ['What is keyset pagination?', 'Cursor filter on the last seen sort key; <b>O(1)</b> with an index; next/previous only.'],
  ['Paginating by a non-unique field?', 'Add <code class="i">_id</code> as a tie-breaker in both the sort and the cursor: <code class="i">(value, _id)</code>.'],
  ['How to sort Vietnamese names?', 'Collation <code class="i">{ locale: \'vi\' }</code> on the query, index, or as the collection default.'],
  ['Case-insensitive unique email?', 'Normalize to lowercase on write; optionally add a unique index with collation <b>strength 2</b>.'],
  ['How to secure a keyset cursor?', 'Encode opaque base64 token on server; validate primitive types — never raw JSON.'],
], { crit: true, co: 19 })}
${two(
  box('Interview tip — prove with numbers', 'Cite <code class="i">totalKeysExamined</code> from <code class="i">explain(\'executionStats\')</code>: <b>200,000</b> for <code class="i">skip(199980)</code> vs <b>20</b> for keyset.', 'xanh'),
  box('Likely follow-up traps', 'Expect probes on <b>sort memory</b> (100 MB limit → spills to disk without an index) and <b>collation mismatch</b> (query collation must match the index).', 'lam')
)}` },

  { t: 'Practice (30 minutes) + suggested answers', body: `
${steps([
  'List the <b>10 most expensive</b> CT Shop products, breaking ties by <code class="i">name</code> in Vietnamese order.',
  'Keyset-paginate <code class="i">ctshop.orders</code> by <code class="i">total</code> descending (non-unique!), page size 50 — prove <b>2,000 total, 0 duplicates</b>.',
  'Create <code class="i">ch2.nguoiDung</code> with <code class="i">{ locale: \'vi\', strength: 2 }</code> + unique <code class="i">email</code> index; verify <code class="i">An@Example.com</code> fails.',
])}
${mongosh(`// 1) Top 10 expensive products, Vietnamese name tie-breaker
db.products.find({}, { name: 1, price: 1 }).sort({ price: -1, name: 1 })
  .collation({ locale: 'vi' }).limit(10)
// 2) Keyset on non-unique total (fetch 51 to detect next page; collect ids in a Set -> 2,000)
db.orders.find({ $or: [{ total: { $lt: t } }, { total: t, _id: { $lt: id } }] })
  .sort({ total: -1, _id: -1 }).limit(51)
// 3) Collection collation inherited by unique index -> second insert fails with E11000
db.createCollection('nguoiDung', { collation: { locale: 'vi', strength: 2 } });
db.nguoiDung.createIndex({ email: 1 }, { unique: true });`, { sm: true, hl: [2, 5, 8] })}
<p class="nho" style="margin:0"><b>Done when:</b> your loop in exercise 2 prints <b>2,000</b> collected ids and <b>0</b> duplicates (<code class="i">set.size === 2000</code>).</p>` },

  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>Why does <code class="i">{ locale: 'vi', strength: 1 }</code> match <code class="i">án</code> and <code class="i">àn</code> for <code class="i">'an'</code>, but <b>not</b> <code class="i">Ân</code> or <code class="i">ăn</code>?</li>
<li>On 200,000 documents, how many index keys did <code class="i">skip(199980).limit(20)</code> examine compared to keyset <code class="i">_id &gt; 199960</code>?</li>
<li>Why must a sort on <code class="i">total</code> or <code class="i">createdAt</code> end with <code class="i">_id</code>, and what does the keyset filter look like?</li>
</ol>
${box('Answers', '1) In Vietnamese, <b>ă</b> and <b>â</b> are separate base letters, not “a with an accent” — strength 1 drops tone marks only. 2) <b>200,000 keys</b> for skip vs <b>20 keys</b> for keyset. 3) Ties have undefined order; adding <code class="i">_id</code> makes the order total, and the cursor uses <code class="i">$or</code> on <code class="i">(value, _id)</code>.', 'xanh')}` },

  { t: 'Key terms & Summary', body: `
${two(
  cot(
    `<ul style="font-size:21px">
<li>Byte order puts <b>Đặng</b> after <b>Vũ</b> → use <code class="i">collation({ locale: 'vi' })</code></li>
<li><b>strength 2</b> ignores case; <code class="i">vi</code> strength 1 keeps <code class="i">ă, â, ê, ô, ơ, ư, đ</code> distinct</li>
<li><code class="i">skip(199980)</code> walked <b>200,000</b> keys; keyset walked <b>20</b></li>
<li>Always end sorts with a unique <b>tie-breaker</b> (<code class="i">_id</code>)</li>
<li><b>Encode &amp; validate</b> cursors — never accept raw filter JSON</li>
</ul>`
  ),
  bang(['Term', 'Meaning'], [
    ['Collation', 'ICU language rules: letter order, case, accents'],
    ['strength', '1: base letters · 2: + accents · 3: + case'],
    ['skip/limit', 'Walks every skipped entry — O(N)'],
    ['Keyset', 'Filter after last sort key — O(1) w/ index'],
    ['Tie-breaker', 'Unique field (<code class="i">_id</code>) for total order'],
    ['totalKeysExamined', '<code class="i">explain</code> counter of index keys read'],
  ], { crit: true, co: 17 })
)}
${box('Next — Lesson 2.7 (Chapter 2 Lab)', 'Put all of Chapter 2 together on CT Shop — including the two-part keyset cursor for <i>“orders of a customer, newest first”</i>.', 'lam')}` },
]);
