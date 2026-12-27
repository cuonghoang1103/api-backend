/**
 * nst-07-5 — NestJS · Chapter 7 · Lesson 7.5 "Hardening: @nestjs/throttler, helmet, CORS and brute-force protection"
 * Source: ngu-canh/bai-web.html (Chapter 7 · Lesson 7.5). All code and terminal outputs come from real runs in the lesson.
 */
import { lamDeck, ts, term, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-07-5',
  code: 'NEST 7.5',
  title: 'Hardening: @nestjs/throttler, helmet, CORS & brute-force',
  sub: 'Counting requests correctly behind proxies, multiple instances, and botnets',
};

/* SVG 1 (Slide 2): Three-layer HTTP hardening stack — bridges 3.1 (Helmet/CORS) with 7.5 (Throttler). */
const hardeningLayers = () => `<svg viewBox="0 0 1110 246" width="1110" height="246" font-family="Arial">
  <defs><marker id="hlA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="6" width="650" height="60" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="26" y="43" font-size="21" font-weight="800" fill="#245077">1. Helmet (Lesson 3.1)</text>
  <text x="638" y="42" text-anchor="end" font-size="17" fill="#555">12 HTTP security headers</text>
  <text x="682" y="42" font-size="18" fill="#555">Already set up — not repeated here</text>
  <line x1="331" y1="68" x2="331" y2="89" stroke="#b85a2b" stroke-width="3" marker-end="url(#hlA)"/>
  <rect x="6" y="92" width="650" height="60" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="26" y="129" font-size="21" font-weight="800" fill="#b85a2b">2. CORS (Lesson 3.1)</text>
  <text x="638" y="128" text-anchor="end" font-size="17" fill="#555">Browser origin policy (still 200)</text>
  <text x="682" y="128" font-size="18" fill="#555">Already set up — enforced by browser</text>
  <line x1="331" y1="154" x2="331" y2="175" stroke="#b85a2b" stroke-width="3" marker-end="url(#hlA)"/>
  <rect x="6" y="178" width="650" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="26" y="216" font-size="21" font-weight="800" fill="#1f6b40">3. @nestjs/throttler (Today)</text>
  <text x="638" y="215" text-anchor="end" font-size="17" font-weight="700" fill="#1f6b40">Rate limits &amp; brute-force</text>
  <text x="682" y="215" font-size="19" font-weight="800" fill="#1f6b40">Focus of 7.5: WHAT you count!</text>
</svg>`;

/* SVG 2 (Slide 3): Everyday analogy — ATM counting per card vs per building. */
const atmAnalogy = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <rect x="6" y="8" width="532" height="274" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="272" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">✓ Count per CARD (right key)</text>
  <rect x="34" y="82" width="136" height="86" rx="10" fill="#2f7d4f"/>
  <rect x="52" y="106" width="30" height="22" rx="4" fill="#f2cc60"/>
  <line x1="52" y1="146" x2="150" y2="146" stroke="#c8e6d4" stroke-width="4" stroke-linecap="round"/>
  <rect x="194" y="76" width="322" height="98" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="355" y="114" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">PIN #1 ✗   #2 ✗   #3 ✗</text>
  <text x="355" y="150" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">→ ATM keeps the card</text>
  <text x="272" y="216" text-anchor="middle" font-size="19" fill="#333">Thief&apos;s friend cannot reset the count</text>
  <text x="272" y="250" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Every other customer stays unaffected</text>

  <rect x="572" y="8" width="532" height="274" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="838" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">✗ Count per BUILDING (wrong key)</text>
  <rect x="606" y="76" width="108" height="98" rx="6" fill="#fff" stroke="#c0392b" stroke-width="3"/>
  <rect x="622" y="92" width="22" height="18" fill="#e3a59c"/><rect x="656" y="92" width="22" height="18" fill="#e3a59c"/>
  <rect x="622" y="120" width="22" height="18" fill="#e3a59c"/><rect x="656" y="120" width="22" height="18" fill="#e3a59c"/>
  <rect x="646" y="148" width="28" height="26" fill="#c0392b"/>
  <rect x="738" y="76" width="342" height="98" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="909" y="114" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">1 prankster fails 3 times</text>
  <text x="909" y="150" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">→ Whole lobby locked out!</text>
  <text x="838" y="216" text-anchor="middle" font-size="19" fill="#333">Too coarse: all users share one bucket</text>
  <text x="838" y="250" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">Exact bug of missing trust proxy / NAT</text>
</svg>`;

/* SVG 3 (Slide 6): X-Forwarded-For anatomy behind nginx. */
const xffDiagram = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs><marker id="xfA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="12" width="234" height="84" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="125" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Attacker</text>
  <text x="125" y="78" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">IP: 5.6.7.8</text>
  <line x1="244" y1="54" x2="394" y2="54" stroke="#b85a2b" stroke-width="3" marker-end="url(#xfA)"/>
  <text x="319" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">forged XFF:</text>
  <text x="319" y="78" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#c0392b">10.0.0.1</text>

  <rect x="400" y="12" width="240" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="520" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">nginx / Cloud LB</text>
  <text x="520" y="78" text-anchor="middle" font-size="17" fill="#555">appends real peer IP</text>
  <line x1="642" y1="54" x2="796" y2="54" stroke="#b85a2b" stroke-width="3" marker-end="url(#xfA)"/>
  <text x="719" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">TCP from nginx</text>
  <text x="719" y="78" text-anchor="middle" font-size="16" fill="#555">+ appends 5.6.7.8</text>

  <rect x="802" y="12" width="300" height="84" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="952" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">NestJS (Express)</text>
  <text x="952" y="78" text-anchor="middle" font-size="17" fill="#555">picks req.ip via trust proxy</text>

  <rect x="20" y="124" width="1070" height="62" rx="12" fill="#f8f9fa" stroke="#bfbfbf" stroke-width="2"/>
  <text x="44" y="162" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#333">X-Forwarded-For:</text>
  <rect x="256" y="135" width="210" height="40" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="361" y="162" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#c0392b">10.0.0.1</text>
  <text x="488" y="164" text-anchor="middle" font-size="24" font-weight="800" fill="#333">,</text>
  <rect x="512" y="135" width="210" height="40" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="617" y="162" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">5.6.7.8</text>
  <text x="746" y="162" font-size="18" font-weight="700" fill="#245077">← count hops from RIGHT</text>

  <line x1="361" y1="176" x2="361" y2="196" stroke="#c0392b" stroke-width="2.5"/>
  <line x1="617" y1="176" x2="617" y2="196" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="466" y="218" text-anchor="end" font-size="17" font-weight="800" fill="#c0392b">leftmost: client-controlled</text>
  <text x="466" y="246" text-anchor="end" font-size="16" fill="#a52a1d">trust proxy = true reads THIS (forged!)</text>
  <text x="512" y="218" text-anchor="start" font-size="17" font-weight="800" fill="#1f6b40">1 hop from right: nginx added</text>
  <text x="512" y="246" text-anchor="start" font-size="16" fill="#1f6b40">trust proxy = 1 reads THIS ✓</text>
</svg>`;

/* SVG 4 (Slide 9): Two NestJS instances behind a load balancer double the in-memory limit. */
const twoInstances = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <defs><marker id="tiA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="72" width="186" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="101" y="112" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">1 Client</text>
  <text x="101" y="144" text-anchor="middle" font-size="18" fill="#555">sends 8 reqs</text>
  <line x1="196" y1="120" x2="270" y2="120" stroke="#b85a2b" stroke-width="3" marker-end="url(#tiA)"/>

  <rect x="276" y="64" width="206" height="112" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="379" y="110" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Load Balancer</text>
  <text x="379" y="142" text-anchor="middle" font-size="18" fill="#555">splits traffic</text>

  <line x1="484" y1="100" x2="554" y2="60" stroke="#b85a2b" stroke-width="3" marker-end="url(#tiA)"/>
  <line x1="484" y1="140" x2="554" y2="180" stroke="#b85a2b" stroke-width="3" marker-end="url(#tiA)"/>

  <rect x="560" y="10" width="320" height="100" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="720" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Instance A · local Map</text>
  <text x="720" y="82" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace"><tspan fill="#1f6b40">200  200  200</tspan><tspan fill="#c0392b">  429</tspan></text>

  <rect x="560" y="130" width="320" height="100" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="720" y="164" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Instance B · local Map</text>
  <text x="720" y="202" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace"><tspan fill="#1f6b40">200  200  200</tspan><tspan fill="#c0392b">  429</tspan></text>

  <rect x="908" y="44" width="194" height="152" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="1005" y="84" text-anchor="middle" font-size="18" fill="#555">Config: 3 / min</text>
  <text x="1005" y="128" text-anchor="middle" font-size="28" font-weight="800" fill="#c0392b">6 passed!</text>
  <text x="1005" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">N apps ⇒ N × limit</text>
</svg>`;

/* SVG 5 (Slide 10): Distributed botnet — 7 IPs guessing one password (per-IP vs per-email). */
const botnetDiagram = () => `<svg viewBox="0 0 1110 222" width="1110" height="222" font-family="Arial">
  <defs><marker id="bnA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="10" width="234" height="202" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="125" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">7 Botnet IPs</text>
  <text x="125" y="76" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">IP #1 → guess #1</text>
  <text x="125" y="102" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">IP #2 → guess #2</text>
  <text x="125" y="126" text-anchor="middle" font-size="18" fill="#666">⋮</text>
  <text x="125" y="152" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">IP #7 → guess #7</text>
  <text x="125" y="190" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">target: an@campus.edu</text>

  <line x1="244" y1="76" x2="306" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#bnA)"/>
  <line x1="244" y1="146" x2="306" y2="164" stroke="#b85a2b" stroke-width="3" marker-end="url(#bnA)"/>

  <rect x="312" y="10" width="790" height="94" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="334" y="46" font-size="20" font-weight="800" fill="#b85a2b">Per IP (limit 5 / IP)</text>
  <text x="334" y="80" font-size="18" fill="#444">7 buckets — each sees only 1/5</text>
  <rect x="688" y="22" width="398" height="70" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="887" y="52" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">ALL 7 guesses pass (7 × 401)</text>
  <text x="887" y="79" text-anchor="middle" font-size="16" fill="#555">Real An → 200 · Bình → 200</text>

  <rect x="312" y="118" width="790" height="94" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="334" y="154" font-size="20" font-weight="800" fill="#1f6b40">Per email (limit 5 / email)</text>
  <text x="334" y="188" font-size="17" font-family="Menlo,monospace" fill="#333">1 bucket: email:an@campus.edu</text>
  <rect x="688" y="130" width="398" height="70" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="887" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">#1–#5: 401 · #6–#7: 429 BLOCKED</text>
  <text x="887" y="187" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Real An → 429 (locked!) · Bình → 200</text>
</svg>`;

/* SVG 6 (Slide 13): 23andMe October 2023 credential stuffing & multiplier chain. */
const incident23andMe = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <defs><marker id="inA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="14" width="238" height="142" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="127" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Leaked pairs</text>
  <text x="127" y="92" text-anchor="middle" font-size="17" fill="#555">Email + password</text>
  <text x="127" y="120" text-anchor="middle" font-size="17" fill="#555">from other breaches</text>
  <line x1="248" y1="85" x2="288" y2="85" stroke="#b85a2b" stroke-width="3" marker-end="url(#inA)"/>

  <rect x="294" y="14" width="238" height="142" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="413" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. Botnet replay</text>
  <text x="413" y="92" text-anchor="middle" font-size="17" fill="#555">Credential stuffing</text>
  <text x="413" y="120" text-anchor="middle" font-size="17" fill="#555">across many IPs</text>
  <line x1="534" y1="85" x2="574" y2="85" stroke="#b85a2b" stroke-width="3" marker-end="url(#inA)"/>

  <rect x="580" y="14" width="238" height="142" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="699" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">3. ~14,000 logins</text>
  <text x="699" y="92" text-anchor="middle" font-size="17" fill="#555">0.1% of users</text>
  <text x="699" y="120" text-anchor="middle" font-size="17" fill="#555">reused passwords</text>
  <line x1="820" y1="85" x2="860" y2="85" stroke="#c0392b" stroke-width="3.5" marker-end="url(#inA)"/>

  <rect x="866" y="14" width="236" height="142" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3.5"/>
  <text x="984" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#c0392b">4. ~6.9M exposed!</text>
  <text x="984" y="92" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">“DNA Relatives”</text>
  <text x="984" y="120" text-anchor="middle" font-size="17" fill="#555">multiplied impact</text>

  <text x="555" y="192" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">23andMe reported its own systems were NOT breached — password reuse + DNA Relatives did it.</text>
</svg>`;

/* Crisp thin-stroke SVG icons for icards. */
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f', 40);
const icoKey = iconSvg('<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>', '#336791', 40);
const icoBlast = iconSvg('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8" stroke-dasharray="3 3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2"/>', '#c0392b', 40);
const icoServer = iconSvg('<rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><line x1="6" y1="6.5" x2="6.01" y2="6.5"/><line x1="6" y1="17.5" x2="6.01" y2="17.5"/>', '#b85a2b', 40);
const icoLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#336791', 40);
const icoProxy = iconSvg('<path d="M4 12h16"/><path d="m14 6 6 6-6 6"/><circle cx="8" cy="12" r="2"/>', '#e08a1e', 40);

export const slides = lamDeck({ chuong: 'Chapter 7 — Authentication and…', bai: '7.5' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Hardening: @nestjs/throttler,<br>helmet, CORS &amp; brute-force',
    sub: 'Counting requests correctly is harder than limiting them —<br>proxies, multiple instances, and per-IP vs per-account.',
  },

  /* 2. Learning goals + Hardening layers SVG */
  {
    t: 'What you will get from this lesson',
    body: `
<ul style="font-size:22px">
  <li>Add global &amp; per-route rate limits in 3 lines with ${c('@nestjs/throttler')}, ${c('@Throttle')}, and ${c('@SkipThrottle')}</li>
  <li>Fix client IP detection behind nginx with Express ${c('trust proxy')} — and why ${c('true')} breaks security</li>
  <li>Solve the multi-instance counter bug by writing a 20-line Redis ${c('ThrottlerStorage')}</li>
  <li>Stop distributed credential stuffing with per-account tracking (${c('getTracker')}) — and know its lockout trade-off</li>
</ul>
${hardeningLayers()}`,
  },

  /* 3. Everyday analogy FIRST */
  {
    t: 'Everyday analogy: the ATM that keeps your card',
    body: `
${atmAnalogy()}
<p style="font-size:23px;margin:0">An ATM counts wrong PINs per <b>card</b>, not per person standing at the keypad and not per <b>building</b>. Choosing the <b>key to count by</b> decides whether you stop attackers or lock out innocent users.</p>
${box('Core lesson', 'Adding a rate limit takes 3 lines. Knowing <b>what key to count by</b> — behind proxies, load balancers, and botnets — is the entire hard part.', 'lam')}`,
  },

  /* 4. Basics: @nestjs/throttler setup */
  {
    t: 'The basics: @nestjs/throttler in three lines',
    body: `
${ts(`@Controller()
class AppController {
  @Get('rooms') rooms() { return 'ok'; }
  @Get('health') @SkipThrottle() health() { return 'ok'; }
  @Post('login') @HttpCode(200) @Throttle({ default: { limit: 5, ttl: 15 * 60_000 } })
  login(@Body() b: { email: string; password: string }) { … }
}
@Module({
  imports: [ThrottlerModule.forRoot([{ name: 'default', ttl: 60_000, limit: 3 }])],
  controllers: [AppController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }], // global: per IP
})
class AppModule {}`, { sm: true, hl: [4, 5, 9, 11] })}
${two(
  box('Why we need a limit', 'Lesson 7.2 measured <b>~50 ms of CPU</b> per login. Without a limit, anyone can try passwords as fast as your CPU allows.', 'do2'),
  box('Production defaults (Milestone 7)', 'Global default: <b>100 req/min/IP</b>. Always put ' + c('@SkipThrottle()') + ' on ' + c('/health') + ' — your load balancer polls it every few seconds.', 'xanh'),
)}`,
  },

  /* 5. Real run: headers, 429 & SkipThrottle */
  {
    t: 'Real run: headers, 429 & @SkipThrottle()',
    body: `
${term(`$ KICH=co-ban node dist/b75/throttle.js
GET /rooms #1 → 200  limit=3 remaining=2 reset=60 retry-after=-
GET /rooms #2 → 200  limit=3 remaining=1 reset=60 retry-after=-
GET /rooms #3 → 200  limit=3 remaining=0 reset=60 retry-after=-
GET /rooms #4 → 429  limit=- remaining=- reset=- retry-after=60
GET /health    → 200 (SkipThrottle)`, { sm: true, hl: [5, 6] })}
${bang(['Header / Status', 'Meaning', 'Why it matters'], [
  [c('X-RateLimit-Limit'), 'Maximum requests allowed in the window (here: 3)', 'Documents the quota to callers'],
  [c('X-RateLimit-Remaining'), 'Requests left before hitting 429 (2 → 1 → 0)', 'Lets well-behaved clients slow down early'],
  [c('X-RateLimit-Reset'), 'Seconds until the current window resets (60)', 'Tells clients when quota refills'],
  [c('429') + ' + ' + c('Retry-After'), 'Too Many Requests — wait 60 seconds', 'Blocks request before route handler runs'],
], { crit: true, co: 19, hl: [3] })}`,
  },

  /* 6. Behind a proxy: X-Forwarded-For anatomy */
  {
    t: 'Behind a proxy: whose IP is it?',
    body: `
${xffDiagram()}
${two(
  ts(`const app = await NestFactory.create<NestExpressApplication>(
  AppModule, { logger: false },
);
const tp = process.env.TRUST_PROXY;
if (tp) app.set('trust proxy',
  /^\\d+$/.test(tp) ? Number(tp) : tp === 'true',
);`, { sm: true, hl: [5, 6, 7] }),
  box('How nginx & Express interact', 'Every TCP connection Nest sees comes from <b>nginx</b>. nginx <em>appends</em> the real peer IP to ' + c('X-Forwarded-For') + '; anything the client forged stays on the <b>left</b>.', 'lam'),
  'r64',
)}`,
  },

  /* 7. Real run: three trust proxy settings */
  {
    t: 'Real run: testing trust proxy with a forged header',
    body: `
${two(
  term(`$ KICH=proxy node dist/b75/throttle.js
TRUST_PROXY=(không đặt)
  kẻ tấn công 5.6.7.8 (giả XFF 10.0.0.1) → 200
  … (#2, #3 → 200)
  kẻ tấn công 5.6.7.8 (giả XFF 10.0.0.4) → 429
  người thật  9.9.9.9                    → 429`, { sm: true, title: '1) Not set — real user 9.9.9.9 gets 429!', hl: [6] }),
  term(`$ KICH=proxy TRUST_PROXY=true node dist/b75/throttle.js
TRUST_PROXY=true
  kẻ tấn công 5.6.7.8 (giả XFF 10.0.0.1) → 200
  … (#2, #3 → 200)
  kẻ tấn công 5.6.7.8 (giả XFF 10.0.0.4) → 200
  người thật  9.9.9.9                    → 200`, { sm: true, title: '2) true — attacker bypasses limit (4/4 pass!)', hl: [5] }),
)}
${term(`$ KICH=proxy TRUST_PROXY=1 node dist/b75/throttle.js
TRUST_PROXY=1
  kẻ tấn công 5.6.7.8 (giả XFF 10.0.0.1) → 200   … (#2, #3 → 200)
  kẻ tấn công 5.6.7.8 (giả XFF 10.0.0.4) → 429
  người thật  9.9.9.9                    → 200`, { sm: true, title: '3) TRUST_PROXY=1 — attacker blocked, real user passes ✓', hl: [4, 5] })}
${box('Experiment setup', 'Attacker at <b>5.6.7.8</b> sends a different forged ' + c('X-Forwarded-For: 10.0.0.N') + ' each time; real user is at <b>9.9.9.9</b>. Only ' + c('TRUST_PROXY=1') + ' isolates the attacker.', 'xanh')}`,
  },

  /* 8. Choosing trust proxy: table + vsd */
  {
    t: 'Choosing trust proxy: never use true on the internet',
    body: `
${bang(['trust proxy', 'req.ip becomes', 'What happens in production'], [
  ['not set (' + c('0') + ')', 'nginx&apos;s IP for everybody', '<span class="do">Shared bucket</span> — attacker&apos;s 3 requests give the real user 429'],
  [c('true'), 'Leftmost ' + c('X-Forwarded-For') + ' (written by client)', '<span class="do">Limit gone</span> — attacker invents a fresh IP per request (4/4 pass)'],
  [c('1') + ' (1 proxy)', 'Entry appended by your nginx (1 from right)', '<span class="xanh">Correct</span> — attacker is throttled, real user gets 200'],
], { crit: true, co: 20, hl: [2] })}
${vsd(
  `<p style="font-size:18px;margin:0">${c("app.set('trust proxy', true)")}</p><p style="font-size:19px;margin:8px 0 0">Trusts the client&apos;s own header. On an internet-facing API, any caller can bypass every per-IP rate limit in one curl flag.</p>`,
  `<p style="font-size:18px;margin:0">${c("app.set('trust proxy', Number(TRUST_PROXY ?? 0))")}</p><p style="font-size:19px;margin:8px 0 0">Set it to the <b>exact proxy hop count</b> (or proxy IP list). Reading from env (Milestone 7) lets the config follow each deployment.</p>`,
)}`,
  },

  /* 9. Two instances, double the limit */
  {
    t: 'Two instances, double the limit',
    body: `
${twoInstances()}
${term(`$ KICH=hai-ban node dist/b75/throttle.js
2 bản sau cân bằng tải, giới hạn 3/phút mỗi bản: 200 200 200 200 200 200 429 429 ⇒ 6 request lọt`, { sm: true, hl: [2] })}
${box('Why it happens', 'Default ' + c('ThrottlerStorage') + ' is an in-process ' + c('Map') + '. Each Nest instance counts on its own — with <b>N instances</b>, the real limit becomes <b>N × configured limit</b>. Fix: move counters to shared storage (<b>Redis</b>).', 'do2')}`,
  },

  /* 10. Per IP vs per account: credential stuffing */
  {
    t: 'Per IP or per account? The botnet problem',
    body: `
${botnetDiagram()}
${term(`$ KICH=login TRUST_PROXY=1 THEO=ip node dist/b75/throttle.js
THEO=ip: 7 lần đoán từ 7 IP → 401 401 401 401 401 401 401
  · An thật mật khẩu đúng → 200 · Bình → 200
$ KICH=login TRUST_PROXY=1 THEO=email node dist/b75/throttle.js
THEO=email: 7 lần đoán từ 7 IP → 401 401 401 401 401 429 429
  · An thật mật khẩu đúng → 429 · Bình → 200`, { sm: true, hl: [2, 5, 6] })}
<p style="font-size:20px;margin:0"><b>401</b> = wrong password (request still hit your login logic &amp; CPU). <b>429</b> = blocked by guard before password check.</p>`,
  },

  /* 11. Custom LoginThrottlerGuard & trade-offs */
  {
    t: 'Counting per email with LoginThrottlerGuard',
    body: `
${two(
  ts(`@Injectable()
class LoginThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, any>) {
    const email = String(req.body?.email ?? '').toLowerCase();
    return \`email:\${email}\`;
  }
}

@Post('login')
@UseGuards(LoginThrottlerGuard) // login route ONLY!
@Throttle({ default: { limit: 5, ttl: 15 * 60_000 } })
login(@Body() b: { email: string; password: string }) { … }`, { sm: true, hl: [3, 5, 10] }),
  cot(
    box('Stops botnets on one account', 'Regardless of how many IPs the attacker uses, guesses #6 and #7 on the same email hit <b>429</b>. Other users (Bình) are unaffected.', 'xanh'),
    box('Trade-off: targeted lockout', 'The <b>real An</b> with the right password also gets <b>429</b>! Mitigations (Auth Lab 10): allow known devices, CAPTCHA after N failures, notify the user.', 'do2'),
  ),
  'r64',
)}
${box('Always normalize the email key', 'Call ' + c('.toLowerCase()') + ' inside ' + c('getTracker') + ' so ' + c('An@campus.edu') + ' and ' + c('an@campus.edu') + ' share the exact same counter.', 'lam')}`,
  },

  /* 12. Two subtle production traps */
  {
    t: 'Two subtle traps with per-email guards',
    body: `
${vsd(
  `<p style="font-size:19px;margin:0"><b>Trap 1 · Global email guard</b></p><p style="font-size:18px;margin:6px 0 0">Registering ${c('LoginThrottlerGuard')} as ${c('APP_GUARD')} gives every ${c('GET /rooms')} (no email in body) the key ${c('email:')} — every user shares <b>one bucket</b>.</p>`,
  `<p style="font-size:19px;margin:0"><b>Attach to /login only</b></p><p style="font-size:18px;margin:6px 0 0">Keep default ${c('ThrottlerGuard')} (per IP) global, and apply ${c('@UseGuards(LoginThrottlerGuard)')} only on the POST ${c('/login')} handler.</p>`,
  '✗ Trap 1: Wrong scope',
  '✓ Fix 1: Route-scoped',
)}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Trap 2 · Shared "default" throttler (Milestone 7)</b></p><p style="font-size:18px;margin:6px 0 0">${c('@Throttle({ default: { limit: 5 } })')} on ${c('/login')} <b>also tightens the global per-IP guard</b> (both read ${c('default')}). A whole computer lab behind one campus NAT IP locks out after 5 logins!</p>`,
  `<p style="font-size:19px;margin:0"><b>Use a separately named throttler</b></p><p style="font-size:18px;margin:6px 0 0">Give the login email limiter its own throttler name (separate from ${c('default')}) so per-email limits never tighten the per-IP counter — shown in Lesson 7.7.</p>`,
  '✗ Trap 2: Shared throttler name',
  '✓ Fix 2: Named throttler (7.7)',
)}
${box('Remember corporate &amp; campus NAT', 'Hundreds of legitimate students or bank-branch staff often share <b>one public IP</b>.', 'lam')}`,
  },

  /* 13. Real incident — 23andMe, October 2023 */
  {
    t: 'Real incident — 23andMe, October 2023',
    body: `
${incident23andMe()}
${icards([
  [icoLock, 'Not a system breach', 'Attackers only replayed email/password pairs leaked elsewhere. Only <b>0.1%</b> of users (~14,000) reused a leaked password.'],
  [icoShield, 'Defense in depth', 'Per-IP limits do little against a botnet. You need <b>per-account limits</b>, breached-password checks at signup (Auth 2.4), and <b>MFA</b>.'],
  [icoBlast, 'Watch the multiplier', 'The “DNA Relatives” feature let compromised accounts view relatives&apos; profiles — turning 14,000 logins into <b>6.9 million</b> exposed people.'],
], 3, { fs: 18 })}`,
  },

  /* 14. Exercise (20 min) — Redis ThrottlerStorage */
  {
    t: 'Exercise (20 min): share counters in Redis',
    body: `
<p style="font-size:22px;margin:0">Make two NestJS instances share one rate-limit counter in Redis. The ready-made community package fails to install on Nest 12:</p>
${term(`$ npx npm@11 install @nest-lab/throttler-storage-redis@1.2.0
npm error ERESOLVE unable to resolve dependency tree
npm error Found: @nestjs/common@12.6.0
npm error peer @nestjs/common@"^7.0.0 || ^8.0.0 || ^9.0.0 || ^10.0.0 || ^11.0.0"
  from @nest-lab/throttler-storage-redis@1.2.0`, { sm: true, hl: [2, 3, 4] })}
${box('Your task', 'Implement ' + c('ThrottlerStorage') + ' yourself using ' + c('ioredis') + ': ' + c('increment(key, ttl, limit, blockDuration, name)') + ' must return ' + c('{ totalHits, timeToExpire, isBlocked, timeToBlockExpire }') + '.', 'lam')}
${box('Why not --legacy-peer-deps?', 'A dry run printed ' + c('add @nest-lab/throttler-storage-redis 1.2.0') + ' — and ' + c('removed 3 packages') + ' as a side effect, with nobody having tested it on Nest 12. Twenty lines of your own code are easier to trust and test.', 'do2')}`,
  },

  /* 15. Solution (1/2) — RedisThrottlerStorage implementation */
  {
    t: 'Solution (1/2): implementing RedisThrottlerStorage',
    body: `
${ts(`@Injectable() class RedisThrottlerStorage implements ThrottlerStorage {
  constructor(private readonly redis: Redis) {}
  async increment(key: string, ttl: number, limit: number, blockMs: number, name: string) {
    const k = \`throttle:\${name}:\${key}\`, kb = \`\${k}:block\`;
    const [[, hits], [, pttl], [, bttl]] = (await this.redis.multi()
      .incr(k).pttl(k).pttl(kb).exec()) as [unknown, number][];
    if (pttl < 0) await this.redis.pexpire(k, ttl);          // first hit in window
    let blocked = bttl > 0;
    if (!blocked && hits > limit) { await this.redis.set(kb, '1', 'PX', blockMs); blocked = true; }
    const exp = Math.ceil((pttl > 0 ? pttl : ttl) / 1000);
    const bExp = blocked ? Math.ceil((bttl > 0 ? bttl : blockMs) / 1000) : 0;
    return { totalHits: hits, timeToExpire: exp, isBlocked: blocked, timeToBlockExpire: bExp };
  }
}`, { sm: true, hl: [5, 6, 7, 9] })}
${two(
  box('Atomic INCR prevents races', 'Redis runs ' + c('INCR') + ' atomically inside ' + c('MULTI') + ' — two instances incrementing at the exact same moment can never both read “2”.', 'xanh'),
  box('Milliseconds → seconds', 'Redis ' + c('PTTL') + ' and ' + c('PX') + ' work in milliseconds; ' + c('ThrottlerStorage') + ' returns ' + c('timeToExpire') + ' and ' + c('timeToBlockExpire') + ' in whole seconds.', 'lam'),
)}`,
  },

  /* 16. Solution (2/2) — Wiring & real Redis output */
  {
    t: 'Solution (2/2): wire Redis & verify two instances',
    body: `
${ts(`const redis = new Redis(process.env.REDIS_URL ?? 'redis://127.0.0.1:41703');
@Module({
  imports: [ThrottlerModule.forRoot({
    throttlers: [{ ttl: 60_000, limit: 3 }],
    storage: new RedisThrottlerStorage(redis),
  })],
  controllers: [C], providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
class AppModule {}`, { sm: true, hl: [5] })}
${term(`$ docker run -d --name nst-redis -p 127.0.0.1:41703:6379 redis:7-alpine
$ node dist/b75/bt.js
2 bản, chung Redis, giới hạn 3/phút: 200 200 200 429 429 429 429 429 ⇒ 3 request lọt
khoá trong Redis: throttle:default:17ee23502360586bf240196c2a4fcc2b…
                  throttle:default:17ee23502360586bf240196c2a4fcc2b…:block`, { sm: true, hl: [3, 4] })}
${box('Privacy bonus in the key name', 'Exactly <b>3 requests</b> pass across both instances — and notice the SHA-256 hash: Nest hashes the tracker before storing it, so raw client IPs never sit in Redis.', 'xanh')}`,
  },

  /* 17. On the job + Key terms */
  {
    t: 'On the job & key terms',
    body: `
${steps([
  '<b>Ask DevOps: How many proxies sit in front of the app?</b> → That exact hop count is your ' + c('trust proxy') + '.',
  '<b>How many instances run behind the load balancer?</b> → More than one means shared storage (<b>Redis</b>).',
  '<b>Are users behind a corporate or university NAT?</b> → Pick limits from <b>real traffic logs</b>, not a blog post.',
])}
${bang(['Term', 'Definition'], [
  [c('ThrottlerGuard'), 'Counts requests per tracker key per window; over limit ⇒ 429 + Retry-After.'],
  [c('getTracker'), 'Decides what is counted: client IP by default, or e.g. the login email.'],
  [c('trust proxy'), 'Express setting deciding how req.ip is extracted from X-Forwarded-For.'],
  [c('X-Forwarded-For'), 'Header listing client &amp; proxy IPs; leftmost part is client-controlled.'],
  [c('ThrottlerStorage'), 'Where counters live: in-process Map by default, Redis for multiple instances.'],
  ['Credential stuffing', 'Replaying passwords leaked elsewhere across many IPs (botnets).'],
], { crit: true, co: 17 })}`,
  },

  /* 18. Check yourself (4 interview questions from lesson) */
  {
    t: 'Check yourself — interview questions',
    giua: true,
    body: `
<ol style="font-size:21px">
  <li>How do you rate-limit a NestJS API globally, override one route, and exempt health checks?</li>
  <li>What two things break when you put your NestJS app behind a load balancer with multiple instances?</li>
  <li>Why do per-IP limits fail against credential stuffing — and what stops it?</li>
  <li>What does ${c('X-Forwarded-For')} contain, and which part of it can you trust?</li>
</ol>
${box('Answers',
  '<b>1)</b> ' + c('ThrottlerModule.forRoot') + ' + ' + c('ThrottlerGuard') + ' as ' + c('APP_GUARD') + '; override with ' + c('@Throttle') + ', exempt with ' + c('@SkipThrottle') + '.<br>' +
  '<b>2)</b> Client IP (set ' + c('trust proxy') + ' to hop count, never ' + c('true') + ') and per-process ' + c('Map') + ' counters (move to Redis).<br>' +
  '<b>3)</b> Botnets spread guesses across many IPs; defend with per-account limits, breached-password checks, MFA, and anomaly alerts.<br>' +
  '<b>4)</b> A list of hops; trust <b>only</b> entries appended by proxies you control — counted from the <b>right</b>.', 'xanh')}`,
  },

  /* 19. Summary & next */
  {
    t: 'Summary',
    giua: true,
    body: `
${icards([
  [icoKey, 'Key choice is everything', 'Limits take 3 lines; picking the right key (IP vs email, route scope, named throttler) is the design decision.'],
  [icoProxy, 'Behind nginx: hop count', 'No ' + c('trust proxy') + ' ⇒ shared bucket; ' + c('true') + ' ⇒ forged headers bypass it; exact hop count ⇒ right IP.'],
  [icoServer, 'Share counters in Redis', 'In-memory ' + c('Map') + ' multiplies limits by instance count (6 instead of 3). A 20-line Redis ' + c('ThrottlerStorage') + ' fixes it.'],
  [icoShield, 'Per-email stops botnets', 'Counting per email blocks credential stuffing on one account, with the trade-off of targeted lockout (solved in Auth Lab 10).'],
], 2, { fs: 19 })}
${box('Next &amp; related lessons', '<b>Next:</b> named throttlers &amp; Milestone 7 (Lesson 7.7) · <b>Earlier:</b> NestJS 3.1 (Helmet &amp; CORS) · <b>Go deeper:</b> Authentication 10.1, Lab 10 (anti-stuffing without locking real users) &amp; 11.3 (rate limits with real traffic).', 'lam')}`,
  },
]);
