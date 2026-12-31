import { bai, p, h, loi, soDo, mau, chay, link } from './_chung.mjs';

export default bai({
  lead: ["On Friday afternoon the LabFlow build is green, but the release engineer has three zip files in Downloads. Which one did QA test? A colleague approved the release in chat, but the message doesn’t name a commit. By the end of this lesson you’ll be able to follow one change from Git to production, show exactly what was approved and explain why editing a guide needn’t trigger a deployment.", "Chiều thứ sáu, bản dựng LabFlow đã xanh nhưng thư mục tải xuống của người trực có ba tệp zip. QA đã thử tệp nào? Đồng nghiệp đồng ý phát hành qua chat mà chẳng nhắc tới mã commit. Học xong bài này, bạn sẽ lần được một thay đổi từ Git tới sản xuất, chỉ ra bản đã duyệt và giải thích vì sao sửa tài liệu có thể bỏ qua triển khai."],
  noiDung: [
    h("Who does the work?",
      "Ai làm việc gì?"),
    p("In Chapter 1, CodeBuild knew how to build LabFlow and CodeArtifact knew where to find its packages. Who tells the build to start when a developer pushes a change, and who tells QA which result to test? AWS CodePipeline arranges those handovers. Think of a car factory where the car visits one workshop at a time. Each workshop is a stage, and each job inside it is an action.",
      "Ở Chương 1, CodeBuild đã biết cách dựng LabFlow, còn CodeArtifact biết tìm gói phụ thuộc ở đâu. Vậy ai báo cho máy dựng bắt đầu khi lập trình viên đẩy mã, rồi ai báo cho QA biết phải thử bản nào? AWS CodePipeline lo việc bàn giao ấy. Bạn hình dung chiếc ô tô lần lượt đi qua các phân xưởng, mỗi phân xưởng là một chặng (stage), mỗi việc trong đó là một hành động (action)."),
    p("The Source action fetches the code. Once it arrives, LabFlow can run unit tests and a security scan together by giving both actions the same runOrder. The packaging action gets a higher number because QA wants a package that has passed both checks. Build, Test, Deploy and Approval describe familiar jobs. For a job that calls another service or runs commands, look at Invoke or Compute.",
      "Hành động Source lấy mã về. Có mã rồi, LabFlow có thể chạy kiểm thử đơn vị cùng lúc với quét bảo mật bằng cách đặt cùng số runOrder cho hai việc. Bước đóng gói nhận số lớn hơn vì QA chỉ muốn nhận gói đã qua cả hai phép kiểm. Bạn sẽ gặp các nhóm Build, Test, Deploy và Approval khi dựng, thử, triển khai và duyệt bản. Nếu cần gọi dịch vụ khác hoặc chạy lệnh, bạn xem nhóm Invoke hoặc Compute."),
    soDo(" A[Git] --> B[Source]\n  B --> C[Build and checks]\n  C --> D[Approval]\n  D --> E[Deploy Prod]",
      " A[Git] --> B[Lấy nguồn]\n  B --> C[Dựng và kiểm tra]\n  C --> D[Duyệt]\n  D --> E[Triển khai sản xuất]"),
    p("Suppose the team wants to keep testing over a holiday but prevent new releases from entering Prod. Turn off the stage transition into Prod and check whether a deployment is already inside, since closing the gate won’t stop it. When you reopen the gate, the newest waiting execution continues. If the gate stayed closed for more than 30 days, a new change or a manual start is needed to get things moving again.",
      "Giả sử đội muốn tiếp tục thử bản mới trong kỳ nghỉ nhưng chưa muốn đưa bản nào vào Prod. Bạn tắt đường nối (stage transition) vào Prod rồi xem có lượt nào đã vào trong chưa, vì đóng cổng không dừng được lượt ấy. Khi mở lại, lượt mới nhất đang chờ sẽ đi tiếp. Nếu đóng quá 30 ngày, đội phải đợi thay đổi mới hoặc tự khởi chạy đường ống vì lượt cũ không tự đi tiếp nữa."),
    h("Follow the package",
      "Lần theo gói hàng"),
    p("How does Build know which of the three zip files to use? In the usual zip setup, Source puts its output, SourceOutput, in an S3 bucket called the artifact store. Build takes that exact package and leaves BuildOutput for Deploy. Each package passed between actions is an artifact, and the execution history tells you which one travelled through this run.",
      "Làm sao Build biết phải lấy tệp nào trong ba tệp zip? Với cách đóng zip thông thường, Source đặt gói SourceOutput vào bucket S3 gọi là kho tạo tác (artifact store). Build lấy đúng gói đó rồi để lại BuildOutput cho Deploy. Mỗi gói bàn giao giữa các hành động gọi là tạo tác (artifact), còn lịch sử lượt chạy cho bạn biết gói nào đã đi qua dây chuyền lần này."),
    p("For a container, the layers stay in the registry. The handoff can carry a deployment description and an image reference. Save the digest, a fingerprint of the exact image, alongside the short commit tag. That lets QA check that the bits arriving in production match the ones they exercised.",
      "Với container, các lớp ảnh nằm trong kho ảnh. Gói bàn giao có thể chứa mô tả triển khai và tham chiếu tới ảnh. Đội lưu digest, dấu vân tay của đúng ảnh ấy, cạnh thẻ rút gọn từ commit. QA nhờ đó kiểm được nội dung lên sản xuất có đúng bản đã thử."),
    p("The store uses encryption with AWS Key Management Service (KMS). For cross-account delivery, plan for a customer managed key and permission on both sides. Block public access, enable versioning and set a lifecycle rule that retains the releases you might need for recovery. Deleting yesterday’s package to save storage can make today’s rollback impossible.",
      "Kho dùng mã hoá với AWS Key Management Service (KMS). Khi phát hành chéo tài khoản, đội chuẩn bị khoá tự quản và quyền ở cả hai phía. Chặn truy cập công khai, bật lưu phiên bản và đặt luật vòng đời giữ các bản cần cho khôi phục. Xoá gói hôm qua để tiết kiệm chỗ có thể khiến hôm nay hết đường lùi."),
    h("Two bills and three ways to handle a rush",
      "Hai cách tính phí và ba cách xử lý lúc đông"),
    p("Before creating a pipeline, check the regional price page and budget for builds, storage and keys as well. The V1 meter counts active pipelines by month. V2 counts action execution minutes, with manual approvals and custom actions excluded from that meter. Two five-minute actions running together can therefore contribute ten minutes even though the clock advances by five.",
      "Trước khi tạo đường ống, bạn xem trang giá theo vùng và dự trù thêm tiền dựng, lưu trữ và khoá. V1 đếm đường ống hoạt động theo tháng. V2 đếm phút chạy hành động, trừ duyệt tay và hành động tuỳ chỉnh. Hai hành động cùng chạy năm phút có thể góp mười phút dù đồng hồ chỉ trôi qua năm phút."),
    p("Consider a pipeline that runs twenty times a month. Each run has a five-minute build and a five-minute scan, plus a one-minute deployment. That gives 220 action minutes before other steps and allowances. Waiting overnight for manual approval adds no action minutes to that total. Compare the result with one active pipeline-month when evaluating V1.",
      "Bạn xét đường ống chạy hai mươi lượt mỗi tháng. Mỗi lượt dựng năm phút, quét năm phút và triển khai một phút. Tổng cộng 220 phút hành động trước khi tính bước khác và ưu đãi. Chờ duyệt tay qua đêm không cộng phút vào tổng ấy. Khi cân nhắc V1, đội so với một tháng hoạt động của một đường ống."),
    p("LabFlow needs V2 to filter incoming changes and pass an environment name into the run. V2 also lets the team roll an eligible stage back to an earlier successful execution. That’s useful when Deploy failed, but Source cannot roll back. If you just edited the pipeline structure, executions started under the previous structure are no longer candidates. You can’t pick a rollback execution as your destination either.",
      "LabFlow cần V2 để lọc thay đổi gửi tới và truyền tên môi trường vào lượt chạy. V2 còn cho phép lùi một chặng về lượt thành công trước đó, chẳng hạn khi Deploy gặp lỗi. Riêng Source không lùi được. Nếu bạn vừa sửa cấu trúc đường ống, các lượt bắt đầu theo cấu trúc cũ không còn là đích lùi. Bạn cũng không thể chọn một lượt vốn đã là lượt lùi bản."),
    p("In the default SUPERSEDED mode a newer execution can replace one waiting between stages. Suppose release A adds a column and B assumes it exists. If A is waiting while another release occupies Deploy, B could overtake A. QUEUED preserves order at each stage, so different stages can still be busy at once.",
      "Ở chế độ mặc định SUPERSEDED, lượt mới có thể thay lượt đang chờ giữa hai chặng. Giả sử bản A thêm cột còn B giả định cột đã có. Nếu A đang chờ vì Deploy bận, B có thể vượt A. QUEUED giữ thứ tự tại từng chặng nên nhiều chặng vẫn có thể bận cùng lúc."),
    p("If each branch has its own test environment, PARALLEL lets the runs proceed independently. But what if both write to the LabFlow database? Put ordered schema changes in the same deployment stage. If another tool can modify that database, use a database lock as well because this queue only governs this pipeline.",
      "Nếu mỗi nhánh có môi trường thử riêng, bạn có thể chọn PARALLEL để các lượt chạy độc lập. Nhưng nếu cả hai cùng sửa cơ sở dữ liệu LabFlow thì sao? Đội đưa các thay đổi cần đúng thứ tự vào cùng chặng triển khai. Nếu còn công cụ khác cũng sửa được cấu trúc, đội dùng thêm khoá cơ sở dữ liệu vì hàng đợi chỉ quản lượt trong đường ống này."),
    h("Which push starts the line?",
      "Lần đẩy nào khởi động dây chuyền?"),
    p("A trigger is the rule that starts an execution. Through AWS CodeConnections, a push to a shared repository can start only the service it touches. LabFlow keeps orders and the web interface together in a monorepo. Here is a fragment of the pipeline definition for orders, for reading only and untested on AWS.",
      "Bộ kích hoạt (trigger) là luật khởi động một lượt chạy. Qua AWS CodeConnections, một lần đẩy vào kho chung có thể chỉ khởi động dịch vụ bị sửa. LabFlow đặt dịch vụ đơn hàng và giao diện web trong cùng kho (monorepo). Đây là đoạn định nghĩa đường ống cho đơn hàng, đọc hiểu, chưa chạy trên AWS."),
    mau("json", `{
  "pipelineType": "V2",
  "executionMode": "QUEUED",
  "triggers": [{
    "providerType": "CodeStarSourceConnection",
    "gitConfiguration": {
      "sourceActionName": "Source",
      "push": [
        {
          "branches": {"includes": ["main"]},
          "filePaths": {
            "includes": ["services/orders/**"],
            "excludes": ["services/orders/docs/**"]
          }
        },
        {"tags": {"includes": ["v*"]}}
      ]
    }
  }],
  "variables": [{"name": "ENV", "defaultValue": "staging"}]
}`),
    p("Read down from pipelineType and executionMode. We want V2 and a queue because order matters for the database. Under triggers, providerType identifies the connection provider and sourceActionName ties the rule to Source. The first push filter requires main and a file under services/orders. A file under docs loses to the exclusion, but a handler changed in the same commit still qualifies.",
      "Bạn đọc từ pipelineType và executionMode xuống. Đội chọn V2 và hàng đợi vì cơ sở dữ liệu cần đúng thứ tự. Trong triggers, providerType chỉ bên cung cấp kết nối, còn sourceActionName gắn luật vào hành động Source. Bộ lọc đầu trong push đòi nhánh main và một tệp dưới services/orders. Tệp trong docs bị loại, nhưng nếu cùng commit còn sửa mã xử lý đơn hàng thì tệp ấy vẫn đủ điều kiện."),
    p("The second filter is an alternative. Pushing a tag like v1.4.0 can start the pipeline independently of the branch filter. If production should run only on release tags, give it a separate trigger and restrict who can create those tags. A first push creating a branch can also miss a path filter because the service lacks a comparison.",
      "Bộ lọc thứ hai là lựa chọn độc lập. Đẩy thẻ như v1.4.0 có thể khởi động đường ống mà không qua bộ lọc nhánh. Nếu sản xuất chỉ chạy theo thẻ phát hành, đội đặt bộ kích hoạt riêng và giới hạn người được tạo thẻ. Lần đẩy đầu tạo nhánh cũng có thể trượt bộ lọc đường dẫn vì thiếu dữ liệu so sánh."),
    h("The shift sheet and the label on the box",
      "Phiếu đầu ca và nhãn trên hộp"),
    p("A pipeline variable is an instruction supplied before work starts. The last line declares ENV with a default of staging. A later action can read it as <code>#{variables.ENV}</code>. Keep the production destination fixed by configuration and permissions so changing a label cannot bypass the production gate.",
      "Biến cấp đường ống là chỉ thị có trước khi bắt đầu. Dòng cuối khai ENV mặc định là staging. Hành động sau đọc bằng <code>#{variables.ENV}</code>. Đội cố định đích sản xuất bằng cấu hình và quyền để việc đổi nhãn không giúp vượt cổng duyệt."),
    p("An action can label its own output with a namespace, a name that distinguishes it from other actions. Give the source action SourceVariables and the build action BuildVariables. The buildspec from Chapter 1 exports IMAGE_TAG, so the approval message can include <code>#{BuildVariables.IMAGE_TAG}</code>, <code>#{SourceVariables.CommitId}</code> and the execution ID <code>#{codepipeline.PipelineExecutionId}</code>.",
      "Mỗi hành động có thể đặt không gian tên (namespace) để phân biệt dữ liệu mình xuất với trạm khác. Đội đặt SourceVariables cho nguồn và BuildVariables cho lượt dựng. Buildspec Chương 1 xuất IMAGE_TAG nên lời nhắn duyệt có thể ghi <code>#{BuildVariables.IMAGE_TAG}</code>, <code>#{SourceVariables.CommitId}</code> và mã lượt chạy <code>#{codepipeline.PipelineExecutionId}</code>."),
    loi("Someone passes a database password in ENV because a runtime variable sounds private. The value can surface in execution history and audit records. Have the workload retrieve the secret using its role and replace any password already exposed.",
      "Có người truyền mật khẩu cơ sở dữ liệu qua ENV vì nghĩ biến lúc chạy là riêng tư. Giá trị có thể lộ trong lịch sử chạy và hồ sơ kiểm toán. Đội cho ứng dụng dùng role lấy bí mật và thay mật khẩu đã lộ."),
    h("A decision with a named reviewer",
      "Quyết định có người chịu trách nhiệm"),
    p("Manual approval pauses the execution. An Amazon SNS topic can notify reviewers by email or through Amazon Q Developer in chat applications, formerly AWS Chatbot. Include the staging link and the test report. The reviewer approves or rejects with a reason, and the action fails if its deadline passes. The default wait is seven days.",
      "Duyệt tay (manual approval) tạm dừng lượt chạy. Chủ đề Amazon SNS có thể báo qua thư hoặc Amazon Q Developer in chat applications, tên cũ AWS Chatbot. Đội đính kèm đường dẫn staging và báo cáo kiểm thử. Người duyệt đồng ý hoặc từ chối kèm lý do, còn quá hạn thì hành động thất bại. Thời gian chờ mặc định là bảy ngày."),
    p("The release lead needs <code>codepipeline:PutApprovalResult</code> to record the decision. Keep that permission separate from the author’s role. In the SolarWinds incident, malicious software on a build machine substituted a source file during compilation, so customers received a signed update containing unwanted code. At LabFlow, a reviewer therefore checks how the image was built and which digest passed testing before approving it.",
      "Trưởng nhóm cần quyền <code>codepipeline:PutApprovalResult</code> để ghi quyết định. Đội tách quyền đó khỏi role của người viết mã. Trong vụ SolarWinds, mã độc trên máy dựng tráo một tệp nguồn lúc biên dịch, khiến khách hàng nhận bản cập nhật có chữ ký mà vẫn chứa mã độc. Vì vậy ở LabFlow, người duyệt xem ảnh được dựng thế nào và digest nào đã qua kiểm thử rồi mới đồng ý."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Sketch four stages and put two parallel checks in Build. Label the S3 inputs and outputs and identify who can approve production.", "Vẽ bốn chặng, đặt hai kiểm tra song song trong Build. Ghi đầu vào và đầu ra S3 cùng người được duyệt sản xuất."],
    ["Predict the five decisions below, then run the JavaScript locally with Node. Remove the tag filter and predict what changes.", "Đoán năm quyết định dưới đây rồi chạy JavaScript bằng Node tại máy. Bỏ bộ lọc thẻ và đoán kết quả mới."],
    ["Explain how you would diagnose a missing run, a missing image tag and a denied artifact read.", "Giải thích cách tìm nguyên nhân khi thiếu lượt chạy, thiếu thẻ ảnh và bị từ chối đọc tạo tác."],
  ],
  giai: [
    chay(`const events = [
  { branch: "main", files: ["services/orders/docs/guide.md"] },
  { branch: "main", files: ["services/orders/docs/guide.md", "services/orders/api.js"] },
  { branch: "feature", files: ["services/orders/api.js"] },
  { branch: "main", files: ["web/app.js"] },
  { tag: "v1.4.0" }
];
function starts(event) {
  if (event.tag) return event.tag.startsWith("v");
  return event.branch === "main" && event.files.some(path =>
    path.startsWith("services/orders/") && !path.startsWith("services/orders/docs/"));
}
events.forEach((event, index) => console.log(index + 1, starts(event) ? "run" : "skip"));`, `1 skip
2 run
3 skip
4 skip
5 run`),
    p("This model assumes existing branches and the two simple patterns above. The mixed change qualifies through the handler. With the tag filter removed the last event is skipped. Give both checks runOrder 1 and the packaging action order 2. The reviewer sees the package identifier before Deploy consumes BuildOutput.",
      "Mô hình giả định nhánh đã tồn tại và dùng hai mẫu đơn giản ở trên. Lượt sửa chung chạy nhờ tệp xử lý. Bỏ lọc thẻ thì sự kiện cuối bị bỏ qua. Hai kiểm tra cùng runOrder 1, đóng gói ở lượt 2. Người duyệt thấy mã gói trước khi Deploy nhận BuildOutput."),
    p("For silence, check connection status and the changed paths. For a blank label, check the namespace and buildspec export. For a failed read, identify the role that made the request and check S3 access and KMS decryption separately.",
      "Nếu im lặng, bạn xem trạng thái kết nối và đường dẫn đã sửa. Nhãn trống thì kiểm namespace và phần xuất biến trong buildspec. Đọc thất bại thì tìm role gửi yêu cầu rồi kiểm riêng quyền S3 và giải mã KMS."),
  ],
  tuKiem: [
    [["Can a scan start before unit tests finish?", "Quét có thể bắt đầu trước khi kiểm thử đơn vị xong không?"],
      ["Yes, give both actions the same runOrder. A later group waits for both to succeed.", "Có, đặt cùng runOrder. Nhóm phía sau đợi cả hai thành công."]],
    [["Does a queue serialize the entire pipeline?", "Hàng đợi có tuần tự hoá toàn bộ đường ống không?"],
      ["Each stage can have its own queue. A build may proceed while an earlier release waits for approval.", "Mỗi chặng có thể có hàng đợi riêng. Bản mới vẫn có thể dựng khi bản trước đang chờ duyệt."]],
    [["Why did approval turn red overnight?", "Vì sao bước duyệt chuyển đỏ qua đêm?"],
      ["Check its deadline and action history. A timeout can fail the action even without a rejection.", "Kiểm hạn và lịch sử hành động. Hết hạn có thể làm bước này thất bại dù chẳng ai từ chối."]],
    [["Where should the deployment password live?", "Mật khẩu triển khai nên nằm ở đâu?"],
      ["Use a store such as Secrets Manager and grant retrieval to the appropriate role. Pipeline variables may be visible to people inspecting runs.", "LabFlow có thể cất mật khẩu trong Secrets Manager rồi chỉ cho role của ứng dụng lấy đúng bí mật ấy. Người xem lượt chạy có thể đọc được biến đường ống."]],
  ],
  phongVan: [
    [["How would you protect an ordered migration?", "Em bảo vệ migration cần đúng thứ tự thế nào?"],
      ["“I’d use V2 with QUEUED and put the migrations in the same deployment stage. I’d also check whether another pipeline can reach that database, because the queue only governs this pipeline.”", "“Em dùng V2 với QUEUED và đặt các migration cùng chặng triển khai. Em còn kiểm đường ống khác có vào được cơ sở dữ liệu ấy không vì hàng đợi chỉ quản lượt của đường ống này.” "]],
    [["What would you show an auditor?", "Em đưa gì cho kiểm toán viên?"],
      ["“I’d start with the execution ID and trace the commit to the image digest. Then I’d show the test result and the reviewer’s recorded decision for that same execution.”", "“Em bắt đầu từ mã lượt chạy, lần từ commit tới digest ảnh. Sau đó em đưa kết quả kiểm thử và quyết định của người duyệt trong cùng lượt ấy.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-2-2-codedeploy-ec2", "Deliver the approved bundle to EC2", "Đưa gói đã duyệt lên EC2"),
  lien: [
    link("github-actions", "ga-15-3-deploy-an-toan", "GitHub Actions · Safe delivery", "GitHub Actions · Triển khai an toàn"),
    link("cloud-aws", "aws-2-5-phien-ban-vong-doi", "Cloud AWS · S3 lifecycle", "Cloud AWS · Vòng đời S3"),
  ],
});
