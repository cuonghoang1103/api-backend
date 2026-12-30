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
    return {"empty": not orders}
`;
export default lesson("fa-9-1-testclient", "9.1 — TestClient basics", [
  read("Lượt nhập chung|Shared orders", api, [number("/orders",[]),number("/orders",["red"],"client.post('/order/red')"),number("/orders",["red","blue"],"client.post('/order/red')\nclient.post('/order/blue')")], `
Kiên thử quầy đặt màu sơn. Hai lượt chạy riêng đều xanh. Khi thử liên tiếp, sổ có thêm màu cũ.|Kien tests paint orders. Each test passes alone. Together they reveal old entries.
orders được dùng chung trong ứng dụng.|orders is shared within an app.
Theo từng \`POST\` rồi ghi \`JSON\` từ \`GET /orders\`.|Trace each \`POST\` and record \`GET /orders\` \`JSON\`.
Sổ tạo lúc nào?|When is the list created?
Hai POST cùng nhóm có chung sổ không?|Do two calls share one list?
Nhóm đầu nhận []. Nhóm hai thêm red nên nhận ["red"]. Nhóm ba thêm red rồi blue nên thấy cả hai.|Group one gets []. Group two adds red and sees ["red"]. Group three adds both and sees ["red","blue"].
Tưởng mỗi lượt có sổ mới khiến Kiên bỏ sót dữ liệu cũ. Test sau phụ thuộc test trước.|Expecting a fresh list per call hides old data. Later tests depend on earlier tests.
Fixture có thể tạo ứng dụng mới cho từng test. Các lượt trong một test vẫn dùng chung trạng thái.|A fixture can create a new app per test. Calls within one test share state.
Bạn cộng cả ba nhóm vì thấy biến toàn cục. Mỗi nhóm nạp lại mã.|You add all groups for a global variable. Each reloads the app.
Bạn chọn blue vì đó là lượt cuối. append giữ cả red.|You choose blue as the last order. append keeps red too.`),
  exercise("Đơn bị từ chối|Rejected order", test, calls, [["    assert client.get","    return True\n    assert client.get"],["    assert reply.status_code","    return True\n    assert reply.status_code"],[" == []"," == list()"]], `
Hà kiểm máy nhận đơn sơn. Một đơn bị từ chối vẫn đi vào sổ. Người giao hàng chuẩn bị nhầm một thùng.|Ha checks paint orders. A rejected order still enters the register. The courier prepares an unwanted can.
API có \`POST /order/none\` và \`GET /orders\`. Hàm kiểm nhận \`TestClient\`.|The API has \`POST /order/none\` and \`GET /orders\`. The test takes a \`TestClient\`.
Viết check_order(client) gửi \`POST /order/none\` và kiểm 409 cùng \`{"detail": "empty"}\`.~Kiểm \`GET /orders\` trả []. Trả \`True\` khi mọi \`assert\` đạt.|Write check_order(client) to post /order/none and \`assert\` 409 \`with\` \`{"detail": "empty"}\`.~Check \`GET /orders\` returns []. Return \`True\` after all assertions pass.
Sau lời từ chối cần kiểm gì?|What follows a rejection?
Dùng client để đọc sổ.|Read the register through the client.
Test gửi đơn rồi kiểm mã và \`JSON\`. Nó gọi đường đọc sổ để xác nhận chưa có đơn.|The test submits an order and checks status and \`JSON\`. It reads the register to confirm no order exists.
Chỉ kiểm 409 dễ viết. Nếu máy ghi đơn trước khi báo lỗi, Hà vẫn thấy test xanh.|Checking 409 alone is easy. An early write would still pass.
\`TestClient\` chạy trong bộ nhớ. Kiểm toàn hệ thống còn cần xem hàng giao việc có nhận nhầm đơn không.|\`TestClient\` runs in memory. End-to-end tests can inspect the delivery queue too.
Bạn chỉ kiểm chữ empty. Sai mã vẫn lọt qua.|You check only empty. A wrong status can pass.
Bạn đọc biến orders vì có sẵn. Đường đọc công khai có thể hỏng riêng.|You inspect orders directly. The public route may fail independently.`, opts),
  fix("Sổ kiểm trống|Empty register", state, [get("/empty",{empty:true}),get("/empty",{empty:false},"client.post('/order/red')"),get("/empty",{empty:true},"client.post('/order/none')")], [["not orders","True"],["not orders","False"],["not orders","len(orders) == 0"]], `
Mạnh kiểm sổ trước khi khóa quầy. Máy luôn báo hết đơn. Đơn cuối ngày bị bỏ quên.|Manh checks before locking up. The screen always says empty. The last order gets missed.
empty trả \`True\` cố định. orders chứa các đơn đã nhận.|empty always returns \`True\`. orders holds accepted orders.
Sửa \`GET /empty\` để trả 200 với \`{"empty": true}\` khi sổ trống và \`false\` khi có đơn.|Fix \`GET /empty\` to return 200 \`with\` \`{"empty": true}\` for an empty register and \`false\` otherwise.
Đơn nào được ghi?|Which orders are saved?
Hãy xét danh sách hiện tại.|Inspect the current list.
Lượt nhận red thêm một đơn. empty thấy danh sách có phần tử nên trả \`false\`.|Accepting red adds one order. empty sees an item and returns \`false\`.
Trả \`True\` khớp ca đầu. Mạnh sẽ khóa cửa khi còn đơn.|\`True\` matches the first test. Manh would lock up \`with\` an order left.
Test nên thử trước và sau khi ghi. Một ca không phân biệt được giá trị cố định.|Test before and after writing. A single case cannot rule out a constant.
Bạn kiểm lần gọi gần nhất vì tưởng nó quyết định sổ. Đơn trước vẫn còn.|You check the latest call. Previous orders remain.
Bạn trả số lượng vì dễ đếm. Máy cần boolean.|You return a count. The terminal expects a boolean.`)
]);
