import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const route = `ports = {"nginx": 443, "api": 8000, "db": 5432}
public = {"nginx"}
links = {"nginx": ["api"], "api": ["db"]}

@app.get("/port/{service}")
def port(service: str):
    return {"public": ports[service] if service in public else None, "targets": links.get(service, [])}
`;
const proxy = `@app.get("/proxy")
def proxy(path: str):
    return {"upstream": "http://api:8000" + path, "buffer": path != "/events"}
`;
const start = `@app.get("/start")
def start(db: bool, api: bool):
    blocked = []
    if not db:
        blocked.append("db")
    if not api:
        blocked.append("api")
    return {"ready": not blocked, "blocked": blocked}
`;
export default lesson("fa-10-4-checkpoint-deploy", "10.4 — Deploying to a VPS behind Nginx", [
  read("Một cổng|One public port", route, [number("/port/nginx",{public:443,targets:["api"]}),number("/port/api",{public:null,targets:["db"]}),number("/port/db",{public:null,targets:[]})], `
Quốc chuẩn bị mở trang lịch tàu cho khách. Anh thấy ba cổng trong cấu hình và lo rằng khách có thể truy cập thẳng cơ sở dữ liệu. Anh muốn biết cổng nào thực sự công khai và mỗi dịch vụ gọi sang đâu.|Quoc sees three ports in the ferry timetable configuration. Before launch he needs to know which one is exposed to visitors. He also checks the links between services.
\`ports\` ghi cổng lắng nghe, \`public\` liệt kê dịch vụ mở ra ngoài, còn \`links\` ghi nơi mỗi dịch vụ gọi trực tiếp.|The table \`ports\` lists listening ports. The set \`public\` marks exposed services. The mapping \`links\` lists direct destinations.
Lần theo từng tên trong \`GET /port/{service}\`. Ghi cả cổng công khai và danh sách đích trực tiếp mà hàm trả về.|Trace each service in \`GET /port/{service}\`. Record the public port and the list of direct targets.
Cổng lắng nghe có đồng nghĩa với cổng công khai không?|Does a listening port imply public access?
\`links.get\` dùng giá trị nào khi thiếu khóa?|What is the fallback for a missing link?
\`nginx\` có cổng công khai 443 và gọi \`api\`. \`api\` chỉ dùng nội bộ nên cổng là \`null\` nhưng vẫn gọi \`db\`. Cơ sở dữ liệu cũng có cổng \`null\` và không có đích tiếp theo.|The gateway exposes 443 and calls the API. The API has no public port but calls the database. The database has neither a public port nor any outgoing targets.
Nếu chỉ nhìn \`ports\`, Quốc sẽ tưởng cả ba dịch vụ đều nhận khách. Anh có thể mở thêm cổng 5432 dù trang chỉ cần gọi qua cổng web.|Reading the port table alone makes every service look exposed. Quoc might publish 5432 unnecessarily even though the website needs only the gateway.
Bảng này mô phỏng sơ đồ kết nối. Khi dùng Compose, nhóm cần kiểm cấu hình công bố cổng và thử từ bên ngoài mạng nội bộ.|The tables model the network. With Compose, inspect port publishing and test from outside the private network.
Bạn ghi 8000 vì API đang nghe ở đó. Hàm chỉ trả cổng công khai.|You report 8000 because the API listens there. The response reports public access only.
Bạn đưa \`db\` vào đích của \`nginx\` vì có đường đi qua API. Hàm chỉ liệt kê đích trực tiếp.|You include the database because the gateway can reach it indirectly. Only direct targets count.`),
  exercise("Cổng chuyển tin|Stream gateway", proxy, [get("/proxy?path=/events",{upstream:"http://api:8000/events",buffer:false}),get("/proxy?path=/info",{upstream:"http://api:8000/info",buffer:true}),get("/proxy?path=/live",{upstream:"http://api:8000/live",buffer:true})], [["path != \"/events\"","True"],["8000","443"],["path != \"/events\"","not path == '/events'"]], `
Lộc chuyển tin giờ tàu qua Nginx. Trên máy chủ, mỗi thay đổi được phát ngay nhưng màn hình ngoài ga nhận dồn cả loạt tin cũ. Anh muốn tắt đệm đúng đường phát tin để các trang khác vẫn dùng cấu hình cũ.|The train service emits updates promptly, but station screens receive them in batches. Loc suspects buffering at the gateway. Only the event feed needs immediate forwarding.
\`path\` là đường dẫn bắt đầu bằng dấu gạch chéo. Dịch vụ nội bộ tên \`api\` lắng nghe ở cổng 8000.|The path begins with a slash. The internal service is called \`api\` and listens on port 8000.
Viết \`GET /proxy\` nhận query \`path\` dạng chuỗi.~Trả 200 với \`upstream\` là \`http://api:8000\` nối với đường dẫn. Đặt \`buffer\` sai riêng cho \`/events\` và đúng cho mọi đường khác.|Implement \`GET /proxy\` with a string \`path\`.~Return 200 with \`upstream\` equal to \`http://api:8000\` followed by the path. Set \`buffer\` false only for \`/events\`.
Đường nào cần chuyển từng mẩu ngay khi nhận?|Which route must forward pieces immediately?
Hãy giữ dấu gạch chéo có sẵn trong \`path\`.|Keep the slash already present in \`path\`.
Khi nhận \`/events\`, hàm nối đường dẫn với địa chỉ của API để tạo \`http://api:8000/events\`. Nó đặt \`buffer\` thành \`false\` để cổng chuyển ngay từng mẩu tin thay vì chờ gom đủ dữ liệu. Khi nhận \`/info\`, địa chỉ vẫn dùng cổng 8000 nhưng cờ đệm bật lại.|The event path produces a full internal URL with buffering disabled. A request for \`/info\` uses the same port but leaves buffering on.
Cổng 443 có vẻ đúng vì khách truy cập bằng HTTPS. Đó là cổng phía ngoài, nên nếu dùng nó để gọi dịch vụ nội bộ, màn hình có thể mất tin hoàn toàn.|Port 443 fits the public HTTPS address. Using it on the internal hop could leave the display without any updates.
Hàm chỉ trả thông tin để chọn cấu hình, còn việc chuyển tin do proxy đảm nhiệm. Với Nginx, Lộc cần đặt \`proxy_buffering off\` cho đường phát tin và đo thời điểm nhận ở chính màn hình ngoài ga.|The endpoint models the configuration. Loc would disable proxy buffering on the actual feed and check arrival times from a station display.
Bạn tắt đệm toàn bộ để tăng tốc. Các đường thường vẫn cần cấu hình cũ.|You disable buffering everywhere. Other routes retain their existing setting.
Bạn bỏ \`path\` vì đã có địa chỉ máy. Cổng sẽ gọi nhầm đường.|You return the host alone. The gateway loses the requested route.`),
  fix("Khởi động sớm|Premature startup", start, [
    get("/start?db=true&api=true",{ready:true,blocked:[]}),
    get("/start?db=false&api=true",{ready:false,blocked:["db"]}),
    get("/start?db=true&api=false",{ready:false,blocked:["api"]}),
    get("/start?db=false&api=false",{ready:false,blocked:["db","api"]}),
  ], [["if not api:", "elif not api:"],["not blocked","True"],["not blocked","len(blocked) == 0"]], `
Mỹ mở trang tra tuyến xe sau một lần bảo trì. Cổng báo chưa sẵn sàng nhưng chỉ nêu tên cơ sở dữ liệu, khiến cô bỏ sót API cũng chưa khởi động. Mỹ cần danh sách đầy đủ để gọi đúng người hỗ trợ.|A route finder fails its startup check after maintenance. The dashboard lists the database but misses the API outage. My needs to know every blocked service before calling the support team.
\`start\` nhận hai cờ \`db\` và \`api\`. Khi cả hai sai, nhánh \`elif\` khiến hàm chỉ ghi tên dịch vụ đầu tiên.|The handler receives two readiness flags. Its \`elif\` skips the second check whenever the database is down.
Sửa \`GET /start\` nhận hai cờ boolean bắt buộc.~Trả 200 với \`blocked\` liệt kê mọi dịch vụ chưa sẵn sàng theo thứ tự \`db\` rồi \`api\`. Đặt \`ready\` đúng khi danh sách trống.|Fix \`GET /start\` for two required boolean flags.~Return 200 with every unavailable service in \`blocked\`, database first. Set \`ready\` true only for an empty list.
Hai dịch vụ có thể cùng hỏng không?|Can both services be down together?
Hãy đọc điều kiện để Python chạy nhánh \`elif\`.|When does Python evaluate the \`elif\` branch?
Khi cả hai cờ sai, hàm thêm \`db\` rồi kiểm tiếp và thêm \`api\`. Danh sách có hai mục nên \`ready\` sai. Nếu cả hai đã chạy, danh sách rỗng và cổng được phép mở.|With both flags false the handler adds \`db\`, checks again and adds \`api\`. The list is nonempty so readiness is false. Two working services leave an empty list and allow startup.
Dùng \`elif\` trông gọn khi mỗi lần thử chỉ có một lỗi. Lúc cả hai cùng hỏng, Mỹ sẽ sửa xong cơ sở dữ liệu rồi mới phát hiện còn phải chờ API.|An alternate branch works when only one service is down. With two failures My discovers the second only after fixing the first.
Các cờ là kết quả kiểm giả. Compose có thể chờ dịch vụ báo khỏe khi khởi động, còn cổng cần kiểm lại khi ứng dụng đang chạy.|The flags stand in for checks. Compose can wait for healthy services on startup, but a gateway needs ongoing readiness checks.
Bạn dùng một điều kiện chung để trả sai. Mỹ cần cả tên dịch vụ gặp lỗi.|You combine the checks into one flag. My needs the service names too.
Bạn thêm tên khi cờ đúng vì dịch vụ đã có mặt. Danh sách chỉ dành cho dịch vụ chưa sẵn sàng.|You list services that are running. The list is for blocked services.`)
]);
