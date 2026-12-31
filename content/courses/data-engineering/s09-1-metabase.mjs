import { bai, h, p, link, soDo, loi, chay, mau } from './_chung.mjs';

export default bai({
  lead: ["The morning shift at LabFlow can offer newly cancelled slots to people on the waiting list. A coordinator asks for a screen that tells her where to start, then adds a second request. Can she get a message when cancellations cross a threshold without asking an engineer to run SQL every day? You’ll build the numbers behind that screen and decide who should see the message.", "Ca sáng ở LabFlow có thể mời người trong danh sách chờ nhận suất vừa được huỷ. Điều phối viên muốn có màn hình chỉ cho chị biết nên bắt đầu từ đâu, rồi hỏi thêm một việc. Khi số lượt huỷ vượt ngưỡng, chị có thể nhận tin mà không cần nhờ kỹ sư chạy SQL mỗi ngày không? Bạn sẽ tính các con số sau màn hình ấy và quyết định ai được nhận tin."],
  noiDung: [
    h("What the coordinator can change",
    "Điều phối viên có thể thay đổi điều gì?"),
    p("The first version of the report arrived as a spreadsheet. By the time the coordinator had sorted it, someone had copied the sheet and changed the definition of a cancellation to include people who never turned up. Both versions looked plausible because the room was empty in either case, but only an advance cancellation gave the team a chance to offer the slot again.",
    "Bản báo cáo đầu tiên đến dưới dạng bảng tính. Lúc điều phối viên sắp xếp xong, đã có người chép bảng rồi tính cả trường hợp vắng mặt vào lượt huỷ. Cả hai bản đều có vẻ hợp lý vì phòng đều trống, nhưng chỉ khi khách báo huỷ trước thì đội mới có cơ hội mời người khác."),
    p("A saved query in Metabase is called a <strong>question</strong>. It contains the instructions for getting an answer, so the coordinator can ask for the same calculation tomorrow and get fresh results. A <strong>dashboard</strong> puts several answers on one page and can pass a choice such as a faculty to each question that knows how to use it.",
    "Trong Metabase, truy vấn đã lưu gọi là <strong>question</strong>, tức câu hỏi. Nó giữ cách tìm câu trả lời để hôm sau điều phối viên có thể dùng lại phép tính với dữ liệu mới. Một <strong>dashboard</strong> đặt nhiều câu trả lời trên cùng trang và có thể truyền lựa chọn như tên khoa cho từng câu hỏi đã được nối với bộ lọc."),
    soDo("A[Booking records] --> B[Saved question]\n  B --> C[Dashboard by faculty]\n  B --> D[Alert for the duty team]",
    "A[Lượt đặt phòng] --> B[Câu hỏi đã lưu]\n  B --> C[Bảng theo khoa]\n  B --> D[Tin cho ca trực]"),
    p("The team wants to answer two questions before taking action. How large is the cancellation problem across all rooms, and which faculty has the largest share of cancellations? The first needs a count, while the second needs a denominator that changes when someone selects a different faculty.",
    "Trước khi hành động, đội cần trả lời hai câu. Toàn bộ các phòng có bao nhiêu lượt huỷ và khoa nào có tỷ lệ huỷ cao nhất? Câu đầu cần số đếm, còn câu sau cần mẫu số thay đổi theo khoa người xem chọn."),
    h("Start with the list the team already trusts",
    "Bắt đầu từ danh sách cả đội đã quen dùng"),
    p("Open a Python session beside the files from lesson 0.1. Define the helper below once, then paste each SQL block in this chapter between the triple quotes in <code>show(\"\"\"...\"\"\")</code> in place of the dots. The helper prints the names from the result description and separates each row’s values with tabs.",
    "Mở Python cạnh các tệp của bài 0.1. Bạn định nghĩa hàm dưới đây một lần rồi dán mỗi khối SQL trong chương vào giữa hai cụm ba dấu nháy của <code>show(\"\"\"...\"\"\")</code> thay cho dấu ba chấm. Hàm in tên cột từ phần mô tả kết quả rồi dùng tab để ngăn các giá trị trong từng dòng."),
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
    image: metabase/metabase:latest
    ports:
      - "127.0.0.1:3000:3000"
    environment:
      MB_DB_FILE: /data/metabase.db
    volumes:
      - questions:/data
volumes:
  questions:`),
    p("Save this example as <code>compose.yaml</code> for a local trial and use <code>docker compose up -d</code> on a machine with the image available. The image line chooses the service, the port line limits access to the local machine, and the environment setting puts the embedded application database under the mounted directory. The final declaration gives Compose a named volume to manage.",
    "Lưu ví dụ thành <code>compose.yaml</code> để thử cục bộ rồi dùng <code>docker compose up -d</code> trên máy đã có ảnh. Dòng image chọn dịch vụ, dòng cổng giới hạn truy cập ở máy đang chạy, còn biến môi trường đặt cơ sở dữ liệu nhúng trong thư mục đã gắn. Khai báo cuối cho Compose biết tên volume cần quản lý."),
    p("For a shared installation, choose a tested image version and a supported external application database with backups. The reporting connection is a separate decision. Point it at a PostgreSQL reporting copy or a ClickHouse warehouse using a compatible driver and a database account that can read only the approved views.",
    "Khi dùng chung, đội chọn phiên bản ảnh đã thử và cơ sở dữ liệu ứng dụng bên ngoài có sao lưu. Kết nối để đọc báo cáo là chuyện riêng. Bạn trỏ nó tới bản sao PostgreSQL phục vụ báo cáo hoặc kho ClickHouse bằng trình kết nối tương thích và tài khoản chỉ được đọc các view đã duyệt."),
    p("Inside Docker, the address called localhost belongs to the current container. If the reporting database is another service on the same Compose network, use its service name as the host. Before building a chart, check that the reporting account can read a summary and fails to read the table containing email addresses.",
    "Trong Docker, địa chỉ localhost thuộc về container đang chạy. Nếu cơ sở dữ liệu báo cáo là dịch vụ khác cùng mạng Compose, bạn dùng tên dịch vụ làm địa chỉ máy chủ. Trước khi dựng biểu đồ, thử xem tài khoản báo cáo đọc được bảng tổng hợp và bị từ chối khi đọc bảng chứa email."),
    h("Who sees a message?",
    "Ai nhận được tin?"),
    p("In the interface, save the status question as a bar chart with a category for each status and the count on the length axis. Give the operations group access to the collection that holds it, then check the data permissions separately. A collection controls access to saved work, while the data permissions govern what a person can explore underneath it.",
    "Trong giao diện, lưu câu hỏi trạng thái thành biểu đồ thanh, mỗi trạng thái một thanh có độ dài theo số lượt. Cấp nhóm vận hành quyền xem bộ sưu tập chứa câu hỏi rồi kiểm tra riêng quyền dữ liệu. Bộ sưu tập quyết định ai được xem nội dung đã lưu, còn quyền dữ liệu quyết định người đó được khám phá gì bên dưới."),
    p("An <strong>alert</strong> evaluates a saved question on a schedule and sends a message when its condition holds. For a daily check, return only the rows that need attention and ask for a notification when there are results. Decide who owns the follow-up and what happens if the same rows appear tomorrow, because repeated mail can train the recipient to ignore a genuine problem.",
    "Một <strong>alert</strong> kiểm tra câu hỏi đã lưu theo lịch và gửi tin khi thoả điều kiện. Với lần kiểm tra hằng ngày, bạn chỉ trả về những dòng cần xử lý rồi đặt thông báo khi có kết quả. Cả đội cần biết ai phụ trách và làm gì nếu ngày mai vẫn thấy những dòng ấy, vì thư lặp lại dễ khiến người nhận bỏ qua sự cố thật."),
    loi("Someone adds a faculty filter to the page and assumes it protects each faculty’s records. A viewer who can open the underlying question may still see the whole dataset. Test with an ordinary account and enforce the boundary at the data source or with verified access controls.",
    "Có người thêm bộ lọc khoa rồi nghĩ dữ liệu từng khoa đã được bảo vệ. Người xem có quyền mở câu hỏi gốc vẫn có thể thấy cả tập dữ liệu. Bạn thử bằng tài khoản thường và đặt giới hạn tại nguồn hoặc bằng cơ chế phân quyền đã kiểm chứng."),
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
    p("The join brings in a faculty for every room. The filtered count changes only the numerator, leaving the full count available for the division. Multiplying by 100 before rounding gives a percentage with two decimal places, and sorting it makes the first two rows easy to find.",
    "Phép nối lấy khoa của từng phòng. Phép đếm có bộ lọc chỉ thay đổi tử số, giữ tổng lượt để chia. Nhân với 100 trước khi làm tròn cho tỷ lệ hai chữ số thập phân, rồi sắp xếp để dễ tìm hai dòng đầu."),
    p("Biology and Computing cross the exercise threshold, while Physics has the largest absolute number of cancellations. A useful message names the two faculties and the period covered, then asks the coordinator to check whether cancelled slots were offered again. For a daily rule, agree on a closed day and a data cutoff before reusing that threshold.",
    "Biology và Computing vượt ngưỡng bài tập, còn Physics có nhiều lượt huỷ nhất. Tin nhắn nên ghi hai khoa cùng kỳ báo cáo rồi nhờ điều phối viên kiểm tra xem suất trống đã được mời lại chưa. Với luật hằng ngày, đội cần thống nhất ngày đã khép lại và giờ chốt dữ liệu trước khi dùng lại ngưỡng."),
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
