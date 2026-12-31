import { bai, p, h, loi, soDo, chay, link } from './_chung.mjs';

export default bai({
  lead: ["At five on Friday afternoon the LabFlow team ships a small patch. Ten minutes later CodeDeploy is waiting, a CloudFormation stack cannot roll back and Auto Scaling keeps replacing new instances. The incident commander needs a diagnosis before anyone tries another release. You’ll use the first useful error to choose a log, recover a stuck stack and explain a replacement loop.","Năm giờ chiều thứ Sáu, đội LabFlow phát hành bản vá nhỏ. Mười phút sau CodeDeploy vẫn chờ, stack CloudFormation không quay lui được và Auto Scaling liên tục thay máy mới. Người chỉ huy sự cố cần chẩn đoán trước khi ai đó thử phát hành lại. Bạn sẽ dùng lỗi đầu tiên có ích để chọn log, cứu stack bị kẹt và giải thích vòng lặp thay máy."],
  noiDung: [
    h("Four places a release can fail",
      "Bốn tầng có thể làm bản phát hành hỏng"),
    p("Which of the three failures should you investigate first? If Auto Scaling never got a machine, there is no agent on it to download the patch. Start with the subnet’s available addresses, the requested instance type and access to the encryption key for its disk. Once a machine appears, the launch template tells you what was supposed to start and the <strong>user data</strong> script tells you what it tried to install on first boot.",
      "Trong ba lỗi, bạn nên điều tra lỗi nào trước? Nếu Auto Scaling chưa tạo được máy thì làm gì có agent trên đó để tải bản vá. Bạn bắt đầu bằng số địa chỉ còn trống trong subnet, loại máy đã yêu cầu và quyền dùng khoá mã hoá ổ đĩa. Khi máy đã xuất hiện, mẫu khởi chạy cho biết máy đáng lẽ được dựng thế nào, còn kịch bản <strong>user data</strong> cho biết máy đã thử cài gì lúc khởi động lần đầu."),
    p("Now suppose the machine exists but the stack is still waiting. CloudFormation manages the resources together in a <strong>stack</strong> and may be waiting for a completion signal from that machine. If the startup script failed before it could send the signal, the stack error and the waiting CodeDeploy job may both have the same cause. Line up their timestamps before assigning three separate investigations.",
      "Giờ giả sử máy đã có mà stack vẫn chờ. CloudFormation quản lý các tài nguyên chung trong một <strong>stack</strong> và có thể đang đợi tín hiệu hoàn thành từ máy ấy. Nếu kịch bản khởi động lỗi trước khi gửi tín hiệu thì lỗi stack và lượt CodeDeploy đang chờ có thể cùng một nguyên nhân. Bạn đặt các mốc giờ cạnh nhau trước khi giao ba cuộc điều tra riêng."),
    soDo("A[Release waiting] --> B[Deployment events]\n  B --> C[Agent or hook log]\n  A --> D[Stack events]\n  A --> E[Scaling activities] --> F[Instance and target health]",
      "A[Bản phát hành chờ] --> B[Sự kiện triển khai]\n  B --> C[Log agent hoặc hook]\n  A --> D[Sự kiện stack]\n  A --> E[Hoạt động co giãn] --> F[Sức khoẻ máy và đích]"),
    h("CodeDeploy on EC2",
      "CodeDeploy trên EC2"),
    p("For the CodeDeploy job, start with <code>get-deployment</code> to learn whether the whole release failed or only some targets did. Pick one failed machine and read its lifecycle events in order. The question that decides which log to open is whether the agent ever downloaded the bundle. The AWS commands here are for reading only and have not been run.",
      "Với lượt CodeDeploy, bạn bắt đầu bằng <code>get-deployment</code> để biết cả bản phát hành đã lỗi hay chỉ một số đích gặp vấn đề. Chọn một máy lỗi rồi đọc lần lượt các sự kiện vòng đời. Muốn biết nên mở log nào, bạn chỉ cần trả lời câu hỏi agent đã tải được gói chưa. Các lệnh AWS ở đây để đọc hiểu, chưa chạy."),
    p("If the bundle never arrived, open <code>codedeploy-agent.log</code> on the Linux machine to see whether the agent could reach the service and fetch the file. If it arrived, use the deployment summary under <code>deployment-root</code> to locate the attempt. Follow the group identifier, then the deployment identifier, then the logs directory to find <code>scripts.log</code>. There you can read what the failing script printed just before it stopped.",
      "Nếu gói chưa tới, bạn mở <code>codedeploy-agent.log</code> trên máy Linux để xem agent có liên lạc được với dịch vụ và lấy được tệp không. Nếu gói đã tới, bạn dùng log tổng hợp dưới <code>deployment-root</code> để tìm đúng lượt triển khai. Lần theo mã nhóm, rồi mã lượt triển khai, rồi thư mục logs để tới <code>scripts.log</code>. Ở đó bạn đọc được kịch bản lỗi đã in gì ngay trước khi dừng."),
    p("If the agent is silent, check its process and the instance profile that supplies credentials. After a profile change, verify which identity the process uses and whether credentials have refreshed. Check access to the revision in S3 and the required service endpoints. A private subnet needs an appropriate network path, such as configured endpoints or a working outbound route.",
      "Nếu agent im lặng, kiểm tra tiến trình và instance profile cấp thông tin xác thực. Sau khi đổi profile, xác minh tiến trình dùng danh tính nào và thông tin xác thực đã làm mới chưa. Kiểm tra quyền đọc bản phát hành trong S3 cùng các điểm dịch vụ cần thiết. Nếu máy nằm trong subnet riêng, bạn thử xem từ máy có tới được S3 và CodeDeploy qua các endpoint đã cấu hình hoặc tuyến ra Internet không."),
    p("A successful download can still leave the patch waiting to be installed. In <code>appspec.yml</code>, compare the destination with the files already there. If the policy disallows overwriting, an old file at the same path can stop the install. Find out which process owns it before choosing to overwrite it, since it may contain settings the new release still needs.",
      "Tải gói thành công rồi mà bản vá vẫn có thể chưa cài được. Trong <code>appspec.yml</code>, bạn so đường dẫn đích với các tệp có sẵn trên máy. Nếu chính sách cấm ghi đè, một tệp cũ trùng đường dẫn có thể chặn cả lượt cài. Bạn tìm xem tiến trình nào sở hữu tệp trước khi chọn ghi đè, vì trong đó có thể còn cấu hình mà bản mới cần."),
    p("What if the failure occurs while stopping the old service? CodeDeploy calls a lifecycle script known as a <strong>hook</strong> at that point. Check the exit code and timeout in the script log, then look for missing execute permission or Windows line endings. For <code>ApplicationStop</code>, CodeDeploy uses the previous successful revision when available, which explains why changing the script in the new bundle can leave the same error in place.",
      "Nếu lỗi xảy ra lúc dừng dịch vụ cũ thì sao? Tới bước đó CodeDeploy gọi kịch bản vòng đời gọi là <strong>hook</strong>. Bạn xem mã thoát và thời gian chờ trong log kịch bản rồi tìm lỗi thiếu quyền thực thi hoặc ký tự xuống dòng kiểu Windows. Với <code>ApplicationStop</code>, CodeDeploy dùng chỉ dẫn của bản thành công trước nếu có, nên sửa kịch bản trong gói mới vẫn có thể gặp lại đúng lỗi cũ."),
    loi("An engineer ignores a stop failure because the new version contains a fix. The previous process may still own the listening socket or be handling requests. Verify that the old service has stopped safely before proceeding.",
      "Kỹ sư bỏ qua lỗi dừng vì nghĩ bản mới đã có bản sửa. Tiến trình cũ có thể vẫn giữ điểm lắng nghe hoặc đang xử lý yêu cầu. Xác minh dịch vụ cũ đã dừng an toàn trước khi tiếp tục."),
    h("Recovering a CloudFormation stack",
      "Cứu stack CloudFormation"),
    p("Imagine a renovation that fails halfway through. The builders try to restore the original room but a fixture has already been removed. UPDATE_ROLLBACK_FAILED means CloudFormation could not finish restoring the previous state after an update failed. The initial failure and the rollback failure may have different causes.",
      "Hình dung công trình sửa nhà hỏng giữa chừng. Thợ cố khôi phục phòng cũ nhưng một thiết bị đã bị tháo. UPDATE_ROLLBACK_FAILED nghĩa là CloudFormation không hoàn tất khôi phục trạng thái trước sau khi cập nhật lỗi. Lỗi ban đầu và lỗi quay lui có thể khác nguyên nhân."),
    p("Run through the events returned by <code>describe-stack-events</code> from oldest to newest. Suppose the role update fails and the worker update is cancelled a moment later. The cancellation tells you little about the cause, so read the role’s failure reason first. Then find where rollback started and read the first failure after that point, which may name an entirely different resource.",
      "Bạn đọc các sự kiện từ <code>describe-stack-events</code> theo thứ tự cũ tới mới. Giả sử cập nhật vai trò thất bại rồi ít giây sau cập nhật máy xử lý bị huỷ. Dòng huỷ ít cho biết nguyên nhân nên bạn đọc lý do lỗi của vai trò trước. Sau đó tìm mốc bắt đầu quay lui rồi đọc lỗi đầu tiên sau mốc ấy, có thể liên quan tới một tài nguyên hoàn toàn khác."),
    p("If someone removed the queue by hand, first find out whether you can restore the missing dependency. Once the cause is fixed, <code>continue-update-rollback</code> lets CloudFormation resume. Only if restoration is impossible should you consider <code>resources-to-skip</code> for the smallest set of eligible resources that failed during rollback. CloudFormation can mark them complete even though the live configuration still differs from the template, so reconcile the difference before the next update.",
      "Nếu ai đó xoá tay hàng đợi, bạn tìm xem có khôi phục được thành phần đang thiếu không. Khi đã xử lý nguyên nhân, <code>continue-update-rollback</code> cho CloudFormation tiếp tục quay lui. Chỉ khi không thể phục hồi mới cân nhắc <code>resources-to-skip</code> cho ít tài nguyên nhất có đủ điều kiện và đã lỗi trong lúc quay lui. CloudFormation có thể đánh dấu chúng hoàn tất dù cấu hình thật còn khác mẫu, nên bạn cần xử lý chênh lệch trước lần cập nhật sau."),
    p("DELETE_FAILED is a different situation. A bucket may still contain objects or a network interface may depend on a security group. Check the dependency and data ownership before attempting deletion again. Retaining a resource during deletion leaves it outside the deleted stack, so assign ownership and track any continuing charges.",
      "DELETE_FAILED là tình huống khác. Bucket có thể còn đối tượng hoặc giao diện mạng còn phụ thuộc nhóm bảo mật. Kiểm tra phụ thuộc và chủ dữ liệu trước khi thử xoá lại. Giữ tài nguyên khi xoá stack khiến nó tồn tại ngoài stack đã xoá nên cần giao người quản lý và theo dõi phí còn phát sinh."),
    h("Why the new instance keeps disappearing",
      "Vì sao máy mới cứ biến mất?"),
    p("If no instance launches, start with Auto Scaling activities. Read the failure reason and check subnet capacity, instance availability, the launch template and KMS access for the service role when encrypted volumes are involved. If an instance launches and then disappears, compare its startup timeline with the health checks.",
      "Nếu không máy nào khởi chạy, bắt đầu ở hoạt động Auto Scaling. Đọc lý do lỗi rồi kiểm tra sức chứa subnet, khả năng cấp máy, mẫu khởi chạy và quyền KMS của vai trò dịch vụ khi dùng ổ mã hoá. Nếu máy tạo xong rồi biến mất, so dòng thời gian khởi động với kiểm tra sức khoẻ."),
    p("Imagine hiring a cook who needs three minutes to get the kitchen ready, then dismissing each new cook after one minute. In LabFlow the startup script takes 180 seconds, but the <strong>health check grace period</strong> lasts only 60. If the group uses load balancer checks, it can replace the machine after that grace period while the application is still starting. The next machine starts the same three-minute job from scratch.",
      "Bạn hình dung quán thuê đầu bếp cần ba phút chuẩn bị bếp, nhưng cứ sau một phút lại cho người mới nghỉ. Ở LabFlow, kịch bản khởi động mất 180 giây mà <strong>khoảng ân hạn kiểm tra sức khoẻ</strong> chỉ dài 60 giây. Nếu nhóm dùng kết quả kiểm tra của bộ cân bằng tải, nó có thể thay máy khi hết ân hạn trong lúc ứng dụng vẫn đang khởi động. Máy tiếp theo lại bắt đầu công việc ba phút ấy từ đầu."),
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
    p("The first three rows give time, phase, status and reason, newest first. Sorting by the first column puts the role failure before the cancellation, and the loop finds the first failed row for each phase. The final loops try two grace periods with a working and a broken path. At 240 seconds the application has had time to start, but the model keeps the machine only when the path also works.",
      "Ba hàng đầu lần lượt ghi thời điểm, giai đoạn, trạng thái và lý do, với hàng mới nhất ở trên. Sắp theo cột đầu đưa lỗi vai trò lên trước dòng huỷ, rồi vòng lặp tìm hàng lỗi đầu tiên của từng giai đoạn. Hai vòng cuối thử hai khoảng ân hạn với đường kiểm tra đúng và đường hỏng. Đến giây 240, ứng dụng đã đủ thời gian khởi động nhưng mô hình chỉ giữ máy khi đường kiểm tra cũng hoạt động."),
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
      ["“I’d compare scaling activities with startup logs and target health. If startup takes longer than the grace period, I’d test a window that covers the measured startup time. If the target never becomes healthy, I’d fix the application or health check first.”","“Em so hoạt động co giãn với log khởi động và sức khoẻ đích. Nếu khởi động dài hơn ân hạn, em thử khoảng ân hạn dài hơn thời gian khởi động đo được. Nếu đích mãi không khoẻ, em sửa ứng dụng hoặc kiểm tra sức khoẻ trước.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-7-1-cloudtrail", "Trace the API activity behind a change with CloudTrail.", "Lần theo hoạt động API phía sau thay đổi bằng CloudTrail."),
  lien: [link("aws-devops-pro", "adp-4-3-run-command-automation", "Runbooks · Diagnostic steps", "Runbook · Bước chẩn đoán"),
    link("incident-response", "ir-4-5-dong-thoi-gian", "Incident timeline", "Dòng thời gian sự cố")],
});
