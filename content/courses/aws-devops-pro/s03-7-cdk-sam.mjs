import { bai, h, p, loi, mau, chay, link, soDo } from "./_chung.mjs";

export default bai({
lead: ["LabFlow has five services and three environments. A storage rule appears in eight places across two thousand lines of YAML. One missed edit leaves production exposed. You’ll turn that rule into a reusable component, test the resulting template and follow a pipeline as it adds a new staging environment to itself.", "LabFlow có năm dịch vụ và ba môi trường. Một luật lưu trữ xuất hiện ở tám chỗ trong hai nghìn dòng YAML. Sót một chỗ là môi trường thật có thể bị hở. Bạn sẽ đưa luật thành phần dùng lại được, kiểm mẫu sinh ra và theo dõi đường ống tự thêm môi trường staging."],
  noiDung: [
    h("Three levels of construction", "Ba tầng lắp ghép"),
    p("What if every LabFlow service could ask for a reports bucket and get the same security settings? With the AWS Cloud Development Kit (CDK), you can write that recipe in TypeScript, Python, Java, Go or C#. In CDK v2 the app contains stacks, and each stack contains building blocks called <strong>constructs</strong>. Since a construct can contain others, the team can package its storage rule once and use it in all five services.",
      "Nếu mỗi dịch vụ LabFlow chỉ cần xin một kho báo cáo là nhận ngay cùng cấu hình bảo mật thì sao? Với AWS Cloud Development Kit (CDK), bạn viết công thức ấy bằng TypeScript, Python, Java, Go hoặc C#. Trong CDK v2, ứng dụng chứa stack, mỗi stack chứa các khối lắp ghép gọi là <strong>construct</strong>. Một construct có thể chứa nhiều khối khác nên đội đóng gói luật lưu trữ một lần rồi dùng cho cả năm dịch vụ."),
    p("Imagine ordering a house. An L1 construct such as CfnBucket gives you the bricks and cement, with a direct match to a CloudFormation resource. An L2 construct such as Bucket gives you a prefabricated room with defaults and methods for jobs like granting read access. When you need a complete design, an L3 pattern can put several services together like a contractor handing over the whole house.",
      "Bạn hình dung mình đặt xây nhà. Construct L1 như CfnBucket cho bạn gạch và xi măng, mỗi khối ứng với một tài nguyên CloudFormation. Lên L2, Bucket giống căn phòng đúc sẵn có thiết lập mặc định và hàm tiện ích để cấp quyền đọc. Khi cần cả thiết kế, mẫu L3 ghép nhiều dịch vụ như thầu bàn giao nguyên căn nhà."),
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
    p("The imports give you the stack and retention settings, S3 constructs and the Lambda wrapper. Within an existing app, OrdersStack gets a bucket called Reports with KMS encryption, public access blocked and a request to retain it on removal. Reader takes its code from src/reader.ts and calls the exported handler. The last line grants the function read access, so review the generated IAM statements and key permissions to see exactly what it can read.",
      "Các dòng import đưa vào stack, thiết lập giữ lại, construct S3 và lớp bọc Lambda. Trong app đã có, OrdersStack nhận kho Reports với mã hoá KMS, chặn truy cập công khai và yêu cầu giữ kho khi gỡ. Reader lấy mã từ src/reader.ts rồi gọi hàm handler được xuất ra. Dòng cuối cấp quyền đọc cho hàm, nên bạn xem mệnh đề IAM và quyền khoá sinh ra để biết chính xác hàm đọc được gì."),
    p("For the web service, ApplicationLoadBalancedFargateService can assemble a load balancer, target group, Fargate service and security groups. What if the bucket needs a new property that L2 has yet to expose? An <strong>escape hatch</strong> lets you reach the underlying L1 through node.defaultChild. Check the child’s type before overriding it. For a rule that should apply across the whole tree, such as required tags, use Aspects to visit the constructs.",
      "Với dịch vụ web, ApplicationLoadBalancedFargateService có thể ghép bộ cân bằng tải, nhóm đích, dịch vụ Fargate và nhóm bảo mật. Nếu kho cần thuộc tính mới mà L2 chưa có thì sao? Bạn dùng lối truy cập trực tiếp (escape hatch) để lấy L1 qua node.defaultChild rồi kiểm kiểu con trước khi ghi đè. Nếu luật áp dụng cho cả cây, chẳng hạn nhãn bắt buộc, bạn dùng Aspects để duyệt từng construct."),
    p("Moving Reports into another construct or changing its identifier can change the logical ID. CloudFormation may then delete the old resource and create a new one, putting data at risk. Read cdk diff before merging. The preview command <code>cdk refactor --unstable=refactor</code> can preserve resources when reorganising the code.",
      "Khi bạn dời Reports sang construct khác hoặc đổi mã định danh, tên logic có thể đổi theo. CloudFormation có thể xoá tài nguyên cũ rồi tạo mới, khiến dữ liệu gặp rủi ro. Bạn đọc cdk diff trước khi gộp mã. Lệnh <code>cdk refactor --unstable=refactor</code> còn ở bản xem trước, giúp giữ tài nguyên khi tổ chức lại mã."),
    h("From source to a deployment decision", "Từ mã nguồn tới quyết định triển khai"),
    p("Where will the pipeline put the reader’s code before deployment? A <strong>bootstrap</strong> operation prepares a staging area for an account and region. The usual CDKToolkit stack provides an S3 bucket for files, a repository for container images and roles for deployment. These files and images are called assets. If the team already has a toolkit, check its version and trust settings before reusing it.",
      "Đường ống sẽ đặt mã của Reader ở đâu trước khi triển khai? Thao tác <strong>bootstrap</strong> chuẩn bị nơi tập kết cho một tài khoản và vùng. Stack CDKToolkit thường cung cấp kho S3 cho tệp, kho ảnh container và các vai trò triển khai. Tệp và ảnh ấy gọi chung là tài sản (asset). Nếu đội đã có bộ công cụ, bạn kiểm phiên bản và cấu hình tin cậy trước khi dùng lại."),
    p("These commands are for reading only and were not run. Bootstrap and deployment can create billable infrastructure. Remove disposable application stacks and their retained resources after a test. Verify that no other project depends on the shared toolkit before considering its removal.",
      "Các lệnh chỉ để đọc hiểu, chưa chạy. Bootstrap và triển khai có thể tạo hạ tầng tính phí. Sau thử nghiệm, đội dọn stack ứng dụng thử cùng tài nguyên giữ lại. Bạn xác minh không có dự án khác phụ thuộc bộ công cụ chung trước khi cân nhắc gỡ nó."),
    mau("bash", `cdk bootstrap
cdk synth OrdersStack
cdk diff OrdersStack
cdk drift OrdersStack
cdk deploy OrdersStack --require-approval broadening`),
    p("The first line prepares the environment. Next, cdk synth turns OrdersStack into a <strong>cloud assembly</strong> in cdk.out with templates and asset instructions. Run cdk diff to compare code with the deployed template and inspect replacements and IAM changes. Then cdk drift compares that template with live resources. The last command publishes assets and deploys, asking for approval when permissions broaden.",
      "Dòng đầu chuẩn bị môi trường. Tiếp đó cdk synth biến OrdersStack thành <strong>cloud assembly</strong> trong cdk.out, chứa mẫu và chỉ dẫn công bố tài sản. Bạn chạy cdk diff để so mã với mẫu đã triển khai, xem tài nguyên bị thay và quyền IAM đổi. Sau đó cdk drift so mẫu ấy với tài nguyên thật. Lệnh cuối công bố tài sản rồi triển khai, yêu cầu duyệt khi mở rộng quyền."),
    loi("A clean diff can still hide a manual change to the reports bucket. Use <code>cdk drift OrdersStack</code> to check supported live properties. Keep hotswap out of production because direct service updates can leave the stack record behind.",
      "Diff sạch vẫn có thể bỏ sót sửa tay ở kho báo cáo. Bạn dùng <code>cdk drift OrdersStack</code> để kiểm thuộc tính thực tế được hỗ trợ. Đội tránh hotswap ở môi trường thật vì sửa trực tiếp dịch vụ có thể khiến hồ sơ stack không theo kịp."),
    h("A test kitchen for serverless code", "Bếp thử cho mã không máy chủ"),
    p("For a single order endpoint, how much of the web infrastructure do you really want to write out? The AWS Serverless Application Model (SAM) extends CloudFormation with a transform that expands Function, Api and SimpleTable declarations into resources for Lambda, API Gateway and DynamoDB. If the function only reads orders, check the policy template before using it. DynamoDBCrudPolicy also allows writes and deletes.",
      "Với một điểm cuối nhận đơn hàng, bạn muốn tự viết bao nhiêu phần hạ tầng web? AWS Serverless Application Model (SAM) mở rộng CloudFormation bằng phép biến đổi, bung khai báo Function, Api và SimpleTable thành tài nguyên cho Lambda, API Gateway và DynamoDB. Nếu hàm chỉ đọc đơn, bạn xem kỹ mẫu chính sách trước khi dùng. DynamoDBCrudPolicy còn cho phép cả ghi và xoá."),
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
    p("The Transform line selects SAM. OrderFunction takes its code from src/ and calls app.handler with Python 3.12 and a five-second timeout in this example. AutoPublishAlias connects live to a published version, so CodeDeploy can shift traffic between versions. The canary setting sends ten percent to the new version for five minutes before shifting the rest. OrderErrors must refer to a separately declared CloudWatch alarm that can trigger rollback.",
      "Dòng Transform chọn SAM. Trong ví dụ này, OrderFunction lấy mã từ src/ rồi gọi app.handler với Python 3.12 và hạn năm giây. AutoPublishAlias nối bí danh live với phiên bản đã công bố để CodeDeploy chuyển lưu lượng giữa các bản. Cấu hình canary đưa mười phần trăm khách sang bản mới trong năm phút rồi mới chuyển phần còn lại. OrderErrors phải trỏ đến báo động CloudWatch khai riêng để có thể kích hoạt quay lui."),
    p("On the first deployment there is no older version to share traffic with. Follow AWS’s two-step approach for LabFlow. Deploy with AutoPublishAlias first, then add DeploymentPreference in the next deployment as shown above.",
      "Lượt triển khai đầu chưa có bản cũ để chia lưu lượng. Với LabFlow, bạn làm theo hai bước AWS hướng dẫn. Triển khai có AutoPublishAlias trước rồi thêm DeploymentPreference ở lượt sau như mẫu trên."),
    p("A cook tastes a dish before sending it out. With SAM CLI, LabFlow can build the package and use Docker to try the function in an emulated Lambda runtime. A local invocation can still reach a real database if you give it live credentials, so substitute test data and mock external calls. The commands below are for reading only and were not run.",
      "Đầu bếp nếm món trước khi mang ra. Với SAM CLI, LabFlow có thể dựng gói rồi dùng Docker thử hàm trong môi trường mô phỏng Lambda. Lượt gọi tại máy vẫn có thể chạm cơ sở dữ liệu thật nếu bạn cấp thông tin đăng nhập thật, nên đội dùng dữ liệu thử và giả lập lời gọi ngoài. Các lệnh dưới đây chỉ để đọc hiểu, chưa chạy."),
    mau("bash", `sam build
sam local generate-event apigateway aws-proxy > event.json
sam local invoke OrderFunction -e event.json
sam local start-api`),
    p("First build the package. The next command writes an API Gateway event to event.json, and the third feeds that file to OrderFunction. To exercise a route with start-api, use a template with an API event like the one in lesson 3.5. You can also point SAM at a compatible CDK template. A local response tells you how the handler behaved, while the deployed role’s permissions still need a separate test.",
      "Bạn dựng gói trước. Lệnh tiếp theo ghi sự kiện API Gateway vào event.json, còn lệnh ba đưa tệp ấy vào OrderFunction. Muốn thử tuyến với start-api, bạn dùng mẫu có sự kiện API như ở bài 3.5. Bạn cũng có thể trỏ SAM tới mẫu CDK tương thích. Phản hồi tại máy cho biết hàm xử lý ra sao, còn quyền của vai trò triển khai vẫn cần thử riêng."),
    p("Once the local test passes, a guided SAM deployment can save the stack name, region, confirmation settings and IAM acknowledgements in samconfig.toml. Uploading assets and executing the resulting change set can incur charges, so budget for the deployment and remove test stacks and disposable artifacts afterwards. Keep sam sync for quick development iterations. For direct control of individual properties, plain CloudFormation may be simpler than maintaining another abstraction.",
      "Khi thử tại máy đạt, lượt triển khai SAM có hướng dẫn có thể lưu tên stack, vùng, thiết lập xác nhận và xác nhận quyền IAM vào samconfig.toml. Tải tài sản lên rồi thực thi change set có thể phát sinh phí nên đội tính ngân sách trước và dọn stack thử cùng gói tạm sau đó. Bạn dành sam sync cho lúc phát triển nhanh. Nếu chỉ cần kiểm soát trực tiếp từng thuộc tính, dùng CloudFormation thuần có thể đơn giản hơn."),
    h("The pipeline changes its own layout", "Đường ống tự đổi bố cục"),
    soDo("A[Source] --> B[Build and synth]\\n  B --> C[UpdatePipeline]\\n  C --> D[Publish assets]\\n  D --> E[Dev and smoke test]\\n  E --> F[Approval and production]", "A[Nguồn] --> B[Dựng và sinh mẫu]\\n  B --> C[UpdatePipeline]\\n  C --> D[Công bố tài sản]\\n  D --> E[Dev và kiểm nhanh]\\n  E --> F[Duyệt và sản xuất]"),
    p("Who adds Staging to the pipeline when the team changes its definition in Git? CDK Pipelines can build a CodePipeline that updates itself. A ShellStep installs locked dependencies, compiles the code and runs synth. With <strong>self-mutation</strong> enabled, UpdatePipeline applies the revised pipeline stack before the new delivery flow proceeds. The pipeline then publishes packages and images for the application stages, grouping parallel stages into a wave when needed.",
      "Ai thêm Staging vào đường ống khi đội đổi định nghĩa trong Git? CDK Pipelines có thể dựng CodePipeline tự cập nhật. ShellStep cài phụ thuộc đã khoá, biên dịch mã và chạy synth. Khi bật <strong>tự cập nhật</strong> (self-mutation), UpdatePipeline áp định nghĩa stack đường ống mới trước khi luồng phát hành đi tiếp. Sau đó đường ống công bố gói và ảnh cho các giai đoạn ứng dụng, gom những giai đoạn chạy song song thành một wave khi cần."),
    p("If Staging lives in another account, use <code>--trust</code> to name the tools account when bootstrapping the target. The default CloudFormation execution role uses AdministratorAccess, so restrict it with <code>--cloudformation-execution-policies</code>. Configure crossAccountKeys for encrypted artifact sharing. Missing trust can stop publication or deployment.",
      "Nếu Staging ở tài khoản khác, khi bootstrap đích bạn dùng <code>--trust</code> để khai tài khoản công cụ. Vai trò thực thi CloudFormation mặc định dùng AdministratorAccess nên bạn giới hạn bằng <code>--cloudformation-execution-policies</code>. Đội cấu hình crossAccountKeys để chia sẻ gói mã hoá. Thiếu tin cậy có thể làm lỗi công bố hoặc triển khai."),
    p("In October 2024, Aqua Security described what could happen if a team deleted its CDK bootstrap bucket but left the role in place. Someone else could claim the same name. Since CDK 2.149.0, the upload role trusts only buckets in its own account. Upgrade the tooling and rerun <code>cdk bootstrap</code> to apply bootstrap template version 21 or later. Updating the CLI alone leaves the old role in place.",
      "Tháng 10/2024, Aqua Security mô tả rủi ro khi đội xoá kho bootstrap CDK mà để lại vai trò. Người ngoài có thể chiếm đúng tên kho ấy. Từ CDK 2.149.0, vai trò tải tệp chỉ tin kho trong tài khoản của mình. Bạn nâng công cụ rồi chạy lại <code>cdk bootstrap</code> để áp mẫu bootstrap phiên bản 21 trở lên. Chỉ nâng CLI thì vai trò cũ vẫn còn."),
    p("The same team’s Bucket Monopoly study in August 2024 covered predictable names for buckets created by six other services. Those were CloudFormation, Glue, EMR, SageMaker, Service Catalog and CodeStar.",
      "Nghiên cứu Bucket Monopoly tháng 8/2024 của cùng nhóm nói về tên kho dễ đoán do sáu dịch vụ khác tạo. Đó là CloudFormation, Glue, EMR, SageMaker, Service Catalog và CodeStar."),
    p("LabFlow runs a smoke test after Dev and puts a ManualApprovalStep before production. Could someone remove the approval by editing the pipeline code? The self-update runs before the production gate, so the team protects the source branch and reviews changes to the approval mechanism itself.",
      "LabFlow kiểm nhanh sau Dev rồi đặt ManualApprovalStep trước sản xuất. Liệu ai đó có thể gỡ bước duyệt bằng cách sửa mã đường ống không? Bước tự cập nhật chạy trước chốt sản xuất nên đội bảo vệ nhánh nguồn và duyệt cả thay đổi đối với cơ chế phê duyệt."),
  ],
  may: true, phut: 30,
  viec: [
    ["Run node bucket.js twice. Identify the failed setting and explain why testing the generated template catches a different class of errors from checking TypeScript types.","Chạy node bucket.js hai lần. Tìm thiết lập lỗi và giải thích vì sao kiểm mẫu sinh ra bắt được nhóm lỗi khác với kiểm kiểu TypeScript."],
    ["Draw the five delivery phases and insert Staging between Dev and production. Mark where the pipeline changes itself and where a human approves the application release.","Vẽ năm chặng phát hành và chèn Staging giữa Dev với sản xuất. Đánh dấu nơi đường ống tự sửa và nơi người duyệt bản ứng dụng."],
  ],
  giai: [
    p("The Node model starts with four public access settings and turns them all on. The check builds a small template, finds Reports and lists every setting that is not true. In a CDK project, Template.fromStack and hasResourceProperties let you test the same expectation against the generated stack. A type check alone would accept both true and false.",
      "Mô hình Node bắt đầu với bốn thiết lập chặn truy cập công khai rồi bật cả bốn. Hàm kiểm dựng mẫu nhỏ, tìm Reports và liệt kê thiết lập nào khác true. Trong dự án CDK, Template.fromStack và hasResourceProperties cho phép bạn kiểm cùng yêu cầu trên stack sinh ra. Nếu chỉ kiểm kiểu, cả true lẫn false đều hợp lệ."),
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
    p("The first fixture passes. In the second, BlockPublicPolicy is false, so the test identifies the exact setting that changed. For the pipeline exercise, place Staging after Dev and before approval in the definition, then commit it. UpdatePipeline adds the stage, and the first deployment needs the target’s bootstrap trust to be ready.",
      "Mẫu đầu đạt. Ở mẫu thứ hai, BlockPublicPolicy là false nên phép kiểm chỉ đúng thiết lập đã đổi. Với bài đường ống, bạn đặt Staging sau Dev và trước bước duyệt trong định nghĩa rồi commit. UpdatePipeline thêm giai đoạn ấy, còn lần triển khai đầu cần quan hệ tin cậy bootstrap ở đích đã sẵn sàng."),
  ],
  tuKiem: [
    [["What is a cloud assembly?", "Cloud assembly là gì?"],
      ["When you run synth, CDK writes a cloud assembly containing the generated templates and asset information. The pipeline uses it to find what it must publish and deploy.","Khi chạy synth, CDK ghi bộ đầu ra gồm các mẫu vừa sinh và thông tin tài sản. Đường ống dùng bộ này để tìm những gì cần công bố và triển khai."]],
    [["Can local tests prove IAM access?", "Thử cục bộ chứng minh quyền IAM được không?"],
      ["A local fixture can exercise the handler without the deployed role. Verify actual permissions separately.", "Dữ liệu giả có thể chạy hàm mà không dùng vai trò đã triển khai. Bạn kiểm quyền thật riêng."]],
    [["What changes the pipeline itself?", "Bước nào sửa chính đường ống?"],
      ["With self-mutation enabled, UpdatePipeline applies the revised pipeline definition. The new application stages then become available.", "Khi bật tự cập nhật, UpdatePipeline áp định nghĩa mới. Sau đó các giai đoạn ứng dụng mới có thể chạy."]],
    [["Why bootstrap a target account?", "Sao cần bootstrap tài khoản đích?"],
      ["The pipeline needs somewhere to publish assets and roles it can assume in the target environment. For a separate account, bootstrap must also establish trust with the tools account.","Đường ống cần nơi công bố tài sản và vai trò để nhận quyền ở môi trường đích. Nếu đích là tài khoản riêng, bootstrap còn phải thiết lập tin cậy với tài khoản công cụ."]],
  ],
  phongVan: [
    [["How do you choose a construct level?", "Bạn chọn tầng construct thế nào?"],
      ["I’d start with L2 for defaults and grants. I’d use L3 for a proven architecture or reach down to L1 for a property the wrapper lacks.", "Em bắt đầu với L2 để dùng mặc định và cấp quyền. Em chọn L3 cho kiến trúc đã thử hoặc xuống L1 khi lớp bọc thiếu thuộc tính."]],
    [["What do you check before a cross-account release?", "Bạn kiểm gì trước phát hành chéo tài khoản?"],
      ["I’d check the account named in --trust, key access and the execution policies because bootstrap defaults to AdministratorAccess. I’d review the pipeline changes separately because it can update itself before production approval.", "Em kiểm tài khoản trong --trust, quyền khoá và chính sách thực thi vì bootstrap mặc định dùng AdministratorAccess. Em duyệt riêng thay đổi đường ống vì nó tự cập nhật trước bước duyệt sản xuất."]],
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
