import { bai, h, p, loi, mau, chay, soDo, link } from './_chung.mjs';
export const hamBai = bai({
  lead: ["A LabFlow report job fills its temporary directory and the database on the same host begins to slow down. The team wants to restrict writes and reserve enough resources for other services, but the worker needs a place to assemble each report. You’ll map those writes, choose limits from observations and review a Compose configuration before rollout.","Tác vụ báo cáo LabFlow làm đầy thư mục tạm và cơ sở dữ liệu trên cùng máy bắt đầu chậm lại. Đội muốn giới hạn ghi và dành đủ tài nguyên cho dịch vụ khác nhưng worker cần chỗ ghép từng báo cáo. Bạn sẽ lập bản đồ các lượt ghi, chọn hạn mức từ quan sát và rà cấu hình Compose trước khi triển khai."],
  noiDung: [
    h("Where does a container write?",
      "Container ghi vào đâu?"),
    p("An image supplies a stack of filesystem layers. At startup Docker normally adds a writable layer where the process can create, change and remove files. That is convenient for a developer, but it also gives a compromised application places to leave unexpected files or modify code that it can write.",
      "Image cung cấp các tầng hệ thống tệp. Lúc khởi động Docker thường thêm tầng ghi được để tiến trình tạo, sửa và xoá tệp. Điều này thuận tiện cho lập trình viên nhưng cũng cho ứng dụng bị chiếm quyền chỗ để lại tệp lạ hoặc sửa mã mà nó được ghi."),
    p("A read-only root filesystem closes that writable layer to ordinary application changes. Separate mounts still have their own access rules, so the worker can write to a carefully chosen location. Start by asking how long each piece of data needs to survive.",
      "Hệ thống tệp gốc chỉ đọc (read-only root filesystem) ngăn ứng dụng sửa tầng ghi thông thường. Các điểm gắn riêng vẫn có luật truy cập riêng nên worker có thể ghi vào vị trí được chọn kỹ. Bạn bắt đầu bằng câu hỏi mỗi loại dữ liệu cần tồn tại bao lâu."),
    soDo("A[Report worker] --> B[Read-only application]\n  A --> C[Temporary workspace]\n  A --> D[Persistent reports]",
      "A[Worker báo cáo] --> B[Ứng dụng chỉ đọc]\n  A --> C[Vùng làm việc tạm]\n  A --> D[Báo cáo bền vững]"),
    p("For a test run, inspect the filesystem changes with a tool such as <code>docker diff</code>. It reports additions, changes and deletions in the container layer. Compare the results with the mount list because data written to an external volume requires separate inspection.",
      "Trong lượt thử, bạn xem thay đổi hệ thống tệp bằng công cụ như <code>docker diff</code>. Nó báo phần thêm, đổi và xoá trong tầng container. Bạn so kết quả với danh sách điểm gắn vì dữ liệu ghi vào volume ngoài cần kiểm riêng."),
    p("Exercise the complete workflow before deciding which paths to open. A server might create a runtime file during startup, write a cache during the first request and use a temporary directory only when processing a large upload. A health check alone can miss the last two operations.",
      "Bạn thử trọn quy trình trước khi quyết định mở đường dẫn nào. Máy chủ có thể tạo tệp lúc khởi động, ghi bộ nhớ đệm ở yêu cầu đầu và chỉ dùng thư mục tạm khi xử lý tệp lớn. Chỉ kiểm sức khoẻ có thể bỏ sót hai thao tác cuối."),
    h("A scratch area with a ceiling",
      "Vùng nháp có giới hạn"),
    p("A temporary filesystem, or tmpfs, uses memory for short-lived files and loses its contents when the mount goes away. Think of it as a scratch pad for an unfinished report. The completed file belongs on a separate persistent volume or in an object store that can survive replacement of the worker.",
      "Hệ thống tệp tạm (tmpfs) dùng bộ nhớ cho tệp ngắn hạn và mất nội dung khi điểm gắn biến mất. Bạn hình dung nó như khay giấy nháp cho báo cáo đang làm. Tệp hoàn chỉnh cần nằm trên volume bền vững riêng hoặc trong kho đối tượng sống qua lần thay worker."),
    mau("yaml", "services:\n  worker:\n    image: labflow-worker\n    user: \"10001:10001\"\n    read_only: true\n    tmpfs:\n      - /tmp:rw,noexec,nosuid,size=64m\n    volumes:\n      - reports:/app/output\n    mem_limit: 512m\n    memswap_limit: 512m\n    cpus: 0.5\n    cpu_shares: 512\n    pids_limit: 100\nvolumes:\n  reports: {}"),
    p("The worker block names the image and selects user and group 10001. With <code>read_only</code> enabled, the application cannot write to its root filesystem, so the next line gives it a scratch area at <code>/tmp</code>. The mount permits writes up to 64 MiB, with <code>noexec</code> restricting direct execution and <code>nosuid</code> blocking privilege gains from set-user-ID and set-group-ID files there.",
      "Khối worker nêu image và chọn người dùng cùng nhóm 10001. Khi bật <code>read_only</code>, ứng dụng không ghi được vào hệ thống tệp gốc nên dòng kế cấp vùng nháp ở <code>/tmp</code>. Điểm gắn cho ghi tối đa 64 MiB, với <code>noexec</code> hạn chế thực thi trực tiếp và <code>nosuid</code> chặn nhận thêm quyền từ tệp set-user-ID và set-group-ID tại đó."),
    p("The next mount connects the named volume <code>reports</code> to <code>/app/output</code>. That is where the worker saves the completed file, so the team needs to prepare the volume for the worker’s account. The final declaration at the bottom of the file defines the volume that this line refers to.",
      "Điểm gắn kế tiếp nối volume tên <code>reports</code> với <code>/app/output</code>. Worker lưu tệp hoàn chỉnh ở đó nên đội cần chuẩn bị quyền cho tài khoản của worker. Khai báo cuối tệp định nghĩa volume mà dòng này tham chiếu."),
    loi("A reviewer sees <code>noexec</code> and concludes that every file there is harmless. An interpreter can still read data from the directory, and an application can misuse writable content in other ways. Keep the temporary area small, limit its readers and treat uploaded files as untrusted input.",
      "Người duyệt thấy <code>noexec</code> rồi kết luận mọi tệp ở đó đều vô hại. Trình thông dịch vẫn có thể đọc dữ liệu trong thư mục và ứng dụng có thể dùng sai nội dung ghi được theo cách khác. Bạn giữ vùng tạm nhỏ, giới hạn người đọc và coi tệp tải lên là đầu vào chưa tin cậy."),
    h("How much memory is enough?",
      "Bao nhiêu bộ nhớ là đủ?"),
    p("The memory limit applies to the workload’s memory use, which includes the cost of temporary files held in memory. A 64 MiB scratch directory does not add another 64 MiB to the worker’s budget. If the application already uses 480 MiB and then needs 64 MiB of temporary space, the combined demand can exceed a 512 MiB limit.",
      "Hạn mức bộ nhớ áp cho lượng dùng của ứng dụng, gồm cả chi phí tệp tạm giữ trong bộ nhớ. Thư mục nháp 64 MiB không cộng thêm 64 MiB vào ngân sách worker. Nếu ứng dụng đã dùng 480 MiB rồi cần thêm 64 MiB tạm, tổng nhu cầu có thể vượt giới hạn 512 MiB."),
    p("The two lines after the mount explain what happens when memory fills up. With <code>mem_limit</code> alone set to 512 MiB, a host with swap can allow another 512 MiB of swap, bringing the combined allowance to 1 GiB. Setting <code>memswap_limit</code> to the same 512 MiB as the memory limit leaves no extra swap allowance.",
      "Hai dòng sau điểm gắn giải thích chuyện gì xảy ra khi bộ nhớ đầy. Nếu chỉ đặt <code>mem_limit</code> ở 512 MiB, máy có swap có thể cho dùng thêm 512 MiB swap, nâng tổng lên 1 GiB. Đặt <code>memswap_limit</code> bằng đúng trần bộ nhớ 512 MiB thì không cấp thêm phần swap."),
    p("When memory runs out, the kernel may terminate a process. A restart or an exit status alone does not establish the cause. Compare the timing with memory events, workload pressure and the largest report being processed before raising the limit.",
      "Khi hết bộ nhớ, nhân có thể kết thúc tiến trình. Chỉ việc khởi động lại hoặc mã thoát chưa xác định được nguyên nhân. Bạn so thời điểm với sự kiện bộ nhớ, áp lực tải và báo cáo lớn nhất đang xử lý trước khi nâng trần."),
    h("CPU time and the number of tasks",
      "Thời gian CPU và số tác vụ"),
    p("The next line, <code>cpus: 0.5</code>, limits the worker to half a core’s worth of time over the scheduling period. The following <code>cpu_shares</code> value of 512 sets its relative weight when workloads compete for CPU time. Even if the database is idle, a busy worker still has to respect its quota.",
      "Dòng tiếp theo, <code>cpus: 0.5</code>, giới hạn worker ở lượng thời gian tương đương nửa lõi trong kỳ lập lịch. Giá trị <code>cpu_shares</code> bằng 512 ở dòng sau đặt trọng số tương đối khi các ứng dụng tranh thời gian CPU. Kể cả lúc cơ sở dữ liệu rảnh, worker bận vẫn phải tuân thủ hạn mức."),
    p("The last service setting, <code>pids_limit</code>, caps the group at 100 tasks. That helps contain a fork bomb, where uncontrolled process creation can quickly exhaust available slots. Threads count too, so a Node or Java worker with several thread pools needs a test under realistic concurrency.",
      "Thiết lập cuối của dịch vụ, <code>pids_limit</code>, giới hạn nhóm ở 100 tác vụ. Nó giúp kiềm chế fork bomb, tình trạng tạo tiến trình mất kiểm soát có thể làm cạn chỗ rất nhanh. Luồng cũng được tính nên worker Node hoặc Java có nhiều nhóm luồng cần thử với mức đồng thời thực tế."),
    p("Measure peak usage during a busy period and leave room for startup and recovery. If the worker queues grow while CPU throttling increases, compare the effect of changing concurrency with the effect of raising the quota. Keep enough capacity for the database and the host’s own work.",
      "Bạn đo mức dùng đỉnh lúc bận và dành chỗ cho khởi động cùng phục hồi. Nếu hàng chờ worker dài thêm khi CPU bị giảm tốc nhiều hơn, bạn so tác động của đổi mức đồng thời với nâng hạn mức. Bạn dành đủ tài nguyên cho cơ sở dữ liệu và công việc của chính máy chủ."),
    p("Moving the worker to Kubernetes changes where the team sets these limits. For the container, use <code>readOnlyRootFilesystem: true</code> and <code>resources.limits</code>. For scratch space, mount an <code>emptyDir</code> with <code>medium: Memory</code> and a <code>sizeLimit</code>. The Pod specification has no equivalent of <code>pids_limit</code>, since the kubelet sets <code>podPidsLimit</code> for the whole Pod.",
      "Chuyển worker sang Kubernetes làm thay đổi nơi đội đặt hạn mức. Với container, bạn dùng <code>readOnlyRootFilesystem: true</code> và <code>resources.limits</code>. Với vùng nháp, bạn gắn <code>emptyDir</code> có <code>medium: Memory</code> và <code>sizeLimit</code>. Bản khai Pod không có trường tương ứng <code>pids_limit</code> vì kubelet đặt <code>podPidsLimit</code> cho cả Pod."),
    h("Reviewing the running service",
      "Rà dịch vụ đang chạy"),
    p("Inspect every mount source and destination. A broad host directory can expose files far outside the application’s needs, and a read-only Docker socket can still carry requests to the daemon. Give the worker access only to the paths needed for its own work.",
      "Bạn xem nguồn và đích của mọi điểm gắn. Thư mục máy chủ quá rộng có thể làm lộ tệp vượt xa nhu cầu ứng dụng, còn socket Docker chỉ đọc vẫn có thể chuyển yêu cầu tới daemon. Bạn chỉ cấp cho worker đường dẫn cần cho công việc của nó."),
    p("Docker Bench for Security checks for problems such as sensitive mounts, writable roots and missing resource limits. The tool says it follows CIS Docker Benchmark 1.6.0, while CIS publishes 1.9.1. A clean report therefore leaves the team with a separate task of checking any newer requirements in the version it has adopted.",
      "Docker Bench for Security tìm vấn đề như điểm gắn nhạy cảm, hệ thống tệp gốc ghi được và hạn mức tài nguyên bị thiếu. Công cụ ghi đang theo CIS Docker Benchmark 1.6.0, còn CIS phát hành bản 1.9.1. Vì vậy dù báo cáo sạch, đội vẫn phải tự đối chiếu các yêu cầu mới trong bản CIS đang áp dụng."),
    p("In the LabFlow review, ask for one successful report and one deliberately rejected write to the application directory in a test environment. Record the observed task count and memory use from that same run. Those observations give the next reviewer a baseline for spotting a change in behavior.",
      "Trong lần rà LabFlow, bạn yêu cầu một báo cáo tạo thành công và một lần ghi vào thư mục ứng dụng bị từ chối theo dự kiến trong môi trường thử. Bạn ghi số tác vụ và bộ nhớ quan sát trong cùng lượt đó. Quan sát này cho người duyệt sau mốc so sánh để phát hiện thay đổi hành vi."),
    p("The report also has limits. A host can still run out of disk space if logs grow without rotation, and a separate image build can consume memory outside the worker’s budget. Track those operations alongside the service so the team knows which resource needs attention.",
      "Báo cáo cũng có giới hạn. Máy chủ vẫn có thể hết đĩa nếu log tăng mà không xoay vòng, còn lượt dựng ảnh riêng có thể dùng bộ nhớ ngoài ngân sách worker. Bạn theo dõi các hoạt động đó cùng dịch vụ để đội biết tài nguyên nào cần chú ý."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Save <code>budget.js</code> and run <code>node budget.js</code>. The JSON contains sample limits and peak observations in MiB, with no load generated on your machine.","Lưu <code>budget.js</code> rồi chạy <code>node budget.js</code>. JSON chứa hạn mức và quan sát đỉnh mẫu tính bằng MiB, không tạo tải trên máy bạn."],
    ["Compare the worker’s combined demand with its memory limit. Change the scratch budget and the task ceiling, then explain which new failures you would test for.","Bạn so tổng nhu cầu worker với trần bộ nhớ. Đổi ngân sách vùng tạm và trần tác vụ rồi giải thích cần thử lỗi mới nào."],
    ["Add a service that has a writable root and a missing task limit. Draft a review note naming the missing controls and evidence needed before rollout.","Thêm dịch vụ có hệ thống tệp gốc ghi được và thiếu trần tác vụ. Soạn ghi chú duyệt nêu chốt còn thiếu và bằng chứng cần trước triển khai."],
  ],
  giai: [
    chay(`const services = JSON.parse(\`[
  {"name":"worker","readOnly":true,"memory":512,"peak":480,"scratch":64,"tasks":100,"used":96},
  {"name":"api","readOnly":false,"memory":256,"peak":160,"scratch":32,"tasks":null,"used":20}
]\`);
for (const service of services) {
  if (!service.readOnly) console.log(service.name, "writable root");
  const headroom = service.memory - service.peak - service.scratch;
  console.log(service.name, "memory margin MiB:", headroom);
  if (!service.tasks) console.log(service.name, "missing task limit");
  else console.log(service.name, "free task slots:", service.tasks - service.used);
}`,
      `worker memory margin MiB: -32
worker free task slots: 4
api writable root
api memory margin MiB: 64
api missing task limit`),
    p("The sample treats peak application memory and scratch usage as separate measurements taken at the same time. If you start with a total from the memory controller, check whether it already includes tmpfs before adding the scratch figures. Counting those pages twice would make the proposed limit look too low.", "Mẫu coi bộ nhớ ứng dụng lúc cao điểm và dung lượng vùng nháp là hai số đo riêng lấy cùng lúc. Nếu bắt đầu từ tổng do bộ điều khiển bộ nhớ báo, bạn kiểm tra tổng đó đã gồm tmpfs chưa trước khi cộng dung lượng vùng nháp. Tính hai lần các trang đó sẽ khiến trần đề xuất có vẻ quá thấp."),
    p("The worker’s modeled peak exceeds its limit by 32 MiB and leaves only four task slots. Reducing scratch space can cause a large report to fail, while raising the task ceiling might allow more concurrent work and increase memory demand. Measure both effects together.", "Đỉnh mô phỏng của worker vượt trần 32 MiB và chỉ còn bốn chỗ tác vụ. Giảm vùng tạm có thể khiến báo cáo lớn thất bại, còn nâng trần tác vụ có thể tăng công việc đồng thời và nhu cầu bộ nhớ. Bạn đo cả hai tác động cùng nhau."),
  ],
  tuKiem: [
    [["Can a read-only root coexist with uploads?","Filesystem gốc chỉ đọc có dùng cùng tải lên được không?"],
      ["Yes. A dedicated writable mount can receive uploads while the application files remain protected.","Có. Điểm gắn riêng ghi được có thể nhận tệp trong khi mã ứng dụng vẫn được bảo vệ."]],
    [["Why bound tmpfs?","Vì sao giới hạn tmpfs?"],
      ["Temporary files consume memory. A size limit helps keep one directory from exhausting the available budget.","Tệp tạm tiêu thụ bộ nhớ. Trần dung lượng giúp một thư mục khỏi dùng hết ngân sách."]],
    [["Why limit tasks separately?","Vì sao giới hạn tác vụ riêng?"],
      ["Small tasks can exhaust slots before memory runs out. In Kubernetes the kubelet applies the limit across the Pod, so include the other containers when estimating usage.","Tác vụ nhỏ có thể làm hết chỗ trước khi cạn bộ nhớ. Trong Kubernetes, kubelet áp trần cho cả Pod nên bạn tính cả container khác khi ước lượng mức dùng."]],
    [["Do CPU shares impose a fixed ceiling?","CPU shares có đặt trần cố định không?"],
      ["They express relative weight during contention. A quota controls the maximum CPU time.","Chúng biểu diễn trọng số tương đối khi tranh tài nguyên. Hạn mức kiểm soát thời gian CPU tối đa."]],
  ],
  phongVan: [
    [["How would you set resource limits for a new service?","Bạn đặt hạn mức cho dịch vụ mới thế nào?"],
      ["“I’d measure a realistic peak and include startup, retries and temporary files. Then I’d test the limits alongside other services and inspect the actual controller settings.”","“Em đo đỉnh thực tế, tính cả khởi động, thử lại và tệp tạm. Sau đó em thử hạn mức cùng dịch vụ khác rồi xem cấu hình bộ điều khiển thực tế.”"]],
    [["What would you do when a read-only deployment fails?","Bạn làm gì khi triển khai chỉ đọc thất bại?"],
      ["“I’d identify the first failed write and ask how long the data needs to live. Then I’d provide a narrow temporary or persistent mount and test the full workflow again.”","“Em tìm lần ghi thất bại đầu tiên và hỏi dữ liệu cần sống bao lâu. Sau đó em cấp điểm gắn tạm hoặc bền vững thật hẹp rồi thử lại toàn bộ quy trình.”"]],
  ],
  tiep: link('cloud-container-security', 'ccs-7-1-neu-da-hoc-k8s', "7.1 — If you took the Kubernetes course: RBAC, NetworkPolicy, Pod Security (recap)", "7.1 — Nếu đã học khoá Kubernetes: RBAC, NetworkPolicy, Pod Security (nhắc lại)"),
  lien: [
    link("cloud-container-security", "ccs-10-2-kube-bench", "Checking Docker and Kubernetes benchmarks", "Kiểm benchmark Docker và Kubernetes"),
    link("docker", "dk-6-4-chay-an-toan", "Docker · Running safely", "Docker · Chạy an toàn"),
    link("kubernetes", "k8s-8-1-rbac", "Kubernetes · RBAC", "Kubernetes · RBAC"),
  ],
});
