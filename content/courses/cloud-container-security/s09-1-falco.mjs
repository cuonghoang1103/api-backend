import { bai, h, p, loi, mau, soDo, chay, link } from "./_chung.mjs";

export const lesson = bai({
  lead: ["The new LabFlow API passed every deployment check. An hour later the on-call engineer sees a shell process associated with its Pod, even though the application normally runs a single server process. You will read the evidence behind that alert, write a narrow Falco rule and decide what would make the event worth waking someone up for.","API LabFlow mới đã qua mọi phép kiểm khi triển khai. Một giờ sau, người trực thấy tiến trình shell liên quan tới Pod ấy dù ứng dụng thường chỉ chạy một tiến trình máy chủ. Bạn sẽ đọc bằng chứng phía sau cảnh báo, viết luật Falco có phạm vi hẹp rồi quyết định khi nào sự kiện đáng để đánh thức người trực."],
  noiDung: [
    h("What a kernel can tell you",
      "Nhân hệ điều hành kể được gì?"),
    p("A program asks the Linux kernel to do things such as open a file, start a process or send data over a socket. These requests are system calls, often shortened to syscalls. A monitoring tool can use events from those calls to see activity that an application might never write into its own log.",
      "Chương trình nhờ nhân Linux làm những việc như mở tệp, khởi động tiến trình hay gửi dữ liệu qua socket. Các yêu cầu ấy gọi là lời gọi hệ thống (system call, viết gọn là syscall). Công cụ giám sát có thể dùng sự kiện từ những lời gọi đó để thấy hoạt động mà ứng dụng chẳng bao giờ ghi vào log riêng."),
    p("Falco evaluates events against rules and emits alerts when conditions match. One way to collect the events is an eBPF-based driver, which uses programs attached to kernel observation points. The exact driver choice depends on the host, so verify support and collection health on each node that runs the application.",
      "Falco xét sự kiện theo luật rồi phát cảnh báo khi điều kiện khớp. Một cách thu sự kiện là dùng trình điều khiển dựa trên eBPF, tức các chương trình gắn vào điểm quan sát trong nhân. Lựa chọn trình điều khiển tuỳ máy chủ, nên bạn kiểm khả năng hỗ trợ và tình trạng thu thập trên từng node chạy ứng dụng."),
    soDo("A[Process requests an operation] --> B[Kernel event]; B --> C[Falco adds context]; C --> D[Rule match]; D --> E[Alert for review]",
      "A[Tiến trình xin thao tác] --> B[Sự kiện từ nhân]; B --> C[Falco thêm ngữ cảnh]; C --> D[Luật khớp]; D --> E[Cảnh báo để rà]"),
    p("The kernel can identify a process, but the on-call engineer needs to know which workload it belonged to. Falco can enrich events with container information when the runtime integration supplies it. Keep the node, container identifier and timestamp together because a replacement Pod can have the same application label as the original.",
      "Nhân có thể nhận diện tiến trình, nhưng người trực cần biết nó thuộc workload nào. Falco có thể bổ sung thông tin container khi phần tích hợp runtime cung cấp dữ liệu. Bạn giữ node, mã container và thời gian cùng nhau vì Pod thay thế có thể mang cùng nhãn ứng dụng với Pod cũ."),
    h("Three observations worth investigating",
      "Ba dấu hiệu đáng điều tra"),
    p("A shell in a container is a familiar starting point for investigation. An interactive diagnostic session can explain it, as can a startup script that launches a shell before running the service. Compare the parent process, the image and the timing with a known deployment or approved debugging session.",
      "Shell trong container là dấu hiệu thường gặp để bắt đầu điều tra. Phiên chẩn đoán tương tác có thể giải thích nó, cũng như script khởi động mở shell trước khi chạy dịch vụ. Bạn so tiến trình cha, ảnh và thời điểm với đợt triển khai đã biết hoặc phiên gỡ lỗi được duyệt."),
    p("Another useful signal is a process trying to read a sensitive file such as <code>/etc/shadow</code>. A denied open and a successful open have different implications, and even a successful open does not show how many bytes were read. Look at the operation and its result before telling the incident lead that data was exposed.",
      "Dấu hiệu khác là tiến trình tìm cách đọc tệp nhạy cảm như <code>/etc/shadow</code>. Lần mở bị từ chối và lần mở thành công có ý nghĩa khác nhau, ngay cả mở được cũng chưa cho biết đã đọc bao nhiêu byte. Bạn xem thao tác và kết quả trước khi báo người phụ trách rằng dữ liệu đã lộ."),
    p("A write under <code>/bin</code> also deserves attention in a service that should have a read-only root filesystem. A packaging job on a build host may have a perfectly ordinary reason to change executable files. The workload boundary is what makes the same observation urgent in one place and routine in another.",
      "Lần ghi dưới <code>/bin</code> cũng đáng chú ý ở dịch vụ lẽ ra có hệ thống tệp gốc chỉ đọc. Tác vụ đóng gói trên máy dựng có thể có lý do bình thường để sửa tệp thực thi. Bối cảnh workload quyết định cùng một dấu hiệu có khẩn cấp ở chỗ này hay chỉ là việc thường ở chỗ khác."),
    p("Look for these behaviours in the rules distributed with your installation. Rule names, default enablement and exceptions can change, so read the conditions before assuming the shipped rule covers the exact case you need. A team can then add a local rule for a narrow workload rather than rewriting a shared rule set.",
      "Bạn tìm các hành vi này trong bộ luật đi cùng bản cài. Tên luật, trạng thái bật mặc định và ngoại lệ có thể thay đổi, nên bạn đọc điều kiện trước khi tin luật có sẵn bao phủ đúng trường hợp cần. Sau đó đội có thể thêm luật cục bộ cho workload hẹp thay vì sửa cả bộ luật chung."),
    h("Write a rule the next shift can explain",
      "Viết luật để ca sau giải thích được"),
    p("LabFlow’s API team expects no shell launches in the application container. Start with two common shell names and the container name used in the release template. This is a teaching example for review against the installed Falco fields, with no attempt to run a shell or generate a kernel event here.",
      "Đội API LabFlow dự kiến container ứng dụng không mở shell. Bạn bắt đầu với hai tên shell phổ biến và tên container dùng trong mẫu phát hành. Đây là ví dụ để đối chiếu với trường của bản Falco đã cài, phần thực hành chỉ dùng dữ liệu sự kiện giả lập."),
    mau("yaml", `- rule: LabFlow API shell started
  desc: Review unexpected shell execution in the API container
  condition: >
    evt.type in (execve, execveat) and evt.dir = <
    and evt.rawres = 0 and container.id != host
    and container.name = labflow-api
    and proc.name in (sh, bash)
  output: >
    Shell started (container=%container.id process=%proc.name parent=%proc.pname)
  priority: WARNING
  source: syscall`),
    p("The first two lines give the rule a stable name and a reason for existing. The condition selects process execution events on the exit side of the call in this example and checks for a successful result. It also asks for a container rather than a host process, then narrows the event to the expected container and process names.",
      "Hai dòng đầu đặt tên ổn định và lý do tồn tại của luật. Điều kiện chọn sự kiện thực thi tiến trình ở phía trả về của lời gọi trong ví dụ này rồi kiểm kết quả thành công. Nó còn chọn container thay vì tiến trình máy chủ, sau đó thu hẹp vào tên container và tiến trình dự kiến."),
    p("The output line asks Falco to include identifiers and the parent name for triage. The priority is a routing hint for the alert system, and the source identifies the event stream. Confirm the actual container name in collected events because a deployment label and a runtime name can differ.",
      "Dòng output yêu cầu Falco đưa mã định danh và tên tiến trình cha vào để phân loại. Độ ưu tiên gợi ý cách chuyển cảnh báo, còn source chỉ luồng sự kiện. Bạn xác nhận tên container trong sự kiện đã thu vì nhãn triển khai và tên runtime có thể khác nhau."),
    loi("The team sees hundreds of alerts from a maintenance job and disables shell detection everywhere. The following night an unrelated API Pod can launch a shell without producing that alert. Keep the rule and document a narrow exception for the verified job with an owner and a review date.",
      "Đội thấy hàng trăm cảnh báo từ tác vụ bảo trì nên tắt phát hiện shell ở mọi nơi. Đêm sau một Pod API khác có thể mở shell mà chẳng sinh cảnh báo ấy. Bạn giữ luật và ghi ngoại lệ hẹp cho đúng tác vụ đã xác minh, kèm người phụ trách và ngày rà lại."),
    h("What would change your mind?",
      "Bằng chứng nào khiến bạn đổi nhận định?"),
    p("The on-call engineer checks the release record and finds that the image runs a server directly. There is no approved diagnostic session at the time, and the parent process is the application itself. Those facts justify escalating the case for investigation, while leaving the ultimate cause open.",
      "Người trực xem hồ sơ phát hành và thấy ảnh chạy thẳng tiến trình máy chủ. Thời điểm ấy không có phiên chẩn đoán được duyệt, còn tiến trình cha lại là chính ứng dụng. Các dữ kiện đó đủ để chuyển vụ việc sang điều tra, còn nguyên nhân cuối cùng vẫn cần làm rõ."),
    p("Keep a second measure alongside alert counts: the proportion of nodes reporting fresh events. A sudden drop in alerts after a driver change may indicate lost coverage. Compare collection health and dropped-event indicators before celebrating a quieter dashboard.",
      "Bạn giữ thêm một thước đo bên cạnh số cảnh báo, đó là tỷ lệ node gửi sự kiện mới. Số cảnh báo giảm đột ngột sau khi đổi trình điều khiển có thể báo hiệu mất vùng quan sát. Bạn so tình trạng thu thập và chỉ dấu sự kiện bị bỏ trước khi mừng vì bảng theo dõi yên hơn."),
    p("Before deploying a local rule, collect a small set of examples from a staging environment. Include ordinary startup, an approved diagnostic session and a record that lacks workload context. For each example, write the expected decision beside the reason so that a future change can be reviewed against the same cases.",
      "Trước khi triển khai luật riêng, bạn thu một ít ví dụ từ môi trường thử. Kèm cả lần khởi động thường, phiên chẩn đoán đã duyệt và bản ghi thiếu ngữ cảnh workload. Với mỗi ví dụ, bạn ghi quyết định dự kiến cạnh lý do để lần sửa sau có thể đối chiếu cùng các trường hợp ấy."),
    p("The most useful review often comes from the application owner. They can explain why a parent process appears during a normal release and whether its presence an hour later is expected. Ask them to describe the normal sequence before editing the detection rule.",
      "Người phụ trách ứng dụng thường giúp rà soát tốt nhất. Họ giải thích được vì sao tiến trình cha xuất hiện trong lần phát hành bình thường và sau một giờ mà nó còn đó thì có hợp lý không. Bạn nhờ họ mô tả trình tự thường lệ trước khi sửa luật phát hiện."),
  ],
  may: true, phut: 30,
  viec: [
    ["Save the script as events.cjs and run <code>node events.cjs</code> to classify the four records. Explain why a failed execution belongs in a different review from a successful launch.","Bạn lưu script thành events.cjs rồi chạy <code>node events.cjs</code> để phân loại bốn bản ghi. Giải thích vì sao lần thực thi thất bại cần được xem riêng với lần khởi động thành công."],
    ["Add an API event without container metadata and decide how to report it. Compare the result with an event from a known maintenance job.","Thêm sự kiện API thiếu metadata container rồi quyết định cách báo. Bạn so kết quả với sự kiện từ tác vụ bảo trì đã biết."],
    ["Write a short handover note containing the observation, one alternative explanation and the next source of evidence. Leave out command arguments that might contain sensitive values.","Bạn viết ghi chú bàn giao ngắn gồm quan sát, một cách giải thích khác và nguồn bằng chứng tiếp theo. Bỏ tham số lệnh có thể chứa giá trị nhạy cảm."],
  ],
  giai: [
    chay(`const events = JSON.parse(\`[
  {"id":"a","container":"labflow-api","process":"sh","parent":"server","success":true},
  {"id":"b","container":"labflow-api","process":"bash","success":false},
  {"id":"c","container":"maintenance","process":"sh","success":true},
  {"id":"d","process":"sh","success":true}
]\`);
for (const event of events) {
  if (!event.container) console.log(event.id, "missing context");
  else if (event.container !== "labflow-api") console.log(event.id, "outside scope");
  else if (!event.success) console.log(event.id, "failed execution");
  else if (["sh", "bash"].includes(event.process)) console.log(event.id, "review", event.parent);
}`,
`a review server
b failed execution
c outside scope
d missing context`),
    p("The first record matches the narrow rule, and the failed launch needs separate review. The maintenance job is outside the selected workload and the unknown container needs enrichment. These are normalized sample events, so the script tests the decision logic without loading Falco.",
      "Bản ghi đầu khớp luật hẹp, còn lần khởi động thất bại cần xem riêng. Tác vụ bảo trì nằm ngoài workload được chọn và container chưa rõ cần bổ sung ngữ cảnh. Đây là sự kiện mẫu đã chuẩn hoá nên script chỉ thử cách quyết định mà không nạp Falco."),
    p("A handover could say that a shell started under the API process and a maintenance session might explain it. Ask for the approved session record and compare its time and container identity with the alert before closing the case.",
      "Ghi chú bàn giao có thể nêu shell đã khởi động dưới tiến trình API và phiên bảo trì có thể giải thích điều ấy. Bạn xin hồ sơ phiên đã duyệt rồi so thời gian cùng danh tính container với cảnh báo trước khi đóng vụ việc."),
  ],
  tuKiem: [
    [["What is a syscall?","Syscall là gì?"],["It is a request from a program to the kernel for an operation. Watching those requests can reveal activity missing from application logs.","Đó là yêu cầu chương trình gửi tới nhân để thực hiện thao tác. Theo dõi yêu cầu ấy có thể cho thấy hoạt động thiếu trong log ứng dụng."]],
    [["Does a shell alert prove compromise?","Cảnh báo shell có chứng minh bị xâm nhập không?"],["A diagnostic session or startup script can explain a shell. Compare the process ancestry and time with approved activity before drawing a conclusion.","Phiên chẩn đoán hoặc script khởi động có thể giải thích shell. Bạn so cây tiến trình và thời gian với hoạt động đã duyệt trước khi kết luận."]],
    [["Why record the event result?","Vì sao ghi kết quả sự kiện?"],["An attempted operation may have failed. Distinguishing the outcome prevents an attempt from being reported as a completed action.","Thao tác được thử có thể đã thất bại. Phân biệt kết quả giúp tránh báo một lần thử thành hành động đã hoàn tất."]],
    [["What could a silent node mean?","Node im lặng có thể có nghĩa gì?"],["It may have no matching activity or a broken collection path. Check health and recent event delivery before relying on the silence.","Node có thể thiếu hoạt động khớp luật hoặc đường thu bị hỏng. Bạn kiểm tình trạng và lượt chuyển sự kiện gần nhất trước khi tin sự im lặng ấy."]],
  ],
  phongVan: [
    [["How do you tune a noisy rule?","Bạn chỉnh luật quá ồn thế nào?"],["“I would find the recurring legitimate workload and verify why it generates the event. Then I would narrow the exception to that workload and test that the original suspicious case still alerts.”","“Em tìm workload hợp lệ lặp lại rồi xác minh vì sao nó sinh sự kiện. Sau đó em giới hạn ngoại lệ ở workload ấy và thử trường hợp đáng ngờ ban đầu vẫn báo.”"]],
    [["What would you report about a sensitive file open?","Bạn báo gì về lần mở tệp nhạy cảm?"],["“I would report the process, workload and result of the open. I would look for additional evidence of a read before claiming that anyone obtained the contents.”","“Em báo tiến trình, workload và kết quả mở tệp. Em tìm thêm bằng chứng đọc dữ liệu trước khi khẳng định đã có người lấy được nội dung.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-9-2-canh-bao", "9.2 — Routing runtime alerts: Falcosidekick, Slack, SIEM", "9.2 — Đưa cảnh báo runtime đi: Falcosidekick, Slack, SIEM"),
  lien: [
    link("blue-team-siem", "siem-2-3-ecs", "Normalizing events", "Chuẩn hoá sự kiện"),
    link("blue-team-siem", "siem-5-3-kiem-thu", "Testing detection rules", "Kiểm thử luật phát hiện"),
  ],
});
