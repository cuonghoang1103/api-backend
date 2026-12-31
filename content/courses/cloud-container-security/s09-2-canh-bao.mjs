import { bai, h, p, loi, mau, soDo, chay, link } from "./_chung.mjs";

export const lesson = bai({
  lead: ["The LabFlow shell alert reached the team chat twenty times, yet the investigator cannot find a single copy in the search system. The person on call needs one notification and a reliable record of every occurrence. You will design a route for each destination and verify what happens when one of them stops accepting messages.","Cảnh báo shell của LabFlow tới nhóm chat hai mươi lần, vậy mà người điều tra không tìm được bản nào trong hệ thống tra cứu. Người trực cần một thông báo cùng hồ sơ đáng tin cậy cho từng lần xảy ra. Bạn sẽ thiết kế đường chuyển tới mỗi đích rồi kiểm chuyện gì xảy ra khi một đích ngừng nhận tin."],
  noiDung: [
    h("Follow a message all the way to its reader",
      "Theo tin nhắn tới tận người đọc"),
    p("When the LabFlow rule matches, Falco produces an event with the rule name, time, priority and context. To get it to two destinations, the team can hand it to Falcosidekick, which forwards a copy along each configured route. That gives you a useful place to check when the detector reports an event but the investigator cannot find it.",
      "Khi luật LabFlow khớp, Falco sinh sự kiện có tên luật, thời gian, độ ưu tiên và ngữ cảnh. Để chuyển tới hai đích, đội có thể giao sự kiện cho Falcosidekick để bộ này gửi một bản theo từng đường đã cấu hình. Nhờ vậy bạn biết nên kiểm chỗ nào khi bộ phát hiện đã báo mà người điều tra vẫn chẳng tìm thấy."),
    p("The first hop uses HTTP. On the Falco side, set <code>json_output: true</code> so the forwarder receives structured events and enable <code>http_output</code> with the approved destination. If the alert appears locally but Falcosidekick sees nothing, check both settings before troubleshooting the chat integration.",
      "Chặng đầu dùng HTTP. Phía Falco, bạn đặt <code>json_output: true</code> để bộ chuyển nhận sự kiện có cấu trúc rồi bật <code>http_output</code> với đích đã duyệt. Nếu cảnh báo hiện ở máy cục bộ mà Falcosidekick không nhận được gì, bạn kiểm cả hai thiết lập trước khi tìm lỗi ở phần tích hợp chat."),
    soDo("A[Falco JSON over HTTP] --> B[Falcosidekick]; B --> C[Team notification]; B --> D[Collector and storage]; D --> E[Investigator searches]",
      "A[Falco gửi JSON qua HTTP] --> B[Falcosidekick]; B --> C[Thông báo cho đội]; B --> D[Thu và lưu]; D --> E[Người điều tra tra cứu]"),
    p("The on-call engineer needs a short message, while the investigator needs a searchable record. Falcosidekick has built-in outputs for Slack, Telegram, Elasticsearch and Syslog. For Wazuh or OpenSearch, put a collector between the forwarder and the destination and test compatibility with a sample event before relying on that route.",
      "Người trực cần tin nhắn ngắn, còn người điều tra cần bản ghi tra cứu được. Falcosidekick có sẵn đầu ra Slack, Telegram, Elasticsearch và Syslog. Với Wazuh hay OpenSearch, bạn đặt bộ thu giữa bộ chuyển tiếp và đích rồi thử khả năng tương thích bằng sự kiện mẫu trước khi dựa vào đường ấy."),
    p("Suppose the collector accepts the shell event but stores the entire message as one string. An investigator looking for the LabFlow container by its identifier may find nothing. Check that the receiving system maps the identifier and timestamp into searchable fields and that the investigator can actually query them.",
      "Giả sử bộ thu nhận sự kiện shell nhưng lưu cả tin dưới dạng một chuỗi. Người điều tra tìm container LabFlow theo mã định danh có thể chẳng thấy gì. Bạn kiểm hệ thống nhận đã ánh xạ mã và thời gian vào trường tra cứu được, rồi thử bằng chính quyền của người điều tra."),
    h("Choose a consequence for each priority",
      "Chọn cách xử lý theo độ ưu tiên"),
    p("Priority is the importance assigned by a rule author. In Falco’s severity ordering, Emergency and Alert are more urgent than Critical, followed by Error, Warning, Notice, Informational and Debug. Decide which levels should interrupt a person and which should be available for later searches.",
      "Độ ưu tiên là mức quan trọng do người viết luật gán. Trong thứ tự mức độ của Falco, Emergency và Alert khẩn hơn Critical, tiếp theo là Error, Warning, Notice, Informational và Debug. Bạn quyết định mức nào cần ngắt công việc của người trực và mức nào để tra cứu sau."),
    p("LabFlow starts with production warnings and more urgent events in the team channel. A separate on-call procedure handles confirmed high-impact cases. All events in the trial go to the restricted archive, including the routine ones that might explain a later escalation.",
      "LabFlow bắt đầu bằng việc gửi cảnh báo mức Warning trở lên ở môi trường thật vào kênh đội. Quy trình trực riêng xử lý trường hợp đã xác nhận có ảnh hưởng lớn. Mọi sự kiện trong đợt thử đều tới kho hạn chế quyền, kể cả những việc thường có thể giải thích lần chuyển cấp sau."),
    p("Suppose another warning arrives thirty seconds later for the same API container. The on-call engineer already has the first message, so the second can wait in the same group. If the next event is Critical, the team needs to hear about the change immediately even though the five minutes have not elapsed.",
      "Giả sử ba mươi giây sau lại có cảnh báo cho cùng container API. Người trực đã nhận tin đầu nên tin thứ hai có thể chờ trong cùng nhóm. Nếu sự kiện tiếp theo ở mức Critical, đội cần biết ngay mức độ đã thay đổi dù chưa hết năm phút."),
    mau("json", `{
  "environment": "prod",
  "notifyAt": "Warning",
  "groupSeconds": 300,
  "keepAll": true,
  "chatFields": ["time", "rule", "priority", "workload", "caseRef"]
}`),
    p("This is a local routing plan for the exercise, with field names chosen by the team. The first line limits notifications to production, and the threshold includes Warning itself. The time window groups repeated notifications for five minutes, while the archive keeps individual events. The last line lists the fields that can appear in chat.",
      "Đây là kế hoạch chuyển tin cục bộ cho bài tập với tên trường do đội tự chọn. Dòng đầu giới hạn thông báo ở môi trường thật, còn ngưỡng tính cả mức Warning. Cửa sổ thời gian gộp thông báo lặp trong năm phút, trong khi kho giữ từng sự kiện. Dòng cuối liệt kê trường được phép hiện trong chat."),
    p("Do not assume the forwarding component implements every part of this plan. A team might apply grouping in its notification service and retain raw records through a separate collector. Mark the owner of each decision so that a missing message can be traced to the right component.",
      "Bạn cần kiểm xem thành phần chuyển tiếp thực hiện được phần nào của kế hoạch. Đội có thể gộp tin ở dịch vụ thông báo và giữ bản ghi gốc qua bộ thu riêng. Bạn ghi người phụ trách mỗi quyết định để lần theo tin bị thiếu tới đúng thành phần."),
    loi("The team groups by rule name alone because it wants fewer messages. Two simultaneous events from different workloads then appear to be a single incident, and one team never sees its alert. Include the environment, workload and relevant identity in the grouping key, and let a higher severity interrupt an existing group.",
      "Đội chỉ gộp theo tên luật vì muốn giảm số tin. Hai sự kiện đồng thời từ hai workload khác nhau vì thế trông như một sự cố, khiến một đội chẳng thấy cảnh báo dành cho mình. Bạn đưa môi trường, workload và danh tính liên quan vào khoá gộp, đồng thời cho mức nghiêm trọng hơn ngắt nhóm đang có."),
    h("Make the search useful",
      "Làm cho việc tra cứu có ích"),
    p("A security information and event management system, or SIEM, lets an investigator compare security events across sources. For the shell case, normalize the detection time and workload identifier, then look for a deployment, a debugging request or a change to the account’s permissions around that time. Preserve the original values so the analyst can check the transformation.",
      "Hệ thống quản lý thông tin và sự kiện bảo mật (SIEM) giúp người điều tra đối chiếu sự kiện từ nhiều nguồn. Với vụ shell, bạn chuẩn hoá thời điểm phát hiện và mã workload rồi tìm đợt triển khai, yêu cầu gỡ lỗi hoặc thay đổi quyền tài khoản quanh thời điểm ấy. Giữ giá trị gốc để người phân tích kiểm cách biến đổi."),
    p("The order in which messages arrive can differ from the order in which events happened. Keep the event time and ingestion time separately, with a consistent time zone. If the collector was delayed by ten minutes, the analyst can still reconstruct the original sequence and explain the delay.",
      "Thứ tự tin tới có thể khác thứ tự sự kiện xảy ra. Bạn giữ riêng thời điểm sự kiện và lúc tiếp nhận với múi giờ nhất quán. Nếu bộ thu chậm mười phút, người phân tích vẫn dựng lại được trình tự ban đầu và giải thích độ trễ."),
    p("The team channel only needs enough context to find the case and contact its owner. Command arguments and file paths can reveal customer information or credentials, so select fields explicitly and store sensitive evidence under tighter access controls. Keep destination credentials in the approved secret store and use a dedicated identity for delivery.",
      "Kênh đội chỉ cần đủ thông tin để tìm vụ việc và liên hệ người phụ trách. Tham số lệnh và đường dẫn tệp có thể lộ thông tin khách hàng hay thông tin xác thực, nên bạn chọn trường rõ ràng rồi giữ bằng chứng nhạy cảm dưới quyền chặt hơn. Thông tin xác thực của đích cần nằm trong kho bí mật đã duyệt và việc chuyển tin dùng danh tính riêng."),
    h("Prove delivery at each destination",
      "Chứng minh từng đích đã nhận"),
    p("Send a harmless test event through the approved test path and record its identifier. Check reception at the forwarder, the notification channel and the searchable archive separately. A successful response from an intermediary may mean only that it accepted a message for later processing.",
      "Bạn gửi sự kiện thử vô hại qua đường thử đã duyệt rồi ghi mã định danh. Kiểm việc nhận tại bộ chuyển tiếp, kênh thông báo và kho tra cứu riêng biệt. Phản hồi thành công từ trung gian có thể chỉ có nghĩa là nó đã nhận tin để xử lý sau."),
    p("What happens if the archive stops responding? Falcosidekick v3, still in Beta, provides queues, retries and a circuit breaker for each destination. The breaker temporarily stops repeated calls to a failing destination so the forwarder can give it time to recover. The widely used v2 receives patches only, and its configuration cannot be reused in v3.",
      "Nếu kho lưu thôi phản hồi thì sao? Falcosidekick v3 đang ở mức Beta có hàng đợi, gửi lại và cơ chế ngắt mạch cho từng đích. Bộ ngắt tạm dừng việc gọi liên tục tới đích đang lỗi để đích có thời gian phục hồi. Bản v2 đang dùng rộng rãi chỉ còn nhận bản vá, còn cấu hình v2 không dùng được cho v3."),
    p("For v2, verify delivery behaviour in your own setup before promising retries or declaring that records were lost. In either version, use an independent route to alert on a missing test event, since the failed channel may also be unable to report its own failure.",
      "Với v2, bạn kiểm cách chuyển tin trong hệ thống của mình trước khi hứa sẽ gửi lại hay kết luận bản ghi đã mất. Dù dùng bản nào, bạn báo sự kiện thử bị thiếu qua đường độc lập vì kênh đang hỏng có thể chẳng báo được lỗi của chính nó."),
    p("For a paid logging service, estimate ingestion and retention costs before sending a trial stream. Limit the trial to synthetic data and a short retention period, then remove the temporary index, routing rule and test credentials when the exercise ends. The local exercise below needs neither a chat account nor a logging service.",
      "Với dịch vụ log tính phí, bạn ước tính chi phí nhận và giữ dữ liệu trước khi gửi luồng thử. Giới hạn đợt thử ở dữ liệu giả lập và thời gian lưu ngắn rồi dọn chỉ mục tạm, luật chuyển tin cùng thông tin xác thực thử khi xong. Bài tập cục bộ dưới đây chẳng cần tài khoản chat hay dịch vụ log."),
    p("For the original LabFlow incident, compare the twenty chat messages with the records received by the forwarder. If all twenty share one event identifier, investigate duplicate delivery. If they represent twenty distinct events, preserve that frequency in the case record and ask the application owner what changed just before the first one.",
      "Với sự cố LabFlow ban đầu, bạn so hai mươi tin chat với bản ghi bộ chuyển tiếp nhận được. Nếu cả hai mươi dùng chung mã sự kiện, bạn điều tra việc gửi trùng. Nếu đó là hai mươi sự kiện riêng, bạn giữ tần suất ấy trong hồ sơ rồi hỏi người phụ trách ứng dụng điều gì thay đổi ngay trước lần đầu."),
  ],
  may: true, phut: 30,
  viec: [
    ["Run the local router and compare the number of notifications with the number of archive records. Find the event that should interrupt an existing group.","Bạn chạy bộ chuyển cục bộ rồi so số thông báo với số bản ghi lưu. Tìm sự kiện cần ngắt nhóm đang có."],
    ["Change the second workload name and run again. Explain why the result changes even though the rule and severity remain the same.","Đổi tên workload thứ hai rồi chạy lại. Bạn giải thích vì sao kết quả thay đổi dù tên luật và mức độ giữ nguyên."],
    ["Simulate a missing archive acknowledgement for one event. Write a handover note that describes the delivery gap without claiming that the detector failed.","Bạn mô phỏng thiếu xác nhận từ kho cho một sự kiện. Viết ghi chú bàn giao mô tả chỗ đứt đường chuyển mà không kết luận bộ phát hiện hỏng."],
  ],
  giai: [
    chay(`const events = JSON.parse(\`[
  {"id":"a","env":"prod","workload":"api","rule":"shell","time":0,"priority":"Warning"},
  {"id":"b","env":"prod","workload":"api","rule":"shell","time":30,"priority":"Warning"},
  {"id":"c","env":"prod","workload":"api","rule":"shell","time":60,"priority":"Critical"},
  {"id":"d","env":"dev","workload":"api","rule":"shell","time":90,"priority":"Warning"}
]\`);
const levels = ["Debug","Informational","Notice","Warning","Error","Critical","Alert","Emergency"];
const groups = new Map();
for (const event of events) {
  const rank = levels.indexOf(event.priority);
  const key = [event.env, event.workload, event.rule].join("/");
  const last = groups.get(key);
  if (event.env !== "prod" || rank < levels.indexOf("Warning")) continue;
  if (last && event.time - last.time < 300 && rank <= last.rank) continue;
  groups.set(key, {time: event.time, rank});
  console.log("notify", event.id, event.priority);
}
console.log("archive records", events.length);`,
`notify a Warning
notify c Critical
archive records 4`),
    p("The first warning opens a group, the second is grouped and the critical event creates a new notification. The development event stays in the archive only. The sample tracks planned deliveries in memory and sends nothing to an external destination.",
      "Cảnh báo đầu mở nhóm, cảnh báo thứ hai được gộp và sự kiện Critical tạo thông báo mới. Sự kiện ở môi trường phát triển chỉ vào kho. Mẫu theo dõi lượt chuyển dự kiến trong bộ nhớ và không gửi gì ra ngoài."),
    p("Changing the workload gives the second event its own group. For a missing acknowledgement, record the event identifier and the last component that confirmed receipt, then check the queue and search destination before deciding whether a retry is necessary.",
      "Đổi workload khiến sự kiện thứ hai có nhóm riêng. Khi thiếu xác nhận, bạn ghi mã sự kiện và thành phần cuối đã xác nhận nhận tin rồi kiểm hàng đợi cùng đích tra cứu trước khi quyết định có cần gửi lại."),
  ],
  tuKiem: [
    [["Why keep individual events when chat messages are grouped?","Vì sao giữ từng sự kiện khi tin chat đã gộp?"],["An investigator needs the original sequence and frequency. Grouping notifications reduces interruptions while retaining the evidence needed for analysis.","Người điều tra cần trình tự và tần suất gốc. Gộp thông báo giúp giảm gián đoạn mà vẫn giữ bằng chứng để phân tích."]],
    [["Which time belongs on the incident timeline?","Thời điểm nào đặt lên dòng thời gian sự cố?"],["Use the original event time for the activity and retain ingestion time for the delivery path. The difference can reveal a delayed collector.","Bạn dùng thời điểm sự kiện gốc cho hoạt động và giữ giờ tiếp nhận cho đường chuyển. Chênh lệch có thể cho thấy bộ thu bị chậm."]],
    [["What should the team channel contain?","Kênh đội cần chứa gì?"],["Include the rule, urgency, workload and a reference to the case. Keep sensitive details in a restricted system because chat often has a wider audience.","Bạn đưa luật, mức khẩn, workload và tham chiếu vụ việc vào tin. Chi tiết nhạy cảm nằm trong hệ thống hạn chế quyền vì chat thường có nhiều người xem hơn."]],
    [["Does a successful webhook response prove indexing?","Phản hồi webhook thành công có chứng minh đã lập chỉ mục không?"],["It establishes acceptance at that endpoint. Search for the test identifier at the final destination to verify indexing separately.","Nó chứng minh điểm nhận ấy đã chấp nhận tin. Bạn tìm mã thử ở đích cuối để xác minh việc lập chỉ mục riêng."]],
  ],
  phongVan: [
    [["How would you investigate missing alerts?","Bạn điều tra cảnh báo bị thiếu thế nào?"],["“I would trace one known event across the detector, forwarder and destination. I would look for the first missing acknowledgement and check whether routing or grouping explains it before changing the rule.”","“Em lần một sự kiện đã biết qua bộ phát hiện, bộ chuyển và đích. Em tìm xác nhận đầu tiên bị thiếu rồi kiểm luật chuyển hay gộp tin có giải thích được không trước khi sửa luật.”"]],
    [["How do you reduce alert fatigue?","Bạn giảm mệt mỏi vì cảnh báo thế nào?"],["“I would group repeated messages for the same workload while keeping the original events searchable. I would also make sure an increase in severity still reaches the person on call.”","“Em gộp tin lặp của cùng workload nhưng giữ sự kiện gốc để tra cứu. Em còn kiểm khi mức nghiêm trọng tăng thì người trực vẫn nhận được tin.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-9-3-tetragon", "9.3 — eBPF enforcement: Tetragon and Tracee at a glance", "9.3 — Chặn bằng eBPF: lướt qua Tetragon và Tracee"),
  lien: [
    link("blue-team-siem", "siem-2-3-ecs", "Normalizing events", "Chuẩn hoá sự kiện"),
    link("blue-team-siem", "siem-7-2-met-moi", "Managing alert fatigue", "Giảm mệt mỏi vì cảnh báo"),
  ],
});
