/**
 * Mạng · NWC203c — chồng giao thức: mỗi tầng bọc thêm một lớp phong bì.
 *
 * Mô hình bảy tầng OSI thường bị dạy như một danh sách cần học thuộc, và học
 * thuộc xong thì vẫn không biết dùng để làm gì. Kịch bản này bỏ hẳn cách đó và
 * đi theo một câu hỏi cụ thể: khi bạn bấm gửi một tin nhắn 12 byte, thứ thật
 * sự chạy trên dây điện là bao nhiêu byte, và gồm những gì?
 *
 * Câu trả lời: 12 byte dữ liệu được bọc thêm ba lớp tiêu đề, thành 66 byte.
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
 */

import { Layers } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

const CODE = [
  '// Bạn gửi đúng 12 byte',
  'socket.write("Chào bạn!");',
  '',
  '// Trên dây điện thật sự chạy 66 byte:',
  '//   14  Ethernet',
  '//   20  IP',
  '//   20  TCP',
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
    title: { vi: 'Byte thật sự trên dây', en: 'The actual bytes on the wire' },
    hint: { vi: 'phong bì ngoài cùng được đọc trước', en: 'the outermost envelope is read first' },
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
      vi: 'Mã của bạn gọi `socket.write` và coi như xong. Nó không biết gì về cổng, IP hay card mạng — đó là cái lợi của PHÂN TẦNG. Kịch bản dùng mô hình 4 tầng thực dụng của TCP/IP (RFC 1122); mô hình OSI 7 tầng trong giáo trình ánh xạ gần đúng: Ứng dụng ≈ OSI 5–7, Giao vận = 4, Mạng = 3, Liên kết ≈ 1–2. Tên gói ở mỗi tầng: TCP gọi là SEGMENT, IP gọi là PACKET (datagram), Ethernet gọi là FRAME. Một “tiêu đề” (header) là vài chục byte thông tin điều khiển gắn trước dữ liệu.',
      en: 'Your code calls `socket.write` and considers itself done. It knows nothing about ports, IPs or the network card — that is what LAYERING buys. This scenario uses the practical 4-layer TCP/IP model (RFC 1122); the textbook 7-layer OSI model maps roughly: Application ≈ OSI 5–7, Transport = 4, Network = 3, Link ≈ 1–2. Unit names per layer: TCP calls it a SEGMENT, IP a PACKET (datagram), Ethernet a FRAME. A “header” is a few dozen bytes of control information placed before the data.',
    },
    2600,
    [
      lines([1, 2]),
      lay('app', 'a1', '"Chào bạn!"', '12 byte', 'ok'),
      row('w1', 'dữ liệu', '"Chào bạn!" · 12B', 'ok'),
      out('ứng dụng: 12 byte', 'muted')
    ],
    { sfx: 'click' }
  );

  push(
    'tcp',
    { vi: 'TCP bọc lớp đầu: 20 byte để biết tới ỨNG DỤNG nào', en: 'TCP wraps first: 20 bytes to reach the right APPLICATION' },
    {
      vi: 'Tiêu đề TCP (TỐI THIỂU 20 byte; thực tế thường 32 byte vì có tuỳ chọn như timestamp) mang cổng nguồn và cổng đích — thứ phân biệt kết nối này với kết nối khác trên cùng máy. Nó còn mang số thứ tự, số xác nhận, cửa sổ nhận và checksum (phủ cả dữ liệu) — bộ máy giữ thứ tự và chống mất mà kịch bản “cửa sổ trượt” nói tới. Để dễ đếm, kịch bản dùng 20 byte.',
      en: 'The TCP header (at LEAST 20 bytes; usually 32 in practice because of options like timestamps) carries the source and destination ports — what distinguishes this connection from others on the same machine. It also carries sequence and acknowledgement numbers, the receive window and a checksum (covering the data) — the ordering/loss machinery from the “sliding window” scenario. For easy counting, the scenario uses 20 bytes.',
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
      vi: 'Tiêu đề IPv4 (tối thiểu 20 byte; IPv6 cố định 40 byte) mang địa chỉ nguồn và đích, TTL, và trường “giao thức” cho biết bên trong là gì. Về NGUYÊN TẮC, router chỉ cần đọc phần IP — cả khối 32 byte bên trong là “hàng hoá”. Nhờ vậy UDP hay QUIC dùng chung được tầng IP. (Thực tế có những thiết bị giữa đường — NAT, tường lửa, cân bằng tải — đọc cả cổng TCP/UDP; đây là lý do QUIC mã hoá gần hết tiêu đề của nó.)',
      en: 'The IPv4 header (at least 20 bytes; IPv6 is a fixed 40) carries source and destination addresses, the TTL, and a “protocol” field naming what is inside. In PRINCIPLE a router only needs the IP part — the 32 bytes inside are “cargo”. That is why UDP or QUIC can share the same IP layer. (In practice middleboxes — NAT, firewalls, load balancers — also read TCP/UDP ports; one reason QUIC encrypts most of its own header.)',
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
      vi: 'Tiêu đề Ethernet (14 byte, cộng 4 byte FCS/CRC ở CUỐI frame) mang MAC nguồn và đích — đích ở đây là ROUTER NHÀ, không phải máy chủ xa. Chỗ hay nhầm: địa chỉ IP đích là đích cuối, còn MAC chỉ là chặng kế tiếp; mỗi ROUTER dọc đường dựng frame mới với MAC mới (switch thì chỉ chuyển tiếp, không đổi MAC). Địa chỉ IP đích thường giữ nguyên, dù router vẫn giảm TTL và tính lại checksum, còn NAT có thể đổi địa chỉ nguồn (xem kịch bản “Một gói tin ra Internet”).',
      en: 'The Ethernet header (14 bytes, plus a 4-byte FCS/CRC at the END of the frame) carries source and destination MACs — the destination here is the HOME ROUTER, not the distant server. The usual confusion: the destination IP is the final target, while the MAC is only the next hop; every ROUTER on the way builds a new frame with new MACs (a switch merely forwards without changing MACs). The destination IP normally stays the same, though routers decrement TTL and recompute the checksum, and NAT may rewrite the source (see “A packet to the Internet”).',
    },
    3200,
    [
      lines([5]),
      lay('eth', 'e1', 'MAC máy → MAC router', 'đổi mới ở mỗi chặng', 'err'),
      wipeWire(),
      row('w7', 'Ethernet', 'MAC → MAC router · 14B', 'err'),
      row('w8', 'IP', '192.168.1.5 → 93.184… · 20B', 'warn'),
      row('w9', 'TCP', 'cổng 51000 → 443 · 20B', 'info'),
      row('wa', 'dữ liệu', '"Chào bạn!" · 12B', 'ok'),
      out('+14B Ethernet → tổng 66B', 'err'),
    ],
    {
      sfx: 'stream',
      teachingNote: {
        vi: 'Điểm chốt: IP ĐÍCH giữ nguyên suốt đường (trừ NAT/proxy), MAC bị thay ở TỪNG chặng router.',
        en: 'The key point: the DESTINATION IP stays the whole way (barring NAT/proxies), the MAC is replaced at EVERY router hop.',
      },
    }
  );

  push(
    'overhead',
    { vi: '12 byte dữ liệu, 54 byte tiêu đề — và đó là chuyện bình thường', en: '12 bytes of data, 54 of headers — and that is normal' },
    {
      vi: 'Trong mô hình này tiêu đề chiếm 54/66 ≈ 82% (chưa tính 4 byte FCS, cùng phần mở đầu 8 byte và khoảng nghỉ 12 byte mà card mạng thêm trên dây; tính cả thì còn tệ hơn). Với tin nhắn ngắn tỉ lệ luôn tệ, nên gửi nhiều gói bé lãng phí — một lý do của thuật toán Nagle, và của việc gộp nhiều thao tác vào một request. Với gói IP đầy 1500 byte (MTU Ethernet thường gặp): 1460 byte dữ liệu, tiêu đề 54/1514 ≈ 3,6%.',
      en: 'In this model headers are 54/66 ≈ 82% (not counting the 4-byte FCS, nor the 8-byte preamble and 12-byte inter-frame gap the NIC adds on the wire; counting them is worse). For short messages the ratio is always bad, so many tiny packets are wasteful — one reason for Nagle’s algorithm and for batching operations into one request. With a full 1500-byte IP packet (the common Ethernet MTU): 1460 bytes of data, headers 54/1514 ≈ 3.6%.',
    },
    3100,
    [out('54B tiêu đề / 66B tổng = 82% chi phí bao bì', 'err'), out('gói đầy 1500B → tiêu đề chỉ 3,6%', 'ok')],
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
      vi: 'Frame tới card mạng của máy chủ (66 byte trong mô hình). Tầng liên kết kiểm CRC (FCS) — hỏng thì bỏ — và kiểm MAC đích có phải mình không; đúng thì bỏ tiêu đề Ethernet và đưa phần còn lại lên trên. Mỗi tầng lột đúng phong bì của mình rồi chuyển tiếp, không đụng lớp sâu hơn. (Thực tế frame tới máy chủ là do router CUỐI dựng, với MAC của router đó.)',
      en: 'The frame reaches the server’s network card (66 bytes in the model). The link layer checks the CRC (FCS) — drop if corrupt — and whether the destination MAC is its own; if so it strips the Ethernet header and passes the rest up. Each layer peels exactly its own envelope, never touching deeper ones. (In reality the frame arriving at the server was built by the LAST router, with that router’s MAC.)',
    },
    2800,
    [
      row('u1', 'Ethernet', 'MAC khớp → bóc bỏ', 'err'),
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
      vi: 'TCP kiểm checksum, rồi dùng bộ bốn (IP nguồn, cổng nguồn, IP đích, cổng đích) để tìm đúng KẾT NỐI — cổng 443 chỉ là nơi tiến trình máy chủ lắng nghe. TCP dùng số thứ tự để xếp byte đúng chỗ trong dòng; nếu đoạn này tới sớm hơn đoạn trước đó thì nằm chờ trong bộ đệm. Xong mới đánh thức ứng dụng. Lưu ý TCP là DÒNG BYTE: ứng dụng có thể nhận 12 byte này gộp với dữ liệu khác hoặc chia làm nhiều lần read.',
      en: 'TCP checks the checksum, then uses the four-tuple (source IP, source port, destination IP, destination port) to find the right CONNECTION — port 443 is only where the server process listens. TCP uses sequence numbers to place bytes correctly in the stream; a segment arriving ahead of an earlier one waits in a buffer. Only then is the application woken. Note TCP is a BYTE STREAM: the application may receive these 12 bytes merged with other data or split across several reads.',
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
    { vi: 'Ứng dụng nhận đúng 12 byte đã gửi', en: 'The application receives exactly the 12 bytes sent' },
    {
      vi: 'Đúng nội dung, đúng thứ tự (đó là bảo đảm của TCP; không bảo đảm “ranh giới tin nhắn” — muốn tách tin phải tự đặt độ dài hay ký tự phân cách). 54 byte tiêu đề đã xong nhiệm vụ và biến mất. Ứng dụng bên nhận cũng không biết gì về MAC, IP hay cổng — đối xứng với bên gửi.',
      en: 'Correct content, correct order (TCP’s guarantee; it does not preserve “message boundaries” — to split messages you add a length or delimiter yourself). The 54 bytes of headers did their job and vanished. The receiving application knows nothing about MACs, IPs or ports either — symmetric with the sender.',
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
    { vi: 'Giá trị thật của phân tầng: thay một tầng, các tầng khác không đổi', en: 'Layering’s real payoff: replace one layer, the rest stay put' },
    {
      vi: 'Đổi cáp mạng sang Wi-Fi là thay tầng liên kết (802.11 có tiêu đề khác Ethernet) — TCP, IP và ứng dụng không đổi dòng nào. Đổi IPv4 sang IPv6 thì TCP gần như nguyên (chỉ phần tính checksum dùng địa chỉ dài hơn). Đó là lý do Internet sống được hơn bốn mươi năm (chuyển hẳn sang TCP/IP từ 1983) qua bao thế hệ phần cứng: mỗi tầng tiến hoá riêng, miễn giữ đúng giao diện với tầng kề.',
      en: 'Swapping cable for Wi-Fi replaces the link layer (802.11 has a different header from Ethernet) — TCP, IP and the application change not one line. Move from IPv4 to IPv6 and TCP is almost untouched (only its checksum uses the longer addresses). This is how the Internet has lasted over forty years (the full switch to TCP/IP was in 1983) across generations of hardware: each layer evolves on its own, as long as it keeps its interface with the adjacent layers.',
    },
    3100,
    [
      wipeLane('eth'),
      lay('eth', 'r5', 'Wi-Fi thay Ethernet', 'ba tầng trên: 0 dòng sửa', 'ok'),
      out('đổi Wi-Fi ↔ cáp · TCP/IP/app không đổi', 'ok'),
    ],
    { sfx: 'lock' }
  );

  return steps;
}

export const osiLayersScenario: Scenario = {
  id: 'osi-layers',
  name: { vi: 'Chồng giao thức — mỗi tầng một lớp phong bì', en: 'The protocol stack — one envelope per layer' },
  tagline: {
    vi: 'Bạn gửi 12 byte, frame chạy 66 byte (mô hình, chưa tính FCS): 54 byte kia là ba lớp tiêu đề TCP, IP và Ethernet. Địa chỉ IP đích giữ nguyên suốt đường, còn địa chỉ MAC bị thay mới ở từng chặng router.',
    en: 'You send 12 bytes; the frame is 66 (model, FCS not counted). The other 54 are three header layers — TCP, IP and Ethernet. The destination IP survives the whole journey while the MAC is replaced at every router hop.',
  },
  keywords: ['osi', 'tcp/ip', 'tang', 'layer', 'encapsulation', 'dong goi', 'header', 'ethernet', 'mac', 'ip', 'tcp', 'segment', 'packet', 'frame', 'mtu'],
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
          hint: { vi: 'tiêu đề chiếm 82% gói', en: 'headers are 82% of the packet' },
        },
        {
          value: 'up',
          label: 'Mở gói đi lên',
          fullLabel: 'Bóc từng phong bì ở bên nhận',
          color: '#34d399',
          hint: { vi: 'đổi Wi-Fi, TCP không đổi dòng nào', en: 'swap to Wi-Fi, TCP unchanged' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.view === 'up' ? buildUp() : buildDown()),
};
