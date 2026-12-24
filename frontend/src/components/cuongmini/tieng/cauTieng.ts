/** Cầu nối nhẹ giữa robot và máy phát tiếng: robot chỉ cần tệp này. Máy phát (kéo theo kho nhạc, kho cài đặt) nạp riêng khi trang có robot biết chơi. */
import type { TenTieng } from './boTieng';

let may: typeof import('./phatTieng') | null = null;
export function ganTiengRobot(): void { if (may || typeof window === 'undefined') return; void import('./phatTieng').then((m) => { may = m; m.ganTieng(); }).catch(() => undefined); }
/** Kêu ngay nếu máy phát đã sẵn; chưa sẵn thì thôi. */
export const keuTieng = (t: TenTieng): void => { may?.phatTieng(t); };

/** Tiếng vừa ra loa: robot đang hiện thì nhép miệng theo. Mẫu âm chỉ đọc khi có con nào nghe. */
export interface TiengDangKeu { ten: TenTieng; giong: string; cach: 1 | 2; mau: () => { data: Float32Array; nhip: number }; /** còn bao lâu nữa mới bật ra (giây) */ tre: number }
const tai = new Set<(t: TiengDangKeu) => void>(); export const ngheTieng = (f: (t: TiengDangKeu) => void) => { tai.add(f); return () => { tai.delete(f); }; }; export const baoTieng = (t: TiengDangKeu): void => tai.forEach((f) => f(t));
