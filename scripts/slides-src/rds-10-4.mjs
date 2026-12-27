/**
 * rds-10-4 — Redis · Chapter 10 · Lesson 10.4 "Hardening: dangerous commands, the process, the container" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Redis · Chapter 10 · Lesson 10.4). Mọi mã và output lấy nguyên từ bài web.
 */
import { lamDeck, redisCli, yml, runRedis, bang, two, cot, box, steps, cards, icards, iconSvg, hub, layers, flow, vsd, kw, c } from './_rds-chung.mjs';

const zm = (h, z = 0.94) => `<div style="zoom:${z};display:flex;flex-direction:column;gap:8px">${h}</div>`;

export const deck = {
  key: 'rds-10-4',
  code: 'RDS 10.4',
  title: 'Hardening: dangerous commands, the process, the container',
  sub: 'ACLs vs rename-command · systemd · Docker Compose · audit checklist',
};

/* Slide 3: Everyday example — front door badge vs blast radius inside. */
const vaultSvg = () => `<svg viewBox="0 0 1110 280" width="1110" height="280" font-family="Arial">
  <defs><marker id="vArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="16" width="320" height="222" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="170" y="68" text-anchor="middle" font-size="40">🪪</text>
  <text x="170" y="108" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Front badge gate</text>
  <text x="170" y="138" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">= Authentication (10.3)</text>
  <text x="170" y="172" text-anchor="middle" font-size="17" fill="#555">Checks WHO may enter</text>
  <text x="170" y="204" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">A stolen badge still gets in</text>

  <line x1="334" y1="127" x2="388" y2="127" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#vArr)"/>

  <rect x="395" y="16" width="320" height="222" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="68" text-anchor="middle" font-size="40">🔒</text>
  <text x="555" y="108" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Locked interior doors</text>
  <text x="555" y="138" text-anchor="middle" font-size="18" font-weight="700" fill="#e08a1e">= Command ACLs</text>
  <text x="555" y="172" text-anchor="middle" font-size="17" fill="#555">Blocks dangerous actions</text>
  <text x="555" y="204" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">App user cannot wipe data</text>

  <line x1="719" y1="127" x2="773" y2="127" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#vArr)"/>

  <rect x="780" y="16" width="320" height="222" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="940" y="68" text-anchor="middle" font-size="40">🏛️</text>
  <text x="940" y="108" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Safe bolted to floor</text>
  <text x="940" y="138" text-anchor="middle" font-size="18" font-weight="700" fill="#2f7d4f">= OS &amp; container walls</text>
  <text x="940" y="172" text-anchor="middle" font-size="17" fill="#555">Non-root, read-only FS</text>
  <text x="940" y="204" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Compromised process trapped</text>

  <text x="555" y="270" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">Authentication guards the door. Hardening shrinks the blast radius inside.</text>
</svg>`;

/* Slide 7: Ten dangerous commands grouped by blast radius. */
const dangerSvg = () => {
  const cols = [
    { x: 4, t: 'Wipe / swap data', m: '#c0392b', bg: '#fdf0ee', cmds: ['FLUSHALL', 'FLUSHDB', 'SWAPDB', 'MIGRATE'], note: 'Destroys or moves keys' },
    { x: 284, t: 'Take over server', m: '#e08a1e', bg: '#fff7ef', cmds: ['CONFIG', 'SHUTDOWN', 'REPLICAOF'], note: 'Rewrites or kills node' },
    { x: 564, t: 'Stall event loop', m: '#336791', bg: '#eef4fa', cmds: ['KEYS', 'MONITOR'], note: 'Blocks single thread' },
    { x: 844, t: 'Engine / RCE', m: '#b85a2b', bg: '#fff7ef', cmds: ['DEBUG', 'MODULE LOAD'], note: 'Off by default in 7.0' },
  ];
  let s = `<svg viewBox="0 0 1110 342" width="1110" height="342" font-family="Arial">`;
  cols.forEach((col) => {
    s += `<rect x="${col.x}" y="8" width="262" height="326" rx="12" fill="${col.bg}" stroke="${col.m}" stroke-width="2.5"/>`;
    s += `<rect x="${col.x}" y="8" width="262" height="50" rx="12" fill="${col.m}"/>`;
    s += `<rect x="${col.x}" y="44" width="262" height="14" fill="${col.m}"/>`;
    s += `<text x="${col.x + 131}" y="41" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">${col.t}</text>`;
    col.cmds.forEach((cmd, idx) => {
      const y = 76 + idx * 54;
      s += `<rect x="${col.x + 26}" y="${y}" width="210" height="40" rx="8" fill="#fff" stroke="${col.m}" stroke-width="2"/>`;
      s += `<text x="${col.x + 131}" y="${y + 27}" text-anchor="middle" font-size="18" font-weight="700" fill="#262626" font-family="Menlo,monospace">${cmd}</text>`;
    });
    s += `<text x="${col.x + 131}" y="318" text-anchor="middle" font-size="16" font-weight="700" fill="${col.m}">${col.note}</text>`;
  });
  return s + '</svg>';
};

/* Slide 9: How systemd sandboxes the Redis process. */
const sandboxSvg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs>
    <marker id="gArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="14" width="330" height="312" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="173" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ Allowed (minimum)</text>
  <text x="26" y="88" font-size="17" font-weight="700" fill="#1f6b40">ReadWritePaths (2 dirs only)</text>
  <text x="32" y="116" font-size="16" font-family="Menlo,monospace" fill="#262626">/var/lib/redis</text>
  <text x="32" y="142" font-size="16" font-family="Menlo,monospace" fill="#262626">/var/log/redis</text>
  <text x="26" y="182" font-size="17" font-weight="700" fill="#1f6b40">3 Linux capabilities only</text>
  <text x="32" y="210" font-size="16" font-family="Menlo,monospace" fill="#262626">CAP_SETGID · CAP_SETUID</text>
  <text x="32" y="236" font-size="16" font-family="Menlo,monospace" fill="#262626">CAP_SYS_RESOURCE</text>
  <text x="26" y="276" font-size="17" font-weight="700" fill="#1f6b40">RestrictAddressFamilies</text>
  <text x="32" y="304" font-size="16" font-family="Menlo,monospace" fill="#262626">AF_INET · AF_INET6 · AF_UNIX</text>

  <rect x="385" y="36" width="340" height="268" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3.5"/>
  <text x="555" y="76" text-anchor="middle" font-size="23" font-weight="800" fill="#245077">redis-server</text>
  <text x="555" y="106" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">systemd service sandbox</text>
  <text x="555" y="144" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">User=redis · Group=redis</text>
  <text x="555" y="174" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">NoNewPrivileges=true</text>
  <text x="555" y="204" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">PrivateTmp=yes</text>
  <text x="555" y="234" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">MemoryDenyWriteExecute=true</text>
  <rect x="442" y="254" width="226" height="34" rx="8" fill="#2f7d4f"/>
  <text x="555" y="277" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Exposure: 2.4 OK</text>

  <rect x="772" y="14" width="330" height="312" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="937" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ Blocked by systemd</text>
  <text x="790" y="88" font-size="17" font-weight="700" fill="#a52a1d">ProtectSystem=strict</text>
  <text x="796" y="116" font-size="16" fill="#404040">Rest of / is read-only</text>
  <text x="790" y="156" font-size="17" font-weight="700" fill="#a52a1d">ProtectHome=yes</text>
  <text x="796" y="184" font-size="16" fill="#404040">/home and /root hidden</text>
  <text x="790" y="224" font-size="17" font-weight="700" fill="#a52a1d">No privilege escalation</text>
  <text x="796" y="252" font-size="16" fill="#404040">No setuid escape, no kernel caps</text>
  <text x="790" y="294" font-size="17" font-weight="700" fill="#a52a1d">No W+X memory pages</text>

  <line x1="383" y1="170" x2="342" y2="170" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#gArr)"/>
  <line x1="727" y1="170" x2="768" y2="170" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="6 4"/>
  <circle cx="748" cy="170" r="13" fill="#c0392b"/>
  <text x="748" y="176" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">×</text>
</svg>`;

/* Slide 10: Historical CONFIG SET dir attack — root vs hardened. */
const attackSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="rArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="okArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="8" width="1098" height="114" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="20" y="24" width="206" height="82" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="123" y="59" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Runs as root</text>
  <text x="123" y="87" text-anchor="middle" font-size="16" fill="#555">no FS sandbox</text>
  <line x1="228" y1="65" x2="268" y2="65" stroke="#c0392b" stroke-width="3" marker-end="url(#rArr)"/>
  <rect x="274" y="24" width="260" height="82" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="404" y="58" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#262626">CONFIG SET dir</text>
  <text x="404" y="86" text-anchor="middle" font-size="16" fill="#555">points to /root/.ssh or cron</text>
  <line x1="536" y1="65" x2="576" y2="65" stroke="#c0392b" stroke-width="3" marker-end="url(#rArr)"/>
  <rect x="582" y="24" width="234" height="82" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="699" y="58" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">SAVE writes file</text>
  <text x="699" y="86" text-anchor="middle" font-size="16" fill="#555">as UID 0 (root)</text>
  <line x1="818" y1="65" x2="858" y2="65" stroke="#c0392b" stroke-width="3" marker-end="url(#rArr)"/>
  <rect x="864" y="24" width="226" height="82" rx="10" fill="#c0392b"/>
  <text x="977" y="58" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Remote Code</text>
  <text x="977" y="86" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Execution</text>

  <rect x="6" y="142" width="1098" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="20" y="158" width="206" height="82" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="123" y="193" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">User=redis</text>
  <text x="123" y="221" text-anchor="middle" font-size="16" fill="#555">+ ProtectSystem=strict</text>
  <line x1="228" y1="199" x2="268" y2="199" stroke="#2f7d4f" stroke-width="3" marker-end="url(#okArr)"/>
  <rect x="274" y="158" width="260" height="82" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="404" y="192" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#262626">CONFIG SET dir</text>
  <text x="404" y="220" text-anchor="middle" font-size="16" fill="#555">targets outside data dir</text>
  <line x1="536" y1="199" x2="576" y2="199" stroke="#2f7d4f" stroke-width="3" marker-end="url(#okArr)"/>
  <rect x="582" y="158" width="234" height="82" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="699" y="192" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Read-only root FS</text>
  <text x="699" y="220" text-anchor="middle" font-size="16" fill="#555">non-root permissions</text>
  <line x1="818" y1="199" x2="858" y2="199" stroke="#2f7d4f" stroke-width="3" marker-end="url(#okArr)"/>
  <rect x="864" y="158" width="226" height="82" rx="10" fill="#2f7d4f"/>
  <text x="977" y="192" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Failed write</text>
  <text x="977" y="220" text-anchor="middle" font-size="17" font-weight="700" fill="#e6f5ec">host stays safe</text>
</svg>`;

/* Slide 12: Container mem_limit vs Redis maxmemory + Host Linux Kernel. */
const memKernelSvg = () => `<svg viewBox="0 0 1110 258" width="1110" height="258" font-family="Arial">
  <rect x="8" y="6" width="1094" height="154" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="28" y="38" font-size="20" font-weight="800" fill="#245077">Container memory boundary (mem_limit: 4g)</text>
  <rect x="28" y="54" width="570" height="54" rx="8" fill="#2f7d4f"/>
  <text x="313" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">maxmemory — Redis evicts safely</text>
  <rect x="604" y="54" width="320" height="54" rx="8" fill="#e08a1e"/>
  <text x="764" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Fork headroom (Lesson 9.3)</text>
  <rect x="930" y="54" width="152" height="54" rx="8" fill="#c0392b"/>
  <text x="1006" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">OOM kill!</text>
  <text x="28" y="140" font-size="17" fill="#404040">Set BOTH: keep maxmemory comfortably below mem_limit so Redis manages itself before the OOM killer fires.</text>

  <rect x="8" y="174" width="1094" height="76" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="28" y="206" font-size="19" font-weight="800" fill="#b85a2b">Host Linux Kernel (kernel-wide — no container flag fixes these):</text>
  <text x="28" y="234" font-size="17" fill="#404040">vm.overcommit_memory &amp; Transparent Huge Pages (Lesson 9.3) — Redis logs warnings about the host.</text>
</svg>`;

/* Clean thin-stroke 24x24 icons for Slide 20 icards. */
const icoShield = iconSvg('<path d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z"/><path d="M9 12l2 2 4-4"/>', '#336791', 42);
const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>', '#2f7d4f', 42);
const icoBox = iconSvg('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>', '#e08a1e', 42);
const icoKey = iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3M13.5 9.5l2 2"/>', '#b85a2b', 42);

export const slides = lamDeck({ chuong: 'Chapter 10 — Running Redis', bai: '10.4' }, [
  { cover: true, t: 'Hardening:<br>dangerous commands,<br>the process, the container', sub: 'Authentication decides who connects —<br>hardening decides what damage they can do next.' },

  { t: 'What you will get from this lesson', to: true, giua: true, body: `
${steps([
  `Replace ${c('rename-command')} with per-user <b>ACLs</b> (${c('-@dangerous')})`,
  `Sandbox the <b>OS process</b>: non-root, ${c('systemd')}, ${c('0750')}/${c('0640')} perms`,
  `Avoid <b>container traps</b>: ignored config, open ports, OOM kills`,
  `Run a <b>6-part hardening audit</b> against a live Redis server`,
  `Stop <b>secret leaks</b> (${c('-a')}) and rotate passwords with <b>zero downtime</b>`,
])}
${two(
  box('Core principle', `Authentication decides <b>who may connect</b>. Hardening decides <b>what damage a connection can do next</b>.`, 'lam'),
  box('Outside redis.conf', `A compromised Redis process still hits <b>OS, systemd, file permissions, and container</b> walls.`, 'xanh'),
)}
<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;font-size:19px">${kw('-@dangerous', 'ACL')}${kw('ProtectSystem=strict', 'systemd')}${kw('0750 / 0640', 'perms')}${kw('REDISCLI_AUTH', 'no -a')}</div>` },

  { t: 'Everyday example first: front door vs blast radius', body: `
${vaultSvg()}
${two(
  box('Authentication (Lesson 10.3)', 'Checks the badge at the door: ACL users, strong passwords, TLS. Necessary — but only the first barrier.', 'lam'),
  box('Hardening (Lesson 10.4)', 'Limits the <b>blast radius</b> if a credential leaks or a Redis CVE is exploited. Most controls live in the OS and container.', 'xanh'),
)}` },

  { t: 'Four rings of defense (most are outside Redis)', body: `
${layers([
  { t: '1. Network & container', s: '127.0.0.1 · explicit config', mau: '#b85a2b', ben: 'Stops exposure & OOM kills' },
  { t: '2. OS & systemd sandbox', s: 'User=redis · strict FS', mau: '#e08a1e', ben: 'Blocks file writes & root escape' },
  { t: '3. File permissions', s: '0750 data · 0640 conf', mau: '#2f7d4f', ben: 'Hides RDB dump & requirepass' },
  { t: '4. Redis ACLs & defaults', s: '-@dangerous · 7.0 safe', mau: '#336791', ben: 'Strips destructive commands' },
], { bh: 68, gap: 24, fs: 21, mui: ['contains', 'confines', 'protects'] })}
${box('Defense in depth', 'If an attacker gets past one ring — even as an authenticated user via a Redis CVE — the outer OS and container rings still stop filesystem writes and privilege escalation.', 'xanh')}` },

  { t: 'Disabling commands: the old way vs the right way', body: `
${redisCli(`# The old way, still seen everywhere: rename-command in redis.conf
rename-command FLUSHALL ""
rename-command CONFIG "CONFIG_b8f2a91c"
rename-command DEBUG ""`, { sm: true })}
${runRedis(`# The right way since Redis 6: take them away per user
redis-cli ACL SETUSER webapp -flushall -flushdb -config -debug -shutdown
redis-cli ACL SETUSER webapp -@dangerous               # all of them at once
redis-cli ACL GETUSER webapp | grep -A1 commands`, `OK
OK
commands
-@all +@read +@write +@keyspace -@dangerous`, { sm: true, hl: [3], hlOut: [4] })}
${box('Per-identity, zero restart', `Apply ${c('-@dangerous')} to the app account while your admin account keeps ${c('+@all')}. Changeable at runtime and visible in ${c('ACL LIST')}.`, 'xanh')}` },

  { t: 'Why rename-command is deprecated', giua: true, body: `
${bang(['Criterion', 'rename-command (legacy)', 'Per-user ACLs (Redis 6+)'], [
  ['Scope', 'Global and blunt — blocks operators too', '<span class="xanh">Per-identity</span> (webapp vs admin)'],
  ['Runtime updates', 'Cannot change without server restart', `<span class="xanh">Instant</span> via ${c('ACL SETUSER')}`],
  ['Secret hygiene', `New name sits in ${c('redis.conf')}`, `No hidden alias; visible in ${c('ACL LIST')}`],
  ['Tooling impact', `<span class="do">Breaks</span> ${c('--bigkeys')}, monitors, backups`, '<span class="xanh">Admin tools keep real names</span>'],
  ['Status', '<span class="do">Deprecated</span> in favour of ACLs', '<span class="xanh">Recommended standard</span>'],
], { crit: true, co: 21 })}
${box('Why renaming hurts ops', `Monitoring agents, backup scripts, client libraries, and ${c('redis-cli --bigkeys')} issue commands by their real names — renaming makes them fail in ways that are hard to trace.`, 'do2')}` },

  { t: 'The commands to strip from every app user', body: `
${dangerSvg()}
${box('Redis 7.0 closed two holes by default', `${c('enable-debug-command')} and ${c('enable-module-command')} default to ${c('no')}, so ${c('DEBUG')} and ${c('MODULE LOAD')} stay off unless you explicitly enable them. ${c('MODULE LOAD')} is <b>arbitrary code execution by design</b>.`, 'xanh')}` },

  { t: 'Process hardening: inspect a real systemd unit', body: `
${runRedis(`ps -o user,args -C redis-server
systemd-analyze security redis-server | tail -3
systemctl cat redis-server | grep -E "^User|NoNew|ProtectSystem|ReadWrite|Capability"
ls -ld /var/lib/redis /etc/redis/redis.conf`, `USER     COMMAND
redis    /usr/bin/redis-server 127.0.0.1:6379
→ Overall exposure level for redis-server.service: 2.4 OK 🙂
User=redis
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=-/var/lib/redis
ReadWritePaths=-/var/log/redis
CapabilityBoundingSet=CAP_SETGID CAP_SETUID CAP_SYS_RESOURCE
drwxr-x--- 2 redis redis 4096 Aug 23 14:20 /var/lib/redis
-rw-r----- 1 redis redis 1682 Aug 23 09:11 /etc/redis/redis.conf`, { sm: true, hlOut: [2, 3, 6, 10, 11], title: 'terminal · Linux host · systemd' })}
${box('Check, do not assume', `Distro packages usually run as ${c('redis')}; a hand-built install or hasty container often runs as ${c('root')}. Verify with ${c('ps')} and ${c('ls -ld')}.`, 'lam')}` },

  { t: 'How systemd sandboxes the Redis process', body: `
${sandboxSvg()}
${box('Score your unit with systemd-analyze security', `Lower score is better — <b>2.4 OK</b> is strong. The tool lists every unset hardening directive with its weight, giving you a concrete, ordered list of what to add next.`, 'lam')}` },

  { t: 'Real attack: CONFIG SET dir vs non-root & 0750', body: `
${attackSvg()}
${two(
  box('/var/lib/redis → 0750 (drwxr-x---)', `Owned by ${c('redis:redis')}. No other unprivileged user on the box can read your RDB file, which stores <b>every key and value in plaintext</b>.`, 'xanh'),
  box('redis.conf → 0640 (-rw-r-----)', `Holds ${c('requirepass')}. Many installs leave both files world-readable — then any local process steals credentials and <b>no network hardening helps</b>.`, 'do2'),
)}` },

  { t: 'Hardened container: process & filesystem isolation', body: `
${yml(`services:
  redis:
    image: redis:7.4-alpine
    command: ["redis-server", "/usr/local/etc/redis/redis.conf"]
    user: "999:1000"                    # the redis user in the official image
    read_only: true                     # root filesystem immutable
    tmpfs: ["/tmp"]
    cap_drop: ["ALL"]
    security_opt: ["no-new-privileges:true"]
    volumes:
      - ./redis.conf:/usr/local/etc/redis/redis.conf:ro
      - redisdata:/data`, { sm: true, hl: [3, 4, 5, 6, 8, 9] })}
${cards([
  ['Pin & patch image', `Use ${c('redis:7.4-alpine')}, never ${c(':latest')}. Real Redis CVEs exist — some exploitable by an authenticated user.`],
  ['Pass config explicitly', `Default entrypoint runs ${c('redis-server')} with <b>no args</b> — a mounted ${c('redis.conf')} is silently ignored otherwise.`],
  ['Immutable & minimal', `Non-root ${c('999:1000')}, ${c('read_only: true')}, ${c(':ro')} config mount, ${c('cap_drop: ["ALL"]')}, and ${c('no-new-privileges')}.`],
], 3)}` },

  { t: 'Hardened container: ports, memory & host kernel', body: `
${two(
  yml(`    ports: ["127.0.0.1:6379:6379"]
    mem_limit: 4g
    ulimits:
      nofile: { soft: 65535, hard: 65535 }
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s`, { sm: true, hl: [1, 2] }),
  box('Publish to 127.0.0.1 — or drop ports', `${c('ports: ["6379:6379"]')} binds <b>every host interface</b> regardless of Redis’s ${c('bind')}. If only peer containers need Redis, <b>remove ${c('ports')} entirely</b> and connect over the Docker network by service name.`, 'do2'),
)}
${memKernelSvg()}` },

  { t: 'Container traps: wrong vs right', body: `
${vsd(
  `<ul style="font-size:20px;gap:10px">
<li>Mount ${c('redis.conf')} without ${c('command:')} → <b>silently ignored</b>; every setting in Chapter 10 is discarded</li>
<li>${c('ports: ["6379:6379"]')} → binds ${c('0.0.0.0')} on the host, bypassing Redis’s own ${c('bind')}</li>
<li>Only set ${c('mem_limit: 4g')} → Linux <b>OOM-kills</b> Redis instead of evicting keys</li>
<li>Use ${c('redis:latest')} → unpinned upgrades or forgotten CVE patches</li>
</ul>`,
  `<ul style="font-size:20px;gap:10px">
<li>Pass ${c('command: ["redis-server", "/usr/local/etc/redis/redis.conf"]')} and mount ${c(':ro')}</li>
<li>Bind ${c('127.0.0.1:6379:6379')} — or <b>drop ${c('ports')}</b> when only containers connect</li>
<li>Set <b>both</b>: ${c('maxmemory')} comfortably below ${c('mem_limit')} with room for forks</li>
<li>Pin ${c('redis:7.4-alpine')} and subscribe to Redis security announcements</li>
</ul>`,
  '✗ Common container traps',
  '✓ Hardened Docker Compose',
)}
${box('Host settings are still host settings', `${c('vm.overcommit_memory')} and <b>Transparent Huge Pages</b> are kernel-wide (Lesson 9.3). No container flag fixes them — fix them on the host.`, 'lam')}` },

  { t: 'Live hardening audit (1/2): exposure, auth, process', body: `
${zm(runRedis(`redis-cli CONFIG GET bind protected-mode | paste - -
ss -lntp | grep 6379
redis-cli ACL LIST
redis-cli ACL GETUSER default | grep -A1 -E "nopass|commands"
ps -o user= -C redis-server
ls -ld "$(redis-cli CONFIG GET dir | tail -1)"`, `=== exposure ===
bind	127.0.0.1 -::1
protected-mode	yes
LISTEN 0 511 127.0.0.1:6379 0.0.0.0:* users:(("redis-server",pid=1284,fd=7))
=== auth ===
1) "user default off -@all"
2) "user webapp on #a3f1… ~cache:* ~sess:* resetchannels &events:* -@all +@read +@write +@keyspace -@dangerous"
=== process ===
redis
drwxr-x--- 2 redis redis 4096 Aug 23 14:20 /var/lib/redis`, { sm: true, hlOut: [2, 6, 9, 10], title: 'terminal · hardening audit (1/2)' }), 0.96)}
${box('What green looks like', `Loopback-only listener, ${c('default')} disabled, ${c('webapp')} scoped by key prefix + ${c('-@dangerous')}, running as ${c('redis')} with ${c('0750')} on ${c('/var/lib/redis')}.`, 'xanh')}` },

  { t: 'Live hardening audit (2/2): limits, durability, version', body: `
${zm(runRedis(`redis-cli CONFIG GET maxmemory maxmemory-policy maxclients | paste - -
redis-cli INFO clients | grep -E "connected_clients|maxclients"
redis-cli CONFIG GET appendonly save | paste - -
redis-cli INFO persistence | grep -E "rdb_last_bgsave_status|aof_last_write_status"
redis-cli INFO server | grep redis_version`, `=== limits ===
maxmemory	4294967296
maxmemory-policy	noeviction
maxclients	10000
connected_clients:52
maxclients:10000
=== durability ===
appendonly	yes
save	900 1 300 100 60 10000
rdb_last_bgsave_status:ok
aof_last_write_status:ok
=== version ===
redis_version:7.4.1`, { sm: true, hlOut: [2, 8, 10, 11, 13], title: 'terminal · hardening audit (2/2)' }), 0.89)}
${box('Automate this checklist', `Check ${c('maxmemory')}, client count headroom, healthy RDB + AOF writes (${c('ok')}), and exact ${c('redis_version')} after every deploy.`, 'lam')}` },

  { t: 'Pitfall: hardening the server while leaking credentials', body: `
${hub(['ACL', 'password'], [
  { t: 'App .env files', s: 'copied across machines', mau: '#c0392b' },
  { t: 'CI & deploy scripts', s: 'logs & pipeline vars', mau: '#e08a1e' },
  { t: 'Kubernetes Secret', s: 'base64 — NOT encrypted', mau: '#b85a2b' },
  { t: 'Shell history & ps', s: 'redis-cli -a leaks it', mau: '#c0392b' },
  { t: 'Personal .bashrc', s: 'saved for convenience', mau: '#336791' },
  { t: 'Old Slack messages', s: 'from setup day', mau: '#e08a1e' },
], { h: 376, bw: 310, bh: 66, fs: 19 })}
${box('Habit 1: never pass secrets as CLI arguments', `A strong ${c('ACL GENPASS')} password still leaks via ${c('redis-cli -a')} into ${c('ps')} and shell history. Use ${c('REDISCLI_AUTH')}, an interactive prompt, or a ${c('0600')} file.`, 'do2')}` },

  { t: 'Habit 2: zero-downtime password rotation', giua: true, body: `
${flow([
  { t: '1. Add new password', s: 'user holds BOTH old & new', mau: '#336791' },
  { t: '2. Roll out apps', s: 'deploy new secret safely', mau: '#e08a1e' },
  { t: '3. Revoke old password', s: 'zero downtime, complete', mau: '#2f7d4f' },
], { h: 145, fs: 21 })}
${redisCli(`# Step 1: add a second active password (old apps keep working)
redis-cli ACL SETUSER webapp ">new_generated_pass"
# Step 2: deploy apps with the new password and verify traffic
# Step 3: remove the old password
redis-cli ACL SETUSER webapp "<old_pass"`, { hl: [2, 5] })}
${box('Make rotation cheap enough to actually run', 'ACLs let a user hold two passwords at once so rotation runs on a schedule instead of being postponed forever. A credential untouched since 2023 defeats every setting in this chapter.', 'xanh')}` },

  { t: 'Exercise: harden a weak Redis deployment', giua: true, body: `
${two(
  yml(`# Broken compose + legacy config
services:
  redis:
    image: redis:latest
    ports: ["6379:6379"]
    volumes:
      - ./redis.conf:/etc/redis.conf
# redis.conf: rename-command FLUSHALL ""`, { sm: true, hl: [4, 5, 7, 8] }),
  cot(steps([
    `Spot <b>3 container traps</b> in the Compose service on the left`,
    `Convert ${c('rename-command')} into a per-user <b>ACL rule</b> for ${c('webapp')}`,
    `State the <b>file permissions</b> for ${c('/var/lib/redis')} and ${c('redis.conf')}`,
  ])),
)}
${box('Solution', `<b>1)</b> Pin ${c('redis:7.4-alpine')}; add ${c('command: ["redis-server","/etc/redis.conf"]')} + mount ${c(':ro')}; bind ${c('127.0.0.1:6379:6379')} (or drop ${c('ports')}); add ${c('user: "999:1000"')}, ${c('read_only: true')}, ${c('cap_drop: ["ALL"]')}, ${c('no-new-privileges:true')}.<br><b>2)</b> ${c('redis-cli ACL SETUSER webapp -@dangerous')} (keep admin ${c('+@all')}).<br><b>3)</b> ${c('0750')} (${c('drwxr-x---')}) on ${c('/var/lib/redis')} and ${c('0640')} (${c('-rw-r-----')}) on ${c('redis.conf')}, owned by ${c('redis:redis')}.`, 'xanh')}` },

  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>Why do <b>ACLs (${c('-@dangerous')})</b> beat <b>${c('rename-command')}</b>?</li>
<li>Compose mounts ${c('redis.conf')} (${c('bind 127.0.0.1')}) with ${c('ports: ["6379:6379"]')}. Name <b>two reasons</b> it is still exposed.</li>
<li>Why is Docker’s ${c('mem_limit: 4g')} not a substitute for ${c('maxmemory')}?</li>
</ol>
${box('Answers', `<div style="display:flex;flex-direction:column;gap:5px;margin-top:2px">
<div><b>1)</b> Per-user scope, editable at runtime without restart, visible in ${c('ACL LIST')}, and never breaks ${c('--bigkeys')} or monitors.</div>
<div><b>2)</b> Mounted ${c('redis.conf')} is silently ignored without ${c('command:')}, and ${c('6379:6379')} binds every host interface regardless of ${c('bind')}.</div>
<div><b>3)</b> Docker ${c('mem_limit')} triggers a hard Linux OOM kill; Redis ${c('maxmemory')} lets it evict safely with headroom for RDB/AOF forks.</div>
</div>`, 'xanh')}` },

  { t: 'Summary & key terms', giua: true, body: `
${icards([
  [icoShield, 'ACLs over rename-command', `Use ${c('-@dangerous')} per user: same protection, runtime-editable, visible in ${c('ACL LIST')}, and never breaks tooling. Redis 7.0 disables ${c('DEBUG')} &amp; ${c('MODULE LOAD')} by default.`],
  [icoLock, 'Harden outside Redis', `Run as non-root ${c('redis')}, set ${c('ProtectSystem=strict')}, ${c('NoNewPrivileges')}, and lock ${c('/var/lib/redis')} (${c('0750')}) + ${c('redis.conf')} (${c('0640')}).`],
  [icoBox, 'Avoid container traps', `Pass ${c('redis.conf')} in ${c('command:')}, publish only to ${c('127.0.0.1')} (or drop ${c('ports')}), keep ${c('maxmemory')} below ${c('mem_limit')}, and fix host kernel flags.`],
  [icoKey, 'Audit & rotate secrets', `Run the 6-part audit checklist, never pass ${c('-a')} on the CLI, and rotate ACL passwords with zero downtime (${c('>new')} → deploy → ${c('<old')}).`],
], 2, { fs: 19 })}
${box('Next & Practice', 'Next: <b>Lesson 10.5 — Connections</b> · Practice hardening a weak instance &amp; converting rename-command rules in Code Lab — <b>cuongthai.com/code-lab</b>', 'lam')}` },
]);
