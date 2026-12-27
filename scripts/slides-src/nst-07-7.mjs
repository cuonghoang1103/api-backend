/**
 * nst-07-7 — NestJS · Chapter 7 · Lesson 7.7 "Project milestone 7: accounts, roles and ownership in your project"
 * Source: ngu-canh/bai-web.html (lab-booking M6 → M7, real Prisma/NestJS code & Vitest v4.1.12 outputs).
 */
import { lamDeck, ts, sql, term, bang, two, cot, box, cards, icards, iconSvg, layers, steps, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-07-7',
  code: 'NEST 7.7',
  title: 'Project milestone 7: accounts, roles & ownership',
  sub: 'JWT auth, closed-by-default guards, CASL ownership & NAT-safe login throttling',
};

/* Non-breaking inline code helper (keeps hyphenated identifiers on one line) */
const cn = (t) => `<span style="white-space:nowrap">${c(t)}</span>`;

/* Inline thin-stroke icons (24x24, single accent color) */
const icKey = (m = '#336791') => iconSvg('<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.8 12.2L21 2"/><path d="M17 6l3 3"/><path d="M14 9l2.5 2.5"/>', m);
const icShield = (m = '#b85a2b') => iconSvg('<path d="M12 2l7 4v6c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-4z"/><path d="M9 12l2 2 4-4"/>', m);
const icUsers = (m = '#2f7d4f') => iconSvg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', m);
const icGauge = (m = '#c0392b') => iconSvg('<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>', m);
const icLock = (m = '#2f7d4f') => iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', m);
const icCheck = (m = '#b85a2b') => iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>', m);

/* SVG #1 (Slide 3): Everyday analogy — shared spare key vs personal campus ID card */
const keyVsBadge = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="m7k" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="m7kr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Left: Milestone 6 shared key -->
  <rect x="8" y="8" width="516" height="279" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="266" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Milestone 6: One shared spare key</text>
  <!-- 3 anonymous silhouettes -->
  <g fill="#e3a59c" stroke="#a52a1d" stroke-width="2">
    <circle cx="72" cy="96" r="14"/><path d="M48,142 Q72,118 96,142 Z"/>
    <circle cx="132" cy="96" r="14"/><path d="M108,142 Q132,118 156,142 Z"/>
    <circle cx="192" cy="96" r="14"/><path d="M168,142 Q192,118 216,142 Z"/>
  </g>
  <text x="132" y="168" text-anchor="middle" font-size="16" fill="#666">anonymous callers</text>
  <!-- Big shared key -->
  <line x1="222" y1="118" x2="264" y2="118" stroke="#c0392b" stroke-width="3" marker-end="url(#m7kr)"/>
  <circle cx="292" cy="118" r="22" fill="#fff7ef" stroke="#b85a2b" stroke-width="4"/>
  <circle cx="292" cy="118" r="7" fill="#fdf0ee" stroke="#b85a2b" stroke-width="2.5"/>
  <path d="M314,118 L374,118 M352,118 L352,134 M368,118 L368,134" stroke="#b85a2b" stroke-width="5" stroke-linecap="round"/>
  <text x="328" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">x-api-key</text>
  <line x1="378" y1="118" x2="401" y2="118" stroke="#c0392b" stroke-width="3" marker-end="url(#m7kr)"/>
  <!-- Open lab door -->
  <rect x="406" y="72" width="88" height="106" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="420" y="84" width="60" height="44" rx="4" fill="#fde2e0"/>
  <circle cx="478" cy="144" r="5" fill="#c0392b"/>
  <text x="450" y="198" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">any booking</text>
  <text x="266" y="236" text-anchor="middle" font-size="17" fill="#404040">One key for all — server cannot tell callers apart</text>
  <text x="266" y="264" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Anyone can spoof any studentId in the JSON body</text>

  <!-- Center transition arrow -->
  <line x1="532" y1="148" x2="574" y2="148" stroke="#e08a1e" stroke-width="5" marker-end="url(#m7k)"/>

  <!-- Right: Milestone 7 personal ID card -->
  <rect x="586" y="8" width="516" height="279" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="844" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Milestone 7: Personal campus ID card</text>
  <!-- Card 1: STUDENT -->
  <rect x="606" y="66" width="148" height="128" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <rect x="606" y="66" width="148" height="32" rx="10" fill="#336791"/>
  <rect x="606" y="84" width="148" height="14" fill="#336791"/>
  <text x="680" y="88" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">STUDENT</text>
  <text x="680" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Book &amp; cancel</text>
  <text x="680" y="148" text-anchor="middle" font-size="16" fill="#555">own slots</text>
  <text x="680" y="176" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Others ⇒ 404</text>
  <!-- Card 2: LECTURER -->
  <rect x="770" y="66" width="148" height="128" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="770" y="66" width="148" height="32" rx="10" fill="#e08a1e"/>
  <rect x="770" y="84" width="148" height="14" fill="#e08a1e"/>
  <text x="844" y="88" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">LECTURER</text>
  <text x="844" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Approves</text>
  <text x="844" y="148" text-anchor="middle" font-size="16" fill="#555">own rooms</text>
  <text x="844" y="176" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Others ⇒ 404</text>
  <!-- Card 3: ADMIN -->
  <rect x="934" y="66" width="148" height="128" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="934" y="66" width="148" height="32" rx="10" fill="#2f7d4f"/>
  <rect x="934" y="84" width="148" height="14" fill="#2f7d4f"/>
  <text x="1008" y="88" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">ADMIN</text>
  <text x="1008" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Creates rooms</text>
  <text x="1008" y="148" text-anchor="middle" font-size="16" fill="#555">&amp; all records</text>
  <text x="1008" y="176" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">room:write</text>
  <text x="844" y="236" text-anchor="middle" font-size="17" fill="#404040">JWT proves identity · Guards check your role</text>
  <text x="844" y="264" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">CASL checks who owns each booking and room</text>
</svg>`;

/* SVG #2 (Slide 4): M6 -> M7 Architecture diff */
const archDiff = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs><marker id="m7d" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="465" height="196" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="240" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Removed / replaced from M6</text>
  <rect x="26" y="54" width="429" height="38" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="240" y="79" text-anchor="middle" font-size="17" fill="#333">api-key.guard.ts · API_KEYS · x-api-key</text>
  <rect x="26" y="102" width="429" height="38" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="240" y="127" text-anchor="middle" font-size="17" fill="#333">studentId trusted from POST request body</text>
  <rect x="26" y="150" width="429" height="38" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="240" y="175" text-anchor="middle" font-size="17" fill="#333">Exclusion constraint skipped REJECTED only</text>

  <line x1="482" y1="106" x2="622" y2="106" stroke="#b85a2b" stroke-width="4" marker-end="url(#m7d)"/>
  <text x="552" y="88" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">+ src/auth</text>
  <text x="552" y="132" text-anchor="middle" font-size="16" fill="#666">2 migrations</text>

  <rect x="637" y="8" width="465" height="196" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="869" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Added in Milestone 7</text>
  <rect x="655" y="54" width="429" height="38" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="869" y="79" text-anchor="middle" font-size="17" fill="#333">Bearer JWT + rotating refresh_tokens</text>
  <rect x="655" y="102" width="429" height="38" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="869" y="127" text-anchor="middle" font-size="17" fill="#333">userId &amp; studentId read from verified JWT</text>
  <rect x="655" y="150" width="429" height="38" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="869" y="175" text-anchor="middle" font-size="17" fill="#333">CANCELLED bookings release the room slot</text>
</svg>`;

/* SVG #3 (Slide 5): 4-table ERD for Milestone 7 */
const erdM7 = () => {
  const boxT = (x, y, w, h, title, rows, m) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#fff" stroke="${m}" stroke-width="2.5"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="38" rx="10" fill="${m}"/>` +
    `<rect x="${x}" y="${y + 24}" width="${w}" height="14" fill="${m}"/>` +
    `<text x="${x + w / 2}" y="${y + 26}" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" font-family="Menlo,monospace">${title}</text>` +
    rows.map(([txt, hl], i) => `<text x="${x + 12}" y="${y + 66 + i * 28}" font-size="16" font-family="Menlo,monospace" font-weight="${hl ? '700' : '400'}" fill="${hl ? m : '#333'}">${txt}</text>`).join('');
  return `<svg viewBox="0 0 1110 330" width="1110" height="330" font-family="Arial">
    <defs>
      <marker id="m7e" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
      <marker id="m7eo" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    </defs>
    ${boxT(8, 20, 250, 218, 'refresh_tokens', [
      ['PK id', false],
      ['UQ hash char(64)', true],
      ['FK user_id CASCADE', true],
      ['   family uuid', false],
      ['   expires_at', false],
      ['   revoked_at?', false],
    ], '#b85a2b')}
    ${boxT(310, 8, 260, 246, 'users', [
      ['PK id', false],
      ['UQ email varchar(120)', false],
      ['   password_hash', false],
      ['   role Role (STUDENT)', true],
      ['UQ student_code? (8)', false],
      ['   token_version int', true],
      ['   created_at', false],
    ], '#336791')}
    ${boxT(622, 20, 232, 218, 'bookings', [
      ['PK id', false],
      ['FK user_id? (owner)', true],
      ['FK room_id', false],
      ['   student_id (acct)', false],
      ['   status · version', true],
      ['   start · end', false],
    ], '#2f7d4f')}
    ${boxT(898, 48, 204, 162, 'rooms', [
      ['PK id', false],
      ['FK manager_id?', true],
      ['  code, building', false],
      ['  capacity', false],
    ], '#e08a1e')}
    <!-- users -> refresh_tokens -->
    <line x1="310" y1="126" x2="262" y2="126" stroke="#404040" stroke-width="2.5" marker-end="url(#m7e)"/>
    <text x="284" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1:N</text>
    <!-- users -> bookings -->
    <line x1="570" y1="100" x2="618" y2="100" stroke="#404040" stroke-width="2.5" marker-end="url(#m7e)"/>
    <text x="596" y="88" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">1:N</text>
    <!-- rooms -> bookings -->
    <line x1="898" y1="128" x2="858" y2="128" stroke="#404040" stroke-width="2.5" marker-end="url(#m7e)"/>
    <text x="878" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">1:N</text>
    <!-- users -> rooms (RoomManager) routed cleanly underneath -->
    <path d="M440,254 L440,302 L1000,302 L1000,214" fill="none" stroke="#e08a1e" stroke-width="2.8" stroke-dasharray="7 5" marker-end="url(#m7eo)"/>
    <rect x="605" y="286" width="280" height="30" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.8"/>
    <text x="745" y="307" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">RoomManager (1:N lecturer)</text>
  </svg>`;
};

/* SVG #5 (Slide 11): Refresh token rotation & family reuse detection */
const refreshFlow = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="m7r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m7rr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="14" width="212" height="104" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="114" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1 · Login</text>
  <text x="114" y="72" text-anchor="middle" font-size="16" fill="#333">Issues opaque T1</text>
  <text x="114" y="96" text-anchor="middle" font-size="16" fill="#555">SHA-256 · family A</text>

  <line x1="222" y1="66" x2="266" y2="66" stroke="#b85a2b" stroke-width="3" marker-end="url(#m7r)"/>

  <rect x="272" y="14" width="242" height="104" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="393" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">2 · Refresh (T1)</text>
  <text x="393" y="72" text-anchor="middle" font-size="16" fill="#333">Revokes T1 (count = 1)</text>
  <text x="393" y="96" text-anchor="middle" font-size="16" fill="#555">Issues T2 in family A</text>

  <line x1="516" y1="66" x2="560" y2="66" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#m7rr)"/>

  <rect x="566" y="14" width="252" height="104" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="692" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">3 · T1 replayed!</text>
  <text x="692" y="72" text-anchor="middle" font-size="16" fill="#333">WHERE revokedAt IS NULL</text>
  <text x="692" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">count === 0 ⇒ REUSE!</text>

  <line x1="820" y1="66" x2="864" y2="66" stroke="#c0392b" stroke-width="3" marker-end="url(#m7rr)"/>

  <rect x="870" y="14" width="232" height="104" rx="11" fill="#c0392b" stroke="#8e1f14" stroke-width="2.5"/>
  <text x="986" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">4 · Kill family A</text>
  <text x="986" y="72" text-anchor="middle" font-size="16" fill="#fde2e0">T2 is killed too</text>
  <text x="986" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">401 REFRESH_REUSED</text>

  <rect x="8" y="136" width="1094" height="66" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">Atomic conditional UPDATE prevents race conditions: two parallel refresh calls cannot both win</text>
  <text x="555" y="189" text-anchor="middle" font-size="16" fill="#555">Only the winner gets count = 1; the loser hits count = 0 and revokes the family (Auth 5.5 discusses grace windows).</text>
</svg>`;

/* SVG #6 (Slide 13): Ownership enforcement decision flow (404 vs 403 vs 409) */
const enforceFlow = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <defs>
    <marker id="m7f" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m7fr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Step 1 -->
  <rect x="8" y="10" width="218" height="80" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="117" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1 · Load booking</text>
  <text x="117" y="68" text-anchor="middle" font-size="16" fill="#555">+ room.managerId</text>
  <line x1="228" y1="50" x2="266" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#m7f)"/>
  <!-- Step 2 -->
  <rect x="272" y="10" width="236" height="80" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="390" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2 · can('read')?</text>
  <text x="390" y="68" text-anchor="middle" font-size="16" fill="#555">owner / room mgr / admin</text>
  <line x1="390" y1="92" x2="390" y2="122" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m7fr)"/>
  <rect x="274" y="128" width="232" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="390" y="156" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">NO ⇒ 404 (hides IDOR)</text>
  <line x1="510" y1="50" x2="548" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#m7f)"/>
  <!-- Step 3 -->
  <rect x="554" y="10" width="236" height="80" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="672" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3 · can(act)?</text>
  <text x="672" y="68" text-anchor="middle" font-size="16" fill="#555">cancel / approve / reject</text>
  <line x1="672" y1="92" x2="672" y2="122" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m7fr)"/>
  <rect x="564" y="128" width="216" height="44" rx="8" fill="#fff7ef" stroke="#b85a2b" stroke-width="2"/>
  <text x="672" y="156" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">NO ⇒ 403 + reason</text>
  <line x1="792" y1="50" x2="830" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#m7f)"/>
  <!-- Step 4 -->
  <rect x="836" y="10" width="266" height="80" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="969" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">4 · updateMany(version)</text>
  <text x="969" y="68" text-anchor="middle" font-size="16" fill="#555">optimistic lock (M6)</text>
  <line x1="969" y1="92" x2="969" y2="122" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m7fr)"/>
  <rect x="844" y="128" width="250" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="969" y="156" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">count = 0 ⇒ 409 Conflict</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 7 — Authentication and…', bai: '7.7' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Project milestone 7:<br>accounts, roles &amp; ownership',
    sub: 'Your NestJS API finally knows who is calling —<br>and which records belong to whom.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will build in Milestone 7',
    body: icards([
      [icKey('#336791'), 'Accounts &amp; rotating tokens', 'Register, login, Argon2id password hashes, 15-min JWTs, and SHA-256 refresh tokens with family reuse detection.'],
      [icShield('#b85a2b'), 'Closed-by-default guards', 'Global <b>Throttler → JWT → Perm</b> pipeline. Every route must declare a decorator, or NestJS returns <b>403</b>.'],
      [icUsers('#2f7d4f'), 'Roles &amp; record ownership', 'Three roles (<b>STUDENT, LECTURER, ADMIN</b>) plus pure CASL policies that hide other users’ bookings behind <b>404</b>.'],
      [icGauge('#c0392b'), 'NAT-safe login throttling', 'Named <b>login-email</b> counter (5 / 15 min) that stops brute force without locking out a 40-student lab behind one NAT IP.'],
    ], 2, { fs: 20 }) +
      box('Starting point: Milestone 6 → Milestone 7',
        `After Milestone 6, <b>lab-booking</b> persists in PostgreSQL with no double bookings, but every caller shares one ${cn('x-api-key')} and writes any ${c('studentId')} in the body. Milestone 7 replaces both with verified accounts, roles, and ownership.`, 'lam'),
  },

  /* 3. Everyday analogy */
  {
    t: 'Everyday analogy: shared spare key vs campus ID card',
    body: `${keyVsBadge()}
${two(
  box('Three questions for YOUR project', '<b>1)</b> Who are the <b>actors</b>?<br><b>2)</b> Which coarse actions does each <b>role</b> have?<br><b>3)</b> Which <b>record</b> belongs to whom?', 'lam'),
  box('Never trust the request body', `In Milestone 7, ${c('studentId')} leaves the create-booking DTO completely — the server derives the owner from the verified JWT.`, 'xanh'),
)}`,
  },

  /* 4. What changes M6 -> M7 */
  {
    t: 'What changes from Milestone 6 to Milestone 7',
    body: `${archDiff()}
${term(`$ diff -r moc6/src moc7/src --brief   (bỏ src/generated)
Only in moc7/src: auth
Only in moc6/src/common: api-key.guard.ts
Only in moc7/src/common: moc7.e2e.spec.ts
Only in moc7/src/test: auth.ts
Files moc6/src/bookings/bookings.service.ts and moc7/src/bookings/bookings.service.ts differ
Files moc6/src/bookings/dto/create-booking.dto.ts and moc7/src/bookings/dto/create-booking.dto.ts differ
… (app.module, env.schema, main, rooms.controller, seed, and earlier e2e specs updated)
$ thêm: 2 migration (tai_khoan, huy_giai_phong_khung); bỏ: API_KEYS, x-api-key`, { sm: true, hl: [2, 3, 9] })}`,
  },

  /* 5. Database schema ERD */
  {
    t: 'Schema: users, refresh tokens & record owners',
    body: `${erdM7()}
${box('Why bookings.user_id is nullable on purpose',
  `Bookings created with the API key in milestones 3–6 have no account owner (${c('user_id = NULL')}), so only an <b>ADMIN</b> may manage them. ${c('rooms.manager_id')} links each room to the lecturer who approves its bookings, and ${c('student_id')} is now filled from the account.`, 'lam')}`,
  },

  /* 6. Prisma schema & hand-written migration bug fix */
  {
    t: 'Prisma models & the Milestone 6 cancel bug',
    body: `${two(
      cot(
        '<div class="tcap" style="font-size:17px">prisma/schema.prisma (key additions)</div>',
        ts(`enum Role { STUDENT  LECTURER  ADMIN }
model User {
  id           Int     @id @default(autoincrement())
  email        String  @unique @db.VarChar(120)
  passwordHash String  @map("password_hash")
  role         Role    @default(STUDENT)
  tokenVersion Int     @default(0)
  … // studentCode?, bookings[], rooms[], refresh[]
}
model RefreshToken {
  hash      String    @unique @db.Char(64)
  family    String    @db.Uuid
  revokedAt DateTime? @map("revoked_at")
}`, { sm: true, hl: [5, 7, 11, 12] }),
      ),
      cot(
        '<div class="tcap" style="font-size:17px">Hand-written SQL: huy_giai_phong_khung</div>',
        sql(`ALTER TABLE "bookings"
  DROP CONSTRAINT "bookings_khong_trung";
ALTER TABLE "bookings"
  ADD CONSTRAINT "bookings_khong_trung"
  EXCLUDE USING gist (room_id WITH =,
    tstzrange("start","end",'[)') WITH &&)
  WHERE (status NOT IN ('REJECTED','CANCELLED'));`, { sm: true, hl: [7] }),
        term(`$ npx prisma migrate deploy && \\
  npx prisma migrate dev --name tai_khoan
All migrations have been successfully applied.
Your database is now in sync with your schema.`, { sm: true }),
      ),
    )}
${box('Bug caught while implementing cancel', `Milestone 6’s exclusion constraint ignored only ${c('REJECTED')}, so a <b>CANCELLED</b> booking kept blocking its time slot. Updating the ${c('WHERE')} predicate immediately frees cancelled slots for other students.`, 'do2')}`,
  },

  /* 7. Closed by default: 3 global guards */
  {
    t: 'Closed by default: three global guards in order',
    body: `${layers([
      { t: '1 · ThrottlerGuard', s: '100/min IP · login-email', mau: '#c0392b', ben: 'Runs FIRST — counts unauthenticated spam' },
      { t: '2 · JwtAuthGuard', s: 'Bearer → verify → DB user', mau: '#336791', ben: 'Checks live role &amp; tokenVersion from DB' },
      { t: '3 · PermGuard', s: '@Public / @AnyUser / @CanPerm', mau: '#e08a1e', ben: 'Missing decorator ⇒ 403 ROUTE_NOT_DECLARED' },
      { t: '4 · ValidationPipe', s: 'whitelist · forbidNonWhitelisted', mau: '#2f7d4f', ben: 'Rejects extra body fields (role, studentId)' },
    ], { bh: 68, gap: 26, fs: 21, mui: ['next guard', 'req.user set', 'allowed'] })}
${box('Provider order in AppModule = execution order',
  `Registering ${c('APP_GUARD')}, ${c('APP_FILTER')} (${c('ProblemFilter')}), and ${c('APP_PIPE')} inside ${c('AppModule')} ensures both production and E2E tests execute the exact same pipeline.`, 'lam')}`,
  },

  /* 8. Route declarations & permissions table */
  {
    t: 'Route declarations: @Public, @AnyUser, @CanPerm',
    body: `${bang(
      ['Decorator', 'JwtAuthGuard', 'PermGuard', 'Used on'],
      [
        [c('@Public()'), 'Skips JWT', 'Allows immediately', `${c('/auth/register')}, ${c('/login')}, ${c('/refresh')}, ${c('/logout')}`],
        [c('@AnyUser()'), 'Verifies JWT + DB', 'Allows any signed-in user', `${c('/auth/me')}, ${c('/bookings/:id')} (fine rules in service)`],
        [c('@CanPerm(p)'), 'Verifies JWT + DB', `Checks ${c('QUYEN[u.role]')}`, `${c('POST /rooms')} (${c('room:write')}), ${c('POST /bookings')}`],
        ['<b>(none)</b>', 'Verifies JWT + DB', '<span class="do">403 ROUTE_NOT_DECLARED</span>', 'Safety net: a forgotten decorator never leaks a route'],
      ],
      { crit: true, co: 18, hl: [3] },
    )}
${two(
  ts(`// decorators.ts — every route declares exactly one
export const Public = Reflector.createDecorator<boolean>({
  transform: () => true,
});
export const AnyUser = Reflector.createDecorator<boolean>({
  transform: () => true,
});
export const CanPerm = Reflector.createDecorator<Perm>();
export const CurrentUser = createParamDecorator(
  (_: unknown, c: ExecutionContext): CurrentUserT =>
    c.switchToHttp().getRequest().user);`, { sm: true }),
  ts(`// permissions.ts — one source of truth
export type Perm =
  | 'room:write'
  | 'booking:create'
  | 'user:manage';
export const QUYEN: Record<Role, Perm[]> = {
  STUDENT:  ['booking:create'],
  LECTURER: ['booking:create'],
  ADMIN: ['room:write', 'booking:create',
          'user:manage'],
};`, { sm: true }),
  'r64',
)}`,
  },

  /* 9. JwtAuthGuard & PermGuard */
  {
    t: 'JwtAuthGuard & PermGuard: fresh role on every call',
    body: `${two(
      ts(`// Guard #2: JwtAuthGuard (who is calling)
if (this.reflector.getAllAndOverride(Public,
    [ctx.getHandler(), ctx.getClass()])) return true;
const tok = /^Bearer (\\S+)$/
  .exec(req.headers.authorization ?? '')?.[1];
if (!tok) throw new UnauthorizedException(…);
const p = await this.jwt.verifyAsync(tok);
const u = await this.db.user.findUnique({
  where: { id: Number(p.sub) },
  select: { id: true, role: true,
    studentCode: true, tokenVersion: true } });
if (!u || u.tokenVersion !== p.ver)
  throw new UnauthorizedException(…); // revoked
req.user = { id: u.id, role: u.role, … };`, { sm: true, hl: [8, 12, 13] }),
      ts(`// Guard #3: PermGuard (after JwtAuthGuard)
const dich = [ctx.getHandler(), ctx.getClass()];
if (this.reflector.getAllAndOverride(Public, dich)
 || this.reflector.getAllAndOverride(AnyUser, dich))
  return true;
const perm = this.reflector
  .getAllAndOverride(CanPerm, dich);
if (!perm) throw new ForbiddenException(
  'Route chưa khai quyền',
  { errorCode: 'ROUTE_NOT_DECLARED' });
const u: CurrentUserT = req.user;
if (!QUYEN[u.role].includes(perm))
  throw new ForbiddenException(\`Cần quyền \${perm}\`);
return true;`, { sm: true, hl: [8, 9, 10] }),
    )}
${box('Why query PostgreSQL by primary key on every authenticated request?',
  `A single PK lookup takes sub-millisecond and fixes two classic JWT blind spots: <b>role demotion</b> applies immediately, and incrementing ${c('tokenVersion')} invalidates every old access token without waiting 15 minutes.`, 'xanh')}`,
  },

  /* 10. AuthService: register, login & env config */
  {
    t: 'AuthService: register, timing-safe login & secrets',
    body: `${ts(`private readonly hashGia = argon2.hash(randomBytes(16).toString('hex'));

async register(d: RegisterDto) {
  const u = await this.db.user.create({ data: { email: d.email.toLowerCase(),
    studentCode: d.studentCode, passwordHash: await argon2.hash(d.password) } });
  return { id: u.id, email: u.email, role: u.role };   // P2002 ⇒ 409 ACCOUNT_EXISTS
}

async login(d: LoginDto) {
  const u = await this.db.user.findUnique({ where: { email: d.email.toLowerCase() } });
  const dung = await argon2.verify(u?.passwordHash ?? (await this.hashGia), d.password);
  if (!u || !dung) throw new UnauthorizedException(SAI, { errorCode: 'BAD_CREDENTIALS' });
  return this.capMoi(u, randomUUID());
}`, { sm: true, hl: [1, 6, 11, 12] })}
${two(
  box('No user enumeration (text or timing)',
    `Even when an email does not exist, ${c('login()')} verifies against dummy ${c('hashGia')} and returns the exact same 401 ${c('BAD_CREDENTIALS')} message.`, 'xanh'),
  box('New Zod env validation (env.schema.ts)',
    `${c('JWT_SECRET')} (≥ 32 chars; no samples in prod) · ${c('JWT_TTL_SECONDS')} (900s) · ${c('REFRESH_DAYS')} (14) · ${c('TRUST_PROXY')} (0; 1 behind nginx).`, 'lam'),
)}`,
  },

  /* 11. Refresh token rotation & family reuse */
  {
    t: 'Refresh token rotation & family reuse detection',
    body: `${refreshFlow()}
${ts(`async refresh(token: string) {
  const r = await this.db.refreshToken.findUnique({
    where: { hash: sha256(token) }, include: { user: true } });
  if (!r || r.expiresAt < new Date()) throw new UnauthorizedException('…', { errorCode: 'BAD_REFRESH' });
  const { count } = await this.db.refreshToken.updateMany({
    where: { id: r.id, revokedAt: null }, data: { revokedAt: new Date() } });
  if (count === 0) {
    await this.db.refreshToken.updateMany({
      where: { family: r.family, revokedAt: null }, data: { revokedAt: new Date() } });
    throw new UnauthorizedException('Refresh token đã dùng…', { errorCode: 'REFRESH_REUSED' });
  }
  return this.capMoi(r.user, r.family);   // 32-byte base64url token, stored as SHA-256
}`, { sm: true, hl: [5, 6, 7, 8, 9] })}`,
  },

  /* 12. Record-level ownership with CASL */
  {
    t: 'Record-level ownership: pure CASL policy',
    body: `${bang(
      ['Actor', 'read', 'cancel', 'approve / reject', 'Rule condition'],
      [
        ['Booking owner', '<span class="xanh">✓ 200</span>', '<span class="xanh">✓ PENDING / APPROVED</span>', '<span class="do">✗ 403</span>', c('userId === u.id')],
        ['Room lecturer', '<span class="xanh">✓ 200</span>', '<span class="do">✗ 403</span>', '<span class="xanh">✓ PENDING only</span>', c('room.managerId === u.id')],
        ['Other user / lecturer', '<span class="do">✗ 404</span>', '<span class="do">✗ 404</span>', '<span class="do">✗ 404</span>', 'Not owner &amp; not room manager'],
        ['ADMIN', '<span class="xanh">✓ 200</span>', '<span class="xanh">✓ unless ended</span>', '<span class="xanh">✓ unless ended</span>', c("can('manage', 'Booking')")],
      ],
      { crit: true, co: 18, hl: [2] },
    )}
${ts(`export function bookingAbility(u: CurrentUserT): BookingAbility {
  const { can, cannot, build } = new AbilityBuilder<BookingAbility>(createMongoAbility);
  if (u.role === 'ADMIN') can('manage', 'Booking');
  can('read', 'Booking', { userId: u.id });
  can('cancel', 'Booking', { userId: u.id, status: { $in: ['PENDING', 'APPROVED'] } });
  if (u.role === 'LECTURER') {
    can('read', 'Booking', { managerId: u.id });
    can(['approve', 'reject'], 'Booking', { managerId: u.id, status: 'PENDING' });
  }
  cannot(['cancel', 'approve', 'reject'], 'Booking', { status: { $in: ['CANCELLED', 'REJECTED'] } })
    .because('Lịch đã kết thúc');
  return build();   // pure function: unit-tested with zero HTTP or DB
}`, { sm: true, hl: [4, 5, 8, 10, 11] })}`,
  },

  /* 13. Enforcing ownership: 404 vs 403 & optimistic locking */
  {
    t: 'Enforcing ownership: 404 vs 403 & version lock',
    body: `${enforceFlow()}
${ts(`private async kiem(u: CurrentUserT, id: number, act: Act) {
  const b = await this.db.booking.findUnique({
    where: { id }, include: { room: { select: { managerId: true } } } });
  if (!b) throw new NotFoundException(\`không có lịch \${id}\`, { errorCode: 'BOOKING_NOT_FOUND' });
  const a = bookingAbility(u), sub = subject('Booking',
    { userId: b.userId, roomId: b.roomId, status: b.status, managerId: b.room.managerId });
  if (!a.can('read', sub)) throw new NotFoundException(\`không có lịch \${id}\`);
  if (act !== 'read' && !a.can(act, sub))
    throw new ForbiddenException(a.relevantRuleFor(act, sub)?.reason ?? \`không được \${act}\`);
  return b;
}
// setStatus(): updateMany({ where: { id, version }, data: { status, version: { increment: 1 } } })
// count === 0 ⇒ 409 BOOKING_CHANGED (concurrent approve & cancel cannot both win)`, { sm: true, hl: [7, 9, 12] })}`,
  },

  /* 14. Real production trap: one decorator, two counters */
  {
    t: 'A real trap: one @Throttle decorator, two counters',
    body: `${vsd(
      ts(`@Post('login') @Public() @HttpCode(200)
@UseGuards(LoginByEmailGuard)
@Throttle({
  default: { limit: 5, ttl: 15 * 60_000 },
})`, { sm: true, hl: [4] }) +
      `<p style="font-size:19px;margin:8px 0 0">Global IP ${c('ThrottlerGuard')} reads the <b>same</b> ${c('default')} key ⇒ 5 logins / 15 min <b>per IP</b>. A lab of 40 students behind one campus NAT is locked out after 5 logins!</p>`,
      ts(`// THROTTLERS defines TWO named buckets:
// 1. 'default': 100 / min / IP (all routes)
// 2. 'login-email': 5 / 15 min / email
//    (active ONLY on @DemDangNhap())
@Post('login') @Public() @DemDangNhap()`, { sm: true, hl: [3, 5] }) +
      `<p style="font-size:19px;margin:8px 0 0">The campus NAT keeps <b>100/min per IP</b> while each email is capped at <b>5/15 min</b> — even a botnet rotating IPs is blocked on attempt #6.</p>`,
      '✗ First version — locked out same IP',
      '✓ Fixed — separate named throttlers',
    )}
${term(`$ npx vitest run src/common/moc7.e2e.spec.ts   # bản đầu: @Throttle({ default: { limit: 5, ttl: 15 phút } })
 FAIL  src/common/moc7.e2e.spec.ts > dò mật khẩu một tài khoản: lần thứ 6 ⇒ 429 có Retry-After
AssertionError: expected [ 401, 401, 429, 429, 429, 429 ]
              to deeply equal [ 401, 401, 401, 401, 401, 429 ]`, { sm: true, hl: [2, 3] })}`,
  },

  /* 15. Fixing login throttling & AuthController */
  {
    t: 'Named throttlers & AuthController in practice',
    body: `${two(
      ts(`// login-throttle.ts — two named counters
export const DemDangNhap =
  Reflector.createDecorator<boolean>({ transform: () => true });

export const THROTTLERS: ThrottlerOptions[] = [
  { name: 'default', ttl: 60_000, limit: 100 },
  {
    name: 'login-email', ttl: 15 * 60_000, limit: 5,
    skipIf: (ctx: ExecutionContext) =>
      !Reflect.getMetadata(DemDangNhap.KEY, ctx.getHandler()),
    getTracker: (req: Record<string, any>) =>
      \`email:\${String(req.body?.email ?? '').toLowerCase()}\`,
  },
];`, { sm: true, hl: [6, 8, 9, 10, 11, 12] }),
      ts(`@Controller('auth')
export class AuthController {
  @Post('register') @Public()
  register(@Body() d: RegisterDto) { … }
  @Post('login') @Public()
  @HttpCode(200) @DemDangNhap()
  login(@Body() d: LoginDto) { … }
  @Post('refresh') @Public() @HttpCode(200)
  refresh(@Body() d: RefreshDto) { … }
  @Post('logout')  @Public() @HttpCode(204)
  logout(@Body() d: RefreshDto) { … }
  @Get('me') @AnyUser()
  me(@CurrentUser() u: CurrentUserT) { … }
}`, { sm: true, hl: [5, 6, 12] }),
      'r64',
    )}
${box('Behind nginx? Set TRUST_PROXY=1',
  `Without ${c('TRUST_PROXY=1')}, Express sees nginx’s own IP for every caller and collapses all users into one IP bucket. When ${c('login-email')} triggers, NestJS returns ${c('429')} with header ${c('retry-after-login-email')}.`, 'lam')}`,
  },

  /* 16. E2E security tests (31/31 green) */
  {
    t: 'Proving security with E2E tests (31/31 green)',
    body: `${term(`$ npx vitest run src/common/moc7.e2e.spec.ts --reporter=verbose
 ✓ đăng ký: không trả hash, không tự đặt vai trò, email trùng ⇒ 409 161ms
 ✓ đăng nhập: sai email và sai mật khẩu trả CÙNG một câu 113ms
 ✓ refresh xoay vòng; dùng lại token cũ ⇒ thu hồi cả họ, token mới nhất cũng chết 114ms
 ✓ mặc định đóng: không token ⇒ 401; sinh viên tạo phòng ⇒ 403; admin ⇒ 201 17ms
 ✓ chủ lịch lấy từ token — body có studentId ⇒ 400 20ms
 ✓ IDOR: Bình không xem/huỷ được lịch của An (404); An huỷ được; huỷ lần hai ⇒ 403 62ms
 ✓ duyệt: giảng viên quản lý phòng ⇒ 200; giảng viên khác ⇒ 404; sinh viên chủ lịch ⇒ 403 34ms
 ✓ /bookings/mine chỉ có lịch của mình 9ms
 ✓ hạ vai trò / tăng tokenVersion ⇒ token cũ 401 ngay, không chờ hết hạn 16ms
 ✓ dò mật khẩu một tài khoản: lần thứ 6 ⇒ 429 có Retry-After 247ms
 RUN  v4.1.12 /home/sv/lab-booking · Test Files 7 passed (7) · Tests 31 passed (31) (10.39s)`, { sm: true, hl: [7, 10, 12] })}
${cards([
  ['Old tests updated, not deleted', `Replaced ${cn('x-api-key')} with Bearer JWTs via ${c('src/test/auth.ts')}; ${cn('db-reset.ts')} seeds 5 accounts.`],
  ['Body spoofing blocked (400)', `${c('forbidNonWhitelisted')} rejects ${c('role')} on register and ${c('studentId')} on booking creation.`],
  ['Instant revocation proved', `Demoting ${c('gv2')} + bumping ${c('tokenVersion')} forces ${c('401')} on the very next request.`],
], 3)}`,
  },

  /* 17. Live run & 10-point project rubric */
  {
    t: 'Running it for real & the 10-point rubric',
    body: `${term(`$ SEED_PASSWORD=… node dist/seed.js
seed: tài khoản = 3 · phòng = 3
$ GET /auth/me (An) → {"id":3,"role":"STUDENT","studentCode":"SE170001"}
$ POST /bookings (An) → {"id":1,"roomId":1,"userId":3,…,"attendees":12,"status":"PENDING"}
$ DELETE /bookings/1 (Bình) → {"status":404,"type":"…/BOOKING_NOT_FOUND","detail":"không có lịch 1"}
$ PATCH /bookings/1/approve (gv.lan, quản lý AL-201) → {"id":1,"status":"APPROVED","userId":3}
$ POST /rooms (An) → {"status":403,"detail":"Cần quyền room:write"}
$ GET /bookings/mine (không token) → {"status":401,"detail":"Thiếu Bearer token"}`, { sm: true, hl: [5, 6, 7] })}
${bang(
  ['Pts', 'Milestone 7 self-assessment criterion (10 / 100 project points)'],
  [
    ['3', 'Register/login/refresh/logout; Argon2id/bcrypt; hashed &amp; rotated refresh tokens; no hash leaked'],
    ['2', 'Closed by default: global auth + permission guards; undeclared route returns 403 (with test)'],
    ['2', '≥ 2 roles + ≥ 1 ownership rule; owner from token (never body); another user’s record ⇒ 404'],
    ['1', `Demoted/disabled account loses access on the next request (${c('tokenVersion')} or equivalent), with test`],
    ['2', `Login throttled per email + IP without locking a NAT; ${c('TRUST_PROXY')} documented; old tests green`],
  ],
  { crit: true, co: 17 },
)}`,
  },

  /* 18. Apply to your project & check yourself */
  {
    t: 'Apply to your project &amp; check yourself',
    body: two(
      cot(
        '<div style="font-weight:800;font-size:22px;color:#336791">Exercise — Milestone 7 on your own topic</div>',
        steps([
          `List your <b>actors &amp; coarse permissions</b> in one ${c('permissions.ts')} map.`,
          `Annotate <b>every route</b> with ${c('@Public')}, ${c('@AnyUser')}, or ${c('@CanPerm')} — leave none bare.`,
          'Write a pure <b>CASL policy</b> for one owned resource (<b>404</b> if unreadable, <b>403</b> if action denied).',
          `Add endpoints, TTLs, ${c('TRUST_PROXY')}, and ${c('SEED_PASSWORD')} to your <b>README</b>.`,
        ]),
      ),
      cot(
        '<div style="font-weight:800;font-size:22px;color:#b85a2b">Check yourself</div>',
        `<ol style="font-size:20px;gap:6px">
<li>Why does ${c('JwtAuthGuard')} query PostgreSQL instead of trusting the role inside the JWT?</li>
<li>Why return <b>404</b> instead of <b>403</b> when Bình tries to cancel An’s booking?</li>
<li>Why did ${c('@Throttle({ default })')} on ${c('/auth/login')} break campus NAT users?</li>
</ol>`,
        box('Answers',
          `<span style="font-size:18px;line-height:1.38"><b>1)</b> Live PK lookup enforces demotion and ${c('tokenVersion')} revocation on the very next call.<br>` +
          `<b>2)</b> 403 confirms booking #1 exists (IDOR leak); 404 reveals nothing.<br>` +
          `<b>3)</b> Global IP guard shared the ${c('default')} name, capping the entire NAT to 5 logins / 15 min.</span>`, 'xanh'),
      ),
    ),
  },

  /* 19. Summary & Milestone 7 contract */
  {
    t: 'Summary &amp; Milestone 7 README contract',
    body: icards([
      [icKey('#336791'), 'Accounts &amp; tokens in Postgres', 'Argon2id hashes, timing-safe login, SHA-256 rotating refresh tokens with family revocation, and instant kill via <b>tokenVersion</b>.'],
      [icShield('#e08a1e'), 'Closed-by-default pipeline', 'Global <b>Throttler → JWT → Perm</b> guards; undeclared route ⇒ <b>403</b>; spoofed body fields ⇒ <b>400</b>.'],
      [icLock('#2f7d4f'), 'Ownership &amp; concurrency', 'Pure CASL policy (<b>404</b> hidden, <b>403</b> explained), optimistic <b>version</b> lock (<b>409</b>), and cancelled slots freed by exclusion constraint.'],
      [icCheck('#b85a2b'), 'NAT-safe throttling &amp; tests', 'Separate <b>login-email</b> (5/15m) + <b>default</b> IP (100/m) + <b>TRUST_PROXY=1</b>; all <b>31/31</b> E2E &amp; unit tests green.'],
    ], 2, { fs: 19 }) +
      box('README checklist &amp; next step',
        `Document ${c('/auth/{register,login,refresh,logout,me}')}, TTLs (15 min access / 14 days refresh), roles, ${c('@Public/@AnyUser/@CanPerm')}, ${c('TRUST_PROXY=1')}, and ${c('SEED_PASSWORD=… node dist/seed.js')}. Next: apply Milestone 7 to your project and move to <b>Chapter 8</b>.`, 'lam'),
  },
]);
