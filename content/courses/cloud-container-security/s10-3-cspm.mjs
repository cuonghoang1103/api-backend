import { bai, h, p, loi, soDo, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["The LabFlow team has fixed a Docker permission problem, but a customer still sees an old attachment without signing in. The engineer who owns the API can’t find a request in its logs. This lesson follows that missing request out to the cloud, where you’ll assess account coverage and decide which finding to investigate first.",
      "Đội LabFlow vừa sửa quyền Docker, vậy mà khách vẫn xem được tệp đính kèm cũ khi chưa đăng nhập. Người phụ trách API tìm mãi không thấy yêu cầu trong log. Bài này theo dấu yêu cầu ấy ra ngoài cloud để bạn kiểm độ bao phủ tài khoản và chọn phát hiện cần điều tra trước."],
  noiDung: [
    h("The request that never reached the API", "Yêu cầu chưa từng tới API"),
    p("Customers normally ask the booking service for permission to read a file. The service checks who owns the booking and issues a short-lived link to storage, which serves the bytes directly. If the storage service also permits anonymous reads, the API can make every decision correctly while the attachment stays exposed.",
      "Khách thường xin dịch vụ đặt lịch cho phép đọc tệp. Dịch vụ kiểm người sở hữu lịch rồi cấp liên kết ngắn hạn tới kho lưu trữ, nơi trả nội dung trực tiếp. Nếu kho cũng cho đọc ẩn danh thì API có thể quyết định đúng mọi lần mà tệp vẫn lộ."),
    p("The combination of permissions, network settings, logging and other controls in effect at a given moment is the cloud’s security posture. <strong>Cloud security posture management</strong>, or CSPM, means checking that posture against expectations, assigning findings to owners and checking again after a change. A snapshot answers what you could see at one point in time, so record when you took it.",
      "Quyền, thiết lập mạng, ghi log và các biện pháp đang có hiệu lực tại một thời điểm tạo nên tư thế bảo mật của cloud. <strong>Cloud security posture management</strong>, viết tắt CSPM, là việc đối chiếu tư thế ấy với yêu cầu, giao người xử lý phát hiện rồi kiểm lại sau khi thay đổi. Một bản chụp cho biết bạn thấy gì tại một thời điểm nên cần ghi lúc thu thập."),
    p("LabFlow keeps live attachments in R2 and a separate archive in AWS. The team needs to account for both copies, including any test bucket left over from a migration. The first question is therefore which storage locations exist, followed by who can read each copy through each available route.",
      "LabFlow giữ tệp đang dùng ở R2 và một bản lưu trữ riêng trên AWS. Đội phải tính cả hai bản, kể cả bucket thử còn sót sau lần chuyển hệ thống. Bạn hỏi trước có những nơi lưu nào, rồi mới hỏi ai đọc được từng bản qua từng đường."),
    h("What does a full account scan cover?", "Quét toàn tài khoản bao phủ những gì?"),
    p("Prowler and ScoutSuite can inspect cloud configuration through provider APIs. Prowler lets a team organize checks around security controls and frameworks, while ScoutSuite provides a way to browse a collected view of services and potential issues. For either tool, agree on the services and regions to inspect and check the current support matrix before relying on a result.",
      "Prowler và ScoutSuite có thể kiểm cấu hình cloud qua API nhà cung cấp. Prowler giúp đội tổ chức phép kiểm theo biện pháp và bộ chuẩn, còn ScoutSuite giúp duyệt dữ liệu đã thu về dịch vụ và vấn đề tiềm ẩn. Với cả hai, bạn thống nhất dịch vụ, vùng cần xem rồi tra danh sách hỗ trợ hiện hành trước khi dựa vào kết quả."),
    p("For an AWS account, list the regions in use, global services and expected resources independently of the scanner. Use a dedicated identity with the read permissions needed for the chosen checks, and review failures to collect data. An access error on a bucket policy can leave the most important question unanswered even when the scan finishes.",
      "Với tài khoản AWS, bạn lập danh sách vùng đang dùng, dịch vụ toàn cục và tài nguyên dự kiến từ nguồn độc lập với máy quét. Bạn dùng danh tính riêng có quyền đọc cần thiết cho phép kiểm đã chọn rồi xem các lỗi thu thập. Lỗi truy cập policy bucket có thể khiến câu hỏi quan trọng nhất vẫn bỏ ngỏ dù lượt quét đã kết thúc."),
    p("A team with two accounts can make a convincing dashboard from just one. Compare the inventory with the account and region list in the report, then ask whether each applicable check actually ran. Keep the report private because the list of exposed resources and the identities that own them can be sensitive in its own right.",
      "Đội có hai tài khoản vẫn có thể dựng bảng tổng quan rất thuyết phục từ một tài khoản. Bạn so kiểm kê với danh sách tài khoản và vùng trong báo cáo rồi hỏi từng phép kiểm áp dụng có chạy thật không. Nên giữ kín báo cáo vì danh sách tài nguyên đang lộ và danh tính sở hữu chúng cũng là thông tin nhạy cảm."),
    soDo("Y[Expected resources] --> C[Configuration checks]\n  C --> F[Findings and gaps]\n  L[Activity records] --> F\n  F --> O[Owner and next action]",
      "Y[Tài nguyên dự kiến] --> C[Kiểm cấu hình]\n  C --> F[Phát hiện và chỗ thiếu]\n  L[Nhật ký hoạt động] --> F\n  F --> O[Người phụ trách và việc tiếp theo]"),
    h("What did the provider observe?", "Nhà cung cấp đã quan sát được gì?"),
    p("AWS Security Hub can bring security findings together and evaluate supported controls when the required features are configured. GuardDuty looks for signs of suspicious activity using the data sources available to it. A storage control can flag an unsafe setting while an activity finding gives you reason to investigate events in a particular period.",
      "AWS Security Hub có thể tập hợp phát hiện bảo mật và đánh giá các kiểm soát được hỗ trợ khi đã cấu hình tính năng cần thiết. GuardDuty tìm dấu hiệu hoạt động đáng ngờ từ những nguồn dữ liệu có sẵn. Một phép kiểm lưu trữ có thể báo thiết lập nguy hiểm, còn phát hiện về hoạt động khiến bạn cần điều tra sự kiện trong một khoảng thời gian cụ thể."),
    p("For the R2 copy, start with the account’s own bucket settings and review the public access routes individually. Cloudflare Security Center can help you identify supported issues across the account, with coverage depending on the available features. Check the actual bucket and any connected domain even if the dashboard has no finding for them.",
      "Với bản R2, bạn bắt đầu từ thiết lập bucket trong tài khoản rồi xem từng đường truy cập công khai. Cloudflare Security Center có thể giúp tìm những vấn đề được hỗ trợ trong tài khoản, phạm vi tuỳ tính năng sẵn có. Bạn kiểm trực tiếp bucket và miền đã nối dù bảng tổng quan không báo gì về chúng."),
    p("If a customer saw a file, preserve the time and the route they used without copying the signed link into a ticket. A download may have come from a cache or a link that was still valid, so compare its timing with the access policy and available delivery records. Look for evidence of exposure before you estimate how many people were affected.",
      "Nếu khách đã xem tệp, bạn giữ thời điểm và đường họ dùng, tránh chép liên kết có chữ ký vào phiếu việc. Lượt tải có thể đến từ bộ nhớ đệm hoặc liên kết còn hạn nên bạn so thời điểm với chính sách truy cập và bản ghi phân phối hiện có. Bạn tìm bằng chứng về việc lộ dữ liệu trước khi ước lượng số người bị ảnh hưởng."),
    loi("A reviewer closes a public storage finding because the application requires a login. The storage service makes its own authorization decision, so a direct read can remain possible. Verify the effective settings and use a harmless test object in your own lab to check the intended access path.",
      "Người review đóng phát hiện về kho công khai vì ứng dụng bắt đăng nhập. Kho tự quyết định quyền truy cập nên vẫn có thể đọc trực tiếp. Bạn kiểm thiết lập có hiệu lực rồi dùng tệp thử vô hại trong lab của mình để xác nhận đường truy cập dự kiến."),
    h("Choosing what to do before lunch", "Chọn việc cần làm trước giờ nghỉ"),
    p("Consider a public bucket of approved logos, a public archive of private bookings and a region that returned no data. The archive needs prompt containment and an investigation into possible access. Ask the owner to confirm the intended audience for the logos and restore visibility into the missing region, particularly if it may contain another archive.",
      "Bạn xét bucket công khai chứa logo đã duyệt, kho lịch riêng tư đang mở và một vùng không trả dữ liệu. Kho lịch cần được khoanh vùng sớm và điều tra khả năng đã có người đọc. Bạn nhờ chủ dữ liệu xác nhận đối tượng được xem logo rồi khôi phục khả năng quan sát vùng bị thiếu, nhất là khi đó có thể là nơi giữ bản lưu khác."),
    p("For each decision, record the asset, evidence, owner and next check. A useful closure test for the archive covers both a denied anonymous request and an authorized download. If you can establish only the current policy, describe the earlier exposure window as unknown until you have evidence for it.",
      "Mỗi quyết định cần có tài sản, bằng chứng, người xử lý và phép kiểm tiếp theo. Khi đóng việc về kho lịch, bạn kiểm cả yêu cầu ẩn danh bị từ chối lẫn lượt tải hợp lệ thành công. Nếu chỉ xác định được chính sách hiện tại, bạn ghi thời gian từng bị lộ là chưa rõ cho đến khi có bằng chứng."),
    p("For the next scan, agree on a time to review new findings with the team that owns the archive. If the same setting keeps returning, compare the change history with the deployment calendar. You may find that the team fixed the live bucket by hand while the next deployment still carries the old policy.",
      "Trước lượt quét sau, bạn hẹn đội quản lý kho cùng xem các phát hiện mới. Nếu cùng thiết lập cứ quay lại, bạn so lịch sử thay đổi với lịch triển khai. Có thể đội đã sửa bucket đang dùng bằng tay trong khi lần triển khai tiếp theo vẫn mang chính sách cũ.")
  ],
  may: true, phut: 25,
  viec: [
    ["Use node posture.cjs on your own machine with the sample below. The JSON lists expected assets, their intended audiences and the observed access modes. Mark the missing observation before reading the answer and decide who should investigate it.",
      "Bạn chạy node posture.cjs trên máy với mẫu bên dưới. JSON liệt kê tài sản dự kiến, người được xem và chế độ truy cập quan sát được. Trước khi xem đáp án, bạn đánh dấu chỗ thiếu quan sát rồi chọn người cần điều tra."],
    ["Add a second private archive and record that the scan was denied access to its policy. Check whether the output still distinguishes a collection failure from an observed exposure, then change the archive to public and run again.",
      "Bạn thêm kho riêng tư thứ hai và ghi việc máy quét bị từ chối đọc chính sách. Bạn xem kết quả còn phân biệt lỗi thu thập với việc đã quan sát thấy lộ dữ liệu không, rồi đổi kho thành công khai và chạy lại."],
    ["Draft a two-sentence handover for the next operator. Include what you saw, what you still need to confirm and one test using only synthetic data.",
      "Bạn viết hai câu bàn giao cho người trực kế tiếp. Nội dung gồm điều đã thấy, điều còn cần xác nhận và một phép thử chỉ dùng dữ liệu giả."]
  ],
  giai: [
    chay(`const inventory = JSON.parse('{"logos":"public","archive":"private","uploads":"private"}');
const observed = JSON.parse('{"logos":"public","archive":"public"}');
for (const [asset, expected] of Object.entries(inventory)) {
  const actual = observed[asset];
  if (!["public", "private"].includes(actual)) {
    console.log(asset, "check coverage");
  } else if (actual !== expected) {
    console.log(asset, "review access");
  } else {
    console.log(asset, "matches");
  }
}`,
      `logos matches
archive review access
uploads check coverage`),
    p("The loop starts with the inventory, so uploads appears even though the collector missed it. The first condition treats an absent or unfamiliar value such as denied as a coverage issue. Only a known value reaches the comparison, which flags the public archive for immediate review.",
      "Vòng lặp bắt đầu từ kiểm kê nên uploads vẫn hiện dù bên thu thập bỏ sót. Điều kiện đầu coi giá trị vắng mặt hoặc lạ như denied là vấn đề bao phủ. Chỉ giá trị đã biết mới tới phép so, nơi kho công khai bị đánh dấu cần xem ngay."),
    p("A handover might read “The archive allows public access in this sample and the uploads policy is unknown. Please verify the policy with the storage owner and test an anonymous read of a dummy object after containment.” The matching logo row tells you only that the observed mode agrees with the declared audience.",
      "Bạn có thể bàn giao thế này “Trong mẫu này kho lưu trữ cho truy cập công khai, còn chính sách uploads chưa rõ. Nhờ người phụ trách kho xác minh chính sách rồi thử đọc ẩn danh một tệp giả sau khi khoanh vùng.” Dòng logo khớp chỉ cho biết chế độ quan sát được đúng với đối tượng dự kiến.")
  ],
  tuKiem: [
    [["Why might the API have no record of a download?",
      "Vì sao API có thể thiếu bản ghi tải tệp?"],
     ["The storage service or a cache can serve the file directly. Check the delivery route before interpreting the silence in the application log.",
      "Kho hoặc bộ nhớ đệm có thể trả tệp trực tiếp. Bạn kiểm đường phân phối trước khi diễn giải việc log ứng dụng im lặng."]],
    [["Does a public setting establish that someone read a file?",
      "Thiết lập công khai có chứng minh ai đó đã đọc tệp không?"],
     ["It establishes a potential route subject to the other controls in effect. To establish use, look for access evidence covering the relevant period and route.",
      "Nó cho thấy đường truy cập tiềm năng còn phụ thuộc các kiểm soát khác. Để xác nhận đã dùng, bạn tìm bằng chứng truy cập đúng thời gian và đường đi."]],
    [["What should you do with an unscanned region?",
      "Bạn xử lý vùng chưa quét thế nào?"],
     ["Check whether the scope and scanner identity cover that region. Record it as unknown until you can validate the resources and checks there.",
      "Bạn kiểm phạm vi và danh tính máy quét có bao phủ vùng ấy không. Ghi chưa rõ tới khi xác minh được tài nguyên và phép kiểm tại đó."]],
    [["When would you consult GuardDuty?",
      "Khi nào bạn xem GuardDuty?"],
     ["I’d look for activity findings when investigating possible misuse of an identity. I’d also check which data sources were available during the period in question.",
      "Mình xem phát hiện về hoạt động khi điều tra khả năng danh tính bị dùng sai. Mình cũng kiểm nguồn dữ liệu nào có sẵn trong khoảng thời gian ấy."]]
  ],
  phongVan: [
    [["How do you prioritize cloud findings?",
      "Bạn ưu tiên phát hiện trên cloud thế nào?"],
     ["“I start with the data and the path to it. In the LabFlow exercise the archive came first because private bookings were exposed, and I’d ask another operator to check the missing uploads record in parallel.”",
      "“Em bắt đầu từ dữ liệu và đường tới đó. Trong bài LabFlow em ưu tiên kho lưu trữ vì lịch riêng tư bị lộ, đồng thời nhờ người trực khác kiểm bản ghi uploads còn thiếu.”"]],
    [["What would you ask before trusting an account report?",
      "Bạn hỏi gì trước khi tin báo cáo tài khoản?"],
     ["“I’d ask which accounts, regions and global services were included and which API calls failed. In my local exercise I used the inventory as the starting point so that an absent asset still showed up.”",
      "“Em hỏi đã bao gồm tài khoản, vùng và dịch vụ toàn cục nào, lời gọi API nào lỗi. Trong bài chạy trên máy em lấy kiểm kê làm điểm xuất phát để tài sản thiếu quan sát vẫn hiện ra.”"]]
  ],
  tiep: link("cloud-container-security", "ccs-10-4-iac-scan", "10.4 — Checking the proposed change", "10.4 — Kiểm thay đổi sắp đưa lên"),
  lien: [
    link("cloud-aws", "aws-13-4-bao-mat", "AWS security services", "Dịch vụ bảo mật AWS"),
    link("cloud-container-security", "ccs-3-1-bucket-lo", "Public buckets", "Bucket công khai")
  ],
});
