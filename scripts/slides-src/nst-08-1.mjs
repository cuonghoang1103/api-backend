/**
 * nst-08-1 — NestJS · Chapter 8 · Lesson 8.1 "Unit tests with Test.createTestingModule, overrideProvider and mocks".
 * Nguồn: ngu-canh/bai-web.html (Vitest v4.1.12, NestJS, Prisma).
 */
import {
  lamDeck, ts, term, runTs, bang, two, cot, box, steps, icards, iconSvg, hub, vsd, cap,
} from './_nst-chung.mjs';

export const deck = {
  key: 'nst-08-1',
  code: 'NEST 8.1',
  title: 'Unit tests: TestingModule, overrideProvider & mocks',
  sub: 'Swap the dependencies, keep the rules — fast tests without PostgreSQL',
};

/* SVG 0: Everyday analogy — flight simulator (real cockpit, fake emergencies). */
const flightSimulatorSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs><marker id="m-sim" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="14" y="14" width="320" height="236" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3" stroke-dasharray="7 5"/>
  <text x="174" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Instructor console</text>
  <text x="174" y="74" text-anchor="middle" font-size="17" fill="#666">= fake dependencies</text>
  <rect x="34" y="94" width="280" height="38" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <circle cx="56" cy="113" r="7" fill="#2f7d4f"/>
  <text x="74" y="119" font-size="16" font-family="Menlo,monospace" fill="#333">Clock → 08:00 (frozen)</text>
  <rect x="34" y="142" width="280" height="38" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <circle cx="56" cy="161" r="7" fill="#e08a1e"/>
  <text x="74" y="167" font-size="16" font-family="Menlo,monospace" fill="#333">room → null (missing)</text>
  <rect x="34" y="190" width="280" height="38" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <circle cx="56" cy="209" r="7" fill="#c0392b"/>
  <text x="74" y="215" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">DB → throw 23P01</text>

  <line x1="338" y1="132" x2="404" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-sim)"/>
  <text x="371" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">injects</text>

  <rect x="410" y="14" width="310" height="236" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="565" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Real cockpit</text>
  <text x="565" y="74" text-anchor="middle" font-size="18" font-weight="700" font-family="Menlo,monospace" fill="#245077">BookingsService</text>
  <rect x="480" y="94" width="170" height="66" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <circle cx="514" cy="127" r="18" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <line x1="514" y1="127" x2="524" y2="115" stroke="#c0392b" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="565" cy="127" r="18" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <line x1="565" y1="127" x2="577" y2="122" stroke="#2f7d4f" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="616" cy="127" r="18" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <line x1="616" y1="127" x2="606" y2="116" stroke="#e08a1e" stroke-width="2.5" stroke-linecap="round"/>
  <text x="565" y="192" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Real business rules</text>
  <text x="565" y="218" text-anchor="middle" font-size="16" fill="#555">capacity · time · owner · 409</text>

  <line x1="724" y1="132" x2="790" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-sim)"/>
  <text x="757" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">checks</text>

  <rect x="796" y="14" width="300" height="236" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="946" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Simulated outcome</text>
  <text x="946" y="74" text-anchor="middle" font-size="17" fill="#666">= fast unit assertion</text>
  <rect x="826" y="98" width="240" height="42" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="946" y="125" text-anchor="middle" font-size="16" font-weight="800" font-family="Menlo,monospace" fill="#a52a1d">409 BOOKING_CONFLICT</text>
  <rect x="826" y="152" width="240" height="42" rx="8" fill="#dff3e6" stroke="#2f7d4f" stroke-width="2"/>
  <text x="946" y="179" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">✓ Verified in 2–4 ms</text>
  <text x="946" y="224" text-anchor="middle" font-size="16" fill="#555">No real PostgreSQL needed</text>
</svg>`;

/* SVG 1: Production DI vs Unit Test DI (constructor injection payoff). */
const diSwap = () => `<svg viewBox="0 0 1110 326" width="1110" height="326" font-family="Arial">
  <defs><marker id="m-di" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="6" width="1094" height="144" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="34" font-size="19" font-weight="800" fill="#1f6b40">PRODUCTION (AppModule) — real database &amp; live clock</text>
  <rect x="26" y="50" width="264" height="82" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="158" y="85" text-anchor="middle" font-size="21" font-weight="800" fill="#262626">BookingsService</text>
  <text x="158" y="112" text-anchor="middle" font-size="16" fill="#555">real business rules</text>
  <line x1="378" y1="91" x2="296" y2="91" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-di)"/>
  <text x="337" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">injected</text>
  <rect x="384" y="50" width="320" height="82" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="544" y="85" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">PrismaService</text>
  <text x="544" y="112" text-anchor="middle" font-size="16" fill="#555">connects to real PostgreSQL</text>
  <text x="730" y="99" text-anchor="middle" font-size="24" font-weight="800" fill="#555">+</text>
  <rect x="756" y="50" width="326" height="82" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="919" y="85" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Clock</text>
  <text x="919" y="112" text-anchor="middle" font-size="16" fill="#555">live system time (new Date())</text>

  <rect x="8" y="170" width="1094" height="148" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="26" y="198" font-size="19" font-weight="800" fill="#245077">UNIT TEST (TestingModule) — same rules, swapped dependencies</text>
  <rect x="26" y="214" width="264" height="82" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="158" y="249" text-anchor="middle" font-size="21" font-weight="800" fill="#262626">BookingsService</text>
  <text x="158" y="276" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">exact same class</text>
  <line x1="378" y1="255" x2="296" y2="255" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-di)"/>
  <text x="337" y="244" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">swapped</text>
  <rect x="384" y="214" width="320" height="82" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="544" y="249" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Fake db (vi.fn)</text>
  <text x="544" y="276" text-anchor="middle" font-size="16" fill="#555">returns room / throws 23P01</text>
  <text x="730" y="263" text-anchor="middle" font-size="24" font-weight="800" fill="#555">+</text>
  <rect x="756" y="214" width="326" height="82" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="919" y="249" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Frozen Clock</text>
  <text x="919" y="276" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">2026-12-01T08:00+07:00</text>
</svg>`;

/* SVG 2: overrideProvider swapping one node before compile(). */
const overrideSvg = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <defs><marker id="m-ov" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="556" height="150" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="26" y="34" font-size="18" font-weight="800" fill="#245077">BookingsModule (imported into test)</text>
  <rect x="26" y="54" width="206" height="80" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="129" y="88" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">BookingsService</text>
  <text x="129" y="114" text-anchor="middle" font-size="16" fill="#555">real service</text>
  <line x1="234" y1="94" x2="294" y2="94" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-ov)"/>
  <rect x="302" y="54" width="242" height="80" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="423" y="88" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b" text-decoration="line-through">PrismaService</text>
  <text x="423" y="114" text-anchor="middle" font-size="16" fill="#a52a1d">real DB (replaced)</text>
  <line x1="654" y1="94" x2="552" y2="94" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-ov)"/>
  <text x="604" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">replaces</text>
  <rect x="658" y="16" width="444" height="134" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="880" y="54" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">.overrideProvider(PrismaService)</text>
  <text x="880" y="88" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">.useValue(db)  // before .compile()</text>
  <text x="880" y="124" text-anchor="middle" font-size="16" fill="#555">Supports useValue · useClass · useFactory</text>
</svg>`;

/* SVG 3: Anatomy of "Nest can't resolve dependencies of the BookingsService (?, Clock)". */
const anatomyError = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <defs><marker id="m-an" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <rect x="105" y="6" width="900" height="58" rx="10" fill="#1e1e1e"/>
  <text x="135" y="43" font-size="22" font-weight="700" font-family="Menlo,monospace" fill="#d4d4d4">BookingsService(</text>
  <rect x="358" y="15" width="66" height="40" rx="6" fill="#c0392b"/>
  <text x="391" y="43" text-anchor="middle" font-size="24" font-weight="800" font-family="Menlo,monospace" fill="#fff">?</text>
  <text x="440" y="43" font-size="22" font-weight="700" font-family="Menlo,monospace" fill="#d4d4d4">,</text>
  <rect x="464" y="15" width="114" height="40" rx="6" fill="#2f7d4f"/>
  <text x="521" y="42" text-anchor="middle" font-size="21" font-weight="800" font-family="Menlo,monospace" fill="#fff">Clock</text>
  <text x="590" y="43" font-size="22" font-weight="700" font-family="Menlo,monospace" fill="#d4d4d4">)</text>
  <rect x="630" y="15" width="352" height="40" rx="6" fill="#336791"/>
  <text x="806" y="42" text-anchor="middle" font-size="19" font-weight="700" fill="#fff">in RootTestModule</text>

  <line x1="391" y1="64" x2="210" y2="96" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m-an)"/>
  <line x1="521" y1="64" x2="555" y2="96" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-an)"/>
  <line x1="806" y1="64" x2="905" y2="96" stroke="#336791" stroke-width="2.5" marker-end="url(#m-an)"/>

  <rect x="16" y="98" width="372" height="66" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="202" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">index [0] = ? (missing)</text>
  <text x="202" y="150" text-anchor="middle" font-size="16" fill="#555">PrismaService was not provided</text>

  <rect x="406" y="98" width="298" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">index [1] = Clock (OK)</text>
  <text x="555" y="150" text-anchor="middle" font-size="16" fill="#555">Found in providers array</text>

  <rect x="722" y="98" width="372" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="908" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">RootTestModule</text>
  <text x="908" y="150" text-anchor="middle" font-size="16" fill="#555">Temp module built by Test builder</text>
</svg>`;

/* SVG 4: Scoped provider — get() vs resolve() vs resolve(token, ctxId). */
const scopeSvg = () => `<svg viewBox="0 0 1110 148" width="1110" height="148" font-family="Arial">
  <rect x="10" y="8" width="346" height="132" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="183" y="42" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#a52a1d">m.get(GioHang)</text>
  <text x="183" y="78" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">✗ Throws Error</text>
  <text x="183" y="114" text-anchor="middle" font-size="16" fill="#555">get() is for singletons only</text>

  <rect x="382" y="8" width="346" height="132" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="42" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">await m.resolve(GioHang)</text>
  <text x="555" y="78" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">a.id ≠ b.id  (KHÁC)</text>
  <text x="555" y="114" text-anchor="middle" font-size="16" fill="#555">New instance on every call</text>

  <rect x="754" y="8" width="346" height="132" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="927" y="42" text-anchor="middle" font-size="18" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">m.resolve(GioHang, id)</text>
  <text x="927" y="78" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">c.id === d.id  (CÙNG)</text>
  <text x="927" y="114" text-anchor="middle" font-size="16" fill="#555">Same contextId → 1 per request</text>
</svg>`;

/* SVG 5: Lifecycle timeline compile() -> init() -> close(). */
const lifecycleSvg = () => `<svg viewBox="0 0 1110 152" width="1110" height="152" font-family="Arial">
  <defs><marker id="m-lc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="8" width="324" height="136" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="172" y="40" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#245077">1. await compile()</text>
  <text x="172" y="72" text-anchor="middle" font-size="17" fill="#404040">Builds DI graph only</text>
  <rect x="38" y="92" width="268" height="36" rx="18" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="172" y="116" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">✗ no hooks run yet</text>

  <line x1="336" y1="76" x2="388" y2="76" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-lc)"/>

  <rect x="393" y="8" width="324" height="136" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="40" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">2. await m.init()</text>
  <text x="555" y="72" text-anchor="middle" font-size="17" fill="#404040">Initialises providers</text>
  <rect x="421" y="92" width="268" height="36" rx="18" fill="#dff3e6" stroke="#2f7d4f" stroke-width="2"/>
  <text x="555" y="116" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">✓ onModuleInit() runs</text>

  <line x1="719" y1="76" x2="771" y2="76" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-lc)"/>

  <rect x="776" y="8" width="324" height="136" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="938" y="40" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">3. await m.close()</text>
  <text x="938" y="72" text-anchor="middle" font-size="17" fill="#404040">Closes pools &amp; handles</text>
  <rect x="794" y="92" width="288" height="36" rx="18" fill="#fdecd9" stroke="#b85a2b" stroke-width="2"/>
  <text x="938" y="116" text-anchor="middle" font-size="16" font-weight="800" fill="#9a4a12">✓ onModuleDestroy() runs</text>
</svg>`;

/* SVG 6: Mock ignores WHERE vs Real PostgreSQL executes WHERE. */
const mockVsPg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <defs><marker id="m-pg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="12" width="280" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="150" y="44" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#245077">findByRoom(1)</text>
  <text x="150" y="72" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#c0392b">notIn: ['CANCELED']</text>
  <line x1="292" y1="50" x2="348" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-pg)"/>
  <rect x="354" y="12" width="260" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="484" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Fake vi.fn()</text>
  <text x="484" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">ignores WHERE clause!</text>
  <line x1="616" y1="50" x2="672" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-pg)"/>
  <rect x="678" y="12" width="422" height="76" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="889" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✓ GREEN (5ms) — FALSE PASS</text>
  <text x="889" y="72" text-anchor="middle" font-size="16" fill="#555">returns stubbed ['PENDING'] anyway</text>

  <rect x="10" y="110" width="280" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="150" y="142" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#245077">findByRoom(r.id)</text>
  <text x="150" y="170" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#c0392b">notIn: ['CANCELED']</text>
  <line x1="292" y1="148" x2="348" y2="148" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-pg)"/>
  <rect x="354" y="110" width="260" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="484" y="142" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Real PostgreSQL</text>
  <text x="484" y="170" text-anchor="middle" font-size="16" fill="#333">runs SQL WHERE filter</text>
  <line x1="616" y1="148" x2="672" y2="148" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-pg)"/>
  <rect x="678" y="110" width="422" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="889" y="142" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">× RED (146ms) — BUG CAUGHT!</text>
  <text x="889" y="170" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">got ['CANCELLED', 'PENDING']</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 8 — Testing Nest apps', bai: '8.1' }, [
  {
    cover: true,
    t: 'Unit tests in NestJS:<br>TestingModule &amp; mocks',
    sub: 'Swap the dependencies, keep the rules —<br>test BookingsService in milliseconds without PostgreSQL.',
  },

  {
    t: 'What you will get from this lesson',
    body: `${icards([
      [iconSvg('<path d="M12 2v6M12 16v6M4.93 4.93l4.24 4.24M14.83 14.83l4.24 4.24M2 12h6M16 12h6"/>', '#336791'),
        'DI pays off', 'Replace <b>PrismaService</b> and <b>Clock</b> with fakes to verify business rules in milliseconds.'],
      [iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 10h8M8 14h5"/>', '#e08a1e'),
        'Two ways to build', 'Plain <code class="i">new</code> for simple classes vs <code class="i">Test.createTestingModule</code> &amp; <code class="i">overrideProvider</code>.'],
      [iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>', '#c0392b'),
        'Five TestingModule traps', 'Missing provider <code class="i">(?, Clock)</code>, <code class="i">useMocker</code>, <code class="i">resolve()</code>, <code class="i">init()</code>, untyped <code class="i">useValue</code>.'],
      [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f'),
        'Where mocks stop', 'Why a fake passes on a SQL typo and how to split unit, DB, and e2e tests.'],
    ], 2, { fs: 20 })}
${box('Scope of this lesson', 'We focus on the <b>Nest-specific</b> tool: <code class="i">@nestjs/testing</code>. General test-double theory (stub, mock, spy, fake) lives in the <b>Testing</b> course (lessons 3.1 &amp; 3.3).', 'lam')}`,
  },

  {
    t: 'Everyday analogy: a flight simulator',
    body: `${flightSimulatorSvg()}
<p style="margin:0;font-size:22px">Pilots rehearse emergencies in a simulator: the <b>cockpit is real</b>, the <b>engine fire is fake</b> and can be started on demand. A Nest unit test works the same way.</p>
${two(
  box('Real in the test', '<b>BookingsService</b> — every branch, capacity limit, timestamp check, and error code stays real.', 'xanh'),
  box('Fake on demand', '<code class="i">PrismaService</code> and <code class="i">Clock</code> — return <code class="i">null</code> or throw <code class="i">23P01</code> in one line.', ''),
)}`,
  },

  {
    t: 'Why constructor injection pays off now',
    body: `${diSwap()}
${box('Chapter 2 decision paying off', 'Every service receives dependencies through its <b>constructor</b>. Tests hand <code class="i">BookingsService</code> a fake DB and a frozen clock — checking past start, capacity, ownership, and <code class="i">23P01</code> conflicts without PostgreSQL.', 'xanh')}`,
  },

  {
    t: 'Way 1: plain new BookingsService(fake, clock)',
    body: `${runTs(`const AN = { id: 4, role: 'STUDENT', studentCode: 'SE170001' } as const;
const PHONG = { id: 1, code: 'AL-201', building: 'Alpha', capacity: 30, managerId: 2 };
const gio = (h: string) => \`2026-12-01T\${h}:00+07:00\`;
const dongHo = { now: () => new Date(gio('08:00')) };
it('quá sức chứa ⇒ 400, không ghi gì', async () => {
  const db = { room: { findUnique: vi.fn().mockResolvedValue(PHONG) }, booking: { create: vi.fn() } };
  const svc = new BookingsService(db as unknown as PrismaService, dongHo);
  await expect(svc.create({ roomId: 1, start: gio('09:00'), end: gio('10:00'), attendees: 31 }, AN))
    .rejects.toThrow('chỉ chứa 30');
  expect(db.booking.create).not.toHaveBeenCalled();
});`, ` RUN  v4.1.12 /home/sv/app
 ✓ src/thu/b81/don-vi.spec.ts > cách 1 — new BookingsService(fake, clock) > quá sức chứa ⇒ 400… 4ms`, { hl: [7, 10], hlOut: [2] })}
${two(
  box('When new is enough', '2–3 plain dependencies, no <code class="i">@Inject(token)</code>, no lifecycle hooks — plain TypeScript in <b>4 ms</b>.', 'xanh'),
  box('When to upgrade', 'Use <code class="i">Test.createTestingModule</code> if you use tokens, <code class="i">@Optional()</code>, hooks, or want broken DI to fail.', 'lam'),
)}`,
  },

  {
    t: 'Way 2: Test.createTestingModule & overrideProvider',
    body: `${two(
      ts(`// Assemble a mini module by hand (don-vi.spec.ts)
beforeEach(async () => {
  vi.resetAllMocks();
  const m = await Test.createTestingModule({
    providers: [
      BookingsService,
      { provide: PrismaService, useValue: db },
      { provide: Clock, useValue: dongHo },
    ],
  }).compile();
  svc = m.get(BookingsService);
});`, { sm: true, hl: [3, 4, 7, 8] }),
      cot(
        ts(`// Or import a real module & override 1 provider
const m = await Test.createTestingModule({
  imports: [BookingsModule],
})
  .overrideProvider(PrismaService)
  .useValue(db)
  .overrideProvider(Clock)
  .useValue(dongHo)
  .compile();`, { sm: true, hl: [5, 6] }),
        cap('Same <b>useValue</b> / <b>useClass</b> / <b>useFactory</b> provider syntax from lesson 2.2.'),
      ),
    )}
${overrideSvg()}`,
  },

  {
    t: 'Testing business rules — not call sequences',
    body: `${runTs(`db.room.findUnique.mockResolvedValue(null); // ① Missing room ⇒ 404 ROOM_NOT_FOUND
await expect(svc.create({ roomId: 9, start: gio('09:00'), end: gio('10:00'), attendees: 3 }, AN))
  .rejects.toMatchObject({ status: 404, errorCode: 'ROOM_NOT_FOUND' });
db.room.findUnique.mockResolvedValue(PHONG); // ② Owner from token (lesson 7.7), not body
db.booking.create.mockImplementation(async ({ data }) => ({ id: 1, ...data }));
await svc.create({ roomId: 1, start: gio('09:00'), end: gio('10:00'), attendees: 3 }, AN);
expect(db.booking.create).toHaveBeenCalledWith({
  data: expect.objectContaining({ userId: 4, studentId: 'SE170001', createdBy: 'user:4' }) });
// ③ DB reports 23P01 ⇒ 409 BOOKING_CONFLICT
db.booking.create.mockRejectedValue({ cause: { originalCode: '23P01' } });`, ` ✓ b81/don-vi.spec.ts > cách 2 — Test.createTestingModule > phòng không có ⇒ ROOM_NOT_FOUND 59ms
 ✓ b81/don-vi.spec.ts > cách 2 — Test.createTestingModule > chủ lịch lấy từ người đăng nhập 3ms
 ✓ b81/don-vi.spec.ts > cách 2 — Test.createTestingModule > DB báo 23P01 ⇒ 409 BOOKING_CONFLICT 2ms
   Duration  749ms (transform 148ms, setup 0ms, import 430ms, tests 70ms, environment 0ms)`, { hl: [7, 8, 10], hlOut: [1, 2, 3] })}
${box('Assert the business fact', 'Test ② proves <b>who becomes the owner</b> (<code class="i">userId: 4</code> from JWT, not body) — not just "create was called". Test ③ triggers <code class="i">23P01</code> on demand.', 'xanh')}`,
  },

  {
    t: 'Choosing: new vs Test.createTestingModule',
    body: `${bang(['Criterion', 'Plain new Service(fake)', 'Test.createTestingModule'], [
      ['Speed', '<b>4 ms</b> (plain TypeScript)', '<b>~59 ms</b> first compile, <b>2–3 ms</b> after'],
      ['DI metadata', 'Bypassed — pass args manually', 'Wired exactly like production'],
      ['Tokens &amp; @Optional()', 'Not checked by Nest', 'Resolved &amp; verified automatically'],
      ['Lifecycle hooks', 'Must invoke methods by hand', 'Supported via <code class="i">init()</code> &amp; <code class="i">close()</code>'],
      ['Best for', 'Small class, 2–3 plain deps', 'DI tokens, hooks, module wiring, overrides'],
    ], { co: 20, crit: true })}
${two(
  box('Reset mocks every test', 'Put <code class="i">vi.resetAllMocks()</code> in <code class="i">beforeEach</code> so return values and call counts never leak between tests.', ''),
  box('Same module rules as Ch. 2', 'A testing module is just a small <code class="i">@Module</code> you assemble in code — same provider types and errors.', 'lam'),
)}`,
  },

  {
    t: 'Trap 1: Forgotten dependency (?, Clock)',
    body: `${runTs(`it('① quên khai một phụ thuộc', async () => {
  const loi = await Test.createTestingModule({
    providers: [BookingsService, { provide: Clock, useValue: {} }],
  }).compile().catch((e) => e);
  console.log(loi.message);
});`, `Nest can't resolve dependencies of the BookingsService (?, Clock).
Please make sure that the argument PrismaService at index [0] is available
in the RootTestModule module.
Potential solutions:
- If PrismaService is a provider, is it part of the current RootTestModule? …`, { hl: [3], hlOut: [1, 2] })}
${anatomyError()}`,
  },

  {
    t: 'Trap 2: useMocker — shortcut or hidden bloat?',
    body: `${runTs(`it('② useMocker: Nest hỏi gì thì đưa nấy', async () => {
  const hoi: string[] = [];
  const m = await Test.createTestingModule({ providers: [BookingsService] })
    .useMocker((token) => {
      hoi.push(typeof token === 'function' ? token.name : String(token));
      return {};
    }).compile();
  console.log('useMocker được hỏi:', hoi.join(', '),
    '| svc:', m.get(BookingsService).constructor.name);
});`, `useMocker được hỏi: PrismaService, Clock | svc: BookingsService
 ✓ src/thu/b81/bay.spec.ts > ② useMocker: Nest hỏi gì thì đưa nấy 55ms`, { hl: [4, 5, 6], hlOut: [1] })}
${vsd(
  `<p style="font-size:20px;margin:0">Silently stubs every new constructor argument — a class can bloat to <b>8 dependencies</b> without a single test noticing.</p>`,
  `<p style="font-size:20px;margin:0">Handy when a class has extra dependencies (logger, metrics) that <b>this specific test does not care about</b>.</p>`,
  '✗ Hidden danger', '✓ Good use',
)}`,
  },

  {
    t: 'Trap 3: Scoped providers — get() vs resolve()',
    body: `${runTs(`@Injectable({ scope: Scope.REQUEST })
class GioHang { id = Math.random().toString(36).slice(2, 6); }

const m = await Test.createTestingModule({ providers: [GioHang] }).compile();
try { m.get(GioHang); } catch (e) { console.log('get():', (e as Error).message); }
const a = await m.resolve(GioHang), b = await m.resolve(GioHang), id = { id: 1 };
const c = await m.resolve(GioHang, id), d = await m.resolve(GioHang, id);
console.log('resolve() hai lần:', a.id === b.id ? 'CÙNG' : 'KHÁC',
  '| cùng contextId:', c.id === d.id ? 'CÙNG' : 'KHÁC');`, `get(): GioHang is marked as a scoped provider. Request and transient-scoped providers
       can't be used in combination with "get()" method. Please, use "resolve()" instead.
resolve() hai lần: KHÁC | cùng contextId: CÙNG`, { hl: [1, 5, 6, 7], hlOut: [1, 3] })}
${scopeSvg()}`,
  },

  {
    t: 'Trap 4: compile() does not run lifecycle hooks',
    body: `${lifecycleSvg()}
${runTs(`const nhatKy: string[] = [];
@Injectable() class KetNoi implements OnModuleInit, OnModuleDestroy {
  onModuleInit()    { nhatKy.push('onModuleInit'); }
  onModuleDestroy() { nhatKy.push('onModuleDestroy'); }
}
const m = await Test.createTestingModule({ providers: [KetNoi] }).compile();
nhatKy.push('— sau compile()'); await m.init();
nhatKy.push('— sau init()');    await m.close(); nhatKy.push('— sau close()');`, `— sau compile() | onModuleInit | — sau init() | onModuleDestroy | — sau close()
 ✓ src/thu/b81/bay.spec.ts > ④ compile() chưa gọi onModuleInit 3ms`, { hl: [6, 7, 8], hlOut: [1] })}
${cap('<b>PrismaService</b> checks its DB connection inside <b>onModuleInit</b> — it connects only after <b>await m.init()</b>. Always call <b>await m.close()</b> afterwards.')}`,
  },

  {
    t: 'Trap 5: Untyped useValue fails at runtime',
    body: `${runTs(`const m = await Test.createTestingModule({
  providers: [
    BookingsService,
    { provide: PrismaService, useValue: { room: {} } }, // ← missing findUnique!
    { provide: Clock, useValue: { now: () => new Date() } },
  ],
}).compile();
const loi = await m.get(BookingsService).create(dto, user).catch((e) => e);
console.log(loi.constructor.name + ':', loi.message);`, `TypeError: this.db.room.findUnique is not a function
 ✓ src/thu/b81/bay.spec.ts > ⑤ useValue không cần đủ kiểu — TypeScript không kêu… 2ms`, { hl: [4], hlOut: [1] })}
${vsd(
  `<p style="font-size:20px;margin:0">“BookingsService must have a bug — <code class="i">findUnique</code> is undefined!”</p>`,
  `<p style="font-size:20px;margin:0"><code class="i">useValue</code> is <b>not type-checked</b> against <code class="i">PrismaService</code>. Read that <code class="i">TypeError</code> as <b>“my fake is missing a method”</b>.</p>`,
  '✗ Misreading the error', '✓ Right diagnosis',
)}`,
  },

  {
    t: 'Where unit tests stop: mocks agree with your bug',
    body: `<p style="margin:0;font-size:21px">One wrong letter in <code class="i">findByRoom</code>: <code class="i">'CANCELED'</code> (US) instead of <code class="i">'CANCELLED'</code> stored in the database:</p>
${two(
  ts(`// Buggy query: 1 letter wrong!
where: { roomId, status: {
  notIn: ['CANCELED', 'REJECTED'] } }
// Test 1 — Fake DB (mock)
const dangCho = { id: 1, status: 'PENDING' };
const db = { booking: {
  findMany: vi.fn().mockResolvedValue([dangCho]) }};
expect(await svc.findByRoom(1)).toEqual([dangCho]);`, { sm: true, hl: [3, 7] }),
  ts(`// Test 2 — Real PostgreSQL
await db.booking.create({
  data: { ...base, status: 'CANCELLED' } });
await db.booking.create({ // default PENDING
  data: { ...base, start: ..., end: ... } });
const rows = await svc.findByRoom(r.id);
expect(rows.map(b => b.status))
  .toEqual(['PENDING']);`, { sm: true, hl: [3, 7, 8] }),
)}
${term(` ✓ …/mock-noi-doi.spec.ts > … giả lập DB > trả đúng thứ DB giả trả 5ms
 × …/mock-noi-doi.spec.ts > … PostgreSQL thật > lịch CANCELLED không còn trong danh sách bận 146ms
   → expected [ 'CANCELLED', 'PENDING' ] to deeply equal [ 'PENDING' ]
 Test Files  1 failed (1)  |  Tests  1 failed | 1 passed (2)  |  Duration  679ms (tests 155ms)`, { sm: true, hl: [2, 3] })}
${box('Same bug, opposite verdicts', 'The fake DB returns whatever you stubbed and <b>never evaluates the query</b> — so the mock test stays green while production leaks cancelled bookings.', 'do2')}`,
  },

  {
    t: 'Why the mock lied — and where each test belongs',
    body: `${mockVsPg()}
${bang(['Where the logic lives', 'Test it with…'], [
  ['TypeScript branches (time, capacity, ownership, error codes)', '<b>Unit test</b> · fake repository · fixed <code class="i">Clock</code>'],
  ['SQL / Prisma query, DB constraint, transaction', '<b>Real database</b> (lesson 8.3 · Testing ch. 4)'],
  ['Wiring: guards, pipes, filters, HTTP status codes', '<b>e2e through HTTP</b> (lesson 8.3)'],
], { co: 20, crit: true, cap: 'Rule of thumb for NestJS projects' })}`,
  },

  {
    t: 'On the job: the “80% unit-test coverage” trap',
    body: `<p style="margin:0;font-size:23px">Outsourcing contracts often require <b>“80% unit-test coverage”</b>. How a team meets that number decides whether the suite protects you or slows you down:</p>
${vsd(
  `<ul style="font-size:20px">
<li>Mock <code class="i">PrismaService</code> for <b>every query</b></li>
<li>Assert <code class="i">toHaveBeenCalledWith</code> on the exact Prisma object</li>
<li>Coverage climbs to 80% — looks great on slides</li>
<li><b>Breaks on every refactor</b> while missing real query bugs (<code class="i">'CANCELED'</code>)</li>
</ul>`,
  `<ul style="font-size:20px">
<li><b>Unit tests</b> for TypeScript business rules (fast, isolated)</li>
<li><b>A few dozen real-DB tests</b> for queries, constraints &amp; transactions</li>
<li><b>e2e HTTP tests</b> for guards, pipes, filters &amp; status codes</li>
<li>Survives refactoring and catches real production failures</li>
</ul>`,
  '✗ Coverage chasing', '✓ Practical Nest split',
)}
${box('Bring numbers to the meeting', 'When joining a project with a rigid coverage clause, propose this split early. <b>Lesson 8.6</b> gives you real numbers to take into that meeting.', 'lam')}`,
  },

  {
    t: 'Exercise (15 min): test setStatus without a database',
    body: `<p style="margin:0;font-size:23px">Write 4 unit tests for <code class="i">BookingsService.setStatus(user, id, 'approve')</code> using <code class="i">useMocker</code> for <code class="i">PrismaService</code> and <code class="i">Clock</code>:</p>
${steps([
  '<b>(a) Room’s lecturer approves</b> ⇒ <code class="i">APPROVED</code>, <code class="i">version</code> + 1, and <code class="i">updateMany</code> includes <code class="i">where: { id: 7, version: 1 }</code>',
  '<b>(b) Concurrent edit</b> (<code class="i">updateMany</code> returns <code class="i">{ count: 0 }</code>) ⇒ throws <b>409</b> <code class="i">BOOKING_CHANGED</code>',
  '<b>(c) Non-manager lecturer</b> ⇒ throws <b>404</b> and <code class="i">updateMany</code> is <b>not called</b>',
  '<b>(d) Already cancelled booking</b> ⇒ throws <b>403</b> <code class="i">"Lịch đã kết thúc"</code>',
])}
${box('Hint', 'Call <code class="i">vi.resetAllMocks()</code> in <code class="i">beforeEach</code>; inside <code class="i">.useMocker(t =&gt; …)</code> return <code class="i">db</code> when <code class="i">t === PrismaService</code> and a fixed clock when <code class="i">t === Clock</code>.', 'lam')}`,
  },

  {
    t: 'Solution: setStatus unit tests with useMocker',
    body: `${runTs(`svc = (await Test.createTestingModule({ providers: [BookingsService] })
  .useMocker((t) => (t === PrismaService ? db : t === Clock ? { now: () => new Date() } : undefined))
  .compile()).get(BookingsService);
// (a) Manager approves ⇒ APPROVED, version: 2, version-checked UPDATE
expect(await svc.setStatus(GV, 7, 'approve')).toMatchObject({ status: 'APPROVED', version: 2 });
// (b) Race: count 0 ⇒ 409 BOOKING_CHANGED
db.booking.updateMany.mockResolvedValue({ count: 0 });
await expect(svc.setStatus(GV, 7, 'approve'))
  .rejects.toMatchObject({ status: 409, errorCode: 'BOOKING_CHANGED' });`, ` ✓ …/bt.spec.ts > BookingsService.setStatus > giảng viên quản lý phòng duyệt… 95ms
 ✓ …/bt.spec.ts > BookingsService.setStatus > người khác vừa đổi (count 0) ⇒ 409 BOOKING_CHANGED 3ms
 ✓ …/bt.spec.ts > BookingsService.setStatus > giảng viên không quản lý phòng ⇒ 404, không UPDATE 2ms
 ✓ …/bt.spec.ts > BookingsService.setStatus > lịch đã huỷ ⇒ 403 "Lịch đã kết thúc" 2ms
 Tests  4 passed (4)  |  Duration  756ms (transform 169ms, import 432ms, tests 104ms)`, { hl: [2, 7], hlOut: [2] })}
${box('Why case (b) shines as a unit test', 'Reproducing a version race over HTTP requires two people clicking in the same millisecond. With a fake it is <b>one line</b>: <code class="i">mockResolvedValue({ count: 0 })</code>.', 'xanh')}`,
  },

  {
    t: 'Key terms at a glance',
    giua: true,
    body: hub(['@nestjs/', 'testing'], [
      { t: 'Testing module', s: 'Test.createTestingModule({…})', mau: '#336791' },
      { t: 'overrideProvider', s: 'swap 1 provider before compile()', mau: '#e08a1e' },
      { t: 'useMocker', s: 'factory for unresolved tokens', mau: '#b85a2b' },
      { t: 'compile / init / close', s: 'graph / onModuleInit / destroy', mau: '#2f7d4f' },
      { t: 'resolve()', s: 'get REQUEST / TRANSIENT provider', mau: '#336791' },
      { t: 'vi.fn / mockResolvedValue', s: 'fake fn returning a Promise', mau: '#2f7d4f' },
    ], { h: 465, bw: 310, bh: 82, fs: 19 }),
  },

  {
    t: 'Interview & self-check',
    giua: true,
    body: `<p style="margin:0;font-size:22px;color:#555">Pause and answer each question in your own words before checking the answers below:</p>
<ol style="font-size:24px;gap:10px">
<li>How do you unit-test a Nest service that uses <b>Prisma</b>?</li>
<li>What does <code class="i">Nest can't resolve dependencies of X (?, Y)</code> mean in a test?</li>
<li>When do you call <code class="i">get()</code> vs <code class="i">resolve()</code> on a <code class="i">TestingModule</code>?</li>
<li>Why is <code class="i">onModuleInit</code> not running in a test after <code class="i">compile()</code>?</li>
</ol>
${box('Answers', `<div style="display:flex;flex-direction:column;gap:8px;line-height:1.45">
<div><b>1)</b> <code class="i">Test.createTestingModule</code> + <code class="i">overrideProvider(PrismaService).useValue(fake)</code>; assert business outcomes &amp; errors, leave SQL correctness to real-DB tests.</div>
<div><b>2)</b> Missing provider at <code class="i">?</code> — add it, import its module, or use <code class="i">useMocker</code>.</div>
<div><b>3)</b> <code class="i">get()</code> for singletons; <code class="i">resolve()</code> for request- or transient-scoped providers.</div>
<div><b>4)</b> <code class="i">compile()</code> only builds the DI graph — call <code class="i">module.init()</code> and <code class="i">module.close()</code>.</div>
</div>`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li><b>Constructor injection</b> pays off: fake DB &amp; frozen clock test rules in milliseconds</li>
<li>Plain <code class="i">new</code> for simple classes; <code class="i">Test.createTestingModule</code> / <code class="i">overrideProvider</code> when tokens, hooks or DI wiring matter</li>
<li>Watch the <b>five traps</b>: <code class="i">(?, Clock)</code>, <code class="i">useMocker</code> bloat, <code class="i">resolve()</code>, <code class="i">init()/close()</code>, untyped <code class="i">useValue</code></li>
<li><b>Mocks cannot judge queries</b>: <code class="i">'CANCELED'</code> passed mocked, failed on PostgreSQL</li>
<li>Next: real-DB &amp; HTTP e2e tests (<b>lesson 8.3</b>) and coverage trade-offs (<b>lesson 8.6</b>)</li>
</ul>
${box('Further reading', 'Testing 3.1 (Stub, mock, spy, fake) · Testing 3.3 (Over-mocking) · NestJS 2.2 (Six provider types) · <b>docs.nestjs.com/fundamentals/testing</b> · <b>vitest.dev/guide/mocking</b>', 'lam')}`,
  },
]);
