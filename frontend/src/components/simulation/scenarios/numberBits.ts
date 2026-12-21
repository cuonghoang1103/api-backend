/**
 * Máy tính · CEA201 / CSI104 — số âm và số thực trong máy tính.
 *
 * Máy tính chỉ có bit. Muốn biểu diễn số âm phải quy ước, và quy ước được
 * chọn — *bù hai* — không phải vì nó dễ hiểu với người, mà vì nó khiến phần
 * cứng ĐƠN GIẢN đi: cùng một mạch cộng dùng được cho cả số dương lẫn số âm,
 * không cần mạch trừ riêng.
 *
 * Phần thứ hai giải thích câu hỏi kinh điển của mọi lập trình viên: vì sao
 * `0.1 + 0.2` ra `0.30000000000000004`. Câu trả lời không phải "máy tính sai"
 * mà là: 0,1 trong hệ nhị phân là một phân số VÔ HẠN TUẦN HOÀN, y như 1/3
 * trong hệ mười. binary64 chỉ giữ 53 bit độ chính xác, nên thứ được lưu là số
 * gần đúng — và phép cộng còn làm tròn thêm một lần.
 * Rà soát 21/12/2026: số liệu kiểm bằng Python Decimal + OpenJDK 21.0.9; nguồn
 * Python docs 3.15 (floatingpoint), Java SE 17 Math + JLS §15.18.2, Rust Book.
 */

import { Binary } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

const TWOS_CODE = [
  '// Muốn biểu diễn -5 bằng 8 bit',
  '  5 = 0000 0101',
  '  đảo bit → 1111 1010',
  '  cộng 1  → 1111 1011   = -5',
  '',
  '// Vì sao? Vì phép cộng tự nhiên ra đúng:',
  '  0000 0101  ( 5)',
  '+ 1111 1011  (-5)',
  '= 0000 0000  ( 0)   ← bit tràn bị bỏ',
];

const FLOAT_CODE = [
  '> 0.1 + 0.2',
  '0.30000000000000004',
  '',
  '// 0,1 trong hệ nhị phân:',
  '// 0.0001100110011001100...  (vô hạn tuần hoàn)',
  '',
  '// binary64: 52 bit phân số lưu + 1 bit ẩn',
  '// = 53 bit → làm tròn → cộng → làm tròn lần nữa',
];

const panels = (opts: ScenarioOptions): PanelSpec[] => [
  {
    id: 'code',
    kind: 'code',
    title: opts.view === 'float' ? { vi: 'Câu hỏi kinh điển', en: 'The classic question' } : { vi: 'Quy tắc bù hai', en: 'The two’s complement rule' },
    file: opts.view === 'float' ? 'node' : 'bits',
    x: 0,
    y: 0,
    w: 470,
    h: 272,
    lines: opts.view === 'float' ? FLOAT_CODE : TWOS_CODE,
  },
  {
    id: 'bits',
    kind: 'table',
    title: { vi: 'Từng dãy bit nghĩa là gì', en: 'What each bit pattern means' },
    hint: { vi: 'giá trị ghi kèm HỆ biểu diễn', en: 'each value names its encoding' },
    x: 0,
    y: 284,
    w: 470,
    h: 276,
    accent: '#38bdf8',
    columns: [
      { key: 'b', label: 'bit', flex: 1.1 },
      { key: 'm', label: 'giá trị', flex: 1 },
    ],
  },
  {
    id: 'range',
    kind: 'lanes',
    title: { vi: 'Hệ quả', en: 'Consequences' },
    x: 482,
    y: 0,
    w: 518,
    h: 296,
    accent: '#f59e0b',
    layout: 'rows',
    lanes: [
      { id: 'a', label: 'quan sát', sub: { vi: 'điều rút ra', en: 'what follows' }, accent: '#34d399' },
      { id: 'b', label: 'cái bẫy', sub: { vi: 'chỗ hay sai', en: 'where it bites' }, accent: '#f43f5e' },
    ],
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'Thử nghiệm', en: 'Experiment' },
    file: 'repl',
    x: 482,
    y: 308,
    w: 518,
    h: 252,
    accent: '#34d399',
    maxLines: 7,
  },
];

type Tone = 'ok' | 'warn' | 'err' | 'muted' | 'info';
const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const out = (label: string, tone: Tone = 'muted'): PanelOp => ({ p: 'out', op: 'push', item: { label, tone } });
const bit = (id: string, b: string, m: string, tone: Tone): PanelOp => ({
  p: 'bits',
  op: 'push',
  item: { id, label: b, cells: [b, m], tone },
});
const note = (lane: string, id: string, label: string, sub: string, tone: Tone): PanelOp => ({
  p: 'range',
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

/* ── A — BÙ HAI ──────────────────────────────────────────────── */

function buildTwos(): SimStep[] {
  const { steps, push } = collector();

  push(
    'naive',
    { vi: 'Cách hiển nhiên — và vì sao nó bị loại', en: 'The obvious way — and why it was rejected' },
    {
      vi: 'Máy chỉ lưu BIT (0/1), và mỗi số có ĐỘ RỘNG cố định — ở đây 8 bit. Cùng một dãy bit mang giá trị khác nhau tuỳ HỆ BIỂU DIỄN đã quy ước. Ý tưởng đầu tiên: hệ DẤU-ĐỘ LỚN — bit đầu là dấu, 7 bit còn lại là độ lớn. Nó đẻ ra hai vấn đề: có cả `+0` lẫn `−0` (hai dãy bit cho cùng một số), và phép cộng không còn tự nhiên — phần cứng phải xét dấu rồi chọn cộng hay trừ.',
      en: 'The machine stores only BITS (0/1), and each number has a fixed WIDTH — 8 bits here. The same bit pattern means different values depending on the agreed ENCODING. First idea: SIGN-MAGNITUDE — the top bit is the sign, the other 7 the magnitude. Two problems follow: both `+0` and `−0` exist (two patterns for one number), and addition stops being natural — the hardware must check signs and pick add or subtract.',
    },
    2700,
    [lines([1, 2]), bit('n1', '0000 0000', '+0 (dấu-độ lớn)', 'warn'), bit('n2', '1000 0000', '−0 (dấu-độ lớn) ← trùng', 'err'), out('dấu-độ lớn: hai cách viết số 0', 'err')],
    { sfx: 'click' }
  );

  push(
    'rule',
    { vi: 'Bù hai: đảo hết bit rồi cộng 1', en: 'Two’s complement: invert every bit, then add one' },
    {
      vi: 'Đổi sang hệ BÙ HAI (bảng đã xoá các dòng dấu-độ lớn để khỏi lẫn). Quy tắc lấy số đối: `5` là `0000 0101`; đảo thành `1111 1010`; cộng 1 thành `1111 1011` — dãy bit đó biểu diễn −5 trong bù hai 8 bit. Nhìn qua thì tuỳ tiện, nhưng bước sau cho thấy vì sao hầu hết CPU ngày nay chọn nó (các hệ khác như dấu-độ lớn, bù một vẫn tồn tại trong lịch sử và ở chỗ chuyên dụng).',
      en: 'Switch to TWO’S COMPLEMENT (the table dropped the sign-magnitude rows to avoid mixing them up). To negate: `5` is `0000 0101`; invert to `1111 1010`; add one to get `1111 1011` — that pattern represents −5 in 8-bit two’s complement. It looks arbitrary, but the next step shows why almost every CPU today uses it (sign-magnitude and ones’ complement existed historically and survive in niches).',
    },
    2800,
    [lines([2, 3, 4]), { p: 'bits', op: 'clear' }, bit('t1', '0000 0101', '5 (bù hai)', 'ok'), bit('t2', '1111 1011', '−5 (bù hai)', 'info'), out('−5 = đảo(5) + 1', 'info')],
    { sfx: 'blip' }
  );

  push(
    'why',
    { vi: 'Vì sao lại là quy tắc đó: phép cộng tự nhiên ra đúng', en: 'Why that rule: addition just works' },
    {
      vi: 'Cộng `0000 0101` với `1111 1011` theo cách cộng nhị phân bình thường, không xét dấu. Kết quả 9 bit là `1 0000 0000`; thanh ghi chỉ có 8 bit nên bit NHỚ RA (carry) thứ chín bị bỏ, còn `0000 0000`. Bỏ bit đó tương đương phép cộng MODULO 2⁸ = 256. Lưu ý: carry ra ngoài KHÔNG phải là tràn có dấu — ở đây có carry mà kết quả 0 vẫn đúng; tràn có dấu là khi hai số CÙNG dấu cộng ra kết quả khác dấu (bước 5). Vì vậy một mạch cộng dùng được cho cả số có dấu lẫn không dấu, và phép trừ a − b làm bằng a + (đảo b) + 1.',
      en: 'Add `0000 0101` to `1111 1011` with plain binary addition, ignoring signs. The 9-bit result is `1 0000 0000`; the register holds 8 bits, so the ninth CARRY-OUT bit is dropped, leaving `0000 0000`. Dropping it is addition MODULO 2⁸ = 256. Note: a carry-out is NOT signed overflow — here there is a carry and the result 0 is correct; signed overflow is when two numbers of the SAME sign add to a result of the other sign (step 5). So one adder serves signed and unsigned numbers alike, and subtraction a − b is done as a + (invert b) + 1.',
    },
    3100,
    [
      lines([6, 7, 8, 9]),
      note('a', 'a1', 'một mạch cộng dùng cho cả hai dấu', 'không cần mạch trừ riêng', 'ok'),
      note('a', 'a2', 'chỉ có MỘT cách viết số 0', 'không còn −0', 'ok'),
      out('5 + (−5) = 0 (mod 256) · có carry, không tràn', 'ok'),
    ],
    {
      sfx: 'success',
      teachingNote: {
        vi: 'Điểm chốt: quy ước được chọn chủ yếu vì nó làm PHẦN CỨNG đơn giản, không phải vì dễ đọc với người.',
        en: 'The key point: the convention was chosen mainly to simplify HARDWARE, not to be easy for humans to read.',
      },
    }
  );

  push(
    'asym',
    { vi: 'Hệ quả lệch: có −128 nhưng không có +128', en: 'The asymmetry: −128 exists, +128 does not' },
    {
      vi: 'Bù hai 8 bit có dải −128 … 127: lệch một bên vì số 0 chiếm một chỗ ở nửa không âm. Đảo dấu `1000 0000` (−128) theo quy tắc đảo bit + 1 lại ra `1000 0000` — trong 8 bit không có +128. Trong ngôn ngữ thật phải xét KIỂU: Java `Math.abs(int)` với `Integer.MIN_VALUE` trả về chính giá trị đó, vẫn âm (Javadoc ghi rõ), còn `Math.absExact` (Java 15+) ném ArithmeticException. Nhưng Java không có `Math.abs(byte)`: `byte` được nới thành `int`, nên `Math.abs((byte) -128)` = 128 (kiểu int); ép ngược `(byte)` mới thành −128.',
      en: 'Two’s complement 8-bit spans −128 … 127: lopsided because zero takes one slot in the non-negative half. Negating `1000 0000` (−128) by invert + 1 gives `1000 0000` again — 8 bits have no +128. In a real language the TYPE matters: Java `Math.abs(int)` with `Integer.MIN_VALUE` returns that same value, still negative (stated in the Javadoc), while `Math.absExact` (Java 15+) throws ArithmeticException. But Java has no `Math.abs(byte)`: a `byte` is widened to `int`, so `Math.abs((byte) -128)` = 128 (an int); only casting back with `(byte)` gives −128.',
    },
    3000,
    [
      bit('t3', '1000 0000', '−128 (bù hai) · không có +128', 'warn'),
      note('b', 'b1', 'Java Math.abs(Integer.MIN_VALUE) vẫn âm', 'absExact ném ArithmeticException', 'err'),
      out('Java: Math.abs((byte) -128) → 128 (int)', 'muted'),
      out('dải 8 bit: −128 … 127 · lệch một bên', 'warn'),
    ],
    { sfx: 'buzz' }
  );

  push(
    'overflow',
    { vi: 'Tràn có dấu: 127 + 1 → −128 (trong phép cộng 8 bit modulo)', en: 'Signed overflow: 127 + 1 → −128 (in 8-bit modular addition)' },
    {
      vi: 'Trong mô hình cộng 8 bit modulo 256: `0111 1111` + 1 = `1000 0000` = −128 — hai số dương ra số âm, tức TRÀN CÓ DẤU. Phần cứng thường bật một cờ tràn, còn có báo lỗi hay không là do NGÔN NGỮ và KIỂU: Java `int` quấn vòng im lặng (JLS §15.18.2) — `Integer.MAX_VALUE + 1` ra −2147483648 — còn `Math.addExact` ném ngoại lệ; Java `byte b = 127; b++;` ra −128 vì bị thu hẹp về 8 bit. Rust: bản debug panic, bản `--release` mặc định quấn vòng. Python `int` có độ chính xác tuỳ ý nên không tràn. Tràn không được kiểm là gốc của nhiều lỗ hổng bảo mật.',
      en: 'In the 8-bit modulo-256 model: `0111 1111` + 1 = `1000 0000` = −128 — two positives give a negative, i.e. SIGNED OVERFLOW. Hardware usually sets an overflow flag; whether anything reports it depends on the LANGUAGE and TYPE: Java `int` wraps silently (JLS §15.18.2) — `Integer.MAX_VALUE + 1` is −2147483648 — while `Math.addExact` throws; Java `byte b = 127; b++;` gives −128 because it is narrowed back to 8 bits. Rust: debug builds panic, `--release` builds wrap by default. Python `int` has arbitrary precision, so it does not overflow. Unchecked overflow is the root of many security bugs.',
    },
    3000,
    [
      bit('t4', '0111 1111 + 1', '= −128 (bù hai) ⚠ tràn có dấu', 'err'),
      out('Java int: Integer.MAX_VALUE + 1 → −2147483648', 'err'),
      out('Java Math.addExact(...) → ArithmeticException', 'warn'),
      out('Python: 127 + 1 → 128 (int không giới hạn)', 'ok'),
    ],
    { sfx: 'error' }
  );

  return steps;
}

/* ── B — SỐ THỰC IEEE-754 ────────────────────────────────────── */

function buildFloat(): SimStep[] {
  const { steps, push } = collector();

  push(
    'question',
    { vi: '0.1 + 0.2 không bằng 0.3 — và đó không phải lỗi', en: '0.1 + 0.2 is not 0.3 — and that is not a bug' },
    {
      vi: 'Số thực trong máy thường là số dấu phẩy động nhị phân theo chuẩn IEEE-754; kiểu 64 bit gọi là binary64 (`double`, `Number` của JS, `float` của Python). JavaScript, Python, Java đều in `0.30000000000000004`, vì chúng in chuỗi NGẮN NHẤT đọc lại vẫn ra đúng số đã lưu. Cách in khác thì chữ khác: C `printf("%f")` in `0.300000` (6 chữ số), dù giá trị lưu là cùng một số. Cùng một giá trị lưu ở các ngôn ngữ ⇒ đây là hệ quả của cách biểu diễn, không phải lỗi riêng ngôn ngữ nào.',
      en: 'Real numbers in a computer are usually IEEE-754 binary floating point; the 64-bit type is binary64 (`double`, JS `Number`, Python `float`). JavaScript, Python and Java all print `0.30000000000000004`, because they print the SHORTEST string that reads back as the stored number. Other formatting prints differently: C `printf("%f")` shows `0.300000` (6 digits) for the very same stored value. Same stored value across languages ⇒ a consequence of the representation, not a bug in any one language.',
    },
    2700,
    [lines([1, 2]), out('> 0.1 + 0.2', 'info'), out('0.30000000000000004', 'err'), out('C printf("%f") → 0.300000 (cùng giá trị lưu)', 'muted')],
    { sfx: 'click' }
  );

  push(
    'thirds',
    { vi: 'So sánh với 1/3 trong hệ mười', en: 'Compare with 1/3 in base ten' },
    {
      vi: 'Tạm rời 0.1 + 0.2 để nhìn một ví dụ hệ mười quen thuộc. Bạn không viết trọn được 1/3 bằng số thập phân: 0,333… kéo dài vô hạn. Cắt ở 3 chữ số thì 0,333 + 0,333 + 0,333 = 0,999 chứ không phải 1. Đó không phải lỗi của hệ thập phân — chỉ là mẫu 3 không phải tích các thừa số của 10 (2 và 5). Bước sau quay lại 0,1 trong hệ hai.',
      en: 'Step away from 0.1 + 0.2 for a familiar base-ten example. You cannot write 1/3 exactly in decimal: 0.333… goes on forever. Cut at 3 digits and 0.333 + 0.333 + 0.333 = 0.999, not 1. That is no decimal bug — the denominator 3 is not built from 10’s factors (2 and 5). The next step returns to 0.1 in base two.',
    },
    2800,
    [lines([]), bit('f1', '1/3 hệ 10', '0,333…  vô hạn', 'muted'), out('(ví dụ hệ 10, cắt 3 chữ số)', 'muted'), out('0,333 + 0,333 + 0,333 = 0,999 ≠ 1', 'muted')],
    { sfx: 'blip' }
  );

  push(
    'binary',
    { vi: 'Trong hệ nhị phân, 0,1 chính là số vô hạn tuần hoàn đó', en: 'In binary, 0.1 is exactly that kind of repeating number' },
    {
      vi: 'Một phân số TỐI GIẢN chỉ kết thúc (hữu hạn) ở hệ hai khi mẫu là luỹ thừa của 2: 0,5 · 0,25 · 0,125. Còn 0,1 = 1/10, mà 10 = 2 × 5 — thừa số 5 làm nó lặp mãi: `0.0001100110011…`. binary64 có 1 bit dấu, 11 bit mũ và 52 bit PHÂN SỐ được lưu; với số chuẩn hoá còn 1 bit “ẩn” luôn là 1, tổng cộng 53 bit độ chính xác. Literal `0.1` được LÀM TRÒN về số binary64 gần nhất (chế độ mặc định: gần nhất, hoà thì chọn chẵn) — số đó hơi lớn hơn 0,1.',
      en: 'A fraction IN LOWEST TERMS terminates in base two only if its denominator is a power of 2: 0.5, 0.25, 0.125. But 0.1 = 1/10, and 10 = 2 × 5 — the factor 5 makes it repeat forever: `0.0001100110011…`. binary64 has 1 sign bit, 11 exponent bits and 52 stored FRACTION bits; normal numbers add 1 “hidden” bit that is always 1, for 53 bits of precision. The literal `0.1` is ROUNDED to the nearest binary64 value (default mode: nearest, ties to even) — which is slightly larger than 0.1.',
    },
    3100,
    [
      lines([4, 5]),
      bit('f2', '0,1 hệ 2', '0.000110011…  vô hạn', 'warn'),
      bit('f3', '0.1 (lưu)', '0,1000000000000000055…', 'err'),
      note('a', 'g1', 'mẫu là luỹ thừa 2 (và đủ 53 bit) ⇒ lưu chính xác', '0,5 · 0,25 · 0,125 → đúng tuyệt đối', 'ok'),
      out('0.1 lưu thật = 0.1000000000000000055511151231257827', 'warn'),
    ],
    {
      sfx: 'buzz',
      teachingNote: {
        vi: 'Hỏi lớp: vậy 0.5 + 0.25 có sai số không? Không — cả hai đều biểu diễn chính xác.',
        en: 'Ask the class: does 0.5 + 0.25 have error? No — both are exactly representable.',
      },
    }
  );

  push(
    'sum',
    { vi: 'Cộng hai số gần đúng thì được một số gần đúng', en: 'Add two approximations, get an approximation' },
    {
      vi: 'Tách ba việc: (1) CHUYỂN literal — `0.1` thành 0,1000000000000000055…, `0.2` thành 0,2000000000000000111… (cùng hơi lớn); (2) CỘNG — kết quả chính xác của hai số đó được làm tròn về binary64 gần nhất: 0,3000000000000000444…, KHÁC số mà literal `0.3` cho ra (0,2999999999999999888…); (3) HIỂN THỊ — JS/Python in chuỗi ngắn nhất phân biệt được hai số đó, nên ra `0.30000000000000004`; chuỗi in ra không nhất thiết là toàn bộ giá trị đang lưu. Máy làm đúng chuẩn ở mọi bước; sai số đến từ làm tròn.',
      en: 'Separate three things: (1) CONVERTING literals — `0.1` becomes 0.1000000000000000055…, `0.2` becomes 0.2000000000000000111… (both slightly high); (2) ADDING — the exact sum of those two is rounded to the nearest binary64: 0.3000000000000000444…, a DIFFERENT value from what the literal `0.3` gives (0.2999999999999999888…); (3) DISPLAYING — JS/Python print the shortest string that tells those two apart, hence `0.30000000000000004`; the printed string need not be the full stored value. The machine follows the standard at every step; the error comes from rounding.',
    },
    2900,
    [
      bit('f4', '0.1 + 0.2 (lưu)', '0,3000000000000000444…', 'err'),
      bit('f5', '0.3 (lưu)', '0,2999999999999999888…', 'info'),
      note('b', 'g2', '0.1 + 0.2 === 0.3 → false', 'so gần đúng: dung sai hợp bài toán', 'err'),
      out('0.1 + 0.2 === 0.3 → false', 'err'),
    ],
    { sfx: 'stream' }
  );

  push(
    'money',
    { vi: 'Chọn kiểu số theo mục đích: tiền, đo lường, so sánh', en: 'Pick the number type for the job: money, measurement, comparison' },
    {
      vi: 'Sai số cỡ 10⁻¹⁷ thường vô hại cho đo lường, đồ hoạ, khoa học — nhưng với TIỀN, nơi quy tắc làm tròn được quy định và hai con số phải khớp từng đơn vị, nó gây chênh lệch. Thường dùng SỐ NGUYÊN theo đơn vị nhỏ nhất (fixed-point) — ví dụ 1999 cent thay cho 19,99 USD; với VND thường là số nguyên đồng — hoặc kiểu DECIMAL (thập phân) với scale và quy tắc làm tròn rõ ràng. Decimal cũng không chính xác vô hạn: 1/3 vẫn phải làm tròn. So sánh hai float: `===` vẫn đúng khi giá trị biểu diễn chính xác (số nguyên nhỏ, 0.5 + 0.25 === 0.75); còn với kết quả tính gần đúng thì so bằng DUNG SAI chọn theo bài toán (Python `math.isclose`) — không có epsilon vạn năng.',
      en: 'An error around 10⁻¹⁷ is usually harmless for measurement, graphics, science — but for MONEY, where rounding rules are prescribed and figures must match to the unit, it creates discrepancies. Common choices: INTEGERS of the smallest unit (fixed-point) — e.g. 1999 cents instead of 19.99 USD; VND usually as whole đồng — or a DECIMAL type with an explicit scale and rounding rule. Decimal is not infinitely exact either: 1/3 still rounds. Comparing floats: `===` is fine when values are exactly representable (small integers, 0.5 + 0.25 === 0.75); for approximate results compare within a TOLERANCE chosen for the problem (Python `math.isclose`) — there is no universal epsilon.',
    },
    3100,
    [lines([7, 8]), out('tiền: 1999 (cent) thay vì 19.99 (USD) · hoặc decimal', 'ok'), out('0.5 + 0.25 === 0.75 → true (chính xác)', 'ok'), out('math.isclose(0.1 + 0.2, 0.3) → True', 'info')],
    { sfx: 'lock' }
  );

  return steps;
}

export const numberBitsScenario: Scenario = {
  id: 'number-bits',
  name: { vi: 'Số âm và số thực trong máy tính', en: 'Negative and fractional numbers in a computer' },
  tagline: {
    vi: 'Bù hai được chọn chủ yếu vì phép cộng modulo dùng chung một mạch cho cả hai dấu — và hệ quả là tràn có dấu. Còn 0.1 + 0.2 ≠ 0.3 trong binary64 vì 0,1 ở hệ hai là phân số vô hạn tuần hoàn, y như 1/3 ở hệ mười, nên phải làm tròn.',
    en: 'Two’s complement won mainly because modular addition lets one circuit serve both signs — with signed overflow as the consequence. And 0.1 + 0.2 ≠ 0.3 in binary64 because 0.1 repeats forever in base two, like 1/3 in base ten, so it must be rounded.',
  },
  icon: Binary,
  accent: '#34d399',
  group: 'computer',
  keywords: ['so am', 'bu hai', 'two complement', 'dau do lon', 'sign magnitude', 'tran so', 'overflow', 'carry', 'IEEE 754', 'binary64', 'double', 'float', 'so thuc', 'dau phay dong', '0.1 + 0.2', 'decimal', 'Math.abs', 'CSI104', 'CEA201'],
  flowLabels: {
    INTERNAL: { vi: 'Bước biểu diễn số', en: 'Number-encoding step' },
  },
  references: [
    {
      title: 'Python 3 docs (3.15) — Floating-Point Arithmetic: Issues and Limitations',
      url: 'https://docs.python.org/3/tutorial/floatingpoint.html',
      kind: 'official',
      note: {
        vi: '53 bit ở hầu hết máy; 1/10 = 3602879701896397 / 2**55; hiển thị đã làm tròn; math.isclose cho giá trị không chính xác.',
        en: '53 bits on most machines; 1/10 = 3602879701896397 / 2**55; displayed values are rounded; math.isclose for inexact values.',
      },
    },
    {
      title: 'Java SE 17 API — java.lang.Math (abs, absExact, addExact)',
      url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Math.html#abs(int)',
      kind: 'official',
      note: {
        vi: 'abs(Integer.MIN_VALUE) trả về chính nó (âm); absExact ném ArithmeticException.',
        en: 'abs(Integer.MIN_VALUE) returns itself (negative); absExact throws ArithmeticException.',
      },
    },
    {
      title: 'Java Language Specification SE 17 — §15.18.2 Additive Operators for Numeric Types',
      url: 'https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.18.2',
      kind: 'official',
      note: {
        vi: 'Tràn số nguyên: lấy các bit thấp của tổng theo bù hai, dấu kết quả khác dấu tổng toán học.',
        en: 'Integer overflow keeps the low-order bits in two’s complement; the sign differs from the true sum.',
      },
    },
    {
      title: 'The Rust Programming Language — 3.2 Data Types (Integer Overflow)',
      url: 'https://doc.rust-lang.org/book/ch03-02-data-types.html',
      kind: 'learn',
      note: {
        vi: 'Debug: panic khi tràn; --release: quấn vòng bù hai; có checked_/wrapping_/saturating_.',
        en: 'Debug: panic on overflow; --release: two’s complement wrapping; checked_/wrapping_/saturating_ methods.',
      },
    },
  ],
  lesson: {
    course: 'introduction-to-computer-science',
    subject: 'CSI104',
    code: '3.1',
    slug: 'csi104-3-1-luu-so',
    title: { vi: 'Lưu số: số nguyên & số thực', en: 'Storing numbers: integers & floats' },
  },
  nodes: [],
  edges: [],
  panels,
  options: [
    {
      id: 'view',
      label: { vi: 'Loại số', en: 'Kind of number' },
      defaultValue: 'twos',
      choices: [
        {
          value: 'twos',
          label: 'Số âm — bù hai',
          fullLabel: 'Vì sao đảo bit rồi cộng 1',
          color: '#34d399',
          hint: { vi: '127 + 1 → −128 trong 8 bit', en: '127 + 1 → −128 in 8 bits' },
        },
        {
          value: 'float',
          label: 'Số thực — IEEE-754',
          fullLabel: 'Vì sao 0.1 + 0.2 ≠ 0.3',
          color: '#f59e0b',
          hint: { vi: 'tiền: số nguyên hoặc decimal', en: 'money: integers or decimal' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.view === 'float' ? buildFloat() : buildTwos()),
};
