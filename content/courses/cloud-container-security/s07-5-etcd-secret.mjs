import { bai, h, p, loi, mau, soDo, chay, link } from "./_chung.mjs";

export const lesson = bai({
  lead: ["LabFlow has just enabled storage encryption. The next morning a restore drill finds that the oldest database Secret still uses the previous storage format. You need to explain how a cluster can accept encrypted writes while retaining old records, then choose how the delivery team should handle secrets in Git.","LabFlow vừa bật mã hoá dữ liệu lưu. Sáng hôm sau, buổi diễn tập phục hồi phát hiện Secret cơ sở dữ liệu cũ nhất vẫn dùng định dạng lưu trước đây. Bạn cần giải thích vì sao cụm nhận bản ghi đã mã hoá mà vẫn giữ dữ liệu cũ, rồi chọn cách để đội triển khai quản lý bí mật trong Git."],
  noiDung: [
    h("Follow one value through the cluster",
      "Theo một giá trị đi qua cụm"),
    p("A developer sends a Secret to the Kubernetes API with values represented in Base64. This encoding makes arbitrary bytes easy to transport in a text document. Anyone with the encoded value can reverse it without a key, so a screenshot of a Secret manifest deserves the same care as a screenshot of the password.",
      "Lập trình viên gửi Secret tới API Kubernetes với giá trị biểu diễn bằng Base64. Cách mã hoá biểu diễn này giúp chuyển các byte bất kỳ trong tài liệu văn bản. Ai có chuỗi ấy đều đổi lại được mà chẳng cần khoá, nên ảnh chụp manifest Secret cần được giữ kỹ như ảnh chụp mật khẩu."),
    p("The API server prepares the object for storage in etcd, the cluster’s key-value database. Without a storage encryption provider, somebody who obtains the underlying records may recover sensitive values. A managed provider may already protect the disk, so ask separately whether Kubernetes encrypts the object before it reaches the database.",
      "API server chuẩn bị đối tượng để lưu vào etcd, cơ sở dữ liệu khoá và giá trị của cụm. Thiếu bộ mã hoá khi lưu, người có bản ghi gốc có thể lấy lại giá trị nhạy cảm. Nhà cung cấp dịch vụ quản lý có thể đã bảo vệ đĩa, nên bạn hỏi riêng Kubernetes có mã hoá đối tượng trước khi gửi tới cơ sở dữ liệu không."),
    soDo("A[Secret submitted] --> B[API server]; B --> C[Encryption provider]; C --> D[Stored record in etcd]; C --> E[External key service]",
      "A[Gửi Secret] --> B[API server]; B --> C[Bộ mã hoá]; C --> D[Bản ghi trong etcd]; C --> E[Dịch vụ khoá bên ngoài]"),
    p("With encryption at rest, the server transforms the value before storage and reverses that transformation when serving an authorized read. A stolen snapshot and an account with permission to read Secrets therefore pose different risks. Encryption helps with the first, while access control and audit logging still matter for the second.",
      "Với mã hoá lúc lưu (encryption at rest), máy chủ biến đổi giá trị trước khi ghi rồi đảo lại khi phục vụ lượt đọc hợp lệ. Bản chụp bị lấy cắp và tài khoản có quyền đọc Secret vì vậy gây hai kiểu rủi ro khác nhau. Mã hoá giúp xử lý trường hợp đầu, còn trường hợp sau vẫn cần kiểm quyền và ghi nhật ký."),
    h("Read a provider list in both directions",
      "Đọc danh sách bộ mã hoá theo hai chiều"),
    p("If LabFlow kept the key next to the database, someone who copied both could read the records. With envelope encryption, the API server uses a data key to protect the payload and a key management service, or KMS, protects that data key with a separate key. The database can keep the encrypted payload and protected key material together while the master key stays outside it.",
      "Nếu LabFlow để khoá ngay bên cạnh cơ sở dữ liệu, người chép được cả hai có thể đọc bản ghi. Với mã hoá phong bì (envelope encryption), API server dùng khoá dữ liệu để bảo vệ nội dung, rồi dịch vụ quản lý khoá (KMS) dùng khoá riêng để bảo vệ khoá dữ liệu ấy. Cơ sở dữ liệu giữ được nội dung đã mã hoá cùng phần khoá đã được bảo vệ, còn khoá chính nằm bên ngoài."),
    mau("yaml", `apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources: ["secrets"]
    providers:
      - kms:
          apiVersion: v2
          name: labflow-kms
          endpoint: unix:///var/run/labflow-kms.sock
      - identity: {}`),
    p("The first two lines describe a local API server configuration, and the resource list limits this example to Secrets. The providers list starts with a KMS integration using the v2 protocol. Its name identifies the provider, and the socket points to a local plugin that must already be installed and able to reach the external service.",
      "Hai dòng đầu mô tả cấu hình cục bộ của API server, còn danh sách tài nguyên giới hạn ví dụ ở Secret. Danh sách bộ xử lý bắt đầu bằng tích hợp KMS theo giao thức v2. Tên dùng để nhận diện bộ xử lý, còn socket trỏ tới phần bổ trợ cục bộ đã được cài và có đường tới dịch vụ bên ngoài."),
    p("The first provider handles new writes. On reads the server needs a provider that understands the stored format, so the identity entry allows older unencrypted records to remain readable during migration. Its presence is a temporary compatibility choice that deserves an owner and a removal criterion.",
      "Bộ đầu tiên xử lý các lần ghi mới. Khi đọc, máy chủ cần bộ xử lý hiểu định dạng đã lưu, nên mục identity giúp đọc được bản ghi cũ chưa mã hoá trong lúc chuyển đổi. Đây là lựa chọn tương thích tạm thời cần có người phụ trách và điều kiện gỡ bỏ."),
    p("Point each API server at this file using <code>--encryption-provider-config</code>. After changing the file, restart each server unless you have enabled <code>--encryption-provider-config-automatic-reload</code>. On a multi-server cluster, first make sure every reader understands the new format before switching any writer to it, or one server may write a Secret the others cannot read.",
      "Bạn dùng <code>--encryption-provider-config</code> để trỏ từng API server tới tệp này. Sửa tệp xong, bạn phải khởi động lại từng máy chủ trừ khi đã bật <code>--encryption-provider-config-automatic-reload</code>. Với cụm nhiều máy chủ, trước hết bạn bảo đảm mọi bên đọc đều hiểu định dạng mới rồi mới chuyển bên ghi, nếu không một máy có thể ghi Secret mà các máy khác chẳng đọc được."),
    loi("The operator reads an old Secret successfully through the API and takes that as proof that migration is complete. Both formats produce the same authorized response, so that test proves readability alone. Inspect storage format through an approved administrative process that reports only the provider and record count.",
      "Người vận hành đọc được Secret cũ qua API nên tưởng đã chuyển đổi xong. Hai định dạng đều cho cùng phản hồi hợp lệ, nên phép thử ấy chỉ chứng minh khả năng đọc. Bạn kiểm định dạng lưu qua quy trình quản trị được duyệt, chỉ báo tên bộ xử lý và số bản ghi."),
    h("A migration has a finish line",
      "Chuyển đổi tới đâu mới xong?"),
    p("Suppose the inventory contains 80 Secrets and the first batch rewrites 20. Even if every new write uses KMS, as many as 60 old records can remain. Rewrite existing objects in controlled batches, track failed updates and reconcile the count against a fresh inventory because the application may create or delete objects during the rollout.",
      "Giả sử danh mục có 80 Secret và đợt đầu ghi lại 20. Dù mọi lần ghi mới đều dùng KMS, vẫn có thể còn tới 60 bản ghi cũ. Bạn ghi lại đối tượng hiện có theo đợt, theo dõi cập nhật lỗi rồi đối chiếu danh mục mới vì ứng dụng có thể tạo hoặc xoá đối tượng trong lúc chuyển đổi."),
    p("The Kubernetes documentation illustrates a full rewrite with the command below. Read it as an example only, not run here, because it touches every Secret in every namespace and carries sensitive data through the pipeline. For LabFlow’s batch of 20, use a reviewed procedure limited to those objects instead of running the full command.",
      "Tài liệu Kubernetes minh hoạ cách ghi lại toàn bộ bằng lệnh dưới đây. Đây là phần đọc hiểu, chưa chạy, vì lệnh tác động tới mọi Secret trong mọi namespace và đưa dữ liệu nhạy cảm qua đường ống. Với đợt 20 bản ghi của LabFlow, bạn dùng quy trình đã duyệt giới hạn ở đúng số ấy."),
    mau("bash", `kubectl get secrets --all-namespaces -o json | kubectl replace -f -`),
    p("The left side reads all namespaces and sends the Secret objects as JSON through the pipe. The right side takes that input and replaces the objects through the API, which makes the active writer store them again under the current provider.",
      "Vế trái đọc mọi namespace rồi chuyển các đối tượng Secret dạng JSON qua đường ống. Vế phải nhận dữ liệu ấy và thay đối tượng qua API, nhờ đó bộ ghi đang hoạt động lưu lại chúng bằng bộ mã hoá hiện tại."),
    p("Before removing a fallback, test reads from every API server and rehearse a restore in an isolated environment. Old snapshots may still depend on the previous configuration and keys. Keep a documented recovery path for the entire backup retention period and protect backup access independently of the live cluster.",
      "Trước khi bỏ phương án đọc dự phòng, bạn thử đọc qua từng API server và diễn tập phục hồi trong môi trường cô lập. Bản chụp cũ có thể vẫn lệ thuộc cấu hình và khoá trước đây. Bạn ghi lại đường phục hồi cho suốt thời hạn giữ bản sao và bảo vệ quyền vào kho sao lưu độc lập với cụm đang chạy."),
    p("An external KMS also creates an availability dependency. A cached read can succeed during a disruption while a new operation fails, so include a fresh write and a subsequent read in the recovery test. If the provider charges for operations or key storage, estimate the cost before provisioning a trial and remove trial resources only after confirming that no retained data depends on them.",
      "KMS bên ngoài còn tạo thêm phụ thuộc về tính sẵn sàng. Lượt đọc từ bộ nhớ đệm có thể thành công khi dịch vụ gián đoạn mà thao tác mới lại lỗi, nên bạn thử cả ghi mới rồi đọc lại khi diễn tập. Nếu nhà cung cấp tính phí thao tác hoặc lưu khoá, bạn ước tính trước khi tạo tài nguyên thử và chỉ dọn khi xác nhận dữ liệu cần giữ không còn phụ thuộc vào đó."),
    h("What belongs in Git?",
      "Thứ gì nên nằm trong Git?"),
    p("LabFlow’s delivery system applies changes from a repository, a practice called GitOps. Putting Base64 values there would make every clone a potential copy of the credentials. One option is to keep the value in a dedicated secret store and commit a reference that tells a controller what to retrieve.",
      "Hệ thống triển khai LabFlow áp thay đổi từ kho mã, cách làm gọi là GitOps. Đưa giá trị Base64 vào đó sẽ khiến mỗi bản sao kho mã có thể chứa thông tin xác thực. Một lựa chọn là giữ giá trị trong kho bí mật riêng rồi đưa vào Git tham chiếu chỉ cho bộ điều khiển biết cần lấy gì."),
    p("External Secrets Operator reconciles such a reference with a Kubernetes Secret. Give the operator access only to the required external entries and check who can change the mapping. A developer allowed to point a broadly privileged operator at another team’s secret could otherwise gain access through the resulting object.",
      "External Secrets Operator đồng bộ tham chiếu ấy thành Secret trong Kubernetes. Bạn chỉ cho bộ điều khiển đọc đúng mục cần thiết bên ngoài rồi kiểm ai sửa được ánh xạ. Nếu được trỏ bộ điều khiển quá nhiều quyền tới bí mật của đội khác, lập trình viên có thể đọc qua đối tượng tạo ra."),
    p("With Sealed Secrets the team commits an encrypted object for the controller to turn into a regular Secret. The default strict scope binds it to the original name and namespace, so renaming it or moving it to a new namespace breaks decryption. The controller adds a key every 30 days, which is why you need periodic backups of the entire key set rather than a single copy from installation day.",
      "Với Sealed Secrets, đội đưa đối tượng đã mã hoá vào Git để bộ điều khiển tạo Secret thông thường. Phạm vi strict mặc định gắn đối tượng với tên và namespace ban đầu, nên đổi tên hoặc chuyển namespace sẽ khiến bộ điều khiển không giải mã được. Cứ 30 ngày bộ điều khiển lại thêm khoá mới, vì vậy bạn cần sao lưu định kỳ toàn bộ khoá thay vì chỉ giữ bản sao ngày cài đặt."),
    p("After the live record is rewritten, the snapshot still needs the old reader. Keep the configuration and keys needed for that snapshot until its retention period ends, and verify a restore in isolation before retiring them.",
      "Sau khi ghi lại bản đang dùng, bản chụp vẫn cần bộ đọc cũ. Bạn giữ cấu hình và khoá cần cho bản chụp tới hết hạn lưu rồi thử phục hồi trong môi trường cô lập trước khi loại bỏ chúng."),
    p("Whichever route you choose, follow the value into the running process. The database client may keep the old credential in memory even after the file changes, so test that it reloads the replacement and that the old credential has been revoked before closing the rotation ticket.",
      "Dù chọn đường nào, bạn cũng theo giá trị tới tận tiến trình đang chạy. Máy khách cơ sở dữ liệu có thể giữ thông tin đăng nhập cũ trong bộ nhớ ngay cả khi tệp đã đổi, nên trước khi đóng phiếu xoay vòng bạn thử xem nó đã nạp bản mới và bản cũ đã bị thu hồi chưa."),
  ],
  may: true, phut: 30,
  viec: [
    ["Run the local inventory check and identify which records would become unreadable if the fallback disappeared. The sample contains format names only.","Bạn chạy phép kiểm danh mục cục bộ rồi tìm bản ghi sẽ không đọc được nếu bỏ bộ dự phòng. Mẫu chỉ chứa tên định dạng."],
    ["Change the first provider to identity and compare the warning with the earlier result. Explain why a successful read cannot reveal the order of writers.","Đổi bộ đầu thành identity rồi so cảnh báo với kết quả trước. Bạn giải thích vì sao lượt đọc thành công không cho biết thứ tự bộ ghi."],
    ["Mark all live records as migrated, then decide whether to retire the old recovery configuration. Write the evidence you would ask for before approving that change.","Đánh dấu đã chuyển đổi mọi bản ghi đang dùng rồi quyết định có bỏ cấu hình phục hồi cũ không. Bạn ghi bằng chứng cần có trước khi duyệt."],
  ],
  giai: [
    chay(`const inventory = JSON.parse(\`{
  "providers":["kms","identity"],
  "live":[{"name":"database","format":"identity"},{"name":"queue","format":"kms"}],
  "snapshots":[{"name":"before-rollout","format":"identity"}]
}\`);
console.log("new writes:", inventory.providers[0]);
if (inventory.providers[0] === "identity") console.log("warning: unprotected writes");
for (const [scope, records] of Object.entries({live: inventory.live, backups: inventory.snapshots})) {
  for (const item of records) {
    if (item.format !== "kms") console.log(scope, item.name, "needs", item.format);
  }
}`,
`new writes: kms
live database needs identity
backups before-rollout needs identity`),
    p("The database record still needs identity, and the snapshot contains the same older format. Moving identity to the front would also make new writes unprotected in this simplified model. The script compares inventory labels and performs no encryption.",
      "Bản ghi cơ sở dữ liệu vẫn cần identity, bản chụp cũng chứa định dạng cũ ấy. Đưa identity lên đầu còn khiến lần ghi mới thiếu bảo vệ trong mô hình giản lược này. Script chỉ so nhãn danh mục và không thực hiện mã hoá."),
    p("After updating the live record, the snapshot warning remains. Keep a way to restore that copy until its retention ends, and record a successful restore with the appropriate configuration before retiring anything it needs.",
      "Sau khi cập nhật bản ghi đang dùng, cảnh báo bản chụp vẫn còn. Bạn giữ đường phục hồi bản sao cho tới hết hạn lưu và ghi nhận lần phục hồi thành công với cấu hình phù hợp trước khi bỏ thành phần nó cần."),
  ],
  tuKiem: [
    [["What does Base64 protect?","Base64 bảo vệ được gì?"],["It provides a text representation of bytes. Anyone who obtains the representation can decode it without a secret key.","Nó biểu diễn byte dưới dạng văn bản. Ai có chuỗi biểu diễn đều đổi lại được mà chẳng cần khoá bí mật."]],
    [["Why keep identity during migration?","Vì sao giữ identity lúc chuyển đổi?"],["It allows older plaintext records to remain readable. Remove it from the live configuration only after verifying that those records have been converted.","Nó cho phép đọc bản ghi cũ chưa mã hoá. Bạn chỉ gỡ khỏi cấu hình đang dùng khi đã xác minh các bản ghi ấy được chuyển đổi."]],
    [["Does a sealed manifest protect the final object in etcd?","Manifest niêm phong có bảo vệ đối tượng cuối trong etcd không?"],["The controller creates a normal Kubernetes Secret. Its storage protection depends on the cluster’s encryption configuration.","Bộ điều khiển tạo Secret Kubernetes thông thường. Việc bảo vệ khi lưu phụ thuộc cấu hình mã hoá của cụm."]],
    [["Who can still read an encrypted Secret?","Ai vẫn đọc được Secret đã mã hoá?"],["An authorized API client can receive the restored value. That is why the access review and audit policy remain necessary.","Khách API được cấp quyền có thể nhận giá trị đã khôi phục. Vì vậy việc rà quyền và chính sách kiểm toán vẫn cần thiết."]],
  ],
  phongVan: [
    [["How do you prove the migration is done?","Bạn chứng minh đã chuyển đổi xong thế nào?"],["“I compare the inventory with the storage formats and investigate any old records. Then I test every API server and a restore, since a healthy live cluster says little about an old snapshot.”","“Em đối chiếu danh mục với định dạng lưu rồi điều tra bản ghi cũ còn sót. Sau đó em thử từng API server và phục hồi bản sao vì cụm chạy tốt chưa nói được mấy về bản chụp cũ.”"]],
    [["Which GitOps approach would you choose?","Bạn chọn cách GitOps nào?"],["“If the team already rotates credentials in a central store, I would start with references and narrow operator access. If it needs sealed files in Git, I would first agree on who protects and recovers the controller key.”","“Nếu đội đã xoay thông tin xác thực trong kho tập trung, em dùng tham chiếu và thu hẹp quyền bộ điều khiển. Nếu cần tệp niêm phong trong Git, em thống nhất trước ai giữ và phục hồi khoá của bộ điều khiển.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-8-1-pod-security", "8.1 — Pod Security Admission: privileged, baseline, restricted", "8.1 — Pod Security Admission: privileged, baseline, restricted"),
  lien: [
    link("kubernetes-admin-cka", "cka-5-5-audit-ma-hoa", "Audit and encryption in cluster administration", "Audit và mã hoá khi quản trị cụm"),
    link("kubernetes", "k8s-4-2-secret", "Secret representation", "Cách biểu diễn Secret"),
  ],
});
