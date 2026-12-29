/** Cầu nối nhẹ giữa robot và máy phát tiếng: robot chỉ cần tệp này. Máy phát (kéo theo kho nhạc, kho cài đặt) nạp riêng khi trang có robot biết chơi. */
import type { ViecRobot } from '../dang';
import type { CauNoi } from '../phanUng/bang';
import type { TenTieng } from './boTieng';

let may: typeof import('./phatTieng') | null = null;
export function ganTiengRobot(): void { if (may || typeof window === 'undefined') return; void import('./phatTieng').then((m) => { may = m; m.ganTieng(); }).catch(() => undefined); }
/** Chỗ học, sau cú chạm đầu: mở sẵn máy âm thanh lúc rảnh để lần kêu đầu không làm khựng. */
export const hamTiengRobot = (): void => { void import('./phatTieng').then((m) => m.hamTieng()).catch(() => undefined); };
/** Kêu ngay nếu máy phát đã sẵn; chưa sẵn thì thôi. */
export const keuTieng = (t: TenTieng): void => { may?.phatTieng(t); };
/** Bị bấm hoặc lúc rảnh: một tiếng, đôi khi thêm một câu. */
export const keuRieng = (t: TenTieng, chuyen: 'choc' | 'ranh', viec?: ViecRobot): boolean => may?.phatRieng(t, chuyen, viec) ?? false;
/** Tiếng cảm thán kèm một câu nói, cả hai cùng một giọng. */
export const keuKemCau = (t: TenTieng | null, cau: CauNoi | null, tre = 0): boolean => may?.phatPhanUng(t, cau, tre) ?? false;

/** Tiếng vừa ra loa: robot đang hiện thì nhép miệng theo. Mẫu âm chỉ đọc khi có con nào nghe. */
export interface TiengDangKeu { ten: TenTieng; /** đang nói câu nào; không có thì là tiếng cảm thán */ cau?: CauNoi; giong: string; cach: 1 | 2; mau: () => { data: Float32Array; nhip: number }; /** còn bao lâu nữa mới bật ra (giây) */ tre: number }
const tai = new Set<(t: TiengDangKeu) => void>(); export const ngheTieng = (f: (t: TiengDangKeu) => void) => { tai.add(f); return () => { tai.delete(f); }; }; export const baoTieng = (t: TiengDangKeu): void => tai.forEach((f) => f(t));
