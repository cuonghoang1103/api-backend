/**
 * CHUỖI MODEL CỦA "CuongMini 3.11" — bậc chat miễn phí, khách chưa đăng nhập cũng dùng (23/12/2026, sổ lỗi CCU2312).
 *
 * Đổi model không cần deploy: `LLM_MODEL_CHAT_FREE` (chính), `LLM_MODEL_CHAT_FREE_LUI` (lùi), `LLM_EFFORT_CHAT_FREE(_LUI)`,
 * `CHAT_FREE_CHO_CHU_MS` (hạn chờ chữ đầu). Số đo chọn model: `docs/eval-chat-3-11-2026-12-23.md`.
 *
 * Trước đây hạn im lặng là 8 giây cho CẢ lúc chờ chữ đầu, mà đo cùng câu hỏi thì chữ đầu tới sau 3–10 giây ⇒ một phần lượt bị cắt ngang rồi
 * rơi xuống model yếu, không ai thấy vì log chỉ ghi khi có lỗi.
 */
import { prisma } from '../config/database.js';
import { config } from '../config/env.js';
import { modelTuGoi, suyLuanCho } from './llm/gateway.js';
import { logger } from '../utils/logger.js';
import { chayChuoi, type Diem, type DungThat, type TinChat } from './cuongMini/chayCong.js';

/** Cổng chính im quá chừng này thì hỏi thêm cổng kế, ai ra chữ trước thì dùng. MẶC ĐỊNH TẮT: đo 32 lượt chỉ thắng 2 mà tốn thêm một lần gọi. Bật: `CHAT_FREE_DUA_MS=4500`. */
export const duaSauMs = (): number => { const n = Number(process.env.CHAT_FREE_DUA_MS || 0); return Number.isFinite(n) && n > 0 ? n : 0; };
export const choChuDauMs = (): number => Number(process.env.CHAT_FREE_CHO_CHU_MS) || 15_000;

/** Haiku có ở cả hai cổng: modelapi hay báo quá nhanh (429) cho cả nhóm Claude khi dồn câu, lúc đó gwai trả lời bằng đúng model ấy. Rồi mới tới GPT. */
export function diemChatFree(): Diem[] {
  const ds: Diem[] = [{ cong: 'modelapi', model: modelTuGoi('chat_free') }, { cong: 'gwai', model: 'claude-haiku-5-5' }, { cong: 'modelapi', model: modelTuGoi('chat_free_lui') }];
  return ds.filter((d, i) => ds.findIndex((x) => x.cong === d.cong && x.model === d.model) === i);
}

/** Trả `true` khi đã có câu trả lời; `false` ⇒ nơi gọi đi tiếp lớp cuối (Groq). */
export function chayChatFree(system: string, messages: TinChat[], o: { signal?: AbortSignal; maxTokens?: number; khiXong?: (d: DungThat) => void; duong?: string; cauHoi?: string } = {}): AsyncGenerator<string, boolean, unknown> {
  const muc = suyLuanCho('chat_free', diemChatFree()[0]!.model) ?? suyLuanCho('chat_free_lui', modelTuGoi('chat_free_lui'));
  return chayChuoi(diemChatFree(), {
    // Model GPT tính token suy luận vào trần ra ⇒ chừa chỗ.
    system, messages, maxTokens: o.maxTokens ?? Math.max(config.aiMaxTokens, 3000), muc, nhietDo: config.aiTemperature, signal: o.signal, choChuDauMs: choChuDauMs(), duaSauMs: duaSauMs(), khiXong: o.khiXong, cauHoi: o.cauHoi, duong: o.duong ?? 'chat:cuongmini-3.11',
  }, (d, e, n) => logger.warn('[web-chat] CuongMini 3.11: model lỗi', { cong: d.cong, model: d.model, daChay: n, error: e instanceof Error ? e.message : String(e) }));
}

/** Lượt của khách không có ví nào để trừ, nhưng phải vào sổ chung để cầu chì tiền ngày của web (`llm/budget.ts`) nhìn thấy. Không chờ, nuốt lỗi. */
export function ghiSoKhach(d: DungThat): void {
  void prisma.interviewLLMCallLog.create({ data: { userId: null, feature: 'chat', step: 'chat_khach', provider: d.cong, model: d.model, inputTokens: d.vao, outputTokens: d.ra, costUsd: d.usd, success: true } })
    .catch((e: unknown) => logger.warn('chat khách: không ghi được sổ', { error: e instanceof Error ? e.message : String(e) }));
}
