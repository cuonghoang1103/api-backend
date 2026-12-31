import { bai, p, h, loi, soDo, mau, chay, link } from './_chung.mjs';

export default bai({
  lead: ["LabFlow moves payments to containers on Fargate and sends receipts through a Lambda function. The engineer who used to log into EC2 to check each release now needs a way to try a payment before the first customer sees it. You’ll trace both routes, identify the point at which a test can stop the release and decide how much traffic to risk.", "LabFlow chuyển thanh toán sang container trên Fargate, còn hàm Lambda lo gửi biên nhận. Kỹ sư trước đây đăng nhập EC2 để kiểm từng bản giờ cần cách thử thanh toán trước khi khách đầu tiên gặp bản mới. Bạn sẽ lần theo cả hai đường đi, tìm điểm kiểm thử có thể chặn phát hành và quyết định nên mạo hiểm với bao nhiêu lưu lượng."],
  noiDung: [
    h("Two bridges for the same journey",
      "Hai cây cầu cho cùng hành trình"),
    p("What would you have to change to run a second copy of the payment service? On Amazon ECS, the task definition describes the image, memory and network settings, and each running copy is a task. The service keeps the requested number of tasks alive. Customers reach them through an Application Load Balancer (ALB), whose listener accepts requests and sends them to healthy tasks in a target group.",
      "Muốn chạy thêm một bản dịch vụ thanh toán thì bạn sửa ở đâu? Trên Amazon ECS, bản định nghĩa tác vụ (task definition) mô tả ảnh, bộ nhớ và cấu hình mạng, còn mỗi bản đang chạy là một task. Service giữ đủ số task đội yêu cầu. Khách vào qua bộ cân bằng tải ứng dụng (ALB), nơi bộ lắng nghe (listener) nhận yêu cầu rồi gửi tới task khoẻ trong nhóm đích (target group)."),
    p("Imagine building a second bridge beside the first. In a blue/green deployment, blue is the working route and green is the replacement. With CodeDeploy, ECS creates a replacement task set and registers it in the second target group. The production listener still sends customers to blue while an optional test listener gives the team a way to reach green.",
      "Bạn hình dung xây cầu thứ hai cạnh cầu đang dùng. Khi triển khai blue/green, blue là đường đang phục vụ, green là đường thay thế. Với CodeDeploy, ECS tạo tập task thay thế rồi đăng ký vào nhóm đích thứ hai. Listener sản xuất vẫn đưa khách tới blue, còn listener thử nghiệm tuỳ chọn cho đội đường vào green."),
    soDo("A[Production listener] --> B[Blue targets]\n  C[Test listener] --> D[Green targets]\n  A --> E[Switch after checks]\n  E --> D",
      "A[Listener sản xuất] --> B[Nhóm blue]\n  C[Listener thử nghiệm] --> D[Nhóm green]\n  A --> E[Chuyển sau kiểm tra]\n  E --> D"),
    p("At first, only the test route points to green. That lets the team try a payment without sending a customer to the new service. Once the checks pass, CodeDeploy changes production routing on the chosen schedule. At the next release the groups can swap roles, so follow the traffic to find out which one is blue.",
      "Ban đầu chỉ đường thử trỏ tới green, nên đội thử được một giao dịch mà chưa đưa khách nào tới dịch vụ mới. Khi kiểm tra đạt, CodeDeploy đổi định tuyến sản xuất theo lịch đã chọn. Hai nhóm có thể đổi vai ở lần sau, nên bạn lần theo lưu lượng để biết nhóm nào đang là blue."),
    p("Before creating this setup, estimate the cost of two task sets, the load balancer, function calls and monitoring. A team that keeps blue for half an hour after the switch buys time to recover from a late error. For a temporary exercise, remove the test service, listeners, groups, functions and alarms when finished. Here we only model the switch locally.",
      "Trước khi tạo hệ thống, đội tính tiền hai tập task, bộ cân bằng tải, lượt gọi hàm và giám sát. Giữ blue nửa giờ sau khi chuyển giúp đội có thời gian xử lý lỗi phát hiện muộn. Nếu dựng thử tạm thời, đội dọn service thử, listener, nhóm đích, hàm và cảnh báo khi xong. Bài này chỉ mô phỏng chuyển tải tại máy."),
    h("Five chances to check",
      "Năm dịp kiểm tra"),
    p("A lifecycle hook lets a deployment invoke a check at a particular point. On ECS through CodeDeploy, the check is a Lambda function. BeforeInstall runs before the replacement is created. AfterInstall runs once the new task set exists. AfterAllowTestTraffic is the place for a smoke test, a short exercise of a critical path through the test listener.",
      "Hook vòng đời cho phép gọi bước kiểm tra tại một thời điểm triển khai. Trên ECS qua CodeDeploy, bước kiểm là hàm Lambda. BeforeInstall chạy trước khi tạo tập thay thế. AfterInstall chạy khi tập mới đã có. AfterAllowTestTraffic là chỗ thử nhanh luồng quan trọng (smoke test) qua listener thử nghiệm."),
    p("BeforeAllowTraffic comes just before production traffic starts moving. AfterAllowTraffic checks the result after the move. The function needs to report Succeeded or Failed through PutLifecycleEventHookExecutionStatus using the deployment and hook execution identifiers from the event. A normal function return alone leaves CodeDeploy waiting for the report, with a one-hour deadline.",
      "BeforeAllowTraffic diễn ra ngay trước khi bắt đầu chuyển tải sản xuất. AfterAllowTraffic kiểm kết quả sau khi chuyển. Hàm cần báo Succeeded hoặc Failed qua PutLifecycleEventHookExecutionStatus bằng mã triển khai và mã lượt hook trong sự kiện. Chỉ trả về bình thường thì CodeDeploy vẫn chờ báo cáo, hạn một giờ."),
    p("If the test route returns a server error while production is fine, compare the new task’s settings and database connectivity with blue. If the check passed but the deployment is stuck, examine the function log and permission to report the result. At BeforeInstall there is no replacement to switch back from yet.",
      "Nếu đường thử trả lỗi máy chủ trong khi sản xuất vẫn ổn, bạn so cấu hình task mới và kết nối cơ sở dữ liệu với blue. Nếu kiểm tra đạt mà triển khai mắc kẹt, xem nhật ký hàm và quyền báo kết quả. Tại BeforeInstall chưa có tập thay thế để chuyển ngược về."),
    h("Two manifests, two kinds of target",
      "Hai bản mô tả, hai loại đích"),
    p("These are separate AppSpec examples for reading only, untested on AWS. The first uses a placeholder for the full task definition ARN, the AWS resource identifier. Substitute the approved revision at release time. The second describes a function release with numbered versions.",
      "Đây là hai ví dụ AppSpec riêng để đọc hiểu, chưa chạy trên AWS. Ví dụ đầu dùng chỗ giữ cho ARN đầy đủ của task definition, tức mã nhận diện tài nguyên AWS. Lúc phát hành, đội thay bằng bản đã duyệt. Ví dụ sau mô tả phát hành hàm với các phiên bản đánh số."),
    mau("yaml", `version: 0.0
Resources:
  - TargetService:
      Type: AWS::ECS::Service
      Properties:
        TaskDefinition: "<TASK_DEFINITION_ARN>"
        LoadBalancerInfo:
          ContainerName: payments
          ContainerPort: 8080
Hooks:
  - AfterAllowTestTraffic: checkPayment
---
version: 0.0
Resources:
  - Receipt:
      Type: AWS::Lambda::Function
      Properties:
        Name: sendReceipt
        Alias: prod
        CurrentVersion: "1"
        TargetVersion: "2"
Hooks:
  - BeforeAllowTraffic: checkReceipt
  - AfterAllowTraffic: verifyReceipt`),
    p("Read the first file as an instruction to replace the payment service. Version 0.0 identifies the format. Under Resources, TargetService has type AWS::ECS::Service, and Properties points to the new task definition. How will the load balancer find the application? LoadBalancerInfo picks the payments container and port 8080. Finally, Hooks asks checkPayment to exercise the test route after traffic becomes available there.",
      "Bạn đọc tệp đầu như chỉ dẫn thay dịch vụ thanh toán. Version 0.0 cho biết định dạng. Trong Resources, TargetService có loại AWS::ECS::Service, còn Properties trỏ tới task definition mới. Bộ cân bằng tải tìm ứng dụng bằng cách nào? LoadBalancerInfo chọn container payments và cổng 8080. Cuối cùng, Hooks nhờ checkPayment thử đường riêng khi đã có thể gửi yêu cầu qua đó."),
    p("For the receipt function, $LATEST is the working draft. Publishing creates a numbered version with fixed code and version-specific configuration. An alias is a stable name that callers can use while the team changes the version behind it. A weighted alias can divide invocations between two published versions.",
      "Với hàm gửi biên nhận, $LATEST là bản nháp đang sửa. Xuất bản tạo phiên bản đánh số với mã và cấu hình riêng của phiên bản được cố định. Bí danh (alias) là tên ổn định để bên gọi dùng khi đội đổi phiên bản phía sau. Bí danh có trọng số chia lượt gọi giữa hai bản đã xuất bản."),
    p("The second file uses the same format but describes a Lambda function. Under Receipt, Name picks sendReceipt and Alias picks prod. If prod still points to version 1, CurrentVersion matches and CodeDeploy can start moving traffic to TargetVersion 2. The checks in Hooks run before and after the shift. A caller using $LATEST directly would bypass the whole plan.",
      "Tệp thứ hai dùng cùng định dạng nhưng mô tả hàm Lambda. Trong Receipt, Name chọn sendReceipt còn Alias chọn prod. Nếu prod vẫn trỏ tới bản 1 thì CurrentVersion khớp và CodeDeploy có thể bắt đầu chuyển tải sang TargetVersion 2. Hai phép kiểm trong Hooks chạy trước và sau khi chuyển. Bên gọi thẳng $LATEST sẽ đi vòng qua cả kế hoạch ấy."),
    h("How quickly should traffic move?",
      "Chuyển tải nhanh tới đâu?"),
    p("A canary gives the new version a small share of traffic first. For payments, pick <code>CodeDeployDefault.ECSCanary10Percent5Minutes</code>. For receipts, use <code>CodeDeployDefault.LambdaCanary10Percent5Minutes</code>. Both give the team five minutes to observe the first ten percent before moving the remaining ninety. AllAtOnce moves everything together, and it’s the only option here for ECS with CodeDeploy and a Network Load Balancer.",
      "Phát hành thăm dò (canary) giao cho bản mới một phần nhỏ lưu lượng trước. Với thanh toán, bạn chọn <code>CodeDeployDefault.ECSCanary10Percent5Minutes</code>. Với biên nhận, bạn dùng <code>CodeDeployDefault.LambdaCanary10Percent5Minutes</code>. Cả hai cho đội năm phút quan sát mười phần trăm đầu trước khi chuyển nốt chín mươi phần trăm. AllAtOnce chuyển hết một lần và là lựa chọn duy nhất ở đây khi ECS dùng CodeDeploy với Network Load Balancer."),
    loi("The team chooses a five-minute canary because it expects a ten-minute error alarm to protect customers. The remaining traffic can move before that alarm fires. Match the observation window to the time it takes to collect enough requests, evaluate the alarm and act on it.",
      "Đội chọn thăm dò năm phút vì nghĩ cảnh báo lỗi sau mười phút sẽ bảo vệ khách. Phần tải còn lại có thể chuyển hết trước khi cảnh báo kêu. Đội chọn cửa sổ quan sát đủ để thu thập yêu cầu, đánh giá cảnh báo và phản ứng."),
    p("Protect the test listener with network restrictions and give the check function only the permissions it needs. A false success report could let an unsafe release through. Pin the container image by digest and restrict who can change the function or report a result.",
      "Đội giới hạn mạng được vào listener thử và chỉ cấp quyền cần thiết cho hàm kiểm tra. Báo thành công sai có thể cho bản nguy hiểm đi qua. Đội ghim ảnh container theo digest và giới hạn người được sửa hàm hoặc báo kết quả."),
    p("What if the team wants to see how green handles half the traffic before going further? A linear schedule adds ten percentage points per minute, reaching half at the fifth step. Look closely at the names after the CodeDeployDefault prefix. ECS uses <code>ECSLinear10PercentEvery1Minutes</code> with a final s, whereas Lambda uses <code>LambdaLinear10PercentEvery1Minute</code>. Watch green separately because healthy blue requests can hide errors in the combined rate.",
      "Nếu đội muốn xem green gánh nửa lưu lượng ra sao trước khi chuyển tiếp thì sao? Lịch tuyến tính (linear) tăng mười điểm phần trăm mỗi phút, đến bước thứ năm thì chuyển được một nửa. Bạn để ý tên sau tiền tố CodeDeployDefault. ECS dùng <code>ECSLinear10PercentEvery1Minutes</code> có chữ s cuối, còn Lambda dùng <code>LambdaLinear10PercentEvery1Minute</code>. Bạn theo dõi riêng green vì yêu cầu thành công bên blue có thể che lỗi trong tỷ lệ chung."),
    h("Check the controller before troubleshooting",
      "Kiểm bộ điều khiển trước khi tìm lỗi"),
    p("ECS can also manage blue/green, canary and linear releases itself. If the service uses the ECS controller, look for service revisions and weighted listener rules. The service configuration now places the payment smoke test at <code>POST_TEST_TRAFFIC_SHIFT</code>. The Lambda function returns JSON with <code>hookStatus</code> set to <code>SUCCEEDED</code>, <code>FAILED</code> or <code>IN_PROGRESS</code>. That last answer lets ECS call it again, without the CodeDeploy reporting API.",
      "ECS cũng có thể tự quản lý blue/green, canary và tuyến tính. Nếu service dùng bộ điều khiển ECS, bạn tìm bản sửa đổi dịch vụ và luật listener có trọng số. Lúc này cấu hình service đặt phép thử nhanh thanh toán ở <code>POST_TEST_TRAFFIC_SHIFT</code>. Hàm Lambda trả JSON có <code>hookStatus</code> bằng <code>SUCCEEDED</code>, <code>FAILED</code> hoặc <code>IN_PROGRESS</code>. Với kết quả cuối, ECS có thể gọi lại hàm mà không cần API báo kết quả của CodeDeploy."),
    p("At each canary or linear step, ECS can invoke <code>PRE_PRODUCTION_TRAFFIC_SHIFT</code> and <code>PRODUCTION_TRAFFIC_SHIFT</code> again. Give each test a way to recognize a repeated request so a retry won’t create another payment. If the team needs a person to approve the next step, use a pause hook and resume with <code>ContinueServiceDeployment</code>.",
      "Ở mỗi bước canary hoặc tuyến tính, ECS gọi lại <code>PRE_PRODUCTION_TRAFFIC_SHIFT</code> và <code>PRODUCTION_TRAFFIC_SHIFT</code>. Bạn cho phép thử nhận ra yêu cầu lặp để lần gọi lại không tạo thêm giao dịch. Nếu đội cần người duyệt trước khi đi tiếp, bạn dùng hook tạm dừng rồi cho chạy tiếp bằng <code>ContinueServiceDeployment</code>."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Draw the two routes and mark the last check before production traffic moves. Then label the three versions or names a receipt caller might use.", "Vẽ hai đường và đánh dấu kiểm tra cuối trước khi chuyển tải sản xuất. Sau đó ghi ba loại phiên bản hoặc tên mà bên gọi hàm biên nhận có thể dùng."],
    ["Run the model in Node. Assume 100 requests each minute and a fault detected just before the switch at minute five. Count the requests exposed and repeat with the fault detected at minute six.", "Chạy mô hình bằng Node. Giả sử mỗi phút có 100 yêu cầu, phát hiện lỗi ngay trước khi chuyển ở phút thứ năm. Đếm yêu cầu chịu ảnh hưởng rồi thử lại với lỗi phát hiện ở phút thứ sáu."],
  ],
  giai: [
    chay(`for (const detected of [5, 6]) {
  let exposed = 0;
  for (let minute = 0; minute < detected; minute++) {
    exposed += minute < 5 ? 10 : 100;
  }
  console.log("minute", detected, "green requests", exposed);
}`, `minute 5 green requests 50
minute 6 green requests 150`),
    p("The first five minutes expose fifty requests. Waiting another minute adds a full hundred. These are model counts, since a weighted alias distributes requests probabilistically. BeforeAllowTraffic is the final pre-shift hook, and the receipt caller should use prod rather than the draft or a fixed version.",
      "Năm phút đầu có năm mươi yêu cầu gặp bản mới. Chờ thêm một phút thì thêm trọn một trăm. Đây là số mô phỏng vì bí danh có trọng số chia yêu cầu theo xác suất. BeforeAllowTraffic là hook cuối trước khi chuyển, còn bên gọi hàm biên nhận nên dùng prod thay vì bản nháp hay bản cố định."),
  ],
  tuKiem: [
    [["Why keep the test listener private?", "Vì sao giới hạn listener thử?"],
      ["It reaches code that has yet to pass the checks. Restricting callers prevents customers from accidentally using that route.", "Nó dẫn tới mã chưa qua kiểm tra. Giới hạn bên gọi giúp khách không vô tình đi vào đường ấy."]],
    [["Does returning successfully complete a CodeDeploy check?", "Hàm trả về thành công là xong bước kiểm CodeDeploy chưa?"],
      ["The hook must report its status through the API. Otherwise the deployment can wait until timeout.", "Hook phải báo trạng thái qua API. Nếu thiếu, lượt triển khai có thể chờ tới hết hạn."]],
    [["Why reject a stale CurrentVersion?", "Sao từ chối CurrentVersion lỗi thời?"],
      ["The alias may have moved since the manifest was written. Check its actual version before changing the weights.", "Bí danh có thể đã đổi từ lúc viết bản mô tả. Bạn kiểm phiên bản thực tế trước khi đổi trọng số."]],
    [["What happens when blue is removed immediately?", "Xoá blue ngay thì sao?"],
      ["An error discovered later may require provisioning replacement tasks. That adds recovery time even with the old image available.", "Lỗi phát hiện muộn có thể buộc đội tạo lại task. Việc ấy kéo dài thời gian phục hồi dù còn ảnh cũ."]],
  ],
  phongVan: [
    [["How would you test green safely?", "Em thử green an toàn thế nào?"],
      ["“I’d restrict the test listener to the test runner and exercise a synthetic payment. I’d confirm the result came from the new revision before letting production traffic move.”", "“Em giới hạn listener thử cho trình kiểm thử rồi chạy thanh toán giả. Em xác nhận kết quả đến từ bản mới trước khi cho chuyển tải sản xuất.”"]],
    [["How do you tell who owns the shift?", "Em biết bên nào điều khiển chuyển tải bằng cách nào?"],
      ["“I’d inspect the ECS service controller first. If it uses CodeDeploy I’d follow the deployment and hook reports. For native ECS I’d inspect the service revision and hook return values.”", "“Em xem bộ điều khiển service ECS trước. Nếu dùng CodeDeploy, em lần theo lượt triển khai và báo cáo hook. Với ECS gốc, em kiểm bản sửa đổi service và giá trị hook trả về.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-2-4-chien-luoc", "Choose a release strategy", "Chọn chiến lược phát hành"),
  lien: [
    link("cloud-aws", "aws-12-2-deploy-ecs", "Cloud AWS · ECS deployments", "Cloud AWS · Triển khai ECS"),
    link("cloud-aws", "aws-8-1-lambda", "Cloud AWS · Lambda", "Cloud AWS · Lambda"),
  ],
});
