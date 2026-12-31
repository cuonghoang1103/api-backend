import { bai, h, p, loi, mau, chay, link, soDo } from "./_chung.mjs";

export default bai({
lead: ["LabFlow releases a new application setting every morning. Each review also includes the VPC and the order database because one stack owns everything. Now the platform team needs to roll out monitoring to thirty accounts in three regions. You’ll separate the release boundaries, migrate a shared network value and design a rollout that can stop before a mistake reaches every account.", "LabFlow phát hành cấu hình ứng dụng mới mỗi sáng. Lần nào đội cũng phải rà cả VPC và cơ sở dữ liệu đơn hàng vì một stack quản lý tất cả. Giờ đội nền tảng cần triển khai giám sát cho ba mươi tài khoản ở ba vùng. Bạn sẽ tách phạm vi phát hành, chuyển giá trị mạng dùng chung và thiết kế đợt triển khai có thể dừng trước khi lỗi lan khắp nơi."],
  noiDung: [
    h("Start with the rate of change", "Tách theo nhịp thay đổi"),
    p("The foundations and plumbing of a house last longer than its furniture. The network team owns subnets and routes that rarely change. The data team needs careful review for RDS, caches and S3 storage. The application team may update its ECS service and load balancer several times a day.",
      "Móng và đường nước trong nhà tồn tại lâu hơn đồ nội thất. Đội mạng giữ subnet và tuyến ít đổi. Đội dữ liệu cần duyệt kỹ RDS, bộ nhớ đệm và kho S3. Đội ứng dụng có thể cập nhật dịch vụ ECS cùng bộ cân bằng tải nhiều lần mỗi ngày."),
    p("Separate stacks give each team a smaller review surface and a clearer permission boundary. They also help when a template approaches the resource quota. Check the limits for a single template and for an operation across a hierarchy before splitting a large system. Changing the file layout alone does not isolate every failure.",
      "Stack riêng giúp từng đội rà ít thành phần hơn và phân quyền rõ hơn. Cách này cũng hữu ích khi mẫu gần chạm hạn mức tài nguyên. Trước khi tách hệ thống lớn, bạn kiểm giới hạn cho một mẫu và cho một thao tác trên cả cây. Chỉ chia tệp chưa đủ cô lập mọi lỗi."),
    h("One contractor and two subcontractors", "Một thầu chính và hai thầu phụ"),
    p("A nested stack is a child managed through a parent. The top-level parent is the root stack. It can reuse a standard load balancer template across projects and pass different inputs to each copy. The parent coordinates the deployment, so a child failure can trigger rollback across the operation.",
      "Stack lồng (nested stack) là stack con do stack cha quản lý. Stack cha trên cùng gọi là stack gốc (root stack). Nó có thể dùng lại mẫu cân bằng tải chuẩn cho nhiều dự án với đầu vào khác nhau. Cha điều phối triển khai nên lỗi ở con có thể khiến cả đợt quay lui."),
    soDo("A[Root] --> B[Network child]\\n  B --> C[VpcId output]\\n  C --> D[Service child]", "A[Stack gốc] --> B[Stack mạng con]\\n  B --> C[Đầu ra VpcId]\\n  C --> D[Stack dịch vụ con]"),
    p("The examples are for reading only and have not been deployed. Uploading templates and creating infrastructure can incur charges. For a real test, delete the root after checking retention rules and remove disposable template objects from storage. The following excerpt assumes two uploaded templates and uses a placeholder for their bucket.",
      "Các mẫu chỉ để đọc hiểu, chưa triển khai. Tải mẫu lên và tạo hạ tầng có thể phát sinh phí. Nếu thử thật, bạn kiểm luật giữ lại rồi xoá stack gốc và dọn đối tượng mẫu thử khỏi kho. Đoạn sau giả định có hai mẫu đã tải lên và dùng tên kho giữ chỗ."),
    mau("yaml", `Resources:
  NetworkStack:
    Type: AWS::CloudFormation::Stack
    Properties:
      TemplateURL: https://BUCKET.s3.amazonaws.com/network.yaml
      Parameters:
        CidrBlock: 10.20.0.0/16
  ServiceStack:
    Type: AWS::CloudFormation::Stack
    Properties:
      TemplateURL: https://BUCKET.s3.amazonaws.com/service.yaml
      Parameters:
        VpcId: !GetAtt NetworkStack.Outputs.VpcId`),
    p("Each resource has the stack type and a TemplateURL pointing to its child template in S3. The first Parameters block passes a network range to the child. The second reads the VpcId output from that child and passes it into the service template. CloudFormation can infer the dependency from GetAtt and create the network first.",
      "Mỗi tài nguyên có kiểu stack và TemplateURL trỏ tới mẫu con trên S3. Khối Parameters đầu truyền dải mạng xuống con. Khối sau đọc đầu ra VpcId từ con đó rồi chuyển vào mẫu dịch vụ. CloudFormation suy ra phụ thuộc từ GetAtt và tạo mạng trước."),
    p("Suppose only the service template changes. Update the root with the new child template location and inspect the nested changes. A shared lifecycle means the root coordinates the operation. Unchanged child resources need not be rebuilt each time. If the service fails, check child events for the original error and watch the root for the overall result.",
      "Giả sử chỉ mẫu dịch vụ đổi. Bạn cập nhật stack gốc với vị trí mẫu con mới rồi xem thay đổi lồng. Chung vòng đời nghĩa là gốc điều phối thao tác. Tài nguyên con không đổi có thể tiếp tục dùng. Nếu dịch vụ lỗi, bạn tìm lỗi gốc ở sự kiện con và theo dõi kết quả chung ở stack gốc."),
    h("A socket with a fixed label", "Ổ cắm có nhãn cố định"),
    p("For independent releases, use a cross-stack reference. The network team publishes a named output, like a labelled socket. The service team plugs into that name. Each export name must be unique within an account and region. This particular Export and ImportValue mechanism works only inside that boundary.",
      "Để phát hành độc lập, đội dùng tham chiếu chéo stack (cross-stack reference). Đội mạng công bố đầu ra có tên như ổ cắm dán nhãn. Đội dịch vụ cắm vào tên đó. Mỗi tên export phải duy nhất trong một tài khoản và vùng. Cặp Export và ImportValue này chỉ hoạt động trong ranh giới ấy."),
    mau("yaml", `# network.yaml
Outputs:
  VpcId:
    Value: !Ref Network
    Export:
      Name: !Sub '\${AWS::StackName}-VpcId'
  SubnetId:
    Value: !Ref PrivateSubnet
    Export:
      Name: !Sub '\${AWS::StackName}-SubnetId'`),
    mau("yaml", `# service.yaml
Resources:
  ServiceGroup:
    Type: AWS::EC2::SecurityGroup
    Properties:
      GroupDescription: LabFlow service
      VpcId: !ImportValue labflow-network-VpcId`),
    p("The first file assumes Network and PrivateSubnet already exist in its Resources section. Each Ref supplies an identifier and Sub prefixes the export with the stack name. In the second file the security group gets a description and imports the VPC identifier. If the network stack is named labflow-network, the two names match exactly.",
      "Tệp đầu giả định Network và PrivateSubnet đã có trong Resources. Mỗi Ref cấp mã, còn Sub thêm tên stack vào đầu export. Tệp sau đặt mô tả nhóm bảo mật rồi nhập mã VPC. Nếu stack mạng tên labflow-network thì hai tên khớp nhau."),
    loi("The operator deletes the network stack because all the servers are gone. A security group in another stack still imports the VPC identifier, so the deletion fails. Check stack events and the list of importers even if the initial delete request returned quietly.", "Người trực xoá stack mạng vì nghĩ máy chủ đã hết. Nhóm bảo mật ở stack khác vẫn nhập mã VPC nên xoá thất bại. Bạn kiểm sự kiện stack và danh sách bên nhập dù yêu cầu xoá ban đầu trả về im lặng."),
    p("An active import also blocks changing the exported value. Publish a second name, move each consumer and check for remaining imports before removing the old name. A new VPC can mean replacing dependent resources, so test connectivity and plan the cutover. Parameter Store offers looser coupling when consumers can deliberately refresh their configuration.",
      "Khi còn bên nhập, đội cũng bị chặn đổi giá trị export. Bạn công bố tên thứ hai, chuyển từng bên dùng rồi kiểm còn ai nhập trước khi gỡ tên cũ. VPC mới có thể kéo theo thay tài nguyên phụ thuộc nên cần thử kết nối và lên lịch chuyển. Parameter Store giảm ràng buộc khi bên dùng có thể chủ động làm mới cấu hình."),
    h("One standard for many branches", "Một chuẩn cho nhiều chi nhánh"),
    p("A StackSet distributes a template to many accounts and regions like a franchise sending standards to its branches. A stack instance represents one target account and region. Thirty accounts across three regions give ninety targets. An instance can record a failed attempt even when the underlying stack was never created.",
      "StackSet phân phối mẫu tới nhiều tài khoản và vùng như trụ sở gửi chuẩn cho chi nhánh. Một bản thể (stack instance) đại diện cho một cặp tài khoản và vùng. Ba mươi tài khoản ở ba vùng cho chín mươi đích. Bản thể có thể ghi nhận lần thử lỗi dù stack thật chưa tạo được."),
    p("With self-managed permissions, configure an administration role in the controlling account and a trusted execution role in each target. This works for independent accounts. With service-managed permissions, the management account enables trusted access for AWS Organizations and StackSets, and AWS manages the required roles. Target an organisational unit (OU), a group of accounts under common administration.",
      "Với quyền tự quản (self-managed), đội cấu hình vai trò quản trị ở tài khoản điều phối và vai trò thực thi tin cậy ở từng đích. Cách này dùng được cho tài khoản rời. Với quyền do dịch vụ quản lý (service-managed), tài khoản quản lý bật trusted access cho AWS Organizations và StackSets rồi AWS quản lý các vai trò cần thiết. Đích là đơn vị tổ chức (OU), nhóm tài khoản cùng quản lý."),
    p("A delegated administrator can handle daily operations for the organisation. Treat that delegation as powerful because it can reach beyond a single application team. Keep the management account’s own baseline separate. For LabFlow, check coverage for CloudTrail, AWS Config, GuardDuty and S3 public access blocking before deploying anything that might duplicate existing organisation controls.",
      "Quản trị viên được uỷ quyền (delegated administrator) có thể vận hành hằng ngày cho tổ chức. Quyền này rất rộng vì có thể vượt phạm vi một đội ứng dụng. Đội triển khai chuẩn riêng cho tài khoản quản lý. Với LabFlow, bạn rà phạm vi CloudTrail, AWS Config, GuardDuty và chặn truy cập công khai S3 trước khi triển khai trùng kiểm soát sẵn có."),
    p("These AWS commands are for reading only and were not run. A baseline can incur monitoring and storage fees across every target. Test a small OU first and plan removal of test instances, retained data and the empty StackSet. Replace OU_ID with the target identifier in an authorised management-account session.",
      "Các lệnh AWS chỉ để đọc hiểu, chưa chạy. Cấu hình nền có thể phát sinh phí giám sát và lưu trữ ở từng đích. Đội thử OU nhỏ trước và lên kế hoạch dọn bản thể thử, dữ liệu giữ lại cùng StackSet rỗng. Thay OU_ID bằng mã đích trong phiên tài khoản quản lý đủ quyền."),
    mau("bash", `aws cloudformation create-stack-set --stack-set-name baseline --template-body file://baseline.yaml --permission-model SERVICE_MANAGED --auto-deployment Enabled=true,RetainStacksOnAccountRemoval=false
aws cloudformation create-stack-instances --stack-set-name baseline --deployment-targets OrganizationalUnitIds=OU_ID --regions ap-southeast-1 us-east-1 --operation-preferences FailureToleranceCount=1,MaxConcurrentCount=2`),
    p("The first line registers the template and enables automatic deployment for new members of targeted OUs. The false setting requests deletion on removal from scope, subject to resource policies and failures. The second line targets two regions. The concurrency setting caps parallel accounts, while the failure tolerance applies per region. With a tolerance of one, the second failure breaches it. Already running work can still finish.",
      "Dòng đầu đăng ký mẫu và bật triển khai tự động cho thành viên mới của OU đích. Giá trị false yêu cầu xoá khi ra khỏi phạm vi, còn tuỳ chính sách tài nguyên và lỗi. Dòng sau chọn hai vùng. Cấu hình song song giới hạn số tài khoản chạy cùng lúc, còn ngưỡng lỗi tính theo vùng. Ngưỡng một bị vượt khi lỗi thứ hai xảy ra. Tác vụ đã chạy vẫn có thể hoàn tất."),
    p("The Capital One incident illustrates the impact of excessive permissions. A broad execution role with loose trust could let a compromised administrator spread an unwanted IAM change throughout the organisation. Restrict trust, review template changes and use appropriate organisation controls. Check service-linked role exceptions before relying on a service control policy.",
      "Sự cố Capital One minh hoạ tác động của quyền quá rộng. Vai trò thực thi rộng và tin cậy lỏng có thể cho phép quản trị viên bị chiếm quyền phát tán thay đổi IAM khắp tổ chức. Đội giới hạn tin cậy, duyệt mẫu và dùng kiểm soát tổ chức phù hợp. Bạn kiểm ngoại lệ của vai trò liên kết dịch vụ trước khi dựa vào chính sách kiểm soát dịch vụ."),
  ],
  may: true, phut: 30,
  viec: [
    ["Split the network and service excerpts into two files. Draw three consumers and plan the migration to a new export without deleting the old one early.","Tách hai đoạn mạng và dịch vụ thành hai tệp. Vẽ ba bên dùng rồi lập kế hoạch chuyển sang export mới mà không gỡ tên cũ quá sớm."],
    ["Run the solution twice with node rollout.js. Explain the last two decisions and predict what happens if you change the tolerance to zero.","Chạy lời giải hai lần bằng node rollout.js. Giải thích hai quyết định cuối rồi dự đoán kết quả khi đổi ngưỡng về không."],
  ],
  giai: [
    p("Start with three consumers of the old VPC export. Publish a second export while the original still exists. Move the API, worker and reporting stacks in that order, checking each service before the next move. The model counts remaining imports after each release.",
      "Ban đầu có ba bên dùng export VPC cũ. Đội công bố export thứ hai khi bản đầu vẫn còn. Chuyển lần lượt stack API, xử lý nền và báo cáo, kiểm từng dịch vụ trước khi chuyển tiếp. Mô hình đếm lượt nhập còn lại sau mỗi lần phát hành."),
    chay(`let imports = 3;
while (imports > 0) {
  imports--;
  console.log("Old imports:", imports);
}
const tolerance = 1;
for (const failures of [1, 2]) {
  console.log(failures, failures > tolerance ? "stop" : "continue");
}`, `Old imports: 2
Old imports: 1
Old imports: 0
1 continue
2 stop`),
    p("After the third move, verify the actual importer list before removing the original export. The first failure stays within tolerance and the second breaches it in the same region. At zero tolerance both cases would stop. This model ignores concurrent requests and cannot predict the final number of failed instances.",
      "Sau lần chuyển thứ ba, bạn kiểm danh sách bên nhập thực tế trước khi gỡ export cũ. Lỗi đầu nằm trong ngưỡng còn lỗi thứ hai cùng vùng vượt ngưỡng. Nếu đặt ngưỡng không thì cả hai trường hợp đều dừng. Mô hình bỏ qua yêu cầu đồng thời nên không dự đoán được tổng số bản thể lỗi cuối cùng."),
  ],
  tuKiem: [
    [["Can ImportValue cross regions?", "ImportValue qua vùng được không?"],
      ["The export must be visible in the same account and region. For a remote consumer, design a separate distribution mechanism.", "Export phải hiện diện trong cùng tài khoản và vùng. Bên dùng ở xa cần cơ chế phân phối riêng."]],
    [["Why does the network child run first?", "Sao stack con mạng chạy trước?"],
      ["The service needs an output from the network. GetAtt expresses that dependency.", "Dịch vụ cần đầu ra từ mạng. GetAtt thể hiện phụ thuộc đó."]],
    [["What does retaining stacks on removal do?", "Giữ stack khi rời OU có tác dụng gì?"],
      ["The stack can remain in the account outside StackSet management. Assign a new owner for future updates.", "Stack có thể ở lại tài khoản ngoài quản lý StackSet. Đội cần giao người quản lý cập nhật sau này."]],
    [["Does one failure stop this rollout?", "Một lỗi có dừng đợt này không?"],
      ["One failure is within the stated regional tolerance. Zero tolerance would stop scheduling after the first failure.", "Một lỗi nằm trong ngưỡng vùng đã đặt. Ngưỡng không sẽ dừng xếp việc sau lỗi đầu tiên."]],
  ],
  phongVan: [
    [["Why split a large stack?", "Sao tách stack lớn?"],
      ["I’d split by ownership and release frequency. That limits the reach of a bad change and helps keep templates within quotas.", "Em tách theo người quản lý và nhịp phát hành. Cách đó thu hẹp tác động của lỗi và giúp mẫu nằm trong hạn mức."]],
    [["How do new accounts receive monitoring?", "Tài khoản mới nhận giám sát thế nào?"],
      ["I’d enable trusted access and target the OU with a service-managed StackSet. Then I’d verify automatic deployment and check the management account separately.", "Em bật trusted access rồi nhắm OU bằng StackSet do dịch vụ quản lý. Sau đó em kiểm triển khai tự động và kiểm riêng tài khoản quản lý."]],
  ],
  tiep: link("aws-devops-pro", "adp-3-5-custom-resource", "Extend CloudFormation with custom logic.", "Mở rộng CloudFormation bằng logic riêng."),
  lien: [
    link("infrastructure-as-code", "iac-1-1-khai-bao", "Declarative infrastructure", "Hạ tầng khai báo"),
    link("cloud-aws", "aws-3-1-vpc-subnet", "VPC", "VPC"),
  ],
});
