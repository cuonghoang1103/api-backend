import { bai, h, p, loi, soDo, mau, chay, link } from './_chung.mjs';

export const baiHoc = bai({
  lead: ["At 09:00 the LabFlow team discovers that the submission database has been overwritten and the backup job has already copied the damaged state. The dashboard still shows a successful backup. You need to find an earlier copy, establish that it survived and restore it without trusting the affected server. This lesson walks through the design and a recovery rehearsal.", "Lúc 09:00, đội LabFlow phát hiện cơ sở dữ liệu bài nộp bị ghi đè và tác vụ sao lưu đã chép cả trạng thái hỏng. Bảng giám sát vẫn báo sao lưu thành công. Bạn cần tìm bản cũ hơn, xác định nó còn nguyên và phục hồi mà không phải tin máy chủ bị ảnh hưởng. Bài này hướng dẫn thiết kế hệ thống và diễn tập khôi phục."],
  noiDung: [
    h("Which copy would you trust?", "Bạn tin được bản sao nào?"),
    p("A backup is useful when it lets you recover a state from before the damage. A mirror that immediately follows every change can reproduce a deletion or a file encrypted by ransomware just as faithfully as a legitimate edit. Keep several recovery points, with enough history to cover the time it might take the team to notice the problem.", "Bản sao lưu có ích khi giúp bạn lấy lại trạng thái trước lúc hỏng. Bản đồng bộ theo sát mọi thay đổi có thể chép cả lần xoá hay tệp bị mã độc tống tiền mã hoá y như một lần sửa hợp lệ. Bạn giữ nhiều điểm phục hồi với lịch sử đủ dài để bao phủ khoảng thời gian đội có thể cần mới phát hiện vấn đề."),
    p("Suppose the team can tolerate losing at most four hours of submissions. That is its recovery point objective, or RPO. If the service must return within two hours of the incident, that is its recovery time objective, or RTO. The first target drives the frequency of usable recovery points, while the second drives the speed of the restore process.", "Giả sử đội chấp nhận mất tối đa bốn giờ bài nộp. Đó là mục tiêu điểm phục hồi (RPO). Nếu dịch vụ phải trở lại trong hai giờ kể từ sự cố thì đó là mục tiêu thời gian phục hồi (RTO). Mục tiêu đầu quyết định tần suất cần có điểm phục hồi dùng được, còn mục tiêu sau quyết định tốc độ khôi phục."),
    p("A backup every hour gives you twelve candidates over half a day. If the corruption started at midnight and the team noticed at nine, the newest clean copy may still be more than nine hours old. Retention gives you a chance to recover, while early detection helps you meet the target for lost work.", "Sao lưu mỗi giờ cho bạn mười hai bản ứng viên trong nửa ngày. Nếu dữ liệu bắt đầu hỏng lúc nửa đêm và đội nhận ra lúc chín giờ, bản sạch gần nhất vẫn có thể đã hơn chín giờ tuổi. Lưu giữ cho bạn cơ hội phục hồi, còn phát hiện sớm giúp đạt mục tiêu về lượng công việc bị mất."),
    h("Versions and retention", "Phiên bản và thời hạn giữ"),
    p("S3 Versioning preserves multiple versions of an object under the same key. A normal deletion can add a delete marker, which hides the current object from an ordinary read. An earlier version may still be available by its identifier. A principal allowed to delete specific versions can remove them unless another control prevents it.", "S3 Versioning giữ nhiều phiên bản của đối tượng dưới cùng khoá. Lệnh xoá thông thường có thể thêm dấu xoá (delete marker), khiến lượt đọc bình thường không thấy đối tượng hiện tại. Phiên bản cũ có thể vẫn lấy được qua mã định danh. Principal được phép xoá phiên bản cụ thể có thể xoá chúng nếu không có lớp kiểm soát khác ngăn lại."),
    p("Object Lock adds retention to individual versions in a versioned bucket. The idea is write once, read many, often shortened to WORM. A new version can still become current, so the recovery procedure needs to identify the protected version it intends to read. Keep a catalogue of backup identifiers, creation times and the data each backup covers.", "Object Lock bổ sung thời hạn giữ cho từng phiên bản trong bucket có bật quản lý phiên bản. Nguyên tắc là ghi một lần, đọc nhiều lần (WORM). Phiên bản mới vẫn có thể thành bản hiện tại nên quy trình phục hồi cần nhận diện phiên bản được bảo vệ muốn đọc. Bạn giữ danh mục mã bản sao, thời điểm tạo và dữ liệu mỗi bản bao phủ."),
    p("<strong>Storage and retained versions can incur charges, and some retention decisions cannot be reversed.</strong> Before creating a real bucket or applying a lock, estimate the volume over the full retention period. Plan deletion of test versions after the lock expires and remove unused storage only when the test data is no longer needed. The exercise here uses local records and creates no cloud resources.", "<strong>Kho và phiên bản được giữ có thể tính phí, một số quyết định lưu giữ không đảo ngược được.</strong> Trước khi tạo bucket thật hoặc áp khoá, bạn ước lượng dung lượng suốt thời hạn giữ. Lên kế hoạch xoá phiên bản thử sau khi hết khoá và dọn kho không dùng khi dữ liệu thử đã hết nhu cầu. Bài thực hành ở đây chỉ dùng bản ghi cục bộ và không tạo tài nguyên cloud."),
    p("Governance mode allows authorised exceptions under specific conditions. Compliance mode prevents deletion or shortening the retention of a protected version during its retention period, even by account root. A legal hold is a separate control that can remain until an authorised party removes it. Decide which requirement you have with the data owner before selecting a mode.", "Chế độ Governance cho phép ngoại lệ được uỷ quyền trong điều kiện cụ thể. Compliance ngăn xoá hoặc rút ngắn thời hạn của phiên bản được bảo vệ trong thời gian giữ, kể cả với root tài khoản. Legal hold là lớp riêng có thể kéo dài tới khi bên được phép gỡ. Bạn xác định yêu cầu cùng chủ dữ liệu trước khi chọn chế độ."),
    p("This example describes a default retention configuration for review. The rule selects governance mode and a period of 30 days for new versions covered by that default. Check the actual retention recorded on each required version. A default applied today provides no evidence that last month’s copies were protected.", "Ví dụ này mô tả cấu hình lưu giữ mặc định để đọc hiểu. Rule chọn chế độ governance và thời hạn 30 ngày cho phiên bản mới thuộc mặc định đó. Bạn kiểm thời hạn thực tế ghi trên từng phiên bản cần giữ. Mặc định áp hôm nay chưa chứng minh bản sao tháng trước đã được bảo vệ."),
    mau("json", "{\n  \"ObjectLockEnabled\":\"Enabled\",\n  \"Rule\":{\"DefaultRetention\":{\n    \"Mode\":\"GOVERNANCE\",\n    \"Days\":30\n  }}\n}"),
    h("Keep recovery authority separate", "Tách quyền phục hồi"),
    soDo("A[Production database] --> B[Backup writer]\n  B --> C[Protected archive]\n  C --> D[Isolated restore]\n  D --> E[Application checks]", "A[Cơ sở dữ liệu production] --> B[Tiến trình ghi bản sao]\n  B --> C[Kho được bảo vệ]\n  C --> D[Phục hồi cô lập]\n  D --> E[Kiểm ứng dụng]"),
    p("Give the backup writer only the operations required to deliver a copy. Keep deletion, retention changes and recovery administration under a separate identity in a separate account. A compromised production machine should have no access to a master backup credential. Review any cross-account trust that could put those privileges back on the machine.", "Bạn chỉ cấp cho tiến trình sao lưu thao tác cần để chuyển bản sao. Quyền xoá, thay đổi thời hạn giữ và quản trị phục hồi thuộc danh tính riêng trong tài khoản khác. Máy production bị chiếm quyền không nên truy cập được khoá tổng sao lưu. Bạn rà quan hệ tin cậy xuyên tài khoản có thể đưa các quyền ấy trở lại máy."),
    loi("A team locks every backup version but keeps the only decryption key under production administration. When the key becomes unavailable, the archive still contains every file and the recovery team cannot read any of them. Protect the key lifecycle and test access through the recovery identity.", "Có đội khoá mọi phiên bản sao lưu nhưng giữ khoá giải mã duy nhất dưới quyền quản trị production. Khi khoá không dùng được, kho vẫn còn đủ tệp mà đội phục hồi không đọc được tệp nào. Bạn bảo vệ vòng đời khoá và thử truy cập qua danh tính phục hồi."),
    p("A separate account also helps preserve the evidence needed to choose a recovery point. Send audit records to a protected log bucket and monitor missing deliveries. Record changes to retention, backup failures and access to recovery credentials. Keep the log reader separate from the writer so an investigator can review the timeline independently.", "Tài khoản riêng cũng giúp giữ bằng chứng để chọn điểm phục hồi. Bạn chuyển bản ghi kiểm toán vào bucket log được bảo vệ và giám sát lúc log ngừng tới. Ghi lại thay đổi thời hạn giữ, sao lưu lỗi và truy cập thông tin xác thực phục hồi. Bạn tách người đọc log khỏi bên ghi để người điều tra xem dòng thời gian độc lập."),
    h("Rehearse a real restore", "Diễn tập phục hồi thật"),
    p("Choose a known recovery point and restore it to a clean, isolated environment. Keep outbound notifications and scheduled jobs disabled so the test cannot send messages to real users or update live records. Verify that the application can read a submission, that the associated file exists and that the owner matches the restored database record.", "Bạn chọn điểm phục hồi đã biết rồi khôi phục vào môi trường sạch, cô lập. Tắt thông báo gửi ra và tác vụ theo lịch để phép thử không gửi thư cho người dùng thật hay sửa bản ghi đang chạy. Bạn xác minh ứng dụng đọc được bài nộp, tệp đi kèm còn tồn tại và chủ sở hữu khớp bản ghi cơ sở dữ liệu đã phục hồi."),
    p("For LabFlow, the database and the object store have to agree on the same point in time. If the restored database lists 240 submissions and the archive contains only 239 corresponding files, identify the missing submission before opening the site. The difference could be an incomplete copy or a file that arrived after the selected storage snapshot. Record the discrepancy and decide whether another recovery point offers a more consistent result.", "Với LabFlow, cơ sở dữ liệu và kho đối tượng cần khớp nhau tại cùng điểm thời gian. Nếu cơ sở dữ liệu phục hồi ghi 240 bài nộp mà kho chỉ có 239 tệp tương ứng, bạn tìm bài còn thiếu trước khi mở lại trang. Có thể bản sao chưa đầy đủ hoặc tệp đến sau thời điểm chụp kho đã chọn. Bạn ghi chênh lệch rồi xem điểm phục hồi khác có cho kết quả nhất quán hơn không."),
    p("Measure from the moment the team starts the recovery procedure until the application checks pass. A database restore that takes 40 minutes and a file reconciliation that takes another 95 minutes already exceed a two-hour target. Record the bottleneck, assign an owner and repeat the drill after the change. A successful storage operation is only one step in that measurement.", "Bạn đo từ lúc đội bắt đầu quy trình phục hồi tới khi phép kiểm ứng dụng đạt. Khôi phục cơ sở dữ liệu mất 40 phút rồi đối soát tệp thêm 95 phút đã vượt mục tiêu hai giờ. Bạn ghi điểm nghẽn, giao người phụ trách và diễn tập lại sau khi sửa. Thao tác kho thành công chỉ là một bước trong phép đo ấy."),
    p("At the end, remove the isolated working copies according to the test plan and preserve the report. Include the version recovered, the age of the data, the time taken and the checks that failed. The next person on duty should be able to repeat the exercise with that record and the approved recovery instructions.", "Cuối buổi, bạn xoá bản làm việc cô lập theo kế hoạch thử và giữ báo cáo. Ghi phiên bản đã lấy lại, tuổi dữ liệu, thời gian thực hiện và phép kiểm thất bại. Người trực tiếp theo cần có thể lặp lại buổi thử từ bản ghi ấy và hướng dẫn phục hồi đã duyệt."),
  ],
  may: true, phut: 35,
  viec: [
    ["Run restore.js with Node. The records describe one day and use verified test flags. Mark why each newer copy fails the team’s selection criteria.", "Chạy restore.js bằng Node. Bản ghi mô tả cùng một ngày và dùng cờ kiểm thử đã xác minh. Bạn đánh dấu lý do từng bản mới hơn trượt tiêu chí chọn của đội."],
    ["Change the key status for v2 after a fictional recovery test. Recalculate the two objectives and explain why repairing key access only changes one result in this model.", "Đổi trạng thái khoá của v2 sau phép thử phục hồi giả định. Bạn tính lại hai mục tiêu và giải thích vì sao sửa quyền dùng khoá chỉ đổi một kết quả trong mô hình này."],
    ["Add a protected copy with unknown integrity and a separate result for the application check. Write a short handover explaining when the service may return to users.", "Thêm bản được bảo vệ nhưng chưa rõ toàn vẹn và kết quả riêng cho phép kiểm ứng dụng. Bạn viết bàn giao ngắn giải thích lúc nào có thể mở lại dịch vụ cho người dùng."],
  ],
  giai: [
    chay(`const copies = JSON.parse(
  '[' +
  '  {' +
  '    "version": "v3",' +
  '    "hour": 8,' +
  '    "clean": false,' +
  '    "locked": true,' +
  '    "keyReady": true' +
  '  },' +
  '  {' +
  '    "version": "v2",' +
  '    "hour": 6,' +
  '    "clean": true,' +
  '    "locked": true,' +
  '    "keyReady": false' +
  '  },' +
  '  {' +
  '    "version": "v1",' +
  '    "hour": 4,' +
  '    "clean": true,' +
  '    "locked": true,' +
  '    "keyReady": true' +
  '  }' +
  ']'
);
const incident = 9;
const candidates = copies.filter(copy =>
  copy.hour <= incident && copy.clean && copy.locked && copy.keyReady
);
candidates.sort((a,b) => b.hour - a.hour);
const chosen = candidates[0];
if (!chosen) console.log("no verified candidate");
else {
  const age = incident - chosen.hour;
  console.log(chosen.version, age, "hours old");
  console.log(age <= 4 ? "RPO met" : "RPO missed");
}
const elapsed = 40 + 95;
console.log(elapsed, "minutes", elapsed <= 120 ? "RTO met" : "RTO missed");`, "v1 5 hours old\nRPO missed\n135 minutes RTO missed"),
    p("The latest copy contains damaged data and the next one lacks usable key access. The selected version is five hours old, missing the four-hour objective, and the restore takes 135 minutes. With v2 available, the age drops to three hours while the timed steps remain unchanged. Require positive evidence of integrity and successful application checks before returning service.", "Bản mới nhất chứa dữ liệu hỏng, bản kế thiếu quyền dùng khoá. Phiên bản được chọn đã năm giờ tuổi, trượt mục tiêu bốn giờ, còn khôi phục mất 135 phút. Khi dùng được v2, tuổi giảm còn ba giờ trong khi các bước tính thời gian vẫn như cũ. Bạn yêu cầu bằng chứng rõ về toàn vẹn và phép kiểm ứng dụng thành công trước khi mở lại dịch vụ."),
  ],
  tuKiem: [
    [["Does versioning guarantee immutability?", "Quản lý phiên bản có bảo đảm bất biến không?"], ["A permitted caller may still delete a specific version. Retention controls protect the versions that need to survive.", "Bên gọi có quyền vẫn có thể xoá phiên bản cụ thể. Kiểm soát lưu giữ bảo vệ phiên bản cần tồn tại."]],
    [["Can a locked version contain damaged data?", "Phiên bản bị khoá có thể chứa dữ liệu hỏng không?"], ["Yes. Retention preserves what was written, so the team still needs a verified clean recovery point.", "Có. Cơ chế giữ bảo tồn thứ đã ghi nên đội vẫn cần điểm phục hồi sạch đã xác minh."]],
    [["Why keep a version identifier?", "Vì sao giữ mã phiên bản?"], ["A newer version or delete marker may hide the intended copy. The identifier tells the recovery team which version to read.", "Phiên bản mới hay dấu xoá có thể che bản cần lấy. Mã phiên bản cho đội phục hồi biết phải đọc bản nào."]],
    [["What does a successful backup report omit?", "Báo cáo sao lưu thành công bỏ sót gì?"], ["It may only confirm delivery. A restore test establishes whether the data and keys support an actual recovery.", "Nó có thể chỉ xác nhận chuyển dữ liệu. Phép thử phục hồi cho biết dữ liệu và khoá có giúp khôi phục thật được không."]],
  ],
  phongVan: [
    [["How would you protect backups from ransomware?", "Bạn bảo vệ bản sao trước mã độc tống tiền thế nào?"], ["“I’d isolate the archive and recovery credentials, retain protected versions and monitor delivery. Then I’d restore a known clean version with the recovery team to prove we can use it.”", "“Em tách kho và thông tin xác thực phục hồi, giữ phiên bản được bảo vệ rồi giám sát chuyển bản sao. Sau đó em cùng đội phục hồi lấy lại bản sạch đã biết để chứng minh dùng được.”"]],
    [["What would you report after a failed drill?", "Bạn báo gì sau diễn tập thất bại?"], ["“I’d report the age of the recovered data and the time until the application worked. I’d identify the step that missed our target and schedule a repeat test after the fix.”", "“Em báo tuổi dữ liệu lấy lại và thời gian tới lúc ứng dụng hoạt động. Em chỉ ra bước khiến đội trượt mục tiêu rồi hẹn thử lại sau khi sửa.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-4-1-neu-da-hoc-web", "4.1 — If you took Web Security: where secrets must never live (recap)", "4.1 — Nếu đã học Bảo mật web: nơi bí mật không được ở (nhắc lại)"),
  lien: [
    link("incident-response", "ir-8-4-dien-tap-phuc-hoi", "Recovery drills", "Diễn tập phục hồi"),
    link("cloud-aws", "aws-2-5-phien-ban-vong-doi", "Versioning and lifecycle", "Phiên bản và vòng đời"),
  ],
});
