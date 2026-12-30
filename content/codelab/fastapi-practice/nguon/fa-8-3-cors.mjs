import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const api = `from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(CORSMiddleware, allow_origins=["https://desk.test"])
log = []

@app.get("/stock")
def stock():
    log.append("read")
    return {"left": 3}
`;
const rules = `from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://desk.test"],
    allow_credentials=True,
    allow_methods=["POST"],
)

@app.post("/order")
def order():
    return {"ok": True}
`;
const query = origin => 'client.get("/stock", headers={"Origin":"'+origin+'"})';
const check = origin => ['['+query(origin)+'.headers.get("access-control-allow-origin"),log]',[origin==="https://desk.test"?origin:null,["read"]]];
const pre = method => 'client.options("/order", headers={"Origin":"https://desk.test","Access-Control-Request-Method":"'+method+'"})';
const opts = {sample:"POST /order",tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi thử POST /order để thấy 200 với {\"ok\": true}.|Save main.py, run fastapi dev, open /docs and try POST /order for 200 with {\"ok\": true}."};
export default lesson("fa-8-3-cors", "8.3 — CORS for a browser frontend", [
  read("Hai màn hình|Two screens", api, [[query("https://desk.test")+".status_code",200],[query("https://desk.test")+".headers.get('access-control-allow-origin')","https://desk.test"],[query("https://shop.test")+".headers.get('access-control-allow-origin')",null]], `
Bình xem kho vải ở hai màn hình. Cả hai gọi cùng API. Một trang không đọc được số mét vải.|Binh checks fabric stock on two screens. Both use one API. One page cannot read the count.
CORS cho phép trang desk.test đọc phản hồi. stock ghi mỗi lượt vào log.|CORS allows desk.test to read replies. stock logs each request.
Theo yêu cầu \`GET\` rồi đọc mã và hai giá trị header theo thứ tự.|Trace the \`GET\` calls and record status then both header values.
Máy chủ có trả dữ liệu không?|Does the server reply?
Trang nào có trong danh sách?|Which page is listed?
Lượt đầu nhận 200. Lượt hai có header https://desk.test. Lượt ba thiếu header nên nhận \`None\`.|The first call gets 200. The second gets https://desk.test. The third lacks the header and gives \`None\`.
Bình tưởng máy chủ chặn trang lạ. Hàm vẫn chạy nhưng trình duyệt giấu kết quả.|Binh expects the server to block the page. The handler runs but the browser hides its reply.
Ở kho thật cần kiểm quyền riêng. Công cụ ngoài trình duyệt không chịu giới hạn này.|A real store needs access control. Nonbrowser clients ignore this rule.
Bạn chọn 403 vì trang bị chặn. Lượt \`GET\` vẫn chạy.|You choose 403 for blocking. \`GET\` still runs.
Bạn chọn chuỗi rỗng vì thiếu header. get trả \`None\`.|You choose an empty string. A missing header gives \`None\`.`, {sample:"GET /stock"}),
  exercise("Kho vải|Fabric inventory", api, [get("/stock",{left:3}),check("https://desk.test"),check("https://shop.test")], [["desk.test","shop.test"],["log.append","print"],["[\"https://desk.test\"]","(\"https://desk.test\",)"]], `
Yến quản lý vải may rèm. Trang nội bộ cần đọc số mét còn lại. Trang của nhà cung cấp không được đọc qua trình duyệt.|Yen manages curtain fabric. The internal page needs the remaining length. A supplier page should lack browser access.
log đang trống. \`CORSMiddleware\` có thể thêm header cho trang được phép.|log starts empty. \`CORSMiddleware\` can add headers for allowed pages.
Viết \`GET /stock\` trả 200 với \`{"left": 3}\` và ghi read vào log mỗi lượt.~Chỉ cho origin https://desk.test nhận header \`Access-Control-Allow-Origin\` chứa chính địa chỉ đó.|Write \`GET /stock\` returning 200 \`with\` \`{"left": 3}\` and log read per call.~Only https://desk.test gets \`Access-Control-Allow-Origin\` \`with\` its own address.
Origin gồm những phần nào?|What makes up an origin?
Hãy đặt middleware quanh ứng dụng.|Add middleware around the app.
Máy gọi stock và ghi read. Middleware thêm header khi origin khớp danh sách.|The server calls stock and logs read. Middleware adds the header for a matching origin.
Chỉ ghi tên miền có vẻ đủ. Trình duyệt gửi cả giao thức nên Yến sẽ không đọc được dữ liệu.|A hostname alone looks sufficient. The browser includes the scheme, so Yen loses access.
Cổng thử và cổng thật tạo hai origin khác nhau. Nhóm cần khai báo từng địa chỉ chính xác.|Test and production ports form different origins. List each exact address.
Bạn dùng dấu sao để thử nhanh. Trang khác cũng đọc được.|You use a wildcard for quick testing. Other pages gain access.
Bạn bỏ log cho trang lạ vì tưởng nó bị chặn. \`GET\` vẫn tới hàm.|You skip logging for unknown pages. \`GET\` still reaches the handler.`),
  fix("Lời hỏi trước|Preflight", rules, [post("/order",{ok:true}),[pre("POST")+".status_code",200],[pre("DELETE")+".status_code",400],[pre("POST")+".headers.get('access-control-allow-credentials')","true"]], [["[\"POST\"]","[\"GET\"]"],["True,","False,"],["[\"POST\"]","(\"POST\",)"]], `
Liêm đặt linh kiện bằng trang nội bộ. Trình duyệt hỏi trước khi gửi đơn. Câu hỏi bị từ chối nên đơn chưa tới kho.|Liem orders parts on an internal page. The browser asks permission first. The rejected check prevents the order.
\`CORSMiddleware\` đã cho phép cookie từ desk.test. Danh sách phương thức chỉ có \`GET\`.|\`CORSMiddleware\` allows cookies from desk.test. Only \`GET\` is listed.
Sửa để \`OPTIONS\` từ https://desk.test hỏi \`POST /order\` nhận 200 và \`Access-Control-Allow-Credentials\` là \`true\`.~Giữ \`DELETE\` bị từ chối với 400 và \`POST /order\` trả 200 với \`{"ok": true}\`.|Allow \`OPTIONS\` from https://desk.test asking for \`POST /order\` to get 200 and \`Access-Control-Allow-Credentials\` \`true\`.~Keep \`DELETE\` at 400 and \`POST /order\` at 200 \`with\` \`{"ok": true}\`.
Trình duyệt đang hỏi phương thức nào?|Which method is requested?
Hãy xem danh sách allow_methods có cho phép phương thức đặt hàng không.|Check allow_methods.
Middleware đọc phương thức dự kiến. Nó cho phép \`POST\` nhưng trả 400 khi khách hỏi \`DELETE\`.|Middleware reads the proposed method. It allows \`POST\` but returns 400 for \`DELETE\`.
Thêm \`OPTIONS\` có vẻ đúng vì đó là yêu cầu hiện tại. Trình duyệt vẫn chặn đơn nếu \`POST\` thiếu.|Adding \`OPTIONS\` seems natural. The browser still stops the order if \`POST\` is missing.
Với cookie, hãy liệt kê các trang đáng tin. Máy chủ vẫn phải kiểm phiên và chống yêu cầu giả mạo.|List trusted pages when using cookies. The server still needs session and request checks.
Bạn cho phép mọi phương thức để tránh lỗi. \`DELETE\` cũng qua được.|You allow all methods. \`DELETE\` passes too.
Bạn bỏ credentials để khỏi cấu hình cookie. Trang không đọc được phản hồi có phiên.|You drop credentials for simplicity. The page loses access to session replies.`, opts)
]);
