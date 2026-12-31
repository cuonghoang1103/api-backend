import { bai, h, p, loi, soDo, mau, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["The morning dashboard says every backup job succeeded. Then the auditor asks for the recovery point of the volume LabFlow added last night. Nobody can find it. You’ll trace a resource from selection through copying and restoration, then decide what evidence would let you sign off on the backup plan.", "Bảng theo dõi buổi sáng báo mọi tác vụ sao lưu đều thành công. Kiểm toán viên hỏi điểm phục hồi của ổ đĩa LabFlow thêm tối qua thì không ai tìm được. Bạn sẽ lần theo tài nguyên từ lúc chọn đến khi sao chép và phục hồi, rồi xác định bằng chứng đủ để nghiệm thu kế hoạch."],
  noiDung: [
    h("What did the plan actually cover?", "Kế hoạch thực sự bao phủ gì?"),
    p("The auditor wants a single answer about last night’s disk. With separate scripts for volumes, databases and files, LabFlow would have to search three schedules. AWS Backup brings those schedules together in a backup plan, where each rule says when to run, where to send the result and how long to keep it. A resource assignment tells the plan which resources to include.",
      "Kiểm toán viên chỉ hỏi một ổ đĩa tối qua. Nếu mỗi nơi có mã riêng cho ổ đĩa, cơ sở dữ liệu và tệp, LabFlow phải tìm trong ba lịch khác nhau. AWS Backup gom các lịch ấy vào kế hoạch sao lưu (backup plan), trong đó từng luật ghi khi nào chạy, gửi kết quả đi đâu và giữ bao lâu. Phép gán tài nguyên (resource assignment) cho kế hoạch biết cần lấy những tài nguyên nào."),
    p("A backup vault is a container with access rules and encryption settings. Each saved backup is a recovery point. Think of a bank with a schedule for collecting valuables, a list of customers and a separate receipt for each deposit. The receipts tell you what arrived, while the customer list tells you what should have arrived.",
      "Kho sao lưu (backup vault) là nơi chứa có luật truy cập và thiết lập mã hoá. Mỗi bản lưu là một điểm khôi phục (recovery point). Hình dung ngân hàng có lịch nhận đồ quý, danh sách khách và biên nhận riêng cho từng món. Biên nhận cho biết thứ đã tới, danh sách khách cho biết thứ đáng lẽ phải tới."),
    soDo(`R[Resource inventory] --> P[Plan and selection]
  P --> V[Production vault]
  V --> C[Independent copy]
  C --> T[Isolated restore]
  T --> A[Application check]`,
      `R[Danh sách tài nguyên] --> P[Kế hoạch và phép chọn]
  P --> V[Kho production]
  V --> C[Bản sao độc lập]
  C --> T[Phục hồi cách ly]
  T --> A[Kiểm ứng dụng]`),
    p("The team could name each disk by its resource identifier, but someone would have to update the list every time a machine appeared. With a selection based on Backup=Daily, a new disk joins the plan as soon as it carries the tag. Across accounts, Organizations backup policies can distribute the plan, while each account still needs the service enabled in the right region and a role that can back up the resource.",
      "Đội có thể ghi mã từng ổ đĩa nhưng mỗi lần thêm máy lại phải sửa danh sách. Với phép chọn theo Backup=Daily, ổ mới tự vào kế hoạch khi có nhãn. Qua nhiều tài khoản, chính sách sao lưu của Organizations có thể phân phối kế hoạch, còn từng tài khoản vẫn cần bật dịch vụ ở đúng vùng và có vai trò đủ quyền sao lưu."),
    loi("The operator filters for successful jobs and assumes the whole fleet is covered. The new disk lacks the tag, so no job was scheduled for it. Compare the expected inventory with recent recovery points and alert on missing entries as well as failed jobs.",
      "Người trực lọc tác vụ thành công rồi tưởng toàn bộ hệ thống đã được sao lưu. Ổ mới thiếu nhãn nên chẳng có tác vụ nào được lên lịch. Đội so danh sách dự kiến với điểm phục hồi gần đây và cảnh báo cả mục bị thiếu lẫn tác vụ lỗi."),
    h("Read the retention rule", "Đọc luật lưu giữ"),
    p("Before enabling the plan, estimate the cost of keeping and copying the backups, retrieving them and running the test machines. A retention lock can commit the team to years of storage, so check the expiry dates before applying it. Set a cleanup deadline for the temporary resources created by each drill. The following configuration is for reading only.",
      "Trước khi bật kế hoạch, đội ước tính phí giữ và sao chép bản lưu, truy xuất dữ liệu và chạy máy thử. Khoá thời hạn có thể buộc đội trả tiền lưu trữ nhiều năm, nên bạn kiểm ngày hết hạn trước khi khoá. Mỗi buổi diễn tập cần có hạn dọn tài nguyên tạm. Cấu hình sau chỉ để đọc hiểu."),
    mau("yaml", `BackupPlan:
  BackupPlanName: LabFlow
  BackupPlanRule:
    - RuleName: Daily
      TargetBackupVault: LabDaily
      ScheduleExpression: cron(0 2 * * ? *)
      StartWindowMinutes: 60
      CompletionWindowMinutes: 240
      Lifecycle:
        DeleteAfterDays: 35`),
    p("BackupPlan names the plan LabFlow and BackupPlanRule introduces its first rule, Daily. The target vault is LabDaily, and the schedule calls for a run at 02:00 UTC. StartWindowMinutes allows sixty minutes for the job to begin, while CompletionWindowMinutes gives it 240 minutes to finish. Under Lifecycle, DeleteAfterDays sets the thirty-five-day retention period.",
      "BackupPlan đặt tên kế hoạch là LabFlow, còn BackupPlanRule mở đầu luật Daily. Kho đích là LabDaily, lịch hẹn chạy lúc 02:00 UTC. StartWindowMinutes cho tác vụ sáu mươi phút để bắt đầu, còn CompletionWindowMinutes dành 240 phút để hoàn tất. Trong Lifecycle, DeleteAfterDays đặt thời hạn giữ ba mươi lăm ngày."),
    mau("yaml", `- RuleName: Monthly
  TargetBackupVault: LabMonthly
  ScheduleExpression: cron(0 2 1 * ? *)
  Lifecycle:
    MoveToColdStorageAfterDays: 30
    DeleteAfterDays: 365`),
    p("The Monthly rule sends its result to LabMonthly at 02:00 UTC on the first day of each month. For a resource that supports cold storage, the lifecycle moves the copy after thirty days and deletes it after 365, leaving 335 days in between. A cold backup cannot be copied across accounts, so LabFlow must complete that copy before day thirty.",
      "Luật Monthly gửi kết quả tới LabMonthly lúc 02:00 UTC ngày đầu tháng. Với tài nguyên hỗ trợ kho lạnh, vòng đời chuyển bản lưu sau ba mươi ngày và xoá sau 365 ngày, cách nhau 335 ngày. Bản lưu đã vào kho lạnh không sao chép chéo tài khoản được, nên LabFlow phải chép xong trước ngày thứ ba mươi."),
    p("Suppose LabFlow needs to recover the database just before an accidental deletion. Continuous backup can offer a choice of recovery time for supported resources, with up to 35 days of history. A copy to another account or region becomes a snapshot and loses that point-in-time capability. The recovery region therefore depends on the copy schedule and delivery delay, even if the source can recover to within five minutes.",
      "Giả sử LabFlow cần phục hồi cơ sở dữ liệu ngay trước lúc xoá nhầm. Sao lưu liên tục (continuous backup) cho phép chọn thời điểm phục hồi với tài nguyên được hỗ trợ, giữ tối đa 35 ngày. Khi chép sang vùng hay tài khoản khác, bản sao chỉ còn là ảnh chụp, không chọn được thời điểm nữa. Vì thế vùng dự phòng phụ thuộc nhịp sao chép và thời gian giao bản sao dù nguồn có thể phục hồi tới mốc cách sự cố năm phút."),
    h("Protect the copy", "Bảo vệ bản sao"),
    p("An administrator who can edit a vault access policy could remove its denial and delete a backup. Vault Lock protects retention even if someone changes that policy. Without ChangeableForDays the lock uses governance mode, which an authorized operator can remove. Setting that field selects compliance mode with a grace period of at least three days. After that, even root cannot shorten protected retention.",
      "Quản trị viên sửa được chính sách truy cập kho có thể gỡ lệnh cấm rồi xoá bản lưu. Vault Lock bảo vệ thời hạn giữ ngay cả khi có người sửa chính sách ấy. Nếu bỏ ChangeableForDays, khoá ở chế độ quản trị (governance) và người đủ quyền có thể gỡ. Khai trường này thì khoá ở chế độ tuân thủ (compliance) với thời gian ân hạn ít nhất ba ngày. Qua mốc đó, ngay cả root cũng không rút ngắn được thời hạn đã bảo vệ."),
    p("During the grace period, Locked already reads true. To tell whether the lock is final, compare LockDate with the current time. Before that date, check every incoming rule against the vault’s minimum and maximum retention. A mistaken minimum of ten years would reject LabFlow’s new thirty-five-day backups.",
      "Trong thời gian ân hạn, Locked đã là true. Muốn biết khoá đã chốt chưa, bạn so LockDate với giờ hiện tại. Trước mốc đó, đội đối chiếu từng luật gửi tới với thời hạn tối thiểu và tối đa của kho. Nếu đặt nhầm mức tối thiểu mười năm thì các bản lưu mới giữ ba mươi lăm ngày của LabFlow sẽ bị từ chối."),
    p("A regional copy helps if the primary region fails, but a compromised production administrator might still reach it. LabFlow sends a copy to a separate backup account in the same organization. The management account enables cross-account backup and the destination vault allows CopyIntoBackupVault for the intended source. The operator then checks the copy job separately because the original can succeed while the transfer fails.",
      "Bản sao khác vùng giúp khi vùng chính hỏng, nhưng quản trị viên production bị chiếm quyền vẫn có thể đụng tới nó. LabFlow gửi bản sao sang tài khoản sao lưu riêng trong cùng tổ chức. Tài khoản quản lý bật sao lưu chéo, còn kho đích cho nguồn dự kiến gọi CopyIntoBackupVault. Người trực kiểm riêng tác vụ sao chép vì bản gốc có thể thành công trong khi chuyển bản sao lại lỗi."),
    p("For RDS, Aurora, DocumentDB and Neptune, one copy operation can now cross both account and region boundaries. AWS added this option on October 23, 2025. LabFlow can therefore send a supported database copy directly to the independent account in the recovery region.",
      "Với RDS, Aurora, DocumentDB và Neptune, một thao tác sao chép nay có thể đổi cả tài khoản lẫn vùng. AWS bổ sung lựa chọn này ngày 23/10/2025. Nhờ vậy LabFlow có thể gửi bản sao cơ sở dữ liệu được hỗ trợ thẳng tới tài khoản độc lập ở vùng khôi phục."),
    p("Suppose the original EBS backup succeeded but the copy failed. For resources that AWS Backup does not fully manage, including EC2 and EBS, the destination vault cannot use the default aws/backup key for cross-account copying. Use a customer managed key there and verify permissions on both sides. Some other backup types use the vault key directly, so trace the encryption path for each resource.",
      "Giả sử bản EBS gốc thành công nhưng sao chép lỗi. Với tài nguyên AWS Backup không quản lý trọn vẹn như EC2 và EBS, kho đích dùng khoá mặc định aws/backup sẽ khiến sao chép chéo tài khoản thất bại. Đội dùng khoá do khách hàng quản lý ở đích và kiểm quyền cả hai phía. Một số loại bản lưu khác dùng trực tiếp khoá của kho, nên bạn lần theo đường mã hoá của từng tài nguyên."),
    p("What if the team loses access to the account that owns the vault? A logically air-gapped vault comes with compliance locking and can be shared through AWS Resource Access Manager (RAM). With multi-party approval configured in advance, the recovery team can arrange access even when the owner account is inaccessible.",
      "Nếu đội mất quyền vào tài khoản chủ kho thì sao? Kho cách ly logic (logically air-gapped vault) có sẵn khoá compliance và có thể chia sẻ qua AWS Resource Access Manager (RAM). Khi đã cấu hình phê duyệt nhiều bên từ trước, đội phục hồi có thể lấy lại quyền truy cập ngay cả lúc không vào được tài khoản chủ."),
    h("Prove the restore works", "Chứng minh phục hồi hoạt động"),
    p("Every Sunday, LabFlow wants evidence that a backup can actually be opened. Restore Testing schedules that exercise for supported resources. The team chooses a recent or sampled point, then specifies the resource type, role and restore settings in a selection. For the booking database, the isolated network keeps a test from sending real customers another confirmation.",
      "Mỗi Chủ nhật, LabFlow muốn có bằng chứng rằng bản sao thật sự mở được. Restore Testing lên lịch diễn tập cho tài nguyên được hỗ trợ. Đội chọn điểm mới hoặc lấy mẫu, rồi khai loại tài nguyên, vai trò và thiết lập phục hồi trong phép chọn. Với cơ sở dữ liệu đặt chỗ, mạng cách ly giúp lượt thử khỏi gửi thêm thư xác nhận cho khách thật."),
    p("When the restore job finishes, a validation function queries the booking table and compares a known record with the expected result. That tells the team whether the application can use the data. Record that time separately from the job duration and check that cleanup removed the test resources, including anything the validation code created.",
      "Khi tác vụ phục hồi xong, hàm xác thực truy vấn bảng đặt chỗ rồi so một bản ghi đã biết với kết quả dự kiến. Nhờ đó đội biết ứng dụng có dùng được dữ liệu hay không. Bạn ghi thời điểm ấy riêng với thời lượng tác vụ rồi kiểm việc dọn tài nguyên thử, kể cả thứ do mã xác thực tạo ra."),
    p("Suppose the restored booking table contains yesterday’s records and the latest confirmation is missing. Check when the selected point was taken before declaring corruption. A randomly selected older point should match the business records from that date. Compare the number of bookings and a known identifier against an independent record from the same period.",
      "Giả sử bảng đặt chỗ phục hồi có dữ liệu hôm qua nhưng thiếu xác nhận mới nhất. Bạn xem mốc được chọn trước khi kết luận dữ liệu hỏng. Điểm cũ chọn ngẫu nhiên cần khớp sổ nghiệp vụ của ngày đó. Bạn so số lượt đặt và một mã đã biết với bản ghi độc lập cùng kỳ."),
    p("If the test fails, preserve the job identifier, timestamps and validation message. Assign the investigation to the owner of the failing step. A network timeout during validation may require a different fix from a missing database row. Repeat the test after the fix and attach both results to the audit record.",
      "Nếu thử lỗi, đội giữ mã tác vụ, mốc giờ và thông báo xác thực. Bạn giao điều tra cho chủ bước hỏng. Hết thời gian chờ mạng khi xác thực có thể cần cách sửa khác với thiếu hàng dữ liệu. Đội thử lại sau khi sửa và đính kèm cả hai kết quả vào hồ sơ kiểm toán."),
    p("The monthly rule and the daily rule answer different questions. Daily gives the operator a recent point after a mistake, while Monthly lets the auditor inspect an older period. If the database needs frequent recovery points, the team still has to arrange a faster schedule than either example provides.",
      "Luật tháng và luật ngày phục vụ hai việc khác nhau. Daily cho người trực mốc gần đây sau khi có lỗi, còn Monthly giúp kiểm toán viên xem lại kỳ cũ. Nếu cơ sở dữ liệu cần điểm phục hồi dày hơn, đội vẫn phải bố trí lịch nhanh hơn cả hai ví dụ."),
    p("Use the monthly fragment in a separate plan for resources verified to support the transition. For the exercise, assign the file system to that plan and keep the database in a plan with no cold transition. Verify volume and table support separately before adding either to the first plan.",
      "Đội dùng đoạn luật tháng trong kế hoạch riêng cho tài nguyên đã xác minh hỗ trợ chuyển lạnh. Trong bài tập, bạn gán hệ thống tệp vào kế hoạch đó và giữ cơ sở dữ liệu ở kế hoạch không chuyển lạnh. Bạn kiểm riêng khả năng của ổ đĩa và bảng trước khi thêm vào kế hoạch đầu."),
  ],
  may: true, phut: 30,
  viec: [
    ["Draft daily and monthly rules for a database, volume, file system and table. Mark which lifecycle and copy capabilities need verification. Schedule a Sunday restore in isolation.", "Soạn luật ngày và tháng cho cơ sở dữ liệu, ổ đĩa, hệ thống tệp và bảng. Đánh dấu khả năng vòng đời và sao chép cần xác minh. Lên lịch phục hồi cách ly Chủ nhật."],
    ["Run the inventory check and write an alert for each missing stage. Decide what evidence is needed before accepting the latest copy.", "Chạy kiểm tra danh sách và viết cảnh báo cho mỗi bước thiếu. Xác định bằng chứng cần có trước khi nhận bản sao mới nhất."],
  ],
  giai: [
    chay(`const inventory = ["disk", "table", "database", "files"];
const evidence = { table: 1, database: 2, files: 3 };
for (const resource of inventory) {
  const next = ["backup", "copy", "validation", "ready"];
  console.log(resource, next[evidence[resource] ?? 0]);
}`, `disk backup
table copy
database validation
files ready`),
    p("The disk has no backup, the table has no confirmed copy and the database lacks application evidence. The file system passes this small checklist. Keep the inventory independent of tags so a missing tag cannot hide a resource from the test.",
      "Ổ đĩa thiếu bản lưu, bảng thiếu bản sao đã xác nhận và cơ sở dữ liệu thiếu bằng chứng ứng dụng. Hệ thống tệp qua danh sách kiểm nhỏ này. Đội giữ danh sách độc lập với nhãn để nhãn thiếu không làm tài nguyên biến mất khỏi phép thử."),
    p("Use EventBridge to route job failures to the duty team and monitor policy changes through audit events. Use Backup Audit Manager for control evidence and configuration checks for coverage. For the Sunday drill, record the selected point, validation result and cleanup status.",
      "Đội dùng EventBridge chuyển lỗi tác vụ tới nhóm trực và giám sát đổi chính sách qua sự kiện kiểm toán. Backup Audit Manager cung cấp bằng chứng kiểm soát, còn kiểm cấu hình giúp rà phạm vi. Với diễn tập Chủ nhật, bạn ghi điểm đã chọn, kết quả xác thực và trạng thái dọn."),
  ],
  tuKiem: [
    [["Can root remove a finalized compliance lock?", "Root gỡ khoá compliance đã chốt được không?"],
      ["The lock protects retention even against root. Review the settings before the grace period ends.", "Khoá bảo vệ thời hạn giữ kể cả trước root. Đội rà thiết lập trước khi hết ân hạn."]],
    [["Why check destination keys?", "Vì sao kiểm khoá đích?"],
      ["A copy may depend on a different encryption context. Verify that the recovery role can use the necessary key.", "Bản sao có thể phụ thuộc ngữ cảnh mã hoá khác. Bạn xác minh vai trò phục hồi dùng được khoá cần thiết."]],
    [["Does a successful restore prove booking works?", "Phục hồi thành công chứng minh đặt chỗ chạy không?"],
      ["It establishes that a resource was restored. A separate query and application test establish usability.", "Nó xác nhận tài nguyên đã phục hồi. Truy vấn và phép thử ứng dụng riêng mới chứng minh dùng được."]],
    [["Why isolate a test restore?", "Vì sao cách ly phục hồi thử?"],
      ["Restored services could send notifications or modify live data. A separate network and restricted permissions limit those effects.", "Dịch vụ khôi phục có thể gửi thông báo hoặc sửa dữ liệu thật. Mạng riêng và quyền hạn chế giúp giảm ảnh hưởng."]],
  ],
  phongVan: [
    [["How do you protect backups from ransomware?", "Em bảo vệ sao lưu trước mã độc tống tiền thế nào?"],
      ["“I’d keep a copy in a logically air-gapped vault with compliance locking built in. I’d test access through RAM and multi-party approval so the recovery team can retrieve it even if the vault owner loses access.”", "“Em giữ bản sao trong kho cách ly logic có sẵn khoá compliance. Em thử đường truy cập qua RAM và phê duyệt nhiều bên để đội phục hồi lấy được bản lưu ngay cả khi chủ kho mất quyền truy cập.”"]],
    [["What do you check every morning?", "Em kiểm gì mỗi sáng?"],
      ["“I compare expected resources with actual points, then check the destination copy jobs. I look at the latest validation and cleanup report before calling the plan healthy.”", "“Em so tài nguyên dự kiến với điểm phục hồi thực tế rồi kiểm tác vụ sao chép ở đích. Em xem báo cáo xác thực và dọn mới nhất trước khi kết luận kế hoạch ổn.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-9-3-route53-failover", "Measure the delay between a failed endpoint and a successful request in another region.", "Đo độ trễ từ lúc điểm cuối hỏng đến khi yêu cầu thành công ở vùng khác."),
  lien: [
    link("cloud-architecture", "cloudarch-7-3-cong-cu-dr", "Cloud Architecture · DR tools", "Cloud Architecture · Công cụ DR"),
    link("aws-devops-pro", "adp-9-1-rto-rpo", "DR · Recovery targets", "DR · Mục tiêu phục hồi"),
  ],
});
