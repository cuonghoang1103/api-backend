/**
 * Giữ các phần tử tiếng phụ của khung XEM TRƯỚC (nhạc nền, hiệu ứng, tiếng tách, video phủ) bám đầu phát mà không gây tiếng
 * "khựng": lệch nhỏ thì đổi tốc độ phát vài % cho tới khi khớp (giữ cao độ — preservesPitch mặc định), chỉ lệch lớn mới tua.
 * Trước đây: lệch < 0,3 s thì MẶC KỆ (đo thật: hiệu ứng + tiếng video phủ trễ ~85 ms suốt, nhạc lệch tới 240 ms sau mỗi chỗ nối),
 * lệch > 0,3 s thì tua cứng (nghe tách). Hàm thuần, có test.
 */
export const BAM = {
  /** Lệch quá mức này (giây) ⇒ tua thẳng. */
  tua: 0.3,
  /** Lệch quá mức này ⇒ bắt đầu chỉnh tốc độ… */
  batDau: 0.035,
  /** …và chỉnh cho tới khi lệch dưới mức này. */
  ketThuc: 0.01,
  /** Chỉnh tốc độ tối đa ±8 % (không nghe ra với preservesPitch). */
  toiDa: 0.08,
} as const;

/** Ngưỡng chặt hơn cho tiếng chính của clip khi nó phát ở thẻ riêng (xem `bamTheo › chat`). */
export const BAM_CHAT = { batDau: 0.018, ketThuc: 0.005 } as const;

/**
 * Từ lúc gọi play() tới lúc loa thật sự kêu mất ~60–90 ms (đo trên máy này: hiệu ứng 1 giây trễ ~90 ms dù đã đứng sẵn đúng chỗ).
 * ⇒ gọi play() SỚM chừng này trước mốc (hoặc, khi bấm phát giữa chừng, bắt đầu ở vị trí đi trước chừng này).
 */
export const DAN_PHAT = 0.06;

export interface KetQuaBam { tua: boolean; toc: number; dangChinh: boolean }

/**
 * `lech` = vị trí hiện tại − vị trí mong muốn (giây; dương = đang chạy trước). `tocNen` = tốc độ phát đúng ra của phần tử.
 * `dangChinh` = lượt trước có đang chỉnh không (để có vùng trễ, khỏi bật tắt liên tục quanh ngưỡng).
 */
export function bamTheo(lech: number, tocNen = 1, dangChinh = false, chat = false): KetQuaBam {
  const d = Math.abs(lech);
  if (!Number.isFinite(lech) || d > BAM.tua) return { tua: true, toc: tocNen, dangChinh: false };
  // `chat` = tiếng CHÍNH của clip đi qua đồ thị "nghe như bản xuất" (thẻ video câm, tiếng phát ở thẻ riêng): giữ khớp hình ≤ 20 ms.
  if (d > (chat ? BAM_CHAT.batDau : BAM.batDau) || (dangChinh && d > (chat ? BAM_CHAT.ketThuc : BAM.ketThuc))) {
    // Khớp lại trong khoảng 1–1,5 giây: lệch ≥ 53 ms ⇒ ±8 %; lệch nhỏ ⇒ tối thiểu ±3 %.
    const c = Math.min(BAM.toiDa, Math.max(0.03, d * 1.5));
    return { tua: false, toc: tocNen * (1 - Math.sign(lech) * c), dangChinh: true };
  }
  return { tua: false, toc: tocNen, dangChinh: false };
}

/** Lệch có tính vòng lặp: tệp dài `chuKy` giây đang lặp thì 0,01 và chuKy − 0,01 chỉ cách nhau 0,02 s. */
export function lechVong(hienTai: number, mong: number, chuKy = 0): number {
  const d = hienTai - mong;
  if (!(chuKy > 0.5)) return d;
  return ((((d + chuKy / 2) % chuKy) + chuKy) % chuKy) - chuKy / 2;
}

/**
 * Hệ số to/nhỏ dần của một âm thanh phụ tại giây dựng `t` — khớp bản xuất (`afade` vào `min(moVao, dài)` giây đầu, ra từ
 * `dài − moRa`). Trước đây khung xem bỏ qua to/nhỏ dần nên nghe khác bản xuất.
 */
export function heSoMo(t: number, batDau: number, ketThuc: number, moVao: number, moRa: number): number {
  const dai = ketThuc - batDau;
  const x = t - batDau;
  if (!(dai > 0) || x < 0 || x > dai) return 0;
  let k = 1;
  if (moVao > 0) k = Math.min(k, x / Math.min(moVao, dai));
  if (moRa > 0) { const d = Math.min(moRa, dai); const st = Math.max(0, dai - moRa); k = Math.min(k, Math.max(0, 1 - (x - st) / d)); }
  return Math.max(0, Math.min(1, k));
}
