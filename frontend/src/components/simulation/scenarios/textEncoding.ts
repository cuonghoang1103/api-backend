/**
 * Máy tính · CSI104 — chữ được lưu thành byte như thế nào.
 *
 * Máy tính không lưu chữ, nó lưu số. Mọi thứ còn lại là quy ước ánh xạ chữ
 * sang số, và quy ước ấy đã đi một chặng đường dài:
 *
 *   ASCII  — 128 ký tự, đủ cho tiếng Anh, mỗi ký tự đúng 1 byte.
 *   Unicode— gán số cho mọi ký tự của mọi ngôn ngữ (hơn 150.000 ký tự).
 *   UTF-8  — cách MÃ HOÁ những con số đó thành byte, dài từ 1 tới 4 byte.
 *
 * Chỗ gây đau đầu nằm ở chữ cuối: vì số byte mỗi ký tự KHÔNG cố định, mọi giả
 * định kiểu "một ký tự là một byte" hay "độ dài chuỗi là số ký tự người ta
 * nhìn thấy" đều sai — và sai một cách âm thầm, chỉ lộ ra khi gặp tiếng Việt,
 * tiếng Nhật hoặc emoji.
 *
 * Bài này giải thích luôn hai chuyện rất đời: vì sao cắt chuỗi có dấu đôi khi
 * ra ký tự lạ, và vì sao `"👨‍👩‍👧".length` trong JavaScript trả về 8.
 */

import { Table2 } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

const ASCII_CODE = [
  '// ASCII: 128 ký tự, mỗi ký tự 1 byte',
  "'A' → 65 → 0100 0001",
  "'a' → 97 → 0110 0001",
  '',
  '// A→a cách 32 = 2⁵ (bit số 5, đếm từ 0 bên phải)',
  "chỉ 'A'–'Z': c | 32 → chữ thường (65|32 = 97)",
];

const UTF_CODE = [
  '// UTF-8: số byte thay đổi theo ký tự',
  "'A'  → 1 byte   41",
  "'ế'  → 3 byte   E1 BA BF",
  "'漢' → 3 byte   E6 BC A2",
  "'😀' → 4 byte   F0 9F 98 80",
  '',
  '> "Tuế".length   // 3 đơn vị UTF-16 (dạng NFC)',
  '> Buffer.byteLength("Tuế")   // 5 byte UTF-8',
];

const panels = (opts: ScenarioOptions): PanelSpec[] => [
  {
    id: 'code',
    kind: 'code',
    title: opts.view === 'utf8' ? { vi: 'Khi vượt khỏi tiếng Anh', en: 'Beyond English' } : { vi: 'ASCII — bảng gốc', en: 'ASCII — the original table' },
    file: 'text',
    x: 0,
    y: 0,
    w: 470,
    h: 250,
    lines: opts.view === 'utf8' ? UTF_CODE : ASCII_CODE,
  },
  {
    id: 'bytes',
    kind: 'table',
    title: { vi: 'Ký tự thành byte', en: 'Characters as bytes' },
    x: 0,
    y: 262,
    w: 470,
    h: 298,
    accent: '#38bdf8',
    columns: [
      { key: 'c', label: 'ký tự', flex: 0.6 },
      { key: 'b', label: 'byte thật sự lưu', flex: 1.4 },
    ],
  },
  {
    id: 'facts',
    kind: 'lanes',
    title: { vi: 'Hệ quả khi lập trình', en: 'What it means when you code' },
    x: 482,
    y: 0,
    w: 518,
    h: 300,
    accent: '#f59e0b',
    layout: 'rows',
    lanes: [
      { id: 'ok', label: 'dùng được', sub: { vi: 'giả định đúng', en: 'safe assumptions' }, accent: '#34d399' },
      { id: 'bad', label: 'cái bẫy', sub: { vi: 'giả định sai', en: 'broken assumptions' }, accent: '#f43f5e' },
    ],
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'Thử trong REPL', en: 'In the REPL' },
    file: 'node',
    x: 482,
    y: 312,
    w: 518,
    h: 248,
    accent: '#34d399',
    maxLines: 7,
  },
];

type Tone = 'ok' | 'warn' | 'err' | 'muted' | 'info';
const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const out = (label: string, tone: Tone = 'muted'): PanelOp => ({ p: 'out', op: 'push', item: { label, tone } });
const brow = (id: string, c: string, b: string, tone: Tone): PanelOp => ({
  p: 'bytes',
  op: 'push',
  item: { id, label: c, cells: [c, b], tone },
});
const fact = (lane: string, id: string, label: string, sub: string, tone: Tone): PanelOp => ({
  p: 'facts',
  op: 'push',
  lane,
  item: { id, label, sub, tone },
});

type Push = (id: string, title: I18nText, detail: I18nText, duration: number, ops: PanelOp[], extra?: Partial<SimStep>) => void;

function collector(): { steps: SimStep[]; push: Push } {
  const steps: SimStep[] = [];
  const push: Push = (id, title, detail, duration, ops, extra = {}) => {
    steps.push({ id, title, detail, kind: 'INTERNAL', duration, ops, ...extra });
  };
  return { steps, push };
}

/* ── A — ASCII ───────────────────────────────────────────────── */

function buildAscii(): SimStep[] {
  const { steps, push } = collector();

  push(
    'map',
    { vi: 'Chữ chỉ là số được quy ước', en: 'Letters are just agreed-upon numbers' },
    {
      vi: 'Từ vựng: BIT là một chữ số nhị phân 0/1; BYTE = 8 bit, biểu diễn số 0–255. Không có gì trong RAM “là chữ A”: có một byte mang giá trị 65 (nhị phân 0100 0001), và mọi người đồng ý rằng khi hiển thị thì vẽ hình chữ A — sự đồng ý đó là BẢNG MÃ. ASCII định nghĩa 128 ký tự (7 bit), thường được lưu mỗi ký tự trong một byte với bit cao nhất = 0. Đọc byte bằng sai bảng mã là MỘT nguyên nhân phổ biến của chữ loạn (mojibake); còn nguyên nhân khác như font thiếu ký tự, dữ liệu đã hỏng từ trước, hoặc chuẩn hoá Unicode khác nhau.',
      en: 'Vocabulary: a BIT is one binary digit 0/1; a BYTE is 8 bits, representing 0–255. Nothing in RAM “is the letter A”: there is a byte holding 65 (binary 0100 0001), and everyone agrees to draw an A when displaying it — that agreement is the ENCODING. ASCII defines 128 characters (7 bits), usually stored one per byte with the top bit = 0. Reading bytes with the wrong encoding is ONE common cause of garbled text (mojibake); others include fonts missing the glyph, data already corrupted earlier, or different Unicode normalisation.',
    },
    2600,
    [lines([1, 2, 3]), brow('a1', 'A', '65   0100 0001', 'ok'), brow('a2', 'a', '97   0110 0001', 'ok'), out("'A' === 65 · quy ước, không phải bản chất", 'muted')],
    { sfx: 'click' }
  );

  push(
    'bit',
    { vi: 'Bảng ASCII được thiết kế rất khéo', en: 'The ASCII table was cleverly designed' },
    {
      vi: 'Khoảng cách giữa \'A\' (65) và \'a\' (97) đúng bằng 32 = 2⁵, tức bit số 5 khi đánh số từ 0 ở bên phải (bit thứ sáu từ phải sang). Với CHỮ HOA ASCII A–Z, bật bit đó (`c | 32`) cho ra chữ thường tương ứng; với ký tự khác thì không: `\'@\' | 32` = \'`\', còn \'É\', \'Ệ\' nằm ngoài ASCII. Vì vậy mẹo này chỉ đúng khi đã chắc ký tự nằm trong A–Z; đổi hoa/thường tổng quát dùng `toLowerCase()` (có khi phụ thuộc ngôn ngữ, ví dụ chữ I tiếng Thổ Nhĩ Kỳ). Chữ số nằm liền nhau từ 48, nên `\'7\' - \'0\'` = 7.',
      en: 'The gap between \'A\' (65) and \'a\' (97) is exactly 32 = 2⁵, i.e. bit 5 counting from 0 on the right (the sixth bit from the right). For ASCII CAPITALS A–Z, setting that bit (`c | 32`) gives the lowercase letter; for other characters it does not: `\'@\' | 32` = \'`\', and \'É\', \'Ệ\' are outside ASCII. So the trick is valid only once you know the character is in A–Z; general case conversion uses `toLowerCase()` (sometimes locale-dependent, e.g. Turkish dotted I). Digits are contiguous from 48, so `\'7\' - \'0\'` = 7.',
    },
    2900,
    [
      lines([5, 6]),
      fact('ok', 'k1', 'chữ HOA A–Z → thường = 1 phép OR', "65 | 32 = 97 (chỉ trong A–Z)", 'ok'),
      fact('ok', 'k2', "'7' − '0' = 7", 'chữ số nằm liền nhau', 'ok'),
      out("'A' | 32 → 'a'   ·   '7' - '0' → 7", 'ok'),
    ],
    { sfx: 'blip' }
  );

  push(
    'limit',
    { vi: 'Nhưng 128 chỗ thì không đủ cho thế giới', en: 'But 128 slots is not enough for the world' },
    {
      vi: 'Tiếng Việt có dấu, tiếng Nhật có hàng nghìn chữ, chưa kể tiếng Ả Rập, Hy Lạp, Thái. Trước khi Unicode phổ biến, nhiều nơi dùng bảng mã riêng: các bảng 8 bit dùng nửa trên (128–255) của byte, ví dụ ISO-8859-1, Windows-1258 hay TCVN3 (VN3) cho tiếng Việt; tiếng Nhật, Trung dùng bảng NHIỀU byte như Shift_JIS, GB2312. Văn bản soạn bằng bảng này mà mở bằng bảng khác thì hiện chữ loạn — một động lực lớn để có Unicode.',
      en: 'Vietnamese has diacritics, Japanese has thousands of characters, not to mention Arabic, Greek, Thai. Before Unicode spread, many places used their own encodings: 8-bit ones used the upper half (128–255) of the byte, e.g. ISO-8859-1, Windows-1258 or TCVN3 (VN3) for Vietnamese; Japanese and Chinese used MULTI-byte ones such as Shift_JIS and GB2312. Text written in one and opened in another came out garbled — a major motivation for Unicode.',
    },
    2900,
    [
      brow('a3', 'ế', 'không có chỗ trong ASCII', 'err'),
      fact('bad', 'b1', 'mỗi vùng một bảng riêng', 'gặp nhau là chữ loạn', 'err'),
      out('128 chỗ · Unicode nay có ~150.000 ký tự', 'err'),
    ],
    { sfx: 'buzz' }
  );

  push(
    'unicode',
    { vi: 'Unicode gán số, UTF-8 quyết định cách lưu', en: 'Unicode assigns numbers, UTF-8 decides how to store them' },
    {
      vi: 'Hai chuyện khác nhau rất hay bị nhầm là một. Unicode gán cho mỗi ký tự một CODE POINT (điểm mã): “ế” là U+1EBF = 7871 (dạng dựng sẵn), không nói gì về byte. UTF-8 là một trong các cách mã hoá điểm mã thành byte (cùng UTF-16, UTF-32), và phổ biến nhất trên web vì tương thích ngược với ASCII. Lưu ý: “ký tự người dùng thấy” có thể gồm NHIỀU điểm mã (ví dụ e + dấu mũ + dấu sắc tổ hợp). Bấm nhánh “UTF-8” ở thanh “Nhánh” ngay dưới khung mô phỏng để xem tiếp.',
      en: 'Two different things often confused as one. Unicode gives each character a CODE POINT: “ế” is U+1EBF = 7871 (precomposed form), saying nothing about bytes. UTF-8 is one way of encoding code points as bytes (alongside UTF-16, UTF-32), and the most common on the web because it is backward-compatible with ASCII. Note: a “character the user sees” may consist of SEVERAL code points (e.g. e + combining circumflex + combining acute). Click the “UTF-8” branch in the “Branch” bar right under the stage to continue.',
    },
    2900,
    [lines([]), out('Unicode = số hiệu · UTF-8 = cách biến số thành byte', 'info')],
    { sfx: 'lock' }
  );

  return steps;
}

/* ── B — UTF-8 ───────────────────────────────────────────────── */

function buildUtf8(): SimStep[] {
  const { steps, push } = collector();

  push(
    'compat',
    { vi: 'Nước cờ hay nhất của UTF-8: giữ nguyên ASCII', en: 'UTF-8’s smartest move: leave ASCII untouched' },
    {
      vi: 'Mọi ký tự ASCII (điểm mã 0–127) vẫn là đúng một byte, đúng giá trị cũ. Nên một file chỉ có ký tự ASCII đọc bằng ASCII hay UTF-8 đều ra y hệt. Tính tương thích ngược này là một lý do lớn khiến UTF-8 chiếm ưu thế trên web (không phải mọi hệ thống: Windows, Java, JavaScript bên trong vẫn dùng UTF-16).',
      en: 'Every ASCII character (code points 0–127) is still exactly one byte with the same value. So a file containing only ASCII reads identically as ASCII or UTF-8. That backward compatibility is a big reason UTF-8 dominates the web (not everywhere: Windows, Java and JavaScript still use UTF-16 internally).',
    },
    2700,
    [lines([1, 2]), brow('u1', 'A', '41                (1 byte)', 'ok'), out('file chỉ có ký tự ASCII: hai cách đọc giống hệt', 'ok')],
    { sfx: 'click' }
  );

  push(
    'multi',
    { vi: 'Ký tự ngoài ASCII dùng nhiều byte', en: 'Non-ASCII characters use several bytes' },
    {
      vi: 'UTF-8 dùng 1–4 byte cho một điểm mã: U+0000–007F 1 byte, đến U+07FF 2 byte, đến U+FFFF 3 byte, còn lại 4 byte. `ế` (U+1EBF) 3 byte E1 BA BF, `漢` (U+6F22) 3 byte, emoji 😀 (U+1F600) 4 byte. Nhưng nhiều emoji là CỤM nhiều điểm mã (👨‍👩‍👧 = 5 điểm mã, 18 byte), nên không phải “mọi emoji là 4 byte”. Trong chuỗi HỢP LỆ, byte đầu cho biết chuỗi byte dài mấy; gặp byte thiếu/sai thì tuỳ bộ giải mã: báo lỗi hoặc thay bằng U+FFFD (�). Hệ quả: số byte không bằng số ký tự.',
      en: 'UTF-8 uses 1–4 bytes per code point: U+0000–007F 1 byte, up to U+07FF 2, up to U+FFFF 3, the rest 4. `ế` (U+1EBF) is 3 bytes E1 BA BF, `漢` (U+6F22) 3, emoji 😀 (U+1F600) 4. But many emoji are CLUSTERS of several code points (👨‍👩‍👧 = 5 code points, 18 bytes), so not “every emoji is 4 bytes”. In a VALID sequence the lead byte tells the length; missing/invalid bytes are up to the decoder: an error or replacement with U+FFFD (�). Consequence: byte count ≠ character count.',
    },
    3000,
    [
      lines([3, 4, 5]),
      brow('u2', 'ế', 'E1 BA BF          (3 byte)', 'warn'),
      brow('u3', '漢', 'E6 BC A2          (3 byte)', 'warn'),
      brow('u4', '😀', 'F0 9F 98 80       (4 byte)', 'err'),
      out('1 ký tự ≠ 1 byte', 'warn'),
    ],
    { sfx: 'stream' }
  );

  push(
    'length',
    { vi: 'Bẫy thứ nhất: cắt chuỗi theo byte làm hỏng ký tự', en: 'Trap one: slicing by bytes breaks characters' },
    {
      vi: 'Đơn vị của VARCHAR(n) TUỲ CSDL: MySQL (utf8mb4) và PostgreSQL đếm n theo KÝ TỰ; SQL Server `varchar(n)` đếm n theo BYTE — với collation UTF-8 một chữ có dấu tốn 2–3 byte nên 10 byte chứa ít hơn 10 chữ (Microsoft Learn, char/varchar). Nhiều API và bộ đệm cũng đếm byte. Cắt một chuỗi UTF-8 GIỮA một ký tự nhiều byte rồi giải mã riêng phần đó thì bộ giải mã báo lỗi hoặc hiện �. Còn dữ liệu bị tách thành nhiều gói mạng thì KHÔNG tự hỏng nếu bên nhận ghép lại hoặc giải mã kiểu streaming đúng cách (ví dụ `TextDecoder` với `{stream: true}`).',
      en: 'The unit of VARCHAR(n) DEPENDS on the database: MySQL (utf8mb4) and PostgreSQL count n in CHARACTERS; SQL Server `varchar(n)` counts n in BYTES — with a UTF-8 collation an accented letter takes 2–3 bytes, so 10 bytes hold fewer than 10 letters (Microsoft Learn, char/varchar). Many APIs and buffers count bytes too. Cutting a UTF-8 string IN THE MIDDLE of a multi-byte character and decoding that piece alone gives a decoder error or �. Data split across network packets does NOT break by itself if the receiver reassembles or decodes in streaming mode correctly (e.g. `TextDecoder` with `{stream: true}`).',
    },
    3100,
    [
      lines([7, 8]),
      fact('bad', 'x1', 'cắt giữa ký tự → ký tự lạ', 'gặp khi truncate tiêu đề', 'err'),
      out('> "Tuế".length → 3 · byteLength → 5', 'warn'),
      out('cắt 4 byte đầu → "Tu" + nửa ký tự → "Tu�" hoặc lỗi (tuỳ decoder)', 'err'),
    ],
    {
      sfx: 'error',
      teachingNote: {
        vi: 'Hỏi lớp: VARCHAR(10) chứa được mấy chữ tiếng Việt có dấu, tính theo byte?',
        en: 'Ask the class: how many accented Vietnamese letters fit in VARCHAR(10), counted in bytes?',
      },
    }
  );

  push(
    'emoji',
    { vi: 'Bẫy thứ hai: "👨‍👩‍👧".length trả về 8', en: 'Trap two: "👨‍👩‍👧".length returns 8' },
    {
      vi: 'Người dùng thấy MỘT hình. JavaScript `.length` đếm ĐƠN VỊ MÃ UTF-16 (code unit, 16 bit), không đếm ký tự: chuỗi này gồm 3 emoji người + 2 ký tự nối vô hình ZWJ (U+200D) = 5 điểm mã; mỗi emoji nằm ngoài U+FFFF nên chiếm 2 đơn vị ⇒ 3×2 + 2 = 8. `[...s].length` đếm điểm mã = 5. Muốn đếm “ký tự người ta NHÌN THẤY” (cụm grapheme) dùng `Intl.Segmenter` ⇒ 1 — nhưng ngay cả vậy, cách hiển thị còn tuỳ font/hệ điều hành (font cũ có thể vẽ thành 3 hình). (MDN: String.length.)',
      en: 'The user sees ONE picture. JavaScript `.length` counts UTF-16 CODE UNITS (16-bit), not characters: this string is 3 person emoji + 2 invisible ZWJ joiners (U+200D) = 5 code points; each emoji is above U+FFFF so takes 2 units ⇒ 3×2 + 2 = 8. `[...s].length` counts code points = 5. To count “what people SEE” (grapheme clusters) use `Intl.Segmenter` ⇒ 1 — even then rendering depends on font/OS (an old font may draw 3 pictures). (MDN: String.length.)',
    },
    3200,
    [
      brow('u5', '👨‍👩‍👧', '3 emoji + 2 nối = 8 đơn vị', 'err'),
      fact('bad', 'x2', '.length không đếm ký tự nhìn thấy', 'dùng Intl.Segmenter', 'err'),
      out('> "👨‍👩‍👧".length → 8', 'err'),
      out('> [...seg.segment(s)].length → 1', 'ok'),
    ],
    { sfx: 'buzz' }
  );

  push(
    'rules',
    { vi: 'Ba luật để giảm lỗi chữ loạn', en: 'Three rules to reduce garbled text' },
    {
      vi: 'Một: dùng UTF-8 NHẤT QUÁN ở mọi chặng — CSDL/bảng/cột/collation (MySQL nên `utf8mb4`), kết nối, `Content-Type: …; charset=utf-8`, thẻ meta. Một chặng khai sai là đủ hỏng. Hai: đừng giả định một ký tự là một byte; khi giới hạn độ dài phải nói rõ đơn vị (byte, đơn vị mã, điểm mã hay grapheme). Ba: hiển thị cho người dùng thì đếm theo grapheme; tính dung lượng thì đếm byte. Làm đủ ba luật GIẢM rất nhiều lỗi chữ loạn, nhưng không bảo đảm tuyệt đối (dữ liệu cũ đã hỏng, font thiếu, chuẩn hoá NFC/NFD khác nhau vẫn có thể gây lỗi).',
      en: 'One: use UTF-8 CONSISTENTLY at every stage — database/table/column/collation (MySQL: `utf8mb4`), connection, `Content-Type: …; charset=utf-8`, the meta tag. One wrong stage is enough to break it. Two: never assume one character is one byte; when limiting length say which unit (bytes, code units, code points or graphemes). Three: count graphemes for display, bytes for storage. Following all three REDUCES garbled text a lot, but guarantees nothing absolutely (old corrupted data, missing fonts, NFC/NFD differences can still bite).',
    },
    3200,
    [lines([]), fact('ok', 'x3', 'khai UTF-8 ở mọi chặng', 'DB · kết nối · header · meta', 'ok')],
    { sfx: 'lock' }
  );

  return steps;
}

export const textEncodingScenario: Scenario = {
  id: 'text-encoding',
  name: { vi: 'Chữ thành byte — ASCII, Unicode và UTF-8', en: 'Text as bytes — ASCII, Unicode and UTF-8' },
  tagline: {
    vi: 'Máy tính không lưu chữ, chỉ lưu số. Trong UTF-8 thì `A` tốn 1 byte, `ế` tốn 3, 😀 tốn 4 — nên "một ký tự là một byte" sai, và `"👨‍👩‍👧".length` trả về 8 (đơn vị UTF-16) chứ không phải 1.',
    en: 'Computers store numbers, not letters. In UTF-8 an `A` takes 1 byte while `ế` takes 3 and an emoji takes 4 — so "one character is one byte" is false, and `"👨‍👩‍👧".length` returns 8, not 1.',
  },
  icon: Table2,
  accent: '#38bdf8',
  group: 'computer',
  keywords: ['ascii', 'unicode', 'utf-8', 'utf8', 'utf-16', 'byte', 'bit', 'encoding', 'ma hoa', 'emoji', 'varchar', 'mojibake', 'chu loan'],
  lesson: {
    course: 'introduction-to-computer-science',
    subject: 'CSI104',
    code: '3.2',
    slug: 'csi104-3-2-luu-media',
    title: { vi: 'Lưu chữ, ảnh, âm thanh & video', en: 'Storing text, images, audio & video' },
  },
  nodes: [],
  edges: [],
  panels,
  options: [
    {
      id: 'view',
      label: { vi: 'Chặng nào', en: 'Which stage' },
      defaultValue: 'ascii',
      choices: [
        {
          value: 'ascii',
          label: 'ASCII',
          fullLabel: '128 ký tự và những mẹo bit',
          color: '#34d399',
          hint: { vi: "'A' | 32 = 'a'", en: "'A' | 32 = 'a'" },
        },
        {
          value: 'utf8',
          label: 'UTF-8 & emoji',
          fullLabel: 'Vì sao .length không đếm ký tự',
          color: '#f43f5e',
          hint: { vi: 'cắt chuỗi làm hỏng dấu', en: 'slicing breaks diacritics' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.view === 'utf8' ? buildUtf8() : buildAscii()),
};
