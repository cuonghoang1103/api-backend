import { bai, h, p, loi, mau, link, soDo } from "./_chung.mjs";

export default bai({
lead: ["On Friday afternoon a reviewer sees a one-line change to the identifier of the LabFlow order database. The application could end up pointing at a fresh database with no orders. You’ll decide whether to approve the update, investigate a manual firewall change and recover a stack when even the attempt to undo an update fails.",
    "Chiều thứ Sáu, người duyệt thấy một dòng đổi mã định danh cơ sở dữ liệu đơn hàng LabFlow. Ứng dụng có thể trỏ sang cơ sở dữ liệu mới chưa có đơn nào. Bạn sẽ quyết định có duyệt cập nhật hay không, điều tra lần sửa tay tường lửa và cứu stack khi cả thao tác quay lui cũng lỗi."],
  noiDung: [
    h("Read the estimate before the work starts", "Đọc dự toán trước khi thi công"),
    p("A change set is like a contractor’s estimate. Check the resource documentation first to learn the effect of each property. No interruption means an in-place change such as a tag update. Some interruption means the service may pause, for example during a resize. Replacement means the physical resource changes, usually with a new one created before the old one is removed.",
      "Change set giống dự toán của thợ. Bạn tra tài liệu tài nguyên trước để biết tác động từng thuộc tính. No interruption là sửa tại chỗ như đổi nhãn. Some interruption nghĩa là dịch vụ có thể tạm ngừng, chẳng hạn khi đổi cỡ máy. Replacement là đổi tài nguyên vật lý, thường tạo bản mới trước khi bỏ bản cũ."),
    p("Then read the actual proposal. For a modified resource, Replacement can be True, False or Conditional. Conditional means you should plan for a possible replacement. False tells you nothing about whether the new firewall rule is acceptable. An estimate also cannot guarantee that permissions, quotas and names will allow the operation to succeed.",
      "Sau đó bạn đọc đề xuất thực tế. Với tài nguyên được sửa, Replacement có thể là True, False hoặc Conditional. Gặp Conditional thì cần chuẩn bị khả năng thay thế. False chưa cho biết luật tường lửa mới có chấp nhận được không. Bản dự toán cũng không đảm bảo quyền, hạn mức và tên sẽ cho phép thao tác thành công."),
    p("The following AWS commands are for reading only and were not run. They assume a deployed stack and a revised file. Executing a plan could incur charges for overlapping resources and snapshots. Before any real maintenance, agree on how to retire the old resource and clean up temporary copies after testing recovery.",
      "Các lệnh AWS sau chỉ để đọc hiểu, chưa chạy. Ví dụ giả định có stack đã triển khai và tệp mới. Thực thi kế hoạch có thể phát sinh phí do tài nguyên chạy chồng và bản chụp. Trước khi bảo trì thật, đội cần thống nhất cách ngừng tài nguyên cũ và dọn bản tạm sau khi thử khôi phục."),
    mau("bash", `aws cloudformation create-change-set --stack-name labflow-prod --change-set-name review --change-set-type UPDATE --template-body file://data.yml --include-nested-stacks
aws cloudformation describe-change-set --stack-name labflow-prod --change-set-name review
aws cloudformation delete-change-set --stack-name labflow-prod --change-set-name review`),
    p("The first line requests an update preview including nested stacks. Wait for it to finish, then use the second line to inspect the details, following child change sets where applicable. Suppose the security group shows False and ProdDB shows True after an availability zone change. The third line discards the proposal. For an approved replacement you would still need a data migration and a cutover plan.",
      "Dòng đầu xin bản xem trước cập nhật gồm stack lồng. Đợi xong rồi dùng dòng hai đọc chi tiết, lần theo change set con khi có. Giả sử nhóm bảo mật báo False còn ProdDB báo True do đổi vùng khả dụng. Dòng ba huỷ đề xuất. Ngay cả khi được duyệt thay thế, đội vẫn cần kế hoạch chuyển dữ liệu và chuyển ứng dụng."),
    h("Compare the ledger with the shelves", "Đối chiếu sổ với hàng trên kệ"),
    p("A standard preview compares proposed settings with the previous deployment. Suppose someone opened SSH to the internet at midnight and the template still describes private access. A separate inventory check called drift detection compares supported live properties with explicitly configured values. A drift-aware change set using REVERT_DRIFT adds the live state to the comparison for supported resources and can propose reverting manual edits.",
      "Bản xem trước thông thường so cấu hình đề xuất với lần triển khai trước. Giả sử nửa đêm có người mở SSH ra Internet còn mẫu vẫn mô tả truy cập riêng. Phát hiện sai lệch (drift detection) kiểm kê riêng bằng cách so thuộc tính thực tế được hỗ trợ với giá trị đã khai rõ. Change set có xét sai lệch dùng REVERT_DRIFT đưa hiện trạng vào phép so cho tài nguyên được hỗ trợ và có thể đề xuất hoàn tác sửa tay."),
    p("Start with detect-stack-drift and poll describe-stack-drift-detection-status using the returned identifier. When the check finishes, read describe-stack-resource-drifts. IN_SYNC means the checked values match, MODIFIED points to changed values, DELETED means the resource is missing and NOT_CHECKED leaves an evidence gap. Check child stacks separately and remember that unreadable secrets and implicit defaults may escape comparison.",
      "Bạn bắt đầu bằng detect-stack-drift rồi dùng mã trả về để hỏi describe-stack-drift-detection-status. Khi hoàn tất, đọc describe-stack-resource-drifts. IN_SYNC nghĩa là giá trị đã kiểm khớp, MODIFIED chỉ giá trị đổi, DELETED nghĩa là tài nguyên mất, còn NOT_CHECKED là chỗ thiếu bằng chứng. Kiểm riêng stack con và nhớ rằng bí mật không đọc được cùng mặc định ngầm có thể lọt qua."),
    loi("An operator immediately reapplies the template because drift looks like a failed deployment. That can undo an emergency fix or leave a manual edit untouched. Read the differences and use CloudTrail to identify the actor and time. Reverse an unsafe change or incorporate an approved fix into the template and verify the result.",
      "Người trực áp lại mẫu ngay vì tưởng sai lệch là triển khai lỗi. Việc đó có thể xoá bản vá khẩn hoặc bỏ sót sửa tay. Bạn đọc chênh lệch và dùng CloudTrail tìm người thao tác cùng thời điểm. Hoàn nguyên thay đổi nguy hiểm hoặc đưa bản vá đã duyệt vào mẫu rồi kiểm lại."),
    p("Drift detection reports differences. Scheduling checks with an appropriate AWS Config rule gives the team recurring evidence. The Knight Capital deployment illustrates how a single inconsistent machine can matter. For LabFlow, compare the rule on every relevant group before closing the incident.",
      "Dò lệch báo chênh lệch. Đặt lịch kiểm qua luật AWS Config phù hợp giúp đội có bằng chứng định kỳ. Sự cố triển khai Knight Capital cho thấy chỉ một máy khác cấu hình cũng có thể gây hậu quả. Với LabFlow, đội so luật trên từng nhóm liên quan trước khi đóng sự cố."),
    p("For the firewall incident, write down three values before reviewing the plan. The last deployment allowed a private network, the live rule now allows the internet and the proposed template still allows only the private network. A standard preview may show no change to that rule. With a drift-aware preview, inspect the proposed correction and confirm that the resource and property are covered.",
      "Với sự cố tường lửa, bạn ghi ba giá trị trước khi duyệt. Lần triển khai trước cho phép mạng riêng, luật đang chạy cho phép Internet, còn mẫu đề xuất vẫn chỉ cho mạng riêng. Bản xem trước thường có thể không báo đổi luật này. Với bản có xét sai lệch, bạn đọc phần sửa dự kiến rồi xác nhận tài nguyên và thuộc tính nằm trong phạm vi hỗ trợ."),
    h("Protect the database at three different moments", "Bảo vệ cơ sở dữ liệu ở ba thời điểm"),
    p("A stack policy restricts update actions on logical resources. Once attached, anything without an applicable allowance is denied. The first statement below permits updates throughout the stack. The second denies replacement and removal of ProdDB, and that denial wins. Update:Modify remains possible, so review the operational impact of in-place changes too.",
      "Chính sách stack (stack policy) giới hạn hành động cập nhật trên tài nguyên logic. Khi đã gắn, mọi thao tác thiếu quyền cho phép phù hợp đều bị từ chối. Mệnh đề đầu cho phép cập nhật toàn stack. Mệnh đề sau cấm thay và gỡ ProdDB, lệnh cấm thắng. Update:Modify vẫn được phép nên cần rà tác động sửa tại chỗ."),
    mau("json", `{
  "Statement": [
    {"Effect":"Allow","Principal":"*","Action":"Update:*","Resource":"*"},
    {"Effect":"Deny","Principal":"*","Action":["Update:Replace","Update:Delete"],
     "Resource":"LogicalResourceId/ProdDB"}
  ]
}`),
    p("Principal is the wildcard in both statements. Resource narrows the second statement to the logical identifier. For approved maintenance, use a temporary policy for that update and restrict who can change policies. Termination protection blocks direct stack deletion until disabled. It does not guard against a resource disappearing during an update.",
      "Principal dùng dấu sao ở cả hai mệnh đề. Resource thu hẹp mệnh đề sau vào mã logic. Khi bảo trì đã duyệt, đội dùng chính sách tạm cho lần cập nhật đó và giới hạn người được sửa chính sách. Termination Protection chặn xoá trực tiếp stack tới khi tắt. Nó không bảo vệ tài nguyên bị gỡ trong lần cập nhật."),
    mau("yaml", `ProdDB:
  Type: AWS::RDS::DBInstance
  DeletionPolicy: Snapshot
  UpdateReplacePolicy: Snapshot
  Properties:
    Engine: postgres
    ManageMasterUserPassword: true
    MasterUsername: labadmin`),
    p("This excerpt identifies the database and places both policies beside Type. Properties selects PostgreSQL, requests managed password storage and supplies the administrator name. The complete template also needs appropriate capacity, storage and networking. DeletionPolicy applies on removal from the template or stack deletion. UpdateReplacePolicy governs the old instance after replacement.",
      "Đoạn trích nhận diện cơ sở dữ liệu và đặt hai chính sách ngang Type. Properties chọn PostgreSQL, yêu cầu quản lý mật khẩu và đặt tên quản trị. Mẫu đầy đủ cần thêm dung lượng, lưu trữ và mạng phù hợp. DeletionPolicy áp dụng khi gỡ khỏi mẫu hoặc xoá stack. UpdateReplacePolicy chi phối máy cũ sau khi thay."),
    p("Both policies offer Delete, Retain and Snapshot for supported resources. Delete removes the resource, Retain leaves it outside stack management, and Snapshot takes a backup before removal. DeletionPolicy also offers RetainExceptOnCreate, which cleans up a resource when its creating operation rolls back. Check defaults by type, especially for standalone RDS instances and clusters.",
      "Cả hai chính sách có Delete, Retain và Snapshot với tài nguyên hỗ trợ. Delete xoá tài nguyên, Retain để lại ngoài quản lý stack, Snapshot chụp bản sao trước khi gỡ. DeletionPolicy còn có RetainExceptOnCreate để dọn tài nguyên khi thao tác tạo nó bị quay lui. Bạn kiểm mặc định theo loại, nhất là RDS độc lập và cụm."),
    p("The distinction matters when a team sets only DeletionPolicy to Snapshot. A replacement can still delete the old resource under the default replacement policy. Verify that the type supports snapshots before selecting this option. For a bucket, retention and an independent backup plan are more appropriate.",
      "Sự khác biệt quan trọng khi đội chỉ đặt DeletionPolicy là Snapshot. Lần thay thế vẫn có thể xoá tài nguyên cũ theo chính sách thay thế mặc định. Bạn kiểm loại tài nguyên có hỗ trợ bản chụp trước khi chọn. Với kho S3, giữ lại và có kế hoạch sao lưu riêng phù hợp hơn."),
    p("The Imperva incident illustrates the exposure of old snapshots. Encrypt copies, restrict access and set a retention schedule. Restoring a snapshot creates a separate recovery task. Test the restore and check which orders arrived after the snapshot before declaring the service recovered.",
      "Sự cố Imperva minh hoạ rủi ro lộ bản chụp cũ. Đội mã hoá bản sao, giới hạn truy cập và đặt lịch lưu. Khôi phục bản chụp là công việc riêng. Bạn thử khôi phục và kiểm đơn nào tới sau lúc chụp trước khi kết luận dịch vụ đã phục hồi."),
    h("Read the rollback phases in order", "Đọc các giai đoạn quay lui theo thứ tự"),
    soDo("A[Update fails] --> B[UPDATE_ROLLBACK_IN_PROGRESS]\n  B --> C[UPDATE_ROLLBACK_FAILED]\n  C --> B\n  B --> D[UPDATE_ROLLBACK_COMPLETE_CLEANUP_IN_PROGRESS]\n  D --> E[UPDATE_ROLLBACK_COMPLETE]",
      "A[Cập nhật lỗi] --> B[UPDATE_ROLLBACK_IN_PROGRESS]\n  B --> C[UPDATE_ROLLBACK_FAILED]\n  C --> B\n  B --> D[UPDATE_ROLLBACK_COMPLETE_CLEANUP_IN_PROGRESS]\n  D --> E[UPDATE_ROLLBACK_COMPLETE]"),
    p("On failed creation, default rollback moves through ROLLBACK_IN_PROGRESS to ROLLBACK_COMPLETE if successful. Delete that failed stack before retrying. In a lab you can choose to preserve failed resources for diagnosis and then clean them up. During an update, rollback triggers can use CloudWatch alarms to catch a failure during deployment or the configured monitoring window.",
      "Khi tạo lỗi, quay lui mặc định đi qua ROLLBACK_IN_PROGRESS tới ROLLBACK_COMPLETE nếu thành công. Bạn xoá stack lỗi trước khi thử lại. Trong lab có thể chọn giữ tài nguyên lỗi để chẩn đoán rồi dọn. Khi cập nhật, điều kiện kích hoạt quay lui (rollback trigger) có thể dùng báo động CloudWatch để bắt lỗi trong triển khai hoặc cửa sổ theo dõi đã đặt."),
    p("A failed update first attempts to restore the previous configuration. Cleanup of new resources can follow before completion. If restoration fails, inspect Events for the failure during rollback itself. Restore a missing permission or resolve a quota issue, then use continue-update-rollback. Only as a last resort skip the minimum eligible logical resources that failed during rollback. A skipped resource can look complete while still inconsistent.",
      "Cập nhật lỗi thì dịch vụ thử phục hồi cấu hình trước. Sau đó có thể tới bước dọn tài nguyên mới trước khi hoàn tất. Nếu phục hồi lỗi, bạn tìm sự kiện lỗi ngay trong lúc quay lui. Cấp lại quyền thiếu hoặc xử lý hạn mức rồi dùng continue-update-rollback. Chỉ khi hết cách mới bỏ qua tối thiểu tài nguyên logic đủ điều kiện đã lỗi lúc quay lui. Tài nguyên bị bỏ qua có thể báo hoàn tất dù còn lệch."),
  ],
  phut: 30,
  viec: [
    ["Write the two policy statements and both snapshot attributes from memory. Explain what happens if someone removes ProdDB and what happens if someone deletes the entire stack.", "Viết lại hai mệnh đề chính sách và hai thuộc tính chụp từ trí nhớ. Giải thích khi ai đó gỡ ProdDB và khi xoá cả stack."],
    ["Write a four-step recovery note for a failed rollback involving LegacyBucket. Include the three preview commands and a reason to discard the plan.", "Viết sổ tay cứu hộ bốn bước khi quay lui lỗi ở LegacyBucket. Ghi ba lệnh xem trước và lý do huỷ kế hoạch."],
  ],
  giai: [
    p("The policy denies removal during an update. Direct stack deletion meets termination protection if enabled, then the deletion policy applies if deletion is authorised. Compare your commands with the example and discard the plan when ProdDB shows an unexpected replacement.",
      "Chính sách chặn gỡ khi cập nhật. Xoá trực tiếp stack gặp khoá bảo vệ nếu đã bật, sau đó chính sách xoá áp dụng khi được phép xoá. Đối chiếu lệnh với ví dụ và huỷ khi ProdDB báo thay ngoài dự kiến."),
    p("First find the rollback error in Events. Next fix its cause and continue rollback without skips. If that proves impossible, check eligibility before skipping LegacyBucket. Finally compare live settings with the template, repair any differences and verify drift again before another update.",
      "Đầu tiên tìm lỗi quay lui trong Events. Tiếp theo sửa nguyên nhân và tiếp tục quay lui không bỏ qua. Nếu không thể, kiểm điều kiện trước khi bỏ qua LegacyBucket. Cuối cùng so hiện trạng với mẫu, sửa chênh lệch và kiểm lại trước lần cập nhật tiếp."),
  ],
  tuKiem: [
    [["Can False mean downtime?", "False vẫn có thể gián đoạn không?"],
      ["Yes, an in-place update can restart a service. Check the property’s update behaviour.", "Có, sửa tại chỗ có thể khởi động lại dịch vụ. Bạn tra hành vi cập nhật của thuộc tính."]],
    [["Who changed the firewall?", "Ai sửa tường lửa?"],
      ["Drift identifies the changed setting. Look for the corresponding API event in CloudTrail to trace the identity.", "Dò lệch tìm thiết lập đổi. Bạn tra sự kiện API tương ứng trong CloudTrail để lần danh tính."]],
    [["Which policy covers the old database?", "Chính sách nào áp dụng cho cơ sở dữ liệu cũ?"],
      ["UpdateReplacePolicy controls the old instance on replacement. DeletionPolicy covers removal from the stack.", "UpdateReplacePolicy xử lý máy cũ khi thay. DeletionPolicy áp dụng lúc gỡ khỏi stack."]],
    [["Why can a policy block routine updates?", "Sao chính sách có thể chặn cập nhật thường?"],
      ["An attached policy denies actions without an allowance. Check the broad Allow before changing the targeted Deny.", "Chính sách đã gắn từ chối thao tác thiếu quyền cho phép. Bạn kiểm Allow chung trước khi sửa Deny riêng."]],
  ],
  phongVan: [
    [["How do you handle a stuck rollback?", "Bạn xử lý quay lui kẹt thế nào?"],
      ["I’d find the rollback failure in Events and fix the external cause first. I’d continue rollback and only consider skipping an eligible resource if I had a reconciliation plan.", "Em tìm lỗi quay lui trong Events rồi sửa nguyên nhân bên ngoài trước. Em tiếp tục quay lui và chỉ cân nhắc bỏ qua tài nguyên đủ điều kiện khi có kế hoạch đồng bộ lại."]],
    [["How would you review a manual fix?", "Bạn duyệt bản vá tay thế nào?"],
      ["I’d ask what incident it addressed and check the live difference. If it still serves a purpose, I’d put it through review in Git and confirm the next plan preserves it.", "Em hỏi bản vá xử lý sự cố nào rồi xem chênh lệch thực tế. Nếu còn cần, em đưa vào Git để duyệt và kiểm kế hoạch tới có giữ bản vá."]],
  ],
  tiep: link("aws-devops-pro", "adp-3-4-nested-stackset", "Split the platform and distribute a baseline.", "Tách nền tảng và rải cấu hình chuẩn."),
  lien: [
    link("infrastructure-as-code", "iac-1-1-khai-bao", "Declarative infrastructure", "Hạ tầng khai báo"),
    link("cloud-aws", "aws-6-1-rds", "Amazon RDS", "Amazon RDS"),
  ],
});
