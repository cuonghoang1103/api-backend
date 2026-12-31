import { bai, p, h, soDo, loi, link, chay, mau } from './_chung.mjs';

export default bai({
  lead: ["A colleague asks how much LabFlow earned from completed bookings. You get a number in seconds, but your colleague gets a different one after copying the query. Before adding any services, you’ll build a lab where both of you can recreate the inputs, check the totals and work out exactly where a disagreement starts.",
      "Đồng nghiệp hỏi LabFlow thu được bao nhiêu tiền từ các lượt đặt phòng đã hoàn tất. Bạn tính ra ngay, nhưng người ấy chép nguyên câu SQL của bạn mà lại ra số khác. Trước khi dựng dịch vụ, bạn sẽ tạo một phòng lab để cả hai cùng sinh lại dữ liệu, kiểm tra tổng tiền và tìm đúng chỗ bắt đầu lệch."],
  noiDung: [
    h("How much of the stack do you need today?",
      "Hôm nay cần dựng đến đâu?"),
    p("Why start with DuckDB? If your colleague sends you four files, you can import the engine into Python and ask it to read those very files. You can both check the same booking without wondering whether one of you connected to a database that was updated overnight.",
      "Vì sao bắt đầu với DuckDB? Khi đồng nghiệp gửi bốn tệp, bạn nạp bộ máy này vào Python rồi hỏi ngay trên chính các tệp vừa nhận. Hai người có thể kiểm cùng một lượt đặt mà khỏi đoán xem có ai đang nối vào cơ sở dữ liệu vừa được cập nhật qua đêm không."),
    p("Budget about 4 GB of total RAM for the light route, with roughly 1 GB free for the lab. That’s a planning estimate for this small dataset, not a measured minimum. You can work through the entire course on this route by using local files, running transformations in Python or DuckDB and tracing the steps that would normally cross a network.",
      "Với mức nhẹ, bạn dự trù máy có khoảng 4 GB RAM tổng cộng, còn trống chừng 1 GB cho bài tập. Đây là mức ước lượng để học với bộ dữ liệu nhỏ này. Bạn có thể học hết khoá theo cách đó bằng tệp cục bộ, chạy biến đổi bằng Python hoặc DuckDB và lần theo các bước vốn diễn ra qua mạng."),
    p("If you have 16 GB of RAM, you can try the full lab with Docker Compose, which starts several cooperating services from one file. Allow roughly 8 GB for Docker and leave room for your editor and browser. If the laptop starts swapping memory to disk, stop the services and carry on with the same four files.",
      "Nếu máy có 16 GB RAM, bạn có thể thử mức đầy đủ với Docker Compose, công cụ khởi động nhiều dịch vụ từ một tệp cấu hình. Bạn dành khoảng 8 GB cho Docker và chừa chỗ cho trình soạn thảo cùng trình duyệt. Khi máy bắt đầu phải chuyển dữ liệu từ RAM xuống đĩa, bạn dừng dịch vụ rồi học tiếp với bốn tệp cũ."),
    soDo("A[Python generator] --> B[CSV files] --> C[DuckDB query] --> D[Checked totals]",
      "A[Python sinh dữ liệu] --> B[Tệp CSV] --> C[Truy vấn DuckDB] --> D[Đối chiếu tổng]"),
    h("A directory both of you can recreate",
      "Thư mục mà cả hai cùng dựng lại được"),
    p("Start with Python 3.12 or 3.13 in an empty directory called <code>labflow</code>. That choice matters later because the Dagster and Airflow versions used here don’t support Python 3.15. Save the generator as <code>labflow_seed.py</code> and run it from that directory, since it writes all four files wherever your terminal happens to be.",
      "Bạn tạo thư mục trống <code>labflow</code> rồi dùng Python 3.12 hoặc 3.13. Chọn bản ngay từ đầu sẽ đỡ vướng lúc cài Dagster và Airflow vì các bản dùng trong bài chưa hỗ trợ Python 3.15. Bạn lưu bộ sinh thành <code>labflow_seed.py</code> rồi chạy ngay trong thư mục đó, vì chương trình ghi cả bốn tệp vào nơi terminal đang đứng."),
    mau("python", `"""Sinh dữ liệu mẫu LabFlow: chạy lại lúc nào cũng ra đúng cùng một bộ. Chỉ dùng thư viện chuẩn."""
import csv, random
from datetime import datetime, timedelta

r = random.Random(2026)
pick = lambda n: int(r.random() * n)          # chỉ dùng random() để mọi bản Python cho cùng kết quả
START = datetime(2026, 9, 1)
FAC = ["Biology", "Chemistry", "Physics", "Computing"]

def save(name, head, rows):
    with open(name, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(head); w.writerows(rows)
    print(f"{name:14} {len(rows):>6} rows")

labs = [(i, f"Lab {i:02}", FAC[pick(4)], 10 + 5 * pick(5)) for i in range(1, 21)]
users = [(i, f"user{i:03}@example.com", FAC[pick(4)], "staff" if r.random() < .1 else "student") for i in range(1, 301)]
bookings, events = [], []
for i in range(1, 5001):
    made = START + timedelta(minutes=pick(91 * 1440))
    begin = made + timedelta(hours=1 + pick(240))
    x = r.random()
    status = "completed" if x < .72 else "cancelled" if x < .90 else "no_show" if x < .97 else "pending"
    minutes = 60 * (1 + pick(3))
    fee = minutes * 500 if status != "cancelled" else 0
    changed = made if status == "pending" else made + timedelta(minutes=5 + pick(2880))
    bookings.append((i, 1 + pick(20), 1 + pick(300), status, made, begin, minutes, fee, changed))
for i in range(1, 20001):
    x = r.random()
    kind = "view_lab" if x < .60 else "open_form" if x < .85 else "submit_booking"
    at = START + timedelta(seconds=pick(91 * 86400))
    late = 0 if r.random() < .95 else 60 * (1 + pick(360))      # 5% sự kiện tới muộn
    events.append((i, 1 + pick(300), 1 + pick(20), kind, at, at + timedelta(seconds=1 + late)))

save("labs.csv", ["lab_id", "name", "faculty", "seats"], labs)
save("users.csv", ["user_id", "email", "faculty", "role"], users)
save("bookings.csv", ["booking_id", "lab_id", "user_id", "status", "booked_at", "starts_at", "minutes", "fee_vnd", "updated_at"], bookings)
save("events.csv", ["event_id", "user_id", "lab_id", "event_name", "event_at", "received_at"], events)`),
    p("The generator starts its own random sequence with seed 2026. Each call to <code>pick(n)</code> scales the next random fraction into an integer from zero through n minus one. That makes the order of calls part of the dataset, so adding a random choice for an extra field can change thousands of later records.",
      "Bộ sinh khởi tạo dãy số ngẫu nhiên riêng với hạt giống 2026. Mỗi lần gọi <code>pick(n)</code>, nó đổi số thực tiếp theo thành số nguyên từ 0 đến n trừ 1. Thứ tự gọi vì thế cũng quyết định dữ liệu, nên thêm một lần chọn ngẫu nhiên cho cột mới có thể làm đổi hàng nghìn bản ghi phía sau."),
    p("How does the generator decide what to charge? After assigning identifiers to the 20 rooms and 300 users, it draws a status and a duration for each booking. At 500 đồng a minute, a three-hour booking costs 90,000 đồng unless it was cancelled, in which case the fee is zero. The separate event loop knows nothing about those bookings, so a submission can have no matching reservation.",
      "Bộ sinh tính phí thế nào? Sau khi cấp mã cho 20 phòng và 300 người, nó chọn trạng thái và thời lượng từng lượt đặt. Với giá 500 đồng mỗi phút, lượt ba giờ có phí 90.000 đồng, riêng lượt huỷ có phí bằng 0. Vòng lặp sinh sự kiện chạy độc lập nên có lần gửi biểu mẫu chẳng ứng với lượt đặt nào."),
    p("The final four calls to <code>save</code> write a header followed by rows in comma-separated values format, or CSV. The printed counts exclude the headers. Opening files in write mode replaces yesterday’s contents, so keep experiments in separate files.",
      "Bốn lần gọi <code>save</code> cuối cùng ghi dòng tên cột rồi tới các dòng dữ liệu ở dạng giá trị phân cách bằng dấu phẩy, gọi là CSV. Số dòng in ra đã bỏ dòng tiêu đề. Chế độ ghi thay thế nội dung cũ, nên bạn để các bản thử nghiệm ở tệp riêng."),
    h("Run the light lab",
      "Chạy mức nhẹ"),
    p("The first command creates a virtual environment, a directory that keeps this project’s Python packages together. The next line activates it in a Unix shell, so the install goes into that directory. If you’re on Windows, use a Unix shell such as one inside WSL for the examples that feed SQL through standard input.",
      "Lệnh đầu tạo môi trường ảo, tức thư mục chứa riêng các gói Python của dự án. Dòng tiếp theo kích hoạt nó trong shell kiểu Unix để gói được cài vào đúng chỗ. Nếu dùng Windows, bạn có thể dùng shell Unix trong WSL để chạy các ví dụ truyền SQL qua đầu vào chuẩn."),
    mau("bash", `python -m venv .venv
source .venv/bin/activate
python -m pip install duckdb
python labflow_seed.py`),
    p("If you already use uv, it can create the environment and install DuckDB too. The important check is that the interpreter running the examples can import <code>duckdb</code>. The generator itself only needs Python’s standard library, so it can run even if package installation is still pending.",
      "Nếu đã dùng uv, bạn cũng có thể tạo môi trường và cài DuckDB bằng công cụ đó. Điều cần kiểm là trình Python chạy ví dụ có nạp được <code>duckdb</code> hay không. Riêng bộ sinh chỉ cần thư viện chuẩn, nên bạn có thể chạy ngay cả khi gói còn đang chờ cài."),
    chay(`python labflow_seed.py`,
      `labs.csv           20 rows
users.csv         300 rows
bookings.csv     5000 rows
events.csv      20000 rows`, 'bash'),
    p("Save the following as <code>sql.py</code> next to the generator. After importing the CSV writer, the standard input module and DuckDB, the helper opens a fresh in-memory database. It reads everything you send it as SQL, runs the statements in order and writes the last result as CSV. The first output line names the columns so you can tell which total you’re reading.",
      "Bạn lưu đoạn sau thành <code>sql.py</code> cạnh bộ sinh. Sau khi nạp bộ ghi CSV, mô-đun đọc đầu vào chuẩn và DuckDB, chương trình mở cơ sở dữ liệu mới trong RAM. Nó đọc toàn bộ SQL bạn gửi, chạy các câu theo thứ tự rồi ghi kết quả cuối dưới dạng CSV. Dòng đầu của đầu ra ghi tên cột để bạn biết đang đọc tổng nào."),
    mau("python", `import csv
import sys
import duckdb

db = duckdb.connect()
result = db.execute(sys.stdin.read())
writer = csv.writer(sys.stdout)
writer.writerow(column[0] for column in result.description)
writer.writerows(result.fetchall())`),
    p("Between the two shell markers, ask for the status, a count of bookings and a sum of fees. The reader takes its rows from the booking file and the grouping starts a separate calculation for each status. Sorting by status makes it easy to compare the two runs line by line, especially when you want to find out which group accounts for a difference.",
      "Giữa hai dấu mốc của shell, bạn yêu cầu hiện trạng thái, số lượt đặt và tổng phí. Bộ đọc lấy dòng từ tệp đặt phòng, rồi phép gom nhóm tính riêng cho từng trạng thái. Nhờ sắp theo trạng thái, hai người có thể so từng dòng để tìm đúng nhóm làm lệch tổng."),
    chay(`python sql.py <<'SQL'
SELECT status, count(*) AS bookings, sum(fee_vnd) AS fees
FROM read_csv('bookings.csv')
GROUP BY status
ORDER BY status;
SQL`,
      `status,bookings,fees
cancelled,875,0
completed,3644,218010000
no_show,336,20220000
pending,145,8790000`, 'bash'),
    loi("A colleague sums the whole fee column because every row looks like a sale. The output shows why the number is too high for completed visits, since absences and pending bookings carry fees too. Agree on the status filter before comparing totals.",
      "Đồng nghiệp cộng cả cột phí vì thấy dòng nào cũng giống một giao dịch bán hàng. Kết quả cho thấy vì sao tổng ấy cao hơn phí lượt hoàn tất, bởi lượt vắng và lượt đang chờ cũng có phí. Hai người cần thống nhất điều kiện lọc trạng thái trước khi so tổng."),
    p("If the two reports still disagree, look at the headers and the seed before editing the SQL. The generator can run with Python alone, but the query needs DuckDB in the active environment. If you used uv to create that environment, check that the terminal is using its interpreter.",
      "Nếu hai báo cáo vẫn lệch, bạn xem lại tên cột và hạt giống trước khi sửa SQL. Bộ sinh chỉ cần Python, nhưng truy vấn cần DuckDB trong môi trường đang dùng. Nếu tạo môi trường bằng uv, bạn kiểm xem terminal đã dùng đúng trình Python của môi trường ấy chưa."),
    h("When the question involves more than one process",
      "Khi cần nhiều tiến trình cùng làm việc"),
    p("Suppose the manager now wants to open the report in a browser while customers keep booking rooms. In the full lab, PostgreSQL accepts bookings and ClickHouse answers questions about many bookings at once. Metabase gives the manager a place to save questions and view answers, and Compose gives the three services a network where each can find the others by name.",
      "Giả sử quản lý muốn mở báo cáo trên trình duyệt trong lúc khách vẫn đặt phòng. Ở mức đầy đủ, PostgreSQL nhận lượt đặt còn ClickHouse trả lời câu hỏi về nhiều lượt cùng lúc. Metabase cho quản lý nơi lưu câu hỏi và xem kết quả, còn Compose tạo mạng chung để ba dịch vụ tìm nhau qua tên."),
    p("Save this as <code>compose.yaml</code> for an isolated lab with synthetic data. Docker images package each service, and named volumes keep its files between restarts. The password is a disposable local example, and all three ports listen only on your own machine.",
      "Bạn lưu đoạn này thành <code>compose.yaml</code> cho phòng lab riêng chỉ chứa dữ liệu giả. Mỗi image Docker đóng gói một dịch vụ, còn volume có tên giữ tệp qua các lần khởi động lại. Mật khẩu chỉ dùng cho ví dụ cục bộ và cả ba cổng chỉ nghe trên máy bạn."),
    p("Why set a memory limit on each service? A large ClickHouse query could otherwise crowd out the browser you need to inspect its result. The limits below are starting budgets for the small lab, so if a query hits the ceiling, try a smaller input or tune the cache before raising it.",
      "Vì sao đặt trần RAM cho từng dịch vụ? Một truy vấn ClickHouse lớn có thể chiếm hết bộ nhớ của cả trình duyệt bạn đang dùng để xem kết quả. Các mức dưới đây dành cho lab nhỏ, nên nếu truy vấn chạm trần, bạn thử thu nhỏ đầu vào hoặc chỉnh bộ nhớ đệm trước khi tăng giới hạn."),
    mau("yaml", `services:
  postgres:
    image: postgres:16
    mem_limit: 1g
    ports:
      - "127.0.0.1:5432:5432"
    environment:
      POSTGRES_DB: labflow
      POSTGRES_USER: lab
      POSTGRES_PASSWORD: lab-only
    volumes:
      - pg:/var/lib/postgresql/data
  clickhouse:
    image: clickhouse/clickhouse-server:26.8
    mem_limit: 4g
    ports:
      - "127.0.0.1:8123:8123"
    environment:
      CLICKHOUSE_USER: lab
      CLICKHOUSE_PASSWORD: lab-only
    volumes:
      - ch:/var/lib/clickhouse
  metabase:
    image: metabase/metabase:v0.66.4
    mem_limit: 2g
    ports:
      - "127.0.0.1:3000:3000"
    environment:
      MB_DB_FILE: /data/metabase.db
    volumes:
      - mb:/data

volumes:
  pg:
  ch:
  mb:`),
    p("Read each service from the image down to its volume. PostgreSQL creates the lab database and user on first startup, then keeps its data in <code>pg</code>. ClickHouse uses its own login and stores its tables in <code>ch</code>, while Metabase keeps saved questions in the file under <code>mb</code>.",
      "Bạn đọc cấu hình từng dịch vụ từ image xuống volume. Lần đầu khởi động, PostgreSQL tạo cơ sở dữ liệu và tài khoản cho lab rồi lưu dữ liệu vào <code>pg</code>. ClickHouse dùng tài khoản riêng và giữ bảng trong <code>ch</code>, còn Metabase lưu câu hỏi vào tệp bên trong <code>mb</code>."),
    p("From Python on your laptop, connect to PostgreSQL at <code>127.0.0.1:5432</code> or use the ClickHouse HTTP port at <code>127.0.0.1:8123</code>. Inside Metabase, use <code>postgres</code> as the host because localhost there points back to Metabase itself. For the file exercises a directory plays the part of a bucket, with each relative path acting as an object key.",
      "Từ Python trên laptop, bạn nối PostgreSQL qua <code>127.0.0.1:5432</code> hoặc dùng cổng HTTP của ClickHouse ở <code>127.0.0.1:8123</code>. Trong Metabase, bạn điền tên máy chủ là <code>postgres</code> vì localhost ở đó trỏ về chính Metabase. Khi thực hành với tệp, bạn dùng thư mục làm thùng chứa và đường dẫn tương đối làm khoá của từng đối tượng."),
    p("These optional installation and Compose commands are for reading only and were not run here. The first line installs the DuckDB adapter for dbt and the Dagster scheduler in your active environment. If you choose Airflow instead, the next two commands create a separate Python 3.13 environment and use the constraints for that exact combination of Python and Airflow to select compatible dependencies.",
      "Các lệnh cài đặt và Compose dưới đây thuộc phần đọc hiểu, chưa chạy. Dòng đầu cài bộ kết nối DuckDB cho dbt cùng công cụ điều phối Dagster vào môi trường đang dùng. Nếu chọn Airflow, hai lệnh tiếp theo tạo môi trường Python 3.13 riêng rồi dùng tệp ràng buộc ứng với đúng cặp phiên bản Python và Airflow để chọn các gói tương thích."),
    mau("bash", `python -m pip install dbt-duckdb dagster
python3.13 -m venv .airflow
.airflow/bin/python -m pip install "apache-airflow==3.4.1" \\
  --constraint "https://raw.githubusercontent.com/apache/airflow/constraints-3.4.1/constraints-3.13.txt"
docker compose up -d
docker compose ps`),
    p("The last two commands start the services in the background and show their status. Once Metabase is ready, open <code>http://127.0.0.1:3000</code> and expect an empty dashboard until you load the CSV files and connect a database. The Compose file lacks Kafka, Kafka Connect and logical logging for PostgreSQL, so the server setup in lesson 3.3 is for reading only. When you finish, <code>docker compose down</code> stops the services while keeping the named volumes.",
      "Hai lệnh cuối khởi động dịch vụ dưới nền rồi hiện trạng thái. Khi Metabase sẵn sàng, bạn mở <code>http://127.0.0.1:3000</code> và sẽ thấy bảng điều khiển trống cho đến khi nạp CSV và kết nối cơ sở dữ liệu. Tệp Compose thiếu Kafka, Kafka Connect và cấu hình ghi nhật ký logic cho PostgreSQL, nên phần máy chủ ở bài 3.3 chỉ để đọc hiểu. Học xong, bạn dùng <code>docker compose down</code> để dừng dịch vụ mà vẫn giữ các volume có tên."),
  ],
  may: true, phut: 35,
  viec: [
    ["Run the generator twice and compare the four counts. Inspect the headers to find the two clocks on every event.",
      "Chạy bộ sinh hai lần rồi so bốn số dòng. Đọc tên cột để tìm hai mốc giờ của từng sự kiện."],
    ["Count events that arrived strictly more than five minutes after they happened. Check that the denominator includes every event.",
      "Đếm sự kiện đến muộn hơn năm phút tính từ lúc xảy ra. Kiểm tra mẫu số có đủ mọi sự kiện."],
    ["Rank departments by completed revenue using the room’s department. Run the report twice and check its sum against the completed row above.",
      "Xếp hạng các khoa theo doanh thu hoàn tất, lấy khoa của phòng. Chạy báo cáo hai lần rồi đối chiếu tổng với dòng completed ở trên."],
  ],
  giai: [
    chay(`python sql.py <<'SQL'
SELECT count(*) AS events,
       count(*) FILTER (WHERE received_at > event_at + INTERVAL 5 MINUTE) AS late
FROM read_csv('events.csv');
SQL`,
      `events,late
20000,979`, 'bash'),
    p("The comparison adds five minutes to the time of the action and asks whether receipt came after that boundary. The filter applies only to the second count, so you can see both the 979 late events and the full population of 20,000.",
      "Phép so sánh cộng năm phút vào lúc thao tác rồi xét giờ nhận có vượt mốc đó hay không. Bộ lọc chỉ áp dụng cho phép đếm thứ hai, nên bạn thấy cả 979 sự kiện muộn lẫn tổng số 20.000 sự kiện."),
    chay(`python sql.py <<'SQL'
SELECT l.faculty, count(*) AS visits, sum(b.fee_vnd) AS revenue
FROM read_csv('bookings.csv') b
JOIN read_csv('labs.csv') l USING (lab_id)
WHERE b.status = 'completed'
GROUP BY l.faculty
ORDER BY revenue DESC, l.faculty;
SQL`,
      `faculty,visits,revenue
Physics,1282,77370000
Biology,910,54180000
Computing,872,51960000
Chemistry,580,34500000`, 'bash'),
    p("The join looks up the room once for each booking. Physics leads with 77,370,000 đồng and the four rows add up to 218,010,000. Joining to users instead would answer a different question about who paid.",
      "Phép nối tìm phòng tương ứng cho từng lượt đặt. Physics dẫn đầu với 77.370.000 đồng và bốn dòng cộng lại được 218.010.000 đồng. Nếu nối sang người dùng, bạn sẽ trả lời câu hỏi khác về bên trả tiền."),
  ],
  tuKiem: [
    [["Why keep the seed fixed?",
      "Vì sao giữ nguyên hạt giống?"],
     ["It lets two readers generate the same inputs. A change in a report can then be investigated against a known dataset.",
      "Nhờ vậy hai người tạo được cùng đầu vào. Khi báo cáo thay đổi, họ có thể kiểm tra trên bộ dữ liệu đã biết."]],
    [["Does a table created in one invocation of sql.py survive the next?",
      "Bảng tạo trong một lần gọi sql.py có còn ở lần sau không?"],
     ["Each invocation opens its own in-memory database. Save the data to a file if you want another process to see it.",
      "Mỗi lần gọi mở một cơ sở dữ liệu riêng trong RAM. Bạn cần lưu dữ liệu ra tệp để tiến trình khác đọc được."]],
    [["Why can a pending booking have a fee?",
      "Vì sao lượt đang chờ vẫn có phí?"],
     ["The generator calculates a price from duration before the booking is completed. Revenue depends on the status as well as the price.",
      "Bộ sinh tính giá theo thời lượng trước khi lượt đặt hoàn tất. Muốn tính doanh thu, bạn phải xét cả giá lẫn trạng thái."]],
    [["Why is localhost a bad database host inside Metabase?",
      "Vì sao dùng localhost làm máy chủ cơ sở dữ liệu trong Metabase dễ sai?"],
     ["It points back to the container making the connection. The Compose service name directs the request to the database container.",
      "Nó trỏ về container đang mở kết nối. Tên dịch vụ Compose dẫn yêu cầu tới container cơ sở dữ liệu."]],
  ],
  phongVan: [
    [["How would you reproduce a colleague’s report?",
      "Bạn tái hiện báo cáo của đồng nghiệp thế nào?"],
     ["“I’d ask for the input version and the exact SQL first. Then I’d compare the row counts and the totals by status before looking at the final ranking.”",
      "“Em xin phiên bản đầu vào và câu SQL chính xác trước. Sau đó em so số dòng và tổng tiền theo trạng thái rồi mới xem bảng xếp hạng cuối cùng.”"]],
    [["What would you run on a small laptop?",
      "Bạn sẽ chạy gì trên laptop ít RAM?"],
     ["“I’d start with DuckDB and the four files. If a bug depends on service startup or networking, I’d reproduce just that part in containers.”",
      "“Em bắt đầu với DuckDB và bốn tệp. Nếu lỗi liên quan đến lúc khởi động dịch vụ hay mạng, em mới dựng riêng phần đó bằng container.”"]],
  ],
  tiep: link("data-engineering", "dataeng-0-2-khong-bao-cao-tren-prod", "0.2 — Why not just query production PostgreSQL?", "0.2 — Vì sao không truy vấn thẳng PostgreSQL production?"),
  lien: [
    link("python", "py-6-1-uv", "Virtual environments and uv", "Môi trường ảo và uv"),
    link("privacy-data-law", "pdl-5-3-bi-danh", "Pseudonymisation and anonymisation", "Bí danh hoá và ẩn danh hoá"),
  ],
});
