import { bai, p, h, soDo, loi, link, chay } from './_chung.mjs';

export const hybrid = bai({
  lead: ['A bank keeps its core database in its own data center. The new customer portal runs in AWS. A developer can reach the database by address but the application fails when it uses the internal name. You’ll design the connection, trace both directions of name resolution and decide what still works when the main cable fails at peak time.',
    'Ngân hàng giữ cơ sở dữ liệu lõi tại phòng máy riêng. Cổng khách hàng mới chạy trên AWS. Lập trình viên gọi được cơ sở dữ liệu bằng địa chỉ nhưng ứng dụng lỗi khi dùng tên nội bộ. Bạn sẽ thiết kế kết nối, lần hai chiều phân giải tên và quyết định phần nào còn chạy khi đứt cáp lúc cao điểm.'],
  noiDung: [
    h('Two networks, one service', 'Hai mạng, một dịch vụ'),
    p('Hybrid architecture combines a company’s own infrastructure with cloud services. The bank’s portal needs to reach its database, just as LabFlow needs to reach the office system that manages equipment. If every booking requires an immediate lookup, a broken link can stop registration. If the timetable can be served from a recent copy, students may still be able to browse.',
      'Kiến trúc lai (hybrid) kết hợp hạ tầng tại chỗ với dịch vụ đám mây. Cổng ngân hàng cần gọi cơ sở dữ liệu ở trụ sở, cũng như LabFlow cần gọi hệ thống quản lý thiết bị ở văn phòng. Nếu mỗi lượt đặt đều phải tra cứu ngay thì đứt đường truyền có thể làm ngừng đăng ký. Nếu lịch phòng có bản sao gần đây, sinh viên vẫn có thể xem lịch.'),
    p('A site-to-site VPN connects two networks. Think of an armored vehicle on a public road. The internet provides the road and IPsec protects the packets. At the office, the customer gateway device terminates the tunnel. On AWS, a virtual private gateway can serve one VPC, while a Transit Gateway can connect several networks.',
      'VPN nối hai địa điểm (site-to-site VPN) giống xe bọc thép trên quốc lộ. Internet là đường đi, còn IPsec bảo vệ gói tin trong đường hầm. Đầu văn phòng có thiết bị customer gateway. Ở phía AWS, virtual private gateway có thể phục vụ một VPC, còn Transit Gateway nối được nhiều mạng.'),
    p('An AWS VPN connection provides two tunnels. If only one is configured, maintenance on that tunnel can interrupt access. Even with both configured, a shared office router or internet circuit can fail and take them both down. That is why the team needs to test each path under load and identify shared equipment.',
      'Một kết nối VPN AWS cung cấp hai đường hầm. Nếu chỉ cấu hình một đường, lúc bảo trì đường đó có thể mất liên lạc. Ngay cả khi đã dùng cả hai, hỏng bộ định tuyến hay đường Internet chung ở văn phòng vẫn có thể làm cả hai ngừng hoạt động. Vì thế đội cần thử từng đường khi có tải và xác định thiết bị dùng chung.'),
    h('What a dedicated line buys', 'Đường truyền riêng mang lại gì?'),
    p('AWS Direct Connect (DX) provides a dedicated network path through a connection location. A provider may supply the link from the office. A VPN may be ready sooner for a pilot, while a dedicated connection can offer more predictable performance for sustained traffic. The decision depends on delivery time, capacity, latency and the fixed costs of the port and circuit.',
      'AWS Direct Connect (DX) cung cấp đường mạng riêng qua điểm kết nối. Đối tác có thể kéo đường từ văn phòng tới đó. Với bản thử, VPN có thể sẵn sàng sớm hơn. Khi lưu lượng lớn kéo dài, đường riêng có thể cho hiệu năng ổn định hơn. Bạn cần cân nhắc thời gian bàn giao, công suất, độ trễ và phí cố định của cổng cùng đường truyền.'),
    p('A virtual interface (VIF) determines which part of AWS the connection reaches. A private VIF reaches private VPC resources through the appropriate gateway. A public VIF reaches public service endpoints such as S3. A transit VIF connects to a Transit Gateway through a Direct Connect gateway. The choice of connection affects which interfaces are available.',
      'Giao diện ảo (VIF) quyết định đường nối tới phần nào của AWS. Private VIF tới tài nguyên riêng trong VPC qua cổng phù hợp. Public VIF tới điểm cuối công khai như S3. Transit VIF nối Transit Gateway qua Direct Connect gateway. Loại đường truyền bạn chọn ảnh hưởng đến những giao diện có thể dùng.'),
    loi('A team assumes that a private line encrypts traffic. Sensitive records then cross a link without the required protection. The team needs to know where application TLS ends and whether IPsec is needed for the rest of the path. Even where MACsec is supported, it protects a particular link segment.',
      'Đội tưởng đường riêng tự mã hoá nên dữ liệu nhạy cảm đi qua một đoạn thiếu bảo vệ. Bạn cần biết TLS của ứng dụng kết thúc ở đâu và phần còn lại có cần IPsec không. Ngay cả khi có hỗ trợ MACsec, cơ chế này cũng chỉ bảo vệ một đoạn đường truyền cụ thể.'),
    h('When the primary path disappears', 'Khi đường chính biến mất'),
    p('Border Gateway Protocol (BGP) lets networks advertise the ranges they can reach. On a virtual private gateway, when both paths are healthy and the prefixes match, a route learned over Direct Connect wins over a VPN route regardless of AS path length. The gateway compares AS paths between VPN connections using BGP. If the VPN advertises a more specific prefix, that route can win instead. LabFlow therefore advertises the same office ranges over both links.',
      'Giao thức BGP giúp các mạng quảng bá dải địa chỉ có thể tới. Trên virtual private gateway, khi hai đường đều hoạt động tốt và cùng quảng bá một tiền tố, tuyến học qua Direct Connect được ưu tiên hơn VPN bất kể độ dài AS path. Cổng so AS path giữa các kết nối VPN dùng BGP. Nếu VPN quảng bá tiền tố cụ thể hơn thì tuyến ấy có thể thắng. Vì vậy LabFlow quảng bá cùng dải văn phòng trên cả hai đường.'),
    p('When the cable fails, the routing session first has to detect the loss. Bidirectional Forwarding Detection (BFD) can speed up detection where supported. Once the primary route disappears, the router can choose an available backup. For a student waiting to book, recovery ends when a new request succeeds, which may be later than the route change.',
      'Khi cáp đứt, phiên định tuyến trước hết phải phát hiện mất kết nối. Cơ chế phát hiện lỗi chuyển tiếp hai chiều (BFD) có thể giúp nhận ra nhanh hơn ở nơi được hỗ trợ. Khi tuyến chính biến mất, bộ định tuyến chọn đường dự phòng còn hoạt động. Với sinh viên đang chờ đặt phòng, chỉ khi lượt gọi mới thành công thì dịch vụ mới thực sự phục hồi.'),
    p('A request can leave on DX and return over the VPN. This is asymmetric routing. If the reply encounters a stateful firewall that never saw the request, it may be rejected. Testing both directions before and after failover helps distinguish this problem from a missing route or an access rule for a new office subnet.',
      'Yêu cầu có thể đi qua DX rồi về bằng VPN. Đó là định tuyến bất đối xứng (asymmetric routing). Nếu phản hồi gặp tường lửa có trạng thái chưa từng thấy yêu cầu, nó có thể bị từ chối. Thử hai chiều trước và sau chuyển dự phòng giúp bạn phân biệt lỗi này với thiếu tuyến hay thiếu quyền cho subnet văn phòng mới.'),
    h('Which way does the DNS question travel?', 'Câu hỏi DNS đi theo chiều nào?'),
    p('Return to the developer who can connect by IP but cannot use a name. The test has established that one path works through the physical link, encryption and routing layers. The remaining question is how the application finds the address. A Route 53 private hosted zone holds records for the networks associated with it.',
      'Quay lại trường hợp lập trình viên kết nối được bằng IP nhưng dùng tên thì lỗi. Phép thử cho thấy có một đường đi được qua các lớp truyền dẫn, mã hoá và định tuyến. Câu hỏi còn lại là ứng dụng tìm địa chỉ bằng cách nào. Vùng tên riêng (private hosted zone) trên Route 53 giữ bản ghi cho các mạng đã liên kết.'),
    soDo('A[Office DNS] --> B[Inbound]\n  B --> C[Private zone]\n  D[VPC resolver] --> E[Outbound]\n  E --> A',
      'A[DNS văn phòng] --> B[Điểm vào]\n  B --> C[Vùng tên riêng]\n  D[Bộ phân giải VPC] --> E[Điểm ra]\n  E --> A'),
    p('The direction depends on who asks the question. For api.aws.internal, office DNS forwards the aws.internal query to the inbound endpoint in the VPC. Route 53 VPC Resolver, formerly Route 53 Resolver, can answer from the private zone. When LabFlow asks for erp.corp.internal, a forwarding rule associated with the VPC sends the corp.internal query through the outbound endpoint to office DNS.',
      'Chiều đi tuỳ bên nào đặt câu hỏi. Với api.aws.internal, DNS văn phòng chuyển truy vấn đuôi aws.internal tới điểm vào (inbound endpoint) trong VPC. Route 53 VPC Resolver, trước đây gọi là Route 53 Resolver, có thể trả lời từ vùng tên riêng. Khi LabFlow hỏi erp.corp.internal, luật chuyển tiếp gắn với VPC đưa truy vấn corp.internal qua điểm ra (outbound endpoint) tới DNS văn phòng.'),
    p('If both sides forward every unknown name to each other, a query can loop. Forwarding only the intended suffix avoids that problem. Redundant endpoint addresses in separate zones give the team another path if one fails. A missing record, a timeout and a public answer then call for different checks.',
      'Nếu cả hai bên chuyển mọi tên chưa biết cho nhau thì truy vấn có thể chạy vòng. Chỉ chuyển đúng đuôi miền cần thiết sẽ tránh được lỗi ấy. Điểm cuối có địa chỉ dự phòng ở các vùng khả dụng khác nhau giúp đội còn đường khác khi một bên lỗi. Thiếu bản ghi, hết thời gian chờ và nhận địa chỉ công khai sẽ dẫn tới ba cách kiểm tra khác nhau.'),
    p('Suppose office DNS returns the right private address but the portal still times out. The resolver can sit in a subnet with different routes and rules from the application. The successful lookup tells you that the name service worked. You now need to follow the connection to the returned address.',
      'Giả sử DNS văn phòng trả đúng địa chỉ riêng mà cổng khách hàng vẫn hết thời gian chờ. Bộ phân giải có thể nằm ở subnet khác tuyến và khác luật với ứng dụng. Tra tên thành công chỉ cho biết dịch vụ tên miền đã hoạt động. Bây giờ bạn cần lần theo kết nối tới địa chỉ vừa nhận.'),
    p('In a personal lab, a device behind NAT can initiate a tunnel using WireGuard or Tailscale. On an authorized network, a recent handshake, a route and the intended resolver give you three useful checks. The reported Route 53 routing incident and vulnerabilities in VPN appliances also illustrate why teams maintain route filters and patch the equipment at the edge.',
      'Trong lab cá nhân, thiết bị sau NAT có thể chủ động mở đường hầm bằng WireGuard hay Tailscale. Trên mạng được phép dùng, bạn có thể kiểm tra lần bắt tay gần nhất, tuyến và bộ phân giải. Sự cố định tuyến Route 53 và các lỗ hổng trên thiết bị VPN còn cho thấy vì sao đội cần duy trì bộ lọc tuyến và vá thiết bị biên.'),
  ],
  may: true, phut: 30,
  viec: [
    ['Draw 192.168.10.0/24 and 10.20.0.0/16 with DX and two VPN tunnels. Mark the two DNS questions and their servers.', 'Vẽ 192.168.10.0/24 và 10.20.0.0/16 với DX và hai đường hầm VPN. Đánh dấu hai truy vấn DNS và máy trả lời.'],
    ['Assume the primary link carries 800 Mbps and one backup carries 300 Mbps. Predict the effect of losing DX at 420 Mbps. Run node failover.js with the local example.', 'Giả sử đường chính chịu 800 Mbps và một đường dự phòng chịu 300 Mbps. Dự đoán khi mất DX ở tải 420 Mbps. Chạy ví dụ cục bộ bằng node failover.js.'],
    ['Write the failure sequence and decide which traffic to defer. Explain why two tunnels do not necessarily double usable capacity.', 'Viết trình tự sự cố và chọn lưu lượng có thể trì hoãn. Giải thích vì sao hai đường hầm chưa chắc nhân đôi công suất.'],
  ],
  giai: [
    p('The networks do not overlap. The office sends queries for aws.internal to Inbound. The VPC sends corp.internal through Outbound. The example assumes an ordered choice of one path at a time and invented capacities. It models the result of a routing decision, not BGP itself.',
      'Hai dải không giao nhau. Văn phòng gửi truy vấn aws.internal tới Inbound. VPC gửi corp.internal qua Outbound. Ví dụ giả định chọn từng đường theo thứ tự với công suất giả định. Nó mô tả kết quả chọn tuyến, không mô phỏng toàn bộ BGP.'),
    chay(`const paths = [
  { name: "DX", up: true, capacity: 800 },
  { name: "VPN-A", up: true, capacity: 300 },
  { name: "VPN-B", up: true, capacity: 300 }
];
function check(load) {
  const path = paths.find(p => p.up);
  if (!path) return console.log("No route");
  console.log(path.name, "headroom:", path.capacity - load, "Mbps");
}
check(420);
paths[0].up = false;
check(420);
check(220);
paths[1].up = false;
check(220);`, `DX headroom: 380 Mbps
VPN-A headroom: -120 Mbps
VPN-A headroom: 80 Mbps
VPN-B headroom: 80 Mbps`),
    p('The cable fails, the primary route disappears and VPN-A takes over. The deficit is 420 − 300 = 120 Mbps. Defer a 200 Mbps export and the remaining 220 Mbps leaves 80 Mbps spare. If A also fails, B takes over. Verify that live requests recover and that DNS still works.',
      'Cáp đứt, tuyến chính biến mất và VPN-A tiếp quản. Thiếu 420 − 300 = 120 Mbps. Hoãn luồng xuất dữ liệu 200 Mbps thì còn tải 220 Mbps, dư 80 Mbps. Nếu A cũng hỏng, B tiếp quản. Hãy kiểm tra lượt gọi thật phục hồi và DNS vẫn dùng được.'),
  ],
  tuKiem: [
    [['Does DX encrypt by default?', 'DX có tự mã hoá không?'], ['A private connection can still carry unencrypted traffic. The team needs to choose protection for each segment and check where the application’s TLS connection ends.', 'Đường riêng vẫn có thể truyền dữ liệu chưa mã hoá. Đội cần chọn cách bảo vệ từng đoạn và xem kết nối TLS của ứng dụng kết thúc ở đâu.']],
    [['Which endpoint receives an office query?', 'Điểm nào nhận truy vấn văn phòng?'], ['Inbound receives a query from the office into the VPC. When the application asks about an office name, the forwarding rule sends the query in the other direction through Outbound.', 'Inbound nhận truy vấn từ văn phòng vào VPC. Khi ứng dụng hỏi tên nội bộ văn phòng, luật chuyển tiếp đưa câu hỏi theo chiều ngược lại qua Outbound.']],
    [['Why can a reply fail?', 'Vì sao phản hồi có thể thất bại?'], ['A different firewall may see the reply without seeing the original request. Since it has no record of the session, it can reject the packet.', 'Tường lửa khác có thể thấy phản hồi mà chưa thấy yêu cầu ban đầu. Vì không có bản ghi phiên, nó có thể từ chối gói tin.']],
    [['What makes two tunnels fail together?', 'Vì sao hai đường hầm có thể cùng hỏng?'], ['Both tunnels can share a router or access circuit at the office. A failure of that shared component can take down both paths at once.', 'Hai đường hầm có thể dùng chung bộ định tuyến hay đường truyền ở văn phòng. Nếu thành phần chung hỏng, cả hai đường đều có thể mất liên lạc.']],
  ],
  phongVan: [
    [['How would you test failover?', 'Em thử chuyển dự phòng thế nào?'], ['“I’d time the interval from losing the primary route to the first successful booking. I’d check both directions and measure what the VPN can carry. If the backup is too small, I’d agree on which tasks can wait.”', '“Em sẽ đo từ lúc mất tuyến chính tới lần đặt phòng thành công đầu tiên. Em kiểm tra hai chiều và đo sức chịu tải của VPN. Nếu đường dự phòng quá nhỏ, em sẽ chốt việc nào có thể hoãn.”']],
    [['The IP works but the name fails. What next?', 'IP dùng được nhưng tên lỗi, em làm gì?'], ['“I’d see which DNS server answered and which suffix matched the forwarding rule. A public answer would send me back to the resolver settings. A timeout would make me check the path to the DNS endpoint.”', '“Em sẽ xem DNS nào trả lời và đuôi miền nào khớp luật chuyển tiếp. Nếu nhận địa chỉ công khai, em xem cấu hình bộ phân giải. Nếu hết thời gian chờ, em kiểm tra đường tới điểm cuối DNS.”']],
  ],
  tiep: link('cloud-architecture','cloudarch-3-5-egress-kiem-soat','Inspect outbound and internal traffic.','Kiểm tra lưu lượng đi ra và lưu lượng nội bộ.'),
  lien: [link('network-security','netsec-5-1-vpn-la-gi','Network Security · VPN','Bảo mật mạng · VPN')],
});
