import { bai, p, h, soDo, loi, link, chay } from './_chung.mjs';

export const hybrid = bai({
  lead: ['A bank keeps its core database in its own data center. The new customer portal runs in AWS. A developer can reach the database by address but the application fails when it uses the internal name. You’ll design the connection, trace both directions of name resolution and decide what still works when the main cable fails at peak time.',
    'Ngân hàng giữ cơ sở dữ liệu lõi tại phòng máy riêng. Cổng khách hàng mới chạy trên AWS. Lập trình viên gọi được cơ sở dữ liệu bằng địa chỉ nhưng ứng dụng lỗi khi dùng tên nội bộ. Bạn sẽ thiết kế kết nối, lần hai chiều phân giải tên và quyết định phần nào còn chạy khi đứt cáp lúc cao điểm.'],
  noiDung: [
    h('Two networks, one service', 'Hai mạng, một dịch vụ'),
    p('Hybrid architecture combines on-premises infrastructure with cloud services. Start by asking which systems need to talk, how much traffic they exchange and what must remain available during a failure. A portal that performs a database lookup on every page has a different dependency from one that can show a cached balance with a timestamp.',
      'Kiến trúc lai (hybrid) kết hợp hạ tầng tại chỗ với dịch vụ đám mây. Hãy hỏi hệ thống nào cần liên lạc, lưu lượng bao nhiêu và phần nào phải còn hoạt động khi có lỗi. Cổng tra cơ sở dữ liệu ở mỗi trang có mức phụ thuộc khác cổng có thể hiện số dư đã lưu kèm thời điểm cập nhật.'),
    p('A site-to-site VPN is like an armored vehicle on a public road. The internet provides the road. IPsec protects the packets in the tunnel. At the office, the customer gateway device terminates the connection. On AWS, a virtual private gateway can serve one VPC, while a Transit Gateway can connect several networks.',
      'VPN nối hai địa điểm (site-to-site VPN) giống xe bọc thép trên quốc lộ. Internet là đường đi, IPsec bảo vệ gói tin trong đường hầm. Ở văn phòng, thiết bị customer gateway là đầu kết nối. Trên AWS, virtual private gateway có thể phục vụ một VPC, còn Transit Gateway nối được nhiều mạng.'),
    p('An AWS VPN connection provides two tunnels. Configure and test both. They can still share a single office router or internet connection, so a failure there can take both down. Check the actual capacity of each path under load. The public network can become congested even when the tunnel is healthy.',
      'Một kết nối VPN AWS cung cấp hai đường hầm. Hãy cấu hình và thử cả hai. Chúng vẫn có thể dùng chung bộ định tuyến văn phòng hay đường Internet, nên hỏng ở đó có thể làm mất cả hai. Hãy đo công suất từng đường khi có tải. Mạng công cộng có thể nghẽn ngay cả khi đường hầm vẫn hoạt động.'),
    h('What a dedicated line buys', 'Đường truyền riêng mang lại gì?'),
    p('AWS Direct Connect (DX) provides a dedicated network path through a connection location. A provider may supply the link from your office. Compare the delivery time, fixed port and circuit costs, available capacity and expected latency. For a pilot, a VPN may be ready sooner. For sustained traffic, a dedicated path can offer more predictable performance.',
      'AWS Direct Connect (DX) cung cấp đường mạng riêng qua điểm kết nối. Đối tác có thể cung cấp đường từ văn phòng tới đó. Hãy so thời gian bàn giao, chi phí cổng và đường truyền, công suất và độ trễ dự kiến. Với thử nghiệm, VPN có thể sẵn sàng sớm hơn. Với tải liên tục, đường riêng có thể cho hiệu năng ổn định hơn.'),
    p('A virtual interface (VIF) defines which part of AWS the link reaches. A private VIF connects to private VPC resources through the appropriate gateway. A public VIF reaches public service endpoints such as S3. A transit VIF connects to a Transit Gateway through a Direct Connect gateway. Check which interface types the chosen connection supports.',
      'Giao diện ảo (VIF) xác định đường truyền tới phần nào của AWS. Private VIF nối tài nguyên riêng trong VPC qua cổng phù hợp. Public VIF tới điểm cuối công khai như S3. Transit VIF nối Transit Gateway qua Direct Connect gateway. Hãy xem loại kết nối đã chọn hỗ trợ giao diện nào.'),
    loi('A team assumes the dedicated line encrypts traffic because it is private. Sensitive records then cross a link without the required protection. Check application TLS, consider IPsec for the path and verify the scope of MACsec if the connection supports it. Link encryption covers a specific segment.',
      'Đội nghĩ đường truyền riêng tự mã hoá vì không đi chung Internet. Dữ liệu nhạy cảm đi qua đường thiếu bảo vệ cần thiết. Hãy kiểm tra TLS của ứng dụng, cân nhắc IPsec và xác nhận phạm vi MACsec nếu kết nối hỗ trợ. Mã hoá đường truyền chỉ bao phủ một đoạn cụ thể.'),
    h('When the primary path disappears', 'Khi đường chính biến mất'),
    p('Border Gateway Protocol (BGP) exchanges reachable prefixes between networks. Advertise the required office and cloud ranges over the primary path and the backup. Verify which route each side prefers. Prefix length, the gateway type and BGP attributes can all matter. A longer AS path on the backup may help in a configuration that compares those paths.',
      'Giao thức BGP trao đổi tiền tố có thể tới giữa các mạng. Hãy quảng bá dải văn phòng và đám mây cần thiết qua đường chính lẫn dự phòng. Kiểm tra mỗi bên ưu tiên tuyến nào. Độ dài tiền tố, loại cổng và thuộc tính BGP đều có thể ảnh hưởng. AS path dài hơn trên đường dự phòng có thể hữu ích khi cấu hình có so thuộc tính ấy.'),
    p('When the cable fails, the routing session must detect the loss. Bidirectional Forwarding Detection (BFD) can speed detection where supported. The router withdraws or loses the primary route, then selects an available backup. Measure the time until an application request succeeds. Existing connections may have to reconnect.',
      'Khi đứt cáp, phiên định tuyến cần phát hiện mất kết nối. BFD có thể giúp phát hiện nhanh ở nơi được hỗ trợ. Bộ định tuyến rút hoặc mất tuyến chính rồi chọn đường dự phòng còn hoạt động. Hãy đo tới lúc lượt gọi ứng dụng thành công. Kết nối cũ có thể phải thiết lập lại.'),
    p('Asymmetric routing means the outgoing and return paths differ. A stateful firewall on the return path may reject a reply because it never saw the request. Test both directions under normal conditions and again after failover. If the office adds a new subnet, update the route advertisements and access rules together.',
      'Định tuyến bất đối xứng (asymmetric routing) nghĩa là đường đi và về khác nhau. Tường lửa có trạng thái trên đường về có thể từ chối phản hồi vì chưa thấy yêu cầu. Hãy thử hai chiều lúc bình thường và sau chuyển dự phòng. Nếu văn phòng thêm subnet, hãy cập nhật quảng bá tuyến cùng quy tắc truy cập.'),
    h('Which way does the DNS question travel?', 'Câu hỏi DNS đi theo chiều nào?'),
    p('Separate four layers when troubleshooting. Check the physical connection, encryption, routes and finally name resolution. A working TCP connection to an IP address proves little about whether the name maps to that address. A private hosted zone on Route 53 holds private records for associated networks.',
      'Khi tìm lỗi, hãy tách bốn lớp. Kiểm tra đường truyền, mã hoá, tuyến rồi tới phân giải tên. Kết nối TCP tới IP hoạt động chưa cho biết tên có trỏ về IP đó không. Vùng tên riêng (private hosted zone) trên Route 53 giữ các bản ghi riêng cho mạng được liên kết.'),
    soDo('A[Office DNS] --> B[Inbound]\n  B --> C[Private zone]\n  D[VPC resolver] --> E[Outbound]\n  E --> A',
      'A[DNS văn phòng] --> B[Điểm vào]\n  B --> C[Vùng tên riêng]\n  D[Bộ phân giải VPC] --> E[Điểm ra]\n  E --> A'),
    p('For api.aws.internal, the office DNS server forwards queries for aws.internal to the inbound endpoint addresses in the VPC. Route 53 Resolver can answer from the associated private zone. For erp.corp.internal, associate a forwarding rule for corp.internal with the VPC. The outbound endpoint sends the question to office DNS servers.',
      'Với api.aws.internal, DNS văn phòng chuyển truy vấn đuôi aws.internal tới địa chỉ điểm vào (inbound endpoint) trong VPC. Route 53 Resolver có thể trả lời từ vùng tên riêng đã liên kết. Với erp.corp.internal, gắn luật chuyển tiếp corp.internal vào VPC. Điểm ra (outbound endpoint) gửi câu hỏi tới DNS văn phòng.'),
    p('Use redundant endpoint addresses in separate zones and allow the required DNS traffic. Keep forwarding rules specific. If both sides forward every unknown name to each other, a lookup can loop. A missing record, a timeout and a reply from a public resolver point to different problems.',
      'Hãy dùng địa chỉ điểm cuối dự phòng ở các vùng khả dụng khác nhau và cho phép lưu lượng DNS cần thiết. Giữ luật chuyển tiếp cụ thể. Hai bên cùng chuyển mọi tên lạ cho nhau có thể tạo vòng lặp. Thiếu bản ghi, hết thời gian chờ và nhận phản hồi từ DNS công cộng là ba vấn đề khác nhau.'),
    p('If the office resolver returns a private address but the application still times out, trace the route to that address. The DNS endpoint and the application may sit in different subnets with different rules. A successful lookup confirms only the name service.',
      'Nếu DNS văn phòng trả địa chỉ riêng mà ứng dụng vẫn hết thời gian chờ, hãy lần tuyến tới địa chỉ ấy. Điểm cuối DNS và ứng dụng có thể nằm ở các subnet khác luật. Tra tên thành công mới xác nhận dịch vụ tên miền.'),
    p('For a personal lab, a tunnel initiated from a device behind NAT may be easier to arrange with WireGuard or Tailscale. Start by checking the handshake, route and resolver on an authorized network. The reported Route 53 routing incident and vulnerabilities in VPN appliances illustrate why route filters and timely patching matter even when a tunnel is encrypted.',
      'Với lab cá nhân, đường hầm chủ động từ thiết bị sau NAT có thể dễ bố trí hơn bằng WireGuard hay Tailscale. Hãy kiểm tra bắt tay, tuyến và bộ phân giải trên mạng được phép dùng. Sự cố định tuyến Route 53 và các lỗ hổng ở thiết bị VPN cho thấy cần lọc tuyến và vá kịp thời ngay cả khi đường hầm có mã hoá.'),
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
    [['Does DX encrypt by default?', 'DX có tự mã hoá không?'], ['Plan encryption separately and verify which segments it covers.', 'Hãy thiết kế mã hoá riêng và kiểm tra từng đoạn được bảo vệ.']],
    [['Which endpoint receives an office query?', 'Điểm nào nhận truy vấn văn phòng?'], ['Inbound receives the query into the VPC. Outbound sends queries toward the office.', 'Inbound nhận vào VPC. Outbound gửi truy vấn về văn phòng.']],
    [['Why can a reply fail?', 'Vì sao phản hồi có thể thất bại?'], ['A different firewall may have no record of the original session.', 'Tường lửa khác có thể không biết phiên ban đầu.']],
    [['What makes two tunnels fail together?', 'Vì sao hai đường hầm có thể cùng hỏng?'], ['A shared router or access circuit can be a single point of failure.', 'Bộ định tuyến hoặc đường truyền chung có thể là điểm lỗi đơn.']],
  ],
  phongVan: [
    [['How would you test failover?', 'Em thử chuyển dự phòng thế nào?'], ['“I’d measure the time from loss of the main route to a successful booking. I’d also check the return path and whether the backup can carry peak traffic.”', '“Em đo từ lúc mất tuyến chính tới khi đặt được phòng. Em còn kiểm tra chiều về và sức chịu tải đỉnh của đường dự phòng.”']],
    [['The IP works but the name fails. What next?', 'IP dùng được nhưng tên lỗi, em làm gì?'], ['“I’d check which DNS server answered, which suffix matched and whether the endpoint can reach the intended resolver.”', '“Em xem DNS nào trả lời, đuôi miền nào khớp và điểm cuối có tới đúng bộ phân giải không.”']],
  ],
  tiep: link('cloud-architecture','cloudarch-3-5-egress-kiem-soat','Inspect outbound and internal traffic.','Kiểm tra lưu lượng đi ra và lưu lượng nội bộ.'),
  lien: [link('network-security','netsec-5-1-vpn-la-gi','Network Security · VPN','Bảo mật mạng · VPN')],
});
