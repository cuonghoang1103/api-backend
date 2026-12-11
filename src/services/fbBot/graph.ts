/**
 * Gửi tin qua Graph API (Send API). Token đi ở header `Authorization`, KHÔNG ở URL ⇒ không lọt vào log nào.
 * Lỗi chỉ log mã HTTP + mã lỗi Graph + câu ngắn, không log token, không log nội dung tin.
 */
import { logger } from '../../utils/logger.js';

/** Gắn vào mọi tin bot gửi — echo mang lại đúng chuỗi này ⇒ nhận ra tin của chính bot (không tính là admin). */
export const METADATA_BOT = 'cuongthai_fb_bot';

export const GRAPH_URL = 'https://graph.facebook.com/v21.0/me/messages';

export interface GuiTin {
  /** `sender_action: typing_on` — lỗi bị nuốt (chỉ là trang trí). */
  dangGo(psid: string): Promise<void>;
  /** Gửi một tin chữ (≤ 2000 ký tự). Trả `message_id` hoặc null nếu hỏng. */
  guiChu(psid: string, text: string): Promise<string | null>;
}

type Fetch = typeof fetch;

export function taoGuiTinGraph(o: { token: string; fetchImpl?: Fetch; timeoutMs?: number }): GuiTin {
  const f = o.fetchImpl ?? fetch;
  const timeoutMs = o.timeoutMs ?? 10_000;

  async function goi(body: Record<string, unknown>, viec: string): Promise<Record<string, unknown> | null> {
    try {
      const r = await f(GRAPH_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${o.token}` },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
      const j = (await r.json().catch(() => ({}))) as Record<string, any>;
      if (!r.ok) {
        const e = j?.error ?? {};
        logger.warn('fb-bot: Graph API lỗi', {
          viec, status: r.status, code: e.code ?? null, subcode: e.error_subcode ?? null,
          msg: typeof e.message === 'string' ? e.message.slice(0, 160) : null,
        });
        return null;
      }
      return j;
    } catch (err) {
      logger.warn('fb-bot: gọi Graph API hỏng', { viec, err: (err as Error)?.name === 'TimeoutError' ? 'timeout' : (err as Error)?.message?.slice(0, 160) });
      return null;
    }
  }

  return {
    async dangGo(psid) {
      await goi({ recipient: { id: psid }, sender_action: 'typing_on' }, 'typing_on');
    },
    async guiChu(psid, text) {
      const j = await goi({ recipient: { id: psid }, messaging_type: 'RESPONSE', message: { text, metadata: METADATA_BOT } }, 'send');
      return j && typeof j.message_id === 'string' ? j.message_id : null;
    },
  };
}
