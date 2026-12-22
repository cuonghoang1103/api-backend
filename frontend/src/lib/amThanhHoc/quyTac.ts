/** Quy tắc của tiếng động trong các khoá ngoại ngữ: hàm thuần, không đụng trình duyệt (quyTac.test.ts). */

export type Muc = 'tat' | 'nho' | 'vua';
export const CAC_MUC: readonly Muc[] = ['tat', 'nho', 'vua'];
export const KHOA_MUC = 'am-thanh-hoc:muc';
const TO: Record<Muc, number> = { tat: 0, nho: 0.45, vua: 1 };

type Kho = Pick<Storage, 'getItem' | 'key' | 'length'>;
/**
 * Mức nhớ trên máy. Chưa chọn lần nào ⇒ 'nho'. Trừ hai trường hợp là 'tat': đã tự tắt nút "Âm báo" cũ của khoá tiếng Nhật
 * (`<khoá>:am-bao` = '0'), hoặc đã tắt âm thanh giao diện của cả web.
 */
export function docMuc(kho: Kho, webTat = false): Muc {
  const v = kho.getItem(KHOA_MUC) as Muc | null;
  if (v && CAC_MUC.includes(v)) return v;
  if (webTat) return 'tat';
  for (let i = 0; i < kho.length; i++) { const k = kho.key(i); if (k?.endsWith(':am-bao') && kho.getItem(k) === '0') return 'tat'; }
  return 'nho';
}

export type TinhHuong = { muc: Muc; /** Tab đang ẩn. */ an?: boolean; /** Micro đang mở. */ ghiAm?: boolean; /** Giọng đọc, bài nghe hoặc video đang chạy. */ giong?: boolean; /** Bài có giờ, người học chưa tự bật. */ im?: boolean };
/** Hệ số to nhỏ lúc này: im hẳn khi ẩn tab, thu âm, làm bài có giờ; còn 1/5 khi có giọng. */
export const heSo = (t: TinhHuong) => (t.an || t.ghiAm || t.im ? 0 : TO[t.muc] * (t.giong ? 0.2 : 1));

/** Bấm liên tục: cùng một tiếng phải cách nhau `gian` giây. */
export const duocKeu = (bay: number, lanTruoc: number | undefined, gian: number) => lanTruoc === undefined || bay - lanTruoc >= gian;

/**
 * Phát đoạn nào của tiếng. `tre`: hoạt ảnh đã chạy được bao lâu khi tiếng sẵn sàng ⇒ bỏ đúng chừng ấy ở đầu tiếng cho khớp.
 * Hoạt ảnh bị bỏ (giảm chuyển động) ⇒ chỉ phát đoạn ngắn `gon`. null = đã trễ quá, thôi không phát.
 */
export function doanPhat(dai: number, o: { tre?: number; it?: boolean; gon?: readonly [number, number] }): { tu: number; dai: number } | null {
  if (o.it && o.gon) return { tu: o.gon[0], dai: o.gon[1] - o.gon[0] };
  const tu = Math.max(0, o.tre ?? 0);
  return dai - tu < 0.15 ? null : { tu, dai: dai - tu };
}

type Bezier = readonly [number, number, number, number];
const bz = (s: number, a: number, b: number) => 3 * s * (1 - s) * (1 - s) * a + 3 * s * s * (1 - s) * b + s * s * s;
/** Lúc bánh tàu qua từng khớp ray (giây): `n` khớp cách đều trên quãng đường của một hoạt ảnh cubic-bezier; bỏ những lần dày hơn `gian`. */
export function luocRay([x1, y1, x2, y2]: Bezier, dai: number, n: number, gian = 0.05): number[] {
  const ra: number[] = [];
  let k = 1;
  for (let i = 1; i <= 1000; i++) {
    const s = i / 1000;
    if (bz(s, y1, y2) < k / n - 1e-6) continue;
    while (bz(s, y1, y2) >= k / n - 1e-6) k++;
    const t = bz(s, x1, x2) * dai;
    if (!ra.length || t - ra[ra.length - 1] >= gian) ra.push(t);
  }
  return ra;
}
