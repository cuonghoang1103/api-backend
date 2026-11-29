/**
 * sb-01-2 — Spring Boot · Chapter 1 · Lesson 1.2 "Sealed types, pattern matching & switch expressions" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html. Mọi mã nguồn và output thật (Java 21, TypeScript 5.9.3) giữ đúng từ bài web.
 */
import {
  lamDeck, java, ts, term, runJava,
  bang, two, cot, box, cards, icards, iconSvg, steps, hub, layers, flow, vsd, c, cap,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-01-2',
  code: 'SB 1.2',
  title: 'Sealed types, pattern matching & switch expressions',
  sub: 'sealed · permits · record patterns · guards · exhaustiveness',
};

/* SVG 1 — Everyday example: parcel tracking states + adding "Held at customs". */
const parcelSvg = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs><marker id="pa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  <marker id="pr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <g>
    <rect x="2" y="14" width="196" height="86" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="100" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Accepted</text>
    <text x="100" y="76" text-anchor="middle" font-size="16" fill="#555">warehouse ID</text>
  </g>
  <line x1="201" y1="57" x2="225" y2="57" stroke="#b85a2b" stroke-width="3" marker-end="url(#pa)"/>
  <g>
    <rect x="230" y="14" width="196" height="86" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="328" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">In transit</text>
    <text x="328" y="76" text-anchor="middle" font-size="16" fill="#555">sorting hub</text>
  </g>
  <line x1="429" y1="57" x2="453" y2="57" stroke="#b85a2b" stroke-width="3" marker-end="url(#pa)"/>
  <g>
    <rect x="458" y="14" width="196" height="86" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="556" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Out for delivery</text>
    <text x="556" y="76" text-anchor="middle" font-size="16" fill="#555">courier name</text>
  </g>
  <line x1="657" y1="57" x2="681" y2="57" stroke="#b85a2b" stroke-width="3" marker-end="url(#pa)"/>
  <g>
    <rect x="686" y="14" width="196" height="86" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="784" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Delivered</text>
    <text x="784" y="76" text-anchor="middle" font-size="16" fill="#555">who signed</text>
  </g>
  <line x1="885" y1="57" x2="909" y2="57" stroke="#b85a2b" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#pa)"/>
  <g>
    <rect x="914" y="14" width="194" height="86" rx="11" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
    <text x="1011" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Returned</text>
    <text x="1011" y="76" text-anchor="middle" font-size="16" fill="#555">return reason</text>
  </g>
  <rect x="10" y="144" width="290" height="110" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5"/>
  <text x="155" y="176" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">+ NEW STATE ADDED</text>
  <text x="155" y="208" text-anchor="middle" font-size="21" font-weight="800" fill="#262626">Held at customs</text>
  <text x="155" y="236" text-anchor="middle" font-size="16" fill="#555">customs office &amp; fee</text>
  <line x1="304" y1="199" x2="442" y2="199" stroke="#c0392b" stroke-width="3.5" marker-end="url(#pr)"/>
  <text x="373" y="186" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">compiler checks</text>
  <rect x="448" y="136" width="656" height="126" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="776" y="162" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Every place reading the state must handle it</text>
  <rect x="466" y="176" width="198" height="72" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="565" y="206" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Tracking screen</text>
  <text x="565" y="232" text-anchor="middle" font-size="16" fill="#c0392b">update required</text>
  <rect x="677" y="176" width="198" height="72" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="776" y="206" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">SMS template</text>
  <text x="776" y="232" text-anchor="middle" font-size="16" fill="#c0392b">update required</text>
  <rect x="888" y="176" width="198" height="72" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="987" y="206" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Ops report</text>
  <text x="987" y="232" text-anchor="middle" font-size="16" fill="#c0392b">update required</text>
</svg>`;

/* SVG 2 — Closed hierarchy of BookingStatus (sum type / ADT). */
const sealedTreeSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs><marker id="st" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="265" y="6" width="580" height="68" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">sealed interface BookingStatus</text>
  <text x="555" y="61" text-anchor="middle" font-size="16" fill="#555">permits ONLY these 4 records — closed set (Java 17, JEP 409)</text>
  <line x1="555" y1="74" x2="555" y2="98" stroke="#b85a2b" stroke-width="3"/>
  <line x1="132" y1="98" x2="978" y2="98" stroke="#b85a2b" stroke-width="3"/>
  <line x1="132" y1="98" x2="132" y2="122" stroke="#b85a2b" stroke-width="3" marker-end="url(#st)"/>
  <line x1="414" y1="98" x2="414" y2="122" stroke="#b85a2b" stroke-width="3" marker-end="url(#st)"/>
  <line x1="696" y1="98" x2="696" y2="122" stroke="#b85a2b" stroke-width="3" marker-end="url(#st)"/>
  <line x1="978" y1="98" x2="978" y2="122" stroke="#b85a2b" stroke-width="3" marker-end="url(#st)"/>
  <rect x="2" y="126" width="260" height="98" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="132" y="156" text-anchor="middle" font-size="20" font-weight="800" fill="#245077" font-family="Menlo,monospace">Pending()</text>
  <text x="132" y="185" text-anchor="middle" font-size="16" fill="#555">no extra fields</text>
  <text x="132" y="210" text-anchor="middle" font-size="16" fill="#777">waiting for review</text>
  <rect x="284" y="126" width="260" height="98" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="414" y="156" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">Approved</text>
  <text x="414" y="185" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">String by</text>
  <text x="414" y="210" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">LocalDateTime at</text>
  <rect x="566" y="126" width="260" height="98" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="696" y="156" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">Rejected</text>
  <text x="696" y="185" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">String by</text>
  <text x="696" y="210" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">String reason</text>
  <rect x="848" y="126" width="260" height="98" rx="11" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="978" y="156" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">Cancelled</text>
  <text x="978" y="185" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">LocalDateTime at</text>
  <text x="978" y="210" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">boolean late</text>
</svg>`;

/* SVG 3 — Evolution of instanceof: Java 8 → Java 16 → Java 21. */
const evoSvg = () => `<svg viewBox="0 0 1110 112" width="1110" height="112" font-family="Arial">
  <defs><marker id="ev" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="2" y="8" width="330" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="167" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Java 8 · manual cast</text>
  <text x="167" y="76" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">instanceof Circle + (Circle) o</text>
  <line x1="336" y1="56" x2="384" y2="56" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ev)"/>
  <rect x="390" y="8" width="330" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Java 16 · type pattern</text>
  <text x="555" y="76" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">instanceof Circle c &amp;&amp; c.r()&gt;0</text>
  <line x1="724" y1="56" x2="772" y2="56" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ev)"/>
  <rect x="778" y="8" width="330" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="943" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Java 21 · record pattern</text>
  <text x="943" y="76" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">instanceof Square(double side)</text>
</svg>`;

/* SVG 4 — Knight Capital incident (1 August 2012): 8 trading servers, 1 missed deploy. */
const knightSvg = () => {
  const srv = [
    [16, 40, 'S1', 'new', false], [104, 40, 'S2', 'new', false], [192, 40, 'S3', 'new', false], [280, 40, 'S4', 'new', false],
    [16, 118, 'S5', 'new', false], [104, 118, 'S6', 'new', false], [192, 118, 'S7', 'new', false], [280, 118, 'S8', 'OLD!', true],
  ].map(([x, y, id, st, bad]) =>
    `<rect x="${x}" y="${y}" width="78" height="64" rx="9" fill="${bad ? '#fdf0ee' : '#f1f9f4'}" stroke="${bad ? '#c0392b' : '#2f7d4f'}" stroke-width="${bad ? 3 : 2}"/>` +
    `<text x="${x + 39}" y="${y + 28}" text-anchor="middle" font-size="18" font-weight="800" fill="${bad ? '#a52a1d' : '#1f6b40'}">${id}</text>` +
    `<text x="${x + 39}" y="${y + 52}" text-anchor="middle" font-size="16" font-weight="${bad ? 800 : 400}" fill="${bad ? '#c0392b' : '#555'}">${st}</text>`
  ).join('');
  return `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <defs><marker id="kr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <text x="187" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">8 Trading Servers (1 Aug 2012)</text>
  ${srv}
  <text x="187" y="212" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Server #8 missed the deploy</text>
  <line x1="364" y1="150" x2="480" y2="150" stroke="#c0392b" stroke-width="3.5" marker-end="url(#kr)"/>
  <text x="422" y="136" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">reused flag</text>
  <rect x="488" y="40" width="290" height="142" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="633" y="74" text-anchor="middle" font-size="18" fill="#555">Woke up dead code:</text>
  <text x="633" y="112" text-anchor="middle" font-size="26" font-weight="800" fill="#c0392b">“Power Peg”</text>
  <text x="633" y="144" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">millions of orders sent</text>
  <text x="633" y="168" text-anchor="middle" font-size="16" fill="#555">for ~45 minutes</text>
  <line x1="782" y1="111" x2="842" y2="111" stroke="#c0392b" stroke-width="3.5" marker-end="url(#kr)"/>
  <rect x="850" y="40" width="252" height="142" rx="12" fill="#c0392b"/>
  <text x="976" y="78" text-anchor="middle" font-size="18" fill="#ffd8d4">Total loss</text>
  <text x="976" y="122" text-anchor="middle" font-size="30" font-weight="800" fill="#fff">&gt;$460 million</text>
  <text x="976" y="158" text-anchor="middle" font-size="17" fill="#ffd8d4">sold within months</text>
  <text x="794" y="212" text-anchor="middle" font-size="16" fill="#666">Source: SEC Release No. 70694 (16 October 2013)</text>
</svg>`;
};

/* SVG 5 — Decision tree: open interface vs enum vs sealed + record. */
const decisionSvg = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <defs><marker id="dt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="58" width="236" height="86" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="124" y="94" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Closed, fixed</text>
  <text x="124" y="122" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">set of cases?</text>
  <path d="M242,84 L344,40" stroke="#b85a2b" stroke-width="3" marker-end="url(#dt)"/>
  <text x="282" y="48" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">No</text>
  <rect x="350" y="6" width="316" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="508" y="35" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">interface / abstract class</text>
  <text x="508" y="59" text-anchor="middle" font-size="16" fill="#555">open for plugins &amp; extensions</text>
  <path d="M242,120 L344,148" stroke="#b85a2b" stroke-width="3" marker-end="url(#dt)"/>
  <text x="282" y="156" text-anchor="middle" font-size="16" font-weight="800" fill="#2f7d4f">Yes</text>
  <rect x="350" y="106" width="246" height="86" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="473" y="142" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Different fields</text>
  <text x="473" y="170" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">per case?</text>
  <path d="M596,130 L712,92" stroke="#b85a2b" stroke-width="3" marker-end="url(#dt)"/>
  <text x="648" y="96" text-anchor="middle" font-size="16" font-weight="800" fill="#336791">No</text>
  <rect x="718" y="56" width="386" height="66" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="911" y="85" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">enum</text>
  <text x="911" y="109" text-anchor="middle" font-size="16" fill="#555">same shape — simple status codes</text>
  <path d="M596,166 L712,166" stroke="#b85a2b" stroke-width="3" marker-end="url(#dt)"/>
  <text x="654" y="190" text-anchor="middle" font-size="16" font-weight="800" fill="#2f7d4f">Yes</text>
  <rect x="718" y="134" width="386" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="911" y="163" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">sealed interface + record</text>
  <text x="911" y="187" text-anchor="middle" font-size="16" fill="#555">sum type + exhaustive switch</text>
</svg>`;

/* SVG 6 — Practice target: 4 Payment records (Card added in step 3). */
const paymentSvg = () => `<svg viewBox="0 0 1110 100" width="1110" height="100" font-family="Arial">
  <rect x="2" y="6" width="252" height="88" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="128" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077" font-family="Menlo,monospace">Cash</text>
  <text x="128" y="70" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">long amount</text>
  <rect x="274" y="6" width="290" height="88" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="419" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">BankTransfer</text>
  <text x="419" y="70" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">amount · bank · ref</text>
  <rect x="584" y="6" width="248" height="88" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="708" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">Momo</text>
  <text x="708" y="70" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">amount · phone</text>
  <rect x="852" y="6" width="256" height="88" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="980" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">+ Card (step 3)</text>
  <text x="980" y="70" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">last4 · amount</text>
</svg>`;

const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#336791');
const icoBranch = iconSvg('<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H15.5M6 8.5V14a4 4 0 0 0 4 4h5.5"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 3l8 3.5v5.5c0 4.5-3.3 8.1-8 9.5-4.7-1.4-8-5-8-9.5V6.5L12 3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoAlert = iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 9v5M12 17h.01"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 1 — Modern Java (1)', bai: '1.2' }, [
  {
    cover: true,
    t: 'Sealed types, pattern matching<br>&amp; switch expressions',
    sub: 'Closed hierarchies, record patterns, guards —<br>and letting the Java compiler catch every forgotten state.',
  },

  {
    t: 'What you will get from this lesson',
    body: `<p style="margin:0">Four modern Java (17–21) skills you will build and apply in LabFlow:</p>
${icards([
      [icoLock, 'Closed hierarchies', `Use ${c('sealed')} + ${c('permits')} + ${c('record')} to model a <b>sum type</b> where each state carries only its own data.`],
      [icoBranch, 'Modern switch (Java 14–21)', `Arrow labels (no fall-through), type &amp; record patterns, ${c('when')} guards, and explicit ${c('case null')}.`],
      [icoShield, 'Compile-time exhaustiveness', `Drop ${c('default')} and let ${c('javac')} refuse to build whenever a new state is forgotten anywhere.`],
      [icoAlert, 'Production &amp; real incidents', `Spring Boot patterns (${c('BookingResult')}), TypeScript comparison, and the 2012 <b>Knight Capital</b> bug.`],
    ], 2, { fs: 20 })}
${box('LabFlow booking example', 'A LabFlow booking is always in <b>exactly one</b> state: pending, approved, rejected, or cancelled — and each state carries different data (who approved, why rejected, when cancelled).', 'lam')}`,
  },

  {
    t: 'Everyday example first: parcel tracking',
    body: `${parcelSvg()}
<p style="font-size:23px;margin:0">A parcel is always in <b>one fixed state</b>, and each state carries different details (warehouse, courier, signer). When the company adds <b>“Held at customs”</b>, every screen, SMS template and report must learn it.</p>
${two(
  box('Without sealed types', 'You search the codebase by hand and hope nobody missed a screen or report.', 'do2'),
  box('With sealed types', 'The <b>compiler</b> walks around the office checking that every single place was updated.', 'xanh'),
)}`,
  },

  {
    t: 'The old ways — and their holes',
    body: `<p style="margin:0">Before Java 17, modelling states with different per-state data forced an awkward trade-off:</p>
${bang(
      ['Criterion', c('enum Status'), c('abstract class Status'), `${c('sealed')} + ${c('record')}`],
      [
        ['Closed set of states?', '<span class="xanh">✓ Yes</span> — fixed list', '<span class="do">✗ No</span> — anyone can subclass', '<span class="xanh">✓ Yes</span> — listed in ' + c('permits')],
        ['Different fields per state?', '<span class="do">✗ No</span> — nullable columns on Booking', '<span class="xanh">✓ Yes</span> — subclass fields', '<span class="xanh">✓ Yes</span> — each record differs'],
        ['Exhaustive switch?', 'Only if no ' + c('default'), '<span class="do">✗ Needs</span> ' + c('default'), '<span class="xanh">✓ Checked</span> without ' + c('default')],
        ['Safe when adding a state?', 'Easy to hide behind ' + c('default'), 'Silent fallback at runtime', '<span class="xanh">✓ Build fails</span> until fixed'],
      ],
      { crit: true, co: 20, hl: [3] },
    )}
${box('Both old ways lead to the same dangerous line', `${c('default: // should not happen')} — compiles cleanly, then silently mishandles new states in production.`, 'do2')}`,
  },

  {
    t: 'sealed: a closed hierarchy (sum type)',
    body: `${sealedTreeSvg()}
${java(`sealed interface BookingStatus permits Pending, Approved, Rejected, Cancelled {}
record Pending() implements BookingStatus {}
record Approved(String by, LocalDateTime at) implements BookingStatus {}
record Rejected(String by, String reason) implements BookingStatus {}
record Cancelled(LocalDateTime at, boolean late) implements BookingStatus {}`, { sm: true, hl: [1] })}
${box('Sum type (ADT)', 'In functional languages this is an <b>algebraic data type</b>: a value is <i>exactly one</i> of a closed list of alternatives, each carrying only the fields that make sense for it.', 'lam')}`,
  },

  {
    t: 'Pattern matching in a switch expression',
    body: `${runJava(`static String describe(BookingStatus s) {
    return switch (s) {  // no default: the compiler knows all 4 kinds
        case Pending p -> "Chờ duyệt";
        case Approved(var by, var at) -> "Đã duyệt bởi " + by + " lúc " + at.toLocalTime();
        case Rejected(var by, var reason) when reason.isBlank() -> "Bị từ chối bởi " + by;
        case Rejected(var by, var reason) -> "Bị từ chối bởi " + by + ": " + reason;
        case Cancelled(var at, var late) -> late ? "Huỷ muộn (tính phí)" : "Đã huỷ";
    };
}`, `$ java Status.java
Chờ duyệt
Đã duyệt bởi cô Lan lúc 09:30
Bị từ chối bởi thầy Hùng: trùng lịch thi
Bị từ chối bởi thầy Hùng
Huỷ muộn (tính phí)`, { sm: true, hl: [2, 4, 5], hlOut: [4, 5] })}
${box('Inputs in main()', `Tested at 09:30: ${c('Pending()')}, ${c('Approved("cô Lan", t)')}, ${c('Rejected')} (reason &amp; blank ${c('" "')}), <span style="white-space:nowrap">${c('Cancelled(t, true)')}</span>.`, 'xanh')}`,
  },

  {
    t: 'Five features in one switch expression',
    body: `${hub(['Pattern', 'switch'], [
      { t: 'Switch expression', s: 'yields a value · -> never falls', mau: '#e08a1e' },
      { t: 'Type pattern', s: 'case Pending p — match & bind', mau: '#336791' },
      { t: 'Record pattern (21)', s: 'Approved(var by, var at) · JEP 440', mau: '#2f7d4f' },
      { t: 'Guard (when)', s: 'extra check · specific case first', mau: '#c0392b' },
      { t: 'Exhaustiveness', s: 'no default · all 4 types checked', mau: '#b85a2b' },
    ], { w: 1110, h: 435, bw: 326, bh: 82, fs: 20 })}
<p style="font-size:21px;margin:0;text-align:center">One concise expression replaces ${c('instanceof')}, manual casts, ${c('break')} statements, and defensive ${c('default')} branches.</p>`,
  },

  {
    t: 'The payoff: add a state, catch every switch',
    body: `${flow([
      { t: 'Add NoShow', s: 'to permits list', mau: '#336791' },
      { t: 'Run javac', s: 'rebuild project', mau: '#e08a1e' },
      { t: 'Red build!', s: 'every switch listed', mau: '#c0392b' },
      { t: 'Handle NoShow', s: 'build turns green', mau: '#2f7d4f' },
    ], { w: 1110, h: 120, fs: 21 })}
${term(`$ javac ThemTrangThai.java   # added record NoShow() implements BookingStatus {} to permits
ThemTrangThai.java:13: error: the switch expression does not cover all possible input values
        return switch (s) {
               ^
1 error`, { sm: true, hl: [2] })}
${two(
  box('Golden rule', `When you switch over a ${c('sealed')} type or an ${c('enum')}, <b>do not</b> write ${c('default')}. Let compile-time exhaustiveness work for you.`, 'xanh'),
  box('In Chapter 1 lab', `Adding ${c('NoShow')} triggers <b>3 compile errors</b> across the service — the build stays red until every switch decides what a no-show means.`, 'lam'),
)}`,
  },

  {
    t: 'How we got here (1/2): instanceof evolution',
    body: `${evoSvg()}
${two(
  cot(
    `<div style="font-weight:800;font-size:19px;color:#a52a1d">Java 8: instanceof + manual cast</div>`,
    java(`static double areaOld(Object o) {
    if (o instanceof Circle) {
        Circle c = (Circle) o;
        return Math.PI * c.r() * c.r();
    } else if (o instanceof Square) {
        Square s = (Square) o;
        return s.side() * s.side();
    }
    return 0; // silent default!
}`, { sm: true, hl: [3, 6, 9] }),
  ),
  cot(
    `<div style="font-weight:800;font-size:19px;color:#1f6b40">Java 16 &amp; 21: pattern matching</div>`,
    java(`static double areaPattern(Object o) {
    if (o instanceof Circle c && c.r() > 0)
        return Math.PI * c.r() * c.r();
    if (o instanceof Square(double side))
        return side * side; // Java 21
    return 0;
}`, { sm: true, hl: [2, 4] }),
    box('Why it is cleaner', `${c('o instanceof Circle c')} tests and binds in one step — ${c('c')} is immediately usable after ${c('&&')}.`, 'xanh'),
  ),
)}
${cap('Both return 3.14 for new Circle(1) and 9.00 for new Square(3) — shown in the real run of Cu.java on the next slide.')}`,
  },

  {
    t: 'How we got here (2/2): fall-through & null',
    body: `${two(
  java(`// Classic switch: missing break
static String oldSwitch(int code) {
    String r = "";
    switch (code) {
        case 1: r += "PENDING ";
        case 2: r += "APPROVED ";
            break;
        default: r += "UNKNOWN";
    }
    return r;
}`, { sm: true, hl: [5, 6] }),
  java(`// Java 21: explicit case null in switch
static String nullSafe(Object o) {
    return switch (o) {
        case null -> "null — xử lý được ngay...";
        case String s -> "chuỗi " + s.length() + " ký tự";
        default -> "khác";
    };
}
// Classic switch on null String -> NPE!
String s = null;
switch (s) { case "A" -> …; default -> …; }`, { sm: true, hl: [4, 11] }),
  'r46',
)}
${term(`$ java Cu.java
3.14 9.00
oldSwitch(1) = PENDING APPROVED 
null — xử lý được ngay trong switch (Java 21)
Exception in thread "main" java.lang.NullPointerException:
  Cannot invoke "String.hashCode()" because "<local2>" is null
	at Cu.main(Cu.java:46)`, { sm: true, hl: [3, 4, 5] })}
${cap('Arrow labels (->) make fall-through impossible; Java 21 pattern switch handles case null explicitly.')}`,
  },

  {
    t: 'What the compiler forbids: permits & dominance',
    body: `${java(`sealed interface BookingStatus permits Pending, Approved {}
record Pending() implements BookingStatus {}
record Approved(String by) implements BookingStatus {}
record Hacked() implements BookingStatus {}      // not in the permits list
static String f(BookingStatus s) {
    return switch (s) {
        case Approved a -> "duyệt";
        case Approved a when a.by().equals("admin") -> "admin duyệt"; // unreachable
        case Pending p -> "chờ";
    };
}`, { sm: true, hl: [4, 8] })}
${term(`$ javac Troi.java
Troi.java:5: error: class is not allowed to extend sealed class: BookingStatus
  (as it is not listed in its 'permits' clause)
    record Hacked() implements BookingStatus {}
Troi.java:9: error: this case label is dominated by a preceding case label
        case Approved a when a.by().equals("admin") -> "admin duyệt";
2 errors`, { sm: true, hl: [2, 5] })}
${cap('Nobody outside permits can join the hierarchy — and an unguarded case before a guarded one is caught as "dominated".')}`,
  },

  {
    t: 'Java 21 traps & common mistakes',
    body: `<p style="margin:0">Three common mistakes when moving from classic Java switches to Java 21:</p>
${vsd(
  `<ul style="font-size:19px;gap:6px">
<li>Writing ${c('default ->')} on a ${c('sealed')} switch (silently swallows future states)</li>
<li>Putting guarded ${c('case Approved a when …')} <b>after</b> unguarded ${c('case Approved a')}</li>
<li>Using ${c('_')} on Java 21:<br>${c('case Approved(var by, _)')}</li>
</ul>`,
  `<ul style="font-size:19px;gap:6px">
<li><b>Omit</b> ${c('default')} — let ${c('javac')} verify every permitted type</li>
<li>Put the <b>specific guarded case first</b>, general case second</li>
<li>On Java 21 write ${c('var ignored')} or a type pattern (${c('_')} is final in <b>Java 22</b>, JEP 456)</li>
</ul>`,
)}
${term(`$ javac Gach.java      # case Approved(var by, _) -> by;
Gach.java:4: error: unnamed variables are a preview feature and are disabled by default.
        return switch (o) { case Approved(var by, _) -> by; default -> "?"; };
                                                  ^
  (use --enable-preview to enable unnamed variables)
1 error`, { sm: true, hl: [2] })}`,
  },

  {
    t: 'Using sealed types in Spring Boot',
    body: `${layers([
      { t: 'Controller', s: 'BookingResult → 201 / 409 / 422', mau: '#e08a1e', ben: 'Explicit results instead of exceptions' },
      { t: 'Service', s: 'switch (booking.status())', mau: '#336791', ben: 'Compiler-checked state transitions' },
      { t: 'Repository & JSON', s: 'status col · @JsonTypeInfo', mau: '#2f7d4f', ben: 'Maps DB rows ↔ records (Ch. 4)' },
    ], { bh: 72, gap: 28, fs: 21, mui: ['calls service → BookingResult', 'loads / saves BookingStatus'] })}
${cards([
  ['Domain state', 'Service decides valid transitions with a switch (e.g., an approved booking may only be cancelled).'],
  ['Result sum types', `${c('BookingResult')} permits ${c('Created')}, ${c('Conflict')}, ${c('LabClosed')} — maps cleanly to HTTP codes.`],
  ['Storage &amp; JSON', `DB keeps ${c('status')} + nullable columns like ${c('rejected_reason')}; Jackson supports sealed via ${c('@JsonTypeInfo')}.`],
], 3)}`,
  },

  {
    t: 'Real incident: Knight Capital (1 August 2012)',
    body: `${knightSvg()}
${two(
  box('Root cause', `New trading code <b>repurposed an old flag</b>. On the un-updated eighth server, that flag still switched on dead “Power Peg” code — the exact bug a silent ${c('default')} or reused enum constant causes.`, 'do2'),
  box('Defence: Code + Operations', `<b>In code:</b> sealed types, never reuse a constant, no ${c('default')} so new states break the build.<br><b>In ops:</b> automated deploy to all servers + kill switch (Ch. 17).`, 'xanh'),
)}`,
  },

  {
    t: 'Compared with TypeScript',
    body: `${two(
  cot(
    ts(`type BookingStatus =
  | { kind: "pending" }
  | { kind: "approved"; by: string }
  | { kind: "rejected"; by: string; reason: string }
  | { kind: "noShow" };`, { sm: true, hl: [5] }),
    box('Discriminated union', `<span style="font-size:19px">Tagged by ${c('kind')} — counterpart to Java’s ${c('sealed')} + ${c('record')}; adding ${c('"noShow"')} breaks ${c('never')}.</span>`, ''),
  ),
  ts(`function describe(s: BookingStatus): string {
  switch (s.kind) {
    case "pending":  return "Chờ duyệt";
    case "approved": return "Đã duyệt bởi " + s.by;
    case "rejected": return "Bị từ chối: " + s.reason;
    default: {
      const never: never = s;
      return never;
    }
  }
}`, { sm: true, hl: [7] }),
)}
${term(`$ tsc --noEmit --strict status.ts      # TypeScript 5.9.3
status.ts(13,13): error TS2322: Type '{ kind: "noShow"; }' is not assignable to type 'never'.`, { sm: true, hl: [2], title: 'terminal · TypeScript 5.9.3' })}
${box('Key difference', `TypeScript’s ${c('never')} check is a <b>convention you must remember to write</b>; Java’s switch expression enforces exhaustiveness automatically, and ${c('permits')} blocks new subtypes at runtime too.`, 'lam')}`,
  },

  {
    t: 'Choosing a model & interview corner',
    body: `${decisionSvg()}
${cards([
  ['🎤 “What is a sealed class?”', `A class or interface that lists permitted subtypes via ${c('permits')}. Models a closed set and enables exhaustive switch without ${c('default')}.`],
  ['🎤 “Enum or sealed interface?”', `${c('enum')} when every case has the same shape; ${c('sealed')} + ${c('record')} when alternatives carry different data.`],
  ['🎤 “Switch Java 8 → 21?”', `Arrow labels (no fall-through), switch expressions, type &amp; record patterns, ${c('when')} guards, ${c('case null')}, exhaustiveness.`],
], 3)}`,
  },

  {
    t: 'Practice (20 min): lab booking payment',
    body: `${paymentSvg()}
${steps([
      `Model ${c('sealed interface Payment permits Cash, BankTransfer, Momo')} with each record carrying only its own fields.`,
      `Write ${c('String receiptLine(Payment p)')} using a switch expression and record patterns, <b>no ${c('default')}</b>. Transfers over <b>5,000,000 VND</b> print ${c('"needs accountant check"')} via a ${c('when')} guard.`,
      `Add ${c('record Card(String last4, long amount)')} to ${c('permits')} and read the compiler error before fixing it.`,
    ])}
${two(
  box('Done when', `The build fails with ${c('does not cover all possible input values')} after step 3, and passes again after adding ${c('Card')}.`, 'xanh'),
  box('Privacy hint', 'Receipts are often printed or emailed — mask personal data like full phone numbers rather than printing every digit.', 'lam'),
)}`,
  },

  {
    t: 'Practice solution: Payment & receiptLine',
    body: `${java(`sealed interface Payment permits Cash, BankTransfer, Momo, Card {}
record Cash(long amount) implements Payment {}
record BankTransfer(long amount, String bank, String ref) implements Payment {}
record Momo(long amount, String phone) implements Payment {}
record Card(String last4, long amount) implements Payment {}`, { sm: true })}
${java(`static String receiptLine(Payment p) {
    return switch (p) {
        case Cash(var amount) -> "Tiền mặt " + amount;
        case BankTransfer(var amount, var bank, var ref) when amount > 5_000_000 ->
            "CK " + bank + " " + ref + " — needs accountant check";
        case BankTransfer(var amount, var bank, var ref) -> "CK " + bank + " " + ref + " " + amount;
        case Momo(var amount, var phone) -> "Momo " + phone.substring(phone.length() - 3) + " " + amount;
        case Card(var last4, var amount) -> "Thẻ ****" + last4 + " " + amount;
    };
}`, { sm: true, hl: [4, 5, 7] })}
${two(
  box('Guard order', `<span style="font-size:19px">Guarded ${c('BankTransfer')} must come <b>before</b> the general case, or ${c('javac')} reports ${c('dominated')}.</span>`, 'xanh'),
  box('Masking PII', `<span style="font-size:19px">Showing only the last 3 phone digits protects personal data on printed or emailed receipts.</span>`, 'lam'),
)}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why should you omit ${c('default')} when switching over a ${c('sealed')} interface or ${c('enum')}?</li>
<li>Why does placing ${c('case Approved a')} before<br>${c('case Approved a when a.by().equals("admin")')} fail to compile?</li>
<li>Why does ${c('case Approved(var by, _)')} fail on Java 21 — and what should you write instead?</li>
</ol>
${box('Answers', `1) So the compiler enforces exhaustiveness and breaks the build whenever a new permitted type is added. 2) The unguarded case already matches every ${c('Approved')}, so the guarded case is unreachable (“dominated”). 3) Unnamed patterns (${c('_')}) are a preview feature in Java 21 (final in Java 22, JEP 456); write ${c('var ignored')} or use a type pattern.`, 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `${bang(
      ['Term', 'Meaning'],
      [
        ['Sealed / ' + c('permits'), 'Restricts direct subtypes to a closed list (Java 17, JEP 409).'],
        ['Sum type (ADT)', 'A value is one of several alternatives, each with its own fields (' + c('sealed') + ' + ' + c('record') + ').'],
        ['Switch expression', 'Yields a value; arrow labels (' + c('->') + ') prevent fall-through (Java 14).'],
        ['Type / record pattern', c('case Pending p') + ' / ' + c('case Approved(var by, var at)') + ' — match &amp; unpack (Java 21, JEP 440/441).'],
        ['Guard (' + c('when') + ')', 'Extra condition on a case; more specific case must come first.'],
        ['Exhaustiveness &amp; dominance', 'Compiler proves all cases covered and rejects unreachable cases after general ones.'],
      ],
      { crit: true, co: 18 },
    )}
${two(
  box('Takeaway', `Model closed states with ${c('sealed')} + ${c('record')}, switch without ${c('default')}, never repurpose a state.`, 'xanh'),
  box('Go deeper &amp; next', 'Docs: <b>JEP 409</b> (Sealed) · <b>JEP 440</b> (Record Patterns) · <b>JEP 441</b> (Pattern Switch) · Next: <b>Lesson 1.3</b>.', 'lam'),
)}`,
  },
]);
