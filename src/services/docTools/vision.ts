/**
 * Một lời gọi model CÓ ẢNH, cho nhóm công cụ tài liệu.
 * ─────────────────────────────────────────────────────────────────────────
 * Vì sao không dùng `llmComplete` của interview/llm: hàm đó nhận `content` là
 * CHUỖI, không có đường nào nhét khối ảnh vào. Nên ở đây gọi thẳng tuyến
 * OpenAI của cổng (`/v1/chat/completions`, khối `image_url`) — đúng cái đã đo
 * chạy thật ngày 13/08 — nhưng vẫn đi qua đủ ba chốt chặn chung của cả web:
 * cầu dao ngân sách, trần token mỗi người mỗi ngày, và ghi log chi phí.
 *
 * Điểm cuối lấy từ `endpointFor('doc_ocr')`. Việc này nằm trong
 * `VISION_PURPOSES` nên gateway KHÔNG bao giờ đẩy nó về máy nhà — model ở đó
 * không có mắt và sẽ bịa trơn tru thay vì báo lỗi.
 */
import { danhDauLoiCongAi } from '../llm/loiCongAi.js';
import { prisma } from '../../config/database.js';
import { logger } from '../../utils/logger.js';
import { budgetMessage, checkBudget } from '../llm/budget.js';
import { chatUrlOf, congAgent, costUsd, endpointFor, modelFor, ramboDangNghi, ramboSonic, type LlmPurpose } from '../llm/gateway.js';
import { checkTokenQuota, llmComplete, tatTranToken } from '../interview/llm/index.js';
import { nhacOpenAi } from '../cuongMini/hangKhac.js';
import { batDauLuot, laAdminMien, uocToken } from '../llm/giuCho.js';
import { BadRequestError } from '../../middleware/errorHandler.js';

export interface VisionImage {
  /** base64 THUẦN, không kèm tiền tố `data:` */
  data: string;
  mediaType: string;
}

export interface VisionResult {
  text: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
}

const TIMEOUT_MS = Number(process.env.DOCTOOL_TIMEOUT_MS) || 120_000;

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/**
 * Gọi một lượt. Ném lỗi khi hỏng hẳn — người gọi quyết định báo gì cho người
 * dùng; ở tính năng này KHÔNG có đường lùi "trả về đại một kết quả", vì một
 * bản chép sai lặng lẽ còn tệ hơn một thông báo lỗi.
 */
export async function visionComplete(opts: VisionOpts): Promise<VisionResult> {
  const verdict = await checkBudget('interactive');
  if (!verdict.allowed) throw new BadRequestError(budgetMessage(verdict));

  if (opts.userId && !(await checkTokenQuota(opts.userId))) {
    throw new BadRequestError('Bạn đã dùng hết hạn mức AI hôm nay. Thử lại vào ngày mai nhé.');
  }
  if (!opts.userId) return goiAnh(opts);
  // Giữ chỗ hạn mức suốt lúc đọc ảnh, vì lượt này thường lâu hơn 15 giây của chỗ tạm. CT Work có luật chống spam riêng, không xếp hàng.
  const nha = await batDauLuot(opts.userId, uocToken(opts.system, [{ content: opts.userText }, { content: opts.images }], opts.maxTokens ?? 4000), {
    gioiHan: !tatTranToken() && opts.feature !== 'work', mien: laAdminMien(opts.userId),
  }).catch((e: unknown) => { throw new BadRequestError((e as Error).message); });
  try { return await goiAnh(opts); } finally { nha(); }
}

interface VisionOpts {
  system: string;
  userText: string;
  images: VisionImage[];
  maxTokens?: number;
  userId?: number | null;
  maxRetries?: number;
  /** Việc (bảng model trong gateway). Mặc định `doc_ocr`. Phải là việc CÓ MẮT
   *  và chỉ nói giao thức OpenAI — tức nằm trong cả `VISION_PURPOSES` lẫn
   *  `VIEC_CHI_OPENAI`, không thì bị đẩy sang cổng/máy không đọc được body này. */
  purpose?: Extract<LlmPurpose, 'doc_ocr' | 'vo_viet_lai' | 'study_verify'>;
  /** Nhãn tính tiền trong `interviewLLMCallLog.feature`. Mặc định `doctool`. */
  feature?: string;
  /** Trần thời gian MỘT lượt (ms). Mặc định `DOCTOOL_TIMEOUT_MS` / 120 giây. */
  timeoutMs?: number;
}

async function goiAnh(opts: VisionOpts): Promise<VisionResult> {
  const purpose = opts.purpose ?? 'doc_ocr';
  const ep = endpointFor(purpose);
  if (!ep.key) throw new BadRequestError('Chưa cấu hình khoá cổng LLM (LLM_GATEWAY_API_KEY).');
  const model = modelFor(purpose, ep);
  const timeoutMs = opts.timeoutMs ?? TIMEOUT_MS;
  const maxRetries = opts.maxRetries ?? 2;

  let lastErr: unknown;
  for (let lan = 0; lan <= maxRetries; lan++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(chatUrlOf(ep), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ep.key}` },
        signal: ctrl.signal,
        body: JSON.stringify({
          model,
          max_tokens: opts.maxTokens ?? 4000,
          messages: [
            { role: 'system', content: opts.system },
            {
              role: 'user',
              content: [
                ...opts.images.map((img) => ({
                  type: 'image_url' as const,
                  image_url: { url: `data:${img.mediaType};base64,${img.data}` },
                })),
                { type: 'text' as const, text: opts.userText },
              ],
            },
          ],
        }),
      });

      if (!res.ok) {
        const body = await res.text().catch(() => '');
        const retryable = res.status === 429 || res.status >= 500;
        if (!retryable || lan === maxRetries) {
          throw new Error(`cổng LLM trả HTTP ${res.status}: ${body.slice(0, 200)}`);
        }
        lastErr = new Error(`HTTP ${res.status}`);
        await sleep(Math.min(8000, 800 * 2 ** lan));
        continue;
      }

      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
        usage?: { prompt_tokens?: number; completion_tokens?: number };
      };
      const text = json.choices?.[0]?.message?.content ?? '';
      const inputTokens = json.usage?.prompt_tokens ?? 0;
      const outputTokens = json.usage?.completion_tokens ?? 0;
      const tien = costUsd(model, inputTokens, outputTokens);

      await ghiLog({ userId: opts.userId, model, inputTokens, outputTokens, success: true, feature: opts.feature });

      // Trả về rỗng mà không báo lỗi là kiểu hỏng khó thấy nhất: người dùng
      // nhận một trang trắng và tưởng ảnh của mình có vấn đề.
      if (!text.trim()) throw new Error('cổng LLM trả về nội dung rỗng');

      return { text, model, inputTokens, outputTokens, costUsd: tien };
    } catch (e) {
      lastErr = e;
      const aborted = (e as Error).name === 'AbortError';
      if (lan < maxRetries && aborted) {
        await sleep(500);
        continue;
      }
      if (lan >= maxRetries) break;
      if (!(e instanceof Error) || !e.message.startsWith('HTTP')) break;
    } finally {
      clearTimeout(timer);
    }
  }

  /* 24/12/2026: modelapi hỏng ⇒ nhờ gwai đọc một lần. Claude ở đó đổi tên họ OpenAI trong chữ trả về, mà ở đây không biết trước ảnh viết gì ⇒ kết quả có nhắc OpenAI hay Claude
     thì bỏ, thà báo lỗi còn hơn một bản chép sai lặng lẽ. */
  const gwai = congAgent();
  if (gwai && !ramboDangNghi() && !nhacOpenAi(opts.userText)) try {
    const r = await llmComplete({
      step: 'generation', purpose, system: opts.system, maxTokens: opts.maxTokens ?? 4000, timeoutMs, maxRetries: 0, diemCuoi: gwai, model: ramboSonic(), khongLui: true, userId: null,
      messages: [{ role: 'user', content: [...opts.images.map((img) => ({ type: 'image' as const, source: { type: 'base64' as const, media_type: img.mediaType, data: img.data } })), { type: 'text' as const, text: opts.userText }] }],
    });
    if (r.text.trim() && !r.biCat && !/claude|anthropic/i.test(r.text) && !nhacOpenAi(r.text)) {
      await ghiLog({ userId: opts.userId, model: r.model, inputTokens: r.inputTokens, outputTokens: r.outputTokens, success: true, feature: opts.feature });
      return { text: r.text, model: r.model, inputTokens: r.inputTokens, outputTokens: r.outputTokens, costUsd: 0 };
    }
  } catch (e) { logger.warn('docTools: gwai cũng không đọc được ảnh', { error: e instanceof Error ? e.message : String(e) }); }

  await ghiLog({ userId: opts.userId, model, inputTokens: 0, outputTokens: 0, success: false, feature: opts.feature });
  logger.warn('docTools: lời gọi có ảnh thất bại', { model, error: lastErr instanceof Error ? lastErr.message : String(lastErr) });
  throw danhDauLoiCongAi(lastErr instanceof Error ? lastErr : new Error('Gọi model thất bại'));
}

/** Lượt hỏng ghi 0 token — không bao giờ tính tiền một lời gọi không ra kết quả. */
async function ghiLog(d: {
  userId?: number | null;
  model: string;
  inputTokens: number;
  outputTokens: number;
  success: boolean;
  feature?: string;
}): Promise<void> {
  await prisma.interviewLLMCallLog
    .create({
      data: {
        userId: d.userId ?? null,
        feature: d.feature ?? 'doctool',
        step: 'generation',
        provider: 'openai_compatible',
        model: d.model,
        inputTokens: d.inputTokens,
        outputTokens: d.outputTokens,
        costUsd: costUsd(d.model, d.inputTokens, d.outputTokens),
        success: d.success,
      },
    })
    .catch(() => {});
}
