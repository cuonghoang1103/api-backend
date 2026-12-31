import { bai, h, p, loi, mau, chay, soDo, link } from './_chung.mjs';

export const hamBai = bai({
  lead: ["The LabFlow API starts under a regular account, but a developer asks for privileged mode after the reverse proxy fails to bind its listening port. The team needs to know which operation failed and whether a change in the network layout would solve it. You’ll design a Compose policy and check the effective privileges of each process.","API LabFlow chạy bằng tài khoản thường, nhưng lập trình viên xin chế độ privileged sau khi proxy ngược không mở được cổng nghe. Đội cần biết thao tác nào thất bại và liệu đổi bố cục mạng có giải quyết được không. Bạn sẽ thiết kế chính sách Compose và kiểm đặc quyền hiệu lực của từng tiến trình."],
  noiDung: [
    h("A separate key for each job",
      "Mỗi công việc có chìa riêng"),
    p("Traditional Unix root resembles a master key. Linux divides many privileged operations into individual <strong>capabilities</strong>, so a process can receive authority for one kind of work without receiving every other privilege. The kernel checks the relevant capability when the process requests a protected operation.",
      "Root kiểu Unix truyền thống giống chìa vạn năng. Linux chia nhiều thao tác đặc quyền thành các <strong>capability</strong> riêng để tiến trình nhận quyền cho một loại công việc mà không nhận mọi đặc quyền khác. Nhân kiểm capability tương ứng khi tiến trình yêu cầu thao tác được bảo vệ."),
    p("For example, <code>CHOWN</code> allows changes to file ownership and <code>NET_RAW</code> permits certain raw networking operations. A service that only handles HTTP requests usually needs neither. A broad capability such as <code>SYS_ADMIN</code> covers many unrelated operations, so treating it as a convenient fix for permission errors defeats the purpose of narrowing access.",
      "Ví dụ <code>CHOWN</code> cho phép đổi chủ tệp và <code>NET_RAW</code> cho phép một số thao tác mạng thô. Dịch vụ chỉ xử lý yêu cầu HTTP thường không cần cả hai. Capability rộng như <code>SYS_ADMIN</code> bao phủ nhiều thao tác khác nhau nên dùng nó để sửa nhanh lỗi quyền sẽ làm mất mục đích thu hẹp truy cập."),
    p("Docker starts with a selected set of capabilities under ordinary configurations. The actual set can depend on the runtime, user and security settings. Compare the process state with the intended configuration instead of assuming every process in the container has the same powers.",
      "Docker bắt đầu với một tập capability chọn sẵn trong cấu hình thông thường. Tập thực tế có thể phụ thuộc bộ chạy, người dùng và thiết lập bảo mật. Bạn so trạng thái tiến trình với cấu hình dự kiến thay vì giả định mọi tiến trình trong container có quyền như nhau."),
    h("Reading the five sets",
      "Đọc năm tập quyền"),
    p("Linux reports capability sets as hexadecimal masks in the process status file. Each bit represents a particular privilege. The effective set, <code>CapEff</code>, tells you which privileges the kernel currently checks, while the permitted set, <code>CapPrm</code>, describes privileges the thread can make effective.",
      "Linux báo các tập capability dưới dạng mặt nạ thập lục phân trong tệp trạng thái tiến trình. Mỗi bit đại diện một đặc quyền. Tập hiệu lực <code>CapEff</code> cho biết quyền nhân đang kiểm tra, còn tập được phép <code>CapPrm</code> mô tả quyền luồng có thể đưa vào hiệu lực."),
    p("The bounding set, <code>CapBnd</code>, limits how capabilities can be acquired through execution of a program. The inheritable set, <code>CapInh</code>, participates in calculating permissions when a new program is loaded. The ambient set, <code>CapAmb</code>, lets selected capabilities survive execution of an ordinary program under specific conditions.",
      "Tập giới hạn <code>CapBnd</code> hạn chế cách nhận capability khi thực thi chương trình. Tập kế thừa <code>CapInh</code> tham gia tính quyền khi nạp chương trình mới. Tập ambient <code>CapAmb</code> cho phép giữ một số capability khi chạy chương trình thường trong điều kiện cụ thể."),
    soDo("A[Compose policy] --> B[Runtime setup]\n  B --> C[Process capability sets]\n  C --> D[Kernel access check]",
      "A[Chính sách Compose] --> B[Thiết lập bộ chạy]\n  B --> C[Tập quyền tiến trình]\n  C --> D[Nhân kiểm truy cập]"),
    p("Suppose the effective mask is zero but the permitted mask contains a bit. That process may still be able to activate a privilege later. For the LabFlow API, review both masks and the bounding set, then check the process after it has finished its startup sequence.",
      "Giả sử mặt nạ hiệu lực bằng không nhưng mặt nạ được phép có một bit. Tiến trình vẫn có thể kích hoạt quyền sau đó. Với API LabFlow, bạn rà cả hai mặt nạ và tập giới hạn rồi kiểm tiến trình sau khi hoàn tất khởi động."),
    h("Does the proxy really need a privilege?",
      "Proxy có thực sự cần đặc quyền không?"),
    p("On a typical Linux system, binding a port below the privileged threshold requires <code>NET_BIND_SERVICE</code>. That threshold is configurable and can differ inside a container’s network namespace. Check the actual setting and the error before granting a capability, since a port already in use needs a different repair.",
      "Trên Linux thông thường, mở cổng dưới ngưỡng đặc quyền cần <code>NET_BIND_SERVICE</code>. Ngưỡng đó cấu hình được và có thể khác trong network namespace của container. Bạn kiểm thiết lập thực tế và lỗi trước khi cấp capability vì cổng đã bị chiếm cần cách sửa khác."),
    p("The simpler layout lets the application listen on a high internal port and uses a proxy or port mapping for the public endpoint. The public listener and the application socket belong to different parts of the system. This arrangement lets the application keep its capability list empty.",
      "Bố cục đơn giản hơn cho ứng dụng nghe cổng nội bộ cao rồi dùng proxy hoặc ánh xạ cổng cho điểm truy cập công khai. Bên nghe công khai và socket ứng dụng thuộc các phần khác nhau của hệ thống. Cách này cho phép ứng dụng giữ danh sách capability trống."),
    p("If a service has to bind a privileged port directly, add only the relevant capability and verify that the process actually receives it. Setting a Compose option alone may be insufficient for a non-root process because the runtime and program startup affect the final sets.",
      "Nếu dịch vụ phải trực tiếp mở cổng đặc quyền, bạn chỉ thêm capability liên quan rồi xác minh tiến trình thực sự nhận được. Chỉ đặt tuỳ chọn Compose có thể chưa đủ với tiến trình non-root vì bộ chạy và cách khởi động ảnh hưởng tập quyền cuối."),
    h("Closing the door on new privileges",
      "Chặn việc nhận thêm đặc quyền"),
    p("A setuid executable can normally run with the effective identity of its owner. That matters when a program owned by root is available to an ordinary account. Linux provides <code>no_new_privs</code>, a setting that prevents execution of a new program from granting additional privileges through mechanisms such as setuid and file capabilities.",
      "Tệp thực thi setuid thường có thể chạy với danh tính hiệu lực của chủ tệp. Điều này quan trọng khi tài khoản thường dùng được chương trình thuộc root. Linux cung cấp <code>no_new_privs</code>, thiết lập ngăn việc chạy chương trình mới cấp thêm đặc quyền qua cơ chế như setuid và capability của tệp."),
    p("The setting is inherited and cannot be turned off by the process once enabled. Look for <code>NoNewPrivs</code> with value one in the relevant process status. Existing privileges still matter, so pair the setting with a narrow capability list and a regular user.",
      "Thiết lập được kế thừa và tiến trình không thể tự tắt sau khi bật. Bạn tìm <code>NoNewPrivs</code> có giá trị một trong trạng thái tiến trình liên quan. Quyền đã có vẫn quan trọng nên bạn kết hợp thiết lập với danh sách capability hẹp và tài khoản thường."),
    mau("yaml", "services:\n  api:\n    image: labflow-api\n    user: \"10001:10001\"\n    cap_drop: [ALL]\n    security_opt: [\"no-new-privileges:true\"]\n  edge:\n    image: labflow-edge\n    user: \"10002:10002\"\n    cap_drop: [ALL]\n    security_opt: [\"no-new-privileges:true\"]\n    ports: [\"8080:8080\"]"),
    p("This Compose fragment assumes the API and proxy images already have writable paths prepared for their service users. Each service selects an image, a numeric user and group, and drops the default capability set. The security option requests the kernel’s restriction on gaining privileges during program execution.",
      "Đoạn Compose giả định ảnh API và proxy đã có đường dẫn ghi được cho người dùng dịch vụ. Mỗi dịch vụ chọn ảnh, người dùng và nhóm dạng số rồi bỏ tập capability mặc định. Tuỳ chọn bảo mật yêu cầu nhân hạn chế nhận thêm đặc quyền khi chạy chương trình."),
    p("In a deployment that truly needs a privileged listener, the exception belongs to that service alone. Record the reason next to the grant and revisit it when the network layout changes.",
      "Trong triển khai thực sự cần bên nghe có đặc quyền, ngoại lệ chỉ dành cho dịch vụ đó. Bạn ghi lý do cạnh quyền được cấp và xem lại khi bố cục mạng thay đổi."),
    p("The proxy’s port mapping publishes a host port and forwards traffic to the high port inside the container. The API remains reachable through the application network without its own published port. Both services can use the same restrictive policy because their startup tasks have already been handled during the build.",
      "Ánh xạ của proxy công bố cổng máy chủ rồi chuyển lưu lượng tới cổng cao trong container. API vẫn truy cập được qua mạng ứng dụng mà không cần công bố cổng riêng. Hai dịch vụ dùng cùng chính sách chặt vì việc chuẩn bị lúc khởi động đã được xử lý khi dựng."),
    p("Compare this design with an older proxy image that starts as root and then switches to a worker account. Its startup script may need to change ownership or switch user and group identities before the server begins listening. The corresponding capabilities are separate from the one that permits a privileged bind. Check the exact startup sequence before granting any of them.",
      "Bạn so thiết kế này với ảnh proxy cũ khởi động bằng root rồi chuyển sang tài khoản worker. Script khởi động có thể cần đổi chủ hoặc chuyển danh tính người dùng và nhóm trước khi máy chủ bắt đầu nghe. Các capability tương ứng tách biệt với quyền mở cổng đặc quyền. Bạn kiểm đúng trình tự khởi động trước khi cấp quyền nào."),
    p("For a Kubernetes deployment, the same review applies to the container’s security context. The capabilities section can drop all default grants, and setting <code>allowPrivilegeEscalation</code> to false requests protection against gaining new privileges in ordinary restricted workloads. Keep the policy close to the workload so a reviewer can see what every container receives.",
      "Với triển khai Kubernetes, bạn rà tương tự phần ngữ cảnh bảo mật của container. Mục capability có thể bỏ mọi quyền mặc định, còn đặt <code>allowPrivilegeEscalation</code> thành false yêu cầu bảo vệ trước việc nhận thêm đặc quyền trong ứng dụng thông thường đã giới hạn. Bạn giữ chính sách gần ứng dụng để người duyệt thấy từng container nhận gì."),
    loi("A startup script tries to change directory ownership, so the developer restores all default capabilities to make it work. That grants unrelated powers throughout the life of the service. Prepare the directory during the build or provision the mounted storage for the intended account.",
      "Script khởi động thử đổi chủ thư mục nên lập trình viên trả lại mọi capability mặc định để chạy được. Việc đó cấp quyền không liên quan suốt vòng đời dịch vụ. Bạn chuẩn bị thư mục khi dựng hoặc cấp phát kho gắn ngoài cho tài khoản dự kiến."),
    p("Past Linux networking vulnerabilities such as CVE-2020-14386 illustrate why raw network access deserves scrutiny. PwnKit, CVE-2021-4034, illustrates the danger of a vulnerable privileged helper. Limiting privileges can remove exposure paths, while the affected software still needs patching.",
      "Lỗi mạng Linux như CVE-2020-14386 cho thấy vì sao quyền mạng thô cần được xem xét. PwnKit, CVE-2021-4034, minh hoạ nguy cơ từ chương trình trợ giúp có đặc quyền bị lỗi. Giới hạn quyền có thể loại đường rủi ro, còn phần mềm ảnh hưởng vẫn cần vá."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Save <code>privileges.js</code> and run <code>node privileges.js</code>. The JSON summarizes fictional service settings and process observations.","Lưu <code>privileges.js</code> rồi chạy <code>node privileges.js</code>. JSON tóm tắt cấu hình dịch vụ và quan sát tiến trình giả định."],
    ["Find the service with a missing safeguard and the service with an unnecessary grant. Move the proxy to a high internal port and remove the grant.","Bạn tìm dịch vụ thiếu chốt bảo vệ và dịch vụ có quyền thừa. Chuyển proxy sang cổng nội bộ cao rồi bỏ quyền."],
    ["Add a direct listener below the threshold and explain why the checker needs runtime evidence before approving it.","Thêm dịch vụ nghe trực tiếp dưới ngưỡng và giải thích vì sao bộ kiểm cần bằng chứng lúc chạy trước khi duyệt."],
  ],
  giai: [
    chay(`const services = JSON.parse(\`[
  {"name":"api","port":3000,"dropAll":true,"add":[],"noNew":false},
  {"name":"edge","port":8080,"dropAll":true,"add":["NET_BIND_SERVICE"],"noNew":true}
]\`);
const threshold = 1024;
for (const service of services) {
  const issues = [];
  if (!service.dropAll) issues.push("default capabilities");
  if (!service.noNew) issues.push("missing no-new-privileges");
  const needsBind = service.port < threshold;
  const hasBind = service.add.includes("NET_BIND_SERVICE");
  if (hasBind && !needsBind) issues.push("unneeded bind privilege");
  if (needsBind && !hasBind) issues.push("review privileged port");
  console.log(service.name, issues.join(", ") || "checks passed");
}`,
      `api missing no-new-privileges
edge unneeded bind privilege`),
    p("A second test can set the threshold to zero. Under that assumption the direct listener needs no special binding privilege, which illustrates why the threshold belongs in the evidence.", "Phép thử thứ hai có thể đặt ngưỡng bằng không. Với giả định đó bên nghe trực tiếp không cần đặc quyền mở cổng, cho thấy vì sao cần ghi ngưỡng vào bằng chứng."),
    p("The API lacks the restriction on gaining privileges and the proxy asks for a capability it does not need. For a direct listener, verify the threshold and actual effective set on the target host. The script only compares the declared settings with a simplified policy.", "API thiếu hạn chế nhận thêm đặc quyền còn proxy xin quyền không cần. Với bên nghe trực tiếp, bạn xác minh ngưỡng và tập hiệu lực thực tế trên máy đích. Script chỉ so cấu hình khai báo với chính sách đơn giản."),
  ],
  tuKiem: [
    [["Why drop all capabilities first?","Vì sao bỏ mọi capability trước?"],
      ["It makes additions explicit. A change in runtime defaults then has less influence on the intended policy.","Việc đó làm quyền thêm vào hiện rõ. Thay đổi mặc định bộ chạy ít ảnh hưởng chính sách dự kiến hơn."]],
    [["Does a zero effective mask settle the review?","Mặt nạ hiệu lực bằng không đã đủ duyệt chưa?"],
      ["Check the permitted set as well. A process may be able to activate a permitted privilege.","Bạn kiểm cả tập được phép. Tiến trình có thể kích hoạt quyền trong tập đó."]],
    [["Does the privilege restriction remove existing rights?","Chốt hạn chế đặc quyền có bỏ quyền đã có không?"],
      ["It restricts gains during program execution. Existing authority needs separate review.","Nó hạn chế nhận thêm quyền khi chạy chương trình. Quyền đã có cần rà riêng."]],
    [["Why can two hosts differ on a low port?","Vì sao hai máy có thể khác nhau với cổng thấp?"],
      ["The privileged threshold can vary. Check the setting in the actual network namespace.","Ngưỡng đặc quyền có thể khác. Bạn kiểm thiết lập trong network namespace thực tế."]],
  ],
  phongVan: [
    [["What would you do after a bind failure?","Bạn làm gì sau lỗi mở cổng?"],
      ["“I’d check the error and confirm the threshold. If the service can listen higher up, I’d change the internal port and keep the public endpoint stable.”","“Em kiểm lỗi và xác nhận ngưỡng. Nếu dịch vụ nghe được ở cổng cao hơn, em đổi cổng nội bộ và giữ điểm truy cập công khai ổn định.”"]],
    [["How do you verify the policy?","Bạn xác minh chính sách thế nào?"],
      ["“I’d compare the final Compose configuration with the process status. I’d also test startup and a normal request so the team knows the reduced privileges are sufficient.”","“Em so cấu hình Compose cuối với trạng thái tiến trình. Em còn thử khởi động và yêu cầu bình thường để đội biết quyền đã giảm vẫn đủ dùng.”"]],
  ],
  tiep: link('cloud-container-security', 'ccs-6-4-seccomp-apparmor', "6.4 — Read-only filesystems and limits", "6.4 — Filesystem chỉ đọc và giới hạn"),
  lien: [
    link("docker", "dk-6-4-chay-an-toan", "Docker · Running safely", "Docker · Chạy an toàn"),
    link("cloud-container-security", "ccs-8-1-pod-security", "Pod Security Admission", "Pod Security Admission"),
    link("docker", "dk-15-2-rootless-podman", "Docker · Rootless and Podman", "Docker · Rootless và Podman"),
  ],
});
