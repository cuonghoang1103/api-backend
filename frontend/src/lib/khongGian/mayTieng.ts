'use client';
/**
 * Máy phát tiếng nền (22/12/2026) — MỘT máy cho cả trang web, dùng chung cho trang Không gian và mục học bài.
 * Âm thanh sinh trong AudioWorklet (public/tieng-nen/lop-v1.js). Trình duyệt cũ không có AudioWorklet ⇒ dựng sẵn 45 giây rồi nối mờ.
 * Không bao giờ tự kêu: AudioContext chỉ được tạo khi người dùng bấm.
 */
import { anhTuyetDoi } from '@/lib/anhTuyetDoi';
import type { Muc } from './lopTieng';

const TEP = '/tieng-nen/lop-v1.js';
type BaoSam = (e: { chop: number; sau: number }) => void;
interface MoDunLop { BoTron: new (sr: number, hat: number) => { muc(m: Muc): void; tieng(k: string): void; chay(L: Float32Array, R: Float32Array): boolean } }

let ac: AudioContext | null = null;
let nut: AudioWorkletNode | null = null;
let dangMo: Promise<void> | null = null;
let muc: Muc = {};
let tong = 1;
let nho = 1;
let giu = false;
const ngheSam = new Set<BaoSam>();

// ── đường lùi: không có AudioWorklet
let ra: GainNode | null = null, nhoRa: GainNode | null = null, modun: MoDunLop | null = null, phat: { s: AudioBufferSourceNode; g: GainNode } | null = null, hen: ReturnType<typeof setTimeout> | undefined;
const VONG = 45, NOI = 4;
let luotDung = 0;
function dungSan(): void {
  clearTimeout(hen);
  const luot = ++luotDung;
  hen = setTimeout(async () => {
    if (!ac || !modun || !ra) return;
    const cu = phat;
    if (Object.values(muc).some((v) => (v ?? 0) > 0)) {
      const sr = ac.sampleRate, n = VONG * sr, du = NOI * sr, b = ac.createBuffer(2, n, sr), L = new Float32Array(n + du), R = new Float32Array(n + du), t = new modun.BoTron(sr, (Math.random() * 2 ** 32) >>> 0);
      t.muc(muc);
      const bo = new Float32Array(2048), bo2 = new Float32Array(2048);
      for (let i = 0; i < 60; i++) t.chay(bo, bo2); // bỏ đoạn vào dần
      for (let i = 0, d = 0; i < L.length; i += 2048) {
        t.chay(L.subarray(i, i + 2048), R.subarray(i, i + 2048));
        if (++d % 24 === 0) { await new Promise((ok) => setTimeout(ok)); if (luot !== luotDung) return; } // nhường trang, máy cũ không bị đứng
      }
      for (const [k, x] of [[0, L], [1, R]] as const) { const d = b.getChannelData(k); d.set(x.subarray(0, n)); for (let i = 0; i < du; i++) { const a = i / du; d[i] = x[i]! * Math.sin((a * Math.PI) / 2) + x[n + i]! * Math.cos((a * Math.PI) / 2); } }
      const s = ac.createBufferSource(), g = ac.createGain();
      s.buffer = b; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(1, ac.currentTime, 0.5); s.connect(g).connect(ra); s.start(); phat = { s, g };
    } else phat = null;
    if (cu) { cu.g.gain.setTargetAtTime(0, ac.currentTime, 0.5); cu.s.stop(ac.currentTime + 3); }
  }, 250);
}

async function mo(): Promise<void> {
  if (!ac) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) throw new Error('KHONG_CO_AM_THANH');
    ac = new AC({ latencyHint: 'playback' });
  }
  const a = ac;
  void a.resume(); // phải gọi ngay trong cú bấm, trước mọi lúc chờ (iPhone)
  if (nut || modun) return;
  dangMo ??= (async () => {
    if (a.audioWorklet) {
      const u = anhTuyetDoi(TEP); // app desktop: tệp tĩnh nằm ở máy chủ web
      await a.audioWorklet.addModule(u).catch(async (e: unknown) => {
        if (u === TEP) throw e;
        const b = URL.createObjectURL(new Blob([await (await fetch(u)).text()], { type: 'text/javascript' }));
        await a.audioWorklet.addModule(b).finally(() => URL.revokeObjectURL(b));
      });
      nut = new AudioWorkletNode(a, 'tieng-nen', { numberOfInputs: 0, outputChannelCount: [2] });
      nut.port.onmessage = ({ data }: MessageEvent<{ chop?: number; sau?: number; het?: boolean }>) => {
        if (data.het) { if (!giu && !Object.values(muc).some((v) => (v ?? 0) > 0)) void a.suspend(); } else if (data.chop !== undefined) ngheSam.forEach((f) => f({ chop: data.chop!, sau: data.sau ?? 1 }));
      };
      nut.connect(a.destination);
      nut.port.postMessage({ tong, nho });
    } else {
      modun = (await import(/* webpackIgnore: true */ /* @vite-ignore */ anhTuyetDoi(TEP))) as MoDunLop;
      ra = a.createGain(); nhoRa = a.createGain(); ra.gain.value = tong; nhoRa.gain.value = nho; ra.connect(nhoRa).connect(a.destination);
    }
  })().catch((e: unknown) => { dangMo = null; throw e; });
  await dangMo;
}

/** Bật máy. PHẢI gọi trong cú bấm. Ném lỗi nếu máy không phát được. */
export async function moMay(): Promise<void> { await mo(); }
/** Đặt mức các lớp; {} là im. Chưa mở máy thì chỉ nhớ. */
export function datMuc(m: Muc): void {
  muc = m;
  if (nut) { if (Object.values(m).some((v) => (v ?? 0) > 0)) void ac?.resume(); nut.port.postMessage({ muc: m }); } else if (modun) dungSan();
}
export function datTong(v: number): void { tong = v; nut?.port.postMessage({ tong: v }); ra?.gain.setTargetAtTime(v, ac!.currentTime, 0.12); }
/** 1 = bình thường; nhỏ hơn khi có giọng nói. */
const ngheNhoDs = new Set<(v: number) => void>();
/** Nghe mức hạ tiếng (nhạc lúc học theo cùng). */
export function ngheNho(f: (v: number) => void): () => void { ngheNhoDs.add(f); return () => { ngheNhoDs.delete(f); }; }
export function datNho(v: number): void { if (v === nho) return; nho = v; ngheNhoDs.forEach((f) => f(v)); nut?.port.postMessage({ nho: v }); nhoRa?.gain.setTargetAtTime(v, ac!.currentTime, v < 1 ? 0.12 : 0.8); }
/** Tiếng một lần: chuông hết giờ, mèo gừ. */
export async function keu(k: 'chuong' | 'meo'): Promise<void> {
  await mo();
  if (nut) { nut.port.postMessage({ tieng: k }); return; }
  if (!modun || !ac || !nhoRa) return;
  const sr = ac.sampleRate, n = 5 * sr, b = ac.createBuffer(2, n, sr), t = new modun.BoTron(sr, 7), L = new Float32Array(n), R = new Float32Array(n);
  t.tieng(k);
  for (let i = 0; i < n; i += 2048) t.chay(L.subarray(i, i + 2048), R.subarray(i, i + 2048));
  b.copyToChannel(L, 0); b.copyToChannel(R, 1);
  const s = ac.createBufferSource(); s.buffer = b; s.connect(nhoRa); s.start();
}
export function nghe(f: BaoSam): () => void { ngheSam.add(f); return () => { ngheSam.delete(f); }; }
/** Đồng hồ đang chạy ⇒ giữ máy thức để chuông kêu được lúc không có cú bấm nào (iPhone chặn đánh thức ngoài cú bấm). */
export function giuMay(v: boolean): void { giu = v; }
export const mayDaMo = () => !!(nut || modun);
