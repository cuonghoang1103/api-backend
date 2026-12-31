import { bai, p, h, loi, soDo, chay, link } from './_chung.mjs';

export default bai({
  lead: ["At two in the morning LabFlow bookings fail across several accounts. You can see checkout in production, but the inventory team owns another account and the audit trail lives elsewhere. You need to investigate without switching identities for every query. You’ll design a shared view for the duty team and a separate archive that survives a compromised workload account.","Hai giờ sáng, đặt chỗ LabFlow lỗi qua nhiều tài khoản. Bạn xem được thanh toán ở tài khoản sản xuất, nhưng đội kho sở hữu tài khoản khác và dấu vết kiểm toán nằm nơi khác nữa. Bạn cần điều tra mà khỏi đổi danh tính mỗi lần truy vấn. Bạn sẽ thiết kế màn hình chung cho đội trực và kho lưu riêng vẫn an toàn khi tài khoản ứng dụng bị chiếm."],
  noiDung: [
    h("Move the recorder out of the shop",
      "Đưa đầu ghi ra khỏi cửa hàng"),
    p("Imagine a jewellery shop with cameras and a recorder behind the counter. A burglar who takes the recorder can take the evidence too. A separate Log Archive account in AWS Organizations puts the stored evidence beyond the ordinary reach of the application team. Give the workloads a way to deliver records and reserve administrative access for a separate group.",
      "Hình dung tiệm vàng có camera và đầu ghi sau quầy. Kẻ trộm lấy đầu ghi có thể lấy luôn bằng chứng. Tài khoản lưu nhật ký (Log Archive) riêng trong AWS Organizations đưa bằng chứng đã lưu ra ngoài tầm truy cập thông thường của đội ứng dụng. Cho hệ thống đường gửi bản ghi và dành quyền quản trị cho nhóm riêng."),
    p("Start with the purpose of each record. CloudTrail records API activity such as a change to a security group. Network flow logs describe traffic at the network interface level. Application logs in CloudWatch Logs explain why a booking failed. An investigation may need all three, but the retention periods and readers can differ.",
      "Bắt đầu từ mục đích từng bản ghi. CloudTrail ghi hoạt động API như thay đổi nhóm bảo mật. Nhật ký luồng mạng mô tả lưu lượng ở cấp giao diện mạng. Log ứng dụng trong CloudWatch Logs giải thích vì sao đặt chỗ thất bại. Một cuộc điều tra có thể cần cả ba, nhưng hạn giữ và người đọc có thể khác nhau."),
    p("A trail for the organisation can deliver audit records to a central S3 bucket. For application logs, decide which groups need a separate delivery pipeline and which can stay in the source account. A subscription can forward selected records through a delivery service to S3. Test that records from each account land under the expected prefix and that the audit team can read them.",
      "Trail cấp tổ chức có thể đưa bản ghi kiểm toán tới bucket S3 trung tâm. Với log ứng dụng, chọn nhóm nào cần đường gửi riêng và nhóm nào có thể ở tài khoản nguồn. Bộ lọc đăng ký có thể chuyển bản ghi đã chọn qua dịch vụ giao dữ liệu tới S3. Thử xem bản ghi từng tài khoản có vào đúng tiền tố và đội kiểm toán có đọc được không."),
    h("Two permissions for an encrypted delivery",
      "Hai lớp quyền khi gửi dữ liệu mã hoá"),
    p("Suppose fifty accounts need to deliver records and more will join next month. A bucket policy can restrict a request by principal, action and resource. For eligible requests by principals in the organisation, a condition on aws:PrincipalOrgID can avoid maintaining individual account lists. Keep the allowed write path narrow and grant reading through a different role.",
      "Giả sử năm mươi tài khoản cần gửi bản ghi và tháng sau còn thêm. Chính sách bucket có thể giới hạn yêu cầu theo chủ thể, hành động và tài nguyên. Với yêu cầu phù hợp từ chủ thể trong tổ chức, điều kiện aws:PrincipalOrgID giúp khỏi duy trì danh sách từng tài khoản. Giới hạn đường ghi và cấp quyền đọc qua vai trò khác."),
    p("Read the policy in order. Principal identifies who can ask, Action specifies the operation and Resource identifies the objects it can affect. Condition adds checks such as organisation membership. A service delivering on your behalf may use a service principal, so follow its delivery policy and source restrictions instead of assuming the same condition works everywhere.",
      "Đọc chính sách theo thứ tự. Principal chỉ ai được yêu cầu, Action nêu thao tác và Resource xác định đối tượng chịu tác động. Condition thêm kiểm tra như tư cách thành viên tổ chức. Dịch vụ giao thay bạn có thể dùng chủ thể dịch vụ nên cần theo chính sách giao và giới hạn nguồn của dịch vụ ấy, vì cùng một điều kiện chưa chắc áp dụng được mọi nơi."),
    p("If the bucket uses a customer managed AWS KMS key, the encryption path has its own authorisation. Check the key policy and any required identity permissions for the sender and reader. A successful write test followed by a failed read may indicate missing decryption access. Test both with the roles people and services will actually use.",
      "Nếu bucket dùng khoá AWS KMS do khách hàng quản lý thì đường mã hoá có phân quyền riêng. Kiểm tra chính sách khoá và quyền danh tính cần thiết cho bên gửi và bên đọc. Ghi thử thành công rồi đọc thất bại có thể do thiếu quyền giải mã. Thử cả hai bằng đúng vai trò người và dịch vụ sẽ dùng."),
    h("A shared view for the duty team",
      "Màn hình chung cho đội trực"),
    p("CloudWatch cross-account observability uses Observability Access Manager (OAM) to connect source accounts to a monitoring account. Think of the monitoring account as a control room with permission to view selected cameras. A sink is its receiving point and a link is the connection made by a source account. The source keeps its own log data.",
      "Quan sát chéo tài khoản của CloudWatch dùng Observability Access Manager (OAM) để nối tài khoản nguồn với tài khoản giám sát. Hình dung tài khoản giám sát như phòng điều khiển có quyền xem camera đã chọn. Sink là điểm nhận, còn link là kết nối do tài khoản nguồn tạo. Dữ liệu log vẫn ở nguồn."),
    soDo("A[Production] --> B[OAM link] --> C[Monitoring]\n  A --> D[Delivery] --> E[Archive S3]",
      "A[Sản xuất] --> B[Kết nối OAM] --> C[Giám sát]\n  A --> D[Gửi bản ghi] --> E[Kho S3]"),
    p("Create the sink in the monitoring account and record its resource identifier, the ARN. Attach a sink policy allowing the intended sources to create links for selected resource types. In the source account, create a link pointing to the sink and give it a useful label. This AWS sequence is for reading only and has not been run.",
      "Tạo sink ở tài khoản giám sát rồi ghi mã định danh tài nguyên ARN. Gắn chính sách sink cho phép nguồn dự kiến tạo liên kết cho loại tài nguyên đã chọn. Ở tài khoản nguồn, tạo link trỏ tới sink rồi đặt nhãn dễ nhận ra. Trình tự AWS này để đọc hiểu, chưa chạy."),
    p("Set up the connection in each required Region. Check the current quotas for sources per monitoring account and monitoring accounts per source before planning a large rollout. Verify which log groups, metric namespaces and traces are shared. Then use a known booking request to confirm that the central team can follow the incident across both services.",
      "Thiết lập kết nối ở từng vùng cần dùng. Kiểm tra hạn mức hiện hành về số nguồn trên mỗi tài khoản giám sát và số tài khoản giám sát trên mỗi nguồn trước khi triển khai lớn. Xác nhận nhóm log, không gian tên chỉ số và dấu vết được chia sẻ. Sau đó dùng yêu cầu đặt chỗ đã biết để xác nhận đội trung tâm lần được sự cố qua cả hai dịch vụ."),
    p("When the duty engineer searches for a trace, the first result may come from staging. Use a label that includes the environment and check the source account before comparing timestamps. If checkout appears but inventory is missing, inspect the selected resource types on both ends of the connection. Then check whether the inventory process actually sent the trace during that interval.",
      "Khi người trực tìm dấu vết, kết quả đầu có thể đến từ môi trường kiểm thử. Dùng nhãn có tên môi trường rồi kiểm tra tài khoản nguồn trước khi so thời gian. Nếu thấy thanh toán mà thiếu kho, xem loại tài nguyên đã chọn ở hai đầu kết nối. Sau đó kiểm tra tiến trình kho có thật sự gửi dấu vết trong khoảng ấy không."),
    loi("An engineer assumes a monitoring link makes a backup because the central dashboard shows the logs. When the source deletes a group or its retention expires, the team can lose access to the evidence. Verify a separate archive delivery and rehearse reading it independently.",
      "Kỹ sư tưởng kết nối giám sát tạo bản sao vì bảng trung tâm hiện log. Khi nguồn xoá nhóm hoặc hết hạn giữ, đội có thể mất quyền xem bằng chứng. Xác nhận đường gửi kho riêng và diễn tập đọc độc lập."),
    h("Keeping evidence intact",
      "Giữ bằng chứng nguyên vẹn"),
    p("S3 Object Lock protects object versions under a write once, read many model. Governance retention permits authorised bypass under specific conditions. Compliance retention prevents deletion or shortening of the protected version’s retention before expiry, even by the account root user. A new version can still appear, so record the version you examined.",
      "S3 Object Lock bảo vệ phiên bản đối tượng theo mô hình ghi một lần, đọc nhiều lần. Chế độ Governance cho phép người có quyền vượt qua trong điều kiện cụ thể. Chế độ Compliance ngăn xoá hoặc rút ngắn hạn giữ của phiên bản được bảo vệ trước khi hết hạn, kể cả với người dùng root. Phiên bản mới vẫn có thể xuất hiện nên ghi lại phiên bản đã kiểm tra."),
    p("CloudTrail log file validation uses signed digest files to help detect changes or missing files. A service control policy can restrict attempts to stop logging in member accounts. Monitor delivery gaps as well, because protecting yesterday’s records cannot force a broken pipeline to deliver today’s records.",
      "Xác thực tệp log CloudTrail dùng tệp tổng hợp có chữ ký để giúp phát hiện thay đổi hoặc tệp thiếu. Chính sách kiểm soát dịch vụ (SCP) có thể hạn chế việc dừng ghi log trong tài khoản thành viên. Theo dõi cả khoảng trống giao dữ liệu vì bảo vệ bản ghi hôm qua không khiến đường ống hỏng gửi được bản ghi hôm nay."),
    p("For two terabytes of audit logs per month, compare ingestion by class, storage over the retention period and query volume. Include delivery and encryption costs where applicable. A cheaper ingestion option may cost more overall if a second pipeline is needed for a missing feature.",
      "Với hai terabyte log kiểm toán mỗi tháng, so phí nạp theo lớp, dung lượng lưu suốt hạn giữ và lượng truy vấn. Tính thêm phí giao và mã hoá nếu có. Phương án nạp rẻ hơn có thể tốn hơn tổng thể nếu cần đường ống thứ hai để bù tính năng thiếu."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Draw three accounts and label who can write, search and administer each. In a local Node file, model two production accounts and one test account with different sharing and archive choices.","Vẽ ba tài khoản và ghi ai được ghi, tìm và quản trị từng nơi. Trong tệp Node cục bộ, mô phỏng hai tài khoản sản xuất và một tài khoản thử có lựa chọn chia sẻ và lưu khác nhau."],
    ["Calculate visible volume and copied volume separately. Simulate a lost source and decide which evidence survives. Add a case where a link exists but the archive delivery has failed.","Tính riêng lượng xem được và lượng sao chép. Mô phỏng mất nguồn rồi xác định bằng chứng nào còn. Thêm trường hợp có link nhưng gửi kho thất bại."],
    ["Use fictional units for two ingestion rates and compare costs for two thousand units of volume. Explain why the calculation cannot serve as an AWS quote.","Dùng đơn vị giả định cho hai mức phí nạp rồi so chi phí với hai nghìn đơn vị dung lượng. Giải thích vì sao phép tính không dùng làm báo giá AWS."],
  ],
  giai: [
    chay(`const rows = [
  { name: "checkout", size: 1200, linked: true, copied: true },
  { name: "inventory", size: 800, linked: true, copied: false },
  { name: "test", size: 100, linked: false, copied: false }
]
const total = key => rows.filter(r => r[key]).reduce((sum, r) => sum + r.size, 0)
console.log("Visible", total("linked"), "Archived", total("copied"))
console.log("Missing", rows.filter(r => r.linked && !r.copied).map(r => r.name).join(","))
console.log("Example costs", 2000 * 0.4, 2000 * 0.25)`, `Visible 2000 Archived 1200
Missing inventory
Example costs 800 500`),
    p("The first rows contain volume, link status and successful delivery status. The function totals only rows matching the requested condition. The last calculation compares two invented rates for the same volume. Neither rate represents a service price.",
      "Các hàng đầu chứa dung lượng, trạng thái liên kết và trạng thái gửi thành công. Hàm chỉ cộng hàng khớp điều kiện. Phép tính cuối so hai mức giả định cho cùng dung lượng. Cả hai đều không phải giá dịch vụ."),
    p("If inventory disappears, its 800 units are no longer visible through the link and have no archive copy. Checkout still has a copy. I would alert on a missing delivery marker and investigate permissions before relying on the archive.",
      "Nếu kho biến mất, 800 đơn vị của nó không còn xem qua liên kết và không có bản lưu. Thanh toán vẫn có bản sao. Mình sẽ báo khi thiếu dấu hiệu giao thành công rồi điều tra quyền trước khi dựa vào kho lưu."),
  ],
  tuKiem: [
    [["Can a link preserve expired logs?","Link giữ được log hết hạn không?"],
      ["The link shares access to source data. Preserving evidence requires an independent copy with its own retention.","Link chia sẻ quyền xem dữ liệu nguồn. Giữ bằng chứng cần bản sao độc lập với hạn giữ riêng."]],
    [["Why test reading after writing?","Sao thử đọc sau khi ghi?"],
      ["Writers and readers can have different permissions. A reader may lack the necessary key access even when delivery succeeds.","Bên ghi và bên đọc có thể có quyền khác nhau. Bên đọc có thể thiếu quyền khoá dù giao thành công."]],
    [["What happens when a source changes Region?","Nguồn đổi vùng thì sao?"],
      ["Review links in the destination Region. The former connection does not automatically cover the new workload.","Rà liên kết tại vùng đích. Kết nối cũ không tự bao phủ ứng dụng mới."]],
    [["Can Object Lock detect missing deliveries?","Object Lock phát hiện giao thiếu không?"],
      ["It protects versions already stored. Monitor expected arrivals separately to detect a gap.","Nó bảo vệ phiên bản đã lưu. Theo dõi lượt đến dự kiến riêng để phát hiện khoảng trống."]],
  ],
  phongVan: [
    [["How would you separate operations and audit?","Em tách vận hành và kiểm toán thế nào?"],
      ["“I’d give operations a shared view through OAM. I’d send required evidence to a separate archive and test recovery without the source. That lets me prove the archive works independently.”","“Em cấp màn hình chung qua OAM cho đội vận hành. Em gửi bằng chứng cần thiết tới kho riêng rồi thử khôi phục khi thiếu nguồn. Như vậy em chứng minh kho hoạt động độc lập.”"]],
    [["Why choose Compliance carefully?","Vì sao phải cân nhắc chế độ Compliance?"],
      ["“I’d confirm the required retention with the owner first. Once protected, the version must stay until expiry. I’d test the delivery and reading process with disposable data before committing production records.”","“Em xác nhận hạn giữ với chủ dữ liệu trước. Phiên bản đã bảo vệ phải tồn tại tới khi hết hạn. Em thử gửi và đọc bằng dữ liệu thử trước khi ghi bản thật.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-6-1-eventbridge-van-hanh", "Turn operational events into targeted responses.", "Biến sự kiện vận hành thành phản ứng có đích."),
  lien: [link("incident-response", "ir-8-5-bat-bien", "Immutable backups", "Bản sao bất biến"),
    link("observability-monitoring", "obs-2-5-luu-tru", "Log storage", "Lưu trữ log")],
});
