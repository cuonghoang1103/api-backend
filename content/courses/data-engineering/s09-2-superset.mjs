import { bai, h, p, link, soDo, loi, chay } from './_chung.mjs';

export default bai({
  lead: ["LabFlow’s finance team wants to know which faculty brought in the most room fees. The analyst sends a ranking, and the next question arrives before lunch. Did the leader stay ahead every month, or did one unusually busy month decide the result? You’ll prepare a dataset for both views and work out when a cached answer is safe to reuse.", "Đội tài chính LabFlow muốn biết khoa nào mang về nhiều tiền phòng nhất. Chuyên viên vừa gửi bảng xếp hạng thì trước giờ ăn trưa đã có câu hỏi tiếp. Khoa dẫn đầu có giữ vị trí ấy từng tháng hay chỉ nhờ một tháng đặc biệt đông khách? Bạn sẽ chuẩn bị dữ liệu cho cả hai góc nhìn và xác định lúc nào có thể dùng lại kết quả đã lưu."],
  noiDung: [
    h("How much does a completed booking contribute?",
    "Một lượt hoàn tất đóng góp bao nhiêu?"),
    p("The coordinator in the previous lesson counted cancellations. Finance needs a different rule because a booking can have a fee even when the customer fails to appear. For this exercise the team agrees to count the listed fee only for completed bookings, and to assign it to the faculty that manages the room.",
    "Ở bài trước điều phối viên đếm lượt huỷ. Đội tài chính cần luật khác vì một lượt đặt vẫn có thể có phí khi khách vắng. Trong bài này cả đội thống nhất chỉ tính phí ghi trên lượt hoàn tất và ghi nhận cho khoa quản lý phòng."),
    p("That agreement leaves two questions for the analyst. Does the fee represent money collected, and which month gets credit for a booking made in September for a visit in October? The sample has no payment records, so call the measure completed booking fees and use the month of booking. A report about collections would need another source.",
    "Thoả thuận ấy để lại hai câu hỏi cho chuyên viên. Khoản phí có phải tiền đã thu và lượt đặt tháng Chín để đến phòng vào tháng Mười sẽ tính vào tháng nào? Mẫu thiếu dữ liệu thanh toán nên ta gọi số đo là phí lượt hoàn tất và dùng tháng đặt. Muốn báo cáo tiền đã thu thì cần thêm nguồn."),
    soDo("A[Rooms and bookings] --> B[Completed booking dataset]\n  B --> C[Faculty ranking]\n  B --> D[Monthly comparison]",
    "A[Phòng và lượt đặt] --> B[Tập lượt hoàn tất]\n  B --> C[Xếp hạng khoa]\n  B --> D[So sánh theo tháng]"),
    p("Run the following SQL in DuckDB beside the files from lesson 0.1. Keep the result as a reference for the chart, because a change in the visual settings can quietly change the way the numbers are aggregated.",
    "Chạy SQL sau trong DuckDB cạnh các tệp từ bài 0.1. Bạn giữ kết quả làm mốc cho biểu đồ vì thay đổi thiết lập hiển thị có thể âm thầm đổi cách tổng hợp số liệu."),
    chay(`SELECT l.faculty, sum(b.fee_vnd) AS vnd
FROM read_csv_auto('bookings.csv') b
JOIN read_csv_auto('labs.csv') l USING (lab_id)
WHERE b.status = 'completed'
GROUP BY l.faculty
ORDER BY vnd DESC, l.faculty;`,
    `faculty	vnd
Physics	77370000
Biology	54180000
Computing	51960000
Chemistry	34500000`, 'sql'),
    p("The first line asks for a faculty and the sum of its fees. Where does the faculty come from? DuckDB reads the bookings, looks up the room in the second file using <code>lab_id</code> and keeps completed bookings before grouping them by faculty. The last line puts Physics first by sorting on the sum, with the faculty name breaking ties.",
    "Dòng đầu yêu cầu tên khoa và tổng phí của khoa ấy. Nhưng tên khoa lấy ở đâu? DuckDB đọc tệp đặt phòng rồi dùng <code>lab_id</code> tìm phòng trong tệp thứ hai, giữ các lượt hoàn tất rồi mới gom theo khoa. Dòng cuối xếp tổng phí từ cao xuống thấp nên Physics đứng đầu, còn khi bằng nhau thì xếp theo tên khoa."),
    p("The four bars should add up to 218,010,000 VND. A quick check against the booking file helps here because a duplicate room record would multiply the fee for every booking in that room. The chart could still look perfectly reasonable, especially if all four totals rose together.",
    "Cộng bốn thanh phải ra 218.010.000 đồng. Bạn nên kiểm nhanh với tệp đặt phòng vì một bản ghi phòng trùng sẽ nhân phí của mọi lượt đặt phòng đó. Biểu đồ vẫn có thể trông rất hợp lý, nhất là khi cả bốn tổng cùng tăng."),
    h("What Superset remembers",
    "Superset ghi nhớ điều gì?"),
    p("The Superset workflow here is for reading only and has not been run. In a configured installation, an analyst can use <strong>SQL Lab</strong> to explore a database connection with SQL and inspect the rows it returns. Once the analyst understands the shape of the data, a <strong>dataset</strong> gives the next person a named source with columns and reusable calculations.",
    "Luồng thao tác Superset ở đây dành cho đọc hiểu, chưa chạy. Trên bản cài đã cấu hình, chuyên viên có thể dùng <strong>SQL Lab</strong> để khám phá kết nối cơ sở dữ liệu bằng SQL và xem các dòng trả về. Khi hiểu cấu trúc dữ liệu, chuyên viên tạo <strong>dataset</strong> để người tiếp theo có nguồn mang tên rõ ràng với các cột và phép tính dùng lại được."),
    p("If the LabFlow warehouse runs ClickHouse, the Docker setup needs a driver before SQL Lab can send a query. Add <code>clickhouse-connect</code> to <code>docker/requirements-local.txt</code> and restart the services. In the pattern <code>clickhousedb://user:pass@host:port/db</code>, the slots identify the account, server, port and database. Keep real credentials out of the example.",
    "Nếu kho LabFlow chạy ClickHouse thì bản Docker cần trình kết nối trước khi SQL Lab gửi được truy vấn. Bạn thêm <code>clickhouse-connect</code> vào <code>docker/requirements-local.txt</code> rồi khởi động lại dịch vụ. Trong mẫu <code>clickhousedb://user:pass@host:port/db</code>, các chỗ trống lần lượt dành cho tài khoản, máy chủ, cổng và tên cơ sở dữ liệu. Bạn giữ thông tin đăng nhập thật ngoài ví dụ."),
    p("Suppose the warehouse team has already published a view of completed bookings. You can point Superset at that view and save it as a physical dataset. If the two files still live in separate tables, you can save the SQL that joins them and applies the status rule as a virtual dataset, so the next analyst can ask a new question without rewriting that join.",
    "Giả sử đội kho đã tạo sẵn view chứa lượt hoàn tất. Bạn trỏ Superset tới view ấy rồi lưu thành dataset vật lý. Nếu dữ liệu vẫn nằm ở hai bảng riêng, bạn có thể lưu câu SQL nối bảng và lọc trạng thái thành dataset ảo để người sau đặt câu hỏi mới mà khỏi viết lại phép nối."),
    p("For LabFlow, keep one row per completed booking with the faculty, booking date and fee. This lets the analyst change the time range without changing the meaning of the fee. A dataset that contains just the four totals would leave the next analyst unable to answer the monthly question.",
    "Với LabFlow, mỗi lượt hoàn tất giữ một dòng gồm khoa, ngày đặt và phí. Nhờ vậy chuyên viên đổi được khoảng thời gian mà vẫn giữ nguyên ý nghĩa khoản phí. Dataset chỉ có bốn tổng sẽ khiến người tiếp theo không trả lời được câu hỏi theo tháng."),
    p("Should a Biology coordinator see the Physics bars? Even the open-source edition of Superset lets you apply row level security to a dataset by role, so the coordinator can see just the Biology rows. Someone who can write SQL in SQL Lab may query the underlying table directly, so enforce the same boundary in the database for that account.",
    "Điều phối viên Biology có được xem các thanh của Physics không? Ngay cả bản mở của Superset cũng cho đặt quyền theo dòng, gọi là row level security, trên từng dataset theo vai trò để chị chỉ thấy dòng Biology. Người viết được SQL trong SQL Lab có thể truy vấn thẳng bảng gốc, nên với tài khoản ấy bạn cần đặt giới hạn tương ứng ở cơ sở dữ liệu."),
    p("A <strong>chart</strong> saves how to group, filter and display the dataset. For the ranking, choose faculty as the grouping column and the sum of fees as the measure, then sort the bars by that sum. Put the unit in the title so that a reader who sees a screenshot can still tell what the length of a bar means.",
    "Một <strong>chart</strong> lưu cách gom nhóm, lọc và hiển thị dataset. Với bảng xếp hạng, bạn chọn khoa làm cột gom nhóm và tổng phí làm số đo rồi sắp thanh theo tổng ấy. Ghi đơn vị vào tiêu đề để người chỉ xem ảnh chụp vẫn hiểu độ dài thanh có nghĩa gì."),
    h("When a fast answer is old",
    "Khi câu trả lời nhanh đã cũ"),
    p("Ten people open the LabFlow dashboard before a meeting. Will the warehouse run the same query ten times? A fresh Superset installation does not cache chart data by default, so the administrator must configure <code>DATA_CACHE_CONFIG</code>, often pointing it at Redis, before equivalent requests can reuse a stored answer.",
    "Mười người mở dashboard LabFlow trước cuộc họp. Kho có phải chạy cùng truy vấn mười lần không? Bản Superset mới cài mặc định chưa lưu kết quả biểu đồ vào cache. Muốn các yêu cầu giống nhau dùng lại kết quả, quản trị viên phải khai <code>DATA_CACHE_CONFIG</code>, thường trỏ tới Redis."),
    p("How long will Superset keep the answer? It looks for a time to live, or TTL, on the chart first, then the dataset, then the database, and finally uses the global default. If the chart sets thirty minutes and the result was saved at 09:00, a correction at 09:05 may still be invisible at 09:15. For the coordinator who needs to offer a slot immediately, that delay may rule out reuse.",
    "Superset giữ kết quả bao lâu? Nó tìm thời hạn lưu, gọi là TTL, ở biểu đồ trước, rồi tới dataset, cơ sở dữ liệu và cuối cùng mới dùng mặc định chung. Nếu biểu đồ đặt ba mươi phút và kết quả được lưu lúc 09:00, bản sửa lúc 09:05 có thể vẫn chưa hiện lúc 09:15. Với điều phối viên cần mời khách ngay khi có suất trống, độ trễ ấy có thể khiến chị phải bỏ qua cache."),
    loi("An analyst sees a fast response and assumes the latest load succeeded. A cached answer can survive a failed load, so show the last successful data cutoff and check the load independently.",
    "Chuyên viên thấy phản hồi nhanh nên nghĩ lần nạp mới nhất đã thành công. Kết quả trong cache có thể còn sau lần nạp hỏng, nên bạn hiển thị mốc dữ liệu nạp thành công gần nhất và kiểm riêng việc nạp."),
    p("For a small operations team, the saved questions from the previous lesson may be enough. Superset becomes attractive when analysts regularly explore SQL and want many charts to share a curated dataset. Try the same business question with the people who will maintain it, since the cost of supporting a tool includes teaching them to recognise a wrong answer.",
    "Với đội vận hành nhỏ, câu hỏi đã lưu ở bài trước có thể đã đủ. Superset đáng cân nhắc khi chuyên viên thường xuyên khám phá bằng SQL và muốn nhiều biểu đồ dùng chung dataset được chuẩn bị kỹ. Bạn thử cùng câu hỏi nghiệp vụ với người sẽ bảo trì vì chi phí hỗ trợ công cụ còn gồm cả việc dạy họ nhận ra câu trả lời sai."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use the lesson 0.1 data to produce one row per faculty and booking month. Include the number of completed bookings beside the sum of their fees.", "Dùng dữ liệu bài 0.1 để tạo một dòng cho mỗi khoa và tháng đặt. Đặt số lượt hoàn tất cạnh tổng phí."],
    ["Run your query twice, then add the three Physics figures by hand and compare them with the ranking. Check whether Physics leads in each month.", "Chạy hai lần rồi cộng tay ba số của Physics và so với bảng xếp hạng. Kiểm tra xem Physics có dẫn đầu từng tháng không."],
    ["Sketch a grouped bar chart and write a caption that names the time field and warns the reader about the period covered by the file.", "Phác biểu đồ cột theo nhóm và viết chú thích nêu trường thời gian cùng phạm vi kỳ có trong tệp."],
  ],
  giai: [
    chay(`SELECT l.faculty, date_trunc('month', b.booked_at)::DATE AS month,
       count(*) AS completed, sum(b.fee_vnd) AS vnd
FROM read_csv_auto('bookings.csv') b
JOIN read_csv_auto('labs.csv') l USING (lab_id)
WHERE b.status = 'completed'
GROUP BY l.faculty, month
ORDER BY l.faculty, month;`,
    `faculty	month	completed	vnd
Biology	2026-09-01	305	18240000
Biology	2026-10-01	313	18270000
Biology	2026-11-01	292	17670000
Chemistry	2026-09-01	190	11550000
Chemistry	2026-10-01	200	11520000
Chemistry	2026-11-01	190	11430000
Computing	2026-09-01	289	16920000
Computing	2026-10-01	291	17310000
Computing	2026-11-01	292	17730000
Physics	2026-09-01	433	26280000
Physics	2026-10-01	425	25890000
Physics	2026-11-01	424	25200000`, 'sql'),
    p("The first line takes the faculty and moves each booking date back to the first day of its month, so September bookings share one label. The next line counts visits and adds their fees, using the same files, join and completion filter as before. Grouping by both faculty and month gives twelve rows, and sorting by those fields puts the three Physics months together. Physics leads in each month, with 77,370,000 VND in all.",
    "Dòng đầu lấy tên khoa rồi đưa ngày đặt về đầu tháng để các lượt tháng Chín cùng mang một nhãn. Dòng sau đếm lượt và cộng phí, vẫn dùng hai tệp, phép nối và bộ lọc hoàn tất như trước. Gom theo cả khoa lẫn tháng cho mười hai dòng, còn sắp theo hai trường ấy đưa ba tháng của Physics về cạnh nhau. Physics dẫn đầu cả ba tháng với tổng 77.370.000 đồng."),
    p("The data generator covers 91 days beginning on September 1, so the last month ends on November 30. A useful caption still names that cutoff, because someone may later run the same query on a file that ends halfway through a month.",
    "Trình sinh dữ liệu phủ 91 ngày từ 1/9 nên tháng cuối kết thúc ngày 30/11. Chú thích vẫn cần ghi mốc này vì sau đó có người có thể chạy cùng truy vấn trên tệp dừng giữa tháng."),
  ],
  tuKiem: [
    [["Why keep booking dates in the dataset?", "Vì sao giữ ngày đặt trong dataset?"], ["The chart needs them to regroup the same bookings by month. Once a dataset has collapsed them into a single faculty total, the monthly split is lost.", "Biểu đồ cần ngày để gom lại các lượt theo tháng. Khi dataset đã gom thành một tổng theo khoa thì mất cách chia theo tháng."]],
    [["Can the chart label say cash received?", "Nhãn biểu đồ ghi tiền đã thu được không?"], ["The source records fees and booking status. A claim about collections requires payment evidence because even a completed booking could have an unpaid balance.", "Nguồn ghi phí và trạng thái đặt. Muốn khẳng định đã thu phải có bằng chứng thanh toán vì lượt hoàn tất vẫn có thể còn nợ."]],
    [["What happens when the same chart uses a different date filter?", "Đổi bộ lọc ngày trên cùng biểu đồ thì sao?"], ["The query now covers a different set of bookings. A cached result for the first range must not answer the second request.", "Truy vấn giờ bao phủ tập lượt đặt khác. Kết quả lưu cho khoảng đầu không được dùng trả lời yêu cầu thứ hai."]],
    [["How would you spot a bad join?", "Bạn phát hiện phép nối lỗi thế nào?"], ["Compare the count of booking keys before and after the join. Also check uniqueness, because missing rooms and duplicated rooms can cancel out in the total.", "So số khoá lượt đặt trước và sau khi nối. Bạn còn phải kiểm tính duy nhất vì phòng thiếu và phòng trùng có thể bù nhau trong tổng."]],
  ],
  phongVan: [
    [["When would you choose Superset?", "Khi nào bạn chọn Superset?"], ["“I’d try it with a team that wants to explore SQL and reuse datasets across a lot of charts. For the LabFlow exercise I could show the same fee rule working for two different views, then ask the team to make a third one without my help.”", "“Em sẽ thử với đội muốn khám phá bằng SQL và dùng lại dataset trên nhiều biểu đồ. Với bài LabFlow, em có thể chỉ ra cùng luật phí dùng cho hai góc nhìn rồi nhờ đội tự làm góc thứ ba.”"]],
    [["How would you investigate a stale dashboard?", "Bạn điều tra dashboard cũ thế nào?"], ["“I’d compare the latest published data with a fresh query for exactly the same filters. If that query sees the correction, I’d check the cached result and its lifetime. I’d also check the timestamp displayed to the reader.”", "“Em so dữ liệu mới công bố với truy vấn mới dùng đúng bộ lọc đó. Nếu truy vấn thấy bản sửa, em kiểm kết quả trong cache và thời gian lưu. Em cũng kiểm mốc thời gian người xem nhìn thấy.”"]],
  ],
  tiep: link("data-engineering",
    "dataeng-9-3-semantic-layer",
    "9.3 — Agreeing on a metric",
    "9.3 — Thống nhất cách tính chỉ số"),
  lien: [
    link("data-engineering",
    "dataeng-0-1-cai-dat",
    "Lesson 0.1 and the sample data",
    "Bài 0.1 và bộ dữ liệu mẫu"),
    link("postgresql",
    "postgresql-8-2-ranking",
    "Ranking in PostgreSQL",
    "Xếp hạng trong PostgreSQL"),
    link("observability-monitoring",
    "obs-9-2-nguong-suy-ra",
    "Alert thresholds",
    "Ngưỡng cảnh báo vận hành"),
  ],
});
