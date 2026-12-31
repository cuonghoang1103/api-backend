import { bai, p, h, loi, soDo, chay, link } from './_chung.mjs';

export default bai({
  lead: ["A LabFlow deployment opens SSH to the whole internet. An automated repair removes the rule, but the next deployment puts it back. Meanwhile a worker is running out of disk space. You’ll design a response for each fault, decide when to stop automatic retries and leave enough evidence for the next engineer to understand every change.","Một lần triển khai LabFlow mở SSH cho cả Internet. Hệ thống tự xoá luật nhưng lần triển khai sau lại thêm vào. Cùng lúc một máy xử lý sắp hết đĩa. Bạn sẽ thiết kế phản ứng cho từng lỗi, quyết định lúc dừng thử tự động và để lại đủ bằng chứng cho kỹ sư ca sau hiểu mọi thay đổi."],
  noiDung: [
    h("Two ways to discover a problem",
      "Hai cách phát hiện vấn đề"),
    p("Automatic remediation means letting a system apply a predefined correction when it finds a known fault. Think of a guard who hears a door open and checks it immediately. A second guard walks the building and checks every door against the rules. The first reacts to a new event, while the second can find a door left open last month.",
      "Tự khắc phục (automatic remediation) nghĩa là cho hệ thống áp dụng cách sửa định trước khi thấy lỗi đã biết. Hình dung người bảo vệ nghe tiếng cửa mở rồi tới kiểm tra ngay. Người thứ hai đi tuần và so từng cửa với nội quy. Người đầu phản ứng với sự kiện mới, người sau có thể tìm cửa bỏ mở từ tháng trước."),
    p("For LabFlow, the first guard is an EventBridge rule that reacts when CloudTrail reports a change to the security group. If all you need is a quick check of the new permission, a Lambda function can read the group and decide whether to act. For the disk problem, a CloudWatch alarm can start a Systems Manager Automation <strong>runbook</strong> that measures the space, runs an approved cleanup and checks the result before deciding what to do next.",
      "Ở LabFlow, người bảo vệ thứ nhất là luật EventBridge phản ứng khi CloudTrail báo có thay đổi nhóm bảo mật. Nếu chỉ cần kiểm tra nhanh quyền vừa thêm, một hàm Lambda có thể đọc nhóm rồi quyết định có sửa không. Với ổ đĩa sắp đầy, cảnh báo CloudWatch có thể khởi động <strong>runbook</strong> của Systems Manager Automation, tức bản hướng dẫn từng bước để đo dung lượng, dọn phần đã duyệt rồi kiểm tra kết quả trước khi quyết định làm gì tiếp."),
    p("What about the group that was already open when you created the rule? That is where the second guard, <strong>AWS Config</strong>, comes in. It compares recorded configurations with your rules, so it can find an old violation without waiting for another API call. You can attach a corrective runbook to the finding and start it by hand while the team is still learning which cases are safe to automate.",
      "Còn nhóm đã mở sẵn lúc bạn tạo luật thì sao? Đó là việc của người bảo vệ thứ hai, <strong>AWS Config</strong>. Dịch vụ so cấu hình đã ghi với luật bạn đặt nên có thể tìm vi phạm cũ mà khỏi chờ lời gọi API mới. Bạn có thể gắn runbook sửa lỗi với kết quả đánh giá rồi chạy bằng tay trong lúc đội còn đang tìm hiểu trường hợp nào đủ an toàn để tự động hoá."),
    h("Closing one unsafe rule",
      "Đóng đúng một luật nguy hiểm"),
    p("A security group controls permitted traffic. In the lecture example, an inbound rule allows TCP port 22 from 0.0.0.0/0, which covers all IPv4 addresses. The team wants to remove that exposure while preserving the public web rule on port 443. Start by matching the authorisation API event and extracting the affected group identifier.",
      "Nhóm bảo mật kiểm soát lưu lượng được phép. Trong ví dụ lời giảng, luật vào cho phép TCP cổng 22 từ 0.0.0.0/0, tức mọi địa chỉ IPv4. Đội muốn bỏ quyền ấy nhưng giữ luật web công khai ở cổng 443. Bắt đầu bằng cách khớp sự kiện API cấp quyền rồi lấy mã nhóm bị ảnh hưởng."),
    p("Imagine the deployment request lists a web rule first and SSH second. If your function reads only the first entry, it will miss the exposure. Read the current group with the repair role and check each protocol, source and port range, since a range beginning below 22 can still include it. If someone already removed the rule, record a <strong>no-op</strong> so the next engineer knows the check ran and found nothing to change.",
      "Hình dung yêu cầu triển khai liệt kê luật web trước, SSH sau. Nếu hàm chỉ đọc mục đầu tiên thì sẽ bỏ sót chỗ hở. Bạn dùng vai trò sửa lỗi đọc nhóm hiện tại rồi xét từng giao thức, nguồn và dải cổng, vì dải bắt đầu dưới 22 vẫn có thể chứa cổng ấy. Nếu ai đó đã xoá luật, bạn ghi kết quả <strong>no-op</strong> để kỹ sư ca sau biết hệ thống đã kiểm tra và không cần sửa gì."),
    p("Remove only the identified permission when the policy authorises that action. A broad range may include other essential services, so route ambiguous cases for review. Check IPv6 exposure separately. After repair, read back the group and verify the intended web access remains available.",
      "Chỉ gỡ quyền đã xác định khi chính sách cho phép hành động ấy. Dải rộng có thể chứa dịch vụ thiết yếu khác nên chuyển trường hợp mơ hồ cho người xét. Kiểm tra riêng quyền truy cập IPv6. Sửa xong, đọc lại nhóm rồi xác minh đường web dự kiến vẫn dùng được."),
    soDo("A[Event or finding] --> B[Read current state]\n  B --> C[Check scope and budget]\n  C --> D[Repair] --> E[Verify]\n  C --> F[Review]\n  E --> G[Record result]",
      "A[Sự kiện hoặc phát hiện] --> B[Đọc trạng thái mới]\n  B --> C[Kiểm tra phạm vi và số lượt]\n  C --> D[Sửa] --> E[Xác minh]\n  C --> F[Duyệt]\n  E --> G[Ghi kết quả]"),
    h("Finding older violations",
      "Tìm vi phạm cũ"),
    p("For SSH, start by checking whether the managed rule <code>restricted-ssh</code> covers the groups LabFlow wants to protect. The recorder must include those groups, and the remediation action must pass the evaluated group’s identifier to the runbook. Give the Automation role permission to inspect the group and remove the offending permission. If the evaluation is an hour old, the runbook still needs to read the group again before acting.",
      "Với SSH, bạn bắt đầu bằng cách xem luật có sẵn <code>restricted-ssh</code> có bao phủ các nhóm LabFlow muốn bảo vệ không. Bộ ghi phải theo dõi những nhóm ấy và hành động khắc phục phải truyền mã nhóm vừa được đánh giá cho runbook. Bạn cấp cho vai trò Automation quyền xem nhóm và gỡ quyền gây vi phạm. Nếu kết quả đánh giá đã cách đây một giờ thì runbook vẫn cần đọc lại nhóm trước khi sửa."),
    p("Suppose the runbook keeps failing because it cannot change the group. <code>MaximumAutomaticAttempts</code> sets the number of attempts and <code>RetryAttemptSeconds</code> defines the time window in which Config counts them. Repeated failures can lead to a remediation exception, so read the failed execution and fix the missing permission before clearing it. These settings will not stop a different pipeline from reopening the group tomorrow.",
      "Giả sử runbook cứ lỗi vì thiếu quyền sửa nhóm. <code>MaximumAutomaticAttempts</code> đặt số lượt thử, còn <code>RetryAttemptSeconds</code> đặt khoảng thời gian Config dùng để đếm các lượt ấy. Thất bại lặp lại có thể tạo ngoại lệ khắc phục, nên bạn đọc lần chạy lỗi và sửa quyền còn thiếu trước khi gỡ ngoại lệ. Hai thiết lập này không ngăn được đường triển khai khác mở lại nhóm vào ngày mai."),
    h("Cleaning a full disk",
      "Dọn ổ đĩa đầy"),
    p("The CloudWatch agent from chapter five can report filesystem usage. A sustained high reading can trigger a runbook that checks the mount and identifies approved cleanup candidates. The lecture uses system logs older than seven days and temporary files older than two as examples. Actual retention and application ownership must decide what is safe to remove.",
      "CloudWatch agent ở chương năm có thể báo mức dùng hệ thống tệp. Số đo cao kéo dài có thể kích hoạt runbook kiểm tra điểm gắn ổ và tìm ứng viên được phép dọn. Lời giảng lấy ví dụ log hệ thống cũ hơn bảy ngày và tệp tạm cũ hơn hai ngày. Hạn giữ thực tế và chủ ứng dụng phải quyết định thứ nào được phép xoá."),
    p("How does the runbook know which disk it may touch? Read the document from the top. The schema version tells Automation how to interpret the file, <code>assumeRole</code> selects the identity to use and the parameters identify the machine. The steps can then check the mount, clean only approved files and measure the gain. If the disk is still nearly full, call the owner instead of expanding the search to other directories.",
      "Runbook biết được phép đụng ổ nào bằng cách nào? Bạn đọc tài liệu từ trên xuống. Phiên bản lược đồ cho Automation biết cách đọc tệp, <code>assumeRole</code> chọn danh tính sẽ dùng, còn các tham số chỉ máy đích. Sau đó từng bước kiểm tra điểm gắn ổ, chỉ dọn tệp đã duyệt rồi đo xem giải phóng được bao nhiêu. Nếu ổ vẫn gần đầy, bạn gọi chủ dịch vụ thay vì mở rộng tìm kiếm sang thư mục khác."),
    loi("The team deletes every large log because it expects the application to recreate it. It can lose audit evidence and an open file may still occupy disk space. Use approved paths and rotation rules, protect active files and verify the filesystem after the cleanup.",
      "Đội xoá mọi log lớn vì nghĩ ứng dụng sẽ tạo lại. Đội có thể mất bằng chứng kiểm toán và tệp đang mở vẫn có thể chiếm đĩa. Dùng đường dẫn cùng luật xoay log đã duyệt, bảo vệ tệp đang hoạt động rồi xác minh hệ thống tệp sau khi dọn."),
    h("Breaking the repair loop",
      "Chặn vòng lặp tự sửa"),
    p("Suppose the repair removes SSH and its own API call triggers the same function. Exclude the repair identity from that trigger, then make the function <strong>idempotent</strong> so repeating the same operation leaves the group in the desired state. Remember which events you have processed and let only one worker change a group at a time. Otherwise two workers can both read the open rule before either has removed it.",
      "Giả sử bộ sửa gỡ SSH rồi chính lời gọi API ấy lại kích hoạt hàm. Bạn loại danh tính của bộ sửa khỏi điều kiện kích hoạt, sau đó làm cho hàm có tính <strong>lũy đẳng</strong> (idempotent), tức chạy lại cùng thao tác thì nhóm vẫn ở trạng thái mong muốn. Bạn lưu mã sự kiện đã xử lý và chỉ cho một tiến trình sửa nhóm tại một thời điểm. Nếu không, cả hai tiến trình có thể cùng thấy luật đang mở trước khi bên nào kịp xoá."),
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
    p("The first set starts with web and SSH, while the empty set remembers event IDs. The loop adds SSH back whenever the actor is deploy, then checks who sent the event, whether it has already run and whether SSH is still open. This explains why the duplicate A, the repair B and the inspection C all skip for different reasons. The next block spends one attempt only when it removes SSH, and the last line prints what remains.",
      "Tập đầu có web và SSH, còn tập rỗng dùng để nhớ mã sự kiện. Vòng lặp thêm lại SSH mỗi khi bên gọi là deploy, rồi xem ai gửi, sự kiện đã xử lý chưa và SSH còn mở không. Vì thế bản trùng A, lượt sửa B và lượt kiểm tra C đều bị bỏ qua nhưng mỗi lượt vì một lý do khác. Khối tiếp chỉ tính một lượt thử khi thật sự gỡ SSH, còn dòng cuối in các quyền còn lại."),
    p("A and D use up both attempts. When E reopens SSH, the script prints escalate and leaves the web rule and SSH visible. The duty engineer now needs to pause the deployment, arrange an approved fix and correct the template before restarting automation. In production the attempt counter and the lock must survive restarts so a new worker cannot start the same loop from zero.",
      "A và D dùng hết hai lượt. Khi E mở lại SSH, mã in escalate và cho bạn thấy cả web lẫn SSH vẫn còn. Người trực lúc này cần tạm dừng triển khai, thu xếp sửa theo phê duyệt rồi sửa mẫu trước khi bật lại tự động. Trong môi trường thật, bộ đếm và khoá phải tồn tại qua lần khởi động lại để tiến trình mới khỏi bắt đầu vòng lặp từ số không."),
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
