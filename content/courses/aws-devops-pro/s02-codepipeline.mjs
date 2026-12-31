import { bai, p, h, loi, soDo, mau, chay, link } from './_chung.mjs';

export default bai({
  lead: ["On Friday afternoon the LabFlow build is green, but the release engineer has three zip files in Downloads. Which one did QA test? A colleague approved the release in chat, but the message doesn’t name a commit. By the end of this lesson you’ll be able to follow one change from Git to production, show exactly what was approved and explain why editing a guide needn’t trigger a deployment.", "Chiều thứ sáu, bản dựng LabFlow đã xanh nhưng thư mục tải xuống của người trực có ba tệp zip. QA đã thử tệp nào? Đồng nghiệp đồng ý phát hành qua chat mà chẳng nhắc tới mã commit. Học xong bài này, bạn sẽ lần được một thay đổi từ Git tới sản xuất, chỉ ra bản đã duyệt và giải thích vì sao sửa tài liệu có thể bỏ qua triển khai."],
  noiDung: [
    h("Who does the work?",
      "Ai làm việc gì?"),
    p("Chapter 1 gave us a Git connection, a build project in CodeBuild and a private package repository in CodeArtifact. AWS CodePipeline coordinates the handoffs. Think of a car factory where each workshop is a stage. The car passes through the stages in order, and the individual jobs inside each workshop are actions.",
      "Chương 1 đã có kết nối Git, dự án dựng CodeBuild và kho gói riêng CodeArtifact. AWS CodePipeline điều phối việc bàn giao. Bạn hình dung nhà máy ô tô, mỗi phân xưởng là một chặng (stage). Xe lần lượt đi qua các chặng, còn từng công việc trong phân xưởng là một hành động (action)."),
    p("The action categories describe what the worker does. Source fetches code, Build compiles it, Test checks it and Deploy delivers it. Approval asks a person for a decision, Invoke calls another service and Compute runs commands. Two actions with the same runOrder within a stage can run in parallel. A higher number waits for the preceding group to succeed.",
      "Nhóm hành động cho biết công việc của từng trạm. Source lấy mã, Build biên dịch, Test kiểm tra, Deploy giao bản mới. Approval xin quyết định của người duyệt, Invoke gọi dịch vụ khác và Compute chạy lệnh. Hai hành động cùng runOrder trong một chặng có thể chạy song song. Số lớn hơn phải đợi nhóm trước thành công."),
    soDo(" A[Git] --> B[Source]\n  B --> C[Build and checks]\n  C --> D[Approval]\n  D --> E[Deploy Prod]",
      " A[Git] --> B[Lấy nguồn]\n  B --> C[Dựng và kiểm tra]\n  C --> D[Duyệt]\n  D --> E[Triển khai sản xuất]"),
    p("The connection between stages is a stage transition. Disable the inbound transition to Prod during a holiday freeze and work can still proceed upstream. Check for a deployment already in progress because closing the gate only stops new arrivals. Record the reason and nominate someone to reopen it after the freeze.",
      "Cầu nối giữa các chặng gọi là stage transition. Tắt đường vào Prod trong kỳ nghỉ thì các chặng phía trước vẫn làm việc được. Bạn kiểm tra xem có lượt nào đang triển khai vì đóng cổng chỉ chặn lượt sắp tới. Ghi lý do và giao người mở lại sau kỳ nghỉ."),
    h("Follow the package",
      "Lần theo gói hàng"),
    p("A file produced for another action is an artifact. In the standard zip setup, Source puts SourceOutput in an S3 bucket called the artifact store. Build reads that input and sends back BuildOutput. Deploy consumes BuildOutput by name, so the engineer can inspect the execution history instead of choosing a file by its modification date.",
      "Tệp tạo ra để hành động khác dùng gọi là tạo tác (artifact). Với cách đóng zip thông thường, Source đặt SourceOutput vào bucket S3 gọi là kho tạo tác (artifact store). Build đọc đầu vào ấy rồi gửi lại BuildOutput. Deploy nhận BuildOutput theo tên, nên kỹ sư có thể xem lịch sử lượt chạy thay vì chọn tệp theo ngày sửa."),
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
    p("The team needs V2 for filtered triggers, pipeline variables and stage rollback. The last feature lets you rerun an eligible stage against an earlier successful execution. Source is excluded. The choice that matters most to the database team is the execution mode, which controls how successive releases compete for space.",
      "Đội cần V2 để dùng bộ kích hoạt có lọc, biến cấp đường ống và lùi chặng. Tính năng cuối cho phép chạy lại chặng đủ điều kiện theo một lượt thành công trước đó. Source nằm ngoài phạm vi ấy. Điều đội cơ sở dữ liệu quan tâm nhất là chế độ thực thi (execution mode), quyết định cách các bản liên tiếp tranh lượt."),
    p("In the default SUPERSEDED mode a newer execution can replace one waiting between stages. Suppose release A adds a column and B assumes it exists. If A is waiting while another release occupies Deploy, B could overtake A. QUEUED preserves order at each stage, so different stages can still be busy at once.",
      "Ở chế độ mặc định SUPERSEDED, lượt mới có thể thay lượt đang chờ giữa hai chặng. Giả sử bản A thêm cột còn B giả định cột đã có. Nếu A đang chờ vì Deploy bận, B có thể vượt A. QUEUED giữ thứ tự tại từng chặng nên nhiều chặng vẫn có thể bận cùng lúc."),
    p("PARALLEL lets executions proceed independently and suits isolated branch tests. It also lets two releases write to the same destination together if you design them that way. For LabFlow, put ordered schema changes in one deployment path and arrange a database lock if another tool can migrate the same database.",
      "PARALLEL cho các lượt chạy độc lập, hợp với kiểm thử từng nhánh ở môi trường riêng. Nếu thiết kế chung đích, hai bản có thể cùng ghi vào đó. Với LabFlow, đội đưa thay đổi cấu trúc dữ liệu cần đúng thứ tự vào một đường triển khai và dùng khoá cơ sở dữ liệu nếu công cụ khác cũng có thể sửa cấu trúc."),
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
    p("The first two fields select the generation and queue. The provider and source action name attach the trigger to the connection action named Source. Inside push, the first filter requires both main and a matching path. Exclusions win for each file, so a change to a guide alongside a handler still qualifies through the handler.",
      "Hai trường đầu chọn thế hệ và hàng đợi. Tên nhà cung cấp và tên hành động nguồn gắn bộ kích hoạt vào hành động kết nối tên Source. Trong push, bộ lọc đầu đòi cả nhánh main lẫn đường dẫn khớp. Loại trừ thắng khi xét từng tệp, nên sửa hướng dẫn cùng mã xử lý vẫn chạy nhờ tệp mã."),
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
    p("Grant <code>codepipeline:PutApprovalResult</code> to the designated reviewer and prevent authors from approving their own changes. The SolarWinds incident illustrates why a signed package alone offers limited reassurance when the build environment itself is compromised. Protect the branch, restrict the build role and verify the artifact’s origin before signing off.",
      "Đội cấp <code>codepipeline:PutApprovalResult</code> cho người duyệt được chỉ định và ngăn tác giả tự duyệt. Sự cố SolarWinds cho thấy chữ ký trên gói chỉ đem lại bảo đảm hạn chế khi chính môi trường dựng bị xâm phạm. Đội bảo vệ nhánh, giới hạn role dựng và xác minh nguồn gốc tạo tác trước khi duyệt."),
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
      ["Use a store such as Secrets Manager and grant retrieval to the appropriate role. Pipeline variables may be visible to people inspecting runs.", "Dùng kho như Secrets Manager và cấp quyền lấy cho role phù hợp. Người xem lượt chạy có thể đọc được biến đường ống."]],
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
