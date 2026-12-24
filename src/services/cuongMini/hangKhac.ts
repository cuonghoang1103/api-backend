/**
 * CÂU HỎI VỀ OPENAI, CHATGPT, GPT (24/12/2026): model `claude-*` ở CẢ HAI cổng trung gian (gwai và modelapi) trả về chữ đã bị đổi tên họ OpenAI ("ChatGPT" thành tên
 * khác, `OPENAI_API_KEY` thành biến khác, gói `openai` thành gói khác). Model `gpt-*` trên modelapi thì không. Hãng khác (Gemini, DeepSeek, Llama, Copilot…) không bị
 * đổi, và tham số của lời gọi tool cũng không. Nên chọn theo MODEL chứ không theo cổng: người hỏi nhắc họ OpenAI ⇒ `gpt-6-sol`, lùi `gpt-6.1-terra`. THUẦN.
 */
import { boDauThuong as boDau } from '../search/bm25.js';

/** Model trả lời câu có họ OpenAI, theo thứ tự. Đè bằng `LLM_MODEL_HO_OPENAI` (cách nhau bằng dấu phẩy; tên `claude-*` bị bỏ). */
export function modelHoOpenAi(): string[] {
  const env = (process.env.LLM_MODEL_HO_OPENAI ?? '').split(',').map((x) => x.trim()).filter((x) => x && !x.startsWith('claude-')); return env.length ? env : ['gpt-6-sol', 'gpt-6.1-terra'];
}
/** Cả trong câu nói lẫn trong mã: `Chat GPT`, `nanoGPT`, `OPENAI_API_KEY`, `ChatOpenAI`, `@ai-sdk/openai`, `o3-mini`, `text-embedding-3-small`. So trên chữ thường, không dấu. */
const HO_OPENAI = /open_?ai|\bopen[ -]ai(?![a-z])|gpt|\bchat ?g(?:bt|tp)\b|\bcodex\b|\bdall[-_ ·]?e\b|\bwhisper(?:-1)?\b|\bsora\b|\bo[1345][- ](?:mini|pro|preview|high)\b|text-embedding-(?:3|ada)|\bsam altman\b/;
/** Tên hãng khác: chỉ để soát câu trả lời có mất tên nào không, KHÔNG dùng để chọn model. */
const HANG_KHAC: ReadonlyArray<{ hoi: RegExp; con: RegExp }> = [
  { hoi: /\b(gemini|vertex ai|google ai|ai studio|bard|gemma|notebooklm)\b/, con: /gemini|vertex|google|bard|gemma|notebooklm/i },
  { hoi: /\b(deep ?seek)\b/, con: /deep ?seek/i }, { hoi: /\b(mistral|mixtral)\b/, con: /mi(?:s|x)tral/i }, { hoi: /\bgrok\b/, con: /grok/i }, { hoi: /\b(llama|ollama)\b/, con: /llama/i },
  { hoi: /\bqwen\b/, con: /qwen/i }, { hoi: /\b(github )?copilot\b/, con: /copilot/i }, { hoi: /\bkimi\b/, con: /kimi/i }, { hoi: /\bperplexity\b/, con: /perplexity/i }, { hoi: /\b(claude|anthropic)\b/, con: /claude|anthropic/i },
];
/** Không nêu tên hãng mà hỏi cách gọi API của model AI: ví dụ trong câu trả lời gần như luôn là mã `openai`. Có nêu tên hãng khác thì thôi. */
const GOI_API = /\b(chat completions?|responses api|assistants? api|function calling|tool calling|embeddings? api|llm api|api (cua )?(cac )?(hang|ben|model|mo hinh|llm|ai)|(goi|dung|xai|call|use) .{0,20}\bapi\b.{0,24}\b(ai|llm|model|mo hinh|chatbot|hang khac)|(ai|llm|model|mo hinh) .{0,20}\bapi( key)?)\b/;

export interface VeHangKhac { /** Phải trả lời bằng model GPT. */ openAi: boolean; /** Mỗi hãng được hỏi trong CÂU NÀY (chỉ khi có họ OpenAI): câu trả lời phải còn ĐỦ từng hãng. */ con: RegExp[] }
/** `truoc` = các câu trước của người hỏi: đang nói về OpenAI thì câu nối tiếp cũng vậy, nhưng không đòi câu trả lời nhắc lại tên. */
export function veHangKhac(cau: string, truoc: readonly string[] = []): VeHangKhac {
  const t = boDau(cau.slice(0, 4000)); const thang = HO_OPENAI.test(t); const khac = HANG_KHAC.filter((h) => h.hoi.test(t));
  return { con: thang ? [/open ?_?ai|gpt|codex|dall|whisper|sora|altman/i, ...khac.map((h) => h.con)] : [], openAi: thang || (!khac.length && GOI_API.test(t)) || truoc.slice(-3).some((c) => HO_OPENAI.test(boDau(c.slice(0, 2000)))) };
}
/** Chữ nào trong số này có họ OpenAI (câu hỏi, bài làm, đề, đoạn mã, tệp). */
export const nhacOpenAi = (...chu: Array<string | null | undefined>): boolean => chu.some((c) => !!c && HO_OPENAI.test(boDau(c.slice(0, 120_000))));
/** Có tin nào của người dùng nhắc họ OpenAI không (cả phần chữ trong khối nhiều loại). Mặc định của `llmComplete` khi nơi gọi không tự nói `hoOpenAi`. */
export const tinNhacOpenAi = (tin: ReadonlyArray<{ role: string; content?: unknown }>): boolean => nhacOpenAi(...tin.filter((m) => m.role === 'user').flatMap((m) => (typeof m.content === 'string' ? [m.content] : Array.isArray(m.content) ? m.content.map((k: { type?: string; text?: unknown }) => (k?.type === 'text' && typeof k.text === 'string' ? k.text : '')) : [])));
/** Câu hỏi và các câu trước của người hỏi, cho `hoOpenAi` của `llmComplete`. */
export const hoiVeOpenAi = (cau: string, lichSu: ReadonlyArray<{ role: string; content: unknown }> = []): boolean => veHangKhac(cau, lichSu.filter((m) => m.role === 'user' && typeof m.content === 'string').map((m) => m.content as string)).openAi;
/** Hỏi về X và Y mà câu trả lời thiếu X hoặc thiếu Y: nhiều khả năng tên đã bị đổi. Còn một tên là chưa đủ. */
export const matTen = (con: readonly RegExp[], traLoi: string): boolean => con.some((r) => !r.test(traLoi));
/** Câu có họ OpenAI mà bảng model đang trỏ vào Claude ⇒ model GPT; model khác giữ nguyên. */
export const modelChoOpenAi = (model: string): string => (model.startsWith('claude-') ? modelHoOpenAi()[0]! : model);
