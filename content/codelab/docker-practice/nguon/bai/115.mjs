// 11.5
export default [
{ kind:"read",
  title:["A detached archive","Kho lưu trữ rời"],
  terms:["volume"],
  story:["A lab keeps a named volume for monthly records. Its last reader is gone and the operator checks the volume list.","Lab giữ volume có tên cho hồ sơ tháng. Bên đọc cuối đã bị xoá và người trực xem danh sách volume."],
  ask:["What does the dangling filter prove about the monthly archive that the operator found?","Bộ lọc dangling chứng minh được điều gì về kho hồ sơ tháng mà người trực tìm thấy?"],
  answer:[
    ["Dangling measures references from containers.","Dangling xét liên kết từ container."],
    ["It says nothing about contents, backup status or business value.","Nó không cho biết nội dung, tình trạng sao lưu hay giá trị dữ liệu."],
    ["Ask the owner before deleting detached storage.","Hỏi chủ dữ liệu trước khi xoá kho đã tách."]],
  hints:[
    ["Look at the filter.","Xem bộ lọc."],
    ["Who last used the archive?","Ai dùng kho lần cuối?"]],
  mistakes:[
    ["You delete it.","Bạn xoá ngay vì thấy dangling. Thật ra kho có thể còn dữ liệu."],
    ["You infer a backup.","Bạn tin đã sao lưu vì bên đọc đã mất. Thật ra hai việc độc lập."]],
  options:[
    ["No container uses it","Không container nào dùng nó"],
    ["The volume is empty","Volume trống"],
    ["A backup exists","Đã có bản sao"],
    ["The data is obsolete","Dữ liệu đã hết hạn"]],
  show:"c115a#data" },
{ kind:"predict",
  title:["A deadline for free space","Hạn chót dọn đĩa"],
  terms:[],
  story:["A disk has 12 GiB free and the only change is a steady write rate of 2 GiB per hour. The team has a maintenance window but can move it forward. The storage provider needs three full hours to add space.","Đĩa còn 12 GiB và thay đổi duy nhất là tốc độ ghi đều 2 GiB mỗi giờ. Nhóm đã hẹn bảo trì nhưng có thể làm sớm hơn. Bên cung cấp kho lưu trữ cần đủ ba giờ để thêm dung lượng."],
  ask:["How long can the operator wait before starting maintenance if the work must finish strictly before the disk runs out of space?","Người trực có thể chờ đến khi nào mới bắt đầu bảo trì nếu công việc phải hoàn tất trước lúc đĩa hết chỗ?"],
  answer:[
    ["The disk fills in six hours. Subtract three hours and allow a margin.","Đĩa đầy sau sáu giờ. Trừ ba giờ rồi chừa dư thời gian."],
    ["Starting at three finishes at exhaustion. Five and six are even later.","Bắt đầu lúc ba giờ thì xong đúng lúc đầy. Năm và sáu còn muộn hơn."],
    ["Alert on time remaining as well as percentage.","Cảnh báo theo thời gian còn lại lẫn phần trăm."]],
  hints:[
    ["Divide free space by rate.","Chia chỗ trống cho tốc độ ghi."],
    ["Allow time for the fix.","Chừa thời gian xử lý."]],
  mistakes:[
    ["You wait for a percentage.","Bạn chờ đủ phần trăm vì đã có ngưỡng. Thật ra tốc độ tăng cũng quan trọng."],
    ["You start at three hours.","Bạn bắt đầu lúc ba giờ vì vừa đủ thời gian. Thật ra yêu cầu phải xong trước."]],
  options:[
    ["Before three hours pass","Trước khi hết ba giờ"],
    ["After exactly three hours","Đúng sau ba giờ"],
    ["After five hours","Sau năm giờ"],
    ["At six hours","Lúc đủ sáu giờ"]] },
{ kind:"order",
  title:["A cleanup record","Biên bản dọn đĩa"],
  terms:[],
  story:["A shared host has old build cache and detached volumes. The operator must measure the disk, read Docker totals, inspect individual entries and ask the owner about one archive. The filesystem containing the Docker data root is the one reporting low space. The archive is named archive and its owner is recorded in a label.","Máy dùng chung có cache dựng cũ và volume đã tách. Người trực cần đo đĩa, đọc tổng Docker, xem chi tiết rồi hỏi chủ một kho lưu trữ. Phân vùng chứa thư mục dữ liệu Docker đang báo sắp đầy. Kho tên archive và người phụ trách được ghi trong một nhãn."],
  ask:["Order the investigation.","Xếp các bước điều tra."],
  answer:[
    ["The first command checks the filesystem. Docker totals and details narrow the search before reading archive labels.","Lệnh đầu kiểm hệ thống tệp. Tổng và chi tiết của Docker thu hẹp phạm vi trước khi xem nhãn archive."],
    ["The Docker summary misses other disk users. Volume metadata alone cannot show the whole trend.","Bảng tổng Docker bỏ sót phần đĩa khác. Riêng thông tin volume không cho thấy toàn cảnh."],
    ["Check the actual data root on hosts with a custom layout.","Kiểm thư mục dữ liệu thật trên máy có bố trí riêng."]],
  hints:[
    ["Start with the filesystem.","Bắt đầu từ hệ thống tệp."],
    ["Find the detailed view.","Tìm chế độ chi tiết."]],
  mistakes:[
    ["You start with archive.","Bạn xem archive trước vì nghi kho quá lớn. Thật ra chưa biết đĩa nào đầy."],
    ["You trust totals.","Bạn tin bảng tổng vì có số thu hồi. Thật ra chưa biết thứ nào được phép xoá."]],
  steps:["df -h /var/lib/docker","docker system df","docker system df -v","docker volume inspect archive"] },
{ kind:"manual",
  title:["A disposable copy","Bản sao được phép bỏ"],
  terms:["volume"],
  story:["A lab has a detached volume for records and one for scratch work with the same label. The owner approved deletion of the scratch copy only.","Lab có hai volume đã tách mang cùng nhãn. Chủ dữ liệu chỉ cho xoá bản tạm."],
  lab:"c115a",
  steps:[
    ["List volumes with label dkp.lab=c115a.","Liệt kê volume có nhãn dkp.lab=c115a."],
    ["Inspect both names and remove only dkp-c115a-scratch.","Kiểm hai tên và chỉ xoá dkp-c115a-scratch."],
    ["Verify that dkp-c115a-archive remains.","Xác nhận dkp-c115a-archive vẫn còn."]],
  answer:[
    ["The exact name selects the approved volume. The common label defines ownership only.","Tên chính xác chọn volume được duyệt. Nhãn chung chỉ cho biết quyền sở hữu."],
    ["Both are detached. Deleting by that property would also take the archive.","Cả hai đều đã tách. Xoá theo đặc điểm đó sẽ mất cả kho lưu trữ."],
    ["Keep approval separate from technical eligibility.","Phân biệt được phép xoá với có thể xoá về kỹ thuật."]],
  hints:[
    ["Compare names.","So tên."],
    ["Inspect labels first.","Xem nhãn trước."]],
  mistakes:[
    ["You select both.","Bạn chọn cả hai vì cùng nhãn. Thật ra chỉ bản tạm được duyệt."],
    ["You remove the archive.","Bạn xoá kho vì không còn bên đọc. Thật ra dữ liệu vẫn cần."]],
  hide:true },
{ kind:"manual",
  title:["A missing heartbeat","Nhịp tim vắng mặt"],
  terms:["heartbeat"],
  story:["A nightly check must write a local heartbeat only after a backup exists and a service answers. Setup provides a test service and a sample backup.","Phép kiểm ban đêm chỉ được ghi nhịp tim tại máy khi có bản sao lưu và dịch vụ trả lời. Setup cấp dịch vụ thử và bản sao mẫu."],
  lab:"c115b",
  steps:[
    ["Read monitor.sh. Its arguments are the backup file and URL. Use backup.dump and http://127.0.0.1:28115/ for a valid test.","Đọc monitor.sh. Hai đối số là tệp sao lưu và URL. Dùng backup.dump và http://127.0.0.1:28115/ cho lượt thử hợp lệ."],
    ["Require a nonempty file and an HTTP success before writing ok to pulse.txt.","Đòi tệp có dữ liệu và HTTP thành công trước khi ghi ok vào pulse.txt."],
    ["Return failure and leave no pulse on either error. Try both cases.","Trả lỗi và không để lại nhịp khi một trong hai phép kiểm hỏng. Thử cả hai."]],
  answer:[
    ["A pulse means both checks passed. Clear the previous result before testing.","Nhịp báo cả hai phép kiểm đã qua. Xoá kết quả cũ trước khi thử."],
    ["A file can be empty and curl can return zero for a 404 without -f.","Tệp có thể rỗng và curl có thể trả 0 khi gặp 404 nếu thiếu -f."],
    ["In production an outside monitor must detect missing pulses too.","Khi chạy thật cần bộ giám sát bên ngoài phát hiện cả lúc mất nhịp."]],
  hints:[
    ["Use test -s.","Dùng test -s."],
    ["What happens on HTTP 404?","Mã HTTP 404 gây chuyện gì?"]],
  mistakes:[
    ["You touch the file early.","Bạn tạo nhịp sớm vì muốn báo đã chạy. Thật ra chưa biết kết quả."],
    ["You check existence.","Bạn chỉ kiểm tồn tại vì đã có tên. Thật ra tệp có thể trống."]],
  hide:true },
{ kind:"incident",
  title:["A green dashboard","Bảng theo dõi xanh"],
  terms:["healthcheck"],
  story:["A shop has healthy containers and a green healthcheck. After release, anonymous users get 404 on a new report that should require login with 401.","Cửa hàng có container khoẻ và healthcheck xanh. Sau phát hành, khách chưa đăng nhập nhận 404 ở báo cáo mới vốn phải trả 401."],
  ask:["Which alert would catch this first?","Cảnh báo nào bắt được lỗi này sớm nhất?"],
  answer:[
    ["The report probe tests the exact user path and expected status.","Phép thử báo cáo kiểm đúng đường của khách và mã mong đợi."],
    ["CPU, process presence and backup age can all look normal while a route is missing.","CPU, tiến trình và tuổi bản sao đều có thể bình thường khi thiếu tuyến."],
    ["Test a representative route for each feature after release.","Thử một tuyến đại diện cho từng tính năng sau phát hành."]],
  hints:[
    ["What did the customer see?","Khách thấy gì?"],
    ["Which response should replace it?","Phản hồi nào đáng lẽ xuất hiện?"]],
  mistakes:[
    ["You alert on CPU.","Bạn báo theo CPU vì dễ đo. Thật ra lỗi có thể xảy ra khi máy rảnh."],
    ["You accept any HTTP response.","Bạn chấp nhận mọi phản hồi vì máy đã trả lời. Thật ra 404 vẫn là lỗi."]],
  options:[
    ["Probe the report for 401","Gọi báo cáo và đòi mã 401"],
    ["Alert when CPU exceeds 80 percent","Báo khi CPU vượt 80 phần trăm"],
    ["Check the proxy process","Kiểm tiến trình proxy"],
    ["Check the backup age","Kiểm tuổi bản sao lưu"]] },
{ kind:"incident",
  title:["The largest number","Con số lớn nhất"],
  terms:["volume"],
  difficulty:"HARD",
  story:["A build host has 18 GiB of unused cache older than the agreed retention window. A detached volume holds 25 GiB of customer data and the last working release occupies 4 GiB. The team needs 10 GiB now and the cache belongs to its dedicated builder.","Máy dựng có 18 GiB cache chưa dùng đã quá hạn giữ. Một volume đã tách chứa 25 GiB dữ liệu khách và bản chạy tốt gần nhất chiếm 4 GiB. Nhóm cần 10 GiB ngay và cache thuộc bộ dựng riêng của nhóm."],
  ask:["Which set should the owner review for removal first?","Người phụ trách nên duyệt nhóm tài nguyên nào để lấy lại đủ 10 GiB mà vẫn giữ được dữ liệu của khách và bản dùng để quay lui?"],
  answer:[
    ["The expired cache is large enough and belongs to a known builder. Check what is reclaimable there before cleanup.","Cache quá hạn đủ lớn và thuộc bộ dựng đã biết. Hãy kiểm phần có thể thu hồi ở đó trước khi dọn."],
    ["The volume contains customer data. The release is too small and needed for recovery. Other teams may rely on their images.","Volume chứa dữ liệu khách. Bản phát hành vừa quá nhỏ vừa cần để phục hồi. Nhóm khác có thể cần ảnh của họ."],
    ["Compare the space actually freed with the target and keep a record of the selection.","So chỗ thực sự lấy lại được với mục tiêu rồi lưu danh sách đã chọn."]],
  hints:[
    ["Compare age and ownership.","So tuổi và quyền sở hữu."],
    ["Which resource can be rebuilt?","Tài nguyên nào dựng lại được?"]],
  mistakes:[
    ["You choose the largest entry.","Bạn chọn mục lớn nhất vì muốn lấy nhiều chỗ. Thật ra kho đó có dữ liệu khách."],
    ["You remove all images.","Bạn xoá mọi ảnh vì muốn dọn một lượt. Thật ra máy có nhiều nhóm dùng."]],
  options:[
    ["Expired cache on that builder","Cache quá hạn của bộ dựng đó"],
    ["Every volume without a container","Mọi volume không còn container"],
    ["The last working release and its old tags","Bản chạy tốt gần nhất cùng các tag cũ"],
    ["All images on the shared host","Mọi ảnh trên máy dùng chung"]] },
{ kind:"interview",
  title:["A cleanup schedule","Lịch dọn cho máy dùng chung"],
  terms:[],
  ask:["How did you keep a shared build host from filling up?","Bạn giữ máy dựng dùng chung khỏi đầy đĩa thế nào?"],
  answer:[
    ["I tracked disk use for a week and found that builds left most of the growth in cache. I agreed on a retention window with the team and assigned a separate builder to that workload. We kept recent layers and release images for fast recovery. That used more disk and old branches took longer to build after cleanup. I recorded space before and after each run and sent a success signal outside the host. A missed signal alerted us when the schedule stopped running.","Em theo dõi đĩa một tuần và thấy phần tăng chủ yếu nằm ở cache dựng. Em thống nhất thời hạn giữ với nhóm rồi dành riêng một bộ dựng cho công việc đó. Nhóm giữ tầng mới và ảnh phát hành để phục hồi nhanh. Cách này tốn đĩa hơn và nhánh cũ dựng lâu hơn sau khi dọn. Em ghi chỗ trống trước và sau mỗi lượt rồi gửi tín hiệu thành công ra ngoài máy. Mất tín hiệu thì nhóm biết lịch dọn đã ngừng."]],
  rubric:[
    ["Tracks growth","Theo dõi mức tăng"],
    ["Scopes cleanup","Giới hạn phạm vi"],
    ["Reports success","Báo thành công"]],
  follow:["Why not delete all unused images?","Sao không xoá hết ảnh chưa dùng?"],
  followAnswer:["An unused image can be the only local copy of a working release.","Ảnh chưa dùng có thể là bản chạy tốt duy nhất còn trên máy."],
  hints:[
    ["Name the owner.","Nêu chủ tài nguyên."],
    ["Consider a missed run.","Xét một lượt bị bỏ lỡ."]],
  mistakes:[
    ["You delete by age alone.","Bạn xoá theo tuổi vì dễ lọc. Thật ra dữ liệu cũ có thể còn cần."],
    ["You report errors only.","Bạn chỉ báo lỗi vì muốn ít thông báo. Thật ra lịch ngừng chạy sẽ im lặng."]] },
]
