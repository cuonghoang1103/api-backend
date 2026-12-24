/**
 * Provider-agnostic LLM layer for the Interview Simulator (Phase 4).
 *
 * HARD CONSTRAINTS honoured here:
 * - The Anthropic API key lives ONLY on the backend (read from runtime env,
 *   never shipped to the client).
 * - Provider-agnostic: `LLMProvider` is an interface; `anthropicProvider` is
 *   one implementation. Adding OpenAI later = one more adapter, nothing else.
 * - Cost control: every call logs input/output tokens, model, cost_usd,
 *   user_id, session_id to InterviewLLMCallLog. Quota is checked before calls;
 *   FAILED calls are never charged (decrement only on real token counts).
 * - Resilience: retry w/ exponential backoff, 429/529/5xx retried, 4xx not;
 *   per-call timeout; in-memory circuit breaker.
 * - Kill switch: FORCE_STATIC_MODE=true disables all LLM calls platform-wide.
 *
 * The whole module DEGRADES to STATIC when no key / forced / circuit open — so
 * the product works with the AI turned off (see isAiAvailable()).
 */
import { danhDauLoiCongAi } from '../../llm/loiCongAi.js';
import { batDauLuot, DaHuyLuot, datCho, laAdminMien, QuaNhieuLuot, uocToken } from '../../llm/giuCho.js';
import { prisma } from '../../../config/database.js';
import { logger } from '../../../utils/logger.js';
import { budgetMessage, checkBudget } from '../../llm/budget.js';
import {
  chatCompletionsUrl,
  chatUrlOf,
  costUsd as gatewayCostUsd,
  baoRamboHong,
  congAgent,
  ramboDangNghi,
  ramboSonic,
  laLoiKhoaRambo,
  laLoiKhongBanModel,
  baoRamboOk,
  fallbackEndpoint,
  gatewayConfigured,
  gatewayKey,
  messagesUrl,
  modelFor,
  suyLuanCho,
  tranRaCho,
  uuTienCua,
  xinDiemCuoi,
  type LlmEndpoint,
  type LlmPurpose,
} from '../../llm/gateway.js';
import { CAU_BAO_TRI, MA_LOI_BAO_TRI, chanBoiBaoTri } from '../../agent/cuongMiniBaoTri.js';
import { toOpenAiContent, type ClaudeContentBlock } from '../../claudeChat.js';
import { GiuDauCau, laCauLoiTraLoiTuDo } from '../../llm/cauLoiCong.js';
import { ghiGwaiHong, ghiPhucVu } from '../../llm/soPhucVu.js';
import { canCuTen, CAU_DUNG_GIUA, GiuTen, LOI_VIET_TIEP, modelChoOpenAi, modelHoOpenAi, noiMau, tenLa, tinNhacOpenAi } from '../../cuongMini/hangKhac.js';

export interface LLMMessage {
  role: 'user' | 'assistant';
  /** Plain text, OR Claude-style content blocks (text + images) for a vision
   *  turn — see `purpose: 'chat_vision'`/`'doc_ocr'` callers. Both providers
   *  below accept this: Anthropic natively, openai_compat via `toOpenAiContent`. */
  content: string | ClaudeContentBlock[];
}
/**
 * Lý do dừng có nghĩa là "hết chỗ", không phải "nói xong".
 *
 * Nhận CẢ HAI cách viết ở CẢ HAI tuyến: chuẩn OpenAI là `finish_reason:
 * 'length'`, chuẩn Anthropic là `stop_reason: 'max_tokens'`, nhưng cổng ở
 * giữa là phần mềm New API dịch qua lại — và cổng này đã có tiền sử không
 * theo chuẩn (nó KHÔNG tôn trọng `max_tokens`, xem `gateway.ts`). Chấp cả hai
 * chuỗi thì một quirk của cổng không làm phép nhận diện im lặng vô hiệu.
 */
function laCat(ly: string | undefined | null): boolean {
  return ly === 'length' || ly === 'max_tokens';
}

export interface LLMResult {
  text: string;
  inputTokens: number;
  outputTokens: number;
  model: string;
  /**
   * Model DỪNG VÌ CHẠM TRẦN `maxTokens`, không phải vì nó nói xong.
   *
   * Trước 07/09/2026 không chỗ nào đọc `finish_reason` (tuyến OpenAI) hay
   * `stop_reason` (tuyến Anthropic) — chúng còn không có trong kiểu. Nên một
   * câu trả lời bị cắt GIỮA CÂU trông y hệt một câu trả lời hoàn chỉnh, và
   * người dùng chỉ biết khi đọc tới chỗ cụt. Người dùng đã báo đúng triệu
   * chứng đó ở Code Lab.
   */
  biCat?: boolean;
  /**
   * Luồng đóng êm mà KHÔNG có dấu kết thúc (`finish_reason` / `stop_reason` / `message_stop` / `[DONE]`): nhiều khả năng cổng đứt giữa câu. Chữ đã nhận vẫn
   * dùng được cho người đang hỏi, nhưng đừng lưu cho người khác. Không ném lỗi, vì có cổng không gửi dấu này.
   */
  thieuKet?: boolean;
  /**
   * Tool gốc của cổng mà model gọi trong lượt này (22/10/2026 — trợ lý CT Work xin ĐỌC dữ liệu bằng tool thay vì JSON
   * nhét trong chữ). Chỉ có khi nơi gọi truyền `tools`. Lượt có tool call thì `text` có thể rỗng — không phải lỗi.
   */
  toolCalls?: LLMToolCall[];
}
/** Tool hàm, khuôn TRUNG LẬP — mỗi adapter tự đổi sang khuôn của tuyến nó (Anthropic `input_schema` / OpenAI `function`). */
export interface LLMTool {
  name: string;
  description: string;
  /** JSON Schema của tham số. */
  parameters: Record<string, unknown>;
}
export interface LLMToolCall {
  name: string;
  input: Record<string, unknown>;
  /** JSON tham số THÔ khi không đọc được (luồng cụt giữa chừng) — `input` khi đó là `{}`. */
  raw?: string;
}
/** JSON tham số của một tool call (đã gom đủ mẩu) ⇒ object; hỏng/cụt ⇒ `{}` + `raw`. THUẦN — test đọc. */
export function docThamSoTool(name: string, json: string): LLMToolCall {
  const t = (json ?? '').trim();
  if (!t) return { name, input: {} };
  try {
    const v = JSON.parse(t) as unknown;
    if (v && typeof v === 'object' && !Array.isArray(v)) return { name, input: v as Record<string, unknown> };
  } catch { /* xuống dưới */ }
  return { name, input: {}, raw: t.slice(0, 2000) };
}
const toolAnthropic = (tools: LLMTool[]) => tools.map((t) => ({ name: t.name, description: t.description, input_schema: t.parameters }));
const toolOpenAi = (tools: LLMTool[]) => tools.map((t) => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.parameters } }));
export type LLMStep = 'interview' | 'report' | 'generation';

/**
 * Interface every provider implements.
 *
 * `opts.ep` là ĐIỂM CUỐI đã được chọn cho lượt gọi này — máy nhà hay cổng.
 * Bỏ trống = cổng, giữ nguyên hành vi cũ cho những chỗ gọi thẳng provider.
 * Có nó thì địa chỉ + khoá lấy từ đó, chứ KHÔNG lấy từ `gatewayKey()` nữa:
 * đó chính là cái làm 5 việc trong `LLM_LOCAL_PURPOSES` âm thầm đi cổng suốt
 * từ 13/08 dù env đã khai báo đúng.
 */
export interface LLMProvider {
  name: string;
  complete(model: string, system: string, messages: LLMMessage[], opts: { maxTokens?: number; timeoutMs?: number; ep?: LlmEndpoint; onToken?: (t: string) => void; reasoningEffort?: string | null; tools?: LLMTool[]; dinhDangJson?: Record<string, unknown>; signal?: AbortSignal }): Promise<LLMResult>;
}

// ── Pricing lives in ONE place now: src/services/llm/gateway.ts. The table
//    used to be copied here and in cv/llm, and the two had already drifted
//    apart (this one still priced `rb-*`, a gateway that no longer exists).
const costUsd = gatewayCostUsd;

class LLMError extends Error {
  /**
   * `statusCode`/`code` để errorHandler trả đúng thứ người dùng cần đọc.
   *
   * Không có chúng thì mọi lỗi ở đây rơi về 500, và errorHandler CỐ Ý thay câu
   * thật bằng "Internal Server Error" để không lộ nội bộ ra ngoài. Ngày
   * 08/09/2026 người dùng gặp đúng chuyện đó: cầu dao ngân sách chặn lời gọi và
   * ghi rõ lý do vào log, nhưng app chỉ hiện "Internal Server Error" — trông
   * như web hỏng, trong khi thật ra chỉ là hết hạn mức trong ngày. Chặn vì
   * chính sách là 4xx, không phải sự cố máy chủ.
   */
  constructor(
    message: string,
    public retryable: boolean,
    public statusCode?: number,
    public code?: string,
  ) {
    super(message);
  }
  /** Mã HTTP cổng trả (22/10/2026) — để nơi gọi phân biệt lỗi KHOÁ (401/403/410, không tự khỏi) với lỗi tạm. */
  httpStatus?: number;
  /** Chữ cổng trả kèm mã lỗi (24/12/2026), chỉ để phân loại hết tiền / hết hạn khoá. Không đưa ra ngoài. */
  thongCong?: string;
}
/** LLMError kèm mã HTTP của cổng (không đổi `statusCode` — cái đó là mã trả cho NGƯỜI DÙNG). */
function loiHttp(prefix: string, status: number, thongCong = ''): LLMError {
  const e = new LLMError(`${prefix} HTTP ${status}`, status === 429 || status === 529 || status >= 500);
  e.httpStatus = status; e.thongCong = thongCong.slice(0, 600);
  return e;
}
/** Mã HTTP của một lỗi từ cổng (nếu có). */
export function httpStatusCua(e: unknown): number | undefined {
  return e instanceof LLMError ? e.httpStatus : undefined;
}
/** Lỗi này là hết tiền / hết hạn khoá (gõ lại sau một phút vẫn hỏng) chứ không phải trục trặc tạm. */
export const laLoiKhoaCua = (e: unknown): boolean => e instanceof LLMError && laLoiKhoaRambo(e.httpStatus, `${e.message} ${e.thongCong ?? ''}`);

// ── Anthropic adapter (raw fetch — no SDK dep) ────────────────────
//
// Tuyến `/v1/messages` của cổng. Lõi này chỉ gửi văn bản nên tuyến OpenAI bên
// dưới phục vụ được hết; giữ tuyến này để ép bằng `LLM_PROVIDER=anthropic` khi
// cần so sánh hai đường, và vì AI Chat (ảnh + PDF) vẫn phải đi lối này.
/** Nối tín hiệu huỷ của nơi gọi vào một lượt fetch. Trả hàm gỡ, vì tín hiệu sống lâu hơn lượt fetch. */
function noiHuy(signal: AbortSignal | undefined, ctrl: AbortController): () => void {
  if (!signal) return () => {};
  if (signal.aborted) { ctrl.abort(); return () => {}; }
  const f = () => ctrl.abort();
  signal.addEventListener('abort', f, { once: true });
  return () => signal.removeEventListener('abort', f);
}

const anthropicProvider: LLMProvider = {
  name: 'anthropic',
  async complete(model, system, messages, opts) {
    /* ⚠️ 22/10/2026 — SỬA LỖI ÂM THẦM từ 07/09: adapter này bỏ qua `opts.ep` và LUÔN gọi `/v1/messages` của MODELAPI bằng
       khoá modelapi. Mọi việc "đi rambo" qua `llmComplete` (CT Work, exam_tutor, lab_room…) chọn đúng adapter Anthropic
       nhưng thực ra chạy Claude Ở MODELAPI (giá ~3,3×), chưa từng chạm rambo — và khoá rambo hết hạn (410) cũng không ai
       thấy. Nay: điểm cuối nói giao thức Anthropic (rambo) ⇒ gọi đúng gốc + khoá của nó. */
    const epAnthropic = opts.ep && !opts.ep.local && opts.ep.giaoThuc === 'anthropic' ? opts.ep : null;
    const key = epAnthropic?.key ?? gatewayKey();
    if (!key) throw new LLMError('Thiếu khoá cổng LLM (LLM_GATEWAY_API_KEY / OPENAI_COMPAT_API_KEY)', false);
    const timeoutMs = opts.timeoutMs ?? (Number(process.env.LLM_TIMEOUT_MS) || 60_000);
    const ctrl = new AbortController();
    let timer = setTimeout(() => ctrl.abort(), timeoutMs);
    const boNghe = noiHuy(opts.signal, ctrl);
    const url = epAnthropic ? chatUrlOf(epAnthropic) : messagesUrl();

    // A big answer has to STREAM, or it never arrives.
    //
    // A non-streaming request sends nothing until the whole reply is finished.
    // Ask for 16k tokens of Opus and that silence lasts minutes — long enough
    // for the gateway's own proxy to give up and answer `HTTP 524` on a request
    // the model was still happily working on. Measured on production 21/07: a
    // 500-LOC exercise explanation failed with 524 after 251 seconds, every
    // time, while short ones on the same endpoint were fine.
    //
    // Streaming fixes it at the cause: tokens arrive continuously, so no proxy
    // in the chain ever sees an idle connection. Small calls stay non-streaming
    // — there is nothing to gain and one more thing to parse.
    const maxTokens = opts.maxTokens ?? 1500;
    // `onToken` (chat streaming) buộc stream dù câu ngắn — người dùng thấy chữ
    // chạy ngay thay vì chờ. Không có onToken thì giữ ngưỡng cũ (chỉ câu dài).
    const useStream = maxTokens > 4000 || !!opts.onToken;

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'x-api-key': key,
          // Cổng New API nhận cả hai kiểu xác thực; gửi cả hai để một cấu hình
          // upstream chỉ đọc Bearer vẫn qua được.
          authorization: `Bearer ${key}`,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model, max_tokens: maxTokens, system, messages,
          ...(opts.tools?.length ? { tools: toolAnthropic(opts.tools) } : {}),
          // Structured outputs (18/11/2026, CT Lồng Tiếng): ép câu trả lời đúng JSON schema — KHÔNG prefill (Sonnet 5.5 từ chối).
          ...(opts.dinhDangJson ? { output_config: { format: { type: 'json_schema', schema: opts.dinhDangJson } } } : {}),
          ...(useStream ? { stream: true } : {}),
        }),
        signal: ctrl.signal,
      });
      if (!res.ok) throw loiHttp('anthropic', res.status, await res.text().catch(() => ''));

      if (useStream) {
        // The timeout becomes an IDLE timeout: as long as tokens keep coming we
        // are not stuck, however long the whole answer takes. A total deadline
        // here would just reintroduce the bug one level down.
        return await readStream(res, model, () => {
          clearTimeout(timer);
          timer = setTimeout(() => ctrl.abort(), timeoutMs);
        }, opts.onToken);
      }

      const json = (await res.json()) as {
        content?: Array<{ type: string; text?: string; name?: string; input?: unknown }>;
        stop_reason?: string;
        usage?: { input_tokens?: number; output_tokens?: number; cache_creation_input_tokens?: number; cache_read_input_tokens?: number };
      };
      // Only text blocks (ignore thinking blocks a gateway may return).
      const text = (json.content ?? []).filter((b) => b.type === 'text').map((b) => b.text ?? '').join('');
      const toolCalls = (json.content ?? []).filter((b) => b.type === 'tool_use' && b.name)
        .map((b) => docThamSoTool(b.name!, JSON.stringify(b.input ?? {})));
      const u = json.usage ?? {};
      const inputTokens = (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0);
      return {
        text, inputTokens, outputTokens: u.output_tokens ?? 0, model,
        biCat: laCat(json.stop_reason),
        ...(toolCalls.length ? { toolCalls } : {}),
      };
    } catch (e) {
      if (opts.signal?.aborted) throw loiHuy();
      if ((e as Error).name === 'AbortError') throw new LLMError('LLM timeout', true);
      throw e;
    } finally {
      boNghe();
      clearTimeout(timer);
    }
  },
};

// ── Tuyến OpenAI của cổng — ĐƯỜNG MẶC ĐỊNH ────────────────────────
//
// Đây là đường đã chạy thật trên production (CV Builder, Jobs AI, robot Maker
// Lab), nên nó là đường mặc định cho toàn bộ phần còn lại của web. Nó nhận
// được MỌI model của cổng, kể cả họ Claude — cổng tự dịch sang giao thức của
// nhà cung cấp gốc.
//
// KHÔNG gửi `response_format: {type:'json_object'}`: đi qua cổng gộp nhiều
// nhà, trường đó là thứ vỡ đầu tiên (có nhà trả 400, tính năng câm, log chỉ
// có "HTTP 400"). Các lời gọi ở đây yêu cầu JSON bằng prompt rồi vớt bằng
// `extractJson`, cách đó chạy được với mọi model.
const openAiCompatProvider: LLMProvider = {
  name: 'openai_compat',
  async complete(model, system, messages, opts) {
    const key = opts.ep?.key ?? gatewayKey();
    if (!key) throw new LLMError('Thiếu khoá cổng LLM (LLM_GATEWAY_API_KEY / OPENAI_COMPAT_API_KEY)', false);
    const url = opts.ep ? chatUrlOf(opts.ep) : chatCompletionsUrl();
    const timeoutMs = opts.timeoutMs ?? (Number(process.env.LLM_TIMEOUT_MS) || 60_000);
    const ctrl = new AbortController();
    let timer = setTimeout(() => ctrl.abort(), timeoutMs);
    const boNghe = noiHuy(opts.signal, ctrl);

    // Cùng lý do với tuyến Anthropic: câu trả lời dài mà không stream thì
    // proxy nào đó trên đường đi sẽ bỏ cuộc trước khi model viết xong.
    const maxTokens = opts.maxTokens ?? 1500;
    // `onToken` (chat streaming) buộc stream dù câu ngắn — người dùng thấy chữ
    // chạy ngay thay vì chờ. Không có onToken thì giữ ngưỡng cũ (chỉ câu dài).
    const useStream = maxTokens > 4000 || !!opts.onToken;

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          model,
          max_tokens: maxTokens,
          /* 18/10/2026 — xem `suyLuanCho` ở gateway.ts. */
          ...(opts.reasoningEffort ? { reasoning_effort: opts.reasoningEffort } : {}),
          ...(opts.tools?.length ? { tools: toolOpenAi(opts.tools) } : {}),
          messages: [
            { role: 'system', content: system },
            ...messages.map((m) => ({ role: m.role, content: toOpenAiContent(m.content) })),
          ],
          ...(useStream ? { stream: true, stream_options: { include_usage: true } } : {}),
        }),
        signal: ctrl.signal,
      });
      if (!res.ok) throw loiHttp('openai_compat', res.status, await res.text().catch(() => ''));

      if (useStream) {
        return await readOpenAiStream(res, model, () => {
          clearTimeout(timer);
          timer = setTimeout(() => ctrl.abort(), timeoutMs);
        }, opts.onToken);
      }

      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string; tool_calls?: Array<{ function?: { name?: string; arguments?: string } }> }; finish_reason?: string }>;
        usage?: { prompt_tokens?: number; completion_tokens?: number };
      };
      const text = json.choices?.[0]?.message?.content ?? '';
      const toolCalls = (json.choices?.[0]?.message?.tool_calls ?? []).filter((c) => c.function?.name)
        .map((c) => docThamSoTool(c.function!.name!, c.function?.arguments ?? ''));
      const u = json.usage ?? {};
      return {
        text, inputTokens: u.prompt_tokens ?? 0, outputTokens: u.completion_tokens ?? 0, model,
        biCat: laCat(json.choices?.[0]?.finish_reason),
        ...(toolCalls.length ? { toolCalls } : {}),
      };
    } catch (e) {
      if (opts.signal?.aborted) throw loiHuy();
      if ((e as Error).name === 'AbortError') throw new LLMError('LLM timeout', true);
      throw e;
    } finally {
      boNghe();
      clearTimeout(timer);
    }
  },
};

/**
 * Gom một luồng SSE kiểu OpenAI thành một kết quả.
 *
 * Khác Anthropic ở hai chỗ đáng nhớ: khung kết thúc là chuỗi `[DONE]` chứ
 * không phải một sự kiện JSON, và `usage` chỉ có ở khung áp chót — và chỉ khi
 * đã xin `stream_options.include_usage`. Thiếu nó thì mọi lượt stream đều ghi
 * 0 token vào sổ chi phí, tức là bảng tiền lặng lẽ sai chứ không báo lỗi.
 */
async function readOpenAiStream(
  res: Response,
  model: string,
  onChunk: () => void,
  onToken?: (t: string) => void,
): Promise<LLMResult> {
  const body = res.body;
  if (!body) throw new LLMError('openai_compat stream had no body', true);

  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let text = '';
  let inputTokens = 0;
  let outputTokens = 0;
  let biCat = false;
  let daKet = false;
  /** Tool call gom theo `index` (tên đến ở mẩu đầu, tham số đến từng mẩu). */
  const tools = new Map<number, { name: string; args: string }>();

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    onChunk();
    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split('\n\n');
    buffer = frames.pop() ?? '';

    for (const frame of frames) {
      for (const line of frame.split('\n')) {
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (payload === '[DONE]') daKet = true;
        if (!payload || payload === '[DONE]') continue;
        let evt: {
          choices?: Array<{ delta?: { content?: string; tool_calls?: Array<{ index?: number; function?: { name?: string; arguments?: string } }> }; finish_reason?: string }>;
          usage?: { prompt_tokens?: number; completion_tokens?: number };
          error?: { message?: string };
        };
        try {
          evt = JSON.parse(payload);
        } catch {
          continue;
        }
        if (evt.error) throw new LLMError(`openai_compat stream error: ${evt.error.message ?? 'unknown'}`, true);
        const delta = evt.choices?.[0]?.delta?.content;
        if (delta) { text += delta; onToken?.(delta); }
        for (const tc of evt.choices?.[0]?.delta?.tool_calls ?? []) {
          const i = tc.index ?? 0;
          const cur = tools.get(i) ?? { name: '', args: '' };
          if (tc.function?.name) cur.name += tc.function.name;
          if (tc.function?.arguments) cur.args += tc.function.arguments;
          tools.set(i, cur);
        }
        // Mẩu CUỐI mang `finish_reason`. 'length' = model bị cắt vì chạm trần,
        // không phải nó nói xong — đọc ở đây mới phân biệt được hai thứ đó.
        if (evt.choices?.[0]?.finish_reason) { daKet = true; biCat = laCat(evt.choices[0].finish_reason); }
        if (evt.usage) {
          inputTokens = evt.usage.prompt_tokens ?? inputTokens;
          outputTokens = evt.usage.completion_tokens ?? outputTokens;
        }
      }
    }
  }

  const toolCalls = [...tools.entries()].sort((a, b) => a[0] - b[0]).filter(([, t]) => t.name).map(([, t]) => docThamSoTool(t.name, t.args));
  if (!text.trim() && !toolCalls.length) throw new LLMError('openai_compat stream produced no text', true);
  return { text, inputTokens, outputTokens, model, biCat, ...(daKet ? {} : { thieuKet: true }), ...(toolCalls.length ? { toolCalls } : {}) };
}


/**
 * Collect an Anthropic SSE stream into one result.
 *
 * Only `text_delta` counts. The gateway also emits `thinking` blocks and their
 * `signature_delta`s; folding those into the answer would paste the model's
 * scratch work into the middle of a lesson.
 *
 * `onChunk` resets the caller's idle timer — that is what makes a long answer
 * safe without giving a stuck connection forever.
 */
async function readStream(
  res: Response,
  model: string,
  onChunk: () => void,
  onToken?: (t: string) => void,
): Promise<LLMResult> {
  const body = res.body;
  if (!body) throw new LLMError('anthropic stream had no body', true);

  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let text = '';
  let inputTokens = 0;
  let outputTokens = 0;
  let biCat = false;
  let daKet = false;
  /** Khối tool_use theo `index` của content block: tên ở `content_block_start`, tham số ở `input_json_delta`. */
  const tools = new Map<number, { name: string; args: string }>();

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    onChunk();
    buffer += decoder.decode(value, { stream: true });

    // SSE frames are separated by a blank line; keep the tail, it may be a
    // half-received frame.
    const frames = buffer.split('\n\n');
    buffer = frames.pop() ?? '';

    for (const frame of frames) {
      for (const line of frame.split('\n')) {
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (payload === '[DONE]') daKet = true;
        if (!payload || payload === '[DONE]') continue;
        let evt: {
          type?: string;
          index?: number;
          content_block?: { type?: string; name?: string };
          delta?: { type?: string; text?: string; stop_reason?: string; partial_json?: string };
          message?: { usage?: { input_tokens?: number; cache_creation_input_tokens?: number; cache_read_input_tokens?: number } };
          usage?: { output_tokens?: number };
          error?: { message?: string };
        };
        try {
          evt = JSON.parse(payload);
        } catch {
          continue;                       // a frame we cannot read is not fatal
        }
        if (evt.type === 'error') {
          throw new LLMError(`anthropic stream error: ${evt.error?.message ?? 'unknown'}`, true);
        }
        if (evt.type === 'content_block_delta' && evt.delta?.type === 'text_delta') {
          text += evt.delta.text ?? '';
          onToken?.(evt.delta.text ?? '');
        } else if (evt.type === 'content_block_start' && evt.content_block?.type === 'tool_use') {
          tools.set(evt.index ?? tools.size, { name: evt.content_block.name ?? '', args: '' });
        } else if (evt.type === 'content_block_delta' && evt.delta?.type === 'input_json_delta') {
          const t = tools.get(evt.index ?? -1);
          if (t) t.args += evt.delta.partial_json ?? '';
        } else if (evt.type === 'message_start') {
          const u = evt.message?.usage ?? {};
          inputTokens = (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0);
        } else if (evt.type === 'message_delta') {
          outputTokens = evt.usage?.output_tokens ?? outputTokens;
          if (evt.delta?.stop_reason) { daKet = true; biCat = laCat(evt.delta.stop_reason); }
        } else if (evt.type === 'message_stop') {
          daKet = true;
        }
      }
    }
  }

  const toolCalls = [...tools.entries()].sort((a, b) => a[0] - b[0]).filter(([, t]) => t.name).map(([, t]) => docThamSoTool(t.name, t.args));
  if (!text.trim() && !toolCalls.length) throw new LLMError('anthropic stream produced no text', true);
  return { text, inputTokens, outputTokens, model, biCat, ...(daKet ? {} : { thieuKet: true }), ...(toolCalls.length ? { toolCalls } : {}) };
}

/**
 * Đường ra Internet. Mặc định là tuyến OpenAI của cổng — đường duy nhất đã
 * chạy thật ở production. Đặt `LLM_PROVIDER=anthropic` để ép tuyến
 * `/v1/messages` (hữu ích khi cần so hai đường trên cùng một model).
 */
function getProvider(): LLMProvider {
  return String(process.env.LLM_PROVIDER ?? '').toLowerCase() === 'anthropic'
    ? anthropicProvider
    : openAiCompatProvider;
}

// ── Chọn model ───────────────────────────────────────────────────
//
// Bản đồ thật nằm ở `src/services/llm/gateway.ts` (`modelFor(purpose)`), nơi
// mọi tính năng của web cùng tra một bảng. Ở đây chỉ là chuyện dịch cặp
// (step, feature) của module này sang cái tên công việc bên đó.
//
// Các biến `LLM_MODEL_INTERVIEW / _REPORT / _GENERATION` cũ vẫn được tôn
// trọng nếu VPS còn đặt chúng — nhưng đừng đặt mới; chúng chỉ biết ba mức
// trong khi bản đồ mới biết từng tính năng một.
function purposeFor(step: LLMStep, feature?: LLMFeature | null): LlmPurpose {
  if (step === 'report') return 'interview_report';
  if (step === 'generation') {
    switch (feature) {
      case 'language': return 'language_bulk';
      case 'codelab': return 'codelab_bulk';
      case 'exphub': return 'exphub_doc';
      case 'bulk_gen': return 'codelab_bulk';
      default: return 'interview_generate';
    }
  }
  switch (feature) {
    case 'language': return 'language_tutor';
    case 'codelab': return 'codelab_coach';
    case 'cv': return 'cv_writing';
    case 'chat': return 'chat_pro';
    case 'exphub': return 'exphub_doc';
    default: return 'interview_grade';
  }
}

/**
 * Biến cũ có còn trỏ vào chỗ SỐNG không.
 *
 * ⚠️ ĐÂY LÀ MỘT LỖI ĐÃ SỐNG TRÊN PRODUCTION, không phải phòng xa. 18/08/2026
 * `/opt/cuonghoangdev/.env` vẫn còn `LLM_MODEL_REPORT=rb-opus-4-8` và
 * `LLM_MODEL_INTERVIEW=rb-sonnet-5` — tên model của cổng **Rambo đã chết**.
 * Nhánh này đứng TRƯỚC bản đồ model, nên nó nuốt luôn mọi phân công mới: báo
 * cáo phỏng vấn AI gọi `rb-opus-4-8`, cổng trả `model_not_found`, và
 * `aiReport.ts` nuốt lỗi trả `null`. Người dùng thấy "không có báo cáo", không
 * thấy lỗi nào, và không ai đi tìm trong env.
 *
 * Nên biến cũ chỉ được tôn trọng khi nó trỏ vào một cái tên CÒN SỐNG. Cái tên
 * `rb-*` thì không — xem ghi chú về cổng Rambo trong `gateway.ts`.
 */
const daKeuRb = new Set<string>();
function conSong(model: string, step: string): boolean {
  if (!model.startsWith('rb-')) return true;
  if (!daKeuRb.has(step)) {
    daKeuRb.add(step);
    logger.warn(
      `[llm] bỏ qua biến cũ cho bước "${step}": "${model}" là model của cổng Rambo ĐÃ CHẾT. `
      + 'Hãy xoá dòng đó khỏi .env của VPS; trong lúc chờ, bước này dùng bản đồ model mới.',
    );
  }
  return false;
}

export function modelForStep(step: LLMStep, feature?: LLMFeature | null, purpose?: LlmPurpose, ep?: LlmEndpoint): string {
  if (purpose) return modelFor(purpose, ep);
  // Biến cũ (chỉ khi VPS còn đặt) — giữ để một máy chưa cập nhật env không đổi
  // hành vi đột ngột.
  //
  // ⚠️ Nhưng chúng chỉ biết tên model của CỔNG. Đi máy nhà mà vẫn đọc chúng
  // là gửi `gpt-5.6-terra` sang llama-server, một cái tên nó không phục vụ.
  if (!ep?.local) {
    const cu = step === 'report' ? process.env.LLM_MODEL_REPORT
      : step === 'generation' ? process.env.LLM_MODEL_GENERATION
        : step === 'interview' ? process.env.LLM_MODEL_INTERVIEW
          : undefined;
    if (cu?.trim() && conSong(cu.trim(), step)) return cu.trim();
  }
  return modelFor(purposeFor(step, feature), ep);
}

// ── Kill switch + availability ────────────────────────────────────
export function isForceStatic(): boolean {
  return String(process.env.FORCE_STATIC_MODE ?? '').toLowerCase() === 'true';
}
export function hasKey(): boolean {
  return gatewayConfigured();
}

// ── Circuit breaker (in-memory; per backend instance, PER FEATURE) ─
//
// This used to be ONE global counter, and that made a background job able to
// switch the product off for everyone. The bulk generators fail in bursts
// (gateway 502s); five failures opened the breaker; and for the next 60
// seconds every interactive click — the Code Lab explainer, the language
// tutor — was told "the AI service is not configured" without ever reaching
// the gateway.
//
// That is not hypothetical. Production, 21/07: 1,840 failed background calls
// in one day (exphub 865 + bulk_gen 975) and ZERO failed `codelab` calls —
// because the codelab calls never happened. The user pressed the button and
// got an error the logs could not explain.
//
// One bucket per feature. A feature that is really broken still stops
// hammering the gateway, but it can only take itself down.
type CbKey = LLMFeature | 'unknown';
interface CbState { failures: number; openUntil: number }
const CB_THRESHOLD = 5;
const CB_COOLDOWN_MS = 60_000;
const cbBuckets = new Map<CbKey, CbState>();

function cbState(feature?: LLMFeature | null): CbState {
  const key: CbKey = feature ?? 'unknown';
  let state = cbBuckets.get(key);
  if (!state) {
    state = { failures: 0, openUntil: 0 };
    cbBuckets.set(key, state);
  }
  return state;
}
function circuitOpen(feature?: LLMFeature | null): boolean {
  return Date.now() < cbState(feature).openUntil;
}
function recordFailure(feature?: LLMFeature | null): void {
  const state = cbState(feature);
  state.failures += 1;
  if (state.failures >= CB_THRESHOLD) {
    state.openUntil = Date.now() + CB_COOLDOWN_MS;
    state.failures = 0;
  }
}
function recordSuccess(feature?: LLMFeature | null): void {
  cbState(feature).failures = 0;
}

/**
 * Whether AI can be used right now, for THIS feature.
 *
 * Pass the same feature you will pass to llmComplete — otherwise you are
 * asking about a different bucket than the one your call will trip.
 */
export function isAiAvailable(feature?: LLMFeature | null): boolean {
  return hasKey() && !isForceStatic() && !circuitOpen(feature);
}

/**
 * WHY the AI is unavailable — because the answers differ by hours.
 *
 * 'circuit' lasts 60 seconds and heals itself; 'nokey' and 'static' last until
 * someone changes the environment. A caller that cannot tell them apart has to
 * treat a one-minute wobble like a permanent outage, and a long autonomous run
 * will quit over it. That is not hypothetical: a burst of gateway 502s opened
 * the breaker for one minute and killed four bulk-generation shards that had
 * hours of work left.
 */
export function aiOffReason(feature?: LLMFeature | null): 'none' | 'nokey' | 'static' | 'circuit' {
  if (!hasKey()) return 'nokey';
  if (isForceStatic()) return 'static';
  if (circuitOpen(feature)) return 'circuit';
  return 'none';
}

/** ms until this feature's breaker closes; 0 when it is already closed. */
export function circuitReopensInMs(feature?: LLMFeature | null): number {
  return Math.max(0, cbState(feature).openUntil - Date.now());
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Which product spent the tokens. `step` only picks a model tier, so without
 *  this the Interview grader and the My Language tutor were the same row. */
export type LLMFeature = 'interview' | 'language' | 'cv' | 'chat' | 'bulk_gen' | 'exphub' | 'codelab' | 'news' | 'voice' | 'exam' | 'agent' | 'remix' | 'work' | 'hoc_tap' | 'creator';

/**
 * Không ai ngồi chờ những lời gọi này: chúng chạy theo cron hoặc theo một
 * lệnh sinh hàng loạt của admin rồi tự chạy tiếp hàng giờ. Đó cũng chính là
 * lý do chúng là thứ đầu tiên bị cắt khi tiền chạm trần mềm.
 */
const BACKGROUND_FEATURES = new Set<LLMFeature>(['bulk_gen', 'news']);
function isBackgroundFeature(feature?: LLMFeature | null): boolean {
  return !!feature && BACKGROUND_FEATURES.has(feature);
}

/**
 * CÔNG TẮC TỔNG cho mọi lời gọi AI không có người ngồi chờ. MẶC ĐỊNH TẮT.
 *
 * Trần token chặn một người tiêu nhiều; trần tiền chặn một ngày tiêu nhiều.
 * Cái này chặn thứ khác hẳn: một tiến trình chạy hàng giờ mà chủ web không
 * nhớ là mình đã khởi động. Các script sinh nội dung hàng loạt chạy tách rời
 * (`docker exec … node scripts/*-bulk-gen.mjs`) sống lâu hơn cả phiên làm việc
 * dựng ra chúng, và chúng đi đúng con đường này.
 *
 * Tắt mặc định nghĩa là: muốn tiêu tiền cho việc chạy nền thì phải nói ra.
 *   • Chạy một đợt sinh nội dung:
 *       docker exec -e LLM_BACKGROUND_ENABLED=true cuonghoangdev_backend node scripts/…
 *     (biến chỉ sống trong tiến trình đó, đợt sau lại phải khai báo lại)
 *   • Bật lâu dài: LLM_BACKGROUND_ENABLED=true trong /opt/cuonghoangdev/.env
 *
 * KHÔNG chạm tới thứ người dùng đang bấm: chat, chấm bài, gia sư, kèm code,
 * mổ CV đều không nằm trong `BACKGROUND_FEATURES`.
 */
export function backgroundLlmEnabled(): boolean {
  return String(process.env.LLM_BACKGROUND_ENABLED ?? 'false').toLowerCase() === 'true';
}

/**
 * CT Work đợt 8B (19/10/2026): người nghe sổ gọi model — `work/aiUsage.service.ts` ghi lời gọi của trợ lý AI CT Work
 * vào sổ AI theo DỰ ÁN (sổ này chỉ có người, không có dự án). Người nghe lỗi không bao giờ làm hỏng lời gọi.
 */
export interface LlmCallLogged {
  userId: number | null;
  feature: LLMFeature | null;
  purpose: string | null;
  model: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  success: boolean;
}
const llmLogListeners: Array<(d: LlmCallLogged) => void> = [];
export function onLlmCallLogged(fn: (d: LlmCallLogged) => void): void {
  if (!llmLogListeners.includes(fn)) llmLogListeners.push(fn);
}

async function logLlmCall(d: {
  userId?: number | null;
  sessionId?: number | null;
  feature?: LLMFeature | null;
  step: LLMStep;
  model: string;
  inputTokens: number;
  outputTokens: number;
  success: boolean;
  purpose?: string | null;
  /** Đè giá: rambo (gói trọn) = 0; cổng chính hãng = số USD đo được từ usage thật. */
  costUsd?: number;
  provider?: string;
}): Promise<void> {
  const tien = d.costUsd ?? costUsd(d.model, d.inputTokens, d.outputTokens);
  for (const fn of llmLogListeners) {
    try {
      fn({ userId: d.userId ?? null, feature: d.feature ?? null, purpose: d.purpose ?? null, model: d.model, inputTokens: d.inputTokens, outputTokens: d.outputTokens, costUsd: tien, success: d.success });
    } catch { /* người nghe lỗi không làm hỏng lời gọi */ }
  }
  await prisma.interviewLLMCallLog.create({
    data: {
      userId: d.userId ?? null,
      sessionId: d.sessionId ?? null,
      feature: d.feature ?? null,
      step: d.step,
      provider: d.provider ?? getProvider().name,
      model: d.model,
      inputTokens: d.inputTokens,
      outputTokens: d.outputTokens,
      costUsd: tien,
      success: d.success,
    },
  });
}

/**
 * Ghi sổ một lượt gọi model KHÔNG đi qua `llmComplete` (22/10/2026: trợ lý CT Work lùi sang cổng Anthropic chính hãng) —
 * để trần TIỀN/ngày của cả web (`budget.ts`, đọc sổ này) và trần token/ngày của người (`checkTokenQuota`) thấy nó.
 */
export async function ghiSoLlm(d: Parameters<typeof logLlmCall>[0]): Promise<void> {
  await logLlmCall(d);
}

/** Lý do huỷ của chính máy chủ (quá hạn chờ chữ đầu, chuyển cổng khác) ⇒ không tính token cho người hỏi. */
export const HUY_NOI_BO = 'noi-bo';
const loiHuy = () => new LLMError('Đã huỷ lượt hỏi', false, 499, 'LLM_DA_HUY');

/**
 * Run one LLM completion with retry/backoff + circuit breaker + cost logging.
 * Throws on terminal failure — the caller degrades to STATIC.
 *
 * Lớp ngoài: mỗi người chạy tối đa vài lượt cùng lúc và giữ chỗ hạn mức trong lúc chạy (`llm/giuCho.ts`). Việc nền và CT Work (có luật
 * chống spam riêng, cả nhóm dùng chung một người trả) chỉ giữ chỗ, không xếp hàng.
 */
export async function llmComplete(opts: LlmCompleteOpts): Promise<LLMResult> {
  if (opts.userId == null) return chayLlm(opts);
  const purpose = opts.purpose ?? purposeFor(opts.step, opts.feature);
  const tra = await batDauLuot(opts.userId, uocToken(opts.system, opts.messages, opts.maxTokens), {
    gioiHan: !tatTranToken() && !isBackgroundFeature(opts.feature) && opts.feature !== 'work' && uuTienCua(purpose) !== 'nen' && !purpose.startsWith('work_'),
    signal: opts.signal, mien: laAdminMien(opts.userId), khiCho: opts.onCho,
  }).catch((e: unknown) => { throw e instanceof QuaNhieuLuot ? new LLMError(e.message, false, 429, 'AI_QUA_NHIEU_LUOT') : e instanceof DaHuyLuot ? loiHuy() : e; });
  try { return await chayLlm(opts); } finally { tra(); }
}

export interface LlmCompleteOpts {
  step: LLMStep;
  system: string;
  messages: LLMMessage[];
  maxTokens?: number;
  userId?: number | null;
  sessionId?: number | null;
  /** Which product is spending the tokens. Optional so existing callers keep
   *  compiling; unlabelled calls simply report as "không rõ" in the admin view
   *  rather than being attributed to the wrong feature. */
  feature?: LLMFeature | null;
  /** Tên công việc trong bản đồ model (`src/services/llm/gateway.ts`). Đây là
   *  cách CHÍNH để chọn model; `step`+`feature` chỉ là đường suy ra khi caller
   *  chưa khai báo. */
  purpose?: LlmPurpose;
  maxRetries?: number; // override — latency-sensitive callers use fewer
  timeoutMs?: number; // override per-call timeout
  /** Nhận từng mẩu văn bản khi model đang stream (chat "gõ từng chữ"). Có mặt
   *  ⇒ buộc stream. Không đổi hành vi caller cũ (không truyền ⇒ như trước). */
  onToken?: (delta: string) => void;
  /**
   * Huỷ từ nơi gọi, thường là `tinHieuKhachDong(res)`: người hỏi đóng trang thì dừng gọi cổng và trả làn ngay. Phần đã tiêu vẫn được
   * ghi sổ theo ước lượng, không thì hỏi rồi đóng trang là dùng AI không tốn hạn mức.
   */
  signal?: AbortSignal;
  /** Lượt này phải xếp hàng sau các câu khác của cùng người (`true`), rồi tới lượt (`false`). Xem `khiCho` ở `llm/giuCho.ts`. */
  onCho?: (dangCho: boolean) => void;
  /**
   * 22/10/2026 (chuỗi cổng CT Work) — ÉP điểm cuối + model cho lượt này (bỏ qua `endpointFor`/`modelFor`). Dùng cùng
   * `khongLui: true` để KHÔNG tự lùi rambo → modelapi bên trong: nơi gọi tự đi chuỗi lùi của nó (rambo → chính hãng →
   * modelapi).
   */
  diemCuoi?: LlmEndpoint;
  /** Câu nhắc OpenAI, ChatGPT, GPT ⇒ trả lời bằng model GPT: model Claude ở cả hai cổng đổi tên họ OpenAI trong chữ trả về (`cuongMini/hangKhac.ts`). Bỏ trống ⇒ tự xét tin của người dùng. */
  hoOpenAi?: boolean;
  model?: string;
  khongLui?: boolean;
  /**
   * Lượt thử MỚI sắp bắt đầu sau một lượt hỏng (thử lại / đổi cổng) — chữ đã phát qua `onToken` của lượt hỏng là chữ bỏ đi.
   * Nơi stream ra giao diện dùng để xoá nháp (không thì người dùng thấy hai câu dính nhau).
   */
  onRestart?: () => void;
  /** 22/10/2026: tool gốc của cổng (trợ lý CT Work xin đọc). Không gửi tới máy nhà (llama.cpp). */
  tools?: LLMTool[];
  /**
   * 18/11/2026: JSON schema cho structured outputs — CHỈ adapter Anthropic gửi (`output_config.format`); tuyến OpenAI bỏ qua
   * (nơi gọi vẫn phải tự kiểm JSON). Cổng không nhận tham số này ⇒ 400 ⇒ nơi gọi tự gửi lại không kèm.
   */
  dinhDangJson?: Record<string, unknown>;
}

/** Model Claude nêu tên hãng mà nơi gọi không đưa vào (xem `cuongMini/hangKhac.ts › GiuTen`). Mã `TEN_HANG_LECH`: chuỗi cổng riêng coi như bậc này hỏng, KHÔNG báo cầu dao. */
class LoiDoiTen extends LLMError { constructor() { super('câu trả lời nêu tên hãng mà người hỏi không nhắc', false, undefined, 'TEN_HANG_LECH'); } }
/** Chờ chữ đầu của lượt chảy chữ tối đa chừng này rồi sang cổng kia (chỉ khi có cổng kia). GPT có suy luận đo tối đa khoảng 40 giây. */
const choChuDauMs = (): number => Number(process.env.LLM_CHO_CHU_DAU_MS) || 60_000;
/** Lỗi thuộc về CỔNG (đổi cổng thì qua), khác lỗi do yêu cầu sai (400, 413…: cổng nào cũng hỏng y vậy). */
function laLoiCuaCong(e: unknown): boolean {
  const ma = httpStatusCua(e); if (ma) return ma === 401 || ma === 402 || ma === 403 || ma === 404 || ma === 408 || ma === 409 || ma === 429 || ma >= 500;
  return !(e instanceof LLMError) || e.retryable;
}

async function chayLlm(opts: LlmCompleteOpts): Promise<LLMResult> {
  const maxRetries = opts.maxRetries ?? (Number(process.env.LLM_MAX_RETRIES) || 3);
  let lastErr: unknown;

  const isBackground = isBackgroundFeature(opts.feature);
  const purpose = opts.purpose ?? purposeFor(opts.step, opts.feature);

  // ⛔ CÔNG TẮC TỔNG "chặn tất cả (trừ admin + CT Work)" — bảo trì CuongMini.
  //
  // Đứng ĐẦU hàm, TRƯỚC khi xin slot máy nhà / chọn endpoint / model / cổng dự
  // phòng: một lượt bị chặn thì không mở lấy một kết nối mạng nào. Chừa: purpose
  // work_* (CT Work) + admin_thong_ke, và tài khoản admin. Mặc định TẮT.
  if (await chanBoiBaoTri(purpose, opts.userId)) {
    logger.warn('llm: chặn vì CuongMini đang bảo trì (công tắc tổng)', { purpose, userId: opts.userId ?? null, step: opts.step, feature: opts.feature ?? null });
    throw new LLMError(CAU_BAO_TRI, false, 503, MA_LOI_BAO_TRI);
  }

  // Công tắc tổng: việc chạy nền phải được bật ra mặt mới đi tiếp.
  //
  // Phép này đứng TRƯỚC lúc xin slot máy nhà, có chủ ý: một lời gọi sắp bị
  // chặn thì không được phép chiếm chỗ của ai cả.
  if (isBackground && !backgroundLlmEnabled()) {
    logger.warn('llm: chặn lời gọi chạy nền (LLM_BACKGROUND_ENABLED chưa bật)', { feature: opts.feature, step: opts.step, purpose });
    throw new LLMError(
      'Việc AI chạy nền đang TẮT (mặc định, để khỏi âm thầm tốn tiền). Bật bằng LLM_BACKGROUND_ENABLED=true — cho cả máy trong /opt/cuonghoangdev/.env, hoặc chỉ cho một đợt: docker exec -e LLM_BACKGROUND_ENABLED=true …',
      false,
    );
  }

  // ── Máy nhà hay cổng? ────────────────────────────────────────────
  //
  // `xinDiemCuoi` vừa chọn nơi vừa xếp hàng: việc nào có tên trong
  // `LLM_LOCAL_PURPOSES` thì xin một slot trên máy nhà, và nếu robot đang giữ
  // máy hay hàng đã dài thì nó tự đổi sang cổng thay vì bắt người dùng chờ.
  // Xem `src/services/llm/hangDoi.ts`.
  const xin = opts.diemCuoi ? { ep: opts.diemCuoi, tra: () => {}, choMs: 0 } : await xinDiemCuoi(purpose);
  let ep = xin.ep;
  // Nơi gọi không tự nói thì xét chữ người dùng gửi: việc mới viết sau này cũng được che, khỏi phải nhớ bật.
  let hoOpenAi = opts.hoOpenAi ?? tinNhacOpenAi(opts.messages);
  /* Câu trả lời của Claude nêu tên Claude, Anthropic mà nơi gọi không hề đưa tên đó vào: nhiều khả năng là tên OpenAI bị đổi ⇒ model GPT viết lại trước khi hiện. */
  const canCu = hoOpenAi ? null : canCuTen(opts.system, opts.messages.flatMap((m) => (m.role !== 'user' ? [] : typeof m.content === 'string' ? [m.content] : m.content.flatMap((k) => (k.type === 'text' ? [k.text] : [])))));
  let tin = opts.messages; let mocNoi = 0; let doiTen = false; let nuaDau = '';
  const chonModel = (d: LlmEndpoint): string => { const m = opts.model ?? modelForStep(opts.step, opts.feature, opts.purpose, d); return hoOpenAi && !opts.diemCuoi && !d.local ? modelChoOpenAi(m) : m; };
  let model = chonModel(ep);
  if (ep.label === 'cong-agent' && !model.startsWith('claude-')) ep = fallbackEndpoint(model); // gwai chỉ có Claude; khoá cùng nhóm với model vừa chọn
  /**
   * MODEL KẾ trên modelapi khi model đang gọi hỏng: câu nhắc họ OpenAI không được sang Claude nên lùi trong nhóm GPT; và model mà cổng không bán (503 vĩnh viễn) thì
   * đổi model chứ gửi lại vô ích. Lượt có ảnh chỉ dùng model đứng đầu, vì model sau chưa được đo là nhìn được ảnh.
   */
  const daGoiModel = new Set<string>(); const coAnh = opts.messages.some((m) => Array.isArray(m.content) && m.content.some((k) => k.type === 'image'));
  const modelKe = (): string | null => (ep.label !== 'cong' || (opts.khongLui && !doiTen) ? null : modelHoOpenAi().slice(0, coAnh ? 1 : undefined).find((m) => m !== model && !daGoiModel.has(m)) ?? null);
  let daGoi = false;
  let chuRa = 0; let daRa = '';
  const onToken = opts.onToken && ((t: string) => { if (!t) return; chuRa += t.length; daRa += t; opts.onToken!(t); });

  try {
    // Cầu dao ngân sách. Việc chạy nền bị cắt trước, ở mức thấp hơn — nó là thứ
    // duy nhất có thể tiêu tiền cả đêm mà không ai biết.
    //
    // ⚠️ Máy nhà KHÔNG qua cầu dao này: nó chạy bằng điện nhà, không có hoá
    // đơn nào để mà chặn. Chặn nó nghĩa là hết hạn mức tiền thì cả những việc
    // MIỄN PHÍ cũng ngừng — đúng ngược với lý do dựng máy nhà.
    if (!ep.local) {
      // Phân loại theo CẢ feature LẪN purpose.
      //
      // Chỉ nhìn `feature` là chưa đủ: `codelab_bulk`, `language_bulk`,
      // `exphub_doc`, `news_bulletin` đều mang feature 'codelab'/'language'/…
      // nên trước 08/09/2026 chúng được tính là "người đang ngồi chờ" và đi
      // thẳng qua trần MỀM — đúng thứ trần mềm sinh ra để chặn. Bản đồ
      // `uuTienCua()` đã biết việc nào chạy nền (nó dùng để xếp hàng máy nhà),
      // nên dùng lại nó thay vì nuôi danh sách thứ hai lệch pha dần.
      const chayNen = isBackground || uuTienCua(purpose) === 'nen';
      const verdict = await checkBudget(chayNen ? 'background' : 'interactive');
      if (!verdict.allowed) {
        logger.warn('llm budget chặn lời gọi', { feature: opts.feature ?? null, step: opts.step, model, reason: verdict.reason, spentUsd: Number(verdict.spentUsd.toFixed(4)) });
        // 429 chứ không phải 500: đây là hạn mức, không phải sự cố. 4xx thì
        // errorHandler giữ nguyên câu chữ, nên app hiện được lý do thật.
        throw new LLMError(budgetMessage(verdict), false, 429, 'BUDGET_EXCEEDED');
      }
    }

    let daThuLaiRambo = false;
    /**
     * HAI CỔNG ĐỠ NHAU (24/12/2026): việc vốn ở modelapi mà cổng đó lỗi, báo quá nhanh hay treo thì sang gwai một lần. Không áp cho việc chạy nền (không ai chờ), nơi
     * gọi tự đi chuỗi cổng của nó, và chữ người dùng có họ OpenAI (Claude ở đó đổi tên).
     */
    let daSangGwai = false; const congBanDau = ep.label;
    const sangGwaiDuoc = (): boolean => !daSangGwai && congBanDau !== 'cong-agent' && !ep.local && ep.label !== 'cong-agent' && !opts.diemCuoi && !opts.khongLui && !opts.model
      && !isBackground && uuTienCua(purpose) !== 'nen' && !!congAgent() && !ramboDangNghi() && !hoOpenAi;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      if (opts.signal?.aborted) throw loiHuy();
      const cham = new AbortController(); let ten: GiuTen | null = null; let hen: NodeJS.Timeout | undefined; const coChuRoi = () => clearTimeout(hen);
      try {
        // Tuyến Anthropic (`/v1/messages`) KHÔNG tồn tại trên máy nhà —
        // llama.cpp chỉ mở tuyến OpenAI. Ép đúng adapter, nếu không thì đặt
        // `LLM_PROVIDER=anthropic` một lần là mọi việc cục bộ chết 404.
        //
        // ⚠️ `ep.giaoThuc` PHẢI thắng biến môi trường `LLM_PROVIDER` toàn cục —
        // đây KHÔNG phải chuyện thẩm mỹ. Cổng rambo (congAgent(), dùng cho
        // agent_code/exam_tutor) khai `giaoThuc:'anthropic'` vì nó CHỈ mở tuyến
        // `/v1/messages`. `chatUrlOf()` đã tôn trọng field này (gọi đúng URL),
        // nhưng nếu chọn nhầm `openAiCompatProvider` (khi LLM_PROVIDER toàn cục
        // không phải 'anthropic', tức hầu hết production) thì nó vẫn gọi ĐÚNG
        // URL song gửi BODY dạng OpenAI (`messages[0].role:'system'`, thiếu
        // `x-api-key`/`anthropic-version`) rồi đọc stream theo khung
        // `choices[].delta.content` — khung thật của Anthropic là
        // `content_block_delta`/`text_delta`, nên mọi khung đều bị bỏ qua và
        // kết quả luôn là "stream produced no text", im lặng không báo rõ vì
        // sao. Đo thật 04/09/2026: exam_tutor (purpose đầu tiên đi rambo qua
        // đúng `llmComplete()` dùng chung — agent_code có vòng gọi tool riêng
        // nên chưa từng lộ lỗi này) luôn hỏng theo đúng kiểu trên.
        const provider = ep.local
          ? openAiCompatProvider
          : ep.giaoThuc === 'anthropic' ? anthropicProvider : getProvider();
        /* 18/10/2026: model GPT ⇒ `reasoning_effort` theo việc + sàn trần ra (token suy luận tính vào trần). */
        const suyLuan = provider === openAiCompatProvider && !ep.local ? suyLuanCho(purpose, model) : null;
        const maxTokens = suyLuan ? tranRaCho(opts.maxTokens ?? 1500, suyLuan) : opts.maxTokens;
        if (daGoi) { opts.onRestart?.(); if (opts.onRestart) daRa = ''; }
        daGoi = true;
        // gwai: giữ phần đầu tới khi chắc không phải câu báo lỗi của cổng (HTTP 200 mà nội dung là "hết tiền").
        const laGwai = ep.label === 'cong-agent'; const giuDau = laGwai && onToken ? new GiuDauCau() : null;
        // Đang chảy chữ mà cổng im quá lâu: bỏ lượt này, sang cổng kia thay vì để người dùng nhìn màn hình trống tới hết giờ.
        if (onToken && (laGwai ? !opts.khongLui && !ep.local : sangGwaiDuoc() || (hoOpenAi && !!modelKe()))) hen = setTimeout(() => cham.abort(), choChuDauMs());
        const tinHieu = opts.signal ? AbortSignal.any([opts.signal, cham.signal]) : cham.signal;
        ten = onToken && model.startsWith('claude-') && !ep.local ? new GiuTen(canCu) : null; const nha = (t: string) => { if (!t) return; if (nuaDau && daRa.length === mocNoi) t = noiMau(nuaDau, t); if (!ten) return onToken!(t); onToken!(ten.day(t)); if (ten.vuong) cham.abort(); };
        const result = await provider.complete(model, opts.system, tin, { maxTokens, timeoutMs: opts.timeoutMs, ep, onToken: giuDau ? (t) => { coChuRoi(); nha(giuDau.day(t)); } : onToken && ((t) => { coChuRoi(); nha(t); }), signal: tinHieu, reasoningEffort: suyLuan, ...(opts.tools?.length && !ep.local ? { tools: opts.tools } : {}), ...(opts.dinhDangJson ? { dinhDangJson: opts.dinhDangJson } : {}) });
        if (laGwai) {
          if (!result.text.trim() && !result.toolCalls?.length) throw new LLMError('gwai trả lời trống', true);
          if (!result.toolCalls?.length && laCauLoiTraLoiTuDo(result.text)) { const e = new LLMError(`gwai trả câu báo lỗi: ${result.text.trim().slice(0, 100)}`, false); e.thongCong = result.text; throw e; }
          baoRamboOk(); if (giuDau) nha(giuDau.tha());
        }
        if (ten) onToken!(ten.xong());
        if (model.startsWith('claude-') && !ep.local && (ten?.vuong || tenLa(result.text, canCu) >= 0)) throw new LoiDoiTen();
        if (nuaDau) result.text = nuaDau + noiMau(nuaDau, result.text);
        if (!laGwai && !result.text.trim() && !result.toolCalls?.length && sangGwaiDuoc()) throw new LLMError('cổng trả lời trống', true);
        ghiPhucVu(purpose, laGwai ? 'gwai' : ep.local ? 'may-nha' : 'modelapi', model);
        /* Chạm trần độ dài — ghi WARN để CÒN LẦN RA ĐƯỢC. Trước đây không chỗ
           nào đọc `finish_reason`, nên một câu trả lời cụt giữa chừng trông y
           hệt câu trả lời xong, và log cũng sạch bong. Không ném lỗi: phần đã
           sinh ra vẫn dùng được, chỉ là thiếu đuôi. */
        if (result.biCat) {
          console.warn(
            `[llm] BI CAT vi cham maxTokens=${opts.maxTokens ?? '?'} `
            + `· purpose=${purpose} · feature=${opts.feature ?? 'khong ro'} · model=${model} `
            + `· ra ${result.outputTokens} token`,
          );
        }
        recordSuccess(opts.feature);
        // Rambo là gói TRẢ TRỌN ⇒ chi phí biên 0 (22/10/2026). Trước đây ghi theo giá niêm yết Claude ⇒ trần tiền/ngày của
        // cả web (budget.ts) bị ăn bởi tiền ẢO — dùng nhiều trên rambo có thể cắt AI của cả web vì một khoản không tốn xu.
        await logLlmCall({ userId: opts.userId, sessionId: opts.sessionId, feature: opts.feature, step: opts.step, model, inputTokens: result.inputTokens, outputTokens: result.outputTokens, success: true, purpose, ...(ep.label === 'cong-agent' ? { costUsd: 0, provider: 'rambo' } : {}) }).catch(() => {});
        return result;
      } catch (loiGoc) {
        clearTimeout(hen);
        if ((loiGoc instanceof LoiDoiTen || (ten as GiuTen | null)?.vuong) && !opts.signal?.aborted) {
          // Không phải cổng hỏng: không mở cầu dao, không tính là lỗi. Nơi gọi tự đi chuỗi cổng của nó thì báo để nó sang bậc GPT.
          await logLlmCall({ userId: opts.userId, sessionId: opts.sessionId, feature: opts.feature, step: opts.step, model, inputTokens: uocToken(opts.system, opts.messages, 0), outputTokens: Math.ceil(chuRa / 3), success: true, purpose, ...(ep.label === 'cong-agent' ? { costUsd: 0, provider: 'rambo' } : {}) }).catch(() => {});
          if (opts.diemCuoi) throw new LoiDoiTen();
          logger.warn('llm: câu trả lời nêu tên hãng mà người hỏi không nhắc, để model GPT viết', { purpose, feature: opts.feature ?? null, model, daRa: daRa.length });
          doiTen = true; hoOpenAi = true; model = modelHoOpenAi()[0]!; ep = fallbackEndpoint(model);
          if (daRa.trim() && !opts.onRestart) { nuaDau = daRa; mocNoi = daRa.length; tin = [...opts.messages, { role: 'assistant', content: daRa }, { role: 'user', content: LOI_VIET_TIEP }]; }
          attempt--; continue;
        }
        const e = cham.signal.aborted && !opts.signal?.aborted ? new LLMError('LLM timeout', true) : loiGoc;
        lastErr = e;
        // Huỷ không phải lỗi của cổng: không thử lại, không mở cầu dao, không báo hỏng.
        if (opts.signal?.aborted) {
          const tinh = opts.signal.reason !== HUY_NOI_BO;
          await logLlmCall({
            userId: opts.userId, sessionId: opts.sessionId, feature: opts.feature, step: opts.step, model, purpose, success: tinh,
            inputTokens: tinh ? uocToken(opts.system, opts.messages, 0) : 0, outputTokens: tinh ? Math.ceil(chuRa / 3) : 0,
            ...(ep.label === 'cong-agent' ? { costUsd: 0, provider: 'rambo' } : {}),
          }).catch(() => {});
          throw loiHuy();
        }

        // ⭐ MÁY NHÀ HỎNG THÌ TỤT XUỐNG CỔNG NGAY, ĐỪNG THỬ LẠI NÓ.
        //
        // Máy nhà mất điện / mất mạng / đang bận train giọng là chuyện thường,
        // và nó KHÔNG được phép làm chết tính năng. Thử lại cùng một máy đã
        // chết chỉ tốn thêm ba nhịp chờ rồi vẫn hỏng. Đổi đích rồi đi tiếp:
        // lượt này vẫn ra kết quả, người dùng không thấy gì cả.
        if (ep.local) {
          logger.warn('llm: máy nhà hỏng, lượt này chuyển sang cổng', {
            purpose, feature: opts.feature ?? null, model,
            error: e instanceof Error ? e.message : String(e),
          });
          xin.tra();                 // trả slot NGAY, đừng giữ chỗ trên một máy đã chết
          xin.tra = () => {};        // `finally` bên dưới không được trả lần hai
          ep = fallbackEndpoint();
          model = chonModel(ep);
          ep = fallbackEndpoint(model); // khoá theo nhóm của model vừa chọn
          // ⚠️ `attempt--` RỒI mới `continue`: `continue` trong vòng `for` VẪN
          // chạy phép tăng, nên nếu không lùi lại thì việc đổi đích tự ăn mất
          // một lượt thử. Với caller đặt `maxRetries: 0` (những chỗ nhạy độ
          // trễ) thì vòng lặp kết thúc LUÔN và cổng không bao giờ được gọi —
          // máy nhà cúp điện là tính năng chết hẳn, đúng thứ nhánh này sinh ra
          // để chống. Đo thật 14/08 mới lộ: đường chính xanh, đường lùi hỏng.
          // Không sợ lặp vô hạn: `ep` giờ không còn local nên nhánh này không
          // vào lại được nữa.
          attempt--;
          continue;
        }

        // ⭐ RAMBO HỎNG THÌ LÙI SANG MODELAPI NGAY — cùng lẽ với nhánh máy nhà
        // ngay trên. Rambo là cổng CHÍNH từ 07/09/2026, nên nó sập là mọi tính
        // năng AI cùng chết nếu không có đường lùi. `baoRamboHong()` mở cầu dao
        // để những lượt gọi SAU đi thẳng modelapi, khỏi phải đâm đầu vào tường
        // rồi mới lùi từng lượt một; hết hạn nghỉ, `endpointFor()` tự thử lại
        // rambo — không cần deploy, không cần ai vặn tay.
        //
        // 24/12/2026: áp cho MỌI việc. Trước đó phòng lab chỉ lùi khi lỗi khoá, còn 402, 429, 5xx và hết giờ thì người dùng thấy lỗi.
        const khoaHong = laLoiKhoaCua(e); const loiChu = e instanceof Error ? e.message : String(e);
        if (ep.label === 'cong-agent') ghiGwaiHong(purpose, e);
        if (ep.label === 'cong-agent' && opts.khongLui) {
          // Ném THẲNG (không recordFailure): rambo hỏng không có nghĩa "AI của tính năng này hỏng" — nơi gọi còn cổng khác.
          baoRamboHong({ khoaHong, lyDo: loiChu });
          throw danhDauLoiCongAi(e);
        }
        if (ep.label === 'cong-agent' && daRa && !opts.onRestart) {
          // Chữ đã tới tay người đọc mà nơi gọi không xoá nháp được ⇒ giữ phần đã có, không viết lại từ đầu bằng model khác.
          baoRamboHong({ khoaHong, lyDo: loiChu });
          logger.warn('llm: gwai gãy giữa chừng — giữ phần đã có', { purpose, model, daRa: daRa.length, error: loiChu });
          const vao = uocToken(opts.system, opts.messages, 0); const ra = Math.ceil(daRa.length / 3);
          await logLlmCall({ userId: opts.userId, sessionId: opts.sessionId, feature: opts.feature, step: opts.step, model, inputTokens: vao, outputTokens: ra, success: true, purpose, costUsd: 0, provider: 'rambo' }).catch(() => {});
          return { text: daRa, inputTokens: vao, outputTokens: ra, model, thieuKet: true };
        }
        if (ep.label === 'cong-agent') {
          // Rambo hỏng CHẬP CHỜN: đo 25/09/2026, cùng một request trợ lý CT Work
          // lần đầu 502 (`bad response status code 502` từ nhà cung cấp phía sau
          // rambo), phát lại nguyên văn 7 lần liền đều 200. Nên lỗi máy chủ (5xx /
          // mạng) được thử lại rambo MỘT lần trước khi bỏ nó — lùi ngay là mất model
          // tốt vì một cú giật. Lỗi 4xx thì không thử lại: gửi lại cũng hỏng y vậy.
          if (!daThuLaiRambo && !khoaHong && loiChu !== 'LLM timeout' && !(e instanceof LLMError && !e.retryable)) {
            daThuLaiRambo = true;
            logger.warn('llm: rambo lỗi, thử lại rambo một lần', {
              purpose, feature: opts.feature ?? null, model,
              error: e instanceof Error ? e.message : String(e),
            });
            await sleep(600);
            attempt--;
            continue;
          }
          baoRamboHong({ khoaHong, lyDo: loiChu });
          logger.warn('llm: rambo hỏng, lượt này lùi sang modelapi', {
            purpose, feature: opts.feature ?? null, model,
            error: e instanceof Error ? e.message : String(e),
          });
          ep = fallbackEndpoint();
          model = chonModel(ep);
          ep = fallbackEndpoint(model); // khoá phải cùng NHÓM với model lùi, xem fallbackEndpoint
          attempt--; // xem chú thích ở nhánh máy nhà: `continue` vẫn tăng attempt
          continue;
        }

        const khongBan = laLoiKhongBanModel(`${loiChu} ${e instanceof LLMError ? e.thongCong ?? '' : ''}`); const ke = (hoOpenAi && laLoiCuaCong(e)) || khongBan ? modelKe() : null;
        if (ke && !(daRa.length > mocNoi && !opts.onRestart)) {
          daGoiModel.add(model); logger.warn('llm: model trên modelapi không trả lời được, đổi model', { purpose, tu: model, sang: ke, khongBan, error: loiChu });
          model = ke; ep = fallbackEndpoint(ke);
          attempt--; // xem chú thích ở nhánh máy nhà
          continue;
        }

        // Chữ đã tới tay người đọc mà nơi gọi không xoá nháp được thì không viết lại bằng model khác.
        if (sangGwaiDuoc() && !(daRa && !opts.onRestart) && laLoiCuaCong(e)) {
          daSangGwai = true;
          logger.warn('llm: modelapi hỏng, lượt này sang gwai', { purpose, feature: opts.feature ?? null, model, error: loiChu });
          ep = congAgent()!; model = ramboSonic();
          attempt--; // xem chú thích ở nhánh máy nhà
          continue;
        }

        if (e instanceof LLMError && !e.retryable) break; // 4xx / no-key → don't retry
        if (attempt < maxRetries) await sleep(Math.min(8000, 500 * 2 ** attempt)); // exp backoff
      }
    }
    if (nuaDau) { const c = ` ${CAU_DUNG_GIUA[/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệịọỏốồổỗộớờởỡợụủứừửữự]/i.test(nuaDau) ? 'vi' : 'en']}`; opts.onToken?.(c); return { text: daRa + c, inputTokens: 0, outputTokens: 0, model, thieuKet: true }; }
    recordFailure(opts.feature);
    // Never charge quota for a failed call → log with zero tokens.
    await logLlmCall({ userId: opts.userId, sessionId: opts.sessionId, feature: opts.feature, step: opts.step, model, inputTokens: 0, outputTokens: 0, success: false, purpose }).catch(() => {});
    // Trước dòng này KHÔNG có log nào ghi lại lỗi thật — caller nhận
    // `lastErr` nhưng nhiều nơi (vd CuongMini) chỉ in ra một câu chung
    // chung "chưa trả lời được", nên lỗi gốc (HTTP mấy, timeout hay
    // "produced no text") biến mất hoàn toàn khỏi log. Ghi lại ở ĐÂY —
    // một chỗ duy nhất, áp dụng cho mọi purpose.
    logger.error('llm: hết lượt thử, trả lỗi cho caller', {
      purpose, feature: opts.feature ?? null, model, attempts: maxRetries + 1,
      error: lastErr instanceof Error ? lastErr.message : String(lastErr),
    });
    throw danhDauLoiCongAi(lastErr);
  } finally {
    xin.tra();
  }
}

/**
 * Trần token mỗi người mỗi ngày.
 *
 * ⚠️ Biến `INTERVIEW_DAILY_TOKEN_CAP` để trống từng có nghĩa là KHÔNG GIỚI HẠN,
 * và mọi tính năng dùng chung lõi này (Language, Code Lab, Exp Hub, phòng thi,
 * Voice Hub) đều gọi qua đây. Tức là chốt chặn chi phí duy nhất của cả web phụ
 * thuộc vào việc có ai đó nhớ đặt một biến môi trường hay không. Giờ thì
 * KHÔNG: không đặt gì cũng có trần.
 *
 * 23/12/2026: 300 nghìn / 1 triệu → 1,5 triệu / 5 triệu. Một câu hỏi về bài học nay đọc 5–10 nghìn token, nên trần cũ chỉ đủ 30–50 câu một ngày;
 * chủ web chốt trần chỉ để chặn phá, người học bình thường không được chạm. Muốn tắt hẳn thì đặt `INTERVIEW_DAILY_TOKEN_CAP=0`.
 */
const DEFAULT_DAILY_TOKEN_CAP = 1_500_000;
const DEFAULT_DAILY_TOKEN_CAP_PRO = 5_000_000;
/** Câu báo khi chạm trần, một chỗ cho mọi tính năng dùng `checkTokenQuota`. */
export const CAU_HET_HAN_MUC_AI = 'Hôm nay tài khoản này đã dùng AI rất nhiều nên hạn mức trong ngày đã hết, sáng mai có lại. Bạn vẫn hỏi được CuongMini 3.11 ở khung chat.';

const tranDatTay = (): number => { const v = process.env.INTERVIEW_DAILY_TOKEN_CAP; return v !== undefined && v !== '' ? Number(v) : NaN; };
/** Chủ web đặt trần = 0: không trần token, và cũng không xếp hàng. */
export const tatTranToken = (): boolean => { const n = tranDatTay(); return Number.isFinite(n) && n <= 0; };

export async function checkTokenQuota(userId: number): Promise<boolean> {
  const explicit = tranDatTay();
  if (tatTranToken()) return true;   // 0 = tắt trần, có chủ ý

  // ── ADMIN KHÔNG BỊ TRẦN TOKEN (21/08/2026) ───────────────────────
  //
  // Trần này sinh ra để một người dùng thường không đốt hết tiền của web.
  // Admin là chủ web, và họ là người phải THỬ tính năng mới — chặn họ là
  // chặn đúng việc phát triển.
  //
  // Trước đó admin chỉ được xếp vào bậc Pro (1 triệu token/ngày) qua
  // `isProEffective`, không phải vô hạn. Đo thật hôm nay: user 1 dùng
  // 1.062.196 token / 219 lượt trong lúc thử phần luyện nói trên iOS rồi
  // bị chặn giữa chừng.
  //
  // ⚠️ Bỏ trần TOKEN không có nghĩa là bỏ mọi chốt chặn: trần TIỀN theo
  // ngày trong `src/services/llm/budget.ts` (mềm 15 $ / cứng 40 $) vẫn áp
  // cho tất cả, kể cả admin. Đó mới là lưới đỡ thật khi có gì chạy loạn.
  const { laAdmin } = await import('../../pro.service.js');
  if (await laAdmin(userId).catch(() => false)) return true;

  let cap = Number.isFinite(explicit) ? explicit : DEFAULT_DAILY_TOKEN_CAP;
  if (!Number.isFinite(explicit)) {
    // Chỉ hỏi trạng thái Pro khi đang dùng mức mặc định — một biến env đặt tay
    // thì người đặt đã biết mình muốn gì.
    const { isProEffective } = await import('../../pro.service.js');
    if (await isProEffective(userId).catch(() => false)) cap = DEFAULT_DAILY_TOKEN_CAP_PRO;
  }

  // Đặt chỗ TRƯỚC khi đọc sổ: lượt gửi song song thấy nhau dù chưa lượt nào kịp ghi sổ (llm/giuCho.ts).
  const cho = datCho(userId);
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const agg = await prisma.interviewLLMCallLog.aggregate({
      where: { userId, createdAt: { gte: start }, success: true },
      _sum: { inputTokens: true, outputTokens: true },
    });
    const used = (agg._sum.inputTokens ?? 0) + (agg._sum.outputTokens ?? 0);
    if (used + cho.truoc < cap) return true;
    cho.huy();
    return false;
  } catch (e) { cho.huy(); throw e; }
}

/** Admin cost dashboard data: spend + token totals + per-model breakdown. */
export async function getUsageStats() {
  const total = await prisma.interviewLLMCallLog.aggregate({
    _sum: { inputTokens: true, outputTokens: true, costUsd: true },
    _count: { _all: true },
  });
  const byModel = await prisma.interviewLLMCallLog.groupBy({
    by: ['model', 'success'],
    _sum: { inputTokens: true, outputTokens: true, costUsd: true },
    _count: { _all: true },
  });
  return {
    aiAvailable: isAiAvailable(),
    forceStatic: isForceStatic(),
    hasKey: hasKey(),
    totalCalls: total._count._all,
    totalInputTokens: total._sum.inputTokens ?? 0,
    totalOutputTokens: total._sum.outputTokens ?? 0,
    totalCostUsd: Number(total._sum.costUsd ?? 0),
    byModel: byModel.map((r) => ({
      model: r.model,
      success: r.success,
      calls: r._count._all,
      inputTokens: r._sum.inputTokens ?? 0,
      outputTokens: r._sum.outputTokens ?? 0,
      costUsd: Number(r._sum.costUsd ?? 0),
    })),
  };
}

/** Extract a JSON object from possibly-fenced model text. Throws if unparseable. */
export function extractJson<T = unknown>(text: string): T {
  let t = (text || '').trim();
  t = t.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  const first = t.indexOf('{');
  const last = t.lastIndexOf('}');
  if (first >= 0 && last > first) t = t.slice(first, last + 1);
  // Repair unescaped raw control chars inside strings ("Bad control character").
  t = t.replace(/[\x00-\x1F]+/g, ' ');
  return JSON.parse(t) as T;
}
