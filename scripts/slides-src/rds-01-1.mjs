/**
 * rds-01-1 — Redis · Chapter 1 · Lesson 1.1 "One thread, and why that is fast" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 1 · Lesson 1.1). Mọi lệnh và output đều chép nguyên từ bài web.
 */
import { lamDeck, runRedis, bang, two, cot, box, steps, icards, iconSvg, hub, vsd, c } from './_rds-chung.mjs';

const zm = (h, z = 0.94) => `<div style="zoom:${z}">${h}</div>`;

export const deck = {
  key: 'rds-01-1',
  code: 'RDS 1.1',
  title: 'One thread, and why that is fast',
  sub: 'Event loop · epoll · background threads · command complexity',
};

/* SVG 1 (Slide 3): 4 clerks fighting over 1 locked drawer vs 1 fast clerk. */
const counterSvg = () => `<svg viewBox="0 0 1110 285" width="1110" height="285" font-family="Arial">
  <defs>
    <marker id="mc-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mc-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="8" width="530" height="269" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">4 clerks sharing 1 cash drawer</text>
  <g font-size="17" font-weight="700" fill="#a52a1d">
    <rect x="34" y="64" width="106" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <text x="87" y="92" text-anchor="middle">Clerk 1</text>
    <rect x="152" y="64" width="106" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <text x="205" y="92" text-anchor="middle">Clerk 2</text>
    <rect x="270" y="64" width="106" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <text x="323" y="92" text-anchor="middle">Clerk 3</text>
    <rect x="388" y="64" width="106" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <text x="441" y="92" text-anchor="middle">Clerk 4</text>
  </g>
  <line x1="87" y1="110" x2="188" y2="156" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mc-r)"/>
  <line x1="205" y1="110" x2="245" y2="156" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mc-r)"/>
  <line x1="323" y1="110" x2="302" y2="156" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mc-r)"/>
  <line x1="441" y1="110" x2="360" y2="156" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mc-r)"/>
  <rect x="125" y="160" width="300" height="54" rx="10" fill="#fff" stroke="#c0392b" stroke-width="3"/>
  <text x="275" y="194" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1 locked drawer (mutex)</text>
  <text x="275" y="252" text-anchor="middle" font-size="18" fill="#555">more time waiting &amp; locking than pouring coffee</text>

  <rect x="570" y="8" width="530" height="269" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">1 fast clerk · own drawer</text>
  <g font-size="17" font-weight="700" fill="#245077">
    <rect x="598" y="68" width="128" height="38" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="662" y="93" text-anchor="middle">Order 1</text>
    <rect x="598" y="118" width="128" height="38" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="662" y="143" text-anchor="middle">Order 2</text>
    <rect x="598" y="168" width="128" height="38" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
    <text x="662" y="193" text-anchor="middle">Order 3</text>
  </g>
  <line x1="734" y1="137" x2="782" y2="137" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mc-g)"/>
  <rect x="790" y="74" width="284" height="126" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <text x="932" y="110" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">1 clerk · zero locks</text>
  <text x="932" y="142" text-anchor="middle" font-size="18" fill="#555">finishes each in &lt; 1 µs</text>
  <text x="932" y="172" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">one at a time, atomic</text>
  <text x="835" y="252" text-anchor="middle" font-size="18" fill="#555">blazing fast — unless 1 order takes 10 minutes!</text>
</svg>`;

/* SVG 2 (Slide 4): 4-step Redis event loop with non-blocking return loop. */
const eventLoopSvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="mev" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <g>
    <rect x="10" y="14" width="244" height="174" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <rect x="10" y="14" width="244" height="44" rx="12" fill="#336791"/>
    <text x="132" y="43" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">1 · epoll_wait</text>
    <text x="132" y="88" text-anchor="middle" font-size="17" fill="#333">asks kernel which of</text>
    <text x="132" y="114" text-anchor="middle" font-size="17" fill="#333">10,000 sockets is ready</text>
    <rect x="24" y="138" width="216" height="32" rx="8" fill="#fff" stroke="#336791" stroke-width="1.5"/>
    <text x="132" y="160" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">1 syscall · idle ≈ 0</text>
  </g>
  <line x1="256" y1="101" x2="288" y2="101" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mev)"/>
  <g>
    <rect x="292" y="14" width="244" height="174" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <rect x="292" y="14" width="244" height="44" rx="12" fill="#e08a1e"/>
    <text x="414" y="43" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">2 · read + parse</text>
    <text x="414" y="88" text-anchor="middle" font-size="17" fill="#333">pulls bytes &amp; decodes</text>
    <text x="414" y="114" text-anchor="middle" font-size="17" fill="#333">the RESP frame</text>
    <rect x="306" y="138" width="216" height="32" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="1.5"/>
    <text x="414" y="160" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">few hundred ns</text>
  </g>
  <line x1="538" y1="101" x2="570" y2="101" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mev)"/>
  <g>
    <rect x="574" y="14" width="244" height="174" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <rect x="574" y="14" width="244" height="44" rx="12" fill="#2f7d4f"/>
    <text x="696" y="43" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">3 · execute</text>
    <text x="696" y="88" text-anchor="middle" font-size="17" fill="#333">hash lookup &amp; pointer</text>
    <text x="696" y="114" text-anchor="middle" font-size="17" fill="#333">dereference in RAM</text>
    <rect x="588" y="138" width="216" height="32" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.5"/>
    <text x="696" y="160" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">&lt; 1 µs · zero locks</text>
  </g>
  <line x1="820" y1="101" x2="852" y2="101" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mev)"/>
  <g>
    <rect x="856" y="14" width="244" height="174" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
    <rect x="856" y="14" width="244" height="44" rx="12" fill="#b85a2b"/>
    <text x="978" y="43" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">4 · buffer reply</text>
    <text x="978" y="88" text-anchor="middle" font-size="17" fill="#333">writes to output buffer</text>
    <text x="978" y="114" text-anchor="middle" font-size="17" fill="#333">actual write() later</text>
    <rect x="870" y="138" width="216" height="32" rx="8" fill="#fff" stroke="#b85a2b" stroke-width="1.5"/>
    <text x="978" y="160" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">non-blocking loop</text>
  </g>
  <path d="M978,190 L978,258 L132,258 L132,196" fill="none" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mev)"/>
  <rect x="240" y="239" width="630" height="36" rx="18" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="555" y="263" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">loop back to step 1 — never blocks on a slow-reading client</text>
</svg>`;

/* SVG 4 (Slide 7): Cost anatomy — multi-threaded overhead vs single-threaded execution. */
const costSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <rect x="10" y="8" width="1090" height="122" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="30" y="38" font-size="19" font-weight="800" fill="#a52a1d">Multi-threaded in-memory store (per request — overhead beats actual work)</text>
  <g font-size="17" font-weight="700" fill="#fff">
    <rect x="30" y="52" width="320" height="42" rx="7" fill="#c0392b"/>
    <text x="190" y="79" text-anchor="middle">Context switch: 1–3 µs</text>
    <rect x="356" y="52" width="200" height="42" rx="7" fill="#d9534f"/>
    <text x="456" y="79" text-anchor="middle">Mutex / lock</text>
    <rect x="562" y="52" width="175" height="42" rx="7" fill="#2f7d4f"/>
    <text x="649" y="79" text-anchor="middle">Run op &lt; 1 µs</text>
    <rect x="743" y="52" width="337" height="42" rx="7" fill="#e08a1e"/>
    <text x="911" y="79" text-anchor="middle">Cache-line bounce across cores</text>
  </g>
  <text x="30" y="118" font-size="16" fill="#555">One context switch (1–3 µs) rivals an entire Redis command — and lock cost grows with core count.</text>

  <rect x="10" y="146" width="1090" height="122" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="30" y="176" font-size="19" font-weight="800" fill="#1f6b40">Redis single-threaded loop (1 core · hot L1 / L2 cache · zero locks)</text>
  <g font-size="17" font-weight="700" fill="#fff">
    <rect x="30" y="190" width="196" height="42" rx="7" fill="#2f7d4f"/>
    <text x="128" y="217" text-anchor="middle">GET  (&lt; 1 µs)</text>
    <rect x="238" y="190" width="196" height="42" rx="7" fill="#2f7d4f"/>
    <text x="336" y="217" text-anchor="middle">INCR (&lt; 1 µs)</text>
    <rect x="446" y="190" width="196" height="42" rx="7" fill="#2f7d4f"/>
    <text x="544" y="217" text-anchor="middle">HGET (&lt; 1 µs)</text>
    <rect x="654" y="190" width="196" height="42" rx="7" fill="#2f7d4f"/>
    <text x="752" y="217" text-anchor="middle">SET  (&lt; 1 µs)</text>
    <rect x="862" y="190" width="218" height="42" rx="7" fill="#336791"/>
    <text x="971" y="217" text-anchor="middle">SADD (&lt; 1 µs) →</text>
  </g>
  <text x="30" y="256" font-size="16" fill="#555">One core keeps its working set in L1/L2 — and saturates a gigabit link long before CPU runs out.</text>
</svg>`;

/* SVG 5 (Slide 9): Main thread vs background bio threads, optional io-threads, and fork(). */
const threadsArchSvg = () => {
  const rows = [
    ['bio_close_file', 'background thread', 'Closes large old AOF files after rewrite (close() can take ms)', '#336791', '#eef4fa'],
    ['bio_aof_fsync', 'background thread', 'Flushes AOF on appendfsync everysec (mode \'always\' blocks main thread!)', '#336791', '#eef4fa'],
    ['bio_lazy_free', 'background thread', 'Frees huge keys off-thread — why UNLINK is safe on 10M items &amp; DEL is not', '#2f7d4f', '#f1f9f4'],
    ['io-threads (6.0+)', 'optional · off by default', 'Parallelises socket reads/writes ONLY — never executes commands', '#e08a1e', '#fff7ef'],
    ['fork() child process', 'OS process (CoW)', 'RDB snapshot &amp; AOF rewrite — main source of pauses on huge datasets (Ch. 9)', '#c0392b', '#fdf0ee'],
  ];
  let s = `<svg viewBox="0 0 1110 434" width="1110" height="434" font-family="Arial">
  <defs>
    <marker id="march" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="12" width="260" height="410" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <rect x="24" y="28" width="232" height="44" rx="10" fill="#e08a1e"/>
  <text x="140" y="57" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">Main Thread (1)</text>
  <text x="140" y="124" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Event Loop</text>
  <text x="140" y="162" text-anchor="middle" font-size="18" fill="#333">Executes EVERY</text>
  <text x="140" y="188" text-anchor="middle" font-size="18" fill="#333">Redis command</text>
  <text x="140" y="228" text-anchor="middle" font-size="17" fill="#666">one at a time,</text>
  <text x="140" y="252" text-anchor="middle" font-size="17" fill="#666">in memory,</text>
  <text x="140" y="276" text-anchor="middle" font-size="17" fill="#666">atomically</text>
  <rect x="26" y="340" width="228" height="64" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="140" y="367" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">100% of commands</text>
  <text x="140" y="392" text-anchor="middle" font-size="16" fill="#555">run right here</text>`;
  rows.forEach(([name, tag, desc, col, bg], i) => {
    const y = 12 + i * 85;
    s += `<line x1="272" y1="${y + 35}" x2="342" y2="${y + 35}" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#march)"/>`;
    s += `<rect x="348" y="${y}" width="752" height="70" rx="10" fill="${bg}" stroke="${col}" stroke-width="2.5"/>`;
    s += `<text x="366" y="${y + 28}" font-size="19" font-weight="800" fill="${col}" font-family="Menlo,monospace">${name}</text>`;
    s += `<text x="1082" y="${y + 27}" text-anchor="end" font-size="16" font-weight="700" fill="${col}">${tag}</text>`;
    s += `<text x="366" y="${y + 56}" font-size="17" fill="#404040">${desc}</text>`;
  });
  return s + '</svg>';
};

/* SVG 6 (Slide 10): Optional io-threads parallelise socket I/O, never execution. */
const ioThreadsSvg = () => `<svg viewBox="0 0 1110 140" width="1110" height="140" font-family="Arial">
  <defs>
    <marker id="mio" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="14" width="175" height="112" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="97" y="60" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Clients</text>
  <text x="97" y="90" text-anchor="middle" font-size="17" fill="#555">842 sockets</text>
  <line x1="187" y1="70" x2="222" y2="70" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mio)"/>

  <rect x="228" y="14" width="254" height="112" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="355" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">io-threads 1..N</text>
  <text x="355" y="78" text-anchor="middle" font-size="17" fill="#404040">read &amp; parse sockets</text>
  <text x="355" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#e08a1e">(parallel)</text>
  <line x1="484" y1="70" x2="519" y2="70" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mio)"/>

  <rect x="525" y="10" width="268" height="120" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="659" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Main Thread (1)</text>
  <text x="659" y="78" text-anchor="middle" font-size="18" font-weight="700" fill="#333">EXECUTE commands</text>
  <text x="659" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">(always 1 thread!)</text>
  <line x1="795" y1="70" x2="830" y2="70" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mio)"/>

  <rect x="836" y="14" width="264" height="112" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="968" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">io-threads 1..N</text>
  <text x="968" y="78" text-anchor="middle" font-size="17" fill="#404040">write replies to sockets</text>
  <text x="968" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#e08a1e">(parallel)</text>
</svg>`;

/* SVG 7 (Slide 11): Timeline showing DEBUG SLEEP 3 blocking PING & healthchecks. */
const blockTimelineSvg = () => `<svg viewBox="0 0 1110 138" width="1110" height="138" font-family="Arial">
  <g font-size="16" fill="#666">
    <text x="188" y="18">0s</text><text x="438" y="18">1s</text><text x="688" y="18">2s</text><text x="938" y="18">3s</text><text x="1032" y="18" font-weight="700" fill="#c0392b">3.014s</text>
  </g>
  <line x1="188" y1="24" x2="1085" y2="24" stroke="#d0d0d0" stroke-width="1.5"/>
  <text x="10" y="61" font-size="18" font-weight="800" fill="#333">Main thread</text>
  <rect x="188" y="34" width="750" height="40" rx="8" fill="#c0392b"/>
  <text x="563" y="60" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">DEBUG SLEEP 3  (holds the single thread for 3.000s)</text>
  <rect x="942" y="34" width="96" height="40" rx="8" fill="#2f7d4f"/>
  <text x="990" y="60" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">PING</text>

  <text x="10" y="114" font-size="18" font-weight="800" fill="#333">Other clients</text>
  <rect x="218" y="88" width="720" height="40" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="578" y="114" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">PING · healthcheck · app pool — blocked 3.014s!</text>
  <text x="946" y="114" font-size="17" font-weight="800" fill="#1f6b40">→ PONG</text>
</svg>`;

/* SVG 8 (Slide 13): Visual step count comparison at N = 10,000,000. */
const complexityBarsSvg = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <text x="10" y="36" font-size="20" font-weight="800" fill="#1f6b40">O(1)</text>
  <rect x="150" y="12" width="22" height="34" rx="6" fill="#2f7d4f"/>
  <text x="186" y="36" font-size="18" fill="#333"><tspan font-weight="800">1 step</tspan> — GET, SET, INCR, HGET, ZSCORE (&lt; 1 µs)</text>

  <text x="10" y="88" font-size="20" font-weight="800" fill="#245077">O(log N)</text>
  <rect x="150" y="64" width="72" height="34" rx="6" fill="#336791"/>
  <text x="236" y="88" font-size="18" fill="#333"><tspan font-weight="800">~23 steps</tspan> at 10M items — ZADD, ZRANK, ZRANGEBYSCORE</text>

  <text x="10" y="140" font-size="20" font-weight="800" fill="#a52a1d">O(N)</text>
  <rect x="150" y="116" width="950" height="34" rx="6" fill="#c0392b"/>
  <text x="625" y="139" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">10,000,000 steps — KEYS *, SMEMBERS, HGETALL, LRANGE 0 -1 (stalls all clients!)</text>
</svg>`;

/* SVG 9 (Slide 14): 16-core server trap — 1 core 100% red, 15 cores idle. */
const cores16Svg = () => {
  let tiles = '';
  for (let i = 0; i < 16; i++) {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 24 + col * 132, y = 22 + row * 52;
    const busy = i === 0;
    tiles += `<rect x="${x}" y="${y}" width="122" height="42" rx="7" fill="${busy ? '#c0392b' : '#eef1f4'}" stroke="${busy ? '#922b21' : '#cbd5e1'}" stroke-width="2"${busy ? '' : ' stroke-dasharray="4 3"'}/>`;
    tiles += `<text x="${x + 61}" y="${y + 27}" text-anchor="middle" font-size="16" font-weight="${busy ? '800' : '600'}" fill="${busy ? '#fff' : '#64748b'}">${busy ? 'Core 1: 100%' : `Core ${i + 1}  0%`}</text>`;
  }
  return `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <rect x="10" y="8" width="548" height="216" rx="12" fill="#fafafa" stroke="#bfbfbf" stroke-width="2"/>
  ${tiles}
  <rect x="590" y="14" width="510" height="204" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="845" y="58" text-anchor="middle" font-size="24" font-weight="800" fill="#a52a1d">1 core runs SMEMBERS</text>
  <text x="845" y="92" text-anchor="middle" font-size="23" font-weight="700" fill="#555">15 cores sit completely idle</text>
  <line x1="635" y1="114" x2="1055" y2="114" stroke="#e3a59c" stroke-width="2"/>
  <text x="845" y="152" text-anchor="middle" font-size="19" fill="#333">Extra CPU cores do <tspan font-weight="800">nothing</tspan> for</text>
  <text x="845" y="182" text-anchor="middle" font-size="19" fill="#333">single-thread command execution.</text>
</svg>`;
};

/* Thin-stroke icons for icards. */
const icoBolt = (col = '#e08a1e') => iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', col, 40);
const icoUsers = (col = '#336791') => iconSvg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', col, 40);
const icoLoop = (col = '#2f7d4f') => iconSvg('<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>', col, 40);
const icoShield = (col = '#2f7d4f') => iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', col, 40);
const icoCpu = (col = '#336791') => iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/>', col, 40);
const icoLayers = (col = '#b85a2b') => iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', col, 40);
const icoClock = (col = '#c0392b') => iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', col, 40);
const icoNetwork = (col = '#e08a1e') => iconSvg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>', col, 40);

export const slides = lamDeck({ chuong: 'Chapter 1 — The execution model', bai: '1.1' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'One thread, and why<br>that is fast',
    sub: 'The event loop, epoll, background threads —<br>and the one slow command rule.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>What Redis’s <b>single thread</b> actually does on every turn of the <b>event loop</b></li>
<li><b>Five reasons</b> removing threads makes an in-memory store <i>faster</i>, not slower</li>
<li>Where Redis <b>does</b> use threads (${c('bio_*')}, ${c('io-threads')}) and ${c('fork')} — and what none of them execute</li>
<li>The core trade-off: <b>one slow command blocks every client</b> — shown live with ${c('DEBUG SLEEP')}</li>
<li>How to read <b>command complexity</b> and avoid the “add more CPU cores” trap</li>
</ul>
${box('Why start here?', 'Understanding <i>why</i> Redis uses one command thread is the single most useful idea in this course — every performance rule that follows is a consequence of it.', 'lam')}`,
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example first: one fast counter vs four clerks',
    body: `
${counterSvg()}
<p style="font-size:22px;margin:0">When every order takes <b>microseconds</b>, putting four clerks behind one cash drawer wastes more time locking the drawer and stepping around each other than serving customers.</p>
${two(
  box('Why one clerk wins', 'Zero locks, zero collisions, and every order completes cleanly from start to finish.', 'xanh'),
  box('The one catch', 'If one customer orders a 10-minute custom cake, <b>everybody behind them waits 10 minutes</b>.', 'do2')
)}`,
  },

  /* 4. The event loop (4 steps) */
  {
    t: 'What the single thread is actually doing',
    body: `
${eventLoopSvg()}
${two(
  box('10,000 idle sockets cost almost nothing', `One ${c('epoll_wait')} syscall asks the kernel for ready sockets only — no thread is parked on each connection.`, 'lam'),
  box('Why steps 2 and 3 take microseconds', 'RESP parses without lookahead or allocation (Lesson 1.3), and execution is a hash lookup in RAM with zero locks.', 'xanh')
)}`,
  },

  /* 5. Real server proof: INFO */
  {
    t: 'Seeing the event loop on a live Redis server',
    body: `
${runRedis(
  `redis-cli INFO server | grep -E 'multiplexing|io_threads'
redis-cli INFO clients | grep -E 'connected_clients|blocked'
redis-cli INFO stats | grep -E 'instantaneous_ops|total_connections'`,
  `multiplexing_api:epoll
io_threads_active:0
connected_clients:842
blocked_clients:3
instantaneous_ops_per_sec:71284
total_connections_received:1284419`,
  { hlOut: [1, 2, 3, 5] }
)}
${icards([
  [icoLoop('#336791'), 'epoll · 0 I/O threads', 'One thread multiplexes sockets via the Linux kernel — no thread per client.'],
  [icoUsers('#e08a1e'), '842 clients connected', 'At any instant, almost all 842 connections are idle and cost nothing.'],
  [icoBolt('#2f7d4f'), '71,284 ops / sec', 'The few active sockets finish in microseconds each — no contradiction.'],
], 3, { fs: 18 })}`,
  },

  /* 6. Five reasons removing threads made it faster (hub diagram) */
  {
    t: 'Why removing threads made Redis faster',
    giua: true,
    body: hub(['Why 1 thread', 'is faster'], [
      { t: '1 · No locks', s: 'zero mutex or lock-free overhead', mau: '#336791' },
      { t: '2 · No context switches', s: 'saves 1–3 µs per command', mau: '#e08a1e' },
      { t: '3 · Hot L1 / L2 cache', s: 'no cross-core cache invalidation', mau: '#2f7d4f' },
      { t: '4 · Not CPU-bound', s: 'RAM &amp; network saturate first', mau: '#b85a2b' },
      { t: '5 · Free atomicity', s: 'no torn reads, no lock contention', mau: '#6b4c9a' },
    ], { w: 1110, h: 480, bw: 330, bh: 88, fs: 20 }),
  },

  /* 7. Cost anatomy: switching & locking vs running a command */
  {
    t: 'Why switching threads costs more than the command',
    body: `
${costSvg()}
${two(
  box('The bottleneck is elsewhere', 'Redis is bound by <b>memory bandwidth and network I/O</b>, not CPU. Adding more CPU cores widens neither bottleneck.', 'lam'),
  box('Correctness is free', `Every command is <b>atomic by construction</b> — no torn reads, so ${c('INCR')}, rate limiters and locks are trivially correct (Ch. 7).`, 'xanh')
)}`,
  },

  /* 8. Real server proof: ps & docker stats (NLWP=4) */
  {
    t: 'Wait — why does ps show 4 threads?',
    body: `
${runRedis(
  `# One process, and it really is using about one core
docker exec redis sh -c 'ps -o pid,nlwp,pcpu,comm -p 1'
docker stats --no-stream --format '{{.Name}} CPU={{.CPUPerc}} MEM={{.MemUsage}}' redis`,
  `  PID NLWP %CPU COMMAND
    1    4 98.7 redis-server
redis CPU=98.72% MEM=41.8MiB / 256MiB`,
  { hlOut: [2, 3] }
)}
${two(
  box('98.7% CPU ≈ one core', 'Under full load, the main event loop saturates <b>one</b> CPU core — not four.', 'lam'),
  box('NLWP = 4 threads', '1 main command thread + <b>3 background threads</b> for slow OS and memory housekeeping.', '')
)}
${box('Four threads, one of which does the work', 'Redis has always used background threads for a few specific jobs — the point is that <b>none of them execute commands</b>.', 'xanh')}`,
  },

  /* 9. Where Redis DOES use threads — and a fork */
  {
    t: 'Where Redis does use threads — and a fork',
    body: `
${threadsArchSvg()}
<p style="font-size:20px;margin:0;color:#555"><b>Notice:</b> Every box on the right offloads slow disk, memory, or socket work — command execution stays strictly on the single main thread.</p>`,
  },

  /* 10. Optional io-threads (6.0+) */
  {
    t: 'Optional io-threads (Redis 6.0+): socket I/O only',
    body: `
${ioThreadsSvg()}
${zm(runRedis(
  `# io-threads: parallel socket I/O, still one thread executing commands
redis-cli CONFIG SET io-threads 4        # requires a restart in most builds
redis-cli INFO threads 2>/dev/null | head -3
redis-cli CONFIG GET io-threads-do-reads`,
  `io_thread_0:clients=842,reads=1284419,writes=1284401
1) "io-threads-do-reads"
2) "no"`,
  { hlOut: [1, 3] }
), 0.94)}
${box('When to enable it', 'Only when the <b>network layer</b> is the bottleneck (large instance, big values, fast NIC). Default is <b>off</b> — and rightly so for most workloads.', 'lam')}`,
  },

  /* 11. The consequence: DEBUG SLEEP 3 */
  {
    t: 'The consequence you have to live with',
    body: `
${zm(runRedis(
  `# Two terminals. In the first:
redis-cli DEBUG SLEEP 3

# In the second, at the same time:
time redis-cli PING`,
  `OK
PONG

real	0m3.014s`,
  { hl: [2, 5], hlOut: [4] }
), 0.92)}
${blockTimelineSvg()}
${box('Blocked, not busy', `A ${c('PING')} took 3 seconds because one slow command stalls <b>every</b> client, including healthchecks and pools. Always ask: <i>how long does this command hold the thread?</i>`, 'do2')}`,
  },

  /* 12. Command complexity tiers */
  {
    t: 'Command complexity is an operational fact',
    body: `
<p style="font-size:22px;margin:0">In Redis, the <b>Time complexity</b> line in the command reference is not exam trivia — it tells you directly <b>how long one command holds the single thread</b>.</p>
${bang(
  ['Complexity', 'Examples', 'At 10M items', 'Verdict'],
  [
    ['O(1)', `${c('GET')}, ${c('SET')}, ${c('INCR')}, ${c('HGET')}, ${c('SADD')}, ${c('LPUSH')}, ${c('ZSCORE')}`, 'Constant (&lt; 1 µs)', '<span class="xanh">Safe at any scale</span>'],
    ['O(log N)', `${c('ZADD')}, ${c('ZRANK')}, ${c('ZRANGEBYSCORE')}`, '~23 steps', '<span class="xanh">Effectively free</span>'],
    ['O(N) collection', `${c('LRANGE 0 -1')}, ${c('HGETALL')}, ${c('SMEMBERS')}, ${c('ZRANGE 0 -1')}`, 'Fine at 100 · stalls at 10M', '<span style="color:#b85a2b;font-weight:700">Size is on you</span>'],
    ['O(N) keyspace', `${c('KEYS')}, ${c('FLUSHALL')}, old ${c('DBSIZE')}, unbounded ${c('SORT')}`, 'Scans entire dataset', '<span class="do">Dangerous in prod</span>'],
  ],
  { crit: true, co: 20, hl: [3] }
)}
${two(
  box('The rule', 'Anything whose cost grows with data you do not control is a <b>latency incident waiting for enough data</b>.', 'do2'),
  box('Before using a new command', `Check its <b>Time complexity</b> line in the Redis reference first — and ask how big ${c('N')} can grow in production.`, 'lam')
)}`,
  },

  /* 13. O(N) on collection vs keyspace + safe habits */
  {
    t: 'Keeping commands short: O(1) vs O(N)',
    body: `
${complexityBarsSvg()}
${vsd(
  `<ul style="font-size:19px;margin:0">
<li>Running ${c('KEYS *')} across the whole keyspace</li>
<li>Calling ${c('SMEMBERS')}, ${c('HGETALL')}, or ${c('LRANGE 0 -1')} on a collection that can grow to millions</li>
<li>Using ${c('DEL')} on a 10M-element set — frees memory inline on the main thread</li>
</ul>`,
  `<ul style="font-size:19px;margin:0">
<li>Keep hot paths in <b>O(1)</b> and <b>O(log N)</b> commands</li>
<li>Bound collection sizes — or scan incrementally (Ch. 2)</li>
<li>Use ${c('UNLINK')} so ${c('bio_lazy_free')} frees huge keys off the main thread</li>
</ul>`,
  '✗ Latency incident waiting to happen',
  '✓ Safe single-thread habits'
)}`,
  },

  /* 14. Pitfall: adding CPU cores */
  {
    t: 'Pitfall: “Let’s upgrade to a 16-core server!”',
    body: `
${cores16Svg()}
${vsd(
  `<p style="font-size:20px;margin:0">Throwing a 16-core or 32-core server at Redis latency.</p>
<p style="font-size:19px;margin:8px 0 0">One core executes your slow ${c('SMEMBERS')}; the other fifteen sit idle while every client waits.</p>`,
  `<p style="font-size:20px;margin:0"><b>What actually helps, in order:</b></p>
<p style="font-size:19px;margin:6px 0 0"><b>1.</b> Stop running O(N) commands on large collections<br><b>2.</b> Split hot data across more Redis instances (Ch. 11)<br><b>3.</b> Only then: faster single-core clock or better NIC</p>`,
  '✗ Wrong instinct: add CPU cores',
  '✓ How Redis actually scales'
)}`,
  },

  /* 15. Production ops: diagnosing latency spikes */
  {
    t: 'In production: when Redis latency suddenly spikes',
    giua: true,
    body: two(
      cot(
        `<p style="font-size:21px;margin:0;font-weight:800;color:#245077">Check in this order</p>`,
        steps([
          `Open ${c('SLOWLOG')} first (Ch. 12) — the slow command and the latency spike are <b>always the same event</b>`,
          `Hunt for <b>O(N) commands</b> on large keys (${c('KEYS')}, ${c('SMEMBERS')}, ${c('HGETALL')}, ${c('DEL')} on huge sets)`,
          `Check for ${c('fork()')} pauses during RDB snapshots or AOF rewrites on large datasets (Ch. 9)`,
          `Check OS traps: ${c('appendfsync always')}, swap, or Transparent Huge Pages (Ch. 12)`,
        ])
      ),
      cot(
        box('From a Node.js service', 'Blocking Redis’s single thread freezes <b>every</b> app instance sharing it — healthchecks time out and connection pools pile up (Node.js · Lesson 12.6).', 'do2'),
        box('The scaling rule', 'Redis scales by <b>keeping every command short</b>, not by adding hardware.', 'xanh'),
        box('Why antirez chose this', `Redis’s author explained the single-thread trade-off — and why ${c('io-threads')} stays socket-only — in <i>antirez.com/news/126</i>.`, 'lam')
      ),
      'r64'
    ),
  },

  /* 16. Mini exercise: measure & classify 8 commands */
  {
    t: 'Exercise: measure the block & classify 8 commands',
    body: `
<p style="font-size:21px;margin:0"><b>1.</b> Run ${c('DEBUG SLEEP 3')} and ${c('time redis-cli PING')} in two terminals. &nbsp;<b>2.</b> A collection grows with no size cap — classify each command and mark whether it is safe:</p>
${two(
  bang(['#', 'Command', 'Scope'], [
    ['1', c('GET k'), 'single key'],
    ['2', c('INCR k'), 'single counter'],
    ['3', c('ZADD z 1 m'), 'sorted set (size N)'],
    ['4', c('ZSCORE z m'), 'sorted set member'],
  ], { crit: true, co: 19 }),
  bang(['#', 'Command', 'Scope'], [
    ['5', c('HGETALL h'), 'all fields (size N)'],
    ['6', c('SMEMBERS s'), 'all members (size N)'],
    ['7', c('LRANGE l 0 -1'), 'all list items (size N)'],
    ['8', c('KEYS user:*'), 'entire keyspace'],
  ], { crit: true, co: 19 })
)}
${box('Answer', `<b>Safe on unbounded N:</b> ${c('GET')}, ${c('INCR')}, ${c('ZSCORE')} are <b>O(1)</b>; ${c('ZADD')} is <b>O(log N)</b> (~23 steps at 10M).<br><b>Unsafe on unbounded N:</b> ${c('HGETALL')}, ${c('SMEMBERS')}, ${c('LRANGE 0 -1')} are <b>O(N)</b> on the collection; ${c('KEYS user:*')} is <b>O(N)</b> on the entire keyspace.`, 'xanh')}`,
  },

  /* 17. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>How can one Redis thread serve <b>842 connected clients</b> at <b>71,000+ ops/sec</b> without spawning a thread per client?</li>
<li>${c('ps')} shows ${c('NLWP = 4')} and Redis 6.0+ has ${c('io-threads')}. Does adding CPU cores speed up a slow ${c('SMEMBERS')}? Why?</li>
<li>Why is ${c('UNLINK')} safe on a 10-million-element set while ${c('DEL')} stalls every other client?</li>
</ol>
${box('Answers', `<b>1)</b> ${c('epoll_wait')} returns only ready sockets in 1 syscall; most clients are idle, and active ops run in µs with zero locks.<br><b>2)</b> No — ${c('bio_*')} and ${c('io-threads')} never execute commands; 1 core runs ${c('SMEMBERS')} while extra cores sit idle.<br><b>3)</b> ${c('UNLINK')} offloads memory freeing to ${c('bio_lazy_free')}; ${c('DEL')} frees it inline on the main thread.`, 'xanh')}`,
  },

  /* 18. Key terms */
  {
    t: 'Key terms from this lesson',
    body: `
${icards([
  [icoCpu('#336791'), 'Single-threaded', 'One thread executes every command, one at a time — the source of atomicity and the “one slow command” risk.'],
  [icoLoop('#2f7d4f'), 'Event loop (epoll)', 'One syscall asks the kernel which of thousands of sockets are ready, so 10,000 idle connections cost almost nothing.'],
  [icoShield('#2f7d4f'), 'Atomic by construction', 'Nothing else runs during a command, so each is all-or-nothing with no locks, atomics, or contention.'],
  [icoNetwork('#e08a1e'), 'io-threads (6.0+)', 'Optional feature that parallelises socket reads and writes only — never command execution.'],
  [icoLayers('#b85a2b'), 'Background threads (bio)', `${c('fsync')}, file close, and lazy free run off the main thread; none of them execute commands.`],
  [icoClock('#c0392b'), 'Command complexity', 'O(1) vs O(N) tells you how long a command holds the single thread — an operational fact, not trivia.'],
], 3, { fs: 18 })}
${box('How they fit together', 'One thread + epoll gives free atomicity; bio &amp; io-threads keep slow OS/network work off it; command complexity tells you how long you hold it.', 'lam')}`,
  },

  /* 19. Summary */
  {
    t: 'Summary — three things to remember',
    body: `
${icards([
  [icoShield('#2f7d4f'), '1 · Atomic for free', `One command thread means zero locks, zero context switches, and no lost updates — ${c('INCR')} and rate limiters work cleanly.`],
  [icoClock('#c0392b'), '2 · One slow command stalls all', 'Complexity in the command reference is an operational fact — avoid unbounded O(N) commands and check SLOWLOG first.'],
  [icoCpu('#336791'), '3 · More cores ≠ faster commands', `Background threads (${c('fsync')}, lazy free, optional ${c('io-threads')}) never execute commands. Keep commands short.`],
], 3, { fs: 18 })}
<ul style="font-size:21px;margin:2px 0">
<li>Removing threads made Redis faster: no locks, no 1–3 µs context switches, hot L1/L2 cache, and the real ceiling is memory and network.</li>
<li>Scale Redis by keeping every command short — or sharding across instances (Ch. 11) — not by adding CPU cores.</li>
</ul>
${two(
  box('Next lesson', '<b>1.2 — Lifecycle of a command</b> (and <b>1.3</b> walks through RESP byte by byte).', 'xanh'),
  box('Practice on Code Lab', `Reproduce the ${c('DEBUG SLEEP')} stall and classify 8 commands — <b>cuongthai.com/code-lab/redis</b>`, 'lam')
)}`,
  },
]);
