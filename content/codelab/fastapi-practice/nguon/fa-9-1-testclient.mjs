import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const api = `orders = []
@app.post("/order/{item}")
def order(item: str):
    if item == "none":
        raise HTTPException(409, "empty")
    orders.append(item)
    return {"count": len(orders)}
@app.get("/orders")
def list_orders():
    return orders
`;
const test = api + `def check_order(client):
    reply = client.post("/order/none")
    assert reply.status_code == 409
    assert reply.json() == {"detail": "empty"}
    assert client.get("/orders").json() == []
    return True
`;
const check = (setup, expected) => ["check_order(client)", expected, setup];
const bad = 'def try_check():\n    try: return check_order(client)\n    except AssertionError: return False\n';
const calls = [check("",true),["try_check()",false,bad+"orders.append('none')"],["try_check()",false,bad+"client.post=lambda path: type('Reply',(),{'status_code':200,'json':lambda self:{'detail':'empty'}})()"]];
const opts = {sample:"POST /order/none",start:api,tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi thử POST /order/none để thấy 409 với {\"detail\": \"empty\"}.|Save main.py, run fastapi dev, open /docs and try POST /order/none for 409 with {\"detail\": \"empty\"}."};
const state = api + `@app.get("/empty")
def empty():
    return {"empty": not orders, "pending": len(orders)}
`;
export default lesson("fa-9-1-testclient", "9.1 — TestClient basics", [
  read("Lượt nhập chung|Shared orders", api, [number("/orders",[]),number("/orders",["red"],"client.post('/order/red')"),number("/orders",["red","blue"],"client.post('/order/red')\nclient.post('/order/blue')")], `
Kiên thử máy nhận đơn sơn. Mỗi ca chạy riêng đều đúng, nhưng khi chạy cả bộ, máy lại hiện đơn của khách trước. Anh cần biết khi nào danh sách được tạo lại.|Kien tests a paint counter. Each test passes alone, yet the full suite shows a previous customer's order. He traces the lifetime of the order list.
\`orders\` nằm ngoài các hàm. \`order\` thêm màu vào sổ, còn \`list_orders\` trả toàn bộ danh sách.|The module creates \`orders\` once. The write route appends a color and the read route returns the list.
Lần theo các lượt đặt hàng trong từng nhóm. Ghi danh sách màu từ lượt \`GET /orders\` cuối nhóm.|Follow the orders within each group. Record the color list from the final \`GET /orders\`.
Lần đọc sổ có xóa dữ liệu không?|Does reading the register clear it?
Hai lượt đặt màu trong nhóm cuối chạy trên cùng ứng dụng hay hai ứng dụng?|Do the last two writes share an app?
Nhóm đầu chưa đặt gì nên trả \`[]\`. Nhóm hai thêm \`red\` nên có một màu. Nhóm cuối đặt \`red\` rồi \`blue\`, vì vậy cả hai màu xuất hiện theo thứ tự đó.|The empty register gives \`[]\`. The next group adds red and gets \`["red"]\`. The last group posts red and then blue, so both appear in that order.
Mỗi yêu cầu gọi lại hàm nên dễ tưởng danh sách cũng được tạo lại. Nếu viết test theo giả định ấy, Kiên sẽ thấy kết quả phụ thuộc vào thứ tự chạy.|A fresh function call can look like a fresh list. Tests based on that assumption can pass or fail depending on which ran first.
Nhóm có thể dùng fixture, tức đoạn chuẩn bị dữ liệu cho test, để tạo ứng dụng mới mỗi lần. Trong một test, các lượt gọi vẫn nên dùng cùng sổ để kiểm thay đổi.|A test fixture can build a fresh app for each test. Calls within one test should still share a register so that changes remain visible.
Bạn cộng cả ba nhóm vì thấy biến toàn cục. Mỗi nhóm nạp lại mã.|You carry the global list across groups. Each group reloads the app.
Bạn chỉ ghi màu cuối vì đó là lượt mới nhất. \`append\` giữ màu cũ.|You record the latest color only. Appending keeps previous entries.`),
  exercise("Đơn bị từ chối|Rejected order", test, calls, [["    assert client.get","    return True\n    assert client.get"],["    assert reply.status_code","    return True\n    assert reply.status_code"],[" == []"," == list()"]], `
Hà kiểm máy nhận đơn sơn sau khi một khách báo đã hủy mà hàng vẫn được giao. Máy trả lỗi đúng nhưng sổ lại có thêm đơn bị từ chối. Hà muốn bộ test phát hiện cả hai phần của sự cố.|The paint desk rejects an order but the courier still prepares it. Ha finds that the API reports an error while writing the order to the register. She needs a test that checks both outcomes.
API đã có \`POST /order/{item}\` và \`GET /orders\`. Máy chấm truyền một \`TestClient\` vào hàm kiểm, với sổ ban đầu trống trên bản đúng.|The app already accepts orders and lists them. Your function receives a \`TestClient\`. The correct version starts with an empty register.
Viết \`check_order(client)\` gửi \`POST /order/none\`. Dùng \`assert\` kiểm mã 409 và JSON \`{"detail": "empty"}\`.~Gọi \`GET /orders\` và kiểm JSON là \`[]\`. Trả \`True\` khi mọi phép kiểm đạt, để lỗi kiểm tra thoát ra khi trượt.|Write \`check_order(client)\` to send \`POST /order/none\`. Assert status 409 and body \`{"detail": "empty"}\`.~Read \`GET /orders\` and assert that it returns \`[]\`. Return \`True\` only after all checks pass and let failures propagate.
Người giao hàng đọc dữ liệu từ đường nào?|Which route does the courier use?
Hãy kiểm cả hậu quả của lượt ghi sau khi đọc phản hồi lỗi.|Check the state after checking the refusal.
Test gửi mã \`none\` rồi so mã HTTP và JSON. Sau đó nó đọc sổ qua API và xác nhận danh sách vẫn trống. Nếu máy ghi nhầm đơn, phép kiểm cuối sẽ dừng hàm.|The test sends \`none\` and checks the status and body. It then reads the register through the public API. A stray order makes the last assertion fail.
Chỉ kiểm 409 trông đủ vì khách đã thấy lời từ chối. Nếu mã ghi đơn trước khi báo lỗi, test vẫn xanh trong lúc người giao hàng chuẩn bị nhầm thùng sơn.|Checking 409 alone confirms what the customer saw. An early write would still pass while the courier prepares an unwanted can.
Ở đây máy chấm thay phản hồi hoặc dữ liệu để thử bộ kiểm. Khi làm thật, Hà còn có thể kiểm hàng đợi giao hàng để chắc đơn hỏng chưa được chuyển đi.|The grader changes replies or state to test your assertions. In production tests, Ha can also check the dispatch queue for an unwanted job.
Bạn chỉ tìm chữ \`empty\` vì nghĩ thế đủ. Mã sai vẫn lọt qua.|You check only \`empty\`. The wrong status could pass.
Bạn đọc trực tiếp \`orders\` vì có sẵn. Đường đọc của người giao hàng cũng có thể hỏng.|You inspect \`orders\` directly. The courier's read route can fail independently.`, opts),
  fix("Sổ kiểm trống|Empty register", state, [
    get("/empty",{empty:true,pending:0}),
    get("/empty",{empty:false,pending:1},"client.post('/order/red')"),
    get("/empty",{empty:true,pending:0},"client.post('/order/none')"),
    get("/empty",{empty:false,pending:2},"client.post('/order/red')\nclient.post('/order/blue')"),
  ], [["not orders","len(orders) <= 1"],["\"pending\": len(orders)","\"pending\": 0"],["not orders","len(orders) == 0"]], `
Mạnh đóng quầy khi màn hình báo đã hết đơn. Hôm qua một thùng sơn vẫn nằm chờ vì màn hình vẫn hiện sổ trống khi chỉ còn một đơn. Anh cần kiểm lại tình trạng sau mỗi lượt đặt.|Manh closes the counter when the screen says there are no orders. Yesterday a can was left behind because the screen reported an empty register with one order left. He needs the flag to follow actual orders.
\`orders\` chứa các màu đã nhận. \`order\` từ chối mã \`none\`, còn \`empty\` đang coi một đơn cũng là trống. Trường \`pending\` đếm số đơn còn chờ.|The list \`orders\` holds accepted colors. The code \`none\` is rejected. The current \`empty\` handler treats one order as an empty list. The field \`pending\` counts outstanding orders.
Sửa \`GET /empty\` để trả 200 với \`{"empty": true, "pending": 0}\` khi sổ trống. Khi có đơn, trả \`empty\` là \`false\` và ghi số đơn vào \`pending\`.~Giữ các đường nhận và đọc đơn như cũ.|Fix \`GET /empty\` to return 200 with \`{"empty": true, "pending": 0}\` for an empty register. Otherwise set \`empty\` to \`false\` and put the order count in \`pending\`.~Keep the existing order routes.
Lượt bị từ chối có làm thay đổi sổ không?|Does a rejected order change the register?
Hãy xét giá trị đúng sai của danh sách hiện tại.|Consider how Python treats an empty list in a condition.
Khi khách đặt \`red\`, \`order\` thêm một phần tử. Hàm lấy độ dài danh sách làm \`pending\` và kiểm danh sách có trống không, nên trả \`{"empty": false, "pending": 1}\`. Nếu chỉ có lượt \`none\`, sổ vẫn trống và hàm trả đúng.|An accepted \`red\` order makes the list nonempty. The handler counts one order and returns \`{"empty": false, "pending": 1}\`. A rejected \`none\` leaves an empty register, so the flag stays true.
Bản cũ dùng \`<= 1\` vì người viết tưởng đơn cuối đã được giao khi quầy chuẩn bị đóng. Kiểm lúc mới mở và khi có hai đơn đều cho kết quả đúng. Chỉ khi còn đúng một đơn, màn hình mới báo trống khiến Mạnh đóng quầy quá sớm.|The original check assumes the last order has already gone out. It works at zero and at two orders, so a test that skips the single-order case misses the error that makes Manh close early.
Một ca hồi quy nên đọc trước và sau lượt ghi thành công. Thêm lượt bị từ chối giúp phân biệt đơn đã nhận với lần khách chỉ thử đặt.|A regression test should read before and after a successful write. A rejection case distinguishes a real order from an attempted one.
Bạn xét lượt gần nhất vì nghĩ nó quyết định sổ. Đơn trước vẫn còn.|You check the latest attempt. Earlier orders remain.
Bạn dùng số đơn làm giá trị \`empty\` vì Python hiểu số 0 là sai. Màn hình cần cờ đúng khi số đơn bằng 0, còn số đếm nằm trong \`pending\`.|You use the count for \`empty\` because Python treats zero as false. The screen needs a true flag at zero and the count in \`pending\`.`)
]);
