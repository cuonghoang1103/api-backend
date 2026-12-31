import { bai, h, p, loi, mau, chay, soDo, link } from './_chung.mjs';
export const hamBai = bai({
  lead: ["The LabFlow reverse proxy uses host networking, and its regular account cannot bind port 80. A developer asks for privileged mode, but the API team wants to know why the same proxy worked in a container with its own network. You’ll trace the difference to the port threshold and decide which capabilities the two services actually need.","Proxy ngược của LabFlow dùng mạng máy chủ và tài khoản thường không mở được cổng 80. Lập trình viên xin chế độ privileged, nhưng đội API muốn biết vì sao cùng proxy đó lại chạy được trong container có mạng riêng. Bạn sẽ lần theo sự khác biệt tới ngưỡng cổng rồi chọn capability mà hai dịch vụ thực sự cần."],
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
    p("Below the privileged port threshold, a process normally needs <code>NET_BIND_SERVICE</code> to bind a socket. Docker sets <code>net.ipv4.ip_unprivileged_port_start</code> to 0 in a container’s own network namespace, and containerd 2.0 and later do the same by default. That is why a non-root proxy can usually bind port 80 there without adding a capability.",
      "Dưới ngưỡng cổng đặc quyền, tiến trình thường cần <code>NET_BIND_SERVICE</code> để mở socket. Docker đặt <code>net.ipv4.ip_unprivileged_port_start</code> bằng 0 trong mạng riêng của container, còn containerd từ 2.0 cũng mặc định làm vậy. Vì thế proxy non-root thường mở được cổng 80 ở đó mà không cần thêm capability."),
    p("With host networking, the proxy sees the host’s threshold instead. A similar error can occur on an older runtime or when rootless Docker tries to publish a low host port. In that last case the publishing process needs attention, since changing the application’s privileges cannot change the host listener’s authority.",
      "Khi dùng mạng máy chủ, proxy thấy ngưỡng của máy chủ. Lỗi tương tự có thể xảy ra với bộ chạy cũ hoặc khi Docker rootless công bố cổng thấp trên máy chủ. Trường hợp cuối cần xem tiến trình công bố cổng vì đổi quyền ứng dụng không đổi được quyền của bên nghe trên máy chủ."),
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
    p("Read the API block first. The image supplies the program, the numeric user and group identify its account, and <code>cap_drop</code> removes all default capabilities. The last line prevents the process from gaining privileges when it executes another program. The proxy repeats those choices with its own account because the team prepared writable directories during the build.",
      "Bạn đọc khối API trước. Image cung cấp chương trình, mã người dùng và nhóm xác định tài khoản, còn <code>cap_drop</code> bỏ mọi capability mặc định. Dòng cuối ngăn tiến trình nhận thêm quyền khi chạy chương trình khác. Proxy lặp lại các lựa chọn đó với tài khoản riêng vì đội đã chuẩn bị thư mục ghi được lúc dựng."),
    p("The final port mapping forwards host traffic on 8080 to port 8080 inside the proxy. The API needs no published port because the proxy reaches it over the application network. If the team keeps host networking, this mapping is no longer the way to publish the service.",
      "Ánh xạ cổng cuối chuyển lưu lượng từ cổng 8080 máy chủ tới cổng 8080 trong proxy. API không cần công bố cổng vì proxy gọi nó qua mạng ứng dụng. Nếu đội giữ mạng máy chủ thì không dùng cách ánh xạ này để công bố dịch vụ."),
    p("For a Kubernetes Pod, the team can set <code>net.ipv4.ip_unprivileged_port_start</code> through <code>securityContext.sysctls</code>. Kubernetes has classified it as a safe sysctl since 1.22. For a Pod with its own network, changing the threshold can be simpler than adding a capability, but remember that the other containers sharing that network see the change too.",
      "Với Pod Kubernetes, đội có thể đặt <code>net.ipv4.ip_unprivileged_port_start</code> qua <code>securityContext.sysctls</code>. Kubernetes xếp thiết lập này vào nhóm sysctl an toàn từ bản 1.22. Với Pod có mạng riêng, đổi ngưỡng có thể gọn hơn thêm capability nhưng các container khác dùng chung mạng cũng thấy thay đổi đó."),
    p("Compare this design with an older proxy image that starts as root and then switches to a worker account. Its startup script may need to change ownership or switch user and group identities before the server begins listening. The corresponding capabilities are separate from the one that permits a privileged bind. Check the exact startup sequence before granting any of them.",
      "Bạn so thiết kế này với ảnh proxy cũ khởi động bằng root rồi chuyển sang tài khoản worker. Script khởi động có thể cần đổi chủ hoặc chuyển danh tính người dùng và nhóm trước khi máy chủ bắt đầu nghe. Các capability tương ứng tách biệt với quyền mở cổng đặc quyền. Bạn kiểm đúng trình tự khởi động trước khi cấp quyền nào."),
    p("For a Kubernetes deployment, the same review applies to the container’s security context. The capabilities section can drop all default grants, and setting <code>allowPrivilegeEscalation</code> to false requests protection against gaining new privileges in ordinary restricted workloads. Keep the policy close to the workload so a reviewer can see what every container receives.",
      "Với triển khai Kubernetes, bạn rà tương tự phần ngữ cảnh bảo mật của container. Mục capability có thể bỏ mọi quyền mặc định, còn đặt <code>allowPrivilegeEscalation</code> thành false yêu cầu bảo vệ trước việc nhận thêm đặc quyền trong ứng dụng thông thường đã giới hạn. Bạn giữ chính sách gần ứng dụng để người duyệt thấy từng container nhận gì."),
    loi("A startup script tries to change directory ownership, so the developer restores all default capabilities to make it work. That grants unrelated powers throughout the life of the service. Prepare the directory during the build or provision the mounted storage for the intended account.",
      "Script khởi động thử đổi chủ thư mục nên lập trình viên trả lại mọi capability mặc định để chạy được. Việc đó cấp quyền không liên quan suốt vòng đời dịch vụ. Bạn chuẩn bị thư mục khi dựng hoặc cấp phát kho gắn ngoài cho tài khoản dự kiến."),
    p("CVE-2020-14386 affected Linux networking code reachable with raw network privileges. Dropping <code>NET_RAW</code> reduced exposure for an HTTP service, while the host still needed the kernel fix.",
      "CVE-2020-14386 ảnh hưởng mã mạng Linux mà tiến trình có quyền mạng thô có thể chạm tới. Bỏ <code>NET_RAW</code> giúp dịch vụ HTTP giảm rủi ro, còn máy chủ vẫn cần bản vá nhân."),
    p("PwnKit (CVE-2021-4034) affected the privileged helper pkexec. A local user could gain root on a vulnerable system through that helper, which explains why the team restricts privilege gains and updates the affected package.",
      "PwnKit (CVE-2021-4034) ảnh hưởng chương trình trợ giúp có đặc quyền pkexec. Người dùng cục bộ có thể lên root qua chương trình đó trên hệ thống bị lỗi, nên đội hạn chế nhận thêm quyền và cập nhật gói bị ảnh hưởng."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Save <code>privileges.js</code> and run <code>node privileges.js</code>. The JSON summarizes fictional service settings and process observations.","Lưu <code>privileges.js</code> rồi chạy <code>node privileges.js</code>. JSON tóm tắt cấu hình dịch vụ và quan sát tiến trình giả định."],
    ["Find the missing safeguard and the unnecessary grant. The proxy already listens on 8080, so remove its bind privilege and run the check again.","Bạn tìm chốt bảo vệ còn thiếu và quyền thừa. Proxy đã nghe ở 8080 nên bạn bỏ quyền mở cổng đặc biệt rồi chạy lại phép kiểm."],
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
    p("The script assumes a host threshold of 1024. Try a listener on port 80 with no additions, then set the threshold to zero to model Docker’s usual private network. The first run calls for review, while the second needs no special binding privilege.",
      "Script giả định ngưỡng máy chủ là 1024. Bạn thử bên nghe ở cổng 80 không thêm quyền rồi đặt ngưỡng bằng không để mô phỏng mạng riêng thông thường của Docker. Lượt đầu yêu cầu rà soát, còn lượt thứ hai không cần đặc quyền mở cổng."),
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
      ["A process using host networking sees the host threshold. Docker normally sets it to zero in the container’s own network, so port 80 usually needs no extra capability there.","Tiến trình dùng mạng máy chủ thấy ngưỡng của máy chủ. Docker thường đặt ngưỡng bằng không trong mạng riêng của container nên cổng 80 ở đó thường không cần thêm capability."]],
  ],
  phongVan: [
    [["What would you do after a bind failure?","Bạn làm gì sau lỗi mở cổng?"],
      ["“I’d first check whether the proxy uses host networking and whether the failure is at bind time or when Docker publishes the port. Then I’d check the threshold where the failure happened before granting any capability.”","“Em kiểm trước proxy có dùng mạng máy chủ không và lỗi xảy ra lúc mở cổng hay lúc Docker công bố cổng. Sau đó em xem ngưỡng ở đúng nơi xảy ra lỗi trước khi cấp capability.”"]],
    [["How do you verify the policy?","Bạn xác minh chính sách thế nào?"],
      ["“I’d compare the final Compose configuration with the process status. I’d also test startup and a normal request so the team knows the reduced privileges are sufficient.”","“Em so cấu hình Compose cuối với trạng thái tiến trình. Em còn thử khởi động và yêu cầu bình thường để đội biết quyền đã giảm vẫn đủ dùng.”"]],
  ],
  tiep: link('cloud-container-security', 'ccs-6-4-seccomp-apparmor', "6.4 — seccomp and AppArmor profiles", "6.4 — Hồ sơ seccomp và AppArmor"),
  lien: [
    link("docker", "dk-6-4-chay-an-toan", "Docker · Running safely", "Docker · Chạy an toàn"),
    link("cloud-container-security", "ccs-8-1-pod-security", "Pod Security Admission", "Pod Security Admission"),
    link("docker", "dk-15-2-rootless-podman", "Docker · Rootless and Podman", "Docker · Rootless và Podman"),
  ],
});
