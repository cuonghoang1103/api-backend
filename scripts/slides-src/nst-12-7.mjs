/**
 * nst-12-7 — NestJS · Chapter 12 · Lesson 12.7 "NestJS interview questions (with model answers)" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 12 · Lesson 7 — 26 questions in 9 groups, mọi con số đo thật từ khoá NestJS).
 */
import { lamDeck, bang, two, box, steps, cards, icards, iconSvg, vsd } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-12-7',
  code: 'NEST 12.7',
  title: 'NestJS interview questions (with model answers)',
  sub: '26 questions in 9 groups — answered with numbers you measured',
};

/* SVG 1 (Slide 4): Claim -> Evidence -> Limit formula. */
const answerFormulaSvg = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <defs>
    <marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="8" y="10" width="328" height="164" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="172" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">1. CLAIM</text>
  <text x="172" y="76" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Direct choice + why</text>
  <text x="172" y="114" text-anchor="middle" font-size="17" fill="#555">“Use a Guard for auth:</text>
  <text x="172" y="140" text-anchor="middle" font-size="17" fill="#555">it sees handler metadata.”</text>

  <line x1="340" y1="92" x2="384" y2="92" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar1)"/>

  <rect x="391" y="10" width="328" height="164" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">2. EVIDENCE</text>
  <text x="555" y="76" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Project proof + number</text>
  <text x="555" y="114" text-anchor="middle" font-size="17" fill="#555">“In my project @Public() is</text>
  <text x="555" y="140" text-anchor="middle" font-size="17" fill="#555">read in global APP_GUARD.”</text>

  <line x1="723" y1="92" x2="767" y2="92" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar1)"/>

  <rect x="774" y="10" width="328" height="164" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="938" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">3. LIMIT</text>
  <text x="938" y="76" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Where the tool stops</text>
  <text x="938" y="114" text-anchor="middle" font-size="17" fill="#555">“Guards miss parsed body,</text>
  <text x="938" y="140" text-anchor="middle" font-size="17" fill="#555">so validation is a Pipe.”</text>
</svg>`;

/* SVG 2 (Slide 5): Map of 26 questions across 9 groups. */
const map9GroupsSvg = () => {
  const left = [
    ['A. Core: modules & DI', '5 Qs · 81 vs 93 lines · 3,003 inst', '#336791'],
    ['B. Request pipeline', '3 Qs · 19/20 steps · APP_GUARD', '#b85a2b'],
    ['C. Data & validation', '4 Qs · 49/50 · EXCLUDE · P2028', '#2f7d4f'],
    ['D. Security', '3 Qs · 0.19 ms · 9/9 IDOR · 199/m', '#c0392b'],
  ];
  const right = [
    ['E. Testing', '3 Qs · 0/8 vs 8/8 · 400 vs 413', '#336791'],
    ['F. Background work', '3 Qs · 3× cron · 2 emails', '#e08a1e'],
    ['G. Realtime & services', '2 Qs · 21 msgs · 0.3 vs 107 µs', '#2f7d4f'],
    ['H. Production', '2 Qs · 2.75 GB → 106 MB · probes', '#b85a2b'],
  ];
  let s = `<svg viewBox="0 0 1110 445" width="1110" height="445" font-family="Arial">`;
  const cx = 555, cy = 185;
  left.forEach(([, , m], i) => {
    const y = 12 + i * 108 + 44;
    s += `<line x1="354" y1="${y}" x2="430" y2="${cy}" stroke="${m}" stroke-width="2.5" stroke-dasharray="6 5" opacity=".75"/>`;
  });
  right.forEach(([, , m], i) => {
    const y = 12 + i * 108 + 44;
    s += `<line x1="756" y1="${y}" x2="680" y2="${cy}" stroke="${m}" stroke-width="2.5" stroke-dasharray="6 5" opacity=".75"/>`;
  });
  s += `<line x1="${cx}" y1="268" x2="${cx}" y2="338" stroke="#6c4fa3" stroke-width="2.5" stroke-dasharray="6 5" opacity=".8"/>`;
  left.forEach(([t, sub, m], i) => {
    const y = 12 + i * 108;
    s += `<rect x="10" y="${y}" width="344" height="88" rx="12" fill="${m}" fill-opacity=".08" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="26" y="${y + 36}" font-size="20" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="26" y="${y + 66}" font-size="16" fill="#444">${sub}</text>`;
  });
  right.forEach(([t, sub, m], i) => {
    const y = 12 + i * 108;
    s += `<rect x="756" y="${y}" width="344" height="88" rx="12" fill="${m}" fill-opacity=".08" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="772" y="${y + 36}" font-size="20" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="772" y="${y + 66}" font-size="16" fill="#444">${sub}</text>`;
  });
  s += `<rect x="430" y="102" width="250" height="166" rx="18" fill="#fff7ef" stroke="#e08a1e" stroke-width="4"/>`;
  s += `<text x="${cx}" y="154" text-anchor="middle" font-size="30" font-weight="800" fill="#b85a2b">26 Questions</text>`;
  s += `<text x="${cx}" y="190" text-anchor="middle" font-size="21" font-weight="700" fill="#404040">9 Topic Groups</text>`;
  s += `<text x="${cx}" y="224" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">every answer backed</text>`;
  s += `<text x="${cx}" y="248" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">by a measured result</text>`;
  s += `<rect x="383" y="338" width="344" height="88" rx="12" fill="#6c4fa3" fill-opacity=".09" stroke="#6c4fa3" stroke-width="2.5"/>`;
  s += `<text x="${cx}" y="374" text-anchor="middle" font-size="20" font-weight="800" fill="#563b87">I. Compared with Spring</text>`;
  s += `<text x="${cx}" y="404" text-anchor="middle" font-size="16" fill="#444">1 Q · 7-row map + 3 runtime diffs</text>`;
  return s + '</svg>';
};

/* SVG 3 (Slide 6): Why an interface cannot be injected (TypeScript erasure). */
const interfaceErasureSvg = () => `<svg viewBox="0 0 1110 174" width="1110" height="174" font-family="Arial">
  <defs>
    <marker id="ar3r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ar3g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="6" width="295" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="155" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">interface / import type</text>
  <text x="155" y="59" text-anchor="middle" font-size="16" fill="#555">compile-time only in TS</text>
  <line x1="306" y1="40" x2="352" y2="40" stroke="#c0392b" stroke-width="3" marker-end="url(#ar3r)"/>

  <rect x="358" y="6" width="150" height="68" rx="10" fill="#f6f6f6" stroke="#888" stroke-width="2"/>
  <text x="433" y="35" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">tsc build</text>
  <text x="433" y="59" text-anchor="middle" font-size="16" fill="#666">erased to JS</text>
  <line x1="511" y1="40" x2="557" y2="40" stroke="#c0392b" stroke-width="3" marker-end="url(#ar3r)"/>

  <rect x="563" y="6" width="235" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="680" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">metadata: Object</text>
  <text x="680" y="59" text-anchor="middle" font-size="16" fill="#555">design:paramtypes loses it</text>
  <line x1="801" y1="40" x2="847" y2="40" stroke="#c0392b" stroke-width="3" marker-end="url(#ar3r)"/>

  <rect x="853" y="6" width="249" height="68" rx="10" fill="#c0392b"/>
  <text x="977" y="35" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Nest sees "?" (2.2)</text>
  <text x="977" y="59" text-anchor="middle" font-size="16" fill="#fde2e0">cannot resolve provider</text>

  <rect x="8" y="96" width="295" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="155" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">abstract class / @Inject</text>
  <text x="155" y="149" text-anchor="middle" font-size="16" fill="#555">class or string/symbol token</text>
  <line x1="306" y1="130" x2="352" y2="130" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar3g)"/>

  <rect x="358" y="96" width="150" height="68" rx="10" fill="#f6f6f6" stroke="#888" stroke-width="2"/>
  <text x="433" y="125" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">tsc build</text>
  <text x="433" y="149" text-anchor="middle" font-size="16" fill="#666">kept in JS</text>
  <line x1="511" y1="130" x2="557" y2="130" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar3g)"/>

  <rect x="563" y="96" width="235" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="680" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Runtime token exists</text>
  <text x="680" y="149" text-anchor="middle" font-size="16" fill="#555">exact key in DI container</text>
  <line x1="801" y1="130" x2="847" y2="130" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar3g)"/>

  <rect x="853" y="96" width="249" height="68" rx="10" fill="#2f7d4f"/>
  <text x="977" y="125" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Injected cleanly</text>
  <text x="977" y="149" text-anchor="middle" font-size="16" fill="#dff3e7">swap fake vs real (lab 2.7)</text>
</svg>`;

/* SVG 4 (Slide 7): Request scope bubbling (2.4) & @Global() hidden edges (12.2). */
const scopeGlobalSvg = () => `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">
  <defs>
    <marker id="ar4g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ar4r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="8" width="548" height="228" rx="12" fill="#fafafa" stroke="#bfbfbf" stroke-width="2"/>
  <text x="282" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Scope bubbling across 3,000 requests (2.4)</text>

  <rect x="26" y="54" width="146" height="56" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="99" y="78" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Singleton dep</text>
  <text x="99" y="100" text-anchor="middle" font-size="16" fill="#555">1 instance</text>
  <line x1="175" y1="82" x2="205" y2="82" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ar4g)"/>
  <rect x="210" y="54" width="146" height="56" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="283" y="78" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Service</text>
  <text x="283" y="100" text-anchor="middle" font-size="16" fill="#555">1 instance</text>
  <line x1="359" y1="82" x2="389" y2="82" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ar4g)"/>
  <rect x="394" y="54" width="146" height="56" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="467" y="78" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Controller</text>
  <text x="467" y="100" text-anchor="middle" font-size="16" fill="#555">1 instance</text>

  <rect x="26" y="128" width="146" height="58" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="99" y="153" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Request dep</text>
  <text x="99" y="176" text-anchor="middle" font-size="16" fill="#a52a1d">3,003 built</text>
  <line x1="175" y1="157" x2="205" y2="157" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar4r)"/>
  <rect x="210" y="128" width="146" height="58" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="283" y="153" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Service</text>
  <text x="283" y="176" text-anchor="middle" font-size="16" fill="#a52a1d">3,003 built</text>
  <line x1="359" y1="157" x2="389" y2="157" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar4r)"/>
  <rect x="394" y="128" width="146" height="58" rx="8" fill="#c0392b"/>
  <text x="467" y="153" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Controller</text>
  <text x="467" y="176" text-anchor="middle" font-size="16" fill="#fde2e0">3,003 built</text>
  <text x="282" y="218" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Bubbles up to every caller · ~30% slower</text>

  <rect x="574" y="8" width="528" height="228" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2"/>
  <text x="838" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">@Global() invisible dependency graph (12.2)</text>
  <line x1="838" y1="112" x2="660" y2="160" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4"/>
  <line x1="838" y1="112" x2="778" y2="160" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4"/>
  <line x1="838" y1="112" x2="898" y2="160" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4"/>
  <line x1="838" y1="112" x2="1016" y2="160" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4"/>
  <rect x="708" y="54" width="260" height="58" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="838" y="79" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">@Global() Module</text>
  <text x="838" y="102" text-anchor="middle" font-size="16" fill="#555">no import listed anywhere</text>
  <rect x="606" y="160" width="108" height="40" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/><text x="660" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">AuthMod</text>
  <rect x="724" y="160" width="108" height="40" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/><text x="778" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">BookMod</text>
  <rect x="844" y="160" width="108" height="40" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/><text x="898" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">UserMod</text>
  <rect x="962" y="160" width="108" height="40" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/><text x="1016" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">MailMod</text>
  <text x="838" y="224" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Bound into every module (55 edges in 12.2)</text>
</svg>`;

/* SVG 5 (Slide 8): NestJS request lifecycle order (3.6: 19/20 steps). */
const pipelineSvg = () => {
  const boxes = [
    [10, 140, 'Middleware', 'pre-route', '#336791'],
    [176, 120, 'Guards', '@Public()', '#e08a1e'],
    [322, 146, 'Interceptor', 'before', '#2f7d4f'],
    [494, 118, 'Pipes', 'DTO / type', '#336791'],
    [638, 126, 'Handler', 'controller', '#b85a2b'],
    [790, 146, 'Interceptor', 'after', '#2f7d4f'],
    [962, 138, 'Response', 'JSON out', '#404040'],
  ];
  let s = `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">` +
    `<defs><marker id="ar5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>` +
    `<marker id="ar5r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>`;
  s += `<text x="555" y="20" text-anchor="middle" font-size="17" font-weight="700" fill="#555">Within each kind: Global → Controller → Route  (19 of 20 steps observed in 3.6)</text>`;
  boxes.forEach(([x, w, t, sub, m], i) => {
    s += `<rect x="${x}" y="34" width="${w}" height="78" rx="10" fill="${m}" fill-opacity=".1" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + w / 2}" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + w / 2}" y="94" text-anchor="middle" font-size="16" fill="#555">${sub}</text>`;
    if (i < boxes.length - 1) {
      const nx = boxes[i + 1][0];
      s += `<line x1="${x + w + 2}" y1="73" x2="${nx - 4}" y2="73" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar5)"/>`;
    }
  });
  [236, 553, 701].forEach((x) => {
    s += `<line x1="${x}" y1="114" x2="${x}" y2="148" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#ar5r)"/>`;
  });
  s += `<rect x="210" y="150" width="520" height="52" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>`;
  s += `<text x="470" y="182" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Exception Filters (on any thrown error)</text>`;
  s += `<text x="920" y="176" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">3.5 timeout caveat:</text>`;
  s += `<text x="920" y="198" text-anchor="middle" font-size="16" fill="#555">408 sent, handler keeps running</text>`;
  return s + '</svg>';
};

/* SVG 6 (Slide 10): Concurrency leaks vs DB EXCLUDE (6.5) and Advisory Lock (12.3). */
const concurrencySvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <rect x="8" y="8" width="538" height="216" rx="12" fill="#fafafa" stroke="#bfbfbf" stroke-width="2"/>
  <text x="277" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">One slot · 50 concurrent requests (6.5)</text>
  <text x="26" y="76" font-size="17" font-weight="700" fill="#a52a1d">Check-then-insert (app code)</text>
  <rect x="26" y="86" width="490" height="32" rx="6" fill="#fde2e0" stroke="#c0392b" stroke-width="1.5"/>
  <rect x="26" y="86" width="480" height="32" rx="6" fill="#c0392b"/>
  <text x="266" y="108" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">49 / 50 accepted — double booked!</text>
  <text x="26" y="154" font-size="17" font-weight="700" fill="#1f6b40">DB EXCLUDE constraint (room + time range)</text>
  <rect x="26" y="164" width="490" height="32" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <rect x="26" y="164" width="22" height="32" rx="6" fill="#2f7d4f"/>
  <text x="64" y="186" font-size="17" font-weight="800" fill="#1f6b40">1 / 50 accepted · 49 rejected cleanly</text>

  <rect x="564" y="8" width="538" height="216" rx="12" fill="#fafafa" stroke="#bfbfbf" stroke-width="2"/>
  <text x="833" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Quota = 3 · 10 concurrent requests (12.3)</text>
  <text x="582" y="76" font-size="17" font-weight="700" fill="#a52a1d">Without lock (cross-row count race)</text>
  <rect x="582" y="86" width="490" height="32" rx="6" fill="#fde2e0" stroke="#c0392b" stroke-width="1.5"/>
  <rect x="582" y="86" width="392" height="32" rx="6" fill="#c0392b"/>
  <text x="778" y="108" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">8 / 10 leaked past quota</text>
  <text x="582" y="154" font-size="17" font-weight="700" fill="#1f6b40">Advisory lock inside transaction</text>
  <rect x="582" y="164" width="490" height="32" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.5"/>
  <rect x="582" y="164" width="147" height="32" rx="6" fill="#2f7d4f"/>
  <text x="655" y="186" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">3 / 10</text>
  <text x="745" y="186" font-size="17" font-weight="700" fill="#1f6b40">exact quota enforced</text>
</svg>`;

/* SVG 7 (Slide 12): Line coverage (89% -> 0/8) vs targeted tests (14 -> 8/8) in 8.5. */
const mutationSvg = () => {
  const dots = (x0, y, killed) => Array.from({ length: 8 }, (_, i) => {
    const cx = x0 + i * 56;
    return killed
      ? `<circle cx="${cx}" cy="${y}" r="18" fill="#2f7d4f"/><text x="${cx}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">✓</text>`
      : `<circle cx="${cx}" cy="${y}" r="18" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/><text x="${cx}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">✗</text>`;
  }).join('');
  return `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
    <rect x="8" y="8" width="538" height="182" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="277" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Q18 · 89% line coverage → 0/8 mutants (8.5)</text>
    <rect x="44" y="56" width="466" height="24" rx="6" fill="#fff" stroke="#c0392b" stroke-width="1.5"/>
    <rect x="44" y="56" width="415" height="24" rx="6" fill="#e08a1e"/>
    <text x="251" y="74" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">89% lines executed</text>
    ${dots(80, 122, false)}
    <text x="277" y="172" text-anchor="middle" font-size="17" fill="#555">Lines ran, but weak assertions missed every bug</text>

    <rect x="564" y="8" width="538" height="182" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="833" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">14 targeted tests → 8 / 8 mutants killed (8.5)</text>
    <rect x="600" y="56" width="466" height="24" rx="6" fill="#2f7d4f"/>
    <text x="833" y="74" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">100% of injected bugs caught</text>
    ${dots(636, 122, true)}
    <text x="833" y="172" text-anchor="middle" font-size="17" fill="#1f6b40">Assertions verify real behavior, not line count</text>
  </svg>`;
};

/* SVG 8 (Slide 13): 3-layer email idempotency shield (9.1 & 12.4). */
const emailLayersSvg = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <defs><marker id="ar8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <text x="555" y="22" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Three idempotency layers against BullMQ at-least-once redelivery (tested per layer in 12.4)</text>

  <rect x="8" y="42" width="194" height="128" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="105" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Worker crashes</text>
  <text x="105" y="108" text-anchor="middle" font-size="16" fill="#555">after send, before</text>
  <text x="105" y="132" text-anchor="middle" font-size="16" fill="#555">recording → retry</text>
  <text x="105" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">(2 emails in 9.1)</text>
  <line x1="205" y1="106" x2="239" y2="106" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar8)"/>

  <rect x="245" y="42" width="256" height="128" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="373" y="78" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Layer 1: Job ID</text>
  <text x="373" y="110" text-anchor="middle" font-size="17" fill="#333">Deterministic job id</text>
  <text x="373" y="142" text-anchor="middle" font-size="16" fill="#555">prevents duplicate enqueue</text>
  <line x1="504" y1="106" x2="538" y2="106" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar8)"/>

  <rect x="544" y="42" width="256" height="128" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="672" y="78" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Layer 2: Sent-log</text>
  <text x="672" y="110" text-anchor="middle" font-size="17" fill="#333">Check DB before send</text>
  <text x="672" y="142" text-anchor="middle" font-size="16" fill="#555">skip if already recorded</text>
  <line x1="803" y1="106" x2="837" y2="106" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar8)"/>

  <rect x="843" y="42" width="259" height="128" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="972" y="78" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Layer 3: Provider key</text>
  <text x="972" y="110" text-anchor="middle" font-size="17" fill="#333">Idempotency header</text>
  <text x="972" y="142" text-anchor="middle" font-size="16" fill="#555">mail API drops redelivery</text>
</svg>`;

/* SVG 9 (Slide 14): WebSocket handshake gate (10.2) + Local vs TCP latency (10.4). */
const realtimeMicroSvg = () => `<svg viewBox="0 0 1110 228" width="1110" height="228" font-family="Arial">
  <rect x="8" y="8" width="538" height="212" rx="12" fill="#fafafa" stroke="#bfbfbf" stroke-width="2"/>
  <text x="277" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">WebSocket auth timing (10.2)</text>
  <rect x="26" y="54" width="502" height="66" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="44" y="82" font-size="17" font-weight="800" fill="#a52a1d">✗ @UseGuards / handleConnection</text>
  <text x="44" y="108" font-size="16" fill="#555">Socket already open → 21 messages leaked in 100 ms</text>
  <rect x="26" y="134" width="502" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="44" y="164" font-size="17" font-weight="800" fill="#1f6b40">✓ Handshake middleware (afterInit)</text>
  <text x="44" y="190" font-size="16" fill="#555">+ Origin allowRequest → rejected before connect</text>

  <rect x="564" y="8" width="538" height="212" rx="12" fill="#fafafa" stroke="#bfbfbf" stroke-width="2"/>
  <text x="833" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Call overhead on the same machine (10.4)</text>
  <text x="584" y="78" font-size="17" font-weight="700" fill="#1f6b40">In-process function call</text>
  <rect x="584" y="88" width="12" height="28" rx="4" fill="#2f7d4f"/>
  <text x="610" y="109" font-size="18" font-weight="800" fill="#1f6b40">0.3 µs</text>
  <text x="584" y="146" font-size="17" font-weight="700" fill="#b85a2b">TCP call to another service (same host)</text>
  <rect x="584" y="156" width="480" height="28" rx="6" fill="#e08a1e"/>
  <text x="824" y="177" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">57 – 107 µs  (190× – 350× slower)</text>
  <text x="833" y="208" text-anchor="middle" font-size="16" fill="#666">Before network hops, consistency, and ops costs</text>
</svg>`;

/* SVG 10 (Slide 15): Multi-stage Docker build + PID 1 SIGTERM (11.1). */
const dockerSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs><marker id="ar10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="668" height="196" rx="12" fill="#fafafa" stroke="#bfbfbf" stroke-width="2"/>
  <text x="342" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Multi-stage NestJS Dockerfile (Q24 · 11.1)</text>
  <rect x="24" y="52" width="126" height="58" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="87" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">1. deps</text>
  <text x="87" y="100" text-anchor="middle" font-size="16" fill="#555">npm ci</text>
  <line x1="152" y1="81" x2="180" y2="81" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ar10)"/>
  <rect x="186" y="52" width="126" height="58" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="249" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">2. build</text>
  <text x="249" y="100" text-anchor="middle" font-size="16" fill="#555">dist/ JS</text>
  <line x1="314" y1="81" x2="342" y2="81" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ar10)"/>
  <rect x="348" y="52" width="136" height="58" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="416" y="79" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">3. prod-deps</text>
  <text x="416" y="100" text-anchor="middle" font-size="16" fill="#555">--omit=dev</text>
  <line x1="486" y1="81" x2="514" y2="81" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ar10)"/>
  <rect x="520" y="52" width="138" height="58" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="589" y="79" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">4. runtime</text>
  <text x="589" y="100" text-anchor="middle" font-size="16" fill="#1f6b40">USER node</text>

  <rect x="24" y="126" width="634" height="62" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="341" y="152" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">2.75 GB  →  106 MB pulled (runtime last / --target)</text>
  <text x="341" y="178" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">npm ci --omit=dev --omit=optional</text>

  <rect x="692" y="8" width="410" height="196" rx="12" fill="#fafafa" stroke="#bfbfbf" stroke-width="2"/>
  <text x="897" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">CMD form &amp; SIGTERM (11.1)</text>
  <rect x="710" y="52" width="374" height="62" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="726" y="78" font-size="17" font-weight="800" fill="#a52a1d">✗ Shell form: CMD node dist/main</text>
  <text x="726" y="102" font-size="16" fill="#555">Debian waited 10.4 s → exit 137</text>
  <rect x="710" y="126" width="374" height="62" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="726" y="152" font-size="17" font-weight="800" fill="#1f6b40">✓ Exec form: CMD ["node", …]</text>
  <text x="726" y="176" font-size="16" fill="#555">Node is PID 1 → gets SIGTERM cleanly</text>
</svg>`;

/* Small thin-stroke icons for icards. */
const icoTarget = iconSvg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>', '#336791');
const icoChart = iconSvg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/>', '#2f7d4f');
const icoCode = iconSvg('<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>', '#b85a2b');
const icoTag = iconSvg('<path d="M4 7h10l6 5-6 5H4z"/><circle cx="8" cy="12" r="1.2"/>', '#336791');
const icoDoc = iconSvg('<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h6M9 16h6"/>', '#e08a1e');
const icoCheck = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>', '#2f7d4f');
const icoTicket = iconSvg('<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 12 — Capstone', bai: '12.7' }, [
  {
    cover: true,
    t: 'NestJS interview questions<br>(with model answers)',
    sub: '26 questions in 9 groups — answered with numbers you measured<br>across this course.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
<p style="margin:0;font-size:22px">Interviewers for Node/Nest roles — including OJT and fresher rounds at outsourcing teams — ask the same families of questions. Here is how this lesson prepares you:</p>
${icards([
  [icoTarget, 'A repeatable answer shape', 'Turn vague definitions into <b>Claim → Evidence → Limit</b> answers that interviewers remember.'],
  [icoChart, '26 measured model answers', 'Every topic from DI and pipelines to Docker and Spring mapping, anchored to real numbers from this course.'],
  [icoShield, 'Security & concurrency proof', 'Cite exact failure counts (49/50, 9/9, 199/min, 0.19 ms) and the exact defense that stopped each bug.'],
  [icoCode, 'Ready for OJT & fresher rounds', 'Smart questions to ask back, a 30-minute spoken drill, and how to prep for a 30–45 min live coding task.'],
], 2, { fs: 19 })}
${box('How to use this deck', 'Try answering each question <b>aloud before reading the model answer</b>. Interviewers at outsourcing and product teams ask the same 9 families of questions — your measured stories are your edge.', 'lam')}`,
  },

  {
    t: 'Everyday example first: textbook vs lab notebook',
    body: `
<p style="margin:0;font-size:23px">Asking a developer about NestJS is like asking a cook about boiling soup: anyone can recite a textbook sentence, but only someone who burned a pot and timed the fix sounds real.</p>
${vsd(
  `<p style="font-size:20px;margin:0"><b>“Request scope creates a new instance per request.”</b></p>
   <ul style="font-size:19px;margin-top:8px">
     <li>Sounds memorised from the docs</li>
     <li>No trade-off, no cost, no context</li>
     <li>Forgotten five minutes after the call</li>
   </ul>`,
  `<p style="font-size:20px;margin:0"><b>“In my project, request scope bubbled up — 3,000 requests built 3,003 controllers (~30% slower).”</b></p>
   <ul style="font-size:19px;margin-top:8px">
     <li>Names the <b>cause</b> (scope bubbling)</li>
     <li>Gives a <b>measured number</b> (3,003 · ~30%)</li>
     <li>States the <b>alternative</b> (<code class="i">nestjs-cls</code> / explicit args)</li>
   </ul>`,
  '✗ Memorised definition',
  '✓ “X happened, I measured Y, so I did Z”'
)}
${box('The rule for every question in this lesson', 'A memorised definition is worth little. <b>“In my project, X happened, I measured Y, so I did Z”</b> is what gets remembered.', 'xanh')}`,
  },

  {
    t: 'How to answer: Claim → Evidence → Limit',
    body: `
${answerFormulaSvg()}
${cards([
  ['1 · Claim → Evidence → Limit', 'Answer directly, cite where you saw it, and name what the tool <b>cannot</b> do (e.g., a guard cannot see the parsed body → validation is a pipe).'],
  ['2 · Say the number', 'Concrete measurements prove you ran the code: <b>49 of 50</b> accepted without the constraint; <b>3,003</b> instances with request scope.'],
  ['3 · Admit and route', '“I haven’t used Kafka with Nest; I used <b>Redis transport</b> and know the <b>send/emit</b> difference, so I’d start there.”'],
], 3)}
${box('Putting it into practice', 'Keep each answer under <b>60 seconds</b>: lead with the decision, anchor it to <b>one measured lab number</b>, and name the boundary — if unfamiliar, bridge to what you built.', 'lam')}`,
  },

  {
    t: 'Map of 26 questions across 9 groups',
    body: `
${map9GroupsSvg()}
<p style="margin:0;font-size:20px;text-align:center;color:#555">Every group below maps directly to lessons and labs you ran — keep the exact numbers handy as your proof.</p>`,
  },

  {
    t: 'A. Core (1/2): Nest vs Express, DI & interfaces',
    body: `
${bang(
  ['Question (Q1–Q3)', 'Model answer + measured evidence', 'Cost / limit'],
  [
    ['1. Nest vs Express?', 'Express = routing + middleware; teams invent structure. Nest (on Express/Fastify) adds modules, DI &amp; fixed places (guard, pipe, interceptor, filter). <b>1.5:</b> Notes API = <b>81</b> lines Express vs <b>93</b> Nest — more predictable.', 'Decorators, metadata “magic”, slower start.'],
    ['2. Explain DI simply', 'A class asks in its constructor; the container reads <code class="i">design:paramtypes</code>, builds leaves-first, and injects deps. <b>2.1:</b> 52-line container; <b>lab 2.7:</b> fake vs real payment gateway.', 'Constructor tokens must exist at runtime.'],
    ['3. Inject interface?', 'Interfaces vanish on TS compile → metadata is <code class="i">Object</code> → Nest reports <b>"?"</b> (2.2). Fix: <b>abstract class</b> or string/symbol token with <code class="i">@Inject()</code>.', '<code class="i">import type</code> erases the token too.'],
  ],
  { co: 17, crit: true }
)}
${interfaceErasureSvg()}`,
  },

  {
    t: 'A. Core (2/2): Scopes & @Global() traps',
    body: `
${scopeGlobalSvg()}
${two(
  box('Q4 · Singleton, request & transient scope', 'Default is <b>singleton</b>. Request scope creates one instance per request — and every dependent class becomes request-scoped too (<b>3,003 controllers</b> for 3,000 requests, <b>~30% slower</b>, 2.4). Prefer explicit args or <code class="i">AsyncLocalStorage</code> (<code class="i">nestjs-cls</code>); reserve request scope for per-tenant connections.', 'lam'),
  box('Q5 · @Global(): when OK vs a smell', 'Makes a module’s exports injectable everywhere without importing it. <b>Fine for infrastructure</b> (Prisma, clock). A <b>smell for feature services</b>: dependencies become invisible, and the container binds globals into every module (<b>55 edges</b> in 12.2).', 'do2')
)}`,
  },

  {
    t: 'B. The request pipeline: exact order & roles',
    body: `
${pipelineSvg()}
${bang(
  ['Stage (Q6–Q8)', 'Why it sits there & best use', 'Key limit / caveat'],
  [
    ['Guard (APP_GUARD)', 'Runs <b>after routing</b>, so it reads <code class="i">@Public()</code> or role metadata and returns 401/403 per route. Register globally (<code class="i">APP_GUARD</code>) so new routes are <b>closed by default</b> (7.1).', 'Cannot see parsed body → validation belongs in a Pipe.'],
    ['Middleware', 'Runs first on raw HTTP before Nest knows the route. Good for logging, CORS, body parsing — <b>not</b> per-route auth.', 'Does not know which handler will execute.'],
    ['Interceptor', 'Wraps the handler: sees &amp; transforms return value (serialization, envelope), times it, adds timeout or cache.', 'A timeout interceptor sends <b>408</b>, but the handler <b>keeps running</b> to the end (3.5).'],
  ],
  { co: 17, crit: true }
)}`,
  },

  {
    t: 'C. Data: mass assignment & passwordHash',
    body: `
${vsd(
  `<p style="font-size:19px;margin:0"><b>Q9 · Mass assignment traps (4.1)</b></p>
   <ul style="font-size:18px;margin-top:6px">
     <li>Typing body with an <code class="i">interface</code> or <code class="i">import type</code> → <b>validates nothing</b></li>
     <li>Spreading raw request body straight into the ORM</li>
   </ul>
   <p style="font-size:19px;margin:12px 0 0"><b>Q10 · Response leak traps (4.3)</b></p>
   <ul style="font-size:18px;margin-top:6px">
     <li><code class="i">@Exclude()</code> on a field does <b>nothing</b> on a plain object</li>
     <li>Assuming OpenAPI schemas were generated without checking</li>
   </ul>`,
  `<p style="font-size:19px;margin:0"><b>Q9 · Stop mass assignment</b></p>
   <ul style="font-size:18px;margin-top:6px">
     <li>DTO <b>classes</b> + <code class="i">class-validator</code> + global <code class="i">ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })</code></li>
     <li>Map validated DTO fields explicitly into the ORM</li>
   </ul>
   <p style="font-size:19px;margin:12px 0 0"><b>Q10 · Hide passwordHash safely</b></p>
   <ul style="font-size:18px;margin-top:6px">
     <li>Response DTO <b>allow-list</b>: <code class="i">@Exclude()</code> on class + <code class="i">@Expose()</code> per field + <code class="i">ClassSerializerInterceptor</code> with <code class="i">type</code></li>
   </ul>`,
  '✗ Silent bugs & leaks',
  '✓ Allow-list in, allow-list out'
)}
${two(
  box('Real incident: GitHub (2012)', 'Mass assignment let an attacker add an unauthorized public key to the Rails repository (0.9) — the classic story to cite for Q9.', 'do2'),
  box('Check your OpenAPI output (12.2)', 'Verify generated response schemas: in the capstone, response schemas were <b>silently empty</b> until caught in lesson 12.2.', 'lam')
)}`,
  },

  {
    t: 'C. Data & concurrency: double booking & transactions',
    body: `
${concurrencySvg()}
${two(
  box('Q11 · Guarantee no double booking', 'Enforce it in the <b>database</b> with an <code class="i">EXCLUDE</code> constraint on room + time range (6.5) — check-then-insert let <b>49/50</b> duplicates through. For cross-row rules (quotas), use an <b>advisory lock</b> in the transaction: <b>8/10</b> leaked → <b>3</b> exact (12.3).', 'xanh'),
  box('Q12 · Transactions across two services', 'Pass the transaction client explicitly, or use <code class="i" style="white-space:nowrap">nestjs-cls</code> <code class="i">@Transactional</code> so both services share it (6.2). <b>Never call the network inside a transaction:</b> a 6-second HTTP call hit <code class="i">P2028</code> timeout (6.2).', 'do2')
)}`,
  },

  {
    t: 'D. Security: JWT, IDOR & distributed rate limits',
    body: `
${bang(
  ['Question (Q13–Q15)', 'What goes wrong (measured)', 'Model defense'],
  [
    ['13. JWT verification', '<code class="i">decode</code> instead of <code class="i">verify</code> let <b>4 forged or expired tokens return 200</b>; weak key <code class="i">"secret"</code> was guessed in <b>0.19 ms</b> (7.1).', 'Global guard + <code class="i">verify</code> + pinned algorithm. Add <code class="i">tokenVersion</code> so logout &amp; role changes apply before expiry (7.3).'],
    ['14. Why RBAC is not enough', 'Roles ask “may a student cancel?”; ownership asks “may <i>this</i> student cancel <i>this</i> booking?”. Without ownership, <b>9 of 9 cross-user requests leaked</b> — IDOR/BOLA, OWASP API1 (7.4).', 'Enforce both role and resource ownership on every access. Return <b>404</b> for objects the user may not see.'],
    ['15. Rate limit + proxy + replicas', 'Without <code class="i">trust proxy</code>, every user shares the proxy IP (7.5). Per-process storage doubles the limit across 2 replicas: <b>199 req/min</b> passed a 100 limit (11.5).', 'Set <code class="i">trust proxy</code> to proxy count, use a <b>shared store</b>, and define behavior when that store is down (12.6).'],
  ],
  { co: 18, crit: true }
)}
${box('Security answer pattern', 'Name the <b>vulnerability class</b> (forged JWT, OWASP API1 IDOR/BOLA, replica limit bypass), give the <b>measured leak</b>, then state the <b>layer that closes it</b>.', 'do2')}`,
  },

  {
    t: 'E. Testing: unit traps, e2e parity & mutation score',
    body: `
${mutationSvg()}
${two(
  box('Q16 · Unit-test a service with deps', 'Use <code class="i">Test.createTestingModule</code> with the real class + fakes via <code class="i">useValue</code> / <code class="i">overrideProvider</code>, or plain <code class="i">new</code> for simple classes (8.1). <b>Traps:</b> <code class="i">compile()</code> does not call <code class="i">onModuleInit</code>; <code class="i">APP_GUARD</code> with <code class="i">useClass</code> cannot be overridden → use <code class="i">useExisting</code> (8.2).', 'lam'),
  box('Q17 · What makes E2E tests trustworthy', 'Share one <code class="i">cauHinhApp</code> setup with production (8.3 found <b>400</b> in test vs <b>413</b> in prod), real DB per worker, injected clock, close app after each file — and <b>prove it can fail</b> by removing a protection once and watching it go red.', 'xanh')
)}`,
  },

  {
    t: 'F. Background work: events, cron & email crashes',
    body: `
${bang(
  ['Question (Q19–Q21)', 'What breaks (measured)', 'Production pattern'],
  [
    ['19. Event emitter or queue?', 'Events are in-process and lost on crash; emitting before commit notifies about rolled-back data (9.3).', 'In-process events to decouple modules; <b>BullMQ</b> for must-happen work (email). Always emit <b>after commit</b>.'],
    ['20. Cron with 3 replicas?', 'Every replica runs the cron independently — fired <b>3 times per tick</b> in 9.2.', 'Use the queue’s <b>job scheduler</b> (1 job/tick) or a per-tick lock, and keep the job <b>idempotent</b> anyway.'],
    ['21. Worker dies after send?', 'BullMQ redelivers stalled jobs (at-least-once) → user got <b>2 emails</b> without protection (9.1).', 'Stack <b>3 idempotency layers</b> below and test each layer (12.4).'],
  ],
  { co: 18, crit: true }
)}
${emailLayersSvg()}`,
  },

  {
    t: 'G. Real time and microservices',
    body: `
${realtimeMicroSvg()}
${two(
  box('Q22 · Authenticate WebSockets', 'Authenticate at the <b>handshake</b> in a Socket.IO middleware registered in <code class="i">afterInit</code>, plus an Origin allow-list (<code class="i">allowRequest</code>). <code class="i">@UseGuards</code> on the gateway does not block the connection, and checking in <code class="i">handleConnection</code> let <b>21 messages</b> through in 100 ms (10.2).', 'lam'),
  box('Q23 · When split into microservices?', 'Only when a part needs <b>independent deployment or scaling</b> and the <b>team boundary matches</b>. Local call = <b>0.3 µs</b> vs <b>57–107 µs</b> over TCP on the same machine (10.4) — before network, consistency, and ops costs. Start as a <b>modular monolith</b> with event boundaries.', 'xanh')
)}`,
  },

  {
    t: 'H. Production: Dockerfile & Kubernetes probes',
    body: `
${dockerSvg()}
${bang(
  ['Probe (Q25)', 'Question it answers', 'Dependency rule & 12.6 follow-up'],
  [
    ['Liveness', '“Restart me if false”', '<b>No dependencies</b> — otherwise a database outage restarts every pod at once.'],
    ['Readiness', '“Send me traffic”', '<b>Hard dependencies only.</b> Follow-up from 12.6: once Redis became optional, should readiness still check it?'],
  ],
  { co: 19, crit: true }
)}`,
  },

  {
    t: 'I. Map NestJS to Spring in one breath (Q26)',
    body: `
${bang(
  ['NestJS', 'Spring Boot equivalent', 'Role'],
  [
    ['<code class="i">@Module</code>', '<code class="i">@Configuration</code> + component scan boundary', 'Groups providers & defines visibility'],
    ['Provider', '<code class="i">@Bean</code> / <code class="i">@Component</code>', 'Object managed by DI container'],
    ['<code class="i">@Injectable()</code>', '<code class="i">@Service</code>', 'Marks a class as injectable'],
    ['Guard', 'Spring Security filter / <code class="i">@PreAuthorize</code>', 'Authentication &amp; authorization per route'],
    ['Pipe', '<code class="i">@Valid</code> + converters', 'Input validation &amp; type transform'],
    ['Interceptor', '<code class="i">HandlerInterceptor</code> / AOP', 'Wrap handler before &amp; after'],
    ['Exception filter', '<code class="i">@ControllerAdvice</code>', 'Centralized error-to-HTTP mapping'],
  ],
  { co: 18, crit: true }
)}
${box('3 architectural differences to add (2.6)', '1) Nest resolves by <b>runtime type tokens</b> from TypeScript metadata. 2) Modules must <b>export explicitly</b>. 3) <b>No proxies</b> by default.', 'lam')}`,
  },

  {
    t: 'Questions to ask & the live coding round',
    body: `
${icards([
  [icoTag, 'Versions & upgrades', '“Which <b>Nest version</b> and <b>Node version</b> are your projects on, and how do you upgrade?”'],
  [icoDoc, 'API contract workflow', '“Do you keep the <b>OpenAPI contract</b> in the repository? Who consumes it?”'],
  [icoCheck, 'CI quality gates', '“What does your <b>CI run</b> before a merge?”'],
  [icoTicket, 'First OJT ticket', '“For an <b>OJT student</b>, what would the first ticket typically be?”'],
], 2, { fs: 19 })}
${two(
  box('💼 On the job: 30–45 min live task', 'Outsourcing interviews often include a live task: <b>“add an endpoint with validation and a test”</b> in 30–45 minutes, sometimes on their starter repo. Practice with the <b>3-hour timed capstone (12.1)</b> and time yourself.', 'xanh'),
  box('Why these 4 questions work', 'Asking about <b>versions, OpenAPI contracts, CI, and first OJT tickets</b> shows you have worked in a real engineering workflow — and reveals how mature the team’s practices are.', 'lam')
)}`,
  },

  {
    t: 'Exercise: 30-minute drill & “a bug you found”',
    to: true,
    giua: true,
    body: `
${steps([
  'Pick <b>five questions at random</b>, answer each aloud in <b>under 60 seconds</b>, and record yourself.',
  'Review every recording: did it contain a <b>claim</b>, a piece of <b>evidence</b>, and a <b>limit</b>?',
  'Write one story from your own project for <b>“tell me about a bug you found”</b> in that exact shape.',
])}
${box('Model answer — “Tell me about a bug you found”', '<p style="margin:0;line-height:1.45">“My grader for the capstone reported <b>11 failures at once</b>. Before believing it I ran a case that had to succeed — it got <b>400</b> too. The grader built the end time with <code class="i">toISOString()</code>, which adds milliseconds our DTO rejects. Since then, any test tool I write gets <b>one must-pass case first</b>.”</p>', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Why can’t Nest inject a TypeScript <code class="i">interface</code>, and what two fixes work at runtime?</li>
  <li>How do you guarantee <b>no double booking</b> under concurrency — and what changes for a cross-row quota?</li>
  <li>What is the difference between <b>liveness</b> and <b>readiness</b> probes, and why must liveness skip the database?</li>
</ol>
${box('Answers', '1) Interfaces vanish at TS compile time (metadata becomes <code class="i">Object</code> → Nest reports <code class="i">"?"</code>); use an <b>abstract class</b> or string/symbol token with <code class="i">@Inject()</code>. 2) A database <code class="i">EXCLUDE</code> constraint on room + time range (49/50 leaked without it); for cross-row quotas use an <b>advisory lock</b> in the transaction (8/10 → 3). 3) Liveness = “restart me if false” (no deps, or a DB outage restarts every pod); Readiness = “send me traffic” (hard deps only).', 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li><b>26 questions in 9 groups</b>, every model answer tied to a result you measured</li>
  <li>Answer as <b>Claim → Evidence → Limit</b> — and <b>say the number</b></li>
  <li>Don’t bluff on unfamiliar tools: <b>admit and route</b> to what you built (e.g. Redis transport)</li>
  <li>Ask back about <b>versions, OpenAPI contracts, CI, and first OJT tickets</b></li>
  <li>Prep for a <b>30–45 min live task</b> with the 3-hour timed capstone (12.1)</li>
</ul>
${box('Keep reviewing', '<b>NestJS 2.6</b> — Nest side-by-side with Spring (14-row table) · <b>NestJS 3.6</b> — Measured pipeline order (19/20 steps) · <b>Node.js 0.4</b> — Underlying Node/Express foundations', 'lam')}`,
  },
]);
