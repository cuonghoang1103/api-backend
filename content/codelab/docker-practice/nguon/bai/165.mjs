// 16.5
export default [
{ kind:"read",
  title:["On call, the wrong calendar","Trực ca, lịch sai phiên bản"],
  terms:["NEXT_PUBLIC"],
  show:"c161b#them",
  story:["The clinic’s new API runs behind a healthy proxy. The team reproduces the issue with a small browser bundle and a shell variable called NEXT_PUBLIC_API_URL. The operator changed only the runtime variable. The team can still load the page, but patients see yesterday’s availability in the calendar.","API phòng khám mới chạy sau proxy khoẻ. Nhóm tái hiện lỗi bằng gói JavaScript nhỏ và biến shell NEXT_PUBLIC_API_URL. Người vận hành chỉ đổi biến lúc chạy. Trang vẫn tải được nhưng bệnh nhân thấy giờ trống của hôm qua trên lịch."],
  ask:["What should the release team do?","Nhóm phát hành cần làm gì?"],
  answer:[
    ["The browser bundle still has the old path, while the process sees the new one. Next.js embeds NEXT_PUBLIC variables at build time.","Gói gửi tới trình duyệt vẫn có đường dẫn cũ trong khi tiến trình thấy đường dẫn mới. Next.js nhúng biến NEXT_PUBLIC lúc dựng."],
    ["API restarts, proxy reloads and network changes leave those bytes untouched.","Bật lại API, nạp proxy hay đổi mạng đều giữ nguyên các byte đó."],
    ["A relative path through the proxy can avoid baking a host into the bundle.","Đường dẫn tương đối qua proxy giúp tránh đóng cứng tên máy vào gói."]],
  hints:[
    ["Who calls the URL?","Ai gọi URL?"],
    ["When was it embedded?","Nó được nhúng khi nào?"]],
  mistakes:[
    ["You check only the runtime variable. The browser has a different copy.","Bạn chỉ kiểm biến lúc chạy vì thấy giá trị đúng. Thật ra trình duyệt giữ bản khác."],
    ["You trust health. It misses client routing.","Bạn tin sức khoẻ vì proxy trả 200. Thật ra phép kiểm bỏ sót đường đi của khách."]],
  difficulty:"HARD",
  phut:12,
  options:[
    ["Rebuild web with the new URL and test a browser request","Dựng lại web với URL mới rồi thử lượt gọi từ trình duyệt"],
    ["Restart API and check its container environment","Bật lại API rồi kiểm môi trường container"],
    ["Change the runtime variable again and reload nginx","Đổi lại biến lúc chạy rồi nạp nginx"],
    ["Move the API to a different network and restart web","Đổi mạng API rồi bật lại web"]] },
{ kind:"predict",
  title:["On call, a missing slot","Trực ca, mất khung giờ"],
  terms:[],
  story:["The clinic has one API replica and a new image is available by digest. The migration drops a column required by the old API. The script waits for migration success before replacing the old container. The operator has kept the old digest and plans to restore it if any business check fails after deployment.","Phòng khám có một bản API và ảnh mới đã có digest. Migration xoá cột mà API cũ cần. Script đợi migration thành công rồi mới thay container cũ. Người trực giữ digest cũ và định dùng lại nếu có phép kiểm nghiệp vụ trượt sau triển khai."],
  ask:["What risk exists even if the new healthcheck passes?","Rủi ro nào vẫn có dù phép kiểm mới đạt?"],
  answer:[
    ["The old process can query the removed column before replacement. Returning to its image retains the new schema.","Tiến trình cũ có thể hỏi cột đã bỏ trước khi bị thay. Trả ảnh cũ vẫn giữ cấu trúc bảng mới."],
    ["A schema edit cannot move a digest, remove a volume or make a proxy repair SQL.","Sửa bảng không làm đổi digest, xoá volume hay khiến proxy sửa SQL."],
    ["Split the migration into compatible additions and a later removal.","Tách lượt đổi bảng thành phần thêm tương thích và lần xoá về sau."]],
  hints:[
    ["Which version still serves?","Bản nào còn phục vụ?"],
    ["What survives rollback?","Quay lui xong còn gì?"]],
  mistakes:[
    ["You rely on the digest. It identifies code only.","Bạn tin digest vì đã ghim. Thật ra nó chỉ xác định bản mã."],
    ["You trust the gate. It checks exit status.","Bạn tin chốt vì migration thoát 0. Thật ra nó chỉ kiểm kết quả tác vụ."]],
  difficulty:"HARD",
  phut:12,
  options:[
    ["Old requests and rollback can fail","Yêu cầu tới bản cũ và quay lui có thể hỏng"],
    ["The digest will change after migration","Digest sẽ đổi sau migration"],
    ["The database will lose its volume on restart","Cơ sở dữ liệu mất volume khi bật lại"],
    ["The proxy will automatically restore the column","Proxy tự phục hồi cột"]] },
{ kind:"order",
  title:["On call, the last valid copy","Trực ca, bản lưu cuối còn dùng được"],
  terms:[],
  story:["An operator discovers a missing clinic table. Writes are paused and the newest backup is unverified. The incident lead wants evidence before choosing a recovery point. The local tools target a separate server with an empty proof database.","Người trực phát hiện thiếu bảng phòng khám. Nhóm đã ngừng ghi và bản lưu mới nhất chưa kiểm. Trưởng ca cần bằng chứng trước khi chọn mốc phục hồi. Công cụ trên máy trỏ tới máy chủ riêng có cơ sở dữ liệu proof trống."],
  ask:["Order preserving current data, checking the archive, restoring separately and comparing records.","Xếp giữ dữ liệu hiện tại, kiểm bản lưu, phục hồi riêng rồi đối chiếu bản ghi."],
  answer:[
    ["Preserve the current state before investigating. The archive listing is a first check before restoring to an empty isolated proof database.","Giữ trạng thái hiện tại trước khi điều tra. Danh sách bản lưu là bước kiểm đầu trước khi phục hồi vào cơ sở dữ liệu proof trống và biệt lập."],
    ["A readable list cannot establish a successful restore. Counting before restoring would test the wrong state.","Đọc được danh sách chưa chứng minh phục hồi thành công. Đếm trước khi phục hồi sẽ kiểm sai trạng thái."],
    ["Compare the result with the booking journal and estimate missing writes before cutting over.","So kết quả với nhật ký đặt lịch và ước lượng lượt ghi thiếu trước khi chuyển dịch vụ."]],
  hints:[
    ["Protect current data","Bảo vệ dữ liệu hiện tại"],
    ["Find the isolated target","Tìm đích biệt lập"]],
  mistakes:[
    ["You restore in place. Evidence may be overwritten.","Bạn phục hồi tại chỗ vì muốn nhanh. Thật ra bằng chứng có thể bị ghi đè."],
    ["You trust the newest file. It may be incomplete.","Bạn tin tệp mới nhất vì vừa tạo. Thật ra nó có thể chưa đầy đủ."]],
  difficulty:"HARD",
  phut:12,
  steps:["docker compose exec -T db pg_dump -U postgres -Fc clinic > incident.dump","pg_restore -l nightly.dump","pg_restore --exit-on-error -d proof nightly.dump","psql -d proof -c 'SELECT count(*), max(id) FROM bookings'"] },
{ kind:"incident",
  title:["On call, a green proxy","Trực ca, proxy xanh"],
  terms:[],
  story:["The clinic proxy reports 200 on /healthz and 502 on /api/slots. The API answers locally on port 3000. Its name resolves from nginx but the process listens only on 127.0.0.1 inside API. The proxy uses the service name on a shared network and both services must stay on that network.","Proxy phòng khám trả 200 ở /healthz và 502 ở /api/slots. API trả lời tại chỗ ở cổng 3000. Nginx phân giải được tên nhưng tiến trình chỉ nghe 127.0.0.1 trong API. Proxy gọi bằng tên dịch vụ trên mạng chung và cả hai dịch vụ phải ở lại mạng đó."],
  ask:["Which change restores access while keeping API private?","Đổi gì để khôi phục truy cập mà vẫn giữ API riêng?"],
  answer:[
    ["The listener must accept packets sent to the API network interface. Nginx already resolves the correct destination.","Tiến trình phải nhận gói gửi tới giao diện mạng của API. Nginx đã phân giải đúng đích."],
    ["Publishing cannot reach a loopback-only listener. Nginx localhost means nginx. More waiting cannot change the listener.","Công bố cổng không tới chỗ chỉ nghe loopback. Localhost ở nginx là nginx. Chờ lâu hơn không đổi địa chỉ nghe."],
    ["Test from nginx and then through the public route.","Thử từ nginx rồi qua tuyến của khách."]],
  hints:[
    ["Locate both loopbacks","Tìm hai loopback"],
    ["Who answers health?","Ai trả lời kiểm sức khoẻ?"]],
  mistakes:[
    ["You change DNS. Resolution already works.","Bạn đổi DNS vì thấy 502. Thật ra tên đã phân giải được."],
    ["You publish a second port. It bypasses the proxy.","Bạn mở cổng thứ hai vì muốn thử nhanh. Thật ra khách có thể bỏ qua proxy."]],
  difficulty:"HARD",
  phut:12,
  options:[
    ["Listen on 0.0.0.0 inside API and keep only the proxy published","Nghe 0.0.0.0 trong API và chỉ công bố proxy"],
    ["Publish API on all host interfaces and keep its local listener","Mở API trên mọi giao diện máy và giữ địa chỉ nghe cũ"],
    ["Use localhost in nginx and publish database port 5432","Dùng localhost trong nginx rồi công bố cổng 5432"],
    ["Increase proxy timeout and repeat the local probe","Tăng thời hạn proxy rồi thử lại tại chỗ"]] },
{ kind:"incident",
  title:["On call, the shrinking disk","Trực ca, đĩa sắp cạn"],
  terms:[],
  story:["The clinic database still accepts writes with only 1 GB free on the shared disk. Docker reports 20 GB of reclaimable build cache and 4 GB of unused volumes. The previous release must stay available locally. The operator needs to slow disk growth immediately while the team checks which files are safe to remove.","Cơ sở dữ liệu phòng khám vẫn nhận ghi khi đĩa chung chỉ còn 1 GB. Docker báo thu hồi được 20 GB cache dựng và có 4 GB volume chưa dùng. Bản phát hành trước phải còn trên máy. Người trực cần kìm tốc độ đầy đĩa ngay trong lúc nhóm kiểm tệp nào có thể xoá."],
  ask:["Which first response protects recovery?","Cách xử lý đầu tiên nào giữ khả năng phục hồi?"],
  answer:[
    ["Stopping builds slows growth. Reviewing old cache identifies space that can be reclaimed without targeting data or release images.","Dừng dựng giúp đĩa đầy chậm hơn. Xem cache cũ để tìm chỗ có thể thu hồi mà không đụng dữ liệu hay ảnh phát hành."],
    ["Unused volumes may hold backups. Old images may be needed for rollback. Rebuilding can use more disk.","Volume chưa dùng có thể chứa bản lưu. Ảnh cũ có thể cần lúc quay lui. Dựng lại có thể tốn thêm đĩa."],
    ["Move future builds away from the database host and monitor the disk.","Chuyển lượt dựng sau sang máy khác rồi theo dõi đĩa."]],
  hints:[
    ["Find the largest safe candidate","Tìm phần lớn có thể xử lý an toàn"],
    ["What must survive?","Phải giữ gì?"]],
  mistakes:[
    ["You trust unused labels. Data can still matter.","Bạn tin nhãn chưa dùng vì không có container. Thật ra dữ liệu vẫn có thể quan trọng."],
    ["You delete old images. Rollback needs them.","Bạn xoá ảnh cũ vì đang thiếu đĩa. Thật ra quay lui cần chúng."]],
  difficulty:"HARD",
  phut:12,
  options:[
    ["Pause builds and review old build cache with the owner","Tạm dừng dựng rồi cùng chủ máy xem cache cũ"],
    ["Delete unused volumes and restart the database","Xoá volume chưa dùng rồi bật lại cơ sở dữ liệu"],
    ["Remove every image without a running container","Xoá mọi ảnh không có container đang chạy"],
    ["Rebuild both images to consolidate their layers","Dựng lại cả hai ảnh để gộp tầng"]] },
{ kind:"incident",
  title:["On call, two different failures","Trực ca, hai lỗi khác nhau"],
  terms:[],
  story:["A clinic release built on a Mac includes both CPU variants. On the amd64 Linux server the API exits twice with code 1 and a Prisma message naming a missing musl engine. A separate worker exits 137 with OOMKilled true. Both services share a database but have independent memory limits.","Bản phòng khám dựng trên Mac có cả hai biến thể CPU. Trên máy chủ Linux chạy amd64, API hai lần thoát mã 1 kèm thông báo Prisma thiếu engine musl. Worker riêng thoát 137 với OOMKilled true. Hai dịch vụ dùng chung cơ sở dữ liệu nhưng có trần RAM riêng."],
  ask:["Which pair of actions fits the evidence?","Cặp xử lý nào phù hợp với bằng chứng?"],
  answer:[
    ["The API reached Prisma and identified a library target. The worker has separate evidence of memory exhaustion.","API đã tới Prisma và chỉ ra đích thư viện. Worker có bằng chứng riêng về cạn bộ nhớ."],
    ["CPU selection does not fix libc. More memory cannot supply an engine. Proxy timeouts cannot prevent an OOM kill.","Chọn CPU không sửa libc. Thêm RAM không tạo engine. Thời hạn proxy không ngăn lần giết do hết RAM."],
    ["Test an actual query on the rebuilt image and measure worker peaks under load.","Thử truy vấn thật với ảnh mới rồi đo đỉnh RAM worker khi có tải."]],
  hints:[
    ["Separate exit codes","Tách hai mã thoát"],
    ["Read the engine target","Đọc đích engine"]],
  mistakes:[
    ["You blame the Mac. Both variants exist.","Bạn đổ cho Mac vì khác CPU. Thật ra cả hai biến thể đều có."],
    ["You raise all limits. The API lacks a library.","Bạn tăng mọi trần vì thấy 137. Thật ra API thiếu thư viện."]],
  difficulty:"HARD",
  phut:12,
  options:[
    ["Match Prisma to runtime and investigate worker memory","Khớp Prisma với runtime rồi điều tra RAM worker"],
    ["Rebuild only for amd64 and restart the worker unchanged","Chỉ dựng lại amd64 rồi bật worker như cũ"],
    ["Raise both limits and ignore the engine message","Tăng cả hai trần rồi bỏ qua thông báo engine"],
    ["Switch both to arm64 and increase the proxy timeout","Đổi cả hai sang arm64 rồi tăng thời hạn proxy"]] },
]
