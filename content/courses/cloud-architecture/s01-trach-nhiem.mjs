import { soDo, bai, h, p, bang, loi, link, mau } from './_chung.mjs';

const doi = ['Team', 'Đội bạn'];
const hang = ['Provider', 'Nhà cung cấp'];
const chung = ['Both', 'Cả hai'];

export default bai({
  lead: [
    'At two in the morning the booking database runs out of space. The engineer on duty calls the cloud provider. The provider says the storage service is healthy. Who checks the disk, who restores the bookings and who answers the customer? By the end of this lesson you’ll be able to assign those jobs before launch and compare the real cost of running PostgreSQL yourself with paying for a managed service.',
    'Hai giờ sáng, cơ sở dữ liệu đặt phòng hết chỗ trống. Kỹ sư trực gọi nhà cung cấp đám mây và được báo dịch vụ lưu trữ vẫn hoạt động bình thường. Ai kiểm tra ổ đĩa, ai phục hồi lượt đặt và ai trả lời khách hàng? Học xong bài này, bạn sẽ biết phân công các việc ấy trước khi ra mắt và so tổng chi phí tự vận hành PostgreSQL với thuê dịch vụ được quản lý.',
  ],
  noiDung: [
    h('Four places to live', 'Bốn kiểu chỗ ở'),
    p('The shared responsibility model tells you which jobs the provider takes on and which stay with your team. Choosing a service changes the work you have to staff, the risk you carry and the cost of operating the system. Start with a familiar question. When you move house, who fixes the roof and who keeps the keys safe?',
      'Mô hình trách nhiệm chia sẻ (shared responsibility model) cho biết nhà cung cấp nhận phần việc nào và đội bạn còn phải làm gì. Chọn dịch vụ cũng là chọn số việc cần người đảm nhận, mức rủi ro phải gánh và chi phí vận hành. Bạn thử nghĩ chuyện chuyển nhà. Ai sửa mái nhà và ai giữ chìa khoá?'),
    p('Running servers on premises is like buying land and building a house. You take care of everything from the foundations to the lock. Infrastructure as a service (IaaS) feels more like renting an empty house. The landlord looks after the structure. You furnish the rooms and decide who gets a key.',
      'Chạy máy chủ tại chỗ (on premises) giống mua đất xây nhà. Từ móng đến ổ khoá đều do bạn lo. Hạ tầng như dịch vụ (infrastructure as a service, IaaS) giống thuê nhà trống. Chủ nhà lo kết cấu, còn bạn sắm đồ trong phòng và quyết định giao chìa khoá cho ai.'),
    p('Platform as a service (PaaS) is closer to a serviced apartment. Maintenance is arranged and you bring your belongings. Software as a service (SaaS) feels like staying at a hotel. The room is ready to use, but even a five-star hotel cannot protect your valuables if you give someone the combination to the safe.',
      'Nền tảng như dịch vụ (platform as a service, PaaS) giống thuê căn hộ dịch vụ. Nội thất và bảo trì đã có người lo, bạn mang đồ cá nhân vào ở. Phần mềm như dịch vụ (software as a service, SaaS) giống ở khách sạn. Phòng đã sẵn sàng, nhưng khách sạn năm sao cũng khó giữ đồ cho bạn nếu bạn tự tiết lộ mã két sắt.'),
    h('Where the boundary moves', 'Ranh giới dịch chuyển thế nào?'),
    p('Read the nine layers from the bottom up. The table shows a typical division of work for a virtual machine, an application platform and a finished application. “Both” means you need to ask which controls the provider operates and which settings the customer owns. The service agreement and the actual configuration settle the details.',
      'Đọc chín tầng từ dưới lên, bạn sẽ thấy cách chia việc thường gặp. Chỗ ghi “cả hai” thì hãy xem thoả thuận dịch vụ và cấu hình thực tế để biết hãng vận hành cơ chế nào, khách hàng quản lý thiết lập nào.'),
    bang([['Layer', 'Tầng'], ['On site', 'Tại chỗ'], 'IaaS', 'PaaS', 'SaaS'],
      [['Hardware', 'Phần cứng'], doi, hang, hang, hang],
      [['Physical network', 'Mạng vật lý'], doi, hang, hang, hang],
      [['Virtualization', 'Ảo hoá'], doi, hang, hang, hang],
      [['Operating system', 'Hệ điều hành'], doi, doi, hang, hang],
      [['Runtime', 'Môi trường chạy'], doi, doi, chung, hang],
      [['Firewall rules', 'Luật tường lửa'], doi, doi, chung, chung],
      [['Access rights', 'Quyền truy cập'], doi, doi, doi, doi],
      [['Application code', 'Mã ứng dụng'], doi, doi, doi, hang],
      [['Customer data', 'Dữ liệu khách hàng'], doi, doi, doi, doi]),
    p('On an EC2 virtual machine, your team patches the guest operating system and installs the runtime. On a platform such as Cloud Run, the provider handles the host. If you ship a container image, you still need to update vulnerable libraries inside it. With a hosted application such as GitHub, you manage membership, repository permissions and the data you put there.',
      'Trên máy ảo EC2, đội bạn vá hệ điều hành khách và cài môi trường chạy. Với nền tảng như Cloud Run, nhà cung cấp lo máy chủ bên dưới. Nếu bạn đưa lên một ảnh container, bạn vẫn cần cập nhật thư viện có lỗ hổng bên trong. Với ứng dụng như GitHub, bạn quản lý thành viên, quyền trên kho mã và dữ liệu đưa lên đó.'),
    h('Security and the night shift', 'Bảo mật và ca trực đêm'),
    p('AWS distinguishes security of the cloud from security in the cloud. The provider secures the data center, power supply, hardware and virtualization layer. Your team decides who may read a booking, which network paths are open and how to protect data in transit and at rest. The service may supply the control, while you choose the policy.',
      'AWS phân biệt bảo mật của đám mây (security of the cloud) và bảo mật trong đám mây (security in the cloud). Nhà cung cấp bảo vệ trung tâm dữ liệu, nguồn điện, phần cứng và lớp ảo hoá. Đội bạn quyết định ai được đọc lượt đặt, đường mạng nào được mở và cách bảo vệ dữ liệu khi truyền cũng như khi lưu. Bạn chọn chính sách cho các cơ chế hãng cung cấp.'),
    p('Now repeat the exercise for operations. Who gets the disk alert? Who patches Linux tonight? Who checks whether yesterday’s backup can be restored? A provider can keep its platform healthy while your users are unable to book. Put a name next to each action and identify the person who will escalate a provider incident.',
      'Khi chia việc vận hành, bạn cần biết ai nhận cảnh báo ổ đĩa, ai vá Linux và ai thử phục hồi bản sao hôm qua. Nền tảng có thể vẫn khoẻ trong lúc người dùng không đặt được phòng. Hãy ghi tên người nhận từng việc và người báo sự cố cho nhà cung cấp.'),
    h('PostgreSQL on a VM or as a managed service?', 'Tự cài PostgreSQL hay dùng dịch vụ được quản lý?'),
    soDo(`A[Team] --> B[VM backup]
  A[Team] --> D[Set RDS schedule]
  D --> E[RDS backup]
  E --> C[Restore test]
  B --> C`,
      `A[Đội bạn] --> B[Bản sao VM]
  A[Đội bạn] --> D[Đặt lịch RDS]
  D --> E[Bản sao RDS]
  E --> C[Thử phục hồi]
  B --> C`),
    p('On EC2 you install PostgreSQL, patch the host, configure replicas, schedule backups and test recovery. You also watch storage growth and decide how to switch to a replica if the primary fails. These jobs recur even when the product has no new features to release.',
      'Trên EC2, đội bạn cài PostgreSQL, vá máy, cấu hình bản sao, lên lịch sao lưu và thử phục hồi. Đội còn theo dõi dung lượng và quyết định cách chuyển sang bản sao khi máy chính hỏng. Công việc cứ lặp lại ngay cả khi sản phẩm chưa có tính năng mới để phát hành.'),
    p('A managed database such as Amazon RDS or Google Cloud SQL takes on much of the underlying maintenance. Depending on the configuration, the provider can run scheduled backups and handle failover. Your team chooses the retention period and the level of redundancy, plans maintenance windows and verifies that recovery meets the business target.',
      'Dịch vụ được quản lý (managed service) như Amazon RDS hoặc Google Cloud SQL nhận nhiều việc bảo trì bên dưới. Tuỳ cấu hình, nhà cung cấp có thể sao lưu theo lịch và chuyển sang hệ thống dự phòng khi có lỗi (failover). Đội bạn chọn thời hạn lưu, mức dự phòng, lên lịch bảo trì và kiểm tra khả năng phục hồi có đạt mục tiêu nghiệp vụ không.'),
    p('Schema design, query tuning, access and network rules still need an owner. A replica may faithfully copy an accidental deletion. Ask how to recover the previous state and how to verify a booking after recovery. Those are questions the application team can answer with a drill.',
      'Thiết kế bảng, tối ưu truy vấn, quyền truy cập và quy tắc mạng vẫn cần người phụ trách. Bản sao có thể chép cả thao tác xoá nhầm. Bạn cần biết cách quay về trạng thái trước đó và kiểm tra lượt đặt sau phục hồi. Đội ứng dụng có thể trả lời bằng một buổi diễn tập.'),
    h('How much does a cheaper bill save?', 'Hoá đơn thấp hơn thì tiết kiệm được bao nhiêu?'),
    p('Consider a three-person team. For this exercise only, assume monthly bills of USD 80 for the VM and USD 140 for the managed option. The difference is USD 60. Now value engineering time at USD 20 per hour. Suppose the VM takes six hours each month for maintenance and the managed service takes two.',
      'Xét đội ba kỹ sư. Riêng trong ví dụ này, giả sử hoá đơn mỗi tháng là 80 USD cho máy ảo và 140 USD cho dịch vụ được quản lý. Chênh lệch là 60 USD. Tính giờ công kỹ sư ở mức 20 USD mỗi giờ. Giả sử máy ảo cần sáu giờ bảo trì mỗi tháng, còn dịch vụ được quản lý cần hai giờ.'),
    p('The VM costs 80 + 6 × 20 = USD 200. The managed option costs 140 + 2 × 20 = USD 180. Saving four hours is worth USD 80, enough to cover the extra USD 60 and leave USD 20. At three hours saved, the two choices break even. These are hypothetical inputs, independent of the LabFlow pilot budget.',
      'Máy ảo tốn 80 + 6 × 20 = 200 USD. Phương án được quản lý tốn 140 + 2 × 20 = 180 USD. Bốn giờ tiết kiệm trị giá 80 USD, đủ bù 60 USD tiền thuê tăng thêm và còn dư 20 USD. Tiết kiệm ba giờ thì hai bên hoà vốn. Đây là số giả định riêng, độc lập với ngân sách thử nghiệm LabFlow.'),
    p('Total cost of ownership (TCO) also includes the consequences of downtime. A two-hour outage can cost more than the monthly savings. Estimate that risk separately rather than pretending every month has an outage. Routine work that gives your product no competitive advantage is often called undifferentiated heavy lifting.',
      'Tổng chi phí sở hữu (total cost of ownership, TCO) còn tính cả hậu quả khi hệ thống ngừng hoạt động. Hai giờ gián đoạn có thể tốn hơn khoản tiết kiệm cả tháng. Bạn nên ước lượng riêng rủi ro đó vì đâu phải tháng nào cũng có sự cố. Công việc kỹ thuật nặng nhọc, lặp lại mà không tạo lợi thế cho sản phẩm thường được gọi là undifferentiated heavy lifting.'),
    p('A small team without a database specialist can often save time with a managed service. If you need a kernel setting or an extension the service cannot support, a VM may be the better choice. Open technologies such as PostgreSQL can make migration easier. Check extensions, export formats and recovery procedures before counting on portability.',
      'Đội nhỏ thiếu người chuyên về cơ sở dữ liệu thường tiết kiệm thời gian nhờ dịch vụ được quản lý. Nếu cần chỉnh nhân hệ điều hành hoặc cài phần mở rộng mà dịch vụ không hỗ trợ, máy ảo có thể hợp hơn. Công nghệ mở như PostgreSQL giúp việc chuyển đổi dễ hơn. Bạn vẫn cần kiểm tra phần mở rộng, định dạng xuất và cách phục hồi.'),
    loi('A team opens a database to the internet because it assumes a managed service will block unwanted connections. The provider runs the database, but the team has exposed it through its own rules. Restrict the permitted sources and verify access from both an approved and an unapproved network.',
      'Đội mở cơ sở dữ liệu ra Internet vì nghĩ dịch vụ được quản lý sẽ chặn kết nối không mong muốn. Nhà cung cấp vận hành cơ sở dữ liệu, nhưng chính quy tắc của đội khiến nó bị phơi ra ngoài. Hãy giới hạn nguồn được phép rồi kiểm tra từ cả mạng đã duyệt và mạng ngoài phạm vi đó.'),
    h('Read a policy as a promise about access', 'Đọc chính sách để biết quyền đã cấp'),
    p('Capital One reported that a configuration vulnerability allowed unauthorized access to customer data. In your own design, a compromised identity with broad permissions could expose more data than the application needs. When reviewing an application role, ask what an attacker could read with that role. A service that displays invoices needs a much narrower grant than full access to object storage.',
      'Capital One cho biết một lỗi cấu hình đã dẫn tới truy cập trái phép dữ liệu khách hàng. Trong hệ thống của bạn, nếu danh tính ứng dụng có quyền quá rộng bị chiếm dụng thì dữ liệu bị ảnh hưởng có thể vượt xa phần ứng dụng cần dùng. Khi rà vai trò của ứng dụng, bạn hãy hỏi nếu quyền đó rơi vào tay người khác thì họ đọc được gì. Dịch vụ hiển thị hoá đơn cần quyền hẹp hơn nhiều so với toàn quyền trên kho đối tượng.'),
    mau('json', `{
  "Effect": "Allow",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::example-invoices/issued/*"
}`),
    p('This example IAM statement grants reads of objects under the issued prefix in one example bucket. Compare it with an action of s3:* and a resource of *, which would grant far broader access. Check other grants and explicit denials before concluding what the identity can actually do. If it needs only one invoice, consider a narrower scope still.',
      'Mục chính sách IAM này cho phép đọc dưới tiền tố issued trong một kho mẫu. Dùng s3:* với tài nguyên * thì quyền rộng hơn nhiều. Hãy xem cả quyền cấp ở nơi khác và các lệnh từ chối trước khi kết luận quyền thực tế. Nếu chỉ cần một hoá đơn, bạn có thể thu hẹp thêm.'),
    p('For an EC2 application, review access to instance metadata and require IMDSv2 where compatible. For a private bucket, review public access blocking. If you want to investigate object reads, check that the relevant CloudTrail data events are being recorded. Each check needs an owner on your side.',
      'Trên EC2, hãy rà quyền truy cập siêu dữ liệu máy ảo và yêu cầu IMDSv2 khi tương thích. Với kho riêng, kiểm tra cơ chế chặn truy cập công khai. Muốn điều tra lượt đọc, bạn cần xác nhận CloudTrail có ghi sự kiện dữ liệu tương ứng. Đội bạn phải phân công người kiểm tra.'),
  ],
  phut: 25,
  viec: [
    ['Two engineers run a booking service with a static website, an API, PostgreSQL, image storage and email. Choose a service model for each and explain the choice.', 'Hai kỹ sư vận hành hệ thống đặt lịch gồm web tĩnh, API, PostgreSQL, kho ảnh và gửi thư. Chọn mô hình dịch vụ cho từng phần và giải thích.'],
    ['For each component, assign patching, backup and recovery. Mark three duties that stay with the team even if the provider manages the infrastructure.', 'Với mỗi thành phần, phân công vá lỗi, sao lưu và phục hồi. Đánh dấu ba việc đội vẫn phải làm dù nhà cung cấp quản lý hạ tầng.'],
    ['Read the sample policy. Does it grant permission to upload an invoice, read a draft or read an issued invoice? Explain each answer using the action and resource.', 'Đọc chính sách mẫu. Nó có cấp quyền tải hoá đơn lên, đọc bản nháp hay đọc hoá đơn đã phát hành không? Giải thích bằng hành động và tài nguyên.'],
  ],
  giai: [
    bang([['Part', 'Thành phần'], ['Provider', 'Nhà cung cấp'], ['Team', 'Đội bạn']],
      [['Static hosting', 'Web tĩnh'], ['Patch hosting', 'Vá nền lưu trữ'], ['Keep builds, redeploy', 'Giữ bản dựng, triển khai lại']],
      ['API · PaaS', ['Patch host', 'Vá máy chủ'], ['Patch image, roll back', 'Vá ảnh, quay lui']],
      ['PostgreSQL · RDS', ['Run configured backups', 'Sao lưu theo cấu hình'], ['Set retention, test restore', 'Chọn hạn lưu, thử phục hồi']],
      [['Object storage', 'Kho đối tượng'], ['Maintain storage', 'Bảo trì kho'], ['Keep copies, recover images', 'Giữ bản sao, phục hồi ảnh']],
      [['Email · SaaS', 'Thư · SaaS'], ['Patch mail service', 'Vá dịch vụ thư'], ['Save templates, retry safely', 'Lưu mẫu, gửi lại an toàn']]),
    p('This design saves the team from maintaining a mail server or database host. The engineers still control access, protect the network and verify recovery. Keep the booking record in PostgreSQL so a lost email can be regenerated without creating another reservation.',
      'Cách này giúp đội khỏi phải bảo trì máy chủ thư và máy chạy cơ sở dữ liệu. Hai kỹ sư vẫn quản lý quyền, bảo vệ mạng và kiểm chứng phục hồi. Hãy giữ lượt đặt trong PostgreSQL để có thể tạo lại thư bị mất mà không phát sinh lượt đặt khác.'),
    p('The statement allows a read under issued/. Uploading requires a different action. A draft under drafts/ falls outside the resource pattern. Those answers describe this statement alone.',
      'Mục chính sách cho phép đọc dưới issued/. Tải lên cần hành động khác. Bản nháp dưới drafts/ nằm ngoài mẫu tài nguyên. Các kết luận này chỉ xét mục chính sách đang đọc.'),
  ],
  tuKiem: [
    [['Who protects customer data in SaaS?', 'Ai bảo vệ dữ liệu khách hàng trong SaaS?'], ['The provider protects its service. Your team still classifies the data and controls user access and retention.', 'Nhà cung cấp bảo vệ dịch vụ. Đội bạn vẫn phân loại dữ liệu, quản lý quyền người dùng và thời hạn lưu.']],
    [['Does a managed database guarantee recovery?', 'Cơ sở dữ liệu được quản lý có bảo đảm phục hồi không?'], ['Recovery depends on the chosen settings and the failure. Test a restore against the business deadline.', 'Khả năng phục hồi phụ thuộc cấu hình và loại sự cố. Hãy thử khôi phục theo thời hạn nghiệp vụ.']],
    [['What if the managed option saves only two hours?', 'Nếu dịch vụ chỉ tiết kiệm hai giờ thì sao?'], ['Two hours at USD 20 save USD 40. That leaves USD 20 of the premium uncovered before considering risk.', 'Hai giờ ở mức 20 USD tiết kiệm 40 USD. Còn 20 USD chênh lệch chưa bù được trước khi xét rủi ro.']],
    [['Who patches a library inside your image?', 'Ai vá thư viện trong ảnh do bạn đóng gói?'], ['Your application team needs to rebuild and deploy the updated image even when the host is managed.', 'Đội ứng dụng cần dựng lại và triển khai ảnh đã cập nhật dù máy chủ có người quản lý.']],
  ],
  phongVan: [
    [['Why pay more for RDS?', 'Vì sao em chịu trả thêm cho RDS?'], ['“I’d compare the extra bill with the hours we spend patching, checking backups and covering incidents. If we save more than three hours in this example, we come out ahead even before counting downtime.”', '“Em sẽ so phần hoá đơn tăng thêm với giờ vá lỗi, kiểm tra sao lưu và trực sự cố. Trong ví dụ này, tiết kiệm hơn ba giờ là đã có lợi ngay cả khi chưa tính thời gian ngừng.”']],
    [['Where does the provider’s security responsibility end?', 'Trách nhiệm bảo mật của nhà cung cấp tới đâu?'], ['“It depends on the service. On a VM the provider protects the physical host and I patch the guest. On a managed database I still decide who can connect and what they can read. I’d check the actual service agreement before assigning work.”', '“Tuỳ dịch vụ ạ. Với máy ảo, hãng bảo vệ máy vật lý còn em vá hệ điều hành khách. Với cơ sở dữ liệu được quản lý, em vẫn quyết định ai được kết nối và đọc gì. Em sẽ xem thoả thuận dịch vụ trước khi phân công.”']],
  ],
  tiep: link('cloud-architecture', 'cloudarch-2-1-vi-sao-nhieu-tk', 'Chapter 2 starts with the case for separate accounts.', 'Chương 2 mở đầu bằng lý do cần tách tài khoản.'),
  lien: [
    link('cloud-container-security', 'ccs-1-1-shared-responsibility', 'Cloud & Container Security 1.1 · Shared responsibility', 'Bảo mật Cloud & Container 1.1 · Trách nhiệm chia sẻ'),
    link('deploy-vps', 'deploy-10-1-tao-sao-luu', 'Deploy to VPS · Backups', 'Deploy lên VPS · Sao lưu'),
  ],
});
