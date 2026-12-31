import { bai, h, p, loi, mau, chay, soDo, link } from './_chung.mjs';
export const hamBai = bai({
  lead: ["LabFlow has one server, six developers and a database password that somebody has to deliver whenever a worker moves. A second team is moving the same application to AWS and wants every worker to have a separate login. You’ll choose where to keep each credential, trace how the application receives it and check who can read it on the way.","LabFlow có một máy chủ, sáu lập trình viên và một mật khẩu cơ sở dữ liệu cần chuyển mỗi khi đổi máy chạy worker. Đội thứ hai đang chuyển cùng ứng dụng lên AWS và muốn mỗi worker có tài khoản riêng. Bạn sẽ chọn nơi lưu từng thông tin xác thực, lần theo đường ứng dụng nhận nó và kiểm tra ai đọc được trên đường đi."],
  noiDung: [
    h("How much infrastructure does the team need?",
      "Đội cần vận hành thêm bao nhiêu hạ tầng?"),
    p("A secrets manager answers two questions that a shared file leaves open. Who can retrieve a value now, and who actually retrieved it yesterday? A managed service can answer both when access is restricted to individual identities and audit records are collected. A file encrypted for a team can answer the first question, but reading a local copy may leave no central record.",
      "Kho bí mật trả lời hai câu mà tệp dùng chung bỏ ngỏ. Ai được lấy giá trị ngay bây giờ và hôm qua ai thực sự đã lấy? Dịch vụ có quản lý trả lời được cả hai khi quyền gắn với từng danh tính và có thu nhật ký kiểm toán. Tệp mã hoá cho cả đội trả lời được câu đầu, nhưng đọc bản sao cục bộ có thể chẳng để lại dấu vết tập trung."),
    p("Six developers can share an encrypted configuration file without running another server. SOPS encrypts the values and uses the public age keys of the intended recipients to protect the data key. A developer can prepare a file for the LabFlow server using its public key, while only a holder of a matching private key can open that copy. If the team loses its last private key, a backup of the encrypted file alone will do little good.",
      "Sáu lập trình viên có thể chia sẻ tệp cấu hình mã hoá mà không cần chạy thêm máy chủ. SOPS mã hoá các giá trị rồi dùng khoá công khai age của người nhận để bảo vệ khoá dữ liệu. Lập trình viên dùng khoá công khai của máy chủ LabFlow để chuẩn bị tệp, còn người có khoá riêng tương ứng mới mở được bản đó. Nếu đội mất khoá riêng cuối cùng thì chỉ sao lưu bản mã cũng khó cứu được dữ liệu."),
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
    p("Suppose Vault grants the worker a one-hour lifetime, or TTL. The worker asks for more time before expiry, but the requested increment is only a suggestion, so it schedules its next renewal from the duration Vault actually returns. Once the lease reaches the role’s <code>max_ttl</code>, the worker must obtain a new login and replace its connections.",
      "Giả sử Vault cấp cho worker thời gian sống (TTL) một giờ. Worker xin thêm thời gian trước khi hết hạn, nhưng số phút xin thêm chỉ là đề nghị nên nó phải tính lần gia hạn tiếp theo từ thời hạn Vault thực sự trả về. Khi chạm trần <code>max_ttl</code> của vai trò, worker phải xin tài khoản mới rồi thay các kết nối."),

    p("What happens to a report already running when the lease expires? Vault’s default PostgreSQL revocation withdraws privileges and attempts <code>DROP ROLE</code>, without a step to terminate open sessions. If LabFlow needs an immediate disconnect, the team must configure its own revocation statements and test them with a session that is still open.",
      "Nếu đang chạy báo cáo mà lease hết hạn thì sao? Khi thu hồi tài khoản PostgreSQL, mặc định Vault rút quyền rồi thử <code>DROP ROLE</code> mà không có bước ngắt phiên đang mở. Nếu LabFlow cần ngắt ngay, đội phải tự khai câu lệnh thu hồi rồi thử với một phiên vẫn đang kết nối."),
    p("Running Vault also means planning for a sealed server that cannot issue fresh credentials until it is unsealed. A team may arrange for key shares or an automated unseal service and rehearse recovery. That operating burden matters on a single server where the same person already maintains the database and backups.",
      "Vận hành Vault còn đòi hỏi chuẩn bị cho lúc máy chủ bị niêm phong và chưa thể cấp thông tin mới cho đến khi mở niêm phong. Đội có thể dùng các phần khoá hoặc dịch vụ mở tự động rồi diễn tập khôi phục. Công việc này đáng cân nhắc khi một người đã phải lo cả cơ sở dữ liệu và sao lưu trên một máy."),
    p("Imagine that a worker fails at minute 50 and the replacement starts on another machine. The replacement should request its own login, because the first lease belongs to the original worker. An operator can now revoke that lease without waiting for the replacement to finish its tasks. The database audit trail can distinguish the two logins even though both workers performed the same job.",
      "Giả sử worker hỏng ở phút 50 và máy khác khởi động worker thay thế. Worker mới nên xin tài khoản riêng vì lease đầu thuộc worker cũ. Người vận hành có thể thu hồi lease đó mà không cần chờ worker mới làm xong. Nhật ký cơ sở dữ liệu phân biệt được hai tài khoản dù cả hai làm cùng công việc."),
    p("For a team that wants to operate its own service, OpenBao is an open-source fork of Vault under MPL-2.0. The choice still leaves LabFlow responsible for recovery. If the service is sealed when a worker’s lease runs out, the worker needs a plan for delaying that report until it can get another login.",
      "Nếu muốn tự vận hành kho, đội có thể xem OpenBao, nhánh mã nguồn mở của Vault theo giấy phép MPL-2.0. Dù chọn bên nào, LabFlow vẫn phải lo khôi phục dịch vụ. Nếu kho bị niêm phong đúng lúc lease hết hạn, worker cần biết cách hoãn báo cáo đến khi xin được tài khoản khác."),
    h("The last step into the container",
      "Chặng cuối vào container"),
    p("On the single server the team can deliver the password as a file. Read the Compose example from the worker’s point of view and look for the line that gives it permission to read the file. A second service in the same project should get no access unless its own configuration asks for it.",
      "Trên máy chủ đơn, đội có thể chuyển mật khẩu dưới dạng tệp. Bạn đọc ví dụ Compose từ phía worker để tìm dòng cấp quyền đọc tệp. Dịch vụ thứ hai trong cùng dự án sẽ không được nhận nếu cấu hình riêng của nó không xin quyền."),
    mau("yaml", "services:\n  worker:\n    image: labflow-worker\n    secrets: [db_password]\n    environment:\n      DB_PASSWORD_FILE: /run/secrets/db_password\nsecrets:\n  db_password:\n    file: ./private/db.txt"),
    p("Under <code>services</code>, <code>worker</code> selects the LabFlow image and asks for <code>db_password</code>. The environment entry tells the application where to find it, so LabFlow must implement the <code>_FILE</code> convention by reading that path. At the bottom, the top-level <code>secrets</code> block connects the name to the host file <code>./private/db.txt</code>.",
      "Trong <code>services</code>, mục <code>worker</code> chọn image LabFlow rồi xin <code>db_password</code>. Biến môi trường chỉ đường tới tệp nên LabFlow phải tự hỗ trợ quy ước <code>_FILE</code> bằng cách đọc đường dẫn đó. Cuối mẫu, khối <code>secrets</code> cấp cao nhất nối tên bí mật với tệp <code>./private/db.txt</code> trên máy chủ."),
    p("Compose uses a read-only bind mount for a secret sourced from a file and silently ignores <code>uid</code>, <code>gid</code> and <code>mode</code> for that source. If the worker gets a permission error, adjust ownership and access on the source file itself. Swarm delivers secrets differently, mounting them in memory for Linux tasks.",
      "Compose dùng bind mount chỉ đọc cho bí mật lấy từ tệp và lặng lẽ bỏ qua <code>uid</code>, <code>gid</code>, <code>mode</code> với nguồn này. Nếu worker báo lỗi quyền, bạn chỉnh chủ sở hữu và quyền truy cập ngay trên tệp nguồn. Swarm phân phối theo cách khác, gắn bí mật trong bộ nhớ cho tác vụ Linux."),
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
    p("The report service only reads finished files, so it has no reason to receive the database password. The worker needs the path to its mounted file, and the renewal planned for minute 65 comes five minutes after expiry. Moving it to minute 45 gives the worker fifteen minutes for a retry, assuming Vault granted the full hour.",
      "Dịch vụ báo cáo chỉ đọc tệp đã hoàn thành nên không cần nhận mật khẩu cơ sở dữ liệu. Worker cần đường dẫn tới tệp được gắn, còn lần gia hạn dự kiến ở phút 65 đã muộn năm phút. Chuyển sang phút 45 cho worker mười lăm phút thử lại nếu Vault cấp đủ một giờ."),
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
      ["The default PostgreSQL cleanup does not terminate open sessions. Verify the result of revocation and check for sessions that still need to be closed.","Quy trình dọn PostgreSQL mặc định không ngắt phiên đang mở. Bạn kiểm kết quả thu hồi và tìm phiên còn cần đóng."]],
  ],
  phongVan: [
    [["How would you choose between SOPS and Vault?","Bạn chọn giữa SOPS và Vault thế nào?"],
      ["“I’d start with the need for individual logins and audit records. If a few people just need encrypted configuration, SOPS is a reasonable fit. For temporary database accounts I’d budget for Vault operations too.”","“Em hỏi trước về nhu cầu tài khoản riêng và nhật ký. Nếu vài người chỉ cần cấu hình mã hoá thì SOPS hợp lý. Nếu cần tài khoản cơ sở dữ liệu tạm, em tính cả công vận hành Vault.”"]],
    [["Would you put a password in an environment variable?","Bạn có đặt mật khẩu trong biến môi trường không?"],
      ["“I’d prefer a mounted file or a direct lookup. That keeps the value out of common environment dumps, and I’d still check who can read the file or the process memory.”","“Em ưu tiên tệp gắn vào hoặc truy vấn trực tiếp. Cách đó tránh đưa giá trị vào bản in môi trường thường gặp, rồi em vẫn kiểm tra ai đọc được tệp hoặc bộ nhớ tiến trình.”"]],
  ],
  tiep: link('cloud-container-security', 'ccs-4-3-kms', "4.3 — KMS and envelope encryption", "4.3 — KMS và mã hoá phong bì"),
  lien: [
    link("web-security", "sec-7-1-env", "Web Security · Secrets and configuration", "Bảo mật web · Bí mật và cấu hình"),
    link("docker", "dk-6-1-multi-stage", "Docker · Multi-stage builds", "Docker · Dựng ảnh nhiều giai đoạn"),
  ],
});
