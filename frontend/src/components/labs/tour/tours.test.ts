/**
 * Kiểm MỌI tour trên mô phỏng THẬT (React + jsdom), bằng đúng đường mã người học chạy (run.ts):
 *   • vào từng bước: làm `do` — mọi hành động phải có mô phỏng nhận (không "hành động lạ");
 *   • vùng `target` phải tồn tại trong mô phỏng sau khi làm `do`;
 *   • bước có việc: làm `solve` rồi điều kiện `until` PHẢI đạt (lời giải tự động đi tới được);
 *   • tour kết thúc ở trạng thái mà lời thoại hứa (vd. "Output 15", "chờ TB 6,5").
 * Kèm kiểm tĩnh: id duy nhất & dùng được làm class, đủ hai thứ tiếng, đáp án hợp lệ.
 *
 *   cd frontend && npx tsx --test src/components/labs/tour/tours.test.ts
 */
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createRequire, register } from 'node:module';

// jsdom có sẵn trong node_modules (phụ thuộc gián tiếp) nhưng không có @types — khai đúng phần ta dùng
interface JsdomCtor { new (html: string, opts: Record<string, unknown>): { window: Window & { close(): void } } }
const { JSDOM } = createRequire(import.meta.url)('jsdom') as { JSDOM: JsdomCtor };

// .css / .module.css ⇒ đối tượng trả lại đúng tên lớp (đủ cho querySelector và để mô phỏng chạy)
const HOOKS = `
export async function resolve(spec, ctx, next) {
  if (spec.endsWith('.css')) return { url: 'labstub:' + spec, shortCircuit: true };
  return next(spec, ctx);
}
export async function load(url, ctx, next) {
  if (url.startsWith('labstub:')) return { format: 'module', shortCircuit: true, source: 'export default new Proxy({}, { get: (_, k) => (typeof k === "string" ? k : undefined) });' };
  return next(url, ctx);
}`;
register('data:text/javascript,' + encodeURIComponent(HOOKS), import.meta.url);

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/', pretendToBeVisual: true });
const W = dom.window as unknown as Window & typeof globalThis;
// bộ phát của mô phỏng hẹn giờ bằng window.setTimeout (900 ms/bước…) — ép còn ≤ 3 ms để "Chạy" xong trong tích tắc
const realSetTimeout = W.setTimeout.bind(W);
(W as unknown as { setTimeout: unknown }).setTimeout = (fn: TimerHandler, ms?: number, ...a: unknown[]) => realSetTimeout(fn, Math.min(ms ?? 0, 3), ...a);
const g = globalThis as Record<string, unknown>;
for (const k of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'SVGElement', 'getComputedStyle', 'localStorage', 'CustomEvent', 'Event', 'KeyboardEvent', 'MouseEvent', 'DocumentFragment']) {
  if (k === 'navigator') Object.defineProperty(globalThis, 'navigator', { value: W.navigator, configurable: true });
  else g[k] = (W as unknown as Record<string, unknown>)[k];
}
g.requestAnimationFrame = (f: FrameRequestCallback) => realSetTimeout(() => f(Date.now()), 4);
g.cancelAnimationFrame = (id: number) => W.clearTimeout(id);
W.requestAnimationFrame = g.requestAnimationFrame as typeof W.requestAnimationFrame;
W.cancelAnimationFrame = g.cancelAnimationFrame as typeof W.cancelAnimationFrame;
W.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof W.matchMedia;
class Obs { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } }
g.ResizeObserver = Obs; g.IntersectionObserver = Obs;
(W as unknown as Record<string, unknown>).ResizeObserver = Obs;
g.IS_REACT_ACT_ENVIRONMENT = false;

type Mod = Record<string, unknown>;
let React: typeof import('react');
let createRoot: typeof import('react-dom/client').createRoot;
let busMod: typeof import('../bus');
let run: typeof import('./run');
let index: typeof import('./index');
let LABS: typeof import('../registry').LABS;

before(async () => {
  React = await import('react');
  g.React = React; // tsx dịch JSX theo kiểu cổ điển (React.createElement) vì tsconfig để jsx: preserve
  ({ createRoot } = await import('react-dom/client'));
  busMod = await import('../bus');
  run = await import('./run');
  index = await import('./index');
  ({ LABS } = await import('../registry'));
});
after(() => dom.window.close());

const L_OK = (x: readonly [string, string]) => x.length === 2 && x[0].trim().length > 0 && x[1].trim().length > 0;

describe('tours — static checks', () => {
  it('ids are unique, class-safe, and every tour belongs to a known sim', () => {
    const seen = new Set<string>();
    for (const t of index.TOURS) {
      assert.match(t.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, t.id);
      assert.ok(!seen.has(t.id), `duplicate ${t.id}`);
      seen.add(t.id);
      assert.ok(LABS[t.ns].labs[t.sim], `${t.id}: unknown sim ${t.ns}/${t.sim}`);
      for (const p of t.presets) assert.ok(LABS[t.ns].labs[t.sim].presets.includes(p), `${t.id}: unknown preset ${p}`);
    }
  });
  it('every sim has an orientation tour and a default', () => {
    for (const ns of Object.keys(LABS) as Array<keyof typeof LABS>) {
      for (const sim of Object.keys(LABS[ns].labs)) {
        assert.ok(index.TOUR_BY_ID.get(`${sim}-start`), `${ns}/${sim} has no -start tour`);
        for (const p of LABS[ns].labs[sim].presets) assert.ok(index.defaultTour(ns, sim, p), `${ns}/${sim}/${p}`);
      }
    }
  });
  it('text is bilingual, every task has a solution, the quiz is well formed', () => {
    for (const t of index.TOURS) {
      assert.ok(L_OK(t.title) && L_OK(t.summary), t.id);
      assert.ok(t.steps.length >= 3, `${t.id}: too short`);
      for (const [k, st] of t.steps.entries()) {
        assert.ok(L_OK(st.title) && L_OK(st.body), `${t.id}#${k}`);
        if (st.task) { assert.ok(L_OK(st.task.text), `${t.id}#${k} task text`); assert.ok(st.task.solve.length > 0, `${t.id}#${k} no solve`); }
        for (const a of [...(st.do ?? []), ...(st.task?.solve ?? [])]) assert.match(a.a, /^[a-z]+\.[a-zA-Z]+$/, `${t.id}#${k} ${a.a}`);
      }
      assert.ok(L_OK(t.quiz.q) && L_OK(t.quiz.why) && t.quiz.options.every(L_OK), `${t.id} quiz`);
      assert.ok(t.quiz.answer >= 0 && t.quiz.answer < t.quiz.options.length, `${t.id} quiz answer`);
    }
  });
  it('hand-written tours make the learner DO something (at least one task each)', () => {
    for (const t of index.TOURS.filter((x) => x.presets.length)) assert.ok(t.steps.some((s) => s.task), `${t.id} has no task`);
  });
});

/** Lời thoại hứa gì ở cuối tour thì trạng thái phải đúng như vậy. */
const FINAL: Record<string, (s: Record<string, Record<string, unknown> | undefined>) => boolean> = {
  'cpu-first': (s) => s.cpu?.out === 12,
  'fetch-decode': (s) => s.cpu?.out === 15,
  'cpu-bus': (s) => s.cpu?.out === 9,
  'bits-basics': (s) => s.signed?.result === -128 && s.signed?.V === 1,
  'bits-convert': (s) => s.convert?.result === 'C8',
  'logic-ripple': (s) => s.ripple?.done === true && s.ripple?.carryOut === 0,
  'cache-mapping': (s) => s.cache?.hits === 12 && s.cache?.ways === 2,
  'cache-basics': (s) => s.cache?.hits === 24 && s.cache?.misses === 8,
  'sched-policies': (s) => s.sched?.avgWait === 6.5,
  'race-lost-update': (s) => s.race?.mode === 'none' && s.race?.hist === true,
  'race-deadlock': (s) => s.race?.mode === 'ordered' && s.race?.deadlock === false && s.race?.finished === true,
  'vm-thrash': (s) => s.thrash?.faults === 5,
  'deadlock-detect': (s) => s.detect?.key === 'pool' && s.detect?.stuck === 2,
  'deadlock-banker': (s) => s.banker?.verdict === 'deny',
  'eventloop-block': (s) => s.el?.offload === true,
  'process-shell': (s) => s.process?.zombies === 0 && (s.process?.i as number) === 7,
  'syscall-journey': (s) => s.sys?.scenario === 'vdso' && s.sys?.atEnd === true && s.sys?.mode === 'user',
  'perm-check': (s) => s.perm?.path === '/srv/drop/bob-session' && s.perm?.ok === true,
  'perm-acl': (s) => s.perm?.capsDrop === true && s.perm?.ok === false,
  'fdtable-offsets': (s) => s.fd?.preset === 'append' && s.fd?.pos4 === 39 && s.fd?.file === 'worker A: order 1001 paid\nworker B: hi\n',
  'fdtable-deleted': (s) => s.fd?.preset === 'emfile' && (s.fd?.fds as number) >= 1024 && String(s.fd?.term).includes('EMFILE'),
  'nslayers-views': (s) => s.ns?.user === true && s.ns?.insidePid === 1,
  'nslayers-pod': (s) => s.ns?.podNet === true && s.ns?.podPid === true && s.ns?.curlOk === true,
  'overlay-copyup': (s) => s.ov?.preset === 'whiteout' && (s.ov?.whiteouts as number) >= 1,
  'overlay-cache': (s) => s.ov?.order === 'bad' && s.ov?.change === 'server' && (s.ov?.buildSec as number) >= 3,
  'epoll-ready': (s) => s.ep?.preset === 'scan' && s.ep?.n === 10000,
  'epoll-trigger': (s) => s.ep?.share === 'oneshot' && s.ep?.atEnd === true,
  'epoll-c10k': (s) => s.ep?.wall === 'nofile',
  'eintr-signal': (s) => s.eintr?.mode === 'restart' && s.eintr?.atEnd === true && s.eintr?.sawEintr === false,
  'nagle-delay': (s) => s.nagle?.nodelay === true && s.nagle?.atEnd === true && s.nagle?.total === 0.028,
  'syscall-errno': (s) => s.sys?.kind === 'clone3' && s.sys?.raw === -38 && s.sys?.atEnd === true,
  'gantt-exam-grade': (s) => s.gx?.mode === 'solution' && s.gx?.atEnd === true && s.gx?.drill === 's2' && s.gx?.policy === 'sjf',
  'gantt-exam-rr': (s) => s.gx?.full === true && s.gx?.policy === 'rr' && s.gx?.quantum === 3,
  'disk-arm-cscan': (s) => s.disk?.algo === 'cscan' && s.disk?.countReturn === false && s.disk?.total === 186,
  'disk-arm-exam': (s) => s.disk?.correct === true && s.disk?.guessOk === true,
  'addr-split-walk': (s) => s.addr?.idx === '171/3294/291',
  'addr-split-size': (s) => s.addr?.view === 'seg' && s.addr?.trap === true,
  'amdahl-ceiling': (s) => s.amd?.view === 'gustafson' && s.amd?.n === 10 && s.amd?.gus === 9.1,
  'amdahl-karp': (s) => s.amd?.view === 'balance' && s.amd?.atEnd === true,
  'cacheline-bounce': (s) => s.cl?.gap === 64 && s.cl?.line === 128 && (s.cl?.bounces as number) > 0,
  'flamegraph-read': (s) => s.fg?.script === 'offcpu' && s.fg?.sel === 'futex_do_wait',
  'flamegraph-traps': (s) => s.fg?.quizOk === true,
  'osmap-compare': (s) => s.om?.view === 'compare' && s.om?.card === 'case',
  'coordinated-omission-loops': (s) => s.co?.conns === 50 && s.co?.atEnd === true && (s.co?.openP99S as number) > 150,
  'encap-layers': (s) => s.encap?.mode === 'http' && s.encap?.atEnd === true && s.encap?.layers === 1,
  'encap-hop': (s) => s.encap?.mode === 'hop' && s.encap?.revealed === true && s.encap?.correct === 10 && s.encap?.side === 'web',
  'encap-mtu': (s) => s.encap?.mode === 'mtu' && s.encap?.mtu === 1420 && s.encap?.offload === true,
  'arp-lan': (s) => s.arp?.preset === 'lan' && s.arp?.atEnd === true && s.arp?.state === 'REACHABLE' && s.arp?.mac === '02:00:0a:0a:01:0b',
  'arp-gateway': (s) => s.arp?.preset === 'gateway' && s.arp?.atEnd === true && s.arp?.state === 'REACHABLE' && s.arp?.mac === '02:00:0a:0a:01:fe',
  'socket-demux': (s) => s.sock?.probeVia === 'rst' && s.sock?.probePort === 81,
  'socket-bind': (s) => s.sock?.bind === '0.0.0.0' && s.sock?.atEnd === true && s.sock?.okCount === 4,
  'waterfall-phases': (s) => s.wf?.preset === 'warm' && s.wf?.atEnd === true && (s.wf?.rtt as number) >= 150 && s.wf?.cum === true,
  'subnet-mask': (s) => s.subnet?.preset === 'mask' && s.subnet?.addr === '192.168.50.77' && s.subnet?.prefix === 26 && s.subnet?.network === '192.168.50.64' && s.subnet?.usable === 62 && s.subnet?.atEnd === true,
  'subnet-vlsm': (s) => s.subnet?.preset === 'vlsm' && s.subnet?.order === 'sorted' && s.subnet?.gap === 0 && s.subnet?.fits === true && s.subnet?.atEnd === true,
  'route-lpm': (s) => s.route?.preset === 'lookup' && s.route?.router === 'dc' && s.route?.dst === '203.0.113.10' && s.route?.forgotten === true && s.route?.winnerLen === 32 && s.route?.atEnd === true,
  'route-trace': (s) => s.route?.preset === 'trace' && s.route?.silent === true && s.route?.atEnd === true && s.route?.reached === true && s.route?.star3 === true,
  // Chương 3 — DNS
  'dns-trace': (s) => s.dns?.preset === 'trace' && s.dns?.cacheHit === true && s.dns?.upstream === 9,
  'dns-stub': (s) => s.dns?.preset === 'stub' && s.dns?.hosts === false && s.dns?.ndots === false && s.dns?.appSees === '203.0.113.10',
  'zone-records': (s) => s.zone?.preset === 'records' && s.zone?.pick === 'SRV' && String(s.zone?.picked).includes('CDN') && String(s.zone?.picked).includes('MX'),
  'zone-serial': (s) => s.zone?.preset === 'serial' && s.zone?.synced === true && s.zone?.serial1 === 2026110102 && s.zone?.ns2 === '203.0.113.11',
  'ttl-change': (s) => s.ttl?.preset === 'change' && s.ttl?.order === 'right' && s.ttl?.oldTtl === 3600 && s.ttl?.worst === 10,
  'ttl-negative': (s) => s.ttl?.preset === 'negative' && s.ttl?.resolved === true,
  'anycast-withdraw': (s) => s.anycast?.preset === 'anycast' && s.anycast?.pop1Up === false && s.anycast?.home === 'pop2' && s.anycast?.dc === 'pop2',
  'anycast-geodns': (s) => s.anycast?.preset === 'geodns' && s.anycast?.via === 'pop2vn' && s.anycast?.edge === '203.0.113.11' && s.anycast?.userInVietnam === true,
  'dnssec-chain': (s) => s.dnssec?.preset === 'chain' && s.dnssec?.validated === true,
  'dnssec-expired': (s) => s.dnssec?.preset === 'expired' && s.dnssec?.phase === 3 && s.dnssec?.answer === 'NOERROR',
  'nat-home': (s) => s.nat?.preset === 'home' && s.nat?.rows === 3 && s.nat?.collision === true && s.nat?.phonePort === 4734 && s.nat?.atEnd === true,
  'nat-inbound': (s) => s.nat?.preset === 'inbound' && s.nat?.dnat === true && s.nat?.inboundOk === true && s.nat?.atEnd === true,
  'ipv6-compress': (s) => s.ipsix?.addr === '2001:0db8:0000:0000:0001:0000:0000:0001' && s.ipsix?.result === '2001:db8::1:0:0:1' && s.ipsix?.pickOk === true,
  'ipv6-happy': (s) => s.ipsix?.preset === 'happy' && s.ipsix?.broken === true && s.ipsix?.connected === true && s.ipsix?.family === '4' && s.ipsix?.atEnd === true,
  'bgp-path': (s) => s.bgp?.preset === 'announce' && s.bgp?.atEnd === true && s.bgp?.pickedNet === '198.18.0.0/24' && s.bgp?.pickedOrigin === 64511,
  'bgp-hijack': (s) => s.bgp?.preset === 'hijack' && s.bgp?.filter === true && s.bgp?.sawHijack === true && s.bgp?.nextHop === '192.0.2.3',
  'wifi-register': (s) => s.wifi?.preset === 'register' && s.wifi?.regMac === '26:3a:91:c4:5e:10' && s.wifi?.atEnd === true,
  'wifi-private': (s) => s.wifi?.preset === 'private' && s.wifi?.mode === 'off' && s.wifi?.macNet === 'ok' && s.wifi?.atEnd === true,
  'wifi-clone': (s) => s.wifi?.preset === 'clone' && s.wifi?.flips === 84 && s.wifi?.winNet === 'reset' && s.wifi?.keNet === 'reset' && s.wifi?.atEnd === true,
  'block-web': (s) => s.block?.req === 'social' && s.block?.stop === 'sni' && s.block?.atEnd === true,
  'block-hotspot': (s) => s.block?.req === 'phone' && s.block?.stop === 'ttl' && s.block?.atEnd === true,
  'block-game': (s) => s.block?.req === 'ssh993' && s.block?.ok === true && s.block?.atEnd === true,
  'tunnel-port': (s) => s.tunnel?.preset === 'port' && s.tunnel?.place === 'home' && s.tunnel?.order === 'first' && s.tunnel?.port === 22 && s.tunnel?.atEnd === true,
  'tunnel-forward': (s) => s.tunnel?.preset === 'forward' && s.tunnel?.fwd === 'R0' && s.tunnel?.tone === 'ok' && s.tunnel?.atEnd === true,
  'tunnel-socks': (s) => s.tunnel?.preset === 'socks' && s.tunnel?.req === 'stranger' && s.tunnel?.atEnd === true,
  'vpn-route': (s) => s.vpn?.preset === 'route' && s.vpn?.mode === 'full' && s.vpn?.ip === '198.18.0.30' && s.vpn?.atEnd === true,
  'vpn-school': (s) => s.vpn?.preset === 'school' && s.vpn?.tun === 'ovpn' && s.vpn?.dns === 'vpn' && s.vpn?.leak === false && s.vpn?.atEnd === true,
  'vpn-kill': (s) => s.vpn?.preset === 'kill' && s.vpn?.kill === 'wg' && s.vpn?.tone === 'ok' && s.vpn?.atEnd === true,
};

describe('tours — run on the real simulations', () => {
  for (const ns of ['cpu-lab', 'os-lab', 'net-lab', 'dev-lab'] as const) {
    it(`${ns}: every tour reaches every target and every task`, async () => {
      const failures: string[] = [];
      for (const tour of index.TOURS.filter((t) => t.ns === ns)) {
        const def = LABS[ns].labs[tour.sim];
        const Comp = ((await def.load()) as Mod).default as React.ComponentType<{ lang: 'vi'; preset?: string }>;
        const bus = new busMod.LabBus();
        bus.record = true;
        const host = document.createElement('div');
        document.body.appendChild(host);
        const root = createRoot(host);
        root.render(React.createElement(busMod.LabBusProvider, { bus }, React.createElement(Comp, { lang: 'vi', preset: tour.presets[0] ?? def.presets[0] })));
        const ctx = { bus, rate: 1, alive: () => true, sleep: (ms: number) => new Promise<void>((r) => realSetTimeout(r, Math.min(ms, 12))) };
        await run.waitUntil(ctx, () => Object.keys(bus.state).length > 0, 5000);
        for (const [k, st] of tour.steps.entries()) {
          const tag = `${tour.id}#${k}`;
          if (st.when && !run.holds(st.when, bus)) continue;
          const miss = await run.runActs(ctx, st.do);
          if (miss.length) failures.push(`${tag}: no simulation handles ${miss.join(', ')}`);
          await run.pause(ctx, 30);
          if (st.target && !host.querySelector(`[data-tour="${st.target}"]`)) failures.push(`${tag}: target "${st.target}" not found`);
          if (st.task) {
            const m2 = await run.runActs(ctx, st.task.solve, () => run.holds(st.task!.until, bus));
            if (m2.length) failures.push(`${tag}: solve uses unknown ${m2.join(', ')}`);
            const ok = await run.waitUntil(ctx, () => run.holds(st.task!.until, bus), 15000);
            if (!ok) failures.push(`${tag}: task never satisfied — state ${JSON.stringify(bus.state)}`);
          }
        }
        if (FINAL[tour.id]) {
          const ok = await run.waitUntil(ctx, () => FINAL[tour.id](bus.state), 5000);
          if (!ok) failures.push(`${tour.id}: final state does not match the narration — ${JSON.stringify(bus.state)}`);
        }
        root.unmount();
        host.remove();
      }
      assert.deepEqual(failures, []);
    });
  }
});

describe('narrated numbers come from the engines', () => {
  it('scheduler textbook: FCFS waits 8.75 on average, SRTF 6.5', async () => {
    const { simulate, PRESETS } = await import('../../os-lab/engine/scheduler');
    const P = PRESETS.textbook;
    assert.equal(simulate(P.procs, { policy: 'fcfs', cores: 1, quantum: 4, cs: 0 }).avg.waiting, 8.75);
    assert.equal(simulate(P.procs, { policy: 'srtf', cores: 1, quantum: 4, cs: 0 }).avg.waiting, 6.5);
  });
});
