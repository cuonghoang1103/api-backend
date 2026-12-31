import { bai, h, p, loi, mau, soDo, chay, link } from "./_chung.mjs";

export const lesson = bai({
  lead: ["After the LabFlow shell alert, an engineer proposes terminating every matching process automatically. The release team points out that an approved maintenance task uses the same process name. You will decide which observations justify intervention, compare Tetragon and Tracee and calculate the effect of an overly broad rule before it reaches production.","Sau cảnh báo shell của LabFlow, một kỹ sư đề nghị tự động dừng mọi tiến trình khớp luật. Đội phát hành chỉ ra rằng tác vụ bảo trì đã duyệt dùng cùng tên tiến trình. Bạn sẽ quyết định quan sát nào đủ để can thiệp, so Tetragon với Tracee và tính hậu quả của luật quá rộng trước khi áp vào môi trường thật."],
  noiDung: [
    h("An observation is a different promise from a block",
      "Quan sát và chặn đưa ra hai cam kết khác nhau"),
    p("A detector can tell the on-call engineer that the LabFlow API started a shell. If the team adds enforcement, the same match could stop a process that is serving a customer. Before choosing an action, ask whether the team needs to prevent a particular operation or whether it would still help to stop the process afterwards.",
      "Bộ phát hiện có thể báo người trực rằng API LabFlow vừa mở shell. Nếu đội bật thực thi, cùng lượt khớp ấy có thể dừng tiến trình đang phục vụ khách. Trước khi chọn hành động, bạn hỏi đội cần ngăn một thao tác cụ thể hay việc dừng tiến trình sau đó vẫn có ích."),
    soDo("A[Kernel observes operation] --> B[Policy matches context]; B --> C[Report event]; B --> D[Apply supported action]; D --> E[Verify outcome]",
      "A[Nhân quan sát thao tác] --> B[Luật xét ngữ cảnh]; B --> C[Báo sự kiện]; B --> D[Áp hành động được hỗ trợ]; D --> E[Kiểm kết quả]"),
    p("Linux eBPF lets a tool attach small programs to supported points in the kernel. A hook is the point where a program can observe or influence an operation. The available information and permitted actions depend on that hook, the kernel and the tool, which is why a rule that works in one environment needs a fresh test in another.",
      "eBPF trên Linux cho phép công cụ gắn chương trình nhỏ vào điểm được hỗ trợ trong nhân. Điểm gắn (hook) là nơi chương trình có thể quan sát hoặc tác động tới thao tác. Thông tin và hành động được phép tuỳ điểm gắn, nhân và công cụ, nên luật chạy được ở môi trường này cần thử lại ở môi trường khác."),
    h("What would you expect from each tool?",
      "Bạn kỳ vọng gì ở từng công cụ?"),
    p("Tetragon can already report the start and exit of a process as <code>process_exec</code> and <code>process_exit</code> without a policy. If the LabFlow team only needs a timeline of process activity, start with those events. A tracing policy becomes useful when the team needs to observe another operation, such as file access, or select a supported response to a particular event.",
      "Tetragon mới cài đã báo lúc tiến trình khởi động và kết thúc qua <code>process_exec</code> và <code>process_exit</code> mà chẳng cần chính sách. Nếu đội LabFlow chỉ cần dòng thời gian hoạt động tiến trình, bạn bắt đầu với hai sự kiện ấy. Chính sách theo dấu (tracing policy) hữu ích khi đội cần quan sát thao tác khác như truy cập tệp hoặc chọn cách phản ứng được hỗ trợ cho sự kiện cụ thể."),
    p("Tracee also uses eBPF for runtime visibility and security detection. It can help an investigator examine process and system activity and apply detection logic to the resulting events. If your requirement includes automatic prevention, check the exact capabilities of the selected release instead of assuming that every detection tool supports the same response.",
      "Tracee cũng dùng eBPF để quan sát lúc chạy và phát hiện vấn đề bảo mật. Nó giúp người điều tra xem hoạt động tiến trình, hệ thống rồi áp logic phát hiện lên sự kiện sinh ra. Nếu yêu cầu gồm tự động ngăn chặn, bạn kiểm khả năng cụ thể của bản đã chọn vì mỗi công cụ phát hiện có thể hỗ trợ cách phản ứng khác nhau."),
    p("For LabFlow, start by collecting evidence about what normally runs in the API container. Compare a release, an ordinary request and a maintenance session. If the team cannot reliably distinguish these cases in the events it receives, it has little basis for an automatic decision.",
      "Với LabFlow, bạn bắt đầu bằng việc thu bằng chứng về những gì thường chạy trong container API. So một đợt phát hành, yêu cầu thông thường và phiên bảo trì. Nếu đội không phân biệt được các trường hợp ấy trong sự kiện nhận được, họ có ít căn cứ để quyết định tự động."),
    h("A policy that only observes",
      "Chính sách chỉ quan sát"),
    p("Use the example below to practise reading a tracing policy. A tracepoint is a named place where the kernel reports an event, and this one reports process execution. The sample is for reading only and has not been run here. Adding it to a working installation would mostly duplicate information the team already receives.",
      "Bạn dùng ví dụ dưới đây để tập đọc chính sách theo dấu. Điểm theo dấu (tracepoint) là nơi có tên mà nhân dùng để báo sự kiện, ở đây là việc thực thi tiến trình. Mẫu dùng để đọc hiểu, chưa chạy. Nếu thêm vào bản cài đang hoạt động, đội chủ yếu sẽ nhận thêm thông tin trùng với sự kiện đã có."),
    mau("yaml", `apiVersion: cilium.io/v1alpha1
kind: TracingPolicyNamespaced
metadata: {name: observe-api-exec, namespace: labflow}
spec:
  podSelector:
    matchLabels: {app: api}
  tracepoints:
    - subsystem: sched
      event: sched_process_exec`),
    p("The first lines name the policy observe-api-exec and place it in labflow. The selector narrows the scope to Pods labelled app: api, then the tracepoint block selects the sched subsystem and its sched_process_exec event. Since the example requests no intervention, a match only gives the investigator another observation.",
      "Các dòng đầu đặt tên chính sách observe-api-exec trong labflow. Bộ chọn thu phạm vi về Pod mang nhãn app: api, rồi khối tracepoint chọn phân hệ sched cùng sự kiện sched_process_exec của nó. Vì mẫu không yêu cầu can thiệp nên lượt khớp chỉ cho người điều tra thêm một quan sát."),
    p("If an investigator counts both the built-in event and the tracepoint event as separate launches, the incident report can exaggerate the activity. Compare the process identity and time across the two records before adding another launch to the timeline.",
      "Nếu người điều tra tính cả sự kiện có sẵn và sự kiện từ điểm theo dấu thành hai lần khởi động, báo cáo sự cố có thể phóng đại hoạt động. Bạn so danh tính tiến trình và thời điểm của hai bản ghi trước khi thêm một lần khởi động vào dòng thời gian."),
    p("Suppose the team needs to prevent a particular operation. Tetragon’s Override can substitute a return value so that the function never runs, but only certain functions support that action. Sigkill terminates the process, yet the operation may still finish. The documentation gives the example of <code>write()</code>, where the data can reach the file despite the signal.",
      "Giả sử đội cần ngăn một thao tác cụ thể. Override của Tetragon thay giá trị trả về khiến hàm không chạy, nhưng chỉ một số hàm hỗ trợ hành động ấy. Sigkill kết thúc tiến trình mà thao tác vẫn có thể hoàn tất. Tài liệu lấy ví dụ lời gọi <code>write()</code> vẫn có thể ghi dữ liệu vào tệp dù tiến trình nhận tín hiệu."),
    p("For LabFlow, that distinction changes the test you write. If the requirement is to protect a file, check whether the file changed and whether the application can still serve a normal request. A process exit event alone answers neither question.",
      "Với LabFlow, sự khác biệt ấy làm thay đổi phép thử bạn viết. Nếu yêu cầu là bảo vệ tệp, bạn kiểm tệp có đổi không và ứng dụng còn phục vụ được yêu cầu bình thường không. Riêng sự kiện tiến trình thoát chẳng trả lời được câu nào trong hai câu đó."),
    loi("The team sees a process disappear and concludes that no data could have changed. The process may have completed its work before the signal, and a controller may even restart it. Check the outcome of the operation and the subsequent workload state separately.",
      "Đội thấy tiến trình biến mất nên kết luận dữ liệu chưa thể thay đổi. Tiến trình có thể đã làm xong việc trước tín hiệu, thậm chí bộ điều khiển còn khởi động lại nó. Bạn kiểm riêng kết quả thao tác và trạng thái workload sau đó."),
    p("The release team can put a concrete cost beside those 23 interruptions. If one of them is a job that reconciles customer orders, stopping it may leave the support team unable to explain a payment status until the job runs again. That is why the service owner needs to review the legitimate matches before approving an automatic action.",
      "Đội phát hành có thể chỉ ra hậu quả cụ thể của 23 lần gián đoạn ấy. Nếu một trong số đó là tác vụ đối soát đơn hàng, việc dừng nó có thể khiến đội hỗ trợ chưa giải thích được trạng thái thanh toán cho khách tới khi tác vụ chạy lại. Vì vậy người phụ trách dịch vụ cần xem các lượt khớp hợp lệ trước khi duyệt hành động tự động."),
    h("How many legitimate requests would fail?",
      "Bao nhiêu yêu cầu hợp lệ sẽ hỏng?"),
    p("Imagine a rehearsal with 1,000 recorded operations. A broad rule matches 25, of which 23 are legitimate maintenance actions and two require investigation. If every match causes termination, the team could interrupt 23 legitimate actions to address two uncertain cases. That is a strong reason to inspect the matching context before enabling the action.",
      "Giả sử buổi diễn tập có 1.000 thao tác đã ghi. Luật rộng khớp 25, trong đó 23 là hoạt động bảo trì hợp lệ và hai cần điều tra. Nếu cứ khớp là dừng, đội có thể làm gián đoạn 23 việc hợp lệ để xử lý hai trường hợp chưa rõ. Đây là lý do để xem kỹ ngữ cảnh trước khi bật hành động."),
    p("A narrow rule that matches only the two suspicious cases looks better on this sample. Ask what evidence would distinguish a future legitimate operation that looks similar. A test set that contains only the incident and no normal traffic cannot answer that question.",
      "Luật hẹp chỉ khớp hai trường hợp đáng ngờ trông tốt hơn trên mẫu ấy. Bạn hỏi bằng chứng nào giúp phân biệt thao tác hợp lệ tương tự trong tương lai. Bộ thử chỉ chứa sự cố mà thiếu lưu lượng bình thường chẳng trả lời được câu hỏi này."),
    h("A controlled decision before production",
      "Quyết định có kiểm soát trước khi áp dụng thật"),
    p("Begin with observation in a representative test environment and agree on the expected outcomes with the workload owner. If the action is supported and justified, try it on a small isolated group with a known recovery procedure. Measure request errors, process restarts and missed events alongside the security outcome.",
      "Bạn bắt đầu bằng việc quan sát ở môi trường thử có tính đại diện rồi thống nhất kết quả dự kiến với người phụ trách workload. Nếu hành động được hỗ trợ và có lý do chính đáng, bạn thử trên nhóm nhỏ cô lập có quy trình phục hồi rõ ràng. Đo lỗi yêu cầu, số lần tiến trình khởi động lại và sự kiện bị bỏ cùng kết quả bảo mật."),
    p("Define the condition that stops the trial before you start it. For example, a legitimate job interrupted by the rule should trigger a return to observation and a review of the matching evidence. Keep the policy version and the decision record together so the next shift knows exactly which behaviour was tested.",
      "Bạn định điều kiện dừng đợt thử trước khi bắt đầu. Chẳng hạn, tác vụ hợp lệ bị luật làm gián đoạn phải dẫn tới việc quay về quan sát và rà bằng chứng khớp. Giữ phiên bản chính sách cùng hồ sơ quyết định để ca sau biết chính xác hành vi đã thử."),
    p("The team also needs a way to distinguish a policy action from an application crash. Keep the event identifier, process identity, node and policy revision with the action record. Then compare that record with the controller’s restart history and the application’s error rate over the same interval.",
      "Đội còn cần cách phân biệt hành động của chính sách với lỗi ứng dụng tự dừng. Bạn giữ mã sự kiện, danh tính tiến trình, node và phiên bản luật cùng hồ sơ hành động. Sau đó đối chiếu hồ sơ ấy với lịch sử khởi động lại của bộ điều khiển và tỷ lệ lỗi ứng dụng trong cùng khoảng thời gian."),
    p("In the LabFlow case, a missing maintenance record is a reason to contact the release team before taking automatic action. The absence of a record may indicate a broken handover process. A call to the owner can establish whether the operation was approved and identify a better source of context for future decisions.",
      "Trong vụ LabFlow, thiếu hồ sơ bảo trì là lý do để liên hệ đội phát hành trước khi hành động tự động. Việc thiếu hồ sơ có thể do quy trình bàn giao bị đứt. Trao đổi với người phụ trách giúp xác định thao tác đã được duyệt chưa và tìm nguồn ngữ cảnh tốt hơn cho quyết định sau này."),
  ],
  may: true, phut: 30,
  viec: [
    ["Run the local replay and compare the broad and narrow decisions. Identify which legitimate action would be interrupted and which unknown event needs human review.","Bạn chạy mô phỏng phát lại cục bộ rồi so quyết định rộng và hẹp. Tìm hoạt động hợp lệ sẽ bị gián đoạn và sự kiện chưa rõ cần người xem."],
    ["Add a legitimate API action with the same context as the suspicious record. Explain what happens to the case for automatic termination.","Thêm hoạt động API hợp lệ có cùng ngữ cảnh với bản ghi đáng ngờ. Bạn giải thích đề xuất tự động dừng bị ảnh hưởng thế nào."],
    ["Write the criteria for returning to observation during a trial. Include one customer impact measure and one sign of missing telemetry.","Bạn viết tiêu chí quay về quan sát trong đợt thử. Kèm một thước đo ảnh hưởng khách hàng và một dấu hiệu thiếu dữ liệu giám sát."],
  ],
  giai: [
    chay(`const records = JSON.parse(\`[
  {"id":"a","kind":"shell","app":"api","review":"suspicious"},
  {"id":"b","kind":"shell","app":"maintenance","review":"legitimate"},
  {"id":"c","kind":"shell","review":"unknown"},
  {"id":"d","kind":"server","app":"api","review":"legitimate"}
]\`);
const broad = records.filter(r => r.kind === "shell");
const narrow = broad.filter(r => r.app === "api");
for (const [name, selected] of Object.entries({broad, narrow})) {
  console.log(name, selected.map(r => r.id).join(","));
  console.log("legitimate matches", selected.filter(r => r.review === "legitimate").length);
}
console.log("manual review", records.filter(r => !r.app).map(r => r.id).join(","));`,
`broad a,b,c
legitimate matches 1
narrow a
legitimate matches 0
manual review c`),
    p("The broad rule selects both shell records with known labels and the one with missing context. The narrow rule selects only the suspicious API record in this sample. The script counts hypothetical decisions and performs no process action.",
      "Luật rộng chọn hai bản ghi shell có nhãn rõ và một bản ghi thiếu ngữ cảnh. Luật hẹp chỉ chọn bản ghi API đáng ngờ trong mẫu này. Script đếm quyết định giả định và không tác động tới tiến trình."),
    p("A new legitimate match shows that the narrow rule still needs review. Stop a trial if legitimate requests begin failing or if the monitoring path loses coverage, because the team then lacks evidence that the observed outcome is acceptable.",
      "Một lượt khớp hợp lệ mới cho thấy luật hẹp vẫn cần rà. Bạn dừng thử nếu yêu cầu hợp lệ bắt đầu lỗi hoặc đường giám sát mất vùng quan sát vì lúc đó đội thiếu bằng chứng cho thấy kết quả có thể chấp nhận."),
  ],
  tuKiem: [
    [["What is the difference between detection and enforcement?","Phát hiện khác thực thi ở đâu?"],["Detection reports a match. Enforcement changes the outcome for a process, which creates a separate risk of service interruption.","Phát hiện báo trường hợp khớp. Thực thi thay đổi kết quả đối với tiến trình nên phát sinh rủi ro gián đoạn dịch vụ."]],
    [["Does killing a process undo a completed operation?","Dừng tiến trình có đảo được thao tác đã xong không?"],["A completed write can survive Sigkill, and even a write in progress may reach the file. Check the file itself and the workload state before claiming that the operation was prevented.","Dữ liệu đã ghi có thể còn sau Sigkill, ngay cả lần ghi đang diễn ra cũng có thể tới tệp. Bạn kiểm chính tệp ấy và trạng thái workload trước khi kết luận đã ngăn được thao tác."]],
    [["Why test ordinary traffic?","Vì sao thử lưu lượng bình thường?"],["Normal operations reveal false matches that incident samples miss. Those matches help estimate the cost of enabling an action.","Hoạt động thường cho thấy lượt khớp sai mà mẫu sự cố bỏ sót. Những lượt ấy giúp ước tính hậu quả khi bật hành động."]],
    [["What does missing context imply?","Thiếu ngữ cảnh có nghĩa gì?"],["The rule may lack evidence to distinguish an approved task from an unexpected one. Route the record for review and investigate the missing metadata.","Luật có thể thiếu bằng chứng phân biệt tác vụ đã duyệt với tác vụ bất thường. Bạn chuyển bản ghi để rà và điều tra phần metadata bị thiếu."]],
  ],
  phongVan: [
    [["Would you automatically kill every suspicious process?","Bạn có tự động dừng mọi tiến trình đáng ngờ không?"],["“I would first establish which events are reliable enough to act on. Then I would test a narrowly scoped action with the service owner and verify whether it prevents the harm we care about.”","“Em xác định trước sự kiện nào đủ tin cậy để hành động. Sau đó em thử hành động hẹp với người phụ trách dịch vụ rồi kiểm nó có ngăn được hậu quả đang quan tâm không.”"]],
    [["How would you compare Tetragon and Tracee?","Bạn so Tetragon với Tracee thế nào?"],["“I would start with the required evidence and response. I would evaluate Tetragon for supported enforcement actions and Tracee for runtime investigation, then check both against our kernel and workload requirements.”","“Em bắt đầu từ bằng chứng và cách phản ứng cần có. Em đánh giá Tetragon cho hành động thực thi được hỗ trợ, Tracee cho điều tra lúc chạy rồi đối chiếu cả hai với yêu cầu về nhân và workload.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-9-4-dieu-tra-container", "9.4 — Investigating a compromised container without destroying evidence", "9.4 — Điều tra một container bị xâm nhập mà không phá bằng chứng"),
  lien: [
    link("incident-response", "ir-6-2-cam-mau", "Containing an incident", "Cầm máu khi có sự cố"),
    link("blue-team-siem", "siem-5-3-kiem-thu", "Testing a detection rule", "Kiểm thử luật phát hiện"),
  ],
});
