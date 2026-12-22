/**
 * Lời văn của một câu trắc nghiệm có GỌI PHƯƠNG ÁN BẰNG CHỮ CÁI / THỨ TỰ không ("B đúng, C là bẫy", "option A", "cả A và B", "(D)")
 * ⇒ không được xáo phương án của câu đó, vì xáo là chữ chỉ sai câu (QUIZNHAN2212, 22/12/2026). THUẦN.
 * Trang xáo ở hai nơi nên tệp này có HAI BẢN PHẢI GIỐNG HỆT: `frontend/src/lib/` (quiz trong bài) và `src/utils/` (quiz lớp học
 * CT Work, máy chủ xáo) — test so từng byte. Test: npx tsx --test frontend/src/lib/nhacChuPhuongAn.test.ts
 *
 * Nghiêng về phía GIỮ thứ tự: nhận nhầm chỉ mất một lần xáo, bỏ sót thì lời giải dạy sai.
 */
export interface CauCanSoi { question: string; options: readonly string[]; explanation?: string | null; code?: string | null }

const nua = (s: string | null | undefined): string[] => String(s ?? '').split('|||').map((x) => x.replace(/[*_]{2}|<\/?(b|strong|em|i)>/g, '').trim()).filter(Boolean);
/** Safari trước 16.4 không có nhìn-lui; `new RegExp` sẽ ném lỗi ngay lúc nạp trang ⇒ bỏ vế đó (nhận hơi rộng hơn, vẫn an toàn). */
const CO_NHIN_LUI = (() => { try { return !!new RegExp('(?<!a)b'); } catch { return false; } })();
const KHONG_SAU_CHU = CO_NHIN_LUI ? '(?<!\\p{L})' : '';
const TRUOC = !CO_NHIN_LUI ? '' : String.raw`(?<![\p{L}\p{N}_'’&\x60$\\/#+.=*<>|-])`;
const SAU = String.raw`(?![\p{L}\p{N}_'’\x60+#*=<>|-])`;

const CHU = '[A-Fa-f]';
/** Đáp án nói về đáp án KHÁC theo vị trí. */
const TRONG_DAP_AN = [
  /\b(all|none|both|any|neither|either|some)\s+(of\s+)?(the\s+)?(above|these|those|below|other (options|answers|choices))\b/i,
  /\b(all|none|both|neither|each)\s+of\s+(them|the (options|answers|choices|statements))\b/i,
  /^(all|both|none|neither)\s+(are|is|were)\s+(correct|right|true|wrong|false|incorrect)\b/i,
  /tất cả\s+(đều\s+)?(đúng|sai)(\s|$|[.,;)])/i,
  /(tất cả|toàn bộ|mọi)\s+(các\s+)?(đáp án|phương án|lựa chọn|câu|ý|điều)(?!\p{L})/iu,
  /(tất cả|cả)\s+(các\s+)?(đều\s+)?(ở\s+)?trên(\s|$|[.,;)])/i,
  /\bcả\s+(hai|ba|bốn|năm|[2-6])(\s+(đáp án|phương án|lựa chọn|câu|ý|điều|cái))?(\s+(trên|đều|này))?\s*([.,;)]|$|đều|trên)/i,
  /không\s+(có\s+)?(đáp án|phương án|lựa chọn|câu|ý|cái|điều)\s+nào/i,
  new RegExp(`^\\(?${CHU}\\)?\\s*(,|&|\\+|/|and|or|và|hoặc)\\s*\\(?${CHU}\\)?(\\b|$)`),
  new RegExp(`\\b(both|cả|only|chỉ|either|neither)\\s+\\(?[A-F]\\)?\\s*(,|&|\\+|/|and|or|nor|và|hoặc|$)`, 'i'),
];

/** Có danh từ "phương án" đi kèm — chắc chắn, bất kể đề nói về gì. */
const CO_DANH_TU = [
  /\b([Oo]ption|[Aa]nswer|[Cc]hoice|[Dd]istractor)s?\s+(is\s+)?\(?([A-F]|[1-6])\)?(?![\p{L}\p{N}-])/u,
  /([Đđ]áp án|[Pp]hương án|[Ll]ựa chọn)\s+(đúng\s+(là\s+)?)?\(?([A-F]|[1-6])\)?(?![\p{L}\p{N}-])/u,
  /\b[Oo]ptions?\s+\(?[a-f]\)?(?![\p{L}\p{N}-])|([Đđ]áp án|[Pp]hương án)\s+\(?[a-f]\)?(?![\p{L}\p{N}-])/u, // chữ thường: chỉ sau "option/đáp án" ("answer a question" là mạo từ)
  /\bthe\s+(first|second|third|fourth|last|previous|next)\s+(option|answer|choice)\b/i,
  /(đáp án|phương án|lựa chọn)\s+(đầu tiên|đầu|cuối|cuối cùng|thứ\s+\S+|phía trên|bên trên)/i,
];

const PHAN_XET_EN = String.raw`(?:(?:is|was|are|looks|sounds|seems)\s+(?:also\s+|only\s+|half[- ]|partly\s+|simply\s+|plain\s+|just\s+|not\s+)*(?:right|correct|wrong|incorrect|false|true|tempting|attractive|plausible|the\s+(?:\w+\s+)?(?:right|correct|wrong|answer|option|choice|trap|distractor|mistake|error|misconception|myth|tempting|classic|usual|common|popular|opposite|reverse|one|naive|most)\b|what\s+(?:many|most|people|you|beginners|developers|a)|a\s+(?:common|classic|popular|typical|frequent|tempting|trap|myth|misconception|mistake|distractor)))`;
const PHAN_XET_VI = String.raw`(?:(?:cũng\s+|chỉ\s+|đều\s+|thì\s+|mới\s+|hoàn toàn\s+|nghe\s+|trông\s+|rất\s+|có vẻ\s+|không\s+)*(?:đúng|sai|hấp dẫn|hợp lý|có lý|dễ\s+(?:chọn|nhầm|bẫy|mắc|lừa|gây)|sập bẫy|mắc bẫy)|(?:cũng\s+)?là\s+(?:một\s+|cái\s+|câu\s+)*(?:bẫy|phương án|đáp án|lựa chọn|hiểu\s+(?:lầm|nhầm)|lầm tưởng|nhầm lẫn|sai lầm|lỗi|mồi|thứ|điều|suy nghĩ|phản xạ|ngộ nhận|cách hiểu|nhận định))`;
/** Chữ cái + lời phán xét: "B is right", "C là phương án hấp dẫn nhất", "why A is wrong", "nên D sai". */
const PHAN_XET = [
  new RegExp(`${TRUOC}\\(?[A-F]\\)?${SAU}\\s+${PHAN_XET_EN}`, 'u'),
  new RegExp(`${TRUOC}\\(?[A-F]\\)?${SAU}\\s+${PHAN_XET_VI}(?!\\p{L})`, 'u'),
];

const DONG_TU_EN = 'forgets?|reverses?|swaps?|confuses?|mixes|mix|describes?|ignores?|assumes?|claims?|treats?|invents?|misses|miss|misreads?|repeats?|names?|skips?|blames?|overstates?|falls?|stops?|counts?|adds?|applies|apply|gives?|gets?|takes?|breaks?|fails?|leaves?|states?|says?|would|does|do|only|just|also|uses?|puts?|turns?|picks?|proposes?|suggests?|inverts?|flips?|contradicts?|exaggerates?|mistakes?|matches|makes?|needs?|drops?|removes?|relies|loses?|keeps?|sends?|returns?|works?|solves?|hides?|costs?|and|or';
const DAU_CAU = String.raw`(?:^|[.;:!?…\n]["”’)]?\s+|[([]\s*|\s[—–]\s+)`;
/** Mở đầu một câu bằng chữ cái rồi tới vị ngữ: "B forgets that…", "A quên rằng…", "C and D are…". */
const MO_DAU_EN = new RegExp(`${DAU_CAU}([A-F])(?:\\s+(?:${DONG_TU_EN})\\b|\\s*(?:,|&)\\s*[A-F]\\b(?![('+*=∩∪|])|\\s+\\((?=\\p{L}{2}))`, 'gu');
const MO_DAU_VI = new RegExp(`${DAU_CAU}([A-F])(?:\\s+(?:và|hoặc|hay)\\s+[A-F]${SAU}|\\s*,\\s*[A-F]${SAU}|\\s+\\((?=\\p{L}{2})|\\s+(?=[\\p{Ll}]))`, 'gu');
const TRONG_NGOAC = new RegExp(`${TRUOC}\\(([A-F])\\)(?![\\p{L}\\p{N}(])`, 'gu');
/** Giữa câu: "so B is impossible", "never do D", "loại D", "wrong option is B:", "chỉ C có…". */
const GIUA_CAU = new RegExp(`(?:\\b(?:only|never do|ruling out|rules? out|makes?|would make|so|why|whereas|choose|chose|pick|choosing|picking)|${KHONG_SAU_CHU}(?:chỉ|chỉ có|làm|loại|loại bỏ|khiến|nên|vì sao|còn|trong khi|chọn))\\s+([A-F])${SAU}(?!\\s*[('+*=∩∪|≈])|(?:\\bis|\\bwas|nhất là|${KHONG_SAU_CHU}là)\\s+([A-F]):`, 'giu');
/** Liệt kê từ hai chữ: "B and D run…", "A, B và C vẫn…". */
const LIET_KE = new RegExp(`${TRUOC}([A-F])(?:\\s*,\\s*[A-F])*\\s*,?\\s+(?:and|or|và|hoặc)\\s+([A-F])${SAU}(?!\\s*[('+*=∩∪|])`, 'gu');
/** "A: … B: … C: …" */
const NHAN_HAI_CHAM = /(?:^|[.;!?)]\s+)([A-F]):\s/gu;
const LA_TIENG_VIET = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
const RIENG = new RegExp(`${TRUOC}\\(?([A-F])\\)?${SAU}`, 'gu');

/** Chữ cái mà CHÍNH ĐỀ dùng làm tên riêng (nút A, ngôn ngữ C, lớp B, sự kiện A) — khi đó "A gửi…" trong lời giải là nói về nó. */
function chuCuaDe(c: CauCanSoi): Set<string> {
  const s = new Set<string>();
  const them = (chu: string, tiengAnh: boolean) => {
    for (const m of chu.matchAll(RIENG)) {
      if (m[1] === 'A' && tiengAnh && /^\s+[a-z]/.test(chu.slice(m.index + m[0].length))) continue; // mạo từ "A teammate…"
      s.add(m[1]!);
    }
  };
  for (const h of [...nua(c.question), ...c.options.flatMap((o) => nua(o))]) them(h, !LA_TIENG_VIET.test(h));
  if (c.code) them(c.code, false);
  return s;
}

/** Lời giải nhắc phương án bằng chữ cái mà không có từ "phương án" đi kèm. */
function loiGiaiNhacChu(c: CauCanSoi): boolean {
  const n = c.options.length;
  const cuaDe = chuCuaDe(c);
  for (const h of nua(c.explanation)) {
    if (PHAN_XET.some((r) => r.test(h))) return true;
    const vi = LA_TIENG_VIET.test(h);
    const moDau = new Set<string>(); // chữ mở đầu câu, kể cả chữ của đề: từ ba chữ khác nhau trở lên là đang điểm từng phương án
    const nhan = new Set<string>();
    for (const m of h.matchAll(NHAN_HAI_CHAM)) nhan.add(m[1]!);
    if (nhan.size >= 2 && [...nhan].some((x) => !cuaDe.has(x))) return true;
    for (const re of [vi ? MO_DAU_VI : MO_DAU_EN, TRONG_NGOAC, GIUA_CAU, LIET_KE]) {
      for (const m of h.matchAll(re)) {
        const chu = (re === LIET_KE ? m[0].match(/[A-F](?!\p{L})/gu) ?? [] : [m[1], m[2]]).filter((x): x is string => !!x && /^[A-F]$/.test(x)); // cờ i: 'so a …' không phải chữ phương án
        if (!chu.length || chu.some((x) => x.charCodeAt(0) - 65 >= n)) continue;
        if (chu.some((x) => !cuaDe.has(x))) return true;
        if (re === MO_DAU_VI || re === MO_DAU_EN) chu.forEach((x) => moDau.add(x));
      }
    }
    if (moDau.size >= 3) return true;
  }
  return false;
}

export function nhacChuPhuongAn(c: CauCanSoi): boolean {
  if (c.options.some((o) => nua(o).some((s) => TRONG_DAP_AN.some((r) => r.test(s))))) return true;
  for (const s of [c.question, ...c.options, c.explanation]) for (const h of nua(s)) if (CO_DANH_TU.some((r) => r.test(h))) return true;
  return loiGiaiNhacChu(c);
}
