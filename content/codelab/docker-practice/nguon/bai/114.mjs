// 11.4
export default [
{ kind:"read",
  title:["A failed gate","Chốt kiểm báo lỗi"],
  terms:["rollback"],
  story:["A shop tries a new price server. Its rollout script waits for health and records the command status.","Cửa hàng thử máy chủ báo giá mới. Script phát hành chờ kết quả sức khoẻ rồi ghi mã trả về của lệnh."],
  ask:["Which result makes the script return to the previous price server instead of recording the candidate as the new release?","Kết quả nào khiến script quay về máy chủ báo giá cũ thay vì ghi nhận bản thử là bản phát hành mới?"],
  answer:[
    ["The service started but failed its healthcheck. The wait command returned nonzero.","Dịch vụ đã chạy nhưng trượt healthcheck. Lệnh chờ trả mã khác 0."],
    ["A missing image or busy port would block startup. The output says nothing about a moved tag.","Thiếu ảnh hoặc bận cổng sẽ chặn khởi động. Kết quả không cho thấy tag đã đổi đích."],
    ["Keep the last verified release until the new one passes.","Giữ bản đã kiểm trước đó tới khi bản mới qua chốt."]],
  hints:[
    ["Read the last status.","Đọc trạng thái cuối."],
    ["Did the service start?","Dịch vụ đã bật chưa?"]],
  mistakes:[
    ["You trust up.","Bạn tin up vì container đã chạy. Thật ra phép kiểm còn thất bại."],
    ["You change the old tag.","Bạn đổi tag cũ vì muốn thử lại. Thật ra cần giữ bản tốt."]],
  options:[
    ["The health gate failed","Chốt sức khoẻ thất bại"],
    ["The image is missing","Ảnh chưa có"],
    ["The host port is occupied","Cổng máy đang bận"],
    ["The old tag moved","Tag cũ đổi đích"]],
  show:"c114a#bad" },
{ kind:"predict",
  title:["A gap in sales","Khoảng trống giữa hai bản"],
  terms:[],
  story:["A shop has one API instance on a fixed port. Compose stops it before starting its replacement. The new server takes two seconds to listen and clients do not retry. The team plans to measure the number of lost requests by sending one probe every tenth of a second throughout the rollout.","Cửa hàng có một API trên cổng cố định. Compose dừng bản cũ trước khi chạy bản thay thế. Máy chủ mới mất hai giây mới nghe và khách không thử lại. Nhóm định đếm yêu cầu thất bại bằng cách gọi thử mỗi phần mười giây trong suốt lượt phát hành."],
  ask:["What happens to a request in that gap?","Yêu cầu đến trong khoảng trống đó sẽ ra sao?"],
  answer:[
    ["There is a period with no listener.","Có khoảng thời gian không ai nghe cổng."],
    ["Compose does not buffer traffic. The old instance has stopped and the new one is still starting.","Compose không giữ yêu cầu trong bộ đệm. Bản cũ đã dừng còn bản mới đang khởi động."],
    ["Measure errors during rollout before promising uninterrupted service.","Đo lỗi trong lúc thay bản trước khi hứa phục vụ liên tục."]],
  hints:[
    ["Count listeners.","Đếm bên đang nghe."],
    ["Who accepts traffic?","Ai nhận yêu cầu?"]],
  mistakes:[
    ["You trust wait.","Bạn tin wait vì lệnh chờ khoẻ. Thật ra khách vẫn gọi trong lúc chờ."],
    ["You trust graceful stop.","Bạn tin dừng êm vì yêu cầu cũ đã xong. Thật ra yêu cầu mới vẫn có thể rơi."]],
  options:[
    ["It can fail","Có thể thất bại"],
    ["Compose queues it","Compose xếp hàng đợi"],
    ["The old API answers","API cũ trả lời"],
    ["The new API answers immediately","API mới trả lời ngay"]] },
{ kind:"order",
  title:["A verified release","Bản phát hành đã kiểm"],
  terms:["CI"],
  story:["A team has built a commit image in CI. Its release checklist requires a smoke run, publication, server download and replacement without a build.","Nhóm đã dựng ảnh theo commit trong CI. Quy trình yêu cầu chạy thử, công bố, tải về máy chủ rồi thay bản mà không dựng lại."],
  ask:["Order the commands by that checklist.","Xếp lệnh theo quy trình trên."],
  answer:[
    ["The smoke run tests the artifact before publication. The server pulls that same tag.","Lượt thử kiểm ảnh trước khi công bố. Máy chủ kéo đúng tag đó."],
    ["Pulling first risks an older image. Building on the server changes the artifact and consumes resources.","Kéo trước dễ lấy ảnh cũ. Dựng trên máy chủ làm đổi sản phẩm và tốn tài nguyên."],
    ["Record the deployed commit after a successful probe.","Ghi commit đang chạy sau khi thử thành công."]],
  hints:[
    ["Which step runs in CI first?","Bước nào chạy đầu tiên ở CI?"],
    ["Which step swaps containers?","Bước nào thay container?"]],
  mistakes:[
    ["You deploy before testing.","Bạn triển khai trước vì dựng đã xanh. Thật ra ảnh có thể lỗi khi chạy."],
    ["You build again.","Bạn dựng lại vì muốn chắc mới. Thật ra bản đó chưa được kiểm."]],
  steps:["docker run --rm shop:4e2a ./smoke","docker push shop:4e2a","docker compose pull api","docker compose up -d --no-build --wait api"] },
{ kind:"manual",
  title:["A safe return","Đường về bản tốt"],
  terms:["rollback"],
  story:["A price server has two local images. The team wants rollback when the candidate fails health. The old tag is in deployed.txt.","Máy chủ báo giá có hai ảnh cục bộ. Nhóm muốn quay lui khi bản thử trượt sức khoẻ. Tag cũ nằm trong deployed.txt."],
  lab:"c114a",
  steps:[
    ["Read compose.yaml and deploy.sh. The local tags are good and bad.","Đọc compose.yaml và deploy.sh. Hai tag trên máy là good và bad."],
    ["Finish deploy.sh so it waits for health and restores the saved tag after failure.","Hoàn thiện deploy.sh để chờ sức khoẻ rồi phục hồi tag đã lưu nếu lỗi."],
    ["Run bash deploy.sh bad. Keep the good tag and return failure for the rejected release.","Chạy bash deploy.sh bad. Giữ tag tốt và trả lỗi cho lượt phát hành bị từ chối."]],
  answer:[
    ["The candidate fails the probe. The script must restore the old image and still report failure.","Bản thử trượt phép kiểm. Script cần phục hồi ảnh cũ và vẫn báo lỗi."],
    ["Writing the tag early loses the recovery point. A restart reuses the bad image.","Ghi tag sớm làm mất mốc phục hồi. Bật lại vẫn dùng ảnh lỗi."],
    ["Check the restored service before ending the incident.","Kiểm dịch vụ đã phục hồi trước khi kết thúc sự cố."]],
  hints:[
    ["Read the exit status of up.","Đọc mã trả về của up."],
    ["Keep the original tag until success.","Giữ tag ban đầu tới khi thành công."]],
  mistakes:[
    ["You overwrite the file.","Bạn ghi đè tệp vì đã chọn bản mới. Thật ra chưa biết nó hoạt động."],
    ["You return zero.","Bạn trả 0 vì đã phục hồi. Thật ra lượt phát hành vẫn thất bại."]],
  hide:true },
{ kind:"manual",
  title:["Finish the invoice","Hoàn tất hoá đơn"],
  terms:["SIGTERM"],
  story:["An invoice server must finish a pending request on SIGTERM. Its current handler exits immediately.","Máy chủ hoá đơn phải hoàn tất yêu cầu đang xử lý khi nhận SIGTERM. Hàm hiện tại thoát ngay."],
  lab:"c114b",
  steps:[
    ["Read server.js and compose.yaml.","Đọc server.js và compose.yaml."],
    ["Use server.close to drain requests and allow five seconds of grace.","Dùng server.close để xử lý nốt yêu cầu và cho năm giây chờ dừng."],
    ["Recreate api and run bash probe.sh to stop it during a request.","Tạo lại api rồi chạy bash probe.sh để dừng giữa một yêu cầu."]],
  answer:[
    ["Closing the listener stops new work and waits for existing requests.","Đóng bên nghe giúp ngừng nhận việc mới và chờ yêu cầu hiện tại."],
    ["Immediate exit drops the response. A longer grace period alone cannot help a process that exits early.","Thoát ngay làm mất phản hồi. Chỉ tăng thời gian chờ không cứu được tiến trình tự thoát sớm."],
    ["Measure drain time under load before choosing the production timeout.","Đo thời gian xử lý nốt khi có tải trước khi chọn hạn chờ thật."]],
  hints:[
    ["Read the signal callback.","Đọc hàm xử lý tín hiệu."],
    ["Find stop_grace_period.","Tìm stop_grace_period."]],
  mistakes:[
    ["You sleep before exit.","Bạn chờ cố định vì muốn đủ thời gian. Thật ra có yêu cầu lâu hơn."],
    ["You stop first.","Bạn dừng trước vì muốn kiểm nhanh. Thật ra cần có yêu cầu đang chạy."]],
  hide:true },
{ kind:"incident",
  title:["Two release buttons","Hai nút phát hành"],
  terms:["CI"],
  difficulty:"HARD",
  story:["Two CI jobs deploy to one host and both edit its proxy file. One replaces the API and the other replaces the worker. The second starts in the middle of the first swap. The team needs both jobs to finish in sequence.","Hai tác vụ CI triển khai lên cùng máy và cùng sửa tệp proxy. Một lượt thay API, lượt kia thay worker. Lượt sau bắt đầu khi lượt đầu đang thay container. Nhóm cần cả hai chạy xong theo thứ tự."],
  ask:["Which change prevents this race while allowing both deployment jobs to finish on the shared server?","Thay đổi nào ngăn cuộc đua mà vẫn cho phép cả hai lượt triển khai hoàn thành trên máy chủ dùng chung?"],
  answer:[
    ["Both jobs must acquire the same lock before changing the host.","Cả hai phải lấy cùng khoá trước khi sửa máy."],
    ["Cancellation interrupts a swap. Per-commit locks and different tags still allow overlap.","Huỷ làm gián đoạn lượt thay. Khoá riêng theo commit và tag khác nhau vẫn cho phép chạy chồng."],
    ["Use a shared concurrency group with cancellation off and check queue rules for more than two jobs.","Dùng nhóm concurrency chung, tắt huỷ lượt đang chạy và kiểm quy tắc xếp hàng khi có hơn hai lượt."]],
  hints:[
    ["What resource is shared?","Tài nguyên nào dùng chung?"],
    ["Does the first job have to finish?","Lượt đầu có cần xong không?"]],
  mistakes:[
    ["You lock by tag.","Bạn khoá theo tag vì muốn tách từng bản. Thật ra cả hai cùng sửa một máy."],
    ["You cancel early.","Bạn huỷ lượt đầu vì muốn bản mới lên nhanh. Thật ra máy có thể đang thay dở."]],
  options:[
    ["Share a deployment lock","Dùng chung khoá triển khai"],
    ["Cancel the running job","Huỷ lượt đang chạy"],
    ["Use a lock per commit","Dùng khoá riêng từng commit"],
    ["Use a different tag for each image","Dùng tag khác nhau cho từng ảnh"]] },
{ kind:"interview",
  title:["A column across releases","Một cột qua nhiều bản"],
  terms:["rollback"],
  ask:["How did you keep rollback possible during a schema change?","Bạn giữ khả năng quay lui thế nào khi đổi cấu trúc bảng?"],
  answer:[
    ["I needed to rename a column used by both an API and a worker. I added the new column first and shipped code that wrote both names. We copied old values in batches and compared them before switching reads. That took more storage and extra writes, but we could still return to the previous application. Only after the rollback window closed did we remove the old column. I kept the migration separate from the application swap and tested both releases against the expanded schema.","Em cần đổi tên cột mà cả API và worker đều dùng. Em thêm cột mới trước rồi phát hành mã ghi cả hai cột. Nhóm chép dữ liệu cũ theo lô và đối chiếu trước khi chuyển bên đọc. Cách này tốn chỗ và thêm lượt ghi nhưng vẫn quay lại được ứng dụng trước. Hết thời hạn quay lui nhóm em mới bỏ cột cũ. Em tách migration khỏi bước thay ứng dụng và thử cả hai bản trên cấu trúc đã mở rộng."]],
  rubric:[
    ["Keeps old reads","Giữ đường đọc cũ"],
    ["Tests compatibility","Thử tương thích"],
    ["Delays removal","Hoãn xoá"]],
  follow:["What if the column has already gone?","Nếu cột cũ đã mất thì sao?"],
  followAnswer:["Stop and review recovery with the database owner. Replacing code cannot restore the column.","Dừng và cùng người phụ trách dữ liệu xem cách phục hồi. Thay mã không lấy lại được cột."],
  hints:[
    ["Name both readers.","Nêu cả hai bên đọc."],
    ["Consider the old code.","Xét mã cũ."]],
  mistakes:[
    ["You drop early.","Bạn xoá sớm vì bản mới đã chạy. Thật ra worker cũ có thể còn dùng cột."],
    ["You roll back blindly.","Bạn quay lui ngay vì đã có ảnh cũ. Thật ra cấu trúc bảng có thể đã đổi."]] },
]
