/**
 * J5 — móc đo bằng máy (CDP) để ĐỐI CHIẾU xem trước ↔ bản xuất: dựng NGOẠI TUYẾN (OfflineAudioContext) đúng các nút dải kênh
 * của khung xem trước (cùng AudioWorklet) trên tệp tiếng cho sẵn, trả WAV 16 bit (base64) — bên ngoài đo bằng cùng một
 * `ffmpeg ebur128` với bản xuất. Không có giao diện; chỉ gắn `window.__ctltMixer`.
 *   renderOffline({ giong?, nhac?, sfx?: url, mixer, tu?, dai?, heSo?: {giong?, nhac?, sfx?}, lay?: 'master' | kênh })
 */
import { chuanHoaMixer, DAI_MAC_DINH, gatMaster, MASTER_MAC_DINH, type KenhId, type Mixer } from '../../shared/mixer';
import { SR_MIXER } from '../../shared/mixerDsp';
import { HE_SO_MONO } from './buMono';
import { daiCuaNut, docDongHo, KENH_DO, napWorklet, taoNutDai, type KenhDo } from './mixerDoThi';

interface ThamSo { giong?: string; nhac?: string; sfx?: string; mixer?: unknown; tu?: number; dai?: number; heSo?: Partial<Record<KenhId, number>>; lay?: KenhDo }

function wav16(b: AudioBuffer): Uint8Array {
  const n = b.length; const ch = b.numberOfChannels;
  const ra = new DataView(new ArrayBuffer(44 + n * ch * 2));
  const chu = (o: number, s: string) => { for (let i = 0; i < s.length; i += 1) ra.setUint8(o + i, s.charCodeAt(i)); };
  chu(0, 'RIFF'); ra.setUint32(4, 36 + n * ch * 2, true); chu(8, 'WAVEfmt '); ra.setUint32(16, 16, true); ra.setUint16(20, 1, true); ra.setUint16(22, ch, true);
  ra.setUint32(24, b.sampleRate, true); ra.setUint32(28, b.sampleRate * ch * 2, true); ra.setUint16(32, ch * 2, true); ra.setUint16(34, 16, true); chu(36, 'data'); ra.setUint32(40, n * ch * 2, true);
  const d = Array.from({ length: ch }, (_, c) => b.getChannelData(c));
  let o = 44;
  for (let i = 0; i < n; i += 1) for (let c = 0; c < ch; c += 1) { ra.setInt16(o, Math.round(Math.max(-1, Math.min(1, d[c][i])) * 32767), true); o += 2; }
  return new Uint8Array(ra.buffer);
}
function b64(u: Uint8Array): string {
  let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
}

async function renderOffline(p: ThamSo): Promise<{ ok: boolean; loi?: string; wav?: string; dai?: number; sr?: number }> {
  try {
    const mixer: Mixer | null = chuanHoaMixer(p.mixer) ?? null;
    const tu = Math.max(0, p.tu ?? 0);
    const giai = new AudioContext({ sampleRate: SR_MIXER });
    const bo: Partial<Record<KenhId, AudioBuffer>> = {};
    for (const k of ['giong', 'nhac', 'sfx'] as KenhId[]) {
      const url = p[k];
      if (url) bo[k] = await giai.decodeAudioData(await (await fetch(url)).arrayBuffer());
    }
    void giai.close();
    const daiNhat = Math.max(0, ...Object.values(bo).map((x) => (x ? x.duration - tu : 0)));
    const dai = Math.max(0.5, Math.min(p.dai ?? daiNhat, 600));
    const ctx = new OfflineAudioContext(2, Math.round(dai * SR_MIXER), SR_MIXER);
    if (!(await napWorklet(ctx))) return { ok: false, loi: 'Không nạp được AudioWorklet.' };
    const tron = ctx.createGain();
    const nut: Partial<Record<KenhDo, AudioWorkletNode>> = {};
    for (const k of ['giong', 'nhac', 'sfx'] as KenhId[]) {
      const buf = bo[k];
      if (!buf) continue;
      const s = ctx.createBufferSource(); s.buffer = buf;
      // Tệp mono: bản xuất (aformat stereo) ra mỗi tai √½ — WebAudio up-mix chép nguyên ⇒ bù như khung xem trực tiếp (buMono).
      const g = ctx.createGain(); g.gain.value = (p.heSo?.[k] ?? 1) * (buf.numberOfChannels === 1 ? HE_SO_MONO : 1);
      const d = taoNutDai(ctx, undefined, daiCuaNut(mixer, k));
      nut[k] = d;
      s.connect(g).connect(d).connect(tron);
      s.start(0, tu);
    }
    // Master ngoại tuyến luôn chặn đỉnh bằng worklet theo trần của mixer (trực tiếp: trần mặc định đi DynamicsCompressor cũ).
    const mt = mixer?.master ?? MASTER_MAC_DINH;
    const m = taoNutDai(ctx, undefined, mt.chan.bat ? { ...DAI_MAC_DINH, chan: mt.chan } : null);
    nut.master = m;
    // Cần gạt master đứng TRƯỚC bộ chặn đỉnh (như bản xuất khi chuẩn hoá tắt).
    tron.gain.value = Math.pow(10, gatMaster(mixer) / 20);
    tron.connect(m).connect(ctx.destination);
    const lay = p.lay && p.lay !== 'master' ? nut[p.lay] : null;
    if (lay) { tron.disconnect(); m.disconnect(); lay.disconnect(); lay.connect(ctx.destination); }
    const ra = await ctx.startRendering();
    return { ok: true, wav: b64(wav16(ra)), dai, sr: SR_MIXER };
  } catch (e) {
    return { ok: false, loi: String((e as Error)?.message ?? e) };
  }
}

// Test chạy trong node (không có window) cũng nạp tệp này qua sổ công cụ ⇒ chỉ gắn móc khi có cửa sổ.
if (typeof window !== 'undefined') (window as unknown as Record<string, unknown>).__ctltMixer = {
  renderOffline,
  dongHo: () => Object.fromEntries(KENH_DO.map((id) => [id, docDongHo(id)])),
};
