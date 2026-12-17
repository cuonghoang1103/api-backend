/**
 * Bù LUẬT PAN cho nguồn MONO trong khung xem trước — để "nghe như bản xuất" không to hơn bản xuất 3 dB.
 *
 * Bản xuất đưa mọi tiếng qua `aformat=channel_layouts=stereo` (lenhXuat): ffmpeg (swresample) đổi mono ⇒ stereo bằng ma trận
 * FC ⇒ FL/FR hệ số √½, tức mỗi tai −3 dB (test `amThanhXuat` khoá điều này). WebAudio thì up-mix mono ⇒ stereo kiểu
 * "speakers" bằng cách CHÉP nguyên (L = R = M) — mỗi tai 0 dB ⇒ khung xem to hơn đúng +3,01 dB với nguồn mono, còn nguồn
 * stereo thì như nhau.
 *
 * WebAudio không cho đọc số kênh thật của thẻ <audio>/<video>, nên đồ thị tự "dò" mono bằng nút gốc, không trễ, theo từng mẫu:
 *   A = up-mix speakers   (mono ⇒ (M, M); stereo ⇒ (L, R))       — chính là đường nối cũ vào bus
 *   B = up-mix discrete   (mono ⇒ (M, 0); stereo ⇒ (L, R))
 *   S = A − B             (mono ⇒ (0, M); stereo ⇒ (0, 0))        — kênh phải của S chỉ khác 0 khi nguồn là mono
 *   ra = A − (1 − √½)·(S_phải, S_phải)  ⇒ mono: (√½M, √½M) = đúng ffmpeg; stereo: (L, R) không đổi.
 * (Nguồn > 2 kênh — 5.1 — hiếm trong app này; khi đó S khác 0 và tiếng bị hạ nhẹ, không vỡ.)
 */

/** Hệ số mỗi tai của ffmpeg khi đổi mono ⇒ stereo (FC ⇒ FL/FR = M_SQRT1_2). */
export const HE_SO_MONO = Math.SQRT1_2;

/** Phần tối thiểu của AudioContext / AudioNode mà hàm cần (để test được ngoài trình duyệt). */
export interface NutAm {
  connect(dich: NutAm, ra?: number, vao?: number): NutAm;
  disconnect(): void;
  channelCount: number;
  channelCountMode: string;
  channelInterpretation: string;
}
export interface NutGain extends NutAm { gain: { value: number } }
export interface NguCanhAm {
  createGain(): NutGain;
  createChannelSplitter(n: number): NutAm;
}

/**
 * Nối `nguon` vào `bus` (bus up-mix speakers ra stereo như mọi bus của đồ thị) KÈM nhánh bù mono. Trả các nút đã tạo để
 * gỡ khi bỏ thẻ. `nguon` phải ở chế độ kênh 'max' (GainNode mặc định) để giữ nguyên số kênh thật của tệp.
 */
export function noiCoBuMono(ctx: NguCanhAm, nguon: NutAm, bus: NutAm): NutAm[] {
  const stereo = <T extends NutAm>(n: T, kieu: 'speakers' | 'discrete'): T => { n.channelCount = 2; n.channelCountMode = 'explicit'; n.channelInterpretation = kieu; return n; };
  const s = stereo(ctx.createGain(), 'speakers');      // S = A + (−B)
  const amB = stereo(ctx.createGain(), 'discrete');    // −B
  amB.gain.value = -1;
  const tach = ctx.createChannelSplitter(2);
  const bu = ctx.createGain();                          // −(1 − √½)·S_phải (mono ⇒ bus tự up-mix ra hai tai)
  bu.gain.value = -(1 - HE_SO_MONO);
  nguon.connect(bus);                                   // A (bus up-mix speakers)
  nguon.connect(s);
  nguon.connect(amB).connect(s);
  s.connect(tach);
  tach.connect(bu, 1);
  bu.connect(bus);
  return [s, amB, tach, bu];
}
