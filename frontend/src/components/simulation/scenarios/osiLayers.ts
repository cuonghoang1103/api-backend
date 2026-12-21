/**
 * Mạng · NWC203c — chồng giao thức: mỗi tầng bọc thêm một lớp phong bì.
 *
 * Mô hình bảy tầng OSI thường bị dạy như một danh sách cần học thuộc, và học
 * thuộc xong thì vẫn không biết dùng để làm gì. Kịch bản này bỏ hẳn cách đó và
 * đi theo một câu hỏi cụ thể: khi bạn bấm gửi một tin nhắn 12 byte, thứ thật
 * sự chạy trên dây điện là bao nhiêu byte, và gồm những gì?
 *
 * Câu trả lời (theo giả định: một segment, IPv4/TCP không tuỳ chọn, Ethernet II
 * không VLAN, KHÔNG có TLS): 12 byte dữ liệu được bọc thêm ba lớp tiêu đề,
 * thành frame 66 byte chưa tính 4 byte FCS.
 * Mỗi lớp do một tầng thêm vào, và mỗi lớp giải quyết đúng một vấn đề:
 *
 *   TCP  — tới đúng ỨNG DỤNG nào (cổng), đúng thứ tự, không mất.
 *   IP   — tới đúng MÁY nào trên toàn cầu.
 *   Ethernet — tới đúng THIẾT BỊ kế bên trong mạng nội bộ.
 *
 * Điểm đắt giá của mô hình phân tầng nằm ở chỗ: mỗi tầng chỉ đọc phong bì của
 * chính mình và không cần biết gì về nội dung bên trong. Nhờ vậy Wi-Fi thay
 * được cáp mà TCP không đổi một dòng, và HTTPS chạy được trên mọi loại đường
 * truyền đã có lẫn chưa phát minh ra.
 *
 * Đợt 2 (21/12/2026, mục 49 + 62): ghi rõ vùng đếm (66 B = tiêu đề + dữ liệu,
 * chưa FCS/preamble/IFG), RFC 894 (dữ liệu Ethernet 46–1500 byte; 52 ≥ 46 nên
 * không cần đệm), cổng 443 thường là TLS — ví dụ cố ý bỏ TLS; write() ≠ một
 * gói; nhận cả broadcast/multicast; read có thể chia/gộp; đổi tầng vẫn có thể
 * phải chỉnh MTU/API; thêm hàng FCS và `references`.
 */

import { Layers } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

const CODE = [
  '// 12 byte UTF-8 (giả định: không TLS)',
  'socket.write("Chào bạn!");',
  '',
  '// Frame 66 byte (chưa tính FCS 4 byte):',
  '//   14  Ethernet II (không VLAN)',
  '//   20  IPv4 (không tuỳ chọn)',
  '//   20  TCP (không tuỳ chọn)',
  '//   12  dữ liệu của bạn',
];

const PANELS: PanelSpec[] = [
  {
    id: 'code',
    kind: 'code',
    title: { vi: 'Bạn gửi 12 byte', en: 'You send 12 bytes' },
    file: 'app.js',
    x: 0,
    y: 0,
    w: 470,
    h: 244,
    lines: CODE,
  },
  {
    id: 'wire',
    kind: 'table',
    title: { vi: 'Byte trong frame (mô hình)', en: 'Bytes in the frame (model)' },
    hint: { vi: 'phong bì ngoài cùng được đọc trước · FCS ở đuôi', en: 'the outermost envelope is read first · FCS at the tail' },
    x: 0,
    y: 256,
    w: 470,
    h: 304,
    accent: '#38bdf8',
    columns: [
      { key: 'l', label: 'lớp', flex: 1 },
      { key: 'b', label: 'nội dung', flex: 1.4 },
    ],
  },
  {
    id: 'stack',
    kind: 'lanes',
    title: { vi: 'Bốn tầng thực dụng', en: 'The four practical layers' },
    hint: { vi: 'mỗi tầng chỉ đọc phong bì của mình', en: 'each layer reads only its own envelope' },
    x: 482,
    y: 0,
    w: 518,
    h: 330,
    accent: '#a78bfa',
    layout: 'rows',
    lanes: [
      { id: 'app', label: 'Ứng dụng', sub: { vi: 'HTTP · WebSocket', en: 'HTTP · WebSocket' }, accent: '#34d399' },
      { id: 'tcp', label: 'Giao vận', sub: { vi: 'TCP — tới đúng ứng dụng', en: 'TCP — to the right app' }, accent: '#38bdf8' },
      { id: 'ip', label: 'Mạng', sub: { vi: 'IP — tới đúng máy', en: 'IP — to the right machine' }, accent: '#f59e0b' },
      { id: 'eth', label: 'Liên kết', sub: { vi: 'Ethernet — tới máy kế bên', en: 'Ethernet — to the next device' }, accent: '#f472b6' },
    ],
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'Nhật ký', en: 'Log' },
    file: 'tcpdump',
    x: 482,
    y: 342,
    w: 518,
    h: 218,
    accent: '#34d399',
    maxLines: 5,
  },
];

type Tone = 'ok' | 'warn' | 'err' | 'muted' | 'info' | 'active';
const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const out = (label: string, tone: Tone = 'muted'): PanelOp => ({ p: 'out', op: 'push', item: { label, tone } });
const row = (id: string, l: string, b: string, tone: Tone): PanelOp => ({
  p: 'wire',
  op: 'push',
  item: { id, label: l, cells: [l, b], tone },
});
const wipeWire = (): PanelOp => ({ p: 'wire', op: 'clear' });
const lay = (lane: string, id: string, label: string, sub: string, tone: Tone): PanelOp => ({
  p: 'stack',
  op: 'push',
  lane,
  item: { id, label, sub, tone },
});
const wipeLane = (lane: string): PanelOp => ({ p: 'stack', op: 'clear', lane });

type Push = (id: string, title: I18nText, detail: I18nText, duration: number, ops: PanelOp[], extra?: Partial<SimStep>) => void;

function collector(): { steps: SimStep[]; push: Push } {
  const steps: SimStep[] = [];
  const push: Push = (id, title, detail, duration, ops, extra = {}) => {
    steps.push({ id, title, detail, kind: 'INTERNAL', duration, ops, ...extra });
  };
  return { steps, push };
}

/* ── A — ĐÓNG GÓI ĐI XUỐNG ───────────────────────────────────── */

function buildDown(): SimStep[] {
  const { steps, push } = collector();

  push(
    'data',
    { vi: 'Ứng dụng chỉ biết 12 byte của nó', en: 'The application knows only its 12 bytes' },
    {
      vi: '“Chào bạn!” là 12 BYTE khi mã hoá UTF-8 (dạng NFC): “à” chiếm 2 byte, “ạ” 3 byte, còn lại mỗi ký tự 1 byte. Mã của bạn đã chọn IP và cổng đích lúc kết nối (`connect`); từ đó mỗi lần `socket.write` chỉ đưa BYTE cho hệ điều hành rồi trả về — không có nghĩa dữ liệu đã tới, và một lần write không tương ứng một gói hay một lần read bên kia. Phần đóng gói, chọn đường, card mạng nằm ở tầng dưới — đó là cái lợi của PHÂN TẦNG. Cổng 443 trong ví dụ thường là HTTPS: thật ra 12 byte này sẽ nằm trong một bản ghi TLS đã mã hoá (TLS 1.3 với AES-GCM thêm ít nhất 22 byte — RFC 8446 §5.2); kịch bản CỐ Ý BỎ TLS để đếm byte cho dễ. Kịch bản dùng mô hình 4 tầng thực dụng của TCP/IP (RFC 1122); mô hình OSI 7 tầng trong giáo trình ánh xạ gần đúng: Ứng dụng ≈ OSI 5–7, Giao vận = 4, Mạng = 3, Liên kết ≈ 1–2. Tên gói ở mỗi tầng: TCP gọi là SEGMENT, IP gọi là PACKET (datagram), Ethernet gọi là FRAME. Một “tiêu đề” (header) là vài chục byte thông tin điều khiển gắn trước dữ liệu.',
      en: '“Chào bạn!” is 12 BYTES in UTF-8 (NFC form): “à” takes 2 bytes, “ạ” 3, every other character 1. Your code chose the destination IP and port when it connected (`connect`); after that each `socket.write` just hands BYTES to the OS and returns — it does not mean the data arrived, and one write does not equal one packet or one read on the other side. Packaging, routing and the network card live in the layers below — that is what LAYERING buys. Port 443 in the example is normally HTTPS: in reality these 12 bytes would sit inside an encrypted TLS record (TLS 1.3 with AES-GCM adds at least 22 bytes — RFC 8446 §5.2); the scenario DELIBERATELY OMITS TLS to keep the byte count simple. This scenario uses the practical 4-layer TCP/IP model (RFC 1122); the textbook 7-layer OSI model maps roughly: Application ≈ OSI 5–7, Transport = 4, Network = 3, Link ≈ 1–2. Unit names per layer: TCP calls it a SEGMENT, IP a PACKET (datagram), Ethernet a FRAME. A “header” is a few dozen bytes of control information placed before the data.',
    },
    2600,
    [
      lines([1, 2]),
      lay('app', 'a1', '"Chào bạn!"', '12 byte', 'ok'),
      row('w1', 'dữ liệu', '"Chào bạn!" · 12B UTF-8', 'ok'),
      out('ứng dụng: 12 byte (không TLS — giả định)', 'muted')
    ],
    { sfx: 'click' }
  );

  push(
    'tcp',
    { vi: 'TCP bọc lớp đầu: 20 byte để biết tới ỨNG DỤNG nào', en: 'TCP wraps first: 20 bytes to reach the right APPLICATION' },
    {
      vi: 'Tiêu đề TCP (TỐI THIỂU 20 byte; thực tế thường 32 byte vì có tuỳ chọn như timestamp) mang cổng nguồn và cổng đích — thứ phân biệt kết nối này với kết nối khác trên cùng máy. Nó còn mang số thứ tự (vị trí của BYTE đầu trong dòng), số xác nhận, cửa sổ nhận và checksum (phủ cả dữ liệu) — bộ máy PHÁT HIỆN mất/hỏng và TRUYỀN LẠI mà kịch bản “cửa sổ trượt” nói tới; nó không ngăn được mất gói, và kết nối vẫn có thể đứt. Để dễ đếm, kịch bản dùng 20 byte và giả định 12 byte đi trong MỘT segment (RFC 9293 §3.1).',
      en: 'The TCP header (at LEAST 20 bytes; usually 32 in practice because of options like timestamps) carries the source and destination ports — what distinguishes this connection from others on the same machine. It also carries the sequence number (position of the first BYTE in the stream), acknowledgement number, receive window and a checksum (covering the data) — the machinery that DETECTS loss/corruption and RETRANSMITS, from the “sliding window” scenario; it cannot prevent loss, and a connection can still break. For easy counting, the scenario uses 20 bytes and assumes the 12 bytes travel in ONE segment (RFC 9293 §3.1).',
    },
    3000,
    [
      lines([7]),
      lay('tcp', 't1', 'cổng 51000 → 443', 'seq · ack · cờ', 'info'),
      wipeWire(),
      row('w2', 'TCP', 'cổng 51000 → 443 · 20B', 'info'),
      row('w3', 'dữ liệu', '"Chào bạn!" · 12B', 'ok'),
      out('+20B TCP → tổng 32B', 'info'),
    ],
    { sfx: 'blip' }
  );

  push(
    'ip',
    { vi: 'IP bọc tiếp: 20 byte để biết tới MÁY nào', en: 'IP wraps next: 20 bytes to reach the right MACHINE' },
    {
      vi: 'Tiêu đề IPv4 (tối thiểu 20 byte; IPv6 cố định 40 byte) mang địa chỉ nguồn và đích, TTL, và trường “giao thức” cho biết bên trong là gì (6 = TCP, 17 = UDP — RFC 791 §3.1). Về NGUYÊN TẮC, router chỉ cần đọc phần IP — cả khối 32 byte bên trong là “hàng hoá”. Nhờ vậy UDP — và QUIC chạy trên UDP — dùng chung được tầng IP. (Thực tế có những thiết bị giữa đường — NAT, tường lửa, cân bằng tải — đọc cả cổng TCP/UDP; đây là lý do QUIC mã hoá gần hết tiêu đề của nó.)',
      en: 'The IPv4 header (at least 20 bytes; IPv6 is a fixed 40) carries source and destination addresses, the TTL, and a “protocol” field naming what is inside (6 = TCP, 17 = UDP — RFC 791 §3.1). In PRINCIPLE a router only needs the IP part — the 32 bytes inside are “cargo”. That is why UDP — and QUIC, which runs over UDP — can share the same IP layer. (In practice middleboxes — NAT, firewalls, load balancers — also read TCP/UDP ports; one reason QUIC encrypts most of its own header.)',
    },
    3000,
    [
      lines([6]),
      lay('ip', 'i1', '192.168.1.5 → 93.184.216.34', 'TTL 64', 'warn'),
      wipeWire(),
      row('w4', 'IP', '192.168.1.5 → 93.184… · 20B', 'warn'),
      row('w5', 'TCP', 'cổng 51000 → 443 · 20B', 'info'),
      row('w6', 'dữ liệu', '"Chào bạn!" · 12B', 'ok'),
      out('+20B IP → tổng 52B', 'warn'),
    ],
    { sfx: 'blip' }
  );

  push(
    'eth',
    { vi: 'Ethernet bọc ngoài cùng: 14 byte để tới máy KẾ BÊN', en: 'Ethernet wraps outermost: 14 bytes to reach the NEXT device' },
    {
      vi: 'Tiêu đề Ethernet II (14 byte: MAC đích 6 + MAC nguồn 6 + EtherType 2; không có thẻ VLAN 802.1Q +4 byte), cộng 4 byte FCS/CRC ở CUỐI frame. Theo RFC 894, phần dữ liệu của frame (ở đây là gói IP) tối thiểu 46, tối đa 1500 byte: gói IP 52 byte ≥ 46 nên không cần ĐỆM; gói ngắn hơn (ví dụ ACK trần 40 byte) sẽ được thêm byte 0 — phần đệm không thuộc gói IP. Tiêu đề mang MAC nguồn và đích — đích ở đây là ROUTER NHÀ, không phải máy chủ xa. Chỗ hay nhầm: địa chỉ IP đích là đích cuối, còn MAC chỉ là chặng kế tiếp; mỗi ROUTER dọc đường dựng frame mới với MAC mới (switch thì chỉ chuyển tiếp, không đổi MAC). Không phải chặng nào cũng là Ethernet (Wi-Fi, PPP, cáp quang của nhà mạng… có khung riêng). Địa chỉ IP đích thường giữ nguyên, dù router vẫn giảm TTL và tính lại checksum; NAT có thể đổi địa chỉ (xem kịch bản “Một gói tin ra Internet”), còn đường hầm/VPN bọc cả gói vào một gói IP khác.',
      en: 'The Ethernet II header (14 bytes: destination MAC 6 + source MAC 6 + EtherType 2; no 802.1Q VLAN tag, which would add 4), plus a 4-byte FCS/CRC at the END of the frame. Per RFC 894 the frame’s data field (here the IP packet) is 46 to 1500 bytes: the 52-byte IP packet is ≥ 46 so no PADDING is needed; a shorter one (say a bare 40-byte ACK) gets zero bytes appended — padding that is not part of the IP packet. The header carries source and destination MACs — the destination here is the HOME ROUTER, not the distant server. The usual confusion: the destination IP is the final target, while the MAC is only the next hop; every ROUTER on the way builds a new frame with new MACs (a switch merely forwards without changing MACs). Not every hop is Ethernet (Wi-Fi, PPP, carrier fibre… have their own framing). The destination IP normally stays the same, though routers decrement TTL and recompute the checksum; NAT may rewrite addresses (see “A packet to the Internet”), and tunnels/VPNs wrap the whole packet inside another IP packet.',
    },
    3200,
    [
      lines([5]),
      lay('eth', 'e1', 'MAC máy → MAC router', 'router dựng frame mới mỗi chặng', 'err'),
      wipeWire(),
      row('w7', 'Ethernet', 'MAC → MAC router · 14B', 'err'),
      row('w8', 'IP', '192.168.1.5 → 93.184… · 20B', 'warn'),
      row('w9', 'TCP', 'cổng 51000 → 443 · 20B', 'info'),
      row('wa', 'dữ liệu', '"Chào bạn!" · 12B', 'ok'),
      row('wb', 'FCS (đuôi)', 'CRC-32 · 4B · ngoài 66B', 'muted'),
      out('+14B Ethernet → 66B (chưa FCS) · có FCS: 70B', 'err'),
    ],
    {
      sfx: 'stream',
      teachingNote: {
        vi: 'Điểm chốt: IP ĐÍCH thường giữ nguyên suốt đường (trừ NAT/proxy/đường hầm), còn địa chỉ tầng liên kết (MAC) thuộc về từng chặng — mỗi router dựng khung mới.',
        en: 'The key point: the DESTINATION IP normally stays the whole way (barring NAT/proxies/tunnels), while the link-layer address (MAC) belongs to each hop — every router builds a new frame.',
      },
    }
  );

  push(
    'overhead',
    { vi: '12 byte dữ liệu, 54 byte tiêu đề — và đó là chuyện bình thường', en: '12 bytes of data, 54 of headers — and that is normal' },
    {
      vi: 'Tỉ lệ phụ thuộc VÙNG ĐẾM, nên ghi rõ mẫu số. (1) Tiêu đề + dữ liệu, chưa FCS: 54/66 ≈ 82%. (2) Cả frame có FCS 4 byte: 58/70 ≈ 83%. (3) Mọi thứ chiếm đường dây, thêm phần mở đầu 8 byte và khoảng nghỉ 12 byte: 78/90 ≈ 87%. Với tin nhắn ngắn tỉ lệ luôn tệ, nên gửi nhiều gói bé lãng phí — một lý do của thuật toán Nagle (RFC 896; RFC 9293 §3.7.4: giữ gói bé lại khi còn dữ liệu chưa được ACK — đổi lại thêm độ trễ, nên nhiều ứng dụng tắt bằng TCP_NODELAY) và của việc gộp nhiều thao tác vào một request. Với gói IP đầy 1500 byte (MTU Ethernet thường gặp): 1460 byte dữ liệu, tiêu đề 54/1514 ≈ 3,6% theo cách (1); 58/1518 ≈ 3,8% theo (2); 78/1538 ≈ 5,1% theo (3).',
      en: 'The ratio depends on WHAT YOU COUNT, so state the denominator. (1) Headers + data, no FCS: 54/66 ≈ 82%. (2) The whole frame with its 4-byte FCS: 58/70 ≈ 83%. (3) Everything occupying the wire, adding the 8-byte preamble and 12-byte inter-frame gap: 78/90 ≈ 87%. For short messages the ratio is always bad, so many tiny packets are wasteful — one reason for Nagle’s algorithm (RFC 896; RFC 9293 §3.7.4: hold back small segments while data is unacknowledged — at the cost of latency, which is why many applications disable it with TCP_NODELAY) and for batching operations into one request. With a full 1500-byte IP packet (the common Ethernet MTU): 1460 bytes of data, headers 54/1514 ≈ 3.6% by (1); 58/1518 ≈ 3.8% by (2); 78/1538 ≈ 5.1% by (3).',
    },
    3100,
    [out('54B / 66B ≈ 82% (chưa FCS) · trên dây ≈ 87%', 'err'), out('gói IP đầy 1500B → tiêu đề ≈ 3,6% (chưa FCS)', 'ok')],
    { sfx: 'buzz' }
  );

  return steps;
}

/* ── B — MỞ GÓI ĐI LÊN ───────────────────────────────────────── */

function buildUp(): SimStep[] {
  const { steps, push } = collector();

  push(
    'arrive',
    { vi: 'Bên nhận: mở phong bì theo thứ tự ngược lại', en: 'At the receiver: envelopes open in reverse order' },
    {
      vi: 'Frame tới card mạng của máy chủ (66 byte trong mô hình). Tầng liên kết kiểm CRC (FCS) — hỏng thì bỏ — và kiểm MAC đích: card nhận frame gửi đúng MAC của mình (unicast, như ví dụ này), cả frame BROADCAST (ff:ff:ff:ff:ff:ff, ví dụ ARP) và MULTICAST thuộc nhóm nó đã đăng ký; còn lại thì bỏ (trừ khi bật chế độ promiscuous để bắt gói). Nhận rồi thì bỏ tiêu đề Ethernet, đọc EtherType (0x0800 = IPv4) để đưa phần còn lại lên đúng giao thức. Mỗi tầng lột đúng phong bì của mình rồi chuyển tiếp, không đụng lớp sâu hơn. (Thực tế frame tới máy chủ là do router CUỐI dựng, với MAC của router đó.)',
      en: 'The frame reaches the server’s network card (66 bytes in the model). The link layer checks the CRC (FCS) — drop if corrupt — and the destination MAC: the card accepts frames addressed to its own MAC (unicast, as in this example), BROADCAST frames (ff:ff:ff:ff:ff:ff, e.g. ARP) and MULTICAST groups it has joined; others are dropped (unless promiscuous mode is on for capture). Once accepted it strips the Ethernet header and reads the EtherType (0x0800 = IPv4) to pass the rest to the right protocol. Each layer peels exactly its own envelope, never touching deeper ones. (In reality the frame arriving at the server was built by the LAST router, with that router’s MAC.)',
    },
    2800,
    [
      row('u1', 'Ethernet', 'FCS đúng · MAC khớp → bóc bỏ', 'err'),
      lay('eth', 'r1', 'nhận 66B', 'kiểm MAC đích', 'err'),
      out('bóc Ethernet · còn 52B', 'muted'),
    ],
    { sfx: 'click' }
  );

  push(
    'unip',
    { vi: 'Tầng IP: kiểm địa chỉ, kiểm tổng, rồi bóc tiếp', en: 'The IP layer: check the address, the checksum, then strip' },
    {
      vi: 'IP xác nhận địa chỉ đích là mình, kiểm checksum của TIÊU ĐỀ IPv4 (chỉ phủ tiêu đề; IPv6 bỏ hẳn trường này, dữ liệu do checksum của TCP/UDP lo), ghép lại nếu gói bị phân mảnh, rồi đọc trường “giao thức” để giao lên TCP hay UDP. IP không quan tâm nội dung — nó chỉ đọc nhãn trên phong bì của nó.',
      en: 'IP confirms the destination is itself, checks the IPv4 HEADER checksum (header only; IPv6 dropped this field, data is covered by the TCP/UDP checksum), reassembles fragments if any, then reads the “protocol” field to hand up to TCP or UDP. IP does not care about the content — it only reads the label on its own envelope.',
    },
    2900,
    [
      row('u2', 'IP', 'địa chỉ khớp · giao thức = TCP', 'warn'),
      lay('ip', 'r2', 'còn 52B', 'giao lên TCP', 'warn'),
      out('bóc IP · còn 32B · đưa cho TCP', 'muted'),
    ],
    { sfx: 'blip' }
  );

  push(
    'untcp',
    { vi: 'Tầng TCP: nhìn cổng đích để biết giao cho tiến trình nào', en: 'The TCP layer: the destination port picks the process' },
    {
      vi: 'TCP kiểm checksum, rồi dùng bộ bốn (IP nguồn, cổng nguồn, IP đích, cổng đích) để tìm đúng KẾT NỐI — cổng 443 chỉ là nơi tiến trình máy chủ lắng nghe. TCP dùng số thứ tự để xếp byte đúng chỗ trong dòng; nếu đoạn này tới sớm hơn đoạn trước đó thì nằm chờ trong bộ đệm. Xong mới đánh thức ứng dụng. Lưu ý TCP là DÒNG BYTE: ứng dụng có thể nhận 12 byte này gộp với dữ liệu khác hoặc chia làm nhiều lần read. (Với HTTPS thật, máy chủ còn phải giải mã bản ghi TLS trước khi thấy 12 byte — ví dụ này bỏ TLS.)',
      en: 'TCP checks the checksum, then uses the four-tuple (source IP, source port, destination IP, destination port) to find the right CONNECTION — port 443 is only where the server process listens. TCP uses sequence numbers to place bytes correctly in the stream; a segment arriving ahead of an earlier one waits in a buffer. Only then is the application woken. Note TCP is a BYTE STREAM: the application may receive these 12 bytes merged with other data or split across several reads. (With real HTTPS the server would also decrypt the TLS record before seeing the 12 bytes — this example omits TLS.)',
    },
    3000,
    [
      row('u3', 'TCP', 'cổng 443 → tiến trình nginx', 'info'),
      lay('tcp', 'r3', 'còn 32B', 'xếp theo seq', 'info'),
      out('bóc TCP · còn 12B · cổng 443', 'muted'),
    ],
    { sfx: 'blip' }
  );

  push(
    'app',
    { vi: 'Ứng dụng nhận lại đúng 12 byte đã gửi (qua một hay nhiều lần đọc)', en: 'The application gets back the same 12 bytes (in one read or several)' },
    {
      vi: 'Đúng nội dung, đúng thứ tự — nếu kết nối không bị đứt (đó là bảo đảm của TCP; không bảo đảm “ranh giới tin nhắn” — một lần read có thể trả ít hơn hoặc nhiều hơn 12 byte, muốn tách tin phải tự đặt độ dài hay ký tự phân cách). 54 byte tiêu đề đã xong nhiệm vụ và biến mất. Ứng dụng bên nhận cũng không biết gì về MAC, IP hay cổng — đối xứng với bên gửi.',
      en: 'Correct content, correct order — provided the connection does not break (TCP’s guarantee; it does not preserve “message boundaries” — one read may return fewer or more than 12 bytes, so to split messages you add a length or delimiter yourself). The 54 bytes of headers did their job and vanished. The receiving application knows nothing about MACs, IPs or ports either — symmetric with the sender.',
    },
    2900,
    [
      wipeWire(),
      row('u4', 'dữ liệu', '"Chào bạn!" · 12B', 'ok'),
      lay('app', 'r4', '"Chào bạn!"', 'đúng 12 byte ban đầu', 'ok'),
      out('ứng dụng nhận: "Chào bạn!"', 'ok'),
    ],
    { sfx: 'success' }
  );

  push(
    'swap',
    { vi: 'Giá trị thật của phân tầng: thay một tầng, các tầng khác gần như không đổi', en: 'Layering’s real payoff: replace one layer, the rest barely change' },
    {
      vi: 'Đổi cáp mạng sang Wi-Fi là thay tầng liên kết (802.11 có tiêu đề khác Ethernet) — TCP, IP và ứng dụng không đổi dòng nào. Đổi IPv4 sang IPv6 thì TCP gần như nguyên (chỉ phần tính checksum dùng địa chỉ dài hơn). Đó là lý do Internet sống được hơn bốn mươi năm (chuyển hẳn sang TCP/IP từ 1983) qua bao thế hệ phần cứng: mỗi tầng tiến hoá riêng, miễn giữ đúng giao diện với tầng kề. Nhưng “không đổi” là về NGUYÊN TẮC: thực tế vẫn có thể phải chỉnh MTU (PPPoE 1492, VPN nhỏ hơn nữa), cấu hình địa chỉ, và ứng dụng muốn dùng IPv6 phải dùng API/địa chỉ phù hợp (AF_INET6).',
      en: 'Swapping cable for Wi-Fi replaces the link layer (802.11 has a different header from Ethernet) — TCP, IP and the application change not one line. Move from IPv4 to IPv6 and TCP is almost untouched (only its checksum uses the longer addresses). This is how the Internet has lasted over forty years (the full switch to TCP/IP was in 1983) across generations of hardware: each layer evolves on its own, as long as it keeps its interface with the adjacent layers. But “unchanged” is IN PRINCIPLE: in practice you may still tune the MTU (PPPoE 1492, VPNs even less), address configuration, and an application that wants IPv6 must use the matching API/addresses (AF_INET6).',
    },
    3100,
    [
      wipeLane('eth'),
      lay('eth', 'r5', 'Wi-Fi thay Ethernet', 'ba tầng trên: thường không phải sửa', 'ok'),
      out('đổi Wi-Fi ↔ cáp · TCP/IP/app thường không đổi (có thể chỉnh MTU)', 'ok'),
    ],
    { sfx: 'lock' }
  );

  return steps;
}

export const osiLayersScenario: Scenario = {
  id: 'osi-layers',
  name: { vi: 'Chồng giao thức — mỗi tầng một lớp phong bì', en: 'The protocol stack — one envelope per layer' },
  tagline: {
    vi: 'Bạn gửi 12 byte, frame thành 66 byte (mô hình: IPv4/TCP không tuỳ chọn, không TLS, chưa tính FCS): 54 byte kia là ba lớp tiêu đề TCP, IP và Ethernet. Địa chỉ IP đích thường giữ nguyên suốt đường, còn địa chỉ MAC thuộc từng chặng router.',
    en: 'You send 12 bytes; the frame becomes 66 (model: IPv4/TCP without options, no TLS, FCS not counted). The other 54 are three header layers — TCP, IP and Ethernet. The destination IP normally survives the whole journey while the MAC belongs to each router hop.',
  },
  keywords: ['osi', 'tcp/ip', 'tang', 'tầng', 'layer', 'encapsulation', 'dong goi', 'đóng gói', 'tieu de', 'tiêu đề', 'header', 'payload', 'ethernet', 'fcs', 'mac', 'ip', 'tcp', 'segment', 'packet', 'frame', 'mtu', 'utf-8', 'nagle', 'rfc 894'],
  // Kịch bản dạng panel: mọi bước là INTERNAL — đặt tên đúng nghĩa thay cho "Internal work".
  flowLabels: {
    INTERNAL: { vi: 'Đóng / mở phong bì', en: 'Wrap / unwrap' },
  },
  icon: Layers,
  accent: '#a78bfa',
  group: 'network',
  lesson: {
    course: 'computer-networking',
    subject: 'NWC203c',
    code: '1.1',
    slug: 'nwc203c-1-1-phan-tang',
    title: { vi: 'Mạng, dịch vụ & mô hình phân tầng', en: 'Networks, services & the layered model' },
  },
  references: [
    {
      title: 'RFC 894 — A Standard for the Transmission of IP Datagrams over Ethernet Networks, 04/1984',
      url: 'https://www.rfc-editor.org/rfc/rfc894.html',
      kind: 'official',
      note: { vi: 'Frame Format: EtherType 0x0800; dữ liệu tối thiểu 46, tối đa 1500 byte; phần đệm không thuộc gói IP.', en: 'Frame Format: EtherType 0x0800; data field 46 to 1500 bytes; padding is not part of the IP packet.' },
    },
    {
      title: 'RFC 791 — Internet Protocol (IPv4), 09/1981',
      url: 'https://www.rfc-editor.org/rfc/rfc791.html',
      kind: 'official',
      note: { vi: '§3.1 tiêu đề IPv4 (20 byte khi không có tuỳ chọn), trường Protocol, TTL, checksum chỉ phủ tiêu đề.', en: '§3.1 the IPv4 header (20 bytes without options), Protocol field, TTL, header-only checksum.' },
    },
    {
      title: 'RFC 9293 — Transmission Control Protocol (TCP), 08/2022',
      url: 'https://www.rfc-editor.org/rfc/rfc9293.html#name-key-tcp-concepts',
      kind: 'official',
      note: { vi: '§2.2 TCP là dòng byte tin cậy, có thứ tự; §3.1 tiêu đề TCP (tối thiểu 20 byte); §3.7.4 thuật toán Nagle.', en: '§2.2 TCP is a reliable, in-order byte stream; §3.1 the TCP header (20 bytes minimum); §3.7.4 the Nagle algorithm.' },
    },
    {
      title: 'RFC 1122 — Requirements for Internet Hosts: Communication Layers, 10/1989',
      url: 'https://www.rfc-editor.org/rfc/rfc1122.html',
      kind: 'official',
      note: { vi: '§1.1.3 mô hình bốn tầng của Internet (ứng dụng, giao vận, Internet, liên kết).', en: '§1.1.3 the Internet’s four-layer model (application, transport, internet, link).' },
    },
    {
      title: 'RFC 8446 — TLS 1.3, 08/2018',
      url: 'https://www.rfc-editor.org/rfc/rfc8446.html#section-5.2',
      kind: 'official',
      note: { vi: '§5.2 bản ghi đã mã hoá: tiêu đề 5 byte + kiểu nội dung 1 byte + thẻ AEAD (16 byte với AES-GCM) — phần ví dụ cố ý bỏ qua.', en: '§5.2 the encrypted record: 5-byte header + 1-byte content type + AEAD tag (16 bytes with AES-GCM) — what the example deliberately omits.' },
    },
    {
      title: 'Cisco Press — Ethernet Switching: Ethernet Frames (7.1), Cisco Networking Academy',
      url: 'https://www.ciscopress.com/articles/article.asp?p=3089352&seqNum=4',
      kind: 'learn',
      note: { vi: '§7.1.4 và hình 7-4: vùng đếm frame từ MAC đích tới FCS (không tính preamble), FCS 4 byte, kích thước tối thiểu/tối đa.', en: '§7.1.4 and figure 7-4: the frame spans destination MAC to FCS (preamble excluded), 4-byte FCS, minimum/maximum size.' },
    },
  ],
  nodes: [],
  edges: [],
  panels: PANELS,
  options: [
    {
      id: 'view',
      label: { vi: 'Chiều nào', en: 'Which direction' },
      defaultValue: 'down',
      choices: [
        {
          value: 'down',
          label: 'Đóng gói đi xuống',
          fullLabel: '12 byte thành 66 byte',
          color: '#38bdf8',
          hint: { vi: 'tiêu đề ≈ 82% frame (chưa FCS)', en: 'headers ≈ 82% of the frame (no FCS)' },
        },
        {
          value: 'up',
          label: 'Mở gói đi lên',
          fullLabel: 'Bóc từng phong bì ở bên nhận',
          color: '#34d399',
          hint: { vi: 'đổi Wi-Fi, TCP thường không đổi', en: 'swap to Wi-Fi, TCP usually unchanged' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.view === 'up' ? buildUp() : buildDown()),
};
