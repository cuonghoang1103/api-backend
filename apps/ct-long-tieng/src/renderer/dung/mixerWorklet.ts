/**
 * J5 — AudioWorklet của MỘT dải kênh mixer trong khung xem trước: chạy `BoXuLyKenh` (cùng thuật toán với các bộ lọc ffmpeg của
 * bản xuất — shared/mixerDsp.ts) rồi đo đỉnh + năng lượng lọc K theo khối 100 ms gửi về luồng chính (đồng hồ).
 * Tin nhắn vào: {kieu: 'dai', dai: DaiKenh | null} (null = cho qua nguyên vẹn, chỉ đo); dải ban đầu: processorOptions.dai.
 * Tệp này được Vite đóng thành một script riêng (`?worker&url`) và nạp bằng `audioWorklet.addModule`.
 */
import { BoXuLyKenh, DongHo } from '../../shared/mixerDsp';
import type { DaiKenh } from '../../shared/mixer';

declare const sampleRate: number;
declare class AudioWorkletProcessor { readonly port: MessagePort; constructor(o?: unknown); }
declare function registerProcessor(ten: string, lop: unknown): void;

class DaiKenhXuLy extends AudioWorkletProcessor {
  private bo = new BoXuLyKenh(null, sampleRate);
  private dh = new DongHo(sampleRate);
  private L = new Float32Array(128);
  private R = new Float32Array(128);
  constructor(o?: { processorOptions?: { dai?: DaiKenh | null } }) {
    super();
    // Dải ban đầu đi qua processorOptions: dựng ngoại tuyến chạy nhanh hơn thời gian thật, tin nhắn tới sau khi đã dựng xong.
    if (o?.processorOptions?.dai) this.bo = new BoXuLyKenh(o.processorOptions.dai, sampleRate);
    this.port.onmessage = (e: MessageEvent) => {
      const d = e.data as { kieu?: string; dai?: DaiKenh | null } | null;
      if (d?.kieu === 'dai') this.bo = new BoXuLyKenh(d.dai ?? null, sampleRate);
    };
  }
  process(vao: Float32Array[][], ra: Float32Array[][]): boolean {
    const o = ra[0];
    if (!o?.[0]) return true;
    const n = o[0].length;
    if (this.L.length !== n) { this.L = new Float32Array(n); this.R = new Float32Array(n); }
    const i = vao[0];
    if (i?.[0]) { this.L.set(i[0]); this.R.set(i[1] ?? i[0]); } else { this.L.fill(0); this.R.fill(0); }
    this.bo.chay(this.L, this.R);
    o[0].set(this.L);
    if (o[1]) o[1].set(this.R);
    const kh = this.dh.do(this.L, this.R);
    if (kh.length) this.port.postMessage({ kieu: 'do', khoi: kh });
    return true;
  }
}
registerProcessor('ctlt-dai-kenh', DaiKenhXuLy);
