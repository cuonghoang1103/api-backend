// 10.3
export default [
{ kind:"read",
  title:["Three roles","Ba vai trong một lần dựng"],
  terms:["image"],
  story:["A release engineer checks the invoice system after a rollout. She prints each container's image ID and command.","Kỹ sư phát hành kiểm hệ thống hoá đơn sau khi cập nhật. Bạn ấy in mã ảnh và lệnh của từng container."],
  ask:["What proves the three roles use the same build?","Dấu hiệu nào chứng minh ba vai dùng cùng bản dựng?"],
  answer:[
    ["The image ID identifies the local content. The commands choose different scripts.","Mã ảnh nhận diện nội dung trên máy. Lệnh chạy chọn các script khác nhau."],
    ["Node can run in many images. Names and networks describe the deployment.","Node chạy được trong nhiều ảnh. Tên và mạng mô tả cách triển khai."],
    ["Compare IDs when the worker seems to run old code.","Khi nghi worker chạy mã cũ, hãy so mã ảnh."]],
  hints:[
    ["Read the first field.","Đọc trường đầu."],
    ["Which field changes per role?","Trường nào đổi theo vai?"]],
  mistakes:[
    ["You compare tags because they look equal. A tag can move.","Bạn so tag vì thấy giống nhau. Thật ra tag có thể đổi đích."],
    ["You compare commands because they name the code. Different scripts can live together.","Bạn so lệnh vì chúng ghi tên mã nguồn. Thật ra nhiều script có thể ở cùng ảnh."]],
  options:[
    ["The image IDs match","Mã ảnh trùng nhau"],
    ["They all start with node","Cả ba đều bắt đầu bằng node"],
    ["The names share a prefix","Tên có chung tiền tố"],
    ["They share a network","Cả ba chung mạng"]],
  show:"c103a#roles" },
{ kind:"predict",
  title:["The missing column","Cột còn thiếu"],
  terms:["migration"],
  story:["A library adds a column using a migration. The old API is running. A single up replaces it before the migration exits 1, and the new API requires service_completed_successfully.","Thư viện thêm cột bằng migration. API cũ đang chạy. Một lượt up đã thay nó trước khi migration thoát mã 1 và API mới đòi service_completed_successfully."],
  ask:["What can serve requests now?","Lúc này bản nào phục vụ được?"],
  answer:[
    ["The old container is gone. The failed job blocks the new start.","Container cũ đã mất. Tác vụ lỗi chặn bản mới khởi động."],
    ["Compose does not restore the old API. Creating a replacement does not start it, and there is no overlap here.","Compose không tự phục hồi API cũ. Tạo bản thay thế chưa đồng nghĩa với chạy nó và ở đây hai bản không chạy cùng lúc."],
    ["Run a compatible migration separately before replacing live services.","Chạy migration tương thích riêng trước khi thay dịch vụ đang phục vụ."]],
  hints:[
    ["When did replacement happen?","Việc thay thế xảy ra lúc nào?"],
    ["Which code opens the gate?","Mã nào mở chốt?"]],
  mistakes:[
    ["You expect rollback because the job failed. The gate only controls startup.","Bạn mong tự quay lui vì tác vụ lỗi. Thật ra chốt chỉ điều khiển khởi động."],
    ["You trust the new container because it exists. It has yet to start.","Bạn tin bản mới vì container đã có. Thật ra nó chưa chạy."]],
  options:[
    ["Neither API","Không bản nào"],
    ["Only the old API","Chỉ API cũ"],
    ["Only the new API","Chỉ API mới"],
    ["Both until the next up","Cả hai tới lần up sau"]] },
{ kind:"order",
  title:["Before the switch","Trước lúc chuyển bản"],
  terms:["migration"],
  story:["The release team has a compatible migration, a live database and a new image on disk. They must check the model, apply the migration once, replace only the API after success and finally test its version. The release engineer has already checked that the database is running and that the old API accepts the expanded schema.","Nhóm phát hành đã có ảnh mới trên máy, cơ sở dữ liệu đang chạy và migration tương thích. Họ phải kiểm mô hình, chạy migration một lần, chỉ thay API khi thành công rồi thử phiên bản. Kỹ sư phát hành đã xác nhận cơ sở dữ liệu đang chạy và API cũ dùng được cấu trúc bảng mở rộng."],
  ask:["Order the commands. Stop at the first failure.","Xếp lệnh và dừng ở lỗi đầu tiên."],
  answer:[
    ["The separate job returns its result before up touches the API. The database is already available for this procedure.","Tác vụ riêng trả kết quả trước khi up đụng tới API. Quy trình này cần cơ sở dữ liệu đã hoạt động."],
    ["Running up first risks a gap. A probe before replacement reads the old version.","Chạy up trước dễ gây gián đoạn. Thử trước khi thay thì đọc phiên bản cũ."],
    ["Use a script that stops on failure and checks the exact expected version.","Dùng script dừng khi lỗi và đối chiếu đúng phiên bản mong đợi."]],
  hints:[
    ["Which command returns the job result?","Lệnh nào trả kết quả tác vụ?"],
    ["Find the final HTTP call.","Tìm lượt gọi HTTP cuối."]],
  mistakes:[
    ["You omit no-deps because the job has run. Up may start it again.","Bạn bỏ no-deps vì tác vụ đã chạy. Thật ra up có thể gọi lại nó."],
    ["You continue after failure because the image is ready. The schema may be incomplete.","Bạn đi tiếp vì ảnh đã sẵn sàng. Thật ra cấu trúc bảng có thể chưa hoàn chỉnh."]],
  steps:["docker compose config -q","docker compose run --rm --no-deps migrate","docker compose up -d --no-deps --wait api","curl -fsS http://127.0.0.1:28103/health"] },
{ kind:"manual",
  title:["A shared release","Ba dịch vụ cùng bản phát hành"],
  terms:["migration"],
  story:["A billing demo has three Node scripts and no packages to install. Setup builds the shared image and leaves the roles unfinished in compose.yaml.","Bản thử tính phí có ba script Node và không cần cài gói. Setup dựng ảnh chung và để phần khai vai trong compose.yaml chưa hoàn chỉnh."],
  lab:"c103a",
  steps:[
    ["Read the Dockerfile and the scripts.","Đọc Dockerfile và các script."],
    ["Use the image default for api, run worker.js for worker and migrate.js once for migrate.","Dùng lệnh mặc định cho api, chạy worker.js cho worker và chạy migrate.js một lần cho migrate."],
    ["Make both long-lived roles wait for migration success. Start them and check their commands.","Cho cả hai dịch vụ chạy dài chờ migration thành công. Bật rồi kiểm lệnh từng bên."]],
  answer:[
    ["The default command serves HTTP. The other commands select the other roles in the same image.","Lệnh mặc định phục vụ HTTP. Hai lệnh còn lại chọn hai vai khác trong cùng ảnh."],
    ["Waiting for start would let the clients race the job. Restarting a successful job would repeat its work.","Chờ khởi động khiến bên dùng có thể chạy đua với tác vụ. Tự bật lại tác vụ thành công sẽ lặp công việc."],
    ["Keep a single migration step even when scaling the API.","Giữ một bước migration riêng ngay cả khi tăng số bản API."]],
  hints:[
    ["Read CMD.","Đọc CMD."],
    ["Look for the completion condition.","Tìm điều kiện hoàn tất."]],
  mistakes:[
    ["You build three images because the commands differ. One image can hold all scripts.","Bạn dựng ba ảnh vì lệnh khác nhau. Thật ra một ảnh chứa được cả ba script."],
    ["You wait for start because the job is short. It can still fail.","Bạn chỉ chờ bật vì tác vụ ngắn. Thật ra nó vẫn có thể lỗi."]],
  hide:true },
{ kind:"manual",
  title:["A probe without curl","Kiểm sức khoẻ khi thiếu curl"],
  terms:["healthcheck"],
  story:["A delivery API has a healthcheck that calls curl. The image has Node but no curl. The endpoint /health on port 3000 returns 503 until a local marker exists.","API giao hàng có healthcheck gọi curl. Ảnh có Node nhưng thiếu curl. Tuyến /health ở cổng 3000 trả 503 tới khi có tệp đánh dấu."],
  lab:"c103b",
  steps:[
    ["Inspect the failed check and read probe.js.","Xem phép kiểm lỗi và đọc probe.js."],
    ["Fix the script to fail on bad HTTP status or network errors. Use it in compose.yaml.","Sửa script để báo lỗi khi HTTP thất bại hoặc lỗi mạng. Dùng nó trong compose.yaml."],
    ["Recreate api, test before and after touching /ready inside it.","Tạo lại api, thử trước và sau khi tạo /ready bên trong."]],
  answer:[
    ["Node fetch resolves even for 503. Check response.ok and catch connection errors.","Node fetch vẫn trả phản hồi khi gặp 503. Hãy kiểm response.ok và bắt lỗi kết nối."],
    ["A TCP check misses the 503. A constant success would hide both errors.","Kiểm TCP bỏ sót mã 503. Luôn trả thành công thì che cả hai lỗi."],
    ["Test both states before trusting a new probe.","Thử cả hai trạng thái trước khi tin phép kiểm mới."]],
  hints:[
    ["Inspect Health.Log.","Xem Health.Log."],
    ["What does fetch reject?","Khi nào fetch báo lỗi?"]],
  mistakes:[
    ["You check only the connection because it succeeds. The app can still return 503.","Bạn chỉ kiểm kết nối vì thấy thành công. Thật ra ứng dụng vẫn có thể trả 503."],
    ["You restart because the config changed. The old healthcheck remains.","Bạn bật lại vì đã sửa cấu hình. Thật ra healthcheck cũ vẫn còn."]],
  hide:true },
{ kind:"incident",
  title:["A blocked release","Bản phát hành bị chặn"],
  terms:["migration"],
  story:["A shop sees Prisma P3018 after a migration failed. The next deploy reports P3009. Nobody knows which SQL statements committed, and the database still serves existing orders. The owner wants evidence before approving a repair.","Cửa hàng gặp Prisma P3018 sau khi migration hỏng. Lượt triển khai kế tiếp báo P3009. Chưa ai biết câu SQL nào đã ghi thành công và cơ sở dữ liệu vẫn phục vụ đơn cũ. Người phụ trách cần bằng chứng trước khi duyệt cách sửa."],
  ask:["Which evidence should the database owner collect before deciding how to recover from the failed migration and allow later releases to proceed?","Người phụ trách cơ sở dữ liệu cần thu thập bằng chứng nào trước khi chọn cách phục hồi migration lỗi để các bản sau tiếp tục triển khai được?"],
  answer:[
    ["P3009 points to an unresolved failure. Check the failed entry and the actual changes before choosing a recovery plan.","P3009 báo còn lỗi chưa xử lý. Hãy xem mục thất bại và thay đổi thực tế trước khi chọn cách phục hồi."],
    ["Marking success can hide missing changes. Deleting history risks repeating work. Restarting clients does not fix SQL.","Đánh dấu thành công có thể che phần còn thiếu. Xoá lịch sử dễ lặp thao tác. Bật lại ứng dụng không sửa được SQL."],
    ["Ask the database owner to review partial changes and the recovery plan.","Nhờ người phụ trách cơ sở dữ liệu duyệt phần đã áp dụng và phương án phục hồi."]],
  hints:[
    ["What is unknown about the first failure?","Lần lỗi đầu còn điều gì chưa rõ?"],
    ["Find the record of the failed job.","Tìm bản ghi của tác vụ lỗi."]],
  mistakes:[
    ["You rerun because the first attempt failed. Some statements may have committed.","Bạn chạy lại vì lần đầu thất bại. Thật ra vài câu lệnh có thể đã ghi xong."],
    ["You mark success because the table exists. Later columns may be missing.","Bạn đánh dấu thành công vì đã thấy bảng. Thật ra các cột thêm sau có thể còn thiếu."]],
  options:[
    ["Compare migration history with the actual schema","So lịch sử migration với cấu trúc thật"],
    ["Mark the job applied and retry","Đánh dấu đã áp dụng rồi thử lại"],
    ["Delete the history row and run again","Xoá dòng lịch sử rồi chạy lại"],
    ["Restart all API replicas","Bật lại mọi bản API"]] },
{ kind:"incident",
  title:["The first query","Truy vấn đầu tiên"],
  terms:["image"],
  difficulty:"HARD",
  story:["A team builds a Prisma client on a glibc base and copies it into an Alpine image. Both stages use amd64 and the API starts. Its first query fails because the only engine file targets glibc and the final image uses musl.","Nhóm sinh Prisma client trên nền glibc rồi chép vào ảnh Alpine. Hai tầng đều dùng amd64 và API khởi động được. Truy vấn đầu lỗi vì tệp engine duy nhất dành cho glibc còn ảnh cuối dùng musl."],
  ask:["Which build change would let the team keep Alpine and the existing CPU while fixing the native client used for the first query?","Thay đổi nào khi dựng cho phép giữ Alpine cùng loại CPU hiện tại mà vẫn sửa được client dạng nhị phân dùng trong truy vấn đầu tiên?"],
  answer:[
    ["Generate the engine for the target CPU, libc and OpenSSL version. Test a real query in the final image.","Sinh engine theo CPU, libc và phiên bản OpenSSL đích. Thử truy vấn thật trong ảnh cuối."],
    ["Changing CPU adds a mismatch. Waiting longer cannot load the wrong binary. Repeating migration does not change the client.","Đổi CPU gây thêm sai lệch. Chờ lâu hơn không nạp được mã nhị phân sai. Lặp migration không đổi client."],
    ["Keep the build and runtime bases aligned when using native dependencies.","Giữ nền dựng và nền chạy tương thích khi dùng phụ thuộc native."]],
  hints:[
    ["Which property differs?","Thuộc tính nào khác nhau?"],
    ["When does the engine load?","Khi nào engine được nạp?"]],
  mistakes:[
    ["You change CPU.","Bạn đổi CPU vì nghi sai kiến trúc. Thật ra hai tầng đã khớp CPU."],
    ["You test only startup.","Bạn chỉ thử khởi động vì API lên được. Thật ra truy vấn mới nạp engine."]],
  options:[
    ["Generate a matching engine for the runtime","Sinh engine khớp với môi trường chạy"],
    ["Switch the final image to arm64 only","Chỉ đổi ảnh cuối sang arm64"],
    ["Increase the healthcheck timeout on the API","Tăng hạn chờ healthcheck của API"],
    ["Run the migration from every replica","Chạy migration từ từng bản sao"]] },
{ kind:"interview",
  title:["A native engine","Engine chạy trong ảnh cuối"],
  terms:[],
  ask:["How did you check a Node image with a native database engine before shipping it?","Bạn kiểm ảnh Node có engine cơ sở dữ liệu dạng nhị phân thế nào trước khi phát hành?"],
  answer:[
    ["I checked the target CPU and the C library in the final image. Our build used Debian but production used Alpine, so I changed the build stage to match and generated the client there. I copied only the production files and ran a real query as the app user. I also checked OpenSSL and used an init process to forward signals. Matching the stages reduced our choice of build tools, but it saved us from shipping a binary that could never load on the server.","Em kiểm CPU đích và thư viện C trong ảnh cuối. Nhóm em dựng trên Debian nhưng chạy bằng Alpine, nên em đổi tầng dựng cho khớp rồi sinh client ở đó. Em chỉ chép tệp cần khi chạy và thử truy vấn thật dưới tài khoản ứng dụng. Em còn kiểm OpenSSL và dùng tiến trình init để chuyển tín hiệu. Dùng cùng nền làm em ít lựa chọn công cụ hơn nhưng tránh giao bản nhị phân mà máy chủ không nạp được."]],
  rubric:[
    ["Checks CPU and libc","Kiểm CPU và libc"],
    ["Tests a real query","Thử truy vấn thật"],
    ["Checks runtime files","Kiểm tệp lúc chạy"]],
  follow:["Why can a successful build still fail?","Vì sao dựng thành công vẫn có thể lỗi?"],
  followAnswer:["Copying a file never asks the runtime loader to open it.","Chép tệp chưa buộc bộ nạp lúc chạy mở tệp đó."],
  hints:[
    ["Describe the final stage.","Kể về tầng cuối."],
    ["Give a test beyond listing files.","Nêu phép thử ngoài việc liệt kê tệp."]],
  mistakes:[
    ["You check only Node because it starts. The engine loads later.","Bạn chỉ kiểm Node vì nó chạy được. Thật ra engine được nạp sau."],
    ["You trust the builder because tests pass there. The final image can have another libc.","Bạn tin tầng dựng vì kiểm đã qua. Thật ra ảnh cuối có thể dùng libc khác."]] },
]
