import { bai, p, h, loi, soDo, mau, chay, link } from './_chung.mjs';

export default bai({
  lead: ["At eleven, the LabFlow team starts an update on eight servers. The fifth loses its network connection. The release log says four machines are ready, but the operator can’t tell whether the fifth stopped serving requests. By two, two more machines have joined with last month’s software. You’ll build a deployment plan that identifies each target, takes it out of rotation and checks the new version before letting it serve customers.", "Mười một giờ, đội LabFlow bắt đầu cập nhật tám máy chủ. Máy thứ năm mất kết nối mạng. Nhật ký báo bốn máy đã sẵn sàng, nhưng người trực chưa biết máy thứ năm đã ngừng phục vụ chưa. Đến hai giờ, hai máy mới gia nhập với phần mềm tháng trước. Bạn sẽ lập kế hoạch nhận diện từng máy đích, rút máy khỏi vòng phục vụ rồi kiểm bản mới trước khi đón khách trở lại."],
  noiDung: [
    h("The branch calls headquarters",
      "Chi nhánh gọi về trụ sở"),
    p("A loop over SSH can leave the fleet in a mixed state when a connection drops. AWS CodeDeploy works more like a chain of shops. Headquarters issues a plan, and each branch has a local worker, the CodeDeploy agent, which checks for instructions over outbound HTTPS. It can fetch the approved bundle from S3 without an inbound SSH connection.",
      "Vòng lặp SSH có thể để cả dàn máy chạy lẫn nhiều bản khi đứt kết nối. AWS CodeDeploy hoạt động giống chuỗi cửa hàng. Trụ sở giao kế hoạch, mỗi chi nhánh có tác tử tại chỗ (CodeDeploy agent) hỏi việc qua HTTPS chiều ra. Tác tử lấy gói đã duyệt từ S3 mà không cần kết nối SSH chiều vào."),
    p("Install the agent in the machine image, at startup through user data or with Systems Manager. Test that it starts on a freshly launched instance. A private subnet needs a working route to the required service endpoints, including the place where the package lives. If a deployment stays pending, check the agent and connectivity before editing the application.",
      "Đội cài tác tử trong ảnh máy, khi khởi động qua user data hoặc bằng Systems Manager. Bạn thử xem tác tử có chạy trên máy vừa bật không. Subnet riêng cần đường tới các điểm cuối dịch vụ cần thiết, kể cả nơi chứa gói. Nếu lượt triển khai cứ chờ, kiểm tra tác tử và kết nối trước khi sửa ứng dụng."),
    p("There are two sets of credentials. The service role lets CodeDeploy discover targets and work with scaling and load balancing. An instance profile attaches a role to each EC2 machine. That role needs access to the bundle and, for a customer managed encryption key, permission to decrypt it. Giving the service role more S3 permissions won’t fix a denied download by the machine.",
      "Có hai bộ quyền. Vai trò dịch vụ (service role) giúp CodeDeploy tìm đích, làm việc với hệ thống co giãn và cân bằng tải. Hồ sơ máy (instance profile) gắn một role lên từng máy EC2. Role ấy cần đọc được gói và có quyền giải mã nếu dùng khoá tự quản. Cấp thêm quyền S3 cho role dịch vụ không sửa được lỗi máy bị từ chối tải."),
    h("Who belongs in production?",
      "Máy nào thuộc nhóm sản xuất?"),
    p("A CodeDeploy application can contain a deployment group for staging and another for production. Each group defines targets and delivery settings. For a fixed fleet, select machines by tags. Put Role=web and Role=api in one tag group and Environment=prod in another. Either role qualifies, but the environment must also match.",
      "Một ứng dụng CodeDeploy có thể chứa nhóm triển khai (deployment group) cho staging và nhóm khác cho sản xuất. Mỗi nhóm xác định máy đích và cách giao bản. Với dàn cố định, đội chọn máy theo thẻ. Đặt Role=web và Role=api trong một nhóm thẻ, Environment=prod trong nhóm khác. Một trong hai vai trò đều được nhưng môi trường cũng phải khớp."),
    loi("The team selects by tags alone because new instances inherit the same tags. That makes them eligible for a future deployment, yet a machine launched tonight can still serve an old image. Associate the Auto Scaling group with the deployment group so CodeDeploy can install the group’s successful revision on launch. Test a scale-out before relying on it.",
      "Đội chỉ chọn bằng thẻ vì nghĩ máy mới cũng kế thừa thẻ. Máy ấy đủ điều kiện cho lượt triển khai sau, nhưng máy bật tối nay vẫn có thể phục vụ bằng ảnh cũ. Đội liên kết Auto Scaling group với nhóm triển khai để CodeDeploy cài bản đã thành công của nhóm khi máy khởi động. Bạn thử tăng số máy trước khi dựa vào cơ chế này."),
    p("For an in-place deployment, the team updates the existing machines. With load balancer integration, CodeDeploy can take a machine out of the target group and wait for traffic to drain before stopping it. That gives ongoing requests a chance to finish. The remaining machines must have enough capacity for the workload.",
      "Khi triển khai tại chỗ (in-place), đội cập nhật ngay trên các máy hiện có. Tích hợp bộ cân bằng tải giúp CodeDeploy rút máy khỏi nhóm đích và chờ lưu lượng cũ thoát hết trước khi dừng máy. Yêu cầu đang xử lý có cơ hội hoàn tất. Các máy còn lại phải đủ sức gánh tải."),
    h("Seven events on one machine",
      "Bảy sự kiện trên một máy"),
    p("A lifecycle event is a point in the deployment sequence. A hook attaches your own script to a supported point. Follow one machine through the seven core events below. Traffic blocking and restoration add events around this sequence when the load balancer is involved.",
      "Sự kiện vòng đời (lifecycle event) là một thời điểm trong chuỗi triển khai. Hook gắn kịch bản của bạn vào điểm có hỗ trợ. Bạn lần theo một máy qua bảy sự kiện chính dưới đây. Khi có bộ cân bằng tải, chuỗi này có thêm các bước chặn và mở lại lưu lượng."),
    soDo(" A[ApplicationStop] --> B[DownloadBundle]\n  B --> C[BeforeInstall]\n  C --> D[Install]\n  D --> E[AfterInstall]\n  E --> F[ApplicationStart]\n  F --> G[ValidateService]",
      " A[ApplicationStop] --> B[DownloadBundle]\n  B --> C[BeforeInstall]\n  C --> D[Install]\n  D --> E[AfterInstall]\n  E --> F[ApplicationStart]\n  F --> G[ValidateService]"),
    p("ApplicationStop uses the script from the last successful deployment on that instance. The incoming package hasn’t arrived yet. On a first deployment there is no previous script to run. Next, the agent handles DownloadBundle itself. BeforeInstall can now back up configuration or clear a known temporary directory.",
      "ApplicationStop dùng kịch bản từ lượt thành công gần nhất trên máy ấy. Lúc này gói mới còn chưa tới. Lần triển khai đầu chưa có kịch bản cũ để chạy. Tiếp đó tác tử tự làm DownloadBundle. Đến BeforeInstall, đội có thể sao lưu cấu hình hoặc dọn thư mục tạm đã biết."),
    p("Install copies files according to the delivery manifest. Like DownloadBundle, it accepts no customer script. AfterInstall can prepare settings, ApplicationStart launches the new process and ValidateService tests it. A process that starts successfully can still fail to answer a request, so the last check should exercise a real dependency.",
      "Install chép tệp theo bản mô tả giao hàng. Giống DownloadBundle, bước này không nhận kịch bản của bạn. AfterInstall chuẩn bị cài đặt, ApplicationStart bật tiến trình mới và ValidateService thử dịch vụ. Tiến trình khởi động được vẫn có thể không trả lời yêu cầu, nên bước cuối cần thử cả một thành phần phụ thuộc thật."),
    h("Read the manifest at the root",
      "Đọc bản mô tả ở gốc gói"),
    p("Here is a Linux example for reading only, untested on AWS. Put appspec.yml at the root of the zip beside dist and scripts. The paths below assume the application account and a service supervisor already exist. The supervisor gives that account permission to manage just this service.",
      "Đây là ví dụ Linux để đọc hiểu, chưa chạy trên AWS. Đặt appspec.yml ở gốc tệp zip cạnh dist và scripts. Các đường dẫn dưới đây giả định đã có tài khoản ứng dụng và trình quản lý dịch vụ. Trình quản lý chỉ cho tài khoản ấy điều khiển đúng dịch vụ này."),
    mau("yaml", `version: 0.0
os: linux
files:
  - source: dist
    destination: /opt/labflow
file_exists_behavior: DISALLOW
permissions:
  - object: /opt/labflow/server.js
    owner: labflow
    mode: "640"
hooks:
  ApplicationStop:
    - location: scripts/stop.sh
      timeout: 60
      runas: labflow
  ApplicationStart:
    - location: scripts/start.sh
      timeout: 60
      runas: labflow
  ValidateService:
    - location: scripts/check.sh
      timeout: 30
      runas: labflow`),
    p("The first two lines identify the format and operating system. Under files, source selects the built directory and destination names its home on the machine. The permissions block sets ownership and mode for the named file. Keep configuration and user uploads outside that directory so replacing the application won’t destroy them.",
      "Hai dòng đầu xác định định dạng và hệ điều hành. Trong files, source chọn thư mục đã dựng, destination chỉ nơi đặt trên máy. Khối permissions đặt chủ sở hữu và quyền cho tệp được nêu. Đội giữ cấu hình và tệp người dùng tải lên ngoài thư mục ấy để thay ứng dụng không làm mất chúng."),
    p("For a collision with a file the previous deployment didn’t install, DISALLOW stops the operation, OVERWRITE replaces the file and RETAIN keeps it. LabFlow chooses to stop and investigate. A retained file could silently preserve old behaviour, while overwriting a local configuration could break the next start.",
      "Khi đụng tệp có sẵn do nguồn khác tạo, DISALLOW chặn thao tác, OVERWRITE thay tệp còn RETAIN giữ lại. LabFlow chọn dừng để điều tra. Tệp giữ lại có thể âm thầm duy trì hành vi cũ, còn ghi đè cấu hình tại máy có thể khiến lần khởi động sau hỏng."),
    p("The stop script needs to tolerate a service that has already stopped. The start script should return failure when the supervisor refuses the request. For a readiness check, test a local endpoint that confirms the process can serve a request. A script that prints an error and then exits successfully can let a broken machine pass.",
      "Kịch bản dừng cần xử lý được trường hợp dịch vụ đã dừng. Kịch bản bật phải báo lỗi khi trình quản lý từ chối yêu cầu. Để kiểm sẵn sàng, đội thử điểm cuối nội bộ xác nhận tiến trình phục vụ được yêu cầu. Kịch bản in lỗi rồi thoát thành công có thể cho máy hỏng qua cửa."),
    p("Each hook names a script relative to the bundle root, a timeout in seconds and a local user. The check script should return zero only when the health request succeeds. Give the application account minimal privileges. The Capital One incident is a reminder to require IMDSv2 for instance metadata and limit the machine role to reading the necessary package path.",
      "Mỗi hook nêu đường dẫn kịch bản tính từ gốc gói, hạn chờ theo giây và người dùng trên máy. Kịch bản kiểm chỉ nên trả về 0 khi yêu cầu kiểm sức khoẻ thành công. Đội cấp quyền tối thiểu cho tài khoản ứng dụng. Sự cố Capital One nhắc ta yêu cầu IMDSv2 cho siêu dữ liệu máy và giới hạn role máy ở quyền đọc đúng đường dẫn gói cần thiết."),
    h("How many tills can close?",
      "Có thể đóng bao nhiêu quầy?"),
    p("Think of a supermarket renovating its tills. OneAtATime takes one machine at a time, HalfAtATime can take four out of eight and AllAtOnce can take all eight. With nine machines, HalfAtATime leaves at least five available under normal conditions. The deployment result also depends on how many targets succeed.",
      "Bạn hình dung siêu thị sửa quầy thu ngân. OneAtATime lấy từng máy, HalfAtATime có thể lấy bốn trong tám máy, AllAtOnce có thể lấy cả tám. Với chín máy, HalfAtATime giữ ít nhất năm máy trong điều kiện bình thường. Kết quả lượt triển khai còn phụ thuộc số đích thành công."),
    p("A nonzero exit or timeout fails the hook on that machine. Check the deployment target history, agent log and scripts.log. If the old stop script keeps failing, fixing the incoming script alone won’t help. Only consider ignoring the stop failure after confirming that the old process is safely stopped and won’t compete for resources.",
      "Mã thoát khác 0 hoặc quá hạn làm hook trên máy ấy thất bại. Bạn xem lịch sử máy đích, nhật ký tác tử và scripts.log. Nếu kịch bản dừng cũ cứ lỗi, chỉ sửa kịch bản mới sẽ vô ích. Chỉ cân nhắc bỏ qua lỗi dừng sau khi xác nhận tiến trình cũ đã dừng an toàn và không tranh tài nguyên."),
    p("Automatic rollback can respond to a failed deployment or a configured alarm. CodeDeploy starts another deployment of the last known good revision. A script that deleted data has already done its work, so recovery needs a separate plan for that data.",
      "Tự lùi bản (automatic rollback) có thể phản ứng với lượt triển khai hỏng hoặc cảnh báo đã cấu hình. CodeDeploy bắt đầu lượt khác với bản tốt gần nhất. Kịch bản đã xoá dữ liệu thì việc xoá đã xảy ra, nên đội cần kế hoạch khôi phục riêng cho dữ liệu ấy."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Draw the order for two instances, one new and one previously updated. Mark every point where you could run your own script.", "Vẽ thứ tự trên hai máy, một máy mới và một máy từng cập nhật. Đánh dấu mọi điểm có thể chạy kịch bản riêng."],
    ["Run the model with Node. Predict which machines reach validation and calculate the maximum batch for a healthy fleet of eight and then nine.", "Chạy mô hình bằng Node. Đoán máy nào tới bước kiểm chứng và tính lô lớn nhất cho dàn tám rồi chín máy khoẻ."],
    ["Write a response to a failed health check that keeps the machine out of rotation until you have evidence of recovery.", "Viết cách xử lý kiểm sức khoẻ thất bại, giữ máy ngoài vòng phục vụ tới khi có bằng chứng đã phục hồi."],
  ],
  giai: [
    chay(`const events = ["ApplicationStop", "DownloadBundle", "BeforeInstall", "Install",
  "AfterInstall", "ApplicationStart", "ValidateService"];
for (const [name, failure] of [["new", ""], ["old", "ApplicationStop"], ["test", "ValidateService"]]) {
  const history = [];
  for (const event of events) {
    if (name === "new" && event === "ApplicationStop") continue;
    history.push(event);
    if (event === failure) break;
  }
  console.log(name, history.join(" -> "), failure ? "FAILED" : "OK");
}
for (const size of [8, 9]) console.log(size, "batch", Math.floor(size / 2));`, `new DownloadBundle -> BeforeInstall -> Install -> AfterInstall -> ApplicationStart -> ValidateService OK
old ApplicationStop FAILED
test ApplicationStop -> DownloadBundle -> BeforeInstall -> Install -> AfterInstall -> ApplicationStart -> ValidateService FAILED
8 batch 4
9 batch 4`),
    p("The new instance skips ApplicationStop. The old one stops before downloading, so a failure there leaves the new package untouched. On the third machine, inspect the check output and compare application settings with a healthy peer. Restore traffic only after the application and load balancer checks pass.",
      "Máy mới bỏ qua ApplicationStop. Máy cũ dừng trước khi tải nên lỗi lúc ấy chưa động tới gói mới. Với máy thứ ba, bạn đọc kết quả kiểm rồi so cấu hình ứng dụng với máy khoẻ. Chỉ mở lại lưu lượng khi cả kiểm tra ứng dụng lẫn bộ cân bằng tải đều đạt."),
  ],
  tuKiem: [
    [["Can you attach a script to Install?", "Gắn kịch bản vào Install được không?"],
      ["The agent owns that event. Use BeforeInstall to prepare the destination or AfterInstall to work on copied files.", "Tác tử đảm nhiệm sự kiện đó. Bạn dùng BeforeInstall để chuẩn bị đích hoặc AfterInstall để xử lý tệp vừa chép."]],
    [["Why can the last failure be easy to miss?", "Vì sao dễ bỏ sót lỗi máy cuối?"],
      ["OneAtATime can report success when only the last machine fails. Check individual targets before closing the change.", "OneAtATime có thể báo thành công khi chỉ máy cuối hỏng. Bạn kiểm từng đích trước khi đóng phiếu thay đổi."]],
    [["How much success does AllAtOnce require?", "AllAtOnce cần bao nhiêu máy đạt?"],
      ["One successful target can be enough for deployment success. That makes separate capacity and health checks essential.", "Một máy đạt có thể đủ để lượt triển khai thành công. Vì vậy đội cần kiểm sức khoẻ và năng lực phục vụ riêng."]],
    [["Which role reads the bundle?", "Role nào đọc gói?"],
      ["The instance profile supplies the machine’s role. Check that identity against the object and encryption key policies.", "Hồ sơ máy cung cấp role cho máy. Bạn đối chiếu danh tính ấy với chính sách đối tượng và khoá mã hoá."]],
  ],
  phongVan: [
    [["Why did a new server come up on the old version?", "Sao máy mới lại chạy bản cũ?"],
      ["“I’d compare the launch image with the last deployed revision. Then I’d check whether the scaling group is associated with CodeDeploy and whether the agent actually completed the launch deployment.”", "“Em so ảnh khởi động với bản triển khai gần nhất. Sau đó em kiểm nhóm co giãn đã liên kết CodeDeploy chưa và tác tử có hoàn tất triển khai khi bật máy không.”"]],
    [["Would you choose HalfAtATime for eight servers?", "Em chọn HalfAtATime cho tám máy chứ?"],
      ["“I’d check whether four can carry peak traffic first. If the load test says we need six, I’d choose a smaller batch and watch the error rate while each machine rejoins.”", "“Em kiểm xem bốn máy có gánh được giờ cao điểm không. Nếu thử tải cho thấy cần sáu máy, em chọn lô nhỏ hơn và theo dõi tỷ lệ lỗi khi từng máy trở lại.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-2-3-codedeploy-ecs-lambda", "Shift traffic to containers and functions", "Chuyển lưu lượng sang container và hàm"),
  lien: [
    link("cloud-aws", "aws-3-3-security-group", "Cloud AWS · Security groups", "Cloud AWS · Nhóm bảo mật"),
    link("github-actions", "ga-9-3-rollback", "GitHub Actions · Rollback", "GitHub Actions · Lùi bản"),
  ],
});
