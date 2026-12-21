/**
 * Hệ điều hành · OSG202 — bộ lập lịch CPU chọn ai chạy tiếp.
 *
 * Máy có bốn lõi nhưng đang mở hai trăm tiến trình. Ai được chạy, chạy bao
 * lâu, rồi tới lượt ai — đó là toàn bộ việc của bộ lập lịch, và cách nó quyết
 * định thay đổi hẳn cảm giác dùng máy.
 *
 * Kịch bản chạy CÙNG một bộ bốn tiến trình qua ba thuật toán để so trực tiếp:
 *
 *   P1 cần 24ms · P2 cần 3ms · P3 cần 3ms · P4 cần 6ms   (cùng tới lúc t=0)
 *
 *   FCFS  — ai tới trước chạy trước. Chờ trung bình (0+24+27+30)/4 = 20,25ms.
 *   SJF   — việc ngắn chạy trước. Chờ trung bình (0+3+6+12)/4 = 5,25ms.
 *   RR    — lượng tử TỐI ĐA 4ms. Lịch: P1 0–4 · P2 4–7 · P3 7–10 · P4 10–14 ·
 *           P1 14–18 · P4 18–20 · P1 20–36. Tổng thời gian chờ 12/4/7/14 →
 *           TB 9,25ms; thời gian đáp ứng lần đầu 0/4/7/10 → TB 5,25ms.
 *
 * ĐÍNH CHÍNH 21/12/2026: bản trước ghi FCFS 17,25ms ở tiêu đề, dòng thời gian,
 * thẻ danh mục và phép so sánh SJF — sai số học (đúng là 20,25). Cột "chờ" của
 * RR trộn hai định nghĩa (P1 = 20 là phần việc CÒN LẠI, không phải thời gian
 * chờ). Số liệu nay khớp với `cpuScheduling.test.ts` (tính lại từ lịch).
 *
 * Giả định của cả ba nhánh (ghi trong khung mã): cùng tới t = 0, biết trước
 * CPU burst, một lõi, KHÔNG tính chi phí chuyển ngữ cảnh. Nguồn: OSTEP
 * (Arpaci-Dusseau, v1.10) ch.7 "Scheduling: Introduction"; Silberschatz,
 * Operating System Concepts 10e §5.3.
 *
 * Bài học không phải "SJF thắng". Bài học là ba thuật toán tối ưu ba thứ khác
 * nhau — thời gian chờ, tính công bằng, và độ đáp ứng — và bạn không thể có cả
 * ba cùng lúc. Máy chủ tính toán chọn khác hẳn máy tính cá nhân.
 */

import { Timer } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

const CODE = [
  '// Bốn tiến trình cùng tới lúc t = 0',
  '',
  '  P1   cần 24 ms   (nén video)',
  '  P2   cần  3 ms   (gõ phím)',
  '  P3   cần  3 ms   (di chuột)',
  '  P4   cần  6 ms   (tải mạng)',
  '',
  '// Giả định: cùng tới t=0 · biết trước thời lượng',
  '//   · 1 lõi · bỏ qua chi phí chuyển ngữ cảnh',
  '// Thời gian CHỜ = tổng thời gian nằm ở hàng sẵn sàng',
  '//   = lúc xong − lúc tới − thời gian chạy',
  '//   (không ngắt: = lúc bắt đầu − lúc tới)',
];

const PANELS: PanelSpec[] = [
  {
    id: 'code',
    kind: 'code',
    title: { vi: 'Bốn tiến trình cần CPU', en: 'Four processes wanting the CPU' },
    file: 'scheduler',
    x: 0,
    y: 0,
    w: 470,
    h: 292,
    lines: CODE,
  },
  {
    id: 'chart',
    kind: 'chart',
    mode: 'bar',
    title: { vi: 'Tổng thời gian chờ của từng tiến trình (ms)', en: 'Total waiting time per process (ms)' },
    hint: { vi: 'càng thấp càng tốt', en: 'lower is better' },
    x: 0,
    y: 304,
    w: 470,
    h: 256,
    accent: '#f59e0b',
    max: 33,
    unit: 'ms',
  },
  {
    id: 'cpu',
    kind: 'lanes',
    title: { vi: 'CPU đang chạy gì', en: 'What the CPU is running' },
    hint: { vi: 'hàng đợi sẵn sàng → CPU → xong', en: 'ready queue → CPU → done' },
    x: 482,
    y: 0,
    w: 518,
    h: 316,
    accent: '#34d399',
    layout: 'rows',
    lanes: [
      { id: 'ready', label: 'sẵn sàng', sub: { vi: 'đang xếp hàng', en: 'queued' }, accent: '#94a3b8' },
      { id: 'run', label: 'đang chạy', sub: { vi: 'chiếm CPU', en: 'owns the CPU' }, accent: '#34d399' },
      { id: 'done', label: 'xong', sub: { vi: 'đã trả CPU', en: 'released' }, accent: '#38bdf8' },
    ],
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'Dòng thời gian', en: 'Timeline' },
    file: 'scheduler',
    x: 482,
    y: 328,
    w: 518,
    h: 232,
    accent: '#a78bfa',
    maxLines: 6,
  },
];

type Tone = 'ok' | 'warn' | 'err' | 'muted' | 'info' | 'active';
const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const out = (label: string, tone: Tone = 'muted'): PanelOp => ({ p: 'out', op: 'push', item: { label, tone } });
const bar = (key: string, value: number, label: string, tone: Tone): PanelOp => ({ p: 'chart', op: 'value', key, value, label, tone });
const put = (lane: string, id: string, label: string, sub: string, tone: Tone): PanelOp => ({
  p: 'cpu',
  op: 'push',
  lane,
  item: { id, label, sub, tone },
});
const wipe = (lane: string): PanelOp => ({ p: 'cpu', op: 'clear', lane });

type Push = (id: string, title: I18nText, detail: I18nText, duration: number, ops: PanelOp[], extra?: Partial<SimStep>) => void;

function collector(): { steps: SimStep[]; push: Push } {
  const steps: SimStep[] = [];
  const push: Push = (id, title, detail, duration, ops, extra = {}) => {
    steps.push({ id, title, detail, kind: 'INTERNAL', duration, ops, ...extra });
  };
  return { steps, push };
}

/** Bốn tiến trình xếp hàng lúc đầu — dùng chung cho cả ba thuật toán. */
const QUEUE = (order: string[]): PanelOp[] => [
  wipe('ready'),
  ...order.map((p, i) => put('ready', `q${i}`, p, '', 'muted') as PanelOp),
];

/* ── A — FCFS ────────────────────────────────────────────────── */

function buildFcfs(): SimStep[] {
  const { steps, push } = collector();

  push(
    'queue',
    { vi: 'Ai tới trước chạy trước — đơn giản nhất có thể', en: 'First come, first served — as simple as it gets' },
    {
      vi: 'Tiến trình = một chương trình đang chạy; "burst" = đoạn nó cần CPU liên tục. Một hàng đợi sẵn sàng, lấy từ đầu, chạy tới khi xong rồi mới lấy tiếp (không ngắt giữa chừng). Không cần biết tiến trình cần bao lâu, không cần đồng hồ ngắt theo lượng tử. Công bằng theo nghĩa "không ai bị chen". Ví dụ giả định cả bốn cùng tới lúc t = 0, theo thứ tự P1 P2 P3 P4.',
      en: 'A process is a running program; a "burst" is the stretch it needs the CPU for. One ready queue, take from the head, run to completion, then take the next (no preemption). No need to know durations, no time-slice timer. Fair in the sense that nobody cuts in line. The example assumes all four arrive at t = 0 in the order P1 P2 P3 P4.',
    },
    2600,
    [lines([3, 4, 5, 6]), ...QUEUE(['P1 · 24ms', 'P2 · 3ms', 'P3 · 3ms', 'P4 · 6ms']), out('hàng đợi: P1 P2 P3 P4', 'muted')],
    { sfx: 'click' }
  );

  push(
    'p1',
    { vi: 'P1 chạy trọn 24ms — ba tiến trình kia ngồi im', en: 'P1 runs all 24ms — the other three just sit' },
    {
      vi: 'P1 là tác vụ nén video, cần 24ms. FCFS không cắt ngang, nên nó giữ CPU tới khi xong. Trong suốt 24ms đó, cú gõ phím của bạn (P2, chỉ cần 3ms) nằm chờ mà không được đụng CPU lấy một lần.',
      en: 'P1 is a video encode needing 24ms. FCFS never preempts, so it holds the CPU until finished. For those entire 24ms your keystroke (P2, needing just 3ms) waits without touching the CPU even once.',
    },
    3000,
    [
      wipe('run'),
      put('run', 'r1', 'P1', 'chạy 0 → 24ms', 'ok'),
      bar('P1', 0, '0 ms', 'ok'),
      out('t=0  → P1 bắt đầu (24ms)', 'info'),
    ],
    { sfx: 'stream' }
  );

  push(
    'convoy',
    { vi: 'Hiệu ứng đoàn xe: việc ngắn kẹt sau việc dài', en: 'The convoy effect: short jobs stuck behind a long one' },
    {
      vi: 'P2 chỉ cần 3ms nhưng phải chờ 24ms mới tới lượt (chạy 24 → 27). Sau đó P3 chờ 27ms cho một việc 3ms, P4 chờ 30ms. Giống như xếp hàng siêu thị sau một xe đầy ắp trong khi bạn chỉ cầm một hộp sữa — thời gian chờ chẳng liên quan gì tới việc bạn cần bao lâu.',
      en: 'P2 needs only 3ms but waits 24ms for its turn (runs 24 → 27). Then P3 waits 27ms for 3ms of work, P4 waits 30ms. Like queuing behind a full trolley while holding one carton of milk — your wait has nothing to do with how long you actually need.',
    },
    3100,
    [
      wipe('run'),
      put('done', 'd1', 'P1', 'xong lúc 24ms', 'muted'),
      put('run', 'r2', 'P2', 'chạy 24 → 27ms', 'warn'),
      bar('P2', 24, '24 ms', 'err'),
      out('t=24 → P2 mới được chạy (chờ 24ms cho việc 3ms)', 'err'),
    ],
    {
      sfx: 'buzz',
      teachingNote: {
        vi: 'Đây là convoy effect. Hỏi lớp: máy tính cá nhân dùng FCFS thì gõ phím sẽ ra sao?',
        en: 'This is the convoy effect. Ask: on a desktop using FCFS, what would typing feel like?',
      },
    }
  );

  push(
    'total',
    { vi: 'Chờ trung bình 20,25ms', en: 'Average wait: 20.25ms' },
    {
      vi: '(0 + 24 + 27 + 30) ÷ 4 = 81 ÷ 4 = 20,25ms. Con số này tệ không phải vì CPU chậm — tổng công việc vẫn đúng 36ms — mà vì THỨ TỰ phục vụ. Cùng bấy nhiêu việc, xếp khác đi là ra con số khác hẳn (xem nhánh SJF).',
      en: '(0 + 24 + 27 + 30) ÷ 4 = 81 ÷ 4 = 20.25ms. This number is bad not because the CPU is slow — the total work is still exactly 36ms — but because of the serving ORDER. The same work, arranged differently, gives a very different number (see the SJF branch).',
    },
    3000,
    [
      wipe('run'),
      put('done', 'd2', 'P3 · P4', 'xong lúc 30 và 36ms', 'muted'),
      bar('P3', 27, '27 ms', 'err'),
      bar('P4', 30, '30 ms', 'err'),
      out('chờ trung bình: (0+24+27+30)/4 = 20,25ms', 'err'),
    ],
    { sfx: 'error' }
  );

  push(
    'where',
    { vi: 'Nhưng FCFS không hề vô dụng', en: 'Yet FCFS is far from useless' },
    {
      vi: 'Nó không ngắt theo lượng tử nên chỉ chuyển ngữ cảnh khi một việc xong (ở đây 3 lần — vẫn tốn, chỉ ít hơn RR), không cần đoán trước thời lượng, và không bỏ đói ai MIỄN LÀ mọi việc phía trước đều kết thúc (một việc lặp vô hạn sẽ chặn cả hàng). Với hàng đợi công việc nền — xử lý ảnh, gửi email hàng loạt — nơi không ai ngồi chờ trước màn hình, FCFS thường đủ dùng. Nó chỉ sai chỗ khi có người đang chờ phản hồi.',
      en: 'It never preempts on a time slice, so it only context-switches when a job finishes (3 times here — still a cost, just fewer than RR), needs no duration estimate, and starves nobody PROVIDED every job ahead eventually finishes (one infinite loop blocks the whole queue). For background job queues — image processing, bulk email — where nobody watches a screen, FCFS is often enough. It is only wrong when a human is waiting for a response.',
    },
    2900,
    [lines([])],
    { sfx: 'lock' }
  );

  return steps;
}

/* ── B — SJF ─────────────────────────────────────────────────── */

function buildSjf(): SimStep[] {
  const { steps, push } = collector();

  push(
    'sort',
    { vi: 'Việc ngắn nhất chạy trước', en: 'Shortest job first' },
    {
      vi: 'Vẫn bốn tiến trình đó, chỉ đổi thứ tự: 3, 3, 6, rồi 24. Trực giác rất rõ — cho việc ngắn qua trước thì tổng thời gian chờ giảm, y như siêu thị mở quầy riêng cho người mua ít món.',
      en: 'The same four processes, only reordered: 3, 3, 6, then 24. The intuition is clear — letting short jobs through first cuts total waiting, exactly like a supermarket express lane.',
    },
    2700,
    [lines([3, 4, 5, 6]), ...QUEUE(['P2 · 3ms', 'P3 · 3ms', 'P4 · 6ms', 'P1 · 24ms']), out('sắp lại: P2 P3 P4 P1', 'info')],
    { sfx: 'click' }
  );

  push(
    'run',
    { vi: 'Ba việc ngắn xong trước khi P1 bắt đầu', en: 'Three short jobs finish before P1 even starts' },
    {
      vi: 'P2 xong lúc 3ms, P3 lúc 6ms, P4 lúc 12ms. Tới lúc P1 nhận CPU thì ba tiến trình kia đã xong hẳn. Chú ý P1 vẫn cần đúng 24ms như cũ — không ai chạy nhanh hơn, chỉ là thứ tự phục vụ đổi.',
      en: 'P2 finishes at 3ms, P3 at 6ms, P4 at 12ms. By the time P1 gets the CPU the other three are completely done. Note P1 still needs exactly its 24ms — nothing runs faster, only the serving order changed.',
    },
    3000,
    [
      wipe('run'),
      put('done', 'e1', 'P2 · P3 · P4', 'xong lúc 3, 6, 12ms', 'ok'),
      put('run', 'e2', 'P1', 'chạy 12 → 36ms', 'warn'),
      bar('P2', 0, '0 ms', 'ok'),
      bar('P3', 3, '3 ms', 'ok'),
      bar('P4', 6, '6 ms', 'ok'),
      out('t=12 → P1 bắt đầu · ba việc ngắn đã xong', 'ok'),
    ],
    { sfx: 'success' }
  );

  push(
    'optimal',
    { vi: 'Chờ trung bình 5,25ms — và đây là con số TỐI ƯU', en: 'Average wait 5.25ms — and this is PROVABLY optimal' },
    {
      vi: '(0 + 3 + 6 + 12) ÷ 4 = 5,25ms. Từ 20,25 (FCFS) xuống 5,25 — giảm gần bốn lần — mà không thêm phần cứng nào. Đây là kết quả chứng minh được, NHƯNG trong đúng các giả định của ví dụ: mọi việc sẵn sàng cùng lúc, biết trước thời lượng, một lõi, bỏ qua chi phí chuyển đổi, mục tiêu là thời gian chờ TRUNG BÌNH. Đổi một giả định (việc tới rải rác, có ngắt) là phải xét lại. Nghe như đã xong chuyện — nhưng chưa.',
      en: '(0 + 3 + 6 + 12) ÷ 4 = 5.25ms. From 20.25 (FCFS) down to 5.25 — nearly a fourfold cut — without any extra hardware. This is provably optimal, BUT only under the example’s assumptions: all jobs ready at once, durations known, one core, switching cost ignored, and the goal is AVERAGE waiting time. Change one assumption (staggered arrivals, preemption) and it must be re-examined. It sounds settled — it is not.',
    },
    3000,
    [bar('P1', 12, '12 ms', 'warn'), out('chờ trung bình: (0+3+6+12)/4 = 5,25ms  ← tối ưu', 'ok')],
    { sfx: 'ping' }
  );

  push(
    'unknown',
    { vi: 'Vấn đề thứ nhất: không ai biết trước tiến trình cần bao lâu', en: 'Problem one: nobody knows how long a process will take' },
    {
      vi: 'SJF cần biết thời lượng TRƯỚC khi chạy, mà điều đó là không thể — một tiến trình có thể chờ mạng, có thể lặp mãi. Hệ điều hành thật phải ĐOÁN dựa trên các lần chạy trước, và đoán sai thì lợi thế biến mất. Một thuật toán tối ưu nhưng cần thông tin không tồn tại thì chỉ dùng được làm mốc so sánh.',
      en: 'SJF needs the duration BEFORE running, which is impossible — a process might wait on the network, or loop forever. Real operating systems ESTIMATE from previous runs, and a wrong estimate erases the advantage. An optimal algorithm requiring information that does not exist serves mainly as a benchmark.',
    },
    3000,
    [out('cần biết trước thời lượng · thực tế phải đoán', 'warn')],
    { sfx: 'blip' }
  );

  push(
    'starve',
    { vi: 'Vấn đề thứ hai: bỏ đói việc dài', en: 'Problem two: long jobs starve' },
    {
      vi: 'Nếu việc ngắn cứ liên tục kéo tới — mà trên máy thật thì đúng là như vậy — thì P1 bị đẩy lùi mãi và có thể không bao giờ chạy. Cách chữa gọi là *aging*: tiến trình càng chờ lâu thì độ ưu tiên càng tăng, tới lúc nào đó nó vượt lên. Nhưng vá xong thì SJF không còn tối ưu nữa.',
      en: 'If short jobs keep arriving — and on a real machine they do — P1 is pushed back indefinitely and may never run. The remedy is *aging*: the longer a process waits the more its priority rises, until eventually it wins. But once patched, SJF is no longer optimal.',
    },
    3000,
    [out('việc ngắn tới liên tục → P1 có thể không bao giờ chạy', 'err'), out('chữa bằng aging: chờ lâu → ưu tiên tăng', 'ok')],
    { sfx: 'error' }
  );

  return steps;
}

/* ── C — ROUND ROBIN ─────────────────────────────────────────── */

function buildRr(): SimStep[] {
  const { steps, push } = collector();

  push(
    'quantum',
    { vi: 'Chia thời gian: mỗi lượt TỐI ĐA 4ms rồi nhường', en: 'Time slicing: at most 4ms per turn, then hand over' },
    {
      vi: 'Lượng tử (quantum) = khoảng thời gian TỐI ĐA một tiến trình được giữ CPU mỗi lượt. Đồng hồ ngắt (timer interrupt) cắt ngang tiến trình đang chạy khi hết 4ms, đẩy nó về cuối hàng và gọi người kế tiếp; việc nào xong sớm hơn 4ms thì nhường ngay. Không cần biết ai cần bao lâu — khác biệt lớn với SJF, và là lý do RR dùng được trong thực tế.',
      en: 'The quantum is the MAXIMUM time a process may hold the CPU per turn. A timer interrupt cuts off whoever is running after 4ms, sends it to the back of the queue and calls the next; a job that finishes in under 4ms yields at once. No knowledge of durations is required — the big difference from SJF, and why RR is actually usable.',
    },
    2800,
    [lines([3, 4, 5, 6]), ...QUEUE(['P1 · 24', 'P2 · 3', 'P3 · 3', 'P4 · 6']), out('lượng tử tối đa = 4ms · hết giờ thì đồng hồ cắt ngang', 'info')],
    { sfx: 'click' }
  );

  push(
    'rotate',
    { vi: 'P1 chạy 4ms rồi bị cắt; P2 chỉ cần 3ms nên nhường sớm', en: 'P1 runs 4ms and is cut off; P2 needs only 3ms and yields early' },
    {
      vi: 'P1 mới làm được 4/24ms đã phải nhường và xếp xuống cuối hàng (còn 20ms). P2 được chạy lúc t = 4 — thay vì 24 như FCFS — và xong lúc 7, chưa dùng hết lượng tử.',
      en: 'P1 has done only 4 of its 24ms when it must yield and go to the back of the queue (20ms left). P2 starts at t = 4 — instead of 24 under FCFS — and finishes at 7, without using its whole quantum.',
    },
    3000,
    [
      wipe('ready'),
      put('ready', 'x3', 'P3 · 3', '', 'muted'),
      put('ready', 'x4', 'P4 · 6', '', 'muted'),
      put('ready', 'x2', 'P1 · còn 20', 'về cuối hàng lúc t=4', 'warn'),
      wipe('run'),
      put('run', 'x1', 'P2', 'chạy 4 → 7ms', 'ok'),
      out('t=0-4  P1 (bị cắt, còn 20)', 'warn'),
      out('t=4-7  P2 ✓ xong sớm', 'ok'),
    ],
    { sfx: 'swoosh' }
  );

  push(
    'round1',
    { vi: 'Hết vòng đầu: P3 xong, P4 bị cắt còn 2ms', en: 'End of round one: P3 done, P4 cut with 2ms left' },
    {
      vi: 'P3 chạy 7 → 10 và xong. P4 chạy 10 → 14, hết lượng tử khi còn 2ms nên về cuối hàng, sau P1. Hàng sẵn sàng lúc t = 14: P1 (còn 20ms), P4 (còn 2ms).',
      en: 'P3 runs 7 → 10 and finishes. P4 runs 10 → 14, uses up its quantum with 2ms left and goes to the back, behind P1. Ready queue at t = 14: P1 (20ms left), P4 (2ms left).',
    },
    3000,
    [
      wipe('ready'),
      put('ready', 'y1', 'P1 · còn 20', '', 'warn'),
      put('ready', 'y2', 'P4 · còn 2', 'bị cắt lúc t=14', 'warn'),
      wipe('run'),
      put('done', 'y3', 'P2 · P3', 'xong lúc 7 và 10ms', 'muted'),
      out('t=7-10  P3 ✓', 'ok'),
      out('t=10-14 P4 (bị cắt, còn 2)', 'warn'),
    ],
    { sfx: 'swoosh' }
  );

  push(
    'finish',
    { vi: 'Lịch đầy đủ — và tổng thời gian chờ của từng tiến trình', en: 'The full schedule — and each process’s total waiting time' },
    {
      vi: 'P1 14 → 18, P4 18 → 20 (xong), P1 20 → 36 (xong; không còn ai chờ nên chạy liền các lượt). Tổng thời gian chờ = lúc xong − thời gian chạy: P1 36 − 24 = 12, P2 7 − 3 = 4, P3 10 − 3 = 7, P4 20 − 6 = 14 → trung bình 37 ÷ 4 = 9,25ms. Tệ hơn SJF (5,25), tốt hơn FCFS (20,25).',
      en: 'P1 14 → 18, P4 18 → 20 (done), P1 20 → 36 (done; nobody else is waiting, so its turns run back to back). Total waiting = finish − run time: P1 36 − 24 = 12, P2 7 − 3 = 4, P3 10 − 3 = 7, P4 20 − 6 = 14 → average 37 ÷ 4 = 9.25ms. Worse than SJF (5.25), better than FCFS (20.25).',
    },
    3300,
    [
      wipe('ready'),
      wipe('run'),
      put('done', 'z1', 'P4 · P1', 'xong lúc 20 và 36ms', 'muted'),
      bar('P1', 12, '12 ms', 'warn'),
      bar('P2', 4, '4 ms', 'ok'),
      bar('P3', 7, '7 ms', 'ok'),
      bar('P4', 14, '14 ms', 'warn'),
      out('t=14-18 P1 · t=18-20 P4 ✓ · t=20-36 P1 ✓', 'info'),
      out('chờ TB: (12+4+7+14)/4 = 9,25ms', 'warn'),
    ],
    { sfx: 'success' }
  );

  push(
    'responsive',
    { vi: 'Thứ RR tối ưu: thời gian ĐÁP ỨNG lần đầu', en: 'What RR optimises: time to FIRST response' },
    {
      vi: 'Thời gian đáp ứng = lúc được chạy LẦN ĐẦU − lúc tới: P1 0, P2 4, P3 7, P4 10 → trung bình 5,25ms (FCFS: 20,25). Đây là thước đo KHÁC với tổng thời gian chờ ở biểu đồ. Với 4 tiến trình cùng tới và lượng tử 4ms, không ai phải chờ quá (4 − 1) × 4 = 12ms để được chạy lần đầu — dù P1 cần 24ms hay 24 giây. Giới hạn 12ms này chỉ đúng với giả định của ví dụ (4 tiến trình sẵn sàng, bỏ qua chi phí chuyển); ở đây P4 thực tế chờ 10ms vì P2, P3 xong sớm.',
      en: 'Response time = time of FIRST run − arrival: P1 0, P2 4, P3 7, P4 10 → average 5.25ms (FCFS: 20.25). This is a DIFFERENT measure from the total waiting time in the chart. With 4 processes arriving together and a 4ms quantum, nobody waits more than (4 − 1) × 4 = 12ms for a first slice — whether P1 needs 24ms or 24 seconds. That 12ms bound holds only under the example’s assumptions (4 ready processes, no switching cost); here P4 actually waited 10ms because P2 and P3 finished early.',
    },
    3300,
    [out('đáp ứng lần đầu: 0 / 4 / 7 / 10 → TB 5,25ms', 'ok'), out('trần lý thuyết ở ví dụ này: (n−1)×q = 12ms', 'info')],
    {
      sfx: 'ping',
      teachingNote: {
        vi: 'Nhấn: RR tối ưu ĐỘ ĐÁP ỨNG, không phải tổng thời gian chờ. Ba thuật toán, ba mục tiêu.',
        en: 'Stress: RR optimises RESPONSIVENESS, not total waiting time. Three algorithms, three goals.',
      },
    }
  );

  push(
    'cost',
    { vi: 'Cái giá: mỗi lần đổi tiến trình đều tốn thời gian', en: 'The cost: every switch takes time' },
    {
      vi: 'Ví dụ trên bỏ qua chi phí này. Thực tế chuyển ngữ cảnh phải cất/nạp thanh ghi, có thể đổi bảng trang, và tiến trình mới có thể gặp cache/TLB "nguội" (không phải lần nào cũng vậy). Cỡ vài micro giây mỗi lần là bậc độ lớn thường gặp, con số thật tuỳ CPU, hệ điều hành và tải — phải đo trên máy của bạn. Ở đây RR chuyển 6 lần, FCFS 3 lần. Lượng tử càng ngắn thì càng chuyển nhiều: ví dụ lượng tử 1ms, mỗi lần chuyển 5µs ≈ 0,5% CPU.',
      en: 'The example above ignores this cost. In reality a context switch saves/restores registers, may switch page tables, and the incoming process may find the cache/TLB "cold" (not every time). A few microseconds per switch is a common order of magnitude; the real figure depends on CPU, OS and load — measure it on your machine. Here RR switches 6 times, FCFS 3 times. A shorter quantum means more switches: e.g. a 1ms quantum with a 5µs switch ≈ 0.5% of the CPU.',
    },
    3100,
    [out('chuyển ngữ cảnh: RR 6 lần · FCFS 3 lần (ví dụ này)', 'warn'), out('chi phí mỗi lần: vài µs · tuỳ máy, cần đo', 'warn')],
    { sfx: 'buzz' }
  );

  push(
    'tune',
    { vi: 'Chọn lượng tử: quá dài thành FCFS, quá ngắn thành đốt CPU', en: 'Choosing the quantum: too long is FCFS, too short is burning CPU' },
    {
      vi: 'Lượng tử lớn hơn mọi burst thì RR thoái hoá thành FCFS; quá nhỏ thì phần lớn thời gian dành cho chuyển đổi. Trên Linux, chính sách SCHED_RR (thời gian thực) có lượng tử cố định — xem bằng `sched_rr_get_interval()`. Còn tiến trình thường (SCHED_OTHER) dùng bộ lập lịch CFS, từ Linux 6.6 là EEVDF: không dùng một lượng tử cố định mà tính lát thời gian động theo số tiến trình chạy được và độ ưu tiên (nice). Đừng đánh đồng hai thứ — nhưng đánh đổi đáp ứng ↔ chi phí chuyển thì vẫn y nguyên.',
      en: 'A quantum longer than every burst degenerates into FCFS; too short and most time goes to switching. On Linux the SCHED_RR (real-time) policy has a fixed quantum — read it with `sched_rr_get_interval()`. Ordinary processes (SCHED_OTHER) use CFS, EEVDF since Linux 6.6: no single fixed quantum, the time slice is computed dynamically from the number of runnable tasks and their nice values. Do not confuse the two — but the responsiveness ↔ switching-cost trade-off is the same.',
    },
    3000,
    [out('SCHED_RR: lượng tử cố định · SCHED_OTHER (CFS/EEVDF): lát động', 'info')],
    { sfx: 'blip' }
  );

  push(
    'verdict',
    { vi: 'Ba thuật toán, ba mục tiêu khác nhau', en: 'Three algorithms, three different goals' },
    {
      vi: 'Cùng bốn tiến trình: FCFS chờ TB 20,25ms · SJF 5,25ms · RR 9,25ms (nhưng đáp ứng lần đầu TB 5,25ms). FCFS tối ưu sự đơn giản — hợp hàng đợi công việc nền. SJF tối ưu thời gian chờ trung bình — hợp khi ước lượng được thời lượng, như hàng đợi lô. RR tối ưu độ đáp ứng — quan trọng khi có người ngồi trước màn hình. Không có cái nào "đúng" nói chung; câu hỏi luôn là bạn đang tối ưu cho ai.',
      en: 'Same four processes: FCFS averages 20.25ms of waiting · SJF 5.25ms · RR 9.25ms (but 5.25ms average first response). FCFS optimises simplicity — right for background job queues. SJF optimises average wait — right when durations can be estimated, as in batch queues. RR optimises responsiveness — what matters when a human is watching. None is right in general; the question is always who you are optimising for.',
    },
    3100,
    [lines([]), out('chờ TB: FCFS 20,25 · SJF 5,25 · RR 9,25 (đáp ứng 5,25)', 'info')],
    { sfx: 'lock' }
  );

  return steps;
}

export const cpuSchedulingScenario: Scenario = {
  id: 'cpu-scheduling',
  name: { vi: 'Lập lịch CPU — ai được chạy tiếp', en: 'CPU scheduling — who runs next' },
  tagline: {
    vi: 'Cùng bốn tiến trình, cùng 36ms công việc: FCFS cho chờ trung bình 20,25ms, SJF chỉ 5,25ms, Round Robin 9,25ms nhưng đáp ứng nhanh nhất. SJF cần biết trước thời lượng — thứ hiếm khi biết được — nên máy tương tác chọn kiểu chia thời gian.',
    en: 'The same four processes, the same 36ms of work: FCFS averages 20.25ms of waiting, SJF only 5.25ms, Round Robin 9.25ms but responds fastest. SJF needs durations in advance — rarely known — so interactive machines use time slicing.',
  },
  icon: Timer,
  accent: '#38bdf8',
  group: 'os',
  keywords: ['fcfs', 'sjf', 'round robin', 'rr', 'scheduler', 'lap lich', 'tien trinh', 'process', 'gantt'],
  lesson: {
    course: 'operating-systems',
    subject: 'OSG202',
    code: '2.1',
    slug: 'osg202-2-1-tien-trinh-lap-lich',
    title: { vi: 'Tiến trình & lập lịch', en: 'Processes & scheduling' },
  },
  nodes: [],
  edges: [],
  panels: PANELS,
  options: [
    {
      id: 'algo',
      label: { vi: 'Thuật toán lập lịch', en: 'Scheduling algorithm' },
      defaultValue: 'fcfs',
      choices: [
        {
          value: 'fcfs',
          label: 'FCFS',
          fullLabel: 'Ai tới trước chạy trước',
          color: '#f43f5e',
          hint: { vi: 'chờ TB 20,25ms · hiệu ứng đoàn xe', en: '20.25ms avg · convoy effect' },
        },
        {
          value: 'sjf',
          label: 'SJF',
          fullLabel: 'Việc ngắn nhất trước',
          color: '#34d399',
          hint: { vi: 'chờ TB 5,25ms · nhưng bỏ đói việc dài', en: '5.25ms avg · but starves long jobs' },
        },
        {
          value: 'rr',
          label: 'Round Robin',
          fullLabel: 'Mỗi lượt tối đa 4ms rồi nhường',
          color: '#38bdf8',
          hint: { vi: 'chờ TB 9,25ms · đáp ứng lần đầu ≤ 12ms', en: '9.25ms avg wait · first slice ≤ 12ms' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] =>
    opts.algo === 'sjf' ? buildSjf() : opts.algo === 'rr' ? buildRr() : buildFcfs(),
};
