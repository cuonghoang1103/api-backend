/**
 * Công tắc + trần tiền của Trợ lý CT Studio chạy bằng CuongMini (`POST /long-tieng/tro-ly/turn`) — 15/12/2026.
 *
 * MẶC ĐỊNH BẬT (user chốt 15/12: "nếu cần cứ dùng vì nó rẻ") — admin tắt được khi cần. Thứ tự quyết định:
 *   • env `CTLT_TRO_LY_BAT=1|true` ⇒ bật cứng · `=0|false` ⇒ tắt cứng (công tắc admin vô hiệu);
 *   • env trống ⇒ công tắc admin (`app_settings.ctlt_tro_ly_bat`, trang /admin/commerce?tab=anthropic), chưa đặt = BẬT.
 * Trần TIỀN an toàn riêng: env `CTLT_TRO_LY_USD_NGAY` thắng, không có thì số admin đặt (`app_settings.ctlt_tro_ly_usd_ngay`),
 * không có nữa thì 5 $/ngày cả web (giờ VN); 0 = chặn mọi lượt tốn tiền. Sổ = `interview_llm_call_logs`
 * (`feature='agent'`, `step` bắt đầu bằng `ctlt` — `turn.ts` ghi nhờ `cheDoRieng.dauSo`), cùng sổ với AI Code.
 * Trần kiểm TRƯỚC mỗi câu hỏi ⇒ một lượt đang chạy có thể vượt trần một chút (rambo/gwai gói trọn ghi 0 $).
 */
import { prisma } from '../config/database.js';
import { logger } from '../utils/logger.js';
import { dauNgayVn } from './agent/anthropicChinhHang/hanMuc.js';

const KHOA = 'ctlt_tro_ly_bat';
/** Dấu sổ chi phí của trợ lý CT Studio (`step` trong `interview_llm_call_logs`). */
export const DAU_SO_TRO_LY = 'ctlt';
export const MA_TRO_LY_TAT = 'TRO_LY_TAT';
export const MA_TRO_LY_HET_TRAN = 'TRO_LY_HET_TRAN_NGAY';
export const CAU_TRO_LY_TAT = 'Trợ lý CuongMini đang tắt — chọn bộ não Claude Code (hoặc Cài đặt › Kết nối Claude Code).';

/** env → true/false; trống hoặc lạ ⇒ null (theo công tắc admin). */
export function batTheoEnv(v: string | undefined): boolean | null {
  const s = v?.trim().toLowerCase();
  if (s === '1' || s === 'true') return true;
  if (s === '0' || s === 'false') return false;
  return null;
}

export const TRAN_MAC_DINH_USD = 5;
const KHOA_TRAN = 'ctlt_tro_ly_usd_ngay';

/** Số USD hợp lệ (≥ 0) từ chuỗi; trống/lạ ⇒ null. */
export function soUsd(v: string | null | undefined): number | null {
  if (v === undefined || v === null || v.trim() === '') return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

async function docSetting(khoa: string): Promise<string | null> {
  try {
    return (await prisma.appSetting.findUnique({ where: { key: khoa } }))?.value ?? null;
  } catch (err) {
    logger.warn('[ctlt-tro-ly] không đọc được cài đặt — dùng mặc định', { khoa, error: (err as Error).message });
    return null;
  }
}

/** Trần $/ngày đang hiệu lực + nguồn. */
export async function tranUsdNgay(): Promise<{ usd: number; nguon: 'env' | 'admin' | 'mac-dinh' }> {
  const env = soUsd(process.env.CTLT_TRO_LY_USD_NGAY);
  if (env !== null) return { usd: env, nguon: 'env' };
  const ad = soUsd(await docSetting(KHOA_TRAN));
  return ad !== null ? { usd: ad, nguon: 'admin' } : { usd: TRAN_MAC_DINH_USD, nguon: 'mac-dinh' };
}

export async function datTranUsdNgay(usd: number): Promise<void> {
  if (!Number.isFinite(usd) || usd < 0 || usd > 1000) throw new Error('Trần phải từ 0 tới 1000 $/ngày.');
  const value = String(Math.round(usd * 100) / 100);
  await prisma.appSetting.upsert({ where: { key: KHOA_TRAN }, update: { value }, create: { key: KHOA_TRAN, value } });
  logger.info(`[ctlt-tro-ly] admin đặt trần ${value} $/ngày`);
}

/** Chưa đặt = BẬT (chỉ '0' mới tắt). */
async function docCongTacAdmin(): Promise<boolean> {
  return (await docSetting(KHOA)) !== '0';
}

export async function troLyCtltBat(): Promise<{ bat: boolean; nguon: 'env' | 'admin' }> {
  const env = batTheoEnv(process.env.CTLT_TRO_LY_BAT);
  if (env !== null) return { bat: env, nguon: 'env' };
  return { bat: await docCongTacAdmin(), nguon: 'admin' };
}

export async function datCongTacTroLyCtlt(bat: boolean): Promise<void> {
  const value = bat ? '1' : '0';
  await prisma.appSetting.upsert({ where: { key: KHOA }, update: { value }, create: { key: KHOA, value } });
  logger.info(`[ctlt-tro-ly] admin ${bat ? 'BẬT' : 'TẮT'} Trợ lý CuongMini của CT Studio`);
}

/** USD đã dùng hôm nay (giờ VN) của trợ lý CT Studio, cả web. */
export async function daDungUsdHomNay(luc = new Date()): Promise<number> {
  const r = await prisma.interviewLLMCallLog.aggregate({
    where: { feature: 'agent', step: { startsWith: DAU_SO_TRO_LY }, createdAt: { gte: dauNgayVn(luc) } },
    _sum: { costUsd: true },
  });
  return Number(r._sum.costUsd ?? 0);
}

export interface TrangThaiTroLyCtlt {
  bat: boolean; nguon: 'env' | 'admin'; tranUsdNgay: number; nguonTran: 'env' | 'admin' | 'mac-dinh'; daDungUsdHomNay: number;
}

export async function trangThaiTroLyCtlt(): Promise<TrangThaiTroLyCtlt> {
  const [b, t, dung] = await Promise.all([troLyCtltBat(), tranUsdNgay(), daDungUsdHomNay().catch(() => 0)]);
  return { ...b, tranUsdNgay: t.usd, nguonTran: t.nguon, daDungUsdHomNay: Math.round(dung * 10000) / 10000 };
}
