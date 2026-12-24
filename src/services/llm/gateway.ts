/**
 * CỔNG LLM DUY NHẤT CỦA CẢ WEB — modelapi.vn (phần mềm New API).
 * ─────────────────────────────────────────────────────────────────────
 * Trước file này mỗi module tự tìm đường ra Internet: Interview và AI
 * Chat gọi `LLM_BASE_URL` (cổng Rambo — ĐÃ HẾT HẠN), CV Builder gọi
 * `OPENAI_COMPAT_*`, robot Maker Lab gọi một biến thứ ba. Đổi nhà cung
 * cấp có nghĩa là đi sửa sáu chỗ và bỏ sót ba.
 *
 * Từ đây: MỘT khoá, MỘT base URL, MỘT bảng model, MỘT bảng giá.
 *
 * Cổng chạy New API nên nó mở đồng thời nhiều tuyến (đã dò 11/08/2026,
 * không khoá → 401 chứ không 404, tức tuyến có thật):
 *   POST /v1/chat/completions   tuyến OpenAI      → dùng cho hầu hết
 *   POST /v1/messages           tuyến Anthropic   → dùng cho AI Chat
 *                                                   (ảnh + PDF + stream)
 *   POST /v1/responses          tuyến OpenAI mới  → chưa dùng
 *
 * Khoá lấy từ `LLM_GATEWAY_API_KEY`, và nếu trống thì `OPENAI_COMPAT_API_KEY`
 * — biến mà CV Builder / Jobs AI / robot đã cấu hình sẵn trên VPS. Nghĩa là
 * KHÔNG cần thêm secret nào để phần còn lại của web đi qua cổng mới.
 *
 * ⚠️ `ANTHROPIC_API_KEY` + `LLM_BASE_URL` là dấu vết cổng Rambo đã chết. Còn
 * đọc chúng ở đây chỉ để một VPS chưa kịp đổi biến vẫn chạy, KHÔNG phải vì
 * chúng còn đúng. Thấy model tên `rb-*` là biết đang nhìn vào đường đã chết.
 */

import { logger } from '../../utils/logger.js';
import { laLoiTienHoacKhoa } from './cauLoiCong.js';
import { xinSlot, type MucUuTien } from './hangDoi.js';

// ─── Địa chỉ + khoá ────────────────────────────────────────────────

/**
 * Gốc của cổng, KHÔNG kèm `/v1` (các hàm bên dưới tự ghép).
 *
 * Chấp nhận cả hai cách viết trong env vì hai module cũ ghi khác nhau:
 * `https://modelapi.vn` và `https://modelapi.vn/v1` đều ra cùng một gốc.
 */
export function gatewayRoot(): string {
  const raw =
    process.env.LLM_GATEWAY_BASE_URL ||
    process.env.OPENAI_COMPAT_BASE_URL ||
    process.env.LLM_BASE_URL ||
    'https://modelapi.vn';
  return raw.replace(/\/+$/, '').replace(/\/v1$/, '');
}

/** Khoá của cổng. Một khoá cho mọi tính năng. */
export function gatewayKey(): string | undefined {
  return (
    process.env.LLM_GATEWAY_API_KEY ||
    process.env.OPENAI_COMPAT_API_KEY ||
    process.env.ANTHROPIC_API_KEY ||
    undefined
  );
}

/**
 * Khoá ĐÚNG NHÓM cho một model.
 *
 * ⚠️ MỘT KHOÁ CHỈ THUỘC MỘT NHÓM. Đo thật 18/08/2026: khoá đang ở nhóm
 * `claude` gọi `grok-4.6` trả `503 No available channel for model grok-4.6
 * under group claude`. Nên muốn dùng model của nhóm khác thì phải có khoá
 * riêng của nhóm đó — không có cách nào lách bằng tham số.
 *
 * Chọn khoá theo TIỀN TỐ TÊN MODEL, vì tên model là thứ duy nhất nơi gọi nào
 * cũng biết. Thiếu khoá của nhóm ⇒ rơi về khoá mặc định, và người dùng sẽ thấy
 * đúng lỗi 503 nói rõ nhóm nào thiếu kênh — dễ lần ra hơn nhiều so với một lỗi
 * chung chung.
 *
 * Thêm nhóm mới: đặt biến `LLM_GATEWAY_API_KEY_<TIỀN TỐ VIẾT HOA>`.
 */
export function gatewayKeyFor(model: string | undefined): string | undefined {
  const tienTo = nhomCua(model);
  if (!tienTo) return gatewayKey();
  const rieng = process.env[`LLM_GATEWAY_API_KEY_${tienTo}`]?.trim();
  return rieng || gatewayKey();
}

/** Nhóm của một model = tiền tố tên nó, viết hoa. `gpt-5.6-sol` → `GPT`. */
function nhomCua(model: string | undefined): string {
  return (model ?? '').split(/[-.]/)[0]?.toUpperCase() ?? '';
}

/**
 * Nhóm mà KHOÁ MẶC ĐỊNH phục vụ. Cổng không nói ra điều này ở đâu cả — nhìn
 * chuỗi khoá thì hai nhóm giống hệt nhau — nên nó phải được KHAI, không đoán.
 * Mặc định `CLAUDE` vì đó là nhóm của khoá đang chạy trên production.
 */
function nhomMacDinh(): string {
  return (process.env.LLM_GATEWAY_GROUP?.trim() || 'claude').toUpperCase();
}

/**
 * MODEL LÙI khi nhóm của model chính chưa được cắm khoá.
 *
 * ⚠️ Đây là lưới đỡ CHO MỘT LỖI RẤT DỄ XẢY RA, không phải phòng xa. Bản đồ
 * `PURPOSE_MODEL` sống trong mã và đi theo mỗi lần deploy; còn khoá thì sống
 * trong `/opt/cuonghoangdev/.env` trên VPS và phải người thêm bằng tay. Hai
 * thứ đó lệch nhịp nhau chỉ một lần là chín tính năng cùng trả `503 No
 * available channel` — mà 503 nghe như "cổng đang bận", nên sẽ có người ngồi
 * chờ nó tự khỏi.
 *
 * Lùi về Claude vì đó là nhóm của khoá mặc định trên production. Kèm giá đo
 * thật 18/08 để thấy cái giá của việc quên: mỗi dòng dưới đây là một việc đang
 * chạy đắt hơn dự tính.
 */
const MODEL_LUI: Record<string, string> = {
  'gpt-5.4-mini': 'claude-sonnet-4-6',   // 0,116 → 0,597 (đắt gấp 5,1)
  'gpt-5.6-terra': 'claude-sonnet-4-6',  // 0,484 → 0,597
  'gpt-5.5': 'claude-sonnet-5',          // 1,144 → 0,801 (rẻ đi, nhưng vẫn là lùi)
  'gpt-5.6-sol': 'claude-opus-4-8',      // 1,222 → 2,003 (đắt gấp 1,6)
  'gpt-6-sol': 'claude-opus-4-8',
  'gpt-6.1-terra': 'claude-haiku-5-5',   // chat miễn phí: lùi về đúng model chính của nó
  'gpt-6-luna': 'claude-sonnet-4-6',     // 10/11/2026: bulk/nền chạy luna ⇒ cần lùi khi thiếu khoá GPT (không thì 503)
};

/** Đã cắm khoá cho nhóm của model này chưa. */
export function goiDuocModel(model: string): boolean {
  const nhom = nhomCua(model);
  if (!nhom || nhom === nhomMacDinh()) return !!gatewayKey();
  return !!process.env[`LLM_GATEWAY_API_KEY_${nhom}`]?.trim();
}

/**
 * Model thật sự gọi được. Trả về chính nó nếu nhóm đã có khoá; nếu chưa thì
 * trả về model lùi và KÊU TO MỘT LẦN — im lặng ở đây là để người ta phát hiện
 * ra qua hoá đơn.
 */
const daKeu = new Set<string>();
export function modelGoiDuoc(model: string): string {
  if (goiDuocModel(model)) return model;
  const lui = MODEL_LUI[model];
  if (!daKeu.has(model)) {
    daKeu.add(model);
    logger.warn(
      lui
        ? `[llm] chưa có LLM_GATEWAY_API_KEY_${nhomCua(model)} ⇒ "${model}" tạm chạy bằng "${lui}". Thêm khoá vào .env của VPS rồi khởi động lại backend.`
        : `[llm] chưa có LLM_GATEWAY_API_KEY_${nhomCua(model)} và "${model}" không có model lùi — việc dùng nó sẽ trả 503.`,
    );
  }
  return lui ?? model;
}

/** Có đủ khoá để gọi không. Thiếu khoá ⇒ mọi module tự hạ xuống chế độ tĩnh. */
export function gatewayConfigured(): boolean {
  return !!gatewayKey();
}

/** `POST` tuyến OpenAI — dùng cho gần như mọi lời gọi. */
export function chatCompletionsUrl(): string {
  return `${gatewayRoot()}/v1/chat/completions`;
}

/** `POST` tuyến Anthropic — giữ nguyên khối ảnh/PDF mà tuyến OpenAI không có. */
export function messagesUrl(): string {
  return `${gatewayRoot()}/v1/messages`;
}

// ─── Danh mục model ────────────────────────────────────────────────

export type ModelVendor = 'openai' | 'anthropic' | 'deepseek' | 'xai' | 'other';

export interface ModelInfo {
  vendor: ModelVendor;
  /** $ / 1 triệu token vào. */
  in: number;
  /** $ / 1 triệu token ra. */
  out: number;
  /** Đọc được ảnh trong lượt hỏi. */
  vision: boolean;
  /** Một dòng mô tả để người sau biết chọn gì. */
  note: string;
}

/**
 * Model trên cổng.
 *
 * ⚠️⚠️ TRANG RANKINGS NÓI DỐI VỀ CÁI BẠN MUA ĐƯỢC. Nó liệt kê model của
 * TOÀN cổng — gồm cả những model thuộc nhóm (group) khác. Khoá của web này,
 * đo thật ngày 11/08/2026 bằng `GET /v1/models`, chỉ có TÁM:
 *
 *     gpt-5.6-sol · gpt-5.6-terra · gpt-5.5 · gpt-5.4 · gpt-5.4-mini
 *     codex-auto-review · gpt-image-2 · gpt-image-1.5
 *
 * KHÔNG có model Claude nào. Gọi `claude-sonnet-5` trả về
 * `HTTP 503 "No available channel for model … under group default"` — một
 * lỗi 503 nghe như cổng đang bận, nhưng nó vĩnh viễn cho tới khi có người
 * mở kênh Anthropic trong Console. Đừng đọc Rankings rồi tin; chạy
 * `npm run llm:check` — nó đối chiếu bảng này với `/v1/models` và kêu ngay.
 *
 * Các mục `claude-*` / `deepseek` / `grok` giữ lại CHỈ để tính giá cho đúng
 * nếu sau này mở kênh; chúng không được dùng trong `PURPOSE_MODEL`.
 *
 * ⚠️ GIÁ Ở ĐÂY LÀ ƯỚC LƯỢNG theo bảng giá gốc của từng nhà. Cổng gộp bán
 * theo bảng riêng của nó và trang giá thì khoá sau đăng nhập
 * (`/api/pricing` trả "pricing is disabled"), nên `costUsd` chỉ để so sánh
 * tương đối giữa các tính năng — đừng đọc nó như hoá đơn. Muốn số đúng thì
 * đặt `LLM_PRICE_OVERRIDES` (JSON: {"model":{"in":1,"out":5}}) lấy từ
 * Console của cổng.
 */
export const MODEL_CATALOG: Record<string, ModelInfo> = {
  // ── OpenAI — TÁM model khoá này thật sự mua được (đo 11/08/2026) ──
  // Độ trễ trong ghi chú là thời gian thật cho một lượt 10 token vào / 5 ra.
  /* 27/09/2026 — gpt-6-sol THAY gpt-5.6-sol ở mọi chỗ. Đo cùng bộ việc (đọc CV
     ra JSON, chấm CV không bịa số, suy luận, chép đề toán có vectơ từ ảnh):
     đúng NGANG NHAU từng việc, sổ cổng trừ ~4 lần ít hơn (0,91 vs 3,73 phần
     chữ; 0,81 vs 3,12 phần ảnh), nhanh ~3–6 lần. Giá niêm yết: vào như nhau,
     ra 9 vs 27. Trên vòng lặp AI Code: 16,4 vs 66,9 cho cùng một việc. */
  'gpt-6-sol': { vendor: 'openai', in: 1.25, out: 3.3, vision: true, note: 'Mạnh + ĐỌC ẢNH ĐÚNG (chép đề toán có vectơ chuẩn). Thay 5.6-sol từ 27/09: rẻ ~4×, nhanh ~3×' },
  'gpt-6-astra': { vendor: 'openai', in: 2.5, out: 16.5, vision: true, note: 'Đắt nhất nhóm GPT; trên vòng lặp AI Code tốn gấp 6 lần 6-sol mà không hơn' },
  'gpt-5.6-sol': { vendor: 'openai', in: 1.25, out: 10, vision: true, note: 'Thế hệ trước — đã thay bằng gpt-6-sol (27/09/2026)' },
  'gpt-5.5': { vendor: 'openai', in: 1.25, out: 10, vision: true, note: 'Mạnh, nhanh hơn sol (~2,4s). Ngựa thồ cho việc tương tác' },
  'gpt-5.6-terra': { vendor: 'openai', in: 0.6, out: 4, vision: true, note: 'Rẻ hơn, chậm (~4,2s). Việc chạy nền' },
  'gpt-5.4': { vendor: 'openai', in: 1, out: 8, vision: true, note: 'Thế hệ trước (~1,4s)' },
  'gpt-5.4-mini': { vendor: 'openai', in: 0.15, out: 0.6, vision: true, note: 'Rẻ + nhanh nhất (~1,3s). Việc máy đọc' },
  'codex-auto-review': { vendor: 'openai', in: 1.25, out: 10, vision: false, note: 'Chuyên rà code; chậm nhất (~6,7s). Chưa dùng ở đâu' },
  'gpt-image-2': { vendor: 'openai', in: 0, out: 0, vision: true, note: 'Sinh ảnh — không phải model chat' },
  'gpt-image-1.5': { vendor: 'openai', in: 0, out: 0, vision: true, note: 'Sinh ảnh — không phải model chat' },
  // ── Dưới đây KHÔNG có trong nhóm của khoá hiện tại (503). Giữ để tính giá
  //    đúng nếu sau này mở kênh, và để `llm:check` so sánh. ──
  /* 16/10/2026: khoá GPT ĐÃ mua được. Giá niêm yết ×0,9 ≈ 0,18/1,08 $ (đệm ×0,1); bài khó 20/20 qua OpenCode,
     đọc ảnh đúng — lựa chọn "Tiết kiệm" của cổng dự phòng AI Code (xem congDuPhong.ts). */
  /* 18/10/2026: CuongMini Nova (AI Code). /api/pricing: cùng hệ số với gpt-6-sol ⇒ cùng giá ước. */
  'gpt-6-luna': { vendor: 'openai', in: 1.25, out: 3.3, vision: true, note: 'Ngang gpt-6-sol (đo vòng lặp agent 18/10: đúng 2/2, sổ ~0,85× 6-sol)' },
  'gpt-5.6-luna': { vendor: 'openai', in: 0.18, out: 1.08, vision: true, note: 'Rẻ nhất nhóm GPT (~50× rẻ hơn 6-sol trên vòng lặp), đúng ngang bài thử, chậm hơn ~1,6×' },
  // ── Anthropic — ⚠ CHƯA MUA ĐƯỢC (kênh chưa mở trong nhóm của khoá) ──
  'claude-opus-5': { vendor: 'anthropic', in: 5, out: 25, vision: true, note: 'Qua cổng rambo: model MẶC ĐỊNH của mọi việc AI từ 26/09/2026' },
  'claude-sonnet-5': { vendor: 'anthropic', in: 3, out: 15, vision: true, note: '⚠ chưa mua được — giỏi code, giá vừa' },
  'claude-sonnet-4-6': { vendor: 'anthropic', in: 3, out: 15, vision: true, note: '⚠ chưa mua được' },
  /* Người dùng 26/09/2026: Fable "tốn token gấp 3,5 lần bình thường" trên cổng
     rambo ⇒ giá ước lượng = 3,5 × opus-5. Chỉ dùng trong AI Code, có hạn mức
     riêng (`services/agent/fable.ts`). */
  'claude-fable-5': { vendor: 'anthropic', in: 17.5, out: 87.5, vision: true, note: 'Qua cổng rambo: ĐẮT NHẤT (×3,5) — chỉ AI Code, có hạn mức riêng' },
  'claude-opus-4-8': { vendor: 'anthropic', in: 5, out: 25, vision: true, note: '⚠ chưa mua được' },
  'claude-opus-4-7': { vendor: 'anthropic', in: 5, out: 25, vision: true, note: '⚠ chưa mua được' },
  'claude-opus-4-6': { vendor: 'anthropic', in: 5, out: 25, vision: true, note: '⚠ chưa mua được' },
  // ── Khác — cũng chưa mua được ──
  'deepseek-v4-flash': { vendor: 'deepseek', in: 0.27, out: 1.1, vision: false, note: '⚠ chưa mua được' },
  'grok-4.5': { vendor: 'xai', in: 3, out: 15, vision: true, note: '⚠ chưa mua được' },
};

/** Giá thật (env đè lên bảng ước lượng). Model lạ → mức giữa, không bao giờ $0. */
export function priceOf(model: string): { in: number; out: number } {
  const raw = process.env.LLM_PRICE_OVERRIDES;
  if (raw) {
    try {
      const map = JSON.parse(raw) as Record<string, { in?: number; out?: number }>;
      const hit = map[model];
      if (hit && Number.isFinite(hit.in) && Number.isFinite(hit.out)) {
        return { in: Number(hit.in), out: Number(hit.out) };
      }
    } catch {
      // JSON hỏng thì im lặng dùng bảng mặc định — một biến env sai chính tả
      // không đáng để làm chết lời gọi AI.
    }
  }
  const hit = MODEL_CATALOG[model];
  if (hit) return { in: hit.in, out: hit.out };
  // ⚠️ MÁY NHÀ LÀ MIỄN PHÍ — điện của chính mình, không có hoá đơn nào.
  //
  // Không có nhánh này thì `qwen3.5-9b-local` rơi vào mức mặc định $3/$15 bên
  // dưới, và mọi lượt chạy cục bộ lại cộng tiền ẢO vào sổ chi tiêu ngày. Đủ
  // nhiều thì nó chạm trần cứng 40 $ và cắt SẠCH cả web — vì một việc không
  // tốn xu nào. Đúng loại lỗi không bao giờ báo, chỉ làm mọi thứ tắt dần.
  if (isLocalModel(model)) return { in: 0, out: 0 };
  // Model cũ của cổng Rambo hoặc model mới chưa kịp vào bảng.
  return { in: 3, out: 15 };
}

/** Tên model mà máy nhà đang phục vụ. Dùng để biết một lượt gọi có tốn tiền không. */
export function isLocalModel(model: string): boolean {
  return model === (process.env.LLM_LOCAL_MODEL?.trim() || 'qwen3.5-9b-local');
}

export function costUsd(model: string, inTok: number, outTok: number): number {
  const p = priceOf(model);
  return (inTok * p.in + outTok * p.out) / 1_000_000;
}

export function vendorOf(model: string): ModelVendor {
  const hit = MODEL_CATALOG[model];
  if (hit) return hit.vendor;
  if (model.startsWith('claude') || model.startsWith('rb-')) return 'anthropic';
  if (model.startsWith('gpt')) return 'openai';
  if (model.startsWith('deepseek')) return 'deepseek';
  if (model.startsWith('grok')) return 'xai';
  return 'other';
}

/** Model này có nên đi tuyến `/v1/messages` không (chỉ họ Claude mới hiểu). */
export function isAnthropicModel(model: string): boolean {
  return vendorOf(model) === 'anthropic';
}

// ─── Phân model theo công việc ─────────────────────────────────────

/**
 * Mỗi công việc trên web có một cái tên ở đây, và tên đó quyết định model.
 *
 * Nguyên tắc chia:
 *  • Việc NGƯỜI DÙNG ĐỌC TỪNG CHỮ và sẽ dựa vào để ra quyết định — báo cáo
 *    phỏng vấn, mổ CV, chấm bài thi, kèm code — dùng model mạnh nhất. Đây là
 *    chỗ chất lượng đáng tiền.
 *  • Việc MÁY ĐỌC (tách JSON, phân loại, dịch mẩu ngắn) dùng model rẻ. Không
 *    ai cảm nhận được sự khác biệt, nhưng hoá đơn thì có.
 *  • Việc CHẠY NỀN, số lượng lớn (sinh bài hàng loạt, bản tin sáng) dùng model
 *    tầm giữa: nó chạy khi không ai ngồi xem, và một vòng lặp hỏng ở đây tốn
 *    tiền nhanh hơn mọi thứ khác.
 *
 * Đổi model KHÔNG cần sửa mã: đặt biến `LLM_MODEL_<TÊN VIẾT HOA>`, ví dụ
 * `LLM_MODEL_INTERVIEW_REPORT=gpt-5.6-sol`.
 */
export type LlmPurpose =
  | 'chat_pro'            // CuongMini Pro — hội thoại
  | 'chat_max'            // CuongMini Max — hội thoại khó nhất
  | 'chat_vision'         // bất kỳ lượt nào có ẢNH, bất kể bậc nào
  | 'chat_free'           // CuongMini 3.11 (miễn phí, khách dùng được) — model chính, xem services/chatFree.ts
  | 'chat_free_lui'       // CuongMini 3.11 khi model chính hỏng / quá hạn chờ chữ đầu
  | 'chat_free_fallback'  // bản miễn phí khi Groq chết
  | 'interview_grade'     // chấm từng câu trả lời
  | 'interview_report'    // báo cáo tổng kết cuối buổi
  | 'interview_generate'  // sinh ngân hàng câu hỏi
  | 'language_tutor'      // gia sư ngoại ngữ, chấm câu người học viết
  | 'language_bulk'       // sinh từ vựng/bài đọc hàng loạt
  | 'language_weekly'     // nhận xét học tập hằng tuần (tiếng Anh) — diễn đạt số liệu MÃ đã tính + kế hoạch tuần sau
  | 'codelab_coach'       // kèm code, giải thích lỗi
  | 'codelab_bulk'        // sinh bài tập hàng loạt
  | 'course_tutor'        // gia sư khoá học Academy — chat hỏi trong bài
  | 'cv_critique'         // mổ CV — tính năng CV Builder được đánh giá qua đây
  | 'cv_writing'          // thư xin việc, viết lại gạch đầu dòng, dịch CV
  | 'cv_parse'            // tách JSON từ CV/JD — máy đọc
  | 'exam_grade'          // chấm bài tự luận phòng thi
  | 'exphub_doc'          // sinh tài liệu cho Exp Hub
  | 'news_bulletin'       // bản tin công nghệ chạy nền mỗi sáng
  | 'doc_ocr'             // chép đề/bài giảng từ ẢNH ra chữ + công thức
  | 'robot_voice'         // robot Maker Lab — độ trễ quan trọng ngang độ thông minh
  | 'remix_coach'         // Xưởng Remix — đọc số đo của bài rồi kèm người làm nhạc
  | 'plan_review'         // xem lại kế hoạch trong ngày, chỉ chỗ xếp quá tay
  | 'agent_code'          // agent lập trình của app desktop — GỌI TOOL nhiều lượt
  | 'exam_tutor'          // CuongMini — AI đồng hành khi thi (Pro), đi cổng rambo như agent_code
  | 'lab_room'            // Phòng Lab LAB211 — giảng đề, kèm code, chấm bài nộp; cổng rambo, model mạnh nhất
  | 'academy_advisor'     // Phòng tư vấn chọn ngành hẹp ở /academy — chat tương tác, neo vào dữ liệu curated
  | 'finance_advisor'     // MoneyFlow — đọc số liệu tiền nong của CHÍNH người dùng rồi khuyên
  | 'work_assistant'      // CT Work — trợ lý trong dự án: viết story, tách việc, sinh test, trả lời về dự án
  | 'work_digest'         // CT Work — diễn đạt lại số liệu mã đã tính (báo cáo tuần, bản tin)
  | 'work_agent'          // CT Work đợt 3C — agent DỰNG SẴN (BUILTIN) tự làm một thẻ: vòng lặp gọi lệnh của registry
  | 'work_setup'          // CT Work 20/10/2026 — "Create with CuongMini": đường LÙI (modelapi gpt-6-sol) khi cổng chính hãng hỏng
  | 'work_spec_review'    // CT Work S6 — soát ngữ nghĩa đặc tả (mâu thuẫn, thiếu edge case); phần xác định do MÃ chấm
  | 'note_format'         // Notes — "✨ Sắp xếp lại trang": sửa chính tả + dựng mục/bảng/khối code, KHÔNG thêm ý
  | 've_net'              // Vở iPad — "AI vẽ bằng nét": viết SVG nét đơn, máy chủ đổi ra điểm cho PKStroke
  | 'vo_viet_lai'         // Vở iPad — "AI viết lại trang": đọc ẢNH trang viết tay → khối có cấu trúc, sửa chính tả, KHÔNG thêm ý
  | 'han_tra'             // Vở iPad — "Vẽ chữ Hán": tra chữ từ âm Hán Việt / nghĩa / romaji + On/Kun/nghĩa (JSON nhỏ)
  | 'so_do_khoi'          // Vở iPad — "Luồng / sơ đồ khối": mô tả → ĐỒ THỊ JSON (nút + cạnh); app tự dàn bố cục + viết chữ bằng nét
  | 'mach_dien'           // Vở iPad — "⚡ Mạch điện": mô tả nối dây → CẤU TRÚC JSON (module, chân, dây, màu); app tự dàn kiểu bậc thang
  | 'study_plan'          // /hoc-tap — soạn việc học theo môn/tuần từ mục lục Academy (JSON)
  | 'study_verify'        // /hoc-tap — chấm BẰNG CHỨNG người học nộp (chữ + ẢNH) → đạt/điểm/lỗi (JSON)
  | 'study_coach'         // /hoc-tap — diễn đạt lời cảnh báo từ tỷ lệ trượt MÃ đã tính
  | 'creator_script'      // Content Creator (/creator) — gói quay bài giảng/vlog: kịch bản, cảnh, lời thoại, hook, Shorts
  | 'long_tieng_dich'     // CT Lồng Tiếng (18/11/2026) — dịch lời video Trung/Anh sang tiếng Việt NÓI, vừa khe thời gian (JSON)
  | 'video_lenh'          // "Lệnh & code trong video" (20/11/2026) — giải thích lệnh terminal/khối code đã TRÍCH từ video (JSON, chạy lô)
  | 'du_an_duyet'         // Dự án xuyên suốt khoá (21/11/2026) — duyệt đề tài TỰ CHỌN của người học (1 lượt, JSON nhỏ)
  | 'du_an_bao_ve'        // Dự án xuyên suốt khoá — hội đồng AI hỏi bảo vệ nhiều lượt + chấm theo rubric (JSON)
  | 'fb_page_bot';        // Bot Messenger fanpage "Cuong Hoang Tech" (11/12/2026) — trả lời câu hỏi về trang/sản phẩm, ngắn

const PURPOSE_MODEL: Record<LlmPurpose, string> = {
  /**
   * ⚠️ ĐỔI SANG CLAUDE 18/08/2026 — bắt buộc, không phải nâng cấp cho vui.
   *
   * Nhóm `default` của khoá mất sạch kênh: MỌI model `gpt-5.x` trả
   * `400 unknown provider`, đo 38/38 lượt trong nhật ký của chính cổng. Khoá
   * đã được chuyển sang nhóm `claude`, nơi `GET /v1/models` liệt kê 6 model và
   * 4 model gọi được thật.
   *
   * Đã kiểm ĐÚNG LÀ CLAUDE THẬT, không phải tên bịa trỏ vào model rẻ:
   *   • tự khai "Claude, do Anthropic tạo ra"
   *   • bài bèo phủ ao (48 ngày → nửa ao lúc nào): cả ba trả lời 47 ✅
   *   • đếm chữ r trong "strawberry": cả ba trả lời 3 ✅
   *   • cùng một đề văn, ba model cho ba câu KHÁC nhau ⇒ không phải một model
   *     đội ba cái tên
   *
   * Giá đo thật (chênh lệch sổ của cổng, 2 lượt/model, ~71 vào + 350 ra):
   *   opus-4-8  2,00 đơn vị/lượt · sonnet-5  0,80 · sonnet-4-6  0,60
   * ⇒ opus đắt gấp ~3,4 lần sonnet-4-6. Nên opus CHỈ dùng cho việc người dùng
   * đọc từng chữ và trả tiền để đọc kỹ; việc tương tác và việc máy đọc thì
   * không.
   *
   * `claude-fable-5` cổng liệt kê nhưng gọi ra `404 not supported by any
   * configured channel` — ĐỪNG dùng, nó là một cái tên chết.
   *
   * Đổi từng việc mà không cần deploy: đặt `LLM_MODEL_<TÊN VIỆC VIẾT HOA>`.
   */

  /**
   * ⚠️ TỪ 18/08/2026 BẢN ĐỒ NÀY DÙNG HAI KHOÁ, KHÔNG PHẢI MỘT.
   *
   * Một token của cổng New API thuộc về ĐÚNG MỘT nhóm. Khoá cũ nằm nhóm
   * `claude` và `GET /v1/models` của nó KHÔNG có model gpt nào; khoá GPT mới
   * thì ngược lại. Nên hễ có một dòng `gpt-*` ở dưới thì `gatewayKeyFor()`
   * phải tìm được `LLM_GATEWAY_API_KEY_GPT` trong env, nếu không việc đó gọi
   * bằng khoá Claude và ăn `503 No available channel`.
   *
   * Giá đo thật 18/08 (chênh lệch sổ của cổng, mỗi model 3 lượt cùng một câu):
   *   gpt-5.4-mini 0,116/lượt · gpt-5.6-terra 0,484 · claude-sonnet-4-6 0,597
   *   claude-sonnet-5 0,801 · gpt-5.5 1,144 · gpt-5.6-sol 1,222
   *   claude-opus-4-8 2,003
   * Cả bảy đều qua hai bẫy suy luận (bèo phủ ao 47 · đếm r trong strawberry 3)
   * và đều gọi tool đúng tham số. Nên chỗ nào KHÔNG cần đọc kỹ thì con rẻ
   * nhất là con đúng.
   */

  // Hội thoại: Max đổi sang gpt-5.6-sol — rẻ hơn opus 39% mà vẫn qua sạch bộ
  // kiểm. Pro giữ sonnet-5: đo theo TOKEN RA thì sonnet-5 rẻ hơn gpt-5.5 tới
  // 39% (1,486 so với 2,419 mỗi 1k token ra); gpt-5.5 chỉ "rẻ hơn mỗi lượt"
  // vì nó viết câu trả lời NGẮN HƠN, mà ngắn hơn không phải là rẻ hơn.
  chat_pro: 'claude-sonnet-5',
  chat_max: 'claude-opus-5-5',
  // Lượt có ảnh lấy model mạnh nhất. Bài học cũ vẫn nguyên giá trị: model yếu
  // NHẬN được ảnh, không báo lỗi, và BỊA nội dung — sai mà trôi chảy thì tệ
  // hơn hẳn một lỗi. Chưa đo lại khả năng nhìn của bộ Claude này.
  // 10/11/2026: vision ở lại modelapi `gpt-6-sol` (model GPT duy nhất nhìn ảnh thật),
  // thêm vào `VIEC_CHI_OPENAI` ⇒ không đẩy ảnh lên tuyến Anthropic gwai (khung khác).
  chat_vision: 'gpt-6-sol',
  /* CuongMini 3.11, đo 23/12/2026 trên 50 câu (docs/eval-chat-3-11-2026-12-23.md): Haiku 5.5 trên modelapi đúng ngang model GPT tầm giữa, chữ đầu
     đều ~2,8 s, rẻ hơn khoảng 8 lần. Trước đó `gpt-6-luna`: chữ đầu 3–10 s. */
  chat_free: 'claude-haiku-5-5',
  chat_free_lui: 'gpt-6.1-terra',
  chat_free_fallback: 'claude-sonnet-4-6',

  interview_grade: 'claude-sonnet-5',
  interview_report: 'gpt-6-sol',
  interview_generate: 'claude-sonnet-5',

  language_tutor: 'claude-sonnet-5',
  language_bulk: 'gpt-6-luna',
  /**
   * Nhận xét học tập hằng tuần (24/11/2026, `src/services/ielts/nhanXetTuan*.ts`). Người học ĐỌC TỪNG CHỮ rồi làm theo
   * kế hoạch ⇒ cần nhận xét sắc, cụ thể (như `interview_report`), nhưng MỌI con số do mã tính sẵn và mã kiểm lại chữ
   * model viết (số lạ ⇒ thay bằng chữ dự phòng) ⇒ không cần Claude đắt. `gpt-6-sol` (in 1,25 / out 3,3 $ mỗi triệu
   * token): một báo cáo ~4k token vào + ~1,5k ra (+ suy luận medium) ≈ 0,01–0,02 $. Trần: 1 báo cáo/tuần/người + 3 lần
   * "Tạo lại" + trần tiền chung `budget.ts`. Vặn: `LLM_MODEL_LANGUAGE_WEEKLY=…`, `LLM_EFFORT_LANGUAGE_WEEKLY=…`.
   */
  language_weekly: 'gpt-6-sol',

  // Gia sư LAB211 (giảng đề + chat hỏi tiếp + vấn đáp + đối chiếu code) chạy
  // model MẠNH NHẤT theo yêu cầu: hiểu đề + 4 tính chất OOP + review code cần độ
  // sâu, đây là chỗ chất lượng đáng tiền. Đã KIỂM cổng modelapi.vn 27/08/2026:
  // claude-opus-4-8 sống thật (trả completion). Các lời gọi tương tác trong
  // codeLab.explain/coach.service ĐÃ truyền purpose:'codelab_coach' để vào đây;
  // codelab_bulk (sinh bài hàng loạt, chạy nền) vẫn giữ model rẻ.
  codelab_coach: 'claude-opus-4-8',
  codelab_bulk: 'gpt-6-luna',
  // Gia sư Academy (hỏi trong từng bài học): chat NHỎ (≤4000 token) nên Opus 4.8
  // KHÔNG dính rate-limit như bản giảng dài — cùng lý do codelab_coach chạy Opus.
  course_tutor: 'claude-opus-4-8',

  // Tư vấn chọn ngành hẹp: người dùng đọc từng chữ, cần lời khuyên mạch lạc,
  // biết so sánh & nối với môn học — chat tương tác nên dùng sonnet-5.
  academy_advisor: 'claude-sonnet-5',

  /**
   * Cố vấn tiền nong. `sonnet-5`, KHÔNG hạ xuống model rẻ.
   *
   * Việc này đọc số dư, nợ, chi tiêu THẬT của một người rồi khuyên họ trả
   * khoản nào trước. Một con số đọc nhầm ở đây không phải lỗi hiển thị — nó
   * là lời khuyên sai về tiền, mà người dùng lại đọc từng chữ và làm theo.
   * Vặn lại bằng `LLM_MODEL_FINANCE_ADVISOR` nếu cần.
   */
  finance_advisor: 'claude-sonnet-5',

  /**
   * CT Work (23/09/2026). Trợ lý là việc TƯƠNG TÁC người dùng đọc từng chữ rồi
   * bấm "Apply" để nó tạo/sửa thẻ thật ⇒ sonnet-5, như mọi việc tương tác khác.
   * `work_digest` chỉ DIỄN ĐẠT LẠI con số mã đã tính sẵn (báo cáo tuần) ⇒ model
   * rẻ là đủ; con số không bao giờ do model tự tính.
   * Vặn bằng `LLM_MODEL_WORK_ASSISTANT` / `LLM_MODEL_WORK_DIGEST`.
   */
  work_assistant: 'claude-sonnet-5',
  work_digest: 'gpt-6-luna',
  /**
   * CT Work đợt 3C (09/10/2026) — agent BUILTIN: vòng lặp ≤ 12 bước, mỗi bước model trả JSON {call|done}, mã chạy lệnh
   * của registry. Việc này chạy NỀN (không ai ngồi chờ) và nhân theo số bước ⇒ model RẺ mà gọi lệnh ĐÚNG THAM SỐ.
   *
   * `gpt-6-sol`: đo 27/09 sổ cổng trừ ít hơn `gpt-5.6-sol` ~4 lần, nhanh ~3–6 lần, đúng ngang các việc khó.
   * `gpt-5.4-mini` (rẻ nhất bảng 18/08) KHÔNG còn trong nhóm GPT của khoá — đo `GET /v1/models` 09/10/2026: nhóm GPT
   * có gpt-6-sol/6-luna/6.1-sol/6-astra/5.6-sol/terra/luna/5.5/5.4/codex, không có 5.4-mini. Grok loại (không tôn
   * trọng max_tokens ⇒ trần chi phí vô hiệu). Không đi rambo (VIEC_CHI_OPENAI) — để trần tiền/agent tính đúng
   * theo model này, không bị đổi ngầm sang opus. Vặn bằng `LLM_MODEL_WORK_AGENT`.
   */
  work_agent: 'gpt-6-sol',
  /** CT Work 20/10/2026 — "Create with CuongMini": chính là Claude Sonnet 5.5 cổng chính hãng (taoCuongMini/goiModel.ts); đây là đường LÙI ⇒ `gpt-6-sol`, không đi rambo. */
  work_setup: 'gpt-6-sol',
  /**
   * CT Work đợt S6 (05/10/2026) — "Check spec quality": model chỉ BỔ SUNG nhận xét ngữ nghĩa (mâu thuẫn giữa hai yêu
   * cầu, thiếu edge case, câu hai nghĩa) cho phần mã đã chấm. Người dùng bấm và ngồi đọc từng phát hiện ⇒ việc tương
   * tác, cùng model với trợ lý. KHÔNG chạy nền. Vặn bằng `LLM_MODEL_WORK_SPEC_REVIEW`.
   */
  work_spec_review: 'claude-sonnet-5',

  /**
   * Notes — "✨ Sắp xếp lại trang này" (26/09/2026). `claude-sonnet-4-6`.
   *
   * Việc này là BIẾN ĐỔI TRUNG THÀNH cả một trang: sửa dấu tiếng Việt, dựng
   * mục/bảng/khối code, và tuyệt đối không thêm ý. Không cần suy luận sâu ⇒
   * không cần opus. Nhưng đầu ra DÀI (bằng cả trang) ⇒ giá mỗi token ra quyết
   * định, và model GPT tính thêm ~21% token suy luận không thấy (xem CLAUDE.md).
   * `gpt-5.4-mini` rẻ hơn nhưng KHÔNG còn trong danh sách nhóm GPT đo 14/09, và
   * bù dấu tiếng Việt là chỗ model nhỏ hay trượt. sonnet-4-6 là model Claude rẻ
   * nhất đo được (0,597/lượt) và nhận cả hai cổng.
   *
   * Lưu ý: đi đường RAMBO thì `modelFor()` bỏ qua bảng này (mặc định opus-4-8).
   * Trang dài mà thấy chậm thì ghim: `LLM_MODEL_NOTE_FORMAT=claude-sonnet-5`.
   */
  note_format: 'claude-sonnet-4-6',
  /**
   * Vở iPad — "AI vẽ bằng nét" (28/09/2026). Đo cùng đề ("con mèo ngồi",
   * "chu trình nước"): `gpt-6-sol` vẽ cân đối, dễ thương, ~30s; `claude-sonnet-5`
   * vẽ mèo thành cái hộp, sơ đồ rời rạc. Nằm trong `VIEC_CHI_OPENAI` để rambo
   * (mặc định Claude) không cướp việc này.
   */
  ve_net: 'gpt-6-sol',
  /**
   * Vở iPad — "✍️ AI viết lại trang" (28/09/2026). Việc phải NHÌN ảnh trang
   * viết tay ⇒ `gpt-6-sol`, model GPT DUY NHẤT của cổng nhìn ảnh thật (các
   * model rẻ nhận ảnh rồi bịa — xem ghi chú `doc_ocr`). Gọi qua
   * `visionComplete` (tuyến OpenAI `image_url`) nên nằm trong
   * `VIEC_CHI_OPENAI` + `VISION_PURPOSES`.
   */
  vo_viet_lai: 'gpt-6-sol',
  /**
   * Vở iPad — "Vẽ chữ Hán" (29/09/2026). Chỉ TRA chữ (âm Hán Việt / nghĩa /
   * romaji → chữ + On/Kun), câu trả lời JSON ~200 token. NÉT chữ KHÔNG do AI
   * vẽ — lấy từ dữ liệu nét chuẩn `/my-language/hanzi-stroke`.
   */
  han_tra: 'gpt-6-sol',
  /**
   * Vở iPad — "Luồng / sơ đồ khối" (29/09/2026). Model chỉ trả CẤU TRÚC đồ thị
   * (nút, cạnh, hướng) — bố cục và chữ bằng nét do app tự dựng, nên model
   * không cần giỏi hình học, chỉ cần hiểu kiến trúc phần mềm.
   */
  so_do_khoi: 'gpt-6-sol',
  /**
   * Vở iPad — "⚡ Mạch điện" (01/10/2026). Cùng cách chia việc với
   * `so_do_khoi`: model chỉ TÁCH CẤU TRÚC (module, chân, dây, màu, chân để
   * hở) và CHÉP NGUYÊN VĂN số chân — hình do app dựng. Việc khó ở đây là đọc
   * đúng một mô tả dài 1–3 nghìn ký tự mà không đổi một chữ số nào, nên
   * dùng model mạnh chứ không hạ xuống model rẻ.
   */
  mach_dien: 'gpt-6-sol',
  // /hoc-tap (02/10/2026): người dùng chỉ định gpt-6-sol của modelapi; chấm
  // bằng chứng cần MẮT (ảnh Terminal, ảnh bài làm) và sol là model GPT duy
  // nhất của cổng nhìn ảnh thật — xem đoạn `doc_ocr` ở CLAUDE.md.
  study_plan: 'gpt-6-luna',
  study_verify: 'gpt-6-sol',
  study_coach: 'gpt-6-luna',
  /**
   * Content Creator (04/10/2026): viết DÀI bằng tiếng Việt (gói quay 10–20
   * phút ≈ 1.500–3.000 từ lời thoại + chỉ dẫn từng cảnh), bám sát nội dung bài
   * học thật. Cùng lựa chọn với `cv_writing`/`study_*`: `gpt-6-sol` trên
   * modelapi — viết tiếng Việt tốt, rẻ hơn opus nhiều lần trên cổng này. Nằm
   * trong `VIEC_CHI_OPENAI` để không bao giờ đi rambo (đang sập 04/10).
   * Vặn: `LLM_MODEL_CREATOR_SCRIPT=…` (không cần deploy).
   */
  creator_script: 'gpt-6-sol',
  /**
   * CT Lồng Tiếng (18/11/2026): trạm máy nhà gửi từng lô ~40 câu (POST /internal/long-tieng/dich). Bản mẫu chạy
   * `gpt-6-sol` thẳng trên modelapi — chủ kênh nghe thử video 13 phút: dịch tốt, đúng thuật ngữ. Giữ nguyên model đó.
   */
  long_tieng_dich: 'gpt-6-sol',
  /**
   * "Lệnh & code trong video" (20/11/2026): giải thích từng lệnh/khối code mà `video-bai-giang/xuat/trich-lenh.mts` đã
   * trích từ hình (lệnh + output thật + lời giảng quanh đó). Chạy LÔ, một lần mỗi video (`scripts/lenh-video.mjs`, có
   * cache theo nội dung) — cùng hạng `codelab_bulk`/`language_bulk` nên cùng model. Ước 3.000 video ≈ 55–70 $ (xem đầu
   * script). Rẻ hơn ~4× nếu cần: `LLM_MODEL_VIDEO_LENH=gpt-5.6-luna` (chậm hơn, chưa đo độ đúng cờ lệnh trên cả kho).
   */
  video_lenh: 'gpt-6-luna',
  /**
   * Dự án xuyên suốt khoá (21/11/2026, docs/du-an-xuyen-suot-khoa.md §5 — "người dùng đang cần tiết kiệm").
   * • `du_an_duyet`: MỘT lời gọi, vào ~1,5–2,5k token (tiêu chí khoá + mốc + đề tài người học), ra JSON ≤ 900 token.
   *   `gpt-6-luna` (sổ ~0,85× 6-sol, đúng ngang trên bài thử). Ước ~0,004–0,006 $/lượt; trần 5 lượt/ngày/người.
   * • `du_an_bao_ve`: hội thoại hỏi–đáp (mỗi lượt ≤ 450 token ra) + một lượt chấm JSON. `gpt-6-sol` (viết tiếng Việt
   *   tốt, rẻ ~4× 5.6-sol). Ước ~0,03–0,06 $/phiên (6 câu); trần 2 phiên/ngày/người.
   * Cả hai là GPT ⇒ không bao giờ đi gwai (viecDiRambo đòi `claude-*`); effort `low` (bảng SUY_LUAN_THEO_VIEC).
   * Vặn không cần deploy: `LLM_MODEL_DU_AN_DUYET` / `LLM_MODEL_DU_AN_BAO_VE`, `LLM_EFFORT_DU_AN_*`.
   */
  du_an_duyet: 'gpt-6-luna',
  du_an_bao_ve: 'gpt-6-sol',
  /**
   * Bot Messenger fanpage "Cuong Hoang Tech" (11/12/2026, `src/services/fbBot/`, docs/fb-messenger-bot.md). Người lạ
   * hỏi về trang/khoá học/CT Work/CT Language ⇒ câu trả lời NGẮN (≤ ~6 câu) chỉ dựa trên khối kiến thức soạn sẵn
   * (`src/services/kienThucCuongThai/`). Không cần suy luận sâu, không ảnh, nhưng phải viết tiếng Việt tự nhiên và KHÔNG
   * bịa ⇒ `gpt-6-luna` (cùng hạng `work_digest`/`study_plan`/`du_an_duyet`: sổ ~0,85× 6-sol, đúng ngang bài thử) + effort
   * `low` cho chữ đầu sớm. Là GPT ⇒ không đi gwai/rambo (viecDiRambo đòi `claude-*`) ⇒ giá đoán được, qua trần tiền
   * `budget.ts` như việc tương tác. Không chọn `gpt-5.6-luna` (rẻ hơn nhiều) vì đo vòng lặp 18/10 nó chậm 177–299 s.
   * Ước: ~3–4k token vào (kiến thức + 10 tin gần nhất) + ~250 ra ⇒ ~0,005 $/tin; trần 400 tin/ngày ⇒ ≤ ~2 $/ngày.
   * Vặn không cần deploy: `LLM_MODEL_FB_PAGE_BOT=…`, `LLM_EFFORT_FB_PAGE_BOT=…`.
   */
  fb_page_bot: 'gpt-6-luna',

  cv_critique: 'gpt-6-sol',
  cv_writing: 'gpt-6-sol',
  cv_parse: 'gpt-6-sol',

  exam_grade: 'claude-sonnet-5',
  exphub_doc: 'gpt-6-luna',
  /**
   * OCR đề thi lấy model MẠNH NHẤT, không hạ để tiết kiệm.
   *
   * Bài học cũ vẫn đúng nguyên: model rẻ rụng mũi tên vector `AB` → `|AB|`, và
   * một ký hiệu sai là hỏng cả bài toán. Ở đây tiết kiệm vài xu đổi lấy một đề
   * thi sai là lỗ.
   */
  doc_ocr: 'gpt-6-sol',
  news_bulletin: 'gpt-6-luna',
  /**
   * Xem lại kế hoạch trong ngày. Model RẺ NHẤT, có chủ ý.
   *
   * Việc này là số học và nhận dạng mẫu: cộng giờ, tìm chỗ chồng, thấy ba
   * việc khó xếp liền nhau. Nó KHÔNG cần suy luận sâu — nhưng nó là một nút
   * người dùng có thể bấm nhiều lần trong ngày, nên giá mỗi lượt mới là thứ
   * quyết định. `gpt-5.4-mini` rẻ hơn `sonnet-4-6` 5,1 lần (đo 18/08).
   *
   * Thấy lời khuyên nhạt thì vặn bằng env, không cần deploy:
   * `LLM_MODEL_PLAN_REVIEW=claude-sonnet-4-6`.
   */
  plan_review: 'gpt-6-luna',
  /**
   * Robot Maker Lab khi đi CỔNG (máy nhà chết, ghim 'cong', hay câu khó ở chế
   * độ tự động — xem `makerlab/chonNao.ts`). Trước là `gpt-5.4-mini`, và
   * 01/10/2026 cổng trả `503 model_not_found` cho nó: khoá GPT không còn
   * bán model đó, tức lưới đỡ của robot đã hỏng mà không ai thấy (máy nhà
   * vẫn sống nên không lượt nào rơi xuống). Đo cùng ngày, hết câu đầu:
   * gpt-5.6-terra 2,3–2,7s — nhanh nhất trong các model còn bán.
   */
  robot_voice: 'gpt-5.6-terra',

  /**
   * Kèm cặp trong Xưởng Remix — sonnet-5, theo đúng luật "việc TƯƠNG TÁC".
   *
   * Không lấy model rẻ: đây là việc người dùng đọc từng chữ rồi đi sửa bản mix
   * theo. Cũng không lấy opus: mỗi lượt chỉ vài trăm token vào (số đo đã tính
   * sẵn ở app desktop, model không phải tự phân tích âm thanh) và người dùng
   * hỏi liên tục — opus đắt gấp 2,5 lần cho một việc không cần tới nó.
   *
   * Đổi mà không cần deploy: `LLM_MODEL_REMIX_COACH`.
   */
  remix_coach: 'claude-sonnet-5',

  /**
   * Agent gọi tool — bài học cũ về `gpt-5.5` chậm gấp 4 KHÔNG áp dụng nữa (bộ
   * gpt đã chết hẳn), nhưng cái cốt lõi thì còn: vòng lặp agent chạy hàng chục
   * lượt cho MỘT câu hỏi, nên mỗi giây và mỗi đồng đều nhân lên hàng chục lần.
   * sonnet-5 nhanh nhất trong ba model đo được và rẻ hơn opus 2,5 lần.
   */
  /* 18/10/2026: rambo gỡ khỏi đường chính ⇒ AI Code đi modelapi `gpt-6-sol`
     ("CuongMini Solid"). Người dùng chọn model khác qua bảng `agent/bangModel.ts`;
     dòng này chỉ là mặc định khi app không gửi mã. */
  agent_code: 'gpt-6-sol',

  /**
   * CuongMini (20/09/2026) — người dùng xác nhận rõ: "cổng rambo đi... vì 2
   * cổng này đều là của tôi k lo tốn cứ để max đi. Chất lượng là được".
   * Đi cổng rambo như agent_code (xem `endpointFor`), model
   * mạnh nhất vì đây là tính năng Pro giảng bài + giải thích sâu từng câu.
   * Đổi bằng LLM_MODEL_EXAM_TUTOR nếu cần ghim tạm.
   */
  /* 10/11/2026: gwai (Claude rẻ) là cổng chính ⇒ exam_tutor chạy Claude Sonnet 5.5 trên gwai
     (RAMBO_VIEC_SONNET). gwai sập ⇒ đường lùi chính hãng ở `examTutor.service.ts`. */
  exam_tutor: 'claude-sonnet-5-5',

  /**
   * Phòng Lab LAB211 (10/09/2026) — người dùng yêu cầu rõ: "dùng opus 4.8 max ở
   * cổng Rambo.AI cho phần này và dùng all tốt nhất đừng giới hạn nó".
   *
   * Việc ở đây là việc KHÓ NHẤT trong cả web tính theo chất lượng đầu ra: đọc
   * một đề FPTU, giảng nó, kèm người học viết từng lớp, rồi CHẤM một project
   * Java nộp lên và hỏi vặn đúng kiểu thầy hỏi. Một câu chấm sai ở đây không
   * chỉ tốn tiền — nó dạy sai một người đang ôn thi.
   *
   * Đổi tạm bằng LLM_MODEL_LAB_ROOM nếu cần ghim.
   */
  /* 10/11/2026: gwai (Claude rẻ) là cổng chính ⇒ lab_room chạy Claude Opus 5.5 trên gwai (việc khó nhất). */
  lab_room: 'claude-opus-5-5',
};


// ─── Định tuyến lai: việc nào đi máy nhà, việc nào đi cổng ─────────

/**
 * Máy nhà (RTX 3060) chạy Qwen3.5-9B qua llama.cpp, mở đúng tuyến OpenAI
 * `/v1/chat/completions` nên cắm vào đây không cần lớp chuyển đổi nào.
 *
 * Đo 13/08/2026, cùng một đề bài production của robot:
 *     cổng `gpt-5.6-terra`  chữ đầu 2.119–4.575 ms
 *     máy nhà  9B           chữ đầu    96–  333 ms
 * Đổi lại: tiếng Việt 87% so với 93%, và tục ngữ yếu hơn (đã bù bằng tra web).
 *
 * BA biến, không phải bảy — một địa chỉ, một khoá, một danh sách việc:
 *     LLM_LOCAL_BASE_URL=http://127.0.0.1:18100   (KHÔNG kèm /v1)
 *     LLM_LOCAL_API_KEY=...
 *     LLM_LOCAL_PURPOSES=robot_voice,cv_parse,language_bulk,...
 *
 * Thiếu bất kỳ biến nào ⇒ mọi việc đi cổng như cũ. Đây là mặc định, và nó
 * phải là mặc định: máy nhà mất điện hay mất mạng KHÔNG được làm chết web.
 */
function localRoot(): string | undefined {
  const raw = process.env.LLM_LOCAL_BASE_URL?.trim();
  if (!raw) return undefined;
  return raw.replace(/\/+$/, '').replace(/\/v1$/, '');
}

/**
 * Điểm cuối MÁY NHÀ, lấy thẳng — KHÔNG đi qua `endpointFor()`.
 *
 * ⚠️ Sinh ra 07/09/2026 vì một hồi quy suýt lọt: từ khi rambo thành cổng chính,
 * `endpointFor()` trả về RAMBO cho mọi việc, kể cả `robot_voice`. Chỗ gọi ở
 * `voiceLoop.ts` lại làm `{ ...endpointFor('robot_voice'), local: true }` để ép
 * đi máy nhà — ghép lại thành một điểm cuối lai: địa chỉ rambo mà gắn cờ local,
 * rồi bị gọi bằng giao thức OpenAI trong khi rambo CHỈ mở tuyến Anthropic.
 * Robot sẽ hỏng và trông y như "máy nhà chết", không ai lần ra được.
 *
 * Ai cần đúng máy nhà (độ trễ 96-333ms, không phải chất lượng) thì gọi hàm này.
 */
export function diemCuoiMayNha(): LlmEndpoint | null {
  const root = localRoot();
  const key = process.env.LLM_LOCAL_API_KEY;
  if (!root || !key) return null;
  return { root, key, local: true, label: 'may-nha' };
}

/** Việc nào được phép đi máy nhà. Tên sai chính tả ⇒ việc đó đi cổng, im lặng. */
function localPurposes(): Set<string> {
  const raw = process.env.LLM_LOCAL_PURPOSES ?? '';
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  );
}

export interface LlmEndpoint {
  /** Gốc, KHÔNG kèm `/v1`. */
  root: string;
  key: string | undefined;
  /** `true` = đang đi máy nhà. Dùng để biết có được tụt về cổng khi hỏng không. */
  local: boolean;
  label: string;
  /**
   * Giao thức điểm cuối này nói. Mặc định `'openai'` — mọi cổng cũ đều thế.
   *
   * `'anthropic'` cho cổng riêng của agent: tuyến OpenAI của họ CÓ tồn tại
   * nhưng trả 400 ngay khi hội thoại có một lượt gọi tool hoàn chỉnh (đo
   * 19/08/2026), mà đó là toàn bộ vòng lặp của agent. Tuyến Anthropic gốc
   * thì chạy trọn — nên ta tự dịch thay vì nhờ họ dịch.
   */
  giaoThuc?: 'openai' | 'anthropic';
}

/**
 * Địa chỉ + khoá cho một công việc.
 *
 * ⚠️ Gọi hàm này chứ đừng gọi thẳng `chatCompletionsUrl()` + `gatewayKey()`
 * nữa — cặp đó luôn trả về CỔNG, nên chỗ nào còn dùng nó là chỗ đó không bao
 * giờ đi máy nhà dù đã bật env.
 */
/**
 * Việc PHẢI NHÌN ĐƯỢC ẢNH. Máy nhà đang chạy Qwen3.5-9B — model CHỮ, không có
 * mắt. Cho việc này đi máy nhà thì nó KHÔNG báo lỗi: nó trả lời trôi chảy như
 * chưa từng thấy tấm ảnh nào, và người dùng nhận về một bản chép bịa. Nên chặn
 * ở đây, chứ không trông vào việc nhớ đừng ghi tên nó vào `LLM_LOCAL_PURPOSES`.
 */
const VISION_PURPOSES = new Set<LlmPurpose>(['chat_vision', 'doc_ocr', 'vo_viet_lai', 'study_verify']);

/**
 * Việc PHẢI GỌI TOOL nhiều lượt. Chặn khỏi máy nhà vì cùng một lý do như ảnh:
 * hỏng mà KHÔNG báo lỗi. Qwen3.5-9B qua llama.cpp có nhả `tool_calls`, nhưng
 * một model 9B đi sai một bước trong chuỗi 20 bước thì nó không dừng lại — nó
 * bịa ra đường đi tiếp, và người dùng nhận về một câu trả lời tự tin về đoạn
 * mã chưa từng được đọc. Cổng đã đo chạy đúng chuỗi 3 bước (17/08); máy nhà
 * thì CHƯA ai đo. Đo xong thấy tốt thì bỏ tên ra khỏi đây.
 */
const TOOL_PURPOSES = new Set<LlmPurpose>(['agent_code']);

/**
 * ============================================================
 * RAMBO LÀ CỔNG CHÍNH (07/09/2026) — modelapi chỉ còn là DỰ PHÒNG
 * ============================================================
 *
 * Người dùng chốt: *"lấy cổng rambo làm cổng chính, dùng model chất lượng như
 * opus-4.8 thoải mái đừng tiết kiệm vì nó reset mỗi 5h gói max x5; cổng
 * modelapi làm dự phòng, lấy gpt-5.6-sol khi rambo không hoạt động, rambo sống
 * lại thì quay về rambo; mặc định rambo, đừng giới hạn gì hết."*
 *
 * Vì sao cần CẦU DAO chứ không chỉ đổi mặc định: `endpointFor()` là hàm ĐỒNG
 * BỘ, nó không biết lượt gọi vừa rồi hỏng hay không. Nếu rambo sập mà vẫn cứ
 * trả về rambo thì mọi tính năng AI cùng chết — đúng kiểu hỏng đã xảy ra hôm
 * nay với nhóm GPT của modelapi (503 hàng loạt). Nên nơi gọi báo về bằng
 * `baoRamboHong()`, cổng bị nghỉ `RAMBO_NGHI_MS`, hết hạn thì TỰ thử lại —
 * không cần deploy, không cần ai vặn tay.
 */
const RAMBO_NGHI_MS = Math.max(15_000, Number(process.env.RAMBO_NGHI_MS) || 60_000);
let ramboHongToi = 0;

/**
 * Lỗi KHOÁ vĩnh viễn (401/410 — vd 22/10/2026 khoá hết hạn: `HTTP 410 Key Expired`): gõ lại sau 60 s vẫn hỏng y
 * vậy ⇒ cho nghỉ LÂU hơn (mặc định 10 phút, `RAMBO_NGHI_KHOA_MS`). Mũi dò vẫn gõ cửa mỗi `RAMBO_DO_LAI_MS` — chủ app thay
 * khoá mới là đóng cầu dao ngay ở nhịp dò kế tiếp, không phải chờ hết 10 phút.
 *
 * ⚠️ 10/11/2026: gwai nấp sau Cloudflare ⇒ 403 là chặn-bot TẠM THỜI (error 1010),
 * KHÔNG phải khoá chết. Nên 403 KHÔNG còn tính là lỗi-khoá: nó chỉ nghỉ NGẮN
 * (`RAMBO_NGHI_MS` 60s) rồi mũi dò thử lại — phục hồi nhanh thay vì nằm 10 phút.
 */
const RAMBO_NGHI_KHOA_MS = Math.max(60_000, Number(process.env.RAMBO_NGHI_KHOA_MS) || 600_000);

let ngatGanNhat: { luc: number; khoaHong: boolean; lyDo: string } | null = null;
/** Lần cầu dao mở gần nhất và vì sao — cho trang quản trị. */
export const lanNgatRamboGanNhat = (): { luc: number; khoaHong: boolean; lyDo: string } | null => ngatGanNhat;

/** Nơi gọi báo: lượt vừa rồi qua rambo đã hỏng ⇒ cho cổng nghỉ một lát (`khoaHong` ⇒ nghỉ lâu, xem trên). */
export function baoRamboHong(o: { khoaHong?: boolean; lyDo?: string } = {}): void {
  ngatGanNhat = { luc: Date.now(), khoaHong: !!o.khoaHong, lyDo: (o.lyDo ?? '').replace(/sk-[\w-]+/g, 'sk-***').slice(0, 160) };
  ramboHongToi = Math.max(ramboHongToi, Date.now() + (o.khoaHong ? RAMBO_NGHI_KHOA_MS : RAMBO_NGHI_MS));
  batDauDo();
}

/** Lỗi KHOÁ hoặc HẾT TIỀN (không tự khỏi) không. 24/12/2026: thêm 402 và chữ cổng trả kèm. THUẦN — test đọc. */
export function laLoiKhoaRambo(status: number | undefined | null, thong?: string): boolean {
  return laLoiTienHoacKhoa(status, thong);
}

/** Rambo vừa trả lời được ⇒ mở cầu dao ngay, không phải chờ hết hạn nghỉ. */
export function baoRamboOk(): void {
  ramboHongToi = 0;
}

export function ramboDangNghi(): boolean {
  return Date.now() < ramboHongToi;
}

/**
 * ============================================================
 * MŨI DÒ: RAMBO SỐNG LẠI LÀ VỀ NGAY
 * ============================================================
 *
 * Người dùng chốt 14/09/2026: *"cổng rambo hoạt động lại liền phải chuyển về
 * rambo liền, đỡ tốn tiền thật ở cổng kia"*. Trước đợt này việc quay về phụ
 * thuộc vào MAY RỦI: cầu dao chỉ đóng khi (a) hết `RAMBO_NGHI_MS`, hoặc (b)
 * có ai đó tình cờ dùng `agent_code`/`exam_tutor`/`lab_room` — ba việc luôn
 * đi rambo kể cả lúc cầu dao mở — và lượt đó thành công.
 *
 * Nghĩa là ban đêm, khi không ai mở app desktop, mọi tính năng khác nằm lại
 * modelapi ĐÚNG BẰNG `RAMBO_NGHI_MS` dù rambo đã khoẻ từ lâu — và đó là tiền
 * thật, vì modelapi tính tiền còn rambo là gói đã trả trọn.
 *
 * Nên: hỏng thì tự hẹn giờ gõ cửa rambo, gõ được là đóng cầu dao ngay.
 *
 * ⚠️ Ba điều kiện để mũi dò này không thành một cái bẫy mới:
 *  1. CHỈ một mũi dò tại một thời điểm (`dangDo`) — không thì mỗi lượt gọi
 *     hỏng lại đẻ thêm một vòng lặp, và chúng nhân lên theo tải.
 *  2. `unref()` để nó KHÔNG giữ tiến trình sống — thiếu cái này thì backend
 *     không thoát nổi lúc deploy, và container bị giết cứng sau timeout.
 *  3. Gõ cửa phải RẺ và có hạn giờ: `max_tokens: 1`, một chữ, `AbortSignal`
 *     15s. Rambo lúc sập trả lời sau ~40 giây (đo 14/09), nên không đặt hạn
 *     giờ thì mỗi nhịp dò treo 40s và ta lại đang tự đo bằng đồng hồ hỏng.
 */
const DO_LAI_MS = Math.max(10_000, Number(process.env.RAMBO_DO_LAI_MS) || 30_000);
let dangDo = false;

async function goCuaRambo(): Promise<boolean> {
  /* 22/10/2026: gõ bằng CẤU HÌNH rambo (không phụ thuộc công tắc toàn cục) — CT Work đi rambo theo cờ riêng
     (`ctworkDiRambo`), nên cầu dao phải đóng được kể cả khi công tắc chung đang tắt. */
  const ep = congRamboCauHinh();
  if (!ep) return false;
  try {
    const r = await fetch(`${ep.root}/v1/messages`, {
      method: 'POST',
      headers: { 'x-api-key': ep.key ?? '', 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: 'claude-haiku-4-5', max_tokens: 1, messages: [{ role: 'user', content: 'ok' }] }),
      signal: AbortSignal.timeout(15_000),
    });
    return r.ok;
  } catch {
    return false;
  }
}

/**
 * Rambo có sống THẬT không — gõ cửa bằng một lời gọi thật, nhớ kết quả 30s để
 * nhiều app hỏi cùng lúc không thành nhiều lời gọi. App gọi cái này SAU khi một
 * việc chạy ở cổng dự phòng đã xong, để hỏi người dùng có muốn quay về không
 * (27/09/2026). Đọc `ramboDangNghi()` là SAI cho câu hỏi này: cầu dao tự hết hạn
 * sau `RAMBO_NGHI_MS` dù rambo vẫn chết.
 */
let kiemGanNhat: { luc: number; song: boolean } | null = null;
export async function kiemRamboSong(): Promise<boolean> {
  if (kiemGanNhat && Date.now() - kiemGanNhat.luc < 30_000) return kiemGanNhat.song;
  const song = await goCuaRambo();
  kiemGanNhat = { luc: Date.now(), song };
  if (song) baoRamboOk();
  return song;
}

/** Lần gõ cửa rambo gần nhất (mũi dò / app / admin) — cho trang admin. `null` = chưa gõ lần nào từ lúc khởi động. */
export function lanKiemRamboGanNhat(): { luc: number; song: boolean } | null { return kiemGanNhat; }

/**
 * Đọc danh sách model của rambo (`GET /v1/models`, kèm khoá) ⇒ nhớ để `ramboSonic()` chọn Sonnet mới nhất.
 * ⚠️ Danh sách là QUẢNG CÁO (trả 200 kể cả không khoá) — không chứng minh gọi được; `thuRambo()` mới gọi thật.
 */
export async function docModelRambo(): Promise<string[] | null> {
  const ep = congRamboCauHinh(); // 22/10: CT Work dùng rambo theo cờ riêng ⇒ đọc danh sách kể cả khi công tắc chung tắt
  if (!ep) return null;
  try {
    const r = await fetch(`${ep.root}/v1/models`, {
      headers: { 'x-api-key': ep.key ?? '', 'anthropic-version': '2023-06-01' },
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) return null;
    const j = await r.json() as { data?: Array<{ id?: unknown }> };
    const ids = (j.data ?? []).map((x) => String(x.id ?? '')).filter(Boolean);
    if (ids.length) datDsModelRambo(ids);
    return ids;
  } catch {
    return null;
  }
}

export interface KetQuaThuRambo {
  luc: number;
  coCauHinh: boolean;
  dsModel: string[] | null;
  models: Array<{ model: string; ok: boolean; ms: number; loi?: string }>;
}
let thuGanNhat: KetQuaThuRambo | null = null;
export function ketQuaThuRamboGanNhat(): KetQuaThuRambo | null { return thuGanNhat; }

/**
 * NÚT "THỬ RAMBO" của admin (19/10/2026): đọc danh sách model + gọi RẤT NGẮN (`max_tokens: 1`, một chữ, hạn 20 s)
 * từng model đưa vào. Rambo là gói trả trọn ⇒ không tốn tiền theo token. Câu lỗi cắt 160 ký tự, KHÔNG BAO GIỜ kèm
 * khoá. Gọi được ⇒ đóng cầu dao (`baoRamboOk`); mọi model hỏng ⇒ không tự mở cầu dao (để lượt thật quyết).
 */
export async function thuRambo(models: string[]): Promise<KetQuaThuRambo> {
  const ep = congRamboCauHinh();
  const ra: KetQuaThuRambo = { luc: Date.now(), coCauHinh: Boolean(ep), dsModel: null, models: [] };
  if (!ep) { thuGanNhat = ra; return ra; }
  ra.dsModel = await docModelRambo();
  ra.models = await Promise.all([...new Set(models)].slice(0, 8).map(async (model) => {
    const t0 = Date.now();
    try {
      const r = await fetch(`${ep.root}/v1/messages`, {
        method: 'POST',
        headers: { 'x-api-key': ep.key ?? '', 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model, max_tokens: 1, messages: [{ role: 'user', content: 'ok' }] }),
        signal: AbortSignal.timeout(20_000),
      });
      const ms = Date.now() - t0;
      if (r.ok) return { model, ok: true, ms };
      const chu = (await r.text().catch(() => '')).replace(/sk-[\w-]+/g, 'sk-***').slice(0, 160);
      return { model, ok: false, ms, loi: `HTTP ${r.status} ${chu}` };
    } catch (e) {
      return { model, ok: false, ms: Date.now() - t0, loi: String((e as Error).message || e).slice(0, 160) };
    }
  }));
  const song = ra.models.some((m) => m.ok);
  kiemGanNhat = { luc: Date.now(), song };
  if (song) baoRamboOk();
  thuGanNhat = ra;
  return ra;
}

function batDauDo(): void {
  if (dangDo) return;
  dangDo = true;
  const nhip = setInterval(() => {
    if (!ramboDangNghi()) { clearInterval(nhip); dangDo = false; return; }
    void goCuaRambo().then((ok) => {
      if (!ok) return;
      clearInterval(nhip);
      dangDo = false;
      baoRamboOk();
      logger.info('[llm] rambo đã sống lại — đóng cầu dao, quay về cổng chính ngay');
    });
  }, DO_LAI_MS);
  // Không giữ tiến trình sống chỉ vì một cái hẹn giờ.
  (nhip as unknown as { unref?: () => void }).unref?.();
}

/**
 * ⚠️⚠️ VIỆC MÀ NƠI GỌI CHỈ NÓI ĐƯỢC GIAO THỨC OPENAI — KHÔNG ĐƯỢC ĐẨY SANG RAMBO.
 *
 * Rambo CHỈ mở tuyến Anthropic (`/v1/messages`). Ba chỗ dưới đây nhận điểm cuối
 * rồi `fetch` thẳng bằng body kiểu OpenAI và KHÔNG hề đọc `ep.giaoThuc`:
 *   • `src/services/cv/llm/index.ts`   → cv_parse · cv_critique · cv_writing
 *   • `src/services/docTools/vision.ts` → doc_ocr · vo_viet_lai
 *   • `src/services/agent/datTen.ts`    → cv_parse
 * Đẩy chúng sang rambo thì `chatUrlOf()` gọi ĐÚNG URL nhưng BODY sai khung ⇒
 * hỏng CÂM, không báo lỗi rõ ràng — đúng cái bẫy đã ghi ngày 04/09/2026 với
 * exam_tutor ("stream produced no text").
 *
 * Nên chặn ở đây, chỗ DUY NHẤT ráp {địa chỉ + khoá}, thay vì trông vào việc mỗi
 * nơi gọi tự nhớ. Muốn mấy việc này cũng lên rambo thì phải dạy nơi gọi nói
 * giao thức Anthropic trước (xem cách `interview/llm/index.ts` chọn provider
 * theo `ep.giaoThuc`), rồi mới bỏ tên khỏi danh sách này.
 */
// `ve_net` có mặt vì lý do KHÁC: nó gọi qua `llmComplete` (hiểu cả hai giao
// thức), nhưng chất lượng nét vẽ đo được chỉ tốt trên `gpt-6-sol` — đi rambo là
// ra model Claude vẽ kém hơn hẳn.
// `work_agent` (đợt 3C): agent BUILTIN của CT Work có trần TIỀN riêng tính theo model của `PURPOSE_MODEL` — đi rambo thì
// `modelFor()` đổi ngầm sang opus và trần mất nghĩa, nên giữ ở modelapi.
const VIEC_CHI_OPENAI = new Set<LlmPurpose>(['cv_parse', 'cv_critique', 'cv_writing', 'doc_ocr', 've_net', 'vo_viet_lai', 'study_plan', 'study_verify', 'study_coach', 'creator_script', 'work_agent', 'work_setup', 'chat_vision']);

/**
 * Việc KHÔNG BAO GIỜ đi rambo vì lý do TỐC ĐỘ (19/10/2026, chủ app chốt khi bật lại rambo): `language_tutor` —
 * phòng Luyện nói / Trò chuyện CuongMini đi cổng chính hãng (CuongMini Heshin 5.5, không nghĩ, chảy chữ) ở
 * `ielts/troChuyen/troChuyenLuong.service.ts`; đường lùi của nó (`llmComplete`) và các việc ngoại ngữ khác cùng
 * purpose cần chữ đầu sớm — rambo chậm hơn. Rambo bật hay tắt thì việc này vẫn đi modelapi (`gpt-6-sol`, effort low).
 */
const VIEC_KHONG_RAMBO = new Set<LlmPurpose>(['language_tutor']);

/**
 * Việc này có được đi gwai không (khi gwai bật). THUẦN — test đọc.
 * 10/11/2026: thêm điều kiện model phải là `claude-*`. gwai CHỈ phục vụ Claude; việc nào `PURPOSE_MODEL` trỏ model
 * `gpt-*` (ảnh/OCR, bulk, cấu trúc JSON của Vở iPad, agent_code…) phải Ở LẠI modelapi — gửi model gpt lên tuyến
 * Anthropic của gwai là 404/khung sai, hỏng CÂM. Nhờ vậy không cần liệt kê tay từng việc vào `VIEC_CHI_OPENAI`.
 */
export function viecDiRambo(purpose: LlmPurpose): boolean {
  return !VIEC_CHI_OPENAI.has(purpose) && !VIEC_KHONG_RAMBO.has(purpose)
    && String(PURPOSE_MODEL[purpose] ?? '').startsWith('claude-');
}

export function endpointFor(purpose: LlmPurpose): LlmEndpoint {
  // Đặt TRƯỚC nhánh máy nhà: `agent_code` nằm trong `TOOL_PURPOSES` nên nó
  // không bao giờ đi máy nhà, nhưng thứ tự này nói rõ ý định.
  //
  // Cầu dao đang mở (cổng vừa hỏng, hết tiền, hết hạn khoá) ⇒ MỌI việc sang modelapi. Trước 24/12/2026 phòng lab và gia sư phòng thi
  // vẫn bị giữ ở cổng đang hỏng, vì hồi đó modelapi chưa có model nào làm được hai việc này.
  const rieng = congAgent();
  if (rieng && viecDiRambo(purpose) && !ramboDangNghi()) return rieng;
  const root = localRoot();
  if (root && !VISION_PURPOSES.has(purpose) && !TOOL_PURPOSES.has(purpose) && localPurposes().has(purpose) && process.env.LLM_LOCAL_API_KEY) {
    return { root, key: process.env.LLM_LOCAL_API_KEY, local: true, label: 'may-nha' };
  }
  // Khoá theo NHÓM của model việc này dùng — xem `gatewayKeyFor`. Đây là nơi
  // DUY NHẤT ráp {địa chỉ + khoá}, nên chỉ cần đúng một chỗ này biết chuyện.
  //
  // ⚠️ PHẢI là `modelCong`, KHÔNG được là `modelFor`. `modelFor` hỏi ngược lại
  // `endpointFor` để biết việc này có chạy ở máy nhà không ⇒ gọi vòng vô tận,
  // và nó nổ bằng "Maximum call stack size exceeded" — một câu chẳng nhắc gì
  // tới model hay khoá. Đã dính thật 18/08 và chỉ lộ ra khi CHẠY.
  //
  // ⚠️⚠️ LÚC LÙI THÌ KHOÁ PHẢI THEO MODEL LÙI, KHÔNG THEO `PURPOSE_MODEL`.
  // Khi cầu dao rambo mở, `modelFor()` bỏ qua `PURPOSE_MODEL` và trả về
  // `MODELAPI_DU_PHONG`. Nếu khoá ở đây vẫn chọn theo `PURPOSE_MODEL` thì hai
  // bên lệch NHÓM: ví dụ `chat_max` (bản đồ nói `gpt-5.6-sol`) sẽ lấy khoá
  // nhóm GPT nhưng gửi lên model `claude-opus-4-8` ⇒ cổng trả 401/503, và lỗi
  // đó CHỈ hiện ra đúng lúc rambo đang sập — tức lúc tệ nhất, và lúc khó đối
  // chứng nhất. Lệch này đã âm thầm tồn tại từ 07/09 theo chiều ngược lại
  // (việc dùng model `claude-*` lấy khoá nhóm CLAUDE rồi gửi `gpt-5.6-sol`).
  return { root: gatewayRoot(), key: gatewayKeyFor(modelSeDungOCong(purpose)), local: false, label: 'cong' };
}

/** Model mà việc này sẽ gửi lên CỔNG modelapi lúc này (tính cả cầu dao rambo). Khoá phải theo nó. */
function modelSeDungOCong(purpose: LlmPurpose): string {
  return ramboDangNghi()
    ? (process.env[`LLM_MODEL_${purpose.toUpperCase()}`]?.trim() || MODELAPI_DU_PHONG)
    : modelCong(purpose);
}

/**
 * ============================================================
 * CÔNG TẮC CỔNG RAMBO (18/10/2026) — MẶC ĐỊNH TẮT
 * ============================================================
 *
 * Chủ app: rambo.ai.vn "đã hỏng thật ở AI Code và web" ⇒ gỡ khỏi đường chính
 * ở MỌI nơi, nhưng GIỮ MÃ để sau này cổng sống lại thì chỉ việc bật.
 *
 * Tắt ⇒ `congAgent()` trả `null` ⇒ mọi việc
 * đi modelapi theo `PURPOSE_MODEL`, không ai phải sửa thêm gì.
 *
 * Thứ tự quyết định:
 *   1. env `RAMBO_BAT=1` ⇒ BẬT (bất kể admin) · `RAMBO_BAT=0` ⇒ TẮT cứng.
 *   2. Công tắc trên trang admin (`app_settings.rambo_bat`, nạp vào bộ nhớ bởi
 *      `llm/congTacRambo.ts`) — mặc định TẮT.
 * Bật mà thiếu `AGENT_GATEWAY_BASE_URL`/`_API_KEY` thì vẫn coi như tắt.
 */
let ramboBatAdmin: boolean | null = null;
/** `null` = quản trị chưa đụng công tắc ⇒ có khoá là bật. */
export function datRamboBatAdmin(v: boolean | null): void { ramboBatAdmin = v; }
export function ramboBat(): boolean {
  const env = process.env.RAMBO_BAT?.trim();
  if (env === '1' || env === 'true') return true;
  if (env === '0' || env === 'false') return false;
  // 24/12/2026: công tắc trên trang quản trị thắng. Trước đó có khoá là luôn bật, bấm Tắt không có tác dụng gì.
  if (ramboBatAdmin !== null) return ramboBatAdmin;
  // 10/11/2026: gwai là cổng Claude CHÍNH ⇒ mặc định BẬT khi có khoá gwai
  // (khác rambo cũ mặc định tắt). Thiếu khoá ⇒ `congAgent()` trả null nên vẫn
  // coi như tắt.
  return Boolean(process.env.GWAI_API_KEY?.trim() || process.env.AGENT_GATEWAY_API_KEY?.trim());
}

/**
 * ============================================================
 * CỔNG RIÊNG CHO AGENT LẬP TRÌNH
 * ============================================================
 *
 * Người dùng tự mở một cổng Anthropic riêng (`rambo.ai.vn`) và muốn AI Code
 * chạy hẳn qua đó. Nó KHÔNG thay cổng chung: chat, CV, bản tin… vẫn đi
 * modelapi. Chỉ một số việc đổi đường — ban đầu chỉ
 * `agent_code`, từ 20/09/2026 thêm `exam_tutor` (CuongMini) — vì người dùng
 * xác nhận "cứ dùng thoải mái, chất lượng là được" cho cả hai, không riêng
 * agent_code.
 *
 * ─── ĐO THẬT 19/08/2026, TRƯỚC KHI VIẾT DÒNG NÀO ───
 * Đường đúng KHÔNG phải `/v1/...` như mọi cổng khác — nó nằm ở
 * `/api/claude/v1/...`, và tôi chỉ tìm ra nhờ đọc trang `/huong-dan` của
 * chính họ. `GET /v1/models` ở gốc trả 200 KỂ CẢ KHI KHÔNG CÓ KHOÁ, nên
 * danh sách model ở đó chỉ là quảng cáo, không chứng minh gì.
 *
 * Đo trên đúng đường thật, cả 6 model, có gọi tool:
 *
 *   claude-sonnet-4-6  mẩu đầu 2.455ms   claude-opus-4-6  3.183ms
 *   claude-sonnet-5    mẩu đầu 2.460ms   claude-opus-4-7  3.456ms
 *   claude-haiku-4-5   mẩu đầu 2.903ms   claude-opus-4-8  4.706ms
 *
 * Cả 6 gọi tool đúng (`finish_reason: tool_calls`) và CHẢY DẦN THẬT — trải
 * 308–950ms giữa mẩu đầu và mẩu cuối. Khác hẳn modelapi (121 mẩu về cùng một
 * mili giây), nên chữ ở AI Code sẽ hiện dần thay vì đứng im rồi đổ một cục.
 *
 * ⚠️ CỔNG NÀY KHÔNG TÔN TRỌNG `max_tokens`. Đặt 24, nó trả về 103 token và
 * kết thúc bằng `stop`. Nghĩa là mọi trần chi phí trong mã đều VÔ HIỆU với
 * nó — chấp nhận được vì đây là cổng riêng của người dùng, nhưng đừng bao giờ
 * suy ra rằng cổng khác cũng thế.
 *
 * ⚠️ Nhận cả `Authorization: Bearer` lẫn `x-api-key` (đo cả hai, đều 200),
 * nên không phải sửa header ở `goiCongCoLuoiDo`. Thiếu cả hai thì 401.
 */
export function congAgent(): LlmEndpoint | null {
  if (!ramboBat()) return null;
  return congRamboCauHinh();
}

/** Điểm cuối rambo theo CẤU HÌNH (`AGENT_GATEWAY_BASE_URL` + `_API_KEY`) — KHÔNG xét công tắc toàn cục. */
export function congRamboCauHinh(): LlmEndpoint | null {
  // 10/11/2026: cổng Claude rẻ chuyển từ rambo.ai (chết) sang gwai
  // (`https://1gw.gwai.cloud`, tuyến Anthropic `/v1/messages` chuẩn — client
  // ghép `${root}/v1/messages` + `x-api-key` nên cắm thẳng). Vẫn đọc
  // `AGENT_GATEWAY_*` làm lớp tương thích ngược, nhưng prod dùng `GWAI_*`.
  const root = (process.env.GWAI_BASE_URL || process.env.AGENT_GATEWAY_BASE_URL)?.trim().replace(/\/+$/, '');
  const key = (process.env.GWAI_API_KEY || process.env.AGENT_GATEWAY_API_KEY)?.trim();
  if (!root || !key) return null;
  return { root, key, local: false, label: 'cong-agent', giaoThuc: 'anthropic' };
}

/**
 * ============================================================
 * CT WORK ƯU TIÊN RAMBO — CỜ RIÊNG (22/10/2026)
 * ============================================================
 * Chủ web chốt: trợ lý CT Work (work_assistant / work_spec_review / work_digest + ảnh) MẶC ĐỊNH đi rambo (gói trọn ⇒ chi
 * phí biên 0) bằng Sonnet mới nhất rambo có (`ramboSonic()`), KỂ CẢ khi công tắc rambo toàn cục đang tắt. Chuỗi lùi tự
 * động (xem `services/work/aiCong.ts`): rambo → cổng Anthropic chính hãng ("CuongMini Code Max") → modelapi `gpt-6-sol`.
 * Tắt riêng cho CT Work: `CTWORK_RAMBO=0`. Thiếu cấu hình rambo ⇒ coi như tắt.
 */
export function ctworkDiRambo(): LlmEndpoint | null {
  /* 10/11/2026: gwai (Claude rẻ) là cổng chính ⇒ CT Work (work_assistant…) đi gwai Sonnet, MẶC ĐỊNH BẬT khi gwai
     cấu hình. `CTWORK_RAMBO=0` tắt cứng (về thẳng chính hãng); `=1` ép bật. `congRamboCauHinh()` trả null nếu chưa
     cấu hình gwai ⇒ tự về chính hãng. (Trước 27/10 từng mặc định tắt khi rambo.ai chết — nay gwai thay chỗ.) */
  const env = process.env.CTWORK_RAMBO?.trim();
  if (env === '0' || env === 'false') return null;
  return congRamboCauHinh();
}

/**
 * Model Anthropic đi cổng RIÊNG (rambo), vì modelapi KHÔNG phục vụ được chúng.
 *
 * ─── ĐO THẬT 20/08/2026, bằng chính khoá production ───
 *
 * `GET /v1/models` của modelapi LIỆT KÊ đủ 6 model Claude cho khoá này —
 * `claude-fable-5`, `opus-4-6/4-7/4-8`, `sonnet-4-6`, `sonnet-5`. Nhưng gọi
 * thật thì KHÔNG cái nào trả lời:
 *
 *   claude-sonnet-5     HTTP 500 "Upstream request failed" — 3/3 lần
 *   claude-sonnet-4-6   hết giờ (>25s)
 *   claude-opus-4-8     hết giờ (>25s)
 *   claude-haiku-4-5    HTTP 503
 *
 * Chính `MODEL_INFO` trong file này cũng đã ghi `⚠ chưa mua được` cho
 * `claude-sonnet-5` — nhưng `PURPOSE_MODEL` vẫn trỏ **8 việc** vào nó:
 * chat_pro · exam_grade · language_tutor · codelab_coach · cv_writing ·
 * interview_grade · interview_generate · agent_code. Cả tám đều đang ăn
 * 500/hết giờ rồi mới lùi, và người dùng thấy "hỏi câu ngắn đợi 1-2 phút".
 *
 * Cùng lúc đó, rambo phục vụ đúng những model ấy — đo cùng một câu:
 *
 *   claude-haiku-4-5   chữ đầu 2.202ms · trọn 5.799ms · trải 3.597ms
 *   claude-sonnet-5    chữ đầu 3.015ms · trọn 7.724ms · trải 4.690ms
 *   claude-sonnet-4-6  chữ đầu 3.569ms · trọn 6.533ms · trải 2.886ms
 *   claude-opus-4-8    chữ đầu 4.038ms · trọn 9.188ms · trải 5.113ms
 *
 * Cột "trải" là khoảng giữa mẩu đầu và mẩu cuối: rambo CHẢY DẦN THẬT, nên chữ
 * hiện dần thay vì đứng im rồi đổ một cục.
 *
 * ⚠️ Cổng này KHÔNG tôn trọng `max_tokens` (đặt 24, trả 103). Mọi trần token
 * trong mã đều vô hiệu với nó — chấp nhận được vì là cổng riêng của người
 * dùng, nhưng đừng suy ra rằng cổng khác cũng thế.
 *
 * Tắt bằng `ANTHROPIC_QUA_CONG_RIENG=false` nếu modelapi mở lại kênh Claude.
 */
export function congAnthropic(model: string, tuyen: 'messages' | 'chat' = 'messages'): { url: string; key: string } | null {
  if (process.env.ANTHROPIC_QUA_CONG_RIENG === 'false') return null;
  if (!isAnthropicModel(model)) return null;
  const rieng = congAgent();
  // `congAgent()` đã chốt cả root lẫn key, nhưng `LlmEndpoint.key` khai là
  // `string | undefined` nên phải nói lại ở đây — và nói bằng điều kiện thật,
  // đừng bằng `!`: cái ép kiểu đó sẽ im lặng gửi `Bearer undefined`.
  if (!rieng?.key) return null;
  // Rambo mở CẢ HAI tuyến. Đo thật 20/08 trên `/v1/chat/completions`:
  // claude-sonnet-5 chữ đầu 3.015ms, 12 mẩu, trải 4.690ms — chảy dần thật.
  const duong = tuyen === 'chat' ? '/v1/chat/completions' : '/v1/messages';
  return { url: `${rieng.root}${duong}`, key: rieng.key };
}

/**
 * Cổng dự phòng khi máy nhà / rambo không trả lời. Luôn là cổng, không bao giờ ngược lại.
 *
 * ⚠️ Truyền `model` sẽ LÙI TỚI để khoá khớp NHÓM của model đó (xem `gatewayKeyFor`).
 * Không truyền ⇒ khoá mặc định (nhóm claude). 25/09/2026: nhánh "rambo hỏng" gọi hàm
 * này không kèm model rồi gửi `gpt-5.6-sol` bằng khoá nhóm claude ⇒ cổng trả
 * `503 No available channel … under group claude`, nên ĐƯỜNG LÙI chết đúng lúc
 * đường chính chết — trợ lý CT Work báo "Internal Server Error".
 */
export function fallbackEndpoint(model?: string): LlmEndpoint {
  return { root: gatewayRoot(), key: model ? gatewayKeyFor(model) : gatewayKey(), local: false, label: 'cong' };
}

// ─── Xếp hàng trên máy nhà ─────────────────────────────────────────

/**
 * Việc nào được chen trước việc nào khi máy nhà bận.
 *
 * Máy nhà có ĐÚNG MỘT luồng (`--parallel 1`, đo 14/08/2026). Bốn lượt cùng
 * lúc xếp thành 3,36 · 6,72 · 10,11 · 13,48 giây — nên thứ tự ở đây không
 * phải chuyện thẩm mỹ, nó là chênh lệch 10 giây giữa robot đáp ngay và robot
 * đứng câm. Chi tiết trong `hangDoi.ts`.
 */
const UU_TIEN: Partial<Record<LlmPurpose, MucUuTien>> = {
  // Có người đang đứng trước mặt con robot và chờ nó trả lời.
  robot_voice: 'robot',
  // Chạy nền, không ai ngồi xem ⇒ nhường mọi thứ khác.
  language_bulk: 'nen',
  codelab_bulk: 'nen',
  exphub_doc: 'nen',
  news_bulletin: 'nen',
  video_lenh: 'nen',
  // CT Work đợt 3C: agent BUILTIN chạy nền ⇒ qua trần MỀM như việc nền (budget.ts). KHÔNG dùng feature bulk_gen/news
  // (LLM_BACKGROUND_ENABLED=false chặn im) — feature là 'work', chỉ mức ưu tiên là 'nen'.
  work_agent: 'nen',
  plan_review: 'nguoi',
};

export function uuTienCua(purpose: LlmPurpose): MucUuTien {
  return UU_TIEN[purpose] ?? 'nguoi';
}

export interface DiemCuoiDaXep {
  ep: LlmEndpoint;
  /** BẮT BUỘC gọi khi xong, luôn đặt trong `finally`. An toàn khi gọi lại. */
  tra: () => void;
  choMs: number;
  /** Có giá trị khi bị đẩy sang cổng thay vì chờ — cho log và trang quản trị. */
  lyDo?: string;
}

/**
 * ⭐ ĐÂY LÀ HÀM MỌI CHỖ NÊN GỌI, thay cho `endpointFor()` trần.
 *
 * Nó làm đúng hai việc mà `endpointFor()` không làm:
 *   1. Xếp hàng theo ưu tiên khi đích đến là máy nhà (robot chen đầu).
 *   2. Khi hàng đầy hoặc robot đang giữ máy, nó **đổi luôn đích sang cổng**
 *      thay vì bắt người dùng chờ. Người gọi không cần biết chuyện đó xảy ra.
 *
 * Đích đến là cổng thì hàm trả về ngay lập tức, không đụng gì tới hàng đợi —
 * cổng lo phần chịu tải của nó, không phải việc của ta.
 *
 * ```ts
 * const { ep, tra } = await xinDiemCuoi('cv_parse');
 * try {
 *   await fetch(chatUrlOf(ep), { ... });
 * } finally {
 *   tra();               // ⚠️ quên dòng này là mất một slot vĩnh viễn
 * }
 * ```
 */
export async function xinDiemCuoi(purpose: LlmPurpose): Promise<DiemCuoiDaXep> {
  const ep = endpointFor(purpose);
  if (!ep.local) return { ep, tra: () => {}, choMs: 0 };

  const ve = await xinSlot(uuTienCua(purpose));
  if (ve.duoc) return { ep, tra: ve.tra, choMs: ve.choMs };

  // Bị đẩy ra cổng. KHÔNG phải lỗi — đây chính là việc lớp 2 sinh ra để làm.
  return { ep: fallbackEndpoint(modelSeDungOCong(purpose)), tra: () => {}, choMs: ve.choMs, lyDo: ve.lyDo };
}

/** `POST` cho một điểm cuối bất kỳ. */
export function chatUrlOf(ep: LlmEndpoint): string {
  return ep.giaoThuc === 'anthropic'
    ? `${ep.root}/v1/messages`
    : `${ep.root}/v1/chat/completions`;
}

/**
 * Model cho một công việc.
 *
 * Máy nhà chỉ phục vụ MỘT model, và tên của nó không nằm trong bảng của cổng —
 * nên khi việc đi máy nhà thì tên model cũng phải đổi theo, nếu không
 * llama-server nhận một cái tên nó không biết. `LLM_MODEL_<PURPOSE>` vẫn đè
 * lên tất cả, để còn ghim từng việc một khi cần.
 */
/**
 * Model của một việc KHI ĐI QUA CỔNG — thuần tra bảng, không hỏi gì ai.
 *
 * Tách riêng khỏi `modelFor` vì `endpointFor` cần biết model để chọn khoá,
 * còn `modelFor` lại cần biết điểm cuối để biết có phải máy nhà không. Hai
 * chiều đó gặp nhau là vòng lặp vô tận (xem chú thích trong `endpointFor`).
 */
function modelCong(purpose: LlmPurpose): string {
  const env = process.env[`LLM_MODEL_${purpose.toUpperCase()}`];
  return env?.trim() || modelBanDo(purpose);
}
/**
 * Model của việc TỰ GỌI cổng modelapi mà không qua `llmComplete` (chat miễn phí). Khác `modelCong`: tên `claude-*` trong bảng được giữ
 * nguyên, không đổi sang model lùi khi rambo tắt, vì `chat_free` chọn model theo giá ĐO THẬT của chính cổng này.
 */
export const modelTuGoi = (purpose: LlmPurpose): string => modelGoiDuoc(process.env[`LLM_MODEL_${purpose.toUpperCase()}`]?.trim() || PURPOSE_MODEL[purpose]);

/**
 * Model theo BẢN ĐỒ `PURPOSE_MODEL`, có tính công tắc rambo (chủ app chốt 18/10/2026: "về 6-sol hết").
 * Các dòng `claude-*` ở bản đồ được viết cho thời đi cổng rambo (gói trả trọn). Rambo TẮT ⇒ gọi Claude qua
 * modelapi là trả theo token, giá ~3,3× mua thẳng + đọc đệm tính đủ ×2 — nên việc đó chạy `MODELAPI_DU_PHONG`
 * (gpt-6-sol), đúng như mấy ngày rambo hỏng nó đã tự rơi về. Muốn giữ Claude cho MỘT việc: đặt
 * `LLM_MODEL_<VIỆC>=claude-…` (env luôn thắng, không cần deploy). Rambo bật lại ⇒ bản đồ gốc tự quay về.
 */
function modelBanDo(purpose: LlmPurpose): string {
  const m = PURPOSE_MODEL[purpose];
  /* 19/10/2026: việc KHÔNG đi rambo (kể cả khi rambo BẬT — `language_tutor`) cũng không được gọi Claude qua
     modelapi (giá ~3,3×) ⇒ cùng luật với rambo tắt. */
  if ((!ramboBat() || !viecDiRambo(purpose)) && m.startsWith('claude-')) return MODELAPI_DU_PHONG;
  /* 24/12/2026: bảng viết cho gwai, có tên modelapi KHÔNG bán (`claude-sonnet-5-5` của gia sư phòng thi) ⇒ gọi là 503 vĩnh viễn, đúng lúc gwai vừa hỏng. */
  return banOCong('modelapi', m) ? m : MODELAPI_DU_PHONG;
}

/**
 * MODEL MỖI CỔNG THẬT SỰ BÁN, đọc `GET /v1/models` của từng khoá ngày 24/12/2026. Gọi tên ngoài danh sách là 503 "No available channel", nghe như cổng bận nhưng vĩnh viễn.
 * `gateway.test.ts` đối chiếu mọi bảng model trong mã với danh sách này. Cổng đổi hàng thì sửa ở đây.
 */
export const BAN_O_CONG: Readonly<Record<'modelapi' | 'gwai', ReadonlySet<string>>> = {
  modelapi: new Set(['claude-fable-5', 'claude-fable-5-2', 'claude-haiku-5-5', 'claude-opus-4-6', 'claude-opus-4-7', 'claude-opus-4-8', 'claude-opus-5', 'claude-opus-5-5', 'claude-opus-5-6', 'claude-sonnet-4-6', 'claude-sonnet-5', 'claude-sonnet-5-6',
    'codex-auto-review', 'gpt-5.6-luna', 'gpt-5.6-sol', 'gpt-5.6-terra', 'gpt-6-astra', 'gpt-6-luna', 'gpt-6-sol', 'gpt-6.1-sol', 'gpt-6.1-terra', 'gpt-6.2-astra', 'gpt-6.2-sol', 'gpt-6.3-astra']),
  gwai: new Set(['claude-fable-5', 'claude-fable-5-1', 'claude-fable-5-2', 'claude-haiku-4-5', 'claude-haiku-5-5', 'claude-opus-4-6', 'claude-opus-4-7', 'claude-opus-4-8', 'claude-opus-5', 'claude-opus-5-5', 'claude-opus-5-6', 'claude-sonnet-4-6', 'claude-sonnet-5', 'claude-sonnet-5-5', 'claude-sonnet-5-6']),
};
export const banOCong = (cong: 'modelapi' | 'gwai', model: string): boolean => BAN_O_CONG[cong].has(model);
/** Cổng trả lời "không có model này": đổi model thì qua, gửi lại y nguyên thì không bao giờ. */
export const laLoiKhongBanModel = (thong: string): boolean => /model_not_found|no available channel|unknown provider|not supported by any/i.test(thong);

/**
 * Model cho ĐƯỜNG RAMBO. Người dùng bảo "đừng tiết kiệm", nên mặc định là
 * `claude-opus-4-8` — model mạnh nhất cổng này có.
 *
 * Ngoại lệ DUY NHẤT là mấy việc nền chạy hàng chục nghìn lượt (phân loại
 * chương, sinh nội dung hàng loạt): ở đó `claude-sonnet-5` được chọn không
 * phải để tiết kiệm tiền mà vì THỜI GIAN — đo thật 19/08: opus-4-8 mất 4.706ms
 * tới mẩu đầu còn sonnet-5 chỉ 2.460ms, tức gần gấp đôi. Với 15.406 câu thì
 * chênh lệch đó là nhiều giờ đồng hồ, mà chất lượng phân loại một câu hỏi vào
 * chương thì sonnet-5 đã thừa sức.
 */
/*
 * ⚠️ 26/09/2026: `claude-opus-4-8` → `claude-opus-5`. Cổng rambo mở thêm
 * opus-5 và người dùng chốt: *"cứ opus 5 thay vì 4.8 như cũ, do opus 5 rẻ hơn
 * và tốt hơn"* — áp cho MỌI tính năng AI trên web đi đường này (CT Work, gia
 * sư bài học, Code Lab, phòng thi, phòng Lab…). Đã gọi thật bằng khoá mới:
 * trả 200, đúng tên model. Muốn quay lại từng việc: `LLM_MODEL_<VIỆC>=…`.
 */
const RAMBO_MODEL_MANH = 'claude-opus-5-5';
/** Model NHẸ trên gwai cho việc free/ít tốn (chat_free_fallback, note_format). */
const RAMBO_MODEL_NHE = 'claude-haiku-5-5';

/**
 * ============================================================
 * SONNET MỚI NHẤT RAMBO CÓ (19/10/2026)
 * ============================================================
 * Chủ app chốt: CuongMini Default (AI Code) và mọi việc AI của CT Work chạy **Claude Sonnet 5.5 trên rambo** NẾU
 * rambo có model đó, không thì Sonnet mới nhất rambo có. Đo 19/10/2026 `GET /api/claude/v1/models` (không khoá —
 * danh sách quảng cáo): opus-5, fable-5, opus-4-8/4-7/4-6, **sonnet-5**, sonnet-4-6, haiku-4-5 — CHƯA có
 * `claude-sonnet-5-5` ⇒ hiện chạy `claude-sonnet-5`. Danh sách đọc lại mỗi 10 phút khi rambo bật
 * (`llm/congTacRambo.ts`) ⇒ rambo thêm 5.5 là tự lên, không cần deploy. Ép tay: env `RAMBO_MODEL_SONIC`.
 */
const SONNET_THU_TU = ['claude-sonnet-5-5', 'claude-sonnet-5', 'claude-sonnet-4-6'];
let dsModelRambo: { luc: number; ids: string[] } | null = null;
/** Ghi danh sách model rambo vừa đọc (`GET /v1/models`). */
export function datDsModelRambo(ids: string[], luc = Date.now()): void {
  dsModelRambo = { luc, ids: ids.filter((x) => typeof x === 'string').slice(0, 100) };
}
export function docDsModelRamboDaNho(): { luc: number; ids: string[] } | null { return dsModelRambo; }
/** Sonnet mới nhất rambo có — model của CuongMini Default / Classic Sonic và việc CT Work trên rambo. */
export function ramboSonic(): string {
  const env = process.env.RAMBO_MODEL_SONIC?.trim();
  if (env) return env;
  const ids = dsModelRambo?.ids ?? [];
  return SONNET_THU_TU.find((m) => ids.includes(m)) ?? 'claude-sonnet-5';
}
/**
 * Việc đi gwai bằng SONNET 5.5 (không phải opus): việc tương tác hằng ngày — chất lượng cao mà RẺ hơn opus ~3×.
 * gwai sống ⇒ sonnet-5-5; sập ⇒ `MODELAPI_DU_PHONG` (gpt-6-sol). (10/11/2026 mở rộng từ 3 việc CT Work ra mọi việc
 * tương tác thường ngày; chỉ chat_max + lab_room giữ opus — xem `RAMBO_MODEL_MANH`.)
 */
export const RAMBO_VIEC_SONNET = new Set<LlmPurpose>([
  'work_assistant', 'work_spec_review',
  'chat_pro', 'interview_grade', 'interview_generate', 'codelab_coach', 'course_tutor',
  'academy_advisor', 'finance_advisor', 'exam_grade', 'remix_coach', 'exam_tutor',
]);
/** Việc đi gwai bằng HAIKU 5.5 — nhẹ, rẻ nhất (free fallback, sắp xếp lại trang Notes). */
export const RAMBO_VIEC_HAIKU = new Set<LlmPurpose>(['chat_free_fallback', 'note_format']);
/**
 * ⚠️ THU HẸP 14/09/2026. Trước đây danh sách này gồm cả `codelab_bulk`,
 * `language_bulk`, `exphub_doc`, `cv_parse` — tức bài tập Code Lab, nội dung
 * học ngoại ngữ và việc đọc CV đều chạy model yếu hơn.
 *
 * Người dùng chốt: *"mấy tính năng như AI giải thích, AI hướng dẫn học từng
 * bài, review code… cứ dùng opus 4.8 không giới hạn, vì nó cần độ chính xác +
 * chất lượng"*. Đó chính là những thứ nằm trong danh sách cũ — chúng SINH RA
 * thứ người học đọc, nên chất lượng ở đó là chất lượng của cả khoá học.
 *
 * Còn lại đúng `news_bulletin`: nó mặc định TẮT (`TECH_NEWS_AUTOPOST=false`),
 * chạy hàng loạt không ai chờ, và lý do giữ model nhanh là THỜI GIAN chứ
 * không phải tiền — đo 19/08: opus-4-8 mất 4.706ms tới mẩu đầu, sonnet-5 chỉ
 * 2.460ms; nhân với hàng nghìn mục là nhiều giờ đồng hồ.
 */
const RAMBO_VIEC_HANG_LOAT = new Set<LlmPurpose>(['news_bulletin']);

/**
 * Model dùng khi PHẢI lùi về modelapi. Người dùng chỉ định `gpt-5.6-sol`.
 *
 * ⚠️ ĐO THẬT 07/09/2026: nhóm GPT của cổng đang **503 toàn bộ** —
 * `gpt-5.6-sol` VÀ `gpt-5.4-mini` đều hỏng, trong khi `LLM_GATEWAY_API_KEY_GPT`
 * CÓ trong `/opt/cuonghoangdev/.env`. Tức không phải thiếu khoá mà là kênh đã
 * đóng, và `modelGoiDuoc()` không cứu được (nó chỉ lùi khi THIẾU KHOÁ).
 * Cùng lúc đó `claude-sonnet-5` qua chính modelapi trả lời trong 2,6s — trái
 * với ghi chú 20/08 nói nhóm claude của modelapi không gọi được.
 *
 * ⇒ Chừng nào kênh GPT chưa mở lại, đặt biến này thành `claude-sonnet-5` thì
 * đường lùi mới thật sự có tác dụng:
 *     LLM_MODELAPI_DU_PHONG=claude-sonnet-5
 * Vặn được ngay trên VPS, không cần deploy.
 *
 * ─── ĐO LẠI 14/09/2026 — GHI CHÚ 07/09 Ở TRÊN ĐÃ CŨ ───
 * modelapi có HAI khoá, mỗi khoá một nhóm, và `GET /v1/models` chỉ liệt kê
 * nhóm của khoá đó (đo thật, hai danh sách rời nhau hoàn toàn):
 *   • `OPENAI_COMPAT_API_KEY` → nhóm CLAUDE: claude-opus-4-8 · claude-opus-4-7
 *     · claude-opus-4-6 · claude-sonnet-5 · claude-sonnet-4-6 · claude-fable-5(-1)
 *   • `LLM_GATEWAY_API_KEY_GPT` → nhóm GPT: gpt-6-astra · gpt-5.6-sol/terra/luna
 *     · gpt-5.5 · gpt-5.4 · codex-auto-review
 * `LLM_GATEWAY_API_KEY` đang TRỐNG trên production, nên khoá "mặc định" mà
 * `gatewayKey()` trả về chính là khoá nhóm CLAUDE.
 *
 * ⚠️ Đo bằng khoá SAI thì ra 401 và trông y như "kênh đã đóng" — tôi đã tự
 * mắc đúng bẫy đó ngày 14/09 khi gửi `LLM_GATEWAY_API_KEY` (rỗng) thay vì đi
 * đúng chuỗi dự phòng của `gatewayKey()`. Muốn đo tay thì phải dùng ĐÚNG chuỗi
 * đó, đừng đọc một tên biến rồi tin.
 *
 * Đo thật, cùng một câu hỏi, 3 lượt mỗi model:
 *   claude-opus-4-8 (modelapi)  12,0 · 7,2 · 8,1s   → TB 9,1s
 *   gpt-5.6-sol     (modelapi)   6,2 · 5,6 · 5,2s   → TB 5,7s
 *
 * ⇒ Đường lùi giữ **`gpt-5.6-sol`**.
 *
 * Tôi đã định đổi sang `claude-opus-4-8` cho "khỏi tụt chất lượng", và người
 * dùng bác lại bằng một dữ kiện tôi không có: **trên CHÍNH cổng này,
 * claude-opus-4-8 có giá 3,3× so với mua thẳng của hãng**, còn `gpt-5.6-sol`
 * thì rẻ hơn VÀ ổn định nhất trong các model ở đây.
 *
 * Nên "đừng giới hạn cổng dự phòng" không suy ra "dùng model đắt nhất": ở một
 * cổng bán lại có hệ số như vậy, chọn model đắt là trả thêm 3,3× cho một
 * chênh lệch chất lượng mà chưa ai đo được — trong khi RAMBO (gói đã trả
 * trọn, dùng bao nhiêu cũng thế) mới là nơi đáng xài opus thoải mái.
 *
 * ⚠️ Bài học chung cho chỗ này: giá của một model KHÔNG suy ra được từ tên nó
 * hay từ bảng giá của hãng — nó là hệ số của từng cổng bán lại. Muốn đổi model
 * ở đây thì phải biết hệ số, đừng suy từ "model nào mạnh hơn".
 */
const MODELAPI_DU_PHONG = process.env.LLM_MODELAPI_DU_PHONG?.trim() || 'gpt-6-sol';

/** Model lùi CUỐI ở modelapi (đã qua lưới thiếu khoá) — đường lùi cuối của chuỗi CT Work. */
export function modelDuPhongModelapi(): string {
  return modelGoiDuoc(MODELAPI_DU_PHONG);
}

export function modelFor(purpose: LlmPurpose, ep?: LlmEndpoint): string {
  const env = process.env[`LLM_MODEL_${purpose.toUpperCase()}`]?.trim();
  const diem = ep ?? endpointFor(purpose);
  // Đường rambo: chỉ phục vụ model Claude, nên bản đồ `PURPOSE_MODEL` (vốn đầy
  // tên `gpt-*` của modelapi) KHÔNG dùng được ở đây — lấy nhầm là 404/503.
  if (diem.label === 'cong-agent') return env || (
    RAMBO_VIEC_HAIKU.has(purpose) ? RAMBO_MODEL_NHE
    : RAMBO_VIEC_HANG_LOAT.has(purpose) || RAMBO_VIEC_SONNET.has(purpose) ? ramboSonic()
    : RAMBO_MODEL_MANH);
  // Lùi về modelapi: dùng model dự phòng người dùng chỉ định, trừ khi việc này
  // vốn đã trỏ vào một model gpt còn sống (giữ nguyên lựa chọn cũ nếu có).
  if (!diem.local && ramboDangNghi()) return modelGoiDuoc(env || MODELAPI_DU_PHONG);
  // ⚠️ `LLM_MODEL_<VIỆC>` phải THẮNG, kể cả khi việc này đang chạy ở máy nhà —
  // đó là cái van người ta vặn lúc đang chữa cháy, và một cái van bị nhánh
  // khác nuốt mất thì lần sau không ai tin nó nữa.
  if (diem.local) return env || process.env.LLM_LOCAL_MODEL?.trim() || 'qwen3.5-9b-local';
  // Lưới đỡ chỉ áp cho đường qua CỔNG (model máy nhà không cần khoá nhóm nào),
  // nhưng áp cho CẢ nhánh env: đặt tay một model của nhóm chưa cắm khoá thì
  // cũng chết y hệt, và đó lại là nhánh người ta dùng lúc đang vội.
  return modelGoiDuoc(env || modelBanDo(purpose));
}

/**
 * ============================================================
 * SUY LUẬN + TRẦN RA cho việc chạy model GPT (18/10/2026)
 * ============================================================
 *
 * Model GPT tính token SUY LUẬN vào `max_tokens`. Trần cũ của nhiều việc (1.500–4.000)
 * đặt cho thời Claude không suy luận ⇒ với `gpt-6-sol` nó vừa làm model "nghĩ ít"
 * (cổng mặc định `medium`), vừa có nguy cơ cắt cụt câu trả lời. Bảng dưới nâng
 * `reasoning_effort` cho việc cần nghĩ và đặt SÀN trần ra tương ứng — trần là
 * TRẦN, không phải chỉ tiêu: model chỉ viết thứ nó cần.
 *
 * Đo 18/10/2026: `gpt-6-sol` / `gpt-5.6-sol` nhận `low|medium|high|xhigh` (HTTP 200).
 * Đổi một việc không cần deploy: `LLM_EFFORT_<VIỆC>=low|medium|high|xhigh|off`.
 */
export type MucSuyLuan = 'low' | 'medium' | 'high' | 'xhigh';
const SUY_LUAN_THEO_VIEC: Partial<Record<LlmPurpose, MucSuyLuan>> = {
  /* Đo 18/10/2026 (gpt-6-sol, trước → sau):
     • interview_report: high ngang tiền/giờ (351 → 334 token ra, 11 s), nhận xét cụ thể hơn ⇒ GIỮ high.
     • exam_tutor: high 17,8 s → 51,8 s — vượt trần CHỜ CHỮ ĐẦU 40 s của gia sư thi (sẽ tự lùi cổng) ⇒ medium;
       phần cải thiện thật đến từ prompt mới (cấu trúc + tự kiểm), xem `examTutor.service.ts`.
     • lab_room: medium đã 92 s; high > 128 s (cổng trả 524 khi không stream) ⇒ medium. */
  // Người dùng đọc từng chữ / chấm điểm / dạy — nghĩ kỹ.
  exam_tutor: 'medium', lab_room: 'medium', interview_report: 'high', chat_max: 'high', cv_critique: 'high',
  study_verify: 'high', work_agent: 'high', codelab_bulk: 'high', doc_ocr: 'high',
  // Sinh nội dung có cấu trúc (JSON/nét vẽ/đồ thị) — vừa đủ.
  language_bulk: 'medium', language_weekly: 'medium', work_digest: 'medium', work_setup: 'medium', ve_net: 'medium', vo_viet_lai: 'medium', so_do_khoi: 'medium',
  mach_dien: 'medium', long_tieng_dich: 'medium', study_plan: 'medium', study_coach: 'medium', creator_script: 'medium', cv_writing: 'medium',
  exphub_doc: 'medium', news_bulletin: 'medium', plan_review: 'medium', video_lenh: 'medium',
  // Máy đọc / tra cứu nhỏ / độ trễ quan trọng.
  cv_parse: 'low', han_tra: 'low',
  // Dự án xuyên suốt khoá: JSON nhỏ / câu hỏi ngắn — nghĩ ít để rẻ + chữ đầu sớm (người học ngồi chờ).
  du_an_duyet: 'low', du_an_bao_ve: 'low',
  // Bot Messenger fanpage: câu trả lời ngắn từ kiến thức soạn sẵn — chữ đầu sớm quan trọng hơn nghĩ sâu.
  fb_page_bot: 'low',
  // Khách ngồi chờ chữ đầu.
  chat_free: 'low', chat_free_lui: 'low',
  /* 19/10/2026: gia sư/trò chuyện ngoại ngữ là lượt NÓI ngắn — đo gpt-6-sol không gửi effort (cổng mặc định
     medium): 2,4–3,7 s/lượt, 30–86 token suy luận cho câu trả lời 25–190 ký tự. `low` cho chữ đầu sớm hơn. */
  language_tutor: 'low',
};
const SAN_RA: Record<MucSuyLuan, number> = { low: 0, medium: 8_000, high: 16_000, xhigh: 24_000 };

/** `reasoning_effort` cho việc này với model này (`null` = không gửi: model không phải GPT, hoặc tắt). */
export function suyLuanCho(purpose: LlmPurpose | undefined, model: string): MucSuyLuan | null {
  if (!purpose || !/^gpt-/i.test(model) || /image/i.test(model)) return null;
  const env = process.env[`LLM_EFFORT_${purpose.toUpperCase()}`]?.trim().toLowerCase();
  if (env === 'off') return null;
  if (env === 'low' || env === 'medium' || env === 'high' || env === 'xhigh') return env;
  return SUY_LUAN_THEO_VIEC[purpose] ?? null;
}

/** Trần ra sau khi tính sàn theo mức suy luận (không bao giờ HẠ trần nơi gọi đặt). */
export function tranRaCho(maxTokens: number, muc: MucSuyLuan | null): number {
  return muc ? Math.max(maxTokens, SAN_RA[muc]) : maxTokens;
}

/** Toàn bộ bản đồ — cho trang quản trị và cho lệnh kiểm tra cấu hình. */
/** Tên MỌI việc. Có nó thì bộ kiểm quét được toàn bảng, không sót việc mới. */
export const LLM_PURPOSES: readonly LlmPurpose[] = Object.freeze(
  Object.keys(PURPOSE_MODEL) as LlmPurpose[],
);

export function allPurposeModels(): Array<{
  purpose: LlmPurpose;
  model: string;
  price: { in: number; out: number };
  vendor: ModelVendor;
  /** 'may-nha' hay 'cong' — không có cột này thì không ai biết định tuyến đã bật hay chưa. */
  noi: string;
}> {
  return (Object.keys(PURPOSE_MODEL) as LlmPurpose[]).map((p) => {
    const ep = endpointFor(p);
    const model = modelFor(p, ep);
    // Việc chạy ở máy nhà thì KHÔNG tính tiền — đó là điểm chính của nó.
    const price = ep.local ? { in: 0, out: 0 } : priceOf(model);
    return { purpose: p, model, price, vendor: vendorOf(model), noi: ep.label };
  });
}
