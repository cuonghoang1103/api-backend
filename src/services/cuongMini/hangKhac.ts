/**
 * CÂU HỎI VỀ SẢN PHẨM CỦA HÃNG AI KHÁC (24/12/2026): gwai đổi tên hãng ngay trong chữ trả về ("GPT" thành tên khác, đoạn mã gọi API sai theo), nên câu có nhắc
 * OpenAI, GPT, Gemini… hay hỏi cách gọi API của một hãng AI thì chỉ đi modelapi. Mọi câu khác vẫn theo thứ tự cổng như cũ. THUẦN.
 */
import { boDauThuong as boDau } from '../search/bm25.js';

/** Tên người hỏi có thể gõ ⇒ các chữ chứng tỏ câu trả lời còn nói đúng thứ đó. */
const HANG: ReadonlyArray<{ hoi: RegExp; con: RegExp }> = [
  { hoi: /\b(open ?ai|chat ?gpt|gpt(?:[- ]?\d[\w.]*)?|dall[- ]?e|codex|whisper|sora)\b/, con: /open ?ai|gpt|dall|codex|whisper|sora/i },
  { hoi: /\b(gemini|vertex ai|google ai|ai studio|bard|gemma|notebooklm)\b/, con: /gemini|vertex|google|bard|gemma|notebooklm/i },
  { hoi: /\b(deep ?seek)\b/, con: /deep ?seek/i }, { hoi: /\b(mistral|mixtral)\b/, con: /mi(?:s|x)tral/i }, { hoi: /\bgrok\b/, con: /grok/i }, { hoi: /\b(llama|ollama)\b/, con: /llama/i },
  { hoi: /\bqwen\b/, con: /qwen/i }, { hoi: /\b(github )?copilot\b/, con: /copilot/i }, { hoi: /\bkimi\b/, con: /kimi/i }, { hoi: /\bperplexity\b/, con: /perplexity/i },
];
/** Không nêu tên hãng mà hỏi cách gọi API của model AI. */
const GOI_API = /\b(chat completions?|responses api|assistants? api|function calling|tool calling|embeddings? api|llm api|api (cua )?(cac )?(hang|ben|model|mo hinh|llm|ai)|(goi|dung|xai|call|use) .{0,20}\bapi\b.{0,24}\b(ai|llm|model|mo hinh|chatbot|hang khac)|(ai|llm|model|mo hinh) .{0,20}\bapi( key)?)\b/;

export interface VeHangKhac { tranhGwai: boolean; /** Mỗi hãng được hỏi trong CÂU NÀY: câu trả lời phải còn khớp. */ con: RegExp[] }
/** `truoc` = các câu trước của người hỏi: đang nói về một hãng thì câu nối tiếp cũng phải tránh, nhưng không đòi câu trả lời nhắc lại tên. */
export function veHangKhac(cau: string, truoc: readonly string[] = []): VeHangKhac {
  const t = boDau(cau.slice(0, 4000)); const con = HANG.filter((h) => h.hoi.test(t)).map((h) => h.con);
  return { con, tranhGwai: con.length > 0 || GOI_API.test(t) || truoc.slice(-3).some((c) => { const x = boDau(c.slice(0, 2000)); return HANG.some((h) => h.hoi.test(x)); }) };
}
/** Trong mã nguồn tên hãng dính vào chữ khác: `OPENAI_API_KEY`, `ChatOpenAI`, `gpt-4o-mini`, `text-embedding-3-small`, `@google/generative-ai`. */
const TRONG_MA = /open_?ai|chat_?gpt|(?<![a-z])gpt[-_ ]?(?:\d|oss|image|realtime)|(?<![a-z])gpt(?![a-z])|(?<![a-z])o[1345]-(?:mini|pro|preview|high)|text-embedding-(?:3|ada)|dall[-_ ]?e[-_ ]?\d|whisper-1|gemini|generative-ai|vertex_?ai|deep_?seek|mi[sx]tral|(?<![a-z])grok(?![a-z])|(?<![a-z])o?llama(?![a-z]{2})|(?<![a-z])qwen|copilot|perplexity|moonshot|(?<![a-z])kimi(?![a-z])/i;
/** Bài làm, đề bài, đoạn mã, tệp có nhắc tới hãng khác hay model của họ không. Chỉ xét tên, không xét chữ "API". */
export const nhacHangKhac = (...chu: Array<string | null | undefined>): boolean => chu.some((c) => { if (!c) return false; if (TRONG_MA.test(c)) return true; const t = boDau(c.slice(0, 120_000)); return HANG.some((h) => h.hoi.test(t)); });
/**
 * AI Code: xét từ câu hỏi liền trước tới hết (câu hỏi, mã dán vào, kết quả đọc tệp). Mỗi bước gọi tool là một yêu cầu mới mang theo đủ các bước trước, nên tên hãng đã
 * xuất hiện thì mọi bước sau của câu đó cho cùng kết quả: không đổi cổng qua lại giữa vòng tool.
 */
export function vongNayNhacHang(tin: ReadonlyArray<{ role: string; content?: unknown }>): boolean {
  let tu = tin.length; for (let i = tin.length - 1, n = 0; i >= 0 && n < 2; i--) if (tin[i]!.role === 'user') { tu = i; n++; }
  return tin.slice(tu).some((m) => (m.role === 'tool' ? typeof m.content === 'string' && nhacHangKhac(m.content) : tinNhacHangKhac([m])));
}
/** Có tin nào của người dùng nhắc tới hãng khác không (cả phần chữ trong khối nhiều loại). Mặc định của `llmComplete` khi nơi gọi không tự nói `tranhGwai`. */
export const tinNhacHangKhac = (tin: ReadonlyArray<{ role: string; content?: unknown }>): boolean => nhacHangKhac(...tin.filter((m) => m.role === 'user').flatMap((m) => (typeof m.content === 'string' ? [m.content] : Array.isArray(m.content) ? m.content.map((k: { type?: string; text?: unknown }) => (k?.type === 'text' && typeof k.text === 'string' ? k.text : '')) : [])));
/** Câu hỏi và các câu trước của người hỏi, cho `tranhGwai` của `llmComplete`. */
export const hoiVeHangKhac = (cau: string, lichSu: ReadonlyArray<{ role: string; content: unknown }> = []): boolean => veHangKhac(cau, lichSu.filter((m) => m.role === 'user' && typeof m.content === 'string').map((m) => m.content as string)).tranhGwai;
/** Hỏi về X mà câu trả lời không còn chữ X nào: nhiều khả năng tên đã bị đổi. */
export const matTen = (con: readonly RegExp[], traLoi: string): boolean => con.length > 0 && !con.some((r) => r.test(traLoi));
