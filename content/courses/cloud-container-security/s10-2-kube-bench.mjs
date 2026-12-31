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
    p("For the reminder cluster, kube-bench checks Kubernetes configuration against a matching CIS benchmark. A control plane check needs evidence from the control plane, while a worker check needs evidence from the relevant worker. Running a single check on a convenient node may leave you with an accurate report about just one part of the cluster.",
      "Với cụm gửi lời nhắc, kube-bench kiểm cấu hình Kubernetes theo bộ CIS tương ứng. Phép kiểm control plane cần bằng chứng từ control plane, còn kiểm node xử lý thì cần dữ liệu ở node đó. Chạy một lượt trên node dễ vào nhất có thể cho báo cáo chính xác nhưng chỉ về một phần cụm."),
    h("Before you run an audit", "Trước khi chạy kiểm toán"),
    p("Use a disposable machine or cluster you own, with a known recovery path. These tools can require access to sensitive files and administrative interfaces, and even a read-only mount of a daemon socket can give the process considerable authority. Review the tool’s source and distribution, pin a trusted release and keep its reports somewhere only the review team can read.",
      "Bạn dùng máy hoặc cụm thử do mình sở hữu, có đường khôi phục đã biết. Các công cụ có thể cần truy cập tệp nhạy cảm và giao diện quản trị, ngay cả gắn socket daemon ở chế độ chỉ đọc cũng có thể trao quyền lớn cho tiến trình. Bạn xem nguồn phát hành, ghim bản đáng tin và giữ báo cáo ở nơi chỉ đội rà soát đọc được."),
    p("The following commands are for reading only and haven’t been run here. They assume a compatible installation, an authorized local audit session and the reviewed Docker Bench checkout as the working directory for its script. Check the release instructions for the appropriate Kubernetes distribution, node role and permissions before scheduling a real run.",
      "Các lệnh dưới đây dùng để đọc hiểu, chưa chạy. Ví dụ giả định đã cài bản tương thích, có phiên kiểm toán cục bộ được phép và đang đứng trong thư mục mã Docker Bench đã xem xét khi gọi script của nó. Trước khi lập lịch chạy thật, bạn tra hướng dẫn của bản phát hành về bản phân phối Kubernetes, vai trò node và quyền cần thiết."),
    mau('bash', `lynis audit system
sh docker-bench-security.sh
kube-bench`),
    p("The first line asks Lynis for a system audit. The second starts the Docker Bench shell script from the current directory, and the third invokes the installed kube-bench binary with its local configuration. Save the exit status and diagnostic messages alongside each report, since a missing configuration file can make a run end before the checks you care about.",
      "Dòng đầu yêu cầu Lynis kiểm hệ thống. Dòng hai gọi script shell Docker Bench ở thư mục hiện tại, dòng ba gọi chương trình kube-bench đã cài với cấu hình cục bộ. Bạn lưu mã thoát và thông báo chẩn đoán bên cạnh báo cáo vì thiếu tệp cấu hình có thể khiến lượt chạy dừng trước phép kiểm cần xem."),
    h("When a warning needs a person", "Khi cảnh báo cần người xem"),
    p("A PASS means the observed condition met the test. A FAIL means the check found a mismatch, while a WARN may require a person to inspect the setting or interpret the result. Read the tool’s own legend because the three tools use different reporting conventions and a warning in Lynis deserves its own explanation.",
      "PASS nghĩa là điều kiện quan sát được đạt phép kiểm. FAIL cho biết có chỗ lệch, còn WARN có thể cần người xem thiết lập hoặc diễn giải kết quả. Bạn đọc chú giải riêng của từng công cụ vì ba bên trình bày khác nhau và cảnh báo của Lynis có ý nghĩa riêng."),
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
    p("The set includes names from both reports, so the script can show a lost check as well as a newly observed one. The two fallback values make an absent row explicit, and the equality test hides the unchanged logging warning. Keep that warning on your work list even though it disappears from the differences.",
      "Tập tên lấy từ cả hai báo cáo nên script hiện được cả mục mất đi lẫn mục vừa xuất hiện. Hai giá trị dự phòng làm rõ dòng nào vắng mặt, còn phép so bằng nhau ẩn cảnh báo log giữ nguyên. Bạn vẫn giữ cảnh báo đó trong danh sách việc dù nó biến mất khỏi phần chênh lệch."),
    p("The socket result changed to PASS, whereas the audit record needs a coverage check. Restoring it as WARN shows a transition from FAIL to WARN that still needs a person. I’d ask which DNS requests the worker should make, then check the benchmark edition and profile before comparing either report with a later one.",
      "Kết quả socket chuyển sang PASS, còn mục audit cần kiểm xem lượt chạy có bao phủ không. Thêm lại với WARN sẽ hiện chuyển từ FAIL sang WARN và vẫn cần người xem. Mình sẽ hỏi node cần gửi yêu cầu DNS nào, rồi kiểm bản chuẩn và profile trước khi so với báo cáo sau.")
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
     ["Check that all targets reported and the run finished successfully. Then test the service’s critical paths because the scanner cannot tell whether customers can still book a room.",
      "Bạn kiểm xem mọi đích đã gửi báo cáo và lượt chạy hoàn tất chưa. Sau đó thử luồng chính vì máy quét không biết khách còn đặt phòng được không."]]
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
