import { bai, h, p, link, soDo, loi, chay, mau } from './_chung.mjs';

export default bai({
  lead: ["The morning shift at LabFlow can offer newly cancelled slots to people on the waiting list. A coordinator asks for a screen that tells her where to start, then adds a second request. Can she get a message when cancellations cross a threshold without asking an engineer to run SQL every day? You’ll build the numbers behind that screen and decide who should see the message.", "Ca sáng ở LabFlow có thể mời người trong danh sách chờ nhận suất vừa được huỷ. Điều phối viên muốn có màn hình chỉ cho chị biết nên bắt đầu từ đâu, rồi hỏi thêm một việc. Khi số lượt huỷ vượt ngưỡng, chị có thể nhận tin mà không cần nhờ kỹ sư chạy SQL mỗi ngày không? Bạn sẽ tính các con số sau màn hình ấy và quyết định ai được nhận tin."],
  noiDung: [
    h("What the coordinator can change",
    "Điều phối viên có thể thay đổi điều gì?"),
    p("The first version of the report arrived as a spreadsheet. By the time the coordinator had sorted it, someone had copied the sheet and changed the definition of a cancellation to include people who never turned up. Both versions looked plausible because the room was empty in either case, but only an advance cancellation gave the team a chance to offer the slot again.",
    "Bản báo cáo đầu tiên đến dưới dạng bảng tính. Lúc điều phối viên sắp xếp xong, đã có người chép bảng rồi tính cả trường hợp vắng mặt vào lượt huỷ. Cả hai bản đều có vẻ hợp lý vì phòng đều trống, nhưng chỉ khi khách báo huỷ trước thì đội mới có cơ hội mời người khác."),
    p("When the coordinator asks for tomorrow’s figures, she wants the same rule applied to a new set of bookings. Metabase saves that rule as a <strong>question</strong>, so she can reopen it without copying the spreadsheet. On a <strong>dashboard</strong> she can put the cancellation count next to the rate and connect both questions to a faculty filter. If she leaves one question unconnected, selecting Biology will change only the other chart.",
    "Ngày mai điều phối viên lại cần số lượt huỷ, nhưng lần này chị muốn đếm theo đúng luật hôm nay trên dữ liệu mới. Metabase lưu cách tính dưới tên <strong>question</strong>, tức câu hỏi, để chị mở lại mà khỏi chép bảng tính. Trên <strong>dashboard</strong>, chị đặt số lượt huỷ cạnh tỷ lệ huỷ rồi nối cả hai câu hỏi với bộ lọc khoa. Nếu quên nối một câu, khi chọn Biology chị sẽ thấy chỉ một biểu đồ đổi số."),
    soDo("A[Booking records] --> B[Saved question]\n  B --> C[Dashboard by faculty]\n  B --> D[Alert for the duty team]",
    "A[Lượt đặt phòng] --> B[Câu hỏi đã lưu]\n  B --> C[Bảng theo khoa]\n  B --> D[Tin cho ca trực]"),
    p("The team wants to answer two questions before taking action. How large is the cancellation problem across all rooms, and which faculty has the largest share of cancellations? The first needs a count, while the second needs a denominator that changes when someone selects a different faculty.",
    "Trước khi hành động, đội cần trả lời hai câu. Toàn bộ các phòng có bao nhiêu lượt huỷ và khoa nào có tỷ lệ huỷ cao nhất? Câu đầu cần số đếm, còn câu sau cần mẫu số thay đổi theo khoa người xem chọn."),
    h("Start with the list the team already trusts",
    "Bắt đầu từ danh sách cả đội đã quen dùng"),
    p("Open Python beside the files from lesson 0.1 and define the helper below once. The import makes DuckDB available, then <code>show</code> sends the SQL you pass it to the engine. The first print reads the column names from the description, and the loop prints one result row at a time, using character 9 as the tab separator. Replace the dots in <code>show(\"\"\"...\"\"\")</code> with each query in turn.",
    "Bạn mở Python cạnh các tệp bài 0.1 rồi định nghĩa hàm dưới đây một lần. Dòng import nạp DuckDB để hàm <code>show</code> chuyển câu SQL bạn đưa vào cho bộ máy thực thi. Lệnh in đầu lấy tên cột từ phần mô tả kết quả, còn vòng lặp in từng dòng, dùng ký tự số 9 để ngăn các cột bằng tab. Với mỗi truy vấn, bạn thay dấu ba chấm trong <code>show(\"\"\"...\"\"\")</code> bằng câu SQL."),
    mau('python', `import duckdb

def show(sql):
    rows = duckdb.execute(sql)
    print(*(c[0] for c in rows.description), sep=chr(9))
    for row in rows.fetchall():
        print(*row, sep=chr(9))`),
    chay(`SELECT status, count(*) AS bookings
FROM read_csv_auto('bookings.csv')
GROUP BY status
ORDER BY bookings DESC, status;`,
    `status	bookings
completed	3644
cancelled	875
no_show	336
pending	145`, 'sql'),
    p("The first line asks for the label and the number of rows behind it. The file has one row per booking, so grouping by status gives four mutually exclusive counts. Sorting by count puts completed bookings first, and the label breaks a tie if two counts happen to match.",
    "Dòng đầu lấy tên trạng thái và số dòng mang tên ấy. Tệp có một dòng cho mỗi lượt đặt nên gom theo trạng thái cho bốn nhóm riêng biệt. Sắp theo số lượt đưa nhóm hoàn tất lên đầu, còn tên trạng thái quyết định thứ tự nếu hai nhóm bằng nhau."),
    p("The four counts add up to 5,000. That check catches a missing category if someone later hides pending bookings in the query. It also gives the coordinator a way to explain why the cancellation count is 875 even though another 336 rooms went unused when customers failed to appear.",
    "Cộng cả bốn nhóm được 5.000 lượt. Phép kiểm này giúp phát hiện một nhóm bị bỏ sót nếu sau này ai đó lọc đi các lượt đang chờ. Điều phối viên cũng giải thích được vì sao chỉ có 875 lượt huỷ dù còn 336 lượt khách vắng khiến phòng bị bỏ trống."),
    h("Hosting the page locally",
    "Tự chạy trang báo cáo trên máy"),
    p("The Docker setup and Metabase interface below are for reading only and have not been run here. A container gives the reporting service its own runtime, while a volume keeps its application database between restarts. That database remembers users, saved questions and dashboards, so losing it can erase weeks of work even when the booking data survives.",
    "Phần Docker và giao diện Metabase dưới đây dành cho đọc hiểu, chưa chạy. Container cấp môi trường chạy riêng cho dịch vụ báo cáo, còn volume giữ cơ sở dữ liệu ứng dụng qua các lần khởi động. Cơ sở dữ liệu ấy nhớ tài khoản, câu hỏi và dashboard, nên mất nó có thể khiến cả đội mất nhiều tuần làm việc dù dữ liệu đặt phòng vẫn còn."),
    mau('yaml', `services:
  metabase:
    image: metabase/metabase:v0.66.4
    ports:
      - "127.0.0.1:3000:3000"
    environment:
      MB_DB_FILE: /data/metabase.db
    volumes:
      - questions:/data
volumes:
  questions:`),
    p("Under <code>services</code>, the name <code>metabase</code> gives Compose a service to start. The image line pins version v0.66.4 so that a later download won’t silently pick up a new major release through <code>latest</code>. The ports entry forwards port 3000 on your own machine to port 3000 in the container, with the loopback address keeping the trial local.",
    "Dưới <code>services</code>, tên <code>metabase</code> cho Compose biết cần khởi động dịch vụ nào. Dòng image ghim bản v0.66.4 để lần tải sau không tự nhảy sang bản chính mới như khi dùng <code>latest</code>. Phần ports chuyển kết nối từ cổng 3000 trên máy bạn tới cổng 3000 trong container, còn địa chỉ 127.0.0.1 giới hạn lần thử ở máy này."),
    p("Why put the application database under <code>/data</code>? The environment setting chooses that path because the next line mounts the named volume there, and the final declaration lets Compose create it. Save the file as <code>compose.yaml</code> and run <code>docker compose up -d</code> with the image available to start the trial in the background. For a shared installation, use a supported external application database with backups.",
    "Vì sao đặt cơ sở dữ liệu ứng dụng dưới <code>/data</code>? Biến môi trường chọn đường dẫn ấy vì ngay bên dưới ta gắn volume có tên vào đó, còn khai báo cuối để Compose tạo volume. Bạn lưu tệp thành <code>compose.yaml</code> rồi chạy <code>docker compose up -d</code> trên máy đã có ảnh để dịch vụ chạy nền. Khi cả đội dùng chung, bạn chuyển sang cơ sở dữ liệu ứng dụng bên ngoài được hỗ trợ và có sao lưu."),
    p("Where will Metabase find the bookings? Give it a separate connection to a reporting copy of PostgreSQL or to ClickHouse, whose driver has shipped with Metabase since 54.1. If the database runs alongside Metabase on the same Compose network, use its service name because localhost inside the container points back to Metabase itself.",
    "Metabase tìm lượt đặt ở đâu? Bạn tạo kết nối riêng tới bản sao PostgreSQL dùng cho báo cáo hoặc kho ClickHouse. Từ Metabase 54.1 đã có sẵn trình kết nối ClickHouse nên bạn khỏi cài plugin. Nếu hai dịch vụ cùng mạng Compose, bạn dùng tên dịch vụ cơ sở dữ liệu vì localhost trong container Metabase trỏ về chính container ấy."),
    h("Who sees a message?",
    "Ai nhận được tin?"),
    p("Save the status question as a bar chart and let the operations group view its collection, the folder that holds saved work. What if the coordinator opens the underlying data instead? In open-source Metabase, all groups can view data by default. Blocking access by group or restricting rows and columns requires Pro or Enterprise.",
    "Bạn lưu câu hỏi trạng thái thành biểu đồ thanh rồi cho nhóm vận hành xem bộ sưu tập chứa nó, giống như mở quyền xem một thư mục. Nhưng nếu điều phối viên mở dữ liệu bên dưới thì sao? Trong Metabase mã nguồn mở, mặc định mọi nhóm đều xem được dữ liệu. Muốn chặn xem theo nhóm hay giới hạn theo dòng và cột thì cần Pro hoặc Enterprise."),
    p("The coordinator wants a message only when a faculty crosses the threshold. An <strong>alert</strong> runs a saved question on a schedule, so have that question return only faculties that need attention and notify the team when it finds any. Before scheduling it, ask the administrator to configure email, Slack or a webhook and check the reporting time zone. Otherwise the message may never arrive or may cover the wrong day.",
    "Điều phối viên chỉ muốn nhận tin khi có khoa vượt ngưỡng. Một <strong>alert</strong> chạy câu hỏi đã lưu theo lịch, nên bạn cho câu hỏi trả về riêng các khoa cần xử lý rồi đặt gửi tin khi có kết quả. Trước khi hẹn giờ, nhờ quản trị viên cấu hình email, Slack hoặc webhook và kiểm múi giờ báo cáo. Nếu bỏ qua, tin có thể không tới hoặc tính nhầm ngày."),
    loi("A faculty filter looks like a restriction until someone opens the question directly. For the open-source edition, give Metabase a read-only database account that can see only approved views. Try it with an ordinary account and check that the summary opens while the email table stays inaccessible.",
    "Bộ lọc khoa trông như một hàng rào cho tới khi có người mở thẳng câu hỏi gốc. Với bản mở, bạn cấp cho Metabase tài khoản cơ sở dữ liệu chỉ đọc và chỉ mở những view đã duyệt. Bạn thử bằng tài khoản thường để chắc rằng xem được bảng tổng hợp nhưng không đọc được bảng email."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use the data from lesson 0.1 to rank faculties by cancellation share. Count every booking in the denominator, including pending ones, and attribute each booking to the room’s faculty.", "Dùng bộ dữ liệu ở bài 0.1 để xếp khoa theo tỷ lệ huỷ. Mẫu số gồm cả lượt đang chờ và mỗi lượt thuộc khoa quản lý phòng."],
    ["Run the query twice and check that the cancellation counts add up to the first chart. Sketch a bar chart with the percentage on the axis and both counts in the tooltip.", "Chạy hai lần rồi cộng lượt huỷ để so với biểu đồ đầu. Phác biểu đồ thanh có trục phần trăm và hai số đếm trong ô thông tin khi rê chuột."],
    ["For this historical exercise, mark every faculty above 18 percent. Write the message you would send and explain what period you would need for a daily alert.", "Với bài tập lịch sử này, đánh dấu khoa vượt 18 phần trăm. Viết tin nhắn bạn sẽ gửi và giải thích cần chọn khoảng thời gian nào cho cảnh báo hằng ngày."],
  ],
  giai: [
    chay(`SELECT l.faculty, count(*) AS bookings,
       count(*) FILTER (WHERE b.status = 'cancelled') AS cancelled,
       round(100.0 * cancelled / count(*), 2) AS pct
FROM read_csv_auto('bookings.csv') b
JOIN read_csv_auto('labs.csv') l USING (lab_id)
GROUP BY l.faculty
ORDER BY pct DESC, l.faculty;`,
    `faculty	bookings	cancelled	pct
Biology	1285	240	18.68
Computing	1210	218	18.02
Physics	1739	293	16.85
Chemistry	766	124	16.19`, 'sql'),
    p("Read the first three lines as a calculation for Biology. Count all 1,285 bookings, count only the 240 cancellations inside the filter, then multiply their share by 100 and round to two places. The next lines read the bookings, join each room to its faculty and group by that name before sorting by percentage and breaking ties alphabetically.",
    "Bạn đọc ba dòng đầu như cách tính cho Biology. Ta đếm đủ 1.285 lượt, dùng bộ lọc để đếm riêng 240 lượt huỷ rồi nhân tỷ lệ với 100 và làm tròn hai chữ số. Những dòng sau lấy lượt đặt, nối từng phòng với khoa rồi gom theo tên khoa trước khi xếp theo tỷ lệ và dùng tên để phân thứ tự khi bằng nhau."),
    p("DuckDB lets the third line reuse the alias <code>cancelled</code> from the second. If you paste this into Metabase connected to PostgreSQL, PostgreSQL will report a missing column because that alias is unavailable within the same select list. Calculate the counts in an inner query and divide in the outer query. For the exercise, tell the coordinator that Biology and Computing crossed 18 percent over the sample period, then agree on a closed day and cutoff before scheduling daily alerts.",
    "DuckDB cho phép dòng ba dùng lại tên <code>cancelled</code> ở dòng hai. Nếu dán vào Metabase nối PostgreSQL, bạn sẽ gặp lỗi thiếu cột vì PostgreSQL chưa cho dùng tên ấy trong cùng danh sách SELECT. Bạn tính hai số đếm ở truy vấn trong rồi chia ở ngoài. Với bài tập này, bạn báo Biology và Computing vượt 18 phần trăm trong kỳ mẫu, sau đó thống nhất ngày đã khép lại và giờ chốt trước khi đặt cảnh báo hằng ngày."),
  ],
  tuKiem: [
    [["Why keep the application database?", "Vì sao cần giữ cơ sở dữ liệu ứng dụng?"], ["It holds the saved work and account settings. A fresh container can reconnect to the booking warehouse while still losing the dashboard if that database disappears.", "Nó giữ nội dung đã lưu và cấu hình tài khoản. Container mới vẫn kết nối được kho đặt phòng nhưng có thể mất dashboard nếu cơ sở dữ liệu ấy biến mất."]],
    [["What changes if you filter cancellations before grouping?", "Lọc lượt huỷ trước khi gom nhóm thì sao?"], ["Every surviving row is cancelled. The denominator shrinks to the numerator, so each represented faculty shows 100 percent.", "Mọi dòng còn lại đều là lượt huỷ. Mẫu số thu về bằng tử số nên khoa nào còn xuất hiện cũng đạt 100 phần trăm."]],
    [["Can a dashboard filter protect private records?", "Bộ lọc dashboard có bảo vệ dữ liệu riêng tư được không?"], ["A filter helps the viewer choose a slice. Access controls must cover every route to the data, including the saved question and exports.", "Bộ lọc giúp người xem chọn phần cần đọc. Quyền truy cập phải bao phủ mọi đường tới dữ liệu, kể cả câu hỏi gốc và bản xuất."]],
    [["Why test the alert with an empty result?", "Vì sao thử cảnh báo khi kết quả rỗng?"], ["That is the ordinary day on which the team expects silence. Testing it catches conditions that send a message even when no faculty needs attention.", "Đó là ngày bình thường đội mong không nhận tin. Phép thử giúp bắt lỗi gửi thư dù chẳng khoa nào cần xử lý."]],
  ],
  phongVan: [
    [["How would you explain two different rankings to a manager?", "Bạn giải thích hai bảng xếp hạng cho quản lý thế nào?"], ["“I’d ask whether we are staffing a call queue or investigating a pattern. In this exercise Physics has the most cancelled bookings to review, while Biology has the highest share of cancellations. I’d show both counts next to the percentage so the manager can see the difference.”", "“Em hỏi mình đang phân người gọi hay tìm nguyên nhân huỷ. Trong bài này Physics có nhiều lượt huỷ cần xem nhất, còn Biology có tỷ lệ huỷ cao nhất. Em đặt cả hai số đếm cạnh tỷ lệ để quản lý thấy sự khác biệt.”"]],
    [["What did you actually test?", "Bạn đã thử được những gì?"], ["“I ran the underlying SQL twice against the sample files and checked the four totals. I can describe the Metabase setup from the example, but I’d need to test access and delivery on an installation before claiming those work.”", "“Em chạy SQL hai lần trên tệp mẫu và đối chiếu bốn tổng. Em mô tả được cách cấu hình Metabase từ ví dụ, còn phân quyền và gửi tin cần thử trên bản cài thật trước khi khẳng định chạy được.”"]],
  ],
  tiep: link("data-engineering",
    "dataeng-9-2-superset",
    "9.2 — Exploring the same data in Superset",
    "9.2 — Khám phá cùng dữ liệu bằng Superset"),
  lien: [
    link("data-engineering",
    "dataeng-0-1-cai-dat",
    "Lesson 0.1 and the sample data",
    "Bài 0.1 và bộ dữ liệu mẫu"),
    link("python",
    "py-5-7-csv-excel",
    "Reading CSV in Python",
    "Đọc CSV bằng Python"),
    link("observability-monitoring",
    "obs-9-2-nguong-suy-ra",
    "Alert thresholds",
    "Ngưỡng cảnh báo vận hành"),
  ],
});
