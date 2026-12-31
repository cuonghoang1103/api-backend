import { bai, h, p, loi, mau, chay, soDo, link } from './_chung.mjs';

export const hamBai = bai({
  lead: ["LabFlow has one server, six developers and a database password that somebody has to deliver whenever a worker moves. A second team is moving the same application to AWS and wants every worker to have a separate login. You’ll choose where to keep each credential, trace how the application receives it and check who can read it on the way.","LabFlow có một máy chủ, sáu lập trình viên và một mật khẩu cơ sở dữ liệu cần chuyển mỗi khi đổi máy chạy worker. Đội thứ hai đang chuyển cùng ứng dụng lên AWS và muốn mỗi worker có tài khoản riêng. Bạn sẽ chọn nơi lưu từng thông tin xác thực, lần theo đường ứng dụng nhận nó và kiểm tra ai đọc được trên đường đi."],
  noiDung: [
    h("How much infrastructure does the team need?",
      "Đội cần vận hành thêm bao nhiêu hạ tầng?"),
    p("A secrets manager answers two questions that a shared file leaves open. Who can retrieve a value now, and who actually retrieved it yesterday? A managed service can answer both when access is restricted to individual identities and audit records are collected. A file encrypted for a team can answer the first question, but reading a local copy may leave no central record.",
      "Kho bí mật trả lời hai câu mà tệp dùng chung bỏ ngỏ. Ai được lấy giá trị ngay bây giờ và hôm qua ai thực sự đã lấy? Dịch vụ có quản lý trả lời được cả hai khi quyền gắn với từng danh tính và có thu nhật ký kiểm toán. Tệp mã hoá cho cả đội trả lời được câu đầu, nhưng đọc bản sao cục bộ có thể chẳng để lại dấu vết tập trung."),
    p("For the single server, consider SOPS with age. SOPS protects values inside a structured file and age provides the public recipients that can unlock its data key using their private identities. The team can review a change in Git without running a service, provided someone takes responsibility for securing those identities and recovering them after a disk failure.",
      "Với một máy chủ, bạn cân nhắc SOPS kết hợp age. SOPS bảo vệ giá trị trong tệp có cấu trúc, còn age cung cấp khoá công khai của người nhận để họ mở khoá dữ liệu bằng khoá riêng. Cả đội có thể duyệt thay đổi trong Git mà không cần vận hành dịch vụ, miễn có người chịu trách nhiệm giữ khoá riêng và khôi phục khi hỏng đĩa."),
    p("The rules in <code>.sops.yaml</code> match filenames to recipients. For a file called <code>worker.enc.yaml</code>, a reviewer can see that the field <code>db_password</code> changed while its encrypted value stays unreadable. SOPS protects the values with authenticated encryption and includes a message authentication code, or MAC, that helps detect tampering when the file is decrypted.",
      "Luật trong <code>.sops.yaml</code> ghép tên tệp với người nhận. Với tệp <code>worker.enc.yaml</code>, người duyệt thấy trường <code>db_password</code> thay đổi còn giá trị đã mã hoá vẫn không đọc được. SOPS bảo vệ giá trị bằng mã hoá có xác thực và kèm mã xác thực thông điệp (MAC) giúp phát hiện sửa trái phép khi giải mã."),
    loi("Someone puts a customer name in a field name because the file will be encrypted. The key names remain visible in the usual structured format, so the repository now reveals the customer list. Keep names neutral and review the encrypted file before sharing it.",
      "Có người đưa tên khách hàng vào tên trường vì nghĩ tệp sẽ được mã hoá. Tên trường vẫn hiện rõ trong định dạng có cấu trúc thông thường, nên kho mã giờ làm lộ danh sách khách hàng. Bạn dùng tên trung tính và kiểm tra bản mã trước khi chia sẻ."),
    h("A role for each workload",
      "Mỗi ứng dụng có một vai trò"),
    p("An AWS team can let Secrets Manager maintain the encrypted values and use IAM roles to decide who reads them. A worker gets temporary credentials through its workload identity, sends a request over TLS and receives the value if the role allows that particular secret. The service uses KMS to protect the stored material, and the team can review API activity in CloudTrail.",
      "Đội dùng AWS có thể giao Secrets Manager giữ giá trị đã mã hoá và dùng vai trò IAM để quyết định ai được đọc. Worker nhận thông tin xác thực tạm qua danh tính ứng dụng, gửi yêu cầu trên kênh TLS và nhận giá trị nếu vai trò cho phép đọc đúng bí mật đó. Dịch vụ dùng KMS bảo vệ dữ liệu lưu trữ, còn đội xem hoạt động API trong CloudTrail."),
    p("A single password can still be shared by twenty workers. When you rotate it, every worker needs a way to refresh its cached value and reconnect. If the database needs to distinguish individual workers, a service that issues a fresh login per request makes the investigation easier.",
      "Một mật khẩu vẫn có thể được hai mươi worker dùng chung. Khi đổi mật khẩu, từng worker cần cách cập nhật giá trị đang giữ và kết nối lại. Nếu cơ sở dữ liệu cần phân biệt từng worker, dịch vụ cấp tài khoản mới cho mỗi yêu cầu sẽ giúp điều tra dễ hơn."),
    h("A database account with a deadline",
      "Tài khoản cơ sở dữ liệu có hạn dùng"),
    p("HashiCorp Vault can issue a <strong>dynamic secret</strong> through its database engine. An operator configures a dedicated PostgreSQL management account and a role that defines how to create a temporary reader. Each authorized request gives LabFlow a login and a lease, a record that ties that credential to a lifetime and a revocation process.",
      "HashiCorp Vault có thể cấp <strong>bí mật động</strong> (dynamic secret) qua bộ máy cơ sở dữ liệu. Người vận hành cấu hình tài khoản quản lý PostgreSQL riêng và vai trò quy định cách tạo tài khoản đọc tạm. Mỗi yêu cầu hợp lệ cấp cho LabFlow tài khoản và một bản ghi thuê (lease) gắn thông tin xác thực với thời hạn và quy trình thu hồi."),
    soDo("W[Worker identity] --> V[Vault role]\n  V --> D[PostgreSQL reader]\n  V --> L[Lease and expiry]",
      "W[Danh tính worker] --> V[Vai trò Vault]\n  V --> D[Tài khoản đọc PostgreSQL]\n  V --> L[Thời hạn thuê]"),
    p("With a one-hour time to live, or TTL, the worker can plan a renewal before the hour ends. If renewal is unavailable, it needs to obtain a new login and replace its connections. Vault attempts revocation at expiry, so check for failed cleanup and test how existing database sessions behave.",
      "Với thời gian sống (TTL) một giờ, worker có thể lên lịch gia hạn trước khi hết giờ. Nếu không gia hạn được, nó cần xin tài khoản mới và thay kết nối. Vault thực hiện thu hồi khi hết hạn, nên bạn kiểm tra lỗi dọn tài khoản và thử xem phiên cơ sở dữ liệu đang mở hoạt động thế nào."),
    p("Running Vault also means planning for a sealed server that cannot issue fresh credentials until it is unsealed. A team may arrange for key shares or an automated unseal service and rehearse recovery. That operating burden matters on a single server where the same person already maintains the database and backups.",
      "Vận hành Vault còn đòi hỏi chuẩn bị cho lúc máy chủ bị niêm phong và chưa thể cấp thông tin mới cho đến khi mở niêm phong. Đội có thể dùng các phần khoá hoặc dịch vụ mở tự động rồi diễn tập khôi phục. Công việc này đáng cân nhắc khi một người đã phải lo cả cơ sở dữ liệu và sao lưu trên một máy."),
    p("Imagine that a worker fails at minute 50 and the replacement starts on another machine. The replacement should request its own login, because the first lease belongs to the original worker. An operator can now revoke that lease without waiting for the replacement to finish its tasks. The database audit trail can distinguish the two logins even though both workers performed the same job.",
      "Giả sử worker hỏng ở phút 50 và máy khác khởi động worker thay thế. Worker mới nên xin tài khoản riêng vì lease đầu thuộc worker cũ. Người vận hành có thể thu hồi lease đó mà không cần chờ worker mới làm xong. Nhật ký cơ sở dữ liệu phân biệt được hai tài khoản dù cả hai làm cùng công việc."),
    p("The Uber example from the previous lesson explains why the length of that window matters. A credential copied from a repository can outlive the project that created it when no expiry was set. Pair short lifetimes with access logging and review the privileges granted to the temporary account, especially when the application handles private exports.",
      "Ví dụ Uber ở bài trước cho thấy vì sao thời hạn này quan trọng. Thông tin xác thực bị chép từ kho mã có thể tồn tại lâu hơn cả dự án tạo ra nó nếu không đặt hạn. Bạn kết hợp thời hạn ngắn với nhật ký truy cập và rà quyền của tài khoản tạm, nhất là khi ứng dụng xử lý dữ liệu xuất riêng tư."),
    h("The last step into the container",
      "Chặng cuối vào container"),
    p("The following Compose fragment names a host file under the top-level <code>secrets</code> section. The worker receives access through its own <code>secrets</code> list and gets the path through an environment variable. LabFlow must implement the <code>_FILE</code> convention by opening that path and reading the contents.",
      "Đoạn Compose dưới đây khai báo tệp trên máy chủ trong mục <code>secrets</code> cấp cao nhất. Worker nhận quyền qua danh sách <code>secrets</code> riêng và nhận đường dẫn qua biến môi trường. LabFlow phải tự hỗ trợ quy ước <code>_FILE</code> bằng cách mở đường dẫn và đọc nội dung."),
    mau("yaml", "services:\n  worker:\n    image: labflow-worker\n    secrets: [db_password]\n    environment:\n      DB_PASSWORD_FILE: /run/secrets/db_password\nsecrets:\n  db_password:\n    file: ./private/db.txt"),
    p("The file is mounted read-only, yet a local Compose deployment still has a source file on disk. Check that the worker’s user can read it and that other services cannot. Swarm has a different delivery mechanism that mounts secrets in memory for Linux tasks.",
      "Tệp được gắn chỉ đọc nhưng triển khai Compose cục bộ vẫn có tệp nguồn trên đĩa. Bạn kiểm tra người dùng của worker đọc được còn các dịch vụ khác thì không. Swarm có cơ chế phân phối riêng, gắn bí mật trong bộ nhớ cho tác vụ Linux."),
    p("Kubernetes Secret data commonly uses Base64, a reversible encoding for representing bytes as text. Protect the cluster store with encryption at rest, restrict reads and Pod creation through role-based access control and mount only what the worker needs. An external operator can synchronize a Secret from a vault, while a storage driver can mount external values directly depending on configuration.",
      "Dữ liệu Kubernetes Secret thường dùng Base64, cách biểu diễn byte thành văn bản có thể đảo ngược. Bạn mã hoá kho dữ liệu cụm lúc lưu, giới hạn quyền đọc và tạo Pod bằng phân quyền theo vai trò rồi chỉ gắn thứ worker cần. Operator bên ngoài có thể đồng bộ Secret từ kho, còn trình điều khiển lưu trữ có thể gắn trực tiếp giá trị bên ngoài tuỳ cấu hình."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Save the local model as <code>delivery.js</code> and run <code>node delivery.js</code>. It uses a JSON summary of the Compose grants and a fictional lease, without opening files or contacting a service.","Lưu mô hình thành <code>delivery.js</code> rồi chạy <code>node delivery.js</code>. Nó dùng bản tóm tắt JSON về quyền Compose và thời hạn thuê giả định, không mở tệp hay gọi dịch vụ."],
    ["Explain why the report service needs no password. Remove its grant, move the worker’s value to a file path and change the renewal time to minute 45.","Giải thích vì sao dịch vụ báo cáo không cần mật khẩu. Bạn bỏ quyền của nó, chuyển giá trị của worker sang đường dẫn tệp và đổi thời điểm gia hạn thành phút 45."],
    ["Write down a storage choice for a small team, an AWS deployment and a multi-cloud operation. Include one recovery dependency for each.","Ghi lựa chọn kho cho đội nhỏ, hệ thống AWS và hệ thống đa đám mây. Bạn nêu một điều kiện khôi phục cho từng trường hợp."],
  ],
  giai: [
    chay(`const plan = JSON.parse(\`{
  "services":[
    {"name":"worker","grant":true,"delivery":"env"},
    {"name":"report","grant":true,"delivery":"none"}
  ],
  "ttl":60,"renew":65
}\`);
for (const service of plan.services) {
  if (service.delivery === "env") console.log(service.name, "use a file");
  if (service.grant && service.delivery === "none") console.log(service.name, "extra grant");
}
if (plan.renew >= plan.ttl) console.log("renewal after deadline:", plan.renew - plan.ttl, "min");
else console.log("renewal margin:", plan.ttl - plan.renew, "min");`,
      `worker use a file
report extra grant
renewal after deadline: 5 min`),
    p("The worker needs only a path in its environment and the report service needs no grant. The renewal in the sample comes five minutes after expiry, so a new connection could fail before the worker asks for help. At minute 45 the team has fifteen minutes to handle a retry.", "Worker chỉ cần đường dẫn trong môi trường còn dịch vụ báo cáo không cần quyền. Lần gia hạn mẫu muộn năm phút nên kết nối mới có thể thất bại trước khi worker xin gia hạn. Nếu chọn phút 45, đội có mười lăm phút để thử lại."),
    p("For SOPS, test recovery of the private identity. For AWS, check the role assignment and the ability to read the current version after a rotation. For Vault, rehearse unsealing and renewing leases during a restart.", "Với SOPS, bạn thử khôi phục khoá riêng. Với AWS, bạn kiểm tra việc gán vai trò và khả năng đọc phiên bản hiện hành sau khi đổi. Với Vault, bạn diễn tập mở niêm phong và gia hạn khi khởi động lại."),
  ],
  tuKiem: [
    [["Why keep a public recipient in Git?","Vì sao giữ khoá công khai người nhận trong Git?"],
      ["It lets contributors encrypt new values for the intended reader. The matching private identity stays under separate control.","Nó cho phép người đóng góp mã hoá giá trị mới cho đúng người đọc. Khoá riêng tương ứng được quản lý tách biệt."]],
    [["What happens when a worker caches a rotated password?","Chuyện gì xảy ra khi worker giữ mật khẩu đã đổi?"],
      ["A fresh login can fail because the database expects the new value. Refresh the cache and rebuild connections.","Lần đăng nhập mới có thể thất bại vì cơ sở dữ liệu chờ giá trị mới. Bạn cập nhật bộ nhớ đệm và tạo lại kết nối."]],
    [["Can a Pod creator indirectly read secrets?","Người tạo Pod có thể đọc bí mật gián tiếp không?"],
      ["Yes. A Pod may be able to mount a Secret in its namespace, so review creation rights alongside direct reads.","Có. Pod có thể gắn Secret trong namespace của nó nên bạn rà quyền tạo cùng quyền đọc trực tiếp."]],
    [["Why check a lease after expiry?","Vì sao kiểm tra lease sau khi hết hạn?"],
      ["Revocation depends on successful database cleanup. A failed operation deserves an alert and follow-up.","Thu hồi phụ thuộc vào việc dọn tài khoản thành công. Thao tác thất bại cần có cảnh báo và xử lý tiếp."]],
  ],
  phongVan: [
    [["How would you choose between SOPS and Vault?","Bạn chọn giữa SOPS và Vault thế nào?"],
      ["“I’d start with the need for individual logins and audit records. If a few people just need encrypted configuration, SOPS is a reasonable fit. For temporary database accounts I’d budget for Vault operations too.”","“Em hỏi trước về nhu cầu tài khoản riêng và nhật ký. Nếu vài người chỉ cần cấu hình mã hoá thì SOPS hợp lý. Nếu cần tài khoản cơ sở dữ liệu tạm, em tính cả công vận hành Vault.”"]],
    [["Would you put a password in an environment variable?","Bạn có đặt mật khẩu trong biến môi trường không?"],
      ["“I’d prefer a mounted file or a direct lookup. That keeps the value out of common environment dumps, and I’d still check who can read the file or the process memory.”","“Em ưu tiên tệp gắn vào hoặc truy vấn trực tiếp. Cách đó tránh đưa giá trị vào bản in môi trường thường gặp, rồi em vẫn kiểm tra ai đọc được tệp hoặc bộ nhớ tiến trình.”"]],
  ],
  tiep: link('cloud-container-security', 'ccs-4-3-kms', "4.3 — Rotation and revocation", "4.3 — Xoay vòng và thu hồi"),
  lien: [
    link("web-security", "sec-7-1-env", "Web Security · Secrets and configuration", "Bảo mật web · Bí mật và cấu hình"),
    link("docker", "dk-6-1-multi-stage", "Docker · Multi-stage builds", "Docker · Dựng ảnh nhiều giai đoạn"),
  ],
});
