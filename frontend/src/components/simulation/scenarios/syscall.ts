/**
 * Hệ điều hành · OSG202 — syscall và ranh giới user/kernel.
 *
 * Chương trình của bạn KHÔNG được phép nói chuyện với phần cứng. Không đọc đĩa
 * trực tiếp, không gửi gói tin, không cấp phát bộ nhớ vật lý. Mọi thứ đó phải
 * nhờ kernel làm hộ, thông qua một cửa duy nhất gọi là system call.
 *
 * Cửa đó không phải một lời gọi hàm bình thường. Nó là một lệnh đặc biệt của
 * CPU (`syscall` trên x86-64) làm bộ xử lý ĐỔI CHẾ ĐỘ: từ user mode — nơi
 * nhiều lệnh bị cấm — sang kernel mode, nơi mọi thứ đều được phép.
 *
 * Hiểu ranh giới này giải thích khá nhiều chuyện thực tế: vì sao đọc file theo
 * khối lớn nhanh hơn hẳn đọc từng byte, vì sao `printf` có bộ đệm, và vì sao
 * một lỗi trong driver làm sập cả máy còn lỗi trong ứng dụng thì không.
 */

import { Shield } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

const CODE = [
  '// Mã của bạn — chạy ở user mode',
  'FILE* f = fopen("data.txt", "r");',
  'char buf[4096];',
  'fread(buf, 1, 4096, f);',
  '',
  '// đệm stdio trống ⇒ fread gọi read(), nó chạy:',
  '//   syscall(SYS_read, fd, buf, n)',
  '// → CPU đổi sang kernel mode',
];

const SLOW_CODE = [
  '// Đọc 1 MiB (1.048.576 byte) theo hai cách',
  '// A. từng byte một',
  'while (read(fd, &c, 1) > 0) {}  // 1.048.576+1 lần',
  '',
  '// B. theo khối 64 KiB',
  'while ((n = read(fd, buf, 65536)) > 0) { // 16+1 lần',
  '    use(buf, n);           // n có thể < 65536',
  '}',
  'if (n < 0) perror("read"); // −1 = lỗi; 0 = hết file',
];

const panels = (opts: ScenarioOptions): PanelSpec[] => [
  {
    id: 'code',
    kind: 'code',
    title: opts.view === 'cost' ? { vi: 'Cùng 1 MB, hai cách đọc', en: 'The same 1 MB, two ways' } : { vi: 'Mã người dùng gọi xuống', en: 'User code calling down' },
    file: opts.view === 'cost' ? 'bench.c' : 'app.c',
    x: 0,
    y: 0,
    w: 470,
    h: 244,
    lines: opts.view === 'cost' ? SLOW_CODE : CODE,
  },
  {
    id: 'chart',
    kind: 'chart',
    mode: 'bar',
    title: { vi: 'Chi phí (mili giây, mô hình 1,2 µs/syscall)', en: 'Cost (milliseconds, model 1.2 µs/syscall)' },
    x: 0,
    y: 256,
    w: 470,
    h: 304,
    accent: '#f59e0b',
    max: 1200,
    unit: 'ms',
  },
  {
    id: 'ring',
    kind: 'lanes',
    title: { vi: 'Hai chế độ của CPU', en: 'The CPU’s two modes' },
    hint: { vi: 'ranh giới này do PHẦN CỨNG canh, không phải phần mềm', en: 'this boundary is enforced by HARDWARE, not software' },
    x: 482,
    y: 0,
    w: 518,
    h: 316,
    accent: '#a78bfa',
    layout: 'rows',
    lanes: [
      { id: 'user', label: 'user mode', sub: { vi: 'mã của bạn · bị hạn chế', en: 'your code · restricted' }, accent: '#38bdf8' },
      { id: 'kernel', label: 'kernel mode', sub: { vi: 'toàn quyền với phần cứng', en: 'full hardware access' }, accent: '#f43f5e' },
    ],
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'strace', en: 'strace' },
    file: 'strace ./app',
    x: 482,
    y: 328,
    w: 518,
    h: 232,
    accent: '#34d399',
    maxLines: 6,
  },
];

type Tone = 'ok' | 'warn' | 'err' | 'muted' | 'info' | 'active';
const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const out = (label: string, tone: Tone = 'muted'): PanelOp => ({ p: 'out', op: 'push', item: { label, tone } });
const bar = (key: string, value: number, label: string, tone: Tone): PanelOp => ({ p: 'chart', op: 'value', key, value, label, tone });
const at = (lane: string, id: string, label: string, sub: string, tone: Tone): PanelOp => ({
  p: 'ring',
  op: 'push',
  lane,
  item: { id, label, sub, tone },
});
const wipeRing = (lane: string): PanelOp => ({ p: 'ring', op: 'clear', lane });

type Push = (id: string, title: I18nText, detail: I18nText, duration: number, ops: PanelOp[], extra?: Partial<SimStep>) => void;

function collector(): { steps: SimStep[]; push: Push } {
  const steps: SimStep[] = [];
  const push: Push = (id, title, detail, duration, ops, extra = {}) => {
    steps.push({ id, title, detail, kind: 'INTERNAL', duration, ops, ...extra });
  };
  return { steps, push };
}

/* ── A — ĐƯỜNG ĐI CỦA MỘT SYSCALL ────────────────────────────── */

function buildCall(): SimStep[] {
  const { steps, push } = collector();

  push(
    'restricted',
    { vi: 'Mã của bạn chạy ở user mode — và bị cấm khá nhiều thứ', en: 'Your code runs in user mode — and much is forbidden' },
    {
      vi: 'Từ vựng: KERNEL (nhân) là phần lõi hệ điều hành điều khiển phần cứng. SYSTEM CALL (syscall) là cách một chương trình NHỜ kernel làm việc nó không được tự làm (đọc file, gửi gói mạng…). CPU có (ít nhất) hai chế độ: USER MODE cho mã ứng dụng, KERNEL MODE cho kernel. Ở user mode, CPU từ chối các lệnh đặc quyền (đổi bảng trang, tắt ngắt, vào/ra cổng trực tiếp…) — đây là cơ chế PHẦN CỨNG (trên x86 là mức đặc quyền ring 3/ring 0), không phải quy ước.',
      en: 'Vocabulary: the KERNEL is the core of the OS that controls hardware. A SYSTEM CALL (syscall) is how a program ASKS the kernel to do what it may not do itself (read a file, send a packet…). The CPU has (at least) two modes: USER MODE for application code, KERNEL MODE for the kernel. In user mode the CPU refuses privileged instructions (changing page tables, disabling interrupts, direct port I/O…) — a HARDWARE mechanism (on x86, privilege rings 3/0), not a convention.',
    },
    2800,
    [
      lines([1, 2]),
      at('user', 'u1', 'app.c', 'không được đọc đĩa trực tiếp', 'info'),
      out('user mode: lệnh đặc quyền bị CPU từ chối', 'muted'),
    ],
    { sfx: 'click' }
  );

  push(
    'trap',
    { vi: 'Lệnh syscall — cánh cửa duy nhất, và nó có kiểm soát', en: 'The syscall instruction — the only door, and it is guarded' },
    {
      vi: '`fread` là hàm thư viện C (stdio) có bộ đệm riêng; khi bộ đệm trống nó gọi hàm `read()`, và `read()` chạy lệnh máy `syscall`. Trên Linux x86-64, số hiệu SYS_read = 0 nằm trong thanh ghi rax; kiến trúc khác dùng lệnh và số hiệu khác. FD (file descriptor) là số nguyên nhỏ kernel cấp khi mở file (ở đây 3). CPU đổi sang kernel mode và nhảy tới địa chỉ CỐ ĐỊNH kernel đã đăng ký lúc khởi động — mã người dùng chỉ nói muốn gì, không chọn được nhảy tới đâu.',
      en: '`fread` is a C library (stdio) function with its own buffer; when the buffer is empty it calls `read()`, and `read()` executes the `syscall` machine instruction. On Linux x86-64, SYS_read = 0 goes in register rax; other architectures use other instructions and numbers. An FD (file descriptor) is a small integer the kernel hands out when a file is opened (3 here). The CPU switches to kernel mode and jumps to a FIXED address registered at boot — user code only states what it wants, it cannot choose where to jump.',
    },
    3100,
    [
      lines([6, 7, 8]),
      at('kernel', 'k1', 'sys_read()', 'điểm vào do kernel đặt sẵn', 'err'),
      out('syscall(0, fd=3, buf, 4096)', 'info'),
    ],
    {
      sfx: 'lock',
      teachingNote: {
        vi: 'Nhấn: đây là lý do ứng dụng không thể "tự cho mình quyền" — điểm đến do kernel định.',
        en: 'Stress: this is why an app cannot grant itself privileges — the kernel picks the landing point.',
      },
    }
  );

  push(
    'work',
    { vi: 'Kernel làm việc thật, rồi chép dữ liệu ngược lên', en: 'The kernel does the real work, then copies data back up' },
    {
      vi: 'Kernel kiểm `fd` hợp lệ và mở để đọc, tra PAGE CACHE (bộ nhớ đệm file trong RAM); chưa có thì yêu cầu thiết bị nạp về và cho tiến trình ngủ chờ. Xong, nó CHÉP dữ liệu từ bộ nhớ kernel sang `buf` của tiến trình (không đưa con trỏ vào bộ nhớ kernel). `read()` có thể trả ÍT hơn số byte xin (gần cuối file, pipe, socket, bị tín hiệu ngắt), trả 0 ở cuối file, hoặc −1 khi lỗi — mã thật phải kiểm cả ba (man 2 read).',
      en: 'The kernel checks that `fd` is valid and open for reading, looks in the PAGE CACHE (file data cached in RAM); if absent it asks the device and puts the process to sleep. Then it COPIES the data from kernel memory into the process’s `buf` (it never hands out a pointer into kernel memory). `read()` may return FEWER bytes than requested (near EOF, pipes, sockets, signal interruption), 0 at end of file, or −1 on error — real code must handle all three (man 2 read).',
    },
    3000,
    [
      at('kernel', 'k2', 'kiểm quyền → đọc → chép', 'sang bộ đệm của tiến trình', 'warn'),
      out('kiểm fd · page cache · chép 4096 byte lên user', 'info'),
    ],
    { sfx: 'stream' }
  );

  push(
    'ret',
    { vi: 'Quay lại user mode, mã chạy tiếp như chưa có gì', en: 'Back to user mode, and the code continues as if nothing happened' },
    {
      vi: 'Lệnh `sysret` (x86-64) đổi về user mode và trả điều khiển cho lệnh kế tiếp. Từ góc nhìn mã C, `fread` chỉ là một lời gọi hàm vừa trả về. Toàn bộ chuyện đổi chế độ, kiểm quyền, đợi đĩa bị giấu sau một dòng.',
      en: 'The `sysret` instruction (x86-64) switches back to user mode and returns to the next instruction. From the C code’s view, `fread` is just a function call that returned. All the mode switching, permission checks and disk waiting hide behind one line.',
    },
    2900,
    [
      lines([4]),
      wipeRing('kernel'),
      at('user', 'u2', 'buf đã có dữ liệu', 'trở lại user mode', 'ok'),
      out('read() = 4096 · trở về user mode', 'ok'),
    ],
    { sfx: 'ping' }
  );

  push(
    'isolation',
    { vi: 'Và đây là lý do lỗi ứng dụng không làm sập máy', en: 'And this is why an app crash does not take the machine down' },
    {
      vi: 'Ứng dụng chạy ở user mode với không gian địa chỉ riêng (bảng trang riêng), không chạm được bộ nhớ kernel hay tiến trình khác. Nó hỏng thì kernel dọn dẹp và hệ thống thường chạy tiếp. Ngược lại, driver chạy TRONG kernel nên một lỗi nghiêm trọng ở đó có thể làm sập cả máy (kernel panic, màn hình xanh trên Windows).',
      en: 'Applications run in user mode with their own address space (own page tables) and cannot touch kernel or other processes’ memory. When one crashes the kernel cleans up and the system usually carries on. A driver runs INSIDE the kernel, so a serious bug there can bring the whole machine down (kernel panic, a Windows blue screen).',
    },
    3000,
    [out('app crash → kernel dọn · driver crash → sập máy', 'warn')],
    { sfx: 'blip' }
  );

  return steps;
}

/* ── B — CHI PHÍ ─────────────────────────────────────────────── */

function buildCost(): SimStep[] {
  const { steps, push } = collector();

  push(
    'price',
    { vi: 'Mỗi lần vượt ranh giới đều tốn tiền', en: 'Every boundary crossing is paid for' },
    {
      vi: 'GIẢ ĐỊNH MINH HOẠ của nhánh này: mỗi syscall ~1,2 µs (µs = một phần triệu giây). Con số thật tuỳ CPU, kernel, các bản vá bảo mật (vd. giảm thiểu Meltdown làm syscall đắt hơn) và loại syscall — có máy chỉ vài trăm nano giây. Chi phí gồm đổi chế độ, cất/nạp thanh ghi, kiểm tham số; CÓ THỂ làm bẩn một phần cache/TLB, nhưng không phải lần nào cũng đáng kể. Nghe nhỏ — cho tới khi bạn gọi nó một triệu lần. Biểu đồ bên dưới đo bằng mili giây (ms = một phần nghìn giây).',
      en: 'ILLUSTRATIVE ASSUMPTION for this branch: each syscall ~1.2 µs (µs = a millionth of a second). Real figures depend on CPU, kernel, security mitigations (e.g. Meltdown mitigations made syscalls costlier) and the call itself — some machines take a few hundred nanoseconds. The cost covers the mode switch, saving/restoring registers, argument checks; it MAY disturb some cache/TLB state, but not always significantly. Sounds tiny — until you call it a million times. The chart below is in milliseconds (ms = a thousandth of a second).',
    },
    2600,
    [lines([1]), at('user', 'c1', '1 syscall', '≈ 1,2 µs (giả định)', 'info'), out('giả định: 1 syscall ≈ 1,2µs (tuỳ máy)', 'muted')],
    { sfx: 'click' }
  );

  push(
    'byte',
    { vi: 'Đọc từng byte: hơn một triệu lần vượt ranh giới', en: 'Reading byte by byte: over a million crossings' },
    {
      vi: '1 MiB = 1.048.576 byte (KiB = 1024 byte, MiB = 1024 KiB). Vòng lặp `read(fd, &c, 1)` gọi syscall cho MỖI byte ⇒ 1.048.576 lần. Theo giả định 1,2 µs/lần: 1.048.576 × 1,2 µs ≈ 1,26 giây — cột đỏ trên biểu đồ. Giả định file đã nằm trong page cache nên phần đọc dữ liệu thật rất nhỏ; gần như toàn bộ là chi phí vượt cửa.',
      en: '1 MiB = 1,048,576 bytes (KiB = 1024 bytes, MiB = 1024 KiB). The loop `read(fd, &c, 1)` makes a syscall for EVERY byte ⇒ 1,048,576 calls. Under the 1.2 µs assumption: 1,048,576 × 1.2 µs ≈ 1.26 seconds — the red bar. It assumes the file is already in the page cache, so actual data reading is tiny; almost all of it is crossing cost.',
    },
    3100,
    [
      lines([2, 3]),
      bar('từng byte', 1200, '1.200 ms', 'err'),
      out('1.048.576 syscall × 1,2µs ≈ 1,26 giây (mô hình)', 'err'),
    ],
    {
      sfx: 'buzz',
      teachingNote: {
        vi: 'Hỏi lớp: dữ liệu đã ở page cache, vậy ~1,26 giây kia đi đâu?',
        en: 'Ask: the disk takes only a few ms — where did the other 1.2 seconds go?',
      },
    }
  );

  push(
    'block',
    { vi: 'Đọc theo khối 64 KiB: 16 lần + 1 lần báo hết file', en: 'Reading in 64 KiB blocks: 16 reads + 1 end-of-file' },
    {
      vi: 'Cùng 1 MiB, đọc theo khối 64 KiB (65.536 byte): 16 lần `read` trả đủ khối + 1 lần trả 0 báo hết file ⇒ 17 syscall. Khung mã giờ kiểm cả giá trị trả về (n < 0 là lỗi; n có thể nhỏ hơn 65.536). Thời gian (cột xanh, ~8 ms GIẢ ĐỊNH) chủ yếu là chép dữ liệu, không còn là vượt cửa. Không có tối ưu thuật toán nào; chỉ gộp nhiều lần vượt cửa thành một. Đây là mô hình, không phải số đo; tự đo bằng `strace -c` hoặc `perf` trên máy bạn.',
      en: 'The same 1 MiB read in 64 KiB (65,536-byte) blocks: 16 full `read`s + 1 returning 0 at end of file ⇒ 17 syscalls. The code box now checks the return value (n < 0 is an error; n may be below 65,536). The time (green bar, ~8 ms ASSUMED) is mostly copying data, no longer crossing. No algorithmic trick; just batching crossings. This is a model, not a measurement; measure with `strace -c` or `perf` on your machine.',
    },
    3000,
    [
      lines([5, 6, 7, 8, 9]),
      bar('khối 64KB', 8, '8 ms', 'ok'),
      out('17 syscall · ~8ms (giả định) · nhanh hơn ~150 lần trong mô hình', 'ok'),
    ],
    { sfx: 'success' }
  );

  push(
    'buffer',
    { vi: 'Vì sao printf có bộ đệm — và vì sao log mất khi crash', en: 'Why printf buffers — and why logs vanish on a crash' },
    {
      vi: 'Thư viện chuẩn không gọi syscall cho mỗi `printf`; nó gom vào bộ đệm ở user mode. Kiểu đệm TUỲ đích (man 3 setbuf): stdout nối terminal ⇒ đệm theo DÒNG (gặp `\\n` thì write); stdout chuyển hướng vào file/pipe ⇒ đệm theo KHỐI (đầy mới write — kể cả có `\\n`); stderr mặc định KHÔNG đệm. Nên log ra file có thể mất những dòng cuối khi tiến trình chết đột ngột (bị kill, crash) — chúng còn trong bộ đệm user. `fflush` chỉ đẩy dữ liệu từ bộ đệm user xuống kernel; muốn bảo đảm đã lưu bền xuống đĩa còn cần `fsync`.',
      en: 'The C library does not make a syscall per `printf`; it buffers in user space. The buffering mode DEPENDS on the destination (man 3 setbuf): stdout to a terminal ⇒ LINE-buffered (write on `\\n`); stdout redirected to a file/pipe ⇒ BLOCK-buffered (write when full — even with `\\n`); stderr is UNbuffered by default. So file logs can lose their last lines when the process dies abruptly (killed, crashed) — they were still in the user buffer. `fflush` only pushes from the user buffer into the kernel; making it durable on disk also needs `fsync`.',
    },
    3100,
    [out('terminal: đệm theo dòng · file/pipe: đệm khối · stderr: không đệm', 'info'), out('chết đột ngột → có thể mất phần còn trong bộ đệm · fflush ≠ fsync', 'warn')],
    { sfx: 'blip' }
  );

  push(
    'modern',
    { vi: 'Và vì sao mạng tốc độ cao phải tránh syscall', en: 'And why high-speed networking avoids syscalls' },
    {
      vi: 'Máy chủ nhận hàng triệu gói mỗi giây không muốn trả một syscall cho từng gói. Nên có `epoll` (một syscall biết trạng thái hàng nghìn kết nối), `io_uring` (xếp nhiều thao tác vào vùng nhớ chia sẻ, giảm số lần vượt), và kernel bypass như DPDK: ĐƯỜNG DỮ LIỆU đi thẳng giữa card mạng và tiến trình, không qua ngăn xếp mạng của kernel — nhưng việc thiết lập (cấp bộ nhớ, gắn thiết bị, quyền) vẫn cần kernel. Cùng một bài toán: giảm số lần vượt ranh giới trên đường nóng.',
      en: 'A server handling millions of packets per second does not want one syscall per packet. Hence `epoll` (one syscall learns the state of thousands of connections), `io_uring` (queue many operations in shared memory, fewer crossings), and kernel bypass such as DPDK: the DATA PATH runs directly between NIC and process, skipping the kernel’s network stack — but setup (memory, device binding, permissions) still goes through the kernel. Same problem: fewer boundary crossings on the hot path.',
    },
    3100,
    [out('epoll · io_uring · kernel bypass (đường dữ liệu) — giảm SỐ LẦN vượt', 'ok')],
    { sfx: 'lock' }
  );

  return steps;
}

export const syscallScenario: Scenario = {
  id: 'syscall',
  name: { vi: 'System call — cánh cửa duy nhất xuống kernel', en: 'System calls — the only door down to the kernel' },
  tagline: {
    vi: 'Trong mô hình 1,2 µs/syscall, đọc 1 MiB theo từng byte mất ~1,26 giây, theo khối 64 KiB chỉ vài mili giây — cùng dữ liệu. Khác biệt nằm ở số lần vượt ranh giới user/kernel.',
    en: 'Reading 1 MB byte by byte takes 1.2 seconds; in 64KB blocks, 8 milliseconds — same disk, same data. The difference is how many times you cross the user/kernel boundary, not how fast the disk is.',
  },
  icon: Shield,
  accent: '#a78bfa',
  group: 'os',
  keywords: ['syscall', 'system call', 'kernel', 'user mode', 'read', 'fd', 'printf', 'buffer', 'strace', 'io_uring', 'epoll'],
  lesson: {
    course: 'operating-systems',
    subject: 'OSG202',
    code: '1.1',
    slug: 'osg202-1-1-kernel-syscall',
    title: { vi: 'Nhân hệ điều hành & lời gọi hệ thống', en: 'The kernel & system calls' },
  },
  nodes: [],
  edges: [],
  panels,
  options: [
    {
      id: 'view',
      label: { vi: 'Phần nào', en: 'Which part' },
      defaultValue: 'call',
      choices: [
        {
          value: 'call',
          label: 'Đường đi một syscall',
          fullLabel: 'user mode → kernel mode → về lại',
          color: '#a78bfa',
          hint: { vi: 'vì sao app crash không sập máy', en: 'why an app crash spares the machine' },
        },
        {
          value: 'cost',
          label: 'Chi phí vượt ranh giới',
          fullLabel: '1,2 giây so với 8 mili giây',
          color: '#f43f5e',
          hint: { vi: 'vì sao printf có bộ đệm', en: 'why printf buffers' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.view === 'cost' ? buildCost() : buildCall()),
};
