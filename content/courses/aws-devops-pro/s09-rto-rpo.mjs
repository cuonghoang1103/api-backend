import { bai, h, p, loi, soDo, mau, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["At 02:00, LabFlow stops accepting bookings. The database has a standby in another availability zone, but the entire region is unreachable. The duty manager asks how many bookings could be missing and when customers can book again. You’ll turn those questions into measurable targets, compare four recovery plans and time a rehearsal from the customer’s perspective.", "Lúc 02:00, LabFlow ngừng nhận đặt chỗ. Cơ sở dữ liệu có bản dự phòng ở vùng khả dụng khác nhưng cả vùng AWS đều không truy cập được. Trưởng ca hỏi có thể thiếu bao nhiêu lượt đặt và khi nào khách đặt lại được. Bạn sẽ chuyển hai câu hỏi thành mục tiêu đo được, so bốn kế hoạch và bấm giờ diễn tập từ góc nhìn khách hàng."],
  noiDung: [
    h("Two clocks at the same incident", "Hai đồng hồ trong một sự cố"),
    p("The recovery point objective (RPO) is the maximum acceptable gap between the incident and the data you can recover. The recovery time objective (RTO) is the maximum acceptable interruption. The business sets both targets. The operations team measures what a particular recovery actually achieved.",
      "Mục tiêu điểm khôi phục (recovery point objective, RPO) là khoảng tối đa chấp nhận được giữa sự cố và mốc dữ liệu có thể phục hồi. Mục tiêu thời gian khôi phục (recovery time objective, RTO) là thời gian gián đoạn tối đa chấp nhận được. Nghiệp vụ đặt hai mục tiêu. Đội vận hành đo kết quả thực tế của từng lần khôi phục."),
    soDo(`R[01:56 Last verified booking] --> F[02:00 Service stops]
  F --> D[02:04 Database ready]
  D --> A[02:13 Booking succeeds]`,
      `R[01:56 Lượt đặt cuối đã xác minh] --> F[02:00 Ngừng phục vụ]
  F --> D[02:04 Cơ sở dữ liệu sẵn sàng]
  D --> A[02:13 Đặt chỗ thành công]`),
    p("The gap is four minutes and the outage lasts thirteen. At twelve bookings per minute, roughly forty-eight bookings fall in the gap if traffic is steady. Use confirmation records to find the actual missing transactions. A timestamp alone cannot tell you which customers need help.",
      "Khoảng dữ liệu là bốn phút, thời gian ngừng là mười ba phút. Với tốc độ đều mười hai lượt mỗi phút, khoảng bốn mươi tám lượt nằm trong khoảng đó. Đội dùng bản ghi xác nhận để tìm giao dịch thực sự thiếu. Chỉ có mốc thời gian thì chưa biết khách nào cần hỗ trợ."),
    loi("The operator stops the clock when the database accepts a connection, assuming the application is ready. The booking service still points at the old writer and customers wait another nine minutes. Define a successful customer action before the drill starts.",
      "Người trực dừng đồng hồ khi cơ sở dữ liệu nhận kết nối vì nghĩ ứng dụng đã sẵn sàng. Dịch vụ đặt chỗ vẫn trỏ tới máy ghi cũ nên khách chờ thêm chín phút. Đội định nghĩa thao tác khách hàng thành công trước khi diễn tập."),
    h("What stays running elsewhere?", "Ở nơi khác còn gì đang chạy?"),
    p("Multi-AZ deployments provide high availability (HA) across availability zones within a region. Disaster recovery (DR) covers a wider failure, such as losing access to the entire region. Imagine a restaurant with two kitchens in one city. A citywide closure calls for a plan outside that city.",
      "Triển khai Multi-AZ giúp duy trì tính sẵn sàng cao (high availability, HA) qua các vùng khả dụng trong một vùng AWS. Khôi phục thảm hoạ (disaster recovery, DR) xử lý sự cố rộng hơn như mất truy cập cả vùng. Hình dung quán ăn có hai bếp trong một thành phố. Nếu cả thành phố đóng cửa thì cần phương án ở nơi khác."),
    p("Before setting up a second region, estimate storage, replication, network and compute costs. For a drill, set a cleanup time and remove temporary stacks, restored databases and unused replicas after validation. Keep protected recovery points according to policy. The exercise below uses local numbers only.",
      "Trước khi dựng vùng thứ hai, đội ước tính phí lưu trữ, sao chép, mạng và tính toán. Khi diễn tập, đội hẹn giờ dọn stack tạm, cơ sở dữ liệu phục hồi và bản sao thừa sau khi xác minh. Các điểm khôi phục được bảo vệ giữ theo chính sách. Bài tập dưới đây chỉ dùng số liệu cục bộ."),
    p("With backup and restore, the restaurant keeps its recipes and books somewhere safe. LabFlow copies recovery points to another region and keeps infrastructure definitions available there. After an outage, the team provisions the network and compute resources, restores data and checks the application. This approach can suit an internal report that can wait several hours.",
      "Với sao lưu và khôi phục (backup and restore), quán giữ công thức và sổ sách ở nơi an toàn. LabFlow chép điểm khôi phục sang vùng khác và giữ sẵn định nghĩa hạ tầng ở đó. Sau sự cố, đội cấp mạng và máy, phục hồi dữ liệu rồi kiểm ứng dụng. Cách này có thể hợp với báo cáo nội bộ chờ được vài giờ."),
    p("With pilot light, the kitchen has stock simmering but the dining room is closed. The critical data layer stays available in the recovery region, for example through a database replica. The application definition and release package are ready. The team still has to start enough application capacity to serve customers.",
      "Với pilot light, bếp đã ninh nước dùng nhưng phòng ăn chưa mở. Lớp dữ liệu quan trọng vẫn sẵn ở vùng khôi phục, chẳng hạn qua bản sao cơ sở dữ liệu. Định nghĩa ứng dụng và gói phát hành đã chuẩn bị. Đội còn phải khởi động đủ năng lực phục vụ khách."),
    p("Warm standby keeps a smaller restaurant open. LabFlow might run two application instances in the backup region while the primary uses twenty. The team can exercise the application continuously and scale it up during recovery. Test whether the smaller installation can serve the initial surge while capacity grows.",
      "Warm standby giữ một quán nhỏ hoạt động. LabFlow có thể chạy hai máy ứng dụng ở vùng dự phòng trong khi vùng chính dùng hai mươi máy. Đội có thể thử ứng dụng liên tục rồi tăng quy mô lúc khôi phục. Bạn kiểm bản nhỏ chịu được đợt khách đầu tiên trong lúc tăng máy không."),
    p("With multi-site active/active, both locations serve real customers every day. The surviving region needs capacity for the displaced traffic. Define where writes go and what happens when both regions sell the last seat. Replication alone cannot settle that business rule.",
      "Với đa vùng chạy song song (multi-site active/active), cả hai nơi phục vụ khách thật mỗi ngày. Vùng còn lại cần sức chứa cho lượng khách chuyển sang. Đội xác định nơi nhận ghi và cách xử lý khi hai vùng cùng bán ghế cuối. Chỉ sao chép dữ liệu chưa giải quyết được luật nghiệp vụ đó."),
    h("Choose using evidence", "Chọn theo kết quả đo"),
    p("For an end-of-day report with eight hours to recover and four hours of acceptable data loss, start with backup and restore. A nightly backup alone could miss the data target. Check the age of the latest usable copy at the destination, including the time it spent waiting for transfer.",
      "Với báo cáo cuối ngày có tám giờ phục hồi và chấp nhận mất bốn giờ dữ liệu, đội bắt đầu từ sao lưu và khôi phục. Chỉ sao lưu mỗi đêm có thể trượt mục tiêu dữ liệu. Bạn kiểm tuổi bản sao dùng được mới nhất ở đích, tính cả lúc chờ chuyển."),
    p("For a ticket service with fifteen minutes to return and less than five minutes of data loss, test pilot light first if idle application cost matters. A three-minute target with continuous application checks suggests warm standby. These are candidates for testing. A slow startup or a missing dependency can change the decision.",
      "Với dịch vụ bán vé cần trở lại sau mười lăm phút và mất dưới năm phút dữ liệu, đội thử pilot light trước nếu cần tiết kiệm lúc nhàn rỗi. Mục tiêu ba phút cùng yêu cầu kiểm ứng dụng liên tục gợi ý warm standby. Đây là các phương án để thử. Khởi động chậm hay thiếu phụ thuộc có thể đổi quyết định."),
    mau("json", `{"service":"booking",
 "targetMinutes":{"outage":15,"dataGap":5},
 "drillMinutes":{"detect":2,"promote":3,"start":5,"route":2,"verify":1},
 "lastVerifiedMinutesBeforeFailure":4}`),
    p("This is a local rehearsal record. The first line names the service and the second sets the limits. The third gives sequential durations for detection, writer promotion, application startup, traffic redirection and verification. The last line records the verified data gap. If steps overlap, use timestamps to find the elapsed time.",
      "Đây là biên bản diễn tập cục bộ. Dòng đầu ghi dịch vụ, dòng hai đặt giới hạn. Dòng ba ghi thời lượng nối tiếp của phát hiện, nâng bản sao thành máy ghi, khởi động ứng dụng, chuyển lưu lượng và xác minh. Dòng cuối ghi khoảng dữ liệu đã kiểm. Nếu bước chạy song song, bạn dùng mốc giờ để tính thời gian trôi qua."),
    p("Keep the runbook and credentials accessible when the primary region is down. Confirm the outage, prevent conflicting writes, promote the replica and start the application. Check the new writer before redirecting traffic. A successful test booking and its confirmation provide evidence for ending the timer.",
      "Đội giữ sổ tay và đường đăng nhập dùng được khi vùng chính hỏng. Người trực xác nhận sự cố, ngăn ghi xung đột, nâng bản sao rồi khởi động ứng dụng. Đội kiểm máy ghi mới trước khi chuyển lưu lượng. Lượt đặt thử thành công cùng xác nhận là bằng chứng để dừng đồng hồ."),
    h("Run the failure twice", "Diễn tập hai lần"),
    p("In the first rehearsal, give the operator a healthy recovery region and an intact copy. Record who declared the incident and when the first failed booking occurred. If the alert arrived two minutes after that booking, start the clock at the failed request. Otherwise the report hides the time spent waiting for detection.",
      "Lần đầu, đội cho người trực vùng khôi phục đang khoẻ và bản sao nguyên vẹn. Bạn ghi ai tuyên bố sự cố và lượt đặt đầu tiên lỗi lúc nào. Nếu cảnh báo đến sau hai phút, đồng hồ vẫn bắt đầu từ yêu cầu lỗi. Nếu tính muộn hơn, báo cáo che mất thời gian chờ phát hiện."),
    p("In the second rehearsal, assume the primary region still works but a developer deleted a table at 01:58. The newest copy may contain the deletion. Choose a point before the error and restore it in isolation. Compare the recovered rows with confirmed bookings and decide how to replay valid changes made after that point.",
      "Lần hai, giả sử vùng chính vẫn chạy nhưng lập trình viên xoá bảng lúc 01:58. Bản sao mới nhất có thể đã chứa lệnh xoá. Đội chọn mốc trước lỗi rồi phục hồi ở nơi cách ly. Bạn so hàng dữ liệu với lượt đặt đã xác nhận và quyết định cách áp lại thay đổi hợp lệ sau mốc ấy."),
    p("Ask someone outside the recovery team to read the instructions. If they cannot find the destination account or tell which replica is safe to promote, the runbook needs more detail. Record the missing information before repeating the exercise.",
      "Đội nhờ một người ngoài nhóm phục hồi đọc hướng dẫn. Nếu họ không tìm được tài khoản đích hoặc không biết bản sao nào đủ an toàn để nâng cấp, sổ tay cần thêm chi tiết. Bạn ghi thông tin thiếu trước khi diễn tập lại."),
    p("The second exercise may reveal a much larger data gap than the first. Ask the team to record both results and the failure each represents. The next operator can then choose a procedure based on the actual incident.",
      "Lần thứ hai có thể lộ khoảng dữ liệu lớn hơn nhiều so với lần đầu. Đội ghi cả hai kết quả và dạng sự cố tương ứng. Người trực sau có thể chọn quy trình theo sự cố thực tế."),
    p("For the booking service, track the oldest unprocessed order as well as the newest recovered one. A recent record might have arrived while older work was still queued. Include that queue in the validation procedure so the team can detect gaps inside the recovered interval.",
      "Với dịch vụ đặt chỗ, đội theo dõi cả đơn lâu nhất chưa xử lý và đơn mới nhất đã phục hồi. Bản ghi mới có thể đã tới khi việc cũ còn nằm trong hàng đợi. Bạn đưa hàng đợi vào quy trình xác minh để phát hiện khoảng trống bên trong phần dữ liệu đã phục hồi."),
  ],
  may: true, phut: 30,
  viec: [
    ["Choose a strategy and two AWS services for an internal portal with four hours of downtime and one hour of data loss, a ticket service with the targets above and a payment system requiring recovery in under a minute with no lost transactions.", "Chọn chiến lược và hai dịch vụ AWS cho cổng nội bộ chịu ngừng bốn giờ và mất một giờ dữ liệu, dịch vụ vé theo mục tiêu trên và hệ thống thanh toán cần trở lại dưới một phút mà không mất giao dịch."],
    ["Run the timing model and explain which target fails when routing takes six minutes. Add one test for accidental deletion and one for a missing encryption key.", "Chạy mô hình thời gian, giải thích mục tiêu nào trượt khi chuyển tuyến mất sáu phút. Thêm phép thử xoá nhầm và thiếu khoá mã hoá."],
  ],
  giai: [
    chay(`for (const route of [2, 6]) {
  const outage = 2 + 3 + 5 + route + 1;
  const gap = 4;
  console.log("outage", outage, outage <= 15, "data", gap, gap < 5);
}`, `outage 13 true data 4 true
outage 17 false data 4 true`),
    p("For the portal, try AWS Backup and CloudFormation with a copy schedule proven to fit the data target. For tickets, test a replica and an ECS service that can start in time. The slower routing case misses the time target even though the recovered data is identical.",
      "Với cổng nội bộ, đội thử AWS Backup và CloudFormation cùng lịch sao chép đã chứng minh đạt mục tiêu dữ liệu. Với vé, đội thử bản sao và dịch vụ ECS khởi động kịp. Trường hợp chuyển tuyến chậm trượt mục tiêu thời gian dù dữ liệu phục hồi giống nhau."),
    p("For payments, investigate active/active routing with Route 53 and a strongly consistent multi-region data store where supported. Verify the entire transaction path, including retries and the external payment provider. A database choice alone cannot guarantee the outcome.",
      "Với thanh toán, đội khảo sát định tuyến song song bằng Route 53 và kho dữ liệu đa vùng nhất quán mạnh nơi được hỗ trợ. Bạn xác minh cả đường giao dịch, gồm thử lại và nhà cung cấp thanh toán ngoài. Chỉ chọn cơ sở dữ liệu chưa bảo đảm kết quả."),
  ],
  tuKiem: [
    [["Does Multi-AZ cover a regional outage?", "Multi-AZ bao phủ sự cố cả vùng không?"],
      ["The zones share a region. A regional recovery plan needs an independent destination.", "Các vùng khả dụng cùng thuộc một vùng AWS. Kế hoạch phục hồi cả vùng cần đích độc lập."]],
    [["How does warm standby differ from pilot light?", "Warm standby khác pilot light thế nào?"],
      ["The smaller application is already running in warm standby. Pilot light requires an application startup step.", "Ứng dụng thu nhỏ đã chạy trong warm standby. Pilot light cần bước bật ứng dụng."]],
    [["Does replication protect against deletion?", "Sao chép có bảo vệ khi xoá nhầm không?"],
      ["A valid deletion can propagate to replicas. Restore an independent point from before the mistake.", "Lệnh xoá hợp lệ có thể lan tới bản sao. Đội phục hồi điểm độc lập trước lúc xoá."]],
    [["Why test key availability?", "Vì sao thử khả năng dùng khoá?"],
      ["An encrypted backup can be intact and unreadable. The recovery role needs a usable key in the recovery context.", "Bản sao mã hoá có thể nguyên vẹn mà không đọc được. Vai trò phục hồi cần khoá dùng được trong môi trường khôi phục."]],
  ],
  phongVan: [
    [["How would you justify a more expensive standby?", "Em giải thích việc tăng chi phí dự phòng thế nào?"],
      ["“I’d show the last drill timeline. If starting the application takes longer than the business can wait, I’d price a small running service and measure the improvement under load.”", "“Em đưa dòng thời gian lần diễn tập trước. Nếu bật ứng dụng lâu hơn mức nghiệp vụ chịu được, em tính phí bản nhỏ chạy sẵn rồi đo cải thiện khi có tải.”"]],
    [["What would you tell the manager at 02:00?", "Em báo gì cho trưởng ca lúc 02:00?"],
      ["“I’d give the latest verified recovery point and explain which checks are still running. I’d update the estimate after the first booking succeeds and reconcile missing confirmations with support.”", "“Em báo mốc phục hồi mới nhất đã kiểm và bước nào còn đang chạy. Em cập nhật sau lượt đặt thành công đầu tiên rồi đối chiếu xác nhận thiếu với đội hỗ trợ.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-9-2-aws-backup", "Test whether a backup can actually be restored.", "Thử xem bản sao có thật sự khôi phục được không."),
  lien: [
    link("cloud-architecture", "cloudarch-7-1-rpo-rto", "Cloud Architecture · Recovery targets", "Cloud Architecture · Mục tiêu khôi phục"),
    link("van-hanh-he-thong-lon", "vhl-6-4-dien-tap-dr", "Large systems · Timed recovery drills", "Vận hành hệ thống lớn · Diễn tập có bấm giờ"),
  ],
});
