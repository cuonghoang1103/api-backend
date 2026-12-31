import { bai, p, h, loi, soDo, mau, chay, link } from './_chung.mjs';

export default bai({
  lead: ["At two in the morning LabFlow releases version 2.5. Five percent of requests now return a server error. The on-call engineer sees a successful build and a red graph, but customers still can’t place orders. You’ll connect that graph to a deployment decision, test whether recovery is possible and choose a delivery policy for a web application already running on Elastic Beanstalk.", "Hai giờ sáng LabFlow phát hành bản 2.5. Năm phần trăm yêu cầu trả lỗi máy chủ. Người trực thấy bản dựng thành công và đồ thị đỏ, nhưng khách vẫn không đặt được hàng. Bạn sẽ nối đồ thị ấy với quyết định triển khai, thử khả năng khôi phục và chọn chính sách giao bản cho ứng dụng web đang chạy trên Elastic Beanstalk."],
  noiDung: [
    h("The smoke detector and the sprinkler",
      "Đầu báo khói và vòi phun"),
    p("What would tell you that checkout is failing at two in the morning? LabFlow watches the share of failed requests and p99, the time within which 99 percent of requests finish. A CloudWatch metric alarm compares one of those measurements with a threshold. If checkout slows down while the error rate stays low, the latency alarm alone can warn the team.",
      "Làm sao biết khâu đặt hàng đang gặp lỗi lúc hai giờ sáng? LabFlow theo dõi tỷ lệ yêu cầu hỏng và p99, tức thời gian mà 99% yêu cầu hoàn tất trong mức ấy. Cảnh báo theo số đo của CloudWatch so một trong hai giá trị với ngưỡng. Nếu đặt hàng chậm mà tỷ lệ lỗi vẫn thấp, riêng cảnh báo độ trễ cũng đủ báo cho đội."),
    p("Think of a smoke detector connected to a sprinkler. The alarm is the detector. CodeDeploy polls the attached alarms during deployment and can stop work when one enters ALARM. Automatic rollback is a separate setting that tells it to deploy the last successful revision again. A stopped deployment and a recovered service are two different observations.",
      "Bạn hình dung đầu báo khói nối với vòi phun. Cảnh báo là đầu dò. CodeDeploy hỏi trạng thái các cảnh báo đã gắn trong lúc triển khai và có thể dừng khi một cảnh báo vào ALARM. Tự lùi bản là cài đặt riêng yêu cầu triển khai lại bản thành công gần nhất. Lượt đã dừng và dịch vụ đã hồi phục là hai kết quả cần quan sát riêng."),
    soDo(" A[Errors or latency] --> B[Attached alarms]\n  B --> C[Stop deployment]\n  C --> D[Deploy previous revision]\n  D --> E[Verify checkout]",
      "A[Lỗi hoặc độ trễ] --> B[Cảnh báo đã gắn]\n  B --> C[Dừng triển khai]\n  C --> D[Giao bản trước]\n  D --> E[Kiểm đặt hàng]"),
    p("Before rehearsing in staging, budget for alarms and the test environment. Remove temporary alarms and terminate the test environment afterwards. The fragment below is for reading only, untested on AWS. It assumes two existing metric alarms and a service role that can read them.",
      "Trước khi diễn tập ở staging, đội tính phí cảnh báo và môi trường thử. Khi xong, đội xoá cảnh báo tạm và kết thúc môi trường thử. Đoạn dưới đây để đọc hiểu, chưa chạy trên AWS. Ví dụ giả định đã có hai cảnh báo theo số đo và role dịch vụ đọc được cả hai."),
    mau("json", `{
  "alarmConfiguration": {
    "enabled": true,
    "alarms": [{"name": "CheckoutErrors"}, {"name": "CheckoutSlow"}],
    "ignorePollAlarmFailure": false
  },
  "autoRollbackConfiguration": {
    "enabled": true,
    "events": ["DEPLOYMENT_FAILURE", "DEPLOYMENT_STOP_ON_ALARM"]
  }
}`),
    p("The first enabled flag tells CodeDeploy to monitor the alarms listed next. CheckoutErrors watches failures and CheckoutSlow watches latency. Either one entering ALARM stops the deployment. The false value on ignorePollAlarmFailure also stops the rollout if CodeDeploy cannot read the alarm state. The second enabled flag requests rollback for the two events below it, a failed deployment and a stop caused by an alarm.",
      "Cờ enabled đầu yêu cầu CodeDeploy theo dõi các cảnh báo trong danh sách ngay dưới. CheckoutErrors theo dõi lỗi, còn CheckoutSlow theo dõi độ trễ. Chỉ cần một trong hai vào ALARM thì lượt triển khai dừng. Dòng ignorePollAlarmFailure đặt false còn khiến lượt triển khai dừng nếu CodeDeploy không đọc được trạng thái. Cờ enabled thứ hai yêu cầu lùi bản cho hai sự kiện bên dưới, tức triển khai thất bại và dừng do cảnh báo."),
    p("That gives LabFlow the effect of OR without a composite alarm. A composite alarm combines the states of other alarms, and instance refresh explicitly supports it. There you could choose AND to require both signals, but then a spike in failed orders with normal latency would slip through. For CodeDeploy, stick to the two metric alarms documented for deployment groups.",
      "Với hai cảnh báo đã gắn, CodeDeploy tự áp dụng phép OR. Cảnh báo tổng hợp (composite alarm) ghép trạng thái các cảnh báo khác và tài liệu instance refresh ghi rõ có hỗ trợ. Ở đó bạn có thể chọn AND để đòi cả hai tín hiệu, nhưng khi đơn lỗi tăng vọt mà độ trễ bình thường thì luật sẽ bỏ sót. Với CodeDeploy, bạn dùng hai cảnh báo theo số đo như tài liệu nhóm triển khai hướng dẫn."),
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
    p("A small team can hand Elastic Beanstalk a Java application bundle and let the platform provision the machines, scaling and monitoring. The five policies here and the YAML below apply to Beanstalk Standard on EC2. Beanstalk Cluster runs on EKS. It rejects the command and trafficsplitting namespaces with InvalidParameterValueException, so check the environment before copying the file.",
      "Đội nhỏ có thể giao gói ứng dụng Java cho Elastic Beanstalk lo máy, co giãn và giám sát. Năm chính sách ở đây cùng mẫu YAML bên dưới dành cho Beanstalk Standard trên EC2. Beanstalk Cluster chạy trên EKS. Chế độ này từ chối hai namespace command và trafficsplitting với lỗi InvalidParameterValueException, nên bạn kiểm môi trường trước khi chép tệp."),
    p("All at once updates all eight servers together, so customers may have to wait. Rolling takes two at a time, leaving six to serve requests. Rolling with additional batch starts two replacements first so eight can keep serving. If the ordinary rolling update fails halfway, the completed batches stay on the new version and the untouched ones keep the old one. The operator needs another deployment to bring them all to one version.",
      "All at once cập nhật cả tám máy cùng lúc nên khách có thể phải chờ. Rolling lấy từng lô hai máy, còn sáu máy phục vụ. Rolling with additional batch bật thêm hai máy trước để vẫn có tám máy phục vụ. Nếu cuốn chiếu thường hỏng giữa chừng, lô đã xong vẫn chạy bản mới, còn lô chưa tới giữ bản cũ. Người trực phải triển khai thêm một lượt để đưa cả dàn về cùng một bản."),
    p("With Immutable, Beanstalk tries one machine in a fresh group before expanding it. This policy requires enhanced health reporting. Traffic splitting sends a share of actual requests to new machines and requires an Application Load Balancer. Enable enhanced health here too so the team can judge whether to proceed. Both plans need budget for overlapping fleets, but if the rollout fails Beanstalk discards the new machines and keeps the old fleet.",
      "Với Immutable, Beanstalk thử một máy trong nhóm mới rồi mới mở rộng. Chính sách này cần báo cáo sức khoẻ nâng cao. Traffic splitting gửi một phần yêu cầu thật sang máy mới và cần Application Load Balancer. Bạn cũng nên bật báo cáo nâng cao để đội biết có nên chuyển tiếp không. Cả hai cách cần ngân sách cho hai dàn chạy chồng, nhưng nếu triển khai hỏng thì Beanstalk bỏ máy mới và giữ dàn cũ."),
    p("Suppose the team put TrafficSplitting in .ebextensions but saw a different policy after creating the environment. The console can supply a recommended DeploymentPolicy that overrides the file. Check the effective setting before assuming the first customers will get a canary.",
      "Giả sử đội ghi TrafficSplitting vào .ebextensions nhưng tạo môi trường xong lại thấy chính sách khác. Khi tạo bằng console, giá trị DeploymentPolicy do console đề xuất có thể ghi đè tệp. Bạn xem cài đặt thực tế trước khi tin rằng chỉ nhóm khách đầu tiên sẽ gặp bản mới."),
    p("Read this Standard configuration from the top. Under option_settings, the command namespace selects TrafficSplitting. The next namespace sends ten percent to the new version through NewVersionPercent and sets the observation period to ten minutes through EvaluationTime. The final SystemType line enables enhanced health reporting. This example is for reading only, untested on AWS.",
      "Bạn đọc cấu hình Standard từ trên xuống. Trong option_settings, namespace command chọn TrafficSplitting. Namespace tiếp theo dùng NewVersionPercent để chuyển mười phần trăm sang bản mới và EvaluationTime để quan sát trong mười phút. Dòng SystemType cuối bật báo cáo sức khoẻ nâng cao. Ví dụ để đọc hiểu, chưa chạy trên AWS."),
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
    p("Two engineers can start with the same bundle and get different policies. The API defaults to all at once, while the EB CLI defaults to rolling for a scalable environment. When taking over LabFlow, check the deployed setting before deciding how many machines will be offline.",
      "Hai kỹ sư dùng cùng gói ứng dụng mà có thể nhận hai chính sách khác nhau. API mặc định dùng all at once, còn EB CLI mặc định dùng rolling khi tạo môi trường co giãn. Khi nhận bàn giao LabFlow, bạn xem cài đặt đang áp dụng rồi mới tính sẽ có bao nhiêu máy ngừng phục vụ."),
    p("In July 2024 a faulty CrowdStrike update left some Windows machines unable to complete startup. Withdrawing the update could help machines still able to receive a correction, but a machine stuck at startup needed another recovery path. For LabFlow, rehearse what happens when a server can no longer reach the deployment agent.",
      "Tháng 7/2024, bản cập nhật lỗi của CrowdStrike khiến một số máy Windows không khởi động xong. Thu hồi bản cập nhật giúp máy còn nhận được bản sửa, nhưng máy mắc kẹt lúc khởi động cần đường phục hồi khác. Với LabFlow, đội diễn tập tình huống máy không còn chạy được tác tử triển khai."),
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
    [["When would a composite alarm using AND miss a fault?", "Khi nào cảnh báo tổng hợp dùng AND bỏ sót lỗi?"],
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
