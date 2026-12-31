import { bai, p, h, soDo, loi, link, mau, chay, bang } from './_chung.mjs';

export const cidr = bai({
  lead: ['Payments and logistics each started with 10.0.0.0/16 in separate AWS accounts. Six months later they need a private connection. Both networks also overlap the office. You can now explain why the connection fails and design an address plan that has room for a third team, a new zone and a merger.',
    'Đội thanh toán và kho vận đều chọn 10.0.0.0/16 trong hai tài khoản AWS riêng. Sáu tháng sau họ cần nối mạng riêng. Cả hai dải còn trùng mạng văn phòng. Bạn sẽ giải thích vì sao kết nối thất bại và quy hoạch địa chỉ đủ chỗ cho đội thứ ba, vùng khả dụng mới và cả việc sáp nhập.'],
  noiDung: [
    h('Start with the land you already own', 'Bắt đầu từ phần đất đã dùng'),
    p('Think of an urban plan. The company has a large plot. Regions are districts, environments are neighborhoods, VPCs are blocks and subnets are rows of houses. An address identifies one house. If two neighborhoods use the same numbers, a delivery driver needs more information than the address alone.',
      'Hãy hình dung bản đồ phân lô đô thị. Công ty có một khu đất lớn. Vùng là quận, môi trường là phường, VPC là khu phố, mạng con là dãy nhà. Mỗi IP chỉ một căn nhà. Nếu hai phường dùng cùng số nhà, người giao hàng cần thêm thông tin ngoài địa chỉ.'),
    p('Inventory the office, data center, existing VPCs and partner networks first. The private IPv4 ranges in RFC 1918 are 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. The shared range 100.64.0.0/10 has a different purpose under RFC 6598. If you consider it for containers, check every network it must communicate with.',
      'Bạn hãy kiểm kê văn phòng, trung tâm dữ liệu, VPC hiện có và mạng đối tác trước. Ba dải IPv4 riêng theo RFC 1918 là 10.0.0.0/8, 172.16.0.0/12 và 192.168.0.0/16. Dải dùng chung 100.64.0.0/10 có mục đích khác theo RFC 6598. Nếu tính dùng cho container, hãy rà mọi mạng cần liên lạc.'),
    p('A VPC is a private network within a region. Each AWS subnet belongs to one availability zone (AZ). A public subnet has a route to an internet gateway. Private workloads may use a NAT gateway for outbound access. A route determines the path, while a stateful security group and a stateless network ACL control traffic at different boundaries.',
      'VPC là mạng riêng trong một vùng. Mỗi subnet AWS thuộc một vùng khả dụng (AZ). Subnet công khai có tuyến tới cổng Internet. Ứng dụng trong mạng riêng có thể dùng cổng NAT để đi ra. Tuyến quyết định đường đi, còn nhóm bảo mật có nhớ trạng thái và danh sách kiểm soát mạng NACL không nhớ trạng thái kiểm soát lưu lượng ở các ranh giới khác nhau.'),
    h('Read the slash before you count hosts', 'Đọc phần sau dấu gạch chéo trước khi đếm máy'),
    p('Classless Inter-Domain Routing (CIDR) expresses a network as an address and prefix length. IPv4 has 32 bits. The prefix fixes the network bits, leaving 32 minus the prefix for addresses inside the block. Each extra prefix bit halves the block. A /20 leaves twelve bits, so the block contains 2 to the power of 12, or 4,096 addresses.',
      'CIDR biểu diễn mạng bằng địa chỉ và độ dài tiền tố. IPv4 có 32 bit. Tiền tố cố định phần mạng, còn 32 trừ độ dài tiền tố là số bit cho địa chỉ trong khối. Thêm một bit tiền tố thì khối giảm một nửa. Dải /20 còn 12 bit nên có 2 mũ 12, tức 4.096 địa chỉ.'),
    bang([['Prefix','Tiền tố'],['Total','Tổng'],['Usable in one AWS subnet','Dùng được trong một subnet AWS']],
      ['/16','65,536','65,531'],['/20','4,096','4,091'],['/24','256','251'],['/28','16','11']),
    p('In an ordinary AWS IPv4 subnet, reserve the first four addresses and the last one. For 10.64.0.0/24 those are .0, .1, .2, .3 and .255. The usable interval runs from .4 to .254. For a subnet starting at .16, count from .16 instead. Subtract five for each subnet you create, not once for the entire VPC.',
      'Trong subnet IPv4 thông thường trên AWS, hãy trừ bốn địa chỉ đầu và địa chỉ cuối. Với 10.64.0.0/24, đó là .0, .1, .2, .3 và .255. Khoảng dùng được từ .4 đến .254. Nếu subnet bắt đầu ở .16 thì đếm từ .16. Mỗi subnet tạo ra đều phải trừ năm địa chỉ riêng.'),
    loi('A team chooses a /28 because it only needs ten servers. A load balancer and additional interfaces consume the remaining addresses. Scaling then fails. Count interfaces, pods and spare capacity as well as machines.',
      'Đội chọn /28 vì nghĩ chỉ cần mười máy. Bộ cân bằng tải và giao diện mạng bổ sung dùng hết địa chỉ còn lại. Khi cần tăng tải thì không thêm được máy. Hãy tính cả giao diện, Pod và phần dự phòng.'),
    h('Why overlap is hard to repair', 'Vì sao chồng lấn khó sửa?'),
    p('Peering rejects overlapping VPC ranges. A transit hub cannot reliably choose between two identical destinations. A VPN or a dedicated connection to the office has the same addressing problem. Even a small overlap matters. The whole of 10.0.0.0/24 sits inside 10.0.0.0/16.',
      'Peering từ chối hai VPC có dải chồng lấn. Trạm trung chuyển không thể chọn đúng giữa hai đích giống nhau. VPN hay đường riêng về văn phòng cũng gặp vấn đề địa chỉ ấy. Chỉ trùng một phần nhỏ đã đáng ngại. Toàn bộ 10.0.0.0/24 nằm trong 10.0.0.0/16.'),
    p('You cannot simply edit the primary IPv4 range of an existing VPC. A long-term fix may involve a new VPC, a database migration and a DNS cutover. For a limited service, consider a private endpoint. For a translated path, consider private NAT and a non-overlapping secondary range. Check how the application identifies clients when their addresses are translated.',
      'Bạn không thể sửa trực tiếp dải IPv4 chính của VPC đang chạy. Cách sửa lâu dài có thể cần VPC mới, chuyển cơ sở dữ liệu và đổi DNS. Nếu chỉ cần một dịch vụ, hãy cân nhắc điểm cuối riêng. Với đường dịch địa chỉ, có thể dùng NAT riêng và dải phụ không trùng. Hãy xem ứng dụng nhận diện khách thế nào khi địa chỉ đã bị dịch.'),
    h('Give the network team a pool', 'Giao kho địa chỉ cho đội mạng'),
    p('When two teams merge, compare the full ranges rather than just the first address. A block that begins later can still sit inside a larger one. Record the owner, intended use and next hop for each allocation so the network team knows whom to contact before moving it.',
      'Khi sáp nhập hai đội, hãy so cả dải thay vì chỉ xem địa chỉ đầu. Khối bắt đầu muộn hơn vẫn có thể nằm trong khối lớn. Ghi chủ sở hữu, mục đích và chặng kế tiếp để đội mạng biết liên hệ ai trước khi chuyển dải.'),
    p('A spreadsheet can be stale by the time a second team opens it. VPC IP Address Manager (IPAM) can allocate ranges and track usage across accounts. Delegate management to a network account. Keep private and public scopes distinct, then divide the private pool by region and environment. Share the appropriate pool through AWS Resource Access Manager.',
      'Bảng tính có thể đã cũ khi đội thứ hai mở ra. VPC IPAM quản lý, cấp phát và theo dõi địa chỉ qua nhiều tài khoản. Hãy uỷ quyền cho tài khoản mạng. Tách phạm vi riêng và công khai, rồi chia kho riêng theo vùng và môi trường. Chia sẻ kho phù hợp qua AWS Resource Access Manager.'),
    soDo('A[10.64.0.0/10] --> B[Singapore /12]\n  A --> C[Tokyo /12]\n  B --> D[Prod /14]\n  B --> E[Non-prod /14]\n  D --> F[VPC /20]',
      'A[10.64.0.0/10] --> B[Singapore /12]\n  A --> C[Tokyo /12]\n  B --> D[Sản xuất /14]\n  B --> E[Thử /14]\n  D --> F[VPC /20]'),
    p('In infrastructure code, request a pool ID and prefix length instead of hard-coding a network. A team might allow requests between /20 and /24. The allocation prevents a second request from receiving the same block in that pool. Existing networks outside the allocation workflow still need discovery and review.',
      'Trong mã hạ tầng, hãy yêu cầu mã kho và độ dài tiền tố thay vì ghi cứng dải mạng. Đội có thể cho xin từ /20 tới /24. Quy trình cấp phát tránh giao cùng khối hai lần trong kho. Mạng tạo ngoài quy trình vẫn cần được phát hiện và rà soát.'),
    mau('yaml','Type: AWS::EC2::VPC\nProperties:\n  Ipv4IpamPoolId: !Ref ProdPool\n  Ipv4NetmaskLength: 20'),
    p('This is a CloudFormation fragment for reading only. ProdPool stands for a pool reference in the surrounding template. For the company plan, reserve 10.0.0.0/12 for the office, 10.64.0.0/12 for Singapore, 10.80.0.0/12 for Tokyo and 10.128.0.0/10 for future growth.',
      'Đây là đoạn CloudFormation để đọc hiểu, chưa chạy. ProdPool tham chiếu kho trong mẫu đầy đủ. Kế hoạch công ty dành 10.0.0.0/12 cho văn phòng, 10.64.0.0/12 cho Singapore, 10.80.0.0/12 cho Tokyo và 10.128.0.0/10 cho tăng trưởng.'),
    p('Keep related networks contiguous so you can summarize routes. A /14 holds 2 raised to the difference between 20 and 14, or 64 blocks of size /20. You can advertise one summary for the production pool if the same next hop serves every destination. More specific routes win under longest prefix match.',
      'Hãy để mạng liên quan liền khối để gộp tuyến. Dải /14 chứa 2 mũ hiệu giữa 20 và 14, tức 64 khối /20. Có thể quảng bá một tuyến tổng cho kho sản xuất nếu mọi đích dùng chung chặng kế tiếp. Theo luật khớp tiền tố dài nhất, tuyến cụ thể hơn sẽ thắng.'),
    p('Leave space for another AZ and for pods using VPC addresses. Consider prefix delegation or a separate pod range where appropriate. Dual stack runs IPv4 and IPv6 together. Check the entire path before relying on IPv6. The 2019 route leak affecting Cloudflare illustrates the cost of an incorrect specific route. When releasing a public address, also remove obsolete DNS references.',
      'Hãy chừa chỗ cho AZ mới và Pod dùng địa chỉ VPC. Cân nhắc cấp theo tiền tố hoặc dải Pod riêng khi phù hợp. Dual stack chạy IPv4 và IPv6 song song. Hãy kiểm tra cả đường đi trước khi dựa vào IPv6. Sự cố rò tuyến ảnh hưởng Cloudflare năm 2019 cho thấy tác hại của tuyến cụ thể bị quảng bá sai. Khi trả IP công khai, nhớ dọn bản ghi DNS cũ.'),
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
    [['How many usable addresses in a /28?', 'Dải /28 dùng được bao nhiêu IP?'], ['In a standard AWS subnet, sixteen minus five leaves eleven.', 'Subnet AWS thông thường có 16 trừ 5 còn 11.']],
    [['Does a different account prevent overlap?', 'Khác tài khoản có tránh trùng dải không?'], ['No. The two teams can independently choose the same prefix.', 'Không. Hai đội có thể tự chọn cùng tiền tố.']],
    [['Why keep free blocks together?', 'Vì sao chừa khối liền nhau?'], ['A future larger subnet needs a contiguous aligned range.', 'Subnet lớn hơn sau này cần một dải liền khối đúng ranh giới.']],
    [['Which route wins for 10.64.1.4?', 'Tuyến nào thắng với 10.64.1.4?'], ['Between 10.64.0.0/14 and 10.64.1.0/24, the /24 is more specific.', 'Giữa 10.64.0.0/14 và 10.64.1.0/24, tuyến /24 cụ thể hơn.']],
  ],
  phongVan: [
    [['How would you connect overlapping VPCs?', 'Em nối hai VPC trùng dải thế nào?'], ['“I’d ask which service needs access. A private endpoint may solve that narrow case. For general connectivity I’d plan a migration to distinct ranges.”', '“Em sẽ hỏi cần truy cập dịch vụ nào. Điểm cuối riêng có thể giải quyết trường hợp hẹp. Muốn nối tổng quát thì em lên kế hoạch chuyển sang dải riêng.”']],
    [['How would you prevent a repeat?', 'Em ngăn lỗi tái diễn thế nào?'], ['“I’d inventory existing ranges and make teams request allocations from a shared pool. I’d check partner and office networks before approving the plan.”', '“Em kiểm kê dải hiện có rồi cho các đội xin cấp từ kho chung. Trước khi duyệt, em sẽ kiểm tra cả mạng đối tác và văn phòng.”']],
  ],
  tiep: link('cloud-architecture','cloudarch-3-2-hub-spoke','Connect the VPCs and control what each can reach.','Nối VPC và kiểm soát từng mạng tới được đâu.'),
  lien: [link('cloud-aws','aws-3-1-vpc-subnet','Cloud AWS · VPC and subnet','Cloud AWS · VPC và mạng con')],
});
