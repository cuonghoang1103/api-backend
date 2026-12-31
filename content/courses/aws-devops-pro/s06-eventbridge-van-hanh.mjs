import { bai, p, h, loi, soDo, chay, link, mau } from './_chung.mjs';

export default bai({
  lead: ["A LabFlow engineer opens a security group during a deployment. A task stops a minute later, and a maintenance notice arrives for next weekend. You need to know which event calls for immediate investigation and which one belongs in the planning queue. You’ll write and test patterns that route each signal to the right team.","Kỹ sư LabFlow mở quyền trong nhóm bảo mật lúc triển khai. Một phút sau task dừng, rồi có thông báo bảo trì cuối tuần tới. Bạn cần biết sự kiện nào phải điều tra ngay và sự kiện nào đưa vào hàng đợi lập kế hoạch. Bạn sẽ viết và thử mẫu để đưa từng tín hiệu tới đúng đội."],
  noiDung: [
    h("From checking repeatedly to reacting",
      "Từ hỏi liên tục tới phản ứng theo sự kiện"),
    p("The previous chapter gave you a way to see what happened. Now imagine a fire control room that receives an alert when a warehouse door opens, a pump stops or the electricity provider schedules an outage. Checking every door and pump every minute would waste time and could miss a short-lived change. Each source can instead send an event describing what happened.",
      "Chương trước giúp bạn nhìn thấy chuyện đã xảy ra. Giờ hình dung phòng trực nhận báo khi cửa kho mở, máy bơm ngắt hoặc điện lực lên lịch cắt điện. Đi kiểm từng cửa và máy bơm mỗi phút vừa tốn thời gian vừa có thể bỏ lỡ thay đổi ngắn. Từng nguồn có thể gửi sự kiện mô tả chuyện vừa xảy ra."),
    p("Imagine that the LabFlow security team wants an email when somebody opens a firewall rule, while the operations team wants to know when a machine stops. Both teams can listen to the same <strong>event bus</strong> in Amazon EventBridge. Each writes a rule with a pattern describing what it wants to hear, and the bus sends matching events to the chosen target, such as an SNS topic or a Lambda function. If both rules match, both teams hear about it.",
      "Giả sử đội bảo mật LabFlow muốn nhận thư khi ai đó mở luật tường lửa, còn đội vận hành muốn biết lúc máy dừng. Hai đội có thể cùng nghe một <strong>tuyến sự kiện</strong> (event bus) trong Amazon EventBridge. Mỗi đội viết luật có mẫu mô tả chuyện mình quan tâm, rồi tuyến chuyển sự kiện khớp tới đích đã chọn như chủ đề SNS hoặc hàm Lambda. Nếu cả hai luật đều khớp thì cả hai đội đều nhận tin."),
    soDo("A[API call] --> D[Event bus]\n  B[State change] --> D\n  C[Health notice] --> D\n  D --> E[Matching rule] --> F[Target]",
      "A[Lời gọi API] --> D[Tuyến sự kiện]\n  B[Đổi trạng thái] --> D\n  C[Báo bảo trì] --> D\n  D --> E[Luật khớp] --> F[Đích]"),
    h("Reading the envelope",
      "Đọc lớp vỏ sự kiện"),
    p("Suppose the message says a machine stopped, but LabFlow has machines in three accounts. Start with <code>account</code> and <code>region</code> to locate it, then use <code>time</code> and <code>id</code> to find the same event in the receiving system. The other fields tell you what happened. Here is a JSON pattern for the security team’s question about an inbound rule.",
      "Giả sử tin báo có máy dừng, nhưng LabFlow có máy trong ba tài khoản. Bạn xem <code>account</code> và <code>region</code> trước để biết máy ở đâu, rồi dùng <code>time</code> và <code>id</code> tìm lại đúng sự kiện trong hệ thống nhận. Những trường còn lại cho biết chuyện gì đã xảy ra. Dưới đây là mẫu JSON trả lời câu hỏi của đội bảo mật về luật cho phép lưu lượng vào."),
    mau("json", "{\n  \"source\": [\n    \"aws.ec2\"\n  ],\n  \"detail-type\": [\n    \"AWS API Call via CloudTrail\"\n  ],\n  \"detail\": {\n    \"eventName\": [\n      \"AuthorizeSecurityGroupIngress\"\n    ]\n  }\n}"),
    p("The first line inside the braces selects EC2 as the <code>source</code>. EC2 also reports machine state changes, so the next line uses <code>detail-type</code> to keep only API calls recorded through CloudTrail. Inside <code>detail</code>, the <code>eventName</code> array names the operation that adds an inbound permission. Each array can hold alternatives, but the event must satisfy all three fields to reach the team.",
      "Dòng đầu trong ngoặc nhọn chọn EC2 làm nguồn qua <code>source</code>. EC2 còn báo cả lúc máy đổi trạng thái, nên dòng tiếp dùng <code>detail-type</code> để chỉ lấy lời gọi API ghi qua CloudTrail. Trong <code>detail</code>, mảng <code>eventName</code> ghi tên thao tác thêm quyền truy cập vào. Mỗi mảng có thể chứa nhiều lựa chọn, nhưng sự kiện phải khớp cả ba trường mới tới đội bảo mật."),
    h("Who asked for a change?",
      "Ai yêu cầu thay đổi?"),
    p("Does that message prove the door is open? CloudTrail records the administrative call as a <strong>management event</strong>, including who asked and what they requested. An engineer who lacks permission can make the same call and receive an error. Since the pattern ignores that error, the handler should inspect the current security group before deciding whether to change it.",
      "Nhận tin như vậy đã đủ kết luận cửa đang mở chưa? CloudTrail ghi lời gọi quản trị thành <strong>sự kiện quản lý</strong> (management event), gồm ai yêu cầu và yêu cầu điều gì. Kỹ sư thiếu quyền vẫn có thể gọi cùng API rồi nhận lỗi. Vì mẫu trên bỏ qua trường lỗi, bên xử lý cần xem nhóm bảo mật hiện tại trước khi quyết định có sửa không."),
    p("For API events delivered through CloudTrail, check that a trail is logging the relevant event category and that the rule is on the appropriate default bus. Review event selectors and rule settings for read-only operations. For global services such as IAM, check the service’s event Region, including us-east-1 for IAM examples, instead of relying on the Region selected for the workload.",
      "Nếu đã mở quyền thử mà đội vẫn không nhận tin, bạn xem trail có đang ghi sự kiện quản trị ấy không và luật có nằm trên tuyến mặc định ở vùng phát sự kiện không. Với thao tác chỉ đọc, bạn còn phải xem bộ chọn của trail và thiết lập luật có nhận loại này không. Chẳng hạn, LabFlow có thể chạy ở vùng khác nhưng khi theo dõi lời gọi IAM bạn cần kiểm tra cả us-east-1."),
    loi("An engineer matches only the API name because it sounds specific enough. The rule then catches harmless changes alongside dangerous ones. Use the event to start an inspection and decide from the actual protocol, port range and source whether remediation is justified.",
      "Kỹ sư chỉ khớp tên API vì nghĩ đã đủ cụ thể. Luật bắt cả thay đổi vô hại lẫn nguy hiểm. Dùng sự kiện để bắt đầu kiểm tra rồi dựa vào giao thức, dải cổng và nguồn thực tế để quyết định có cần khắc phục không."),
    h("What actually changed?",
      "Trạng thái thực sự đổi thế nào?"),
    p("An EC2 instance can move from pending to running, then through stopping to stopped. A direct EC2 Instance State-change Notification describes a transition. Look for detail.state equal to stopped and read the instance identifier. This route does not require a CloudTrail record of a StopInstances request. Use the audit record separately if you need to identify the caller.",
      "Máy EC2 có thể từ pending sang running rồi qua stopping tới stopped. Thông báo trực tiếp EC2 Instance State-change Notification mô tả lần chuyển trạng thái. Tìm detail.state bằng stopped rồi đọc mã máy. Đường này không cần bản ghi CloudTrail của yêu cầu StopInstances. Dùng bản ghi kiểm toán riêng khi cần xác định bên gọi."),
    p("A Spot interruption warning gives the workload a chance to save progress or stop accepting new work. Design the worker to resume from a checkpoint, a saved position in its job. A warning may arrive too late for a long shutdown sequence, so rehearse recovery even when no warning was processed.",
      "Cảnh báo gián đoạn Spot cho ứng dụng cơ hội lưu tiến độ hoặc ngừng nhận việc mới. Thiết kế tiến trình để tiếp tục từ điểm lưu (checkpoint) trong công việc. Cảnh báo có thể đến quá muộn cho chuỗi tắt dài nên cần diễn tập phục hồi kể cả khi chưa xử lý cảnh báo nào."),
    p("A stopped task can be perfectly normal during a LabFlow rollout. In an <code>ECS Task State Change</code> event, start with <code>lastStatus</code> to find stopped tasks, then read <code>stoppedReason</code> to see why. Once you know the prefix used by routine deployments, an <code>anything-but</code> pattern can exclude that prefix. Keep a separate check for events with no reason, since a rule requiring the field can miss them altogether.",
      "Task dừng khi LabFlow phát hành bản mới có thể là chuyện bình thường. Trong sự kiện <code>ECS Task State Change</code>, bạn tìm task đã dừng qua <code>lastStatus</code> rồi đọc <code>stoppedReason</code> để biết tại sao. Khi đã biết tiền tố của các lần triển khai thường lệ, bạn dùng mẫu <code>anything-but</code> để loại tiền tố ấy. Với sự kiện thiếu lý do, bạn cần kiểm tra riêng vì luật đòi trường đó có thể bỏ sót cả sự kiện."),
    h("Planning for maintenance",
      "Lên kế hoạch bảo trì"),
    p("The maintenance notice calls for a different response. With <code>aws.health</code> as the source and <code>AWS Health Event</code> as the type, look inside <code>detail</code> for an <code>eventTypeCategory</code> of <code>scheduledChange</code>. Before opening a ticket, check which LabFlow resources are listed and when the work starts. A public notice may cover a service you use without identifying any affected instance in your account.",
      "Thông báo bảo trì cần cách xử lý khác. Với nguồn <code>aws.health</code> và loại <code>AWS Health Event</code>, bạn tìm trong <code>detail</code> trường <code>eventTypeCategory</code> có giá trị <code>scheduledChange</code>. Trước khi mở phiếu, xem thông báo liệt kê tài nguyên LabFlow nào và công việc bắt đầu lúc nào. Một thông báo công khai có thể nói về dịch vụ bạn dùng mà không chỉ ra máy cụ thể nào trong tài khoản bị ảnh hưởng."),
    p("If the team watches only the application Region, it may miss a notice delivered elsewhere. Check the delivery and backup Regions for that event type, then compare the account and event reference before creating a second ticket. That way a repeated notice updates the existing plan instead of sending two engineers to arrange the same maintenance.",
      "Nếu đội chỉ theo dõi vùng chạy ứng dụng thì có thể bỏ lỡ thông báo gửi ở nơi khác. Bạn xem vùng giao chính và vùng dự phòng của loại sự kiện ấy rồi so tài khoản cùng mã sự kiện trước khi tạo phiếu thứ hai. Nhờ vậy tin gửi lặp sẽ cập nhật kế hoạch cũ, tránh để hai kỹ sư cùng lo một đợt bảo trì."),
    p("An input transformer can extract selected fields and format a short message for the duty team. Include the service, affected resource and maintenance window, with a reference to the original notice. Use a stable event reference and affected account to update a ticket when the schedule changes.",
      "Bộ biến đổi đầu vào (input transformer) có thể trích trường rồi định dạng tin ngắn cho đội trực. Ghi dịch vụ, tài nguyên bị ảnh hưởng và cửa sổ bảo trì kèm tham chiếu thông báo gốc. Dùng mã sự kiện ổn định cùng tài khoản bị ảnh hưởng để cập nhật phiếu khi lịch đổi."),
    p("If the notice changes twice, the last delivery you receive may describe an older schedule. Compare update times before replacing the ticket and keep the previous window in its history. Ask the service owner to confirm that the remaining capacity can handle bookings while the affected resource is unavailable.",
      "Nếu thông báo đổi hai lần, lượt giao đến sau cùng có thể mô tả lịch cũ hơn. So thời điểm cập nhật trước khi thay nội dung phiếu và giữ cửa sổ trước trong lịch sử. Đề nghị chủ dịch vụ xác nhận dung lượng còn lại đủ xử lý đặt chỗ khi tài nguyên bị ảnh hưởng tạm ngừng."),
    p("When a target cannot accept delivery, retry policies govern further attempts. A dead-letter queue (DLQ) in SQS can retain failed deliveries for inspection when configured with suitable permissions. Monitor the queue and make replay safe against duplicates. For cross-account routing, check the receiving bus policy and the sender’s role as well as the rule itself.",
      "Nếu Lambda chưa nhận được tin, chính sách thử lại quyết định EventBridge sẽ gửi tiếp thế nào. Để còn tra được những lượt giao thất bại, bạn cấp cho EventBridge quyền gửi vào hàng đợi thư lỗi (DLQ) trong SQS. Khi phát lại, bạn tra mã sự kiện trước để tránh mở phiếu trùng. Nếu gửi chéo tài khoản mà tin không tới, bạn kiểm tra cả chính sách tuyến nhận và vai trò bên gửi."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Build a local test with one API event, one stopped instance and a scheduled notice. Add an unrelated event with the same service name. Predict the target for each before running Node.","Dựng bài thử cục bộ gồm một sự kiện API, một máy dừng và một thông báo theo lịch. Thêm sự kiện không liên quan cùng tên dịch vụ. Dự đoán đích từng sự kiện trước khi chạy Node."],
    ["Change the API event to a denied request and check whether the pattern still matches. Write a three-line maintenance ticket with the service, affected resource and planned time.","Đổi sự kiện API thành yêu cầu bị từ chối rồi xem mẫu còn khớp không. Viết phiếu bảo trì ba dòng ghi dịch vụ, tài nguyên và giờ dự kiến."],
    ["Describe how you would test the real pattern with an exported event and the EventBridge test-event-pattern operation. This AWS operation is for reading only and has not been run.","Mô tả cách thử mẫu thật bằng sự kiện đã xuất và thao tác test-event-pattern của EventBridge. Thao tác AWS này để đọc hiểu, chưa chạy."],
  ],
  giai: [
    chay(`const rules = [
  ["aws.ec2", "AWS API Call via CloudTrail", "eventName", "AuthorizeSecurityGroupIngress", "review"],
  ["aws.ec2", "EC2 Instance State-change Notification", "state", "stopped", "operations"],
  ["aws.health", "AWS Health Event", "eventTypeCategory", "scheduledChange", "planning"]
]
const event = (index, detail) => ({
  source: rules[index][0], "detail-type": rules[index][1], detail
})
const events = [
  event(0, { eventName: "AuthorizeSecurityGroupIngress", errorCode: "Denied" }),
  event(1, { state: "stopped" }),
  event(2, { eventTypeCategory: "scheduledChange" }),
  event(1, { state: "running" })
]
for (const e of events) {
  const rule = rules.find(([s, t, k, v]) =>
    e.source === s && e["detail-type"] === t && e.detail[k] === v)
  console.log(rule ? rule[4] : "ignore")
}`, `review
operations
planning
ignore`),
    p("The three rows in <code>rules</code> give the source, type, field to look up, expected value and destination in that order. The helper builds an envelope from the chosen row and the details you pass in. The loop then compares the source and type before looking up the field named by <code>k</code>. This exercise tests equality only, so it cannot tell you how an exclusion pattern behaves on EventBridge.",
      "Ba hàng trong <code>rules</code> lần lượt ghi nguồn, loại, tên trường cần tra, giá trị mong đợi và đích. Hàm tạo sự kiện lấy hàng bạn chọn rồi ghép với phần chi tiết bạn truyền vào. Vòng lặp so nguồn và loại trước khi tra trường mang tên <code>k</code>. Bài này chỉ thử phép so bằng nên chưa cho bạn biết mẫu loại trừ hoạt động thế nào trên EventBridge."),
    p("The denied call still reaches review because the rule ignores errorCode. The unrelated running event has no target. For a maintenance ticket I would use the service name, the affected instance and the proposed time in a stated time zone, then update the same ticket if the notice changes.",
      "Lời gọi bị từ chối vẫn tới đội kiểm tra vì luật bỏ qua errorCode. Sự kiện running không liên quan không có đích. Trong phiếu bảo trì mình ghi tên dịch vụ, máy bị ảnh hưởng và giờ dự kiến kèm múi giờ rồi cập nhật cùng phiếu nếu thông báo đổi."),
  ],
  tuKiem: [
    [["Does a stopped event identify the caller?","Sự kiện stopped cho biết bên gọi không?"],
      ["It describes a state transition. Look for related audit activity to identify a caller when one exists.","Nó mô tả chuyển trạng thái. Tìm hoạt động kiểm toán liên quan để xác định bên gọi nếu có."]],
    [["Why keep the original notice?","Sao giữ thông báo gốc?"],
      ["The short message may omit affected entities or updates. The original helps the team verify scope before acting.","Tin ngắn có thể thiếu tài nguyên hoặc cập nhật. Bản gốc giúp xác minh phạm vi trước khi hành động."]],
    [["Does a DLQ guarantee the repair ran?","DLQ bảo đảm đã sửa chưa?"],
      ["It records failed delivery when configured correctly. Inspect the execution result separately because accepting an event does not prove successful processing.","Nó ghi lượt giao lỗi khi cấu hình đúng. Xem riêng kết quả thực thi vì nhận sự kiện chưa chứng minh xử lý thành công."]],
    [["Why test a negative case?","Sao thử trường hợp không khớp?"],
      ["A broad rule can pass every positive test. An unrelated event exposes accidental matches before deployment.","Luật quá rộng có thể qua mọi ca khớp. Sự kiện không liên quan giúp phát hiện khớp nhầm trước triển khai."]],
  ],
  phongVan: [
    [["How would you find a silent rule?","Em tìm nguyên nhân luật im lặng thế nào?"],
      ["“I’d check the source event, Region and bus first. Then I’d test the exact pattern against the captured JSON and inspect target permissions and failed deliveries.”","“Em kiểm tra sự kiện nguồn, vùng và tuyến trước. Sau đó em thử mẫu chính xác với JSON đã thu rồi xem quyền đích và lượt giao lỗi.”"]],
    [["How do you handle scheduled maintenance?","Em xử lý bảo trì theo lịch thế nào?"],
      ["“I’d route the notice to the owning team with the affected resources and time. I’d update an existing ticket on repeat delivery and ask the team to verify redundancy before the window.”","“Em chuyển thông báo cho đội phụ trách kèm tài nguyên và thời gian. Em cập nhật phiếu cũ khi nhận lặp rồi đề nghị đội xác minh dự phòng trước cửa sổ.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-6-2-tu-khac-phuc", "Add safeguards before allowing the system to repair a fault.", "Thêm chốt an toàn trước khi cho hệ thống tự sửa lỗi."),
  lien: [link("cloud-aws", "aws-9-3-eventbridge", "Cloud AWS · EventBridge", "Cloud AWS · EventBridge"),
    link("aws-devops-pro", "adp-7-1-cloudtrail", "CloudTrail · Audit activity", "CloudTrail · Kiểm toán hoạt động")],
});
