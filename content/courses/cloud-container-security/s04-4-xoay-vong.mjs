import { bai, h, p, loi, mau, chay, soDo, link } from './_chung.mjs';

export const hamBai = bai({
  lead: ["A teammate reports that a LabFlow storage credential appeared in a shared message. The message is gone, but the upload service is still using that credential and nobody knows who saw it. You’ll rehearse the first twenty minutes of the response and design a separate routine for changing database passwords without interrupting normal work.","Đồng đội báo thông tin truy cập kho LabFlow xuất hiện trong tin nhắn chung. Tin đã bị xoá nhưng dịch vụ tải lên vẫn dùng thông tin đó và chưa ai biết ai đã xem. Bạn sẽ diễn tập hai mươi phút đầu xử lý và thiết kế quy trình riêng để đổi mật khẩu cơ sở dữ liệu định kỳ mà vẫn phục vụ bình thường."],
  noiDung: [
    h("The first decision belongs to the on-call engineer",
      "Quyết định đầu tiên của người trực"),
    p("A leaked credential is like a lost office key. Reviewing camera footage might tell you who picked it up, but it leaves the door open while you watch. <strong>Revocation</strong> means ending the credential’s authority at the issuing service, and that is the first step even if the leak lasted a minute.",
      "Thông tin xác thực bị lộ giống chìa khoá văn phòng bị mất. Xem camera có thể cho biết ai nhặt được nhưng cửa vẫn mở trong lúc bạn xem. <strong>Thu hồi</strong> (revocation) là chấm dứt quyền của thông tin xác thực tại nơi cấp và đó là bước đầu ngay cả khi chỉ lộ một phút."),
    p("For a long-lived IAM access key, an operator can deactivate the key and retain its identifier for investigation. Temporary sessions issued earlier need separate attention because they can remain valid after the original credential is disabled. Check the identity provider’s session revocation controls and verify that the old access path now fails.",
      "Với khoá truy cập IAM dài hạn, người vận hành có thể vô hiệu hoá khoá và giữ mã định danh để điều tra. Phiên tạm cấp trước đó cần xử lý riêng vì có thể vẫn hợp lệ sau khi khoá gốc bị vô hiệu hoá. Bạn kiểm tra cơ chế thu hồi phiên của bên cấp danh tính và xác nhận đường truy cập cũ đã bị từ chối."),
    soDo("A[Revoke] --> B[Restore service]\n  A --> C[Review evidence]\n  B --> D[Verify recovery]\n  C --> D",
      "A[Thu hồi] --> B[Khôi phục dịch vụ]\n  A --> C[Rà bằng chứng]\n  B --> D[Xác nhận phục hồi]\n  C --> D"),
    p("Issue a replacement with the smallest useful scope and update the secret store. Restart or refresh consumers that cache the old value, then verify an ordinary operation through the application. Preserve the evidence, clean up the exposed copy and add a preventive check to the process that published it.",
      "Bạn cấp thông tin mới với phạm vi nhỏ nhất đủ dùng và cập nhật kho bí mật. Khởi động lại hoặc làm mới các ứng dụng giữ giá trị cũ rồi kiểm tra một thao tác bình thường qua ứng dụng. Giữ bằng chứng, dọn bản sao bị lộ và thêm phép kiểm phòng ngừa vào quy trình đã công bố nó."),
    h("What happened during the exposure window?",
      "Chuyện gì xảy ra trong cửa sổ phơi nhiễm?"),
    p("The <strong>exposure window</strong> runs from the earliest plausible leak to effective revocation. Record both times in the same time zone and include a margin when searching. A delayed audit event can arrive after the first review, so repeat the search and distinguish the time of the activity from the time it reached the logging system.",
      "<strong>Cửa sổ phơi nhiễm</strong> (exposure window) kéo dài từ thời điểm sớm nhất có thể lộ tới lúc thu hồi có hiệu lực. Bạn ghi hai mốc cùng múi giờ và tìm rộng thêm một khoảng. Sự kiện kiểm toán đến trễ có thể xuất hiện sau lần rà đầu, nên bạn tìm lại và phân biệt thời điểm hoạt động với lúc hệ thống nhận log."),
    p("IAM last-used information gives a starting point, while CloudTrail can show the sequence of API calls across regions. Look for identity checks, unexpected changes to permissions, new credentials and unusual resource creation. Object reads require appropriate data-event coverage, so an empty management log leaves an important question unanswered.",
      "Thông tin lần dùng cuối của IAM cho điểm bắt đầu, còn CloudTrail có thể cho thấy chuỗi lệnh gọi API qua các vùng. Bạn tìm lượt kiểm tra danh tính, thay đổi quyền bất thường, thông tin xác thực mới và việc tạo tài nguyên lạ. Lượt đọc đối tượng cần thu sự kiện dữ liệu tương ứng nên log quản trị trống vẫn bỏ ngỏ câu hỏi quan trọng."),
    p("Consider a fifteen-minute window in which the first call identifies the caller and a second call creates another credential. The first key is now inactive, yet the new credential may keep working. Trace every unexpected change to its current state and remove unauthorized access, then check for further activity under the new identity.",
      "Giả sử trong mười lăm phút, lệnh đầu xác định danh tính bên gọi và lệnh thứ hai tạo thêm thông tin xác thực. Khoá đầu giờ đã ngừng hoạt động nhưng thông tin mới có thể vẫn dùng được. Bạn lần theo từng thay đổi bất thường đến trạng thái hiện tại, gỡ quyền trái phép rồi kiểm tra hoạt động tiếp theo dưới danh tính mới."),
    p("For R2, distinguish account administration from object access. Review Cloudflare audit records for token changes and public access settings, then look for object operations in the data logs available to your deployment. PostgreSQL investigations similarly need connection records, active session information and any database auditing that was already enabled.",
      "Với R2, bạn phân biệt quản trị tài khoản với truy cập đối tượng. Bạn rà nhật ký Cloudflare để tìm thay đổi token và cấu hình công khai, rồi tìm thao tác đối tượng trong log dữ liệu mà hệ thống có. Điều tra PostgreSQL cũng cần bản ghi kết nối, thông tin phiên đang hoạt động và nhật ký kiểm toán cơ sở dữ liệu đã bật từ trước."),
    h("Changing a password on an ordinary day",
      "Đổi mật khẩu vào ngày bình thường"),
    p("Scheduled <strong>rotation</strong> replaces a credential before it grows old. A database connection pool, a group of reusable connections, can hide a broken rotation because existing sessions may keep working. The first new connection after a restart then fails with the old password.",
      "<strong>Xoay vòng</strong> (rotation) theo lịch thay thông tin xác thực trước khi nó tồn tại quá lâu. Nhóm kết nối dùng lại (connection pool) có thể che lỗi xoay vòng vì phiên đang mở vẫn hoạt động. Kết nối mới đầu tiên sau khi khởi động lại sẽ thất bại với mật khẩu cũ."),
    p("LabFlow can alternate between logins A and B. Both inherit the same application privileges through a group role, while a separate migration role owns the tables. This matters when the second login needs to update a row created by the first one.",
      "LabFlow có thể luân phiên giữa tài khoản A và B. Cả hai kế thừa quyền ứng dụng qua vai trò nhóm, còn vai trò chạy migration riêng sở hữu bảng. Cách chia này quan trọng khi tài khoản thứ hai cần cập nhật dòng do tài khoản đầu tạo."),
    mau("text", "createSecret  B / AWSPENDING\nsetSecret     B / update database login\ntestSecret    B / connect and check permissions\nfinishSecret  B / AWSCURRENT, A / AWSPREVIOUS"),
    p("This is a runbook excerpt for an alternating-user rotation in AWS Secrets Manager. The first phase prepares the pending version, the second applies it to the standby login and the third tests a real connection and a representative operation. Only the last phase promotes the new version, so a failed test leaves the active login available.",
      "Đây là đoạn sổ tay xoay vòng hai tài khoản trong AWS Secrets Manager. Pha đầu chuẩn bị phiên bản chờ, pha hai áp dụng cho tài khoản dự phòng và pha ba thử kết nối thật cùng thao tác tiêu biểu. Chỉ pha cuối mới đưa bản mới lên hiện hành nên khi thử thất bại, tài khoản đang dùng vẫn sẵn sàng."),
    loi("The team assumes moving the current label will invalidate the previous password. That label selects a version in the store, while the database decides which logins still work. Verify the switch, check outstanding sessions and explicitly address any exposed account.",
      "Đội nghĩ chuyển nhãn hiện hành sẽ vô hiệu hoá mật khẩu trước. Nhãn chọn phiên bản trong kho, còn cơ sở dữ liệu quyết định tài khoản nào vẫn dùng được. Bạn xác nhận chuyển đổi, kiểm phiên còn mở và xử lý riêng mọi tài khoản bị lộ."),
    h("Rehearsing an R2 incident",
      "Diễn tập sự cố R2"),
    p("Use a fictional timeline for this exercise. In a real drill, isolate a test bucket and a dedicated token, verify that a test operation works before revocation and repeat it afterwards. The replacement should upload and read back a harmless sample, and the old token should fail on the same authorized test.",
      "Bài này dùng dòng thời gian giả định. Trong diễn tập thật, bạn tách bucket thử với token riêng, xác nhận thao tác thử thành công trước khi thu hồi và lặp lại sau đó. Token mới cần tải lên rồi đọc lại mẫu vô hại, còn token cũ phải thất bại với cùng phép thử đã được cấp quyền."),
    p("Assign one person to record the time and another to carry out the change. During the first two minutes, identify the affected token and confirm that revocation succeeded. Spend the next few minutes issuing the replacement and checking which services still reference the old one. By minute twelve, aim to have a working upload and a first assessment of the evidence.",
      "Bạn giao một người ghi thời gian và một người thực hiện thay đổi. Trong hai phút đầu, đội xác định token ảnh hưởng và xác nhận đã thu hồi. Vài phút sau dành cho việc cấp token mới và kiểm tra dịch vụ nào còn tham chiếu token cũ. Đến phút mười hai, đội đặt mục tiêu tải lên thành công và có đánh giá ban đầu về bằng chứng."),
    p("During the remaining time, check that the test object can be removed by the designated cleanup role. Record any gap in visibility, such as missing object-level history, and assign it to an owner. A useful drill can end with an open investigation, provided the next person knows exactly what remains unknown.",
      "Trong thời gian còn lại, đội kiểm tra vai trò dọn dẹp được chỉ định có xoá được đối tượng thử hay không. Bạn ghi mọi khoảng trống quan sát như thiếu lịch sử cấp đối tượng rồi giao người phụ trách. Buổi diễn tập có thể kết thúc khi điều tra còn mở, miễn người tiếp theo biết chính xác điều gì chưa rõ."),
    p("The Uber incident showed the impact of credentials stored in source code. The CircleCI incident in 2023 also reminded teams that a compromise of a CI provider can put customer secrets at risk. Keep an inventory of every credential a job can access so an incident notice leads to a concrete list of owners.",
      "Vụ Uber cho thấy tác động của thông tin xác thực trong mã nguồn. Sự cố CircleCI năm 2023 còn nhắc các đội rằng khi nhà cung cấp CI bị xâm nhập, bí mật của khách hàng cũng gặp rủi ro. Bạn giữ danh sách mọi thông tin xác thực mà tác vụ có thể đọc để khi nhận thông báo sự cố đã có danh sách người phụ trách cụ thể."),
  ],
  may: true,
  phut: 25,
  viec: [
    ["Save <code>drill.js</code> and run <code>node drill.js</code>. The JSON represents elapsed minutes and normalized events, with no live account involved.","Lưu <code>drill.js</code> rồi chạy <code>node drill.js</code>. JSON ghi số phút đã trôi qua và sự kiện đã chuẩn hoá, không liên quan tài khoản thật."],
    ["Mark the exposure window and compare the two-minute revocation target with the recovery time. Add one event that arrived late and decide whether it belongs in the investigation.","Đánh dấu cửa sổ phơi nhiễm rồi so mục tiêu thu hồi trong hai phút với thời gian phục hồi. Bạn thêm sự kiện đến trễ và quyết định có cần điều tra không."],
    ["Write a handover for the next shift, including a pending access check and one improvement to the runbook.","Viết bàn giao cho ca sau, gồm một phép kiểm truy cập còn chờ và một điểm cần cải thiện trong sổ tay."],
  ],
  giai: [
    chay(`const drill = JSON.parse(\`{
  "exposed":-4,"detected":0,"revoked":2,"restored":9,
  "events":[
    {"at":-3,"kind":"object read"},
    {"at":1,"kind":"access change"},
    {"at":6,"kind":"replacement test"}
  ]
}\`);
console.log("containment:", drill.revoked - drill.detected, "min");
console.log("recovery:", drill.restored - drill.detected, "min");
for (const event of drill.events) {
  if (event.at >= drill.exposed && event.at <= drill.revoked) {
    console.log("review", event.at, event.kind);
  }
}`,
      `containment: 2 min
recovery: 9 min
review -3 object read
review 1 access change`),
    p("The clock starts at detection for the response targets, while the investigation starts four minutes earlier. Revocation meets the target, but the team needs nine minutes to restore service. The access change needs review even if the original token fails its test.", "Đồng hồ đo phản ứng bắt đầu lúc phát hiện, còn điều tra bắt đầu sớm hơn bốn phút. Thu hồi đạt mục tiêu nhưng đội cần chín phút để phục hồi. Thay đổi quyền cần được rà ngay cả khi token cũ đã thất bại trong phép thử."),
    p("A late record with an activity time of minus one minute belongs in the review even if it reaches the log collector at minute twelve. Record the arrival time separately and update the handover so the next shift knows why the earlier report changed.", "Bản ghi đến trễ có thời điểm hoạt động là phút âm một vẫn thuộc diện rà dù đến bộ thu log ở phút mười hai. Bạn ghi riêng giờ nhận và cập nhật bàn giao để ca sau hiểu vì sao báo cáo trước thay đổi."),
    p("One drill gives a single recovery time. To calculate the mean time to recovery, or MTTR, use comparable start and finish points across multiple incidents. Keep the time to revoke as a separate measure so the team can identify which stage needs work.", "Một lần diễn tập chỉ cho một thời gian phục hồi. Muốn tính thời gian phục hồi trung bình (MTTR), bạn dùng cùng cách chọn mốc đầu và cuối qua nhiều sự cố. Bạn giữ thời gian thu hồi thành chỉ số riêng để biết khâu nào cần cải thiện."),
  ],
  tuKiem: [
    [["Is deleting a leaked message enough?","Xoá tin nhắn bị lộ đã đủ chưa?"],
      ["No. Copies may already exist, so revoke the credential at its issuer.","Chưa. Bản sao có thể đã tồn tại nên bạn thu hồi tại nơi cấp."]],
    [["Why test a new database connection?","Vì sao thử kết nối cơ sở dữ liệu mới?"],
      ["An existing session may survive a password change. A fresh connection tests the credential that future workers will use.","Phiên đang mở có thể sống qua lần đổi mật khẩu. Kết nối mới kiểm thông tin mà worker sau này sẽ dùng."]],
    [["Why revisit logs after revocation?","Vì sao xem lại log sau khi thu hồi?"],
      ["Events may arrive late and reveal a second access path. Investigate that path independently.","Sự kiện có thể đến trễ và cho thấy đường truy cập thứ hai. Bạn điều tra riêng đường đó."]],
    [["What happens if the standby test fails?","Nếu thử tài khoản dự phòng thất bại thì sao?"],
      ["Stop promotion and investigate the failure. The current version should continue serving ordinary requests.","Bạn dừng chuyển phiên bản và điều tra lỗi. Bản hiện hành vẫn phục vụ yêu cầu bình thường."]],
  ],
  phongVan: [
    [["Would you wait for a quiet period to revoke a leaked key?","Bạn có chờ giờ vắng để thu hồi khoá lộ không?"],
      ["“I’d revoke it immediately and coordinate recovery with the service owner. I’d rather plan for a short interruption than leave an exposed credential active while we investigate.”","“Em thu hồi ngay rồi phối hợp khôi phục với người phụ trách dịch vụ. Em chấp nhận gián đoạn ngắn để tránh giữ thông tin đã lộ còn hiệu lực trong lúc điều tra.”"]],
    [["How do you prove the rotation worked?","Bạn chứng minh xoay vòng thành công thế nào?"],
      ["“I’d check a fresh connection from each consumer and confirm that it uses the current version. Then I’d look for stale clients and verify the old account’s intended state.”","“Em kiểm kết nối mới từ từng ứng dụng và xác nhận nó dùng bản hiện hành. Sau đó em tìm ứng dụng còn giữ bản cũ và kiểm trạng thái dự kiến của tài khoản cũ.”"]],
  ],
  tiep: link('cloud-container-security', 'ccs-5-1-neu-da-hoc-docker', "5.1 — Scanning with Trivy and Grype", "5.1 — Quét với Trivy và Grype"),
  lien: [
    link("cloud-container-security", "ccs-1-4-nhat-ky-cloud", "Cloud audit logs", "Nhật ký kiểm toán cloud"),
    link("cloud-container-security", "ccs-2-4-khoa-may", "Workload identity", "Danh tính ứng dụng"),
    link("web-security", "sec-7-2-git", "Secrets in Git history", "Bí mật trong lịch sử Git"),
  ],
});
