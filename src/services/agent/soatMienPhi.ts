/**
 * AI CODE MIỄN PHÍ: TIỀN VIẾT LẠI LỜI KỂ LỆCH TÊN (24/12/2026). Tài khoản miễn phí không được chạy model tốn tiền; ngoại lệ duy nhất là phần lời kể bị đổi tên họ OpenAI
 * (`soatLoiKet.ts`), vì bỏ phần đó thì có câu mất gần hết. Dùng model GPT rẻ nhất cổng đang bán, trần riêng theo ngày (giờ VN): mỗi người và cả web. Hết trần, không đọc
 * được sổ, hay model không trả lời ⇒ giữ nguyên chữ gốc kèm một dòng ghi chú (`CAU_GHI_CHU_TEN`), không xoá câu trả lời.
 */
import { prisma } from '../../config/database.js';
import { logger } from '../../utils/logger.js';
import { tienCuaLuot } from '../cuongMini/giaCong.js';
import { dauNgayVn } from './anthropicChinhHang/hanMuc.js';
import { vietLaiPhanLech, type ChungCu } from './soatLoiKet.js';

/** Dấu riêng trong sổ `interview_llm_call_logs` ⇒ không lẫn vào số câu hỏi CuongMini Default của người đó. */
export const STEP_SOAT = 'soat-ten';
/** Để trống ⇒ mặc định; 0 ⇒ tắt hẳn phần viết lại. */
const so = (ten: string, mac: number): number => { const v = process.env[ten]?.trim(); const n = Number(v); return v && Number.isFinite(n) && n >= 0 ? n : mac; };
export const tranSoat = (): { nguoi: number; web: number } => ({ nguoi: so('AGENT_SOAT_TEN_USD_NGUOI_NGAY', 0.03), web: so('AGENT_SOAT_TEN_USD_NGAY', 1) });
/** `gpt-5.6-luna`: 0,18 / 1,08 $ một triệu token, rẻ nhất trong các model GPT modelapi bán ngày 24/12/2026 (`gpt-6-luna` 4,5 / 9; `gpt-5.4-mini` không còn bán). */
export const modelSoat = (): string => { const m = process.env.AGENT_SOAT_TEN_MODEL?.trim(); return m?.startsWith('gpt-') ? m : 'gpt-5.6-luna'; };

const giuCho = new Map<number, { userId: number; usd: number }>(); let maGiu = 0;
const dangGiu = (userId?: number): number => [...giuCho.values()].reduce((t, g) => t + (userId === undefined || g.userId === userId ? g.usd : 0), 0);
/** Giữ trước số tiền tối đa của lượt; `null` ⇒ hết trần. Nhiều lượt cùng lúc cũng không vượt: phần đang giữ được đọc TRƯỚC khi đọc sổ, và giữ chỗ trước khi chờ. */
async function xinTien(userId: number, usd: number): Promise<(() => void) | null> {
  const t = tranSoat(); if (!(t.nguoi > 0) || !(t.web > 0)) return null;
  const nguoiKhac = { nguoi: dangGiu(userId), web: dangGiu() }; const ma = ++maGiu; giuCho.set(ma, { userId, usd }); const tra = () => { giuCho.delete(ma); };
  try {
    const where = { feature: 'agent', step: STEP_SOAT, createdAt: { gte: dauNgayVn() } }; const tong = async (w: object) => Number((await prisma.interviewLLMCallLog.aggregate({ where: { ...where, ...w }, _sum: { costUsd: true } }))._sum.costUsd ?? 0);
    const [nguoi, web] = await Promise.all([tong({ userId }), tong({})]);
    if (nguoi + nguoiKhac.nguoi + usd <= t.nguoi && web + nguoiKhac.web + usd <= t.web) return tra;
  } catch (e) { logger.warn('agent: không đọc được sổ tiền soát tên, giữ chữ gốc', { error: (e as Error).message }); }
  tra(); return null;
}

/** Bản viết lại, hoặc `null` ⇒ nơi gọi giữ chữ gốc kèm ghi chú. Không bao giờ ném. */
export async function vietLaiMienPhi(o: { userId: number; daNha: string; giu: string; cc: ChungCu; signal?: AbortSignal }): Promise<string | null> {
  const model = modelSoat(); let vaoUoc = 0; let tra: (() => void) | null = null;
  try {
    const ban = await vietLaiPhanLech({ ...o, models: [model], truocKhiGoi: async (vao, raToiDa) => { tra = await xinTien(o.userId, tienCuaLuot('modelapi', model, vao, raToiDa)); if (tra) vaoUoc = vao; return !!tra; } });
    if (!tra) return null;
    // Lượt hỏng có thể vẫn bị cổng trừ phần đọc vào ⇒ ghi theo ước lượng, để gọi hỏng liên tục cũng chạm trần.
    const vao = ban?.vao || vaoUoc; const ra = ban?.ra ?? 0;
    await prisma.interviewLLMCallLog.create({ data: { userId: o.userId, feature: 'agent', step: STEP_SOAT, provider: 'gateway', model, inputTokens: vao, outputTokens: ra, costUsd: tienCuaLuot('modelapi', model, vao, ra), success: !!ban } });
    return ban?.chu ?? null;
  } catch (e) { logger.warn('agent: soát tên cho tài khoản miễn phí hỏng, giữ chữ gốc', { error: (e as Error).message }); return null; } finally { (tra as (() => void) | null)?.(); }
}
