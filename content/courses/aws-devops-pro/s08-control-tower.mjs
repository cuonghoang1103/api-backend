import { bai, h, p, loi, soDo, mau, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["LabFlow’s third product team gets an account on Friday. On Monday, security asks for the history of a bucket change and finds a gap. The engineer who opened the account assumed someone else had configured logging. You’ll turn that handoff into a repeatable process and decide what evidence you need before the team starts work.", "Đội sản phẩm thứ ba của LabFlow nhận tài khoản hôm thứ Sáu. Sáng thứ Hai, đội bảo mật hỏi lịch sử thay đổi bucket thì thấy thiếu nhật ký. Người mở tài khoản tưởng đã có người khác cấu hình ghi log. Bạn sẽ chuẩn hoá việc bàn giao và xác định bằng chứng cần có trước khi đội bắt đầu làm việc."],
  noiDung: [
    h("What the platform team provides", "Đội nền tảng bàn giao gì?"),
    p("Imagine opening a business park. If every tenant installs its own cameras and decides where to keep the recordings, the first investigation could take days. AWS Control Tower coordinates existing services so that teams start with a common environment. The foundation is called a landing zone, and the repeatable configuration within it is a baseline.",
      "Hình dung bạn mở khu văn phòng. Nếu từng công ty tự lắp camera rồi tự chọn nơi giữ băng, lần điều tra đầu tiên có thể mất vài ngày. AWS Control Tower điều phối các dịch vụ sẵn có để các đội bắt đầu từ môi trường chung gọi là landing zone. Bộ cấu hình nền lặp lại được trong đó gọi là baseline."),
    p("Organizations supplies the account tree. IAM Identity Center can provide single sign-on, so staff use one login to select an account. CloudTrail records activity, AWS Config tracks configuration, and CloudFormation StackSets distribute infrastructure definitions to many accounts. The platform team decides which organizational units (OUs) to govern and which regions to cover.",
      "Organizations cung cấp cây tài khoản. IAM Identity Center có thể cho nhân viên đăng nhập một lần rồi chọn tài khoản. CloudTrail ghi hoạt động, AWS Config theo dõi cấu hình, CloudFormation StackSets phân phối định nghĩa hạ tầng cho nhiều tài khoản. Đội nền tảng chọn đơn vị tổ chức (OU) cần quản trị và phạm vi vùng."),
    soDo(`R[Landing zone] --> S[Security OU]
  S --> L[Log Archive]
  S --> A[Audit]
  R --> W[Workloads OU]
  W --> T[Product teams]
  R --> B[Sandbox]`,
      `R[Landing zone] --> S[OU bảo mật]
  S --> L[Kho nhật ký]
  S --> A[Kiểm toán]
  R --> W[OU ứng dụng]
  W --> T[Đội sản phẩm]
  R --> B[Thử nghiệm]`),
    p("The diagram shows LabFlow’s choice. Older landing zone setups commonly used a Security OU with dedicated Log Archive and Audit accounts. In newer configurations, inspect the landing zone manifest, the document describing enabled integrations and their accounts. Check the actual destinations for CloudTrail and Config separately before promising an auditor that both are in the same bucket.",
      "Sơ đồ thể hiện lựa chọn của LabFlow. Các thiết lập landing zone cũ thường có OU Security với hai tài khoản riêng Log Archive và Audit. Với cấu hình mới, bạn đọc manifest của landing zone, tài liệu mô tả các tích hợp đã bật và tài khoản tương ứng. Bạn kiểm riêng đích CloudTrail và Config trước khi báo kiểm toán rằng cả hai cùng về một bucket."),
    p("The video illustrates a 3.3 layout and a more flexible 4.0 layout, with separate destinations for CloudTrail and Config in the latter example. Treat these as examples and check the installed version before following an upgrade procedure. A team that assumes the old layout can spend an entire shift searching the wrong account for a configuration history file.",
      "Video minh hoạ bố cục 3.3 và bố cục 4.0 linh hoạt hơn, trong đó ví dụ sau tách đích CloudTrail và Config. Bạn dùng hai ví dụ này để đối chiếu rồi kiểm phiên bản đang cài trước khi nâng cấp. Nếu mặc định dùng bố cục cũ, đội có thể mất cả ca trực tìm tệp lịch sử cấu hình ở nhầm tài khoản."),
    p("Log Archive keeps evidence. An application team can generate events without having permission to erase the archived records. Audit is where investigators read findings and receive notifications, for example through Amazon SNS. Verify the bucket policy, retention settings and any protection against deletion before describing the records as immutable.",
      "Log Archive giữ bằng chứng. Đội ứng dụng có thể tạo sự kiện mà không có quyền xoá bản lưu. Audit là nơi điều tra viên đọc phát hiện và nhận thông báo, chẳng hạn qua Amazon SNS. Bạn kiểm chính sách bucket, thời gian lưu và cơ chế chống xoá trước khi kết luận nhật ký bất biến."),
    p("For the missing bucket history, start with the account and region in the ticket. Look for a test event in the expected destination, then check whether the trail covers the event category. A bucket configuration change and a read of a file inside the bucket can require different recording settings. A healthy delivery path alone cannot prove both are covered.",
      "Với lịch sử bucket bị thiếu, bạn bắt đầu từ tài khoản và vùng trong phiếu hỗ trợ. Bạn tìm sự kiện thử ở đích dự kiến rồi kiểm trail có ghi loại sự kiện đó không. Đổi cấu hình bucket và đọc tệp bên trong có thể cần hai thiết lập ghi khác nhau. Đường giao log thông suốt chưa đủ chứng minh đã ghi cả hai."),
    h("Three moments to intervene", "Ba thời điểm can thiệp"),
    p("A control expresses a rule for an OU. A preventive control can reject a request at the service boundary through a service control policy (SCP) or a resource control policy (RCP). For example, a region restriction can reject an attempt to launch a machine. The caller sees an error and the rejected operation never takes effect.",
      "Control là luật quản trị cho OU. Kiểm soát phòng ngừa (preventive) có thể từ chối yêu cầu ở dịch vụ bằng chính sách kiểm soát dịch vụ (SCP) hoặc tài nguyên (RCP). Ví dụ luật vùng có thể chặn yêu cầu bật máy. Người gọi thấy lỗi và thao tác bị từ chối không có hiệu lực."),
    p("A detective control uses AWS Config to evaluate existing resources. A bucket allowing public reads can be marked noncompliant after the change. Someone still needs to investigate and correct it. For an earlier check, a proactive control uses a CloudFormation hook to inspect a supported resource configuration before provisioning.",
      "Kiểm soát phát hiện (detective) dùng AWS Config đánh giá tài nguyên đã có. Bucket cho đọc công khai có thể bị đánh dấu không tuân thủ sau khi thay đổi. Vẫn cần người điều tra và sửa. Để kiểm sớm hơn, kiểm soát chủ động (proactive) dùng hook của CloudFormation xem cấu hình tài nguyên được hỗ trợ trước khi cấp phát."),
    loi("A team relies on a template check because every planned release uses CloudFormation. A developer then changes the bucket directly through an API. That path bypasses the hook, so the team needs a service-level restriction for actions it must prevent everywhere.",
      "Đội dựa vào bước kiểm mẫu vì mọi đợt phát hành theo kế hoạch đều dùng CloudFormation. Sau đó một lập trình viên sửa bucket trực tiếp qua API. Đường này bỏ qua hook nên đội cần giới hạn ở cấp dịch vụ cho hành động phải chặn ở mọi đường."),
    p("Guidance describes how AWS recommends applying a control. You may encounter labels such as mandatory, strongly recommended and elective. Read that classification separately from behavior. A recommendation tells you why to consider a rule, while its behavior tells you whether an unsafe request can succeed.",
      "Mức hướng dẫn cho biết AWS khuyến nghị áp dụng control thế nào. Bạn có thể gặp nhãn bắt buộc, khuyến nghị mạnh và tuỳ chọn. Bạn đọc phân loại này riêng với hành vi. Khuyến nghị cho biết vì sao nên cân nhắc luật, còn hành vi cho biết yêu cầu nguy hiểm có thể thành công hay không."),
    h("Read a proposed restriction", "Đọc luật đề xuất"),
    mau("json", `{"Version":"2012-10-17",
 "Statement":[{"Effect":"Deny","Resource":"*",
   "Action":["cloudtrail:StopLogging","cloudtrail:DeleteTrail",
             "s3:PutBucketPublicAccessBlock","s3:DeleteBucketPublicAccessBlock"]}]}`),
    p("This is a teaching example of a custom SCP, not an exported Control Tower policy. Version selects the syntax and Statement contains a single denial across resources. The first pair protects trail operations. The second pair prevents changes to bucket public access blocks, including changes that would tighten them.",
      "Đây là ví dụ SCP tự viết để học, không phải bản xuất từ Control Tower. Version chọn cú pháp, Statement chứa một lệnh cấm trên mọi tài nguyên. Cặp đầu bảo vệ thao tác với trail. Cặp sau ngăn sửa cấu hình chặn truy cập công khai của bucket, kể cả sửa theo hướng chặt hơn."),
    p("Review the baseline first. If public access protection was missing when this rule arrived, the operator could be unable to enable it. Check account-level settings and other ways of granting access, then test the maintenance path. A real control may need a carefully scoped exception for automation.",
      "Bạn kiểm cấu hình nền trước. Nếu chưa bật bảo vệ truy cập công khai lúc luật có hiệu lực, người vận hành có thể mất quyền bật nó. Đội kiểm thiết lập cấp tài khoản và các đường cấp quyền khác rồi thử đường bảo trì. Luật thực tế có thể cần ngoại lệ hẹp cho tự động hoá."),
    h("From request to handoff", "Từ phiếu yêu cầu tới bàn giao"),
    p("Before provisioning, estimate charges for configuration recording, logging, storage and networking. For a temporary environment, plan to remove workloads and unused network resources, review log retention and follow the account closure process. This exercise stays local.",
      "Trước khi cấp phát, đội ước tính phí ghi cấu hình, nhật ký, lưu trữ và mạng. Với môi trường tạm, đội lên lịch dọn ứng dụng và tài nguyên mạng thừa, rà thời hạn lưu log rồi làm thủ tục đóng tài khoản. Bài tập này chạy cục bộ."),
    p("Account Factory uses a Service Catalog product to provision accounts. A request identifies the account name, email, target OU and intended user. Check the resulting placement and inherited policies, then verify the configured logging, identity and network options. A successful provisioning job is the start of acceptance testing.",
      "Account Factory dùng sản phẩm Service Catalog để cấp tài khoản. Phiếu ghi tên tài khoản, thư điện tử, OU đích và người nhận. Bạn kiểm vị trí và chính sách kế thừa rồi xác minh các lựa chọn về log, danh tính và mạng. Tác vụ cấp phát thành công là lúc bắt đầu nghiệm thu."),
    p("For repeated requests, Account Factory for Terraform (AFT) lets the team review account definitions in Git. The reviewer checks the OU, cost tags and customization package. Other options include Account Factory Customization and Customizations for AWS Control Tower using CloudFormation. Choose a single owner for each setting so two automation systems don’t continually undo each other’s work.",
      "Với yêu cầu lặp lại, Account Factory for Terraform (AFT) cho phép đội duyệt định nghĩa tài khoản trong Git. Người duyệt kiểm OU, nhãn chi phí và gói tuỳ biến. Đội còn có Account Factory Customization và Customizations for AWS Control Tower dùng CloudFormation. Mỗi thiết lập cần một bên quản lý để hai hệ thống khỏi liên tục hoàn tác nhau."),
    p("A manual policy change can cause drift, meaning the managed setup differs from the intended one. Check which control or baseline drifted before choosing a repair. For an existing account, review the enrollment prerequisites, especially existing Config resources and the execution role. Test the impact of inherited restrictions on running workloads.",
      "Sửa luật bằng tay có thể gây lệch cấu hình (drift), nghĩa là thiết lập đang quản lý khác trạng thái mong muốn. Bạn xác định control hay baseline nào lệch trước khi chọn cách sửa. Với tài khoản có sẵn, đội rà điều kiện đăng ký, nhất là tài nguyên Config và vai trò thực thi. Bạn thử ảnh hưởng của luật kế thừa lên ứng dụng đang chạy."),
    p("When comparing the three teams, keep one row per account and region. Record a timestamp and a link to the evidence for each check. A green result from the home region can hide a missing recorder in the region that hosts the application.",
      "Khi so ba đội, bạn dành một dòng cho mỗi cặp tài khoản và vùng. Đội ghi thời điểm và đường dẫn bằng chứng cho từng phép kiểm. Kết quả xanh ở vùng quản trị có thể che mất bộ ghi còn thiếu tại vùng chạy ứng dụng."),
    p("For a newly enrolled account, compare the enabled controls with those on an established account in the same OU. The AWS CLI examples below are for reading only and haven’t been run. The first lists landing zones so you can identify the one to inspect. The second uses the OU ARN to list enabled controls, including their deployment status.",
      "Với tài khoản vừa đăng ký, đội so control đã bật với tài khoản lâu năm trong cùng OU. Lệnh AWS CLI sau chỉ để đọc hiểu, chưa chạy. Lệnh đầu liệt kê landing zone để bạn xác định nơi cần xem. Lệnh hai dùng ARN của OU để liệt kê control đã bật cùng trạng thái triển khai."),
    mau("bash", `aws controltower list-landing-zones
aws controltower list-enabled-controls --target-identifier "$OU_ARN"`),
  ],
  may: true, phut: 30,
  viec: [
    ["Sketch the three product teams and place six proposed checks across Workloads and Sandbox. Record which requests each check can stop.", "Vẽ ba đội sản phẩm và phân sáu kiểm tra cho Workloads và Sandbox. Ghi yêu cầu nào từng kiểm tra chặn được."],
    ["Validate the SCP as JSON and explain how you would handle an older bucket with no access block. Run this local handoff check and repair the missing evidence on paper.", "Kiểm cú pháp JSON của SCP và giải thích cách xử lý bucket cũ chưa bật chặn truy cập. Chạy kiểm tra bàn giao cục bộ rồi bổ sung bằng chứng còn thiếu trên giấy."],
  ],
  giai: [
    chay(`const evidence = {
  placement: true, login: true, logging: false,
  controls: true, network: true
};
const missing = Object.keys(evidence).filter(key => !evidence[key]);
console.log("Accounts ready:", 2 + Number(missing.length === 0));
console.log("Team 3:", missing.length ? "hold for " + missing.join(", ") : "ready");`, `Accounts ready: 2
Team 3: hold for logging`),
    p("The third account needs a verified event in the archive and a separate Config check. The other four entries cover placement, login, controls and networking. The script treats missing evidence as a reason to wait, even if the underlying service may already be working.",
      "Tài khoản thứ ba cần sự kiện đã xác minh trong kho và kiểm Config riêng. Bốn mục còn lại là vị trí, đăng nhập, kiểm soát và mạng. Mã yêu cầu chờ khi thiếu bằng chứng dù dịch vụ bên dưới có thể đang chạy."),
    p("For Workloads, propose preventive checks for trail deletion and region use, detective checks for public buckets and unencrypted volumes, and proactive checks for those same two resource types in templates. Try the proposed changes in Sandbox first. Verify the actual catalog and supported regions before enabling them.",
      "Với Workloads, đội đề xuất chặn xoá trail và dùng sai vùng, phát hiện bucket công khai và ổ đĩa chưa mã hoá, kiểm chủ động hai loại tài nguyên đó trong mẫu. Đội thử thay đổi ở Sandbox trước. Bạn kiểm danh mục thực tế và vùng hỗ trợ trước khi bật."),
  ],
  tuKiem: [
    [["Can a detective control prevent a public read?", "Control phát hiện chặn được lượt đọc công khai không?"],
      ["It reports a configuration finding after evaluation. The team needs prevention or a separate remediation process to change access.", "Nó báo phát hiện sau khi đánh giá cấu hình. Đội cần biện pháp phòng ngừa hoặc quy trình khắc phục riêng để đổi quyền."]],
    [["Why separate Audit and Log Archive?", "Vì sao tách Audit và Log Archive?"],
      ["Investigators need to inspect evidence. Separating administration helps limit who can alter the original records.", "Điều tra viên cần xem chứng cứ. Tách quản trị giúp giới hạn người có thể sửa bản gốc."]],
    [["Does a proactive check cover direct API calls?", "Kiểm chủ động bao phủ API trực tiếp không?"],
      ["The hook runs during supported CloudFormation operations. A direct call takes a different path.", "Hook chạy trong thao tác CloudFormation được hỗ trợ. Lời gọi trực tiếp đi đường khác."]],
    [["What should you check before enrollment?", "Trước khi đăng ký tài khoản cần kiểm gì?"],
      ["Inspect existing Config resources and execution permissions. A conflicting setup can interrupt enrollment or leave monitoring gaps.", "Bạn xem tài nguyên Config và quyền thực thi hiện có. Cấu hình xung đột có thể làm đăng ký gián đoạn hoặc thiếu giám sát."]],
  ],
  phongVan: [
    [["When would you build your own landing zone?", "Khi nào em tự dựng landing zone?"],
      ["“I’d compare our network and logging requirements with the managed options. If we need a custom setup and have a team to maintain it, I’d consider Organizations with infrastructure code. I’d include maintenance and policy quotas in that decision.”", "“Em so yêu cầu mạng và log với lựa chọn có sẵn. Nếu cần tuỳ biến và có đội bảo trì, em cân nhắc Organizations cùng mã hạ tầng. Em tính cả công bảo trì và hạn mức chính sách.”"]],
    [["Would this stop a stolen application role?", "Cách này chặn được vai trò ứng dụng bị chiếm không?"],
      ["“I’d check what the role can read. A regional restriction and separate logs help contain and investigate the incident. I’d also tighten the role and fix the application path that exposed its credentials.”", "“Em kiểm vai trò đọc được gì. Luật vùng và log riêng giúp khoanh vùng và điều tra. Em còn thu hẹp quyền và sửa đường ứng dụng làm lộ thông tin đăng nhập.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-8-3-identity-center", "Give people and automation separate ways into the new account.", "Cấp đường vào tài khoản mới riêng cho người và máy."),
  lien: [
    link("cloud-architecture", "cloudarch-2-3-control-tower", "Cloud Architecture · Landing zones", "Cloud Architecture · Landing zone"),
    link("aws-devops-pro", "adp-8-1-organizations", "Organizations · Policy rollout", "Organizations · Triển khai chính sách"),
  ],
});
