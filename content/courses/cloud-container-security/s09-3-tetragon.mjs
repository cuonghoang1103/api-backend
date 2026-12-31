import { bai, h, p, loi, mau, soDo, chay, link } from "./_chung.mjs";

export const lesson = bai({
  lead: ["After the LabFlow shell alert, an engineer proposes terminating every matching process automatically. The release team points out that an approved maintenance task uses the same process name. You will decide which observations justify intervention, compare Tetragon and Tracee and calculate the effect of an overly broad rule before it reaches production.","Sau cảnh báo shell của LabFlow, một kỹ sư đề nghị tự động dừng mọi tiến trình khớp luật. Đội phát hành chỉ ra rằng tác vụ bảo trì đã duyệt dùng cùng tên tiến trình. Bạn sẽ quyết định quan sát nào đủ để can thiệp, so Tetragon với Tracee và tính hậu quả của luật quá rộng trước khi áp vào môi trường thật."],
  noiDung: [
    h("An observation is a different promise from a block",
      "Quan sát và chặn đưa ra hai cam kết khác nhau"),
    p("A detection rule promises to tell you when an event matches. An enforcement rule also changes what a process can do, so an incorrect decision may interrupt a customer request. Write down the intended outcome in plain language before choosing a tool, including whether the operation must be prevented or whether stopping the process afterwards is useful.",
      "Luật phát hiện cam kết báo cho bạn khi sự kiện khớp. Luật thực thi còn thay đổi điều tiến trình làm được, nên quyết định sai có thể làm gián đoạn yêu cầu của khách. Trước khi chọn công cụ, bạn viết kết quả mong muốn bằng lời thường, gồm việc phải ngăn thao tác hay dừng tiến trình sau đó cũng có ích."),
    soDo("A[Kernel observes operation] --> B[Policy matches context]; B --> C[Report event]; B --> D[Apply supported action]; D --> E[Verify outcome]",
      "A[Nhân quan sát thao tác] --> B[Luật xét ngữ cảnh]; B --> C[Báo sự kiện]; B --> D[Áp hành động được hỗ trợ]; D --> E[Kiểm kết quả]"),
    p("Linux eBPF lets a tool attach small programs to supported points in the kernel. A hook is the point where a program can observe or influence an operation. The available information and permitted actions depend on that hook, the kernel and the tool, which is why a rule that works in one environment needs a fresh test in another.",
      "eBPF trên Linux cho phép công cụ gắn chương trình nhỏ vào điểm được hỗ trợ trong nhân. Điểm gắn (hook) là nơi chương trình có thể quan sát hoặc tác động tới thao tác. Thông tin và hành động được phép tuỳ điểm gắn, nhân và công cụ, nên luật chạy được ở môi trường này cần thử lại ở môi trường khác."),
    h("What would you expect from each tool?",
      "Bạn kỳ vọng gì ở từng công cụ?"),
    p("Tetragon provides visibility into process activity and supports policy-driven actions in suitable environments. A tracing policy describes what to observe, which events to select and what action to take on a match. In a Kubernetes deployment, workload context can help narrow a policy to a specific application.",
      "Tetragon cho phép quan sát hoạt động tiến trình và hỗ trợ hành động theo chính sách ở môi trường phù hợp. Chính sách theo dấu (tracing policy) mô tả cần quan sát gì, chọn sự kiện nào và làm gì khi khớp. Trong Kubernetes, ngữ cảnh workload giúp thu hẹp luật vào ứng dụng cụ thể."),
    p("Tracee also uses eBPF for runtime visibility and security detection. It can help an investigator examine process and system activity and apply detection logic to the resulting events. If your requirement includes automatic prevention, check the exact capabilities of the selected release instead of assuming that every detection tool supports the same response.",
      "Tracee cũng dùng eBPF để quan sát lúc chạy và phát hiện vấn đề bảo mật. Nó giúp người điều tra xem hoạt động tiến trình, hệ thống rồi áp logic phát hiện lên sự kiện sinh ra. Nếu yêu cầu gồm tự động ngăn chặn, bạn kiểm khả năng cụ thể của bản đã chọn vì mỗi công cụ phát hiện có thể hỗ trợ cách phản ứng khác nhau."),
    p("For LabFlow, start by collecting evidence about what normally runs in the API container. Compare a release, an ordinary request and a maintenance session. If the team cannot reliably distinguish these cases in the events it receives, it has little basis for an automatic decision.",
      "Với LabFlow, bạn bắt đầu bằng việc thu bằng chứng về những gì thường chạy trong container API. So một đợt phát hành, yêu cầu thông thường và phiên bảo trì. Nếu đội không phân biệt được các trường hợp ấy trong sự kiện nhận được, họ có ít căn cứ để quyết định tự động."),
    h("A policy that only observes",
      "Chính sách chỉ quan sát"),
    p("The following Tetragon example illustrates a tracepoint, a named place where the kernel reports an event. It observes process execution in a selected namespace and workload. Check the installed resource definitions, the available tracepoint and the scope of the selector before testing it on an isolated node.",
      "Ví dụ Tetragon sau minh hoạ điểm theo dấu (tracepoint), nơi có tên mà nhân dùng để báo sự kiện. Nó quan sát việc thực thi tiến trình trong namespace và workload được chọn. Bạn kiểm định nghĩa tài nguyên đã cài, điểm theo dấu có sẵn và phạm vi bộ chọn trước khi thử trên node cô lập."),
    mau("yaml", `apiVersion: cilium.io/v1alpha1
kind: TracingPolicyNamespaced
metadata: {name: observe-api-exec, namespace: labflow}
spec:
  podSelector:
    matchLabels: {app: api}
  tracepoints:
    - subsystem: sched
      event: sched_process_exec`),
    p("The header identifies a namespaced tracing policy called observe-api-exec. The selector asks for Pods labelled app equals api, and the tracepoint block names the kernel subsystem and event. There is no termination action here, so the team can review the volume and context before making any enforcement decision.",
      "Phần đầu xác định chính sách theo dấu trong namespace có tên observe-api-exec. Bộ chọn yêu cầu Pod có nhãn app mang giá trị api, còn khối tracepoint nêu phân hệ nhân và sự kiện. Ở đây không có hành động dừng tiến trình nên đội có thể rà số lượng và ngữ cảnh trước khi quyết định thực thi."),
    p("A process execution event can arrive after an important transition has already happened. A supported termination action may send a signal that kills the matching process, but that cannot undo earlier file changes or messages already sent. For a requirement to prevent an operation, verify that the enforcement point can actually deny it before the effect occurs.",
      "Sự kiện thực thi tiến trình có thể đến sau khi thay đổi quan trọng đã xảy ra. Hành động dừng được hỗ trợ có thể gửi tín hiệu kết thúc tiến trình khớp nhưng chẳng thể đảo ngược thay đổi tệp hay tin đã gửi. Nếu cần ngăn thao tác, bạn xác minh điểm thực thi thực sự từ chối được trước khi hậu quả xảy ra."),
    loi("The team sees a process disappear and concludes that no data could have changed. The process may have completed its work before the signal, and a controller may even restart it. Check the outcome of the operation and the subsequent workload state separately.",
      "Đội thấy tiến trình biến mất nên kết luận dữ liệu chưa thể thay đổi. Tiến trình có thể đã làm xong việc trước tín hiệu, thậm chí bộ điều khiển còn khởi động lại nó. Bạn kiểm riêng kết quả thao tác và trạng thái workload sau đó."),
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
    [["Does killing a process undo a completed operation?","Dừng tiến trình có đảo được thao tác đã xong không?"],["Earlier effects can remain after the process exits. Check the target resource and the workload state before declaring the operation prevented.","Hậu quả trước đó có thể còn sau khi tiến trình thoát. Bạn kiểm tài nguyên đích và trạng thái workload trước khi kết luận đã ngăn được thao tác."]],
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
