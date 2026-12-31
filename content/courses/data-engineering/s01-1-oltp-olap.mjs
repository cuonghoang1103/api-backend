import { bai, p, h, soDo, loi, link, chay } from './_chung.mjs';

const lab = link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1");

export default bai({
  lead: ["The LabFlow desk wants to know how busy room 4 is. A visitor is standing there with a booking number, while the facilities team wants to know which rooms deserve a second shift. You’ll turn those two versions of “busy” into queries, choose a measure of speed for each and explain why one database design can favour one request over the other.",
      "Quầy LabFlow muốn biết phòng số 4 bận đến mức nào. Có khách đang đứng đợi với mã đặt phòng, còn đội vận hành muốn biết phòng nào đáng mở thêm ca. Bạn sẽ chuyển hai cách hiểu chữ “bận” thành truy vấn, chọn thước đo tốc độ cho từng việc và giải thích vì sao cách thiết kế cơ sở dữ liệu có thể ưu tiên một yêu cầu hơn yêu cầu kia."],
  noiDung: [
    h("One visitor at the desk",
      "Một người khách ở quầy"),
    p("The visitor wants to know whether the booking covers the next three hours. The receptionist types an identifier, checks the start and duration, then might correct the reservation. That short sequence belongs to online transaction processing, or OLTP, where each operation handles a small piece of the current state.",
      "Khách muốn biết lượt đặt có bao trọn ba giờ tới không. Nhân viên nhập mã, kiểm tra giờ bắt đầu và thời lượng rồi có thể sửa lượt đặt. Chuỗi thao tác ngắn đó thuộc xử lý giao dịch trực tuyến, gọi là OLTP, trong đó mỗi thao tác xử lý một phần nhỏ của trạng thái hiện tại."),
    p("Run the first lookup in the directory containing " + lab[0] + ".",
      "Bạn chạy phép tra cứu đầu tiên trong thư mục chứa " + lab[1] + "."),
    chay(`python sql.py <<'SQL'
SELECT booking_id, lab_id, starts_at, minutes, status
FROM read_csv('bookings.csv')
WHERE booking_id = 1;
SQL`,
      `booking_id,lab_id,starts_at,minutes,status
1,4,2026-11-17 12:30:00,180,completed`, 'bash'),
    p("The first line names the fields the desk needs, the second gives their source and the last picks out one booking. The answer says the reservation starts at 12:30 on 17 November and lasts 180 minutes. A completed status means you’re looking at a historical example, so treat the scene at the desk as a replay.",
      "Dòng đầu nêu các trường quầy cần, dòng thứ hai chỉ nguồn và dòng cuối chọn một lượt đặt. Kết quả cho biết lượt này bắt đầu lúc 12 giờ 30 ngày 17 tháng 11 và kéo dài 180 phút. Trạng thái hoàn tất cho thấy bạn đang xem ví dụ trong quá khứ, nên hãy hình dung cảnh ở quầy được diễn lại."),
    p("The CSV reader can scan the file to find that line. A production booking table would usually have an index on the identifier, an auxiliary structure that points to matching records. With a unique key the database can look for one match and the application can reject a second record with the same identity.",
      "Bộ đọc CSV có thể quét tệp để tìm dòng đó. Bảng đặt phòng đang phục vụ khách thường có chỉ mục trên mã, tức cấu trúc phụ chỉ đến bản ghi khớp. Với khoá duy nhất, cơ sở dữ liệu có thể tìm một kết quả và ứng dụng có thể từ chối bản ghi thứ hai trùng mã."),
    p("Suppose two visitors ask for the last free slot at the same time. A transaction groups the checks and writes into a unit that can succeed or roll back together. The team still needs a rule that prevents overlapping reservations, because a unique booking number alone allows two different numbers for the same room and time.",
      "Giả sử hai khách cùng xin khung giờ trống cuối cùng. Giao dịch gom các bước kiểm tra và ghi thành một đơn vị cùng thành công hoặc cùng quay lui. Đội vẫn cần quy tắc ngăn lịch trùng nhau, vì mã đặt duy nhất vẫn cho phép hai mã khác nhau cùng phòng và giờ."),
    h("A question about all the visitors",
      "Câu hỏi về tất cả khách"),
    p("Facilities can wait for a report if it covers the whole period. They need to combine thousands of records into a few totals, the kind of work called online analytical processing, or OLAP. The useful output may fit on a single screen even when the engine reads millions of input rows.",
      "Đội vận hành có thể chờ nếu báo cáo bao quát cả kỳ. Họ cần gộp hàng nghìn bản ghi thành vài tổng số, kiểu công việc gọi là xử lý phân tích trực tuyến hay OLAP. Kết quả hữu ích có thể vừa một màn hình dù bộ máy đọc hàng triệu dòng đầu vào."),
    soDo("A[All bookings] --> B[Completed visits] --> C[Minutes by room] --> D[Three busiest rooms]",
      "A[Mọi lượt đặt] --> B[Lượt hoàn tất] --> C[Phút theo phòng] --> D[Ba phòng bận nhất]"),
    p("Here the team agrees to use completed minutes as a proxy for use. A proxy is a quantity we can measure that stands in for something harder to observe directly. A completed three-hour reservation may have ended early, so this measure alone cannot tell you how long the lights were on.",
      "Ở đây cả đội thống nhất dùng số phút đã hoàn tất để ước lượng mức sử dụng. Đại lượng thay thế này gọi là proxy, tức thứ đo được thay cho điều khó quan sát trực tiếp. Một lượt đặt ba giờ đã hoàn tất vẫn có thể kết thúc sớm, nên riêng số đo này chưa cho biết đèn bật bao lâu."),
    chay(`python sql.py <<'SQL'
SELECT lab_id, count(*) AS visits, sum(minutes) AS occupied_minutes
FROM read_csv('bookings.csv')
WHERE status = 'completed'
GROUP BY lab_id
ORDER BY occupied_minutes DESC, lab_id
LIMIT 3;
SQL`,
      `lab_id,visits,occupied_minutes
15,201,24480
5,199,23760
9,190,23700`, 'bash'),
    p("The filter removes requests that never became completed visits. Grouping then gives each room one row, and the sum weights a three-hour booking three times as heavily as a one-hour booking. The final sort breaks ties by identifier before the limit picks three rooms.",
      "Bộ lọc bỏ các yêu cầu chưa thành lượt hoàn tất. Sau khi gom nhóm, mỗi phòng có một dòng và phép cộng tính lượt ba giờ nặng gấp ba lượt một giờ. Bước sắp xếp cuối dùng mã phòng để phân định khi bằng nhau rồi mới lấy ba phòng."),
    p("Room 15 tops the list with 24,480 minutes. To make the staffing decision you would also want to know how those minutes fall across the day. Three busy evenings and a steady stream of morning visits can produce the same total while calling for different shifts.",
      "Phòng 15 dẫn đầu với 24.480 phút. Để quyết định bố trí nhân viên, bạn còn muốn biết các phút ấy rơi vào giờ nào trong ngày. Ba buổi tối đông khách và nhiều lượt rải đều các buổi sáng có thể cho cùng tổng nhưng cần ca trực khác nhau."),
    h("What should the stopwatch measure?",
      "Đồng hồ nên đo điều gì?"),
    p("Latency is the time one request takes from start to finish. If ninety-nine confirmations take 40 milliseconds and one takes four seconds, the average is under 80 milliseconds. The person who waited four seconds has a good reason to care about the slow end of the distribution.",
      "Độ trễ (latency) là thời gian một yêu cầu đi từ đầu đến cuối. Nếu 99 lượt xác nhận mất 40 mili giây và một lượt mất bốn giây, trung bình vẫn dưới 80 mili giây. Người phải chờ bốn giây có lý do để quan tâm đến nhóm yêu cầu chậm nhất."),
    p("Throughput is how much work finishes in a unit of time. A report that processes six million rows in thirty seconds averages two hundred thousand rows per second. That tells you something about the scan, but the manager still has to wait thirty seconds for the result.",
      "Thông lượng (throughput) là lượng việc hoàn thành trong một đơn vị thời gian. Báo cáo xử lý sáu triệu dòng trong ba mươi giây đạt trung bình hai trăm nghìn dòng mỗi giây. Số ấy mô tả lượt quét, còn quản lý vẫn phải chờ ba mươi giây mới thấy kết quả."),
    p("Both kinds of work have both measures. During registration the team needs to sustain many confirmations per second while keeping individual waits short. For a nightly report the team may accept a longer wait as long as all the work finishes before the morning meeting.",
      "Cả hai loại công việc đều có hai thước đo này. Lúc mở lịch, đội cần duy trì nhiều lượt xác nhận mỗi giây trong khi giữ thời gian chờ từng lượt ngắn. Với báo cáo đêm, đội có thể chấp nhận chờ lâu hơn miễn mọi việc xong trước cuộc họp sáng."),
    loi("A developer adds an index on status because the report filters on it. Most rows are completed, so following entries back to the table may cost more than scanning it once. Inspect the actual plan and remember that every extra index also adds work for writes.",
      "Lập trình viên thêm chỉ mục trạng thái vì báo cáo lọc theo cột ấy. Phần lớn dòng đã hoàn tất, nên lần từ từng mục chỉ dẫn về bảng có thể tốn hơn quét bảng một lần. Bạn xem kế hoạch thực thi thực tế và nhớ mỗi chỉ mục thêm vào cũng khiến bên ghi làm thêm việc."),
    h("What happens when the desk asks every minute?",
      "Chuyện gì xảy ra khi quầy hỏi mỗi phút?"),
    p("Imagine the reception screen now shows a running total of completed minutes next to each room. The first implementation repeats the full report for every open browser tab. As the history grows, each visitor causes more reading even though the desk needs just twenty numbers.",
      "Bạn hình dung màn hình ở quầy giờ hiện tổng phút hoàn tất bên cạnh mỗi phòng. Bản đầu tiên chạy lại toàn bộ báo cáo cho từng tab trình duyệt đang mở. Lịch sử càng dài, mỗi khách càng khiến hệ thống đọc thêm dù quầy chỉ cần hai mươi con số."),
    p("One option is to calculate a summary once a minute and let every tab read that small result. The cost is that a new completion can take a minute or more to appear, so the screen should show when the summary was calculated. Keep the live availability check separate because a stale summary can’t safely decide who gets a room.",
      "Một cách là tính bảng tổng hợp mỗi phút một lần rồi cho mọi tab đọc kết quả nhỏ ấy. Đổi lại, lượt vừa hoàn tất có thể mất một phút hoặc lâu hơn mới xuất hiện, nên màn hình cần hiện giờ tính tổng. Việc kiểm tra phòng trống vẫn phải dựa trên dữ liệu hiện thời vì số tổng hợp cũ không thể quyết định an toàn ai được nhận phòng."),
    p("This is also how an analytical result can become a quick operational lookup. The expensive work still happens, but you choose when it happens and how many readers share its output. That distinction will matter when the next lesson looks at which bytes a scan actually needs.",
      "Nhờ vậy kết quả phân tích có thể trở thành phép tra cứu nhanh ở quầy. Phần việc tốn kém vẫn diễn ra, nhưng bạn chọn lúc chạy và số người cùng dùng kết quả. Sự khác biệt ấy sẽ quan trọng khi bài tiếp theo xem một lượt quét thực sự cần đọc những byte nào."),
  ],
  may: true, phut: 25,
  viec: [
    ["For room 4 count all requests and completed visits, then total the completed minutes. Keep all three measures in one result so the desk can explain the difference.",
      "Với phòng 4, bạn đếm mọi yêu cầu và lượt hoàn tất rồi cộng số phút hoàn tất. Giữ cả ba số trong một kết quả để quầy giải thích được chênh lệch."],
    ["Rank the rooms by completed visit count instead of minutes. Compare the two top-three lists and write a sentence about which one you would use for staffing the reception desk.",
      "Xếp hạng phòng theo số lượt hoàn tất thay cho số phút. So hai danh sách ba phòng đầu rồi viết một câu về danh sách bạn chọn để bố trí người trực quầy."],
  ],
  giai: [
    chay(`python sql.py <<'SQL'
WITH b AS (SELECT * FROM read_csv('bookings.csv'))
SELECT count(*) AS requests,
       count(*) FILTER (WHERE status = 'completed') AS completed,
       sum(minutes) FILTER (WHERE status = 'completed') AS minutes
FROM b WHERE lab_id = 4;
SQL`,
      `requests,completed,minutes
260,189,22320`, 'bash'),
    p("The outer filter limits the population to room 4. The two inner filters narrow only the measures that require completion, leaving 260 requests visible beside 189 visits. The difference of 71 includes all other statuses, so calling them all cancellations would be misleading.",
      "Bộ lọc ngoài giới hạn tập yêu cầu ở phòng 4. Hai bộ lọc trong chỉ thu hẹp phép đo cần trạng thái hoàn tất, nên vẫn thấy 260 yêu cầu cạnh 189 lượt. Chênh lệch 71 gồm mọi trạng thái còn lại, nên gọi tất cả là lượt huỷ sẽ gây hiểu nhầm."),
    chay(`python sql.py <<'SQL'
WITH b AS (SELECT * FROM read_csv('bookings.csv'))
SELECT lab_id, count(*) AS visits, sum(minutes) AS minutes
FROM b WHERE status = 'completed'
GROUP BY lab_id ORDER BY visits DESC, lab_id LIMIT 3;
SQL`,
      `lab_id,visits,minutes
15,201,24480
16,200,23520
5,199,23760`, 'bash'),
    p("Room 16 replaces room 9 when visits determine the ranking. If every arrival needs one check-in, visits give a first estimate of desk work. Before assigning shifts I’d break those visits down by arrival time and check whether the desk also handles cancellations.",
      "Phòng 16 thay phòng 9 khi xếp hạng theo lượt. Nếu mỗi khách đến cần làm thủ tục một lần, số lượt cho ta ước lượng đầu tiên về việc ở quầy. Trước khi chia ca, tôi sẽ tách lượt theo giờ đến và xem quầy có xử lý cả việc huỷ không."),
  ],
  tuKiem: [
    [["Is a lookup by booking number always fast?",
      "Tra theo mã đặt có luôn nhanh không?"],
     ["It depends on the access path and current load. A CSV scan can read the entire file even when only one row matches.",
      "Còn tuỳ cách truy cập và tải hiện tại. Lượt quét CSV có thể đọc cả tệp dù chỉ một dòng khớp."]],
    [["Why can an analytical query return only three rows?",
      "Vì sao truy vấn phân tích chỉ trả ba dòng?"],
     ["The engine can combine many visits into a total per room. The limit applies to the ranked totals after that work.",
      "Bộ máy có thể gộp nhiều lượt thành tổng theo phòng. Giới hạn áp dụng lên các tổng đã xếp hạng sau bước đó."]],
    [["Does high throughput guarantee short waits?",
      "Thông lượng cao có bảo đảm chờ ngắn không?"],
     ["Many requests can finish per second while some sit in a queue. Measure the distribution of individual waits as well.",
      "Nhiều yêu cầu có thể xong mỗi giây trong khi vài yêu cầu vẫn xếp hàng. Bạn cần đo cả phân bố thời gian chờ từng yêu cầu."]],
    [["Can minutes measure occupancy as a percentage?",
      "Số phút có đo được tỉ lệ sử dụng phòng không?"],
     ["You also need the minutes the room was available. Without that denominator you only have a duration.",
      "Bạn còn cần số phút phòng sẵn sàng phục vụ. Thiếu mẫu số đó, bạn chỉ có thời lượng."]],
  ],
  phongVan: [
    [["How do you decide whether a workload is OLTP or OLAP?",
      "Bạn nhận ra khối lượng việc OLTP hay OLAP thế nào?"],
     ["“I’d look at how many rows each request touches and why. A reservation changes a small amount of state under concurrency, while a planning report combines a lot of history to answer one question.”",
      "“Em xem mỗi yêu cầu đụng đến bao nhiêu dòng và để làm gì. Lượt đặt thay đổi một phần nhỏ trạng thái khi nhiều người cùng thao tác, còn báo cáo kế hoạch gộp nhiều dữ liệu quá khứ để trả lời một câu hỏi.”"]],
    [["Could one database do both jobs?",
      "Một cơ sở dữ liệu làm cả hai việc được không?"],
     ["“Yes, especially when the data is small. I’d separate the workloads once representative reports start hurting booking response times or the team needs history the application doesn’t retain.”",
      "“Có, nhất là lúc dữ liệu còn ít. Em tách hai loại việc khi báo cáo điển hình bắt đầu làm chậm đặt phòng hoặc đội cần lịch sử mà ứng dụng không giữ.”"]],
  ],
  tiep: link("data-engineering", "dataeng-1-2-theo-cot", "1.2 — Row stores vs column stores", "1.2 — Lưu theo dòng và lưu theo cột"),
  lien: [
    link("observability-monitoring", "obs-4-3-histogram", "Latency distributions", "Phân bố độ trễ"),
    link("postgresql", "postgresql-11-4-khoa-deadlock", "Locks and deadlocks", "Khoá và deadlock"),
  ],
});
