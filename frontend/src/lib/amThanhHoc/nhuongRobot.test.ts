/**
 * Tiếng động của khoá (tàu, tiếng nền, mưa) nhỏ xuống lúc CuongMini nói rồi trở lại đúng cỡ; nút tắt CuongMini làm nó im ngay. Chạy máy phát thật trên Web Audio giả.
 * npx tsx --test frontend/src/lib/amThanhHoc/nhuongRobot.test.ts (tự chạy lại một lượt có alias @/).
 */
import assert from 'node:assert/strict';
import { it } from 'node:test';

import { testCoAlias } from '../testCoAlias';

testCoAlias(import.meta.url, 'tiếng động nhường lời CuongMini', chay);

function chay() {
  const G = globalThis as unknown as Record<string, unknown>;
  const nhip = setInterval; G.setInterval = (f: () => void, ms: number) => { const h = nhip(f, ms); h.unref(); return h; }; // đỏ giữa chừng thì vẫn thoát
  const cho = (ms: number) => new Promise((r) => { setTimeout(r, ms); });
  const goc = performance.now.bind(performance); let lech = 0; performance.now = () => goc() + lech; // nhảy qua quãng giãn cách của robot
  /* ── Web Audio giả: nhớ mức đích và tốc độ của từng núm ── */
  class Num { dich = 1; cham = 0; get value() { return this.dich; } set value(v: number) { this.dich = v; } setValueAtTime(v: number) { this.dich = v; this.cham = 0; } linearRampToValueAtTime(v: number) { this.dich = v; } exponentialRampToValueAtTime() {} setTargetAtTime(v: number, _t: number, c: number) { this.dich = v; this.cham = c; } cancelScheduledValues() {} }
  type Nut = { kieu: string; toi: Nut | null; gain: Num; onended: (() => void) | null };
  const nut = (kieu: string) => { const n = { kieu, toi: null as unknown, gain: new Num(), frequency: new Num(), Q: new Num(), pan: new Num(), playbackRate: new Num(), onended: null as (() => void) | null, connect: (x: unknown) => { n.toi = x; return x; }, disconnect() {}, start() {}, stop() { n.onended?.(); n.onended = null; } }; tatCa.push(n as unknown as Nut); return n; };
  const tatCa: Nut[] = [];
  class Dem { duration: number; sampleRate = 8000; d: Float32Array; constructor(o: { length: number; sampleRate?: number }) { this.d = new Float32Array(o.length); this.duration = o.length / (o.sampleRate ?? 8000); } getChannelData() { return this.d; } }
  class May { state = 'running'; sampleRate = 8000; destination = nut('loa'); get currentTime() { return goc() / 1000; } static het: May[] = []; constructor() { May.het.push(this); }
    resume() { this.state = 'running'; return Promise.resolve(); } suspend() { this.state = 'suspended'; return Promise.resolve(); } createGain() { return nut('gain'); } createWaveShaper() { return nut('chan'); } createBufferSource() { return nut('nguon'); } createOscillator() { return nut('dao'); } createBiquadFilter() { return nut('loc'); } createStereoPanner() { return nut('pan'); }
    createBuffer(_k: number, n: number, sr: number) { return new Dem({ length: n, sampleRate: sr }); } decodeAudioData() { return Promise.resolve(new Dem({ length: 8000 * DAI_CAU })); } }
  const DAI_CAU = 5; // giây; giả nên không tự hết, phải gọi onended
  G.AudioBuffer = Dem; G.OfflineAudioContext = class extends May { constructor(_k: number, private n: number, private sr: number) { super(); May.het.pop(); } startRendering() { return Promise.resolve(new Dem({ length: this.n, sampleRate: this.sr })); } };
  class Loa extends EventTarget { paused = true; ended = false; error = null; muted = false; networkState = 1; readyState = 0; volume = 1; preload = ''; dataset = {}; src = ''; onplaying: (() => void) | null = null; onended: (() => void) | null = null; onerror: (() => void) | null = null; onpause: (() => void) | null = null; get currentSrc() { return this.src; } constructor() { super(); loa.push(this); } play() { this.paused = false; this.ended = false; return Promise.resolve(); } pause() { this.paused = true; this.onpause?.(); } ra() { this.readyState = 4; this.onplaying?.(); } het() { this.ended = true; this.paused = true; this.onended?.(); } }
  const loa: Loa[] = [];
  const nha = Object.assign(new EventTarget(), { AudioContext: May, setTimeout, clearTimeout, clearInterval, setInterval: G.setInterval, matchMedia: () => ({ matches: false, addEventListener() {} }), location: { pathname: '/language/ja/dekiru', origin: 'http://x', href: 'http://x/', search: '' } });
  const kho: Record<string, string> = {}; const LS = { getItem: (k: string) => kho[k] ?? null, setItem: (k: string, v: string) => { kho[k] = v; }, removeItem: (k: string) => { delete kho[k]; }, key: (i: number) => Object.keys(kho)[i] ?? null, get length() { return Object.keys(kho).length; } };
  Object.assign(nha, { localStorage: LS }); G.window = nha; G.localStorage = LS; G.AudioContext = May; G.Audio = Loa; Object.defineProperty(G, 'navigator', { value: { userActivation: { hasBeenActive: true }, userAgent: 'x', platform: 'x', maxTouchPoints: 0 }, configurable: true });
  const giay = Object.assign(new EventTarget(), { querySelectorAll: () => [], querySelector: () => null, hidden: false, cookie: '', activeElement: null, documentElement: { dataset: {}, classList: { toggle() {}, add() {}, remove() {} }, style: {} } }); G.document = giay;
  G.fetch = () => Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) });

  it('nhỏ xuống khi nói, trở lại đúng cỡ và từ từ; ngắt giữa chừng, chuyển trang, máy âm thanh ngủ, tắt CuongMini, tắt Tiếng động', async () => {
    const am = await import('./index'); const robot = await import('@/components/cuongmini/tieng/phatTieng'); const sanh = await import('@/app/language/linh-vat-sanh/tiengCuongMini'); const { usePreferencesStore } = await import('@/store/preferencesStore'); const { datTiengTat } = await import('@/components/cuongmini/tieng/useTiengRobot');
    const gan = (a: number, b: number, loi: string) => assert.ok(Math.abs(a - b) < 1e-9, `${loi}: ${a} thay vì ${b}`);
    am.keu('tauVao'); am.nen('trongToa'); am.datCaiDat({ nen: { trongToa: 60 } }); await cho(400);
    const nui = tatCa.filter((n) => n.kieu === 'gain' && n.toi?.kieu === 'chan').map((n) => n.gain); assert.equal(nui.length, 2, 'núm tiếng động và núm tiếng nền'); const [tieng, nen] = nui;
    const muc = (t: number, loi: string, n = t) => { gan(tieng.dich, t, `${loi}, tiếng tàu`); gan(nen.dich, n, `${loi}, tiếng nền`); };
    const giuTau = () => { lech += 2_000; am.keu('tauVao'); }; const noi = async (i: number) => { lech += 60_000; assert.ok(robot.phatPhanUng('dung', ['dung', i]), 'robot được nói'); await cho(250); };
    const dangKeu = () => tatCa.filter((n) => n.kieu === 'nguon' && n.onended).at(-1)!;
    muc(1, 'chưa ai nói');

    await noi(0); muc(0.2, 'đang nói'); dangKeu().onended!(); await cho(150); muc(0.2, 'vừa dứt câu, chờ câu kế'); await cho(800); muc(1, 'nói xong'); assert.ok(tieng.cham >= 0.2 && nen.cham >= 0.2, 'trở lại từ từ');
    await noi(1); muc(0.2, 'nói lần hai'); robot.dungTieng(); await cho(950); muc(1, 'câu bị ngắt giữa chừng');
    await noi(2); muc(0.2, 'nói lần ba'); await May.het.find((m) => m !== May.het[0])!.suspend(); await cho(950); muc(1, 'máy âm thanh của robot ngủ giữa câu, không có onended');

    /* bảng chào: một thẻ audio */ window.dispatchEvent(new Event('click')); await cho(150); loa.forEach((l) => l.ra()); await cho(150); muc(1, 'tệp im lặng để mở khoá không phải là nói'); loa.forEach((l) => l.het());
    lech += 60_000; assert.ok(sanh.phat('chao-khoa/ja/chao-0', () => undefined)); loa[0].readyState = 0; await cho(200); muc(1, 'tệp còn đang tải'); loa[0].ra(); giuTau(); await cho(250); muc(0.2, 'bảng chào đang nói, tàu vào sau');
    loa[0].het(); await cho(300); sanh.phat('chao-khoa/ja/ngay-14', () => undefined); loa[0].ra(); await cho(250); muc(0.2, 'giữa hai câu không vọt lên'); sanh.dung(); await cho(950); muc(1, 'chuyển trang giữa câu');

    /* cỡ người học đã chọn */ am.datCaiDat({ to: 30, nen: { trongToa: 45 } }); await cho(150); muc(0.5, 'mức đã chọn', 0.75); sanh.phat('chao-khoa/ja/chao-1', () => undefined); loa[0].ra(); await cho(250); muc(0.1, 'nói ở mức đã chọn', 0.15); loa[0].het(); await cho(950); muc(0.5, 'về đúng mức đã chọn', 0.75);
    /* tắt CuongMini */ sanh.phat('chao-khoa/ja/chao-1', () => undefined); loa[0].ra(); await cho(200); muc(0.1, 'trước khi tắt', 0.15); datTiengTat(true); await cho(950); muc(0.5, 'tắt CuongMini giữa câu', 0.75); lech += 60_000; assert.equal(robot.phatPhanUng('dung', ['dung', 3]), false); assert.equal(sanh.phat('chao-khoa/ja/chao-1', () => undefined), false); await cho(250); muc(0.5, 'CuongMini đang tắt', 0.75); loa[0].pause();
    /* tắt Tiếng động */ usePreferencesStore.setState({ tiengRobot: true }); am.datCaiDat({ bat: false }); await cho(100); sanh.phat('chao-khoa/ja/chao-1', () => undefined); loa[0].ra(); await cho(250); muc(0, 'Tiếng động tắt, CuongMini nói'); loa[0].het(); await cho(950); muc(0, 'nói xong vẫn tắt');
    am.nen(null);
  });
  it('mưa, sóng, gió trong khung cảnh cũng nhường và trở lại đúng cỡ', async () => {
    const { batAmNen, tatAmNen, toAmNen } = await import('@/components/sach-hoc/vo/khung-canh/amNen'); const sanh = await import('@/app/language/linh-vat-sanh/tiengCuongMini'); const { usePreferencesStore } = await import('@/store/preferencesStore'); usePreferencesStore.setState({ tiengRobot: true });
    const truoc = tatCa.length; toAmNen(0.5); batAmNen('mua'); const ra = tatCa.slice(truoc).find((n) => n.kieu === 'gain')!.gain; await cho(700); assert.equal(ra.dich, 0.5);
    assert.ok(sanh.phat('chao-khoa/ja/chao-0', () => undefined, undefined, true)); loa[0].ra(); await cho(400); assert.equal(ra.dich, 0.06); sanh.dung(); await cho(1300); assert.equal(ra.dich, 0.5); tatAmNen();
  });
  it('bấm tắt ở đâu cũng im ngay giữa câu, chữ vẫn chạy đủ lâu để đọc; bật lại không đọc tiếp câu cũ', async () => {
    const sanh = await import('@/app/language/linh-vat-sanh/tiengCuongMini'); const robot = await import('@/components/cuongmini/tieng/phatTieng'); const { usePreferencesStore } = await import('@/store/preferencesStore'); const { datTiengTat } = await import('@/components/cuongmini/tieng/useTiengRobot'); const { docBangMat, noiChao } = await import('@/components/sach-hoc/chaoNoi');
    const kho = usePreferencesStore; const the = loa[0]; const nguon = () => tatCa.filter((n) => n.kieu === 'nguon' && n.onended).length;
    for (const [ten, tat] of [['nút ở robot', () => datTiengTat(true)], ['Cài đặt', () => kho.getState().setTiengRobot(false)], ['máy khác đồng bộ về', () => kho.setState({ tiengRobot: false })]] as const) {
      kho.setState({ tiengRobot: true }); await cho(5); const bao: boolean[] = []; the.readyState = 0; assert.ok(sanh.phat('chao-khoa/ja/chao-0', (x) => bao.push(x), 'cua-ja', true)); the.ra(); assert.equal(the.paused, false);
      tat(); assert.equal(the.paused, true, `${ten}: bảng chào phải im ngay`); assert.ok(loa.every((l) => l.paused), `${ten}: cả tiếng nền đi kèm câu`); assert.deepEqual(bao, [true, false], `${ten}: báo thôi nói đúng một lần để chữ đi tiếp`);
      kho.setState({ tiengRobot: true }); await cho(120); assert.equal(the.paused, true, `${ten}: bật lại không đọc nối`);
      lech += 60_000; const truoc = nguon(); assert.ok(robot.phatPhanUng('dung', ['dung', 0])); await cho(50); assert.ok(nguon() > truoc); tat(); assert.equal(nguon(), truoc, `${ten}: câu phản ứng phải im ngay`);
      kho.setState({ tiengRobot: true }); lech += 60_000; assert.ok(robot.phatPhanUng('dung', ['dung', 1])); tat(); await cho(50); assert.equal(nguon(), truoc, `${ten}: tệp đang tải dở thì bỏ`); kho.setState({ tiengRobot: true }); await cho(50); assert.equal(nguon(), truoc);
    }
    /* cả bảng chào: hai câu, câu đầu hai tệp; tắt giữa tệp đầu, bật lại ngay */
    const cau = [{ noi: '一', nghia: 'một', tep: ['a', 'b'] }, { noi: '二', nghia: 'hai', tep: ['c'] }] as unknown as Parameters<typeof noiChao>[0]; const buoc: Array<[number, number]> = []; const tu = Date.now();
    const m = noiChao(cau, 'ja', { phat: (id, noi) => sanh.phat(id, noi, undefined, true), dung: sanh.dung, hen: (f, ms) => setTimeout(f, ms), huy: (h) => clearTimeout(h as NodeJS.Timeout), nay: () => Date.now(), tat: sanh.dangTat }, { buoc: (i) => buoc.push([i, Date.now() - tu]), xong: () => undefined });
    the.ra(); await cho(300); datTiengTat(true); assert.equal(the.paused, true); await cho(700); assert.equal(buoc.length, 1, 'chữ đứng đủ lâu để đọc'); datTiengTat(false); await cho(100); assert.equal(the.paused, true, 'không đọc nốt tệp sau của câu cũ');
    await cho(docBangMat('ja', '一') - 1000); assert.deepEqual(buoc.map((x) => x[0]), [0, 1], 'chữ sang câu sau'); assert.match(the.src, /\/c\.mp3/, 'câu mới thì được nói'); m.thoi();
  });
}
