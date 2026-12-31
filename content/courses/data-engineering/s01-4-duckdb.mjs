import { bai, p, h, soDo, loi, link, chay, mau } from './_chung.mjs';

const lab = link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1");

export default bai({
  lead: ["A manager asks for the same room ranking tomorrow and wants to open it on a different laptop. You already have a query, but the temporary tables vanished when the terminal closed. You’ll keep one result in a local database, export another as a portable file and decide when either choice is enough for a real team.",
      "Quản lý muốn xem lại bảng xếp hạng phòng vào ngày mai trên laptop khác. Bạn đã có truy vấn nhưng các bảng tạm biến mất khi đóng terminal. Bạn sẽ giữ một kết quả trong cơ sở dữ liệu cục bộ, xuất kết quả khác thành tệp mang đi được rồi quyết định khi nào mỗi cách đủ dùng cho cả đội."],
  noiDung: [
    h("What survives the end of a Python process?",
      "Sau khi Python kết thúc thì còn lại gì?"),
    p("DuckDB runs inside the application that imports it. This arrangement is called an embedded database, because the application calls the engine directly inside its own process. For the booking report that means you can put the query next to the Python code that prepares the result and run both from a single terminal.",
      "DuckDB chạy ngay trong ứng dụng nạp nó. Cách tổ chức ấy gọi là cơ sở dữ liệu nhúng (embedded database) vì ứng dụng gọi bộ máy trực tiếp trong tiến trình của mình. Với báo cáo đặt phòng, bạn có thể đặt truy vấn cạnh mã Python xử lý kết quả rồi chạy cả hai từ một terminal."),
    p("Keep the working directory fixed and activate the Python environment you used for " + lab[0] + ".",
      "Bạn giữ nguyên thư mục làm việc rồi kích hoạt môi trường Python đã dùng với " + lab[1] + "."),
    p("The helper from the first lesson uses an in-memory connection. That’s handy for a one-off calculation because a second run starts clean. If you give the connection a filename instead, DuckDB can store tables and their definitions on disk and reopen them later.",
      "Tệp hỗ trợ ở bài đầu dùng kết nối trong bộ nhớ. Cách ấy tiện khi tính một lần vì lần thứ hai bắt đầu từ đầu. Nếu bạn truyền tên tệp cho kết nối, DuckDB có thể lưu bảng và định nghĩa trên đĩa rồi mở lại sau."),
    soDo("A[CSV source] --> B[Named view] --> C[Stored visits table] --> D[Read only report]",
      "A[Nguồn CSV] --> B[Khung nhìn có tên] --> C[Bảng lượt đã lưu] --> D[Báo cáo chỉ đọc]"),
    h("Two names with different lifetimes",
      "Hai cái tên có vòng đời khác nhau"),
    p("A view gives a saved query a name. In the next example the view points to the booking CSV, so querying it later still requires the source file. A table made from the view stores the selected records themselves, which lets another process read those records even when the original CSV is elsewhere.",
      "Khung nhìn (view) đặt tên cho một truy vấn đã lưu. Trong ví dụ sau, khung nhìn trỏ tới CSV đặt phòng nên truy vấn nó lần sau vẫn cần tệp nguồn. Bảng tạo từ khung nhìn lưu chính các bản ghi được chọn, nhờ vậy tiến trình khác đọc được dù CSV gốc đã nằm nơi khác."),
    chay(`python - <<'PY'
import duckdb
with duckdb.connect('labflow.duckdb') as db:
    db.execute("CREATE OR REPLACE VIEW bookings AS FROM read_csv('bookings.csv')")
    db.execute("""CREATE OR REPLACE TABLE visits AS
                  SELECT booking_id, lab_id, minutes, fee_vnd
                  FROM bookings WHERE status = 'completed'""")
    print(db.execute("SELECT count(*), sum(fee_vnd) FROM visits").fetchone())
PY`,
      `(3644, 218010000)`, 'bash'),
    p("The first line imports the engine and the context manager closes the connection when the block ends. The view names the external source, and the table keeps four fields for completed bookings. The last line fetches one row from the aggregate and prints it as a Python tuple.",
      "Dòng đầu nạp bộ máy, còn khối quản lý ngữ cảnh đóng kết nối khi kết thúc. Khung nhìn đặt tên cho nguồn bên ngoài, còn bảng giữ bốn trường của lượt hoàn tất. Dòng cuối lấy một dòng từ phép tổng hợp rồi in ra dưới dạng bộ giá trị Python."),
    p("The replacement statements make this a deliberate rebuild each time you run it. In a shared project you would first build a candidate table and check it before replacing the published one. That way a truncated source file can fail a check while readers still have yesterday’s good data.",
      "Các câu lệnh thay thế khiến mỗi lần chạy đều chủ động dựng lại dữ liệu. Trong dự án dùng chung, bạn sẽ dựng bảng ứng viên rồi kiểm tra trước khi thay bảng đã công bố. Nhờ vậy tệp nguồn bị cắt cụt có thể trượt phép kiểm trong khi người đọc vẫn có dữ liệu tốt hôm qua."),
    p("The next command starts a second Python process. It opens the same file in read-only mode, so this report can’t accidentally rewrite the table. The query groups the stored visits by room and orders the totals by revenue, using the room identifier to settle ties.",
      "Lệnh tiếp theo khởi động tiến trình Python thứ hai. Nó mở cùng tệp ở chế độ chỉ đọc nên báo cáo này không thể vô tình ghi lại bảng. Truy vấn gom các lượt đã lưu theo phòng rồi sắp tổng theo doanh thu, dùng mã phòng để phân định khi bằng nhau."),
    chay(`python - <<'PY'
import duckdb
with duckdb.connect('labflow.duckdb', read_only=True) as db:
    print(db.execute("""SELECT lab_id, count(*) AS n, sum(fee_vnd) AS fees
                        FROM visits GROUP BY lab_id
                        ORDER BY fees DESC, lab_id LIMIT 3""").fetchall())
PY`,
      `[(15, 201, 12240000), (5, 199, 11880000), (9, 190, 11850000)]`, 'bash'),
    p("The first tuple says room 15 earned 12,240,000 đồng across 201 visits. The list contains three tuples because the query asks for three rooms and Python fetches all returned rows. For a much larger report, retrieving everything into a Python list can exhaust memory even when the SQL engine manages the scan comfortably.",
      "Bộ đầu tiên cho biết phòng 15 thu 12.240.000 đồng qua 201 lượt. Danh sách có ba bộ vì truy vấn yêu cầu ba phòng và Python lấy hết các dòng trả về. Với báo cáo lớn hơn nhiều, lấy tất cả vào danh sách Python có thể làm cạn RAM ngay cả khi bộ máy SQL xử lý lượt quét nhẹ nhàng."),
    loi("Someone edits a price in the CSV and refreshes the report, expecting the stored table to change. The view reads the new price, but the table still holds the value from the previous build. Record the build time and decide explicitly when to rebuild.",
      "Có người sửa giá trong CSV rồi làm mới báo cáo vì nghĩ bảng đã lưu sẽ đổi. Khung nhìn đọc giá mới nhưng bảng vẫn giữ giá từ lần dựng trước. Bạn ghi giờ dựng và quyết định rõ lúc nào cần dựng lại."),
    h("What if the file lives elsewhere?",
      "Nếu tệp nằm ở nơi khác thì sao?"),
    p("For the other laptop, a Parquet export can carry just the fields needed for the report. The recipient can query it with DuckDB or another compatible reader and leave the local database behind. This is particularly useful when the database contains contact details that the recipient has no reason to see.",
      "Với laptop kia, bản xuất Parquet có thể chỉ mang các trường cần cho báo cáo. Người nhận dùng DuckDB hoặc bộ đọc tương thích khác để truy vấn mà khỏi mang theo cơ sở dữ liệu cục bộ. Điều này đặc biệt hữu ích khi cơ sở dữ liệu chứa thông tin liên hệ mà người nhận không cần xem."),
    p("An object store keeps files under keys in a bucket. Services that support the S3 interface, including R2, let a client request a range of bytes from an object. A Parquet reader can use those requests to fetch metadata first and then the relevant column chunks, saving a full download when the query needs little data.",
      "Kho đối tượng lưu tệp dưới các khoá trong một thùng chứa. Dịch vụ hỗ trợ giao diện S3 như R2 cho phép ứng dụng khách yêu cầu một khoảng byte của đối tượng. Bộ đọc Parquet có thể lấy siêu dữ liệu trước rồi lấy các phần cột liên quan, tiết kiệm việc tải cả tệp khi truy vấn chỉ cần ít dữ liệu."),
    p("The following remote example is for reading only and was not run here. The URI identifies a sample bucket and key, and DuckDB needs an object storage extension such as <code>httpfs</code> plus the appropriate endpoint and access configuration. For R2, use the endpoint for your own account and let the runtime supply access credentials outside the query.",
      "Ví dụ từ xa sau đây thuộc phần đọc hiểu, chưa chạy. URI chỉ thùng chứa và khoá minh hoạ, còn DuckDB cần phần mở rộng truy cập kho như <code>httpfs</code> cùng cấu hình điểm kết nối và quyền phù hợp. Với R2, bạn dùng điểm kết nối của tài khoản mình và để môi trường chạy cấp thông tin truy cập bên ngoài truy vấn."),
    mau("SQL", `SELECT count(*) AS visits
FROM read_parquet('s3://labflow-demo/visits.parquet');`),
    p("Every remote request has a round trip. A folder of thousands of tiny files may therefore take longer to query than a few larger files containing the same records. Before adding a separate warehouse, check whether combining small files and narrowing the query would solve the actual problem.",
      "Mỗi yêu cầu từ xa mất một lượt đi về. Vì thế thư mục có hàng nghìn tệp nhỏ có thể mất nhiều thời gian truy vấn hơn vài tệp lớn chứa cùng bản ghi. Trước khi thêm kho dữ liệu riêng, bạn xem gộp tệp nhỏ và thu hẹp truy vấn có giải quyết được vấn đề thực tế không."),
    h("When does a team outgrow the laptop?",
      "Khi nào cả đội cần hơn một laptop?"),
    p("A weekly report with one publisher and a handful of readers can work well as a checked export. If different teams need concurrent writes, central access rules and a shared history of scheduled runs, a managed database service starts to earn its place. A local file by itself leaves those responsibilities with the people copying it.",
      "Báo cáo tuần có một người công bố và vài người đọc có thể hoạt động tốt dưới dạng tệp xuất đã kiểm. Khi nhiều đội cần ghi đồng thời, phân quyền tập trung và lịch sử chung của các lần chạy định kỳ, dịch vụ cơ sở dữ liệu bắt đầu có ích. Nếu chỉ dùng tệp cục bộ, người chép tệp phải tự lo các việc ấy."),
    p("Imagine two people opening the same database file from a shared drive. One wants to refresh the visits while the other is still reading them. With the ordinary embedded setup, plan for one writing process or multiple read-only processes, and publish a finished export for readers who need to work independently.",
      "Bạn hình dung hai người mở cùng tệp cơ sở dữ liệu từ ổ dùng chung. Một người muốn làm mới bảng lượt đặt trong khi người kia đang đọc. Với cách nhúng thông thường, bạn bố trí một tiến trình ghi hoặc nhiều tiến trình chỉ đọc rồi công bố bản xuất hoàn chỉnh cho người cần làm việc độc lập."),
    p("The name of the export matters too. If Monday and Tuesday both use the same filename, someone can unknowingly combine Tuesday’s bookings with Monday’s room list. Give both files a common release identifier and keep a short note recording the cutoff, the filters and the expected total.",
      "Tên bản xuất cũng quan trọng. Nếu thứ Hai và thứ Ba dùng cùng tên tệp, ai đó có thể vô tình ghép lượt đặt thứ Ba với danh sách phòng thứ Hai. Bạn cấp cho cả hai tệp cùng mã lần phát hành rồi ghi chú ngắn về mốc chốt, bộ lọc và tổng dự kiến."),
  ],
  may: true, phut: 30,
  viec: [
    ["Export only the booking identifier, room identifier and fee for completed visits. Use the original CSV so the exercise works even on a laptop without the stored database.",
      "Xuất riêng mã đặt, mã phòng và phí cho các lượt hoàn tất. Bạn dùng CSV gốc để bài tập chạy được cả trên laptop chưa có cơ sở dữ liệu đã lưu."],
    ["Read the export with the room directory and rank departments by revenue. In a fresh invocation, check how many rows and unique booking identifiers the file contains and compare its total with the stored table.",
      "Đọc bản xuất cùng danh sách phòng rồi xếp hạng khoa theo doanh thu. Trong lần gọi mới, bạn kiểm số dòng, số mã đặt duy nhất và so tổng với bảng đã lưu."],
  ],
  giai: [
    chay(`python sql.py <<'SQL'
COPY (SELECT booking_id, lab_id, fee_vnd FROM read_csv('bookings.csv')
      WHERE status = 'completed' ORDER BY booking_id)
TO 'visits.parquet' (FORMAT PARQUET);
SELECT l.faculty, count(*) AS n, sum(v.fee_vnd) AS revenue
FROM read_parquet('visits.parquet') v
JOIN read_csv('labs.csv') l USING (lab_id)
GROUP BY l.faculty ORDER BY revenue DESC, l.faculty;
SQL`,
      `faculty,n,revenue
Physics,1282,77370000
Biology,910,54180000
Computing,872,51960000
Chemistry,580,34500000`, 'bash'),
    p("The export uses a stable order and the department name comes from the room directory at query time. The resulting four totals agree with the earlier report, although the export carries neither user identifiers nor email addresses.",
      "Bản xuất dùng thứ tự ổn định và tên khoa lấy từ danh sách phòng lúc truy vấn. Bốn tổng khớp báo cáo trước dù bản xuất không mang mã người dùng hay email."),
    chay(`python sql.py <<'SQL'
SELECT count(*) AS rows, count(DISTINCT booking_id) AS ids,
       sum(fee_vnd) AS revenue
FROM read_parquet('visits.parquet');
SQL`,
      `rows,ids,revenue
3644,3644,218010000`, 'bash'),
    p("The second process reads only the exported file. Equal counts tell us each booking appears once here, and the revenue matches the stored table. To reproduce an old department ranking, keep the corresponding version of the room directory too.",
      "Tiến trình thứ hai chỉ đọc tệp xuất. Hai số đếm bằng nhau cho thấy mỗi lượt xuất hiện một lần ở đây và doanh thu khớp bảng đã lưu. Muốn tái hiện bảng xếp hạng khoa cũ, bạn giữ cả phiên bản danh sách phòng tương ứng."),
  ],
  tuKiem: [
    [["Can a view work after its source disappears?",
      "Khung nhìn còn dùng được khi nguồn biến mất không?"],
     ["A view that reads a CSV still needs access to that file. A stored table built earlier can supply the selected values independently.",
      "Khung nhìn đọc CSV vẫn cần truy cập tệp đó. Bảng đã dựng trước có thể cung cấp các giá trị đã chọn độc lập."]],
    [["Why use a read-only connection?",
      "Vì sao dùng kết nối chỉ đọc?"],
     ["The reporting process needs only to retrieve data. Read-only access helps prevent that process from modifying the database.",
      "Tiến trình báo cáo chỉ cần lấy dữ liệu. Quyền chỉ đọc giúp ngăn tiến trình đó sửa cơ sở dữ liệu."]],
    [["Does remote Parquet always require a full download?",
      "Đọc Parquet từ xa luôn phải tải cả tệp sao?"],
     ["A compatible reader can request selected byte ranges. The actual amount depends on the file layout and the columns and rows needed.",
      "Bộ đọc phù hợp có thể yêu cầu từng khoảng byte. Lượng tải thực tế tuỳ cách xếp tệp và các cột, dòng cần dùng."]],
    [["What can make yesterday’s department ranking change?",
      "Điều gì có thể làm đổi bảng xếp hạng khoa hôm qua?"],
     ["A room may have moved to another department. A fresh join to today’s directory then assigns old visits to the new owner.",
      "Phòng có thể đã chuyển khoa. Nối lại với danh sách hôm nay sẽ gán lượt cũ cho bên quản lý mới."]],
  ],
  phongVan: [
    [["When would you choose DuckDB for a team?",
      "Khi nào bạn chọn DuckDB cho cả đội?"],
     ["“I’d use it when one process can build a checked result and share it as a file. I’d revisit that choice when people need to write concurrently or manage access centrally.”",
      "“Em dùng khi một tiến trình có thể dựng kết quả đã kiểm rồi chia sẻ qua tệp. Em xem lại lựa chọn khi nhiều người cần ghi đồng thời hoặc quản lý quyền tập trung.”"]],
    [["How would you debug a stale report?",
      "Bạn tìm lỗi báo cáo cũ thế nào?"],
     ["“I’d follow the query back to its source. If it reads a stored table, I’d compare the last successful build with the time the input changed.”",
      "“Em lần theo truy vấn về nguồn. Nếu nó đọc bảng đã lưu, em so lần dựng thành công gần nhất với thời điểm đầu vào thay đổi.”"]],
  ],
  tiep: link("data-engineering", "dataeng-2-1-kimball", "2.1 — Dimensional modelling: facts and dimensions", "2.1 — Mô hình chiều: bảng fact và bảng dimension"),
  lien: [
    link("python", "py-6-1-uv", "Virtual environments and uv", "Môi trường ảo và uv"),
    link("data-engineering", "dataeng-1-3-dinh-dang", "1.3 — File formats: CSV, JSON, Parquet, ORC, Avro", "1.3 — Định dạng file: CSV, JSON, Parquet, ORC, Avro"),
  ],
});
