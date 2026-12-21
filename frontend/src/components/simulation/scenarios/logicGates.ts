/**
 * Máy tính · CSI104 — từ cổng logic tới bộ cộng.
 *
 * Đây là bài nối hai thế giới: bên dưới là điện, bên trên là số học. Câu hỏi
 * cần trả lời là "làm sao một mớ transistor lại biết cộng?", và đường đi ngắn
 * hơn người ta tưởng — chỉ ba tầng:
 *
 *   transistor  → công tắc điện đóng/mở
 *   cổng logic  → AND, OR, XOR, NOT dựng từ vài transistor
 *   bộ cộng     → dựng từ vài cổng, và cộng được số nhiều bit
 *
 * Điểm đáng nhấn: bộ cộng là mạch TỔ HỢP — đầu ra chỉ phụ thuộc đầu vào hiện
 * tại, nó là một bảng chân trị được nối dây lại (khác mạch TUẦN TỰ như bộ đếm,
 * có lưu trạng thái). Phép cộng nhị phân dựng từ nhận xét: cộng hai bit (chưa
 * có nhớ vào) cho tổng đúng bằng XOR, và nhớ đúng bằng AND.
 * Rà soát 21/12/2026 theo MIT OCW 6.004 Spring 2017 (c2 digital abstraction,
 * c8 ripple-carry Θ(N) · carry-lookahead Θ(log N)).
 */

import { CircuitBoard } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

const GATE_CODE = [
  '// Ba cổng dùng trong bài (cùng với NOT)',
  'AND(a,b)  → 1 chỉ khi cả hai là 1',
  'OR (a,b)  → 1 khi ít nhất một là 1',
  'XOR(a,b)  → 1 khi hai bit KHÁC nhau',
  '',
  '// Nhận xét làm nên số học:',
  '  0+0=0   0+1=1   1+0=1   1+1=10',
  '  tổng  = XOR(a,b)',
  '  nhớ   = AND(a,b)',
];

const ADD_CODE = [
  '// Cộng 2 số 4 bit:  0110 + 0011',
  '',
  '   0 1 1 0     (6)',
  ' + 0 0 1 1     (3)',
  ' ─────────',
  '   1 0 0 1     (9)',
  '',
  '// trọng số bit: 8 4 2 1 → 0110 = 4+2 = 6',
  '// mỗi cột = một bộ cộng đầy đủ (a, b, cin)',
  '// cout của cột này là cin của cột bên trái',
];

const panels = (opts: ScenarioOptions): PanelSpec[] => [
  {
    id: 'code',
    kind: 'code',
    title: opts.view === 'adder' ? { vi: 'Phép cộng cần làm', en: 'The addition to perform' } : { vi: 'Ba cổng cơ bản', en: 'Three basic gates' },
    file: 'logic',
    x: 0,
    y: 0,
    w: 470,
    h: 272,
    lines: opts.view === 'adder' ? ADD_CODE : GATE_CODE,
  },
  {
    id: 'truth',
    kind: 'table',
    title: { vi: 'Bảng chân trị', en: 'Truth table' },
    hint:
      opts.view === 'adder'
        ? { vi: 'mỗi hàng = một cột của phép cộng', en: 'one row per column of the sum' }
        : { vi: 'mọi tổ hợp đầu vào → đầu ra', en: 'every input combination → output' },
    x: 0,
    y: 284,
    w: 470,
    h: 276,
    accent: '#a78bfa',
    columns:
      opts.view === 'adder'
        ? [
            { key: 'i', label: 'cột · a b cin', flex: 1.1 },
            { key: 'o', label: 'tổng · cout', flex: 0.9 },
          ]
        : [
            { key: 'i', label: 'a  b', flex: 0.8 },
            { key: 'o', label: 'ra', flex: 1.2 },
          ],
  },
  {
    id: 'circuit',
    kind: 'lanes',
    title: opts.view === 'adder' ? { vi: 'Bốn cột, bốn bộ cộng', en: 'Four columns, four adders' } : { vi: 'Tín hiệu chạy qua cổng', en: 'Signals through the gates' },
    x: 482,
    y: 0,
    w: 518,
    h: 320,
    accent: '#34d399',
    layout: 'rows',
    lanes:
      opts.view === 'adder'
        ? [
            { id: 'c0', label: 'cột 0', sub: { vi: 'bit thấp nhất', en: 'least significant' }, accent: '#34d399' },
            { id: 'c1', label: 'cột 1', sub: { vi: '', en: '' }, accent: '#38bdf8' },
            { id: 'c2', label: 'cột 2', sub: { vi: '', en: '' }, accent: '#a78bfa' },
            { id: 'c3', label: 'cột 3', sub: { vi: 'bit cao nhất', en: 'most significant' }, accent: '#f59e0b' },
          ]
        : [
            { id: 'in', label: 'đầu vào', sub: { vi: 'a và b', en: 'a and b' }, accent: '#94a3b8' },
            { id: 'gate', label: 'cổng', sub: { vi: 'AND · OR · XOR', en: 'AND · OR · XOR' }, accent: '#a78bfa' },
            { id: 'sum', label: 'đầu ra', sub: { vi: 'tổng và nhớ', en: 'sum and carry' }, accent: '#34d399' },
          ],
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'Kết quả', en: 'Result' },
    file: 'mạch',
    x: 482,
    y: 332,
    w: 518,
    h: 228,
    accent: '#38bdf8',
    maxLines: 6,
  },
];

type Tone = 'ok' | 'warn' | 'err' | 'muted' | 'info';
const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const out = (label: string, tone: Tone = 'muted'): PanelOp => ({ p: 'out', op: 'push', item: { label, tone } });
const trow = (id: string, i: string, o: string, tone: Tone): PanelOp => ({
  p: 'truth',
  op: 'push',
  item: { id, label: i, cells: [i, o], tone },
});
const wipeTruth = (): PanelOp => ({ p: 'truth', op: 'clear' });
const sig = (lane: string, id: string, label: string, sub: string, tone: Tone): PanelOp => ({
  p: 'circuit',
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

/* ── A — CỔNG LOGIC ──────────────────────────────────────────── */

function buildGates(): SimStep[] {
  const { steps, push } = collector();

  push(
    'switch',
    { vi: 'Dưới cùng chỉ có công tắc', en: 'At the very bottom there are only switches' },
    {
      vi: 'BIT là một chữ số nhị phân: chỉ có 0 hoặc 1. Trong mạch số, bit được mã hoá bằng MỨC ĐIỆN ÁP (không phải “có dòng hay không”): điện áp dưới một ngưỡng thấp đọc là 0, trên một ngưỡng cao đọc là 1, khoảng giữa bị cấm để nhiễu nhỏ không làm đổi bit. Đó là quy ước “logic dương” thường gặp; ngưỡng cụ thể tuỳ công nghệ. Transistor (MOSFET) đóng vai công tắc điều khiển bằng điện áp ở chân cổng: đủ áp thì dẫn, không thì ngắt. Máy tính dựng từ hàng tỉ công tắc như vậy.',
      en: 'A BIT is a binary digit: only 0 or 1. Digital circuits encode a bit as a VOLTAGE LEVEL (not “current or no current”): below a low threshold reads as 0, above a high threshold reads as 1, and the band in between is forbidden so small noise cannot flip a bit. That is the common “positive logic” convention; exact thresholds depend on the technology. A transistor (MOSFET) acts as a switch controlled by the voltage on its gate: enough voltage and it conducts, otherwise it is off. Computers are built from billions of such switches.',
    },
    2600,
    [lines([1]), sig('in', 'i0', 'mức điện áp', 'thấp = 0 · cao = 1', 'muted'), out('transistor = công tắc điều khiển bằng điện áp', 'muted')],
    { sfx: 'click' }
  );

  push(
    'and',
    { vi: 'AND — hình dung bằng hai công tắc nối tiếp', en: 'AND — pictured as two switches in series' },
    {
      vi: 'BẢNG CHÂN TRỊ liệt kê mọi tổ hợp đầu vào và đầu ra tương ứng — với 2 đầu vào là 4 hàng. Hình dung: hai công tắc nối tiếp (đóng = cho qua), đèn ở đầu ra chỉ sáng khi CẢ HAI cùng đóng — đúng phép AND, chỉ một hàng ra 1. Đây là ẩn dụ để nhớ; trong chip CMOS thật, AND thường dựng bằng NAND (nhánh transistor nối tiếp + song song) rồi thêm một cổng NOT. Không cần lập trình gì — hành vi đến từ cách nối dây.',
      en: 'A TRUTH TABLE lists every input combination and its output — 4 rows for 2 inputs. Picture two switches in series (closed = pass): the lamp at the output lights only when BOTH are closed — exactly AND, with a single row giving 1. This is a memory aid; in a real CMOS chip AND is usually built as a NAND (series + parallel transistor branches) followed by a NOT. Nothing is programmed — the behaviour comes from the wiring.',
    },
    2900,
    [
      lines([2]),
      trow('a1', '0  0', '0', 'muted'),
      trow('a2', '0  1', '0', 'muted'),
      trow('a3', '1  0', '0', 'muted'),
      trow('a4', '1  1', '1  ← chỉ dòng này', 'ok'),
      sig('gate', 'g1', 'AND', 'ẩn dụ: 2 công tắc nối tiếp', 'info'),
      out('AND: chỉ 1 khi cả hai là 1', 'info'),
    ],
    { sfx: 'blip' }
  );

  push(
    'xor',
    { vi: 'XOR — 1 khi hai bit KHÁC nhau', en: 'XOR — 1 when the two bits DIFFER' },
    {
      vi: 'Cổng này ít trực giác hơn nhưng lại là cổng quan trọng nhất cho số học. Nó trả về 1 đúng khi hai đầu vào khác nhau. Hãy giữ bảng này trong đầu và so với bảng cộng ở bước sau — chúng sẽ trùng khớp.',
      en: 'Less intuitive, yet the most important gate for arithmetic. It returns 1 exactly when the inputs differ. Keep this table in mind and compare it with the addition table in the next step — they will match.',
    },
    2900,
    [
      lines([4]),
      wipeTruth(),
      trow('x1', '0  0', '0', 'muted'),
      trow('x2', '0  1', '1', 'ok'),
      trow('x3', '1  0', '1', 'ok'),
      trow('x4', '1  1', '0', 'muted'),
      sig('gate', 'g2', 'XOR', '1 khi khác nhau', 'info'),
      out('XOR: 1 khi hai bit khác nhau', 'info'),
    ],
    { sfx: 'blip' }
  );

  push(
    'insight',
    { vi: 'Nhận xét làm nên phép cộng nhị phân', en: 'The observation behind binary addition' },
    {
      vi: 'Bảng cộng hai bit (chưa có số nhớ từ cột trước): 0+0=0, 0+1=1, 1+0=1, 1+1=10 (tức tổng 0, NHỚ 1 sang cột kế). So cột tổng với bảng XOR — trùng khít. So cột nhớ với bảng AND — cũng trùng khít. Vậy chỉ cần đặt một XOR và một AND SONG SONG, cùng nhận chung hai đầu vào a, b (không nối tiếp nhau). Lưu ý: điều này chỉ đủ khi cộng HAI bit; cột có thêm nhớ vào thì cần mạch lớn hơn (bước sau).',
      en: 'The two-bit addition table (no carry coming in yet): 0+0=0, 0+1=1, 1+0=1, 1+1=10 (sum 0, CARRY 1 into the next column). Compare the sum column with XOR — identical. Compare the carry column with AND — also identical. So you just place one XOR and one AND IN PARALLEL, both fed the same inputs a and b (not chained). Note: this only covers adding TWO bits; a column that also receives a carry needs a bigger circuit (next step).',
    },
    3200,
    [
      lines([6, 7, 8, 9]),
      wipeTruth(),
      trow('h1', '0  0', 'tổng 0 · nhớ 0', 'muted'),
      trow('h2', '0  1', 'tổng 1 · nhớ 0', 'ok'),
      trow('h3', '1  0', 'tổng 1 · nhớ 0', 'ok'),
      trow('h4', '1  1', 'tổng 0 · nhớ 1', 'warn'),
      sig('gate', 'g3', 'XOR ∥ AND', 'song song · chung a, b', 'info'),
      sig('sum', 's1', 'tổng = XOR(a,b)', '', 'ok'),
      sig('sum', 's2', 'nhớ = AND(a,b)', '', 'ok'),
      out('bảng cộng = XOR (tổng) + AND (nhớ)', 'ok'),
    ],
    {
      sfx: 'success',
      teachingNote: {
        vi: 'Khoảnh khắc của cả bài: mạch cộng không “hiểu” số — nó là bảng chân trị được nối dây (mạch tổ hợp). Bộ đếm thì khác: là mạch tuần tự, có lưu trạng thái.',
        en: 'The key moment: the adder does not “understand” numbers — it is a truth table in wiring (combinational logic). A counter is different: sequential logic that stores state.',
      },
    }
  );

  push(
    'half',
    { vi: 'Ghép lại: bộ cộng bán phần', en: 'Put them together: a half adder' },
    {
      vi: 'Một XOR cho tổng, một AND cho nhớ — đó là BỘ CỘNG BÁN PHẦN (half adder): cộng được hai bit. “Bán phần” vì nó không có đầu vào cho số nhớ từ cột trước. BỘ CỘNG ĐẦY ĐỦ (full adder) nhận ba bit a, b, cin (nhớ vào) và cho tổng + cout (nhớ ra); một cách dựng phổ biến là 2 XOR, 2 AND, 1 OR. Bốn bộ đầy đủ nối chuỗi cộng được số 4 bit — chọn “Bộ cộng 4 bit” để xem.',
      en: 'One XOR for the sum, one AND for the carry — that is a HALF ADDER: it adds two bits. “Half” because it has no input for a carry from the previous column. A FULL ADDER takes three bits a, b, cin (carry in) and outputs sum + cout (carry out); a common build is 2 XOR, 2 AND, 1 OR. Chain four full adders and you add 4-bit numbers — pick “4-bit adder” to see it.',
    },
    2900,
    [out('bán phần = 1 XOR + 1 AND · đầy đủ: thêm cin', 'ok')],
    { sfx: 'lock' }
  );

  return steps;
}

/* ── B — BỘ CỘNG 4 BIT ───────────────────────────────────────── */

function buildAdder(): SimStep[] {
  const { steps, push } = collector();

  push(
    'setup',
    { vi: 'Cộng 0110 với 0011 — làm y như cộng tay', en: 'Add 0110 to 0011 — exactly like adding on paper' },
    {
      vi: 'Mỗi vị trí bit có TRỌNG SỐ là lũy thừa của 2: từ phải sang trái 1, 2, 4, 8. Nên 0110 = 4 + 2 = 6 và 0011 = 2 + 1 = 3. Bốn cột, mỗi cột một bộ cộng đầy đủ nhận ba đầu vào: bit a, bit b và cin (nhớ vào, từ cột bên phải; cột 0 có cin = 0). Nó trả về bit tổng của cột này và cout (nhớ ra) sang cột bên trái. Bảng chân trị sẽ ghi từng cột một.',
      en: 'Each bit position has a WEIGHT that is a power of 2: right to left 1, 2, 4, 8. So 0110 = 4 + 2 = 6 and 0011 = 2 + 1 = 3. Four columns, one full adder each, with three inputs: bit a, bit b and cin (carry in, from the column to the right; column 0 has cin = 0). It outputs this column’s sum bit and cout (carry out) to the column on its left. The truth table will log each column in turn.',
    },
    2700,
    [
      lines([3, 4, 5, 6, 8]),
      out('0110 (6) + 0011 (3)', 'info'),
    ],
    { sfx: 'click' }
  );

  push(
    'col0',
    { vi: 'Cột 0: 0 + 1 = 1, không nhớ', en: 'Column 0: 0 + 1 = 1, no carry' },
    {
      vi: 'XOR(0,1) cho tổng 1, AND(0,1) cho nhớ 0. Cột này xong, và vì không sinh nhớ nên cột kế bên không bị ảnh hưởng gì.',
      en: 'XOR(0,1) gives sum 1, AND(0,1) gives carry 0. This column is done, and since it produces no carry the next column is unaffected.',
    },
    2600,
    [trow('k0', 'cột 0 · 0 1 0', '1 · 0', 'ok'), sig('c0', 'p0', '0 + 1 = 1', 'nhớ ra: 0', 'ok'), out('cột 0 → tổng 1 · nhớ 0', 'ok')],
    { sfx: 'blip' }
  );

  push(
    'col1',
    { vi: 'Cột 1: 1 + 1 = 0 và nhớ 1', en: 'Column 1: 1 + 1 = 0 carry 1' },
    {
      vi: 'Đây là chỗ số nhớ ra đời. XOR(1,1) = 0 nên bit tổng là 0; AND(1,1) = 1 nên có nhớ. Số nhớ này chạy sang cột 2 và trở thành đầu vào thứ ba của bộ cộng ở đó.',
      en: 'This is where a carry is born. XOR(1,1) = 0 so the sum bit is 0; AND(1,1) = 1 so there is a carry. That carry travels into column 2 and becomes the third input of the adder there.',
    },
    2800,
    [trow('k1', 'cột 1 · 1 1 0', '0 · 1', 'warn'), sig('c1', 'p1', '1 + 1 = 0', 'nhớ ra: 1  →', 'warn'), out('cột 1 → tổng 0 · nhớ 1 sang cột 2', 'warn')],
    { sfx: 'ping' }
  );

  push(
    'col2',
    { vi: 'Cột 2: 1 + 0 + nhớ 1 = 0, lại nhớ tiếp', en: 'Column 2: 1 + 0 + carry 1 = 0, carry again' },
    {
      vi: 'Bộ cộng ở đây phải cộng ba bit chứ không phải hai — đó chính là khác biệt giữa bộ cộng đầy đủ và bán phần. 1 + 0 + 1 = 10, nên tổng 0 và lại sinh nhớ. Chuỗi nhớ tiếp tục lan sang trái.',
      en: 'This adder must sum three bits, not two — that is precisely what makes a full adder full. 1 + 0 + 1 = 10, so the sum is 0 and another carry is produced. The carry chain keeps propagating leftward.',
    },
    2800,
    [trow('k2', 'cột 2 · 1 0 1', '0 · 1', 'warn'), sig('c2', 'p2', '1 + 0 + 1 = 0', 'nhớ ra: 1  →', 'warn'), out('cột 2 → tổng 0 · nhớ 1 sang cột 3', 'warn')],
    { sfx: 'ping' }
  );

  push(
    'col3',
    { vi: 'Cột 3: 0 + 0 + nhớ 1 = 1 → kết quả 1001 = 9', en: 'Column 3: 0 + 0 + carry 1 = 1 → result 1001 = 9' },
    {
      vi: 'Cột cuối nhận số nhớ và cho ra 1, nhớ ra 0. Ghép bốn bit tổng: 1001 = 8 + 1 = 9. Phép tính do bốn bộ cộng đầy đủ nối dây cố định thực hiện (với cách dựng 5 cổng/bộ là 20 cổng) — không có phần mềm nào chạy ở tầng này.',
      en: 'The last column takes the carry and yields 1, carry out 0. Assemble the four sum bits: 1001 = 8 + 1 = 9. The work was done by four full adders in fixed wiring (20 gates with the 5-gate build) — no software runs at this level.',
    },
    3000,
    [trow('k3', 'cột 3 · 0 0 1', '1 · 0', 'ok'), sig('c3', 'p3', '0 + 0 + 1 = 1', 'xong', 'ok'), out('kết quả: 1001 = 9  ✅', 'ok')],
    { sfx: 'success' }
  );

  push(
    'ripple',
    { vi: 'Vì sao bộ cộng “nhớ lan” chậm dần khi số nhiều bit', en: 'Why a ripple-carry adder slows down as numbers widen' },
    {
      vi: 'Mỗi cổng cần một khoảng thời gian hữu hạn để đầu ra ổn định (độ trễ lan truyền). Các phần không phụ thuộc nhau, như XOR(a,b) của mọi cột, tính SONG SONG được; nhưng ĐƯỜNG XẤU NHẤT là chuỗi nhớ: cột 3 phải đợi cin từ cột 2, cột 2 đợi cột 1. Trong bộ cộng nhớ lan (ripple-carry) N bit, trễ ≈ (N−1) × trễ cin→cout + trễ bit tổng cuối, tức tăng tuyến tính Θ(N) — với 64 bit là ~63 chặng. Trễ này có thể nằm trên ĐƯỜNG TỚI HẠN quyết định xung nhịp, tuỳ thiết kế. Bộ cộng nhìn trước số nhớ / prefix (carry-lookahead, Kogge-Stone…) tốn nhiều cổng hơn để giảm trễ xuống cỡ Θ(log N) — nhanh hơn nhiều, nhưng vẫn không tức thì.',
      en: 'Every gate needs a finite time for its output to settle (propagation delay). Independent parts, such as XOR(a,b) in every column, can be computed IN PARALLEL; but the WORST-CASE PATH is the carry chain: column 3 waits for cin from column 2, which waits for column 1. In an N-bit ripple-carry adder the delay ≈ (N−1) × the cin→cout delay + the final sum bit, i.e. it grows linearly, Θ(N) — about 63 hops for 64 bits. This delay may sit on the CRITICAL PATH that sets the clock, depending on the design. Lookahead / prefix adders (carry-lookahead, Kogge-Stone…) spend more gates to cut the delay to roughly Θ(log N) — much faster, but still not instant.',
    },
    3100,
    [lines([9, 10]), out('nhớ lan: trễ Θ(N) · 64 bit ≈ 63 chặng cin→cout', 'warn'), out('lookahead / prefix: ≈ Θ(log N), tốn thêm cổng', 'info')],
    { sfx: 'lock' }
  );

  return steps;
}

export const logicGatesScenario: Scenario = {
  id: 'logic-gates',
  name: { vi: 'Cổng logic — làm sao transistor biết cộng', en: 'Logic gates — how transistors learn to add' },
  tagline: {
    vi: 'Cộng hai bit cho tổng đúng bằng XOR và nhớ đúng bằng AND. Từ nhận xét đó, nối dây thành bộ cộng bán phần, bộ cộng đầy đủ rồi bộ cộng 4 bit — và thấy vì sao số nhớ lan làm bộ cộng chậm dần.',
    en: 'Adding two bits gives a sum identical to XOR and a carry identical to AND. From there, wire up a half adder, a full adder and a 4-bit adder — and see why the rippling carry slows the adder down.',
  },
  icon: CircuitBoard,
  accent: '#a78bfa',
  group: 'computer',
  keywords: ['cong logic', 'logic gate', 'AND', 'OR', 'XOR', 'NOT', 'NAND', 'bang chan tri', 'truth table', 'bo cong', 'half adder', 'full adder', 'ripple carry', 'carry lookahead', 'nhi phan', 'binary', 'CEA201', 'CSI104'],
  // Mọi bước là tín hiệu trong mạch — không có HTTP ở đây.
  flowLabels: {
    INTERNAL: { vi: 'Tín hiệu trong mạch', en: 'Signal in the circuit' },
  },
  references: [
    {
      title: 'MIT OCW 6.004 Computation Structures (Spring 2017) — 8.1 Annotated Slides',
      url: 'https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c8/c8s1/#7',
      kind: 'learn',
      note: {
        vi: 'Đường nhớ xấu nhất của ripple-carry: trễ (N−1)·t(cin→cout) + bit tổng cuối, Θ(N); carry-select / lookahead Θ(log N).',
        en: 'Ripple-carry worst path: (N−1)·t(cin→cout) + final sum bit, Θ(N); carry-select / lookahead Θ(log N).',
      },
    },
    {
      title: 'MIT OCW 6.004 (Spring 2017) — 2.1 The Digital Abstraction',
      url: 'https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c2/c2s1/',
      kind: 'learn',
      note: {
        vi: 'Bit = mức điện áp: ≤ V_L là 0, ≥ V_H là 1, khoảng giữa là vùng cấm; biên nhiễu.',
        en: 'Bits as voltage levels: ≤ V_L is 0, ≥ V_H is 1, forbidden zone in between; noise margins.',
      },
    },
    {
      title: 'MIT OCW 6.004 (Spring 2017) — 3.1 CMOS',
      url: 'https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c3/c3s1/',
      kind: 'learn',
      note: {
        vi: 'MOSFET là công tắc điều khiển bằng điện áp; cổng CMOS đơn chỉ làm hàm đảo (NAND), nên AND = NAND + NOT.',
        en: 'MOSFET as a voltage-controlled switch; a single CMOS gate is inverting (NAND), so AND = NAND + NOT.',
      },
    },
    {
      title: 'Nand2Tetris — Projects 1–2: Boolean Logic, Boolean Arithmetic',
      url: 'https://www.nand2tetris.org/course',
      kind: 'learn',
      note: {
        vi: 'Tự dựng cổng rồi half/full adder từ NAND, có trình mô phỏng.',
        en: 'Build gates, then half/full adders, from NAND in a simulator.',
      },
    },
  ],
  lesson: {
    course: 'computer-organization-and-architecture',
    subject: 'CEA201',
    code: '9.1',
    slug: 'cea201-9-1-boolean-gates',
    title: { vi: 'Đại số Boole & cổng logic', en: 'Boolean algebra & logic gates' },
  },
  nodes: [],
  edges: [],
  panels,
  options: [
    {
      id: 'view',
      label: { vi: 'Tầng nào', en: 'Which level' },
      defaultValue: 'gates',
      choices: [
        {
          value: 'gates',
          label: 'Cổng logic',
          fullLabel: 'Từ công tắc tới AND / XOR',
          color: '#a78bfa',
          hint: { vi: 'tổng = XOR · nhớ = AND', en: 'sum = XOR · carry = AND' },
        },
        {
          value: 'adder',
          label: 'Bộ cộng 4 bit',
          fullLabel: 'Số nhớ lan qua từng cột',
          color: '#34d399',
          hint: { vi: '0110 + 0011 = 1001', en: '0110 + 0011 = 1001' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.view === 'adder' ? buildAdder() : buildGates()),
};
