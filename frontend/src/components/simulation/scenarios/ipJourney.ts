/**
 * Mạng · NWC203c — một gói tin đi từ máy trong nhà ra Internet.
 *
 * Máy bạn mang địa chỉ 192.168.1.5. Địa chỉ đó KHÔNG tồn tại trên Internet —
 * hàng triệu ngôi nhà khác cũng đang dùng đúng con số ấy. Vậy mà gói tin vẫn
 * ra được tới máy chủ ở nửa vòng trái đất và quay về đúng máy bạn, giữa lúc
 * bốn thiết bị khác trong nhà cũng đang lướt web.
 *
 * Ba cơ chế xếp chồng lên nhau làm được chuyện đó:
 *
 *   ARP  — trong mạng nội bộ, muốn gửi được frame phải biết địa chỉ MAC, mà
 *          ta chỉ có IP. ARP là câu hỏi "ai đang giữ IP này?" hét lên cho cả
 *          mạng nghe.
 *   Định tuyến — router không biết đường tới đích, nó chỉ biết bước KẾ TIẾP.
 *          Không ai nắm bản đồ toàn cục cả.
 *   NAT  — router nhà viết lại địa chỉ nguồn thành IP công cộng của nó, và ghi
 *          vào bảng để biết đường trả lời về đúng máy nào.
 *
 * Hiểu NAT còn giải thích luôn vì sao máy trong nhà tự nhiên "được bảo vệ" khỏi
 * kết nối từ ngoài vào, và vì sao chơi game hay gọi video ngang hàng lại cần
 * những trò lách như UPnP hoặc máy chủ trung gian.
 */

import { Router } from 'lucide-react';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

const nodes = [
  { id: 'pc', label: 'Máy của bạn', kind: 'client' as const, x: 110, y: 300, sublabel: { vi: '192.168.1.5', en: '192.168.1.5' } },
  { id: 'gw', label: 'Router nhà', kind: 'edge' as const, x: 370, y: 300, sublabel: { vi: 'nội bộ .1 · công cộng 113.161.8.20', en: 'LAN .1 · WAN 113.161.8.20' } },
  { id: 'isp', label: 'Router ISP', kind: 'gateway' as const, x: 620, y: 180, sublabel: { vi: 'chỉ biết bước kế tiếp', en: 'knows only the next hop' } },
  { id: 'net', label: 'Xương sống Internet', kind: 'gateway' as const, x: 620, y: 430, sublabel: { vi: '12 chặng nữa', en: '12 more hops' } },
  { id: 'srv', label: 'Máy chủ', kind: 'server' as const, x: 890, y: 300, sublabel: { vi: '93.184.216.34:443', en: '93.184.216.34:443' } },
];

const edges = [
  { id: 'e_pc_gw', from: 'pc', to: 'gw' },
  { id: 'e_gw_isp', from: 'gw', to: 'isp' },
  { id: 'e_isp_net', from: 'isp', to: 'net' },
  { id: 'e_net_srv', from: 'net', to: 'srv' },
  { id: 'e_gw_srv', from: 'gw', to: 'srv', ghost: true },
];

type Push = (step: Partial<SimStep> & { id: string; title: I18nText; detail: I18nText; duration: number }) => void;

function collector(): { steps: SimStep[]; push: Push } {
  const steps: SimStep[] = [];
  const push: Push = (s) => {
    steps.push({ kind: 'INTERNAL', ...s } as SimStep);
  };
  return { steps, push };
}

/* ── A — ARP VÀ ĐỊNH TUYẾN ───────────────────────────────────── */

function buildRoute(): SimStep[] {
  const { steps, push } = collector();

  push({
    id: 'decide',
    title: { vi: 'Câu hỏi đầu tiên: đích có nằm cùng mạng với tôi không', en: 'First question: is the destination on my own network' },
    detail: {
      vi: 'Vài từ trước: ĐỊA CHỈ IP (IPv4) là 32 bit viết thành 4 số 0–255; “/24” (mặt nạ 255.255.255.0) nghĩa là 24 bit đầu là phần MẠNG, 8 bit cuối là phần MÁY — nên 192.168.1.0/24 gồm 192.168.1.0–192.168.1.255. CỔNG MẶC ĐỊNH (default gateway) là router nhận mọi gói đi ra ngoài mạng. Máy lấy IP đích 93.184.216.34 so với mạng của mình qua mặt nạ: khác mạng ⇒ không gửi thẳng được, phải đưa cho cổng mặc định (router nhà). Bảng định tuyến của máy cá nhân thường chỉ có vậy: mạng nội bộ + một tuyến mặc định (có thể thêm VPN, Docker…).',
      en: 'Some vocabulary first: an IP ADDRESS (IPv4) is 32 bits written as four numbers 0–255; “/24” (mask 255.255.255.0) means the first 24 bits are the NETWORK part and the last 8 the HOST part — so 192.168.1.0/24 covers 192.168.1.0–192.168.1.255. The DEFAULT GATEWAY is the router that takes every packet leaving the network. The machine compares the destination 93.184.216.34 with its own network through the mask: different network ⇒ cannot send directly, hand it to the default gateway (the home router). A personal machine’s routing table is usually just that: the local network + one default route (maybe plus VPN, Docker…).',
    },
    duration: 2800,
    at: 'pc',
    nodeStates: { pc: 'active' },
    sfx: 'click',
    log: { vi: '93.184.216.34 không thuộc 192.168.1.0/24 → gửi cho gateway', en: '93.184.216.34 not in 192.168.1.0/24 → send to the gateway' },
  });

  push({
    id: 'arp',
    title: { vi: 'Nhưng biết IP router vẫn chưa gửi được — cần MAC', en: 'Knowing the router’s IP is not enough — a MAC is required' },
    detail: {
      vi: 'Ở tầng liên kết, Ethernet/Wi-Fi chuyển FRAME theo địa chỉ MAC (48 bit, gắn với card mạng), không theo IP. Máy biết router là 192.168.1.1 nhưng cần MAC của nó. Trước hết nó tra BỘ NHỚ ĐỆM ARP; chưa có mới phát tán hỏi cả mạng: “ai giữ 192.168.1.1?” (ARP — RFC 826), và máy giữ IP đó trả lời riêng. Kết quả được nhớ một thời gian nên không phải gói nào cũng hỏi lại. (IPv6 không dùng ARP mà dùng Neighbor Discovery.)',
      en: 'At the link layer, Ethernet/Wi-Fi forwards FRAMES by MAC address (48 bits, tied to the network card), not by IP. The machine knows the router is 192.168.1.1 but needs its MAC. It first checks its ARP CACHE; only on a miss does it broadcast “who has 192.168.1.1?” (ARP — RFC 826), and the owner of that IP replies directly. The answer is cached for a while, so not every packet asks again. (IPv6 uses Neighbor Discovery instead of ARP.)',
    },
    duration: 3000,
    edge: 'e_pc_gw',
    kind: 'QUERY',
    nodeStates: { gw: 'processing' },
    packetLabel: 'ARP: ai giữ .1?',
    sfx: 'blip',
    log: { vi: 'ARP broadcast → router trả lời MAC a4:2b:8c:...', en: 'ARP broadcast → router replies MAC a4:2b:8c:…' },
    teachingNote: {
      vi: 'Nhấn: ARP KHÔNG có xác thực — máy thường chấp nhận câu trả lời, kể cả câu trả lời không ai hỏi (gratuitous ARP), và câu sau có thể ghi đè câu trước. Đó là lý do ARP spoofing làm được trong cùng mạng LAN; phòng thủ: Dynamic ARP Inspection trên switch, mã hoá đầu-cuối (TLS) để kẻ đứng giữa không đọc/sửa được.',
      en: 'Stress: ARP has NO authentication — hosts typically accept replies, even unsolicited ones (gratuitous ARP), and a later reply can overwrite an earlier one. That is why ARP spoofing works inside a LAN; defences: Dynamic ARP Inspection on switches, end-to-end encryption (TLS) so a man in the middle cannot read/alter traffic.',
    },
  });

  push({
    id: 'hop',
    title: { vi: 'Router không biết đường tới đích — chỉ biết bước kế tiếp', en: 'The router does not know the route — only the next hop' },
    detail: {
      vi: 'Điều gây bất ngờ về Internet: không thiết bị nào nắm bản đồ TỪNG ĐƯỜNG đi. Router nhà chỉ biết “không phải của tôi thì đẩy sang ISP”. Router ISP và xương sống có bảng định tuyến lớn (học qua BGP giữa các nhà mạng), tra TIỀN TỐ dài nhất khớp với IP đích rồi chọn chặng kế tiếp theo chính sách — không nhất thiết là đường “gần” nhất về địa lý. Cứ thế từng chặng, mỗi chặng chỉ quyết định bước tiếp theo. (14 chặng trên hình là con số minh hoạ.)',
      en: 'The surprising thing about the Internet: no device holds a map of the WHOLE path. The home router only knows “not mine → push to the ISP”. ISP and backbone routers hold large routing tables (learned via BGP between networks), match the LONGEST prefix for the destination and pick the next hop by policy — not necessarily the geographically “closest”. Hop by hop, each one decides only the next step. (The 14 hops shown are illustrative.)',
    },
    duration: 3100,
    edge: 'e_gw_isp',
    kind: 'GET',
    nodeStates: { gw: 'success', isp: 'processing' },
    packetLabel: 'chặng 1',
    sfx: 'swoosh',
    log: { vi: 'traceroute: 14 chặng · không ai biết trọn đường đi', en: 'traceroute: 14 hops · nobody knows the full path' },
  });

  push({
    id: 'ttl',
    title: { vi: 'TTL giảm mỗi chặng — lưới an toàn chống vòng lặp', en: 'TTL drops at each hop — the anti-loop safety net' },
    detail: {
      vi: 'Vì mỗi router quyết định độc lập, cấu hình sai có thể khiến gói chạy vòng. Nên mỗi gói IPv4 mang trường TTL (IPv6 gọi là Hop Limit), mỗi router giảm 1; về 0 thì gói bị bỏ và router THƯỜNG gửi thông báo ICMP “Time Exceeded” về nguồn (có router không gửi, hoặc bị tường lửa chặn — khi đó traceroute hiện “* * *”). traceroute lợi dụng chính cơ chế này: gửi gói TTL=1, 2, 3… để từng router lộ diện. Giá trị TTL ban đầu tuỳ hệ điều hành (Linux/macOS thường 64, Windows 128).',
      en: 'Because each router decides independently, a misconfiguration can make packets loop. So every IPv4 packet carries a TTL field (IPv6 calls it Hop Limit), decremented by each router; at zero the packet is dropped and the router USUALLY sends an ICMP “Time Exceeded” back to the source (some do not, or a firewall blocks it — traceroute then shows “* * *”). traceroute exploits exactly this: send TTL=1, 2, 3… so each router reveals itself. The initial TTL depends on the OS (Linux/macOS usually 64, Windows 128).',
    },
    duration: 3000,
    edge: 'e_isp_net',
    kind: 'GET',
    nodeStates: { isp: 'success', net: 'processing' },
    packetLabel: 'TTL 62',
    sfx: 'blip',
    log: { vi: 'TTL 64 → 63 → 62 … về 0 thì vứt gói', en: 'TTL 64 → 63 → 62 … dropped at zero' },
  });

  push({
    id: 'arrive',
    title: { vi: 'Tới máy chủ sau 14 chặng và khoảng 180ms', en: 'Arrives at the server after 14 hops and about 180ms' },
    detail: {
      vi: 'Không chặng nào biết toàn bộ hành trình, vậy mà gói vẫn tới. Con số 14 chặng / 180ms chỉ là minh hoạ — thực tế tuỳ vị trí máy chủ, nhà mạng, CDN. Gói ĐI và gói VỀ không bắt buộc cùng một đường (định tuyến bất đối xứng), và đường có thể đổi giữa chừng khi một liên kết hỏng. IP là “nỗ lực tốt nhất”: gói có thể mất, trùng hoặc đến sai thứ tự — TCP ở tầng trên lo phần đó.',
      en: 'No hop knows the whole journey, yet the packet arrives. 14 hops / 180ms are illustrative — the real figures depend on server location, carriers, CDN. Outbound and return packets need not share a path (asymmetric routing), and the path can change mid-flow when a link fails. IP is “best effort”: packets can be lost, duplicated or reordered — TCP above handles that.',
    },
    duration: 3000,
    edge: 'e_net_srv',
    kind: 'GET',
    nodeStates: { net: 'success', srv: 'success' },
    packetLabel: 'tới nơi',
    latencyMs: 180,
    sfx: 'success',
    log: { vi: '14 chặng · 180ms · đường về có thể khác đường đi', en: '14 hops · 180ms · the return path may differ' },
  });

  return steps;
}

/* ── B — NAT ─────────────────────────────────────────────────── */

function buildNat(): SimStep[] {
  const { steps, push } = collector();

  push({
    id: 'private',
    title: { vi: 'Địa chỉ 192.168.1.5 không tồn tại trên Internet', en: 'The address 192.168.1.5 does not exist on the Internet' },
    detail: {
      vi: '192.168.0.0/16 là một trong ba dải địa chỉ RIÊNG theo RFC 1918 (cùng 10.0.0.0/8 và 172.16.0.0/12), dành cho mạng nội bộ; Internet công cộng không định tuyến chúng (nhà mạng lọc bỏ). Hàng triệu nhà dùng cùng con số này cùng lúc mà không xung đột vì chúng không bao giờ ra ngoài. Nếu gói cứ thế ra ngoài với địa chỉ nguồn đó, máy chủ không có đường trả lời về.',
      en: '192.168.0.0/16 is one of the three PRIVATE ranges in RFC 1918 (with 10.0.0.0/8 and 172.16.0.0/12), reserved for internal networks; the public Internet does not route them (carriers filter them). Millions of homes use the same numbers at once without conflict because they never leave. If a packet went out with that source, the server would have no route back.',
    },
    duration: 2800,
    at: 'pc',
    nodeStates: { pc: 'active' },
    packetLabel: 'src 192.168.1.5:51000',
    sfx: 'click',
    log: { vi: '192.168.x.x là địa chỉ riêng · Internet không định tuyến', en: '192.168.x.x is private · the Internet will not route it' },
  });

  push({
    id: 'rewrite',
    title: { vi: 'Router viết lại địa chỉ nguồn — và ghi sổ', en: 'The router rewrites the source — and takes a note' },
    detail: {
      vi: 'Router thay địa chỉ nguồn thành IP công cộng của nó và (nếu cần) đổi cổng nguồn — kiểu NAT này gọi đúng là NAPT/PAT (RFC 3022). Ví dụ đổi sang 40001; nhiều router giữ nguyên cổng gốc nếu còn trống. Nó ghi vào bảng NAT: “40001 ⇄ 192.168.1.5:51000 (tới 93.184.216.34:443, TCP)”. Dòng này có hạn — hết lưu lượng một lúc là bị xoá. Lưu ý: nhiều nhà mạng (cả ở Việt Nam) còn đặt thêm một lớp NAT nữa ở phía họ (CGNAT, dải 100.64.0.0/10 — RFC 6598), nên “IP công cộng” trên router nhà chưa chắc là IP thật ra Internet.',
      en: 'The router replaces the source with its public IP and (if needed) changes the source port — properly called NAPT/PAT (RFC 3022). Say it becomes 40001; many routers keep the original port when free. It records in the NAT table: “40001 ⇄ 192.168.1.5:51000 (to 93.184.216.34:443, TCP)”. The entry expires after idle time. Note: many carriers (including in Vietnam) add another NAT layer on their side (CGNAT, range 100.64.0.0/10 — RFC 6598), so the “public IP” on the home router may not be the address the Internet sees.',
    },
    duration: 3100,
    edge: 'e_pc_gw',
    kind: 'PUT',
    nodeStates: { gw: 'processing' },
    packetLabel: 'src 113.161.8.20:40001',
    sfx: 'swoosh',
    log: { vi: 'NAT: 40001 ⇄ 192.168.1.5:51000', en: 'NAT: 40001 ⇄ 192.168.1.5:51000' },
  });

  push({
    id: 'many',
    title: { vi: 'Bốn thiết bị, một IP công cộng, phân biệt bằng cổng', en: 'Four devices, one public IP, told apart by port' },
    detail: {
      vi: 'Điện thoại lấy cổng 40002, tivi 40003, máy tính bảng 40004. Với máy chủ bên ngoài, cả nhà bạn là MỘT địa chỉ mở nhiều kết nối. Cổng là số 16 bit (0–65535), nên mỗi IP công cộng có cỡ vài chục nghìn cổng cho mỗi giao thức; NAT còn có thể dùng lại cùng một cổng cho các ĐÍCH khác nhau, nên giới hạn thực tế tuỳ cách router cài đặt. Cơ chế này giúp IPv4 trụ được qua thời kỳ cạn địa chỉ; IPv6 có đủ địa chỉ nên thường không cần NAT.',
      en: 'The phone takes port 40002, the TV 40003, the tablet 40004. To an outside server your whole home is ONE address with many connections. Ports are 16-bit (0–65535), so each public IP has tens of thousands of ports per protocol; a NAT can also reuse the same port for DIFFERENT destinations, so the practical limit depends on the router’s implementation. This is how IPv4 survived address exhaustion; IPv6 has enough addresses and usually needs no NAT.',
    },
    duration: 3100,
    edge: 'e_gw_srv',
    kind: 'GET',
    nodeStates: { gw: 'active', srv: 'processing' },
    packetLabel: '4 máy · 1 IP',
    sfx: 'stream',
    log: { vi: 'điện thoại 40002 · tivi 40003 · máy tính bảng 40004', en: 'phone 40002 · TV 40003 · tablet 40004' },
  });

  push({
    id: 'back',
    title: { vi: 'Trả lời về: tra bảng rồi viết ngược lại', en: 'The reply comes back: look it up and rewrite in reverse' },
    detail: {
      vi: 'Máy chủ trả lời tới 113.161.8.20:40001, vì đó là địa chỉ duy nhất nó từng thấy. Router tra bảng NAT, thấy 40001 thuộc về 192.168.1.5:51000, viết lại địa chỉ đích rồi chuyển vào trong nhà. Máy bạn nhận được gói và chẳng biết gì về việc địa chỉ đã bị đổi hai lần.',
      en: 'The server replies to 113.161.8.20:40001, the only address it ever saw. The router consults the NAT table, finds 40001 maps to 192.168.1.5:51000, rewrites the destination and forwards it inside. Your machine receives the packet with no idea its address was rewritten twice.',
    },
    duration: 3000,
    edge: 'e_gw_srv',
    reverse: true,
    kind: 'RESPONSE',
    nodeStates: { srv: 'success', pc: 'success' },
    packetLabel: 'dst → 192.168.1.5',
    sfx: 'ping',
    log: { vi: 'tra bảng NAT → viết lại đích → giao đúng máy', en: 'NAT lookup → rewrite destination → delivered correctly' },
  });

  push({
    id: 'inbound',
    title: { vi: 'Nhưng chiều ngược lại thì không đi được', en: 'But the reverse direction cannot get through' },
    detail: {
      vi: 'Ai đó trên Internet gửi tới 113.161.8.20:40001 mà không khớp dòng NAT nào (bạn chưa mở kết nối ra tới họ) ⇒ router không biết giao cho máy nào và vứt gói. Vì thế máy trong nhà thường không bị gọi thẳng từ ngoài — nhưng đó là TÁC DỤNG PHỤ, không phải tường lửa: chuyển tiếp cổng, UPnP, IPv6 (không NAT) hoặc phần mềm độc hại tự mở kết nối ra đều vượt qua được. Router nhà thường có thêm tường lửa trạng thái thật sự.',
      en: 'Someone on the Internet sends to 113.161.8.20:40001 without a matching NAT entry (you never opened a connection to them) ⇒ the router does not know which machine to deliver to and drops it. So home machines are usually not reachable from outside — but that is a SIDE EFFECT, not a firewall: port forwarding, UPnP, IPv6 (no NAT) or malware opening outbound connections all get past it. Home routers usually add a real stateful firewall.',
    },
    duration: 3100,
    edge: 'e_gw_srv',
    reverse: true,
    kind: 'ERROR',
    nodeStates: { gw: 'error' },
    packetLabel: 'không khớp bảng',
    sfx: 'error',
    log: { vi: 'không có dòng NAT khớp → vứt gói', en: 'no matching NAT entry → packet dropped' },
    teachingNote: {
      vi: 'Nhấn: NAT bảo vệ như một tác dụng phụ, KHÔNG phải tường lửa. Đừng dựa vào nó làm lớp an ninh duy nhất.',
      en: 'Stress: NAT protects as a side effect, it is NOT a firewall. Never rely on it as your only security layer.',
    },
  });

  push({
    id: 'p2p',
    title: { vi: 'Và đây là lý do gọi video ngang hàng lại khó đến thế', en: 'And this is why peer-to-peer video calls are so hard' },
    detail: {
      vi: 'Hai máy cùng nằm sau NAT thì không bên nào chủ động gọi được bên kia — cả hai đều chỉ mở được kết nối ĐI RA. Nên mới sinh ra STUN để mỗi bên tự biết IP công cộng của mình, kỹ thuật đục lỗ để hai bên cùng gửi ra một lúc và tạo dòng NAT cho nhau, và TURN làm máy chủ trung chuyển khi mọi cách đều thất bại. Chuyển tiếp cổng hay UPnP cũng là những cách khoét một lỗ cố định trên bảng NAT.',
      en: 'With both machines behind NAT neither can initiate to the other — each can only open OUTBOUND connections. Hence STUN, so each side learns its own public address; hole punching, where both send out simultaneously to create NAT entries for each other; and TURN, a relay server for when everything else fails. Port forwarding and UPnP are likewise ways of punching a permanent hole in the NAT table.',
    },
    duration: 3200,
    at: 'gw',
    nodeStates: { gw: 'active' },
    sfx: 'lock',
    log: { vi: 'STUN · đục lỗ · TURN — đều để lách NAT', en: 'STUN · hole punching · TURN — all to work around NAT' },
  });

  return steps;
}

export const ipJourneyScenario: Scenario = {
  id: 'ip-journey',
  name: { vi: 'Một gói tin ra Internet — ARP, định tuyến và NAT', en: 'A packet to the Internet — ARP, routing and NAT' },
  tagline: {
    vi: 'Máy bạn mang địa chỉ 192.168.1.5 — con số mà hàng triệu nhà khác cũng đang dùng và Internet từ chối định tuyến. Vậy mà gói tin vẫn ra tới nơi và về đúng máy, giữa lúc bốn thiết bị khác cùng lướt web.',
    en: 'Your machine is 192.168.1.5 — a number millions of other homes also use and the Internet refuses to route. Yet the packet still arrives and returns to the right device, while four others browse alongside it.',
  },
  keywords: ['ip', 'ipv4', 'subnet', 'mask', 'gateway', 'arp', 'mac', 'routing', 'dinh tuyen', 'ttl', 'traceroute', 'nat', 'cgnat', 'rfc 1918', 'stun', 'turn'],
  flowLabels: {
    QUERY: { vi: 'Hỏi ARP (tìm MAC)', en: 'ARP request (find MAC)' },
    GET: { vi: 'Gói IP đi ra', en: 'Outbound IP packet' },
    PUT: { vi: 'NAT viết lại địa chỉ', en: 'NAT address rewrite' },
    RESPONSE: { vi: 'Gói trả lời về', en: 'Reply packet' },
    ERROR: { vi: 'Bị vứt (không khớp NAT)', en: 'Dropped (no NAT match)' },
    INTERNAL: { vi: 'Quyết định trong máy/router', en: 'Decision inside host/router' },
  },
  icon: Router,
  accent: '#f59e0b',
  group: 'network',
  lesson: {
    course: 'computer-networking',
    subject: 'NWC203c',
    code: '5.1',
    slug: 'nwc203c-5-1-ip-subnet',
    title: { vi: 'Địa chỉ IP & subnet mask', en: 'IP addresses & subnet masks' },
  },
  nodes,
  edges,
  options: [
    {
      id: 'view',
      label: { vi: 'Cơ chế nào', en: 'Which mechanism' },
      defaultValue: 'route',
      choices: [
        {
          value: 'route',
          label: 'ARP & định tuyến',
          fullLabel: 'Không ai nắm bản đồ toàn cục',
          color: '#38bdf8',
          hint: { vi: 'mỗi router chỉ biết bước kế tiếp', en: 'each router knows only the next hop' },
        },
        {
          value: 'nat',
          label: 'NAT',
          fullLabel: 'Bốn thiết bị, một IP công cộng',
          color: '#f59e0b',
          hint: { vi: 'vì sao gọi video ngang hàng khó', en: 'why p2p video calls are hard' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.view === 'nat' ? buildNat() : buildRoute()),
};
