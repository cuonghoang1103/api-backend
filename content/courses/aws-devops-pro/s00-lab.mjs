import { bai, p, h, soDo, loi, link, chay, mau, bang } from './_chung.mjs';

export const lab = bai({
  lead: ['It’s Sunday night. You spent the afternoon building LabFlow’s network on AWS, closed the laptop, and forgot the NAT gateway. Nothing crashes and nobody calls. The meter simply keeps running until the invoice arrives. Before we build a single pipeline, you’ll put four guardrails around the practice account: a locked root user, a budget that speaks early, a named command-line profile, and tags that let you find everything again.',
    'Tối chủ nhật, bạn vừa dựng xong mạng cho LabFlow trên AWS, gập máy lại và quên mất cổng NAT. Không có gì sập, cũng chẳng ai gọi. Đồng hồ tính tiền cứ thế chạy cho tới ngày hoá đơn về. Trước khi dựng đường ống đầu tiên, bạn sẽ đặt bốn hàng rào quanh tài khoản luyện tập: khoá tài khoản gốc, ngân sách biết báo sớm, hồ sơ dòng lệnh có tên và bộ nhãn giúp tìm lại mọi thứ mình đã tạo.'],
  noiDung: [
    h('An account you can afford to break', 'Một tài khoản được phép làm hỏng'),
    p('LabFlow is the lab and equipment booking system we’ll ship throughout this course: a React front end, an API, PostgreSQL, Redis and files in S3. You’ll create and destroy its infrastructure many times. That’s only comfortable in a sandbox, an account that holds no customer data and no production workload.',
      'LabFlow là hệ thống đặt phòng lab và mượn thiết bị mà ta sẽ phát hành suốt khoá: giao diện React, một API, PostgreSQL, Redis và tệp trên S3. Bạn sẽ tạo rồi xoá hạ tầng của nó rất nhiều lần. Muốn làm thoải mái, bạn cần một tài khoản riêng để thử (sandbox), không chứa dữ liệu khách và không chạy thứ gì đang phục vụ người dùng.'),
    p('Every AWS account starts with a root user that can do anything, including closing the account. Think of it as the deed to a house. You keep the deed in a safe and carry an ordinary key. In practice that means turning on multi-factor authentication (MFA), making sure root has no access keys, and signing in day to day with a less powerful identity. Root comes out only for the few jobs that require it.',
      'Tài khoản AWS nào cũng bắt đầu bằng một người dùng gốc (root user) có toàn quyền, kể cả quyền đóng tài khoản. Nó giống sổ đỏ của căn nhà: cất trong két, còn hằng ngày bạn mang chìa khoá thường. Cụ thể là bật xác thực đa yếu tố (MFA), kiểm tra tài khoản gốc không có khoá truy cập nào, rồi đăng nhập hằng ngày bằng một danh tính ít quyền hơn. Tài khoản gốc chỉ dùng cho vài việc bắt buộc phải có nó.'),
    p('If you’re opening a new account today, AWS asks you to choose between a free plan and a paid plan. New customers get 100 US dollars in credits and can earn up to 100 more. The free plan ends after six months or when the credits run out, whichever comes first, and the account then closes unless you upgrade. Older tutorials describe a twelve-month free tier, so check the page you’re reading against the date it was written.',
      'Nếu mở tài khoản mới lúc này, bạn được chọn gói miễn phí hoặc gói trả phí. Khách mới có 100 đô la tín dụng và có thể nhận thêm tối đa 100 nữa. Gói miễn phí hết hạn sau sáu tháng hoặc khi tiêu hết tín dụng, tuỳ điều nào tới trước, rồi tài khoản đóng lại nếu bạn không nâng cấp. Nhiều bài hướng dẫn cũ vẫn nói về mười hai tháng miễn phí, vì vậy bạn nhớ xem ngày viết của trang mình đang đọc.'),
    h('A budget warns you, it doesn’t stop the meter', 'Ngân sách biết báo, không biết tắt máy'),
    p('AWS Budgets compares your spending with a limit and sends an email or an SNS message when you cross a threshold. For this course, a monthly budget of 5 US dollars with alerts at 50%, 80% and 100% is a sensible start. Set them on actual cost, and add a forecast alert too. The forecast needs roughly five weeks of usage before it can say anything, so in a brand-new account the actual-cost alerts do all the work. The zero-spend template is a good second budget because it notifies you once spending goes beyond the free limits.',
      'AWS Budgets so số tiền đã tiêu với một hạn mức, rồi gửi thư hoặc tin SNS khi bạn chạm ngưỡng. Với khoá này, ngân sách 5 đô la mỗi tháng kèm ba mốc 50%, 80% và 100% là vừa. Bạn đặt mốc theo chi phí thực tế và thêm một mốc dự báo. Phần dự báo cần khoảng năm tuần dữ liệu mới lên tiếng, nên ở tài khoản mới tinh, các mốc thực tế gánh hết việc. Mẫu zero-spend cũng đáng tạo thêm, vì nó báo khi chi tiêu vượt phần miễn phí.'),
    p('Billing data is refreshed at least once a day, which leaves a gap. Suppose a mistake costs 4 dollars an hour from midnight and the data catches up at noon. You’re at 48 dollars when the 5-dollar alert lands. If you need something to happen automatically, attach a budget action, which can apply a restrictive policy or stop chosen EC2 and RDS instances. An Auto Scaling group will happily replace an instance that the action stopped, so even that has limits.',
      'Dữ liệu thanh toán được cập nhật ít nhất mỗi ngày một lần, nghĩa là có khoảng trễ. Giả sử một lỗi tốn 4 đô la mỗi giờ bắt đầu lúc nửa đêm, còn dữ liệu tới trưa mới cập nhật. Lúc thư báo ngưỡng 5 đô la tới nơi, bạn đã tiêu 48 đô la. Muốn có hành động tự động, bạn gắn thêm budget action để áp một chính sách siết quyền hoặc dừng những máy EC2, RDS đã chọn. Nhưng nếu máy nằm trong Auto Scaling group, nhóm sẽ tạo máy khác thế vào, nên cách này cũng có giới hạn.'),
    loi('A student sets a 5-dollar budget because they think it caps the bill, then leaves a database running over a holiday. The email arrives after the money is gone. Read a budget as a smoke detector: it needs someone nearby, and cleaning up after each session is still the real protection.',
      'Một bạn đặt ngân sách 5 đô la vì nghĩ hoá đơn sẽ dừng ở đó, rồi để cơ sở dữ liệu chạy qua kỳ nghỉ. Thư báo tới khi tiền đã mất. Ngân sách giống đầu báo khói: nó cần có người ở gần, còn thứ bảo vệ bạn thật sự vẫn là dọn dẹp sau mỗi buổi.'),
    h('One region, one place to look', 'Một vùng, một chỗ để tìm'),
    p('A Region is a geographic area with its own data centres, and most consoles show one Region at a time. That’s how people stop everything in Singapore and still pay for a machine in Frankfurt. This course uses <code>ap-southeast-1</code> everywhere. Regions launched after March 2019 are off until you enable them, so leave those off.',
      'Vùng (Region) là một khu vực địa lý có các trung tâm dữ liệu riêng, và phần lớn màn hình quản trị chỉ hiện từng vùng một. Vì thế mới có chuyện tắt sạch ở Singapore mà vẫn trả tiền cho cái máy ở Frankfurt. Khoá này dùng <code>ap-southeast-1</code> ở mọi nơi. Những vùng mở sau tháng 3/2019 mặc định đang tắt, bạn cứ để nguyên như vậy.'),
    p('Companies with many accounts enforce this through AWS Organizations. A service control policy (SCP) sets the outer limit of what an account may do. The fragment below denies any call whose requested Region isn’t Singapore. The <code>NotAction</code> line matters: IAM, billing and other global services answer from outside your Region, and without the exception you’d lock people out of them. The real list that AWS publishes is much longer.',
      'Công ty có nhiều tài khoản thì ép quy tắc này bằng AWS Organizations. Chính sách kiểm soát dịch vụ (SCP) đặt ra giới hạn ngoài cùng cho những gì một tài khoản được làm. Đoạn dưới đây từ chối mọi lời gọi tới vùng khác Singapore. Dòng <code>NotAction</code> rất quan trọng: IAM, thanh toán và vài dịch vụ toàn cầu trả lời từ vùng khác, thiếu ngoại lệ này là bạn khoá luôn mọi người khỏi chúng. Danh sách thật do AWS công bố dài hơn nhiều.'),
    mau('json', `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Deny",
    "NotAction": ["iam:*", "organizations:*", "sts:*", "budgets:*", "support:*"],
    "Resource": "*",
    "Condition": {
      "StringNotEquals": { "aws:RequestedRegion": ["ap-southeast-1"] }
    }
  }]
}`),
    h('A named profile with short-lived credentials', 'Hồ sơ có tên và khoá ngắn hạn'),
    p('Older guides tell you to run <code>aws configure</code> and paste an access key. That key sits in a plain text file and works until someone deletes it. The better habit is to sign in through the browser and let the CLI hold credentials that expire by themselves.',
      'Hướng dẫn cũ thường bảo chạy <code>aws configure</code> rồi dán khoá truy cập vào. Khoá đó nằm trong một tệp chữ rõ và dùng được mãi tới khi có người xoá. Thói quen tốt hơn là đăng nhập qua trình duyệt, để CLI giữ loại khoá tự hết hạn.'),
    p('There are two ways to get there. For one practice account, <code>aws login</code> reuses your console sign-in and needs AWS CLI 2.32.0 or later. The session lasts up to twelve hours. Companies usually use IAM Identity Center, a sign-in portal where you pick an account and a role. The type that grants access to accounts lives inside AWS Organizations, and creating an organization moves a free-plan account to the paid plan. If you’re learning alone, start with <code>aws login</code> and read the configuration below for the job you’ll have later.',
      'Có hai đường để làm việc này. Với một tài khoản luyện tập, lệnh <code>aws login</code> dùng lại phiên đăng nhập trên trình duyệt, cần AWS CLI từ bản 2.32.0. Phiên kéo dài tối đa mười hai giờ. Công ty thường dùng IAM Identity Center, một cổng đăng nhập để bạn chọn tài khoản và vai trò. Loại cấp được quyền vào các tài khoản nằm trong AWS Organizations, mà tạo tổ chức thì tài khoản gói miễn phí sẽ chuyển sang gói trả phí. Nếu học một mình, bạn bắt đầu bằng <code>aws login</code> và đọc tệp cấu hình dưới đây để quen với chỗ làm sau này.'),
    mau('ini', `[sso-session labflow]
sso_start_url = https://example.awsapps.com/start
sso_region = ap-southeast-1
sso_registration_scopes = sso:account:access

[profile adp-lab]
sso_session = labflow
sso_account_id = 111122223333
sso_role_name = PowerUserAccess
region = ap-southeast-1
output = json`),
    p('The first block describes the portal, so several profiles can share it. The second one ties the name <code>adp-lab</code> to one account, one role and one Region. There’s no password and no secret in the file. Notice that nothing is called <code>default</code>. When a command has no profile and no default exists, it fails, and a failed command is much cheaper than a delete that ran in the wrong account.',
      'Khối đầu mô tả cổng đăng nhập để nhiều hồ sơ dùng chung. Khối sau gắn cái tên <code>adp-lab</code> với một tài khoản, một vai trò và một vùng. Trong tệp không có mật khẩu hay bí mật nào. Để ý là không có hồ sơ nào tên <code>default</code>. Khi lệnh thiếu hồ sơ mà cũng chẳng có mặc định, nó báo lỗi, và một lệnh báo lỗi rẻ hơn nhiều so với một lệnh xoá chạy nhầm tài khoản.'),
    mau('bash', `# Read only: these commands were not run for this lesson
aws login --profile adp-lab
export AWS_PROFILE=adp-lab
aws sts get-caller-identity
aws resourcegroupstaggingapi get-resources --tag-filters Key=Project,Values=adp-lab`, `# Đọc hiểu, chưa chạy trong lúc soạn bài
aws login --profile adp-lab
export AWS_PROFILE=adp-lab
aws sts get-caller-identity
aws resourcegroupstaggingapi get-resources --tag-filters Key=Project,Values=adp-lab`),
    p('The third line is the one to turn into a reflex. It prints the account number and the role you’re about to act as. Say the number out loud before anything that creates or deletes.',
      'Dòng thứ ba là dòng nên luyện thành phản xạ. Nó in ra số tài khoản và vai trò bạn sắp dùng. Trước mỗi lệnh tạo hoặc xoá, bạn đọc thành tiếng con số ấy.'),
    h('Tags are how you find it again', 'Nhãn là cách tìm lại đồ của mình'),
    p('A tag is a key and a value attached to a resource. We’ll use the same four on everything: <code>Project=adp-lab</code>, <code>Course=aws-devops-pro</code>, <code>Owner</code> with your name, and <code>AutoCleanup=true</code>. Keys are case-sensitive, so <code>project</code> and <code>Project</code> are two different tags. Never put a password in one, because many people and tools can read them.',
      'Nhãn (tag) là một cặp khoá và giá trị gắn lên tài nguyên. Ta dùng đúng bốn nhãn cho mọi thứ: <code>Project=adp-lab</code>, <code>Course=aws-devops-pro</code>, <code>Owner</code> là tên bạn và <code>AutoCleanup=true</code>. Tên khoá phân biệt chữ hoa chữ thường, nên <code>project</code> và <code>Project</code> là hai nhãn khác nhau. Đừng bao giờ ghi mật khẩu vào nhãn, vì rất nhiều người và công cụ đọc được chúng.'),
    soDo('A[Sign in to adp-lab] --> B[Check identity]\n  B --> C[Create with four tags]\n  C --> D[Practise]\n  D --> E[Destroy the stack]\n  E --> F[Sweep by tag]\n  F --> G[Check billing next day]',
      'A[Đăng nhập adp-lab] --> B[Kiểm danh tính]\n  B --> C[Tạo kèm bốn nhãn]\n  C --> D[Luyện tập]\n  D --> E[Xoá stack]\n  E --> F[Quét theo nhãn]\n  F --> G[Hôm sau xem Billing]'),
    p('At the end of a session, delete through the tool that created the resources, because CloudFormation and Terraform know the right order. Then sweep the Region by tag. The tagging API doesn’t return resources that never had a tag, and that’s exactly what you’re most likely to forget. A few things charge you even when no server is running:',
      'Cuối buổi, bạn xoá bằng chính công cụ đã tạo ra tài nguyên, vì CloudFormation và Terraform biết thứ tự tháo. Sau đó quét lại vùng theo nhãn. API nhãn không trả về tài nguyên chưa từng được gắn nhãn, mà đó lại là thứ bạn dễ quên nhất. Có vài thứ vẫn tính tiền dù không máy chủ nào đang chạy:'),
    bang([['Left behind', 'Thứ bị bỏ lại'], ['Why it still costs money', 'Vì sao vẫn tốn tiền']],
      [['NAT gateway', 'Cổng NAT'], ['Billed by the hour, traffic or not', 'Tính theo giờ, có lưu lượng hay không']],
      [['Elastic IP', 'Elastic IP'], ['Charged whether attached or idle', 'Tính phí dù đang gắn hay để không']],
      [['EBS volume', 'Ổ đĩa EBS'], ['Storage remains after the instance stops', 'Dung lượng còn đó khi máy đã dừng']],
      [['Stopped RDS', 'RDS đã dừng'], ['Storage is billed, and it restarts by itself after seven days', 'Vẫn tính tiền lưu trữ, và tự chạy lại sau bảy ngày']]),
    h('Why keys deserve this much care', 'Vì sao phải cẩn thận với khoá tới vậy'),
    p('In 2016, attackers found AWS credentials inside a private GitHub repository used by Uber engineers and used them to copy data on 57 million users and drivers from S3. The repository was private, and that didn’t help once someone got into it. A temporary credential in the same place would probably have expired long before anyone found it.',
      'Năm 2016, kẻ tấn công tìm thấy thông tin đăng nhập AWS trong một kho GitHub riêng tư của kỹ sư Uber, rồi dùng nó chép dữ liệu của 57 triệu người dùng và tài xế từ S3. Kho để ở chế độ riêng tư, nhưng điều đó không giúp được gì khi có người đã vào được bên trong. Nếu thứ nằm ở đó là khoá tạm, nhiều khả năng nó đã hết hạn từ lâu trước khi bị tìm thấy.'),
  ],
  may: true, phut: 30,
  viec: [
    ['In your practice account, check that root has MFA and no access keys. Creating a budget costs nothing: add the 5-dollar monthly budget with three actual-cost alerts.', 'Trong tài khoản luyện tập, kiểm tra tài khoản gốc đã bật MFA và không có khoá truy cập. Tạo ngân sách không tốn tiền: thêm ngân sách 5 đô la mỗi tháng với ba mốc theo chi phí thực tế.'],
    ['Write your own <code>adp-lab</code> profile and your four tags on one page of notes. No AWS account yet? Do this step on paper.', 'Viết hồ sơ <code>adp-lab</code> của bạn và bốn nhãn vào một trang ghi chú. Nếu chưa có tài khoản AWS, bạn làm bước này trên giấy.'],
    ['Save the script below as <code>sweep.js</code>. Before running it, predict which resource the sweep will miss and on which day the 80% alert arrives.', 'Lưu mã trong lời giải thành <code>sweep.js</code>. Trước khi chạy, bạn đoán xem lượt quét bỏ sót tài nguyên nào và mốc 80% báo vào ngày nào.'],
    ['Fix the tags on the missed volume in the data, run again and confirm the missing line disappears.', 'Sửa nhãn của ổ đĩa bị sót trong dữ liệu, chạy lại và kiểm tra dòng báo thiếu đã biến mất.'],
  ],
  giai: [
    chay(`const required = ["Project", "Course", "Owner", "AutoCleanup"];
const alwaysBilling = { "nat-gateway": 1, "elastic-ip": 1, "ebs-volume": 2, "rds-instance": 3 };
const found = [
  { id: "nat-01", type: "nat-gateway", tags: { Project: "adp-lab", Course: "aws-devops-pro", Owner: "linh", AutoCleanup: "true" } },
  { id: "vol-02", type: "ebs-volume", tags: { project: "adp-lab", Owner: "linh" } },
  { id: "eip-03", type: "elastic-ip", tags: { Project: "adp-lab", Course: "aws-devops-pro", Owner: "linh", AutoCleanup: "true" } },
  { id: "i-04", type: "ec2-stopped", tags: { Project: "adp-lab", Course: "aws-devops-pro", Owner: "linh", AutoCleanup: "true" } },
];
const swept = found.filter((r) => r.tags.Project === "adp-lab");
console.log("Found by tag:", swept.map((r) => r.id).join(", "));
for (const r of found) {
  const missing = required.filter((k) => !(k in r.tags));
  if (missing.length) console.log("Missed by sweep:", r.id, "- missing", missing.join(", "));
}
const costly = found.filter((r) => r.type in alwaysBilling);
costly.sort((a, b) => alwaysBilling[a.type] - alwaysBilling[b.type]);
console.log("Still billing:", costly.map((r) => r.type).join(" > "));
const limit = 5;
for (const [day, spend] of [[3, 1.1], [9, 2.6], [15, 4.2], [16, 7.9]]) {
  const hit = [50, 80, 100].filter((t) => (spend / limit) * 100 >= t).pop();
  console.log("Day", day, "spend", spend.toFixed(2), hit ? "alert " + hit + "%" : "quiet");
}`, `Found by tag: nat-01, eip-03, i-04
Missed by sweep: vol-02 - missing Project, Course, AutoCleanup
Still billing: nat-gateway > elastic-ip > ebs-volume
Day 3 spend 1.10 quiet
Day 9 spend 2.60 alert 50%
Day 15 spend 4.20 alert 80%
Day 16 spend 7.90 alert 100%`),
    p('The volume was tagged with a lowercase <code>project</code>, so the filter never saw it. The budget jumps from 80% to well beyond 100% between day 15 and day 16, which is the delay problem in miniature: the last alert reports 7.90 on a limit of 5. All the data here is invented; the script only shows how the rules behave.',
      'Ổ đĩa được gắn nhãn <code>project</code> viết thường, nên bộ lọc không thấy nó. Từ ngày 15 sang ngày 16, chi tiêu nhảy từ mốc 80% lên quá xa 100%. Đó chính là chuyện trễ dữ liệu thu nhỏ: thư báo cuối cùng cho biết đã tiêu 7,90 trên hạn mức 5. Dữ liệu trong mã là số giả, mã chỉ cho bạn thấy các quy tắc hoạt động ra sao.'),
  ],
  tuKiem: [
    [['Why can a 5-dollar budget end in a 50-dollar bill?', 'Vì sao đặt ngân sách 5 đô la mà hoá đơn vẫn có thể thành 50?'], ['A budget sends a message and doesn’t switch anything off. Billing data also arrives late, so spending continues between the mistake and the email. You’d need a budget action or a person to stop the resource.', 'Ngân sách chỉ gửi tin, không tự tắt thứ gì. Dữ liệu thanh toán lại tới trễ, nên tiền vẫn chạy trong khoảng từ lúc sai tới lúc có thư. Muốn dừng tài nguyên thì phải có budget action hoặc có người bấm tắt.']],
    [['Why avoid a default profile?', 'Vì sao nên tránh hồ sơ mặc định?'], ['A default is used silently whenever you forget to name a profile. If it points at an important account, a careless delete succeeds there. Without a default, the same mistake ends in an error message.', 'Hồ sơ mặc định được dùng trong im lặng mỗi khi bạn quên ghi tên. Nếu nó trỏ vào tài khoản quan trọng, một lệnh xoá lỡ tay sẽ chạy thành công ở đó. Không có mặc định thì cùng lỗi ấy chỉ dừng ở một dòng báo lỗi.']],
    [['Your tag sweep comes back empty. Are you sure nothing is left?', 'Quét theo nhãn không ra gì. Vậy đã chắc là sạch chưa?'], ['Not yet. Resources that were never tagged, or were tagged with a different spelling, don’t appear, and the sweep covers only one Region. Look at the usual suspects, then check billing the next day.', 'Chưa chắc. Tài nguyên chưa từng gắn nhãn hoặc gắn sai chính tả sẽ không hiện ra, và lượt quét chỉ xét một vùng. Bạn xem thêm nhóm hay tốn tiền ngầm rồi hôm sau mở lại trang thanh toán.']],
    [['Why does the Region policy use NotAction?', 'Vì sao chính sách khoá vùng dùng NotAction?'], ['Services such as IAM and Budgets are global and answer from a Region you didn’t pick. If the policy denied those calls too, people couldn’t manage access or see costs. NotAction leaves that group out of the rule.', 'IAM, Budgets và vài dịch vụ khác là dịch vụ toàn cầu, trả lời từ vùng bạn không chọn. Nếu chính sách chặn cả chúng, mọi người sẽ không quản lý được quyền hay xem được chi phí. NotAction để nhóm đó đứng ngoài luật.']],
  ],
  phongVan: [
    [['Why don’t you use access keys on your laptop?', 'Vì sao em không dùng khoá truy cập tĩnh trên máy cá nhân?'], ['“A static key works until someone remembers to delete it, and it’s easy to commit by accident. I sign in through the browser and get credentials that expire in hours. If my laptop leaks something, the window is short, and I still run get-caller-identity before I change anything.”', '“Khoá tĩnh dùng được mãi tới khi có người nhớ ra để xoá, mà lại rất dễ lỡ tay commit. Em đăng nhập qua trình duyệt và nhận khoá hết hạn sau vài giờ. Nếu máy em lộ gì đó thì thời gian bị lợi dụng cũng ngắn. Trước khi thay đổi gì, em vẫn chạy get-caller-identity để chắc mình đúng tài khoản.”']],
    [['How would you control costs across thirty sandbox accounts?', 'Em kiểm soát chi phí cho ba mươi tài khoản thử nghiệm thế nào?'], ['“I’d start with limits people can’t skip: an SCP for allowed Regions and expensive instance types. Then a budget per account with alerts to the owner and an action for serious overruns. Finally a nightly job that removes anything tagged for cleanup and reports untagged resources, because those are the ones that hide.”', '“Em bắt đầu từ những giới hạn không ai bỏ qua được: SCP cho vùng được phép và loại máy đắt. Sau đó mỗi tài khoản có một ngân sách, báo thẳng cho chủ, kèm hành động khi vượt quá xa. Cuối cùng là một việc chạy mỗi đêm, xoá thứ có nhãn dọn dẹp và báo cáo thứ chưa gắn nhãn, vì nhóm này mới hay trốn.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-1-1-neu-da-hoc', 'Lesson 1.1: see the whole AWS pipeline in one picture.', 'Bài 1.1: nhìn cả đường ống trên AWS trong một hình.'),
  lien: [link('cloud-aws', 'aws-0-1-tai-khoan', 'Cloud AWS · A safe account', 'Cloud AWS · Tài khoản an toàn'),
    link('cloud-aws', 'aws-1-4-khoa', 'Cloud AWS · Keys and profiles', 'Cloud AWS · Khoá và hồ sơ'),
    link('cloud-aws', 'aws-13-5-don-dep', 'Cloud AWS · Clean-up checklist', 'Cloud AWS · Bảng dọn dẹp'),
    link('git', 'git-1-5-gitignore', 'Git · What never to commit', 'Git · Thứ không bao giờ commit')],
});
