// 16.4
export default [
{ kind:"read",
  title:["A gap in the ledger","Khoảng trống trong sổ"],
  terms:[],
  story:["The clinic uses a sequence for booking IDs. A duplicate request was rejected after the sequence advanced. The operator reads the surviving bookings.","Phòng khám dùng sequence cấp số lịch hẹn. Một yêu cầu trùng bị từ chối sau khi bộ đếm đã tăng. Người vận hành đọc lịch còn lại."],
  ask:["What does the gap establish?","Khoảng trống chứng minh được gì?"],
  answer:[
    ["A failed insert can consume an ID without creating a row.","Lượt chèn hỏng có thể lấy số mà không tạo dòng."],
    ["The gap proves neither deletion nor restore failure. It says nothing about restarts.","Khoảng trống không chứng minh xoá hay phục hồi hỏng. Nó cũng không nói gì về lượt bật lại."],
    ["Compare actual bookings with the source snapshot.","So lịch hẹn thật với bản chụp nguồn."]],
  hints:[
    ["Check the IDs","Kiểm số lịch"],
    ["When is a number allocated?","Số cấp lúc nào?"]],
  mistakes:[
    ["You fill the gap. A missing ID may be normal.","Bạn lấp khoảng trống vì tưởng mất lịch. Thật ra thiếu số có thể là bình thường."],
    ["You count by maximum ID. Gaps inflate the total.","Bạn đếm bằng ID lớn nhất vì tiện. Thật ra khoảng trống làm số đếm tăng."]],
  options:[
    ["A number is unused","Có số chưa được dùng"],
    ["One patient lost a booking","Một bệnh nhân bị mất lịch"],
    ["A restore dropped one row","Phục hồi làm mất một dòng"],
    ["The database restarted","Cơ sở dữ liệu đã bật lại"]],
  show:"c164a#doc" },
{ kind:"predict",
  title:["The early shift","Ca sáng sớm"],
  terms:[],
  story:["The clinic stores times in UTC. A patient books 06:30 on 2 October in Vietnam, seven hours ahead of UTC. The report groups by UTC date and the nurse expects the appointment in the report for the second day. The report shows the stored timestamp beside each entry.","Phòng khám lưu giờ UTC. Bệnh nhân đặt 06:30 ngày 2 tháng 10 ở Việt Nam, sớm hơn UTC bảy giờ. Báo cáo nhóm theo ngày UTC nhưng điều dưỡng mong thấy lịch trong báo cáo ngày thứ hai. Báo cáo hiện thời điểm lưu bên cạnh mỗi mục."],
  ask:["Where will this booking appear?","Lịch này xuất hiện vào ngày nào và lúc mấy giờ theo báo cáo?"],
  answer:[
    ["Subtract seven hours and cross midnight.","Trừ bảy giờ sẽ qua mốc nửa đêm."],
    ["Adding gives 13:30. Keeping the local clock misses conversion. The late hour belongs to the previous day.","Cộng thì ra 13:30. Giữ giờ địa phương là chưa đổi. Giờ muộn thuộc ngày trước đó."],
    ["Group by the clinic timezone and store instants in UTC.","Nhóm theo múi giờ phòng khám và lưu thời điểm bằng UTC."]],
  hints:[
    ["Which clock is ahead?","Đồng hồ nào đi trước?"],
    ["Cross midnight","Tính qua nửa đêm"]],
  mistakes:[
    ["You change Node TZ. SQL grouping can stay UTC.","Bạn đổi TZ cho Node vì muốn sửa báo cáo. Thật ra SQL vẫn có thể nhóm theo UTC."],
    ["You add seven hours. Conversion goes the other way.","Bạn cộng bảy giờ vì Việt Nam đi trước. Thật ra đang đổi theo chiều ngược lại."]],
  options:[
    ["1 October at 23:30 UTC","Ngày 1 tháng 10 lúc 23:30 UTC"],
    ["2 October at 13:30 UTC","Ngày 2 tháng 10 lúc 13:30 UTC"],
    ["2 October at 06:30 UTC","Ngày 2 tháng 10 lúc 06:30 UTC"],
    ["2 October at 23:30 UTC","Ngày 2 tháng 10 lúc 23:30 UTC"]] },
{ kind:"order",
  title:["A busy log","Log dày đặc"],
  terms:[],
  story:["The clinic API restarted during the last ten minutes. A responder needs the state, timestamped API logs, proxy errors and the active log policy. The API has recovered and is running now. The team needs the actual log driver and limits for that running container.","API đặt lịch vừa bật lại trong mười phút qua. Người trực cần trạng thái, log API có giờ, lỗi proxy và chính sách log đang dùng. API đã phục hồi và đang chạy. Nhóm cần biết driver log và giới hạn thật của container hiện tại."],
  ask:["Order those four checks.","Xếp bốn lượt kiểm theo trình tự đó."],
  answer:[
    ["The time window narrows the search. Upstream errors help match proxy failures to API events.","Khoảng thời gian thu hẹp tìm kiếm. Lỗi upstream giúp đối chiếu proxy với sự kiện API."],
    ["A successful proxy health request cannot explain the restart. The YAML alone may differ from the active policy.","Lượt kiểm proxy thành công không giải thích lần bật lại. YAML có thể khác chính sách đang dùng."],
    ["Keep health traffic out of access logs when it adds no value.","Bỏ lượt kiểm sức khoẻ khỏi access log nếu không cần theo dõi."]],
  hints:[
    ["Identify the service","Xác định dịch vụ"],
    ["Find the time flag","Tìm cờ thời gian"]],
  mistakes:[
    ["You read all logs. Relevant lines get buried.","Bạn đọc hết log vì sợ sót. Thật ra dòng cần xem dễ bị chìm."],
    ["You inspect nginx first. The restart was in API.","Bạn xem nginx trước vì thấy 502. Thật ra API mới là bên bật lại."]],
  steps:["docker compose ps -a api","docker compose logs -t --since 10m api","docker compose logs --since 10m nginx | grep upstream","docker inspect \"$(docker compose ps -q api)\" -f '{{json .HostConfig.LogConfig}}'"] },
{ kind:"manual",
  title:["A separate recovery","Phục hồi riêng"],
  terms:[],
  story:["The clinic needs a recovery drill. The database clinic on dkp-c164a-db has two bookings. Use a second container for proof.","Phòng khám cần diễn tập phục hồi. Cơ sở dữ liệu clinic trên dkp-c164a-db có hai lịch. Hãy dùng container thứ hai để kiểm."],
  answer:[
    ["An isolated server tests the archive without changing live tables.","Máy chủ riêng thử bản lưu mà không đổi bảng đang dùng."],
    ["A nonempty file proves little. A copy of live database files may be inconsistent.","Tệp có dữ liệu chưa chứng minh được nhiều. Chép tệp cơ sở dữ liệu đang chạy có thể làm bản sao thiếu nhất quán."],
    ["Store a verified copy off the server and test it regularly.","Lưu bản đã kiểm ngoài máy chủ rồi thử định kỳ."]],
  hints:[
    ["Distinguish the two servers","Phân biệt hai máy chủ"],
    ["Check each row","Kiểm từng dòng"]],
  mistakes:[
    ["You restore over the source. Tables may conflict.","Bạn phục hồi đè nguồn vì tiện. Thật ra bảng có thể xung đột."],
    ["You check only size. Extraction may fail.","Bạn chỉ kiểm dung lượng vì thấy đủ lớn. Thật ra giải nén vẫn có thể hỏng."]],
  lab:"c164a",
  hide:true,
  steps:[
    ["Dump clinic as `clinic.dump` with `pg_dump -Fc` and user postgres.","Dùng `pg_dump -Fc` với user postgres lưu clinic thành `clinic.dump`."],
    ["Start `dkp-c164a-proof` like the source in setup.sh, with tmpfs and label `dkp.lab=c164a`.","Bật `dkp-c164a-proof` theo mẫu nguồn trong setup.sh, có tmpfs và nhãn `dkp.lab=c164a`."],
    ["Wait for TCP, restore into clinic there and compare both bookings.","Chờ TCP, khôi phục vào clinic ở đó rồi so cả hai lịch."]] },
{ kind:"manual",
  title:["A missing setting","Thiếu một thiết lập"],
  terms:[],
  story:["The clinic API requires JWT_SECRET. The operator has a sample value in the shell. Edit the model so Compose refuses an empty value.","API đặt lịch cần JWT_SECRET. Người vận hành có giá trị mẫu trong shell. Hãy sửa mô hình để Compose từ chối giá trị rỗng."],
  answer:[
    ["The required expression fails on missing or empty input and passes the value to API.","Biểu thức bắt buộc báo lỗi khi thiếu hoặc rỗng rồi truyền giá trị vào API nếu có."],
    ["A shell variable alone is only input to interpolation. A default would hide missing configuration.","Biến shell chỉ là đầu vào thay thế. Giá trị mặc định sẽ che cấu hình thiếu."],
    ["Avoid printing real secrets in shared logs.","Tránh in bí mật thật vào log chung."]],
  hints:[
    ["Find environment","Tìm environment"],
    ["Check the colon","Kiểm dấu hai chấm"]],
  mistakes:[
    ["You use a default. Empty input passes.","Bạn dùng mặc định vì muốn luôn bật được. Thật ra đầu vào rỗng vẫn qua."],
    ["You export alone. The app may see nothing.","Bạn chỉ export vì shell đã có. Thật ra ứng dụng có thể không nhận."]],
  lab:"c164b",
  hide:true,
  steps:[
    ["Keep the existing TZ in compose.yaml.","Giữ TZ có sẵn trong compose.yaml."],
    ["Add `JWT_SECRET: ${JWT_SECRET:?required}` under API environment.","Thêm `JWT_SECRET: ${JWT_SECRET:?required}` vào environment của API."],
    ["Check the model with a temporary demo value.","Kiểm mô hình với giá trị demo tạm thời."]] },
{ kind:"incident",
  title:["The restart loop","Vòng lặp khởi động"],
  terms:[],
  story:["The clinic API exits with code 1 and reports missing JWT_SECRET. The deployment shell has a test value. The reviewer compares the rendered service model with the shell before changing anything.","API đặt lịch thoát mã 1 và báo thiếu JWT_SECRET. Shell triển khai có giá trị mẫu. Người duyệt so mô hình dịch vụ đã khai triển với shell trước khi sửa."],
  ask:["What does the command establish about the next API container?","Lệnh này cho biết gì về container API sắp tạo?"],
  answer:[
    ["The command supplies a shell value, but the rendered environment only lists TZ.","Lệnh cấp giá trị cho shell nhưng phần environment đã khai triển chỉ có TZ."],
    ["Config describes the desired service. It cannot prove what a running process received, what the database rejected or what the image contains.","Config mô tả dịch vụ dự kiến. Nó không chứng minh tiến trình đang chạy nhận gì, cơ sở dữ liệu từ chối gì hay ảnh chứa gì."],
    ["Check the image defaults and the live process separately. Avoid printing the actual value.","Kiểm giá trị mặc định của ảnh và tiến trình thật riêng. Tránh in giá trị bí mật."]],
  hints:[
    ["Read the prefix of the command.","Đọc phần đầu lệnh."],
    ["Find the API environment.","Tìm environment của API."]],
  mistakes:[
    ["You treat config as inspection. It reads the service model.","Bạn coi config là inspect vì có tên dịch vụ. Thật ra lệnh đọc mô hình dịch vụ."],
    ["You print the secret in a ticket. A presence check is enough.","Bạn in bí mật vào phiếu lỗi vì muốn chứng minh. Thật ra chỉ cần kiểm biến có mặt."]],
  options:[
    ["Compose has no JWT_SECRET entry for API","Compose chưa khai JWT_SECRET cho API"],
    ["The API already received the value","API đã nhận giá trị"],
    ["The database rejected the token","Cơ sở dữ liệu từ chối token"],
    ["The secret is stored in the image","Bí mật nằm trong ảnh"]],
  show:"c164b#loi" },
{ kind:"incident",
  title:["The old proxy rule","Luật proxy cũ"],
  terms:[],
  story:["The clinic deploy script replaces a single bound nginx config by rename on Linux. The syntax test and reload succeed. The new route still fails, and the two copies have different checksums. The host file contains the new route while the path inside nginx still contains the previous release’s rules.","Script triển khai phòng khám thay tệp nginx gắn riêng bằng cách đổi tên trên Linux. Kiểm cú pháp và nạp lại đều thành công. Tuyến mới vẫn lỗi và hai bản có mã kiểm khác nhau. Tệp trên máy có tuyến mới còn đường dẫn trong nginx vẫn chứa quy tắc của bản trước."],
  ask:["What should the operator do next?","Người trực nên làm gì tiếp?"],
  options:[
    ["Recreate nginx with a directory bind and retest","Tạo lại nginx với bind thư mục rồi thử lại"],
    ["Repeat reload on the same mount","Nạp lại lần nữa trên chỗ gắn cũ"],
    ["Restart the database before testing","Bật lại cơ sở dữ liệu trước khi thử"],
    ["Raise the API memory limit","Tăng trần RAM của API"]],
  answer:[
    ["The mount still refers to the old inode. A directory bind lets nginx see the replacement file.","Phép gắn vẫn trỏ inode cũ. Bind thư mục giúp nginx thấy tệp thay thế."],
    ["Reload reads the same old bytes. Database and memory changes cannot fix the mismatched configuration.","Nạp lại đọc cùng nội dung cũ. Đổi cơ sở dữ liệu hay RAM không sửa được cấu hình lệch."],
    ["Compare checksums again and probe the route through the proxy.","So lại mã kiểm rồi thử tuyến qua proxy."]],
  hints:[
    ["Which file passed syntax? ","Tệp nào qua kiểm cú pháp?"],
    ["What did rename change?","Đổi tên thay gì?"]],
  mistakes:[
    ["You trust the syntax test. It saw the old file.","Bạn tin phép kiểm vì đã qua. Thật ra nó thấy tệp cũ."],
    ["You rebuild API. The proxy config stays stale.","Bạn dựng lại API vì tuyến lỗi. Thật ra cấu hình proxy vẫn cũ."]] },
{ kind:"interview",
  title:["The first week","Tuần đầu vận hành"],
  terms:[],
  ask:["What would you monitor and back up during the clinic’s first week?","Tuần đầu vận hành phòng khám bạn theo dõi và sao lưu gì?"],
  answer:[
    ["I scheduled a nightly custom format dump of the clinic and tested it on a second server. I compared bookings and migration records before copying the archive offsite. Keeping a week of copies used extra disk, so I checked free space and alerted on missed backups. I also watched restarts, memory peaks, failed requests and log growth. When the API stopped I checked its exit status first, then read recent logs and compared the running version with our release record.","Em từng hẹn giờ lưu bản dump phòng khám mỗi đêm rồi thử trên máy thứ hai. Em so lịch hẹn và lịch sử migration trước khi chuyển bản lưu ra ngoài. Giữ bản sao một tuần tốn đĩa nên em kiểm chỗ trống và báo động khi hụt lượt sao lưu. Em theo dõi số lần bật lại, đỉnh RAM, yêu cầu lỗi và log. Khi API dừng, em xem mã thoát trước rồi đối chiếu log gần nhất với bản phát hành."]],
  hints:[
    ["Track failure signals","Theo dõi dấu hiệu lỗi"],
    ["Verify a backup","Xác minh bản sao"]],
  mistakes:[
    ["You trust exit 137. Other kills share it.","Bạn tin mã 137 vì quen lỗi RAM. Thật ra lượt buộc dừng cũng có mã đó."],
    ["You keep one local copy. Disk failure can take both.","Bạn giữ một bản tại chỗ vì tiện. Thật ra hỏng đĩa có thể mất cả hai."]],
  follow:["How do you distinguish an OOM from a forced kill?","Bạn phân biệt OOM với lần buộc dừng thế nào?"],
  followAnswer:["I check OOMKilled and the memory limit alongside the exit code and events.","Em kiểm OOMKilled và trần RAM cùng mã thoát và sự kiện."],
  rubric:[
    ["Tests restore","Thử phục hồi"],
    ["Checks space","Kiểm chỗ trống"],
    ["Reads status","Đọc trạng thái"]] },
]
