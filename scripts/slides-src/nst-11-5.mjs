/**
 * nst-11-5 — NestJS · Chapter 11 — Production · Lesson 11.5
 * "Lab: Ship it — compose stack, green CI, zero-downtime restart"
 * Source: ngu-canh/bai-web.html (two API replicas behind nginx & HAProxy, restarted under live autocannon load).
 */
import { lamDeck, sql, ts, js, yml, term, bang, two, cot, box, icards, iconSvg, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-11-5',
  code: 'NEST 11.5',
  title: 'Lab: Ship it — compose stack, green CI, zero-downtime restart',
  sub: 'Two API replicas behind a load balancer, restarted under live load',
};

/* Thin-stroke 24×24 SVG icons (single accent colour) */
const icoStack = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/>', '#336791');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>', '#2f7d4f');
const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#e08a1e');
const icoGauge = iconSvg('<path d="M12 20a8 8 0 1 1 8-8"/><path d="M12 12l4-4"/><circle cx="12" cy="12" r="1.5"/>', '#b85a2b');
const icoRoll = iconSvg('<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.5 9a9 9 0 0 1 14.8-3.4L23 10M1 14l4.7 4.4A9 9 0 0 0 20.5 15"/>', '#336791');
const icoPulse = iconSvg('<polyline points="2 12 6 12 9 4 15 20 18 12 22 12"/>', '#2f7d4f');
const icoRepeat = iconSvg('<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>', '#e08a1e');
const icoPlug = iconSvg('<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a6 6 0 0 1-12 0V8z"/>', '#b85a2b');

/* SVG 1 (Slide 3): Everyday analogy — two supermarket checkout lanes */
const checkoutSvg = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs>
    <marker id="ag" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ab" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="98" width="146" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="83" y="140" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Shoppers</text>
  <text x="83" y="168" text-anchor="middle" font-size="16" fill="#555">live requests</text>
  <line x1="156" y1="146" x2="196" y2="146" stroke="#336791" stroke-width="3.5" marker-end="url(#ab)"/>
  <rect x="200" y="92" width="152" height="108" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="276" y="136" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Floor guide</text>
  <text x="276" y="164" text-anchor="middle" font-size="16" fill="#555">= load balancer</text>
  <text x="276" y="186" text-anchor="middle" font-size="16" fill="#555">picks open lane</text>
  <line x1="352" y1="122" x2="404" y2="76" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 5"/>
  <text x="410" y="82" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">✕</text>
  <line x1="352" y1="170" x2="412" y2="216" stroke="#2f7d4f" stroke-width="4" marker-end="url(#ag)"/>
  <rect x="424" y="14" width="676" height="122" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="424" y="14" width="14" height="122" rx="4" fill="#c0392b"/>
  <text x="454" y="48" font-size="18" font-weight="800" fill="#a52a1d">Barrier up (503 /health/ready)</text>
  <text x="454" y="78" font-size="17" fill="#404040">Finishes the last shopper calmly</text>
  <text x="454" y="108" font-size="16" fill="#555">Sends Connection: close to drain</text>
  <rect x="794" y="28" width="290" height="94" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="939" y="66" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Lane 1 · api1</text>
  <text x="939" y="98" text-anchor="middle" font-size="16" fill="#555">drains → restarts → rejoins</text>
  <rect x="424" y="156" width="676" height="122" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="424" y="156" width="14" height="122" rx="4" fill="#2f7d4f"/>
  <text x="454" y="190" font-size="18" font-weight="800" fill="#1f6b40">Lane open (200 /health/ready)</text>
  <text x="454" y="220" font-size="17" fill="#404040">Takes all newly arriving traffic</text>
  <text x="454" y="250" font-size="16" fill="#555">Zero customers turned away</text>
  <rect x="794" y="170" width="290" height="94" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="939" y="208" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Lane 2 · api2</text>
  <text x="939" y="240" text-anchor="middle" font-size="16" fill="#555">serves all traffic smoothly</text>
</svg>`;

/* SVG 2 (Slide 4): Compose stack architecture & dependency startup order */
const stackSvg = () => `<svg viewBox="0 0 1110 318" width="1110" height="318" font-family="Arial">
  <defs>
    <marker id="sa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="sm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="8" y="14" width="196" height="110" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="106" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">db</text>
  <text x="106" y="76" text-anchor="middle" font-size="17" fill="#404040">postgres:16</text>
  <text x="106" y="104" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">pg_isready</text>
  <rect x="8" y="160" width="196" height="110" rx="10" fill="#fdf0ee" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="106" y="194" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">redis</text>
  <text x="106" y="222" text-anchor="middle" font-size="17" fill="#404040">redis:7-alpine</text>
  <text x="106" y="250" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">redis-cli ping</text>
  <line x1="204" y1="69" x2="258" y2="69" stroke="#b85a2b" stroke-width="3" marker-end="url(#sa)"/>
  <text x="231" y="56" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">ok</text>
  <rect x="264" y="14" width="182" height="110" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="355" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">migrate</text>
  <text x="355" y="76" text-anchor="middle" font-size="17" fill="#404040">runs once</text>
  <text x="355" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">exits 0</text>
  <path d="M446,69 L472,69 M472,34 L472,226" fill="none" stroke="#e08a1e" stroke-width="3"/>
  <line x1="472" y1="34" x2="532" y2="34" stroke="#e08a1e" stroke-width="3" marker-end="url(#sm)"/>
  <line x1="472" y1="130" x2="532" y2="130" stroke="#e08a1e" stroke-width="3" marker-end="url(#sm)"/>
  <line x1="472" y1="226" x2="532" y2="226" stroke="#e08a1e" stroke-width="3" marker-end="url(#sm)"/>
  <path d="M204,215 L496,215 M496,64 L496,256" fill="none" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <line x1="496" y1="64" x2="532" y2="64" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#sa)"/>
  <line x1="496" y1="160" x2="532" y2="160" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#sa)"/>
  <line x1="496" y1="256" x2="532" y2="256" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#sa)"/>
  <text x="355" y="204" text-anchor="middle" font-size="16" fill="#666">redis healthy</text>
  <rect x="538" y="8" width="232" height="82" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="654" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">api1 :3000</text>
  <text x="654" y="70" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">/health/ready</text>
  <rect x="538" y="104" width="232" height="82" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="654" y="138" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">api2 :3000</text>
  <text x="654" y="166" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">/health/ready</text>
  <rect x="538" y="200" width="232" height="82" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="654" y="234" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">worker</text>
  <text x="654" y="262" text-anchor="middle" font-size="16" fill="#555">dist/main-worker.js</text>
  <path d="M770,49 L842,54" stroke="#b85a2b" stroke-width="3" marker-end="url(#sa)"/>
  <path d="M770,145 L842,96" stroke="#b85a2b" stroke-width="3" marker-end="url(#sa)"/>
  <path d="M770,49 L842,182" stroke="#b85a2b" stroke-width="3" marker-end="url(#sa)"/>
  <path d="M770,145 L842,224" stroke="#b85a2b" stroke-width="3" marker-end="url(#sa)"/>
  <rect x="848" y="22" width="254" height="106" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="975" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">lb · nginx 1.29</text>
  <text x="975" y="82" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">127.0.0.1:42150</text>
  <text x="975" y="108" text-anchor="middle" font-size="16" fill="#666">passive checks</text>
  <rect x="848" y="150" width="254" height="106" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="975" y="182" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">lbh · HAProxy 3.2</text>
  <text x="975" y="210" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">127.0.0.1:42151</text>
  <text x="975" y="236" text-anchor="middle" font-size="16" fill="#1f6b40">active /health/ready</text>
  <text x="106" y="308" text-anchor="middle" font-size="16" font-weight="700" fill="#666">1. Data stores</text>
  <text x="355" y="308" text-anchor="middle" font-size="16" font-weight="700" fill="#666">2. Migration</text>
  <text x="654" y="308" text-anchor="middle" font-size="16" font-weight="700" fill="#666">3. App containers</text>
  <text x="975" y="308" text-anchor="middle" font-size="16" font-weight="700" fill="#666">4. Load balancers</text>
</svg>`;

/* SVG 3 (Slide 6): Load test experiment timeline */
const loadTimelineSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs><marker id="lt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="130" y="8" width="820" height="32" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="540" y="30" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">20 concurrent connections: GET /rooms (200) or POST /auth/refresh (401)</text>
  <line x1="60" y1="86" x2="1040" y2="86" stroke="#b85a2b" stroke-width="4" marker-end="url(#lt)"/>
  <circle cx="150" cy="86" r="11" fill="#336791" stroke="#fff" stroke-width="3"/>
  <text x="150" y="66" text-anchor="middle" font-size="18" font-weight="800" fill="#336791">t = 0 s</text>
  <text x="150" y="122" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">autocannon starts</text>
  <text x="150" y="148" text-anchor="middle" font-size="16" fill="#666">steady load via LB</text>
  <circle cx="515" cy="86" r="11" fill="#e08a1e" stroke="#fff" stroke-width="3"/>
  <text x="515" y="66" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">t = 3 s</text>
  <text x="515" y="122" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">spawn restart cmd</text>
  <text x="515" y="148" text-anchor="middle" font-size="16" fill="#666">restart / recreate api1, api2</text>
  <circle cx="920" cy="86" r="11" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <text x="920" y="66" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">t = N s</text>
  <text x="920" y="122" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">print scorecard</text>
  <text x="920" y="148" text-anchor="middle" font-size="16" fill="#666">status counts + errors + p99</text>
</svg>`;

/* SVG 4 (Slide 7): Finding 1 — Per-replica RAM vs shared Redis throttler */
const rateLimitSvg = () => `<svg viewBox="0 0 1110 244" width="1110" height="244" font-family="Arial">
  <defs><marker id="rl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <rect x="8" y="8" width="530" height="228" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="273" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Default: in-memory per replica</text>
  <rect x="26" y="96" width="88" height="56" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="70" y="130" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Client</text>
  <line x1="114" y1="124" x2="148" y2="124" stroke="#404040" stroke-width="2.5" marker-end="url(#rl)"/>
  <rect x="152" y="96" width="68" height="56" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="186" y="130" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">LB</text>
  <line x1="220" y1="114" x2="274" y2="86" stroke="#404040" stroke-width="2.5" marker-end="url(#rl)"/>
  <line x1="220" y1="134" x2="274" y2="162" stroke="#404040" stroke-width="2.5" marker-end="url(#rl)"/>
  <rect x="280" y="56" width="236" height="58" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="398" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">api1 RAM</text>
  <text x="398" y="104" text-anchor="middle" font-size="16" fill="#a52a1d">100 req / min</text>
  <rect x="280" y="134" width="236" height="58" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="398" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">api2 RAM</text>
  <text x="398" y="182" text-anchor="middle" font-size="16" fill="#a52a1d">100 req / min</text>
  <text x="273" y="222" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">199 passed instead of 100</text>
  <rect x="572" y="8" width="530" height="228" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Milestone 11.6: shared Redis store</text>
  <rect x="590" y="96" width="88" height="56" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="634" y="130" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Client</text>
  <line x1="678" y1="114" x2="722" y2="86" stroke="#404040" stroke-width="2.5" marker-end="url(#rl)"/>
  <line x1="678" y1="134" x2="722" y2="162" stroke="#404040" stroke-width="2.5" marker-end="url(#rl)"/>
  <rect x="728" y="58" width="114" height="52" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="785" y="90" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">api1</text>
  <rect x="728" y="138" width="114" height="52" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="785" y="170" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">api2</text>
  <line x1="842" y1="84" x2="892" y2="112" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#rl)"/>
  <line x1="842" y1="164" x2="892" y2="136" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#rl)"/>
  <rect x="898" y="78" width="184" height="92" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="990" y="116" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Redis</text>
  <text x="990" y="146" text-anchor="middle" font-size="16" fill="#404040">100 / min total</text>
  <text x="837" y="222" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Request 101 → 429 on any replica</text>
</svg>`;

/* SVG 5 (Slide 8): Finding 2 — nginx cached dead IP vs Docker DNS resolve */
const staleIpSvg = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <defs>
    <marker id="sr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="sg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="sb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="8" y="8" width="530" height="226" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="273" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Old nginx.conf — DNS resolved ONCE</text>
  <rect x="28" y="88" width="128" height="72" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="92" y="120" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">nginx</text>
  <text x="92" y="146" text-anchor="middle" font-size="16" fill="#555">stale IP</text>
  <line x1="156" y1="110" x2="226" y2="86" stroke="#c0392b" stroke-width="3.5" marker-end="url(#sr)"/>
  <rect x="234" y="56" width="282" height="58" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="375" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">old api1 IP (gone)</text>
  <text x="375" y="106" text-anchor="middle" font-size="16" fill="#c0392b">→ 502 Bad Gateway</text>
  <rect x="234" y="132" width="282" height="56" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2" opacity=".7"/>
  <text x="375" y="166" text-anchor="middle" font-size="17" fill="#555">new api1 IP (never reached)</text>
  <text x="273" y="220" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">1,461,332 × 502 in 30 s</text>
  <rect x="572" y="8" width="530" height="226" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Fixed: resolver + zone + resolve</text>
  <rect x="592" y="88" width="128" height="72" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="656" y="120" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">nginx</text>
  <text x="656" y="146" text-anchor="middle" font-size="16" fill="#555">re-queries</text>
  <line x1="720" y1="108" x2="784" y2="86" stroke="#336791" stroke-width="3" marker-end="url(#sb)"/>
  <rect x="792" y="56" width="288" height="56" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="936" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Docker DNS 127.0.0.11</text>
  <text x="936" y="104" text-anchor="middle" font-size="16" fill="#555">valid=2s (nginx ≥ 1.27.3)</text>
  <line x1="720" y1="138" x2="784" y2="160" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#sg)"/>
  <rect x="792" y="132" width="288" height="56" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="936" y="166" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">new api1 IP → 200 OK</text>
  <text x="837" y="220" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">New IP picked up within 2 s</text>
</svg>`;

/* SVG 6 (Slide 10): Finding 3 — Keep-alive blocks shutdown vs Connection: close */
const keepAliveSvg = () => `<svg viewBox="0 0 1110 216" width="1110" height="216" font-family="Arial">
  <defs>
    <marker id="kr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="kg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="6" width="530" height="204" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="273" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Before: keep-alive stays busy (15.0 s)</text>
  <rect x="28" y="62" width="142" height="76" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="99" y="96" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">nginx</text>
  <text x="99" y="122" text-anchor="middle" font-size="16" fill="#555">keepalive 16</text>
  <line x1="170" y1="86" x2="322" y2="86" stroke="#c0392b" stroke-width="3" marker-end="url(#kr)"/>
  <text x="248" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">reuses TCP</text>
  <line x1="326" y1="118" x2="176" y2="118" stroke="#c0392b" stroke-width="3" marker-end="url(#kr)"/>
  <text x="248" y="140" text-anchor="middle" font-size="16" fill="#555">never idle!</text>
  <rect x="330" y="62" width="188" height="76" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="424" y="96" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">api1 (SIGTERM)</text>
  <text x="424" y="122" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">server.close()</text>
  <text x="273" y="188" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Waits until load stops — or SIGKILL at 20 s</text>
  <rect x="572" y="6" width="530" height="204" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">After TatEm: Connection: close (3.3 s)</text>
  <rect x="592" y="62" width="142" height="76" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="663" y="96" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">nginx</text>
  <text x="663" y="122" text-anchor="middle" font-size="16" fill="#555">drops socket</text>
  <line x1="890" y1="100" x2="740" y2="100" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#kg)"/>
  <text x="815" y="88" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Connection: close</text>
  <text x="815" y="124" text-anchor="middle" font-size="16" fill="#555">on every response</text>
  <rect x="894" y="62" width="188" height="76" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="988" y="96" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">api1 (SIGTERM)</text>
  <text x="988" y="122" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">dangTat = true</text>
  <text x="837" y="188" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">All sockets close during grace → ExitCode 0</text>
</svg>`;

/* SVG 7 (Slide 13): Passive (nginx OSS) vs Active (HAProxy) health checks */
const passiveVsActiveSvg = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <defs>
    <marker id="pa1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="pa2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="8" width="530" height="290" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="273" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Passive check — nginx OSS</text>
  <rect x="26" y="66" width="124" height="58" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="88" y="101" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">POST req</text>
  <line x1="150" y1="95" x2="188" y2="95" stroke="#b85a2b" stroke-width="3" marker-end="url(#pa1)"/>
  <rect x="194" y="66" width="114" height="58" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="251" y="101" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">nginx</text>
  <line x1="308" y1="95" x2="352" y2="95" stroke="#c0392b" stroke-width="3" marker-end="url(#pa1)"/>
  <rect x="358" y="66" width="160" height="58" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="438" y="92" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">api1</text>
  <text x="438" y="114" text-anchor="middle" font-size="16" fill="#a52a1d">stopping!</text>
  <rect x="26" y="142" width="492" height="36" rx="8" fill="#fdf0ee" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="272" y="166" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">✗ Never polls /health/ready</text>
  <text x="32" y="210" font-size="18" fill="#404040">1. Learns api1 is down only after a live request fails</text>
  <text x="32" y="242" font-size="18" fill="#404040">2. Refuses to retry a sent POST (not idempotent)</text>
  <text x="32" y="276" font-size="18" font-weight="800" fill="#a52a1d">3. Result: 7–10 × 502 (grace 3s) · 20–21 (grace 0)</text>
  <rect x="572" y="8" width="530" height="290" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Active check — HAProxy 3.2</text>
  <rect x="590" y="66" width="124" height="58" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="652" y="101" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">POST req</text>
  <line x1="714" y1="95" x2="752" y2="95" stroke="#2f7d4f" stroke-width="3" marker-end="url(#pa2)"/>
  <rect x="758" y="66" width="114" height="58" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="815" y="101" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">HAProxy</text>
  <line x1="872" y1="95" x2="916" y2="95" stroke="#2f7d4f" stroke-width="3" marker-end="url(#pa2)"/>
  <rect x="922" y="66" width="160" height="58" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1002" y="92" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">api2</text>
  <text x="1002" y="114" text-anchor="middle" font-size="16" fill="#1f6b40">healthy (200)</text>
  <rect x="590" y="142" width="492" height="36" rx="8" fill="#e6f5ec" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="836" y="166" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">✓ Polls GET /health/ready every 1 s → 503 → DOWN</text>
  <text x="596" y="210" font-size="18" fill="#404040">1. Sees 503 shutting_down within 1 s, removes api1</text>
  <text x="596" y="242" font-size="18" fill="#404040">2. retries 2 + option redispatch cover connect resets</text>
  <text x="596" y="276" font-size="18" font-weight="800" fill="#1f6b40">3. Result: 0 × 502 (both grace 3000 and grace 0)</text>
</svg>`;

/* SVG 8 (Slide 16): Finding 4 — Two DI tokens pointing to the same shutdown hook */
const doubleHookSvg = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <defs>
    <marker id="dh1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="dh2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="dh3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="10" width="320" height="182" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="168" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Nest DI Container</text>
  <rect x="28" y="56" width="280" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="168" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">Token 1: StorageClass</text>
  <rect x="28" y="122" width="280" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="168" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">Token 2: ThrottlerStorage</text>
  <line x1="308" y1="80" x2="404" y2="92" stroke="#336791" stroke-width="3" marker-end="url(#dh1)"/>
  <line x1="308" y1="146" x2="404" y2="114" stroke="#336791" stroke-width="3" marker-end="url(#dh1)"/>
  <rect x="410" y="48" width="276" height="106" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="548" y="86" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Same singleton</text>
  <text x="548" y="114" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">onApplicationShutdown()</text>
  <text x="548" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">called TWICE concurrently</text>
  <line x1="686" y1="82" x2="808" y2="82" stroke="#2f7d4f" stroke-width="3" marker-end="url(#dh2)"/>
  <text x="747" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1st quit()</text>
  <line x1="686" y1="122" x2="808" y2="122" stroke="#c0392b" stroke-width="3" marker-end="url(#dh3)"/>
  <text x="747" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">2nd quit()</text>
  <rect x="814" y="44" width="286" height="114" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="957" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">ioredis socket</text>
  <text x="957" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Error: Connection is closed.</text>
  <text x="957" y="140" text-anchor="middle" font-size="16" fill="#555">logged on every shutdown</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 11 — Production', bai: '11.5' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Lab: Ship it — compose stack,<br>green CI &amp; zero-downtime restart',
    sub: 'Two API replicas behind a load balancer,<br>restarted under live load until nothing is dropped.',
  },

  /* 2. Pass criteria */
  {
    t: 'Pass criteria: what “ship-ready” means',
    body: `
<p style="margin:0;font-size:22px">This lab joins Lessons 11.1–11.3 (image, health endpoints, CI e2e) and tests the whole stack under live load:</p>
${icards([
  [icoStack, 'Healthy Compose stack', `${c('docker compose up -d --build --wait')} turns every service healthy; ${c('migrate')} exits 0 before any API starts.`],
  [icoShield, 'Lean non-root image + CI', `Runtime image under <b>200 MB</b> to pull, runs as ${c('node')} (11.1: <b>106 MB</b>, uid <b>1000</b>), CI e2e green.`],
  [icoLock, 'Hidden /health/* endpoints', `${c('/health/*')} is reachable only on the internal network — the load balancer returns <b>404</b> externally.`],
  [icoGauge, 'One shared rate limit', `Rate limit is <b>one budget</b> for the whole API, never duplicated per API replica.`],
], 2, { fs: 18 })}
${box('Criterion 5 — The hard one', 'Restart API replicas <b>one at a time under constant load</b>: <b>0 failed GET requests</b> — and explain every POST failure. Every finding in this deck came from running it for real.', 'xanh')}`,
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example first: two checkout lanes',
    body: `
${checkoutSvg()}
<p style="font-size:22px;margin:0">Closing a busy checkout lane cleanly takes <b>three things at once</b>: stop sending new shoppers in, let the current shopper finish, and route everyone else to the open lane.</p>
${two(
  box('In a NestJS stack', 'Two API containers (<code class="i">api1</code>, <code class="i">api2</code>) behind a load balancer give you two lanes — so you can restart one while traffic keeps flowing.', 'lam'),
  box('What usually surprises teams', 'Putting two containers behind nginx is <b>not enough</b>. Stale DNS, keep-alive sockets, passive checks, and memory counters all break under real load.', '')
)}`,
  },

  /* 4. The stack architecture */
  {
    t: 'The production stack & startup order',
    body: `
${stackSvg()}
${two(
  box('Order enforced by conditions, not hope', `<code class="i">migrate</code> waits for a healthy DB and must <b>complete successfully</b>; APIs and worker wait for <code class="i">migrate</code> + healthy <code class="i">redis</code>; both load balancers wait for healthy APIs.`, 'lam'),
  box('Same image, no secrets in YAML', `<code class="i">worker</code> reuses the API image with <code class="i">command: [node, dist/main-worker.js]</code>. <code class="i">JWT_SECRET</code> is required from <code class="i">.env</code>, never committed in <code class="i">compose.yaml</code>.`, 'xanh')
)}`,
  },

  /* 5. compose.yaml & real boot output */
  {
    t: 'Inside compose.yaml & real startup output',
    body: `
${yml(`x-app: &app
  stop_grace_period: 20s            # > SHUTDOWN_GRACE_MS + longest request
  depends_on:
    migrate: { condition: service_completed_successfully }
    redis:   { condition: service_healthy }
api1: &api
  <<: *app
  environment:
    <<: *env
    SHUTDOWN_GRACE_MS: \${GRACE:-3000}
  healthcheck: { test: [CMD, wget, -qO-, http://127.0.0.1:3000/health/ready], interval: 2s }
api2: *api`, { sm: true, hl: [2, 4, 10, 11] })}
${term(` Container nst-lb-db-1 Healthy
 Container nst-lb-migrate-1 Exited
 Container nst-lb-api1-1 Healthy
 Container nst-lb-api2-1 Healthy
docker compose up -d --build --wait --wait-timeout 180  0.24s user 0.09s system 1% cpu 25.470 total`, { sm: true, hl: [2, 5], title: 'docker compose up -d --build --wait' })}
<p class="nho" style="margin:0">Note: <code class="i">environment</code> uses block YAML style because <code class="i">\${...}</code> inside inline <code class="i">{ ... }</code> breaks YAML. Full output also shows <code class="i">redis</code>, <code class="i">worker</code>, and <code class="i">lb</code> Healthy.</p>`,
  },

  /* 6. Load generator k115.mjs */
  {
    t: 'Measuring under load: k115.mjs',
    body: `
${loadTimelineSvg()}
${js(`const post = process.env.POST === '1';
const inst = autocannon({
  url: 'http://127.0.0.1:' + (process.env.CONG ?? 42150) + (post ? '/auth/refresh' : '/rooms'),
  connections: 20, duration: Number(giay),
  ...(post ? { method: 'POST', headers: { 'content-type': 'application/json' },
               body: JSON.stringify({ refreshToken: 'x'.repeat(43) }) } : {}),
});
inst.on('response', (_c, status) => { ma[status] = (ma[status] ?? 0) + 1; });
setTimeout(() => spawn('bash', ['-c', lenh.join(' ')]), 3000);`, { sm: true, hl: [3, 9] })}
${box('Why POST /auth/refresh with an invalid token?', 'It returns a cheap <b>401</b> (fast to measure at high RPS) and is <b>non-idempotent</b> — so nginx will not silently retry it on the other replica.', 'lam')}`,
  },

  /* 7. Finding 1: per-replica rate limit */
  {
    t: 'Finding 1: two replicas, two rate limits',
    body: `
${rateLimitSvg()}
${term(`lệnh xong sau 0.0 s (mã 0)
tổng 46129 request trong 8 s · theo mã: {"200":199,"429":45930} · lỗi kết nối/timeout: 0 … p99 19 ms`, { sm: true, hl: [2], title: 'k115.mjs — RATE_LIMIT_PER_MIN=100' })}
${two(
  box('Why 199 passed instead of 100', `${c('@nestjs/throttler')} counts in each process’s memory by default — so <b>each replica</b> gave the client its own 100/min.`, 'do2'),
  box('Fix (Milestone 11.6)', `Move throttler storage to <b>Redis</b> and prove request <b>101</b> gets 429 regardless of which replica receives it. (For restart tests below, rate limit is raised.)`, 'xanh')
)}`,
  },

  /* 8. Finding 2: nginx remembers dead IP addresses */
  {
    t: 'Finding 2: nginx remembers dead IP addresses',
    body: `
${staleIpSvg()}
${term(`## lần lượt từng bản (force-recreate), nginx.conf cũ
tổng 1473013 request trong 30 s · theo mã: {"200":11681,"502":1461332} · … · p99 32 ms
lệnh xong sau 35.2 s (mã 0)`, { sm: true, hl: [2], title: 'k115.mjs — old nginx.conf + --force-recreate' })}
${box('Why --force-recreate caused 1.46 million 502s', `Recreating a container assigns a <b>new Docker IP</b>. Classic nginx resolves ${c('api1')}/${c('api2')} <b>once at startup</b> and keeps forwarding to the dead IP until nginx itself restarts.`, 'do2')}`,
  },

  /* 9. Fixing nginx.conf */
  {
    t: 'Fixing nginx: resolver, zone, resolve & hiding /health/',
    body: `
${sql(`resolver 127.0.0.11 valid=2s ipv6=off;         # Docker internal DNS
upstream api {
  zone api 64k;                                # shared memory required by resolve
  server api1:3000 resolve max_fails=1 fail_timeout=5s;
  server api2:3000 resolve max_fails=1 fail_timeout=5s;
  keepalive 16;
}
location /health/ { return 404; }              # inside server { listen 80; }
location / {
  proxy_pass http://api;
  proxy_http_version 1.1;
  proxy_set_header Connection $ket_noi;        # "" keep-alive, "upgrade" WS
  proxy_next_upstream error timeout http_502 http_503;
}`, { lang: 'nginx', sm: true, hl: [1, 3, 4, 5, 8, 13] })}
${two(
  box('Dynamic DNS (nginx OSS ≥ 1.27.3)', `${c('resolver 127.0.0.11 valid=2s')} + ${c('zone')} + ${c('resolve')} tells nginx to re-query Docker DNS every 2 s and adopt new container IPs automatically.`, 'xanh'),
  box('Security + failover', `${c('location /health/ { return 404; }')} blocks public access to health details. ${c('proxy_next_upstream')} retries safe requests on the healthy replica.`, 'lam')
)}`,
  },

  /* 10. Finding 3: shutdown waits forever under load */
  {
    t: 'Finding 3: shutdown waits forever under load',
    body: `
${keepAliveSvg()}
${term(`# Before TatEm — docker compose stop api1 under 15 s load
tổng 36436 request trong 15 s · theo mã: {"200":36436} · lỗi kết nối/timeout: 0 (0 timeout) · p99 25 ms
stop api1 dưới tải: 15.021393794 s, ExitCode=0
# After TatEm — Connection: close sent on every response during shutdown
stop api1 dưới tải: 3.329223134 s, ExitCode=0
tổng 29257 request trong 15 s · theo mã: {"200":29257} · lỗi kết nối/timeout: 0 (0 timeout) · p99 27 ms`, { sm: true, hl: [3, 5], title: 'docker compose stop api1 under live load' })}
${box('Why it waited 15.0 s — exactly until the load stopped', `${c('server.close()')} waits for open sockets, and nginx’s ${c('keepalive')} pool never goes idle under steady traffic. Under longer load, Docker hits ${c('stop_grace_period: 20s')} and sends <b>SIGKILL</b>, cutting requests in flight.`, 'do2')}`,
  },

  /* 11. The fix: TatEm middleware */
  {
    t: 'The fix: TatEm middleware on onModuleDestroy',
    body: `
${flow([
  { t: '1. SIGTERM', s: 'Docker stops api1', mau: '#c0392b' },
  { t: '2. onModuleDestroy', s: 'dangTat = true', mau: '#e08a1e' },
  { t: '3. Close header', s: 'Connection: close', mau: '#336791' },
  { t: '4. Clean exit', s: 'grace → 3.3 s exit', mau: '#2f7d4f' },
], { h: 126, fs: 21 })}
${ts(`import { Injectable, OnModuleDestroy } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

@Injectable()
export class TatEm implements OnModuleDestroy {
  dangTat = false;
  onModuleDestroy() { this.dangTat = true; }
  middleware = (_req: Request, res: Response, next: NextFunction) => {
    if (this.dangTat) res.setHeader('Connection', 'close');
    next();
  };
}`, { sm: true, hl: [7, 9] })}
${box('Why onModuleDestroy?', `It is the <b>first hook</b> called by ${c('app.close()')} — running <b>before</b> Terminus waits for ${c('SHUTDOWN_GRACE_MS')} in ${c('beforeApplicationShutdown')}, so nginx drops every pooled socket one by one during the grace window.`, 'xanh')}`,
  },

  /* 12. Restart experiments: both vs rolling, GET vs POST */
  {
    t: 'Restart experiments: GET vs POST on nginx',
    body: `
${term(`## X — docker compose restart api1 api2
tổng 345531 request trong 20 s · theo mã: {"200":41968,"502":303563} · lỗi kết nối/timeout: 0 · p99 151 ms
## Y — one at a time, GET, SHUTDOWN_GRACE_MS=3000  (Z grace 0: {"200":67742})
tổng 81211 request trong 30 s · theo mã: {"200":81211} · lỗi kết nối/timeout: 0 (0 timeout) · p99 47 ms
## nginx, POST, grace 3000 (2 runs)  vs  grace 0 (2 runs)
tổng 67543 request trong 30 s · theo mã: {"401":67536,"502":7} · … · p99 43 ms   (run 2: 10 × 502)
tổng 76390 request trong 30 s · theo mã: {"401":76370,"502":20} · … · p99 42 ms  (run 2: 21 × 502)`, { sm: true, hl: [2, 6, 7], title: 'k115.mjs — nginx experiments (real runs)' })}
${bang(['Experiment', 'Result', 'Why'], [
  ['X · Restart both at once', '<span class="do">303,563 × 502</span> / 345,531', 'Outage — no healthy replica left'],
  ['Y/Z · Rolling GET (grace 3s / 0)', '<span class="xanh">0 errors</span> (81k / 67k ok)', 'GET is idempotent → nginx retries on api2'],
  ['Rolling POST via nginx (3s / 0)', '<span class="do">7–10 / 20–21 × 502</span>', 'nginx never polls /health/ready &amp; won’t retry POST'],
], { crit: true, co: 19 })}
${box('Key takeaway', 'Grace 3000 ms cut POST errors roughly in half, but nginx OSS still kept picking the shutting-down replica until a live request failed.', 'lam')}`,
  },

  /* 13. Passive vs active health checks */
  {
    t: 'Passive vs active checks: nginx OSS vs HAProxy',
    body: `
${passiveVsActiveSvg()}
${two(
  box('Why nginx OSS dropped POSTs', `nginx OSS only does <b>passive</b> checks — it discovers ${c('api1')} is gone when a real request hits a closed socket. By RFC rules, it will not resend a POST that already left.`, ''),
  box('Why HAProxy (and K8s) dropped 0', `HAProxy polls ${c('GET /health/ready')} every 1 s. The instant ${c('api1')} returns <b>503 shutting_down</b>, HAProxy removes it from rotation before new POSTs are sent there.`, 'xanh')
)}`,
  },

  /* 14. HAProxy config + zero-error POST proof */
  {
    t: 'HAProxy config & zero-error POST proof',
    body: `
${term(`defaults
  retries 2
  option redispatch
frontend vao
  http-request deny deny_status 404 if { path_beg /health/ }
backend api
  option httpchk GET /health/ready
  http-check expect status 200
  default-server check inter 1s fall 1 rise 2 resolvers docker init-addr none`, { sm: true, hl: [2, 3, 5, 7, 9], title: 'lb/haproxy.cfg (key directives)' })}
${term(`tổng 57678 request trong 30 s · theo mã: {"401":57678} · lỗi kết nối/timeout: 0 (0 timeout) · p99 31 ms
tổng 69596 request trong 30 s · theo mã: {"401":69596} · lỗi kết nối/timeout: 0 (0 timeout) · p99 22 ms
[WARNING] (8) : Server api/api1 is DOWN, reason: Layer7 wrong status, code: 503 … 1 active
[WARNING] (8) : Server api/api1 is UP, reason: Layer7 check passed, code: 200 … 2 active`, { sm: true, hl: [1, 2, 3], title: 'HAProxy POST runs (grace 3000 & 0) + readiness logs' })}
${box('Honest reading', `Even grace 0 had <b>0 errors</b> here because ${c('retries')} + ${c('redispatch')} covered connect failures. The grace period is what keeps readiness-based LBs (HAProxy, Kubernetes Services) safe when slow requests or slow probes are involved.`, 'lam')}`,
  },

  /* 15. Full scorecard of all 6 experiments */
  {
    t: 'All six experiments at a glance',
    body: `
${bang(['Scenario (live load during restart)', 'Measured result'], [
  ['Both replicas restarted at once', '<span class="do">303,563 × 502</span> out of 345,531'],
  ['One at a time, old nginx.conf (names resolved once)', '<span class="do">1,461,332 × 502</span> — nginx kept the dead IP'],
  ['One at a time, <code class="i">resolve</code>, GET, grace 3000 / 0', '<span class="xanh">0 errors / 0 errors</span> (nginx retries GET)'],
  ['One at a time, nginx, POST, grace 3000 / 0', '<span class="do">7 and 10 × 502</span> / <span class="do">20 and 21 × 502</span>'],
  ['One at a time, HAProxy (readiness every 1 s), POST, 3000 / 0', '<span class="xanh">0 / 0</span> (57,678 &amp; 69,596 ok)'],
  ['<code class="i">docker compose stop api1</code> under load, before / after <code class="i">TatEm</code>', '<b>15.0 s → 3.3 s</b>, both ExitCode 0'],
], { crit: true, co: 19 })}
${two(
  box('Biggest engineering lesson', '<b>Four real bugs</b> (rate limit, stale IP, keep-alive hang, duplicate hook) were found only by running load under restart — not by reading code.', 'lam'),
  box('Zero-downtime formula', 'Rolling one-at-a-time + dynamic DNS + <code class="i">Connection: close</code> + active readiness probe.', 'xanh')
)}`,
  },

  /* 16. Finding 4: shutdown hook ran twice */
  {
    t: 'Finding 4: a shutdown hook that ran twice',
    body: `
${doubleHookSvg()}
${term(`GOI onApplicationShutdown, redis.status = ready
GOI onApplicationShutdown, redis.status = ready
{"level":50,"context":"Error: Connection is closed.\\n  at close (…/ioredis/…/event_handler.js:214:25)…
 "err":{"type":"Error","message":"Connection is closed."},"msg":"Connection is closed."}`, { sm: true, hl: [1, 2, 4], title: 'Shutdown log — Redis throttler storage' })}
${two(
  box('Why it happened', `The same storage instance was registered under <b>two DI tokens</b> — its class and ${c('ThrottlerStorage')} via ${c('ThrottlerModule.forRootAsync')} — so Nest ran ${c('onApplicationShutdown')} twice in parallel.`, 'do2'),
  box('Fix: idempotent hooks', 'Always make shutdown hooks safe to call more than once. Milestone 11.6 stores and returns the <b>first close promise</b> on repeat calls.', 'xanh')
)}`,
  },

  /* 17. Pitfall: non_idempotent vs idempotency keys + On the job */
  {
    t: 'Pitfall: non_idempotent retries — and on the job',
    body: `
${vsd(
  `<p style="font-size:20px;margin:0">Adding ${c('proxy_next_upstream ... non_idempotent')}</p>
<ul style="font-size:19px;margin-top:8px">
<li>Tells nginx to resend a timed-out or reset ${c('POST /bookings')} to ${c('api2')}.</li>
<li>${c('api1')} may already have <b>committed the booking</b> before the reset.</li>
<li>Result: <b>duplicate bookings</b> or a confusing <b>409 Conflict</b>.</li>
</ul>`,
  `<p style="font-size:20px;margin:0">Active readiness + API <b>idempotency key</b></p>
<ul style="font-size:19px;margin-top:8px">
<li>Let HAProxy / Kubernetes stop routing to draining replicas via ${c('/health/ready')}.</li>
<li>For safe write retries, store an <b>idempotency key</b> in the API and return the first result on repeat — never a proxy flag.</li>
</ul>`,
  '✗ Wrong — blind proxy retry on POST',
  '✓ Right — readiness + idempotency key'
)}
${box('💼 On the job — stop deploying at midnight', '“Deploy at night so nobody notices the errors” is a common small-team habit. With these numbers you can propose a better default: <b>one replica at a time</b>, readiness-based LB, <code class="i">Connection: close</code> on shutdown, a health-waiting deploy script — and attach a <b>five-minute load test</b> that proves zero drops.', 'lam')}`,
  },

  /* 18. Hands-on exercise & deploy.sh */
  {
    t: 'Your turn: prove it & write deploy.sh',
    body: `
${two(
      cot(
        `<p style="margin:0;font-size:21px"><b>Four lab tasks (60 min)</b></p>`,
        `<ol style="font-size:19px;gap:8px">
<li>Clean boot (${c('docker compose down -v')}) &amp; prove all 5 criteria: ${c('compose ps')}, ${c('image inspect')}, ${c('curl /health/ready → 404')}, 101 reqs → <b>429</b>, ${c('k115.mjs')}.</li>
<li>Drop ${c('resolve')} in ${c('nginx.conf')}, recreate ${c('api1')}, watch 502s, then restore it.</li>
<li>Run POST on nginx vs HAProxy; explain why ${c('non_idempotent')} breaks ${c('POST /bookings')}.</li>
<li>Write ${c('deploy.sh')} for zero-error rolling updates.</li>
</ol>`
      ),
      cot(
        sql(`#!/usr/bin/env bash
set -euo pipefail
docker compose build
docker compose run --rm migrate
for s in api1 api2; do
  docker compose up -d --no-deps --force-recreate --wait "$s"
done
docker compose up -d --no-deps --force-recreate worker`, { lang: 'bash', sm: true, hl: [4, 6] }),
        box('Backward-compatible migrations', 'During the loop, <b>old and new code serve traffic together</b>. Always expand first (add column), contract later (drop column in a future deploy).', 'do2')
      ),
      'r46'
    )}
${box('How to verify Task 1 (proof commands)', `<div style="font-size:19px;line-height:1.45"><b>(1–2)</b> ${c('docker compose ps')} &amp; ${c('ps -a migrate')} Exited (0) · ${c("docker image inspect -f '{{.Size}} {{.Config.User}}'")}<br><b>(3–5)</b> ${c("curl -s -o /dev/null -w '%{http_code}' 127.0.0.1:42150/health/ready")} → <b>404</b> · 101 reqs → <b>429</b> · ${c('k115.mjs')}</div>`, 'xanh')}`,
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why did ${c('--force-recreate')} on ${c('api1')} cause <b>1.46 million 502s</b> with the old ${c('nginx.conf')}, and which three directives fixed it?</li>
<li>Why did ${c('docker compose stop api1')} hang for <b>15.0 s</b> under load, and why does ${c('TatEm')} flip its flag in ${c('onModuleDestroy()')}?</li>
<li>Why did rolling restarts give <b>0 GET errors</b> on nginx, <b>7–21 POST 502s</b> on nginx, and <b>0 POST errors</b> on HAProxy?</li>
</ol>
${box('Answers', `1) nginx resolved DNS once at startup and kept hitting the dead IP; fixed by ${c('resolver 127.0.0.11')}, ${c('zone')}, and ${c('resolve')}. 2) nginx keep-alive sockets stayed busy so ${c('server.close()')} waited; ${c('onModuleDestroy')} runs first so responses carry ${c('Connection: close')} during grace. 3) nginx retries idempotent GETs but refuses to retry sent POSTs and never polls ${c('/health/ready')}; HAProxy polls readiness every 1 s and removes a 503 replica.`, 'xanh')}`,
  },

  /* 20. Summary & key terms */
  {
    t: 'Summary & key terms',
    body: `
${icards([
  [icoRoll, 'Rolling restart', 'Replace replicas one at a time, waiting for each to pass readiness before touching the next.'],
  [icoPulse, 'Passive vs active check', 'Passive notices failures on real requests (nginx OSS). Active polls a health URL (HAProxy, Kubernetes).'],
  [icoRepeat, 'Idempotent', 'Repeating a request has the same effect as once — GET yes, POST not by default (needs idempotency keys).'],
  [icoPlug, 'Keep-alive', `Reusing one TCP socket across many requests; must send ${c('Connection: close')} deliberately on shutdown.`],
], 2, { fs: 18 })}
${two(
  box('What running it uncovered', 'Per-replica rate limit (<b>199/min</b>) · nginx stale IP (<b>1.46M × 502</b>) · keep-alive hang (<b>15.0 s → 3.3 s</b>) · duplicate shutdown hook.', 'lam'),
  box('Next — Milestone 11.6', 'Shared <b>Redis throttler storage</b> (proving request 101 gets 429 on either replica) + <b>idempotent shutdown hook</b>.', 'xanh')
)}`,
  },
]);
