/**
 * CHẤM NÓI TIẾNG NHẬT — khoá できる日本語 (07/12/2026). Route: `POST /api/v1/ielts/ai/cham-noi-nhat`.
 * ─────────────────────────────────────────────────────────────────────────
 * Cùng đường với máy chấm Speaking tiếng Anh (`chamNoi.service.ts`): Whisper (Groq, `language: 'ja'`) → MỘT lời
 * gọi model chữ (purpose `language_tutor`, `llmComplete` ⇒ ghi sổ + trần TIỀN/ngày của web trong `budget.ts`).
 * Khác tiếng Anh: trả cả JSON có cấu trúc (`cham`: điểm /10, lỗi, câu đúng, câu nâng cao) cho khối "Thi nói với AI",
 * và markdown `ketQua` cho khối 🎤 cũ. Người học có thể GÕ câu trả lời (`traLoi`) thay vì ghi âm ⇒ không gọi Whisper.
 *
 * Chốt chi phí (ngoài trần tiền/ngày chung): `checkTokenQuota` (token/người/ngày) + trần LƯỢT/người/ngày ở đây
 * (`CHAM_NOI_NHAT_TRAN_NGAY`, mặc định 200; 0 = tắt) + giới hạn tần suất ở route. Admin không bị trần lượt.
 *
 * ⚠️ AUDIO KHÔNG BAO GIỜ ĐƯỢC LƯU — đi thẳng từ RAM sang Whisper rồi bỏ (như chamNoi.service.ts).
 */
import { docGiaoDien, theoGiaoDien } from './giaoDienEn.js';
import { transcribeWithGroq } from '../interview/voice/stt.js';
import { checkTokenQuota, isAiAvailable, llmComplete } from '../interview/llm/index.js';
import { BadRequestError } from '../../middleware/errorHandler.js';
import { logger } from '../../utils/logger.js';
import { laAdmin } from '../pro.service.js';
import { deBaiChamNhat, docChamNhat, goiYWhisper, markdownChamNhat, type KetQuaChamNhat } from './chamNoiNhatThuan.js';

export type KetQuaApiNhat = {
  chu: string | null;
  tuGo?: boolean;
  cham: KetQuaChamNhat | null;
  ketQua: string | null;
  lyDo?: 'khong_nghe_thay' | 'stt_unavailable' | 'ai_unavailable' | 'het_han_muc' | 'het_luot_ngay' | 'loi_ai';
};

const demNgay = new Map<string, number>();
function tranNgay(): number {
  const n = Number(process.env.CHAM_NOI_NHAT_TRAN_NGAY ?? 200);
  return Number.isFinite(n) ? n : 200;
}
/** Đếm lượt chấm/người/ngày (giờ VN). Trả false khi vượt trần. Bộ nhớ trong tiến trình — khởi động lại là về 0 (chấp nhận được: còn trần token + trần tiền). */
async function demLuot(userId: number): Promise<boolean> {
  const tran = tranNgay();
  if (tran <= 0) return true;
  if (await laAdmin(userId).catch(() => false)) return true;
  const ngay = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
  const k = `${userId}:${ngay}`;
  const n = (demNgay.get(k) ?? 0) + 1;
  if (n > tran) return false;
  if (demNgay.size > 5000) demNgay.clear();
  demNgay.set(k, n);
  return true;
}

export async function chamNoiNhat(
  userId: number,
  input: {
    audio?: Buffer; filename?: string; mimetype?: string;
    traLoi?: string; cauHoi?: string; viHoi?: string; mau?: string[]; tranh?: string; bai?: number; giaoDien?: unknown;
  },
): Promise<KetQuaApiNhat> {
  const cauHoi = String(input.cauHoi ?? '').trim().slice(0, 400);
  if (!cauHoi) throw new BadRequestError('Thiếu câu hỏi');
  const go = String(input.traLoi ?? '').trim().slice(0, 600);
  if (!go && !input.audio?.length) throw new BadRequestError('Thiếu câu trả lời (ghi âm hoặc gõ chữ)');

  if (!(await demLuot(userId))) return { chu: go || null, cham: null, ketQua: null, lyDo: 'het_luot_ngay' };

  let chu = go;
  if (!chu) {
    try {
      const tr = await transcribeWithGroq(input.audio!, input.filename || 'noi.webm', input.mimetype || 'audio/webm', {
        language: 'ja', hints: goiYWhisper(cauHoi), detail: true,
      });
      chu = (tr.text ?? '').trim();
      // Whisper nghe phòng im lặng hay bịa ra một câu thông dụng ("ご視聴ありがとうございました") ⇒ tự nhận ra clip rỗng.
      const im = (tr as { noSpeechProb?: number }).noSpeechProb;
      const bia = /ご視聴ありがとうございました|チャンネル登録/.test(chu);
      if (chu.replace(/[\s。、！？!?.,]/g, '').length < 2 || bia || (typeof im === 'number' && im > 0.6)) {
        return { chu, cham: null, ketQua: null, lyDo: 'khong_nghe_thay' };
      }
    } catch (e) {
      logger.error('[dekiru] phiên âm tiếng Nhật hỏng', { error: (e as Error).message });
      return { chu: null, cham: null, ketQua: null, lyDo: 'stt_unavailable' };
    }
  }

  if (!isAiAvailable()) return { chu, tuGo: !!go, cham: null, ketQua: null, lyDo: 'ai_unavailable' };
  if (!(await checkTokenQuota(userId))) return { chu, tuGo: !!go, cham: null, ketQua: null, lyDo: 'het_han_muc' };

  const giaoDien = docGiaoDien(input.giaoDien);
  const { system, user } = deBaiChamNhat({
    cauHoi, viHoi: input.viHoi, mau: input.mau, tranh: input.tranh, bai: input.bai, traLoi: chu, tuGo: !!go,
  });
  let raw = '';
  try {
    raw = (await llmComplete({
      step: 'generation', purpose: 'language_tutor', feature: 'language', userId,
      maxTokens: 900, maxRetries: 1, timeoutMs: 45_000,
      system: theoGiaoDien(system, giaoDien), messages: [{ role: 'user', content: user }],
    })).text ?? '';
  } catch (e) {
    const code = (e as { code?: string }).code;
    logger.warn('[dekiru] chấm nói tiếng Nhật: model lỗi', { error: (e as Error).message, code });
    return { chu, tuGo: !!go, cham: null, ketQua: null, lyDo: code === 'BUDGET_EXCEEDED' ? 'het_han_muc' : 'loi_ai' };
  }
  const cham = docChamNhat(raw);
  if (!cham) return { chu, tuGo: !!go, cham: null, ketQua: null, lyDo: 'loi_ai' };
  return { chu, tuGo: !!go, cham, ketQua: markdownChamNhat(cham, giaoDien) };
}
