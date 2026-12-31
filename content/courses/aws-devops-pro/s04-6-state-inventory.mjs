import { bai, p, h, soDo, loi, link, chay, bang, mau } from './_chung.mjs';

export const stateInventory = bai({
  lead: ['Third week on the job. The security team asks which LabFlow machines carry a vulnerable package, and on the same morning one server has stopped sending metrics because somebody switched off its agent last Tuesday. You’ll learn how to keep a setting in place, how to know what is installed without logging in anywhere, and how to turn forty repeated alerts into one ticket.',
    'Tuần thứ ba đi làm. Đội bảo mật hỏi những máy LabFlow nào đang cài một gói dính lỗ hổng, và ngay sáng đó một máy chủ ngừng gửi chỉ số vì ai đó đã tắt agent từ thứ Ba tuần trước. Bài này giúp bạn giữ một thiết lập luôn ở đúng chỗ, biết máy cài những gì mà không phải đăng nhập, và gom bốn mươi cảnh báo lặp thành một phiếu.'],
  noiDung: [
    h('Machines drift when people are in a hurry', 'Máy lệch dần khi con người vội'),
    p('A server is set up correctly on Monday. On Tuesday an engineer stops an agent to test something and forgets it. Multiply that by twenty machines and six months, and no two are alike. This slow divergence is called <strong>configuration drift</strong>. Run Command from lesson 4.3 can repair it once. It cannot stop it from coming back.',
      'Thứ Hai, máy chủ được cài đúng. Thứ Ba, một kỹ sư tắt agent để thử gì đó rồi quên. Nhân lên với hai mươi máy và sáu tháng, sẽ không còn hai máy nào giống nhau. Sự lệch dần này gọi là <strong>trôi cấu hình</strong> (configuration drift). Run Command ở bài 4.3 sửa được một lần. Nó không ngăn được việc lệch trở lại.'),
    p('<strong>State Manager</strong> repeats the repair on a schedule. You create an <strong>association</strong>, which binds four things: a document, the machines it applies to, a schedule and a severity for the report. LabFlow’s first association says: every node tagged <code>env=prod</code> must have the CloudWatch agent configured and running, checked every twelve hours.',
      '<strong>State Manager</strong> lặp lại việc sửa theo lịch. Bạn tạo một <strong>association</strong>, thứ buộc bốn yếu tố lại với nhau: một tài liệu, các máy nó áp dụng, một lịch chạy và mức nghiêm trọng khi báo cáo. Association đầu tiên của LabFlow nói: mọi máy mang tag <code>env=prod</code> phải có CloudWatch agent đã cấu hình và đang chạy, mười hai giờ kiểm một lần.'),
    mau('yaml', `Resources:
  KeepAgentRunning:
    Type: AWS::SSM::Association
    Properties:
      AssociationName: labflow-prod-cwagent
      Name: AmazonCloudWatch-ManageAgent
      Parameters:
        action: ["configure"]
        mode: ["ec2"]
        optionalConfigurationSource: ["ssm"]
        optionalConfigurationLocation: ["AmazonCloudWatch-labflow-prod"]
        optionalRestart: ["yes"]
      Targets:
        - { Key: "tag:env", Values: ["prod"] }
      ScheduleExpression: cron(0 0/12 * * ? *)
      ApplyOnlyAtCronInterval: true
      MaxConcurrency: "2"
      MaxErrors: "0"
      ComplianceSeverity: HIGH`),
    p('<code>Name</code> is the document, here one that AWS publishes for its monitoring agent. The parameters point to a configuration stored in Parameter Store, so changing it means changing one value. <code>Targets</code> uses a tag, and State Manager also applies the association to new machines that match, which is how an Auto Scaling group gets the agent without anyone acting. The last three lines are the dials you know, plus the label for the report.',
      '<code>Name</code> là tài liệu, ở đây là bản AWS phát hành cho agent giám sát của họ. Các tham số trỏ tới một cấu hình nằm trong Parameter Store, nên muốn đổi chỉ cần đổi một giá trị. <code>Targets</code> dùng tag, và State Manager cũng áp association cho máy mới khớp tag, nhờ vậy nhóm Auto Scaling có agent mà không ai phải làm gì. Ba dòng cuối là hai núm quen thuộc cùng nhãn cho báo cáo.'),
    loi('An engineer creates an association at 11 a.m. for a nightly schedule, and it runs on every machine at 11:00:05. By default State Manager applies an association as soon as it is created, and again each time you edit it. With a cron schedule, set <code>ApplyOnlyAtCronInterval</code>. It doesn’t work with rate expressions, so use cron when the time of day matters, and remember that these cron times are in UTC.',
      'Kỹ sư tạo association lúc 11 giờ trưa cho lịch chạy ban đêm, và nó chạy trên mọi máy lúc 11:00:05. Mặc định, State Manager áp ngay khi vừa tạo, và áp lại mỗi lần bạn sửa. Với lịch cron, bạn bật <code>ApplyOnlyAtCronInterval</code>. Tuỳ chọn này không dùng được với biểu thức rate, nên khi giờ chạy quan trọng thì chọn cron, và nhớ giờ cron ở đây tính theo UTC.'),
    p('There is a gap worth remembering. Between two runs, State Manager doesn’t watch the machine. If somebody stops the agent at 09:10 and the next run is at 12:00, the page says Compliant for almost three hours. Then the document starts the agent and the page still says Compliant. The drift was real and left no trace there. If you need to know the moment it happens, you need an alarm on missing metrics, which is the subject of Chapter 5.',
      'Có một khoảng trống nên nhớ. Giữa hai lần chạy, State Manager không theo dõi máy. Nếu ai đó tắt agent lúc 09:10 mà lần chạy kế tiếp là 12:00, trang báo cáo vẫn ghi Compliant suốt gần ba giờ. Rồi tài liệu bật lại agent và trang vẫn ghi Compliant. Lần lệch đó có thật nhưng không để lại dấu vết ở đây. Muốn biết ngay lúc nó xảy ra, bạn cần cảnh báo khi mất chỉ số, chủ đề của Chương 5.'),
    h('Asking what is installed, without logging in', 'Hỏi máy cài gì mà không cần đăng nhập'),
    p('A pharmacy recalls a batch of medicine by opening the stock book, not by searching every shelf. <strong>Inventory</strong> is that book for servers. On a schedule, the agent reports packages, versions, network settings, services and patches. Under the hood it is another association, running <code>AWS-GatherSoftwareInventory</code>, and the shortest interval is 30 minutes. You can add <strong>custom inventory</strong>, a small JSON file on the machine with facts only you know.',
      'Nhà thuốc thu hồi một lô thuốc bằng cách mở sổ kho, không phải lục từng kệ. <strong>Inventory</strong> là cuốn sổ đó dành cho máy chủ. Theo lịch, agent báo về các gói, phiên bản, cấu hình mạng, dịch vụ và bản vá. Bên dưới nó cũng là một association, chạy <code>AWS-GatherSoftwareInventory</code>, khoảng cách ngắn nhất là 30 phút. Bạn có thể thêm <strong>custom inventory</strong>, một tệp JSON nhỏ đặt trên máy chứa những điều chỉ bạn biết.'),
    mau('json', `{
  "SchemaVersion": "1.0",
  "TypeName": "Custom:LabFlowOwner",
  "Content": { "Team": "booking", "Service": "labflow-web", "Tier": "prod" }
}`),
    p('<code>TypeName</code> has to begin with <code>Custom:</code>; the rest is up to you. An owner field looks modest, yet at two in the morning it answers the question “whom do I call?”.',
      '<code>TypeName</code> phải bắt đầu bằng <code>Custom:</code>, phần sau tuỳ bạn đặt. Trường chủ sở hữu trông khiêm tốn, nhưng lúc hai giờ sáng nó trả lời câu “gọi cho ai bây giờ?”.'),
    p('With several accounts, a <strong>resource data sync</strong> copies every inventory into one S3 bucket, and Amazon Athena lets you ask in SQL. The table and column names depend on how you set up the sync; this query shows the shape of the question. Athena charges by the amount of data it reads.',
      'Khi có nhiều tài khoản, <strong>resource data sync</strong> chép mọi bản kiểm kê về một bucket S3, rồi Amazon Athena cho bạn hỏi bằng SQL. Tên bảng và cột tuỳ cách bạn dựng; câu dưới đây cho thấy dạng của câu hỏi. Athena tính tiền theo lượng dữ liệu nó đọc.'),
    mau('sql', `-- read only, not run here
SELECT accountid, resourceid, name, version
FROM aws_application
WHERE name = 'openssl' AND version LIKE '3.0.9%';`,
      `-- đọc hiểu, chưa chạy
SELECT accountid, resourceid, name, version
FROM aws_application
WHERE name = 'openssl' AND version LIKE '3.0.9%';`),
    loi('In December 2021 many teams searched their package lists for Log4j after the Log4Shell flaw became public, found nothing and relaxed. The library is usually packed inside a Java application’s JAR file, where a package list can’t see it. Use Inventory for what the package manager installed and a scanner such as Amazon Inspector for what applications bring along.',
      'Tháng 12/2021, sau khi lỗ hổng Log4Shell được công bố, nhiều đội tìm Log4j trong danh sách gói, không thấy gì liền yên tâm. Thư viện này thường nằm bên trong tệp JAR của ứng dụng Java, nơi danh sách gói không nhìn thấy. Bạn dùng Inventory cho những gì trình quản lý gói cài, và dùng công cụ quét như Amazon Inspector cho những gì ứng dụng mang theo.'),
    p('People also mix this up with AWS Config. Inventory looks inside the operating system. Config records the AWS resources around it: which security group a machine had yesterday, who made a bucket public.',
      'Người ta cũng hay lẫn với AWS Config. Inventory nhìn vào bên trong hệ điều hành. Config ghi lại các tài nguyên AWS bên ngoài: hôm qua máy mang nhóm bảo mật nào, bucket nào vừa bị mở công khai.'),
    h('Looking at one machine through the glass', 'Nhìn một máy qua lớp kính'),
    p('<strong>Fleet Manager</strong> is the graphical side of the same agent. From the browser you can browse folders, tail a log, list processes, check memory, and open a Windows desktop without exposing port 3389. Session Manager gives you a command line; Fleet Manager gives you a view of the node. In the newer unified console, the same area also lists machines that are <em>not</em> managed and offers to diagnose them, which would have saved you an hour in lesson 4.1.',
      '<strong>Fleet Manager</strong> là phần giao diện đồ hoạ của chính agent đó. Ngay trên trình duyệt, bạn duyệt thư mục, đọc nhật ký, xem tiến trình, xem bộ nhớ, và mở màn hình Windows mà không phơi cổng 3389. Session Manager cho bạn dòng lệnh, còn Fleet Manager cho bạn nhìn toàn cảnh một máy. Trong giao diện hợp nhất mới, khu vực này còn liệt kê cả những máy <em>chưa</em> được quản lý và đề nghị chẩn đoán, thứ đáng lẽ tiết kiệm cho bạn cả tiếng ở bài 4.1.'),
    h('One problem, one ticket', 'Một vấn đề, một phiếu'),
    p('Alerts arrive from CloudWatch, Config and Security Hub, each with its own page. <strong>OpsCenter</strong> collects them as <strong>OpsItems</strong>, tickets that carry the affected resource, its recent changes and the runbooks you might start. A CloudWatch alarm can create one directly, and EventBridge rules cover the rest.',
      'Cảnh báo đến từ CloudWatch, Config và Security Hub, mỗi nơi một trang. <strong>OpsCenter</strong> gom chúng thành <strong>OpsItem</strong>, những phiếu mang theo tài nguyên bị ảnh hưởng, các thay đổi gần đây và runbook bạn có thể chạy. Cảnh báo CloudWatch tạo phiếu trực tiếp được, phần còn lại đi qua rule của EventBridge.'),
    p('A disk that fills up and empties can raise the same alarm fifty times. The <strong>deduplication string</strong> decides whether that is one ticket or fifty. While an OpsItem with the same string is open or in progress, no second one is created; once it is resolved, the next event opens a new one. Build the string from what stays the same, such as alarm name and node, and leave the timestamp out.',
      'Một ổ đĩa đầy rồi vơi có thể kêu cùng một cảnh báo năm mươi lần. <strong>Chuỗi chống trùng</strong> (deduplication string) quyết định đó là một phiếu hay năm mươi phiếu. Khi còn một OpsItem cùng chuỗi đang mở hoặc đang xử lý thì không tạo thêm; khi phiếu đã được đóng, sự kiện kế tiếp mở phiếu mới. Bạn ghép chuỗi từ những thứ không đổi, như tên cảnh báo và mã máy, và bỏ thời điểm ra ngoài.'),
    p('Check what is still open to new accounts before you plan around this family of tools. Change Manager and Incident Manager stopped accepting new customers on 7 November 2025, and Application Manager followed on 30 July 2026. OpsCenter and Fleet Manager carry no such notice as of late December 2026. Older articles suggest syncing tickets to Jira or ServiceNow through AWS Service Management Connector; its support ends on 31 March 2027, so choose another integration for new work.',
      'Trước khi tính chuyện dùng cả nhóm công cụ này, bạn nên kiểm xem thứ nào còn mở cho tài khoản mới. Change Manager và Incident Manager ngừng nhận khách mới từ 07/11/2025, Application Manager theo sau vào 30/07/2026. Tới cuối tháng 12/2026, OpsCenter và Fleet Manager chưa có thông báo như vậy. Bài viết cũ hay gợi ý đồng bộ phiếu sang Jira hoặc ServiceNow qua AWS Service Management Connector; công cụ này hết hỗ trợ vào 31/03/2027, nên việc mới cần chọn cách nối khác.'),
    h('The chapter on one page', 'Cả chương trên một trang'),
    bang([['The job', 'Việc cần làm'], ['The tool', 'Công cụ'], ['Lesson', 'Bài']],
      [['Open a shell or a tunnel', 'Mở shell hoặc đường hầm'], 'Session Manager', '4.2'],
      [['Do one thing on many machines now', 'Làm một việc trên nhiều máy ngay'], 'Run Command', '4.3'],
      [['Ordered steps with approval', 'Nhiều bước có phê duyệt'], 'Automation', '4.3'],
      [['Install security fixes on schedule', 'Cài bản vá theo lịch'], 'Patch Manager', '4.4'],
      [['Store settings; switch features safely', 'Cất cấu hình; bật tính năng an toàn'], 'Parameter Store, AppConfig', '4.5'],
      [['Keep a setting in place', 'Giữ một thiết lập đúng chỗ'], 'State Manager', '4.6'],
      [['Know what is installed', 'Biết máy cài gì'], 'Inventory', '4.6'],
      [['Track problems in one place', 'Theo dõi sự cố ở một nơi'], 'OpsCenter', '4.6']),
    p('State Manager also deserves a look from the attacker’s side. Someone with permission to create associations can have their program reinstalled every night, and removing the program alone won’t help. The order of cleaning is to revoke the stolen access, delete the association, then clean the machines. An alert on <code>CreateAssociation</code> in CloudTrail tells you early.',
      'State Manager cũng nên được nhìn từ phía kẻ tấn công. Ai có quyền tạo association có thể khiến chương trình của họ được cài lại mỗi đêm, và chỉ xoá chương trình thì không ăn thua. Thứ tự dọn là thu hồi quyền bị lộ, xoá association, rồi mới làm sạch máy. Đặt cảnh báo trên lời gọi <code>CreateAssociation</code> trong CloudTrail giúp bạn biết sớm.'),
  ],
  may: true, phut: 25,
  viec: [
    ['Read <code>drift.js</code> without running it. What will the report column say at 09:10, and why?', 'Đọc <code>drift.js</code> mà chưa chạy. Cột report lúc 09:10 sẽ ghi gì, vì sao?'],
    ['Run it. Explain the difference between 50 tickets and 2 tickets for the same events.', 'Chạy script. Giải thích vì sao cùng những sự kiện đó mà nơi thì 50 phiếu, nơi thì 2 phiếu.'],
    ['Extend the inventory with a fifth row whose version is 3.0.10, then replace <code>older</code> with a plain text comparison and see which machine is missed.', 'Thêm vào inventory dòng thứ năm có phiên bản 3.0.10, rồi thay <code>older</code> bằng phép so chữ thông thường và xem máy nào bị bỏ sót.'],
  ],
  giai: [
    chay(`// drift.js: a drift timeline, an inventory question and duplicate tickets
const want = "running";
const nodes = { "web-1": "running", "web-2": "running", "web-3": "running" };
let report = {};
function association(time) { // re-applies the wanted state, then reports
  for (const id of Object.keys(nodes)) { nodes[id] = want; report[id] = "Compliant"; }
  show(time + " association ran");
}
function show(text) {
  const real = Object.entries(nodes).filter(([, s]) => s !== want).map(([id]) => id);
  console.log(text.padEnd(27), "report:", new Set(Object.values(report)).size === 1 ? "all Compliant" : "-",
    "| really drifted:", real.join(",") || "none");
}
association("02:00");
nodes["web-3"] = "stopped"; show("09:10 agent stopped by hand");
show("13:00 nobody has noticed");
association("14:00");

const older = (a, b) => { // numeric, part by part
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i];
  return false;
};
const inventory = [
  ["prod", "web-1", "openssl", "3.0.13"], ["prod", "web-2", "openssl", "3.0.9"],
  ["staging", "job-1", "openssl", "3.0.9"], ["dev", "box-1", "nginx", "1.26.0"],
];
const hits = inventory.filter(([, , name, v]) => name === "openssl" && older(v, "3.0.13"));
console.log("need openssl 3.0.13:", hits.map(([a, id]) => a + "/" + id).join(", "));

function tickets(events, key) {
  const open = new Set(); let created = 0;
  for (const e of events) {
    const k = key(e);
    if (e.state === "RESOLVED") open.delete(k);
    else if (!open.has(k)) { open.add(k); created++; }
  }
  return created;
}
const events = Array.from({ length: 50 }, (_, i) => ({ alarm: "disk-full", node: "web-2", at: i, state: "ALARM" }));
events.splice(30, 0, { alarm: "disk-full", node: "web-2", state: "RESOLVED" });
console.log("tickets, key with time:", tickets(events, (e) => e.alarm + e.at), "| key alarm+node:", tickets(events, (e) => e.alarm + e.node));`,
`02:00 association ran       report: all Compliant | really drifted: none
09:10 agent stopped by hand report: all Compliant | really drifted: web-3
13:00 nobody has noticed    report: all Compliant | really drifted: web-3
14:00 association ran       report: all Compliant | really drifted: none
need openssl 3.0.13: prod/web-2, staging/job-1
tickets, key with time: 50 | key alarm+node: 2`),
    p('The report repeats the result of the last run, so it stays Compliant while <code>web-3</code> is down for almost five hours. The two openssl machines were found in two accounts without a login. For the tickets, a key containing the time makes every event unique. With alarm and node as the key, the first thirty events share one ticket, somebody resolves it, and the next event opens a second one, which is what you want: the problem came back.',
      'Báo cáo chỉ nhắc lại kết quả lần chạy gần nhất, nên vẫn ghi Compliant trong khi <code>web-3</code> hỏng gần năm giờ. Hai máy openssl được tìm ra ở hai tài khoản mà không cần đăng nhập. Về phiếu, khoá có chứa thời điểm khiến sự kiện nào cũng khác nhau. Dùng cảnh báo cộng mã máy làm khoá thì ba mươi sự kiện đầu chung một phiếu, có người đóng phiếu, rồi sự kiện sau mở phiếu thứ hai. Đúng ý bạn cần: vấn đề đã quay lại.'),
    p('In a text comparison, “3.0.10” comes before “3.0.13” as it should, but “3.0.9” comes after it, so both vulnerable 3.0.9 machines disappear from the list. The SQL query above avoids the trap by matching an exact version; a range needs numeric parts.',
      'So theo chữ, “3.0.10” đứng trước “3.0.13” là đúng, nhưng “3.0.9” lại đứng sau, nên cả hai máy 3.0.9 dính lỗi biến mất khỏi danh sách. Câu SQL ở trên tránh được bẫy này vì so đúng một phiên bản; muốn so theo khoảng thì phải tách từng con số.'),
  ],
  tuKiem: [
    [['Run Command or State Manager to make sure an agent is always running?', 'Muốn agent luôn chạy thì dùng Run Command hay State Manager?'], ['State Manager, because it repeats on a schedule and covers new machines with the same tag. Run Command acts once.', 'State Manager, vì nó lặp theo lịch và phủ cả máy mới cùng tag. Run Command chỉ làm một lần.']],
    [['Why can a Compliant node be broken right now?', 'Vì sao máy đang ghi Compliant mà lúc này lại hỏng?'], ['The status describes the last association run. Changes made after it show up, or are silently repaired, at the next run.', 'Trạng thái mô tả lần chạy gần nhất. Thay đổi sau đó phải tới lần chạy kế tiếp mới lộ ra, hoặc được sửa lại trong im lặng.']],
    [['How would you list machines with one package across ten accounts?', 'Làm sao liệt kê máy có một gói nào đó trên mười tài khoản?'], ['Inventory in each account, resource data sync into one bucket, then a query in Athena.', 'Bật Inventory ở từng tài khoản, resource data sync về một bucket, rồi truy vấn bằng Athena.']],
    [['What belongs in a deduplication string?', 'Chuỗi chống trùng nên chứa gì?'], ['The parts that identify the problem: alarm and resource. A timestamp or a changing value would make every event a new ticket.', 'Những phần nhận diện vấn đề: cảnh báo và tài nguyên. Có thời điểm hay giá trị thay đổi thì sự kiện nào cũng thành phiếu mới.']],
  ],
  phongVan: [
    [['How do you deal with configuration drift?', 'Bạn xử lý trôi cấu hình thế nào?'], ['“I decide which settings must hold, put them in a document and let State Manager apply them by tag. For servers I can replace, I prefer rebuilding from an image. And I add an alarm for the few settings where waiting for the next run is too long.”', '“Em chọn ra thiết lập nào bắt buộc phải giữ, đưa vào một document rồi để State Manager áp theo tag. Máy nào thay được thì em thích dựng lại từ ảnh hơn. Với vài thiết lập không thể chờ tới lần chạy sau, em đặt thêm cảnh báo.”']],
    [['A new vulnerability is announced. What do you do in the first hour?', 'Vừa có lỗ hổng mới được công bố. Giờ đầu bạn làm gì?'], ['“Find out where we have it. Inventory gives me package versions across accounts, and Inspector covers libraries inside applications. I sort by exposure to the internet, patch or shield those first, and record which machines didn’t report, because I can’t clear a machine I can’t see.”', '“Tìm xem mình có nó ở đâu. Inventory cho em phiên bản gói trên các tài khoản, Inspector lo phần thư viện trong ứng dụng. Em xếp theo mức phơi ra Internet, vá hoặc che nhóm đó trước, và ghi lại máy nào không báo cáo, vì máy em không nhìn thấy thì chưa thể coi là sạch.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-5-1-neu-da-hoc', '5.1 — CloudWatch basics recalled, and what this chapter adds', '5.1 — Nhắc CloudWatch căn bản, và chương này thêm gì'),
  lien: [
    link('aws-devops-pro', 'adp-6-3-incident-manager', 'On-call and incident tooling', 'Trực sự cố và công cụ'),
    link('aws-devops-pro', 'adp-7-2-aws-config', 'AWS Config in depth', 'AWS Config đi sâu'),
    link('incident-response', 'ir-6-4-diet-tru', 'Removing an attacker for good', 'Diệt trừ tận gốc'),
    link('linux-bash', 'lnx-11-1-systemd-unit', 'systemd units', 'Unit của systemd'),
  ],
});
