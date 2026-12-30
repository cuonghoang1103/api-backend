import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const source = `from pydantic import BaseModel, ConfigDict

class Order(BaseModel):
    model_config = ConfigDict(extra="forbid")
    units: int

stock = 3

@app.post("/reserve")
def reserve(order: Order):
    global stock
    if order.units < 1 or order.units > stock:
        raise HTTPException(409, "unavailable")
    stock -= order.units
    return {"left": stock}

@app.get("/stock")
def count():
    return {"left": stock}
`;
const answer = source + `def test_stock(client):
    reply = client.post("/reserve", json={"units": 2})
    assert reply.status_code == 200
    assert reply.json() == {"left": 1}
    denied = client.post("/reserve", json={"units": 2})
    assert denied.status_code == 409
    assert denied.json() == {"detail": "unavailable"}
    assert client.get("/stock").json() == {"left": 1}
    assert client.post("/reserve", json={"units": 1, "extra": 1}).status_code == 422
    assert client.get("/stock").json() == {"left": 1}
    return True
`;
const check = 'def run_test():\n    try: return test_stock(client)\n    except AssertionError: return False\n';
const mutation = (body, expected=false) => ["run_test()",expected,check+body];
const cases = [
  ["test_stock(client)",true],
  mutation('app.title="Demo"',true),
  mutation("app.description = 'New text'", true),
  mutation('old=client.post\\ndef wrong_status(path, json):\\n    response=old(path, json=json)\\n    if response.status_code==200: response.status_code=201\\n    return response\\nclient.post=wrong_status'.replaceAll('\\n','\n')),
  mutation('client.get=lambda path: type("Reply",(),{"json":lambda self:{"left":3}})()'),
  mutation('client.post=lambda *a,**kw: type("Reply",(),{"status_code":200,"json":lambda self:{"left":1}})()'),
  mutation('old=client.post\ndef post(path, json):\n    return old(path,json={"units":json["units"]})\nclient.post=post'),
  mutation('old=client.post\ndef post(path,json):\n    reply=old(path,json=json)\n    if reply.status_code==409: reply.status_code=404\n    return reply\nclient.post=post')
];
export default lesson("fa-9-5-lab", "9.5 — Lab 9: tests that go red", [
  exercise("Bộ thử đặt vật liệu|Material reservation tests", answer, cases, [["    assert client.get","    return True\n    assert client.get"],["    assert client.post","    return True\n    assert client.post"],["assert reply.status_code == 200","assert 200 == reply.status_code"]], `
Quyên kiểm máy đặt đất nặn cho xưởng thủ công. Một bản cập nhật vẫn báo hết hàng đúng lúc nhưng lại trừ kho cả khi từ chối đơn. Cô cần test phát hiện lỗi ấy mà vẫn chạy qua khi đồng nghiệp chỉ đổi tên ứng dụng.|The clay workshop's booking API refused an oversized order and still deducted stock. Quyen needs a test that catches this regression. A harmless change to the app title should leave the test green.
Kho bắt đầu với ba phần đất. \`Order\` chỉ nhận \`units\`, \`reserve\` trừ kho khi đủ và \`count\` đọc số còn lại. Hàm kiểm nhận một \`TestClient\` mới.|The supplied API starts with three units. \`Order\` accepts just \`units\`. The reservation route deducts stock, and the stock route shows the balance. Your test gets a fresh client.
Viết \`test_stock(client)\`. Gửi \`POST /reserve\` với \`{"units": 2}\` và kiểm 200 cùng \`{"left": 1}\`.~Gửi lại đơn đó, kiểm 409 cùng \`{"detail": "unavailable"}\` rồi kiểm \`GET /stock\` vẫn trả \`{"left": 1}\`.~Gửi \`{"units": 1, "extra": 1}\`, kiểm 422 và đọc lại kho để xác nhận còn một phần.~Dùng \`assert\`, để lỗi thoát ra khi trượt và trả \`True\` khi đạt.|Write \`test_stock(client)\`. Post \`{"units": 2}\` to \`/reserve\` and check 200 with \`{"left": 1}\`.~Repeat the order and assert 409 with \`{"detail": "unavailable"}\`. Verify \`GET /stock\` still shows \`{"left": 1}\`.~Send \`{"units": 1, "extra": 1}\`, check 422 and confirm the balance again.~Use assertions that can fail normally. Return \`True\` on success.
Làm sao biết kho bị trừ dù khách nhận đúng mã lỗi?|How can you tell whether a rejection changed stock?
Hãy đọc lại kho sau từng trường hợp từ chối.|Read the balance after each refusal.
Đơn đầu lấy hai phần nên còn một. Hàm kiểm cả mã 200 và số dư trong JSON trước khi gửi lại đơn. Lần thứ hai kho thiếu đất nên hàm kiểm câu 409 rồi gọi \`GET /stock\` để chắc số dư vẫn là 1. Khi trường thừa gây 422, phép đọc cuối xác nhận lượt đó cũng không làm thay đổi kho.|The first order leaves one unit. The second gets a refusal and the test checks the balance. An extra field triggers validation, so the last read confirms that this request also left stock intact.
Chỉ so mã trả về dễ cho cảm giác đã kiểm đủ. Nếu ứng dụng báo 409 sau khi trừ kho, Quyên vẫn thấy test xanh còn khách tiếp theo lại không mua được đất.|Status checks alone can look complete. If the app deducts stock before returning 409, the test passes and the next customer loses a sale.
Ở đây bộ chấm cho cùng hàm thử chạy với các câu trả lời sai để xem phép kiểm nào phát hiện lỗi. Ở dự án thật, nhóm có thể chạy cùng bộ test trên các bản API cố ý sửa sai để tìm những quy tắc chưa được kiểm.|The grader varies client replies to see which assertions fail. Teams can also run tests against deliberately changed versions of the API to find gaps in coverage.
Bạn so cả câu chữ của lỗi 422 vì muốn chặt chẽ. Thư viện có thể đổi lời nhắn mà vẫn từ chối đúng.|You assert the full 422 message for precision. A library update can change the wording while preserving rejection.
Bạn bắt \`AssertionError\` rồi trả \`True\` để bộ kiểm tiếp tục. Khi đó lỗi sẽ bị che.|You catch assertion failures to keep running. Returning success hides the defect.`, {start:source,groups:groups(3,3,2),sample:"GET /stock",tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi gọi GET /stock để thấy 200 với {\"left\": 3}.|Save main.py, run fastapi dev, open /docs and call GET /stock for 200 with {\"left\": 3}."})
]);
