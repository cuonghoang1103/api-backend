import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const route = `ports = {"nginx": 443, "api": None, "db": None}
@app.get("/port/{service}")
def port(service: str):
    return ports[service]
`;
const proxy = `@app.get("/proxy")
def proxy(path: str):
    return {"upstream": "http://api:8000" + path, "buffer": path != "/events"}
`;
const start = `@app.get("/start")
def start(db: bool, api: bool):
    return {"ready": db and api}
`;
export default lesson("fa-10-4-checkpoint-deploy", "10.4 — Deploying to a VPS behind Nginx", [
  read("Một cổng|One public port", route, [number("/port/nginx",443),number("/port/api",null),number("/port/db",null)], `
Quốc đưa trang xem lịch tàu lên máy chủ. Khách chỉ cần truy cập cổng web. Anh muốn kiểm các dịch vụ nào được mở ra ngoài.|Quoc deploys a ferry timetable. Visitors only need the web gateway. He wants to inspect public ports.
ports lưu cổng công khai, \`None\` nghĩa là chỉ dùng nội bộ.|ports records public ports. \`None\` means internal only.
Tra từng service rồi ghi \`JSON\` của \`GET /port/{service}.\`|Look up each service and record \`GET /port/{service}\` \`JSON\`.
Dòng nào có số?|Which entry has a number?
None thành gì trong JSON?|What does None become in JSON?
nginx trả 443. api trả \`null\`. db cũng trả \`null\`.|nginx gives 443. api gives \`null\`. db also gives \`null\`.
Nhìn cổng nội bộ dễ tưởng khách truy cập được. Quốc sẽ báo nhầm một cổng đang đóng.|Internal ports may look public. Quoc could report a closed port as open.
Bảng này chỉ mô phỏng cấu hình. Cần kiểm từ bên ngoài mạng khi triển khai thật.|This table models configuration. Real deployment needs an external check.
Bạn chọn 8000 vì API hay dùng cổng ấy. Bảng chỉ ghi cổng công khai.|You choose 8000 for an API. The table records public ports only.
Bạn chọn 0 vì db đóng. \`None\` được gửi thành \`null\`.|You choose 0 for a closed port. \`None\` becomes \`null\`.`),
  exercise("Cổng chuyển tin|Stream gateway", proxy, [get("/proxy?path=/events",{upstream:"http://api:8000/events",buffer:false}),get("/proxy?path=/info",{upstream:"http://api:8000/info",buffer:true}),get("/proxy?path=/live",{upstream:"http://api:8000/live",buffer:true})], [["path != \"/events\"","True"],["8000","443"],["path != \"/events\"","not path == '/events'"]], `
Lộc chuyển tin giờ tàu qua \`Nginx\`. Màn hình nhận dồn cả loạt tin cũ. Anh muốn tắt gom đệm riêng cho đường phát tin.|Loc sends train updates through \`Nginx\`. The board gets batches of old news. He needs buffering disabled only for the feed.
path là đường dẫn bắt đầu bằng dấu gạch chéo. Máy nội bộ tên api dùng cổng 8000.|path starts \`with\` a slash. The internal service api listens on 8000.
Viết \`GET /proxy\` nhận path kiểu chuỗi.~Trả 200 với upstream là http://api:8000 nối path và buffer kiểu boolean, chỉ sai cho /events.|Write \`GET /proxy\` \`with\` string path.~Return 200 \`with\` upstream set to http://api:8000 plus path and boolean buffer \`false\` only for /events.
Đường nào cần chuyển dữ liệu ngay khi có?|Which path must stream immediately?
Hãy giữ nguyên dấu gạch chéo đầu.|Keep the leading slash.
Với /events, hàm nối đúng địa chỉ nội bộ. Nó trả buffer sai để cổng gửi ngay.|For /events the handler joins the internal address. It sets buffer \`false\` for immediate forwarding.
Dùng cổng 443 vì khách truy cập HTTPS có vẻ đúng. Máy sẽ hỏi nhầm cổng của dịch vụ sau proxy.|Using 443 for HTTPS seems right. The gateway would contact the wrong internal port.
Bài trả cấu hình giả. \`Nginx\` thật cần proxy_buffering off cho luồng và kiểm thời điểm nhận từ bên ngoài.|This is a mock configuration. Real \`Nginx\` needs proxy_buffering off for streams and an external timing check.
Bạn tắt đệm toàn bộ vì muốn nhanh. Đường thường vẫn cần bật.|You disable buffering everywhere. Ordinary routes keep it enabled.
Bạn bỏ path vì máy đã có địa chỉ. Cổng sẽ gọi sai đường.|You omit the path because the host is known. The gateway calls the wrong route.`),
  fix("Khởi động sớm|Premature startup", start, [get("/start?db=true&api=true",{ready:true}),get("/start?db=false&api=true",{ready:false}),get("/start?db=true&api=false",{ready:false})], [["db and api","db or api"],["db and api","db"],["db and api","all([db, api])"]], `
Mỹ chạy trang tra tuyến xe. Cổng nhận khách khi mới có cơ sở dữ liệu. Khách nhìn thấy lỗi vì API chưa lên.|My runs a route finder. The gateway admits customers when only the database starts. They see errors because the API is missing.
start nhận hai cờ sẵn sàng và đang dùng or.|start takes two readiness flags and uses or.
Sửa \`GET /start\` nhận db và api kiểu boolean.~Trả 200 với \`{"ready": true}\` chỉ khi cả hai đúng, còn lại trả \`false\`.|Fix \`GET /start\` \`with\` boolean db and api.~Return 200 \`with\` \`{"ready": true}\` only when both are \`true\`, otherwise \`false\`.
Thiếu một dịch vụ thì sao?|What if one service is missing?
Hãy xét cả hai điều kiện.|Check both conditions.
Khi db đúng nhưng api sai, hàm báo \`false\`. Khi cả hai đúng, cổng mới nhận khách.|With db \`true\` and api \`false\`, the handler reports \`false\`. Both must be \`true\` to admit visitors.
Dùng or có vẻ giúp cổng mở sớm. Khách lại gặp lỗi ngay khi tìm tuyến.|Using or opens sooner. Customers then get errors on lookup.
Compose có thể chờ healthcheck khi khởi động. Bài chỉ mô phỏng trạng thái, còn máy thật cần kiểm cả khi đang chạy.|Compose can wait for health checks on startup. This model uses flags. Real checks must continue at runtime.
Bạn xét mỗi db vì khởi động trước. API vẫn có thể chưa chạy.|You check only db because it starts first. The API may still be down.
Bạn dùng chuỗi \`true\` vì query là chữ. \`FastAPI\` đã đổi thành boolean.|You use text \`true\` for a query. \`FastAPI\` has converted it to a boolean.`)
]);
