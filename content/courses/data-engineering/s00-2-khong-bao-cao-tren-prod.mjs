import { bai, p, h, soDo, loi, link, chay } from './_chung.mjs';

const lab = link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1");

export default bai({
  lead: ["At noon the LabFlow reception desk opens tomorrow’s slots. At exactly the same time a manager refreshes a report that joins a year of bookings to every room and user. The report finishes, but several people give up waiting for confirmation. You’ll trace what the two requests compete for and design a report that can explain yesterday’s figures tomorrow.",
      "Đúng trưa, quầy tiếp nhận của LabFlow mở lịch đặt phòng cho ngày mai. Cùng lúc đó, quản lý làm mới báo cáo nối cả năm đặt phòng với danh sách phòng và người dùng. Báo cáo chạy xong nhưng vài người đã bỏ cuộc vì chờ xác nhận quá lâu. Bạn sẽ lần theo thứ hai yêu cầu tranh nhau và thiết kế báo cáo có thể giải thích số liệu hôm qua vào ngày mai."],
  noiDung: [
    h("What a read can cost a writer",
      "Một lần đọc có thể khiến bên ghi tốn gì?"),
    p("When a customer takes the last slot, LabFlow has to record that decision before sending a confirmation. The database that accepts the change is called the primary, and it may also be busy reading last year’s bookings for the manager. What happens if both requests need the disk at once?",
      "Khi khách đặt khung giờ trống cuối cùng, LabFlow phải ghi nhận quyết định đó rồi mới gửi xác nhận. Cơ sở dữ liệu nhận thay đổi gọi là bản chính, và lúc ấy nó có thể đang bận đọc lịch đặt cả năm trước cho quản lý. Chuyện gì xảy ra nếu cả hai yêu cầu cùng cần đến ổ đĩa?"),
    p("Imagine the report reading pages of old bookings that the application hasn’t touched in months. A page is a block the database moves between storage and memory. Reading enough cold pages can keep the storage device busy and put pressure on the cache that normally holds the current schedule.",
      "Bạn hình dung báo cáo đang đọc các trang dữ liệu đặt phòng cũ mà ứng dụng đã mấy tháng chưa đụng tới. Trang là khối dữ liệu mà cơ sở dữ liệu chuyển giữa bộ nhớ và nơi lưu trữ. Đọc quá nhiều trang ít dùng có thể khiến thiết bị lưu trữ bận liên tục và gây áp lực lên bộ nhớ đệm vốn giữ lịch hiện tại."),
    p("When the next reservation needs a page that has fallen out of cache, it may have to wait for another disk read. Sorting a large result can also use temporary disk space when it exceeds the memory assigned to that operation. A few concurrent refreshes can multiply both costs, even if each request runs under a read-only account.",
      "Khi lượt đặt tiếp theo cần trang đã rời bộ nhớ đệm, nó có thể phải chờ đọc lại từ đĩa. Sắp xếp kết quả lớn cũng có thể dùng đĩa tạm khi vượt phần bộ nhớ cấp cho thao tác đó. Vài người cùng làm mới báo cáo có thể nhân cả hai chi phí lên dù mỗi yêu cầu đều dùng tài khoản chỉ đọc."),
    p("Suppose the manager reads booking 1 just as the desk cancels it. PostgreSQL can let the report see the old row and the desk write a new version, a technique called multiversion concurrency control, or MVCC. That’s why an ordinary SELECT usually lets updates proceed even when the report takes minutes.",
      "Giả sử quản lý đang đọc lượt đặt số 1 thì quầy huỷ lượt ấy. PostgreSQL có thể cho báo cáo thấy dòng cũ trong khi quầy ghi phiên bản mới, nhờ kỹ thuật kiểm soát đồng thời đa phiên bản (MVCC). Vì vậy một câu SELECT thông thường vẫn để thao tác cập nhật diễn ra dù báo cáo mất vài phút."),
    p("The read still holds a table lock that conflicts with certain schema changes. A migration waiting for an exclusive lock can in turn make later requests queue behind it. A long-lived snapshot can also keep old versions around that routine cleanup would otherwise reclaim, so check transaction age alongside disk activity.",
      "Truy vấn đọc vẫn giữ khoá bảng xung đột với một số thao tác đổi cấu trúc. Một đợt đổi cấu trúc đang chờ khoá độc quyền có thể khiến các yêu cầu sau xếp hàng phía sau nó. Góc nhìn dữ liệu tồn tại lâu cũng có thể giữ lại các phiên bản cũ mà tác vụ dọn dẹp định kỳ lẽ ra đã thu hồi, nên bạn kiểm tra tuổi giao dịch cùng hoạt động đĩa."),
    h("A quieter copy with a visible deadline",
      "Bản sao riêng có mốc cập nhật rõ ràng"),
    p("A read replica is a second database that follows changes on the primary. Moving the report there can free up resources on the primary, provided the two have separate capacity. The copy can lag, so a customer who just booked may see an old result if the application reads it back from the replica immediately.",
      "Read replica là cơ sở dữ liệu thứ hai theo dõi thay đổi trên bản chính. Chuyển báo cáo sang đó có thể giải phóng tài nguyên ở bản chính nếu hai nơi có năng lực xử lý riêng. Bản sao có thể chậm, nên khách vừa đặt xong có thể thấy kết quả cũ nếu ứng dụng lập tức đọc lại từ bản sao."),
    p("Moving a long report to a PostgreSQL replica introduces a choice. When applying a change would invalidate the report’s view of the data, the replica can cancel the query with <code>canceling statement due to conflict with recovery</code>. The default <code>max_standby_streaming_delay</code> allows 30 seconds of delay in applying streamed log data, so a query may get less time if an earlier query already used part of that allowance.",
      "Chuyển báo cáo dài sang bản sao PostgreSQL lại đặt ra một lựa chọn. Nếu áp dụng thay đổi sẽ làm mất dữ liệu mà báo cáo đang đọc, bản sao có thể huỷ truy vấn với lỗi <code>canceling statement due to conflict with recovery</code>. Mặc định <code>max_standby_streaming_delay</code> cho phép chậm 30 giây khi áp dụng nhật ký nhận qua luồng, nên truy vấn sau có thể được chờ ít hơn nếu truy vấn trước đã dùng mất một phần thời gian ấy."),
    p("Giving the replica longer to wait can let the manager finish the report at the cost of older results for other readers. If the real problem is someone forgetting the date filter, set a <code>statement_timeout</code> for the reporting account so the database stops an unusually long query. Choose the limit from the time a normal report needs and check which requests hit it.",
      "Tăng thời gian chờ có thể giúp quản lý xem được báo cáo nhưng những người khác sẽ đọc dữ liệu cũ hơn. Nếu nguyên nhân là có người quên lọc theo ngày, bạn đặt <code>statement_timeout</code> cho tài khoản báo cáo để cơ sở dữ liệu dừng truy vấn chạy quá lâu. Bạn chọn giới hạn dựa trên thời gian chạy bình thường rồi xem những yêu cầu nào chạm ngưỡng."),
    p("For the manager’s report, agree on a cutoff such as the last successful hourly import. A pipeline is the sequence of steps that copies data, checks it and makes it available for analysis. Show the cutoff beside the total so the manager can tell whether a recent cancellation belongs in the number.",
      "Với báo cáo của quản lý, bạn thống nhất mốc chốt như lần nhập theo giờ gần nhất đã thành công. Pipeline là chuỗi bước sao chép, kiểm tra rồi đưa dữ liệu ra cho người phân tích dùng. Bạn hiện mốc chốt bên cạnh tổng tiền để quản lý biết lượt huỷ gần đây đã được tính vào chưa."),
    soDo("A[Booking database] --> B[Consistent extract] --> C[Checked historical copy] --> D[Report with cutoff]",
      "A[Cơ sở dữ liệu đặt phòng] --> B[Bản trích nhất quán] --> C[Bản lưu lịch sử đã kiểm] --> D[Báo cáo có mốc chốt]"),
    p("The extraction itself still costs something. Start with the columns the report needs, bound the time range and measure how much work each run creates. If the import runs every hour but takes ninety minutes, overlapping copies can recreate the original problem.",
      "Bản thân việc trích dữ liệu cũng tốn tài nguyên. Bạn bắt đầu với các cột báo cáo cần, giới hạn khoảng thời gian rồi đo lượng việc mỗi lần chạy tạo ra. Nếu cứ một giờ lại nhập mà mỗi lần mất chín mươi phút, các lượt chép chồng nhau có thể gây lại vấn đề ban đầu."),
    h("Can you explain yesterday’s total?",
      "Bạn giải thích được tổng tiền hôm qua không?"),
    p("To see why a replica alone can’t answer that question, use <code>sql.py</code> with " + lab[0] + ".",
      "Để thấy vì sao riêng bản sao chưa đủ trả lời câu đó, bạn dùng <code>sql.py</code> với " + lab[1] + "."),
    p("The first statement copies the file into a temporary table so you can edit it freely. Before changing anything, the second statement saves the status and fee for booking 1. Now the update cancels that booking and sets its fee to zero, and the two branches of the final query label the observations so you can read the earlier one first.",
      "Câu đầu chép tệp vào bảng tạm để bạn sửa thoải mái. Trước khi sửa, câu thứ hai lưu trạng thái và phí của lượt 1. Sau đó lệnh cập nhật huỷ lượt ấy và đưa phí về 0, còn hai nhánh truy vấn cuối đặt nhãn cho từng lần quan sát để bạn đọc bản trước khi sửa ở dòng đầu."),
    chay(`python sql.py <<'SQL'
CREATE TEMP TABLE current_bookings AS FROM read_csv('bookings.csv');
CREATE TEMP TABLE before_change AS
SELECT booking_id, status, fee_vnd FROM current_bookings WHERE booking_id = 1;
UPDATE current_bookings SET status = 'cancelled', fee_vnd = 0 WHERE booking_id = 1;
SELECT 'before' AS moment, * FROM before_change
UNION ALL
SELECT 'after', booking_id, status, fee_vnd FROM current_bookings WHERE booking_id = 1
ORDER BY moment DESC;
SQL`,
      `moment,booking_id,status,fee_vnd
before,1,completed,90000
after,1,cancelled,0`, 'bash'),
    p("The primary and its replica can eventually agree on a zero fee. Neither current row tells the manager why yesterday included 90,000 đồng. You can answer because you deliberately saved the earlier observation, often called a snapshot, before applying the correction.",
      "Bản chính và bản sao cuối cùng có thể cùng ghi phí bằng 0. Dòng hiện tại ở cả hai nơi đều không giải thích được vì sao hôm qua có thêm 90.000 đồng. Bạn trả lời được nhờ chủ động lưu lần quan sát trước khi sửa, thường gọi là bản chụp hay snapshot."),
    p("A daily snapshot can miss a booking that was completed and cancelled between two copies. If those intermediate changes matter, ask the application to keep a history of transitions or capture changes from the database log. The choice depends on whether the manager wants the closing balance or an explanation of every movement.",
      "Bản chụp hằng ngày có thể bỏ sót lượt được hoàn tất rồi huỷ giữa hai lần chép. Nếu cần các thay đổi ở giữa, bạn yêu cầu ứng dụng lưu lịch sử chuyển trạng thái hoặc thu thay đổi từ nhật ký cơ sở dữ liệu. Lựa chọn tuỳ vào việc quản lý cần số chốt cuối ngày hay muốn giải thích từng biến động."),
    loi("An engineer filters today’s rows by an old update date, expecting to reconstruct yesterday’s report. A row edited this morning now falls outside the filter, so yesterday’s booking disappears entirely. Save the earlier state or a history that can reproduce it.",
      "Kỹ sư lọc các dòng hôm nay theo ngày sửa cũ vì nghĩ sẽ dựng lại được báo cáo hôm qua. Dòng vừa sửa sáng nay rơi ra ngoài bộ lọc nên lượt đặt hôm qua biến mất hẳn. Bạn cần lưu trạng thái trước đó hoặc lịch sử đủ để dựng lại."),
    p("The manager can also ask why two extracts taken at noon disagree. Suppose you copy bookings at 12:00 and rooms at 12:05, just after a room changes departments. The report combines observations that may never have been true at the same time, even though both exports finished successfully.",
      "Quản lý cũng có thể hỏi vì sao hai bản trích lúc trưa lại khác nhau. Giả sử bạn chép lượt đặt lúc 12 giờ và chép phòng lúc 12 giờ 05, ngay sau khi một phòng chuyển khoa. Báo cáo ghép hai lần quan sát có thể chưa bao giờ cùng đúng dù cả hai lần xuất đều thành công."),
    p("For tables in one database you can arrange for the reads to use the same consistent snapshot. For independent systems, record the cutoff of each extract and decide how to handle gaps before publishing. If the payment file is late, the manager may prefer a clearly dated provisional figure to a number that appears final.",
      "Với các bảng trong cùng cơ sở dữ liệu, bạn có thể bố trí cho các lần đọc dùng cùng bản chụp nhất quán. Với các hệ thống độc lập, bạn ghi mốc chốt từng bản trích và quyết định xử lý khoảng trống trước khi công bố. Nếu tệp thanh toán đến muộn, quản lý có thể thích con số tạm tính có ngày rõ ràng hơn số trông như đã chốt."),
    h("Whose department gets the money?",
      "Tiền được tính cho khoa nào?"),
    p("The booking system knows who reserved a room, while a separate directory may own the user’s department. A payment provider may also report a refund hours after the application has recorded a cancellation. A reporting database gives you somewhere to bring these observations together and record which source supplied each fact.",
      "Hệ thống đặt phòng biết ai đặt, còn danh bạ riêng có thể quản lý khoa của người dùng. Cổng thanh toán cũng có thể báo hoàn tiền vài giờ sau khi ứng dụng ghi nhận huỷ. Cơ sở dữ liệu báo cáo cho bạn nơi tập hợp các quan sát ấy và ghi nguồn của từng thông tin."),
  ],
  may: true, phut: 25,
  viec: [
    ["Calculate completed revenue twice, once by room department and once by user department. Keep both results in one query and show the grand total for each interpretation.",
      "Tính doanh thu hoàn tất hai lần, một lần theo khoa của phòng và một lần theo khoa của người đặt. Giữ cả hai kết quả trong một truy vấn và hiện tổng của từng cách hiểu."],
    ["Count completed bookings where the departments differ and sum their fees. Explain why matching grand totals can still hide a disagreement about the leading department.",
      "Đếm lượt hoàn tất có hai khoa khác nhau và cộng phí của chúng. Giải thích vì sao hai tổng trùng nhau mà vẫn bất đồng về khoa dẫn đầu."],
  ],
  giai: [
    chay(`python sql.py <<'SQL'
WITH totals AS (
  SELECT 'room' AS owner, l.faculty, sum(b.fee_vnd) AS revenue
  FROM read_csv('bookings.csv') b JOIN read_csv('labs.csv') l USING (lab_id)
  WHERE b.status = 'completed' GROUP BY l.faculty
  UNION ALL
  SELECT 'user', u.faculty, sum(b.fee_vnd)
  FROM read_csv('bookings.csv') b JOIN read_csv('users.csv') u USING (user_id)
  WHERE b.status = 'completed' GROUP BY u.faculty
)
SELECT owner, faculty, revenue, sum(revenue) OVER (PARTITION BY owner) AS total
FROM totals ORDER BY owner, revenue DESC, faculty;
SQL`,
      `owner,faculty,revenue,total
room,Physics,77370000,218010000
room,Biology,54180000,218010000
room,Computing,51960000,218010000
room,Chemistry,34500000,218010000
user,Chemistry,61170000,218010000
user,Physics,53550000,218010000
user,Computing,52050000,218010000
user,Biology,51240000,218010000`, 'bash'),
    p("The two branches use the same filter and differ only in the lookup. The window sum checks each branch independently without collapsing its departments. Physics leads by room and Chemistry leads by user, so a title that just says revenue by department leaves the reader guessing.",
      "Hai nhánh dùng cùng bộ lọc và chỉ khác nơi tra cứu. Phép cộng cửa sổ kiểm tra từng nhánh riêng mà vẫn giữ các khoa. Physics dẫn đầu theo phòng còn Chemistry dẫn đầu theo người đặt, nên tiêu đề chỉ ghi doanh thu theo khoa khiến người đọc phải đoán."),
    chay(`python sql.py <<'SQL'
SELECT count(*) AS visits,
       count(*) FILTER (WHERE u.faculty <> l.faculty) AS cross_faculty,
       sum(b.fee_vnd) FILTER (WHERE u.faculty <> l.faculty) AS cross_fees
FROM read_csv('bookings.csv') b
JOIN read_csv('users.csv') u USING (user_id)
JOIN read_csv('labs.csv') l USING (lab_id)
WHERE b.status = 'completed';
SQL`,
      `visits,cross_faculty,cross_fees
3644,2734,162960000`, 'bash'),
    p("Both joins are needed because the question is whether the two departments agree for each visit. The filter keeps only completed visits, and the two conditional aggregates count disagreements and add the corresponding fees. The 2,734 visits across departments account for 162,960,000 đồng, enough to change which department the manager would choose for expansion.",
      "Muốn biết từng lượt có cùng khoa ở hai phía không, bạn cần cả hai phép nối. Bộ lọc chỉ giữ lượt hoàn tất, rồi hai phép tổng hợp có điều kiện đếm lượt khác khoa và cộng phí tương ứng. Có tới 2.734 lượt khác khoa với tổng phí 162.960.000 đồng, đủ để làm thay đổi quyết định mở rộng phòng của khoa nào."),
  ],
  tuKiem: [
    [["Does a plain SELECT prevent ordinary updates?",
      "SELECT thường có chặn cập nhật thông thường không?"],
     ["PostgreSQL generally lets them proceed using row versions. The read can still compete for storage and memory or conflict with schema changes.",
      "PostgreSQL thường cho phép nhờ các phiên bản dòng. Truy vấn vẫn có thể tranh đĩa, bộ nhớ hoặc xung đột với thay đổi cấu trúc."]],
    [["Can a replica restore an overwritten fee?",
      "Bản sao có khôi phục được phí đã ghi đè không?"],
     ["A replica following the primary eventually applies the same change. You need an earlier copy or history to recover the old amount.",
      "Bản sao theo bản chính rồi cũng áp dụng thay đổi đó. Bạn cần bản chép cũ hoặc lịch sử để lấy lại số tiền trước đây."]],
    [["What does a report cutoff tell you?",
      "Mốc chốt báo cáo cho biết gì?"],
     ["It tells you how far the published data is intended to cover. The time someone opened the report only tells you when they read it.",
      "Nó cho biết dữ liệu đã công bố dự kiến bao phủ tới đâu. Giờ mở báo cáo chỉ cho biết lúc người ta đọc."]],
    [["Why can two correct joins disagree?",
      "Vì sao hai phép nối đúng lại cho số khác nhau?"],
     ["Each may assign the same booking to a different owner. The report needs to define whose department it uses.",
      "Mỗi phép nối có thể gán cùng lượt đặt cho một bên khác nhau. Báo cáo phải định nghĩa lấy khoa của ai."]],
  ],
  phongVan: [
    [["Would you ever query the primary for a report?",
      "Bạn có bao giờ truy vấn bản chính để báo cáo không?"],
     ["“For a small indexed lookup with a clear limit, yes. For a recurring scan I’d measure its impact on booking latency and move the work to a separate copy if it competes with customers.”",
      "“Với truy vấn nhỏ có chỉ mục và giới hạn rõ thì có. Với lượt quét định kỳ, em đo tác động lên thời gian đặt phòng rồi chuyển sang bản sao riêng nếu nó tranh tài nguyên với khách.”"]],
    [["How would you investigate the noon slowdown?",
      "Bạn điều tra chuyện chậm lúc trưa thế nào?"],
     ["“I’d line up report start times with request traces, disk waits and lock waits. If the report is the cause, I should see the same pressure disappear when we pause its refresh or move it elsewhere.”",
      "“Em đối chiếu giờ chạy báo cáo với dấu vết yêu cầu, thời gian chờ đĩa và chờ khoá. Nếu báo cáo là nguyên nhân, áp lực đó phải giảm khi dừng làm mới hoặc chuyển nó sang nơi khác.”"]],
  ],
  tiep: link("data-engineering", "dataeng-1-1-oltp-olap", "1.1 — OLTP vs OLAP workloads", "1.1 — Khối lượng việc OLTP và OLAP"),
  lien: [
    link("postgresql", "postgresql-11-2-mvcc", "Snapshots and MVCC", "Ảnh chụp dữ liệu và MVCC"),
    link("postgresql", "postgresql-11-4-khoa-deadlock", "Locks and deadlocks", "Khoá và deadlock"),
    link("observability-monitoring", "obs-6-4-doc-bieu-do-thac", "Reading a waterfall", "Đọc biểu đồ thác"),
  ],
});
