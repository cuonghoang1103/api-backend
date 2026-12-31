import { bai, p, h, loi, soDo, chay, link, mau } from './_chung.mjs';

export default bai({
  lead: ["A LabFlow engineer opens a security group during a deployment. A task stops a minute later, and a maintenance notice arrives for next weekend. You need to know which event calls for immediate investigation and which one belongs in the planning queue. You’ll write and test patterns that route each signal to the right team.","Kỹ sư LabFlow mở quyền trong nhóm bảo mật lúc triển khai. Một phút sau task dừng, rồi có thông báo bảo trì cuối tuần tới. Bạn cần biết sự kiện nào phải điều tra ngay và sự kiện nào đưa vào hàng đợi lập kế hoạch. Bạn sẽ viết và thử mẫu để đưa từng tín hiệu tới đúng đội."],
  noiDung: [
    h("From checking repeatedly to reacting",
      "Từ hỏi liên tục tới phản ứng theo sự kiện"),
    p("The previous chapter gave you a way to see what happened. Now imagine a fire control room that receives an alert when a warehouse door opens, a pump stops or the electricity provider schedules an outage. Checking every door and pump every minute would waste time and could miss a short-lived change. Each source can instead send an event describing what happened.",
      "Chương trước giúp bạn nhìn thấy chuyện đã xảy ra. Giờ hình dung phòng trực nhận báo khi cửa kho mở, máy bơm ngắt hoặc điện lực lên lịch cắt điện. Đi kiểm từng cửa và máy bơm mỗi phút vừa tốn thời gian vừa có thể bỏ lỡ thay đổi ngắn. Từng nguồn có thể gửi sự kiện mô tả chuyện vừa xảy ra."),
    p("Recall Amazon EventBridge from Cloud AWS. An event bus receives events and evaluates rules, each of which has a pattern describing the events it accepts. A matching rule sends the event to a target such as a Lambda function, an SNS topic or a queue. One event can match several rules, so check how many teams will act on it.",
      "Nhớ lại Amazon EventBridge trong Cloud AWS. Tuyến sự kiện (event bus) nhận sự kiện và xét các luật, mỗi luật có mẫu mô tả sự kiện được nhận. Luật khớp gửi sự kiện tới đích như hàm Lambda, chủ đề SNS hoặc hàng đợi. Một sự kiện có thể khớp nhiều luật nên cần xem bao nhiêu đội sẽ hành động."),
    soDo("A[API call] --> D[Event bus]\n  B[State change] --> D\n  C[Health notice] --> D\n  D --> E[Matching rule] --> F[Target]",
      "A[Lời gọi API] --> D[Tuyến sự kiện]\n  B[Đổi trạng thái] --> D\n  C[Báo bảo trì] --> D\n  D --> E[Luật khớp] --> F[Đích]"),
    h("Reading the envelope",
      "Đọc lớp vỏ sự kiện"),
    p("An EventBridge event uses JSON. The id identifies the event and time records when it occurred. Account and region help you find the affected environment. The source names the producer and detail-type describes the kind of event. The detail object contains the fields specific to that kind, so inspect a real sample before deciding what to match.",
      "Sự kiện EventBridge dùng JSON. Trường id định danh sự kiện và time ghi lúc xảy ra. Account và region giúp tìm môi trường bị ảnh hưởng. Source cho biết bên phát, còn detail-type mô tả loại sự kiện. Đối tượng detail chứa trường riêng của loại ấy nên cần xem mẫu thật trước khi chọn điều kiện khớp."),
    mau("json", "{\n  \"source\": [\n    \"aws.ec2\"\n  ],\n  \"detail-type\": [\n    \"AWS API Call via CloudTrail\"\n  ],\n  \"detail\": {\n    \"eventName\": [\n      \"AuthorizeSecurityGroupIngress\"\n    ]\n  }\n}"),
    p("In a pattern, values are usually arrays of alternatives. A source of aws.ec2 and a detail-type of AWS API Call via CloudTrail must both match if you specify both. Inside detail you can require eventName to be AuthorizeSecurityGroupIngress. Fields you omit from the pattern generally do not constrain the match.",
      "Trong mẫu, giá trị thường là mảng các lựa chọn. Nếu chỉ định cả source là aws.ec2 và detail-type là AWS API Call via CloudTrail thì phải khớp cả hai. Trong detail bạn có thể yêu cầu eventName là AuthorizeSecurityGroupIngress. Trường bỏ khỏi mẫu thường không ràng buộc kết quả."),
    h("Who asked for a change?",
      "Ai yêu cầu thay đổi?"),
    p("AWS CloudTrail records administrative API activity as management events. A rule for an ingress authorisation can notify the security team that somebody tried to add an inbound rule. Inspect the caller, request parameters and any error information. A denied call and a successful change may share the same event name, so the handler should verify the current configuration before taking action.",
      "AWS CloudTrail ghi hoạt động API quản trị dưới dạng sự kiện quản lý (management event). Luật bắt thao tác cấp quyền vào có thể báo đội bảo mật rằng ai đó thử thêm luật lưu lượng vào. Xem bên gọi, tham số yêu cầu và thông tin lỗi nếu có. Lời gọi bị từ chối và thay đổi thành công có thể cùng tên sự kiện nên bên xử lý cần xác minh cấu hình hiện tại trước khi hành động."),
    p("For API events delivered through CloudTrail, check that a trail is logging the relevant event category and that the rule is on the appropriate default bus. Review event selectors and rule settings for read-only operations. For global services such as IAM, check the service’s event Region, including us-east-1 for IAM examples, instead of relying on the Region selected for the workload.",
      "Với sự kiện API qua CloudTrail, kiểm tra trail đang ghi loại sự kiện cần thiết và luật nằm trên tuyến mặc định phù hợp. Rà bộ chọn sự kiện và thiết lập luật cho thao tác chỉ đọc. Với dịch vụ toàn cầu như IAM, kiểm tra vùng phát sự kiện của dịch vụ, gồm us-east-1 trong ví dụ IAM, thay vì mặc định theo vùng chạy ứng dụng."),
    loi("An engineer matches only the API name because it sounds specific enough. The rule then catches harmless changes alongside dangerous ones. Use the event to start an inspection and decide from the actual protocol, port range and source whether remediation is justified.",
      "Kỹ sư chỉ khớp tên API vì nghĩ đã đủ cụ thể. Luật bắt cả thay đổi vô hại lẫn nguy hiểm. Dùng sự kiện để bắt đầu kiểm tra rồi dựa vào giao thức, dải cổng và nguồn thực tế để quyết định có cần khắc phục không."),
    h("What actually changed?",
      "Trạng thái thực sự đổi thế nào?"),
    p("An EC2 instance can move from pending to running, then through stopping to stopped. A direct EC2 Instance State-change Notification describes a transition. Look for detail.state equal to stopped and read the instance identifier. This route does not require a CloudTrail record of a StopInstances request. Use the audit record separately if you need to identify the caller.",
      "Máy EC2 có thể từ pending sang running rồi qua stopping tới stopped. Thông báo trực tiếp EC2 Instance State-change Notification mô tả lần chuyển trạng thái. Tìm detail.state bằng stopped rồi đọc mã máy. Đường này không cần bản ghi CloudTrail của yêu cầu StopInstances. Dùng bản ghi kiểm toán riêng khi cần xác định bên gọi."),
    p("A Spot interruption warning gives the workload a chance to save progress or stop accepting new work. Design the worker to resume from a checkpoint, a saved position in its job. A warning may arrive too late for a long shutdown sequence, so rehearse recovery even when no warning was processed.",
      "Cảnh báo gián đoạn Spot cho ứng dụng cơ hội lưu tiến độ hoặc ngừng nhận việc mới. Thiết kế tiến trình để tiếp tục từ điểm lưu (checkpoint) trong công việc. Cảnh báo có thể đến quá muộn cho chuỗi tắt dài nên cần diễn tập phục hồi kể cả khi chưa xử lý cảnh báo nào."),
    p("For an ECS Task State Change, inspect lastStatus, stoppedReason and the affected service. A stopped task during a normal rollout can be expected. An anything-but pattern with a prefix exclusion can trim known deployment noise, but verify the actual reason strings and keep unexpected exits visible. A missing reason deserves separate handling.",
      "Với ECS Task State Change, xem lastStatus, stoppedReason và dịch vụ bị ảnh hưởng. Task dừng lúc phát hành bình thường có thể là dự kiến. Mẫu anything-but loại tiền tố có thể giảm nhiễu triển khai đã biết, nhưng cần kiểm tra chuỗi lý do thực và giữ lỗi thoát bất ngờ. Lý do bị thiếu cần xử lý riêng."),
    h("Planning for maintenance",
      "Lên kế hoạch bảo trì"),
    p("AWS Health events can describe service issues or upcoming changes. For scheduled maintenance, look for aws.health, AWS Health Event and detail.eventTypeCategory set to scheduledChange. Inspect the affected entities and the proposed time before opening a ticket. Check regional delivery and any backup delivery path for the event type, and distinguish public notices from account-specific events.",
      "Sự kiện AWS Health có thể mô tả lỗi dịch vụ hoặc thay đổi sắp tới. Với bảo trì theo lịch, tìm aws.health, AWS Health Event và detail.eventTypeCategory bằng scheduledChange. Xem tài nguyên bị ảnh hưởng và giờ dự kiến trước khi mở phiếu. Kiểm tra vùng giao và đường giao dự phòng của loại sự kiện, đồng thời phân biệt thông báo công khai với sự kiện riêng tài khoản."),
    p("An input transformer can extract selected fields and format a short message for the duty team. Include the service, affected resource and maintenance window, with a reference to the original notice. Use a stable event reference and affected account to update a ticket when the schedule changes.",
      "Bộ biến đổi đầu vào (input transformer) có thể trích trường rồi định dạng tin ngắn cho đội trực. Ghi dịch vụ, tài nguyên bị ảnh hưởng và cửa sổ bảo trì kèm tham chiếu thông báo gốc. Dùng mã sự kiện ổn định cùng tài khoản bị ảnh hưởng để cập nhật phiếu khi lịch đổi."),
    p("If the notice changes twice, the last delivery you receive may describe an older schedule. Compare update times before replacing the ticket and keep the previous window in its history. Ask the service owner to confirm that the remaining capacity can handle bookings while the affected resource is unavailable.",
      "Nếu thông báo đổi hai lần, lượt giao đến sau cùng có thể mô tả lịch cũ hơn. So thời điểm cập nhật trước khi thay nội dung phiếu và giữ cửa sổ trước trong lịch sử. Đề nghị chủ dịch vụ xác nhận dung lượng còn lại đủ xử lý đặt chỗ khi tài nguyên bị ảnh hưởng tạm ngừng."),
    p("When a target cannot accept delivery, retry policies govern further attempts. A dead-letter queue (DLQ) in SQS can retain failed deliveries for inspection when configured with suitable permissions. Monitor the queue and make replay safe against duplicates. For cross-account routing, check the receiving bus policy and the sender’s role as well as the rule itself.",
      "Khi đích chưa nhận được, chính sách thử lại điều khiển lượt gửi tiếp. Hàng đợi thư lỗi (DLQ) trong SQS có thể giữ lượt giao thất bại để kiểm tra nếu cấu hình quyền phù hợp. Theo dõi hàng đợi và bảo đảm phát lại an toàn khi trùng. Với gửi chéo tài khoản, kiểm tra chính sách tuyến nhận và vai trò bên gửi cùng luật."),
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
    p("The rules list the source, type, detail field, expected value and the target name. The event helper constructs a small envelope. The loop checks source and type before matching the selected detail field. This local matcher covers equality only and does not emulate the full EventBridge pattern language.",
      "Danh sách luật ghi nguồn, loại, trường detail, giá trị dự kiến cùng tên đích. Hàm tạo sự kiện dựng lớp vỏ nhỏ. Vòng lặp kiểm tra nguồn và loại trước khi so trường detail đã chọn. Bộ khớp cục bộ chỉ xét bằng nhau, không mô phỏng toàn bộ ngôn ngữ mẫu EventBridge."),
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
