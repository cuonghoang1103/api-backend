import { bai, p, h, soDo, loi, link, mau, chay, bang } from './_chung.mjs';

export const cidr = bai({
  lead: ['Payments and logistics each started with 10.0.0.0/16 in separate AWS accounts. Six months later they need a private connection. Both networks also overlap the office. You can now explain why the connection fails and design an address plan that has room for a third team, a new zone and a merger.',
    'Đội thanh toán và kho vận đều chọn 10.0.0.0/16 trong hai tài khoản AWS riêng. Sáu tháng sau họ cần nối mạng riêng. Cả hai dải còn trùng mạng văn phòng. Bạn sẽ giải thích vì sao kết nối thất bại và quy hoạch địa chỉ đủ chỗ cho đội thứ ba, vùng khả dụng mới và cả việc sáp nhập.'],
  noiDung: [
    h('Start with the land you already own', 'Bắt đầu từ phần đất đã dùng'),
    p('LabFlow has separated accounts for payments and logistics. That protects access, but each team can still choose the same network addresses. Think of planning a town. Regions are districts, environments are neighborhoods, VPCs are blocks and subnets are rows of houses. An address should tell the delivery driver exactly which house to visit.',
      'LabFlow đã tách tài khoản cho thanh toán và kho vận. Quyền truy cập được cách ly nhưng hai đội vẫn có thể chọn cùng địa chỉ mạng. Bạn cứ hình dung bản đồ phân lô đô thị. Vùng là quận, môi trường là phường, VPC là khu phố, subnet là dãy nhà. Địa chỉ phải giúp người giao hàng tìm đúng căn nhà.'),
    p('The office already uses part of the available space, and a partner may be using another part. That is why planning starts with the existing networks. RFC 1918 identifies three private IPv4 ranges, 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. The shared range 100.64.0.0/10 serves a different purpose under RFC 6598. A team considering it for containers needs to check the networks those containers must reach.',
      'Văn phòng đã dùng một phần dải địa chỉ, đối tác có thể đang dùng phần khác. Vì thế bạn cần kiểm kê mạng hiện có trước khi chia. RFC 1918 quy định ba dải IPv4 riêng gồm 10.0.0.0/8, 172.16.0.0/12 và 192.168.0.0/16. Dải dùng chung 100.64.0.0/10 có mục đích khác theo RFC 6598. Nếu tính dùng cho container, đội cần rà những mạng mà container sẽ gọi tới.'),
    p('A VPC provides a private network in a region. Each AWS subnet belongs to an availability zone (AZ). A subnet with a route to an internet gateway is public. If a private application needs to download updates, it may use a NAT gateway instead. The route gives it a path, while a stateful security group and a stateless network ACL determine which traffic may pass.',
      'VPC cung cấp mạng riêng trong một vùng. Mỗi subnet AWS thuộc một vùng khả dụng (AZ). Subnet có tuyến tới cổng Internet là subnet công khai. Ứng dụng trong mạng riêng muốn tải bản cập nhật có thể đi qua cổng NAT. Tuyến cho biết đường đi, còn nhóm bảo mật có nhớ trạng thái và danh sách kiểm soát mạng NACL không nhớ trạng thái quyết định lưu lượng nào được qua.'),
    h('Read the slash before you count hosts', 'Đọc phần sau dấu gạch chéo trước khi đếm máy'),
    p('Classless Inter-Domain Routing (CIDR) uses an address and a prefix length to describe a block. Of the 32 bits in IPv4, the prefix fixes the bits shared by every address in the block. Each extra fixed bit halves the space. For instance, fixing sixteen of the 32 bits leaves sixteen bits for addresses. A /20 leaves twelve bits that can vary, giving 2 to the power of 12, or 4,096 addresses.',
      'CIDR biểu diễn một khối địa chỉ bằng địa chỉ đầu và độ dài tiền tố. Trong 32 bit của IPv4, tiền tố cho biết bao nhiêu bit đầu giống nhau trong cả khối. Cố định thêm một bit thì số địa chỉ giảm một nửa. Chẳng hạn, cố định mười sáu trong số 32 bit thì bạn còn mười sáu bit cho địa chỉ. Với /20, còn 12 bit được thay đổi nên khối có 2 mũ 12, tức 4.096 địa chỉ.'),
    bang([['Prefix','Tiền tố'],['Total','Tổng'],['Usable in one AWS subnet','Dùng được trong một subnet AWS']],
      ['/16','65,536','65,531'],['/20','4,096','4,091'],['/24','256','251'],['/28','16','11']),
    p('In an ordinary AWS IPv4 subnet, the first four addresses and the last one are reserved. For 10.64.0.0/24 those are .0, .1, .2, .3 and .255, so the usable range is .4 to .254. If the subnet begins at .16, the count starts there. Each new subnet has its own five reserved addresses.',
      'Trong subnet IPv4 thông thường trên AWS, bốn địa chỉ đầu và địa chỉ cuối được giữ lại. Với 10.64.0.0/24, đó là .0, .1, .2, .3 và .255 nên bạn dùng được từ .4 đến .254. Nếu subnet bắt đầu ở .16 thì bạn đếm từ .16. Mỗi subnet mới đều có năm địa chỉ giữ lại riêng.'),
    loi('The team chooses a /28 because ten servers should fit. Once a load balancer and extra interfaces use the remaining addresses, a new server has nowhere to go. To size the application subnet, count the addresses used by interfaces and pods as well as the machines you expect at peak time.',
      'Đội chọn /28 vì nghĩ mười máy thì vừa. Bộ cân bằng tải và giao diện mạng bổ sung dùng hết địa chỉ còn lại, nên đến lúc cần thêm máy thì không còn chỗ. Khi tính cỡ subnet ứng dụng, bạn cần tính cả địa chỉ giao diện và Pod bên cạnh số máy lúc cao điểm.'),
    h('Why overlap is hard to repair', 'Vì sao chồng lấn khó sửa?'),
    p('Now return to the two LabFlow accounts. Peering rejects overlapping VPC ranges, and a transit hub cannot reliably distinguish identical destinations. The office has the same problem over a VPN or a dedicated link. Even a smaller block can conflict. The whole of 10.0.0.0/24 sits inside 10.0.0.0/16.',
      'Quay lại hai tài khoản LabFlow, bạn sẽ thấy peering từ chối các VPC có dải giao nhau. Trạm trung chuyển cũng khó chọn đúng đích khi hai mạng dùng cùng địa chỉ. Nối văn phòng qua VPN hay đường riêng vẫn gặp lỗi ấy. Ngay cả khối nhỏ cũng có thể trùng vì toàn bộ 10.0.0.0/24 nằm trong 10.0.0.0/16.'),
    p('The primary IPv4 range of an existing VPC cannot simply be edited. A lasting fix may mean moving the database into a new VPC and switching DNS. If the teams only need to share one API, a private endpoint may suffice. Another option is private NAT with a distinct secondary range, although translating addresses can make it harder to identify the original caller.',
      'Bạn không thể sửa trực tiếp dải IPv4 chính của VPC đang chạy. Muốn giải quyết lâu dài, đội có thể phải chuyển cơ sở dữ liệu sang VPC mới rồi đổi DNS. Nếu chỉ cần chia sẻ một API, điểm cuối riêng có thể đã đủ. Một cách khác là dùng NAT riêng với dải phụ không trùng, nhưng dịch địa chỉ có thể khiến bạn khó nhận ra bên gọi ban đầu.'),
    h('Give the network team a pool', 'Giao kho địa chỉ cho đội mạng'),
    p('When two teams merge, the network engineer needs to compare the full intervals. A block that begins later can still sit inside a larger one. Recording the owner, purpose and next hop for each block tells the engineer who depends on it and whom to contact before a move.',
      'Khi hai đội sáp nhập, kỹ sư mạng cần so cả khoảng địa chỉ. Khối có địa chỉ đầu lớn hơn vẫn có thể nằm trong khối lớn. Nếu ghi chủ sở hữu, mục đích và chặng kế tiếp của mỗi khối, bạn sẽ biết ai đang phụ thuộc vào dải đó và cần liên hệ ai trước khi chuyển.'),
    p('Imagine two teams opening the same spreadsheet and claiming the same free block. VPC IP Address Manager (IPAM) lets a network account coordinate allocations and track usage. The team separates private and public scopes, then divides the private pool by region and environment. AWS Resource Access Manager can share a pool with the accounts that need it.',
      'Nếu hai đội cùng mở bảng tính, cả hai có thể chọn đúng một khối đang trống. VPC IPAM giúp tài khoản mạng điều phối cấp phát và theo dõi mức dùng. Đội tách phạm vi riêng và công khai, rồi chia kho riêng theo vùng và môi trường. Qua AWS Resource Access Manager, đội có thể chia sẻ kho cho các tài khoản cần dùng.'),
    soDo('A[10.64.0.0/10] --> B[Singapore /12]\n  A --> C[Tokyo /12]\n  B --> D[Prod /14]\n  B --> E[Non-prod /14]\n  D --> F[VPC /20]',
      'A[10.64.0.0/10] --> B[Singapore /12]\n  A --> C[Tokyo /12]\n  B --> D[Sản xuất /14]\n  B --> E[Thử /14]\n  D --> F[VPC /20]'),
    p('Instead of choosing an address in the template, the LabFlow team requests a block by pool ID and prefix length. A pool might allow requests from /20 through /24. The allocation process prevents a second request from getting the same block within that pool. Networks created elsewhere still need to be discovered and checked.',
      'Thay vì tự chọn địa chỉ trong mẫu, đội LabFlow xin cấp khối theo mã kho và độ dài tiền tố. Một kho có thể cho phép xin từ /20 tới /24. Quy trình cấp phát tránh giao cùng một khối hai lần trong kho đó. Với mạng tạo ở nơi khác, đội vẫn phải phát hiện và kiểm tra.'),
    mau('yaml','Type: AWS::EC2::VPC\nProperties:\n  Ipv4IpamPoolId: !Ref ProdPool\n  Ipv4NetmaskLength: 20'),
    p('This CloudFormation fragment is for reading only. ProdPool refers to a pool in the surrounding template. In the company plan, 10.0.0.0/12 stays with the office, 10.64.0.0/12 goes to Singapore, 10.80.0.0/12 to Tokyo and 10.128.0.0/10 stays available for future growth.',
      'Đây là đoạn CloudFormation để đọc hiểu, chưa chạy. ProdPool tham chiếu kho trong mẫu đầy đủ. Trong kế hoạch của công ty, 10.0.0.0/12 dành cho văn phòng, 10.64.0.0/12 cho Singapore, 10.80.0.0/12 cho Tokyo và 10.128.0.0/10 để dành cho tăng trưởng.'),
    p('Putting related networks together lets you summarize routes. The difference between 20 and 14 is six bits. A /14 therefore holds 2 to the power of 6, or 64 blocks of size /20. If all those blocks share a next hop, the team can advertise one summary. A more specific matching route still wins because the router chooses the longest matching prefix.',
      'Đặt các mạng liên quan liền nhau giúp bạn gộp tuyến. Hiệu giữa 20 và 14 là sáu bit. Vậy dải /14 chứa 2 mũ 6, tức 64 khối /20. Nếu tất cả cùng đi qua một chặng kế tiếp, đội có thể quảng bá một tuyến tổng. Khi có tuyến cụ thể hơn cũng khớp đích, bộ định tuyến chọn tuyến đó theo luật khớp tiền tố dài nhất.'),
    p('LabFlow may need another AZ or more addresses for Kubernetes pods. Prefix delegation lets the network allocate a block for use by a node, and a separate pod range may also help. Dual stack runs IPv4 and IPv6 together, so both paths need testing. The 2019 route leak affecting Cloudflare illustrates what can happen when a more specific route points the wrong way. When a public address is released, stale DNS records can also send traffic to the wrong destination.',
      'LabFlow có thể cần thêm AZ hoặc địa chỉ cho Pod Kubernetes. Cấp theo tiền tố cho phép giao một khối cho nút sử dụng, còn dải riêng cho Pod cũng có thể giúp ích. Dual stack chạy IPv4 và IPv6 song song nên đội cần thử cả hai đường. Sự cố rò tuyến ảnh hưởng Cloudflare năm 2019 cho thấy tác hại khi tuyến cụ thể hơn chỉ sai hướng. Khi trả IP công khai, bản ghi DNS cũ cũng có thể đưa lưu lượng tới nhầm đích.'),
  ],
  may: true, phut: 35,
  viec: [
    ['Check the three regional blocks for overlap. Split the first production /20 into three zones with web, app and database subnets of size /24.', 'Kiểm tra ba khối vùng có trùng không. Chia /20 sản xuất đầu tiên thành ba AZ, mỗi AZ có subnet web, ứng dụng và dữ liệu cỡ /24.'],
    ['Predict the spare percentage and the number of /20 blocks in the production summary. Save the example as plan.py and run python3 plan.py.', 'Dự đoán phần trăm còn trống và số khối /20 trong tuyến tổng sản xuất. Lưu ví dụ thành plan.py rồi chạy python3 plan.py.'],
    ['Explain why the original 10.0.0.0/16 fails the office check.', 'Giải thích vì sao dải 10.0.0.0/16 ban đầu trùng văn phòng.'],
  ],
  giai: [
    chay(`from ipaddress import ip_network

office, sg, tokyo = map(ip_network, ["10.0.0.0/12", "10.64.0.0/12", "10.80.0.0/12"])
regions = [office, sg, tokyo]
assert all(not a.overlaps(b) for i, a in enumerate(regions) for b in regions[i+1:])
prod = next(sg.subnets(new_prefix=14))
vpcs = list(prod.subnets(new_prefix=20))
vpc = vpcs[0]
blocks = list(vpc.subnets(new_prefix=24))
for i, block in enumerate(blocks[:9]):
    print("ABC"[i // 3], ["web", "app", "db"][i % 3], block, block.num_addresses - 5)
free = sum(block.num_addresses for block in blocks[9:])
print("Free:", free, f"({free / vpc.num_addresses:.2%})")
print("Prod:", len(vpcs), "VPCs in", prod)
print("Conflict:", office.overlaps(ip_network("10.0.0.0/16")))`, `A web 10.64.0.0/24 251
A app 10.64.1.0/24 251
A db 10.64.2.0/24 251
B web 10.64.3.0/24 251
B app 10.64.4.0/24 251
B db 10.64.5.0/24 251
C web 10.64.6.0/24 251
C app 10.64.7.0/24 251
C db 10.64.8.0/24 251
Free: 1792 (43.75%)
Prod: 64 VPCs in 10.64.0.0/14
Conflict: True`, 'python'),
    p('Nine of sixteen /24 blocks are used. Seven remain, giving 7 × 256 = 1,792 unallocated addresses. The nine subnets offer 9 × 251 = 2,259 usable addresses. The original /16 is inside the office /12. The production pool fits entirely in the Singapore block.',
      'Đã dùng chín trong 16 khối /24. Còn bảy khối, tức 7 × 256 = 1.792 địa chỉ chưa cấp. Chín subnet có 9 × 251 = 2.259 địa chỉ dùng được. Dải /16 cũ nằm trong /12 văn phòng. Kho sản xuất nằm trọn trong khối Singapore.'),
  ],
  tuKiem: [
    [['How many usable addresses in a /28?', 'Dải /28 dùng được bao nhiêu IP?'], ['An ordinary AWS subnet of that size has 16 addresses. After reserving five, eleven remain for interfaces, so the number of servers may be lower.', 'Subnet cỡ này trên AWS có 16 địa chỉ. Trừ 5 địa chỉ giữ lại, bạn còn 11 cho giao diện mạng nên số máy có thể ít hơn.']],
    [['Does a different account prevent overlap?', 'Khác tài khoản có tránh trùng dải không?'], ['Separate accounts can both use the same prefix. The conflict becomes visible when the teams try to route traffic between them.', 'Hai tài khoản riêng vẫn có thể chọn cùng tiền tố. Đến lúc các đội định tuyến qua lại thì xung đột mới lộ ra.']],
    [['Why keep free blocks together?', 'Vì sao chừa khối liền nhau?'], ['A larger subnet needs a contiguous block aligned to its prefix. Scattered free addresses may add up to enough space without forming a usable block.', 'Subnet lớn cần một khối liền nhau đúng ranh giới tiền tố. Các địa chỉ trống rải rác có thể đủ về số lượng mà vẫn không ghép được thành khối.']],
    [['Which route wins for 10.64.1.4?', 'Tuyến nào thắng với 10.64.1.4?'], ['Both 10.64.0.0/14 and 10.64.1.0/24 match. The /24 wins because it fixes more of the destination bits.', 'Cả 10.64.0.0/14 và 10.64.1.0/24 đều khớp. Tuyến /24 thắng vì cố định nhiều bit của địa chỉ đích hơn.']],
  ],
  phongVan: [
    [['How would you connect overlapping VPCs?', 'Em nối hai VPC trùng dải thế nào?'], ['“I’d ask whether the teams need one API or full network access. For one API I’d consider a private endpoint. For general connectivity I’d plan a move to distinct ranges and rehearse the DNS switch.”', '“Em sẽ hỏi hai đội cần gọi một API hay nối cả mạng. Nếu chỉ gọi API, em cân nhắc điểm cuối riêng. Muốn nối tổng quát thì em lập kế hoạch chuyển sang dải khác và diễn tập đổi DNS.”']],
    [['How would you prevent a repeat?', 'Em ngăn lỗi tái diễn thế nào?'], ['“I’d check the office and partner ranges first. Then I’d let teams request a block from the appropriate pool so we can see existing allocations before anyone creates a VPC.”', '“Em sẽ kiểm tra dải văn phòng và đối tác trước. Sau đó em cho các đội xin khối từ kho phù hợp để mình biết dải nào đã được cấp trước khi tạo VPC.”']],
  ],
  tiep: link('cloud-architecture','cloudarch-3-2-hub-spoke','Connect the VPCs and control what each can reach.','Nối VPC và kiểm soát từng mạng tới được đâu.'),
  lien: [link('cloud-aws','aws-3-1-vpc-subnet','Cloud AWS · VPC and subnet','Cloud AWS · VPC và mạng con')],
});
