import { bai, h, p, loi, mau, chay, soDo, link } from './_chung.mjs';

export const hamBai = bai({
  lead: ["LabFlow’s API team has updated every application dependency. The next scan still flags utilities that the service never calls, and the smallest candidate image fails its first database request. You’ll compare four base image families, plan a debugging session and work out which compatibility check the build missed.","Đội API LabFlow vừa cập nhật mọi thư viện ứng dụng. Lần quét tiếp theo vẫn báo lỗi ở tiện ích dịch vụ không gọi, còn ảnh ứng viên nhỏ nhất thất bại ngay yêu cầu cơ sở dữ liệu đầu tiên. Bạn sẽ so bốn họ ảnh nền, lên kế hoạch gỡ lỗi và tìm phép kiểm tương thích mà bản dựng bỏ sót."],
  noiDung: [
    h("What came with the room?",
      "Trong phòng có sẵn những gì?"),
    p("Imagine renting a hotel room with a toolbox in every drawer. The tools make sense in a workshop, but in the guest room each one needs maintenance and could be misused. The base image supplies a similar collection of programs and libraries, including some that the application never needs.",
      "Bạn hình dung thuê phòng khách sạn có hộp đồ nghề trong từng ngăn kéo. Các dụng cụ hợp với xưởng nhưng trong phòng khách mỗi thứ đều cần bảo trì và có thể bị dùng sai. Ảnh nền cung cấp một bộ chương trình và thư viện tương tự, gồm cả thứ ứng dụng không bao giờ cần."),
    p("Removing a package eliminates the need to patch that particular copy. Removing a shell or a download utility also limits what a compromised application can do with tools already present. The application still needs its own security updates, and a minimal image still needs a dependable way to receive base fixes.",
      "Bỏ gói giúp khỏi phải vá bản sao cụ thể đó. Bỏ shell hoặc tiện ích tải xuống còn giới hạn việc ứng dụng bị chiếm quyền có thể làm với công cụ sẵn có. Ứng dụng vẫn cần cập nhật bảo mật riêng và ảnh tối giản vẫn cần cách nhận bản vá nền đáng tin."),
    h("Four choices for the runtime",
      "Bốn lựa chọn cho môi trường chạy"),
    p("Debian slim keeps a smaller selection of Debian packages and uses glibc, a common implementation of the C library on Linux. Many compiled dependencies expect that library. A team moving from a full Debian image can often start here and test which extra packages the service actually needs.",
      "Debian slim giữ ít gói Debian hơn và dùng glibc, một cách triển khai thư viện C phổ biến trên Linux. Nhiều thư viện đã biên dịch cần thư viện này. Đội chuyển từ ảnh Debian đầy đủ thường có thể bắt đầu ở đây rồi thử xem dịch vụ thực sự cần thêm gói nào."),
    p("Alpine uses BusyBox for many basic utilities and musl for its C library. Its package manager is apk. The result can be compact, but a dependency that expects a different binary interface may need a separate build for Alpine.",
      "Alpine dùng BusyBox cho nhiều tiện ích cơ bản và musl làm thư viện C. Trình quản lý gói là apk. Kết quả có thể rất gọn nhưng thư viện cần giao diện nhị phân khác có thể phải dựng riêng cho Alpine."),
    p("Distroless images supply selected runtime components and typically omit the shell and package manager in the production variant. Chainguard offers minimal images built with packages from Wolfi, a distribution designed for container workloads. Check the particular variant, since a development image may include tools that the runtime variant leaves out.",
      "Ảnh Distroless cung cấp thành phần chạy được chọn lọc và thường bỏ shell cùng trình quản lý gói trong biến thể production. Chainguard cung cấp ảnh tối giản dựng từ gói Wolfi, bản phân phối dành cho ứng dụng container. Bạn kiểm biến thể cụ thể vì ảnh phát triển có thể chứa công cụ mà bản chạy bỏ đi."),
    mau("dockerfile", "# read only, not run here / đọc hiểu, chưa chạy\nFROM gcr.io/distroless/nodejs22-debian12:nonroot\nWORKDIR /app\nCOPY --from=builder /app/dist ./dist\nCOPY --from=builder /app/node_modules ./node_modules\nCMD [\"dist/server.js\"]"),
    p("This Dockerfile excerpt assumes a builder already produced the application and its production dependencies. The base selects a non-root Node runtime, the working directory anchors the relative paths and the two copy instructions transfer only the required files. The runtime entry point supplies Node, so the command gives it the script as an argument.",
      "Đoạn Dockerfile giả định builder đã tạo ứng dụng và thư viện production. Ảnh nền chọn môi trường Node non-root, thư mục làm việc làm gốc cho đường dẫn tương đối và hai lệnh chép chỉ chuyển tệp cần thiết. Điểm khởi chạy của ảnh đã cung cấp Node nên lệnh cuối đưa script vào làm đối số."),
    h("Debugging without a shell",
      "Gỡ lỗi khi thiếu shell"),
    p("An engineer investigating a slow request may try to open a shell inside the service. If the executable is absent, that diagnostic fails even when the application is healthy. Start with logs, metrics and the health check, then decide what additional observation would distinguish a network failure from a process failure.",
      "Kỹ sư điều tra yêu cầu chậm có thể thử mở shell trong dịch vụ. Nếu thiếu chương trình đó thì phép chẩn đoán thất bại kể cả khi ứng dụng khoẻ. Bạn bắt đầu với log, số đo và kiểm tra sức khoẻ rồi chọn quan sát bổ sung để phân biệt lỗi mạng với lỗi tiến trình."),
    p("Kubernetes supports an ephemeral container, a temporary container added for troubleshooting. An authorized operator can use <code>kubectl debug</code> with an approved diagnostic image and target the application container for process visibility where the runtime supports it. The containers share Pod networking, while access to processes and files depends on the configuration and permissions.",
      "Kubernetes hỗ trợ container tạm (ephemeral container) để xử lý sự cố. Người có quyền có thể dùng <code>kubectl debug</code> với ảnh chẩn đoán đã duyệt và chọn container ứng dụng để quan sát tiến trình nếu bộ chạy hỗ trợ. Các container dùng chung mạng Pod, còn truy cập tiến trình và tệp phụ thuộc cấu hình và quyền."),
    p("If the production namespace forbids that operation, reproduce the issue in an isolated copy using test data. Review the copied labels and credentials so the diagnostic Pod receives no customer traffic and cannot perform real work. This path also lets the team test an image with extra tools without adding them to every deployment.",
      "Nếu namespace production cấm thao tác đó, bạn tái hiện lỗi trong bản sao cô lập dùng dữ liệu thử. Bạn rà nhãn và thông tin xác thực được sao chép để Pod chẩn đoán không nhận lưu lượng khách hàng hay thực hiện việc thật. Cách này còn giúp thử ảnh có thêm công cụ mà không đưa chúng vào mọi lần triển khai."),
    h("The build passed, so why did startup fail?",
      "Dựng thành công sao khởi động lại lỗi?"),
    soDo("A[Build native engine] --> B[Copy to runtime image]\n  B --> C[Start the service]\n  C --> D[Verify database access]",
      "A[Dựng engine nhị phân] --> B[Chép sang ảnh chạy]\n  B --> C[Khởi động dịch vụ]\n  C --> D[Kiểm truy cập cơ sở dữ liệu]"),
    p("A native dependency contains machine code that expects a particular operating environment. Prisma engines, image processing libraries and password libraries can all have platform-specific builds. Compare the processor architecture, C library and required shared libraries, including the relevant OpenSSL version, with the final runtime.",
      "Thư viện nhị phân chứa mã máy cần môi trường cụ thể. Engine Prisma, thư viện xử lý ảnh và thư viện mật khẩu đều có thể có bản dựng riêng cho từng nền tảng. Bạn so kiến trúc bộ xử lý, thư viện C và thư viện dùng chung cần thiết, kể cả phiên bản OpenSSL liên quan, với môi trường chạy cuối."),
    loi("A build script selects the default Dockerfile because the team assumes it describes the same runtime as Compose. That file ends with Alpine, while the build copies a Prisma engine prepared for Debian and glibc. The copy succeeds because it only moves bytes, and the mismatch surfaces when the process tries to load the engine.",
      "Script dựng chọn Dockerfile mặc định vì đội nghĩ nó mô tả cùng môi trường như Compose. Tệp đó kết thúc bằng Alpine trong khi bản dựng chép engine Prisma dành cho Debian và glibc. Lệnh chép thành công vì chỉ chuyển byte, còn sự lệch xuất hiện lúc tiến trình nạp engine."),
    p("The mismatch can also work in the other direction. A developer might build a package on Alpine and then copy the result into a Debian runtime to simplify operations. Treat every stage boundary as a handover between two platforms, even when the language version is identical.",
      "Sự lệch cũng có thể xảy ra theo chiều ngược lại. Lập trình viên có thể dựng gói trên Alpine rồi chép kết quả vào môi trường Debian để dễ vận hành. Bạn coi mỗi ranh giới giữa hai giai đoạn là lần bàn giao giữa hai nền tảng, kể cả khi phiên bản ngôn ngữ giống nhau."),
    p("A useful release record includes the selected Dockerfile, base digest and expected target of the native engine. If the team supports two processor architectures, collect that evidence for each one. A successful test on a developer laptop only covers the platform that ran the test.",
      "Hồ sơ phát hành nên có Dockerfile đã chọn, digest nền và đích dự kiến của engine nhị phân. Nếu đội hỗ trợ hai kiến trúc bộ xử lý, bạn thu bằng chứng cho từng loại. Phép thử thành công trên máy lập trình viên chỉ bao phủ nền tảng đã chạy phép thử."),
    p("The smaller build might look like an improvement to the release reviewer. Ask why the base changed, verify that the selected build file matches the deployment and start the exact candidate against a disposable database. A health check that never touches the native library can miss a failure that appears on the first request.",
      "Bản dựng nhỏ hơn có thể trông như cải tiến với người duyệt. Bạn hỏi vì sao ảnh nền đổi, kiểm tệp dựng đã chọn khớp triển khai và khởi động đúng bản ứng viên với cơ sở dữ liệu dùng tạm. Phép kiểm sức khoẻ không chạm thư viện nhị phân có thể bỏ sót lỗi xuất hiện ở yêu cầu đầu tiên."),
    h("Pinning the choice without freezing updates",
      "Ghim lựa chọn mà vẫn cập nhật"),
    p("A tag such as <code>node:22-slim</code> can point to different content next week. A digest identifies a specific manifest by its hash, so a reviewed reference can be pinned in the <code>FROM</code> instruction. Use an update tool to propose new digests and repeat compatibility and vulnerability checks on each candidate.",
      "Tag như <code>node:22-slim</code> có thể trỏ tới nội dung khác tuần sau. Digest nhận diện manifest cụ thể bằng mã băm nên bạn có thể ghim tham chiếu đã duyệt trong lệnh <code>FROM</code>. Bạn dùng công cụ cập nhật để đề xuất digest mới rồi lặp lại phép kiểm tương thích và lỗ hổng với từng ứng viên."),
    p("The XZ Utils incident showed that even familiar system packages can become a supply chain concern. Malware campaigns such as Kinsing also illustrate why available shells and download tools matter after a compromise. A smaller inventory makes it easier to explain why each remaining component is present.",
      "Sự cố XZ Utils cho thấy ngay cả gói hệ thống quen thuộc cũng có thể thành vấn đề chuỗi cung ứng. Các chiến dịch mã độc như Kinsing còn cho thấy vì sao shell và công cụ tải có sẵn đáng quan tâm sau khi hệ thống bị xâm nhập. Danh mục nhỏ giúp giải thích dễ hơn vì sao từng thành phần còn lại có mặt."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Save <code>runtime.js</code> and run <code>node runtime.js</code>. The JSON describes three fictional candidates with a native engine and a recorded database test.","Lưu <code>runtime.js</code> rồi chạy <code>node runtime.js</code>. JSON mô tả ba ứng viên giả định có engine nhị phân và kết quả kiểm tra cơ sở dữ liệu."],
    ["Identify which build needs a different engine and which one lacks evidence. Add an Alpine candidate with a matching engine but a failed database test.","Bạn tìm bản cần engine khác và bản thiếu bằng chứng. Thêm ứng viên Alpine có engine khớp nhưng kiểm tra cơ sở dữ liệu thất bại."],
    ["Write a short plan for debugging that failure without changing the production image. Include what you would check before opening a diagnostic container.","Viết kế hoạch ngắn để gỡ lỗi mà không đổi ảnh production. Bạn ghi việc cần kiểm trước khi mở container chẩn đoán."],
  ],
  giai: [
    chay(`const candidates = JSON.parse(\`[
  {"name":"alpine","libc":"musl","engine":"glibc","db":"failed"},
  {"name":"slim","libc":"glibc","engine":"glibc","db":"missing"},
  {"name":"minimal","libc":"glibc","engine":"glibc","db":"passed"}
]\`);
for (const image of candidates) {
  const problems = [];
  if (image.libc !== image.engine) problems.push("engine mismatch");
  if (image.db !== "passed") problems.push("database " + image.db);
  console.log(image.name, problems.join(", ") || "checks passed");
}`,
      `alpine engine mismatch, database failed
slim database missing
minimal checks passed`),
    p("The first candidate has a library mismatch and the second has no successful database test. The third meets these two checks, which leaves the regular security review to complete. A matching library name alone cannot prove that all shared dependencies are available.", "Ứng viên đầu lệch thư viện còn bản thứ hai chưa có phép thử cơ sở dữ liệu thành công. Bản thứ ba đạt hai phép kiểm này và vẫn cần hoàn tất rà soát bảo mật. Tên thư viện khớp chưa chứng minh mọi phụ thuộc dùng chung đều có mặt."),
    p("For the additional candidate, inspect the startup error and connection logs before requesting diagnostic access. Confirm that the diagnostic image is approved and that the operator has permission for the intended namespace.", "Với ứng viên thêm vào, bạn xem lỗi khởi động và log kết nối trước khi xin quyền chẩn đoán. Bạn xác nhận ảnh chẩn đoán đã duyệt và người vận hành có quyền trong namespace dự kiến."),
  ],
  tuKiem: [
    [["Why can a build succeed with the wrong engine?","Vì sao dựng thành công dù sai engine?"],
      ["Copying a binary does not load it. The runtime test exercises the loader and the dependency.","Chép tệp nhị phân không nạp nó. Phép thử lúc chạy mới dùng bộ nạp và thư viện."]],
    [["Does Alpine always fail with native code?","Alpine luôn lỗi với mã nhị phân sao?"],
      ["No. A compatible build can work, so verify the target platform and libraries.","Không. Bản dựng tương thích có thể chạy nên bạn kiểm nền tảng đích và thư viện."]],
    [["Why keep a debug image separate?","Vì sao giữ ảnh gỡ lỗi riêng?"],
      ["Tools are needed only during investigation. A separate image keeps them out of ordinary production workloads.","Công cụ chỉ cần khi điều tra. Ảnh riêng giữ chúng ngoài ứng dụng production thường ngày."]],
    [["What is the downside of an unattended pin?","Ghim rồi bỏ mặc có hại gì?"],
      ["The base stays fixed even when security updates arrive. Schedule reviewed updates for the digest.","Ảnh nền đứng yên kể cả khi có bản vá. Bạn lên lịch duyệt cập nhật digest."]],
  ],
  phongVan: [
    [["How do you choose between Alpine and Distroless?","Bạn chọn giữa Alpine và Distroless thế nào?"],
      ["“I’d check the native dependencies first. Then I’d compare what the service needs at runtime and how the team handles incidents when the image has no shell.”","“Em kiểm thư viện nhị phân trước. Sau đó em so nhu cầu lúc chạy với cách đội xử lý sự cố khi ảnh thiếu shell.”"]],
    [["How do you prevent a repeat of the Prisma failure?","Bạn ngăn lỗi Prisma lặp lại thế nào?"],
      ["“I’d pin the intended build file and verify the engine target against the final image. I’d also run a database operation with that exact candidate before promotion.”","“Em cố định tệp dựng dự kiến rồi so đích engine với ảnh cuối. Em còn thử thao tác cơ sở dữ liệu bằng đúng bản ứng viên trước khi đưa lên.”"]],
  ],
  tiep: link('cloud-container-security', 'ccs-5-4-registry', "5.4 — Signing with cosign", "5.4 — Ký bằng cosign"),
  lien: [
    link("docker", "dk-6-2-chon-anh-nen", "Docker · Base images", "Docker · Chọn ảnh nền"),
    link("docker", "dk-6-1-multi-stage", "Docker · Multi-stage builds", "Docker · Dựng ảnh nhiều giai đoạn"),
    link("docker", "dk-6-5-quet-chuoi-cung-ung", "Docker · Supply chain scanning", "Docker · Quét chuỗi cung ứng"),
  ],
});
