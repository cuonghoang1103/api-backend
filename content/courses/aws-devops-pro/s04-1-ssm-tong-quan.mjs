import { bai, p, h, soDo, loi, link, chay, bang, mau } from './_chung.mjs';

export const ssmTongQuan = bai({
  lead: ['It is your first week and a senior engineer asks for the application log on one of LabFlow’s servers. There is no bastion and nobody hands out SSH keys. You open Systems Manager, and the machine is missing from the list even though EC2 says it is running. After this lesson you can explain what makes a machine appear there, find the broken layer in a few minutes, and bring in a server that does not live on AWS.',
    'Tuần đầu đi làm, anh dẫn dắt nhờ bạn lấy nhật ký ứng dụng trên một máy chủ của LabFlow. Dự án không có máy bastion và không ai phát khoá SSH. Bạn mở Systems Manager thì không thấy máy đó trong danh sách, dù EC2 vẫn báo đang chạy. Học xong bài này, bạn giải thích được điều gì khiến một máy hiện lên ở đây, tìm ra tầng bị hỏng trong vài phút, và đăng ký được cả máy chủ nằm ngoài AWS.'],
  noiDung: [
    h('A door that opens from the inside', 'Cánh cửa mở từ bên trong'),
    p('With SSH, every server keeps a door facing the street: port 22 listens, and each engineer carries a key. One lost laptop means changing locks on every machine. AWS Systems Manager (SSM) turns the direction around. A small program on the server, the <strong>SSM Agent</strong>, calls out to AWS over HTTPS on port 443 and asks whether there is work to do. Nothing on the machine has to accept a connection from outside.',
      'Với SSH, mỗi máy chủ có một cánh cửa quay ra đường: cổng 22 luôn chờ người gõ, còn mỗi kỹ sư giữ một chìa khoá. Mất một chiếc laptop là phải thay ổ trên mọi máy. AWS Systems Manager (SSM) đảo chiều kết nối. Một chương trình nhỏ trên máy chủ, gọi là <strong>SSM Agent</strong>, tự gọi ra AWS qua HTTPS cổng 443 để hỏi xem có việc gì cần làm. Máy không phải nhận kết nối nào từ ngoài vào.'),
    p('A machine that has registered this way is a <strong>managed node</strong>. That status is the entry ticket for the whole chapter: opening a shell, running a command on a hundred machines, installing patches, collecting a software inventory. We will follow one fleet from lesson to lesson. LabFlow, a lab-booking product, runs 20 EC2 instances: 12 in Prod, 5 in Staging and 3 in Dev, plus one small server that prints sample labels in a real laboratory.',
      'Máy đã đăng ký theo cách này gọi là <strong>managed node</strong> (nút được quản lý). Có trạng thái đó thì mới làm được những việc còn lại của chương: mở shell, chạy một lệnh trên trăm máy, cài bản vá, kiểm kê phần mềm. Cả chương sẽ đi cùng một đội máy. LabFlow, sản phẩm đặt lịch phòng thí nghiệm, chạy 20 máy EC2: 12 máy Prod, 5 máy Staging, 3 máy Dev, cộng thêm một máy nhỏ chuyên in nhãn mẫu đặt ngay tại phòng lab.'),
    h('Three layers, and all of them must hold', 'Ba tầng, thiếu tầng nào cũng hỏng'),
    soDo('A[SSM Agent running] --> B[Credentials]\n  B --> C[HTTPS 443 outbound]\n  C --> D[Systems Manager]\n  D --> E[Managed node: Online]',
      'A[SSM Agent đang chạy] --> B[Danh tính]\n  B --> C[HTTPS 443 đi ra]\n  C --> D[Systems Manager]\n  D --> E[Managed node: Online]'),
    p('The first layer is the agent itself. Amazon Linux and many images published by AWS ship with it, while a home-made or minimal image may not. On Amazon Linux you check it with <code>systemctl status amazon-ssm-agent</code>. On Ubuntu images where it came as a snap, the command is <code>sudo snap services amazon-ssm-agent</code>. Its log lives in <code>/var/log/amazon/ssm</code>, and that file usually names the failing layer for you.',
      'Tầng đầu là chính agent. Amazon Linux và nhiều ảnh máy do AWS phát hành đã cài sẵn, còn ảnh tự dựng hoặc bản tối giản thì có thể chưa có. Trên Amazon Linux, bạn kiểm bằng <code>systemctl status amazon-ssm-agent</code>. Với ảnh Ubuntu cài agent dạng snap, lệnh là <code>sudo snap services amazon-ssm-agent</code>. Nhật ký nằm ở <code>/var/log/amazon/ssm</code>, và thường chỉ thẳng tầng nào đang hỏng.'),
    p('The second layer is identity. The agent has to prove it may register this machine. On EC2 the classic way is an <strong>IAM role</strong>, a set of permissions, attached through an <strong>instance profile</strong>, the holder that lets EC2 carry exactly one role. The console creates both with the same name, which hides the difference. In Terraform or CloudFormation you declare two resources, and forgetting the second is a very common first bug. The agent then reads short-lived credentials from the metadata address <code>169.254.169.254</code>.',
      'Tầng hai là danh tính. Agent phải chứng minh nó được phép đăng ký máy này. Trên EC2, cách quen thuộc là một <strong>IAM role</strong> (tập quyền) gắn vào máy qua <strong>instance profile</strong>, chiếc vỏ giúp EC2 mang đúng một role. Console tạo cả hai cùng tên nên bạn khó nhận ra chúng khác nhau. Viết bằng Terraform hay CloudFormation thì phải khai hai tài nguyên, và quên cái thứ hai là lỗi đầu tay rất hay gặp. Sau đó agent đọc chứng thực ngắn hạn từ địa chỉ metadata <code>169.254.169.254</code>.'),
    p('There is a newer option: <strong>Default Host Management Configuration</strong>. You turn it on once per account and Region, and instances can register without an instance profile. It needs IMDSv2 (the metadata version that demands a session token) and agent 3.2.582.0 or later. One detail surprises people: if an existing instance profile already allows <code>ssm:UpdateInstanceInformation</code>, the agent uses that profile first and ignores the default.',
      'Có một lựa chọn mới hơn là <strong>Default Host Management Configuration</strong>. Bạn bật một lần cho mỗi tài khoản và Region, máy EC2 đăng ký được mà không cần instance profile. Điều kiện là dùng IMDSv2 (bản metadata đòi thẻ phiên) và agent từ 3.2.582.0. Có một chi tiết hay làm người ta bất ngờ: nếu máy đã có instance profile cho phép <code>ssm:UpdateInstanceInformation</code>, agent dùng profile đó trước và bỏ qua cấu hình mặc định.'),
    p('The third layer is the network. The agent needs outbound 443, through a NAT gateway or through private endpoints. If a network ACL blocks the ephemeral ports used by replies, requests leave but answers never return, and it looks exactly like a dead agent.',
      'Tầng ba là đường mạng. Agent cần đi ra được cổng 443, qua NAT gateway hoặc qua endpoint riêng. Nếu network ACL chặn dải cổng tạm mà gói trả lời dùng, yêu cầu đi ra được nhưng câu trả lời không về, nhìn từ ngoài không khác gì agent đã chết.'),
    h('Reading the role line by line', 'Đọc role từng dòng'),
    mau('yaml', `Resources:
  NodeRole:
    Type: AWS::IAM::Role
    Properties:
      AssumeRolePolicyDocument:
        Version: "2012-10-17"
        Statement:
          - Effect: Allow
            Principal: { Service: ec2.amazonaws.com }
            Action: sts:AssumeRole
      ManagedPolicyArns:
        - arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore
  NodeProfile:
    Type: AWS::IAM::InstanceProfile
    Properties:
      Roles: [!Ref NodeRole]`),
    p('<code>Principal</code> says who may wear this role: the EC2 service, not a person. <code>ManagedPolicyArns</code> attaches the policy AWS maintains for this job. <code>NodeProfile</code> is the holder, and <code>Roles</code> accepts a single entry even though it looks like a list. If a machine needs more permissions, you add policies to the same role.',
      '<code>Principal</code> nói ai được khoác role này: dịch vụ EC2, không phải một con người. <code>ManagedPolicyArns</code> gắn chính sách AWS bảo trì sẵn cho đúng việc này. <code>NodeProfile</code> là chiếc vỏ, và <code>Roles</code> chỉ nhận một phần tử dù trông như danh sách. Khi máy cần thêm quyền, bạn gắn thêm chính sách vào chính role đó.'),
    p('Old tutorials still mention <code>AmazonEC2RoleforSSM</code>. AWS marks it as on its way out and points to <code>AmazonSSMManagedInstanceCore</code>. The newer one is much smaller, but read it once before calling it minimal: it allows <code>ssm:GetParameter</code> and <code>ssm:GetParameters</code> on every resource. In lesson 4.5 we will store LabFlow’s database password in Parameter Store, so any process on any node could ask for it. Teams that care write their own version of the policy with those two actions limited to a path. The policy behind Default Host Management leaves them out entirely.',
      'Tài liệu cũ còn nhắc <code>AmazonEC2RoleforSSM</code>. AWS ghi rõ chính sách này sắp bị bỏ và chỉ sang <code>AmazonSSMManagedInstanceCore</code>. Bản mới gọn hơn nhiều, nhưng bạn nên đọc một lần trước khi gọi nó là tối thiểu: nó cho phép <code>ssm:GetParameter</code> và <code>ssm:GetParameters</code> trên mọi tài nguyên. Ở bài 4.5, mật khẩu cơ sở dữ liệu của LabFlow sẽ nằm trong Parameter Store, nghĩa là tiến trình bất kỳ trên máy bất kỳ đều có thể hỏi lấy. Đội cẩn thận sẽ viết bản riêng, giới hạn hai hành động đó theo đường dẫn. Chính sách đi kèm Default Host Management thì không có hai quyền này.'),
    h('A private subnet with no way out', 'Subnet riêng không có lối ra Internet'),
    p('LabFlow’s Prod subnets have no internet route at all. A machine there reaches Systems Manager through an <strong>interface VPC endpoint</strong>, a network card inside your VPC that leads to one AWS service. You need one for <code>ssm</code> and one for <code>ssmmessages</code>. Lists you find online also include <code>ec2messages</code>. Since agent 3.3.40.0 the <code>ssmmessages</code> path is preferred, and Regions launched from 2024 on do not offer the old one, so it only matters for outdated agents.',
      'Các subnet Prod của LabFlow không có đường ra Internet. Máy ở đó gọi Systems Manager qua <strong>interface VPC endpoint</strong>, một card mạng nằm trong VPC của bạn và dẫn thẳng tới một dịch vụ AWS. Bạn cần một cái cho <code>ssm</code> và một cái cho <code>ssmmessages</code>. Danh sách trên mạng thường kèm <code>ec2messages</code>. Từ agent 3.3.40.0, đường <code>ssmmessages</code> được ưu tiên, còn các Region mở từ năm 2024 không có đường cũ nữa, nên nó chỉ còn ý nghĩa với agent lạc hậu.'),
    p('Two switches decide whether those endpoints work. <strong>Private DNS</strong> makes the usual service name resolve to the private address; without it the agent keeps dialling the public one and times out. The endpoint also has its own security group, and that group must accept 443 from the nodes. If machines download patches or ship logs to S3, add a gateway endpoint for S3 as well. Interface endpoints are billed per hour and per Availability Zone, so check the price before you create a set for every VPC.',
      'Endpoint chạy hay không còn tuỳ hai chỗ. <strong>Private DNS</strong> khiến tên dịch vụ quen thuộc trỏ về địa chỉ riêng; tắt nó thì agent vẫn gọi địa chỉ công cộng rồi hết giờ chờ. Endpoint cũng có nhóm bảo mật của chính nó, và nhóm này phải nhận cổng 443 từ các máy. Nếu máy tải bản vá hoặc đẩy nhật ký lên S3, bạn thêm gateway endpoint cho S3. Interface endpoint tính tiền theo giờ và theo từng Availability Zone, nên xem giá trước khi dựng một bộ cho mỗi VPC.'),
    loi('An engineer puts the 443 rule on the instance’s security group as <em>inbound</em>, because the console says “allow HTTPS”. The agent still cannot connect, and now the server has an open port it never needed. The rule belongs on the endpoint’s group as inbound, and on the instance as outbound.',
      'Kỹ sư mở cổng 443 <em>chiều vào</em> trên nhóm bảo mật của máy chủ, vì đọc hướng dẫn thấy ghi “cho phép HTTPS”. Agent vẫn không kết nối được, còn máy chủ lại có thêm một cổng mở vô ích. Luật chiều vào phải nằm ở nhóm của endpoint; phía máy chủ chỉ cần chiều ra.'),
    h('The label printer is not on AWS', 'Máy in nhãn không nằm trên AWS'),
    p('The laboratory’s label server has no metadata address, so it cannot carry an instance profile. It joins through a <strong>hybrid activation</strong>. You create an IAM role that trusts <code>ssm.amazonaws.com</code>, ask for an activation with an expiry and a machine limit, and receive an ID plus a code that is shown once. On the server you install the agent and register it with that pair. The new node’s name starts with <code>mi-</code> instead of <code>i-</code>. The commands below are for reading; they were not run for this lesson.',
      'Máy in nhãn ở phòng lab không có địa chỉ metadata nên không mang instance profile được. Nó gia nhập qua <strong>hybrid activation</strong>. Bạn tạo một IAM role tin cậy <code>ssm.amazonaws.com</code>, xin một lượt kích hoạt có hạn dùng và giới hạn số máy, rồi nhận về một ID cùng một mã chỉ hiện một lần. Trên máy, bạn cài agent và đăng ký bằng cặp đó. Tên nút mới bắt đầu bằng <code>mi-</code> thay vì <code>i-</code>. Hai lệnh dưới đây để đọc hiểu, chưa chạy.'),
    mau('bash', `# on the admin machine (read only, not run here)
aws ssm create-activation --iam-role LabHybridRole \\
  --registration-limit 1 --default-instance-name label-printer

# on the label server
sudo amazon-ssm-agent -register -code "<code>" -id "<id>" -region "<region>"`,
      `# trên máy quản trị (đọc hiểu, chưa chạy)
aws ssm create-activation --iam-role LabHybridRole \\
  --registration-limit 1 --default-instance-name label-printer

# trên máy in nhãn
sudo amazon-ssm-agent -register -code "<mã>" -id "<id>" -region "<vùng>"`),
    p('Pricing here changed in 2026, and many articles have not caught up. The old split between a free standard tier of 1,000 machines and a paid advanced tier is gone. Since 30 September 2026, nodes outside EC2 pay per use for two features: $0.05 for each Session Manager session and $0.002 for each Run Command invocation. On EC2 both stay free of extra charge. For one printer that is pocket money; for 500 shop-floor machines running a command every ten minutes, do the multiplication first.',
      'Cách tính tiền phần này đổi trong năm 2026, nhiều bài viết chưa cập nhật. Kiểu chia bậc cũ, bậc chuẩn miễn phí 1.000 máy và bậc nâng cao trả tiền, đã bị bỏ. Từ 30/09/2026, máy ngoài EC2 trả theo lượt dùng cho hai tính năng: 0,05 USD mỗi phiên Session Manager và 0,002 USD mỗi lượt Run Command. Trên EC2, cả hai vẫn không thêm phí. Với một máy in thì không đáng kể; với 500 máy ở xưởng chạy lệnh mười phút một lần, bạn nên nhân thử trước.'),
    h('Finding the broken layer', 'Tìm tầng bị hỏng'),
    p('Back to the missing machine. Work from the cheapest check to the most expensive one. Is the console showing the right Region? Is the agent running? Does the instance have a profile, and does the role trust EC2? Can it reach 443, by NAT or by endpoint? Is the clock right, since signed requests are rejected when it drifts? AWS also publishes a runbook, <code>AWSSupport-TroubleshootManagedInstance</code>, that walks through similar checks.',
      'Quay lại chiếc máy bị thiếu. Bạn đi từ phép kiểm rẻ nhất tới đắt nhất. Console đang mở đúng Region chưa? Agent có chạy không? Máy có instance profile chưa, role có tin cậy EC2 không? Máy ra được 443 không, qua NAT hay qua endpoint? Đồng hồ có đúng không, vì yêu cầu ký số sẽ bị từ chối khi giờ lệch? AWS cũng có runbook <code>AWSSupport-TroubleshootManagedInstance</code> đi qua những phép kiểm tương tự.'),
    loi('Someone attaches a profile to a running instance, refreshes the list ten seconds later, sees nothing and starts changing the network. The agent backs off between attempts, so the fix may already be right. Restart the agent or wait a few minutes before touching a second layer; otherwise you will not know which change worked.',
      'Có người gắn profile cho máy đang chạy, mười giây sau tải lại danh sách không thấy gì liền quay sang sửa mạng. Agent giãn thời gian giữa các lần thử, nên bản sửa có thể đã đúng. Bạn khởi động lại agent hoặc chờ vài phút rồi mới động vào tầng khác; nếu không, bạn sẽ không biết thay đổi nào có tác dụng.'),
    h('The ticket works for attackers too', 'Tấm vé này kẻ xấu cũng dùng được'),
    p('In the 2019 Capital One breach, a server-side request forgery flaw let an attacker read the credentials of an over-privileged role and then a large amount of S3 data. The lesson applies here: require IMDSv2, and give node roles only what the agent needs. The other half concerns people. Whoever may call <code>ssm:SendCommand</code> on every node can run commands as root across the fleet without ever touching port 22. Lessons 4.2 and 4.3 show how to narrow that with tags.',
      'Trong vụ Capital One năm 2019, một lỗi giả mạo yêu cầu phía máy chủ (SSRF) giúp kẻ tấn công lấy được chứng thực của một role quá rộng, rồi đọc lượng lớn dữ liệu S3. Bài học dùng được ngay ở đây: bắt buộc IMDSv2, và chỉ cấp cho role của máy những gì agent cần. Nửa còn lại nằm ở con người. Ai gọi được <code>ssm:SendCommand</code> trên mọi máy là chạy được lệnh quyền root trên cả đội mà không đụng tới cổng 22. Bài 4.2 và 4.3 sẽ thu hẹp quyền này bằng tag.'),
  ],
  may: true, phut: 25,
  viec: [
    ['Copy the five machines from <code>managed.js</code> onto paper. Before running anything, write down which layer you think breaks each one.', 'Chép năm máy trong <code>managed.js</code> ra giấy. Trước khi chạy, ghi tầng nào bạn nghĩ đang hỏng ở từng máy.'],
    ['Run <code>node managed.js</code> and compare. Then fix the data of the four failing machines until the last line reads 5/5.', 'Chạy <code>node managed.js</code> rồi đối chiếu. Sau đó sửa dữ liệu của bốn máy hỏng tới khi dòng cuối in 5/5.'],
    ['Add a sixth machine that breaks because private DNS is off, and a check for Default Host Management: no profile is fine when the default is on, IMDSv2 is used and the agent is new enough.', 'Thêm máy thứ sáu hỏng vì tắt private DNS, và thêm phép kiểm Default Host Management: không có profile vẫn ổn nếu cấu hình mặc định bật, dùng IMDSv2 và agent đủ mới.'],
  ],
  giai: [
    chay(`// managed.js: which LabFlow machines will show up as managed nodes, and why not?
const nodes = [
  { name: "web-prod-1",   agent: "active",  imds: true,  policy: "core",   exit: "nat" },
  { name: "web-prod-2",   agent: "active",  imds: true,  policy: null,     exit: "nat" },
  { name: "worker-stg-1", agent: "stopped", imds: true,  policy: "core",   exit: "nat" },
  { name: "db-tools-1",   agent: "active",  imds: true,  policy: "core",   exit: "endpoint",
    endpoints: { ssm: 1, ssmmessages: 1 }, privateDns: true, endpointIngress: [] },
  { name: "report-dev-1", agent: "active",  imds: true,  policy: "core",   exit: "endpoint",
    endpoints: { ssm: 1 }, privateDns: true, endpointIngress: [443] },
];
function check(n) {
  if (n.agent !== "active") return "layer 1: agent is " + n.agent;
  if (!n.imds) return "layer 2: metadata service unreachable";
  if (n.policy !== "core") return "layer 2: no credentials for ssm:UpdateInstanceInformation";
  if (n.exit === "nat") return "ok";
  const missing = ["ssm", "ssmmessages"].filter((e) => !n.endpoints[e]);
  if (missing.length) return "layer 3: missing endpoint " + missing.join(", ");
  if (!n.privateDns) return "layer 3: private DNS is off";
  if (!n.endpointIngress.includes(443)) return "layer 3: endpoint security group blocks 443";
  return "ok";
}
for (const n of nodes) {
  const r = check(n);
  console.log(n.name.padEnd(13), r === "ok" ? "MANAGED" : "MISSING", r === "ok" ? "" : "<- " + r);
}
console.log("managed:", nodes.filter((n) => check(n) === "ok").length + "/" + nodes.length);`,
`web-prod-1    MANAGED 
web-prod-2    MISSING <- layer 2: no credentials for ssm:UpdateInstanceInformation
worker-stg-1  MISSING <- layer 1: agent is stopped
db-tools-1    MISSING <- layer 3: endpoint security group blocks 443
report-dev-1  MISSING <- layer 3: missing endpoint ssmmessages
managed: 1/5`),
    p('Only the first machine is healthy. To reach 5/5, give <code>web-prod-2</code> a policy, start the agent on <code>worker-stg-1</code>, let 443 into the endpoint group of <code>db-tools-1</code>, and add <code>ssmmessages</code> for <code>report-dev-1</code>. Notice that <code>check</code> stops at the first broken layer. Real machines may have two faults, which is why you run the check again after each fix.',
      'Chỉ máy đầu khoẻ. Muốn đủ 5/5, bạn cấp chính sách cho <code>web-prod-2</code>, bật agent trên <code>worker-stg-1</code>, cho cổng 443 vào nhóm bảo mật endpoint của <code>db-tools-1</code> và thêm <code>ssmmessages</code> cho <code>report-dev-1</code>. Hàm <code>check</code> dừng ở tầng hỏng đầu tiên. Máy thật có thể dính hai lỗi, nên sửa xong một chỗ bạn kiểm lại từ đầu.'),
    p('For the last task, the credentials line becomes “policy is core, or (default is on, IMDSv2 is required and the agent version is at least 3.2.582.0)”. Compare versions number by number: as text, “3.10” sorts before “3.2”.',
      'Ở việc cuối, dòng kiểm danh tính thành “có chính sách core, hoặc (cấu hình mặc định bật, bắt buộc IMDSv2 và agent từ 3.2.582.0)”. Bạn so phiên bản theo từng con số: so như chuỗi chữ thì “3.10” lại đứng trước “3.2”.'),
  ],
  tuKiem: [
    [['Does a managed node need port 22 or 443 open inbound?', 'Managed node có cần mở cổng 22 hay 443 chiều vào không?'], ['No. The agent starts every connection itself, outbound on 443. An inbound rule adds risk and fixes nothing.', 'Không. Agent tự mở mọi kết nối, đi ra cổng 443. Thêm luật chiều vào chỉ tăng rủi ro, không sửa được gì.']],
    [['What is the difference between a role and an instance profile?', 'Role khác instance profile ở đâu?'], ['The role holds the permissions; the profile is the holder that attaches one role to EC2. The console makes both, but in code you must declare each of them.', 'Role chứa quyền; profile là vỏ gắn một role vào EC2. Console tạo cả hai giúp bạn, còn viết bằng mã thì phải khai từng cái.']],
    [['A Prod node without internet has endpoints for ssm and ssmmessages but still fails. Name two likely causes.', 'Máy Prod không có Internet, đã có endpoint ssm và ssmmessages mà vẫn hỏng. Nêu hai nguyên nhân dễ gặp.'], ['Private DNS is off, so the name still resolves to a public address; or the endpoint’s security group does not accept 443 from the node. Both leave the agent waiting until it times out.', 'Private DNS đang tắt nên tên vẫn trỏ ra địa chỉ công cộng; hoặc nhóm bảo mật của endpoint không nhận 443 từ máy. Cả hai đều khiến agent chờ tới hết giờ.']],
    [['Why look twice at AmazonSSMManagedInstanceCore if it is the recommended policy?', 'AmazonSSMManagedInstanceCore là chính sách được khuyên dùng, sao vẫn cần đọc kỹ?'], ['It allows reading parameters on every resource. If secrets live in Parameter Store, you probably want a custom version limited to the path each node needs.', 'Nó cho đọc parameter trên mọi tài nguyên. Nếu bí mật nằm trong Parameter Store, bạn nên có bản riêng giới hạn theo đường dẫn từng máy cần.']],
    [['How does a server in an office become a managed node?', 'Máy chủ đặt ở văn phòng thành managed node bằng cách nào?'], ['Through a hybrid activation: a service role, a limited activation ID and code, then registration by the agent. It appears with an mi- identifier because it has no EC2 metadata.', 'Qua hybrid activation: một service role, cặp ID và mã có giới hạn, rồi agent đăng ký. Nó hiện với mã mi- vì không có metadata của EC2.']],
  ],
  phongVan: [
    [['An EC2 instance is running but does not show up in Systems Manager. What do you check?', 'EC2 đang chạy mà không hiện trong Systems Manager, bạn kiểm gì?'], ['“First the Region, because it takes two seconds. Then I go up the layers: is the agent running, does it have credentials through a profile or the default host configuration, and can it reach ssm and ssmmessages on 443. I read the agent log before I change anything, and I change one layer at a time.”', '“Trước hết em xem Region, vì chỉ mất hai giây. Sau đó em đi theo tầng: agent có chạy không, có danh tính qua profile hay cấu hình mặc định không, và có ra được ssm với ssmmessages ở cổng 443 không. Em đọc nhật ký của agent trước khi sửa, và mỗi lần chỉ sửa một tầng.”']],
    [['How would you bring 200 on-premises servers under the same management?', 'Bạn đưa 200 máy chủ tại chỗ vào cùng một nơi quản lý thế nào?'], ['“With hybrid activations: short expiry, a registration limit close to the batch size, and a service role with few permissions. I would tag nodes by site at registration. I would also estimate cost, because since late 2026 sessions and Run Command are charged per use outside EC2.”', '“Em dùng hybrid activation: hạn ngắn, giới hạn số máy sát với từng đợt, service role ít quyền. Em gắn tag theo địa điểm ngay lúc đăng ký. Em cũng ước tính tiền trước, vì từ cuối năm 2026, phiên và Run Command trên máy ngoài EC2 tính theo lượt.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-4-2-session-manager', '4.2 — Session Manager: a shell without open ports', '4.2 — Session Manager: vào shell không mở cổng'),
  lien: [
    link('cloud-aws', 'aws-3-6-vao-may', 'Reaching private machines', 'Vào máy private'),
    link('cloud-aws', 'aws-3-4-nat-endpoint', 'NAT gateway and VPC endpoints', 'NAT gateway và VPC endpoint'),
    link('cloud-container-security', 'ccs-1-3-metadata', 'The metadata service and IMDSv2', 'Dịch vụ metadata và IMDSv2'),
    link('cloud-architecture', 'cloudarch-3-3-privatelink', 'PrivateLink at scale', 'PrivateLink ở quy mô lớn'),
  ],
});
