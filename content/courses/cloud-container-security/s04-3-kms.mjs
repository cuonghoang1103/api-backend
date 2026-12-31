import { bai, h, p, loi, mau, chay, soDo, link } from './_chung.mjs';

export const hamBai = bai({
  lead: ["LabFlow exports a 500 MB archive for each customer. An engineer proposes storing one encryption key on the worker, but the operations team wants to know who can open yesterday’s exports after that worker is replaced. You’ll design the storage format, divide permissions and read the evidence left by a decryption request.","LabFlow xuất tệp 500 MB cho mỗi khách hàng. Một kỹ sư đề xuất lưu một khoá mã hoá trên worker, nhưng đội vận hành muốn biết ai mở được bản xuất hôm qua sau khi thay worker. Bạn sẽ thiết kế định dạng lưu, chia quyền và đọc dấu vết của yêu cầu giải mã."],
  noiDung: [
    h("Which key stays inside the service?",
      "Khoá nào ở lại trong dịch vụ?"),
    p("A key management service, or KMS, performs cryptographic operations for authorized callers. For an ordinary symmetric key generated inside AWS KMS, the underlying key material stays inside the service’s protected hardware. The worker sends requests over TLS and receives results without learning that key. A hardware security module, or HSM, provides the protected environment for the operation.",
      "Dịch vụ quản lý khoá (KMS) thực hiện phép mật mã cho bên gọi có quyền. Với khoá đối xứng thông thường sinh trong AWS KMS, vật liệu khoá nằm trong phần cứng được bảo vệ của dịch vụ. Worker gửi yêu cầu qua TLS và nhận kết quả mà không biết khoá đó. Mô-đun bảo mật phần cứng (HSM) cung cấp môi trường bảo vệ cho phép toán."),
    p("AWS distinguishes keys owned by a service, keys managed by AWS for your account and customer managed keys. The last option lets the LabFlow team choose its own access policy and control the key lifecycle. That control also means a mistaken change can prevent every worker from opening its archives.",
      "AWS phân biệt khoá do dịch vụ sở hữu, khoá AWS quản lý cho tài khoản của bạn và khoá do khách hàng quản lý. Lựa chọn cuối cho phép đội LabFlow tự chọn chính sách truy cập và kiểm soát vòng đời khoá. Quyền đó cũng khiến một thay đổi nhầm có thể làm mọi worker mất khả năng mở tệp."),
    h("A small envelope for a large archive",
      "Phong bì nhỏ cho tệp lớn"),
    p("The direct AWS KMS Encrypt operation with a symmetric key accepts at most 4 KiB of plaintext. Even if it accepted the entire export, transferring hundreds of megabytes for every operation would be expensive. Instead the application requests a small data encryption key, or DEK, and uses it locally to encrypt the archive.",
      "Thao tác Encrypt trực tiếp của AWS KMS với khoá đối xứng nhận tối đa 4 KiB bản rõ. Kể cả khi nhận cả tệp xuất, chuyển hàng trăm megabyte cho mỗi lần xử lý cũng tốn kém. Vì vậy ứng dụng xin khoá mã hoá dữ liệu nhỏ (DEK) rồi dùng nó mã hoá tệp ngay tại máy."),
    p("In <strong>envelope encryption</strong>, the key inside KMS serves as the key encryption key, or KEK. The GenerateDataKey request names that key and asks for a data key. The response contains a plaintext copy for immediate use and a wrapped copy that can travel with the encrypted file.",
      "Trong <strong>mã hoá phong bì</strong> (envelope encryption), khoá nằm trong KMS đóng vai trò khoá bọc (KEK). Yêu cầu GenerateDataKey chỉ định khoá đó và xin khoá dữ liệu. Phản hồi chứa bản rõ để dùng ngay và bản đã bọc có thể đi cùng tệp mã hoá."),
    soDo("A[GenerateDataKey] --> B[Plaintext DEK in memory]\n  A --> C[Wrapped DEK]\n  B --> D[Encrypted archive]\n  C --> E[Stored envelope]\n  D --> E",
      "A[GenerateDataKey] --> B[DEK bản rõ trong RAM]\n  A --> C[DEK đã bọc]\n  B --> D[Tệp đã mã hoá]\n  C --> E[Phong bì lưu trữ]\n  D --> E"),
    p("For the small example below, AES-256-GCM uses a fresh 12-byte initialization vector, or IV, and produces a 16-byte authentication tag. The IV need not be secret, but repeating it under the same key breaks the security assumptions of GCM. The reader must verify the tag before accepting any plaintext, even if the first bytes look like a valid file.",
      "Trong ví dụ nhỏ bên dưới, AES-256-GCM dùng giá trị khởi tạo (IV) mới dài 12 byte và tạo thẻ xác thực dài 16 byte. IV có thể công khai nhưng lặp lại với cùng khoá sẽ phá điều kiện an toàn của GCM. Bên đọc phải xác minh thẻ trước khi chấp nhận bản rõ, kể cả khi vài byte đầu trông giống tệp hợp lệ."),
    p("A production reader should use a vetted streaming format for large files. It keeps the wrapped key and the information required to authenticate the ciphertext, then asks KMS to decrypt the wrapped key under the expected key identifier. Clear plaintext key buffers promptly and avoid logging them or writing them to disk.",
      "Trình đọc production nên dùng định dạng xử lý theo luồng đã được kiểm chứng cho tệp lớn. Nó giữ khoá đã bọc cùng thông tin cần để xác thực bản mã, rồi yêu cầu KMS mở khoá bọc với mã khoá dự kiến. Bạn xoá sớm bộ đệm khoá bản rõ và tránh ghi ra log hoặc đĩa."),
    h("Which customer may open the file?",
      "Khách hàng nào được mở tệp?"),
    p("An encryption context is a set of public labels attached to a cryptographic operation. For symmetric AWS KMS operations these labels act as additional authenticated data, or AAD. The reader must supply the same pairs when unwrapping the data key, and the application can also bind the local ciphertext to the expected customer.",
      "Ngữ cảnh mã hoá (encryption context) là tập nhãn công khai gắn với phép mật mã. Với thao tác đối xứng của AWS KMS, các nhãn này đóng vai trò dữ liệu xác thực bổ sung (AAD). Bên đọc phải gửi đúng các cặp nhãn khi mở khoá dữ liệu, còn ứng dụng có thể ràng buộc bản mã cục bộ với khách hàng dự kiến."),
    loi("A developer copies the customer label from the envelope because it is convenient. If an entire envelope is misplaced, its own label still matches and the wrong customer could receive the file. Authorize the request first and derive the expected label from the trusted account record.",
      "Lập trình viên chép nhãn khách hàng từ phong bì vì tiện. Nếu cả phong bì bị đặt nhầm, nhãn đi cùng nó vẫn khớp và khách khác có thể nhận tệp. Bạn kiểm quyền yêu cầu trước rồi lấy nhãn dự kiến từ hồ sơ tài khoản đáng tin."),
    h("Who can change the rules?",
      "Ai được đổi luật?"),
    p("An AWS key policy controls access to a specific key. In the same account it can grant access directly or enable delegation through IAM. Here are two statements from a policy template, with placeholders for role identifiers and a separate recovery arrangement assumed.",
      "Chính sách khoá AWS (key policy) kiểm soát truy cập một khoá cụ thể. Trong cùng tài khoản, nó có thể cấp quyền trực tiếp hoặc cho phép uỷ quyền qua IAM. Dưới đây là hai điều khoản trong mẫu chính sách, dùng chỗ giữ chỗ cho mã vai trò và giả định đã có cơ chế khôi phục riêng."),
    mau("json", "{\n  \"Statement\": [\n    {\"Effect\":\"Allow\",\"Principal\":{\"AWS\":\"<admin-role-arn>\"},\n     \"Action\":[\"kms:DescribeKey\",\"kms:PutKeyPolicy\"],\"Resource\":\"*\"},\n    {\"Effect\":\"Allow\",\"Principal\":{\"AWS\":\"<worker-role-arn>\"},\n     \"Action\":[\"kms:GenerateDataKey\",\"kms:Decrypt\"],\"Resource\":\"*\",\n     \"Condition\":{\"StringEquals\":{\"kms:EncryptionContext:purpose\":\"export\"}}}\n  ]\n}"),
    p("Each Allow names a principal and its actions. The asterisk in Resource refers to the key carrying this policy. The administrator can inspect and update policy, while the worker can request and unwrap data keys only with the specified purpose. A policy editor could grant itself more access, so review changes and alert on them.",
      "Mỗi Allow nêu chủ thể và hành động. Dấu sao trong Resource chỉ khoá mang chính sách này. Quản trị viên được xem và sửa chính sách, còn worker chỉ được xin và mở khoá dữ liệu với đúng mục đích đã nêu. Người sửa chính sách có thể tự cấp thêm quyền nên bạn duyệt thay đổi và đặt cảnh báo."),
    p("Suppose the worker finds a policy example written for a storage service and adds a condition called <code>kms:ViaService</code>. The intention is to allow requests that reach KMS through an approved service such as S3. LabFlow calls KMS directly, so that condition would prevent this particular statement from authorizing the request. The team needs to trace the actual caller before copying policy from another workload.",
      "Giả sử worker lấy mẫu chính sách dành cho dịch vụ lưu trữ và thêm điều kiện <code>kms:ViaService</code>. Mục đích là cho phép yêu cầu đến KMS qua dịch vụ đã duyệt như S3. LabFlow gọi KMS trực tiếp nên điều kiện này khiến điều khoản đó không cấp quyền cho yêu cầu. Đội cần lần theo bên gọi thực tế trước khi chép chính sách từ ứng dụng khác."),
    p("One way to test the separation is to draw a matrix of actions and roles. The worker needs to create a data key for a new export and decrypt a wrapped key for an existing one. The administrator needs to inspect the key and propose policy changes, while a reviewer should be able to inspect the history of those changes. Check each role against every action, including the actions that ought to be denied.",
      "Một cách kiểm tra việc tách quyền là lập bảng hành động và vai trò. Worker cần tạo khoá dữ liệu cho bản xuất mới và giải mã khoá bọc của bản cũ. Quản trị viên cần xem khoá và đề xuất đổi chính sách, còn người duyệt cần xem lịch sử thay đổi. Bạn đối chiếu từng vai trò với từng hành động, kể cả hành động cần bị từ chối."),
    p("The difference matters when an engineer sees an access error at midnight. Granting the worker broad administrative access might clear the immediate error while giving it the power to disable the very key that protects all the archives. Start with the denied operation and its context, then correct the narrowest rule that explains the failure.",
      "Sự khác biệt này quan trọng khi kỹ sư gặp lỗi truy cập lúc nửa đêm. Cấp quyền quản trị rộng cho worker có thể giải quyết lỗi tức thời nhưng lại cho nó quyền vô hiệu hoá chính khoá bảo vệ mọi tệp. Bạn bắt đầu từ thao tác bị từ chối và ngữ cảnh của nó rồi sửa luật hẹp nhất giải thích được lỗi."),
    p("CloudTrail records KMS API activity when the relevant events are collected. Review the caller, key, time and context on a Decrypt event, keeping sensitive values out of those labels. A cached data key allows local reads without new KMS events, so log application access separately.",
      "CloudTrail ghi hoạt động API của KMS khi thu các sự kiện tương ứng. Bạn xem bên gọi, khoá, thời gian và ngữ cảnh trong sự kiện Decrypt, đồng thời tránh đưa giá trị nhạy cảm vào nhãn. Khoá dữ liệu lưu đệm cho phép đọc cục bộ mà không phát sinh sự kiện KMS mới nên cần ghi riêng lượt đọc của ứng dụng."),
    p("Rotation of supported KMS keys preserves earlier material for decryption. Disabling a key or scheduling deletion can interrupt access, which makes recovery drills as important as reviewing permissions. The LastPass backup incident illustrates why a stolen storage credential matters even when some of the copied material is encrypted.",
      "Xoay vòng khoá KMS được hỗ trợ vẫn giữ vật liệu cũ để giải mã. Vô hiệu hoá hoặc lên lịch xoá khoá có thể làm gián đoạn truy cập nên diễn tập khôi phục cũng quan trọng như rà quyền. Sự cố sao lưu LastPass cho thấy vì sao thông tin truy cập kho bị đánh cắp vẫn đáng lo dù một phần dữ liệu đã mã hoá."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Save <code>envelope.js</code> and run <code>node envelope.js</code> locally. The script reads a JSON record and uses a throwaway local key to model the service boundary.","Lưu <code>envelope.js</code> rồi chạy <code>node envelope.js</code> tại máy. Script đọc bản ghi JSON và dùng khoá tạm cục bộ để mô phỏng ranh giới dịch vụ."],
    ["Trace both calls to seal and predict what happens when the reader supplies a different tenant. Change the test label to match and repeat.","Bạn lần theo hai lần gọi seal và đoán kết quả khi bên đọc gửi mã khách khác. Đổi nhãn thử thành giá trị khớp rồi chạy lại."],
    ["Draft three alerts for changes that could lock the team out. Explain which role should be allowed to respond.","Soạn ba cảnh báo cho thay đổi có thể khiến cả đội mất quyền truy cập. Bạn giải thích vai trò nào được phép xử lý."],
  ],
  giai: [
    chay(`const crypto = require("node:crypto");
const record = JSON.parse('{"tenant":"42","data":"sample export"}');
const kek = crypto.randomBytes(32);
const dek = crypto.randomBytes(32);

function seal(key, data, label) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(label));
  const bytes = Buffer.concat([cipher.update(data), cipher.final()]);
  return { iv, bytes, tag: cipher.getAuthTag() };
}

function open(key, box, label) {
  const cipher = crypto.createDecipheriv("aes-256-gcm", key, box.iv);
  cipher.setAAD(Buffer.from(label));
  cipher.setAuthTag(box.tag);
  return Buffer.concat([cipher.update(box.bytes), cipher.final()]);
}

const wrapped = seal(kek, dek, record.tenant);
const archive = seal(dek, record.data, record.tenant);
dek.fill(0);
for (const tenant of ["42", "99"]) {
  let key;
  try {
    key = open(kek, wrapped, tenant);
    console.log(tenant, open(key, archive, tenant).toString());
  } catch {
    console.log(tenant, "rejected");
  } finally {
    key?.fill(0);
  }
}
kek.fill(0);`,
      `42 sample export
99 rejected`),
    p("The helper that seals a buffer chooses a new IV, binds the label and collects the authentication tag. The open function supplies the same label and stored tag before finalizing the operation. The caller clears the data key after writing and clears the recovered key in a finally block, which also runs when an operation throws.", "Hàm niêm phong bộ đệm chọn IV mới, gắn nhãn và lấy thẻ xác thực. Hàm mở đưa cùng nhãn và thẻ đã lưu vào trước khi hoàn tất thao tác. Bên gọi xoá khoá dữ liệu sau khi ghi và xoá khoá vừa mở trong khối finally, khối này vẫn chạy khi thao tác phát sinh lỗi."),
    p("The correct context opens both layers. The second request fails authentication at the wrapped key, so the reader never gets to the archive. Random keys and IVs change on every run, while the printed decisions stay the same.", "Ngữ cảnh đúng mở được cả hai lớp. Yêu cầu thứ hai thất bại khi xác thực khoá đã bọc nên bên đọc chưa chạm tới tệp. Khoá và IV ngẫu nhiên thay đổi mỗi lần chạy, còn quyết định in ra vẫn giống nhau."),
    p("Alert on <code>PutKeyPolicy</code>, <code>DisableKey</code> and <code>ScheduleKeyDeletion</code>. Give the recovery team a separately reviewed path to restore access, and verify the key state after cancelling a pending deletion.", "Bạn cảnh báo khi có <code>PutKeyPolicy</code>, <code>DisableKey</code> và <code>ScheduleKeyDeletion</code>. Đội khôi phục cần đường cấp quyền riêng đã duyệt và phải kiểm trạng thái khoá sau khi huỷ lịch xoá."),
  ],
  tuKiem: [
    [["Why store the wrapped key beside the file?","Vì sao lưu khoá đã bọc cạnh tệp?"],
      ["The reader needs it to recover the data key. Opening it still requires the wrapping key and authorization.","Bên đọc cần nó để lấy lại khoá dữ liệu. Việc mở vẫn cần khoá bọc và quyền hợp lệ."]],
    [["Can the context include a password?","Ngữ cảnh có được chứa mật khẩu không?"],
      ["No. Context labels can appear in audit logs, so use public identifiers.","Không. Nhãn ngữ cảnh có thể xuất hiện trong log kiểm toán nên bạn dùng mã định danh công khai."]],
    [["Does an IAM grant always suffice?","Cấp quyền IAM luôn đủ sao?"],
      ["No. The key policy must support the access path and an explicit denial can still block it.","Không. Chính sách khoá phải cho phép đường truy cập và lệnh từ chối rõ ràng vẫn có thể chặn."]],
    [["Does rotation erase old archives?","Xoay vòng có xoá tệp cũ không?"],
      ["No. Supported KMS rotation retains older material so existing wrapped keys can still be decrypted.","Không. Xoay vòng KMS được hỗ trợ giữ vật liệu cũ để vẫn giải mã được khoá đã bọc."]],
  ],
  phongVan: [
    [["How would you explain the two keys?","Bạn giải thích hai khoá thế nào?"],
      ["“I’d use a fresh data key for the export and ask KMS to wrap it. The worker handles the bulk encryption locally, and the service controls who can recover the small key.”","“Em dùng khoá dữ liệu mới cho bản xuất rồi nhờ KMS bọc nó. Worker mã hoá phần lớn dữ liệu tại máy, còn dịch vụ kiểm soát ai lấy lại được khoá nhỏ.”"]],
    [["What would you investigate after a surge in decryptions?","Bạn điều tra gì khi lượt giải mã tăng vọt?"],
      ["“I’d compare the calling roles and contexts with scheduled exports. Then I’d check application reads, because one key request can support several reads when caching is enabled.”","“Em so vai trò gọi và ngữ cảnh với lịch xuất. Sau đó em kiểm lượt đọc của ứng dụng vì một yêu cầu khoá có thể phục vụ nhiều lượt đọc khi có bộ nhớ đệm.”"]],
  ],
  tiep: link('cloud-container-security', 'ccs-4-4-xoay-vong', "4.4 — Small and safe images", "4.4 — Image nhỏ và an toàn"),
  lien: [
    link("cloud-container-security", "ccs-3-3-ma-hoa", "Encryption at rest and in transit", "Mã hoá lúc lưu và lúc truyền"),
    link("cloud-container-security", "ccs-2-2-chinh-sach", "IAM policy conditions", "Điều kiện trong chính sách IAM"),
    link("cloud-container-security", "ccs-1-4-nhat-ky-cloud", "Cloud audit logs", "Nhật ký kiểm toán cloud"),
  ],
});
