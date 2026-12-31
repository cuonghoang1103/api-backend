import { bai, h, p, loi, mau, chay, soDo, link } from './_chung.mjs';

export const hamBai = bai({
  lead: ["LabFlow runs its API and a grading worker on the same Linux host. The API handles trusted application code, while the worker receives submissions from strangers. A reviewer asks what stops a submission from affecting the API. You’ll read the boundaries the kernel actually enforces and decide where a stronger execution environment is justified.","LabFlow chạy API và worker chấm bài trên cùng máy Linux. API xử lý mã ứng dụng đáng tin, còn worker nhận bài nộp từ người lạ. Người duyệt hỏi điều gì ngăn bài nộp ảnh hưởng API. Bạn sẽ đọc các ranh giới mà nhân thực sự áp dụng và quyết định nơi nào cần môi trường chạy mạnh hơn."],
  noiDung: [
    h("Two apartments sharing one foundation",
      "Hai căn hộ chung nền móng"),
    p("A virtual machine normally boots its own guest kernel. A Linux container runs processes that call the host kernel directly, even when the filesystem looks like a complete distribution. The shared kernel makes it practical to start many small workloads, and it gives them a common point of exposure.",
      "Máy ảo thường khởi động nhân riêng của hệ điều hành khách. Container Linux chạy tiến trình gọi trực tiếp nhân máy chủ, ngay cả khi hệ thống tệp trông như bản phân phối hoàn chỉnh. Nhân dùng chung giúp khởi động nhiều ứng dụng nhỏ và cũng tạo điểm chung có thể bị ảnh hưởng."),
    p("When the worker opens a file, Linux must decide which path the process means and whether the process may use it. When the worker allocates memory, Linux must decide how much the group is allowed to consume. Namespaces help answer the first question and control groups help answer the second.",
      "Khi worker mở tệp, Linux phải xác định đường dẫn mà tiến trình muốn dùng và liệu nó có quyền hay không. Khi worker cấp phát bộ nhớ, Linux phải quyết định nhóm được dùng bao nhiêu. Namespace giúp trả lời câu đầu còn nhóm kiểm soát giúp trả lời câu thứ hai."),
    soDo("A[API processes] --> C[Host kernel]\n  B[Worker processes] --> C\n  C --> D[Namespace views]\n  C --> E[Resource limits]",
      "A[Tiến trình API] --> C[Nhân máy chủ]\n  B[Tiến trình worker] --> C\n  C --> D[Góc nhìn namespace]\n  C --> E[Hạn mức tài nguyên]"),
    h("Why one process has two numbers",
      "Vì sao một tiến trình có hai số?"),
    p("A namespace gives a process a particular view of a kernel resource. In a PID namespace the first process can see itself as process 1. The host sees the same process under another identifier, so a monitoring tool on the host can still account for its memory and CPU use.",
      "Namespace cho tiến trình một góc nhìn riêng về tài nguyên nhân. Trong PID namespace, tiến trình đầu có thể thấy mình là tiến trình 1. Máy chủ thấy cùng tiến trình với mã khác nên công cụ giám sát trên máy chủ vẫn tính được bộ nhớ và CPU mà nó dùng."),
    p("A mount namespace gives the worker its own view of mounted filesystems. A network namespace can provide separate interfaces and ports, while a user namespace can map identities between the container and host. Other namespaces isolate details such as host names, interprocess communication, clocks and the view of the control group hierarchy.",
      "Mount namespace cho worker góc nhìn riêng về các hệ thống tệp được gắn. Network namespace có thể cung cấp giao diện và cổng riêng, còn user namespace có thể ánh xạ danh tính giữa container và máy chủ. Các namespace khác tách tên máy, liên lạc giữa tiến trình, đồng hồ và góc nhìn về cây nhóm kiểm soát."),
    p("These views are configurable. Two containers in the same Kubernetes Pod normally share networking, and an administrator can deliberately share the host’s process view with a container. Read the actual settings before assuming that a boundary exists.",
      "Các góc nhìn này có thể cấu hình được. Hai container trong cùng Pod Kubernetes thường dùng chung mạng, còn quản trị viên có thể chủ động chia sẻ góc nhìn tiến trình máy chủ với container. Bạn đọc cấu hình thực tế trước khi giả định có ranh giới."),
    h("The resource budget",
      "Ngân sách tài nguyên"),
    p("A control group, or cgroup, accounts for a group of processes and can enforce limits on their resource use. A process that starts many children can exhaust the host’s ability to create more tasks. A task limit protects the other services by restricting how far that group can grow.",
      "Nhóm kiểm soát (cgroup) thống kê tài nguyên của nhóm tiến trình và có thể áp hạn mức. Tiến trình tạo nhiều tiến trình con có thể làm máy chủ hết khả năng tạo tác vụ mới. Hạn mức tác vụ bảo vệ dịch vụ khác bằng cách giới hạn mức tăng của nhóm."),
    mau("text", "PID inside     1\nPID on host    18422\nmemory.max     67108864\npids.max       32"),
    p("This is a worked example of observations from a Linux host using cgroup v2. The two PID values identify the same sleeping process from different views. The memory ceiling is 64 MiB because each mebibyte contains 1,048,576 bytes, and the task ceiling is 32.",
      "Đây là ví dụ đọc quan sát trên máy Linux dùng cgroup v2. Hai giá trị PID nhận diện cùng tiến trình đang ngủ từ hai góc nhìn. Trần bộ nhớ là 64 MiB vì mỗi mebibyte chứa 1.048.576 byte, còn trần tác vụ là 32."),
    p("A reviewer can compare the namespace identifiers recorded for the worker with those of the host’s first process. Different identifiers provide evidence of distinct views for that resource.",
      "Người duyệt có thể so mã namespace của worker với tiến trình đầu trên máy chủ. Mã khác nhau cho thấy có góc nhìn riêng với tài nguyên đó."),
    p("The task count includes threads, which matters for applications that create a worker pool. A service with ten processes may already be close to its limit if those processes each start several threads. Check the current usage and the configured ceiling together when diagnosing failed task creation.",
      "Số tác vụ gồm cả luồng, điều này quan trọng với ứng dụng tạo nhóm worker. Dịch vụ có mười tiến trình có thể đã gần trần nếu mỗi tiến trình mở vài luồng. Bạn xem mức dùng hiện tại cùng trần đã cấu hình khi chẩn đoán lỗi tạo tác vụ."),
    p("A memory limit has a different failure mode. If the worker’s allocations exceed the budget and the kernel cannot reclaim enough memory, the group can experience an out-of-memory kill. Check the service restart history and the group’s memory events before concluding that the application crashed on its own.",
      "Hạn mức bộ nhớ có kiểu lỗi khác. Nếu worker cấp phát vượt ngân sách và nhân không thu hồi đủ bộ nhớ, tiến trình trong nhóm có thể bị kết thúc vì hết bộ nhớ. Bạn kiểm lịch sử khởi động lại và sự kiện bộ nhớ của nhóm trước khi kết luận ứng dụng tự sập."),
    p("The team can also set a CPU budget for a busy worker. That choice affects how quickly the worker finishes a batch, so test it alongside the request latency of the neighboring API. A good limit gives both services enough room to do useful work while keeping one busy job from consuming the whole host.",
      "Đội còn có thể đặt ngân sách CPU cho worker bận. Lựa chọn đó ảnh hưởng thời gian hoàn thành lô công việc nên bạn thử cùng độ trễ yêu cầu của API bên cạnh. Hạn mức phù hợp cho cả hai đủ chỗ làm việc và ngăn một tác vụ bận chiếm toàn bộ máy chủ."),
    h("When configuration opens the boundary",
      "Khi cấu hình mở ranh giới"),
    p("Docker normally restricts kernel privileges, filters system calls and limits device access. On supported hosts it can also apply a security profile to file access. Privileged mode grants broad powers and relaxes several of these protections at once, even when the process still has a separate PID and network view.",
      "Docker thường giới hạn đặc quyền nhân, lọc lời gọi hệ thống và hạn chế truy cập thiết bị. Trên máy hỗ trợ, nó còn có thể áp hồ sơ bảo mật cho truy cập tệp. Chế độ privileged cấp quyền rộng và nới nhiều lớp bảo vệ cùng lúc, kể cả khi tiến trình vẫn có góc nhìn PID và mạng riêng."),
    p("A second risk comes from the Docker daemon’s Unix socket. A client that can send unrestricted requests to a rootful daemon can ask it to perform host-level operations. The daemon’s authority matters here, even when the client itself runs as a regular user.",
      "Rủi ro thứ hai đến từ socket Unix của daemon Docker. Bên gửi được yêu cầu không giới hạn tới daemon chạy root có thể yêu cầu nó thực hiện thao tác cấp máy chủ. Quyền của daemon mới quyết định ở đây, kể cả khi bên gọi chạy bằng tài khoản thường."),
    loi("A monitoring agent mounts the socket read-only because the team thinks that will limit it to queries. The mount flag governs filesystem writes, while requests travel through the socket as messages. Use a restricted monitoring interface that authorizes specific operations and keep the raw socket away from the worker.",
      "Tác nhân giám sát gắn socket chỉ đọc vì đội nghĩ như vậy sẽ giới hạn nó vào truy vấn. Cờ gắn quản lý ghi hệ thống tệp, còn yêu cầu đi qua socket dưới dạng thông điệp. Bạn dùng giao diện giám sát giới hạn thao tác được phép và giữ socket gốc ngoài worker."),
    p("For builds, consider a dedicated rootless BuildKit service with restricted access and separate storage. That gives a CI job a way to produce images without handing it the host’s general-purpose Docker control interface. Verify the builder’s isolation and credentials as part of the design.",
      "Để dựng ảnh, bạn cân nhắc dịch vụ BuildKit rootless riêng với truy cập giới hạn và kho tách biệt. Nhờ đó tác vụ CI tạo được image mà không cần giao giao diện điều khiển Docker tổng quát của máy chủ. Bạn kiểm cả cô lập và thông tin xác thực của bộ dựng khi thiết kế."),
    h("Three places a boundary can fail",
      "Ba nơi ranh giới có thể hỏng"),
    p("Start with configuration, including powerful mounts and shared namespaces. Next inspect the runtime, the software that prepares the process and applies its isolation settings. Vulnerabilities in runc such as CVE-2019-5736 and CVE-2024-21626 illustrate how a runtime defect can undermine those settings.",
      "Bạn bắt đầu từ cấu hình, gồm điểm gắn có quyền rộng và namespace dùng chung. Tiếp theo xem bộ chạy (runtime), phần mềm chuẩn bị tiến trình và áp cấu hình cô lập. Các lỗi runc như CVE-2019-5736 và CVE-2024-21626 cho thấy lỗi bộ chạy có thể phá tác dụng của cấu hình đó."),
    p("Finally consider kernel defects. Dirty Pipe, CVE-2022-0847, showed why a read-only file and an ordinary account cannot substitute for a kernel patch. Check the distribution’s security notice and the running kernel, since installing an update and activating it can be separate events.",
      "Cuối cùng bạn xét lỗi nhân. Dirty Pipe, CVE-2022-0847, cho thấy vì sao tệp chỉ đọc và tài khoản thường không thể thay cho bản vá nhân. Bạn kiểm thông báo bảo mật của bản phân phối và nhân đang chạy vì cài cập nhật và kích hoạt có thể là hai việc riêng."),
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
      ["It limits task creation. File access depends on mounts, identity and security policy.","Nó giới hạn tạo tác vụ. Truy cập tệp phụ thuộc điểm gắn, danh tính và chính sách."]],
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
  tiep: link('cloud-container-security', 'ccs-6-2-non-root', "6.2 — Linux capabilities", "6.2 — Linux capabilities"),
  lien: [
    link("docker", "dk-1-1-container-la-gi", "Docker · What is a container?", "Docker · Container là gì?"),
    link("docker", "dk-1-5-ngan-xep-runtime", "Docker · Runtime stack", "Docker · Ngăn xếp runtime"),
    link("docker", "dk-15-2-rootless-podman", "Docker · Rootless and Podman", "Docker · Rootless và Podman"),
  ],
});
