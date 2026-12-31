import { bai, h, p, loi, soDo, mau, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["At 20:00, LabFlow opens ticket sales. Traffic jumps tenfold in a minute and the primary region fails. The backup misses some recent payments, new servers take five minutes to start and a later scale-in interrupts active requests. You’ll work out which bookings need reconciliation, choose a write model and design a controlled way to add and remove machines.", "Lúc 20:00, LabFlow mở bán vé. Lưu lượng tăng gấp mười trong một phút rồi vùng chính hỏng. Vùng dự phòng thiếu vài khoản thanh toán mới, máy mới mất năm phút để bật và lần thu hẹp sau đó cắt ngang yêu cầu đang chạy. Bạn sẽ xác định lượt đặt cần đối soát, chọn cách ghi dữ liệu và thiết kế cách thêm bớt máy có kiểm soát."],
  noiDung: [
    h("The missing orders", "Những đơn hàng còn thiếu"),
    p("Imagine one shop sending a photograph of each new order to another shop. The delay before the copy is usable is replication lag. With asynchronous replication, the first shop can confirm a sale before the second receives it. A failure during that interval puts the confirmed order at risk.",
      "Hình dung một cửa hàng gửi ảnh từng đơn mới tới cửa hàng khác. Khoảng chờ tới lúc dùng được bản sao gọi là độ trễ sao chép (replication lag). Với sao chép bất đồng bộ, cửa hàng đầu có thể xác nhận bán trước khi bên kia nhận được. Sự cố trong khoảng ấy đặt đơn đã xác nhận vào rủi ro."),
    p("If a payment disappeared, how do you know whether LabFlow met its recovery point objective (RPO)? The objective is the limit the business agreed to, while a lag reading tells you what the system observed at one instant. A quiet sample can miss a spike just before failure, so LabFlow alerts on sustained lag and missing samples in CloudWatch. After recovery, the team compares surviving records with payment confirmations and application logs.",
      "Nếu một khoản thanh toán biến mất, làm sao biết LabFlow đạt mục tiêu điểm khôi phục (RPO) hay chưa? Mục tiêu là giới hạn nghiệp vụ đã chốt, còn số đo độ trễ chỉ cho biết hệ thống thấy gì tại một thời điểm. Mẫu lúc ít khách có thể bỏ sót đợt tăng ngay trước sự cố, nên LabFlow cảnh báo độ trễ kéo dài và mẫu bị thiếu trong CloudWatch. Sau phục hồi, đội đối chiếu bản ghi còn lại với xác nhận thanh toán và nhật ký ứng dụng."),
    h("One writer in Aurora", "Một nơi ghi với Aurora"),
    p("Aurora Global Database copies changes between regions at the storage layer. The primary region accepts writes and secondary clusters serve reads. A customer in the secondary region can send a booking directly to the primary writer. Where supported, write forwarding lets the application submit eligible statements through the secondary, which forwards them to the primary for execution.",
      "Aurora Global Database chép thay đổi giữa các vùng ở tầng lưu trữ. Vùng chính nhận ghi, còn các cụm phụ phục vụ đọc. Khách ở vùng phụ có thể gửi lượt đặt thẳng tới máy ghi chính. Khi có hỗ trợ chuyển tiếp ghi (write forwarding), ứng dụng gửi câu lệnh được hỗ trợ qua cụm phụ để nơi đó chuyển về vùng chính thực thi."),
    p("A customer books a seat and immediately refreshes the page. The local replica may still show the seat as available. Check the read consistency settings for the engine and operation. Waiting for a replica to catch up can improve freshness at the cost of higher read latency.",
      "Khách đặt ghế rồi tải lại trang ngay. Bản sao cục bộ có thể vẫn hiện ghế trống. Bạn kiểm thiết lập nhất quán khi đọc theo hệ quản trị và thao tác. Chờ bản sao bắt kịp có thể giúp dữ liệu mới hơn nhưng tăng độ trễ đọc."),
    p("When LabFlow schedules maintenance, a planned switchover waits for synchronization before changing the primary, aiming for no data loss. During an emergency, failover can promote a secondary while changes are still in transit. The team prefers the managed procedure when available because manually separating a cluster can leave two independent copies that must be reconciled.",
      "Khi LabFlow lên lịch bảo trì, lần chuyển có kế hoạch (switchover) đợi đồng bộ xong rồi đổi vùng chính để tránh mất dữ liệu. Khi có sự cố, chuyển khẩn cấp (failover) có thể nâng cụm phụ lúc thay đổi còn đang trên đường truyền. Đội ưu tiên quy trình có dịch vụ quản lý khi dùng được, vì tách cụm thủ công có thể để lại hai bản độc lập cần đối soát."),
    soDo(`W[Primary writer] --> S[Secondary replica]
  S --> P[Promote and verify]
  P --> A[Reconnect applications]
  A --> R[Reconcile payments]`,
      `W[Máy ghi chính] --> S[Bản sao phụ]
  S --> P[Nâng cấp và xác minh]
  P --> A[Nối lại ứng dụng]
  A --> R[Đối soát thanh toán]`),
    p("How does the application find the new writer? Aurora’s global writer endpoint keeps the same name when the primary changes. LabFlow uses that name and keeps the application’s DNS cache near five seconds to reduce the chance of reaching the old cluster. Aurora tries to fence off writes there but cannot guarantee success, so check existing connections, workers and scheduled jobs before reopening sales.",
      "Ứng dụng tìm máy ghi mới thế nào? Điểm cuối ghi toàn cục (global writer endpoint) của Aurora giữ nguyên tên khi đổi vùng chính. LabFlow dùng tên ấy và hạ thời gian lưu DNS của ứng dụng xuống khoảng năm giây để giảm nguy cơ gọi vào cụm cũ. Aurora cố chặn ghi ở đó nhưng không bảo đảm thành công, nên đội kiểm kết nối đang mở, tiến trình nền và tác vụ theo lịch trước khi bán lại."),
    h("What happens to the last seat?", "Chuyện gì xảy ra với ghế cuối?"),
    p("Suppose both regions take bookings locally through DynamoDB global tables. With multi-Region eventual consistency (MREC), changes travel asynchronously. Two sellers can each see one seat left and reserve it locally before the other update arrives. Both conditional writes can succeed because each checks availability in its own region.",
      "Giả sử hai vùng đều nhận đặt vé tại chỗ qua DynamoDB global tables. Với nhất quán sau cùng đa vùng (MREC), thay đổi được chép bất đồng bộ. Hai bên bán có thể cùng thấy còn một ghế rồi giữ ngay tại chỗ trước khi cập nhật bên kia tới. Cả hai lệnh ghi có điều kiện đều có thể thành công vì mỗi lệnh kiểm ghế trống ở vùng của mình."),
    loi("The team stores one counter per seat and assumes replication will combine the decrements. Under last writer wins, one conflicting item version wins and the other disappears. Both customers may already have confirmation emails. A local transaction alone cannot enforce this cross-region rule in MREC.",
      "Đội lưu một bộ đếm cho mỗi ghế và tưởng sao chép sẽ cộng dồn các lượt trừ. Theo luật lần ghi cuối thắng (last writer wins), một phiên bản thắng và bản kia biến mất. Cả hai khách có thể đã nhận thư xác nhận. Giao dịch cục bộ đơn lẻ không bảo đảm luật xuyên vùng này trong MREC."),
    p("LabFlow could assign each seat to one writing region and send all requests for that seat there. Separate order records would then help the team reconcile payments. If the application needs relational joins and transactions across tables, a single Aurora writer may suit it. For SQL transactions with writes in multiple regions, the team can also evaluate Aurora DSQL.",
      "LabFlow có thể giao mỗi ghế cho một vùng ghi rồi đưa mọi yêu cầu giữ ghế tới nơi ấy. Bản ghi đơn riêng giúp đội đối soát thanh toán. Nếu ứng dụng cần phép nối và giao dịch qua nhiều bảng, một máy ghi Aurora có thể đáp ứng. Khi cần giao dịch SQL và ghi ở nhiều vùng, đội còn có thể xem xét Aurora DSQL."),
    p("With multi-Region strong consistency (MRSC), DynamoDB coordinates writes across regions and targets zero loss of acknowledged writes within the supported failure model. That coordination adds latency. When two regions try to update the same item at once, a caller can receive ReplicatedWriteConflictException and must decide whether a retry is safe.",
      "Với nhất quán mạnh đa vùng (MRSC), DynamoDB phối hợp ghi giữa các vùng để hướng tới không mất lệnh ghi đã xác nhận trong mô hình lỗi được hỗ trợ. Việc phối hợp làm tăng độ trễ. Khi hai vùng cùng sửa một mục, một bên có thể nhận ReplicatedWriteConflictException và phải quyết định thử lại có an toàn không."),
    p("MRSC requires exactly three regions, either three replicas or two replicas and a witness that participates in coordination. You cannot convert directly from MREC. MRSC does not support TransactWriteItems, item expiry through TTL or local secondary indexes. Reads are still eventually consistent unless the caller requests ConsistentRead, so a checkout that depends on the latest value must ask for it explicitly.",
      "MRSC cần đúng ba vùng, gồm ba bản sao hoặc hai bản sao và một bên chứng kiến (witness) tham gia phối hợp. Bạn không thể đổi thẳng từ MREC sang. MRSC không hỗ trợ TransactWriteItems, tự hết hạn mục bằng TTL hay chỉ mục phụ cục bộ. Lượt đọc vẫn nhất quán sau cùng nếu không đặt ConsistentRead, nên bước thanh toán cần giá trị mới nhất phải yêu cầu rõ."),
    h("Give a machine time to finish", "Cho máy thời gian làm xong"),
    p("Before creating extra instances or replicas, budget for compute, storage and replication. After a test, remove temporary groups and pools, check attached volumes and retire unused replicas through the approved recovery procedure. The following JSON fragments are for reading only.",
      "Trước khi tạo thêm máy hoặc bản sao, đội tính phí máy, lưu trữ và sao chép. Sau phép thử, đội dọn nhóm và bể tạm, kiểm ổ đĩa gắn kèm rồi ngừng bản sao thừa theo quy trình phục hồi đã duyệt. Các đoạn JSON sau chỉ để đọc hiểu."),
    p("Think of a cashier finishing a shift. The cashier stops taking new customers and finishes the current sale before closing the register. A lifecycle hook gives Auto Scaling a similar pause. Pending:Wait gives a new instance time to initialize, while Terminating:Wait lets the application drain existing requests in coordination with load balancer deregistration and background work.",
      "Bạn hình dung thu ngân sắp hết ca. Người đó ngừng nhận khách mới rồi thanh toán nốt cho khách đang đứng trước quầy mới tắt máy. Điểm chờ vòng đời (lifecycle hook) cho Auto Scaling khoảng dừng tương tự. Pending:Wait dành thời gian khởi tạo máy mới, còn Terminating:Wait cho ứng dụng xử lý nốt yêu cầu đang chạy khi đội gỡ máy khỏi bộ cân bằng tải và hoàn tất việc nền."),
    mau("json", `{"AutoScalingGroupName":"LabBooking",
 "LifecycleHookName":"Drain",
 "LifecycleTransition":"autoscaling:EC2_INSTANCE_TERMINATING",
 "HeartbeatTimeout":300,"DefaultResult":"CONTINUE"}`),
    p("The first two lines identify the LabBooking group and its Drain hook. LifecycleTransition selects termination, and HeartbeatTimeout gives the worker 300 seconds between signals. If it times out, DefaultResult tells Auto Scaling to continue. The application needs to save progress elsewhere because an unfinished booking may otherwise disappear with the machine.",
      "Hai dòng đầu xác định nhóm LabBooking và điểm chờ Drain. LifecycleTransition chọn lúc rút máy, còn HeartbeatTimeout cho tiến trình 300 giây giữa hai tín hiệu. Nếu hết giờ, DefaultResult bảo Auto Scaling tiếp tục. Ứng dụng cần lưu tiến độ ở nơi khác vì lượt đặt chưa xong có thể biến mất cùng máy."),
    p("Would changing the result to ABANDON save the machine? During termination, both CONTINUE and ABANDON allow termination, but ABANDON skips remaining hooks. To retain a machine when draining fails, configure an instance lifecycle policy for TerminateHookAbandon. A retained machine still incurs charges, so assign someone to investigate and release it.",
      "Đổi kết quả thành ABANDON có giữ được máy không? Khi rút máy, cả CONTINUE lẫn ABANDON đều cho tắt, nhưng ABANDON bỏ qua các điểm chờ còn lại. Muốn giữ máy khi thoát êm thất bại, đội cấu hình chính sách vòng đời máy (instance lifecycle policy) cho TerminateHookAbandon. Máy giữ lại vẫn tính tiền nên cần giao người điều tra và giải phóng máy."),
    p("When the instance enters the wait state, EventBridge can trigger Lambda or an automation workflow. The worker sends RecordLifecycleActionHeartbeat while it is making progress. Once the last request finishes and the logs are safely elsewhere, the worker calls CompleteLifecycleAction with CONTINUE so the group can finish removing the machine.",
      "Khi máy vào trạng thái chờ, EventBridge có thể kích hoạt Lambda hoặc luồng tự động. Tiến trình gửi RecordLifecycleActionHeartbeat trong lúc xử lý. Khi yêu cầu cuối đã xong và nhật ký đã chuyển đi an toàn, tiến trình gọi CompleteLifecycleAction với CONTINUE để nhóm rút máy."),
    p("The default heartbeat timeout is one hour. Even with repeated signals, the total wait is capped at the smaller of 48 hours and 100 times the heartbeat timeout. With 300 seconds in this example, that means 30,000 seconds, or about eight hours and twenty minutes.",
      "Thời hạn tín hiệu mặc định là một giờ. Dù gửi tín hiệu liên tục, tổng thời gian chờ tối đa là số nhỏ hơn giữa 48 giờ và 100 lần thời hạn tín hiệu. Với 300 giây trong ví dụ, trần là 30.000 giây, tức khoảng tám giờ hai mươi phút."),
    h("Preparing capacity before the sale", "Chuẩn bị máy trước đợt bán"),
    p("If the sale starts at 20:00, waiting until then to install dependencies costs the team five minutes. A warm pool keeps initialized machines ready ahead of time. Stopped machines retain storage and need a restart, while Running machines consume compute as they wait. Where supported, Hibernated saves memory to disk so the application can resume without rebuilding all its in-memory state.",
      "Nếu đợt bán bắt đầu lúc 20:00 mà đội mới cài thư viện thì mất thêm năm phút. Bể máy chờ (warm pool) giữ sẵn máy đã khởi tạo. Máy Stopped giữ ổ đĩa rồi cần bật lại, còn máy Running dùng tài nguyên tính toán suốt lúc chờ. Khi được hỗ trợ, Hibernated lưu bộ nhớ xuống đĩa để ứng dụng tiếp tục mà khỏi dựng lại toàn bộ trạng thái trong bộ nhớ."),
    mau("json", `{"AutoScalingGroupName":"LabBooking","PoolState":"Stopped",
 "MinSize":2,"MaxGroupPreparedCapacity":6,
 "InstanceReusePolicy":{"ReuseOnScaleIn":true}}`),
    p("The first line selects a stopped pool for LabBooking. MinSize keeps at least two machines waiting, while MaxGroupPreparedCapacity sets a target of six including active machines. With four serving customers, that leaves two waiting. The final line allows eligible instances to return to the pool after scale-in, so the team needs a cleanup step before reuse.",
      "Dòng đầu chọn bể máy đã tắt cho LabBooking. MinSize giữ ít nhất hai máy chờ, còn MaxGroupPreparedCapacity đặt mục tiêu sáu máy tính cả máy đang hoạt động. Khi bốn máy phục vụ khách thì còn hai máy chờ. Dòng cuối cho máy đủ điều kiện quay lại bể khi thu hẹp, nên đội cần dọn trước khi dùng lại."),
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
    p("The script finds order three in the confirmations but not in the recovered database. LabFlow checks with the payment provider before retrying. With a single writer, a conditional update can reserve the seat and a stable booking identifier can keep retries from creating duplicate orders. At six active machines, the pool still keeps two waiting because the minimum takes precedence over the sizing target.",
      "Mã tìm thấy đơn thứ ba trong xác nhận nhưng không có trong cơ sở dữ liệu phục hồi. LabFlow kiểm với bên thanh toán trước khi thử lại. Với một nơi ghi, cập nhật có điều kiện có thể giữ ghế, còn mã đặt chỗ ổn định giúp lần thử lại khỏi tạo đơn trùng. Khi sáu máy hoạt động, bể vẫn giữ hai máy chờ vì mức tối thiểu được ưu tiên hơn mục tiêu chuẩn bị."),
    p("Stop new work, finish or checkpoint pending tasks, export logs and signal completion. Clear temporary files and refresh configuration on reuse. A launch hook can run again when an instance leaves the pool, so make initialization repeatable and check readiness each time.",
      "Đội ngừng nhận việc mới, hoàn thành hoặc lưu mốc việc đang chờ, chuyển log rồi báo hoàn tất. Bạn dọn tệp tạm và làm mới cấu hình khi dùng lại. Điểm chờ bật máy có thể chạy lại khi máy rời bể nên đội cho phép khởi tạo lặp an toàn và kiểm sẵn sàng mỗi lần."),
  ],
  tuKiem: [
    [["Why can emergency promotion lose writes?", "Vì sao nâng khẩn cấp có thể mất ghi?"],
      ["The secondary may still be catching up. Compare confirmed transactions with recovered data before retrying.", "Bản phụ có thể còn đang bắt kịp. Bạn đối chiếu giao dịch xác nhận với dữ liệu phục hồi trước khi thử lại."]],
    [["Does write forwarding create another writer?", "Chuyển tiếp ghi tạo thêm máy ghi không?"],
      ["The primary still executes the forwarded write. Its availability remains essential.", "Vùng chính vẫn thực hiện lệnh chuyển tiếp. Khả năng hoạt động của nó vẫn thiết yếu."]],
    [["Why does a machine wait during termination?", "Vì sao máy chờ khi rút?"],
      ["The hook gives the worker time to drain requests. If the worker never signals completion, check the heartbeat history and the configured timeout.", "Điểm chờ dành thời gian để tiến trình xử lý nốt yêu cầu. Nếu tiến trình không báo xong, bạn kiểm lịch sử tín hiệu duy trì và thời hạn đã đặt."]],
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
