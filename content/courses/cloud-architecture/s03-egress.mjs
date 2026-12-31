import { bai, p, h, soDo, loi, link, chay, bang } from './_chung.mjs';

export const egress = bai({
  lead: ['Twenty teams each run a NAT gateway in two availability zones. A banking partner will accept traffic from just two source addresses, and security wants to inspect outbound requests. You’ll design a shared exit, trace the return path and decide which traffic should take a different route. The cost worksheet will show what centralization saves and what it adds.',
    'Hai mươi đội mỗi đội chạy cổng NAT ở hai vùng khả dụng. Đối tác ngân hàng chỉ nhận lưu lượng từ hai địa chỉ nguồn, còn đội bảo mật muốn kiểm tra yêu cầu đi ra. Bạn sẽ thiết kế lối ra chung, lần đường về và quyết định luồng nào cần đi đường khác. Bảng tính giúp bạn thấy gom tập trung tiết kiệm gì và phát sinh gì.'],
  noiDung: [
    h('Two exits for twenty networks', 'Hai lối ra cho hai mươi mạng'),
    p('Imagine a district where every building has its own exit to the main road. A common checkpoint can inspect departures and keep a record of them. On AWS, centralized egress sends outbound traffic from workload networks, called spokes, through a shared VPC. The design needs redundant paths so one checkpoint failure does not stop the district.',
      'Hãy hình dung khu phố mà toà nhà nào cũng có cổng riêng ra đường lớn. Trạm kiểm soát chung có thể kiểm tra và ghi lại lượt đi. Trên AWS, gom luồng ra (centralized egress) đưa lưu lượng từ mạng ứng dụng, gọi là spoke, qua VPC dùng chung. Thiết kế cần đường dự phòng để một trạm hỏng không làm cả khu ngừng hoạt động.'),
    p('Remove independent internet exits from the spokes in this design. The egress VPC has a public NAT gateway in each of two zones, with a fixed public address for each. Give the partner both addresses and verify which source it sees. A workload that calls a partner API and a workload that downloads a patch can use the same path under different rules.',
      'Trong thiết kế này, các spoke không có lối Internet riêng. VPC egress có cổng NAT công khai ở mỗi vùng trong hai vùng khả dụng, mỗi cổng có địa chỉ công khai cố định. Bạn gửi đối tác cả hai địa chỉ rồi xác nhận họ thấy nguồn nào. Ứng dụng gọi API đối tác và máy tải bản vá có thể đi chung đường nhưng chịu luật khác nhau.'),
    h('Three routing decisions on the way out', 'Ba quyết định định tuyến chiều đi'),
    p('First the private subnet sends its default route, 0.0.0.0/0, to Transit Gateway (TGW). Second, the TGW table associated with the spoke sends the default route to the inspection attachment. Third, the egress VPC takes the traffic through three subnets in the chosen zone. Keep the attachment, firewall endpoint and public NAT in distinct subnets.',
      'Đầu tiên, subnet riêng trỏ tuyến mặc định 0.0.0.0/0 về Transit Gateway (TGW). Thứ hai, bảng TGW gắn với spoke trỏ tuyến mặc định vào nhánh kiểm tra. Thứ ba, VPC egress đưa lưu lượng qua ba subnet trong vùng đã chọn. Hãy tách subnet đường gắn, điểm cuối tường lửa và NAT công khai.'),
    soDo('A[Spoke] --> B[TGW]\n  B --> C[Firewall]\n  C --> D[NAT]\n  D --> E[Internet gateway]\n  E --> F[Partner API]',
      'A[Spoke] --> B[TGW]\n  B --> C[Tường lửa]\n  C --> D[NAT]\n  D --> E[Cổng Internet]\n  E --> F[API đối tác]'),
    p('The attachment subnet sends traffic to the firewall endpoint. The firewall subnet sends internet traffic to NAT, and the NAT subnet sends it through the internet gateway. On the return path, NAT restores the private destination. The NAT subnet needs a route for the spoke ranges back through the firewall, then the firewall subnet routes them to TGW.',
      'Subnet đường gắn đưa lưu lượng tới điểm cuối tường lửa. Subnet tường lửa đưa lưu lượng Internet tới NAT, còn subnet NAT trỏ ra cổng Internet. Chiều về, NAT khôi phục đích riêng. Subnet NAT cần tuyến cho dải spoke qua lại tường lửa, rồi subnet tường lửa đưa chúng về TGW.'),
    p('A summary such as 10.0.0.0/8 can work when all its destinations should use that path. Check the office ranges and other exceptions before using it. The inspection table at TGW must send the packet back to its actual destination. Sending it back to inspection would create a loop.',
      'Tuyến tổng như 10.0.0.0/8 có thể dùng khi mọi đích trong dải đều cần đi đường ấy. Hãy kiểm tra dải văn phòng và ngoại lệ trước khi dùng. Bảng kiểm tra ở TGW phải đưa gói về đúng đích. Nếu lại trỏ vào nhánh kiểm tra, bạn sẽ tạo vòng lặp.'),
    h('What the firewall can see', 'Tường lửa nhìn thấy gì?'),
    p('AWS Network Firewall can inspect traffic in two stages. Stateless rules examine individual packets by protocol, port and address. They can pass, drop or forward traffic for stateful inspection. Stateful rules track connections and can use Suricata-compatible rules. Review how unmatched packets reach the second stage.',
      'AWS Network Firewall có thể kiểm tra qua hai lớp. Luật không trạng thái (stateless) xét từng gói theo giao thức, cổng và địa chỉ. Nó có thể cho qua, huỷ hoặc chuyển tới lớp có trạng thái. Luật có trạng thái (stateful) theo dõi kết nối và có thể dùng quy tắc tương thích Suricata. Hãy xem gói không khớp được chuyển tới lớp hai thế nào.'),
    p('A domain rule can inspect the HTTP Host header or the TLS server name indication (SNI) where visible. Test what happens when the name is absent or encrypted. A list of approved fully qualified domain names (FQDNs) needs a deliberate default action. Check rule order and the behavior of plain IP connections.',
      'Luật tên miền có thể xét tiêu đề Host của HTTP hoặc tên máy chủ SNI trong TLS khi nhìn thấy được. Hãy thử trường hợp thiếu tên hoặc tên bị mã hoá. Danh sách tên miền đầy đủ (FQDN) đã duyệt cần hành động mặc định rõ ràng. Hãy xem thứ tự luật và cách xử lý kết nối chỉ dùng IP.'),
    bang([['Control','Kiểm soát'],['Where','Vị trí'],['What it checks','Nội dung']],
      ['Security group',['Interface','Giao diện'],['Allowed flows','Luồng được phép']],
      ['Network ACL',['Subnet','Mạng con'],['Packet rules','Luật từng gói']],
      ['Network Firewall',['Network path','Đường mạng'],['Flows and signatures','Phiên và chữ ký']],
      ['WAF',['Web application','Ứng dụng web'],['HTTP requests','Yêu cầu HTTP']]),
    p('A security group tracks connections and uses allow rules. A network ACL can allow or deny individual packets. Network Firewall inspects the routed traffic. A web application firewall (WAF) examines web requests. If the outbound partner call times out, check the outbound policy and its logs before changing an inbound web rule.',
      'Nhóm bảo mật theo dõi kết nối và dùng luật cho phép. NACL có thể cho phép hoặc từ chối từng gói. Network Firewall kiểm tra lưu lượng được định tuyến qua nó. Tường lửa ứng dụng web (WAF) xét yêu cầu web. Nếu gọi đối tác hết thời gian chờ, hãy xem chính sách đi ra và nhật ký trước khi sửa luật web chiều vào.'),
    h('The bill has several layers', 'Hoá đơn có nhiều lớp'),
    p('In a fictional estimate, assume 730 hours a month and 0.045 units per NAT hour. Forty gateways cost 40 × 730 × 0.045 = 1,314 units. Two cost 65.70. The fixed NAT line falls by 95%. Add the firewall endpoints, hub attachments and data processing before calling that a saving on the whole bill.',
      'Trong dự toán giả định, lấy 730 giờ mỗi tháng và 0,045 đơn vị mỗi giờ NAT. Bốn mươi cổng tốn 40 × 730 × 0,045 = 1.314 đơn vị. Hai cổng tốn 65,70. Riêng tiền giờ NAT giảm 95%. Hãy cộng điểm cuối tường lửa, đường gắn trạm và xử lý dữ liệu trước khi kết luận về toàn hoá đơn.'),
    p('For the exercise assume three processing rates of 0.02, 0.065 and 0.045 per GB. The combined model gives 0.13 per GB. Real billing can include offsets, different traffic directions and transfer charges. Check the current terms rather than adding published prices blindly.',
      'Bài tập giả định ba mức xử lý trên mỗi GB là 0,02, 0,065 và 0,045. Mô hình cộng lại thành 0,13 mỗi GB. Hoá đơn thật có thể có khoản bù trừ, cách tính theo chiều và phí truyền khác. Hãy kiểm tra điều kiện hiện hành trước khi cộng giá niêm yết.'),
    p('Use local gateway endpoints for suitable S3 and DynamoDB traffic. Keep traffic in the same zone where feasible. Compare interface endpoints for heavy users of services such as logging or container registries. For IPv6, consider an egress-only internet gateway where the security design permits it. Every shortcut needs an explicit review of the controls it bypasses.',
      'Bạn có thể dùng gateway endpoint tại chỗ cho S3 và DynamoDB phù hợp. Giữ lưu lượng trong cùng vùng khả dụng khi có thể. So interface endpoint cho dịch vụ gọi nhiều như nhật ký hay kho ảnh container. Với IPv6, cân nhắc cổng Internet chỉ cho kết nối đi ra khi thiết kế bảo mật cho phép. Mỗi đường tắt đều cần rà kiểm soát bị bỏ qua.'),
    h('The return path is part of the session', 'Đường về là một phần của phiên'),
    p('Internet traffic is often called north-south. Traffic between spokes is east-west. For an application calling a payment service, send the internal destination to inspection first. The inspection table then sends it to the payment attachment. This detour is called hairpin routing. Avoid a more specific propagated route in the spoke table that bypasses inspection.',
      'Lưu lượng Internet thường gọi là bắc–nam. Lưu lượng giữa các spoke là đông–tây. Khi ứng dụng gọi thanh toán, hãy đưa đích nội bộ qua kiểm tra trước. Bảng kiểm tra sau đó đưa gói tới đường gắn thanh toán. Cách đi vòng này gọi là hairpin. Tránh để tuyến lan truyền cụ thể hơn trong bảng spoke đi tắt qua tường lửa.'),
    loi('A team tests two machines in one zone and assumes every flow will work. A cross-zone reply reaches another firewall node that never saw the opening packet. Enable appliance mode on the inspection attachment where appropriate and verify that both directions of a flow use the same inspection zone.',
      'Đội thử hai máy cùng vùng rồi nghĩ mọi luồng đều chạy. Phản hồi chéo vùng tới nút tường lửa khác chưa thấy gói mở phiên. Hãy bật appliance mode trên đường gắn kiểm tra khi phù hợp và xác nhận hai chiều của phiên qua cùng vùng kiểm tra.'),
    p('Incidents such as Log4Shell and SolarWinds show why an unexpected outbound connection deserves attention. Restrict unnecessary destinations, protect DNS, patch vulnerable software and collect alerts. Test an approved partner name, an unapproved name and a direct IP request. A blocked request should leave enough evidence for an operator to explain it.',
      'Các sự cố như Log4Shell và SolarWinds cho thấy vì sao cần chú ý kết nối đi ra bất thường. Hãy giới hạn đích không cần thiết, bảo vệ DNS, vá phần mềm và thu cảnh báo. Thử tên đối tác đã duyệt, tên chưa duyệt và yêu cầu tới IP trực tiếp. Lượt bị chặn cần để lại đủ bằng chứng cho người vận hành giải thích.'),
  ],
  may: true, phut: 35,
  viec: [
    ['Draw Prod, Staging and Data with two inspection zones. Mark the subnet routes and the return path from NAT.', 'Vẽ Prod, Staging và Data với hai vùng kiểm tra. Đánh dấu tuyến subnet và đường về từ NAT.'],
    ['Choose three approved names. Write the two TGW tables and predict the three paths in the example. Run node egress.js locally.', 'Chọn ba tên được phép. Viết hai bảng TGW và dự đoán ba đường trong ví dụ. Chạy node egress.js cục bộ.'],
    ['Calculate the avoided processing for 10,000 GB of backups sent directly to S3. Identify a route that would bypass the firewall.', 'Tính phí xử lý tránh được khi gửi thẳng 10.000 GB sao lưu tới S3. Tìm tuyến có thể đi tắt qua tường lửa.'],
  ],
  giai: [
    p('Use bank.example, updates.example and registry.example as fictional names. Allow only the required traffic. In each zone the attachment subnet points to inspection, the firewall subnet sends external traffic to NAT and internal traffic to TGW. The NAT subnet sends spoke destinations back through the firewall.',
      'Dùng ba tên giả bank.example, updates.example và registry.example. Chỉ cho phép lưu lượng cần thiết. Mỗi vùng có subnet đường gắn trỏ tới kiểm tra, subnet tường lửa đưa luồng ngoài tới NAT và luồng nội bộ về TGW. Subnet NAT đưa đích spoke qua lại tường lửa.'),
    chay(`const spokes = ["Prod", "Staging", "Data"];
const spokeTable = { internet: "Inspect", Data: "Inspect", Prod: "Inspect" };
const inspectionTable = { internet: "NAT", Data: "Data", Prod: "Prod", Staging: "Staging" };
function trace(source, destination) {
  if (!spokes.includes(source)) return;
  const first = spokeTable[destination];
  const next = inspectionTable[destination];
  if (first !== "Inspect" || !next || next === first) return console.log("Bad path");
  console.log(source, "->", first, "->", next);
}
trace("Prod", "internet");
trace("Prod", "Data");
trace("Data", "Prod");
const hours = 730;
console.log("NAT hours saved:", (40 - 2) * hours);
console.log("Processing avoided:", 10000 * (0.02 + 0.065 + 0.045));`, `Prod -> Inspect -> NAT
Prod -> Inspect -> Data
Data -> Inspect -> Prod
NAT hours saved: 27740
Processing avoided: 1300`),
    p('The sample follows three permitted flows at the hub. A direct route to Data in the spoke table would bypass inspection. Keep appliance mode on the inspection attachment and test a cross-zone reply. Moving the backups to the local endpoint avoids 10,000 × 0.13 = 1,300 units of modeled processing. The NAT hour reduction is 38 × 730 = 27,740 hours.',
      'Ví dụ lần ba luồng được phép ở trạm. Tuyến thẳng tới Data trong bảng spoke sẽ bỏ qua kiểm tra. Hãy bật appliance mode trên đường gắn kiểm tra và thử phản hồi chéo vùng. Đưa sao lưu qua điểm cuối tại chỗ tránh 10.000 × 0,13 = 1.300 đơn vị xử lý theo mô hình. Số giờ NAT giảm 38 × 730 = 27.740 giờ.'),
  ],
  tuKiem: [
    [['Why route NAT replies through inspection?', 'Sao phải đưa phản hồi NAT qua kiểm tra?'], ['The firewall needs to see both directions of the session.', 'Tường lửa cần thấy hai chiều của phiên.']],
    [['What does the spoke table send to inspection?', 'Bảng spoke gửi gì tới kiểm tra?'], ['The default route and the internal destinations that require inspection.', 'Tuyến mặc định và các đích nội bộ cần kiểm tra.']],
    [['Why check direct IP connections?', 'Vì sao thử kết nối IP trực tiếp?'], ['A name rule may have no visible hostname to evaluate.', 'Luật tên miền có thể không thấy tên để xét.']],
    [['Does reducing NAT hours guarantee a cheaper bill?', 'Giảm giờ NAT có chắc giảm hoá đơn không?'], ['Include new firewall, attachment and processing costs in the comparison.', 'Cần cộng phí tường lửa, đường gắn và xử lý mới khi so sánh.']],
  ],
  phongVan: [
    [['Why might cross-zone traffic fail?', 'Vì sao luồng chéo vùng có thể lỗi?'], ['“I’d trace the return path. If it reaches a different stateful firewall, that node may not know the session. I’d check appliance mode and the routes together.”', '“Em sẽ lần đường về. Nếu tới tường lửa có trạng thái khác, nút đó có thể không biết phiên. Em sẽ kiểm tra appliance mode cùng các tuyến.”']],
    [['How do you reduce processing costs?', 'Em giảm phí xử lý thế nào?'], ['“I’d start with the largest traffic source. For S3 backups I’d check the local endpoint and the policy, then compare the measured traffic on the old path.”', '“Em bắt đầu từ nguồn lưu lượng lớn nhất. Với sao lưu S3, em xem điểm cuối tại chỗ và chính sách rồi so số liệu trên đường cũ.”']],
  ],
  tiep: link('cloud-architecture','cloudarch-4-1-cay-quyet-dinh','Choose where the application should run.','Chọn nền chạy cho ứng dụng.'),
  lien: [link('cloud-architecture','cloudarch-3-3-privatelink','Review private endpoints','Ôn điểm cuối riêng'),
    link('cloud-aws','aws-3-3-security-group','Cloud AWS · Network rules','Cloud AWS · Luật mạng')],
});
