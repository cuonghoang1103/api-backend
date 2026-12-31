import { bai, p, h, soDo, loi, link, chay, bang } from './_chung.mjs';

export const vanHanhTuanThu = bai({
  duAn: true,
  lead: ['The platform has been live for a week when the university’s security officer sends four short questions. Who can log in to your servers? When were they last patched? How would you know if someone opened a port? And how long would it stay open? “We’re careful” isn’t an answer to any of them. This part of the project replaces being careful with things you can show: a session log, a patch report, an alarm history and a security group that closes itself.',
    'Nền tảng chạy được một tuần thì cán bộ an ninh của trường gửi bốn câu ngắn. Ai đăng nhập được vào máy chủ? Lần vá gần nhất là khi nào? Có người mở cổng thì các bạn biết bằng cách nào? Và nó mở trong bao lâu? “Bọn em cẩn thận lắm” không trả lời được câu nào. Phần này của dự án thay sự cẩn thận bằng những thứ đưa ra xem được: nhật ký phiên, báo cáo vá, lịch sử cảnh báo và một security group biết tự đóng.'],
  noiDung: [
    h('What this part costs', 'Phần này tốn bao nhiêu'),
    p('<strong>On paper: nothing.</strong> The local exercise tests your repair logic, which is the part most likely to go wrong. <strong>On AWS:</strong> prices are for us-east-1, read on 31 December 2026. The environment from 12.1 is still the big line, at about 0.13 USD an hour. AWS Config charges 0.003 USD per recorded item plus 0.001 USD per rule evaluation, so record only the resource types you need. A composite alarm is 0.50 USD a month and an Automation step 0.002 USD. GuardDuty has a 30-day free trial in each account and Region and starts charging after it.',
      '<strong>Trên giấy: không tốn gì.</strong> Bài tập tại máy thử phần logic sửa lỗi, cũng là phần dễ sai nhất. <strong>Trên AWS:</strong> giá us-east-1, đọc ngày 31/12/2026. Môi trường ở bài 12.1 vẫn là dòng lớn nhất, khoảng 0,13 USD một giờ. AWS Config tính 0,003 USD cho mỗi lần ghi nhận tài nguyên, cộng 0,001 USD mỗi lượt đánh giá luật, nên chỉ ghi những loại tài nguyên bạn cần. Một composite alarm là 0,50 USD một tháng, một bước Automation là 0,002 USD. GuardDuty cho dùng thử 30 ngày ở mỗi tài khoản và Region, sau đó bắt đầu tính tiền.'),
    p('Put the end on your calendar today: disable GuardDuty before the trial ends, stop the Config recorder and empty its bucket, delete the alarms and topics, then delete the stacks. These services live outside your application stack if you turned them on by hand, and they’re easy to forget.',
      'Ghi luôn ngày kết thúc vào lịch: tắt GuardDuty trước khi hết dùng thử, dừng bộ ghi của Config và dọn rỗng bucket của nó, xoá cảnh báo và topic, rồi xoá các stack. Nếu bạn bật bằng tay thì những dịch vụ này nằm ngoài stack ứng dụng, rất dễ quên.'),
    h('Requirement 1: no port 22, and proof of who came in', 'Yêu cầu 1: không cổng 22, và có bằng chứng ai đã vào'),
    p('People enter servers through Session Manager only. Decide who may start a session, on which machines, and where the session log is stored. The order of work matters. Open a session that works <em>first</em>, and remove the SSH rule afterwards, otherwise you may lock yourself out. If LabFlow’s service runs on Fargate there’s no server to enter. Use ECS Exec for containers, and add one small EC2 instance, for example a nightly report worker, so you have something to patch. Put that instance into your cost calculator.',
      'Con người vào máy chủ chỉ qua Session Manager. Bạn quyết định ai được mở phiên, trên máy nào, và nhật ký phiên lưu ở đâu. Thứ tự làm rất quan trọng. Mở được một phiên <em>trước</em>, sau đó mới gỡ luật SSH, không thì có thể tự nhốt mình ở ngoài. Nếu dịch vụ của LabFlow chạy trên Fargate thì không có máy chủ nào để vào. Bạn dùng ECS Exec cho container, và thêm một máy EC2 nhỏ, chẳng hạn máy làm báo cáo ban đêm, để có thứ mà vá. Nhớ đưa máy đó vào bảng tính chi phí.'),
    h('Requirement 2: patch without breaking', 'Yêu cầu 2: vá mà không làm hỏng'),
    p('Write a patch plan with an approval delay, a test group that goes first, a limit on how many machines can fail before the run stops, and a health check of the <em>application</em> afterwards. A reboot that succeeds tells you that Linux started. It doesn’t tell you that students can book a room.',
      'Viết kế hoạch vá gồm thời gian chờ duyệt bản vá, nhóm thử đi trước, giới hạn số máy hỏng thì dừng đợt, và một phép kiểm sức khoẻ <em>ứng dụng</em> sau đó. Khởi động lại thành công chỉ nói rằng Linux đã lên. Nó không nói rằng sinh viên đặt được phòng.'),
    p('Know what Patch Manager doesn’t cover. In December 2021 the Log4Shell flaw sat inside a Java library packed into applications, and updating the operating system left it exactly where it was. Your plan needs a second half: scan images and libraries in the build, and redeploy a rebuilt image.',
      'Bạn cũng cần biết Patch Manager không lo phần nào. Tháng 12/2021, lỗ hổng Log4Shell nằm trong một thư viện Java đóng gói trong ứng dụng, nên cập nhật hệ điều hành xong nó vẫn y nguyên. Kế hoạch cần nửa thứ hai: quét ảnh và thư viện lúc dựng, rồi triển khai lại ảnh đã dựng mới.'),
    h('Requirement 3: one alarm that means something', 'Yêu cầu 3: một cảnh báo thật sự có nghĩa'),
    p('Create three small alarms and one composite. The person on call is paged when errors <em>and</em> slowness appear together, or when a target is unhealthy. In words: (5xx rate above 2% AND p99 above 800 ms) OR at least one unhealthy host. Write the expression yourself and choose the period from your traffic.',
      'Tạo ba cảnh báo nhỏ và một composite. Người trực bị gọi khi lỗi <em>và</em> chậm xuất hiện cùng lúc, hoặc khi có target không khoẻ. Nói bằng lời: (tỉ lệ 5xx trên 2% VÀ p99 trên 800 ms) HOẶC có ít nhất một host không khoẻ. Bạn tự viết biểu thức và chọn chu kỳ theo lưu lượng của mình.'),
    p('Three decisions go with it. What happens during a deployment, when brief noise is expected? What does an alarm do when no data arrives at night, and is silence good or bad? And does the message link to a runbook? An alarm that wakes someone without telling them where to begin has done half its job.',
      'Kèm theo là ba quyết định. Trong lúc triển khai, khi nhiễu ngắn là chuyện bình thường, thì xử lý thế nào? Ban đêm không có dữ liệu thì cảnh báo làm gì, im lặng là tốt hay xấu? Và tin nhắn có dẫn tới runbook không? Cảnh báo dựng người ta dậy mà không nói bắt đầu từ đâu thì mới làm được nửa việc.'),
    h('Requirement 4: rules and a report', 'Yêu cầu 4: luật và báo cáo'),
    p('Turn on two managed Config rules: <code>restricted-ssh</code>, which marks a security group that allows SSH from anywhere, and the check on patch compliance of managed instances. Put them in a conformance pack if you’d like one combined report. The deliverable is a single page for the security officer: the rule, the number of resources, how many failed, since when, and who’s fixing them.',
      'Bật hai luật quản lý sẵn của Config: <code>restricted-ssh</code>, đánh dấu security group cho SSH từ mọi nơi, và luật kiểm tình trạng vá của máy được quản lý. Muốn có một báo cáo gộp thì gói chúng vào conformance pack. Thứ phải nộp là đúng một trang cho cán bộ an ninh: tên luật, số tài nguyên, bao nhiêu cái không đạt, từ khi nào, ai đang xử lý.'),
    h('Requirement 5: the security group that closes itself', 'Yêu cầu 5: security group biết tự đóng'),
    soDo('A[Someone opens port 22 to the world] --> B[Config marks NON_COMPLIANT]\n  B --> C[EventBridge rule or Config remediation]\n  C --> D[Automation runbook removes only the bad rule]\n  D --> E[Message: who, what, which group]\n  D -->|repair fails| F[Page a person]\n  E --> G[Config checks again: COMPLIANT]',
      'A[Có người mở cổng 22 cho cả thế giới] --> B[Config ghi NON_COMPLIANT]\n  B --> C[Luật EventBridge hoặc remediation của Config]\n  C --> D[Runbook Automation chỉ gỡ đúng luật xấu]\n  D --> E[Tin nhắn: ai, việc gì, nhóm nào]\n  D -->|sửa hỏng| F[Gọi người]\n  E --> G[Config kiểm lại: COMPLIANT]'),
    p('AWS offers ready-made runbooks, and you have to read the small print. One of them, <code>AWSConfigRemediation-RemoveUnrestrictedSourceIngressRules</code>, removes every rule open to all sources. On a public load balancer that includes port 443, so the repair would take LabFlow offline. Another, <code>AWS-DisablePublicAccessForSecurityGroup</code>, targets SSH and RDP, and its page warns that it can fail when the group doesn’t contain the exact patterns it expects. You can still use one, with a scope that keeps load balancers out, or write your own.',
      'AWS có sẵn runbook, nhưng phải đọc phần chữ nhỏ. Một cái tên <code>AWSConfigRemediation-RemoveUnrestrictedSourceIngressRules</code> gỡ mọi luật mở cho mọi nguồn. Với bộ cân bằng tải công khai thì gồm cả cổng 443, tức là việc “sửa” sẽ làm LabFlow ngừng phục vụ. Cái khác, <code>AWS-DisablePublicAccessForSecurityGroup</code>, nhắm vào SSH và RDP, và trang tài liệu cảnh báo nó có thể lỗi khi nhóm không có đúng những mẫu luật nó chờ đợi. Bạn vẫn dùng được, với phạm vi loại bộ cân bằng tải ra, hoặc tự viết.'),
    p('Your automation has to answer five questions. Which rules may it touch? What if it runs twice on the same group? How does it behave if somebody’s script opens the port again every minute? Who’s told when it fails? What does it do in the middle of a real emergency, when an engineer opened something on purpose?',
      'Phần tự động của bạn phải trả lời năm câu hỏi. Nó được đụng vào luật nào? Chạy hai lần trên cùng một nhóm thì sao? Nếu script của ai đó cứ mỗi phút lại mở cổng thì nó xử sự thế nào? Nó hỏng thì ai được báo? Giữa lúc khẩn cấp thật, khi kỹ sư cố ý mở, thì nó làm gì?'),
    loi('A team tests the repair on an empty security group, sees it turn green and enables it everywhere. The first public load balancer loses its HTTPS rule at lunchtime. Always test on a group that has one bad rule <em>and</em> one good public rule, because leaving the good one alone is the harder half.',
      'Một đội thử phần tự sửa trên security group trống, thấy chuyển xanh rồi bật khắp nơi. Bộ cân bằng tải công khai đầu tiên mất luật HTTPS vào giờ ăn trưa. Luôn thử trên nhóm có một luật xấu <em>và</em> một luật công khai đúng, vì để yên cái đúng mới là nửa khó.'),
    loi('The dead-letter queue is empty, so the team believes every repair worked. That queue only holds events EventBridge couldn’t deliver. A runbook that started and then failed leaves nothing there. Send a message on failed executions too, and compare with what Config says afterwards.',
      'Hàng đợi thư chết trống trơn nên cả đội tin là lần sửa nào cũng thành công. Hàng đợi đó chỉ giữ những sự kiện EventBridge không giao được. Runbook đã chạy rồi mới hỏng thì không để lại gì ở đó. Hãy gửi tin cả khi lượt chạy hỏng, và đối chiếu với kết quả Config sau đó.'),
    h('One more pair of eyes', 'Thêm một đôi mắt'),
    p('Turn on GuardDuty for the drill and send findings of high severity to the same place as your alarms. Config tells you a door was left open. GuardDuty may tell you someone’s trying the handle. You don’t need to build a response for each finding type. Choose one and write the first five minutes.',
      'Bật GuardDuty cho buổi diễn tập và gửi phát hiện mức cao về cùng nơi nhận cảnh báo. Config cho biết có cánh cửa bỏ ngỏ. GuardDuty có thể cho biết có người đang vặn tay nắm. Không cần dựng cách ứng phó cho từng loại phát hiện. Bạn chọn một loại và viết ra năm phút đầu tiên phải làm gì.'),
  ],
  may: true, phut: 40,
  viec: [
    ['Write the access policy, the patch plan and the composite alarm on one page. Give a reason next to every number.', 'Viết chính sách truy cập, kế hoạch vá và composite alarm trong một trang. Cạnh mỗi con số ghi lý do.'],
    ['Copy the test table below and write <code>portsToClose</code> yourself until all six cases pass. Then add two cases of your own, one of them with a port range such as 20–30.', 'Chép bảng ca thử bên dưới rồi tự viết hàm <code>portsToClose</code> tới khi cả sáu ca đạt. Sau đó thêm hai ca của bạn, trong đó một ca có dải cổng như 20–30.'],
    ['Answer the five questions about your automation in one or two sentences each.', 'Trả lời năm câu hỏi về phần tự động, mỗi câu một hai câu văn.'],
    ['Write the one-page compliance report for the security officer. Use invented but consistent data and label it as sample data.', 'Viết báo cáo tuân thủ một trang cho cán bộ an ninh. Dùng dữ liệu tự đặt nhưng nhất quán, và ghi rõ là dữ liệu mẫu.'],
  ],
  giai: [
    p('The function below does nothing on purpose. Three cases already pass, and that’s worth a thought: a repair that never acts looks half correct. Your job is to turn 3 of 6 into 6 of 6 without breaking the ones that pass.',
      'Hàm dưới đây cố ý không làm gì. Ba ca đã đạt sẵn, và điều đó đáng suy nghĩ: một phần tự sửa không bao giờ hành động vẫn trông như đúng một nửa. Việc của bạn là đưa 3 trên 6 lên 6 trên 6 mà không làm hỏng những ca đang đạt.'),
    chay(`// The test table is given. The function is yours: this stub touches nothing.
const APPROVED_PUBLIC = [443];
function portsToClose(rules, approvedPublic) {
  return []; // TODO: your decision goes here
}

const cases = [
  { name: "SSH open to IPv4", rules: [{ port: 22, from: "0.0.0.0/0" }], want: [22] },
  { name: "SSH open to IPv6", rules: [{ port: 22, from: "::/0" }], want: [22] },
  { name: "public HTTPS", rules: [{ port: 443, from: "0.0.0.0/0" }], want: [] },
  { name: "HTTPS and SSH together",
    rules: [{ port: 443, from: "0.0.0.0/0" }, { port: 22, from: "0.0.0.0/0" }], want: [22] },
  { name: "database from the app group", rules: [{ port: 5432, from: "sg-app" }], want: [] },
  { name: "already repaired", rules: [], want: [] },
];
let passed = 0;
for (const c of cases) {
  const got = portsToClose(c.rules, APPROVED_PUBLIC);
  const ok = JSON.stringify(got) === JSON.stringify(c.want);
  if (ok) passed++;
  console.log(ok ? "pass" : "FAIL", c.name, "want", JSON.stringify(c.want), "got", JSON.stringify(got));
}
console.log(passed + "/" + cases.length, "cases");`, `FAIL SSH open to IPv4 want [22] got []
FAIL SSH open to IPv6 want [22] got []
pass public HTTPS want [] got []
FAIL HTTPS and SSH together want [22] got []
pass database from the app group want [] got []
pass already repaired want [] got []
3/6 cases`),
    p('Hints. Compare sources, not only ports, and remember that IPv6 has its own “everyone”. The last case is about running twice: nothing left to close must be a success, not an error. For the range, ask whether you can remove part of a rule or have to remove it whole and say so in the message. For a loop that keeps reopening the port, count repairs per group and hand over to a person after a limit you choose.',
      'Gợi ý. So cả nguồn chứ không chỉ cổng, và nhớ IPv6 có “tất cả mọi người” của riêng nó. Ca cuối nói về chuyện chạy hai lần: không còn gì để đóng phải tính là thành công, không phải lỗi. Với dải cổng, hãy tự hỏi có gỡ được một phần của luật không, hay phải gỡ cả luật rồi nói rõ trong tin nhắn. Với vòng lặp cứ mở lại cổng, đếm số lần sửa của từng nhóm và chuyển cho người khi quá giới hạn bạn chọn.'),
    bang([['Grading, 25 points', 'Bảng chấm, 25 điểm'], ['Full marks when', 'Trọn điểm khi'], ['Points', 'Điểm']],
      [['Access', 'Truy cập'], ['No inbound port 22, and you can show who opened a session and when', 'Không có cổng 22 đi vào, chỉ ra được ai mở phiên và lúc nào'], '5'],
      [['Patching', 'Vá'], ['Test group, stop limit and application check, plus a plan for libraries', 'Có nhóm thử, giới hạn dừng, kiểm ứng dụng, kèm kế hoạch cho thư viện'], '5'],
      [['Alarm', 'Cảnh báo'], ['Brief noise stays quiet, and real trouble pages with a runbook link', 'Nhiễu ngắn thì im, sự cố thật thì gọi kèm đường dẫn runbook'], '5'],
      [['Automatic repair', 'Tự sửa'], ['All cases pass, HTTPS survives, a failed repair reaches a person', 'Đạt mọi ca, HTTPS còn nguyên, sửa hỏng thì có người biết'], '7'],
      [['Report', 'Báo cáo'], ['Someone outside the team understands it in two minutes', 'Người ngoài đội đọc hai phút là hiểu'], '3']),
    p('If you deployed, add three screenshots or log lines as evidence with account numbers hidden: a session, a rule turning red, and the same rule turning green. Note the time between the last two. That’s your answer to “how long would it stay open”.',
      'Nếu có triển khai thật, thêm ba ảnh chụp hoặc dòng log làm bằng chứng, che số tài khoản: một phiên đăng nhập, một luật chuyển đỏ, và chính luật đó chuyển xanh. Ghi thời gian giữa hai lần sau. Đó là câu trả lời cho “nó mở trong bao lâu”.'),
  ],
  tuKiem: [
    [['Why open a working session before you remove the SSH rule?', 'Vì sao phải mở được phiên trước rồi mới gỡ luật SSH?'], ['Session Manager depends on the agent, the instance role and a network path. If one is missing and SSH is already gone, you’ve lost the way in to fix it.', 'Session Manager phụ thuộc agent, role của máy và đường mạng. Thiếu một thứ mà SSH đã gỡ mất, bạn không còn lối vào để sửa.']],
    [['All instances are patched. Is LabFlow safe from a flaw like Log4Shell?', 'Mọi máy đã vá. LabFlow có an toàn trước lỗi kiểu Log4Shell không?'], ['Not because of that. The flaw was in a library shipped inside the application. You need to know which libraries each image contains, rebuild it with a fixed version and deploy it.', 'Không, nếu chỉ dựa vào đó. Lỗi nằm trong thư viện đi kèm ứng dụng. Bạn phải biết mỗi ảnh chứa thư viện nào, dựng lại với bản đã sửa rồi triển khai.']],
    [['The error alarm has no data between 2 and 4 a.m. What should it do?', 'Cảnh báo lỗi không có dữ liệu từ 2 tới 4 giờ sáng. Nó nên làm gì?'], ['It depends on the meaning. No requests at night can be normal for an error rate, so treat it as fine. For a heartbeat from a backup job, silence is the problem and should raise the alarm.', 'Tuỳ ý nghĩa. Ban đêm không có yêu cầu là bình thường với tỉ lệ lỗi, nên coi là ổn. Còn với nhịp báo của việc sao lưu, im lặng chính là sự cố và phải báo động.']],
    [['Your repair ran, Config still shows red. Name two explanations.', 'Phần tự sửa đã chạy mà Config vẫn đỏ. Nêu hai cách giải thích.'], ['Config may not have evaluated again yet, or the repair failed or missed a rule such as the IPv6 one. Check the status of the execution and the group itself before you run it again.', 'Có thể Config chưa đánh giá lại, hoặc lần sửa hỏng hay bỏ sót một luật, như luật IPv6. Xem trạng thái lượt chạy và chính security group đó trước khi chạy lại.']],
  ],
  phongVan: [
    [['How much would you automate in security repairs?', 'Trong việc tự sửa lỗi bảo mật, em tự động tới mức nào?'], ['“I start with alerts only, look at two weeks of results, then automate the cases where the fix is small and easy to undo. Closing public SSH qualifies. Isolating a production server doesn’t, so a person confirms that one. Every automatic change sends a message with the resource and the reason, and it has a limit on how often it may run.”', '“Em bắt đầu bằng chỉ cảnh báo, xem kết quả hai tuần, rồi tự động hoá những ca cách sửa nhỏ và dễ hoàn tác. Đóng SSH công khai thì được. Cô lập một máy production thì không, phải có người xác nhận. Lần tự sửa nào cũng gửi tin kèm tài nguyên và lý do, và có giới hạn số lần chạy.”']],
    [['An auditor asks for proof that nobody uses SSH. What do you show?', 'Kiểm toán viên đòi bằng chứng không ai dùng SSH. Em đưa gì?'], ['“The Config history of the rule for the period, including the times it was red and how fast it was closed. Then the list of sessions with names and times. I’d show the exceptions first. A report with no exceptions at all makes people wonder if anyone was looking.”', '“Lịch sử luật Config trong khoảng thời gian đó, có cả những lần đỏ và bao lâu thì đóng. Rồi danh sách phiên kèm tên và giờ. Em đưa các ngoại lệ ra trước. Báo cáo không có ngoại lệ nào dễ khiến người ta hỏi có ai thật sự theo dõi không.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-12-4-dien-tap-don-dep', 'Lesson 12.4: break it on purpose, measure the recovery, then delete everything.', 'Bài 12.4: cố ý làm hỏng, đo thời gian phục hồi, rồi xoá sạch.'),
  lien: [link('aws-devops-pro', 'adp-4-2-session-manager', 'This course · Lesson 4.2, Session Manager', 'Khoá này · Bài 4.2, Session Manager'),
    link('aws-devops-pro', 'adp-5-3-alarm-nang-cao', 'This course · Lesson 5.3, composite alarms', 'Khoá này · Bài 5.3, composite alarm'),
    link('aws-devops-pro', 'adp-7-2-aws-config', 'This course · Lesson 7.2, AWS Config', 'Khoá này · Bài 7.2, AWS Config'),
    link('incident-response', 'ir-3-3-runbook-web', 'Incident response · Runbooks for a web service', 'Ứng phó sự cố · Runbook cho dịch vụ web')],
});
