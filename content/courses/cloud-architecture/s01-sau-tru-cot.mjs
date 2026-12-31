import { soDo, bai, h, p, bang, loi, link, mau } from './_chung.mjs';

export default bai({
  lead: [
    'The first month of LabFlow goes beautifully. Bookings are quick, nobody calls support, and then the bill arrives at five times the estimate. On another project the bill is tiny, but a broken server takes the only copy of the data with it. You have an hour before the next release meeting. What would you ask to catch both problems? You’ll use the AWS Well-Architected Framework to inspect a design and explain one compromise to the product owner.',
    'Tháng đầu tiên của LabFlow diễn ra rất suôn sẻ. Sinh viên đặt phòng nhanh, chẳng ai gọi hỗ trợ, rồi hoá đơn về cao gấp năm lần dự tính. Ở dự án khác, hoá đơn rất thấp nhưng máy chủ hỏng là mất luôn bản dữ liệu duy nhất. Còn một giờ nữa tới cuộc họp phát hành, bạn sẽ hỏi gì để phát hiện cả hai vấn đề? Bài này giúp bạn dùng khung AWS Well-Architected để rà thiết kế và giải thích một lựa chọn đánh đổi với người phụ trách sản phẩm.',
  ],
  noiDung: [
    h('Six questions before takeoff', 'Sáu câu hỏi trước khi cất cánh'),
    p('Think of a temple with six pillars. Five steel columns give you little comfort if the sixth is paper. The framework gives a team a way to look for the weak column. Even an experienced pilot reads the checklist before departure, because the most familiar part of the job is often the easiest to skip.',
      'Hãy hình dung một ngôi đền có sáu cột. Dựng năm cột thép mà để một cột giấy thì vẫn có thể sập. Bộ khung giúp cả đội tìm ra chỗ yếu như vậy. Phi công nhiều kinh nghiệm vẫn đọc bảng kiểm trước khi cất cánh vì việc quen tay lại rất dễ bị bỏ qua.'),
    p('Start with operational excellence. If a release breaks booking tonight, can the person on duty see what changed and reverse it? Infrastructure as code (IaC) gives the team a recipe that can be reviewed and repeated. Small changes make it easier to tell which ingredient spoiled the dish.',
      'Đầu tiên là vận hành xuất sắc (operational excellence). Nếu bản phát hành tối nay làm hỏng tính năng đặt phòng, người trực có biết vừa đổi gì và quay lui được không? Hạ tầng dạng mã (infrastructure as code, IaC) giống công thức nấu ăn mà cả đội có thể duyệt và làm lại. Thay đổi nhỏ giúp bạn dễ nhận ra nguyên liệu nào làm hỏng món ăn.'),
    p('Write a runbook, a short set of instructions for a particular incident. Give it to someone who didn’t write it and rehearse a rollback. If that person has to phone the author to find the previous build, the team has found a missing step. Fix the instructions while the experience is fresh.',
      'Bạn hãy viết sổ tay xử lý sự cố (runbook) rồi nhờ một người khác làm theo để diễn tập quay lui. Nếu người ấy phải gọi tác giả mới tìm được bản phát hành trước, đội đã phát hiện một bước còn thiếu. Hãy sửa ngay khi mọi người vẫn nhớ rõ chuyện vừa xảy ra.'),
    p('Security works like a bank with a badge reader, a vault and a camera. Give each identity only the permissions it needs through IAM. Use TLS to protect traffic and a key management service such as AWS KMS for keys used to protect stored data. Check that the events you need for an investigation actually appear in your CloudTrail logs.',
      'Bảo mật (security) giống ngân hàng có thẻ từ, két sắt và máy quay. Qua IAM, hệ thống quản lý danh tính và quyền truy cập, bạn chỉ cấp những quyền cần dùng. Dùng TLS để bảo vệ đường truyền và dịch vụ như AWS KMS để quản lý khoá mã hoá dữ liệu lưu trữ. Hãy kiểm tra xem nhật ký CloudTrail có ghi những sự kiện cần cho việc điều tra hay không.'),
    h('What happens when a cable snaps?', 'Đứt một dây cáp thì sao?'),
    p('Reliability asks whether the service can recover when something breaks. A suspension bridge can keep carrying traffic after losing a cable if it was designed for that failure. In the cloud, an Availability Zone (AZ) is an isolated part of a region. Spreading an application across zones helps only if the surviving capacity and its dependencies can still handle the load.',
      'Độ tin cậy (reliability) đặt câu hỏi hệ thống phục hồi thế nào khi một phần bị hỏng. Cầu treo có thể vẫn cho xe qua sau khi đứt một dây cáp nếu đã được thiết kế để chịu sự cố đó. Vùng khả dụng (Availability Zone, AZ) là một phần được cách ly trong một vùng hạ tầng. Chạy qua nhiều AZ chỉ có ích khi phần còn lại và các dịch vụ phụ thuộc vẫn đủ sức gánh tải.'),
    p('Automatic restart helps a crashed process. A backup helps after an accidental deletion, provided you can restore it. Ask the team to recover a copy in isolation and check whether a student’s booking and the room calendar still agree. A successful backup notification alone cannot answer that question.',
      'Tự khởi động lại giúp xử lý tiến trình bị lỗi. Khi xoá nhầm dữ liệu, bạn cần bản sao lưu có thể khôi phục được. Hãy thử phục hồi ở nơi riêng rồi đối chiếu lượt đặt của sinh viên với lịch phòng. Thông báo sao lưu thành công chưa đủ để trả lời câu hỏi ấy.'),
    p('Performance efficiency means choosing resources that fit the work. A courier might take a motorbike across town and put a heavy shipment on a train. For LabFlow, measure the 95th percentile of booking latency at peak load. A content delivery network (CDN) can serve images close to students, while a slow booking query may need a better index.',
      'Với trụ cột hiệu năng (performance efficiency), bạn chọn tài nguyên sao cho phù hợp với công việc. Giao hàng nội thành có thể đi xe máy, còn chở hàng nặng đường dài thì dùng tàu hoả. Với LabFlow, hãy đo độ trễ p95 khi đặt phòng ở tải đỉnh. Mạng phân phối nội dung (CDN) giúp đưa ảnh tới gần sinh viên, còn truy vấn đặt phòng chậm có thể cần chỉ mục tốt hơn.'),
    h('What are you paying for overnight?', 'Ban đêm bạn đang trả tiền cho việc gì?'),
    p('Cost optimization starts with knowing which team uses what. Think of an electricity meter for each room. Tag resources with the project name, compare actual demand with machine size and turn off idle test environments. This process of matching capacity to demand is called right-sizing. Wait until usage is predictable before committing to a long contract.',
      'Tối ưu chi phí (cost optimization) bắt đầu từ việc biết đội nào đang dùng tài nguyên gì, như mỗi phòng có một đồng hồ điện. Bạn hãy gắn thẻ (tag) theo dự án, so tải thật với cỡ máy và tắt môi trường thử khi không dùng. Việc chọn cỡ tài nguyên vừa nhu cầu gọi là right-sizing. Khi mức dùng đã ổn định, đội mới có cơ sở cân nhắc cam kết dài hạn.'),
    p('Sustainability asks how much energy and carbon emissions go into each useful result. A driver can deliver five parcels along one route instead of making five separate trips. Likewise, batch work that can wait, remove unnecessary copies and compare processor choices for the same task. Keep any records the business is required to retain.',
      'Bền vững (sustainability) xét năng lượng và lượng phát thải cho mỗi đơn vị công việc. Người giao hàng có thể gom năm đơn cùng tuyến vào một chuyến. Tương tự, bạn có thể gom việc chưa cần xử lý ngay, bỏ bản sao dư và so các loại bộ xử lý trên cùng một tác vụ. Những hồ sơ bắt buộc phải lưu vẫn cần được giữ lại.'),
    h('Reading the AWS questions', 'Đọc bộ câu hỏi của AWS'),
    p('In the order we’ve just covered, the question groups are OPS, SEC, REL, PERF, COST and SUS. Each question leads to specific practices. For example, SEC 02 asks about managing identities. REL 09 concerns backups, including whether you test recovery. Use the identifiers to find the guidance, then bring evidence from your workload to the discussion. AWS reorganized the framework on 16 November 2026. Decisions for the whole organization, such as accounts, networking and central logs, now sit in a part called Cloud Foundations. The six pillars you see here belong to the part called Cloud Workloads, so older articles and videos may show a different layout.',
      'Sáu nhóm câu hỏi có mã OPS, SEC, REL, PERF, COST và SUS theo thứ tự các trụ cột vừa nêu. Mỗi câu dẫn tới những thực hành cụ thể. Chẳng hạn, SEC 02 hỏi về quản lý danh tính, còn REL 09 xét cả việc thử khôi phục từ bản sao lưu. Bạn dùng mã để tra hướng dẫn rồi mang bằng chứng của hệ thống mình ra thảo luận. Ngày 16/11/2026, AWS sắp xếp lại bộ khung. Những quyết định cho cả tổ chức như tài khoản, mạng và nhật ký tập trung được gom vào phần Cloud Foundations. Sáu trụ cột ở bài này thuộc phần Cloud Workloads, nên bài viết và video cũ hơn có thể trình bày khác.'),
    loi('A reviewer marks every practice as complete because a green report looks reassuring. The first restore then takes place during an outage, when nobody knows whether the backup is usable. Record the missing test and its impact while there is still time to run it.',
      'Người rà soát đánh dấu đạt hết vì nghĩ báo cáo toàn màu xanh sẽ khiến mọi người yên tâm. Đến khi xảy ra sự cố, cả đội mới khôi phục lần đầu và chẳng ai biết bản sao có dùng được không. Hãy ghi rõ phép thử còn thiếu và hậu quả khi chưa làm để đội kịp xử lý.'),
    soDo(`A[Backup] --> B[Restore]
  B[Restore] --> C[Check booking]
  C[Check booking] --> D[Pass]
  B[Restore] --> E[Failure]`,
      `A[Bản sao] --> B[Phục hồi]
  B[Phục hồi] --> C[Đối chiếu lịch]
  C[Đối chiếu lịch] --> D[Đạt]
  B[Phục hồi] --> E[Lỗi]`),
    h('The price of keeping a spare machine ready', 'Giữ một máy dự phòng chạy sẵn tốn bao nhiêu?'),
    p('A trade-off is a deliberate choice between competing goals. A second zone may improve reliability at extra cost. A web application firewall (WAF) and encryption add protection, so measure their effect on latency. Keeping machines warm helps with sudden peaks but consumes energy overnight. Writing IaC slows the first release and can save hours on every rebuild.',
      'Đánh đổi (trade-off) là chủ động lựa chọn khi các mục tiêu kéo ngược nhau. Thêm một AZ có thể tăng độ tin cậy và chi phí. Tường lửa ứng dụng web (WAF) và mã hoá tăng khả năng bảo vệ, nên bạn cần đo ảnh hưởng tới độ trễ. Giữ máy chạy sẵn giúp đón tải đột biến nhưng tốn điện cả đêm. Viết IaC mất công lúc đầu nhưng có thể tiết kiệm nhiều giờ mỗi lần dựng lại.'),
    p('Take the three-person LabFlow team, with 5,000 students a day and a test target of 25 RPS. Suppose a spare machine is needed for two hours a day. Over 30 days, continuous operation takes 24 × 30 = 720 machine-hours. Scheduling it for the rush takes 2 × 30 = 60 hours, saving 660 hours. Check startup time and what happens outside the window before proposing that change.',
      'Đội LabFlow có ba người, phục vụ 5.000 sinh viên mỗi ngày và thử tải ở 25 RPS. Giả sử cần thêm một máy trong hai giờ cao điểm mỗi ngày. Trong 30 ngày, chạy liên tục tốn 24 × 30 = 720 giờ máy. Chạy theo lịch chỉ cần 2 × 30 = 60 giờ, tiết kiệm 660 giờ. Trước khi đề xuất, bạn cần kiểm tra thời gian khởi động và khả năng chịu lỗi ngoài giờ cao điểm.'),
    bang([['Pillar', 'Trụ cột'], ['LabFlow evidence', 'Bằng chứng ở LabFlow']],
      ['OPS', ['Deployment history and rollback guide', 'Lịch sử triển khai và sổ tay quay lui']],
      ['SEC', ['Private PostgreSQL, HTTPS, scoped roles', 'PostgreSQL trong mạng riêng, HTTPS, quyền hẹp']],
      ['REL', ['Nightly copies, no restore drill yet', 'Sao lưu mỗi đêm, chưa thử phục hồi']],
      ['PERF', ['Calendar cache, peak latency unknown', 'Có bộ đệm lịch, chưa đo trễ lúc cao điểm']],
      ['COST', ['Project tags, test server schedule', 'Thẻ dự án, lịch chạy máy thử']],
      ['SUS', ['Old debug logs removed on schedule', 'Xoá nhật ký gỡ lỗi cũ theo lịch']]),
    p('This team is considering Singapore for users in Vietnam and Redis for the calendar. A cached timetable can be stale, so the database still decides whether a slot is free. The team proposes monthly restore drills and a health check that can trigger a restart. Those plans belong in the decision record until someone demonstrates they work.',
      'Đội đang cân nhắc Singapore cho người dùng ở Việt Nam và Redis để đệm lịch. Lịch trong bộ đệm có thể đã cũ nên cơ sở dữ liệu vẫn phải quyết định chỗ còn trống hay không. Đội đề xuất thử khôi phục mỗi tháng và dùng kiểm tra sức khoẻ để kích hoạt khởi động lại. Hãy ghi các dự định ấy vào hồ sơ quyết định rồi kiểm chứng từng việc.'),
    mau('yaml', `# LabFlow — local checklist
OPS: checked
SEC: checked
REL: high
PERF: watch
COST: checked
SUS: checked`),
    p('This example YAML file records four checks, one warning and one high risk. It is the team’s own shorthand. A high-risk issue (HRI) or medium-risk issue (MRI) in an actual review depends on the answers and the guidance for the question. Keep the evidence alongside the file in Git.',
      'Tệp YAML minh hoạ ghi bốn mục đạt, một cảnh báo và một rủi ro cao theo cách chấm của đội. Trong buổi rà soát thật, rủi ro cao (HRI) hay trung bình (MRI) phụ thuộc vào câu trả lời và hướng dẫn của từng câu hỏi. Hãy lưu bằng chứng cùng tệp trong Git.'),
    p('Two familiar incidents illustrate why operations and security belong together. At Uber, a credential in a code repository exposed data. At Equifax, a missed software update left a known vulnerability open. Scan repositories for secrets, revoke exposed credentials, require multi-factor authentication and check that patches actually reach running systems.',
      'Hai sự cố quen thuộc cho thấy vận hành và bảo mật gắn với nhau thế nào. Ở Uber, thông tin truy cập trong kho mã khiến dữ liệu bị lộ. Ở Equifax, một bản cập nhật bị bỏ sót khiến lỗ hổng đã biết vẫn tồn tại. Đội cần quét kho mã tìm bí mật, thu hồi thông tin đã lộ, yêu cầu xác thực nhiều yếu tố và kiểm tra bản vá đã tới hệ thống đang chạy chưa.'),
  ],
  phut: 25,
  viec: [
    ['Copy the six rows. Write one question per row and name the evidence you would ask for at handover.', 'Chép sáu dòng trong bảng. Mỗi dòng viết một câu hỏi và nêu bằng chứng bạn sẽ yêu cầu khi bàn giao.'],
    ['A new email worker can now read every archive. Update the checklist, identify two serious risks and propose a test for each fix.', 'Một tiến trình gửi thư mới có quyền đọc mọi kho lưu trữ. Cập nhật bảng kiểm, tìm hai rủi ro nghiêm trọng và đề xuất phép thử cho từng cách sửa.'],
    ['Add two sentences to your ADR explaining why you would or would not keep a spare running all night. State who should agree to the risk.', 'Thêm hai câu vào ADR giải thích vì sao nên hay không nên giữ máy dự phòng chạy suốt đêm. Ghi rõ ai cần đồng ý với rủi ro này.'],
  ],
  giai: [
    p('My handover questions cover the last rollback, the worker’s effective permissions, the latest successful restore, booking p95 at peak, spending by project and the lifetime of debug logs. I’d ask for a deployment record, a permission report, a drill report, a timing chart, a tagged bill and a retention rule respectively.',
      'Mình sẽ hỏi về lần quay lui gần nhất, quyền thực tế của tiến trình gửi thư, lần phục hồi thành công gần nhất, p95 đặt phòng lúc cao điểm, chi phí từng dự án và thời hạn giữ nhật ký gỡ lỗi. Bằng chứng tương ứng là lịch sử triển khai, báo cáo quyền, biên bản diễn tập, biểu đồ độ trễ, hoá đơn theo thẻ và quy tắc lưu giữ.'),
    p('SEC and REL now need urgent attention. Limit the worker to the data needed for confirmations and verify that it can send mail but cannot read an unrelated archive. Restore a backup in isolation and check a known booking. That leaves three checks, one warning and two serious gaps on the local sheet.',
      'SEC và REL đều cần xử lý sớm. Giới hạn quyền của tiến trình vào dữ liệu cần gửi thư, rồi thử xem nó vẫn gửi được thư nhưng bị từ chối khi đọc kho khác. Khôi phục bản sao ở nơi riêng và đối chiếu một lượt đặt đã biết. Bảng của đội còn ba mục đạt, một cảnh báo và hai thiếu sót nghiêm trọng.'),
    p('“We propose running the spare during registration to save 660 machine-hours per month. The product owner must accept the recovery time outside that window after a drill demonstrates we can meet the agreed target.”',
      '“Đội đề xuất chạy máy bổ sung trong giờ đăng ký để tiết kiệm 660 giờ máy mỗi tháng. Sau khi diễn tập chứng minh đạt mục tiêu, người phụ trách sản phẩm cần đồng ý với thời gian phục hồi ngoài khung giờ ấy.”'),
  ],
  tuKiem: [
    [['Which pillar asks about energy per booking?', 'Trụ cột nào xét năng lượng trên mỗi lượt đặt?'], ['Sustainability. A smaller bill alone does not show how much energy a successful booking uses.', 'Bền vững. Chỉ nhìn hoá đơn giảm thì chưa biết một lượt đặt thành công dùng bao nhiêu năng lượng.']],
    [['Why is a nightly backup insufficient evidence?', 'Vì sao sao lưu mỗi đêm vẫn chưa đủ bằng chứng?'], ['It shows a copy was made. A recovery drill tells you whether you can use it and how long that takes.', 'Bạn mới biết đã tạo bản sao. Diễn tập mới cho biết có dùng được bản đó không và mất bao lâu.']],
    [['Which pillars cover a missed patch?', 'Bỏ sót bản vá liên quan tới trụ cột nào?'], ['Security covers the exposure. Operational excellence covers the process that allowed the update to be missed.', 'Bảo mật xét nguy cơ bị khai thác. Vận hành xuất sắc xét quy trình khiến đội bỏ sót cập nhật.']],
    [['Can Redis settle two simultaneous bookings?', 'Redis đệm lịch có quyết định được hai lượt đặt cùng lúc không?'], ['A cached calendar can show the same slot to both users. Enforce the booking rule in the authoritative write path.', 'Bộ đệm có thể hiển thị cùng một chỗ cho cả hai người. Quy tắc chống đặt trùng phải được bảo đảm ở luồng ghi dữ liệu chính.']],
  ],
  phongVan: [
    [['How do you remember the six pillars?', 'Em nhớ sáu trụ cột bằng cách nào?'], ['“I follow a booking. Can we operate it, protect it and recover it? Is it fast enough? What does it cost and what resources does it consume? That takes me through operations, security, reliability, performance, cost and sustainability.”', '“Em đi theo một lượt đặt phòng. Đội có vận hành, bảo vệ và khôi phục được không? Người dùng chờ bao lâu? Mỗi lượt tốn bao nhiêu tiền và tài nguyên? Như vậy em nhớ được vận hành, bảo mật, tin cậy, hiệu năng, chi phí và bền vững.”']],
    [['How would you justify paying for another AZ?', 'Em thuyết phục quản lý chi tiền cho thêm một AZ thế nào?'], ['“I’d show what happens to bookings when the current zone goes down. Then I’d compare the cost of a second zone with the interruption the business can tolerate. I’d want a failover test before promising anything.”', '“Em sẽ cho quản lý thấy chuyện gì xảy ra với lượt đặt khi AZ hiện tại gặp sự cố. Sau đó em so chi phí thêm một AZ với mức gián đoạn nghiệp vụ chịu được. Em muốn thử chuyển dự phòng trước khi cam kết.”']],
  ],
  tiep: link('cloud-architecture', 'cloudarch-1-3-review', 'Turn these findings into a review and a repair plan.', 'Đưa các phát hiện vào buổi rà soát và lập kế hoạch khắc phục.'),
  lien: [
    link('system-design', 'sysd-3-2-cache', 'System Design · Caching', 'System Design · Bộ đệm'),
    link('deploy-vps', 'deploy-10-1-tao-sao-luu', 'Deploy to VPS · Backups', 'Deploy lên VPS · Tạo bản sao lưu'),
  ],
});
