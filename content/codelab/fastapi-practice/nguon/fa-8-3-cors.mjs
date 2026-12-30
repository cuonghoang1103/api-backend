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
Bình mở trang kiểm kho vải trên máy quầy và máy bán hàng. Cả hai gọi cùng địa chỉ, nhưng trang bán hàng báo không đọc được số mét vải. Anh muốn biết máy chủ đã từ chối yêu cầu hay trình duyệt đã giấu phản hồi.|Binh can see fabric stock on the desk site but not on the shop site. Both pages call the same API. He checks whether the server refused the request or the browser withheld its reply.
\`CORSMiddleware\` quyết định trang nào được phép đọc dữ liệu từ địa chỉ khác. Hàm \`stock\` ghi \`read\` vào \`log\` rồi trả số mét còn lại.|The CORS middleware allows one website to read a cross-origin response. The stock handler logs each read and returns the remaining length.
Đọc \`Origin\` trong từng yêu cầu. Lượt đầu ghi mã HTTP, hai lượt sau ghi giá trị header mà lệnh lấy ra, kể cả \`None\`.|Check each \`Origin\`. Record the status for the first call and the requested header value for each later call, including \`None\`.
Cả hai trang có gọi cùng một đường không?|Do the two pages call the same route?
\`headers.get\` trả gì khi không có tên cần tìm?|What does \`headers.get\` return when a header is absent?
Lượt đầu gọi đúng \`/stock\` nên nhận 200. Trang quầy có trong danh sách nên lượt hai đọc được \`https://desk.test\`. Trang bán hàng không có tên trong đó, vì vậy lượt ba nhận \`None\` dù hàm vẫn chạy.|The first request reaches \`/stock\` and gets 200. The second reads \`https://desk.test\` because that origin is allowed. The last request also reaches the route, but its missing header gives \`None\`.
Nếu chỉ nhìn thông báo trên trình duyệt, Bình dễ kết luận kho chưa nhận yêu cầu. Anh có thể gửi lại nhiều lần trong khi sổ đã ghi từng lượt đọc.|A browser error can look like a failed request. Binh might keep retrying even though the server has logged every read.
Khi điều tra lỗi CORS, nhóm thường kiểm nhật ký máy chủ và mã HTTP trước. Nếu API trả 500 thiếu header, trình duyệt cũng có thể chỉ báo lỗi CORS.|Check the server log before changing CORS settings. A 500 response without the required header can produce the same browser complaint.
Bạn ghi 403 vì trang bị chặn. Trình duyệt mới là nơi hạn chế việc đọc.|You choose 403 because the page is blocked. The browser restricts the read.
Bạn ghi chuỗi rỗng vì header vắng. Phép tra trả \`None\`.|You expect an empty string. The lookup returns \`None\`.`, {sample:"GET /stock"}),
  exercise("Kho vải|Fabric inventory", api, [get("/stock",{left:3}),check("https://desk.test"),check("https://shop.test")], [["desk.test","shop.test"],["log.append","print"],["[\"https://desk.test\"]","(\"https://desk.test\",)"]], `
Yến bán vải may rèm cho các cửa hàng. Trang quầy cần biết còn bao nhiêu mét để báo giá, còn trang nhà cung cấp chỉ được xem danh mục. Cô muốn trình duyệt cho riêng trang quầy đọc số tồn.|Yen's staff quote curtain fabric by the metre. Their desk page needs the remaining length, but the supplier page should only see the catalogue. Yen wants the browser to expose this response only to the desk.
\`log\` đang trống. FastAPI có \`CORSMiddleware\` để kiểm origin, tức tổ hợp giao thức, tên máy và cổng của trang gửi yêu cầu.|The empty \`log\` records stock reads. \`CORSMiddleware\` checks the page origin, which includes the scheme, host and port.
Viết \`stock\` cho \`GET /stock\`. Mỗi lượt ghi \`read\` vào \`log\` và trả 200 với \`{"left": 3}\`.~Chỉ cho origin \`https://desk.test\` nhận \`Access-Control-Allow-Origin\` với chính giá trị đó. Trang khác vẫn gọi được hàm nhưng không nhận header này.|Implement \`GET /stock\`. Log \`read\` once per call and return 200 with \`{"left": 3}\`.~Send \`Access-Control-Allow-Origin\` only for \`https://desk.test\` and echo that origin. Other requests still run the route without that header.
Trang quầy gửi cả giao thức hay chỉ tên máy?|Does the browser send just the host or also the scheme?
Hãy đăng ký danh sách cho phép trên ứng dụng thay vì sửa từng phản hồi.|Configure the allowed list on the app rather than editing each reply.
Khi trang quầy hỏi số tồn, \`stock\` ghi một lượt và trả ba mét. Middleware thấy origin khớp nên gắn header cho trình duyệt. Với trang khác, phần thân vẫn có số 3 nhưng trình duyệt không cho trang đọc nó.|The handler logs the visit and returns three metres. The middleware recognizes the desk origin and adds the header. A different origin still gets the response on the wire, but browser scripts cannot read it.
Chỉ ghi \`desk.test\` có vẻ đủ vì đó là tên quen thuộc. Trình duyệt gửi cả \`https://\` nên hai giá trị không khớp và nhân viên không thấy số tồn.|The familiar host name looks sufficient. The browser includes the scheme, so a host-only entry would hide the count from staff.
CORS chỉ kiểm việc đọc từ trình duyệt. Để bảo vệ số tồn thật, Yến cần kiểm quyền ở API vì một chương trình ngoài trình duyệt vẫn đọc được dữ liệu.|CORS governs browser access. A real inventory service must also check permissions because a script outside a browser can read the body directly.
Bạn dùng \`*\` để thử nhanh. Trang nhà cung cấp cũng sẽ đọc được số tồn.|You use \`*\` for a quick test. It also lets the supplier read stock.
Bạn bỏ ghi sổ cho trang lạ vì tưởng yêu cầu bị chặn. Lượt đọc vẫn chạy.|You skip the log for strangers. Their requests still reach the handler.`, {start: `from fastapi.middleware.cors import CORSMiddleware

log = []
`}),
  fix("Lời hỏi trước|Preflight", rules, [post("/order",{ok:true}),[pre("POST")+".status_code",200],[pre("DELETE")+".status_code",400],[pre("POST")+".headers.get('access-control-allow-credentials')","true"]], [["[\"POST\"]","[\"GET\"]"],["True,","False,"],["[\"POST\"]","(\"POST\",)"]], `
Liêm đặt linh kiện trên trang nội bộ. Khi anh bấm gửi đơn, trình duyệt hỏi máy chủ xem trang có được dùng phương thức ghi không. Câu hỏi bị từ chối nên kho chưa hề nhận đơn.|Liem clicks Submit on the parts portal. Before sending the order, the browser asks whether the site may use POST. The server refuses that check, so the warehouse never sees the order.
\`CORSMiddleware\` đã cho phép \`https://desk.test\` và cookie. Mục \`allow_methods\` đang liệt kê \`GET\` dù đường \`/order\` dùng \`POST\`.|The middleware accepts \`https://desk.test\` and credentials. Its \`allow_methods\` list contains \`GET\`, while the order route uses \`POST\`.
Sửa cấu hình để lượt \`OPTIONS /order\` từ trang quầy hỏi quyền dùng \`POST\` nhận 200 và \`Access-Control-Allow-Credentials\` bằng \`true\`.~Vẫn từ chối câu hỏi về \`DELETE\` với 400. Giữ \`POST /order\` trả 200 với \`{"ok": true}\`.|Fix the desk preflight so \`OPTIONS /order\` asking for \`POST\` gets 200 and \`Access-Control-Allow-Credentials\` set to \`true\`.~Keep the \`DELETE\` preflight at 400 and the actual \`POST /order\` at 200 with \`{"ok": true}\`.
Trình duyệt hỏi quyền cho bước hiện tại hay bước sắp tới?|Which request is the browser asking permission to make?
Hãy đọc \`Access-Control-Request-Method\` trong lời gọi thử.|Inspect the requested method in the example headers.
Middleware nhận \`OPTIONS\` rồi đọc phương thức dự kiến trong header. Khi danh sách có \`POST\`, nó trả 200 cho câu hỏi và cho phép gửi cookie. Nếu máy hỏi về \`DELETE\`, danh sách không khớp nên nhận 400.|The middleware reads the proposed method from the preflight header. With \`POST\` allowed, the desk receives 200 and permission to use credentials. A request to use \`DELETE\` still gets 400.
Bạn dễ thêm \`OPTIONS\` vì đó là phương thức đang bị lỗi. Nhưng trình duyệt cần giấy phép cho lượt đặt hàng tiếp theo, nên đơn của Liêm vẫn nằm trên máy.|Adding \`OPTIONS\` seems natural when that call fails. The browser is asking about the next request, so Liem's order would still be held back.
Với trang dùng cookie, hãy khai báo origin cụ thể và kiểm phiên ở đường đặt hàng. Câu trả lời cho preflight chưa xác nhận người mua là ai.|Use explicit origins for cookie-based clients. The actual order still needs a session check because the preflight does not identify the buyer.
Bạn cho phép mọi phương thức để khỏi sửa lần nữa. Cấu hình ấy cũng cho phép hỏi quyền xóa.|You allow every method to avoid another change. That also approves deletion.
Bạn tắt \`allow_credentials\` vì chỉ muốn thử gửi đơn. Trang cần đọc được phản hồi có cookie.|You disable credentials to test ordering. The page needs access to credentialed replies.`, opts)
]);
