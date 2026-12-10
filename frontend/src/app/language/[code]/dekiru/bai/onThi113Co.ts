/**
 * 📌 ÔN THI JPD113 THEO TÀI LIỆU THẬT CỦA CÔ (nhận 10/12/2026) — Bài 0–3.
 *
 *   ON_THI_CO[n] — các mục chèn CUỐI bài n (bai/index.ts › loadBai và scripts/course-manifest.mts), id tiền tố `co113-`.
 *
 * Vì sao có file này: ngày 10/12/2026 người học nhận được bộ tài liệu thật của cô (slide Slot 1–30, phiếu "Ôn tập chữ Hán
 * 113", danh sách từ mới, quiz ôn giữa kỳ/cuối kỳ, đề ôn Bài 1–3, hướng dẫn ôn thi nói). Đối chiếu từng mục với web
 * (báo cáo: ~/Downloads/JPD113-co-1012/BAO-CAO-DOI-CHIEU.md) còn thiếu hoặc mỏng những phần sau — file này lấp đúng chúng:
 *
 *   · Bài 0  `co113-b0-lo-trinh-slot` — Slot 1–30 thật của cô → mở bài nào trên web; cách tính điểm (slide Slot 1) và
 *            dạng đề cuối kỳ (slide Slot 30: nghe 10–15 câu + trắc nghiệm 50 phút có đọc hiểu).
 *            `co113-b0-slot-1-8` — chỗ Slot 1–8 có mà web thiếu: câu xin lỗi/xin phép, mệnh lệnh trong lớp, số tới いちおく,
 *            gõ tiếng Nhật trên máy tính.
 *   · Bài 1–3 `co113-bN-han-to-co` — TOÀN BỘ phiếu "Ôn tập chữ Hán 113" (chia theo bài), đọc · gõ · chọn mặt chữ
 *            (bẫy 学/字, 本/木, 日/目, 才/オ) · đọc câu không furigana.
 *            `co113-bN-doc-to-co` — 18 đoạn đọc to đúng khuôn đề (100–110 ký tự · 4 từ chữ Hán gạch chân · 4 từ katakana ·
 *            70–80 hiragana — số liệu TÍNH từ câu chữ bằng `dem()`, không gõ tay).
 *            `co113-bN-noi-mau` — từng câu hỏi mẫu trong "Hướng dẫn ôn thi nói" (Lesson 1: 10 · Lesson 2: 7 · Lesson 3: 10)
 *            kèm câu trả lời mẫu + biến thể + thi nói với AI (tranh dùng lại ảnh `ai-dtn-jpd113-noi-de-*` đã có trên R2).
 *   · Bài 1  `co113-b1-on-giua-ky` — ôn giữa kỳ đúng các dạng của cô (chào hỏi · は/の/と/も/X · đọc + chọn chữ Hán · số ·
 *            dịch hai chiều).
 *   · Bài 3  `co113-b3-on-cuoi-ky` — ôn cuối kỳ đúng các dạng của cô (trợ từ có X · từ để hỏi · đọc hiểu điền ①② ·
 *            dịch hai chiều · số lớn tới 千万 · từ khác loại · sắp câu · nghe kiểu FE).
 *            `co113-b3-thi-thu-khuon-co` — 2 đề thi thử trọn vẹn đúng khuôn Slot 30 (12 nghe + 42 MC + 4 đọc hiểu 3đ), phòng
 *            thi DeThi50 (câu ở thiThuKhuonCo113.ts).
 *
 * ⚠ BẢN QUYỀN: tài liệu của cô chỉ dùng làm ĐỀ CƯƠNG (chủ đề, dạng câu, độ khó). Mọi câu hỏi, đoạn đọc, hội thoại ở đây
 * VIẾT MỚI. Thứ được lấy nguyên là danh sách sự kiện (từ nào/chữ Hán nào nằm trong phiếu, cách đọc của chúng).
 *
 * Câu tiếng Nhật viết bằng "DSL từ" như docTo14.ts: từ cách nhau dấu cách, chữ Hán GẠCH CHÂN trong đề `{漢字|かな}`,
 * chữ Hán CÓ furigana trong đề `[漢字|かな]`, `^` = viết hoa romaji, `-` = gạch nối romaji. `J()` → chữ Nhật (furigana),
 * `R()` → romaji (は→wa, へ→e, を→o, ー kéo dài, っ gấp đôi).
 */
import type { Block, CauNoiAi, Lesson } from '@/components/sach-hoc/types';

/* ══════════════ romaji tự động từ kana (cùng luật docTo14.ts / jp113B3.ts) ══════════════ */

const KS: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o', か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go', さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo', た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do', な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho', ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po', ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo', ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro', わ: 'wa', を: 'o', ん: 'n',
};
const KS_SMALL: Record<string, string> = { ゃ: 'a', ゅ: 'u', ょ: 'o' };
const KS_FOREIGN: Record<string, string> = {
  ふぁ: 'fa', ふぃ: 'fi', ふぇ: 'fe', ふぉ: 'fo', うぃ: 'wi', うぇ: 'we', うぉ: 'wo', てぃ: 'ti', でぃ: 'di',
  でゅ: 'dyu', ちぇ: 'che', しぇ: 'she', じぇ: 'je', つぁ: 'tsa', とぅ: 'tu', どぅ: 'du',
};
const WA_COMBO = new Set(['では', 'には', 'とは', 'へは', 'からは', 'までは', 'こんにちは', 'こんばんは']);

function kanaToRo(src: string): string {
  const s = src.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const cs = [...s];
  let out = '';
  let sokuon = false;
  const push = (r: string) => {
    if (sokuon) { out += /^ch/.test(r) ? 't' + r : r[0] + r; sokuon = false; } else out += r;
  };
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i];
    const n = cs[i + 1];
    if (c === 'っ') { sokuon = true; continue; }
    if (c === 'ー') { const m = out.match(/[aiueo]$/); if (m) out += m[0]; continue; }
    if (n && KS_FOREIGN[c + n]) { push(KS_FOREIGN[c + n]); i++; continue; }
    if (c === 'ん') {
      push(n && /[あいうえおやゆよ]/.test(n) ? "n'" : 'n');
      continue;
    }
    if (KS[c] !== undefined && n && KS_SMALL[n]) {
      const base = KS[c];
      const y = KS_SMALL[n];
      push(/^(shi|chi|ji)$/.test(base) ? base.slice(0, -1) + y : base.slice(0, -1) + 'y' + y);
      i++;
      continue;
    }
    if (KS[c] !== undefined) { push(KS[c]); continue; }
    const PUN: Record<string, string> = { '。': '.', '、': ',', '？': '?', '！': '!', '…': '...', '「': '"', '」': '"', '〜': '~', '～': '~', '：': ':' };
    if (PUN[c] !== undefined) { out += PUN[c]; continue; }
    if (/[ぁぃぅぇぉ]/.test(c)) continue;
    if (/[（）()・\s]/.test(c)) continue;
    out += c;
  }
  return out;
}
/** `[漢字|かな]` (chữ Hán có furigana trong đề) → `{漢字|かな}` để hiển thị/đọc như mọi chữ Hán khác. */
const furi = (s: string) => s.replace(/\[([^|\]]+)\|([^\]]+)\]/g, '{$1|$2}');
const reading = (t: string) => furi(t).replace(/\{([^|}]+)\|([^}]+)\}/g, '$2');

function tok(t: string): [string, string] {
  let cap = false;
  let x = furi(t);
  if (x.startsWith('^')) { cap = true; x = x.slice(1); }
  const ja = x.replace(/-/g, '');
  const body = reading(x).replace(/[。、？！「」]+$/, '');
  const tail = reading(x).slice(body.length);
  let rom: string;
  if (body === 'は' || WA_COMBO.has(body)) rom = body === 'は' ? 'wa' : kanaToRo(body.slice(0, -1)) + 'wa';
  else if (body === 'へ') rom = 'e';
  else rom = body.split('-').map(kanaToRo).join('-');
  rom += kanaToRo(tail);
  if (cap) rom = rom.charAt(0).toUpperCase() + rom.slice(1);
  return [ja, rom];
}
const toks = (s: string) => s.trim().split(/\s+/).filter(Boolean);
/** Chữ Nhật (bỏ dấu cách của DSL, giữ furigana). */
const J = (s: string): string => toks(s).map((t) => tok(t)[0]).join('');
/** Romaji, viết hoa đầu câu. */
const R = (s: string): string => {
  let out = '';
  let start = true;
  for (const t of toks(s)) {
    let r = tok(t)[1];
    if (start && r) { r = r.charAt(0).toUpperCase() + r.slice(1); start = false; }
    out += (out ? ' ' : '') + r;
    if (/[.?!]["]?$/.test(r)) start = true;
  }
  return out;
};
/** Bỏ furigana: {漢字|かな} → 漢字. */
const bare = (s: string) => furi(s).replace(/\{([^|}]+)\|[^}]+\}/g, '$1');
/** Chữ Hán có furigana trong đề → viết bằng kana (dùng cho bản đọc trần `readkanji`, nơi mọi furigana bị ẩn). */
const kanaFuri = (s: string) => s.replace(/\[([^|\]]+)\|([^\]]+)\]/g, '$2');

/* ══════════════ khối ══════════════ */

const H = (text: string): Block => ({ t: 'h', text });
const P = (text: string): Block => ({ t: 'p', text });
const NOTE = (title: string, items: string[]): Block => ({ t: 'note', title, items });
const TABLE = (head: string[], rows: string[][], caption?: string): Block => ({ t: 'table', head, rows, caption });
const RECAP = (title: string, items: string[]): Block => ({ t: 'recap', title, items });
const MO = (title: string, items: [string, string, string?][]): Block => ({ t: 'moBai', title, items: items.map(([id, label, vi]) => ({ id, label, vi })) });

type QI = { q: string; options: string[]; correct: number; why: string };
/** Trắc nghiệm: `bad` = các đáp án sai cách nhau " | "; vị trí đáp án đúng do băm chữ của câu quyết định. */
const Q = (q: string, ok: string, bad: string, why: string): QI => {
  const b = bad.split(' | ');
  let h = 7;
  for (const ch of q + ok) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const pos = h % (b.length + 1);
  const options = [...b];
  options.splice(pos, 0, ok);
  return { q, options, correct: pos, why };
};
/** Hoán vị 4 vị trí — mỗi nhóm 4 câu liên tiếp dùng một hoán vị ⇒ A/B/C/D chia đều, khó đoán. */
const HOAN_VI = [[0, 1, 2, 3], [2, 0, 3, 1], [1, 3, 0, 2], [3, 2, 1, 0], [1, 0, 3, 2], [2, 3, 0, 1], [0, 3, 1, 2], [3, 1, 2, 0]];
const MC = (id: string, title: string, items: QI[]): Block => ({
  t: 'mcq', id, title,
  items: items.map((it, i) => {
    if (it.options.length !== 4) return it;
    let h = 11;
    for (const ch of id + Math.floor(i / 4)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const pos = HOAN_VI[h % HOAN_VI.length][i % 4];
    const ok = it.options[it.correct];
    const options = it.options.filter((_, k) => k !== it.correct);
    options.splice(pos, 0, ok);
    return { ...it, options, correct: pos };
  }),
});
type FI = { q: string; answers: string[]; hint: string };
const FILL = (id: string, title: string, items: FI[], grammar?: string): Block => ({ t: 'quiz', id, title, kind: 'fill', grammar, items });
const TRANS = (id: string, title: string, items: FI[]): Block => ({ t: 'quiz', id, title, kind: 'translate', items });

/**
 * Bung các cách viết của một câu trả lời: `(a/b/c)` = chọn một trong các cách (rỗng = bỏ được).
 * vd `(わたしは/私は/)まいあさ(しちじ/七時/7時)におきます` → 6 cách. Ô điền so đúng chuỗi (sau khi bỏ dấu cách/dấu câu),
 * nên câu dịch phải liệt kê đủ cách viết kana / chữ Hán / số.
 */
function bung(mau: string): string[] {
  const m = mau.match(/\(([^()]*)\)/);
  if (!m) return [mau];
  const truoc = mau.slice(0, m.index);
  const sau = mau.slice((m.index ?? 0) + m[0].length);
  return m[1].split('/').flatMap((x) => bung(truoc + x + sau));
}
const DICH = (q: string, mau: string[], hint: string): FI => ({ q, answers: [...new Set(mau.flatMap(bung))], hint });

/* ══════════════ đoạn đọc to + bộ đếm ký tự ══════════════ */

/** Một đoạn đọc kiểu đề. `cau` = [câu DSL, nghĩa Việt]; `vai` (hội thoại) = nhãn người nói theo từng câu. */
type Doan = { ten: string; dang: string; cau: [string, string][]; vai?: string[]; meo: string[] };

/** Đếm như cách tính độ dài đề: từ gạch chân `{…}`, chữ Hán có furigana `[…]`, từ katakana, chữ hiragana. */
function dem(d: Doan) {
  const ja = d.cau.map(([s]) => toks(s).map((t) => (t.startsWith('^') ? t.slice(1) : t).replace(/-/g, '')).join('')).join('');
  const gach: [string, string][] = [];
  for (const m of ja.matchAll(/\{([^|}]+)\|([^}]+)\}/g)) if (!gach.some((g) => g[0] === m[1])) gach.push([m[1], m[2]]);
  const coFuri: [string, string][] = [];
  for (const m of ja.matchAll(/\[([^|\]]+)\|([^\]]+)\]/g)) if (!coFuri.some((g) => g[0] === m[1])) coFuri.push([m[1], m[2]]);
  const tran = bare(ja);
  const kataAll = tran.match(/[ァ-ヶー]+/g) ?? [];
  const kata = [...new Set(kataAll)];
  const chuHan = (tran.match(/[一-龥々]/g) ?? []).length;
  const chuKata = kataAll.join('').length;
  const hira = (tran.match(/[ぁ-ゖ]/g) ?? []).length;
  return { gach, coFuri, kata, chuHan, chuKata, hira, tong: chuHan + chuKata + hira };
}

/** Một đoạn → tiêu đề + bảng đếm + mẹo + khối máy chấm. */
function khoiDoan(n: number, k: number, d: Doan): Block[] {
  const c = dem(d);
  const giua = Math.ceil(d.cau.length / 2);
  const nua = (a: [string, string][], ten: string) => ({
    text: a.map(([s]) => J(s)).join(''),
    ipa: R(a.map(([s]) => s).join(' ')),
    vi: `${ten} — đọc liền một hơi như lúc thi.`,
  });
  return [
    H(`Đoạn ${k} — ${d.ten}`),
    P(d.dang),
    TABLE(
      ['Phần chấm', 'Trong đoạn này', 'Điểm tối đa'],
      [
        ['Chữ Hán gạch chân (đề KHÔNG có furigana)', c.gach.map(([w, y]) => `${w} → ${y} (${kanaToRo(y)})`).join(' · ') + ` — **${c.gach.length} từ**`
          + (c.coFuri.length ? ` · chữ Hán có furigana (không chấm riêng): ${c.coFuri.map(([w, y]) => `${w} = ${y}`).join(' · ')}` : ''), '12'],
        ['Katakana', c.kata.map((w) => `${w} (${kanaToRo(w)})`).join(' · ') + ` — **${c.kata.length} từ**`, '12'],
        ['Hiragana', `**${c.hira} chữ** (sai 1 chữ −0,2)`, '16'],
        ['Cả đoạn', `**${c.tong} ký tự** = ${c.chuHan} chữ Hán + ${c.chuKata} katakana + ${c.hira} hiragana (không tính dấu câu)`, '40'],
      ],
    ),
    NOTE(`Chỗ dễ vấp trong đoạn ${k}`, d.meo),
    {
      t: 'phatam',
      id: `co113-b${n}-doc-${k}`,
      title: `Đọc to & máy chấm — Đoạn ${k}: ${d.ten}`,
      note: 'Bấm "Nghe mẫu" → "Đọc & chấm" từng câu; hai dòng cuối là hai nửa đoạn đọc liền (máy chấm nhận tối đa 20 giây mỗi lượt). Từ nào máy tô đỏ → đọc riêng từ đó 5 lần rồi chấm lại cả câu.',
      items: [
        ...d.cau.map(([s, vi], i) => ({ text: J(s), ipa: R(s), vi: d.vai ? `${d.vai[i]}: ${vi}` : vi })),
        nua(d.cau.slice(0, giua), 'Nửa đầu đoạn'),
        nua(d.cau.slice(giua), 'Nửa sau đoạn'),
      ],
    },
  ];
}

/** Cả đoạn thành MỘT mục readkanji (chữ trần như đề; chữ Hán vốn có furigana trong đề thì hiện bằng kana). */
const docTron = (d: Doan) => ({
  text: d.cau.map(([s], i) => (d.vai ? `${d.vai[i]}：` : '') + J(kanaFuri(s))).join(''),
  ro: d.cau.map(([s], i) => (d.vai ? `${d.vai[i]}: ${R(s)}` : R(s))).join(' '),
  vi: d.cau.map(([, v]) => v).join(' '),
});

/** Thang chấm Reading của hướng dẫn thi — in ở đầu mỗi mục đọc to. */
const THANG_READING: Block[] = [
  TABLE(
    ['Phần READING (40/100 điểm)', 'Cách chấm'],
    [
      ['Chuẩn bị', '**30 giây** nhìn đề trước khi đọc. Giám thị chọn bài, KHÔNG được đổi bài.'],
      ['4 từ chữ Hán gạch chân (không có furigana)', '**12 điểm** — 3 điểm/từ. Chữ Hán không gạch chân thì đề có furigana.'],
      ['4 từ katakana', '**12 điểm** — 3 điểm/từ (độ dài ー, ッ, ャュョ đều tính).'],
      ['70–80 chữ hiragana', '**16 điểm** — đọc sai một chữ **−0,2**.'],
      ['Ngập ngừng, đọc lại', 'Trừ **không quá 5%** mỗi đầu điểm.'],
    ],
    'Đoạn dài khoảng 100–110 ký tự (gồm chữ Hán). Không có câu hỏi đi kèm — chỉ đọc to.',
  ),
  NOTE('Cách dùng 30 giây chuẩn bị (tự bấm đồng hồ trên điện thoại khi luyện)', [
    'Giây 0–10: tìm **4 từ gạch chân**, đọc thầm cách đọc từng từ (số + 日/月/時/才 là chỗ hay sai nhất).',
    'Giây 10–20: tìm **4 từ katakana**, đếm nhịp ー và ッ bằng ngón tay.',
    'Giây 20–30: lướt hiragana tìm **は (wa) · へ (e) · を (o)** và chỗ ngắt câu.',
    'Khi đọc: đều tốc độ, không đọc lại từ đầu câu khi vấp — đọc tiếp, sửa đúng chữ vừa sai rồi đi tiếp.',
  ]),
];

/* ═══════════════════════════════════════════════════════════════════
 *        ĐOẠN ĐỌC TO KIỂU ĐỀ — 5 (Bài 1) + 5 (Bài 2) + 8 (Bài 3)
 *  Chữ Hán gạch chân CHỈ lấy từ phiếu "Ôn tập chữ Hán 113" (thêm 日本 — có trong 日本語/日本人 của phiếu).
 * ═══════════════════════════════════════════════════════════════════ */

const DOAN_CO: Record<number, Doan[]> = {
  1: [
    {
      ten: 'Minh tự giới thiệu',
      dang: 'Dạng hay gặp nhất: một người tự giới thiệu tên · nước · trường · tuổi · sinh nhật · sở thích.',
      cau: [
        ['はじめまして。 {私|わたし} は ^ミン です。', 'Rất vui được gặp các bạn. Tôi là Minh.'],
        ['^ベトナム-じん です。', 'Tôi là người Việt Nam.'],
        ['^さくら {日本語学校|にほんごがっこう} の {学生|がくせい} です。', 'Tôi là học sinh trường tiếng Nhật Sakura.'],
        ['{十九才|じゅうきゅうさい} です。', 'Tôi 19 tuổi.'],
        ['たんじょうび は ごがつ いつか です。', 'Sinh nhật tôi là ngày 5 tháng 5.'],
        ['しゅみ は サッカー と おんがく です。', 'Sở thích của tôi là bóng đá và âm nhạc.'],
        ['ともだち の ^ナム-さん の しゅみ も サッカー です。', 'Sở thích của Nam, bạn tôi, cũng là bóng đá.'],
        ['どうぞ よろしく おねがい します。', 'Rất mong được mọi người giúp đỡ.'],
      ],
      meo: [
        '**十九才 = じゅうきゅうさい** — 9 trước さい đọc きゅう, không く.',
        '**日本語学校 = にほんごがっこう**: có **っ** — ngắt nửa nhịp trước こう; 学生 = **がくせい** (không がっせい).',
        'いつか (ngày mùng 5) ≠ いつ (khi nào) — đọc đủ chữ か.',
        'サッカー: サ・ッ・カ・ー — 4 nhịp, ngắt ở ッ, kéo ở ー.',
      ],
    },
    {
      ten: 'Chị Lan — nhân viên công ty',
      dang: 'Giới thiệu NGƯỜI KHÁC (こちらは…) + phủ định じゃありません hai lần liền.',
      cau: [
        ['こちら は ^ラン-さん です。', 'Đây là chị Lan.'],
        ['^ラン-さん は {日本人|にほんじん} じゃ ありません。 ^ベトナム-じん です。', 'Chị Lan không phải người Nhật. Chị là người Việt Nam.'],
        ['{学生|がくせい} じゃ ありません。 かいしゃいん です。', 'Chị không phải sinh viên. Chị là nhân viên công ty.'],
        ['^ハノイ の コンピューター の かいしゃ の しゃいん です。', 'Chị là nhân viên một công ty máy tính ở Hà Nội.'],
        ['{二十五才|にじゅうごさい} です。', 'Chị 25 tuổi.'],
        ['しゅみ は りょうり と りょこう です。', 'Sở thích của chị là nấu ăn và du lịch.'],
        ['{私|わたし} の しゅみ も りょこう です。', 'Sở thích của tôi cũng là du lịch.'],
      ],
      meo: [
        '**日本人 = にほんじん** — 人 sau tên nước đọc **じん**.',
        'じゃ ありません đọc liền: **じゃありません** (ja arimasen).',
        'コンピューター: コ・ン・ピュ・ー・タ・ー — hai chỗ kéo dài; ピュ là MỘT nhịp.',
        'りょうり (nấu ăn) / りょこう (du lịch): cùng mở đầu りょ — nhìn kỹ chữ thứ hai.',
      ],
    },
    {
      ten: 'Tân và Mai — hai sinh nhật tháng 4',
      dang: 'Đoạn nhiều ngày tháng: cặp bẫy ようか / よっか nằm sát nhau.',
      cau: [
        ['はじめまして。 {私|わたし} は ^タン です。 {二十才|はたち} です。', 'Rất vui được gặp. Tôi là Tân, 20 tuổi.'],
        ['たんじょうび は {四月|しがつ} {八日|ようか} です。', 'Sinh nhật tôi là ngày 8 tháng 4.'],
        ['クラス の ^マイ-さん の たんじょうび も {四月|しがつ} です。', 'Sinh nhật của Mai trong lớp cũng vào tháng 4.'],
        ['{四月|しがつ} [四日|よっか] です。', 'Ngày 4 tháng 4.'],
        ['^マイ-さん は ^ハイフォン の だいがく の がくせい です。', 'Mai là sinh viên một trường đại học ở Hải Phòng.'],
        ['しゅみ は どくしょ と えいが です。', 'Sở thích của bạn ấy là đọc sách và xem phim.'],
        ['どうぞ よろしく おねがい します。', 'Rất mong được mọi người giúp đỡ.'],
      ],
      meo: [
        '**二十才 = はたち** — tuổi 20 có cách đọc riêng.',
        '**八日 = ようか** (ngày 8) · **四日 = よっか** (ngày 4): đọc nhầm hai chữ này là mất trọn điểm từ đó.',
        '**四月 = しがつ** (không よんがつ, không しちがつ).',
        'ハイフォン: ハ・イ・フォ・ン — フォ là MỘT nhịp (fo).',
      ],
    },
    {
      ten: 'Thầy Daniel và học trò Park',
      dang: 'Ngôi thứ ba: nghề nghiệp + N1 の N2 (học trò CỦA thầy) + も.',
      cau: [
        ['^ダニエル-さん は ^アメリカ-じん です。', 'Anh Daniel là người Mỹ.'],
        ['{学校|がっこう} の きょうし です。 えいご の せんせい です。', 'Anh là giáo viên của trường, dạy tiếng Anh.'],
        ['{三十一才|さんじゅういっさい} です。 たんじょうび は ろくがつ むいか です。', 'Anh 31 tuổi. Sinh nhật là ngày 6 tháng 6.'],
        ['しゅみ は テニス です。', 'Sở thích của anh là quần vợt.'],
        ['^パク-さん は ^ダニエル-さん の {学生|がくせい} です。', 'Park là học trò của thầy Daniel.'],
        ['^パク-さん の しゅみ も テニス です。', 'Sở thích của Park cũng là quần vợt.'],
        ['{私|わたし} の しゅみ は すいえい です。', 'Sở thích của tôi là bơi.'],
      ],
      meo: [
        '**三十一才 = さんじゅういっさい** — 一 + さい → **いっさい** (có っ).',
        '**学校 = がっこう** (có っ, kéo う cuối).',
        'むいか (ngày 6) — không ろくにち.',
        'きょうし = nghề giáo viên (nói về nghề) · せんせい = thầy/cô (gọi người khác).',
      ],
    },
    {
      ten: 'Hội thoại — Linh gặp Ken',
      dang: 'Đề có thể là hội thoại A/B: đọc cả hai vai, câu hỏi か lên giọng cuối câu.',
      vai: ['A', 'B', 'A', 'B', 'A', 'B', 'A', 'B'],
      cau: [
        ['はじめまして。 {私|わたし} は ^リン です。', 'Rất vui được gặp. Tôi là Linh.'],
        ['はじめまして。 ^ケン です。 よろしく。', 'Rất vui được gặp. Tôi là Ken. Mong được giúp đỡ.'],
        ['^ケン-さん、 おくに は どちら です か。', 'Anh Ken, anh đến từ nước nào?'],
        ['^ブラジル です。 ^リン-さん は？', 'Brazil. Còn chị Linh?'],
        ['^ベトナム です。 ^ケン-さん は {学生|がくせい} です か。', 'Việt Nam. Anh Ken là sinh viên à?'],
        ['いいえ、 {学生|がくせい} じゃ ありません。 ぎんこういん です。', 'Không, tôi không phải sinh viên. Tôi làm ngân hàng.'],
        ['たんじょうび は いつ です か。', 'Sinh nhật anh là khi nào?'],
        ['{十二月|じゅうにがつ} {二十日|はつか} です。', 'Ngày 20 tháng 12.'],
      ],
      meo: [
        '**二十日 = はつか** (ngày 20) — không にじゅうにち; đừng lẫn với はたち (20 tuổi).',
        '**十二月 = じゅうにがつ**.',
        'ぎんこういん (nhân viên ngân hàng): ぎ・ん・こ・う・い・ん — 6 nhịp.',
        'ブラジル: ブ・ラ・ジ・ル, không có ー.',
      ],
    },
  ],
  2: [
    {
      ten: 'Mua máy ảnh ở cửa hàng nhiều tầng',
      dang: 'Hội thoại khách – nhân viên: hỏi tầng, hỏi giá, mua. Giá tiền viết bằng chữ Hán là phần gạch chân.',
      vai: ['A', 'B', 'A', 'B', 'A', 'B', 'A', 'B'],
      cau: [
        ['すみません、 カメラ は なんがい です か。', 'Xin lỗi, máy ảnh ở tầng mấy?'],
        ['ろっかい です。 エレベーター は あちら です。', 'Tầng 6. Thang máy ở đằng kia.'],
        ['この カメラ は いくら です か。', 'Cái máy ảnh này bao nhiêu tiền?'],
        ['それ は {八千円|はっせんえん} です。', 'Cái đó 8.000 yên.'],
        ['その スマホ は いくら です か。', 'Cái điện thoại đó bao nhiêu?'],
        ['{一万円|いちまんえん} です。', '10.000 yên.'],
        ['じゃ、 この カメラ と ペン を ください。', 'Vậy cho tôi cái máy ảnh này và cây bút.'],
        ['はい。 ペン は {三百円|さんびゃくえん} です。 ぜんぶ で {八千三百円|はっせんさんびゃくえん} です。', 'Vâng. Bút 300 yên. Tất cả là 8.300 yên.'],
      ],
      meo: [
        '**八千 = はっせん** (có っ) · **三百 = さんびゃく** (び, không ひ).',
        '**一万円 = いちまんえん** — không "まんえん" trơn.',
        'ろっかい (tầng 6) có っ; なんがい (tầng mấy) là が.',
        'エレベーター: エ・レ・ベ・ー・タ・ー — hai chỗ kéo dài.',
      ],
    },
    {
      ten: 'Gọi món ở nhà hàng',
      dang: 'Tình huống đúng như tranh mẫu "ここはレストランです。ごちゅうもん、どうぞ": nhân viên mời gọi món, khách gọi, nhân viên báo giá.',
      vai: ['B', 'A', 'B', 'A', 'B'],
      cau: [
        ['いらっしゃいませ。 メニュー です。 ごちゅうもん、 どうぞ。', 'Xin mời vào. Thực đơn đây ạ. Mời quý khách gọi món.'],
        ['これ は なん の りょうり です か。', 'Đây là món gì vậy?'],
        ['とりにく の カレー です。 {六百円|ろっぴゃくえん} です。', 'Cà ri thịt gà ạ. 600 yên.'],
        ['じゃ、 カレー を ふたつ と サラダ を ひとつ と コーヒー を ひとつ ください。', 'Vậy cho tôi hai cà ri, một sa lát và một cà phê.'],
        ['サラダ は {四百円|よんひゃくえん}、 コーヒー は {三百円|さんびゃくえん} です。 ぜんぶ で {千九百円|せんきゅうひゃくえん} です。', 'Sa lát 400 yên, cà phê 300 yên. Tất cả 1.900 yên.'],
      ],
      meo: [
        '**六百 = ろっぴゃく** · **四百 = よんひゃく** · **三百 = さんびゃく** — ba cách biến âm của 百 nằm cùng một đoạn.',
        '**千九百 = せんきゅうひゃく** (không せんくひゃく).',
        'メニュー: メ・ニュ・ー — ニュ một nhịp rồi kéo dài.',
        'ごちゅうもん: ちゅう kéo dài (chu-u).',
      ],
    },
    {
      ten: 'Đồng hồ của ai?',
      dang: 'Đồ của ai (だれの) · hàng nước nào (どこの) · いいえ、ちがいます.',
      vai: ['A', 'B', 'A', 'B', 'A', 'B', 'A', 'B'],
      cau: [
        ['すみません、 これ は だれ の とけい です か。', 'Xin lỗi, đây là đồng hồ của ai vậy?'],
        ['{私|わたし} の です。 ありがとう ございます。', 'Của tôi. Cảm ơn bạn.'],
        ['どこ の とけい です か。', 'Đồng hồ của nước nào vậy?'],
        ['{日本|にほん} の とけい です。 {一万円|いちまんえん} です。', 'Đồng hồ Nhật. 10.000 yên.'],
        ['あの ペン も ^ケン-さん の です か。', 'Cây bút kia cũng của anh Ken à?'],
        ['いいえ、 ちがいます。 ^マリア-さん の です。', 'Không, không phải. Của chị Maria.'],
        ['いくら です か。', 'Bao nhiêu tiền vậy?'],
        ['^スイス の ペン です。 {三千円|さんぜんえん} です。', 'Bút Thuỵ Sĩ. 3.000 yên.'],
      ],
      meo: [
        '**三千 = さんぜん** (ぜ, không せ).',
        '**日本 = にほん** · **私 = わたし**.',
        'ちがいます: ち・が・い・ま・す — đừng nuốt い.',
        'スイス: ス・イ・ス, không có ー.',
      ],
    },
    {
      ten: 'Ở tiệm bánh mì',
      dang: 'Mua nhiều món, đếm bằng 〜つ, cộng tổng tiền.',
      vai: ['A', 'B', 'A', 'B', 'A', 'B', 'A'],
      cau: [
        ['すみません、 この パン は いくら です か。', 'Xin lỗi, bánh mì này bao nhiêu?'],
        ['{百五十円|ひゃくごじゅうえん} です。', '150 yên.'],
        ['ジュース と ノート は？', 'Còn nước ép và vở?'],
        ['ジュース は {二百円|にひゃくえん}、 ノート は {百円|ひゃくえん} です。', 'Nước ép 200 yên, vở 100 yên.'],
        ['じゃ、 パン を ふたつ と ジュース を ひとつ と ノート を ひとつ ください。', 'Vậy cho tôi hai bánh mì, một nước ép và một quyển vở.'],
        ['はい、 ぜんぶ で {六百円|ろっぴゃくえん} です。 レジ は あちら です。', 'Vâng, tất cả 600 yên. Quầy thu ngân ở đằng kia.'],
        ['どうも ありがとう ございました。', 'Cảm ơn nhiều.'],
      ],
      meo: [
        '**百五十円 = ひゃくごじゅうえん** · **二百円 = にひゃくえん** · **百円 = ひゃくえん** (không いちひゃく).',
        '**六百円 = ろっぴゃくえん**.',
        'ふたつ / ひとつ — đếm đồ vật kiểu Nhật, không にこ.',
        'ございました (cảm ơn khi đã xong việc) — đọc đủ まし.',
      ],
    },
    {
      ten: 'Bảng chỉ dẫn của cửa hàng Sakura',
      dang: 'Đoạn giới thiệu (một người nói): tầng nào bán gì, giá bao nhiêu.',
      cau: [
        ['ここ は ^さくら デパート です。', 'Đây là cửa hàng bách hoá Sakura.'],
        ['スーパー は ちか いっかい です。', 'Siêu thị ở tầng hầm 1.'],
        ['ほんや は さんがい です。 {日本語|にほんご} の ほん は {二千円|にせんえん} です。', 'Hiệu sách ở tầng 3. Sách tiếng Nhật giá 2.000 yên.'],
        ['くつや は よんかい です。 あの くつ は {六千円|ろくせんえん} です。', 'Hiệu giày ở tầng 4. Đôi giày kia 6.000 yên.'],
        ['レストラン は ななかい です。 とんかつ は {八百円|はっぴゃくえん} です。', 'Nhà hàng ở tầng 7. Món thịt lợn chiên 800 yên.'],
        ['トイレ は いっかい と ごかい です。', 'Nhà vệ sinh ở tầng 1 và tầng 5.'],
      ],
      meo: [
        '**六千 = ろくせん** (KHÔNG có っ — khác 六百 ろっぴゃく) · **八百 = はっぴゃく**.',
        '**二千 = にせん** · **日本語 = にほんご**.',
        'さんがい (tầng 3) là が; よんかい, ななかい, ごかい là か.',
        'ちか いっかい = tầng hầm 1.',
      ],
    },
  ],
  3: [
    {
      ten: 'Một ngày của tôi',
      dang: 'Dạng chủ lực của Bài 3: giờ dậy, giờ đi học, học từ mấy giờ đến mấy giờ, buổi tối làm gì.',
      cau: [
        ['{私|わたし} は まいあさ [六時|ろくじ] に おきます。', 'Sáng nào tôi cũng dậy lúc 6 giờ.'],
        ['パン と たまご を たべます。', 'Tôi ăn bánh mì và trứng.'],
        ['{七時|しちじ} はん に {学校|がっこう} へ いきます。', '7 giờ rưỡi tôi đi học.'],
        ['じゅぎょう は {九時|くじ} から じゅうにじ まで です。', 'Giờ học từ 9 giờ đến 12 giờ.'],
        ['ごご、 コンビニ で アルバイト を します。', 'Buổi chiều tôi làm thêm ở cửa hàng tiện lợi.'],
        ['よる、 テレビ を みます。', 'Buổi tối tôi xem tivi.'],
        ['それから、 しゅくだい を します。 じゅういちじ に ねます。', 'Sau đó tôi làm bài tập. 11 giờ tôi đi ngủ.'],
      ],
      meo: [
        '**七時 = しちじ** (không ななじ) · **九時 = くじ** (không きゅうじ).',
        '**学校へ** — へ đọc **e**.',
        'アルバイト: ア・ル・バ・イ・ト — không có ー.',
        'ろくじ có furigana trong đề — nhưng vẫn phải đọc đúng.',
      ],
    },
    {
      ten: 'Giờ mở cửa ở khu tôi ở',
      dang: 'Đúng dạng câu hỏi 何時から何時までですか / 休みは何曜日ですか.',
      cau: [
        ['{私|わたし} の まち の スーパー は ごぜん くじ から よる じゅうじ まで です。', 'Siêu thị ở khu tôi mở từ 9 giờ sáng đến 10 giờ tối.'],
        ['コンビニ は にじゅうよじかん です。', 'Cửa hàng tiện lợi mở 24 giờ.'],
        ['デパート は じゅうじ から はちじ まで です。 やすみ は {水曜日|すいようび} です。', 'Bách hoá mở từ 10 giờ đến 8 giờ; nghỉ thứ Tư.'],
        ['レストラン は ごご {五時|ごじ} から じゅうじ まで です。', 'Nhà hàng mở từ 5 giờ chiều đến 10 giờ.'],
        ['としょかん の やすみ は {月曜日|げつようび} です。', 'Thư viện nghỉ thứ Hai.'],
      ],
      meo: [
        '**水曜日 = すいようび** · **月曜日 = げつようび** · **五時 = ごじ**.',
        'にじゅうよじかん (24 giờ): **よじ**, không よんじ.',
        'ごぜん (sáng) / ごご (chiều) — cả hai đều đứng TRƯỚC giờ.',
        'スーパー, デパート: mỗi từ một chỗ kéo dài ー.',
      ],
    },
    {
      ten: 'Cuối tuần',
      dang: 'Thứ Bảy làm gì · Chủ nhật どこへも行きません · 何も食べません.',
      cau: [
        ['{土曜日|どようび}、 {私|わたし} は こうえん で ともだち と テニス を します。', 'Thứ Bảy tôi chơi quần vợt với bạn ở công viên.'],
        ['ごご、 デパート で くつ と かばん と ほん を かいます。', 'Buổi chiều tôi mua giày, cặp và sách ở bách hoá.'],
        ['{日曜日|にちようび} は どこ へ も いきません。', 'Chủ nhật tôi không đi đâu cả.'],
        ['うち で ほん を よみます。 おんがく も ききます。', 'Tôi đọc sách ở nhà. Tôi cũng nghe nhạc.'],
        ['よる は {何|なに} も たべません。 ジュース を のみます。 ^アニメ も みます。', 'Buổi tối tôi không ăn gì cả. Tôi uống nước ép. Tôi cũng xem phim hoạt hình.'],
      ],
      meo: [
        '**何も = なにも** (không なんも) · **土曜日 = どようび** · **日曜日 = にちようび**.',
        'どこ へ も: へ đọc **e** → "doko e mo".',
        'ききます (nghe) / きます (đến) — đọc đủ hai き.',
        'アニメ, ジュース: ジュ là một nhịp rồi kéo ー.',
      ],
    },
    {
      ten: 'Lịch làm thêm',
      dang: '〜と〜に (thứ) · から〜まで làm việc · はたらきます · かえります.',
      cau: [
        ['{私|わたし} は だいがく の がくせい です。', 'Tôi là sinh viên đại học.'],
        ['{金曜日|きんようび} と {土曜日|どようび} に コンビニ で アルバイト を します。', 'Thứ Sáu và thứ Bảy tôi làm thêm ở cửa hàng tiện lợi.'],
        ['ごご ごじ から じゅうじ まで はたらきます。', 'Tôi làm từ 5 giờ chiều đến 10 giờ.'],
        ['アルバイト の あと、 うち へ かえります。', 'Làm xong tôi về nhà.'],
        ['ラーメン を たべます。 それから、 テレビ を みます。', 'Tôi ăn mì ramen. Sau đó xem tivi.'],
        ['{日曜日|にちようび} は やすみ です。 ひる まで ねます。', 'Chủ nhật được nghỉ. Tôi ngủ tới trưa.'],
      ],
      meo: [
        '**金曜日 = きんようび** · **土曜日 = どようび** · **日曜日 = にちようび**.',
        'はたらきます (làm việc): は ở đây đọc **ha** — chỉ trợ từ は mới đọc wa.',
        'ラーメン: ラ・ー・メ・ン.',
        'うち へ かえります — へ đọc **e**.',
      ],
    },
    {
      ten: 'Thời khoá biểu một tuần',
      dang: 'Đọc dãy thứ trong tuần: 月曜日から金曜日まで · 火曜日と木曜日.',
      cau: [
        ['{私|わたし} は {月曜日|げつようび} から {金曜日|きんようび} まで だいがく へ いきます。', 'Tôi đi học đại học từ thứ Hai đến thứ Sáu.'],
        ['じゅぎょう は ごぜん はちじ から ごご よじ まで です。', 'Giờ học từ 8 giờ sáng đến 4 giờ chiều.'],
        ['かようび と もくようび の ごご、 テニス を します。', 'Chiều thứ Ba và thứ Năm tôi chơi quần vợt.'],
        ['[水曜日|すいようび] の よる は コンビニ で アルバイト を します。', 'Tối thứ Tư tôi làm thêm ở cửa hàng tiện lợi.'],
        ['{日曜日|にちようび} は どこ へ も いきません。 うち で ドラマ を みます。', 'Chủ nhật tôi không đi đâu. Tôi xem phim truyền hình ở nhà.'],
      ],
      meo: [
        '**月曜日 げつようび · 金曜日 きんようび · 日曜日 にちようび** — ba thứ hay bị đọc lẫn.',
        'よじ (4 giờ) — không よんじ.',
        'かようび / もくようび viết kana trong đoạn này — đọc đúng nhịp: か・よ・う・び.',
        'ドラマ: ド・ラ・マ, không kéo dài.',
      ],
    },
    {
      ten: 'Nghỉ hè của tôi',
      dang: 'Tháng trong năm: 〜から〜まで với tháng · đi đâu · làm gì (có từ ngoài bài như các đoạn ôn của cô).',
      cau: [
        ['{私|わたし} の がっこう の なつやすみ は {七月|しちがつ} から {九月|くがつ} まで です。', 'Kỳ nghỉ hè của trường tôi từ tháng 7 đến tháng 9.'],
        ['{七月|しちがつ} は くに へ かえります。 うみ で バーベキュー を します。', 'Tháng 7 tôi về nước. Tôi nướng thịt ngoài biển.'],
        ['はちがつ は ^ほっかいどう へ いきます。 ラーメン を たべます。', 'Tháng 8 tôi đi Hokkaido. Tôi ăn mì ramen.'],
        ['ふゆやすみ は {一月|いちがつ} です。 スキー を します。', 'Kỳ nghỉ đông là tháng 1. Tôi trượt tuyết.'],
        ['ゴールデンウイーク は どこ へ も いきません。', 'Tuần lễ Vàng thì tôi không đi đâu cả.'],
      ],
      meo: [
        '**七月 = しちがつ** · **九月 = くがつ** (không きゅうがつ) · **一月 = いちがつ**.',
        'バーベキュー: バ・ー・ベ・キュ・ー — hai chỗ kéo dài.',
        'ゴールデンウイーク: ゴ・ー・ル・デ・ン・ウ・イ・ー・ク — katakana dài nhất bộ, tách làm hai: ゴールデン / ウイーク.',
        'なつやすみ (nghỉ hè) · ふゆやすみ (nghỉ đông) — từ ngoài bài, đọc từng chữ.',
      ],
    },
    {
      ten: 'Ăn uống một ngày',
      dang: 'なにも〜ません · や〜など · を (ăn/uống/mua) · も.',
      cau: [
        ['{私|わたし} は まいあさ {七時|しちじ} に おきます。', 'Sáng nào tôi cũng dậy lúc 7 giờ.'],
        ['あさごはん は なにも たべません。 ぎゅうにゅう を のみます。', 'Bữa sáng tôi không ăn gì. Tôi uống sữa.'],
        ['ひる は コンビニ で パン や サラダ など を かいます。', 'Buổi trưa tôi mua bánh mì, sa lát… ở cửa hàng tiện lợi.'],
        ['よる は うち で さかな を たべます。', 'Buổi tối tôi ăn cá ở nhà.'],
        ['{日本語|にほんご} を べんきょう します。 ラジオ も ききます。', 'Tôi học tiếng Nhật. Tôi cũng nghe radio.'],
        ['{十二時|じゅうにじ} に ねます。', '12 giờ tôi đi ngủ.'],
      ],
      meo: [
        '**七時 = しちじ** · **十二時 = じゅうにじ** · **日本語 = にほんご**.',
        'ぎゅうにゅう (sữa): ぎゅ・う・にゅ・う — hai âm ghép, mỗi âm kéo dài.',
        'や〜など: đọc rõ や, đừng nuốt thành "pan sarada".',
        'ラジオ: ラ・ジ・オ — không có ー.',
      ],
    },
    {
      ten: 'Hoa — du học sinh',
      dang: 'Kiểu "Bài đọc ôn thi nói cuối kỳ" của cô: có vài từ NGOÀI Bài 1–3 (ときどき, かぞく, せいかつ, たのしい) — gặp từ lạ vẫn đọc đều từng chữ.',
      cau: [
        ['{私|わたし} は ^ホア です。 {四月|しがつ} から {日本|にほん} の {日本語学校|にほんごがっこう} の がくせい です。', 'Tôi là Hoa. Từ tháng 4 tôi là học sinh trường tiếng Nhật ở Nhật.'],
        ['まいにち ごぜん くじ から ごご さんじ まで べんきょう します。', 'Hằng ngày tôi học từ 9 giờ sáng đến 3 giờ chiều.'],
        ['ゆうがた、 スーパー で アルバイト を します。', 'Chiều tối tôi làm thêm ở siêu thị.'],
        ['ときどき、 パソコン で かぞく と はなします。', 'Thỉnh thoảng tôi nói chuyện với gia đình qua máy tính.'],
        ['{日本|にほん} の せいかつ は たのしい です。', 'Cuộc sống ở Nhật rất vui.'],
      ],
      meo: [
        '**日本語学校 = にほんごがっこう** · **四月 = しがつ** · **日本 = にほん**.',
        'せいかつ (cuộc sống): せ・い・か・つ — đọc đủ い.',
        'パソコン: パ・ソ・コ・ン.',
        'たのしい (vui): từ ngoài bài — giám thị chấm cách ĐỌC, không chấm hiểu nghĩa.',
      ],
    },
  ],
};

function docToCo(n: 1 | 2 | 3): Lesson {
  const ds = DOAN_CO[n];
  return {
    id: `co113-b${n}-doc-to-co`,
    kind: 'speaking',
    title: `🎙️ Đọc to đúng khuôn đề của cô — Bài ${n}: ${ds.length} đoạn mới (4 chữ Hán gạch chân · 4 katakana · 70–80 hiragana)`,
    goal: `Đọc trôi chảy ${ds.length} đoạn 100–110 ký tự đúng khuôn phần READING, không sai từ chữ Hán nào trong phiếu "Ôn tập chữ Hán 113".`,
    minutes: 40,
    blocks: [
      RECAP('Mục này khác "Đọc to kiểu đề thi" sẵn có ở chỗ nào', [
        'Từ gạch chân CHỈ lấy từ phiếu **"Ôn tập chữ Hán 113" của cô** — đúng những chữ giám thị được phép gạch chân.',
        'Số liệu mỗi đoạn (4 từ Hán · 4 katakana · số chữ hiragana · tổng ký tự) do máy đếm từ chính câu chữ.',
        n === 3 ? 'Đoạn cuối có vài từ ngoài bài như "Bài đọc ôn thi nói cuối kỳ" của cô — tập đọc đều khi gặp từ lạ.' : 'Đề thật có thể là đoạn kể HOẶC hội thoại A/B — bộ này có cả hai.',
      ]),
      ...THANG_READING,
      ...ds.flatMap((d, i) => khoiDoan(n, i + 1, d)),
      H('Đọc cả đoạn như lúc thi — không furigana'),
      {
        t: 'readkanji',
        id: `co113-b${n}-doc-tron`,
        title: `Đọc trọn ${ds.length} đoạn Bài ${n} (chữ trần như đề)`,
        note: 'Bấm đồng hồ 30 giây nhìn đề trước, rồi đọc to một mạch. Mở cách đọc ra so — sai chữ Hán nào thì quay lại bảng của đoạn đó.',
        items: ds.map(docTron),
      },
    ],
  };
}

/* ═══════════════════════════════════════════════════════════════════
 *   PHIẾU "ÔN TẬP CHỮ HÁN 113" — đủ mọi từ, chia theo bài (danh sách + cách đọc là dữ kiện, câu luyện viết mới)
 * ═══════════════════════════════════════════════════════════════════ */

/** Một từ của phiếu: `y` cách đọc chuẩn · `alt` cách đọc khác cũng đúng (ô gõ chấp nhận) · `bad` 3 cách đọc SAI hay gặp. */
type HT = { k: string; y: string; vi: string; bad: string; alt?: string[]; bay?: string };

const HAN_B1: HT[] = [
  { k: '私', y: 'わたし', vi: 'tôi', bad: 'わだし | あなた | わたしい' },
  { k: '日本語', y: 'にほんご', vi: 'tiếng Nhật', bad: 'にほんじん | にほんこ | にもんご', bay: '語 = ご (tiếng)' },
  { k: '日本人', y: 'にほんじん', vi: 'người Nhật', bad: 'にほんにん | にほんひと | にほんご', bay: 'tên nước + 人 = じん' },
  { k: '学校', y: 'がっこう', vi: 'trường học', bad: 'がくこう | がっこ | がこう', bay: 'がく + こう → **がっこう** (có っ)' },
  { k: '日本語学校', y: 'にほんごがっこう', vi: 'trường tiếng Nhật', bad: 'にほんごがくこう | にほんごがこう | にほんじんがっこう' },
  { k: '学生', y: 'がくせい', vi: 'học sinh, sinh viên', bad: 'がっせい | がくしょう | がくせ', bay: 'ở đây KHÔNG có っ (khác 学校)' },
  { k: '一才', y: 'いっさい', vi: '1 tuổi', bad: 'いちさい | ひとさい | いっさ', bay: '一 + さい → **いっさい**' },
  { k: '六才', y: 'ろくさい', vi: '6 tuổi', bad: 'ろっさい | むさい | ろくざい', bay: 'KHÔNG có っ' },
  { k: '七才', y: 'ななさい', vi: '7 tuổi', alt: ['しちさい'], bad: 'ななざい | なのさい | しっさい' },
  { k: '八才', y: 'はっさい', vi: '8 tuổi', alt: ['はちさい'], bad: 'やっさい | はつさい | ようさい', bay: 'sách dạy **はっさい**' },
  { k: '九才', y: 'きゅうさい', vi: '9 tuổi', bad: 'くさい | きゅさい | ここのさい', bay: 'くさい nghĩa là "hôi" — đừng đọc vậy' },
  { k: '十才', y: 'じゅっさい', vi: '10 tuổi', alt: ['じっさい'], bad: 'じゅうさい | とおさい | じゅさい', bay: '十 + さい → **じゅっさい**' },
  { k: '二十才', y: 'はたち', vi: '20 tuổi', alt: ['にじゅっさい', 'にじっさい'], bad: 'はつか | ふたさい | はたちさい', bay: '**はたち** — đừng lẫn はつか (ngày 20)' },
  { k: '二十一才', y: 'にじゅういっさい', vi: '21 tuổi', bad: 'にじゅういちさい | はたちいっさい | にじゅういっさ' },
  { k: '何才', y: 'なんさい', vi: 'mấy tuổi', bad: 'なにさい | なんざい | いくさい', bay: '何 trước さい = **なん**' },
];

const HAN_B2: HT[] = [
  { k: '一日', y: 'ついたち', vi: 'ngày mùng 1', bad: 'いちにち | ひとひ | ついたつ', bay: 'いちにち = "một ngày" (khoảng thời gian), không phải ngày mùng 1' },
  { k: '二日', y: 'ふつか', vi: 'ngày 2', bad: 'ふたか | にか | ふつにち' },
  { k: '三日', y: 'みっか', vi: 'ngày 3', bad: 'さんにち | みか | みつか', bay: 'có っ' },
  { k: '四日', y: 'よっか', vi: 'ngày 4', bad: 'よんにち | ようか | よか', bay: 'よっか (4) ≠ ようか (8)' },
  { k: '五日', y: 'いつか', vi: 'ngày 5', bad: 'ごにち | いっか | いつにち', bay: 'いつか (ngày 5) ≠ いつ (khi nào)' },
  { k: '六日', y: 'むいか', vi: 'ngày 6', bad: 'ろくにち | むっか | むいにち' },
  { k: '七日', y: 'なのか', vi: 'ngày 7', bad: 'しちにち | ななか | なのっか' },
  { k: '八日', y: 'ようか', vi: 'ngày 8', bad: 'はちにち | よっか | やっか', bay: 'ようか (8) ≠ よっか (4)' },
  { k: '九日', y: 'ここのか', vi: 'ngày 9', bad: 'くにち | きゅうにち | ここのつか' },
  { k: '十日', y: 'とおか', vi: 'ngày 10', bad: 'じゅうにち | とうか | じゅっか', bay: 'viết とお (không とう)' },
  { k: '十一日', y: 'じゅういちにち', vi: 'ngày 11', bad: 'じゅういっか | じゅういちか | とおいちにち', bay: 'từ 11 trở đi đọc số + にち (trừ 14, 20, 24)' },
  { k: '十四日', y: 'じゅうよっか', vi: 'ngày 14', bad: 'じゅうよんにち | じゅうようか | とおよっか' },
  { k: '二十日', y: 'はつか', vi: 'ngày 20', bad: 'にじゅうにち | はたち | ふつか', bay: '**はつか** — đừng lẫn はたち (20 tuổi)' },
  { k: '二十四日', y: 'にじゅうよっか', vi: 'ngày 24', bad: 'にじゅうようか | にじゅうよんにち | はつかよっか' },
  { k: '三百', y: 'さんびゃく', vi: '300', bad: 'さんひゃく | さんぴゃく | みひゃく', bay: '3 → **びゃく**' },
  { k: '四百', y: 'よんひゃく', vi: '400', bad: 'よんびゃく | しひゃく | よんぴゃく' },
  { k: '六百', y: 'ろっぴゃく', vi: '600', bad: 'ろくひゃく | ろくびゃく | ろっひゃく', bay: '6 → **ろっぴゃく**' },
  { k: '八百', y: 'はっぴゃく', vi: '800', bad: 'はちひゃく | はっびゃく | やひゃく', bay: '8 → **はっぴゃく**' },
  { k: '九百', y: 'きゅうひゃく', vi: '900', bad: 'くひゃく | きゅうびゃく | きゅうぴゃく' },
  { k: '三千', y: 'さんぜん', vi: '3.000', bad: 'さんせん | みせん | さんでん', bay: '3 → **ぜん**' },
  { k: '六千', y: 'ろくせん', vi: '6.000', bad: 'ろっせん | ろくぜん | むせん', bay: 'KHÔNG có っ (khác 六百)' },
  { k: '八千', y: 'はっせん', vi: '8.000', bad: 'はちせん | はっぜん | やせん', bay: '8 → **はっせん**' },
  { k: '九千', y: 'きゅうせん', vi: '9.000', bad: 'くせん | きゅうぜん | ここのせん' },
  { k: '一万', y: 'いちまん', vi: '10.000', bad: 'まん | ひとまん | いっまん', bay: 'phải có いち (khác 百, 千)' },
  { k: '一人', y: 'ひとり', vi: '1 người', bad: 'いちにん | ひとにん | いちり' },
  { k: '二人', y: 'ふたり', vi: '2 người', bad: 'ににん | ふたにん | ふつり' },
  { k: '三人', y: 'さんにん', vi: '3 người', bad: 'みにん | さんり | さんじん', bay: 'từ 3 người: số + **にん**' },
  { k: '四人', y: 'よにん', vi: '4 người', bad: 'よんにん | しにん | よったり', bay: '**よにん** (không よんにん)' },
  { k: '円', y: 'えん', vi: 'yên (tiền Nhật)', bad: 'えい | えんえ | いえん' },
  { k: 'お金', y: 'おかね', vi: 'tiền', bad: 'おきん | おがね | おかな', bay: '金 một mình = かね; trong 金曜日 = きん' },
];

const HAN_B3: HT[] = [
  { k: '一月', y: 'いちがつ', vi: 'tháng 1', bad: 'いちげつ | いっがつ | いちつき' },
  { k: '四月', y: 'しがつ', vi: 'tháng 4', bad: 'よんがつ | よがつ | しちがつ', bay: '**しがつ** (không よんがつ)' },
  { k: '五月', y: 'ごがつ', vi: 'tháng 5', bad: 'いつがつ | ごげつ | ごかつ' },
  { k: '七月', y: 'しちがつ', vi: 'tháng 7', bad: 'なながつ | しがつ | ななげつ', bay: '**しちがつ** — しがつ là tháng 4' },
  { k: '九月', y: 'くがつ', vi: 'tháng 9', bad: 'きゅうがつ | ここのがつ | くげつ', bay: '**くがつ** (không きゅうがつ)' },
  { k: '十一月', y: 'じゅういちがつ', vi: 'tháng 11', bad: 'じゅういっがつ | じゅういちげつ | とおいちがつ' },
  { k: '十二月', y: 'じゅうにがつ', vi: 'tháng 12', bad: 'じゅうにげつ | じゅうふたがつ | じゅうにかつ' },
  { k: '月曜日', y: 'げつようび', vi: 'thứ Hai', bad: 'がつようび | つきようび | げつよび', bay: '月 trong thứ = **げつ**' },
  { k: '火曜日', y: 'かようび', vi: 'thứ Ba', bad: 'ひようび | かよび | かいようび' },
  { k: '水曜日', y: 'すいようび', vi: 'thứ Tư', bad: 'みずようび | すいよび | すようび' },
  { k: '木曜日', y: 'もくようび', vi: 'thứ Năm', bad: 'きようび | ぼくようび | もくよび', bay: '木 trong thứ = **もく**; một mình = き' },
  { k: '金曜日', y: 'きんようび', vi: 'thứ Sáu', bad: 'かねようび | こんようび | きんよび' },
  { k: '土曜日', y: 'どようび', vi: 'thứ Bảy', bad: 'つちようび | とようび | どよび' },
  { k: '日曜日', y: 'にちようび', vi: 'Chủ nhật', bad: 'ひようび | にっようび | にちよび' },
  { k: '一時', y: 'いちじ', vi: '1 giờ', bad: 'いっじ | ひとじ | いちとき' },
  { k: '四時', y: 'よじ', vi: '4 giờ', bad: 'よんじ | しじ | よっじ', bay: '**よじ** (không よんじ)' },
  { k: '六時', y: 'ろくじ', vi: '6 giờ', bad: 'ろっじ | むじ | ろくとき' },
  { k: '七時', y: 'しちじ', vi: '7 giờ', bad: 'ななじ | しじ | なのじ', bay: 'sách dạy **しちじ**' },
  { k: '八時', y: 'はちじ', vi: '8 giờ', bad: 'はっじ | やじ | はつじ' },
  { k: '九時', y: 'くじ', vi: '9 giờ', bad: 'きゅうじ | ここのじ | くっじ', bay: '**くじ** (không きゅうじ)' },
  { k: '十二時', y: 'じゅうにじ', vi: '12 giờ', bad: 'じゅうにとき | じゅうふたじ | じゅうにっじ' },
  { k: '何時', y: 'なんじ', vi: 'mấy giờ', bad: 'なにじ | いつじ | なんとき' },
  { k: '何日', y: 'なんにち', vi: 'ngày mấy', bad: 'なにび | なにひ | なんか' },
  { k: '何月', y: 'なんがつ', vi: 'tháng mấy', bad: 'なにがつ | なんげつ | なんつき' },
  { k: '何曜日', y: 'なんようび', vi: 'thứ mấy', bad: 'なにようび | なんよび | なにようひ' },
  { k: '何年', y: 'なんねん', vi: 'năm nào / mấy năm', bad: 'なにねん | なんとし | なにとし' },
  { k: '何', y: 'なに', vi: 'cái gì', alt: ['なん'], bad: 'なか | かな | なり', bay: 'trước を = なに · trước です / từ đếm (何才, 何時) = なん' },
  { k: '人', y: 'ひと', vi: 'người (đứng một mình)', alt: ['じん', 'にん'], bad: 'いり | たい | にゅう', bay: 'một mình = ひと · sau tên nước = じん · đếm từ 3 người = にん' },
  { k: '時間', y: 'じかん', vi: 'thời gian, giờ đồng hồ', bad: 'じあいだ | ときかん | じがん' },
  { k: '年', y: 'とし', vi: 'năm; tuổi (đứng một mình)', alt: ['ねん'], bad: 'つき | ひ | とき', bay: 'đứng một mình = とし; sau số / 何 = ねん' },
  { k: '月', y: 'つき', vi: 'mặt trăng; tháng (đứng một mình)', bad: 'ひ | とし | き', bay: 'một mình = つき · 〜月 (tháng) = がつ · 月曜日 = げつ' },
  { k: '木', y: 'き', vi: 'cây', bad: 'ほん | もり | め', bay: 'một mình = き · 木曜日 = もく' },
];

/** Bảng cả phiếu (một nhóm). */
const bangHan = (ds: HT[], caption: string): Block => TABLE(
  ['Chữ', 'Đọc', 'Romaji', 'Nghĩa', 'Bẫy cần nhớ'],
  ds.map((h) => [`**${h.k}**`, h.y + (h.alt ? ` (cũng được: ${h.alt.join(', ')})` : ''), kanaToRo(h.y), h.vi, h.bay ?? '']),
  caption,
);
/** Trắc nghiệm chọn cách đọc. */
const mcDoc = (ds: HT[]): QI[] => ds.map((h) => Q(`**${h.k}** (${h.vi}) đọc là:`, h.y, h.bad, `${h.k} = **${h.y}** (${kanaToRo(h.y)}).${h.bay ? ' ' + h.bay.replace(/\*\*/g, '') + '.' : ''}`));
/** Ô gõ cách đọc: nhận hiragana hoặc romaji. */
const goDoc = (ds: HT[]): FI[] => ds.map((h) => {
  const ys = [h.y, ...(h.alt ?? [])];
  const ro = ys.map(kanaToRo);
  return { q: `Gõ cách đọc của **${h.k}** (${h.vi}):`, answers: [...new Set([...ys, ...ro, ...ro.map((r) => r.replace(/'/g, ''))])], hint: 'Gõ hiragana (bàn phím tiếng Nhật) hoặc romaji.' };
});

/** Chọn mặt chữ — bẫy chữ giống nhau 学/字, 本/木, 日/目, 才/オ, 人/入, 千/干… (mặt chữ sai do mình đặt). */
const MAT_CHU: Record<number, QI[]> = {
  1: [
    Q('**わたし** viết là:', '私', '払 | 秋 | 和', '私 = わたし. 払, 秋, 和 là chữ khác — nhìn bộ 禾 bên trái + ム bên phải.'),
    Q('**がくせい** viết là:', '学生', '字生 | 学王 | 字王', '学 (học) có ⺍ trên đầu; 字 (chữ) có mái 宀. 生 có nét phẩy đầu, khác 王.'),
    Q('**がっこう** viết là:', '学校', '字校 | 学交 | 字交', '学校: 校 có bộ 木 bên trái; 交 đứng một mình là chữ khác.'),
    Q('**にほん** viết là:', '日本', '日木 | 目本 | 目木', '日 hai ô (mặt trời), 目 ba ô (mắt). 本 có gạch ngang dưới chân, 木 thì không.'),
    Q('**にほんご** viết là:', '日本語', '日木語 | 目本語 | 日本話', '語 (ngôn ngữ) ≠ 話 (nói chuyện) — phần phải là 吾.'),
    Q('**にほんじん** viết là:', '日本人', '日本入 | 日木人 | 日本大', '人 (người) nét phẩy dài bên trái; 入 (vào) nét mác dài bên phải; 大 có thêm gạch ngang.'),
    Q('**はたち** (20 tuổi) viết là:', '二十才', '二十オ | 二千才 | 二十寸', '才 (tuổi) ≠ オ (katakana "o"). 十 ≠ 千.'),
    Q('**なんさい** viết là:', '何才', '何オ | 可才 | 河才', '何 có bộ người 亻 bên trái.'),
  ],
  2: [
    Q('**えん** (yên) viết là:', '円', '内 | 丹 | 冊', '円 = えん.'),
    Q('**ひとり** viết là:', '一人', '一入 | 一八 | 一大', '人 ≠ 入 ≠ 八 ≠ 大.'),
    Q('**ろっぴゃく** viết là:', '六百', '六白 | 大百 | 六首', '百 = 白 thêm một gạch ngang trên đầu.'),
    Q('**さんぜん** viết là:', '三千', '三干 | 三十 | 三于', '千 có nét phẩy trên đầu; 干 thì gạch ngang.'),
    Q('**いちまん** viết là:', '一万', '一方 | 一刀 | 一力', '万 (vạn) ≠ 方 (phương) — 方 có chấm trên đầu.'),
    Q('**おかね** viết là:', 'お金', 'お全 | お令 | お会', '金 có hai chấm nhỏ ở dưới.'),
    Q('**はつか** (ngày 20) viết là:', '二十日', '二十目 | 二千日 | 二十白', '日 hai ô; 目 ba ô.'),
    Q('**ふたり** viết là:', '二人', '二入 | 三人 | 二大', '二人 = ふたり.'),
  ],
  3: [
    Q('**じかん** viết là:', '時間', '時門 | 待間 | 時問', '間 = 門 + 日 ở giữa; 問 = 門 + 口.'),
    Q('**にちようび** viết là:', '日曜日', '目曜日 | 日躍日 | 日曜目', '曜 có bộ 日 bên trái; 躍 có bộ 足.'),
    Q('**もくようび** viết là:', '木曜日', '本曜日 | 未曜日 | 木曜目', '木 (cây) không có gạch chân như 本; 未 có hai gạch ngang.'),
    Q('**き** (cây) viết là:', '木', '本 | 未 | 末', '木 = き.'),
    Q('**なんねん** viết là:', '何年', '何牛 | 何午 | 何手', '年 có nét phẩy trên đầu và hai gạch ngang ở thân.'),
    Q('**しがつ** viết là:', '四月', '四日 | 西月 | 四用', '月 (tháng) ≠ 日 (ngày) ≠ 用.'),
    Q('**かようび** viết là:', '火曜日', '水曜日 | 大曜日 | 火曜目', '火 (lửa) có hai chấm hai bên; 水 (nước) có nét móc giữa.'),
    Q('**どようび** viết là:', '土曜日', '士曜日 | 上曜日 | 王曜日', '土 gạch dưới DÀI hơn gạch trên; 士 thì ngược lại.'),
  ],
};

/** Một chữ — nhiều cách đọc theo vị trí (phần hay bị hỏi trong phiếu: 人 · 何 · 月 · 木 · 年 · 日). */
const DOC_THEO_CHO: QI[] = [
  Q('**人** trong ベトナム**人** đọc là:', 'じん', 'ひと | にん | り', 'Sau tên nước: **じん**.'),
  Q('**人** trong この**人**は だれですか đọc là:', 'ひと', 'じん | にん | ひとり', 'Đứng một mình (người này) = **ひと**.'),
  Q('**人** trong 三**人** đọc là:', 'にん', 'じん | ひと | り', 'Đếm người từ 3 trở lên: số + **にん**.'),
  Q('**何** trong **何**ですか đọc là:', 'なん', 'なに | いつ | どこ', 'Trước です / trước từ đếm (何才, 何時) = **なん**.'),
  Q('**何** trong **何**を たべますか đọc là:', 'なに', 'なん | だれ | いくら', 'Trước を = **なに**.'),
  Q('**月** trong **月**曜日 đọc là:', 'げつ', 'がつ | つき | にち', 'Thứ Hai = **げつ**ようび.'),
  Q('**月** trong 九**月** đọc là:', 'がつ', 'げつ | つき | にち', 'Tên tháng = số + **がつ**.'),
  Q('**木** trong **木**曜日 đọc là:', 'もく', 'き | ほん | ぼく', 'Thứ Năm = **もく**ようび.'),
  Q('**年** trong **何年** đọc là:', 'ねん', 'とし | なん | つき', 'Sau số / 何 = **ねん**.'),
  Q('**日** trong **日**曜日 đọc là:', 'にち', 'ひ | び | か', 'Chủ nhật = **にち**ようび (chữ 日 cuối 曜日 đọc び).'),
  Q('**日** trong 二十**日** (ngày 20) — cả từ đọc là:', 'はつか', 'にじゅうにち | はたち | ふつか', '二十日 = **はつか**.'),
  Q('**金** trong お**金** đọc là:', 'かね', 'きん | かな | こん', 'お金 = おかね; 金曜日 = きんようび.'),
];

/** Câu đọc trần (không furigana) — mỗi câu chứa từ của phiếu. */
const CAU_HAN: Record<number, { text: string; ro: string; vi: string }[]> = {
  1: [
    { text: '{私|わたし}は{日本語学校|にほんごがっこう}の{学生|がくせい}です。', ro: 'Watashi wa nihongo gakkou no gakusei desu.', vi: 'Tôi là học sinh trường tiếng Nhật.' },
    { text: 'アンさんは{二十才|はたち}です。{日本人|にほんじん}じゃありません。', ro: 'An-san wa hatachi desu. Nihonjin ja arimasen.', vi: 'An 20 tuổi. Bạn ấy không phải người Nhật.' },
    { text: 'ケンくんは{八才|はっさい}です。マリちゃんは{六才|ろくさい}です。', ro: 'Ken-kun wa hassai desu. Mari-chan wa rokusai desu.', vi: 'Bé Ken 8 tuổi. Bé Mari 6 tuổi.' },
    { text: '「ミンさんは{何才|なんさい}ですか。」「{二十一才|にじゅういっさい}です。」', ro: '"Min-san wa nansai desu ka." "Nijuuissai desu."', vi: '"Minh bao nhiêu tuổi?" "21 tuổi."' },
    { text: 'あかちゃんは{一才|いっさい}です。おにいさんは{十才|じゅっさい}です。', ro: 'Akachan wa issai desu. Oniisan wa jussai desu.', vi: 'Em bé 1 tuổi. Anh trai 10 tuổi.' },
    { text: '{九才|きゅうさい}と{七才|ななさい}のこどもです。', ro: 'Kyuusai to nanasai no kodomo desu.', vi: 'Là hai đứa trẻ 9 tuổi và 7 tuổi.' },
    { text: 'リンさんは{日本語|にほんご}の{学生|がくせい}です。', ro: 'Rin-san wa nihongo no gakusei desu.', vi: 'Linh là sinh viên học tiếng Nhật.' },
    { text: 'ここは{学校|がっこう}です。{私|わたし}の{学校|がっこう}です。', ro: 'Koko wa gakkou desu. Watashi no gakkou desu.', vi: 'Đây là trường học. Là trường của tôi.' },
  ],
  2: [
    { text: 'テストは{二日|ふつか}と{三日|みっか}です。', ro: 'Tesuto wa futsuka to mikka desu.', vi: 'Bài kiểm tra vào ngày 2 và ngày 3.' },
    { text: 'たんじょうびは{八日|ようか}ですか、{四日|よっか}ですか。', ro: 'Tanjoubi wa youka desu ka, yokka desu ka.', vi: 'Sinh nhật là ngày 8 hay ngày 4?' },
    { text: 'この ほんは{九百円|きゅうひゃくえん}です。', ro: 'Kono hon wa kyuuhyaku en desu.', vi: 'Quyển sách này 900 yên.' },
    { text: 'その かばんは{六千円|ろくせんえん}です。あの かばんは{八千円|はっせんえん}です。', ro: 'Sono kaban wa rokusen en desu. Ano kaban wa hassen en desu.', vi: 'Cái cặp đó 6.000 yên. Cái cặp kia 8.000 yên.' },
    { text: 'カメラは{一万円|いちまんえん}です。', ro: 'Kamera wa ichiman en desu.', vi: 'Máy ảnh 10.000 yên.' },
    { text: 'ともだちは{二人|ふたり}です。{一人|ひとり}は{日本人|にほんじん}です。', ro: 'Tomodachi wa futari desu. Hitori wa nihonjin desu.', vi: 'Bạn tôi có hai người. Một người là người Nhật.' },
    { text: 'がくせいは{三人|さんにん}です。せんせいは{四人|よにん}です。', ro: 'Gakusei wa sannin desu. Sensei wa yonin desu.', vi: 'Học sinh có ba người. Giáo viên có bốn người.' },
    { text: '{十四日|じゅうよっか}と{二十四日|にじゅうよっか}は やすみです。', ro: 'Juuyokka to nijuuyokka wa yasumi desu.', vi: 'Ngày 14 và ngày 24 là ngày nghỉ.' },
    { text: 'さいふの お{金|かね}は{八百円|はっぴゃくえん}です。', ro: 'Saifu no okane wa happyaku en desu.', vi: 'Tiền trong ví là 800 yên.' },
    { text: '{十日|とおか}と{十一日|じゅういちにち}は テストです。{一日|ついたち}は やすみです。', ro: 'Tooka to juuichinichi wa tesuto desu. Tsuitachi wa yasumi desu.', vi: 'Ngày 10 và 11 có bài kiểm tra. Mùng 1 được nghỉ.' },
  ],
  3: [
    { text: 'まいあさ{六時|ろくじ}に おきます。', ro: 'Maiasa rokuji ni okimasu.', vi: 'Sáng nào cũng dậy lúc 6 giờ.' },
    { text: '{月曜日|げつようび}から{金曜日|きんようび}まで はたらきます。', ro: 'Getsuyoubi kara kin\'youbi made hatarakimasu.', vi: 'Làm việc từ thứ Hai đến thứ Sáu.' },
    { text: '{火曜日|かようび}と{木曜日|もくようび}に テニスを します。', ro: 'Kayoubi to mokuyoubi ni tenisu o shimasu.', vi: 'Thứ Ba và thứ Năm chơi quần vợt.' },
    { text: '{水曜日|すいようび}は{九時|くじ}から{十二時|じゅうにじ}まで じゅぎょうです。', ro: 'Suiyoubi wa kuji kara juuniji made jugyou desu.', vi: 'Thứ Tư học từ 9 giờ đến 12 giờ.' },
    { text: '{土曜日|どようび}と{日曜日|にちようび}は やすみです。', ro: 'Doyoubi to nichiyoubi wa yasumi desu.', vi: 'Thứ Bảy và Chủ nhật được nghỉ.' },
    { text: '「いま{何時|なんじ}ですか。」「{四時|よじ}です。」', ro: '"Ima nanji desu ka." "Yoji desu."', vi: '"Bây giờ mấy giờ?" "4 giờ."' },
    { text: '「たんじょうびは{何月|なんがつ}{何日|なんにち}ですか。」「{九月|くがつ}{七日|なのか}です。」', ro: '"Tanjoubi wa nangatsu nannichi desu ka." "Kugatsu nanoka desu."', vi: '"Sinh nhật ngày mấy tháng mấy?" "Ngày 7 tháng 9."' },
    { text: '「きょうは{何曜日|なんようび}ですか。」「{木曜日|もくようび}です。」', ro: '"Kyou wa nan\'youbi desu ka." "Mokuyoubi desu."', vi: '"Hôm nay thứ mấy?" "Thứ Năm."' },
    { text: '{七月|しちがつ}と{八月|はちがつ}は なつやすみです。', ro: 'Shichigatsu to hachigatsu wa natsuyasumi desu.', vi: 'Tháng 7 và tháng 8 là nghỉ hè.' },
    { text: '{八時|はちじ}から{一時|いちじ}まで としょかんで べんきょうします。', ro: 'Hachiji kara ichiji made toshokan de benkyou shimasu.', vi: 'Học ở thư viện từ 8 giờ đến 1 giờ.' },
    { text: 'まいにち{七時間|しちじかん} ねます。', ro: 'Mainichi shichijikan nemasu.', vi: 'Mỗi ngày ngủ 7 tiếng.' },
    { text: 'これは{木|き}の つくえです。', ro: 'Kore wa ki no tsukue desu.', vi: 'Đây là cái bàn gỗ.' },
    { text: '{一月|いちがつ}と{五月|ごがつ}と{十一月|じゅういちがつ}に テストを します。', ro: 'Ichigatsu to gogatsu to juuichigatsu ni tesuto o shimasu.', vi: 'Tháng 1, tháng 5 và tháng 11 có kiểm tra.' },
    { text: '{何|なに}を たべますか。', ro: 'Nani o tabemasu ka.', vi: 'Bạn ăn gì?' },
  ],
};

const VIET_HAN: Record<number, string[]> = {
  1: ['私', '日', '本', '語', '人', '学', '校', '生', '才', '何'],
  2: ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '百', '千', '万', '円', '金', '人'],
  3: ['月', '火', '水', '木', '金', '土', '日', '曜', '時', '間', '何', '年'],
};

function hanToCo(n: 1 | 2 | 3): Lesson {
  const ds = n === 1 ? HAN_B1 : n === 2 ? HAN_B2 : HAN_B3;
  const ten = n === 1 ? 'tôi · tiếng Nhật · trường · học sinh · tuổi (〜才)' : n === 2 ? 'ngày trong tháng · trăm/nghìn/vạn · đếm người · tiền' : 'tháng · thứ · giờ · 何〜 · chữ đứng một mình';
  const blocks: Block[] = [
    RECAP(`Phần ${n}/3 của phiếu "Ôn tập chữ Hán 113" — ${ds.length} từ`, [
      `Nhóm này: **${ten}**. Phiếu của cô không chia theo bài — web chia ra để học dần; gộp ba phần là đủ đúng từng từ trong phiếu (${n === 1 ? 'phần 私 … 二十一才, thêm 何才' : n === 2 ? 'phần 一日 … 二十四日, 三百 … 一万, 一人 … 四人, 円, お金' : 'phần 一月 … 五月, 月〜日曜日, 一時 … 八時, 何〜, 人 時間 年 月 木'}).`,
      'Thứ tự luyện: đọc bảng → chọn cách đọc → **gõ** cách đọc (không nhìn bảng) → chọn mặt chữ đúng → đọc câu không furigana → viết tay.',
      'Đề thi nói gạch chân 4 từ trong đúng danh sách này; đề trắc nghiệm hỏi đọc chữ Hán và chọn mặt chữ — sai một chữ là mất cả câu.',
    ]),
    bangHan(ds, 'Cột "Bẫy cần nhớ" là chỗ người học hay đọc sai nhất.'),
    MC(`co113-b${n}-han-doc`, `① Chọn cách đọc đúng (${ds.length} từ)`, mcDoc(ds)),
    FILL(`co113-b${n}-han-go`, `② Gõ cách đọc — không nhìn bảng (${ds.length} từ)`, goDoc(ds)),
    MC(`co113-b${n}-han-mat-chu`, '③ Chọn mặt chữ đúng — bẫy chữ giống nhau', MAT_CHU[n]),
  ];
  if (n === 3) {
    blocks.push(MC('co113-b3-han-theo-cho', '④ Một chữ, nhiều cách đọc — đọc theo vị trí trong câu', DOC_THEO_CHO));
    const tron = [...HAN_B1, ...HAN_B2, ...HAN_B3];
    // Ôn trộn cả phiếu: lấy cách 3 từ một (ổn định giữa các lần dựng), đủ ba bài.
    blocks.push(MC('co113-b3-han-tron-ca-phieu', `⑤ Ôn trộn cả phiếu (Bài 1 + 2 + 3) — ${Math.ceil(tron.length / 3)} câu`, mcDoc(tron.filter((_, i) => i % 3 === 1))));
    blocks.push(FILL('co113-b3-han-go-tron', `⑥ Gõ trộn cả phiếu — ${Math.ceil(tron.length / 3)} từ`, goDoc(tron.filter((_, i) => i % 3 === 2))));
  }
  blocks.push(
    { t: 'readkanji', id: `co113-b${n}-han-cau`, title: 'Đọc câu không furigana (như đề)', note: 'Đọc to cả câu rồi mới mở cách đọc ra so.', items: CAU_HAN[n] },
    { t: 'write', id: `co113-b${n}-han-viet`, title: `Viết tay các chữ của phiếu — Bài ${n}`, chars: VIET_HAN[n], note: 'Viết theo thứ tự nét của ô mẫu; mỗi chữ 3 lần.' },
  );
  return {
    id: `co113-b${n}-han-to-co`,
    kind: 'kanji',
    title: `🈷️ Phiếu "Ôn tập chữ Hán 113" của cô — phần Bài ${n}: ${ds.map((h) => h.k).slice(0, 8).join(' ')}… (${ds.length} từ, đọc · gõ · chọn mặt chữ)`,
    goal: `Đọc đúng, gõ đúng và nhận đúng mặt chữ của ${ds.length} từ phần Bài ${n} trong phiếu chữ Hán của cô — không còn sai ở các bẫy số đặc biệt.`,
    minutes: 35,
    blocks,
  };
}

/* ═══════════════════════════════════════════════════════════════════
 *   THI NÓI — từng câu hỏi mẫu của "Hướng dẫn ôn thi nói" (Lesson 1 · 2 · 3), trả lời mẫu VIẾT MỚI
 * ═══════════════════════════════════════════════════════════════════ */

/** Một câu hỏi mẫu: `hoi` (giám thị hỏi) · `mau` các câu trả lời đạt trọn điểm · `bay` lỗi mất điểm hay gặp · `muc` độ khó cho AI. */
type MN = { hoi: string; vi: string; mau: string[]; bay: string; muc: 1 | 2 | 3 };

const NOI_MAU: Record<number, MN[]> = {
  1: [
    { muc: 1, hoi: '{何才|なんさい}ですか。', vi: 'Bạn bao nhiêu tuổi?', mau: ['{二十才|はたち}です。', '{十九才|じゅうきゅうさい}です。', '{私|わたし}は {十八才|じゅうはっさい}です。'], bay: 'Câu có từ để hỏi ⇒ KHÔNG mở đầu はい. 20 tuổi = はたち · 18 = じゅうはっさい · 19 = じゅうきゅうさい.' },
    { muc: 1, hoi: 'おしごとは？', vi: 'Bạn làm nghề gì?', mau: ['{学生|がくせい}です。', 'FPT{大学|だいがく}の {学生|がくせい}です。', 'かいしゃいんです。'], bay: 'かいしゃいん = nhân viên công ty nói chung; しゃいん chỉ đi kèm tên công ty: ABCの しゃいんです.' },
    { muc: 1, hoi: '{学生|がくせい}ですか。', vi: 'Bạn là sinh viên à?', mau: ['はい、{学生|がくせい}です。', 'はい、そうです。', 'いいえ、{学生|がくせい}じゃありません。かいしゃいんです。'], bay: 'Câu Có/Không ⇒ PHẢI có はい／いいえ — quên bị trừ tới 5 điểm.' },
    { muc: 2, hoi: 'どこの きょうしですか。', vi: 'Thầy/cô là giáo viên của trường nào?', mau: ['さくら{日本語学校|にほんごがっこう}の きょうしです。', 'FPT{大学|だいがく}の きょうしです。'], bay: 'どこの + nghề = của NƠI nào ⇒ tên trường/công ty + の + nghề; đừng trả lời tên nước.' },
    { muc: 1, hoi: 'お{国|くに}は どちらですか。', vi: 'Bạn đến từ nước nào?', mau: ['ベトナムです。', 'タイです。'], bay: 'Trả lời TÊN NƯỚC (ベトナムです) — không thêm じん.' },
    { muc: 2, hoi: '{日本人|にほんじん}ですか。', vi: 'Bạn là người Nhật à?', mau: ['いいえ、{日本人|にほんじん}じゃありません。ベトナム{人|じん}です。', 'いいえ、ちがいます。ベトナム{人|じん}です。'], bay: 'Đáp いいえ rồi nói luôn quốc tịch đúng — câu trọn được trọn điểm.' },
    { muc: 1, hoi: 'しゅみは なんですか。', vi: 'Sở thích của bạn là gì?', mau: ['サッカーです。', 'しゅみは おんがくと りょうりです。'], bay: 'Liệt kê hai thứ dùng と (サッカーと テニス).' },
    { muc: 2, hoi: 'しゅみは テニスですか。', vi: 'Sở thích của bạn là quần vợt à?', mau: ['はい、テニスです。', 'いいえ、テニスじゃありません。サッカーです。'], bay: 'Câu Có/Không: はい／いいえ trước.' },
    { muc: 2, hoi: 'たんじょうびは いつですか。', vi: 'Sinh nhật bạn là khi nào?', mau: ['{四月|しがつ}{八日|ようか}です。', 'じゅうがつ はつかです。'], bay: 'Tháng 4 しがつ · 7 しちがつ · 9 くがつ; ngày 4 よっか ≠ ngày 8 ようか; ngày 20 はつか.' },
    { muc: 3, hoi: 'リンさんの たんじょうびは なんがつ なんにちですか。', vi: 'Sinh nhật của Linh là ngày mấy tháng mấy?', mau: ['リンさんの たんじょうびは {十二月|じゅうにがつ}{二十日|はつか}です。', '{十二月|じゅうにがつ}{二十日|はつか}です。'], bay: 'Đọc ngày theo thẻ trong tranh; nói tháng trước, ngày sau.' },
  ],
  2: [
    { muc: 2, hoi: 'それは なんの りょうりですか。', vi: 'Đó là món gì?', mau: ['とりにくの りょうりです。', 'さかなの りょうりです。'], bay: 'なんの N = N loại gì ⇒ trả lời loại/nguyên liệu + の + N. Khác どこの N (nước nào).' },
    { muc: 1, hoi: 'これは だれの かばんですか。', vi: 'Đây là cặp của ai?', mau: ['{私|わたし}の かばんです。', 'リンさんのです。'], bay: 'だれの ⇒ tên người + の (bỏ được danh từ sau の).' },
    { muc: 1, hoi: 'それは どこの とけいですか。', vi: 'Đó là đồng hồ của nước nào?', mau: ['スイスの とけいです。', '{日本|にほん}のです。'], bay: 'どこの ⇒ tên nước/công ty sản xuất.' },
    { muc: 1, hoi: 'この ネクタイは いくらですか。', vi: 'Cà vạt này bao nhiêu tiền?', mau: ['{三千円|さんぜんえん}です。', '{八百円|はっぴゃくえん}です。'], bay: '300 さんびゃく · 600 ろっぴゃく · 800 はっぴゃく · 3.000 さんぜん · 8.000 はっせん.' },
    { muc: 2, hoi: 'いらっしゃいませ。ごちゅうもん、どうぞ。', vi: '(Nhân viên) Xin mời gọi món.', mau: ['カレーを ひとつ ください。', 'コーヒーを ふたつと ケーキを ひとつ ください。'], bay: 'Giám thị đóng vai nhân viên ⇒ gọi món bằng N を ください, đếm bằng 〜つ.' },
    { muc: 1, hoi: 'すみません、レストランは なんがいですか。', vi: 'Xin lỗi, nhà hàng ở tầng mấy?', mau: ['ななかいです。', 'レストランは ちか いっかいです。', 'あそこです。'], bay: 'Tầng 3 さんがい · 6 ろっかい · 8 はっかい · 10 じゅっかい. Hỏi どこ thì trả lời được cả tầng lẫn あそこ.' },
    { muc: 3, hoi: '「えんぴつ」は ベトナム{語|ご}で なんですか。', vi: '"Enpitsu" tiếng Việt là gì?', mau: ['「bút chì」です。'], bay: 'Đáp: từ tiếng Việt + です. Ngược lại 「bút」は にほんごで なんですか ⇒ đáp từ tiếng Nhật: ペンです.' },
  ],
  3: [
    { muc: 2, hoi: 'ぎんこうは {何時|なんじ}から {何時|なんじ}までですか。', vi: 'Ngân hàng mở từ mấy giờ đến mấy giờ?', mau: ['{九時|くじ}から {三時|さんじ}までです。', 'ごぜん くじから ごご さんじまでです。'], bay: '4 giờ よじ · 7 giờ しちじ · 9 giờ くじ; giờ rưỡi = 〜じはん.' },
    { muc: 2, hoi: 'しごとは {何曜日|なんようび}から {何曜日|なんようび}までですか。', vi: 'Bạn làm việc từ thứ mấy đến thứ mấy?', mau: ['{月曜日|げつようび}から {金曜日|きんようび}までです。'], bay: 'Đọc đủ ようび — đừng nuốt thành "げつよび".' },
    { muc: 3, hoi: 'なつやすみは いつから いつまでですか。', vi: 'Nghỉ hè từ khi nào đến khi nào?', mau: ['{七月|しちがつ}から {八月|はちがつ}までです。', 'ろくがつ にじゅうよっかから はちがつ みっかまでです。'], bay: 'いつ ⇒ trả lời bằng tháng/ngày; 7月 しちがつ, 9月 くがつ.' },
    { muc: 1, hoi: 'としょかんで {何|なに}を しますか。', vi: 'Bạn làm gì ở thư viện?', mau: ['ほんを よみます。', 'べんきょうします。'], bay: 'Trả lời bằng động từ ます; tân ngữ đi với を.' },
    { muc: 1, hoi: 'デパートの やすみは {何曜日|なんようび}ですか。', vi: 'Bách hoá nghỉ thứ mấy?', mau: ['{水曜日|すいようび}です。', 'やすみは {月曜日|げつようび}です。'], bay: 'Câu có từ để hỏi ⇒ không はい.' },
    { muc: 2, hoi: 'やすみの {日|ひ}、{何|なに}を しますか。', vi: 'Ngày nghỉ bạn làm gì?', mau: ['ともだちと テニスを します。', 'うちで えいがを みます。'], bay: 'Nơi làm việc dùng で (うちで, こうえんで); cùng ai dùng と.' },
    { muc: 1, hoi: 'まいあさ {何時|なんじ}に たべますか。', vi: 'Sáng nào bạn ăn lúc mấy giờ?', mau: ['{七時|しちじ}に たべます。', 'まいあさ ろくじはんに たべます。'], bay: 'Giờ cụ thể + に. Nhưng まいあさ, まいにち KHÔNG có に.' },
    { muc: 1, hoi: '{何|なに}を ききますか。', vi: 'Bạn nghe gì?', mau: ['おんがくを ききます。', 'Kポップを ききます。'], bay: 'Cùng khuôn: 何を かいますか (mua) · みますか (xem) · よみますか (đọc).' },
    { muc: 2, hoi: 'まいあさ パンを たべますか。', vi: 'Sáng nào bạn cũng ăn bánh mì à?', mau: ['はい、たべます。', 'いいえ、たべません。ごはんを たべます。'], bay: 'Câu Có/Không với động từ ⇒ はい、Vます／いいえ、Vません.' },
    { muc: 1, hoi: 'にちようび、どこへ いきますか。', vi: 'Chủ nhật bạn đi đâu?', mau: ['デパートへ いきます。', 'どこへも いきません。'], bay: 'へ đọc e. Không đi đâu = どこへも いきません.' },
  ],
};

/** Câu có tranh — ảnh đã có trên R2 (`ai-dtn-jpd113-noi-de-*`); thẻ thông tin VIẾT MỚI cho bộ này. */
const T = (anh: number, the: string[], moTa: string, hoi: string, vi: string, mau: string[], muc: 1 | 2 | 3): CauNoiAi =>
  ({ anh: `ai-dtn-jpd113-noi-de-${anh}`, the, moTa, hoi, vi, mau, muc });

const TRANH_CO: Record<number, CauNoiAi[]> = {
  1: [
    T(1, ['なまえ：アンナ', 'くに：ロシア', 'とし：19{才|さい}', 'たんじょうび：11月14日'], 'Tranh: chân dung một cô gái trẻ. Thẻ: tên アンナ, người Nga, 19 tuổi, sinh nhật 14/11 (じゅういちがつ じゅうよっか).',
      'アンナさんは {何才|なんさい}ですか。', 'Anna bao nhiêu tuổi?', ['{十九才|じゅうきゅうさい}です。', 'アンナさんは {十九才|じゅうきゅうさい}です。'], 1),
    T(1, ['なまえ：アンナ', 'くに：ロシア', 'とし：19{才|さい}', 'たんじょうび：11月14日'], 'Như trên: アンナ, ロシア, 19 tuổi, sinh nhật 14/11.',
      'アンナさんは 20{才|さい}ですか。', 'Anna 20 tuổi phải không?', ['いいえ、{二十才|はたち}じゃありません。{十九才|じゅうきゅうさい}です。'], 2),
    T(1, ['なまえ：アンナ', 'くに：ロシア', 'とし：19{才|さい}', 'たんじょうび：11月14日'], 'Như trên: sinh nhật 14/11.',
      'アンナさんの たんじょうびは なんがつ なんにちですか。', 'Sinh nhật Anna ngày mấy tháng mấy?', ['じゅういちがつ じゅうよっかです。'], 3),
    T(7, ['なまえ：たなか', 'しごと：かいしゃいん（ABC）', 'とし：35{才|さい}', 'しゅみ：ゴルフ'], 'Tranh: người đàn ông mặc vest đang gõ máy tính ở văn phòng. Thẻ: Tanaka, nhân viên công ty ABC, 35 tuổi, sở thích golf.',
      'たなかさんは {学生|がくせい}ですか。', 'Anh Tanaka là sinh viên à?', ['いいえ、{学生|がくせい}じゃありません。かいしゃいんです。', 'いいえ、ABCの しゃいんです。'], 2),
    T(7, ['なまえ：たなか', 'しごと：かいしゃいん（ABC）', 'とし：35{才|さい}', 'しゅみ：ゴルフ'], 'Như trên: sở thích golf.',
      'たなかさんの しゅみは なんですか。', 'Sở thích của anh Tanaka là gì?', ['ゴルフです。', 'たなかさんの しゅみは ゴルフです。'], 1),
    T(9, ['せんせい：やまだ', 'がっこう：さくら{日本語学校|にほんごがっこう}', 'くに：{日本|にほん}', 'しゅみ：テニス'], 'Tranh: lớp học có giáo viên đứng giảng và một học sinh. Thẻ: cô Yamada, giáo viên trường tiếng Nhật Sakura, người Nhật, sở thích quần vợt.',
      'やまださんは どこの きょうしですか。', 'Cô Yamada là giáo viên của trường nào?', ['さくら{日本語学校|にほんごがっこう}の きょうしです。'], 2),
    T(9, ['せんせい：やまだ', 'がっこう：さくら{日本語学校|にほんごがっこう}', 'くに：{日本|にほん}', 'しゅみ：テニス'], 'Như trên: sở thích quần vợt.',
      'やまださんの しゅみは テニスですか。', 'Sở thích của cô Yamada là quần vợt à?', ['はい、テニスです。', 'はい、そうです。'], 1),
  ],
  2: [
    T(5, ['ここ：レストラン', 'カレー：800{円|えん}', 'ラーメン：650{円|えん}', 'コーヒー：300{円|えん}'], 'Tranh: một nhà hàng. Thẻ thực đơn: cà ri 800 yên, ramen 650 yên, cà phê 300 yên.',
      'ここは レストランです。ごちゅうもん、どうぞ。', 'Đây là nhà hàng. Mời bạn gọi món.', ['カレーを ひとつと コーヒーを ひとつ ください。', 'ラーメンを ください。'], 2),
    T(5, ['ここ：レストラン', 'カレー：800{円|えん}', 'ラーメン：650{円|えん}', 'コーヒー：300{円|えん}'], 'Như trên: ramen 650 yên.',
      'ラーメンは いくらですか。', 'Ramen bao nhiêu tiền?', ['{六百五十円|ろっぴゃくごじゅうえん}です。'], 1),
    T(3, ['ちか1かい：スーパー', '1かい：くつ', '3がい：カメラ', '6かい：レストラン'], 'Tranh: toà nhà mua sắm 6 tầng có tầng hầm. Thẻ: hầm 1 siêu thị, tầng 1 giày, tầng 3 máy ảnh, tầng 6 nhà hàng.',
      'カメラは なんがいですか。', 'Máy ảnh ở tầng mấy?', ['さんがいです。', 'カメラは さんがいです。'], 1),
    T(3, ['ちか1かい：スーパー', '1かい：くつ', '3がい：カメラ', '6かい：レストラン'], 'Như trên: nhà hàng tầng 6, siêu thị tầng hầm 1.',
      'スーパーは どこですか。', 'Siêu thị ở đâu?', ['ちか いっかいです。', 'スーパーは ちか いっかいです。'], 2),
    T(2, ['カメラ：{日本|にほん}', 'ねだん：25,000{円|えん}', 'もちぬし：リンさん'], 'Tranh: một chiếc máy ảnh. Thẻ: hàng Nhật, giá 25.000 yên, của chị Linh.',
      'これは どこの カメラですか。', 'Đây là máy ảnh của nước nào?', ['{日本|にほん}の カメラです。'], 1),
    T(2, ['カメラ：{日本|にほん}', 'ねだん：25,000{円|えん}', 'もちぬし：リンさん'], 'Như trên: giá 25.000 yên (にまんごせんえん).',
      'この カメラは いくらですか。', 'Máy ảnh này bao nhiêu?', ['にまんごせんえんです。'], 3),
    T(2, ['カメラ：{日本|にほん}', 'ねだん：25,000{円|えん}', 'もちぬし：リンさん'], 'Như trên: của chị Linh.',
      'だれの カメラですか。', 'Máy ảnh của ai?', ['リンさんの カメラです。', 'リンさんのです。'], 1),
    T(14, ['ネクタイ：イタリア・4,800{円|えん}', 'ズボン：3,500{円|えん}'], 'Tranh: cà vạt và quần. Thẻ: cà vạt hàng Ý 4.800 yên, quần 3.500 yên.',
      'その ネクタイは いくらですか。', 'Cái cà vạt đó bao nhiêu?', ['{四千八百円|よんせんはっぴゃくえん}です。'], 2),
  ],
  3: [
    T(4, ['としょかん', 'じかん：9:00〜19:00', 'やすみ：{月曜日|げつようび}'], 'Tranh: thư viện. Thẻ: mở 9:00–19:00, nghỉ thứ Hai.',
      'ここで {何|なに}を しますか。', 'Bạn làm gì ở đây?', ['ほんを よみます。', 'べんきょうします。'], 1),
    T(4, ['としょかん', 'じかん：9:00〜19:00', 'やすみ：{月曜日|げつようび}'], 'Như trên: 9:00–19:00 (ごぜん くじ〜ごご しちじ).',
      'としょかんは {何時|なんじ}から {何時|なんじ}までですか。', 'Thư viện mở từ mấy giờ đến mấy giờ?', ['ごぜん くじから ごご しちじまでです。', 'くじから しちじまでです。'], 2),
    T(8, ['{日曜日|にちようび}', 'こうえん', 'ごご4{時|じ}', 'テニス'], 'Tranh: công viên, có người chơi quần vợt lúc 4 giờ chiều. Thẻ: Chủ nhật, công viên, 4 giờ chiều, quần vợt.',
      '{日曜日|にちようび}、どこへ いきますか。', 'Chủ nhật bạn đi đâu?', ['こうえんへ いきます。'], 1),
    T(8, ['{日曜日|にちようび}', 'こうえん', 'ごご4{時|じ}', 'テニス'], 'Như trên: chơi quần vợt lúc 4 giờ chiều.',
      '{何時|なんじ}に テニスを しますか。', 'Mấy giờ bạn chơi quần vợt?', ['ごご よじに します。', 'ごご よじに テニスを します。'], 2),
    T(6, ['まいあさ 7:00', 'パン・たまご', 'ぎゅうにゅう'], 'Tranh: cậu bé ăn sáng lúc 7 giờ. Thẻ: mỗi sáng 7 giờ, bánh mì + trứng, sữa.',
      'まいあさ {何時|なんじ}に たべますか。', 'Sáng nào ăn lúc mấy giờ?', ['しちじに たべます。'], 1),
    T(6, ['まいあさ 7:00', 'パン・たまご', 'ぎゅうにゅう'], 'Như trên: bánh mì và trứng.',
      'まいあさ ごはんを たべますか。', 'Sáng nào cũng ăn cơm à?', ['いいえ、たべません。パンと たまごを たべます。'], 3),
    T(10, ['まいあさ 7:30', 'バス', '{学校|がっこう}'], 'Tranh: học sinh lên xe buýt lúc 7:30. Thẻ: mỗi sáng 7:30, xe buýt, đi học.',
      'まいあさ {何時|なんじ}に {学校|がっこう}へ いきますか。', 'Sáng nào mấy giờ bạn đi học?', ['しちじはんに いきます。'], 2),
    T(20, ['しゅみ：サッカー', 'おんがく：Kポップ'], 'Tranh: nam sinh cầm quả bóng, đeo tai nghe. Thẻ: sở thích bóng đá, nghe nhạc K-pop.',
      '{何|なに}を ききますか。', 'Bạn nghe gì?', ['Kポップを ききます。', 'おんがくを ききます。'], 2),
    T(19, ['たいいくかん', 'じかん：8:00〜21:00', 'やすみ：{日曜日|にちようび}'], 'Tranh: nhà thi đấu. Thẻ: mở 8:00–21:00, nghỉ Chủ nhật.',
      'たいいくかんの やすみは いつですか。', 'Nhà thi đấu nghỉ khi nào?', ['{日曜日|にちようび}です。'], 1),
  ],
};

/** Luật trừ điểm phần TALKING (Hướng dẫn ôn thi nói). */
const LUAT_TALKING: Block = TABLE(
  ['Phần TALKING (55/100 điểm)', 'Cách chấm'],
  [
    ['3 câu CÓ tranh + 1 câu KHÔNG tranh', 'Câu có tranh tối đa **15 điểm**, câu không tranh **10 điểm**.'],
    ['Hiểu sai câu hỏi / trả lời sai ý', 'Mất **toàn bộ** điểm câu đó.'],
    ['Lỗi không đổi nghĩa (vd quên はい／いいえ)', 'Trừ **tối đa 5 điểm**.'],
    ['Đúng ngữ pháp nhưng sai từ vựng', 'Được **tối đa 3 điểm**.'],
    ['Sai trợ từ', '**−2 điểm** mỗi lỗi.'],
    ['Lưu loát + phát âm', '**2 điểm** mỗi câu.'],
    ['Không nghe rõ câu hỏi', 'Được xin nhắc lại **tối đa 2 lần**, không bị trừ: すみません、もう いちど おねがいします。'],
  ],
  'Thêm PRESENTING 5 điểm: chào khi vào phòng và trước khi ra về (しつれいします → おはようございます／こんにちは → … → ありがとうございました。しつれいします).',
);

function noiMau(n: 1 | 2 | 3): Lesson {
  const ds = NOI_MAU[n];
  const tranh = TRANH_CO[n];
  return {
    id: `co113-b${n}-noi-mau`,
    kind: 'speaking',
    title: `🗣️ Câu hỏi mẫu thi nói Lesson ${n} của cô — đủ ${ds.length} câu, trả lời mẫu + bẫy mất điểm + thi với AI`,
    goal: `Trả lời trọn câu, đúng trợ từ cả ${ds.length} câu hỏi mẫu Lesson ${n} trong hướng dẫn thi nói, và ${tranh.length} câu hỏi theo tranh.`,
    minutes: 35,
    blocks: [
      RECAP(`Đúng thứ tự câu hỏi mẫu Lesson ${n} trong "Hướng dẫn ôn thi nói"`, [
        'Mỗi câu: câu giám thị hỏi → 2–3 câu trả lời đạt trọn điểm → lỗi hay bị trừ.',
        'Câu trả lời mẫu là VÍ DỤ — thay tên, tuổi, giờ… bằng thông tin của bạn hoặc của thẻ trong tranh.',
        'Luyện: che cột trả lời, nghe câu hỏi, trả lời to TRỌN CÂU trong 5 giây.',
      ]),
      LUAT_TALKING,
      TABLE(
        ['#', 'Giám thị hỏi', 'Nghĩa', 'Trả lời mẫu', 'Bẫy mất điểm'],
        ds.map((c, i) => [String(i + 1), c.hoi, c.vi, c.mau.join(' ／ '), c.bay]),
      ),
      { t: 'speak', id: `co113-b${n}-noi-ghi-am`, part: '1', questions: ds.map((c) => bare(c.hoi)) },
      H('Thi nói với AI — AI hỏi đúng các câu mẫu trên'),
      { t: 'thiNoiAi', id: `co113-b${n}-noi-ai-mau`, bai: n, kieu: 'ban-than', cau: ds.map((c) => ({ hoi: c.hoi, vi: c.vi, mau: c.mau, muc: c.muc })) },
      H('Thi nói với AI — nhìn tranh + thẻ thông tin'),
      { t: 'thiNoiAi', id: `co113-b${n}-noi-ai-tranh`, bai: n, kieu: 'tranh', cau: tranh },
    ],
  };
}

/* ═══════════════════════════════════════════════════════════════════
 *   ÔN GIỮA KỲ (cuối Bài 1) — đúng các dạng câu của cô, câu VIẾT MỚI
 * ═══════════════════════════════════════════════════════════════════ */

/** Ô điền trợ từ: X = không cần trợ từ. */
const TRO: Record<string, string[]> = {
  は: ['は', 'wa', 'ha'], の: ['の', 'no'], と: ['と', 'to'], も: ['も', 'mo'], X: ['X'],
  を: ['を', 'o', 'wo'], に: ['に', 'ni'], で: ['で', 'de'], へ: ['へ', 'e', 'he'], や: ['や', 'ya'], から: ['から', 'kara'], まで: ['まで', 'made'],
};
const DT = (q: string, ok: keyof typeof TRO, hint: string): FI => ({ q, answers: TRO[ok], hint: `${hint} (Không cần trợ từ thì gõ X.)` });

const ON_GIUA_KY: Lesson = {
  id: 'co113-b1-on-giua-ky',
  kind: 'review',
  title: '📝 Ôn giữa kỳ JPD113 đúng dạng đề của cô — chào hỏi · trợ từ は/の/と/も/X · chữ Hán · số · dịch hai chiều',
  goal: 'Làm quen đủ các dạng câu của bài ôn giữa kỳ (Bài 0–1) với câu hỏi mới: chọn câu chào đúng tình huống, điền trợ từ kể cả chỗ KHÔNG cần trợ từ, đọc và chọn mặt chữ Hán, đọc số, dịch Việt ⇄ Nhật.',
  minutes: 45,
  blocks: [
    RECAP('Bài ôn giữa kỳ của cô có những dạng nào', [
      '① Câu chào / câu nói trong lớp theo tình huống · ② trợ từ は・の・と・も và **X (không cần trợ từ)** · ③ đọc chữ Hán · ④ chọn mặt chữ (bẫy 学/字, 本/木, 日/目, 才/オ) · ⑤ đọc số tới hàng trăm nghìn · ⑥ dịch Việt → Nhật và Nhật → Việt.',
      'Câu hỏi dưới đây VIẾT MỚI theo đúng các dạng đó — không phải câu của đề.',
      'Làm hết một lượt rồi mới bấm kiểm tra; câu sai → mở bài được gợi ý ở cuối.',
    ]),
    MC('co113-b1-gk-chao', '① Chọn câu nói đúng tình huống (12 câu)', [
      Q('7 giờ sáng gặp cô ở cổng trường. Bạn nói:', 'おはようございます。', 'こんばんは。 | おやすみなさい。 | いただきます。', 'Buổi sáng: おはようございます.'),
      Q('Bạn ra khỏi nhà đi học. Bạn nói với người nhà:', 'いってきます。', 'いってらっしゃい。 | ただいま。 | おかえりなさい。', 'Người ĐI nói いってきます; người Ở NHÀ đáp いってらっしゃい.'),
      Q('Em bạn ra khỏi nhà. Bạn (ở nhà) nói:', 'いってらっしゃい。', 'いってきます。 | ただいま。 | はじめまして。', 'Người ở nhà tiễn: いってらっしゃい.'),
      Q('Bạn đi học về tới nhà. Bạn nói:', 'ただいま。', 'おかえりなさい。 | いってきます。 | さようなら。', 'Người VỀ nói ただいま; người ở nhà đáp おかえりなさい.'),
      Q('Bố bạn đi làm về. Bạn đáp:', 'おかえりなさい。', 'ただいま。 | いってらっしゃい。 | おはようございます。', 'Đón người về: おかえりなさい.'),
      Q('8 giờ tối gặp bác hàng xóm. Bạn chào:', 'こんばんは。', 'こんにちは。 | おはようございます。 | おやすみなさい。', 'Buổi tối gặp nhau: こんばんは (おやすみなさい là chúc ngủ ngon khi chia tay buổi tối).'),
      Q('Hết giờ học, chia tay bạn, mai gặp lại. Bạn nói:', 'じゃ、また あした。', 'はじめまして。 | いただきます。 | おかえりなさい。', 'Hẹn mai gặp: じゃ、またあした (lịch sự hơn: では、また).'),
      Q('Bạn mới nói "どうぞ よろしく おねがいします", người kia đáp:', 'こちらこそ よろしく おねがいします。', 'どういたしまして。 | いってきます。 | ごちそうさまでした。', 'Đáp lại lời chào làm quen: こちらこそ (chính tôi mới phải…).'),
      Q('Cô nói nhanh quá, bạn muốn cô nói lại:', 'もう いちど いって ください。', 'しずかに して ください。 | よんで ください。 | みて ください。', 'Nhờ nói lại: もういちど いってください / もういちど おねがいします.'),
      Q('Lớp ồn, cô nhắc cả lớp:', 'しずかに して ください。', 'おおきい こえで よんで ください。 | わかりましたか。 | もう いちど いって ください。', 'しずかに してください = hãy giữ trật tự.'),
      Q('Cô muốn bạn đọc to lên:', 'おおきい こえで よんで ください。', 'しずかに して ください。 | かいて ください。 | みて ください。', 'おおきい こえで = bằng giọng to.'),
      Q('Bạn gõ cửa, bước vào phòng thi nói. Câu đầu tiên:', 'しつれいします。', 'ただいま。 | いただきます。 | ごめんなさい。', 'Vào/ra phòng người khác: しつれいします — phần PRESENTING 5 điểm.'),
    ]),
    MC('co113-b1-gk-tro-tu-chon', '② Chọn trợ từ — X nghĩa là KHÔNG cần trợ từ (12 câu)', [
      Q('わたし（　）リンです。', 'は', 'の | も | X', 'Chủ đề câu: わたしは.'),
      Q('わたしは ベトナムじんです。リンさん（　）ベトナムじんです。', 'も', 'は | と | の', 'Cũng vậy ⇒ も.'),
      Q('FPTだいがく（　）がくせいです。', 'の', 'は | と | X', 'Sinh viên CỦA trường ⇒ の.'),
      Q('しゅみは サッカー（　）テニスです。', 'と', 'も | の | X', 'Liệt kê hai danh từ ⇒ と.'),
      Q('たんじょうびは しがつ（　）ようかです。', 'X', 'の | と | は', 'Tháng + ngày viết liền: しがつようか — không có trợ từ.'),
      Q('わたしは はたち（　）です。', 'X', 'は | の | も', 'Tuổi + です, không có trợ từ.'),
      Q('こちらは やまだ（　）さんです。', 'X', 'の | は | と', 'Tên + さん viết liền.'),
      Q('アンナさん（　）たんじょうびは いつですか。', 'の', 'は | と | X', 'Sinh nhật CỦA Anna ⇒ の.'),
      Q('A：わたしは がくせいです。 B：わたし（　）がくせいです。', 'も', 'は | の | と', 'B nói "tôi CŨNG là sinh viên" ⇒ も.'),
      Q('わたしは ベトナム（　）じんです。', 'X', 'の | と | は', 'Tên nước + じん là một từ: ベトナムじん.'),
      Q('リンさんは さくらだいがく（　）にほんご（　）せんせいです。', 'の ／ の', 'は ／ の | の ／ と | X ／ の', 'Giáo viên tiếng Nhật CỦA trường Sakura: N の N の N.'),
      Q('しゅみは なん（　）ですか。', 'X', 'の | は | と', 'なんですか — không có trợ từ.'),
    ]),
    FILL('co113-b1-gk-tro-tu-go', '③ Gõ trợ từ (は・の・と・も hoặc X) — 10 câu', [
      DT('ラン（　）さんは ベトナムじんです。', 'X', 'Tên + さん.'),
      DT('ミンさん（　）しゅみは おんがくです。', 'の', 'Sở thích CỦA Minh.'),
      DT('わたしの しゅみ（　）おんがくです。', 'は', 'Chủ đề câu.'),
      DT('ケンさんは ぎんこういんです。ナムさん（　）ぎんこういんです。', 'も', 'Cũng.'),
      DT('しゅみは テニス（　）すいえいです。', 'と', 'Liệt kê.'),
      DT('わたしは じゅうきゅう（　）さいです。', 'X', 'Số + さい viết liền.'),
      DT('たんじょうびは じゅうにがつ（　）はつかです。', 'X', 'Tháng + ngày.'),
      DT('マリアさんは ABC（　）しゃいんです。', 'の', 'Nhân viên CỦA công ty ABC — N の N.'),
      DT('わたし（　）かいしゃいんじゃありません。', 'は', 'Chủ đề câu.'),
      DT('はじめまして。わたしは ホア（　）です。', 'X', 'Tên + です.'),
    ], 'は = chủ đề · の = của / thuộc · と = và (liệt kê) · も = cũng · X = không có trợ từ'),
    MC('co113-b1-gk-nghe-nghiep', '③b Nghề nghiệp trong slide Slot 11 của cô (5 câu)', [
      Q('"Bác sĩ" tiếng Nhật là:', 'いしゃ', 'きょうし | ぎんこういん | かいしゃいん', 'いしゃ = bác sĩ.'),
      Q('"Nhân viên ngân hàng" tiếng Nhật là:', 'ぎんこういん', 'ぎんこう | かいしゃいん | いしゃ', 'ぎんこう (ngân hàng) + いん (nhân viên).'),
      Q('Tự nói nghề của mình là giáo viên:', 'わたしは きょうしです。', 'わたしは せんせいです。 | わたしは いしゃです。 | わたしは がくせいです。', 'Nói nghề của MÌNH dùng きょうし; せんせい là từ gọi/kính trọng người khác.'),
      Q('Câu nào tự nhiên nhất?', 'わたしは ABCの しゃいんです。', 'わたしは ABCの かいしゃいんです。 | わたしは ABCは しゃいんです。 | わたしは ABCと しゃいんです。', 'Có tên công ty ⇒ 〜の しゃいん; không có tên công ty ⇒ かいしゃいん.'),
      Q('**いしゃ** nghĩa là:', 'Bác sĩ', 'Giáo viên | Nhân viên ngân hàng | Kỹ sư', 'いしゃ = bác sĩ.'),
    ]),
    MC('co113-b1-gk-doc-han', '④ Chữ Hán gạch chân đọc là gì (8 câu)', [
      Q('わたしは **日本人** じゃありません。', 'にほんじん', 'にほんにん | にほんご | にっぽんひと', '日本人 = にほんじん.'),
      Q('リンさんは **二十才** です。', 'はたち', 'はつか | にじゅうにち | ふたさい', '二十才 = はたち.'),
      Q('ここは **学校** です。', 'がっこう', 'がくこう | がこう | がっこ', '学校 = がっこう.'),
      Q('**私** の しゅみは りょうりです。', 'わたし', 'あなた | わだし | わたしい', '私 = わたし.'),
      Q('ナムさんは **日本語学校** の がくせいです。', 'にほんごがっこう', 'にほんじんがっこう | にほんごがくこう | にほんごがこう', '日本語学校 = にほんごがっこう.'),
      Q('マイさんは **十才** です。', 'じゅっさい', 'じゅうさい | とおさい | じゅうにち', '十才 = じゅっさい (hoặc じっさい).'),
      Q('アンさんは **学生** ですか。', 'がくせい', 'がっせい | せんせい | がくしょう', '学生 = がくせい.'),
      Q('おとうとは **八才** です。', 'はっさい', 'やっさい | ようさい | はつさい', '八才 = はっさい.'),
    ]),
    MC('co113-b1-gk-mat-chu', '⑤ Chọn chữ Hán đúng cho từ gạch chân (6 câu)', [
      Q('わたしは にほんごがっこうの **がくせい** です。', '学生', '字生 | 学王 | 学先', '学生: 学 (học) + 生.'),
      Q('**わたし** は ミンです。', '私', '払 | 和 | 秋', '私 = わたし.'),
      Q('**にほん** の とけいです。', '日本', '目本 | 日木 | 白本', '日 hai ô + 本 có gạch chân.'),
      Q('アンナさんは **なんさい** ですか。', '何才', '何オ | 何寸 | 伺才', '何 + 才 (không phải katakana オ).'),
      Q('ここは **がっこう** です。', '学校', '字校 | 学交 | 学枚', '学校 — 校 có bộ 木 + 交.'),
      Q('ケンさんは **にほんじん** です。', '日本人', '日本入 | 日木人 | 目本人', '人 (người) ≠ 入 (vào).'),
    ]),
    MC('co113-b1-gk-so', '⑥ Đọc số (8 câu)', [
      Q('**4.600** đọc là:', 'よんせんろっぴゃく', 'よんせんろくひゃく | しせんろっぴゃく | よんひゃくろくじゅう', '4.000 よんせん + 600 ろっぴゃく.'),
      Q('**93.000** đọc là:', 'きゅうまんさんぜん', 'きゅうまんさんせん | くまんさんぜん | きゅうせんさんびゃく', '9 vạn = きゅうまん + 3.000 さんぜん.'),
      Q('**280.000** đọc là:', 'にじゅうはちまん', 'にひゃくはちじゅうまん | にじゅうはっせん | にまんはっせん', '28 vạn = にじゅうはちまん (tiếng Nhật đếm theo VẠN = 4 chữ số).'),
      Q('**367** đọc là:', 'さんびゃくろくじゅうなな', 'さんひゃくろくじゅうなな | さんびゃくろっじゅうなな | みひゃくろくじゅうなな', '300 さんびゃく.'),
      Q('**1.850** đọc là:', 'せんはっぴゃくごじゅう', 'いちせんはっぴゃくごじゅう | せんはちひゃくごじゅう | せんはっぴゃくご', '1.000 = せん (không いちせん) · 800 = はっぴゃく.'),
      Q('**18.000** đọc là:', 'いちまんはっせん', 'じゅうはっせん | いちまんはちせん | まんはっせん', '1 vạn = いちまん (phải có いち) + 8.000 はっせん.'),
      Q('**はっせんさんびゃく** là số:', '8.300', '3.800 | 8.030 | 800.300', 'はっせん 8.000 + さんびゃく 300.'),
      Q('**ろくまんよんせん** là số:', '64.000', '6.400 | 46.000 | 640.000', 'ろくまん 60.000 + よんせん 4.000.'),
    ]),
    TRANS('co113-b1-gk-dich-viet-nhat', '⑦ Dịch Việt → Nhật (gõ hiragana; chữ Hán cũng được) — 5 câu', [
      DICH('Tôi không phải người Nhật.', ['(わたしは/私は/)(にほんじん/日本人)(じゃ/では)ありません'], 'N じゃありません.'),
      DICH('Sở thích của tôi là bóng đá và âm nhạc.', ['(わたしの/私の/)しゅみはサッカーと(おんがく/音楽)です'], 'N と N.'),
      DICH('Anh Ken cũng là nhân viên ngân hàng.', ['ケンさんも(ぎんこういん/銀行員)です'], 'も = cũng.'),
      DICH('Sinh nhật của bạn là khi nào?', ['(あなたの/)(たんじょうび/誕生日)はいつですか'], 'いつ = khi nào.'),
      DICH('Tôi là sinh viên trường Đại học FPT. Tôi 20 tuổi.', ['(わたしは/私は/)(FPT/ＦＰＴ)(だいがく/大学)の(がくせい/学生)です(はたち/にじゅっさい/二十才/20才/二十歳/20歳)です'], 'Hai câu viết liền; 20 tuổi = はたち.'),
    ]),
    { t: 'build', id: 'co113-b1-gk-sap-cau', title: '⑧ Sắp xếp thành câu đúng (5 câu)', items: [
      { vi: 'Tôi là học sinh trường tiếng Nhật Sakura.', chips: ['がくせいです。', 'にほんごがっこうの', 'わたしは', 'さくら'], answer: ['わたしは', 'さくら', 'にほんごがっこうの', 'がくせいです。'], ro: 'Watashi wa Sakura nihongo gakkou no gakusei desu.' },
      { vi: 'Sở thích của chị Lan cũng là du lịch.', chips: ['りょこうです。', 'しゅみも', 'ランさんの'], answer: ['ランさんの', 'しゅみも', 'りょこうです。'], ro: 'Ran-san no shumi mo ryokou desu.' },
      { vi: 'Anh Park không phải giáo viên.', chips: ['じゃありません。', 'きょうし', 'パクさんは'], answer: ['パクさんは', 'きょうし', 'じゃありません。'], ro: 'Paku-san wa kyoushi ja arimasen.' },
      { vi: 'Sinh nhật của tôi là ngày 4 tháng 4.', chips: ['よっかです。', 'たんじょうびは', 'しがつ', 'わたしの'], answer: ['わたしの', 'たんじょうびは', 'しがつ', 'よっかです。'], ro: 'Watashi no tanjoubi wa shigatsu yokka desu.' },
      { vi: 'Đây là anh Tanaka, nhân viên công ty ABC.', chips: ['たなかさんです。', 'ABCの', 'こちらは', 'しゃいんの'], answer: ['こちらは', 'ABCの', 'しゃいんの', 'たなかさんです。'], ro: 'Kochira wa ABC no shain no Tanaka-san desu.' },
    ] },
    MC('co113-b1-gk-dich-nhat-viet', '⑨ Dịch Nhật → Việt — chọn câu đúng nghĩa (4 câu)', [
      Q('リンさんは にほんごがっこうの がくせいじゃありません。', 'Linh không phải học sinh trường tiếng Nhật.', 'Linh là học sinh trường tiếng Nhật. | Linh cũng là học sinh trường tiếng Nhật. | Linh là giáo viên trường tiếng Nhật.', 'じゃありません = không phải.'),
      Q('わたしの しゅみも りょうりです。', 'Sở thích của tôi cũng là nấu ăn.', 'Tôi không thích nấu ăn. | Sở thích của tôi là nấu ăn và du lịch. | Món ăn của tôi cũng ngon.', 'も = cũng.'),
      Q('こちらは やまださんです。', 'Đây là anh/chị Yamada.', 'Tôi là Yamada. | Yamada ở đằng kia. | Anh Yamada ở đâu?', 'こちらは… = (giới thiệu) đây là…'),
      Q('アンナさんは はたちです。', 'Anna 20 tuổi.', 'Sinh nhật Anna là ngày 20. | Anna sinh tháng 2. | Anna 2 tuổi.', 'はたち = 20 tuổi; はつか = ngày 20.'),
    ]),
    MO('Câu nào sai thì mở', [
      ['b0-chao-hoi', 'Chào hỏi & câu trong lớp', 'phần ①'],
      ['co113-b0-slot-1-8', 'Slot 1–8: câu xin lỗi, lệnh trong lớp, số', 'phần ① ⑥'],
      ['lt-b1-ngu-phap-tron', 'Ngữ pháp trộn Bài 1', 'phần ② ③'],
      ['co113-b1-han-to-co', 'Phiếu chữ Hán — phần Bài 1', 'phần ④ ⑤'],
      ['b1-luyen-cau', 'Luyện câu 2 chiều Bài 1', 'phần ⑦ ⑧ ⑨'],
    ]),
  ],
};

/* ═══════════════════════════════════════════════════════════════════
 *   ÔN CUỐI KỲ (cuối Bài 3) — đúng các dạng câu của cô + dạng đề FE theo slide Slot 30, câu VIẾT MỚI
 * ═══════════════════════════════════════════════════════════════════ */

/** Đoạn đọc hiểu có chỗ trống ①②. `text` viết {漢字|かな}. */
const DH = (ten: string, text: string, vi: string): Block[] => [H(ten), P(text), NOTE('Nghĩa (đọc sau khi làm xong)', [vi])];

const L = (who: string, voice: 'ja-nu' | 'ja-nam' | 'ja2-nu' | 'dan', text: string, ro: string, vi: string) => ({ who: who || undefined, voice, text, ro, vi });

const ON_CUOI_KY: Lesson = {
  id: 'co113-b3-on-cuoi-ky',
  kind: 'review',
  title: '📝 Ôn cuối kỳ JPD113 đúng dạng đề của cô — trợ từ có X · từ để hỏi · đọc hiểu ①② · dịch · số tới 一億 · từ khác loại · sắp câu · nghe kiểu FE',
  goal: 'Làm được mọi dạng câu trong bài ôn cuối kỳ Bài 1–3 và dạng đề FE theo slide Slot 30 (nghe 10–15 câu + trắc nghiệm có đọc hiểu) bằng câu hỏi mới.',
  minutes: 60,
  blocks: [
    RECAP('Đề cuối kỳ theo slide Slot 30 của cô', [
      '**Nghe** 10–15 phút, 10–15 câu, mỗi câu nghe **2 lần**: hỏi tuổi · nghề · quốc tịch · ngày sinh · **số điện thoại** · thứ · giờ phút; nghe số rồi chọn số đúng; nghe câu rồi chọn bản dịch đúng. Một nửa lấy trong sách Dekiru, một nửa bài ngoài.',
      '**Trắc nghiệm 50 phút**: từ vựng · ngữ pháp · chữ Hán 40–45 câu (1 điểm/câu) + **đọc hiểu 3–5 câu (3 điểm/câu)**.',
      'Qua môn: điểm cuối kỳ **≥ 4** và tổng môn **≥ 5**. Câu dưới đây viết mới theo đúng các dạng đó.',
    ]),
    TABLE(['Nghe trong phòng thi', 'Nghĩa'], [
      ['もんだい 1 (MONDAI 1) · もんだい 2', 'Phần 1 · Phần 2'],
      ['いちばん · にばん · さんばん · よんばん · ごばん · ろくばん', 'Câu 1 · câu 2 · câu 3 · câu 4 · câu 5 · câu 6'],
      ['ななばん · はちばん · きゅうばん · じゅうばん', 'Câu 7 · câu 8 · câu 9 · câu 10'],
    ], 'Trước khi nhập mã đề nghe: kiểm tra loa/tai nghe. Có thời gian đọc trước câu hỏi và phương án — tranh thủ gạch chân từ để hỏi (なんさい, なんじ, なんようび…).'),
    MC('co113-b3-ck-tro-tu-cap', '① Chọn cặp trợ từ — X = không có trợ từ (12 câu)', [
      Q('まいあさ（　）しちじ（　）おきます。', 'X ／ に', 'に ／ に | X ／ で | に ／ X', 'まいあさ không có に; giờ cụ thể + に.'),
      Q('あした（　）としょかん（　）べんきょうします。', 'X ／ で', 'に ／ で | X ／ へ | X ／ を', 'あした không có に; nơi diễn ra hành động + で.'),
      Q('ごご さんじ（　）ともだち（　）テニスを します。', 'に ／ と', 'X ／ と | に ／ を | で ／ と', 'Giờ cụ thể + に; cùng ai + と.'),
      Q('まいばん（　）テレビ（　）みます。', 'X ／ を', 'に ／ を | X ／ で | X ／ が', 'まいばん không có に; tân ngữ + を.'),
      Q('ぎんこうは くじ（　）さんじ（　）です。', 'から ／ まで', 'まで ／ から | に ／ まで | から ／ に', 'Từ … đến …: から … まで.'),
      Q('パン（　）たまご（　）を たべます。', 'や ／ など', 'と ／ など | や ／ も | を ／ など', 'Liệt kê ví dụ: N や N など.'),
      Q('きょうは なに（　）たべません。', 'も', 'を | が | X', 'Không … gì cả: なにも + Vません.'),
      Q('にちようびは どこ（　）（　）いきません。', 'へ ／ も', 'を ／ も | も ／ へ | X ／ も', 'Không đi đâu cả: どこへも いきません.'),
      Q('コンビニ（　）ジュース（　）かいます。', 'で ／ を', 'に ／ を | へ ／ を | で ／ X', 'Mua ở đâu + で; mua cái gì + を.'),
      Q('まいにち（　）にほんご（　）べんきょうします。', 'X ／ を', 'に ／ を | X ／ で | に ／ で', 'まいにち không có に.'),
      Q('わたしは じゅうじ（　）うち（　）かえります。', 'に ／ へ', 'X ／ へ | に ／ を | で ／ へ', 'Giờ + に; về đâu + へ.'),
      Q('どようび（　）なにを しますか。', 'X', 'を | で | へ', 'Câu này dùng X; thứ trong tuần thêm に cũng không sai (どようびに), nhưng KHÔNG dùng を/で/へ.'),
    ]),
    FILL('co113-b3-ck-tro-tu-go', '② Gõ trợ từ (gõ X nếu không cần) — 8 câu', [
      DT('まいあさ（　）コーヒーを のみます。', 'X', 'まいあさ'),
      DT('じゅういちじ（　）ねます。', 'に', 'Giờ cụ thể'),
      DT('がっこう（　）いきます。', 'へ', 'Đi đâu'),
      DT('こうえん（　）サッカーを します。', 'で', 'Làm ở đâu'),
      DT('しんぶん（　）よみます。', 'を', 'Đọc cái gì'),
      DT('ゆうびんきょくは くじ（　）ごじまでです。', 'から', 'Từ …'),
      DT('ラーメン（　）すし などを たべます。', 'や', 'Liệt kê ví dụ'),
      DT('いま（　）なんじですか。', 'X', 'いま'),
    ], 'に = mốc giờ · で = nơi làm · へ = hướng đi · を = tân ngữ · から〜まで = từ…đến · や〜など = …v.v. · X = không có'),
    MC('co113-b3-ck-tu-hoi', '③ Chọn từ để hỏi (12 câu)', [
      Q('A：（　）を かいますか。 B：パンを かいます。', 'なに', 'なん | どこ | だれ', 'Trước を ⇒ なに.'),
      Q('A：これは（　）ですか。 B：とけいです。', 'なん', 'なに | どれ | だれ', 'Trước です ⇒ なん.'),
      Q('A：（　）へ いきますか。 B：ぎんこうへ いきます。', 'どこ', 'なに | だれ | いつ', 'Hỏi nơi chốn ⇒ どこ.'),
      Q('A：テストは（　）ですか。 B：あしたです。', 'いつ', 'なんじ | どこ | なん', 'Trả lời あした ⇒ いつ.'),
      Q('A：（　）に ねますか。 B：じゅうにじに ねます。', 'なんじ', 'いつ | なんようび | なんがつ', 'Trả lời giờ ⇒ なんじ (いつ không đi với に).'),
      Q('A：これは（　）の かさですか。 B：リンさんのです。', 'だれ', 'どこ | なん | どれ', 'Của ai ⇒ だれの.'),
      Q('A：この ほんは（　）ですか。 B：せんえんです。', 'いくら', 'なん | いくつ | どれ', 'Hỏi giá ⇒ いくら.'),
      Q('A：おくには（　）ですか。 B：タイです。', 'どちら', 'だれ | なん | いくら', 'Lịch sự hỏi nước ⇒ どちら.'),
      Q('A：トイレは（　）ですか。 B：にかいです。', 'なんがい', 'なんじ | いくら | なんにち', 'Trả lời tầng ⇒ なんがい.'),
      Q('A：それは（　）の カメラですか。 B：ドイツの カメラです。', 'どこ', 'だれ | なん | どちら', 'Nước sản xuất ⇒ どこの.'),
      Q('A：それは（　）の ほんですか。 B：にほんごの ほんです。', 'なん', 'どこ | だれ | いつ', 'Sách VỀ gì ⇒ なんの.'),
      Q('A：やすみは（　）ですか。 B：すいようびです。', 'なんようび', 'なんじ | なんがつ | なに', 'Trả lời thứ ⇒ なんようび.'),
    ]),
    H('④ Đọc hiểu — mỗi đoạn có chỗ trống ①② và một câu chọn ý đúng (đề thật: 3 điểm/câu)'),
    ...DH('Đoạn A — Một ngày của Nguyên',
      '{私|わたし}は グエンです。まいにち {六時|ろくじ}に おきます。あさ、パンを たべます。{七時|しちじ}に {学校|がっこう}へ いきます。じゅぎょうは {八時|はちじ}（ ① ）{十二時|じゅうにじ}までです。ごご、としょかんで べんきょうします。{土曜日|どようび}は コンビニで アルバイトを します。{日曜日|にちようび}は どこ（ ② ）いきません。うちで やすみます。',
      'Tôi là Nguyên. Hằng ngày tôi dậy lúc 6 giờ. Buổi sáng ăn bánh mì. 7 giờ tôi đi học. Giờ học từ 8 giờ đến 12 giờ. Buổi chiều tôi học ở thư viện. Thứ Bảy tôi làm thêm ở cửa hàng tiện lợi. Chủ nhật tôi không đi đâu cả, nghỉ ở nhà.'),
    MC('co113-b3-ck-doc-a', 'Đoạn A — câu hỏi', [
      Q('（ ① ）điền:', 'から', 'まで | に | で', 'Từ 8 giờ ĐẾN 12 giờ: 八時から十二時まで.'),
      Q('（ ② ）điền:', 'へも', 'へは | をも | でも', 'どこへも いきません.'),
      Q('Câu nào ĐÚNG với đoạn A?', 'グエンさんは どようびに アルバイトを します。', 'グエンさんは まいにち アルバイトを します。 | グエンさんは にちようび としょかんへ いきます。 | グエンさんは しちじに おきます。', 'Đoạn ghi: 土曜日は コンビニで アルバイトを します.'),
    ]),
    ...DH('Đoạn B — Thông báo của thư viện Sakura',
      'さくらとしょかんは ごぜん {九時|くじ}から ごご {七時|しちじ}までです。（ ① ）は {月曜日|げつようび}です。{土曜日|どようび}と {日曜日|にちようび}は ごご {五時|ごじ}までです。としょかんで ほん（ ② ）しんぶんなどを よみます。カフェは いっかいです。コーヒーは {二百円|にひゃくえん}です。',
      'Thư viện Sakura mở từ 9 giờ sáng đến 7 giờ tối. Ngày nghỉ là thứ Hai. Thứ Bảy và Chủ nhật mở đến 5 giờ chiều. Ở thư viện có thể đọc sách, báo… Quán cà phê ở tầng 1. Cà phê giá 200 yên.'),
    MC('co113-b3-ck-doc-b', 'Đoạn B — câu hỏi', [
      Q('（ ① ）điền:', 'やすみ', 'じかん | なまえ | でんわ', 'Thứ Hai là ngày NGHỈ.'),
      Q('（ ② ）điền:', 'や', 'を | で | へ', 'Liệt kê ví dụ: ほんや しんぶんなど.'),
      Q('Câu nào ĐÚNG với đoạn B?', 'どようびは ごご ごじまでです。', 'げつようびは くじからです。 | カフェは にかいです。 | コーヒーは さんびゃくえんです。', 'Đoạn ghi: 土曜日と日曜日は 午後五時までです. Thứ Hai nghỉ, cà phê tầng 1, 200 yên.'),
    ]),
    ...DH('Đoạn C — Cuối tuần của Ken',
      'ケンさんは {金曜日|きんようび}の よる、ともだちと レストランへ いきます。レストランで ラーメン（ ① ）ぎょうざなどを たべます。{土曜日|どようび}は ごご、デパートで くつを かいます。{日曜日|にちようび}の あさは（ ② ）も たべません。コーヒーを のみます。それから、{日本語|にほんご}を べんきょうします。',
      'Tối thứ Sáu Ken đi nhà hàng với bạn. Ở nhà hàng ăn mì ramen, sủi cảo… Chiều thứ Bảy mua giày ở bách hoá. Sáng Chủ nhật không ăn gì, uống cà phê. Sau đó học tiếng Nhật.'),
    MC('co113-b3-ck-doc-c', 'Đoạn C — câu hỏi', [
      Q('（ ① ）điền:', 'や', 'も | を | に', 'ラーメンや ぎょうざなど.'),
      Q('（ ② ）điền:', 'なに', 'なん | どこ | だれ', 'なにも たべません = không ăn gì.'),
      Q('Câu nào ĐÚNG với đoạn C?', 'ケンさんは どようび デパートへ いきます。', 'ケンさんは きんようび ひとりで レストランへ いきます。 | ケンさんは にちようびの あさ パンを たべます。 | ケンさんは にちようびに くつを かいます。', 'Thứ Bảy mua giày ở bách hoá ⇒ thứ Bảy đi bách hoá.'),
    ]),
    TRANS('co113-b3-ck-dich-viet-nhat', '⑤ Dịch Việt → Nhật (gõ hiragana; chữ Hán/số cũng được) — 6 câu', [
      DICH('Sáng nào tôi cũng dậy lúc 6 giờ.', ['(わたしは/私は/)(まいあさ/毎朝)(ろくじ/六時/6時)におきます'], 'まいあさ không có に; giờ + に.'),
      DICH('Tôi học tiếng Nhật ở thư viện.', ['(わたしは/私は/)(としょかん/図書館)で(にほんご/日本語)を(べんきょう/勉強)します', '(わたしは/私は/)(にほんご/日本語)を(としょかん/図書館)で(べんきょう/勉強)します'], 'Nơi + で; tân ngữ + を.'),
      DICH('Chủ nhật tôi không đi đâu cả.', ['(わたしは/私は/)(にちようび/日曜日)(は/に/)どこ(へ/に)も(いきません/行きません)'], 'どこへも + Vません.'),
      DICH('Ngân hàng mở từ 9 giờ đến 3 giờ.', ['(ぎんこう/銀行)は(くじ/九時/9時)から(さんじ/三時/3時)までです'], 'から … まで.'),
      DICH('Tôi ngủ lúc 11 giờ.', ['(わたしは/私は/)(じゅういちじ/十一時/11時)に(ねます/寝ます)'], 'Giờ + に.'),
      DICH('Tôi mua bánh mì, trứng… ở siêu thị.', ['(わたしは/私は/)スーパーでパンやたまごなどを(かいます/買います)', '(わたしは/私は/)スーパーでパンや(たまご/卵)などを(かいます/買います)'], 'Nơi + で; や … など を.'),
    ]),
    MC('co113-b3-ck-dich-nhat-viet', '⑥ Dịch Nhật → Việt — chọn câu đúng nghĩa (5 câu)', [
      Q('まいばん なにも たべません。', 'Tối nào tôi cũng không ăn gì.', 'Tối nào tôi cũng ăn rất nhiều. | Tối nay tôi ăn gì cũng được. | Tôi không ăn tối với ai.', 'なにも + Vません = không … gì cả.'),
      Q('デパートは じゅうじから はちじまでです。', 'Bách hoá mở từ 10 giờ đến 8 giờ.', 'Bách hoá mở từ 8 giờ đến 10 giờ. | Bách hoá mở cửa lúc 10 giờ 8 phút. | Bách hoá nghỉ từ 10 giờ.', 'から = từ, まで = đến.'),
      Q('ともだちと こうえんで テニスを します。', 'Tôi chơi quần vợt với bạn ở công viên.', 'Tôi đi công viên chơi quần vợt một mình. | Bạn tôi chơi quần vợt ở trường. | Tôi xem bạn chơi quần vợt.', 'と = cùng với; で = ở (nơi làm).'),
      Q('あしたは どこへも いきません。', 'Ngày mai tôi không đi đâu cả.', 'Ngày mai tôi đi khắp nơi. | Hôm qua tôi không đi đâu. | Ngày mai bạn đi đâu?', 'どこへも + Vません.'),
      Q('しちじはんに がっこうへ いきます。', 'Tôi đi học lúc 7 giờ rưỡi.', 'Tôi đi học lúc 7 giờ kém. | Tôi đi học lúc 8 giờ rưỡi. | Tôi học 7 tiếng rưỡi ở trường.', 'しちじはん = 7 giờ rưỡi (はん = rưỡi).'),
    ]),
    TABLE(['Số', 'Đọc', 'Mẹo'], [
      ['10.000', 'いちまん', 'Tiếng Nhật chia theo **vạn** (4 chữ số), không theo nghìn như tiếng Việt.'],
      ['100.000', 'じゅうまん', '10 vạn'],
      ['1.000.000', 'ひゃくまん', '100 vạn'],
      ['10.000.000', 'せんまん (いっせんまん)', '1.000 vạn'],
      ['15.000.000', 'せんごひゃくまん', 'Tách: 1500 | 0000 ⇒ せんごひゃく + まん'],
      ['100.000.000', 'いちおく', '1 ức (vạn vạn)'],
    ], 'Cách đọc số lớn: viết số ra, đếm 4 chữ số từ phải sang — phần bên trái là "bao nhiêu まん".'),
    MC('co113-b3-ck-so-lon', '⑦ Đọc số lớn tới 一億 (8 câu)', [
      Q('**15.000.000** đọc là:', 'せんごひゃくまん', 'ひゃくごじゅうまん | じゅうごまん | せんごひゃく', '1500 vạn.'),
      Q('**36.800.000** đọc là:', 'さんぜんろっぴゃくはちじゅうまん', 'さんびゃくろくじゅうはちまん | さんせんろっぴゃくはちじゅうまん | さんぜんろくひゃくはちじゅうまん', '3680 vạn; 3000 = さんぜん, 600 = ろっぴゃく.'),
      Q('**7.200.000** đọc là:', 'ななひゃくにじゅうまん', 'ななじゅうにまん | ななせんにひゃくまん | しちひゃくにじゅう', '720 vạn.'),
      Q('**40.000.000** đọc là:', 'よんせんまん', 'よんひゃくまん | しせんまん | よんおく', '4000 vạn.'),
      Q('**100.000.000** đọc là:', 'いちおく', 'ひゃくまん | せんまん | じゅうおく', '1 ức.'),
      Q('**980.000** đọc là:', 'きゅうじゅうはちまん', 'きゅうひゃくはちじゅうまん | きゅうまんはっせん | くじゅうはちまん', '98 vạn.'),
      Q('**12.340.000** đọc là:', 'せんにひゃくさんじゅうよんまん', 'ひゃくにじゅうさんまんよんせん | いちまんにせんさんびゃくよんじゅう | せんにひゃくさんじゅうよん', '1234 vạn.'),
      Q('**ろっぴゃくはちまん** là số:', '6.080.000', '6.800.000 | 680.000 | 60.080.000', '608 vạn = 6.080.000.'),
    ]),
    FILL('co113-b3-ck-so-go', '⑧ Gõ cách đọc số (hiragana hoặc romaji) — 4 câu', [
      { q: 'Gõ cách đọc **3.000.000**:', answers: ['さんびゃくまん', 'sanbyakuman'], hint: '300 vạn.' },
      { q: 'Gõ cách đọc **26.000.000**:', answers: ['にせんろっぴゃくまん', 'nisenroppyakuman'], hint: '2600 vạn.' },
      { q: 'Gõ cách đọc **8.500** (yên):', answers: ['はっせんごひゃく', 'hassengohyaku', 'はっせんごひゃくえん', 'hassengohyakuen'], hint: '8.000 + 500.' },
      { q: 'Gõ cách đọc **300.000.000**:', answers: ['さんおく', 'san\'oku', 'sanoku'], hint: '3 ức.' },
    ]),
    MC('co113-b3-ck-slide-co', '⑧b Chỗ có trong slide của cô mà dễ quên: 〜分まえ · ドル／ドン · カード · スマホ · ちがいます (8 câu)', [
      Q('**8:50** nói kiểu "kém" là:', 'くじ じゅっぷん まえ', 'はちじ ごじゅっぷん まえ | くじ ごじゅっぷん | はちじ じゅっぷん まえ', '9 giờ kém 10 = くじ じゅっぷん まえ (cũng nói được はちじ ごじゅっぷん).'),
      Q('**しちじ ごふん まえ** là mấy giờ?', '6:55', '7:05 | 7:55 | 6:05', '7 giờ kém 5 = 6:55.'),
      Q('**じゅうにじ じゅうごふん まえ** là mấy giờ?', '11:45', '12:15 | 11:15 | 12:45', '12 giờ kém 15 = 11:45.'),
      Q('"Đô la (USD)" tiếng Nhật là:', 'ドル', 'ドン | えん | ユーロ', 'ドル = đô la; ドン = đồng Việt Nam; えん = yên.'),
      Q('"Đồng (tiền Việt Nam)" tiếng Nhật là:', 'ドン', 'ドル | えん | ドア', 'ドン = đồng.'),
      Q('A：これは だれの カードですか。 B：（　）', 'わたしのです。', 'わたしです。 | だれのです。 | カードのです。', 'Của tôi = わたしの(です) — có の.'),
      Q('**スマホ** là:', 'điện thoại thông minh', 'máy ảnh | cái ví | thẻ ngân hàng', 'スマホ = スマートフォン (smartphone).'),
      Q('A：これは リンさんの スマホですか。 B：いいえ、（　）。', 'ちがいます', 'そうです | ありません | いいえです', 'Phủ nhận: いいえ、ちがいます (không phải).'),
    ]),
    MC('co113-b3-ck-khac-loai', '⑨ Chọn từ KHÁC LOẠI (8 câu)', [
      Q('Từ khác loại:', 'ゆうがた', 'げつようび | かようび | すいようび', 'Ba từ kia là thứ trong tuần; ゆうがた là buổi chiều tối.'),
      Q('Từ khác loại:', 'テレビ', 'パン | たまご | ごはん', 'Ba từ kia là đồ ăn.'),
      Q('Từ khác loại:', 'ほん', 'たべます | のみます | ききます', 'Ba từ kia là động từ.'),
      Q('Từ khác loại:', 'ともだち', 'ぎんこう | ゆうびんきょく | としょかん', 'Ba từ kia là nơi chốn.'),
      Q('Từ khác loại:', 'コーヒー', 'あさ | ひる | よる', 'Ba từ kia là buổi trong ngày.'),
      Q('Từ khác loại:', 'ようか', 'いちがつ | しがつ | くがつ', 'Ba từ kia là tháng; ようか là ngày 8.'),
      Q('Từ khác loại:', 'これ', 'ここ | そこ | あそこ', 'Ba từ kia chỉ nơi chốn; これ chỉ đồ vật.'),
      Q('Từ khác loại:', 'かいしゃいん', 'にほんじん | ベトナムじん | アメリカじん', 'Ba từ kia là quốc tịch; かいしゃいん là nghề.'),
    ]),
    { t: 'build', id: 'co113-b3-ck-sap-cau', title: '⑩ Sắp xếp thành câu đúng (7 câu)', items: [
      { vi: 'Tôi chơi quần vợt ở trường.', chips: ['テニスを', 'します。', 'がっこうで', 'わたしは'], answer: ['わたしは', 'がっこうで', 'テニスを', 'します。'], alt: [['がっこうで', 'わたしは', 'テニスを', 'します。']], ro: 'Watashi wa gakkou de tenisu o shimasu.' },
      { vi: 'Sáng nào tôi cũng uống cà phê.', chips: ['のみます。', 'まいあさ', 'コーヒーを'], answer: ['まいあさ', 'コーヒーを', 'のみます。'], ro: 'Maiasa koohii o nomimasu.' },
      { vi: 'Chủ nhật tôi không đi đâu cả.', chips: ['いきません。', 'にちようびは', 'どこへも'], answer: ['にちようびは', 'どこへも', 'いきません。'], ro: 'Nichiyoubi wa doko e mo ikimasen.' },
      { vi: 'Ngân hàng mở từ 9 giờ đến 3 giờ.', chips: ['さんじまで', 'です。', 'ぎんこうは', 'くじから'], answer: ['ぎんこうは', 'くじから', 'さんじまで', 'です。'], ro: 'Ginkou wa kuji kara sanji made desu.' },
      { vi: 'Tôi đi ngủ lúc 11 giờ.', chips: ['ねます。', 'じゅういちじに', 'わたしは'], answer: ['わたしは', 'じゅういちじに', 'ねます。'], ro: 'Watashi wa juuichiji ni nemasu.' },
      { vi: 'Tôi mua bánh mì, trứng… ở siêu thị.', chips: ['たまごなどを', 'かいます。', 'スーパーで', 'パンや'], answer: ['スーパーで', 'パンや', 'たまごなどを', 'かいます。'], ro: 'Suupaa de pan ya tamago nado o kaimasu.' },
      { vi: 'Buổi tối tôi không ăn gì cả.', chips: ['たべません。', 'なにも', 'よるは'], answer: ['よるは', 'なにも', 'たべません。'], ro: 'Yoru wa nani mo tabemasen.' },
    ] },
    H('⑪ Nghe kiểu đề FE — mỗi đoạn nghe 2 lần rồi trả lời'),
    { t: 'listen', id: 'co113-b3-ck-nghe-1', title: 'もんだい 1 — số, giá tiền, số điện thoại, tầng', lines: [
      L('', 'dan', 'もんだい いち。いちばん。', 'Mondai ichi. Ichiban.', 'Phần 1. Câu 1.'),
      L('てんいん', 'ja-nu', 'この とけいは よんせんろっぴゃくごじゅうえんです。', 'Kono tokei wa yonsen roppyaku gojuu en desu.', 'Cái đồng hồ này 4.650 yên.'),
      L('', 'dan', 'にばん。', 'Niban.', 'Câu 2.'),
      L('ケン', 'ja-nam', 'わたしの でんわばんごうは ゼロきゅうゼロの さんよんごろくの ななはちきゅうゼロです。', 'Watashi no denwa bangou wa zero kyuu zero no san yon go roku no nana hachi kyuu zero desu.', 'Số điện thoại của tôi là 090-3456-7890.'),
      L('', 'dan', 'さんばん。', 'Sanban.', 'Câu 3.'),
      L('てんいん', 'ja-nu', 'カメラは さんがいです。レストランは ろっかいです。', 'Kamera wa sangai desu. Resutoran wa rokkai desu.', 'Máy ảnh ở tầng 3. Nhà hàng ở tầng 6.'),
      L('', 'dan', 'よんばん。', 'Yonban.', 'Câu 4.'),
      L('てんいん', 'ja-nam', 'カレーと コーヒーですね。ぜんぶで せんはっぴゃくえんです。', 'Karee to koohii desu ne. Zenbu de sen happyaku en desu.', 'Cà ri và cà phê nhé. Tất cả 1.800 yên.'),
    ] },
    MC('co113-b3-ck-nghe-1-hoi', 'もんだい 1 — câu hỏi', [
      Q('いちばん: Đồng hồ giá bao nhiêu?', '4.650 yên', '4.560 yên | 6.450 yên | 4.615 yên', 'よんせん 4.000 + ろっぴゃく 600 + ごじゅう 50.'),
      Q('にばん: Số điện thoại của Ken?', '090-3456-7890', '090-3465-7890 | 090-3456-7980 | 080-3456-7890', 'ゼロきゅうゼロ / さんよんごろく / ななはちきゅうゼロ.'),
      Q('さんばん: Nhà hàng ở tầng mấy?', 'Tầng 6', 'Tầng 3 | Tầng 8 | Tầng 1', 'レストランは ろっかい.'),
      Q('よんばん: Tất cả bao nhiêu tiền?', '1.800 yên', '1.080 yên | 8.100 yên | 800 yên', 'せんはっぴゃく = 1.800.'),
    ]),
    { t: 'listen', id: 'co113-b3-ck-nghe-2', title: 'もんだい 2 — tuổi, nghề, ngày sinh, giờ, thứ', lines: [
      L('', 'dan', 'もんだい に。ごばん。', 'Mondai ni. Goban.', 'Phần 2. Câu 5.'),
      L('おんなのひと', 'ja-nu', 'リーさんは なんさいですか。', 'Rii-san wa nansai desu ka.', 'Anh Lee bao nhiêu tuổi?'),
      L('リー', 'ja-nam', 'にじゅういっさいです。', 'Nijuuissai desu.', '21 tuổi.'),
      L('', 'dan', 'ろくばん。', 'Rokuban.', 'Câu 6.'),
      L('マリア', 'ja-nu', 'はじめまして。マリアです。ブラジルじんです。かいしゃいんです。', 'Hajimemashite. Maria desu. Burajirujin desu. Kaishain desu.', 'Rất vui được gặp. Tôi là Maria, người Brazil, nhân viên công ty.'),
      L('', 'dan', 'ななばん。', 'Nanaban.', 'Câu 7.'),
      L('おとこのひと', 'ja-nam', 'たんじょうびは いつですか。', 'Tanjoubi wa itsu desu ka.', 'Sinh nhật bạn khi nào?'),
      L('アン', 'ja-nu', 'くがつ ここのかです。', 'Kugatsu kokonoka desu.', 'Ngày 9 tháng 9.'),
      L('', 'dan', 'はちばん。', 'Hachiban.', 'Câu 8.'),
      L('おんなのひと', 'ja-nu', 'ぎんこうは なんじまでですか。', 'Ginkou wa nanji made desu ka.', 'Ngân hàng mở đến mấy giờ?'),
      L('おとこのひと', 'ja-nam', 'ごご さんじまでです。', 'Gogo sanji made desu.', 'Đến 3 giờ chiều.'),
      L('', 'dan', 'きゅうばん。', 'Kyuuban.', 'Câu 9.'),
      L('おとこのひと', 'ja-nam', 'デパートの やすみは なんようびですか。', 'Depaato no yasumi wa nan\'youbi desu ka.', 'Bách hoá nghỉ thứ mấy?'),
      L('おんなのひと', 'ja-nu', 'すいようびです。', 'Suiyoubi desu.', 'Thứ Tư.'),
      L('', 'dan', 'じゅうばん。', 'Juuban.', 'Câu 10.'),
      L('ホア', 'ja-nu', 'わたしは まいあさ しちじはんに がっこうへ いきます。', 'Watashi wa maiasa shichiji han ni gakkou e ikimasu.', 'Sáng nào tôi cũng đi học lúc 7 giờ rưỡi.'),
    ] },
    MC('co113-b3-ck-nghe-2-hoi', 'もんだい 2 — câu hỏi', [
      Q('ごばん: Anh Lee bao nhiêu tuổi?', '21 tuổi', '20 tuổi | 12 tuổi | 27 tuổi', 'にじゅういっさい = 21.'),
      Q('ろくばん: Maria làm nghề gì?', 'Nhân viên công ty', 'Sinh viên | Giáo viên | Bác sĩ', 'かいしゃいん = nhân viên công ty.'),
      Q('ななばん: Sinh nhật của An?', 'Ngày 9 tháng 9', 'Ngày 9 tháng 4 | Ngày 4 tháng 9 | Ngày 7 tháng 9', 'くがつ (tháng 9) ここのか (ngày 9).'),
      Q('はちばん: Ngân hàng mở đến mấy giờ?', '3 giờ chiều', '3 giờ sáng | 4 giờ chiều | 1 giờ chiều', 'ごご さんじ.'),
      Q('きゅうばん: Bách hoá nghỉ thứ mấy?', 'Thứ Tư', 'Thứ Hai | Thứ Năm | Chủ nhật', 'すいようび = thứ Tư.'),
      Q('じゅうばん: Hoa đi học lúc mấy giờ?', '7 giờ 30', '7 giờ | 8 giờ 30 | 4 giờ 30', 'しちじはん = 7 giờ rưỡi.'),
    ]),
    { t: 'listen', id: 'co113-b3-ck-nghe-3', title: 'もんだい 3 — nghe câu, chọn bản dịch đúng', lines: [
      L('', 'dan', 'もんだい さん。いちばん。', 'Mondai san. Ichiban.', 'Phần 3. Câu 1.'),
      L('おんなのひと', 'ja-nu', 'にちようびは どこへも いきません。', 'Nichiyoubi wa doko e mo ikimasen.', 'Chủ nhật tôi không đi đâu cả.'),
      L('', 'dan', 'にばん。', 'Niban.', 'Câu 2.'),
      L('おとこのひと', 'ja-nam', 'あの ひとは だれですか。', 'Ano hito wa dare desu ka.', 'Người kia là ai?'),
      L('', 'dan', 'さんばん。', 'Sanban.', 'Câu 3.'),
      L('おんなのひと', 'ja-nu', 'まいばん じゅうにじに ねます。', 'Maiban juuniji ni nemasu.', 'Tối nào tôi cũng ngủ lúc 12 giờ.'),
    ] },
    MC('co113-b3-ck-nghe-3-hoi', 'もんだい 3 — chọn bản dịch đúng', [
      Q('いちばん:', 'Chủ nhật tôi không đi đâu cả.', 'Chủ nhật tôi đi đâu đó. | Chủ nhật bạn đi đâu? | Chủ nhật tôi ở nhà làm bài.', 'どこへも + いきません.'),
      Q('にばん:', 'Người kia là ai?', 'Người này là ai? | Cái kia là của ai? | Người kia ở đâu?', 'あの ひと = người kia; だれ = ai.'),
      Q('さんばん:', 'Tối nào tôi cũng ngủ lúc 12 giờ.', 'Tối nay tôi ngủ lúc 2 giờ. | Tối nào tôi cũng ngủ 12 tiếng. | Trưa nào tôi cũng ngủ.', 'まいばん = mỗi tối; じゅうにじに = lúc 12 giờ.'),
    ]),
    MO('Câu nào sai thì mở', [
      ['lt-b3-ngu-phap-tron', 'Ngữ pháp trộn Bài 3', 'phần ① ② ③'],
      ['lt-b3-doc-hieu', 'Đọc hiểu Bài 3', 'phần ④'],
      ['b3-luyen-cau', 'Luyện câu 2 chiều Bài 3', 'phần ⑤ ⑥ ⑩'],
      ['co113-b0-slot-1-8', 'Số tới いちおく (Slot 4)', 'phần ⑦ ⑧'],
      ['lt-b3-nghe', 'Nghe Bài 3', 'phần ⑪'],
      ['b3-on-tong-b13', 'Ôn tổng Bài 1–3', 'trước ngày thi'],
    ]),
  ],
};

/* ═══════════════════════════════════════════════════════════════════
 *   BÀI 0 — Slot 1–8 (bảng chữ) còn thiếu + lộ trình theo Slot 1–30 thật
 * ═══════════════════════════════════════════════════════════════════ */

const SLOT_1_8: Lesson = {
  id: 'co113-b0-slot-1-8',
  kind: 'review',
  title: '🔤 Slot 1–8 của cô — phần web còn thiếu: xin lỗi/xin phép · câu lệnh trong lớp · số tới いちおく · gõ tiếng Nhật trên máy tính',
  goal: 'Dùng đúng すみません／ごめんなさい／しつれいします／しつれいですが, hiểu mọi câu lệnh cô hay nói trong lớp, đọc số tới một trăm triệu và gõ được tiếng Nhật trên máy tính không sai ん, っ, を.',
  minutes: 35,
  blocks: [
    RECAP('Slot 1–8 của cô dạy gì (bảng chữ + chào hỏi 1–4)', [
      'Slot 1: giới thiệu môn, cách tính điểm, hiragana đầu · Slot 2: hiragana tiếp, âm đục/bán đục, chào hỏi 2 · Slot 3: âm ghép, **âm mũi ん**, chào hỏi 3, câu dùng trong lớp · Slot 4: trường âm, âm ngắt, **số đếm** · Slot 5: luyện hiragana, **gõ tiếng Nhật trên máy tính** · Slot 6–8: katakana (âm đục, trường âm ー, âm ngắt ッ, âm đặc biệt).',
      'Bảng chữ, âm đục, trường âm, âm ngắt đã có đủ ở các mục Bài 0 khác (nút ở cuối). Mục này chỉ bù **những thứ còn thiếu**.',
    ]),
    TABLE(['Câu', 'Dùng khi nào', 'Ví dụ'], [
      ['すみません', 'Xin lỗi (lỗi nhỏ) · gọi người lạ · cảm ơn khi làm phiền', 'すみません、トイレは どこですか。'],
      ['ごめんなさい', 'Xin lỗi **thân mật** — với bạn bè, người nhà (không dùng với cô trong giờ học)', 'ごめんなさい、おそく なりました。'],
      ['しつれいします', 'Xin phép — **vào/ra** phòng người khác, phòng thi', 'しつれいします。（gõ cửa, bước vào）'],
      ['しつれいですが', '"Xin lỗi cho tôi hỏi" — trước câu hỏi riêng (tên, tuổi, nghề)', 'しつれいですが、おなまえは？'],
      ['いただきます ／ ごちそうさまでした', 'Trước khi ăn ／ sau khi ăn xong', ''],
      ['いってきます ／ いってらっしゃい', 'Người đi nói ／ người ở nhà tiễn', ''],
      ['ただいま ／ おかえりなさい', 'Người về nói ／ người ở nhà đón', ''],
      ['おやすみなさい', 'Chúc ngủ ngon (chia tay buổi tối)', ''],
      ['では、また ／ じゃ、また あした', 'Hẹn gặp lại ／ mai gặp (thân mật hơn さようなら)', ''],
      ['ありがとうございます ／ どういたしまして', 'Cảm ơn ／ không có gì', ''],
    ], 'ごめんなさい chỉ có trong ví dụ trên là câu mình đặt; các câu chào đều là câu cố định.'),
    TABLE(['Cô nói', 'Nghĩa', 'Bạn làm / đáp'], [
      ['みて ください', 'Hãy nhìn', 'nhìn bảng/slide'],
      ['きいて ください', 'Hãy nghe', 'nghe'],
      ['かいて ください', 'Hãy viết', 'viết vào vở'],
      ['よんで ください', 'Hãy đọc', 'đọc to'],
      ['おおきい こえで よんで ください', 'Hãy đọc to lên', 'đọc to hơn'],
      ['いって ください', 'Hãy nói', 'nói theo'],
      ['もう いちど いって ください', 'Hãy nói lại lần nữa', '(bạn cũng dùng câu này khi không nghe rõ)'],
      ['しずかに して ください', 'Hãy giữ trật tự', 'im lặng'],
      ['わかりましたか', 'Hiểu chưa?', 'はい、わかりました。／ いいえ、わかりません。'],
      ['すみません、もう いちど おねがいします', '(bạn nói) Xin lỗi, xin nhắc lại', 'được nói tối đa 2 lần trong thi nói, không bị trừ điểm'],
    ]),
    MC('co113-b0-loi-xin-loi', 'Chọn câu đúng tình huống (10 câu)', [
      Q('Bạn lỡ giẫm chân bạn thân. Bạn nói:', 'ごめんなさい。', 'しつれいします。 | いただきます。 | おかえりなさい。', 'Xin lỗi thân mật: ごめんなさい.'),
      Q('Bạn muốn hỏi tên một người lớn tuổi, mở đầu bằng:', 'しつれいですが、', 'ごめんなさい、 | いってきます、 | ただいま、', 'しつれいですが = xin lỗi cho tôi hỏi.'),
      Q('Bạn gõ cửa phòng giáo viên rồi bước vào:', 'しつれいします。', 'ごめんなさい。 | おやすみなさい。 | どういたしまして。', 'Vào phòng: しつれいします.'),
      Q('Ăn xong bữa cơm:', 'ごちそうさまでした。', 'いただきます。 | いってきます。 | はじめまして。', 'Sau khi ăn: ごちそうさまでした.'),
      Q('Trước khi ăn:', 'いただきます。', 'ごちそうさまでした。 | おかえりなさい。 | しつれいですが。', 'Trước khi ăn: いただきます.'),
      Q('Gọi nhân viên cửa hàng để hỏi:', 'すみません。', 'ごめんなさい。 | ただいま。 | おやすみなさい。', 'Gọi người lạ: すみません.'),
      Q('Cô hỏi "わかりましたか". Bạn chưa hiểu:', 'いいえ、わかりません。', 'はい、わかりました。 | どういたしまして。 | こちらこそ。', 'Chưa hiểu: いいえ、わかりません.'),
      Q('Cô bảo cả lớp nhìn lên bảng:', 'みて ください。', 'きいて ください。 | かいて ください。 | しずかに して ください。', 'みる = nhìn.'),
      Q('Cô bảo viết vào vở:', 'かいて ください。', 'よんで ください。 | いって ください。 | みて ください。', 'かく = viết.'),
      Q('Bạn nói cảm ơn, người kia đáp:', 'どういたしまして。', 'こちらこそ。 | いただきます。 | しつれいします。', 'Đáp lời cảm ơn: どういたしまして.'),
    ]),
    TABLE(['Số', 'Đọc', 'Ghi chú'], [
      ['0 · 4 · 7 · 9', 'ゼロ／れい · よん／し · なな／しち · きゅう／く', 'Số điện thoại thường đọc ゼロ, よん, なな, きゅう'],
      ['10 · 100 · 1.000', 'じゅう · ひゃく · せん', 'KHÔNG nói いちひゃく, いちせん'],
      ['300 · 600 · 800', 'さんびゃく · ろっぴゃく · はっぴゃく', 'biến âm'],
      ['3.000 · 8.000', 'さんぜん · はっせん', 'biến âm'],
      ['10.000', 'いちまん', 'PHẢI có いち'],
      ['100.000 · 1.000.000', 'じゅうまん · ひゃくまん', 'đếm theo vạn (4 chữ số)'],
      ['10.000.000', 'せんまん (いっせんまん)', ''],
      ['100.000.000', 'いちおく', ''],
    ], 'Tiếng Việt chia số 3 chữ số một (nghìn, triệu); tiếng Nhật chia 4 chữ số một (まん, おく).'),
    MC('co113-b0-so', 'Đọc số (6 câu)', [
      Q('**700** đọc là:', 'ななひゃく', 'しちびゃく | なのひゃく | ななびゃく', '700 = ななひゃく (không biến âm).'),
      Q('**3.300** đọc là:', 'さんぜんさんびゃく', 'さんせんさんひゃく | さんぜんさんひゃく | さんせんさんびゃく', 'さんぜん + さんびゃく.'),
      Q('**60.000** đọc là:', 'ろくまん', 'ろくせん | ろくじゅうせん | ろっまん', '6 vạn.'),
      Q('**500.000** đọc là:', 'ごじゅうまん', 'ごひゃくせん | ごまん | ごひゃくまん', '50 vạn.'),
      Q('**2.000.000** đọc là:', 'にひゃくまん', 'にじゅうまん | にせんまん | にまん', '200 vạn.'),
      Q('**100.000.000** đọc là:', 'いちおく', 'ひゃくまん | せんまん | いちまん', '1 ức.'),
    ]),
    TABLE(['Muốn ra', 'Gõ', 'Ghi chú'], [
      ['ん', 'nn (hoặc n\')', 'ほんや (hiệu sách) phải gõ honnya — gõ honya ra ほにゃ'],
      ['っ (âm ngắt)', 'gõ đôi phụ âm sau', 'きって = kitte · がっこう = gakkou'],
      ['を', 'wo', 'o ra お'],
      ['ー (trường âm katakana)', 'phím dấu trừ -', 'コーヒー = ko-hi-'],
      ['ゃ ゅ ょ nhỏ', 'kya / shu / cho… (hoặc x/l + ya: xya)', 'ちゅうごく = chuugoku'],
      ['ぢ ／ づ', 'di ／ du', 'つづく = tsuduku'],
      ['Chuyển katakana', 'gõ xong nhấn F7 (Windows) hoặc Space chọn', ''],
      ['Chuyển chữ Hán', 'gõ xong nhấn Space, Enter để chốt', 'わたし → 私'],
    ], 'Bật bàn phím tiếng Nhật: Windows thêm "Japanese – Microsoft IME" rồi Alt + ` để bật/tắt; Mac thêm "Japanese – Romaji" rồi Control + Space để đổi.'),
    FILL('co113-b0-go', 'Gõ bằng bàn phím tiếng Nhật (10 từ) — để ý ん, っ, を', [
      { q: 'Gõ ra chữ: **honya** (hiệu sách) — cẩn thận ん trước や', answers: ['ほんや', '本屋'], hint: 'gõ honnya' },
      { q: 'Gõ ra chữ: **kippu** (vé)', answers: ['きっぷ', '切符'], hint: 'gõ đôi p: kippu' },
      { q: 'Gõ ra chữ: **gakkou** (trường học)', answers: ['がっこう', '学校'], hint: 'gakkou' },
      { q: 'Gõ ra chữ: **pan o tabemasu** (ăn bánh mì)', answers: ['パンをたべます', 'パンを食べます'], hint: 'を = wo; パン chuyển katakana' },
      { q: 'Gõ ra chữ: **kon\'ya** (tối nay)', answers: ['こんや', '今夜'], hint: 'gõ konnya' },
      { q: 'Gõ ra chữ: **chuugoku** (Trung Quốc)', answers: ['ちゅうごく', '中国'], hint: 'chuugoku' },
      { q: 'Gõ ra chữ: **koohii** (cà phê) bằng katakana', answers: ['コーヒー', 'こーひー'], hint: 'ko-hi- rồi F7' },
      { q: 'Gõ ra chữ: **gyuunyuu** (sữa)', answers: ['ぎゅうにゅう', '牛乳'], hint: 'gyuunyuu' },
      { q: 'Gõ ra chữ: **kin\'en** (cấm hút thuốc)', answers: ['きんえん', '禁煙'], hint: 'gõ kinnen — gõ kinen ra きねん' },
      { q: 'Gõ ra chữ: **zasshi** (tạp chí)', answers: ['ざっし', '雑誌'], hint: 'gõ đôi s: zasshi' },
    ]),
    MO('Phần bảng chữ đã có — mở lại khi cần', [
      ['b0-hiragana', 'Hiragana 46 chữ', 'Slot 1–2'],
      ['b0-dakuon', 'Âm đục, âm ghép', 'Slot 2–3'],
      ['b0-am-dac-biet', 'っ, trường âm, ん (3 cách đọc), は・へ・を', 'Slot 3–4'],
      ['b0-katakana', 'Katakana', 'Slot 6–8'],
      ['b0-chao-hoi', 'Chào hỏi & nghi thức phòng thi', 'Slot 1–5'],
      ['b0-luyen-kana', 'Luyện bảng chữ có tiến độ', 'mỗi ngày'],
    ]),
  ],
};

/** Slot 1–30 thật của cô → mục trên web. */
const SLOT_THAT: [string, string, string][] = [
  ['1', 'Giới thiệu môn · cách tính điểm · tiếng Nhật là gì · hiragana đầu', 'b0-hiragana · co113-b0-lo-trinh-slot'],
  ['2', 'Hiragana tiếp · âm đục, bán đục · chào hỏi 2', 'b0-hiragana · b0-dakuon · b0-chao-hoi'],
  ['3', 'Âm ghép · âm mũi ん · chào hỏi 3 · câu trong lớp', 'b0-dakuon · b0-am-dac-biet · co113-b0-slot-1-8'],
  ['4', 'Trường âm · âm ngắt · số đếm', 'b0-am-dac-biet · co113-b0-slot-1-8'],
  ['5', 'Luyện hiragana · chào hỏi · gõ tiếng Nhật trên máy', 'lt-b0-hiragana-hang · co113-b0-slot-1-8'],
  ['6', 'Katakana (giới thiệu, hàng ア–ト)', 'b0-katakana'],
  ['7', 'Katakana (hàng ナ–ン)', 'b0-katakana · lt-b0-katakana'],
  ['8', 'Katakana âm đục, trường âm ー, âm ngắt ッ, âm đặc biệt', 'b0-katakana · lt-b0-de-kiem-tra'],
  ['9', '(không có slide trong bộ tài liệu — thường là ôn / kiểm tra bảng chữ)', 'lt-b0-de-kiem-tra · b0-bai-tap'],
  ['10', 'Bài 1: tên · nước · お国はどちら', 's113-b1-01 · s113-b1-02 · Slide 07'],
  ['11', 'Bài 1: nghề (きょうし, がくせい, かいしゃいん, ぎんこういん, いしゃ) · じゃありません · N1のN2', 's113-b1-03 · Slide 07–08'],
  ['12', 'Bài 1: tuổi (いっさい, はっさい, じゅっさい, はたち) · ngày tháng · たんじょうびはいつ', 's113-b1-04 · Slide 08 · co113-b1-han-to-co'],
  ['13', 'Bài 1: luyện tập tổng hợp', 'lt-b1-ngu-phap-tron · b1-bai-tap · Slide 09'],
  ['14', 'Bài 1: しゅみ · と · も', 's113-b1-05 · Slide 09–10'],
  ['15–16', '(không có slide — kiểm tra nhỏ 1 / ôn Bài 1)', 'co113-b1-on-giua-ky · b1-kiem-tra-ngan-hang'],
  ['17', 'Bài 2: tầng 〜かい (いっかい, さんがい, ろっかい, はっかい, じゅっかい)', 's113-b2-01 · Slide 11'],
  ['18', 'Bài 2: ここ・そこ・あそこ · こちら・そちら・あちら · かいしゃはどちら', 's113-b2-01 · Slide 12'],
  ['19', 'Bài 2: いくら · これ・それ・あれ · この・その・あの · はい、そうです／いいえ、ちがいます · 円・ドル・ドン', 's113-b2-02 · s113-b2-03 · Slide 12–13'],
  ['20', 'Bài 2: N を ください', 's113-b2-04 · Slide 13'],
  ['21', 'Bài 2: 何のN · 〜語で · どこのN · 〜つ', 's113-b2-05 · Slide 14'],
  ['22', 'Bài 2: だれの (さいふ, カード, スマホ) + chữ Hán Bài 2 (số, 円)', 's113-b2-06 · Slide 14–15 · co113-b2-han-to-co'],
  ['23', '(không có slide — kiểm tra nhỏ 2 / ôn Bài 2)', 'b2-kiem-tra-ngan-hang · co113-b2-noi-mau'],
  ['24', 'Bài 3: giờ, phút (〜ふん／ぷん, はん, 〜分まえ) · から〜まで · thứ · やすみはいつ', 's113-b3-01 · s113-b3-02 · Slide 15–16'],
  ['25', '(không có slide trong bộ tài liệu)', 'lt-b3-ngu-phap-gio-ngay'],
  ['26', 'Bài 3: Vます · を · なにを · へ · どこへ', 's113-b3-03 · Slide 17'],
  ['27', 'Bài 3: Vません · N で O を V', 's113-b3-03 · s113-b3-04 · Slide 17–18'],
  ['28', 'Bài 3: まいにち／まいあさ · や〜など · なにも〜ません · に (giờ)', 's113-b3-04 · s113-b3-05 · Slide 18'],
  ['29', 'Bài 3: から〜まで V · どこへも', 's113-b3-05 · Slide 19'],
  ['30', 'Ôn tổng hợp + lưu ý thi cuối kỳ (nghe, trắc nghiệm 50 phút)', 'co113-b3-on-cuoi-ky · b3-on-tong-b13 · co113-b3-han-to-co'],
];

const LO_TRINH_SLOT: Lesson = {
  id: 'co113-b0-lo-trinh-slot',
  kind: 'intro',
  title: '🗺️ Học theo Slot 1–30 thật của cô (đối chiếu slide nhận 10/12/2026) — slot nào mở mục nào trên web + cách tính điểm + dạng đề cuối kỳ',
  goal: 'Biết slot nào trên lớp ứng với mục nào trên web, điểm môn tính thế nào và đề cuối kỳ gồm những phần gì — để chỉ cần học trên web vẫn đủ bài.',
  minutes: 15,
  blocks: [
    RECAP('Đọc trước', [
      'Ngày 10/12/2026 đã có slide thật của cô (Slot 1–8, 10–14, 17–22, 24, 26–30). Bảng dưới ghép **từng slot** với mục trên web.',
      'Các bộ "📽️ Slide 07–19" trên web là slide mình dựng theo đề cương, đánh số theo đề cương — nay đã ghi kèm **Slot thật của cô** ngay trong tên (vd "≈ Slot 10–11 của cô").',
      'Mục có dấu **📌** là phần soạn THÊM sau khi đối chiếu tài liệu của cô: phiếu chữ Hán, đọc to đúng khuôn, câu hỏi mẫu thi nói, ôn giữa kỳ, ôn cuối kỳ.',
    ]),
    TABLE(['Đầu điểm (slide Slot 1)', 'Trọng số'], [
      ['Chuyên cần, tham gia giờ học', '10%'],
      ['Kiểm tra nhỏ: 2 bài × 10%', '20%'],
      ['Kiểm tra giữa kỳ', '30%'],
      ['Kiểm tra cuối kỳ', '40%'],
    ], 'Qua môn: trung bình các đầu điểm quá trình > 0, điểm cuối kỳ ≥ 4 và tổng môn ≥ 5 (slide Slot 30).'),
    TABLE(['Phần thi cuối kỳ (slide Slot 30)', 'Dạng'], [
      ['Nghe — 10–15 phút, 10–15 câu, nghe 2 lần', 'Nghe bài trong sách rồi trả lời (tuổi, nghề, quốc tịch, ngày sinh, số điện thoại, thứ, giờ phút) · nghe rồi chọn bản dịch đúng · nghe số rồi chọn số đúng. ½ từ sách Dekiru, ½ bài ngoài.'],
      ['Trắc nghiệm — 50 phút', 'Từ vựng, ngữ pháp, chữ Hán 40–45 câu (1 điểm/câu) + đọc hiểu 3–5 câu (3 điểm/câu).'],
      ['Thi nói (theo "Hướng dẫn ôn thi nói")', 'Reading 40 · Talking 55 · Presenting 5 — 5–7 phút/người.'],
    ], 'Lưu ý: đề thử FE trên web (b3-thi-thu-113-*) dựng theo 14 đề FE cũ trong Phòng thi — 30 câu, 45 phút, không nghe. Slide Slot 30 của cô mô tả đề MỚI có nghe + đọc hiểu: ôn cả hai, ưu tiên mô tả của cô.'),
    TABLE(['Slot', 'Cô dạy', 'Mở trên web'], SLOT_THAT),
    MO('Bài 0 — bảng chữ (Slot 1–9)', [
      ['b0-hiragana', 'Hiragana'], ['b0-katakana', 'Katakana'], ['b0-am-dac-biet', 'Âm đặc biệt'], ['co113-b0-slot-1-8', 'Phần Slot 1–8 còn thiếu'],
    ]),
    MO('Bài 1 — Slot 10–14 (+ giữa kỳ)', [
      ['s113-b1-01-chao-hoi-ten', 'Buổi 1 ≈ Slot 10'], ['s113-b1-03-truong-nghe', 'Buổi 3 ≈ Slot 11'], ['s113-b1-04-tuoi-ngay-sinh', 'Buổi 4 ≈ Slot 12'],
      ['s113-b1-05-so-thich', 'Buổi 5 ≈ Slot 14'], ['co113-b1-han-to-co', 'Phiếu chữ Hán — Bài 1'], ['co113-b1-noi-mau', 'Câu hỏi mẫu thi nói Lesson 1'], ['co113-b1-on-giua-ky', 'Ôn giữa kỳ'],
    ]),
    MO('Bài 2 — Slot 17–22', [
      ['s113-b2-01-noi-chon-toa-nha', 'Buổi 1 ≈ Slot 17–18'], ['s113-b2-03-so-va-gia-tien', 'Buổi 3 ≈ Slot 19'], ['s113-b2-04-sieu-thi-mua-do', 'Buổi 4 ≈ Slot 20'],
      ['s113-b2-05-nha-hang-goi-mon', 'Buổi 5 ≈ Slot 21'], ['co113-b2-han-to-co', 'Phiếu chữ Hán — Bài 2'], ['co113-b2-noi-mau', 'Câu hỏi mẫu thi nói Lesson 2'],
    ]),
    MO('Bài 3 — Slot 24–30', [
      ['s113-b3-01-doc-gio-hoi-gio-mo-cua', 'Buổi 1 ≈ Slot 24'], ['s113-b3-03-dong-tu-masu-he-wo', 'Buổi 3 ≈ Slot 26–27'], ['s113-b3-05-ya-nado-nanimo-dokoemo', 'Buổi 5 ≈ Slot 28–29'],
      ['co113-b3-han-to-co', 'Phiếu chữ Hán — Bài 3 + trộn cả phiếu'], ['co113-b3-noi-mau', 'Câu hỏi mẫu thi nói Lesson 3'], ['co113-b3-on-cuoi-ky', 'Ôn cuối kỳ (Slot 30)'], ['co113-b3-thi-thu-khuon-co', 'Thi thử theo khuôn cô (nghe + 50 phút)'],
    ]),
  ],
};

/* ══════════════ thi thử cuối kỳ theo khuôn cô (Slot 30) ══════════════ */

/**
 * Hai đề trọn vẹn theo mục "LƯU Ý KHI THI CUỐI KÌ" của slide Slot 30 — câu hỏi ở thiThuKhuonCo113.ts (tải chậm qua khối
 * `thiThuKhuon` ⇒ nhat/ThiThuKhuon.tsx). Mỗi đề: 12 câu nghe (2 lượt) + 42 câu trắc nghiệm × 1đ + 4 câu đọc hiểu × 3đ.
 */
const THI_THU_KHUON: Lesson = {
  id: 'co113-b3-thi-thu-khuon-co',
  kind: 'review',
  title: 'Thi thử cuối kỳ theo khuôn cô (Nghe + 50 phút MC) — 2 đề',
  goal: 'Làm trọn 2 đề cuối kỳ đúng khuôn slide Slot 30: nghe hội thoại/chọn câu dịch/nghe số (mỗi câu nghe 2 lần) rồi trắc nghiệm từ vựng · ngữ pháp · chữ Hán và đọc hiểu 3 điểm/câu.',
  minutes: 65,
  blocks: [
    RECAP('Đề này dựng theo khuôn nào', [
      '**Nghe — 12 câu, mỗi câu nghe tối đa 2 lần** (chế độ Thi): もんだい1 hội thoại hỏi tuổi · nghề · quốc tịch · ngày sinh · số điện thoại · giờ/thứ; もんだい2 nghe một câu rồi chọn bản dịch; もんだい3 nghe số tiền/giờ rồi chọn số. Đọc câu hỏi + phương án TRƯỚC rồi mới bấm nghe.',
      '**Trắc nghiệm — 42 câu × 1 điểm**: đọc chữ Hán trong 【 】 · chọn chữ Hán · từ vựng · trợ từ (có X) · từ để hỏi · こ/そ/あ/ど · câu đáp hội thoại.',
      '**Đọc hiểu — 4 câu × 3 điểm** trên 2 đoạn ngắn không furigana. Tổng 66 điểm, quy về thang 10.',
      'Chọn **65 phút** để làm như thật cả nghe lẫn trắc nghiệm, hoặc **50 phút** đúng giờ phần trắc nghiệm. Lời thoại phần nghe hiện sau khi nộp; chế độ Luyện nghe không giới hạn và xem đáp án ngay.',
      'Mọi câu VIẾT MỚI trong phạm vi Dekiru Bài 1–3 — không phải đề thật. Thi thật một nửa phần nghe lấy trong sách Dekiru, nên nghe lại các bài nghe của sách nữa.',
    ]),
    { t: 'thiThuKhuon', id: 'co113-b3-thi-thu-khuon' },
  ],
};

/* ══════════════ xuất ══════════════ */

/** Mục chèn cuối bài n (bai/index.ts › loadBai và scripts/course-manifest.mts). */
const danh = (ds: Lesson[]): Lesson[] => ds.map((l) => ({ ...l, title: `📌 ${l.title}` }));

/** Mục chèn cuối bài n (bai/index.ts › loadBai và scripts/course-manifest.mts). Tên có 📌 = soạn theo tài liệu thật của cô. */
export const ON_THI_CO: Record<number, Lesson[]> = {
  0: danh([LO_TRINH_SLOT, SLOT_1_8]),
  1: danh([hanToCo(1), docToCo(1), noiMau(1), ON_GIUA_KY]),
  2: danh([hanToCo(2), docToCo(2), noiMau(2)]),
  3: danh([hanToCo(3), docToCo(3), noiMau(3), ON_CUOI_KY, THI_THU_KHUON]),
};
