import { bai, p, h, soDo, loi, link, chay, mau, bang } from './_chung.mjs';

export const eksQuanSat = bai({
  lead: ['At 2 a.m. LabFlow’s API starts returning errors. Someone deployed ten minutes ago, and half of the new tasks crash as soon as they start. There’s no record of who changed what in the cluster, because control-plane logs were never turned on. A week later, after everything was turned on, the CloudWatch bill is larger than the bill for the machines. You need a middle road. This lesson covers which logs are worth paying for, what container metrics cost, and how to let ECS take back a bad release while you’re still looking for your glasses.',
    'Hai giờ sáng, API của LabFlow bắt đầu trả lỗi. Mười phút trước có người triển khai, và một nửa số task mới vừa khởi động là chết. Không có chỗ nào ghi ai đã đổi gì trong cụm, vì log control plane chưa từng được bật. Một tuần sau, khi mọi thứ đều đã bật, hoá đơn CloudWatch vượt cả tiền máy. Bạn cần một con đường ở giữa. Bài này nói về những loại log đáng trả tiền, chỉ số container tốn bao nhiêu, và cách để ECS tự rút lại một bản phát hành hỏng trong lúc bạn còn đang tìm cặp kính.'],
  noiDung: [
    h('Five logs, two that you’ll miss first', 'Năm loại log, hai loại thiếu là thấy ngay'),
    p('An EKS control plane can send five kinds of log to CloudWatch, and all five are off at the start. <code>audit</code> records every request to the API: who, what, when. <code>authenticator</code> records how an IAM identity became a Kubernetes user. <code>api</code>, <code>scheduler</code> and <code>controllerManager</code> are the internal diaries of the components.',
      'Control plane của EKS gửi được năm loại log sang CloudWatch, và lúc mới tạo cả năm đều tắt. <code>audit</code> ghi mọi yêu cầu tới API: ai, làm gì, lúc nào. <code>authenticator</code> ghi một danh tính IAM được đổi thành người dùng Kubernetes ra sao. Còn <code>api</code>, <code>scheduler</code> và <code>controllerManager</code> là nhật ký nội bộ của từng thành phần.'),
    p('For production, start with <code>audit</code> and <code>authenticator</code>. They answer the questions that come after an incident or a security report, and the past can’t be logged later. Turn on the other three while you’re chasing a specific problem, then turn them off. CloudWatch Logs charges about 0.50 USD per GB taken in (us-east-1, checked 31 December 2026), so the volume is the bill.',
      'Với production, bạn bắt đầu bằng <code>audit</code> và <code>authenticator</code>. Hai loại này trả lời những câu người ta hỏi sau một sự cố hay một báo cáo an ninh, mà quá khứ thì không ghi bù được. Ba loại còn lại bật khi đang đuổi theo một lỗi cụ thể, xong thì tắt. CloudWatch Logs thu khoảng 0,50 USD cho mỗi GB nạp vào (us-east-1, kiểm 31/12/2026), nên dung lượng chính là hoá đơn.'),
    mau('bash', `# reading exercise, not run against a real account
aws eks update-cluster-config --name labflow-prod \\
  --logging '{"clusterLogging":[{"types":["audit","authenticator"],"enabled":true}]}'
aws logs put-retention-policy \\
  --log-group-name /aws/eks/labflow-prod/cluster --retention-in-days 90`,
    `# đọc hiểu, chưa chạy trên tài khoản thật
aws eks update-cluster-config --name labflow-prod \\
  --logging '{"clusterLogging":[{"types":["audit","authenticator"],"enabled":true}]}'
aws logs put-retention-policy \\
  --log-group-name /aws/eks/labflow-prod/cluster --retention-in-days 90`),
    p('The second command is the one people forget. Without it the log group keeps everything forever. Ninety days is a common choice for searching, with a cheaper copy in S3 if an auditor wants a year.',
      'Lệnh thứ hai là lệnh hay bị quên. Không có nó, nhóm log giữ mọi thứ mãi mãi. Chín mươi ngày là mức quen dùng để tra cứu, còn nếu kiểm toán đòi một năm thì chép một bản rẻ hơn sang S3.'),
    h('Container Insights, and three taps to watch', 'Container Insights và ba cái vòi'),
    p('<strong>Container Insights</strong> collects CPU, memory, restarts and network figures for clusters, nodes, Pods and tasks, and draws the dashboards for you. On EKS you install it as the <code>amazon-cloudwatch-observability</code> add-on. Two versions now live in that add-on. The recommended one speaks OpenTelemetry, accepts PromQL queries and is charged by the gigabyte. The earlier “enhanced” version is now called Classic and only receives maintenance, so a guide from last year may lead you to the older path.',
      '<strong>Container Insights</strong> gom số liệu CPU, bộ nhớ, số lần khởi động lại và mạng của cụm, node, Pod, task, rồi vẽ sẵn bảng theo dõi. Trên EKS bạn cài nó bằng add-on <code>amazon-cloudwatch-observability</code>. Trong add-on này giờ có hai phiên bản. Bản được khuyên dùng nói chuyện bằng OpenTelemetry, nhận truy vấn PromQL và tính tiền theo gigabyte. Bản “enhanced” trước đây nay gọi là Classic và chỉ còn được bảo trì, nên một bài hướng dẫn năm ngoái có thể dẫn bạn vào đường cũ.'),
    bang([['Where', 'Ở đâu'], ['How it’s charged (us-east-1, 31 Dec 2026)', 'Tính tiền thế nào (us-east-1, 31/12/2026)'], ['What makes it grow', 'Vì sao phình']],
      [['EKS, OpenTelemetry', 'EKS, OpenTelemetry'], ['0.08 USD per GB taken in', '0,08 USD mỗi GB nạp vào'], ['Many labels, short intervals', 'Nhiều nhãn, đo quá dày']],
      [['EKS, Classic enhanced', 'EKS, Classic enhanced'], ['By observation, about 0.21 USD per million', 'Theo lượt đo, khoảng 0,21 USD mỗi triệu'], ['Number of Pods and containers', 'Số Pod và container']],
      [['ECS, enhanced', 'ECS, enhanced'], ['0.07 USD per metric per month', '0,07 USD mỗi chỉ số mỗi tháng'], ['Number of tasks and services', 'Số task và dịch vụ']],
      [['Application logs', 'Log ứng dụng'], ['0.50 USD per GB taken in', '0,50 USD mỗi GB nạp vào'], ['Debug level left on', 'Quên tắt mức debug']]),
    p('For most teams the logs are the widest tap, and it isn’t close. Before you argue about metrics, look at which application prints a full request body on every call. Then switch on detailed metrics in production first and leave development clusters with the basics.',
      'Với đa số các đội, log mới là cái vòi chảy mạnh nhất, bỏ xa phần còn lại. Trước khi cãi nhau về chỉ số, hãy xem ứng dụng nào đang in nguyên nội dung mỗi yêu cầu. Rồi bật chỉ số chi tiết cho production trước, cụm phát triển chỉ cần mức cơ bản.'),
    p('Whatever you pay for, somebody has to look at it. Alarm on what users feel, such as error rate and latency, and keep CPU for finding the cause. TeamTNT, a group known for hijacking exposed container hosts to mine cryptocurrency, shows the other use of these charts. Steady 100% CPU on a node with no matching traffic deserves a security question before a scaling one.',
      'Đã trả tiền thì phải có người xem. Đặt cảnh báo ở thứ người dùng cảm nhận được, như tỉ lệ lỗi và độ trễ, còn CPU để dành lúc tìm nguyên nhân. TeamTNT, nhóm nổi tiếng chiếm máy chủ container hở để đào tiền ảo, cho thấy một công dụng khác của những biểu đồ này. Node chạy 100% CPU đều đều mà lưu lượng không tăng thì nên hỏi chuyện an ninh trước khi hỏi chuyện thêm máy.'),
    h('Let ECS change its mind', 'Để ECS tự đổi ý'),
    p('LabFlow keeps its older booking service on Amazon ECS. In a rolling update ECS starts new tasks and stops old ones as the new ones become healthy. If the new version crashes at start-up, the plain behaviour is to keep trying, over and over, while you sleep. The <strong>deployment circuit breaker</strong> counts failed tasks and gives up after a limit. With rollback on, it returns to the last deployment that completed.',
      'LabFlow còn giữ dịch vụ đặt phòng cũ trên Amazon ECS. Khi cập nhật cuốn chiếu, ECS mở task mới và tắt dần task cũ khi task mới đã khoẻ. Nếu bản mới vừa khởi động đã chết, cách xử lý mặc định là thử lại hoài, trong lúc bạn ngủ. <strong>Circuit breaker</strong> của lần triển khai đếm số task hỏng và bỏ cuộc khi chạm ngưỡng. Bật thêm rollback thì nó quay về lần triển khai hoàn tất gần nhất.'),
    mau('json', `{
  "deploymentConfiguration": {
    "deploymentCircuitBreaker": { "enable": true, "rollback": true },
    "alarms": {
      "alarmNames": ["labflow-booking-5xx", "labflow-booking-latency"],
      "enable": true, "rollback": true
    },
    "minimumHealthyPercent": 100,
    "maximumPercent": 200
  },
  "healthCheckGracePeriodSeconds": 60
}`),
    p('By default the limit is half the desired number of tasks, never less than 3 or more than 200. A service of 4 tasks therefore trips after 3 failures. You can now set your own percentage or count. The last line gives slow starters 60 seconds before health checks count against them. A Java service that needs 40 seconds to boot would be rolled back for no reason without it.',
      'Mặc định ngưỡng là một nửa số task mong muốn, không dưới 3 và không quá 200. Dịch vụ 4 task vì thế ngắt sau 3 lần hỏng. Nay bạn tự đặt được tỉ lệ hoặc con số riêng. Dòng cuối cho task khởi động chậm 60 giây trước khi kết quả kiểm tra sức khoẻ bị tính. Thiếu dòng này, một dịch vụ Java cần 40 giây để lên sẽ bị lùi bản oan.'),
    p('The breaker only notices tasks that don’t start or don’t pass health checks. A version that starts well and then returns 500 to every tenth customer looks healthy to it. That’s the job of the <code>alarms</code> block, which watches CloudWatch alarms during the release and for a while after. Use both. Whichever trips first starts the rollback.',
      'Circuit breaker chỉ thấy những task không khởi động được hoặc không qua kiểm tra sức khoẻ. Một bản khởi động ngon lành rồi cứ mười khách lại trả lỗi 500 cho một người thì trong mắt nó vẫn khoẻ. Phần đó thuộc về khối <code>alarms</code>, theo dõi cảnh báo CloudWatch trong lúc phát hành và thêm một quãng sau đó. Dùng cả hai. Cái nào chạm trước thì lùi bản theo cái đó.'),
    soDo('D[New task definition] --> T{Do tasks start and pass health checks?}\n  T -->|failures reach the limit| R[Roll back to the last completed deployment]\n  T -->|yes| M{Do alarms stay quiet during the bake time?}\n  M -->|alarm fires| R\n  M -->|quiet| C[Deployment completed]',
      'D[Task definition mới] --> T{Task có lên và qua kiểm tra sức khoẻ?}\n  T -->|số lần hỏng chạm ngưỡng| R[Lùi về lần triển khai hoàn tất gần nhất]\n  T -->|có| M{Cảnh báo có im trong thời gian theo dõi?}\n  M -->|cảnh báo nổ| R\n  M -->|im| C[Triển khai hoàn tất]'),
    loi('The 5xx alarm has been red since the afternoon because of a noisy test, and nobody cleared it. At night someone deploys a broken version, trusting the alarm to roll it back. If an alarm is already in ALARM when the deployment starts, ECS ignores it for that whole deployment. Make “all release alarms are OK” a check before the pipeline deploys.',
      'Cảnh báo 5xx đỏ từ chiều vì một bài thử ồn ào mà không ai xử lý. Tối đó có người triển khai một bản hỏng, yên tâm rằng cảnh báo sẽ kéo về. Nếu cảnh báo đã ở trạng thái ALARM lúc bắt đầu, ECS bỏ qua nó suốt lần triển khai đó. Hãy cho đường ống kiểm “mọi cảnh báo phát hành đều OK” trước khi triển khai.'),
    loi('A team rolls back the code and the errors continue, because the release also dropped a database column. The breaker restores the old task definition. It can’t restore data. Add new columns first and remove old ones in a later release, so that both versions can run.',
      'Một đội lùi mã về bản cũ mà lỗi vẫn còn, vì lần phát hành đó đã xoá luôn một cột dữ liệu. Circuit breaker trả lại task definition cũ chứ không trả lại dữ liệu. Hãy thêm cột mới trước, bỏ cột cũ ở lần phát hành sau, để cả hai phiên bản cùng chạy được.'),
    h('Cheap machines, with a floor under them', 'Máy rẻ, nhưng có sàn đỡ'),
    p('A <strong>capacity provider</strong> tells ECS where to find machines. Fargate Spot is much cheaper than normal Fargate, and AWS can take a task back with two minutes’ notice. A strategy mixes the two. <code>base</code> is the number that must run on the safe option, and <code>weight</code> splits the rest. LabFlow uses base 2 with weights 1 for Fargate and 4 for Spot. Of 12 tasks, 2 are the base, the other 10 split into 2 and 8, so you get 4 on Fargate and 8 on Spot.',
      '<strong>Capacity provider</strong> chỉ cho ECS chỗ lấy máy. Fargate Spot rẻ hơn Fargate thường nhiều, đổi lại AWS có thể đòi lại task sau khi báo trước hai phút. Một chiến lược trộn cả hai. <code>base</code> là số task phải nằm ở chỗ chắc chắn, <code>weight</code> chia phần còn lại. LabFlow dùng base 2, trọng số 1 cho Fargate và 4 cho Spot. Có 12 task thì 2 là phần sàn, 10 task kia chia thành 2 và 8, vậy là 4 trên Fargate, 8 trên Spot.'),
    p('When Spot runs short, ECS doesn’t move those tasks to normal Fargate for you. The base must therefore be able to carry the essential load alone, and your code has to finish or hand back its work when it receives SIGTERM. For clusters on EC2, the provider also grows the Auto Scaling group. A target of 80% keeps a fifth of the capacity free for new tasks, and managed termination protection stops a machine with running tasks from being removed.',
      'Khi Spot khan hàng, ECS không tự chuyển các task đó sang Fargate thường. Vì vậy phần sàn phải tự gánh nổi việc cốt yếu, và mã của bạn phải làm nốt hoặc trả lại việc khi nhận SIGTERM. Với cụm chạy EC2, capacity provider còn co giãn cả Auto Scaling group. Đặt đích 80% là chừa một phần năm công suất cho task mới, còn managed termination protection không cho gỡ một máy đang có task chạy.'),
  ],
  may: true, phut: 30,
  viec: [
    ['Work out by hand when the breaker trips for services of 1, 4, 12 and 25 tasks.', 'Tính tay xem circuit breaker ngắt sau mấy lần hỏng với dịch vụ 1, 4, 12 và 25 task.'],
    ['Predict how 12 tasks, and then 2 tasks at night, split between Fargate and Spot. Run the script to check.', 'Đoán cách chia 12 task, rồi 2 task lúc đêm, giữa Fargate và Spot. Chạy script để đối chiếu.'],
    ['Your cluster sends 6 GB of control-plane logs a day with everything on, and 1.5 GB with two types. Write three sentences to a manager proposing what to keep.', 'Cụm của bạn gửi 6 GB log control plane mỗi ngày khi bật hết, 1,5 GB khi bật hai loại. Viết ba câu gửi quản lý, đề xuất nên giữ gì.'],
  ],
  giai: [
    chay(`const threshold = (desired) => Math.min(200, Math.max(3, Math.ceil(desired * 0.5)));
for (const n of [1, 4, 12, 25, 400, 1000])
  console.log(\`desired \${n} -> breaker trips after \${threshold(n)} failed tasks\`);

function split(total, base, weights) {
  const rest = Math.max(0, total - base);
  const sum = weights.fargate + weights.spot;
  const spot = Math.round((rest * weights.spot) / sum);
  return { fargate: total - spot, spot };
}
console.log("12 tasks, base 2, weights 1:4 ->", split(12, 2, { fargate: 1, spot: 4 }));
console.log("2 tasks at night            ->", split(2, 2, { fargate: 1, spot: 4 }));

const alarms = (stateAtStart, errorDuringDeploy) =>
  stateAtStart === "ALARM" ? "alarm ignored, release goes through"
    : errorDuringDeploy ? "alarm fires, rollback" : "release completes";
console.log("clean start, 5xx rises  ->", alarms("OK", true));
console.log("already red, 5xx rises  ->", alarms("ALARM", true));

const monthly = (gbPerDay) => (gbPerDay * 30 * 0.5).toFixed(2);
console.log("audit + authenticator, 1.5 GB/day: $" + monthly(1.5) + "/month");
console.log("all five log types, 6 GB/day     : $" + monthly(6) + "/month");`, `desired 1 -> breaker trips after 3 failed tasks
desired 4 -> breaker trips after 3 failed tasks
desired 12 -> breaker trips after 6 failed tasks
desired 25 -> breaker trips after 13 failed tasks
desired 400 -> breaker trips after 200 failed tasks
desired 1000 -> breaker trips after 200 failed tasks
12 tasks, base 2, weights 1:4 -> { fargate: 4, spot: 8 }
2 tasks at night            -> { fargate: 2, spot: 0 }
clean start, 5xx rises  -> alarm fires, rollback
already red, 5xx rises  -> alarm ignored, release goes through
audit + authenticator, 1.5 GB/day: $22.50/month
all five log types, 6 GB/day     : $90.00/month`),
    p('The floor of 3 matters for small services: a single-task service still needs three failures before ECS gives up. At night both tasks sit in the base, so you save nothing and also lose nothing when Spot disappears. The volumes of 1.5 and 6 GB are invented for the exercise. The price per GB is the published one.',
      'Mức sàn 3 đáng để ý với dịch vụ nhỏ: chỉ có một task mà vẫn phải hỏng ba lần ECS mới bỏ cuộc. Ban đêm cả hai task nằm trong phần sàn, nên không tiết kiệm được gì, và cũng không mất gì khi Spot biến mất. Con số 1,5 và 6 GB là đặt ra cho bài tập. Giá mỗi GB là giá niêm yết.'),
    p('A message that works: “I suggest keeping audit and authentication logs for 90 days, about 22.50 USD a month. They’re the only record of who changed the cluster. The other three types would add about 67.50 USD, and I’d turn them on only while investigating a problem.”',
      'Một tin nhắn dùng được: “Em đề xuất giữ log audit và authenticator trong 90 ngày, khoảng 22,50 USD mỗi tháng. Đây là chỗ duy nhất ghi lại ai đã đổi gì trong cụm. Ba loại còn lại thêm khoảng 67,50 USD, em chỉ bật khi đang điều tra lỗi.”'),
  ],
  tuKiem: [
    [['Why turn on audit logs before you need them?', 'Vì sao phải bật audit log trước khi cần?'], ['They record requests as they happen, and nothing can recreate last night’s requests. The cost is small next to the time lost guessing. Set retention on the same day.', 'Nó ghi yêu cầu ngay lúc xảy ra, không gì dựng lại được những yêu cầu của tối qua. Chi phí nhỏ so với thời gian ngồi đoán. Đặt luôn thời hạn giữ log trong cùng ngày.']],
    [['A new version starts normally but 8% of requests fail. Does the circuit breaker help?', 'Bản mới khởi động bình thường nhưng 8% yêu cầu bị lỗi. Circuit breaker có giúp không?'], ['No, because every task passes its health check. A deployment alarm on the error rate would catch it, provided the alarm was OK when the release began.', 'Không, vì task nào cũng qua kiểm tra sức khoẻ. Cảnh báo triển khai theo tỉ lệ lỗi mới bắt được, với điều kiện lúc bắt đầu phát hành cảnh báo đang OK.']],
    [['What does <code>base</code> protect you from?', '<code>base</code> che chắn cho bạn khỏi chuyện gì?'], ['From losing the whole service when Spot capacity is taken back. Those tasks always run on the provider you trust. ECS won’t replace missing Spot tasks with on-demand ones, so the base must be enough for essential work.', 'Khỏi mất cả dịch vụ khi Spot bị thu hồi. Số task đó luôn nằm ở chỗ bạn tin được. ECS không thay task Spot thiếu bằng Fargate thường, nên phần sàn phải đủ cho việc cốt yếu.']],
    [['The CloudWatch bill tripled. Where do you look first?', 'Hoá đơn CloudWatch tăng gấp ba. Bạn xem đâu trước?'], ['At log volume by log group, since intake is usually the largest line. A debug level left on or a missing filter is typical. After that, check detailed container metrics in clusters where nobody uses them.', 'Xem dung lượng nạp theo từng nhóm log, vì đây thường là dòng lớn nhất. Hay gặp nhất là quên tắt mức debug. Sau đó tới chỉ số container chi tiết ở những cụm không ai xem.']],
  ],
  phongVan: [
    [['How do you make sure a bad ECS release doesn’t stay up?', 'Làm sao để một bản ECS hỏng không nằm lại trên production?'], ['“I turn on the deployment circuit breaker with rollback for tasks that can’t start, and add alarms on 5xx and latency for tasks that start but misbehave. The pipeline checks that the alarms are OK first, because ECS ignores one that’s already firing. Database changes stay backward compatible. I’d also break a release on purpose in staging to see the rollback work.”', '“Em bật circuit breaker kèm rollback cho trường hợp task không lên được, và gắn cảnh báo 5xx với độ trễ cho trường hợp lên được mà chạy sai. Đường ống kiểm cảnh báo đang OK trước, vì cái nào đang đỏ sẵn thì ECS bỏ qua. Thay đổi cơ sở dữ liệu phải tương thích ngược. Em cũng cố ý phát hành một bản hỏng ở staging để thấy nó tự lùi thật.”']],
    [['Monitoring costs more than the cluster. What do you do?', 'Tiền giám sát cao hơn tiền cụm. Em xử lý sao?'], ['“I break the bill down by log group and metric source before cutting anything. Usually a few noisy logs make up most of it, so I fix the log level and set retention. Then I ask which dashboards and alarms people used last month. I keep audit logs and user-facing alarms, because that’s what we need on a bad night.”', '“Em tách hoá đơn theo nhóm log và nguồn chỉ số trước khi cắt. Thường vài loại log ồn ào chiếm phần lớn, nên em chỉnh mức log và đặt thời hạn giữ. Sau đó em hỏi tháng rồi mọi người thật sự dùng bảng nào, cảnh báo nào. Em giữ audit log và cảnh báo phía người dùng, vì đêm có sự cố là cần đúng hai thứ đó.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-11-1-ban-do-de', 'Lesson 11.1: the exam map, and which lessons in this course match it.', 'Bài 11.1: bản đồ đề thi và những bài trong khoá ứng với nó.'),
  lien: [link('aws-devops-pro', 'adp-5-2-agent-log', 'This course · Lesson 5.2, logs and agents', 'Khoá này · Bài 5.2, log và agent'),
    link('aws-devops-pro', 'adp-2-5-rollback-beanstalk', 'This course · Lesson 2.5, automatic rollback', 'Khoá này · Bài 2.5, tự lùi bản'),
    link('kubernetes', 'k8s-9-2-log-metrics', 'Kubernetes · Logs and metrics', 'Kubernetes · Log và chỉ số'),
    link('van-hanh-he-thong-lon', 'vhl-9-3-chi-phi-quan-sat', 'Running large systems · The cost of observing', 'Vận hành hệ thống lớn · Chi phí quan sát')],
});
