import { bai, p, h, loi, soDo, chay, link } from './_chung.mjs';

export default bai({
  lead: ["A LabFlow deployment opens SSH to the whole internet. An automated repair removes the rule, but the next deployment puts it back. Meanwhile a worker is running out of disk space. You’ll design a response for each fault, decide when to stop automatic retries and leave enough evidence for the next engineer to understand every change.","Một lần triển khai LabFlow mở SSH cho cả Internet. Hệ thống tự xoá luật nhưng lần triển khai sau lại thêm vào. Cùng lúc một máy xử lý sắp hết đĩa. Bạn sẽ thiết kế phản ứng cho từng lỗi, quyết định lúc dừng thử tự động và để lại đủ bằng chứng cho kỹ sư ca sau hiểu mọi thay đổi."],
  noiDung: [
    h("Two ways to discover a problem",
      "Hai cách phát hiện vấn đề"),
    p("Automatic remediation means letting a system apply a predefined correction when it finds a known fault. Think of a guard who hears a door open and checks it immediately. A second guard walks the building and checks every door against the rules. The first reacts to a new event, while the second can find a door left open last month.",
      "Tự khắc phục (automatic remediation) nghĩa là cho hệ thống áp dụng cách sửa định trước khi thấy lỗi đã biết. Hình dung người bảo vệ nghe tiếng cửa mở rồi tới kiểm tra ngay. Người thứ hai đi tuần và so từng cửa với nội quy. Người đầu phản ứng với sự kiện mới, người sau có thể tìm cửa bỏ mở từ tháng trước."),
    p("EventBridge can route a CloudTrail API event or a CloudWatch alarm transition to a handler. Lambda suits a short decision that needs custom code. Systems Manager Automation runs a runbook, a document describing a sequence of steps with inputs, permissions and failure handling. Choose the route according to the work and the evidence needed before acting.",
      "EventBridge có thể chuyển sự kiện API từ CloudTrail hoặc lần đổi trạng thái cảnh báo CloudWatch tới bên xử lý. Lambda hợp với quyết định ngắn cần mã riêng. Systems Manager Automation chạy runbook, tài liệu mô tả chuỗi bước với đầu vào, quyền và cách xử lý lỗi. Chọn đường theo công việc và bằng chứng cần có trước khi hành động."),
    p("AWS Config evaluates recorded resource configurations against rules. A remediation action associates a failed evaluation with a corrective runbook. A team can review a finding before starting repair or configure automatic execution for a well-understood case. Check that the recorder covers the relevant resource type and that the rule applies to the intended accounts and Regions.",
      "AWS Config đánh giá cấu hình tài nguyên đã ghi theo luật. Hành động khắc phục (remediation action) gắn kết quả vi phạm với runbook sửa lỗi. Đội có thể xem phát hiện trước khi sửa hoặc cấu hình tự chạy cho trường hợp đã hiểu rõ. Kiểm tra bộ ghi bao phủ đúng loại tài nguyên và luật áp dụng cho tài khoản, vùng dự kiến."),
    h("Closing one unsafe rule",
      "Đóng đúng một luật nguy hiểm"),
    p("A security group controls permitted traffic. In the lecture example, an inbound rule allows TCP port 22 from 0.0.0.0/0, which covers all IPv4 addresses. The team wants to remove that exposure while preserving the public web rule on port 443. Start by matching the authorisation API event and extracting the affected group identifier.",
      "Nhóm bảo mật kiểm soát lưu lượng được phép. Trong ví dụ lời giảng, luật vào cho phép TCP cổng 22 từ 0.0.0.0/0, tức mọi địa chỉ IPv4. Đội muốn bỏ quyền ấy nhưng giữ luật web công khai ở cổng 443. Bắt đầu bằng cách khớp sự kiện API cấp quyền rồi lấy mã nhóm bị ảnh hưởng."),
    p("Read the group again using the repair role. A request can contain several permissions, and a range can include port 22 without starting there. Check the protocol, range, source and any valid exception. If the change was denied or the rule is already gone, record a no-op, meaning that no change was needed.",
      "Đọc lại nhóm bằng vai trò sửa lỗi. Một yêu cầu có thể chứa nhiều quyền và dải cổng có thể bao gồm 22 mà không bắt đầu ở đó. Kiểm tra giao thức, dải, nguồn và ngoại lệ hợp lệ. Nếu thay đổi bị từ chối hoặc luật đã mất, ghi kết quả no-op, nghĩa là không cần sửa."),
    p("Remove only the identified permission when the policy authorises that action. A broad range may include other essential services, so route ambiguous cases for review. Check IPv6 exposure separately. After repair, read back the group and verify the intended web access remains available.",
      "Chỉ gỡ quyền đã xác định khi chính sách cho phép hành động ấy. Dải rộng có thể chứa dịch vụ thiết yếu khác nên chuyển trường hợp mơ hồ cho người xét. Kiểm tra riêng quyền truy cập IPv6. Sửa xong, đọc lại nhóm rồi xác minh đường web dự kiến vẫn dùng được."),
    soDo("A[Event or finding] --> B[Read current state]\n  B --> C[Check scope and budget]\n  C --> D[Repair] --> E[Verify]\n  C --> F[Review]\n  E --> G[Record result]",
      "A[Sự kiện hoặc phát hiện] --> B[Đọc trạng thái mới]\n  B --> C[Kiểm tra phạm vi và số lượt]\n  C --> D[Sửa] --> E[Xác minh]\n  C --> F[Duyệt]\n  E --> G[Ghi kết quả]"),
    h("Finding older violations",
      "Tìm vi phạm cũ"),
    p("The restricted-ssh managed rule is an example to check against the required policy. Review its scope and the runbook parameters before enabling remediation. Pass the evaluated resource identifier to the document and use a dedicated Automation role with only the required read and change permissions. A stale evaluation can arrive after someone has already corrected the resource, so the runbook must check again.",
      "Luật quản lý sẵn restricted-ssh là ví dụ cần đối chiếu với chính sách yêu cầu. Rà phạm vi và tham số runbook trước khi bật khắc phục. Chuyển mã tài nguyên được đánh giá cho tài liệu và dùng vai trò Automation riêng chỉ có quyền đọc và sửa cần thiết. Kết quả đánh giá cũ có thể đến sau khi người khác đã sửa nên runbook phải kiểm tra lại."),
    p("MaximumAutomaticAttempts limits automatic attempts counted within the window configured by RetryAttemptSeconds. Repeated failures can produce a remediation exception requiring investigation. Read the execution history and fix the cause before clearing an exception. A retry setting alone cannot protect you from a separate deployment that keeps restoring the bad rule.",
      "MaximumAutomaticAttempts giới hạn lượt tự thử được đếm trong cửa sổ do RetryAttemptSeconds đặt. Thất bại lặp lại có thể tạo ngoại lệ khắc phục cần điều tra. Đọc lịch sử thực thi và sửa nguyên nhân trước khi gỡ ngoại lệ. Chỉ đặt thử lại không đủ bảo vệ khi đường triển khai riêng liên tục khôi phục luật sai."),
    h("Cleaning a full disk",
      "Dọn ổ đĩa đầy"),
    p("The CloudWatch agent from chapter five can report filesystem usage. A sustained high reading can trigger a runbook that checks the mount and identifies approved cleanup candidates. The lecture uses system logs older than seven days and temporary files older than two as examples. Actual retention and application ownership must decide what is safe to remove.",
      "CloudWatch agent ở chương năm có thể báo mức dùng hệ thống tệp. Số đo cao kéo dài có thể kích hoạt runbook kiểm tra điểm gắn ổ và tìm ứng viên được phép dọn. Lời giảng lấy ví dụ log hệ thống cũ hơn bảy ngày và tệp tạm cũ hơn hai ngày. Hạn giữ thực tế và chủ ứng dụng phải quyết định thứ nào được phép xoá."),
    p("Read the Automation document from the top. The schema version defines its format, assumeRole selects the identity for execution and parameters identify the intended machine. The steps can invoke a constrained command, check its result and measure free space again. Stop and notify an engineer if the gain is too small or the evidence is incomplete.",
      "Đọc tài liệu Automation từ đầu. Phiên bản lược đồ định nghĩa định dạng, assumeRole chọn danh tính thực thi và parameters xác định máy đích. Các bước có thể gọi lệnh giới hạn phạm vi, xét kết quả và đo lại chỗ trống. Dừng rồi báo kỹ sư nếu giải phóng quá ít hoặc thiếu bằng chứng."),
    loi("The team deletes every large log because it expects the application to recreate it. It can lose audit evidence and an open file may still occupy disk space. Use approved paths and rotation rules, protect active files and verify the filesystem after the cleanup.",
      "Đội xoá mọi log lớn vì nghĩ ứng dụng sẽ tạo lại. Đội có thể mất bằng chứng kiểm toán và tệp đang mở vẫn có thể chiếm đĩa. Dùng đường dẫn cùng luật xoay log đã duyệt, bảo vệ tệp đang hoạt động rồi xác minh hệ thống tệp sau khi dọn."),
    h("Breaking the repair loop",
      "Chặn vòng lặp tự sửa"),
    p("A broad rule can react to the repair’s own API call. Exclude the repair identity from that trigger and make the handler idempotent, meaning that repeating the same operation leaves the desired state unchanged. Record processed events and coordinate concurrent work on the same resource. A duplicate event should cause no second mutation.",
      "Luật rộng có thể phản ứng với chính lời gọi API của bộ sửa. Loại danh tính sửa khỏi điều kiện kích hoạt và làm bên xử lý có tính lũy đẳng (idempotent), nghĩa là lặp thao tác vẫn giữ nguyên trạng thái mong muốn. Ghi sự kiện đã xử lý và phối hợp việc chạy đồng thời trên cùng tài nguyên. Sự kiện trùng không nên gây thêm thay đổi."),
    p("A different loop occurs when the infrastructure template in Git keeps reopening SSH. This difference between declared and actual configuration is drift. Limit attempts per resource over a time window, cap concurrency and give the duty engineer an emergency stop. Correct the template and review the next deployment before resuming automation.",
      "Vòng lặp khác xảy ra khi mẫu hạ tầng trong Git liên tục mở lại SSH. Sai khác giữa cấu hình khai báo và thực tế gọi là drift. Giới hạn số lượt theo tài nguyên trong cửa sổ thời gian, chặn mức đồng thời và cấp công tắc dừng khẩn cho người trực. Sửa mẫu rồi xem lần triển khai tiếp theo trước khi bật lại tự động."),
    p("For each attempt record the trigger, resource, action and verified result, including failures and skipped changes. Notify the owner with an execution reference. If urgent access is necessary, consider Session Manager or a narrowly scoped exception with an owner and expiry.",
      "Mỗi lượt ghi nguyên nhân kích hoạt, tài nguyên, hành động và kết quả đã xác minh, kể cả lỗi và lượt bỏ qua. Báo chủ tài nguyên kèm mã thực thi. Nếu cần truy cập khẩn, cân nhắc Session Manager hoặc ngoại lệ phạm vi hẹp có người chịu trách nhiệm và hạn hết hiệu lực."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["In Node, model a group with public web access and an unsafe SSH permission. Feed a new event, a duplicate, the repair’s own event and two fresh deployments that reopen SSH.","Trong Node, mô phỏng nhóm có quyền web công khai và quyền SSH nguy hiểm. Đưa vào sự kiện mới, bản trùng, sự kiện do bộ sửa tạo và hai lượt triển khai mới mở lại SSH."],
    ["Allow two repairs in one simulated window. Print every decision and check that the web rule survives. Explain what the duty engineer must do when the limit is reached.","Cho phép hai lần sửa trong một cửa sổ mô phỏng. In từng quyết định rồi kiểm tra luật web còn. Giải thích người trực phải làm gì khi chạm giới hạn."],
    ["Add a case where the group was already fixed. Sketch a disk runbook that stops when a file belongs to an active job. Keep all changes in memory.","Thêm trường hợp nhóm đã được sửa. Phác runbook dọn đĩa dừng khi tệp thuộc tác vụ đang chạy. Giữ mọi thay đổi trong bộ nhớ."],
  ],
  giai: [
    chay(`const group = new Set(["web", "ssh"])
const seen = new Set()
let attempts = 0
for (const [id, actor] of [["A","user"], ["A","user"], ["B","repair"],
                           ["C","check"], ["D","deploy"], ["E","deploy"]]) {
  if (actor === "deploy") group.add("ssh")
  let result = "skip"
  if (actor !== "repair" && !seen.has(id) && group.has("ssh")) {
    result = "escalate"
    if (attempts < 2) {
      group.delete("ssh")
      attempts++
      result = "fixed"
    }
  }
  seen.add(id)
  console.log(id, result, [...group].join(","))
}`, `A fixed web
A skip web
B skip web
C skip web
D fixed web
E escalate web,ssh`),
    p("The set stores the current permissions and the second set remembers processed identifiers. The loop simulates deployments before evaluating the guard conditions. It skips the repair actor and duplicates, checks the live rule and only then spends an attempt. The counter represents one window for one group.",
      "Tập đầu lưu quyền hiện tại, tập sau nhớ mã đã xử lý. Vòng lặp mô phỏng triển khai trước khi xét điều kiện chặn. Nó bỏ qua bên sửa và bản trùng, kiểm tra luật hiện tại rồi mới dùng một lượt. Bộ đếm tượng trưng một cửa sổ cho một nhóm."),
    p("The final deployment leaves SSH open and requires immediate escalation. Pause the offending deployment, arrange an approved correction and verify the group before restarting automation. In a real system the counters and locks must survive process restarts and coordinate workers.",
      "Lần triển khai cuối để SSH mở và cần báo cấp trên ngay. Tạm dừng đường triển khai gây lỗi, thu xếp sửa theo phê duyệt rồi xác minh nhóm trước khi bật lại tự động. Trong hệ thống thật, bộ đếm và khoá phải tồn tại qua lần khởi động lại và phối hợp các tiến trình."),
  ],
  tuKiem: [
    [["Why check current state again?","Sao kiểm tra lại trạng thái?"],
      ["An event can be late or duplicated. A fresh read prevents an unnecessary change based on stale evidence.","Sự kiện có thể đến muộn hoặc trùng. Đọc mới giúp tránh sửa thừa dựa vào bằng chứng cũ."]],
    [["Can an identity filter stop template drift?","Lọc danh tính chặn được drift từ mẫu không?"],
      ["The deployment uses another identity. Fix the source template and limit repeated repairs while the team investigates.","Triển khai dùng danh tính khác. Sửa mẫu nguồn và giới hạn lượt sửa lặp khi đội điều tra."]],
    [["Why preserve active files?","Sao giữ tệp đang dùng?"],
      ["A running job may depend on them. Removing a name can also fail to release space while the file remains open.","Tác vụ đang chạy có thể cần chúng. Xoá tên tệp cũng có thể chưa giải phóng chỗ khi tệp còn mở."]],
    [["What does a failed verification mean?","Xác minh thất bại nghĩa là gì?"],
      ["The requested outcome remains uncertain. Record the evidence and escalate rather than reporting successful repair.","Kết quả mong muốn còn chưa chắc. Ghi bằng chứng và báo cấp trên thay vì báo sửa thành công."]],
  ],
  phongVan: [
    [["EventBridge or Config for SSH exposure?","Em chọn EventBridge hay Config khi SSH mở?"],
      ["“I’d use EventBridge for a quick check on new changes and Config for existing violations. Both paths would share a guarded repair so they cannot fight over the same rule.”","“Em dùng EventBridge kiểm tra nhanh thay đổi mới và Config tìm vi phạm có sẵn. Hai đường dùng chung cách sửa có chốt để khỏi tranh nhau cùng luật.”"]],
    [["How do you stop a repair loop?","Em chặn vòng lặp sửa thế nào?"],
      ["“I’d stop repeated execution and check who keeps making the change. If it’s our pipeline, I’d fix the template and verify the next rollout. I’d keep an attempt limit and a manual stop in place.”","“Em dừng chạy lặp rồi xem ai liên tục thay đổi. Nếu là pipeline của đội, em sửa mẫu và xác minh lần phát hành sau. Em duy trì giới hạn lượt thử và công tắc dừng tay.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-6-3-incident-manager", "Plan the human response when automation stops.", "Lập kế hoạch cho người trực khi tự động dừng."),
  lien: [link("aws-devops-pro", "adp-4-3-run-command-automation", "Automation · Runbooks", "Automation · Runbook"),
    link("incident-response", "ir-3-4-tu-dong", "Incident response · Automation", "Ứng phó sự cố · Tự động hoá")],
});
