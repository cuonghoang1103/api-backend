// 16.2
export default [
{ kind:"read",
  title:["Two networks","Hai mạng"],
  terms:[],
  story:["The clinic proxy joins front only. The database joins back only and the API currently joins front only. An operator reads the merged model after the API fails to resolve db.","Proxy phòng khám chỉ vào front. Cơ sở dữ liệu chỉ vào back và API hiện chỉ vào front. Người vận hành xem mô hình đã gộp sau khi API không phân giải được db."],
  ask:["Which change keeps the proxy isolated?","Đổi gì để proxy vẫn bị cách ly?"],
  answer:[
    ["API needs a shared network with db while retaining front.","API cần chung mạng với db và vẫn giữ front."],
    ["Moving db or the proxy together exposes db to the proxy. Publishing a port does not fix DNS.","Cho db và proxy chung mạng làm lộ db với proxy. Mở cổng không sửa DNS."],
    ["Use internal back to limit direct outbound access.","Đặt back là internal để hạn chế truy cập trực tiếp ra ngoài."]],
  hints:[
    ["Find common networks","Tìm mạng chung"],
    ["Which service bridges requests?","Dịch vụ nào chuyển yêu cầu?"]],
  mistakes:[
    ["You publish db. The name stays unresolved.","Bạn mở cổng db vì cần kết nối. Thật ra tên vẫn chưa phân giải."],
    ["You move db to front. The proxy can reach it.","Bạn dời db sang front vì API ở đó. Thật ra proxy cũng tới được."]],
  options:[
    ["Add back to API","Thêm back cho API"],
    ["Add front to db","Thêm front cho db"],
    ["Add back to the proxy","Thêm back cho proxy"],
    ["Publish the database port","Công bố cổng cơ sở dữ liệu"]],
  show:"c162a#doc" },
{ kind:"predict",
  title:["A stray mailbox","Hộp thư còn sót"],
  terms:[],
  story:["The clinic team runs dev with Mailpit. It then starts prod using explicit base and prod files with the same project name and no orphan removal. The operator wants to know whether the development mailbox can still receive requests after this switch. No one has removed the container by hand.","Nhóm đặt lịch chạy dev có Mailpit. Sau đó họ bật prod bằng hai tệp nền và prod cùng tên dự án, không yêu cầu dọn dịch vụ mồ côi. Người trực muốn biết hộp thư dev còn nhận yêu cầu sau khi đổi cấu hình không. Chưa ai xoá container bằng tay."],
  ask:["What happens to Mailpit?","Container Mailpit sẽ ra sao?"],
  answer:[
    ["The service is absent from the new model but its container can remain.","Dịch vụ vắng trong mô hình mới nhưng container có thể còn."],
    ["Compose warns instead of assuming removal. It does not rewrite files or configure a relay.","Compose cảnh báo thay vì tự xoá. Nó không viết lại tệp hay cấu hình máy gửi."],
    ["Use distinct project names for dev and prod.","Dùng tên dự án riêng cho dev và prod."]],
  hints:[
    ["Compare project names","So tên dự án"],
    ["Check the service list","Kiểm danh sách dịch vụ"]],
  mistakes:[
    ["You trust the new file. Old containers can remain.","Bạn tin tệp mới vì đã bỏ Mailpit. Thật ra container cũ vẫn có thể còn."],
    ["You use plain up. It loads dev overrides.","Bạn gõ up trần vì tiện. Thật ra nó nạp tệp ghi đè dev."]],
  options:[
    ["It can keep running as an orphan","Có thể chạy tiếp dưới dạng mồ côi"],
    ["It is removed automatically","Tự bị xoá"],
    ["It becomes the production relay","Thành máy gửi thư thật"],
    ["It joins the prod file","Được thêm vào tệp prod"]] },
{ kind:"order",
  title:["A fresh schema","Cấu trúc bảng mới"],
  terms:[],
  story:["The clinic stack has a healthy database gate and a one-off migration. The web app depends on a healthy API. The migration depends on db, and API depends on successful completion of the migration. The proxy waits for web.","Bộ đặt lịch có chốt chờ cơ sở dữ liệu khoẻ và migration chạy một lần. Web chờ API khoẻ. Migration chờ db, API chờ migration hoàn tất thành công. Proxy đợi web."],
  ask:["Order the four milestones before proxy startup.","Xếp bốn mốc theo đúng điều kiện chờ của từng dịch vụ trước khi bật proxy."],
  answer:[
    ["The migration needs db and the API needs successful completion. Web waits for API.","Migration cần db và API cần migration thành công. Web chờ API."],
    ["Starting the migration is too early for API. A healthy db alone says nothing about schema version.","Migration vừa bật thì còn quá sớm cho API. Chỉ biết db khoẻ thì chưa biết phiên bản bảng."],
    ["Use the CLI in the image for the migration.","Dùng CLI có sẵn trong ảnh để chạy migration."]],
  hints:[
    ["Follow dependencies","Theo phụ thuộc"],
    ["Find the job that exits","Tìm tác vụ thoát"]],
  mistakes:[
    ["You wait for migrate health. It should exit.","Bạn chờ migrate khoẻ vì quen dịch vụ. Thật ra nó cần thoát."],
    ["You order YAML. Conditions determine startup.","Bạn xếp YAML vì muốn bật theo thứ tự. Thật ra điều kiện mới quyết định."]],
  steps:["db: healthy","migrate: exited 0","api: healthy","web: healthy"] },
{ kind:"manual",
  title:["A private schema job","Tác vụ đổi bảng nội bộ"],
  terms:[],
  story:["The clinic API must reach both networks. Its schema job must finish successfully before the API starts. Edit the base file only.","API đặt lịch cần tới cả hai mạng. Tác vụ đổi bảng phải xong thành công trước lúc API bật. Chỉ sửa tệp nền."],
  answer:[
    ["The API sits between networks. The completion condition checks the job result.","API nằm giữa hai mạng. Điều kiện hoàn tất kiểm kết quả tác vụ."],
    ["Started allows queries during migration. Internal alone does not block API access through front.","Started cho truy vấn giữa lúc đổi bảng. Internal không chặn API ra ngoài qua front."],
    ["Keep the database on back only.","Chỉ để cơ sở dữ liệu ở back."]],
  hints:[
    ["Trace the API","Theo dấu API"],
    ["Check the job exit","Kiểm lúc tác vụ thoát"]],
  mistakes:[
    ["You join db to front. It exposes the database.","Bạn nối db vào front vì muốn dễ gọi. Thật ra cơ sở dữ liệu bị lộ."],
    ["You use started. The schema may be incomplete.","Bạn dùng started vì muốn nhanh. Thật ra bảng có thể chưa xong."]],
  lab:"c162a",
  hide:true,
  steps:[
    ["Attach api to front and back.","Nối api vào front và back."],
    ["Set the migrate dependency to service_completed_successfully.","Đặt điều kiện chờ migrate là service_completed_successfully."],
    ["Mark back internal and check the model.","Đặt back là internal rồi kiểm mô hình."]] },
{ kind:"manual",
  title:["A production override","Tệp ghi đè cho production"],
  terms:[],
  story:["The clinic API has a 256 MiB limit and a log budget of three files of 10 MB. The team wants automatic recovery unless an operator stops it.","API đặt lịch có trần 256 MiB và ngân sách log ba tệp 10 MB. Nhóm muốn tự bật lại trừ khi người vận hành đã dừng."],
  answer:[
    ["The override adds runtime limits and uses the logging anchor.","Tệp ghi đè thêm giới hạn lúc chạy và dùng neo cấu hình log."],
    ["A plain config misses prod.yaml. Restart belongs on the long-running API.","Config trần bỏ sót prod.yaml. Restart dành cho API chạy lâu dài."],
    ["After deployment inspect HostConfig to check actual settings.","Sau khi triển khai hãy xem HostConfig để kiểm thiết lập thật."]],
  hints:[
    ["Find the anchor","Tìm neo"],
    ["Read the units","Đọc đơn vị"]],
  mistakes:[
    ["You edit only the base. The override wins.","Bạn chỉ sửa tệp nền vì có api. Thật ra tệp ghi đè được ưu tiên."],
    ["You set restart on migration. It can repeat.","Bạn đặt restart cho migration vì muốn an toàn. Thật ra tác vụ có thể lặp."]],
  lab:"c162b",
  hide:true,
  steps:[
    ["Edit `prod.yaml` and set restart to unless-stopped.","Sửa `prod.yaml` và đặt restart thành unless-stopped."],
    ["Set `mem_limit: 256m` and the log options to 10m and 3.","Đặt `mem_limit: 256m` và tuỳ chọn log thành 10m và 3."],
    ["Validate with `docker compose -f compose.yaml -f prod.yaml config`.","Kiểm bằng `docker compose -f compose.yaml -f prod.yaml config`."]] },
{ kind:"incident",
  title:["A surprising restart","Bật lại ngoài dự tính"],
  terms:[],
  story:["A reviewer expects the clinic API to stay stopped after a manual stop and daemon restart. The draft has a different policy.","Người duyệt muốn API đặt lịch vẫn dừng sau khi dừng tay rồi bật lại daemon. Bản nháp dùng chính sách khác."],
  ask:["Which policy also handles crashes?","Chính sách nào còn xử lý được lúc sập?"],
  answer:[
    ["Unless-stopped restarts after crashes but respects a manual stop across daemon restarts.","Unless-stopped bật lại sau khi sập nhưng tôn trọng lần dừng tay qua lúc bật lại daemon."],
    ["Always can restart after daemon startup. On-failure misses daemon restarts and no disables recovery.","Always có thể bật lại khi daemon lên. On-failure bỏ qua lúc daemon bật lại và no tắt phục hồi."],
    ["Apply the policy to the recreated service.","Áp chính sách cho dịch vụ được tạo lại."]],
  hints:[
    ["Read restart","Đọc restart"],
    ["Who stopped it?","Ai dừng?"]],
  mistakes:[
    ["You choose always. Manual stops can be undone.","Bạn chọn always vì muốn tự hồi phục. Thật ra lần dừng tay có thể bị đảo."],
    ["You edit YAML only. Existing settings may remain.","Bạn chỉ sửa YAML vì thấy đúng. Thật ra thiết lập đang chạy có thể còn."]],
  options:["unless-stopped","always","on-failure","no"],
  show:"c162b#loi" },
{ kind:"incident",
  title:["The missing probe","Phép kiểm bị thiếu"],
  terms:[],
  story:["The clinic web service waits for a healthy API. Production works, but a local build stops at the dev stage. Compose reports that the API has no healthcheck because only the later runtime stage defines it. Developers still need the compiler and a watcher inside the local container.","Web đặt lịch chờ API khoẻ. Production chạy được nhưng lượt dựng tại chỗ dừng ở stage dev. Compose báo API thiếu healthcheck vì chỉ stage runtime phía sau mới khai phép kiểm. Nhóm vẫn cần trình biên dịch và công cụ theo dõi mã trong container tại chỗ."],
  ask:["How can the team keep both the dev tools and the gate?","Làm sao giữ cả công cụ dev lẫn chốt chờ?"],
  options:[
    ["Put a shared probe in the base Compose file","Đặt phép kiểm chung ở tệp Compose nền"],
    ["Use runtime for every local build","Dùng runtime cho mọi lượt dựng tại chỗ"],
    ["Replace the gate with a fixed delay","Đổi chốt chờ thành khoảng đợi cố định"],
    ["Move the probe to the web service","Dời phép kiểm sang web"]],
  answer:[
    ["A base service healthcheck applies to the API under either target.","Healthcheck ở dịch vụ trong tệp nền áp dụng cho API với cả hai đích dựng."],
    ["Runtime may omit dev tools. A delay cannot prove readiness and web cannot supply the API health state.","Runtime có thể thiếu công cụ dev. Chờ cố định không chứng minh sẵn sàng và web không cấp trạng thái cho API."],
    ["Use a probe command available in both images.","Dùng lệnh kiểm có sẵn ở cả hai ảnh."]],
  hints:[
    ["Find the selected stage","Tìm stage được chọn"],
    ["Who needs the probe?","Dịch vụ nào cần phép kiểm?"]],
  mistakes:[
    ["You rely on the final stage. Dev stops earlier.","Bạn tin stage cuối vì thấy có phép kiểm. Thật ra dev dừng trước đó."],
    ["You remove the gate. Web can start early.","Bạn bỏ chốt vì muốn bật được. Thật ra web có thể bật sớm."]] },
{ kind:"interview",
  title:["Two environments","Hai môi trường"],
  terms:[],
  ask:["How would you keep a clinic dev setup out of production?","Bạn tách môi trường dev của phòng khám khỏi production thế nào?"],
  answer:[
    ["I kept the clinic network and health checks in a base file. The local override selected dev targets, watched source and sent mail to Mailpit. I used a separate production file for restart, memory and log limits. Maintaining three files took extra review, so I compared the two merged service lists and checked host ports. I shipped only the base and production files. After startup I inspected the running API to verify limits and tested a booking through the proxy.","Em từng giữ mạng và phép kiểm sức khoẻ của phòng khám trong tệp nền. Tệp ghi đè tại chỗ chọn đích dev, theo dõi mã và gửi thư vào Mailpit. Tệp production riêng đặt restart, RAM và giới hạn log. Ba tệp tốn thêm công duyệt nên em so hai danh sách dịch vụ sau khi gộp và kiểm cổng máy chủ. Em chỉ chuyển tệp nền và production. Sau khi bật em kiểm giới hạn API thật rồi thử đặt lịch qua proxy."]],
  hints:[
    ["Compare targets","So đích dựng"],
    ["Check the deployed files","Kiểm tệp đưa đi"]],
  mistakes:[
    ["You copy the repo. The override may load.","Bạn chép cả kho vì tiện. Thật ra tệp ghi đè có thể được nạp."],
    ["You check only YAML. Runtime can differ.","Bạn chỉ kiểm YAML vì đã gộp. Thật ra lúc chạy có thể khác."]],
  follow:["Why can the dev image lack a healthcheck?","Vì sao ảnh dev có thể thiếu healthcheck?"],
  followAnswer:["The build stops at dev before runtime. I put the shared probe in Compose.","Lượt dựng dừng ở dev trước runtime. Em đặt phép kiểm chung trong Compose."],
  rubric:[
    ["Separates files","Tách tệp"],
    ["Checks merge","Kiểm gộp"],
    ["Tests live service","Thử dịch vụ thật"]] },
]
