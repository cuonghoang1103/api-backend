import { bai, p, h, loi, soDo, mau, chay, link } from './_chung.mjs';

export default bai({
  lead: ["At two in the morning an engineer opens SSH to the internet to repair LabFlow. Three weeks later an auditor asks how long the rule was open, what it affected and whether any other machines still have the same exposure. You can find the API request with CloudTrail. In this lesson you’ll reconstruct the configuration timeline, evaluate a rule and design a repair that survives the next deployment.", "Hai giờ sáng, kỹ sư mở SSH ra Internet để sửa LabFlow. Ba tuần sau, kiểm toán viên hỏi luật đã mở bao lâu, ảnh hưởng gì và còn máy nào hở tương tự không. Bạn có thể tìm yêu cầu API bằng CloudTrail. Bài này giúp bạn dựng lại dòng thời gian cấu hình, đánh giá luật và thiết kế cách sửa vẫn có hiệu lực sau lần triển khai tới."],
  noiDung: [
    h("A photograph of the shelves",
      "Ảnh chụp các kệ hàng"),
    p("A camera at the warehouse entrance shows who came in. A photograph of the shelves shows what moved. AWS Config takes the second approach. Its configuration recorder observes supported resources within its scope. A configuration item is a structured record of a resource’s state, including available relationships and tags.",
      "Camera ở cửa kho cho thấy ai vào. Ảnh chụp kệ cho thấy vật nào đã đổi chỗ. AWS Config dùng cách thứ hai. Bộ ghi cấu hình (configuration recorder) quan sát tài nguyên được hỗ trợ trong phạm vi đã chọn. Mục cấu hình (configuration item) là bản ghi có cấu trúc về trạng thái tài nguyên, gồm quan hệ và thẻ có sẵn."),
    p("For the LabFlow security group, look for the network, inbound permissions and associated resources. The delivery channel sends configuration history and snapshots to S3 and can use an SNS topic for notifications. The resource timeline lets the operator compare states. A related CloudTrail event may then identify the actor behind the change.",
      "Với nhóm bảo mật LabFlow, bạn tìm mạng, quyền chiều vào và tài nguyên liên quan. Kênh chuyển phát (delivery channel) gửi lịch sử cấu hình và ảnh chụp về S3, có thể dùng chủ đề SNS để thông báo. Dòng thời gian tài nguyên cho phép người trực so trạng thái. Sự kiện CloudTrail liên quan có thể chỉ ra bên thực hiện thay đổi."),
    soDo(" A[Recorder] --> B[Configuration item]\n  B --> C[Timeline]\n  B --> D[Rule evaluation]\n  D --> E[Remediation]\n  E --> A",
      "A[Bộ ghi] --> B[Mục cấu hình]\n  B --> C[Dòng thời gian]\n  B --> D[Đánh giá luật]\n  D --> E[Khắc phục]\n  E --> A"),
    p("Consider three observations. At midnight the group allowed only the operations network. At two it allowed the world. At noon the next day someone restored the original rule. The two snapshots that bracket the exposure support an estimate of its duration. Use the actual API times and check for gaps before claiming an exact interval.",
      "Bạn xét ba lần quan sát. Nửa đêm nhóm chỉ cho phép mạng vận hành. Hai giờ nhóm cho phép cả thế giới. Trưa hôm sau có người khôi phục luật ban đầu. Hai ảnh chụp đánh dấu đầu và cuối thời gian hở giúp ước tính khoảng ấy. Bạn dùng thời điểm API thực tế và tìm khoảng trống trước khi khẳng định thời lượng chính xác."),
    p("CloudFormation drift detection asks whether supported properties differ from the stack definition. A group can match its template perfectly and still violate policy if the template itself permits public SSH. In that case the owner needs to correct the template as well as the deployed resource.",
      "Phát hiện lệch (drift detection) của CloudFormation hỏi thuộc tính được hỗ trợ có khác định nghĩa stack không. Nhóm có thể khớp mẫu hoàn toàn mà vẫn vi phạm nếu mẫu cho phép SSH công khai. Khi ấy người phụ trách cần sửa cả mẫu lẫn tài nguyên đã triển khai."),
    h("What can happen between snapshots?",
      "Chuyện gì xảy ra giữa hai lần chụp?"),
    p("Before enabling a recorder, estimate the number of recorded changes and rule evaluations. Include storage and any automation charges. For a disposable test, remove the test rules and recorder and clean up its delivery resources afterwards. This exercise uses a local timeline, so no live network access needs to change.",
      "Trước khi bật bộ ghi, đội ước tính số thay đổi được ghi và lượt đánh giá luật. Đội tính cả lưu trữ và tự động hoá. Với môi trường thử tạm, đội xoá luật, bộ ghi thử rồi dọn tài nguyên chuyển phát. Bài này dùng dòng thời gian tại máy nên không cần đổi quyền truy cập mạng thật."),
    p("Would a daily photograph catch the SSH rule that opened at two and closed before breakfast? Continuous recording gives you a better chance of seeing that short interval. Daily recording can miss it. At the prices checked on 31 December 2026, a continuous item costs USD 0.003 and a daily item costs USD 0.012. Four changes cost the same either way, so daily recording only saves money above four changes per resource per day.",
      "Ảnh chụp mỗi ngày có bắt được luật SSH mở lúc hai giờ rồi đóng trước bữa sáng không? Ghi liên tục (continuous recording) giúp bạn dễ thấy khoảng ngắn ấy hơn. Ghi hằng ngày (daily recording) có thể bỏ sót. Theo giá kiểm ngày 31/12/2026, mỗi mục ghi liên tục giá 0,003 USD, còn mục ghi hằng ngày giá 0,012 USD. Bốn lần đổi tốn bằng nhau, nên ghi hằng ngày chỉ rẻ hơn khi một tài nguyên đổi hơn bốn lần mỗi ngày."),
    p("Where should LabFlow record global IAM users, groups, roles and customer managed policies? Choose one Region where Config was available before February 2022. Melbourne, Malaysia, Thailand and Hyderabad cannot record this group. For CloudFront, Route 53 and WAF, look in each service’s home Region instead.",
      "LabFlow nên ghi người dùng, nhóm, role và chính sách IAM tự quản toàn cục ở đâu? Bạn chọn một vùng đã có Config trước tháng 02/2022. Melbourne, Malaysia, Thailand và Hyderabad không ghi được nhóm tài nguyên này. Với CloudFront, Route 53 và WAF, bạn tìm ở vùng gốc của từng dịch vụ."),
    p("If the recorder was off during the repair, turning it back on cannot reconstruct all the missing intermediate states. Check CloudTrail for the relevant requests and mark the gap in the report. A compliant resource today offers little evidence about what happened during an unobserved interval.",
      "Nếu bộ ghi tắt lúc sửa, bật lại không dựng được mọi trạng thái trung gian bị thiếu. Bạn tìm yêu cầu liên quan trong CloudTrail và đánh dấu khoảng trống trong báo cáo. Một tài nguyên đạt chuẩn hôm nay cho rất ít bằng chứng về khoảng thời gian không quan sát được."),
    h("Give the inspector a checklist",
      "Giao bảng kiểm cho thanh tra"),
    p("The auditor wants to know whether only the office can use SSH. Start with restricted-ssh, a managed rule that AWS maintains. It reports NON_COMPLIANT for unrestricted SSH from 0.0.0.0/0 or ::/0. What if someone allows 0.0.0.0/1 instead? That covers half the IPv4 address space and can still pass as COMPLIANT. To enforce office-only access, compare the actual ranges with the approved list in a separate rule.",
      "Kiểm toán viên muốn biết có phải chỉ văn phòng vào được qua SSH không. Bạn bắt đầu với restricted-ssh, luật có sẵn (managed rule) do AWS duy trì. Luật báo NON_COMPLIANT khi SSH mở cho 0.0.0.0/0 hoặc ::/0. Nếu ai đó cho phép 0.0.0.0/1 thì sao? Dải này phủ nửa không gian IPv4 mà vẫn có thể đạt COMPLIANT. Để chỉ cho văn phòng vào, đội cần luật riêng so các dải thực tế với danh sách đã duyệt."),
    p("A change-triggered rule reacts to recorded configuration changes. A periodic rule runs on a schedule and suits an access key that grows older even when nobody edits it. Proactive evaluation can assess a proposed resource before creation where supported. A pipeline or deployment control must act on the result if the team wants to block the change.",
      "Luật theo thay đổi (change-triggered) phản ứng với thay đổi cấu hình được ghi. Luật định kỳ (periodic) chạy theo lịch, hợp với khoá truy cập cứ cũ dần dù không ai sửa. Đánh giá chủ động (proactive evaluation) có thể xét tài nguyên đề xuất trước khi tạo nếu được hỗ trợ. Đường ống hoặc kiểm soát triển khai phải hành động theo kết quả nếu đội muốn chặn thay đổi."),
    p("When the team needs a custom rule, a CloudFormation Guard policy can inspect static properties. A Lambda function can handle more complex decisions, such as checking a tag against an approved inventory. A custom Lambda evaluator must send its results back through PutEvaluations. Log the reason for a failure so the resource owner knows what to correct.",
      "Khi đội cần luật riêng (custom rule), chính sách CloudFormation Guard có thể kiểm thuộc tính tĩnh. Hàm Lambda xử lý quyết định phức tạp hơn, chẳng hạn so thẻ với danh mục đã duyệt. Hàm đánh giá Lambda phải gửi kết quả về qua PutEvaluations. Đội ghi lý do thất bại để chủ tài nguyên biết cần sửa gì."),
    h("One policy across many accounts",
      "Một chính sách qua nhiều tài khoản"),
    p("How do you give all three LabFlow accounts the same checks? A conformance pack bundles rules and optional repairs. Since 17 November 2026, AWS has offered managed conformance packs that it writes and updates. If one covers your requirements, you can avoid maintaining a YAML template. For a custom pack, start with the example below, for reading only and untested on AWS.",
      "Làm sao áp cùng phép kiểm cho cả ba tài khoản LabFlow? Gói tuân thủ (conformance pack) gom luật và hành động sửa tuỳ chọn. Từ 17/11/2026, AWS có gói soạn và cập nhật sẵn (managed conformance pack). Nếu gói ấy đáp ứng yêu cầu, đội khỏi tự giữ mẫu YAML. Khi cần gói riêng, bạn bắt đầu với ví dụ dưới đây, đọc hiểu, chưa chạy trên AWS."),
    mau("yaml", `Resources:
  NoPublicSSH:
    Type: AWS::Config::ConfigRule
    Properties:
      ConfigRuleName: restricted-ssh
      Source:
        Owner: AWS
        SourceIdentifier: INCOMING_SSH_DISABLED`),
    p("Under Resources, NoPublicSSH gives the resource a local name and Type tells Config what to create. Inside Properties, ConfigRuleName gives the deployed rule its name, restricted-ssh. Under Source, Owner selects AWS and SourceIdentifier picks the actual check, INCOMING_SSH_DISABLED. The name helps the operator find the rule, while the identifier tells Config which logic to run.",
      "Trong Resources, NoPublicSSH đặt tên nội bộ cho tài nguyên, còn Type cho biết cần tạo gì. Trong Properties, ConfigRuleName đặt tên luật khi triển khai là restricted-ssh. Xuống Source, Owner chọn AWS và SourceIdentifier chọn phép kiểm INCOMING_SSH_DISABLED. Tên giúp người trực tìm luật, còn mã cho Config biết chạy phép kiểm nào."),
    p("For automatic remediation, attach a Systems Manager Automation document to the rule and pass the affected resource identifier. Start with a manual review of the proposed action, then limit retries and monitor failures. A rule that changes network access should preserve an approved management route.",
      "Để tự khắc phục (automatic remediation), đội gắn tài liệu Systems Manager Automation với luật và truyền mã tài nguyên bị ảnh hưởng. Đội duyệt tay hành động dự kiến trước, rồi giới hạn số lần thử lại và theo dõi lỗi. Luật sửa quyền mạng cần giữ đường quản trị được duyệt."),
    loi("The operator closes the rule in production because the repair looks complete. The next Terraform run opens it again and the automation closes it once more. Fix the declaration in Git and test the next run so the two systems agree.",
      "Người trực đóng luật ở sản xuất vì nghĩ đã sửa xong. Lần chạy Terraform tiếp theo lại mở, rồi tự động hoá lại đóng. Đội sửa khai báo trong Git và thử lượt chạy kế tiếp để hai hệ thống thống nhất."),
    p("Suppose the audit account reports an open group in staging. The aggregator brings findings from different accounts and Regions into one view, but it only reads them. To fix the group, deploy the rule and its repair in the member account. An organization conformance pack lets the security team distribute that combination consistently.",
      "Giả sử tài khoản kiểm toán báo nhóm bảo mật ở staging đang mở. Bộ tổng hợp (aggregator) gom kết quả từ nhiều tài khoản và vùng vào một màn hình nhưng chỉ đọc được chúng. Để sửa nhóm, đội triển khai luật và cách sửa trong tài khoản thành viên. Gói tuân thủ cấp tổ chức giúp đội bảo mật phân phối đồng bộ cả hai."),
    p("Suppose the audit team wants a list of buckets with incomplete public access protection. An advanced query can search supported current configuration properties across the aggregator. Include the account and Region in each result so the team can route it to the right owner. For the question about past exposure, return to the timeline and retain the relevant configuration items.",
      "Giả sử đội kiểm toán muốn danh sách bucket chưa bật đủ bảo vệ truy cập công khai. Truy vấn nâng cao (advanced query) có thể tìm thuộc tính cấu hình hiện tại được hỗ trợ trên bộ tổng hợp. Bạn ghi tài khoản và vùng trong từng kết quả để chuyển đúng người phụ trách. Với câu hỏi về thời gian từng bị hở, bạn quay lại dòng thời gian và giữ các mục cấu hình liên quan."),
    p("Two rules may evaluate the same resource for different reasons. A bucket can pass a public access check and fail a tagging requirement. Keep the rule name beside each result so a successful repair in one area doesn’t conceal an unresolved issue elsewhere.",
      "Hai luật có thể đánh giá cùng tài nguyên vì những lý do khác nhau. Bucket có thể qua kiểm truy cập công khai nhưng trượt yêu cầu gắn thẻ. Đội giữ tên luật cạnh từng kết quả để sửa thành công một chỗ không che vấn đề còn tồn tại ở chỗ khác."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Run this simplified timeline in Node. Calculate the exposure interval, then remove the middle record and state what you can still prove.", "Chạy dòng thời gian giản lược bằng Node. Tính khoảng hở rồi bỏ bản ghi giữa và nêu điều còn chứng minh được."],
    ["Extend the pack on paper with a bucket privacy check. Mark where the evaluation, repair and reporting happen for three accounts.", "Mở rộng gói trên giấy với phép kiểm riêng tư bucket. Đánh dấu nơi đánh giá, sửa và báo cáo cho ba tài khoản."],
  ],
  giai: [
    chay(`const timeline = [[0, "office"], [2, "public"], [12, "office"]];
let opened;
for (const [hour, source] of timeline) {
  const exposed = source === "public";
  console.log(hour, exposed ? "NON_COMPLIANT" : "COMPLIANT");
  if (exposed) opened = hour;
  else if (opened !== undefined) {
    console.log("hours exposed", hour - opened);
    opened = undefined;
  }
}`, `0 COMPLIANT
2 NON_COMPLIANT
12 COMPLIANT
hours exposed 10`),
    p("The simplified model covers only a single inbound permission. The recorded exposure lasts ten hours. Without the middle item the two safe observations cannot exclude an intervening change. Add a managed bucket check in each account and use the aggregator to review results centrally.",
      "Mô hình giản lược chỉ xét một quyền chiều vào. Khoảng hở ghi nhận kéo dài mười giờ. Thiếu mục giữa, hai lần quan sát an toàn không loại trừ thay đổi xen giữa. Đội thêm phép kiểm bucket có sẵn tại từng tài khoản rồi dùng bộ tổng hợp xem kết quả tập trung."),
  ],
  tuKiem: [
    [["Does a safe template prove the machine was always safe?", "Mẫu an toàn chứng minh máy luôn an toàn không?"],
      ["A temporary manual change can disappear before a drift check. Compare configuration history with the audit record.", "Sửa tay tạm thời có thể biến mất trước lúc kiểm lệch. Bạn so lịch sử cấu hình với hồ sơ kiểm toán."]],
    [["Why use a periodic rule for ageing keys?", "Sao dùng luật định kỳ cho khoá cũ dần?"],
      ["Age changes without a configuration edit. A scheduled evaluation can catch the threshold crossing.", "Tuổi khoá tăng mà không cần sửa cấu hình. Đánh giá theo lịch có thể bắt lúc vượt ngưỡng."]],
    [["Can an aggregator close the rule?", "Bộ tổng hợp đóng luật được không?"],
      ["It provides a consolidated view. The actual repair needs authority in the resource account.", "Nó cung cấp góc nhìn chung. Việc sửa thật cần quyền trong tài khoản có tài nguyên."]],
    [["Does proactive evaluation block creation?", "Đánh giá chủ động có chặn tạo tài nguyên không?"],
      ["It supplies a decision for a proposed configuration. The delivery process has to enforce that decision.", "Nó đưa kết quả cho cấu hình đề xuất. Quy trình giao bản phải thực thi quyết định ấy."]],
  ],
  phongVan: [
    [["What would you show the auditor?", "Em đưa gì cho kiểm toán viên?"],
      ["“I’d show the two configuration changes and the matching requests. I’d include the recorder coverage and any gaps so the auditor can see how much of the interval we actually observed.”", "“Em đưa hai thay đổi cấu hình và yêu cầu tương ứng. Em kèm phạm vi bộ ghi và khoảng trống để kiểm toán viên thấy đội thực sự quan sát được bao lâu.”"]],
    [["How would you roll this out to fifty accounts?", "Em áp dụng cho năm mươi tài khoản thế nào?"],
      ["“I’d pilot the pack in a small group and review what the repairs would touch. Then I’d distribute the checks through the organization and watch the aggregator for missing accounts as well as failures.”", "“Em thử gói trên nhóm nhỏ rồi rà việc sửa sẽ tác động gì. Sau đó em phân phối phép kiểm qua tổ chức và theo dõi cả tài khoản thiếu lẫn lỗi trong bộ tổng hợp.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-7-3-guardduty", "Investigate suspicious activity", "Điều tra hoạt động đáng ngờ"),
  lien: [
    link("cloud-aws", "aws-3-3-security-group", "Cloud AWS · Security groups", "Cloud AWS · Nhóm bảo mật"),
    link("aws-devops-pro", "adp-3-3-change-set-drift", "CloudFormation · Drift", "CloudFormation · Lệch cấu hình"),
  ],
});
