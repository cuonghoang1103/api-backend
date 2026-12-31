import { bai, p, h, loi, soDo, chay, link } from './_chung.mjs';

export default bai({
  lead: ["At five on Friday afternoon the LabFlow team ships a small patch. Ten minutes later CodeDeploy is waiting, a CloudFormation stack cannot roll back and Auto Scaling keeps replacing new instances. The incident commander needs a diagnosis before anyone tries another release. You’ll use the first useful error to choose a log, recover a stuck stack and explain a replacement loop.","Năm giờ chiều thứ Sáu, đội LabFlow phát hành bản vá nhỏ. Mười phút sau CodeDeploy vẫn chờ, stack CloudFormation không quay lui được và Auto Scaling liên tục thay máy mới. Người chỉ huy sự cố cần chẩn đoán trước khi ai đó thử phát hành lại. Bạn sẽ dùng lỗi đầu tiên có ích để chọn log, cứu stack bị kẹt và giải thích vòng lặp thay máy."],
  noiDung: [
    h("Four places a release can fail",
      "Bốn tầng có thể làm bản phát hành hỏng"),
    p("Start at the bottom with network and infrastructure. A subnet can run out of addresses, a firewall can block a connection or an encryption key can deny access. Above that, Auto Scaling must launch an instance from a launch template and run its startup instructions, known as user data. A capacity shortage can prevent the machine from appearing at all.",
      "Bắt đầu từ tầng hạ tầng và mạng. Subnet có thể hết địa chỉ, tường lửa chặn kết nối hoặc khoá mã hoá từ chối quyền. Tầng trên, Auto Scaling phải tạo máy theo mẫu khởi chạy (launch template) và chạy chỉ dẫn ban đầu gọi là user data. Thiếu năng lực cấp máy có thể khiến máy chẳng xuất hiện."),
    p("CloudFormation manages a collection of resources called a stack. It can fail on a permissions check, a resource changed by hand or a missing completion signal from an instance. Finally, CodeDeploy needs a working agent, a valid application specification and successful lifecycle scripts. Identify the first failed operation before treating every red indicator as a separate fault.",
      "CloudFormation quản lý tập tài nguyên gọi là stack. Nó có thể lỗi khi kiểm quyền, khi tài nguyên bị sửa tay hoặc khi thiếu tín hiệu hoàn thành từ máy. Cuối cùng CodeDeploy cần agent chạy được, đặc tả ứng dụng hợp lệ và kịch bản vòng đời thành công. Xác định thao tác lỗi đầu tiên trước khi coi mỗi dấu đỏ là lỗi riêng."),
    soDo("A[Release waiting] --> B[Deployment events]\n  B --> C[Agent or hook log]\n  A --> D[Stack events]\n  A --> E[Scaling activities] --> F[Instance and target health]",
      "A[Bản phát hành chờ] --> B[Sự kiện triển khai]\n  B --> C[Log agent hoặc hook]\n  A --> D[Sự kiện stack]\n  A --> E[Hoạt động co giãn] --> F[Sức khoẻ máy và đích]"),
    h("CodeDeploy on EC2",
      "CodeDeploy trên EC2"),
    p("Read the overall deployment result first. The get-deployment operation gives you the deployment status and error information. Find a failed target and inspect its lifecycle events to see whether the agent downloaded the bundle. The commands discussed here are for reading only and have not been run against AWS.",
      "Đọc kết quả triển khai tổng thể trước. Thao tác get-deployment cho biết trạng thái và thông tin lỗi. Tìm đích thất bại rồi xem sự kiện vòng đời để biết agent đã tải gói chưa. Các lệnh nêu ở đây để đọc hiểu, chưa chạy trên AWS."),
    p("On Linux, codedeploy-agent.log under the agent log directory records communication and download problems. The deployment summary log under deployment-root helps identify the relevant attempt. For a script failure, follow the deployment group and deployment identifiers into the logs directory and inspect scripts.log. Match the timestamps to the failed lifecycle event.",
      "Trên Linux, codedeploy-agent.log trong thư mục log agent ghi lỗi liên lạc và tải gói. Log tổng hợp dưới deployment-root giúp xác định lượt liên quan. Với lỗi kịch bản, lần theo mã nhóm triển khai và mã lượt triển khai tới thư mục logs rồi xem scripts.log. So mốc giờ với sự kiện vòng đời bị lỗi."),
    p("If the agent is silent, check its process and the instance profile that supplies credentials. After a profile change, verify which identity the process uses and whether credentials have refreshed. Check access to the revision in S3 and the required service endpoints. A private subnet needs an appropriate network path, such as configured endpoints or a working outbound route.",
      "Nếu agent im lặng, kiểm tra tiến trình và instance profile cấp thông tin xác thực. Sau khi đổi profile, xác minh tiến trình dùng danh tính nào và thông tin xác thực đã làm mới chưa. Kiểm tra quyền đọc bản phát hành trong S3 cùng các điểm dịch vụ cần thiết. Subnet riêng cần đường mạng phù hợp như endpoint đã cấu hình hoặc tuyến ra hoạt động."),
    p("If download succeeded but installation failed, inspect appspec.yml and the destination files. A collision with an existing file can stop installation under a disallow policy. Determine who owns the file before choosing an overwrite behaviour. For a failed hook, check executable permissions, Windows line endings, the exit code and the configured timeout.",
      "Nếu tải thành công nhưng cài lỗi, xem appspec.yml và tệp đích. Tệp đã có trùng tên có thể chặn cài đặt khi chính sách không cho ghi đè. Xác định chủ tệp trước khi chọn cách ghi đè. Với hook lỗi, kiểm tra quyền thực thi, ký tự xuống dòng Windows, mã thoát và thời gian chờ đã đặt."),
    p("A hook is a script associated with a lifecycle stage. ApplicationStop uses the previous successful revision’s instructions when available. That explains why fixing the stop script in the new bundle can leave the next attempt failing at the same point. Check the old script and plan a controlled recovery before considering an option to ignore stop failures.",
      "Hook là kịch bản gắn với một giai đoạn vòng đời. ApplicationStop dùng chỉ dẫn của bản thành công trước nếu có. Vì vậy sửa kịch bản dừng trong gói mới vẫn có thể khiến lượt sau lỗi đúng chỗ cũ. Kiểm tra kịch bản cũ rồi lập kế hoạch phục hồi có kiểm soát trước khi cân nhắc bỏ qua lỗi dừng."),
    loi("An engineer ignores a stop failure because the new version contains a fix. The previous process may still own the listening socket or be handling requests. Verify that the old service has stopped safely before proceeding.",
      "Kỹ sư bỏ qua lỗi dừng vì nghĩ bản mới đã có bản sửa. Tiến trình cũ có thể vẫn giữ điểm lắng nghe hoặc đang xử lý yêu cầu. Xác minh dịch vụ cũ đã dừng an toàn trước khi tiếp tục."),
    h("Recovering a CloudFormation stack",
      "Cứu stack CloudFormation"),
    p("Imagine a renovation that fails halfway through. The builders try to restore the original room but a fixture has already been removed. UPDATE_ROLLBACK_FAILED means CloudFormation could not finish restoring the previous state after an update failed. The initial failure and the rollback failure may have different causes.",
      "Hình dung công trình sửa nhà hỏng giữa chừng. Thợ cố khôi phục phòng cũ nhưng một thiết bị đã bị tháo. UPDATE_ROLLBACK_FAILED nghĩa là CloudFormation không hoàn tất khôi phục trạng thái trước sau khi cập nhật lỗi. Lỗi ban đầu và lỗi quay lui có thể khác nguyên nhân."),
    p("Use describe-stack-events to read resource events in time order. Find the earliest meaningful failure in each phase, including the logical resource identifier and reason. A cancelled update may simply follow another resource’s failure. Look for a missing resource, a dependency or a permission that changed outside the stack.",
      "Dùng describe-stack-events đọc sự kiện tài nguyên theo thời gian. Tìm lỗi có ý nghĩa sớm nhất trong từng giai đoạn, gồm mã logic tài nguyên và lý do. Cập nhật bị huỷ có thể chỉ là hệ quả lỗi tài nguyên khác. Tìm tài nguyên mất, phụ thuộc hoặc quyền bị đổi ngoài stack."),
    p("Correct the cause where possible and use continue-update-rollback to resume. If restoration is impossible, resources-to-skip is a last resort for eligible resources that failed during rollback. Skip the smallest necessary set. CloudFormation can mark those resources complete while their actual configuration still differs from the template. Reconcile that drift before another update.",
      "Sửa nguyên nhân nếu có thể rồi dùng continue-update-rollback để tiếp tục. Nếu không thể phục hồi, resources-to-skip là biện pháp cuối cho tài nguyên đủ điều kiện đã lỗi lúc quay lui. Chỉ bỏ qua tập nhỏ nhất cần thiết. CloudFormation có thể đánh dấu hoàn tất dù cấu hình thật còn khác mẫu. Đồng bộ sai lệch trước lần cập nhật khác."),
    p("DELETE_FAILED is a different situation. A bucket may still contain objects or a network interface may depend on a security group. Check the dependency and data ownership before attempting deletion again. Retaining a resource during deletion leaves it outside the deleted stack, so assign ownership and track any continuing charges.",
      "DELETE_FAILED là tình huống khác. Bucket có thể còn đối tượng hoặc giao diện mạng còn phụ thuộc nhóm bảo mật. Kiểm tra phụ thuộc và chủ dữ liệu trước khi thử xoá lại. Giữ tài nguyên khi xoá stack khiến nó tồn tại ngoài stack đã xoá nên cần giao người quản lý và theo dõi phí còn phát sinh."),
    h("Why the new instance keeps disappearing",
      "Vì sao máy mới cứ biến mất?"),
    p("If no instance launches, start with Auto Scaling activities. Read the failure reason and check subnet capacity, instance availability, the launch template and KMS access for the service role when encrypted volumes are involved. If an instance launches and then disappears, compare its startup timeline with the health checks.",
      "Nếu không máy nào khởi chạy, bắt đầu ở hoạt động Auto Scaling. Đọc lý do lỗi rồi kiểm tra sức chứa subnet, khả năng cấp máy, mẫu khởi chạy và quyền KMS của vai trò dịch vụ khi dùng ổ mã hoá. Nếu máy tạo xong rồi biến mất, so dòng thời gian khởi động với kiểm tra sức khoẻ."),
    p("In the lecture, startup takes 180 seconds but the health check grace period is only 60 seconds. With load balancer health checks enabled, the group can replace a still-unready instance once the grace period expires and it is deemed unhealthy. Every replacement restarts the same sequence. A longer grace period can allow startup to finish if timing is the real issue.",
      "Trong lời giảng, khởi động mất 180 giây nhưng khoảng ân hạn kiểm tra sức khoẻ chỉ 60 giây. Khi bật kiểm tra từ bộ cân bằng tải, nhóm có thể thay máy chưa sẵn sàng sau khi hết ân hạn và bị đánh giá không khoẻ. Mỗi lần thay lại bắt đầu chuỗi cũ. Tăng ân hạn có thể cho máy khởi động xong nếu nguyên nhân thật là thời gian."),
    p("Check the target group’s health path, expected response and network access. Read cloud-init-output.log for startup errors and send logs off the machine early. If you need to suspend an Auto Scaling process for diagnosis, obtain approval, protect service capacity and set a deadline to resume it. A broken health path will still fail after a longer wait.",
      "Kiểm tra đường sức khoẻ, phản hồi mong đợi và quyền mạng của nhóm đích. Đọc cloud-init-output.log tìm lỗi khởi động và gửi log ra khỏi máy sớm. Nếu cần tạm dừng tiến trình Auto Scaling để chẩn đoán, xin duyệt, bảo vệ năng lực phục vụ và đặt hạn bật lại. Đường kiểm tra sai vẫn lỗi sau khi chờ lâu hơn."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Build a local timeline with a failed update, a cancellation and a failed rollback. Place the newest record first. Find the first useful failure for each phase and identify the resource to investigate.","Dựng dòng thời gian cục bộ gồm cập nhật lỗi, huỷ và quay lui lỗi. Đặt bản ghi mới nhất trước. Tìm lỗi đầu tiên có ích trong từng giai đoạn rồi xác định tài nguyên cần điều tra."],
    ["Compare a 180-second startup with grace periods of 60 and 240 seconds. Assume one check at expiry and then repeat the comparison with a broken health path.","So khởi động 180 giây với ân hạn 60 và 240 giây. Giả sử kiểm tra một lần lúc hết hạn rồi so lại khi đường sức khoẻ hỏng."],
    ["Write a brief handover for the commander with a log to inspect, a likely cause and a verification step. Explain which observation would change your diagnosis.","Viết bàn giao ngắn cho người chỉ huy gồm log cần xem, nguyên nhân có khả năng và bước xác minh. Giải thích quan sát nào sẽ làm bạn đổi chẩn đoán."],
  ],
  giai: [
    chay(`const events = [
  [3, "rollback", "failed", "queue missing"],
  [2, "update", "cancelled", "worker"],
  [1, "update", "failed", "role denied"]
]
events.sort((a, b) => a[0] - b[0])
for (const phase of ["update", "rollback"]) {
  const failure = events.find(e => e[1] === phase && e[2] === "failed")
  console.log(phase, failure[3])
}
for (const grace of [60, 240]) {
  for (const pathOK of [true, false]) {
    const ready = grace >= 180 && pathOK
    console.log(grace, pathOK, ready ? "keep" : "replace")
  }
}`, `update role denied
rollback queue missing
60 true replace
60 false replace
240 true keep
240 false replace`),
    p("The array lists events newest first. Sorting by time puts the earliest evidence first and find selects a failed record for each phase. The nested loops compare readiness against the grace period and check that the health path works. This models one decision rather than the full load balancer schedule.",
      "Mảng liệt kê sự kiện mới nhất trước. Sắp theo thời gian đưa bằng chứng sớm nhất lên đầu và find chọn bản ghi lỗi mỗi giai đoạn. Hai vòng lặp so độ sẵn sàng với ân hạn rồi xét đường sức khoẻ. Mô hình chỉ xét một quyết định thay vì cả lịch bộ cân bằng tải."),
    p("The role caused the update failure and the missing queue blocked rollback. I would inspect stack events and check the queue’s actual state before resuming. A healthy target after 240 seconds supports the timing diagnosis. If it still fails, inspect the startup output and the target response.",
      "Vai trò gây lỗi cập nhật còn hàng đợi mất chặn quay lui. Mình sẽ xem sự kiện stack và kiểm tra trạng thái thật của hàng đợi trước khi tiếp tục. Đích khoẻ sau 240 giây ủng hộ chẩn đoán về thời gian. Nếu vẫn lỗi, xem đầu ra khởi động và phản hồi đích."),
  ],
  tuKiem: [
    [["Where do you look before download?","Xem đâu trước khi tải gói?"],
      ["Start with the agent log and connectivity. A hook log may not exist because execution never reached that stage.","Bắt đầu với log agent và kết nối. Log hook có thể chưa có vì thực thi chưa tới bước ấy."]],
    [["Why distinguish rollback failures?","Sao tách lỗi quay lui?"],
      ["The update can fail for one reason and restoration for another. A stalled rollback requires addressing the second obstacle.","Cập nhật có thể lỗi vì một lý do và phục hồi vì lý do khác. Quay lui kẹt đòi xử lý trở ngại thứ hai."]],
    [["Why reconcile skipped resources?","Sao đồng bộ tài nguyên bị bỏ qua?"],
      ["The stack can report completion despite a mismatch. A future update may depend on the configuration described in the template.","Stack có thể báo xong dù còn sai lệch. Lần cập nhật sau có thể phụ thuộc cấu hình trong mẫu."]],
    [["Can a longer grace period fix every failure?","Tăng ân hạn sửa được mọi lỗi không?"],
      ["It helps when startup is slow. A wrong health path still fails once the checks count.","Nó giúp khi khởi động chậm. Đường sức khoẻ sai vẫn lỗi khi kiểm tra bắt đầu được tính."]],
  ],
  phongVan: [
    [["How would you investigate a waiting deployment?","Em điều tra triển khai đang chờ thế nào?"],
      ["“I’d find the last completed lifecycle event. Before download I’d inspect the agent and its network and permissions. After download I’d follow the failed hook into scripts.log.”","“Em tìm sự kiện vòng đời cuối đã xong. Trước khi tải em xem agent, mạng và quyền. Sau khi tải em lần theo hook lỗi vào scripts.log.”"]],
    [["How would you stop a replacement loop?","Em chặn vòng lặp thay máy thế nào?"],
      ["“I’d compare scaling activities with startup logs and target health. If startup takes longer than the grace period, I’d test a suitable window. If the target never becomes healthy, I’d fix the application or health check first.”","“Em so hoạt động co giãn với log khởi động và sức khoẻ đích. Nếu khởi động dài hơn ân hạn, em thử cửa sổ phù hợp. Nếu đích mãi không khoẻ, em sửa ứng dụng hoặc kiểm tra sức khoẻ trước.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-7-1-cloudtrail", "Trace the API activity behind a change with CloudTrail.", "Lần theo hoạt động API phía sau thay đổi bằng CloudTrail."),
  lien: [link("aws-devops-pro", "adp-4-3-run-command-automation", "Runbooks · Diagnostic steps", "Runbook · Bước chẩn đoán"),
    link("incident-response", "ir-4-5-dong-thoi-gian", "Incident timeline", "Dòng thời gian sự cố")],
});
