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
Quyên kiểm hệ thống đặt đất nặn cho xưởng thủ công. Một đợt cập nhật đã trừ kho cả khi quầy từ chối đơn. Cô cần bộ test phát hiện lỗi mà vẫn cho phép đổi tên ứng dụng.|Quyen tests clay reservations for a craft studio. An update deducted inventory even for rejected orders. Her tests must catch that without failing on a title change.
API đã có sẵn. Kho bắt đầu với ba phần đất. Test nhận client mới và dùng \`assert\` để báo lỗi.|The API is ready. Stock starts at three units. The test takes a fresh client and reports failures \`with\` \`assert\`.
Viết test_stock(client) gọi \`POST /reserve\` với \`{"units": 2}\` và kiểm 200 cùng \`{"left": 1}\`.~Gửi lại yêu cầu trên và kiểm 409 cùng \`{"detail": "unavailable"}\`. Kiểm \`GET /stock\` vẫn trả \`{"left": 1}\`.~Gửi \`{"units": 1, "extra": 1}\`, kiểm 422 và đọc lại kho để chắc chắn vẫn còn 1.~Trả \`True\` nếu mọi kiểm tra đạt. Để \`AssertionError\` thoát ra khi test trượt.|Write test_stock(client) to post \`{"units": 2}\` to /reserve and check 200 \`with\` \`{"left": 1}\`.~Repeat and check 409 \`with\` \`{"detail": "unavailable"}\`. Verify \`GET /stock\` still gives \`{"left": 1}\`.~Send \`{"units": 1, "extra": 1}\`, check 422 and confirm stock is still 1.~Return \`True\` on success and let \`AssertionError\` escape on failure.
Làm sao phát hiện kho bị trừ dù mã lỗi đúng?|How can you detect a deduction despite the correct error?
Hãy đọc lại sổ sau từng lượt từ chối.|Read the register after each rejection.
Đơn đầu lấy hai phần nên còn một. Lượt sau bị 409 và test kiểm số còn lại. Trường thừa gây 422 nên test kiểm kho lần nữa.|The first order leaves one unit. The next gets 409 and the test checks stock. An extra field gives 422 and the test checks again.
Chỉ so mã trả về trông đủ vì khách thấy lỗi. Quầy có thể vẫn trừ kho và báo hết hàng ở lượt tiếp theo.|Checking status looks enough because customers see the error. The desk may still deduct stock and sell out early.
Các ca này thay phản hồi của client để thử bộ kiểm. Khi làm việc, nhóm có thể chạy test trên từng bản API bị sửa lỗi có chủ đích.|These cases change client replies to exercise the test. A team can also run tests against deliberately mutated APIs.
Bạn so cả thông báo 422 vì muốn thật chặt. Câu chữ có thể đổi khi nâng cấp thư viện.|You compare the whole 422 message for precision. Library upgrades can change wording.
Bạn bắt \`AssertionError\` để trả \`True\` khi gặp lỗi. Bộ kiểm sẽ bỏ sót lỗi.|You catch \`AssertionError\` and return \`True\`. The test will miss regressions.`, {start:source,groups:groups(3,3,2),sample:"GET /stock",tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi gọi GET /stock để thấy 200 với {\"left\": 3}.|Save main.py, run fastapi dev, open /docs and call GET /stock for 200 with {\"left\": 3}."})
]);
