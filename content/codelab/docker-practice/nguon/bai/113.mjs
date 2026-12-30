// 11.3
export default [
{ kind:"read",
  title:["A small number","Con số nhỏ"],
  terms:["log driver"],
  story:["A collector prints thousands of lines to stdout without writing any files. Its operator compares the log driver and writable size.","Bộ thu in hàng nghìn dòng ra stdout mà không ghi tệp. Người trực so driver ghi log với dung lượng tầng ghi."],
  ask:["Why is the writable size tiny?","Vì sao tầng ghi rất nhỏ?"],
  answer:[
    ["The driver stores output outside the writable layer.","Driver lưu đầu ra ngoài tầng ghi."],
    ["Logs still have a tail. Images are read-only and stderr also goes to the driver.","Log vẫn có dòng cuối. Ảnh chỉ đọc và stderr cũng tới driver."],
    ["Measure logs separately when disk use and container size disagree.","Đo log riêng khi dung lượng đĩa và kích thước container lệch nhau."]],
  hints:[
    ["Read the tail.","Đọc dòng cuối."],
    ["Who writes the log?","Ai ghi log?"]],
  mistakes:[
    ["You trust ps -s.","Bạn tin ps -s vì thấy số nhỏ. Thật ra bảng bỏ qua log."],
    ["You blame compression.","Bạn nghĩ do nén vì thấy ít byte. Thật ra phép đo xét tầng ghi."]],
  options:[
    ["Docker stores logs separately","Docker lưu log riêng"],
    ["The lines were all dropped","Mọi dòng đã bị bỏ"],
    ["The image absorbed the logs","Ảnh đã chứa log"],
    ["The collector used stderr only","Bộ thu chỉ dùng stderr"]],
  show:"c113a#size" },
{ kind:"predict",
  title:["A crowded buffer","Bộ đệm đầy"],
  terms:["log driver"],
  story:["A remote log driver uses non-blocking mode. Its buffer fills while the collector is offline and the app keeps printing. The team chose a fixed buffer of one megabyte to keep the request path fast. They now need to explain a gap in the records.","Driver ghi log từ xa chạy non-blocking. Bộ đệm đầy khi nơi thu ngừng hoạt động và ứng dụng vẫn in. Nhóm chọn bộ đệm cố định một megabyte để giữ tốc độ phục vụ. Giờ họ cần giải thích khoảng trống trong nhật ký."],
  ask:["What can happen to new log lines once the buffer fills and the collector still cannot accept data?","Các dòng log mới có thể gặp chuyện gì khi bộ đệm đầy mà bên thu vẫn chưa nhận được dữ liệu?"],
  answer:[
    ["A full buffer can discard new messages.","Bộ đệm đầy có thể bỏ thông báo mới."],
    ["Blocking is a different mode. Images stay fixed and delivery is no longer guaranteed.","Chặn là chế độ khác. Ảnh giữ nguyên và việc gửi không còn bảo đảm."],
    ["Use a durable audit path for records that must survive.","Dùng đường lưu bền vững cho bản ghi bắt buộc phải giữ."]],
  hints:[
    ["Read the mode.","Đọc chế độ."],
    ["Can the buffer grow forever?","Bộ đệm có tăng mãi không?"]],
  mistakes:[
    ["You trust delivery.","Bạn tin sẽ tới nơi vì đã có bộ đệm. Thật ra bộ đệm có hạn."],
    ["You expect a stall.","Bạn chờ ứng dụng đứng vì mạng bị ngắt. Thật ra chế độ này cho phép bỏ dòng."]],
  options:[
    ["They can be dropped","Chúng có thể bị bỏ"],
    ["They block the app until delivery","Chúng chặn ứng dụng tới khi gửi xong"],
    ["They move into the image","Chúng chuyển vào ảnh"],
    ["They always reach the collector later","Chúng luôn tới nơi sau đó"]] },
{ kind:"order",
  title:["Keep the last error","Giữ lỗi cuối"],
  terms:[],
  story:["A team must replace a noisy service. They want its last 50 lines saved, then a config review, replacement and verification. The old container is called sync and the replacement will be desk-sync-1. A support engineer needs both normal messages and errors for a customer case.","Nhóm cần thay dịch vụ in quá nhiều. Họ muốn lưu 50 dòng cuối, duyệt cấu hình, thay container rồi xác nhận. Container cũ tên sync và bản thay thế sẽ là desk-sync-1. Bên hỗ trợ cần cả thông báo thường lẫn lỗi để xử lý yêu cầu của khách."],
  ask:["Order the commands.","Xếp các lệnh."],
  answer:[
    ["Save both streams before recreation. Inspect the new driver settings last.","Lưu cả hai luồng trước khi tạo lại. Xem thiết lập driver mới sau cùng."],
    ["A late log read can lose the old tail. A config check alone only covers the intended model.","Đọc muộn có thể mất log cũ. Kiểm cấu hình chỉ xét mô hình dự kiến."],
    ["Keep the evidence in a restricted location.","Giữ bằng chứng ở nơi hạn chế truy cập."]],
  hints:[
    ["Which step removes the old log?","Bước nào làm mất log cũ?"],
    ["Look for stderr.","Tìm stderr."]],
  mistakes:[
    ["You save stdout alone.","Bạn chỉ lưu stdout vì thấy đủ dòng. Thật ra lỗi có thể ở stderr."],
    ["You inspect first.","Bạn kiểm driver trước vì muốn xác nhận thay đổi. Thật ra còn container cũ."]],
  steps:["docker logs --tail 50 sync > tail.txt 2>&1","docker compose config -q","docker compose up -d --force-recreate sync","docker inspect desk-sync-1 -f '{{json .HostConfig.LogConfig}}'"] },
{ kind:"manual",
  title:["Two log files","Hai tệp log"],
  terms:["log driver"],
  story:["A collector prints numbered records. It needs json-file rotation with max-size 1m and max-file 2.","Bộ thu in các dòng đánh số. Driver json-file cần xoay log với max-size 1m và max-file 2."],
  lab:"c113a",
  steps:[
    ["Read write.sh and identify the log driver.","Đọc write.sh rồi xác định driver ghi log."],
    ["Run the supplied writer with bash write.sh after setting both options in it.","Đặt cả hai tuỳ chọn trong write.sh rồi chạy trình ghi bằng bash write.sh."],
    ["Compare the first and last retained lines.","So dòng đầu và dòng cuối còn giữ."]],
  answer:[
    ["The driver rotates logs and removes the oldest file when the count exceeds two.","Driver xoay log và bỏ tệp cũ nhất khi vượt hai tệp."],
    ["A count alone cannot trigger rotation. The size is a threshold, so a record can cross it.","Chỉ đặt số tệp chưa kích hoạt xoay vòng. Kích thước là ngưỡng nên một dòng có thể vượt qua đó."],
    ["Ship records elsewhere before local retention expires.","Chuyển bản ghi đi trước khi hết thời hạn giữ tại máy."]],
  hints:[
    ["Look for --log-opt.","Tìm --log-opt."],
    ["Check the final number.","Kiểm số cuối."]],
  mistakes:[
    ["You set only max-file.","Bạn chỉ đặt max-file vì muốn giữ hai tệp. Thật ra cần cả ngưỡng kích thước."],
    ["You expect the first line.","Bạn tìm dòng đầu vì muốn kiểm đủ lượt. Thật ra dòng đó đã hết hạn."]],
  hide:true },
{ kind:"manual",
  title:["A local driver","Driver lưu cục bộ"],
  terms:["Compose"],
  story:["A Compose service sends short status lines. The team wants the local driver with 2m files and three retained files.","Dịch vụ Compose gửi dòng trạng thái ngắn. Nhóm muốn driver local với tệp 2m và giữ ba tệp."],
  lab:"c113b",
  steps:[
    ["Read compose.yaml.","Đọc compose.yaml."],
    ["Set logging.driver and logging.options for sync.","Đặt logging.driver và logging.options cho sync."],
    ["Recreate sync and read its latest status with docker logs.","Tạo lại sync và đọc trạng thái mới nhất bằng docker logs."]],
  answer:[
    ["Local uses its own format and supports docker logs.","Local dùng định dạng riêng và hỗ trợ docker logs."],
    ["Restart keeps the original driver. A raw JSON reader cannot assume the same layout.","Bật lại giữ driver cũ. Trình đọc JSON thô không thể dùng nguyên cách đọc trước đó."],
    ["Check collector compatibility before switching drivers.","Kiểm khả năng tương thích của bộ thu trước khi đổi driver."]],
  hints:[
    ["Quote the option values.","Đặt giá trị tuỳ chọn trong dấu nháy."],
    ["Inspect LogConfig.","Xem LogConfig."]],
  mistakes:[
    ["You edit only YAML.","Bạn chỉ sửa YAML vì đã lưu tệp. Thật ra container chưa đổi."],
    ["You read raw JSON.","Bạn đọc JSON thô vì quen driver cũ. Thật ra local có định dạng riêng."]],
  hide:true },
{ kind:"incident",
  title:["Space still missing","Đĩa vẫn đầy"],
  terms:["inode"],
  story:["An operator removes a huge log path. Disk use stays high and an open-file report shows the same inode held by a writer. A team on a shared host is tracing a full disk. The file was the largest log on that filesystem just before deletion and the writer has never stopped.","Người trực xoá đường dẫn log lớn. Đĩa vẫn đầy và báo cáo tệp mở cho thấy tiến trình ghi còn giữ inode đó. Nhóm trực máy dùng chung đang điều tra đĩa đầy. Trước lúc xoá, tệp đó là log lớn nhất trên phân vùng và tiến trình ghi vẫn chạy liên tục."],
  ask:["What keeps the blocks allocated?","Điều gì khiến các khối đĩa vẫn bị giữ?"],
  answer:[
    ["Unlinking removed a name. The writer still holds the file.","Xoá đường dẫn chỉ gỡ tên. Tiến trình ghi vẫn giữ tệp."],
    ["Tags concern images. DNS and port rules cannot hold the reported inode open.","Tag liên quan tới ảnh. DNS và quy tắc cổng không giữ inode đó mở."],
    ["Preserve needed records and arrange a controlled replacement with rotation.","Giữ bản ghi cần thiết và thay container có kiểm soát với xoay log."]],
  hints:[
    ["What still refers to the file?","Thứ gì còn trỏ tới tệp?"],
    ["Compare name and inode.","So tên và inode."]],
  mistakes:[
    ["You delete again.","Bạn xoá lần nữa vì đĩa vẫn đầy. Thật ra tên đã mất."],
    ["You truncate the path.","Bạn làm rỗng đường dẫn vì muốn lấy lại chỗ. Thật ra tệp mới không phải inode cũ."]],
  options:[
    ["An open file handle","Tay cầm tệp còn mở"],
    ["A stale image tag","Tag ảnh cũ"],
    ["A DNS cache","Cache DNS"],
    ["The container port mapping","Ánh xạ cổng container"]] },
{ kind:"interview",
  title:["A log policy","Chính sách giữ log"],
  terms:["log driver"],
  ask:["How did you choose a log driver for a busy service?","Bạn chọn driver ghi log cho dịch vụ nhiều tải thế nào?"],
  answer:[
    ["I measured the daily output of a search service and checked how the log collector read it. It needed JSON lines, so I kept json-file and set a size and count per service. I also asked the platform team for a safe default for future containers. A short local history saved disk but made older incidents harder to study. We sent logs to a separate store and tested delivery during a collector outage. I checked the new container settings after every replacement.","Em đo lượng log mỗi ngày của dịch vụ tìm kiếm rồi xem bộ thu đọc bằng cách nào. Nó cần từng dòng JSON nên em giữ json-file và đặt kích thước cùng số tệp cho dịch vụ. Em nhờ nhóm nền tảng đặt mặc định an toàn cho container tạo sau này. Giữ ít log tại máy tiết kiệm đĩa nhưng khó điều tra sự cố cũ. Nhóm em gửi log ra kho riêng và thử khi bộ thu gián đoạn. Em kiểm cấu hình sau mỗi lần thay container."]],
  rubric:[
    ["Measures output","Đo đầu ra"],
    ["Checks format","Kiểm định dạng"],
    ["Tests delivery","Thử gửi"]],
  follow:["Does a new default change old containers?","Mặc định mới có đổi container cũ không?"],
  followAnswer:["No. The settings belong to each container at creation.","Không. Cấu hình được gắn với từng container lúc tạo."],
  hints:[
    ["Consider the reader.","Xét bên đọc."],
    ["Name a cost.","Nêu một cái giá."]],
  mistakes:[
    ["You choose local blindly.","Bạn chọn local vì gọn. Thật ra bộ thu có thể cần JSON."],
    ["You rely on defaults.","Bạn tin mặc định vì đã đổi cấu hình. Thật ra container cũ giữ thiết lập trước đó."]] },
]
