/**
 * rds-10-5 — Redis · Chapter 10 · Lesson 10.5 "Connections: limits, timeouts and the CLIENT commands".
 * Source: ngu-canh/bai-web.html (Chapter 10 · Lesson 10.5). All commands and outputs are taken verbatim from the lesson.
 */
import { lamDeck, js, runRedis, bang, two, box, steps, cards, icards, iconSvg, flow, vsd, c } from './_rds-chung.mjs';

const zm = (h, z = 0.95) => `<div style="zoom:${z}">${h}</div>`;
const nw = (s) => `<span style="white-space:nowrap">${s}</span>`;

export const deck = {
  key: 'rds-10-5',
  code: 'RDS 10.5',
  title: 'Connections: limits, timeouts & CLIENT',
  sub: 'maxclients · ulimit -n · tcp-keepalive · CLIENT commands · pool math',
};

/* SVG 1 (Slide 3): Everyday analogy — three gates to one venue. */
const venueSvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs><marker id="mV" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <g>
    <rect x="10" y="14" width="315" height="236" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <circle cx="88" cy="56" r="10" fill="#336791"/><rect x="78" y="69" width="20" height="22" rx="6" fill="#336791"/>
    <circle cx="122" cy="56" r="10" fill="#336791"/><rect x="112" y="69" width="20" height="22" rx="6" fill="#336791"/>
    <circle cx="156" cy="56" r="10" fill="#336791"/><rect x="146" y="69" width="20" height="22" rx="6" fill="#336791"/>
    <rect x="196" y="52" width="7" height="42" rx="3" fill="#b85a2b"/><rect x="256" y="52" width="7" height="42" rx="3" fill="#b85a2b"/>
    <path d="M203,64 Q230,78 256,64" fill="none" stroke="#e08a1e" stroke-width="4"/>
    <text x="167" y="128" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">1 · Velvet rope outside</text>
    <text x="167" y="155" text-anchor="middle" font-size="17" fill="#555">waiting line at the door</text>
    <rect x="34" y="170" width="266" height="32" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/>
    <text x="167" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">tcp-backlog / somaxconn</text>
    <text x="167" y="232" text-anchor="middle" font-size="16" fill="#555">Full → guests time out</text>
  </g>
  <line x1="328" y1="132" x2="384" y2="132" stroke="#b85a2b" stroke-width="4" marker-end="url(#mV)"/>
  <g>
    <rect x="392" y="14" width="326" height="236" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="8 5"/>
    <rect x="498" y="42" width="14" height="54" rx="3" fill="#c0392b"/><rect x="598" y="42" width="14" height="54" rx="3" fill="#c0392b"/>
    <rect x="494" y="38" width="122" height="10" rx="3" fill="#a52a1d"/>
    <line x1="514" y1="70" x2="596" y2="70" stroke="#e08a1e" stroke-width="5" stroke-linecap="round"/>
    <text x="555" y="128" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">2 · Building fire code</text>
    <text x="555" y="155" text-anchor="middle" font-size="17" fill="#555">doorway cap: 1,024 max</text>
    <rect x="438" y="170" width="234" height="32" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <text x="555" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">OS ulimit -n</text>
    <text x="555" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Quietly overrides the seats!</text>
  </g>
  <line x1="721" y1="132" x2="777" y2="132" stroke="#b85a2b" stroke-width="4" marker-end="url(#mV)"/>
  <g>
    <rect x="785" y="14" width="315" height="236" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <circle cx="888" cy="64" r="14" fill="#e08a1e" opacity=".7"/><circle cx="942" cy="64" r="14" fill="#e08a1e" opacity=".3"/>
    <circle cx="996" cy="64" r="14" fill="#e08a1e" opacity=".3"/><circle cx="888" cy="96" r="10" fill="#2f7d4f" opacity=".6"/>
    <circle cx="942" cy="96" r="10" fill="#e08a1e" opacity=".25"/><circle cx="996" cy="96" r="10" fill="#e08a1e" opacity=".25"/>
    <text x="942" y="128" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">3 · Seats inside</text>
    <text x="942" y="155" text-anchor="middle" font-size="17" fill="#555">configured for 10,000</text>
    <rect x="824" y="170" width="236" height="32" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
    <text x="942" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">Redis maxclients</text>
    <text x="942" y="232" text-anchor="middle" font-size="16" fill="#555">Empty chairs cannot be used</text>
  </g>
  <text x="555" y="282" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">All three limits must agree — the narrowest gate decides who gets in.</text>
</svg>`;

/* SVG 2 (Slide 4): Three sequential technical layers from Client to Redis. */
const threeLimitsSvg = () => `<svg viewBox="0 0 1110 288" width="1110" height="288" font-family="Arial">
  <defs><marker id="mL" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="92" width="116" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="66" y="131" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Clients</text>
  <text x="66" y="160" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">connect()</text>
  <line x1="126" y1="137" x2="158" y2="137" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mL)"/>

  <rect x="166" y="22" width="276" height="224" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="304" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1 · Accept queue</text>
  <rect x="180" y="68" width="248" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="304" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">tcp-backlog / somaxconn</text>
  <text x="304" y="140" text-anchor="middle" font-size="26" font-weight="800" fill="#336791">511 / 4096</text>
  <text x="304" y="182" text-anchor="middle" font-size="16" fill="#555">Unaccepted SYNs queue</text>
  <text x="304" y="212" text-anchor="middle" font-size="16" fill="#555">Overflow → client timeout</text>
  <line x1="444" y1="137" x2="476" y2="137" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mL)"/>

  <rect x="484" y="22" width="282" height="224" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3.5"/>
  <text x="625" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">2 · OS fd limit</text>
  <rect x="526" y="68" width="198" height="32" rx="6" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="625" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">ulimit -n</text>
  <text x="625" y="140" text-anchor="middle" font-size="26" font-weight="800" fill="#c0392b">1024 (wins!)</text>
  <text x="625" y="182" text-anchor="middle" font-size="16" fill="#555">1 socket = 1 file descriptor</text>
  <text x="625" y="212" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Silently caps Redis at boot</text>
  <line x1="768" y1="137" x2="800" y2="137" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mL)"/>

  <rect x="808" y="22" width="292" height="224" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="954" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">3 · Redis cap</text>
  <rect x="854" y="68" width="200" height="32" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="954" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">maxclients</text>
  <text x="954" y="140" text-anchor="middle" font-size="26" font-weight="800" fill="#b85a2b">10000 → ~990</text>
  <text x="954" y="182" text-anchor="middle" font-size="16" fill="#555">Past cap → ERR refused</text>
  <text x="954" y="212" text-anchor="middle" font-size="16" fill="#555">rejected_connections climbs</text>

  <text x="555" y="276" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Effective cap = min(ulimit -n − 32, maxclients), fed by min(tcp-backlog, somaxconn)</text>
</svg>`;

/* SVG 3 (Slide 6): How ulimit -n silently shrinks maxclients at startup. */
const ulimitCapSvg = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <defs><marker id="mU" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="10" width="295" height="110" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="157" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Configured maxclients</text>
  <text x="157" y="76" text-anchor="middle" font-size="28" font-weight="800" fill="#336791">10,000</text>
  <text x="157" y="106" text-anchor="middle" font-size="16" fill="#555">needs 10,032 FDs (+32)</text>

  <line x1="308" y1="65" x2="350" y2="65" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mU)"/>

  <rect x="358" y="10" width="275" height="110" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="495" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Process ulimit -n</text>
  <text x="495" y="76" text-anchor="middle" font-size="28" font-weight="800" fill="#c0392b">1,024 FDs</text>
  <text x="495" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">OS limit silently wins!</text>

  <line x1="636" y1="65" x2="678" y2="65" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mU)"/>

  <rect x="686" y="10" width="414" height="110" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="893" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Actual Redis capacity</text>
  <text x="893" y="76" text-anchor="middle" font-size="28" font-weight="800" fill="#b85a2b">~990 clients</text>
  <text x="893" y="106" text-anchor="middle" font-size="16" fill="#555">Only clue: 1 startup log line (days ago)</text>

  <text x="555" y="146" text-anchor="middle" font-size="16" fill="#555">Redis does not fail to start — it lowers maxclients to fit and logs one warning line.</text>
</svg>`;

/* SVG 4 (Slide 7): SYN burst into tcp-backlog / somaxconn accept queue. */
const synQueueSvg = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs>
    <marker id="mSg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mSr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mSo" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="10" y="20" width="232" height="144" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="126" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Pod restart burst</text>
  <text x="126" y="88" text-anchor="middle" font-size="16" fill="#555">Every pod connects</text>
  <text x="126" y="114" text-anchor="middle" font-size="16" fill="#555">at the exact same</text>
  <text x="126" y="140" text-anchor="middle" font-size="16" fill="#555">second (SYN burst)</text>

  <line x1="244" y1="62" x2="298" y2="62" stroke="#e08a1e" stroke-width="3" marker-end="url(#mSo)"/>
  <line x1="244" y1="92" x2="298" y2="92" stroke="#e08a1e" stroke-width="3" marker-end="url(#mSo)"/>
  <line x1="244" y1="122" x2="298" y2="122" stroke="#e08a1e" stroke-width="3" marker-end="url(#mSo)"/>
  <text x="272" y="48" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">SYNs</text>

  <rect x="306" y="20" width="324" height="144" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="468" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Kernel accept queue</text>
  <text x="468" y="74" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">min(tcp-backlog, somaxconn)</text>
  <rect x="334" y="90" width="36" height="26" rx="4" fill="#336791"/><rect x="376" y="90" width="36" height="26" rx="4" fill="#336791"/>
  <rect x="418" y="90" width="36" height="26" rx="4" fill="#336791"/><rect x="460" y="90" width="36" height="26" rx="4" fill="#336791"/>
  <rect x="502" y="90" width="36" height="26" rx="4" fill="#336791"/><rect x="544" y="90" width="24" height="26" rx="4" fill="#c0392b"/>
  <rect x="574" y="90" width="24" height="26" rx="4" fill="#c0392b"/>
  <text x="468" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#555">511 vs 4096 → capped at 511</text>

  <path d="M632,62 L692,48" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mSg)"/>
  <path d="M632,124 L692,136" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mSr)"/>

  <rect x="700" y="12" width="400" height="70" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="900" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Fits in queue → Redis accepts</text>
  <text x="900" y="66" text-anchor="middle" font-size="16" fill="#555">normal client connection</text>

  <rect x="700" y="98" width="400" height="74" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="900" y="126" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Queue full → SYNs dropped</text>
  <text x="900" y="154" text-anchor="middle" font-size="16" fill="#555">client sees timeout (not Redis ERR)</text>
</svg>`;

/* SVG 5 (Slide 9): Load balancer / NAT silently dropping idle TCP vs tcp-keepalive. */
const lbDropSvg = () => `<svg viewBox="0 0 1110 336" width="1110" height="336" font-family="Arial">
  <defs>
    <marker id="mKr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mKg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="14" y="4" width="240" height="50" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="134" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">App Connection Pool</text>
  <rect x="410" y="4" width="290" height="50" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Load Balancer / NAT</text>
  <rect x="856" y="4" width="240" height="50" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="976" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Redis (timeout 0)</text>

  <rect x="14" y="64" width="1082" height="130" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2.5"/>
  <text x="32" y="90" font-size="18" font-weight="800" fill="#b0281a">✗ tcp-keepalive 300 &gt; LB idle timeout (60–350s)</text>
  <line x1="134" y1="120" x2="532" y2="120" stroke="#888" stroke-width="3" stroke-dasharray="7 5"/>
  <text x="333" y="110" text-anchor="middle" font-size="16" fill="#555">pooled socket sits idle</text>
  <circle cx="555" cy="120" r="16" fill="#c0392b"/><text x="555" y="127" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">✕</text>
  <line x1="578" y1="120" x2="976" y2="120" stroke="#aaa" stroke-width="2.5" stroke-dasharray="6 6"/>
  <text x="790" y="110" text-anchor="middle" font-size="16" fill="#666">Redis still thinks socket is open</text>
  <line x1="134" y1="148" x2="524" y2="148" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mKr)"/>
  <text x="300" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#b0281a">Next command fails!</text>
  <text x="555" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#b0281a">LB drops TCP silently</text>
  <text x="835" y="182" text-anchor="middle" font-size="16" fill="#666">(no probe sent yet)</text>

  <rect x="14" y="204" width="1082" height="128" rx="12" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2.5"/>
  <text x="32" y="230" font-size="18" font-weight="800" fill="#1f6b40">✓ tcp-keepalive below LB threshold (probes arrive before silent drop)</text>
  <line x1="976" y1="260" x2="580" y2="260" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mKg)"/>
  <text x="785" y="250" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">TCP keepalive probe</text>
  <line x1="530" y1="260" x2="144" y2="260" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mKg)"/>
  <text x="335" y="250" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">probe reaches pool</text>
  <circle cx="555" cy="271" r="16" fill="#2f7d4f"/><text x="555" y="278" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">✓</text>
  <line x1="144" y1="282" x2="530" y2="282" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#mKg)"/>
  <line x1="580" y1="282" x2="976" y2="282" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#mKg)"/>
  <text x="300" y="318" text-anchor="middle" font-size="16" fill="#555">Pool ACKs &amp; reuses live socket</text>
  <text x="555" y="318" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">NAT timer resets</text>
  <text x="835" y="318" text-anchor="middle" font-size="16" fill="#555">ACK received — or dead peer!</text>
</svg>`;

/* SVG 6 (Slide 14): Pool multiplication crashing through maxclients. */
const poolMathSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <rect x="10" y="10" width="200" height="70" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="110" y="36" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Pool size</text>
  <text x="110" y="68" text-anchor="middle" font-size="28" font-weight="800" fill="#336791">50</text>
  <text x="229" y="56" text-anchor="middle" font-size="28" font-weight="800" fill="#404040">×</text>

  <rect x="248" y="10" width="220" height="70" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="358" y="36" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Worker processes</text>
  <text x="358" y="68" text-anchor="middle" font-size="28" font-weight="800" fill="#336791">8</text>
  <text x="487" y="56" text-anchor="middle" font-size="28" font-weight="800" fill="#404040">×</text>

  <rect x="506" y="10" width="190" height="70" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="601" y="36" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Pods (replicas)</text>
  <text x="601" y="68" text-anchor="middle" font-size="28" font-weight="800" fill="#e08a1e">40</text>
  <text x="717" y="56" text-anchor="middle" font-size="28" font-weight="800" fill="#404040">=</text>

  <rect x="738" y="10" width="362" height="70" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="919" y="40" text-anchor="middle" font-size="24" font-weight="800" fill="#c0392b">16,000 connections</text>
  <text x="919" y="68" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">exceeds maxclients by 6,000!</text>

  <text x="685" y="107" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">maxclients = 10,000</text>
  <rect x="35" y="122" width="1040" height="48" rx="6" fill="#c0392b"/>
  <rect x="35" y="122" width="650" height="48" rx="6" fill="#2f7d4f"/>
  <rect x="675" y="122" width="10" height="48" fill="#2f7d4f"/>
  <text x="360" y="153" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">10,000 accepted (maxclients)</text>
  <text x="880" y="153" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">+6,000 REFUSED</text>
  <line x1="685" y1="114" x2="685" y2="184" stroke="#c0392b" stroke-width="4" stroke-dasharray="6 4"/>

  <text x="555" y="216" text-anchor="middle" font-size="18" font-weight="700" fill="#b0281a">Works during rollout — fails on the NEXT scale-up with ERR max number of clients reached</text>
</svg>`;

/* SVG 7 (Slide 15): Connection leak graph vs normal traffic + 50% alert threshold. */
const leakGraphSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <rect x="345" y="26" width="205" height="184" fill="#eef4fa" opacity=".75"/>
  <rect x="800" y="26" width="210" height="184" fill="#eef4fa" opacity=".75"/>
  <line x1="85" y1="210" x2="1065" y2="210" stroke="#404040" stroke-width="2.5"/>
  <line x1="85" y1="210" x2="85" y2="22" stroke="#404040" stroke-width="2.5"/>
  <text x="28" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#555" transform="rotate(-90 28 118)">connected_clients</text>
  <text x="215" y="236" text-anchor="middle" font-size="16" fill="#555">Day 1</text>
  <text x="447" y="236" text-anchor="middle" font-size="16" fill="#336791" font-weight="700">Night 1 (low traffic)</text>
  <text x="675" y="236" text-anchor="middle" font-size="16" fill="#555">Day 2</text>
  <text x="905" y="236" text-anchor="middle" font-size="16" fill="#336791" font-weight="700">Night 2</text>

  <line x1="85" y1="44" x2="1065" y2="44" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="8 6"/>
  <text x="100" y="36" font-size="16" font-weight="800" fill="#c0392b">maxclients ceiling — everything stops!</text>

  <line x1="85" y1="126" x2="1065" y2="126" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="8 6"/>
  <text x="100" y="118" font-size="16" font-weight="800" fill="#b85a2b">50% of maxclients — alert here!</text>

  <path d="M92,184 C140,184 165,162 215,162 C290,162 360,194 447,194 C535,194 595,162 675,162 C760,162 820,194 905,194 C965,194 1005,174 1045,174" fill="none" stroke="#336791" stroke-width="4"/>
  <text x="775" y="152" font-size="16" font-weight="700" fill="#336791">Normal traffic: drops overnight</text>

  <path d="M92,190 L345,158 L565,126 L800,84 L1005,44" fill="none" stroke="#c0392b" stroke-width="4.5"/>
  <circle cx="565" cy="126" r="8" fill="#e08a1e" stroke="#fff" stroke-width="2.5"/>
  <circle cx="1005" cy="44" r="9" fill="#c0392b" stroke="#fff" stroke-width="2.5"/>
  <text x="1005" y="25" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">OUTAGE</text>
  <text x="340" y="80" font-size="17" font-weight="800" fill="#c0392b">Leak: rises monotonically, never falls</text>
</svg>`;

/* Thin-stroke 24x24 icons for icards. */
const icoFilter = iconSvg('<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>', '#c0392b', 38);
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f', 38);
const icoEye = iconSvg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>', '#336791', 38);
const icoPause = iconSvg('<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>', '#e08a1e', 38);
const icoBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#2f7d4f', 38);
const icoSplit = iconSvg('<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M6 9v6"/><path d="M18 9a6 6 0 0 1-6 6H6"/>', '#e08a1e', 38);
const icoSliders = iconSvg('<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>', '#336791', 38);
const icoTag = iconSvg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/>', '#336791', 38);
const icoBell = iconSvg('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>', '#2f7d4f', 38);
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#336791', 38);
const icoPulse = iconSvg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>', '#e08a1e', 38);

export const slides = lamDeck({ chuong: 'Chapter 10 — Running Redis', bai: '10.5' }, [
  /* 1. Cover */
  { cover: true,
    t: 'Connections: limits, timeouts<br>&amp; the CLIENT commands',
    sub: 'Three limits that must agree, dead sockets behind load balancers,<br>3am triage commands, and connection-pool math.' },

  /* 2. Learning goals */
  { t: 'What you will get from this lesson', body: `
<p style="margin:0;font-size:23px">A Redis connection is cheap — never free. By the end of this lesson you will know:</p>
${steps([
  `Why <b>three limits</b> (${c('maxclients')}, ${c('ulimit -n')}, ${c('tcp-backlog')}/${c('somaxconn')}) must agree — and why the OS wins silently`,
  `How ${c('timeout 0')} and ${c('tcp-keepalive')} have <b>opposite jobs</b> — and how load balancers create dead sockets`,
  `How to read ${c('CLIENT LIST')} (${c('age')}, ${c('idle')}, ${c('omem')}, ${c('lib-name')}) and run <b>3am ${c('CLIENT')} commands</b>`,
  `How to size a <b>connection pool</b> from concurrency and check ${c('pool × workers × replicas')} before deploy`,
  `How to diagnose a <b>connection leak</b> and alert at half of ${c('maxclients')} before an outage`,
])}
${box('Connected lesson', 'Pair with <b>Node.js 12.6 — Running Redis: the commands that freeze everything</b> for connection limits and pools from the application side.', 'lam')}` },

  /* 3. Everyday example first */
  { t: 'Everyday example first: three gates to one venue', body: `
${venueSvg()}
${two(
  box('Why it surprises you', `Raising ${c('maxclients')} is like adding chairs inside a hall when the building fire code (${c('ulimit -n')}) still stops people at the door.`, 'do2'),
  box('The classic symptom', 'A service runs fine for months until traffic spikes — then suddenly cannot connect, with an error pointing at the <b>wrong layer</b>.', 'lam')
)}` },

  /* 4. Three limits that must agree */
  { t: 'Three limits that must agree', body: `
${threeLimitsSvg()}
${two(
  box('Hard signal: rejected_connections', `When ${c('rejected_connections')} in ${c('INFO stats')} is non-zero, something opens more connections than planned — usually a pool without a ceiling.`, 'do2'),
  box('Raise all three together, or none', `Raising ${c('maxclients')} alone does nothing if ${c('LimitNOFILE')} (systemd) or Docker ${c('ulimits')} and ${c('somaxconn')} do not follow.`, 'xanh')
)}` },

  /* 5. Checking Redis limits & connection stats */
  { t: 'Inspecting Redis limits & connection stats', body: `
${runRedis(`redis-cli CONFIG GET maxclients tcp-backlog
redis-cli INFO clients | grep -E \\
  "connected_clients|cluster_connections|maxclients|blocked_clients|total_watched_keys"
redis-cli INFO stats | grep -E "total_connections_received|rejected_connections"`,
`1) "maxclients"
2) "10000"
3) "tcp-backlog"
4) "511"
connected_clients:52
cluster_connections:0
maxclients:10000
blocked_clients:3
total_watched_keys:0
total_connections_received:1284119
rejected_connections:0`, { hlOut: [2, 7, 11] })}
${box('Looks healthy — until you check the OS', `${c('maxclients:10000')} and ${c('rejected_connections:0')} look great in Redis itself. Next, check what the operating system actually allows.`, 'lam')}` },

  /* 6. The silent trap: OS ulimit -n wins */
  { t: 'The silent trap: OS ulimit -n wins', body: `
${runRedis(`ulimit -n
cat /proc/sys/net/core/somaxconn
grep -i "max number of open files" /var/log/redis/redis-server.log | tail -1`,
`1024
4096
# You requested maxclients of 10000 requiring at least 10032 max file descriptors.`, { hlOut: [1, 3], title: 'terminal · Linux host' })}
${ulimitCapSvg()}
${box('How to raise the OS file-descriptor limit', `In <b>systemd</b>: set ${c('LimitNOFILE=65535')} in the service unit. In <b>Docker</b>: configure the ${c('ulimits')} block. Always give at least ${c('maxclients + 32')}.`, 'xanh')}` },

  /* 7. tcp-backlog, somaxconn & full comparison */
  { t: 'Accept queue: tcp-backlog & somaxconn', body: `
${synQueueSvg()}
${bang(
  ['Layer', 'Setting', 'Default / seen', 'When exceeded', 'How to raise'],
  [
    ['Redis', c('maxclients'), '10000', `ERR + ${c('rejected_connections')} ↑`, 'redis.conf / CONFIG SET'],
    ['OS process', c('ulimit -n'), '1024 (caps Redis!)', 'Silently lowered to ~990', `systemd ${c('LimitNOFILE=65535')} / Docker ${c('ulimits')}`],
    ['Kernel TCP', `${c('tcp-backlog')} / ${c('somaxconn')}`, '511 / 4096', 'Dropped SYNs → client timeout', `redis.conf + ${c('net.core.somaxconn')}`],
  ],
  { crit: true, co: 18 }
)}` },

  /* 8. Idle connections: timeout vs tcp-keepalive */
  { t: 'Idle connections: two settings with opposite jobs', body: `
${runRedis(`redis-cli CONFIG GET timeout tcp-keepalive
redis-cli CONFIG SET timeout 0                # never close an idle client (default)
redis-cli CONFIG SET tcp-keepalive 300        # probe every 300s to detect dead peers`,
`1) "timeout"
2) "0"
3) "tcp-keepalive"
4) "300"
OK
OK`, { hlOut: [2, 4] })}
${bang(
  ['Setting', 'Default', 'Job', 'Guidance'],
  [
    [c('timeout'), c('0'), 'Close clients idle for N seconds', `Keep ${c('0')} for pools — closing forces reconnect + re-${c('AUTH')} latency`],
    [nw(c('tcp-keepalive')), '300 s', 'Send TCP probes to detect dead peers', 'Set <b>below</b> your load balancer / NAT idle timeout'],
  ],
  { crit: true, co: 19 }
)}` },

  /* 9. Dead sockets behind a load balancer / NAT */
  { t: 'Dead sockets behind a load balancer or NAT', body: `
${lbDropSvg()}
${two(
  box('Why timeout 0 is right for pools', `A connection pool <b>deliberately</b> keeps sockets open and idle. Closing them adds reconnect + re-${c('AUTH')} latency users pay for nothing.`, 'lam'),
  box('The load-balancer rule', `Many load balancers and NAT gateways silently drop TCP idle for <b>60–350s</b>. Set ${c('tcp-keepalive')} below that threshold.`, 'xanh')
)}` },

  /* 10. Reading CLIENT LIST without drowning */
  { t: 'Reading CLIENT LIST: turning noise into diagnosis', body: `
${runRedis(`redis-cli CLIENT LIST | head -2`,
`id=42 addr=10.0.1.7:51204 … name=api-worker age=88214 idle=0 flags=N sub=0 …
      omem=0 tot-mem=20512 events=r cmd=get user=webapp resp=2 lib-name=node-redis lib-ver=4.7.0
id=51 addr=10.0.1.9:44118 … name= age=4102 idle=4102 flags=N sub=2 …
      omem=0 tot-mem=20512 events=r cmd=subscribe user=default resp=2 lib-name= lib-ver=`, { hlOut: [2, 3] })}
${bang(
  ['Fields', 'What they measure', 'Diagnostic clue'],
  [
    [`${c('age')} vs ${c('idle')}`, 'Lifetime vs seconds since last command', `Row 2 has ${c('idle=4102')} (>1h) — normal for Pub/Sub (${c('sub=2')}), alarming otherwise`],
    [`${c('omem')} / ${c('tot-mem')}`, 'Output buffer & total client RAM (Lesson 9.1)', `Lagging subscriber or huge ${c('HGETALL')} spikes to MBs — counts toward ${c('maxmemory')}`],
    [c('name'), `Service label via ${c('CLIENT SETNAME')}`, `${c('api-worker')} vs blank ${c('name=')} — ends IP-matching detective work`],
    [`${nw(c('lib-name'))} / ${nw(c('lib-ver'))}`, `Client library & version (Redis 7.2+, ${nw(c('CLIENT SETINFO'))})`, `${nw(c('node-redis 4.7.0'))} instantly tells you which stack owns the socket`],
  ],
  { crit: true, co: 18 }
)}` },

  /* 11. The CLIENT commands you will need at 3am */
  { t: 'The CLIENT commands you will need at 3am', body: `
${zm(runRedis(`redis-cli CLIENT ID
redis-cli CLIENT INFO
redis-cli CLIENT SETNAME importer
redis-cli CLIENT LIST TYPE pubsub | wc -l
redis-cli CLIENT KILL ID 51
redis-cli CLIENT KILL USER webapp
redis-cli CLIENT KILL TYPE normal ADDR 10.0.1.9:44118
redis-cli CLIENT KILL MAXAGE 86400            # 7.4+: anything older than a day`,
`(integer) 88
id=88 addr=127.0.0.1:51992 … fd=14 name= age=0 idle=0 flags=N db=0 ... cmd=client|info user=default
OK
11
(integer) 1
(integer) 7
(integer) 1
(integer) 3`, { hl: [6, 8], hlOut: [6, 8] }), 0.94)}
${box('Closing sockets after revoking an ACL (Lesson 10.3)', `Running ${nw(c('ACL SETUSER webapp off'))} blocks new logins, not open sockets. Then run ${nw(c('CLIENT KILL USER webapp'))} so existing connections drop immediately.`, 'do2')}` },

  /* 12. Advanced CLIENT controls: KILL filters, NO-EVICT, NO-TOUCH, PAUSE */
  { t: 'Safeguards: KILL filters, NO-EVICT, NO-TOUCH, PAUSE', body: `
${runRedis(`redis-cli CLIENT NO-EVICT on
redis-cli CLIENT NO-TOUCH on`,
`OK
OK`)}
${icards([
  [icoFilter, 'CLIENT KILL filters', `Target by ${c('ID')}, ${c('ADDR')}, ${c('LADDR')}, ${c('TYPE')} (normal/master/replica/pubsub), ${c('USER')}, ${c('SKIPME')}, and ${c('MAXAGE')} (Redis 7.4+).`],
  [icoShield, 'CLIENT NO-EVICT on', `Redis 7.0 can evict clients whose buffers exceed ${c('maxmemory-clients')}. Enable on admin & monitoring sockets so you stay connected.`],
  [icoEye, 'CLIENT NO-TOUCH on', `Stops reads from updating LRU/LFU metadata (Lesson 9.2). Ideal for debugging or scanning keys without skewing eviction.`],
  [icoPause, 'CLIENT PAUSE 5000 WRITE', `Holds writes 5s while reads continue (coordinated failovers, Ch. 11). Foot-gun elsewhere: paused clients hold upstream threads & sockets.`],
], 2, { fs: 18 })}` },

  /* 13. Sizing a connection pool */
  { t: 'Sizing a connection pool: Node vs thread pools', body: `
${js(`// Most Node clients: ONE connection, pipelined, is usually correct (Lesson 1.5)
const redis = createClient({ url, socket: { keepAlive: 30000 } });

// Blocking commands need their own connections — they park the socket
const blocking = redis.duplicate();     // BLPOP, XREAD BLOCK, BRPOPLPUSH
const sub      = redis.duplicate();     // SUBSCRIBE (Lesson 8.1)

// Pooled clients (Java, Go, Python): size from concurrency, not from traffic
//   pool = concurrent in-flight commands per process, plus a small margin
//   total = pool x processes x replicas — and that must stay under maxclients`, { sm: true, hl: [2, 5, 6, 10] })}
${icards([
  [icoBolt, 'Single pipelined socket', 'A Node process serving <b>5,000 req/s</b> often still needs just 1 connection because commands pipeline over it (Lesson 1.5).'],
  [icoSplit, 'Separate via duplicate()', `Blocking commands (${c('BLPOP')}, ${c('XREAD BLOCK')}) and ${c('SUBSCRIBE')} park the socket — never share it with normal traffic.`],
  [icoSliders, 'Size from concurrency', 'For Java, Go, or Python pools: count concurrent in-flight commands per process + small margin — never raw traffic rate.'],
], 3, { fs: 18 })}` },

  /* 14. Do the multiplication before you deploy */
  { t: 'Do the multiplication before you deploy', body: `
${poolMathSvg()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Deploy &amp; hope</b></p><ul style="font-size:18px;margin-top:6px"><li>Size pools from requests/sec instead of concurrency</li><li>Scatter ${c('maxclients')}, pool size, workers and replica counts across separate repos</li><li>Rollout passes — then the next scale-up explodes</li></ul>`,
  `<p style="font-size:19px;margin:0"><b>Make the math visible</b></p><ul style="font-size:18px;margin-top:6px"><li>Size each pool from concurrent in-flight commands + small margin</li><li>Put ${c('maxclients')}, pool size, workers and max replicas in the <b>same document</b></li><li>Verify ${c('pool × workers × replicas < maxclients')}</li></ul>`
)}` },

  /* 15. Production pitfall: the connection leak */
  { t: 'Pitfall: the connection leak', body: `
${leakGraphSvg()}
${cards([
  ['Connect per request', 'Client opens a brand-new connection on every HTTP request instead of reusing a shared pool.'],
  ['duplicate() in handler', `Calling ${c('redis.duplicate()')} inside a request handler without ever closing the spawned socket.`],
  ['Broken reconnect', 'A Pub/Sub subscriber reconnects after an error while leaving the old socket open.'],
  ['Uncapped library pool', 'A pool configured with no maximum grows under a traffic spike and never shrinks back.'],
], 4)}` },

  /* 16. Diagnosing and preventing a leak */
  { t: 'Diagnosing and preventing a leak', body: `
${flow([
  { t: '1 · Graph connected_clients', s: 'line only rises, never falls?', mau: '#336791' },
  { t: '2 · Group CLIENT LIST', s: 'by addr & name → find owner', mau: '#e08a1e' },
  { t: '3 · Check age & idle', s: 'high age + huge idle = leak', mau: '#c0392b' },
], { h: 140, fs: 21 })}
${icards([
  [icoTag, 'Name every service connection', `Set a connection ${c('name')} (${nw(c('CLIENT SETNAME'))} / ${nw(c('CLIENT SETINFO'))}) per service. Finding the culprit takes <b>one minute</b> instead of an afternoon.`],
  [icoBell, 'Alert at 50% of maxclients', `Alert when ${c('connected_clients')} crosses half of ${c('maxclients')}. You catch the leak while it is still a graph rather than a 3am outage.`],
], 2, { fs: 19 })}
${box('Remember', `A leak looks identical to a capacity shortage until you graph ${c('connected_clients')} overnight. The cause is almost never Redis — inspect the client.`, 'lam')}` },

  /* 17. Exercise */
  { t: 'Exercise: triage & pool math', body: `
<p style="margin:0;font-size:21px;color:#555">Pause and solve all three before reading the green box.</p>
${steps([
  `<b>Silent cap:</b> Redis has ${c('maxclients 10000')}, but ${c('ulimit -n')} is ${c('1024')}. Roughly how many clients can connect, and where is the only warning?`,
  `<b>Pool math:</b> 25 pods × 4 workers × pool of 30 = how many sockets? Safe for ${c('maxclients 10000')} today — and after a 4× auto-scale?`,
  `<b>3am leak:</b> ${c('CLIENT LIST')} shows 2,400 sockets from ${c('10.0.1.9')} with ${c('user=importer')}, ${c('age=40000')}, ${c('idle=39800')}, ${c('sub=0')}. Busy or leaked? How do you drop them?`,
])}
${box('Answer', `1) <b>~990</b> (Redis reserves ~32 FDs internally); the only clue is one startup warning line in ${nw(c('redis-server.log'))}. 2) <b>3,000</b> today (safe), but 4× scale = <b>12,000 &gt; 10,000</b> → fails! 3) <b>Leaked</b> (huge age &amp; idle, not Pub/Sub); run ${nw(c('CLIENT KILL USER importer'))} and fix the client.`, 'xanh')}` },

  /* 18. Check yourself */
  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>Why can ${nw(c('maxclients 10000'))} still cap near 990 — and what happens when ${nw(c('tcp-backlog'))}/${nw(c('somaxconn'))} fills?</li>
<li>Why keep ${nw(c('timeout 0'))} for pools, and how should you pick ${nw(c('tcp-keepalive'))} behind a load balancer?</li>
<li>After ${nw(c('ACL SETUSER webapp off'))}, open ${c('webapp')} sockets stay alive. Why — and what drops them?</li>
</ol>
${box('Answers', `1) OS ${nw(c('ulimit -n'))} silently lowers ${c('maxclients')}; a full accept queue drops SYNs → client timeout. 2) Avoid reconnect + re-${c('AUTH')} latency; set ${nw(c('tcp-keepalive'))} below the LB/NAT idle drop (60–350s). 3) ACL edits ignore open sockets — run ${nw(c('CLIENT KILL USER webapp'))}.`, 'xanh')}` },

  /* 19. Summary */
  { t: 'Summary', giua: true, body: `
${icards([
  [icoLayers, 'Align all three limits', `${c('maxclients')}, OS ${nw(c('ulimit -n'))} (${nw(c('LimitNOFILE'))}), and ${nw(c('tcp-backlog'))}/${nw(c('somaxconn'))} must agree — the OS cap wins silently.`],
  [icoPulse, 'Idle sockets &amp; keepalive', `Keep ${nw(c('timeout 0'))} for pools; set ${nw(c('tcp-keepalive'))} below any LB/NAT idle drop (60–350s) to catch dead sockets.`],
  [icoFilter, '3am CLIENT toolkit', `Inspect ${nw(c('CLIENT LIST'))} (${c('age')}, ${c('idle')}, ${c('omem')}), drop via ${nw(c('CLIENT KILL'))}, protect admin with ${nw(c('NO-EVICT'))} &amp; ${nw(c('NO-TOUCH'))}.`],
  [icoBell, 'Pool math &amp; leak alert', `Verify ${nw(c('pool × workers × replicas < maxclients'))} before deploy, name services, and alert at <b>50%</b> of ${c('maxclients')}.`],
], 2, { fs: 19 })}
${two(
  box('Practice on Code Lab', `Try <b>“Practice: find the leak”</b> on <b>cuongthai.com/code-lab/redis</b> — triage ${nw(c('CLIENT LIST'))}, kill leaked users, and fix ${c('ulimit')}.`, 'lam'),
  box('Connected lesson', 'Pair with <b>Node.js&nbsp;12.6 — Running Redis: the commands that freeze everything</b> for client-side pools and limits.', 'xanh')
)}` },
]);
