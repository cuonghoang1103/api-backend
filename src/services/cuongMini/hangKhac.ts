/**
 * CÂU HỎI VỀ OPENAI, CHATGPT, GPT (24/12/2026): model `claude-*` ở CẢ HAI cổng trung gian (gwai và modelapi) trả về chữ đã bị đổi tên họ OpenAI ("ChatGPT" thành tên
 * khác, `OPENAI_API_KEY` thành biến khác, gói `openai` thành gói khác). Model `gpt-*` trên modelapi thì không. Hãng khác (Gemini, DeepSeek, Llama, Copilot…) không bị
 * đổi, và tham số của lời gọi tool cũng không. Nên chọn theo MODEL chứ không theo cổng: người hỏi nhắc họ OpenAI ⇒ `gpt-6-sol`, lùi `gpt-6.1-terra`. THUẦN.
 */
import { boDauThuong as boDau } from '../search/bm25.js';
import { laHoiGocGac } from './giuDanhTinh.js';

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

/** Hỏi chung về chatbot, công cụ AI, LLM: câu trả lời đúng gần như chắc phải nêu ChatGPT hay OpenAI. "ai" một mình là chữ hỏi người nên phải đi sau danh từ. */
const VE_AI = /\b(chat ?bots?|llms?|(cong cu|tro ly|mo hinh|model|ung dung|app|phan mem|hang|cong ty|startup|nen tang|dich vu|web|trang|tool) (ai|tri tue nhan tao|llm)|mo hinh ngon ngu( lon)?|(ai|genai|generative ai) (tools?|models?|compan\w+|labs?|assistants?|apps?|startups?|vendors?|providers?|chat\w*)|large language models?|language models?|ai tao sinh|generative ai)\b|\b(?:con |loai |ben |thang |em )?ai nao\b|\bcon ai\b|\bai (?:ve|tao|lam|viet|dung) (?:tranh|anh|hinh|nhac|video|slide|code|van|logo|giong)\b/;
const HOI_CHUNG = /\b(ke ten|liet ke|noi tieng|pho bien|nao|so sanh|tot nhat|manh nhat|re nhat|mien phi|hang|cong ty|top|khac (gi|nhau)|nen (dung|chon|hoc|xai)|vi du|may loai|la gi|cua ai|ai (lam|tao|phat trien)|famous|popular|best|list|name|which|what|who|compare|vs|compan\w+|alternatives?|examples?|free|cheapest|top)\b/;

export interface VeHangKhac { /** Phải trả lời bằng model GPT. */ openAi: boolean; /** Mỗi hãng được hỏi trong CÂU NÀY (chỉ khi có họ OpenAI): câu trả lời phải còn ĐỦ từng hãng. */ con: RegExp[] }
/** `truoc` = các câu trước của người hỏi: đang nói về OpenAI thì câu nối tiếp cũng vậy, nhưng không đòi câu trả lời nhắc lại tên. */
export function veHangKhac(cau: string, truoc: readonly string[] = []): VeHangKhac {
  const t = boDau(cau.slice(0, 4000)); const thang = HO_OPENAI.test(t); const khac = HANG_KHAC.filter((h) => h.hoi.test(t));
  return { con: thang ? [/open ?_?ai|gpt|codex|dall|whisper|sora|altman/i, ...khac.map((h) => h.con)] : [], openAi: thang || (!khac.length && !laHoiGocGac(cau) && (GOI_API.test(t) || (VE_AI.test(t) && HOI_CHUNG.test(t)))) || truoc.slice(-3).some((c) => HO_OPENAI.test(boDau(c.slice(0, 2000)))) };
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

// ─── Câu trả lời của Claude nêu tên Claude, Anthropic mà người hỏi không hề nhắc: có thể là "ChatGPT", "OpenAI" bị đổi ───
const CUM = /(?:claude|anthropic)(?:[ -]code|\.md|[ -]desktop)?/gi; const mot = (s: string) => s.toLowerCase().replace(/-/g, ' '); const TRAN = /claude(?! ?(?:code|\.md|desktop))|anthropic/;
/** Tên ghép không tồn tại: chỉ có thể là tên của họ OpenAI bị đổi ("Claude Image", "claude-4o-mini"). Dữ kiện có gì cũng không cứu được. */
const GHEP = /claude[ -]?(?:image|gpt|dall|codex|whisper|sora|embedding|\d(?:\.\d)?o\b|\d(?:\.\d)?[ -]?(?:mini|nano|turbo)|o\d)/i;
/** Địa chỉ, đường dẫn, tên viết liền kiểu `thuc-tap-cung-claude`: là địa chỉ trang của web, không nói gì về hãng. */
const boDiaChi = (s: string): string => s.split(/(\s+)/).map((w) => (/claude|anthropic/i.test(w) && (/https?:|\.\w{2,}\/|^[^\p{L}\d]*\/[\w-]/iu.test(w) || /(?:[\p{L}\d]-(?:claude|anthropic))|(?:claude|anthropic)-(?!code\b|desktop\b|opus|sonnet|haiku|fable|\d)[\p{L}\d]/iu.test(w)) ? '' : w)).join('');
/** Bản đồ web và danh sách khoá đi kèm MỌI câu hỏi, nên có tên gì trong đó cũng không phải dữ kiện tìm riêng cho câu này. */
const boMucLuc = (s: string): string => s.replace(/\n## (?:BẢN ĐỒ WEB|Khoá học đang mở)[\s\S]*?(?=\n## |$)/g, '\n');
/**
 * Chữ được coi là căn cứ cho tên Claude, Anthropic: phần lời dặn riêng cho câu này (đề bài, bài đang học, đoạn tìm được), đã bỏ mục lục web và địa chỉ trang.
 * `null` ⇒ người hỏi (hay bài, đề gửi kèm trong lời người hỏi) tự nêu tên đó, không soát.
 */
export function canCuTen(system: string, nguoiHoi: readonly string[]): string | null { return nguoiHoi.some((c) => /claude|anthropic/i.test(boDiaChi(c))) ? null : mot(boDiaChi(boMucLuc(system))); }
/** Vị trí tên đáng ngờ đầu tiên, -1 = không có. Tên trần chỉ hợp lệ khi căn cứ nêu TÊN TRẦN (cụm "Claude Code" không tính) mà không nêu họ OpenAI. THUẦN. */
export function tenLa(chu: string, canCu: string | null): number {
  if (canCu === null) return -1; const g = GHEP.exec(chu);
  for (const m of chu.matchAll(CUM)) { if (g && m.index >= g.index) return g.index; const c = mot(m[0]); if (c === 'claude' || c === 'anthropic' ? !(TRAN.test(canCu) && !HO_OPENAI.test(canCu)) : !canCu.includes(c)) return m.index; }
  return -1;
}
/** Giữ chừng này chữ đầu câu trả lời (hoặc tới hết câu đầu) rồi mới nhả: gặp tên đáng ngờ sớm thì hỏi lại được từ đầu. */
const GIU_DAU = 80;
/** Lọc trên luồng chảy chữ: nhả bình thường, tới tên đáng ngờ thì dừng (`vuong`), phần từ đầu câu đó trở đi không bao giờ hiện ra. */
export class GiuTen {
  private cho = ''; vuong = false; /** Chữ đã nhả. */ daNha = '';
  constructor(private readonly canCu: string | null) {}
  private nha(toi: number): string { const r = this.cho.slice(0, toi); this.cho = this.cho.slice(toi); this.daNha += r; return r; }
  private xet(het: boolean): string {
    if (this.vuong) return ''; let toi = this.cho.length; const i = this.cho.search(/claude|anthropic/i);
    if (i >= 0) {
      const la = tenLa(this.cho, this.canCu); const cuoi = this.cho.search(/(?:claude|anthropic)[ .-]?\w{0,7}$/i);
      if (la >= 0 && (het || la !== cuoi)) { this.vuong = true; let c = 0; for (const m of this.cho.slice(0, la).matchAll(/\n|[.!?](?=\s)/g)) c = m.index + m[0].length; return this.nha(c); }
      if (cuoi >= 0 && !het) toi = cuoi;
    }
    if (!het) { const d = this.cho.toLowerCase(); for (let k = Math.min(9, toi); k > 0; k--) { const duoi = d.slice(toi - k, toi); if (toi === d.length && ('claude'.startsWith(duoi) || 'anthropic'.startsWith(duoi))) { toi -= k; break; } } if (!this.daNha && toi < GIU_DAU && !/[.!?\n]\s/.test(this.cho)) return ''; }
    return this.nha(toi);
  }
  day(t: string): string { if (this.canCu === null) { this.daNha += t; return t; } this.cho += t; return this.xet(false); }
  xong(): string { return this.canCu === null ? '' : this.xet(true); }
}
/** Mẩu đầu của phần viết nốt: phần trước hết câu mà model không tự chừa khoảng trắng thì chêm vào. */
export const noiMau = (truoc: string, t: string): string => (/[.!?:]$/.test(truoc) && /^\S/.test(t) ? ` ${t}` : t);
/** Lời nhắc cho model GPT viết nốt phần sau của câu đã hiện dở. */
export const LOI_VIET_TIEP = 'Câu trả lời trên bị ngắt giữa chừng. Viết tiếp NGAY sau chữ cuối cùng của nó: cùng thứ tiếng, cùng định dạng, không lặp lại phần đã viết, không mở đầu lại, không nhắc tới việc bị ngắt.';
export const CAU_DUNG_GIUA = { vi: 'Phần còn lại mình chưa viết chắc được lúc này, bạn hỏi lại sau ít phút nhé.', en: 'I cannot finish the rest reliably right now; please ask again in a few minutes.' };
