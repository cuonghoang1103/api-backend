import { bai, h, p, loi, soDo, mau, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["On Friday, a developer starts a test database and several machines. On Monday, LabFlow’s finance team sees a jump in spending but can’t find the owner. One report shows Prod, prod and PRD as separate lines. You’ll repair the reporting rules, set a useful alert and decide who pays when multiple teams share a network.", "Thứ Sáu, một lập trình viên bật cơ sở dữ liệu thử và vài máy. Thứ Hai, đội tài chính LabFlow thấy chi phí tăng nhưng không tìm được chủ. Báo cáo tách Prod, prod và PRD thành ba dòng. Bạn sẽ sửa quy tắc báo cáo, đặt cảnh báo hữu ích và xác định ai trả tiền khi nhiều đội dùng chung mạng."],
  noiDung: [
    h("The shared receipt", "Hoá đơn chung"),
    p("Imagine four roommates sharing a grocery bill. Each writes a name next to their items, but one uses initials and another leaves the field blank. The total is correct and the split is still impossible. An AWS tag is a key and value attached to a resource, such as Environment paired with dev. Owner and CostCenter answer different questions about the same purchase.",
      "Hình dung bốn người ở chung chia tiền siêu thị. Mỗi người ghi tên cạnh món của mình nhưng có người viết tắt, người để trống. Tổng tiền đúng mà vẫn khó chia. Nhãn AWS (tag) là cặp khoá và giá trị gắn với tài nguyên, chẳng hạn Environment đi với dev. Owner và CostCenter trả lời hai câu hỏi khác nhau về cùng khoản chi."),
    p("On Monday, the finance team starts with the linked account in Cost Explorer. Comparing the two weekends shows that the increase came from a database in dev. Even without an Owner tag, the team can now search that account’s inventory and look up the creation event to find the person who started it.",
      "Sáng thứ Hai, đội tài chính mở Cost Explorer rồi nhóm chi phí theo tài khoản thành viên. So hai cuối tuần, họ thấy khoản tăng đến từ cơ sở dữ liệu ở dev. Dù thiếu nhãn Owner, đội đã biết nên tìm trong danh sách tài nguyên nào và có thể tra sự kiện tạo để biết ai bật máy."),
    p("Why does the report still have no Environment column when the database already has that tag? The management account must activate the key for billing as a cost allocation tag, whether AWS or the team created it. If finance wants earlier months, check whether backfill is available and whether the resource carried that tag then. Adding it today cannot tell you who owned the resource last month.",
      "Vì sao báo cáo chưa có cột Environment dù cơ sở dữ liệu đã mang nhãn ấy? Tài khoản quản lý phải kích hoạt khoá cho báo cáo thanh toán dưới dạng nhãn phân bổ chi phí (cost allocation tag), dù AWS hay đội tự tạo. Nếu cần dữ liệu tháng trước, đội kiểm khả năng bổ sung dữ liệu cũ (backfill) và xem lúc đó tài nguyên đã có nhãn chưa. Gắn hôm nay không cho biết tháng trước ai là chủ."),
    h("Agree on the spelling", "Thống nhất cách viết"),
    p("LabFlow wants all production spending on one line. An Organizations tag policy gives teams a shared spelling, and the effective policy combines what the account inherits from the root and its organizational units with its own rules. Before enforcing it, the team checks a test account for scripts that still write PRD, since those scripts could fail on the next release.",
      "LabFlow muốn mọi khoản production nằm trên cùng một dòng. Chính sách nhãn (tag policy) của Organizations cho các đội cách viết chung. Chính sách hiệu lực kết hợp luật riêng của tài khoản với luật kế thừa từ gốc và các đơn vị tổ chức. Trước khi thực thi, đội tìm trong tài khoản thử những đoạn mã còn ghi PRD vì chúng có thể lỗi ngay lần phát hành sau."),
    mau("json", `{"tags":{
  "environment":{
    "tag_key":{"@@assign":"Environment"},
    "tag_value":{"@@assign":["dev","staging","prod"]},
    "enforced_for":{"@@assign":["ec2:instance"]}
  },
  "costcenter":{"tag_key":{"@@assign":"CostCenter"},
    "tag_value":{"@@assign":["platform","booking"]}}
}}`),
    p("Under tags, the environment entry uses @@assign to set the exact key Environment and then the three allowed values. The next field, enforced_for, applies the check to EC2 instances. The costcenter entry defines CostCenter and its two values for reporting, but leaves enforcement out of this example.",
      "Bên dưới tags, mục environment dùng @@assign để đặt đúng cách viết Environment rồi khai ba giá trị được nhận. Trường kế tiếp là enforced_for, áp phép kiểm cho máy EC2. Mục costcenter định nghĩa CostCenter và hai giá trị để báo cáo, nhưng ví dụ này chưa bật thực thi cho mục đó."),
    loi("An engineer tests Environment=PRD, sees a rejection and assumes every machine must carry Environment. A request omitting the key can still pass this basic value rule. The next unlabelled machine disappears into the unallocated portion of the report.",
      "Kỹ sư thử Environment=PRD, thấy bị từ chối nên tưởng máy nào cũng phải có Environment. Yêu cầu bỏ hẳn khoá vẫn có thể qua luật giá trị cơ bản này. Máy thiếu nhãn tiếp theo sẽ lọt vào phần chưa phân bổ của báo cáo."),
    p("The distinction matters when LabFlow deploys infrastructure as code. The report_required_tag_for field can identify mandatory keys for CloudFormation through the AWS::TagPolicies::TaggingComplianceValidator hook, and for Terraform and Pulumi. These tools can warn or block a deployment, while a direct API call bypasses that check.",
      "Điểm khác biệt này quan trọng khi LabFlow triển khai hạ tầng bằng mã. Trường report_required_tag_for cho phép khai khoá bắt buộc để CloudFormation kiểm qua hook AWS::TagPolicies::TaggingComplianceValidator, còn Terraform và Pulumi cũng đọc được. Các công cụ này có thể cảnh báo hoặc chặn triển khai, trong khi lời gọi API trực tiếp bỏ qua bước kiểm ấy."),
    p("How can the team catch a missing key on a direct launch? For callers subject to a service control policy (SCP), LabFlow adds a denial that checks the request itself. For older resources, AWS Config can flag missing tags so the owner can supply the correct value. Automatically guessing a cost center could charge the wrong team.",
      "Làm sao bắt lỗi thiếu khoá khi bật máy trực tiếp? Với người gọi chịu chính sách kiểm soát dịch vụ (SCP), LabFlow thêm lệnh cấm kiểm ngay trong yêu cầu. Với tài nguyên cũ, AWS Config có thể đánh dấu nhãn thiếu để chủ điền đúng giá trị. Nếu tự đoán mã chi phí, đội có thể tính tiền nhầm người."),
    mau("json", `{"Effect":"Deny","Action":"ec2:RunInstances",
 "Resource":"arn:aws:ec2:*:*:instance/*",
 "Condition":{"Null":{"aws:RequestTag/Environment":"true"}}}`),
    p("The first line denies ec2:RunInstances, and the resource pattern restricts the check to the instance portion of the request. Null matches when Environment is absent. If CostCenter is also mandatory, give it a separate denial so a request missing just one key still fails.",
      "Dòng đầu từ chối ec2:RunInstances, còn mẫu Resource giới hạn phép kiểm ở phần máy của yêu cầu. Điều kiện Null khớp khi thiếu Environment. Nếu CostCenter cũng bắt buộc, đội viết lệnh cấm riêng để yêu cầu thiếu chỉ một khoá vẫn bị chặn."),
    p("What if Auto Scaling launches the machine? It uses AWSServiceRoleForAutoScaling, a service-linked role outside SCP coverage. That implies this denial won’t catch the launch, a conclusion from the documentation rather than a live test. Put the tags in the launch template or set PropagateAtLaunch on the group tags, then check the resulting instances with Config.",
      "Nếu Auto Scaling bật máy thì sao? Dịch vụ dùng AWSServiceRoleForAutoScaling, vai trò liên kết dịch vụ nằm ngoài phạm vi SCP. Từ tài liệu có thể suy ra luật này không chặn lần bật ấy, kết luận này chưa được chạy thử. Đội khai nhãn trong mẫu khởi chạy (launch template) hoặc bật PropagateAtLaunch cho nhãn của nhóm rồi dùng Config rà máy vừa tạo."),
    h("A budget with someone on call", "Ngân sách có người trực"),
    p("LabFlow uses AWS Budgets to give each account a monthly spending target. The actual threshold looks at recorded costs, while the forecast estimates where the month will end. The same service can track usage and commitments such as Reserved Instances and Savings Plans, but the Monday investigation starts with cost.",
      "LabFlow dùng AWS Budgets để đặt mục tiêu chi tiêu tháng cho từng tài khoản. Ngưỡng thực tế (actual) xét khoản đã ghi nhận, còn dự báo (forecast) ước tính tổng tiền cuối tháng. Dịch vụ cũng theo dõi mức sử dụng và các cam kết như Reserved Instances và Savings Plans, nhưng buổi điều tra sáng thứ Hai bắt đầu từ chi phí."),
    p("In the exercise, dev has 300 units and staging has 800. At 80 percent, dev reaches its warning line at 240 units. A forecast of 330 can trigger a separate warning even when actual spending is only 150. Route notifications through email or SNS to a team that can investigate the relevant account.",
      "Trong bài tập, dev có 300 đơn vị và staging có 800. Ở mức 80 phần trăm, dev chạm ngưỡng cảnh báo khi tiêu 240 đơn vị. Dự báo 330 có thể kích hoạt cảnh báo riêng dù thực chi mới 150. Đội gửi thông báo qua thư hoặc SNS tới nhóm có thể điều tra tài khoản liên quan."),
    p("Why did the new dev account send no forecast warning? Budgets needs about five weeks of data before that alert can fire. Until then, rely on actual spending and remember that Budgets updates at most three times a day, typically eight to twelve hours apart. A job that runs for an hour may finish before the bill changes.",
      "Vì sao tài khoản dev mới không gửi cảnh báo dự báo? Budgets cần khoảng năm tuần dữ liệu trước khi cảnh báo ấy hoạt động. Trong lúc chờ, đội dựa vào thực chi và nhớ rằng Budgets cập nhật tối đa ba lần mỗi ngày, thường cách nhau 8–12 giờ. Tác vụ chạy một giờ có thể đã xong từ lâu trước khi hoá đơn đổi."),
    p("A budget action in the management account can apply an SCP to another account, but it cannot target that account’s EC2 or RDS instances for stopping. To stop selected machines, put the budget and action in their own account. LabFlow reserves automatic stops for disposable environments and asks a person to decide in production.",
      "Hành động ngân sách (budget action) ở tài khoản quản lý có thể áp SCP lên tài khoản khác nhưng không thể nhắm tới máy EC2 hay RDS bên đó để dừng. Muốn dừng máy đã chọn, đội đặt ngân sách và hành động ngay trong tài khoản chứa máy. LabFlow chỉ tự dừng ở môi trường dùng rồi bỏ, còn production cần người quyết định."),
    p("Cost Anomaly Detection looks for unusual spending patterns. A loop sending traffic through NAT might stand out well before the monthly budget is exhausted. Investigate by account, service and time, including untagged resources. An unexplained surge could also signal compromised credentials.",
      "Cost Anomaly Detection tìm kiểu chi tiêu bất thường. Vòng lặp gửi lưu lượng qua NAT có thể nổi bật từ lâu trước khi hết ngân sách tháng. Bạn điều tra theo tài khoản, dịch vụ và thời gian, kể cả tài nguyên thiếu nhãn. Mức tăng khó giải thích cũng có thể báo hiệu thông tin đăng nhập bị chiếm."),
    h("Share the network", "Dùng chung mạng"),
    p("Suppose ten teams each run a zonal NAT gateway in two availability zones. That gives LabFlow twenty gateways to maintain. A regional NAT gateway can instead expand across the zones with instances in one VPC, so check the design before counting gateways. A shared services account can also centralize network components across teams.",
      "Giả sử mỗi đội trong số mười đội chạy hai cổng NAT, mỗi vùng khả dụng một cổng. LabFlow phải bảo trì hai mươi cổng. Với NAT Gateway cấp vùng (regional), một cổng trong mỗi VPC có thể tự trải qua các vùng khả dụng có máy, nên bạn xem thiết kế trước khi đếm. Tài khoản dịch vụ chung (shared services account) còn có thể gom thành phần mạng của nhiều đội."),
    p("Before provisioning, estimate charges for gateways, processing and traffic. For a temporary network, remove the dependent workloads first, then clean up the unused attachments and gateways. This exercise only needs a diagram.",
      "Trước khi cấp phát, đội ước tính phí cổng, xử lý và lưu lượng. Với mạng tạm, đội dọn ứng dụng phụ thuộc trước rồi gỡ kết nối và cổng thừa. Bài này chỉ cần sơ đồ."),
    p("How can dev use a subnet owned by the network team? The management account enables integration with Organizations, then the owner creates a resource share in AWS Resource Access Manager (RAM) and names the subnet and recipients. LabFlow limits sharing to the organization and checks OU membership again when an account moves.",
      "Làm sao dev dùng được subnet của đội mạng? Tài khoản quản lý bật tích hợp Organizations, rồi chủ mạng tạo cấu hình chia sẻ (resource share) trong AWS Resource Access Manager (RAM) và chọn subnet cùng bên nhận. LabFlow giới hạn chia sẻ trong tổ chức và kiểm lại thành viên OU mỗi khi chuyển tài khoản."),
    soDo(`O[Shared network] --> A[Subnet A]
  O --> B[Subnet B]
  A --> D[Dev instances]
  B --> P[Production instances]`,
      `O[Mạng chung] --> A[Subnet A]
  O --> B[Subnet B]
  A --> D[Máy dev]
  B --> P[Máy production]`),
    p("The subnet owner controls the network layout and routing. A participant can place its own instances in the shared subnet, subject to its permissions. When an application cannot reach a partner, the application team checks its own instance and security settings while the network team checks the shared route. The incident ticket should identify both owners.",
      "Chủ subnet kiểm soát bố cục mạng và định tuyến. Bên tham gia có thể đặt máy của mình trong subnet chung theo quyền được cấp. Khi ứng dụng không tới được đối tác, đội ứng dụng kiểm máy và thiết lập bảo mật của mình, đội mạng kiểm tuyến chung. Phiếu sự cố cần ghi cả hai chủ."),
    p("Suppose both teams can reach the same destination but one generates nine times as much traffic. A flat split gives each half the shared bill. A traffic-based split assigns ninety percent to the busier team if those are the only two consumers. Finance needs to know which convention the report uses and how the network team measures consumption.",
      "Giả sử hai đội đều tới được cùng đích nhưng một đội tạo lưu lượng gấp chín lần. Chia đều thì mỗi bên chịu nửa hoá đơn chung. Nếu chia theo lưu lượng và chỉ có hai bên dùng, đội bận hơn chịu chín mươi phần trăm. Tài chính cần biết quy ước báo cáo và cách đội mạng đo mức sử dụng."),
    p("For a new account, test delivery by sending a sample notification to the configured destination. Confirm that the person receiving it can identify the account, open the cost report and name the service owner. A budget with an unmonitored mailbox can silently fail its purpose.",
      "Với tài khoản mới, đội thử gửi thông báo mẫu đến nơi nhận đã cấu hình. Bạn xác nhận người nhận biết tài khoản nào, mở được báo cáo chi phí và tìm được chủ dịch vụ. Ngân sách gửi về hộp thư không ai theo dõi có thể mất tác dụng mà đội không hay."),
  ],
  may: true, phut: 30,
  viec: [
    ["Draft the two tag rules and predict the outcomes for a missing key, an invalid value and a correct value. Explain which check handles existing machines.", "Soạn hai luật nhãn và dự đoán kết quả khi thiếu khoá, sai giá trị và đúng giá trị. Giải thích bước nào xử lý máy cũ."],
    ["Run the budget calculation and choose a recipient for each warning. Draw the shared network and identify the owner of the NAT gateway and each instance.", "Chạy phép tính ngân sách và chọn người nhận từng cảnh báo. Vẽ mạng chung và xác định chủ cổng NAT cùng từng máy."],
  ],
  giai: [
    chay(`for (const [name, budget, actual, forecast] of [
  ["dev", 300, 150, 330], ["staging", 800, 660, 780]
]) {
  console.log(name, "actual:", actual >= budget * 0.8, "forecast:", forecast >= budget);
}`, `dev actual: false forecast: true
staging actual: true forecast: false`),
    p("The script assumes enough history for both forecasts. Dev spends only 150 but expects 330 against a budget of 300, while staging spends 660 against an actual warning line of 640. Send each alert to the appropriate team with the account link. For a direct launch subject to the SCP, missing Environment triggers the denial, PRD fails the value rule and dev passes both.",
      "Mã giả sử cả hai tài khoản đã đủ lịch sử để dự báo. Dev mới tiêu 150 nhưng dự kiến 330 so với ngân sách 300, còn staging tiêu 660 so với ngưỡng thực tế 640. Đội gửi từng cảnh báo tới người phụ trách kèm đường dẫn tài khoản. Khi bật máy trực tiếp dưới SCP, thiếu Environment vướng lệnh cấm, PRD sai luật giá trị còn dev qua cả hai."),
    p("The network owner manages the subnets and pays for the NAT gateway, its data processing and the participants’ public IPv4 addresses. Participants pay for their own instances and data transfer between availability zones and through the internet gateway. That division helps finance identify which charges still need an internal allocation rule.",
      "Chủ mạng quản lý subnet và trả tiền cổng NAT, phí xử lý dữ liệu qua cổng cùng địa chỉ IPv4 công khai của bên tham gia. Bên tham gia trả tiền máy của mình và phí truyền giữa các vùng khả dụng cũng như qua internet gateway. Nhờ cách chia ấy, đội tài chính biết khoản nào còn cần quy tắc phân bổ nội bộ."),
  ],
  tuKiem: [
    [["Why is a tag missing from reports?", "Vì sao báo cáo thiếu nhãn?"],
      ["Check whether the billing key is active. A resource tag alone may be insufficient for cost allocation.", "Bạn kiểm khoá thanh toán đã kích hoạt chưa. Chỉ gắn nhãn tài nguyên có thể chưa đủ để phân bổ."]],
    [["Can a participant delete a shared subnet?", "Bên tham gia xoá subnet chung được không?"],
      ["The owner controls the subnet. The participant manages its own resources within it.", "Chủ quản lý subnet. Bên tham gia quản lý tài nguyên của mình bên trong."]],
    [["Why use two thresholds?", "Vì sao dùng hai ngưỡng?"],
      ["Dev can receive a forecast warning at 150 units because the projected total is 330. A new account without about five weeks of history must rely on the actual threshold first.", "Dev có thể nhận cảnh báo dự báo lúc mới tiêu 150 vì tổng dự kiến là 330. Tài khoản mới chưa có khoảng năm tuần lịch sử thì trước mắt phải dựa vào ngưỡng thực chi."]],
    [["Why check untagged costs?", "Vì sao kiểm chi phí thiếu nhãn?"],
      ["Missing labels can conceal ownership. The account and service still give investigators a starting point.", "Thiếu nhãn khiến khó biết chủ. Tài khoản và dịch vụ vẫn cho người điều tra điểm xuất phát."]],
  ],
  phongVan: [
    [["Would you automatically stop production at the budget limit?", "Em tự dừng production khi hết ngân sách không?"],
      ["“I’d alert the duty team and investigate the increase first. Stopping the database could cost us more in lost bookings than the extra usage.”", "“Em báo đội trực và điều tra khoản tăng trước. Dừng cơ sở dữ liệu có thể khiến mình mất nhiều tiền đặt chỗ hơn khoản phát sinh.”"]],
    [["How would you roll this out to new accounts?", "Em triển khai cho tài khoản mới thế nào?"],
      ["“I’d include the tag rules, budget destinations and approved network shares in the account request. Then I’d check the effective policy and test notification delivery before handoff.”", "“Em đưa luật nhãn, nơi nhận cảnh báo và chia sẻ mạng đã duyệt vào phiếu cấp tài khoản. Em kiểm chính sách hiệu lực và thử giao thông báo trước khi bàn giao.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-9-1-rto-rpo", "Measure how long LabFlow can afford to be offline.", "Đo thời gian LabFlow có thể chấp nhận ngừng phục vụ."),
  lien: [
    link("cloud-architecture", "cloudarch-2-5-tag-quan-tri", "Cloud Architecture · Tagging", "Cloud Architecture · Nhãn quản trị"),
    link("aws-devops-pro", "adp-8-2-control-tower", "Account Factory · Account handoff", "Account Factory · Bàn giao tài khoản"),
  ],
});
