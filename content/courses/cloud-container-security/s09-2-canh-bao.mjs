import { bai, h, p, loi, mau, soDo, chay, link } from "./_chung.mjs";

export const lesson = bai({
  lead: ["The LabFlow shell alert reached the team chat twenty times, yet the investigator cannot find a single copy in the search system. The person on call needs one notification and a reliable record of every occurrence. You will design a route for each destination and verify what happens when one of them stops accepting messages.","Cảnh báo shell của LabFlow tới nhóm chat hai mươi lần, vậy mà người điều tra không tìm được bản nào trong hệ thống tra cứu. Người trực cần một thông báo cùng hồ sơ đáng tin cậy cho từng lần xảy ra. Bạn sẽ thiết kế đường chuyển tới mỗi đích rồi kiểm chuyện gì xảy ra khi một đích ngừng nhận tin."],
  noiDung: [
    h("Follow a message all the way to its reader",
      "Theo tin nhắn tới tận người đọc"),
    p("Falco produces a detection event with a rule name, time, priority and context. Falcosidekick can receive events and forward them to configured destinations. Treat that forwarding component as part of the monitoring system, because a working detector cannot help the on-call engineer if its alerts stop at the next hop.",
      "Falco sinh sự kiện phát hiện có tên luật, thời gian, độ ưu tiên và ngữ cảnh. Falcosidekick có thể nhận sự kiện rồi chuyển tới các đích đã cấu hình. Bạn coi thành phần chuyển tiếp là một phần của hệ thống giám sát vì bộ phát hiện hoạt động tốt cũng chẳng giúp người trực nếu cảnh báo dừng ở chặng kế."),
    soDo("A[Falco event] --> B[Falcosidekick]; B --> C[Team notification]; B --> D[Collector and storage]; D --> E[Investigator searches]",
      "A[Sự kiện Falco] --> B[Falcosidekick]; B --> C[Thông báo cho đội]; B --> D[Thu và lưu]; D --> E[Người điều tra tra cứu]"),
    p("A team notification answers the question of who needs to act now. A searchable record answers a different question about what happened over time. The team can use Slack or Telegram for notification and a supported collector or integration to bring records into Wazuh or OpenSearch for investigation.",
      "Thông báo cho đội trả lời câu hỏi ai cần hành động ngay. Hồ sơ tra cứu trả lời câu hỏi khác về những gì đã xảy ra theo thời gian. Đội có thể dùng Slack hoặc Telegram để báo tin và dùng bộ thu hoặc tích hợp được hỗ trợ để đưa bản ghi vào Wazuh hay OpenSearch phục vụ điều tra."),
    p("Before choosing a route, check which outputs the installed release supports and whether a destination needs an intermediary. A search engine accepting a record does not automatically create a useful security alert. The receiving system still needs a usable field mapping, access controls and a query that the investigator can run.",
      "Trước khi chọn đường chuyển, bạn kiểm bản đang cài hỗ trợ đích nào và đích có cần trung gian không. Công cụ tìm kiếm nhận bản ghi chưa tự tạo ra cảnh báo bảo mật hữu ích. Hệ thống nhận vẫn cần ánh xạ trường dùng được, kiểm quyền và truy vấn mà người điều tra có thể chạy."),
    h("Choose a consequence for each priority",
      "Chọn cách xử lý theo độ ưu tiên"),
    p("Priority is the importance assigned by a rule author. In Falco’s severity ordering, Emergency and Alert are more urgent than Critical, followed by Error, Warning, Notice, Informational and Debug. Decide which levels should interrupt a person and which should be available for later searches.",
      "Độ ưu tiên là mức quan trọng do người viết luật gán. Trong thứ tự mức độ của Falco, Emergency và Alert khẩn hơn Critical, tiếp theo là Error, Warning, Notice, Informational và Debug. Bạn quyết định mức nào cần ngắt công việc của người trực và mức nào để tra cứu sau."),
    p("LabFlow starts with production warnings and more urgent events in the team channel. A separate on-call procedure handles confirmed high-impact cases. All events in the trial go to the restricted archive, including the routine ones that might explain a later escalation.",
      "LabFlow bắt đầu bằng việc gửi cảnh báo mức Warning trở lên ở môi trường thật vào kênh đội. Quy trình trực riêng xử lý trường hợp đã xác nhận có ảnh hưởng lớn. Mọi sự kiện trong đợt thử đều tới kho hạn chế quyền, kể cả những việc thường có thể giải thích lần chuyển cấp sau."),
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
    p("When a destination is unavailable, determine where retries happen, how long records can wait and what happens when the queue fills. Alert on a growing backlog or a missing test event through an independent path. Otherwise the broken channel would also be responsible for announcing its own failure.",
      "Khi một đích không hoạt động, bạn xác định nơi thử gửi lại, bản ghi chờ được bao lâu và chuyện gì xảy ra khi hàng đợi đầy. Báo lượng tin tồn tăng hoặc sự kiện thử bị thiếu qua đường độc lập. Nếu không, chính kênh bị hỏng lại nhận nhiệm vụ báo lỗi của mình."),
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
