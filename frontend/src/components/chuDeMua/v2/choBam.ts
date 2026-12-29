/** Luật chọn chỗ cho tuyết đọng, phần thuần (30/12/2026, TUYETCUON3012). Nơi dùng: dieuKhien.ts. */

/** Màu có thấy được không. Trình duyệt viết màu trong suốt theo nhiều lối: `transparent`, `rgba(0, 0, 0, 0)`, `color(srgb 0 0 0 / 0)`. */
export const mauRo = (m: string) => m !== '' && m !== 'transparent' && !/^rgba\(.*,\s*0(\.0+)?\)$|\/\s*0(\.0+)?%?\)$/.test(m);

/** Có dòng chữ nào vắt ngang hoặc sát ngay dưới mép `y` không: tuyết phủ từ trên mép xuống dưới mép chừng 4 px. */
export const vuongChu = (chu: ReadonlyArray<{ top: number; bottom: number; width: number }>, y: number) => chu.some((c) => c.width > 2 && c.top < y + 4 && c.bottom > y - 14);

export type ChoBam = { kieu: 'trang' | 'man' | 'hop'; /** chỉ số khung để gắn canvas vào */ vao: number; /** chỉ số khung cuộn gần nhất, -1 = không có */ cuon: number };
/**
 * Đống tuyết của một phần tử thuộc về đâu. `cha[0]` là chính phần tử, rồi tới cha, ông…
 * 'hop': gắn hẳn vào khung cuộn hay khung ghim gần nhất, cuộn kiểu gì cũng đi cùng. 'man': khung ấy không nhận con đặt tuyệt đối, hoặc
 * chính phần tử đang ghim, nên phải tự theo. 'trang': trôi cùng trang.
 */
export function hopChua(cha: ReadonlyArray<{ viTri: string; cuon: boolean }>): ChoBam {
  for (let i = 0; i < cha.length; i++) {
    const { viTri, cuon } = cha[i], ghim = viTri === 'fixed' || viTri === 'sticky';
    if (i === 0) { if (ghim) return { kieu: 'man', vao: -1, cuon: -1 }; continue; }
    if (cuon) return viTri === 'static' ? { kieu: 'man', vao: -1, cuon: i } : { kieu: 'hop', vao: i, cuon: i };
    if (ghim) return { kieu: 'hop', vao: i, cuon: -1 };
  }
  return { kieu: 'trang', vao: -1, cuon: -1 };
}
