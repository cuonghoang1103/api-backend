import { bai, h, p, loi, soDo, chay, link, mau } from "./_chung.mjs";
export default bai({
  lead: ["LabFlow’s last review left a logging exception open. This morning the operator has three reports, and the one with the most failures comes from a worker that handles only test jobs. You’ll work out which evidence deserves immediate attention, how to rerun the checks, and how to explain a change in the results without overstating what improved.",
      "Sau lần rà soát trước, LabFlow còn một ngoại lệ về ghi log. Sáng nay người trực có ba báo cáo, trong đó bản có nhiều mục trượt nhất lại đến từ node chỉ chạy việc thử. Bạn sẽ chọn việc cần xử lý trước, lập lịch kiểm lại và giải thích kết quả thay đổi mà không nói quá phần đã cải thiện."],
  noiDung: [
    h("Three tools, three views of the same service", "Ba công cụ nhìn vào cùng một dịch vụ"),
    p("The booking API runs in Docker on Ubuntu, and a Kubernetes worker sends reminders. A missed reminder is annoying, but a change to the booking database could affect every customer. Before sorting findings, identify the machines and services behind each report and record which ones hold customer data.",
      "API đặt lịch chạy trong Docker trên Ubuntu, còn một node Kubernetes gửi lời nhắc. Bỏ sót một lời nhắc gây phiền, nhưng thay đổi nhầm cơ sở dữ liệu đặt lịch có thể ảnh hưởng mọi khách hàng. Trước khi sắp thứ tự phát hiện, bạn xác định máy và dịch vụ đứng sau từng báo cáo rồi ghi nơi nào giữ dữ liệu khách."),
    p("Lynis audits the operating system and reports warnings and suggestions about areas such as logging, authentication and installed software. A suggestion might fit a general-purpose machine poorly, so read the observation and check the service’s actual requirements. Keep the original test identifier when you turn it into a task for the operator.",
      "Lynis kiểm tra hệ điều hành, đưa ra cảnh báo và đề xuất về những phần như ghi log, xác thực và phần mềm đã cài. Có đề xuất dành cho máy đa dụng nhưng khó áp vào máy chuyên chạy một dịch vụ, nên bạn đọc quan sát rồi kiểm nhu cầu thực tế. Khi chuyển thành việc cho người trực, bạn giữ mã phép kiểm gốc."),
    p("Docker Bench for Security looks at the Docker host, daemon and containers against security recommendations. A report about an unrestricted socket becomes urgent if a build job under another team’s control can use it. Ask who can reach the daemon and under what identity before deciding how widely the finding applies.",
      "Docker Bench for Security xem máy chạy Docker, daemon và container theo các khuyến nghị bảo mật. Báo cáo về socket không giới hạn quyền trở nên cấp bách nếu một job build do đội khác điều khiển dùng được nó. Bạn hỏi ai tiếp cận được daemon và bằng danh tính nào để biết phạm vi ảnh hưởng."),
    p("On the reminder cluster, kube-bench reads local configuration and compares it with a CIS benchmark. A worker report can tell you about the kubelet, but the API server configuration lives elsewhere. On a managed cluster you can inspect only the workers this way, so ask the provider for evidence about the control plane.",
      "Trên cụm nhắc lịch, kube-bench đọc cấu hình cục bộ rồi so với bộ CIS. Báo cáo node xử lý cho bạn biết về kubelet, còn cấu hình API server nằm ở nơi khác. Với cụm được quản lý, bạn chỉ kiểm được node xử lý theo cách này, còn phần control plane cần xin bằng chứng từ nhà cung cấp."),
    p("What if the cluster is newer than the scanner? As of December 31, 2026, kube-bench 0.17.0 maps up to Kubernetes 1.35 with CIS 2.0 and silently falls back to the nearest benchmark for newer clusters. Docker Bench still follows CIS Docker 1.6.0 even though CIS has published 1.9.1, so record the benchmark actually used next to each result.",
      "Nếu cụm mới hơn máy quét thì sao? Tính đến 31/12/2026, kube-bench 0.17.0 ánh xạ tới Kubernetes 1.35 với CIS 2.0, gặp cụm mới hơn thì lặng lẽ lùi về bộ gần nhất. Docker Bench vẫn theo CIS Docker 1.6.0 dù CIS đã phát hành 1.9.1, nên bạn ghi bản chuẩn thực sự dùng cạnh từng kết quả."),
    h("Before you run an audit", "Trước khi chạy kiểm toán"),
    p("Use a disposable machine or cluster you own, with a known recovery path. These tools can require access to sensitive files and administrative interfaces, and even a read-only mount of a daemon socket can give the process considerable authority. Review the tool’s source and distribution, pin a trusted release and keep its reports somewhere only the review team can read.",
      "Bạn dùng máy hoặc cụm thử do mình sở hữu, có đường khôi phục đã biết. Các công cụ có thể cần truy cập tệp nhạy cảm và giao diện quản trị, ngay cả gắn socket daemon ở chế độ chỉ đọc cũng có thể trao quyền lớn cho tiến trình. Bạn xem nguồn phát hành, ghim bản đáng tin và giữ báo cáo ở nơi chỉ đội rà soát đọc được."),
    p("These commands are for reading only and have not been run here. Each uses sudo because an ordinary account may miss checks or fail to read protected files. On your own lab machine, check the source of the installed tools first and run the middle line from the reviewed Docker Bench directory.",
      "Các lệnh dưới đây dùng để đọc hiểu, chưa chạy. Cả ba dùng sudo vì tài khoản thường có thể bỏ sót phép kiểm hoặc không đọc được tệp được bảo vệ. Trên máy lab riêng, bạn kiểm nguồn công cụ đã cài trước rồi chạy dòng giữa từ thư mục Docker Bench đã xem xét."),
    mau('bash', `sudo lynis audit system
sudo sh docker-bench-security.sh
sudo kube-bench --exit-code 1`),
    p("The first line asks Lynis to audit the system, so it belongs on the Ubuntu host. The second runs the Docker Bench script with sh on the machine running Docker. The last invokes kube-bench on a cluster node and asks it to exit with status 1 when checks fail, because its default is to return 0 even when the report contains FAIL.",
      "Dòng đầu yêu cầu Lynis kiểm hệ thống nên bạn dùng trên máy Ubuntu. Dòng hai dùng sh gọi script Docker Bench ở máy chạy Docker. Dòng cuối gọi kube-bench trên node của cụm và yêu cầu trả mã 1 khi có mục trượt, vì mặc định công cụ trả 0 kể cả khi báo cáo có FAIL."),
    h("When a warning needs a person", "Khi cảnh báo cần người xem"),
    p("Imagine the LabFlow operator sees WARN next to the Docker socket. Docker Bench prints PASS, WARN, INFO and NOTE, and a failed check appears as WARN because there is no FAIL label. In kube-bench a FAIL marks a mismatch and a WARN usually calls for manual review, while Lynis presents warnings and suggestions.",
      "Giả sử người trực LabFlow thấy WARN cạnh mục socket Docker. Docker Bench in PASS, WARN, INFO và NOTE, trong đó mục trượt được ghi là WARN vì công cụ không có nhãn FAIL. Với kube-bench, FAIL báo chỗ lệch, WARN thường cần kiểm tay, còn Lynis đưa cảnh báo và đề xuất."),
    p("How did the job turn green if there was a warning? Lynis defaults to <code>error-on-warnings=no</code>, so a successful run can still leave work for the operator. If you want CI to stop a release, configure the exit status or count failed checks in the report, and keep the diagnostic messages so a missing file cannot pass for a clean scan.",
      "Vì sao job vẫn xanh khi có cảnh báo? Lynis mặc định đặt <code>error-on-warnings=no</code>, nên chạy xong vẫn có thể còn việc cho người trực. Muốn CI chặn phát hành, bạn đặt mã thoát hoặc đếm mục trượt trong báo cáo rồi giữ thông báo chẩn đoán để khi thiếu tệp còn nhận ra lượt quét chưa đủ."),
    soDo("R[Raw reports] --> S[Match host and rule]\n  S --> M[Manual review]\n  S --> F[Fix confirmed risk]\n  F --> T[Repeat the same check]",
      "R[Báo cáo gốc] --> S[Ghép máy và luật]\n  S --> M[Người kiểm lại]\n  S --> F[Sửa rủi ro đã xác nhận]\n  F --> T[Lặp phép kiểm cũ]"),
    p("Imagine one warning about who can administer Docker and six failures about unused services on a worker. You discover that the socket is reachable from an untrusted task, while the services are disabled and the scanner saw only their installed files. Contain the access first, then verify the service states and document the discrepancy for the next reviewer.",
      "Giả sử có một cảnh báo về quyền quản trị Docker và sáu mục trượt về dịch vụ không dùng trên node. Bạn phát hiện tác vụ không đáng tin tiếp cận được socket, còn các dịch vụ đã tắt và máy quét chỉ thấy tệp cài đặt. Bạn giới hạn quyền trước, rồi xác minh trạng thái dịch vụ và ghi lại chỗ lệch cho người kiểm sau."),
    loi("An operator counts every warning as a pass because the tool didn’t label it a failure. The team then reports that logging is healthy even though nobody checked whether the records arrive. Ask someone to trace a harmless test event from the host to the protected log store.",
      "Người trực tính mọi cảnh báo là đạt vì công cụ không ghi là trượt. Thế là đội báo ghi log tốt dù chưa ai kiểm bản ghi có tới nơi không. Bạn nhờ một người lần theo sự kiện thử vô hại từ máy đến kho log được bảo vệ."),
    h("Keep the comparison fair", "So sánh trên cùng mặt bằng"),
    p("A scheduled job in cron can audit a stable host each week, while a protected CI job can collect a report after a change to the cluster. Give each run a time, target, tool release, benchmark edition and profile. Alert on a missed run as well as a new failure, so an empty inbox has a meaning you can verify.",
      "Job định kỳ trong cron có thể kiểm máy ổn định mỗi tuần, còn job CI được bảo vệ có thể thu báo cáo sau khi đổi cụm. Bạn gắn mỗi lượt với thời gian, đích, bản công cụ, bản chuẩn và profile. Báo động cả khi lỡ lượt chạy lẫn khi có lỗi mới để biết vì sao hộp thư trống."),
    p("Compare by target and control identifier rather than by line number. When the benchmark changes, preserve both editions and establish a new baseline before claiming a trend. Once the same test passes on the same target, verify the booking flow as well, because a successful repair should leave the application usable.",
      "Bạn so theo đích và mã kiểm soát thay vì số dòng. Khi bộ chuẩn đổi, bạn giữ hai bản và lập mốc mới trước khi kết luận về xu hướng. Khi cùng phép kiểm đã đạt trên cùng đích, bạn thử lại cả luồng đặt lịch vì sửa xong thì ứng dụng vẫn phải dùng được."),
    p("Give the scheduled job a deadline and a place to report that it finished. If the worker is replaced during the run, the new node may have the same role and a different identity, so compare its configuration with the expected baseline first. A separate note about the replacement lets the reviewer see why the old node stopped reporting and whether its successor has been checked.",
      "Bạn đặt hạn cho job định kỳ và chọn nơi để job báo đã chạy xong. Nếu node bị thay giữa lượt chạy, node mới có thể cùng vai trò nhưng khác danh tính, nên bạn so cấu hình của nó với mốc chuẩn dự kiến trước. Ghi chú về việc thay máy giúp người review biết vì sao node cũ ngừng báo cáo và node kế nhiệm đã được kiểm chưa.")
  ],
  may: true, phut: 30,
  viec: [
    ["Save the program as compare.cjs and run node compare.cjs locally. Each JSON object maps a target and a local check name to a normalized status. Predict which issue has evidence of improvement and which one has simply disappeared from the second report.",
      "Bạn lưu chương trình thành compare.cjs rồi chạy node compare.cjs trên máy. Mỗi đối tượng JSON ghép đích và tên phép kiểm nội bộ với trạng thái đã quy về cùng cách ghi. Bạn dự đoán mục nào có bằng chứng cải thiện, mục nào chỉ biến mất khỏi báo cáo thứ hai."],
    ["Review the new warning about the worker and write a question for the person who maintains that node. Then restore the missing entry with a warning and compare the output with your first run.",
      "Bạn xem cảnh báo mới về node rồi viết một câu hỏi cho người trông coi node ấy. Sau đó bạn thêm lại mục bị thiếu với trạng thái cảnh báo và so kết quả với lượt đầu."],
    ["Imagine the second run used a different benchmark. Write down the two pieces of metadata you would require before comparing the rows, and explain why the script alone cannot establish that the reports are comparable.",
      "Giả sử lượt thứ hai dùng bộ chuẩn khác. Bạn ghi hai thông tin cần có trước khi so các dòng và giải thích vì sao chỉ dựa vào script thì chưa biết hai báo cáo có so được với nhau không."]
  ],
  giai: [
    chay(`const before = JSON.parse('{"host/log":"WARN","api/socket":"FAIL","job/audit":"FAIL"}');
const after = JSON.parse('{"host/log":"WARN","api/socket":"PASS","job/dns":"WARN"}');
const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
for (const key of keys) {
  const oldStatus = before[key] ?? "missing";
  const newStatus = after[key] ?? "missing";
  if (oldStatus === newStatus) continue;
  console.log(key, oldStatus, "->", newStatus);
}`,
      `api/socket FAIL -> PASS
job/audit FAIL -> missing
job/dns missing -> WARN`),
    p("The first two lines describe the earlier and later reports in LabFlow’s own vocabulary. A Docker Bench WARN for a failed socket check becomes FAIL in this sample, so the script can compare it with a later PASS. The set on line three merges the names from both reports, which keeps job/audit in the comparison even though its second result is missing.",
      "Hai dòng đầu mô tả báo cáo trước và sau bằng cách ghi riêng của LabFlow. Mục socket trượt ghi WARN trong Docker Bench được quy thành FAIL trong mẫu để so với PASS về sau. Tập hợp ở dòng ba gom tên từ hai báo cáo nên job/audit vẫn được so dù thiếu kết quả lần sau."),
    p("The loop substitutes missing on either side when a row is absent, then skips matching values and prints the rest. That leaves the unchanged logging warning out of the differences, so keep it on the work list. If job/dns came from kube-bench, ask the operator to review it manually.",
      "Vòng lặp điền missing ở bên thiếu dòng rồi bỏ qua giá trị trùng nhau và in phần còn lại. Cảnh báo log giữ nguyên vì thế vắng mặt trong phần chênh lệch, bạn vẫn cần giữ nó trong danh sách việc. Nếu job/dns đến từ kube-bench, bạn nhờ người trực kiểm tay."),
    p("The socket now passes, but what happened to the audit check? If you restore the missing record as WARN, the comparison shows FAIL changing to WARN. Find the original report before deciding what to do next, since a Docker Bench warning means the check still fails and a kube-bench warning usually means someone needs to inspect it.",
      "Socket đã đạt, còn phép kiểm audit thì sao? Nếu thêm lại bản ghi thiếu với trạng thái WARN, bạn sẽ thấy FAIL chuyển thành WARN. Bạn tìm báo cáo gốc trước khi quyết định việc tiếp theo, vì WARN ở Docker Bench nghĩa là mục đó vẫn trượt, còn WARN ở kube-bench thường cần người kiểm tay.")
  ],
  tuKiem: [
    [["Which report would you start with for an Ubuntu login issue?",
      "Bạn mở báo cáo nào trước khi xét lỗi đăng nhập Ubuntu?"],
     ["Start with the host audit from Lynis and verify its observation against the active login configuration. A container report can miss an alternate route into the host.",
      "Bạn bắt đầu từ kiểm toán máy của Lynis rồi đối chiếu với cấu hình đăng nhập đang có hiệu lực. Báo cáo container có thể bỏ sót đường khác vào máy."]],
    [["What changes when a check disappears?",
      "Điều gì thay đổi khi một phép kiểm biến mất?"],
     ["Your evidence about that control is now incomplete. Check whether the target was reached and the rule still belongs to the selected profile.",
      "Bằng chứng về kiểm soát ấy giờ bị thiếu. Bạn xem lượt chạy có tới đích và luật còn thuộc profile đã chọn không."]],
    [["Why keep a raw report?",
      "Vì sao giữ báo cáo gốc?"],
     ["The normalized status loses details about what the tool observed. The original gives a reviewer the check identifier and context for reproducing that observation.",
      "Trạng thái quy đổi làm mất chi tiết công cụ quan sát được. Bản gốc cho người review mã phép kiểm và bối cảnh để làm lại."]],
    [["What deserves attention after a clean scan?",
      "Sau lượt quét sạch còn cần xem gì?"],
     ["A green job can simply mean that the tool finished. Check the actual findings and missing targets, then try a booking to see whether the service survived the change.",
      "Job xanh có thể chỉ cho biết công cụ đã chạy xong. Bạn xem các phát hiện và máy bị thiếu rồi thử đặt phòng để biết dịch vụ có còn chạy sau thay đổi không."]]
  ],
  phongVan: [
    [["How would you handle a high-risk warning?",
      "Bạn xử lý cảnh báo rủi ro cao thế nào?"],
     ["“I’d find out who can reach the affected interface and what that identity can do. If an untrusted build can administer Docker, I’d restrict that access first and then repeat the check with the build owner.”",
      "“Em sẽ tìm xem ai tiếp cận được giao diện đó và danh tính ấy làm được gì. Nếu job build không đáng tin quản trị được Docker, em sẽ giới hạn quyền trước rồi kiểm lại cùng người phụ trách build.”"]],
    [["What would you show in a weekly review?",
      "Bạn đưa gì ra trong buổi rà soát hằng tuần?"],
     ["“In the exercise I compared two JSON snapshots and found one missing check. On a live system I’d include coverage and the raw reports so the team could tell a repair from a gap in collection.”",
      "“Trong bài tập em so hai bản JSON và thấy một phép kiểm bị thiếu. Với hệ thống thật em sẽ đưa cả độ bao phủ và báo cáo gốc để đội phân biệt chỗ đã sửa với chỗ thiếu dữ liệu.”"]]
  ],
  tiep: link("cloud-container-security", "ccs-10-3-cspm", "10.3 — Cloud posture management", "10.3 — Quản lý tư thế bảo mật cloud"),
  lien: [
    link("cloud-container-security", "ccs-6-1-co-lap", "Container isolation", "Cô lập container"),
    link("incident-response", "ir-7-1-vi-sao-giu", "Preserving evidence", "Giữ bằng chứng")
  ],
});
