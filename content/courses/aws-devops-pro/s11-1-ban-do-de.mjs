import { bai, p, h, soDo, loi, link, chay, bang } from './_chung.mjs';

const l = (so, slug) => link('aws-devops-pro', slug, so, so);
const cac = (...ds) => [0, 1].map(i => ds.map(d => d[i]).join(', '));

export const banDoDe = bai({
  lead: ['Lan has kept LabFlow running for two years, and her manager offers to pay for one certification. She opens the exam page and finds more than two hundred AWS services, two exams with similar names, and forums full of advice from years ago. Her first plan is to start at the letter A. A better plan takes an hour: read the official map, see where the points are, and study the parts where her weakness and the exam’s weight overlap. That’s what you’ll do here. By the end you’ll have a study list with hours on it.',
    'Lan vận hành LabFlow được hai năm, và quản lý đồng ý trả tiền cho cô thi một chứng chỉ. Mở trang thi ra, cô thấy hơn hai trăm dịch vụ AWS, hai kỳ thi tên na ná nhau và các diễn đàn đầy lời khuyên từ mấy năm trước. Kế hoạch đầu tiên của cô là học từ chữ A. Kế hoạch tốt hơn chỉ mất một tiếng: đọc bản đồ chính thức, xem điểm nằm ở đâu, rồi học những chỗ mình vừa yếu vừa được chấm nhiều. Bài này làm đúng việc đó. Học xong, bạn có trong tay danh sách ôn có ghi số giờ.'],
  noiDung: [
    h('Two exams that look alike', 'Hai kỳ thi dễ nhầm'),
    p('<strong>AWS Certified CloudOps Engineer – Associate</strong>, code SOA-C03, is the renamed SysOps Administrator exam. Think of the chief engineer of one building, who keeps the water, power and alarms working. <strong>AWS Certified DevOps Engineer – Professional</strong>, code DOP-C02, is about the person who automates fifty buildings at once and rarely flips a switch by hand.',
      '<strong>AWS Certified CloudOps Engineer – Associate</strong>, mã SOA-C03, là tên mới của kỳ thi SysOps Administrator. Bạn hình dung kỹ sư trưởng của một toà nhà, người giữ cho điện, nước, chuông báo cháy hoạt động. <strong>AWS Certified DevOps Engineer – Professional</strong>, mã DOP-C02, nói về người tự động hoá năm mươi toà nhà cùng lúc và hiếm khi gạt cầu dao bằng tay.'),
    p('The facts below come from the official exam guides and exam pages, checked on 31 December 2026. DOP-C02 was still the current version that day, with no replacement announced. Exam codes do change, so open the official page again on the day you pay.',
      'Các số liệu dưới đây lấy từ exam guide và trang thi chính thức, kiểm ngày 31/12/2026. Hôm đó DOP-C02 vẫn là bản hiện hành, chưa thấy công bố bản thay thế. Mã đề có thay đổi theo thời gian, nên bạn mở lại trang chính thức vào đúng ngày đóng tiền.'),
    bang(['', 'SOA-C03', 'DOP-C02'],
      [['Questions', 'Số câu'], ['65 (50 count towards the score)', '65 (50 câu tính điểm)'], ['75 (65 count towards the score)', '75 (65 câu tính điểm)']],
      [['Time', 'Thời gian'], ['130 minutes', '130 phút'], ['180 minutes', '180 phút']],
      [['Passing score', 'Điểm đạt'], '720 / 1000', '750 / 1000'],
      [['Fee', 'Lệ phí'], '150 USD', '300 USD'],
      [['Suggested experience', 'Kinh nghiệm khuyến nghị'], ['About 1 year of operating on AWS', 'Khoảng 1 năm vận hành trên AWS'], ['2 years or more', 'Từ 2 năm trở lên']],
      [['Valid for', 'Có hạn'], ['3 years', '3 năm'], ['3 years', '3 năm']]),
    p('You aren’t required to pass an Associate exam first. Whether you should is a different question. If you’ve run systems on AWS for less than a year, SOA-C03 costs half as much and covers daily work. Passing DOP-C02 later also renews an active CloudOps or SysOps certification.',
      'AWS không bắt bạn đậu bậc Associate trước. Còn có nên hay không lại là chuyện khác. Nếu bạn vận hành trên AWS chưa đầy một năm, SOA-C03 rẻ bằng nửa và sát việc hằng ngày hơn. Sau này đậu DOP-C02 thì chứng chỉ CloudOps hoặc SysOps còn hạn cũng được gia hạn theo.'),
    h('Read the guide in three layers', 'Đọc exam guide theo ba tầng'),
    p('Every AWS exam has a free exam guide. The first layer describes the <em>target candidate</em>: who the questions are written for and what’s out of scope. The second is the <em>domains</em> with their weights, and under each one the task statements, which are real jobs such as “implement CI/CD pipelines”. The third is the list of services in and out of scope.',
      'Kỳ thi AWS nào cũng có một bản exam guide miễn phí. Tầng thứ nhất tả <em>ứng viên mục tiêu</em>: đề viết cho ai và không hỏi những gì. Tầng thứ hai là các <em>mảng</em> (domain) kèm tỉ trọng, dưới mỗi mảng là các đầu việc thật như “triển khai đường ống CI/CD”. Tầng thứ ba là danh sách dịch vụ trong và ngoài phạm vi.'),
    p('Most people jump to the third layer and start memorising names. The second one deserves your evening, because questions are built from tasks. Here’s DOP-C02 set against this course:',
      'Phần lớn mọi người nhảy thẳng tới tầng ba rồi học thuộc tên. Tầng hai mới đáng dành cả buổi tối, vì câu hỏi được dựng từ đầu việc. Đây là DOP-C02 đặt cạnh khoá này:'),
    bang([['DOP-C02 domain', 'Mảng của DOP-C02'], ['Weight', 'Tỉ trọng'], ['Lessons to revisit', 'Bài nên ôn']],
      [['1 SDLC automation', '1 Tự động hoá vòng đời phần mềm'], '22%', cac(l('1.3', 'adp-1-3-codebuild'), l('2.1', 'adp-2-1-codepipeline'), l('2.4', 'adp-2-4-chien-luoc'), l('8.4', 'adp-8-4-pipeline-cheo-tai-khoan'))],
      [['2 Configuration and IaC', '2 Cấu hình và hạ tầng bằng mã'], '17%', cac(l('3.3', 'adp-3-3-change-set-drift'), l('3.4', 'adp-3-4-nested-stackset'), l('3.7', 'adp-3-7-cdk-sam'), l('4.3', 'adp-4-3-run-command-automation'))],
      [['3 Resilient cloud solutions', '3 Giải pháp chịu lỗi'], '15%', cac(l('9.1', 'adp-9-1-rto-rpo'), l('9.3', 'adp-9-3-route53-failover'), l('9.4', 'adp-9-4-du-lieu-da-vung'))],
      [['4 Monitoring and logging', '4 Giám sát và log'], '15%', cac(l('5.2', 'adp-5-2-agent-log'), l('5.3', 'adp-5-3-alarm-nang-cao'), l('5.5', 'adp-5-5-nhieu-tai-khoan'))],
      [['5 Incident and event response', '5 Ứng phó sự cố và sự kiện'], '14%', cac(l('6.1', 'adp-6-1-eventbridge-van-hanh'), l('6.2', 'adp-6-2-tu-khac-phuc'), l('6.4', 'adp-6-4-go-loi-trien-khai'))],
      [['6 Security and compliance', '6 Bảo mật và tuân thủ'], '17%', cac(l('7.2', 'adp-7-2-aws-config'), l('7.5', 'adp-7-5-kms-van-hanh'), l('8.1', 'adp-8-1-organizations'), l('8.3', 'adp-8-3-identity-center'))]),
    p('Domains 1, 2 and 6 make up 56% of the scored content. SOA-C03 has five domains instead. Monitoring and performance, reliability, and deployment take 22% each, networking and content delivery 18%, and security 16%. The networking part is the big difference, and this course touches it only lightly. If you choose SOA-C03, plan extra time in the Cloud AWS course for VPC, Route 53 and CloudFront.',
      'Mảng 1, 2 và 6 chiếm 56% phần tính điểm. SOA-C03 thì có năm mảng. Giám sát kèm hiệu năng, độ tin cậy, và triển khai mỗi mảng 22%, mạng và phân phối nội dung 18%, bảo mật 16%. Phần mạng là khác biệt lớn nhất, mà khoá này chỉ chạm nhẹ. Nếu chọn SOA-C03, bạn dành thêm thời gian ở khoá Cloud AWS cho VPC, Route 53 và CloudFront.'),
    h('Learn services in teams', 'Học dịch vụ theo nhóm'),
    p('Questions rarely ask what a service is. They ask how several work together, so study them that way. In a delivery question you’ll see CodePipeline directing, CodeBuild testing and CodeDeploy shifting traffic. In a repair question EventBridge hears something, then Lambda or a Systems Manager Automation fixes it.',
      'Đề hiếm khi hỏi một dịch vụ là gì. Đề hỏi mấy dịch vụ phối hợp ra sao, nên bạn học theo kiểu đó. Câu về phát hành sẽ có CodePipeline điều phối, CodeBuild kiểm thử, CodeDeploy chuyển lưu lượng. Câu về khắc phục thì EventBridge nghe thấy chuyện gì đó, rồi Lambda hoặc Systems Manager Automation đi sửa.'),
    soDo('G[GuardDuty finding] --> E[EventBridge rule]\n  C[Config: rule broken] --> E\n  T[CloudTrail: API call] --> E\n  E --> S[Systems Manager Automation]\n  E --> L[Lambda]\n  E --> N[SNS: tell a person]',
      'G[GuardDuty phát hiện] --> E[Luật EventBridge]\n  C[Config: vi phạm luật] --> E\n  T[CloudTrail: lời gọi API] --> E\n  E --> S[Systems Manager Automation]\n  E --> L[Lambda]\n  E --> N[SNS: báo cho người]'),
    p('Three groups get mixed up more than any others. CloudWatch tells you how a system is doing, CloudTrail who called which API, and Config how a resource was set up at each moment. Secrets Manager can rotate a password by itself, while Parameter Store mostly holds settings. GuardDuty looks for attackers in your logs, and Inspector looks for known holes in your software.',
      'Có ba nhóm hay bị nhầm hơn cả. CloudWatch cho biết hệ thống chạy ra sao, CloudTrail cho biết ai gọi API nào, còn Config cho biết tài nguyên được cấu hình thế nào ở từng thời điểm. Secrets Manager tự xoay được mật khẩu, trong khi Parameter Store chủ yếu giữ cấu hình. GuardDuty tìm kẻ tấn công trong log, Inspector tìm lỗ hổng đã biết trong phần mềm.'),
    loi('A candidate studies from a popular list of notes that still leans on services AWS has closed to new customers. In-scope lists change slowly, and some old names remain in the DOP-C02 list too. Learn enough to recognise an old service in a question. Spend your lab hours on services you can open today.',
      'Một bạn ôn theo bộ ghi chú nổi tiếng, trong đó vẫn đặt nặng những dịch vụ AWS đã đóng với khách mới. Danh sách trong phạm vi thay đổi chậm, và danh sách của DOP-C02 cũng còn vài cái tên cũ. Dịch vụ cũ thì học đủ để nhận mặt trong câu hỏi. Giờ thực hành để dành cho những thứ hôm nay bạn còn mở được.'),
    h('The paperwork that costs money', 'Phần thủ tục có thể làm bạn mất tiền'),
    p('If English isn’t your first language, you can ask for 30 extra minutes on exams taken in English. Request it in your certification account <em>before</em> you book, because it doesn’t attach to an appointment that already exists. For DOP-C02 that turns 180 minutes into 210, which is a lot when every question is a paragraph.',
      'Nếu tiếng Anh không phải tiếng mẹ đẻ, bạn được xin thêm 30 phút cho bài thi bằng tiếng Anh. Xin trong tài khoản chứng chỉ <em>trước</em> khi đặt lịch, vì nó không gắn được vào lịch đã đặt. Với DOP-C02, 180 phút thành 210 phút, rất đáng khi câu nào cũng dài cả đoạn.'),
    p('If you fail, you wait 14 days and pay the full fee again, with no limit on attempts. An unanswered question counts as wrong and a guess costs nothing, so never leave a blank. AWS offers a 50% discount on a further exam as a benefit after you pass. Read the current conditions in your account before you count on it.',
      'Nếu trượt, bạn chờ 14 ngày và đóng lại đủ lệ phí, không giới hạn số lần. Câu bỏ trống tính là sai, đoán không bị trừ điểm, nên đừng để trống câu nào. Sau khi đậu, AWS có ưu đãi giảm 50% cho một kỳ thi khác. Bạn xem điều kiện đang áp dụng trong tài khoản của mình rồi hẵng tính vào kế hoạch.'),
    loi('Someone books the exam for next month “to create pressure” before taking any practice set. The pressure works, but the calendar doesn’t, and 300 USD goes to finding out what a practice exam would have shown. Take a timed practice set first. Book when your weak domains have stopped moving down.',
      'Có người đặt lịch thi ngay tháng sau “cho có áp lực” khi chưa làm bộ đề thử nào. Áp lực thì có, thời gian thì không, và 300 USD trả cho thứ mà một bài thi thử đã nói cho biết. Hãy làm một bộ câu thử có bấm giờ trước. Khi các mảng yếu đã ổn định rồi mới đặt lịch.'),
    p('One more thing deserves honesty. The certificate can open a conversation with an employer, and some customers ask for certified staff on a project. It doesn’t prove you can fix a broken release. Keep the project from Chapter 12 beside it, because that’s what the second half of an interview will be about.',
      'Còn một điều nên nói thẳng. Chứng chỉ giúp bạn có cuộc nói chuyện đầu tiên với nhà tuyển dụng, và có khách hàng yêu cầu nhân sự dự án phải có. Nó không chứng minh bạn xử lý được một bản phát hành hỏng. Hãy để dự án của Chương 12 bên cạnh nó, vì nửa sau buổi phỏng vấn sẽ xoay quanh dự án.'),
  ],
  may: true, phut: 35,
  viec: [
    ['Open the official DOP-C02 guide, or SOA-C03 if that suits you better. Copy the domains and weights, and confirm that the code and numbers above are still current.', 'Mở exam guide chính thức của DOP-C02, hoặc SOA-C03 nếu hợp với bạn hơn. Chép các mảng và tỉ trọng, xác nhận mã đề và số liệu ở trên còn đúng.'],
    ['Do a free official practice question set, or answer ten questions per domain from your notes, and record your percentage for each one. Don’t round up.', 'Làm bộ câu hỏi thử chính thức miễn phí, hoặc tự trả lời mười câu mỗi mảng từ ghi chú, rồi ghi phần trăm đúng từng mảng. Đừng làm tròn lên.'],
    ['Put your own scores and available hours into the script, and turn the result into a two-week plan with lesson numbers.', 'Đưa điểm và số giờ bạn có vào script, rồi biến kết quả thành kế hoạch hai tuần có ghi số bài.'],
  ],
  giai: [
    p('Below are Lan’s practice scores, invented for this exercise, with 60 hours to spend.', 'Dưới đây là điểm làm thử của Lan, đặt ra cho bài tập, với quỹ thời gian 60 giờ.'),
    chay(`const domains = [
  ["1 SDLC automation", 22, 80],
  ["2 Config and IaC", 17, 70],
  ["3 Resilience", 15, 45],
  ["4 Monitoring", 15, 65],
  ["5 Incident response", 14, 40],
  ["6 Security", 17, 60],
];
const hours = 60;
const total = domains.reduce((sum, [, weight]) => sum + weight, 0);
const estimate = domains.reduce((sum, [, weight, score]) => sum + weight * score, 0) / total;
console.log("weights add up to", total, "| weighted practice score", estimate.toFixed(1) + "%");

const cost = domains.map(([name, weight, score]) => ({ name, lost: (weight * (100 - score)) / 100 }));
const allLost = cost.reduce((sum, d) => sum + d.lost, 0);
cost.sort((a, b) => b.lost - a.lost);
for (const d of cost)
  console.log(d.name.padEnd(20), "loses", d.lost.toFixed(1), "points -> study", Math.round((hours * d.lost) / allLost), "h");`, `weights add up to 100 | weighted practice score 61.8%
5 Incident response  loses 8.4 points -> study 13 h
3 Resilience         loses 8.3 points -> study 13 h
6 Security           loses 6.8 points -> study 11 h
4 Monitoring         loses 5.3 points -> study 8 h
2 Config and IaC     loses 5.1 points -> study 8 h
1 SDLC automation    loses 4.4 points -> study 7 h`),
    p('Her instinct was to spend most time on domain 1, since it has the largest weight. The numbers say otherwise. She already scores 80% there, so little is left to win. Incident response has the smallest weight, yet it costs her the most points. The hours follow what she can still gain.',
      'Theo cảm giác, Lan định dồn thời gian cho mảng 1 vì tỉ trọng lớn nhất. Con số nói khác. Cô đã đạt 80% ở đó, chẳng còn bao nhiêu để lấy thêm. Mảng ứng phó sự cố tỉ trọng nhỏ nhất mà lại làm cô mất nhiều điểm nhất. Giờ học đi theo phần điểm còn giành được.'),
    p('Treat 61.8% as a compass only. The real exam uses a scaled score from 100 to 1,000, and AWS doesn’t publish how a percentage converts. A sensible first week for Lan: lessons 6.1, 6.2 and 6.4, then 9.1 and 9.3, one evening of timed questions, and one evening for reviewing mistakes.',
      'Bạn coi 61,8% là la bàn thôi. Bài thi thật dùng thang điểm quy đổi từ 100 tới 1.000, và AWS không công bố cách đổi từ phần trăm. Tuần đầu hợp lý cho Lan: bài 6.1, 6.2 và 6.4, rồi 9.1 và 9.3, một buổi tối làm câu hỏi bấm giờ, một buổi chữa lỗi sai.'),
  ],
  tuKiem: [
    [['A friend has eight months of AWS experience and wants DOP-C02 straight away. What do you say?', 'Một người bạn có tám tháng kinh nghiệm AWS muốn thi thẳng DOP-C02. Bạn nói gì?'], ['It’s allowed, since there’s no prerequisite. But the exam is written for two or more years of experience and costs twice as much. SOA-C03 would test daily operations first, and a practice set will show which one fits.', 'Được phép, vì không có điều kiện tiên quyết. Nhưng đề viết cho người từ hai năm kinh nghiệm và đắt gấp đôi. SOA-C03 kiểm phần vận hành hằng ngày trước, và một bộ câu thử sẽ cho biết kỳ thi nào vừa sức.']],
    [['Why not simply study the heaviest domain first?', 'Sao không học luôn mảng nặng điểm nhất trước?'], ['Weight only matters together with what you don’t know yet. A heavy domain where you’re already strong has few points left. Multiply the weight by your gap, then sort.', 'Tỉ trọng chỉ có nghĩa khi đi cùng phần bạn chưa biết. Mảng nặng mà bạn đã vững thì còn ít điểm để lấy. Nhân tỉ trọng với phần còn thiếu rồi xếp thứ tự.']],
    [['Which service answers “who opened port 22 last night”, and which answers “since when has it been open”?', 'Dịch vụ nào trả lời “tối qua ai mở cổng 22”, dịch vụ nào trả lời “mở từ lúc nào”?'], ['CloudTrail records the caller, time and parameters of the API call. AWS Config keeps the timeline of the security group’s settings. CloudWatch would only show effects such as traffic.', 'CloudTrail ghi người gọi, thời điểm và tham số của lời gọi API. AWS Config giữ dòng thời gian cấu hình của security group. CloudWatch chỉ cho thấy hệ quả như lưu lượng.']],
    [['You booked yesterday and remember the 30 extra minutes today. What now?', 'Hôm qua bạn đặt lịch, hôm nay mới nhớ 30 phút cộng thêm. Làm sao?'], ['It must be approved before booking, so it won’t apply to that appointment. Request it now. More than 24 hours before the exam you can still cancel for a refund and book again. Inside the last 24 hours you can’t.', 'Phải được duyệt trước khi đặt lịch, nên lịch đó không được cộng. Xin ngay bây giờ. Còn hơn 24 giờ trước giờ thi thì huỷ được, nhận lại tiền rồi đặt lịch mới. Trong 24 giờ cuối thì không.']],
  ],
  phongVan: [
    [['Why did you take this certification?', 'Vì sao em thi chứng chỉ này?'], ['“To find the holes in what I knew. I’d learned AWS through the parts my projects used, and the exam guide showed me I was weak in incident response and multi-account set-ups. I built a small project to practise those. The certificate gave me structure, and the project is what I’d rather talk about.”', '“Để tìm chỗ hổng ạ. Em học AWS qua những phần dự án của em dùng tới, và exam guide cho em thấy mình yếu phần ứng phó sự cố và nhiều tài khoản. Em dựng một dự án nhỏ để luyện đúng hai phần đó. Chứng chỉ cho em cái khung, còn thứ em muốn kể là dự án.”']],
    [['You’re certified, but you haven’t used CodePipeline at work. Is that a problem?', 'Em có chứng chỉ mà chưa dùng CodePipeline khi đi làm. Có sao không?'], ['“I’ll say it plainly: I’ve used it in my own project, not in a company. At work I used GitHub Actions. The ideas carry over, like building once, promoting the same artifact and stopping on an alarm. I’d expect to need a week or two to learn how your team has set it up.”', '“Em nói thẳng là em mới dùng nó trong dự án cá nhân, chưa dùng ở công ty. Đi làm em dùng GitHub Actions. Ý tưởng thì mang sang được: dựng một lần, đưa đúng thành phẩm đó đi tiếp, dừng khi có cảnh báo. Em nghĩ mình cần một, hai tuần để quen cách đội mình đang làm.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-11-2-cau-tinh-huong', 'Lesson 11.2: how to read a long scenario when three answers would work.', 'Bài 11.2: đọc câu tình huống dài khi có tới ba đáp án đều chạy được.'),
  lien: [link('cloud-aws', 'aws-15-1-ban-do', 'Cloud AWS · Cloud Practitioner map', 'Cloud AWS · Bản đồ đề Cloud Practitioner'),
    link('cloud-aws', 'aws-3-1-vpc-subnet', 'Cloud AWS · VPC and subnets', 'Cloud AWS · VPC và subnet'),
    link('cloud-aws', 'aws-5-3-route53', 'Cloud AWS · Route 53', 'Cloud AWS · Route 53'),
    link('cloud-container-security', 'ccs-12-2-aws-security', 'Container security · AWS security certification', 'Bảo mật container · Chứng chỉ bảo mật AWS')],
});
