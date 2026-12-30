export default [
{
  kind: "read",
  title: ["The kernel confirms","Nhân xác nhận quyền"],
  terms: ["capability"],
  answer: [
    ["CapEff is a bit mask. All zero bits mean no effective capabilities.","CapEff là mặt nạ bit. Toàn số 0 nghĩa là không có capability hiệu lực."],
    ["NoNewPrivs controls privilege gains. Seccomp describes filtering. The user ID is a separate check.","NoNewPrivs kiểm soát tăng quyền. Seccomp mô tả bộ lọc. Số người dùng là phép kiểm riêng."],
    ["Check the process itself when deployment flags are uncertain. Avoid broad rights such as SYS_ADMIN when a service does not require them.","Hãy kiểm chính tiến trình khi chưa chắc cờ triển khai. Tránh cấp quyền rộng như SYS_ADMIN khi dịch vụ không cần."]
  ],
  hints: [
    ["Which value is hexadecimal?","Giá trị nào ở hệ 16?"],
    ["Which name suggests effective rights?","Tên nào gợi ý quyền hiệu lực?"]
  ],
  mistakes: [
    ["You read only UID. It does not list capabilities.","Bạn chỉ đọc UID vì thấy người dùng thường. Thật ra nó không liệt kê capability."],
    ["You equate filtering with privileges. They differ.","Bạn đồng nhất bộ lọc với quyền vì thấy cùng tệp. Thật ra chúng là hai cơ chế."]
  ],
  story: ["A reviewer checks a container from inside. The command reads three fields from `/proc/self/status` after the team drops each capability.", "Người duyệt kiểm từ trong container. Lệnh đọc ba trường của `/proc/self/status` sau khi nhóm bỏ capability."],
  ask: ["Which field shows the effective capabilities?","Trường nào cho biết capability đang có hiệu lực?"],
  options: ["CapEff","NoNewPrivs","Seccomp",["The user ID","Số người dùng"]],
  show: "c64a#doc",
},
{
  kind: "predict",
  title: ["A high port inside","Cổng cao bên trong"],
  terms: [],
  answer: [
    ["The app binds 8080, above the stated threshold.","Ứng dụng nghe ở 8080, cao hơn ngưỡng đã cho."],
    ["Publishing and loopback do not make the app bind a low port. The worker is explicitly non-root.","Mở cổng và dùng loopback không buộc ứng dụng nghe cổng thấp. Tiến trình đã được đặt chạy bằng người dùng thường."],
    ["Check the actual port policy before adding privileges.","Hãy kiểm chính sách cổng thực tế trước khi cấp thêm quyền."]
  ],
  hints: [
    ["Read the right side of the mapping.","Đọc vế phải của ánh xạ."],
    ["Which port does the app bind?","Ứng dụng nghe cổng nào?"]
  ],
  mistakes: [
    ["You add a capability automatically. The port is high.","Bạn cấp thêm quyền vì thấy có mở cổng. Thật ra cổng nghe đã cao."],
    ["You assume root. The worker uses another UID.","Bạn cho là root vì thấy container chạy. Thật ra tiến trình dùng UID khác."]
  ],
  story: ["A non-root worker has no capabilities. On this host, binding ports below 1024 inside the container requires permission. The worker listens on 8080. The host publishes the service only for a local reverse proxy.", "Tiến trình không chạy root và không có capability. Máy này yêu cầu quyền riêng khi nghe cổng dưới 1024 trong container. Tiến trình nghe ở 8080. Máy chủ chỉ mở dịch vụ cho proxy trên cùng máy."],
  ask: ["Does the app need NET_BIND_SERVICE for this port?","Ứng dụng có cần NET_BIND_SERVICE cho cổng này không?"],
  options: [
    ["No, it binds 8080","Không, nó nghe ở 8080"],
    ["Yes, all published ports require it","Có, mọi cổng mở đều cần"],
    ["Yes, because it uses loopback","Có, vì dùng loopback"],
    ["No, because all containers run as root","Không, vì mọi container đều chạy root"]
  ],
  show: "docker run -p 127.0.0.1:28080:8080 web",
},
{
  kind: "order",
  title: ["A writable spool","Thư mục tạm ghi được"],
  terms: ["tmpfs"],
  answer: [
    ["Diff shows additions and changes in the writable layer. The second run permits temporary writes under `/tmp`.","Diff cho thấy tệp thêm và sửa trong tầng ghi. Lượt sau cho phép ghi tạm dưới `/tmp`."],
    ["Starting read-only first could prevent discovery. The flags belong to creation time.","Đặt chỉ đọc ngay có thể chặn việc dò đường dẫn. Các cờ được đặt lúc tạo."],
    ["Use durable storage for data that must survive a stop.","Hãy dùng kho bền vững cho dữ liệu cần giữ sau khi dừng."]
  ],
  hints: [
    ["Where are changes recorded?","Thay đổi được ghi ở đâu?"],
    ["Which flags belong to the second run?","Cờ nào thuộc lượt hai?"]
  ],
  mistakes: [
    ["You use tmpfs for permanent data. It disappears.","Bạn dùng tmpfs cho dữ liệu lâu dài vì thấy ghi được. Thật ra nó mất khi dừng."],
    ["You expect restart to add flags. Creation sets them.","Bạn chờ restart nhận cờ mới vì muốn giữ container. Thật ra cờ đặt lúc tạo."]
  ],
  story: ["A print service needs one writable folder. A reviewer wants to discover it from a normal test before using a read-only root.", "Dịch vụ in cần một thư mục ghi được. Người duyệt muốn tìm nó qua lượt thử thông thường trước khi đặt gốc chỉ đọc."],
  ask: ["Start a test, inspect file changes, stop it and start a hardened copy with `/tmp` writable.","Khởi động bản thử, xem thay đổi tệp, dừng nó rồi chạy bản siết quyền cho ghi `/tmp`."],
  steps: ["docker run -d --name trial print","docker diff trial","docker stop trial","docker run -d --name safe --read-only --tmpfs /tmp:rw,noexec,nosuid,size=8m print"],
},
{
  kind: "manual",
  title: ["A process with no extra rights","Tiến trình không giữ quyền thừa"],
  terms: [],
  answer: [
    ["The image sets the identity. Runtime flags drop capabilities and block new privileges.","Ảnh đặt danh tính. Cờ lúc chạy bỏ capability và chặn tăng quyền."],
    ["USER alone does not request no-new-privileges. A zero mask also says nothing about seccomp.","Chỉ USER không yêu cầu chặn tăng quyền. Mặt nạ bằng 0 cũng không nói gì về seccomp."],
    ["Check the actual kernel fields on each runtime.","Hãy kiểm trường của nhân trên từng môi trường chạy."]
  ],
  hints: [
    ["What is the numeric user?","Số người dùng là gì?"],
    ["Which field must equal one?","Trường nào phải bằng một?"]
  ],
  mistakes: [
    ["You check only the user. It does not prove the flags.","Bạn chỉ kiểm người dùng vì thấy UID cao. Thật ra chưa chứng minh các cờ."],
    ["You read the host status. It describes another process.","Bạn đọc trạng thái máy chủ vì thấy cùng đường dẫn. Thật ra đó là tiến trình khác."]
  ],
  story: ["A batch job should run as UID and GID 10001. The team needs proof from the process that effective capabilities are empty and privilege gains are blocked.", "Công việc theo lô cần chạy bằng UID và GID 10001. Nhóm cần bằng chứng từ tiến trình rằng không còn capability hiệu lực và đã chặn tăng quyền."],
  lab: "c64a",
  hide: true,
  steps: [
    ["Set `USER 10001:10001` before CMD.","Đặt `USER 10001:10001` trước CMD."],
    ["Build `dkp-c64a:ok` with label `dkp.lab=c64a` from `ctx`.","Dựng `dkp-c64a:ok` từ `ctx` với nhãn `dkp.lab=c64a`."],
    ["Run with `--cap-drop=ALL` and `--security-opt no-new-privileges`. Save stdout to `status.txt`.","Chạy với `--cap-drop=ALL` và `--security-opt no-new-privileges`. Lưu stdout vào `status.txt`."],
    ["Read the three fields and the numeric identity.","Đọc ba trường và số người dùng."]
  ],
},
{
  kind: "manual",
  title: ["A temporary spool","Chỗ ghi tạm cho máy in"],
  terms: ["tmpfs"],
  answer: [
    ["The root stays read-only. The temporary mount permits the page and vanishes after stop.","Gốc vẫn chỉ đọc. Điểm gắn tạm cho phép ghi trang và biến mất khi dừng."],
    ["A writable root permits unwanted edits. A missing tmpfs blocks the job.","Gốc ghi được cho phép sửa ngoài ý muốn. Thiếu tmpfs thì việc in hỏng."],
    ["Set limits from measured use in a real service.","Hãy đặt giới hạn theo mức dùng đo được của dịch vụ thật."]
  ],
  hints: [
    ["Where does the page go?","Trang in nằm ở đâu?"],
    ["What survives the stop?","Thứ gì còn sau khi dừng?"]
  ],
  mistakes: [
    ["You use --rm. Inspection loses the container.","Bạn dùng --rm vì muốn dọn ngay. Thật ra không còn container để kiểm."],
    ["You open all paths. Only tmp needs writes.","Bạn mở quyền ghi mọi nơi vì muốn hết lỗi. Thật ra chỉ tmp cần ghi."]
  ],
  story: ["A print job writes one temporary page. The reviewer requires a read-only root and limits for memory, CPU and processes.", "Việc in ghi một trang tạm. Người duyệt yêu cầu gốc chỉ đọc và giới hạn RAM, CPU, số tiến trình."],
  lab: "c64b",
  hide: true,
  steps: [
    ["Build `dkp-c64b:ok` with label `dkp.lab=c64b` from `ctx`.","Dựng `dkp-c64b:ok` từ `ctx` với nhãn `dkp.lab=c64b`."],
    ["Start `dkp-c64b-job` with label `dkp.lab=c64b` and `--read-only`.","Chạy `dkp-c64b-job` với nhãn `dkp.lab=c64b` và `--read-only`."],
    ["Use `--tmpfs /tmp:rw,noexec,nosuid,size=8m`, `--pids-limit 32`, `--memory 64m` and `--cpus 0.5`.","Dùng `--tmpfs /tmp:rw,noexec,nosuid,size=8m`, `--pids-limit 32`, `--memory 64m` và `--cpus 0.5`."],
    ["Keep the stopped container for inspection.","Giữ container đã dừng để kiểm tra."]
  ],
},
{
  kind: "incident",
  title: ["A dashboard with too much access","Bảng theo dõi dư quyền"],
  terms: [],
  answer: [
    ["The proxy can restrict methods and paths. The dashboard needs only a read request.","Proxy giới hạn được phương thức và đường dẫn. Bảng theo dõi chỉ cần yêu cầu đọc."],
    ["Read-only mounting does not limit socket messages. Privileged mode adds powers and non-root access to all methods is still broad.","Gắn chỉ đọc không giới hạn thông điệp gửi qua socket. Đặc quyền mở thêm quyền và người dùng thường gọi được mọi phương thức vẫn quá rộng."],
    ["Treat daemon access as administrative access.","Hãy coi quyền truy cập daemon như quyền quản trị."]
  ],
  hints: [
    ["What is the minimum API surface?","Cần tối thiểu phần API nào?"],
    ["Does a mount flag filter messages?","Cờ gắn có lọc thông điệp không?"]
  ],
  mistakes: [
    ["You trust read-only mounting. The API remains writable.","Bạn tin gắn chỉ đọc vì thấy cờ giới hạn. Thật ra API vẫn có thể nhận lệnh ghi."],
    ["You rely on UID. API permissions are separate.","Bạn dựa vào UID vì thấy người dùng thường. Thật ra quyền API là chuyện riêng."]
  ],
  story: ["A dashboard needs a list of container names only. A proposed design gives it direct access to the Docker socket. The operations team can provide a filtered proxy. The dashboard must be unable to create containers or change their configuration even if it has a bug.", "Bảng theo dõi chỉ cần tên container. Thiết kế đề xuất cho nó truy cập trực tiếp socket Docker. Nhóm vận hành có thể cấp proxy lọc yêu cầu. Ngay cả khi bảng theo dõi có lỗi, nó cũng không được phép tạo container hay thay đổi cấu hình của chúng."],
  ask: ["Which design limits the dashboard to its task?","Thiết kế nào giới hạn đúng công việc?"],
  options: [
    ["Allow only the listing endpoint through the proxy","Chỉ cho phép đường dẫn liệt kê qua proxy"],
    ["Mount the socket read-only","Gắn socket ở chế độ chỉ đọc"],
    ["Run the dashboard as a privileged container","Chạy bảng theo dõi với đầy đủ đặc quyền"],
    ["Grant every API method to a non-root user","Cấp mọi phương thức API cho người dùng thường"]
  ],
  show: "GET /containers/json",
},
{
  kind: "interview",
  title: ["A safer web worker","Siết quyền tiến trình web"],
  terms: [],
  answer: [
    ["I ran a test copy of a small service and used docker diff to find its scratch directory. I assigned a high numeric user, set ownership during COPY and made the root filesystem read-only. I allowed writes to a small tmpfs and dropped all capabilities. I enabled no-new-privileges and checked the actual process status. The trade-off is that a new write path can break a release. I tested the main requests and kept the published port local for a reverse proxy.","Em chạy thử dịch vụ nhỏ rồi dùng docker diff tìm thư mục tạm. Em chọn số người dùng cao, đặt chủ lúc COPY và cho hệ tệp gốc chỉ đọc. Em cấp tmpfs nhỏ để ghi tạm, bỏ hết capability rồi bật chặn tăng quyền. Em kiểm trạng thái tiến trình thật. Điểm trừ là thêm đường dẫn ghi mới có thể làm bản giao hỏng. Em thử các yêu cầu chính và chỉ mở cổng nội bộ cho proxy trên cùng máy."]
  ],
  hints: [
    ["Which files need writes?","Tệp nào cần ghi?"],
    ["What should the proxy reach?","Proxy cần gọi tới đâu?"]
  ],
  mistakes: [
    ["You grant broad rights. One missing path may be enough.","Bạn cấp quyền rộng vì muốn hết lỗi. Thật ra có thể chỉ thiếu một đường dẫn ghi."],
    ["You skip runtime checks. Flags alone describe intent.","Bạn bỏ kiểm lúc chạy vì thấy đã đặt cờ. Thật ra cờ mới thể hiện ý định."]
  ],
  ask: ["How would you restrict a web process without breaking its normal work?","Bạn giới hạn quyền tiến trình web thế nào để vẫn chạy bình thường?"],
  rubric: [
    ["Finds writes","Tìm chỗ ghi"],
    ["Limits identity","Giới hạn danh tính"],
    ["Checks process status","Kiểm tiến trình"],
    ["Tests service","Thử dịch vụ"]
  ],
  follow: ["Does a working ping prove NET_RAW is still active?","Ping chạy được có chứng minh NET_RAW còn hiệu lực không?"],
  followAnswer: ["No. Linux may allow unprivileged ICMP sockets. Check CapEff instead.","Không. Linux có thể cho dùng socket ICMP không đặc quyền. Hãy xem CapEff."],
},
]
