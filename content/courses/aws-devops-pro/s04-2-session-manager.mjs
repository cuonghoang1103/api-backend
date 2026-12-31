import { bai, p, h, soDo, loi, link, chay, bang, mau } from './_chung.mjs';

export const sessionManager = bai({
  lead: ['The Staging machine from the last lesson is finally listed as managed. Now the real request arrives: read its log, then look at the bookings table in a private RDS database, and do both without opening port 22. You’ll open a shell, build a tunnel to the database, decide who may enter which machine, and leave a record an auditor can use.',
    'Chiếc máy Staging ở bài trước cuối cùng cũng hiện là managed. Giờ yêu cầu thật mới tới: đọc nhật ký trên máy, rồi xem bảng đặt lịch trong một RDS riêng, và làm cả hai mà không mở cổng 22. Trong bài này, bạn mở shell, dựng đường hầm tới cơ sở dữ liệu, quyết định ai vào được máy nào, và để lại dấu vết mà người kiểm toán dùng được.'],
  noiDung: [
    h('From a guard booth to an inside line', 'Từ chòi gác tới đường dây nội bộ'),
    p('You met the <strong>bastion host</strong> in the Cloud AWS course: one public server that everyone enters first. It works, but somebody has to patch it, guard its public address, and collect keys when people leave. <strong>Session Manager</strong> removes that machine. Your laptop talks to AWS, the agent on the server already has a line open to AWS, and the service joins the two ends.',
      'Ở khoá Cloud AWS, bạn đã gặp <strong>bastion host</strong>: một máy chủ công khai mà ai cũng phải đi qua trước. Cách đó chạy được, nhưng phải có người vá nó, canh địa chỉ công khai của nó và thu khoá khi ai đó nghỉ việc. <strong>Session Manager</strong> bỏ hẳn chiếc máy này. Laptop của bạn nói chuyện với AWS, agent trên máy chủ cũng đang giữ sẵn một đường dây tới AWS, và dịch vụ nối hai đầu lại.'),
    soDo('A[Laptop + CLI plugin] --> B[IAM check]\n  B --> C[Session Manager]\n  D[SSM Agent on EC2] --> C\n  D --> E[RDS private 5432]',
      'A[Laptop + plugin CLI] --> B[IAM kiểm quyền]\n  B --> C[Session Manager]\n  D[SSM Agent trên EC2] --> C\n  D --> E[RDS riêng 5432]'),
    p('Look at the arrow from the agent: it points outward. That is why the instance’s inbound rules can stay empty. It also means access now depends on IAM. When someone leaves the team, you remove one permission and no key files need to be replaced.',
      'Bạn để ý mũi tên từ agent: nó hướng ra ngoài. Vì vậy luật chiều vào của máy có thể để trống. Điều này cũng có nghĩa quyền vào máy giờ nằm ở IAM. Khi ai đó rời đội, bạn gỡ một quyền là xong, không phải thay tệp khoá nào.'),
    mau('bash', `# read only, not run here. Needs AWS CLI + the Session Manager plugin
aws ssm describe-instance-information \\
  --query "InstanceInformationList[].[InstanceId,PingStatus]"

aws ssm start-session --target i-EXAMPLE1`,
      `# đọc hiểu, chưa chạy. Cần AWS CLI và plugin Session Manager
aws ssm describe-instance-information \\
  --query "InstanceInformationList[].[InstanceId,PingStatus]"

aws ssm start-session --target i-EXAMPLE1`),
    p('The first command answers “is the node online?”. The second names an instance and nothing else: no address, no key. You land as <code>ssm-user</code>, a shared account. In a company, turn on <strong>Run As</strong>, which maps each IAM identity to its own operating system user through the tag <code>SSMSessionRunAs</code>. Then file ownership and <code>sudo</code> logs point at a person.',
      'Lệnh đầu trả lời câu “máy có đang trực tuyến không?”. Lệnh sau chỉ cần mã máy, không địa chỉ, không khoá. Bạn vào với tài khoản <code>ssm-user</code> dùng chung. Trong công ty nên bật <strong>Run As</strong>, tính năng gán mỗi danh tính IAM với một tài khoản hệ điều hành riêng qua tag <code>SSMSessionRunAs</code>. Khi đó chủ sở hữu tệp và nhật ký <code>sudo</code> chỉ đúng một người.'),
    h('Who typed what at two in the morning?', 'Ai đã gõ gì lúc hai giờ sáng?'),
    p('Two records answer two different questions. <strong>CloudTrail</strong>, the log of API calls, says who opened a session, on which node, at what time. It does not know what happened inside. For the typed commands and their output you turn on session logging and send it to CloudWatch Logs for searching, to S3 for long storage, or to both.',
      'Có hai loại ghi chép, trả lời hai câu khác nhau. <strong>CloudTrail</strong>, nhật ký các lời gọi API, cho biết ai mở phiên, trên máy nào, lúc mấy giờ. Nó không biết bên trong diễn ra gì. Muốn có lệnh đã gõ và kết quả, bạn bật ghi phiên rồi gửi sang CloudWatch Logs để tìm nhanh, sang S3 để giữ lâu, hoặc cả hai.'),
    mau('json', `{
  "schemaVersion": "1.0",
  "description": "LabFlow session preferences",
  "sessionType": "Standard_Stream",
  "inputs": {
    "s3BucketName": "labflow-session-logs-example",
    "s3EncryptionEnabled": true,
    "cloudWatchLogGroupName": "/labflow/sessions",
    "cloudWatchEncryptionEnabled": true,
    "cloudWatchStreamingEnabled": true,
    "kmsKeyId": "alias/labflow-session",
    "runAsEnabled": true,
    "idleSessionTimeout": "20",
    "maxSessionDuration": "120"
  }
}`),
    p('This is the preferences document for one account and Region. The bucket and log group say where copies go, and the two encryption flags refuse to write into an unencrypted destination. <code>kmsKeyId</code> adds your own key on the live stream, on top of TLS. <code>idleSessionTimeout</code> closes a forgotten terminal after 20 minutes (1 to 60 is allowed), and <code>maxSessionDuration</code> ends any session after two hours.',
      'Đây là tài liệu tuỳ chọn cho một tài khoản và một Region. Bucket và log group cho biết bản sao đi đâu, còn hai cờ mã hoá sẽ từ chối ghi vào nơi chưa mã hoá. <code>kmsKeyId</code> thêm khoá riêng của bạn cho luồng đang truyền, chồng lên lớp TLS có sẵn. <code>idleSessionTimeout</code> đóng cửa sổ bị bỏ quên sau 20 phút (cho phép từ 1 tới 60), còn <code>maxSessionDuration</code> kết thúc mọi phiên sau hai giờ.'),
    p('Encryption with your own key touches both ends, and this is where sessions usually break. The engineer needs <code>kms:GenerateDataKey</code> on that key. The node’s role needs <code>kms:Decrypt</code>, plus write access to the bucket and log group. If the session closes the moment it opens after you added KMS, check those two places first.',
      'Mã hoá bằng khoá riêng đụng tới cả hai đầu, và phiên thường hỏng ở chỗ này. Kỹ sư cần <code>kms:GenerateDataKey</code> trên khoá đó. Role của máy cần <code>kms:Decrypt</code>, cùng quyền ghi vào bucket và log group. Nếu vừa thêm KMS mà phiên mở ra liền đóng, bạn kiểm hai nơi này trước.'),
    loi('A team turns on session logging and tells the auditor that every database query is recorded. It is not. Port forwarding and SSH sessions pass through encrypted, so Session Manager cannot read them. To know which SQL ran, turn on audit logging in the database itself.',
      'Đội bật ghi phiên rồi nói với kiểm toán rằng mọi câu truy vấn đều được lưu. Không phải vậy. Phiên chuyển tiếp cổng và SSH đi qua ở dạng đã mã hoá, Session Manager không đọc được. Muốn biết câu SQL nào đã chạy, bạn bật nhật ký kiểm toán ngay trong cơ sở dữ liệu.'),
    p('One more habit: never type a password on the command line of a logged session, because the log will keep it. Read it with <code>stty -echo; read -s</code>, or better, let the program fetch it from the secret store.',
      'Thêm một thói quen: đừng gõ mật khẩu ngay trên dòng lệnh của phiên có ghi nhật ký, vì nhật ký sẽ giữ nó. Bạn đọc vào bằng <code>stty -echo; read -s</code>, hoặc tốt hơn là để chương trình tự lấy từ kho bí mật.'),
    h('A tunnel to the bookings table', 'Đường hầm tới bảng đặt lịch'),
    p('RDS is a managed database, so there is no operating system for you to install an agent on. The way in is a managed EC2 instance in the same network, used as a stepping stone. This is <strong>port forwarding</strong>: a port on your laptop becomes the entrance of a tunnel, and traffic leaves from the instance toward the database.',
      'RDS là cơ sở dữ liệu do AWS quản lý, bạn không có hệ điều hành để cài agent. Đường vào là một máy EC2 đã managed nằm cùng mạng, làm trạm trung chuyển. Đây là <strong>chuyển tiếp cổng</strong> (port forwarding): một cổng trên laptop thành miệng hầm, còn lưu lượng đi ra từ máy EC2 về phía cơ sở dữ liệu.'),
    mau('bash', `# window 1 (read only, not run here)
aws ssm start-session --target i-EXAMPLE1 \\
  --document-name AWS-StartPortForwardingSessionToRemoteHost \\
  --parameters '{"host":["labflow-stg.example.internal"],"portNumber":["5432"],"localPortNumber":["15432"]}'

# window 2
psql "host=127.0.0.1 port=15432 dbname=labflow user=readonly"`,
      `# cửa sổ 1 (đọc hiểu, chưa chạy)
aws ssm start-session --target i-EXAMPLE1 \\
  --document-name AWS-StartPortForwardingSessionToRemoteHost \\
  --parameters '{"host":["labflow-stg.example.internal"],"portNumber":["5432"],"localPortNumber":["15432"]}'

# cửa sổ 2
psql "host=127.0.0.1 port=15432 dbname=labflow user=readonly"`),
    p('Read the three parameters as a sentence: from local port 15432, go through the instance, to that host on 5432. The document name matters. The shorter <code>AWS-StartPortForwardingSession</code> reaches a port on the instance itself; only the one ending in <code>ToRemoteHost</code> goes further. If the tunnel opens but <code>psql</code> hangs, the last hop is blocked, and the RDS security group has to accept 5432 from the group of the EC2 instance.',
      'Bạn đọc ba tham số như một câu: từ cổng 15432 ở máy mình, đi qua máy EC2, tới host kia ở cổng 5432. Tên tài liệu rất quan trọng. Bản ngắn <code>AWS-StartPortForwardingSession</code> chỉ tới một cổng trên chính máy EC2; chỉ bản kết thúc bằng <code>ToRemoteHost</code> mới đi tiếp. Nếu đường hầm đã mở mà <code>psql</code> treo, chặng cuối đang bị chặn: nhóm bảo mật của RDS phải nhận 5432 từ nhóm của máy EC2.'),
    h('Who may enter which machine', 'Ai được vào máy nào'),
    p('LabFlow keeps adding machines, so a policy that lists instance IDs is out of date within a week. <strong>Attribute-based access control</strong> (ABAC) compares labels instead. Linh’s identity carries <code>env=dev</code>, each machine carries <code>env=dev</code>, <code>staging</code> or <code>prod</code>, and the rule says the two must match.',
      'LabFlow liên tục thêm máy, nên chính sách liệt kê từng mã máy sẽ lỗi thời trong một tuần. <strong>Phân quyền theo thuộc tính</strong> (ABAC) so nhãn thay vì so tên. Danh tính của Linh mang <code>env=dev</code>, mỗi máy mang <code>env=dev</code>, <code>staging</code> hoặc <code>prod</code>, và luật nói hai nhãn phải trùng.'),
    mau('json', `{
  "Version": "2012-10-17",
  "Statement": [
    { "Sid": "NodesWithMyEnv", "Effect": "Allow",
      "Action": "ssm:StartSession",
      "Resource": "arn:aws:ec2:*:111122223333:instance/*",
      "Condition": { "StringEquals": {
        "ssm:resourceTag/env": "\${aws:PrincipalTag/env}" } } },
    { "Sid": "OnlyTheShellDocument", "Effect": "Allow",
      "Action": "ssm:StartSession",
      "Resource": "arn:aws:ssm:*:111122223333:document/SSM-SessionManagerRunShell" },
    { "Sid": "OnlyMyOwnSessions", "Effect": "Allow",
      "Action": ["ssm:TerminateSession", "ssm:ResumeSession", "ssmmessages:OpenDataChannel"],
      "Resource": "arn:aws:ssm:*:*:session/*",
      "Condition": { "StringLike": {
        "ssm:resourceTag/aws:ssmmessages:session-id": "\${aws:userid}" } } }
  ]
}`),
    p('A session needs two green lights: the machine and the document. The first statement covers machines whose tag equals the caller’s tag. The second allows one document, the ordinary shell, so this person cannot open a tunnel to the database. Database staff would get the tunnel document instead. The third lets people resume and end only their own sessions; <code>ssmmessages:OpenDataChannel</code> is part of the current AWS samples, and older articles leave it out.',
      'Mở một phiên cần hai đèn xanh: máy và tài liệu. Khối đầu cho phép những máy có nhãn trùng với nhãn người gọi. Khối thứ hai chỉ mở một tài liệu là shell thường, nên người này không dựng được đường hầm tới cơ sở dữ liệu. Người phụ trách cơ sở dữ liệu sẽ nhận tài liệu đường hầm. Khối thứ ba cho mỗi người nối lại và kết thúc phiên của chính mình; mẫu hiện hành của AWS có cả <code>ssmmessages:OpenDataChannel</code>, bài viết cũ thường thiếu.'),
    loi('Someone writes <code>"Resource": "*"</code> “just to test”, and it stays. The engineer can now enter Prod and open tunnels to any host the machine can reach. The reverse mistake is subtle too: anyone who may edit tags can relabel a Prod machine as Dev and walk in. Protect <code>ec2:CreateTags</code> on the env key as carefully as the session permission.',
      'Có người viết <code>"Resource": "*"</code> để “thử cho nhanh”, rồi để luôn. Kỹ sư đó giờ vào được Prod và mở đường hầm tới mọi host mà máy với tới. Còn một lỗ kín hơn: ai sửa được tag thì dán lại nhãn Dev cho máy Prod rồi vào. Quyền <code>ec2:CreateTags</code> trên khoá env phải giữ chặt như quyền mở phiên.'),
    p('Also deny changes to the preferences document for everyone except the platform team. Otherwise a person can switch the recording off, do something, and switch it on again. Where standing access itself is a concern, Systems Manager now offers just-in-time node access: people ask for a limited window, an approval policy decides, and AWS charges for it per node and hour.',
      'Bạn cũng nên chặn việc sửa tài liệu tuỳ chọn với mọi người trừ đội nền tảng. Nếu không, ai đó có thể tắt ghi phiên, làm gì đó, rồi bật lại. Nơi nào ngại quyền vào máy tồn tại thường trực thì có thể xem tính năng cấp quyền đúng lúc (just-in-time node access) của Systems Manager: người dùng xin một khung giờ, chính sách phê duyệt quyết định, và AWS tính tiền theo máy theo giờ.'),
    h('What closing port 22 buys you', 'Đóng cổng 22 thì được gì'),
    p('In July 2024 a flaw in OpenSSH called regreSSHion (CVE-2024-6387) sent teams rushing to patch every server whose port 22 faced the internet. A fleet with no inbound SSH still had to update the package, yet it was not a target for a scanner that night. The protection moves to IAM, so a leaked access key with <code>StartSession</code> on everything would undo it. Closing the port and narrowing the policy belong together.',
      'Tháng 7/2024, một lỗ hổng OpenSSH tên regreSSHion (CVE-2024-6387) khiến nhiều đội vội vá mọi máy có cổng 22 quay ra Internet. Đội máy không mở SSH chiều vào vẫn phải cập nhật gói, nhưng đêm đó không nằm trong tầm quét. Lớp bảo vệ lúc này dồn sang IAM, nên một khoá truy cập bị lộ có quyền <code>StartSession</code> trên mọi thứ sẽ xoá sạch lợi ích đó. Đóng cổng và thu hẹp chính sách phải đi cùng nhau.'),
  ],
  may: true, phut: 30,
  viec: [
    ['Before running <code>session.js</code>, fill in a 3 × 4 table by hand: policies <em>wide</em>, <em>scoped</em> and <em>forgot</em> against the four calls at the bottom.', 'Trước khi chạy <code>session.js</code>, tự điền bảng 3 × 4: ba chính sách <em>wide</em>, <em>scoped</em>, <em>forgot</em> với bốn lời gọi ở cuối tệp.'],
    ['Run it and mark every cell you got wrong. Explain the “new-node” row in one sentence.', 'Chạy rồi đánh dấu ô nào đoán sai. Giải thích dòng “new-node” bằng một câu.'],
    ['Write a fourth policy for a database engineer: any node with matching env, tunnel document only. Test the four calls again.', 'Viết chính sách thứ tư cho kỹ sư cơ sở dữ liệu: mọi máy trùng env, chỉ được dùng tài liệu đường hầm. Thử lại bốn lời gọi.'],
  ],
  giai: [
    chay(`// session.js: a tiny IAM evaluator for ssm:StartSession (teaching model, not the real engine)
const SHELL = "SSM-SessionManagerRunShell";
const TUNNEL = "AWS-StartPortForwardingSessionToRemoteHost";
const user = { name: "linh", tags: { env: "dev" } };
const nodes = { "web-dev-1": { env: "dev" }, "web-prod-1": { env: "prod" }, "new-node": {} };

const wide = [{ nodes: "*", docs: ["*"] }];
const scoped = [
  { nodes: "*", when: (u, tags) => tags.env !== undefined && tags.env === u.tags.env },
  { docs: [SHELL] },
];
const forgot = [{ nodes: "*", when: scoped[0].when }];

const nodeOk = (p, id) => p.some((s) => s.nodes && (!s.when || s.when(user, nodes[id])));
const docOk = (p, doc) => p.some((s) => s.docs && (s.docs.includes("*") || s.docs.includes(doc)));
function start(p, id, doc = SHELL) {
  if (!nodeOk(p, id)) return "DENY  node";
  if (!docOk(p, doc)) return "DENY  document";
  return "ALLOW";
}
const calls = [["web-dev-1"], ["web-prod-1"], ["new-node"], ["web-dev-1", TUNNEL]];
for (const [label, p] of Object.entries({ wide, scoped, forgot })) {
  console.log("policy:", label);
  for (const [id, doc] of calls)
    console.log("  " + id.padEnd(11), (doc ? "tunnel" : "shell ").padEnd(7), start(p, id, doc));
}`,
`policy: wide
  web-dev-1   shell   ALLOW
  web-prod-1  shell   ALLOW
  new-node    shell   ALLOW
  web-dev-1   tunnel  ALLOW
policy: scoped
  web-dev-1   shell   ALLOW
  web-prod-1  shell   DENY  node
  new-node    shell   DENY  node
  web-dev-1   tunnel  DENY  document
policy: forgot
  web-dev-1   shell   DENY  document
  web-prod-1  shell   DENY  node
  new-node    shell   DENY  node
  web-dev-1   tunnel  DENY  document`),
    p('The wide policy allows everything, including the Prod shell and the tunnel. The scoped one refuses <code>web-prod-1</code> because the tags differ, and refuses <code>new-node</code> because it has no tag at all. That is the safe direction: a forgotten label locks people out instead of letting them in. The third policy forgets the document, so even the Dev shell is refused, which in real life looks like “I have StartSession and still get AccessDenied”.',
      'Chính sách wide cho qua tất cả, kể cả shell Prod và đường hầm. Bản scoped từ chối <code>web-prod-1</code> vì nhãn khác, và từ chối <code>new-node</code> vì máy này chưa có nhãn. Hỏng theo hướng đó là an toàn: quên dán nhãn thì bị chặn ở ngoài chứ không lọt vào. Chính sách thứ ba quên phần tài liệu nên shell Dev cũng bị từ chối, ngoài đời nó hiện ra dưới dạng “em có StartSession mà vẫn AccessDenied”.'),
    p('The database policy is <code>[scoped[0], { docs: [TUNNEL] }]</code>. Its results for the four calls are: document denied, node denied, node denied, allowed.',
      'Chính sách cho kỹ sư cơ sở dữ liệu là <code>[scoped[0], { docs: [TUNNEL] }]</code>. Kết quả bốn lời gọi lần lượt: từ chối tài liệu, từ chối máy, từ chối máy, cho phép.'),
  ],
  tuKiem: [
    [['Which log tells you that Linh ran <code>rm</code> on a file?', 'Nhật ký nào cho biết Linh đã chạy <code>rm</code> trên một tệp?'], ['The session log in S3 or CloudWatch Logs. CloudTrail only records that the session was started, by whom and on which node.', 'Nhật ký phiên trong S3 hoặc CloudWatch Logs. CloudTrail chỉ ghi phiên được mở, bởi ai và trên máy nào.']],
    [['Why can’t you start a session on the RDS database directly?', 'Vì sao không mở phiên thẳng vào RDS được?'], ['There is no operating system you control, so no agent runs there. You go through a managed instance with the remote-host port forwarding document.', 'Bạn không kiểm soát hệ điều hành ở đó nên không có agent. Phải đi qua một máy managed bằng tài liệu chuyển tiếp cổng tới máy đích ở xa.']],
    [['The tunnel says it is waiting for connections, but the SQL client hangs. Where is the fault?', 'Đường hầm báo đang chờ kết nối nhưng công cụ SQL treo. Lỗi ở đâu?'], ['Most likely between the instance and the database: the RDS security group does not allow 5432 from the instance’s group. The first half of the path clearly works.', 'Nhiều khả năng ở chặng từ máy EC2 tới cơ sở dữ liệu: nhóm bảo mật RDS chưa cho 5432 từ nhóm của máy. Nửa đầu của đường rõ ràng đã chạy.']],
    [['Why does a session need permission on a document as well as on a node?', 'Vì sao mở phiên cần quyền trên tài liệu, không chỉ trên máy?'], ['The document defines what kind of session it is. Limiting it is how you give someone a shell without a database tunnel, or the other way round.', 'Tài liệu quyết định đây là loại phiên gì. Giới hạn nó là cách bạn cho một người vào shell mà không cho mở đường hầm cơ sở dữ liệu, hoặc ngược lại.']],
  ],
  phongVan: [
    [['Why would you choose Session Manager over a bastion?', 'Vì sao chọn Session Manager thay cho bastion?'], ['“There is no inbound port, no public host to patch and no key files. Access is an IAM decision, so removing a person is one change, and I can keep session logs. I would still mention the limits: it depends on the agent and the network path, and tunnelled traffic isn’t recorded.”', '“Không cổng vào, không máy công khai phải vá, không tệp khoá. Quyền vào nằm ở IAM nên gỡ một người chỉ cần một thay đổi, và em lưu được nhật ký phiên. Em vẫn sẽ nói cả giới hạn: nó phụ thuộc agent với đường mạng, và lưu lượng qua đường hầm không được ghi.”']],
    [['A developer can open a shell in Prod although the policy uses tags. How could that happen?', 'Chính sách dùng tag mà lập trình viên vẫn vào được shell Prod. Vì sao có thể như vậy?'], ['“I’d look for a second policy with a wildcard, because allows add up. Then I’d check who can change tags, since a relabelled machine passes the condition. CloudTrail shows both the CreateTags call and the session start, so I can put them in order.”', '“Em tìm xem có chính sách thứ hai dùng dấu sao không, vì các quyền cho phép cộng dồn. Rồi em xem ai sửa được tag, vì máy bị dán lại nhãn sẽ qua điều kiện. CloudTrail có cả lời gọi CreateTags lẫn lúc mở phiên nên em xếp lại được thứ tự.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-4-3-run-command-automation', '4.3 — Run Command and Automation runbooks', '4.3 — Run Command và Automation runbook'),
  lien: [
    link('cloud-aws', 'aws-3-6-vao-may', 'Bastion, SSM and flow logs', 'Bastion, SSM và flow logs'),
    link('cloud-aws', 'aws-1-2-doc-policy', 'Reading IAM policies', 'Đọc policy IAM'),
    link('linux-bash', 'lnx-9-3-ssh', 'SSH keys and tunnels', 'SSH: khoá và đường hầm'),
    link('aws-devops-pro', 'adp-7-1-cloudtrail', 'CloudTrail in depth', 'CloudTrail đi sâu'),
  ],
});
