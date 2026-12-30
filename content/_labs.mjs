/**
 * _labs.mjs — nhúng "phòng lab trực quan" vào bài học, dùng CHUNG cho mọi khoá/môn (28/10/2026).
 *
 *   import { labEmbed, thuNgay } from '../_labs.mjs';           // từ content/academy/*.mjs
 *   ${labEmbed('cpu-lab', 'cpu', 'sum', 'vi', 'Tổng 1..N trên CPU đồ chơi')}
 *   ${thuNgay('vi', 'bits', 'convert', 'Đổi 200 sang nhị phân từng bước', ['Đặt …', 'Đổi …'])}
 *
 * Ra HTML chỉ có class (qua được sanitizeHtml của trang học, không có script):
 *   <div class="cpu-lab cpu-lab-sim-cpu cpu-lab-p-sum"><p class="cpu-lab-cap">🧪 … <a href="/cpu-lab?sim=…">…</a></p></div>
 * Trang học (LearnPageClient — Academy dùng chung trang này) thấy khối thì gắn component React tương ứng
 * (frontend/src/components/labs/). Trình xem không chạy JS (app cũ, RSS…) vẫn có chú thích + link mở trang phòng lab.
 *
 * ⚠️ Danh sách dưới đây PHẢI khớp frontend/src/components/{os-lab,cpu-lab,net-lab,dev-lab}/registry.ts — kiểm bằng
 *    npx tsx --test frontend/src/components/labs/registry.test.ts
 * Danh sách os-lab lấy THẲNG từ _lab.mjs của khoá OS (một nguồn, không chép).
 *
 * Hướng dẫn từng bước (28/10/2026): tham số cuối `{ tour }` chọn bài hướng dẫn cho khối nhúng —
 *   ${labEmbed('cpu-lab', 'cpu', 'sum', 'vi', 'Tổng 1..N', { tour: 'fetch-decode' })}
 *   ${thuNgay('vi', 'cpu', 'sum', 'Câu dẫn…', ['Việc 1'], { tour: 'fetch-decode' })}
 * ⇒ thêm class `<ns>-t-<tour>` (trang học hiện dải "Hướng dẫn từng bước" + nút Bắt đầu) và link toàn màn hình mở luôn
 * tour. Kịch bản nằm trong mã web (frontend/src/components/labs/tour/); id phải có trong LAB_TOURS bên dưới.
 */
import { SIMS as OS_SIMS, TOURS as OS_TOURS } from './courses/operating-systems-for-developers/_lab.mjs';

export const CPU_SIMS = {
  bits: ['play', 'intro', 'convert', 'signed', 'ops'],
  data: ['text', 'mojibake', 'float', 'color', 'endian'],
  logic: ['gates', 'adder', 'ripple', 'mux', 'register', 'nand'],
  cpu: ['add', 'sum', 'mul', 'max', 'io', 'selfmod', 'blank'],
  pipeline: ['add', 'sum', 'max'],
  cache: ['textbook', 'sequential', 'loop', 'conflict', 'matrix'],
};

/** Bài hướng dẫn từng bước có cho từng mô phỏng (`<tên>-start` = tour làm quen, mô phỏng nào cũng có). */
export const CPU_TOURS = {
  bits: ['bits-basics', 'bits-convert', 'bits-signed', 'bits-ops', 'bits-start'],
  data: ['data-text', 'data-float', 'data-start'],
  logic: ['logic-gates', 'logic-adder', 'logic-ripple', 'logic-start'],
  cpu: ['cpu-first', 'fetch-decode', 'cpu-bus', 'cpu-start'],
  pipeline: ['pipeline-stages', 'pipeline-start'],
  cache: ['cache-basics', 'cache-mapping', 'cache-start'],
};

/** Phòng lab mạng — khoá Networking for Developers (31/10/2026). PHẢI khớp frontend/src/components/net-lab/registry.ts. */
export const NET_SIMS = {
  encap: ['http', 'hop', 'mtu'],
  arp: ['lan', 'gateway', 'stale'],
  socket: ['demux', 'bind', 'ephemeral'],
  waterfall: ['cold', 'warm', 'far'],
  subnet: ['mask', 'same', 'vlsm'],
  route: ['lookup', 'trace', 'loop'],
  nat: ['home', 'inbound', 'cgnat'],
  ipv6: ['addr', 'happy', 'localhost'],
  bgp: ['announce', 'hijack', 'withdraw'],
  // Chương 3 — DNS (01/11/2026): cây DNS riêng của lab (dns.yml), số liệu frontend/src/components/net-lab/engine/capture3.ts
  dns: ['trace', 'cache', 'stub'],
  zone: ['records', 'apex', 'serial'],
  ttl: ['countdown', 'change', 'negative'],
  anycast: ['anycast', 'geodns', 'roundrobin'],
  dnssec: ['chain', 'expired', 'private'],
  // Chương 14 — mạng thực chiến (14/11/2026): "Wi-Fi trường trong một hộp", số liệu frontend/src/components/net-lab/engine/capture14.ts
  wifi: ['register', 'private', 'clone'],
  block: ['web', 'hotspot', 'game'],
  tunnel: ['port', 'forward', 'socks'],
  vpn: ['route', 'school', 'kill'],
};
export const NET_TOURS = {
  encap: ['encap-layers', 'encap-hop', 'encap-mtu', 'encap-start'],
  arp: ['arp-lan', 'arp-gateway', 'arp-start'],
  socket: ['socket-demux', 'socket-bind', 'socket-start'],
  waterfall: ['waterfall-phases', 'waterfall-start'],
  subnet: ['subnet-mask', 'subnet-vlsm', 'subnet-start'],
  route: ['route-lpm', 'route-trace', 'route-start'],
  nat: ['nat-home', 'nat-inbound', 'nat-start'],
  ipv6: ['ipv6-compress', 'ipv6-happy', 'ipv6-start'],
  bgp: ['bgp-path', 'bgp-hijack', 'bgp-start'],
  dns: ['dns-trace', 'dns-stub', 'dns-start'],
  zone: ['zone-records', 'zone-serial', 'zone-start'],
  ttl: ['ttl-change', 'ttl-negative', 'ttl-start'],
  anycast: ['anycast-withdraw', 'anycast-geodns', 'anycast-start'],
  dnssec: ['dnssec-chain', 'dnssec-expired', 'dnssec-start'],
  wifi: ['wifi-register', 'wifi-private', 'wifi-clone', 'wifi-start'],
  block: ['block-web', 'block-hotspot', 'block-game', 'block-start'],
  tunnel: ['tunnel-port', 'tunnel-forward', 'tunnel-socks', 'tunnel-start'],
  vpn: ['vpn-route', 'vpn-school', 'vpn-kill', 'vpn-start'],
};

/** Phòng lab lập trình — JavaScript, SQL, Docker… (23/12/2026). PHẢI khớp frontend/src/components/dev-lab/registry.ts. */
export const DEV_SIMS = {
  js: ['callstack', 'loop', 'chain', 'async'],
  react: ['snapshot', 'updater', 'mixed', 'timer'],
  effect: ['deps', 'empty', 'none', 'leak', 'strict'],
  redux: ['loop', 'selector', 'thunk'],
  pyref: ['alias', 'rebind', 'function', 'copy'],
  git: ['branch', 'ff', 'merge', 'rebase', 'shared'],
  bean: ['start', 'proto', 'shared', 'proxy', 'stop'],
  ttl: ['expire', 'keep', 'stampede', 'lock', 'race'],
  mvcc: ['read', 'snapshot', 'lost', 'lock', 'deadlock'],
  agent: ['answer', 'approve', 'inject', 'limit'],
  permit: ['manual', 'edits', 'rule'],
  rules: ['none', 'wide', 'good'],
  decide: ['plan', 'memory', 'skill', 'hook', 'mcp', 'ci', 'effort', 'study', 'wall', 'shared', 'look', 'tools', 'handoff', 'match', 'age', 'lookup', 'bench', 'career'],
  context: ['play', 'lazy'],
  parallel: ['same', 'apart'],
  rag: ['hit', 'cut', 'none', 'old'],
  enter: ['glob', 'typo', 'denied', 'quotes', 'pipe'],
  join: ['inner', 'left', 'fanout', 'group'],
  scan: ['seq', 'limit', 'index', 'wide'],
  container: ['lifecycle', 'exit', 'stop', 'volume'],
};
export const DEV_TOURS = Object.fromEntries(Object.keys(DEV_SIMS).map((k) => [k, [`${k}-start`]]));

export const LAB_NS = {
  'os-lab': { sims: OS_SIMS, tours: OS_TOURS, gallery: '/os-lab', vi: 'Phòng lab hệ điều hành', en: 'OS lab' },
  'cpu-lab': { sims: CPU_SIMS, tours: CPU_TOURS, gallery: '/cpu-lab', vi: 'Phòng lab máy tính', en: 'Computer lab' },
  'net-lab': { sims: NET_SIMS, tours: NET_TOURS, gallery: '/net-lab', vi: 'Phòng lab mạng', en: 'Network lab' },
  'dev-lab': { sims: DEV_SIMS, tours: DEV_TOURS, gallery: '/dev-lab', vi: 'Mô phỏng', en: 'Simulation', dau: '' },
};

/** @param {{ tour?: string }} [opts] */
export function labEmbed(ns, sim, preset, lang, caption, opts = {}) {
  const { tour } = opts;
  const N = LAB_NS[ns];
  if (!N) throw new Error(`labs: không gian tên lạ "${ns}"`);
  if (!N.sims[sim]) throw new Error(`${ns}: mô phỏng lạ "${sim}"`);
  if (!N.sims[sim].includes(preset)) throw new Error(`${ns}: ${sim} không có preset "${preset}"`);
  if (lang !== 'en' && lang !== 'vi') throw new Error(`${ns}: lang phải là en|vi`);
  if (/[<>`]/.test(caption)) throw new Error(`${ns}: chú thích không được chứa < > hay backtick`);
  if (tour !== undefined && !(N.tours[sim] ?? []).includes(tour)) throw new Error(`${ns}: ${sim} không có tour "${tour}"`);
  const vi = lang === 'vi';
  const href = `${N.gallery}?sim=${sim}&amp;preset=${preset}&amp;lang=${lang}${tour ? `&amp;tour=${tour}` : ''}`;
  return `<div class="${ns} ${ns}-sim-${sim} ${ns}-p-${preset}${tour ? ` ${ns}-t-${tour}` : ''}"><p class="${ns}-cap">${N.dau ?? '🧪 '}<strong>${vi ? N.vi : N.en}:</strong> ${caption} ` +
    `<a href="${href}" target="_blank" rel="noopener">${vi ? 'Mở toàn màn hình →' : 'Open full screen →'}</a></p></div>`;
}

/**
 * Khối "🔬 Thử ngay": một câu dẫn + mô phỏng + 2–3 việc có hướng dẫn. `tasks` là mảng chuỗi (được dùng <b>, <code>).
 * Tuỳ chọn ns (mặc định cpu-lab) để nhúng cả mô phỏng của phòng lab OS.
 */
/** @param {{ ns?: string, caption?: string, heading?: boolean, tour?: string }} [opts] */
export function thuNgay(lang, sim, preset, lead, tasks, opts = {}) {
  const { ns = 'cpu-lab', caption, heading = true, tour } = opts;
  const vi = lang === 'vi';
  if (!Array.isArray(tasks) || tasks.length < 1) throw new Error('thuNgay: cần ít nhất một việc');
  for (const t of [lead, ...tasks]) if (/`|\$\{/.test(t)) throw new Error('thuNgay: không dùng backtick / ${ trong chữ');
  return `<div class="lab-try">
${heading ? `<h3>🔬 ${vi ? 'Thử ngay' : 'Try it now'}</h3>\n` : ''}<p>${lead}</p>
${labEmbed(ns, sim, preset, lang, caption ?? (vi ? 'kéo, bấm, chạy từng bước' : 'drag, click, step through'), { tour })}
<div class="callout"><b>${vi ? 'Việc cần làm' : 'Your tasks'}:</b><ol>${tasks.map((t) => `<li>${t}</li>`).join('')}</ol></div>
</div>`;
}
