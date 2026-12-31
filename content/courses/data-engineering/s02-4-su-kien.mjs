import { bai, p, h, soDo, loi, link, chay, bang } from './_chung.mjs';

const lab = link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1");

export default bai({
  lead: ["The LabFlow team sees thousands of room views and far fewer submissions. Someone proposes a redesign because “most visitors abandon the form”. Before approving the work, you’ll find out what those counters actually record, write a tracking plan and test how duplicate deliveries and delayed events affect the evidence.",
      "Đội LabFlow thấy hàng nghìn lượt xem phòng nhưng số lần gửi ít hơn nhiều. Có người đề xuất thiết kế lại vì cho rằng “đa số khách bỏ dở biểu mẫu”. Trước khi duyệt, bạn sẽ tìm hiểu các bộ đếm thực sự ghi gì, viết kế hoạch theo dõi rồi kiểm tra việc gửi trùng và sự kiện đến muộn ảnh hưởng thế nào."],
  noiDung: [
    h("An action needs a precise trigger",
      "Một thao tác cần điều kiện ghi rõ ràng"),
    p("When someone opens a room page, what should the counter record? The browser might have fetched the page in the background before the visitor even saw it. To study deliberate interest, LabFlow could wait until the room details become visible and then write down what happened and when. That record is an event.",
      "Khi khách mở trang phòng, bộ đếm nên ghi gì? Trình duyệt có thể đã tải ngầm trang trước khi khách nhìn thấy. Để tìm hiểu khách thực sự quan tâm phòng nào, LabFlow có thể đợi đến lúc chi tiết phòng hiện ra rồi ghi lại việc vừa xảy ra cùng thời điểm. Bản ghi ấy gọi là sự kiện (event)."),
    p("Now imagine the mobile team counting the earlier download while the web team counts the visible page. Both could send the same name and nobody reading the report would notice the difference. A tracking plan gives the two teams a shared rule for when to send each event, what to call it and which properties to include, such as the room identifier that lets an analyst compare rooms later.",
      "Giả sử đội di động đếm lúc tải còn đội web đếm lúc trang hiện ra. Cả hai có thể gửi cùng tên khiến người đọc báo cáo chẳng nhận ra khác biệt. Kế hoạch theo dõi (tracking plan) cho hai đội quy tắc chung về lúc gửi, tên sự kiện và thuộc tính cần kèm theo, chẳng hạn mã phòng để chuyên viên so sánh từng phòng về sau."),
    p("The following plan is a proposed convention for interpreting " + lab[0] + ".",
      "Kế hoạch sau là quy ước đề xuất để diễn giải " + lab[1] + "."),
    bang([["Event", "Sự kiện"], ["Trigger", "Điều kiện ghi"], ["Required context", "Bối cảnh bắt buộc"]],
      ["view_lab", ["Room details become visible", "Chi tiết phòng hiện ra"], "lab_id"],
      ["open_form", ["Booking form opens", "Biểu mẫu đặt phòng mở"], "lab_id"],
      ["submit_booking", ["Visitor sends the form", "Khách gửi biểu mẫu"], "lab_id"]),
    p("The names use a verb followed by an object, with lowercase words separated by underscores. Agree on one spelling across the web client and any mobile clients. If one producer sends <code>form_opened</code> and the other sends <code>open_form</code>, a report looking for just one name will miss part of the activity.",
      "Tên dùng động từ rồi đến đối tượng, viết thường và tách từ bằng dấu gạch dưới. Bạn thống nhất cách viết giữa ứng dụng web và các ứng dụng di động. Nếu bên này gửi <code>form_opened</code> còn bên kia gửi <code>open_form</code>, báo cáo chỉ tìm một tên sẽ bỏ sót một phần hoạt động."),
    p("Each record in this sample also needs an event identifier, a user identifier and two times. The first time says when the action took place and the second says when the collector received it. In an application that allows anonymous visitors, you would need a separate rule for identity rather than inventing a user account for every missing value.",
      "Mỗi bản ghi trong mẫu này còn cần mã sự kiện, mã người dùng và hai mốc giờ. Mốc đầu cho biết khi nào thao tác xảy ra, mốc sau cho biết lúc bộ thu nhận được. Trong ứng dụng cho phép khách ẩn danh, bạn cần quy tắc nhận diện riêng thay vì bịa một tài khoản cho từng giá trị thiếu."),
    soDo("A[Visible action] --> B[Named event with properties] --> C[Collector receipt] --> D[Validated activity report]",
      "A[Thao tác hiện ra] --> B[Sự kiện có tên và thuộc tính] --> C[Bộ thu nhận] --> D[Ghi nhận hoạt động đã kiểm]"),
    h("What can these counts prove?",
      "Các số đếm chứng minh được điều gì?"),
    p("The first query groups by action and counts both occurrences and distinct people. A person can perform the same action repeatedly, so the two counts will answer different questions. Sorting by name keeps the result easy to compare after the next import.",
      "Truy vấn đầu gom theo thao tác rồi đếm cả số lần lẫn số người riêng biệt. Một người có thể lặp cùng thao tác nên hai số đếm trả lời hai câu hỏi khác nhau. Sắp theo tên giúp dễ so kết quả sau lần nhập kế tiếp."),
    chay(`python sql.py <<'SQL'
SELECT event_name, count(*) AS actions, count(DISTINCT user_id) AS users
FROM read_csv('events.csv')
GROUP BY event_name ORDER BY event_name;
SQL`,
      `event_name,actions,users
open_form,4963,300
submit_booking,2953,299
view_lab,12084,300`, 'bash'),
    p("The room pages have 12,084 views from 300 people. Submissions come from 299 people, which makes a claim about widespread abandonment look much less obvious. Even so, dividing 299 by 300 would only compare two populations and would tell us nothing about the order of actions.",
      "Trang phòng có 12.084 lượt xem từ 300 người. Có 299 người gửi biểu mẫu, khiến nhận định bỏ dở hàng loạt kém rõ ràng hơn nhiều. Dù vậy, chia 299 cho 300 chỉ so hai tập người và không cho biết gì về thứ tự thao tác."),
    p("What would it take to measure abandonment? A funnel follows the same unit through a sequence of steps, so we first have to decide what we’re following. One visitor might try twice, succeed once and abandon the other attempt. Give each attempt its own identifier when the form opens and carry it through submission and the server response, and you can count how many attempts reached each step within an agreed period.",
      "Muốn đo việc bỏ dở thì cần gì? Phễu (funnel) theo dõi cùng một đơn vị qua chuỗi bước, nên trước tiên ta phải quyết định theo dõi cái gì. Một khách có thể thử hai lần, thành công một lần và bỏ dở lần kia. Nếu cấp mã riêng cho mỗi lần thử lúc mở biểu mẫu rồi giữ mã qua bước gửi và phản hồi máy chủ, bạn sẽ đếm được bao nhiêu lần thử tới từng bước trong khoảng thời gian đã thống nhất."),
    p("The generator creates actions independently of bookings, and the event file has no attempt identifier. Joining on user and room can therefore connect an action to a completely unrelated visit. For a real conversion report, ask the server to record a separate confirmation with the attempt identifier and the resulting booking identifier.",
      "Bộ sinh tạo thao tác độc lập với lượt đặt, còn tệp sự kiện không có mã lần thử. Vì vậy nối theo người và phòng có thể ghép thao tác với lượt dùng hoàn toàn không liên quan. Với báo cáo chuyển đổi thật, bạn yêu cầu máy chủ ghi xác nhận riêng kèm mã lần thử và mã lượt đặt nhận được."),
    loi("A developer fires <code>submit_booking</code> on a click and calls the result a successful booking. A rejected form and a double click now look like two sales. Keep the click for studying the interface and use the server’s confirmation to count accepted reservations.",
      "Lập trình viên phát <code>submit_booking</code> khi nhấp rồi gọi kết quả là đặt phòng thành công. Biểu mẫu bị từ chối và một lần nhấp đúp giờ trông như hai giao dịch bán hàng. Bạn giữ lượt nhấp để nghiên cứu giao diện rồi dùng xác nhận của máy chủ để đếm lượt được nhận."),
    h("What happens when a device goes offline?",
      "Chuyện gì xảy ra khi thiết bị mất mạng?"),
    p("A phone can save an event locally and send it later. The action time belongs in a report about visitor behaviour, while receipt time helps the team monitor delivery. If late events are common, the latest hour on the behaviour chart may need a provisional label until more records arrive.",
      "Điện thoại có thể lưu sự kiện cục bộ rồi gửi sau. Giờ thao tác thuộc báo cáo hành vi khách, còn giờ nhận giúp đội theo dõi việc chuyển dữ liệu. Nếu sự kiện muộn thường xuyên, giờ gần nhất trên biểu đồ hành vi có thể cần nhãn tạm tính cho đến khi có thêm bản ghi."),
    p("Before counting delays, check whether the two clocks make sense together. The following query compares row and identifier counts, checks the required fields, rejects unknown names and counts receipts that appear to precede the action. A bad device clock can produce that last symptom even if the collector works perfectly.",
      "Trước khi đếm độ trễ, bạn kiểm hai đồng hồ có hợp lý khi đặt cạnh nhau không. Truy vấn sau so số dòng với số mã, kiểm trường bắt buộc, phát hiện tên lạ rồi đếm lần nhận có vẻ sớm hơn thao tác. Đồng hồ thiết bị sai có thể gây dấu hiệu cuối ngay cả khi bộ thu hoạt động tốt."),
    chay(`python sql.py <<'SQL'
SELECT count(*) AS rows, count(DISTINCT event_id) AS ids,
       count(*) FILTER (WHERE user_id IS NULL OR lab_id IS NULL
                         OR event_at IS NULL OR received_at IS NULL) AS missing,
       count(*) FILTER (WHERE event_name IS NULL OR event_name NOT IN
                         ('view_lab','open_form','submit_booking')) AS unknown,
       count(*) FILTER (WHERE received_at < event_at) AS reversed
FROM read_csv('events.csv');
SQL`,
      `rows,ids,missing,unknown,reversed
20000,20000,0,0,0`, 'bash'),
    p("The first two counts both reach 20,000, so we have one identifier per row in this sample. The next three counts are all zero, which tells us that the required fields are present, the names are recognised and neither clock appears to run backwards relative to the other. These checks cannot tell us whether the application fired an event at the right moment, so we’ll need a test with a known sequence of actions.",
      "Hai số đếm đầu đều đạt 20.000, nên trong mẫu này mỗi dòng có mã riêng. Ba số tiếp đều bằng 0, cho biết trường bắt buộc đã đủ, tên đều nhận diện được và không có lần nhận nào trước giờ thao tác. Các phép kiểm ấy chưa cho biết ứng dụng phát sự kiện đúng lúc không, nên ta cần thử với một chuỗi thao tác đã biết."),
    p("For browser collection with GA4 or Umami, the linked web analytics lesson covers the tools and their trade-offs. Here the important decision is which data the warehouse actually needs. A room identifier is enough for this breakdown, so leave email and free-form notes out of the event.",
      "Với thu thập trên trình duyệt bằng GA4 hoặc Umami, bài phân tích web bên dưới trình bày công cụ và đánh đổi. Ở đây điều quan trọng là kho dữ liệu thực sự cần gì. Mã phòng đã đủ để chia nhóm này, nên bạn bỏ email và ghi chú tự do khỏi sự kiện."),
    h("How would you test the agreement before release?",
      "Kiểm tra thoả thuận trước khi phát hành thế nào?"),
    p("Ask a tester to open a room, leave the form untouched and close the tab. The collector should receive a view and an opening if the tester opened the form, but it should receive no submission. Write down the expected sequence before looking at the logs so you can spot an event fired too early.",
      "Bạn nhờ người kiểm thử mở phòng, để nguyên biểu mẫu rồi đóng tab. Bộ thu phải nhận lượt xem và lượt mở nếu người thử đã mở biểu mẫu, nhưng không được nhận lần gửi nào. Bạn ghi trình tự mong đợi trước khi xem nhật ký để dễ phát hiện sự kiện phát quá sớm."),
    p("Then have the tester submit once while the network connection is interrupted. When the client reconnects, check whether it sends the same identifier and retains the original action time. If the client replaces both on retry, the report may count an extra attempt and put it in the wrong hour.",
      "Sau đó bạn nhờ người thử gửi một lần khi mạng bị ngắt. Khi ứng dụng kết nối lại, bạn kiểm xem nó có giữ cùng mã và giờ thao tác ban đầu không. Nếu ứng dụng thay cả hai lúc thử lại, báo cáo có thể đếm dư lần thử rồi xếp vào sai giờ."),
    p("Finally, ask the analyst to run the intended report against the test records. A technically valid event can still omit the one property the analyst needs to distinguish rooms. Discovering that gap before release gives the client team a chance to fix it while the test is fresh.",
      "Cuối cùng, bạn nhờ chuyên viên chạy báo cáo dự kiến trên bản ghi thử. Sự kiện đúng về kỹ thuật vẫn có thể thiếu đúng thuộc tính cần để phân biệt các phòng. Tìm ra khoảng thiếu trước phát hành giúp đội ứng dụng sửa ngay khi còn nhớ phép thử."),
  ],
  may: true, phut: 30,
  viec: [
    ["Count late arrivals by action using a strict five-minute threshold. Reconcile the three counts with the overall result from the first lab.",
      "Đếm lượt tới muộn theo thao tác với ngưỡng vượt quá năm phút. Bạn đối chiếu ba số đếm với tổng ở bài lab đầu."],
    ["Simulate a retry by appending the first ten events to the original set. Show how many records arrive, how many actions are distinct and how many deliveries are extra.",
      "Giả lập gửi lại bằng cách thêm mười sự kiện đầu vào tập gốc. Bạn cho biết số bản ghi tới, số thao tác riêng biệt và số lần giao dư."],
  ],
  giai: [
    chay(`python sql.py <<'SQL'
SELECT event_name, count(*) AS actions,
       count(*) FILTER (WHERE received_at > event_at + INTERVAL 5 MINUTE) AS late
FROM read_csv('events.csv')
GROUP BY event_name ORDER BY event_name;
SQL`,
      `event_name,actions,late
open_form,4963,248
submit_booking,2953,151
view_lab,12084,580`, 'bash'),
    p("The filter uses the action time plus five minutes as its boundary. Adding 248, 151 and 580 gives 979, so every delayed action is accounted for in one of the three groups.",
      "Bộ lọc dùng giờ thao tác cộng năm phút làm ranh giới. Cộng 248, 151 và 580 được 979, nên mọi thao tác muộn đều đã được tính trong một trong ba nhóm."),
    chay(`python sql.py <<'SQL'
WITH actions AS (
  SELECT * FROM read_csv('events.csv')
  UNION ALL
  SELECT * FROM read_csv('events.csv') WHERE event_id <= 10
)
SELECT count(*) AS received, count(DISTINCT event_id) AS unique_actions,
       count(*) - count(DISTINCT event_id) AS extra
FROM actions;
SQL`,
      `received,unique_actions,extra
20010,20000,10`, 'bash'),
    p("The second branch deliberately repeats ten identifiers. The receiver sees 20,010 records but only 20,000 distinct actions, which is why the sender must reuse the identifier on a retry. A second deliberate click should get a fresh identifier.",
      "Nhánh thứ hai cố tình lặp mười mã. Bên nhận thấy 20.010 bản ghi nhưng chỉ 20.000 thao tác riêng biệt, nên bên gửi phải dùng lại mã khi thử lại. Lần nhấp chủ ý thứ hai cần mã mới."),
  ],
  tuKiem: [
    [["What belongs in a tracking plan?",
      "Kế hoạch theo dõi cần có gì?"],
     ["It defines the trigger, event name and required properties. These let two producers record the same action consistently.",
      "Nó định nghĩa điều kiện ghi, tên sự kiện và thuộc tính bắt buộc. Nhờ đó hai bên phát ghi cùng thao tác nhất quán."]],
    [["Why keep both clocks?",
      "Vì sao giữ hai đồng hồ?"],
     ["They answer questions about behaviour and delivery respectively. Their difference also lets us estimate delay.",
      "Chúng lần lượt trả lời câu hỏi về hành vi và việc chuyển dữ liệu. Chênh lệch còn giúp ta ước lượng độ trễ."]],
    [["Can a repeated event identifier mean a retry?",
      "Mã sự kiện lặp có thể là gửi lại không?"],
     ["Yes, when the producer keeps the identifier stable across attempts to deliver. Compare the payloads before assuming that two conflicting records describe the same action.",
      "Có, khi bên phát giữ mã ổn định giữa các lần giao. Bạn so nội dung trước khi cho rằng hai bản ghi mâu thuẫn mô tả cùng thao tác."]],
    [["Why can’t these counts establish conversion?",
      "Vì sao số đếm này chưa xác định được chuyển đổi?"],
     ["The actions lack an attempt identifier and an acceptance event. We cannot link a submission reliably to a successful booking.",
      "Các thao tác thiếu mã lần thử và sự kiện chấp nhận. Ta không thể nối lần gửi với lượt đặt thành công một cách đáng tin."]],
  ],
  phongVan: [
    [["How would you investigate a sudden drop in views?",
      "Bạn điều tra lượt xem giảm đột ngột thế nào?"],
     ["“I’d compare releases, event names and missing fields by client first. If collection still looks healthy, I’d check whether fewer people actually reached the room page.”",
      "“Em so các lần phát hành, tên sự kiện và trường thiếu theo ứng dụng khách trước. Nếu thu thập vẫn ổn, em kiểm xem có thật ít người tới trang phòng hơn không.”"]],
    [["What makes a useful funnel?",
      "Điều gì tạo nên phễu hữu ích?"],
     ["“I’d choose one unit, usually an attempt, and define the order and time limit for its steps. Then I’d test a known successful attempt and a rejected one to see where each ends.”",
      "“Em chọn một đơn vị, thường là lần thử, rồi định nghĩa thứ tự và giới hạn thời gian cho các bước. Sau đó em thử một lần thành công và một lần bị từ chối để xem mỗi lần dừng ở đâu.”"]],
  ],
  tiep: link("data-engineering", "dataeng-3-1-etl-elt", "3.1 — ETL vs ELT", "3.1 — ETL và ELT"),
  lien: [
    link("seo-analytics", "seo-7-2-plausible-umami", "Plausible and Umami", "Plausible và Umami"),
    link("privacy-data-law", "pdl-5-3-bi-danh", "Pseudonymisation and anonymisation", "Bí danh hoá và ẩn danh hoá"),
  ],
});
