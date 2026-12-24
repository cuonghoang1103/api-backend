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
/** Bài làm, đề bài, đoạn mã có nhắc tới hãng khác không: dùng cho phòng lab, Code Lab, gia sư phòng thi. Chỉ xét tên hãng, không xét chữ "API". */
export const nhacHangKhac = (...chu: Array<string | null | undefined>): boolean => chu.some((c) => { const t = c ? boDau(c.slice(0, 120_000)) : ''; return !!t && HANG.some((h) => h.hoi.test(t)); });
/** Có tin nào của người dùng nhắc tới hãng khác không (cả phần chữ trong khối nhiều loại). Mặc định của `llmComplete` khi nơi gọi không tự nói `tranhGwai`. */
export const tinNhacHangKhac = (tin: ReadonlyArray<{ role: string; content?: unknown }>): boolean => nhacHangKhac(...tin.filter((m) => m.role === 'user').flatMap((m) => (typeof m.content === 'string' ? [m.content] : Array.isArray(m.content) ? m.content.map((k: { type?: string; text?: unknown }) => (k?.type === 'text' && typeof k.text === 'string' ? k.text : '')) : [])));
/** Câu hỏi và các câu trước của người hỏi, cho `tranhGwai` của `llmComplete`. */
export const hoiVeHangKhac = (cau: string, lichSu: ReadonlyArray<{ role: string; content: unknown }> = []): boolean => veHangKhac(cau, lichSu.filter((m) => m.role === 'user' && typeof m.content === 'string').map((m) => m.content as string)).tranhGwai;
/** Hỏi về X mà câu trả lời không còn chữ X nào: nhiều khả năng tên đã bị đổi. */
export const matTen = (con: readonly RegExp[], traLoi: string): boolean => con.length > 0 && !con.some((r) => r.test(traLoi));
