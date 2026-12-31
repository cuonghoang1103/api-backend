import { bai, h, p, loi, soDo, mau, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["LabFlow’s third product team gets an account on Friday. On Monday, security asks for the history of a bucket change and finds a gap. The engineer who opened the account assumed someone else had configured logging. You’ll turn that handoff into a repeatable process and decide what evidence you need before the team starts work.", "Đội sản phẩm thứ ba của LabFlow nhận tài khoản hôm thứ Sáu. Sáng thứ Hai, đội bảo mật hỏi lịch sử thay đổi bucket thì thấy thiếu nhật ký. Người mở tài khoản tưởng đã có người khác cấu hình ghi log. Bạn sẽ chuẩn hoá việc bàn giao và xác định bằng chứng cần có trước khi đội bắt đầu làm việc."],
  noiDung: [
    h("What the platform team provides", "Đội nền tảng bàn giao gì?"),
    p("Imagine opening a business park. If every tenant installs its own cameras and decides where to keep the recordings, the first investigation could take days. AWS Control Tower coordinates existing services so that teams start with a common environment. The foundation is called a landing zone, and the repeatable configuration within it is a baseline.",
      "Hình dung bạn mở khu văn phòng. Nếu từng công ty tự lắp camera rồi tự chọn nơi giữ băng, lần điều tra đầu tiên có thể mất vài ngày. AWS Control Tower điều phối các dịch vụ sẵn có để các đội bắt đầu từ môi trường chung gọi là landing zone. Bộ cấu hình nền lặp lại được trong đó gọi là baseline."),
    p("When LabFlow opens an account, Organizations gives it a place in the tree. The team chooses which branches, called organizational units (OUs), and which regions to govern. Control Tower can then coordinate single sign-on through IAM Identity Center, activity logs through CloudTrail and configuration history through AWS Config. CloudFormation StackSets let the team distribute the same infrastructure definitions to many accounts at once.",
      "Khi LabFlow mở tài khoản, Organizations dành cho nó một chỗ trên cây. Đội chọn nhánh cần quản trị, gọi là đơn vị tổ chức (OU), cùng các vùng cần bao phủ. Control Tower có thể phối hợp đăng nhập một lần qua IAM Identity Center, ghi hoạt động qua CloudTrail và lưu lịch sử cấu hình qua AWS Config. Nhờ CloudFormation StackSets, đội đưa cùng một bản mô tả hạ tầng tới nhiều tài khoản trong một lượt."),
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
    p("The diagram shows how LabFlow arranged its Security OU. To find the missing history, open the landing zone manifest, the document that identifies enabled integrations and their accounts. It tells you where to start looking even if the team has changed its layout since the last audit.",
      "Sơ đồ cho thấy LabFlow bố trí OU Security thế nào. Để tìm lịch sử bị thiếu, bạn mở manifest của landing zone, tài liệu ghi những tích hợp đã bật và tài khoản phụ trách từng phần. Nhờ đó bạn biết bắt đầu tìm ở đâu ngay cả khi đội đã đổi cách bố trí từ lần kiểm toán trước."),
    p("In the video’s 3.3 example, the team looks for both kinds of records in Log Archive. The 4.0 example sends CloudTrail there and keeps Config history in a separate bucket in the account handling Config. Searching the old location after an upgrade could leave the auditor convinced that the records were lost.",
      "Trong ví dụ 3.3 của video, đội tìm cả hai loại bản ghi ở Log Archive. Ví dụ 4.0 gửi CloudTrail về đó nhưng giữ lịch sử Config trong bucket riêng ở tài khoản phụ trách Config. Nếu cứ tìm ở chỗ cũ sau khi nâng cấp, người kiểm toán có thể tưởng dữ liệu đã mất."),
    p("Why keep Audit separate from Log Archive? LabFlow wants the product team to generate events without being able to erase the evidence. Investigators work from Audit, where they can receive notifications through Amazon SNS and inspect findings. To establish whether anyone can delete the originals, look at the archive bucket’s permissions and retention protection.",
      "Vì sao tách Audit khỏi Log Archive? LabFlow muốn đội sản phẩm tạo được sự kiện nhưng không xoá được chứng cứ. Người điều tra làm việc từ Audit, nơi họ nhận thông báo qua Amazon SNS và xem các phát hiện. Muốn biết ai còn xoá được bản gốc, bạn xem quyền trên bucket lưu trữ và cơ chế bảo vệ thời hạn giữ."),
    p("Suppose the auditor wants to know who changed a bucket policy and who downloaded a file afterward. A test event reaching the archive proves delivery for that event. To answer both questions, check whether the trail records management events for the policy change and data events for the object read in the account and region named in the ticket.",
      "Giả sử kiểm toán viên muốn biết ai sửa chính sách bucket rồi ai tải tệp sau đó. Một sự kiện thử tới kho chỉ chứng minh đường giao nhận của sự kiện ấy. Muốn trả lời cả hai câu, bạn xem trail có ghi sự kiện quản trị khi đổi chính sách và sự kiện dữ liệu khi đọc đối tượng ở đúng tài khoản, vùng trong phiếu hay không."),
    h("Three moments to intervene", "Ba thời điểm can thiệp"),
    p("Suppose a developer tries to launch a machine outside the approved regions. A preventive control can stop that request before the machine exists. Control Tower can use a service control policy (SCP) to limit the caller, a resource control policy (RCP) to limit access to a resource, or a declarative policy to enforce a supported service setting.",
      "Giả sử lập trình viên thử bật máy ngoài vùng đã duyệt. Kiểm soát phòng ngừa (preventive control) có thể chặn yêu cầu trước khi máy ra đời. Control Tower có thể dùng chính sách kiểm soát dịch vụ (SCP) để giới hạn người gọi, chính sách kiểm soát tài nguyên (RCP) để giới hạn truy cập tài nguyên hoặc chính sách khai báo (declarative policy) để duy trì thiết lập dịch vụ được hỗ trợ."),
    p("What about an older bucket already open to the public? A detective control uses AWS Config to flag that existing configuration so someone can investigate and fix it. For the next release, a proactive control can catch the same problem earlier by running a CloudFormation hook that inspects the proposed resource before provisioning.",
      "Còn bucket cũ đã mở công khai thì sao? Kiểm soát phát hiện (detective control) dùng AWS Config đánh dấu cấu hình hiện có để người phụ trách điều tra và sửa. Đến lần phát hành sau, kiểm soát chủ động (proactive control) có thể bắt lỗi sớm hơn nhờ một bước kiểm của CloudFormation gọi là hook, chạy trước khi cấp tài nguyên."),
    loi("A team relies on a template check because every planned release uses CloudFormation. A developer then changes the bucket directly through an API. That path bypasses the hook, so the team needs a service-level restriction for actions it must prevent everywhere.",
      "Đội dựa vào bước kiểm mẫu vì mọi đợt phát hành theo kế hoạch đều dùng CloudFormation. Sau đó một lập trình viên sửa bucket trực tiếp qua API. Đường này bỏ qua hook nên đội cần giới hạn ở cấp dịch vụ cho hành động phải chặn ở mọi đường."),
    p("The catalog also describes how strongly AWS recommends a control, using labels such as mandatory, strongly recommended and elective. The word mandatory can mislead a reviewer who assumes the rule is already active. Starting with landing zone 4.0, even mandatory controls are no longer applied automatically by default, so check the enabled list for the target OU.",
      "Danh mục còn cho biết AWS khuyến nghị áp dụng control ở mức nào qua các nhãn bắt buộc, khuyến nghị mạnh và tuỳ chọn. Người duyệt thấy chữ bắt buộc rất dễ tưởng luật đã chạy. Từ landing zone 4.0, ngay cả control bắt buộc cũng không còn tự áp mặc định, nên bạn cần xem danh sách đã bật ở OU đích."),
    h("Read a proposed restriction", "Đọc luật đề xuất"),
    mau("json", `{"Version":"2012-10-17",
 "Statement":[{"Effect":"Deny","Resource":"*",
   "Action":["cloudtrail:StopLogging","cloudtrail:DeleteTrail",
             "s3:PutBucketPublicAccessBlock"]}]}`),
    p("LabFlow wrote this SCP for the exercise. Version selects the syntax, then Statement denies the listed actions across all resources. The first two actions stop users from turning off logging or deleting a trail. The final line blocks both changing and deleting the bucket’s public access block because DeletePublicAccessBlock uses the same s3:PutBucketPublicAccessBlock permission.",
      "LabFlow tự viết SCP này để luyện tập. Version chọn cú pháp, rồi Statement cấm các hành động liệt kê trên mọi tài nguyên. Hai hành động đầu ngăn người dùng tắt ghi nhật ký hoặc xoá trail. Dòng cuối ngăn cả sửa lẫn xoá cấu hình chặn truy cập công khai của bucket, vì API DeletePublicAccessBlock cũng kiểm quyền s3:PutBucketPublicAccessBlock."),
    p("What happens if the team attaches this policy before enabling the block? The operator who wants to make the bucket safer can be denied too. To restrict changes at account level, add s3:PutAccountPublicAccessBlock. For organization-wide protection, an Organizations S3 policy (S3_POLICY) can override account settings and keep public access blocked without that maintenance trap.",
      "Nếu đội gắn luật trước khi bật chặn thì sao? Người trực muốn bảo vệ bucket chặt hơn cũng có thể bị từ chối. Muốn hạn chế thay đổi ở cấp tài khoản, đội thêm s3:PutAccountPublicAccessBlock. Để khoá truy cập công khai toàn tổ chức, chính sách S3 của Organizations (S3_POLICY) có thể ghi đè thiết lập cấp tài khoản và tránh được cái bẫy bảo trì ấy."),
    h("From request to handoff", "Từ phiếu yêu cầu tới bàn giao"),
    p("Before provisioning, estimate charges for configuration recording, logging, storage and networking. For a temporary environment, plan to remove workloads and unused network resources, review log retention and follow the account closure process. This exercise stays local.",
      "Trước khi cấp phát, đội ước tính phí ghi cấu hình, nhật ký, lưu trữ và mạng. Với môi trường tạm, đội lên lịch dọn ứng dụng và tài nguyên mạng thừa, rà thời hạn lưu log rồi làm thủ tục đóng tài khoản. Bài tập này chạy cục bộ."),
    p("When the third product team asks for an account, it submits a request through Account Factory, which uses a Service Catalog product. The name and email identify the account, the target OU determines inherited rules and the intended user tells the team who needs access. Once provisioning succeeds, LabFlow tests login, logging and networking before handing over the account.",
      "Khi đội sản phẩm thứ ba cần tài khoản, họ gửi phiếu qua Account Factory, nơi dùng một sản phẩm của Service Catalog để cấp tài khoản. Tên và thư điện tử xác định tài khoản, OU đích quyết định luật kế thừa, còn tên người nhận cho biết cần cấp quyền cho ai. Khi cấp phát xong, LabFlow thử đăng nhập, ghi nhật ký và kết nối mạng rồi mới bàn giao."),
    p("A fourth team could copy the third team’s request and accidentally inherit its cost center. With Account Factory for Terraform (AFT), the reviewer can spot that mistake in Git alongside the OU and customization package. LabFlow can also use Account Factory Customization or Customizations for AWS Control Tower with CloudFormation, provided one system owns each setting.",
      "Đội thứ tư có thể chép phiếu của đội thứ ba rồi vô tình nhận luôn mã chi phí của họ. Với Account Factory for Terraform (AFT), người duyệt phát hiện lỗi ấy ngay trong Git khi xem OU và gói tuỳ biến. LabFlow còn có thể dùng Account Factory Customization hoặc Customizations for AWS Control Tower với CloudFormation, miễn là mỗi thiết lập chỉ do một hệ thống quản lý."),
    p("If someone edits or removes a managed SCP, the actual configuration can diverge from the intended one. Control Tower calls this drift. Since August 20, 2025, it handles an extra attachment of a control’s SCP to another OU or directly to a member account automatically, so that attachment alone no longer reports drift.",
      "Nếu ai đó sửa nội dung hoặc gỡ SCP đang được quản lý, cấu hình thực tế có thể lệch khỏi cấu hình dự kiến. Control Tower gọi tình trạng này là drift. Từ 20/08/2025, dịch vụ tự xử lý việc gắn thêm SCP của control sang OU khác hoặc trực tiếp vào tài khoản thành viên, nên riêng việc gắn thêm ấy không còn báo drift."),
    p("For an existing account, check its Config resources and execution role before enrollment. From landing zone 3.1 onward, setting RemediationType to Inheritance Drift enables automatic enrollment when the account enters a registered OU, even through MoveAccount. Moving it out automatically removes the baseline and controls, which is why LabFlow tightly restricts organizations:MoveAccount.",
      "Với tài khoản có sẵn, đội kiểm tài nguyên Config và vai trò thực thi trước khi đăng ký. Từ landing zone 3.1, đặt RemediationType thành Inheritance Drift thì tài khoản tự nhận baseline và control khi vào OU đã đăng ký, kể cả qua MoveAccount. Chuyển ra ngoài thì chúng tự bị gỡ, nên LabFlow giữ rất chặt quyền organizations:MoveAccount."),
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
    p("The first two teams have already passed. The script checks the third team’s five entries and finds that placement, login, controls and networking all have evidence. Logging is still unverified, so the count stays at two until someone finds a test event in the archive and checks Config separately.",
      "Hai đội đầu đã qua nghiệm thu. Mã kiểm năm mục của đội thứ ba và thấy vị trí, đăng nhập, kiểm soát và mạng đều có bằng chứng. Nhật ký còn chưa xác minh nên con số vẫn là hai cho tới khi có người tìm thấy sự kiện thử trong kho và kiểm riêng Config."),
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
