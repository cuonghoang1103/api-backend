// 10.5
export default [
{ kind:"manual",
  title:["A ticket through the stack","Tấm vé đi qua cả hệ thống"],
  terms:[],
  difficulty:"HARD",
  story:["A repair shop wants a counter for completed tickets. Setup builds one image for api, worker and migrate. Read app.js and the draft compose.yaml before opening the counter.","Tiệm sửa đồ cần đếm phiếu đã xử lý. Setup dựng chung ảnh cho api, worker và migrate. Hãy đọc app.js và bản nháp compose.yaml trước khi mở quầy."],
  lab:"c105a",
  steps:[
    ["Keep db and cache on back, nginx on front and api on both. Put worker and migrate on back only.","Giữ db và cache trên back, nginx trên front, api trên cả hai. Đặt worker và migrate riêng trên back."],
    ["Make migrate wait for healthy db. Make api and worker wait for successful migration and healthy cache.","Cho migrate chờ db khoẻ. Cho api và worker chờ migration thành công và cache khoẻ."],
    ["Route /api/ intact to api:3000. Start the stack and check /api/health through port 28105.","Chuyển nguyên /api/ tới api:3000. Bật hệ thống và kiểm /api/health qua cổng 28105."],
    ["Call /api/add once and poll /api/count until the worker has counted one ticket.","Gọi /api/add một lần rồi hỏi /api/count tới khi worker đếm được một phiếu."]],
  answer:[
    ["The API queues a ticket in Redis. The worker takes it and writes a row in Postgres. The count reads that table.","API đưa phiếu vào Redis. Worker lấy phiếu rồi ghi một dòng vào Postgres. Bộ đếm đọc bảng đó."],
    ["A green proxy alone cannot prove that a job ran. Stripping /api would send an unknown path to Node.","Proxy khoẻ chưa chứng minh được tác vụ đã chạy. Cắt /api khiến Node nhận đường dẫn lạ."],
    ["This demo uses a destructive pop. A real queue needs a way to retry work lost between pop and commit.","Bản thử lấy phiếu là xoá khỏi hàng đợi. Khi chạy thật cần cơ chế thử lại nếu mất việc giữa lúc lấy phiếu và lúc ghi xong."]],
  hints:[
    ["Follow the path from nginx to the table.","Lần đường đi từ nginx tới bảng."],
    ["Check the slash after the upstream name.","Xem dấu gạch sau tên bên nhận."]],
  mistakes:[
    ["You wait for a running migration because the job is short. The table may still be absent.","Bạn chỉ chờ migration chạy vì tác vụ ngắn. Thật ra bảng có thể chưa có."],
    ["You check only health because it is green. The worker can be down.","Bạn chỉ xem health vì thấy xanh. Thật ra worker vẫn có thể ngừng."]],
  hide:true,
  phut:35 },
{ kind:"manual",
  title:["A proxy for two callers","Proxy cho hai bên gọi"],
  terms:["SSR"],
  difficulty:"HARD",
  story:["A catalogue has a tiny web server and an API behind nginx. The page uses SSR and a browser link. The proxy strips /api and caches the whole site. The app trusts exactly one proxy.","Danh mục có máy chủ web nhỏ và API sau nginx. Trang dùng SSR và có liên kết cho trình duyệt. Proxy đang cắt /api và đặt cache cho cả trang. Ứng dụng chỉ tin một proxy."],
  lab:"c105b",
  steps:[
    ["Read web.js and conf/site.conf. Keep the server call internal and set the browser link to /api/info.","Đọc web.js và conf/site.conf. Giữ lời gọi phía máy chủ trong mạng nội bộ và đặt liên kết trình duyệt thành /api/info."],
    ["Forward /api/ intact. Pass Host, X-Forwarded-Proto and X-Forwarded-For with the real peer appended.","Chuyển nguyên /api/. Truyền Host, X-Forwarded-Proto và X-Forwarded-For có nối thêm địa chỉ bên gọi."],
    ["Set a one-year public immutable cache only on /_next/static/ and leave the HTML uncached.","Chỉ đặt cache công khai immutable một năm cho /_next/static/ và bỏ cache HTML."],
    ["Check syntax, reload and test all three paths on port 28106.","Kiểm cú pháp, nạp lại rồi thử cả ba đường qua cổng 28106."]],
  answer:[
    ["The web server calls api directly. The browser uses nginx. The proxy adds the peer at the right end of the chain.","Máy chủ web gọi thẳng api. Trình duyệt đi qua nginx. Proxy thêm địa chỉ bên gọi vào cuối chuỗi."],
    ["Trusting the first address lets a caller forge it. Long caching of HTML can keep stale links alive.","Tin địa chỉ đầu tiên cho phép khách tự khai địa chỉ giả. Cache HTML lâu có thể giữ liên kết cũ."],
    ["Reserve immutable for files named by content. In production, handle TLS at the proxy and test certificate renewal and reload together.","Chỉ dùng immutable cho tệp đặt tên theo nội dung. Khi chạy thật, hãy kết thúc TLS ở proxy và thử cả việc gia hạn chứng chỉ lẫn nạp lại."]],
  hints:[
    ["Compare the paths before and after proxy_pass.","So đường dẫn trước và sau proxy_pass."],
    ["Look for the nginx variable that appends a peer.","Tìm biến nginx dùng để nối thêm địa chỉ."]],
  mistakes:[
    ["You forward the raw list because the client sent it. The last trusted hop is missing.","Bạn chuyển nguyên danh sách vì khách gửi tới. Thật ra nó thiếu địa chỉ ở chặng tin cậy cuối."],
    ["You cache every path because assets rarely change. HTML can change on each release.","Bạn cache mọi đường vì tài nguyên ít đổi. Thật ra HTML có thể đổi mỗi lần phát hành."]],
  hide:true,
  phut:35 },
{ kind:"manual",
  title:["A release gate","Chốt kiểm trước bàn giao"],
  terms:[],
  difficulty:"HARD",
  story:["A repair shop has one completed ticket in a live stack. Its new version adds a protected report. The old version returns 404 there and the new one returns 401 without a login.","Tiệm sửa đồ đã có một phiếu hoàn tất trong hệ thống đang chạy. Bản mới thêm báo cáo cần đăng nhập. Bản cũ trả 404 ở đó còn bản mới trả 401 khi chưa đăng nhập."],
  lab:"c105c",
  steps:[
    ["Inspect the current version and count through port 28107.","Xem phiên bản và số phiếu qua cổng 28107."],
    ["Read release.sh and write gate.sh to require version v2, count 1 and status 401 on /api/report.","Đọc release.sh và viết gate.sh đòi phiên bản v2, số phiếu 1 và mã 401 ở /api/report."],
    ["Test the gate against v1 and confirm failure. Run bash release.sh to migrate before replacing api and worker with v2.","Thử chốt với v1 để xác nhận thất bại. Chạy bash release.sh để áp dụng migration trước khi thay api và worker bằng v2."],
    ["Reload nginx after replacement and check the new release. Keep the original data volume.","Nạp lại nginx sau khi thay rồi kiểm bản mới. Giữ volume dữ liệu ban đầu."]],
  answer:[
    ["The version endpoint identifies the live build. The protected route proves that the module is present and the count checks continuity.","Tuyến phiên bản cho biết bản đang chạy. Tuyến cần đăng nhập chứng minh module đã có và số phiếu kiểm dữ liệu còn nguyên."],
    ["A health response alone misses a missing module. A plain curl -f rejects the expected 401 too.","Chỉ xem health sẽ bỏ sót module thiếu. Dùng riêng curl -f còn bác cả mã 401 mong đợi."],
    ["Use a known negative case to test the gate itself. A 401 alone cannot prove that an authenticated report works.","Thử chốt bằng trường hợp biết chắc phải trượt. Riêng mã 401 chưa chứng minh báo cáo hoạt động sau đăng nhập."]],
  hints:[
    ["Read the expected body in app.js.","Đọc phần thân mong đợi trong app.js."],
    ["Use curl -w for status.","Dùng curl -w để lấy mã."]],
  mistakes:[
    ["You accept any response because the server answered. A missing route also answers.","Bạn chấp nhận mọi phản hồi vì máy chủ đã trả lời. Thật ra tuyến thiếu cũng có phản hồi."],
    ["You leave nginx alone because the name stays fixed. It may retain the previous address.","Bạn giữ nguyên nginx vì tên dịch vụ không đổi. Thật ra nó có thể giữ địa chỉ trước đó."]],
  hide:true,
  phut:35 },
]
