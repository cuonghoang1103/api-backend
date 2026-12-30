// 11.1
export default [
{ kind:"read",
  title:["A retry budget","Ngân sách thử lại"],
  terms:[],
  story:["A converter always exits 7. The operator checks its final state after retries stop.","Bộ đổi định dạng luôn thoát mã 7. Người trực xem trạng thái cuối khi hết lượt thử lại."],
  ask:["How many attempts ran?","Tổng cộng đã chạy mấy lượt?"],
  answer:[
    ["RestartCount counts three retries after the first run.","RestartCount đếm ba lượt thử lại sau lượt đầu."],
    ["Three misses the first run. Seven is the result. One ignores retries.","Ba bỏ sót lượt đầu. Bảy là kết quả. Một bỏ qua các lượt thử lại."],
    ["Count attempts before estimating duplicate work.","Đếm lượt chạy trước khi tính việc bị làm trùng."]],
  hints:[
    ["Read RestartCount.","Đọc RestartCount."],
    ["Include the first run.","Tính cả lượt đầu."]],
  mistakes:[
    ["You count only retries.","Bạn chỉ đếm lần thử lại vì thấy số 3. Thật ra còn lượt đầu."],
    ["You count the exit code.","Bạn lấy mã thoát vì nó cũng là số. Thật ra mã đó mô tả kết quả."]],
  options:["4","3","7","1"],
  show:"c111a#cap" },
{ kind:"predict",
  title:["After maintenance","Sau bảo trì"],
  terms:["restart policy"],
  story:["An operator stops two services before reboot. Their restart policies are always and unless-stopped. Docker starts at boot and no other manager runs. The team wants to keep the test endpoint offline until a technician checks the new hardware.","Người trực chủ động dừng hai dịch vụ trước khi khởi động máy. Chính sách restart là always và unless-stopped. Docker tự bật và không có trình quản lý khác. Nhóm muốn giữ điểm thử ngoại tuyến tới khi kỹ thuật viên kiểm xong phần cứng mới."],
  ask:["Which returns?","Bên nào tự lên?"],
  answer:[
    ["Always returns at daemon startup after a manual stop.","Always quay lại khi daemon lên dù đã bị dừng tay."],
    ["Unless-stopped remembers the manual stop. The two policies differ here.","Unless-stopped nhớ lần dừng chủ động. Hai chính sách cho kết quả khác nhau."],
    ["Use unless-stopped to keep maintenance in effect.","Dùng unless-stopped để giữ trạng thái bảo trì."]],
  hints:[
    ["Who stopped them?","Ai dừng hai bên?"],
    ["Consider daemon startup.","Xét lúc daemon lên."]],
  mistakes:[
    ["You expect both.","Bạn nghĩ cả hai lên vì đều có restart. Thật ra lần dừng tay có ý nghĩa."],
    ["You expect neither.","Bạn chờ cả hai nằm im vì đã dừng tay. Thật ra always quay lại khi daemon lên."]],
  options:["always","unless-stopped",["Both","Cả hai"],["Neither","Không bên nào"]] },
{ kind:"order",
  title:["Quiet hours","Giờ nghỉ"],
  terms:[],
  story:["The night operator needs to halt an indexer. She must save its state, disable retries, stop it and confirm the policy. The indexer has a restart policy and is still running. Its owner wants to preserve the original container for inspection after the shift.","Người trực đêm cần dừng bộ lập chỉ mục. Bạn ấy phải lưu trạng thái, tắt thử lại, dừng tiến trình rồi xác nhận chính sách. Bộ lập chỉ mục có chính sách restart và vẫn đang chạy. Người phụ trách muốn giữ container cũ để xem lại sau ca."],
  ask:["Order the commands.","Xếp các lệnh."],
  answer:[
    ["Update changes the policy. Stop ends the current run.","Update đổi chính sách. Stop kết thúc lượt đang chạy."],
    ["Stopping first loses the original state. Status alone cannot confirm policy.","Dừng trước làm mất trạng thái ban đầu. Chỉ xem trạng thái chưa xác nhận được chính sách."],
    ["Record the old policy for later restoration.","Ghi chính sách cũ để phục hồi sau."]],
  hints:[
    ["Compare fields.","So hai trường."],
    ["Which command changes policy?","Lệnh nào đổi chính sách?"]],
  mistakes:[
    ["You stop first.","Bạn dừng trước vì muốn yên ngay. Thật ra cần giữ dấu vết ban đầu."],
    ["You check only status.","Bạn chỉ xem trạng thái vì thấy đã dừng. Thật ra chính sách vẫn có thể là always."]],
  steps:["docker inspect indexer -f '{{.State.Status}}'","docker update --restart no indexer","docker stop indexer","docker inspect indexer -f '{{.HostConfig.RestartPolicy.Name}}'"] },
{ kind:"manual",
  title:["Three retries","Ba lần thử lại"],
  terms:[],
  story:["A conversion fails with code 7. The operator needs a new run with at most three retries.","Lượt chuyển đổi lỗi mã 7. Người trực cần lượt mới thử lại tối đa ba lần."],
  lab:"c111a",
  steps:[
    ["Read the failed job log of dkp-c111a-first.","Đọc log tác vụ lỗi dkp-c111a-first."],
    ["Run alpine:3.20 as dkp-c111a-batch with label dkp.lab=c111a and on-failure:3. Use sh -c 'echo convert; exit 7'.","Chạy alpine:3.20 tên dkp-c111a-batch với nhãn dkp.lab=c111a và on-failure:3. Dùng sh -c 'echo convert; exit 7'."],
    ["Inspect the final count.","Xem số lần thử lại cuối cùng."]],
  answer:[
    ["The nonzero result triggers retries. The cap stops them after three.","Kết quả khác 0 kích hoạt thử lại. Trần dừng sau ba lần."],
    ["Always and uncapped on-failure would keep going.","Always và on-failure không giới hạn sẽ tiếp tục chạy."],
    ["A cap limits log growth while you investigate.","Giới hạn giúp log ít phình khi điều tra."]],
  hints:[
    ["Use a fresh name.","Dùng tên mới."],
    ["Wait for the count to settle.","Chờ bộ đếm ổn định."]],
  mistakes:[
    ["You use --rm.","Bạn dùng --rm vì muốn dọn tự động. Thật ra nó xung đột với restart."],
    ["You cap at four.","Bạn đặt trần bốn vì cần bốn lượt. Thật ra trần chỉ đếm lượt thử lại."]],
  hide:true },
{ kind:"manual",
  title:["A live meter","Đồng hồ đang đo"],
  terms:["restart policy"],
  story:["A meter has no restart policy. It must return after outages but stay down after a manual stop.","Đồng hồ đo chưa có chính sách restart. Nó cần tự lên sau mất điện nhưng vẫn nằm im khi chủ động dừng."],
  lab:"c111b",
  steps:[
    ["Inspect dkp-c111b-meter.","Xem dkp-c111b-meter."],
    ["Set unless-stopped in place.","Đổi tại chỗ sang unless-stopped."],
    ["Compare ID and start time with before.txt.","So mã và giờ bật với before.txt."]],
  answer:[
    ["Update changes the host policy in place.","Update đổi chính sách tại chỗ trên máy."],
    ["Recreation changes the ID. Restart changes the time.","Tạo lại đổi mã. Bật lại đổi giờ khởi động."],
    ["Change the deployment file too for managed services.","Sửa cả tệp triển khai nếu dịch vụ có trình quản lý."]],
  hints:[
    ["Read HostConfig.","Đọc HostConfig."],
    ["Look at docker update.","Xem docker update."]],
  mistakes:[
    ["You recreate it.","Bạn tạo lại vì muốn đổi cấu hình. Thật ra có thể đổi tại chỗ."],
    ["You stop to test.","Bạn dừng vì muốn kiểm chính sách. Thật ra việc đó làm gián đoạn đo."]],
  hide:true },
{ kind:"incident",
  title:["A slowing loop","Vòng lặp chậm dần"],
  terms:[],
  story:["A converter fails immediately on every launch. The operator sees increasing pauses despite identical work.","Bộ chuyển đổi lỗi ngay mỗi lần bật. Người trực thấy thời gian nghỉ tăng dần dù công việc giống nhau."],
  ask:["What explains the growing gaps between the exit of one attempt and the next start?","Vì sao khoảng chờ từ lúc một lượt thoát tới lúc lượt kế tiếp bắt đầu lại tăng dần?"],
  answer:[
    ["Compare die with the next start. Docker backs off after short failures.","So die với start kế tiếp. Docker tăng thời gian chờ sau các lỗi liên tiếp."],
    ["The gaps fall outside the process. This job has no probe or queue.","Khoảng chờ nằm ngoài thời gian chạy. Tác vụ không có phép kiểm hay hàng đợi."],
    ["A long run resets the delay. Look for the first failure.","Chạy đủ lâu sẽ đặt lại thời gian chờ. Hãy tìm lỗi đầu tiên."]],
  hints:[
    ["Pair stop and start.","Ghép lần dừng và bật."],
    ["Read timestamps.","Đọc mốc thời gian."]],
  mistakes:[
    ["You blame slow code.","Bạn đổ cho mã chậm vì thấy khoảng cách tăng. Thật ra tiến trình đã thoát."],
    ["You expect recovery.","Bạn chờ tự hết vì lượt thử thưa dần. Thật ra lỗi gốc vẫn còn."]],
  options:[
    ["Restart backoff","Docker tăng thời gian chờ"],
    ["Longer conversions","Chuyển đổi lâu hơn"],
    ["A slow probe","Phép kiểm chạy chậm"],
    ["A full queue","Hàng đợi đầy"]],
  show:"c111a#time" },
{ kind:"interview",
  title:["Boot order","Thứ tự lúc mở máy"],
  terms:["Compose"],
  ask:["What did you do when a Compose application failed after reboot?","Bạn làm gì khi ứng dụng Compose gặp lỗi sau lúc máy khởi động lại?"],
  answer:[
    ["I checked that Docker started at boot, then compared policies with the intended service list. A report worker used on-failure and stayed down. I changed it to unless-stopped and added retries for database connections. The daemon starts containers by policy and ignores Compose dependency order. We also tested a systemd unit that calls Compose after Docker when we needed ordered startup. That added another file to maintain, so we documented who owned the unit and checked the service list after maintenance.","Em kiểm Docker có tự bật rồi đối chiếu chính sách với danh sách dịch vụ cần chạy. Worker báo cáo dùng on-failure nên nằm im. Em đổi sang unless-stopped và thêm thử lại khi kết nối cơ sở dữ liệu. Daemon bật container theo chính sách và bỏ qua thứ tự phụ thuộc của Compose. Khi cần đúng thứ tự, nhóm em thử unit systemd gọi Compose sau Docker. Cách đó thêm tệp phải bảo trì nên em ghi rõ người phụ trách và kiểm danh sách sau bảo trì."]],
  rubric:[
    ["Checks Docker","Kiểm Docker"],
    ["Explains boot order","Giải thích thứ tự"],
    ["Handles retries","Xử lý thử lại"]],
  follow:["Would live restore cover a reboot?","Live restore có giúp qua lần khởi động máy không?"],
  followAnswer:["It can keep processes alive during some daemon outages. A reboot ends them.","Nó có thể giữ tiến trình qua một số lần daemon gián đoạn. Khởi động lại máy sẽ kết thúc chúng."],
  hints:[
    ["Separate daemon and Compose.","Phân biệt daemon và Compose."],
    ["Mention a worker.","Kể về một worker."]],
  mistakes:[
    ["You rely on depends_on.","Bạn tin depends_on vì lúc dựng chạy đúng. Thật ra daemon tự bật theo chính sách."],
    ["You pick on-failure.","Bạn chọn on-failure vì worker từng sập. Thật ra nó không tự lên khi daemon khởi động."]] },
]
