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
 * Hiểu NAT còn giải thích luôn vì sao kết nối từ ngoài vào thường không tới
 * được máy trong nhà (tác dụng phụ, KHÔNG phải tường lửa), và vì sao chơi game
 * hay gọi video ngang hàng lại cần ICE/STUN/TURN, UPnP hoặc máy chủ trung gian.
 *
 * Đợt 2 (21/12/2026, mục 48 + 61): nhãn gói khớp CHẶNG — trước NAT (máy →
 * router) là địa chỉ riêng, sau NAT (router → Internet) là địa chỉ công cộng;
 * chiều về: chặng Internet → router mang đích công cộng, chỉ chặng router →
 * máy mới mang đích riêng (tách thêm bước 'lan' và 'deliver'). Bảng định tuyến
 * là bảng MẪU + khớp tiền tố dài nhất; ARP: phạm vi broadcast, proxy ARP, trùng
 * IP; 180 ms là độ trễ MỘT CHIỀU minh hoạ; STUN/ICE/TURN/UPnP ghi đúng điều
 * kiện (RFC 8489/8445/8656); thêm `references`.
 */

import { Router } from 'lucide-react';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

const nodes = [
  { id: 'pc', label: 'Máy của bạn', kind: 'client' as const, x: 110, y: 300, sublabel: { vi: '192.168.1.5', en: '192.168.1.5' } },
  { id: 'gw', label: 'Router nhà', kind: 'edge' as const, x: 370, y: 300, sublabel: { vi: 'nội bộ .1 · công cộng 113.161.8.20', en: 'LAN .1 · WAN 113.161.8.20' } },
  { id: 'isp', label: 'Router ISP', kind: 'gateway' as const, x: 620, y: 180, sublabel: { vi: 'chỉ biết bước kế tiếp', en: 'knows only the next hop' } },
  { id: 'net', label: 'Xương sống Internet', kind: 'gateway' as const, x: 620, y: 430, sublabel: { vi: 'minh hoạ: ~12 chặng nữa', en: 'illustrative: ~12 more hops' } },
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
      vi: 'Vài từ trước: ĐỊA CHỈ IP (IPv4) là 32 bit viết thành 4 số 0–255; “/24” (mặt nạ 255.255.255.0) nghĩa là 24 bit đầu là phần MẠNG, 8 bit cuối là phần MÁY — nên 192.168.1.0/24 gồm 192.168.1.0–192.168.1.255. CỔNG MẶC ĐỊNH (default gateway) là router nhận mọi gói đi ra ngoài mạng. Ví dụ dùng bảng định tuyến MẪU, giản lược còn hai dòng: 192.168.1.0/24 nối trực tiếp qua giao diện LAN, và tuyến mặc định 0.0.0.0/0 qua 192.168.1.1. Máy chọn dòng bằng KHỚP TIỀN TỐ DÀI NHẤT (longest-prefix match): đích nằm trong /24 thì dòng /24 thắng; không dòng nào cụ thể hơn khớp thì rơi vào tuyến mặc định /0. 93.184.216.34 không thuộc 192.168.1.0/24 ⇒ không gửi thẳng được, phải đưa cho cổng mặc định (router nhà). “Mọi đích ngoài mạng nhà đều qua gateway” chỉ đúng với bảng mẫu này: máy thật có thể có thêm tuyến cụ thể (VPN, Docker, mạng ảo) hoặc định tuyến theo chính sách. Xem bảng thật: `ip route` (Linux), `route print` (Windows), `netstat -rn` (macOS).',
      en: 'Some vocabulary first: an IP ADDRESS (IPv4) is 32 bits written as four numbers 0–255; “/24” (mask 255.255.255.0) means the first 24 bits are the NETWORK part and the last 8 the HOST part — so 192.168.1.0/24 covers 192.168.1.0–192.168.1.255. The DEFAULT GATEWAY is the router that takes every packet leaving the network. The example uses a SAMPLE routing table, simplified to two rows: 192.168.1.0/24 directly on the LAN interface, and the default route 0.0.0.0/0 via 192.168.1.1. The host picks a row by LONGEST-PREFIX MATCH: a destination inside the /24 matches the /24 row; when no more specific row matches it falls through to the /0 default route. 93.184.216.34 is not in 192.168.1.0/24 ⇒ it cannot be sent directly and goes to the default gateway (the home router). “Every destination outside the home goes via the gateway” holds only for this sample table: real hosts may have extra specific routes (VPN, Docker, virtual networks) or policy routing. See the real table: `ip route` (Linux), `route print` (Windows), `netstat -rn` (macOS).',
    },
    duration: 2800,
    at: 'pc',
    nodeStates: { pc: 'active' },
    sfx: 'click',
    log: { vi: 'bảng mẫu: 192.168.1.0/24 trực tiếp · 0.0.0.0/0 → 192.168.1.1 ⇒ gửi cho gateway', en: 'sample table: 192.168.1.0/24 direct · 0.0.0.0/0 → 192.168.1.1 ⇒ send to the gateway' },
  });

  push({
    id: 'arp',
    title: { vi: 'Nhưng biết IP router vẫn chưa gửi được — cần MAC', en: 'Knowing the router’s IP is not enough — a MAC is required' },
    detail: {
      vi: 'Ở tầng liên kết, Ethernet/Wi-Fi chuyển FRAME theo địa chỉ MAC (48 bit, gắn với card mạng), không theo IP. Máy biết router là 192.168.1.1 nhưng cần MAC của nó. Trước hết nó tra BỘ NHỚ ĐỆM ARP; chưa có mới PHÁT TÁN (broadcast) câu hỏi “ai giữ 192.168.1.1?” (ARP — RFC 826). Broadcast chỉ lan trong MIỀN QUẢNG BÁ cục bộ (cùng LAN/VLAN) — router không chuyển nó ra ngoài. Bình thường chỉ máy giữ IP đó trả lời thẳng (unicast). Ngoại lệ: PROXY ARP (một router trả lời THAY cho địa chỉ ở mạng khác) và TRÙNG IP (hai máy cùng trả lời — xung đột địa chỉ). Câu trả lời được nhớ một thời gian (thời hạn tuỳ hệ điều hành) nên không phải gói nào cũng hỏi lại. ARP dùng cho nhiều loại mạng, phổ biến nhất là Ethernet/Wi-Fi; IPv6 không dùng ARP mà dùng Neighbor Discovery.',
      en: 'At the link layer, Ethernet/Wi-Fi forwards FRAMES by MAC address (48 bits, tied to the network card), not by IP. The machine knows the router is 192.168.1.1 but needs its MAC. It first checks its ARP CACHE; only on a miss does it BROADCAST “who has 192.168.1.1?” (ARP — RFC 826). The broadcast stays inside the local BROADCAST DOMAIN (the same LAN/VLAN) — routers do not forward it. Normally only the owner of that IP replies directly (unicast). Exceptions: PROXY ARP (a router answers ON BEHALF of an address on another network) and DUPLICATE IPs (two hosts answer — an address conflict). The answer is cached for a while (the lifetime depends on the OS), so not every packet asks again. ARP serves several link types, most commonly Ethernet/Wi-Fi; IPv6 uses Neighbor Discovery instead of ARP.',
    },
    duration: 3000,
    edge: 'e_pc_gw',
    kind: 'QUERY',
    nodeStates: { gw: 'processing' },
    packetLabel: 'ARP: ai giữ .1?',
    sfx: 'blip',
    log: { vi: 'ARP broadcast → router trả lời MAC a4:2b:8c:...', en: 'ARP broadcast → router replies MAC a4:2b:8c:…' },
    teachingNote: {
      vi: 'Nhấn: ARP KHÔNG có xác thực — máy thường chấp nhận câu trả lời, kể cả câu trả lời không ai hỏi (gratuitous ARP), và câu sau có thể ghi đè câu trước (cách xử lý cụ thể tuỳ hệ điều hành). Đó là lý do ARP spoofing làm được trong cùng mạng LAN; phòng thủ: Dynamic ARP Inspection trên switch, mã hoá đầu-cuối (TLS) để kẻ đứng giữa không đọc/sửa được.',
      en: 'Stress: ARP has NO authentication — hosts typically accept replies, even unsolicited ones (gratuitous ARP), and a later reply can overwrite an earlier one (exact handling depends on the OS). That is why ARP spoofing works inside a LAN; defences: Dynamic ARP Inspection on switches, end-to-end encryption (TLS) so a man in the middle cannot read/alter traffic.',
    },
  });

  push({
    id: 'hop',
    title: { vi: 'Router không biết đường tới đích — chỉ biết bước kế tiếp', en: 'The router does not know the route — only the next hop' },
    detail: {
      vi: 'Điều gây bất ngờ về Internet: không thiết bị nào nắm bản đồ TỪNG ĐƯỜNG đi. Router nhà chỉ biết “không phải của tôi thì đẩy sang ISP”. Router ISP và xương sống có bảng định tuyến lớn (học qua BGP giữa các nhà mạng), tra TIỀN TỐ dài nhất khớp với IP đích rồi chọn chặng kế tiếp theo chính sách — không nhất thiết là đường “gần” nhất về địa lý. Bảng dùng để tra TỪNG GÓI gọi là bảng chuyển tiếp (FIB); nó được dựng từ tri thức định tuyến (RIB) mà các giao thức như BGP, OSPF trao đổi (RFC 1812 §5.2.4.3 mô tả cách chọn chặng kế tiếp). Cứ thế từng chặng, mỗi chặng chỉ quyết định bước tiếp theo. (14 chặng trên hình là con số minh hoạ.)',
      en: 'The surprising thing about the Internet: no device holds a map of the WHOLE path. The home router only knows “not mine → push to the ISP”. ISP and backbone routers hold large routing tables (learned via BGP between networks), match the LONGEST prefix for the destination and pick the next hop by policy — not necessarily the geographically “closest”. The table consulted for EACH PACKET is the forwarding table (FIB); it is built from routing knowledge (the RIB) exchanged by protocols such as BGP and OSPF (RFC 1812 §5.2.4.3 describes next-hop selection). Hop by hop, each one decides only the next step. (The 14 hops shown are illustrative.)',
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
      vi: 'Vì mỗi router quyết định độc lập, cấu hình sai có thể khiến gói chạy vòng. Nên mỗi gói IPv4 mang trường TTL (IPv6 gọi là Hop Limit), mỗi router giảm 1; về 0 thì gói bị bỏ và router THƯỜNG gửi thông báo ICMP “Time Exceeded” về nguồn (RFC 1812 §5.3.1 yêu cầu gửi, nhưng thông báo có thể bị giới hạn tốc độ, bị tường lửa chặn hoặc mất dọc đường — khi đó traceroute hiện “* * *”). traceroute lợi dụng chính cơ chế này: gửi gói TTL=1, 2, 3… và ghi lại ĐỊA CHỈ IP đã gửi Time Exceeded; tên hiện ra (nếu có) là tra ngược DNS, không phải router tự khai. Đường đi và đường về có thể khác nhau, nên kết quả mỗi lần chạy có thể khác. Giá trị TTL ban đầu tuỳ hệ điều hành (Linux/macOS thường 64, Windows 128).',
      en: 'Because each router decides independently, a misconfiguration can make packets loop. So every IPv4 packet carries a TTL field (IPv6 calls it Hop Limit), decremented by each router; at zero the packet is dropped and the router USUALLY sends an ICMP “Time Exceeded” back to the source (RFC 1812 §5.3.1 requires it, but the message may be rate-limited, blocked by a firewall or lost on the way — traceroute then shows “* * *”). traceroute exploits exactly this: send TTL=1, 2, 3… and record the IP ADDRESS that sent each Time Exceeded; any name shown is a reverse DNS lookup, not the router announcing itself. Outbound and return paths may differ, so results can vary between runs. The initial TTL depends on the OS (Linux/macOS usually 64, Windows 128).',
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
    title: { vi: 'Tới máy chủ sau 14 chặng và khoảng 180ms (minh hoạ)', en: 'Arrives at the server after 14 hops and about 180ms (illustrative)' },
    detail: {
      vi: 'Không chặng nào biết toàn bộ hành trình, vậy mà gói vẫn tới. Con số 14 chặng / 180ms chỉ là minh hoạ — thực tế tuỳ vị trí máy chủ, nhà mạng, CDN. 180ms ở đây là độ trễ MỘT CHIỀU (máy → máy chủ); `ping` và traceroute báo RTT, tức thời gian đi + về. Gói ĐI và gói VỀ không bắt buộc cùng một đường (định tuyến bất đối xứng), và đường có thể đổi giữa chừng khi một liên kết hỏng. IP là “nỗ lực tốt nhất”: gói có thể mất, trùng hoặc đến sai thứ tự — TCP ở tầng trên lo phần đó.',
      en: 'No hop knows the whole journey, yet the packet arrives. 14 hops / 180ms are illustrative — the real figures depend on server location, carriers, CDN. 180ms here is the ONE-WAY delay (machine → server); `ping` and traceroute report RTT, the there-and-back time. Outbound and return packets need not share a path (asymmetric routing), and the path can change mid-flow when a link fails. IP is “best effort”: packets can be lost, duplicated or reordered — TCP above handles that.',
    },
    duration: 3000,
    edge: 'e_net_srv',
    kind: 'GET',
    nodeStates: { net: 'success', srv: 'success' },
    packetLabel: 'tới nơi',
    latencyMs: 180,
    sfx: 'success',
    log: { vi: 'minh hoạ: 14 chặng · 180ms một chiều · đường về có thể khác đường đi', en: 'illustrative: 14 hops · 180ms one-way · the return path may differ' },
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
      vi: 'Vài từ trước: địa chỉ CÔNG CỘNG là địa chỉ duy nhất toàn cầu do nhà mạng cấp; địa chỉ RIÊNG chỉ có nghĩa trong một mạng nội bộ; CỔNG (port) là số 16 bit phân biệt các kết nối/ứng dụng trên cùng một IP. 192.168.0.0/16 là một trong ba dải địa chỉ RIÊNG theo RFC 1918 §3 (cùng 10.0.0.0/8 và 172.16.0.0/12). Cũng §3: thông tin định tuyến của dải riêng không được quảng bá ra ngoài, gói mang địa chỉ riêng KHÔNG NÊN được chuyển qua liên kết giữa các tổ chức, và nhà mạng được kỳ vọng lọc bỏ — nên trên Internet công cộng chúng không có tuyến. Hàng triệu nhà dùng cùng con số này cùng lúc mà không xung đột vì chúng chỉ có nghĩa bên trong. Nếu gói cứ thế ra ngoài với nguồn 192.168.1.5, nhiều khả năng nó bị lọc; kể cả lọt tới máy chủ, gói trả lời tới 192.168.1.5 không có tuyến công khai nào dẫn về nhà bạn.',
      en: 'Some vocabulary first: a PUBLIC address is globally unique and assigned by a carrier; a PRIVATE address only has meaning inside one internal network; a PORT is a 16-bit number telling connections/applications apart on the same IP. 192.168.0.0/16 is one of the three PRIVATE ranges in RFC 1918 §3 (with 10.0.0.0/8 and 172.16.0.0/12). Also §3: routing information about private ranges is not propagated outside, packets with private addresses SHOULD NOT be forwarded across inter-enterprise links, and carriers are expected to filter them — so on the public Internet they have no route. Millions of homes use the same numbers at once without conflict because they only mean something inside. If a packet went out with source 192.168.1.5 it would most likely be filtered; even if it reached the server, a reply to 192.168.1.5 has no public route back to your home.',
    },
    duration: 2800,
    at: 'pc',
    nodeStates: { pc: 'active' },
    packetLabel: 'src 192.168.1.5:51000',
    sfx: 'click',
    log: { vi: '192.168.x.x là địa chỉ riêng (RFC 1918) · Internet công cộng không có tuyến tới', en: '192.168.x.x is private (RFC 1918) · no route on the public Internet' },
  });

  push({
    id: 'lan',
    title: { vi: 'Chặng trong nhà: gói tới router với địa chỉ RIÊNG', en: 'Inside the home: the packet reaches the router with its PRIVATE address' },
    detail: {
      vi: 'TRƯỚC khi dịch: gói TCP rời máy với nguồn 192.168.1.5:51000 và đích 93.184.216.34:443 (cổng nguồn 51000 do hệ điều hành chọn tạm cho kết nối này). Trên chặng máy → router, địa chỉ vẫn là địa chỉ riêng — router chưa đụng vào. Việc dịch xảy ra khi router chuyển gói ra phía Internet (bước sau).',
      en: 'BEFORE translation: the TCP packet leaves the machine with source 192.168.1.5:51000 and destination 93.184.216.34:443 (source port 51000 is an ephemeral port the OS picked for this connection). On the machine → router leg the address is still the private one — the router has not touched it yet. Translation happens when the router forwards the packet towards the Internet (next step).',
    },
    duration: 2800,
    edge: 'e_pc_gw',
    kind: 'GET',
    nodeStates: { pc: 'active', gw: 'processing' },
    packetLabel: 'src 192.168.1.5:51000',
    sfx: 'swoosh',
    log: { vi: 'trước NAT: 192.168.1.5:51000 → 93.184.216.34:443', en: 'before NAT: 192.168.1.5:51000 → 93.184.216.34:443' },
  });

  push({
    id: 'rewrite',
    title: { vi: 'Router viết lại địa chỉ nguồn — và ghi sổ', en: 'The router rewrites the source — and takes a note' },
    detail: {
      vi: 'Router thay địa chỉ nguồn thành IP công cộng của nó và (nếu cần) đổi cổng nguồn — kiểu NAT này gọi đúng là NAPT/PAT (RFC 3022). TRƯỚC: 192.168.1.5:51000 → 93.184.216.34:443 · SAU (chặng router → Internet): 113.161.8.20:40001 → 93.184.216.34:443 — đích không đổi. Ví dụ cổng đổi sang 40001; nhiều router giữ nguyên cổng gốc nếu còn trống. Nó ghi vào bảng NAT một dòng: “TCP 113.161.8.20:40001 ⇄ 192.168.1.5:51000 (tới 93.184.216.34:443)”. Dòng này có hạn — hết lưu lượng một lúc là bị xoá. Cách chọn cổng, và việc một dòng dùng chung cho mọi đích hay chỉ cho đúng đích này (ánh xạ “độc lập điểm cuối” / “phụ thuộc điểm cuối”), tuỳ router — RFC 4787 §4 mô tả các kiểu đó. Lưu ý: nhiều nhà mạng (cả ở Việt Nam) còn đặt thêm một lớp NAT nữa ở phía họ (CGNAT, dải 100.64.0.0/10 — RFC 6598), nên “IP công cộng” trên router nhà chưa chắc là IP thật ra Internet.',
      en: 'The router replaces the source with its public IP and (if needed) changes the source port — properly called NAPT/PAT (RFC 3022). BEFORE: 192.168.1.5:51000 → 93.184.216.34:443 · AFTER (router → Internet leg): 113.161.8.20:40001 → 93.184.216.34:443 — the destination is unchanged. Say the port becomes 40001; many routers keep the original port when free. It records one NAT-table entry: “TCP 113.161.8.20:40001 ⇄ 192.168.1.5:51000 (to 93.184.216.34:443)”. The entry expires after idle time. How ports are chosen, and whether one entry serves every destination or only this one (“endpoint-independent” / “endpoint-dependent” mapping), depends on the router — RFC 4787 §4 describes these behaviours. Note: many carriers (including in Vietnam) add another NAT layer on their side (CGNAT, range 100.64.0.0/10 — RFC 6598), so the “public IP” on the home router may not be the address the Internet sees.',
    },
    duration: 3100,
    edge: 'e_gw_srv',
    kind: 'PUT',
    nodeStates: { gw: 'active', srv: 'processing' },
    packetLabel: 'src 113.161.8.20:40001',
    sfx: 'swoosh',
    log: { vi: 'sau NAT: 113.161.8.20:40001 → 93.184.216.34:443 · bảng: 40001 ⇄ 192.168.1.5:51000', en: 'after NAT: 113.161.8.20:40001 → 93.184.216.34:443 · table: 40001 ⇄ 192.168.1.5:51000' },
  });

  push({
    id: 'many',
    title: { vi: 'Bốn thiết bị, một IP công cộng, phân biệt bằng cổng', en: 'Four devices, one public IP, told apart by port' },
    detail: {
      vi: 'Điện thoại lấy cổng 40002, tivi 40003, máy tính bảng 40004. Với máy chủ bên ngoài, cả nhà bạn là MỘT địa chỉ mở nhiều kết nối. Cổng là số 16 bit (0–65535), nên mỗi IP công cộng có cỡ vài chục nghìn cổng cho mỗi giao thức; NAT còn có thể dùng lại cùng một cổng cho các ĐÍCH khác nhau, và bộ nhớ bảng NAT, thời gian giữ dòng cũng là giới hạn — nên số kết nối đồng thời thực tế tuỳ giao thức, đích và cách router cài đặt, không chỉ do con số 16 bit. Cơ chế này giúp IPv4 trụ được qua thời kỳ cạn địa chỉ; IPv6 có đủ địa chỉ nên thường không cần NAT.',
      en: 'The phone takes port 40002, the TV 40003, the tablet 40004. To an outside server your whole home is ONE address with many connections. Ports are 16-bit (0–65535), so each public IP has tens of thousands of ports per protocol; a NAT can also reuse the same port for DIFFERENT destinations, and NAT-table memory and entry timeouts also limit it — so the practical number of simultaneous connections depends on protocol, destinations and the router’s implementation, not on the 16-bit figure alone. This is how IPv4 survived address exhaustion; IPv6 has enough addresses and usually needs no NAT.',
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
      vi: 'TRƯỚC khi dịch ngược (chặng Internet → router): máy chủ trả lời tới 113.161.8.20:40001, vì đó là địa chỉ duy nhất nó từng thấy — địa chỉ riêng 192.168.1.5 KHÔNG xuất hiện ở chặng này. Router tra bảng NAT, thấy dòng TCP 40001 ứng với 192.168.1.5:51000, và gói đến từ đúng 93.184.216.34:443 như lúc ghi sổ.',
      en: 'BEFORE reverse translation (Internet → router leg): the server replies to 113.161.8.20:40001, the only address it ever saw — the private 192.168.1.5 does NOT appear on this leg. The router looks up its NAT table, finds the TCP entry 40001 ↔ 192.168.1.5:51000, and the packet comes from 93.184.216.34:443 just as recorded.',
    },
    duration: 3000,
    edge: 'e_gw_srv',
    reverse: true,
    kind: 'RESPONSE',
    nodeStates: { srv: 'success', gw: 'processing' },
    packetLabel: 'dst 113.161.8.20:40001',
    sfx: 'ping',
    log: { vi: 'trước dịch ngược: 93.184.216.34:443 → 113.161.8.20:40001 · tra bảng NAT', en: 'before reverse translation: 93.184.216.34:443 → 113.161.8.20:40001 · NAT lookup' },
  });

  push({
    id: 'deliver',
    title: { vi: 'Dịch ngược xong: chặng trong nhà mang lại địa chỉ riêng', en: 'Translated back: the home leg carries the private address again' },
    detail: {
      vi: 'SAU khi dịch ngược (chặng router → máy): router viết lại ĐÍCH thành 192.168.1.5:51000 (và tính lại checksum) rồi chuyển vào trong nhà. Máy bạn nhận gói như thể nói chuyện thẳng với máy chủ, không biết địa chỉ đã được dịch ở chiều đi (nguồn) và chiều về (đích). Một kết nối có HAI cách nhìn: trong nhà 192.168.1.5:51000 ⇄ 93.184.216.34:443, ngoài Internet 113.161.8.20:40001 ⇄ 93.184.216.34:443.',
      en: 'AFTER reverse translation (router → machine leg): the router rewrites the DESTINATION to 192.168.1.5:51000 (and recomputes the checksum) and forwards it inside. Your machine receives the packet as if talking to the server directly, unaware the address was translated on the way out (source) and on the way back (destination). One connection, TWO views: inside 192.168.1.5:51000 ⇄ 93.184.216.34:443, on the Internet 113.161.8.20:40001 ⇄ 93.184.216.34:443.',
    },
    duration: 2800,
    edge: 'e_pc_gw',
    reverse: true,
    kind: 'RESPONSE',
    nodeStates: { gw: 'success', pc: 'success' },
    packetLabel: 'dst 192.168.1.5:51000',
    sfx: 'success',
    log: { vi: 'sau dịch ngược: → 192.168.1.5:51000 · giao đúng máy', en: 'after reverse translation: → 192.168.1.5:51000 · delivered to the right machine' },
  });

  push({
    id: 'inbound',
    title: { vi: 'Nhưng chiều ngược lại thì không đi được', en: 'But the reverse direction cannot get through' },
    detail: {
      vi: 'Ai đó trên Internet gửi tới 113.161.8.20:40001 mà không khớp dòng NAT nào (bạn chưa mở kết nối ra tới họ) ⇒ router không biết giao cho máy nào và vứt gói. Vì thế máy trong nhà thường không bị gọi thẳng từ ngoài — nhưng đó là TÁC DỤNG PHỤ, không phải tường lửa: chuyển tiếp cổng, UPnP, IPv6 (không NAT) hoặc phần mềm độc hại tự mở kết nối ra đều vượt qua được. Gói không khớp bị bỏ hay không còn tuỳ kiểu lọc của NAT (RFC 4787 §5) và quy tắc của router — NAT không thay thế tường lửa; router nhà thường có thêm tường lửa trạng thái thật sự.',
      en: 'Someone on the Internet sends to 113.161.8.20:40001 without a matching NAT entry (you never opened a connection to them) ⇒ the router does not know which machine to deliver to and drops it. So home machines are usually not reachable from outside — but that is a SIDE EFFECT, not a firewall: port forwarding, UPnP, IPv6 (no NAT) or malware opening outbound connections all get past it. Whether a non-matching packet is dropped also depends on the NAT’s filtering behaviour (RFC 4787 §5) and the router’s rules — NAT does not replace a firewall; home routers usually add a real stateful firewall.',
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
      vi: 'Hai máy cùng nằm sau NAT thì thường không bên nào gọi thẳng được bên kia — gói mở đầu từ ngoài không khớp dòng NAT nào. Mọi cách lách đều CÓ ĐIỀU KIỆN. STUN (RFC 8489) chỉ cho mỗi bên biết địa chỉ:cổng mà NAT đã gán cho kết nối TỚI MÁY CHỦ STUN — không bảo đảm bên kia gửi tới đó được. ICE (RFC 8445, dùng trong WebRTC) gom mọi ứng viên (địa chỉ nội bộ, địa chỉ STUN thấy, địa chỉ chuyển tiếp TURN), thử kết nối từng cặp — hai bên cùng gửi ra để tạo dòng NAT cho nhau (“đục lỗ”) — rồi chọn cặp chạy được. Đục lỗ hay thất bại khi NAT ánh xạ phụ thuộc điểm cuối (hay gọi là “symmetric NAT”) hoặc có CGNAT; khi đó TURN (RFC 8656) chuyển tiếp toàn bộ dữ liệu — chạy được miễn tới được máy chủ TURN, đổi lại tốn băng thông và thêm độ trễ. Chuyển tiếp cổng (cấu hình tay) hay UPnP/PCP (ứng dụng xin router mở cổng) tạo dòng NAT cho kết nối từ ngoài vào — nhưng chỉ khi router cho phép, ánh xạ có thể có thời hạn, và vô dụng nếu nhà mạng còn một lớp CGNAT phía trên.',
      en: 'With both machines behind NAT neither can usually reach the other directly — an initiating packet from outside matches no NAT entry. Every workaround is CONDITIONAL. STUN (RFC 8489) only tells each side the address:port its NAT assigned for the connection TO THE STUN SERVER — it does not guarantee the peer can send there. ICE (RFC 8445, used by WebRTC) gathers every candidate (local address, the STUN-observed address, a TURN relay address), runs connectivity checks on each pair — both sides sending out to create NAT entries for each other (“hole punching”) — and picks a pair that works. Hole punching often fails with endpoint-dependent mapping (the so-called “symmetric NAT”) or behind CGNAT; then TURN (RFC 8656) relays all the data — it works as long as the TURN server is reachable, at the cost of bandwidth and added delay. Port forwarding (manual) or UPnP/PCP (an application asks the router to open a port) creates a NAT entry for inbound connections — but only if the router allows it, the mapping may expire, and it is useless if the carrier adds a CGNAT layer above.',
    },
    duration: 3200,
    at: 'gw',
    nodeStates: { gw: 'active' },
    sfx: 'lock',
    log: { vi: 'STUN thấy ánh xạ · ICE thử từng cặp · TURN chuyển tiếp — không cách nào chắc chắn 100%', en: 'STUN sees the mapping · ICE checks each pair · TURN relays — none is guaranteed' },
  });

  return steps;
}

export const ipJourneyScenario: Scenario = {
  id: 'ip-journey',
  name: { vi: 'Một gói tin ra Internet — ARP, định tuyến và NAT', en: 'A packet to the Internet — ARP, routing and NAT' },
  tagline: {
    vi: 'Máy bạn mang địa chỉ 192.168.1.5 — con số mà hàng triệu nhà khác cũng đang dùng và Internet công cộng không định tuyến (RFC 1918). Vậy mà gói tin vẫn ra tới nơi và về đúng máy, giữa lúc bốn thiết bị khác cùng lướt web.',
    en: 'Your machine is 192.168.1.5 — a number millions of other homes also use and the public Internet does not route (RFC 1918). Yet the packet still arrives and returns to the right device, while four others browse alongside it.',
  },
  keywords: ['ip', 'ipv4', 'subnet', 'mask', 'mat na', 'mặt nạ', 'gateway', 'arp', 'mac', 'routing', 'dinh tuyen', 'định tuyến', 'longest prefix', 'ttl', 'traceroute', 'icmp', 'nat', 'napt', 'cgnat', 'rfc 1918', 'dia chi rieng', 'địa chỉ riêng', 'stun', 'turn', 'ice', 'upnp', 'webrtc'],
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
  references: [
    {
      title: 'RFC 1918 — Address Allocation for Private Internets, 02/1996',
      url: 'https://www.rfc-editor.org/rfc/rfc1918.html#section-3',
      kind: 'official',
      note: { vi: '§3: ba dải riêng (10/8, 172.16/12, 192.168/16); không quảng bá tuyến, gói địa chỉ riêng không nên chuyển qua liên kết giữa các tổ chức.', en: '§3: the three private blocks (10/8, 172.16/12, 192.168/16); routes not propagated, private-address packets should not cross inter-enterprise links.' },
    },
    {
      title: 'RFC 826 — An Ethernet Address Resolution Protocol, 11/1982',
      url: 'https://www.rfc-editor.org/rfc/rfc826.html',
      kind: 'official',
      note: { vi: 'Đặc tả ARP: hỏi broadcast, trả lời, bộ nhớ đệm.', en: 'The ARP spec: broadcast request, reply, cache.' },
    },
    {
      title: 'RFC 1812 — Requirements for IP Version 4 Routers, 06/1995',
      url: 'https://www.rfc-editor.org/rfc/rfc1812.html',
      kind: 'official',
      note: { vi: '§5.2.4.3 chọn chặng kế tiếp (Longest Match); §5.3.1 giảm TTL, TTL về 0 ⇒ ICMP Time Exceeded.', en: '§5.2.4.3 next-hop selection (Longest Match); §5.3.1 TTL decrement, TTL zero ⇒ ICMP Time Exceeded.' },
    },
    {
      title: 'RFC 792 — Internet Control Message Protocol, 09/1981',
      url: 'https://www.rfc-editor.org/rfc/rfc792.html',
      kind: 'official',
      note: { vi: 'Thông báo Time Exceeded mà traceroute dựa vào.', en: 'The Time Exceeded message traceroute relies on.' },
    },
    {
      title: 'RFC 3022 — Traditional IP Network Address Translator (Traditional NAT), 01/2001',
      url: 'https://www.rfc-editor.org/rfc/rfc3022.html',
      kind: 'official',
      note: { vi: 'Basic NAT và NAPT (dịch cả cổng).', en: 'Basic NAT and NAPT (port translation).' },
    },
    {
      title: 'RFC 4787 — NAT Behavioral Requirements for Unicast UDP, 01/2007',
      url: 'https://www.rfc-editor.org/rfc/rfc4787.html',
      kind: 'official',
      note: { vi: '§4.1 kiểu ánh xạ (độc lập / phụ thuộc điểm cuối), §4.2 cấp cổng (giữ cổng hay đổi), §5 kiểu lọc. Viết cho UDP; NAT cho TCP có yêu cầu tương tự ở RFC 5382.', en: '§4.1 mapping behaviour (endpoint-independent / dependent), §4.2 port assignment (preservation or not), §5 filtering. Written for UDP; TCP NAT has similar requirements in RFC 5382.' },
    },
    {
      title: 'RFC 6598 — IANA-Reserved IPv4 Prefix for Shared Address Space, 04/2012',
      url: 'https://www.rfc-editor.org/rfc/rfc6598.html',
      kind: 'official',
      note: { vi: 'Dải 100.64.0.0/10 cho CGNAT của nhà mạng.', en: 'The 100.64.0.0/10 range for carrier-grade NAT.' },
    },
    {
      title: 'RFC 8489 — Session Traversal Utilities for NAT (STUN), 02/2020',
      url: 'https://www.rfc-editor.org/rfc/rfc8489.html',
      kind: 'official',
      note: { vi: 'Phần Abstract: “STUN is not a NAT traversal solution by itself” — chỉ là công cụ cho biết địa chỉ:cổng NAT đã gán.', en: 'Abstract: “STUN is not a NAT traversal solution by itself” — only a tool that reveals the NAT-assigned address:port.' },
    },
    {
      title: 'RFC 8445 — Interactive Connectivity Establishment (ICE), 07/2018',
      url: 'https://www.rfc-editor.org/rfc/rfc8445.html',
      kind: 'official',
      note: { vi: 'Gom ứng viên (host / server-reflexive / relayed), kiểm tra kết nối từng cặp, chọn cặp chạy được.', en: 'Gathers candidates (host / server-reflexive / relayed), runs connectivity checks on pairs, selects a working pair.' },
    },
    {
      title: 'RFC 8656 — Traversal Using Relays around NAT (TURN), 02/2020',
      url: 'https://www.rfc-editor.org/rfc/rfc8656.html',
      kind: 'official',
      note: { vi: 'Máy chủ chuyển tiếp khi không đi thẳng được.', en: 'A relay server for when a direct path fails.' },
    },
    {
      title: 'Linux man-pages — ip-route(8)',
      url: 'https://man7.org/linux/man-pages/man8/ip-route.8.html',
      kind: 'official',
      note: { vi: 'Xem/sửa bảng định tuyến thật của máy Linux (`ip route`), tuyến mặc định, tuyến cụ thể.', en: 'Inspect/edit a Linux host’s real routing table (`ip route`), default and specific routes.' },
    },
    {
      title: 'MDN Web Docs — Introduction to WebRTC protocols',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Protocols',
      kind: 'learn',
      note: { vi: 'Giải thích dễ hiểu ICE, STUN, NAT, TURN có hình — đọc kèm bước cuối nhánh NAT.', en: 'An approachable, illustrated explanation of ICE, STUN, NAT and TURN — pairs with the last NAT step.' },
    },
  ],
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
