import { bai, h, p, loi, mau, chay, link, soDo } from "./_chung.mjs";

export default bai({
lead: ["LabFlow’s test stack works in Singapore. Now the team wants development, testing and production in both Singapore and Tokyo. Six copies of the YAML would mean six edits for the next security patch. You’ll build one template, follow each value to its destination and catch bad references before deployment.",
    "Stack thử của LabFlow chạy tốt ở Singapore. Giờ đội muốn có môi trường phát triển, kiểm thử và sản xuất tại cả Singapore lẫn Tokyo. Nếu chép YAML thành sáu bản, đến đợt vá sau bạn lại phải sửa sáu nơi. Bạn sẽ viết một mẫu chung, lần theo từng giá trị đến nơi dùng và bắt lỗi tham chiếu trước khi triển khai."],
  noiDung: [
    h("Read the contract from the top", "Đọc hợp đồng từ đầu"),
    p("A template is a building contract for several sites. The format version and description identify the document. Parameters let the customer choose options, Mappings supply a fixed lookup table, and Conditions decide when extra work is necessary. Resources lists the actual work and Outputs records what the builder hands over.",
      "Mẫu (template) giống hợp đồng xây nhà dùng cho nhiều khu đất. Phiên bản định dạng và mô tả giúp nhận diện tài liệu. Parameters cho khách chọn phương án, Mappings cung cấp bảng tra cố định, Conditions quyết định lúc nào cần làm thêm. Resources liệt kê công việc thực tế, Outputs ghi những gì thợ bàn giao."),
    p("Of these sections, Resources is required. You may also see Metadata for supporting information, Rules for checking combinations of inputs and Transform for expanding shorthand. Functions evaluated by CloudFormation inside the document are called intrinsic functions. Think of them as spreadsheet formulas connecting the sections.",
      "Trong các mục trên, Resources bắt buộc phải có. Bạn còn có thể gặp Metadata chứa thông tin phụ trợ, Rules kiểm tra tổ hợp đầu vào và Transform mở rộng cách viết tắt. Các hàm CloudFormation tính ngay trong tài liệu gọi là hàm nội tại (intrinsic function). Chúng nối các mục với nhau như công thức trong bảng tính."),
    soDo("A[Inputs and lookup tables] --> B[Conditions]\n  B --> C[Resources]\n  C --> D[Outputs]",
      "A[Đầu vào và bảng tra] --> B[Điều kiện]\n  B --> C[Tài nguyên]\n  C --> D[Đầu ra]"),
    h("Choose the inputs first", "Chọn đầu vào trước"),
    p("A parameter declares a type and can provide a default. AllowedValues gives a menu, while AllowedPattern checks the shape of a string. A specialised type such as AWS::EC2::VPC::Id lets CloudFormation check a VPC identifier in the deployment context. A valid identifier alone says little about whether the network has the routes the application needs.",
      "Tham số khai báo kiểu và có thể có giá trị mặc định. AllowedValues đưa ra danh sách lựa chọn, còn AllowedPattern kiểm hình dạng chuỗi. Kiểu riêng như AWS::EC2::VPC::Id cho phép CloudFormation kiểm mã VPC trong ngữ cảnh triển khai. Mã hợp lệ vẫn cần kiểm thêm mạng có tuyến ứng dụng cần hay không."),
    p("Mappings use two keys. In an EnvMap, the first key might be prod and the second InstanceSize. Fn::FindInMap looks up the intersection. Keep the entries literal and put expressions that select a row at the point of use. This makes the difference between a fixed choice and a runtime input easy to review.",
      "Mappings dùng hai khoá. Trong EnvMap, khoá đầu có thể là prod, khoá sau là InstanceSize. Fn::FindInMap tìm ô giao nhau. Bạn giữ giá trị trong bảng ở dạng tĩnh và đặt biểu thức chọn dòng tại nơi dùng. Người duyệt sẽ phân biệt được lựa chọn cố định với đầu vào khi chạy."),
    p("A condition is a named true or false result. Fn::Equals compares values, and Fn::And, Fn::Or and Fn::Not let you combine tests. Attach Condition to a resource or output to include it only when the test succeeds. Use Fn::If inside a property to choose between two values.",
      "Điều kiện là kết quả đúng hoặc sai có tên. Fn::Equals so giá trị, còn Fn::And, Fn::Or và Fn::Not cho phép kết hợp nhiều phép kiểm. Gắn Condition lên tài nguyên hay đầu ra để chỉ đưa vào khi điều kiện đúng. Dùng Fn::If trong thuộc tính để chọn giữa hai giá trị."),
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
      BucketName: !Sub 'labflow-\${EnvName}-\${AWS::AccountId}-\${AWS::Region}'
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
    p("The format and description identify the file. EnvName defaults to dev and admits three choices. LatestAmiId takes a parameter path and resolves an Amazon Machine Image (AMI) identifier in the chosen region. The three mapping rows give current objects a lifecycle of 7, 14 or 90 days. IsProd checks the supplied name against prod.",
      "Phiên bản và mô tả nhận diện tệp. EnvName mặc định là dev và nhận ba lựa chọn. LatestAmiId nhận đường dẫn tham số rồi lấy mã ảnh máy (Amazon Machine Image, AMI) trong vùng đã chọn. Ba dòng bảng đặt vòng đời đối tượng hiện hành là 7, 14 hoặc 90 ngày. IsProd so tên được nhập với prod."),
    p("Reports declares one bucket. Fn::Sub substitutes the environment, account and region into the name. That reduces collisions, but two stacks in the same environment could still compete for the name. The versioning line picks Enabled in production and omits the property elsewhere. The enabled lifecycle rule looks up Days. In a versioned bucket, plan for older versions because current object expiration alone can leave them behind.",
      "Reports khai báo một kho. Fn::Sub thay môi trường, tài khoản và vùng vào tên. Cách ấy giảm trùng tên, nhưng hai stack cùng môi trường vẫn có thể tranh tên. Dòng lưu phiên bản chọn Enabled ở môi trường thật và bỏ thuộc tính ở nơi khác. Luật vòng đời đang bật tra cột Days. Kho có lưu phiên bản cần kế hoạch riêng cho bản cũ vì hết hạn bản hiện hành vẫn có thể để lại chúng."),
    p("Ref returns the parameter value or a resource-specific identifier. For Reports it gives the bucket name. Fn::GetAtt selects a particular attribute, here the Amazon Resource Name (ARN). The export names that ARN for another stack to import. WorkerImage publishes the resolved image identifier, while Fn::Join adds a hyphen between prod and reports only when the output is enabled.",
      "Ref trả giá trị tham số hoặc mã tuỳ loại tài nguyên. Với Reports, kết quả là tên kho. Fn::GetAtt chọn thuộc tính cụ thể, ở đây là tên tài nguyên Amazon (ARN). Export đặt tên cho ARN để stack khác nhập. WorkerImage công bố mã ảnh đã tra, còn Fn::Join nối prod và reports bằng dấu gạch ngang khi đầu ra được bật."),
    p("Follow the export back to its source. The name depends on the stack name, which is known before the bucket exists. The value depends on the bucket ARN, which becomes available when the resource is created. This distinction matters when you design a stable interface for another team.",
      "Bạn lần ngược export về nguồn. Tên phụ thuộc tên stack, đã biết trước khi kho tồn tại. Giá trị phụ thuộc ARN của kho, có sau khi tạo tài nguyên. Sự khác biệt này quan trọng khi thiết kế giao diện ổn định cho đội khác."),
    h("Context and secrets", "Ngữ cảnh và bí mật"),
    p("AWS supplies pseudo parameters without any declaration, much like a receipt automatically printing the branch name. AWS::Region and AWS::AccountId identify the deployment location. AWS::StackName and AWS::StackId identify the stack. For portable identifiers, AWS::Partition gives the partition and AWS::URLSuffix gives the domain suffix. AWS::NotificationARNs supplies notification targets.",
      "AWS tự điền tham số giả (pseudo parameter) như hoá đơn tự in tên chi nhánh. AWS::Region và AWS::AccountId xác định nơi triển khai. AWS::StackName và AWS::StackId nhận diện stack. Khi ghép mã dùng được ở nhiều nơi, AWS::Partition cho biết phân vùng và AWS::URLSuffix cho biết hậu tố tên miền. AWS::NotificationARNs cung cấp đích thông báo."),
    loi("A developer passes an empty string for an optional encryption key because it looks like an absent value. The service receives a key field with an invalid value. Return AWS::NoValue through Ref in the false branch of Fn::If to remove the property entirely.",
      "Lập trình viên truyền chuỗi rỗng cho khoá mã hoá tuỳ chọn vì nghĩ như vậy là bỏ trống. Dịch vụ nhận trường khoá có giá trị sai. Bạn trả AWS::NoValue qua Ref ở nhánh sai của Fn::If để bỏ hẳn thuộc tính."),
    p("A regional image table ages like a printed leaflet. A Parameter Store path works more like an electronic noticeboard. CloudFormation reads it during a stack operation, so a new image does not spontaneously replace an existing machine. Review the resolved image before approving an update, especially when the path follows the latest release.",
      "Bảng ảnh theo vùng cũ đi như tờ rơi in giấy. Đường dẫn Parameter Store giống bảng điện tử. CloudFormation đọc khi thao tác stack nên ảnh mới không tự thay máy đang chạy. Bạn kiểm ảnh đã tra trước khi duyệt cập nhật, nhất là khi đường dẫn luôn trỏ bản mới nhất."),
    p("The SSM parameter type above cannot retrieve SecureString secrets. A dynamic reference asks CloudFormation to resolve a value from Secrets Manager or, for supported properties, an encrypted SSM parameter using ssm-secure. Check the target property before using it. NoEcho masks parameter displays but cannot protect secrets copied into Outputs or Metadata.",
      "Kiểu tham số SSM trên không đọc được bí mật SecureString. Tham chiếu động (dynamic reference) yêu cầu CloudFormation tra giá trị từ Secrets Manager hoặc từ tham số SSM mã hoá qua ssm-secure ở thuộc tính được hỗ trợ. Bạn kiểm thuộc tính đích trước khi dùng. NoEcho che giá trị khi hiển thị tham số nhưng không bảo vệ bí mật đã chép sang Outputs hay Metadata."),
    h("A valid file can still fail", "Tệp hợp lệ vẫn có thể lỗi"),
    p("The Uber breach illustrates why a private repository is a poor place for cloud credentials. Scan commits for secrets and keep them out of defaults and startup scripts. Run cfn-lint, an open source template checker, against the target regions in continuous integration. The AWS validate-template check alone can miss property errors. These commands are for reading only and were not run.",
      "Vụ rò rỉ Uber cho thấy kho mã riêng vẫn dễ gặp rủi ro khi chứa thông tin đăng nhập cloud. Đội quét bí mật trong commit và tránh đưa chúng vào giá trị mặc định hay mã khởi động. Cfn-lint là công cụ soát mẫu mã nguồn mở, nên chạy theo vùng đích trong tích hợp liên tục. Chỉ dùng validate-template có thể bỏ sót lỗi thuộc tính. Các lệnh sau chỉ để đọc hiểu, chưa chạy."),
    mau("bash", `aws cloudformation validate-template --template-body file://reports.yml
cfn-lint -t reports.yml -r ap-southeast-1 ap-northeast-1`),
    p("The first command sends a template to AWS. The second checks the file locally against regional specifications. Try misspelling BucketName, referencing a missing logical name and leaving an unused parameter. Read the diagnostic text for your checker version. For nested YAML functions, write the outer key in full, such as Fn::Base64, when its value is tagged with !Sub.",
      "Lệnh đầu gửi mẫu tới AWS. Lệnh sau so tệp tại máy với đặc tả từng vùng. Bạn thử viết sai BucketName, tham chiếu tên logic không tồn tại và để thừa tham số. Đọc nội dung báo lỗi theo phiên bản công cụ. Với hàm YAML lồng nhau, viết khoá ngoài đầy đủ như Fn::Base64 khi giá trị mang thẻ !Sub."),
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
    p("The two groups depend on each other. Move the cross-group rule to a separate SecurityGroupIngress resource that references both groups. Replace Report with Reports. Env is an input, so it adds no resource edge.",
      "Hai nhóm phụ thuộc lẫn nhau. Bạn chuyển luật giữa hai nhóm sang tài nguyên SecurityGroupIngress riêng tham chiếu cả hai. Đổi Report thành Reports. Env là đầu vào nên không tạo cạnh phụ thuộc tài nguyên."),
  ],
  tuKiem: [
    [["What does Ref Reports supply?", "Ref Reports cho gì?"],
      ["It gives the bucket name. Use GetAtt for the ARN required by an ARN-based policy.", "Nó cho tên kho. Dùng GetAtt để lấy ARN cho chính sách cần ARN."]],
    [["Can a mapping calculate an AMI?", "Mapping tự tính AMI được không?"],
      ["The table contains fixed entries. Use a regional SSM parameter for a value maintained outside the file.", "Bảng chứa giá trị cố định. Dùng tham số SSM theo vùng cho giá trị được cập nhật ngoài tệp."]],
    [["Does a new public image trigger an update?", "Ảnh công khai mới có kích hoạt cập nhật không?"],
      ["The stack resolves the path during an operation. A separate deployment trigger is needed to roll out an image.", "Stack tra đường dẫn khi thao tác. Muốn phát hành ảnh mới cần cơ chế kích hoạt triển khai riêng."]],
    [["Why omit an optional property?", "Sao cần bỏ hẳn thuộc tính tuỳ chọn?"],
      ["An empty value still reaches the service. NoValue removes the field so the service can apply its default.", "Giá trị rỗng vẫn tới dịch vụ. NoValue bỏ trường để dịch vụ dùng mặc định."]],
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
