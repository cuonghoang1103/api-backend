import { bai, p, h, loi, soDo, mau, chay, link } from './_chung.mjs';

export default bai({
  lead: ["At two in the morning LabFlow releases version 2.5. Five percent of requests now return a server error. The on-call engineer sees a successful build and a red graph, but customers still can’t place orders. You’ll connect that graph to a deployment decision, test whether recovery is possible and choose a delivery policy for a web application already running on Elastic Beanstalk.", "Hai giờ sáng LabFlow phát hành bản 2.5. Năm phần trăm yêu cầu trả lỗi máy chủ. Người trực thấy bản dựng thành công và đồ thị đỏ, nhưng khách vẫn không đặt được hàng. Bạn sẽ nối đồ thị ấy với quyết định triển khai, thử khả năng khôi phục và chọn chính sách giao bản cho ứng dụng web đang chạy trên Elastic Beanstalk."],
  noiDung: [
    h("The smoke detector and the sprinkler",
      "Đầu báo khói và vòi phun"),
    p("A CloudWatch alarm evaluates a metric against a rule. For example, the team can track the share of failed requests or the latency below which ninety-nine percent of requests finish, known as p99. A composite alarm combines the states of other alarms. With OR, either high latency or a high error rate can stop a release. With AND, both have to occur together.",
      "Cảnh báo CloudWatch đánh giá số đo theo luật. Chẳng hạn đội theo dõi tỷ lệ yêu cầu hỏng hoặc độ trễ mà 99% yêu cầu hoàn tất trong mức ấy, gọi là p99. Cảnh báo tổng hợp (composite alarm) kết hợp trạng thái các cảnh báo khác. Với OR, độ trễ cao hoặc tỷ lệ lỗi cao đều có thể dừng phát hành. Với AND, cả hai phải xảy ra cùng lúc."),
    p("Think of a smoke detector connected to a sprinkler. The alarm is the detector. CodeDeploy polls the attached alarms during deployment and can stop work when one enters ALARM. Automatic rollback is a separate setting that tells it to deploy the last successful revision again. A stopped deployment and a recovered service are two different observations.",
      "Bạn hình dung đầu báo khói nối với vòi phun. Cảnh báo là đầu dò. CodeDeploy hỏi trạng thái các cảnh báo đã gắn trong lúc triển khai và có thể dừng khi một cảnh báo vào ALARM. Tự lùi bản là cài đặt riêng yêu cầu triển khai lại bản thành công gần nhất. Lượt đã dừng và dịch vụ đã hồi phục là hai kết quả cần quan sát riêng."),
    soDo(" A[Errors or latency] --> B[Composite alarm]\n  B --> C[Stop deployment]\n  C --> D[Deploy previous revision]\n  D --> E[Verify checkout]",
      "A[Lỗi hoặc độ trễ] --> B[Cảnh báo tổng hợp]\n  B --> C[Dừng triển khai]\n  C --> D[Giao bản trước]\n  D --> E[Kiểm đặt hàng]"),
    p("Before setting up a rehearsal, account for alarm charges and the resources in the staging environment. Remove temporary alarms and terminate the test environment afterwards. The following deployment group fragment is for reading only, untested on AWS. It assumes the composite alarm already exists and the service role can read it.",
      "Trước khi dựng buổi diễn tập, đội tính phí cảnh báo và tài nguyên staging. Khi xong, đội xoá cảnh báo tạm và kết thúc môi trường thử. Đoạn cấu hình nhóm triển khai sau để đọc hiểu, chưa chạy trên AWS. Ví dụ giả định cảnh báo tổng hợp đã có và role dịch vụ đọc được nó."),
    mau("json", `{
  "alarmConfiguration": {
    "enabled": true,
    "alarms": [{"name": "CheckoutRisk"}],
    "ignorePollAlarmFailure": false
  },
  "autoRollbackConfiguration": {
    "enabled": true,
    "events": ["DEPLOYMENT_FAILURE", "DEPLOYMENT_STOP_ON_ALARM"]
  }
}`),
    p("The first enabled flag turns monitoring on. The alarms array names the composite alarm, whose rule could read <code>ALARM(\"CheckoutErrors\") OR ALARM(\"CheckoutSlow\")</code>. The polling flag tells CodeDeploy to stop if it cannot obtain alarm status. The second enabled flag activates recovery. The events list covers a deployment failure and a stop caused by an alarm.",
      "Cờ enabled đầu bật theo dõi. Mảng alarms nêu tên cảnh báo tổng hợp, có thể dùng luật <code>ALARM(\"CheckoutErrors\") OR ALARM(\"CheckoutSlow\")</code>. Cờ thăm dò yêu cầu CodeDeploy dừng nếu không đọc được trạng thái. Cờ enabled thứ hai bật khôi phục. Danh sách events bao gồm triển khai thất bại và dừng do cảnh báo."),
    loi("An engineer sets ignorePollAlarmFailure to true because a permission error keeps interrupting rehearsals. Now the deployment can continue without a working signal. Repair the role and test the failure path. A polling failure also deserves its own investigation because an unreadable alarm and an alarm in ALARM are different conditions.",
      "Kỹ sư đặt ignorePollAlarmFailure thành true vì lỗi quyền cứ làm gián đoạn diễn tập. Giờ lượt triển khai có thể tiếp tục khi mất tín hiệu. Đội sửa role rồi thử đường lỗi. Lỗi đọc cảnh báo cần điều tra riêng vì không đọc được cảnh báo khác với đọc được trạng thái ALARM."),
    p("A quiet night can produce missing data. For a sparse error counter, treating missing values as non-breaching may be sensible when no requests arrive. For a heartbeat, silence could mean the monitoring agent died. Check the request count and a separate health signal before assuming that a quiet graph means success.",
      "Đêm vắng có thể thiếu dữ liệu. Với bộ đếm lỗi thưa, coi điểm thiếu là không vượt ngưỡng có thể hợp lý khi không có yêu cầu. Với tín hiệu sống định kỳ (heartbeat), im lặng có thể do tác tử giám sát chết. Bạn kiểm số yêu cầu cùng tín hiệu sức khoẻ riêng trước khi coi đồ thị yên là thành công."),
    h("The wall behind the sign",
      "Bức tường sau tấm biển"),
    p("Changing the sign outside a house won’t rebuild a wall that someone removed. Likewise, deploying the old binary won’t restore a dropped column. If customers paid for orders during the three minutes before recovery, restoring an older snapshot over the live database could also erase those orders. Preserve the current state and reconcile transactions before choosing a data recovery procedure.",
      "Đổi biển ngoài nhà không dựng lại được bức tường đã phá. Tương tự, giao lại mã cũ không khôi phục cột đã xoá. Nếu khách thanh toán trong ba phút trước khi phục hồi, chép bản sao cũ đè cơ sở dữ liệu đang dùng có thể làm mất cả đơn ấy. Đội giữ trạng thái hiện tại và đối soát giao dịch trước khi chọn cách phục hồi dữ liệu."),
    p("Use expand and contract to make the transition gradual. First add the new column and arrange for writes to reach both columns. Backfill old records and verify that the two representations agree. A feature flag lets the team switch readers to the new representation and turn the feature off if problems appear.",
      "Đội dùng mở rộng rồi thu gọn (expand and contract) để chuyển dần. Trước hết thêm cột mới và bố trí ghi vào cả hai cột. Đội điền dữ liệu cho bản ghi cũ rồi kiểm hai cách biểu diễn có khớp nhau không. Cờ tính năng (feature flag) cho phép chuyển bên đọc sang dạng mới và tắt tính năng nếu có vấn đề."),
    p("Old writers may still update only the old column. Account for them before trusting the backfill, for example by completing the writer rollout and checking for differences again. Remove the old column in a later release after confirming that no supported rollback still needs it.",
      "Bên ghi cũ có thể vẫn chỉ cập nhật cột cũ. Đội xử lý trường hợp ấy trước khi tin dữ liệu đã điền, chẳng hạn hoàn tất cập nhật bên ghi rồi kiểm chênh lệch lần nữa. Đội bỏ cột cũ ở lượt sau khi xác nhận không bản nào còn được phép lùi về cần nó."),
    h("Five policies inside one environment",
      "Năm chính sách trong một môi trường"),
    p("AWS Elastic Beanstalk manages infrastructure around a web application. In a load-balanced environment, the platform can provision EC2, scaling, a load balancer and monitoring from an application bundle and settings. A small team maintaining a working Java application may find this a useful way to ship changes without taking on a container migration.",
      "AWS Elastic Beanstalk quản lý hạ tầng quanh ứng dụng web. Trong môi trường có cân bằng tải, nền tảng có thể cấp EC2, co giãn, bộ cân bằng tải và giám sát từ gói ứng dụng cùng cài đặt. Đội nhỏ duy trì ứng dụng Java đang chạy tốt có thể giao bản mới theo cách ấy mà khỏi chuyển sang container."),
    p("All at once updates all machines together and can interrupt service. Rolling updates a batch at a time, leaving less capacity during each batch. Rolling with additional batch starts extra machines first to preserve capacity. For a fleet of eight with a batch of two, the ordinary rolling plan leaves six serving while the extra batch plan aims to keep eight.",
      "All at once cập nhật mọi máy cùng lúc và có thể làm gián đoạn. Rolling cập nhật từng lô, giảm công suất trong mỗi lô. Rolling with additional batch bật máy thêm trước để giữ công suất. Với tám máy và lô hai máy, cách cuốn chiếu thường còn sáu máy phục vụ, cách thêm lô nhắm giữ tám."),
    p("Immutable brings up a new group, checks an initial instance and expands the group before retiring the old one. Traffic splitting also provisions replacements and exposes a fraction of real traffic for an evaluation period. The team needs an Application Load Balancer and enhanced health reporting for the latter approach. Both approaches require room in the budget for overlapping fleets.",
      "Immutable dựng nhóm mới, kiểm máy đầu rồi mở rộng nhóm trước khi bỏ nhóm cũ. Traffic splitting cũng dựng máy thay thế và gửi một phần tải thật sang trong thời gian đánh giá. Cách sau cần Application Load Balancer và báo cáo sức khoẻ nâng cao. Cả hai cần ngân sách cho hai dàn chạy chồng."),
    p("For traffic splitting, the deployment policy value is TrafficSplitting. In the traffic splitting settings, NewVersionPercent of 10 and EvaluationTime of 10 mean ten percent for ten minutes. Check the effective environment settings before trusting a file in .ebextensions, since settings applied directly to the environment can override it.",
      "Với chia tải, giá trị chính sách triển khai là TrafficSplitting. Trong phần chia tải, NewVersionPercent bằng 10 và EvaluationTime bằng 10 nghĩa là mười phần trăm trong mười phút. Bạn kiểm cài đặt thực tế trước khi tin tệp trong .ebextensions vì cấu hình áp trực tiếp lên môi trường có thể ghi đè tệp."),
    p("The following configuration file is for reading only, untested on AWS. The first section chooses the deployment policy, the second sets the share and the evaluation period in minutes, and the last enables enhanced health. The environment also needs the appropriate load balancer.",
      "Tệp sau để đọc hiểu, chưa chạy trên AWS. Phần đầu chọn chính sách triển khai, phần hai đặt tỷ lệ và thời gian đánh giá theo phút, phần cuối bật sức khoẻ nâng cao. Môi trường còn cần bộ cân bằng tải phù hợp."),
    mau("yaml", `option_settings:
  aws:elasticbeanstalk:command:
    DeploymentPolicy: TrafficSplitting
  aws:elasticbeanstalk:trafficsplitting:
    NewVersionPercent: 10
    EvaluationTime: 10
  aws:elasticbeanstalk:healthreporting:system:
    SystemType: enhanced`),
    p("A separate blue/green approach uses two independent environments and swaps their URLs. This exchanges DNS aliases, so cached answers can still lead to the previous environment. Keep the database independent of either environment and leave the old route available while clients switch.",
      "Cách blue/green riêng dùng hai môi trường độc lập rồi hoán đổi URL. Thao tác đổi bí danh DNS nên kết quả lưu đệm vẫn có thể dẫn tới môi trường trước. Đội giữ cơ sở dữ liệu độc lập với cả hai môi trường và duy trì đường cũ trong lúc khách chuyển."),
    p("The team also needs to know which policy a newly created environment will use. The API defaults to all at once. When the EB CLI creates a scalable environment, it defaults to rolling. Ask for the effective policy during handover, especially when a team has cloned an older environment.",
      "Đội còn cần biết môi trường vừa tạo sẽ dùng chính sách nào. API mặc định dùng all at once. Khi tạo môi trường co giãn, EB CLI mặc định dùng rolling. Khi nhận bàn giao, bạn hỏi chính sách thực tế, nhất là khi đội đã nhân bản môi trường cũ."),
    p("The CrowdStrike update incident illustrates a second limit of automated recovery. Withdrawing an update helps machines that can still receive the correction. A machine stuck during startup may need a separate repair path. Include that case in the rehearsal and restrict the right to disable alarms.",
      "Sự cố cập nhật CrowdStrike minh hoạ thêm một giới hạn của tự phục hồi. Thu hồi bản cập nhật giúp các máy còn nhận được bản sửa. Máy mắc kẹt lúc khởi động có thể cần đường sửa riêng. Đội đưa tình huống này vào diễn tập và giới hạn quyền tắt cảnh báo."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Use Node to compare the alarm rules below. Predict which combinations trigger a rollback and which leave the team without a usable old application.", "Dùng Node so hai luật cảnh báo dưới đây. Đoán tổ hợp nào kích hoạt lùi bản và tổ hợp nào khiến đội không dùng được ứng dụng cũ."],
    ["Design a staging rehearsal with ten percent of traffic for ten minutes. Write down the success signal for checkout and the evidence you would keep if the rollout stopped.", "Thiết kế diễn tập staging với mười phần trăm tải trong mười phút. Ghi tín hiệu đặt hàng thành công và bằng chứng cần giữ nếu lượt triển khai dừng."],
  ],
  giai: [
    chay(`for (const [errors, slow, compatible] of [
  [true, false, true], [false, true, true], [true, true, false], [false, false, true]
]) {
  const stop = errors || slow;
  console.log("OR", stop, "AND", errors && slow,
    stop ? (compatible ? "recovered" : "schema mismatch") : "continue");
}`, `OR true AND false recovered
OR true AND false recovered
OR true AND true schema mismatch
OR false AND false continue`),
    p("OR catches the first two cases. In the third case the old code still needs a removed column, so even a successful redeployment leaves checkout broken. Record the alarm history, deployment identifiers and a test order that can be read back after recovery. Use synthetic purchases for the rehearsal.",
      "OR bắt được hai trường hợp đầu. Ở trường hợp thứ ba mã cũ cần cột đã xoá nên dù giao lại thành công, đặt hàng vẫn hỏng. Đội lưu lịch sử cảnh báo, mã lượt triển khai và đơn thử đọc lại được sau phục hồi. Buổi diễn tập dùng giao dịch giả."),
  ],
  tuKiem: [
    [["Does an alarm alone guarantee recovery?", "Một cảnh báo có bảo đảm phục hồi không?"],
      ["It can stop the deployment when attached and enabled. Recovery also needs the rollback setting and a usable previous revision.", "Cảnh báo đã gắn và bật có thể dừng triển khai. Phục hồi còn cần cài đặt lùi bản và bản trước dùng được."]],
    [["When does AND miss a fault?", "Khi nào AND bỏ sót lỗi?"],
      ["A severe error spike may occur with normal latency. AND waits for both conditions, leaving that spike alone.", "Lỗi có thể tăng mạnh khi độ trễ bình thường. AND đợi cả hai điều kiện nên bỏ qua đợt tăng ấy."]],
    [["Why can a URL swap appear slow?", "Sao hoán đổi URL có vẻ chậm?"],
      ["Clients may hold cached DNS answers. Keep both environments safe while those answers expire.", "Máy khách có thể giữ kết quả DNS cũ. Đội giữ cả hai môi trường an toàn tới khi kết quả hết hạn."]],
    [["What if an immutable rollout stalls?", "Immutable mắc kẹt thì sao?"],
      ["Inspect the first replacement’s health and dependencies. A missing database permission can prevent the group from expanding.", "Bạn kiểm sức khoẻ và thành phần phụ thuộc của máy thay thế đầu tiên. Thiếu quyền cơ sở dữ liệu có thể cản mở rộng nhóm."]],
  ],
  phongVan: [
    [["How would you prove automatic rollback works?", "Em chứng minh tự lùi bản hoạt động thế nào?"],
      ["“I’d rehearse a controlled failure in staging and trace the alarm to a new deployment ID. Then I’d check a complete checkout, including the order record, before calling recovery successful.”", "“Em diễn tập lỗi có kiểm soát ở staging và lần từ cảnh báo tới mã triển khai mới. Sau đó em kiểm cả luồng đặt hàng, kể cả bản ghi đơn, rồi mới kết luận đã phục hồi.”"]],
    [["Why keep Beanstalk for an existing service?", "Vì sao giữ Beanstalk cho dịch vụ đang chạy?"],
      ["“I’d look at what the team needs to change. If the platform already handles scaling and the team can test releases safely, I’d first address the specific operational problem that prompted the migration discussion.”", "“Em xem đội cần thay đổi gì. Nếu nền tảng đã lo co giãn và đội thử bản mới an toàn được, em xử lý trước vấn đề vận hành cụ thể khiến đội bàn chuyện chuyển nền.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-3-1-neu-da-hoc-iac", "Describe infrastructure as code", "Mô tả hạ tầng bằng mã"),
  lien: [
    link("cloud-aws", "aws-10-3-alarms", "Cloud AWS · Alarms", "Cloud AWS · Cảnh báo"),
    link("github-actions", "ga-9-3-rollback", "GitHub Actions · Rollback", "GitHub Actions · Lùi bản"),
  ],
});
