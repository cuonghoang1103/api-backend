import { bai, h, p, loi, mau, chay, link, soDo } from "./_chung.mjs";

export default bai({
lead: ["LabFlow releases a new application setting every morning. Each review also includes the VPC and the order database because one stack owns everything. Now the platform team needs to roll out monitoring to thirty accounts in three regions. You’ll separate the release boundaries, migrate a shared network value and design a rollout that can stop before a mistake reaches every account.", "LabFlow phát hành cấu hình ứng dụng mới mỗi sáng. Lần nào đội cũng phải rà cả VPC và cơ sở dữ liệu đơn hàng vì một stack quản lý tất cả. Giờ đội nền tảng cần triển khai giám sát cho ba mươi tài khoản ở ba vùng. Bạn sẽ tách phạm vi phát hành, chuyển giá trị mạng dùng chung và thiết kế đợt triển khai có thể dừng trước khi lỗi lan khắp nơi."],
  noiDung: [
    h("Start with the rate of change", "Tách theo nhịp thay đổi"),
    p("A house may keep the same plumbing for years while the owner changes the furniture every month. LabFlow’s subnets and routes change about as rarely, so the network team looks after them. The data team reviews changes to RDS, caches and S3 carefully because a mistake could cost orders. The application team needs a way to release an ECS change several times a day without asking both teams to review it.",
      "Trong nhà, đường nước có thể dùng nhiều năm còn bàn ghế thì tháng nào cũng đổi được. Ở LabFlow, subnet và tuyến cũng ít đổi nên đội mạng giữ riêng. Đội dữ liệu duyệt kỹ thay đổi RDS, bộ nhớ đệm và S3 vì sơ suất có thể làm mất đơn hàng. Vậy làm sao để đội ứng dụng phát hành thay đổi ECS nhiều lần mỗi ngày mà không phải nhờ cả hai đội kia duyệt?"),
    p("Give the application its own stack and limit its deployment role to those resources. That reduces the reach of a mistake and keeps the template within the limit of 500 resources. A directly submitted template can be up to 51,200 bytes, or 1 MB through S3. Splitting the file still leaves a limit of 2,500 resources per operation across a nested hierarchy.",
      "Bạn cho ứng dụng một stack riêng rồi giới hạn vai trò triển khai trong phạm vi ấy. Nhờ vậy lỗi ít lan rộng hơn và đội dễ giữ mỗi mẫu trong hạn mức 500 tài nguyên. Mẫu gửi thẳng tối đa 51.200 byte, còn qua S3 tối đa 1 MB. Chia tệp rồi thì mỗi thao tác trên cả cây stack lồng vẫn giới hạn 2.500 tài nguyên."),
    h("One contractor and two subcontractors", "Một thầu chính và hai thầu phụ"),
    p("Sometimes the same team wants to deploy a network and a service together while reusing the network design elsewhere. A <strong>nested stack</strong> works like a subcontractor. The top-level contractor, called the root stack, passes each child the inputs for this job and coordinates the whole deployment. If the child fails, the operation can roll back across the hierarchy, so this arrangement suits components that share a release cycle.",
      "Có lúc cùng một đội muốn triển khai mạng và dịch vụ chung một đợt mà vẫn dùng lại thiết kế mạng ở nơi khác. <strong>Stack lồng</strong> (nested stack) giống thầu phụ, nhận đầu vào từ thầu chính là stack gốc (root stack). Stack gốc điều phối cả đợt nên lỗi ở một stack con có thể khiến cả cây quay lui. Vì thế đội dùng cách này khi các phần có chung nhịp phát hành."),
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
    p("Read NetworkStack first. Its type tells CloudFormation to create a child stack, and TemplateURL points to network.yaml in S3. The parent passes 10.20.0.0/16 to the child as CidrBlock. ServiceStack uses the same type but points to service.yaml and needs the VpcId output of NetworkStack. That GetAtt reference tells CloudFormation to finish the network before creating the service.",
      "Bạn đọc NetworkStack trước. Dòng Type yêu cầu CloudFormation tạo stack con, còn TemplateURL trỏ đến network.yaml trên S3. Cha truyền dải 10.20.0.0/16 xuống con qua CidrBlock. ServiceStack dùng cùng kiểu nhưng trỏ tới service.yaml và cần đầu ra VpcId của NetworkStack. Nhờ tham chiếu GetAtt ấy, CloudFormation biết phải làm xong mạng trước khi tạo dịch vụ."),
    p("Next week LabFlow changes only the service. Update the root to point to the revised child template and check the nested changes to see whether the network is affected. Sharing a lifecycle does not mean rebuilding unchanged resources. If deployment fails, look for the original error in the child’s events and watch the root to see how far rollback has progressed.",
      "Tuần sau LabFlow chỉ sửa dịch vụ. Bạn cập nhật stack gốc để trỏ tới mẫu con mới rồi xem thay đổi bên dưới có đụng mạng không. Chung vòng đời vẫn cho phép giữ tài nguyên chưa đổi. Nếu triển khai lỗi, bạn tìm nguyên nhân trong sự kiện của stack con rồi theo dõi stack gốc để biết cả đợt đã quay lui tới đâu."),
    h("A socket with a fixed label", "Ổ cắm có nhãn cố định"),
    p("What if the network team wants to leave its stack alone while the service team releases every morning? A <strong>cross-stack reference</strong> works like a labelled socket. The network team publishes an Export and the service team plugs into it through ImportValue. The label must be unique within the account and region, and both stacks must be there for this mechanism to work.",
      "Nếu đội mạng muốn để nguyên stack trong khi đội dịch vụ phát hành mỗi sáng thì sao? <strong>Tham chiếu chéo stack</strong> (cross-stack reference) giống ổ cắm có nhãn. Đội mạng công bố tên qua Export rồi đội dịch vụ cắm vào bằng ImportValue. Tên phải duy nhất trong tài khoản và vùng ấy, và cả hai stack phải ở đó thì cách này mới dùng được."),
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
    p("In network.yaml, the first Ref reads the VPC identifier from Network and the second reads the subnet identifier from PrivateSubnet. Both resources are declared elsewhere in that file. Each Sub adds the stack name to the export, so the first name becomes labflow-network-VpcId. In service.yaml, ServiceGroup declares a security group, gives it a description and uses that exact name to find its VPC.",
      "Trong network.yaml, Ref đầu lấy mã VPC từ Network, còn Ref sau lấy mã subnet từ PrivateSubnet. Cả hai tài nguyên đều được khai ở phần khác trong tệp. Mỗi Sub ghép tên stack vào export nên tên đầu thành labflow-network-VpcId. Sang service.yaml, ServiceGroup khai báo nhóm bảo mật, đặt mô tả rồi dùng đúng tên ấy để tìm VPC của mình."),
    loi("The operator sees that the last server is gone and deletes the network stack. The request seems to go through, but the service stack still imports the VPC identifier for its security group. Check Events and the list of importers to see why deletion failed. Even a group with no servers attached can keep the export in use.",
      "Người trực thấy máy chủ cuối cùng đã mất nên xoá stack mạng. Yêu cầu có vẻ đã được nhận, nhưng stack dịch vụ vẫn nhập mã VPC cho nhóm bảo mật. Bạn mở Events và danh sách bên nhập để thấy vì sao xoá thất bại. Ngay cả nhóm không còn máy nào gắn vào vẫn có thể giữ export."),
    p("Suppose LabFlow wants to move three services to a different VPC. While any of them imports the old value, CloudFormation blocks a change to that export. Publish a second name, migrate each consumer and check the connections before retiring the original. If the teams need to loosen that dependency, they can use Parameter Store, provided each consumer has a way to pick up the new value.",
      "Giả sử LabFlow muốn chuyển ba dịch vụ sang VPC khác. Chỉ cần một bên còn nhập giá trị cũ thì CloudFormation vẫn chặn sửa export ấy. Bạn công bố tên thứ hai rồi chuyển từng bên, kiểm đường kết nối trước khi bỏ tên cũ. Nếu muốn giảm ràng buộc, hai đội có thể dùng Parameter Store với điều kiện mỗi bên dùng đều có cách nhận giá trị mới."),
    p("What if the service runs elsewhere? The following property reads VpcId from labflow-network in Singapore without an Export. For another account, supply RoleArn for a role authorised to read the source stack. The example is for reading only and has not been deployed.",
      "Nếu dịch vụ chạy ở nơi khác thì sao? Thuộc tính dưới đây đọc VpcId từ labflow-network ở Singapore mà không cần Export. Khi đọc chéo tài khoản, bạn thêm RoleArn của vai trò được phép đọc stack nguồn. Ví dụ chỉ để đọc hiểu, chưa triển khai."),
    mau("yaml", `VpcId:
  Fn::GetStackOutput:
    StackName: labflow-network
    OutputName: VpcId
    Region: ap-southeast-1`),
    p("This weak reference lets the network team delete the source stack without blocking the deletion or notifying the consumer. The service reads the value again only when its own stack is created or updated. Reading a remote identifier does not make that VPC usable by a security group in another region. Check whether your cfn-lint version recognises the function.",
      "Tham chiếu yếu này cho phép đội mạng xoá stack nguồn mà không bị chặn hay báo cho bên dùng. Dịch vụ chỉ đọc lại khi tạo hoặc cập nhật stack của mình. Đọc được mã từ xa vẫn không cho phép nhóm bảo mật ở vùng khác dùng VPC ấy. Bạn kiểm bản cfn-lint đang dùng có nhận ra hàm này không."),
    h("One standard for many branches", "Một chuẩn cho nhiều chi nhánh"),
    p("LabFlow now needs the same monitoring setup in thirty accounts across three regions. A <strong>StackSet</strong> lets the platform team distribute one template to all ninety targets, much as a head office sends the same rules to each branch. Each account and region pair has a record called a stack instance. You can see a failed attempt there even if the underlying stack never came into existence.",
      "LabFlow cần cùng cấu hình giám sát ở ba mươi tài khoản trên ba vùng. <strong>StackSet</strong> cho phép đội nền tảng phân phối một mẫu tới cả chín mươi đích, giống trụ sở gửi cùng bộ luật tới các chi nhánh. Mỗi cặp tài khoản và vùng có một bản ghi gọi là stack instance. Bạn có thể thấy lần thử thất bại ở đó dù stack thật chưa kịp tạo."),
    p("Who gives the central team permission to work in those accounts? With self-managed permissions, you configure an administration role in the controlling account and a trusted execution role in each target, even when the accounts belong to different organisations. With service-managed permissions, the management account enables trusted access between AWS Organizations and StackSets. AWS then manages the required roles, and you can target an organisational unit (OU) that groups accounts under common administration.",
      "Ai cấp quyền cho đội trung tâm làm việc trong các tài khoản ấy? Với quyền tự quản (self-managed), bạn đặt vai trò quản trị ở tài khoản điều phối và vai trò thực thi tin cậy ở từng đích, kể cả khi các tài khoản thuộc tổ chức khác nhau. Với quyền do dịch vụ quản lý (service-managed), tài khoản quản lý bật trusted access giữa AWS Organizations và StackSets. AWS lo các vai trò cần thiết để bạn có thể nhắm cả đơn vị tổ chức (OU), tức nhóm tài khoản cùng quản lý."),
    p("If the team brings the SAM file from lesson 3.5 to a SERVICE_MANAGED StackSet, deployment fails because that model rejects macros, including AWS::Serverless-2016-10-31. Supply the expanded CloudFormation template instead.",
      "Nếu đội mang tệp SAM ở bài 3.5 sang StackSet kiểu SERVICE_MANAGED thì sẽ lỗi vì mô hình này không nhận macro, kể cả AWS::Serverless-2016-10-31. Đội cần đưa vào mẫu CloudFormation đã bung."),
    p("The platform team can delegate daily work to a member account called a delegated administrator. The management account can designate up to five, but cannot limit them by OU or operation. Deploy separately to the management account itself, and check where LabFlow already has CloudTrail, AWS Config, GuardDuty and S3 public access controls.",
      "Đội nền tảng có thể giao việc hằng ngày cho tài khoản thành viên gọi là quản trị viên được uỷ quyền (delegated administrator). Tài khoản quản lý được chỉ định tối đa năm quản trị viên nhưng không thể giới hạn họ theo OU hay thao tác. Đội triển khai riêng cho tài khoản quản lý và rà nơi LabFlow đã có CloudTrail, AWS Config, GuardDuty cùng chặn truy cập công khai S3."),
    p("These AWS commands are for reading only and were not run. A baseline can incur monitoring and storage fees across every target. Test a small OU first and plan removal of test instances, retained data and the empty StackSet. Replace OU_ID with the target identifier in an authorised management-account session.",
      "Các lệnh AWS chỉ để đọc hiểu, chưa chạy. Cấu hình nền có thể phát sinh phí giám sát và lưu trữ ở từng đích. Đội thử OU nhỏ trước và lên kế hoạch dọn bản thể thử, dữ liệu giữ lại cùng StackSet rỗng. Thay OU_ID bằng mã đích trong phiên tài khoản quản lý đủ quyền."),
    mau("bash", `aws cloudformation create-stack-set --stack-set-name baseline --template-body file://baseline.yaml --permission-model SERVICE_MANAGED --auto-deployment Enabled=true,RetainStacksOnAccountRemoval=false
aws cloudformation create-stack-instances --stack-set-name baseline --deployment-targets OrganizationalUnitIds=OU_ID --regions ap-southeast-1 us-east-1 --operation-preferences FailureToleranceCount=1,MaxConcurrentCount=2`),
    p("The first command registers baseline.yaml as baseline with service-managed permissions. Automatic deployment covers new members of the target OU, and false requests deletion when an account leaves scope, subject to resource policies and cleanup failures. The second command targets that OU in Singapore and Northern Virginia, with up to two accounts running at once. One failure per region is tolerated, but a second in that region stops new work even though running operations may finish.",
      "Lệnh đầu đăng ký baseline.yaml dưới tên baseline với quyền do dịch vụ quản lý. Đội bật triển khai tự động để tài khoản mới vào OU đích nhận cấu hình, còn false yêu cầu xoá khi tài khoản rời phạm vi, tuỳ chính sách tài nguyên và kết quả dọn. Lệnh thứ hai nhắm OU ấy ở Singapore và Bắc Virginia, mỗi lúc tối đa hai tài khoản. Đội chấp nhận một lỗi mỗi vùng, nhưng lỗi thứ hai cùng vùng sẽ dừng việc mới dù tác vụ đang chạy vẫn có thể hoàn tất."),
    p("Why might a request for ten parallel accounts run only one at a time? In the default Strict mode, concurrency cannot exceed the failure tolerance plus one, so a tolerance of zero limits it to one. To set the two independently, choose <code>ConcurrencyMode=SOFT_FAILURE_TOLERANCE</code>.",
      "Vì sao yêu cầu chạy song song mười tài khoản mà thực tế chỉ chạy từng tài khoản? Ở chế độ Strict mặc định, số tài khoản chạy cùng lúc tối đa bằng ngưỡng lỗi cộng một, nên ngưỡng 0 chỉ cho chạy một. Muốn đặt hai số độc lập, bạn chọn <code>ConcurrencyMode=SOFT_FAILURE_TOLERANCE</code>."),
    p("In the Capital One breach an attacker exploited a misconfigured firewall and used a cloud role to read data in S3. Now imagine the same access reaching the LabFlow administration account. A broadly trusted execution role could let an unwanted IAM change spread through the organisation. Limit the role’s trust and permissions, review the template and check service-linked role exceptions before relying on an organisation policy.",
      "Trong vụ Capital One, kẻ tấn công lợi dụng tường lửa cấu hình sai rồi dùng vai trò cloud để đọc dữ liệu S3. Bạn thử hình dung nếu kẻ ấy vào được tài khoản điều phối LabFlow. Vai trò thực thi tin cậy quá rộng có thể khiến một thay đổi IAM ngoài ý muốn lan khắp tổ chức. Đội cần giới hạn bên được tin cậy và quyền thực thi, duyệt mẫu rồi kiểm ngoại lệ cho vai trò liên kết dịch vụ trước khi dựa vào chính sách tổ chức."),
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
      ["ImportValue requires the same account and region. For another region or account, use Fn::GetStackOutput with Region and, for cross-account access, RoleArn. This weak reference leaves the source free to change or disappear.", "ImportValue chỉ dùng trong cùng tài khoản và vùng. Nếu khác vùng hoặc tài khoản, bạn dùng Fn::GetStackOutput với Region và thêm RoleArn khi đọc chéo tài khoản. Tham chiếu yếu này không chặn đổi hay xoá nguồn."]],
    [["Why does the network child run first?", "Sao stack con mạng chạy trước?"],
      ["ServiceStack cannot supply its VpcId until NetworkStack publishes the output. CloudFormation sees that dependency in GetAtt and creates the network first.","ServiceStack chưa có mã VpcId để truyền xuống cho tới khi NetworkStack công bố đầu ra. CloudFormation thấy phụ thuộc qua GetAtt nên tạo mạng trước."]],
    [["What does retaining stacks on removal do?", "Giữ stack khi rời OU có tác dụng gì?"],
      ["The stack stays in the account but the StackSet stops managing it. Someone in that account needs to take over future updates.","Stack ở lại tài khoản nhưng StackSet thôi quản lý. Đội cần giao người trong tài khoản ấy phụ trách các lần cập nhật sau."]],
    [["Does one failure stop this rollout?", "Một lỗi có dừng đợt này không?"],
      ["With a tolerance of one, the rollout can continue after the first failure in the region. Set the tolerance to zero and the first failure stops new work there.","Với ngưỡng một, đợt triển khai có thể tiếp tục sau lỗi đầu trong vùng. Nếu đặt ngưỡng bằng không, ngay lỗi đầu đã chặn việc mới ở vùng đó."]],
  ],
  phongVan: [
    [["Why split a large stack?", "Sao tách stack lớn?"],
      ["I’d split by ownership and release frequency. That limits the reach of a bad change and helps keep templates within quotas.", "Em tách theo người quản lý và nhịp phát hành. Cách đó thu hẹp tác động của lỗi và giúp mẫu nằm trong hạn mức."]],
    [["How do new accounts receive monitoring?", "Tài khoản mới nhận giám sát thế nào?"],
      ["I’d enable trusted access and target the OU with a service-managed StackSet using an expanded template without macros. Then I’d verify automatic deployment and check the management account separately.", "Em bật trusted access rồi nhắm OU bằng StackSet do dịch vụ quản lý, dùng mẫu đã bung hết macro. Sau đó em kiểm triển khai tự động và kiểm riêng tài khoản quản lý."]],
  ],
  tiep: link("aws-devops-pro", "adp-3-5-custom-resource", "Extend CloudFormation with custom logic.", "Mở rộng CloudFormation bằng logic riêng."),
  lien: [
    link("infrastructure-as-code", "iac-1-1-khai-bao", "Declarative infrastructure", "Hạ tầng khai báo"),
    link("cloud-aws", "aws-3-1-vpc-subnet", "VPC", "VPC"),
  ],
});
