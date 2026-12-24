/**
 * Nạp sẵn những thứ câu hỏi CuongMini ĐẦU TIÊN cần, ngay sau khi máy chủ khởi động (CHAMLANDAU2412, 24/12/2026).
 * Lần lượt từng thứ để không giữ máy chủ lúc đang nhận khách; thứ nào hỏng thì bỏ qua, câu hỏi thật sẽ tự nạp lại.
 */
import { logger } from '../../utils/logger.js';

export interface ViecNap { ten: string; chay: () => Promise<unknown> }

const VIEC: ViecNap[] = [
  { ten: 'kien-thuc', chay: async () => (await import('../kienThucCuongThai/index.js')).kienThucDayDu() },
  { ten: 'kho-chu-de', chay: async () => (await import('../search/khoaTheoChuDe.js')).layKhoChuDe({ choMs: 30_000 }) },
  { ten: 'ban-do', chay: async () => (await import('../kienThucCuongThai/banDo.js')).layBanDo() },
  { ten: 'embedding', chay: async () => (await import('../aiProviders.js')).computeEmbeddings(['khởi động']) },
];

export async function namSan(viec: readonly ViecNap[] = VIEC): Promise<string[]> {
  const xong: string[] = []; const t0 = Date.now();
  for (const v of viec) {
    try { await v.chay(); xong.push(v.ten); } catch (e) { logger.warn('[cuongmini] nạp sẵn hỏng', { viec: v.ten, error: e instanceof Error ? e.message : String(e) }); }
  }
  logger.info('[cuongmini] đã nạp sẵn', { xong, ms: Date.now() - t0 });
  return xong;
}
