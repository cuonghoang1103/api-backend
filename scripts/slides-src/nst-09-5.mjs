/**
 * nst-09-5 — NestJS · Chapter 9 · Lesson 9.5 "Project milestone 9: move slow work of your project to a queue"
 * Source: ngu-canh/bai-web.html (EN/VI). All code snippets and terminal outputs are taken directly from the lesson.
 */
import { lamDeck, ts, sql, term, bang, two, cot, box, steps, icards, iconSvg, vsd, c, cap } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-09-5',
  code: 'NEST 9.5',
  title: 'Milestone 9: Move slow work to a queue',
  sub: 'Events · BullMQ retries · idempotent worker · reminders · schedulers · API/worker split',
};

/* SVG 1: Everyday analogy — front desk + mail tray + backroom + ledger. */
const mailroomSvg = () => `<svg viewBox="0 0 1110 276" width="1110" height="276" font-family="Arial">
  <defs><marker id="m9a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="14" width="290" height="168" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="155" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Front desk (API)</text>
  <text x="155" y="96" text-anchor="middle" font-size="18" fill="#404040">stamps approval in DB</text>
  <text x="155" y="126" text-anchor="middle" font-size="18" fill="#404040">replies 200 OK (22 ms)</text>
  <text x="155" y="158" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">never waits for mail</text>

  <line x1="304" y1="98" x2="380" y2="98" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m9a)"/>
  <text x="342" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">slip</text>

  <rect x="388" y="26" width="270" height="144" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="523" y="64" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Mail tray (Redis)</text>
  <text x="523" y="104" text-anchor="middle" font-size="18" fill="#404040">holds duyet &amp; nhac</text>
  <text x="523" y="134" text-anchor="middle" font-size="18" fill="#404040">retries on failure</text>

  <line x1="662" y1="98" x2="738" y2="98" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m9a)"/>
  <text x="700" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">pull</text>

  <rect x="746" y="14" width="354" height="168" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="923" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Back room (Worker)</text>
  <text x="923" y="96" text-anchor="middle" font-size="18" fill="#404040">sends email at its own pace</text>
  <text x="923" y="126" text-anchor="middle" font-size="18" fill="#404040">checks ledger before sending</text>
  <text x="923" y="158" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">sends once, even after crash</text>

  <rect x="10" y="212" width="1090" height="54" rx="10" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="555" y="246" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Ledger (PostgreSQL): source of truth — a clerk sweeps every 60 s if the mail tray jams</text>
</svg>`;

/* SVG 2: End-to-end 3-column Milestone 9 architecture (zero crossed lines). */
const archSvg = () => `<svg viewBox="0 0 1110 376" width="1110" height="376" font-family="Arial">
  <defs><marker id="m9b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="12" width="300" height="350" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="160" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">API (APP_ROLE=api)</text>
  <rect x="28" y="64" width="264" height="96" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="160" y="102" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">BookingsService</text>
  <text x="160" y="132" text-anchor="middle" font-size="16" fill="#555">UPDATE + emitAsync</text>
  <line x1="82" y1="162" x2="82" y2="216" stroke="#b85a2b" stroke-width="3" marker-end="url(#m9b)"/>
  <text x="98" y="195" text-anchor="start" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">status-changed</text>
  <rect x="28" y="222" width="264" height="116" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="160" y="262" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">ThongBaoListener</text>
  <text x="160" y="292" text-anchor="middle" font-size="17" fill="#555">ThongBaoQueue</text>
  <text x="160" y="318" text-anchor="middle" font-size="16" fill="#777">no processors loaded</text>

  <rect x="395" y="12" width="320" height="156" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">PostgreSQL (truth)</text>
  <text x="555" y="88" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">bookings (status, version)</text>
  <text x="555" y="120" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">email_log (booking, kind)</text>
  <text x="555" y="150" text-anchor="middle" font-size="16" fill="#666">ledger + optimistic lock</text>

  <rect x="395" y="206" width="320" height="156" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="555" y="242" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Redis + BullMQ</text>
  <text x="555" y="282" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">thong-bao: duyet, nhac</text>
  <text x="555" y="314" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">bao-tri: het-han, quet-bu</text>
  <text x="555" y="344" text-anchor="middle" font-size="16" fill="#666">retries · delays · dev inbox</text>

  <rect x="800" y="12" width="300" height="350" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="950" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Worker (APP_ROLE=worker)</text>
  <rect x="818" y="64" width="264" height="112" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="950" y="102" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">ThongBaoProcessor</text>
  <text x="950" y="132" text-anchor="middle" font-size="16" fill="#555">4-step idempotent send</text>
  <text x="950" y="158" text-anchor="middle" font-size="16" fill="#555">Mailer + concurrency 5</text>
  <rect x="818" y="222" width="264" height="116" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="950" y="260" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">BaoTriProcessor</text>
  <text x="950" y="290" text-anchor="middle" font-size="16" fill="#555">LichBaoTri schedulers</text>
  <text x="950" y="318" text-anchor="middle" font-size="16" fill="#777">no HTTP port opened</text>

  <line x1="312" y1="96" x2="389" y2="96" stroke="#b85a2b" stroke-width="3" marker-end="url(#m9b)"/>
  <text x="351" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1. SQL</text>
  <line x1="312" y1="280" x2="389" y2="280" stroke="#b85a2b" stroke-width="3" marker-end="url(#m9b)"/>
  <text x="351" y="268" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">2. add</text>
  <line x1="717" y1="280" x2="794" y2="280" stroke="#b85a2b" stroke-width="3" marker-end="url(#m9b)"/>
  <text x="756" y="268" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">3. pull</text>
  <line x1="798" y1="96" x2="721" y2="96" stroke="#b85a2b" stroke-width="3" marker-end="url(#m9b)"/>
  <text x="759" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">4. log</text>
</svg>`;

/* SVG 3: NestJS shutdown phase order — Prisma closes LAST. */
const shutdownSvg = () => `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
  <defs><marker id="m9c" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="42" width="136" height="64" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="76" y="81" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">SIGTERM</text>
  <line x1="146" y1="74" x2="180" y2="74" stroke="#b85a2b" stroke-width="3" marker-end="url(#m9c)"/>

  <rect x="186" y="14" width="286" height="118" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="329" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">1. onModuleDestroy</text>
  <text x="329" y="78" text-anchor="middle" font-size="17" fill="#333">@nestjs/bullmq waits for</text>
  <text x="329" y="104" text-anchor="middle" font-size="17" fill="#333">running jobs to finish</text>
  <line x1="474" y1="74" x2="508" y2="74" stroke="#b85a2b" stroke-width="3" marker-end="url(#m9c)"/>

  <rect x="514" y="34" width="224" height="80" rx="12" fill="#f3f4f6" stroke="#8a8a8a" stroke-width="2.5"/>
  <text x="626" y="68" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">2. beforeApplication</text>
  <text x="626" y="92" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Shutdown</text>
  <line x1="740" y1="74" x2="774" y2="74" stroke="#b85a2b" stroke-width="3" marker-end="url(#m9c)"/>

  <rect x="780" y="14" width="322" height="118" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="941" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3. onApplicationShutdown</text>
  <text x="941" y="78" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">PrismaService.$disconnect()</text>
  <text x="941" y="106" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">✓ safe — jobs already finished</text>

  <text x="555" y="174" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">✗ Closing Prisma in onModuleDestroy cuts DB connections under active BullMQ jobs</text>
</svg>`;

/* SVG 4: Approval → immediate job + delayed reminder + cancel removal. */
const reminderSvg = () => `<svg viewBox="0 0 1110 164" width="1110" height="164" font-family="Arial">
  <defs>
    <marker id="m9d" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m9dr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <circle cx="66" cy="54" r="14" fill="#336791"/>
  <text x="66" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Approve</text>
  <text x="66" y="90" text-anchor="middle" font-size="16" fill="#666">t = 0</text>
  <line x1="82" y1="54" x2="132" y2="54" stroke="#b85a2b" stroke-width="3" marker-end="url(#m9d)"/>

  <rect x="138" y="20" width="228" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="252" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">duyet-&lt;id&gt;</text>
  <text x="252" y="75" text-anchor="middle" font-size="16" fill="#555">runs immediately</text>

  <line x1="368" y1="54" x2="626" y2="54" stroke="#b85a2b" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#m9d)"/>
  <text x="498" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">delay = start − 30m − now</text>

  <rect x="632" y="20" width="242" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="753" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#245077" font-family="Menlo,monospace">nhac-&lt;id&gt;</text>
  <text x="753" y="75" text-anchor="middle" font-size="16" fill="#555">state: delayed (if delay &gt; 0)</text>

  <line x1="876" y1="54" x2="964" y2="54" stroke="#b85a2b" stroke-width="3" marker-end="url(#m9d)"/>
  <circle cx="990" cy="54" r="14" fill="#e08a1e"/>
  <text x="990" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Start time</text>
  <text x="990" y="90" text-anchor="middle" font-size="16" fill="#666">lab opens</text>

  <path d="M410,54 L410,132 L456,132" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#m9dr)"/>
  <rect x="462" y="106" width="638" height="50" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="781" y="137" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Cancel / Reject → q.remove('nhac-' + id) removes reminder</text>
</svg>`;

/* SVG 5: 4-step idempotent processor + kill -9 crash protection window. */
const idempSvg = () => `<svg viewBox="0 0 1110 336" width="1110" height="336" font-family="Arial">
  <defs>
    <marker id="m9e" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m9eg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#8a8a8a"/></marker>
    <marker id="m9er" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="14" width="228" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="124" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Live DB state</text>
  <text x="124" y="80" text-anchor="middle" font-size="16" fill="#404040">still APPROVED?</text>
  <text x="124" y="104" text-anchor="middle" font-size="16" fill="#666">user exists?</text>
  <line x1="124" y1="122" x2="124" y2="154" stroke="#8a8a8a" stroke-width="2.5" marker-end="url(#m9eg)"/>
  <rect x="19" y="160" width="210" height="44" rx="8" fill="#f3f4f6" stroke="#999" stroke-width="2"/>
  <text x="124" y="188" text-anchor="middle" font-size="16" font-weight="700" fill="#555">No → skip safely</text>

  <line x1="240" y1="67" x2="282" y2="67" stroke="#b85a2b" stroke-width="3" marker-end="url(#m9e)"/>

  <rect x="288" y="14" width="228" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="402" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">2. Check email_log</text>
  <text x="402" y="80" text-anchor="middle" font-size="16" fill="#404040">PK (booking, kind)</text>
  <text x="402" y="104" text-anchor="middle" font-size="16" fill="#666">already present?</text>
  <line x1="402" y1="122" x2="402" y2="154" stroke="#8a8a8a" stroke-width="2.5" marker-end="url(#m9eg)"/>
  <rect x="289" y="160" width="226" height="44" rx="8" fill="#f3f4f6" stroke="#999" stroke-width="2"/>
  <text x="402" y="188" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Yes → "bỏ qua: đã gửi"</text>

  <line x1="518" y1="67" x2="560" y2="67" stroke="#b85a2b" stroke-width="3" marker-end="url(#m9e)"/>

  <rect x="566" y="14" width="228" height="106" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="680" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">3. Mailer.gui()</text>
  <text x="680" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">idemKey: kind:id</text>
  <text x="680" y="104" text-anchor="middle" font-size="16" fill="#666">provider deduplicates</text>

  <line x1="796" y1="67" x2="866" y2="67" stroke="#c0392b" stroke-width="3" marker-end="url(#m9er)"/>

  <rect x="872" y="14" width="228" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="986" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">4. Write email_log</text>
  <text x="986" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">createMany</text>
  <text x="986" y="104" text-anchor="middle" font-size="16" fill="#666">skipDuplicates: true</text>

  <line x1="822" y1="76" x2="822" y2="218" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>
  <circle cx="822" cy="67" r="7" fill="#c0392b" stroke="#fff" stroke-width="2"/>
  <rect x="270" y="222" width="830" height="104" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="685" y="254" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">⚡ What if kill -9 hits between Step 3 and Step 4?</text>
  <text x="685" y="284" text-anchor="middle" font-size="17" fill="#333">Retry sees no email_log yet → calls Step 3 with the same idemKey → provider blocks duplicate</text>
  <text x="685" y="310" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">→ Step 4 then records email_log. Still exactly ONE email sent.</text>
</svg>`;

/* SVG 6: Multiple replicas → ONE BullMQ Job Scheduler. */
const schedSvg = () => `<svg viewBox="0 0 1110 174" width="1110" height="174" font-family="Arial">
  <defs><marker id="m9f" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="8" width="210" height="44" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="37" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Replica 1</text>
  <rect x="10" y="64" width="210" height="44" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="93" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Replica 2</text>
  <rect x="10" y="120" width="210" height="44" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="149" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Replica 3</text>

  <line x1="222" y1="30" x2="394" y2="56" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m9f)"/>
  <line x1="222" y1="86" x2="394" y2="86" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m9f)"/>
  <line x1="222" y1="142" x2="394" y2="116" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m9f)"/>
  <text x="314" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">upsertJobScheduler</text>

  <rect x="402" y="22" width="336" height="128" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="570" y="56" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Redis · BullMQ Scheduler</text>
  <text x="570" y="92" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">bull:bao-tri:repeat:het-han</text>
  <text x="570" y="122" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">bull:bao-tri:repeat:quet-bu</text>

  <line x1="740" y1="86" x2="828" y2="86" stroke="#b85a2b" stroke-width="3" marker-end="url(#m9f)"/>
  <text x="784" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1/tick</text>

  <rect x="836" y="34" width="264" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="968" y="74" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Exactly 1 run</text>
  <text x="968" y="106" text-anchor="middle" font-size="17" fill="#555">never 3× duplicate cron</text>
</svg>`;

const ICO_SHIELD = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const ICO_BOOK = iconSvg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>', '#336791');
const ICO_BOLT = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#e08a1e');
const ICO_CLOCK = iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', '#336791');
const ICO_POWER = iconSvg('<path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/>', '#2f7d4f');
const ICO_LAYERS = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#b85a2b');
const ICO_DB = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 9 — Work outside the request', bai: '9.5' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Milestone 9: Move Slow Work<br>to a Queue',
    sub: 'Background jobs in lab-booking: events, BullMQ retries,<br>idempotent workers, reminders, schedulers &amp; API/worker split',
  },

  /* 2 · Learning goals & pass criteria */
  {
    t: 'Pass criteria & starting point',
    body: `
<p style="font-size:21px;margin:0;color:#555">Milestone 9 extends <b>lab-booking</b> from Lesson 8.6 using everything in 9.1–9.4 — events, BullMQ retries, idempotent worker, reminders, schedulers &amp; split processes:</p>
${steps([
  `<b>Approve</b> ⇒ API answers immediately; owner gets 1 email; ${c('email_log')} records it; re-running sends nothing`,
  `<b>Reminder</b> 30 min before start (configurable); cancel ⇒ reminder job is removed`,
  `<b>Redis down</b> during approval ⇒ approval still returns <b>200</b>; ${c('quet-bu')} sweep delivers the email once`,
  `${c('het-han')}: overdue ${c('PENDING')} bookings become ${c('EXPIRED')}; re-running changes nothing`,
  `${c('APP_ROLE=api')} runs no processors; ${c('APP_ROLE=worker')} has no HTTP; ${c('SIGTERM')} lets running jobs finish`,
  `All earlier tests from Milestone 8.6 stay green`,
])}
${two(
  box('Step 0 · Starting point (Lesson 8.6)', `All baseline tests pass before we touch a file: <b>8 test files · 37 tests passed</b>.`, 'lam'),
  box('Rubric stress test (Brief 0.2)', `Required background task + rubric rule: <b>"kill the worker midway; no duplicate notification"</b>.`, 'do2'),
)}`,
  },

  /* 3 · Everyday example first */
  {
    t: 'Everyday example first: front desk & mailroom',
    body: `
${mailroomSvg()}
<p style="font-size:22px;margin:0">When a lecturer approves a lab booking, the front desk should <b>stamp the book and hand back the receipt immediately</b> — never make the lecturer wait while someone walks a letter to the post office.</p>
${two(
  box('Why move slow work out?', `SMTP or external APIs take hundreds of milliseconds and can fail. Moving email to a queue keeps <span style="white-space:nowrap">${c('PATCH /approve')}</span> at <b>22 ms</b>.`, 'xanh'),
  box('What if the mail tray jams?', `The approval is already written in the <b>PostgreSQL ledger</b>. A back-room clerk checks for unmailed approvals every 60 seconds.`, ''),
)}`,
  },

  /* 4 · End-to-end architecture */
  {
    t: 'Architecture: two processes, two stores',
    body: `
${archSvg()}
${box('Everything from Lessons 9.1–9.4 working together', `Booking emits a post-commit event → listener enqueues in Redis → separate worker sends idempotently and updates ${c('email_log')} → BullMQ schedulers run ${c('het-han')} &amp; ${c('quet-bu')} once across replicas.`, 'lam')}`,
  },

  /* 5 · Step 1: Configuration */
  {
    t: 'Step 1 — Validated configuration & useful red tests',
    body: `
${ts(`// env.schema.ts — 3 new validated vars added to the Zod EnvSchema
export const EnvSchema = z.object({
  ...
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  DB_POOL: z.coerce.number().int().min(1).max(50).default(10),
  // milestone 9: queue & worker settings
  REDIS_URL: z.url({ protocol: /^rediss?$/ }),
  APP_ROLE: z.enum(['all', 'api', 'worker']).default('all'),
  NHAC_TRUOC_PHUT: z.coerce.number().int().min(1).max(24 * 60).default(30),
});
export type Env = z.infer<typeof EnvSchema>;`, { sm: true, hl: [7, 8, 9] })}
${two(
  box('First run failed in a useful way', `<ul style="margin:4px 0 0;font-size:19px"><li><b>4 config tests red</b>: fixture lacked ${c('REDIS_URL')} — proves the new var is required</li><li><b>1 service test red</b>: ${c("can't resolve dependencies of BookingsService (PrismaService, Clock, ?)")} — hand-built module missed ${c('EventEmitterModule')}</li></ul>`, 'do2'),
  box('Clean fixes in tests', `<ul style="margin:4px 0 0;font-size:19px"><li>Add ${c('REDIS_URL')} to test config fixtures and import ${c('EventEmitterModule')} in service tests</li><li>Add new unit tests for <b>missing ${c('REDIS_URL')}</b> and an <b>unknown ${c('APP_ROLE')}</b></li></ul>`, 'xanh'),
)}`,
  },

  /* 6 · Step 2: Graceful shutdown order */
  {
    t: 'Step 2 — Close Prisma in the last shutdown phase',
    body: `
${shutdownSvg()}
${ts(`// prisma.service.ts
@Injectable()
export class PrismaService extends PrismaClient
  implements OnModuleInit, OnApplicationShutdown {
  ...
  async onModuleInit() { await this.$queryRaw\`SELECT 1\`; }
  // close in the LAST phase so active BullMQ jobs keep DB access during onModuleDestroy
  async onApplicationShutdown() { await this.$disconnect(); }
}`, { sm: true, hl: [4, 8] })}
${cap('Lesson 9.1, section 5: BullMQ drains running jobs in onModuleDestroy; disconnecting Prisma in onApplicationShutdown avoids mid-job DB errors.')}`,
  },

  /* 7 · Step 3: email_log table */
  {
    t: 'Step 3 — The email_log idempotency ledger',
    body: `
${two(
  sql(`-- migration: email_log table
CREATE TABLE "email_log" (
  "booking_id" INTEGER NOT NULL,
  "kind"       VARCHAR(10) NOT NULL,
  "sent_at"    TIMESTAMPTZ(3) NOT NULL
               DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "email_log_pkey"
    PRIMARY KEY ("booking_id", "kind")
);
ALTER TABLE "email_log" ADD FOREIGN KEY ("booking_id")
  REFERENCES "bookings"("id") ON DELETE CASCADE;`, { sm: true, hl: [7, 8] }),
  cot(
    bang(['booking_id', 'kind'], [['1', 'duyet'], ['1', 'nhac']], { co: 18, cap: 'Real rows after approval + reminder' }),
    box('Composite primary key', `${c('(booking_id, kind)')} allows at most one ${c('duyet')} and one ${c('nhac')} row per booking — enforced by PostgreSQL.`, 'lam'),
  ),
  'r64',
)}
${icards([
  [ICO_SHIELD, 'Idempotency record (Lab 9.4)', 'Steps 2 and 4 of the processor check and insert here so a re-run job skips instead of sending a second email.'],
  [ICO_BOOK, 'Ledger for the quet-bu sweep', `Any ${c('APPROVED')} future booking without a <span style="white-space:nowrap">${c("kind = 'duyet'")}</span> row reveals an email lost during a Redis outage.`],
], 2, { fs: 18 })}`,
  },

  /* 8 · Step 4: Booking module only announces */
  {
    t: 'Step 4 — The booking module only announces',
    body: `
${ts(`// booking.events.ts — other modules listen to this event name, never import BookingsService
export class BookingStatusChanged {
  static readonly TEN = 'booking.status-changed';
  constructor(readonly bookingId: number, readonly status: string, readonly start: Date) {}
}`, { sm: true })}
${ts(`// bookings.service.ts — setStatus()
const { count } = await this.db.booking.updateMany({
  where: { id, version: b.version }, data: { status, version: { increment: 1 } },
});
if (count === 0) throw new ConflictException('lịch vừa bị người khác thay đổi');
try {
  await this.events.emitAsync(BookingStatusChanged.TEN, new BookingStatusChanged(id, status, b.start));
} catch (err) {
  this.log.warn(\`lịch \${id} đã \${status} nhưng xếp hàng hỏng: \${(err as Error).message}\`);
}
return { ...b, status, version: b.version + 1 };`, { sm: true, hl: [6, 7, 8] })}
${box('Emit AFTER commit — and never turn Redis outages into 500', `The single-statement ${c('UPDATE')} has already committed. ${c('emitAsync')} waits for the listener so a Redis error enters ${c('catch')}, logs a warning, and still returns <b>200</b>; ${c('quet-bu')} will deliver the email.`, 'lam')}`,
  },

  /* 9 · Step 5a: Enqueue side & reminders */
  {
    t: 'Step 5a — Enqueue immediate & delayed jobs',
    body: `
${ts(`// thong-bao.queue.ts — ThongBaoQueue (enqueue) & ThongBaoListener (events)
async daDuyet(bookingId: number, start: Date) {
  await this.q.add('duyet', { bookingId }, { jobId: \`duyet-\${bookingId}\` });
  const delay = start.getTime() - this.c.get('NHAC_TRUOC_PHUT', { infer: true }) * 60_000
    - this.clock.now().getTime();
  if (delay > 0) await this.q.add('nhac', { bookingId }, { jobId: \`nhac-\${bookingId}\`, delay });
}
boNhac(bookingId: number) { return this.q.remove(\`nhac-\${bookingId}\`); }
// ThongBaoListener — registered once in NotificationsModule
@OnEvent(BookingStatusChanged.TEN, { suppressErrors: false })   // bubble Redis errors!
async khiDoiTrangThai(e: BookingStatusChanged) {
  if (e.status === 'APPROVED') return this.thongBao.daDuyet(e.bookingId, e.start);
  await this.thongBao.boNhac(e.bookingId);
}`, { sm: true, hl: [3, 6, 10] })}
${reminderSvg()}`,
  },

  /* 10 · Step 5b: Mailer contract & dev inbox */
  {
    t: 'Step 5b — Mailer contract & Redis dev inbox',
    body: `
${ts(`export abstract class Mailer {
  abstract gui(to: string, subject: string, idemKey: string): Promise<'đã gửi' | 'trùng khoá'>; }
@Injectable()
export class HopThuDev extends Mailer implements OnApplicationShutdown {
  private readonly r: Redis;
  constructor(c: ConfigService<Env, true>) {
    super(); this.r = new Redis(c.get('REDIS_URL', { infer: true }));
  }
  async gui(to: string, subject: string, idemKey: string) {
    if (!(await this.r.set(\`hopthu:idem:\${idemKey}\`, '1', 'EX', 86_400, 'NX'))) return 'trùng khoá';
    await this.r.rpush('hopthu', \`\${to} | \${subject}\`); return 'đã gửi';
  }
  onApplicationShutdown() { return this.r.quit(); }
}`, { sm: true, hl: [2, 10, 13] })}
${two(
  box('Atomic 24-hour idempotency key', `${c("SET hopthu:idem:<key> 1 EX 86400 NX")} sets the key only if absent. A repeated key returns <span style="white-space:nowrap">${c("'trùng khoá'")}</span> and never pushes a duplicate message.`, 'xanh'),
  box('Swappable dependency port', `Just like the payment port in Lesson 2.7: bind ${c('Mailer')} to an SMTP, Resend, or Postmark adapter in production without changing the processor.`, 'lam'),
)}`,
  },

  /* 11 · Step 5c: 4-step idempotent processor diagram */
  {
    t: 'Step 5c — 4-step idempotent worker & kill -9 safety',
    body: `
${idempSvg()}
${box('Why both email_log AND idemKey?', `Checking ${c('email_log')} avoids wasted calls on normal retries; the provider ${c('idemKey')} closes the narrow crash window if ${c('kill -9')} hits right after sending but before writing ${c('email_log')}.`, 'xanh')}`,
  },

  /* 12 · Step 5c: ThongBaoProcessor code */
  {
    t: 'Step 5c — ThongBaoProcessor implementation',
    body: `
${ts(`// thong-bao.processor.ts — @Processor(THONG_BAO, { concurrency: 5 })
async process(job: Job<ThongBaoJob>) {
  const tieuDe = TIEU_DE[job.name]; if (!tieuDe) throw new Error(\`job lạ: \${job.name}\`);
  const { bookingId } = job.data;
  const b = await this.db.booking.findUnique({
    where: { id: bookingId }, include: { user: true, room: true } });
  if (!b || b.status !== 'APPROVED' || !b.user)
    return \`bỏ qua: \${b?.status ?? 'không có lịch'}\`;             // 1. live DB status
  if (await this.db.emailLog.findUnique({ where: { bookingId_kind: { bookingId, kind: job.name } } }))
    return 'bỏ qua: đã gửi';                                       // 2. already logged
  const kq = await this.mailer.gui(
    b.user.email, tieuDe(bookingId, b.room.code), \`\${job.name}:\${bookingId}\`); // 3. idemKey
  await this.db.emailLog.createMany({ data: [{ bookingId, kind: job.name }], skipDuplicates: true });
  return kq; }                                                     // ↑ 4. record email_log`, { sm: true, hl: [8, 10, 12, 13] })}
${two(
  box('Parallel & observable retries', `${c('concurrency: 5')} handles 5 jobs at once; ${c("@OnWorkerEvent('failed')")} logs attempt counts and error messages across 5 exponential retries.`, 'lam'),
  box('Safe on stale reminders', `If a booking was cancelled right as a delayed ${c('nhac')} job started, Step 1 reads live DB state and skips it cleanly.`, 'xanh'),
)}`,
  },

  /* 13 · Step 5d: Scheduled jobs across replicas */
  {
    t: 'Step 5d — Scheduled jobs: once across replicas',
    body: `
${schedSvg()}
${bang(
  ['<span style="white-space:nowrap">Job name</span>', 'Schedule', 'What it queries & updates', 'Why re-running is safe'],
  [
    [`<span style="white-space:nowrap">${c('het-han')}</span>`, `${c('0 */5 * * * *')}<br>${c('Asia/Ho_Chi_Minh')}`, `${c('PENDING')} bookings with ${c('start <= now')} → ${c('EXPIRED')}`, `Single ${c('updateMany')} — second run matches 0 rows`],
    [`<span style="white-space:nowrap">${c('quet-bu')}</span>`, `${c('every: 60_000')}<br>(every 60 s)`, `${c('APPROVED')} future bookings with no ${c('duyet')} row in ${c('email_log')} (take 500)`, `Re-enqueues via ${c('daDuyet')} — ${c('jobId')} deduplicates`],
  ],
  { crit: true, co: 18, cap: 'Two periodic jobs registered on queue bao-tri via BullMQ upsertJobScheduler' },
)}`,
  },

  /* 14 · Step 5d: bao-tri.ts code */
  {
    t: 'Step 5d — LichBaoTri & BaoTriProcessor in code',
    body: `
${two(
  ts(`// 1. Register schedulers (OnApplicationBootstrap)
await this.q.upsertJobScheduler('het-han',
  { pattern: '0 */5 * * * *', tz: 'Asia/Ho_Chi_Minh' },
  { name: 'het-han' });
await this.q.upsertJobScheduler('quet-bu',
  { every: 60_000 }, { name: 'quet-bu' });

// 2. het-han: PENDING past start ⇒ EXPIRED
const { count } = await this.db.booking.updateMany({
  where: { status: 'PENDING', start: { lte: now } },
  data: { status: 'EXPIRED',
          version: { increment: 1 } },
});
return { count };`, { sm: true, hl: [2, 5, 9] }),
  ts(`// 3. quet-bu: APPROVED missing duyet email
const thieu = await this.db.booking.findMany({
  where: {
    status: 'APPROVED',
    start: { gt: now },
    emails: { none: { kind: 'duyet' } },
  },
  select: { id: true, start: true },
  take: 500,
});
for (const b of thieu)
  await this.thongBao.daDuyet(b.id, b.start);
return { xepLai: thieu.length };`, { sm: true, hl: [6, 12] }),
)}
${box('"Poor man\'s outbox"', `PostgreSQL stays the source of truth. Even if Redis is down during approval, ${c('quet-bu')} repairs the missing email on its next 60 s tick without needing a separate outbox table.`, 'lam')}`,
  },

  /* 15 · Step 5e: APP_ROLE split & verification */
  {
    t: 'Step 5e — One codebase, three APP_ROLE modes',
    body: `
${bang(
  ['APP_ROLE', 'HTTP server', 'Listener & queue add', 'Processors & schedulers', 'Use case'],
  [
    [c('all') + ' (default)', 'Yes (main.js)', 'Yes', 'Yes (WorkerModule loaded)', 'Local dev & e2e tests'],
    [c('api'), 'Yes (main.js)', 'Yes', '<b>No</b> (skipped)', 'Production API replicas'],
    [c('worker'), '<b>No</b> (main-worker.js)', 'No HTTP triggers', 'Yes (WorkerModule loaded)', 'Production worker replicas'],
  ],
  { crit: true, co: 18 },
)}
${term(`$ cat .env.development.local
APP_ROLE=api
$ node dist/thu-vai.js
ConfigService APP_ROLE = api | process.env.APP_ROLE = api | có ThongBaoProcessor: false
$ APP_ROLE=api node dist/thu-vai.js
ConfigService APP_ROLE = api | process.env.APP_ROLE = api | có ThongBaoProcessor: false`, { sm: true, hl: [4, 6] })}
${box('Why ConditionalModule.registerWhen?', `It reads the environment <b>after</b> ${c('ConfigModule')} loads ${c('.env')} files — verified above for both ${c('.env.development.local')} and inline env vars.`, 'xanh')}`,
  },

  /* 16 · Step 5e: NotificationsModule & main-worker.ts */
  {
    t: 'Step 5e — NotificationsModule & main-worker.ts',
    body: `
${two(
  cot(
    ts(`const HANG = BullModule.registerQueue(
  { name: THONG_BAO, defaultJobOptions: { attempts: 5,
      backoff: { type: 'exponential', delay: 2000 },
      removeOnComplete: { age: 7 * 86_400 },
      removeOnFail: { age: 30 * 86_400 } } },
  { name: BAO_TRI, defaultJobOptions: { attempts: 3,
      removeOnComplete: 100, removeOnFail: 500 } });
@Module({ imports: [HANG], providers: [ThongBaoProcessor,
  BaoTriProcessor, LichBaoTri, ThongBaoQueue,
  { provide: Mailer, useClass: HopThuDev }] }) class WorkerModule {}
@Module({ imports: [HANG, ConditionalModule.registerWhen(
  WorkerModule, (env) => env.APP_ROLE !== 'api')],
  providers: [ThongBaoQueue, ThongBaoListener] })
export class NotificationsModule {}`, { sm: true, hl: [11, 12] }),
    cap('notifications.module.ts — WorkerModule skipped when APP_ROLE=api'),
  ),
  cot(
    ts(`// main-worker.ts (no HTTP port)
const app = await NestFactory
  .createApplicationContext(AppModule,
    { bufferLogs: true });
app.useLogger(app.get(Logger));
app.enableShutdownHooks();`, { sm: true, hl: [2, 3, 6] }),
    box('AppModule imports', `Adds ${c('EventEmitterModule')}, ${c('BullModule.forRootAsync')} (${c('REDIS_URL')}), and ${c('NotificationsModule')}.`, 'lam'),
    box('One listener only!', `${c('WorkerModule')} gets ${c('ThongBaoQueue')} for ${c('quet-bu')}, <b>not</b> a second ${c('ThongBaoListener')}.`, 'do2'),
  ),
  'r64',
)}`,
  },

  /* 17 · Common traps */
  {
    t: 'Common traps in Milestone 9',
    body: `
${vsd(
  `<ul style="margin:0;font-size:19px"><li>Registering ${c('ThongBaoListener')} in both ${c('NotificationsModule')} and ${c('WorkerModule')} ⇒ every approval enqueues <b>2×</b></li><li>Leaving ${c('@OnEvent')} default (${c('suppressErrors: true')}) ⇒ Redis failures are swallowed silently</li></ul>`,
  `<ul style="margin:0;font-size:19px"><li>Register ${c('ThongBaoListener')} <b>once</b> in ${c('NotificationsModule')}; give ${c('WorkerModule')} only ${c('ThongBaoQueue')}</li><li>Set ${c('{ suppressErrors: false }')} so Redis errors bubble back to ${c('BookingsService')}'s ${c('try/catch')}</li></ul>`,
  '✗ Trap 1 · Duplicate listener / silent errors',
  '✓ Fix 1 · Single listener + explicit error bubbling',
)}
${vsd(
  `<ul style="margin:0;font-size:19px"><li>Returning <b>500</b> when Redis fails after DB commit ⇒ client thinks approval failed even though DB saved it</li><li>Calling ${c('PrismaService.$disconnect()')} in ${c('onModuleDestroy')} ⇒ breaks active BullMQ worker jobs on shutdown</li></ul>`,
  `<ul style="margin:0;font-size:19px"><li>Log a warning and return <b>200</b> after commit; let ${c('quet-bu')} sweep deliver the missing email</li><li>Disconnect Prisma in ${c('onApplicationShutdown')} — the <b>last</b> lifecycle phase after workers drain</li></ul>`,
  '✗ Trap 2 · False 500s / early DB disconnect',
  '✓ Fix 2 · Warn + sweep / disconnect last',
)}`,
  },

  /* 18 · Step 6: E2E tests */
  {
    t: 'Step 6 — E2E tests with real PostgreSQL & Redis',
    body: `
${bang(
  ['Test in moc9.e2e.spec.ts', 'How it tests', 'Verified assertion'],
  [
    ['1 · Approve & re-run', `Approve booking, wait for ${c('hopthu')}, re-run ${c('process(job)')}`, `200 OK, 1 email, ${c('email_log = 1')}, re-run ⇒ <span style="white-space:nowrap">${c("'bỏ qua: đã gửi'")}</span>`],
    ['2 · Delayed reminder', `Approve 11:00+07 (04:00Z) booking (now 00:00Z), then ${c('DELETE')}`, `${c('nhac')} job ${c('delayed')} 210 min; ${c('undefined')} after cancel`],
    ['3 · Redis outage', `Mock ${c('Queue.prototype.add')} → ${c('ECONNREFUSED')}`, `Still 200 + DB ${c('APPROVED')}; ${c('quet-bu')} re-enqueues ⇒ 1 email`],
    ['4 · Expiry & cron', `Insert past ${c('PENDING')}, run ${c('het-han')} twice`, `${c('count: 1')} → ${c('EXPIRED')}, re-run ${c('count: 0')}; 2 schedulers found`],
  ],
  { crit: true, co: 17 },
)}
${term(` ✓ |unit| src/config/env.schema.spec.ts (5 tests) 18ms
 ✓ |db|   src/notifications/moc9.e2e.spec.ts (4 tests) 1842ms
 ...
 Test Files  9 passed (9)
      Tests  42 passed (42)`, { sm: true, hl: [2, 4, 5] })}
${cap('Isolation: each test worker gets its own Redis DB (REDIS_URL_TEST/&lt;pool id&gt;); older suites run with APP_ROLE=api, moc9.e2e.spec.ts sets APP_ROLE=all.')}`,
  },

  /* 19 · Step 7: Live two-process run */
  {
    t: 'Step 7 — Real run: two processes & curl',
    body: `
${term(`$ POST /bookings (An) → {"id":1,"status":"PENDING"}
$ PATCH /bookings/1/approve (gv.lan) → {"id":1,…,"status":"APPROVED"} 0.022454s
$ redis-cli LRANGE hopthu 0 -1   # 1 giây sau
an.se170001@… | Lịch #1 (phòng AL-201) đã được duyệt
$ redis-cli LRANGE hopthu 0 -1   # 47 giây sau nữa
an.se170001@… | Lịch #1 (phòng AL-201) đã được duyệt
an.se170001@… | Nhắc: lịch #1 ở phòng AL-201 sắp bắt đầu
$ psql -c "SELECT booking_id, kind FROM email_log"   # (2 rows): 1|duyet, 1|nhac
$ redis-cli KEYS "bull:bao-tri:repeat:*"             # het-han, quet-bu
$ kill -TERM <worker> → thoát mã 143 (… SIGTERM ⇒ 128+15) sau .013 s
# log cảnh báo/lỗi của hai tiến trình:`, { sm: true, hl: [2, 4, 7, 10] })}
${icards([
  [ICO_BOLT, '22 ms API response', 'API process returns immediately; the separate worker process delivers the approval email within 1 second.'],
  [ICO_CLOCK, 'Exact reminder & ledger', 'Delayed reminder fires on schedule, both rows appear in email_log, and BullMQ holds both repeat keys.'],
  [ICO_POWER, 'Clean exit code 143', 'Nest drains active jobs on SIGTERM then re-raises signal 15 (128 + 15) — zero warnings or errors logged.'],
], 3, { fs: 17 })}`,
  },

  /* 20 · Self-assessment rubric */
  {
    t: 'Self-assessment (10 points) & your project',
    body: `
${bang(
  ['Criterion', 'Pts', 'Evidence'],
  [
    ['Email through a queue with retries, API does not wait', '<b>2</b>', `test 1, ${c('curl')} 22 ms`],
    ['No duplicate when the job runs again', '<b>2</b>', `test 1 (${c('"bỏ qua: đã gửi"')}), lab 9.4 test 3 for ${c('kill -9')}`],
    ['Reminder + cancel removes it', '<b>2</b>', 'test 2'],
    ['Redis failure does not lose the email', '<b>2</b>', `test 3 (${c('quet-bu')})`],
    ['Scheduled cleanup, once across replicas', '<b>1</b>', 'test 4, job scheduler keys'],
    ['API/worker split, graceful shutdown', '<b>1</b>', c('xem.sh')],
  ],
  { crit: true, co: 19 },
)}
${box('Apply to your own project', `Pick its slowest or least reliable step (a <b>PDF export</b>, an <b>external API call</b>, or an <b>email</b>) and move it behind a queue with the same four protections. Commit as ${c('milestone 9: queue + scheduled jobs')}.`, 'xanh')}`,
  },

  /* 21 · Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why does ${c('PrismaService')} call ${c('$disconnect()')} in ${c('onApplicationShutdown()')} instead of ${c('onModuleDestroy()')}?</li>
<li>If Redis is down during approval, what HTTP status does <span style="white-space:nowrap">${c('PATCH /bookings/:id/approve')}</span> return — and how does the email still get sent?</li>
<li>Why does ${c('ThongBaoListener')} set ${c('suppressErrors: false')}, and why must it NOT be added to ${c('WorkerModule')}?</li>
</ol>
${box('Answers', `1) ${c('@nestjs/bullmq')} waits for active jobs during ${c('onModuleDestroy')}; closing DB there cuts connections under running jobs. 2) <b>200 OK</b> (DB commit succeeded); warning is logged and the 60 s ${c('quet-bu')} sweep re-enqueues any approved booking missing an ${c('email_log')} row. 3) ${c('suppressErrors: false')} lets Redis errors reach ${c('BookingsService')}'s ${c('try/catch')}; registering the listener twice would enqueue every event twice.`, 'xanh')}`,
  },

  /* 22 · Summary */
  {
    t: 'Summary',
    body: `
${icards([
  [ICO_SHIELD, 'Events → Queue → Idempotent worker', 'Booking emits after DB commit; listener turns events into jobs; 4-step processor + email_log + idemKey prevent duplicates.'],
  [ICO_DB, 'Database is the source of truth', `A broken Redis never loses an approval email: HTTP still succeeds and ${c('quet-bu')} repairs missing rows every minute.`],
  [ICO_CLOCK, 'Scheduled jobs once across replicas', `BullMQ ${c('upsertJobScheduler')} runs ${c('het-han')} and ${c('quet-bu')} once per tick even with multiple API/worker replicas.`],
  [ICO_LAYERS, 'One codebase, split processes', `${c('APP_ROLE')} + ${c('ConditionalModule')} + ${c('createApplicationContext')} separate API and worker cleanly with graceful SIGTERM shutdown.`],
], 2, { fs: 18 })}
${box('Official references & next', `NestJS docs — <b>Conditional module configuration</b> · BullMQ docs — <b>Job Schedulers</b>. Finish your project commit (${c('milestone 9: queue + scheduled jobs')}) before moving to Chapter 10.`, 'lam')}`,
  },
]);
