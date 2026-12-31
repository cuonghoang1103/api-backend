import { bai, h, p, loi, soDo, chay, link } from "./_chung.mjs";
export default bai({
  lead: ["LabFlow has one Ubuntu server for bookings and a separate Kubernetes cluster for background jobs. A customer asks which security standard the team follows, and the engineer on duty finds three different checklists. By the end of this lesson you’ll be able to pick the right checklist for each layer, defend a decision to defer a control, and show when that decision needs to be revisited.",
      "LabFlow dùng một máy Ubuntu để nhận lịch đặt phòng và một cụm Kubernetes riêng để chạy việc nền. Khách hàng hỏi đội đang theo chuẩn an toàn nào, người trực mở ra thấy ba danh sách kiểm tra khác nhau. Học xong bài này, bạn chọn được danh sách cho từng lớp, giải thích vì sao tạm hoãn một biện pháp và chỉ ra lúc nào cần xem lại quyết định ấy."],
  noiDung: [
    h("What would you ask the operator to show you?", "Bạn muốn người vận hành đưa bằng chứng gì?"),
    p("Suppose the booking service writes a record whenever someone changes a reservation. The operator shows you yesterday’s application log, and you ask a different question. If someone changed the system clock or the Docker daemon settings, where would you find the record of that change?",
      "Giả sử dịch vụ đặt phòng ghi lại mỗi lần có người đổi lịch. Người vận hành đưa bạn nhật ký ứng dụng hôm qua, còn bạn hỏi thêm một chuyện khác. Nếu ai đó chỉnh đồng hồ hệ thống hoặc cấu hình Docker daemon, bạn tìm dấu vết ở đâu?"),
    p("A <strong>benchmark</strong> gives two people a common way to answer questions like that. The Center for Internet Security publishes CIS Benchmarks, sets of recommendations for specific products and releases. A recommendation usually explains the risk, describes how to check the setting and suggests a way to bring it into line. You can hand the check to another engineer and ask them to reproduce your observation.",
      "Một bộ chuẩn đối chiếu, gọi là <strong>benchmark</strong>, giúp hai người cùng trả lời được những câu hỏi kiểu ấy. Center for Internet Security công bố các bộ CIS Benchmark cho từng sản phẩm và bản phát hành. Một khuyến nghị thường giải thích rủi ro, chỉ cách kiểm tra và gợi ý cách chỉnh cho phù hợp. Bạn có thể đưa phép kiểm cho đồng nghiệp làm lại để đối chiếu kết quả."),
    p("Suppose the operator says LabFlow follows CIS. Which edition would you open to repeat the check? As of December 31, 2026, CIS lists Ubuntu 26.04 LTS 1.0.0, Ubuntu 24.04 LTS 2.0.0, Docker 1.9.1 and Kubernetes 2.1.0. Managed services such as EKS, AKS and GKE have their own benchmarks, so use the service’s edition instead of grading it against generic Kubernetes.",
      "Giả sử người trực nói LabFlow theo CIS. Bạn sẽ mở bản nào để kiểm lại? Đến 31/12/2026, trang CIS liệt kê Ubuntu 26.04 LTS bản 1.0.0, Ubuntu 24.04 LTS bản 2.0.0, Docker 1.9.1 và Kubernetes 2.1.0. Dịch vụ có quản lý như EKS, AKS và GKE có bộ riêng, nên bạn dùng bản dành cho dịch vụ đó thay vì lấy bộ Kubernetes chung để chấm."),
    p("When LabFlow upgrades Ubuntu, an earlier report may still describe the old machine accurately. Keep its date, scope and profile with the results so you can tell which checks to repeat. Even a complete host assessment leaves you with a separate application question about whether one customer can read another customer’s booking.",
      "Khi LabFlow nâng cấp Ubuntu, báo cáo cũ vẫn có thể mô tả chính xác máy trước đó. Bạn giữ ngày, phạm vi và profile cùng kết quả để biết cần lặp phép kiểm nào. Ngay cả khi đã đánh giá đủ phần máy chủ, bạn vẫn phải kiểm ở ứng dụng xem khách này có đọc được lịch của khách kia không."),
    h("Which layer owns the setting?", "Thiết lập này thuộc lớp nào?"),
    p("Start with the machine that runs the booking API. Ubuntu controls who can log in, how the system records administrative actions and which services start on boot. If you lose the ability to administer that machine safely, a carefully restricted API container offers little protection against someone who already controls the host.",
      "Bạn bắt đầu từ máy chạy API đặt lịch. Ubuntu quyết định ai đăng nhập được, hệ thống ghi thao tác quản trị ra sao và dịch vụ nào khởi động cùng máy. Nếu mất quyền kiểm soát máy chủ thì dù đã siết kỹ container API, người nắm được host vẫn có thể can thiệp."),
    p("Docker introduces a second set of decisions. The daemon handles requests to start containers, attach storage and publish ports, so you need to know which identities can ask it to do those things. A local account with unrestricted access to a rootful daemon deserves the same scrutiny as a system administrator, even if the account never uses sudo.",
      "Docker đưa thêm một nhóm quyết định vào hệ thống. Daemon nhận yêu cầu tạo container, gắn lưu trữ và công bố cổng, nên bạn cần biết danh tính nào được yêu cầu những việc này. Tài khoản cục bộ dùng được daemon chạy với quyền root mà không bị giới hạn cần được xét kỹ như tài khoản quản trị, kể cả khi chưa từng dùng sudo."),
    p("The cluster has a different route for administrative requests. Its API server checks the caller’s identity and authorizes operations, while the kubelet on each node manages the pods assigned there. A Kubernetes benchmark can ask about both, but the evidence comes from different places. On a managed cluster you may need a provider statement for a control plane setting you cannot inspect yourself.",
      "Trong cụm, yêu cầu quản trị đi theo đường khác. API server kiểm danh tính rồi xét quyền thực hiện thao tác, còn kubelet trên từng node quản lý các pod được giao cho node ấy. Bộ chuẩn Kubernetes có thể hỏi về cả hai, nhưng bằng chứng lấy ở hai nơi. Với cụm được quản lý, có khi bạn phải xin tài liệu xác nhận từ nhà cung cấp cho phần control plane mình không xem được."),
    soDo("H[Ubuntu host] --> D[Docker daemon]\n  D --> A[Booking API]\n  K[Kubernetes API] --> N[Worker node]\n  N --> J[Job pod]",
      "H[Máy Ubuntu] --> D[Docker daemon]\n  D --> A[API đặt lịch]\n  K[API Kubernetes] --> N[Node xử lý]\n  N --> J[Pod chạy việc]"),
    p("LabFlow’s diagram also tells you where a check would be misleading. The job cluster uses a different container runtime, so a Docker daemon check on its worker nodes could be irrelevant. Before recording that conclusion, confirm the runtime and keep the evidence with the assessment so someone can revisit it after a migration.",
      "Sơ đồ LabFlow còn chỉ ra chỗ áp phép kiểm dễ gây hiểu lầm. Cụm chạy việc nền dùng runtime khác nên kiểm Docker daemon trên node xử lý có thể chẳng liên quan. Trước khi ghi kết luận, bạn xác nhận runtime rồi lưu bằng chứng cùng bản đánh giá để sau này đổi nền tảng còn xem lại được."),
    h("How far should a small team go?", "Đội nhỏ nên siết đến đâu?"),
    p("CIS profiles group recommendations by the kind of environment they suit. Where the benchmark offers both levels, Level 1 aims for practical safeguards with limited disruption, while Level 2 goes further for environments that need stronger protection and can accommodate the operational cost. Read the profile description for your edition, because the exact controls and choices depend on the product.",
      "CIS gom các khuyến nghị thành hồ sơ áp dụng, gọi là profile, theo loại môi trường. Ở bộ chuẩn có cả hai mức, Level 1 hướng tới biện pháp dễ áp dụng, ít ảnh hưởng hoạt động, còn Level 2 siết thêm cho nơi cần bảo vệ mạnh và chịu được chi phí vận hành. Bạn đọc mô tả profile của đúng bản đang dùng vì mỗi sản phẩm có cách chia mục khác nhau."),
    p("On a small VPS, start with changes that reduce who can administer the service and preserve evidence of changes. Before tightening remote login, arrange a recovery route and test a second authorized session. A setting that looks sensible on paper can leave a single operator locked out if the only working login method disappears.",
      "Trên VPS nhỏ, bạn ưu tiên giảm số người có quyền quản trị và giữ dấu vết khi cấu hình thay đổi. Trước khi siết đăng nhập từ xa, bạn chuẩn bị đường khôi phục rồi thử một phiên thứ hai có quyền hợp lệ. Một thiết lập nghe rất hợp lý trên giấy có thể khiến người trực duy nhất bị khoá ngoài nếu cách đăng nhập còn dùng được biến mất."),
    p("What about more detailed auditing? Imagine the server produces 80 MB of audit data a day under normal load and three times as much during registration. A seven-day window with two busy days needs about 880 MB before overhead, so a 600 MB allocation will force a choice about retention, filtering or storage. Test the choice with a busy period and check that the records you need remain searchable.",
      "Còn việc ghi nhật ký chi tiết hơn thì sao? Giả sử ngày thường máy sinh 80 MB dữ liệu kiểm toán, ngày mở đăng ký thì gấp ba. Giữ bảy ngày có hai ngày cao điểm cần khoảng 880 MB chưa kể phần phụ trội, nên nếu chỉ dành 600 MB thì phải tính lại thời gian giữ, cách lọc hoặc nơi lưu. Bạn thử với tải cao rồi kiểm xem còn tìm được các bản ghi cần thiết không."),
    loi("An operator applies every recommendation in one change because the checklist looks like a ready-made installation guide. When bookings stop, nobody can tell whether the new network rules or a filesystem restriction caused the outage. Test one group at a time against a booking and a recovery procedure, and record how to reverse it.",
      "Người trực áp hết khuyến nghị một lượt vì tưởng danh sách kiểm là hướng dẫn cài đặt sẵn. Đến lúc đặt lịch hỏng, cả đội không biết do luật mạng mới hay do giới hạn hệ thống tệp. Bạn thử từng nhóm thay đổi với một lượt đặt lịch và một lần khôi phục, rồi ghi cách quay lui."),
    h("What an exception buys you", "Ngoại lệ cho bạn thêm thời gian làm gì?"),
    p("A documented exception gives the team time to solve a specific problem. Suppose detailed local logging fills the disk during peak hours, and the team can forward the records to a protected collector while it tests rotation. The owner needs to show that the collector receives the missing events, specify the remaining risk during a network outage and set a review date.",
      "Ngoại lệ có ghi nhận giúp đội có thời gian xử lý một vấn đề cụ thể. Giả sử log chi tiết làm đầy đĩa lúc cao điểm, đội có thể chuyển bản ghi tới nơi thu thập được bảo vệ trong lúc thử xoay vòng log. Người phụ trách cần chứng minh bên nhận có đủ sự kiện, ghi rủi ro khi mạng đứt và hẹn ngày xét lại."),
    p("If the operator loses access to the API server, where could you find the last configuration change? The NSA and CISA Kubernetes Hardening Guidance helps you think through that question by connecting monitoring with workload isolation. The latest edition found was 1.2 from August 2022, before Kubernetes removed PodSecurityPolicy in 1.25.",
      "Nếu người trực mất quyền vào API server, bạn tìm lần đổi cấu hình cuối ở đâu? Tài liệu Kubernetes Hardening Guidance của NSA và CISA giúp bạn suy nghĩ về câu hỏi ấy khi nối việc theo dõi với cô lập workload. Bản mới nhất tìm được là 1.2 tháng 8/2022, ra trước khi Kubernetes gỡ PodSecurityPolicy ở bản 1.25."),
    p("Where the guide mentions PodSecurityPolicy, use Pod Security Admission instead. For LabFlow, that means choosing a policy for the namespace and checking whether a Pod that violates it can start. The old resource name would send the operator looking for a feature the cluster no longer provides.",
      "Ở phần nào tài liệu nhắc PodSecurityPolicy, bạn dùng Pod Security Admission thay thế. Với LabFlow, bạn chọn chính sách cho namespace rồi kiểm xem Pod vi phạm có khởi động được không. Nếu cứ tìm theo tên cũ, người trực sẽ đi tìm tính năng cụm không còn cung cấp.")
  ],
  may: true, phut: 25,
  viec: [
    ["Save the script below as review.cjs in an empty local directory. The records are fictional and the labels are local shorthand, so no CIS download or privileged access is needed. Before running node review.cjs, predict which records should be reviewed on day 14.",
      "Lưu script bên dưới thành review.cjs trong thư mục trống trên máy. Dữ liệu giả và nhãn do đội tự đặt, nên bạn không cần tải CIS hay dùng quyền quản trị. Trước khi chạy node review.cjs, bạn đoán xem đến ngày 14 cần xét lại dòng nào."],
    ["Read the first JSON row as a host check, a profile, a decision and a review day. The last three fields give the owner, the reason for delay and the temporary safeguard. Compare the other rows against it and decide whether the script should treat a missing review day as an extension.",
      "Đọc dòng JSON đầu theo thứ tự phép kiểm trên máy, profile, quyết định và ngày xét lại. Ba trường cuối ghi người phụ trách, lý do trì hoãn và biện pháp tạm thời. Bạn so các dòng còn lại với mẫu ấy rồi quyết định có nên coi việc thiếu ngày xét lại là được gia hạn không."],
    ["Change the current day to 20 and rerun the script. Add an exception for a cluster check with a reason but no compensating control, then write one sentence explaining what evidence would let you close it.",
      "Đổi ngày hiện tại sang 20 rồi chạy lại. Bạn thêm ngoại lệ cho một phép kiểm cụm có lý do nhưng thiếu biện pháp bù, rồi viết một câu về bằng chứng cần có để đóng ngoại lệ ấy."]
  ],
  giai: [
    chay(`const records = JSON.parse(\`[
  ["audit", "L2", "defer", 14, "ops", "disk", "forward"],
  ["login", "L1", "keep", null, "ops", "", ""],
  ["daemon", "L1", "defer", 20, "ops", "migration", "restrict"],
  ["worker", "L2", "defer", null, "platform", "test", "monitor"]
]\`);
const today = 14;
for (const [check, level, decision, due, owner, reason, safeguard] of records) {
  if (decision !== "defer") continue;
  let status = "scheduled";
  if (!owner || !reason || !safeguard || !Number.isInteger(due)) {
    status = "incomplete";
  } else if (due <= today) {
    status = "review";
  }
  console.log(check, level, status);
}`,
      `audit L2 review
daemon L1 scheduled
worker L2 incomplete`),
    p("Read the four records from top to bottom. Audit is due on day 14, login is a decision to keep the current setting, daemon is due on day 20 and worker has no deadline. The loop unpacks each record and skips login because the report tracks only deferred work.",
      "Bạn đọc bốn bản ghi từ trên xuống. Audit đến hạn ngày 14, login là quyết định giữ thiết lập hiện tại, daemon đến hạn ngày 20 còn worker thiếu hạn. Vòng lặp tách từng bản ghi rồi bỏ qua login vì báo cáo chỉ theo dõi việc hoãn."),
    p("The script starts with scheduled, then checks for a missing owner, reason, safeguard or integer deadline. That catches the null on worker before the date comparison can treat it as a number. Only complete records reach the comparison with today, so audit needs review while daemon still has six days.",
      "Script tạm đặt trạng thái đã hẹn rồi kiểm xem có thiếu người phụ trách, lý do, biện pháp bù hay hạn dạng số nguyên không. Nhờ vậy nó bắt được null ở worker trước khi phép so ngày coi giá trị ấy như một số. Chỉ dòng đủ thông tin mới được so với ngày hiện tại, nên audit cần xét lại còn daemon vẫn có sáu ngày."),
    p("On day 20 both dated exceptions need review. For the new cluster row, an empty safeguard produces the incomplete status even if the deadline is far away. To close a logging exception I’d want a fresh check showing the setting in effect and a test event that survives rotation and can still be found by the operator.",
      "Đến ngày 20 cả hai ngoại lệ có hạn đều cần xem lại. Với dòng cụm mới, bỏ trống biện pháp bù sẽ cho trạng thái thiếu hồ sơ dù hạn còn xa. Để đóng ngoại lệ về log, mình cần phép kiểm mới cho thấy thiết lập đã có hiệu lực và sự kiện thử vẫn tìm được sau khi xoay vòng.")
  ],
  tuKiem: [
    [["Can an Ubuntu assessment establish that the booking pod is restricted?",
      "Bản đánh giá Ubuntu có chứng minh pod đặt lịch đã được siết không?"],
     ["It covers the host controls in scope. Pod restrictions require evidence about the workload and the rules that govern admission to its cluster.",
      "Bản ấy bao quát các mục trên host trong phạm vi đã chọn. Để kết luận về pod cần bằng chứng về workload và luật tiếp nhận của cụm."]],
    [["What does Level 2 ask you to consider beyond Level 1?",
      "Ngoài mức 1, mức 2 khiến bạn phải tính thêm điều gì?"],
     ["Consider the impact of stricter settings on the service and the people who maintain it. The exact choice depends on the benchmark edition and the system’s needs.",
      "Bạn tính tác động của thiết lập chặt hơn lên dịch vụ và người bảo trì. Lựa chọn cụ thể tuỳ bản chuẩn và nhu cầu của hệ thống."]],
    [["How much space do five regular days and two peak days require?",
      "Năm ngày thường và hai ngày cao điểm cần bao nhiêu chỗ?"],
     ["Five days at 80 MB cost 400 MB and two at 240 MB add 480 MB. Allow extra capacity for overhead and for peaks that last longer than expected.",
      "Năm ngày mỗi ngày 80 MB hết 400 MB, hai ngày mỗi ngày 240 MB thêm 480 MB. Bạn cần chừa thêm cho phần phụ trội và đợt tải cao kéo dài hơn dự kiến."]],
    [["Who can confirm a managed control plane setting?",
      "Ai có thể xác nhận thiết lập control plane do nhà cung cấp quản lý?"],
     ["Ask the provider for evidence that covers the relevant service and edition. If you cannot establish the setting, keep its status open and record the gap.",
      "Bạn xin nhà cung cấp bằng chứng đúng dịch vụ và phiên bản. Nếu chưa xác nhận được thiết lập thì giữ trạng thái cần kiểm và ghi rõ khoảng trống."]]
  ],
  phongVan: [
    [["How would you choose a baseline for a small team?",
      "Bạn chọn mức chuẩn ban đầu cho đội nhỏ thế nào?"],
     ["“I’d start with Level 1 for the Ubuntu release the team actually runs. Before changing remote login I’d test a second authorized session and the recovery route, because otherwise a single mistake could lock out the only operator.”",
      "“Em bắt đầu từ mức 1 cho đúng bản Ubuntu đội đang chạy. Trước khi đổi cách đăng nhập từ xa, em sẽ thử phiên thứ hai có quyền và đường khôi phục vì chỉ một lỗi là có thể khoá ngoài người trực duy nhất.”"]],
    [["What did the local review exercise prove?",
      "Bài xét ngoại lệ trên máy chứng minh được gì?"],
     ["“I checked the review dates against a fixed day and found a missing deadline. That tells me the register needs attention, and I’d still need to inspect the host to verify that the temporary safeguard works.”",
      "“Em so hạn xét lại với một ngày cố định và thấy một dòng thiếu hạn. Vậy sổ theo dõi cần được bổ sung, còn muốn biết biện pháp tạm có hiệu quả thì em phải kiểm máy.”"]]
  ],
  tiep: link("cloud-container-security", "ccs-10-2-kube-bench", "10.2 — Reading benchmark reports", "10.2 — Đọc báo cáo benchmark"),
  lien: [
    link("cloud-container-security", "ccs-7-4-audit-log", "API server auditing", "Kiểm toán API server"),
    link("kubernetes", "k8s-8-1-rbac", "Service accounts", "Tài khoản dịch vụ")
  ],
});
