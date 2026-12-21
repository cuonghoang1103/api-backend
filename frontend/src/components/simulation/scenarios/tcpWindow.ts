/**
 * Mạng · NWC203c — cửa sổ trượt, mất gói và điều khiển tắc nghẽn.
 *
 * Sau khi bắt tay xong, câu hỏi tiếp theo là: gửi bao nhiêu byte thì dừng lại
 * chờ xác nhận? Hai thái cực đều sai:
 *
 *   Gửi một gói rồi chờ ACK  — an toàn tuyệt đối, nhưng với RTT 100ms thì
 *       thông lượng tối đa chỉ khoảng 14,6 kB/giây, bất kể đường truyền 1 Gbps.
 *   Gửi hết sức có thể       — làm ngập bộ đệm của bên nhận hoặc của router
 *       ở giữa, gói rơi hàng loạt, và mọi thứ còn tệ hơn.
 *
 * TCP giải quyết bằng một cửa sổ trượt, và nó phải đồng thời tôn trọng HAI
 * giới hạn khác nhau: bên nhận xử lý được bao nhiêu (điều khiển luồng), và
 * đường truyền ở giữa chịu được bao nhiêu (điều khiển tắc nghẽn). Cái thứ hai
 * khó hơn nhiều, vì không ai báo cho bạn biết đường đang tắc — TCP phải SUY RA
 * từ việc gói bị mất.
 *
 * Đợt 2 (21/12/2026, mục 47): đơn vị thống nhất (kB = 1.000 byte, KiB = 1.024
 * byte, Gbit/s), thanh đo là cửa sổ gửi = min(rwnd, cwnd) tính bằng gói 1.460 B
 * nên 64 KiB ≈ 44 gói (trước vẽ 8 gói); dò cửa sổ 0 (RFC 9293 §3.8.6.1); BDP
 * là ước lượng; ACK trùng còn do đảo thứ tự (RFC 5681 §3.2); BBR là ước lượng
 * (bản nháp IETF); thêm `references`.
 */

import { Gauge } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

const CODE = [
  '// 1 Gbit/s · RTT 100 ms · không mất gói',
  '// kB = 1.000 byte · KiB = 1.024 byte',
  '// A. gửi 1 gói (1.460 B) rồi chờ ACK',
  '//    1.460 B / 0,1 s = 14.600 B/s ≈ 14,6 kB/s',
  '//    ≈ 0,012% của 1 Gbit/s (125.000.000 B/s)',
  '',
  '// B. cửa sổ 65.535 B (≈ 64 KiB ≈ 44 gói)',
  '//    ≈ 655 kB/s · ≈ 45 lần — TRẦN lý thuyết',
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
    title: { vi: 'Cửa sổ gửi = min(rwnd, cwnd), tính bằng gói 1.460 B', en: 'Send window = min(rwnd, cwnd), in 1,460-byte packets' },
    hint: { vi: 'thang 0–64 gói · BDP vượt thang', en: 'scale 0–64 packets · BDP is off the scale' },
    x: 0,
    y: 256,
    w: 470,
    h: 304,
    accent: '#f59e0b',
    meters: [
      { id: 'cwnd', label: 'cửa sổ', max: 64, unit: 'gói', threshold: 32, thresholdLabel: 'ssthresh', accent: '#38bdf8' },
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
    { vi: 'Gửi một gói rồi chờ: dùng chưa tới 0,02% đường truyền', en: 'Send one, then wait: under 0.02% of the link used' },
    {
      vi: 'Vài từ trước: RTT (round-trip time) là thời gian đi và về của một gói; ACK là gói xác nhận “đã nhận tới byte số…”; Gbit/s (Gbps) = tỉ BIT/giây; kB = 1.000 BYTE (thập phân), KiB = 1.024 byte (nhị phân); 1 byte = 8 bit. Giả định của mô hình: mỗi gói mang tối đa 1.460 byte dữ liệu (MSS thường gặp trên Ethernet MTU 1500), RTT cố định 100ms, không mất gói. Gửi một gói rồi chờ ACK ⇒ 1.460 byte mỗi 0,1 s = 14.600 byte/s ≈ 14,6 kB/s. 1 Gbit/s = 125.000.000 byte/s, nên đó là ≈ 0,012% công suất. Đây là TRẦN do cách chờ gây ra, không phải số đo. Đường gần như trống suốt lúc chờ, và mua thêm băng thông không cải thiện được.',
      en: 'Some vocabulary first: RTT (round-trip time) is the there-and-back time of a packet; an ACK says “received up to byte …”; Gbit/s (Gbps) = billions of BITS per second; kB = 1,000 BYTES (decimal), KiB = 1,024 bytes (binary); 1 byte = 8 bits. Model assumptions: each packet carries at most 1,460 bytes of data (the usual MSS on a 1500-byte Ethernet MTU), a fixed 100ms RTT, no loss. Send one packet then wait for its ACK ⇒ 1,460 bytes every 0.1 s = 14,600 bytes/s ≈ 14.6 kB/s. 1 Gbit/s = 125,000,000 bytes/s, so that is ≈ 0.012% of capacity. It is a CEILING imposed by the waiting, not a measurement. The link sits idle while waiting, and buying bandwidth does not help.',
    },
    2800,
    [
      lines([3, 4, 5]),
      cwnd(1, '1 gói', 'err'),
      pk('sent', 'p1', 'gói #1', 'chờ ACK 100ms', 'warn'),
      out('≈14,6 kB/s ≈ 0,012% của 1 Gbit/s', 'err'),
    ],
    { sfx: 'buzz' }
  );

  push(
    'slide',
    { vi: 'Cửa sổ trượt: gửi nhiều gói trước khi cần ACK', en: 'The sliding window: send many packets before needing an ACK' },
    {
      vi: 'Bên nhận công bố còn chứa được bao nhiêu byte chưa xử lý — CỬA SỔ NHẬN (rwnd). Bên gửi còn tự giữ một cửa sổ thứ hai — cửa sổ tắc nghẽn cwnd (bước 4). Số byte “đang bay” (đã gửi, chưa được ACK) không được vượt min(rwnd, cwnd) (RFC 5681 §2–3); bước này GIẢ ĐỊNH cwnd đủ lớn để rwnd là giới hạn. Không có Window Scale, trường cửa sổ trong tiêu đề TCP chỉ 16 bit: tối đa 65.535 byte ≈ 64 KiB ≈ 44 gói 1.460 B. TRƯỚC: 1 gói bay mỗi RTT · SAU: ~44 gói cùng bay. Trần thông lượng: 65.535 B / 0,1 s ≈ 655 kB/s (≈ 640 KiB/s) — gấp khoảng 45 lần (65.535 / 1.460 ≈ 44,9) mà không đổi gì ở đường truyền. Đó vẫn là TRẦN lý thuyết (RTT cố định, không mất gói, bên gửi luôn có dữ liệu), không phải thông lượng bảo đảm.',
      en: 'The receiver advertises how many unprocessed bytes it can still hold — the RECEIVE WINDOW (rwnd). The sender also keeps a second window of its own — the congestion window cwnd (step 4). Bytes “in flight” (sent, not yet ACKed) may not exceed min(rwnd, cwnd) (RFC 5681 §2–3); this step ASSUMES cwnd is large enough that rwnd is the limit. Without Window Scale the window field in the TCP header is only 16 bits: max 65,535 bytes ≈ 64 KiB ≈ 44 packets of 1,460 B. BEFORE: 1 packet per RTT · AFTER: ~44 packets in flight together. Throughput ceiling: 65,535 B / 0.1 s ≈ 655 kB/s (≈ 640 KiB/s) — about 45× more (65,535 / 1,460 ≈ 44.9) without touching the link. It is still a theoretical CEILING (fixed RTT, no loss, the sender always has data), not a guaranteed throughput.',
    },
    3000,
    [
      lines([7, 8]),
      wipeFlow('sent'),
      cwnd(44, '64 KiB ≈ 44 gói cùng bay', 'ok'),
      pk('sent', 'p2', 'gói #1..#44', 'cùng trên đường', 'info'),
      out('rwnd 65.535 B ≈ 44 gói → trần ≈655 kB/s', 'ok'),
    ],
    { sfx: 'stream' }
  );

  push(
    'flowctl',
    { vi: 'Giới hạn thứ nhất: bên nhận xử lý kịp không', en: 'Limit one: can the receiver keep up' },
    {
      vi: 'Nếu ứng dụng bên nhận đọc chậm, bộ đệm đầy dần và rwnd công bố nhỏ lại — ví dụ còn 32 KiB ≈ 22 gói (TRƯỚC: 44 gói · SAU: 22 gói). Đó là ĐIỀU KHIỂN LUỒNG, cơ chế dễ hiểu vì bên nhận NÓI THẲNG trong mỗi ACK nó còn chứa được bao nhiêu. Khi rwnd về 0, bên gửi ngừng gửi dữ liệu MỚI nhưng không im hẳn: sau khoảng một thời gian chờ truyền lại nó gửi GÓI DÒ CỬA SỔ (thường 1 byte) và giãn dần khoảng cách giữa các lần dò (RFC 9293 §3.8.6.1: bắt buộc hỗ trợ dò — MUST-36; SHLD-29/30). Nhờ vậy nếu ACK báo “đã mở lại cửa sổ” bị mất, kết nối không kẹt mãi; còn bên nhận vẫn trả lời gói dò thì kết nối được giữ mở dù cửa sổ đóng lâu (MUST-37).',
      en: 'If the receiving application reads slowly its buffer fills and the advertised rwnd shrinks — say to 32 KiB ≈ 22 packets (BEFORE: 44 packets · AFTER: 22). This is FLOW CONTROL, the easy mechanism because the receiver states outright in every ACK how much it can still take. When rwnd reaches zero the sender stops sending NEW data but does not fall silent: after about one retransmission timeout it sends a ZERO-WINDOW PROBE (typically 1 byte) and backs off the interval between probes (RFC 9293 §3.8.6.1: probing MUST be supported — MUST-36; SHLD-29/30). So if the ACK announcing “window reopened” is lost, the connection does not deadlock; and as long as the receiver keeps answering the probes, the connection stays open however long the window stays shut (MUST-37).',
    },
    2900,
    [
      pk('ackd', 'a1', 'ACK · win=32 KiB', 'bên nhận báo còn chỗ', 'ok'),
      cwnd(22, '32 KiB ≈ 22 gói', 'warn'),
      out('rwnd=32 KiB → bên gửi giảm theo', 'info'),
      out('rwnd=0 → dừng dữ liệu mới, gửi gói dò định kỳ', 'warn'),
    ],
    { sfx: 'ping' }
  );

  push(
    'congestion',
    { vi: 'Giới hạn thứ hai khó hơn nhiều: đường ở giữa', en: 'Limit two is much harder: the path in between' },
    {
      vi: 'Bên nhận có thể thoải mái mà router giữa đường vẫn nghẽn. Thông thường router không gửi thông báo “tôi quá tải” — nó vứt gói khi bộ đệm đầy (ngoại lệ: ECN, RFC 3168, cho router ĐÁNH DẤU gói thay vì vứt, nếu cả hai đầu và đường đi hỗ trợ). Nên TCP phải SUY RA tình trạng đường từ việc mất gói, dấu ECN hoặc độ trễ tăng — và mất gói không phải lúc nào cũng do tắc (xem nhánh “Mất gói”). Phần này gọi là KIỂM SOÁT TẮC NGHẼN, với biến cwnd (cửa sổ tắc nghẽn) do BÊN GỬI tự giữ, không ai công bố; bên gửi dùng min(rwnd, cwnd).',
      en: 'The receiver can be fine while a router in between is congested. Normally routers do not announce “I’m overloaded” — they drop packets when their buffer fills (exception: ECN, RFC 3168, lets routers MARK packets instead, if both ends and the path support it). So TCP must INFER path conditions from loss, ECN marks or rising delay — and loss is not always caused by congestion (see the “Loss” branch). This is CONGESTION CONTROL, with the variable cwnd (congestion window) kept by the SENDER itself, announced by nobody; the sender uses min(rwnd, cwnd).',
    },
    3000,
    [out('router tắc → thường vứt gói (ECN: đánh dấu)', 'warn')],
    { sfx: 'blip' }
  );

  push(
    'bdp',
    { vi: 'Cửa sổ lý tưởng: đúng bằng lượng dữ liệu "chứa" được trên đường', en: 'The ideal window: exactly what the path can hold' },
    {
      vi: 'Nhân băng thông với RTT ra TÍCH BĂNG THÔNG–ĐỘ TRỄ (BDP): 1 Gbit/s × 0,1 s = 100 triệu bit = 12,5 MB (thập phân, 12.500.000 byte) “đang bay” ≈ 8.560 gói 1.460 B. BDP là một ƯỚC LƯỢNG hữu ích: băng thông phải lấy của NÚT CỔ CHAI (thường nhỏ hơn tốc độ card mạng), còn RTT dao động theo hàng đợi. Cửa sổ nhỏ hơn BDP thì không thể lấp đầy đường. Cửa sổ LỚN hơn chỉ CHO PHÉP gửi nhiều hơn: nếu bên gửi thật sự bơm đủ dữ liệu, phần dư xếp hàng trong bộ đệm ở nút cổ chai và tăng độ trễ (bufferbloat) chứ không nhanh thêm. Vì 12,5 MB ≫ 65.535 byte, đường dài băng thông cao cần tuỳ chọn Window Scale (RFC 7323) — hệ điều hành hiện đại bật sẵn. (Thang đo trên hình chỉ tới 64 gói nên BDP vượt thang.)',
      en: 'Multiply bandwidth by RTT to get the BANDWIDTH–DELAY PRODUCT (BDP): 1 Gbit/s × 0.1 s = 100 million bits = 12.5 MB (decimal, 12,500,000 bytes) “in flight” ≈ 8,560 packets of 1,460 B. BDP is a useful ESTIMATE: the bandwidth must be the BOTTLENECK’s (often below the NIC speed), and RTT varies with queueing. A window smaller than the BDP cannot fill the path. A LARGER window only PERMITS sending more: if the sender really pumps that much data, the excess queues in the bottleneck buffer and adds delay (bufferbloat), no faster. Since 12.5 MB ≫ 65,535 bytes, long fat networks need the Window Scale option (RFC 7323) — enabled by default on modern OSes. (The meter only goes to 64 packets, so the BDP is off the scale.)',
    },
    3100,
    [cwnd(64, 'BDP ≈ 8.560 gói — vượt thang', 'ok'), out('1 Gbit/s × 100 ms = 12,5 MB ≈ 8.560 gói', 'ok')],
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
      vi: 'Nhánh này vẽ mô hình kiểu Reno theo RFC 5681 — không phải mọi TCP đều y hệt. Giả định: rwnd đủ lớn nên cửa sổ gửi = cwnd, và mỗi gói được ACK riêng. Nhắc lại: ACK là TÍCH LUỸ — số trong ACK là byte KẾ TIẾP bên nhận đang chờ, nên một ACK xác nhận mọi thứ trước nó. TCP không biết đường chịu được bao nhiêu nên dò: bắt đầu với cửa sổ ban đầu nhỏ (ngày nay thường 10 gói — RFC 6928; hình bắt đầu từ 2 cho dễ nhìn), mỗi ACK mới cộng thêm tối đa một gói (cwnd += min(N, SMSS), RFC 5681 §3.1) ⇒ xấp xỉ GẤP ĐÔI mỗi vòng khứ hồi, cho tới khi chạm ngưỡng ssthresh hoặc mất gói. Nếu bên nhận dùng ACK trễ (một ACK cho hai gói) thì chỉ tăng khoảng 1,5 lần mỗi RTT. Tên “khởi đầu chậm” dễ hiểu lầm — nó tăng theo cấp số nhân; cái chậm là điểm XUẤT PHÁT.',
      en: 'This branch draws a Reno-style model per RFC 5681 — not every TCP behaves exactly so. Assumptions: rwnd is large so the send window = cwnd, and every packet is ACKed individually. Recall: ACKs are CUMULATIVE — the number in an ACK is the NEXT byte the receiver expects, so one ACK confirms everything before it. TCP does not know what the path can take, so it probes: start with a small initial window (today usually 10 packets — RFC 6928; the drawing starts at 2 for clarity), each new ACK adds at most one packet (cwnd += min(N, SMSS), RFC 5681 §3.1) ⇒ roughly DOUBLING every round trip, until it hits ssthresh or a loss. If the receiver uses delayed ACKs (one ACK per two packets) growth is only about 1.5× per RTT. The name “slow start” misleads — growth is exponential; what is slow is the STARTING point.',
    },
    2800,
    [
      cwnd(2, '2 gói', 'muted'),
      pk('ackd', 'g1', 'vòng 1 · 2 gói', 'đều tới nơi', 'ok'),
      pk('ackd', 'g2', 'vòng 2 · 4 gói', 'đều tới nơi', 'ok'),
      out('2 → 4 → 8 → 16 · ≈ gấp đôi mỗi RTT (mô hình Reno)', 'ok'),
    ],
    { sfx: 'stream' }
  );

  push(
    'loss',
    { vi: 'Một gói rơi — và bên nhận không thể im lặng bỏ qua', en: 'A packet drops — and the receiver cannot just skip it' },
    {
      vi: 'Gói #7 bị router vứt (trong mô hình; ngoài đời gói còn mất vì lỗi đường truyền). Gói #8, #9, #10 vẫn tới, nhưng TCP phải giao dữ liệu ĐÚNG THỨ TỰ nên chúng nằm chờ trong bộ đệm, chưa đưa lên ứng dụng được. Với mỗi gói tới sai thứ tự, bên nhận gửi ngay một ACK TRÙNG — vẫn số cũ, nghĩa là "tôi vẫn đang chờ #7" (RFC 5681 §3.2). (Cho dễ đọc, hình đánh số theo GÓI; ACK thật mang SỐ BYTE kế tiếp.)',
      en: 'Packet #7 is dropped by a router (in the model; in real life packets are also lost to transmission errors). Packets #8, #9 and #10 still arrive, but TCP must deliver bytes IN ORDER, so they wait in a buffer and cannot reach the application yet. For each out-of-order arrival the receiver immediately sends a DUPLICATE ACK — the same old number, meaning "still waiting for #7" (RFC 5681 §3.2). (For readability the drawing numbers PACKETS; real ACKs carry the next BYTE number.)',
    },
    3000,
    [
      cwnd(16, '16 gói', 'warn'),
      pk('lost', 'l1', 'gói #7', 'router vứt', 'err'),
      pk('sent', 'l2', '#8 #9 #10', 'tới nơi nhưng phải chờ #7', 'warn'),
      out('ACK “chờ #7” × 3  ← ACK trùng', 'err'),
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
      vi: 'Bên gửi thấy ba ACK TRÙNG (cùng số, không có ACK nào tiến lên xen giữa) thì coi đó là dấu hiệu #7 NHIỀU KHẢ NĂNG đã mất, còn đường vẫn thông vì các gói sau vẫn tới. Nó gửi lại #7 mà KHÔNG đợi hết giờ chờ (RTO) — TRUYỀN LẠI NHANH (fast retransmit, RFC 5681 §3.2), có từ cuối thập niên 1980. Đây là SUY ĐOÁN chứ không chắc chắn: ACK trùng còn sinh ra khi gói chỉ ĐẾN SAI THỨ TỰ (mạng đảo thứ tự) hoặc bị nhân đôi; ngưỡng 3 giúp chịu được đảo thứ tự nhẹ, đảo nhiều thì vẫn gửi lại thừa. Ngày nay SACK (RFC 2018) cho bên nhận nói chính xác đoạn nào đã tới, và RACK-TLP (RFC 8985, Linux bật mặc định) dựa vào THỜI GIAN thay vì đếm ACK trùng nên chịu đảo thứ tự tốt hơn.',
      en: 'Seeing three DUPLICATE ACKs (same number, with no ACK advancing in between), the sender takes it as a sign #7 is PROBABLY lost, while the path still works because later packets arrive. It resends #7 WITHOUT waiting for the timeout (RTO) — FAST RETRANSMIT (RFC 5681 §3.2), dating from the late 1980s. It is an INFERENCE, not a certainty: duplicate ACKs also appear when packets are merely REORDERED by the network or duplicated; the threshold of 3 tolerates mild reordering, heavier reordering still causes spurious resends. Today SACK (RFC 2018) lets the receiver state exactly which ranges arrived, and RACK-TLP (RFC 8985, on by default in Linux) uses TIME instead of counting duplicate ACKs, so it copes better with reordering.',
    },
    3000,
    [
      pk('sent', 'l3', 'gửi lại #7', 'không đợi hết giờ', 'ok'),
      out('3 ACK trùng → truyền lại nhanh #7 (có thể chỉ là đảo thứ tự)', 'ok'),
    ],
    { sfx: 'ping' }
  );

  push(
    'halve',
    { vi: 'Và cửa sổ bị cắt một nửa — TCP tự lùi lại', en: 'And the window is halved — TCP backs off on its own' },
    {
      vi: 'Thuật toán dựa trên mất gói hiểu mất gói là dấu hiệu tắc, nên bên gửi tự GIẢM cửa sổ. Hình vẽ theo Reno cổ điển (RFC 5681 §3.2, giản lược phần fast recovery): giảm còn một nửa rồi tăng tuyến tính, mỗi vòng thêm khoảng một gói ⇒ hình răng cưa. Nếu không có đủ ACK trùng mà phải chờ HẾT GIỜ (RTO), Reno coi là tín hiệu nặng hơn: cwnd về 1 gói rồi khởi đầu chậm lại (RFC 5681 §3.1). Lưu ý: Linux, Windows và macOS mặc định dùng CUBIC (RFC 9438) — giảm còn khoảng 70% và tăng lại theo hàm bậc ba theo thời gian, không phải +1/RTT. Điểm chung: KHÔNG AI ra lệnh — mỗi bên gửi tự nhường, và sự tự nguyện đó (từ sau sự cố “sụp đổ tắc nghẽn” năm 1986) giữ cho Internet không sụp.',
      en: 'Loss-based algorithms read loss as congestion, so the sender REDUCES its window by itself. The drawing follows classic Reno (RFC 5681 §3.2, fast recovery simplified): halve, then grow linearly by about one packet per round trip ⇒ the sawtooth. If there are not enough duplicate ACKs and the TIMEOUT (RTO) fires, Reno treats it as a stronger signal: cwnd drops to 1 packet and slow start begins again (RFC 5681 §3.1). Note: Linux, Windows and macOS default to CUBIC (RFC 9438) — it cuts to about 70% and regrows along a cubic function of time, not +1/RTT. What they share: NOBODY orders it — each sender backs off voluntarily, and that restraint (adopted after the 1986 “congestion collapse”) keeps the Internet from collapsing.',
    },
    3100,
    [
      cwnd(8, '16 → 8 gói', 'warn'),
      out('Reno: giảm nửa, +1/RTT · hết giờ: về 1 · CUBIC: còn ~70%', 'warn'),
    ],
    { sfx: 'buzz' }
  );

  push(
    'wifi',
    { vi: 'Cái bẫy: thuật toán dựa trên mất gói coi mọi mất gói là tắc nghẽn', en: 'The trap: loss-based algorithms treat every loss as congestion' },
    {
      vi: 'Với thuật toán dựa trên mất gói (Reno, CUBIC), mất gói do NHIỄU SÓNG cũng bị hiểu là tắc. Thực tế Wi-Fi và 4G/5G tự gửi lại ở tầng liên kết nên phần lớn lỗi sóng không lọt tới TCP (thay vào đó độ trễ dao động), nhưng mất gói còn sót vẫn làm TCP giảm tốc oan. Vì thế có BBR (Google; đặc tả vẫn là bản nháp IETF draft-ietf-ccwg-bbr, chưa phải RFC): nó dựng MÔ HÌNH đường truyền từ hai ƯỚC LƯỢNG — tốc độ giao nhận cao nhất gần đây và RTT nhỏ nhất gần đây — thay vì lấy mất gói làm tín hiệu chính. Đó là ước lượng, không phải phép đo trực tiếp; BBRv1 gần như bỏ qua mất gói, các bản sau (v2/v3) có tính tới mất gói và ECN — và vẫn còn vấn đề chia sẻ công bằng với CUBIC.',
      en: 'With loss-based algorithms (Reno, CUBIC), loss caused by RADIO NOISE is also read as congestion. In practice Wi-Fi and 4G/5G retransmit at the link layer, so most radio errors never reach TCP (delay jitters instead), but residual loss still makes TCP slow down for nothing. Hence BBR (Google; its spec is still an IETF draft, draft-ietf-ccwg-bbr, not an RFC): it builds a MODEL of the path from two ESTIMATES — the recent maximum delivery rate and the recent minimum RTT — instead of using loss as its main signal. These are estimates, not direct measurements; BBRv1 largely ignored loss, later versions (v2/v3) take loss and ECN into account — and fairness alongside CUBIC remains an issue.',
    },
    3100,
    [out('mất gói do sóng → TCP tưởng tắc → giảm oan', 'err'), out('BBR: mô hình từ ước lượng tốc độ giao + RTT tối thiểu', 'ok')],
    { sfx: 'lock' }
  );

  return steps;
}

export const tcpWindowScenario: Scenario = {
  id: 'tcp-window',
  name: { vi: 'Cửa sổ trượt — gửi bao nhiêu thì dừng lại chờ', en: 'The sliding window — how much to send before waiting' },
  tagline: {
    vi: 'Gửi một gói rồi chờ ACK (RTT 100ms) thì đường 1 Gbit/s chỉ đạt tối đa ≈14,6 kB/s. Cửa sổ 64 KiB nâng trần lên ≈655 kB/s — gấp khoảng 45 lần mà không đổi gì ở đường truyền (giả định không mất gói).',
    en: 'Send one packet and wait for its ACK (100ms RTT) and a 1 Gbit/s link delivers at most ≈14.6 kB/s. A 64 KiB window raises the ceiling to ≈655 kB/s — about forty-five times more, with nothing changed on the wire (assuming no loss).',
  },
  keywords: ['tcp', 'sliding window', 'cua so truot', 'cửa sổ trượt', 'rwnd', 'cwnd', 'flow control', 'dieu khien luong', 'điều khiển luồng', 'congestion', 'tac nghen', 'tắc nghẽn', 'slow start', 'khoi dau cham', 'khởi đầu chậm', 'bdp', 'rtt', 'cubic', 'reno', 'bbr', 'ecn', 'zero window', 'fast retransmit', 'truyen lai nhanh', 'truyền lại nhanh', 'sack', 'rack'],
  // Kịch bản dạng panel: mọi bước là INTERNAL — đặt tên đúng nghĩa thay cho "Internal work".
  flowLabels: {
    INTERNAL: { vi: 'Trạng thái cửa sổ / gói', en: 'Window / packet state' },
  },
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
  references: [
    {
      title: 'RFC 5681 — TCP Congestion Control, 09/2009',
      url: 'https://www.rfc-editor.org/rfc/rfc5681.html',
      kind: 'official',
      note: {
        vi: '§2 định nghĩa rwnd/cwnd; §3 “min(cwnd, rwnd) quyết định lượng gửi”; §3.1 slow start (cwnd += min(N, SMSS)), RTO ⇒ cửa sổ mất = 1 gói; §3.2 ACK trùng do mất, đảo thứ tự hoặc nhân đôi; fast retransmit/recovery.',
        en: '§2 defines rwnd/cwnd; §3 “the minimum of cwnd and rwnd governs data transmission”; §3.1 slow start (cwnd += min(N, SMSS)), RTO ⇒ loss window = 1 segment; §3.2 duplicate ACKs from loss, reordering or duplication; fast retransmit/recovery.',
      },
    },
    {
      title: 'RFC 9293 — Transmission Control Protocol (TCP), 08/2022',
      url: 'https://www.rfc-editor.org/rfc/rfc9293.html#section-3.8.6.1',
      kind: 'official',
      note: {
        vi: '§3.8.6 quản lý cửa sổ; §3.8.6.1 Zero-Window Probing (MUST-36, MUST-37, SHLD-29/30).',
        en: '§3.8.6 managing the window; §3.8.6.1 Zero-Window Probing (MUST-36, MUST-37, SHLD-29/30).',
      },
    },
    {
      title: 'RFC 7323 — TCP Extensions for High Performance, 09/2014',
      url: 'https://www.rfc-editor.org/rfc/rfc7323.html',
      kind: 'official',
      note: { vi: '§2 tuỳ chọn Window Scale — vượt trần 65.535 byte của trường cửa sổ 16 bit.', en: '§2 the Window Scale option — beyond the 65,535-byte limit of the 16-bit window field.' },
    },
    {
      title: 'RFC 6928 — Increasing TCP’s Initial Window (Experimental), 04/2013',
      url: 'https://www.rfc-editor.org/rfc/rfc6928.html',
      kind: 'official',
      note: { vi: 'Cửa sổ ban đầu ~10 gói (IW10).', en: 'An initial window of ~10 segments (IW10).' },
    },
    {
      title: 'RFC 9438 — CUBIC for Fast and Long-Distance Networks, 08/2023',
      url: 'https://www.rfc-editor.org/rfc/rfc9438.html',
      kind: 'official',
      note: { vi: '§4.6 giảm cwnd theo hệ số β = 0,7 khi có tín hiệu tắc; tăng theo hàm bậc ba của thời gian.', en: '§4.6 multiplicative decrease with β = 0.7 on congestion; growth as a cubic function of time.' },
    },
    {
      title: 'RFC 3168 — Explicit Congestion Notification (ECN) to IP, 09/2001',
      url: 'https://www.rfc-editor.org/rfc/rfc3168.html',
      kind: 'official',
      note: { vi: 'Router đánh dấu CE thay vì vứt gói, nếu hai đầu và đường đi hỗ trợ.', en: 'Routers mark CE instead of dropping, when both ends and the path support it.' },
    },
    {
      title: 'RFC 8985 — The RACK-TLP Loss Detection Algorithm for TCP, 02/2021',
      url: 'https://www.rfc-editor.org/rfc/rfc8985.html',
      kind: 'official',
      note: { vi: 'Phát hiện mất gói dựa trên thời gian — chịu đảo thứ tự tốt hơn đếm 3 ACK trùng.', en: 'Time-based loss detection — more tolerant of reordering than counting 3 duplicate ACKs.' },
    },
    {
      title: 'IETF draft-ietf-ccwg-bbr — BBR Congestion Control (Internet-Draft, chưa phải RFC)',
      url: 'https://datatracker.ietf.org/doc/draft-ietf-ccwg-bbr/',
      kind: 'official',
      note: { vi: 'Bản nháp đang soạn (bản mới nhất lúc kiểm 21/12/2026: -07); mô hình ước lượng băng thông nút cổ chai + RTT tối thiểu.', en: 'Work in progress (latest when checked 21/12/2026: -07); a model built from bottleneck-bandwidth and min-RTT estimates.' },
    },
    {
      title: 'High Performance Browser Networking (I. Grigorik, O’Reilly) — ch. 2 Building Blocks of TCP',
      url: 'https://hpbn.co/building-blocks-of-tcp/',
      kind: 'learn',
      note: {
        vi: 'Bản đọc tự do: điều khiển luồng (rwnd), slow start, BDP, head-of-line blocking — có hình và ví dụ số.',
        en: 'Free online edition: flow control (rwnd), slow start, BDP, head-of-line blocking — with figures and worked numbers.',
      },
    },
  ],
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
          hint: { vi: '≈14,6 kB/s so với ≈655 kB/s', en: '≈14.6 kB/s vs ≈655 kB/s' },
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
