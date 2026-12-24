/**
 * Gia sư bài học chạy trên các bậc CuongMini (23/12/2026): cùng chuỗi cổng và cùng sổ lượt với khung chat. Bậc trả phí hỏng hết đường ⇒ 3.11
 * trả lời câu đó và lượt không bị trừ. Chuỗi cũ của gia sư (`llmComplete`, purpose `course_tutor`) còn dùng cho app cũ của người Pro.
 */
import { prisma } from '../config/database.js';
import { BadRequestError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';
import { chayChatFree } from './chatFree.js';
import type { TutorMessage } from './courseTutor.service.js';
import { chayChuoi, type DungThat } from './cuongMini/chayCong.js';
import { diemCuaBac } from './cuongMini/chuoiBac.js';
import type { ChoLuot, MaBac, MaModel } from './cuongMini/luotModel.js';
import { batDauLuot, DaHuyLuot, laAdminMien, QuaNhieuLuot, TOKEN_TAM } from './llm/giuCho.js';

export type MaBacGiaSu = MaModel | 'cu';
const TRAN_RA = 4000;

export interface YeuCauBac {
  system: string; messages: TutorMessage[]; userId: number; cauHoi: string; cho?: ChoLuot;
  onToken?: (d: string) => void; signal?: AbortSignal; onCho?: (dangCho: boolean) => void;
}

export async function chayTheoBac(bac: MaModel, o: YeuCauBac): Promise<{ text: string; biCat: boolean; thieuKet: boolean; bac: MaModel }> {
  // Vài lượt cùng lúc mỗi người, thêm nữa thì xếp hàng. Dùng chung làn với khung chat.
  const nha = await batDauLuot(o.userId, TOKEN_TAM, { nhom: 'chat', signal: o.signal, mien: laAdminMien(o.userId), khiCho: o.onCho }).catch((e: unknown) => {
    throw e instanceof DaHuyLuot ? new BadRequestError('Đã huỷ lượt hỏi') : e instanceof QuaNhieuLuot ? new BadRequestError(e.message) : e;
  });
  try {
    let text = ''; let dung: DungThat | undefined; const khiXong = (d: DungThat) => { dung = d; };
    const gom = async (g: AsyncGenerator<string, boolean, unknown>) => { for await (const t of g) { text += t; o.onToken?.(t); } };
    const ket = (b: MaModel) => {
      const usd = dung?.usd ?? 0; if (b !== 'cuongmini-3.11') o.cho?.chot(usd);
      ghiSo(o.userId, o.cauHoi, text, dung);
      return { text, bac: b, biCat: !!dung?.biCat, thieuKet: !!dung?.thieuKet };
    };
    if (bac !== 'cuongmini-3.11') {
      await gom(chayChuoi(diemCuaBac(bac as MaBac), { system: o.system, messages: o.messages, maxTokens: bac === 'cuongmini-max' ? 8000 : TRAN_RA * 1.5, choChuDauMs: 60_000, signal: o.signal, khiXong, cauHoi: o.cauHoi, duong: `gia-su:${bac}` },
        (d, e, n) => logger.warn('[gia-su] cổng lỗi, lùi lớp kế', { bac, cong: d.cong, model: d.model, daChay: n, error: e instanceof Error ? e.message : String(e) })));
      if (text) return ket(bac);
      if (o.signal?.aborted) throw new BadRequestError('Đã huỷ lượt hỏi');
      logger.warn('[gia-su] bậc đã chọn hỏng hết đường — 3.11 trả lời', { bac });
    }
    await gom(chayChatFree(o.system, o.messages, { signal: o.signal, maxTokens: TRAN_RA, khiXong, cauHoi: o.cauHoi, duong: 'gia-su:cuongmini-3.11' }));
    if (o.signal?.aborted && !text) throw new BadRequestError('Đã huỷ lượt hỏi');
    if (!text) throw new BadRequestError('CuongMini chưa trả lời được lúc này. Thử lại sau ít giây nhé.');
    return ket('cuongmini-3.11');
  } finally { nha(); }
}

/** Tiền ghi theo giá thật của cổng. Token ghi ước lượng phần câu hỏi, như khung chat: bậc này không giới hạn theo token, không được ăn hạn mức của tính năng khác. */
function ghiSo(userId: number, cauHoi: string, traLoi: string, d: DungThat | undefined): void {
  if (!d) return;
  void prisma.interviewLLMCallLog.create({ data: {
    userId, feature: 'chat', step: 'gia_su', provider: d.cong, model: d.model, inputTokens: Math.round(cauHoi.length / 4), outputTokens: Math.round(traLoi.length / 4), costUsd: d.usd, success: true,
  } }).catch((e: unknown) => logger.warn('gia sư: không ghi được sổ', { error: e instanceof Error ? e.message : String(e) }));
}
