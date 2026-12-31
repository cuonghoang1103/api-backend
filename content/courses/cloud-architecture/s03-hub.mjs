import { bai, p, h, soDo, loi, link, chay } from './_chung.mjs';

export const hub = bai({
  lead: ['A finance platform has twelve VPCs for payments, reconciliation, reports and testing. The network team needs shared DNS without letting development reach production. You’ll compare direct connections with a central router, read the tables in both directions and calculate the cost of sending a large dataset through the hub.',
    'Nền tảng tài chính có 12 VPC cho thanh toán, đối soát, báo cáo và thử nghiệm. Đội mạng cần DNS dùng chung nhưng không muốn dev tới được sản xuất. Bạn sẽ so đường nối trực tiếp với bộ định tuyến trung tâm, đọc bảng hai chiều và tính phí đưa tập dữ liệu lớn qua trạm trung chuyển.'],
  noiDung: [
    h('A direct link stops at the other end', 'Đường nối trực tiếp dừng ở đầu bên kia'),
    p('Three houses need three cables to connect every pair. Twelve houses need sixty-six. In a cloud network, VPC peering provides a private connection between two VPCs. If A peers with B and B peers with C, A cannot reach C through B. Peering is non-transitive. You need a direct A–C connection or a routing architecture that supports transit.',
      'Ba nhà cần ba sợi dây để nối từng cặp. Mười hai nhà cần 66 sợi. Trong mạng đám mây, VPC peering nối riêng hai VPC. Nếu A nối B và B nối C, A không thể đi qua B để tới C. Peering không bắc cầu (non-transitive). Bạn cần nối thẳng A với C hoặc dùng kiến trúc hỗ trợ trung chuyển.'),
    p('The networks must have distinct address ranges. Each side needs a route to the other and rules allowing the intended traffic. A working connection between two pairs proves little about a third pair. Draw each permitted path and its return before counting the links.',
      'Hai mạng phải có dải địa chỉ khác nhau. Mỗi bên cần tuyến tới bên kia và quy tắc cho phép lưu lượng dự kiến. Hai cặp kết nối được chưa nói lên gì về cặp thứ ba. Hãy vẽ từng đường được phép và chiều về trước khi đếm.'),
    p('A full mesh connects every pair. Each of n networks needs n − 1 neighbors, and counting both ends counts every link twice. Divide by two. Ten VPCs require 10 × 9 ÷ 2 = 45 links. Twenty require 190 and fifty require 1,225. The operational problem is keeping both ends of each connection consistent as the network grows.',
      'Mạng nối đủ cặp (full mesh) nối mọi cặp VPC. Mỗi mạng trong n mạng cần n − 1 hàng xóm. Đếm cả hai đầu thì mỗi đường bị tính hai lần nên phải chia đôi. Mười VPC cần 10 × 9 ÷ 2 = 45 đường. Hai mươi cần 190 và năm mươi cần 1.225. Khó nhất là giữ hai đầu mỗi đường nhất quán khi mạng lớn lên.'),
    h('Which table sees the packet?', 'Gói tin được tra trong bảng nào?'),
    p('In a hub-and-spoke design, each VPC connects to a central Transit Gateway (TGW) through an attachment. Fifty VPCs now need fifty VPC attachments. The hub can also connect other networks. A route in a subnet table sends traffic to the hub, and a second lookup at the hub chooses the outgoing attachment.',
      'Trong mô hình trục và nan hoa (hub-and-spoke), mỗi VPC có một đường gắn (attachment) tới Transit Gateway (TGW) trung tâm. Năm mươi VPC giờ cần 50 đường gắn VPC. Trạm còn có thể nối các mạng khác. Tuyến ở subnet đưa lưu lượng tới trạm, lần tra thứ hai ở trạm chọn đường gắn đi ra.'),
    p('Association selects the table used for traffic entering through an attachment. An attachment can have one associated table at a time. Propagation advertises its reachable prefixes into selected tables. One attachment can propagate into several tables. You can therefore let both production and development learn the shared network without advertising production to development.',
      'Association là gắn đường nối với bảng dùng để tra lưu lượng đi vào. Mỗi đường gắn chỉ liên kết với một bảng tại một thời điểm. Propagation là lan truyền tuyến, đưa tiền tố có thể tới vào các bảng được chọn. Một đường gắn có thể quảng bá vào nhiều bảng. Vì thế cả sản xuất lẫn phát triển đều có thể học mạng dùng chung mà dev không học tuyến sản xuất.'),
    soDo('A[Prod] --> B[Table P]\n  C[Dev] --> D[Table N]\n  B --> E[Shared]\n  D --> E\n  E --> F[Table S]\n  F --> A\n  F --> C',
      'A[Sản xuất] --> B[Bảng P]\n  C[Phát triển] --> D[Bảng N]\n  B --> E[Dùng chung]\n  D --> E\n  E --> F[Bảng S]\n  F --> A\n  F --> C'),
    p('Use three tables. Associate production with P, development and staging with N, and shared services with S. Propagate the shared prefix into P and N. Propagate the application ranges into S so that DNS replies can get back. Keep forwarding between environments disabled on shared hosts.',
      'Bạn dùng ba bảng. Gắn sản xuất với P, phát triển và staging với N, dịch vụ chung với S. Lan truyền tiền tố dùng chung vào P và N. Lan truyền dải ứng dụng vào S để trả lời DNS đi về được. Không cho máy dùng chung chuyển tiếp giữa các môi trường.'),
    p('A static blackhole route discards traffic to a specified destination. Add one for the production range in N and for the non-production ranges in P. A longer matching prefix can take precedence over a broad blackhole, so review the full table. In the source subnet, route only the shared range to the hub when that is all the team needs.',
      'Tuyến hố đen (blackhole) tĩnh huỷ lưu lượng tới đích chỉ định. Thêm tuyến cho dải sản xuất ở N và dải ngoài sản xuất ở P. Tiền tố khớp dài hơn có thể thắng hố đen rộng, nên phải rà cả bảng. Ở subnet nguồn, chỉ trỏ dải dùng chung về trạm nếu đội chỉ cần tới đó.'),
    loi('A team leaves automatic association and propagation on because attaching a VPC is easier that way. The common table learns routes between environments. A test host now has a path toward production. Check the default settings and inspect both the VPC and TGW tables before allowing a new attachment.',
      'Đội để tự gắn và tự lan truyền vì nghĩ như vậy nối VPC dễ hơn. Bảng chung học tuyến giữa các môi trường. Máy thử giờ có đường tới sản xuất. Hãy xem cấu hình mặc định và kiểm tra cả bảng VPC lẫn TGW trước khi duyệt đường gắn mới.'),
    h('Who owns the hub?', 'Ai quản lý trạm trung chuyển?'),
    p('Put the TGW in a network account. AWS Resource Access Manager (RAM) can share it with accounts or an organizational unit. The network team creates a resource share for the gateway. The workload team requests an attachment using selected subnets. The owner can review the request, accept it and associate the attachment with the intended table.',
      'Đặt TGW trong tài khoản mạng. AWS Resource Access Manager (RAM) có thể chia sẻ trạm với tài khoản hay đơn vị tổ chức. Đội mạng tạo phần chia sẻ cho trạm. Đội ứng dụng xin gắn bằng các subnet đã chọn. Chủ trạm xem xét, chấp nhận rồi gắn vào đúng bảng.'),
    p('Sharing the gateway lets a team use it without handing that team control of the central tables. If the owner wants to approve each connection, check the automatic acceptance setting. Record the association, propagation and static routes in infrastructure code so a reviewer can see what a new VPC will reach.',
      'Chia sẻ trạm cho đội sử dụng mà vẫn giữ quyền quản lý bảng trung tâm. Nếu chủ trạm muốn duyệt từng kết nối, hãy xem thiết lập tự chấp nhận. Ghi liên kết bảng, lan truyền và tuyến tĩnh trong mã hạ tầng để người duyệt biết VPC mới tới được đâu.'),
    h('When a direct route is worth keeping', 'Khi nào đáng giữ đường đi thẳng?'),
    p('Compare attachment time, processing volume and any transfer charges. In a hypothetical worksheet, assume 0.02 units per GB processed. At 500 GB the processing line is 10 units. At 50,000 GB it is 1,000. That difference can justify reviewing a direct link for two busy networks while keeping the hub for everyone else.',
      'Hãy so thời gian gắn, lượng xử lý và phí truyền. Trong bảng tính giả định, mỗi GB xử lý giá 0,02 đơn vị. Với 500 GB, khoản xử lý là 10 đơn vị. Với 50.000 GB, khoản ấy là 1.000. Chênh lệch này đáng để xem xét nối thẳng hai mạng bận trong khi vẫn dùng trạm cho các mạng còn lại.'),
    p('Suppose the VPC table has a summary pointing to the hub and a more specific route pointing to a peer. The longer prefix wins. Check the return direction and the security policy before using that shortcut. If traffic must pass through a central inspection VPC, the direct link could bypass the required inspection.',
      'Giả sử bảng VPC có tuyến tổng tới trạm và tuyến cụ thể hơn tới mạng ngang hàng. Tiền tố dài hơn thắng. Hãy kiểm tra chiều về và chính sách bảo mật trước khi dùng đường tắt. Nếu lưu lượng phải qua VPC kiểm tra tập trung thì đường thẳng có thể bỏ qua bước bắt buộc.'),
    p('The Target incident illustrates why access granted to one supplier deserves scrutiny. In your own design, ask what a compromised test host could reach. Separate routing domains, restrict security groups and review flow logs. A missing route in one direction can stop a legitimate exchange just as effectively as a firewall rule.',
      'Sự cố Target cho thấy vì sao cần rà quyền của nhà cung cấp. Trong thiết kế của mình, hãy hỏi máy thử bị chiếm có thể tới đâu. Tách miền định tuyến, giới hạn nhóm bảo mật và xem nhật ký luồng. Thiếu tuyến một chiều cũng có thể làm hỏng trao đổi hợp lệ như một luật tường lửa.'),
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
    [['Can A reach C through a peering chain?', 'A tới C qua chuỗi peering được không?'], ['No. A direct link or a transit router is required.', 'Không. Cần đường trực tiếp hoặc bộ định tuyến trung chuyển.']],
    [['What chooses the ingress table?', 'Điều gì chọn bảng tra đầu vào?'], ['The incoming attachment’s association selects the table.', 'Liên kết của đường gắn đi vào chọn bảng.']],
    [['What does propagation do?', 'Lan truyền tuyến làm gì?'], ['It advertises reachable ranges into selected tables.', 'Nó quảng bá dải có thể tới vào các bảng đã chọn.']],
    [['What if a more specific route exists?', 'Nếu có tuyến cụ thể hơn thì sao?'], ['It can win over the summary. Inspect the actual matching destination.', 'Nó có thể thắng tuyến tổng. Hãy xét đích thực sự khớp.']],
  ],
  phongVan: [
    [['How would you isolate thirty accounts?', 'Em cách ly ba mươi tài khoản thế nào?'], ['“I’d share a gateway from the network account, separate tables by trust and test both directions. A shared DNS service needs a return route to each caller.”', '“Em chia sẻ trạm từ tài khoản mạng, tách bảng theo mức tin cậy và thử hai chiều. DNS chung cần tuyến về từng bên gọi.”']],
    [['Would you add a shortcut for heavy traffic?', 'Em có thêm đường tắt cho tải lớn không?'], ['“I’d compare processing fees with the extra routing work. If the shortcut bypasses mandatory inspection I’d keep the approved path.”', '“Em sẽ so phí xử lý với công quản lý tuyến thêm. Nếu đường tắt bỏ qua kiểm tra bắt buộc thì em giữ đường đã duyệt.”']],
  ],
  tiep: link('cloud-architecture','cloudarch-3-3-privatelink','Expose one service without connecting entire networks.','Cung cấp một dịch vụ mà không phải nối toàn bộ mạng.'),
  lien: [link('cloud-aws','aws-3-5-ket-noi','Cloud AWS · Network links','Cloud AWS · Kết nối mạng')],
});
