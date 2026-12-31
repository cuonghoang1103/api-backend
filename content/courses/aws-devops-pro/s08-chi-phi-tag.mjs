import { bai, h, p, loi, soDo, mau, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["On Friday, a developer starts a test database and several machines. On Monday, LabFlow’s finance team sees a jump in spending but can’t find the owner. One report shows Prod, prod and PRD as separate lines. You’ll repair the reporting rules, set a useful alert and decide who pays when multiple teams share a network.", "Thứ Sáu, một lập trình viên bật cơ sở dữ liệu thử và vài máy. Thứ Hai, đội tài chính LabFlow thấy chi phí tăng nhưng không tìm được chủ. Báo cáo tách Prod, prod và PRD thành ba dòng. Bạn sẽ sửa quy tắc báo cáo, đặt cảnh báo hữu ích và xác định ai trả tiền khi nhiều đội dùng chung mạng."],
  noiDung: [
    h("The shared receipt", "Hoá đơn chung"),
    p("Imagine four roommates sharing a grocery bill. Each writes a name next to their items, but one uses initials and another leaves the field blank. The total is correct and the split is still impossible. An AWS tag is a key and value attached to a resource, such as Environment paired with dev. Owner and CostCenter answer different questions about the same purchase.",
      "Hình dung bốn người ở chung chia tiền siêu thị. Mỗi người ghi tên cạnh món của mình nhưng có người viết tắt, người để trống. Tổng tiền đúng mà vẫn khó chia. Nhãn AWS (tag) là cặp khoá và giá trị gắn với tài nguyên, chẳng hạn Environment đi với dev. Owner và CostCenter trả lời hai câu hỏi khác nhau về cùng khoản chi."),
    p("For the Monday investigation, start with the linked account and service in Cost Explorer. Narrow the time window and compare it with the previous weekend. The account tells you which team to contact while the service tells you where to look. Check the resource inventory and creation events for the missing owner.",
      "Khi điều tra sáng thứ Hai, bạn bắt đầu với tài khoản thành viên và dịch vụ trong Cost Explorer. Bạn thu hẹp khoảng thời gian rồi so với cuối tuần trước. Tài khoản cho biết cần liên hệ đội nào, dịch vụ cho biết nên tìm ở đâu. Bạn kiểm danh sách tài nguyên và sự kiện tạo để tìm chủ còn thiếu."),
    p("A cost allocation tag is a tag activated for billing reports. The management account can activate eligible user-defined or AWS-generated keys. Leave time for billing data to appear. If finance needs earlier months, check whether historical backfill is available and whether the resource actually carried the tag at the time.",
      "Nhãn phân bổ chi phí (cost allocation tag) là nhãn đã kích hoạt cho báo cáo thanh toán. Tài khoản quản lý có thể kích hoạt khoá đủ điều kiện do người dùng hoặc AWS tạo. Bạn chờ dữ liệu thanh toán cập nhật. Nếu tài chính cần tháng trước, đội kiểm khả năng bổ sung dữ liệu cũ (backfill) và xem lúc đó tài nguyên đã có nhãn chưa."),
    h("Agree on the spelling", "Thống nhất cách viết"),
    p("An Organizations tag policy defines a common vocabulary. The effective policy combines rules inherited from the root, organizational units and account. Before enforcing it, review the effective result in one test account and look for existing automation that writes a different spelling.",
      "Chính sách nhãn (tag policy) của Organizations định nghĩa cách viết chung. Chính sách hiệu lực kết hợp luật kế thừa từ gốc, các đơn vị tổ chức và tài khoản. Trước khi thực thi, đội rà kết quả ở một tài khoản thử và tìm quy trình tự động đang ghi theo cách khác."),
    mau("json", `{"tags":{
  "environment":{
    "tag_key":{"@@assign":"Environment"},
    "tag_value":{"@@assign":["dev","staging","prod"]},
    "enforced_for":{"@@assign":["ec2:instance"]}
  },
  "costcenter":{"tag_key":{"@@assign":"CostCenter"},
    "tag_value":{"@@assign":["platform","booking"]}}
}}`),
    p("The tags object contains two definitions. The first sets the exact key spelling and three accepted values. The assignment operator supplies the value at this level. The enforcement list targets EC2 instances in this example. The second definition describes cost centers for reporting and has no enforcement list here.",
      "Đối tượng tags chứa hai định nghĩa. Định nghĩa đầu đặt cách viết chính xác của khoá và ba giá trị hợp lệ. Toán tử gán cung cấp giá trị ở cấp này. Danh sách thực thi nhắm vào máy EC2 trong ví dụ. Định nghĩa thứ hai mô tả trung tâm chi phí để báo cáo và ở đây chưa có danh sách thực thi."),
    loi("An engineer tests Environment=PRD, sees a rejection and assumes every machine must carry Environment. A request omitting the key can still pass this basic value rule. The next unlabelled machine disappears into the unallocated portion of the report.",
      "Kỹ sư thử Environment=PRD, thấy bị từ chối nên tưởng máy nào cũng phải có Environment. Yêu cầu bỏ hẳn khoá vẫn có thể qua luật giá trị cơ bản này. Máy thiếu nhãn tiếp theo sẽ lọt vào phần chưa phân bổ của báo cáo."),
    p("For a supported creation path, a service control policy (SCP) can deny requests missing a required tag. Test each resource type and provisioning tool, including automated scaling. Use AWS Config to find older resources with missing tags and send those findings to owners. Guessing the owner in an automatic repair can make the report look complete while charging the wrong team.",
      "Với đường tạo được hỗ trợ, chính sách kiểm soát dịch vụ (SCP) có thể từ chối yêu cầu thiếu nhãn bắt buộc. Đội thử từng loại tài nguyên và công cụ cấp phát, kể cả tự động tăng máy. AWS Config giúp tìm tài nguyên cũ thiếu nhãn để báo chủ sở hữu. Tự đoán chủ khi sửa có thể khiến báo cáo đủ dòng nhưng tính tiền sai đội."),
    mau("json", `{"Effect":"Deny","Action":"ec2:RunInstances",
 "Resource":"arn:aws:ec2:*:*:instance/*",
 "Condition":{"Null":{"aws:RequestTag/Environment":"true"}}}`),
    p("This statement targets the instance portion of a launch request. The Null condition matches when the requested Environment key is absent. A present but invalid value needs a separate check. For a second mandatory key, use a separate denial so a request missing just one of the two is caught.",
      "Luật này nhắm vào phần máy của yêu cầu khởi chạy. Điều kiện Null khớp khi yêu cầu thiếu khoá Environment. Giá trị có mặt nhưng sai cần bước kiểm riêng. Nếu bắt buộc khoá thứ hai, bạn dùng lệnh cấm riêng để bắt cả yêu cầu chỉ thiếu một trong hai khoá."),
    h("A budget with someone on call", "Ngân sách có người trực"),
    p("AWS Budgets tracks spending or usage and can also track commitment measures for Reserved Instances and Savings Plans. For LabFlow, the team sets a monthly cost budget per account. An actual threshold uses recorded spending. A forecast threshold uses the estimated total for the period and depends on sufficient history.",
      "AWS Budgets theo dõi chi phí hoặc mức sử dụng và có thể theo dõi chỉ số cam kết của Reserved Instances và Savings Plans. LabFlow đặt ngân sách chi phí tháng theo tài khoản. Ngưỡng thực tế (actual) dùng khoản đã ghi nhận. Ngưỡng dự báo (forecast) dùng ước tính cả kỳ và cần đủ lịch sử."),
    p("In the exercise, dev has 300 units and staging has 800. At 80 percent, dev reaches its warning line at 240 units. A forecast of 330 can trigger a separate warning even when actual spending is only 150. Route notifications through email or SNS to a team that can investigate the relevant account.",
      "Trong bài tập, dev có 300 đơn vị và staging có 800. Ở mức 80 phần trăm, dev chạm ngưỡng cảnh báo khi tiêu 240 đơn vị. Dự báo 330 có thể kích hoạt cảnh báo riêng dù thực chi mới 150. Đội gửi thông báo qua thư hoặc SNS tới nhóm có thể điều tra tài khoản liên quan."),
    p("Billing data arrives with a delay. A budget notification cannot stop an expensive job the instant it starts. Budget actions can apply restrictions or stop selected supported resources, subject to configuration and permissions. LabFlow tests automatic actions only in disposable environments and requires a human decision for production.",
      "Dữ liệu thanh toán đến trễ. Thông báo ngân sách không thể dừng tác vụ đắt tiền ngay lúc bắt đầu. Hành động ngân sách có thể áp giới hạn hoặc dừng tài nguyên được hỗ trợ đã chọn, tuỳ cấu hình và quyền. LabFlow thử tự động ở môi trường dùng rồi bỏ và yêu cầu người quyết định với production."),
    p("Cost Anomaly Detection looks for unusual spending patterns. A loop sending traffic through NAT might stand out well before the monthly budget is exhausted. Investigate by account, service and time, including untagged resources. An unexplained surge could also signal compromised credentials.",
      "Cost Anomaly Detection tìm kiểu chi tiêu bất thường. Vòng lặp gửi lưu lượng qua NAT có thể nổi bật từ lâu trước khi hết ngân sách tháng. Bạn điều tra theo tài khoản, dịch vụ và thời gian, kể cả tài nguyên thiếu nhãn. Mức tăng khó giải thích cũng có thể báo hiệu thông tin đăng nhập bị chiếm."),
    h("Share the network", "Dùng chung mạng"),
    p("Ten accounts each running two NAT gateways would leave the team maintaining twenty gateways. A shared services account can centralize selected network components. Before provisioning, price the gateways, processing and traffic paths, and plan to remove unused attachments and gateways after dependent workloads are gone. The exercise uses a diagram only.",
      "Mười tài khoản mỗi nơi chạy hai cổng NAT khiến đội phải bảo trì hai mươi cổng. Tài khoản dịch vụ chung (shared services account) có thể gom thành phần mạng phù hợp. Trước khi cấp phát, đội tính phí cổng, xử lý và đường đi, rồi lên lịch dọn kết nối và cổng thừa sau khi dọn ứng dụng phụ thuộc. Bài này chỉ vẽ sơ đồ."),
    p("AWS Resource Access Manager (RAM) shares supported resources through a resource share. Enable integration with Organizations from the management account, then select the resource and recipient in the owner account. Limit the share to the organization and review which accounts an OU includes. Check the scope again when an account moves.",
      "AWS Resource Access Manager (RAM) chia sẻ tài nguyên được hỗ trợ qua cấu hình chia sẻ (resource share). Đội bật tích hợp Organizations từ tài khoản quản lý rồi chọn tài nguyên và bên nhận ở tài khoản chủ. Bạn giới hạn chia sẻ trong tổ chức và rà thành viên của OU. Khi tài khoản chuyển chỗ, đội kiểm lại phạm vi."),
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
    p("Dev gets the forecast warning and staging gets the actual warning. Send each to its owner and include an account link. A missing Environment triggers the sample SCP, PRD fails the enforced value rule and dev passes these two checks. Config handles the inventory review.",
      "Dev nhận cảnh báo dự báo, staging nhận cảnh báo thực tế. Đội gửi từng cảnh báo cho chủ kèm đường dẫn tài khoản. Thiếu Environment vướng SCP mẫu, PRD sai luật giá trị và dev qua hai bước này. Config hỗ trợ rà danh sách tài nguyên."),
    p("The network owner manages the subnets and pays for its NAT gateway. Participants manage and pay for their own instances. Allocate shared charges separately using an agreed measure such as traffic volume.",
      "Chủ mạng quản lý subnet và trả tiền cổng NAT của mình. Bên tham gia quản lý và trả tiền máy của họ. Đội phân bổ chi phí chung riêng theo thước đo đã thống nhất như lưu lượng."),
  ],
  tuKiem: [
    [["Why is a tag missing from reports?", "Vì sao báo cáo thiếu nhãn?"],
      ["Check whether the billing key is active. A resource tag alone may be insufficient for cost allocation.", "Bạn kiểm khoá thanh toán đã kích hoạt chưa. Chỉ gắn nhãn tài nguyên có thể chưa đủ để phân bổ."]],
    [["Can a participant delete a shared subnet?", "Bên tham gia xoá subnet chung được không?"],
      ["The owner controls the subnet. The participant manages its own resources within it.", "Chủ quản lý subnet. Bên tham gia quản lý tài nguyên của mình bên trong."]],
    [["Why use two thresholds?", "Vì sao dùng hai ngưỡng?"],
      ["Actual spending tells you what has been recorded. A forecast can reveal a likely overrun earlier.", "Thực chi cho biết khoản đã ghi nhận. Dự báo có thể báo sớm khả năng vượt mức."]],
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
