import { bai, p, h, soDo, loi, link, chay, mau, bang } from './_chung.mjs';

export const dienTapDonDep = bai({
  duAn: true,
  lead: ['“Our recovery time is ten minutes,” says the LabFlow proposal. The university’s IT manager puts down her pen. “When did you last measure it?” Nobody has. The ten came from a diagram. In this last part of the project you’ll replace guesses with measurements. You’ll release a broken version on purpose, practise losing a Region, write down what the next person needs, and then remove everything so the bill stops too.',
    '“Thời gian phục hồi của bọn em là mười phút,” bản đề xuất LabFlow viết vậy. Chị trưởng phòng CNTT của trường đặt bút xuống: “Lần gần nhất các em đo là khi nào?” Chưa ai đo. Con số mười lấy từ một sơ đồ. Trong phần cuối của dự án, bạn thay phỏng đoán bằng số đo. Bạn cố ý phát hành một bản lỗi, tập cảnh mất cả một Region, viết lại thứ người sau cần, rồi xoá sạch để hoá đơn cũng dừng.'],
  noiDung: [
    h('Pick a level before you break things', 'Chọn mức trước khi phá'),
    bang([['Level', 'Mức'], ['What you do', 'Bạn làm gì'], ['Money', 'Tiền']],
      [['Paper', 'Trên giấy'], ['A friend reads events aloud, you answer with commands and times', 'Một người bạn đọc diễn biến, bạn trả lời bằng lệnh và mốc giờ'], ['None', 'Không tốn']],
      [['Your own machine', 'Trên máy mình'], ['Two copies of the app and a database copy in containers. Stop one, bring up the other, use a stopwatch', 'Hai bản ứng dụng và một bản sao cơ sở dữ liệu trong container. Tắt bên này, dựng bên kia, bấm giờ'], ['None', 'Không tốn']],
      [['AWS, one Region', 'AWS, một Region'], ['The failed release on the environment from 12.2', 'Bản phát hành lỗi trên môi trường ở bài 12.2'], ['About 0.13 USD an hour per environment', 'Khoảng 0,13 USD một giờ mỗi môi trường']],
      [['AWS, two Regions', 'AWS, hai Region'], ['The Region drill with a replicated database', 'Diễn tập mất Region với cơ sở dữ liệu có bản sao'], ['More than double, and it grows quickly', 'Hơn gấp đôi, và tăng rất nhanh']]),
    p('The second level is enough for a good project, and its numbers are real. If you go to two Regions, price the second one in your calculator first, keep it to a single afternoon and read the clean-up section before you start. The prices here are for us-east-1, checked on 31 December 2026.',
      'Mức thứ hai đã đủ cho một dự án tốt, và số đo của nó là thật. Nếu làm hai Region, tính giá Region thứ hai vào bảng trước, gói trong đúng một buổi chiều, và đọc phần dọn dẹp trước khi bắt đầu. Giá ở đây là us-east-1, kiểm ngày 31/12/2026.'),
    h('Drill 1: a release that fails', 'Diễn tập 1: một bản phát hành hỏng'),
    p('Build version 2.1.4 with a fault that unit tests don’t catch, for example an endpoint that returns 500 for one request in five. Send it through the normal pipeline. The canary takes 10% of the traffic, the 5xx alarm fires and traffic returns to 2.1.3. Write the prediction <em>before</em> you press anything: which alarm, after how many minutes, how many failed requests.',
      'Dựng bản 2.1.4 với một lỗi mà kiểm thử đơn vị không bắt được, chẳng hạn một địa chỉ cứ năm yêu cầu thì trả 500 một lần. Đưa nó qua đường ống như bình thường. Canary nhận 10% lưu lượng, cảnh báo 5xx nổ và lưu lượng về 2.1.3. Viết dự đoán <em>trước khi</em> bấm: cảnh báo nào nổ, sau mấy phút, bao nhiêu yêu cầu hỏng.'),
    p('A fault that hits one request in five, seen by 10% of users, is only about 2% of all requests. Would your 5xx alarm see that across the whole service, or do you have to watch the new version’s target group on its own? Many teams find out in this drill that their alarm was watching the average.',
      'Lỗi trúng một trên năm yêu cầu, mà chỉ 10% người dùng gặp, tính ra chừng 2% tổng số yêu cầu. Cảnh báo 5xx của bạn nhìn cả dịch vụ thì có thấy không, hay phải theo dõi riêng target group của bản mới? Nhiều đội tới buổi diễn tập này mới biết cảnh báo của mình đang nhìn số trung bình.'),
    p('Then ask the uncomfortable question. During those minutes, did version 2.1.4 write anything? A rollback changes the code and leaves the data alone. Find the rows it touched and decide what to do with them.',
      'Rồi hỏi câu khó chịu hơn. Trong mấy phút đó, bản 2.1.4 có ghi gì không? Lùi bản đổi mã chứ không đụng tới dữ liệu. Hãy tìm những dòng nó đã động vào và quyết định xử lý ra sao.'),
    h('Drill 2: the Region is gone', 'Diễn tập 2: mất cả Region'),
    p('Two numbers matter. <strong>RTO</strong> is the time from the failure until users can work again. <strong>RPO</strong> is how much recent data is lost, measured in time. Both are promises until you’ve measured them.',
      'Có hai con số quan trọng. <strong>RTO</strong> là thời gian từ lúc hỏng tới lúc người dùng làm việc lại được. <strong>RPO</strong> là lượng dữ liệu gần nhất bị mất, đo bằng thời gian. Chưa đo thì cả hai mới là lời hứa.'),
    soDo('A[Failure starts] --> B[Detected by health check]\n  B --> C[A person decides to move]\n  C --> D[Database copy is promoted]\n  D --> E[DNS sends users to the other side]\n  E --> F[Smoke test passes: RTO ends here]',
      'A[Bắt đầu hỏng] --> B[Health check phát hiện]\n  B --> C[Có người quyết định chuyển]\n  C --> D[Bản sao cơ sở dữ liệu được đưa lên chính]\n  D --> E[DNS đưa người dùng sang bên kia]\n  E --> F[Kiểm thử khói đạt: RTO tính tới đây]'),
    p('The clock stops at the last box, when a booking really goes through, not when the database reports “available”. Write down the time of each step to the second, in UTC. The lost data is the gap between the last order written on the broken side and the last order that exists in the copy.',
      'Đồng hồ dừng ở ô cuối, khi đặt được một phòng thật, chứ không phải khi cơ sở dữ liệu báo “available”. Ghi giờ từng bước tới giây, theo UTC. Phần dữ liệu mất là khoảng cách giữa đơn cuối cùng ghi ở bên hỏng và đơn cuối cùng có trong bản sao.'),
    p('Things that surprise people: DNS answers are remembered for their TTL, so some users arrive late. The secret or KMS key that the app needs may not exist on the other side. And coming back is a second move that needs its own plan. In December 2021 a long disturbance in us-east-1 also affected consoles and support tools, so keep your instructions somewhere that doesn’t depend on the Region you’re leaving.',
      'Những điều hay làm người ta bất ngờ: câu trả lời DNS được nhớ trong thời gian TTL, nên có người dùng sang muộn. Bí mật hay khoá KMS mà ứng dụng cần có thể không có ở bên kia. Và quay về là một lần chuyển nữa, cần kế hoạch riêng. Tháng 12/2021, một đợt trục trặc dài ở us-east-1 ảnh hưởng cả console lẫn công cụ hỗ trợ, nên hãy để bản hướng dẫn ở nơi không phụ thuộc vào Region bạn đang rời đi.'),
    loi('A team copies “RTO 5 minutes, RPO under 2 seconds” from an article into its CV project. The interviewer asks how RPO was measured. Numbers from someone else’s system describe someone else’s system. “14 minutes, on two containers at home, and here’s the log” is a much stronger line.',
      'Có đội chép “RTO 5 phút, RPO dưới 2 giây” từ một bài viết vào dự án trong CV. Người phỏng vấn hỏi RPO đo bằng cách nào. Số của hệ thống người khác thì nói về hệ thống người khác. “14 phút, trên hai container ở nhà, log đây ạ” là một câu mạnh hơn nhiều.'),
    h('Write it down for the next person', 'Viết lại cho người đến sau'),
    p('You owe two documents. The <strong>runbook</strong> is for use at 3 a.m. and has five parts: which alarm brings you here, read-only commands to confirm it, the steps, how you know it’s fixed, and whom to tell. Test it by handing it to someone who didn’t write it and staying silent.',
      'Bạn còn nợ hai tài liệu. <strong>Runbook</strong> để dùng lúc 3 giờ sáng, gồm năm phần: cảnh báo nào đưa bạn tới đây, lệnh chỉ đọc để xác nhận, các bước làm, dấu hiệu đã xong, và báo cho ai. Cách thử là đưa cho một người không viết nó rồi ngồi im.'),
    p('The <strong>postmortem</strong> is for the week after. It has the timeline, the effect on users, the causes and a list of actions, each with a name and a date. Write about the system and not about people. “The alarm watched the average” can be fixed. “Minh wasn’t careful” can’t.',
      '<strong>Postmortem</strong> dành cho tuần sau đó. Nó có dòng thời gian, ảnh hưởng tới người dùng, các nguyên nhân và danh sách việc cần làm, việc nào cũng có người nhận và ngày hẹn. Viết về hệ thống, đừng viết về con người. “Cảnh báo nhìn số trung bình” thì sửa được. “Minh không cẩn thận” thì không.'),
    mau('text', `Title:                 Release 2.1.4 returned errors to some users
Effect on users:       <how many requests, how many minutes>
Timeline (UTC):        <time> <what was seen or done>
What went well:        <...>
Causes:                <keep asking why until the answer is about the system>
Actions:               <change> | <owner> | <date>`,
    `Tiêu đề:               Bản 2.1.4 trả lỗi cho một số người dùng
Ảnh hưởng:             <bao nhiêu yêu cầu, bao nhiêu phút>
Dòng thời gian (UTC):  <giờ> <thấy gì hoặc làm gì>
Điều làm tốt:          <...>
Nguyên nhân:           <hỏi vì sao tới khi câu trả lời nói về hệ thống>
Việc cần làm:          <thay đổi> | <người nhận> | <ngày hẹn>`),
    h('Delete everything, then look again', 'Xoá sạch, rồi nhìn lại'),
    p('If you used AWS, this part has marks of its own. Work from the outside in, and begin with the second Region, because some setups, Aurora Global Database among them, won’t let you delete the primary while a copy is attached.',
      'Nếu đã dùng AWS, phần này có điểm riêng. Dọn từ ngoài vào trong, và bắt đầu từ Region thứ hai, vì có kiểu dựng, như Aurora Global Database, không cho xoá bản chính khi còn bản sao bám vào.'),
    bang([['Still charging?', 'Còn tính tiền không?'], ['Why people miss it', 'Vì sao hay sót']],
      [['NAT gateways and load balancers', 'NAT gateway và bộ cân bằng tải'], ['Charged by the hour even with no traffic', 'Tính theo giờ kể cả khi không có lưu lượng']],
      [['Public IPv4 addresses', 'Địa chỉ IPv4 công khai'], ['Charged whether they’re used or not', 'Dùng hay không cũng tính']],
      [['Disks and snapshots', 'Ổ đĩa và snapshot'], ['They can outlive the machine or database', 'Có thể còn lại sau khi máy hay cơ sở dữ liệu đã xoá']],
      [['The database kept by a retain policy', 'Cơ sở dữ liệu được giữ lại theo chính sách'], ['You asked the stack to leave it', 'Chính bạn dặn stack để nó lại']],
      [['Bucket versions, images and logs', 'Phiên bản trong bucket, ảnh và log'], ['Old versions don’t appear in the normal list', 'Phiên bản cũ không hiện trong danh sách thường']],
      [['KMS keys and secrets', 'Khoá KMS và bí mật'], ['Deletion has a waiting period, 7 to 30 days for a key', 'Xoá phải chờ, với khoá là 7 tới 30 ngày']],
      [['Config, GuardDuty, alarms', 'Config, GuardDuty, cảnh báo'], ['Turned on by hand, in each Region', 'Bật bằng tay, ở từng Region']]),
    p('Remove DNS records that point to things you’ve deleted, since a name you give up can sometimes be claimed by a stranger who then answers under your domain. After that, search your project tag with Tag Editor in <em>both</em> Regions. Tomorrow, open the billing page and check the charges by day, because the data arrives late. Keep the budget alert for another month. It’s your smoke detector.',
      'Gỡ các bản ghi DNS trỏ tới thứ đã xoá, vì cái tên bạn bỏ đi đôi khi bị người lạ nhận lấy rồi trả lời dưới tên miền của bạn. Sau đó dùng Tag Editor tìm thẻ dự án ở <em>cả hai</em> Region. Ngày mai mở trang thanh toán, xem chi phí theo ngày, vì dữ liệu đến trễ. Giữ cảnh báo ngân sách thêm một tháng. Nó là chuông báo khói của bạn.'),
    loi('Someone checks the Region selected in the console, sees an empty list and closes the project. The drill left a database copy in the other Region. Write the list of Regions at the top of the clean-up page and tick each one.',
      'Có người nhìn Region đang chọn trên console, thấy danh sách trống rồi coi như xong. Buổi diễn tập còn để lại một bản sao cơ sở dữ liệu ở Region kia. Ghi danh sách Region ở đầu trang dọn dẹp và đánh dấu từng cái.'),
  ],
  may: true, phut: 40,
  viec: [
    ['Choose a level. Write predictions for drill 1, run it or walk through it, and put the real result beside each prediction.', 'Chọn một mức. Viết dự đoán cho diễn tập 1, chạy thật hoặc đi qua trên giấy, rồi ghi kết quả thật cạnh từng dự đoán.'],
    ['Run drill 2 with a stopwatch. Put your own times into the calculator below.', 'Làm diễn tập 2 có bấm giờ. Đưa mốc giờ của bạn vào máy tính bên dưới.'],
    ['Write the runbook and a one-page postmortem. Ask someone to follow the runbook without your help, and fix the first place where they stop.', 'Viết runbook và một postmortem dài một trang. Nhờ một người làm theo runbook mà không được bạn giúp, rồi sửa chỗ đầu tiên họ bị khựng.'],
    ['Finish the “what is still charging” page with two dates: the day of deletion and the day of the second check.', 'Hoàn thành trang “còn gì đang tính tiền” với hai ngày: ngày xoá và ngày kiểm lại.'],
  ],
  giai: [
    p('The timeline inside is an example. If you keep those values, you’ve measured nothing, so replace them all.', 'Dòng thời gian bên trong chỉ là ví dụ. Giữ nguyên các giá trị đó thì bạn chưa đo gì cả, nên hãy thay hết.'),
    chay(`// Example timeline. Replace every value with your own notes from the drill (UTC).
const timeline = {
  failureStarted: "02:00:00", detected: "02:01:30", databasePromoted: "02:02:25",
  dnsMoved: "02:04:00", smokeTestGreen: "02:05:20",
};
const lastOrderInPrimary = "01:59:58.9";
const lastOrderInCopy = "01:59:57.1";
const goal = { rtoSeconds: 600, rpoSeconds: 5 };

const seconds = (t) => t.split(":").reduce((sum, part) => sum * 60 + Number(part), 0);
const names = Object.keys(timeline);
for (let i = 1; i < names.length; i++) {
  const step = seconds(timeline[names[i]]) - seconds(timeline[names[i - 1]]);
  if (step < 0) throw new Error(names[i] + " is earlier than " + names[i - 1]);
  console.log(names[i].padEnd(17), "+" + step + "s");
}
const rto = seconds(timeline.smokeTestGreen) - seconds(timeline.failureStarted);
const rpo = seconds(lastOrderInPrimary) - seconds(lastOrderInCopy);
console.log("measured RTO", rto + "s", rto <= goal.rtoSeconds ? "within goal" : "MISSED");
console.log("measured RPO", rpo.toFixed(1) + "s", rpo <= goal.rpoSeconds ? "within goal" : "MISSED");`, `detected          +90s
databasePromoted  +55s
dnsMoved          +95s
smokeTestGreen    +80s
measured RTO 320s within goal
measured RPO 1.8s within goal`),
    p('Look at the largest step rather than the total. If it’s detection, your health check is slow or your alarm waits too long. If it’s DNS, look at the TTL. If a person took six minutes to decide, the runbook doesn’t say clearly enough when to move. Hint for the calculator: it doesn’t handle a drill that crosses midnight.',
      'Hãy nhìn bước lớn nhất thay vì tổng. Nếu đó là phát hiện, health check chậm hoặc cảnh báo chờ quá lâu. Nếu là DNS, xem lại TTL. Nếu một người mất sáu phút để quyết định, runbook chưa nói rõ khi nào thì chuyển. Lưu ý về máy tính này: nó không xử lý buổi diễn tập vắt qua nửa đêm.'),
    bang([['Grading, 25 points', 'Bảng chấm, 25 điểm'], ['Full marks when', 'Trọn điểm khi'], ['Points', 'Điểm']],
      [['Failed release', 'Bản phát hành hỏng'], ['Prediction and result side by side, with the data question answered', 'Có dự đoán và kết quả đặt cạnh nhau, trả lời được câu hỏi về dữ liệu'], '7'],
      [['Recovery', 'Phục hồi'], ['Measured times, the slowest step and one improvement', 'Có mốc giờ đo được, bước chậm nhất và một cải tiến'], '7'],
      [['Runbook and postmortem', 'Runbook và postmortem'], ['Another person could follow it. Every action has an owner and a date', 'Người khác làm theo được. Việc nào cũng có người nhận và ngày hẹn'], '6'],
      [['Clean-up', 'Dọn dẹp'], ['Every Region ticked and a second check. On the free levels, a written plan', 'Đánh dấu đủ mọi Region và kiểm lại lần hai. Ở mức miễn phí thì có kế hoạch viết sẵn'], '5']),
    p('Add the four parts of Chapter 12: 20, 30, 25 and 25 make 100. From 75 you have a project worth showing. Below that, improve the weakest table before you add anything new.',
      'Cộng bốn phần của Chương 12: 20, 30, 25 và 25 là 100. Từ 75 điểm, bạn có một dự án đáng đem ra trình bày. Thấp hơn thì sửa bảng yếu nhất trước khi thêm thứ mới.'),
  ],
  tuKiem: [
    [['The database was promoted after two minutes, and the first booking worked after nine. What’s the RTO?', 'Cơ sở dữ liệu lên chính sau hai phút, còn chín phút mới đặt được phòng đầu tiên. RTO là bao nhiêu?'], ['Nine minutes, counted from the failure. Users don’t benefit from a database they can’t reach. The seven minutes in between are where to look for improvement.', 'Chín phút, tính từ lúc hỏng. Người dùng chẳng được gì từ một cơ sở dữ liệu họ chưa với tới. Bảy phút ở giữa là chỗ để tìm cách cải thiện.']],
    [['Version 2.1.4 was rolled back in four minutes. What might still be wrong?', 'Bản 2.1.4 đã lùi sau bốn phút. Còn gì có thể vẫn sai?'], ['The data it wrote, messages it sent and any setting changed with it. Check records created in those minutes, and decide whether to correct or to inform users.', 'Dữ liệu nó đã ghi, tin nhắn nó đã gửi và cấu hình đổi theo nó. Kiểm các bản ghi sinh ra trong mấy phút đó rồi quyết định sửa hay báo cho người dùng.']],
    [['Why does a blameless postmortem still name an owner for each action?', 'Vì sao postmortem không đổ lỗi mà vẫn ghi tên người nhận việc?'], ['The owner is responsible for the improvement, not guilty of the failure. Actions without a name and a date tend to stay on the page, and the same incident returns.', 'Người nhận việc chịu trách nhiệm về cải tiến, không phải có tội với sự cố. Việc không có tên và ngày thường nằm mãi trên giấy, rồi sự cố cũ quay lại.']],
    [['You deleted all stacks yesterday. Today’s bill shows a charge for one address. Where do you look?', 'Hôm qua đã xoá hết stack. Hôm nay hoá đơn có tiền của một địa chỉ. Bạn tìm ở đâu?'], ['For a public IPv4 or Elastic IP that nothing uses, in every Region you touched. Compare the date of the charge too, because billing data can describe yesterday’s hours.', 'Tìm địa chỉ IPv4 công khai hoặc Elastic IP không còn ai dùng, ở mọi Region đã đụng tới. So cả ngày tính tiền, vì dữ liệu có thể nói về những giờ của hôm qua.']],
  ],
  phongVan: [
    [['Tell me about your AWS project.', 'Em kể về dự án AWS của em đi.'], ['“It’s a delivery platform for a room-booking app I use as an example. I wanted a bad release to undo itself. The pipeline builds once, a second person approves, and production takes 10% first. I released a broken version on purpose and found my alarm was watching the average, so it stayed quiet. I changed it to watch the new version alone. The Region drill I did with containers on my own machine, not on AWS. I can show you both logs.”', '“Đó là nền tảng phát hành cho một ứng dụng đặt phòng em dùng làm ví dụ. Em muốn bản lỗi tự rút lại. Đường ống dựng một lần, có người thứ hai duyệt, production nhận 10% trước. Em cố ý phát hành bản lỗi và phát hiện cảnh báo của mình nhìn số trung bình nên im re. Em đổi sang theo dõi riêng bản mới. Phần diễn tập mất Region em làm bằng container trên máy mình, chưa làm trên AWS. Em cho anh chị xem được cả hai bản log.”']],
    [['If you had two more weeks, what would you do?', 'Có thêm hai tuần nữa, em làm gì?'], ['“Practise moving back. I’ve only gone one way, and the return is where two copies of the data can disagree. After that I’d let a friend run the drill from my runbook while I watch, because I still know too much that isn’t written down.”', '“Em tập chiều quay về. Em mới đi một chiều, mà lúc quay về là lúc hai bản dữ liệu dễ lệch nhau. Sau đó em để một bạn chạy diễn tập theo runbook còn em ngồi xem, vì vẫn còn nhiều thứ nằm trong đầu em mà chưa viết ra.”']],
  ],
  lien: [link('incident-response', 'ir-11-4-game-day', 'Incident response · Running a game day', 'Ứng phó sự cố · Tổ chức game day'),
    link('incident-response', 'ir-10-2-mau', 'Incident response · Postmortem template', 'Ứng phó sự cố · Mẫu postmortem'),
    link('van-hanh-he-thong-lon', 'vhl-6-4-dien-tap-dr', 'Operating large systems · Disaster recovery drills', 'Vận hành hệ thống lớn · Diễn tập khôi phục thảm hoạ'),
    link('phong-van-big-tech', 'pvbt-7-4-kho-chuyen', 'Big Tech interviews · Your bank of stories', 'Phỏng vấn Big Tech · Kho chuyện của bạn')],
});
