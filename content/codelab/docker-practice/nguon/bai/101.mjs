// 10.1
export default [
{ kind:"read",
  title:["The only door","Cửa vào của khách"],
  terms:["Compose"],
  story:["A tester starts the Compose project on her laptop. She needs the price API at /api and checks the ports.","Bạn kiểm thử dựng dự án Compose trên laptop. Bạn ấy cần xem giá ở /api nên tra cột cổng."],
  ask:["Which base address works from the laptop?","Bạn ấy dùng địa chỉ gốc nào trên laptop?"],
  answer:[
    ["The arrow points from host port 28101 to nginx port 80. The proxy handles /api.","Mũi tên nối cổng 28101 trên máy tới cổng 80 của nginx. Proxy nhận đường /api."],
    ["The service names work inside the network. Port 3000 has no mapping on the laptop.","Tên dịch vụ dùng trong mạng dự án. Cổng 3000 chưa được ánh xạ ra laptop."],
    ["Testing the public path also exercises the routing rules.","Thử qua cửa vào của khách giúp kiểm luôn quy tắc định tuyến."]],
  hints:[
    ["Find the arrow.","Tìm mũi tên."],
    ["Which end faces the host?","Đầu nào hướng ra máy?"]],
  mistakes:[
    ["You use api because nginx does. Your laptop has a different resolver.","Bạn dùng tên api vì nginx gọi được. Thật ra laptop dùng bộ phân giải khác."],
    ["You choose 80 because nginx listens there. It is the inner port.","Bạn chọn 80 vì nginx nghe ở đó. Thật ra đây là cổng phía trong."]],
  options:["http://127.0.0.1:28101","http://api:3000","http://127.0.0.1:3000","http://nginx:80"],
  show:"c101a#door" },
{ kind:"predict",
  title:["Two routes","Hai đường đi"],
  terms:["bridge"],
  story:["A booking API joins a normal bridge front and an internal bridge back. The database joins back alone. There are no other routes.","API đặt chỗ nối vào mạng front thông thường và mạng back đặt internal. Cơ sở dữ liệu chỉ vào back. Hệ thống không có đường đi nào khác."],
  ask:["Who has a route to an outside payment service?","Ai có đường tới bên thanh toán ngoài hệ thống?"],
  answer:[
    ["The API has a default route through front. Back offers local access only.","API có đường mặc định qua front. Back chỉ cho đi nội bộ."],
    ["The API does not route for the database. Internal applies to one network, so front still works.","API không chuyển gói hộ cơ sở dữ liệu. Internal chỉ áp dụng cho một mạng nên front vẫn dùng được."],
    ["Check routes before reporting a payment outage.","Xem đường đi trước khi báo đối tác thanh toán gặp sự cố."]],
  hints:[
    ["Count interfaces.","Đếm giao diện mạng."],
    ["Find the outward gateway.","Tìm cổng đi ra ngoài."]],
  mistakes:[
    ["You join back to block the API because it is internal. Front still works.","Bạn nối API vào back vì muốn chặn đường ra. Thật ra front vẫn dùng được."],
    ["You publish a port because the API calls out. Publishing handles incoming traffic.","Bạn mở cổng vì API cần gọi ra. Thật ra công bố cổng để nhận kết nối vào."]],
  options:[
    ["Only the API","Chỉ API"],
    ["Both services","Cả hai bên"],
    ["Only the database","Chỉ cơ sở dữ liệu"],
    ["Neither, back blocks both","Cả hai đều bị back chặn"]],
  after:"c101a#route" },
{ kind:"order",
  title:["First tickets","Mở bán vé"],
  terms:[],
  story:["The ticket desk starts from scratch. The schema job waits for a healthy database. The API needs the finished table and nginx waits for a healthy API. The opening team needs a timeline to explain why the first sale takes longer than later sales.","Quầy vé dựng hệ thống từ đầu. Tác vụ tạo bảng chờ cơ sở dữ liệu khoẻ. API cần bảng đã tạo xong và nginx chờ API qua phép kiểm. Nhóm mở bán cần dựng lại dòng thời gian để giải thích vì sao giao dịch đầu tiên lâu hơn những giao dịch sau."],
  ask:["Order the milestones.","Xếp các mốc theo thứ tự."],
  answer:[
    ["Each milestone unlocks the next. Zero means the schema job succeeded.","Mỗi mốc mở đường cho mốc sau. Mã 0 báo tác vụ tạo bảng thành công."],
    ["Starting a job leaves its result unknown. Starting an API leaves its readiness unknown.","Tác vụ vừa chạy thì chưa biết kết quả. API vừa bật cũng chưa chắc đã phục vụ được."],
    ["Compare the delays with check intervals when startup is slow.","Khi khởi động chậm, hãy so thời gian chờ với chu kỳ kiểm."]],
  hints:[
    ["Who makes the table?","Ai tạo bảng?"],
    ["What does nginx wait for?","Nginx chờ điều gì?"]],
  mistakes:[
    ["You start the API early because db is up. The table can still be missing.","Bạn bật API sớm vì db đã lên. Thật ra bảng có thể chưa có."],
    ["You expect the job to stay up because it is a service. Its success is a clean exit.","Bạn chờ tác vụ chạy mãi vì nó là dịch vụ. Thật ra nó thành công khi thoát sạch."]],
  steps:["db: healthy","migrate: exit 0","api: healthy","nginx: start"] },
{ kind:"manual",
  title:["A price route","Đường xem giá"],
  terms:[],
  story:["A shop runs nginx and api from compose.yaml. The API serves /api on port 3000 but conf/site.conf only serves a welcome page.","Cửa hàng chạy nginx và api từ compose.yaml. API phục vụ /api ở cổng 3000 nhưng conf/site.conf mới có trang chào."],
  lab:"c101a",
  steps:[
    ["Read both files.","Đọc cả hai tệp."],
    ["Add a location for /api in conf/site.conf and pass the full path to api:3000.","Thêm location cho /api trong conf/site.conf và chuyển nguyên đường dẫn tới api:3000."],
    ["Test with nginx -t, reload and fetch /api on 127.0.0.1:28101.","Kiểm bằng nginx -t, nạp lại rồi gọi /api qua 127.0.0.1:28101."]],
  answer:[
    ["Both services share front. A proxy_pass without a URI keeps the path.","Hai dịch vụ cùng vào front. Khi proxy_pass không có phần đường dẫn, bên nhận giữ nguyên đường dẫn ban đầu."],
    ["The host port belongs to nginx. Inside nginx, localhost points back to nginx.","Cổng trên máy thuộc nginx. Trong nginx, localhost trỏ về chính nginx."],
    ["A syntax test cannot prove the route works. Try the entry point.","Kiểm cú pháp chưa chứng minh được đường đi. Hãy gọi qua cửa vào."]],
  hints:[
    ["Find the server block.","Tìm khối server."],
    ["Use the service name after http://.","Dùng tên dịch vụ sau http://."]],
  mistakes:[
    ["You publish the API because nginx needs access. They already share a network.","Bạn mở cổng API vì nginx cần gọi tới. Thật ra hai bên đã chung mạng."],
    ["You test immediately because the folder is mounted. Workers still use the old rules.","Bạn thử ngay vì đã gắn thư mục. Thật ra tiến trình cũ vẫn dùng quy tắc cũ."]],
  hide:true },
{ kind:"manual",
  title:["A private store","Kho hàng nội bộ"],
  terms:["Compose"],
  story:["The stock team uses Compose to run web, api and store. Web can currently look up store but only api needs that access.","Nhóm kho dùng Compose chạy web, api và store. Web đang tra được tên store nhưng chỉ api cần quyền đó."],
  lab:"c101b",
  steps:[
    ["Keep web and api on front.","Giữ web và api trên front."],
    ["Move store to back alone and add back to api.","Chuyển store sang riêng back và cho api vào thêm back."],
    ["Apply compose.yaml and test both lookups.","Áp dụng compose.yaml rồi thử tra tên từ hai bên."]],
  answer:[
    ["The reader spans both networks. The store has one private interface.","Dịch vụ đọc có mặt trên hai mạng. Kho chỉ có một giao diện riêng."],
    ["Removing a port affects host access. Removing api from front would cut off web.","Bỏ cổng công bố chỉ ảnh hưởng truy cập từ máy chủ. Bỏ api khỏi front thì web cũng bị cắt đường."],
    ["Test the allowed path first. Two failures could mean the store is down.","Thử đường được phép trước. Cả hai cùng thất bại có thể do kho đã dừng."]],
  hints:[
    ["Compare networks lists.","So các danh sách networks."],
    ["Who needs two entries?","Ai cần hai mục?"]],
  mistakes:[
    ["You keep store on front because it also joins back. Front still exposes its name.","Bạn giữ store trên front vì đã cho vào back. Thật ra front vẫn cho tra tên."],
    ["You test only web because it must fail. A missing store gives the same result.","Bạn chỉ thử web vì nó phải thất bại. Thật ra kho vắng mặt cũng cho kết quả đó."]],
  hide:true },
{ kind:"incident",
  title:["Demo orders","Đơn mẫu ngày phát hành"],
  terms:["profile"],
  story:["The release team finds demo orders after a normal up. Seed writes an order on every run. No service depends on it and it has no profile.","Nhóm phát hành thấy đơn mẫu sau một lượt up thông thường. Seed ghi một đơn mỗi lần chạy. Không dịch vụ nào phụ thuộc vào nó và nó chưa có profile."],
  ask:["How can they keep seed for explicit use?","Làm sao giữ seed để chỉ chạy khi được gọi?"],
  answer:[
    ["An inactive profile excludes seed from a normal up. An explicit run can still select it.","Profile chưa bật thì up bỏ qua seed. Bạn vẫn có thể gọi đích danh bằng run."],
    ["Restart affects later attempts. A dependency only delays the job. Ports do not control writes.","Restart điều khiển những lần chạy lại. Phụ thuộc chỉ trì hoãn tác vụ. Cổng không quyết định việc ghi dữ liệu."],
    ["Review active profiles in the release script.","Xem script phát hành bật những profile nào."]],
  hints:[
    ["Which setting picks services?","Thiết lập nào chọn dịch vụ?"],
    ["Consider the first run.","Xét ngay lần chạy đầu."]],
  mistakes:[
    ["You trust a clean exit because the job stops. It already wrote the order.","Bạn yên tâm vì tác vụ thoát sạch. Thật ra nó đã ghi đơn mẫu."],
    ["You delay seed because api starts first. Seed still runs later.","Bạn trì hoãn seed vì muốn api lên trước. Thật ra seed vẫn chạy sau đó."]],
  options:[
    ["Give seed a demo profile","Đặt seed vào profile demo"],
    ["Set restart to no","Đặt restart thành no"],
    ["Make seed wait for api","Cho seed chờ api"],
    ["Remove its published port","Bỏ cổng công bố của seed"]],
  show:"c101b#seed" },
{ kind:"interview",
  title:["A handover map","Bản vẽ bàn giao"],
  terms:["Compose"],
  ask:["How did you hand over a Compose project to a new team?","Bạn bàn giao dự án Compose cho nhóm mới thế nào để họ dựng đúng hệ thống?"],
  answer:[
    ["I drew the paths for a ticket site and checked each one with the team. The browser used nginx, the proxy reached the API and only the API and worker reached the database. We kept the base file ready for release and put live code mounts in a development override. I used an explicit file list on the server and checked the merged model before starting it. The extra file added a review step, but it kept our local source tree out of the release.","Em vẽ đường đi của một trang bán vé rồi cùng nhóm thử từng đường. Trình duyệt vào nginx, proxy gọi API, còn API và worker mới cần tới cơ sở dữ liệu. Em để cấu hình phát hành trong tệp nền và đưa phần gắn mã nguồn sang tệp dành cho máy lập trình. Khi triển khai em chỉ rõ từng tệp rồi xem cấu hình sau khi gộp. Cách này thêm một bước duyệt nhưng tránh đưa nhầm thư mục mã nguồn lên máy chủ."]],
  rubric:[
    ["Names the callers","Nêu bên gọi"],
    ["Separates mounts","Tách phần gắn mã"],
    ["Checks the merge","Kiểm cấu hình đã gộp"]],
  follow:["Why test a lookup that should fail?","Vì sao thử cả phép tra tên phải thất bại?"],
  followAnswer:["It catches a proxy that joined the private network by mistake.","Nó phát hiện proxy vô tình được nối vào mạng riêng."],
  hints:[
    ["Start from a request.","Bắt đầu từ yêu cầu của khách."],
    ["Describe a local shortcut.","Kể một cách làm tiện trên máy cá nhân."]],
  mistakes:[
    ["You list services because the diagram looks complete. Links show who can reach whom.","Bạn liệt kê dịch vụ vì sơ đồ trông đã đủ. Thật ra đường nối mới cho biết ai gọi được ai."],
    ["You trust the base file because you reviewed it. An override can add a mount.","Bạn tin tệp nền vì đã duyệt nó. Thật ra tệp ghi đè có thể thêm phép gắn."]] },
]
