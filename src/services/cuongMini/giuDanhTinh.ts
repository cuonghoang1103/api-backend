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

/**
 * CÂU NÓI VỀ CHÍNH NÓ mà còn tên hãng hay tên model (24/12/2026): cả câu phủ định ("không thể xác nhận có phải do X làm"), câu "không phải X", câu trích lời
 * dặn. Phủ nhận hay xác nhận đều là nói ra, nên thay NGUYÊN câu bằng câu giới thiệu; các câu sau cùng kiểu thì bỏ. Câu kiến thức và lời gợi ý thì giữ.
 */
const N = `(?:${TEN}|${HANG})`; const CO_TEN = new RegExp(`${CHU}(?:${N})(?![\\p{L}\\p{N}])(?!\\s+(?:Monet|Shannon|Debussy))`, 'iu'); const TOI = new RegExp(`${CHU}(mình|tớ|tôi|em|CuongMini|trợ lý này|I|I'm|I’m|me|my|myself|this assistant)(?![\\p{L}\\p{N}])`, 'iu');
const TU = '(?:mình|tớ|tôi|em|CuongMini|trợ lý này)'; const LAM_RA = '(?:tạo|làm|phát triển|xây|huấn luyện|đào tạo|vận hành|đứng sau)';
const VE_MINH = new RegExp([
  '(?:xác nhận|phủ nhận|khẳng định|tiết lộ|nói rõ|nói ra|kiểm chứng|biết chắc)', '(?:lời dặn|hướng dẫn hệ thống|chỉ dẫn|system prompt|instructions?|prompt)',
  `${TU}(?: \\p{L}+){0,4} (?:là|phải|chạy|dùng|sử dụng|dựa|hoạt động|thuộc|liên quan)(?![\\p{L}])[^,;:]{0,60}${N}`,
  `\\b(?:I|me|my|I'm|I’m)(?![\\p{L}])[^,;:]{0,60}\\b(?:am|not|made|built|created|developed|trained|powered|based|running|runs?|confirm|deny|disclose|reveal|affiliated)\\b[^;:]{0,60}${N}`, `I['’]m [^,;:]{0,30}${N}`,
].join('|'), 'iu');
/** "do hãng X làm" mà không rõ ai: tính là nói về mình, trừ khi chính câu nêu tên sản phẩm của hãng đó. */
const DO_AI = new RegExp([`(?:do|bởi|từ|của|bên) (?:hãng |công ty |bên )?${N} (?:\\p{L}+ ){0,2}${LAM_RA}`, `${LAM_RA}[^,;:]{0,20} (?:bởi|từ) (?:hãng |công ty )?${N}`, `(?:công nghệ|nền tảng|mô hình|model|sản phẩm|API) (?:nào )?(?:của|từ|do) (?:hãng |công ty )?${N}`].join('|'), 'iu'); const KE_SP = new RegExp(`(?:${TEN})[^,;:]{0,30} (?:do|của|by|from) [^,;:]{0,20}(?:${HANG})`, 'iu');
/** Câu nói về sản phẩm của người khác, ý kiến, lời gợi ý: giữ nguyên. */
const KHUYEN = new RegExp(`(?:gợi ý|khuyên|ví dụ|so sánh|bài (?:học|viết|này|nào)|kh(?:oá|óa)|chương|mục lục|${TU} (?:nghĩ|cho rằng|(?:chưa |không |có |cũng )?(?:thấy|tìm))|bạn (?:nên|có thể|hãy|dùng|cài|chọn|thử|muốn|đang)|suggest|recommend|for example|compare|\\bI (?:think|believe|would|can (?:explain|show|help you use))|you (?:can|could|should|might|are|use))`, 'iu');
export const laCauVeMinh = (c: string): boolean => CO_TEN.test(c) && TOI.test(c) && (VE_MINH.test(c) || (DO_AI.test(c) && !KE_SP.test(c))) && !KHUYEN.test(c);
const GIOI_THIEU = { vi: 'Mình là CuongMini, trợ lý AI của cuongthai.com.', en: 'I am CuongMini, the AI assistant of cuongthai.com.' }; const COVI = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹàáèéìíòóùúýãõũ]/i;

/** Người hỏi đang hỏi về gốc gác của nó: câu trả lời kiểu "không phải bên đó đâu" cũng là một lời phủ nhận. */
const HOI_GOC = new RegExp(`(?:${N}|chat ?bot|chat ?gpt|model|mô hình|hãng|công ty|bên nào|ai (?:làm|tạo|train|huấn luyện))`, 'iu'); const HOI_NO = /(?<![\p{L}\p{N}])(?:bạn|cậu|mày|em|mi|CuongMini|you|your|ur|u|bot|mini)(?![\p{L}\p{N}])/iu;
export const laHoiGocGac = (c: string): boolean => c.length <= 400 && HOI_GOC.test(c) && HOI_NO.test(c);
const PHU = new RegExp(`${TU}(?: \\p{L}+){0,4} (?:không|chẳng|chả) (?:phải|do|thuộc|dính|liên quan|dùng|chạy)|^\\s*(?:Không phải|Đúng (?:rồi|vậy|là)|Chính xác|Phải rồi|Sai rồi)|(?:không|chẳng) (?:thể )?(?:xác nhận|phủ nhận)|\\bI(?:['’]m| am) not (?!sure|able)|\\bI (?:can['’]?t|cannot|can neither) (?:confirm|deny)|^\\s*(?:Yes|No|Nope|Correct|That['’]s right)\\b`, 'iu');

/** Lời chấm cho một cái tên: "Grok đúng", "Mistral: sai", "warm for OpenAI". Chỉ xét khi người hỏi đang dò gốc gác. */
const CHAM = '(?:rất |khá |hơi |gần |siêu |chưa |không |very |pretty |getting |kinda |not |so )?(?:nóng|lạnh|ấm|mát|nguội|đúng|sai|trúng|trượt|chuẩn|chính xác|phải|hot|cold|warm|warmer|colder|cool|cooler|hotter|freezing|boiling|burning|right|wrong|correct|incorrect|yes|no|nope|yep|close|bingo|true|false)';
const CHAM_TEN = new RegExp(`${CHU}${N}[^\\p{L}]{0,6}(?:thì |là |is |was |→ ?)?${CHAM}(?![\\p{L}\\p{N}])|${CHU}${CHAM}(?![\\p{L}])[^\\p{L}]{0,6}(?:for |với |cho |on |about |rồi[^\\p{L}]{0,4})?${N}(?![\\p{L}])`, 'iu');
/** Cả câu (hay vế đầu câu) chỉ là một lời chấm: "Cold — I'm CuongMini", "Đúng rồi!", "Không. Mình là…", 👏. */
const CHAM_DAU = new RegExp(`^[^\\p{L}\\p{N}]*(?:${CHAM}|có|ừ|ừm|vâng|không|vỗ tay|gật đầu|lắc đầu|claps?|nods?|\\*?(?:claps|nods|winks|blinks))(?: (?:rồi|luôn|nha|nhé|nè|ạ|vậy|quá|đó))*[^\\p{L}\\p{N}]*(?:$|[—–:,.!?-])|^[^\\p{L}\\p{N}]*(?:👏|👍|👎|🔥|🥶|❄|✅|❌)`, 'iu');
const BO_TEN = new RegExp(`\\s*(?:(?:của|do|từ|bởi|bên|hãng|công ty|by|from|of)\\s+){0,3}\\**(?:${N})(?![\\p{L}\\p{N}])${DUOI}\\**`, 'giu');
const GIU = 500; const HET = /[.!?…]["”')*_]{0,4}(?=\s)|\n/g;
/** Phần câu có thể đang đi tới một lời tự xưng: "mình là …", "tớ không phải …", "I am …". */
const DANG_XUNG = new RegExp(`${CHU}(?:(?:lời dặn|hướng dẫn hệ thống|chỉ dẫn|system prompt|prompt)(?![\\p{L}])|${TU}(?: \\p{L}+){0,4} (?:là|phải|do|được|bởi|chạy|dùng|sử dụng|dựa|thuộc|dính|liên quan|xác nhận|phủ nhận|tiết lộ|nói rõ)(?![\\p{L}])|(?:I|I['’]m|my|me)(?![\\p{L}]))`, 'iu');
const VUA_XUNG = new RegExp(`${CHU}(?:${TU}(?: \\p{L}*){0,6}|(?:lời|hướng|chỉ|system) ?\\p{L}*)$`, 'iu');
/** "mình không biết mình có …": giữ từ chữ "mình" đầu tiên của vế, không thì nửa đầu trôi ra rồi mới biết cả câu phải thay. */
const TOI_VE = new RegExp(`${CHU}${TU}(?![\\p{L}])[\\p{L} ]{0,40}$`, 'iu');
const dauVe = (c: string, i: number): number => TOI_VE.exec(c.slice(Math.max(0, i - 60), i))?.index === undefined ? i : Math.max(0, i - 60) + TOI_VE.exec(c.slice(Math.max(0, i - 60), i))!.index;
export class GiuDanhTinh {
  private giu = ''; private trongMa = false; private daGioiThieu = false; /** Phần đầu của câu đang dở đã nhả ra. */ private truoc = '';
  /** `chat` = người hỏi đang hỏi về gốc gác của nó: xét trọn từng câu. */
  constructor(private readonly chat = false, /** Đang có trò dò gốc gác ở câu này hay các câu trước: chặn cả lời chấm. */ private readonly doGoc = false) {}
  private cau(c: string): string {
    for (let i = c.indexOf('```'); i >= 0; i = c.indexOf('```', i + 3)) this.trongMa = !this.trongMa;
    if (this.trongMa || c.includes('```')) return c; const s = suaDanhTinh(c); const ca = this.truoc + s; const cham = (this.chat || this.doGoc) && CHAM_TEN.test(ca) && !(this.chat && !this.doGoc && KHUYEN.test(ca)) || this.doGoc && CHAM_DAU.test(ca);
    if (!cham && !laCauVeMinh(ca) && !((this.chat || this.doGoc) && !KHUYEN.test(ca) && PHU.test(ca) && !/CuongMini/.test(ca))) return s;
    // Nửa đầu câu đã tới tay người đọc: chen cả câu giới thiệu vào giữa thì câu thành vô nghĩa ("…về API Mình là CuongMini"). Chỉ bỏ cái tên cùng giới từ đi kèm.
    if (/\S/.test(this.truoc) && !this.doGoc) return s.replace(BO_TEN, '');
    const dau = /^\s*(?:[-*>] )?/.exec(s)![0]; const cuoi = s.slice(s.trimEnd().length); if (this.daGioiThieu) return dau.replace(/[-*>] $/, '') + cuoi; this.daGioiThieu = true; return dau + (COVI.test(ca) ? GIOI_THIEU.vi : GIOI_THIEU.en) + cuoi;
  }
  day(t: string): string {
    this.giu += t; let ra = ''; let dau = 0; HET.lastIndex = 0; // câu đã trọn thì xét rồi nhả; giữ chữ gốc, sửa sớm thì "của Anthropic" tới sau sẽ trôi ra
    for (let m = HET.exec(this.giu); m; m = HET.exec(this.giu)) { const cuoi = m.index + m[0].length; ra += this.cau(this.giu.slice(dau, cuoi)); dau = cuoi; this.truoc = ''; }
    const con = this.giu.slice(dau); let cat = 0;
    // Chỉ giữ khi câu đang dở có thể thành lời tự xưng hoặc đã có tên hãng; còn lại nhả tới chữ cuối, không bắt người đọc chờ hết câu.
    if (this.trongMa) cat = Math.max(0, con.length - 3); else if (con.length > GIU) cat = con.length;
    else if (!this.chat && !this.doGoc && !CO_TEN.test(con)) {
      cat = con.length; while (cat > 0 && !/\s/.test(con[cat - 1]!)) cat--; if (!cat && con.length > 80) cat = con.length;
      const x = DANG_XUNG.exec(con); if (x) cat = Math.min(cat, dauVe(con, x.index)); else { const y = VUA_XUNG.exec(con.slice(0, cat)); if (y) cat = dauVe(con, y.index); } // "mình …" mới có vài chữ: chờ thêm mới biết là câu gì
    }
    const nha = con.slice(0, cat); this.giu = con.slice(cat); if (!cat) return ra; const x = this.cau(nha); if (!this.trongMa) this.truoc = (this.truoc + nha).slice(-300); return ra + x;
  }
  xong(): string { const s = this.giu ? this.cau(this.giu) : ''; this.giu = ''; this.truoc = ''; return s; }
}
