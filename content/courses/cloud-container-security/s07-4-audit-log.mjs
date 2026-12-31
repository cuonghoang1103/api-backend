import { bai, h, p, loi, mau, soDo, chay, link } from "./_chung.mjs";

export const lesson = bai({
  lead: ["At 02:00 the LabFlow team receives a report that somebody read a production Secret. The access review says four identities could have done it, but the incident lead needs to know which request succeeded. You will design an audit policy that can answer that question without putting a second copy of the password into the log system.","Lúc hai giờ sáng, đội LabFlow nhận tin có người đọc Secret ở môi trường thật. Bảng rà quyền cho biết bốn danh tính có thể làm việc ấy, nhưng người phụ trách sự cố cần biết yêu cầu nào đã thành công. Bạn sẽ thiết kế chính sách kiểm toán đủ trả lời câu hỏi mà không chép thêm mật khẩu vào hệ thống log."],
  noiDung: [
    h("From possible access to a recorded request",
      "Từ quyền có thể dùng tới yêu cầu đã ghi"),
    p("The API server can record a structured audit event as a request moves through it. Think of a receptionist recording who asked for a file, which file they requested and whether it was handed over. A record from the moment the request arrived tells you something different from a record written after the response.",
      "API server có thể ghi sự kiện kiểm toán có cấu trúc khi xử lý yêu cầu. Bạn hình dung nhân viên trực ghi ai xin hồ sơ nào và hồ sơ đã được giao chưa. Bản ghi lúc yêu cầu vừa đến cho biết chuyện khác với bản ghi sau khi đã trả lời."),
    soDo("A[Request arrives] --> B[Policy selects detail]; B --> C[Response recorded]; C --> D[Collector]; D --> E[Search and alert]",
      "A[Yêu cầu tới] --> B[Chính sách chọn độ chi tiết]; B --> C[Ghi phản hồi]; C --> D[Bộ thu]; D --> E[Tra cứu và cảnh báo]"),
    p("The stage called RequestReceived captures arrival. ResponseStarted is relevant to long-running requests such as a watch, which keeps a connection open to receive changes. ResponseComplete marks completion, while Panic records a failure of the handler. Events for one request share an audit identifier, so counting every stage as a separate access can inflate the incident total.",
      "Giai đoạn RequestReceived ghi lúc yêu cầu tới. ResponseStarted hữu ích với yêu cầu kéo dài như watch, vốn giữ kết nối để nhận thay đổi. ResponseComplete đánh dấu hoàn tất, còn Panic ghi lỗi nghiêm trọng ở bộ xử lý. Các sự kiện của cùng yêu cầu dùng chung mã kiểm toán, nên đếm từng giai đoạn thành một lượt truy cập sẽ làm số liệu phình ra."),
    h("How much should the receptionist write down?",
      "Nên ghi chi tiết đến đâu?"),
    p("The audit level None skips the matching request. Metadata keeps details such as the caller, operation, object reference and outcome without the request or response body. Request adds the request body where applicable, and RequestResponse can include both bodies. That last choice is useful for some changes but dangerous when a successful read returns credentials.",
      "Mức kiểm toán None bỏ qua yêu cầu khớp luật. Metadata giữ thông tin như bên gọi, thao tác, đối tượng và kết quả mà không lấy thân yêu cầu hay phản hồi. Request thêm thân yêu cầu khi có, còn RequestResponse có thể chứa cả hai phần thân. Lựa chọn cuối hữu ích với một số thay đổi nhưng nguy hiểm khi lượt đọc thành công trả về thông tin xác thực."),
    mau("yaml", `apiVersion: audit.k8s.io/v1
kind: Policy
omitStages: ["RequestReceived"]
rules:
  - level: Metadata
    resources:
      - group: ""
        resources: ["secrets"]
  - level: Request
    verbs: ["create", "update", "patch"]
    resources:
      - group: rbac.authorization.k8s.io
        resources: ["rolebindings", "clusterrolebindings"]
  - level: Metadata`),
    p("The first two lines identify an audit policy for the API server. The next removes the arrival stage to reduce duplication, which also means losing evidence of requests that never reach a later stage. Decide whether that trade is acceptable for your incident requirements before copying it.",
      "Hai dòng đầu xác định chính sách kiểm toán cho API server. Dòng tiếp bỏ giai đoạn tiếp nhận để giảm trùng lặp, đồng thời mất dấu yêu cầu chưa tới được giai đoạn sau. Bạn cân nhắc xem yêu cầu điều tra của đội có cho phép đánh đổi ấy trước khi chép cấu hình."),
    p("Rules are evaluated from top to bottom and the first match wins. The empty group identifies the core API, and the Secret rule covers all verbs there, including reads and writes. Keeping the rule broad avoids accidentally logging the body of a new Secret when a developer creates it.",
      "Các luật được xét từ trên xuống và luật khớp đầu tiên thắng. Nhóm rỗng chỉ API lõi, còn luật Secret bao phủ mọi động từ ở đó, kể cả đọc lẫn ghi. Để luật rộng như vậy giúp tránh vô tình ghi thân Secret mới khi lập trình viên tạo nó."),
    p("The next rule records the submitted change when someone creates, updates or patches a binding. A reviewer can see which subjects the caller proposed to add, though a patch may show only part of the new object. The final Metadata rule covers remaining requests, including deletions, and prevents a gap for operations the team forgot to enumerate.",
      "Luật tiếp ghi nội dung gửi lên khi ai đó tạo, cập nhật hoặc sửa một phần bản gắn. Người duyệt thấy những chủ thể được đề nghị thêm, dù bản vá có thể chỉ thể hiện một phần đối tượng mới. Luật Metadata cuối bao phủ yêu cầu còn lại, kể cả xoá, giúp giữ dấu các thao tác đội quên liệt kê."),
    loi("A team puts a general RequestResponse rule first because it wants the most complete investigation record. The Secret exception farther down never runs, and anyone allowed to search the logs might encounter credentials. Move the sensitive rule first and check the actual events produced in a test environment using harmless values.",
      "Đội đặt luật RequestResponse tổng quát lên đầu vì muốn hồ sơ điều tra đầy đủ nhất. Ngoại lệ dành cho Secret phía dưới chẳng bao giờ chạy, khiến người được tra log có thể gặp thông tin xác thực. Bạn đưa luật nhạy cảm lên trước rồi kiểm sự kiện sinh ra ở môi trường thử với giá trị vô hại."),
    h("What did the caller receive?",
      "Bên gọi đã nhận được gì?"),
    p("Read the following excerpt as a sample event, with identifying details shortened for the exercise. Start with the stage and response code, then work backwards to the account and object. This order keeps a denied attempt from turning into an unsupported claim of disclosure.",
      "Bạn đọc đoạn trích sau như một sự kiện mẫu đã rút gọn thông tin định danh. Bắt đầu từ giai đoạn và mã phản hồi rồi lần ngược về tài khoản và đối tượng. Cách đọc này giúp tránh kết luận lộ dữ liệu khi mới thấy một lần bị từ chối."),
    mau("json", `{
  "auditID": "example-a",
  "stage": "ResponseComplete",
  "verb": "get",
  "user": {"username": "system:serviceaccount:prod:release"},
  "objectRef": {"resource": "secrets", "namespace": "prod", "name": "database"},
  "responseStatus": {"code": 200}
}`),
    p("The identifier joins related stages. The verb and object reference say that the release account fetched the named Secret in prod, and the completed response with status 200 indicates success. The event does not identify the human behind an automated job, so correlate the time with deployment records and the workload using that account.",
      "Mã định danh nối các giai đoạn liên quan. Động từ và tham chiếu đối tượng cho biết tài khoản release lấy Secret có tên trong prod, còn phản hồi hoàn tất với mã 200 cho thấy thành công. Sự kiện chưa chỉ ra người đứng sau tác vụ tự động, nên bạn đối chiếu thời gian với hồ sơ triển khai và workload dùng tài khoản ấy."),
    p("A successful list can return several objects in one response, and a watch can deliver many changes over time. Keep both actions in the review even if the object name is missing. A 403 is evidence of a refusal, while an incomplete record should stay in a separate queue until you have more evidence.",
      "Một lượt list thành công có thể trả nhiều đối tượng, còn watch có thể chuyển nhiều thay đổi theo thời gian. Bạn giữ cả hai trong đợt rà soát dù thiếu tên đối tượng. Mã 403 là dấu hiệu bị từ chối, còn bản ghi chưa đủ dữ kiện nên được xếp riêng để chờ thêm bằng chứng."),
    h("How many days can you afford to keep?",
      "Giữ được bao nhiêu ngày log?"),
    p("A collector can forward events to a security information and event management system, or SIEM, where the team searches across sources. Preserve the original timestamp, cluster identity and audit identifier so that two clusters using the same account name do not get confused. Restrict access to the archive because even metadata reveals internal names and activity.",
      "Bộ thu có thể chuyển sự kiện tới hệ thống quản lý thông tin và sự kiện bảo mật (SIEM) để đội tra cứu nhiều nguồn. Bạn giữ thời gian gốc, danh tính cụm và mã kiểm toán để khỏi nhầm hai cụm có cùng tên tài khoản. Kho lưu cũng cần giới hạn quyền vì ngay cả metadata cũng tiết lộ tên nội bộ và hoạt động."),
    p("At 40 events per second and an average of 900 bytes per event, one day produces about 3.1 GB before indexing or replication. A week takes roughly 22 GB in raw form. Before enabling a paid destination, estimate ingestion and retention charges, set a limit for the trial and remove the test index and forwarding configuration afterwards.",
      "Với 40 sự kiện mỗi giây và trung bình 900 byte mỗi sự kiện, một ngày sinh khoảng 3,1 GB trước khi lập chỉ mục hoặc nhân bản. Một tuần cần chừng 22 GB dữ liệu thô. Trước khi bật đích có tính phí, bạn ước tính phí nhận và giữ log, đặt giới hạn cho đợt thử rồi dọn chỉ mục thử cùng cấu hình chuyển tiếp."),
    p("Check the actual delivery path from every API server. A quiet dashboard could mean that nobody read a Secret, or that a collector stopped forwarding at midnight. A harmless scheduled request with a known identity gives the on-call engineer a way to distinguish those cases.",
      "Bạn kiểm đường chuyển log từ từng API server. Bảng theo dõi yên ắng có thể do chẳng ai đọc Secret, cũng có thể bộ thu ngừng chuyển từ nửa đêm. Một yêu cầu vô hại chạy định kỳ bằng danh tính đã biết giúp người trực phân biệt hai trường hợp."),
    p("For LabFlow, the first useful alert is a production read by the release account outside the deployment window. Before paging anyone, check whether a scheduled controller also uses the account. If it does, give that controller a separate identity so that the next event can be attributed without guessing from the clock.",
      "Với LabFlow, cảnh báo đầu tiên đáng làm là tài khoản release đọc dữ liệu ở môi trường thật ngoài giờ triển khai. Trước khi gọi người trực, bạn kiểm xem bộ điều khiển chạy theo lịch có dùng chung tài khoản ấy không. Nếu có, bạn cấp danh tính riêng cho bộ điều khiển để lần sau khỏi đoán người gọi theo giờ."),
  ],
  may: true, phut: 30,
  viec: [
    ["Predict the number of completed Secret reads in the fixture and the number of refusals. Run the script and identify the event that lacks enough evidence for either conclusion.","Bạn dự đoán số lượt đọc Secret hoàn tất và số lần bị từ chối trong dữ liệu mẫu. Chạy script rồi tìm sự kiện chưa đủ bằng chứng để kết luận theo hướng nào."],
    ["Add another copy of the completed event and a successful list with no name. Explain why the number of requests and the number of objects can differ.","Thêm một bản sao của sự kiện hoàn tất và một lượt list thành công không có tên. Bạn giải thích vì sao số yêu cầu và số đối tượng có thể khác nhau."],
    ["Double the event rate and calculate the raw storage for seven days. Write one alert for a missing delivery and one for unexpected access.","Bạn tăng gấp đôi tốc độ phát sinh log rồi tính dung lượng thô trong bảy ngày. Viết một cảnh báo mất đường chuyển và một cảnh báo truy cập bất thường."],
  ],
  giai: [
    chay(`const events = JSON.parse(\`[
  {"auditID":"a","stage":"RequestReceived","verb":"get","user":"release"},
  {"auditID":"a","stage":"ResponseComplete","verb":"get","user":"release","code":200},
  {"auditID":"b","stage":"ResponseComplete","verb":"get","user":"thumb","code":403},
  {"auditID":"c","stage":"RequestReceived","verb":"list","user":"ops"}
]\`);
const completed = new Map();
for (const event of events) {
  if (event.stage === "ResponseComplete") completed.set(event.auditID, event);
}
for (const event of completed.values()) {
  const result = event.code === 200 ? "success" : event.code === 403 ? "denied" : "review";
  console.log(event.auditID, event.user, event.verb, result);
}
for (const event of events) {
  if (!completed.has(event.auditID)) console.log(event.auditID, "missing completion");
}
console.log("7 days, raw GB:", 40 * 900 * 86400 * 7 / 1e9);`,
`a release get success
b thumb get denied
c missing completion
7 days, raw GB: 21.7728`),
    p("The arrival record for request a is skipped, and the completed record counts once even if the collector forwards it twice. Request b was refused, while c has no completion in this sample. The script models completed reads only, so a separate review must cover long-running watches and missing stages.",
      "Bản ghi tiếp nhận của yêu cầu a được bỏ qua, còn bản hoàn tất chỉ tính một lần dù bộ thu gửi hai lần. Yêu cầu b bị từ chối, còn c thiếu bản hoàn tất trong mẫu. Script chỉ xét lượt đọc hoàn tất nên bạn cần rà riêng các phiên watch kéo dài và giai đoạn bị thiếu."),
    p("At twice the rate, expect about 43.5 GB of raw events for a week. Alert when a known scheduled request fails to arrive within its expected window, and investigate successful production reads by accounts outside the approved list.",
      "Khi tốc độ gấp đôi, một tuần cần khoảng 43,5 GB dữ liệu thô. Bạn báo động khi yêu cầu định kỳ đã biết không đến trong khoảng chờ dự kiến và điều tra lượt đọc thành công ở môi trường thật của tài khoản ngoài danh sách duyệt."),
  ],
  tuKiem: [
    [["Which level records a Secret read without its value?","Mức nào ghi việc đọc Secret mà bỏ giá trị?"],["Metadata retains the operation and identity without logging the response body. Check the remaining fields too because names and request paths can still be sensitive.","Metadata giữ thao tác và danh tính mà bỏ thân phản hồi. Bạn vẫn kiểm các trường còn lại vì tên và đường dẫn yêu cầu cũng có thể nhạy cảm."]],
    [["Why does rule order matter?","Vì sao thứ tự luật quan trọng?"],["The first matching rule sets the level. A broad rule can hide a more specific safeguard below it.","Luật khớp đầu tiên chọn mức ghi. Luật quá rộng có thể che mất biện pháp bảo vệ cụ thể hơn ở dưới."]],
    [["Does one successful list equal one exposed Secret?","Một lượt list thành công tương ứng một Secret bị lộ chứ?"],["A collection may contain several objects or none. Metadata alone cannot tell you the exact contents of that response.","Tập hợp có thể chứa nhiều đối tượng hoặc rỗng. Riêng metadata không cho biết chính xác nội dung phản hồi."]],
    [["Why keep a denied request?","Vì sao giữ yêu cầu bị từ chối?"],["It can reveal an unexpected attempt or a broken deployment. Correlating repeated failures with later successes gives investigators a timeline to examine.","Nó có thể cho thấy lần thử bất thường hoặc đợt triển khai lỗi. Ghép các lần trượt với lần thành công sau đó cho người điều tra một dòng thời gian để xem xét."]],
  ],
  phongVan: [
    [["How would you investigate a midnight read?","Bạn điều tra lượt đọc nửa đêm thế nào?"],["“I would start with completed events for the namespace and compare the identity, verb and status. Then I would check the deployment schedule and any recent binding changes before attributing the request to a person.”","“Em bắt đầu từ sự kiện hoàn tất trong namespace rồi so danh tính, động từ và mã trạng thái. Sau đó em kiểm lịch triển khai và thay đổi bản gắn gần đây trước khi quy yêu cầu cho một người.”"]],
    [["How do you reduce audit costs safely?","Bạn giảm chi phí kiểm toán thế nào?"],["“I would measure volume by operation and stage first. I can reduce duplicated stages or noisy routine traffic after checking what the incident team needs, then verify that a test read still reaches the collector.”","“Em đo dung lượng theo thao tác và giai đoạn trước. Sau khi hỏi đội xử lý sự cố cần gì, em giảm bản ghi trùng hoặc lưu lượng thường lệ quá nhiều rồi kiểm lượt đọc thử vẫn tới bộ thu.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-7-5-etcd-secret", "7.5 — Secrets at rest in etcd, and external secret operators", "7.5 — Secret lưu trong etcd, và các operator bí mật bên ngoài"),
  lien: [
    link("kubernetes-admin-cka", "cka-5-5-audit-ma-hoa", "Audit and encryption in cluster administration", "Audit và mã hoá khi quản trị cụm"),
    link("blue-team-siem", "siem-2-3-ecs", "Normalizing events", "Chuẩn hoá sự kiện"),
  ],
});
