/**
 * Máy tính · CEA201 — chu trình lấy lệnh, giải mã, thực thi.
 *
 * Câu hỏi mà bài này trả lời: "CPU chạy chương trình" nghĩa là gì, cụ thể,
 * ở mức từng bước? Câu trả lời gọn hơn người ta tưởng — CPU chỉ lặp đi lặp
 * lại đúng ba việc, mãi mãi, cho tới khi tắt máy:
 *
 * (Mô hình dùng một bộ lệnh GIẢ LẬP đơn giản để học — không phải x86 hay ARM.)
 *
 *   FETCH   — đọc lệnh tại địa chỉ mà PC đang trỏ, rồi tăng PC lên.
 *   DECODE  — nhìn mã lệnh, xác định đây là phép gì và toán hạng ở đâu.
 *   EXECUTE — cho ALU tính, hoặc đọc/ghi bộ nhớ, hoặc nhảy tới chỗ khác.
 *
 * Hai chi tiết hay bị bỏ qua nhưng lại là chìa khoá:
 *
 * 1. Trong mô hình này PC được tăng NGAY ở bước fetch (quy ước cụ thể tuỳ ISA). Nhờ vậy
 *    lệnh nhảy chỉ cần ghi đè PC là xong — không có cơ chế "nhảy" riêng biệt
 *    nào cả, nhảy chỉ là gán giá trị cho một thanh ghi.
 * 2. Bộ nhớ không phân biệt lệnh với dữ liệu. Cùng một dãy byte, đọc qua
 *    đường lệnh thì thành lệnh, đọc qua đường dữ liệu thì thành số. Đây là
 *    kiến trúc von Neumann, và cũng là gốc rễ của cả một họ lỗ hổng bảo mật.
 *
 * Nhánh thứ hai: đường ống 5 tầng kinh điển. Rà soát 21/12/2026 theo Stanford
 * EE108B (2008) bài 8–10: dòng thời gian chu kỳ 1→6 đúng với interlock +
 * forwarding; LOAD R2 ngay trước ADD là load-use hazard ⇒ vẫn 1 bong bóng.
 */

import { Cpu } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

/* ── Chương trình mẫu ────────────────────────────────────────── */

const ASM = [
  '        ; tính  x = a + b',
  '0x00    LOAD  R1, [0x10]   ; R1 ← a',
  '0x01    LOAD  R2, [0x11]   ; R2 ← b',
  '0x02    ADD   R3, R1, R2   ; R3 ← R1+R2',
  '0x03    STORE [0x12], R3   ; x ← R3',
  '0x04    HALT',
];

/* ── Bố cục ──────────────────────────────────────────────────── */

const PANELS: PanelSpec[] = [
  {
    id: 'code',
    kind: 'code',
    title: { vi: 'Chương trình trong bộ nhớ', en: 'The program in memory' },
    file: 'chương trình',
    x: 0,
    y: 0,
    w: 470,
    h: 236,
    lines: ASM,
  },
  {
    id: 'mem',
    kind: 'table',
    title: { vi: 'Bộ nhớ — lệnh và dữ liệu nằm chung', en: 'Memory — code and data share it' },
    hint: { vi: 'cùng một dãy byte, khác nhau ở cách đọc', en: 'the same bytes, read two ways' },
    x: 0,
    y: 248,
    w: 470,
    h: 312,
    accent: '#38bdf8',
    columns: [
      { key: 'a', label: 'địa chỉ', flex: 0.6 },
      { key: 'v', label: 'nội dung', flex: 1.2 },
    ],
  },
  {
    id: 'regs',
    kind: 'lanes',
    title: { vi: 'Thanh ghi trong CPU', en: 'Registers inside the CPU' },
    hint: { vi: 'mô hình: PC tăng ngay ở bước fetch', en: 'model: PC increments during fetch' },
    x: 482,
    y: 0,
    w: 518,
    h: 330,
    accent: '#f59e0b',
    layout: 'rows',
    lanes: [
      { id: 'pc', label: 'PC', sub: { vi: 'lệnh kế tiếp', en: 'next instruction' }, accent: '#f59e0b' },
      { id: 'ir', label: 'IR', sub: { vi: 'lệnh đang giải mã', en: 'instruction being decoded' }, accent: '#a78bfa' },
      { id: 'alu', label: 'ALU', sub: { vi: 'nơi phép tính xảy ra', en: 'where arithmetic happens' }, accent: '#34d399' },
      { id: 'r', label: 'R1 R2 R3', sub: { vi: 'thanh ghi dùng chung', en: 'general purpose' }, accent: '#38bdf8' },
    ],
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'Từng chu kỳ', en: 'Cycle by cycle' },
    file: 'CPU',
    x: 482,
    y: 342,
    w: 518,
    h: 218,
    accent: '#34d399',
    maxLines: 6,
  },
];

const PIPE_PANELS: PanelSpec[] = [
  {
    id: 'code',
    kind: 'code',
    title: { vi: 'Chương trình trong bộ nhớ', en: 'The program in memory' },
    file: 'chương trình',
    x: 0,
    y: 0,
    w: 470,
    h: 236,
    lines: ASM,
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'Từng chu kỳ', en: 'Cycle by cycle' },
    file: 'CPU',
    x: 0,
    y: 248,
    w: 470,
    h: 312,
    accent: '#34d399',
    maxLines: 9,
  },
  {
    id: 'pipe',
    kind: 'lanes',
    title: { vi: 'Năm tầng của đường ống', en: 'The five pipeline stages' },
    hint: { vi: 'mỗi hàng = trạng thái tầng ở chu kỳ đang xem', en: 'each row = that stage in the current cycle' },
    x: 482,
    y: 0,
    w: 518,
    h: 560,
    accent: '#a78bfa',
    layout: 'rows',
    lanes: [
      { id: 'if', label: 'IF', sub: { vi: 'lấy lệnh', en: 'fetch' }, accent: '#f59e0b' },
      { id: 'id', label: 'ID', sub: { vi: 'giải mã', en: 'decode' }, accent: '#a78bfa' },
      { id: 'ex', label: 'EX', sub: { vi: 'tính toán', en: 'execute' }, accent: '#34d399' },
      { id: 'mem', label: 'MEM', sub: { vi: 'đọc/ghi bộ nhớ', en: 'memory' }, accent: '#38bdf8' },
      { id: 'wb', label: 'WB', sub: { vi: 'ghi lại thanh ghi', en: 'write back' }, accent: '#94a3b8' },
    ],
  },
];

const panels = (opts: ScenarioOptions): PanelSpec[] =>
  opts.mode === 'pipeline' ? PIPE_PANELS : PANELS;

/* ── Tiện ích ────────────────────────────────────────────────── */

type Tone = 'ok' | 'warn' | 'err' | 'muted' | 'info' | 'active';

const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const out = (label: string, tone: Tone = 'muted'): PanelOp => ({ p: 'out', op: 'push', item: { label, tone } });

/** Đặt giá trị mới cho một thanh ghi (xoá giá trị cũ của làn đó trước). */
const reg = (lane: string, label: string, sub: string, tone: Tone = 'info'): PanelOp[] => [
  { p: 'regs', op: 'clear', lane },
  { p: 'regs', op: 'push', lane, item: { label, sub, tone } },
];

const cell = (id: string, addr: string, value: string, tone: Tone): PanelOp => ({
  p: 'mem',
  op: 'push',
  item: { id, label: addr, cells: [addr, value], tone },
});

/** Đưa một lệnh vào một tầng của đường ống. */
const stage = (lane: string, id: string, label: string, sub: string, tone: Tone = 'info'): PanelOp => ({
  p: 'pipe',
  op: 'push',
  lane,
  item: { id, label, sub, tone },
});

const clearStage = (lane: string): PanelOp => ({ p: 'pipe', op: 'clear', lane });

const PIPE_LANES = ['if', 'id', 'ex', 'mem', 'wb'] as const;
type PipeLane = (typeof PIPE_LANES)[number];

/**
 * Vẽ TRỌN trạng thái đường ống ở chu kỳ `n`: xoá cả năm tầng rồi đặt lại từng
 * lệnh — tránh lệch hình kiểu “bong bóng ở EX mà ID vẫn còn lệnh của chu kỳ
 * trước” (rà soát 21/12/2026). Khoá phần tử = `c<n>-<tầng>` để bước sau `tone`.
 */
const cyc = (n: number, at: Partial<Record<PipeLane, [string, string, Tone?]>>): PanelOp[] => {
  const ops: PanelOp[] = PIPE_LANES.map((l) => clearStage(l));
  for (const l of PIPE_LANES) {
    const v = at[l];
    if (v) ops.push(stage(l, `c${n}-${l}`, v[0], `chu kỳ ${n} · ${v[1]}`, v[2] ?? 'info'));
  }
  return ops;
};

type Push = (
  id: string,
  title: I18nText,
  detail: I18nText,
  duration: number,
  ops: PanelOp[],
  extra?: Partial<SimStep>
) => void;

function collector(): { steps: SimStep[]; push: Push } {
  const steps: SimStep[] = [];
  const push: Push = (id, title, detail, duration, ops, extra = {}) => {
    steps.push({ id, title, detail, kind: 'INTERNAL', duration, ops, ...extra });
  };
  return { steps, push };
}

/* ────────────────────────────────────────────────────────────
   A — MỘT LỆNH ĐI TRỌN CHU TRÌNH
   ──────────────────────────────────────────────────────────── */

function buildCycle(): SimStep[] {
  const { steps, push } = collector();

  push(
    'setup',
    { vi: 'Trước khi bắt đầu: chương trình và dữ liệu đều nằm trong bộ nhớ', en: 'Before we start: program and data both live in memory' },
    {
      vi: 'Đây là bộ lệnh GIẢ LẬP (ISA — tập lệnh mà CPU hiểu) rút gọn để học, không phải x86 hay ARM. Ô 0x00 tới 0x04 chứa năm lệnh; ô 0x10 và 0x11 chứa hai số cần cộng. R1, R2, R3 là THANH GHI — ô nhớ siêu nhanh nằm ngay trong CPU. Trong bộ nhớ không có gì đánh dấu “đây là lệnh” hay “đây là số”: cùng là dãy bit — cái quyết định là CPU đọc chúng như lệnh hay như dữ liệu (kiến trúc von Neumann).',
      en: 'This is a SIMULATED, simplified instruction set (ISA — the instructions a CPU understands) for learning, not x86 or ARM. Cells 0x00 to 0x04 hold five instructions; 0x10 and 0x11 hold the two numbers to add. R1, R2, R3 are REGISTERS — tiny, very fast storage inside the CPU. Nothing in memory marks “code” or “data”: both are bit patterns — what decides is whether the CPU reads them as an instruction or as data (von Neumann architecture).',
    },
    2700,
    [
      lines([2, 3, 4, 5, 6]),
      cell('m0', '0x00', 'LOAD R1,[0x10]', 'muted'),
      cell('m1', '0x01', 'LOAD R2,[0x11]', 'muted'),
      cell('m2', '0x02', 'ADD R3,R1,R2', 'muted'),
      cell('m3', '0x10', '7   ← dữ liệu', 'info'),
      cell('m4', '0x11', '5   ← dữ liệu', 'info'),
      ...reg('pc', '0x00', 'trỏ vào lệnh đầu', 'ok'),
      out('reset · PC = 0x00', 'muted'),
    ],
    { sfx: 'click' }
  );

  push(
    'fetch',
    { vi: 'FETCH — đọc lệnh tại PC, rồi tăng PC ngay', en: 'FETCH — read the instruction at PC, then increment PC' },
    {
      vi: 'PC (Program Counter) là thanh ghi giữ địa chỉ lệnh kế tiếp; IR (Instruction Register) giữ lệnh đang xử lý. CPU đặt PC lên BUS địa chỉ (đường dây nối CPU với bộ nhớ), bộ nhớ trả về nội dung ô đó, lệnh được cất vào IR. Trong mô hình này PC tăng lên 0x01 ngay ở bước fetch — trước khi lệnh vừa lấy được thực thi; quy ước chính xác (PC tăng lúc nào, đọc PC ra giá trị gì) tuỳ từng ISA. Với thứ tự này, lệnh nhảy chỉ cần ghi đè PC.',
      en: 'PC (Program Counter) is the register holding the address of the next instruction; IR (Instruction Register) holds the one being processed. The CPU puts PC on the address BUS (the wires linking CPU and memory), memory returns that cell, and the instruction is latched into IR. In this model PC becomes 0x01 during fetch — before the fetched instruction runs; the exact rule (when PC advances, what reading PC returns) varies by ISA. With this ordering, a jump just overwrites PC.',
    },
    3000,
    [
      lines([2]),
      ...reg('ir', 'LOAD R1,[0x10]', 'vừa lấy về', 'active'),
      ...reg('pc', '0x01', 'đã tăng, trước khi thực thi', 'warn'),
      { p: 'mem', op: 'tone', key: 'm0', tone: 'active' },
      out('chu kỳ 1 · fetch 0x00 → IR · PC ← 0x01', 'info'),
    ],
    {
      sfx: 'blip',
      teachingNote: {
        vi: 'Hỏi lớp: PC đã tăng rồi mà lệnh chưa chạy — vậy lệnh JUMP làm gì để nhảy?',
        en: 'Ask the class: PC already moved but the instruction has not run — so what does a JUMP actually do?',
      },
    }
  );

  push(
    'decode',
    { vi: 'DECODE — dãy bit đó nghĩa là gì', en: 'DECODE — what does that bit pattern mean' },
    {
      vi: 'Bộ giải mã tách lệnh thành các phần: mã phép (LOAD), thanh ghi đích (R1), và địa chỉ nguồn (0x10). Không có phép tính nào ở bước này — nó chỉ là bật đúng những đường điều khiển để phần cứng biết lát nữa phải làm gì với dữ liệu.',
      en: 'The decoder splits the instruction into fields: the opcode (LOAD), the destination register (R1), and the source address (0x10). No arithmetic happens here — it merely raises the right control lines so the hardware knows what to do with the data next.',
    },
    2800,
    [
      ...reg('ir', 'LOAD  R1 ← [0x10]', 'opcode · đích · nguồn', 'info'),
      out('chu kỳ 2 · decode: opcode=LOAD, rd=R1, addr=0x10', 'info'),
    ],
    { sfx: 'blip' }
  );

  push(
    'execute',
    { vi: 'EXECUTE — đọc bộ nhớ và ghi vào thanh ghi', en: 'EXECUTE — read memory and write the register' },
    {
      vi: 'Với LOAD thì phần thực thi là một lượt đọc bộ nhớ: lấy giá trị ở 0x10 rồi đặt vào R1. Chú ý ô 0x10 chứa số 7 — cùng loại byte như ô 0x00 chứa lệnh, chỉ khác là lần này CPU đọc nó qua đường dữ liệu chứ không phải đường lệnh.',
      en: 'For LOAD, execution is a memory read: take the value at 0x10 and place it in R1. Note that 0x10 holds the number 7 — the same kind of bytes as 0x00 holding an instruction, except this time the CPU read it through the data path rather than the instruction path.',
    },
    3000,
    [
      { p: 'mem', op: 'tone', key: 'm3', tone: 'active' },
      ...reg('r', 'R1 = 7', 'vừa nạp từ 0x10', 'ok'),
      out('chu kỳ 3 · execute: R1 ← mem[0x10] = 7', 'ok'),
    ],
    { sfx: 'ping' }
  );

  push(
    'repeat',
    { vi: 'Lặp lại — lệnh thứ hai đi trọn cùng ba bước đó', en: 'Repeat — the second instruction runs the same three steps' },
    {
      vi: 'Không có gì mới: fetch tại 0x01, PC lên 0x02, decode, rồi nạp 5 vào R2. “Chạy chương trình” là vòng lặp này quay liên tục. Lưu ý: 3 GHz là tần số XUNG NHỊP danh định — 3 tỉ nhịp đồng hồ mỗi giây — không phải 3 tỉ lệnh xong mỗi giây. Một lệnh có thể tốn nhiều chu kỳ (ví dụ đọc RAM khi cache trượt), còn CPU siêu vô hướng có thể xong vài lệnh trong một chu kỳ; số lệnh/chu kỳ thay đổi theo chương trình.',
      en: 'Nothing new: fetch at 0x01, PC goes to 0x02, decode, then load 5 into R2. “Running a program” is this loop turning continuously. Note: 3 GHz is the nominal CLOCK frequency — 3 billion clock ticks per second — not 3 billion instructions completed per second. One instruction may take many cycles (e.g. reading RAM on a cache miss), while a superscalar CPU may finish several in one cycle; instructions per cycle vary with the program.',
    },
    2700,
    [
      lines([3]),
      ...reg('pc', '0x02', '', 'warn'),
      ...reg('ir', 'LOAD R2,[0x11]', '', 'info'),
      ...reg('r', 'R1=7  R2=5', 'đã nạp cả hai', 'ok'),
      out('chu kỳ 4-6 · R2 ← mem[0x11] = 5', 'ok'),
    ],
    { sfx: 'blip' }
  );

  push(
    'alu',
    { vi: 'ADD — lần này ALU mới thật sự làm việc', en: 'ADD — now the ALU actually does something' },
    {
      vi: 'Hai lệnh vừa rồi chỉ chuyển dữ liệu. `ADD` mới đưa hai giá trị vào ALU (Arithmetic Logic Unit — khối mạch số học/logic: cộng, trừ, AND, OR, dịch bit…) và lấy kết quả ra. Trong mô hình này ALU không tự đọc bộ nhớ: nó nhận hai số ở đầu vào và trả một số ở đầu ra.',
      en: 'The previous two instructions only moved data. `ADD` feeds two values into the ALU (Arithmetic Logic Unit — the arithmetic/logic circuitry: add, subtract, AND, OR, shift…) and takes the result back. In this model the ALU does not read memory itself: two numbers in, one number out.',
    },
    3100,
    [
      lines([4]),
      ...reg('pc', '0x03', '', 'warn'),
      ...reg('ir', 'ADD R3,R1,R2', '', 'info'),
      ...reg('alu', '7 + 5 = 12', 'cộng số nguyên', 'ok'),
      ...reg('r', 'R1=7 R2=5 R3=12', '', 'ok'),
      out('chu kỳ 7-9 · ALU: 7+5 → R3 = 12', 'ok'),
    ],
    { sfx: 'success' }
  );

  push(
    'store',
    { vi: 'STORE — và kết quả quay lại bộ nhớ', en: 'STORE — and the result goes back to memory' },
    {
      vi: 'Ô 0x12 nhận giá trị 12. Cách đếm trong mô hình: mỗi lệnh 3 bước (fetch · decode · execute), mỗi bước 1 chu kỳ ⇒ 4 lệnh × 3 = 12 chu kỳ; HALT chưa tính (nó chỉ dừng máy, thêm fetch + decode là 14). CPU thật đếm khác hẳn — số chu kỳ mỗi lệnh tuỳ thiết kế và tuỳ bộ nhớ. Phần mềm phức tạp cũng quy về các loại việc cơ bản này: chuyển dữ liệu, tính toán, so sánh và nhảy.',
      en: 'Cell 0x12 receives 12. How the model counts: 3 steps per instruction (fetch · decode · execute), 1 cycle per step ⇒ 4 instructions × 3 = 12 cycles; HALT is not counted (it just stops; its fetch + decode would make 14). Real CPUs count very differently — cycles per instruction depend on the design and on memory. Complex software still reduces to these basic kinds of work: move data, compute, compare and jump.',
    },
    3000,
    [
      lines([5]),
      ...reg('pc', '0x04', '', 'warn'),
      cell('m5', '0x12', '12  ← kết quả', 'ok'),
      out('chu kỳ 10-12 · mem[0x12] ← 12', 'ok'),
    ],
    { sfx: 'success' }
  );

  push(
    'waste',
    { vi: 'Nhưng chạy tuần tự để phần cứng nằm chờ', en: 'But running sequentially leaves hardware waiting' },
    {
      vi: 'Trong mô hình tuần tự này, lúc ALU đang cộng thì khối lấy lệnh nằm không; lúc lấy lệnh thì ALU nằm không — mỗi chu kỳ chỉ một khối chức năng bận. Vì vậy hầu hết CPU hiệu năng cao dùng đường ống (cùng nhiều kỹ thuật khác); một số vi điều khiển rất đơn giản vẫn chạy nhiều chu kỳ cho mỗi lệnh. Chọn “Đường ống 5 tầng” để xem cách lấp chỗ trống — và cái giá của nó.',
      en: 'In this sequential model, while the ALU adds the fetch unit idles, and while fetching the ALU idles — each cycle only one functional block is busy. That is why most high-performance CPUs pipeline (among many other techniques); some very simple microcontrollers still take several cycles per instruction. Pick “5-stage pipeline” to see how the gaps are filled — and what it costs.',
    },
    2900,
    [out('12 chu kỳ (mô hình) · mỗi lúc chỉ một khối bận', 'warn')],
    { sfx: 'buzz' }
  );

  return steps;
}

/* ────────────────────────────────────────────────────────────
   B — ĐƯỜNG ỐNG 5 TẦNG
   ──────────────────────────────────────────────────────────── */

function buildPipeline(): SimStep[] {
  const { steps, push } = collector();

  push(
    'idea',
    { vi: 'Ý tưởng: chia CPU thành năm tầng làm việc đồng thời', en: 'The idea: split the CPU into five stages working at once' },
    {
      vi: 'Giống dây chuyền giặt là: đang sấy mẻ thứ nhất thì đã giặt mẻ thứ hai. Đây là ống 5 tầng kinh điển trong giáo trình (kiểu MIPS): IF lấy lệnh · ID giải mã và đọc thanh ghi · EX cho ALU tính (hoặc tính địa chỉ) · MEM đọc/ghi bộ nhớ dữ liệu · WB ghi kết quả vào thanh ghi. Mỗi tầng làm đúng một việc rồi chuyển sang tầng kế qua một thanh ghi đệm giữa hai tầng. Chu kỳ 1 chỉ có IF bận — ống đang được lấp đầy.',
      en: 'Like a laundry line: while the first load dries, the second is already washing. This is the classic textbook 5-stage pipeline (MIPS-style): IF fetch · ID decode and read registers · EX the ALU computes (or forms an address) · MEM read/write data memory · WB write the result to a register. Each stage does one job and hands over through a pipeline register between stages. In cycle 1 only IF is busy — the pipeline is still filling.',
    },
    2700,
    [lines([2]), ...cyc(1, { if: ['LOAD R1', 'lấy lệnh'] }), out('chu kỳ 1 · IF: LOAD R1', 'muted')],
    { sfx: 'click' }
  );

  push(
    'fill',
    { vi: 'Chu kỳ 2 và 3 — dây chuyền lấp dần', en: 'Cycles 2 and 3 — the line fills up' },
    {
      vi: 'Chu kỳ 2: LOAD R1 trôi xuống ID, IF đã lấy LOAD R2. Chu kỳ 3 (hình): LOAD R1 ở EX tính địa chỉ 0x10, LOAD R2 ở ID, IF lấy ADD. Không tầng nào đợi tầng khác xong CẢ lệnh — mỗi tầng chỉ cần xong PHẦN của mình trong chu kỳ đó.',
      en: 'Cycle 2: LOAD R1 slides to ID while IF fetches LOAD R2. Cycle 3 (shown): LOAD R1 in EX forms address 0x10, LOAD R2 in ID, IF fetches ADD. No stage waits for a WHOLE instruction to finish — each only finishes ITS part within the cycle.',
    },
    2800,
    [
      lines([4]),
      ...cyc(3, { if: ['ADD', 'lấy lệnh'], id: ['LOAD R2', 'giải mã'], ex: ['LOAD R1', 'tính địa chỉ 0x10'] }),
      out('chu kỳ 2 · IF: LOAD R2 · ID: LOAD R1', 'muted'),
      out('chu kỳ 3 · IF: ADD · ID: LOAD R2 · EX: LOAD R1', 'muted'),
    ],
    { sfx: 'blip' }
  );

  push(
    'full',
    { vi: 'Chu kỳ 4 — gần đầy; lý tưởng thì mỗi chu kỳ một lệnh xong', en: 'Cycle 4 — nearly full; ideally one instruction completes per cycle' },
    {
      vi: 'Bốn lệnh đang ở bốn giai đoạn khác nhau. Đây là lý do có đường ống: NẾU các lệnh không phụ thuộc nhau và ống đã đầy, mỗi chu kỳ có một lệnh rời WB — thông lượng (throughput, số lệnh xong mỗi đơn vị thời gian) lý tưởng là 1 lệnh/chu kỳ. Độ trễ (latency) của MỘT lệnh không giảm: vẫn 5 chu kỳ. So với chính thiết kế này chạy không ống (5 chu kỳ/lệnh), tăng tốc chỉ TIẾN TỚI 5× khi chuỗi lệnh dài, các tầng cân bằng và không có stall; đoạn 5 lệnh ở đây cần ít nhất 5 + 4 = 9 chu kỳ (lấp đầy + xả ống) thay vì 25.',
      en: 'Four instructions at four different phases. This is why pipelines exist: IF instructions are independent and the pipe is full, one instruction leaves WB every cycle — ideal throughput (instructions finished per unit time) is 1 per cycle. The latency of ONE instruction does not drop: still 5 cycles. Versus this same design without pipelining (5 cycles per instruction), the speed-up only APPROACHES 5× for long instruction streams with balanced stages and no stalls; the 5 instructions here need at least 5 + 4 = 9 cycles (fill + drain) instead of 25.',
    },
    3400,
    [
      lines([2, 3, 4, 5]),
      ...cyc(4, {
        if: ['STORE', 'lấy lệnh'],
        id: ['ADD', 'đọc R1, R2'],
        ex: ['LOAD R2', 'tính địa chỉ 0x11'],
        mem: ['LOAD R1', 'đọc 0x10'],
      }),
      out('chu kỳ 4 · IF: STORE · ID: ADD · EX: LOAD R2 · MEM: LOAD R1', 'info'),
      out('lý tưởng: 1 lệnh xong/chu kỳ · 5 lệnh ≥ 9 chu kỳ', 'ok'),
    ],
    {
      sfx: 'success',
      teachingNote: {
        vi: 'Nhấn mạnh: độ trễ MỘT lệnh không giảm (vẫn 5 chu kỳ) — cái tăng là thông lượng, và chỉ khi không có stall.',
        en: 'Stress: the latency of one instruction does not drop (still 5 cycles) — throughput is what rises, and only without stalls.',
      },
    }
  );

  push(
    'hazard',
    { vi: 'Nhưng ADD cần R1 và R2 — cả hai chưa có trong thanh ghi', en: 'But ADD needs R1 and R2 — neither is in the register file yet' },
    {
      vi: 'Đây là *data hazard* loại RAW (đọc sau ghi): lệnh sau cần kết quả của lệnh trước khi kết quả đó chưa sẵn sàng. Ở chu kỳ 4, ADD đang ở ID đọc thanh ghi. R1: LOAD R1 mới ở MEM, dữ liệu đọc xong cuối chu kỳ 4. R2: LOAD R2 còn ở EX (mới tính địa chỉ), dữ liệu chỉ có ở CUỐI MEM chu kỳ 5. Nếu cứ cho ADD vào EX ở chu kỳ 5, ALU sẽ cộng giá trị cũ của R2 — sai âm thầm. Phần cứng phải phát hiện điều này.',
      en: 'This is a RAW (read-after-write) *data hazard*: a later instruction needs an earlier one’s result before it is ready. In cycle 4, ADD sits in ID reading registers. R1: LOAD R1 is only in MEM; its data arrives at the end of cycle 4. R2: LOAD R2 is still in EX (just forming the address); its data exists only at the END of MEM in cycle 5. Let ADD enter EX in cycle 5 and the ALU adds a stale R2 — silently wrong. The hardware has to detect this.',
    },
    3300,
    [
      { p: 'pipe', op: 'tone', key: 'c4-id', tone: 'err', sub: '⚠ cần R1, R2 — chưa ghi' },
      { p: 'pipe', op: 'tone', key: 'c4-ex', tone: 'warn', sub: 'R2 có ở cuối MEM (chu kỳ 5)' },
      { p: 'pipe', op: 'tone', key: 'c4-mem', tone: 'warn', sub: 'R1 có ở cuối chu kỳ 4' },
      out('RAW hazard: ADD cần R1 (LOAD ở MEM), R2 (LOAD ở EX)', 'err'),
    ],
    { sfx: 'error' }
  );

  push(
    'stall',
    { vi: 'Chặn lại: giữ ADD ở ID, chèn bong bóng vào EX', en: 'Interlock: hold ADD in ID, insert a bubble into EX' },
    {
      vi: 'Khối khoá liên động (interlock) GIỮ ADD ở ID và giữ cả STORE ở IF, đồng thời nhét một *bubble* (chu kỳ rỗng, không làm gì) vào EX — gọi là *stall*. Các lệnh ĐI TRƯỚC vẫn chạy tiếp: LOAD R2 sang MEM, LOAD R1 hoàn thành ở WB ngay chu kỳ này. Nghĩa là stall không làm cả ống đứng yên; chỉ khi bong bóng trôi tới WB thì chu kỳ đó mới không có lệnh nào hoàn thành. Nếu KHÔNG có forwarding, ADD phải đợi R2 được ghi ở WB (chu kỳ 6, ghi nửa đầu – đọc nửa sau) ⇒ mất 2 bong bóng.',
      en: 'The interlock HOLDS ADD in ID and STORE in IF, and injects a *bubble* (an empty, do-nothing slot) into EX — a *stall*. Instructions AHEAD keep moving: LOAD R2 goes to MEM, and LOAD R1 completes in WB this very cycle. So a stall does not freeze the whole pipe; only the cycle in which the bubble reaches WB has no instruction completing. WITHOUT forwarding, ADD must wait for R2 to be written in WB (cycle 6, write first half – read second half) ⇒ 2 bubbles.',
    },
    3300,
    [
      ...cyc(5, {
        if: ['STORE', 'giữ lại', 'warn'],
        id: ['ADD', 'giữ lại · chờ R2', 'warn'],
        ex: ['— bong bóng —', 'không làm gì', 'muted'],
        mem: ['LOAD R2', 'đọc 0x11', 'ok'],
        wb: ['LOAD R1', 'ghi R1 = 7 · xong', 'ok'],
      }),
      out('chu kỳ 5 · ADD + STORE giữ lại · EX: bong bóng', 'warn'),
      out('LOAD R1 vẫn hoàn thành ở WB', 'ok'),
      out('không forwarding: cần 2 bong bóng', 'warn'),
    ],
    { sfx: 'buzz' }
  );

  push(
    'forward',
    { vi: 'Chuyển tiếp (forwarding) — nhưng load-use vẫn tốn 1 chu kỳ', en: 'Forwarding — but load-use still costs 1 cycle' },
    {
      vi: '*Forwarding* (bypass) nối thẳng đầu ra của tầng sau về đầu vào ALU, không đợi ghi vào thanh ghi. Ở chu kỳ 6, R2 vừa đọc xong cuối MEM được chuyển từ thanh ghi đệm MEM/WB vào ALU; R1 đã được ghi ở chu kỳ 5. Nhưng forwarding không thể chuyển thứ CHƯA CÓ: dữ liệu của LOAD chỉ xuất hiện ở cuối MEM, nên lệnh ngay sau dùng nó vẫn phải chờ 1 chu kỳ — gọi là *load-use hazard* (Stanford EE108B, bài 9, tr. 35–37). Phụ thuộc giữa hai lệnh ALU liền nhau thì forwarding cho 0 bong bóng. Trình biên dịch có thể chèn một lệnh độc lập giữa LOAD và ADD để lấp chỗ trống. Tổng: 5 lệnh ≈ 10 chu kỳ (lý tưởng 9).',
      en: '*Forwarding* (bypass) wires a later stage’s output straight back to the ALU input, without waiting for the register write. In cycle 6, R2 — read at the end of MEM — is forwarded from the MEM/WB pipeline register into the ALU; R1 was written in cycle 5. But forwarding cannot pass on what does NOT EXIST yet: a LOAD’s data appears only at the end of MEM, so the very next instruction using it must still wait 1 cycle — a *load-use hazard* (Stanford EE108B, lecture 9, pp. 35–37). Between two back-to-back ALU instructions forwarding gives 0 bubbles. A compiler can schedule an independent instruction between the LOAD and the ADD to fill the slot. Total: 5 instructions ≈ 10 cycles (ideal 9).',
    },
    3500,
    [
      ...cyc(6, {
        if: ['HALT', 'lấy lệnh'],
        id: ['STORE', 'giải mã'],
        ex: ['ADD', 'R2 ← chuyển tiếp MEM/WB', 'ok'],
        mem: ['— bong bóng —', 'trôi tiếp', 'muted'],
        wb: ['LOAD R2', 'ghi R2 = 5', 'ok'],
      }),
      out('chu kỳ 6 · EX: ADD, R2 chuyển tiếp từ MEM/WB', 'ok'),
      out('load-use: vẫn 1 bong bóng dù có forwarding', 'warn'),
      out('tổng: 5 lệnh ≈ 10 chu kỳ (lý tưởng 9)', 'info'),
    ],
    { sfx: 'ping' }
  );

  push(
    'branch',
    { vi: 'Xung đột điều khiển: lệnh rẽ nhánh (ví dụ giả định)', en: 'Control hazards: branches (hypothetical example)' },
    {
      vi: 'Chương trình mẫu KHÔNG có nhánh, nên hãy giả sử ngay sau ADD có `JNZ R3, 0x00` (nhảy về đầu nếu R3 ≠ 0). Tới khi điều kiện được tính, IF đã lấy thêm lệnh ở địa chỉ kế. CPU có thể chờ (stall), hoặc ĐOÁN hướng nhánh, chạy tiếp theo hướng đoán và huỷ các lệnh đã lấy nếu đoán sai. Trong ống 5 tầng của giáo trình, chờ nhánh tốn khoảng 1–3 chu kỳ tuỳ nhánh được quyết ở tầng nào (EE108B bài 10, tr. 20–23). CPU hiện đại ống sâu hơn nên đoán sai tốn nhiều hơn; con số ~15 chu kỳ trong log chỉ là minh hoạ, tuỳ vi kiến trúc.',
      en: 'The sample program has NO branch, so suppose right after ADD there is `JNZ R3, 0x00` (jump back if R3 ≠ 0). By the time the condition is known, IF has already fetched the next sequential instruction. The CPU can wait (stall), or GUESS the direction, continue down the guessed path and discard the fetched work on a miss. In the textbook 5-stage pipeline, waiting on a branch costs about 1–3 cycles depending on which stage resolves it (EE108B lecture 10, pp. 20–23). Modern, deeper pipelines pay more per miss; the ~15 cycles in the log are illustrative and depend on the microarchitecture.',
    },
    3300,
    [
      out('giả định: JNZ R3, 0x00 ngay sau ADD', 'muted'),
      out('ống 5 tầng: chờ nhánh ~1–3 chu kỳ', 'info'),
      out('minh hoạ ống sâu: đoán sai ≈ 15 chu kỳ', 'info'),
      out('độ chính xác dự đoán: khoảng 85–98% (tuỳ)', 'info'),
    ],
    { sfx: 'blip' }
  );

  push(
    'why',
    { vi: 'Vì sao điều này đáng quan tâm khi viết phần mềm', en: 'Why this matters when you write software' },
    {
      vi: 'Nó giúp giải thích vài hiện tượng ở tầng cao: duyệt mảng theo thứ tự THƯỜNG nhanh hơn nhảy lung tung (bộ nạp trước và cache làm việc tốt); một vòng lặp có nhánh phụ thuộc dữ liệu CÓ THỂ chạy nhanh hơn trên mảng đã sắp xếp vì bộ dự đoán đoán đúng nhiều hơn — nhưng tuỳ workload, trình biên dịch (có thể bỏ nhánh bằng lệnh chọn có điều kiện hoặc vector hoá), phần cứng, và chưa tính chi phí sắp xếp. Và đếm số dòng lệnh thường không đủ để ước lượng hiệu năng — hãy đo.',
      en: 'It helps explain a few high-level effects: iterating an array in order is USUALLY faster than jumping around (prefetching and caches work well); a loop with a data-dependent branch MAY run faster over a sorted array because the predictor guesses right more often — depending on the workload, the compiler (which may remove the branch with a conditional move or vectorise it), the hardware, and not counting the cost of sorting. And counting lines of code is usually not enough to estimate performance — measure.',
    },
    3100,
    [lines([])],
    { sfx: 'lock' }
  );

  return steps;
}

/* ── Kịch bản ────────────────────────────────────────────────── */

export const cpuCycleScenario: Scenario = {
  id: 'cpu-cycle',
  name: { vi: 'CPU — lấy lệnh, giải mã, thực thi', en: 'The CPU — fetch, decode, execute' },
  tagline: {
    vi: 'Theo dõi một CPU mô hình lặp lấy lệnh · giải mã · thực thi qua từng chu kỳ, rồi xếp năm lệnh vào đường ống 5 tầng: thông lượng lý tưởng 1 lệnh/chu kỳ, và vì sao LOAD ngay trước ADD vẫn tốn 1 bong bóng dù có forwarding.',
    en: 'Follow a model CPU through fetch · decode · execute cycle by cycle, then run five instructions through a 5-stage pipeline: ideal throughput of 1 per cycle, and why a LOAD right before an ADD still costs a bubble even with forwarding.',
  },
  icon: Cpu,
  accent: '#f59e0b',
  group: 'computer',
  keywords: ['cpu', 'fetch decode execute', 'lay lenh', 'giai ma', 'thuc thi', 'PC', 'IR', 'ALU', 'thanh ghi', 'register', 'pipeline', 'duong ong', 'hazard', 'stall', 'bubble', 'forwarding', 'load-use', 'branch prediction', 'du doan nhanh', 'CEA201'],
  flowLabels: {
    INTERNAL: { vi: 'Bước trong CPU', en: 'Step inside the CPU' },
  },
  references: [
    {
      title: 'Stanford EE108B (Winter 2008) — Lecture 9: Pipeline Hazards (C. Kozyrakis)',
      url: 'https://web.stanford.edu/class/archive/ee/ee108b/ee108b.1082/handouts/lect.09.PipelinedHazards.pdf',
      kind: 'learn',
      note: {
        vi: 'Trang 33–35: load-use cần stall dù có forwarding (“1 cycle load-to-ALU delay”); trang 36–37: hình stall phần cứng.',
        en: 'Pages 33–35: load-use needs a stall even with forwarding (“1 cycle load-to-ALU delay”); pages 36–37: hardware stall diagram.',
      },
    },
    {
      title: 'Stanford EE108B (Winter 2008) — Lecture 10: Pipeline Hazards 2',
      url: 'https://web.stanford.edu/class/archive/ee/ee108b/ee108b.1082/handouts/lect.10.PipelineHazards2.pdf',
      kind: 'learn',
      note: {
        vi: 'Trang 20–23: xử lý nhánh (stall ~3 chu kỳ, dời quyết định lên ID còn 1, dự đoán); trang 38: dự đoán nhánh đúng khoảng 85–98%.',
        en: 'Pages 20–23: branch handling (stall ~3 cycles, resolve in ID for 1, prediction); page 38: branch prediction accuracy 85–98%.',
      },
    },
    {
      title: 'Stanford EE108B (Winter 2008) — Lecture 8: Pipelined Processor',
      url: 'https://web.stanford.edu/class/archive/ee/ee108b/ee108b.1082/handouts/lect.08.PipelinedProcessor.pdf',
      kind: 'learn',
      note: {
        vi: 'Trang 29: pipeline không giảm độ trễ một lệnh; tăng tốc tiềm năng = số tầng, bị giảm bởi tầng chậm nhất, lấp đầy/xả ống.',
        en: 'Page 29: pipelining does not cut single-task latency; potential speed-up = number of stages, reduced by the slowest stage and fill/drain.',
      },
    },
  ],
  lesson: {
    course: 'computer-organization-and-architecture',
    subject: 'CEA201',
    code: '3.1',
    slug: 'cea201-3-1-components-cycle',
    title: { vi: 'Thành phần & chu trình lệnh', en: 'Components & the instruction cycle' },
  },
  nodes: [],
  edges: [],
  panels,
  options: [
    {
      id: 'mode',
      label: { vi: 'Cách CPU chạy', en: 'How the CPU runs' },
      defaultValue: 'cycle',
      choices: [
        {
          value: 'cycle',
          label: 'Tuần tự từng lệnh',
          fullLabel: 'Một lệnh đi trọn ba bước',
          color: '#f59e0b',
          hint: { vi: '12 chu kỳ (mô hình 3 bước/lệnh)', en: '12 cycles (3-step model)' },
        },
        {
          value: 'pipeline',
          label: 'Đường ống 5 tầng',
          fullLabel: 'Năm lệnh cùng chạy + hazard',
          color: '#a78bfa',
          hint: { vi: 'lý tưởng 1 lệnh/chu kỳ · có stall', en: 'ideal 1 per cycle · with stalls' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.mode === 'pipeline' ? buildPipeline() : buildCycle()),
};
