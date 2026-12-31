import { bai, p, h, soDo, loi, link, chay, bang } from './_chung.mjs';

export const kienTruc = bai({
  duAn: true,
  lead: ['LabFlow has a new customer, a university with 6,000 students, and its first question is how you release without breaking the start of term. Today everything sits in one AWS account and is deployed from a laptop. Over the next four lessons you’ll design and, as far as your budget allows, build the platform that answers the question. This first part is one page of design. It’s tempting to open the console and create something. Hold on until the page is finished, because each of its four parts prevents a mistake that’s expensive to fix afterwards.',
    'LabFlow có khách hàng mới, một trường đại học 6.000 sinh viên, và câu đầu tiên họ hỏi là phát hành kiểu gì để không làm hỏng ngày đầu học kỳ. Hiện mọi thứ nằm chung một tài khoản AWS và được triển khai từ một chiếc laptop. Trong bốn bài tới, bạn thiết kế và, tuỳ ngân sách, dựng nền tảng trả lời câu hỏi đó. Phần đầu là một trang thiết kế. Rất dễ ngứa tay mở console ra tạo thử cái gì đó. Hãy đợi tới khi trang giấy xong, vì mỗi phần trong bốn phần của nó chặn một sai lầm mà về sau sửa rất tốn.'],
  noiDung: [
    h('How this project works', 'Dự án này làm thế nào'),
    p('There’s no full solution in this chapter. You get requirements, hints, a way to check yourself and a grading table. Two people can hand in different designs and both be right, provided each choice comes with a reason.',
      'Chương này không có lời giải đầy đủ. Bạn nhận yêu cầu, gợi ý, cách tự kiểm và bảng chấm. Hai người nộp hai thiết kế khác nhau vẫn có thể cùng đúng, miễn là lựa chọn nào cũng kèm lý do.'),
    p('You can finish it in two ways. On the <strong>paper track</strong> you write the design, the infrastructure code, the runbooks and the drills, and run the local scripts. It costs nothing, and it’s enough for a good interview. On the <strong>AWS track</strong> you also deploy. Read the cost section below before you choose, and settle the clean-up plan first.',
      'Có hai cách hoàn thành. Theo <strong>đường giấy</strong>, bạn viết thiết kế, mã hạ tầng, runbook, kịch bản diễn tập và chạy các script tại máy. Cách này không tốn đồng nào và đủ cho một buổi phỏng vấn tốt. Theo <strong>đường AWS</strong>, bạn triển khai thêm lên tài khoản thật. Đọc phần chi phí bên dưới rồi hãy chọn, và chốt kế hoạch dọn trước.'),
    h('Part 1: three accounts, three kinds of damage', 'Phần 1: ba tài khoản, ba loại thiệt hại'),
    p('Think of a theatre. Props are built in a workshop, scenes are tried in a rehearsal room, and the audience sits in the main hall. A fire in the workshop mustn’t reach the hall. On AWS the walls are accounts. <strong>Tools</strong> holds the pipeline, the build, the image registry and the artifact bucket. <strong>Staging</strong> is a small copy of production. <strong>Production</strong> serves the university and accepts changes from the pipeline only.',
      'Bạn hình dung một nhà hát. Đạo cụ làm trong xưởng, vở diễn tập ở phòng tập, khán giả ngồi trong khán phòng chính. Cháy ở xưởng không được lan sang khán phòng. Trên AWS, bức tường ngăn là tài khoản. <strong>Tools</strong> giữ đường ống, phần dựng, kho ảnh và bucket tạo tác. <strong>Staging</strong> là bản sao nhỏ của production. <strong>Production</strong> phục vụ trường đại học và chỉ nhận thay đổi từ đường ống.'),
    soDo('G[Git: main branch] --> P[Tools account: CodePipeline and CodeBuild]\n  P --> E[Tools account: ECR image, artifact bucket, KMS key]\n  P -->|assume role| S[Staging account: deploy and test]\n  S --> M{A second person approves}\n  M -->|assume role| R[Production account: canary with alarms]\n  E -->|pull the same image| S\n  E -->|pull the same image| R',
      'G[Git: nhánh main] --> P[Tài khoản tools: CodePipeline và CodeBuild]\n  P --> E[Tài khoản tools: ảnh ECR, bucket tạo tác, khoá KMS]\n  P -->|nhận role| S[Tài khoản staging: triển khai và thử]\n  S --> M{Người thứ hai duyệt}\n  M -->|nhận role| R[Tài khoản production: canary kèm cảnh báo]\n  E -->|kéo đúng ảnh đó| S\n  E -->|kéo đúng ảnh đó| R'),
    p('Walls need doors, and this is where designs usually leak. The pipeline enters another account by assuming a role there, never with stored keys. Artifacts in the bucket must be encrypted with a KMS key that <em>you</em> manage. The default key belongs to AWS and its policy can’t be shared with another account, so staging would fail to decrypt. Your diagram has to show permission in three places: the key policy, the bucket policy and the role in the target account. ECR adds a fourth, the repository policy.',
      'Tường thì phải có cửa, và thiết kế hay hở đúng chỗ này. Đường ống vào tài khoản khác bằng cách nhận role ở đó, không bao giờ bằng khoá cất sẵn. Tạo tác trong bucket phải mã hoá bằng khoá KMS do <em>bạn</em> quản lý. Khoá mặc định là của AWS, chính sách của nó không chia sẻ sang tài khoản khác được, nên staging sẽ không giải mã nổi. Sơ đồ của bạn phải chỉ ra quyền ở ba chỗ: chính sách của khoá, chính sách của bucket và role ở tài khoản đích. ECR thêm chỗ thứ tư là chính sách của kho ảnh.'),
    p('Why bother? In 2016 attackers found AWS access keys in Uber’s private code repository and copied the data of about 57 million people. In 2020 the SolarWinds build system was used to slip malicious code into signed updates. One story is about permanent keys, the other about the workshop itself. Your design should contain a sentence on each.',
      'Vì sao phải kỹ vậy? Năm 2016, kẻ tấn công tìm thấy khoá AWS trong kho mã riêng của Uber và chép dữ liệu của khoảng 57 triệu người. Năm 2020, hệ thống dựng phần mềm của SolarWinds bị lợi dụng để cài mã độc vào bản cập nhật đã ký. Một vụ là chuyện khoá vĩnh viễn, vụ kia là chuyện của chính cái xưởng. Thiết kế của bạn nên có một câu cho mỗi vụ.'),
    h('Part 2: five stages with a condition on each door', 'Phần 2: năm chặng, cửa nào cũng có điều kiện'),
    p('Source, build, staging, approval, production. The rule underneath them is <strong>build once</strong>. The image that passed the tests is the one that goes to production, identified by its digest. For each stage, write what has to be true before the next begins. “Tests pass” is a start. “Unit tests pass, no critical vulnerability, smoke test answers in staging” is a condition someone can check.',
      'Nguồn, dựng, staging, duyệt, production. Luật nằm dưới cả năm là <strong>dựng một lần</strong>. Ảnh nào đã qua kiểm thử thì chính ảnh đó lên production, nhận ra nhau bằng digest. Với mỗi chặng, ghi điều gì phải đúng thì chặng sau mới bắt đầu. “Kiểm thử đạt” mới là khởi đầu. “Kiểm thử đơn vị đạt, không có lỗ hổng nghiêm trọng, kiểm thử khói ở staging trả lời” mới là điều kiện kiểm được.'),
    h('Part 3: canary or blue/green, and why', 'Phần 3: canary hay blue/green, và vì sao'),
    p('Staging has no real users, so moving everything at once is fine there. For production you choose, and the reasoning is graded more than the choice. Look at three facts about LabFlow. How many requests arrive in five minutes? If the answer is 40, a 10% canary sees four, and an alarm on error rate means nothing. Can two versions run side by side, including against the database? And what does a bad five minutes cost on the first day of term?',
      'Staging không có người dùng thật nên chuyển một lượt là được. Production thì bạn phải chọn, và phần lý do được chấm nặng hơn lựa chọn. Hãy nhìn ba dữ kiện của LabFlow. Trong năm phút có bao nhiêu yêu cầu? Nếu là 40 thì canary 10% chỉ thấy bốn, cảnh báo theo tỉ lệ lỗi chẳng nói lên gì. Hai phiên bản có chạy song song được không, tính cả cơ sở dữ liệu? Và năm phút hỏng vào ngày đầu học kỳ đắt cỡ nào?'),
    p('Name the two alarms that will trigger the rollback, with a metric, a threshold and a period for each. You’ll build them in 12.2. Also decide between CodeDeploy and the blue/green, canary and linear strategies now built into ECS. Both are valid. The course page for 12.2 follows CodeDeploy, and the built-in route has fewer parts.',
      'Ghi tên hai cảnh báo sẽ kích hoạt lùi bản, mỗi cái có chỉ số, ngưỡng và khoảng thời gian. Bạn sẽ dựng chúng ở bài 12.2. Bạn cũng chọn giữa CodeDeploy và các chiến lược blue/green, canary, linear nay đã có sẵn trong ECS. Cả hai đều hợp lệ. Bài 12.2 đi theo CodeDeploy, còn đường có sẵn thì ít mảnh ghép hơn.'),
    loi('A design says “canary 10% for five minutes” because an article did, and adds an alarm that needs three periods of five minutes to fire. The alarm can’t go off before the canary is over. Put the two numbers next to each other. The alarm has to be able to fire inside the window it’s protecting.',
      'Một bản thiết kế ghi “canary 10% trong năm phút” vì có bài viết nói vậy, rồi thêm một cảnh báo cần ba chu kỳ năm phút mới nổ. Cảnh báo không thể nổ trước khi canary kết thúc. Đặt hai con số cạnh nhau mà nhìn. Cảnh báo phải kịp nổ ngay trong khoảng thời gian nó bảo vệ.'),
    h('Part 4: the price, and how it ends', 'Phần 4: cái giá, và cách kết thúc'),
    p('Read this before you create anything. Prices are for us-east-1 from the public price list on 31 December 2026. The script in the exercise adds up one environment: a NAT gateway, a load balancer, three public IPv4 addresses, two small Fargate tasks and a small database. It comes to about 0.13 USD an hour. Two environments for a three-hour session cost roughly 0.80 USD. Leave them for a month and it’s about 190 USD.',
      'Đọc đoạn này trước khi tạo bất cứ thứ gì. Giá lấy ở us-east-1, từ bảng giá công khai ngày 31/12/2026. Script trong bài tập cộng tiền cho một môi trường: một NAT gateway, một bộ cân bằng tải, ba địa chỉ IPv4 công khai, hai task Fargate nhỏ và một cơ sở dữ liệu nhỏ. Tổng khoảng 0,13 USD một giờ. Hai môi trường cho một buổi ba tiếng tốn chừng 0,80 USD. Để quên một tháng là khoảng 190 USD.'),
    p('New AWS customers get a Free plan with credits, and that plan blocks charges. One detail matters for this project: joining AWS Organizations or setting up Control Tower <em>automatically moves the account to the paid plan</em>. If you want to stay on the Free plan, practise with one account and separate the environments by name and role, then say so in the design. Set an AWS Budgets alert before the first resource either way. It warns you, it doesn’t stop the spending.',
      'Khách mới của AWS có gói Free kèm tín dụng, và gói này không để phát sinh tiền. Có một chi tiết quan trọng với dự án này: tham gia AWS Organizations hoặc dựng Control Tower <em>tự động chuyển tài khoản sang gói trả phí</em>. Muốn ở lại gói Free thì bạn thực hành trên một tài khoản, tách môi trường bằng tên và role, rồi ghi rõ điều đó trong thiết kế. Cách nào cũng phải đặt cảnh báo AWS Budgets trước tài nguyên đầu tiên. Nó báo cho bạn biết chứ không chặn việc tiêu tiền.'),
    loi('Someone deletes the CloudFormation stack, sees “DELETE_IN_PROGRESS” and closes the laptop. The artifact bucket still has files in it, so the deletion fails halfway and the NAT gateway keeps running all weekend. A clean-up is finished when you’ve checked again the next day, not when you’ve pressed delete.',
      'Có người xoá stack CloudFormation, thấy “DELETE_IN_PROGRESS” rồi gập máy. Bucket tạo tác còn tệp nên việc xoá hỏng giữa chừng, và NAT gateway chạy tiếp cả cuối tuần. Dọn xong là khi hôm sau bạn đã kiểm lại, chứ không phải khi vừa bấm xoá.'),
  ],
  may: true, phut: 40,
  viec: [
    ['Draw the three accounts. Show every role that is assumed, the KMS key, the bucket and the registry. Label each arrow with who starts it.', 'Vẽ ba tài khoản. Thể hiện mọi role được nhận, khoá KMS, bucket và kho ảnh. Mỗi mũi tên ghi rõ bên nào khởi đầu.'],
    ['Write the five stages in a table with three columns: what enters, what must be true to leave, and what happens on failure.', 'Lập bảng năm chặng với ba cột: đầu vào là gì, điều gì phải đúng mới được đi tiếp, và hỏng thì sao.'],
    ['Write five lines defending canary or blue/green for production, with two alarms and their numbers.', 'Viết năm dòng bảo vệ lựa chọn canary hay blue/green cho production, kèm hai cảnh báo có con số.'],
    ['Adjust the script to your own design and Region, then write the clean-up list in deletion order with a date for the second check.', 'Chỉnh script theo thiết kế và Region của bạn, rồi viết danh sách dọn theo thứ tự xoá, có ngày kiểm lại lần hai.'],
  ],
  giai: [
    p('Start with this calculator. Change <code>env</code> to match your design, and replace the prices with those of your Region.', 'Bắt đầu bằng máy tính nhỏ này. Sửa <code>env</code> theo thiết kế của bạn và thay giá theo Region bạn dùng.'),
    chay(`// Prices: us-east-1 public price list, read on 2026-12-31. Read them again before you build.
const price = {
  natHour: 0.045, albHour: 0.0225, lcuHour: 0.008, ipv4Hour: 0.005,
  vcpuHour: 0.04048, gbHour: 0.004445, dbHour: 0.016, keyMonth: 1,
};
const env = { nat: 1, alb: 1, lcu: 1, ipv4: 3, tasks: 2, vcpu: 0.25, gb: 0.5, db: 1 };

const lines = {
  "NAT gateway": env.nat * price.natHour,
  "load balancer": env.alb * price.albHour + env.lcu * price.lcuHour,
  "public IPv4": env.ipv4 * price.ipv4Hour,
  "Fargate tasks": env.tasks * (env.vcpu * price.vcpuHour + env.gb * price.gbHour),
  "database": env.db * price.dbHour,
};
const hourly = Object.values(lines).reduce((a, b) => a + b, 0);
for (const [name, cost] of Object.entries(lines))
  console.log(name.padEnd(14), cost.toFixed(4), "USD/h", Math.round((100 * cost) / hourly) + "%");
console.log("one environment:", hourly.toFixed(4), "USD/h");
for (const [label, hours] of [["3-hour session", 3], ["forgotten weekend", 60], ["forgotten month", 730]])
  console.log(label.padEnd(18), "staging + production:", (2 * hours * hourly).toFixed(2), "USD");`, `NAT gateway    0.0450 USD/h 34%
load balancer  0.0305 USD/h 23%
public IPv4    0.0150 USD/h 11%
Fargate tasks  0.0247 USD/h 19%
database       0.0160 USD/h 12%
one environment: 0.1312 USD/h
3-hour session     staging + production: 0.79 USD
forgotten weekend  staging + production: 15.74 USD
forgotten month    staging + production: 191.53 USD`),
    p('It leaves out data transfer, logs, storage and the second set of tasks that exists during a canary. Add a line for each if you deploy. Hints when you’re stuck: the NAT gateway is the biggest line, so ask whether staging needs one at all. An artifact can’t travel directly between staging and production, it has to come from the account that owns the pipeline. And a KMS key can’t be deleted at once: the shortest waiting period is 7 days.',
      'Script chưa tính tiền truyền dữ liệu, log, lưu trữ và bộ task thứ hai tồn tại trong lúc canary. Nếu triển khai thật, bạn thêm mỗi thứ một dòng. Gợi ý khi bí: NAT gateway là dòng lớn nhất, vậy staging có thật sự cần không? Tạo tác không đi thẳng từ staging sang production được, nó phải đến từ tài khoản sở hữu đường ống. Và khoá KMS không xoá ngay được: thời gian chờ ngắn nhất là 7 ngày.'),
    bang([['Grading, 20 points', 'Bảng chấm, 20 điểm'], ['Full marks when', 'Trọn điểm khi'], ['Points', 'Điểm']],
      [['Account boundaries', 'Ranh giới tài khoản'], ['No long-lived key anywhere, and all four permission points are drawn', 'Không có khoá dài hạn ở đâu, vẽ đủ bốn chỗ cấp quyền'], '6'],
      [['Pipeline', 'Đường ống'], ['Each stage has a condition a person or a script can check. One image, one digest', 'Chặng nào cũng có điều kiện mà người hoặc script kiểm được. Một ảnh, một digest'], '5'],
      [['Release strategy', 'Chiến lược phát hành'], ['The reason uses LabFlow’s traffic and database, and both alarms can fire inside the window', 'Lý do dựa trên lưu lượng và cơ sở dữ liệu của LabFlow, hai cảnh báo kịp nổ trong cửa sổ'], '5'],
      [['Cost and end', 'Chi phí và kết thúc'], ['Hourly estimate with a date for the prices, an order of deletion and a second check', 'Ước tính theo giờ có ghi ngày lấy giá, thứ tự xoá và lần kiểm thứ hai'], '4']),
    p('Below 14, go back to the weakest row before lesson 12.2. The next part builds on this page, and gaps in it turn into rework.',
      'Dưới 14 điểm, quay lại sửa hàng yếu nhất rồi mới sang bài 12.2. Phần sau dựng trên trang này, chỗ hổng ở đây sẽ thành việc làm lại.'),
  ],
  tuKiem: [
    [['Why does the default S3 encryption key break a cross-account pipeline?', 'Vì sao khoá mã hoá S3 mặc định làm hỏng đường ống chéo tài khoản?'], ['AWS manages that key and you can’t edit its policy, so another account can never be allowed to decrypt with it. A customer managed key lets you name the roles that may use it.', 'Khoá đó do AWS quản lý, bạn không sửa được chính sách, nên không thể cho tài khoản khác giải mã. Khoá tự quản lý cho phép bạn nêu tên những role được dùng.']],
    [['LabFlow gets 40 requests in five minutes at night. Is a 10% canary at night useful?', 'Ban đêm LabFlow có 40 yêu cầu trong năm phút. Canary 10% lúc đó có ích không?'], ['Hardly. Around four requests reach the new version, too few to judge. Release when there’s traffic, extend the window, or send test requests to the new version before users arrive.', 'Gần như không. Chừng bốn yêu cầu tới bản mới, quá ít để đánh giá. Hãy phát hành lúc có lưu lượng, kéo dài cửa sổ, hoặc gửi yêu cầu thử vào bản mới trước khi người dùng tới.']],
    [['What does a budget alert protect you from?', 'Cảnh báo ngân sách che chắn cho bạn khỏi điều gì?'], ['From not noticing. It sends a message when spending or a forecast passes a limit, and billing data arrives with a delay. It doesn’t switch anything off, so the clean-up list is still necessary.', 'Khỏi chuyện không hay biết. Nó gửi tin khi chi tiêu hoặc dự báo vượt mức, mà dữ liệu tính tiền lại đến trễ. Nó không tắt gì cả, nên vẫn cần danh sách dọn.']],
    [['Why must the approver be someone other than the author?', 'Vì sao người duyệt phải khác người viết mã?'], ['The author already believes the change is right. A second person sees different risks, and a stolen developer account alone can’t reach production.', 'Người viết vốn đã tin thay đổi của mình đúng. Người thứ hai thấy những rủi ro khác, và một tài khoản lập trình viên bị đánh cắp cũng không đủ để vào tới production.']],
  ],
  phongVan: [
    [['Why three accounts instead of one with three VPCs?', 'Vì sao ba tài khoản mà không phải một tài khoản ba VPC?'], ['“An account is the strongest boundary AWS gives me. A wrong permission in staging can’t touch production, limits and bills are separate, and I can put a guardrail on production alone. The price is cross-account roles and a shared key to manage. For a one-person project I’d start with fewer and say what would make me split.”', '“Tài khoản là ranh giới mạnh nhất AWS cho em. Cấp sai quyền ở staging không chạm được production, giới hạn và hoá đơn tách riêng, và em đặt được rào chắn chỉ cho production. Đổi lại phải lo role chéo tài khoản và một khoá dùng chung. Dự án một người thì em bắt đầu ít hơn, và nói rõ khi nào sẽ tách.”']],
    [['What would you cut if the budget were halved?', 'Nếu ngân sách giảm một nửa, em cắt gì?'], ['“I’d look at the hourly lines first. Staging can shut down outside working hours, and it may not need its own NAT gateway. I wouldn’t cut the alarms, the backups or the approval, because they’re cheap and they’re what saves us on a bad day.”', '“Em nhìn các dòng tính theo giờ trước. Staging tắt được ngoài giờ làm, và có khi không cần NAT gateway riêng. Em không cắt cảnh báo, sao lưu hay bước duyệt, vì chúng rẻ mà lại là thứ cứu mình ngày có sự cố.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-12-2-pipeline', 'Lesson 12.2: turn the page into code and let the pipeline release a version.', 'Bài 12.2: biến trang giấy thành mã và để đường ống phát hành một phiên bản.'),
  lien: [link('aws-devops-pro', 'adp-8-4-pipeline-cheo-tai-khoan', 'This course · Lesson 8.4, cross-account pipelines', 'Khoá này · Bài 8.4, đường ống chéo tài khoản'),
    link('aws-devops-pro', 'adp-8-5-chi-phi-tag', 'This course · Lesson 8.5, tags and cost', 'Khoá này · Bài 8.5, thẻ và chi phí'),
    link('aws-devops-pro', 'adp-2-4-chien-luoc', 'This course · Lesson 2.4, release strategies', 'Khoá này · Bài 2.4, chiến lược triển khai'),
    link('cloud-aws', 'aws-13-5-don-dep', 'Cloud AWS · Cleaning up', 'Cloud AWS · Dọn dẹp')],
});
