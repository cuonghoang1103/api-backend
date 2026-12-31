import { bai, h, p, loi, mau, chay, soDo, link } from './_chung.mjs';

export const hamBai = bai({
  lead: ["The LabFlow release job reports two serious vulnerabilities. One is in a maintenance utility that the API never starts, while the other affects a library used on every public request. You have time for one fix before the next release review, so you’ll trace each finding to its owner and explain which one needs attention first.","Tác vụ phát hành LabFlow báo hai lỗ hổng nghiêm trọng. Một lỗi nằm trong tiện ích bảo trì mà API không khởi chạy, lỗi kia ảnh hưởng thư viện dùng cho mọi yêu cầu công khai. Bạn có thời gian sửa một lỗi trước buổi duyệt tiếp theo nên sẽ lần từng phát hiện tới người phụ trách và giải thích lỗi nào cần xử lý trước."],
  noiDung: [
    h("Two ways to inspect the same release",
      "Hai cách xem cùng bản phát hành"),
    p("Trivy can inspect images and source trees, and it also supports checks for exposed secrets and configuration mistakes. Grype concentrates on matching software packages to vulnerability records. A team can standardize on one scanner in continuous integration and use the other to investigate a disputed result on a critical service.",
      "Trivy kiểm tra image và cây mã nguồn, đồng thời hỗ trợ tìm bí mật bị lộ và lỗi cấu hình. Grype tập trung đối chiếu gói phần mềm với hồ sơ lỗ hổng. Đội có thể thống nhất một máy quét trong CI và dùng máy còn lại để điều tra phát hiện còn tranh cãi trên dịch vụ quan trọng."),
    p("The first task is to identify the components in the final image. Syft can produce a software bill of materials, or SBOM, a list of packages with identifying details such as versions and ecosystems. Grype can read that inventory, so the team can check earlier releases against updated advisory data without fetching every image again.",
      "Việc đầu tiên là nhận diện thành phần trong image cuối. Syft có thể tạo danh mục thành phần phần mềm (SBOM), tức danh sách gói kèm thông tin nhận diện như phiên bản và hệ sinh thái. Grype đọc được danh mục đó nên đội có thể đối chiếu các bản cũ với dữ liệu cảnh báo mới mà không tải lại từng ảnh."),
    soDo("A[Runtime image] --> B[Trivy report]\n  A --> C[Syft inventory]\n  C --> D[Grype report]\n  B --> E[Review findings]\n  D --> E",
      "A[Ảnh chạy thật] --> B[Báo cáo Trivy]\n  A --> C[Danh mục Syft]\n  C --> D[Báo cáo Grype]\n  B --> E[Duyệt phát hiện]\n  D --> E"),
    p("If the tools disagree, compare the exact image digest, target platform, package location and database freshness. One scanner may have recognized a nested library that the other missed. A distribution may also have backported a fix to an older version, so check the vendor advisory before treating a version comparison as proof.",
      "Nếu hai công cụ bất đồng, bạn so digest chính xác, nền tảng đích, vị trí gói và độ mới cơ sở dữ liệu. Một máy quét có thể nhận ra thư viện lồng mà máy kia bỏ sót. Bản phân phối cũng có thể chuyển bản vá về phiên bản cũ nên bạn xem cảnh báo của nhà cung cấp trước khi coi so sánh phiên bản là bằng chứng."),
    h("Reading a finding from left to right",
      "Đọc một phát hiện từ trái sang phải"),
    p("Start with the target printed above the table. An operating system package belongs to the distribution or base image, while an application library can arrive through a dependency that your project never names directly. In a Java service, for example, a framework can bring a logging library into the final archive.",
      "Bạn bắt đầu từ đối tượng quét ghi phía trên bảng. Gói hệ điều hành thuộc bản phân phối hoặc ảnh nền, còn thư viện ứng dụng có thể đến qua thư viện phụ thuộc mà dự án chưa từng gọi tên trực tiếp. Trong dịch vụ Java chẳng hạn, framework có thể đưa thư viện ghi log vào tệp đóng gói cuối."),
    p("The package name and vulnerability identifier tell you what to look up. A CVE is a public identifier for a reported vulnerability. Read severity alongside status, installed version and fixed version, then check whether that fix applies to the distribution and release you actually ship.",
      "Tên gói và mã lỗ hổng cho biết bạn cần tra gì. CVE là mã định danh công khai của lỗ hổng đã báo cáo. Bạn đọc mức độ cùng trạng thái, phiên bản cài và bản đã vá rồi kiểm tra bản sửa có áp dụng cho bản phân phối và bản phát hành đang dùng không."),
    p("For an OS finding, rebuild with an updated base or remove a utility that the service can do without. For an application finding, trace the dependency chain, update the project and lockfile, then run tests. In both cases the evidence of repair is a fresh scan of the rebuilt image.",
      "Với phát hiện ở hệ điều hành, bạn dựng lại bằng ảnh nền cập nhật hoặc bỏ tiện ích mà dịch vụ không cần. Với phát hiện ở ứng dụng, bạn lần chuỗi phụ thuộc, cập nhật dự án và tệp khoá rồi chạy kiểm thử. Cả hai trường hợp đều cần quét lại ảnh vừa dựng để có bằng chứng đã sửa."),
    h("Why a lower score can come first",
      "Vì sao điểm thấp hơn có thể được xử lý trước?"),
    p("The Common Vulnerability Scoring System, or CVSS, summarizes technical severity. Imagine a score of 9.8 for an internal maintenance utility and 7.5 for a parser handling public requests. The parser deserves immediate attention if the affected path is reachable and the issue appears in CISA’s Known Exploited Vulnerabilities catalog, or KEV.",
      "Hệ thống chấm điểm lỗ hổng CVSS tóm tắt mức độ nghiêm trọng kỹ thuật. Giả sử tiện ích bảo trì nội bộ có điểm 9,8 còn bộ phân tích yêu cầu công khai có điểm 7,5. Bộ phân tích cần được chú ý ngay nếu đường mã bị ảnh hưởng có thể chạy tới và lỗi nằm trong danh mục lỗ hổng đã bị khai thác (KEV) của CISA."),
    p("KEV records evidence of exploitation in the wild. The Exploit Prediction Scoring System, or EPSS, estimates the probability of observed exploitation over the next thirty days. Both help prioritize work, but neither tells you whether your application calls the vulnerable function.",
      "KEV ghi nhận bằng chứng khai thác ngoài thực tế. Hệ thống dự báo khai thác (EPSS) ước tính xác suất quan sát được hoạt động khai thác trong ba mươi ngày tới. Cả hai giúp xếp thứ tự công việc nhưng không cho biết ứng dụng của bạn có gọi hàm lỗi hay không."),
    p("That last question is about <strong>reachability</strong>. Trace a request through the enabled features and check whether it enters the affected code. A Vulnerability Exploitability eXchange statement, or VEX, can record a product-specific assessment and its justification. Revisit that assessment when the configuration or dependency changes.",
      "Câu hỏi cuối liên quan tới <strong>khả năng chạy tới</strong> (reachability). Bạn lần theo yêu cầu qua tính năng đang bật và kiểm tra nó có vào đoạn mã ảnh hưởng không. Tài liệu VEX có thể ghi đánh giá dành riêng cho sản phẩm cùng lý do. Bạn xem lại đánh giá khi cấu hình hoặc thư viện thay đổi."),
    h("What if there is no fix?",
      "Nếu chưa có bản vá thì sao?"),
    p("A team might block releases on fixable high-severity findings while reporting every finding to an owner. For an exposed component with no fix, consider disabling the affected feature or restricting access and require a separate release decision. The absence of a patch can make mitigation more urgent.",
      "Đội có thể chặn phát hành khi gặp lỗi mức cao đã có bản sửa và vẫn báo mọi phát hiện cho người phụ trách. Với thành phần đang phơi ra mà chưa có bản vá, bạn cân nhắc tắt tính năng ảnh hưởng hoặc hạn chế truy cập và yêu cầu quyết định phát hành riêng. Thiếu bản vá có thể khiến việc giảm thiểu càng cấp thiết."),
    loi("A team filters out unfixed findings because it wants an actionable build log. The same filter feeds the tracking report, so a public vulnerability disappears from the review queue. Keep an unfiltered inventory and make the blocking rule a separate decision.",
      "Đội lọc bỏ lỗi chưa vá được vì muốn nhật ký dựng chỉ chứa việc làm được ngay. Bộ lọc đó cũng cấp dữ liệu cho báo cáo theo dõi nên lỗ hổng công khai biến mất khỏi hàng chờ. Bạn giữ danh mục đầy đủ và tách quyết định chặn riêng."),
    mau("yaml", "vulnerabilities:\n  - id: \"<advisory-id>\"\n    expired_at: 2027-01-31\n    statement: \"Import disabled, verified by release test\""),
    p("This illustrative <code>.trivyignore.yaml</code> entry uses a placeholder for the advisory. The section selects vulnerabilities, the identifier scopes the decision, the expiration limits its lifetime and the statement explains the evidence. Require review of the change, record the owner and check that the pipeline actually loads the intended file.",
      "Mục minh hoạ <code>.trivyignore.yaml</code> dùng chỗ giữ chỗ cho mã cảnh báo. Phần đầu chọn nhóm lỗ hổng, mã giới hạn quyết định, ngày hết hạn giới hạn thời gian và lời giải thích nêu bằng chứng. Bạn yêu cầu duyệt thay đổi, ghi người phụ trách và kiểm tra pipeline thực sự nạp đúng tệp."),
    p("The date in the example assumes a review on the first day of January. In practice, calculate the deadline from the approval date and assign someone to recheck it. An exception copied into the next release needs fresh evidence.",
      "Ngày trong ví dụ giả định đã duyệt vào đầu tháng Một. Khi làm thật, bạn tính hạn từ ngày duyệt và giao người kiểm lại. Ngoại lệ chép sang bản phát hành sau cần có bằng chứng mới."),
    p("A new reviewer asks why the exception mentions the import feature when the advisory names a parser. The parser may be shared by two routes, with the import route disabled and the preview route still enabled. Trace both paths before accepting the exception, and attach the result to the same release identifier as the scan.",
      "Người duyệt mới hỏi vì sao ngoại lệ nhắc tính năng nhập khi cảnh báo nêu bộ phân tích. Hai đường xử lý có thể dùng chung bộ phân tích, trong đó đường nhập đã tắt còn đường xem trước vẫn bật. Bạn lần cả hai trước khi duyệt ngoại lệ và gắn kết quả với cùng mã bản phát hành như lần quét."),
    p("A useful exception has a person responsible for checking those assumptions. Give that person a reminder before expiry so they can test the current image while the evidence is still available.",
      "Ngoại lệ cần người chịu trách nhiệm kiểm tra giả định. Bạn nhắc người đó trước hạn để họ thử ảnh hiện tại khi bằng chứng vẫn còn."),
    p("The pipeline also needs to distinguish a finding from a failed scan. If the scanner cannot load its database, an empty report tells the reviewer very little. Record the completion status, database timestamp and image identifier alongside the findings so the reviewer can tell a completed scan from an interrupted one.",
      "Pipeline cũng cần phân biệt phát hiện với lần quét thất bại. Nếu máy quét không nạp được cơ sở dữ liệu, báo cáo trống cho người duyệt rất ít thông tin. Bạn ghi trạng thái hoàn thành, thời điểm dữ liệu và mã image cạnh phát hiện để phân biệt lần quét xong với lần bị gián đoạn."),
    p("Finally, review how the scanner itself enters the build. A workflow that follows a mutable action tag may run different code tomorrow with the same repository permissions. Pin the reviewed revision and make updates visible to the team that owns the release process.",
      "Cuối cùng bạn rà cách chính máy quét đi vào bản dựng. Quy trình dùng tag action có thể thay đổi sẽ có thể chạy mã khác ngày mai với cùng quyền kho mã. Bạn ghim bản đã duyệt và cho đội phụ trách phát hành thấy từng lần cập nhật."),
    p("Heartbleed affected OpenSSL and showed how a library supplied by the operating system could expose sensitive memory. Log4Shell affected Log4j and showed how a logging dependency buried in an application could become a serious exposure. The examples explain why the team needs both inventories and a way to identify every affected release.",
      "Heartbleed ảnh hưởng OpenSSL và cho thấy thư viện do hệ điều hành cung cấp có thể làm lộ bộ nhớ nhạy cảm. Log4Shell ảnh hưởng Log4j và cho thấy thư viện ghi log nằm sâu trong ứng dụng có thể gây rủi ro lớn. Hai ví dụ giải thích vì sao đội cần cả hai danh mục và cách nhận diện mọi bản phát hành bị ảnh hưởng."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Save <code>triage.js</code> and run <code>node triage.js</code>. The records are fictional, with deliberately simplified evidence and no real scanner output.","Lưu <code>triage.js</code> rồi chạy <code>node triage.js</code>. Bản ghi là giả định với bằng chứng đơn giản hoá, không phải kết quả quét thật."],
    ["Write a patch plan for each row. Add a third package with unknown reachability and decide who should investigate it.","Viết kế hoạch vá cho từng dòng. Bạn thêm gói thứ ba chưa rõ khả năng chạy tới và quyết định ai cần điều tra."],
    ["Draft an exception lasting thirty days for a verified case. Include evidence that would make the team reopen it earlier.","Soạn ngoại lệ kéo dài ba mươi ngày cho trường hợp đã kiểm chứng. Bạn nêu bằng chứng khiến đội mở lại vụ việc sớm hơn."],
  ],
  giai: [
    chay(`const findings = JSON.parse(\`[
  {"name":"maintenance","source":"os","cvss":9.8,"reachable":false,"used":false,"fixed":true},
  {"name":"parser","source":"app","cvss":7.5,"reachable":true,"public":true,"kev":true,"fixed":false}
]\`);
for (const item of findings) {
  let action = "investigate";
  if (item.used === false) action = "remove";
  if (item.reachable && item.public && item.kev) {
    action = item.fixed ? "patch now" : "mitigate now";
  }
  console.log(item.source, item.name, item.cvss, action);
}`,
      `os maintenance 9.8 remove
app parser 7.5 mitigate now`),
    p("The public parser comes first because the evidence combines exposure, reachability and known exploitation. The unused tool should be removed from the runtime image. Unknown reachability deserves investigation by the service owner before granting any exception.", "Bộ phân tích công khai đứng đầu vì bằng chứng kết hợp độ phơi ra, khả năng chạy tới và khai thác đã biết. Tiện ích thừa nên được bỏ khỏi ảnh chạy thật. Người phụ trách dịch vụ cần điều tra trường hợp chưa rõ đường mã trước khi cấp ngoại lệ."),
    p("A suitable exception might cite a disabled feature and identify the test proving that it stays disabled. Reopen the decision if the feature is enabled or a patched dependency becomes available.", "Ngoại lệ phù hợp có thể nêu tính năng đã tắt và phép thử chứng minh nó vẫn tắt. Bạn mở lại quyết định nếu tính năng được bật hoặc có thư viện đã vá."),
  ],
  tuKiem: [
    [["Does CVSS measure local exposure?","CVSS có đo độ phơi ra tại hệ thống của bạn không?"],
      ["It describes technical severity. Local exposure depends on the deployment and the paths users can reach.","Nó mô tả mức độ kỹ thuật. Độ phơi ra phụ thuộc triển khai và các đường người dùng có thể chạm tới."]],
    [["Why save an SBOM?","Vì sao lưu SBOM?"],
      ["It records the components of a release. A later scan can compare them with new advisory data.","Nó ghi thành phần của bản phát hành. Lần quét sau có thể so chúng với dữ liệu cảnh báo mới."]],
    [["Who fixes a nested library?","Ai sửa thư viện lồng?"],
      ["The application owner traces the parent dependency. Updating that parent may bring in the corrected library.","Người phụ trách ứng dụng lần theo thư viện cha. Cập nhật thư viện cha có thể mang theo bản đã sửa."]],
    [["What does an expired exception mean?","Ngoại lệ hết hạn có nghĩa gì?"],
      ["The previous approval has ended. Review the finding again against current evidence.","Lần duyệt trước đã hết hiệu lực. Bạn rà lại phát hiện theo bằng chứng hiện tại."]],
  ],
  phongVan: [
    [["How would you handle a critical issue with no patch?","Bạn xử lý lỗi khẩn cấp chưa có bản vá thế nào?"],
      ["“I’d check whether requests reach it and isolate the affected feature if they do. I’d document the temporary control and ask for an explicit release decision while we track the fix.”","“Em kiểm tra yêu cầu có chạy tới lỗi không và cô lập tính năng nếu có. Em ghi biện pháp tạm rồi xin quyết định phát hành rõ ràng trong khi theo dõi bản sửa.”"]],
    [["Why do two tools disagree?","Vì sao hai công cụ bất đồng?"],
      ["“I’d first compare their targets and advisory sources. Then I’d check the package path and the vendor’s security notice to see which conclusion the evidence supports.”","“Em so đối tượng quét và nguồn cảnh báo trước. Sau đó em kiểm đường dẫn gói và thông báo bảo mật của nhà cung cấp để xem bằng chứng ủng hộ kết luận nào.”"]],
  ],
  tiep: link('cloud-container-security', 'ccs-5-3-distroless', "5.3 — Registry security", "5.3 — Bảo mật registry"),
  lien: [
    link("devsecops", "dso-5-2-trivy-ci", "DevSecOps · Trivy in CI", "DevSecOps · Trivy trong CI"),
    link("devsecops", "dso-7-1-sbom", "DevSecOps · SBOM", "DevSecOps · Danh mục thành phần"),
    link("docker", "dk-6-5-quet-chuoi-cung-ung", "Docker · Supply chain scanning", "Docker · Quét chuỗi cung ứng"),
  ],
});
