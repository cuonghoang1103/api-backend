import { bai, h, p, loi, mau, chay, link, soDo } from "./_chung.mjs";

export default bai({
lead: ["A LabFlow branch environment refuses to disappear because its S3 bucket still contains test reports. Another team needs to register a DNS record with an external provider. Meanwhile, every new Lambda endpoint comes with pages of repetitive YAML. You’ll choose an extension for each job and trace the message that lets a waiting stack move on.", "Môi trường thử theo nhánh của LabFlow không xoá được vì kho S3 còn báo cáo thử. Đội khác cần đăng ký bản ghi DNS với nhà cung cấp ngoài. Mỗi điểm cuối Lambda mới lại kéo theo nhiều trang YAML lặp. Bạn sẽ chọn cách mở rộng cho từng việc rồi lần theo thông điệp giúp stack đang chờ đi tiếp."],
  noiDung: [
    h("Hire a specialist for the missing operation", "Thuê thợ chuyên làm phần còn thiếu"),
    p("A builder can order a standard door from a catalogue, but draining a tank before demolition takes a specialist. LabFlow has the same problem with its disposable reports bucket. CloudFormation knows how to delete an empty bucket, so the team adds a <strong>custom resource</strong> to arrange the cleanup first. The same mechanism can register external DNS or load sample data when a stack is created.",
      "Thợ xây có thể đặt cửa theo mẫu, nhưng muốn hút cạn bể trước khi phá dỡ thì cần gọi thợ chuyên. LabFlow cũng gặp chuyện tương tự với kho báo cáo dùng một lần. CloudFormation biết xoá kho rỗng nên đội thêm <strong>tài nguyên tuỳ chỉnh</strong> (custom resource) để nhờ người dọn trước. Cùng cách ấy, đội có thể đăng ký DNS bên ngoài hoặc nạp dữ liệu mẫu khi tạo stack."),
    p("Who does the extra work? The team can use a Lambda function or send a message through an Amazon SNS topic to a handler. ServiceToken tells CloudFormation whom to contact using an Amazon Resource Name (ARN). The cleanup resource references the bucket, so CloudFormation normally creates the bucket first and reverses that order during deletion.",
      "Ai làm phần việc thêm? Đội có thể dùng hàm Lambda hoặc gửi thông điệp qua chủ đề Amazon SNS tới tiến trình xử lý. ServiceToken cho CloudFormation biết phải liên hệ ai qua tên tài nguyên Amazon (ARN). Vì tài nguyên dọn tham chiếu kho nên CloudFormation thường tạo kho trước rồi đảo thứ tự khi xoá."),
    p("The Lambda function or SNS topic must be in the same region as the stack. If LabFlow distributes this template through a StackSet across three regions, it needs a function in each region.",
      "Hàm Lambda hoặc chủ đề SNS phải cùng vùng với stack. Nếu LabFlow phân phối mẫu này qua StackSet tới ba vùng, mỗi vùng cần một hàm."),
    p("This excerpt is for reading only and has not been deployed. A live provider can incur request and compute charges and permanently remove objects. Limit testing to an isolated, disposable bucket. Stop writers, verify the target and remove the test stack and any retained objects when finished.",
      "Đoạn trích chỉ để đọc hiểu, chưa triển khai. Hàm chạy thật có thể phát sinh phí yêu cầu, tính toán và xoá vĩnh viễn đối tượng. Chỉ thử trên kho riêng dùng một lần. Bạn dừng bên ghi, xác minh đích rồi dọn stack thử và đối tượng còn giữ khi xong."),
    mau("yaml", `EmptyBucket:
  Type: Custom::S3EmptyBucket
  Properties:
    ServiceToken: !GetAtt CleanupFunction.Arn
    ServiceTimeout: 120
    BucketName: !Ref Reports`),
    p("EmptyBucket is the name you will see in Events, and the custom type describes what it does. Under Properties, ServiceToken points to CleanupFunction, ServiceTimeout gives the provider 120 seconds in this example, and BucketName passes the real name behind Reports. Give the function access only to this disposable bucket. If versioning is enabled, deleting the visible objects alone can leave older versions and delete markers behind.",
      "EmptyBucket là tên bạn sẽ thấy trong Events, còn kiểu tuỳ chỉnh mô tả việc nó làm. Dưới Properties, ServiceToken trỏ tới CleanupFunction, ServiceTimeout cho bên xử lý 120 giây trong ví dụ này, rồi BucketName truyền tên kho thật đứng sau Reports. Bạn chỉ cấp cho hàm quyền trên kho dùng một lần này. Nếu kho có lưu phiên bản, xoá những đối tượng nhìn thấy vẫn có thể để lại bản cũ và dấu xoá."),
    p("Why choose 120 seconds? Without ServiceTimeout, each unanswered request can hold the stack for 3,600 seconds, including a new request during rollback. Choose a value from 1 to 3,600 seconds that leaves enough time for the work and the reply.",
      "Vì sao chọn 120 giây? Nếu không khai ServiceTimeout, mỗi yêu cầu không có phản hồi có thể khiến stack chờ 3.600 giây, kể cả lượt mới khi quay lui. Bạn chọn từ 1 đến 3.600 giây sao cho đủ thời gian làm việc và trả lời."),
    h("The return trip matters", "Đường báo kết quả quyết định tiến độ"),
    soDo("A[CloudFormation request]\\n  A --> B[Lambda provider]\\n  B --> C[HTTP PUT to ResponseURL]\\n  C --> D[Stack continues or fails]", "A[Yêu cầu CloudFormation]\\n  A --> B[Hàm Lambda]\\n  B --> C[HTTP PUT tới ResponseURL]\\n  C --> D[Stack đi tiếp hoặc báo lỗi]"),
    p("Imagine a courier who must call dispatch after delivering a parcel. CloudFormation invokes Lambda asynchronously and sends a request carrying the instructions for that call. RequestType tells the function whether to handle Create, Update or Delete, and ResourceProperties supplies the bucket name. ResponseURL is the temporarily signed destination where the function must report the result.",
      "Bạn hình dung người giao hàng phải gọi về tổng đài sau khi giao xong. CloudFormation gọi Lambda bất đồng bộ rồi gửi kèm chỉ dẫn để hàm báo lại. RequestType cho biết đang tạo, cập nhật hay xoá qua Create, Update hoặc Delete, còn ResourceProperties mang tên kho. ResponseURL là địa chỉ có chữ ký tạm thời để hàm gửi kết quả về."),
    p("The function sends an HTTP PUT containing SUCCESS or FAILED and the identifiers that connect the answer to the request. One identifier deserves special attention. PhysicalResourceId says which object the provider manages, so keep it stable when updating in place. If you return a new identifier on Update, CloudFormation can treat the change as a replacement and send Delete for the old object.",
      "Hàm gửi HTTP PUT chứa SUCCESS hoặc FAILED cùng các mã để CloudFormation ghép câu trả lời với yêu cầu. Riêng PhysicalResourceId cho biết bên xử lý đang quản lý đối tượng nào, nên khi sửa tại chỗ bạn giữ nguyên mã ấy. Nếu trả mã mới ở lượt Update, CloudFormation có thể coi đó là thay thế rồi gửi Delete cho đối tượng cũ."),
    loi("The developer sees an empty bucket and returns SUCCESS from the function. Why is the stack still waiting? The result went back to Lambda but the PUT never reached CloudFormation. A syntax error, a timeout or a missing network route can produce the same symptom, and another request during rollback may get stuck too.",
      "Lập trình viên thấy kho rỗng rồi trả SUCCESS từ hàm. Sao stack vẫn chờ? Kết quả đã về Lambda nhưng CloudFormation chưa nhận được PUT. Lỗi cú pháp, hết giờ hoặc thiếu đường mạng cũng có thể gây triệu chứng ấy, và yêu cầu tiếp theo lúc quay lui có thể kẹt luôn."),
    p("What if the cleanup fails halfway through? Catch the error and leave enough time to send FAILED. Wait for the actual HTTP result and check its status, since a helper that uses callbacks may return before delivery finishes. If the same request arrives twice, the handler should recognise an already empty bucket and finish without touching anything else.",
      "Nếu dọn được nửa chừng rồi lỗi thì sao? Bạn bắt lỗi và chừa đủ thời gian gửi FAILED. Cần đợi kết quả HTTP thật rồi kiểm trạng thái vì hàm hỗ trợ dùng callback có thể trả về trước khi gửi xong. Nếu cùng yêu cầu tới hai lần, hàm cần nhận ra kho đã rỗng rồi kết thúc mà không đụng chỗ khác."),
    p("For a stalled deletion, match the request identifier in stack events to the function logs. If the log says cleanup finished but delivery failed, check the route to the signed destination. If the function never started, inspect the invocation error first. Repair the provider and follow the recovery procedure for the stack’s actual state rather than reporting success for work you cannot verify.",
      "Khi xoá bị kẹt, bạn đối chiếu mã yêu cầu trong sự kiện stack với log hàm. Nếu log báo dọn xong nhưng gửi lỗi, bạn kiểm đường tới đích có chữ ký. Nếu hàm chưa chạy, bạn tìm lỗi khi gọi hàm trước. Sau khi sửa, đội phục hồi theo trạng thái thực tế của stack và chỉ báo thành công khi xác minh được công việc."),
    p("A real reply copies StackId, RequestId and LogicalResourceId from the event so CloudFormation can match it to the pending operation. On failure, add a short Reason that explains what went wrong without including sensitive information. Log enough to distinguish a failed cleanup from a failed delivery, but leave the signed URL out of the log.",
      "Phản hồi thật chép StackId, RequestId và LogicalResourceId từ sự kiện để CloudFormation nhận ra thao tác đang chờ. Nếu lỗi, bạn thêm Reason ngắn giải thích nguyên nhân mà không lộ thông tin nhạy cảm. Log cần đủ để phân biệt lỗi dọn với lỗi gửi, riêng URL có chữ ký thì bỏ ra ngoài."),
    p("The entire response body must fit within 4,096 bytes. Copying a full error log into Reason can push the response over that limit and leave the stack waiting again.",
      "Toàn bộ thân phản hồi chỉ được tối đa 4.096 byte. Chép nguyên log lỗi vào Reason có thể khiến phản hồi vượt giới hạn rồi stack lại phải chờ."),
    h("Rewrite the plan before construction", "Viết lại bản vẽ trước khi thi công"),
    p("Suppose every LabFlow team keeps forgetting the same two tags. You can fix the document before deployment with a <strong>macro</strong>, much like a mail merge. CloudFormation sends a template fragment and parameter context to a function, which returns the revised fragment directly. Use Transform at the top for the whole template or Fn::Transform for a section. If all you need is a shared snippet, AWS::Include can insert it from S3.",
      "Giả sử đội nào ở LabFlow cũng hay quên cùng hai nhãn. Bạn có thể sửa tài liệu trước khi triển khai bằng <strong>macro</strong>, giống công cụ trộn thư. CloudFormation gửi đoạn mẫu (fragment) và ngữ cảnh tham số cho hàm rồi nhận trực tiếp đoạn đã sửa. Bạn dùng Transform ở đầu cho cả mẫu hoặc Fn::Transform cho một phần. Nếu chỉ cần chèn đoạn dùng chung thì AWS::Include có thể lấy đoạn ấy từ S3."),
    mau("yaml", `Resources:
  Tagger:
    Type: AWS::CloudFormation::Macro
    Properties:
      Name: AutoTagMacro
      FunctionName: !GetAtt TagFunction.Arn`),
    p("The registration stack declares Tagger as a macro, gives it the name AutoTagMacro and points FunctionName at the ARN of TagFunction. Deploy that registration first in the same account and region. The application team can then put Transform: AutoTagMacro at the top of its own file. The function can add CostCenter and Owner where tagging is supported while preserving existing tags.",
      "Stack đăng ký khai báo Tagger là macro, đặt tên AutoTagMacro rồi cho FunctionName trỏ tới ARN của TagFunction. Bạn triển khai đăng ký trước trong cùng tài khoản và vùng. Sau đó đội ứng dụng đặt Transform: AutoTagMacro ở đầu tệp của mình. Hàm có thể thêm CostCenter và Owner ở nơi hỗ trợ gắn nhãn mà vẫn giữ nhãn đã có."),
    p("If the macro inserts the current time, two identical commits can produce different change sets. The SolarWinds attackers went further by compromising a build process so customers received a tampered software update. LabFlow should review the expanded template as well as the source, pin a reviewed function version and watch CloudTrail for changes to the processor.",
      "Nếu macro chèn giờ hiện tại, hai commit giống nhau có thể sinh change set khác nhau. Trong vụ SolarWinds, kẻ tấn công xâm nhập quy trình dựng phần mềm khiến khách hàng nhận bản cập nhật đã bị sửa. Vì vậy LabFlow cần duyệt cả mẫu đã bung lẫn mã nguồn, ghim phiên bản hàm đã duyệt rồi theo dõi thay đổi của hàm qua CloudTrail."),
    h("Use the serverless shorthand", "Dùng cách viết gọn cho ứng dụng không máy chủ"),
    p("For a serverless API, LabFlow can use a transform that AWS maintains through the <strong>Serverless Application Model</strong> (SAM). Declare a function and the event that invokes it, and SAM can expand them into a Lambda function, an execution role, API Gateway resources and permission for the API to invoke the function. That saves repetitive YAML, but someone still needs to review the role.",
      "Với API không máy chủ, LabFlow có thể dùng phép biến đổi AWS quản lý trong <strong>Serverless Application Model</strong> (SAM). Bạn khai hàm và sự kiện gọi nó, SAM có thể bung thành hàm Lambda, vai trò thực thi, tài nguyên API Gateway và quyền để API gọi hàm. Nhờ vậy đội bớt viết YAML lặp mà vẫn cần người duyệt vai trò."),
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
    p("Transform selects SAM, and Globals gives functions the example Python 3.12 runtime and a ten-second timeout. OrderFn takes code from src/ and calls app.handler. The Orders event maps GET /orders to that function. The final declaration creates a simple DynamoDB table called OrderTable, but the reader still needs an explicit grant. For a gradual release, add DeploymentPreference alongside versioning and an alias.",
      "Transform chọn SAM, còn Globals đặt môi trường chạy Python 3.12 minh hoạ và hạn mười giây cho các hàm. OrderFn lấy mã trong src/ rồi gọi app.handler. Sự kiện Orders nối GET /orders tới hàm ấy. Khai báo cuối tạo bảng DynamoDB đơn giản OrderTable, nhưng hàm muốn đọc bảng vẫn cần được cấp quyền. Để phát hành dần, đội thêm DeploymentPreference cùng phiên bản và bí danh."),
    p("The example uses Python 3.12, supported through 31 October 2028. Lambda also offers Python 3.13, 3.14 and 3.15.",
      "Ví dụ dùng Python 3.12, được hỗ trợ tới 31/10/2028. Lambda còn có các bản Python 3.13, 3.14 và 3.15."),
    p("For direct creation with a macro, check whether the request needs CAPABILITY_AUTO_EXPAND. IAM resources may also require CAPABILITY_IAM or CAPABILITY_NAMED_IAM. A change set lets reviewers inspect the expanded resources before execution. If the tagging macro grows into a program full of loops and branches, CDK can generate the template instead, though external cleanup still needs a provider.",
      "Khi tạo trực tiếp bằng macro, bạn kiểm yêu cầu có cần xác nhận CAPABILITY_AUTO_EXPAND không. Tài nguyên IAM có thể cần thêm CAPABILITY_IAM hoặc CAPABILITY_NAMED_IAM. Với change set, người duyệt được xem tài nguyên đã bung trước khi chạy. Nếu macro gắn nhãn phình thành chương trình đầy vòng lặp và rẽ nhánh, đội có thể dùng CDK sinh mẫu, còn việc dọn bên ngoài vẫn cần bên xử lý."),
  ],
  may: true, phut: 30,
  viec: [
    ["Sketch the resources produced by the SAM file. Identify which ones would need a separate permission review.","Vẽ tài nguyên sinh từ tệp SAM. Chỉ ra phần cần duyệt quyền riêng."],
    ["Run node provider.js twice with the solution below. Explain why Delete fails and change the model to simulate a successful cleanup. Predict the effect of returning a new identifier on Update.","Chạy node provider.js hai lần với lời giải dưới. Giải thích vì sao Delete lỗi rồi đổi mô hình để mô phỏng dọn thành công. Dự đoán tác động của việc trả mã mới khi Update."],
  ],
  giai: [
    p("Read the local model from the bottom up. Main sends three requests with the same physical identifier, and handle starts each one with SUCCESS. Only Delete throws a simulated cleanup error, which the catch block converts to FAILED. The fake sender prints the result where a real provider would await the HTTP PUT and check the response.",
      "Bạn đọc mô hình cục bộ từ dưới lên. Main gửi ba yêu cầu chung mã vật lý, còn handle bắt đầu mỗi lượt bằng SUCCESS. Chỉ Delete phát sinh lỗi dọn giả lập, được khối catch chuyển thành FAILED. Bên gửi giả in kết quả ở chỗ hàm thật sẽ chờ HTTP PUT rồi kiểm phản hồi."),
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
    p("The last line shows that the failure reached the sender. To simulate a successful cleanup, remove the deliberate exception and run the model again. For the SAM review, mark the generated function, role, API and invocation permission separately from the table you declared explicitly.",
      "Dòng cuối cho thấy lỗi đã tới bên gửi. Để mô phỏng dọn thành công, bạn bỏ ngoại lệ cố ý rồi chạy lại mô hình. Khi duyệt SAM, bạn đánh dấu hàm, vai trò, API và quyền gọi được sinh ra, rồi tìm bảng đã khai trực tiếp trong mẫu."),
  ],
  tuKiem: [
    [["Where does the provider report completion?", "Bên xử lý báo hoàn tất ở đâu?"],
      ["The provider sends a PUT to the signed ResponseURL. CloudFormation waits for that message even if Lambda has already returned successfully.","Bên xử lý gửi PUT tới ResponseURL có chữ ký. CloudFormation vẫn chờ thông điệp ấy dù Lambda đã trả về thành công."]],
    [["Why keep the identifier stable?", "Sao giữ mã ổn định?"],
      ["If the identifier changes on Update, CloudFormation can treat the operation as a replacement. It can then ask the provider to delete the old object.","Nếu mã thay đổi lúc Update, CloudFormation có thể coi đó là thay thế. Khi ấy dịch vụ có thể yêu cầu bên xử lý xoá đối tượng cũ."]],
    [["When is a macro evaluated?", "Macro chạy lúc nào?"],
      ["A macro runs while CloudFormation processes the template, before resources are provisioned. Review the expanded result in a change set to see what it added.","Macro chạy khi CloudFormation xử lý mẫu, trước lúc tạo tài nguyên. Bạn xem bản đã bung trong change set để biết hàm thêm những gì."]],
    [["Can the function read the table automatically?", "Hàm tự đọc bảng được không?"],
      ["Declaring OrderTable creates the table but leaves the function without a read grant. Check the execution role and grant access to that table explicitly.","Khai báo OrderTable tạo bảng nhưng chưa cấp quyền đọc cho hàm. Bạn xem vai trò thực thi rồi cấp quyền đọc đúng bảng ấy."]],
  ],
  phongVan: [
    [["How do you diagnose a hanging stack?", "Bạn chẩn đoán stack treo thế nào?"],
      ["I’d check the request identifier, function logs and delivery result. If cleanup finished, I’d check whether the response exceeded 4,096 bytes. I’d also leave time for delivery before the function times out.", "Em kiểm mã yêu cầu, log hàm và kết quả gửi. Nếu đã dọn xong, em xem phản hồi có vượt 4.096 byte không. Em cũng chừa thời gian gửi trước khi hàm hết giờ."]],
    [["Would you write another macro?", "Bạn có viết thêm macro không?"],
      ["For consistent tags I might reuse a reviewed macro. For complex loops I’d use typed CDK code and test the generated template.", "Với nhãn chung em có thể dùng lại macro đã duyệt. Với vòng lặp phức tạp em dùng mã CDK có kiểu và kiểm mẫu sinh ra."]],
  ],
  tiep: link("aws-devops-pro", "adp-3-6-cfn-init-signal", "Wait for an instance to become ready.", "Đợi máy báo sẵn sàng."),
  lien: [
    link("infrastructure-as-code", "iac-1-1-khai-bao", "Declarative infrastructure", "Hạ tầng khai báo"),
    link("cloud-aws", "aws-8-1-lambda", "Lambda", "Lambda"),
  ],
});
