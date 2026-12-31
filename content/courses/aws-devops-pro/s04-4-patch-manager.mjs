import { bai, p, h, soDo, loi, link, chay, bang, mau } from './_chung.mjs';

export const patchManager = bai({
  lead: ['The OpenSSL fix went out by hand last week. Now the team wants to stop doing this on Friday evenings, and an auditor wants proof that nothing was missed. You’ll write the rule that decides which patches are allowed, choose when each group of machines may be touched, and read the report that says who is still behind.',
    'Tuần trước bản vá OpenSSL được cài bằng tay. Giờ cả đội muốn thôi thức tối thứ Sáu để vá máy, còn người kiểm toán muốn bằng chứng rằng không sót máy nào. Trong bài này, bạn viết luật quyết định bản vá nào được cài, chọn lúc nào được đụng vào từng nhóm máy, và đọc bản báo cáo cho biết máy nào còn chậm.'],
  noiDung: [
    h('Four questions behind every patch night', 'Bốn câu hỏi sau mỗi đêm vá máy'),
    p('Picture a company with twenty delivery vans. The workshop needs to know which parts are approved, which vans belong together, when a van may be off the road, and which ones passed inspection. <strong>Patch Manager</strong> answers the same four questions for servers, and each answer has its own name.',
      'Bạn hình dung một công ty có hai mươi xe giao hàng. Xưởng cần biết phụ tùng nào được duyệt, xe nào đi chung một nhóm, lúc nào được cho xe nghỉ và xe nào đã qua kiểm định. <strong>Patch Manager</strong> trả lời đúng bốn câu đó cho máy chủ, mỗi câu mang một cái tên riêng.'),
    bang([['Question', 'Câu hỏi'], ['Name', 'Tên gọi'], ['For LabFlow', 'Ở LabFlow']],
      [['Which patches?', 'Bản vá nào?'], 'Patch baseline', ['Security fixes, 7 days old in Prod', 'Bản vá bảo mật, đủ 7 ngày với Prod']],
      [['Which machines?', 'Máy nào?'], ['Tags, patch group or patch policy', 'Tag, patch group hoặc patch policy'], 'Dev, Staging, Prod'],
      [['When?', 'Khi nào?'], ['Maintenance window', 'Cửa sổ bảo trì'], ['Sunday 02:00, three hours', 'Chủ nhật 02:00, ba giờ']],
      [['Did it work?', 'Có xong không?'], ['Patch compliance', 'Tuân thủ vá'], ['Report every morning', 'Báo cáo mỗi sáng']]),
    h('The rule that says “not yet”', 'Luật biết nói “chưa được”'),
    p('A <strong>patch baseline</strong> is the list of rules for one operating system. AWS supplies a predefined one that you cannot edit; for real products you write your own. The most useful line in it is <code>ApproveAfterDays</code>: wait this many days after release before the patch counts as approved. Dev takes fixes at once, Staging waits three days, Prod waits seven. If a patch is broken, someone in Dev, or somewhere else in the world, usually finds out first.',
      '<strong>Patch baseline</strong> là bộ luật dành cho một hệ điều hành. AWS có sẵn bản dựng trước mà bạn không sửa được; với sản phẩm thật, bạn viết bản riêng. Dòng hữu ích nhất trong đó là <code>ApproveAfterDays</code>: chờ bấy nhiêu ngày sau khi phát hành thì bản vá mới được coi là đã duyệt. Dev nhận ngay, Staging chờ ba ngày, Prod chờ bảy ngày. Nếu bản vá có lỗi, thường ai đó ở Dev, hoặc ở đâu đó trên thế giới, đã phát hiện trước bạn.'),
    mau('json', `{
  "Name": "labflow-prod-al2023",
  "OperatingSystem": "AMAZON_LINUX_2023",
  "ApprovalRules": { "PatchRules": [ {
    "PatchFilterGroup": { "PatchFilters": [
      { "Key": "CLASSIFICATION", "Values": ["Security"] },
      { "Key": "SEVERITY", "Values": ["Critical", "Important"] } ] },
    "ComplianceLevel": "CRITICAL",
    "ApproveAfterDays": 7,
    "EnableNonSecurity": false } ] },
  "ApprovedPatches": [],
  "RejectedPatches": ["kernel-6.1.9*"],
  "RejectedPatchesAction": "BLOCK"
}`),
    p('The filters say what we care about: security fixes rated Critical or Important. <code>ComplianceLevel</code> sets how loudly a missing patch shows in the report. <code>EnableNonSecurity: false</code> keeps feature updates out of a security run. <code>ApprovedPatches</code> skips the waiting time for an emergency, and <code>RejectedPatches</code> blocks a package that hurt you before. If a package sits in both lists, rejection wins.',
      'Phần lọc nói ta quan tâm gì: bản vá bảo mật mức Critical hoặc Important. <code>ComplianceLevel</code> quyết định một bản vá bị thiếu hiện trong báo cáo ở mức nào. <code>EnableNonSecurity: false</code> giữ các bản cập nhật tính năng ở ngoài đợt vá bảo mật. <code>ApprovedPatches</code> cho qua ngay khi khẩn cấp, còn <code>RejectedPatches</code> chặn gói từng gây lỗi. Gói nằm trong cả hai danh sách thì bị từ chối.'),
    loi('A team sets a seven-day delay on Ubuntu servers and assumes it works as it does on Amazon Linux. The documentation says the auto-approval options aren’t supported for Ubuntu Server, because release dates of its packages can’t be determined reliably. On Ubuntu, build the delay from separate schedules per environment, or from your own package repository.',
      'Có đội đặt chờ bảy ngày cho máy Ubuntu và nghĩ nó chạy như trên Amazon Linux. Tài liệu ghi rõ tuỳ chọn tự duyệt theo ngày không được hỗ trợ cho Ubuntu Server, vì không xác định chắc được ngày phát hành của gói. Với Ubuntu, bạn tạo độ trễ bằng lịch riêng cho từng môi trường, hoặc bằng kho gói của chính mình.'),
    h('Grouping machines, the old way and the new way', 'Chia nhóm máy, cách cũ và cách mới'),
    p('How do you give three environments three baselines? For years the answer was a <strong>patch group</strong>: a tag on the machine whose key is <code>Patch Group</code>, or <code>PatchGroup</code> without the space, registered to a baseline. Capital letters count. If instance tags are exposed through metadata, only the version without the space is allowed. Write <code>patchgroup</code> and nothing complains; the machine quietly uses the default baseline.',
      'Làm sao áp ba baseline cho ba môi trường? Nhiều năm qua, câu trả lời là <strong>patch group</strong>: một tag trên máy có khoá <code>Patch Group</code>, hoặc <code>PatchGroup</code> viết liền, được đăng ký với một baseline. Chữ hoa chữ thường có phân biệt. Nếu bật tag trong metadata của máy thì chỉ dùng được bản viết liền. Gõ thành <code>patchgroup</code> thì không ai báo lỗi, máy lặng lẽ dùng baseline mặc định.'),
    p('In December 2022 AWS introduced <strong>patch policies</strong> in Quick Setup and now recommends them. A policy covers chosen organizational units and Regions, has separate schedules for scanning and installing, and picks a baseline per operating system without patch groups. Accounts that never used patch groups before that date no longer get the feature in the console. You’ll still meet the tag in older systems and in exam questions, so learn to read it, and start new work with a policy.',
      'Tháng 12/2022, AWS đưa ra <strong>patch policy</strong> trong Quick Setup và hiện khuyên dùng cách này. Một policy phủ các đơn vị tổ chức và Region bạn chọn, có lịch quét và lịch cài riêng, chọn baseline cho từng hệ điều hành mà không cần patch group. Tài khoản chưa từng dùng patch group trước mốc đó sẽ không còn thấy tính năng này trong console. Bạn vẫn sẽ gặp tag này ở hệ thống cũ và trong đề thi, nên cần đọc được, còn việc mới thì bắt đầu bằng policy.'),
    h('Look first, touch later', 'Xem trước, đụng sau'),
    soDo('A[Scan daily] --> B[Dev installs Wed]\n  B --> C[Staging installs Fri]\n  C --> D[Prod installs Sun 02:00]\n  D --> E[Compliance report]\n  B -->|Bad patch| F[Reject in Staging and Prod]',
      'A[Quét hằng ngày] --> B[Dev cài thứ Tư]\n  B --> C[Staging cài thứ Sáu]\n  C --> D[Prod cài Chủ nhật 02:00]\n  D --> E[Báo cáo tuân thủ]\n  B -->|Bản vá hỏng| F[Từ chối ở Staging và Prod]'),
    p('The document behind all of this is <code>AWS-RunPatchBaseline</code>. With <code>Operation=Scan</code> it only compares the machine with the baseline and reports what is missing, so it can run every day during office hours. With <code>Operation=Install</code> it installs what is approved. By default it then reboots the machine if anything was installed. That default surprises people who test on a quiet Dev server and forget to look at the uptime.',
      'Tài liệu đứng sau mọi việc này là <code>AWS-RunPatchBaseline</code>. Với <code>Operation=Scan</code>, nó chỉ so máy với baseline rồi báo còn thiếu gì, nên chạy hằng ngày giữa giờ làm cũng được. Với <code>Operation=Install</code>, nó cài những gì đã duyệt. Mặc định, nếu có cài thứ gì thì nó khởi động lại máy. Nhiều người bất ngờ vì đã thử trên một máy Dev vắng khách mà quên nhìn thời gian máy chạy liên tục.'),
    p('You can choose <code>RebootOption=NoReboot</code> and restart later under your own control. A new kernel is then on disk while the old one is still running, so the state becomes <code>INSTALLED_PENDING_REBOOT</code> and the machine counts as non-compliant until it restarts. That is honest: the hole is still open.',
      'Bạn có thể chọn <code>RebootOption=NoReboot</code> rồi tự khởi động lại sau. Lúc đó nhân mới đã nằm trên đĩa còn nhân cũ vẫn đang chạy, trạng thái thành <code>INSTALLED_PENDING_REBOOT</code> và máy bị tính là chưa đạt cho tới khi khởi động lại. Báo như vậy là đúng: lỗ hổng vẫn còn mở.'),
    p('A <strong>maintenance window</strong> gives the installation its time. LabFlow’s Prod window starts on Sunday at 02:00, lasts three hours and has a cutoff of one hour. The <strong>cutoff</strong> is the moment to stop starting new work, so nothing begins after 04:00 and running machines have an hour to finish. Set the time zone explicitly. Inside the window you use the same two dials as in 4.3: for 12 Prod nodes, two at a time and zero tolerated errors.',
      '<strong>Cửa sổ bảo trì</strong> (maintenance window) cho việc cài đặt một khung giờ. Cửa sổ Prod của LabFlow mở 02:00 Chủ nhật, dài ba giờ, giờ chốt là một giờ. <strong>Cutoff</strong> là mốc ngừng bắt đầu việc mới, nên sau 04:00 không máy nào khởi động việc vá nữa, còn máy đang vá có một giờ để xong. Bạn nhớ khai múi giờ rõ ràng. Bên trong cửa sổ vẫn là hai núm của bài 4.3: với 12 máy Prod, mỗi lần hai máy và không chấp nhận lỗi nào.'),
    mau('bash', `# read only, not run here: scan now, install only inside a window
aws ssm send-command --document-name AWS-RunPatchBaseline \\
  --targets "Key=tag:env,Values=prod" \\
  --parameters "Operation=Scan" --max-concurrency "20%"

aws ssm create-maintenance-window --name labflow-prod-patch \\
  --schedule "cron(0 2 ? * SUN *)" --schedule-timezone "Asia/Ho_Chi_Minh" \\
  --duration 3 --cutoff 1 --no-allow-unassociated-targets`,
      `# đọc hiểu, chưa chạy: quét ngay, chỉ cài trong cửa sổ
aws ssm send-command --document-name AWS-RunPatchBaseline \\
  --targets "Key=tag:env,Values=prod" \\
  --parameters "Operation=Scan" --max-concurrency "20%"

aws ssm create-maintenance-window --name labflow-prod-patch \\
  --schedule "cron(0 2 ? * SUN *)" --schedule-timezone "Asia/Ho_Chi_Minh" \\
  --duration 3 --cutoff 1 --no-allow-unassociated-targets`),
    loi('A bad patch is found in Dev on Wednesday, and the engineer adds it to the Dev baseline’s rejected list. Dev is safe, but Dev already had the problem. Staging and Prod have their own baselines and will install it on schedule. Reject it where it has not arrived yet.',
      'Thứ Tư, Dev lộ ra một bản vá hỏng, kỹ sư thêm nó vào danh sách từ chối của baseline Dev. Dev thì yên, nhưng Dev đã dính rồi. Staging và Prod có baseline riêng và vẫn cài đúng lịch. Bạn phải từ chối ở những nơi bản vá chưa tới.'),
    h('Proving it to somebody else', 'Chứng minh cho người khác'),
    p('Every scan and install writes one state per patch into Systems Manager Compliance. A node is compliant only when no approved patch is <code>MISSING</code> or <code>FAILED</code>, none waits for a reboot and no rejected package is present. The AWS Config rule <code>ec2-managedinstance-patch-compliance-status-check</code> turns that into an event you can alert on. For several accounts, a <strong>resource data sync</strong> copies results into one S3 bucket, where Athena can query them.',
      'Mỗi lần quét hoặc cài đều ghi trạng thái từng bản vá vào phần Compliance của Systems Manager. Một máy chỉ đạt khi không có bản vá đã duyệt nào ở trạng thái <code>MISSING</code> hay <code>FAILED</code>, không gói nào chờ khởi động lại và không có gói bị từ chối. Rule <code>ec2-managedinstance-patch-compliance-status-check</code> của AWS Config biến kết quả đó thành sự kiện để bạn đặt cảnh báo. Với nhiều tài khoản, <strong>resource data sync</strong> chép kết quả về một bucket S3 để truy vấn bằng Athena.'),
    p('Read the report with one doubt in mind: it only covers machines that reported. In the 2017 Equifax breach, a fix for Apache Struts had been available since March, yet a scan failed to find the vulnerable portal, and data of about 147 million people was exposed. WannaCry spread in May of the same year through a Windows flaw patched two months before. Compare the number of nodes in the compliance report with the number of running EC2 instances. The difference is where nobody is looking.',
      'Khi đọc báo cáo, bạn giữ một nghi ngờ trong đầu: nó chỉ nói về những máy có gửi báo cáo. Trong vụ Equifax năm 2017, bản sửa Apache Struts có từ tháng Ba, nhưng phép quét không tìm ra cổng web dính lỗi, và dữ liệu của khoảng 147 triệu người bị lộ. Tháng Năm cùng năm, WannaCry lan qua một lỗi Windows đã có bản vá hai tháng trước. Bạn so số máy trong báo cáo tuân thủ với số máy EC2 đang chạy. Phần chênh lệch chính là chỗ không ai nhìn tới.'),
    p('For a fleet that Auto Scaling replaces all the time, patching in place is not the only way. Many teams build a fresh image with the patches inside, a <strong>golden image</strong>, test it and roll the group over. Patch Manager still helps there as the scanner that tells you the image is getting old.',
      'Với đội máy mà Auto Scaling thay liên tục, vá tại chỗ không phải cách duy nhất. Nhiều đội dựng ảnh máy mới đã có sẵn bản vá, gọi là <strong>golden image</strong>, thử xong rồi thay dần cả nhóm. Patch Manager khi đó vẫn hữu ích ở vai trò quét, báo cho bạn biết ảnh đang cũ dần.'),
  ],
  may: true, phut: 30,
  viec: [
    ['Read the four patches and three baselines in <code>baseline.js</code>. On paper, list what each ring may install on 8 and 13 December.', 'Đọc bốn bản vá và ba baseline trong <code>baseline.js</code>. Viết ra giấy mỗi vòng được cài gì vào ngày 8 và 13 tháng 12.'],
    ['Run it. One line in the 13 December result is a planning mistake. Find it and fix the data.', 'Chạy script. Trong kết quả ngày 13/12 có một dòng là lỗi sắp xếp. Bạn tìm ra và sửa dữ liệu.'],
    ['Add a fifth patch with a release date of your choice, and a check that fails when Prod may install something Staging may not.', 'Thêm bản vá thứ năm với ngày phát hành tuỳ chọn, và một phép kiểm báo lỗi khi Prod được cài thứ mà Staging chưa được.'],
  ],
  giai: [
    chay(`// baseline.js: which patches may each ring install on a given day, and is the node compliant?
const day = 86400000;
const patches = [
  { name: "openssl-fix",  released: "2026-12-01", severity: "Critical" },
  { name: "kernel-6.1.9", released: "2026-12-08", severity: "Important" },
  { name: "nginx-fix",    released: "2026-12-12", severity: "Critical" },
  { name: "vim-update",   released: "2026-12-02", severity: "Low" },
];
const baselines = {
  Dev:     { wait: 0, reject: [], approve: [] },
  Staging: { wait: 3, reject: ["kernel-6.1.9"], approve: [] },
  Prod:    { wait: 7, reject: ["kernel-6.1.9"], approve: ["nginx-fix"] },
};
const approved = (b, today) => patches.filter((p) => {
  if (p.released > today) return false;        // not out yet
  if (b.reject.includes(p.name)) return false; // reject wins over approve
  if (b.approve.includes(p.name)) return true;
  if (!["Critical", "Important"].includes(p.severity)) return false;
  return Date.parse(today) - Date.parse(p.released) >= b.wait * day;
}).map((p) => p.name);

for (const today of ["2026-12-08", "2026-12-13"])
  for (const [ring, b] of Object.entries(baselines))
    console.log(today, ring.padEnd(8), approved(b, today).join(", "));

const bad = ["MISSING", "FAILED", "INSTALLED_PENDING_REBOOT", "INSTALLED_REJECTED"];
const nodes = {
  "web-prod-1": ["INSTALLED", "INSTALLED", "INSTALLED_OTHER"],
  "web-prod-2": ["INSTALLED", "INSTALLED_PENDING_REBOOT"],
  "web-prod-3": ["INSTALLED", "MISSING"],
};
for (const [id, states] of Object.entries(nodes)) {
  const why = states.filter((s) => bad.includes(s));
  console.log(id, why.length ? "NON_COMPLIANT (" + why.join(", ") + ")" : "COMPLIANT");
}`,
`2026-12-08 Dev      openssl-fix, kernel-6.1.9
2026-12-08 Staging  openssl-fix
2026-12-08 Prod     openssl-fix
2026-12-13 Dev      openssl-fix, kernel-6.1.9, nginx-fix
2026-12-13 Staging  openssl-fix
2026-12-13 Prod     openssl-fix, nginx-fix
web-prod-1 COMPLIANT
web-prod-2 NON_COMPLIANT (INSTALLED_PENDING_REBOOT)
web-prod-3 NON_COMPLIANT (MISSING)`),
    p('On 13 December, Prod may install <code>nginx-fix</code> while Staging may not. Somebody approved the emergency fix only in the Prod baseline, so production would try it before the test environment. Add it to Staging’s <code>approve</code> list too, let Staging run first, then Prod on the same day. Low severity never appears because the filter leaves it out, and the node waiting for a reboot is reported as failing, as it should be.',
      'Ngày 13/12, Prod được cài <code>nginx-fix</code> còn Staging thì chưa. Ai đó duyệt khẩn chỉ trong baseline Prod, nên môi trường thật sẽ thử trước môi trường kiểm thử. Bạn thêm gói vào danh sách <code>approve</code> của Staging, cho Staging chạy trước rồi tới Prod trong cùng ngày. Bản vá mức Low không xuất hiện vì phần lọc đã bỏ qua, còn máy chờ khởi động lại bị báo chưa đạt là đúng.'),
    p('The extra check is one line: <code>approved(baselines.Prod, today).filter(x =&gt; !approved(baselines.Staging, today).includes(x))</code>. If the result is not empty, stop and ask why.',
      'Phép kiểm thêm chỉ là một dòng: <code>approved(baselines.Prod, today).filter(x =&gt; !approved(baselines.Staging, today).includes(x))</code>. Kết quả khác rỗng thì dừng lại hỏi lý do.'),
  ],
  tuKiem: [
    [['What is the difference between a baseline and a maintenance window?', 'Baseline khác cửa sổ bảo trì ở đâu?'], ['The baseline decides what may be installed. The window decides when tasks may run, and it can hold work other than patching.', 'Baseline quyết định được cài gì. Cửa sổ quyết định khi nào được chạy, và nó chứa được cả việc khác ngoài vá máy.']],
    [['A window lasts three hours with a one-hour cutoff. It opens at 02:00. Can a task begin at 04:10?', 'Cửa sổ dài ba giờ, cutoff một giờ, mở lúc 02:00. Việc mới có bắt đầu lúc 04:10 được không?'], ['No. New tasks stop at 04:00. The last hour lets machines that already started finish.', 'Không. Việc mới dừng từ 04:00. Giờ cuối dành cho máy đang vá làm cho xong.']],
    [['A kernel update was installed with NoReboot. Is the node compliant?', 'Bản cập nhật nhân đã cài với NoReboot. Máy có đạt không?'], ['Not yet. It stays in the pending-reboot state because the old kernel is still running.', 'Chưa. Máy nằm ở trạng thái chờ khởi động lại vì nhân cũ vẫn đang chạy.']],
    [['Why is a green compliance page not enough?', 'Vì sao trang tuân thủ toàn màu xanh vẫn chưa đủ?'], ['Machines that never reported are absent from it. Compare the count with your running instances.', 'Máy chưa từng báo cáo thì không có mặt ở đó. Bạn phải so số lượng với số máy đang chạy.']],
    [['Which grouping method would you pick in a new organization?', 'Tổ chức mới thì bạn chọn cách chia nhóm nào?'], ['A patch policy in Quick Setup, because it covers many accounts and Regions and needs no patch group tag. Patch groups remain for older setups.', 'Patch policy trong Quick Setup, vì phủ được nhiều tài khoản, nhiều Region và không cần tag patch group. Patch group dành cho hệ thống cũ.']],
  ],
  phongVan: [
    [['How would you patch a hundred servers without an outage?', 'Bạn vá trăm máy chủ mà không gây gián đoạn thế nào?'], ['“Rings. Dev gets patches at once, Staging after three days, Prod after a week. In Prod I install inside a window, a few machines at a time behind the load balancer, with zero tolerated errors. I scan every day, so I know the gap before the window opens.”', '“Em chia vòng. Dev nhận ngay, Staging sau ba ngày, Prod sau một tuần. Ở Prod, em cài trong cửa sổ bảo trì, mỗi lần vài máy đứng sau bộ cân bằng tải, không chấp nhận lỗi. Em quét hằng ngày nên biết còn thiếu gì trước khi cửa sổ mở.”']],
    [['A critical flaw is being exploited today. Do you still wait seven days?', 'Có lỗ hổng nghiêm trọng đang bị khai thác ngay hôm nay. Bạn vẫn chờ bảy ngày chứ?'], ['“No. I add that package to the approved list for every ring, run Staging right away and Prod a few hours later in an emergency window. While that happens I look for a mitigation, such as a firewall rule. Then I remove the exception so the normal waiting time applies again.”', '“Không. Em thêm gói đó vào danh sách duyệt của mọi vòng, chạy Staging ngay rồi Prod vài giờ sau trong một cửa sổ khẩn. Trong lúc đó em tìm cách giảm rủi ro tạm, ví dụ luật tường lửa. Xong việc em gỡ ngoại lệ để thời gian chờ bình thường có hiệu lực lại.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-4-5-parameter-appconfig', '4.5 — Parameter Store in depth and AppConfig', '4.5 — Parameter Store đi sâu và AppConfig'),
  lien: [
    link('linux-bash', 'lnx-10-2-goi-phan-mem', 'Package managers on Linux', 'Gói phần mềm trên Linux'),
    link('aws-devops-pro', 'adp-7-2-aws-config', 'AWS Config rules', 'AWS Config'),
    link('aws-devops-pro', 'adp-7-4-security-hub', 'Inspector and Security Hub', 'Inspector và Security Hub'),
    link('incident-response', 'ir-6-2-cam-mau', 'Buying time during an incident', 'Cầm máu khi có sự cố'),
  ],
});
