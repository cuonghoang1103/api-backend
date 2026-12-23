/**
 * Âm nền mùa đông, tự tổng hợp bằng WebAudio (không có tệp âm thanh nào): gió tuyết = tiếng ồn lọc dải thấp, to nhỏ chậm;
 * chuông = vài hoạ âm hình sin tắt dần, thưa, theo thang năm cung. Âm lượng tổng rất khẽ.
 */
export interface AmMua { dung: () => void; tam: (im: boolean) => void; /** tiếng tuyết lạo xạo khi quét, manh 0..1 */ laoXao: (manh: number) => void }

/** `gio` = tiếng gió tuyết; các mùa khác chỉ có tiếng xào xạc lúc quét. */
export function batAmMua(chuong: boolean, coGio = true): AmMua | null {
  const A = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!A) return null;
  const ctx = new A(), tong = ctx.createGain(); tong.gain.value = 0; tong.connect(ctx.destination);
  const den = (v: number, s: number) => { tong.gain.cancelScheduledValues(ctx.currentTime); tong.gain.setTargetAtTime(v, ctx.currentTime, s); };
  const xao = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), xd = xao.getChannelData(0); for (let i = 0; i < xd.length; i++) xd[i] = Math.random() * 2 - 1;
  // gió
  const dai = ctx.sampleRate * 6, dem = ctx.createBuffer(1, dai, ctx.sampleRate), d = dem.getChannelData(0);
  let cu = 0; for (let i = 0; i < dai; i++) { cu = cu * 0.985 + (Math.random() * 2 - 1) * 0.015; d[i] = cu * 9; }
  for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[dai - 4000 + i] * (1 - k); } // nối đầu đuôi không lách tách
  const gio = ctx.createBufferSource(); gio.buffer = dem; gio.loop = true; gio.loopEnd = (dai - 4000) / ctx.sampleRate;
  const loc = ctx.createBiquadFilter(); loc.type = 'bandpass'; loc.frequency.value = 420; loc.Q.value = 0.7;
  const gG = ctx.createGain(); gG.gain.value = 0.5; const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07; const lG = ctx.createGain(); lG.gain.value = 0.28; lfo.connect(lG).connect(gG.gain);
  const lfo2 = ctx.createOscillator(); lfo2.frequency.value = 0.043; const l2 = ctx.createGain(); l2.gain.value = 170; lfo2.connect(l2).connect(loc.frequency);
  gio.connect(loc).connect(gG).connect(tong); if (coGio) gio.start(); lfo.start(); lfo2.start();
  // chuông
  const CUNG = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093];
  const mot = (f: number, luc: number, to: number) => { for (const [b, a, s] of [[1, 1, 1.9], [2.76, 0.35, 1.1], [5.4, 0.14, 0.5]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * b; g.gain.setValueAtTime(0, luc); g.gain.linearRampToValueAtTime(to * a, luc + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, luc + s); o.connect(g).connect(tong); o.start(luc); o.stop(luc + s + 0.05); } };
  let hen: ReturnType<typeof setTimeout> | undefined;
  const cau = () => { if (ctx.state === 'running') { const n = 2 + Math.floor(Math.random() * 3), g = Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) mot(CUNG[(g + i * (Math.random() > 0.5 ? 1 : 2)) % 6], ctx.currentTime + 0.05 + i * 0.28, 0.11); } hen = setTimeout(cau, 7000 + Math.random() * 9000); };
  if (chuong) hen = setTimeout(cau, 1500);
  void ctx.resume(); den(0.05, 0.9);
  // lạo xạo: vài hạt ồn rất ngắn qua lọc dải cao
  let xaoLuc = 0;
  const laoXao = (manh: number) => {
    const n = ctx.currentTime; if (ctx.state !== 'running' || n - xaoLuc < 0.055) return; xaoLuc = n;
    for (let i = 0; i < 3; i++) { const b = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = n + i * 0.016 + Math.random() * 0.012; b.buffer = xao; f.type = 'bandpass'; f.frequency.value = 1500 + Math.random() * 2600; f.Q.value = 1.4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(2.6 * (0.35 + 0.65 * manh), t + 0.004); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05 + Math.random() * 0.04); b.connect(f).connect(g).connect(tong); b.start(t, Math.random() * 0.8, 0.12); }
  };
  return {
    laoXao,
    tam: (im) => { if (im) { den(0, 0.25); setTimeout(() => { if (tong.gain.value < 0.004) void ctx.suspend(); }, 1200); } else { void ctx.resume(); den(0.05, 0.9); } },
    dung: () => { clearTimeout(hen); den(0, 0.15); setTimeout(() => void ctx.close().catch(() => undefined), 700); },
  };
}
