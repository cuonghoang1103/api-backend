import { bai, p, h, soDo, loi, link, chay } from './_chung.mjs';

export const hub = bai({
  lead: ['A finance platform has twelve VPCs for payments, reconciliation, reports and testing. The network team needs shared DNS without letting development reach production. You’ll compare direct connections with a central router, read the tables in both directions and calculate the cost of sending a large dataset through the hub.',
    'Nền tảng tài chính có 12 VPC cho thanh toán, đối soát, báo cáo và thử nghiệm. Đội mạng cần DNS dùng chung nhưng không muốn dev tới được sản xuất. Bạn sẽ so đường nối trực tiếp với bộ định tuyến trung tâm, đọc bảng hai chiều và tính phí đưa tập dữ liệu lớn qua trạm trung chuyển.'],
  noiDung: [
    h('A direct link stops at the other end', 'Đường nối trực tiếp dừng ở đầu bên kia'),
    p('The LabFlow teams now have distinct address ranges. Can the booking VPC reach the reporting VPC through a shared network? Imagine three houses connected by private cables. Connecting every pair takes three cables, and twelve houses take sixty-six. With VPC peering, A can talk to B and B to C, but A cannot use B as a shortcut to C. This is what non-transitive means.',
      'Các đội LabFlow đã có dải địa chỉ riêng. VPC đặt phòng có thể đi qua mạng chung để tới VPC báo cáo không? Bạn cứ hình dung ba nhà kéo dây riêng. Nối đủ từng cặp cần ba sợi, còn mười hai nhà cần 66 sợi. Với VPC peering, A nói chuyện được với B, B nói chuyện được với C, nhưng A không thể đi nhờ B để tới C. Đó là tính không bắc cầu (non-transitive).'),
    p('For A to reach C, the team needs a direct peering connection or a router that supports transit. Even with a direct connection, each side must have a route to the other’s distinct address range and allow the traffic. A packet that reaches C but cannot get back to A still leaves the user waiting.',
      'Muốn A tới C, đội cần nối trực tiếp bằng peering hoặc dùng bộ định tuyến hỗ trợ trung chuyển. Ngay cả khi đã nối thẳng, mỗi bên vẫn cần tuyến tới dải riêng của bên kia và quy tắc cho phép lưu lượng. Gói tới được C mà không về được A thì người dùng vẫn phải chờ.'),
    p('In a full mesh every VPC has a direct link to every other VPC. Each of n networks has n − 1 neighbors, but that counts each link at both ends. Dividing by two gives 10 × 9 ÷ 2 = 45 links for ten VPCs. Twenty require 190 and fifty require 1,225. Every new network means updating routes at several existing ones.',
      'Trong mạng nối đủ cặp (full mesh), mỗi VPC có đường thẳng tới mọi VPC khác. Mỗi mạng trong n mạng có n − 1 hàng xóm, nhưng tính như vậy là đếm cả hai đầu mỗi đường. Chia đôi, ta được 10 × 9 ÷ 2 = 45 đường cho mười VPC. Hai mươi cần 190 và năm mươi cần 1.225. Mỗi lần thêm mạng, đội lại phải cập nhật tuyến ở nhiều mạng cũ.'),
    h('Which table sees the packet?', 'Gói tin được tra trong bảng nào?'),
    p('In a hub-and-spoke network, the VPCs connect to a central router called Transit Gateway (TGW). An attachment is the connection that lets packets enter and leave the gateway from a particular network. LabFlow can attach production, development and shared services separately. Fifty VPCs need fifty such attachments. A subnet route takes the packet to the hub, where the gateway makes a second routing decision.',
      'Trong mô hình trục và nan hoa (hub-and-spoke), các VPC nối với bộ định tuyến trung tâm Transit Gateway (TGW). Đường gắn (attachment) là kết nối cho gói tin ra vào trạm từ một mạng cụ thể. LabFlow có thể gắn riêng mạng sản xuất, phát triển và dịch vụ chung. Năm mươi VPC cần 50 đường gắn như vậy. Tuyến ở subnet đưa gói tới trạm, tại đó TGW tra đường thêm lần nữa.'),
    p('A booking request for shared DNS arrives through the production attachment. Its association tells TGW which table to consult. Each attachment can be associated with one table at a time. How does that table know where DNS lives? Propagation lets the shared attachment advertise its reachable range into selected tables, including the ones for production and development.',
      'Khi ứng dụng đặt phòng hỏi DNS chung, gói vào trạm qua đường gắn sản xuất. Liên kết bảng (association) cho TGW biết cần tra bảng nào. Mỗi đường gắn chỉ liên kết với một bảng tại một thời điểm. Vậy bảng ấy biết DNS nằm đâu bằng cách nào? Nhờ lan truyền tuyến (propagation), đường gắn của mạng chung đưa dải địa chỉ có thể tới vào các bảng được chọn, kể cả bảng sản xuất và phát triển.'),
    soDo('A[Prod] --> B[Table P]\n  C[Dev] --> D[Table N]\n  B --> E[Shared]\n  D --> E\n  E --> F[Table S]\n  F --> A\n  F --> C',
      'A[Sản xuất] --> B[Bảng P]\n  C[Phát triển] --> D[Bảng N]\n  B --> E[Dùng chung]\n  D --> E\n  E --> F[Bảng S]\n  F --> A\n  F --> C'),
    p('In the diagram, production uses table P, development and staging use N, and Shared uses S. The shared range appears in P and N, so both environments can send queries. For replies, S needs the application ranges. The shared service also needs rules that prevent hosts there from forwarding traffic between environments.',
      'Trong sơ đồ, sản xuất dùng bảng P, phát triển và staging dùng N, còn mạng chung dùng S. Dải mạng chung xuất hiện trong P và N nên cả hai môi trường đều gửi được truy vấn. Muốn trả lời, S phải có dải của các ứng dụng. Đội cũng cần ngăn các máy dùng chung chuyển tiếp lưu lượng giữa hai môi trường.'),
    p('A blackhole route tells the gateway to discard traffic for a destination. LabFlow can put the production range in N as a blackhole and the test ranges in P. A longer matching prefix can override a broader drop, so the team needs to inspect the whole table. If a subnet only needs Shared, it can send just that range to the hub.',
      'Tuyến hố đen (blackhole) báo cho trạm huỷ gói đi tới một đích nhất định. LabFlow có thể đặt hố đen cho dải sản xuất ở N và các dải thử ở P. Tiền tố khớp dài hơn có thể thắng tuyến chặn rộng, nên đội cần xem cả bảng. Nếu subnet chỉ cần tới mạng chung, bạn có thể chỉ trỏ dải đó về trạm.'),
    loi('The team leaves automatic association and propagation enabled to make setup easier. Once the common table learns all the routes, a development host can have a path toward production. Before accepting a new attachment, the network team needs to know which table it will use and where its prefixes will appear.',
      'Đội để tự động gắn bảng và lan truyền tuyến vì nghĩ như vậy sẽ dễ thiết lập hơn. Khi bảng chung học hết các tuyến, máy dev có thể có đường tới sản xuất. Trước khi nhận đường gắn mới, đội mạng cần biết nó sẽ dùng bảng nào và tiền tố của nó xuất hiện ở đâu.'),
    h('Who owns the hub?', 'Ai quản lý trạm trung chuyển?'),
    p('The network account owns the TGW. Through AWS Resource Access Manager (RAM), the network team can share it with accounts or an organizational unit. The LabFlow team then requests an attachment using selected subnets. The owner can review the request, accept it and associate it with the right table.',
      'Tài khoản mạng sở hữu TGW. Qua AWS Resource Access Manager (RAM), đội mạng có thể chia sẻ trạm với các tài khoản hoặc một đơn vị tổ chức. Đội LabFlow xin gắn bằng các subnet đã chọn. Chủ trạm có thể xem yêu cầu, chấp nhận rồi liên kết với đúng bảng.'),
    p('This lets application teams use the hub while the network team retains control of the central tables. If every connection needs approval, automatic acceptance may be inappropriate. Keeping the associations, propagated ranges and static routes in infrastructure code makes it possible to review a proposed connection before it carries traffic.',
      'Như vậy đội ứng dụng dùng được trạm, còn đội mạng vẫn quản lý các bảng trung tâm. Nếu từng kết nối cần duyệt thì chế độ tự chấp nhận có thể không phù hợp. Khi lưu liên kết, dải lan truyền và tuyến tĩnh trong mã hạ tầng, người duyệt có thể xem đường mới sẽ tới đâu trước khi nó nhận lưu lượng.'),
    h('When a direct route is worth keeping', 'Khi nào đáng giữ đường đi thẳng?'),
    p('The bill depends on attachment time, data processing and transfer charges. In a hypothetical worksheet, processing costs 0.02 units per GB. At 500 GB the charge is 10 units. At 50,000 GB it reaches 1,000. For that busy pair, the team might compare a direct link with keeping all traffic on the hub.',
      'Hoá đơn phụ thuộc thời gian gắn, lượng dữ liệu xử lý và phí truyền. Trong bảng tính giả định, phí xử lý là 0,02 đơn vị mỗi GB. Với 500 GB, khoản này là 10 đơn vị. Tới 50.000 GB thì thành 1.000. Với cặp mạng bận như vậy, đội có lý do để so đường thẳng với phương án đưa hết qua trạm.'),
    p('Suppose the VPC has a summary route to TGW and a more specific route to a peer. The specific route wins. That can save processing costs, but it also changes the return path and can bypass a required inspection VPC. The team needs to know which traffic must be inspected before approving the shortcut.',
      'Giả sử VPC có tuyến tổng tới TGW và tuyến cụ thể hơn tới mạng ngang hàng. Tuyến cụ thể sẽ thắng. Cách này có thể giảm phí xử lý nhưng cũng đổi đường về và có thể bỏ qua VPC kiểm tra bắt buộc. Trước khi duyệt đường tắt, đội cần biết luồng nào phải qua kiểm tra.'),
    p('The Target incident illustrates why a supplier’s access matters. For LabFlow, ask how far a compromised test machine could reach. Separate routing tables and narrow security groups reduce that reach. Flow logs help diagnose failures, including a missing return route that can look like a firewall block from the application’s point of view.',
      'Sự cố Target cho thấy vì sao cần để ý quyền của nhà cung cấp. Với LabFlow, bạn thử hỏi nếu máy thử bị chiếm thì có thể tới đâu. Tách bảng tuyến và thu hẹp nhóm bảo mật giúp giới hạn phạm vi ấy. Nhật ký luồng còn giúp tìm lỗi thiếu tuyến về, vốn có thể trông giống lỗi tường lửa khi nhìn từ ứng dụng.'),
  ],
  may: true, phut: 30,
  viec: [
    ['Draw Prod, Dev, Staging and Shared. Put the associations and propagated routes in three tables. Mark explicit drops.', 'Vẽ Prod, Dev, Staging và Shared. Điền bảng liên kết và tuyến lan truyền vào ba bảng. Đánh dấu tuyến huỷ.'],
    ['Predict the six lookups. Save the example as routes.js and run node routes.js. Each row represents a packet that has already reached the hub.', 'Dự đoán sáu lượt tra. Lưu ví dụ thành routes.js rồi chạy node routes.js. Mỗi dòng là một gói đã tới trạm.'],
    ['Calculate the full mesh for fifteen VPCs and processing for 20 TB using 1 TB = 1,000 GB. Check what happens if S loses the production route.', 'Tính số đường cho 15 VPC và phí xử lý 20 TB với 1 TB = 1.000 GB. Xét chuyện gì xảy ra nếu S mất tuyến sản xuất.'],
  ],
  giai: [
    p('This model checks exact destination blocks. It does not perform general prefix matching. A real packet must first have a subnet route to the hub. Without that route a prohibited packet can stop before reaching a blackhole.',
      'Mô hình xét đúng các khối đích đã khai báo. Nó không thực hiện khớp tiền tố tổng quát. Gói thật phải có tuyến từ subnet tới trạm. Thiếu tuyến ấy thì gói bị cấm có thể dừng trước khi tới hố đen.'),
    chay(`const shared = "10.72.0.0/16";
const prod = "10.64.0.0/16";
const dev = "10.68.0.0/16";
const staging = "10.69.0.0/16";
const association = { Prod: "P", Dev: "N", Staging: "N", Shared: "S" };
const tables = {
  P: { [shared]: "Shared", [dev]: "DROP", [staging]: "DROP" },
  N: { [shared]: "Shared", [prod]: "DROP" },
  S: { [prod]: "Prod", [dev]: "Dev", [staging]: "Staging" }
};
const ranges = { Prod: prod, Dev: dev, Shared: shared, Staging: staging };
function route(from, to) {
  return tables[association[from]][ranges[to]] ?? "NO ROUTE";
}
for (const [from, to] of [["Dev","Prod"], ["Prod","Dev"],
  ["Prod","Shared"], ["Shared","Prod"], ["Staging","Shared"], ["Shared","Staging"]]) {
  console.log(from, "->", to, route(from, to));
}
console.log("Mesh:", 15 * 14 / 2);
console.log("Processing:", 20000 * 0.02);`, `Dev -> Prod DROP
Prod -> Dev DROP
Prod -> Shared Shared
Shared -> Prod Prod
Staging -> Shared Shared
Shared -> Staging Staging
Mesh: 105
Processing: 400`),
    p('The mesh needs 105 links. Processing costs 400 units under the exercise assumption. Without the production entry in S, the call can reach Shared but its reply has no route back to Prod. Check the return path from the actual service subnet as well.',
      'Mạng đủ cặp cần 105 đường. Phí xử lý là 400 đơn vị theo giả định. Nếu S thiếu tuyến sản xuất, lượt gọi tới được Shared nhưng phản hồi không có đường về Prod. Hãy kiểm tra cả đường về từ subnet dịch vụ thật.'),
  ],
  tuKiem: [
    [['Can A reach C through a peering chain?', 'A tới C qua chuỗi peering được không?'], ['Peering connects only the two participating VPCs. B can talk to both neighbors, but it does not forward A’s traffic to C over those links.', 'Peering chỉ nối hai VPC tham gia. B có thể nói chuyện với cả hai bên nhưng không chuyển tiếp gói từ A sang C qua các đường ấy.']],
    [['What chooses the ingress table?', 'Điều gì chọn bảng tra đầu vào?'], ['The incoming attachment’s association chooses the table. A packet from production therefore uses P even when its destination is Shared.', 'Liên kết của đường gắn đầu vào chọn bảng. Vì thế gói từ sản xuất dùng P dù đích là mạng chung.']],
    [['What does propagation do?', 'Lan truyền tuyến làm gì?'], ['Propagation puts a reachable prefix into selected tables. Shared can advertise to both P and N without making production visible to development.', 'Lan truyền đưa tiền tố có thể tới vào các bảng được chọn. Mạng chung có thể quảng bá tới cả P và N mà không để dev thấy tuyến sản xuất.']],
    [['What if a more specific route exists?', 'Nếu có tuyến cụ thể hơn thì sao?'], ['A longer matching prefix can win over the summary. That is why a new direct route can bypass inspection even if the default route still points to the firewall.', 'Tiền tố khớp dài hơn có thể thắng tuyến tổng. Vì vậy tuyến trực tiếp mới có thể bỏ qua kiểm tra dù tuyến mặc định vẫn trỏ tới tường lửa.']],
  ],
  phongVan: [
    [['How would you isolate thirty accounts?', 'Em cách ly ba mươi tài khoản thế nào?'], ['“I’d share a gateway from the network account and separate routing tables by trust. I’d test that development can query shared DNS and receive a reply, but cannot reach production.”', '“Em sẽ chia sẻ trạm từ tài khoản mạng và tách bảng theo mức tin cậy. Em thử xem dev hỏi DNS chung và nhận được phản hồi nhưng không tới được sản xuất.”']],
    [['Would you add a shortcut for heavy traffic?', 'Em có thêm đường tắt cho tải lớn không?'], ['“I’d compare the processing charge with the cost of maintaining another route. If the shortcut skips inspection, I’d keep the current path until we can meet the same control on the new one.”', '“Em so phí xử lý với công duy trì thêm tuyến. Nếu đường tắt bỏ qua kiểm tra, em sẽ giữ đường cũ cho tới khi đường mới đáp ứng được cùng yêu cầu.”']],
  ],
  tiep: link('cloud-architecture','cloudarch-3-3-privatelink','Expose one service without connecting entire networks.','Cung cấp một dịch vụ mà không phải nối toàn bộ mạng.'),
  lien: [link('cloud-aws','aws-3-5-ket-noi','Cloud AWS · Network links','Cloud AWS · Kết nối mạng')],
});
