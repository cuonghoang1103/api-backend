import { soDo, bai, h, p, bang, loi, link, chay } from './_chung.mjs';

export default bai({
  lead: [
    'Your team has a forty-page architecture report and a release next Friday. You ask who will test the backups. Everyone looks at the person who wrote the report. Nobody has a ticket. It’s like putting the results of a medical checkup in a drawer and carrying on as before. Here you’ll learn to run a Well-Architected Review that ends with named owners, deadlines and tests you can put into the next sprint.',
    'Đội bạn có báo cáo kiến trúc dài bốn mươi trang và sẽ phát hành vào thứ Sáu tuần tới. Bạn hỏi ai thử khôi phục bản sao lưu thì mọi người nhìn sang người viết báo cáo. Chẳng ai có thẻ việc cả. Chuyện này giống đi khám sức khoẻ xong rồi cất kết quả vào ngăn kéo. Bài này giúp bạn tổ chức một buổi rà soát Well-Architected để khi ra về, cả đội biết ai làm gì, hạn chót và cách kiểm tra trong đợt phát triển tới.',
  ],
  noiDung: [
    h('Who needs to be in the room?', 'Mời những ai vào buổi rà soát?'),
    p('Set aside two to four hours for a first review of a small system. Choose one workload, meaning the resources and processes that together deliver a business outcome. For LabFlow, follow a student from checking a room to receiving confirmation. Include the booking database and the email queue. Leave the company’s unrelated payroll system out of scope.',
      'Bạn có thể dành hai đến bốn giờ cho lần đầu rà soát một hệ thống nhỏ. Hãy chọn một khối công việc (workload), tức nhóm tài nguyên và quy trình cùng phục vụ một mục tiêu nghiệp vụ. Với LabFlow, bạn đi theo sinh viên từ lúc xem phòng đến khi nhận thư xác nhận. Phạm vi này gồm cơ sở dữ liệu đặt phòng và hàng đợi thư, còn hệ thống tính lương của công ty thì để dịp khác.'),
    p('Invite the technical lead, a developer, an operator, a security specialist and the product owner. On a small team one person may cover several roles. Ask for a diagram, the current decision records and evidence of the last deployment and restore. The product owner can explain what happens if a student loses a reservation, while the operator can tell you how long it takes to recover one.',
      'Bạn mời trưởng nhóm kỹ thuật, lập trình viên, người vận hành, người phụ trách bảo mật và đại diện sản phẩm. Đội nhỏ thì một người có thể kiêm vài vai trò. Hãy xin sơ đồ, hồ sơ quyết định hiện hành và bằng chứng về lần triển khai, phục hồi gần nhất. Đại diện sản phẩm biết sinh viên mất lượt đặt thì sao, còn người vận hành biết khôi phục mất bao lâu.'),
    p('During the meeting, ask “Could someone on duty recover a booking tonight?” If the answer is “I think so,” ask to see the drill record. A review that punishes the person who admits a gap encourages everyone else to hide theirs. Write down what the team knows, what remains untested and what to do next.',
      'Trong buổi họp, bạn hỏi “Tối nay người trực có khôi phục được lượt đặt phòng không?” Nếu câu trả lời là “Chắc được”, hãy xin xem biên bản diễn tập. Phạt người chỉ ra thiếu sót thì lần sau những người khác sẽ ngại nói thật. Bạn cần ghi rõ điều đã biết, điều chưa thử và việc sẽ làm tiếp.'),
    h('What goes into the tool?', 'Ghi gì vào công cụ rà soát?'),
    p('In AWS Well-Architected Tool, describe the workload, its business purpose, regions and environment. Choose the base framework and any relevant specialist guidance. Work through the questions together. Mark the practices you can demonstrate and use notes to record the evidence, such as the date and result of the last recovery exercise.',
      'Trong AWS Well-Architected Tool, bạn mô tả khối công việc, mục tiêu nghiệp vụ, vùng và môi trường chạy. Chọn bộ khung chung và hướng dẫn chuyên ngành phù hợp rồi cùng nhau trả lời từng câu. Bạn đánh dấu các thực hành có thể chứng minh và ghi bằng chứng, chẳng hạn ngày diễn tập phục hồi gần nhất cùng kết quả.'),
    p('The tool uses the answers to identify risks and provide an improvement plan. You can export a report for the team. If you work outside AWS, keep a question list and the evidence in a versioned JSON file. Either way, someone still has to turn each finding into a task.',
      'Công cụ dựa vào câu trả lời để nhận diện rủi ro và đưa ra kế hoạch cải tiến. Bạn có thể xuất báo cáo cho cả đội. Nếu làm ngoài AWS, bạn có thể lưu câu hỏi và bằng chứng trong tệp JSON có quản lý phiên bản. Dù dùng cách nào, đội vẫn phải chuyển từng phát hiện thành đầu việc cụ thể.'),
    h('A specialist’s examination', 'Khi cần khám chuyên khoa'),
    p('A general checkup covers a lot, but an eye specialist asks different questions. A lens adds questions for a particular kind of workload. LabFlow might use the Serverless Lens for its email function and the SaaS Lens for its shared booking platform. A hospital might also use a custom lens for its internal policies.',
      'Khám tổng quát bao quát nhiều vấn đề, nhưng bác sĩ mắt sẽ hỏi sâu hơn. Thấu kính chuyên ngành (lens) bổ sung câu hỏi riêng cho từng loại hệ thống. LabFlow có thể dùng Serverless Lens cho hàm gửi thư và SaaS Lens cho nền tảng đặt phòng dùng chung. Một bệnh viện còn có thể dùng bộ câu hỏi riêng (custom lens) theo quy định nội bộ.'),
    p('For serverless functions, ask how long a cold start takes when a fresh runtime must initialize. What happens when many events arrive together and the concurrency limit is reached? If the same event arrives twice, a worker should recognize the booking identifier and avoid sending two emails. Also check whether writing the result can trigger the same function again.',
      'Với hàm serverless, bạn hỏi lần khởi động nguội (cold start) mất bao lâu khi phải khởi tạo môi trường chạy mới. Khi nhiều sự kiện tới cùng lúc và chạm giới hạn chạy đồng thời thì sao? Nếu một sự kiện tới hai lần, tiến trình gửi thư cần nhận ra mã đặt phòng để tránh gửi hai thư. Bạn cũng cần xem việc ghi kết quả có tự kích hoạt lại chính hàm đó không.'),
    p('For software as a service (SaaS), treat each customer organization as a tenant. Can one department read another’s bookings? Can a busy department slow everyone else down? Can you attribute spending to each tenant? For the Data Analytics Lens, trace a report back to its sources, check data quality, inspect storage partitions and ask who can read each dataset.',
      'Với phần mềm dạng dịch vụ (SaaS), mỗi tổ chức khách hàng là một bên thuê (tenant). Một khoa có đọc được lịch đặt của khoa khác không? Một khoa bận có làm chậm tất cả không? Có tính được chi phí từng khoa không? Với Data Analytics Lens, bạn lần từ báo cáo về nguồn, kiểm tra chất lượng dữ liệu, cách phân vùng lưu trữ và quyền đọc từng tập dữ liệu.'),
    loi('A reviewer selects “not applicable” because nobody has tested recovery. The risk disappears from the report just when the team needs to see it. Reserve that answer for a genuine mismatch and explain it. For example, the separate analytics pipeline may be outside a review limited to booking.',
      'Người rà soát chọn “không áp dụng” vì nghĩ chưa thử khôi phục thì cứ bỏ qua. Rủi ro biến mất khỏi báo cáo đúng lúc đội cần nhìn thấy nó. Chỉ dùng lựa chọn này khi câu hỏi thực sự không phù hợp và ghi lý do. Ví dụ, luồng phân tích độc lập có thể nằm ngoài phạm vi rà soát đặt phòng.'),
    h('From risk to a ticket', 'Từ rủi ro đến thẻ việc'),
    p('A high-risk issue (HRI) can have serious consequences for security, data or service continuity. An exposed private store or a recovery plan nobody has tested deserves immediate attention. A medium-risk issue (MRI) might make spending harder to track or troubleshooting slower. These are examples for discussion. Use the actual question and evidence to judge severity.',
      'Rủi ro cao (high-risk issue, HRI) có thể gây hậu quả nghiêm trọng cho bảo mật, dữ liệu hoặc khả năng phục vụ liên tục. Kho dữ liệu riêng bị mở công khai hay kế hoạch phục hồi chưa từng thử đều cần xem ngay. Rủi ro trung bình (medium-risk issue, MRI) có thể khiến đội khó theo dõi chi phí hay tìm lỗi chậm hơn. Đây là ví dụ để thảo luận. Mức độ cụ thể dựa vào câu hỏi và bằng chứng.'),
    p('Priority answers a different question. Given the impact and the effort, what can we do first? LabFlow uses P0 for immediate work, P1 for the next sprint and P2 for work this quarter. A serious exposure that takes weeks to fix still needs containment today. Record the temporary measure and the reason for any delay in the architecture decision record.',
      'Mức ưu tiên trả lời câu hỏi đội nên làm gì trước khi xét tác động và công sức. LabFlow dùng P0 cho việc làm ngay, P1 cho đợt phát triển kế tiếp (sprint) và P2 cho việc trong quý. Nếu phải mất vài tuần mới sửa tận gốc một nguy cơ nghiêm trọng, đội vẫn cần khoanh vùng ngay hôm nay. Hãy ghi biện pháp tạm thời và lý do trì hoãn vào hồ sơ quyết định kiến trúc.'),
    bang([['Finding', 'Phát hiện'], ['Owner and due date', 'Phụ trách và hạn'], ['Acceptance test', 'Tiêu chí đạt']],
      [['P0 · Public access', 'P0 · Kho mở công khai'], ['Mai, today', 'Mai, hôm nay'], ['Anonymous read denied', 'Đọc ẩn danh bị từ chối']],
      [['P0 · Restore untested', 'P0 · Chưa thử phục hồi'], ['An, Friday', 'An, thứ Sáu'], ['Booking restored in 30 min', 'Phục hồi lượt đặt trong 30 phút']],
      [['P1 · Shared capacity', 'P1 · Dùng chung tài nguyên'], ['Bình, next sprint', 'Bình, đợt tới'], ['Other tenant meets p95', 'Khoa khác vẫn đạt p95']],
      [['P2 · Missing tags', 'P2 · Thiếu thẻ'], ['Mai, this quarter', 'Mai, quý này'], ['Bill grouped by project', 'Tách được hoá đơn theo dự án']]),
    p('For An’s ticket, start the clock when the simulated outage begins. Stop it when a known booking is visible and the calendar matches. A restore that finishes in 24 minutes leaves six minutes against the target. A database that starts in 24 minutes but needs another ten for verification misses it by four.',
      'Với thẻ của An, bạn bấm giờ từ khi bắt đầu giả lập sự cố. Chỉ dừng khi thấy lượt đặt đã biết và lịch phòng khớp. Nếu phục hồi xong trong 24 phút thì còn dư sáu phút. Nếu cơ sở dữ liệu khởi động sau 24 phút nhưng cần thêm mười phút kiểm tra thì đội trễ bốn phút.'),
    h('Two snapshots, two weeks apart', 'Hai dấu mốc cách nhau hai tuần'),
    soDo(`A[M1] --> B[Fix] --> C[Verify]
  C[Verify] -->|Pass| D[M2]
  C[Verify] -->|Fail| E[Reopen]`,
      `A[M1] --> B[Sửa] --> C[Kiểm tra]
  C[Kiểm tra] -->|Đạt| D[M2]
  C[Kiểm tra] -->|Lỗi| E[Mở lại]`),
    p('A milestone captures the answers and risks at a point in time. Save M1 after the review and M2 after verifying the fixes. The following local Node.js example uses invented records. Each label represents one outstanding issue. Save it as review.js and run <code>node review.js</code>. It just counts the issues the team has already classified.',
      'Dấu mốc (milestone) lưu câu trả lời và rủi ro tại một thời điểm. Bạn lưu M1 sau khi rà soát và M2 sau khi kiểm chứng các cách sửa. Ví dụ Node.js chạy cục bộ dưới đây dùng dữ liệu giả định. Mỗi nhãn đại diện cho một vấn đề còn mở. Bạn lưu vào review.js rồi chạy <code>node review.js</code>. Chương trình chỉ đếm theo phân loại có sẵn của đội.'),
    chay(`const milestones = [
  { id: 'M1', issues: ['SEC', 'REL', 'COST', 'SaaS'] },
  { id: 'M2', issues: ['COST', 'SaaS'] }
];
const high = ['SEC', 'REL'];
for (const { id, issues } of milestones) {
  const count = issues.filter(issue => high.includes(issue)).length;
  console.log(id, 'HRI:', count, 'MRI:', issues.length - count);
}`, `M1 HRI: 2 MRI: 2
M2 HRI: 0 MRI: 2`),
    p('Two high risks out of two are closed, a 100% reduction in that category. Two medium risks remain. Check that both snapshots cover the same workload and that the team actually verified the fixes. A change of scope could produce exactly the same numbers.',
      'Cả hai rủi ro cao đã được xử lý, tức giảm 100% trong nhóm đó. Hai vấn đề trung bình vẫn còn. Bạn hãy xem hai dấu mốc có cùng phạm vi và đội đã kiểm chứng cách sửa chưa. Chỉ đổi phạm vi thôi cũng có thể cho ra đúng những con số này.'),
    p('Configuration drift happens when running systems gradually diverge from the design. The public exposure reported by Toyota illustrates how long a mistake can go unnoticed. Schedule another review quarterly or twice a year, and revisit the workload after a serious incident, before a major release or when the architecture changes.',
      'Trôi cấu hình (configuration drift) xảy ra khi hệ thống đang chạy dần lệch khỏi thiết kế. Sự cố dữ liệu bị mở công khai mà Toyota công bố cho thấy một sai sót có thể tồn tại rất lâu. Bạn có thể hẹn rà soát mỗi quý hoặc nửa năm, đồng thời xem lại sau sự cố nghiêm trọng, trước đợt phát hành lớn hoặc khi đổi kiến trúc.'),
  ],
  may: true, phut: 30,
  viec: [
    ['Choose one lens and write three questions for LabFlow. Use the table as the initial evidence and record one justified exclusion.', 'Chọn một thấu kính và viết ba câu hỏi cho LabFlow. Dùng bảng làm bằng chứng ban đầu và ghi lý do loại một nội dung khỏi phạm vi.'],
    ['Classify the four findings. Draft two P0 tickets with owners, deadlines and a way to verify each fix. Decide when the other two belong on the calendar.', 'Phân loại bốn phát hiện. Viết hai thẻ P0 có người phụ trách, hạn chót và cách kiểm chứng. Xếp lịch cho hai việc còn lại.'],
    ['Save a paper snapshot called M1. Suppose only the access fix passes. Predict M2, then check your count by changing the second list in the example. Schedule the next review.', 'Ghi dấu mốc M1 trên giấy. Giả sử chỉ việc sửa quyền truy cập đạt yêu cầu. Dự đoán M2 rồi sửa danh sách thứ hai trong ví dụ để kiểm tra phép đếm. Hẹn lần rà soát tiếp theo.'],
  ],
  giai: [
    p('I chose SaaS. Can department A see B’s bookings? Does B still meet 400 ms p95 when A sends 25 requests per second? Can we allocate spending by department? The warehouse is outside this booking review because it receives an independent nightly export.',
      'Mình chọn SaaS. Khoa A có xem được lượt đặt của B không? B còn đạt p95 400 ms khi A gửi 25 yêu cầu mỗi giây không? Có tách được chi phí từng khoa không? Kho phân tích nằm ngoài phạm vi đặt phòng vì nhận dữ liệu qua đợt xuất riêng mỗi đêm.'),
    p('M1 contains two high risks, public access and untested recovery, plus two medium risks, shared capacity and missing tags. Mai should block anonymous reads today and verify that authorized users still have access. An should recover and verify a booking by Friday. The capacity test goes into the next sprint and tagging into this quarter.',
      'M1 có hai rủi ro cao là truy cập công khai và chưa thử phục hồi, cùng hai rủi ro trung bình là dùng chung tài nguyên và thiếu thẻ. Hôm nay Mai chặn đọc ẩn danh và kiểm tra người có quyền vẫn truy cập được. An phục hồi và đối chiếu lượt đặt trước hạn thứ Sáu. Thử tải vào đợt tới, gắn thẻ trong quý này.'),
    p('With only SEC closed, M2 should contain REL, COST and SaaS. Only REL is high risk, so one HRI and two MRIs remain. Book the next full review for three months from now and follow up on the failed recovery immediately.',
      'Nếu chỉ xử lý xong SEC, M2 còn REL, COST và SaaS. Chỉ REL thuộc nhóm cao nên còn một HRI và hai MRI. Hẹn rà soát toàn bộ sau ba tháng và xử lý ngay lần phục hồi chưa đạt.'),
  ],
  tuKiem: [
    [['Why add a lens?', 'Vì sao cần thêm thấu kính?'], ['It brings questions specific to the workload, such as whether two tenants can see each other’s data.', 'Thấu kính bổ sung câu hỏi đặc thù, chẳng hạn hai bên thuê có nhìn thấy dữ liệu của nhau không.']],
    [['Does every HRI become a P0 ticket?', 'Mọi HRI đều thành thẻ P0 sao?'], ['Severity describes the risk. Priority also considers effort, urgency and available ways to contain the damage.', 'Mức độ mô tả rủi ro. Khi xếp ưu tiên còn phải xét công sức, độ khẩn cấp và cách hạn chế thiệt hại.']],
    [['Why save M1 before fixing anything?', 'Sao phải lưu M1 trước khi sửa?'], ['It preserves the original answers so you can explain which changes reduced the risk.', 'M1 giữ câu trả lời ban đầu để bạn giải thích thay đổi nào đã giảm rủi ro.']],
    [['When would a second review be urgent?', 'Khi nào cần rà soát lại ngay?'], ['After a major outage, check the assumptions the incident exposed before waiting for the quarterly meeting.', 'Sau sự cố lớn, hãy kiểm tra các giả định bị bộc lộ qua sự cố trước khi tới lịch họp quý.']],
  ],
  phongVan: [
    [['You have fifteen high risks and room for three fixes. Which ones?', 'Có 15 rủi ro cao mà chỉ sửa kịp ba, em chọn thế nào?'], ['“I’d check for active exposure or a chance of losing data first. I’d pick the three changes that reduce the most immediate harm and put temporary controls around anything we have to defer. Each remaining item needs an owner and a date.”', '“Em sẽ xem có dữ liệu nào đang bị lộ hoặc có nguy cơ mất không. Em chọn ba việc giảm thiệt hại trước mắt nhiều nhất và đặt biện pháp tạm thời cho phần phải hoãn. Mỗi việc còn lại cần người phụ trách và ngày xử lý.”']],
    [['What is a useful review outcome?', 'Kết quả nào cho thấy buổi rà soát có ích?'], ['“I want the person on duty to be able to restore a booking within the agreed time. If we can show that in a drill and record it at the next milestone, I can explain exactly what improved.”', '“Em muốn người trực khôi phục được lượt đặt trong thời gian đã chốt. Nếu diễn tập chứng minh được và đội ghi lại ở dấu mốc tiếp theo, em có thể nói rõ mình đã cải thiện điều gì.”']],
  ],
  tiep: link('cloud-architecture', 'cloudarch-1-4-azure-gcp-khung', 'Compare the same questions across three clouds.', 'Đối chiếu các câu hỏi ấy trên ba nền tảng đám mây.'),
  lien: [
    link('incident-response', 'ir-11-1-tabletop', 'Incident Response · Tabletop exercise', 'Incident Response · Diễn tập trên bàn'),
    link('deploy-vps', 'deploy-15-3-lui-ban-sao-luu', 'Deploy to VPS · Recovery', 'Deploy lên VPS · Phục hồi từ bản sao'),
  ],
});
