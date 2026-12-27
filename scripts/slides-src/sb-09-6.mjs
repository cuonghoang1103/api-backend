/**
 * sb-09-6 — Spring Boot · Chapter 9 · Lesson 9.6 "Roles and method-level authorization" (slide EN).
 * Source: ngu-canh/bai-web.html (Spring Boot 4.1.2, Spring Security 7.1.2, PostgreSQL 16.15).
 */
import {
  lamDeck, java, term, bang, two, box, steps, cards, icards, iconSvg, hub, layers, flow, vsd, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-09-6',
  code: 'SB 9.6',
  title: 'Roles and method-level authorization',
  sub: 'JWT authorities · @PreAuthorize · SpEL · ownership checks · IDOR/BOLA',
};

/* SVG 1: Everyday analogy — Building Gate (AuthN) → Library Floor (Role) → Student Lockers (Ownership). */
const analogySvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="m-an" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="12" y="40" width="236" height="196" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="130" y="88" text-anchor="middle" font-size="36">🪪</text>
  <text x="130" y="130" text-anchor="middle" font-size="21" font-weight="800" fill="#336791">1. Building Gate</text>
  <text x="130" y="160" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Authentication</text>
  <text x="130" y="188" text-anchor="middle" font-size="16" fill="#555">Valid student card?</text>
  <text x="130" y="212" text-anchor="middle" font-size="16" fill="#555">"Who are you?"</text>

  <line x1="252" y1="138" x2="298" y2="138" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-an)"/>

  <rect x="304" y="40" width="248" height="196" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="428" y="88" text-anchor="middle" font-size="36">🏛️</text>
  <text x="428" y="130" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">2. Library Floor</text>
  <text x="428" y="160" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Role (STUDENT)</text>
  <text x="428" y="188" text-anchor="middle" font-size="16" fill="#555">Coarse group check</text>
  <text x="428" y="212" text-anchor="middle" font-size="16" fill="#555">Same floor for all</text>

  <line x1="556" y1="138" x2="602" y2="138" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-an)"/>

  <rect x="608" y="14" width="490" height="250" rx="14" fill="#fafafa" stroke="#2f7d4f" stroke-width="3"/>
  <text x="853" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">3. Personal Lockers — Ownership</text>

  <rect x="630" y="66" width="212" height="148" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="736" y="106" text-anchor="middle" font-size="32">🔓</text>
  <text x="736" y="142" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Locker #1 (lan)</text>
  <text x="736" y="170" text-anchor="middle" font-size="16" fill="#333">lan's card → OPEN</text>
  <text x="736" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">✓ HTTP 200</text>

  <rect x="864" y="66" width="212" height="148" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="970" y="106" text-anchor="middle" font-size="32">🔒</text>
  <text x="970" y="142" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Locker #2 (binh)</text>
  <text x="970" y="170" text-anchor="middle" font-size="16" fill="#333">lan's card → DENIED</text>
  <text x="970" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">✗ HTTP 403</text>

  <text x="853" y="248" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">Same URL pattern, different owners (lockers)</text>
</svg>`;

/* SVG 3: Default converter mismatch (profile scope) → ADMIN gets 403. */
const scopeTrapSvg = () => `<svg viewBox="0 0 1110 148" width="1110" height="148" font-family="Arial">
  <defs>
    <marker id="m-sc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="8" y="14" width="248" height="120" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="132" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">ADMIN JWT</text>
  <text x="132" y="78" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">"roles":["ADMIN"]</text>
  <text x="132" y="110" text-anchor="middle" font-size="16" fill="#666">no scope / scp claim</text>

  <line x1="260" y1="74" x2="300" y2="74" stroke="#c0392b" stroke-width="3" marker-end="url(#m-sc)"/>

  <rect x="304" y="14" width="276" height="120" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="442" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Default Converter</text>
  <text x="442" y="78" text-anchor="middle" font-size="16" fill="#333">reads "scope" / "scp"</text>
  <text x="442" y="110" text-anchor="middle" font-size="16" fill="#666">adds prefix SCOPE_</text>

  <line x1="584" y1="74" x2="624" y2="74" stroke="#c0392b" stroke-width="3" marker-end="url(#m-sc)"/>

  <rect x="628" y="14" width="256" height="120" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="756" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Authentication</text>
  <text x="756" y="78" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">FACTOR_BEARER only</text>
  <text x="756" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">ROLE_ADMIN missing!</text>

  <line x1="888" y1="74" x2="928" y2="74" stroke="#c0392b" stroke-width="3" marker-end="url(#m-sc)"/>

  <rect x="932" y="14" width="170" height="120" rx="12" fill="#c0392b"/>
  <text x="1017" y="66" text-anchor="middle" font-size="24" font-weight="800" fill="#fff">HTTP 403</text>
  <text x="1017" y="102" text-anchor="middle" font-size="16" fill="#fde2e0">hasRole fails</text>
</svg>`;

/* SVG 4: Spring Security AOP Proxy evaluating @PreAuthorize SpEL before method runs. */
const proxySvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="m-px" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="m-ok" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="m-no" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>

  <rect x="10" y="68" width="204" height="142" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="112" y="102" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">HTTP Request</text>
  <text x="112" y="132" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#b85a2b">PATCH</text>
  <text x="112" y="156" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">/bookings/1/cancel</text>
  <text x="112" y="188" text-anchor="middle" font-size="16" fill="#555">Bearer JWT</text>

  <line x1="218" y1="139" x2="262" y2="139" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-px)"/>

  <rect x="266" y="14" width="460" height="250" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="496" y="50" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Spring Security Proxy (Ch 3.5)</text>
  <text x="496" y="78" text-anchor="middle" font-size="16" fill="#555">Evaluates @PreAuthorize BEFORE the method runs</text>

  <rect x="282" y="96" width="428" height="46" rx="8" fill="#1e1e1e"/>
  <text x="496" y="125" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#ffd54f">@quyen.chuHoacAdmin(#id, authentication)</text>

  <rect x="282" y="164" width="128" height="78" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="346" y="196" text-anchor="middle" font-size="17" font-weight="800" fill="#336791">@quyen</text>
  <text x="346" y="224" text-anchor="middle" font-size="16" fill="#555">Spring bean</text>

  <rect x="422" y="164" width="122" height="78" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="483" y="196" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">#id</text>
  <text x="483" y="224" text-anchor="middle" font-size="16" fill="#555">method arg</text>

  <rect x="556" y="164" width="154" height="78" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="633" y="196" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">authentication</text>
  <text x="633" y="224" text-anchor="middle" font-size="16" fill="#555">current user</text>

  <path d="M728,96 L810,72" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-ok)"/>
  <text x="768" y="64" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">true</text>

  <rect x="816" y="16" width="284" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="958" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Controller runs</text>
  <text x="958" y="92" text-anchor="middle" font-size="17" fill="#333">huy(1) → HTTP 200 OK</text>

  <path d="M728,182 L810,206" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-no)"/>
  <text x="768" y="224" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">false</text>

  <rect x="816" y="156" width="284" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="958" y="198" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Blocked: HTTP 403</text>
  <text x="958" y="232" text-anchor="middle" font-size="17" fill="#333">Method NEVER executes</text>
</svg>`;

/* SVG 6: USPS Informed Visibility (2018) BOLA / IDOR attack chain. */
const uspsSvg = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <defs>
    <marker id="m-u1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="m-u2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>

  <rect x="10" y="18" width="236" height="144" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="128" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Any Logged-in User</text>
  <text x="128" y="88" text-anchor="middle" font-size="16" fill="#444">valid usps.com account</text>
  <text x="128" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">changes search param</text>

  <line x1="250" y1="90" x2="292" y2="90" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-u1)"/>

  <rect x="296" y="18" width="222" height="144" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="407" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Authentication</text>
  <text x="407" y="92" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">PASSED ✓</text>
  <text x="407" y="126" text-anchor="middle" font-size="16" fill="#555">caller is logged in</text>

  <line x1="522" y1="90" x2="564" y2="90" stroke="#c0392b" stroke-width="3" marker-end="url(#m-u2)"/>

  <rect x="568" y="18" width="248" height="144" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="692" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Ownership Check</text>
  <text x="692" y="92" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">MISSING ✗</text>
  <text x="692" y="126" text-anchor="middle" font-size="16" fill="#555">Same bug as /v0 cancel</text>

  <line x1="820" y1="90" x2="862" y2="90" stroke="#c0392b" stroke-width="3" marker-end="url(#m-u2)"/>

  <rect x="866" y="18" width="234" height="144" rx="12" fill="#c0392b"/>
  <text x="983" y="56" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">~60M Accounts</text>
  <text x="983" y="90" text-anchor="middle" font-size="16" fill="#fde2e0">email, address, phone</text>
  <text x="983" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#fff3c4">OWASP API #1: BOLA</text>
</svg>`;

/* Icons for icards (thin stroke, single accent color). */
const icKey = iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M19 4l2 2"/>', '#336791');
const icShield = iconSvg('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icDb = iconSvg('<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>', '#e08a1e');
const icBug = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>', '#c0392b');
const icUsers = iconSvg('<circle cx="9" cy="8" r="3"/><path d="M3 19c0-3 2.7-5 6-5s6 2 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5c2.5.4 5 2 5 4.5"/>', '#336791');
const icCheck = iconSvg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>', '#2f7d4f');
const icChat = iconSvg('<path d="M4 5h16v11H8l-4 4V5z"/><path d="M8 9h8M8 13h5"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 9 — Spring Security + JWT', bai: '9.6' }, [
  {
    cover: true,
    t: 'Roles and method-level<br>authorization',
    sub: 'From JWT claims to @PreAuthorize —<br>stopping IDOR before it hits production.',
  },

  {
    t: 'What you will get from this lesson',
    body: icards([
      [icKey, 'JWT claims → authorities', `Map ${c('"roles"')} to ${c('ROLE_…')} — and see why the default converter gives ADMIN a silent <b>403</b>.`],
      [icShield, 'Method security & SpEL', `Turn on ${c('@EnableMethodSecurity')} and write ${c('@PreAuthorize')} guards right above controller methods.`],
      [icDb, 'Database ownership bean', `Call a Spring bean (${c('@quyen')}) from SpEL to verify who owns a booking and prevent ID probing.`],
      [icBug, 'Three measured failures', `Watch an <b>IDOR</b> cancel another student's booking, an owner-spoof attempt, and a prefix mismatch.`],
    ], 2, { fs: 20 }) +
    box('Core question of this lesson', `Authentication answers <b>"who are you?"</b>. Authorization answers <b>"may you do <i>this</i>, to <i>this</i> booking?"</b> — URL patterns alone cannot tell ${c('/bookings/1/cancel')} and ${c('/bookings/2/cancel')} apart.`, 'lam'),
  },

  {
    t: 'Everyday example first: floors vs lockers',
    body: `${analogySvg()}
<p style="font-size:22px;margin:0">Your student card opens the <b>building</b> and the <b>library floor</b>, but it never opens another student's <b>locker</b> — the locker checks <i>whose</i> it is.</p>
${two(
  box('Roles = the floor', `Coarse groups like ${c('STUDENT')} or ${c('ADMIN')}. Good for deciding who enters a section of the API.`, 'lam'),
  box('Ownership = the locker', 'Per-object check: does booking #1 belong to caller <b>lan</b>? Most real authorization bugs are lockers, not floors.', 'xanh'),
)}`,
  },

  {
    t: 'From JWT claims to Spring authorities',
    body: `${flow([
      { t: 'JWT claim', s: '"roles": ["STUDENT"]', mau: '#e08a1e' },
      { t: 'Converter', s: 'claim "roles" + ROLE_', mau: '#336791' },
      { t: 'Authorities', s: 'ROLE_STUDENT', mau: '#2f7d4f' },
      { t: '@PreAuthorize', s: "hasRole('STUDENT')", mau: '#b85a2b' },
    ], { h: 118, fs: 21 })}
${java(`@Bean
JwtAuthenticationConverter jwtAuthenticationConverter(Environment env) {
    JwtGrantedAuthoritiesConverter g = new JwtGrantedAuthoritiesConverter();
    if (!env.matchesProfiles("scope")) {
        g.setAuthoritiesClaimName("roles");
        g.setAuthorityPrefix("ROLE_");
    }
    JwtAuthenticationConverter c = new JwtAuthenticationConverter();
    c.setJwtGrantedAuthoritiesConverter(g);
    return c;
}`, { sm: true, hl: [5, 6] })}
${box('Why those two lines matter', `Our token carries ${c('"roles":["STUDENT"]')}. The converter reads ${c('roles')} and prepends ${c('ROLE_')}, producing ${c('ROLE_STUDENT')}.`, 'xanh')}`,
  },

  {
    t: 'hasRole() vs hasAuthority(): the prefix rule',
    body: `${bang(
      ['Expression', 'What Spring checks', 'With ROLE_ADMIN'],
      [
        [c("hasRole('ADMIN')"), `Checks ${c('ROLE_ADMIN')} (adds ${c('ROLE_')} for you)`, '<span class="xanh">✓ HTTP 200</span>'],
        [c("hasAuthority('ADMIN')"), `Checks exact string ${c('ADMIN')} — no prefix added`, '<span class="do">✗ HTTP 403</span>'],
        [c("hasAuthority('ROLE_ADMIN')"), `Checks exact string ${c('ROLE_ADMIN')}`, '<span class="xanh">✓ HTTP 200</span>'],
        [c("hasAuthority('SCOPE_bookings:write')"), `Usual form for OAuth scopes (prefix ${c('SCOPE_')})`, 'matches OAuth scope'],
      ],
      { crit: true, co: 19 },
    )}
${term(`# admin token (authorities: ROLE_ADMIN, FACTOR_BEARER)
hasAuthority('ADMIN')          ⇒   HTTP 403
hasAuthority('ROLE_ADMIN')     ⇒ hasAuthority('ROLE_ADMIN') cho qua  HTTP 200
hasRole('ROLE_ADMIN')          ⇒ hasRole('ROLE_ADMIN') cho qua  HTTP 200`, { sm: true, hl: [2], title: 'Spring Boot 4.1.2 · Spring Security 7.1.2' })}
<p style="font-size:20px;margin:0">Spring Security 7 also accepts ${c("hasRole('ROLE_ADMIN')")} without doubling the prefix — still, pick <b>one consistent style</b> across your project.</p>`,
  },

  {
    t: 'Trap: ADMIN gets 403 with the default converter',
    body: `${scopeTrapSvg()}
${term(`$ curl -H "Authorization: Bearer $AD" localhost:8080/me
{"name":"admin","authorities":["FactorGrantedAuthority [authority=FACTOR_BEARER, issuedAt=…]"]}
$ curl -X PATCH -H "Authorization: Bearer $AD" localhost:8080/admin/users
HTTP/1.1 403
WWW-Authenticate: Bearer error="insufficient_scope", error_description="The request requires…"`, { sm: true, hl: [2, 4], title: 'profile: scope (Spring default converter)' })}
${box('Silent failure — first debugging step', `Without the two setter lines, Spring reads ${c('scope')}/${c('scp')} — which our token does not have. <b>No startup error, no warning</b>: ADMIN simply gets 403. Always inspect authorities via ${c('/me')} first.`, 'do2')}`,
  },

  {
    t: 'How @PreAuthorize works: proxy + SpEL',
    body: `${proxySvg()}
${two(
  box('Required switch: @EnableMethodSecurity', `Placed on the app class (Lesson 9.3). <b>Without it, every ${c('@PreAuthorize')} annotation is silently ignored</b> and endpoints stay wide open.`, 'do2'),
  box('SpEL inside @PreAuthorize', `${c('#id')} binds the method parameter, ${c('authentication')} is the current caller, and ${c('@quyen')} invokes a Spring bean by name.`, 'lam'),
)}`,
  },

  {
    t: 'Method rules on the booking controller',
    body: `${java(`@PostMapping("/bookings") @ResponseStatus(HttpStatus.CREATED)
LuotDat dat(@RequestBody DatPhong r, @AuthenticationPrincipal Jwt jwt) {
    return db.sql("insert into bookings (owner, lab_code) values (?, ?) returning …")
        .params(jwt.getSubject(), r.labCode()).query(LuotDat.class).single();
}
@GetMapping("/bookings/{id}") @PreAuthorize("@quyen.chuHoacAdmin(#id, authentication)")
LuotDat xem(@PathVariable long id) { return motLuot(id); }
@PatchMapping("/bookings/{id}/cancel") @PreAuthorize("@quyen.chuHoacAdmin(#id, authentication)")
LuotDat huy(@PathVariable long id) { return doiTrangThai(id, "CANCELLED"); }
@PatchMapping("/v0/bookings/{id}/cancel") // IDOR: login only, no owner check
LuotDat huyCoLo(@PathVariable long id) { return doiTrangThai(id, "CANCELLED"); }
@PatchMapping("/bookings/{id}/approve") @PreAuthorize("hasRole('ADMIN')")
LuotDat duyet(@PathVariable long id) { return doiTrangThai(id, "APPROVED"); }`, { sm: true, hl: [4, 6, 8, 10, 12] })}
${two(
  box('Owner from the token', `${c('dat()')} reads ${c('jwt.getSubject()')}, never the request body. Any ${c('owner')} field sent by the client is ignored.`, 'xanh'),
  box('Deliberate IDOR: /v0/…/cancel', `${c('huyCoLo()')} has no ${c('@PreAuthorize')}: any logged-in student can cancel someone else's booking.`, 'do2'),
)}`,
  },

  {
    t: 'Database ownership check: @Component("quyen")',
    body: `${java(`@Component("quyen")
class Quyen {
    private final JdbcClient db;
    Quyen(JdbcClient db) { this.db = db; }

    public boolean chuHoacAdmin(long id, Authentication a) {
        if (a.getAuthorities().stream()
                .anyMatch(g -> g.getAuthority().equals("ROLE_ADMIN"))) return true;
        return db.sql("select owner from bookings where id = ?")
            .param(id).query(String.class).optional()
            .map(o -> o.equals(a.getName())).orElse(false);
    }
}`, { sm: true, hl: [1, 7, 8, 11] })}
${steps([
  `<b>Admin short-circuit:</b> if caller holds ${c('ROLE_ADMIN')}, allow immediately without hitting the database.`,
  `<b>Owner lookup:</b> query ${c('bookings.owner')} for ${c('id')} and compare with ${c('a.getName()')}.`,
  `<b>Anti-probing default:</b> missing booking returns ${c('false')} → <b>403</b> (same as "not yours", never leaks valid IDs).`,
])}`,
  },

  {
    t: 'Experiment (1/2): owner spoof, probing & IDOR',
    body: `${term(`# lan books a lab, tries to set "owner":"binh" in body
lan   POST  /bookings {"labCode":"IOT-01","owner":"binh"}
      ⇒ {"id":1,"owner":"lan","labCode":"IOT-01","status":"PENDING"}   HTTP 201
binh  GET   /bookings/1           ⇒                                    HTTP 403
lan   GET   /bookings/1           ⇒ {"id":1,"owner":"lan",…}           HTTP 200
admin GET   /bookings/1           ⇒ {"id":1,"owner":"lan",…}           HTTP 200
binh  GET   /bookings/999         ⇒                                    HTTP 403
# vulnerable /v0 endpoint: login only, no ownership check
binh  PATCH /v0/bookings/1/cancel ⇒ {"id":1,"owner":"lan",…,"status":"CANCELLED"} HTTP 200`, { sm: true, hl: [3, 7, 9], title: 'c9.d.App · PostgreSQL 16.15 · lan & binh = STUDENT, admin = ADMIN' })}
${cards([
  ['1. Owner spoof ignored', `${c('lan')} sent ${c('"owner":"binh"')}, yet the row was created with ${c('"owner":"lan"')} (HTTP 201).`],
  ['2. No ID enumeration', `${c('binh')} got <b>403</b> on both booking #1 (not his) and #999 (non-existent) — cannot probe IDs.`],
  ['3. IDOR on /v0', `Authenticated ${c('binh')} cancelled ${c('lan')}'s booking (HTTP 200). <b>Authenticated ≠ authorized!</b>`],
], 3)}`,
  },

  {
    t: 'Experiment (2/2): method guards stop the attack',
    body: `${term(`# protected cancel: @PreAuthorize("@quyen.chuHoacAdmin(#id, authentication)")
binh  PATCH /bookings/1/cancel  ⇒                                            HTTP 403
lan   PATCH /bookings/1/cancel  ⇒ {"id":1,"owner":"lan",…,"status":"CANCELLED"} HTTP 200
# approve: @PreAuthorize("hasRole('ADMIN')")
lan   PATCH /bookings/1/approve ⇒                                            HTTP 403
admin PATCH /bookings/1/approve ⇒ {"id":1,"owner":"lan",…,"status":"APPROVED"}  HTTP 200`, { sm: true, hl: [2, 3, 5, 6], title: 'c9.d.App · protected endpoints' })}
${bang(
  ['Endpoint', 'lan (owner)', 'binh (other student)', 'admin (ADMIN)'],
  [
    [c('GET /bookings/1'), '<span class="xanh">200 OK</span>', '<span class="do">403 Forbidden</span>', '<span class="xanh">200 OK</span>'],
    [c('GET /bookings/999'), '—', '<span class="do">403 Forbidden</span>', '—'],
    [c('PATCH /v0/bookings/1/cancel'), '—', '<span class="do">200 OK (IDOR bug!)</span>', '—'],
    [c('PATCH /bookings/1/cancel'), '<span class="xanh">200 OK</span>', '<span class="do">403 Forbidden</span>', '—'],
    [c('PATCH /bookings/1/approve'), '<span class="do">403 Forbidden</span>', '—', '<span class="xanh">200 OK</span>'],
  ],
  { crit: true, co: 18, hl: [2] },
)}`,
  },

  {
    t: 'URL rules vs method rules: defense in depth',
    body: `${layers([
      { t: '1. Filter chain', s: 'URL + HTTP method', mau: '#336791', ben: 'Coarse &amp; cheap: /admin/**, default-deny' },
      { t: '2. Method proxy', s: '@PreAuthorize + SpEL', mau: '#e08a1e', ben: 'Sees #id &amp; caller; calls @quyen bean' },
      { t: '3. Service layer', s: 'if (!owner.equals(u))', mau: '#2f7d4f', ben: 'Optional explicit check; easy to unit-test' },
    ], { bh: 48, gap: 28, fs: 20, mui: ['passes to', 'invokes'] })}
${bang(
  ['Layer', 'What it can see', 'Best used for'],
  [
    ['URL rules (9.1)', 'Path & HTTP method only', `Public list, ${c('/admin/**')}, and <b>default-deny</b>`],
    ['@PreAuthorize', 'Method params, caller, Spring beans', 'Per-object ownership; stays next to the method regardless of URL'],
    ['Service check', 'Loaded domain entities & business state', 'Unit-testable guard — valid if <b>every</b> path goes through it'],
  ],
  { crit: true, co: 18 },
)}
${box('Recommended pattern', 'Combine <b>default-deny URLs</b> with a <b>shared ownership bean</b> (written once, tested once) on every action that touches a specific object.', 'xanh')}`,
  },

  {
    t: 'Common traps: wrong vs right',
    giua: true,
    body: `${vsd(
      `<ul style="font-size:19px;margin:0;padding-left:22px;gap:8px">
        <li>Trusting ${c('owner')} in JSON body or ${c('GET /api/orders?userId=5')}</li>
        <li>Forgetting ${c('@EnableMethodSecurity')} — annotations silently do nothing</li>
        <li>Writing ${c("hasAuthority('ADMIN')")} when authority is ${c('ROLE_ADMIN')}</li>
        <li>Returning <b>404</b> for missing ID and <b>403</b> for someone else's ID (leaks valid IDs)</li>
      </ul>`,
      `<ul style="font-size:19px;margin:0;padding-left:22px;gap:8px">
        <li>Read caller identity from ${c('jwt.getSubject()')} / ${c('authentication.getName()')}</li>
        <li>Enable method security + verify authorities with ${c('/me')}</li>
        <li>Use ${c("hasRole('ADMIN')")} consistently with ${c('ROLE_')} converter</li>
        <li>Return <b>403</b> for both "not yours" and "does not exist"</li>
      </ul>`,
    )}
${box('Four-question review checklist for every new endpoint', `<b>1)</b> Who may call it? &nbsp;·&nbsp; <b>2)</b> Which object does it touch? &nbsp;·&nbsp; <b>3)</b> Where is the ownership check? &nbsp;·&nbsp; <b>4)</b> What does a stranger get (<b>403</b>, never data)?`, 'lam')}`,
  },

  {
    t: 'Hacker corner: 60M accounts, one missing check',
    body: `${box('USPS "Informed Visibility" API — reported by Brian Krebs (21 Nov 2018)', 'Any logged-in usps.com user could query — and in some cases modify — other users\' email, username, address, and phone just by changing a search parameter. <b>~60 million accounts exposed</b>; reported a year earlier.', 'do2')}
${uspsSvg()}
${cards([
  ['1. Owner from token', `Never trust a client-supplied user ID or ${c('owner')} field.`],
  ['2. Check every object', 'Put an ownership guard on every read, update, and delete by ID.'],
  ['3. Consistent 403', 'Answer "not yours" and "not found" identically to block probing.'],
  ['4. Cross-user test', 'Test user B\'s token against user A\'s ID (automated in Ch 11; attacked in 10.2).'],
], 4)}`,
  },

  {
    t: 'Compared with Node.js & in real-world projects',
    body: `${bang(
      ['Concept', 'Spring Boot (Security 7)', 'Node.js / Express'],
      [
        ['Role check', c("@PreAuthorize(\"hasRole('ADMIN')\")"), c("requireRole('ADMIN')") + ' route middleware'],
        ['Ownership check', `${c('@PreAuthorize')} + ${c('@quyen.chuHoacAdmin(…)')}`, `Load row, compare ${c('booking.owner')} vs ${c('req.user.sub')}`],
        ['Policy layer', 'Shared Spring bean + SpEL', 'CASL or custom policy module'],
        ['Forgetting a guard', 'Missing annotation → /v0 IDOR bug', 'Missing middleware on route → same /v0 IDOR bug'],
      ],
      { crit: true, co: 18 },
    )}
${icards([
  [icBug, 'SWP391 classic bug', `Frontend calls ${c('GET /api/orders?userId=5')} and backend trusts it. Always read the user from the JWT.`],
  [icUsers, 'Roles multiply', `TAs, lab managers, dept heads: store roles in DB tables, not ${c('if')} chains scattered across controllers.`],
  [icCheck, 'Review every PR', 'Never merge an object endpoint without an ownership rule and a cross-user 403 test.'],
], 3, { fs: 18 })}`,
  },

  {
    t: 'Key terms at a glance',
    body: hub(['Method', 'Security'], [
      { t: 'Role', s: 'Coarse group with ROLE_ prefix', mau: '#336791' },
      { t: 'Authority', s: 'String in getAuthorities()', mau: '#2f7d4f' },
      { t: '@PreAuthorize', s: 'SpEL guard before method runs', mau: '#e08a1e' },
      { t: 'SpEL', s: '#param · authentication · @bean', mau: '#b85a2b' },
      { t: 'IDOR / BOLA', s: 'Access by id, no owner check (#1)', mau: '#c0392b' },
      { t: 'Default deny', s: 'Refuse unless explicitly allowed', mau: '#336791' },
    ], { h: 465, bw: 320, bh: 86, fs: 20 }),
  },

  {
    t: 'What the interviewer will ask',
    body: icards([
      [icChat, '1. hasRole vs hasAuthority?', `${c("hasRole('X')")} checks ${c('ROLE_X')}; ${c("hasAuthority('X')")} checks exact ${c('X')}. With JWTs, the converter decides which strings exist.`],
      [icChat, '2. Only owner can cancel?', `Take owner from token on create; guard every object action with ${c('@PreAuthorize("@bean.isOwner(…)")')} or service check; return 403.`],
      [icChat, '3. What is IDOR?', 'Accessing an object by its ID without verifying it belongs to the caller. <b>Authenticated is not authorized.</b>'],
      [icChat, '4. Why 403 instead of 404?', 'Both are defensible — the key is answering <b>the same way</b> for "not yours" and "does not exist" so IDs cannot be probed.'],
    ], 2, { fs: 19 }) +
    box('Interview tip', 'Name the real OWASP category (<b>API1:2023 Broken Object Level Authorization</b>) and mention writing an automated cross-user test.', 'xanh'),
  },

  {
    t: 'Exercise: predict before you run (25 min)',
    body: `${steps([
      `<b>Predict all 10 status codes</b> in the three-user experiment (${c('lan')}, ${c('binh')}, ${c('admin')}) before running it.`,
      `<b>Start with profile ${c('scope')}</b> (Spring's default converter) and explain ADMIN's 403 using the output of ${c('/me')}.`,
      `<b>Change ${c("hasRole('ADMIN')")} to ${c("hasAuthority('ADMIN')")}</b> on ${c('/bookings/{id}/approve')} and predict what ${c('admin')} receives.`,
    ])}
${box('Done when…', `All 10 predictions match, you can point to the missing ${c('ROLE_ADMIN')} in ${c('/me')}, and you explain why ${c("hasAuthority('ADMIN')")} rejects ADMIN.`, 'lam')}
${box('Answers', `<b>1)</b> 201, 403, 200, 200, 403, <b>200 (IDOR)</b>, 403, 200, 403, 200 (owner forced to ${c('lan')}). <b>2)</b> Default converter leaves only ${c('FACTOR_BEARER')}, so ${c("hasRole('ADMIN')")} is false. <b>3)</b> <b>403</b> even for ${c('admin')} — authority is ${c('ROLE_ADMIN')}, not ${c('ADMIN')}; use ${c("hasRole('ADMIN')")} or ${c("hasAuthority('ROLE_ADMIN')")}.`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why can an ADMIN token get <b>HTTP 403</b> with zero startup errors when using Spring's default JWT converter?</li>
<li>What happens if you write ${c('@PreAuthorize')} on controller methods but forget ${c('@EnableMethodSecurity')}?</li>
<li>Why does ${c('Quyen.chuHoacAdmin')} return ${c('false')} (403) when a booking ID does not exist?</li>
</ol>
${box('Answers', `<b>1)</b> The default converter reads ${c('scope')}/${c('scp')} (prefix ${c('SCOPE_')}), not ${c('roles')}, so ${c('ROLE_ADMIN')} is never added to authorities. <b>2)</b> The annotations are silently ignored and methods run unprotected. <b>3)</b> So strangers get 403 for both "not yours" and "does not exist" and cannot probe valid IDs.`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li>The <b>JWT converter</b> decides authorities: map ${c('roles')} → ${c('ROLE_…')}, or ${c('hasRole')} fails silently</li>
<li>${c('@EnableMethodSecurity')} + ${c('@PreAuthorize')}: rules live next to the code, with parameters and beans</li>
<li>Take the <b>owner from the token</b>, never from the request body or query string</li>
<li>Guard <b>every object endpoint</b> — without it, ${c('binh')} cancelled ${c('lan')}'s booking (IDOR / BOLA)</li>
<li>Answer <b>"not yours"</b> and <b>"does not exist"</b> identically (403)</li>
</ul>
${box('Go deeper', 'Spring Security Method Security docs · OWASP API1:2023 Broken Object Level Authorization · Next: Chapter 10.2 attacks this IDOR, Chapter 11 automates cross-user security tests.', 'lam')}`,
  },
]);
