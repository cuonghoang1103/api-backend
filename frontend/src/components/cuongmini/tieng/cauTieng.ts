/** Cầu nối nhẹ giữa robot và máy phát tiếng: robot chỉ cần tệp này. Máy phát (kéo theo kho nhạc, kho cài đặt) nạp riêng khi trang có robot biết chơi. */
import type { TenTieng } from './boTieng';

let may: typeof import('./phatTieng') | null = null;
export function ganTiengRobot(): void { if (may || typeof window === 'undefined') return; void import('./phatTieng').then((m) => { may = m; m.ganTieng(); }).catch(() => undefined); }
/** Kêu ngay nếu máy phát đã sẵn; chưa sẵn thì thôi. */
export const keuTieng = (t: TenTieng): void => { may?.phatTieng(t); };
