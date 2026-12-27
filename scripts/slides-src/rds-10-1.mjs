/**
 * rds-10-1 — Redis · Chapter 10 · Lesson 10.1 "The config file, and the settings that matter" (slide EN).
 * Nguồn: ngu-canh/bai-web.html (Redis 7.4.1 real output).
 */
import { lamDeck, redisCli, term, runRedis, bang, two, cot, box, steps, card, icards, iconSvg, hub, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-10-1',
  code: 'RDS 10.1',
  title: 'The config file, and the settings that matter',
  sub: 'redis.conf · precedence · the dozen decisions · live inspection · config drift',
};

/* SVG 1 — Everyday analogy: 200 factory gauges vs 12 switches you must set. */
const cockpitPanel = () => {
  let dials = '';
  for (let r = 0; r < 3; r++) {
    for (let col = 0; col < 6; col++) {
      const cx = 78 + col * 92, cy = 96 + r * 58;
      const ang = ((r * 6 + col) * 47 % 240) - 210;
      const rad = (ang * Math.PI) / 180;
      const nx = (cx + 11 * Math.cos(rad)).toFixed(1), ny = (cy + 11 * Math.sin(rad)).toFixed(1);
      dials += `<circle cx="${cx}" cy="${cy}" r="18" fill="#e9eef3" stroke="#9fb0c0" stroke-width="2"/>` +
        `<line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="#6c7d8e" stroke-width="2.5" stroke-linecap="round"/>` +
        `<circle cx="${cx}" cy="${cy}" r="2.5" fill="#6c7d8e"/>`;
    }
  }
  const sw = [
    ['bind / mode', '#c0392b'], ['auth / ACL', '#c0392b'],
    ['maxmemory', '#e08a1e'], ['appendonly', '#2f7d4f'],
    ['dir / logfile', '#336791'], ['timeouts', '#336791'],
  ];
  let toggles = '';
  sw.forEach(([lbl, mau], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 678 + col * 202, y = 70 + row * 58;
    toggles += `<rect x="${x}" y="${y}" width="188" height="44" rx="9" fill="#fff" stroke="${mau}" stroke-width="2.2"/>` +
      `<rect x="${x + 10}" y="${y + 12}" width="34" height="20" rx="10" fill="${mau}"/>` +
      `<circle cx="${x + 34}" cy="${y + 22}" r="7.5" fill="#fff"/>` +
      `<text x="${x + 54}" y="${y + 28}" font-size="16" font-weight="700" fill="#262626">${lbl}</text>`;
  });
  return `<svg viewBox="0 0 1110 282" width="1110" height="282" font-family="Arial">
  <rect x="14" y="10" width="588" height="262" rx="14" fill="#f7f9fb" stroke="#c9d5e2" stroke-width="2.5"/>
  <text x="308" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#4f6272">~188 factory-calibrated gauges</text>
  ${dials}
  <text x="308" y="256" text-anchor="middle" font-size="17" fill="#666">tuned by Redis engineers — leave alone unless measured</text>
  <path d="M612,140 L644,140" stroke="#e08a1e" stroke-width="4"/><path d="M638,131 L654,140 L638,149 z" fill="#e08a1e"/>
  <rect x="658" y="10" width="438" height="262" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="877" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">~12 switches YOU must decide</text>
  ${toggles}
  <text x="877" y="256" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">set deliberately — keep the file in sync</text>
</svg>`;
};

/* SVG 2 — Four sources of Redis configuration & CONFIG REWRITE feedback loop. */
const configFlow = () => `<svg viewBox="0 0 1110 338" width="1110" height="338" font-family="Arial">
  <defs>
    <marker id="arrO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="20" width="286" height="150" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="153" y="49" text-anchor="middle" font-size="16" font-weight="800" fill="#336791">1 · CONFIG FILE</text>
  <text x="153" y="84" text-anchor="middle" font-size="24" font-weight="800" fill="#245077" font-family="Menlo,monospace">redis.conf</text>
  <text x="153" y="116" text-anchor="middle" font-size="18" fill="#444">read top to bottom</text>
  <text x="153" y="144" text-anchor="middle" font-size="18" fill="#444">last duplicate wins</text>

  <line x1="298" y1="95" x2="406" y2="95" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arrO)"/>
  <text x="354" y="65" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">overridden</text>
  <text x="354" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">by</text>

  <rect x="412" y="20" width="286" height="150" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="49" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">2 · CLI FLAGS</text>
  <text x="555" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#9a4a12" font-family="Menlo,monospace">--maxmemory 2gb</text>
  <text x="555" y="116" text-anchor="middle" font-size="18" fill="#444">beats the config file</text>
  <text x="555" y="144" text-anchor="middle" font-size="18" fill="#444">how Docker images start</text>

  <line x1="700" y1="95" x2="808" y2="95" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arrO)"/>
  <text x="756" y="65" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">overridden</text>
  <text x="756" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">by</text>

  <rect x="814" y="20" width="286" height="150" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="957" y="49" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">3 · RUNTIME (RAM)</text>
  <text x="957" y="84" text-anchor="middle" font-size="24" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">CONFIG SET</text>
  <text x="957" y="116" text-anchor="middle" font-size="18" fill="#444">immediate, RAM only</text>
  <text x="957" y="144" text-anchor="middle" font-size="18" fill="#a52a1d" font-weight="700">vanishes on restart</text>

  <path d="M957,170 L957,264 L790,264" fill="none" stroke="#2f7d4f" stroke-width="3.5"/>
  <path d="M320,264 L153,264 L153,177" fill="none" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arrG)"/>

  <rect x="320" y="218" width="470" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="555" y="254" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">4 · CONFIG REWRITE (closes loop)</text>
  <text x="555" y="286" text-anchor="middle" font-size="18" fill="#333">writes live changes back · keeps comments</text>

  <text x="153" y="324" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">INFO server → config_file</text>
  <text x="957" y="324" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">fails if started with no file</text>
</svg>`;

/* SVG 3 — Proportional split: ~12 decisions vs ~188 tuned defaults. */
const defaultsBar = () => `<svg viewBox="0 0 1110 124" width="1110" height="124" font-family="Arial">
  <text x="74" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">You decide</text>
  <text x="618" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Shipped defaults in redis.conf (~200 directives)</text>
  <rect x="16" y="34" width="116" height="50" rx="9" fill="#e08a1e"/>
  <text x="74" y="67" text-anchor="middle" font-size="23" font-weight="800" fill="#fff">~12</text>
  <rect x="142" y="34" width="952" height="50" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="618" y="67" text-anchor="middle" font-size="21" font-weight="700" fill="#245077">~188 carefully chosen defaults — do not tune without a measurement</text>
  <text x="555" y="114" text-anchor="middle" font-size="18" fill="#555">CONFIG GET '*' | wc -l prints 584 lines (292 pairs) — every default encodes a measured trade-off.</text>
</svg>`;

/* SVG 4 — Diffing an inherited production instance against a clean default start. */
const diffDiagram = () => `<svg viewBox="0 0 1110 92" width="1110" height="92" font-family="Arial">
  <defs><marker id="arrD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="10" y="6" width="315" height="80" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="167" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Throwaway :7777</text>
  <text x="167" y="66" text-anchor="middle" font-size="17" fill="#555">no config → pure defaults</text>
  <circle cx="364" cy="46" r="26" fill="#e08a1e"/>
  <text x="364" y="53" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Menlo,monospace">diff</text>
  <rect x="404" y="6" width="315" height="80" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="561" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Production :6379</text>
  <text x="561" y="66" text-anchor="middle" font-size="17" fill="#555">live CONFIG GET '*'</text>
  <line x1="722" y1="46" x2="778" y2="46" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arrD)"/>
  <rect x="784" y="6" width="316" height="80" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="942" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Exact Delta</text>
  <text x="942" y="66" text-anchor="middle" font-size="17" fill="#555">only settings that changed</text>
</svg>`;

/* SVG 5 — Config drift timeline: live fix vs untouched file → reboot disaster. */
const driftTimeline = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs><marker id="arrR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <text x="180" y="24" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Day 1 — Incident Fix</text>
  <text x="555" y="24" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">8 Months Later</text>
  <text x="925" y="24" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">After Reboot</text>

  <rect x="16" y="40" width="330" height="82" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="181" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">CONFIG SET maxmemory 8gb</text>
  <text x="181" y="102" text-anchor="middle" font-size="17" fill="#444">live RAM updated → recovers</text>

  <line x1="181" y1="124" x2="181" y2="174" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4"/>
  <rect x="108" y="135" width="146" height="28" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.5"/>
  <text x="181" y="155" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">≠ drifted!</text>

  <rect x="16" y="176" width="330" height="82" rx="11" fill="#f5f5f5" stroke="#8a8a8a" stroke-width="2.5"/>
  <text x="181" y="208" text-anchor="middle" font-size="19" font-weight="800" fill="#404040" font-family="Menlo,monospace">maxmemory 4gb</text>
  <text x="181" y="238" text-anchor="middle" font-size="17" fill="#666">redis.conf on disk untouched</text>

  <line x1="352" y1="149" x2="424" y2="149" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arrR)"/>

  <rect x="430" y="92" width="250" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Routine Reboot</text>
  <text x="555" y="158" text-anchor="middle" font-size="18" fill="#444">RAM state is wiped</text>
  <text x="555" y="184" text-anchor="middle" font-size="18" fill="#444">reloads old redis.conf</text>

  <line x1="686" y1="149" x2="752" y2="149" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arrR)"/>

  <rect x="758" y="42" width="336" height="214" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="926" y="78" text-anchor="middle" font-size="23" font-weight="800" fill="#b0281a">Same Outage Returns</text>
  <text x="926" y="116" text-anchor="middle" font-size="18" font-weight="700" fill="#404040" font-family="Menlo,monospace">maxmemory → back to 4gb</text>
  <text x="926" y="148" text-anchor="middle" font-size="18" font-weight="700" fill="#404040" font-family="Menlo,monospace">appendonly → reverted</text>
  <text x="926" y="182" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">requirepass → GONE!</text>
  <text x="926" y="226" text-anchor="middle" font-size="17" fill="#666">and nobody remembers the old fix</text>
</svg>`;

/* SVG 6 — Three habits that close the config drift gap. */
const driftHabits = () => `<svg viewBox="0 0 1110 86" width="1110" height="86" font-family="Arial">
  <rect x="6" y="4" width="346" height="78" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="179" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">1 · CONFIG REWRITE</text>
  <text x="179" y="64" text-anchor="middle" font-size="16" fill="#444">run after CONFIG SET · check OK</text>

  <rect x="382" y="4" width="346" height="78" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">2 · Edit in Git &amp; reload</text>
  <text x="555" y="64" text-anchor="middle" font-size="16" fill="#444">file stays single source of truth</text>

  <rect x="758" y="4" width="346" height="78" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="931" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">3 · 10-line drift monitor</text>
  <text x="931" y="64" text-anchor="middle" font-size="16" fill="#444">compare CONFIG GET vs expected</text>
</svg>`;

const T = 'terminal · redis-cli · Redis 7.4.1';

export const slides = lamDeck({ chuong: 'Chapter 10 — Running Redis', bai: '10.1' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'The config file, and<br>the settings that matter',
    sub: '~200 directives in redis.conf — the dozen decisions<br>that count, and how live state drifts from disk.',
  },

  /* 2 · Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    body: `
<ul>
  <li>Where config <b>actually comes from</b> — 4-step precedence &amp; ${c('INFO server')}</li>
  <li>The <b>dozen directives</b> you must choose — and why ~188 defaults stay as-is</li>
  <li>A complete <b>30-line production ${c('redis.conf')}</b> worth starting from</li>
  <li>How to inspect <b>live config</b> with ${c('CONFIG GET')} and diff an inherited server against clean defaults</li>
  <li>How <b>config drift</b> causes repeat outages (and vanished passwords) — and three habits that stop it</li>
</ul>
${box('Worth reading once', 'The shipped annotated <b>redis.conf</b> (Redis 7.4) explains the trade-off behind every directive in plain prose. Reading it end to end once is the fastest way to learn what Redis can be told to do.', 'lam')}`,
  },

  /* 3 · Everyday example first */
  {
    t: 'Everyday example: 200 gauges, 12 switches',
    body: `
${cockpitPanel()}
<p style="font-size:22px;margin:0">Think of ${c('redis.conf')} like a machine control console: hundreds of factory-calibrated dials, but only <b>about a dozen primary switches</b> you actually have to decide — and flipping a switch live without updating the logbook creates a hidden trap.</p>
${two(
  box('1 · Know the dozen switches', 'Network, auth, memory cap, durability, paths, and timeouts decide whether Redis survives production.', 'xanh'),
  box('2 · Watch the live vs file gap', 'What is <b>running in RAM</b> and what is <b>written in the file</b> can disagree silently until the next reboot.', 'do2'),
)}`,
  },

  /* 4 · Config precedence & feedback loop */
  {
    t: 'Where configuration actually comes from',
    body: `
${configFlow()}
${box('Never guess which file loaded', `Redis reads ${c('redis.conf')} top to bottom (last duplicate wins), then applies CLI flags, then runtime ${c('CONFIG SET')}. Always verify the active file via ${c('INFO server')} — not the file you assume it read.`, 'lam')}`,
  },

  /* 5 · Inspecting what the server actually loaded */
  {
    t: 'Checking what this server really loaded',
    body: `
${runRedis(
`redis-cli CONFIG GET dir
redis-cli INFO server | grep -E "config_file|redis_version|process_id|uptime_in_days|executable"
ps -o args= -C redis-server
redis-server --version`,
`1) "dir"
2) "/var/lib/redis"
redis_version:7.4.1
process_id:1284
uptime_in_days:41
executable:/usr/bin/redis-server
config_file:/etc/redis/redis.conf
/usr/bin/redis-server 127.0.0.1:6379
Redis server v=7.4.1 sha=00000000:0 malloc=jemalloc-5.3.0 bits=64`,
  { sm: true, title: T, hl: [2, 3], hlOut: [3, 7, 8] },
)}
${box('Reading the real output', `${c('config_file:/etc/redis/redis.conf')} proves which file this PID loaded, while ${c('ps -o args=')} reveals any command-line flags overriding it.`, 'xanh')}`,
  },

  /* 6 · Four sources, four traps */
  {
    t: 'Four sources, four operational traps',
    body: `
${icards([
  [iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#336791'),
    '1 · The file (if given)', `Read top to bottom; <b>last directive wins</b> on duplicates. Always trust ${c('config_file')} in ${c('INFO server')}, not the path you edited.`],
  [iconSvg('<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>', '#e08a1e'),
    '2 · Command-line overrides', `Flags like ${c('--maxmemory 2gb')} override the file. Official <b>Docker</b> images pass flags — so a container may ignore a mounted ${c('redis.conf')}.`],
  [iconSvg('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', '#c0392b'),
    '3 · CONFIG SET at runtime', 'Changes the server in RAM, <b>not the file</b>. Survives until restart, then vanishes — the #1 source of “we set that months ago” (9.5).'],
  [iconSvg('<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>', '#2f7d4f'),
    '4 · CONFIG REWRITE', 'Writes live config back to disk, keeping comments and rewriting only diffs. <b>Fails</b> if started without a config file (e.g. flag-only Docker).'],
], 2, { fs: 19 })}
${box('Docker warning', `If a container starts with flags and no ${c('redis.conf')}, ${c('CONFIG REWRITE')} cannot persist anything — mount a config file and pass its path explicitly.`, 'do2')}`,
  },

  /* 7 · Hub diagram: The twelve directives that matter */
  {
    t: 'The twelve directives that matter',
    body: hub(['redis.conf', '12 choices'], [
      { t: 'bind + protected-mode', s: 'interfaces & safety net (10.2)', mau: '#c0392b' },
      { t: 'requirepass / ACL', s: 'authentication (10.3)', mau: '#c0392b' },
      { t: 'maxmemory + policy', s: 'RAM cap & eviction (9.2)', mau: '#e08a1e' },
      { t: 'appendonly + save', s: 'durability & RPO (9.5)', mau: '#2f7d4f' },
      { t: 'dir + logfile', s: 'writable data & log paths', mau: '#336791' },
      { t: 'timeout + keepalive', s: 'idle sockets & LBs (10.5)', mau: '#336791' },
    ], { w: 1110, h: 485, bw: 295, bh: 84, fs: 20 }),
  },

  /* 8 · Detailed reference table of the twelve directives */
  {
    t: 'The twelve decisions, explained',
    body: `
${bang(
  ['Directives', 'What they decide', 'Risk if left wrong'],
  [
    [`${c('bind')} + ${c('protected-mode')}`, 'Network interfaces to listen on & safety net (10.2)', 'The two most important lines — accidental public exposure'],
    [`${c('requirepass')} / ACL users`, 'Client authentication (10.3)', 'Unauthenticated Redis outside loopback = compromised Redis'],
    [`${c('maxmemory')}<br>+ ${c('maxmemory-policy')}`, 'Memory ceiling & eviction rule when full (9.2)', `Default ${c('0')} grows until the Linux OOM killer kills Redis`],
    [`${c('appendonly')} + ${c('save')}`, 'Persistence mode and target RPO (9.5)', 'Unexpected data loss after a crash or restart'],
    [`${c('dir')} + ${c('logfile')}`, 'Where RDB/AOF files and logs are written', `Unwritable by Redis user → ${c('MISCONF')} or silent missing logs`],
    [`${c('timeout')}<br>+ ${c('tcp-keepalive')}`, `Idle connection cleanup (defaults ${c('0')} and ${c('300')})`, 'Right for pooled apps; wrong behind an aggressive LB (10.5)'],
  ],
  { crit: true, co: 18 },
)}
${box('Notice the pattern', 'Only <b>six paired decisions</b> (~12 directives) govern security, memory, durability, storage, and connections.', 'xanh')}`,
  },

  /* 9 · Production redis.conf (1/2) */
  {
    t: 'A 30-line production redis.conf (1/2)',
    body: two(
      cot(
        redisCli(`# Minimal production redis.conf
bind 127.0.0.1 -::1
protected-mode yes
port 6379
dir /var/lib/redis
logfile /var/log/redis/redis-server.log
loglevel notice

maxmemory 4gb
maxmemory-policy noeviction`, { sm: true, hl: [2, 3, 5, 6, 9, 10] }),
        box('Common startup failure', `Both ${c('dir')} and ${c('logfile')} must be writable by the Redis OS user — top causes of ${c('MISCONF')} and logs silently going nowhere.`, 'do2'),
      ),
      cot(
        card('Network & safety net', `${c('bind 127.0.0.1 -::1')} listens on loopback only (optional IPv6). ${c('protected-mode yes')} stays on as the safety net (Lesson 10.2).`),
        card('Logging at notice', `${c('loglevel notice')} gives clean operational visibility in production without flooding disk.`),
        card('Explicit RAM ceiling', `${c('maxmemory 4gb')} stops the OS OOM killer from ambushing Redis; ${c('noeviction')} fails writes loudly instead of silently dropping keys.`),
      ),
    ),
  },

  /* 10 · Production redis.conf (2/2) */
  {
    t: 'A 30-line production redis.conf (2/2)',
    body: two(
      cot(
        redisCli(`appendonly yes
appendfsync everysec
save 900 1 300 100 60 10000
stop-writes-on-bgsave-error yes

timeout 0
tcp-keepalive 300
maxclients 10000

# slowlog: 5ms, 512 entries (6.5)
slowlog-log-slower-than 5000
slowlog-max-len 512
latency-monitor-threshold 100`, { sm: true, hl: [11, 12, 13] }),
        box('Complete in thirty lines', 'That is a complete production config. Everything omitted is a default that is already right.', 'xanh'),
      ),
      cot(
        card('Durability posture', `${c('appendonly yes')} + ${c('everysec')} with ${c('save')} snapshots and ${c('stop-writes-on-bgsave-error yes')} protect your RPO (Lesson 9.5).`),
        card('Connection pooling', `${c('timeout 0')} (keep idle pooled clients),<br>${c('tcp-keepalive 300')}, and ${c('maxclients 10000')}.`),
        card('The 3 lines people forget', `${c('slowlog-log-slower-than 5000')} (5 ms),<br>${c('slowlog-max-len 512')}, and<br>${c('latency-monitor-threshold 100')} — the lines you wish you had in an incident.`),
      ),
    ),
  },

  /* 11 · Leave the other ~180 defaults alone */
  {
    t: 'Leave the other ~180 defaults alone',
    body: `
${defaultsBar()}
${icards([
  [iconSvg('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>', '#336791'),
    'Encoding thresholds (5.2)', 'Listpack, hash, and zset promotion thresholds are already tuned for real-world memory vs CPU balance.'],
  [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>', '#e08a1e'),
    'LRU sample count (9.2)', `${c('maxmemory-samples 5')} already approximates true LRU closely without burning extra CPU per eviction.`],
  [iconSvg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>', '#2f7d4f'),
    'AOF rewrite triggers (9.4)', 'Auto-rewrite growth percentage and minimum size prevent constant background forks under load.'],
  [iconSvg('<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>', '#b85a2b'),
    'Client output buffers (8.1)', `Per-class soft/hard buffer limits are carefully chosen; prefer ${c('maxmemory-clients')} for a global cap.`],
], 2, { fs: 18 })}
${box('Engineering discipline', 'Changing defaults <b>without a measurement</b> usually makes things worse — the graphs in the Redis docs show why each default was picked.', 'xanh')}`,
  },

  /* 12 · Reading live config with CONFIG GET */
  {
    t: 'Reading live config with CONFIG GET',
    body: two(
      cot(
        redisCli(`redis-cli CONFIG GET 'maxmemory*'
redis-cli CONFIG GET 'append*'
redis-cli CONFIG GET '*' | wc -l`, { sm: true, hl: [1] }),
        box('Glob patterns beat grepping the file', `${c("CONFIG GET 'maxmemory*'")} returns the whole family straight from <b>running memory</b> — faster than grepping ${c('redis.conf')}, and shows what is truly active.`, 'lam'),
        box('New in Redis 7.0: maxmemory-clients', `Adds a separate cap on total <b>client output buffer</b> memory so a few slow subscribers cannot consume the whole instance (Lesson 8.1). ${c('0')} = unlimited; ${c('5%')} is a sensible setting.`, 'xanh'),
      ),
      cot(
        term(`1) "maxmemory"
2) "4294967296"
3) "maxmemory-policy"
4) "noeviction"
5) "maxmemory-samples"
6) "5"
7) "maxmemory-clients"
8) "0"
1) "appendonly"
2) "yes"
3) "appendfsync"
4) "everysec"
584`, { sm: true, title: T, hl: [2, 7, 8, 13] }),
        `<div class="cap" style="font-size:17px">${c('4294967296')} bytes = 4 GB · ${c('584')} lines = 292 pairs</div>`,
      ),
      'r64',
    ),
  },

  /* 13 · Diffing an inherited server against defaults */
  {
    t: 'Diffing an inherited server against defaults',
    body: `
${diffDiagram()}
${runRedis(
`redis-server --port 7777 --daemonize yes --dir /tmp >/dev/null
diff <(redis-cli -p 7777 CONFIG GET '*' | paste - -) \\
     <(redis-cli CONFIG GET '*' | paste - -) | head -8
redis-cli -p 7777 SHUTDOWN NOSAVE 2>/dev/null`,
`< appendonly	no
> appendonly	yes
< maxmemory	0
> maxmemory	4294967296
< maxmemory-policy	noeviction
> maxmemory-policy	noeviction`,
  { sm: true, title: 'terminal · diff against clean default server', hlOut: [2, 4] },
)}
${two(
  box('Not everything is settable live', `${c('databases')}, ${c('appendfilename')}, and ${c('unixsocket')} require a restart — ${c('CONFIG SET')} refuses clearly.`, 'lam'),
  box('Keep redis.conf in Git', 'It is deployment config like any other. A file only on the server is a machine you cannot rebuild.', 'xanh'),
)}`,
  },

  /* 14 · Pitfall: Config drift */
  {
    t: 'Pitfall: config drift — a ticking time bomb',
    body: `
${driftTimeline()}
${two(
  box('Security angle: vanished auth', `Drift also hits ${c('appendonly')}, ${c('maxmemory-policy')}, and <b>most dangerously ${c('requirepass')}</b> — a password added via ${c('CONFIG SET')} silently vanishes on reboot.`, 'do2'),
  box('Why CONFIG REWRITE fails quietly', `${c('CONFIG REWRITE')} returns an error if started without a file (or if the file is not writable) — operators often skip reading the reply and assume it returned ${c('OK')}.`, 'lam'),
)}`,
  },

  /* 15 · Closing the drift gap */
  {
    t: 'Closing the drift gap: wrong vs right',
    body: `
${vsd(
  `<ul style="font-size:20px;gap:6px">
    <li>Patch ${c('maxmemory')} or ${c('requirepass')} via ${c('CONFIG SET')} during an incident and walk away</li>
    <li>Run ${c('CONFIG REWRITE')} without checking it replied ${c('OK')}</li>
    <li>Keep ${c('redis.conf')} only on the server — no version control</li>
    <li>Discover drift 8 months later during a routine reboot</li>
  </ul>`,
  `<ul style="font-size:20px;gap:6px">
    <li>Follow <b>every</b> ${c('CONFIG SET')} with ${c('CONFIG REWRITE')} — and verify ${c('OK')}</li>
    <li>Even better: edit ${c('redis.conf')} in <b>version control</b> and reload deliberately</li>
    <li>Keep the file as the single source of truth</li>
    <li>Alert on drift automatically before any restart</li>
  </ul>`,
  '✗ Drift-prone habits',
  '✓ Drift-proof workflow',
)}
${driftHabits()}
${box('Add a 10-line monitoring check', `Periodically compare ${c('CONFIG GET')} values for ${c('appendonly')}, ${c('maxmemory')}, ${c('maxmemory-policy')}, and non-empty ${c('requirepass')} against expected state. Drift surfaces while it is still a curiosity — not an outage.`, 'xanh')}`,
  },

  /* 16 · Practice exercise */
  {
    t: 'Exercise: audit & harden an inherited server',
    body: `
<p style="margin:0;font-size:22px">You just inherited a live Redis server with no handover notes. Plan the exact commands for each task:</p>
${two(
  cot(
    steps([
      `Verify which ${c('redis.conf')} the running PID actually loaded — and whether CLI flags overrode it.`,
      `Find every active setting that differs from shipped Redis defaults without reading 200 lines.`,
      `Make a live ${c('CONFIG SET maxmemory 4gb')} change survive the next reboot.`,
    ]),
    box('Bonus question', 'Which Redis 7.0+ directive caps total client output buffer RAM so slow Pub/Sub clients cannot starve the server?', 'lam'),
  ),
  box('Solution', `<ul style="font-size:19px;gap:7px;margin:4px 0 0">
    <li><b>1 · Active config:</b> run ${c('redis-cli INFO server')} (${c('config_file')}) and ${c('ps -o args= -C redis-server')}.</li>
    <li><b>2 · Diff vs defaults:</b> start a throwaway server on ${c(':7777')} (${c('--daemonize yes --dir /tmp')}), ${c('diff')} both<br>${c("CONFIG GET '*'")} outputs, then ${c('SHUTDOWN NOSAVE')}.</li>
    <li><b>3 · Persist change:</b> run ${c('CONFIG REWRITE')} and confirm ${c('OK')} — or commit to ${c('redis.conf')} in Git and reload.</li>
    <li><b>Bonus:</b> ${c('maxmemory-clients')} (e.g. ${c('5%')} instead of unlimited ${c('0')}).</li>
  </ul>`, 'xanh'),
)}`,
  },

  /* 17 · Check yourself */
  {
    t: 'Check yourself',
    giua: true,
    body: `
<ol style="font-size:24px;gap:10px">
  <li>You edited ${c('/etc/redis/redis.conf')}, restarted a container, and nothing changed. Give <b>two reasons</b> why — and how to verify what actually loaded.</li>
  <li>What happens when ${c('maxmemory')} is left at ${c('0')}, and why should you leave the other ~180 defaults alone?</li>
  <li>What is <b>config drift</b>, why is it especially dangerous for ${c('requirepass')}, and what three habits prevent it?</li>
</ol>
${box('Answers', '<b>1)</b> CLI flags (like Docker’s entrypoint) override the file, or Redis loaded a different path — verify with <code class="i">INFO server</code> (<code class="i">config_file</code>) and <code class="i">ps</code>.<br><b>2)</b> <code class="i">0</code> allows unlimited RAM growth until the Linux OOM killer kills Redis; the other ~180 defaults are carefully measured trade-offs.<br><b>3)</b> Running RAM diverges from <code class="i">redis.conf</code> after <code class="i">CONFIG SET</code>; a hand-added <code class="i">requirepass</code> vanishes on reboot. Prevent with <code class="i">CONFIG REWRITE</code> (verify <code class="i">OK</code>), Git-managed config reloads, and a 10-line monitoring check.', 'xanh')}`,
  },

  /* 18 · Summary & key terms */
  {
    t: 'Summary & key terms',
    body: `
${bang(
  ['Key term', 'What to remember'],
  [
    [`${c('redis.conf')}`, 'Annotated config file (~200 directives); every directive explains its trade-off'],
    ['Config precedence', `File → CLI flags → ${c('CONFIG SET')} (RAM) → ${c('CONFIG REWRITE')} back to disk`],
    [`${c('INFO server')}`, `Shows ${c('config_file')} this process actually loaded — not always the file you edited`],
    ['The dozen decisions', `${c('bind')}, auth, ${c('maxmemory')} + policy, durability, ${c('dir')}, ${c('logfile')}, timeouts; rest = defaults`],
    ['Config drift', `Running config diverges from disk whenever an incident is patched with ${c('CONFIG SET')}`],
    [`${c('CONFIG REWRITE')}`, `Persists live changes back to ${c('redis.conf')} (keeping comments); always check ${c('OK')}`],
  ],
  { crit: true, co: 18 },
)}
${two(
  box('Next lesson', '<b>10.2 — bind and protected-mode</b>: network interfaces and the safety net for unconfigured Redis.', 'xanh'),
  box('Practice & reference', 'Graded config lab on <b>cuongthai.com/code-lab</b> · Official annotated <b>redis.conf (7.4)</b> on redis.io', 'lam'),
)}`,
  },
]);
