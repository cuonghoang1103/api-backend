/**
 * rds-12-3 — Redis · Chapter 12 · Lesson 12.3 "The diagnostic toolbox" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 12 · Lesson 12.3 — The diagnostic toolbox).
 * Mọi lệnh và output đều lấy nguyên từ bài web nguồn (output chạy thật).
 */
import { lamDeck, runRedis, bang, two, box, steps, icards, iconSvg, hub, flow, vsd, c } from './_rds-chung.mjs';

const zm = (h, z = 0.94) => `<div style="display:flex;flex-direction:column;gap:10px;zoom:${z}">${h}</div>`;
const cw = (t) => `<span style="white-space:nowrap">${c(t)}</span>`;

export const deck = {
  key: 'rds-12-3',
  code: 'RDS 12.3',
  title: 'The diagnostic toolbox',
  sub: 'redis-cli flags · LATENCY · MEMORY · OBJECT · COMMAND · safe MONITOR',
};

/* SVG 1 — ER triage cart: symptom question → built-in diagnostic tool. */
const triageSvg = () => {
  const rows = [
    ['Is it Redis or the host machine?', '--intrinsic-latency 30', 'host scheduling floor', '#c0392b'],
    ['Which key is eating the most RAM?', '--memkeys · OBJECT ENCODING', 'bytes & layout', '#336791'],
    ['Why did latency spike at 02:14?', 'LATENCY DOCTOR', 'spikes by cause', '#e08a1e'],
    ['What commands are hitting prod?', 'INFO commandstats (×2)', 'free traffic diff', '#2f7d4f'],
  ];
  let s = `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">` +
    `<defs><marker id="trA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  rows.forEach(([q, tool, why, mau], i) => {
    const y = 8 + i * 64;
    s += `<rect x="6" y="${y}" width="444" height="52" rx="10" fill="#fffaf5" stroke="#d8bfa6" stroke-width="2.2"/>`;
    s += `<text x="24" y="${y + 33}" font-size="19" font-weight="700" fill="#333">${q}</text>`;
    s += `<line x1="456" y1="${y + 26}" x2="544" y2="${y + 26}" stroke="#b85a2b" stroke-width="3" marker-end="url(#trA)"/>`;
    s += `<rect x="554" y="${y}" width="550" height="52" rx="10" fill="${mau}14" stroke="${mau}" stroke-width="2.5"/>`;
    s += `<text x="572" y="${y + 32}" font-size="17" font-weight="800" fill="${mau}" font-family="Menlo,Consolas,monospace">${tool}</text>`;
    s += `<text x="1088" y="${y + 32}" text-anchor="end" font-size="17" fill="#555">${why}</text>`;
  });
  return s + '</svg>';
};

/* SVG 3 — --bigkeys (element count) vs --memkeys (bytes). */
const bigVsMemSvg = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <rect x="8" y="6" width="532" height="194" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="28" y="38" font-size="20" font-weight="800" fill="#245077">tiny:ids — 500,000 tiny integer fields</text>
  <text x="28" y="84" font-size="17" font-weight="700" fill="#444">Fields</text>
  <rect x="112" y="64" width="330" height="28" rx="6" fill="#336791"/>
  <text x="454" y="84" font-size="17" font-weight="800" fill="#245077">500k</text>
  <text x="28" y="128" font-size="17" font-weight="700" fill="#444">Bytes</text>
  <rect x="112" y="108" width="68" height="28" rx="6" fill="#7fa4c4"/>
  <text x="192" y="128" font-size="17" fill="#555">small RAM footprint</text>
  <text x="28" y="176" font-size="18" font-weight="700" fill="#245077">Winner of --bigkeys (by element count)</text>

  <rect x="570" y="6" width="532" height="194" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="590" y="38" font-size="20" font-weight="800" fill="#a52a1d">sess:archive — 50 megabyte-sized fields</text>
  <text x="590" y="84" font-size="17" font-weight="700" fill="#444">Fields</text>
  <rect x="674" y="64" width="22" height="28" rx="6" fill="#d98a82"/>
  <text x="708" y="84" font-size="17" fill="#555">only 50 fields</text>
  <text x="590" y="128" font-size="17" font-weight="700" fill="#444">Bytes</text>
  <rect x="674" y="108" width="330" height="28" rx="6" fill="#c0392b"/>
  <text x="1016" y="128" font-size="17" font-weight="800" fill="#a52a1d">huge!</text>
  <text x="590" y="176" font-size="18" font-weight="700" fill="#a52a1d">Winner of --memkeys — the real memory hog</text>
</svg>`;

/* SVG 4 — --intrinsic-latency settles Redis vs Host machine. */
const intrinsicSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs><marker id="inA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <rect x="195" y="6" width="720" height="48" rx="10" fill="#1e1e1e" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="37" text-anchor="middle" font-size="19" font-weight="700" fill="#ffd54f" font-family="Menlo,Consolas,monospace">redis-cli --intrinsic-latency 30   (run on Redis host)</text>
  <path d="M420,54 L275,90" stroke="#404040" stroke-width="3" marker-end="url(#inA)"/>
  <path d="M690,54 L835,90" stroke="#404040" stroke-width="3" marker-end="url(#inA)"/>

  <rect x="8" y="96" width="532" height="192" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="274" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Case A — Redis is the problem</text>
  <text x="28" y="164" font-size="18" fill="#333">Host floor (<tspan font-family="Menlo,monospace" font-weight="700">--intrinsic-latency</tspan>):</text>
  <text x="518" y="164" text-anchor="end" font-size="20" font-weight="800" fill="#1f6b40">40 µs</text>
  <rect x="28" y="176" width="10" height="18" rx="4" fill="#2f7d4f"/>
  <text x="28" y="220" font-size="18" fill="#333">Observed (<tspan font-family="Menlo,monospace" font-weight="700">--latency</tspan>):</text>
  <text x="518" y="220" text-anchor="end" font-size="20" font-weight="800" fill="#c0392b">200 ms</text>
  <rect x="28" y="232" width="490" height="18" rx="4" fill="#c0392b"/>
  <text x="274" y="274" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Host is fine → inspect commands, fork, eviction.</text>

  <rect x="570" y="96" width="532" height="192" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="836" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Case B — The machine is the problem</text>
  <text x="590" y="164" font-size="18" fill="#333">Host floor (<tspan font-family="Menlo,monospace" font-weight="700">--intrinsic-latency</tspan>):</text>
  <text x="1080" y="164" text-anchor="end" font-size="20" font-weight="800" fill="#c0392b">30 ms!</text>
  <rect x="590" y="176" width="380" height="18" rx="4" fill="#c0392b"/>
  <text x="590" y="224" font-size="18" fill="#444">Noisy neighbour · throttled container · hypervisor</text>
  <text x="590" y="250" font-size="18" fill="#444">Redis is not even involved in this measurement.</text>
  <text x="836" y="276" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">No Redis tuning will help — fix or move the host.</text>
</svg>`;

/* SVG 5 — LATENCY tracks spikes by event type (cause). */
const latencyEventsSvg = () => {
  const ev = [
    ['command', 'Slow command blocked the event loop', '#c0392b'],
    ['fork', 'RDB / AOF background fork stalled Redis', '#e08a1e'],
    ['expire-cycle', 'Active TTL expiration swept many keys', '#b85a2b'],
    ['aof-write', 'Disk write or fsync stalled the append file', '#336791'],
    ['eviction-del', 'Freeing keys at maxmemory took too long', '#2f7d4f'],
  ];
  let s = `<svg viewBox="0 0 1110 288" width="1110" height="288" font-family="Arial">` +
    `<defs><marker id="ltA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  s += `<rect x="8" y="88" width="246" height="112" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>`;
  s += `<text x="131" y="136" text-anchor="middle" font-size="25" font-weight="800" fill="#a52a1d">214 ms spike</text>`;
  s += `<text x="131" y="168" text-anchor="middle" font-size="18" fill="#555">same symptom to client</text>`;
  ev.forEach(([name, desc, mau], i) => {
    const y = 8 + i * 56;
    s += `<path d="M254,144 L344,${y + 23}" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ltA)"/>`;
    s += `<rect x="352" y="${y}" width="750" height="46" rx="10" fill="${mau}12" stroke="${mau}" stroke-width="2.2"/>`;
    s += `<rect x="364" y="${y + 8}" width="168" height="30" rx="6" fill="${mau}"/>`;
    s += `<text x="448" y="${y + 29}" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Menlo,Consolas,monospace">${name}</text>`;
    s += `<text x="550" y="${y + 29}" font-size="19" fill="#333">${desc}</text>`;
  });
  return s + '</svg>';
};

/* SVG 6 — OBJECT ENCODING: compact flat buffer vs general pointer-heavy structure. */
const encodingSvg = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <defs><marker id="enA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="6" width="468" height="230" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="242" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Compact flat encodings</text>
  <rect x="38" y="58" width="82" height="44" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="120" y="58" width="82" height="44" fill="#d9f0e2" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="202" y="58" width="82" height="44" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="284" y="58" width="82" height="44" fill="#d9f0e2" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="366" y="58" width="80" height="44" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="79" y="86" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">f1</text>
  <text x="161" y="86" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">v1</text>
  <text x="243" y="86" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">f2</text>
  <text x="325" y="86" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">v2</text>
  <text x="406" y="86" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">…</text>
  <text x="242" y="142" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">listpack · intset · listpackex</text>
  <text x="242" y="176" text-anchor="middle" font-size="18" fill="#444">Contiguous bytes — no per-entry pointers</text>
  <text x="242" y="210" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Cheap RAM · fast CPU cache</text>

  <line x1="484" y1="120" x2="620" y2="120" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#enA)"/>
  <text x="552" y="92" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">crosses limit</text>
  <text x="552" y="150" text-anchor="middle" font-size="16" fill="#666">converts up</text>

  <rect x="634" y="6" width="468" height="230" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="868" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">General structures</text>
  <rect x="664" y="58" width="96" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <rect x="818" y="58" width="96" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <rect x="972" y="58" width="96" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <line x1="760" y1="80" x2="812" y2="80" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#enA)"/>
  <line x1="914" y1="80" x2="966" y2="80" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#enA)"/>
  <text x="712" y="86" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">bucket</text>
  <text x="866" y="86" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">entry</text>
  <text x="1020" y="86" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">entry</text>
  <text x="868" y="142" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">hashtable · skiplist · quicklist</text>
  <text x="868" y="176" text-anchor="middle" font-size="18" fill="#444">Pointers &amp; headers on every item</text>
  <text x="868" y="210" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">Much larger RAM — check encoding first</text>
</svg>`;

/* Crisp 1-colour icons for icards. */
const icoClock = iconSvg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/><path d="M9 2h6"/><path d="M12 2v3"/>', '#c0392b', 42);
const icoChip = iconSvg('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>', '#336791', 42);
const icoBox = iconSvg('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>', '#2f7d4f', 42);
const icoGauge = iconSvg('<path d="M12 14l4-4"/><path d="M3.5 16a9 9 0 1 1 17 0"/><path d="M5 19h14"/>', '#c0392b', 42);
const icoAlert = iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 9v5"/><circle cx="12" cy="17" r=".8" fill="#c0392b"/>', '#e08a1e', 42);
const icoEye = iconSvg('<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/>', '#a52a1d', 42);

export const slides = lamDeck({ chuong: 'Chapter 12 — Diagnosing Redis', bai: '12.3' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'The diagnostic toolbox',
    sub: 'Organised by the question each tool answers —<br>so during an incident you are choosing, not remembering.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    body: steps([
      `<b>Production-safe ${c('redis-cli')} flags</b>: ${c('--scan')}, ${c('--bigkeys')}, ${c('--memkeys')}, ${c('--hotkeys')}, ${c('--stat')}, ${cw('--latency-*')}, ${c('--rdb')}, ${c('--pipe')}`,
      `<b>${cw('--intrinsic-latency')}</b>: the one check that settles whether the culprit is Redis or the host machine`,
      `<b>Three command families</b>: ${c('LATENCY')} (by cause), ${c('MEMORY')} (bytes &amp; purge), ${c('OBJECT')} (encoding &amp; policy)`,
      `<b>${c('COMMAND')} introspection</b>: ${cw('COMMAND INFO')} flags (${c('denyoom')}, ${c('movablekeys')}), ${cw('COMMAND GETKEYS')} &amp; ${cw('COMMAND DOCS')}`,
      `<b>Safe live traffic inspection</b>: why ${c('MONITOR')} hurts prod, replacing it with ${cw('INFO commandstats')}, plus 5 companion tools`,
    ]) +
    box('Good news before you start', 'Almost everything you need to diagnose Redis <b>ships with Redis</b>, and most of it is <b>safe to run on production</b>.', 'xanh'),
  },

  /* 3 — Everyday analogy FIRST */
  {
    t: 'Everyday analogy: an ER triage cart',
    body: triageSvg() +
      `<p style="font-size:22px;margin:0">In an emergency room, doctors never dump a drawer on the floor searching for tools. Each drawer is labelled by the <b>question it answers</b> — so under pressure you choose instead of guessing.</p>` +
      two(
        box('Why organise by question', 'During a 2 a.m. outage, memory fails. Mapping symptom → command keeps your first action fast and safe.', 'xanh'),
        box('Built-in & non-blocking', 'Flags like ' + c('--scan') + ', ' + c('--bigkeys') + ', ' + c('--memkeys') + ' and ' + cw('--hotkeys') + ' use ' + c('SCAN') + ' cursors underneath — safe on live traffic.', 'lam'),
      ),
  },

  /* 4 — Hub overview of redis-cli flags */
  {
    t: 'redis-cli: the diagnostic flags map',
    body: hub(['redis-cli', 'flags'], [
      { t: 'Key discovery', s: '--scan · --bigkeys · --memkeys', mau: '#336791' },
      { t: 'Hot keys', s: '--hotkeys (needs LFU policy)', mau: '#e08a1e' },
      { t: 'Live pulse', s: '--stat -i 2 (1 line / interval)', mau: '#2f7d4f' },
      { t: 'Latency & host', s: '--latency-dist · --intrinsic', mau: '#c0392b' },
      { t: 'Wire snapshot', s: '--rdb /tmp/snap.rdb (forks!)', mau: '#b85a2b' },
      { t: 'Bulk & scripts', s: '--pipe · --no-raw --json', mau: '#336791' },
    ], { h: 370, bw: 300, bh: 72, fs: 20 }) +
    box('Under the hood: SCAN cursors', 'Every scanning flag (' + c('--scan') + ', ' + c('--bigkeys') + ', ' + c('--memkeys') + ', ' + c('--hotkeys') + ') iterates with a cursor and <b>never blocks</b> the event loop (Lesson 2.3) — that is why they exist.', 'lam'),
  },

  /* 5 — Scanning & baseline flags: real commands + real output */
  {
    t: 'redis-cli flags in action',
    body: runRedis(
      `redis-cli --scan --pattern 'sess:*' --count 200 | head -3   # safe KEYS
redis-cli --bigkeys                     # biggest key per type, by element count
redis-cli --memkeys                     # biggest key by MEMORY USAGE
redis-cli --hotkeys                     # most accessed — requires an LFU policy
redis-cli --intrinsic-latency 30        # the machine's own latency floor`,
      `sess:9f2a1c
sess:41b8e0
sess:7c2d91
[00.00%] Biggest hash found so far 'sess:archive' with 412880 bytes
Max latency so far: 1 microseconds.
Max latency so far: 24 microseconds.
Max latency so far: 41 microseconds.
41 microseconds — the system can deliver this baseline.`,
      { sm: true, hlOut: [4, 8] },
    ) +
    box('Other flags worth knowing',
      `${c('--stat -i 2')} (live 1-line pulse) · ${c('--latency-history -i 10')} (over time) · ${c('--latency-dist')} (colour histogram) · ${c('--rdb /tmp/snap.rdb')} (pull snapshot) · ${c('--pipe < commands.txt')} (mass insert) · ${c('--no-raw --json GET somekey')} (machine-readable).`,
      'lam'),
  },

  /* 6 — --bigkeys vs --memkeys + hotkeys & rdb caveats */
  {
    t: '--bigkeys vs --memkeys, --hotkeys & --rdb',
    body: bigVsMemSvg() +
      bang(['Flag', 'What it really does', 'Watch out for'], [
        [cw('--bigkeys') + '<br>vs ' + cw('--memkeys'), 'Element count vs actual ' + cw('MEMORY USAGE') + ' bytes (Lesson 9.1)', '50 MB-valued fields beat 500k tiny ints — only ' + cw('--memkeys') + ' shows it'],
        [cw('--hotkeys'), 'Finds most accessed keys via ' + cw('OBJECT FREQ'), 'Requires an ' + cw('*-lfu') + ' policy (Lesson 9.2); errors on LRU — not a bug'],
        [cw('--rdb /tmp/snap.rdb'), 'Requests full sync and writes RDB locally over the wire', '<b>Forks the primary</b> (Lesson 9.3) — great for local debug, not hourly'],
      ], { crit: true, co: 18 }),
  },

  /* 7 — --intrinsic-latency: settling Redis vs Host */
  {
    t: '--intrinsic-latency settles the argument',
    body: intrinsicSvg() +
      two(
        box('Run it ON the Redis host', 'Never run ' + c('--intrinsic-latency') + ' from your laptop. It measures the OS scheduling latency of whichever machine runs the command — with zero Redis involvement.', 'do2'),
        box('Pair with live latency flags', 'Use ' + c('--latency-history -i 10') + ' to watch spikes over time and ' + c('--latency-dist') + ' for a colour latency histogram while debugging.', 'lam'),
      ),
  },

  /* 8 — The three command families overview */
  {
    t: 'The three built-in command families',
    body: icards([
      [icoClock, 'LATENCY', 'Tracks spikes by <b>event cause</b> — separates slow commands from forks or disk writes.'],
      [icoChip, 'MEMORY', 'Measures exact key bytes, diagnoses fragmentation, and can ask jemalloc to release pages.'],
      [icoBox, 'OBJECT', 'Inspects one key’s internal <b>encoding</b>, reference count, idle time, or LFU frequency.'],
    ], 3, { fs: 19 }) +
    bang(['Family', 'Key subcommands', 'Prerequisite / caveat'], [
      [c('LATENCY'), `${c('LATEST')} · ${c('HISTORY <ev>')} · ${c('DOCTOR')} · ${c('RESET')}`, `Off until ${c('latency-monitor-threshold')} is set (> 0)`],
      [c('MEMORY'), `${c('USAGE <k> SAMPLES 0')} · ${c('DOCTOR')} · ${c('PURGE')}`, `${c('PURGE')} is synchronous — can pause briefly on large RAM`],
      [c('OBJECT'), `${c('ENCODING')} · ${c('REFCOUNT')} · ${c('IDLETIME')} · ${c('FREQ')}`, `${c('IDLETIME')} needs LRU; ${c('FREQ')} needs an ${c('*-lfu')} policy`],
    ], { crit: true, co: 19 }) +
    box('First-minute triage order', `Run ${c('LATENCY DOCTOR')} for stalls, ${c('MEMORY DOCTOR')} for RAM bloat, and ${c('OBJECT ENCODING')} for one suspicious key.`, 'xanh'),
  },

  /* 9 — LATENCY family: real commands & output */
  {
    t: 'LATENCY: catching and diagnosing spikes',
    body: zm(runRedis(
      `redis-cli CONFIG SET latency-monitor-threshold 100
redis-cli LATENCY LATEST
redis-cli LATENCY HISTORY command | head -4
redis-cli LATENCY DOCTOR | head -6
redis-cli LATENCY RESET`,
      `OK
1) 1) "command"
   2) (integer) 1755949214
   3) (integer) 214
   4) (integer) 214
1755949214 214
1755949104 188
1755948994 141
Dave, I have observed the system, and here is my analysis:
1. command: 12 latency spikes (average 184ms, mean deviation 41ms,
   period 88.40 sec). Worst all time event 214ms.
OK`,
      { sm: true, hl: [1], hlOut: [2, 10, 11] },
    ), 0.92) +
    box('Set threshold = 100 on every instance today', 'When ' + cw('latency-monitor-threshold') + ' is 0, Redis records <b>nothing</b>. Turn it on while everything is calm — you cannot inspect history you never recorded.', 'do2'),
  },

  /* 10 — Why LATENCY tracks event types */
  {
    t: 'LATENCY tracks spikes by event type, not command',
    body: latencyEventsSvg() +
      two(
        box('Separates slow command from fork', 'When clients stall for 214 ms, ' + c('LATENCY') + ' tells you whether it was a ' + c('command') + ' or an RDB ' + c('fork') + ' (Lesson 12.2) — not guesswork.', 'xanh'),
        box('Reading LATENCY LATEST', 'Each entry returns: event name, Unix timestamp of latest spike, latest duration (ms), and worst all-time duration (ms).', 'lam'),
      ),
  },

  /* 11 — MEMORY & OBJECT: real commands + output */
  {
    t: 'MEMORY & OBJECT: inspecting bytes and keys',
    body: zm(runRedis(
      `redis-cli MEMORY USAGE sess:9f2a1c SAMPLES 0
redis-cli MEMORY DOCTOR
redis-cli MEMORY PURGE
redis-cli OBJECT ENCODING mykey
redis-cli OBJECT REFCOUNT mykey
redis-cli OBJECT IDLETIME mykey
redis-cli OBJECT FREQ mykey`,
      `312
Sam, I detected a few issues in this Redis instance memory implants:
 * High allocator fragmentation
OK
"listpack"
(integer) 1
(integer) 412
(error) ERR An LFU maxmemory policy is not selected...`,
      { sm: true, hlOut: [1, 3, 5, 8] },
    ), 0.92) +
    two(
      box('MEMORY USAGE SAMPLES 0', 'Samples <b>all</b> nested elements for an exact byte count (here: <b>312 bytes</b> for ' + c('sess:9f2a1c') + ').', 'lam'),
      box('OBJECT FREQ error is normal on LRU', 'Line 8 fails because this instance runs an LRU policy — ' + c('IDLETIME') + ' (412 s) works instead.', ''),
    ),
  },

  /* 12 — OBJECT ENCODING & MEMORY PURGE explained */
  {
    t: 'Inside OBJECT ENCODING & MEMORY PURGE',
    body: encodingSvg() +
      two(
        box('Fastest memory diagnosis', 'When a key is unexpectedly large, run ' + cw('OBJECT ENCODING') + ' first. One call tells you if it spilled from a flat ' + c('listpack') + '/' + c('intset') + ' into a ' + c('hashtable') + ' (Lessons 4.2, 5.2, 5.4).', 'xanh'),
        box('When to run MEMORY PURGE', 'After a bulk delete, asks <b>jemalloc</b> to return freed pages to the OS when ' + c('mem_fragmentation_ratio') + ' stays high — without permanent ' + c('activedefrag') + ' (Lesson 9.1). <b>Synchronous</b>: may pause briefly.', ''),
      ),
  },

  /* 13 — Reading a command you did not write: COMMAND COUNT/INFO/GETKEYS */
  {
    t: 'Reading a command you did not write',
    body: runRedis(
      `redis-cli COMMAND COUNT
redis-cli COMMAND INFO georadius | head -8
redis-cli COMMAND GETKEYS EVAL "return 1" 2 k1 k2 a1
redis-cli COMMAND GETKEYS ZADD myzset 1 a`,
      `(integer) 244
1) "georadius"
2) (integer) -6
3) 1) "write"
   2) "denyoom"
   3) "movablekeys"
…
1) "k1"
2) "k2"
1) "myzset"`,
      { sm: true, hl: [2, 3], hlOut: [5, 6, 8, 9] },
    ) +
    box('Ask the server instead of guessing', 'This Redis instance exposes <b>244 commands</b>. ' + c('COMMAND INFO') + ' prints arity (' + c('-6') + ' = at least 6 args) and flags; ' + c('COMMAND GETKEYS') + ' extracts the exact key arguments (' + c('k1') + ', ' + c('k2') + ') even inside Lua ' + c('EVAL') + '.', 'xanh'),
  },

  /* 14 — movablekeys, denyoom & COMMAND DOCS */
  {
    t: 'Why COMMAND GETKEYS, denyoom & DOCS matter',
    body: flow([
      { t: 'Complex command', s: 'EVAL · GEORADIUS · SORT · XREAD', mau: '#e08a1e' },
      { t: 'COMMAND GETKEYS', s: 'server extracts exact key args', mau: '#336791' },
      { t: 'Safe enforcement', s: 'ACL rules · Cluster slots · proxy', mau: '#2f7d4f' },
    ], { h: 124, fs: 21 }) +
    runRedis(
      `redis-cli COMMAND DOCS SINTERCARD | head -6`,
      `1) "SINTERCARD"
2) 1) "summary"
   2) "Returns the number of members from the intersection of multiple sets."
   3) "since"
   4) "7.0.0"`,
      { sm: true, hlOut: [3, 5] },
    ) +
    two(
      box('movablekeys commands', `${c('EVAL')}, ${c('GEORADIUS')}, ${c('SORT')}, ${c('ZUNIONSTORE')}, ${c('XREAD')} — key positions depend on arguments. Essential for ACLs (10.3) and Cluster routing (11.4).`, 'lam'),
      box('The denyoom flag', `In ${c('COMMAND INFO')}, ${c('denyoom')} tells you a command will be <b>refused when memory is full</b> — check it before trusting writes near maxmemory.`, 'do2'),
    ),
  },

  /* 15 — Pitfall: MONITOR hurts production & leaks secrets */
  {
    t: 'Pitfall: reaching for MONITOR on production',
    body: icards([
      [icoGauge, '~50% throughput hit', 'Redis formats and writes every command from every client — docs benchmark shows roughly half the throughput lost.'],
      [icoAlert, 'Can trigger OOM', 'Streamed lines fill a client output buffer counted toward <b>maxmemory</b> (Lesson 9.1), pushing a full node over the edge.'],
      [icoEye, 'Leaks every secret', 'Prints raw keys and values — including <b>session tokens</b> and user payloads — to anyone watching the terminal.'],
    ], 3, { fs: 18 }) +
    vsd(
      `<p style="font-size:20px;margin:0">Running bare ${cw('redis-cli MONITOR')} on a struggling production node to “see what’s happening”.</p>
       <p style="font-size:19px;margin:8px 0 0">Makes an incident worse, risks OOM, and exposes sensitive values in plain text.</p>`,
      `<p style="font-size:20px;margin:0"><b>3 survival rules:</b></p>
       <p style="font-size:19px;margin:6px 0 0">1) Never on a struggling prod instance.<br>2) Always wrap in ${c('timeout')} + ${c('grep')} (dev only).<br>3) Prefer two ${cw('INFO commandstats')} samples + ${c('diff')}.</p>`,
      '✗ Wrong — default to MONITOR',
      '✓ Right — safe traffic inspection',
    ) +
    box('Why INFO commandstats wins on production',
      `Two snapshots 10 s apart report call counts and per-call cost for every command — answering “what is this instance actually doing?” better than ${c('MONITOR')}, with <b>no streaming and zero cost</b>.`,
      'lam'),
  },

  /* 16 — MONITOR safely vs INFO commandstats diff: real commands + output */
  {
    t: 'MONITOR safely vs INFO commandstats diff',
    body: runRedis(
      `# NEVER leave running. Ten seconds, on a dev box, with a filter.
timeout 10 redis-cli MONITOR | grep -i 'flushall\\|keys\\|config' | head -5
# Safer: sample commandstats twice and diff
redis-cli INFO commandstats > /tmp/a; sleep 10; redis-cli INFO commandstats > /tmp/b
diff /tmp/a /tmp/b | grep '^>' | head -4`,
      `1755949214.882104 [0 10.1.4.22:53114] "KEYS" "user:*"
1755949215.104882 [0 10.1.4.23:41882] "CONFIG" "GET" "maxmemory"
> cmdstat_get:calls=8812204,usec=17624408,usec_per_call=2.00
> cmdstat_keys:calls=42,usec=49468038,usec_per_call=1177810.43
> cmdstat_hgetall:calls=1218,usec=1461600,usec_per_call=1200.00`,
      { sm: true, hl: [4, 5], hlOut: [4, 5] },
    ) +
    two(
      box('Spot the culprit in the diff', `${c('cmdstat_keys')}: 42 calls at <b>1,177,810 µs (~1.18 s)</b> each; ${c('cmdstat_hgetall')}: 1,200 µs; ${c('cmdstat_get')}: 2.00 µs.`, 'do2'),
      box('Better answer — and free', 'Two ' + c('INFO commandstats') + ' snapshots give call counts and per-call cost over 10 seconds with <b>no streaming, no buffer cost, no leaked values</b>.', 'xanh'),
    ),
  },

  /* 17 — Worth installing: companion tools */
  {
    t: 'Companion tools worth installing',
    body: bang(['Tool', 'What it gives you', 'Best moment to use it'], [
      ['<b>RedisInsight</b>', 'Official free GUI: key browser, profiler, slowlog, memory analyser, CLI', 'Exploring an unfamiliar dataset faster than ' + c('--memkeys') + ' + guessing'],
      [c('redis_exporter'), 'Exposes every ' + c('INFO') + ' field (+ optional per-key metrics) to Prometheus', 'Building the production dashboard in Lesson 12.4'],
      [c('redis-rdb-tools') + ' / ' + c('rdb'), 'Parses an RDB snapshot offline into a memory report or CSV', '<b>Zero-impact</b> deep analysis: copy RDB off prod and dissect safely'],
      [c('redis-check-rdb') + '<br>' + c('redis-check-aof'), 'Ships with Redis — verifies backup integrity', 'Verify at backup time (9.5). Copy before ' + c('--fix') + ': it drops corrupt tail!'],
      [c('memtier_benchmark'), 'Mixed read/write ratios, real key patterns &amp; payload sizes', 'Reproducing your real workload instead of synthetic ' + c('redis-benchmark') + ' (11.5)'],
    ], { crit: true, co: 18 }) +
    box('Backup golden rule', 'Verify backups when you <b>create</b> them, not during an outage. Always copy an AOF file before running ' + cw('redis-check-aof --fix') + '.', 'do2'),
  },

  /* 18 — Mini exercise: pick the right tool */
  {
    t: 'Exercise: pick one tool for each symptom',
    body: bang(['#', 'Production question', 'Choose one command / technique'], [
      ['1', 'List keys matching ' + c('sess:*') + ' without blocking prod', '<i>Pause and pick…</i>'],
      ['2', 'Find the single key consuming the most bytes (not element count)', '<i>Pause and pick…</i>'],
      ['3', 'Rule the host VM in or out during a 150 ms slowdown', '<i>Pause and pick…</i>'],
      ['4', 'See whether 200 ms spikes came from a command or an RDB fork', '<i>Pause and pick…</i>'],
      ['5', 'Check why one hash is using far more RAM than expected', '<i>Pause and pick…</i>'],
      ['6', 'See which commands hit prod in the last 10 s without ' + c('MONITOR'), '<i>Pause and pick…</i>'],
    ], { crit: true, co: 18 }) +
    box('Answers',
      `<b>1)</b> ${cw("redis-cli --scan --pattern 'sess:*' --count 200")} · <b>2)</b> ${cw('redis-cli --memkeys')} · <b>3)</b> ${cw('redis-cli --intrinsic-latency 30')} (on the Redis host) · ` +
      `<b>4)</b> ${cw('LATENCY LATEST')} / ${cw('LATENCY DOCTOR')} (with threshold set) · <b>5)</b> ${cw('OBJECT ENCODING <key>')} + ${cw('MEMORY USAGE <key> SAMPLES 0')} · ` +
      `<b>6)</b> Sample ${cw('INFO commandstats')} twice and ${c('diff')}.`,
      'xanh'),
  },

  /* 19 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>${c('--intrinsic-latency 30')} on the Redis host reports <b>30 ms</b>. Tune Redis or investigate the host — and why?</li>
<li>Why is ${c('LATENCY LATEST')} empty on a fresh Redis instance even after stalls — and what should you set today?</li>
<li>Give two reasons not to run ${c('MONITOR')} on busy prod, and name the free replacement.</li>
</ol>` +
    box('Answers',
      `<b>1)</b> Investigate the host (noisy neighbour, throttled container, hypervisor) — no Redis code ran, so Redis tuning will not help. ` +
      `<b>2)</b> Off until ${c('latency-monitor-threshold')} is non-zero; set it to ${c('100')} ms now. ` +
      `<b>3)</b> ~50% throughput drop, client output buffer counts toward ${c('maxmemory')} (OOM risk), leaks secrets — diff two ${c('INFO commandstats')} samples instead.`,
      'xanh'),
  },

  /* 20 — Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li>Most diagnostics ship with Redis and use ${c('SCAN')} — safe on prod (${c('--scan')}, ${c('--bigkeys')}, ${c('--memkeys')}, ${c('--hotkeys')}, ${c('--stat')}, ${c('--latency-*')})</li>
<li>${c('--intrinsic-latency')} (on the host) settles <b>Redis vs machine</b></li>
<li>Set ${c('latency-monitor-threshold 100')} today so ${c('LATENCY')} attributes spikes by cause</li>
<li>${c('OBJECT ENCODING')} &amp; ${c('MEMORY')} explain RAM; ${c('COMMAND GETKEYS')} handles ${c('movablekeys')}</li>
<li>Skip ${c('MONITOR')} on busy prod — diff two ${c('INFO commandstats')} samples for free</li>
</ul>` +
    box('Next & Practice',
      `Next: <b>Lesson 12.4</b> — Production dashboard with ${c('INFO')} &amp; ${c('redis_exporter')} · Practice on Code Lab: <b>cuongthai.com/code-lab</b> · Related: <b>Node.js 12.1</b>.`,
      'lam'),
  },
]);
