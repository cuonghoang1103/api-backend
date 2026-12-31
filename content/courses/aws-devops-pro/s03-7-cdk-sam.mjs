import { bai, h, p, loi, mau, chay, link, soDo } from "./_chung.mjs";

export default bai({
lead: ["LabFlow has five services and three environments. A storage rule appears in eight places across two thousand lines of YAML. One missed edit leaves production exposed. You’ll turn that rule into a reusable component, test the resulting template and follow a pipeline as it adds a new staging environment to itself.", "LabFlow có năm dịch vụ và ba môi trường. Một luật lưu trữ xuất hiện ở tám chỗ trong hai nghìn dòng YAML. Sót một chỗ là môi trường thật có thể bị hở. Bạn sẽ đưa luật thành phần dùng lại được, kiểm mẫu sinh ra và theo dõi đường ống tự thêm môi trường staging."],
  noiDung: [
    h("Three levels of construction", "Ba tầng lắp ghép"),
    p("The AWS Cloud Development Kit (CDK) lets you describe infrastructure in TypeScript, Python, Java, Go or C#. In a CDK v2 project the application contains stacks, and each stack contains building blocks called constructs. A construct can contain other constructs, so you can package a team’s standard storage settings once and reuse them across services.",
      "AWS Cloud Development Kit (CDK) cho phép mô tả hạ tầng bằng TypeScript, Python, Java, Go hay C#. Trong dự án CDK v2, ứng dụng chứa stack và mỗi stack chứa khối lắp ghép gọi là construct. Construct có thể chứa construct khác nên đội đóng gói chuẩn lưu trữ một lần rồi dùng lại cho nhiều dịch vụ."),
    p("An L1 construct such as CfnBucket maps directly to a CloudFormation resource. Think of buying bricks and cement. An L2 construct such as Bucket is a prefabricated room with defaults and useful methods. An L3 pattern assembles several services into a working design, like a contractor delivering a whole house.",
      "Construct L1 như CfnBucket ánh xạ trực tiếp tới tài nguyên CloudFormation, giống mua gạch và xi măng. Construct L2 như Bucket là phòng đúc sẵn có cấu hình mặc định và hàm tiện ích. Mẫu L3 ghép nhiều dịch vụ thành thiết kế hoàn chỉnh như thầu bàn giao cả nhà."),
    p("The following TypeScript is an excerpt for reading only and was not run. Deploying it can incur charges for storage, encryption keys and function calls. For a real test, remove the test stack and inventory retained buckets and keys before disposing of them under the team’s retention policy.",
      "Đoạn TypeScript sau chỉ để đọc hiểu, chưa chạy. Triển khai có thể phát sinh phí kho, khoá mã hoá và lượt gọi hàm. Nếu thử thật, bạn xoá stack thử rồi kiểm kê kho và khoá giữ lại trước khi xử lý theo chính sách lưu của đội."),
    mau("ts", `import { RemovalPolicy, Stack } from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';

const stack = new Stack(app, 'OrdersStack');
const reports = new s3.Bucket(stack, 'Reports', {
  encryption: s3.BucketEncryption.KMS,
  blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
  removalPolicy: RemovalPolicy.RETAIN,
});
const reader = new NodejsFunction(stack, 'Reader', {
  entry: 'src/reader.ts',
  handler: 'handler',
});
reports.grantRead(reader);`),
    p("The imports bring in the stack, S3 constructs and a Lambda wrapper. Assume an existing app and a source file exporting handler. The bucket enables KMS encryption, blocks public access and requests retention. The function takes its code from the entry file. The last line grants the reader access to the bucket. Inspect the resulting IAM statements and key permissions before accepting the scope.",
      "Các dòng import đưa vào stack, construct S3 và lớp bọc Lambda. Giả định có sẵn app cùng tệp nguồn xuất handler. Kho bật mã hoá KMS, chặn truy cập công khai và yêu cầu giữ lại. Hàm lấy mã từ tệp đầu vào. Dòng cuối cấp quyền đọc kho cho hàm. Bạn kiểm mệnh đề IAM và quyền khoá sinh ra trước khi chấp nhận phạm vi."),
    p("An ApplicationLoadBalancedFargateService pattern can assemble a load balancer, target group, Fargate service and security groups. If a new property is missing from L2, an escape hatch lets you access the underlying L1 through node.defaultChild. Check the child type before applying an override. Aspects visit a construct tree to apply or check common rules such as tags.",
      "Mẫu ApplicationLoadBalancedFargateService có thể ghép bộ cân bằng tải, nhóm đích, dịch vụ Fargate và nhóm bảo mật. Nếu L2 thiếu thuộc tính mới, lối truy cập trực tiếp (escape hatch) cho phép lấy L1 bên dưới qua node.defaultChild. Bạn kiểm kiểu con trước khi ghi đè. Aspects duyệt cây construct để áp hoặc kiểm luật chung như nhãn."),
    h("From source to a deployment decision", "Từ mã nguồn tới quyết định triển khai"),
    p("Bootstrap prepares a staging area for an account and region. The usual CDKToolkit stack supplies an asset bucket, a container image repository and deployment roles. Assets are files or images needed by the application. Check the bootstrap version and trust settings before using an existing environment.",
      "Bootstrap chuẩn bị nơi tập kết cho một tài khoản và vùng. Stack CDKToolkit thường cung cấp kho tài sản, kho ảnh container và vai trò triển khai. Tài sản (asset) là tệp hoặc ảnh ứng dụng cần. Bạn kiểm phiên bản bootstrap và cấu hình tin cậy trước khi dùng môi trường có sẵn."),
    p("These commands are for reading only and were not run. Bootstrap and deployment can create billable infrastructure. Remove disposable application stacks and their retained resources after a test. Verify that no other project depends on the shared toolkit before considering its removal.",
      "Các lệnh chỉ để đọc hiểu, chưa chạy. Bootstrap và triển khai có thể tạo hạ tầng tính phí. Sau thử nghiệm, đội dọn stack ứng dụng thử cùng tài nguyên giữ lại. Bạn xác minh không có dự án khác phụ thuộc bộ công cụ chung trước khi cân nhắc gỡ nó."),
    mau("bash", `cdk bootstrap
cdk synth OrdersStack
cdk diff OrdersStack
cdk deploy OrdersStack --require-approval broadening`),
    p("The first command prepares the selected environment. Synth turns code into a cloud assembly, typically in cdk.out, with templates and asset information. Diff compares proposed infrastructure with deployed templates. Look for additions, removals, modifications and replacement indicators, then read the IAM changes. Deploy publishes assets and requests approval for security broadening under the chosen setting.",
      "Lệnh đầu chuẩn bị môi trường đã chọn. Synth biến mã thành bộ đầu ra (cloud assembly), thường trong cdk.out, gồm mẫu và thông tin tài sản. Diff so đề xuất với mẫu đã triển khai. Bạn tìm phần thêm, gỡ, sửa và dấu hiệu thay thế rồi đọc thay đổi IAM. Deploy công bố tài sản và yêu cầu duyệt khi mở rộng quyền theo thiết lập đã chọn."),
    loi("The reviewer assumes a clean diff proves nobody touched the live bucket. A manual change can escape a template comparison. Check the supported live properties with CloudFormation drift detection. Avoid production hotswap because direct service updates can leave the stack record behind.", "Người duyệt nghĩ diff sạch chứng minh chưa ai sửa kho thật. Sửa tay có thể lọt qua phép so mẫu. Bạn kiểm thuộc tính thực tế được hỗ trợ bằng CloudFormation drift detection. Tránh hotswap trên môi trường thật vì sửa trực tiếp dịch vụ có thể khiến hồ sơ stack tụt lại."),
    h("A test kitchen for serverless code", "Bếp thử cho mã không máy chủ"),
    p("AWS Serverless Application Model (SAM) extends CloudFormation with a transform. Its Function, Api and SimpleTable types shorten declarations for Lambda, API Gateway and DynamoDB. Policy templates can grant table access. Review the actions because a full DynamoDBCrudPolicy covers writes and deletes as well as reads.",
      "AWS Serverless Application Model (SAM) mở rộng CloudFormation bằng phép biến đổi. Các kiểu Function, Api và SimpleTable rút gọn khai báo Lambda, API Gateway và DynamoDB. Mẫu chính sách có thể cấp quyền bảng. Bạn rà hành động vì DynamoDBCrudPolicy đầy đủ cho phép cả ghi và xoá bên cạnh đọc."),
    mau("yaml", `Transform: AWS::Serverless-2016-10-31
Resources:
  OrderFunction:
    Type: AWS::Serverless::Function
    Properties:
      CodeUri: src/
      Handler: app.handler
      Runtime: python3.12
      Timeout: 5
      AutoPublishAlias: live
      DeploymentPreference:
        Type: Canary10Percent5Minutes
        Alarms:
          - !Ref OrderErrors`),
    p("The transform selects SAM. OrderFunction points to a source folder and handler with an illustrative runtime and a five-second limit. AutoPublishAlias associates the live alias with a published version. DeploymentPreference describes a CodeDeploy rollout that sends ten percent of traffic to the new version for five minutes before moving the rest. The alarm reference assumes a separately declared CloudWatch alarm for the function.",
      "Transform chọn SAM. OrderFunction trỏ tới thư mục mã và hàm xử lý với môi trường chạy minh hoạ cùng hạn năm giây. AutoPublishAlias nối bí danh live với phiên bản đã công bố. DeploymentPreference mô tả đợt CodeDeploy chuyển mười phần trăm lưu lượng sang bản mới trong năm phút trước khi chuyển phần còn lại. Tham chiếu báo động giả định có khai báo CloudWatch riêng cho hàm."),
    p("Local testing is like tasting a dish before serving it. SAM CLI can build a package and use Docker to emulate the Lambda runtime. An invocation can still contact real services if the code uses live credentials. Use fixtures and test doubles for external calls. The commands below are for reading only and were not run.",
      "Thử cục bộ giống nếm món trước khi phục vụ. SAM CLI có thể dựng gói và dùng Docker mô phỏng môi trường Lambda. Lượt gọi vẫn có thể chạm dịch vụ thật nếu mã dùng thông tin đăng nhập thật. Bạn dùng dữ liệu mẫu và đối tượng giả cho lời gọi ngoài. Các lệnh sau chỉ để đọc hiểu, chưa chạy."),
    mau("bash", `sam build
sam local generate-event apigateway aws-proxy > event.json
sam local invoke OrderFunction -e event.json
sam local start-api`),
    p("Build prepares the local package. The second command writes a sample event, and the third passes it to the function. For a template with an API event such as the earlier orders example, start-api exposes local routes. You can also point SAM at a suitable CDK template. A successful local response still leaves cloud permissions and integration behaviour to test.",
      "Build chuẩn bị gói cục bộ. Lệnh hai ghi sự kiện mẫu, lệnh ba đưa nó vào hàm. Với mẫu có sự kiện API như ví dụ đơn hàng trước, start-api mở tuyến cục bộ. Bạn cũng có thể trỏ SAM vào mẫu CDK phù hợp. Phản hồi cục bộ thành công vẫn cần kiểm quyền cloud và hành vi tích hợp."),
    p("A guided SAM deployment can save stack name, region, confirmation settings and IAM acknowledgements in samconfig.toml. It can upload assets and create a change set, so budget for deployed resources and clean up the test stack and disposable artifacts. Keep rapid synchronisation such as sam sync for development. Plain CloudFormation remains useful for direct property control, while CDK suits reusable multi-service designs.",
      "Triển khai SAM có hướng dẫn có thể lưu tên stack, vùng, thiết lập xác nhận và quyền IAM trong samconfig.toml. Nó có thể tải tài sản lên và tạo change set nên đội tính ngân sách cho tài nguyên triển khai rồi dọn stack thử cùng gói tạm. Đồng bộ nhanh như sam sync dành cho phát triển. CloudFormation thuần tiện kiểm soát trực tiếp thuộc tính, còn CDK hợp thiết kế nhiều dịch vụ dùng lại."),
    h("The pipeline changes its own layout", "Đường ống tự đổi bố cục"),
    soDo("A[Source] --> B[Build and synth]\\n  B --> C[UpdatePipeline]\\n  C --> D[Publish assets]\\n  D --> E[Dev and smoke test]\\n  E --> F[Approval and production]", "A[Nguồn] --> B[Dựng và sinh mẫu]\\n  B --> C[UpdatePipeline]\\n  C --> D[Công bố tài sản]\\n  D --> E[Dev và kiểm nhanh]\\n  E --> F[Duyệt và sản xuất]"),
    p("CDK Pipelines can build a CodePipeline that updates its own definition. A ShellStep can install locked dependencies, compile the code and run synth. With self-mutation enabled, UpdatePipeline applies changes to the pipeline stack before the revised delivery flow proceeds. Asset publishing then prepares packages and images for application stages. A wave groups stages that can run in parallel.",
      "CDK Pipelines có thể dựng CodePipeline tự cập nhật định nghĩa. ShellStep có thể cài phụ thuộc đã khoá, biên dịch mã và chạy synth. Khi bật tự cập nhật (self-mutation), UpdatePipeline áp thay đổi vào stack đường ống trước khi luồng mới đi tiếp. Bước công bố tài sản chuẩn bị gói và ảnh cho các giai đoạn ứng dụng. Wave gom các giai đoạn có thể chạy song song."),
    p("For cross-account delivery, prepare each target with suitable bootstrap trust for the tools account and restricted CloudFormation execution policies. Configure crossAccountKeys for encrypted artifact sharing. Missing trust can break asset publication or deployment. The Bucket Monopoly research illustrates why the team should verify bootstrap asset ownership and maintain its tooling and bootstrap template.",
      "Để phát hành chéo tài khoản, đội chuẩn bị từng đích với quan hệ tin cậy bootstrap phù hợp cho tài khoản công cụ và chính sách thực thi CloudFormation giới hạn. Cấu hình crossAccountKeys để chia sẻ gói mã hoá. Thiếu tin cậy có thể làm lỗi công bố tài sản hay triển khai. Nghiên cứu Bucket Monopoly minh hoạ lý do cần kiểm chủ sở hữu tài sản bootstrap và bảo trì công cụ cùng mẫu bootstrap."),
    p("Protect the source branch with review because a commit can change the pipeline itself. Put a smoke test after Dev and a ManualApprovalStep before production. Review changes to the approval mechanism with the same care as changes to the application. A production gate alone cannot protect an earlier self-update.",
      "Đội bảo vệ nhánh nguồn bằng duyệt mã vì commit có thể sửa chính đường ống. Đặt kiểm nhanh sau Dev và ManualApprovalStep trước sản xuất. Bạn duyệt thay đổi cơ chế phê duyệt kỹ như thay đổi ứng dụng. Chỉ có chốt sản xuất thì chưa bảo vệ được bước tự cập nhật trước đó."),
  ],
  may: true, phut: 30,
  viec: [
    ["Run node bucket.js twice. Identify the failed setting and explain why testing the generated template catches a different class of errors from checking TypeScript types.","Chạy node bucket.js hai lần. Tìm thiết lập lỗi và giải thích vì sao kiểm mẫu sinh ra bắt được nhóm lỗi khác với kiểm kiểu TypeScript."],
    ["Draw the five delivery phases and insert Staging between Dev and production. Mark where the pipeline changes itself and where a human approves the application release.","Vẽ năm chặng phát hành và chèn Staging giữa Dev với sản xuất. Đánh dấu nơi đường ống tự sửa và nơi người duyệt bản ứng dụng."],
  ],
  giai: [
    p("The model below checks a small template fixture with Node. It tests the same intention as a CDK assertion using Template.fromStack and hasResourceProperties. A real project would run that assertion against its generated stack. This exercise needs no packages or cloud account.",
      "Mô hình dưới kiểm mẫu nhỏ bằng Node. Nó kiểm cùng ý với phép kiểm CDK dùng Template.fromStack và hasResourceProperties. Dự án thật sẽ kiểm trên stack sinh ra. Bài tập này không cần gói hay tài khoản cloud."),
    chay(`const keys = ["BlockPublicAcls", "IgnorePublicAcls", "BlockPublicPolicy", "RestrictPublicBuckets"];
const settings = Object.fromEntries(keys.map(key => [key, true]));
function check(config) {
  const template = { Resources: { Reports: {
    Type: "AWS::S3::Bucket",
    Properties: { PublicAccessBlockConfiguration: config }
  } } };
  const block = template.Resources.Reports.Properties.PublicAccessBlockConfiguration;
  const failed = keys.filter(key => block[key] !== true);
  console.log(failed.length ? failed.join(", ") : "PASS");
}
check(settings);
check({ ...settings, BlockPublicPolicy: false });`, `PASS
BlockPublicPolicy`),
    p("The first fixture passes and the second exposes one disabled switch. For the new staging stage, commit the pipeline definition, let self-update apply it and place Staging after Dev before approval. Check its bootstrap trust before the first delivery.",
      "Mẫu đầu đạt, mẫu sau lộ một công tắc tắt. Với staging mới, bạn commit định nghĩa đường ống, để bước tự cập nhật áp dụng rồi đặt Staging sau Dev trước duyệt. Kiểm tin cậy bootstrap trước lần phát hành đầu."),
  ],
  tuKiem: [
    [["What is a cloud assembly?", "Cloud assembly là gì?"],
      ["It is the output of synthesis. It includes the templates and information needed to publish assets.", "Đó là đầu ra của synth. Nó gồm mẫu và thông tin cần để công bố tài sản."]],
    [["Can local tests prove IAM access?", "Thử cục bộ chứng minh quyền IAM được không?"],
      ["A local fixture can exercise the handler without the deployed role. Verify actual permissions separately.", "Dữ liệu giả có thể chạy hàm mà không dùng vai trò đã triển khai. Bạn kiểm quyền thật riêng."]],
    [["What changes the pipeline itself?", "Bước nào sửa chính đường ống?"],
      ["With self-mutation enabled, UpdatePipeline applies the revised pipeline definition. The new application stages then become available.", "Khi bật tự cập nhật, UpdatePipeline áp định nghĩa mới. Sau đó các giai đoạn ứng dụng mới có thể chạy."]],
    [["Why bootstrap a target account?", "Sao cần bootstrap tài khoản đích?"],
      ["The pipeline needs asset storage and roles in the target environment. Cross-account deployment also needs appropriate trust.", "Đường ống cần kho tài sản và vai trò ở môi trường đích. Triển khai chéo tài khoản còn cần quan hệ tin cậy phù hợp."]],
  ],
  phongVan: [
    [["How do you choose a construct level?", "Bạn chọn tầng construct thế nào?"],
      ["I’d start with L2 for defaults and grants. I’d use L3 for a proven architecture or reach down to L1 for a property the wrapper lacks.", "Em bắt đầu với L2 để dùng mặc định và cấp quyền. Em chọn L3 cho kiến trúc đã thử hoặc xuống L1 khi lớp bọc thiếu thuộc tính."]],
    [["What do you check before a cross-account release?", "Bạn kiểm gì trước phát hành chéo tài khoản?"],
      ["I’d check target trust, key access and execution permissions. I’d review the pipeline changes separately because it can update itself before production approval.", "Em kiểm tin cậy ở đích, quyền khoá và quyền thực thi. Em duyệt riêng thay đổi đường ống vì nó tự cập nhật trước bước duyệt sản xuất."]],
  ],
  tiep: link("aws-devops-pro", "adp-4-1-ssm-tong-quan", "Manage fleets with Systems Manager.", "Quản lý đàn máy bằng Systems Manager."),
  lien: [
    link("aws-devops-pro", "adp-2-3-codedeploy-ecs-lambda", "Lambda traffic shifting", "Chuyển lưu lượng Lambda"),
    link("aws-devops-pro", "adp-3-5-custom-resource", "SAM transform", "Phép biến đổi SAM"),
    link("aws-devops-pro", "adp-8-4-pipeline-cheo-tai-khoan", "Cross-account deployment", "Triển khai chéo tài khoản"),
    link("infrastructure-as-code", "iac-1-1-khai-bao", "Declarative infrastructure", "Hạ tầng khai báo"),
    link("cloud-aws", "aws-8-1-lambda", "Lambda", "Lambda"),
  ],
});
