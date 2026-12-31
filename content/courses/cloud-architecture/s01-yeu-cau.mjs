import { soDo, bai, h, p, bang, loi, link, mau } from './_chung.mjs';

export default bai({
  lead: [
    '“Registration opens on Monday. Can you make sure the site is fast and never goes down?” You have three engineers and a booking app called LabFlow. One colleague wants Kubernetes, another wants Kafka, and a third is already pricing a database in two regions. Before anyone orders infrastructure, you need five answers from the product team. By the end of this lesson you can turn those answers into a peak load estimate and a decision a teammate can challenge six months from now.',
    '“Thứ Hai mở đăng ký, em làm sao cho trang chạy nhanh và đừng bao giờ sập nhé.” Đội ba người làm ứng dụng đặt phòng LabFlow đã bàn tới Kubernetes, Kafka và cơ sở dữ liệu ở hai vùng. Trước khi thuê hạ tầng, hãy hỏi đội sản phẩm năm câu. Từ đó bạn sẽ biết cách ước lượng tải đỉnh và ghi lại lý do chọn kiến trúc để sáu tháng sau đồng đội còn xem xét được.',
  ],
  noiDung: [
    h('What does “fast” mean on Monday morning?', 'Sáng thứ Hai, thế nào là “nhanh”?'),
    p('Buying a tractor-trailer to pick up two bunches of vegetables at the corner shop would be quite a sight. Starting with a list of cloud services makes the same mistake. A builder asks who will live in the house, what the ground is like and how much the family can spend before choosing a brand of brick.',
      'Mua xe đầu kéo mười tám bánh chỉ để ra đầu ngõ mua hai bó rau thì hơi quá tay. Chọn sẵn một loạt dịch vụ đám mây khi vừa nhận đề bài cũng vậy. Trước khi xây nhà, thợ thường hỏi có mấy người ở, nền đất thế nào và gia đình có bao nhiêu tiền rồi mới tính chuyện mua gạch hãng nào.'),
    p('Functional requirements describe what people can do. LabFlow lets a student see free rooms, reserve a time slot and receive an email confirmation. Those features give you screens and API endpoints. The same screens could serve 500 students on one campus or 500,000 nationwide, with very different infrastructure underneath.',
      'Yêu cầu chức năng (functional requirements) cho biết người dùng làm được việc gì. Với LabFlow, sinh viên xem lịch phòng trống, đặt khung giờ và nhận thư xác nhận. Từ đó bạn biết cần làm màn hình và API nào. Cùng những màn hình ấy, phục vụ 500 sinh viên ở một cơ sở sẽ khác hẳn phục vụ 500.000 sinh viên cả nước.'),
    p('Non-functional requirements (NFRs) describe the conditions under which those features have to work. Ask the business analyst to walk you through the busiest minute. A student who gets a booking number immediately can wait a little for the email. A student who sees a spinner and clicks again may create a second booking.',
      'Yêu cầu phi chức năng (non-functional requirements, viết tắt là NFR) mô tả những điều kiện mà hệ thống phải đáp ứng khi thực hiện các chức năng ấy. Bạn hãy nhờ người phân tích nghiệp vụ kể lại phút bận nhất. Sinh viên đã nhận được mã đặt phòng có thể chờ thư thêm một lúc. Bạn nào cứ thấy biểu tượng xoay mãi có thể bấm lần nữa và vô tình đặt trùng.'),
    bang([['What to ask', 'Câu hỏi cần chốt'], ['Example answer', 'Câu trả lời giả định']],
      [['Load at opening?', 'Tải lúc mở đăng ký?'], ['25 requests/s for 10 minutes', '25 yêu cầu/giây trong 10 phút']],
      [['Booking latency?', 'Độ trễ khi đặt?'], ['p95 at most 400 ms', 'p95 tối đa 400 ms']],
      [['Availability window?', 'Đo sẵn sàng khi nào?'], ['99.9% over a full year', '99,9% trong cả năm']],
      [['Data restrictions?', 'Dữ liệu bị ràng buộc gì?'], ['Approved region, 90 days of audit logs', 'Vùng đã duyệt, nhật ký kiểm toán 90 ngày']],
      [['Monthly ceiling?', 'Trần mỗi tháng?'], ['USD 20 including backups', '20 USD gồm cả sao lưu']]),
    h('Count requests, then time the trip', 'Đếm lượt gọi rồi đo thời gian đi về'),
    soDo(`A[Click] --> B[API] --> C[Booking ID]
  B[API] --> D[Queue]
  D[Queue] --> E[Email]`,
      `A[Bấm đặt] --> B[API] --> C[Mã đặt]
  B[API] --> D[Hàng đợi]
  D[Hàng đợi] --> E[Thư]`),
    p('Load has two useful measures. Concurrent users are people using the system at the same time. Requests per second (RPS) count the calls they actually make. A hundred students reading a timetable can generate less traffic than ten browsers refreshing it every second. Ask how often the page refreshes and how many calls a single click triggers.',
      'Tải (load) gồm số người dùng đồng thời và số yêu cầu mỗi giây (requests per second, RPS). Một trăm sinh viên đang đọc lịch có khi tạo ít lưu lượng hơn mười trình duyệt cứ mỗi giây lại tải lịch một lần. Hãy hỏi trang tự làm mới bao lâu một lần và mỗi cú bấm phát sinh mấy lượt gọi.'),
    p('Course registration is quiet most days and can surge when the gate opens. A load balancer spreads requests across instances. Auto Scaling adds or removes capacity as demand changes, while a queue lets workers catch up on email later. If everyone arrives in the same second, check whether the new instances will be ready in time.',
      'Trang đăng ký tín chỉ ngày thường khá vắng, nhưng tải có thể tăng vọt lúc mở cổng. Bộ cân bằng tải (load balancer) chia lượt gọi cho các máy. Auto Scaling tự thêm bớt máy theo nhu cầu, còn hàng đợi (queue) cho phép xử lý thư xác nhận sau. Nếu mọi người cùng vào trong một giây, bạn phải xem máy mới có kịp sẵn sàng hay không.'),
    p('Latency is the time from a click to a response. For a simple measurement, sort 100 booking times from fastest to slowest and take the 95th value. If it is 380 ms, at least 95 calls finished within 380 ms. The other five could have taken several seconds. That is why the 95th percentile, or p95, tells you something a mean can hide.',
      'Độ trễ (latency) là thời gian từ lúc bấm nút đến khi nhận phản hồi. Với cách tính đơn giản, bạn xếp 100 lượt đặt phòng từ nhanh đến chậm rồi lấy giá trị thứ 95. Nếu giá trị đó là 380 ms thì ít nhất 95 lượt đã xong trong vòng 380 ms. Năm lượt còn lại có thể mất vài giây. Vì thế phân vị thứ 95 (p95) cho bạn thấy điều mà số trung bình dễ che khuất.'),
    p('For students in Vietnam, compare the round trip to Singapore with a trip to the United States. Distance matters, but the route and the time of day matter too. Measure from the user’s side and keep the database query time separate. Moving the server closer will do little for a query that spends most of its time waiting for a lock.',
      'Sinh viên ở Việt Nam có thể đo thời gian đi về tới Singapore và tới Mỹ. Kết quả còn tuỳ đường truyền và thời điểm đo. Hãy tách riêng thời gian truy vấn cơ sở dữ liệu. Đưa máy chủ lại gần cũng chẳng giúp được bao nhiêu nếu truy vấn chủ yếu mất thời gian chờ khoá.'),
    h('How much downtime fits in a year?', 'Một năm được phép gián đoạn bao lâu?'),
    p('Availability measures how much of the agreed period the service is usable. For a 365-day year, start with 365 × 24 = 8,760 hours. At 99% availability the missing 1% is 87.6 hours, or 3.65 days. Three nines leave 8,760 × 0.001 = 8.76 hours. Four nines leave 0.876 hours, about 52 minutes and 34 seconds.',
      'Tính sẵn sàng (availability) cho biết trong khoảng thời gian đã thoả thuận, dịch vụ dùng được bao nhiêu phần. Một năm 365 ngày có 365 × 24 = 8.760 giờ. Với mức 99%, phần 1% còn lại là 87,6 giờ, tức 3,65 ngày. Ba số chín cho phép ngừng 8.760 × 0,001 = 8,76 giờ. Bốn số chín chỉ còn 0,876 giờ, khoảng 52 phút 34 giây.'),
    p('If an internal tool is used only during office hours, agree on the hours before doing the arithmetic. For LabFlow, even a short outage right at opening could ruin registration while the yearly figure still looks fine. Ask for a separate target for that window. A stricter target might justify redundancy and more on-call cover, depending on which failures you need to survive.',
      'Với công cụ nội bộ, đội có thể chỉ đo trong giờ hành chính. LabFlow có thể đạt mục tiêu cả năm mà vẫn hỏng đợt đăng ký vì gián đoạn đúng lúc mở cổng. Hãy chốt mục tiêu riêng cho giờ đó. Tuỳ loại sự cố cần chịu được, đội có thể phải bố trí dự phòng và thêm người trực.'),
    p('Compliance means meeting the rules that actually apply to the workload. Ask the responsible team to confirm where the live data, backups and audit logs may reside, how long to keep them and who can use the encryption keys. Discovering at acceptance that a customer requires data in Asia after building in the US could force a database and network migration.',
      'Tuân thủ (compliance) là đáp ứng những quy định thực sự áp dụng cho hệ thống. Hãy xác nhận nơi được phép lưu dữ liệu, bản sao và nhật ký kiểm toán, thời hạn lưu và quyền dùng khoá mã hoá. Nếu dựng xong ở Mỹ rồi mới biết khách yêu cầu lưu ở châu Á, đội có thể phải chuyển cả cơ sở dữ liệu lẫn mạng.'),
    p('The budget sets a monthly ceiling. Compare a fixed server, a managed service and serverless execution, where the provider runs the underlying servers. Include storage, transfers and backups. A cheap starting price is of little help if the busiest week uses up the entire allowance.',
      'Ngân sách (budget) đặt ra trần chi phí mỗi tháng. Khi so máy chủ thuê cố định với dịch vụ được quản lý (managed service) hay cách chạy mã không phải tự lo máy chủ (serverless), bạn hãy tính cả lưu trữ, truyền dữ liệu và sao lưu. Tuần cao điểm có thể tiêu hết ngân sách tháng.'),
    h('A back-of-the-envelope estimate for LabFlow', 'Ước lượng nhanh cho LabFlow'),
    p('Suppose 5,000 students each make 20 requests a day. That is 5,000 × 20 = 100,000 calls. Divide by 24 × 60 × 60 = 86,400 seconds to get about 1.16 RPS. If the opening rush is twenty times the average, expect 23.15 RPS. Round up to 25 for a first test. At that rate, ten minutes would bring 15,000 calls.',
      'Giả sử mỗi ngày có 5.000 sinh viên, mỗi người gửi 20 yêu cầu. Như vậy có 5.000 × 20 = 100.000 lượt gọi. Chia cho 24 × 60 × 60 = 86.400 giây, ta được khoảng 1,16 RPS. Nếu lúc mở cổng tải gấp 20 lần trung bình thì đỉnh vào khoảng 23,15 RPS. Làm tròn lên 25 để thử tải thì mười phút có 15.000 lượt gọi.'),
    loi('A team buys one small server because 25 RPS sounds easy. Then everyone tries to book the same room and the database queues the writes. Test a realistic mix of reads and competing bookings against PostgreSQL before accepting the estimate as capacity.',
      'Đội thuê ngay một máy nhỏ vì nghĩ 25 RPS thì dễ. Đến lúc mọi người cùng đặt một phòng, các lượt ghi phải chờ nhau trong cơ sở dữ liệu. Hãy thử tải với cả lượt xem lịch lẫn lượt tranh cùng một chỗ trên PostgreSQL rồi mới kết luận máy có đủ sức hay không.'),
    h('The three people who will run it', 'Ba người sẽ vận hành hệ thống'),
    p('Imagine a noodle shop with three cooks and a hotel menu of a hundred dishes. A small team has four constraints worth putting on the whiteboard. Who can respond at two in the morning? How soon must the product launch? How much unfamiliar technology can the team learn? How much time will patching, upgrades and monitoring take after launch?',
      'Hãy hình dung quán phở có ba người nấu mà in thực đơn cả trăm món như khách sạn. Đội nhỏ có bốn ràng buộc đáng ghi lên bảng. Hai giờ sáng ai có thể xử lý sự cố? Bao giờ phải ra mắt sản phẩm? Cả đội học được bao nhiêu công nghệ mới? Sau khi ra mắt, việc vá lỗi, nâng cấp và theo dõi sẽ chiếm bao nhiêu thời gian?'),
    p('Treat unfamiliar technologies as a limited supply of innovation tokens. If the team spends one learning Kubernetes, there is less time to learn a new database and a new messaging system. Compare a virtual private server (VPS), managed PostgreSQL and a cluster against the five requirements and the work each option adds. Reject any option that fails a mandatory condition before weighing convenience.',
      'Coi sức học công nghệ mới như quỹ có hạn (innovation tokens), bạn sẽ thấy học Kubernetes lấy mất thời gian học cơ sở dữ liệu hay hệ thống gửi tin mới. Hãy so máy chủ ảo riêng (VPS), PostgreSQL được quản lý và một cụm máy theo năm yêu cầu cùng phần việc phát sinh. Phương án nào vi phạm điều kiện bắt buộc thì loại trước khi cân nhắc sự tiện lợi.'),
    h('Leave the reason in Git', 'Để lại lý do trong Git'),
    p('An architecture decision record (ADR) is a short file that explains a choice. Give it a status, context, decision, alternatives and consequences. A file such as <code>docs/adr/0001-booking.md</code> can go through the same review as code. If the team changes direction later, write a new record and mark the old one superseded with a reference to its replacement.',
      'Hồ sơ quyết định kiến trúc (architecture decision record, ADR) là tệp ngắn giải thích một lựa chọn. Bạn ghi trạng thái, bối cảnh, quyết định, các phương án đã cân nhắc và hệ quả. Tệp như <code>docs/adr/0001-booking.md</code> có thể được duyệt cùng mã nguồn. Nếu sau này đổi hướng, hãy viết hồ sơ mới rồi đánh dấu bản cũ đã được thay thế, kèm đường dẫn tới bản mới.'),
    p('A useful record also tells the next engineer what to protect. A booking service that only needs to send confirmations has no reason to read every archive. Specify least privilege for access, TLS for traffic, managed encryption keys for stored data, a private database network and an audit trail. Decide which events to record and who will inspect them.',
      'Hồ sơ hữu ích còn cho kỹ sư mới biết cần bảo vệ những gì. Dịch vụ chỉ gửi thư xác nhận thì chẳng cần đọc mọi kho lưu trữ. Bạn hãy ghi rõ quyền tối thiểu, mã hoá đường truyền bằng TLS, khoá quản lý tập trung cho dữ liệu lưu trữ, mạng riêng cho cơ sở dữ liệu và nhật ký kiểm toán. Đội cũng cần chốt ghi sự kiện nào và ai sẽ kiểm tra.'),
  ],
  phut: 30,
  viec: [
    ['Write five measurable requirements for LabFlow. Use the table as a brief from the product team and add a separate target for opening time.', 'Dựa vào bảng, viết năm yêu cầu đo được cho LabFlow và bổ sung mục tiêu riêng lúc mở cổng.'],
    ['Recalculate peak RPS for 5,000 students and 20 calls each. What if the rush is forty times the average?', 'Tính lại RPS đỉnh với 5.000 sinh viên, mỗi người 20 lượt. Nếu giờ cao điểm gấp 40 lần trung bình thì sao?'],
    ['Compare a VPS with a managed database for three students. Assume the two complete estimates are USD 18 and USD 26 per month respectively. Draft a five-part ADR on paper and underline the condition that would make you revisit it.', 'So VPS với phương án dùng cơ sở dữ liệu được quản lý cho đội ba sinh viên. Giả sử tổng dự toán lần lượt là 18 và 26 USD mỗi tháng. Viết ADR đủ năm mục trên giấy và gạch chân điều kiện khiến bạn phải xem lại.'],
  ],
  giai: [
    p('At forty times the mean, 100,000 × 40 ÷ 86,400 gives 46.30 RPS. Test at 47 RPS as a second scenario. The VPS leaves USD 2 in the budget and the managed option exceeds it by USD 6. These figures are exercise inputs. Neither estimate proves that the service will survive a failure.',
      'Với hệ số 40, ta có 100.000 × 40 ÷ 86.400 = 46,30 RPS. Kịch bản thứ hai nên thử ở 47 RPS. Phương án VPS còn dư 2 USD, phương án được quản lý vượt trần 6 USD. Đây là số giả định của bài tập. Cả hai dự toán đều chưa chứng minh hệ thống chịu được sự cố.'),
    mau('text', `0001 — Booking pilot
Status: Proposed, pending a load test and a restore drill.
Context: Three people, 25 RPS, booking p95 ≤ 400 ms, 99.9% yearly.
No interruption during the first 10 minutes of registration.
Approved region only, 90 days of audit logs, USD 20/month.
Decision: Test a VPS with PostgreSQL and a separate backup.
Alternatives: Managed DB exceeds budget. A cluster adds on-call work.
Consequences: We patch and restore. One host can stop all bookings.
Revisit if the drill misses the target or peak load reaches 47 RPS.`,
      `0001 — Thử nghiệm đặt phòng
Trạng thái: Đề xuất, chờ thử tải và khôi phục.
Bối cảnh: Ba người, 25 RPS, p95 đặt phòng ≤ 400 ms, cả năm 99,9%.
Không gián đoạn trong 10 phút đầu mở cổng đăng ký.
Chỉ dùng vùng đã duyệt, giữ nhật ký 90 ngày, trần 20 USD/tháng.
Quyết định: Thử VPS chạy PostgreSQL, sao lưu ở nơi riêng.
Phương án khác: Dịch vụ quản lý vượt trần. Dựng cụm tăng việc trực.
Hệ quả: Đội tự vá và phục hồi. Hỏng một máy có thể dừng mọi lượt đặt.
Xem lại nếu diễn tập trượt mục tiêu hoặc tải đỉnh lên 47 RPS.`),
    p('If a single host cannot meet the opening requirement, bring that conflict back to the product owner. You may need a larger budget or a revised commitment. That conversation is the point of marking the decision proposed.',
      'Nếu một máy không đáp ứng được yêu cầu lúc mở đăng ký, hãy báo lại cho người phụ trách sản phẩm. Đội có thể cần thêm ngân sách hoặc điều chỉnh cam kết. Vì thế hồ sơ mẫu vẫn ở trạng thái đề xuất.'),
  ],
  tuKiem: [
    [['Does “send a confirmation within a minute” contain two requirements?', '“Gửi thư xác nhận trong một phút” có hai yêu cầu nào?'],
      ['Yes. Sending the email is the feature. The minute gives you a deadline to measure from the successful booking.', 'Gửi thư là chức năng. Một phút là giới hạn thời gian tính từ khi đặt phòng thành công.']],
    [['Does a 200 ms average prove a 400 ms p95?', 'Trung bình 200 ms có chứng minh p95 đạt 400 ms không?'],
      ['No. If 90 calls take 100 ms and ten take 1,100 ms, the mean is 200 ms but the 95th call takes 1,100 ms.', 'Không. Nếu 90 lượt mất 100 ms và 10 lượt mất 1.100 ms thì trung bình là 200 ms, nhưng lượt thứ 95 mất 1.100 ms.']],
    [['How much downtime do four nines remove?', 'Từ ba lên bốn số chín thì thời gian ngừng giảm bao nhiêu?'],
      ['The allowance falls by a factor of ten, from 8.76 to 0.876 hours in a 365-day year. The difference is 7.884 hours.', 'Thời gian cho phép giảm còn một phần mười, từ 8,76 xuống 0,876 giờ trong năm 365 ngày. Chênh lệch là 7,884 giờ.']],
    [['What happens to the old ADR when you switch databases?', 'Đổi cơ sở dữ liệu rồi thì xử lý ADR cũ thế nào?'],
      ['Keep it and link to the new decision. The old assumptions explain why the original choice made sense at the time.', 'Giữ lại và dẫn tới quyết định mới. Các giả định cũ giải thích vì sao lúc đó đội chọn như vậy.']],
  ],
  phongVan: [
    [['Why would you hold off on ten microservices for four engineers?', 'Vì sao em chưa chọn mười dịch vụ nhỏ cho đội bốn người?'],
      ['“I’d start by testing the booking path at peak load. If one application meets the target, I’d rather spend our time learning to recover it. Ten services give us ten deployment paths and more places to investigate at night.”', '“Em sẽ thử luồng đặt phòng ở tải đỉnh trước. Nếu một ứng dụng đã đạt mục tiêu, em muốn dành thời gian tập phục hồi nó. Tách thành mười dịch vụ thì đội phải lo thêm nhiều luồng triển khai và nhiều chỗ phải kiểm tra lúc nửa đêm.”']],
    [['What would you ask a client who wants zero downtime?', 'Khách hàng muốn hệ thống không bao giờ ngừng, em hỏi gì?'],
      ['“I’d ask which action must stay available and when. If a student can still book but the email arrives late, does that count as an outage? Once we agree, I can put a number on the target and cost the options.”', '“Em sẽ hỏi thao tác nào phải luôn dùng được và vào lúc nào. Nếu sinh viên vẫn đặt được phòng nhưng nhận thư muộn thì có tính là gián đoạn không? Chốt được chuyện đó rồi em mới đặt mục tiêu bằng số và tính chi phí từng cách.”']],
  ],
  tiep: link('cloud-architecture', 'cloudarch-1-2-sau-tru-cot', 'Use the six pillars to test the proposed design.', 'Dùng sáu trụ cột để rà lại bản thiết kế vừa đề xuất.'),
  lien: [
    link('system-design', 'sysd-0-2-yeu-cau', 'System Design 0.2 · Requirements', 'System Design 0.2 · Yêu cầu'),
    link('software-architecture', 'swarch-2-3-adr', 'Software Architecture 2.3 · ADRs', 'Software Architecture 2.3 · Hồ sơ ADR'),
  ],
});
