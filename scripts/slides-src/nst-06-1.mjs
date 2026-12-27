/**
 * nst-06-1 — NestJS · Chapter 6 · Lesson 6.1 "Prisma in Nest: a PrismaService, lifecycle and a repository layer"
 * Source: ngu-canh/bai-web.html (Chapter 6 · Lesson 6.1 — One database client, owned by the container).
 * All terminal outputs and code are taken from the real runs in the lesson (Node 22, Nest 12, Prisma 7.10.1, PostgreSQL).
 */
import { lamDeck, ts, sql, term, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-06-1',
  code: 'NEST 6.1',
  title: 'Prisma in Nest: PrismaService, lifecycle & repository',
  sub: 'One database client, owned by the container — pool control, fail-fast startup & testable data access',
};

/* SVG 1 — Everyday analogy: one water main vs a well per flat. */
const waterMainSvg = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs>
    <marker id="m-bad" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-ok" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="6" width="526" height="278" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="271" y="34" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ A well per flat (new client per module)</text>
  <rect x="28" y="50" width="148" height="54" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="102" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Flat 1</text>
  <text x="102" y="95" text-anchor="middle" font-size="16" fill="#666">Rooms</text>
  <rect x="197" y="50" width="148" height="54" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="271" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Flat 2</text>
  <text x="271" y="95" text-anchor="middle" font-size="16" fill="#666">Bookings</text>
  <rect x="366" y="50" width="148" height="54" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="440" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Flat 3</text>
  <text x="440" y="95" text-anchor="middle" font-size="16" fill="#666">Audit</text>
  <line x1="102" y1="104" x2="102" y2="140" stroke="#c0392b" stroke-width="3" marker-end="url(#m-bad)"/>
  <line x1="271" y1="104" x2="271" y2="140" stroke="#c0392b" stroke-width="3" marker-end="url(#m-bad)"/>
  <line x1="440" y1="104" x2="440" y2="140" stroke="#c0392b" stroke-width="3" marker-end="url(#m-bad)"/>
  <rect x="40" y="146" width="124" height="36" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="102" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Well 1 (pool)</text>
  <rect x="209" y="146" width="124" height="36" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="271" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Well 2 (pool)</text>
  <rect x="378" y="146" width="124" height="36" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="440" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Well 3 (pool)</text>
  <line x1="102" y1="182" x2="102" y2="210" stroke="#c0392b" stroke-width="3" marker-end="url(#m-bad)"/>
  <line x1="271" y1="182" x2="271" y2="210" stroke="#c0392b" stroke-width="3" marker-end="url(#m-bad)"/>
  <line x1="440" y1="182" x2="440" y2="210" stroke="#c0392b" stroke-width="3" marker-end="url(#m-bad)"/>
  <rect x="28" y="216" width="486" height="54" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="271" y="239" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Groundwater (PostgreSQL connections)</text>
  <text x="271" y="261" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Runs dry for everyone at once under load</text>

  <rect x="576" y="6" width="526" height="278" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="839" y="34" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ One shared water main (Nest singleton)</text>
  <rect x="596" y="50" width="148" height="48" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="670" y="80" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Rooms</text>
  <rect x="765" y="50" width="148" height="48" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="839" y="80" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Bookings</text>
  <rect x="934" y="50" width="148" height="48" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1008" y="80" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Audit</text>
  <line x1="670" y1="98" x2="775" y2="128" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-ok)"/>
  <line x1="839" y1="98" x2="839" y2="128" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-ok)"/>
  <line x1="1008" y1="98" x2="903" y2="128" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-ok)"/>
  <rect x="684" y="132" width="310" height="54" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="839" y="156" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">PrismaService (1 pool)</text>
  <text x="839" y="177" text-anchor="middle" font-size="16" fill="#555">owned by the Nest container</text>
  <line x1="839" y1="186" x2="839" y2="210" stroke="#2f7d4f" stroke-width="4" marker-end="url(#m-ok)"/>
  <rect x="596" y="216" width="486" height="54" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="839" y="239" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">PostgreSQL — one fixed, predictable pool</text>
  <text x="839" y="261" text-anchor="middle" font-size="16" fill="#1f6b40">Opened before first tenant · closed at shutdown</text>
</svg>`;

/* SVG 2 — Prisma 7 architecture in a Nest project (no query engine binary). */
const prisma7Svg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="m-p7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="6" y="12" width="234" height="186" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="123" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Schema &amp; Config</text>
  <rect x="20" y="56" width="206" height="56" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="123" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">schema.prisma</text>
  <text x="123" y="102" text-anchor="middle" font-size="16" fill="#555">models + generator</text>
  <rect x="20" y="124" width="206" height="58" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="123" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">prisma.config.ts</text>
  <text x="123" y="170" text-anchor="middle" font-size="16" fill="#555">DATABASE_URL</text>

  <line x1="242" y1="105" x2="306" y2="105" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-p7)"/>
  <text x="268" y="73" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">CLI</text>
  <text x="268" y="91" text-anchor="middle" font-size="16" fill="#555">gen</text>

  <rect x="310" y="28" width="246" height="154" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="433" y="60" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Generated TS Client</text>
  <text x="433" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">src/generated/prisma</text>
  <text x="433" y="128" text-anchor="middle" font-size="16" fill="#555">ESM (.js imports)</text>
  <text x="433" y="154" text-anchor="middle" font-size="16" fill="#555">compiled by nest build</text>

  <line x1="558" y1="105" x2="618" y2="105" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-p7)"/>
  <text x="582" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">uses</text>

  <rect x="622" y="28" width="234" height="154" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="739" y="60" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Driver Adapter</text>
  <text x="739" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">@prisma/adapter-pg</text>
  <text x="739" y="128" text-anchor="middle" font-size="16" fill="#555">on top of node-pg (pg)</text>
  <text x="739" y="154" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">No engine binary</text>

  <line x1="858" y1="105" x2="914" y2="105" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-p7)"/>
  <text x="880" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">SQL</text>

  <rect x="918" y="42" width="186" height="126" rx="12" fill="#336791"/>
  <text x="1011" y="88" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">PostgreSQL</text>
  <text x="1011" y="118" text-anchor="middle" font-size="16" fill="#dbe7f3">connection pool</text>
  <text x="1011" y="144" text-anchor="middle" font-size="16" fill="#dbe7f3">Room · Booking</text>
</svg>`;

/* SVG 3 — PrismaService lifecycle inside Nest. */
const lifecycleSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs>
    <marker id="m-lc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="6" y="18" width="184" height="162" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="98" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. Bootstrap</text>
  <text x="98" y="86" text-anchor="middle" font-size="16" fill="#333">PrismaModule</text>
  <text x="98" y="114" text-anchor="middle" font-size="16" fill="#333">creates 1 client</text>
  <text x="98" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">new PrismaPg()</text>

  <line x1="192" y1="99" x2="222" y2="99" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-lc)"/>

  <rect x="226" y="18" width="214" height="162" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="333" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">2. onModuleInit</text>
  <text x="333" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">await $connect()</text>
  <text x="333" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">SELECT 1</text>
  <text x="333" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">DB down ⇒ exit 1</text>

  <line x1="442" y1="99" x2="472" y2="99" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-lc)"/>

  <rect x="476" y="18" width="204" height="162" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="578" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. Serving HTTP</text>
  <text x="578" y="86" text-anchor="middle" font-size="16" fill="#333">1 shared pool</text>
  <text x="578" y="114" text-anchor="middle" font-size="16" fill="#333">Rooms · Bookings</text>
  <text x="578" y="148" text-anchor="middle" font-size="16" fill="#555">singleton provider</text>

  <line x1="682" y1="99" x2="712" y2="99" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-lc)"/>

  <rect x="716" y="18" width="164" height="162" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="798" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">4. Shutdown</text>
  <text x="798" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">SIGTERM</text>
  <text x="798" y="116" text-anchor="middle" font-size="16" fill="#555">or</text>
  <text x="798" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">app.close()</text>

  <line x1="882" y1="99" x2="910" y2="99" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-lc)"/>

  <rect x="914" y="18" width="190" height="162" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="1009" y="48" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">5. onModuleDestroy</text>
  <text x="1009" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">$disconnect()</text>
  <text x="1009" y="116" text-anchor="middle" font-size="16" fill="#333">returns pool slots</text>
  <text x="1009" y="148" text-anchor="middle" font-size="16" fill="#1f6b40">no leaked conns</text>

  <rect x="90" y="200" width="930" height="40" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="555" y="226" text-anchor="middle" font-size="18" font-weight="700" fill="#9a4a12">Remember: call app.enableShutdownHooks() so SIGTERM triggers onModuleDestroy()</text>
</svg>`;

/* SVG 4 — Pool explosion math: 3 modules x pool 5 vs 1 global PrismaModule. */
const poolMathSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="m-pbad" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-pok" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="6" width="534" height="252" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ PrismaService listed in 3 modules</text>
  <rect x="26" y="48" width="154" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="103" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">RoomsModule</text>
  <rect x="198" y="48" width="154" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="275" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">BookingsModule</text>
  <rect x="370" y="48" width="154" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="447" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">AuditModule</text>
  <line x1="103" y1="92" x2="103" y2="118" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m-pbad)"/>
  <line x1="275" y1="92" x2="275" y2="118" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m-pbad)"/>
  <line x1="447" y1="92" x2="447" y2="118" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m-pbad)"/>
  <rect x="36" y="122" width="134" height="36" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="103" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Pool #1 (5)</text>
  <rect x="208" y="122" width="134" height="36" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="275" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Pool #2 (5)</text>
  <rect x="380" y="122" width="134" height="36" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="447" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Pool #3 (5)</text>
  <rect x="26" y="174" width="498" height="70" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="275" y="201" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Measured: 3 × 5 = 15 open connections</text>
  <text x="275" y="229" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Prod: 4 × 6 × 10 = 240 &gt; max_connections (100)</text>

  <rect x="568" y="6" width="534" height="252" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ One @Global() PrismaModule</text>
  <rect x="586" y="48" width="154" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="663" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">RoomsModule</text>
  <rect x="758" y="48" width="154" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="835" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">BookingsModule</text>
  <rect x="930" y="48" width="154" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1007" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">AuditModule</text>
  <line x1="663" y1="92" x2="778" y2="119" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-pok)"/>
  <line x1="835" y1="92" x2="835" y2="119" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-pok)"/>
  <line x1="1007" y1="92" x2="892" y2="119" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-pok)"/>
  <rect x="700" y="122" width="270" height="36" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="146" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">1 shared Pool (max 5)</text>
  <rect x="586" y="174" width="498" height="70" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="835" y="201" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Measured: 1 × 5 = 5 open connections</text>
  <text x="835" y="229" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Prod: 4 × 1 × 10 = 40 &lt; max_connections (100)</text>
</svg>`;

/* SVG 5 — Lazy vs Eager startup timeline against a dead DB port. */
const startupSvg = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <defs>
    <marker id="m-sb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-sg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="4" width="166" height="72" rx="10" fill="#c0392b"/>
  <text x="89" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">LazyPrisma</text>
  <text x="89" y="60" text-anchor="middle" font-size="16" fill="#fde2e0">no onModuleInit</text>
  <line x1="174" y1="40" x2="204" y2="40" stroke="#c0392b" stroke-width="3" marker-end="url(#m-sb)"/>
  <rect x="208" y="4" width="214" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="315" y="34" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Listens in 111 ms</text>
  <text x="315" y="59" text-anchor="middle" font-size="16" fill="#555">port open · exit 0</text>
  <line x1="424" y1="40" x2="454" y2="40" stroke="#c0392b" stroke-width="3" marker-end="url(#m-sb)"/>
  <rect x="458" y="4" width="214" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="565" y="34" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Load balancer</text>
  <text x="565" y="59" text-anchor="middle" font-size="16" fill="#555">marks pod healthy</text>
  <line x1="674" y1="40" x2="704" y2="40" stroke="#c0392b" stroke-width="3" marker-end="url(#m-sb)"/>
  <rect x="708" y="4" width="396" height="72" rx="10" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="906" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">✗ User GET /rooms → HTTP 500</text>
  <text x="906" y="59" text-anchor="middle" font-size="16" fill="#a52a1d">P1001: Can&apos;t reach database server</text>

  <rect x="6" y="90" width="166" height="72" rx="10" fill="#2f7d4f"/>
  <text x="89" y="122" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">PrismaService</text>
  <text x="89" y="146" text-anchor="middle" font-size="16" fill="#d9f2e3">eager hook</text>
  <line x1="174" y1="126" x2="204" y2="126" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-sg)"/>
  <rect x="208" y="90" width="214" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="315" y="120" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">$connect() fails</text>
  <text x="315" y="145" text-anchor="middle" font-size="16" fill="#555">129 ms · P1001</text>
  <line x1="424" y1="126" x2="454" y2="126" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-sg)"/>
  <rect x="458" y="90" width="214" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="565" y="120" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Exits with code 1</text>
  <text x="565" y="145" text-anchor="middle" font-size="16" fill="#555">never opens port</text>
  <line x1="674" y1="126" x2="704" y2="126" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-sg)"/>
  <rect x="708" y="90" width="396" height="72" rx="10" fill="#e1f5e8" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="906" y="120" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ Docker / K8s restarts bad pod</text>
  <text x="906" y="145" text-anchor="middle" font-size="16" fill="#1f6b40">Old healthy version keeps serving users</text>
</svg>`;

/* SVG 6 — Repository layer with abstract class DI token. */
const repoSvg = () => `<svg viewBox="0 0 1110 246" width="1110" height="246" font-family="Arial">
  <defs>
    <marker id="m-rp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-rpg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-rpb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="8" y="70" width="206" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="111" y="104" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">RoomsService</text>
  <text x="111" y="132" text-anchor="middle" font-size="16" fill="#444">business rules</text>
  <text x="111" y="158" text-anchor="middle" font-size="16" fill="#666">no Prisma import</text>

  <line x1="216" y1="123" x2="282" y2="123" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-rp)"/>
  <text x="244" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">injects</text>

  <rect x="286" y="60" width="256" height="126" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3" stroke-dasharray="7 4"/>
  <text x="414" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">abstract class (DI token)</text>
  <text x="414" y="118" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">RoomsRepository</text>
  <text x="414" y="148" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">findByCode() · create()</text>
  <text x="414" y="172" text-anchor="middle" font-size="16" fill="#666">exists at runtime</text>

  <path d="M544,104 L616,58" stroke="#2f7d4f" stroke-width="3" fill="none" marker-end="url(#m-rpg)"/>
  <path d="M544,142 L616,188" stroke="#336791" stroke-width="3" fill="none" marker-end="url(#m-rpb)"/>

  <rect x="620" y="12" width="256" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="748" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">PrismaRoomsRepository</text>
  <text x="748" y="68" text-anchor="middle" font-size="16" fill="#444">prod &amp; integration tests</text>
  <text x="748" y="92" text-anchor="middle" font-size="16" fill="#1f6b40">uses PrismaService</text>

  <line x1="878" y1="60" x2="932" y2="60" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-rpg)"/>
  <rect x="936" y="22" width="166" height="76" rx="12" fill="#2f7d4f"/>
  <text x="1019" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">PostgreSQL</text>
  <text x="1019" y="80" text-anchor="middle" font-size="16" fill="#d9f2e3">real database</text>

  <rect x="620" y="138" width="256" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="748" y="168" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">InMemoryRoomsRepository</text>
  <text x="748" y="194" text-anchor="middle" font-size="16" fill="#444">unit tests (88 ms)</text>
  <text x="748" y="218" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">overrideProvider()</text>

  <line x1="878" y1="186" x2="932" y2="186" stroke="#336791" stroke-width="3" marker-end="url(#m-rpb)"/>
  <rect x="936" y="148" width="166" height="76" rx="12" fill="#336791"/>
  <text x="1019" y="182" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Room[] RAM</text>
  <text x="1019" y="206" text-anchor="middle" font-size="16" fill="#dbe7f3">0 DB conns</text>
</svg>`;

/* Thin-stroke 1-color icons for icards. */
const icoPin = iconSvg('<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 1 1 0 0 0 1-1V4H7v1a1 1 0 0 0 1 1 1 1 0 0 1 1 1z"/>', '#b85a2b');
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>', '#336791');
const icoCycle = iconSvg('<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>', '#2f7d4f');
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#e08a1e');
const icoCode = iconSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', '#336791');
const icoCfg = iconSvg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>', '#b85a2b');
const icoPlug = iconSvg('<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>', '#2f7d4f');
const icoFlask = iconSvg('<path d="M10 2v7.31"/><path d="M14 2v7.31"/><path d="M8.5 2h7"/><path d="M14 9.3a6.5 6.5 0 1 1-4 0"/>', '#336791');
const icoTag = iconSvg('<path d="M12 2H2v10l9.29 9.29a1 1 0 0 0 1.41 0l6.59-6.59a1 1 0 0 0 0-1.41Z"/><circle cx="7" cy="7" r="1.5"/>', '#b85a2b');
const icoSwap = iconSvg('<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>', '#2f7d4f');
const icoZap = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#c0392b');
const icoEye = iconSvg('<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 6 — Databases in Nest', bai: '6.1' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Prisma in Nest:<br>PrismaService, lifecycle<br>&amp; a repository layer',
    sub: 'One database client, owned by the container —<br>pool control, fail-fast startup, and testable data access.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    body: icards([
      [icoPin, 'Exact Prisma 7 setup', 'Pin CLI, client, and <b>@prisma/adapter-pg</b>; avoid the three first-run gotchas in Prisma 7.'],
      [icoDb, 'One client, one pool', 'Wrap <b>PrismaClient</b> in a singleton <b>PrismaService</b> inside one <b>@Global() PrismaModule</b>.'],
      [icoCycle, 'Nest lifecycle hooks', 'Connect eagerly in <b>onModuleInit</b> (fail fast) and close cleanly in <b>onModuleDestroy</b>.'],
      [icoLayers, 'Optional repository layer', 'Use an <b>abstract class</b> as a DI token to swap PostgreSQL for an in-memory store in unit tests.'],
    ], 2, { fs: 21 }) +
      box('Scope of this lesson', `Until now <b>lab-booking</b> kept data in arrays and lost it on every restart. Prisma's schema and query language live in the <i>Prisma ORM</i> course — here we focus strictly on <b>how Nest owns the client</b>.`, 'lam'),
  },

  /* 3 — Everyday analogy */
  {
    t: 'Everyday analogy: one water main, not a well per flat',
    body: `${waterMainSvg()}
<p style="font-size:21px;margin:0">A ${c('PrismaClient')} is a <b>well</b> owning a connection pool — Nest gives the whole building <b>exactly one</b>.</p>
${two(
  box('What breaks if you skip this', 'Each flat works alone on your laptop — until traffic hits and PostgreSQL runs out of connections for everyone.', 'do2'),
  box('What Nest guarantees', 'One shared pool, opened before the first tenant moves in and closed when the building shuts down.', 'xanh'),
)}`,
  },

  /* 4 — Step 0: Pin exact versions */
  {
    t: 'Step 0 — Pin exact versions (a real trap)',
    body: `${term(`$ npm i -D prisma && npm i @prisma/client
$ npm ls
bay@1.0.0 /home/sv/bay
+-- @prisma/client@7.10.1
\`-- prisma@8.0.0-rc.35
$ npx prisma --version
8.0.0-rc.35
$ npm view prisma dist-tags.latest
8.0.0-rc.35
$ npm view @prisma/client dist-tags.latest
7.10.1`, { sm: true, hl: [4, 5, 9, 11] })}
<p style="font-size:20px;margin:0">On <b>24/11/2026</b>, ${c('prisma')}'s ${c('latest')} tag pointed to an RC one major version ahead of ${c('@prisma/client')}. Pin all three:</p>
${sql(`npm i prisma@7.10.1 @prisma/client@7.10.1 @prisma/adapter-pg@7.10.1 pg dotenv`, { lang: 'bash', sm: true })}
${box('Cheap insurance', `A range in ${c('package.json')} is not a version. Lock files plus exact pins for your DB toolchain prevent surprise version splits.`, 'xanh')}`,
  },

  /* 5 — Step 1: Prisma 7 architecture in a Nest project */
  {
    t: 'Step 1 — Three Prisma 7 changes that matter in Nest',
    body: `${prisma7Svg()}
${icards([
  [icoCode, 'TS output in src/', `Generator ${c('prisma-client')} emits ESM TypeScript into ${c('src/generated/prisma')} so ${c('nest build')} compiles it with your app.`],
  [icoCfg, 'URL in prisma.config.ts', `The connection string no longer lives in ${c('schema.prisma')} — it is configured in ${c('prisma.config.ts')}.`],
  [icoPlug, 'Driver adapter, no binary', `The client talks to PostgreSQL via ${c('@prisma/adapter-pg')} on top of ${c('pg')} — no query engine binary.`],
], 3, { fs: 19 })}`,
  },

  /* 6 — Schema & prisma.config.ts */
  {
    t: 'Schema and prisma.config.ts in Prisma 7',
    body: `${two(
      ts(`// prisma/schema.prisma (Room, Booking, AuditLog)
generator client {
  provider     = "prisma-client"
  output       = "../src/generated/prisma"
  moduleFormat = "esm"
}
datasource db { provider = "postgresql" }
model Room {
  id       Int       @id @default(autoincrement())
  code     String    @unique
  capacity Int
  bookings Booking[]
}
// + Booking (status, version, @@index) & AuditLog`, { sm: true, hl: [3, 4, 7] }),
      cot(
        ts(`// prisma.config.ts
import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: env('DATABASE_URL') },
});`, { sm: true, hl: [2, 8] }),
        box('Why ESM .js imports?', `With ${c('moduleFormat = "esm"')}, Nest services import ${c('../generated/prisma/client.js')} just like every other ESM file.`, 'lam'),
      ),
    )}
${box('Notice the datasource block', `There is no ${c('url = env(...)')} inside ${c('schema.prisma')} anymore — ${c('prisma.config.ts')} owns the URL and migration path.`, '')}`,
  },

  /* 7 — Three Prisma 7 gotchas on the first run */
  {
    t: 'Three Prisma 7 gotchas on the first run',
    body: `${term(`$ npx prisma migrate dev --name init   # (đã có DATABASE_URL)
… Your database is now in sync with your schema.
$ ls src/generated/prisma
ls: cannot access 'src/generated/prisma': No such file or directory
$ unset DATABASE_URL; npx prisma generate
… Error: PrismaConfigEnvError: Cannot resolve environment variable: DATABASE_URL.
$ echo "DATABASE_URL=postgresql://nst:nst@127.0.0.1:41601/lab" > .env; npx prisma generate
… Error: PrismaConfigEnvError: Cannot resolve environment variable: DATABASE_URL.
$ sed -i "1i import 'dotenv/config';" prisma.config.ts; npx prisma generate
✔ Generated Prisma Client (7.10.1) to ./src/generated/prisma in 29ms`, { sm: true, hl: [4, 6, 8, 10] })}
${steps([
  `<b>${c('migrate dev')} no longer generates the client</b> — run ${c('prisma generate')} explicitly in your ${c('build')} script and CI.`,
  `<b>${c("env('DATABASE_URL')")} is required even to generate</b> — pass a dummy URL in build-only CI jobs (or fallback ${c("?? ''")}).`,
  `<b>${c('.env')} is not loaded automatically</b> — add ${c("import 'dotenv/config'")} (Prisma CLI is separate from Nest's ${c('@nestjs/config')}).`,
])}`,
  },

  /* 8 — Step 2: PrismaService & PrismaModule */
  {
    t: 'Step 2 — PrismaService and PrismaModule',
    body: `${ts(`import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger(PrismaService.name);
  constructor() {
    super({ adapter: new PrismaPg({
      connectionString: process.env.DATABASE_URL, max: Number(process.env.DB_POOL ?? 5),
    }) });
  }
  async onModuleInit()    { await this.$connect(); await this.$queryRaw\`SELECT 1\`; }
  async onModuleDestroy() { await this.$disconnect(); this.log.log('đã đóng pool'); }
}`, { sm: true, hl: [5, 12, 13] })}
${two(
  ts(`import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';
@Global()  // shared everywhere — exactly ONE instance
@Module({ providers: [PrismaService], exports: [PrismaService] })
export class PrismaModule {}`, { sm: true, hl: [3, 4] }),
  box('Why extends + @Global()?', `Extending ${c('PrismaClient')} gives full types (${c('this.db.room.findMany()')}). ${c('@Global()')} fits because almost every module needs the DB and there must be <b>one</b>.`, 'xanh'),
  'r64',
)}`,
  },

  /* 9 — Lifecycle diagram */
  {
    t: 'The PrismaService lifecycle inside Nest',
    body: `${lifecycleSvg()}
${two(
  box('Startup: onModuleInit()', `Runs before Nest opens the HTTP port. Both ${c('$connect()')} and ${c('SELECT 1')} verify the database is reachable right now — not on the first user's request.`, 'xanh'),
  box('Shutdown: onModuleDestroy()', `When ${c('app.close()')} runs (tests) or Kubernetes sends ${c('SIGTERM')} (with ${c('enableShutdownHooks()')}), ${c('$disconnect()')} cleanly releases every pooled connection.`, 'lam'),
)}`,
  },

  /* 10 — Experiment 1: Multiple PrismaService providers */
  {
    t: 'Experiment 1 — "I\'ll add PrismaService to my module"',
    body: `${ts(`// 3 modules × 5 concurrent 200ms queries → count open connections in pg_stat_activity
const Rooms = svc('Rooms'), Bookings = svc('Bookings'), Audit = svc('Audit');
@Module({ providers: sai ? [PrismaService, Rooms] : [Rooms], exports: [Rooms] })
class RoomsModule {}      // same pattern for BookingsModule & AuditModule

@Module({
  imports: [...(sai ? [] : [PrismaModule]), RoomsModule, BookingsModule, AuditModule],
})
class AppModule {}`, { sm: true, hl: [3, 7] })}
${term(`$ KICH=sai DB_POOL=5 node dist/b61/nhieu-pool.js
ba service dùng chung một PrismaService? false
kết nối PostgreSQL đang mở từ ứng dụng này: 15 (pool max 5 mỗi client)
$ KICH=dung DB_POOL=5 node dist/b61/nhieu-pool.js
ba service dùng chung một PrismaService? true
kết nối PostgreSQL đang mở từ ứng dụng này: 5 (pool max 5 mỗi client)`, { sm: true, hl: [2, 3, 5, 6] })}
${box('Why 15 instead of 5?', `A class listed in a module's ${c('providers')} is instantiated <b>for that module</b> (Lesson 2.3). Three modules ⇒ three ${c('PrismaClient')} instances ⇒ three pools.`, 'do2')}`,
  },

  /* 11 — Why duplicate providers break production */
  {
    t: 'Why duplicate providers break production',
    body: `${poolMathSvg()}
${vsd(
  `<p style="font-size:19px;margin:0">Listing ${c('PrismaService')} in every feature module's ${c('providers')} (or calling ${c('new PrismaClient()')}) multiplies pools by modules × replicas.<br><b>Symptom at peak hour:</b> ${c('too many clients already')}.</p>`,
  `<p style="font-size:19px;margin:0">Provide ${c('PrismaService')} in <b>exactly one</b> ${c('@Global() PrismaModule')}.<br>Every service injects the same singleton; total connections stay bounded and predictable.</p>`,
  '✗ Repeated in feature modules',
  '✓ Single PrismaModule',
)}`,
  },

  /* 12 — Experiment 2: Lazy vs Eager startup */
  {
    t: 'Experiment 2 — Fail at startup, not on the first request',
    body: `${startupSvg()}
${term(`$ KICH=lazy DATABASE_URL=…:41699/lab node dist/b61/khoi-dong.js; echo "mã thoát $?"
[Nest] LOG [NestApplication] Nest application successfully started +1ms
>> đã nghe cổng sau 111 ms — load balancer tưởng bản này khoẻ
… Can't reach database server at 127.0.0.1:41699  code: 'P1001'
>> GET /rooms → 500 {"statusCode":500,"message":"Internal server error"}
mã thoát 0
$ KICH=eager DATABASE_URL=…:41699/lab node dist/b61/khoi-dong.js; echo "mã thoát $?"
>> khởi động thất bại sau 129 ms: PrismaClientKnownRequestError
mã thoát 1`, { sm: true, hl: [3, 5, 8, 9] })}
${box('Fail fast rule', `Connect in ${c('onModuleInit')} so broken DB config fails deployment with exit code <b>1</b>. (A readiness endpoint that checks the DB is Lesson 11.2.)`, 'xanh')}`,
  },

  /* 13 — Step 3: Repository layer architecture */
  {
    t: 'Step 3 — A repository layer: when and how',
    body: `${repoSvg()}
${icards([
  [icoFlask, '(a) DB-free unit tests', `Test business rules (like duplicate room → 409) in milliseconds using ${c('InMemoryRoomsRepository')} with 0 connections.`],
  [icoTag, '(b) Name complex queries', 'Give multi-join or locking queries a clear domain method name instead of repeating raw Prisma calls.'],
  [icoSwap, '(c) Store flexibility', 'Not mandatory — Prisma is already a typed DAO. Add a repository when parts of the data may move stores.'],
], 3, { fs: 19 })}`,
  },

  /* 14 — Repository contract & two implementations */
  {
    t: 'Repository contract & two implementations',
    body: `${ts(`// rooms.repository.ts — abstract class = DI token (interfaces vanish at runtime, Lesson 2.2)
export type Room = { id: number; code: string; capacity: number };
export abstract class RoomsRepository {
  abstract findByCode(code: string): Promise<Room | null>;
  abstract create(data: Omit<Room, 'id'>): Promise<Room>;
}
@Injectable()
export class PrismaRoomsRepository extends RoomsRepository {
  constructor(private readonly db: PrismaService) { super(); }
  findByCode(code: string) { return this.db.room.findUnique({ where: { code } }); }
  create(data: Omit<Room, 'id'>) { return this.db.room.create({ data }); }
}`, { sm: true, hl: [3, 8] })}
${ts(`// In-memory fake for fast unit tests — no PostgreSQL needed
export class InMemoryRoomsRepository extends RoomsRepository {
  rows: Room[] = [];
  async findByCode(code: string) { return this.rows.find((r) => r.code === code) ?? null; }
  async create(data: Omit<Room, 'id'>) {
    const r = { id: this.rows.length + 1, ...data }; this.rows.push(r); return r;
  }
}`, { sm: true, hl: [2] })}`,
  },

  /* 15 — Wiring RoomsService and RoomsModule */
  {
    t: 'Wiring RoomsService and RoomsModule',
    body: `${two(
      ts(`// rooms.service.ts — knows only the repo
@Injectable()
export class RoomsService {
  constructor(
    private readonly rooms: RoomsRepository,
  ) {}
  async create(code: string, capacity: number) {
    if (await this.rooms.findByCode(code))
      throw new ConflictException(
        \`phòng \${code} đã có\`);
    return this.rooms.create({ code, capacity });
  }
}`, { sm: true, hl: [5, 8, 11] }),
      ts(`// rooms.module.ts — bind token to Prisma
@Module({
  providers: [
    RoomsService,
    {
      provide: RoomsRepository,
      useClass: PrismaRoomsRepository,
    },
  ],
  exports: [RoomsService],
})
export class RoomsModule {}`, { sm: true, hl: [6, 7] }),
    )}
${two(
  box('Why an abstract class, not an interface?', `TypeScript interfaces disappear after compilation, so Nest cannot use them as DI tokens (Lesson 2.2). An ${c('abstract class')} exists at runtime and keeps static types.`, 'lam'),
  box('Clean boundary', `${c('RoomsService')} never imports ${c('PrismaService')} — swapping the backing store changes only one line in ${c('RoomsModule')} or a test.`, 'xanh'),
)}`,
  },

  /* 16 — Two tests: unit vs integration */
  {
    t: 'Two tests: unit (0 DB) vs integration (real PostgreSQL)',
    body: `${two(
      ts(`// Unit test: InMemory + empty PrismaService
const m = await Test.createTestingModule({
  imports: [RoomsModule, PrismaModule],
})
  .overrideProvider(RoomsRepository)
    .useValue(new InMemoryRoomsRepository())
  .overrideProvider(PrismaService).useValue({})
  .compile();
const svc = m.get(RoomsService);
await svc.create('AL-301', 30);
await expect(svc.create('AL-301', 40))
  .rejects.toThrow('phòng AL-301 đã có');`, { sm: true, hl: [5, 7] }),
      ts(`// Integration test: real PostgreSQL + hooks
const m = await Test.createTestingModule({
  imports: [RoomsModule, PrismaModule],
}).compile();
await m.init();   // onModuleInit => $connect
const db = m.get(PrismaService);
await db.$executeRaw\`TRUNCATE "Booking", "Room"
  RESTART IDENTITY CASCADE\`;
const r = await m.get(RoomsService)
  .create('BE-205', 24);
expect(await db.room.findUnique({
  where: { id: r.id },
})).toEqual({ id: 1, code: 'BE-205', capacity: 24 });
await m.close();  // onModuleDestroy => $disconnect`, { sm: true, hl: [5, 14] }),
    )}
${term(` RUN  v4.1.12 /home/sv/app
 ✓ src/b61/rooms/rooms.service.spec.ts > RoomsService — đơn vị … > trùng mã phòng ⇒ 409 88ms
 ✓ src/b61/rooms/rooms.service.spec.ts > PrismaRoomsRepository — tích hợp … > ghi rồi đọc lại đúng hàng 149ms
 Test Files  1 passed (1)
      Tests  2 passed (2)`, { sm: true, hl: [2, 3], title: 'vitest · Node 22' })}`,
  },

  /* 17 — Spring Boot comparison & On the job */
  {
    t: 'Comparing with Spring Boot — and day-1 on the job',
    body: `${bang(
      ['Concept', 'Spring Boot', 'NestJS + Prisma 7'],
      [
        ['Connection pool', `${c('DataSource')} + HikariCP (one bean)`, `${c('PrismaService')} + ${c('PrismaPg')} (one singleton)`],
        ['Wiring', 'Auto-configuration creates the bean', `${c('@Global() PrismaModule')} written by hand`],
        ['Lifecycle', 'Container init &amp; destroy callbacks', `${c('onModuleInit')} / ${c('onModuleDestroy')} hooks`],
        ['Repository', 'Spring Data interface (generated impl)', `${c('abstract class')} token + class you write`],
        ['Anti-pattern', `Writing ${c('new HikariDataSource()')} in a service`, `Repeating ${c('PrismaService')} in every ${c('providers')}`],
      ],
      { crit: true, co: 21 },
    )}
${two(
  box('💼 On the job: the 5-minute day-1 audit', `Inherited projects often "just work" with ${c('new PrismaClient()')} or duplicate ${c('PrismaService')} — until scaling replicas exhausts PostgreSQL. Grep both in ${c('providers')} on day one to prevent a 2 AM incident.`, 'do2'),
  box('✓ Healthy Nest + Prisma checklist', `Verify <b>one</b> ${c('@Global() PrismaModule')} owns ${c('PrismaService')}, pool ${c('max')} is bounded, ${c('onModuleInit')} checks DB health, and ${c('main.ts')} calls ${c('enableShutdownHooks()')}.`, 'xanh'),
)}`,
  },

  /* 18 — Key terms */
  {
    t: 'Key terms to remember',
    giua: true,
    body: `${icards([
      [icoDb, 'PrismaService', 'Singleton provider extending <b>PrismaClient</b>; owns the single connection pool of the whole app.'],
      [icoPlug, 'Driver adapter', 'Prisma 7 talks to PostgreSQL via JS driver (<b>@prisma/adapter-pg</b> + <b>pg</b>), not an engine binary.'],
      [icoCfg, 'prisma.config.ts', 'Prisma 7 config for schema path, migrations, and DB URL. Does <b>not</b> auto-load <b>.env</b>.'],
      [icoEye, 'pg_stat_activity', 'PostgreSQL system view listing open connections — filter by <b>application_name</b> to count yours.'],
      [icoZap, 'Fail fast', 'Verify dependencies at startup and exit non-zero, instead of serving 500s on live traffic.'],
      [icoLayers, 'Abstract class token', 'Repository API whose <b>abstract class</b> acts as the runtime DI token; swapped in tests.'],
    ], 3, { fs: 19 })}
${box('How the six terms connect in a real app', `${c('prisma.config.ts')} feeds the CLI ⇒ ${c('PrismaService')} opens <b>one</b> pool via the <b>Driver adapter</b> ⇒ <b>Fail fast</b> verifies PostgreSQL on boot (checked with ${c('pg_stat_activity')}) ⇒ services depend on an <b>Abstract class token</b> when DB-free unit tests matter.`, 'lam')}`,
  },

  /* 19 — Exercise + Solution */
  {
    t: 'Exercise: inject ConfigService into PrismaService',
    body: `<p style="font-size:20px;margin:0">Replace raw ${c('process.env')} in ${c('PrismaService')} with Lesson 5.1's ${c('ConfigService<Env, true>')}: validate ${c('DATABASE_URL')} (${c('postgres')}/${c('postgresql')}) and ${c('DB_POOL')} (1–50, default 10), proving a missing URL exits before listening.</p>
${ts(`// env.schema.ts — two new validated variables
DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
DB_POOL: z.coerce.number().int().min(1).max(50).default(10),
// prisma.service.ts — inject ConfigService<Env, true>
constructor(c: ConfigService<Env, true>) {
  super({ adapter: new PrismaPg({
    connectionString: c.get('DATABASE_URL', { infer: true }),
    max: c.get('DB_POOL', { infer: true }),
  }) });
}`, { sm: true, hl: [2, 3, 5] })}
${box('Verified result (Milestone 6 · Lesson 6.7)', `<b>Wrong protocol:</b> ${c('mysql://…')} ⇒ ${c('DATABASE_URL: Invalid URL')}.<br><b>Missing URL:</b> ${c('NODE_ENV=test API_KEYS=test-key-1234 node dist/main.js')} prints ${c('Config validation error: DATABASE_URL: Invalid input: expected string, received undefined')} and <b>exits code 1</b> before any port opens.`, 'xanh')}`,
  },

  /* 20 — Check yourself (interview questions) */
  {
    t: 'Check yourself — interviewers will ask',
    giua: true,
    body: `<ol style="font-size:22px;gap:8px">
<li>How do you integrate Prisma with NestJS cleanly?</li>
<li>What happens if two modules both list ${c('PrismaService')} in their ${c('providers')}?</li>
<li>Why connect at startup instead of lazily on the first query?</li>
<li>Do you always need a repository layer on top of Prisma? If you add one, what is the DI token?</li>
</ol>
${box('Answers', `<b>1)</b> One ${c('PrismaService extends PrismaClient')} provided by one ${c('@Global()')} module, connecting in ${c('onModuleInit')}, disconnecting in ${c('onModuleDestroy')}, with ${c('enableShutdownHooks()')}.<br>
<b>2)</b> Two instances and two pools — connections multiply with modules × replicas (measured: 15 instead of 5).<br>
<b>3)</b> Broken DB config fails the deployment with exit code 1 instead of a "healthy" pod returning HTTP 500s.<br>
<b>4)</b> No — Prisma is already a typed DAO. Add one for DB-free unit tests or named complex queries; use an <b>abstract class</b> as the DI token.`, 'xanh')}`,
  },

  /* 21 — Summary */
  {
    t: 'Summary & what comes next',
    to: true,
    giua: true,
    body: `${steps([
      `Pin ${c('prisma')}, ${c('@prisma/client')}, and ${c('@prisma/adapter-pg')} to the same exact version; run ${c('prisma generate')} explicitly.`,
      `Keep <b>exactly one</b> ${c('PrismaService')} via ${c('@Global() PrismaModule')} — repeating it in feature modules multiplies pools (15 vs 5).`,
      `Connect in ${c('onModuleInit')} (fail fast, exit 1) and disconnect in ${c('onModuleDestroy')} (with ${c('enableShutdownHooks()')}).`,
      `A repository layer is optional — use an <b>abstract class</b> DI token and an in-memory fake for DB-free unit tests.`,
    ])}
${box('Next: Lesson 6.2 — Transactions in Nest + Prisma', 'Now that Nest owns one reliable client, we keep multi-step writes atomic — and stop double bookings.', 'lam')}`,
  },
]);
