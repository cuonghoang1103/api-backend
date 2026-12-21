/**
 * Máy tính · CEA201 / OSG202 — bộ nhớ ảo, TLB và page fault.
 *
 * Trên hệ có MMU và bộ nhớ ảo (máy tính, điện thoại, máy chủ thông thường),
 * địa chỉ mà chương trình NGƯỜI DÙNG thấy là địa chỉ ẢO. Con trỏ in ra
 * `0x7ffd4a2b` được MMU dịch sang địa chỉ vật lý; mỗi tiến trình có không gian
 * ảo riêng, nên hai chương trình cùng in `0x1000` thường trỏ hai khung RAM khác
 * nhau (trừ vùng cố ý chia sẻ). Vi điều khiển không MMU thì không như vậy.
 *
 * Lớp dịch địa chỉ này giải quyết ba việc một lúc:
 *   - Cách ly: tiến trình A không thể chạm vào bộ nhớ của B, vì bảng trang của
 *     A đơn giản là không có mục nào trỏ tới đó.
 *   - Ảo hoá dung lượng: chương trình xin 8GB trên máy 4GB vẫn chạy, vì phần
 *     chưa dùng tới không cần nằm trong RAM.
 *   - Chia sẻ: cùng một thư viện được nạp một lần rồi ánh xạ vào nhiều tiến
 *     trình, mỗi tiến trình tưởng mình có bản riêng.
 *
 * Cái giá là phải dịch địa chỉ — và bảng trang cũng nằm trong RAM. TLB đệm các
 * phép dịch gần đây để phần lớn lần truy cập khỏi phải tra bảng.
 * Rà soát 21/12/2026 theo Linux kernel docs 7.4 (mm/page_tables, admin-guide/
 * mm/concepts) + OSTEP ch.19/21. Số ns/µs/mục TLB là MINH HOẠ, tuỳ máy.
 */

import { Grid3x3 } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

const CODE = [
  'const buf = new Uint8Array(8 * 1024 * 1024);',
  'buf[0] = 1;        // chạm trang đầu',
  'buf[4096] = 2;     // trang kế tiếp',
  'buf[0] = 3;        // lại trang đầu',
];

const PANELS: PanelSpec[] = [
  {
    id: 'code',
    kind: 'code',
    title: { vi: 'Chương trình chạm bộ nhớ', en: 'A program touching memory' },
    file: 'app.js',
    x: 0,
    y: 0,
    w: 470,
    h: 208,
    lines: CODE,
  },
  {
    id: 'table',
    kind: 'table',
    title: { vi: 'Bảng trang của tiến trình', en: 'The process page table' },
    hint: { vi: 'trang ảo → khung vật lý · giả định trang 4 KiB', en: 'virtual page → physical frame · 4 KiB pages assumed' },
    x: 0,
    y: 220,
    w: 470,
    h: 340,
    accent: '#a78bfa',
    columns: [
      { key: 'v', label: 'trang ảo', flex: 1 },
      { key: 'p', label: 'khung thật', flex: 1.1 },
    ],
  },
  {
    id: 'steps',
    kind: 'lanes',
    title: { vi: 'Một lần đọc bộ nhớ đi qua đâu', en: 'What one memory read goes through' },
    x: 482,
    y: 0,
    w: 518,
    h: 300,
    accent: '#38bdf8',
    layout: 'rows',
    lanes: [
      { id: 'tlb', label: 'TLB', sub: { vi: 'đệm dịch địa chỉ', en: 'translation cache' }, accent: '#34d399' },
      { id: 'walk', label: 'Bảng trang', sub: { vi: 'phép DỊCH · nằm trong RAM', en: 'TRANSLATION · lives in RAM' }, accent: '#a78bfa' },
      { id: 'ram', label: 'Dữ liệu', sub: { vi: 'cache CPU hoặc RAM', en: 'CPU cache or RAM' }, accent: '#38bdf8' },
    ],
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'Nhật ký', en: 'Log' },
    file: 'kernel',
    x: 482,
    y: 312,
    w: 518,
    h: 248,
    accent: '#f59e0b',
    maxLines: 7,
  },
];

type Tone = 'ok' | 'warn' | 'err' | 'muted' | 'info';
const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const out = (label: string, tone: Tone = 'muted'): PanelOp => ({ p: 'out', op: 'push', item: { label, tone } });
const row = (id: string, v: string, p: string, tone: Tone): PanelOp => ({
  p: 'table',
  op: 'push',
  item: { id, label: v, cells: [v, p], tone },
});
const step = (lane: string, id: string, label: string, sub: string, tone: Tone): PanelOp => ({
  p: 'steps',
  op: 'push',
  lane,
  item: { id, label, sub, tone },
});
const wipeSteps = (): PanelOp => ({ p: 'steps', op: 'clear' });

type Push = (id: string, title: I18nText, detail: I18nText, duration: number, ops: PanelOp[], extra?: Partial<SimStep>) => void;

function collector(): { steps: SimStep[]; push: Push } {
  const steps: SimStep[] = [];
  const push: Push = (id, title, detail, duration, ops, extra = {}) => {
    steps.push({ id, title, detail, kind: 'INTERNAL', duration, ops, ...extra });
  };
  return { steps, push };
}

/* ── A — DỊCH ĐỊA CHỈ VÀ TLB ─────────────────────────────────── */

function buildTranslate(): SimStep[] {
  const { steps, push } = collector();

  push(
    'alloc',
    { vi: 'Xin 8 MiB — thường chưa tốn khung RAM nào', en: 'Ask for 8 MiB — usually no RAM frame yet' },
    {
      vi: 'Bộ nhớ được chia thành TRANG (page, ở đây giả định 4 KiB); RAM vật lý chia thành KHUNG (frame) cùng cỡ. 8 MiB = 2.048 trang. Trên Linux, một vùng lớn như vậy thường được cấp bằng ánh xạ ẨN DANH (anonymous mmap): kernel chỉ ghi nhận “vùng địa chỉ ảo này hợp lệ”, chưa gán khung — cấp phát LƯỜI. Nhưng đây là hành vi điển hình, không phải bảo đảm: runtime (V8 có thể khởi tạo vùng nhớ về 0), cấu hình overcommit và hệ điều hành đều ảnh hưởng.',
      en: 'Memory is split into PAGES (4 KiB assumed here); physical RAM into FRAMES of the same size. 8 MiB = 2,048 pages. On Linux such a large region is typically an ANONYMOUS mmap: the kernel only records “this virtual range is valid” and assigns no frame — LAZY allocation. That is typical behaviour, not a guarantee: the runtime (V8 may zero-initialise memory), overcommit settings and the OS all matter.',
    },
    2600,
    [lines([1]), row('t0', 'trang 0 … 2047 (8 MiB)', 'hợp lệ · chưa gán khung', 'muted'), out('mmap 8 MiB ẩn danh · thường 0 khung được cấp (Linux)', 'muted')],
    { sfx: 'click' }
  );

  push(
    'fault',
    { vi: 'Chạm lần đầu → page fault hợp lệ (minor)', en: 'First touch → a valid (minor) page fault' },
    {
      vi: 'MMU (khối phần cứng dịch địa chỉ) dịch địa chỉ ảo (VA) sang địa chỉ vật lý (PA) nhờ BẢNG TRANG; mỗi mục (PTE) ghi số khung, cờ “có mặt” và QUYỀN (đọc/ghi/thực thi, user/kernel). Ghi `buf[0]`: PTE của trang 0 chưa có khung ⇒ MMU gây PAGE FAULT — một ngoại lệ, CPU tạm dừng luồng này để kernel xử lý. Ở đây truy cập HỢP LỆ: kernel lấy một khung trống, điền PTE rồi cho lệnh chạy lại — gọi là minor fault (không phải đọc đĩa). Luồng đó bị chặn trong lúc xử lý; có thể quan sát qua bộ đếm minflt.',
      en: 'The MMU (the address-translation hardware) maps a virtual address (VA) to a physical address (PA) using the PAGE TABLE; each entry (PTE) holds the frame number, a “present” flag and PERMISSIONS (read/write/execute, user/kernel). Writing `buf[0]`: page 0’s PTE has no frame ⇒ the MMU raises a PAGE FAULT — an exception; the CPU pauses this thread for the kernel. The access is VALID here: the kernel takes a free frame, fills the PTE and restarts the instruction — a minor fault (no disk read). The thread is blocked meanwhile; it shows up in the minflt counter.',
    },
    3000,
    [
      lines([2]),
      step('walk', 'w1', 'tra bảng', 'không có khung', 'err'),
      row('t1', 'trang 0', 'khung 0x2A · vừa cấp', 'ok'),
      out('page fault (minor, hợp lệ) · cấp khung 0x2A · lệnh chạy lại', 'warn'),
    ],
    {
      sfx: 'buzz',
      teachingNote: {
        vi: 'Ba loại page fault: minor (hợp lệ, không đọc đĩa — như ở đây), major (hợp lệ nhưng phải đọc đĩa — nhánh “Khi RAM cạn”), và VI PHẠM (địa chỉ không hợp lệ/sai quyền ⇒ thường SIGSEGV).',
        en: 'Three kinds of page fault: minor (valid, no disk — as here), major (valid but needs a disk read — see “When RAM runs out”), and a VIOLATION (invalid address/wrong permission ⇒ usually SIGSEGV).',
      },
    }
  );

  push(
    'walk',
    { vi: '`buf[4096]` — trang 1, và cái giá của việc tra bảng', en: '`buf[4096]` — page 1, and the cost of walking the table' },
    {
      vi: '`buf[4096]` nằm ở trang 1 (giả định vùng nhớ căn đúng biên trang), nên lần chạm đầu cũng là minor fault và được cấp khung 0x2B. Điều đáng chú ý là phép DỊCH: bảng trang nằm trong RAM và có nhiều tầng — x86-64 thường 4 tầng (5 tầng nếu CPU và kernel bật). TRA BẢNG (page-table walk) nghĩa là đọc lần lượt từng tầng; nếu lần nào cũng phải tra từ RAM, một lần đọc dữ liệu kéo theo tới 4–5 lần đọc bảng. Thực tế các mục bảng cũng có thể nằm trong cache CPU và page-walk cache, nên chi phí thật tuỳ máy.',
      en: '`buf[4096]` sits in page 1 (assuming the buffer is page-aligned), so its first touch is also a minor fault and gets frame 0x2B. What matters is TRANSLATION: the page table lives in RAM and has several levels — x86-64 usually 4 (5 if the CPU and kernel enable it). A PAGE-TABLE WALK reads each level in turn; if every access walked from RAM, one data read would drag in up to 4–5 table reads. In practice table entries may also sit in CPU caches and page-walk caches, so the real cost depends on the machine.',
    },
    2900,
    [
      lines([3]),
      row('t1b', 'trang 1', 'khung 0x2B · vừa cấp', 'ok'),
      wipeSteps(),
      step('tlb', 'm0', 'TLB miss', 'trang 1 chưa dịch lần nào', 'warn'),
      step('walk', 'w1b', 'tra 4 tầng', 'PGD → PUD → PMD → PTE', 'warn'),
      step('ram', 'r1', 'ghi dữ liệu', 'sau khi dịch xong', 'warn'),
      out('trang 1: minor fault · cấp khung 0x2B', 'warn'),
      out('không có TLB: 1 truy cập dữ liệu + tới 4 lần đọc bảng', 'err'),
    ],
    { sfx: 'blip' }
  );

  push(
    'tlb',
    { vi: 'TLB — đệm nhớ những phép dịch vừa dùng', en: 'The TLB — a cache of recent translations' },
    {
      vi: 'TLB (Translation Lookaside Buffer) là bộ đệm nhỏ trong CPU nhớ các phép dịch trang → khung vừa dùng; số mục tuỳ CPU (từ vài chục ở tầng nhỏ nhất tới cỡ nghìn mục ở tầng lớn). Chạm `buf[0]` lần nữa: TLB HIT ⇒ có ngay khung 0x2A, KHÔNG phải tra bảng trang. Nhưng TLB chỉ bỏ được phần DỊCH — bản thân dữ liệu vẫn phải đọc/ghi, từ cache CPU nếu có, không thì từ RAM (hình: ô “Dữ liệu”). Độ trễ cụ thể là minh hoạ, tuỳ máy.',
      en: 'The TLB (Translation Lookaside Buffer) is a small cache inside the CPU holding recent page → frame translations; its size depends on the CPU (tens of entries in the smallest level up to around a thousand in larger levels). Touching `buf[0]` again: TLB HIT ⇒ frame 0x2A at once, NO page-table walk. But the TLB only removes the TRANSLATION cost — the data itself must still be read/written, from a CPU cache if present, otherwise RAM (the “Data” row). Exact latencies are illustrative and machine-dependent.',
    },
    3000,
    [
      lines([4]),
      wipeSteps(),
      step('tlb', 'h1', 'TLB HIT', 'trang 0 → khung 0x2A', 'ok'),
      step('ram', 'r2', 'ghi dữ liệu', 'cache hoặc RAM — không tra bảng', 'ok'),
      out('buf[0] lần 2 · TLB hit · bỏ qua tra bảng', 'ok'),
    ],
    { sfx: 'ping' }
  );

  push(
    'thrash',
    { vi: 'Vì sao truy cập rải rác trên vùng lớn có thể chậm hơn', en: 'Why scattered access over a large region can be slower' },
    {
      vi: 'Phạm vi TLB phủ = số mục × kích thước trang. Ví dụ minh hoạ: 1.536 mục × 4 KiB ≈ 6 MiB. Truy cập NGẪU NHIÊN trải trên vùng lớn hơn nhiều so với phạm vi đó dễ gây TLB MISS, mỗi miss là một lượt tra bảng nhiều tầng (một phần có thể trúng cache). Duyệt tuần tự dùng trọn mỗi trang trước khi sang trang mới nên ít miss hơn — một lý do nữa, bên cạnh cache dữ liệu, khiến tuần tự THƯỜNG nhanh hơn; nhưng không phải luôn luôn. Trang lớn (huge page: 2 MiB/1 GiB trên x86) tăng phạm vi phủ, giảm miss.',
      en: 'TLB reach = entries × page size. Illustrative example: 1,536 entries × 4 KiB ≈ 6 MiB. RANDOM access spread over a region much larger than that tends to cause TLB MISSES, each one a multi-level table walk (partly served from cache). Sequential access uses a whole page before moving on, so it misses less — another reason, besides the data cache, that sequential access is USUALLY faster; not always. Huge pages (2 MiB/1 GiB on x86) extend the reach and cut misses.',
    },
    2900,
    [wipeSteps(), step('tlb', 'm1', 'TLB MISS', 'trang ngoài phạm vi TLB', 'err'), step('walk', 'w2', 'tra bảng', 'nhiều tầng (một phần trúng cache)', 'err'), step('ram', 'r3', 'đọc dữ liệu', 'sau khi dịch', 'warn'), out('ngẫu nhiên ≫ phạm vi TLB (minh hoạ ~6 MiB) → miss nhiều hơn', 'err')],
    { sfx: 'error' }
  );

  push(
    'isolate',
    { vi: 'Phần thưởng lớn: cách ly giữa các tiến trình', en: 'A big payoff: isolation between processes' },
    {
      vi: 'Tiến trình B có bảng trang riêng: cùng VA 0x0 nhưng trỏ khung 0x71, khác khung của A. Bảng của B thường không có mục nào trỏ tới khung riêng của A, và MMU còn kiểm BIT QUYỀN của PTE ở mỗi lần truy cập (ví dụ trang chỉ đọc, trang chỉ kernel); vi phạm ⇒ page fault và kernel thường gửi SIGSEGV. Có ngoại lệ CỐ Ý: thư viện dùng chung, bộ nhớ chia sẻ, copy-on-write sau fork — cùng một khung được ánh xạ vào nhiều tiến trình. Đây là một nền tảng quan trọng của bảo mật ở tầng hệ điều hành.',
      en: 'Process B has its own page table: the same VA 0x0 maps to frame 0x71, not A’s frame. B’s table normally has no entry for A’s private frames, and the MMU also checks the PTE’s PERMISSION bits on every access (e.g. read-only or kernel-only pages); a violation ⇒ page fault, and the kernel usually sends SIGSEGV. There are DELIBERATE exceptions: shared libraries, shared memory, copy-on-write after fork — one frame mapped into several processes. This is an important foundation of OS-level security.',
    },
    2900,
    [row('t2', 'tiến trình B · trang 0', 'khung 0x71 · khác hẳn', 'info'), out('cùng VA 0x0 → hai khung khác nhau (trừ vùng chia sẻ)', 'ok')],
    { sfx: 'lock' }
  );

  return steps;
}

/* ── B — KHI RAM CẠN: SWAP ───────────────────────────────────── */

function buildSwap(): SimStep[] {
  const { steps, push } = collector();

  push(
    'full',
    { vi: 'RAM đầy, nhưng chương trình vẫn cần thêm khung', en: 'RAM is full, and the program needs more frames' },
    {
      vi: 'Mọi khung đã có chủ. Kernel phải THU HỒI (reclaim) khung. Có nhiều lựa chọn: trang page cache SẠCH (nội dung file chưa sửa) bỏ ngay được vì đọc lại từ file; trang file BẨN phải ghi về file trước; trang ẨN DANH (heap, stack) chỉ đẩy đi được nếu có SWAP (vùng đĩa dành cho trang ẩn danh). Kernel chọn theo kiểu xấp xỉ “ít được dùng gần đây nhất” (LRU) — ở đây là mô hình đơn giản hoá. Hình minh hoạ trường hợp trang ẩn danh và có swap.',
      en: 'Every frame is taken. The kernel must RECLAIM frames. There are several options: CLEAN page-cache pages (unmodified file contents) can be dropped at once and re-read from the file; DIRTY file pages are written back first; ANONYMOUS pages (heap, stack) can only be pushed out if there is SWAP (disk space for anonymous pages). The kernel picks roughly “least recently used” (LRU) — simplified here. The picture shows the anonymous-page, swap-enabled case.',
    },
    2700,
    [lines([1]), row('s0', 'trang 0', 'khung 0x2A', 'ok'), row('s1', 'trang 1', 'khung 0x2B', 'ok'), out('RAM đầy · cần thu hồi khung (xấp xỉ LRU)', 'warn')],
    { sfx: 'click' }
  );

  push(
    'evict',
    { vi: 'Đẩy trang ẩn danh ra swap, đánh dấu “không có mặt”', en: 'Push an anonymous page to swap, mark it “not present”' },
    {
      vi: 'Trang 1 là trang ẩn danh: nội dung được ghi ra vùng swap, khung 0x2B được thu hồi, PTE đổi cờ thành KHÔNG CÓ MẶT (kèm vị trí trong swap). Tiến trình sở hữu không được báo — với nó, bộ nhớ vẫn nguyên; lần chạm sau sẽ lộ ra bằng độ trễ.',
      en: 'Page 1 is anonymous: its contents are written to swap, frame 0x2B is reclaimed, and the PTE flips to NOT PRESENT (recording where it lives in swap). The owning process is not told — to it, memory looks intact; the next touch reveals it as latency.',
    },
    2900,
    [{ p: 'table', op: 'clear' }, row('s0b', 'trang 0', 'khung 0x2A', 'ok'), row('s2', 'trang 1', 'không có mặt · nằm trong swap', 'err'), out('swap out trang 1 · khung 0x2B được thu hồi', 'warn')],
    { sfx: 'stream' }
  );

  push(
    'back',
    { vi: 'Chạm lại trang đó — major fault, đắt hơn nhiều', en: 'Touching that page again — a major fault, far more expensive' },
    {
      vi: 'Lại là page fault hợp lệ, nhưng là MAJOR fault: kernel phải ĐỌC TỪ ĐĨA (swap) vào một khung rồi mới cho lệnh chạy lại. Ví dụ minh hoạ: SSD ~100 µs so với truy cập RAM ~100 ns ⇒ cỡ 1.000 lần — số thật tuỳ máy. LUỒNG chạm trang đó bị chặn trong lúc chờ; luồng khác vẫn chạy. Quan sát được: bộ đếm majflt của tiến trình (/proc/<pid>/stat), `vmstat`, `perf`.',
      en: 'A valid page fault again, but a MAJOR one: the kernel must READ FROM DISK (swap) into a frame before restarting the instruction. Illustrative: SSD ~100 µs vs a RAM access ~100 ns ⇒ around 1,000× — real numbers depend on the machine. The THREAD touching the page blocks meanwhile; other threads keep running. Observable: the process’s majflt counter (/proc/<pid>/stat), `vmstat`, `perf`.',
    },
    3000,
    [
      lines([3]),
      step('walk', 'v1', 'PTE: không có mặt', 'major fault · đọc từ swap', 'err'),
      { p: 'table', op: 'clear' },
      row('s0c', 'trang 0', 'khung 0x2A', 'ok'),
      row('s3', 'trang 1', 'khung 0x2C · nạp lại từ swap', 'warn'),
      out('buf[4096] · page fault (major) · đọc swap · ~100µs (minh hoạ)', 'err'),
    ],
    { sfx: 'error' }
  );

  push(
    'thrash',
    { vi: 'Nếu chuyện này lặp liên tục: thrashing', en: 'If this repeats constantly: thrashing' },
    {
      vi: 'TẬP LÀM VIỆC (working set) là tập trang mà chương trình đang thật sự dùng trong một khoảng thời gian. Nếu tổng tập làm việc của các tiến trình LỚN HƠN RAM, mỗi trang vừa nạp có thể đẩy ra một trang khác cũng đang cần — máy dành phần lớn thời gian chuyển trang thay vì chạy mã: *thrashing*. Không phải lúc nào cũng xảy ra (tuỳ mẫu truy cập, chính sách thu hồi). Dấu hiệu thường gặp: CPU dùng thấp, đĩa bận, swap-in/major fault liên tục; con số trong log là minh hoạ.',
      en: 'The WORKING SET is the set of pages a program actually uses over a period. If the combined working sets EXCEED RAM, each page brought in may evict another that is also needed — the machine spends most of its time moving pages instead of running code: *thrashing*. It does not always happen (it depends on access patterns and reclaim policy). Typical signs: low CPU use, busy disk, constant swap-ins/major faults; the numbers in the log are illustrative.',
    },
    3000,
    [out('thrashing (minh hoạ) · CPU 8% · đĩa 100% · major fault liên tục', 'err')],
    { sfx: 'buzz' }
  );

  push(
    'lesson',
    { vi: 'Nối lại với thực tế vận hành', en: 'Tying it back to running real servers' },
    {
      vi: 'Trên VPS, giai đoạn “chậm lờ đờ nhưng chưa chết” có thể xuất hiện trước khi kernel hết cách thu hồi và gọi OOM KILLER (kết thúc một tiến trình để lấy lại bộ nhớ — Linux docs) — nhưng không phải lúc nào cũng theo trình tự đó; không có swap thì OOM có thể tới sớm hơn. Swap không phải RAM thêm: nó cho chỗ đặt trang ẩn danh ít dùng. “Swap đang dùng” chưa chắc là quá tải (trang ít dùng nằm yên trong swap là bình thường); dấu hiệu đáng lo là swap-in/major fault liên tục kèm độ trễ tăng.',
      en: 'On a VPS, a “sluggish but not dead” phase can appear before the kernel runs out of reclaim options and invokes the OOM KILLER (terminating a process to recover memory — Linux docs) — but not always in that order; without swap, OOM may come sooner. Swap is not extra RAM: it is a place for rarely used anonymous pages. “Swap in use” is not proof of overload (idle pages parked in swap are normal); the worrying sign is constant swap-ins/major faults with rising latency.',
    },
    2900,
    [lines([])],
    { sfx: 'lock' }
  );

  return steps;
}

export const virtualMemoryScenario: Scenario = {
  id: 'virtual-memory',
  name: { vi: 'Bộ nhớ ảo — con trỏ bạn thấy là địa chỉ ảo', en: 'Virtual memory — the pointers you see are virtual addresses' },
  tagline: {
    vi: 'Hai tiến trình cùng in địa chỉ 0x1000 thường trỏ hai khung RAM khác nhau. Trên Linux, cấp phát 8 MiB thường chưa tốn khung nào cho tới lúc chạm — lần chạm đầu là một page fault hợp lệ; TLB giúp khỏi tra bảng mỗi lần; RAM cạn thì có swap, major fault và có thể thrashing.',
    en: 'Two processes printing address 0x1000 usually reach different RAM frames. On Linux, allocating 8 MiB typically uses no frame until touched — the first touch is a valid page fault; the TLB avoids walking the table each time; when RAM runs out come swap, major faults and possibly thrashing.',
  },
  icon: Grid3x3,
  accent: '#a78bfa',
  group: 'computer',
  keywords: ['bo nho ao', 'virtual memory', 'page', 'trang', 'frame', 'khung', 'page table', 'bang trang', 'PTE', 'MMU', 'TLB', 'page fault', 'minor fault', 'major fault', 'swap', 'thrashing', 'working set', 'OOM', 'huge page', 'CEA201', 'OSG202'],
  flowLabels: {
    INTERNAL: { vi: 'Bước dịch địa chỉ / quản lý bộ nhớ', en: 'Address translation / memory management step' },
  },
  references: [
    {
      title: 'Linux kernel docs (7.4) — Page Tables',
      url: 'https://docs.kernel.org/mm/page_tables.html',
      kind: 'official',
      note: {
        vi: 'pfn/PAGE_SIZE (ví dụ 4KB, 16KB), nhiều tầng bảng (tới 5), MMU + TLB + page-walk cache, page fault hợp lệ/vi phạm, OOM. Nguồn Linux minh hoạ — không mô tả riêng V8/Uint8Array.',
        en: 'pfn/PAGE_SIZE (e.g. 4KB, 16KB), multi-level tables (up to 5), MMU + TLB + page-walk caches, valid/invalid faults, OOM. Linux reference — not specific to V8/Uint8Array.',
      },
    },
    {
      title: 'Linux kernel docs (7.4) — Concepts overview (admin-guide/mm)',
      url: 'https://docs.kernel.org/admin-guide/mm/concepts.html',
      kind: 'official',
      note: {
        vi: 'Huge pages, page cache, bộ nhớ ẩn danh (đọc ⇒ trang số 0 dùng chung, ghi ⇒ cấp khung), reclaim, OOM killer.',
        en: 'Huge pages, page cache, anonymous memory (read ⇒ shared zero page, write ⇒ new frame), reclaim, OOM killer.',
      },
    },
    {
      title: 'OSTEP — Chapter 19: Paging: Faster Translations (TLBs)',
      url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-tlbs.pdf',
      kind: 'learn',
      note: { vi: 'TLB hit/miss, phạm vi phủ, ví dụ duyệt mảng.', en: 'TLB hits/misses, coverage, array-walk example.' },
    },
    {
      title: 'OSTEP — Chapter 21: Beyond Physical Memory: Mechanisms',
      url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys.pdf',
      kind: 'learn',
      note: { vi: 'Swap, bit có mặt, page fault phải đọc đĩa.', en: 'Swap space, the present bit, page faults that read disk.' },
    },
    {
      title: 'Linux man-pages — proc_pid_stat(5)',
      url: 'https://man7.org/linux/man-pages/man5/proc_pid_stat.5.html',
      kind: 'official',
      note: { vi: 'Trường minflt / majflt: đếm minor và major fault của tiến trình.', en: 'Fields minflt / majflt: a process’s minor and major fault counts.' },
    },
  ],
  lesson: {
    course: 'computer-organization-and-architecture',
    subject: 'CEA201',
    code: '8.1',
    slug: 'cea201-8-1-os-support',
    title: { vi: 'Lập lịch, quản lý bộ nhớ & bộ nhớ ảo', en: 'Scheduling, memory management & virtual memory' },
  },
  nodes: [],
  edges: [],
  panels: PANELS,
  options: [
    {
      id: 'view',
      label: { vi: 'Tình huống', en: 'Situation' },
      defaultValue: 'translate',
      choices: [
        {
          value: 'translate',
          label: 'Dịch địa chỉ & TLB',
          fullLabel: 'Page fault đầu tiên và vai trò của TLB',
          color: '#a78bfa',
          hint: { vi: 'VA → PA, TLB, page fault', en: 'VA → PA, TLB, page faults' },
        },
        {
          value: 'swap',
          label: 'Khi RAM cạn',
          fullLabel: 'Đẩy trang ra đĩa và thrashing',
          color: '#f43f5e',
          hint: { vi: 'reclaim, swap, major fault', en: 'reclaim, swap, major faults' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.view === 'swap' ? buildSwap() : buildTranslate()),
};
