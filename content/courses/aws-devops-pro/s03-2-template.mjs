import { bai, h, p, loi, mau, chay, link, soDo } from "./_chung.mjs";

export default bai({
lead: ["LabFlow’s test stack works in Singapore. Now the team wants development, testing and production in both Singapore and Tokyo. Six copies of the YAML would mean six edits for the next security patch. You’ll build one template, follow each value to its destination and catch bad references before deployment.",
    "Stack thử của LabFlow chạy tốt ở Singapore. Giờ đội muốn có môi trường phát triển, kiểm thử và sản xuất tại cả Singapore lẫn Tokyo. Nếu chép YAML thành sáu bản, đến đợt vá sau bạn lại phải sửa sáu nơi. Bạn sẽ viết một mẫu chung, lần theo từng giá trị đến nơi dùng và bắt lỗi tham chiếu trước khi triển khai."],
  noiDung: [
    h("Read the contract from the top", "Đọc hợp đồng từ đầu"),
    p("Imagine that LabFlow’s six deployments are six houses built from one contract. The <strong>template</strong> gives the builder the same instructions each time, but the buyer can specify the site on a form called Parameters. Mappings supplies a table of fixed choices, such as how long each site keeps reports. Conditions decides whether to include an extra feature, and Outputs records what the builder hands over.",
      "Bạn hình dung sáu lần triển khai LabFlow như sáu căn nhà xây theo một hợp đồng. Bản mẫu (template) chỉ cho thợ cách làm chung, còn khách chọn địa điểm trên phiếu Parameters. Trong Mappings, đội ghi sẵn bảng tra như mỗi nơi giữ báo cáo bao lâu. Conditions quyết định có làm thêm hạng mục nào không, còn Outputs ghi những gì thợ bàn giao."),
    p("What if you left out all the options? You would still need Resources, the section that tells CloudFormation what to build. You can add Metadata to help another engineer read the file, Rules to check inputs together and Transform to expand shorthand. To carry a choice from the form to the work order, you use an <strong>intrinsic function</strong>, much like a formula that reads another cell in a spreadsheet.",
      "Nếu bỏ hết các lựa chọn thì bạn vẫn cần Resources để CloudFormation biết phải xây gì. Bạn có thể thêm Metadata giúp đồng nghiệp đọc mẫu, Rules để kiểm các đầu vào cùng nhau và Transform để mở rộng cách viết tắt. Muốn đưa lựa chọn trên phiếu vào phần thi công, bạn dùng <strong>hàm nội tại</strong> (intrinsic function) giống công thức đọc ô khác trong bảng tính."),
    soDo("A[Inputs and lookup tables] --> B[Conditions]\n  B --> C[Resources]\n  C --> D[Outputs]",
      "A[Đầu vào và bảng tra] --> B[Điều kiện]\n  B --> C[Tài nguyên]\n  C --> D[Đầu ra]"),
    h("Choose the inputs first", "Chọn đầu vào trước"),
    p("If a colleague types prdo instead of prod, you want to catch the mistake before the stack creates anything. Declare the parameter type, offer a default if there is a safe choice and use AllowedValues to limit the menu. For a free-form string, AllowedPattern checks its shape. For a VPC identifier, AWS::EC2::VPC::Id lets CloudFormation check the resource itself, although you still need to inspect the routes.",
      "Nếu đồng nghiệp gõ prdo thay vì prod, bạn muốn phát hiện trước khi stack tạo gì cả. Bạn khai kiểu tham số, đặt mặc định nếu có lựa chọn an toàn rồi dùng AllowedValues để giới hạn danh sách. Với chuỗi nhập tự do, AllowedPattern kiểm hình dạng chuỗi. Riêng mã VPC có kiểu AWS::EC2::VPC::Id để CloudFormation kiểm tài nguyên, còn tuyến mạng thì bạn vẫn phải xem riêng."),
    p("How does LabFlow turn a choice of prod into a retention period? Think of EnvMap as a table with one row per environment. Fn::FindInMap looks up the intersection of the prod row and the Days column. The table holds fixed values so the reviewer can see all three policies at a glance, while the expression that picks a row belongs where the value is used.",
      "LabFlow chọn prod rồi tính ra số ngày giữ báo cáo bằng cách nào? Bạn hình dung EnvMap là bảng có mỗi môi trường một dòng. Fn::FindInMap tìm ô giao giữa dòng prod và cột Days. Bảng giữ giá trị cố định để người duyệt nhìn được cả ba chính sách, còn biểu thức chọn dòng nằm ngay chỗ dùng giá trị."),
    p("Suppose the team wants to show a label only in production. Name the test IsProd and use Fn::Equals to compare the environment with prod. For a more involved test you can combine results with Fn::And, Fn::Or and Fn::Not. Attach Condition to an entire output or resource when it should disappear on a false result, or use Fn::If when only a single property should vary.",
      "Giả sử đội chỉ muốn hiện nhãn ở môi trường thật. Bạn đặt tên phép kiểm là IsProd rồi dùng Fn::Equals so môi trường với prod. Nếu cần kiểm nhiều điều, bạn kết hợp kết quả bằng Fn::And, Fn::Or và Fn::Not. Muốn bỏ cả đầu ra hay tài nguyên khi điều kiện sai thì gắn Condition lên đó, còn nếu chỉ đổi một thuộc tính thì dùng Fn::If."),
    h("A report bucket and an image input", "Kho báo cáo và đầu vào ảnh máy"),
    p("The example exposes the image input for a future worker stack. It reads a public parameter from Systems Manager Parameter Store, a store of named configuration values. The template is for reading only and has not been deployed. Storage can incur charges. If you later test it in AWS, remove test objects and versions before deleting the stack.",
      "Ví dụ đưa đầu vào ảnh máy ra cho stack xử lý sau này. Mẫu đọc tham số công khai từ Systems Manager Parameter Store, nơi lưu cấu hình theo tên. Mẫu chỉ để đọc hiểu, chưa triển khai. Tạo kho có thể phát sinh phí. Nếu sau này thử trên AWS, bạn dọn đối tượng thử và các phiên bản trước khi xoá stack."),
    mau("yaml", `AWSTemplateFormatVersion: '2010-09-09'
Description: LabFlow reports
Parameters:
  EnvName:
    Type: String
    Default: dev
    AllowedValues: [dev, test, prod]
  LatestAmiId:
    Type: AWS::SSM::Parameter::Value<AWS::EC2::Image::Id>
    Default: /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64
Mappings:
  EnvMap:
    dev: { Days: 7 }
    test: { Days: 14 }
    prod: { Days: 90 }
Conditions:
  IsProd: !Equals [!Ref EnvName, prod]
Resources:
  Reports:
    Type: AWS::S3::Bucket
    Properties:
      BucketNamespace: account-regional
      BucketName: !Sub 'labflow-\${EnvName}-\${AWS::AccountId}-\${AWS::Region}-an'
      VersioningConfiguration: !If [IsProd, { Status: Enabled }, !Ref 'AWS::NoValue']
      LifecycleConfiguration:
        Rules:
          - Status: Enabled
            ExpirationInDays: !FindInMap [EnvMap, !Ref EnvName, Days]
Outputs:
  Name:
    Value: !Ref Reports
  BucketArn:
    Value: !GetAtt Reports.Arn
    Export:
      Name: !Sub '\${AWS::StackName}-ReportsArn'
  WorkerImage:
    Value: !Ref LatestAmiId
  ProductionLabel:
    Condition: IsProd
    Value: !Join ['-', [!Ref EnvName, reports]]`),
    p("The first two lines identify the format and tell you this file manages LabFlow reports. Under Parameters, EnvName takes a string and defaults to dev, with test and prod as the other choices. LatestAmiId uses a different type because the default is a path to a public parameter. CloudFormation follows it in the selected region to find an Amazon Machine Image (AMI) identifier. The three rows below set retention to 7, 14 or 90 days, and IsProd tests the environment choice.",
      "Hai dòng đầu cho biết định dạng và mục đích quản lý báo cáo LabFlow. Trong Parameters, EnvName nhận chuỗi, mặc định là dev và còn hai lựa chọn test, prod. LatestAmiId dùng kiểu khác vì giá trị mặc định là đường dẫn tới tham số công khai. CloudFormation tra đường dẫn ở vùng triển khai để lấy mã ảnh máy (Amazon Machine Image, AMI). Ba dòng tiếp theo đặt thời gian giữ là 7, 14 hoặc 90 ngày, rồi IsProd kiểm môi trường đã chọn."),
    p("Under Resources, Reports is an S3 bucket. BucketNamespace selects the account-regional namespace, and Fn::Sub builds the name from the environment, account and region with the required -an suffix. Only that account can create the name there, although two stacks in the same environment could still collide. Next, Fn::If enables versioning for prod and drops the property elsewhere, while the lifecycle rule reads Days. To expire all production copies after 90 days, add a rule for older versions too.",
      "Trong Resources, Reports là kho S3. BucketNamespace chọn không gian tên riêng của tài khoản và vùng, rồi Fn::Sub ghép môi trường, tài khoản và vùng với đuôi bắt buộc -an. Chỉ tài khoản ấy tạo được tên này ở đó, dù hai stack cùng môi trường vẫn có thể trùng tên. Tiếp đó Fn::If bật lưu phiên bản cho prod và bỏ thuộc tính ở nơi khác, còn luật vòng đời tra cột Days. Muốn mọi bản sao ở prod hết hạn sau 90 ngày, đội cần thêm luật cho bản cũ."),
    p("Which output goes into a policy? Ref on Reports supplies the bucket name, useful when an application needs to open it. For a policy that expects an Amazon Resource Name (ARN), the next output uses Fn::GetAtt to select the Arn attribute and Export to publish it under a shared name. WorkerImage uses Ref on a parameter to return the resolved image, and ProductionLabel joins prod and reports with a hyphen only when IsProd holds.",
      "Đầu ra nào dùng được trong chính sách? Ref trên Reports cho tên kho để ứng dụng mở kho. Nếu chính sách cần tên tài nguyên Amazon (ARN), đầu ra tiếp theo dùng Fn::GetAtt lấy thuộc tính Arn rồi dùng Export công bố dưới tên chung. WorkerImage dùng Ref trên tham số để trả mã ảnh đã tra, còn ProductionLabel chỉ nối prod với reports bằng dấu gạch ngang khi IsProd đúng."),
    p("Why does the export name use the stack name rather than the bucket ARN? CloudFormation needs a name it can determine without waiting for a resource to exist. The application team can therefore agree on the name in advance and let the network or storage team supply the actual value later.",
      "Vì sao tên export lấy tên stack? CloudFormation cần xác định được tên ấy trước khi tài nguyên tồn tại. Nhờ vậy đội ứng dụng có thể thống nhất tên trước, còn đội lưu trữ sẽ cung cấp giá trị thật sau khi tạo kho."),
    p("Why include BucketNamespace? Without it, even a name containing the account and region belongs to the global namespace, where someone else could claim it first. The account-regional option AWS recommends prevents that race for this bucket. Lesson 3.7 shows why ownership matters when a deployment tool uploads files.",
      "Vì sao cần BucketNamespace? Nếu bỏ dòng ấy, dù tên có mã tài khoản và vùng thì kho vẫn nằm trong không gian tên toàn cầu, nơi người khác có thể đăng ký trước. Cách đặt tên riêng theo tài khoản và vùng mà AWS khuyên dùng tránh được chuyện ấy với kho này. Bài 3.7 sẽ cho bạn thấy vì sao cần biết ai sở hữu kho khi công cụ triển khai tải tệp lên."),
    h("Context and secrets", "Ngữ cảnh và bí mật"),
    p("Where did the region in the bucket name come from? Like a receipt that prints the branch automatically, CloudFormation fills in <strong>pseudo parameters</strong> without a declaration. AWS::Region and AWS::AccountId locate the deployment, while AWS::StackName and AWS::StackId identify the stack. If you need to build identifiers across partitions, use AWS::Partition and AWS::URLSuffix for the partition and domain suffix. AWS::NotificationARNs supplies notification targets.",
      "Vùng trong tên kho lấy từ đâu? Như hoá đơn tự in tên chi nhánh, CloudFormation điền sẵn <strong>tham số giả</strong> (pseudo parameter) mà bạn không cần khai báo. AWS::Region và AWS::AccountId cho biết nơi triển khai, còn AWS::StackName và AWS::StackId nhận diện stack. Nếu ghép mã qua nhiều phân vùng, bạn lấy phân vùng và hậu tố tên miền từ AWS::Partition và AWS::URLSuffix. AWS::NotificationARNs cung cấp đích thông báo."),
    loi("A developer passes an empty string for an optional encryption key because it looks like an absent value. The service receives a key field with an invalid value. Return AWS::NoValue through Ref in the false branch of Fn::If to remove the property entirely.",
      "Lập trình viên truyền chuỗi rỗng cho khoá mã hoá tuỳ chọn vì nghĩ như vậy là bỏ trống. Dịch vụ nhận trường khoá có giá trị sai. Bạn trả AWS::NoValue qua Ref ở nhánh sai của Fn::If để bỏ hẳn thuộc tính."),
    p("Imagine the team publishes a patched image on Monday. The path in Parameter Store can point to it that morning, but the machines already serving LabFlow will keep running their current image. CloudFormation reads the path during a stack operation. If production must use the exact image tested in staging, check the resolved identifier before approving the rollout.",
      "Giả sử sáng thứ Hai có ảnh máy đã vá. Đường dẫn trong Parameter Store có thể trỏ tới bản ấy ngay sáng đó, nhưng máy đang phục vụ LabFlow vẫn chạy ảnh cũ. CloudFormation chỉ tra đường dẫn khi thao tác stack. Nếu môi trường thật phải chạy đúng ảnh đã thử ở staging, bạn đối chiếu mã ảnh tra được trước khi duyệt."),
    p("Can the team use the image parameter type for the database password? It cannot read SecureString. A <strong>dynamic reference</strong> lets CloudFormation retrieve a secret from Secrets Manager or use ssm-secure for a supported property. Check that property first, and remember that NoEcho masks parameter displays but leaves a password copied into Outputs or Metadata exposed.",
      "Đội có dùng kiểu tham số ảnh máy để lấy mật khẩu cơ sở dữ liệu được không? Kiểu ấy không đọc được SecureString. Với <strong>tham chiếu động</strong> (dynamic reference), CloudFormation có thể lấy bí mật từ Secrets Manager hoặc dùng ssm-secure ở thuộc tính được hỗ trợ. Bạn kiểm thuộc tính đích trước, vì NoEcho chỉ che tham số khi hiển thị mà vẫn để lộ mật khẩu nếu chép sang Outputs hay Metadata."),
    h("A valid file can still fail", "Tệp hợp lệ vẫn có thể lỗi"),
    p("In the Uber breach, attackers found cloud credentials in a private code repository and used them to access customer and driver data in S3. At LabFlow, scan commits for secrets before merging and keep credentials out of defaults and startup scripts. Add a separate template check in the build because a valid YAML file can still contain a misspelled property. The commands below are for reading only and were not run.",
      "Trong vụ Uber, kẻ tấn công tìm được thông tin đăng nhập cloud trong kho mã riêng rồi dùng chúng truy cập dữ liệu khách hàng và tài xế trên S3. Ở LabFlow, đội quét bí mật trong commit trước khi gộp mã và tránh đưa thông tin đăng nhập vào mặc định hay kịch bản khởi động. Đội còn kiểm mẫu riêng vì YAML đúng cú pháp vẫn có thể sai tên thuộc tính. Các lệnh dưới đây chỉ để đọc hiểu, chưa chạy."),
    mau("bash", `aws cloudformation validate-template --template-body file://reports.yml
cfn-lint -t reports.yml -r ap-southeast-1 ap-northeast-1`),
    p("The first command sends the file to AWS for validation. The second runs cfn-lint locally against the specifications for Singapore and Tokyo. Try misspelling BucketName or pointing a Ref at a missing resource and read what the checker reports. If you need to nest YAML functions, use the full outer key Fn::Base64 when the value already carries the !Sub tag.",
      "Lệnh đầu gửi tệp tới AWS để kiểm. Lệnh thứ hai chạy cfn-lint tại máy, so mẫu với đặc tả Singapore và Tokyo. Bạn thử gõ sai BucketName hoặc cho Ref trỏ tới tài nguyên không có rồi đọc thông báo. Khi lồng hàm YAML, bạn viết đầy đủ khoá ngoài Fn::Base64 nếu giá trị đã mang thẻ !Sub."),
    p("If you work offline, AWS also provides <code>cloudformation-validate</code> for local checks without network access or credentials. CloudFormation itself checks property syntax and existing resource names before creating or updating a stack or creating a change set. For change sets it also checks for nonempty S3 buckets and service quotas, so a detected error can stop the operation before any resource is created.",
      "Khi làm việc ngoại tuyến, bạn còn có thể dùng <code>cloudformation-validate</code> của AWS để kiểm tại máy mà không cần mạng hay khoá. Trước khi tạo stack, cập nhật stack hoặc tạo change set, CloudFormation tự kiểm cú pháp thuộc tính và tên tài nguyên đã tồn tại. Riêng change set còn kiểm kho S3 còn đồ và hạn mức dịch vụ, nên lỗi phát hiện được sẽ dừng thao tác trước khi tạo tài nguyên nào."),
  ],
  may: true, phut: 30,
  viec: [
    ["Trace the template for test and prod. Write down the lifecycle days, versioning property and conditional output for each.", "Lần theo mẫu với test và prod. Ghi số ngày vòng đời, thuộc tính lưu phiên bản và đầu ra có điều kiện của từng môi trường."],
    ["Save the solution as refs.js and run node refs.js twice. Find the missing name and the cycle in this simplified model. Repair both and explain why a checker needs to distinguish parameters from resources.", "Lưu lời giải thành refs.js và chạy node refs.js hai lần. Tìm tên thiếu và vòng phụ thuộc trong mô hình rút gọn. Sửa cả hai và giải thích vì sao cần phân biệt tham số với tài nguyên."],
  ],
  giai: [
    p("Test uses 14 days and omits both versioning and ProductionLabel. Prod uses 90 days, enables versioning and outputs prod-reports. The following model reads only direct Ref objects in flat property lists. It deliberately leaves nested functions and schema validation to a full checker.",
      "Test dùng 14 ngày, bỏ lưu phiên bản và ProductionLabel. Prod dùng 90 ngày, bật lưu phiên bản và xuất prod-reports. Mô hình sau chỉ đọc Ref trực tiếp trong danh sách thuộc tính phẳng. Hàm lồng và kiểm lược đồ cần công cụ đầy đủ."),
    chay(`const inputs = ["Env"];
const refs = {
  Web: [{ Ref: "Api" }],
  Api: [{ Ref: "Web" }],
  Reports: [{ Ref: "Env" }],
  Reader: [{ Ref: "Report" }]
};
const done = new Set();
function visit(name, path) {
  if (inputs.includes(name) || done.has(name)) return;
  if (!Object.hasOwn(refs, name)) {
    console.log("Missing:", name);
    return;
  }
  if (path.includes(name)) {
    console.log("Cycle:", [...path, name].join(" -> "));
    return;
  }
  for (const item of refs[name]) visit(item.Ref, [...path, name]);
  done.add(name);
}
for (const name of Object.keys(refs)) visit(name, []);
console.log("Checked:", done.size);`, `Cycle: Web -> Api -> Web
Missing: Report
Checked: 4`),
    p("Start at Web and follow its Ref to Api. The next reference brings you straight back to Web, so neither group can be created first. Move the shared rule into a separate SecurityGroupIngress resource that can wait for both groups. Reader has a different problem, a missing final s in Reports, while Env is a parameter that needs no resource creation.",
      "Bạn bắt đầu ở Web rồi lần theo Ref tới Api. Tham chiếu tiếp theo lại đưa bạn về Web nên chẳng nhóm nào tạo trước được. Bạn chuyển luật chung sang tài nguyên SecurityGroupIngress riêng để nó đợi cả hai nhóm. Reader gặp lỗi khác vì thiếu chữ s cuối tên Reports, còn Env là tham số nên không cần tạo tài nguyên."),
  ],
  tuKiem: [
    [["What does Ref Reports supply?", "Ref Reports cho gì?"],
      ["For Reports, Ref gives you the bucket name. If the policy asks for its ARN, select Reports.Arn with GetAtt so the policy identifies the right resource.","Với Reports, Ref cho bạn tên kho. Nếu chính sách cần ARN, bạn dùng GetAtt lấy Reports.Arn để chính sách nhận diện đúng tài nguyên."]],
    [["Can a mapping calculate an AMI?", "Mapping tự tính AMI được không?"],
      ["A mapping can store a fixed image identifier, but someone must edit the table when the image changes. A regional SSM parameter lets the stack look up the identifier at deployment time.","Bạn có thể ghi mã ảnh cố định vào bảng, nhưng mỗi khi đổi ảnh lại phải sửa bảng. Với tham số SSM theo vùng, stack tra được mã lúc triển khai."]],
    [["Does a new public image trigger an update?", "Ảnh công khai mới có kích hoạt cập nhật không?"],
      ["A new image can appear in Parameter Store while the old machines keep running. CloudFormation reads the path during a stack operation, so the team needs a separate trigger to roll out the image.","Ảnh mới có thể đã xuất hiện trong Parameter Store mà máy cũ vẫn chạy. CloudFormation tra đường dẫn khi thao tác stack nên đội cần kích hoạt triển khai riêng để đưa ảnh mới vào dùng."]],
    [["Why omit an optional property?", "Sao cần bỏ hẳn thuộc tính tuỳ chọn?"],
      ["An empty string still sends a value that the service can reject. Returning AWS::NoValue removes the property so the service can use its default.","Chuỗi rỗng vẫn gửi một giá trị mà dịch vụ có thể bác. Trả AWS::NoValue sẽ bỏ thuộc tính để dịch vụ dùng mặc định."]],
  ],
  phongVan: [
    [["How do you share one template across regions?", "Bạn dùng chung mẫu giữa các vùng thế nào?"],
      ["I’d parameterise the environment and use the region supplied by CloudFormation. I’d resolve the AMI locally in each region and review the selected image before deployment.", "Em tham số hoá môi trường và dùng vùng CloudFormation cung cấp. Em tra AMI trong từng vùng rồi kiểm ảnh được chọn trước khi triển khai."]],
    [["Why did validation pass but creation fail?", "Sao kiểm mẫu qua mà tạo vẫn lỗi?"],
      ["I’d check regional support, permissions and the first failed resource event. I’d also run cfn-lint because a syntax check can miss invalid properties.", "Em kiểm hỗ trợ theo vùng, quyền và sự kiện tài nguyên lỗi đầu tiên. Em chạy thêm cfn-lint vì kiểm cú pháp có thể bỏ sót thuộc tính sai."]],
  ],
  tiep: link("aws-devops-pro", "adp-3-3-change-set-drift", "Review changes and investigate drift.", "Duyệt thay đổi và điều tra sai lệch."),
  lien: [
    link("infrastructure-as-code", "iac-1-1-khai-bao", "Declarative infrastructure", "Hạ tầng khai báo"),
    link("cloud-aws", "aws-2-1-s3", "Amazon S3", "Amazon S3"),
  ],
});
