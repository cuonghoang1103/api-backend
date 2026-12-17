/**
 * Bù luật pan mono của khung xem trước (buMono) — đo ĐỐI CHIẾU với bản xuất thật:
 *   • phía xem trước: chạy đồ thị `noiCoBuMono` trên một mô phỏng đúng luật trộn kênh của WebAudio (up/down-mix
 *     speakers / discrete, chế độ max / explicit — spec "Channel up-mixing and down-mixing"); đồ thị toàn nút tuyến tính,
 *     không nhớ ⇒ một mẫu là đủ.
 *   • phía bản xuất: ffmpeg-static chạy đúng bộ lọc lenhXuat đặt lên mọi tiếng (`aresample=48000,aformat=channel_layouts=stereo`)
 *     trên tệp sin MONO, đo mức từng tai.
 * Trước khi sửa: xem trước mono to hơn bản xuất +3,01 dB mỗi tai (đường cũ nối thẳng nguồn vào bus up-mix speakers).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { HE_SO_MONO, noiCoBuMono, type NguCanhAm, type NutAm, type NutGain } from './buMono';
import { chayFf, dB, docPcm, mucTan } from '../../main/doAm';

type Kenh = number[];
class Nut implements NutGain {
  channelCount = 2; channelCountMode = 'max'; channelInterpretation = 'speakers';
  gain = { value: 1 };
  vao: Array<{ tu: Nut; ra: number }> = [];
  constructor(public loai: 'gain' | 'tach' | 'nguon', public giaTri: Kenh = []) {
    if (loai === 'tach') { this.channelCountMode = 'explicit'; this.channelInterpretation = 'discrete'; }
  }
  connect(dich: NutAm, ra = 0): NutAm { (dich as Nut).vao.push({ tu: this, ra }); return dich; }
  disconnect(): void { /* không dùng */ }
  /** Đầu ra số `ra` (mảng kênh của một mẫu). */
  xuat(ra = 0): Kenh {
    if (this.loai === 'nguon') return this.giaTri;
    const dsVao = this.vao.map((c) => c.tu.xuat(c.ra));
    const lonNhat = Math.max(1, ...dsVao.map((v) => v.length));
    const n = this.channelCountMode === 'explicit' ? this.channelCount : this.channelCountMode === 'clamped-max' ? Math.min(lonNhat, this.channelCount) : lonNhat;
    const tong: Kenh = new Array(n).fill(0);
    for (const v of dsVao) tron(v, n, this.channelInterpretation).forEach((x, i) => { tong[i] += x; });
    if (this.loai === 'tach') return [tong[ra] ?? 0];
    return tong.map((x) => x * this.gain.value);
  }
}
/** Luật up/down-mix của WebAudio cho 1 ↔ 2 kênh. */
function tron(v: Kenh, n: number, kieu: string): Kenh {
  if (v.length === n) return v;
  if (kieu === 'discrete') return Array.from({ length: n }, (_, i) => v[i] ?? 0);
  if (v.length === 1 && n === 2) return [v[0], v[0]];
  if (v.length === 2 && n === 1) return [0.5 * (v[0] + v[1])];
  throw new Error(`chưa mô phỏng ${v.length} ⇒ ${n}`);
}
const ctx: NguCanhAm = { createGain: () => new Nut('gain'), createChannelSplitter: () => new Nut('tach') };
/** Bus của đồ thị xem trước (ngheNhuXuat: vao.giong / nhac / sfx — explicit 2, speakers). */
function bus(): Nut { const b = new Nut('gain'); b.channelCount = 2; b.channelCountMode = 'explicit'; return b; }
function xem(mau: Kenh, coBu: boolean): Kenh {
  const nguon = new Nut('nguon', mau);
  const vol = new Nut('gain'); // gn của taoThe (GainNode mặc định: max)
  nguon.connect(vol);
  const b = bus();
  if (coBu) noiCoBuMono(ctx, vol, b); else vol.connect(b);
  return b.xuat();
}

/** Mức mỗi tai (dB, biên độ đỉnh) của ffmpeg khi đưa sin MONO biên độ `bien` qua bộ lọc bản xuất. */
function mucXuatMono(bien: number): [number, number] {
  const tm = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-bu-mono-'));
  try {
    const vao = path.join(tm, 'mono.wav');
    const ra = path.join(tm, 'ra.wav');
    let r = chayFf(['-y', '-v', 'error', '-f', 'lavfi', '-i', `aevalsrc='${bien}*sin(2*PI*1000*t)':s=44100:d=1`, '-ac', '1', vao]);
    expect(r.ma, r.err).toBe(0);
    r = chayFf(['-y', '-v', 'error', '-i', vao, '-af', 'aresample=48000,aformat=channel_layouts=stereo', ra]);
    expect(r.ma, r.err).toBe(0);
    return [dB(mucTan(docPcm(ra, 48000, 0), 1000, 0.2, 0.5)), dB(mucTan(docPcm(ra, 48000, 1), 1000, 0.2, 0.5))];
  } finally { fs.rmSync(tm, { recursive: true, force: true }); }
}

describe('bù luật pan mono — khung xem trước khớp bản xuất', () => {
  it('đường cũ: mono ra mỗi tai 0 dB (to hơn bản xuất 3 dB) — lý do cần bù', () => {
    expect(xem([1], false)).toEqual([1, 1]);
  });

  it('mono ⇒ mỗi tai √½ (−3,01 dB); stereo / mono-hai-kênh giữ nguyên từng mẫu', () => {
    const [l, r] = xem([1], true);
    expect(l).toBeCloseTo(HE_SO_MONO, 12);
    expect(r).toBeCloseTo(HE_SO_MONO, 12);
    for (const st of [[0.3, 0.9], [-0.5, 0.5], [0.7, 0.7], [0, -1]]) {
      const [a, b] = xem(st, true);
      expect(a).toBeCloseTo(st[0], 12);
      expect(b).toBeCloseTo(st[1], 12);
    }
    // Tuyến tính: mẫu âm / lớn vẫn đúng hệ số (không phải gate theo mức).
    for (const m of [-0.8, 0.01, 2]) expect(xem([m], true)[0]).toBeCloseTo(m * HE_SO_MONO, 12);
  });

  it('đo thật: mức từng tai của khung xem (đã bù) khớp ffmpeg bản xuất ≤ 0,1 dB với nguồn mono', () => {
    const bien = 0.6;
    const [xl, xr] = mucXuatMono(bien);
    const [pl, pr] = xem([bien], true).map((x) => dB(Math.abs(x)));
    expect(Math.abs(xl - pl), `xuất ${xl.toFixed(2)} dB, xem ${pl.toFixed(2)} dB`).toBeLessThan(0.1);
    expect(Math.abs(xr - pr)).toBeLessThan(0.1);
    // Và đường cũ lệch đúng ~3 dB (khoá cả chiều của lỗi).
    expect(dB(xem([bien], false)[0]) - xl).toBeGreaterThan(2.8);
  });
});
