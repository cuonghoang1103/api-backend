import { bai, h, p, loi, mau, chay, link, soDo } from "./_chung.mjs";

export default bai({
lead: ["LabFlow launches an EC2 web server. The stack reports CREATE_COMPLETE, yet the first customers see a 502 response. The machine started while nginx was still installing. You’ll make CloudFormation wait for evidence of readiness, trace a missing signal and decide when to update a running machine or replace it.", "LabFlow bật máy web EC2. Stack báo CREATE_COMPLETE nhưng khách đầu tiên gặp lỗi 502. Máy đã khởi động trong khi nginx còn đang cài. Bạn sẽ buộc CloudFormation chờ bằng chứng máy sẵn sàng, lần dấu tín hiệu mất và quyết định khi nào cập nhật tại chỗ hay thay máy."],
  noiDung: [
    h("The first morning on the job", "Buổi sáng đầu tiên đi làm"),
    p("User data is like a note on a new employee’s desk. On a typical Linux image, cloud-init runs the supplied shell script as root on the first boot. Base64 encodes the input for transport. If the third command fails, the instance can still be running and CloudFormation may have no evidence of the failure.",
      "User data giống tờ giấy trên bàn nhân viên mới. Với ảnh Linux thông thường, cloud-init chạy kịch bản vỏ bằng quyền root lúc khởi động đầu tiên. Base64 mã hoá định dạng đầu vào để truyền. Nếu lệnh thứ ba lỗi, máy vẫn có thể chạy và CloudFormation chưa có bằng chứng lỗi."),
    p("Changing user data on an EBS-backed instance can stop and restart the machine. A normal first-boot script will not automatically repeat on that restart. For a fleet, put the new instructions in a launch template and roll out replacement instances. Keep load balancer health checks in place because stack completion and traffic routing are separate decisions.",
      "Đổi user data trên máy dùng ổ EBS có thể khiến máy dừng rồi bật lại. Kịch bản chạy lần đầu thường không tự lặp khi bật lại. Với cả đàn máy, bạn đưa chỉ dẫn mới vào launch template rồi thay máy cuốn chiếu. Vẫn cần kiểm tra sức khoẻ ở bộ cân bằng tải vì hoàn tất stack và định tuyến khách là hai quyết định riêng."),
    h("A standard room layout", "Bản thiết kế phòng tiêu chuẩn"),
    p("Instead of maintaining hundreds of shell lines, describe the room in AWS::CloudFormation::Init metadata. The cfn-init helper reads that description. Within a configuration it processes packages, groups, users, sources, files, commands and services in that order. Commands run in alphabetical order by key, so use deliberate names for sequential tasks.",
      "Thay vì bảo trì hàng trăm dòng lệnh vỏ, bạn mô tả phòng trong metadata AWS::CloudFormation::Init. Công cụ cfn-init đọc mô tả ấy. Trong một cấu hình, nó xử lý lần lượt gói, nhóm, người dùng, nguồn, tệp, lệnh và dịch vụ. Các lệnh chạy theo thứ tự chữ cái của khoá nên cần đặt tên có chủ ý cho việc nối tiếp."),
    p("A configSet groups configurations into stages. For example, install the web server before writing the home page. Sources can unpack archives, and AWS::CloudFormation::Authentication can connect a private download to an instance role. Check that the image has the helper scripts, the package manager and a compatible service manager before choosing the commands.",
      "ConfigSet gom cấu hình thành các chặng. Ví dụ, đội cài máy chủ web trước khi ghi trang chủ. Sources có thể giải nén gói, còn AWS::CloudFormation::Authentication nối việc tải riêng với vai trò máy. Trước khi chọn lệnh, bạn kiểm ảnh có bộ công cụ hỗ trợ, trình quản lý gói và trình quản lý dịch vụ tương thích."),
    p("This excerpt is for reading only and has not been deployed. Running EC2, disks and network endpoints can incur charges. For a real lab, remove the test stack and check for retained disks and endpoints even after a failed creation. Assume a compatible image with yum, systemd, nginx available in its repositories and the helpers at the displayed paths.",
      "Đoạn trích chỉ để đọc hiểu, chưa triển khai. EC2, ổ đĩa và điểm cuối mạng có thể phát sinh phí. Nếu thử thật, bạn xoá stack thử và kiểm ổ đĩa cùng điểm cuối còn lại kể cả sau khi tạo lỗi. Giả định ảnh tương thích có yum, systemd, kho gói chứa nginx và công cụ ở đường dẫn minh hoạ."),
    mau("yaml", `WebServer:
  Type: AWS::EC2::Instance
  CreationPolicy:
    ResourceSignal:
      Count: 1
      Timeout: PT10M
  Metadata:
    AWS::CloudFormation::Init:
      configSets:
        default: [install, configure]
      install:
        packages:
          yum:
            nginx: []
      configure:
        files:
          /usr/share/nginx/html/index.html:
            content: LabFlow ready
            mode: '000644'
            owner: root
            group: root
        services:
          systemd:
            nginx:
              enabled: true
              ensureRunning: true
  Properties:
    ImageId: !Ref WebImage
    InstanceType: !Ref WebSize
    UserData:
      Fn::Base64: !Sub |
        #!/bin/bash
        /opt/aws/bin/cfn-init -v --stack \${AWS::StackName} --resource WebServer --region \${AWS::Region} -c default
        result=$?
        if [ "$result" -eq 0 ]; then
          curl -fsS http://localhost/ | grep -q 'LabFlow ready'
          result=$?
        fi
        /opt/aws/bin/cfn-signal -e "$result" --stack \${AWS::StackName} --resource WebServer --region \${AWS::Region}`),
    p("WebServer declares one instance. CreationPolicy requires one signal within the example’s ten-minute window. The default sequence installs nginx using yum, then creates a readable page owned by root. The service settings enable nginx at startup and request that it be running now. The image and size come from parameters declared elsewhere.",
      "WebServer khai báo một máy. CreationPolicy yêu cầu một tín hiệu trong cửa sổ mười phút của ví dụ. Trình tự default cài nginx bằng yum rồi tạo trang có thể đọc do root sở hữu. Cấu hình dịch vụ bật nginx lúc khởi động và yêu cầu chạy ngay. Ảnh và cỡ máy lấy từ tham số khai báo ở nơi khác."),
    p("The shell script substitutes stack and region before encoding. The first helper selects WebServer and the default stages. Save its exit status immediately. Only after successful setup does the script check the local response for the expected page. The last helper sends the resulting status, with zero indicating success. A real application might also need to check its database connection.",
      "Kịch bản thay tên stack và vùng trước khi mã hoá. Công cụ đầu chọn WebServer và các chặng default. Bạn lưu mã thoát ngay. Chỉ khi thiết lập thành công, kịch bản mới kiểm phản hồi cục bộ có đúng trang mong đợi. Công cụ cuối gửi mã kết quả, số không biểu thị thành công. Ứng dụng thật có thể cần kiểm thêm kết nối cơ sở dữ liệu."),
    loi("A developer adds set -e because stopping at the first error seems safer. A failed cfn-init now exits the shell before cfn-signal runs. The stack waits for a timeout instead of receiving an immediate failure. Capture the result explicitly and make sure the reporting branch runs even on failure.", "Lập trình viên thêm set -e vì nghĩ dừng ngay khi lỗi sẽ an toàn hơn. Giờ cfn-init lỗi thì vỏ thoát trước cfn-signal. Stack chờ hết giờ thay vì nhận lỗi ngay. Bạn lưu kết quả rõ ràng và bảo đảm nhánh báo cáo vẫn chạy khi lỗi."),
    soDo("A[Instance starts]\\n  A --> B[Install and configure]\\n  B --> C[Check the page]\\n  C --> D[Signal result]\\n  D --> E[Stack decision]", "A[Máy khởi động]\\n  A --> B[Cài và cấu hình]\\n  B --> C[Kiểm trang]\\n  C --> D[Báo kết quả]\\n  D --> E[Stack quyết định]"),
    p("A local page check proves that the web process can answer on the instance. It says little about the path through the load balancer. Compare its target health reason with the instance logs before blaming the application. A successful startup signal can coexist with a failed external health check.",
      "Kiểm trang cục bộ chứng minh tiến trình web trả lời được trên máy. Đường qua bộ cân bằng tải còn cần kiểm riêng. Bạn đối chiếu lý do đích bị đánh dấu lỗi với log máy trước khi kết luận ứng dụng hỏng. Tín hiệu khởi động thành công vẫn có thể đi cùng lỗi kiểm tra từ bên ngoài."),
    h("A bell in the kitchen", "Chuông báo trong bếp"),
    p("A waiter needs the kitchen bell before carrying a dish out. CreationPolicy tells CloudFormation how many successful signals to expect when creating the resource. For an Auto Scaling group, also configure an update policy if a rolling replacement must wait for the new machines. Creation alone does not cover later batches.",
      "Phục vụ cần nghe chuông bếp trước khi mang món ra. CreationPolicy cho CloudFormation biết cần bao nhiêu tín hiệu thành công khi tạo tài nguyên. Với nhóm Auto Scaling, bạn đặt thêm chính sách cập nhật nếu muốn thay cuốn chiếu có chờ máy mới. Chính sách tạo không bao phủ các đợt sau."),
    mau("yaml", `CreationPolicy:
  ResourceSignal:
    Count: 2
    Timeout: PT15M
UpdatePolicy:
  AutoScalingRollingUpdate:
    MaxBatchSize: 1
    MinInstancesInService: 1
    WaitOnResourceSignals: true
    PauseTime: PT15M`),
    p("This group excerpt expects two signals at creation within fifteen minutes. During an update it replaces one instance per batch and aims to keep one in service. WaitOnResourceSignals makes PauseTime a waiting limit for the batch. Check the desired capacity and health checks independently. One surviving instance may still be too small for peak traffic.",
      "Đoạn nhóm này chờ hai tín hiệu lúc tạo trong mười lăm phút. Khi cập nhật, mỗi đợt thay một máy và cố giữ một máy phục vụ. WaitOnResourceSignals biến PauseTime thành hạn chờ của đợt. Bạn kiểm riêng số máy mong muốn và kiểm tra sức khoẻ. Một máy còn phục vụ có thể quá nhỏ cho giờ cao điểm."),
    p("For an external task, a WaitCondition can wait on a signed destination supplied by a WaitConditionHandle. Set the handle, count and timeout in seconds, and use DependsOn when the wait must follow another resource. Use fresh logical identifiers for both resources for a new wait so old signals cannot satisfy it. Prefer CreationPolicy for supported EC2 and Auto Scaling cases.",
      "Với việc bên ngoài, WaitCondition có thể chờ ở đích có chữ ký do WaitConditionHandle cấp. Bạn đặt handle, số tín hiệu và hạn chờ tính bằng giây, dùng DependsOn khi cần chờ sau tài nguyên khác. Lượt chờ mới cần mã logic mới cho cả hai để tín hiệu cũ không được tính. Với EC2 và Auto Scaling có hỗ trợ, ưu tiên CreationPolicy."),
    h("When a running server needs new settings", "Khi máy đang chạy cần cấu hình mới"),
    p("The cfn-hup daemon periodically checks resource metadata like a guard reading a noticeboard. Its main configuration specifies the stack, region and polling interval. A hook is an action triggered by a matching change. Here the hook reruns the default stages, so each operation should be safe to repeat.",
      "Tiến trình nền cfn-hup kiểm metadata định kỳ như bảo vệ đọc bảng thông báo. Cấu hình chính ghi stack, vùng và chu kỳ kiểm. Móc nối (hook) là hành động kích hoạt khi có thay đổi phù hợp. Ở đây móc chạy lại các chặng default nên từng thao tác cần an toàn khi lặp."),
    mau("ini", `# /etc/cfn/cfn-hup.conf
[main]
stack=STACK_NAME
region=REGION
interval=15

# /etc/cfn/hooks.d/cfn-auto-reloader.conf
[reload]
triggers=post.update
path=Resources.WebServer.Metadata.AWS::CloudFormation::Init
action=/opt/aws/bin/cfn-init --stack STACK_NAME --resource WebServer --region REGION -c default
runas=root`),
    p("Substitute the placeholders when writing the two files. The first polls every fifteen minutes in this example. The second watches the named metadata path after updates and runs the action as root. Restrict file access, enable the daemon and explicitly reload nginx when a changed configuration requires it. Polling is not a readiness guarantee.",
      "Bạn thay giá trị giữ chỗ khi ghi hai tệp. Tệp đầu kiểm mỗi mười lăm phút trong ví dụ. Tệp sau theo dõi đường dẫn metadata sau cập nhật và chạy lệnh bằng root. Đội giới hạn quyền tệp, bật tiến trình và nạp lại nginx khi cấu hình mới yêu cầu. Kiểm định kỳ không đảm bảo máy sẵn sàng."),
    h("Where did the signal go?", "Tín hiệu mất ở đâu?"),
    p("Read cloud-init-output.log for startup output, cfn-init.log for the stages, cfn-init-cmd.log for command details and cfn-hup.log for hooks. Check the helper installation and logical name. A private subnet needs a route to CloudFormation through suitable egress or an interface endpoint, plus access to package sources. Preserve a failed instance for diagnosis only in a controlled lab and clean it up afterwards.",
      "Bạn đọc cloud-init-output.log để xem đầu ra khởi động, cfn-init.log cho các chặng, cfn-init-cmd.log cho lệnh và cfn-hup.log cho móc nối. Kiểm công cụ đã cài và tên logic. Subnet riêng cần đường tới CloudFormation qua lối ra phù hợp hoặc điểm cuối giao diện, cùng đường tới nguồn gói. Chỉ giữ máy lỗi để chẩn đoán trong lab kiểm soát rồi dọn sau."),
    p("For faster scaling, prepare a tested golden image with EC2 Image Builder or Packer and leave only environment settings for startup. Container workloads on ECS or EKS can package the application separately. The Capital One incident illustrates why metadata access matters. Require IMDSv2, fetch secrets through a limited role and keep credentials and signed handles out of scripts and logs.",
      "Muốn co giãn nhanh, đội chuẩn bị ảnh chuẩn (golden image) đã thử bằng EC2 Image Builder hoặc Packer rồi chỉ nạp cấu hình môi trường khi khởi động. Ứng dụng container trên ECS hay EKS có thể đóng gói riêng. Sự cố Capital One cho thấy tầm quan trọng của quyền truy cập metadata. Đội yêu cầu IMDSv2, lấy bí mật qua vai trò giới hạn và tránh đưa thông tin đăng nhập hay handle có chữ ký vào mã và log."),
  ],
  may: true, phut: 30,
  viec: [
    ["Trace the YAML for a failed package install and for a successful install with a broken page. Record the status sent in each case and the log you would read first.","Lần theo YAML khi cài gói lỗi và khi cài thành công nhưng trang lỗi. Ghi trạng thái gửi trong từng trường hợp và log cần đọc đầu tiên."],
    ["Run node signals.js twice. Explain why duplicate success messages cannot satisfy the group. Then change the required count and compare the outcomes.","Chạy node signals.js hai lần. Giải thích vì sao tín hiệu thành công trùng không đủ cho nhóm. Sau đó đổi số tín hiệu cần rồi so kết quả."],
  ],
  giai: [
    p("If the package installation fails, the script preserves the nonzero exit code from cfn-init and skips the page check. Start with cfn-init.log to locate the failed stage. If installation succeeds but the expected text is absent, grep returns a failure and that status goes to cfn-signal. Start with cloud-init-output.log and compare the served page with the file written by the helper.",
      "Nếu cài gói lỗi, kịch bản giữ mã thoát khác không của cfn-init và bỏ qua kiểm trang. Bạn đọc cfn-init.log trước để tìm chặng lỗi. Nếu cài thành công nhưng thiếu nội dung mong đợi, grep trả lỗi và mã đó được đưa tới cfn-signal. Bạn đọc cloud-init-output.log trước rồi so trang đang phục vụ với tệp công cụ đã ghi."),
    p("This local model expects three distinct machines. A failure signal ends the attempt, while a missing signal leaves the group waiting until the deadline. The model uses a fixed list of observations and does not launch any machines.",
      "Mô hình cục bộ chờ ba máy khác nhau. Tín hiệu lỗi kết thúc lượt thử, còn thiếu tín hiệu khiến nhóm đợi tới hạn. Mô hình dùng danh sách quan sát cố định và không bật máy."),
    chay(`function result(signals) {
  const ready = new Set();
  for (const [machine, status] of signals) {
    if (status !== 0) return "FAILED";
    ready.add(machine);
    if (ready.size === 3) return "READY";
  }
  return "TIMEOUT";
}
const first = [["a", 0], ["b", 0]];
console.log(result([...first, ["c", 0]]));
console.log(result([...first, ["b", 0]]));
console.log(result([...first, ["c", 1]]));`, `READY
TIMEOUT
FAILED`),
    p("The second case has only two distinct successes. The third reports failure explicitly. At a required count of two, this model would finish all three cases before reading the final signal. In the real incident, look for an early shell exit or a network problem before increasing the timeout.",
      "Trường hợp hai chỉ có hai máy báo thành công. Trường hợp ba báo lỗi rõ ràng. Nếu yêu cầu hai tín hiệu, mô hình sẽ kết thúc cả ba trường hợp trước khi đọc tín hiệu cuối. Khi gặp sự cố thật, bạn tìm lỗi thoát vỏ sớm hoặc vấn đề mạng trước khi tăng thời gian chờ."),
  ],
  tuKiem: [
    [["Why can a running machine fail the readiness test?", "Sao máy đang chạy vẫn trượt kiểm tra?"],
      ["Running describes the instance state. The application may still be installing or unable to serve requests.", "Running mô tả trạng thái máy. Ứng dụng có thể còn đang cài hoặc chưa trả lời được yêu cầu."]],
    [["Does changing user data rerun it?", "Đổi user data có chạy lại không?"],
      ["A typical first-boot script runs once. Check the image configuration before relying on a restart.", "Kịch bản khởi động đầu thường chạy một lần. Bạn kiểm cấu hình ảnh trước khi trông đợi lần bật lại."]],
    [["Which setting covers rolling batches?", "Thiết lập nào áp dụng cho từng đợt cuốn chiếu?"],
      ["WaitOnResourceSignals belongs in the rolling update policy. CreationPolicy covers initial creation.", "WaitOnResourceSignals nằm trong chính sách cập nhật cuốn chiếu. CreationPolicy áp dụng lúc tạo đầu tiên."]],
    [["Why use a new wait handle?", "Sao dùng handle chờ mới?"],
      ["A reused handle can carry old signals. Fresh identifiers isolate the next wait.", "Handle dùng lại có thể mang tín hiệu cũ. Mã mới tách riêng lượt chờ tiếp theo."]],
  ],
  phongVan: [
    [["How would you investigate a missing signal?", "Bạn điều tra tín hiệu mất thế nào?"],
      ["I’d check whether the startup script reached cfn-signal. Then I’d verify the resource name and network path to CloudFormation.", "Em kiểm kịch bản có chạy tới cfn-signal không. Sau đó em xác minh tên tài nguyên và đường mạng tới CloudFormation."]],
    [["How do you shorten boot time?", "Bạn rút ngắn khởi động thế nào?"],
      ["I’d bake stable dependencies into a tested image. At launch I’d apply environment settings and signal only after a real readiness check.", "Em đưa phụ thuộc ổn định vào ảnh đã thử. Lúc bật máy em nạp cấu hình môi trường rồi chỉ báo thành công sau khi kiểm sẵn sàng thật."]],
  ],
  tiep: link("aws-devops-pro", "adp-3-7-cdk-sam", "Generate templates with CDK and SAM.", "Sinh mẫu bằng CDK và SAM."),
  lien: [
    link("infrastructure-as-code", "iac-1-1-khai-bao", "Declarative infrastructure", "Hạ tầng khai báo"),
    link("cloud-aws", "aws-4-1-ec2", "Amazon EC2", "Amazon EC2"),
  ],
});
