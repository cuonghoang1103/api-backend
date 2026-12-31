import { bai, h, p, loi, soDo, mau, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["The morning dashboard says every backup job succeeded. Then the auditor asks for the recovery point of the volume LabFlow added last night. Nobody can find it. You’ll trace a resource from selection through copying and restoration, then decide what evidence would let you sign off on the backup plan.", "Bảng theo dõi buổi sáng báo mọi tác vụ sao lưu đều thành công. Kiểm toán viên hỏi điểm phục hồi của ổ đĩa LabFlow thêm tối qua thì không ai tìm được. Bạn sẽ lần theo tài nguyên từ lúc chọn đến khi sao chép và phục hồi, rồi xác định bằng chứng đủ để nghiệm thu kế hoạch."],
  noiDung: [
    h("What did the plan actually cover?", "Kế hoạch thực sự bao phủ gì?"),
    p("A team with database snapshots, disk scripts and scheduled file copies can spend hours reconstructing the night’s work. AWS Backup provides a central way to define backup rules for supported services. A backup plan describes the schedule, retention and destination. A resource assignment determines which resources the rules cover.",
      "Đội có ảnh chụp cơ sở dữ liệu, mã sao lưu ổ đĩa và lịch chép tệp có thể mất hàng giờ ghép lại công việc đêm qua. AWS Backup cho phép định nghĩa luật tập trung cho dịch vụ được hỗ trợ. Kế hoạch sao lưu (backup plan) mô tả lịch, thời hạn giữ và đích. Phép gán tài nguyên (resource assignment) quyết định luật áp cho những gì."),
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
    p("For a small inventory, the team can list resource identifiers directly. For a growing fleet, a tag such as Backup=Daily lets new resources enter the selection automatically. Check the service opt-in, region and role permissions. Across accounts, Organizations backup policies can distribute a common plan, but each account still needs the supporting setup.",
      "Với danh sách nhỏ, đội có thể liệt kê mã tài nguyên trực tiếp. Với số lượng tăng dần, nhãn như Backup=Daily giúp tài nguyên mới tự vào phạm vi chọn. Bạn kiểm việc bật dịch vụ, vùng và quyền vai trò. Qua nhiều tài khoản, chính sách sao lưu của Organizations có thể phân phối kế hoạch chung, nhưng từng tài khoản vẫn cần cấu hình hỗ trợ."),
    loi("The operator filters for successful jobs and assumes the whole fleet is covered. The new disk lacks the tag, so no job was scheduled for it. Compare the expected inventory with recent recovery points and alert on missing entries as well as failed jobs.",
      "Người trực lọc tác vụ thành công rồi tưởng toàn bộ hệ thống đã được sao lưu. Ổ mới thiếu nhãn nên chẳng có tác vụ nào được lên lịch. Đội so danh sách dự kiến với điểm phục hồi gần đây và cảnh báo cả mục bị thiếu lẫn tác vụ lỗi."),
    h("Read the retention rule", "Đọc luật lưu giữ"),
    p("Before enabling backups, estimate storage, copy, retrieval and test resource charges. Set expiration for eligible copies and a cleanup deadline for restored resources. Check the cost of long retention before applying a lock. The example below is a configuration fragment for reading only.",
      "Trước khi bật sao lưu, đội ước tính phí lưu trữ, sao chép, truy xuất và tài nguyên thử. Bạn đặt hạn hết hiệu lực cho bản sao phù hợp và hạn dọn tài nguyên phục hồi. Đội kiểm phí lưu dài hạn trước khi khoá. Đoạn cấu hình sau chỉ để đọc hiểu."),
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
    p("The plan contains a single rule called Daily. It targets LabDaily and schedules a run at 02:00 UTC in this example. The start window gives the job an hour to begin. The completion window limits the time allowed for completion. The lifecycle sets a retention of thirty-five days for this exercise.",
      "Kế hoạch có một luật tên Daily. Luật chọn LabDaily và hẹn chạy lúc 02:00 UTC trong ví dụ. Cửa sổ bắt đầu (start window) cho tác vụ một giờ để khởi động. Cửa sổ hoàn tất (completion window) giới hạn thời gian hoàn thành. Vòng đời đặt thời hạn giữ ba mươi lăm ngày cho bài tập."),
    mau("yaml", `- RuleName: Monthly
  TargetBackupVault: LabMonthly
  ScheduleExpression: cron(0 2 1 * ? *)
  Lifecycle:
    MoveToColdStorageAfterDays: 30
    DeleteAfterDays: 365`),
    p("Add a separate monthly rule for a year of history. For a supported resource, compare moving to cold storage after thirty days with keeping the backup readily accessible. Check the minimum time in cold storage and recovery delay before choosing the deletion date. The example selects LabMonthly on the first day of each month at 02:00 UTC. The two lifecycle fields leave 335 days between the proposed transition and deletion. A schedule that works for a file system may need a different lifecycle for a database.",
      "Đội thêm luật hằng tháng riêng để giữ lịch sử một năm. Với tài nguyên được hỗ trợ, bạn so việc đưa vào kho lạnh sau ba mươi ngày với giữ bản sao sẵn truy cập. Đội kiểm thời gian tối thiểu trong kho lạnh và độ trễ phục hồi trước khi chọn ngày xoá. Ví dụ chọn LabMonthly lúc 02:00 UTC ngày đầu tháng. Hai trường vòng đời để lại 335 ngày từ lúc dự kiến chuyển lạnh đến lúc xoá. Lịch phù hợp hệ thống tệp có thể cần vòng đời khác cho cơ sở dữ liệu."),
    p("A scheduled snapshot captures a point in time. Continuous backup can support recovery to a chosen time for eligible resources. Check what happens to that capability when copying a recovery point. If LabFlow needs a five-minute data gap, a daily snapshot alone leaves too much time between points.",
      "Ảnh chụp theo lịch giữ một mốc thời gian. Sao lưu liên tục (continuous backup) có thể hỗ trợ phục hồi về thời điểm chọn trước với tài nguyên đủ điều kiện. Bạn kiểm khả năng này thay đổi thế nào khi sao chép điểm phục hồi. Nếu LabFlow cần khoảng mất dữ liệu năm phút thì chỉ chụp mỗi ngày để khoảng cách quá lớn."),
    h("Protect the copy", "Bảo vệ bản sao"),
    p("A vault access policy can deny early deletion. An administrator able to edit that policy could remove the denial. Vault Lock adds retention protection. In governance mode, an authorized operator can remove the lock. In compliance mode, the configuration becomes irreversible after the grace period and even root cannot shorten protected retention.",
      "Chính sách truy cập kho có thể cấm xoá sớm. Quản trị viên sửa được chính sách có thể gỡ lệnh cấm. Vault Lock bổ sung bảo vệ thời hạn giữ. Ở chế độ quản trị (governance), người có quyền có thể gỡ khoá. Ở chế độ tuân thủ (compliance), cấu hình trở thành không thể đảo ngược sau thời gian ân hạn và ngay cả root cũng không thể rút ngắn thời hạn được bảo vệ."),
    p("Check the minimum and maximum retention against every incoming rule. A mistaken minimum of ten years can reject a new thirty-five-day backup. During review, check the lock date as well as the locked flag. A flag alone cannot establish that the compliance grace period has ended.",
      "Đội so thời hạn giữ tối thiểu và tối đa với từng luật gửi vào. Đặt nhầm mức tối thiểu mười năm có thể khiến bản sao mới giữ ba mươi lăm ngày bị từ chối. Bạn kiểm ngày chốt khoá cùng cờ đã khoá. Chỉ nhìn cờ chưa đủ biết thời gian ân hạn compliance đã hết."),
    p("A copy in another region helps with a regional outage. A separate backup account also limits what a compromised production administrator can reach. Check that both accounts belong to the organization, cross-account backup is enabled and the destination policy allows CopyIntoBackupVault for the intended source. Check the copy job independently of the original backup job.",
      "Bản sao ở vùng khác giúp xử lý sự cố cả vùng. Tài khoản sao lưu riêng còn giới hạn thứ quản trị viên production bị chiếm quyền có thể đụng tới. Bạn kiểm hai tài khoản cùng tổ chức, đã bật sao lưu chéo và chính sách đích cho nguồn dự kiến gọi CopyIntoBackupVault. Đội kiểm tác vụ sao chép riêng với tác vụ gốc."),
    p("Identify the actual encryption key for each resource type. Some backups use the vault key, while others depend on source encryption. For encrypted volumes or databases, review customer managed key permissions on both sides. An AWS managed key cannot simply be shared by editing its policy. Check service-specific copy support before promising both account and region isolation.",
      "Bạn xác định khoá mã hoá thực tế từng loại tài nguyên. Một số bản sao dùng khoá của kho, số khác phụ thuộc mã hoá nguồn. Với ổ đĩa hoặc cơ sở dữ liệu mã hoá, đội rà quyền khoá do khách hàng quản lý ở hai phía. Khoá do AWS quản lý không thể chia sẻ bằng cách sửa chính sách. Bạn kiểm hỗ trợ sao chép riêng theo dịch vụ trước khi cam kết cách ly cả tài khoản và vùng."),
    h("Prove the restore works", "Chứng minh phục hồi hoạt động"),
    p("Restore Testing schedules recovery exercises for supported resources. Choose a recent or sampled recovery point and define a selection with the resource type, role and restore settings. For LabFlow’s database, specify an isolated network and block outbound customer notifications. Verify eligibility separately for each service and region.",
      "Restore Testing lên lịch diễn tập cho tài nguyên được hỗ trợ. Đội chọn điểm mới hoặc lấy mẫu rồi định nghĩa phép chọn gồm loại tài nguyên, vai trò và thiết lập phục hồi. Với cơ sở dữ liệu LabFlow, bạn chỉ định mạng cách ly và chặn gửi thông báo tới khách. Đội kiểm khả năng hỗ trợ riêng từng dịch vụ và vùng."),
    p("A restored database needs an application check. A validation function can query the latest booking and compare it with an expected record, then report the result. Check cleanup after the validation window, including anything created by your own code. Record the elapsed time to a usable application separately from the restore job duration.",
      "Cơ sở dữ liệu phục hồi cần kiểm ở mức ứng dụng. Hàm xác thực có thể truy vấn lượt đặt mới nhất, so với bản ghi dự kiến rồi báo kết quả. Bạn kiểm dọn dẹp sau cửa sổ xác thực, kể cả thứ mã của đội tạo ra. Đội ghi thời gian tới lúc ứng dụng dùng được riêng với thời lượng tác vụ phục hồi."),
    p("Suppose the restored booking table contains yesterday’s records and the latest confirmation is missing. Check when the selected point was taken before declaring corruption. A randomly selected older point should match the business records from that date. Compare the number of bookings and a known identifier against an independent record from the same period.",
      "Giả sử bảng đặt chỗ phục hồi có dữ liệu hôm qua nhưng thiếu xác nhận mới nhất. Bạn xem mốc được chọn trước khi kết luận dữ liệu hỏng. Điểm cũ chọn ngẫu nhiên cần khớp sổ nghiệp vụ của ngày đó. Bạn so số lượt đặt và một mã đã biết với bản ghi độc lập cùng kỳ."),
    p("If the test fails, preserve the job identifier, timestamps and validation message. Assign the investigation to the owner of the failing step. A network timeout during validation may require a different fix from a missing database row. Repeat the test after the fix and attach both results to the audit record.",
      "Nếu thử lỗi, đội giữ mã tác vụ, mốc giờ và thông báo xác thực. Bạn giao điều tra cho chủ bước hỏng. Hết thời gian chờ mạng khi xác thực có thể cần cách sửa khác với thiếu hàng dữ liệu. Đội thử lại sau khi sửa và đính kèm cả hai kết quả vào hồ sơ kiểm toán."),
    p("For a concrete monthly plan, use a separate rule for file storage and test its cold transition. Keep the database points in accessible storage until you have verified the supported lifecycle. Confirm that the destination vault accepts the retention period for both rules.",
      "Với kế hoạch tháng cụ thể, đội dùng luật riêng cho hệ thống tệp rồi thử chuyển lạnh. Bạn giữ điểm cơ sở dữ liệu ở kho sẵn truy cập tới khi xác minh vòng đời được hỗ trợ. Đội xác nhận kho đích nhận thời hạn giữ của cả hai luật."),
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
      ["“I’d separate the backup account and keys, protect retention and monitor deletion attempts. I’d also rehearse recovery with credentials that still work if production is compromised.”", "“Em tách tài khoản sao lưu và khoá, bảo vệ thời hạn giữ rồi giám sát lệnh xoá. Em còn diễn tập với thông tin đăng nhập vẫn dùng được nếu production bị chiếm.”"]],
    [["What do you check every morning?", "Em kiểm gì mỗi sáng?"],
      ["“I compare expected resources with actual points, then check the destination copy jobs. I look at the latest validation and cleanup report before calling the plan healthy.”", "“Em so tài nguyên dự kiến với điểm phục hồi thực tế rồi kiểm tác vụ sao chép ở đích. Em xem báo cáo xác thực và dọn mới nhất trước khi kết luận kế hoạch ổn.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-9-3-route53-failover", "Measure the delay between a failed endpoint and a successful request in another region.", "Đo độ trễ từ lúc điểm cuối hỏng đến khi yêu cầu thành công ở vùng khác."),
  lien: [
    link("cloud-architecture", "cloudarch-7-3-cong-cu-dr", "Cloud Architecture · DR tools", "Cloud Architecture · Công cụ DR"),
    link("aws-devops-pro", "adp-9-1-rto-rpo", "DR · Recovery targets", "DR · Mục tiêu phục hồi"),
  ],
});
