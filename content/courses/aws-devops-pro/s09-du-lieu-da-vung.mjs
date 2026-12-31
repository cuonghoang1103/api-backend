import { bai, h, p, loi, soDo, mau, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["At 20:00, LabFlow opens ticket sales. Traffic jumps tenfold in a minute and the primary region fails. The backup misses some recent payments, new servers take five minutes to start and a later scale-in interrupts active requests. You’ll work out which bookings need reconciliation, choose a write model and design a controlled way to add and remove machines.", "Lúc 20:00, LabFlow mở bán vé. Lưu lượng tăng gấp mười trong một phút rồi vùng chính hỏng. Vùng dự phòng thiếu vài khoản thanh toán mới, máy mới mất năm phút để bật và lần thu hẹp sau đó cắt ngang yêu cầu đang chạy. Bạn sẽ xác định lượt đặt cần đối soát, chọn cách ghi dữ liệu và thiết kế cách thêm bớt máy có kiểm soát."],
  noiDung: [
    h("The missing orders", "Những đơn hàng còn thiếu"),
    p("Imagine one shop sending a photograph of each new order to another shop. The delay before the copy is usable is replication lag. With asynchronous replication, the first shop can confirm a sale before the second receives it. A failure during that interval puts the confirmed order at risk.",
      "Hình dung một cửa hàng gửi ảnh từng đơn mới tới cửa hàng khác. Khoảng chờ tới lúc dùng được bản sao gọi là độ trễ sao chép (replication lag). Với sao chép bất đồng bộ, cửa hàng đầu có thể xác nhận bán trước khi bên kia nhận được. Sự cố trong khoảng ấy đặt đơn đã xác nhận vào rủi ro."),
    p("The recovery point objective (RPO) is the business limit on acceptable loss. A lag metric is an observation, and an old sample can miss a spike just before failure. Alert on sustained lag and missing samples in CloudWatch. After recovery, compare the surviving records with payment confirmations and application logs.",
      "Mục tiêu điểm khôi phục (RPO) là giới hạn mất dữ liệu nghiệp vụ chấp nhận. Chỉ số độ trễ là quan sát, mẫu cũ có thể bỏ sót đợt tăng ngay trước sự cố. Đội cảnh báo độ trễ kéo dài và mẫu bị thiếu trong CloudWatch. Sau phục hồi, bạn so bản ghi còn lại với xác nhận thanh toán và nhật ký ứng dụng."),
    h("One writer in Aurora", "Một nơi ghi với Aurora"),
    p("Aurora Global Database replicates changes across regions at the storage layer. The primary region accepts writes and secondary clusters serve reads. An application near a secondary can send writes directly to the primary writer. Where supported, write forwarding lets it send eligible statements through the secondary for execution at the primary.",
      "Aurora Global Database sao chép thay đổi giữa vùng ở tầng lưu trữ. Vùng chính nhận ghi và cụm phụ phục vụ đọc. Ứng dụng gần cụm phụ có thể gửi lệnh ghi thẳng tới máy ghi chính. Khi được hỗ trợ, chuyển tiếp ghi (write forwarding) cho phép gửi câu lệnh phù hợp qua cụm phụ để thực thi ở vùng chính."),
    p("A customer books a seat and immediately refreshes the page. The local replica may still show the seat as available. Check the read consistency settings for the engine and operation. Waiting for a replica to catch up can improve freshness at the cost of higher read latency.",
      "Khách đặt ghế rồi tải lại trang ngay. Bản sao cục bộ có thể vẫn hiện ghế trống. Bạn kiểm thiết lập nhất quán khi đọc theo hệ quản trị và thao tác. Chờ bản sao bắt kịp có thể giúp dữ liệu mới hơn nhưng tăng độ trễ đọc."),
    p("A planned switchover coordinates the change of primary after synchronization, targeting no data loss. An emergency failover can promote a secondary before all changes arrive. Prefer the managed procedure when available and check the new writer before reopening bookings. A manual separation can leave independent clusters that require careful reconciliation.",
      "Chuyển có kế hoạch (switchover) phối hợp đổi vùng chính sau đồng bộ với mục tiêu không mất dữ liệu. Chuyển khẩn cấp (failover) có thể nâng cụm phụ trước khi mọi thay đổi tới nơi. Đội ưu tiên quy trình được quản lý khi có và kiểm máy ghi mới trước khi mở đặt chỗ. Tách thủ công có thể tạo các cụm độc lập cần đối soát kỹ."),
    soDo(`W[Primary writer] --> S[Secondary replica]
  S --> P[Promote and verify]
  P --> A[Reconnect applications]
  A --> R[Reconcile payments]`,
      `W[Máy ghi chính] --> S[Bản sao phụ]
  S --> P[Nâng cấp và xác minh]
  P --> A[Nối lại ứng dụng]
  A --> R[Đối soát thanh toán]`),
    p("When the old region returns, prevent clients from writing to a stale endpoint. Verify connection pools, background workers and scheduled jobs as well as the public API. A worker with an old connection can continue processing orders long after the web tier has moved.",
      "Khi vùng cũ trở lại, đội ngăn máy khách ghi vào điểm cuối cũ. Bạn kiểm nhóm kết nối, tiến trình nền và tác vụ theo lịch cùng API công khai. Tiến trình còn kết nối cũ có thể tiếp tục xử lý đơn rất lâu sau khi tầng web chuyển đi."),
    h("What happens to the last seat?", "Chuyện gì xảy ra với ghế cuối?"),
    p("DynamoDB global tables allow local writes in multiple regions. In multi-Region eventual consistency (MREC), updates replicate asynchronously. Two sellers can both see one remaining seat and each successfully reserve it locally. A conditional write that checks availability in one region cannot coordinate those two decisions across regions.",
      "DynamoDB global tables cho phép ghi cục bộ ở nhiều vùng. Với nhất quán sau cùng đa vùng (MREC), cập nhật được sao chép bất đồng bộ. Hai bên bán cùng thấy còn một ghế và mỗi bên đều đặt thành công tại chỗ. Lệnh ghi có điều kiện kiểm ghế trống ở một vùng không thể phối hợp hai quyết định qua vùng."),
    loi("The team stores one counter per seat and assumes replication will combine the decrements. Under last writer wins, one conflicting item version wins and the other disappears. Both customers may already have confirmation emails. A local transaction alone cannot enforce this cross-region rule in MREC.",
      "Đội lưu một bộ đếm cho mỗi ghế và tưởng sao chép sẽ cộng dồn các lượt trừ. Theo luật lần ghi cuối thắng (last writer wins), một phiên bản thắng và bản kia biến mất. Cả hai khách có thể đã nhận thư xác nhận. Giao dịch cục bộ đơn lẻ không bảo đảm luật xuyên vùng này trong MREC."),
    p("One option is to assign each seat to one writing region and route all reservations for it there. Separate immutable order records help reconciliation, but the allocation decision still needs coordination. If the application needs relational joins and transactions across several tables, a single Aurora writer may fit the model better.",
      "Một cách là giao từng ghế cho một vùng ghi rồi đưa mọi yêu cầu giữ ghế tới đó. Bản ghi đơn riêng chỉ thêm mới giúp đối soát, nhưng quyết định cấp ghế vẫn cần phối hợp. Nếu ứng dụng cần phép nối và giao dịch qua nhiều bảng, một máy ghi Aurora có thể phù hợp hơn."),
    p("Multi-Region strong consistency (MRSC) is a different DynamoDB mode. It coordinates writes across regions and targets zero data loss for acknowledged writes within its supported failure model. Expect additional write latency and check regional availability, topology and feature restrictions. Handle conflicting requests and retries explicitly, including duplicate payment attempts.",
      "Nhất quán mạnh đa vùng (MRSC) là chế độ khác của DynamoDB. Nó phối hợp ghi giữa các vùng và hướng tới không mất lệnh ghi đã xác nhận trong mô hình lỗi được hỗ trợ. Đội tính thêm độ trễ ghi và kiểm vùng, cấu trúc triển khai cùng giới hạn tính năng. Bạn xử lý rõ yêu cầu xung đột và thử lại, kể cả thanh toán trùng."),
    h("Give a machine time to finish", "Cho máy thời gian làm xong"),
    p("Before creating extra instances or replicas, budget for compute, storage and replication. After a test, remove temporary groups and pools, check attached volumes and retire unused replicas through the approved recovery procedure. The following JSON fragments are for reading only.",
      "Trước khi tạo thêm máy hoặc bản sao, đội tính phí máy, lưu trữ và sao chép. Sau phép thử, đội dọn nhóm và bể tạm, kiểm ổ đĩa gắn kèm rồi ngừng bản sao thừa theo quy trình phục hồi đã duyệt. Các đoạn JSON sau chỉ để đọc hiểu."),
    p("A lifecycle hook pauses an Auto Scaling transition. At launch, Pending:Wait gives initialization time before serving traffic. At termination, Terminating:Wait gives the application time to drain, meaning it stops accepting new work and finishes work already accepted. Coordinate this with load balancer deregistration and background jobs.",
      "Điểm chờ vòng đời (lifecycle hook) tạm dừng chuyển trạng thái Auto Scaling. Khi bật máy, Pending:Wait dành thời gian khởi tạo trước khi nhận khách. Khi rút máy, Terminating:Wait cho ứng dụng ngừng nhận việc mới và làm xong việc đã nhận (drain). Đội phối hợp với việc gỡ máy khỏi bộ cân bằng tải và tác vụ nền."),
    mau("json", `{"AutoScalingGroupName":"LabBooking",
 "LifecycleHookName":"Drain",
 "LifecycleTransition":"autoscaling:EC2_INSTANCE_TERMINATING",
 "HeartbeatTimeout":300,"DefaultResult":"CONTINUE"}`),
    p("The first two fields identify the group and hook. The transition selects termination. The timeout gives the worker five minutes between heartbeats in this example. If the worker fails to finish, the default lets termination proceed. That choice can interrupt unfinished work, so persist progress outside the machine.",
      "Hai trường đầu xác định nhóm và điểm chờ. Trường chuyển trạng thái chọn lúc rút máy. Thời hạn cho tiến trình năm phút giữa các tín hiệu duy trì trong ví dụ này. Nếu tiến trình không hoàn tất, kết quả mặc định cho phép tiếp tục rút máy. Lựa chọn đó có thể cắt việc dang dở nên đội lưu tiến độ bên ngoài máy."),
    p("EventBridge can trigger a Lambda function or an automation workflow on the lifecycle event. The worker can send a heartbeat with RecordLifecycleActionHeartbeat while making progress. After draining and exporting logs, it calls CompleteLifecycleAction with CONTINUE. Track timeouts and make repeated delivery safe.",
      "EventBridge có thể kích hoạt Lambda hoặc luồng tự động khi có sự kiện vòng đời. Tiến trình gửi tín hiệu duy trì bằng RecordLifecycleActionHeartbeat trong lúc xử lý. Sau khi rút kết nối và chuyển nhật ký, nó gọi CompleteLifecycleAction với CONTINUE. Đội theo dõi hết hạn và bảo đảm xử lý lặp an toàn."),
    h("Preparing capacity before the sale", "Chuẩn bị máy trước đợt bán"),
    p("A warm pool holds initialized instances ready for scaling. Stopped instances retain storage and need to restart. Running instances consume compute while waiting. Hibernated instances save memory to disk when supported. Measure the time to a successful request for each option, including application initialization.",
      "Bể máy chờ (warm pool) giữ máy đã khởi tạo để tăng quy mô. Máy Stopped giữ ổ đĩa và cần bật lại. Máy Running dùng tài nguyên tính toán lúc chờ. Máy Hibernated lưu bộ nhớ xuống đĩa khi được hỗ trợ. Bạn đo tới yêu cầu thành công với từng lựa chọn, tính cả khởi tạo ứng dụng."),
    mau("json", `{"AutoScalingGroupName":"LabBooking","PoolState":"Stopped",
 "MinSize":2,"MaxGroupPreparedCapacity":6,
 "InstanceReusePolicy":{"ReuseOnScaleIn":true}}`),
    p("The group keeps a stopped pool with a minimum of two. Prepared capacity is a sizing target that includes active capacity. With four active instances, the example targets two waiting instances. The minimum can keep extra instances even as active capacity grows. Reuse allows eligible machines to return to the pool.",
      "Nhóm giữ bể máy đã tắt với mức tối thiểu hai máy. Năng lực chuẩn bị là mục tiêu tính cả máy hoạt động. Với bốn máy hoạt động, ví dụ nhắm tới hai máy chờ. Mức tối thiểu có thể giữ thêm máy khi số máy hoạt động tăng. Chế độ tái sử dụng cho máy đủ điều kiện quay lại bể."),
    p("During a load test, record the time when the group requests more capacity, when the instance enters service and when the first booking succeeds. If the last two timestamps differ by several minutes, investigate readiness checks and application startup before buying more standby capacity.",
      "Khi thử tải, đội ghi lúc nhóm yêu cầu tăng máy, lúc máy vào phục vụ và lúc lượt đặt đầu tiên thành công. Nếu hai mốc cuối cách nhau vài phút, bạn điều tra bước kiểm sẵn sàng và khởi động ứng dụng trước khi mua thêm năng lực chờ."),
    p("For the sale, estimate demand before opening the queue. If each ready instance handles fifty requests per second and the expected peak is four hundred, eight instances cover that estimate before allowing any margin. A two-instance pool cannot cover the whole increase from four active machines.",
      "Trước khi mở hàng đợi bán vé, đội ước tính nhu cầu. Nếu mỗi máy sẵn sàng xử lý năm mươi yêu cầu mỗi giây và đỉnh dự kiến là bốn trăm, tám máy đủ theo ước tính trước khi tính phần dư. Bể hai máy không đủ cho cả mức tăng từ bốn máy đang chạy."),
  ],
  may: true, phut: 30,
  viec: [
    ["Choose a write model for the last seat. Run the script and explain the gap between confirmed orders and surviving records. Draft a drain procedure with a timeout and a retry plan.", "Chọn mô hình ghi cho ghế cuối. Chạy mã và giải thích khoảng cách giữa đơn đã xác nhận và bản ghi còn lại. Soạn quy trình rút máy có hạn chờ và kế hoạch thử lại."],
    ["Calculate the waiting capacity for four and six active machines. List what to clean before reuse and what to verify on return to service.", "Tính số máy chờ khi có bốn và sáu máy hoạt động. Liệt kê thứ cần dọn trước khi dùng lại và thứ cần xác minh khi phục vụ trở lại."],
  ],
  giai: [
    chay(`const confirmed = [1, 2, 3];
const recovered = [1, 2];
console.log("reconcile", confirmed.filter(id => !recovered.includes(id)));
for (const active of [4, 6]) {
  console.log("active", active, "waiting", Math.max(2, 6 - active));
}`, `reconcile [ 3 ]
active 4 waiting 2
active 6 waiting 2`),
    p("Order three needs reconciliation with the payment provider. For a single writer, reserve the seat using a conditional update and handle retries with a stable booking identifier. The sample pool retains two waiting machines in both cases. At six active machines the minimum takes precedence over the prepared capacity target.",
      "Đơn thứ ba cần đối soát với bên thanh toán. Với một nơi ghi, đội giữ ghế bằng cập nhật có điều kiện và xử lý thử lại bằng mã đặt chỗ ổn định. Bể mẫu giữ hai máy chờ trong cả hai trường hợp. Khi sáu máy hoạt động, mức tối thiểu được ưu tiên hơn mục tiêu chuẩn bị."),
    p("Stop new work, finish or checkpoint pending tasks, export logs and signal completion. Clear temporary files and refresh configuration on reuse. A launch hook can run again when an instance leaves the pool, so make initialization repeatable and check readiness each time.",
      "Đội ngừng nhận việc mới, hoàn thành hoặc lưu mốc việc đang chờ, chuyển log rồi báo hoàn tất. Bạn dọn tệp tạm và làm mới cấu hình khi dùng lại. Điểm chờ bật máy có thể chạy lại khi máy rời bể nên đội cho phép khởi tạo lặp an toàn và kiểm sẵn sàng mỗi lần."),
  ],
  tuKiem: [
    [["Why can emergency promotion lose writes?", "Vì sao nâng khẩn cấp có thể mất ghi?"],
      ["The secondary may still be catching up. Compare confirmed transactions with recovered data before retrying.", "Bản phụ có thể còn đang bắt kịp. Bạn đối chiếu giao dịch xác nhận với dữ liệu phục hồi trước khi thử lại."]],
    [["Does write forwarding create another writer?", "Chuyển tiếp ghi tạo thêm máy ghi không?"],
      ["The primary still executes the forwarded write. Its availability remains essential.", "Vùng chính vẫn thực hiện lệnh chuyển tiếp. Khả năng hoạt động của nó vẫn thiết yếu."]],
    [["Why does a machine wait during termination?", "Vì sao máy chờ khi rút?"],
      ["The hook pauses the transition until completion or timeout. Check worker errors and heartbeat history.", "Điểm chờ giữ chuyển trạng thái tới khi hoàn tất hoặc hết hạn. Bạn kiểm lỗi tiến trình và lịch sử tín hiệu duy trì."]],
    [["Can the pool absorb any traffic spike?", "Bể chờ chịu được mọi đợt tăng tải không?"],
      ["The pool has finite capacity. Once depleted, additional instances may need full initialization.", "Bể có sức chứa hữu hạn. Khi hết máy chờ, máy bổ sung có thể cần khởi tạo từ đầu."]],
  ],
  phongVan: [
    [["How would you investigate intermittent errors during scale-in?", "Em điều tra lỗi rải rác lúc thu hẹp thế nào?"],
      ["“I’d compare termination events with failed requests and the load balancer’s drain time. If the worker signals completion too early, I’d wait for active requests and persist unfinished jobs before continuing.”", "“Em so sự kiện rút máy với yêu cầu lỗi và thời gian thoát kết nối của bộ cân bằng tải. Nếu tiến trình báo xong quá sớm, em chờ yêu cầu đang chạy và lưu việc dở trước khi tiếp tục.”"]],
    [["How do you secure standby machines?", "Em bảo vệ máy chờ thế nào?"],
      ["“I’d require IMDSv2, scope the instance role and fetch secrets at runtime. I’d check the same encryption, firewall and audit rules across regions, including machines waiting in the pool.”", "“Em bắt buộc IMDSv2, giới hạn vai trò máy và lấy bí mật lúc chạy. Em kiểm cùng chuẩn mã hoá, tường lửa và kiểm toán ở mọi vùng, kể cả máy trong bể chờ.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-10-1-eks-dung-cum", "Move from operating instances to building an EKS cluster.", "Chuyển từ vận hành máy sang dựng cụm EKS."),
  lien: [
    link("cloud-architecture", "cloudarch-7-4-active-active", "Cloud Architecture · Active/active", "Cloud Architecture · Ghi đa vùng"),
    link("aws-devops-pro", "adp-6-1-eventbridge-van-hanh", "EventBridge · Operations events", "EventBridge · Sự kiện vận hành"),
  ],
});
