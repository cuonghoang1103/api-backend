/**
 * Máy tính · CEA201 / OSG202 — ngắt và DMA.
 *
 * Câu hỏi: CPU làm một bước trong chưa tới một nano giây, còn thiết bị I/O cần
 * hàng chục micro giây trở lên. Vậy nó làm gì trong lúc chờ? Hai cách cơ bản,
 * cả hai đều được dùng trong máy thật (và có thể kết hợp):
 *
 *   Hỏi vòng (polling)  — CPU liên tục hỏi "xong chưa?". Đơn giản, đáp ứng
 *                         nhanh với thiết bị nhanh, nhưng giữ một lõi bận.
 *   Ngắt (interrupt)    — thiết bị TỰ báo CPU khi xong. CPU làm việc khác (nếu
 *                         có việc) trong lúc chờ. Cách phổ biến với thiết bị chậm.
 *
 * Và khi dữ liệu lớn, ngay cả ngắt cũng chưa đủ: nếu CPU phải tự chép từng
 * byte từ thiết bị vào RAM thì nó lại bận cả thời gian truyền. DMA giải quyết
 * nốt phần đó — một khối phần cứng riêng chép dữ liệu thẳng vào RAM, chỉ báo
 * CPU đúng một lần khi xong.
 *
 * Ngắt + DMA nằm ở tận đáy của "I/O bất đồng bộ": `await fs.readFile()` trong
 * Node đi qua threadpool của libuv → syscall → driver → thiết bị → ngắt → event
 * loop (rà soát 21/12/2026 theo Node.js Learn + libuv design + OSTEP ch.36).
 */

import { Timer } from 'lucide-react';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

const nodes = [
  { id: 'cpu', label: 'CPU', kind: 'server' as const, x: 180, y: 300, sublabel: { vi: '3 GHz · 0,33ns/chu kỳ', en: '3 GHz · 0.33ns/cycle' } },
  { id: 'pic', label: 'Bộ điều khiển ngắt', kind: 'gateway' as const, x: 470, y: 150, sublabel: { vi: 'xếp hàng, đánh số ưu tiên', en: 'queues and prioritises' } },
  { id: 'disk', label: 'Ổ SSD', kind: 'storage' as const, x: 760, y: 300, sublabel: { vi: '~100µs (giả định) ≈ 300.000 chu kỳ', en: '~100µs (assumed) ≈ 300,000 cycles' } },
  { id: 'ram', label: 'RAM', kind: 'db' as const, x: 470, y: 470, sublabel: { vi: 'nơi dữ liệu phải tới', en: 'where the data must land' } },
  { id: 'dma', label: 'DMA', kind: 'worker' as const, x: 760, y: 470, sublabel: { vi: 'chép hộ CPU', en: 'copies on the CPU’s behalf' } },
];

const edges = [
  { id: 'e_cpu_disk', from: 'cpu', to: 'disk' },
  { id: 'e_disk_pic', from: 'disk', to: 'pic' },
  { id: 'e_pic_cpu', from: 'pic', to: 'cpu' },
  { id: 'e_disk_dma', from: 'disk', to: 'dma' },
  { id: 'e_dma_ram', from: 'dma', to: 'ram' },
  { id: 'e_cpu_ram', from: 'cpu', to: 'ram', ghost: true },
];

type Push = (step: Partial<SimStep> & { id: string; title: I18nText; detail: I18nText; duration: number }) => void;

function collector(): { steps: SimStep[]; push: Push } {
  const steps: SimStep[] = [];
  const push: Push = (s) => {
    steps.push({ kind: 'INTERNAL', ...s } as SimStep);
  };
  return { steps, push };
}

/* ── A — HỎI VÒNG SO VỚI NGẮT ────────────────────────────────── */

function buildInterrupt(): SimStep[] {
  const { steps, push } = collector();

  push({
    id: 'ask',
    title: { vi: 'CPU yêu cầu đọc một khối dữ liệu từ đĩa', en: 'The CPU asks the disk for a block' },
    detail: {
      vi: 'CPU là bộ xử lý chạy lệnh; RAM là bộ nhớ chính (nhanh, mất khi tắt điện); SSD là ổ lưu trữ (chậm hơn RAM nhiều, giữ dữ liệu khi tắt). CPU 3 GHz có 3 tỉ nhịp xung (chu kỳ) mỗi giây ⇒ 1 chu kỳ ≈ 0,33 ns. Giả định minh hoạ: SSD cần khoảng 100 µs (micro giây = một phần triệu giây) cho lần đọc này — thời gian thật tuỳ ổ và tải. 100 µs × 3·10⁹ chu kỳ/s = 300.000 chu kỳ danh định. Câu hỏi là: ba trăm nghìn chu kỳ ấy dùng vào việc gì?',
      en: 'The CPU executes instructions; RAM is main memory (fast, lost on power-off); an SSD is storage (much slower than RAM, keeps data when off). A 3 GHz CPU has 3 billion clock ticks (cycles) per second ⇒ 1 cycle ≈ 0.33 ns. Illustrative assumption: the SSD needs about 100 µs (microseconds = millionths of a second) for this read — real timing depends on the drive and load. 100 µs × 3·10⁹ cycles/s = 300,000 nominal cycles. The question: what are those three hundred thousand cycles spent on?',
    },
    duration: 2600,
    edge: 'e_cpu_disk',
    kind: 'QUERY',
    nodeStates: { cpu: 'active', disk: 'processing' },
    packetLabel: 'đọc khối 4KB',
    sfx: 'click',
    log: { vi: 'đọc sector 12480 · giả định SSD cần ~100µs', en: 'read sector 12480 · assume SSD needs ~100µs' },
  });

  push({
    id: 'poll',
    title: { vi: 'Cách thứ nhất: hỏi vòng — lõi này bận chờ', en: 'Option one: polling — this core busy-waits' },
    detail: {
      vi: 'HỎI VÒNG (polling): CPU lặp `while (!disk.ready()) {}`, liên tục đọc thanh ghi trạng thái của thiết bị. Rất đơn giản, và có thể đáp ứng nhanh nhất khi thiết bị nhanh và có một lõi dành riêng, vì biết gần như ngay khi dữ liệu sẵn sàng (không tốn chi phí xử lý ngắt + chuyển ngữ cảnh). Cái giá: lõi đó tiêu ~300.000 chu kỳ chỉ để nghe “chưa”. Với thiết bị chậm trên máy nhiều tác vụ thì lãng phí; với thiết bị rất nhanh (driver mạng/NVMe hiệu năng cao) hoặc vi điều khiển, người ta vẫn chọn hỏi vòng, hoặc lai: hỏi vòng một lúc rồi chuyển sang ngắt.',
      en: 'POLLING: the CPU loops `while (!disk.ready()) {}`, repeatedly reading the device’s status register. Very simple, and potentially the fastest response when the device is fast and a core is dedicated, since it notices almost immediately (no interrupt-handling + context-switch overhead). The price: that core spends ~300,000 cycles hearing “not yet”. For a slow device on a multitasking machine that is waste; for very fast devices (high-performance network/NVMe drivers) or microcontrollers people still poll, or go hybrid: poll briefly, then fall back to interrupts.',
    },
    duration: 3100,
    at: 'cpu',
    kind: 'ERROR',
    nodeStates: { cpu: 'error' },
    sfx: 'buzz',
    log: { vi: 'while(!ready){} · ~300.000 chu kỳ hỏi "xong chưa?"', en: 'while(!ready){} · ~300,000 cycles asking "done yet?"' },
    teachingNote: {
      vi: 'Hỏi lớp: hỏi vòng có bao giờ ĐÚNG không? Có — khi thiết bị nhanh và độ trễ quan trọng hơn một lõi CPU (OSTEP ch.36: “interrupts not always better than polling”).',
      en: 'Ask the class: is polling ever right? Yes — when the device is fast and latency matters more than a CPU core (OSTEP ch.36: “interrupts not always better than polling”).',
    },
  });

  push({
    id: 'switch',
    title: { vi: 'Cách thứ hai: CPU bỏ đi làm việc khác', en: 'Option two: the CPU goes and does something else' },
    detail: {
      vi: 'Hệ điều hành cất trạng thái tiến trình A (đang chờ), đánh dấu nó “chờ I/O”, rồi cho tiến trình khác chạy — gọi là CHUYỂN NGỮ CẢNH (context switch). CPU chỉ làm việc khác được NẾU có việc sẵn sàng; nếu không có tiến trình nào chạy được, lõi chuyển sang trạng thái nghỉ (idle) để tiết kiệm điện. Cơ chế này là một lý do máy mở được hàng chục ứng dụng trên vài lõi.',
      en: 'The operating system saves the state of process A (waiting), marks it “blocked on I/O”, and runs another process — a CONTEXT SWITCH. The CPU can only do other work IF something is ready to run; if nothing is, the core enters an idle state to save power. This is one reason a machine runs dozens of applications on a few cores.',
    },
    duration: 2900,
    at: 'cpu',
    kind: 'INTERNAL',
    nodeStates: { cpu: 'success' },
    sfx: 'swoosh',
    log: { vi: 'tiến trình A → chờ I/O · CPU chạy B (nếu có, không thì nghỉ)', en: 'process A → blocked · CPU runs B (if any, else idles)' },
  });

  push({
    id: 'raise',
    title: { vi: 'Đĩa xong việc và TỰ báo CPU — ngắt (IRQ)', en: 'The disk finishes and signals the CPU — an interrupt (IRQ)' },
    detail: {
      vi: 'Chiều điều khiển đảo ngược: thiết bị báo, CPU không phải hỏi. Yêu cầu ngắt (IRQ — Interrupt Request) có thể đi qua một chân tín hiệu (kiểu cũ), hoặc, với thiết bị PCIe hiện đại như SSD NVMe, thường là một lần GHI thông điệp (MSI/MSI-X). Bộ điều khiển ngắt (APIC trên x86, GIC trên ARM…) chọn lõi nhận và xét ưu tiên. Lõi nhận sẽ tạm dừng việc đang làm ở ranh giới lệnh — NẾU ngắt đó không bị che (mask) và mức ưu tiên cho phép; không thì ngắt chờ. Số IRQ do nền tảng/OS cấp: “IRQ 14” là kênh đĩa IDE kiểu cũ trên PC, ở đây chỉ là nhãn minh hoạ.',
      en: 'Control inverts: the device reports, the CPU need not ask. An interrupt request (IRQ) can travel on a signal pin (the old way) or, for modern PCIe devices such as NVMe SSDs, typically as a message WRITE (MSI/MSI-X). The interrupt controller (APIC on x86, GIC on ARM…) picks the receiving core and applies priorities. That core pauses its current work at an instruction boundary — IF the interrupt is not masked and its priority allows; otherwise it stays pending. IRQ numbers are assigned by the platform/OS: “IRQ 14” was the legacy PC IDE disk channel and is only an illustrative label here.',
    },
    duration: 2900,
    edge: 'e_disk_pic',
    kind: 'EVENT',
    nodeStates: { disk: 'success', pic: 'processing' },
    packetLabel: 'IRQ (minh hoạ)',
    sfx: 'ping',
    log: { vi: 'đĩa báo ngắt (chân tín hiệu hoặc MSI) · bộ điều khiển xét ưu tiên', en: 'disk raises an IRQ (pin or MSI) · controller applies priority' },
  });

  push({
    id: 'handler',
    title: { vi: 'CPU nhảy vào trình xử lý ngắt, rồi quay lại y chỗ cũ', en: 'The CPU jumps to a handler, then returns exactly where it was' },
    detail: {
      vi: 'Trên lõi nhận ngắt: phần cứng cất trạng thái tối thiểu, tra bảng vector ngắt để lấy địa chỉ TRÌNH XỬ LÝ NGẮT (handler — đoạn mã driver/kernel cho ngắt này), rồi nhảy tới đó. Xử lý xong thì khôi phục và chạy tiếp việc dang dở (hoặc bộ lập lịch chọn việc khác — ví dụ A vừa được đánh thức). Các lõi KHÁC vẫn chạy bình thường. Handler nên ngắn vì trong lúc chạy, lõi đó bận và thường che bớt các ngắt khác; phần việc nặng được HOÃN sang ngữ cảnh khác (trong Linux: softirq, threaded IRQ, workqueue). Ngắt lồng nhau có hay không tuỳ kiến trúc và ưu tiên.',
      en: 'On the receiving core: the hardware saves minimal state, looks up the INTERRUPT HANDLER (the driver/kernel code for this interrupt) in the interrupt vector table, and jumps there. Afterwards it restores state and resumes the interrupted work (or the scheduler picks something else — e.g. the just-woken A). OTHER cores keep running normally. Handlers should be short because, while one runs, that core is busy and usually masks some other interrupts; heavy work is DEFERRED to another context (in Linux: softirq, threaded IRQs, workqueues). Whether interrupts nest depends on the architecture and priorities.',
    },
    duration: 3100,
    edge: 'e_pic_cpu',
    kind: 'INTERNAL',
    nodeStates: { pic: 'success', cpu: 'processing' },
    packetLabel: 'vector → handler',
    sfx: 'blip',
    log: { vi: 'lưu trạng thái → handler (ngắn) → hoãn việc nặng → chạy tiếp · A sẵn sàng', en: 'save state → short handler → defer heavy work → resume · A runnable' },
  });

  push({
    id: 'async',
    title: { vi: 'Ngắt nằm tận đáy của await — qua nhiều lớp', en: 'Interrupts sit at the bottom of await — through several layers' },
    detail: {
      vi: 'CALLBACK là hàm bạn đưa để được gọi lại khi việc xong; PROMISE là đối tượng đại diện cho kết quả sẽ có; `await` tạm dừng hàm async tới khi Promise xong, nhường luồng JS cho event loop. Với `await fs.promises.readFile()` trong Node: yêu cầu được giao cho một luồng trong threadpool của libuv (Node docs: mọi API file system trừ FSWatcher và bản sync dùng threadpool) → luồng đó gọi syscall `read()` và bị chặn → kernel, driver, thiết bị (DMA + ngắt) → kernel đánh thức luồng → libuv báo event loop → Promise resolve → mã sau `await` chạy. Nếu dữ liệu đã nằm trong page cache thì không cần chạm đĩa. Và không phải mọi `await` đều là I/O đĩa: socket mạng dùng epoll/kqueue, timer hay Promise thường không liên quan thiết bị.',
      en: 'A CALLBACK is a function you hand over to be called when work finishes; a PROMISE is an object standing for a future result; `await` suspends the async function until the Promise settles, yielding the JS thread to the event loop. For `await fs.promises.readFile()` in Node: the request goes to a libuv threadpool thread (Node docs: all file system APIs except FSWatcher and the sync ones use the threadpool) → that thread makes a blocking `read()` syscall → kernel, driver, device (DMA + interrupt) → the kernel wakes the thread → libuv notifies the event loop → the Promise resolves → the code after `await` runs. If the data is already in the page cache, the disk is not touched. And not every `await` is disk I/O: network sockets use epoll/kqueue, and timers or plain Promises involve no device.',
    },
    duration: 3100,
    at: 'cpu',
    nodeStates: { cpu: 'success' },
    sfx: 'lock',
    log: { vi: 'readFile → threadpool → read() → đĩa → IRQ → event loop → Promise', en: 'readFile → threadpool → read() → disk → IRQ → event loop → Promise' },
  });

  return steps;
}

/* ── B — DMA ─────────────────────────────────────────────────── */

function buildDma(): SimStep[] {
  const { steps, push } = collector();

  push({
    id: 'big',
    title: { vi: 'Lần này đọc 100MB, không phải 4KB', en: 'This time it is 100MB, not 4KB' },
    detail: {
      vi: 'Ngắt giải quyết chuyện CHỜ. Còn chuyện CHÉP: dữ liệu phải đi từ thiết bị vào RAM qua BUS (đường truyền dữ liệu giữa các khối), và nếu CPU tự làm việc đó (gọi là PIO — programmed I/O) thì lõi đó bận suốt thời gian truyền — chỉ khác là bận chép thay vì bận chờ.',
      en: 'Interrupts solve WAITING. There is still COPYING: the data must travel from the device into RAM over a BUS (the data path between blocks), and if the CPU does that itself (PIO — programmed I/O) that core is busy for the whole transfer — busy copying instead of busy waiting.',
    },
    duration: 2600,
    edge: 'e_cpu_disk',
    kind: 'QUERY',
    nodeStates: { cpu: 'active', disk: 'processing' },
    packetLabel: 'đọc 100MB',
    sfx: 'click',
  });

  push({
    id: 'byte',
    title: { vi: 'Nếu CPU tự chép: hàng triệu lệnh chỉ để chuyển byte', en: 'If the CPU copies: millions of instructions just moving bytes' },
    detail: {
      vi: 'Mỗi vòng lặp đọc một TỪ (word) từ thiết bị rồi ghi vào RAM. Với 100 MiB: từ 8 byte ⇒ ~13 triệu lần lặp, từ 4 byte ⇒ ~26 triệu (giả định mỗi lần chép một từ). Lõi đang chép chạy hết công suất mà chỉ làm băng chuyền; ứng dụng khác vẫn chạy trên các lõi khác, nhưng mất trọn phần thời gian của lõi này.',
      en: 'Each iteration reads a WORD from the device and writes it into RAM. For 100 MiB: 8-byte words ⇒ ~13 million iterations, 4-byte words ⇒ ~26 million (assuming one word per copy). The copying core runs flat out acting as a conveyor belt; other applications still run on other cores, but lose this core’s time entirely.',
    },
    duration: 2900,
    edge: 'e_cpu_ram',
    kind: 'ERROR',
    nodeStates: { cpu: 'error' },
    packetLabel: 'chép từng từ',
    sfx: 'buzz',
    log: { vi: 'lõi này bận 100% · không tính toán gì, chỉ chép', en: 'this core at 100% · computing nothing, only copying' },
  });

  push({
    id: 'dma',
    title: { vi: 'DMA — giao việc chép cho một khối phần cứng riêng', en: 'DMA — hand the copying to dedicated hardware' },
    detail: {
      vi: 'DMA (Direct Memory Access — truy cập bộ nhớ trực tiếp): driver trên CPU chỉ mô tả việc cần làm — lấy từ đâu, đặt vào đâu, bao nhiêu byte (thường là một danh sách nhiều đoạn, scatter-gather) — rồi CPU đi làm việc khác. Hình vẽ theo mô hình có MỘT bộ điều khiển DMA riêng; trong máy hiện đại, nhiều thiết bị (SSD NVMe, card mạng) tự làm “bus master”, có bộ máy DMA riêng và tự đọc/ghi RAM. Dữ liệu không đi qua thanh ghi của CPU.',
      en: 'DMA (Direct Memory Access): the driver on the CPU only describes the job — source, destination, byte count (often a list of segments, scatter-gather) — and the CPU moves on. The picture models ONE separate DMA controller; in modern machines many devices (NVMe SSDs, network cards) act as “bus masters” with their own DMA engines and read/write RAM themselves. The data does not pass through CPU registers.',
    },
    duration: 3000,
    edge: 'e_disk_dma',
    kind: 'INTERNAL',
    nodeStates: { cpu: 'success', dma: 'processing' },
    packetLabel: 'nguồn · đích · độ dài',
    sfx: 'swoosh',
    log: { vi: 'DMA: src=đĩa · dst=0x8000 · len=100MB', en: 'DMA: src=disk · dst=0x8000 · len=100MB' },
  });

  push({
    id: 'transfer',
    title: { vi: 'Dữ liệu chảy thẳng vào RAM trong lúc CPU tính việc khác', en: 'Data flows into RAM while the CPU computes something else' },
    detail: {
      vi: 'Hai việc chạy song song vì dùng hai khối phần cứng khác nhau. Chỗ chúng có thể đụng nhau là băng thông bus và bộ nhớ: DMA có lúc tranh với CPU, nên một lần truyền lớn có thể làm chậm máy đôi chút — mức độ tuỳ loại bus, bộ điều khiển bộ nhớ và tải lúc đó.',
      en: 'Two activities run in parallel because they use different hardware blocks. Where they can collide is bus and memory bandwidth: DMA may contend with the CPU, so a large transfer can slow the machine slightly — how much depends on the bus, the memory controller and the load at the time.',
    },
    duration: 3000,
    edge: 'e_dma_ram',
    kind: 'RESPONSE',
    nodeStates: { dma: 'processing', ram: 'processing', cpu: 'success' },
    packetLabel: '100MB',
    sfx: 'stream',
    log: { vi: 'DMA đang chép · CPU chạy ứng dụng (có thể tranh băng thông)', en: 'DMA copying · CPU running apps (may share bandwidth)' },
  });

  push({
    id: 'done',
    title: { vi: 'Xong thì báo CPU bằng ngắt — mô hình: một lần', en: 'When finished, interrupt the CPU — in the model: once' },
    detail: {
      vi: 'Trong mô hình này cả 100 MB chỉ tốn một ngắt. Thực tế driver thường chia thành nhiều yêu cầu/đoạn, mỗi yêu cầu xong có thể gây một ngắt — hoặc thiết bị GỘP ngắt (interrupt coalescing) để bớt số lần báo; CPU vẫn phải chuẩn bị yêu cầu, xử lý hoàn tất, và có thể còn chép thêm (ví dụ từ page cache sang bộ đệm của ứng dụng). Dù vậy số lần CPU phải can thiệp ít hơn hàng triệu lần chép từng từ — một lý do chép file lớn hay phát video 4K vẫn mượt.',
      en: 'In this model the whole 100 MB costs one interrupt. In practice drivers usually split it into many requests/segments, each completion may raise an interrupt — or the device COALESCES interrupts to report less often; the CPU still prepares requests, handles completions, and may copy again (e.g. from the page cache into the application’s buffer). Even so, the CPU intervenes far fewer times than millions of word copies — one reason big file copies or 4K playback stay smooth.',
    },
    duration: 3000,
    edge: 'e_pic_cpu',
    kind: 'ACK',
    nodeStates: { dma: 'success', ram: 'success', cpu: 'active' },
    packetLabel: 'xong · ngắt',
    sfx: 'success',
    log: { vi: 'mô hình: 100MB xong · 1 ngắt (thực tế: nhiều đoạn / ngắt gộp)', en: 'model: 100MB done · 1 interrupt (real: segments / coalesced)' },
  });

  push({
    id: 'chain',
    title: { vi: 'Ba tầng, mỗi tầng gỡ một nút thắt', en: 'Three levels, each removing one bottleneck' },
    detail: {
      vi: 'Phân biệt bốn thứ hay bị gộp: DMA là PHẦN CỨNG chép dữ liệu; NGẮT là cơ chế thiết bị BÁO CPU; BỘ LẬP LỊCH (scheduler) của OS quyết định tiến trình/luồng nào chạy; còn async trong Node là MÔ HÌNH LẬP TRÌNH ở tầng ứng dụng — một luồng JS + event loop, không cần một luồng OS chờ cho mỗi kết nối, nên tiết kiệm bộ nhớ và chuyển ngữ cảnh khi có nhiều việc chờ đồng thời (lợi ích tuỳ workload). Hỏi vòng tốn thời gian CHỜ, ngắt gỡ nút đó; chép thủ công tốn thời gian TRUYỀN, DMA gỡ nốt.',
      en: 'Separate four things that often get blurred: DMA is HARDWARE that copies data; an INTERRUPT is how a device SIGNALS the CPU; the OS SCHEDULER decides which process/thread runs; and async in Node is an application-level PROGRAMMING MODEL — one JS thread + an event loop, no OS thread parked per connection, which saves memory and context switches when many things wait at once (benefit depends on the workload). Polling costs WAITING time, interrupts remove that; manual copying costs TRANSFER time, DMA removes that.',
    },
    duration: 3100,
    at: 'cpu',
    nodeStates: { cpu: 'active' },
    sfx: 'lock',
  });

  return steps;
}

export const interruptsScenario: Scenario = {
  id: 'interrupts',
  name: { vi: 'Ngắt và DMA — CPU làm gì trong lúc chờ', en: 'Interrupts and DMA — what the CPU does while waiting' },
  tagline: {
    vi: 'Một lần đọc SSD ~100 µs (giả định) ≈ 300.000 chu kỳ ở 3 GHz. Hỏi vòng giữ một lõi bận chờ; ngắt để thiết bị tự báo khi xong; DMA chép dữ liệu hộ CPU. Và `await fs.readFile()` cuối cùng cũng dựa trên các cơ chế đó — qua nhiều lớp.',
    en: 'One SSD read ~100 µs (assumed) ≈ 300,000 cycles at 3 GHz. Polling keeps a core busy-waiting; an interrupt lets the device report when done; DMA copies data on the CPU’s behalf. And `await fs.readFile()` ultimately rests on these — through several layers.',
  },
  icon: Timer,
  accent: '#38bdf8',
  group: 'computer',
  keywords: ['ngat', 'interrupt', 'IRQ', 'MSI', 'polling', 'hoi vong', 'DMA', 'bus master', 'handler', 'context switch', 'chuyen ngu canh', 'event loop', 'libuv', 'threadpool', 'await', 'CEA201', 'OSG202'],
  // Kịch bản mượn màu của luồng HTTP — tên đúng nghĩa cho phần cứng/OS.
  flowLabels: {
    QUERY: { vi: 'Lệnh gửi thiết bị', en: 'Command to the device' },
    ERROR: { vi: 'CPU bận vô ích', en: 'CPU busy for nothing' },
    INTERNAL: { vi: 'Xử lý trong CPU / OS', en: 'Work inside CPU / OS' },
    EVENT: { vi: 'Tín hiệu ngắt (IRQ)', en: 'Interrupt signal (IRQ)' },
    RESPONSE: { vi: 'Dữ liệu chảy vào RAM (DMA)', en: 'Data flowing into RAM (DMA)' },
    ACK: { vi: 'Ngắt báo hoàn tất', en: 'Completion interrupt' },
  },
  references: [
    {
      title: 'Node.js Learn — Don’t Block the Event Loop (or the Worker Pool)',
      url: 'https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop',
      kind: 'official',
      note: {
        vi: 'Mục Worker Pool: mọi API file system trừ fs.FSWatcher() và bản sync dùng threadpool của libuv.',
        en: 'Worker Pool section: all file system APIs except fs.FSWatcher() and sync ones use libuv’s threadpool.',
      },
    },
    {
      title: 'libuv documentation (v1.x) — Design overview',
      url: 'https://docs.libuv.org/en/v1.x/design.html',
      kind: 'official',
      note: {
        vi: 'Mục File I/O: file I/O chặn chạy trong thread pool; mạng dùng epoll/kqueue/IOCP.',
        en: 'File I/O section: blocking file I/O runs in a thread pool; network uses epoll/kqueue/IOCP.',
      },
    },
    {
      title: 'OSTEP (Arpaci-Dusseau) — Chapter 36: I/O Devices',
      url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/file-devices.pdf',
      kind: 'learn',
      note: {
        vi: '§36.3–36.5: hỏi vòng vs ngắt (ngắt không luôn tốt hơn, lai, livelock, gộp ngắt) và DMA.',
        en: '§36.3–36.5: polling vs interrupts (not always better, hybrid, livelock, coalescing) and DMA.',
      },
    },
    {
      title: 'Linux kernel docs (7.4) — Linux generic IRQ handling',
      url: 'https://docs.kernel.org/core-api/genericirq.html',
      kind: 'official',
      note: {
        vi: 'request_irq / request_threaded_irq: handler ngắn + phần việc chạy trong luồng.',
        en: 'request_irq / request_threaded_irq: short handler + work in a thread.',
      },
    },
    {
      title: 'Linux kernel docs (7.4) — The MSI Driver Guide HOWTO',
      url: 'https://docs.kernel.org/PCI/msi-howto.html',
      kind: 'official',
      note: {
        vi: '§4.2: MSI là một lần ghi từ thiết bị tới địa chỉ đặc biệt, thay cho ngắt theo chân tín hiệu.',
        en: '§4.2: an MSI is a device write to a special address, replacing pin-based interrupts.',
      },
    },
  ],
  lesson: {
    course: 'computer-organization-and-architecture',
    subject: 'CEA201',
    code: '7.1',
    slug: 'cea201-7-1-io-techniques',
    title: { vi: 'Module I/O & ba kỹ thuật', en: 'I/O modules & three techniques' },
  },
  nodes,
  edges,
  options: [
    {
      id: 'view',
      label: { vi: 'Vấn đề nào', en: 'Which problem' },
      defaultValue: 'interrupt',
      choices: [
        {
          value: 'interrupt',
          label: 'Chờ — hỏi vòng hay ngắt',
          fullLabel: 'Ba trăm nghìn chu kỳ dùng làm gì',
          color: '#38bdf8',
          hint: { vi: 'thứ nằm dưới await', en: 'what sits under await' },
        },
        {
          value: 'dma',
          label: 'Chép — DMA',
          fullLabel: '100MB mà CPU chỉ bị làm phiền 1 lần',
          color: '#34d399',
          hint: { vi: 'vì sao phát 4K vẫn mượt', en: 'why 4K playback stays smooth' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.view === 'dma' ? buildDma() : buildInterrupt()),
};
