import { bai, h, p, loi, mau, soDo, chay, link } from "./_chung.mjs";

export const lesson = bai({
  lead: ["The LabFlow shell alert is now an incident. A colleague wants to delete the container and redeploy immediately, but the only copy of a changed file may still be inside it. You will plan containment, preserve the evidence that could disappear and prepare a handover that another investigator can verify.","Cảnh báo shell của LabFlow đã thành sự cố. Đồng nghiệp muốn xoá container rồi triển khai lại ngay, nhưng bản duy nhất của tệp vừa bị sửa có thể vẫn nằm bên trong. Bạn sẽ lên kế hoạch cô lập, giữ bằng chứng dễ mất và chuẩn bị hồ sơ bàn giao để người điều tra khác kiểm lại được."],
  noiDung: [
    h("The first decision is about ongoing harm",
      "Quyết định đầu tiên liên quan tới thiệt hại đang tiếp diễn"),
    p("Start by recording the detection time, the affected service and the person coordinating the response. Ask whether the workload is still sending data or changing shared resources. If harm is ongoing, containment takes priority, and the team should record what it had to change before collecting evidence.",
      "Bạn bắt đầu bằng giờ phát hiện, dịch vụ bị ảnh hưởng và người điều phối ứng phó. Hỏi xem workload còn gửi dữ liệu hay thay đổi tài nguyên dùng chung không. Nếu thiệt hại đang tiếp diễn, ưu tiên cô lập và ghi những gì đội buộc phải thay đổi trước khi thu bằng chứng."),
    soDo("A[Alert and identity] --> B[Contain network access]; B --> C[Preserve volatile evidence]; C --> D[Collect files and records]; D --> E[Verify and hand over]",
      "A[Cảnh báo và danh tính] --> B[Cô lập đường mạng]; B --> C[Giữ bằng chứng dễ mất]; C --> D[Thu tệp và hồ sơ]; D --> E[Xác minh và bàn giao]"),
    p("Remove the affected instance from customer traffic and restrict its network paths through approved controls. Keep a protected management path for the response team where possible. A change to a network policy may leave existing connections intact, so verify the actual effect with independent network evidence.",
      "Bạn rút bản bị ảnh hưởng khỏi lưu lượng khách rồi hạn chế đường mạng bằng biện pháp đã duyệt. Nếu có thể, giữ đường quản trị được bảo vệ cho đội ứng phó. Thay đổi chính sách mạng có thể vẫn để kết nối cũ hoạt động, nên bạn xác minh tác dụng thực tế bằng bằng chứng mạng độc lập."),
    p("For a LabFlow Pod managed by a ReplicaSet, first record its identifier, node, container and image digest, then inspect the selectors used by the ReplicaSet and Service. If both select the same application label, changing that label to a quarantine value takes the Pod out of the ReplicaSet and stops the Service from sending new clients there. The ReplicaSet creates a replacement while the original stays alive for collection.",
      "Với Pod LabFlow do ReplicaSet quản lý, trước hết bạn ghi mã Pod, node, container và digest ảnh rồi xem bộ chọn của ReplicaSet và Service. Nếu cả hai cùng chọn theo một nhãn ứng dụng, đổi nhãn ấy sang giá trị cách ly sẽ đưa Pod ra khỏi ReplicaSet và khiến Service thôi gửi khách mới tới đó. ReplicaSet tạo bản thay thế trong khi Pod gốc vẫn sống để đội thu bằng chứng."),
    p("Changing the label alone leaves other network paths open. Apply a NetworkPolicy that selects the quarantine label, then verify that it actually restricts traffic and that other policies do not reopen the path. If the selectors differ, check each one before assuming the affected Pod has stopped receiving requests.",
      "Chỉ đổi nhãn thì các đường mạng khác vẫn mở. Bạn áp NetworkPolicy chọn theo nhãn cách ly rồi xác minh lưu lượng thực sự bị hạn chế và các chính sách khác không mở lại đường đi. Nếu bộ chọn khác nhau, bạn kiểm từng cái trước khi kết luận Pod bị ảnh hưởng đã thôi nhận yêu cầu."),
    h("What will disappear first?",
      "Thứ gì biến mất trước?"),
    p("A running process may hold a connection, an open file or information in memory that leaves no durable record. These are volatile sources because stopping the workload can make them disappear. Gather the runtime and network observations already available outside the container first, then decide whether a deeper collection is justified.",
      "Tiến trình đang chạy có thể giữ kết nối, tệp đang mở hoặc thông tin trong bộ nhớ mà chẳng để lại bản ghi lâu dài. Đây là nguồn dễ mất (volatile) vì dừng workload có thể khiến chúng biến mất. Bạn thu quan sát runtime và mạng đã có bên ngoài container trước rồi quyết định có cần thu sâu hơn không."),
    p("A memory capture may preserve evidence that cannot be recovered from disk, but it can also contain passwords, customer data and other sensitive material. Use an approved collection process and a restricted destination, and record the scope of the capture. If the required capability is missing, document the gap instead of improvising inside a suspect workload.",
      "Bản chụp bộ nhớ có thể giữ bằng chứng không lấy lại được từ đĩa nhưng cũng có thể chứa mật khẩu, dữ liệu khách và thông tin nhạy cảm khác. Bạn dùng quy trình thu đã duyệt, đích lưu hạn chế quyền và ghi phạm vi bản chụp. Nếu thiếu khả năng cần thiết, bạn ghi khoảng trống thay vì tự nghĩ cách trong workload đáng ngờ."),
    p("A checkpoint saves process state for restoration in a compatible environment. Docker’s checkpoint feature is experimental and stops the container after capture by default unless you specify <code>--leave-running</code>. Forgetting that option can cost the team the live state it wanted to preserve, so agree on the impact before taking a checkpoint.",
      "Checkpoint lưu trạng thái tiến trình để phục hồi trong môi trường tương thích. Tính năng checkpoint của Docker còn thử nghiệm và mặc định dừng container sau khi chụp, trừ khi bạn thêm <code>--leave-running</code>. Quên cờ ấy có thể khiến đội mất trạng thái đang chạy cần giữ, nên bạn thống nhất trước về tác động của việc chụp."),
    p("Kubernetes also has a kubelet checkpoint API, in Beta and enabled by default since 1.30, provided the container runtime supports it. The archive contains the container’s entire memory, which can include credentials and customer data. Store it as confidential evidence and limit access to the people assigned to the case.",
      "Kubernetes còn có API checkpoint của kubelet ở mức Beta, bật sẵn từ 1.30 và cần runtime hỗ trợ. Tệp tạo ra chứa toàn bộ bộ nhớ của container, trong đó có thể có thông tin xác thực và dữ liệu khách. Bạn giữ tệp như bằng chứng mật và chỉ cho người được phân công xử lý vụ việc truy cập."),
    h("What does a filesystem export actually contain?",
      "Bản xuất hệ thống tệp thực sự chứa gì?"),
    p("For a standalone Docker container, the following commands illustrate a limited collection sequence. They are for reading only and were not run here. Use an approved evidence directory with enough space and a fresh case name before collecting anything, since the export creates a sensitive local archive.",
      "Với container Docker độc lập, các lệnh sau minh hoạ trình tự thu thập có giới hạn. Đây là phần đọc hiểu, chưa chạy. Trước khi thu, bạn dùng thư mục bằng chứng đã duyệt có đủ chỗ và tên vụ việc mới vì bản xuất tạo tệp lưu trữ nhạy cảm trên máy."),
    p("For example, if LabFlow keeps uploads on a volume mounted at the application’s upload directory, the archive may show an empty directory. The storage owner needs the volume identifier to find the files that customers actually submitted.",
      "Chẳng hạn, nếu LabFlow giữ tệp tải lên trong volume gắn tại thư mục nhận tệp của ứng dụng, bản xuất có thể chỉ hiện một thư mục rỗng. Người phụ trách lưu trữ cần mã volume để tìm các tệp khách hàng thật sự đã gửi."),
    mau("bash", `docker diff labflow-api
docker export --output case-api.tar labflow-api`),
    p("Start with docker diff and read the marker next to each path. A marks an addition, C a change and D a deletion. If Docker marks a directory as changed, look for the child that changed before attributing the entire directory to the incident.",
      "Bạn bắt đầu với docker diff rồi đọc ký hiệu cạnh từng đường dẫn. A chỉ phần thêm, C chỉ phần sửa và D chỉ phần xoá. Nếu Docker đánh dấu một thư mục đã đổi, bạn tìm tệp con thay đổi trước khi quy cả thư mục cho sự cố."),
    p("The second command takes the filesystem of labflow-api and uses the output option to write case-api.tar. Mounted volume contents are excluded, and a mount can hide a directory whose underlying contents appear in the archive. Record the mounts separately so the storage team knows which data still needs collection.",
      "Lệnh thứ hai lấy hệ thống tệp của labflow-api và dùng tuỳ chọn output để ghi case-api.tar. Nội dung volume đã gắn bị bỏ qua, còn điểm gắn có thể che thư mục mà nội dung bên dưới lại hiện trong bản xuất. Bạn ghi riêng các điểm gắn để đội lưu trữ biết phần dữ liệu nào còn cần thu."),
    loi("A colleague assumes an export is a complete copy of the incident because the archive looks large. The database volume and process memory can both be absent, leaving the investigator unable to reproduce the timeline. Check the scope of each collection against the evidence list before releasing the original instance.",
      "Đồng nghiệp tưởng bản xuất là bản sao đầy đủ của sự cố vì tệp lưu trữ rất lớn. Cả volume cơ sở dữ liệu lẫn bộ nhớ tiến trình đều có thể vắng mặt, khiến người điều tra chẳng dựng lại được dòng thời gian. Bạn đối chiếu phạm vi từng lần thu với danh sách bằng chứng trước khi cho xử lý bản gốc."),
    p("For Kubernetes, first identify the actual container runtime. A node using containerd may have no Docker container corresponding to the Pod. Use the approved runtime and storage collection procedures for that platform, and preserve controller events, audit records and the original detection alongside the filesystem evidence.",
      "Với Kubernetes, bạn xác định runtime thật trước. Node dùng containerd có thể chẳng có container Docker tương ứng với Pod. Bạn dùng quy trình thu từ runtime và kho lưu trữ đã duyệt cho nền tảng ấy rồi giữ sự kiện bộ điều khiển, nhật ký kiểm toán và cảnh báo ban đầu cùng bằng chứng hệ thống tệp."),
    h("Leave a record another person can verify",
      "Để lại hồ sơ người khác kiểm được"),
    p("An evidence manifest lists what was collected, when, by whom, from which source and where it went. Record an integrity digest for each saved artifact through the approved evidence system and verify it after transfer. That comparison helps detect changes to the saved copy, while the collection notes explain what the copy represents.",
      "Danh mục bằng chứng ghi đã thu gì, lúc nào, ai thu, từ nguồn nào và chuyển đi đâu. Bạn ghi giá trị kiểm tra toàn vẹn cho mỗi tệp qua hệ thống bằng chứng đã duyệt rồi xác minh sau khi chuyển. So sánh ấy giúp phát hiện thay đổi ở bản lưu, còn ghi chú thu thập giải thích bản sao đại diện cho điều gì."),
    p("The chain of custody is the record of who controlled the evidence at each handover. Keep originals restricted and work on separate copies, recording any conversion or filtering. If a log file contains both customer data and useful timestamps, share a redacted working copy while preserving the original under the agreed retention policy.",
      "Chuỗi bàn giao (chain of custody) ghi ai quản lý bằng chứng ở mỗi lần chuyển giao. Bạn hạn chế quyền với bản gốc, làm việc trên bản sao riêng và ghi mọi lần chuyển đổi hoặc lọc. Nếu tệp log chứa cả dữ liệu khách lẫn thời điểm hữu ích, bạn chia sẻ bản làm việc đã che dữ liệu và giữ bản gốc theo chính sách lưu đã thống nhất."),
    h("Return service without losing the case",
      "Khôi phục dịch vụ mà vẫn giữ hồ sơ"),
    p("The recovery team can deploy a known good image in a clean environment after addressing the suspected entry point. Review credentials that the compromised workload could access, revoke or rotate those at risk and verify that the replacement has only the permissions it needs. Watch for the original symptom after traffic returns.",
      "Đội phục hồi có thể triển khai ảnh đã biết là tốt trong môi trường sạch sau khi xử lý đường vào nghi ngờ. Bạn rà thông tin xác thực workload bị xâm nhập có thể dùng, thu hồi hoặc xoay phần có nguy cơ rồi kiểm bản thay thế chỉ có quyền cần thiết. Theo dõi dấu hiệu ban đầu sau khi lưu lượng trở lại."),
    p("The incident lead can then authorize disposal of the isolated instance under the agreed process. The handover should distinguish what was observed, what was inferred and what remains unknown. For LabFlow the shell event is an observation, while the cause still needs support from the timeline and collected records.",
      "Người phụ trách sự cố khi đó có thể cho xử lý bản đã cô lập theo quy trình thống nhất. Hồ sơ bàn giao cần phân biệt điều đã thấy, điều suy ra và phần chưa rõ. Với LabFlow, sự kiện shell là quan sát, còn nguyên nhân vẫn cần dòng thời gian và bản ghi thu được làm căn cứ."),
  ],
  may: true, phut: 30,
  viec: [
    ["Run the local inventory checker and identify the missing evidence and incomplete handover. Decide which gaps could become permanent if the container disappears.","Bạn chạy bộ kiểm danh mục cục bộ rồi tìm bằng chứng thiếu và lần bàn giao chưa đủ. Xác định khoảng trống nào có thể thành vĩnh viễn nếu container biến mất."],
    ["Add a volume record and mark the export as verified. Explain why completing the inventory cannot prove that the workload is safe to restore.","Thêm bản ghi volume rồi đánh dấu đã xác minh bản xuất. Bạn giải thích vì sao hoàn tất danh mục chưa chứng minh workload an toàn để phục hồi."],
    ["Write a three-sentence handover for the incident lead. Include the containment decision, the remaining uncertainty and the next person responsible for verification.","Bạn viết ba câu bàn giao cho người phụ trách sự cố. Kèm quyết định cô lập, phần còn chưa rõ và người chịu trách nhiệm xác minh tiếp."],
  ],
  giai: [
    chay(`const manifest = JSON.parse(\`{
  "expected":["alert","filesystem","volume","memory"],
  "items":[
    {"kind":"alert","owner":"response","verified":true},
    {"kind":"filesystem","owner":"storage","verified":false}
  ]
}\`);
for (const kind of manifest.expected) {
  const item = manifest.items.find(entry => entry.kind === kind);
  if (!item) console.log(kind, "missing");
  else if (!item.owner || !item.verified) console.log(kind, "handover incomplete");
  else console.log(kind, "recorded");
}`,
`alert recorded
filesystem handover incomplete
volume missing
memory missing`),
    p("The sample has a filesystem archive but no separate volume or memory record. Its archive also lacks verification after transfer. The checker reads the manifest only, so a true flag represents a recorded attestation rather than a fresh integrity check.",
      "Mẫu có bản lưu hệ thống tệp nhưng thiếu hồ sơ riêng cho volume và bộ nhớ. Bản lưu cũng thiếu xác minh sau khi chuyển. Bộ kiểm chỉ đọc danh mục nên cờ đúng biểu thị xác nhận đã ghi nhận chứ chưa phải phép kiểm toàn vẹn mới."),
    p("A useful handover says the instance was isolated and the export awaits verification. It records that memory evidence is unavailable and asks the storage owner to confirm volume collection. Recovery still requires a separate decision about the cause and the replacement environment.",
      "Bàn giao hữu ích nêu bản bị ảnh hưởng đã cô lập và bản xuất đang chờ xác minh. Hồ sơ ghi chưa có bằng chứng bộ nhớ và nhờ người phụ trách lưu trữ xác nhận việc thu volume. Phục hồi vẫn cần quyết định riêng về nguyên nhân và môi trường thay thế."),
  ],
  tuKiem: [
    [["Why isolate before deleting?","Vì sao cô lập trước khi xoá?"],["Isolation can limit ongoing harm while preserving the instance for collection. Deletion can remove its writable layer and trigger a replacement.","Cô lập có thể hạn chế thiệt hại mà vẫn giữ bản để thu thập. Xoá có thể làm mất lớp ghi và kích hoạt việc tạo bản thay thế."]],
    [["Does an export include mounted data?","Bản xuất có chứa dữ liệu đã gắn không?"],["Docker export excludes mounted volume contents. Collect the relevant storage separately and record its relationship to the container.","Docker export bỏ nội dung volume đã gắn. Bạn thu phần lưu trữ liên quan riêng rồi ghi quan hệ với container."]],
    [["What does a checkpoint preserve?","Checkpoint giữ gì?"],["A checkpoint saves process state for later restoration. Docker stops the container by default unless you use <code>--leave-running</code>, and a kubelet checkpoint can contain passwords from memory, so plan for both service impact and evidence protection.","Checkpoint lưu trạng thái tiến trình để phục hồi sau này. Docker mặc định dừng container trừ khi bạn dùng <code>--leave-running</code>, còn checkpoint của kubelet có thể chứa mật khẩu trong bộ nhớ nên bạn phải tính cả ảnh hưởng dịch vụ lẫn bảo vệ bằng chứng."]],
    [["What belongs in a chain of custody?","Chuỗi bàn giao cần ghi gì?"],["Record who controlled each artifact and when it changed hands. Add verification results so the next investigator can assess the integrity of the copy.","Bạn ghi ai quản lý từng tệp và lúc nào chuyển giao. Thêm kết quả xác minh để người điều tra tiếp theo đánh giá tính toàn vẹn của bản sao."]],
  ],
  phongVan: [
    [["What would you do in the first few minutes?","Bạn làm gì trong vài phút đầu?"],["“I would identify the instance and check whether harm is continuing. I would coordinate isolation, preserve the alert and volatile evidence, and record every change the responders make.”","“Em xác định bản bị ảnh hưởng rồi kiểm thiệt hại còn tiếp diễn không. Em phối hợp cô lập, giữ cảnh báo cùng bằng chứng dễ mất và ghi mọi thay đổi đội ứng phó thực hiện.”"]],
    [["When can the team restore service?","Khi nào đội có thể khôi phục dịch vụ?"],["“I would use a clean replacement after addressing the suspected entry point and reviewing exposed credentials. I would keep the isolated original under the incident lead’s control until the evidence decision is complete.”","“Em dùng bản thay thế sạch sau khi xử lý đường vào nghi ngờ và rà thông tin xác thực có thể đã lộ. Em giữ bản gốc cô lập dưới quyền người phụ trách cho tới khi có quyết định cuối về bằng chứng.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-10-1-cis", "10.1 — CIS Benchmarks: Ubuntu, Docker, Kubernetes", "10.1 — CIS Benchmark: Ubuntu, Docker, Kubernetes"),
  lien: [
    link("incident-response", "ir-6-2-cam-mau", "Containing an incident", "Cầm máu khi có sự cố"),
    link("blue-team-siem", "siem-9-5-container-cloud", "Evidence in containers and cloud", "Bằng chứng trong container và cloud"),
  ],
});
