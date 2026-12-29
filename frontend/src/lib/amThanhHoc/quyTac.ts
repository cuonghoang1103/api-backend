/** Quy tắc của tiếng động trong các khoá ngoại ngữ: hàm thuần, không đụng trình duyệt (quyTac.test.ts). */

/** Cài đặt nhớ trên máy, chung cho nút loa và mục Âm thanh trong ngăn Công cụ. */
export type CaiDat = { bat: boolean; /** Độ to 0–100. */ to: number; /** Độ to từng tiếng nền 0–100; 0 hoặc thiếu = không chạy. */ nen: Readonly<Record<string, number>> };
export const KHOA = 'am-thanh-hoc';
/** Mức "Vừa": tiếng phát đúng độ to đã cân ở tieng.ts. */
export const VUA = 60;
const so = (v: unknown, lui: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(Math.max(0, Math.min(100, v))) : lui);

type Kho = Pick<Storage, 'getItem' | 'key' | 'length'>;
/**
 * Chưa chỉnh lần nào ⇒ bật, mức Vừa. Trừ hai trường hợp là tắt: đã tự tắt nút "Âm báo" cũ của khoá tiếng Nhật
 * (`<khoá>:am-bao` = '0'), hoặc đã tắt âm thanh giao diện của cả web.
 */
export function docCaiDat(kho: Kho, webTat = false): CaiDat {
  try {
    const v = JSON.parse(kho.getItem(KHOA) ?? 'null') as Partial<CaiDat> | null;
    if (v && typeof v.bat === 'boolean') return { bat: v.bat, to: so(v.to, VUA), nen: Object.fromEntries(Object.entries(v.nen ?? {}).map(([k, x]) => [k, so(x, 0)])) };
  } catch { /* hỏng thì coi như chưa chỉnh */ }
  let tat = webTat;
  for (let i = 0; i < kho.length; i++) { const k = kho.key(i); if (k?.endsWith(':am-bao') && kho.getItem(k) === '0') tat = true; }
  return { bat: !tat, to: VUA, nen: {} };
}
/** Đọc mức cho người nghe trình đọc màn hình: "60 phần trăm, vừa". */
export const tenMuc = (v: number) => (v === 0 ? 'im' : v < 40 ? 'nho' : v <= 75 ? 'vua' : 'to');

export type TinhHuong = { bat: boolean; to: number; /** Tab đang ẩn. */ an?: boolean; /** Micro đang mở. */ ghiAm?: boolean; /** Giọng đọc, bài nghe, video hoặc lời CuongMini đang chạy. */ giong?: boolean; /** Bài có giờ, người học chưa tự bật. */ im?: boolean };
/** Hệ số to nhỏ lúc này: im hẳn khi tắt, ẩn tab, thu âm, làm bài có giờ; còn 1/5 khi có giọng. */
export const heSo = (t: TinhHuong) => (!t.bat || t.an || t.ghiAm || t.im ? 0 : (t.to / VUA) * (t.giong ? 0.2 : 1));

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
