import { bai, h, p, loi, soDo, mau, chay, link } from './_chung.mjs';

export const baiHoc = bai({
  lead: ["The LabFlow publishing job has carried a temporary administrator grant for three releases. The owner remembers needing it during a migration but cannot say which actions the job still uses. You have a week before the next release to produce a smaller policy and evidence that the scheduled tasks will still run. This lesson shows how to turn that review into a repeatable process.", "Tác vụ xuất bản LabFlow đã giữ quyền quản trị tạm suốt ba đợt phát hành. Người phụ trách nhớ từng cần quyền ấy khi chuyển hệ thống nhưng không nói được tác vụ còn dùng thao tác nào. Bạn có một tuần trước lần phát hành tiếp theo để đưa ra chính sách hẹp hơn và bằng chứng rằng công việc theo lịch vẫn chạy. Bài này hướng dẫn biến việc rà quyền thành quy trình lặp lại được."],
  noiDung: [
    h("Start with the job description", "Bắt đầu từ công việc cần làm"),
    p("Ask the owner to describe one ordinary run and one exceptional run. The usual job reads an approved illustration and writes a catalogue entry. Once a quarter it also rebuilds an index. If you observe only a daily run, the resulting policy may look impressively small and fail at the end of the quarter.", "Bạn nhờ người phụ trách mô tả một lượt bình thường và một lượt đặc biệt. Công việc thường ngày là đọc hình đã duyệt rồi ghi mục danh mục. Mỗi quý, tác vụ còn dựng lại chỉ mục. Nếu chỉ quan sát lượt hằng ngày, chính sách thu được có thể rất gọn rồi thất bại vào cuối quý."),
    p("Record the identity, the operations and the resource names for each task. Add the conditions that matter, such as which environment can run the job. Now you can ask three distinct questions about the current grants. Who outside the intended group can reach the data, what has actually been used, and which permissions can be removed safely?", "Bạn ghi danh tính, thao tác và tên tài nguyên cho từng việc. Thêm điều kiện quan trọng như môi trường nào được chạy tác vụ. Giờ bạn có thể đặt ba câu hỏi riêng về quyền hiện có. Ai ngoài nhóm dự kiến tới được dữ liệu, quyền nào đã thực sự được dùng và quyền nào có thể gỡ an toàn?"),
    soDo("A[Expected tasks] --> B[Review grants and activity]\n  B --> C[Draft smaller policy]\n  C --> D[Test routine and rare tasks]\n  D --> E[Review the next release]", "A[Công việc dự kiến] --> B[Rà quyền và hoạt động]\n  B --> C[Soạn chính sách hẹp hơn]\n  C --> D[Thử việc thường và việc hiếm]\n  D --> E[Rà đợt phát hành tiếp theo]"),
    h("Who can reach the resource?", "Ai tới được tài nguyên?"),
    p("IAM Access Analyzer can evaluate supported resource policies and trust relationships for access from outside a defined zone of trust. That zone can be an account or an organisation. The same partner account could be outside your account and inside your organisation, so record which scope you chose when interpreting a finding.", "IAM Access Analyzer có thể đánh giá chính sách tài nguyên và quan hệ tin cậy được hỗ trợ để tìm quyền truy cập từ ngoài vùng tin cậy đã xác định. Vùng ấy có thể là một tài khoản hoặc cả tổ chức. Cùng tài khoản đối tác có thể nằm ngoài tài khoản bạn nhưng trong tổ chức, nên bạn ghi rõ phạm vi đã chọn khi đọc phát hiện."),
    p("A finding describes a possible access path. It does not establish that somebody downloaded a file. Compare the principal and the allowed operation with the partner agreement, then check relevant audit records for evidence of actual use. If sharing is intentional, record the owner and the date for the next review.", "Một phát hiện mô tả đường truy cập có thể tồn tại. Nó chưa chứng minh có người đã tải tệp. Bạn so principal và thao tác được phép với thoả thuận đối tác rồi kiểm nhật ký liên quan để tìm bằng chứng sử dụng thật. Nếu chia sẻ đúng chủ ý, bạn ghi người phụ trách và ngày rà tiếp theo."),
    p("A clean external-access report can coexist with a broadly authorised role inside the account. The publisher might still read every submission even though no outside account can reach them. This is why the second question needs a different source of evidence.", "Báo cáo truy cập bên ngoài sạch vẫn có thể đi cùng một vai trò có quyền rộng trong tài khoản. Tác vụ xuất bản có thể vẫn đọc được mọi bài nộp dù tài khoản ngoài không tới được. Vì thế câu hỏi thứ hai cần nguồn bằng chứng khác."),
    h("Read the last-used date carefully", "Đọc kỹ ngày dùng gần nhất"),
    p("Last-accessed information can show when an identity last attempted to use a service or a supported action. The level of detail varies, and an attempted call may have failed. Read the date together with the identity, coverage and outcome in the audit log. A recent storage call says little about whether the job needed permission to delete objects.", "Thông tin truy cập gần nhất có thể cho biết lúc danh tính thử dùng dịch vụ hay thao tác được hỗ trợ lần cuối. Mức chi tiết khác nhau và lần gọi có thể đã thất bại. Bạn đọc ngày cùng danh tính, phạm vi theo dõi và kết quả trong nhật ký kiểm toán. Một lần gọi kho gần đây chưa nói được tác vụ có cần quyền xoá đối tượng hay không."),
    p("Suppose the team uses 90 days as its review threshold. An action unused for 110 days is a candidate for review, while an annual recovery task may need to keep it. A blank date could mean there was no recorded use in the available window. Ask when collection started and whether the relevant event type was included.", "Giả sử đội dùng 90 ngày làm ngưỡng rà soát. Thao tác chưa dùng 110 ngày là ứng viên cần xem, còn việc phục hồi hằng năm có thể vẫn cần quyền đó. Ngày trống có thể nghĩa là không ghi nhận lượt dùng trong khoảng dữ liệu sẵn có. Bạn hỏi lúc bắt đầu thu thập và loại sự kiện liên quan có được ghi hay không."),
    loi("A reviewer removes every permission with an empty last-used field. The next recovery exercise fails because the team never collected the relevant activity and the task runs only once a year. Treat a missing observation as a reason to investigate and document the decision.", "Có bạn gỡ mọi quyền có ô dùng lần cuối để trống. Đợt diễn tập phục hồi tiếp theo thất bại vì đội chưa từng thu hoạt động liên quan và việc chỉ chạy mỗi năm một lần. Bạn coi quan sát bị thiếu là lý do để điều tra rồi ghi lại quyết định."),
    h("Turn activity into a draft", "Biến hoạt động thành bản nháp"),
    p("Access Analyzer can use CloudTrail activity for a selected identity and period to help generate a policy. Before relying on it, check the trail’s coverage and the service’s support for action-level detail. Where the result identifies only a service, the owner still needs to choose the operations. Review resource scope and conditions even when the tool identifies the exact action.", "Access Analyzer có thể dùng hoạt động CloudTrail của danh tính và khoảng thời gian đã chọn để hỗ trợ sinh chính sách. Trước khi dựa vào kết quả, bạn kiểm phạm vi trail và mức hỗ trợ chi tiết tới thao tác của dịch vụ. Nếu kết quả chỉ nhận diện dịch vụ, người phụ trách vẫn phải chọn thao tác. Bạn rà phạm vi tài nguyên và điều kiện ngay cả khi công cụ nhận diện đúng thao tác."),
    p("Here is a candidate policy for reading approved illustrations. The version selects the policy language, the effect grants access and the action permits an object read. The resource ends with a slash and wildcard, so the grant stays under the approved prefix. Compare that with a grant over the entire bucket and name a file that should now be denied.", "Đây là chính sách dự kiến để đọc hình đã duyệt. Version chọn ngôn ngữ chính sách, Effect cấp quyền và Action cho phép đọc đối tượng. Resource kết thúc bằng dấu gạch chéo và dấu sao nên quyền nằm dưới tiền tố đã duyệt. Bạn so với quyền trên cả bucket rồi nêu một tệp giờ phải bị từ chối."),
    mau("json", "{\n  \"Version\":\"2012-10-17\",\n  \"Statement\":[{\"Effect\":\"Allow\",\n    \"Action\":\"s3:GetObject\",\n    \"Resource\":\"arn:aws:s3:::labflow-media/approved/*\"}]\n}"),
    p("A recorded read of one object does not tell you whether the job needs the entire prefix. The owner may know that every future image will arrive under that path. Conversely, a failed request for a private submission is evidence to investigate, not a reason to add that permission to the draft.", "Một lượt đọc đối tượng đã ghi chưa nói được tác vụ có cần cả tiền tố hay không. Người phụ trách có thể biết mọi hình sắp tới đều vào đường dẫn ấy. Ngược lại, yêu cầu đọc bài nộp riêng tư thất bại là bằng chứng cần điều tra, không phải lý do để thêm quyền ấy vào bản nháp."),
    h("Check indirect authority", "Kiểm tra quyền gián tiếp"),
    p("Permission to pass a role to a service, iam:PassRole, can widen the impact of a deployment identity. The publishing job might have narrow direct access yet be allowed to configure a service with a role that reads private submissions. Review the set of roles it can pass, the services that may receive them and who controls the resulting workload.", "Quyền giao vai trò cho dịch vụ, iam:PassRole, có thể mở rộng ảnh hưởng của danh tính triển khai. Tác vụ xuất bản có thể có quyền trực tiếp hẹp nhưng được cấu hình dịch vụ dùng vai trò đọc được bài nộp riêng tư. Bạn rà tập vai trò có thể giao, dịch vụ được nhận và ai điều khiển ứng dụng sau đó."),
    p("Look for this permission in the policy itself. Passing a role is an authorisation check within another operation, so you should examine the service event and its role parameters rather than expect a separate PassRole API event. Limit the grant to an approved role and service and protect both the trust policy and the permissions attached to that role.", "Bạn tìm quyền này trong chính sách. Giao vai trò là phép kiểm quyền bên trong thao tác khác, nên bạn xem sự kiện dịch vụ và tham số vai trò trong đó thay vì chờ sự kiện API PassRole riêng. Bạn giới hạn quyền vào vai trò và dịch vụ đã duyệt rồi bảo vệ cả chính sách tin cậy lẫn quyền gắn với vai trò."),
    h("Make the review part of delivery", "Đưa việc rà quyền vào quy trình phát hành"),
    p("Policy linting checks a document for recognisable mistakes. Parliament can inspect IAM policies, while cfn-lint checks CloudFormation templates against rules for the resources they describe. Access Analyzer policy validation adds service-specific findings. A clean report from any one tool leaves the business question open, because a perfectly valid grant can still be excessive.", "Kiểm lỗi chính sách (policy linting) tìm các lỗi có thể nhận diện trong tài liệu. Parliament có thể kiểm chính sách IAM, còn cfn-lint đối chiếu mẫu CloudFormation với luật cho tài nguyên được mô tả. Bước xác thực chính sách của Access Analyzer bổ sung phát hiện riêng của dịch vụ. Báo cáo sạch từ một công cụ vẫn để ngỏ câu hỏi nghiệp vụ vì quyền hoàn toàn hợp lệ vẫn có thể quá rộng."),
    p("In continuous integration, compare the proposed grants with the previous version and require an explanation for each new capability. Test ordinary work, a rare task and a deliberately forbidden read in an isolated environment. Keep the previous reviewed policy available for a controlled rollback and watch for unexpected denials after rollout.", "Trong tích hợp liên tục, bạn so quyền đề xuất với phiên bản trước và yêu cầu giải thích từng khả năng mới. Bạn thử việc thường ngày, việc hiếm và lượt đọc cố ý bị cấm trong môi trường cô lập. Giữ chính sách đã duyệt trước đó để khôi phục có kiểm soát và theo dõi lần từ chối bất ngờ sau khi triển khai."),
  ],
  may: true, phut: 30,
  viec: [
    ["Run review.js with Node. The input is a simplified inventory of grants and days since the last observation. Separate missing evidence from evidence of inactivity.", "Chạy review.js bằng Node. Đầu vào là danh sách quyền rút gọn và số ngày từ lần quan sát gần nhất. Bạn tách thiếu bằng chứng khỏi bằng chứng không hoạt động."],
    ["Add a field describing the quarterly task and change the report to preserve its review date. Explain why the age check should still appear.", "Thêm trường mô tả công việc hằng quý và sửa báo cáo để giữ ngày rà của việc ấy. Bạn giải thích vì sao phép kiểm tuổi quyền vẫn cần xuất hiện."],
    ["Propose a narrower grant for each wildcard and write one expected denial for the publisher. If a grant has no owner or task, record who must approve its removal.", "Đề xuất quyền hẹp hơn cho mỗi dấu sao rồi viết một yêu cầu dự kiến bị từ chối cho tác vụ xuất bản. Nếu quyền thiếu người phụ trách hoặc công việc, bạn ghi ai phải duyệt việc gỡ."],
  ],
  giai: [
    chay(`const grants = JSON.parse(
  '[' +
  '  {' +
  '    "action": "s3:GetObject",' +
  '    "days": 2,' +
  '    "resource": "approved/"' +
  '  },' +
  '  {' +
  '    "action": "s3:DeleteObject",' +
  '    "days": 110,' +
  '    "resource": "*"' +
  '  },' +
  '  {' +
  '    "action": "iam:PassRole",' +
  '    "days": null,' +
  '    "resource": "*"' +
  '  },' +
  '  {' +
  '    "action": "s3:PutObject",' +
  '    "days": 95,' +
  '    "resource": "index/"' +
  '  }' +
  ']'
);
for (const grant of grants) {
  const findings = [];
  if (grant.days === null) findings.push("unknown");
  else if (grant.days >= 90) findings.push("review age");
  if (grant.resource === "*") findings.push("wide scope");
  if (grant.action === "iam:PassRole") findings.push("inspect delegation");
  if (findings.length) console.log(grant.action, findings.join(", "));
}`, "s3:DeleteObject review age, wide scope\niam:PassRole unknown, wide scope, inspect delegation\ns3:PutObject review age"),
    p("Deletion is old and broad, so ask for a specific need before retaining it. The delegation grant has no observation and needs a separate role review. The index write is old but may be needed for the quarterly rebuild. Keep the age finding alongside the owner’s explanation and test that the publisher cannot read a submission.", "Quyền xoá vừa cũ vừa rộng nên bạn hỏi nhu cầu cụ thể trước khi giữ. Quyền giao vai trò thiếu quan sát và cần rà riêng vai trò. Quyền ghi chỉ mục đã lâu chưa dùng nhưng có thể cần cho lần dựng lại hằng quý. Bạn giữ phát hiện về tuổi quyền cùng giải thích của người phụ trách rồi thử xác nhận tác vụ xuất bản không đọc được bài nộp."),
  ],
  tuKiem: [
    [["Does an external finding prove a download?", "Phát hiện truy cập ngoài có chứng minh đã tải tệp?"], ["No. It describes possible access, so you need activity records to establish use.", "Không. Nó mô tả khả năng truy cập nên bạn cần bản ghi hoạt động để xác định việc sử dụng."]],
    [["What does a blank date mean?", "Ngày trống có nghĩa gì?"], ["There is no observation in the available data. Check coverage before deciding whether the permission was unused.", "Dữ liệu sẵn có thiếu quan sát. Bạn kiểm độ bao phủ trước khi kết luận quyền chưa dùng."]],
    [["Why review generated policies?", "Vì sao rà chính sách sinh tự động?"], ["The observation period may miss rare work. The tool may also leave resource and condition choices to the reviewer.", "Khoảng quan sát có thể bỏ sót việc hiếm. Công cụ cũng có thể để người duyệt tự chọn tài nguyên và điều kiện."]],
    [["Where is PassRole recorded?", "PassRole được ghi ở đâu?"], ["Inspect the service operation that received the role. The permission check is part of that operation.", "Bạn xem thao tác dịch vụ nhận vai trò. Phép kiểm quyền nằm trong thao tác ấy."]],
  ],
  phongVan: [
    [["How do you remove old permissions safely?", "Bạn gỡ quyền cũ an toàn thế nào?"], ["“I’d compare activity with the job calendar and ask the owner about exceptions. Then I’d test the narrower policy and watch the first release for unexpected denials.”", "“Em đối chiếu hoạt động với lịch công việc rồi hỏi người phụ trách về ngoại lệ. Sau đó em thử chính sách hẹp hơn và theo dõi đợt phát hành đầu để tìm lần từ chối bất ngờ.”"]],
    [["Why use both a linter and a review?", "Vì sao vừa dùng trình kiểm lỗi vừa duyệt tay?"], ["“The linter catches repeated policy mistakes. I still need someone familiar with the job to tell me whether it should ever touch a student submission.”", "“Trình kiểm lỗi bắt được các lỗi chính sách lặp lại. Em vẫn cần người hiểu công việc xác định tác vụ có bao giờ cần đụng tới bài nộp của học viên không.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-2-4-khoa-may", "2.4 — Machine identity without long-lived keys: roles, OIDC, workload identity", "2.4 — Danh tính cho máy mà không cần khoá sống lâu: role, OIDC, workload identity"),
  lien: [
    link("cloud-aws", "aws-1-3-toi-thieu", "Least privilege", "Quyền tối thiểu"),
    link("cloud-container-security", "ccs-1-4-nhat-ky-cloud", "Cloud audit records", "Nhật ký kiểm toán cloud"),
  ],
});
