import { bai, h, p, loi, mau, chay, link, soDo } from "./_chung.mjs";

export default bai({
lead: ["A LabFlow branch environment refuses to disappear because its S3 bucket still contains test reports. Another team needs to register a DNS record with an external provider. Meanwhile, every new Lambda endpoint comes with pages of repetitive YAML. You’ll choose an extension for each job and trace the message that lets a waiting stack move on.", "Môi trường thử theo nhánh của LabFlow không xoá được vì kho S3 còn báo cáo thử. Đội khác cần đăng ký bản ghi DNS với nhà cung cấp ngoài. Mỗi điểm cuối Lambda mới lại kéo theo nhiều trang YAML lặp. Bạn sẽ chọn cách mở rộng cho từng việc rồi lần theo thông điệp giúp stack đang chờ đi tiếp."],
  noiDung: [
    h("Hire a specialist for the missing operation", "Thuê thợ chuyên làm phần còn thiếu"),
    p("A builder can order standard doors and windows. To drain a tank before demolition, the builder needs a specialist. A custom resource gives CloudFormation a similar way to delegate a lifecycle operation. It can arrange external DNS, seed sample data or clean a disposable bucket before removal.",
      "Thợ xây có thể đặt cửa theo mẫu sẵn. Muốn hút cạn bể trước khi phá dỡ thì cần thợ chuyên. Tài nguyên tuỳ chỉnh (custom resource) cho CloudFormation cách giao thao tác vòng đời tương tự. Nó có thể đăng ký DNS ngoài, nạp dữ liệu mẫu hay dọn kho dùng một lần trước khi gỡ."),
    p("The provider can be a Lambda function or a handler behind an Amazon SNS topic. ServiceToken identifies the provider by its Amazon Resource Name (ARN). A reference to the bucket gives the custom resource a dependency on it, so deletion normally visits the cleanup resource first.",
      "Bên xử lý có thể là hàm Lambda hoặc tiến trình sau chủ đề Amazon SNS. ServiceToken nhận diện bên xử lý bằng tên tài nguyên Amazon (ARN). Tham chiếu tới kho tạo quan hệ phụ thuộc, nên khi xoá thường tới tài nguyên dọn trước."),
    p("This excerpt is for reading only and has not been deployed. A live provider can incur request and compute charges and permanently remove objects. Limit testing to an isolated, disposable bucket. Stop writers, verify the target and remove the test stack and any retained objects when finished.",
      "Đoạn trích chỉ để đọc hiểu, chưa triển khai. Hàm chạy thật có thể phát sinh phí yêu cầu, tính toán và xoá vĩnh viễn đối tượng. Chỉ thử trên kho riêng dùng một lần. Bạn dừng bên ghi, xác minh đích rồi dọn stack thử và đối tượng còn giữ khi xong."),
    mau("yaml", `EmptyBucket:
  Type: Custom::S3EmptyBucket
  Properties:
    ServiceToken: !GetAtt CleanupFunction.Arn
    ServiceTimeout: 120
    BucketName: !Ref Reports`),
    p("EmptyBucket is the logical name. The custom type describes its purpose, and Properties supplies the function ARN, a waiting limit of 120 seconds chosen for this example and the actual bucket name. The provider still needs a narrowly scoped execution role. A versioned bucket requires handling object versions and delete markers as well as current objects.",
      "EmptyBucket là tên logic. Kiểu tuỳ chỉnh mô tả mục đích, còn Properties đưa ARN hàm, thời gian chờ 120 giây do ví dụ chọn và tên kho thật. Hàm xử lý vẫn cần vai trò thực thi giới hạn. Kho có lưu phiên bản cần xử lý cả phiên bản đối tượng và dấu xoá bên cạnh đối tượng hiện hành."),
    h("The return trip matters", "Đường báo kết quả quyết định tiến độ"),
    soDo("A[CloudFormation request]\\n  A --> B[Lambda provider]\\n  B --> C[HTTP PUT to ResponseURL]\\n  C --> D[Stack continues or fails]", "A[Yêu cầu CloudFormation]\\n  A --> B[Hàm Lambda]\\n  B --> C[HTTP PUT tới ResponseURL]\\n  C --> D[Stack đi tiếp hoặc báo lỗi]"),
    p("CloudFormation invokes the function asynchronously. RequestType tells it whether this is Create, Update or Delete. ResourceProperties carries the inputs, and ResponseURL is a temporary signed destination for the answer. Think of a courier who must call dispatch after delivering a parcel. Finishing the work is only half the assignment.",
      "CloudFormation gọi hàm bất đồng bộ. RequestType cho biết đang Create, Update hay Delete. ResourceProperties mang đầu vào, còn ResponseURL là đích có chữ ký tạm để gửi câu trả lời. Bạn hình dung người giao hàng phải gọi về tổng đài sau khi giao xong. Làm xong việc mới hoàn thành nửa nhiệm vụ."),
    p("The provider must send an HTTP PUT containing SUCCESS or FAILED and the identifiers from the request. PhysicalResourceId identifies the object across operations. Save the existing identifier on an in-place update. A different identifier on Update signals replacement and can lead to a Delete request for the old object.",
      "Bên xử lý phải gửi HTTP PUT chứa SUCCESS hoặc FAILED và các mã từ yêu cầu. PhysicalResourceId nhận diện đối tượng qua các lần thao tác. Bạn giữ mã đang có khi sửa tại chỗ. Đổi mã lúc Update báo hiệu thay thế và có thể dẫn tới yêu cầu Delete cho đối tượng cũ."),
    loi("The developer returns SUCCESS from Lambda because the function log already says the cleanup finished. CloudFormation is still waiting for the PUT. A syntax error before the handler starts, a timeout or a missing route to the signed destination can leave the stack waiting through another attempt during rollback.", "Lập trình viên trả SUCCESS từ Lambda vì log đã báo dọn xong. CloudFormation vẫn chờ PUT. Lỗi cú pháp trước khi hàm chạy, hết giờ hoặc thiếu đường tới đích có chữ ký có thể khiến stack chờ tiếp cả lúc quay lui."),
    p("Catch work failures and await the actual network response. Check the HTTP result because a completed request can still carry an error status. Some response helpers use callbacks, so awaiting their return value alone may be insufficient. Set a work deadline that leaves time to report and make retries safe when the same request arrives twice.",
      "Bạn bắt lỗi công việc rồi đợi phản hồi mạng thật. Kiểm kết quả HTTP vì yêu cầu gửi xong vẫn có thể báo lỗi. Một số hàm hỗ trợ dùng callback nên chỉ await giá trị trả về có thể chưa đủ. Đặt hạn xử lý chừa thời gian báo kết quả và bảo đảm thử lại an toàn khi một yêu cầu tới hai lần."),
    p("For a stalled deletion, correlate stack events with function logs using the request identifier. Check whether the function ran, which operation it attempted and whether delivery succeeded. Keep signed URLs out of logs and never manufacture a success response for work you cannot verify. Repair the provider and follow the recovery path for the actual stack state.",
      "Khi xoá bị kẹt, bạn đối chiếu sự kiện stack với log hàm bằng mã yêu cầu. Kiểm hàm có chạy không, định làm gì và gửi kết quả thành công chưa. Tránh ghi URL có chữ ký vào log và không tạo phản hồi thành công cho việc chưa xác minh. Sửa bên xử lý rồi chọn đường phục hồi theo trạng thái stack thực tế."),
    p("A real response also carries StackId, RequestId and LogicalResourceId copied from the event. Include a short, sanitised Reason when reporting a failure. The function should log enough context to distinguish a failed cleanup from a failed delivery without exposing the signed URL. A successful retry should recognise an already empty bucket and finish cleanly.",
      "Phản hồi thật còn mang StackId, RequestId và LogicalResourceId chép từ sự kiện. Khi báo lỗi, bạn thêm Reason ngắn đã lọc thông tin nhạy cảm. Hàm cần ghi đủ ngữ cảnh để phân biệt lỗi dọn với lỗi gửi mà không lộ URL có chữ ký. Khi thử lại, hàm cần nhận ra kho đã rỗng và kết thúc bình thường."),
    h("Rewrite the plan before construction", "Viết lại bản vẽ trước khi thi công"),
    p("A macro is closer to a mail merge. CloudFormation sends a template fragment and parameter context to a function before provisioning. The function returns a transformed fragment directly. A top-level Transform applies to the template, while Fn::Transform works on a local fragment. AWS::Include can insert a shared snippet from S3.",
      "Macro giống công cụ trộn thư. Trước khi cấp tài nguyên, CloudFormation gửi phần mẫu (fragment) cùng ngữ cảnh tham số cho hàm. Hàm trả trực tiếp đoạn đã biến đổi. Transform cấp đầu áp dụng cho mẫu, còn Fn::Transform xử lý đoạn cục bộ. AWS::Include có thể chèn đoạn dùng chung từ S3."),
    mau("yaml", `Resources:
  Tagger:
    Type: AWS::CloudFormation::Macro
    Properties:
      Name: AutoTagMacro
      FunctionName: !GetAtt TagFunction.Arn`),
    p("The registration stack names the macro and links it to the processor function. Deploy that registration first in the same account and region. A separate application template can then declare Transform: AutoTagMacro at the top. The function can insert CostCenter and Owner tags where supported, while preserving existing tags and leaving unsupported resource types alone.",
      "Stack đăng ký đặt tên macro rồi nối với hàm xử lý. Bạn triển khai đăng ký trước trong cùng tài khoản và vùng. Mẫu ứng dụng riêng sau đó khai báo Transform: AutoTagMacro ở đầu. Hàm có thể thêm nhãn CostCenter và Owner ở nơi hỗ trợ, giữ nhãn sẵn có và bỏ qua loại tài nguyên không hỗ trợ."),
    p("Keep transformation deterministic. A timestamp or random suffix can make identical inputs produce different change sets. The SolarWinds incident illustrates why a clean repository cannot guarantee a clean build product. Review the expanded template, restrict who can edit the processor, pin a reviewed function version and monitor changes through CloudTrail.",
      "Đội cần giữ phép biến đổi cho kết quả ổn định. Mốc giờ hoặc hậu tố ngẫu nhiên có thể khiến đầu vào giống nhau sinh change set khác nhau. Sự cố SolarWinds cho thấy kho mã sạch chưa đảm bảo sản phẩm dựng ra sạch. Bạn duyệt mẫu đã bung, giới hạn người sửa hàm, ghim phiên bản đã duyệt và theo dõi thay đổi qua CloudTrail."),
    h("Use the serverless shorthand", "Dùng cách viết gọn cho ứng dụng không máy chủ"),
    p("AWS Serverless Application Model (SAM) supplies a managed transform for serverless applications. A single function with an API event can expand into Lambda, an execution role, API Gateway resources and permission for the API to invoke the function. The generated role still deserves review.",
      "AWS Serverless Application Model (SAM) cung cấp phép biến đổi do AWS quản lý cho ứng dụng không máy chủ. Một hàm kèm sự kiện API có thể bung thành Lambda, vai trò thực thi, tài nguyên API Gateway và quyền để API gọi hàm. Vai trò sinh ra vẫn cần duyệt."),
    mau("yaml", `Transform: AWS::Serverless-2016-10-31
Globals:
  Function:
    Runtime: python3.12
    Timeout: 10
Resources:
  OrderFn:
    Type: AWS::Serverless::Function
    Properties:
      CodeUri: src/
      Handler: app.handler
      Events:
        Orders:
          Type: Api
          Properties:
            Path: /orders
            Method: get
  OrderTable:
    Type: AWS::Serverless::SimpleTable`),
    p("The transform selects SAM. Globals gives functions an illustrative runtime and a ten-second timeout. OrderFn points to the source directory and handler, then maps GET requests for orders to that handler. OrderTable declares a simple DynamoDB table. If the function needs to read it, grant that access explicitly. DeploymentPreference can describe gradual releases alongside versioning and an alias.",
      "Transform chọn SAM. Globals đặt môi trường chạy minh hoạ và thời gian chờ mười giây. OrderFn trỏ tới thư mục mã và hàm xử lý rồi ánh xạ GET lấy đơn hàng tới hàm đó. OrderTable khai báo bảng DynamoDB đơn giản. Nếu hàm cần đọc bảng, đội cấp quyền rõ ràng. DeploymentPreference có thể mô tả phát hành dần cùng phiên bản và bí danh."),
    p("For direct stack creation with macros, check the CAPABILITY_AUTO_EXPAND acknowledgement. IAM resources may also require CAPABILITY_IAM or CAPABILITY_NAMED_IAM. Prefer a change set so reviewers see the expanded resources first. When loops, branching and reusable components dominate your macro, consider generating templates through CDK. External lifecycle work still needs a provider.",
      "Khi tạo stack trực tiếp có macro, bạn kiểm xác nhận CAPABILITY_AUTO_EXPAND. Tài nguyên IAM có thể cần thêm CAPABILITY_IAM hoặc CAPABILITY_NAMED_IAM. Đội ưu tiên change set để duyệt tài nguyên đã bung trước. Khi macro đầy vòng lặp, rẽ nhánh và thành phần dùng lại, bạn cân nhắc sinh mẫu bằng CDK. Công việc vòng đời bên ngoài vẫn cần bên xử lý."),
  ],
  may: true, phut: 30,
  viec: [
    ["Sketch the resources produced by the SAM file. Identify which ones would need a separate permission review.","Vẽ tài nguyên sinh từ tệp SAM. Chỉ ra phần cần duyệt quyền riêng."],
    ["Run node provider.js twice with the solution below. Explain why Delete fails and change the model to simulate a successful cleanup. Predict the effect of returning a new identifier on Update.","Chạy node provider.js hai lần với lời giải dưới. Giải thích vì sao Delete lỗi rồi đổi mô hình để mô phỏng dọn thành công. Dự đoán tác động của việc trả mã mới khi Update."],
  ],
  giai: [
    p("The local model uses a fake sender and a simulated cleanup failure. It keeps the same physical identifier across all three operations. In a real provider the sender would await an HTTP PUT to the supplied URL and check the response status.",
      "Mô hình tại máy dùng bên gửi giả và mô phỏng lỗi dọn. Nó giữ nguyên mã vật lý qua ba thao tác. Với hàm thật, bên gửi sẽ đợi HTTP PUT tới URL được cấp rồi kiểm trạng thái phản hồi."),
    chay(`async function send(response) {
  console.log(response.RequestType, response.Status, response.PhysicalResourceId);
}
async function handle(event) {
  let Status = "SUCCESS";
  try {
    if (event.RequestType === "Delete") throw new Error("Simulated cleanup failure");
  } catch {
    Status = "FAILED";
  }
  await send({ ...event, Status });
}
async function main() {
  for (const RequestType of ["Create", "Update", "Delete"]) {
    await handle({ RequestType, PhysicalResourceId: "labflow-cleanup" });
  }
}
main();`, `Create SUCCESS labflow-cleanup
Update SUCCESS labflow-cleanup
Delete FAILED labflow-cleanup`),
    p("The failure reaches the sender even when cleanup throws. A real provider must also handle delivery failures and validate its target before acting. The SAM review should identify the function, role, API and invocation permission, plus the explicit table.",
      "Lỗi tới được bên gửi ngay cả khi dọn phát sinh ngoại lệ. Hàm thật còn phải xử lý lỗi gửi và xác minh đích trước khi thao tác. Bản duyệt SAM cần chỉ ra hàm, vai trò, API và quyền gọi, cộng bảng khai báo trực tiếp."),
  ],
  tuKiem: [
    [["Where does the provider report completion?", "Bên xử lý báo hoàn tất ở đâu?"],
      ["It sends a PUT to ResponseURL. The asynchronous Lambda result cannot satisfy that waiting request.", "Nó gửi PUT tới ResponseURL. Kết quả Lambda bất đồng bộ không đáp ứng yêu cầu đang chờ."]],
    [["Why keep the identifier stable?", "Sao giữ mã ổn định?"],
      ["Changing it on Update signals replacement. The old resource may then receive a deletion request.", "Đổi mã lúc Update báo thay thế. Tài nguyên cũ có thể nhận yêu cầu xoá."]],
    [["When is a macro evaluated?", "Macro chạy lúc nào?"],
      ["It runs while the template is being processed. The expanded resources are then available for review.", "Nó chạy khi xử lý mẫu. Tài nguyên đã bung sau đó có thể được duyệt."]],
    [["Can the function read the table automatically?", "Hàm tự đọc bảng được không?"],
      ["Declaring a table creates no automatic read grant for that function. Review the role and add the required access.", "Khai báo bảng không tự cấp quyền đọc cho hàm. Đội rà vai trò và cấp quyền cần thiết."]],
  ],
  phongVan: [
    [["How do you diagnose a hanging stack?", "Bạn chẩn đoán stack treo thế nào?"],
      ["I’d check the request identifier, function logs and delivery result. If the function timed out before responding, I’d shorten the work deadline and leave time for the callback.", "Em kiểm mã yêu cầu, log hàm và kết quả gửi. Nếu hàm hết giờ trước khi trả lời, em rút hạn xử lý để chừa thời gian báo kết quả."]],
    [["Would you write another macro?", "Bạn có viết thêm macro không?"],
      ["For consistent tags I might reuse a reviewed macro. For complex loops I’d use typed CDK code and test the generated template.", "Với nhãn chung em có thể dùng lại macro đã duyệt. Với vòng lặp phức tạp em dùng mã CDK có kiểu và kiểm mẫu sinh ra."]],
  ],
  tiep: link("aws-devops-pro", "adp-3-6-cfn-init-signal", "Wait for an instance to become ready.", "Đợi máy báo sẵn sàng."),
  lien: [
    link("infrastructure-as-code", "iac-1-1-khai-bao", "Declarative infrastructure", "Hạ tầng khai báo"),
    link("cloud-aws", "aws-8-1-lambda", "Lambda", "Lambda"),
  ],
});
