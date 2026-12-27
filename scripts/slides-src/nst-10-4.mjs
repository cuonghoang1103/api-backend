/**
 * nst-10-4 — NestJS · Chapter 10 · Lesson 10.4 "When not to split: a modular monolith first".
 * Nguồn: ngu-canh/bai-web.html (Chapter 10 · Lesson 10.4). Mọi mã và output đo đạc giữ nguyên từ bài web.
 */
import { lamDeck, ts, term, bang, two, box, steps, icards, iconSvg, hub, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-10-4',
  code: 'NEST 10.4',
  title: 'When not to split: a modular monolith first',
  sub: 'Measure the network hop · NestJS module contracts · Data ownership',
};

/* SVG 1: One flat with 3 lockable rooms vs 3 separate flats. */
const flatsSvg = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <rect x="8" y="8" width="510" height="258" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="263" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">One flat · 3 lockable rooms</text>
  <rect x="30" y="58" width="142" height="78" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="101" y="92" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Room A</text>
  <text x="101" y="120" text-anchor="middle" font-size="16" fill="#555">lockable door</text>
  <rect x="192" y="58" width="142" height="78" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="263" y="92" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Room B</text>
  <text x="263" y="120" text-anchor="middle" font-size="16" fill="#555">lockable door</text>
  <rect x="354" y="58" width="142" height="78" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="425" y="92" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Room C</text>
  <text x="425" y="120" text-anchor="middle" font-size="16" fill="#555">lockable door</text>
  <rect x="30" y="152" width="466" height="50" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="263" y="183" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">1 kitchen · 1 electric bill · 1 front door key</text>
  <text x="263" y="242" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">= Modular monolith (boundaries in one process)</text>

  <circle cx="555" cy="138" r="24" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="145" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">vs</text>

  <rect x="592" y="8" width="510" height="258" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="847" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Three separate flats</text>
  <rect x="614" y="58" width="140" height="96" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="684" y="88" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">Flat 1</text>
  <text x="684" y="114" text-anchor="middle" font-size="16" fill="#555">own kitchen</text>
  <text x="684" y="138" text-anchor="middle" font-size="16" fill="#555">own bill</text>
  <rect x="777" y="58" width="140" height="96" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="847" y="88" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">Flat 2</text>
  <text x="847" y="114" text-anchor="middle" font-size="16" fill="#555">own kitchen</text>
  <text x="847" y="138" text-anchor="middle" font-size="16" fill="#555">own bill</text>
  <rect x="940" y="58" width="140" height="96" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="1010" y="88" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">Flat 3</text>
  <text x="1010" y="114" text-anchor="middle" font-size="16" fill="#555">own kitchen</text>
  <text x="1010" y="138" text-anchor="middle" font-size="16" fill="#555">own bill</text>
  <line x1="684" y1="156" x2="684" y2="188" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4"/>
  <line x1="1010" y1="156" x2="1010" y2="188" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4"/>
  <line x1="684" y1="188" x2="1010" y2="188" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4"/>
  <rect x="702" y="170" width="290" height="34" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="847" y="193" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Phone call to borrow salt</text>
  <text x="847" y="242" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">= Microservices (network hop every call)</text>
</svg>`;

/* SVG 2: Measured latency bars (in-process vs localhost TCP). */
const benchSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <rect x="8" y="8" width="874" height="216" rx="12" fill="#fafafa" stroke="#d8d8d8" stroke-width="2"/>
  <text x="218" y="48" text-anchor="end" font-size="18" font-weight="700" fill="#1f6b40">In-process p50</text>
  <rect x="232" y="28" width="4" height="28" rx="2" fill="#2f7d4f"/>
  <text x="248" y="48" font-size="18" font-weight="800" fill="#1f6b40">0.3 µs  (p99: 0.6–1.5 µs · 0 errors)</text>

  <text x="218" y="100" text-anchor="end" font-size="18" font-weight="700" fill="#b85a2b">Localhost TCP p50</text>
  <rect x="232" y="80" width="170" height="28" rx="5" fill="#e08a1e"/>
  <text x="414" y="100" font-size="18" font-weight="800" fill="#b85a2b">57–107 µs  (200–300× slower)</text>

  <text x="218" y="152" text-anchor="end" font-size="18" font-weight="700" fill="#c0392b">Localhost TCP p99</text>
  <rect x="232" y="132" width="500" height="28" rx="5" fill="#c0392b"/>
  <text x="744" y="152" font-size="18" font-weight="800" fill="#c0392b">220–340 µs</text>

  <text x="218" y="202" text-anchor="end" font-size="18" font-weight="700" fill="#a52a1d">TCP · service down</text>
  <rect x="232" y="180" width="626" height="32" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="545" y="202" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">5,000 / 5,000 calls FAILED (p50 8.0 µs · p99 34.2 µs)</text>

  <rect x="900" y="8" width="202" height="216" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="1001" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">5,000 calls</text>
  <text x="1001" y="68" text-anchor="middle" font-size="16" fill="#555">same machine</text>
  <line x1="924" y1="84" x2="1078" y2="84" stroke="#e3c9ae" stroke-width="2"/>
  <text x="1001" y="114" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">0.00 s</text>
  <text x="1001" y="136" text-anchor="middle" font-size="16" fill="#555">in-process</text>
  <text x="1001" y="176" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">0.41–0.63 s</text>
  <text x="1001" y="198" text-anchor="middle" font-size="16" fill="#555">localhost TCP</text>
</svg>`;

/* SVG 3: NestJS module boundary + exported abstract contract (PhongApi). */
const boundarySvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="mb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="8" width="1094" height="262" rx="16" fill="#fafafa" stroke="#8a8a8a" stroke-width="2" stroke-dasharray="8 6"/>
  <text x="28" y="34" font-size="16" font-weight="800" fill="#666">ONE NODE.JS PROCESS · ONE DEPLOYABLE</text>

  <rect x="30" y="50" width="320" height="202" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="190" y="80" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">BookingsModule</text>
  <rect x="54" y="98" width="272" height="92" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="190" y="132" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">BookingsService</text>
  <text x="190" y="164" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">this.phong.lay(id)</text>
  <text x="190" y="230" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">imports: [RoomsModule]</text>

  <rect x="424" y="84" width="218" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="533" y="120" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">PhongApi</text>
  <text x="533" y="148" text-anchor="middle" font-size="17" fill="#555">abstract class</text>
  <text x="533" y="176" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">exported DI token</text>

  <line x1="328" y1="142" x2="418" y2="142" stroke="#336791" stroke-width="3.5" marker-end="url(#mb)"/>
  <text x="373" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">uses</text>

  <rect x="716" y="50" width="364" height="202" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="898" y="80" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">RoomsModule</text>
  <rect x="742" y="96" width="312" height="52" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="898" y="128" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">PhongTaiCho (private)</text>
  <rect x="742" y="160" width="312" height="52" rx="8" fill="#fff" stroke="#8a8a8a" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="898" y="192" text-anchor="middle" font-size="18" fill="#555">PhongQuaMang (private)</text>
  <text x="898" y="238" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">exports: [PhongApi]</text>

  <line x1="740" y1="126" x2="648" y2="140" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#mg)"/>
  <text x="688" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">binds</text>

  <rect x="386" y="218" width="294" height="34" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="533" y="241" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">✗ cannot see PhongTaiCho</text>
</svg>`;

/* SVG 4: Strangler toggle TACH=0 vs TACH=1 behind PhongApi. */
const stranglerSvg = () => `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
  <defs>
    <marker id="ms" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ms2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="8" width="484" height="178" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="250" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">TACH=0 · In-process (0.3 µs)</text>
  <rect x="24" y="56" width="140" height="66" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="94" y="84" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">BookingsSvc</text>
  <text x="94" y="108" text-anchor="middle" font-size="16" fill="#555">caller</text>
  <line x1="164" y1="89" x2="192" y2="89" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ms2)"/>
  <rect x="196" y="56" width="104" height="66" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="248" y="95" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">PhongApi</text>
  <line x1="300" y1="89" x2="328" y2="89" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ms2)"/>
  <rect x="332" y="56" width="144" height="66" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="404" y="84" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">PhongTaiCho</text>
  <text x="404" y="108" text-anchor="middle" font-size="16" fill="#555">function call</text>
  <text x="250" y="162" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">useClass: PhongTaiCho</text>

  <line x1="500" y1="92" x2="598" y2="92" stroke="#b85a2b" stroke-width="4" marker-end="url(#ms)"/>
  <text x="550" y="76" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">TACH=1</text>
  <text x="550" y="118" text-anchor="middle" font-size="16" fill="#555">1-line swap</text>

  <rect x="608" y="8" width="494" height="178" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="855" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">TACH=1 · Split behind TCP</text>
  <rect x="622" y="56" width="140" height="66" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="692" y="84" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">BookingsSvc</text>
  <text x="692" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">unchanged</text>
  <line x1="762" y1="89" x2="788" y2="89" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ms)"/>
  <rect x="792" y="56" width="144" height="66" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="864" y="84" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">PhongQuaMang</text>
  <text x="864" y="108" text-anchor="middle" font-size="16" fill="#555">ClientProxy</text>
  <line x1="936" y1="89" x2="964" y2="89" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 3" marker-end="url(#ms)"/>
  <rect x="968" y="56" width="120" height="66" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="1028" y="84" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Rooms Svc</text>
  <text x="1028" y="108" text-anchor="middle" font-size="16" fill="#555">TCP :41982</text>
  <text x="855" y="162" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">useClass: PhongQuaMang</text>
</svg>`;

/* SVG 5: Decision tree — module, queue worker, or microservice. */
const decideSvg = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <defs><marker id="md" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="104" width="230" height="96" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="125" y="144" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Why do you</text>
  <text x="125" y="174" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">want to split?</text>

  <path d="M240,130 L316,52" stroke="#b85a2b" stroke-width="3" marker-end="url(#md)"/>
  <path d="M240,152 L316,152" stroke="#b85a2b" stroke-width="3" marker-end="url(#md)"/>
  <path d="M240,174 L316,254" stroke="#b85a2b" stroke-width="3" marker-end="url(#md)"/>

  <rect x="322" y="12" width="376" height="78" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="510" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">NestJS Module + Contract</text>
  <text x="510" y="72" text-anchor="middle" font-size="17" fill="#555">clean code &amp; ownership boundaries</text>

  <rect x="322" y="114" width="376" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="510" y="146" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Queue Worker (BullMQ)</text>
  <text x="510" y="174" text-anchor="middle" font-size="17" fill="#555">slow or CPU-heavy jobs (Chapter 9)</text>

  <rect x="322" y="216" width="376" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="510" y="248" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Separate Microservice</text>
  <text x="510" y="276" text-anchor="middle" font-size="17" fill="#555">scale, team cadence, PCI, runtime</text>

  <text x="720" y="42" font-size="19" font-weight="800" fill="#1f6b40">default for new projects</text>
  <text x="720" y="68" font-size="17" fill="#555">0.3 µs calls · one deployable</text>

  <text x="720" y="144" font-size="19" font-weight="800" fill="#b85a2b">move work, not architecture</text>
  <text x="720" y="170" font-size="17" fill="#555">same codebase · separate process</text>

  <text x="720" y="246" font-size="19" font-weight="800" fill="#245077">pay the hop on purpose</text>
  <text x="720" y="272" font-size="17" fill="#555">measured need · real boundary</text>
</svg>`;

/* SVG 6: Two real companies that went back — Segment (2018) & Shopify (2019). */
const companiesSvg = () => `<svg viewBox="0 0 1110 142" width="1110" height="142" font-family="Arial">
  <defs>
    <marker id="mcg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="6" width="536" height="130" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="276" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Segment (2018) · Consolidation</text>
  <rect x="26" y="48" width="212" height="72" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="132" y="78" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">140+ services</text>
  <text x="132" y="104" text-anchor="middle" font-size="16" fill="#555">3 FTEs just on ops</text>
  <line x1="242" y1="84" x2="314" y2="84" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mcg)"/>
  <text x="278" y="72" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">merged</text>
  <rect x="320" y="48" width="206" height="72" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="423" y="78" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">1 service</text>
  <text x="423" y="104" text-anchor="middle" font-size="16" fill="#555">shared libs aligned</text>

  <rect x="566" y="6" width="536" height="130" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="834" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Shopify (2019) · 1 Deployable</text>
  <rect x="584" y="45" width="500" height="54" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="6 4"/>
  <rect x="598" y="53" width="148" height="38" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="672" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Component A</text>
  <rect x="760" y="53" width="148" height="38" rx="7" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="834" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Component B</text>
  <rect x="922" y="53" width="148" height="38" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="996" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Component C</text>
  <text x="834" y="123" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">explicit component boundaries · zero network hops</text>
</svg>`;

/* SVG 7: OJT Module & Table Dependency Map showing a shared-table cut. */
const seamMapSvg = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs>
    <marker id="mo1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mo2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mo3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="mor" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="6" width="1094" height="256" rx="14" fill="#fafafa" stroke="#d8d8d8" stroke-width="2"/>
  <text x="555" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#555">MODULE &amp; TABLE DEPENDENCY MAP — FIND THE SEAMS FIRST</text>

  <rect x="38" y="46" width="256" height="62" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="166" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">BookingsModule</text>

  <rect x="427" y="46" width="256" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">RoomsModule</text>

  <rect x="816" y="46" width="256" height="62" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="944" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">PaymentsModule</text>

  <line x1="296" y1="77" x2="421" y2="77" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mo2)"/>
  <text x="358" y="66" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">PhongApi</text>

  <rect x="38" y="186" width="256" height="58" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="166" y="222" text-anchor="middle" font-size="19" font-weight="700" fill="#245077" font-family="Menlo,monospace">bookings table</text>

  <rect x="427" y="186" width="256" height="58" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="222" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">rooms table</text>

  <rect x="816" y="186" width="256" height="58" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="944" y="222" text-anchor="middle" font-size="19" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">payments table</text>

  <line x1="112" y1="108" x2="112" y2="180" stroke="#336791" stroke-width="3" marker-end="url(#mo1)"/>
  <line x1="612" y1="108" x2="612" y2="180" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mo2)"/>
  <line x1="944" y1="108" x2="944" y2="180" stroke="#e08a1e" stroke-width="3" marker-end="url(#mo3)"/>

  <path d="M 200,108 L 200,147 L 218,147" fill="none" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="6 4"/>
  <rect x="218" y="131" width="282" height="32" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="359" y="153" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">✗ shared table blocks split</text>
  <path d="M 500,147 L 518,147 L 518,180" fill="none" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="6 4" marker-end="url(#mor)"/>

  <line x1="748" y1="42" x2="748" y2="248" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="7 5"/>
  <rect x="688" y="131" width="120" height="32" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="748" y="153" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">clean seam</text>
</svg>`;

/* Thin-stroke icons for icards. */
const icoMerge = iconSvg('<path d="M6 3v12"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>', '#c0392b', 42);
const icoBlocks = iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', '#2f7d4f', 42);
const icoBox = iconSvg('<path d="M12 2L3 7v10l9 5 9-5V7l-9-5z"/><path d="M3 7l9 5 9-5"/><path d="M12 22V12"/>', '#336791', 42);
const icoPort = iconSvg('<rect x="3" y="8" width="6" height="8" rx="1"/><rect x="15" y="8" width="6" height="8" rx="1"/><path d="M9 12h6"/>', '#e08a1e', 42);
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#2f7d4f', 42);
const icoSwap = iconSvg('<path d="M7 16l-4-4 4-4"/><path d="M3 12h18"/><path d="M17 8l4 4-4 4"/>', '#b85a2b', 42);

export const slides = lamDeck({ chuong: 'Chapter 10 — Real time and…', bai: '10.4' }, [
  {
    cover: true,
    t: 'When not to split:<br>a modular monolith first',
    sub: 'Measure the network hop — then draw clean<br>boundaries inside NestJS without paying for it.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
${flow([
  { t: '1. Measure', s: '5,000 calls (TCP)', mau: '#c0392b' },
  { t: '2. Boundary', s: 'PhongApi + data', mau: '#2f7d4f' },
  { t: '3. Decide', s: '4 reasons vs cost', mau: '#e08a1e' },
  { t: '4. Practice', s: 'OJT &amp; interview', mau: '#336791' },
], { w: 1110, h: 112, fs: 21 })}
${steps([
  '<b>Measure the real cost</b> of a localhost TCP hop vs an in-process call (5,000 calls in NestJS)',
  '<b>Draw hard boundaries</b> inside one process with Nest modules and an abstract contract',
  '<b>Keep a monolith splittable</b> via data ownership — and swap to TCP with one <code class="i">useClass</code>',
  '<b>Weigh the four real reasons to split</b> against the full operational cost of microservices',
  '<b>Apply it on the job</b>: real company reversals (Segment, Shopify), seam maps, and interview Q&amp;As',
])}
${box('The earlier question (after Lesson 10.3)', 'Lesson 10.3 listed what a transport adds: timeouts, lost events, duplicates, non-serializable errors. Before paying that tax, ask: <b>do you need the network hop at all?</b>', 'lam')}`,
  },

  {
    t: 'Everyday analogy: one flat with rooms, or many flats',
    body: `
${flatsSvg()}
<p style="font-size:22px;margin:0">Three students can share <b>one flat with lockable rooms</b> — or rent <b>three separate flats</b> and phone each other every time someone wants to borrow salt.</p>
${two(
  box('When one flat wins', 'You already have privacy behind closed doors — without tripling kitchens, bills, and coordination.', 'xanh'),
  box('When separate flats win', 'Someone keeps very different hours or needs a much bigger space — not because “rooms with doors” sounded untidy.', ''),
)}`,
  },

  {
    t: '1. The measurement: 5,000 calls in NestJS',
    body: `
<p style="font-size:21px;margin:0">Same ${c('BookingsService.dat()')} asks the rooms part for capacity, <b>5,000 times</b> after warm-up — in-process vs localhost TCP (same machine, best case a network can offer):</p>
${term(`cùng tiến trình: 5000 lần dat(), p50 0.3 µs, p99 0.6 µs, tổng 0.00 s, lỗi 0
tách (TCP)  : 5000 lần dat(), p50 92.2 µs, p99 293.7 µs, tổng 0.55 s, lỗi 0
# tắt dịch vụ phòng, chạy lại bản tách
tách (TCP)  : 5000 lần dat(), p50 8.0 µs, p99 34.2 µs, tổng 0.05 s, lỗi 5000`, { sm: true, title: 'terminal · Node 22 · Nest 12 (run 1 + rooms service stopped)', hl: [1, 2, 4] })}
${term(`$ # ba lượt nữa, xen kẽ
tách (TCP)  : 5000 lần dat(), p50 107.4 µs, p99 338.4 µs, tổng 0.63 s, lỗi 0
cùng tiến trình: 5000 lần dat(), p50 0.3 µs, p99 0.7 µs, tổng 0.00 s, lỗi 0
tách (TCP)  : 5000 lần dat(), p50 68.9 µs, p99 260.3 µs, tổng 0.44 s, lỗi 0
cùng tiến trình: 5000 lần dat(), p50 0.4 µs, p99 0.7 µs, tổng 0.00 s, lỗi 0
tách (TCP)  : 5000 lần dat(), p50 67.6 µs, p99 222.9 µs, tổng 0.41 s, lỗi 0
cùng tiến trình: 5000 lần dat(), p50 0.3 µs, p99 1.5 µs, tổng 0.00 s, lỗi 0`, { sm: true, title: 'terminal · 3 interleaved runs (TCP vs in-process)', hl: [2, 3] })}
${box('Notice the spread', 'Every run ran on <b>localhost</b>. Between two real machines, network round-trip time is added on top of these numbers.', 'lam')}`,
  },

  {
    t: 'What the numbers actually mean',
    body: `
${benchSvg()}
<ul style="font-size:22px">
<li><b>200–300× slower &amp; noisier:</b> ~0.3 µs in-process vs 57–107 µs p50 and 220–340 µs p99 over localhost TCP — run-to-run jitter alone beats the entire local call cost.</li>
<li><b>A brand-new failure mode:</b> stop the rooms service and <b>every single call fails</b> (5,000/5,000). In one process, “the rooms module is down” does not exist.</li>
<li><b>Sequential calls compound:</b> a few hundred µs is tiny once, but real requests make many calls in sequence — and each hop can now fail on its own.</li>
</ul>`,
  },

  {
    t: '2. The boundary, without the network',
    body: `
${boundarySvg()}
${two(
  box('What people actually want', 'A <b>boundary</b>: booking code must never reach into room internals. You do not need a TCP socket to enforce that.', 'lam'),
  box('What NestJS already gives you', `Define an abstract contract (${c('PhongApi')}), implement it privately inside ${c('RoomsModule')}, and <b>export only the contract</b>.`, 'xanh'),
)}`,
  },

  {
    t: 'Code (1/2): the contract and the caller',
    body: `
${ts(`// phong.api.ts — the only contract BookingsModule knows about RoomsModule
export type Phong = { id: string; ten: string; sucChua: number };
export abstract class PhongApi {
  abstract lay(id: string): Promise<Phong>;
}`, { sm: true, hl: [3, 4] })}
${ts(`// bookings.module.ts (imports omitted)
@Injectable()
export class BookingsService {
  constructor(private readonly phong: PhongApi) {} // local or remote? unknown
  async dat(phongId: string, soNguoi: number) {
    const p = await this.phong.lay(phongId);
    return soNguoi <= p.sucChua ? 'OK' : 'QUA_SUC_CHUA';
  }
}
@Module({ imports: [RoomsModule], providers: [BookingsService] })
export class BookingsModule {}`, { sm: true, hl: [4, 6] })}
${box('Dependency Inversion in NestJS', `${c('BookingsService')} injects the abstract ${c('PhongApi')} token. It has zero idea whether rooms live in the same process or across a TCP socket.`, 'xanh')}`,
  },

  {
    t: 'Code (2/2): two private implementations',
    body: `
${ts(`// rooms.module.ts — neither implementation class is exported
@Injectable()
class PhongTaiCho extends PhongApi {                // in-process: function call
  async lay(id: string): Promise<Phong> {
    return { id, ten: \`Phòng \${id}\`, sucChua: 30 };
  }
}
@Injectable()
class PhongQuaMang extends PhongApi {               // split: call over TCP
  constructor(@Inject('PHONG') private readonly c: ClientProxy) { super(); }
  lay(id: string) {
    return firstValueFrom(this.c.send<Phong>('phong.lay', id).pipe(timeout(1000)));
  }
}`, { sm: true, hl: [3, 9] })}
${two(
  box('PhongTaiCho (local)', `Plain async method in the same Node.js process (~0.3 µs). Not exported from the file or module — callers cannot bypass ${c('PhongApi')}.`, 'xanh'),
  box('PhongQuaMang (TCP)', `Sends ${c('phong.lay')} through ${c('ClientProxy')} with ${c('timeout(1000)')} — the exact transport layer from Lesson 10.3.`, ''),
)}`,
  },

  {
    t: 'Swapping in-process to TCP: one useClass line',
    body: `
${ts(`const TACH = process.env.TACH === '1';
@Module({
  imports: TACH ? [ClientsModule.register([
    { name: 'PHONG', transport: Transport.TCP, options: { host: '127.0.0.1', port: 41982 } },
  ])] : [],
  providers: [{ provide: PhongApi, useClass: TACH ? PhongQuaMang : PhongTaiCho }],
  exports: [PhongApi], // expose only the contract, never the implementation
})
export class RoomsModule {}`, { sm: true, hl: [1, 6, 7] })}
${stranglerSvg()}
<p style="font-size:19px;margin:0;color:#555">The benchmark on slide 4 ran <b>this exact code</b>. Splitting later is a provider change plus a deployment, not a rewrite — <b>if</b> you kept the boundary honest.</p>`,
  },

  {
    t: 'The #1 trap: a shared database breaks the boundary',
    body: `
${vsd(
  `<p style="font-size:21px;margin:0"><b>Cross-module table access</b></p>
${ts(`// BookingsService — leaks Rooms internals!
const rooms = await this.prisma.room.findMany({
  where: { id: phongId },
});`, { sm: true, hl: [2] })}
<p style="font-size:19px;margin:8px 0 0">Bookings reaches straight into the <code class="i">room</code> table. Your module boundary is now only decoration — splitting later becomes impossible.</p>`,
  `<p style="font-size:21px;margin:0"><b>Strict data ownership</b></p>
${ts(`// BookingsService — calls contract only
const p = await this.phong.lay(phongId);
return soNguoi <= p.sucChua
  ? 'OK' : 'QUA_SUC_CHUA';`, { sm: true, hl: [2] })}
<p style="font-size:19px;margin:8px 0 0"><code class="i">RoomsModule</code> alone reads and writes the <code class="i">room</code> table. Other modules always go through <code class="i">PhongApi</code>.</p>`,
)}
${box('Keeping the boundary honest is mostly about data', 'Code boundaries are easy to draw and easy to cheat. A <b>shared database table</b> accessed by multiple modules is the hidden coupling that turns a later split into a multi-month rewrite.', 'do2')}`,
  },

  {
    t: '3. When splitting IS worth it',
    body: `
${bang(
  ['Reason to split', 'Check it with'],
  [
    ['One part needs very different scale (e.g. image processing)', 'A <b>measured load profile</b>, not a guess. A queue worker (Chapter 9) is often enough.'],
    ['Separate teams need separate release schedules', 'Several teams <b>actually blocked</b> by one deploy pipeline.'],
    ['Fault isolation: a crash in X must not stop Y', 'X has a failure mode a <b>process boundary</b> contains (memory, native code).'],
    ['Different runtime or language', 'A <b>real requirement</b> (e.g. ML in Python), not personal preference.'],
  ],
  { crit: true, co: 20 },
)}
${box('Evidence first, architecture second', 'Every valid reason above can be verified with a measurement, a team bottleneck, or a hard requirement — never “microservices sound cleaner”.', 'xanh')}`,
  },

  {
    t: 'The hidden price of every network hop',
    body: `
${hub(['Network', 'Hop Cost'], [
  { t: 'Timeouts &amp; retries', s: 'required on every call', mau: '#c0392b' },
  { t: 'Lost / doubled events', s: 'idempotency required', mau: '#e08a1e' },
  { t: 'Transactions → Sagas', s: 'compensating steps / outbox', mau: '#b85a2b' },
  { t: 'Extra deployments', s: 'another service to keep alive', mau: '#336791' },
  { t: 'Monitoring &amp; tracing', s: 'follow requests across hops', mau: '#245077' },
  { t: 'Heavier local dev', s: 'run every service on laptop', mau: '#2f7d4f' },
], { w: 1110, h: 430, bw: 300, bh: 78, fs: 20 })}
<p style="font-size:20px;margin:0;text-align:center;color:#555">From Lesson 10.3 &amp; Distributed Systems 8.3: every service you split multiplies operational overhead.</p>`,
  },

  {
    t: 'Decision rule: module, worker, or microservice?',
    body: `
${decideSvg()}
${box('Move the work before moving the architecture', 'If one slow task (like generating monthly PDFs) stalls the Node.js event loop, put it in a <b>BullMQ queue worker</b> (Chapter 9): same codebase, separate process, zero microservice tax.', 'lam')}`,
  },

  {
    t: '4. Two companies that went back',
    body: `
${companiesSvg()}
${icards([
  [icoMerge, 'Segment (2018) — “Goodbye Microservices”', 'Each destination became its own service and repo; shared libraries drifted apart across them. By the time they consolidated <b>over 140 services into one</b>, <b>3 full-time engineers</b> were spending most of their time just keeping the system alive.'],
  [icoBlocks, 'Shopify (2019) — “Deconstructing the Monolith”', 'One of the largest Ruby on Rails codebases chose a <b>modular monolith</b>: carve the code into components with explicit boundaries and dependencies, while keeping <b>one deployable</b>.'],
], 2, { fs: 19 })}
${box('The shared lesson (Twilio Segment 10/07/2018 · Shopify 21/02/2019)', 'Modularity comes from <b>explicit component boundaries</b>, not from multiplying repos and network hops — keep <b>one deployable</b> until a measured need justifies splitting.', 'lam')}`,
  },

  {
    t: 'On the job (OJT): find the seams first',
    body: `
${seamMapSvg()}
${two(
  box('What you actually do on OJT', 'You will far more likely <b>maintain a large monolith</b> than design microservices from scratch. The high-value skill is finding the <b>seams</b>: which modules touch which tables, and which calls cross boundaries.', 'lam'),
  box('The deliverable that pays off first', 'When a customer asks to “convert to microservices”, draw a <b>module map with dependencies</b> first — it often proves their proposed split cuts right through a shared table.', 'xanh'),
)}`,
  },

  {
    t: 'Exercise (10 min): split or not?',
    body: `
<p style="font-size:21px;margin:0">For each situation, decide and state the <b>one reason</b> that decides it:</p>
${bang(
  ['Scenario', 'Verdict', 'Deciding reason'],
  [
    ['<b>1.</b> Booking API (4 devs) wants to move “rooms” into a service “for clean architecture”.', '<span class="do">✗ Do not split</span>', 'A Nest module + exported contract already gives the boundary; nothing measured needs independent scaling or deploys.'],
    ['<b>2.</b> Monthly PDF reports block the event loop for <b>8 seconds</b> and slow every request.', '<span class="lam">⚡ Queue worker</span>', 'Move the work, not the architecture: a <b>BullMQ job</b> in a separate worker process (9.1) — same codebase, separate process.'],
    ['<b>3.</b> Second team in another country owns payments, ships on its own schedule, and needs <b>PCI audits</b>.', '<span class="xanh">✓ Split justified</span>', 'Separate team ownership &amp; release cadence, plus a compliance boundary that a process + network boundary actually provides.'],
  ],
  { crit: false, co: 19 },
)}
${box('Pattern to spot', 'Case 1 needs a <b>module boundary</b>, Case 2 needs a <b>worker process</b>, and only Case 3 truly needs a <b>separate service</b>.', 'xanh')}`,
  },

  {
    t: 'Key terms to remember',
    giua: true,
    body: `
${icards([
  [icoBox, 'Modular monolith', '<b>One deployable</b>, split into modules with explicit contracts and clear ownership.'],
  [icoPort, 'Contract (port)', 'An <b>abstract class / DI token</b> other modules depend on instead of the concrete implementation.'],
  [icoDb, 'Data ownership', '<b>Each module alone</b> reads and writes its own tables — never cross-module DB queries.'],
  [icoSwap, 'Strangler pattern', '<b>Replace a part step by step</b> behind its contract (e.g. swapping <code class="i">TACH=0</code> to <code class="i">TACH=1</code>).'],
], 2, { fs: 21 })}
${box('How the four fit together', 'A <b>modular monolith</b> protects <b>data ownership</b> behind each <b>contract (port)</b> — so the <b>strangler pattern</b> lets you split later without a rewrite.', 'xanh')}`,
  },

  {
    t: 'Check yourself — and what interviewers ask',
    giua: true,
    body: `
<p style="font-size:20px;margin:0;color:#555">Pause and answer each question in your own words before checking the key points below:</p>
${steps([
  '<b>Monolith or microservices for a new project?</b>',
  '<b>How do you keep a monolith splittable later?</b>',
  '<b>What does a network call cost compared to a function call?</b>',
  '<b>What replaces a database transaction across multiple services?</b>',
])}
<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
  <div class="card" style="background:#f1f9f4;border-color:#9fd0b2"><div class="h" style="color:#1f6b40">1. Modular monolith first</div><p style="font-size:19px">One deployable first; split a module only when a <b>measured need</b> (scale, team, isolation, runtime) appears.</p></div>
  <div class="card" style="background:#f1f9f4;border-color:#9fd0b2"><div class="h" style="color:#1f6b40">2. Contracts + data ownership</div><p style="font-size:19px">Modules depend on <b>exported contracts</b>, each module owns its tables, and <b>no cross-module DB queries</b>.</p></div>
  <div class="card" style="background:#f1f9f4;border-color:#9fd0b2"><div class="h" style="color:#1f6b40">3. Hundreds of times slower</div><p style="font-size:19px">Even on localhost (<b>0.3 µs</b> vs <b>57–107 µs</b> p50), plus brand-new failure modes when a service stops.</p></div>
  <div class="card" style="background:#f1f9f4;border-color:#9fd0b2"><div class="h" style="color:#1f6b40">4. Saga or outbox pattern</div><p style="font-size:19px">A <b>saga</b> with compensating steps or an <b>outbox</b> — more code, extra ops, and eventual consistency.</p></div>
</div>`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li><b>Measured:</b> 0.3 µs in-process vs 57–107 µs over localhost TCP; split + service down = every call fails</li>
<li><b>Boundary without the hop:</b> Nest modules + an exported abstract contract (${c('PhongApi')}) hide internals</li>
<li><b>Splittable later:</b> just a ${c('useClass')} swap (${c('TACH=1')}) — if <b>data ownership</b> stayed clean</li>
<li><b>Split for real reasons:</b> measured scale, team ownership, fault isolation, or runtime — not for tidiness</li>
</ul>
${box('Go deeper in the curriculum', '<b>NestJS 2.3</b> (Modules &amp; exports) · <b>Node.js 18.4</b> (Monolith vs split) · <b>System Design 12.3</b> · <b>Distributed Systems 8.3</b> (Sagas)', 'lam')}`,
  },
]);
