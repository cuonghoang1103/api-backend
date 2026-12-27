/**
 * sb-09-5 — Spring Boot · Chapter 9 · Lesson 9.5 "Refresh tokens and logout" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (c9.d.App: Refresh, AuthApi · PostgreSQL 16.15 · Spring Boot 4.1.2 · Spring Security 7.1.2).
 */
import { lamDeck, sql, java, term, tbl, bang, two, cot, box, steps, cards, icards, iconSvg, hub, flow, vsd } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-09-5',
  code: 'SB 9.5',
  title: 'Refresh tokens and logout',
  sub: 'Short JWTs · refresh rotation · reuse detection · HttpOnly cookies · logout limits',
};

/* SVG 1 — Everyday analogy: gym day pass + membership card. */
const gymSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="gArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="gRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="10" width="290" height="214" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="115" y="26" width="80" height="44" rx="8" fill="#2f7d4f" fill-opacity=".16" stroke="#2f7d4f" stroke-width="2.5"/>
  <circle cx="133" cy="48" r="7" fill="#2f7d4f"/><line x1="148" y1="41" x2="182" y2="41" stroke="#2f7d4f" stroke-width="3" stroke-linecap="round"/><line x1="148" y1="55" x2="174" y2="55" stroke="#2f7d4f" stroke-width="3" stroke-linecap="round"/>
  <text x="155" y="104" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Day pass</text>
  <text x="155" y="132" text-anchor="middle" font-size="18" font-weight="700" fill="#2f7d4f">= Access token</text>
  <text x="155" y="168" text-anchor="middle" font-size="17" fill="#555">Good for one day only</text>
  <text x="155" y="196" text-anchor="middle" font-size="17" fill="#555">Losing it costs one day</text>

  <line x1="364" y1="116" x2="306" y2="116" stroke="#336791" stroke-width="3.5" marker-end="url(#gArr)"/>
  <text x="335" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">issues</text>

  <rect x="368" y="10" width="364" height="214" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="466" y="26" width="66" height="44" rx="6" fill="#336791" fill-opacity=".14" stroke="#336791" stroke-width="2.5"/>
  <line x1="499" y1="22" x2="499" y2="74" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 4"/>
  <path d="M542,48 L560,48" stroke="#e08a1e" stroke-width="3"/><path d="M556,42 L568,48 L556,54 z" fill="#e08a1e"/>
  <rect x="574" y="26" width="66" height="44" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <line x1="586" y1="42" x2="628" y2="42" stroke="#e08a1e" stroke-width="3" stroke-linecap="round"/><line x1="586" y1="54" x2="616" y2="54" stroke="#e08a1e" stroke-width="3" stroke-linecap="round"/>
  <text x="550" y="104" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Membership card</text>
  <text x="550" y="132" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">= Refresh token (on desk list)</text>
  <text x="550" y="168" text-anchor="middle" font-size="17" fill="#555">Each renewal: punch a NEW card</text>
  <text x="550" y="196" text-anchor="middle" font-size="17" fill="#555">and cut the OLD one in half</text>

  <line x1="736" y1="116" x2="798" y2="116" stroke="#c0392b" stroke-width="3.5" marker-end="url(#gRed)"/>
  <text x="767" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">replay</text>

  <rect x="804" y="10" width="296" height="214" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <polygon points="952,24 980,70 924,70" fill="#c0392b" fill-opacity=".14" stroke="#c0392b" stroke-width="2.5" stroke-linejoin="round"/>
  <line x1="952" y1="40" x2="952" y2="54" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/><circle cx="952" cy="62" r="2.2" fill="#c0392b"/>
  <text x="952" y="104" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Cut card reused!</text>
  <text x="952" y="132" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">= Reuse detected</text>
  <text x="952" y="168" text-anchor="middle" font-size="17" fill="#555">One holder is a thief — desk</text>
  <text x="952" y="196" text-anchor="middle" font-size="17" fill="#555">blocks ALL cards, asks for ID</text>

  <rect x="10" y="242" width="1090" height="46" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="272" text-anchor="middle" font-size="18" font-weight="700" fill="#9a4a12">15-min JWT = safe but annoying · 7-day JWT = convenient but dangerous ⇒ Two tokens give you both.</text>
</svg>`;

/* SVG 2 — Two-token architecture: stateless API lane vs stateful refresh lane. */
const twoTokSvg = () => `<svg viewBox="0 0 1110 204" width="1110" height="204" font-family="Arial">
  <defs>
    <marker id="tGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="tOrg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="tBlu" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="12" width="170" height="180" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="95" y="94" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Client</text>
  <text x="95" y="122" text-anchor="middle" font-size="16" fill="#555">browser · mobile</text>

  <line x1="184" y1="52" x2="492" y2="52" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#tGrn)"/>
  <text x="338" y="38" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Authorization: Bearer &lt;JWT&gt;</text>
  <text x="338" y="74" text-anchor="middle" font-size="16" fill="#555">every API call (stateless)</text>

  <rect x="498" y="12" width="272" height="80" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="634" y="45" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Resource Server</text>
  <text x="634" y="72" text-anchor="middle" font-size="16" fill="#555">checks signature + exp only</text>
  <text x="790" y="48" font-size="17" font-weight="700" fill="#1f6b40">No DB lookup</text>
  <text x="790" y="74" font-size="16" fill="#555">short life: 15 min (900 s)</text>

  <line x1="184" y1="152" x2="492" y2="152" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#tOrg)"/>
  <text x="338" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">POST /auth/refresh (Cookie: rt)</text>
  <text x="338" y="174" text-anchor="middle" font-size="16" fill="#555">only when access token expires</text>

  <rect x="498" y="112" width="272" height="80" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="634" y="145" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Auth Server</text>
  <text x="634" y="172" text-anchor="middle" font-size="16" fill="#555">hashes SHA-256 · rotates</text>

  <line x1="774" y1="152" x2="844" y2="152" stroke="#336791" stroke-width="3" marker-end="url(#tBlu)"/>
  <text x="809" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">SQL</text>

  <rect x="850" y="112" width="250" height="80" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="975" y="145" text-anchor="middle" font-size="19" font-weight="800" fill="#245077" font-family="Menlo,monospace">refresh_tokens</text>
  <text x="975" y="172" text-anchor="middle" font-size="16" fill="#555">7 days · revocable</text>
</svg>`;

/* SVG 3 — Rotation and reuse detection lifecycle. */
const rotSvg = () => `<svg viewBox="0 0 1110 326" width="1110" height="326" font-family="Arial">
  <defs>
    <marker id="rBlu" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="rRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <text x="12" y="20" font-size="16" font-weight="800" fill="#245077">NORMAL ROTATION</text>
  <rect x="10" y="30" width="300" height="110" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="160" y="60" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Login</text>
  <text x="160" y="88" text-anchor="middle" font-size="17" fill="#333">Issue RT1 (family F)</text>
  <text x="160" y="116" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">used=f · revoked=f</text>

  <line x1="314" y1="85" x2="394" y2="85" stroke="#336791" stroke-width="3" marker-end="url(#rBlu)"/>
  <text x="354" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">refresh</text>

  <rect x="400" y="30" width="340" height="110" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="570" y="60" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">2. Owner refreshes</text>
  <text x="570" y="88" text-anchor="middle" font-size="17" fill="#333">Mark RT1 used=t</text>
  <text x="570" y="116" text-anchor="middle" font-size="17" fill="#1f6b40" font-weight="700">Issue RT2 (same family F)</text>

  <line x1="744" y1="85" x2="814" y2="85" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 5" marker-end="url(#rRed)"/>
  <text x="779" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">stolen</text>

  <rect x="820" y="30" width="280" height="110" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="960" y="60" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Two copies exist</text>
  <text x="960" y="88" text-anchor="middle" font-size="17" fill="#333">Thief copied RT1 earlier</text>
  <text x="960" y="116" text-anchor="middle" font-size="17" fill="#555">Owner now holds RT2</text>

  <line x1="10" y1="162" x2="1100" y2="162" stroke="#e3c9ae" stroke-width="2" stroke-dasharray="8 6"/>
  <text x="12" y="188" font-size="16" font-weight="800" fill="#a52a1d">WHEN THE THIEF REPLAYS RT1</text>

  <rect x="10" y="198" width="300" height="118" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="160" y="228" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">3. Thief sends RT1</text>
  <text x="160" y="256" text-anchor="middle" font-size="17" fill="#333">DB sees used_at != null</text>
  <text x="160" y="286" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">401 DUNG_LAI</text>

  <line x1="314" y1="257" x2="394" y2="257" stroke="#c0392b" stroke-width="3" marker-end="url(#rRed)"/>
  <text x="354" y="244" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">alarm!</text>

  <rect x="400" y="198" width="340" height="118" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="570" y="228" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">4. Revoke whole family</text>
  <text x="570" y="256" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">revoked_at=now() WHERE family=F</text>
  <text x="570" y="286" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">RT1 &amp; RT2 both revoked=t</text>

  <line x1="744" y1="257" x2="814" y2="257" stroke="#c0392b" stroke-width="3" marker-end="url(#rRed)"/>
  <text x="779" y="244" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">next</text>

  <rect x="820" y="198" width="280" height="118" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="960" y="228" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">5. Owner sends RT2</text>
  <text x="960" y="256" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">401 DA_THU_HOI</text>
  <text x="960" y="286" text-anchor="middle" font-size="16" fill="#555">Must re-login w/ password</text>
</svg>`;

/* SVG 4 — Logout timeline: JWT stays alive until exp + 60 s skew. */
const logoutSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <line x1="40" y1="104" x2="1070" y2="104" stroke="#bfbfbf" stroke-width="5" stroke-linecap="round"/>
  <rect x="390" y="84" width="560" height="40" rx="6" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="670" y="110" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Copied AT3 still returns HTTP 200 on /me!</text>

  <circle cx="110" cy="104" r="13" fill="#fff" stroke="#336791" stroke-width="5"/>
  <text x="110" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#336791">t = 0</text>
  <text x="110" y="68" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Login</text>
  <text x="110" y="148" text-anchor="middle" font-size="16" fill="#555">AT3 (15m) + RT3</text>

  <circle cx="390" cy="104" r="13" fill="#fff" stroke="#e08a1e" stroke-width="5"/>
  <text x="390" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Logout</text>
  <text x="390" y="68" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">POST /auth/logout</text>
  <text x="390" y="148" text-anchor="middle" font-size="16" fill="#555">RT3 revoked · Max-Age=0</text>
  <text x="390" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">/auth/refresh → 401</text>

  <circle cx="950" cy="104" r="13" fill="#fff" stroke="#2f7d4f" stroke-width="5"/>
  <text x="950" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">exp + 60 s skew</text>
  <text x="950" y="68" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">JWT dies</text>
  <text x="950" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">AT3 finally → 401</text>

  <text x="555" y="200" text-anchor="middle" font-size="17" fill="#555">Self-contained JWT: the resource server never saw /logout, so it trusts signature + exp.</text>
</svg>`;

/* SVG 5 — 3 ways to narrow the post-logout window, ordered by cost. */
const costSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs><marker id="cArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="54" width="336" height="156" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="24" y="82" font-size="16" font-weight="800" fill="#1f6b40">1 · LOWEST COST (DEFAULT)</text>
  <text x="24" y="114" font-size="19" font-weight="800" fill="#262626">Short access tokens</text>
  <text x="24" y="146" font-size="17" fill="#555">Keep JWT lifetime to 5–15 min.</text>
  <text x="24" y="174" font-size="17" fill="#555">Zero DB hits — stays stateless.</text>

  <line x1="348" y1="132" x2="380" y2="132" stroke="#b85a2b" stroke-width="3" marker-end="url(#cArr)"/>

  <rect x="386" y="30" width="338" height="180" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="402" y="58" font-size="16" font-weight="800" fill="#b85a2b">2 · MEDIUM COST</text>
  <text x="402" y="90" font-size="19" font-weight="800" fill="#262626">Per-user "valid after T"</text>
  <text x="402" y="122" font-size="17" fill="#555">Store one timestamp T per user.</text>
  <text x="402" y="150" font-size="17" fill="#555">Custom validator rejects tokens</text>
  <text x="402" y="178" font-size="17" fill="#555">issued before T.</text>

  <line x1="728" y1="132" x2="760" y2="132" stroke="#b85a2b" stroke-width="3" marker-end="url(#cArr)"/>

  <rect x="766" y="6" width="336" height="204" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="782" y="34" font-size="16" font-weight="800" fill="#a52a1d">3 · HIGHEST COST</text>
  <text x="782" y="66" font-size="19" font-weight="800" fill="#262626">jti denylist until exp</text>
  <text x="782" y="98" font-size="17" fill="#555">Store revoked token IDs (jti)</text>
  <text x="782" y="126" font-size="17" fill="#555">until they expire; checked on</text>
  <text x="782" y="154" font-size="17" font-weight="700" fill="#a52a1d">every API request</text>
  <text x="782" y="182" font-size="17" fill="#555">(server state is back).</text>
</svg>`;

/* Clean line icons for icards. */
const icKey = iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M19 4l2 2"/>', '#336791');
const icRot = iconSvg('<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>', '#2f7d4f');
const icTrap = iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 9v5M12 17h.01"/>', '#c0392b');
const icShield = iconSvg('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>', '#e08a1e');
const icHash = iconSvg('<path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18"/>', '#336791');
const icLink = iconSvg('<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5"/>', '#2f7d4f');
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#b85a2b');
const icLog = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 9 — Spring Security + JWT', bai: '9.5' }, [
  /* 1 — Cover */
  { cover: true, t: 'Refresh tokens<br>and logout', sub: 'Short-lived JWTs, revocable refresh families,<br>rotation, reuse detection &amp; HttpOnly cookies.' },

  /* 2 — Learning goals */
  { t: 'What you will get from this lesson', giua: true, body: `
${icards([
  [icKey, 'Two-token pattern', 'Pair a <b>15-min stateless JWT</b> with a <b>7-day revocable refresh token</b> stored as SHA-256 in PostgreSQL.'],
  [icRot, 'Rotation &amp; reuse detection', 'Issue a new refresh token on every use; replay of an old token revokes the <b>whole family</b>.'],
  [icTrap, 'The @Transactional trap', 'See why throwing an exception inside a revoking transaction <b>silently rolls back</b> the revocation.'],
  [icShield, 'Cookie storage &amp; logout truth', 'Lock refresh tokens in <code class="i">HttpOnly</code> cookies, and measure why old JWTs still return <b>200</b> after logout.'],
], 2, { fs: 20 })}
${box('Real measurements in this lesson', 'Every SQL query, curl response and log line ran on <b>PostgreSQL 16.15</b>, <b>Spring Boot 4.1.2</b> and <b>Spring Security 7.1.2</b> (<code class="i">lab/c9/sec</code>). Token values are shortened with "…".', 'lam')}` },

  /* 3 — Everyday example first */
  { t: 'Everyday example first: the gym day pass', body: `
${gymSvg()}
${two(
  box('Losing the day pass', 'Costs only <b>one day</b> — just like a short-lived access token expiring after 15 minutes.', 'xanh'),
  box('Cancelling the membership card', 'The desk keeps the list, so your card can be <b>revoked anytime</b> — unlike a pass already in someone’s pocket.', 'lam')
)}` },

  /* 4 — Two-token architecture */
  { t: 'The two-token architecture', body: `
${twoTokSvg()}
${bang(['Criterion', 'Access token (JWT)', 'Refresh token'], [
  ['Lifetime', 'Short: <b>15 min</b> (<code class="i">expires_in: 900</code>)', 'Long: <b>7 days</b> (<code class="i">Max-Age=604800</code>)'],
  ['Format', 'Signed, self-contained JWT', '256-bit random string (hash in DB)'],
  ['Checked where', 'Statelessly on <b>every</b> API call', 'PostgreSQL only at <code class="i">/auth/refresh</code>'],
  ['Revocable?', '<span class="do">No</span> — lives until <code class="i">exp</code>', '<span class="xanh">Yes</span> — one <code class="i">UPDATE</code> in DB'],
], { co: 19, crit: true })}` },

  /* 5 — Database table */
  { t: 'The refresh_tokens table in PostgreSQL', body: `
${sql(`create table refresh_tokens (
  id         bigint generated always as identity primary key,
  user_id    bigint      not null references users,
  token_hash char(64)    not null unique,
  family     uuid        not null,
  expires_at timestamptz not null,
  used_at    timestamptz,
  revoked_at timestamptz
);`, { hl: [4, 5, 7, 8] })}
${icards([
  [icHash, 'token_hash (SHA-256)', 'Never store plaintext: a leaked DB or backup gives zero usable tokens. 256-bit random tokens need only fast <b>SHA-256</b>.'],
  [icLink, 'family (UUID)', 'Every token rotated from the same login shares one <code class="i">family</code> — one <code class="i">UPDATE</code> revokes the entire chain.'],
  [icClock, 'used_at &amp; revoked_at', 'Mark timestamps instead of <code class="i">DELETE</code> so you keep forensic evidence for an incident review.'],
], 3, { fs: 18 })}` },

  /* 6 — Rotation & reuse detection diagram */
  { t: 'Rotation and reuse detection', body: `
${rotSvg()}
${box('Why kick out the real user too?', 'The server cannot tell which of the two holders is the thief. Revoking the whole family forces a fresh login with the <b>password</b> — which only the real user has.', 'xanh')}` },

  /* 7 — Java rotation service */
  { t: 'Rotation service in Java (@Transactional)', body: `
${java(`@Transactional KetQua xoay(String t) {
  Optional<Dong> d = db.sql("""
    select r.id, u.username, u.role, r.family, r.expires_at as het, r.used_at as da_dung, …
    from refresh_tokens r join users u on u.id = r.user_id where r.token_hash=? for update of r""")
    .param(sha256(t)).query(Dong.class).optional();  // … r = d.get(); check revoked / expired
  if (xoay && r.daDung() != null) {
    db.sql("update refresh_tokens set revoked_at = now() where family = ? and revoked_at is null")
      .param(r.family()).update();
    return new KetQua("DUNG_LAI", r.username(), null, null);
  }
  db.sql("update refresh_tokens set used_at = now() where id = ?").param(r.id()).update();
  return new KetQua("OK", r.username(), r.role(), cap(r.username(), r.family()));
}`, { sm: true, hl: [4, 9] })}
${two(
  box('Row lock: for update of r', 'Locks the row in PostgreSQL so two parallel refreshes with the same token cannot both succeed.', 'lam'),
  box('Return a status — never throw', 'Controller decides on <b>401</b>. Throwing inside <code class="i">@Transactional</code> rolls back the revoking <code class="i">UPDATE</code>!', 'do2')
)}` },

  /* 8 — Controller & cookie */
  { t: 'Controller endpoints &amp; ResponseCookie', body: `
${java(`@PostMapping("/refresh")
ResponseEntity<?> lamMoi(@CookieValue(name = "rt", required = false) String rt) {
  if (rt == null) return loi401("thiếu refresh token");
  Refresh.KetQua k = refresh.xoay(rt);
  if (!k.trangThai().equals("OK")) return loi401("refresh token không dùng được: " + k.trangThai());
  return traToken(k.username(), List.of(k.role()), k.tokenMoi());
}
@PostMapping("/logout")
ResponseEntity<?> dangXuat(@CookieValue(name = "rt", required = false) String rt) {
  int n = rt == null ? 0 : refresh.thuHoi(rt);
  return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, cookie("", Duration.ZERO)).build();
}`, { sm: true, hl: [5, 11] })}
${java(`private static String cookie(String v, Duration age) {
  return ResponseCookie.from("rt", v).httpOnly(true).secure(true)
    .sameSite("Strict").path("/auth").maxAge(age).build().toString();
}`, { sm: true, hl: [2, 3] })}
${cards([
  ['HttpOnly', 'JS cannot read it — beats XSS theft.'],
  ['Secure', 'Sent over HTTPS only.'],
  ['SameSite=Strict', 'Not sent on cross-site requests.'],
  ['Path=/auth', 'Omitted on ordinary API calls.'],
], 4)}` },

  /* 9 — Experiment 1 (1/2): Rotate */
  { t: 'Experiment 1 (1/2): rotate on /auth/refresh', body: `
${term(`# log in ⇒ refresh token RT1 = 5hk14PwjnT8p…
$ curl -i -X POST localhost:8080/auth/refresh -H "Cookie: rt=$RT1"
HTTP/1.1 200
Set-Cookie: rt=QEOQ1y15TXy9…; Path=/auth; Max-Age=604800; Expires=Fri, 27 Nov 2026 …;
            Secure; HttpOnly; SameSite=Strict
{"token_type":"Bearer","expires_in":900,"access_token":"eyJhbGciOiJIUzI1NiJ9…"}`, { sm: true, hl: [4, 6] })}
${tbl(['id', 'token_hash', 'family', 'da_dung (used)', 'thu_hoi (revoked)'], [
  ['1', '35bd17092a4a…', '7b8280a0-c057-4570-b7bf-2ea57a666d19', 't', 'f'],
  ['2', '64524a1b1605…', '7b8280a0-c057-4570-b7bf-2ea57a666d19', 'f', 'f'],
], { cap: 'psql — refresh_tokens after one rotation (RT1 ≠ RT2)', hl: [0] })}
${box('What was measured', 'Row 1 (<b>RT1</b>) is now <code class="i">da_dung = t</code>; row 2 (<b>RT2</b>) shares the same <code class="i">family</code> UUID. New access JWT lasts <b>900&nbsp;s</b> (15 min); cookie <code class="i">Max-Age</code> is <b>604800&nbsp;s</b> (7 days).', 'xanh')}` },

  /* 10 — Experiment 1 (2/2): Replay & revoke */
  { t: 'Experiment 1 (2/2): replay revokes the whole family', body: `
${term(`# attacker replays stolen RT1 (already rotated):
$ curl -X POST localhost:8080/auth/refresh -H "Cookie: rt=$RT1"
{"detail":"refresh token không dùng được: DUNG_LAI","status":401,"title":"Unauthorized"}  ⇒ HTTP 401
# real owner tries brand-new RT2:
$ curl -X POST localhost:8080/auth/refresh -H "Cookie: rt=$RT2"
{"detail":"refresh token không dùng được: DA_THU_HOI","status":401,"title":"Unauthorized"}  ⇒ HTTP 401
[refresh] token đã xoay bị DÙNG LẠI (user lan) ⇒ thu hồi cả họ 7b8280a0-…: 2 token`, { sm: true, hl: [3, 6, 7] })}
${two(
  cot(
    tbl(['id', 'family', 'da_dung', 'thu_hoi'], [
      ['1', '7b8280a0-…', 't', 't'],
      ['2', '7b8280a0-…', 'f', 't'],
    ], { cap: 'refresh_tokens after replay', hl: [0, 1] }),
    `<p style="margin:0;font-size:19px">Both rows have <code class="i">thu_hoi = t</code> — thief <b>and</b> real owner get <b>401</b>.</p>`
  ),
  cot(
    box('Without rotation (c9.xoay=false)', 'Many tutorials reuse one token for 7 days — owner (chủ thật) and thief (kẻ gian) both get 200:', 'do2'),
    term(`chủ thật refresh bằng RT1 ⇒ HTTP 200
kẻ gian  refresh bằng RT1 ⇒ HTTP 200
chủ thật refresh bằng RT1 ⇒ HTTP 200
kẻ gian  refresh bằng RT1 ⇒ HTTP 200`, { sm: true, title: 'c9.xoay=false — silent theft' })
  ), 'r46')}` },

  /* 11 — Trap: Experiment 2 throwing inside @Transactional */
  { t: 'Trap — Experiment 2: throwing inside @Transactional', body: `
${term(`# c9.nem=true: throw ResponseStatusException(401) inside @Transactional
$ curl -X POST localhost:8080/auth/refresh -H "Cookie: rt=$RT1"   # HTTP 401
[refresh] token đã xoay bị DÙNG LẠI (user lan) ⇒ thu hồi cả họ 0dda49c7-…: 2 token
 id | da_dung | thu_hoi
----+---------+---------
  1 | t       | f
  2 | f       | f
$ curl -X POST localhost:8080/auth/refresh -H "Cookie: rt=$RT2"   ⇒ HTTP 200`, { sm: true, hl: [6, 7, 8] })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Throw inside <code class="i">@Transactional</code></b></p>
<p style="font-size:19px;margin:6px 0 0">Client sees 401 and log still prints "2 token" — yet Spring <b>rolls back</b> the <code class="i">UPDATE</code>. <code class="i">thu_hoi</code> stays <b>f</b> and RT2 returns <b>200</b>!</p>
<p style="font-size:19px;margin:6px 0 0"><b>A log line is not a commit.</b> (Lesson 6.5 trap.)</p>`,
  `<p style="font-size:20px;margin:0"><b>Return a status object</b></p>
<p style="font-size:19px;margin:6px 0 0"><code class="i">xoay()</code> returns <code class="i">new KetQua("DUNG_LAI", …)</code> cleanly so the transaction <b>commits</b> <code class="i">revoked_at = now()</code>.</p>
<p style="font-size:19px;margin:6px 0 0">Then the controller turns that status into <b>HTTP 401</b>.</p>`,
  '✗ Wrong — exception rolls back revocation', '✓ Right — commit revocation, then return 401'
)}` },

  /* 12 — Where should clients store tokens? */
  { t: 'Where should clients store tokens?', body: `
${bang(['Where / Client', 'Store token in', 'Why'], [
  ['Access token (Web)', '<b>In memory</b> (JS variable)', 'Lost on page reload — that is fine, <code class="i">/auth/refresh</code> fetches a new one.'],
  ['Refresh token (Web)', '<code class="i">HttpOnly; Secure; SameSite=Strict; Path=/auth</code> cookie', 'JS cannot read it (beats XSS); HTTPS only; never sent cross-site or on normal API calls.'],
  ['localStorage (Web)', '<span class="do">Avoid for refresh tokens</span>', 'Readable by <b>any</b> script on the page. One XSS bug (Ch 10) steals every token.'],
  ['Mobile app', '<b>Keychain</b> (iOS) / <b>Keystore</b> (Android)', 'No cookies needed; platform secure storage, refresh token sent in request body.'],
], { co: 19, crit: true })}
${box('What about CSRF with a cookie?', 'Contained here: the cookie only goes to <code class="i">/auth/refresh</code> and <code class="i">/auth/logout</code>, <code class="i">SameSite=Strict</code> blocks cross-site sends, and only the calling page can read the returned access token. (General case: Lesson 10.4.)', 'lam')}` },

  /* 13 — Experiment 1 cont.: Logout & the JWT survival window */
  { t: 'The uncomfortable truth about logout', body: `
${term(`# log in again ⇒ RT3 + access token AT3; then log out
$ curl -i -X POST localhost:8080/auth/logout -H "Cookie: rt=$RT3"
HTTP/1.1 204
Set-Cookie: rt=; Path=/auth; Max-Age=0; Expires=Thu, 01 Jan 1970 …; Secure; HttpOnly; SameSite=Strict
[logout] thu hồi 1 refresh token
$ curl -X POST localhost:8080/auth/refresh -H "Cookie: rt=$RT3"   ⇒ HTTP 401 (DA_THU_HOI)
$ curl -H "Authorization: Bearer $AT3" localhost:8080/me         # old access token AFTER logout
HTTP 200`, { sm: true, hl: [7, 8] })}
${logoutSvg()}` },

  /* 14 — What logout can and cannot do */
  { t: 'What logout can and cannot do', body: `
${two(
  box('What logout CAN do', `<ul style="font-size:19px;margin:4px 0 0">
<li>Revoke the refresh family (no new access tokens)</li>
<li>Clear the cookie (<code class="i">Max-Age=0</code>); frontend drops in-memory JWT</li>
<li><b>Log out all devices</b> (password change, stolen phone): <code class="i">update … where user_id = ?</code></li>
</ul>`, 'xanh'),
  box('What logout CANNOT do', `<ul style="font-size:19px;margin:4px 0 0">
<li>Invalidate an access JWT already copied elsewhere</li>
<li>The resource server is stateless — it only sees signature + <code class="i">exp</code></li>
<li>Pick one of the three trade-offs below based on cost</li>
</ul>`, 'do2')
)}
${costSvg()}` },

  /* 15 — Hacker corner: GitHub April 2022 */
  { t: 'Hacker corner — stolen OAuth tokens (April 2022)', body: `
${flow([
  { t: '15 Apr 2022', s: 'Heroku &amp; Travis CI hit', mau: '#c0392b' },
  { t: 'Valid tokens', s: 'long-lived, not bound', mau: '#e08a1e' },
  { t: 'GitHub API', s: 'saw normal auth calls', mau: '#336791' },
  { t: 'Repos leaked', s: 'dozens of orgs (npm)', mau: '#b85a2b' },
], { h: 156, fs: 21 })}
<p style="font-size:21px;margin:0">GitHub reported stolen <b>OAuth user tokens</b> from Heroku and Travis CI used to list and download private repos; all three had to revoke tokens in bulk. What applies to our design:</p>
${icards([
  [icHash, 'Treat like passwords', 'Long-lived tokens are passwords: store only hashes, set an expiry, and make bulk revocation <b>one SQL query</b>.'],
  [icRot, 'Rotate + detect reuse', 'Rotation plus reuse detection turns a quietly copied token into an immediate alarm (Exp.&nbsp;1).'],
  [icLog, 'Log every refresh', 'Record <b>user, family, and IP</b> on every refresh so an incident review answers "which tokens, from where".'],
], 3, { fs: 19 })}` },

  /* 16 — Production realities & Spring vs Node.js */
  { t: 'Production realities &amp; Spring vs Node.js', body: two(
    cot(
      `<p style="margin:0;font-size:21px;font-weight:800;color:#b85a2b">In real life &amp; at work</p>`,
      steps([
        '<b>Two tabs refreshing together</b> send the same token — allow a short grace period (a few seconds) or let one tab coordinate.',
        '<b>Clean up expired rows</b> with a scheduled job (Ch 14), or <code class="i">refresh_tokens</code> grows on every login.',
        '<b>"Active sessions" UI</b> ("Chrome on Windows, 2h ago") is just your token families table.',
      ])
    ),
    cot(
      bang(['Piece', 'Spring Boot', 'Node.js'], [
        ['Access JWT', 'Spring Security JWT', '<code class="i">jsonwebtoken</code>'],
        ['Refresh token', '256-bit random', '<code class="i">crypto.randomBytes(32)</code>'],
        ['Cookie', '<code class="i">ResponseCookie</code>', '<code class="i">res.cookie("rt", t, …)</code>'],
        ['DB table', 'PostgreSQL JDBC', 'Prisma <code class="i">refresh_tokens</code>'],
      ], { cap: 'Same design across ecosystems', co: 17, crit: true }),
      box('Identity providers', 'Neither Spring nor Node gives rotation for free; <b>Keycloak, Auth0 &amp; Cognito</b> build it in. Interviews test the <b>design</b>, not the library.', 'lam')
    ), 'r46') },

  /* 17 — Hands-on practice */
  { t: 'Hands-on practice (20 minutes)', body: `
${steps([
  'Log in, refresh <b>twice</b>, and draw the family table (<code class="i">id</code>, <code class="i">used_at</code>, <code class="i">revoked_at</code>).',
  'Replay the <b>first</b> token (RT1) and predict what the <b>latest</b> token (RT3) returns.',
  'Throw an exception instead of returning <code class="i">DUNG_LAI</code>, replay again, check <code class="i">revoked_at</code>.',
])}
${two(
  tbl(['id', 'token', 'used_at', 'revoked_at'], [
    ['1', 'RT1', 'set', null],
    ['2', 'RT2', 'set', null],
    ['3', 'RT3', null, null],
  ], { cap: 'After 2 refreshes (same family)' }),
  tbl(['id', 'token', 'used_at', 'revoked_at'], [
    ['1', 'RT1', 'set', 'set'],
    ['2', 'RT2', 'set', 'set'],
    ['3', 'RT3', null, 'set'],
  ], { cap: 'After replaying RT1 (all 3 revoked)', hl: [0, 1, 2] })
)}
${box('Reasoning', 'Replaying RT1 revokes the whole family, so RT3 gets <b>401</b> (Exp 1). Throwing inside <code class="i">@Transactional</code> rolls back the <code class="i">UPDATE</code>, leaving <code class="i">thu_hoi = f</code> and returning <b>200</b> (Exp 2).', 'xanh')}` },

  /* 18 — Check yourself (interview prep) */
  { t: 'Check yourself — interview questions', to: true, giua: true, body: `
<ol>
<li><b>Why two tokens</b> instead of one long-lived JWT?</li>
<li><b>What is refresh token rotation</b>, and what happens when an old token is replayed?</li>
<li><b>Does logout invalidate the JWT?</b> And where should a browser store each token?</li>
</ol>
${box('Answers', '1) Access JWT is checked statelessly on every call so it must be short-lived; refresh token hits the DB only at <code class="i">/auth/refresh</code> so it can be long-lived and revocable.<br>2) Every refresh issues a new refresh token and invalidates the old one; a replay signals theft and revokes the <b>whole family</b>.<br>3) <b>No</b> — measured HTTP 200 until <code class="i">exp</code> (+ 60 s skew). Store refresh token in an <code class="i">HttpOnly; Secure; SameSite=Strict; Path=/auth</code> cookie, access token <b>in memory</b>.', 'xanh')}` },

  /* 19 — Key terms hub */
  { t: 'Key terms at a glance', giua: true, body: hub(['Refresh', 'Tokens'], [
    { t: 'Refresh token', s: 'long-lived random DB credential', mau: '#336791' },
    { t: 'Rotation', s: 'new token per use; old invalid', mau: '#2f7d4f' },
    { t: 'Token family', s: 'chain from 1 login; bulk revoke', mau: '#e08a1e' },
    { t: 'Reuse detection', s: '2nd use of old token = theft', mau: '#c0392b' },
    { t: 'HttpOnly / SameSite', s: 'hidden from JS · no cross-site', mau: '#336791' },
    { t: 'Revocation', s: 'kill token before it expires', mau: '#b85a2b' },
  ], { w: 1110, h: 480, bw: 315, bh: 88, fs: 20 }) },

  /* 20 — Summary */
  { t: 'Summary', to: true, giua: true, body: `
<ul>
<li>Short JWT for calls, long random refresh token — store only <b>SHA-256</b></li>
<li><b>Rotate</b> on every refresh; replay revokes the <b>whole family</b> (both 401)</li>
<li><b>Never throw</b> in a revoking transaction — return a status to commit</li>
<li><code class="i">HttpOnly; Secure; SameSite=Strict; Path=/auth</code> cookie; JWT in <b>memory</b></li>
<li>Logout kills the refresh token; access JWT lives until <code class="i">exp</code> (+ skew)</li>
</ul>
${box('Go deeper &amp; Next', 'Read <b>OAuth 2.0 Security BCP</b>, <b>OWASP JWT for Java</b> &amp; the <b>GitHub 2022</b> alert. Next in security: <b>Chapter 10</b> (XSS &amp; CSRF, Lesson 10.4).', 'lam')}` },
]);
