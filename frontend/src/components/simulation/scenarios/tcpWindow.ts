/**
 * Mạng · NWC203c — cửa sổ trượt, mất gói và điều khiển tắc nghẽn.
 *
 * Sau khi bắt tay xong, câu hỏi tiếp theo là: gửi bao nhiêu byte thì dừng lại
 * chờ xác nhận? Hai thái cực đều sai:
 *
 *   Gửi một gói rồi chờ ACK  — an toàn tuyệt đối, nhưng với RTT 100ms thì
 *       thông lượng tối đa chỉ khoảng 14 KB/giây, bất kể đường truyền 1 Gbps.
 *   Gửi hết sức có thể       — làm ngập bộ đệm của bên nhận hoặc của router
 *       ở giữa, gói rơi hàng loạt, và mọi thứ còn tệ hơn.
 *
 * TCP giải quyết bằng một cửa sổ trượt, và nó phải đồng thời tôn trọng HAI
 * giới hạn khác nhau: bên nhận xử lý được bao nhiêu (điều khiển luồng), và
 * đường truyền ở giữa chịu được bao nhiêu (điều khiển tắc nghẽn). Cái thứ hai
 * khó hơn nhiều, vì không ai báo cho bạn biết đường đang tắc — TCP phải SUY RA
 * từ việc gói bị mất.
 */

import { Gauge } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

const CODE = [
  '// Đường truyền 1 Gbps, RTT = 100ms',
  '',
  '// A. gửi 1 gói rồi chờ ACK',
  '//    1.460 byte / 0,1s = 14 KB/giây',
  '//    dùng hết 0,01% băng thông',
  '',
  '// B. cửa sổ 64 KB',
  '//    64 KB / 0,1s = 640 KB/giây · gấp 45 lần',
];

const PANELS: PanelSpec[] = [
  {
    id: 'code',
    kind: 'code',
    title: { vi: 'Vì sao cần cửa sổ', en: 'Why a window is needed' },
    file: 'tcp',
    x: 0,
    y: 0,
    w: 470,
    h: 244,
    lines: CODE,
  },
  {
    id: 'win',
    kind: 'meter',
    title: { vi: 'Cửa sổ tắc nghẽn (số gói được phép bay)', en: 'Congestion window (packets allowed in flight)' },
    hint: { vi: 'tăng khi thuận lợi, tụt mạnh khi mất gói', en: 'grows when clear, collapses on loss' },
    x: 0,
    y: 256,
    w: 470,
    h: 304,
    accent: '#f59e0b',
    meters: [
      { id: 'cwnd', label: 'cwnd', max: 64, unit: 'gói', threshold: 32, thresholdLabel: 'ngưỡng', accent: '#38bdf8' },
    ],
  },
  {
    id: 'flow',
    kind: 'lanes',
    title: { vi: 'Gói trên đường', en: 'Packets in flight' },
    x: 482,
    y: 0,
    w: 518,
    h: 316,
    accent: '#34d399',
    layout: 'rows',
    lanes: [
      { id: 'sent', label: 'đã gửi', sub: { vi: 'chờ ACK', en: 'awaiting ACK' }, accent: '#94a3b8' },
      { id: 'ackd', label: 'đã xác nhận', sub: { vi: 'tới nơi an toàn', en: 'safely delivered' }, accent: '#34d399' },
      { id: 'lost', label: 'mất', sub: { vi: 'phải gửi lại', en: 'must be resent' }, accent: '#f43f5e' },
    ],
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'Nhật ký', en: 'Log' },
    file: 'tcp',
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
const cwnd = (value: number, label: string, tone: Tone): PanelOp => ({ p: 'win', op: 'value', key: 'cwnd', value, label, tone });
const pk = (lane: string, id: string, label: string, sub: string, tone: Tone): PanelOp => ({
  p: 'flow',
  op: 'push',
  lane,
  item: { id, label, sub, tone },
});
const wipeFlow = (lane: string): PanelOp => ({ p: 'flow', op: 'clear', lane });

type Push = (id: string, title: I18nText, detail: I18nText, duration: number, ops: PanelOp[], extra?: Partial<SimStep>) => void;

function collector(): { steps: SimStep[]; push: Push } {
  const steps: SimStep[] = [];
  const push: Push = (id, title, detail, duration, ops, extra = {}) => {
    steps.push({ id, title, detail, kind: 'INTERNAL', duration, ops, ...extra });
  };
  return { steps, push };
}

/* ── A — CỬA SỔ TRƯỢT ────────────────────────────────────────── */

function buildWindow(): SimStep[] {
  const { steps, push } = collector();

  push(
    'stop',
    { vi: 'Gửi một gói rồi chờ: dùng hết 0,01% đường truyền', en: 'Send one, then wait: 0.01% of the link used' },
    {
      vi: 'Vài từ trước: RTT (round-trip time) là thời gian đi và về của một gói; ACK là gói xác nhận “đã nhận tới byte số…”; Gbps = tỉ bit/giây, còn KB ở đây là 1.000 BYTE (1 byte = 8 bit). Giả định của mô hình: mỗi gói mang tối đa 1.460 byte dữ liệu (MSS thường gặp trên Ethernet MTU 1500), RTT 100ms. Gửi một gói rồi chờ ACK ⇒ 1.460 byte mỗi 0,1 s ≈ 14,6 KB/giây — trên đường 1 Gbps (≈ 0,01% công suất). Đường gần như trống suốt lúc chờ, và mua thêm băng thông không cải thiện được.',
      en: 'Some vocabulary first: RTT (round-trip time) is the there-and-back time of a packet; an ACK says “received up to byte …”; Gbps = billions of bits per second, while KB here means 1,000 BYTES (1 byte = 8 bits). Model assumptions: each packet carries at most 1,460 bytes of data (the usual MSS on a 1500-byte Ethernet MTU), RTT 100ms. Send one packet then wait for its ACK ⇒ 1,460 bytes every 0.1 s ≈ 14.6 KB/s — on a 1 Gbps link (≈ 0.01% of capacity). The link sits idle while waiting, and buying bandwidth does not help.',
    },
    2800,
    [
      lines([3, 4, 5]),
      cwnd(1, '1 gói', 'err'),
      pk('sent', 'p1', 'gói #1', 'chờ ACK 100ms', 'warn'),
      out('≈14,6 KB/giây trên đường 1 Gbps', 'err'),
    ],
    { sfx: 'buzz' }
  );

  push(
    'slide',
    { vi: 'Cửa sổ trượt: gửi nhiều gói trước khi cần ACK', en: 'The sliding window: send many packets before needing an ACK' },
    {
      vi: 'Bên nhận công bố còn chứa được bao nhiêu byte chưa xử lý — đó là CỬA SỔ NHẬN (rwnd). Bên gửi được có bấy nhiêu byte “đang bay” (đã gửi, chưa được ACK) cùng lúc. Trường cửa sổ trong tiêu đề TCP chỉ 16 bit (tối đa 65.535 byte ≈ 64 KiB). Với cửa sổ 64 KiB và RTT 100ms: 65.536 / 0,1 ≈ 655 KB/giây (≈ 640 KiB/giây) — gấp khoảng 45 lần mà không đổi gì ở đường truyền.',
      en: 'The receiver advertises how many unprocessed bytes it can still hold — the RECEIVE WINDOW (rwnd). The sender may have that many bytes “in flight” (sent, not yet ACKed) at once. The window field in the TCP header is only 16 bits (max 65,535 bytes ≈ 64 KiB). With a 64 KiB window and 100ms RTT: 65,536 / 0.1 ≈ 655 KB/s (≈ 640 KiB/s) — about 45× more without touching the link.',
    },
    3000,
    [
      lines([7, 8]),
      wipeFlow('sent'),
      cwnd(8, '8 gói cùng bay', 'ok'),
      pk('sent', 'p2', 'gói #1..#8', 'cùng trên đường', 'info'),
      out('cửa sổ 64 KiB → ≈655 KB/giây', 'ok'),
    ],
    { sfx: 'stream' }
  );

  push(
    'flowctl',
    { vi: 'Giới hạn thứ nhất: bên nhận xử lý kịp không', en: 'Limit one: can the receiver keep up' },
    {
      vi: 'Nếu ứng dụng bên nhận đọc chậm, bộ đệm đầy dần và cửa sổ công bố nhỏ lại. Bằng 0 thì bên gửi phải dừng hẳn — gọi là điều khiển luồng. Đây là cơ chế rõ ràng và dễ hiểu, vì bên nhận NÓI THẲNG ra nó chịu được bao nhiêu trong mỗi gói ACK.',
      en: 'If the receiving application reads slowly its buffer fills and the advertised window shrinks. At zero the sender must stop entirely — this is flow control. It is the straightforward mechanism, because the receiver states outright how much it can take in every ACK.',
    },
    2900,
    [
      pk('ackd', 'a1', 'ACK · win=32KB', 'bên nhận báo còn chỗ', 'ok'),
      cwnd(16, 'cửa sổ 32KB', 'warn'),
      out('bên nhận công bố win=32KB → bên gửi giảm theo', 'info'),
    ],
    { sfx: 'ping' }
  );

  push(
    'congestion',
    { vi: 'Giới hạn thứ hai khó hơn nhiều: đường ở giữa', en: 'Limit two is much harder: the path in between' },
    {
      vi: 'Bên nhận có thể thoải mái mà router giữa đường vẫn nghẽn. Thông thường router không gửi thông báo “tôi quá tải” — nó vứt gói khi bộ đệm đầy (ngoại lệ: ECN, RFC 3168, cho router ĐÁNH DẤU gói thay vì vứt, nếu cả hai đầu và đường đi hỗ trợ). Nên TCP phải SUY RA tình trạng đường từ việc mất gói hoặc độ trễ tăng. Phần này gọi là KIỂM SOÁT TẮC NGHẼN, với biến cwnd (cửa sổ tắc nghẽn); bên gửi dùng min(rwnd, cwnd).',
      en: 'The receiver can be fine while a router in between is congested. Normally routers do not announce “I’m overloaded” — they drop packets when their buffer fills (exception: ECN, RFC 3168, lets routers MARK packets instead, if both ends and the path support it). So TCP must INFER path conditions from loss or rising delay. This is CONGESTION CONTROL, with the variable cwnd (congestion window); the sender uses min(rwnd, cwnd).',
    },
    3000,
    [out('router tắc → thường vứt gói (ECN: đánh dấu)', 'warn')],
    { sfx: 'blip' }
  );

  push(
    'bdp',
    { vi: 'Cửa sổ lý tưởng: đúng bằng lượng dữ liệu "chứa" được trên đường', en: 'The ideal window: exactly what the path can hold' },
    {
      vi: 'Nhân băng thông với RTT ra TÍCH BĂNG THÔNG–ĐỘ TRỄ (BDP): 1 Gbps × 0,1 s = 100 triệu bit = 12,5 MB “đang bay”. Cửa sổ nhỏ hơn thì phí đường truyền; lớn hơn thì chỉ làm đầy bộ đệm router và tăng độ trễ (bufferbloat) chứ không nhanh thêm. Vì 12,5 MB ≫ 65.535 byte, đường dài băng thông cao cần tuỳ chọn Window Scale (RFC 7323) — hệ điều hành hiện đại bật sẵn. (Cột cwnd trên hình vẽ theo GÓI và không theo tỉ lệ thật.)',
      en: 'Multiply bandwidth by RTT to get the BANDWIDTH–DELAY PRODUCT (BDP): 1 Gbps × 0.1 s = 100 million bits = 12.5 MB “in flight”. A smaller window wastes the link; a larger one only fills router buffers and adds delay (bufferbloat), no faster. Since 12.5 MB ≫ 65,535 bytes, long fat networks need the Window Scale option (RFC 7323) — enabled by default on modern OSes. (The cwnd bar is drawn in PACKETS and not to scale.)',
    },
    3100,
    [cwnd(48, '≈ tích băng thông × RTT', 'ok'), out('1 Gbps × 100ms = 12,5 MB đang bay', 'ok')],
    { sfx: 'lock' }
  );

  return steps;
}

/* ── B — MẤT GÓI ─────────────────────────────────────────────── */

function buildLoss(): SimStep[] {
  const { steps, push } = collector();

  push(
    'grow',
    { vi: 'Khởi đầu chậm: cửa sổ tăng gấp đôi mỗi vòng', en: 'Slow start: the window doubles every round trip' },
    {
      vi: 'TCP không biết đường chịu được bao nhiêu nên dò: bắt đầu với cửa sổ ban đầu nhỏ (ngày nay thường 10 gói — RFC 6928; hình vẽ bắt đầu từ 2 cho dễ nhìn), mỗi ACK cộng thêm một gói ⇒ xấp xỉ GẤP ĐÔI mỗi vòng khứ hồi (RFC 5681), cho tới khi chạm ngưỡng ssthresh hoặc mất gói. Tên “khởi đầu chậm” dễ hiểu lầm — nó tăng theo cấp số nhân; cái chậm là điểm XUẤT PHÁT.',
      en: 'TCP does not know what the path can take, so it probes: start with a small initial window (today usually 10 packets — RFC 6928; the drawing starts at 2 for clarity), add one packet per ACK ⇒ roughly DOUBLING every round trip (RFC 5681), until it hits ssthresh or a loss. The name “slow start” misleads — growth is exponential; what is slow is the STARTING point.',
    },
    2800,
    [
      cwnd(2, '2 gói', 'muted'),
      pk('ackd', 'g1', 'vòng 1 · 2 gói', 'đều tới nơi', 'ok'),
      pk('ackd', 'g2', 'vòng 2 · 4 gói', 'đều tới nơi', 'ok'),
      out('2 → 4 → 8 → 16 · ≈ gấp đôi mỗi RTT', 'ok'),
    ],
    { sfx: 'stream' }
  );

  push(
    'loss',
    { vi: 'Một gói rơi — và bên nhận không thể im lặng bỏ qua', en: 'A packet drops — and the receiver cannot just skip it' },
    {
      vi: 'Gói #7 bị router vứt. Gói #8, #9, #10 vẫn tới, nhưng TCP phải giao dữ liệu ĐÚNG THỨ TỰ nên chúng bị giữ lại trong bộ đệm, không đưa lên ứng dụng được. Bên nhận ACK lại số cũ để nói "tôi vẫn đang chờ #7".',
      en: 'Packet #7 is dropped by a router. Packets #8, #9 and #10 still arrive, but TCP must deliver bytes IN ORDER, so they sit in a buffer and cannot reach the application. The receiver re-ACKs the old number, saying "still waiting for #7".',
    },
    3000,
    [
      cwnd(16, '16 gói', 'warn'),
      pk('lost', 'l1', 'gói #7', 'router vứt', 'err'),
      pk('sent', 'l2', '#8 #9 #10', 'tới nơi nhưng phải chờ #7', 'warn'),
      out('ACK 7 · ACK 7 · ACK 7  ← lặp lại', 'err'),
    ],
    {
      sfx: 'error',
      teachingNote: {
        vi: 'Đây là head-of-line blocking: gói tới rồi vẫn không dùng được vì thiếu gói trước.',
        en: 'This is head-of-line blocking: packets have arrived yet are unusable while one is missing.',
      },
    }
  );

  push(
    'fast',
    { vi: 'Ba ACK trùng nhau = tín hiệu mất gói, gửi lại ngay', en: 'Three duplicate ACKs = a loss signal, retransmit at once' },
    {
      vi: 'Bên gửi thấy ba ACK TRÙNG (cùng số) thì suy ra: #7 nhiều khả năng đã mất, còn đường vẫn thông vì các gói sau vẫn tới. Nó gửi lại #7 mà KHÔNG đợi hết giờ chờ (RTO) — đó là TRUYỀN LẠI NHANH (fast retransmit, RFC 5681), có từ cuối thập niên 1980. Ngày nay SACK (RFC 2018) còn cho bên nhận nói chính xác đoạn nào đã tới, và Linux dùng thêm RACK (RFC 8985) dựa trên thời gian.',
      en: 'Seeing three DUPLICATE ACKs (same number), the sender infers: #7 is probably lost, yet the path still works because later packets arrive. It resends #7 WITHOUT waiting for the timeout (RTO) — FAST RETRANSMIT (RFC 5681), dating from the late 1980s. Today SACK (RFC 2018) also lets the receiver state exactly which ranges arrived, and Linux additionally uses time-based RACK (RFC 8985).',
    },
    3000,
    [
      pk('sent', 'l3', 'gửi lại #7', 'không đợi hết giờ', 'ok'),
      out('3 dup ACK → truyền lại nhanh gói #7', 'ok'),
    ],
    { sfx: 'ping' }
  );

  push(
    'halve',
    { vi: 'Và cửa sổ bị cắt một nửa — TCP tự lùi lại', en: 'And the window is halved — TCP backs off on its own' },
    {
      vi: 'Mất gói được hiểu là dấu hiệu tắc, nên bên gửi tự GIẢM cửa sổ. Hình vẽ theo Reno cổ điển (RFC 5681): giảm còn một nửa rồi tăng tuyến tính, mỗi vòng thêm khoảng một gói ⇒ hình răng cưa. Lưu ý: Linux, Windows và macOS mặc định dùng CUBIC (RFC 9438) — giảm còn khoảng 70% và tăng lại theo hàm bậc ba theo thời gian, không phải +1/RTT. Điểm chung: KHÔNG AI ra lệnh — mỗi bên gửi tự nhường, và sự tự nguyện đó (từ sau sự cố “sụp đổ tắc nghẽn” năm 1986) giữ cho Internet không sụp.',
      en: 'Loss is read as congestion, so the sender REDUCES its window by itself. The drawing follows classic Reno (RFC 5681): halve, then grow linearly by about one packet per round trip ⇒ the sawtooth. Note: Linux, Windows and macOS default to CUBIC (RFC 9438) — it cuts to about 70% and regrows along a cubic function of time, not +1/RTT. What they share: NOBODY orders it — each sender backs off voluntarily, and that restraint (adopted after the 1986 “congestion collapse”) keeps the Internet from collapsing.',
    },
    3100,
    [
      cwnd(8, '16 → 8 gói', 'warn'),
      out('Reno: giảm nửa, +1/RTT · CUBIC: còn ~70%', 'warn'),
    ],
    { sfx: 'buzz' }
  );

  push(
    'wifi',
    { vi: 'Cái bẫy: TCP mặc định mọi mất gói đều do tắc nghẽn', en: 'The trap: TCP assumes every loss means congestion' },
    {
      vi: 'Với thuật toán dựa trên mất gói (Reno, CUBIC), mất gói do NHIỄU SÓNG cũng bị hiểu là tắc. Thực tế Wi-Fi và 4G/5G tự gửi lại ở tầng liên kết nên phần lớn lỗi sóng không lọt tới TCP (thay vào đó độ trễ dao động), nhưng mất gói còn sót vẫn làm TCP giảm tốc oan. Vì thế có thuật toán như BBR (Google) ƯỚC LƯỢNG băng thông nút cổ chai và RTT tối thiểu thay vì chỉ phản ứng với mất gói — đổi lại có những vấn đề riêng về chia sẻ công bằng với CUBIC.',
      en: 'With loss-based algorithms (Reno, CUBIC), loss caused by RADIO NOISE is also read as congestion. In practice Wi-Fi and 4G/5G retransmit at the link layer, so most radio errors never reach TCP (delay jitters instead), but residual loss still makes TCP slow down for nothing. Hence algorithms like BBR (Google) that ESTIMATE bottleneck bandwidth and minimum RTT instead of only reacting to loss — at the cost of their own fairness issues alongside CUBIC.',
    },
    3100,
    [out('mất gói do sóng → TCP tưởng tắc → giảm oan', 'err'), out('BBR: ước lượng băng thông + RTT tối thiểu', 'ok')],
    { sfx: 'lock' }
  );

  return steps;
}

export const tcpWindowScenario: Scenario = {
  id: 'tcp-window',
  name: { vi: 'Cửa sổ trượt — gửi bao nhiêu thì dừng lại chờ', en: 'The sliding window — how much to send before waiting' },
  tagline: {
    vi: 'Gửi một gói rồi chờ ACK (RTT 100ms) thì đường 1 Gbps chỉ đạt ≈14,6 KB/giây. Cửa sổ 64 KiB đưa lên ≈655 KB/giây — gấp khoảng 45 lần mà không đổi gì ở đường truyền.',
    en: 'Send one packet and wait for its ACK (100ms RTT) and a 1 Gbps link delivers ≈14.6 KB/s. A 64 KiB window makes it ≈655 KB/s — about forty-five times more, with nothing changed on the wire.',
  },
  keywords: ['tcp', 'sliding window', 'cua so truot', 'rwnd', 'cwnd', 'flow control', 'congestion', 'tac nghen', 'slow start', 'bdp', 'rtt', 'cubic', 'reno', 'bbr', 'ecn'],
  icon: Gauge,
  accent: '#34d399',
  group: 'network',
  lesson: {
    course: 'computer-networking',
    subject: 'NWC203c',
    code: '6.1',
    slug: 'nwc203c-6-1-tcp',
    title: { vi: 'Bắt tay TCP & điều khiển luồng', en: 'TCP handshake & flow control' },
  },
  nodes: [],
  edges: [],
  panels: PANELS,
  options: [
    {
      id: 'view',
      label: { vi: 'Phần nào', en: 'Which part' },
      defaultValue: 'window',
      choices: [
        {
          value: 'window',
          label: 'Cửa sổ trượt',
          fullLabel: 'Vì sao chờ từng gói là thảm hoạ',
          color: '#34d399',
          hint: { vi: '≈14,6 KB/s so với ≈655 KB/s', en: '≈14.6 KB/s vs ≈655 KB/s' },
        },
        {
          value: 'loss',
          label: 'Mất gói & tắc nghẽn',
          fullLabel: 'Ba ACK trùng, và cửa sổ cắt nửa',
          color: '#f43f5e',
          hint: { vi: 'Wi-Fi làm TCP giảm tốc oan', en: 'Wi-Fi makes TCP throttle for nothing' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.view === 'loss' ? buildLoss() : buildWindow()),
};
