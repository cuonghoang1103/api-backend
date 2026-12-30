// 16.3
export default [
{ kind:"read",
  title:["One build at a time","Mỗi lượt một bản phát hành"],
  terms:["GHCR"],
  story:["The clinic team publishes API and web to GHCR. Two commits reach main one minute apart. A reviewer checks whether the API workflow lets the second run cancel the first while it is active.","Nhóm đặt lịch phát hành API và web lên GHCR. Hai commit tới main cách nhau một phút. Người duyệt kiểm xem workflow API có cho lượt sau huỷ lượt đang chạy không."],
  ask:["What does the concurrency block request?","Khối concurrency yêu cầu gì?"],
  answer:[
    ["Both runs use group production. Cancel-in-progress is false, so the new run waits for the active one.","Hai lượt dùng nhóm production. Cancel-in-progress là false nên lượt mới chờ lượt đang chạy."],
    ["The block allows neither a parallel run nor automatic cancellation of the active run. A new commit can still trigger a workflow.","Khối này không cho chạy song song hay tự huỷ lượt đang chạy. Commit mới vẫn có thể kích hoạt workflow."],
    ["A third run can replace a pending one. Do not treat this as a guaranteed queue of every commit.","Lượt thứ ba có thể thay lượt đang chờ. Đừng coi đây là hàng đợi đảm bảo chạy đủ mọi commit."]],
  hints:[
    ["Read the group name.","Đọc tên nhóm."],
    ["Which run is already active?","Lượt nào đang chạy?"]],
  mistakes:[
    ["You count all pending runs. A later job can replace one.","Bạn đếm mọi lượt chờ vì nghĩ chúng xếp hàng. Thật ra lượt sau có thể thay lượt chờ."],
    ["You infer parallelism from push. Concurrency limits it.","Bạn nghĩ chạy song song vì có hai push. Thật ra concurrency giới hạn việc đó."]],
  options:[
    ["Keep the running job and queue a pending run","Giữ lượt đang chạy và để lượt sau chờ"],
    ["Cancel the first run as soon as a second starts","Huỷ lượt đầu khi lượt sau bắt đầu"],
    ["Run both releases in parallel","Chạy song song hai lượt phát hành"],
    ["Discard every new commit","Bỏ mọi commit mới"]],
  show:"c163a#doc" },
{ kind:"predict",
  title:["A failed pull","Kéo ảnh thất bại"],
  terms:[],
  story:["The clinic deploy script reads the old tag. It passes a candidate tag only to pull and exits on failure before writing the release file. The registry sent the new API layers before reporting the missing web tag. The operator has not run any other commands since then.","Script triển khai phòng khám đọc tag cũ. Nó truyền tag mới riêng cho pull rồi thoát khi lỗi trước lúc ghi tệp phát hành. Kho đã gửi tầng API mới trước khi báo thiếu tag web. Từ đó người trực chưa chạy lệnh nào khác."],
  ask:["What is still serving?","Bản nào còn phục vụ bệnh nhân ngay sau khi script dừng?"],
  answer:[
    ["Pull can download an image without replacing containers.","Pull có thể tải ảnh mà không thay container."],
    ["No up or stop ran. A partial download cannot switch services or shut them down.","Chưa chạy up hay stop. Tải được một phần không đổi hoặc dừng dịch vụ."],
    ["Confirm both tags exist before retrying.","Xác nhận đủ hai tag trước khi thử lại."]],
  hints:[
    ["Find the exit point","Tìm điểm thoát"],
    ["What changes a container?","Lệnh nào thay container?"]],
  mistakes:[
    ["You run up anyway. The release is incomplete.","Bạn vẫn chạy up vì API đã tải. Thật ra bản phát hành chưa đủ."],
    ["You overwrite the tag first. Later restarts may use it.","Bạn ghi tag trước vì muốn nhớ. Thật ra lần bật sau có thể dùng nó."]],
  options:[
    ["The old stack","Bộ dịch vụ cũ"],
    ["Only the new API","Chỉ API mới"],
    ["A mixed release","Bản pha trộn"],
    ["No service","Không dịch vụ nào"]] },
{ kind:"order",
  title:["The front door","Cửa vào phòng khám"],
  terms:["smoke test"],
  story:["An operator has pulled both clinic images and saved the new tag. The proxy configuration changed on a directory bind. The operator wants a smoke test after reloading.","Người vận hành đã kéo cả hai ảnh đặt lịch và lưu tag mới. Cấu hình proxy đổi trên bind thư mục. Bạn ấy muốn smoke test sau khi nạp lại."],
  ask:["Order waiting for services, checking nginx, reloading and testing.","Xếp chờ dịch vụ, kiểm nginx, nạp lại rồi thử."],
  answer:[
    ["Wait for services and test the proxy syntax before reload.","Chờ dịch vụ rồi kiểm cú pháp proxy trước khi nạp lại."],
    ["A bind change alone need not recreate nginx. A test before reload may hit old routes.","Đổi bind chưa chắc tạo lại nginx. Thử trước khi nạp có thể gặp tuyến cũ."],
    ["Use the client route rather than a direct API call for this check.","Phép thử này cần đường đi của khách qua proxy."]],
  hints:[
    ["Find the syntax check","Tìm phép kiểm cú pháp"],
    ["When does routing change?","Khi nào tuyến đổi?"]],
  mistakes:[
    ["You rely on up. Nginx may keep old rules.","Bạn tin up vì tệp đã đổi. Thật ra nginx có thể giữ luật cũ."],
    ["You test inside only. Proxy errors stay hidden.","Bạn chỉ thử bên trong vì nhanh. Thật ra lỗi proxy có thể bị che."]],
  steps:["docker compose -f compose.yaml -f prod.yaml up -d --wait","docker compose -f compose.yaml -f prod.yaml exec -T nginx nginx -t","docker compose -f compose.yaml -f prod.yaml exec -T nginx nginx -s reload","bash smoke.sh"] },
{ kind:"manual",
  title:["An offline workflow review","Duyệt workflow tại chỗ"],
  terms:[],
  story:["The clinic API needs a release workflow for both laptop and server. Edit the draft only. The web workflow already uses scope web.","API đặt lịch cần workflow phát hành cho laptop và máy chủ. Chỉ sửa bản nháp. Workflow web đã dùng scope web."],
  answer:[
    ["The build produces an index for both architectures. Runtime excludes dev tools.","Lượt dựng tạo chỉ mục cho hai kiến trúc. Runtime loại công cụ dev."],
    ["A single platform leaves one target unsupported. A shared cache scope risks collisions.","Một nền tảng bỏ sót một máy. Scope chung có nguy cơ ghi đè."],
    ["Keep package write access on the publishing job only.","Chỉ cấp quyền ghi gói cho job phát hành."]],
  hints:[
    ["Find the build action","Tìm bước dựng"],
    ["Check cache in and out","Kiểm hai chiều cache"]],
  mistakes:[
    ["You tag with a short prefix. Length can vary.","Bạn dùng tiền tố ngắn vì tiện đọc. Thật ra độ dài có thể thay đổi."],
    ["You ship dev. It carries tools.","Bạn gửi dev vì chạy được. Thật ra ảnh mang thêm công cụ."]],
  lab:"c163a",
  hide:true,
  steps:[
    ["Set the build target to runtime and platforms to linux/amd64,linux/arm64.","Đặt đích runtime và nền tảng linux/amd64,linux/arm64."],
    ["Tag with the full `github.sha` instead of latest.","Dùng `github.sha` đầy đủ để đặt tag."],
    ["Use scope api for both cache directions and keep mode=max.","Dùng scope api cho cả hai chiều cache và giữ mode=max."]] },
{ kind:"manual",
  title:["A failing smoke test","Phép thử nhanh phải báo lỗi"],
  terms:[],
  story:["The clinic deploy script needs a reliable failure signal. Its smoke test must stop on an HTTP error. The lab checks the script without contacting a server.","Script triển khai phòng khám cần tín hiệu lỗi đáng tin. Smoke test phải dừng khi HTTP báo lỗi. Lab kiểm script mà không gọi máy chủ."],
  answer:[
    ["Curl fails on HTTP errors with -f. The shell stops at the first failed simple command.","Curl báo lỗi HTTP với -f. Shell dừng khi lệnh đơn đầu tiên trượt."],
    ["A successful last command could mask an earlier failure. Health alone misses the API.","Lệnh cuối thành công có thể che lỗi trước đó. Chỉ kiểm sức khoẻ sẽ bỏ sót API."],
    ["Check the status codes explicitly if a redirect is also a failure.","Kiểm mã trạng thái trực tiếp nếu chuyển hướng cũng tính là lỗi."]],
  hints:[
    ["Read all paths","Đọc mọi đường dẫn"],
    ["Which flag handles HTTP?","Cờ nào xử lý HTTP?"]],
  mistakes:[
    ["You use silent mode only. HTTP errors may pass.","Bạn chỉ dùng chế độ im lặng vì ít log. Thật ra lỗi HTTP có thể qua."],
    ["You check health twice. Slots remain untested.","Bạn kiểm sức khoẻ hai lần vì muốn chắc. Thật ra chưa thử giờ trống."]],
  lab:"c163b",
  hide:true,
  steps:[
    ["Set `set -eu` in smoke.sh.","Đặt `set -eu` trong smoke.sh."],
    ["Use `curl -fsS` for /healthz, /api/slots?day=2026-10-01 and / in order.","Dùng `curl -fsS` lần lượt cho /healthz, /api/slots?day=2026-10-01 và /."],
    ["Keep the loopback base and check syntax with bash -n.","Giữ địa chỉ loopback rồi kiểm cú pháp bằng bash -n."]] },
{ kind:"incident",
  title:["A skipped slot","Giờ trống bị bỏ sót"],
  terms:[],
  story:["The clinic proxy answers /healthz locally. The deploy script uses the draft below and the API returns 502 for slots. The home page still works.","Proxy phòng khám tự trả lời /healthz. Script triển khai dùng bản nháp dưới đây và API trả 502 khi hỏi giờ trống. Trang chủ vẫn chạy."],
  ask:["Why can the script return success?","Vì sao script có thể báo thành công?"],
  answer:[
    ["Both health calls check the proxy. The last command checks the home page.","Cả hai lượt kiểm sức khoẻ đều hỏi proxy. Lệnh cuối kiểm trang chủ."],
    ["Neither result proves recovery. The proxy does not check all services and curl never calls slots.","Không kết quả nào chứng minh đã hồi phục. Proxy không kiểm hết dịch vụ và curl chưa gọi tuyến giờ trống."],
    ["Keep one probe for each important route.","Giữ một phép thử cho từng tuyến quan trọng."]],
  hints:[
    ["Count unique URLs","Đếm URL riêng"],
    ["Who answers health?","Ai trả lời kiểm sức khoẻ?"]],
  mistakes:[
    ["You trust the homepage. It can work alone.","Bạn tin trang chủ vì tải được. Thật ra nó có thể chạy riêng."],
    ["You retry health. It checks the same route.","Bạn thử lại sức khoẻ vì muốn chắc. Thật ra vẫn cùng tuyến."]],
  options:[
    ["It never calls slots","Nó chưa gọi tuyến giờ trống"],
    ["The API has recovered","API đã hồi phục"],
    ["The proxy checks every service","Proxy kiểm mọi dịch vụ"],
    ["Curl retries the API automatically","Curl tự thử lại API"]],
  show:"c163b#loi" },
{ kind:"incident",
  title:["A private registry login","Đăng nhập kho riêng"],
  terms:[],
  story:["A clinic release uses a private registry. On a Linux runner with no credential helper, login succeeded using standard input. The operator plans to share the resulting Docker config as a diagnostic attachment. A second operator asks whether the file contains any sensitive data.","Bản phòng khám dùng kho riêng. Máy chạy Linux không có trình quản lý thông tin đăng nhập, lượt đăng nhập qua đầu vào chuẩn đã thành công. Người trực định đính kèm cấu hình Docker để gửi chẩn đoán. Người trực khác hỏi trong tệp có dữ liệu nhạy cảm không."],
  ask:["What should the operator do first?","Người trực nên làm gì trước?"],
  options:[
    ["Keep the file private and share only a redacted report","Giữ tệp riêng và chỉ chia sẻ báo cáo đã che dữ liệu"],
    ["Share it because standard input protected the token","Chia sẻ vì đầu vào chuẩn đã bảo vệ token"],
    ["Share it because base64 encrypts the password","Chia sẻ vì base64 mã hoá mật khẩu"],
    ["Change the image tag before sending the file","Đổi tag ảnh trước khi gửi tệp"]],
  answer:[
    ["Without a helper, Docker can store credentials in reversible base64 form.","Thiếu trình quản lý, Docker có thể lưu thông tin đăng nhập ở dạng base64 đảo ngược được."],
    ["Standard input protects the command line only. Base64 is reversible and the image tag cannot protect the file.","Đầu vào chuẩn chỉ tránh lộ trên dòng lệnh. Base64 giải ngược được và tag ảnh không bảo vệ tệp."],
    ["Use separate read-only credentials for service hosts and restrict the config directory.","Dùng thông tin chỉ đọc riêng cho máy triển khai và hạn chế quyền đọc thư mục cấu hình."]],
  hints:[
    ["Where is the token stored?","Token được lưu đâu?"],
    ["Can the encoding be reversed?","Có giải ngược được không?"]],
  mistakes:[
    ["You share the file after login. Credentials may remain.","Bạn gửi tệp vì đăng nhập đã xong. Thật ra thông tin vẫn có thể còn."],
    ["You trust encoding. It is easy to reverse.","Bạn tin mã hoá vì nhìn khó đọc. Thật ra nó dễ giải ngược."]] },
{ kind:"interview",
  title:["A safe rollback","Quay lui an toàn"],
  terms:[],
  ask:["How would you handle a broken clinic release?","Bạn xử lý bản phát hành phòng khám bị hỏng thế nào?"],
  answer:[
    ["I rehearsed a failed production release with two tagged clinic images. I pulled the candidate first, saved the old tag and checked the new stack through nginx. When the slots request failed I saved the API logs, restored the previous tag and ran the same checks again. I still returned failure to CI even after recovery. This costs extra deployment time. I also kept jobs in one concurrency group and checked that the server used configuration from the matching commit.","Em từng diễn tập bản lỗi với hai ảnh đặt lịch có tag riêng. Em kéo bản mới trước, giữ tag cũ rồi kiểm hệ thống qua nginx. Khi lượt hỏi giờ trống hỏng, em lưu log API, trả tag cũ rồi thử lại cùng các tuyến. Dù đã phục hồi em vẫn báo lỗi cho CI. Cách này tốn thêm thời gian triển khai. Em còn đặt các job vào cùng nhóm concurrency và kiểm máy chủ dùng cấu hình đúng commit."]],
  hints:[
    ["Name the failing route","Nêu tuyến lỗi"],
    ["Check schema changes","Kiểm đổi bảng"]],
  mistakes:[
    ["You mark CI green. The candidate failed.","Bạn báo CI xanh vì đã cứu được. Thật ra bản mới vẫn hỏng."],
    ["You restore only images. Config can differ.","Bạn chỉ trả ảnh vì có tag. Thật ra cấu hình có thể khác."]],
  follow:["What if the new migration dropped a column?","Nếu migration mới đã bỏ một cột thì sao?"],
  followAnswer:["I would check compatibility first. Rolling back an image cannot restore deleted data.","Em kiểm tương thích trước. Quay lui ảnh không phục hồi dữ liệu đã xoá."],
  rubric:[
    ["Keeps old tag","Giữ tag cũ"],
    ["Checks recovery","Kiểm phục hồi"],
    ["Reports failure","Báo lỗi"]] },
]
