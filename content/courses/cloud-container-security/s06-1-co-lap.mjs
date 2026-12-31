import { bai, h, p, loi, mau, chay, soDo, link } from './_chung.mjs';
export const hamBai = bai({
  lead: ["LabFlow runs its API and a grading worker on the same Linux host. The API handles trusted application code, while the worker receives submissions from strangers. A reviewer asks what stops a submission from affecting the API. You’ll read the boundaries the kernel actually enforces and decide where a stronger execution environment is justified.","LabFlow chạy API và worker chấm bài trên cùng máy Linux. API xử lý mã ứng dụng đáng tin, còn worker nhận bài nộp từ người lạ. Người duyệt hỏi điều gì ngăn bài nộp ảnh hưởng API. Bạn sẽ đọc các ranh giới mà nhân thực sự áp dụng và quyết định nơi nào cần môi trường chạy mạnh hơn."],
  noiDung: [
    h("Two apartments sharing one foundation",
      "Hai căn hộ chung nền móng"),
    p("A virtual machine normally boots its own guest kernel. A Linux container runs processes that call the host kernel directly, even when the filesystem looks like a complete distribution. The shared kernel makes it practical to start many small workloads, and it gives them a common point of exposure.",
      "Máy ảo thường khởi động nhân riêng của hệ điều hành khách. Container Linux chạy tiến trình gọi trực tiếp nhân máy chủ, ngay cả khi hệ thống tệp trông như bản phân phối hoàn chỉnh. Nhân dùng chung giúp khởi động nhiều ứng dụng nhỏ và cũng tạo điểm chung có thể bị ảnh hưởng."),
    p("Suppose the grading worker asks to open a report. Its namespace determines which paths it can see, while its UID and GID, file mode, capabilities and security policy determine whether it may open the file. If the report takes up too much memory, a control group, or cgroup, limits how much the worker can use.",
      "Giả sử worker chấm bài xin mở một báo cáo. Namespace quyết định worker nhìn thấy đường dẫn nào, còn UID, GID, chế độ tệp, capability và chính sách bảo mật quyết định nó có được mở hay không. Nếu xử lý báo cáo tốn quá nhiều bộ nhớ thì nhóm kiểm soát (cgroup) giới hạn lượng worker được dùng."),
    soDo("A[API processes] --> C[Host kernel]\n  B[Worker processes] --> C\n  C --> D[Namespace views]\n  C --> E[Resource limits]",
      "A[Tiến trình API] --> C[Nhân máy chủ]\n  B[Tiến trình worker] --> C\n  C --> D[Góc nhìn namespace]\n  C --> E[Hạn mức tài nguyên]"),
    h("Why one process has two numbers",
      "Vì sao một tiến trình có hai số?"),
    p("A namespace gives a process a particular view of a kernel resource. In a PID namespace the first process can see itself as process 1. The host sees the same process under another identifier, so a monitoring tool on the host can still account for its memory and CPU use.",
      "Namespace cho tiến trình một góc nhìn riêng về tài nguyên nhân. Trong PID namespace, tiến trình đầu có thể thấy mình là tiến trình 1. Máy chủ thấy cùng tiến trình với mã khác nên công cụ giám sát trên máy chủ vẫn tính được bộ nhớ và CPU mà nó dùng."),
    p("The mount namespace gives the worker its own filesystem view, while the network namespace can give it separate interfaces and ports. Linux can also separate host names, interprocess communication, clocks and the view of the cgroup hierarchy. The user namespace answers a different question. Which host identity corresponds to the account that the worker sees inside?",
      "Mount namespace cho worker góc nhìn riêng về hệ thống tệp, còn network namespace có thể cho nó giao diện và cổng riêng. Linux còn có thể tách tên máy, liên lạc giữa tiến trình, đồng hồ và góc nhìn về cây cgroup. User namespace trả lời câu hỏi khác. Tài khoản worker thấy bên trong tương ứng với danh tính nào trên máy chủ?"),

    p("Conventional Docker does not enable user namespace remapping by default. A root process in such a container therefore has UID 0 on the host, though Docker limits its capabilities and filters calls. Kubernetes 1.36 made Pod user namespaces stable, so setting <code>hostUsers: false</code> on a supported cluster maps root in the Pod to an unprivileged host UID.",
      "Docker thông thường mặc định không bật ánh xạ user namespace. Vì thế tiến trình root trong container đó có UID 0 trên máy chủ dù Docker đã bớt capability và lọc lời gọi. Kubernetes 1.36 đưa user namespace cho Pod thành tính năng ổn định nên đặt <code>hostUsers: false</code> trên cụm hỗ trợ sẽ ánh xạ root trong Pod sang UID không đặc quyền trên máy chủ."),
    p("These views are configurable. Two containers in the same Kubernetes Pod normally share networking, and an administrator can deliberately share the host’s process view with a container. Read the actual settings before assuming that a boundary exists.",
      "Các góc nhìn này có thể cấu hình được. Hai container trong cùng Pod Kubernetes thường dùng chung mạng, còn quản trị viên có thể chủ động chia sẻ góc nhìn tiến trình máy chủ với container. Bạn đọc cấu hình thực tế trước khi giả định có ranh giới."),
    h("The resource budget",
      "Ngân sách tài nguyên"),
    p("A control group, or cgroup, accounts for a group of processes and can enforce limits on their resource use. A process that starts many children can exhaust the host’s ability to create more tasks. A task limit protects the other services by restricting how far that group can grow.",
      "Nhóm kiểm soát (cgroup) thống kê tài nguyên của nhóm tiến trình và có thể áp hạn mức. Tiến trình tạo nhiều tiến trình con có thể làm máy chủ hết khả năng tạo tác vụ mới. Hạn mức tác vụ bảo vệ dịch vụ khác bằng cách giới hạn mức tăng của nhóm."),
    mau("text", "PID inside     1\nPID on host    18422\nmemory.max     67108864\npids.max       32"),
    p("Read the first two lines together. The sleeping process sees PID 1 inside, while the host sees 18422. The third line gives the cgroup v2 memory ceiling in bytes, so dividing by 1,048,576 gives 64 MiB. The last line limits the group to 32 tasks, a separate budget that the worker can exhaust first.",
      "Bạn đọc hai dòng đầu cùng nhau. Tiến trình đang ngủ thấy PID 1 bên trong, còn máy chủ thấy 18422. Dòng ba ghi trần bộ nhớ cgroup v2 theo byte nên chia cho 1.048.576 sẽ ra 64 MiB. Dòng cuối giới hạn nhóm ở 32 tác vụ, ngân sách riêng mà worker có thể dùng hết trước."),
    p("A reviewer can compare the namespace identifiers recorded for the worker with those of the host’s first process. Different identifiers provide evidence of distinct views for that resource.",
      "Người duyệt có thể so mã namespace của worker với tiến trình đầu trên máy chủ. Mã khác nhau cho thấy có góc nhìn riêng với tài nguyên đó."),
    p("The task count includes threads, which matters for applications that create a worker pool. A service with ten processes may already be close to its limit if those processes each start several threads. Check the current usage and the configured ceiling together when diagnosing failed task creation.",
      "Số tác vụ gồm cả luồng, điều này quan trọng với ứng dụng tạo nhóm worker. Dịch vụ có mười tiến trình có thể đã gần trần nếu mỗi tiến trình mở vài luồng. Bạn xem mức dùng hiện tại cùng trần đã cấu hình khi chẩn đoán lỗi tạo tác vụ."),
    p("A memory limit has a different failure mode. If the worker’s allocations exceed the budget and the kernel cannot reclaim enough memory, the group can experience an out-of-memory kill. Check the service restart history and the group’s memory events before concluding that the application crashed on its own.",
      "Hạn mức bộ nhớ có kiểu lỗi khác. Nếu worker cấp phát vượt ngân sách và nhân không thu hồi đủ bộ nhớ, tiến trình trong nhóm có thể bị kết thúc vì hết bộ nhớ. Bạn kiểm lịch sử khởi động lại và sự kiện bộ nhớ của nhóm trước khi kết luận ứng dụng tự sập."),
    p("The team can also set a CPU budget for a busy worker. That choice affects how quickly the worker finishes a batch, so test it alongside the request latency of the neighboring API. If reports finish on time but the API becomes slow, try reducing the worker’s share of CPU time and repeat the same load test.",
      "Đội còn có thể đặt ngân sách CPU cho worker bận. Lựa chọn đó ảnh hưởng thời gian hoàn thành lô công việc nên bạn thử cùng độ trễ yêu cầu của API bên cạnh. Nếu báo cáo xong đúng hạn nhưng API chậm đi, bạn thử giảm phần thời gian CPU của worker rồi chạy lại cùng phép thử tải."),
    h("When configuration opens the boundary",
      "Khi cấu hình mở ranh giới"),
    p("Docker normally restricts kernel privileges, filters system calls and limits device access. On supported hosts it can also apply a security profile to file access. Privileged mode grants broad powers and relaxes several of these protections at once, even when the process still has a separate PID and network view.",
      "Docker thường giới hạn đặc quyền nhân, lọc lời gọi hệ thống và hạn chế truy cập thiết bị. Trên máy hỗ trợ, nó còn có thể áp hồ sơ bảo mật cho truy cập tệp. Chế độ privileged cấp quyền rộng và nới nhiều lớp bảo vệ cùng lúc, kể cả khi tiến trình vẫn có góc nhìn PID và mạng riêng."),
    p("A second risk comes from the Docker daemon’s Unix socket. A client that can send unrestricted requests to a rootful daemon can ask it to perform host-level operations. The daemon’s authority matters here, even when the client itself runs as a regular user.",
      "Rủi ro thứ hai đến từ socket Unix của daemon Docker. Bên gửi được yêu cầu không giới hạn tới daemon chạy root có thể yêu cầu nó thực hiện thao tác cấp máy chủ. Quyền của daemon mới quyết định ở đây, kể cả khi bên gọi chạy bằng tài khoản thường."),
    loi("A monitoring agent mounts the socket read-only because the team thinks that will limit it to queries. The mount flag governs filesystem writes, while requests travel through the socket as messages. Use a restricted monitoring interface that authorizes specific operations and keep the raw socket away from the worker.",
      "Tác nhân giám sát gắn socket chỉ đọc vì đội nghĩ như vậy sẽ giới hạn nó vào truy vấn. Cờ gắn quản lý ghi hệ thống tệp, còn yêu cầu đi qua socket dưới dạng thông điệp. Bạn dùng giao diện giám sát giới hạn thao tác được phép và giữ socket gốc ngoài worker."),
    p("For builds, a dedicated rootless BuildKit service lets the CI job produce images without access to the host’s Docker control socket. The original Kaniko repository was archived in June 2025, so a team choosing a builder for new work should check who will supply its security updates.",
      "Khi dựng ảnh, dịch vụ BuildKit rootless riêng cho phép CI tạo ảnh mà không cần truy cập socket điều khiển Docker trên máy chủ. Kho Kaniko gốc đã được lưu trữ từ tháng 6/2025 nên đội chọn bộ dựng cho dự án mới cần xem ai sẽ cung cấp bản vá bảo mật."),
    h("Three places a boundary can fail",
      "Ba nơi ranh giới có thể hỏng"),
    p("After checking mounts and shared namespaces, turn to the runtime that sets up the process. In 2019, CVE-2019-5736 put hosts at risk when an attacker controlled a root process in a container running on vulnerable runc. In 2024, CVE-2024-21626 exposed host resources through a runtime defect, so the team needed to update runc even on machines with tightly restricted workloads.",
      "Sau khi kiểm điểm gắn và namespace dùng chung, bạn chuyển sang bộ chạy thiết lập tiến trình. Năm 2019, CVE-2019-5736 khiến máy chủ gặp rủi ro khi kẻ tấn công kiểm soát tiến trình root trong container chạy trên bản runc bị lỗi. Năm 2024, lỗi bộ chạy CVE-2024-21626 làm lộ tài nguyên máy chủ nên đội cần cập nhật runc cả trên máy đã siết chặt ứng dụng."),

    p("In November 2025, three high-severity runc vulnerabilities, CVE-2025-31133, CVE-2025-52565 and CVE-2025-52881, were fixed in 1.2.8, 1.3.3 and 1.4.0-rc.3. A host patched then still needs a fresh review because branches through 1.3.x no longer receive fixes.",
      "Tháng 11/2025, ba lỗi mức cao của runc là CVE-2025-31133, CVE-2025-52565 và CVE-2025-52881 được vá ở 1.2.8, 1.3.3 và 1.4.0-rc.3. Máy đã vá lúc đó vẫn cần rà lại vì các dòng từ 1.3.x trở xuống không còn nhận bản sửa."),
    p("On December 18, 2026, CVE-2026-151720 affected only configurations using <code>tmpcopyup</code>, a default in Podman that Docker and containerd do not use. The fixes are in 1.4.5, 1.5.4 and 1.6.1. For LabFlow, check the runtime and that option together before deciding which hosts need attention.",
      "Ngày 18/12/2026, CVE-2026-151720 chỉ ảnh hưởng cấu hình dùng <code>tmpcopyup</code>, tuỳ chọn mặc định ở Podman mà Docker và containerd không dùng. Bản vá có ở 1.4.5, 1.5.4 và 1.6.1. Với LabFlow, bạn kiểm cả bộ chạy lẫn tuỳ chọn đó để xác định máy nào cần xử lý."),
    p("Dirty Pipe (CVE-2022-0847) affected the shared Linux kernel. On vulnerable hosts even an ordinary process could modify data in a read-only file, so the team needed the distribution’s kernel fix. Check the running kernel after the update because installing a package and activating it can happen at different times.",
      "Dirty Pipe (CVE-2022-0847) ảnh hưởng nhân Linux dùng chung. Trên máy bị lỗi, ngay cả tiến trình thường cũng có thể sửa dữ liệu trong tệp chỉ đọc nên đội cần bản vá nhân của bản phân phối. Bạn kiểm nhân đang chạy sau cập nhật vì cài gói và kích hoạt có thể diễn ra ở hai thời điểm khác nhau."),
    p("LabFlow’s grading service deserves a stronger boundary because the submitted code is deliberately untrusted. Evaluate a sandbox such as gVisor or a microVM approach using Firecracker, and keep those jobs away from application secrets. The API and the grading worker have different exposure even when both use signed images.",
      "Dịch vụ chấm bài LabFlow cần ranh giới mạnh hơn vì chủ đích là chạy mã chưa tin cậy. Bạn đánh giá môi trường cách ly như gVisor hoặc cách dùng máy ảo nhỏ với Firecracker, đồng thời giữ tác vụ đó xa bí mật ứng dụng. API và worker chấm bài có mức phơi ra khác nhau dù cả hai dùng ảnh đã ký."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Save <code>boundary.js</code> and run <code>node boundary.js</code>. The records describe two fictional workloads and do not inspect the host.","Lưu <code>boundary.js</code> rồi chạy <code>node boundary.js</code>. Bản ghi mô tả hai ứng dụng giả định và không kiểm tra máy chủ thật."],
    ["Find the settings that weaken the worker’s isolation. Remove access to the daemon, set the task limit to 32 and compare the resulting report.","Bạn tìm cấu hình làm yếu cô lập của worker. Bỏ quyền truy cập daemon, đặt trần tác vụ 32 rồi so báo cáo."],
    ["Add a third workload sharing the host PID view and explain why a memory limit cannot repair that exposure.","Thêm ứng dụng thứ ba dùng chung góc nhìn PID của máy chủ và giải thích vì sao hạn mức bộ nhớ không xử lý được rủi ro đó."],
  ],
  giai: [
    chay(`const services = JSON.parse(\`[
  {"name":"api","privileged":false,"socket":false,"hostPid":false,"tasks":32},
  {"name":"grader","privileged":true,"socket":true,"hostPid":false,"tasks":null}
]\`);
for (const service of services) {
  const warnings = [];
  if (service.privileged) warnings.push("privileged");
  if (service.socket) warnings.push("daemon access");
  if (service.hostPid) warnings.push("host PID");
  if (!Number.isInteger(service.tasks) || service.tasks < 1) warnings.push("task limit");
  console.log(service.name, warnings.join(", ") || "checks passed");
}`,
      `api checks passed
grader privileged, daemon access, task limit`),
    p("The worker has three configuration problems and needs a separate review of its execution boundary. The API passes the selected checks, which only cover the fields in this exercise. A shared PID view deserves its own finding regardless of the memory budget.", "Worker có ba vấn đề cấu hình và cần rà riêng ranh giới thực thi. API qua các phép kiểm đã chọn, vốn chỉ bao phủ trường trong bài tập. Góc nhìn PID dùng chung cần phát hiện riêng bất kể ngân sách bộ nhớ."),
  ],
  tuKiem: [
    [["Why can the host see a container process?","Vì sao máy chủ thấy tiến trình container?"],
      ["The host has a broader PID view. The kernel tracks the same process in both views.","Máy chủ có góc nhìn PID rộng hơn. Nhân theo dõi cùng tiến trình trong cả hai góc nhìn."]],
    [["Does a task limit restrict file access?","Trần tác vụ có giới hạn truy cập tệp không?"],
      ["A task limit controls how many tasks the group can create. The mount namespace decides which files the worker sees, while identity, permissions and security policy govern access.","Trần tác vụ giới hạn số tác vụ nhóm tạo được. Mount namespace quyết định worker thấy tệp nào, còn danh tính, quyền tệp và chính sách bảo mật quyết định truy cập."]],
    [["Why review a read-only socket?","Vì sao rà socket chỉ đọc?"],
      ["The client may still send requests. The receiving daemon decides what operations it will perform.","Bên gọi vẫn có thể gửi yêu cầu. Daemon nhận quyết định sẽ thực hiện thao tác nào."]],
    [["Why patch the host kernel?","Vì sao vá nhân máy chủ?"],
      ["All ordinary containers on that host rely on it. A kernel defect may affect several workloads.","Mọi container thông thường trên máy đều dựa vào nó. Lỗi nhân có thể ảnh hưởng nhiều ứng dụng."]],
  ],
  phongVan: [
    [["How would you isolate submitted code?","Bạn cô lập mã nộp thế nào?"],
      ["“I’d separate grading from the API and evaluate a sandbox or microVM. I’d also limit resources and keep production credentials out of the grading environment.”","“Em tách chấm bài khỏi API và đánh giá sandbox hoặc máy ảo nhỏ. Em còn giới hạn tài nguyên và giữ thông tin xác thực production ngoài môi trường chấm.”"]],
    [["What would you check first after an isolation incident?","Bạn kiểm gì trước sau sự cố cô lập?"],
      ["“I’d compare the actual mounts, privileges and namespace settings with the approved configuration. Then I’d check the runtime and running kernel against vendor notices.”","“Em so điểm gắn, đặc quyền và namespace thực tế với cấu hình đã duyệt. Sau đó em đối chiếu bộ chạy và nhân đang chạy với thông báo nhà cung cấp.”"]],
  ],
  tiep: link('cloud-container-security', 'ccs-6-2-non-root', "6.2 — Non-root, rootless Docker, user namespaces and Podman", "6.2 — Non-root, Docker rootless, user namespace và Podman"),
  lien: [
    link("docker", "dk-1-1-container-la-gi", "Docker · What is a container?", "Docker · Container là gì?"),
    link("docker", "dk-1-5-ngan-xep-runtime", "Docker · Runtime stack", "Docker · Ngăn xếp runtime"),
    link("docker", "dk-15-2-rootless-podman", "Docker · Rootless and Podman", "Docker · Rootless và Podman"),
  ],
});
