import { bai, p, h, loi, soDo, mau, chay, link } from './_chung.mjs';

export default bai({
  lead: ["On Monday morning the LabFlow dashboard has two thousand findings. One report mentions customer identifiers in a public backup. Another lists a software flaw on an internet-facing server. Your lead wants five actions before three o’clock. You’ll learn to distinguish the reports, combine evidence about the same resource and explain why one task deserves attention before another.", "Sáng thứ hai, bảng theo dõi LabFlow có hai nghìn phát hiện. Một báo cáo nhắc đến mã định danh khách hàng trong bản sao lưu công khai. Báo cáo khác nêu lỗi phần mềm trên máy chủ đón khách từ Internet. Trưởng nhóm muốn có năm việc xử lý trước ba giờ. Bạn sẽ phân biệt các báo cáo, ghép bằng chứng về cùng tài nguyên và giải thích vì sao cần ưu tiên việc này trước việc kia."],
  noiDung: [
    h("Three people in the same building",
      "Ba người trong cùng toà nhà"),
    p("Imagine a customs officer inspecting bags, a building inspector looking for structural weaknesses and a security desk receiving reports. Amazon Macie looks for sensitive content in S3. Amazon Inspector identifies software vulnerabilities and can examine network reachability for supported machines. AWS Security Hub brings security information together. GuardDuty adds a different clue when it observes suspicious activity.",
      "Bạn hình dung nhân viên hải quan soi hành lý, kỹ sư kiểm định tìm điểm yếu công trình và bàn trực an ninh nhận báo cáo. Amazon Macie tìm nội dung nhạy cảm trong S3. Amazon Inspector nhận diện lỗ hổng phần mềm và có thể xét đường mạng tới máy được hỗ trợ. AWS Security Hub tập hợp thông tin bảo mật. GuardDuty bổ sung manh mối khi quan sát hoạt động đáng ngờ."),
    p("The backup case needs two answers. Who can read the bucket, and what would they find inside? A configuration check helps with the first question and a content scan with the second. Neither establishes whether someone downloaded the files. For that, look for the S3 data events from Chapter 7’s first lesson.",
      "Vụ sao lưu cần hai câu trả lời. Ai đọc được bucket và họ sẽ tìm thấy gì bên trong? Kiểm cấu hình giúp trả lời câu đầu, quét nội dung giúp trả lời câu sau. Cả hai chưa cho biết đã có ai tải tệp chưa. Để tìm dấu vết tải, bạn xem sự kiện dữ liệu S3 ở bài đầu Chương 7."),
    p("Here you’ll put those clues together by hand. The unified Security Hub can also combine vulnerabilities, network paths and sensitive data into exposure findings. Since 11 December 2026, customers with CSPM, GuardDuty or Inspector can use Security Hub at no extra charge. Exposure findings belong to the paid Security Hub Essentials plan.",
      "Trong bài này, bạn tự ghép các đầu mối. Security Hub hợp nhất cũng có thể ghép lỗ hổng, đường mạng và dữ liệu nhạy cảm thành phát hiện về mức độ phơi nhiễm (exposure findings). Từ 11/12/2026, khách đã dùng CSPM, GuardDuty hoặc Inspector có thể dùng Security Hub mà không trả thêm phí. Exposure findings thuộc gói trả phí Security Hub Essentials."),
    soDo(" A[Configuration check] --> D[Resource review]\n  B[Inspector] --> D\n  C[Macie] --> D\n  D --> E[Assign and verify]",
      "A[Kiểm cấu hình] --> D[Rà tài nguyên]\n  B[Inspector] --> D\n  C[Macie] --> D\n  D --> E[Giao việc và xác minh]"),
    h("Read the name on the dashboard",
      "Đọc tên trên bảng điều khiển"),
    p("AWS Security Hub CSPM and the unified AWS Security Hub use different event formats. Cloud security posture management (CSPM) means checking whether cloud settings meet security expectations. The examples here use the CSPM finding format, ASFF. The unified product uses the Open Cybersecurity Schema Framework (OCSF). Check which interface and event format your integration actually receives before copying a filter.",
      "AWS Security Hub CSPM và AWS Security Hub hợp nhất dùng hai định dạng sự kiện khác nhau. Quản lý trạng thái bảo mật đám mây (CSPM) nghĩa là kiểm cài đặt cloud có đáp ứng yêu cầu an toàn không. Ví dụ ở đây dùng định dạng phát hiện ASFF của CSPM. Bản hợp nhất dùng Open Cybersecurity Schema Framework (OCSF), lược đồ mở cho dữ liệu bảo mật. Bạn kiểm giao diện và định dạng sự kiện tích hợp thực nhận trước khi chép bộ lọc."),
    p("Both products send events with source set to <code>aws.securityhub</code>. A rule that checks only that field can report the same issue twice. Always filter by detail-type as well. For CSPM use <code>Security Hub Findings - Imported</code>, and for the unified product use <code>Findings Imported V2</code>. A rule that looks for Workflow.Status in the wrong structure can miss the urgent backup finding altogether.",
      "Cả hai sản phẩm gửi sự kiện với source là <code>aws.securityhub</code>. Luật chỉ kiểm trường ấy có thể báo trùng một vấn đề. Bạn luôn lọc thêm detail-type. Với CSPM, bạn dùng <code>Security Hub Findings - Imported</code>, còn bản hợp nhất dùng <code>Findings Imported V2</code>. Luật tìm Workflow.Status sai cấu trúc có thể bỏ sót cả cảnh báo khẩn về bản sao lưu."),
    p("A security standard groups controls around a set of requirements. For instance, a foundational standard can include a check for unrestricted administration access. Other standards reflect industry benchmarks. Check the recording requirements for each control that depends on AWS Config. Missing configuration data can leave a gap even when the dashboard displays a reassuring score.",
      "Tiêu chuẩn bảo mật (security standard) gom các kiểm soát quanh một bộ yêu cầu. Chẳng hạn chuẩn nền có thể chứa phép kiểm quyền quản trị không giới hạn. Chuẩn khác phản ánh tiêu chí ngành. Bạn kiểm yêu cầu ghi dữ liệu cho từng kiểm soát phụ thuộc AWS Config. Thiếu dữ liệu cấu hình có thể tạo khoảng trống dù bảng điều khiển hiện điểm có vẻ yên tâm."),
    p("In a multi-account setup, use a delegated security administrator and review cross-Region aggregation. Confirm that the expected accounts, Regions and integrations actually contribute findings. A dashboard with no reports from staging might indicate a quiet environment or a broken connection.",
      "Với nhiều tài khoản, đội dùng quản trị viên bảo mật được uỷ quyền và rà việc tổng hợp chéo vùng. Bạn xác nhận tài khoản, vùng và tích hợp dự kiến thực sự gửi phát hiện. Bảng không có báo cáo từ staging có thể do môi trường yên ắng hoặc kết nối hỏng."),
    h("A report that needs an owner",
      "Báo cáo cần người phụ trách"),
    p("Here is a fictional excerpt in AWS Security Finding Format (ASFF), for reading only and untested on AWS. It leaves out fields needed for a full submission. Use it to practise reading a report rather than treating it as an actual assessment of a live bucket.",
      "Đây là đoạn trích giả lập theo định dạng phát hiện bảo mật AWS (ASFF), đọc hiểu, chưa chạy trên AWS. Ví dụ lược bỏ các trường cần cho bản gửi đầy đủ. Bạn dùng nó để tập đọc báo cáo về bucket."),
    mau("json", `{
  "GeneratorId": "example/public-backup",
  "Severity": {"Label": "CRITICAL"},
  "Compliance": {"Status": "FAILED"},
  "Resources": [
    {"Type": "AwsS3Bucket", "Id": "arn:aws:s3:::labflow-backup"}
  ],
  "Workflow": {"Status": "NEW"}
}`),
    p("Start with GeneratorId to see which check reported the problem. Severity labels the issue CRITICAL, but what actually failed? Compliance says the check failed and Resources names labflow-backup. The final Workflow field says NEW, so the on-call engineer can now ask the storage owner to investigate that particular bucket.",
      "Bạn bắt đầu với GeneratorId để biết phép kiểm nào báo lỗi. Severity ghi mức CRITICAL, nhưng cụ thể điều gì đã hỏng? Compliance báo phép kiểm trượt, còn Resources nêu tên labflow-backup. Trường Workflow cuối ghi NEW, nên người trực có thể giao đội lưu trữ điều tra đúng bucket ấy."),
    h("Two machines with the same flaw",
      "Hai máy có cùng lỗ hổng"),
    p("A vulnerability is a weakness that can expose a system to harm. Inspector can scan supported EC2 software inventories, container images in ECR and Lambda dependencies. Depending on the selected scanning features, it may also inspect function code. Check the coverage of each workload, including whether the machine uses an agent or a supported agentless scan.",
      "Lỗ hổng (vulnerability) là điểm yếu có thể khiến hệ thống chịu thiệt hại. Inspector có thể quét danh mục phần mềm EC2, ảnh container trong ECR và thư viện phụ thuộc Lambda được hỗ trợ. Tuỳ tính năng quét đã chọn, nó còn có thể xem mã hàm. Đội kiểm phạm vi từng ứng dụng, kể cả máy dùng tác tử hay cách quét không tác tử được hỗ trợ."),
    p("The Common Vulnerability Scoring System (CVSS) describes the severity of a vulnerability. Two machines might share a base score of 9.8 even though one serves public requests and the other sits behind a restricted network boundary. The Inspector score can account for network reachability, but it’s available only for EC2 package vulnerability findings and excludes Ubuntu instances. An empty score on Ubuntu is expected. Compare exposure and available fixes before scheduling the work.",
      "Hệ thống chấm điểm lỗ hổng chung (CVSS) mô tả mức nghiêm trọng của lỗ hổng. Hai máy có thể cùng điểm cơ sở 9,8 dù một máy phục vụ khách từ Internet, máy kia nằm sau ranh giới mạng hạn chế. Điểm Inspector có thể xét đường mạng tới máy, nhưng chỉ có với phát hiện lỗ hổng gói phần mềm trên EC2 và không có cho máy Ubuntu. Trường điểm trống trên Ubuntu là bình thường. Bạn so mức hở và bản vá có sẵn trước khi xếp lịch."),
    p("Suppose Inspector finds a vulnerable library in an image that LabFlow pushed last month. Does the web service still use that image? Match the image digest to the running tasks before deciding which deployment to patch. Rebuild the affected image and verify that the old revision has left the fleet.",
      "Giả sử Inspector tìm thấy thư viện có lỗ hổng trong ảnh LabFlow đẩy lên tháng trước. Dịch vụ web còn dùng ảnh ấy không? Bạn so digest ảnh với các task đang chạy rồi mới quyết định cần vá lượt triển khai nào. Đội dựng lại ảnh bị ảnh hưởng rồi xác minh bản cũ đã rời dàn máy."),
    h("Which bags should Macie open?",
      "Macie nên mở những túi nào?"),
    p("Before enabling discovery, check the cost of bucket monitoring and the volume of data to scan. Limit any test job to synthetic documents and remove test objects and scheduled jobs afterwards. The local exercise below uses counts only.",
      "Trước khi bật khám phá, đội kiểm phí theo dõi bucket và lượng dữ liệu cần quét. Đội giới hạn tác vụ thử vào tài liệu giả rồi dọn đối tượng và tác vụ định kỳ thử khi xong. Bài tại máy dưới đây chỉ dùng số đếm."),
    p("Personally identifiable information (PII) can identify a person. Macie can use managed identifiers to recognize sensitive patterns and custom identifiers for internal conventions. An allow list can reduce false positives for known test values. Avoid placing actual customer records in tickets or notification messages.",
      "Thông tin định danh cá nhân (PII) có thể nhận diện một người. Macie có thể dùng bộ nhận diện có sẵn để tìm mẫu nhạy cảm và bộ tự viết cho quy ước nội bộ. Danh sách cho phép giúp giảm báo nhầm với giá trị thử đã biết. Đội tránh đưa hồ sơ khách thật vào phiếu việc hoặc tin thông báo."),
    loi("The team assumes automated discovery has inspected every object because a bucket has a sensitivity score. Sampling can miss a document. Use targeted discovery jobs for high-value prefixes and verify that the integration exports the findings the team expects.",
      "Đội nghĩ khám phá tự động đã xem mọi đối tượng vì bucket có điểm nhạy cảm. Lấy mẫu có thể bỏ sót tài liệu. Đội dùng tác vụ khám phá có mục tiêu cho tiền tố quan trọng và xác minh tích hợp xuất đúng phát hiện cần nhận."),
    h("Five actions before three",
      "Năm việc trước ba giờ"),
    p("When the storage owner receives the report, the team can mark it NOTIFIED. For control findings, CSPM automatically sets RESOLVED when Compliance.Status becomes PASSED. If the problem returns, CSPM moves NOTIFIED or RESOLVED back to NEW. Use SUPPRESSED for an approved exception and record when the exception expires. That way the team can distinguish a recurring fault from a deliberate exception.",
      "Khi người phụ trách kho nhận báo cáo, đội có thể đánh dấu NOTIFIED. Với phát hiện sinh từ kiểm soát, CSPM tự đặt RESOLVED khi Compliance.Status chuyển thành PASSED. Nếu lỗi quay lại, CSPM đưa NOTIFIED hoặc RESOLVED về NEW. Đội dùng SUPPRESSED cho ngoại lệ đã duyệt và ghi ngày hết hạn. Nhờ vậy đội phân biệt được lỗi tái diễn với ngoại lệ có chủ đích."),
    p("The storage team can contain the exposure while the platform team prepares the patch. Before changing access, check which applications depend on the bucket and preserve the current policy for the investigation. After the change, verify that an approved reader still works and that an unintended reader is denied. Record the test time alongside the finding.",
      "Đội lưu trữ có thể chặn đường truy cập hở trong lúc đội nền tảng chuẩn bị bản vá. Trước khi đổi quyền, bạn kiểm ứng dụng nào phụ thuộc bucket và giữ chính sách hiện tại để điều tra. Sau khi đổi, bạn xác minh bên đọc đã duyệt vẫn dùng được và bên không được phép bị từ chối. Đội ghi thời điểm thử cạnh phát hiện."),
    p("Do the same for the server. A fresh scan of a replacement image tells you something about the package. The deployment inventory tells you whether the running service actually uses that replacement. Keep both pieces of evidence with the ticket so another engineer can reproduce the decision.",
      "Bạn làm tương tự với máy chủ. Lượt quét mới trên ảnh thay thế cho biết tình trạng gói phần mềm. Danh mục triển khai cho biết dịch vụ đang chạy có thực sự dùng bản thay thế ấy không. Đội giữ cả hai bằng chứng trong phiếu để kỹ sư khác có thể kiểm lại quyết định."),
    p("If the scan ends with excluded objects, record the exclusions and assign a follow-up review. This matters when the backup includes file formats that the selected scan cannot inspect.",
      "Nếu lượt quét bỏ qua một số đối tượng, đội ghi danh sách ấy và giao người rà tiếp. Việc này quan trọng khi sao lưu có định dạng mà lượt quét đã chọn không đọc được."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Rank the four cases in the model before running Node. Assume the test identity is still active and the isolated development machine holds no customer data.", "Xếp bốn trường hợp trong mô hình trước khi chạy Node. Giả sử danh tính thử vẫn hoạt động và máy phát triển cách ly không giữ dữ liệu khách."],
    ["Write five actions with owners and evidence of completion. Change the development machine to a public production server and explain the new order.", "Viết năm việc cùng người phụ trách và bằng chứng hoàn tất. Đổi máy phát triển thành máy sản xuất công khai rồi giải thích thứ tự mới."],
  ],
  giai: [
    chay(`const cases = [
  { name: "dev", flaw: true },
  { name: "backup", public: true, identifiers: 500 },
  { name: "web", public: true, flaw: true },
  { name: "test-user", oldCredential: true }
];
function priority(item) {
  if (item.public && item.identifiers) return 1;
  if (item.public && item.flaw) return 2;
  if (item.oldCredential) return 3;
  return 4;
}
cases.sort((a, b) => priority(a) - priority(b));
for (const item of cases) console.log(priority(item), item.name);`, `1 backup
2 web
3 test-user
4 dev`),
    p("This is a local decision rule for the given cases. The storage owner restricts unintended public access and the incident lead investigates downloads. The platform team patches the public server, the identity owner reviews the old credential and the development team schedules the isolated fix. A second public server joins the urgent patch group.",
      "Đây là luật quyết định tại máy cho các trường hợp đã cho. Đội lưu trữ hạn chế truy cập công khai ngoài ý muốn, trưởng ca điều tra lượt tải. Đội nền tảng vá máy công khai, người quản lý danh tính rà thông tin đăng nhập cũ và đội phát triển lên lịch sửa máy cách ly. Máy công khai thứ hai gia nhập nhóm vá khẩn."),
  ],
  tuKiem: [
    [["Does Macie prove a leak occurred?", "Macie chứng minh dữ liệu đã rò rỉ chưa?"],
      ["A content finding identifies sensitive material. Check access evidence to determine whether someone obtained it.", "Phát hiện nội dung nhận diện dữ liệu nhạy cảm. Bạn kiểm bằng chứng truy cập để xác định có người lấy được hay không."]],
    [["Why check the format before routing?", "Sao kiểm định dạng trước khi định tuyến?"],
      ["A filter expects specific field names and nesting. A different schema can leave an urgent report unmatched.", "Bộ lọc đòi tên trường và cấu trúc cụ thể. Lược đồ khác có thể khiến báo cáo khẩn không khớp."]],
    [["Why compare two identical CVSS scores?", "Sao so hai điểm CVSS giống nhau?"],
      ["The affected systems may have very different exposure. Check reachability and business impact before scheduling a fix.", "Hai hệ thống có thể hở rất khác nhau. Bạn kiểm khả năng tiếp cận và tác động nghiệp vụ trước khi xếp lịch sửa."]],
    [["When can you close a ticket?", "Khi nào đóng phiếu?"],
      ["Check the corrected resource and the fresh assessment. For a CSPM control finding, PASSED automatically moves the workflow to RESOLVED.", "Bạn kiểm tài nguyên đã sửa và kết quả đánh giá mới. Với phát hiện từ kiểm soát CSPM, PASSED tự đưa trạng thái xử lý về RESOLVED."]],
  ],
  phongVan: [
    [["How would you reduce two thousand alerts?", "Em giảm hai nghìn cảnh báo thế nào?"],
      ["“I’d group reports by resource and root cause. Then I’d look for the combination of sensitive data, public exposure and evidence of activity, and give each urgent case an owner.”", "“Em gom báo cáo theo tài nguyên và nguyên nhân gốc. Sau đó em tìm nơi vừa có dữ liệu nhạy cảm, vừa hở công khai và có dấu hiệu hoạt động rồi giao người phụ trách từng ca khẩn.”"]],
    [["How would you control discovery costs?", "Em kiểm soát phí khám phá thế nào?"],
      ["“I’d estimate the data volume first and use sampling to guide deeper jobs. For an important backup I’d specify exactly which objects the review needs to cover.”", "“Em ước tính lượng dữ liệu trước rồi dùng lấy mẫu để chọn nơi quét sâu. Với bản sao lưu quan trọng, em xác định rõ đối tượng nào cần được rà.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-7-5-kms-van-hanh", "Protect artifacts with KMS", "Bảo vệ tạo tác bằng KMS"),
  lien: [
    link("cloud-aws", "aws-2-1-s3", "Cloud AWS · S3", "Cloud AWS · S3"),
    link("docker", "dk-3-2-tag-digest", "Docker · Image identity", "Docker · Nhận diện ảnh"),
  ],
});
