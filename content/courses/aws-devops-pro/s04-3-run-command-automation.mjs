import { bai, p, h, soDo, loi, link, chay, bang, mau } from './_chung.mjs';

export const runCommandAutomation = bai({
  lead: ['Monday, eight in the morning: a fix for OpenSSL has been published and somebody asks which LabFlow servers still run the old build. Opening twenty shells would take an hour, and by then Auto Scaling may have replaced two of them. This lesson shows how to ask the whole fleet at once, how to stop a bad command before it reaches everyone, and how to put a person in the middle of a procedure that touches Prod.',
    'Tám giờ sáng thứ Hai, bản vá OpenSSL vừa ra và có người hỏi máy LabFlow nào còn chạy bản cũ. Mở hai mươi cửa sổ shell mất cả tiếng, mà trong lúc đó Auto Scaling có thể đã thay hai máy. Bài này giúp bạn hỏi cả đội máy một lần, chặn một lệnh hỏng trước khi nó lan tới tất cả, và đặt một con người vào giữa quy trình đụng tới Prod.'],
  noiDung: [
    h('Two kinds of instruction', 'Hai kiểu chỉ dẫn'),
    p('Systems Manager keeps its instructions in <strong>documents</strong>, files in YAML or JSON with named parameters and steps. Two kinds matter here. A <strong>Command document</strong> is a note slipped under the door of each server: the agent reads it and works inside the operating system. An <strong>Automation runbook</strong> is a stage director’s script: it runs in the Systems Manager service and calls AWS APIs from the outside.',
      'Systems Manager cất chỉ dẫn trong các <strong>document</strong>, tức tệp YAML hoặc JSON có tham số và các bước đặt tên. Ở đây có hai loại đáng quan tâm. <strong>Command document</strong> giống tờ phiếu luồn qua khe cửa từng máy chủ: agent đọc rồi làm việc bên trong hệ điều hành. <strong>Automation runbook</strong> giống kịch bản của người chỉ đạo sân khấu: nó chạy ở phía dịch vụ Systems Manager và gọi API của AWS từ bên ngoài.'),
    mau('yaml', `schemaVersion: "2.2"
description: Report the OpenSSL build on LabFlow nodes
parameters:
  Expected:
    type: String
    default: "3.0"
    allowedPattern: "^[0-9.]{1,12}$"
mainSteps:
  - name: checkVersion
    action: aws:runShellScript
    inputs:
      runCommand:
        - "v=$(openssl version)"
        - "echo \\"$(hostname) $v\\""
        - "echo \\"$v\\" | grep -q ' {{ Expected }}' || exit 1"`),
    p('<code>schemaVersion: 2.2</code> marks a Command document. <code>parameters</code> makes it reusable, and <code>allowedPattern</code> is worth the extra line: the value ends up in a root shell, so a parameter that accepts any text is an open invitation to run something else. The last command returns 1 when the version differs, which turns “old build” into a failed node you can count.',
      '<code>schemaVersion: 2.2</code> cho biết đây là Command document. <code>parameters</code> giúp dùng lại tài liệu, còn dòng <code>allowedPattern</code> rất đáng thêm: giá trị này sẽ rơi vào shell quyền root, nên tham số nhận chữ gì cũng được chẳng khác nào mời người khác chạy lệnh tuỳ ý. Lệnh cuối trả về 1 khi phiên bản khác mong đợi, nhờ vậy “bản cũ” thành một máy lỗi đếm được.'),
    mau('yaml', `schemaVersion: "0.3"
description: Snapshot, ask a person, then update OpenSSL on one node
assumeRole: "{{ AutomationRole }}"
parameters:
  AutomationRole: { type: String }
  InstanceId: { type: String }
  VolumeId: { type: String }
  ApproverRole: { type: String }
mainSteps:
  - name: snapshot
    action: aws:executeAwsApi
    inputs: { Service: ec2, Api: CreateSnapshot, VolumeId: "{{ VolumeId }}" }
  - name: askLead
    action: aws:approve
    timeoutSeconds: 3600
    onFailure: Abort
    inputs:
      NotificationArn: arn:aws:sns:ap-southeast-1:111122223333:AutomationLabFlow
      Message: "Update OpenSSL on {{ InstanceId }}?"
      MinRequiredApprovals: 1
      Approvers: ["{{ ApproverRole }}"]
  - name: update
    action: aws:runCommand
    inputs:
      DocumentName: AWS-RunShellScript
      InstanceIds: ["{{ InstanceId }}"]
      Parameters: { commands: ["dnf -y update openssl"] }`),
    p('Version 0.3 marks a runbook. <code>assumeRole</code> is the identity the service borrows while it works, separate from yours. The first step takes a disk snapshot, the second waits for a person, and the third hands a command to the agent. A runbook can include Run Command as one of its steps; a Command document has no step type for running a runbook.',
      'Phiên bản 0.3 cho biết đây là runbook. <code>assumeRole</code> là danh tính mà dịch vụ mượn trong lúc làm việc, tách khỏi danh tính của bạn. Bước đầu chụp snapshot ổ đĩa, bước hai chờ một người, bước ba giao lệnh cho agent. Runbook có thể chứa Run Command như một bước; Command document thì không có loại bước nào để chạy runbook.'),
    bang([['Question', 'Câu hỏi'], 'Command', 'Automation'],
      [['Where does it run?', 'Chạy ở đâu?'], ['Inside the operating system, as root or SYSTEM', 'Trong hệ điều hành, quyền root hoặc SYSTEM'], ['In the AWS service, through APIs', 'Ở phía dịch vụ AWS, qua API']],
      [['Whose AWS permissions?', 'Dùng quyền AWS của ai?'], ['The node’s role', 'Role của máy'], ['The runbook’s assume role', 'Role khai trong runbook']],
      [['Instance is stopped?', 'Máy đang tắt?'], ['Cannot reach it', 'Không với tới'], ['Can start, snapshot or replace it', 'Vẫn bật, chụp ổ đĩa hay thay máy được']],
      [['Good for', 'Hợp với'], ['One task on many machines', 'Một việc trên nhiều máy'], ['Ordered steps, branches, approval', 'Nhiều bước, rẽ nhánh, phê duyệt']]),
    h('Aim at labels, not at names', 'Nhắm vào nhãn, đừng nhắm vào tên'),
    p('A list of instance IDs goes stale the moment Auto Scaling replaces a machine. Target tags instead: “every node with <code>env=prod</code> and <code>role=web</code>”. A machine that joined five minutes ago is included, and a Dev machine without that label stays out.',
      'Danh sách mã máy cũ đi ngay khi Auto Scaling thay một máy. Bạn nhắm vào tag: “mọi máy có <code>env=prod</code> và <code>role=web</code>”. Máy vừa vào đội năm phút trước cũng được tính, còn máy Dev không mang nhãn đó thì đứng ngoài.'),
    mau('bash', `# read only, not run here
aws ssm send-command \\
  --document-name LabFlow-CheckOpenSSL \\
  --targets "Key=tag:env,Values=prod" "Key=tag:role,Values=web" \\
  --max-concurrency "10%" --max-errors "1" \\
  --output-s3-bucket-name labflow-command-logs-example`,
      `# đọc hiểu, chưa chạy
aws ssm send-command \\
  --document-name LabFlow-CheckOpenSSL \\
  --targets "Key=tag:env,Values=prod" "Key=tag:role,Values=web" \\
  --max-concurrency "10%" --max-errors "1" \\
  --output-s3-bucket-name labflow-command-logs-example`),
    p('Two target entries are combined with “and”. The S3 bucket is there because the API returns only the first 24,000 characters of standard output for each node; a long package log is cut exactly where the interesting part begins. The node’s role needs permission to write to that bucket.',
      'Hai mục targets kết hợp với nhau bằng “và”. Có thêm bucket S3 vì API chỉ trả về 24.000 ký tự đầu của đầu ra chuẩn trên mỗi máy; nhật ký cài gói dài sẽ bị cắt đúng chỗ bạn cần đọc. Role của máy phải có quyền ghi vào bucket đó.'),
    h('Two dials that limit the damage', 'Hai núm giới hạn thiệt hại'),
    soDo('A[Target by tag] --> B[Send to a small group]\n  B --> C{Errors above the limit?}\n  C -->|No| D[Next group]\n  D --> B\n  C -->|Yes| E[Stop sending]',
      'A[Chọn máy theo tag] --> B[Gửi cho một nhóm nhỏ]\n  B --> C{Lỗi vượt ngưỡng?}\n  C -->|Chưa| D[Nhóm kế tiếp]\n  D --> B\n  C -->|Rồi| E[Ngừng gửi]'),
    p('<strong>MaxConcurrency</strong> limits how many machines work at the same time, as a number or a percentage. If you leave it out, the default is 50, which on LabFlow’s fleet means everybody at once. <strong>MaxErrors</strong> sets how many failures you accept before Systems Manager stops sending. The default is 0.',
      '<strong>MaxConcurrency</strong> giới hạn số máy làm việc cùng lúc, bằng con số hoặc phần trăm. Bỏ trống thì mặc định là 50, với đội máy LabFlow tức là tất cả cùng một lúc. <strong>MaxErrors</strong> đặt số lần lỗi bạn chấp nhận trước khi Systems Manager ngừng gửi. Mặc định là 0.'),
    p('The limit has to be <em>exceeded</em>. With MaxErrors 1 the first failure is tolerated and the second one stops the rollout. With 0, the first failure stops it. And stopping means no new machines receive the command: those already running it carry on and may fail too. If you need a hard cap on failures, the documentation gives one answer, which is to set MaxConcurrency to 1.',
      'Phải <em>vượt</em> ngưỡng thì mới dừng. MaxErrors bằng 1 thì lỗi đầu được bỏ qua, lỗi thứ hai mới dừng đợt chạy. Bằng 0 thì lỗi đầu tiên đã dừng. Dừng ở đây nghĩa là không gửi thêm cho máy mới: máy đang chạy lệnh vẫn chạy tiếp và vẫn có thể lỗi. Nếu cần chặn cứng số máy lỗi, tài liệu chỉ đưa một cách là đặt MaxConcurrency bằng 1.'),
    loi('Someone sets MaxErrors to 1 with 100% concurrency and believes at most two machines can break. All of them receive the command in the first second, before any error has come back. The error limit only protects machines that have not started yet, so concurrency is the dial that decides the blast radius.',
      'Có người đặt MaxErrors bằng 1 cùng concurrency 100% rồi tin rằng nhiều nhất chỉ hai máy hỏng. Cả đội nhận lệnh ngay giây đầu, trước khi có lỗi nào báo về. Ngưỡng lỗi chỉ bảo vệ những máy chưa bắt đầu, nên chính concurrency mới quyết định vùng thiệt hại.'),
    h('The person in the middle', 'Con người ở giữa quy trình'),
    p('Think of a safe with two keys: everything is prepared, yet it only opens when the lead turns the second one. The <code>aws:approve</code> step pauses the runbook, sends a message through an SNS topic, and waits. The topic’s name must begin with <code>Automation</code>. <code>MinRequiredApprovals</code> can be 2 when your policy asks for two people. If you set no timeout, the step waits seven days by default, which is a long time to leave a procedure half done.',
      'Bạn hình dung két sắt có hai chìa: mọi thứ đã sẵn sàng, nhưng phải đợi trưởng nhóm vặn chìa thứ hai. Bước <code>aws:approve</code> tạm dừng runbook, gửi tin qua một SNS topic rồi chờ. Tên topic phải bắt đầu bằng <code>Automation</code>. <code>MinRequiredApprovals</code> có thể đặt bằng 2 nếu quy định cần hai người. Không đặt hạn thì bước này chờ bảy ngày theo mặc định, quá lâu cho một quy trình đang dở.'),
    loi('The engineer who starts the runbook is also in the approver list, “so we’re not blocked at night”. The gate now records a signature but no longer brings a second pair of eyes. Give the night shift a second approver instead, and keep the two roles apart.',
      'Kỹ sư chạy runbook cũng nằm trong danh sách duyệt, “để ban đêm khỏi bị kẹt”. Cánh cổng lúc này chỉ ghi một chữ ký chứ không còn cặp mắt thứ hai. Bạn nên xếp thêm một người duyệt cho ca đêm và giữ hai vai tách nhau.'),
    h('Look on the shelf before writing your own', 'Xem kho có sẵn trước khi tự viết'),
    p('AWS publishes documents whose names start with <code>AWS-</code>. For commands you will meet <code>AWS-RunShellScript</code>, <code>AWS-RunPatchBaseline</code> and <code>AWS-ConfigureAWSPackage</code> almost every week. On the automation side there are <code>AWS-RestartEC2Instance</code>, <code>AWS-CreateImage</code>, <code>AWS-DisableS3BucketPublicReadWrite</code> and <code>AWS-PatchInstanceWithRollback</code>, which restores the root volume if patching fails. Restoring the root volume also discards data written there since the snapshot, so it suits stateless servers. When you copy a document to change it, set a tested default version, so a colleague’s draft does not become what everyone runs.',
      'AWS phát hành sẵn nhiều tài liệu có tên bắt đầu bằng <code>AWS-</code>. Về lệnh, gần như tuần nào bạn cũng gặp <code>AWS-RunShellScript</code>, <code>AWS-RunPatchBaseline</code> và <code>AWS-ConfigureAWSPackage</code>. Về automation có <code>AWS-RestartEC2Instance</code>, <code>AWS-CreateImage</code>, <code>AWS-DisableS3BucketPublicReadWrite</code> và <code>AWS-PatchInstanceWithRollback</code>, runbook khôi phục ổ gốc nếu vá hỏng. Khôi phục ổ gốc cũng làm mất dữ liệu ghi vào đó sau lúc chụp, nên nó hợp với máy không giữ trạng thái. Khi sao chép tài liệu ra để sửa, bạn đặt phiên bản mặc định là bản đã thử, để bản nháp của đồng nghiệp không thành thứ cả đội đang chạy.'),
    h('A legitimate tool in the wrong hands', 'Công cụ hợp lệ trong tay người khác'),
    p('An attacker with a stolen access key does not need malware if that key may call <code>SendCommand</code> on every node. One API call runs as root on the whole fleet, and the traffic looks like ordinary administration. Limit the action by document and by tag, in the same style as the session policy of lesson 4.2. For Prod, consider allowing only approved runbooks and refusing <code>AWS-RunShellScript</code>, which accepts any text. CloudTrail then records who started what.',
      'Kẻ tấn công cầm khoá truy cập bị lộ chẳng cần mã độc nếu khoá đó gọi được <code>SendCommand</code> trên mọi máy. Một lời gọi API là chạy quyền root trên cả đội, nhìn từ ngoài không khác gì quản trị bình thường. Bạn giới hạn hành động này theo tài liệu và theo tag, giống chính sách phiên ở bài 4.2. Với Prod, bạn nên cân nhắc chỉ cho chạy runbook đã duyệt và từ chối <code>AWS-RunShellScript</code>, vì nó nhận mọi thứ gõ vào. Sau đó CloudTrail ghi ai đã chạy gì.'),
    p('Some of these runs have a price. Run Command on EC2 adds no charge. Automation is billed per step, $0.002 at the time of writing, and snapshots cost storage until you delete them. Outside EC2, each command invocation is billed too, as you saw in 4.1.',
      'Vài thứ ở đây có tính tiền. Run Command trên EC2 không thêm phí. Automation tính theo bước, 0,002 USD lúc viết bài, còn snapshot tốn tiền lưu trữ tới khi bạn xoá. Máy ngoài EC2 thì mỗi lượt lệnh cũng tính tiền, như bạn đã thấy ở 4.1.'),
  ],
  may: true, phut: 30,
  viec: [
    ['A bad package breaks every third machine in a fleet of 100. For the five settings at the bottom of <code>rollout.js</code>, predict how many machines receive the command.', 'Một gói hỏng làm lỗi cứ ba máy một trong đội 100 máy. Với năm bộ thiết lập ở cuối <code>rollout.js</code>, bạn đoán xem bao nhiêu máy nhận lệnh.'],
    ['Run the script and compare. Say in one sentence why the second and third lines are identical.', 'Chạy script rồi đối chiếu. Giải thích bằng một câu vì sao dòng hai và dòng ba giống hệt nhau.'],
    ['Choose settings for LabFlow’s 12 Prod nodes, if at most 2 may be out of service at once. Then copy the runbook and change the approval to two people with a 30-minute limit.', 'Chọn thiết lập cho 12 máy Prod của LabFlow, với điều kiện nhiều nhất 2 máy ngừng phục vụ cùng lúc. Sau đó chép runbook và đổi bước duyệt thành hai người, hạn 30 phút.'],
  ],
  giai: [
    chay(`// rollout.js: what do MaxConcurrency and MaxErrors change when a command is bad?
const fleet = Array.from({ length: 100 }, (_, i) => ({ id: i + 1, bad: i % 3 === 2 }));
const amount = (v) => (String(v).endsWith("%") ? Math.floor((fleet.length * parseInt(v)) / 100) : v);

function run(maxConcurrency, maxErrors) {
  const width = Math.max(1, amount(maxConcurrency));
  const limit = amount(maxErrors);
  let sent = 0, failed = 0, rounds = 0;
  while (sent < fleet.length && failed <= limit) {
    const group = fleet.slice(sent, sent + width); // already sent, so it will finish
    failed += group.filter((n) => n.bad).length;
    sent += group.length;
    rounds++;
  }
  return { sent, failed, untouched: fleet.length - sent, rounds };
}
for (const [c, e] of [["100%", "100%"], ["10%", 1], ["10%", 0], [1, 1], [1, 0]]) {
  const r = run(c, e);
  console.log(\`concurrency \${String(c).padEnd(5)} errors \${String(e).padEnd(5)}\`,
    \`sent \${String(r.sent).padStart(3)}  failed \${String(r.failed).padStart(2)}  untouched \${String(r.untouched).padStart(2)}  rounds \${r.rounds}\`);
}`,
`concurrency 100%  errors 100%  sent 100  failed 33  untouched  0  rounds 1
concurrency 10%   errors 1     sent  10  failed  3  untouched 90  rounds 1
concurrency 10%   errors 0     sent  10  failed  3  untouched 90  rounds 1
concurrency 1     errors 1     sent   6  failed  2  untouched 94  rounds 6
concurrency 1     errors 0     sent   3  failed  1  untouched 97  rounds 3`),
    p('With 10% concurrency, ten machines have the command before the first result returns. Three of them fail, and three is above both 1 and 0, so both settings stop after the same group. The careful setting, one at a time with zero errors, breaks one machine, but a healthy rollout would need a hundred rounds. That is the trade you make: time against exposure. Real nodes finish at different moments, so actual numbers will vary a little.',
      'Với concurrency 10%, mười máy đã nhận lệnh trước khi kết quả đầu tiên quay về. Ba máy trong số đó lỗi, mà ba lớn hơn cả 1 lẫn 0, nên hai thiết lập dừng sau cùng một nhóm. Thiết lập cẩn thận nhất, từng máy một và không chấp nhận lỗi, chỉ hỏng một máy, nhưng nếu lệnh tốt thì phải đi đủ một trăm lượt. Bạn đang đổi thời gian lấy mức rủi ro. Máy thật xong vào các thời điểm khác nhau nên con số thực tế sẽ xê dịch đôi chút.'),
    p('For Prod: MaxConcurrency 2 and MaxErrors 0, after the same command has passed on Dev and Staging. In the runbook, set <code>MinRequiredApprovals: 2</code>, list at least three possible approvers so one absence does not block you, and use <code>timeoutSeconds: 1800</code>.',
      'Với Prod: MaxConcurrency 2, MaxErrors 0, và chỉ chạy sau khi lệnh đó đã qua Dev với Staging. Trong runbook, bạn đặt <code>MinRequiredApprovals: 2</code>, liệt kê ít nhất ba người có thể duyệt để một người vắng không làm kẹt, và <code>timeoutSeconds: 1800</code>.'),
  ],
  tuKiem: [
    [['An instance is stopped. Which kind of document can start it?', 'Máy EC2 đang tắt. Loại tài liệu nào bật được nó?'], ['An Automation runbook, because it calls the EC2 API from the service side. A Command document needs a running agent.', 'Automation runbook, vì nó gọi API của EC2 từ phía dịch vụ. Command document cần agent đang chạy.']],
    [['MaxErrors is 2. After how many failures does Systems Manager stop sending?', 'MaxErrors bằng 2. Sau bao nhiêu máy lỗi thì Systems Manager ngừng gửi?'], ['After the third, since the limit must be exceeded. Machines already running the command will still finish.', 'Sau máy thứ ba, vì phải vượt ngưỡng. Máy đang chạy lệnh vẫn chạy cho xong.']],
    [['Why send command output to S3 as well?', 'Vì sao nên gửi thêm đầu ra của lệnh sang S3?'], ['The API keeps only the first 24,000 characters of standard output per node. The full log helps when an installation fails near the end.', 'API chỉ giữ 24.000 ký tự đầu của đầu ra chuẩn mỗi máy. Có nhật ký đầy đủ thì mới gỡ được khi cài gói hỏng ở đoạn cuối.']],
    [['What does <code>assumeRole</code> change in a runbook?', '<code>assumeRole</code> thay đổi điều gì trong runbook?'], ['The service works with that role instead of the starter’s own permissions. A junior can run a tested procedure without holding each underlying permission.', 'Dịch vụ làm việc bằng role đó thay cho quyền của người bấm chạy. Người mới có thể chạy một quy trình đã thử mà không phải nắm từng quyền bên dưới.']],
  ],
  phongVan: [
    [['Why use Run Command rather than a loop over SSH?', 'Vì sao dùng Run Command thay cho vòng lặp SSH?'], ['“SSH needs open ports, keys and an up-to-date host list. Run Command targets tags, so new machines are included, and it gives me rate control and an audit trail. Mostly I like that a bad script stops after a few nodes instead of reaching all of them.”', '“SSH cần mở cổng, giữ khoá và một danh sách máy luôn đúng. Run Command nhắm theo tag nên máy mới cũng được tính, lại có kiểm soát tốc độ và dấu vết. Em thích nhất là script hỏng sẽ dừng sau vài máy chứ không chạy hết đội.”']],
    [['How would you fix public S3 buckets automatically without causing an outage?', 'Bạn tự động sửa bucket S3 bị hở công khai thế nào mà không gây sự cố?'], ['“AWS Config detects it and starts a runbook such as AWS-DisableS3BucketPublicReadWrite. For buckets that might host a public site I’d keep an exception tag, or an approval step. I’d run it in report-only mode first to see what it would have changed.”', '“AWS Config phát hiện rồi gọi runbook như AWS-DisableS3BucketPublicReadWrite. Bucket nào có thể đang phục vụ trang công khai thì em để tag ngoại lệ hoặc thêm bước duyệt. Em sẽ cho chạy chỉ báo cáo trước để xem nó định sửa những gì.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-4-4-patch-manager', '4.4 — Patch Manager and maintenance windows', '4.4 — Patch Manager và cửa sổ bảo trì'),
  lien: [
    link('aws-devops-pro', 'adp-6-2-tu-khac-phuc', 'Automatic remediation', 'Tự khắc phục'),
    link('incident-response', 'ir-3-4-tu-dong', 'Automating a runbook', 'Tự động hoá runbook'),
    link('linux-bash', 'lnx-13-4-script-chuyen-nghiep', 'Professional shell scripts', 'Script mức chuyên gia'),
    link('cloud-architecture', 'cloudarch-10-4-thay-doi', 'Safe change at scale', 'Thay đổi an toàn ở quy mô lớn'),
  ],
});
