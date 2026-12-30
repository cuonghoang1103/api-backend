// 15.2
export default [
{ kind:"read",
  title:["A mapped account","Tài khoản được ánh xạ"],
  terms:["rootless"],
  story:["A rootless engine reports this uid_map. A process inside uses UID 2 and creates a file on an ordinary bind.","Engine rootless cho bảng uid_map sau. Tiến trình bên trong dùng UID 2 tạo tệp trên bind thường."],
  ask:["Which host UID owns it?","UID nào trên máy chủ sở hữu tệp?"],
  answer:[
    ["The second range starts at inner 1 and outer 100000. Add one.","Dải thứ hai bắt đầu từ 1 bên trong và 100000 bên ngoài. Cộng thêm một."],
    ["Adding two assumes a zero start. The first range covers only root. UID 2 is local.","Cộng hai là tính từ 0. Dải đầu chỉ chứa root. UID 2 là số bên trong."],
    ["Check mapping before changing folder ownership.","Kiểm ánh xạ trước khi đổi chủ thư mục."]],
  hints:[
    ["Read the first column","Đọc cột đầu"],
    ["Compute the offset","Tính độ lệch"]],
  mistakes:[
    ["You add the UID. The base is one.","Bạn cộng UID vì quen tính từ 0. Thật ra dải này bắt đầu từ 1."],
    ["You use 1000 for all. It maps only root.","Bạn dùng 1000 vì là chủ daemon. Thật ra nó chỉ ứng với root."]],
  options:["100001","100002","1000","2"],
  show:"c152a#doc" },
{ kind:"predict",
  title:["A new namespace","Không gian người dùng mới"],
  terms:[],
  story:["A Linux admin enables userns-remap on a fresh test host with images already cached. The daemon still runs as root. The admin runs docker image ls again and wants to explain any difference before deciding whether to download the base images once more.","Quản trị viên bật userns-remap trên máy thử Linux đã có ảnh trong cache. Daemon vẫn chạy bằng root. Quản trị viên gõ lại docker image ls và cần giải thích chênh lệch trước khi quyết định có tải lại ảnh nền hay không."],
  ask:["What might happen to the old images?","Điều gì có thể xảy ra với danh sách ảnh cũ trên máy?"],
  answer:[
    ["Remapping uses a separate storage area for the mapped IDs.","Chế độ ánh xạ dùng vùng lưu trữ riêng cho các ID mới."],
    ["The daemon stays root. Neither CPU platform nor remote storage changes.","Daemon vẫn là root. Nền tảng CPU và kho từ xa đều không đổi."],
    ["Plan the transition on a new host and verify bind ownership.","Lên kế hoạch chuyển trên máy mới rồi kiểm chủ sở hữu bind."]],
  hints:[
    ["Which layer changed?","Tầng nào đổi?"],
    ["Who runs the daemon?","Ai chạy daemon?"]],
  mistakes:[
    ["You assume deletion. The old store may remain.","Bạn kết luận bị xoá vì danh sách trống. Thật ra kho cũ có thể còn."],
    ["You call it rootless. The daemon is root.","Bạn gọi là rootless vì UID đổi. Thật ra daemon vẫn là root."]],
  options:[
    ["They may be hidden","Có thể bị ẩn"],
    ["They become rootless images","Chúng thành ảnh rootless"],
    ["They gain a new platform","Chúng có thêm nền tảng"],
    ["They are pushed to a registry","Chúng được đẩy lên kho"]] },
{ kind:"order",
  title:["A Podman handoff","Bàn giao Podman"],
  terms:[],
  story:["Two rootless Podman containers share the pod review. The web container listens at port 80 and a test container checks it. The reviewer wants a draft Kubernetes file. The tester container is named tester and already contains wget.","Hai container Podman rootless chung pod review. Web nghe cổng 80 và container kiểm thử gọi nó. Người duyệt cần bản nháp Kubernetes. Container kiểm thử tên tester và đã có sẵn công cụ wget."],
  ask:["Order listing pods, checking web, exporting and reading the file.","Xếp liệt kê pod, kiểm web, xuất rồi đọc tệp."],
  answer:[
    ["The pod shares a network namespace. Generate exports the pod description.","Pod dùng chung không gian mạng. Generate xuất mô tả pod."],
    ["Separate containers usually have separate loopbacks. The draft still needs review.","Container riêng thường có loopback riêng. Bản nháp vẫn cần duyệt."],
    ["Podman runs without a central daemon. Its Compose command needs a provider.","Podman chạy không cần daemon trung tâm. Lệnh Compose cần trình cung cấp riêng."]],
  hints:[
    ["Find shared networking","Tìm mạng chung"],
    ["Which step writes?","Bước nào ghi?"]],
  mistakes:[
    ["You use a host port. The pod shares loopback.","Bạn dùng cổng máy vì quen Compose. Thật ra pod dùng chung loopback."],
    ["You assume Compose is built in. A provider is needed.","Bạn tưởng có sẵn Compose vì thấy lệnh. Thật ra cần trình cung cấp riêng."]],
  steps:["podman pod ps","podman exec tester wget -qO- http://localhost:80","podman kube generate review > pod.yaml","cat pod.yaml"] },
{ kind:"manual",
  title:["Three accounts","Ba tài khoản"],
  terms:[],
  story:["A security reviewer gets a saved uid_map. The reviewer needs a small lookup table for the application owner.","Người duyệt bảo mật nhận bản uid_map đã lưu. Chủ ứng dụng cần bảng tra nhỏ."],
  answer:[
    ["Each row gives an inner start, outer start and length.","Mỗi dòng cho điểm đầu trong, điểm đầu ngoài và độ dài."],
    ["The first range ends at zero. Using the same offset for all three gives wrong IDs.","Dải đầu kết thúc ở 0. Dùng cùng độ lệch cho cả ba sẽ sai."],
    ["Use the real map when investigating an access error.","Hãy dùng bảng thật khi điều tra lỗi truy cập."]],
  hints:[
    ["Check length","Kiểm độ dài"],
    ["Subtract the inner start","Trừ điểm đầu bên trong"]],
  mistakes:[
    ["You treat length as an end. The range shifts.","Bạn coi độ dài là điểm cuối vì quen khoảng số. Thật ra dải bị lệch."],
    ["You apply the first row to all. It covers one ID.","Bạn dùng dòng đầu vì thấy root. Thật ra nó chỉ phủ một ID."]],
  lab:"c152a",
  hide:true,
  steps:[
    ["Read `uid_map`.","Đọc `uid_map`."],
    ["Map inner IDs 0, 1 and 42 to host IDs.","Đổi ID trong 0, 1 và 42 sang ID ngoài."],
    ["Write `ids.txt` with one inner and outer pair per line, separated by one space in that order.","Ghi `ids.txt` mỗi dòng một cặp trong rồi ngoài theo thứ tự trên, cách nhau một dấu cách."]] },
{ kind:"manual",
  title:["A read-only job","Tác vụ chỉ đọc"],
  show:"c152b#loi",
  terms:["capability"],
  story:["A report job needs no special capability and writes nothing. Tighten its Compose file without running it.","Tác vụ báo cáo không cần capability đặc biệt và không ghi tệp. Hãy siết tệp Compose mà không chạy."],
  answer:[
    ["These settings limit identity, privileges and writes separately.","Các thiết lập lần lượt giới hạn danh tính, quyền và khả năng ghi."],
    ["Dropping CHOWN alone leaves other privileges. A nonroot user may still write files.","Chỉ bỏ CHOWN thì còn quyền khác. User thường vẫn có thể ghi tệp."],
    ["Keep the default seccomp and host security policy too.","Giữ cả seccomp mặc định và chính sách bảo vệ của máy chủ."]],
  hints:[
    ["Find user","Tìm user"],
    ["Check the drop list","Kiểm danh sách bỏ quyền"]],
  mistakes:[
    ["You change user alone. Some paths remain writable.","Bạn chỉ đổi user vì đã hết root. Thật ra vài đường dẫn vẫn ghi được."],
    ["You drop one privilege. Others stay.","Bạn bỏ một quyền vì thấy lỗi chown. Thật ra quyền khác vẫn còn."]],
  lab:"c152b",
  hide:true,
  steps:[
    ["Use user `1000:1000`.","Dùng user `1000:1000`."],
    ["Drop ALL capabilities and set read_only to true.","Bỏ mọi capability bằng ALL và đặt read_only thành true."],
    ["Keep no-new-privileges and validate.","Giữ no-new-privileges rồi kiểm cấu hình."]] },
{ kind:"incident",
  title:["A blocked call","Lời gọi bị chặn"],
  terms:["seccomp"],
  story:["A trace shows seccomp denying a system call in a container. The same operation works on the host and the app can use a simpler library. The team wants the smallest change that preserves the host policy.","Bản ghi cho thấy seccomp chặn lời gọi hệ thống trong container. Thao tác đó chạy được trên máy chủ và ứng dụng có thể dùng thư viện đơn giản hơn. Nhóm muốn sửa ít nhất và giữ chính sách máy chủ."],
  ask:["What should the team try first?","Nhóm nên thử gì trước?"],
  answer:[
    ["The simpler library avoids the rejected call while retaining the filter.","Thư viện đơn giản tránh lời gọi bị từ chối và giữ bộ lọc."],
    ["Memory and groups do not change that filter. Removing it broadens access unnecessarily.","RAM và nhóm không đổi bộ lọc. Bỏ bộ lọc mở quyền quá mức."],
    ["Check AppArmor or SELinux separately when a file operation fails.","Kiểm riêng AppArmor hay SELinux khi thao tác tệp hỏng."]],
  hints:[
    ["Find the denying layer","Tìm lớp từ chối"],
    ["Can the call be avoided?","Có tránh được lời gọi không?"]],
  mistakes:[
    ["You raise RAM. The filter stays.","Bạn tăng RAM vì thấy tiến trình hỏng. Thật ra bộ lọc vẫn vậy."],
    ["You disable filtering. Other calls become available.","Bạn tắt bộ lọc vì muốn chạy ngay. Thật ra nhiều lời gọi khác cũng được phép."]],
  options:[
    ["Avoid the call","Tránh lời gọi đó"],
    ["Raise the memory limit for the process","Tăng giới hạn RAM của tiến trình"],
    ["Change the user’s group","Đổi nhóm người dùng"],
    ["Allow every system call","Cho phép mọi lời gọi"]] },
{ kind:"interview",
  title:["A shared host","Máy chủ dùng chung"],
  terms:[],
  ask:["Would you add all developers to the docker group on a shared Linux server?","Bạn có thêm cả nhóm vào nhóm docker trên máy chủ Linux dùng chung không?"],
  answer:[
    ["I declined that request on a shared machine because a member could ask the root daemon to mount host files. I checked who needed deployment rights and let the rest use separate rootless engines. I tested file ownership and moved a demo port to 8080. Low ports and overlay networking were limitations for us. I also checked that the developers could no longer reach the root daemon. On a private host I might keep ordinary Docker with restricted access and hardened services.","Em từng từ chối đề nghị đó vì thành viên có thể nhờ daemon root gắn tệp máy chủ. Em kiểm ai cần quyền triển khai rồi cho những người khác dùng engine rootless riêng. Em thử quyền sở hữu tệp và dời cổng demo lên 8080. Điểm trừ là bị hạn chế cổng thấp và mạng overlay. Em kiểm lại xem nhóm còn truy cập được daemon root không. Với máy riêng em có thể giữ Docker thường, giới hạn truy cập và siết quyền dịch vụ."]],
  hints:[
    ["Who controls the daemon?","Ai điều khiển daemon?"],
    ["Which features matter?","Cần tính năng nào?"]],
  mistakes:[
    ["You trust a nonroot app. The daemon has more power.","Bạn tin ứng dụng chạy user thường vì đã siết. Thật ra daemon có quyền lớn hơn."],
    ["You add rootless alongside root. Old access remains.","Bạn thêm rootless vì muốn an toàn. Thật ra quyền cũ vẫn còn."]],
  follow:["What would you check before offering rootless Docker?","Bạn kiểm gì trước khi đề xuất Docker rootless?"],
  followAnswer:["I check subordinate UID and GID ranges, mapping tools and resource control support.","Em kiểm dải UID và GID phụ, công cụ ánh xạ và hỗ trợ giới hạn tài nguyên."],
  rubric:[
    ["Explains group risk","Nêu rủi ro nhóm"],
    ["Checks access","Kiểm truy cập"],
    ["Names limits","Nêu giới hạn"]] },
]
