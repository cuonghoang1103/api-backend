import { bai, p, h, loi, soDo, mau, chay, link } from './_chung.mjs';

export default bai({
  lead: ["LabFlow moves payments to containers on Fargate and sends receipts through a Lambda function. The engineer who used to log into EC2 to check each release now needs a way to try a payment before the first customer sees it. You’ll trace both routes, identify the point at which a test can stop the release and decide how much traffic to risk.", "LabFlow chuyển thanh toán sang container trên Fargate, còn hàm Lambda lo gửi biên nhận. Kỹ sư trước đây đăng nhập EC2 để kiểm từng bản giờ cần cách thử thanh toán trước khi khách đầu tiên gặp bản mới. Bạn sẽ lần theo cả hai đường đi, tìm điểm kiểm thử có thể chặn phát hành và quyết định nên mạo hiểm với bao nhiêu lưu lượng."],
  noiDung: [
    h("Two bridges for the same journey",
      "Hai cây cầu cho cùng hành trình"),
    p("On Amazon ECS, a task definition describes the image, memory and network settings. A task is a running copy of that definition. The service maintains the desired number of tasks. An Application Load Balancer (ALB) accepts requests through a listener and routes them to healthy tasks registered in a target group.",
      "Trên Amazon ECS, bản định nghĩa tác vụ (task definition) mô tả ảnh, bộ nhớ và cấu hình mạng. Task là một bản đang chạy theo định nghĩa ấy. Service giữ số task mong muốn. Bộ cân bằng tải ứng dụng (ALB) nhận yêu cầu qua bộ lắng nghe (listener) rồi đưa tới task khoẻ đã đăng ký trong nhóm đích (target group)."),
    p("Imagine building a second bridge beside the first. In a blue/green deployment, blue is the working route and green is the replacement. With CodeDeploy, ECS creates a replacement task set and registers it in the second target group. The production listener still sends customers to blue while an optional test listener gives the team a way to reach green.",
      "Bạn hình dung xây cầu thứ hai cạnh cầu đang dùng. Khi triển khai blue/green, blue là đường đang phục vụ, green là đường thay thế. Với CodeDeploy, ECS tạo tập task thay thế rồi đăng ký vào nhóm đích thứ hai. Listener sản xuất vẫn đưa khách tới blue, còn listener thử nghiệm tuỳ chọn cho đội đường vào green."),
    soDo("A[Production listener] --> B[Blue targets]\n  C[Test listener] --> D[Green targets]\n  A --> E[Switch after checks]\n  E --> D",
      "A[Listener sản xuất] --> B[Nhóm blue]\n  C[Listener thử nghiệm] --> D[Nhóm green]\n  A --> E[Chuyển sau kiểm tra]\n  E --> D"),
    p("The arrows show two moments. Initially only the test route points to green. Once the checks pass, CodeDeploy changes production routing according to the chosen schedule. The groups can exchange roles at the next release, so identify blue by the current traffic rather than by a permanent name.",
      "Các mũi tên thể hiện hai thời điểm. Ban đầu chỉ đường thử trỏ tới green. Khi kiểm tra đạt, CodeDeploy đổi định tuyến sản xuất theo lịch đã chọn. Hai nhóm có thể đổi vai ở lần sau, nên bạn nhận diện blue bằng lưu lượng hiện tại thay vì tên cố định."),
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
    p("Both files start with format version 0.0. Resources names the deployment target. In the ECS file, TargetService identifies the service resource type and Properties selects the new task definition. LoadBalancerInfo names the container and its listening port. Hooks connects the test event to the function that exercises payments.",
      "Cả hai tệp mở đầu bằng phiên bản định dạng 0.0. Resources nêu đích triển khai. Trong tệp ECS, TargetService xác định tài nguyên dịch vụ và Properties chọn task definition mới. LoadBalancerInfo nêu tên container và cổng lắng nghe. Hooks nối sự kiện thử với hàm kiểm thanh toán."),
    p("For the receipt function, $LATEST is the working draft. Publishing creates a numbered version with fixed code and version-specific configuration. An alias is a stable name that callers can use while the team changes the version behind it. A weighted alias can divide invocations between two published versions.",
      "Với hàm gửi biên nhận, $LATEST là bản nháp đang sửa. Xuất bản tạo phiên bản đánh số với mã và cấu hình riêng của phiên bản được cố định. Bí danh (alias) là tên ổn định để bên gọi dùng khi đội đổi phiên bản phía sau. Bí danh có trọng số chia lượt gọi giữa hai bản đã xuất bản."),
    p("In the second file, Name selects the function and Alias selects prod. CurrentVersion must agree with the alias before the shift. TargetVersion is the destination. The two hooks bracket production traffic. Check the callers too, because an integration that invokes the draft directly bypasses the alias and its safeguards.",
      "Trong tệp thứ hai, Name chọn hàm và Alias chọn prod. CurrentVersion phải khớp bí danh trước khi chuyển. TargetVersion là đích mới. Hai hook nằm trước và sau chuyển tải sản xuất. Bạn kiểm cả bên gọi vì tích hợp gọi thẳng bản nháp sẽ đi vòng qua bí danh và lớp bảo vệ ấy."),
    h("How quickly should traffic move?",
      "Chuyển tải nhanh tới đâu?"),
    p("A canary release gives a small share to the new version first. With Canary10Percent5Minutes, the first ten percent gets five minutes of observation before the remaining ninety percent moves. A linear schedule adds an equal share at each interval. AllAtOnce moves everything in one step. With CodeDeploy and a Network Load Balancer, the ECS choice is limited to AllAtOnce.",
      "Phát hành thăm dò (canary) giao một phần nhỏ cho bản mới trước. Với Canary10Percent5Minutes, mười phần trăm đầu được theo dõi năm phút rồi mới chuyển nốt chín mươi phần trăm. Lịch tuyến tính (linear) tăng đều sau mỗi khoảng thời gian. AllAtOnce chuyển hết một lần. Khi dùng CodeDeploy với Network Load Balancer, ECS chỉ có lựa chọn AllAtOnce."),
    loi("The team chooses a five-minute canary because it expects a ten-minute error alarm to protect customers. The remaining traffic can move before that alarm fires. Match the observation window to the time it takes to collect enough requests, evaluate the alarm and act on it.",
      "Đội chọn thăm dò năm phút vì nghĩ cảnh báo lỗi sau mười phút sẽ bảo vệ khách. Phần tải còn lại có thể chuyển hết trước khi cảnh báo kêu. Đội chọn cửa sổ quan sát đủ để thu thập yêu cầu, đánh giá cảnh báo và phản ứng."),
    p("Protect the test listener with network restrictions and give the check function only the permissions it needs. A false success report could let an unsafe release through. Pin the container image by digest and restrict who can change the function or report a result.",
      "Đội giới hạn mạng được vào listener thử và chỉ cấp quyền cần thiết cho hàm kiểm tra. Báo thành công sai có thể cho bản nguy hiểm đi qua. Đội ghim ảnh container theo digest và giới hạn người được sửa hàm hoặc báo kết quả."),
    p("For example, CodeDeploy offers the ECS configuration ECSLinear10PercentEvery1Minutes. The first step sends ten percent to green, and each subsequent minute adds another ten percentage points. At the fifth step half the traffic has moved. Watch the error rate for green separately because a healthy blue fleet can hide an unhealthy replacement in the aggregate.",
      "Ví dụ CodeDeploy có cấu hình ECSLinear10PercentEvery1Minutes cho ECS. Bước đầu đưa mười phần trăm sang green, mỗi phút sau tăng thêm mười điểm phần trăm. Ở bước thứ năm, một nửa lưu lượng đã chuyển. Đội theo dõi tỷ lệ lỗi riêng của green vì dàn blue khoẻ có thể che lỗi của bản thay thế trong số liệu gộp."),
    h("Check the controller before troubleshooting",
      "Kiểm bộ điều khiển trước khi tìm lỗi"),
    p("ECS can also manage blue/green, canary and linear releases itself. With the ECS deployment controller, look for service revisions and weighted listener rules rather than CodeDeploy task sets. Hooks belong to the service configuration. A Lambda hook returns its status directly and can be called again after IN_PROGRESS. The CodeDeploy reporting API belongs to the earlier design.",
      "ECS cũng có thể tự quản lý phát hành blue/green, canary và tuyến tính. Với bộ điều khiển ECS, bạn tìm bản sửa đổi dịch vụ và luật listener có trọng số thay cho tập task CodeDeploy. Hook nằm trong cấu hình service. Hook Lambda trả trạng thái trực tiếp và có thể được gọi lại sau IN_PROGRESS. API báo kết quả CodeDeploy thuộc thiết kế phía trên."),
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
