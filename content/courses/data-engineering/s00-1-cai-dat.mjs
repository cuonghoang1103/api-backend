import { bai, p, h, soDo, loi, link, chay, mau } from './_chung.mjs';

export default bai({
  lead: ["A colleague asks how much LabFlow earned from completed bookings. You get a number in seconds, but your colleague gets a different one after copying the query. Before adding any services, you’ll build a lab where both of you can recreate the inputs, check the totals and work out exactly where a disagreement starts.",
      "Đồng nghiệp hỏi LabFlow thu được bao nhiêu tiền từ các lượt đặt phòng đã hoàn tất. Bạn tính ra ngay, nhưng người ấy chép nguyên câu SQL của bạn mà lại ra số khác. Trước khi dựng dịch vụ, bạn sẽ tạo một phòng lab để cả hai cùng sinh lại dữ liệu, kiểm tra tổng tiền và tìm đúng chỗ bắt đầu lệch."],
  noiDung: [
    h("How much of the stack do you need today?",
      "Hôm nay cần dựng đến đâu?"),
    p("For the first question you need a way to run SQL over a few files. DuckDB is a database engine you can import into a Python process. It reads files on your laptop and returns the answer to that same process, so there’s no server to start or account to create.",
      "Để trả lời câu đầu tiên, bạn chỉ cần chạy SQL trên vài tệp. DuckDB là bộ máy cơ sở dữ liệu mà bạn có thể nạp vào một tiến trình Python. Nó đọc tệp ngay trên laptop rồi trả kết quả cho tiến trình đó, nên bạn khỏi phải khởi động máy chủ hay tạo tài khoản."),
    p("Budget about 4 GB of total RAM for the light route, with roughly 1 GB free for the lab. That’s a planning estimate for this small dataset, not a measured minimum. You can work through the entire course on this route by using local files, running transformations in Python or DuckDB and tracing the steps that would normally cross a network.",
      "Với mức nhẹ, bạn dự trù máy có khoảng 4 GB RAM tổng cộng, còn trống chừng 1 GB cho bài tập. Đây là mức ước lượng để học với bộ dữ liệu nhỏ này. Bạn có thể học hết khoá theo cách đó bằng tệp cục bộ, chạy biến đổi bằng Python hoặc DuckDB và lần theo các bước vốn diễn ra qua mạng."),
    p("If you have 16 GB of RAM, you can try the full lab with Docker Compose, which starts several cooperating services from one file. Allow roughly 8 GB for Docker and leave room for your editor and browser. If the laptop starts swapping memory to disk, stop the services and carry on with the same four files.",
      "Nếu máy có 16 GB RAM, bạn có thể thử mức đầy đủ với Docker Compose, công cụ khởi động nhiều dịch vụ từ một tệp cấu hình. Bạn dành khoảng 8 GB cho Docker và chừa chỗ cho trình soạn thảo cùng trình duyệt. Khi máy bắt đầu phải chuyển dữ liệu từ RAM xuống đĩa, bạn dừng dịch vụ rồi học tiếp với bốn tệp cũ."),
    soDo("A[Python generator] --> B[CSV files] --> C[DuckDB query] --> D[Checked totals]",
      "A[Python sinh dữ liệu] --> B[Tệp CSV] --> C[Truy vấn DuckDB] --> D[Đối chiếu tổng]"),
    h("A directory both of you can recreate",
      "Thư mục mà cả hai cùng dựng lại được"),
    p("Start in an empty directory called <code>labflow</code> with a recent Python 3 installation. Save the generator below as <code>labflow_seed.py</code> and keep the terminal in this directory throughout the lab. Its output paths are relative to the working directory, so running it from elsewhere creates a second set of files there.",
      "Bạn tạo thư mục trống <code>labflow</code> trên máy có Python 3 bản gần đây. Bạn lưu đoạn sinh dữ liệu dưới đây thành <code>labflow_seed.py</code> rồi giữ terminal ở thư mục này trong suốt buổi lab. Đường dẫn đầu ra tính từ thư mục đang đứng, nên chạy ở chỗ khác sẽ tạo thêm một bộ tệp bên đó."),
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
    p("The first two lists give each room and user an identifier. The booking loop chooses a room and a user by those identifiers, sets a status and calculates an integer fee in đồng from the duration. The event loop runs separately, so a form submission in the event file need not have a matching booking.",
      "Hai danh sách đầu cấp mã cho từng phòng và từng người dùng. Vòng lặp đặt phòng chọn phòng và người qua các mã ấy, gán trạng thái rồi tính phí bằng số nguyên đồng theo thời lượng. Vòng lặp sự kiện chạy riêng, nên một lần gửi biểu mẫu trong tệp sự kiện có thể chẳng có lượt đặt tương ứng."),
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
    p("Save the next file as <code>sql.py</code> next to the generator. It opens a fresh in-memory database, reads the SQL you send it and executes the statements in order. The CSV writer prints the column names from the last result and then the rows, so the output fits in a terminal without a separate database client.",
      "Bạn lưu đoạn tiếp theo thành <code>sql.py</code> cạnh bộ sinh. Nó mở một cơ sở dữ liệu mới trong RAM, đọc SQL bạn gửi rồi thực thi các câu theo thứ tự. Bộ ghi CSV in tên cột của kết quả cuối cùng rồi in từng dòng, nhờ vậy bạn xem được kết quả trong terminal mà không cần thêm ứng dụng khách."),
    mau("python", `import csv
import sys
import duckdb

db = duckdb.connect()
result = db.execute(sys.stdin.read())
writer = csv.writer(sys.stdout)
writer.writerow(column[0] for column in result.description)
writer.writerows(result.fetchall())`),
    p("The two lines containing <code>SQL</code> tell the shell where the input begins and ends. DuckDB reads the booking file, groups matching statuses and counts each group. The final sort puts the groups in a predictable order even when the engine processes different chunks in parallel.",
      "Hai dòng có chữ <code>SQL</code> báo cho shell biết phần đầu vào bắt đầu và kết thúc ở đâu. DuckDB đọc tệp đặt phòng, gom các dòng cùng trạng thái rồi đếm từng nhóm. Dòng sắp xếp cuối giữ thứ tự nhóm ổn định kể cả khi bộ máy xử lý nhiều phần dữ liệu song song."),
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
    loi("The first report adds the whole fee column because every row looks like a sale. Pending bookings and absences carry fees too, so the result overstates completed revenue. Agree on the status filter before comparing totals.",
      "Báo cáo đầu tiên cộng cả cột phí vì nhìn dòng nào cũng giống một giao dịch bán hàng. Lượt đang chờ và lượt vắng mặt cũng có phí, nên tổng cao hơn doanh thu đã hoàn tất. Hai người cần thống nhất điều kiện lọc trạng thái trước khi so số."),
    p("The generator and the query are separate commands. If you get four correct counts but the query still fails, check that the file is named <code>sql.py</code> and that the interpreter sees DuckDB. If the query runs but the totals differ, compare the source headers and the seed before editing the SQL.",
      "Bộ sinh và truy vấn là hai lệnh riêng. Nếu bốn số đếm đúng mà truy vấn vẫn lỗi, bạn kiểm tên tệp <code>sql.py</code> và xem Python có nhận DuckDB không. Nếu truy vấn chạy nhưng tổng lệch, bạn so tên cột nguồn và hạt giống trước khi sửa SQL."),
    h("When the question involves more than one process",
      "Khi cần nhiều tiến trình cùng làm việc"),
    p("The full lab gives PostgreSQL the job of accepting bookings and ClickHouse the job of answering questions over many bookings at once. Metabase is a browser interface for saving questions and displaying their answers. Compose gives these services a shared network where each can find the others by service name.",
      "Ở mức đầy đủ, PostgreSQL nhận lượt đặt phòng còn ClickHouse trả lời câu hỏi cần xem nhiều lượt cùng lúc. Metabase cho bạn lưu câu hỏi và hiển thị kết quả trên trình duyệt. Compose tạo mạng chung để các dịch vụ tìm nhau qua tên khai trong tệp."),
    p("Save this as <code>compose.yaml</code> for an isolated lab with synthetic data. Docker images package each service, and named volumes keep its files between restarts. The password is a disposable local example, and only the browser port is published, on the loopback address of your own machine.",
      "Bạn lưu đoạn này thành <code>compose.yaml</code> cho phòng lab riêng chỉ chứa dữ liệu giả. Mỗi image Docker đóng gói một dịch vụ, còn volume có tên giữ tệp qua các lần khởi động lại. Mật khẩu chỉ dùng cho ví dụ cục bộ và chỉ cổng giao diện web được mở trên địa chỉ vòng lặp của máy bạn."),
    mau("yaml", `services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_DB: labflow
      POSTGRES_USER: lab
      POSTGRES_PASSWORD: lab-only
    volumes:
      - pg:/var/lib/postgresql/data
  clickhouse:
    image: clickhouse/clickhouse-server:26.8
    environment:
      CLICKHOUSE_USER: lab
      CLICKHOUSE_PASSWORD: lab-only
    volumes:
      - ch:/var/lib/clickhouse
  metabase:
    image: metabase/metabase:latest
    ports:
      - "127.0.0.1:3000:3000"
    environment:
      MB_DB_FILE: /data/metabase.db
    volumes:
      - mb:/data
  minio:
    profiles: ["objects"]
    image: minio/minio
    command: server /data
    volumes:
      - objects:/data
volumes:
  pg:
  ch:
  mb:
  objects:`),
    p("The PostgreSQL settings create a database and user on first initialization. The ClickHouse settings give the lab its own login, and the Metabase file stores saved questions separately from the data they query. From inside Metabase, use <code>postgres</code> as the database host because localhost there refers to the Metabase container itself.",
      "Các thiết lập PostgreSQL tạo cơ sở dữ liệu và người dùng khi khởi tạo lần đầu. ClickHouse có tài khoản riêng cho lab, còn tệp của Metabase lưu câu hỏi tách khỏi dữ liệu mà câu hỏi truy vấn. Từ trong Metabase, bạn dùng <code>postgres</code> làm tên máy chủ vì localhost ở đó chỉ chính container Metabase."),
    p("The optional MinIO service imitates the object storage interface you’ll meet with R2, where a file is addressed by a bucket and a key. Its profile keeps it out of a normal startup. For the first file exercises, a directory on disk plays the part of a bucket and the relative path plays the part of a key.",
      "Dịch vụ MinIO tuỳ chọn mô phỏng giao diện kho đối tượng như R2, nơi bạn tìm tệp bằng tên thùng chứa và khoá. Nhờ cấu hình profile, nó chỉ chạy khi bạn yêu cầu. Với các bài tập tệp đầu tiên, thư mục trên đĩa đóng vai thùng chứa còn đường dẫn tương đối đóng vai khoá."),
    p("The optional installation and Compose commands below are for reading only and were not run here. The dbt adapter lets you define tables through SQL files, while Dagster and Airflow coordinate jobs that depend on one another. Choose one coordinator when you reach scheduling and give Airflow its own environment to keep its dependencies separate.",
      "Các lệnh cài đặt và Compose tuỳ chọn dưới đây thuộc phần đọc hiểu, chưa chạy. Bộ kết nối dbt cho phép bạn định nghĩa bảng bằng tệp SQL, còn Dagster và Airflow điều phối các công việc phụ thuộc nhau. Đến phần lập lịch, bạn chọn một công cụ điều phối và dành môi trường riêng cho Airflow để tách các gói phụ thuộc."),
    mau("bash", `python -m pip install dbt-duckdb dagster
python -m venv .airflow
.airflow/bin/python -m pip install apache-airflow
docker compose up -d
docker compose ps`),
    mau("bash", `docker compose --profile objects up -d minio`),
    p("A running container tells you that a process started. It takes another step to load the CSV files and another to connect a reporting tool, so a blank dashboard on the first visit is expected. Stop the lab with <code>docker compose down</code> when you finish and keep the volumes for next time.",
      "Container đang chạy cho biết tiến trình đã khởi động. Bạn còn phải nạp tệp CSV rồi kết nối công cụ báo cáo, nên lần đầu mở lên thấy bảng điều khiển trống là bình thường. Khi học xong, bạn dùng <code>docker compose down</code> để dừng lab và giữ lại các volume cho lần sau."),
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
