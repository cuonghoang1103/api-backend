import { bai, h, p, loi, mau, chay, link, soDo } from "./_chung.mjs";

export default bai({
lead: ["LabFlow launches an EC2 web server. The stack reports CREATE_COMPLETE, yet the first customers see a 502 response. The machine started while nginx was still installing. You’ll make CloudFormation wait for evidence of readiness, trace a missing signal and decide when to update a running machine or replace it.", "LabFlow bật máy web EC2. Stack báo CREATE_COMPLETE nhưng khách đầu tiên gặp lỗi 502. Máy đã khởi động trong khi nginx còn đang cài. Bạn sẽ buộc CloudFormation chờ bằng chứng máy sẵn sàng, lần dấu tín hiệu mất và quyết định khi nào cập nhật tại chỗ hay thay máy."],
  noiDung: [
    h("The first morning on the job", "Buổi sáng đầu tiên đi làm"),
    p("On a typical Linux image, <strong>user data</strong> works like a note left on a new employee’s desk. EC2 receives the instructions encoded in Base64, and cloud-init runs the shell script as root on first boot. If the third command fails halfway through the nginx installation, the machine can still reach the running state. How is CloudFormation supposed to know that the web page is missing?",
      "Trên ảnh Linux thông thường, <strong>user data</strong> giống tờ giấy để sẵn trên bàn nhân viên mới. EC2 nhận chỉ dẫn ở dạng Base64 rồi cloud-init chạy kịch bản vỏ bằng quyền root lúc khởi động đầu tiên. Nếu lệnh thứ ba lỗi giữa lúc cài nginx, máy vẫn có thể chuyển sang trạng thái đang chạy. Vậy làm sao CloudFormation biết trang web còn thiếu?"),
    p("You might try fixing the script and restarting the server. On an EBS-backed instance, changing user data can indeed stop and restart the machine, but the usual first-boot script will not run again. For a fleet, put the new instructions in a launch template and roll out replacement instances. Keep the load balancer’s health checks because it decides independently when to send traffic.",
      "Bạn có thể nghĩ cứ sửa kịch bản rồi khởi động lại máy là xong. Trên máy dùng ổ EBS, đổi user data có thể khiến máy dừng rồi bật lại, nhưng kịch bản chạy lần đầu thường không tự chạy lại. Với cả đàn máy, bạn đưa chỉ dẫn mới vào launch template rồi thay máy cuốn chiếu. Bộ cân bằng tải vẫn cần kiểm sức khoẻ riêng vì nó tự quyết định lúc nào đưa khách vào."),
    h("A standard room layout", "Bản thiết kế phòng tiêu chuẩn"),
    p("Instead of putting hundreds of commands on that first-day note, describe the room you want in AWS::CloudFormation::Init metadata. The <strong>cfn-init</strong> helper reads the description and processes packages, groups, users, sources, files, commands and services in that order. If two commands depend on each other, name their keys so the first sorts alphabetically before the second.",
      "Thay vì viết hàng trăm lệnh lên tờ giấy ngày đầu, bạn mô tả căn phòng cần có trong metadata AWS::CloudFormation::Init. Công cụ <strong>cfn-init</strong> đọc mô tả rồi xử lý lần lượt gói, nhóm, người dùng, nguồn, tệp, lệnh và dịch vụ. Nếu hai lệnh phụ thuộc nhau, bạn đặt tên khoá sao cho lệnh cần chạy trước đứng trước theo thứ tự chữ cái."),
    p("LabFlow wants nginx installed before it writes the home page. A <strong>configSet</strong> lets the team name those two stages and specify their order. If the application comes as an archive, Sources can unpack it, and AWS::CloudFormation::Authentication can use the instance role to fetch a private package. Before copying the example, check which package and service managers the image provides.",
      "LabFlow muốn cài nginx trước khi ghi trang chủ. Với <strong>configSet</strong>, đội đặt tên hai chặng ấy rồi chỉ rõ thứ tự. Nếu ứng dụng nằm trong gói nén, Sources có thể giải nén, còn AWS::CloudFormation::Authentication giúp lấy gói riêng qua vai trò của máy. Trước khi chép ví dụ, bạn xem ảnh máy dùng trình quản lý gói và dịch vụ nào."),
    p("This excerpt is for reading only and has not been deployed. EC2, disks and network endpoints can incur charges. For a real test, delete the lab stack and check for leftover disks and endpoints even after a failed creation. Assume an image with yum, systemd and repositories that provide nginx and aws-cfn-bootstrap.",
      "Đoạn trích chỉ để đọc hiểu, chưa triển khai. EC2, ổ đĩa và điểm cuối mạng có thể phát sinh phí. Nếu thử thật, bạn xoá stack thử và kiểm ổ đĩa cùng điểm cuối còn lại kể cả sau khi tạo lỗi. Ví dụ giả định ảnh có yum, systemd và nguồn gói cung cấp nginx cùng aws-cfn-bootstrap."),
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
        yum install -y aws-cfn-bootstrap
        /opt/aws/bin/cfn-init -v --stack \${AWS::StackName} --resource WebServer --region \${AWS::Region} -c default
        result=$?
        if [ "$result" -eq 0 ]; then
          curl -fsS http://localhost/ | grep -q 'LabFlow ready'
          result=$?
        fi
        /opt/aws/bin/cfn-signal -e "$result" --stack \${AWS::StackName} --resource WebServer --region \${AWS::Region}`),
    p("WebServer declares one EC2 instance. CreationPolicy tells CloudFormation to wait for one signal within ten minutes. In Metadata, the default set runs install first, asking yum for nginx, then configure writes the LabFlow page. The mode gives everyone read access while only the owner, root, can write. The two systemd settings enable nginx at boot and start it now. Under Properties, WebImage and WebSize supply the image and instance type.",
      "WebServer khai báo một máy EC2. CreationPolicy yêu cầu CloudFormation chờ một tín hiệu trong mười phút. Trong Metadata, bộ default chạy install trước để cài nginx qua yum, rồi configure ghi trang LabFlow. Quyền tệp cho mọi người đọc nhưng chỉ chủ tệp là root được ghi. Hai thiết lập systemd bật nginx lúc khởi động và yêu cầu chạy ngay. Dưới Properties, WebImage và WebSize cung cấp ảnh và loại máy."),
    p("In UserData, Sub fills in the stack and region before Base64 encodes the script. Bash first installs aws-cfn-bootstrap because minimal or custom images often lack the helpers. Without them, the stack may simply time out. Next cfn-init runs the default stages for WebServer and Bash saves its exit code immediately. On success the script checks for LabFlow ready and saves that result instead. Finally cfn-signal reports the result, with zero meaning success.",
      "Trong UserData, Sub điền tên stack và vùng trước khi Base64 mã hoá kịch bản. Bash cài aws-cfn-bootstrap trước vì ảnh tối giản hoặc tự dựng thường thiếu công cụ, khiến stack chờ đến hết giờ. Tiếp đó cfn-init chạy các chặng default cho WebServer và Bash lưu ngay mã thoát. Nếu thành công, kịch bản tìm dòng LabFlow ready rồi lưu kết quả kiểm ấy. Cuối cùng cfn-signal báo kết quả, số không nghĩa là thành công."),
    loi("An engineer adds set -e because stopping on the first error sounds safer. Now a failed installation ends the script before cfn-signal can deliver the bad news. The team waits ten minutes to discover what the machine already knew. Save the exit status and make sure the reporting command runs on both paths.",
      "Kỹ sư thêm set -e vì nghĩ dừng ngay khi gặp lỗi sẽ an toàn hơn. Giờ cài đặt lỗi thì kịch bản kết thúc trước khi cfn-signal kịp báo tin. Cả đội đợi mười phút mới biết điều máy đã biết từ đầu. Bạn lưu mã thoát rồi để lệnh báo kết quả chạy ở cả hai nhánh."),
    soDo("A[Instance starts]\\n  A --> B[Install helpers and configure]\\n  B --> C[Check the page]\\n  C --> D[Signal result]\\n  D --> E[Stack decision]", "A[Máy khởi động]\\n  A --> B[Cài công cụ và cấu hình]\\n  B --> C[Kiểm trang]\\n  C --> D[Báo kết quả]\\n  D --> E[Stack quyết định]"),
    p("What if the page check passes but customers still see 502? The local test only proves nginx answered on the instance. Compare the load balancer’s target health reason with the web log to see whether requests reached the server. For an application that needs the order database, consider testing a lightweight database query before signalling readiness.",
      "Nếu kiểm trang đạt mà khách vẫn thấy 502 thì sao? Phép kiểm tại máy chỉ chứng minh nginx trả lời được ở đó. Bạn đối chiếu lý do bộ cân bằng tải báo đích lỗi với log web để xem yêu cầu đã tới máy chưa. Nếu ứng dụng cần cơ sở dữ liệu đơn hàng, đội có thể thử truy vấn nhẹ trước khi báo sẵn sàng."),
    h("A bell in the kitchen", "Chuông báo trong bếp"),
    p("Think of cfn-signal as the kitchen bell. CreationPolicy tells the waiter how many bells to hear before serving the first order. Now suppose LabFlow replaces the machines next week. The creation rule has already done its job, so the Auto Scaling group needs a separate update policy to wait for each new batch.",
      "Bạn hình dung cfn-signal là chuông bếp. CreationPolicy cho người phục vụ biết phải nghe bao nhiêu tiếng chuông trước khi mang món đầu tiên ra. Nhưng nếu tuần sau LabFlow thay máy thì sao? Luật lúc tạo đã làm xong việc, nên nhóm Auto Scaling cần thêm chính sách cập nhật để chờ từng đợt máy mới."),
    mau("yaml", `CreationPolicy:
  ResourceSignal:
    Count: 2
    Timeout: PT15M
UpdatePolicy:
  AutoScalingRollingUpdate:
    MaxBatchSize: 1
    MinInstancesInService: 1
    SuspendProcesses:
      - HealthCheck
      - ReplaceUnhealthy
      - AZRebalance
      - AlarmNotification
      - ScheduledActions
    WaitOnResourceSignals: true
    PauseTime: PT15M`),
    p("The first block waits for two signals within fifteen minutes at creation. During a rolling update, MaxBatchSize limits each batch to one and MinInstancesInService keeps at least one serving. That minimum must be below MaxSize or the update cannot proceed. SuspendProcesses pauses work such as zone rebalancing so it cannot interfere with the batch. With WaitOnResourceSignals enabled, PauseTime gives each batch fifteen minutes to report.",
      "Khối đầu đợi hai tín hiệu trong mười lăm phút khi tạo nhóm. Lúc cập nhật cuốn chiếu, MaxBatchSize giới hạn mỗi đợt một máy, còn MinInstancesInService giữ ít nhất một máy phục vụ. Mức tối thiểu phải nhỏ hơn MaxSize, bằng nhau thì không cập nhật được. SuspendProcesses tạm dừng việc như cân lại vùng khả dụng để khỏi chen vào giữa đợt. Khi bật WaitOnResourceSignals, PauseTime cho mỗi đợt mười lăm phút để báo kết quả."),
    p("If LabFlow needs health checks, scale-in protection or new instances running before old ones stop, AWS recommends AutoScalingInstanceRefresh. It does not use cfn-signal, so check readiness through load balancer health checks, InstanceWarmup or a lifecycle hook. Choose one update policy per group.",
      "Nếu LabFlow cần kiểm sức khoẻ, bảo vệ máy khi thu nhỏ nhóm hoặc bật máy mới trước khi tắt máy cũ, AWS khuyên dùng AutoScalingInstanceRefresh. Chính sách này không dùng cfn-signal nên bạn kiểm sẵn sàng qua bộ cân bằng tải, InstanceWarmup hoặc lifecycle hook. Mỗi nhóm chỉ chọn một trong hai chính sách cập nhật."),
    p("Suppose LabFlow must wait for an external process to prepare test data. A WaitConditionHandle supplies a signed destination and a WaitCondition waits for the specified count of signals within a timeout in seconds. Use DependsOn if the wait must start after another resource. For a fresh wait, give both resources new logical identifiers so old signals cannot count again. For supported EC2 and Auto Scaling resources, prefer CreationPolicy.",
      "Giả sử LabFlow phải đợi tiến trình ngoài chuẩn bị dữ liệu thử. WaitConditionHandle cấp đích có chữ ký, còn WaitCondition chờ đủ số tín hiệu trong thời hạn tính bằng giây. Bạn dùng DependsOn nếu cần bắt đầu chờ sau tài nguyên khác. Lượt chờ mới cần mã logic mới cho cả hai để khỏi đếm lại tín hiệu cũ. Với EC2 và Auto Scaling có hỗ trợ, đội ưu tiên CreationPolicy."),
    h("When a running server needs new settings", "Khi máy đang chạy cần cấu hình mới"),
    p("Next week the team wants to change the home page without replacing WebServer. A background process called <strong>cfn-hup</strong> can check the metadata like a guard reading a noticeboard. When the relevant section changes, it runs a configured action called a hook. Here the hook repeats the default stages, so running them twice must be safe.",
      "Tuần sau đội muốn đổi trang chủ mà vẫn giữ WebServer. Tiến trình nền <strong>cfn-hup</strong> có thể kiểm metadata như bảo vệ đọc bảng thông báo. Khi phần đang theo dõi đổi, nó chạy hành động đã cấu hình gọi là móc nối (hook). Ví dụ này chạy lại các chặng default nên đội phải bảo đảm chạy hai lần vẫn an toàn."),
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
    p("Replace the stack and region placeholders when writing the two files. The first sets a fifteen-minute interval. The second listens for post.update on the WebServer metadata path and reruns cfn-init as root. Restrict access and enable the daemon. It reads hooks only at startup, so restart cfn-hup after editing hooks.d. If nginx settings change, arrange a reload too.",
      "Bạn thay tên stack và vùng khi ghi hai tệp. Tệp đầu đặt chu kỳ mười lăm phút. Tệp sau nghe post.update trên đường dẫn metadata của WebServer rồi chạy lại cfn-init bằng root. Đội giới hạn quyền tệp và bật tiến trình. Vì cfn-hup chỉ đọc móc nối lúc khởi động, bạn phải khởi động lại nó sau khi sửa hooks.d. Nếu đổi cấu hình nginx thì còn cần nạp lại dịch vụ."),
    h("Where did the signal go?", "Tín hiệu mất ở đâu?"),
    p("If no signal arrives, start with cloud-init-output.log to see how far the shell got. Use cfn-init.log for stages, cfn-init-cmd.log for individual commands and cfn-hup.log for later hooks. A private subnet needs access to both package sources and CloudFormation, through suitable egress or an interface endpoint for the service. In a controlled lab you can preserve a failed instance for diagnosis, then remove it.",
      "Nếu không nhận tín hiệu, bạn xem cloud-init-output.log trước để biết vỏ chạy tới đâu. Sau đó tìm chặng trong cfn-init.log, từng lệnh trong cfn-init-cmd.log và móc nối về sau trong cfn-hup.log. Subnet riêng cần đường tới cả nguồn gói lẫn CloudFormation, qua lối ra mạng hoặc điểm cuối giao diện cho dịch vụ. Trong lab kiểm soát, đội có thể giữ máy lỗi để chẩn đoán rồi dọn."),
    p("If scaling takes too long, build a tested golden image with EC2 Image Builder or Packer and leave environment settings for startup. Teams using ECS or EKS can package the application in a container. In the Capital One breach, an attacker exploited a firewall configuration flaw to obtain cloud role credentials and read S3 data. For LabFlow, require IMDSv2 and fetch secrets through a limited role instead of putting credentials or signed handles in scripts and logs.",
      "Nếu co giãn quá chậm, đội dựng sẵn ảnh chuẩn (golden image) đã thử bằng EC2 Image Builder hoặc Packer rồi chỉ nạp cấu hình môi trường lúc bật máy. Với ECS hay EKS, đội có thể đóng gói ứng dụng trong container. Trong vụ Capital One, kẻ tấn công lợi dụng lỗi cấu hình tường lửa để lấy thông tin đăng nhập của vai trò cloud rồi đọc dữ liệu S3. Ở LabFlow, bạn yêu cầu IMDSv2, lấy bí mật qua vai trò giới hạn và tránh đưa thông tin đăng nhập hay handle có chữ ký vào mã và log."),
  ],
  may: true, phut: 30,
  viec: [
    ["Trace the YAML for a failed package install and for a successful install with a broken page. Record the status sent in each case and the log you would read first.","Lần theo YAML khi cài gói lỗi và khi cài thành công nhưng trang lỗi. Ghi trạng thái gửi trong từng trường hợp và log cần đọc đầu tiên."],
    ["Run node signals.js twice. Explain why duplicate success messages cannot satisfy the group. Then change the required count and compare the outcomes.","Chạy node signals.js hai lần. Giải thích vì sao tín hiệu thành công trùng không đủ cho nhóm. Sau đó đổi số tín hiệu cần rồi so kết quả."],
  ],
  giai: [
    p("If the package installation fails, the script preserves the nonzero exit code from cfn-init and skips the page check. Start with cfn-init.log to locate the failed stage. If installation succeeds but the expected text is absent, grep returns a failure and that status goes to cfn-signal. Start with cloud-init-output.log and compare the served page with the file written by the helper.",
      "Nếu cài gói lỗi, kịch bản giữ mã thoát khác không của cfn-init và bỏ qua kiểm trang. Bạn đọc cfn-init.log trước để tìm chặng lỗi. Nếu cài thành công nhưng thiếu nội dung mong đợi, grep trả lỗi và mã đó được đưa tới cfn-signal. Bạn đọc cloud-init-output.log trước rồi so trang đang phục vụ với tệp công cụ đã ghi."),
    p("The model below starts with two successful machines, a and b. The result function counts distinct machine names in a Set, so a second message from b contributes nothing. A nonzero status ends the attempt immediately. If the list runs out before three machines report success, the model represents the missing signal as a timeout.",
      "Mô hình dưới bắt đầu với hai máy a và b đã báo thành công. Hàm result đếm tên máy khác nhau trong Set nên tin thứ hai từ b không làm tăng số đếm. Mã khác không kết thúc lượt thử ngay. Nếu hết danh sách mà chưa đủ ba máy báo thành công, mô hình coi tín hiệu thiếu là hết giờ."),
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
      ["During a rolling update, WaitOnResourceSignals makes the group wait for each batch to report. CreationPolicy has already finished its job when the group was first created.","Khi cập nhật cuốn chiếu, WaitOnResourceSignals khiến nhóm chờ từng đợt máy báo kết quả. CreationPolicy đã làm xong việc từ lúc tạo nhóm lần đầu."]],
    [["Why use a new wait handle?", "Sao dùng handle chờ mới?"],
      ["An old handle can still carry signals from a previous run. A fresh handle keeps those messages from satisfying the new wait.","Handle cũ có thể còn tín hiệu từ lượt trước. Dùng handle mới giúp tránh tính nhầm những tín hiệu đó cho lượt chờ sau."]],
  ],
  phongVan: [
    [["How would you investigate a missing signal?", "Bạn điều tra tín hiệu mất thế nào?"],
      ["I’d check whether the startup script reached cfn-signal. Then I’d verify the resource name and network path to CloudFormation.", "Em kiểm kịch bản có chạy tới cfn-signal không. Sau đó em xác minh tên tài nguyên và đường mạng tới CloudFormation."]],
    [["How do you shorten boot time?", "Bạn rút ngắn khởi động thế nào?"],
      ["I’d bake stable dependencies into a tested image and apply environment settings at launch. For a rolling update I’d signal after checking readiness, while for instance refresh I’d use load balancer health checks.", "Em đưa phụ thuộc ổn định vào ảnh đã thử rồi nạp cấu hình môi trường lúc bật máy. Với cập nhật cuốn chiếu em kiểm sẵn sàng rồi gửi tín hiệu, còn với instance refresh em dùng kiểm sức khoẻ của bộ cân bằng tải."]],
  ],
  tiep: link("aws-devops-pro", "adp-3-7-cdk-sam", "Generate templates with CDK and SAM.", "Sinh mẫu bằng CDK và SAM."),
  lien: [
    link("infrastructure-as-code", "iac-1-1-khai-bao", "Declarative infrastructure", "Hạ tầng khai báo"),
    link("cloud-aws", "aws-4-1-ec2", "Amazon EC2", "Amazon EC2"),
  ],
});
