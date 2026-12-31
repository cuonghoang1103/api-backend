import { bai, h, p, loi, mau, chay, soDo, link } from './_chung.mjs';

export const hamBai = bai({
  lead: ["The LabFlow worker starts successfully after the team removes root access. The first report fails because the worker cannot create a file in the mounted output directory. You’ll trace the identity that Linux sees at each step and repair the ownership plan while keeping the service unprivileged.","Worker LabFlow khởi động thành công sau khi đội bỏ quyền root. Báo cáo đầu tiên thất bại vì worker không tạo được tệp trong thư mục kết quả được gắn. Bạn sẽ lần theo danh tính Linux thấy ở từng bước và sửa kế hoạch sở hữu tệp trong khi giữ dịch vụ ở quyền thường."],
  noiDung: [
    h("Which account starts the process?",
      "Tài khoản nào khởi động tiến trình?"),
    p("The Docker course introduces regular users in Chapter 6 and rootless engines in Chapter 15. The distinction matters when somebody says that a service already runs without root. Ask whether they mean the application process, the identity recorded by the host or the daemon that manages containers.",
      "Khoá Docker giới thiệu tài khoản thường ở Chương 6 và bộ máy rootless ở Chương 15. Sự phân biệt này quan trọng khi ai đó nói dịch vụ đã chạy không cần root. Bạn hỏi họ đang nói tới tiến trình ứng dụng, danh tính máy chủ ghi nhận hay daemon quản lý container."),
    p("A user identifier, or UID, is the number Linux uses for a user. UID zero identifies root within the relevant user namespace. A group identifier, or GID, works similarly for group permissions. When a process tries to write a file, Linux checks the credentials of that process against the ownership and permissions of the target.",
      "Mã người dùng (UID) là số Linux dùng cho một người dùng. UID bằng không nhận diện root trong user namespace tương ứng. Mã nhóm (GID) hoạt động tương tự với quyền nhóm. Khi tiến trình thử ghi tệp, Linux so thông tin của tiến trình với quyền sở hữu và quyền truy cập đích."),
    mau("dockerfile", "# read only, not run here / đọc hiểu, chưa chạy\nFROM node:22-slim\nWORKDIR /app\nCOPY worker.js .\nRUN mkdir output && chown 10001:10001 output\nUSER 10001:10001\nCMD [\"node\", \"worker.js\"]"),
    p("This Dockerfile assumes an existing Node application with a single entry file. The base supplies Node and the working directory sets the application path. The copy leaves the source under root ownership, while the next instruction creates a separate directory and gives the worker ownership of that directory alone.",
      "Dockerfile này giả định ứng dụng Node có một tệp khởi chạy. Ảnh nền cung cấp Node và thư mục làm việc đặt đường dẫn ứng dụng. Lệnh chép giữ mã thuộc root, còn lệnh tiếp tạo thư mục riêng rồi chỉ giao quyền sở hữu thư mục đó cho worker."),
    p("The numeric <code>USER</code> sets both the user and primary group for the command that starts the service. The application needs to support running without a named account in the image. If it looks up a home directory or a username, create a matching account during the build and test that lookup as well.",
      "Lệnh <code>USER</code> dạng số đặt cả người dùng và nhóm chính cho lệnh khởi động dịch vụ. Ứng dụng cần hỗ trợ chạy khi ảnh không có tài khoản đặt tên. Nếu nó tra thư mục nhà hoặc tên người dùng thì bạn tạo tài khoản tương ứng lúc dựng và kiểm thử cả việc tra cứu."),
    p("A numeric identity also helps Kubernetes check a setting such as <code>runAsNonRoot</code>. A name alone may leave the runtime unable to verify that the image user is nonzero. Check for overrides in the deployment, because the effective UID can differ from the image default.",
      "Danh tính dạng số còn giúp Kubernetes kiểm tra cấu hình như <code>runAsNonRoot</code>. Chỉ có tên thì bộ chạy có thể không xác minh được người dùng ảnh có UID khác không. Bạn kiểm cấu hình ghi đè khi triển khai vì UID hiệu lực có thể khác mặc định của ảnh."),
    h("Why a mount changes the answer",
      "Vì sao điểm gắn làm thay đổi kết quả?"),
    loi("The developer changes ownership in the Dockerfile and assumes the problem is solved. A bind mount replaces that directory in the container’s view with a directory from the host, so the original ownership is hidden. Check the host directory and grant the mapped user access to that specific location.",
      "Lập trình viên đổi chủ trong Dockerfile rồi nghĩ đã giải quyết xong. Bind mount thay thư mục đó trong góc nhìn container bằng thư mục từ máy chủ nên quyền sở hữu cũ bị che. Bạn kiểm thư mục máy chủ và cấp quyền cho người dùng đã ánh xạ tại đúng vị trí đó."),
    p("A service that works with an empty output directory also needs to reopen files made by the previous version. Test both cases before moving production data. A directory can permit creation while an existing file inside it still denies an update.",
      "Dịch vụ chạy được với thư mục kết quả rỗng còn cần mở lại tệp do bản trước tạo. Bạn thử cả hai trường hợp trước khi chuyển dữ liệu thật. Thư mục có thể cho tạo tệp trong khi tệp đã có bên trong vẫn từ chối cập nhật."),
    h("The hotel key and the guest register",
      "Thẻ phòng và sổ khách"),
    p("A user namespace translates identities between two views. Think of a room key numbered zero that the hotel register associates with guest 100000. The guest may have extensive powers inside the room, while the building’s staff sees an ordinary visitor.",
      "User namespace chuyển đổi danh tính giữa hai góc nhìn. Bạn hình dung thẻ phòng mang số không nhưng sổ khách sạn ghi khách số 100000. Khách có thể có quyền rộng trong phòng, còn nhân viên toà nhà thấy một khách bình thường."),
    soDo("A[Container UID 0] --> B[Host UID 100000]\n  C[Container UID 10001] --> D[Host UID 110001]",
      "A[UID container 0] --> B[UID máy chủ 100000]\n  C[UID container 10001] --> D[UID máy chủ 110001]"),
    p("Docker’s <code>userns-remap</code> mode uses subordinate ID ranges assigned to a host account. A sample entry in <code>subuid</code> with start 100000 and length 65536 gives a mapping from container IDs 0 through 65535 to host IDs 100000 through 165535. The group mapping uses its own range, so verify it independently.",
      "Chế độ <code>userns-remap</code> của Docker dùng dải mã phụ được cấp cho tài khoản máy chủ. Mục mẫu trong <code>subuid</code> bắt đầu ở 100000 và dài 65536 ánh xạ mã container từ 0 tới 65535 sang mã máy chủ từ 100000 tới 165535. Ánh xạ nhóm dùng dải riêng nên bạn xác minh độc lập."),
    p("For this simple mapping, add the container UID to the starting host ID. A process running as 10001 therefore needs access as host user 110001 on an ordinary bind mount. If the range changes, the same directory may suddenly appear unwritable even though the application image is identical.",
      "Với ánh xạ đơn giản này, bạn cộng UID container vào mã đầu trên máy chủ. Tiến trình chạy bằng 10001 cần quyền của người dùng máy chủ 110001 trên bind mount thông thường. Nếu dải thay đổi, cùng thư mục có thể đột nhiên không ghi được dù ảnh ứng dụng giống hệt."),
    p("Enabling remapping on an existing engine can make previously created images and containers inaccessible through the new storage layout. Plan a migration with backups, a test host and a verified recovery path. Check the new ownership requirements before moving writable data.",
      "Bật ánh xạ trên bộ máy đang dùng có thể khiến ảnh và container đã tạo trước đây không truy cập được qua bố cục lưu trữ mới. Bạn lên kế hoạch chuyển đổi với sao lưu, máy thử và đường khôi phục đã xác minh. Bạn kiểm yêu cầu sở hữu mới trước khi chuyển dữ liệu ghi được."),
    p("Suppose an operator wants to fix the missing access by making the directory writable by everyone. That would also let another local account replace report files that the API later serves to customers. Instead, identify the account that creates each file and the account that reads it. A dedicated group with carefully scoped permissions may be appropriate when two services genuinely need to share the directory.",
      "Giả sử người vận hành muốn sửa lỗi bằng cách cho mọi người ghi vào thư mục. Việc đó cũng cho phép tài khoản cục bộ khác thay tệp báo cáo mà API sẽ phục vụ cho khách hàng. Bạn xác định tài khoản tạo từng tệp và tài khoản đọc nó. Nhóm riêng với quyền giới hạn có thể phù hợp khi hai dịch vụ thực sự cần dùng chung thư mục."),
    p("The same review should cover backups. A restore tool may recreate files under the account that runs the restore, even though the data itself is intact. Compare ownership and access on the restored copy, then run a small report and check that the API can read it. This turns a permission check into a practical recovery test for both teams.",
      "Bạn rà cả bản sao lưu. Công cụ khôi phục có thể tạo lại tệp dưới tài khoản chạy khôi phục dù dữ liệu vẫn nguyên vẹn. Bạn so quyền sở hữu và truy cập trên bản phục hồi rồi chạy báo cáo nhỏ và kiểm API đọc được. Nhờ vậy phép kiểm quyền cũng thành phép thử khôi phục cho hai đội."),
    p("For an older image that still expects root, remapping can reduce host exposure while the team works on a replacement. Record why the image needs that identity and which operations actually fail under a regular account. That evidence helps the next maintainer remove the exception.",
      "Với ảnh cũ vẫn cần root, ánh xạ có thể giảm rủi ro cho máy chủ trong lúc đội làm bản thay thế. Bạn ghi lý do ảnh cần danh tính đó và thao tác nào thực sự thất bại dưới tài khoản thường. Bằng chứng này giúp người bảo trì sau bỏ ngoại lệ."),
    h("Who runs the daemon?",
      "Ai chạy daemon?"),
    p("With remapping enabled, the Docker daemon itself still runs as root in a conventional installation. Rootless Docker runs the daemon and containers under an ordinary host account using user namespaces. Access to that account’s socket remains sensitive because the daemon can act with the account’s authority.",
      "Khi bật ánh xạ, chính daemon Docker vẫn chạy root trong cài đặt thông thường. Docker rootless chạy daemon và container dưới tài khoản thường trên máy chủ bằng user namespace. Truy cập socket của tài khoản đó vẫn nhạy cảm vì daemon hành động được với quyền của tài khoản."),
    p("Rootless deployments need practical testing. Check low-port binding, client address visibility through the networking layer and whether the host delegates the required cgroup controllers. A reverse proxy can receive public traffic and forward it to a high application port without expanding the worker’s privileges.",
      "Triển khai rootless cần thử thực tế. Bạn kiểm việc mở cổng thấp, khả năng thấy địa chỉ máy khách qua lớp mạng và việc máy chủ giao bộ điều khiển cgroup cần thiết. Proxy ngược có thể nhận lưu lượng công khai rồi chuyển tới cổng ứng dụng cao mà không mở rộng quyền worker."),
    p("Podman can launch containers without a central daemon and supports rootless operation. A user can also run it with elevated privileges, so check the actual execution context. Familiar command syntax helps during migration, but volume ownership and networking still deserve a separate test.",
      "Podman có thể khởi chạy container không cần daemon trung tâm và hỗ trợ rootless. Người dùng cũng có thể chạy với quyền cao nên bạn kiểm ngữ cảnh thực tế. Cú pháp quen thuộc giúp chuyển đổi dễ hơn nhưng quyền sở hữu volume và mạng vẫn cần thử riêng."),
    p("The runc incidents discussed earlier show why these choices matter. Reducing privileges can restrict the consequences of a runtime defect, while the runtime still needs its security updates. A useful review records each boundary independently.",
      "Các sự cố runc ở bài trước cho thấy vì sao những lựa chọn này quan trọng. Giảm quyền có thể giới hạn hậu quả lỗi bộ chạy, còn bộ chạy vẫn cần cập nhật bảo mật. Bạn ghi từng ranh giới độc lập khi rà soát."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Save <code>owners.js</code> and run <code>node owners.js</code>. The JSON represents a single contiguous mapping and two owner-only directories.","Lưu <code>owners.js</code> rồi chạy <code>node owners.js</code>. JSON biểu diễn một dải ánh xạ liền nhau và hai thư mục chỉ chủ sở hữu được ghi."],
    ["Predict which directory denies the worker access. Change the owner in the sample and try an ID outside the mapped range.","Bạn đoán thư mục nào từ chối worker. Đổi chủ trong mẫu rồi thử mã ngoài dải ánh xạ."],
    ["Write a migration note covering the old files, the new directory and the account running the daemon.","Viết ghi chú chuyển đổi gồm tệp cũ, thư mục mới và tài khoản chạy daemon."],
  ],
  giai: [
    chay(`const config = JSON.parse(\`{
  "start":100000,"length":65536,"uid":10001,
  "directories":{"output":10001,"cache":110001}
}\`);
if (config.uid < 0 || config.uid >= config.length) {
  console.log("UID outside mapping");
} else {
  const hostUid = config.start + config.uid;
  console.log("host UID:", hostUid);
  for (const [name, owner] of Object.entries(config.directories)) {
    console.log(name, owner === hostUid ? "owner matches" : "review ownership");
  }
}`,
      `host UID: 110001
output review ownership
cache owner matches`),
    p("The output directory belongs to 10001 on the host, while the worker appears as 110001. The cache already has the expected owner. The model assumes owner-only write access and omits group permissions, access control lists and security profiles.", "Thư mục kết quả thuộc 10001 trên máy chủ, còn worker hiện thành 110001. Bộ nhớ đệm đã có chủ dự kiến. Mô hình giả định chỉ chủ được ghi và bỏ qua quyền nhóm, danh sách kiểm soát truy cập cùng hồ sơ bảo mật."),
  ],
  tuKiem: [
    [["Does <code>USER</code> change the daemon account?","Lệnh <code>USER</code> có đổi tài khoản daemon không?"],
      ["No. It sets the image’s process identity. The engine has its own execution context.","Không. Nó đặt danh tính tiến trình của ảnh. Bộ máy có ngữ cảnh chạy riêng."]],
    [["What is the host UID for container root here?","UID máy chủ của root container trong ví dụ là bao nhiêu?"],
      ["It is 100000. The first entry in the range corresponds to container UID zero.","Đó là 100000. Mã đầu trong dải tương ứng UID không trong container."]],
    [["Why can a mounted directory deny writes?","Vì sao thư mục gắn từ ngoài từ chối ghi?"],
      ["The host directory supplies its own permissions. The image directory beneath the mount is hidden.","Thư mục máy chủ có quyền riêng. Thư mục trong ảnh bên dưới điểm gắn bị che."]],
    [["Does Podman always run rootless?","Podman luôn chạy rootless sao?"],
      ["No. It supports both modes, so inspect the identity that launched it.","Không. Nó hỗ trợ cả hai chế độ nên bạn kiểm danh tính khởi chạy."]],
  ],
  phongVan: [
    [["How would you fix a permission error after dropping root?","Bạn sửa lỗi quyền sau khi bỏ root thế nào?"],
      ["“I’d check the effective UID and the mount source first. Then I’d grant access to the output directory and test both new and existing files.”","“Em kiểm UID hiệu lực và nguồn điểm gắn trước. Sau đó em cấp quyền cho thư mục kết quả rồi thử cả tệp mới lẫn tệp cũ.”"]],
    [["What does rootless Docker add?","Docker rootless bổ sung gì?"],
      ["“It reduces the daemon’s host privileges as well as those of the containers. I’d still protect its socket and verify that resource limits work on that host.”","“Nó giảm cả quyền daemon trên máy chủ lẫn quyền container. Em vẫn bảo vệ socket và xác minh hạn mức tài nguyên có tác dụng trên máy đó.”"]],
  ],
  tiep: link('cloud-container-security', 'ccs-6-3-capabilities', "6.3 — seccomp and AppArmor", "6.3 — seccomp và AppArmor"),
  lien: [
    link("docker", "dk-15-2-rootless-podman", "Docker · Rootless and Podman", "Docker · Rootless và Podman"),
    link("docker", "dk-6-4-chay-an-toan", "Docker · Running safely", "Docker · Chạy an toàn"),
    link("kubernetes", "k8s-8-1-rbac", "Kubernetes · RBAC", "Kubernetes · RBAC"),
  ],
});
