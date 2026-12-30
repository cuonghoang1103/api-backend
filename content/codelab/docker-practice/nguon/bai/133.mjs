// 13.3
export default [
{ kind:"read",
  title:["Two tickets","Hai vé trùng số"],
  terms:[],
  story:["A test inserts two equal numbers into a fresh Postgres table. A mock accepted both earlier today.","Bài test chèn hai số giống nhau vào bảng Postgres mới. Sáng nay bản giả lập nhận cả hai."],
  ask:["What stopped the real insert?","Điều gì chặn lượt chèn thật?"],
  answer:[
    ["The duplicate key message points to UNIQUE. Postgres reports SQLSTATE 23505.","Thông báo trùng khoá chỉ tới UNIQUE. Postgres báo SQLSTATE 23505."],
    ["The server got as far as checking a row, so login, table lookup and connection all worked.","Máy chủ đã kiểm dòng dữ liệu nên đăng nhập, tìm bảng và kết nối đều thành công."],
    ["Test the actual schema when checking business rules.","Kiểm đúng cấu trúc bảng khi thử luật nghiệp vụ."]],
  hints:[
    ["Read the key","Đọc tên khoá"],
    ["Find the repeated value","Tìm giá trị lặp"]],
  mistakes:[
    ["You change the mock. It cannot prove the schema.","Bạn sửa bản giả lập vì test xanh. Thật ra nó không chứng minh cấu trúc bảng."],
    ["You retry the insert. The conflict stays.","Bạn thử chèn lại vì nghĩ lỗi nhất thời. Thật ra vẫn trùng khoá."]],
  options:[
    ["A unique constraint","Ràng buộc duy nhất"],
    ["A failed login","Đăng nhập lỗi"],
    ["A missing table","Thiếu bảng"],
    ["A closed port","Cổng đóng"]],
  show:"c133a#doc" },
{ kind:"predict",
  title:["The next run","Lượt chạy sau"],
  terms:["tmpfs"],
  story:["A test container uses tmpfs for all database files. The suite adds a row, stops the container and starts it again with the same seed. The team wants the second test to start with the original sample records.","Container test dùng tmpfs cho toàn bộ dữ liệu. Bộ test thêm một dòng, dừng rồi bật lại container với cùng seed. Nhóm mong lượt thử sau bắt đầu với đúng các dòng mẫu ban đầu."],
  ask:["Which rows remain after setup?","Sau khi khởi tạo còn dòng nào?"],
  answer:[
    ["Stopping clears tmpfs. The empty directory triggers seed again.","Dừng thì tmpfs mất dữ liệu. Thư mục trống khiến seed chạy lại."],
    ["The test row cannot survive and the startup script fills the table again.","Dòng test không sống sót, còn script khởi động nạp lại bảng."],
    ["Use this for throwaway tests. Measure fsync costs on Linux and Desktop separately.","Dùng cho test bỏ đi. Hãy đo riêng chi phí fsync trên Linux và Desktop."]],
  hints:[
    ["What survives stop?","Dừng xong còn gì?"],
    ["When does seed run?","Khi nào chạy seed?"]],
  mistakes:[
    ["You expect persistence. Memory is cleared.","Bạn trông chờ giữ dữ liệu vì vẫn cùng tên. Thật ra bộ nhớ đã bị xoá."],
    ["You skip seed. The schema disappears too.","Bạn bỏ seed vì chỉ cần bảng trống. Thật ra cấu trúc bảng cũng mất."]],
  options:[
    ["Only seed rows","Chỉ dòng mẫu"],
    ["Seed and test rows","Dòng mẫu và dòng test"],
    ["Only test rows","Chỉ dòng test"],
    ["None","Không dòng nào"]] },
{ kind:"order",
  title:["A clean CI job","Một lượt CI sạch"],
  terms:["CI"],
  story:["A CI runner starts a healthy Postgres service before checkout. The job runs on the host with the port already mapped. The SQL file comes from the repo. The runner already has psql and Node.","Máy CI bật Postgres và chờ khoẻ trước khi lấy mã. Job chạy trên máy đã ánh xạ cổng. Tệp SQL nằm trong kho mã. Máy chạy đã có psql và Node."],
  ask:["Order checkout, loading the schema, testing and cleanup.","Xếp lấy mã, nạp cấu trúc, chạy test và dọn."],
  answer:[
    ["Checkout supplies the file. The job loads it before testing. The runner cleans up at the end.","Lấy mã mới có tệp. Job nạp nó trước khi thử. Máy chạy dọn khi kết thúc."],
    ["A mount at service creation would be too early. Removing the service earlier breaks the tests.","Gắn tệp lúc tạo dịch vụ thì quá sớm. Dọn sớm hơn sẽ làm test hỏng."],
    ["Use the same seed locally and in CI.","Dùng chung tệp mẫu ở máy cá nhân và CI."]],
  hints:[
    ["When is SQL available?","Khi nào có SQL?"],
    ["Who cleans up?","Ai dọn?"]],
  mistakes:[
    ["You mount before checkout. The file is absent.","Bạn gắn lúc tạo vì quen Compose. Thật ra chưa có tệp."],
    ["You use db as host. This job runs outside.","Bạn gọi tên db vì quen mạng nội bộ. Thật ra job này chạy ngoài mạng đó."]],
  steps:["actions/checkout@v4","psql \"$DATABASE_URL\" -f seed.sql","node --test","Runner: remove service containers"] },
{ kind:"manual",
  title:["Seat allocation","Giữ chỗ ngồi"],
  terms:[],
  story:["The fresh database clinic has no tables. A booking test needs two distinct seats and must reject a duplicate.","Cơ sở dữ liệu clinic mới tinh chưa có bảng. Bài test cần hai ghế khác nhau và phải từ chối ghế trùng."],
  answer:[
    ["The two columns together define a seat. Stdin carries SQL to psql.","Hai cột cùng xác định một ghế. Đầu vào chuẩn chuyển SQL cho psql."],
    ["A unique row number alone would reject seat 9. Without `-i` the file cannot reach psql.","Chỉ đặt duy nhất cho số hàng thì ghế 9 bị từ chối. Thiếu `-i` thì tệp không tới psql."],
    ["Keep the failing insert out of the setup file.","Để lượt chèn dự kiến hỏng ngoài tệp khởi tạo."]],
  hints:[
    ["Read the target database","Xem tên cơ sở dữ liệu"],
    ["Look at stdin","Để ý đầu vào chuẩn"]],
  mistakes:[
    ["You use the default DB. The table is elsewhere.","Bạn dùng cơ sở dữ liệu mặc định vì tiện. Thật ra bảng sẽ nằm sai chỗ."],
    ["You replay SQL. The table exists.","Bạn chạy lại vì muốn kiểm. Thật ra bảng đã tồn tại."]],
  lab:"c133a",
  hide:true,
  steps:[
    ["Read `case.sql` and find the unique pair.","Đọc `case.sql` và tìm cặp cột duy nhất."],
    ["Feed it to psql as postgres on `dkp-c133a-db`.","Đưa tệp vào psql bằng user postgres trên `dkp-c133a-db`."],
    ["Check row 3 has seats 8 and 9. Run the checker to try a duplicate.","Kiểm hàng 3 có ghế 8 và 9. Chạy bộ kiểm để thử trùng."]] },
{ kind:"manual",
  title:["The test clock","Đồng hồ của bộ test"],
  terms:[],
  story:["A nightly suite spends half a minute waiting for a fresh database. The team wants a disposable data directory and a faster probe. Only edit the file.","Bộ test đêm chờ nửa phút cho cơ sở dữ liệu mới. Nhóm cần vùng dữ liệu dùng một lần và phép kiểm nhanh hơn. Chỉ sửa tệp."],
  answer:[
    ["The one-second interval cuts waiting. TCP targets the final server.","Khoảng một giây giảm thời gian chờ. TCP nhắm tới máy chủ chính."],
    ["A longer timeout changes each attempt, while a volume would keep old data.","Tăng timeout chỉ đổi thời hạn từng lượt, còn volume sẽ giữ dữ liệu cũ."],
    ["Use `up -d --wait` when running the suite later.","Khi chạy bộ test thật thì dùng `up -d --wait`."]],
  hints:[
    ["Find interval","Tìm interval"],
    ["Check the path","Kiểm đường dẫn"]],
  mistakes:[
    ["You change retries. The interval stays.","Bạn đổi retries vì muốn nhanh. Thật ra khoảng chờ vẫn vậy."],
    ["You use /tmp. Data lives elsewhere.","Bạn gắn /tmp vì muốn tạm. Thật ra dữ liệu nằm chỗ khác."]],
  lab:"c133b",
  hide:true,
  steps:[
    ["Use tmpfs at `/var/lib/postgresql/data:size=96m`.","Dùng tmpfs tại `/var/lib/postgresql/data:size=96m`."],
    ["Probe postgres over TCP at `127.0.0.1` every second.","Kiểm postgres qua TCP tại `127.0.0.1` mỗi giây."],
    ["Validate compose.yaml.","Kiểm compose.yaml."]] },
{ kind:"incident",
  title:["The missing table","Bảng chưa xuất hiện"],
  terms:["pg_isready"],
  story:["A test calls Postgres over TCP after Compose reports healthy. The probe uses pg_isready. The first boot runs seed on a temporary server that only accepts socket connections.","Test gọi Postgres qua TCP sau khi Compose báo khoẻ. Phép kiểm dùng pg_isready. Lần bật đầu chạy seed trên máy chủ tạm chỉ nhận kết nối qua socket."],
  ask:["What explains the early signal?","Vì sao tín hiệu đến sớm?"],
  answer:[
    ["Without `-h`, pg_isready can use the socket before seed finishes.","Thiếu `-h`, pg_isready có thể dùng socket trước khi seed xong."],
    ["Publishing does not decide health. The first boot is fresh and retries matter only on failure.","Mở cổng không quyết định sức khoẻ. Đây là lần đầu và số lượt thử chỉ có tác dụng khi trượt."],
    ["Read the two startup milestones in the database log.","Tìm hai mốc khởi động trong log cơ sở dữ liệu."]],
  hints:[
    ["Compare transports","So đường kết nối"],
    ["Which server answers first?","Máy chủ nào trả lời trước?"]],
  mistakes:[
    ["You add retries. Success ends waiting.","Bạn tăng số lần thử vì test hỏng. Thật ra thành công là hết chờ."],
    ["You delay the suite. Startup varies.","Bạn chờ cố định vì dễ làm. Thật ra thời gian bật thay đổi."]],
  options:[
    ["The probe can reach the temporary server","Phép kiểm tới được máy chủ tạm"],
    ["The port is already published","Cổng đã được công bố"],
    ["The test uses an old volume","Test dùng volume cũ"],
    ["The retries are too low","Số lần thử quá ít"]],
  show:"c133b#loi" },
{ kind:"incident",
  title:["A faster test on one machine","Bài test chỉ nhanh trên một máy"],
  terms:[],
  story:["A Linux runner speeds up after moving a disposable database to tmpfs. The same change on a Mac has little effect. On Linux a second trial with fsync disabled on a test volume matches tmpfs. Each trial runs the same write-heavy workload against a fresh database with the same schema.","Máy CI Linux chạy nhanh hơn khi chuyển cơ sở dữ liệu tạm sang tmpfs. Trên Mac thay đổi đó ít tác dụng. Lượt thử thứ hai trên Linux tắt fsync cho volume thử và đạt tốc độ bằng tmpfs. Mỗi lượt thử dùng cùng khối lượng ghi trên cơ sở dữ liệu mới với cùng cấu trúc bảng."],
  ask:["What does the second trial suggest?","Lượt thử thứ hai gợi ý điều gì?"],
  options:[
    ["Waiting for durable writes was costly","Chờ ghi bền vững từng tốn nhiều thời gian"],
    ["The Mac ignored tmpfs","Mac bỏ qua tmpfs"],
    ["Linux skipped database constraints","Linux bỏ qua ràng buộc bảng"],
    ["The runner used a different SQL dialect","Máy CI dùng cú pháp SQL khác"]],
  answer:[
    ["Fsync waits for storage to confirm writes. Removing that cost on the same volume explains the result.","Fsync đợi thiết bị lưu trữ xác nhận ghi. Bỏ chi phí này trên cùng volume giải thích được kết quả."],
    ["The Mac timing cannot prove a missing mount. Neither constraints nor SQL syntax changed.","Số đo trên Mac không chứng minh thiếu phép gắn. Ràng buộc và cú pháp SQL đều giữ nguyên."],
    ["Only trade durability for speed on disposable data.","Chỉ đánh đổi độ bền dữ liệu lấy tốc độ khi dữ liệu bỏ được."]],
  hints:[
    ["Compare two Linux runs","So hai lượt Linux"],
    ["Which cost changed?","Chi phí nào đổi?"]],
  mistakes:[
    ["You disable fsync in production. A crash can lose data.","Bạn tắt fsync khi chạy thật vì thử nhanh hơn. Thật ra sập máy có thể mất dữ liệu."],
    ["You promise the same gain on Mac. The measured result differs.","Bạn hứa Mac cũng nhanh vì cùng lệnh. Thật ra số đo lại khác."]] },
{ kind:"interview",
  title:["Parallel tests","Chạy test song song"],
  terms:[],
  ask:["How do you isolate two database test suites?","Bạn tách hai bộ test cơ sở dữ liệu ra sao?"],
  answer:[
    ["I used Testcontainers for two booking suites that used to fight over one port. Each suite started its own Postgres, waited for readiness and read the assigned port from getPort. I loaded seed data, checked a duplicate booking and closed the client before stopping the container in teardown. The extra startup time made very small tests slower. I kept those as unit tests and used the real database only for queries and constraints. In CI I also checked that Docker was available.","Em từng dùng Testcontainers cho hai bộ test đặt vé hay tranh cùng một cổng. Mỗi bộ bật Postgres riêng, chờ sẵn sàng rồi đọc cổng bằng getPort. Em nạp dữ liệu mẫu, thử đặt trùng rồi đóng kết nối trước khi dừng container ở bước dọn. Điểm trừ là các test nhỏ phải chờ khởi động khá lâu. Em giữ chúng ở mức unit test và chỉ dùng cơ sở dữ liệu thật cho truy vấn và ràng buộc. Trên CI em kiểm thêm Docker có sẵn."]],
  hints:[
    ["Think of parallel runs","Nghĩ tới chạy song song"],
    ["Plan teardown","Tính bước dọn"]],
  mistakes:[
    ["You pin one port. Suites collide.","Bạn ghim một cổng vì dễ nhớ. Thật ra hai bộ test sẽ tranh nhau."],
    ["You stop on success only. Failures leak resources.","Bạn chỉ dọn khi xanh vì đã xong. Thật ra lượt hỏng để lại tài nguyên."]],
  follow:["What if the test process crashes?","Nếu tiến trình test sập thì sao?"],
  followAnswer:["I would keep the Testcontainers cleanup helper enabled and check for leftovers.","Em giữ trợ thủ dọn dẹp của Testcontainers và kiểm tra thứ còn sót."],
  rubric:[
    ["Isolates ports","Tách cổng"],
    ["Waits for readiness","Chờ sẵn sàng"],
    ["Cleans up","Dọn sau test"]] },
]
