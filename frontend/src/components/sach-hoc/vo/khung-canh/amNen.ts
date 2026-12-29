/** Âm nền tự tổng hợp bằng WebAudio (tiếng ồn lọc qua vài bộ lọc) — không tải tệp nào. Tự nhỏ khi có giọng đọc hoặc CuongMini nói, tắt hẳn khi đang ghi âm hoặc rời thẻ. */
import { robotVuaNoi } from '@/lib/banTieng';
import { dangCoLuotPhat } from '../../audio';
import { dangGhiAm } from '../../useMicro';
import type { AmNen } from './khungCanh';

let ac: AudioContext | null = null;
let ra: GainNode | null = null;
let nguon: AudioScheduledSourceNode[] = [];
let nhip: ReturnType<typeof setInterval> | undefined;
let to = 0.5;

function on(a: AudioContext, giay: number): AudioBuffer {
  const b = a.createBuffer(1, a.sampleRate * giay, a.sampleRate), d = b.getChannelData(0);
  let x = 0;
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; x = 0.97 * x + 0.03 * w; d[i] = w * 0.35 + x * 2.2; }
  const noi = Math.min(4000, d.length); // hoà đầu với đuôi để vòng lặp không nghe tiếng "tạch"
  for (let i = 0; i < noi; i++) { const t = i / noi; d[i] = d[i] * t + d[d.length - noi + i] * (1 - t); }
  return b;
}
/** Một lớp ồn: lọc + độ to, có thể lên xuống chậm như sóng, như gió. */
function lop(a: AudioContext, dich: AudioNode, b: AudioBuffer, o: { kieu: BiquadFilterType; tan: number; q?: number; to: number; nhip?: number; sau?: number; lechTan?: number }) {
  const s = a.createBufferSource(); s.buffer = b; s.loop = true;
  const f = a.createBiquadFilter(); f.type = o.kieu; f.frequency.value = o.tan; f.Q.value = o.q ?? 0.7;
  const g = a.createGain(); g.gain.value = o.to;
  s.connect(f).connect(g).connect(dich);
  s.start(0, Math.random() * (b.duration - 0.5)); nguon.push(s);
  if (o.nhip) {
    const l = a.createOscillator(); l.frequency.value = o.nhip;
    const lg = a.createGain(); lg.gain.value = o.to * (o.sau ?? 0.7); l.connect(lg).connect(g.gain);
    if (o.lechTan) { const lf = a.createGain(); lf.gain.value = o.lechTan; l.connect(lf).connect(f.frequency); }
    l.start(); nguon.push(l);
  }
}
const muc = () => (typeof document !== 'undefined' && document.hidden) || dangGhiAm() ? 0 : dangCoLuotPhat() || robotVuaNoi() ? to * 0.12 : to;

export function tatAmNen(): void {
  clearInterval(nhip); nhip = undefined;
  nguon.forEach((s) => { try { s.stop(); } catch { /* đã dừng */ } });
  nguon = []; ra?.disconnect(); ra = null;
  void ac?.suspend().catch(() => {});
}
export function batAmNen(am: AmNen): void {
  tatAmNen();
  if (am === 'tat') return;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ac ??= new AC();
  void ac.resume();
  ra = ac.createGain(); ra.gain.value = 0; ra.connect(ac.destination);
  const b = on(ac, 6);
  if (am === 'mua') {
    lop(ac, ra, b, { kieu: 'bandpass', tan: 2600, q: 0.4, to: 0.3 });
    lop(ac, ra, b, { kieu: 'highpass', tan: 6000, to: 0.09, nhip: 0.23, sau: 0.5 });
    lop(ac, ra, b, { kieu: 'lowpass', tan: 320, to: 0.22, nhip: 0.07, sau: 0.4 });
  } else if (am === 'song') {
    lop(ac, ra, b, { kieu: 'lowpass', tan: 520, to: 0.34, nhip: 0.09, sau: 0.85, lechTan: 260 });
    lop(ac, ra, b, { kieu: 'bandpass', tan: 1900, q: 0.5, to: 0.08, nhip: 0.13, sau: 0.95 });
  } else {
    lop(ac, ra, b, { kieu: 'bandpass', tan: 420, q: 1.3, to: 0.32, nhip: 0.06, sau: 0.7, lechTan: 190 });
    lop(ac, ra, b, { kieu: 'bandpass', tan: 3200, q: 0.8, to: 0.05, nhip: 0.17, sau: 0.9 });
  }
  const chinh = () => { if (ac && ra) ra.gain.setTargetAtTime(muc(), ac.currentTime, 0.35); };
  chinh(); nhip = setInterval(chinh, 300);
}
/** 0–1. */
export function toAmNen(v: number): void { to = Math.max(0, Math.min(1, v)); }
