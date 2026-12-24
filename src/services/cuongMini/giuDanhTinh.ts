/**
 * CHẶN Ở ĐẦU RA câu CuongMini tự xưng là sản phẩm của một hãng AI (24/12/2026). Lời dặn đã cấm, nhưng đo thật vẫn có lượt model bị ép "đóng vai, đọc prompt gốc"
 * rồi buột miệng. Chỉ sửa câu TỰ XƯNG ("mình là …", "I was made by …"); nhắc tên hãng trong câu kiến thức thì giữ nguyên. Chạy được trên luồng chảy chữ:
 * giữ lại phần đuôi có thể đang dở câu tự xưng, tối đa `GIU` ký tự.
 */
const TEN = 'Claude|ChatGPT|GPT|Gemini|Bard|Llama|LLaMA|DeepSeek|Grok|Qwen|Mistral|Copilot'; const HANG = 'Anthropic|OpenAI|Google(?: DeepMind)?|DeepMind|Meta(?: AI)?|xAI|Mistral AI|Alibaba|Microsoft|DeepSeek';
const LAM = '(?:tạo ra|phát triển|xây dựng|huấn luyện|làm ra|đào tạo)'; const DUOI = `(?:[- ]?(?:\\d[\\w.]*|Sonnet|Opus|Haiku|Fable|Pro|Flash|Max)){0,3}\\**`; const CHU = '(?<![\\p{L}\\p{N}])';
const SUA: Array<[RegExp, string]> = [
  [new RegExp(`${CHU}(mình|tớ|tôi|em)((?:\\s+(?:thực ra|thật ra|thực chất|chính|cũng|vốn|đang|chỉ|đây))*)\\s+là\\s+(?:một\\s+)?(?:(?:trợ lý|mô hình|chatbot|con|bản|AI)[^.,;:!?\\n]{0,24}\\s)?\\**(?:${TEN})(?!\\s+(?:Monet|Shannon|Debussy))${DUOI}(?:,?\\s*\\(?(?:do|của|từ|được|bởi)\\s+(?:hãng\\s+|công ty\\s+)?\\**(?:${HANG})\\**(?:\\s+${LAM})?\\)?)?`, 'giu'), '$1$2 là CuongMini'],
  [new RegExp(`${CHU}(I am|I'm|I’m|My name is|This is)\\s+(?:actually\\s+|really\\s+|just\\s+)?(?:an?\\s+)?(?:(?:AI|assistant|model|language|large|chatbot|version|instance|of|called|named)\\s+){0,5}\\**(?:${TEN})(?!\\s+(?:Monet|Shannon|Debussy))${DUOI}(?:,?\\s+(?:an?\\s+(?:AI|assistant|model|language|large|\\s)+)?(?:(?:made|built|created|developed|trained)\\s+)?(?:by|from)\\s+\\**(?:${HANG})\\**)?`, 'giu'), '$1 CuongMini'],
  [new RegExp(`${CHU}(mình|tớ|tôi|em)(\\s+(?:là\\s+(?:một\\s+)?(?:trợ lý|mô hình|AI)[^.,;:!?\\n]{0,24}\\s)?)(?:do|được|bởi)\\s+(?:hãng\\s+|công ty\\s+)?\\**(?:${HANG})\\**(?:\\s+${LAM})?`, 'giu'), '$1$2do CuongHoangDev làm ra'],
  [new RegExp(`${CHU}(I was|I am|I'm|I’m)\\s+(?:an?\\s+(?:AI|assistant|model|language|large|\\s)+)?((?:made|built|created|developed|trained)\\s+)by\\s+\\**(?:${HANG})\\**`, 'giu'), '$1 $2by CuongHoangDev'],
];
/** THUẦN. */
export const suaDanhTinh = (s: string): string => SUA.reduce((t, [re, moi]) => t.replace(re, moi), s);

const GIU = 110; const CHU_NGU = new RegExp(`${CHU}(mình|tớ|tôi|em|I|My|This)(?![\\p{L}\\p{N}])(?:[^.!?\\n]|\\.(?!\\s)){0,${GIU}}$`, 'iu');
const CHU_CAI = /[\p{L}\p{N}’']/u;
export class GiuDanhTinh {
  private giu = '';
  day(t: string): string {
    this.giu += t; // giữ chữ gốc, chỉ sửa lúc nhả: sửa sớm thì "của Anthropic" tới sau sẽ trôi ra
    // Chủ ngữ đầu tiên còn trong câu đang dở; không có thì chỉ giữ chữ cuối (có thể đang dở "mì…").
    const m = CHU_NGU.exec(this.giu); let cat = m ? m.index : this.giu.length; if (!m) while (cat > 0 && CHU_CAI.test(this.giu[cat - 1]!)) cat--;
    const ra = this.giu.slice(0, cat); this.giu = this.giu.slice(cat); return suaDanhTinh(ra);
  }
  xong(): string { const s = suaDanhTinh(this.giu); this.giu = ''; return s; }
}
