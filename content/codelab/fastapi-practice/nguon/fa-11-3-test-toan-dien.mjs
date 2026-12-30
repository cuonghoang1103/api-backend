import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const base = `from fastapi import Depends
from typing import Annotated, Callable

def model():
    return lambda text: "answer:" + text

@app.get("/ask")
def ask(text: str, reply: Annotated[Callable, Depends(model)]):
    return {"text": reply(text)}
`;
const mock = 'app.dependency_overrides[model] = lambda: lambda text: text.upper()';
const test = base + `def verify(client):
    app.dependency_overrides[model] = lambda: lambda text: text.upper()
    try:
        result = client.get("/ask?text=tea")
        assert result.status_code == 200
        assert result.json() == {"text": "TEA"}
    finally:
        app.dependency_overrides.pop(model, None)
    return True
`;
const cases = [["verify(client)",true],["[verify(client),app.dependency_overrides]",[true,{}]],["[verify(client),client.get('/ask?text=a').json()]",[true,{text:"answer:a"}]]];
const opts = {sample:"GET /ask?text=tea",start:base,tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi thử GET /ask?text=tea để thấy 200 với {\"text\": \"answer:tea\"}.|Save main.py, run fastapi dev, open /docs and try GET /ask?text=tea for 200 with {\"text\": \"answer:tea\"}."};
const check = `@app.get("/private/{owner}")
def private(owner: str, viewer: str):
    if owner != viewer:
        raise HTTPException(404, "missing")
    return {"owner": owner}
`;
export default lesson("fa-11-3-test-toan-dien", "11.3 — Testing the whole flow", [
  read("Bản trả lời giả|Mock reply", base, [number("/ask?text=a",{text:"answer:a"}),number("/ask?text=b",{text:"B"},mock),number("/ask?text=c",{text:"answer:c"},mock+"\napp.dependency_overrides.clear()")], `
Uyên kiểm trợ lý tra cứu nhạc cụ. Bài thử cần kết quả cố định. Cô muốn biết lúc nào mô hình giả được dùng.|Uyen checks an instrument guide. Tests need predictable answers. She wants to trace the fake model.
model trả hàm nối tiền tố answer:. Bản thay thế đổi chữ thành hoa.|model returns a function adding answer:. The replacement uppercases text.
Theo từng lần thay model rồi ghi \`JSON\` từ \`GET /ask\`.|Trace model overrides and record \`GET /ask\` \`JSON\`.
Hàm nào được gọi ở lượt hai?|Which function runs in the second call?
clear tác động đến phần nào?|What does clear affect?
a nhận answer:a. b đi qua bản thay thế nên nhận B. Sau clear, c nhận answer:c.|a gets answer:a. The replacement gives B for b. After clear, c gets answer:c.
Gọi thẳng model có vẻ dễ kiểm. Uyên sẽ bỏ qua cách \`FastAPI\` cấp dependency.|Calling model directly seems easy. Uyen would miss \`FastAPI\` injection.
Cả hai hàm chỉ giả lập. Test thật cần thêm lượt kiểm lỗi từ nhà cung cấp.|Both functions are simulated. Real tests should also cover provider failures.
Bạn giữ tiền tố cho B vì cùng URL. Dependency đã đổi.|You keep the prefix for B. The dependency changed.
Bạn trả chuỗi trần vì hàm tạo chữ. API bọc trong text.|You return raw text. The API wraps it in text.`),
  exercise("Khôi phục sau thử|Restore after testing", test, cases, [["app.dependency_overrides.pop(model, None)","pass"],["text.upper()","text.lower()"],["app.dependency_overrides.pop(model, None)","del app.dependency_overrides[model]"]], `
Khoa thử bộ tư vấn pha chế. Ca trước thay mô hình bằng hàm viết hoa. Ca sau lại nhận chữ hoa dù đã chuyển sang bản thường.|Khoa tests a beverage assistant. One test replaces the model \`with\` an uppercase function. Later tests still receive uppercase text.
ask dùng model qua \`Depends\`. Hàm verify sẽ nhận \`TestClient\`.|ask uses model through \`Depends\`. verify will receive a \`TestClient\`.
Viết verify(client) thay model bằng hàm viết hoa.~Kiểm \`GET /ask?text=tea\` trả 200 với \`{"text": "TEA"}\`.~Gỡ thay thế kể cả khi \`assert\` lỗi, rồi trả \`True\` nếu đạt.|Write verify(client) to override model \`with\` an uppercase function.~Assert \`GET /ask?text=tea\` gives 200 \`with\` \`{"text": "TEA"}\`.~Remove the override even on assertion failure and return \`True\` on success.
Khối nào chạy khi test trượt?|Which block runs after a failed test?
Hãy dùng finally để dọn dependency.|Use finally to remove the override.
verify thay model rồi gọi API. Sau phép kiểm, \`finally\` gỡ bản giả để lượt sau nhận answer:a.|verify overrides model and calls the API. After the check, \`finally\` removes it so the next call gets answer:a.
Gỡ ở cuối hàm trông đủ khi mọi test xanh. Một lỗi giữa chừng sẽ làm Khoa thấy cả dãy test sau sai.|Cleanup at the end works on success. A failure can corrupt later tests.
Ở dự án lớn, fixture có thể quản lý việc thay thế. Bài này dùng hàm giả ngay tại chỗ.|A fixture can manage overrides in a larger project. This lab uses an inline fake.
Bạn xóa tất cả vì chỉ có một model. Test khác có thể đang thay dịch vụ khác.|You clear everything for one model. Another service may also be overridden.
Bạn gọi hàm thay thế ngay khi đăng ký. \`FastAPI\` cần hàm cấp dependency.|You call the replacement while registering it. \`FastAPI\` needs the provider.`, opts),
  fix("Phiên của ai|Whose session", check, [get("/private/a?viewer=a",{owner:"a"}),error("GET /private/a?viewer=b",404,"missing"),error("GET /private/b?viewer=a",404,"missing")], [["owner != viewer","False"],["404","403"],["owner != viewer","not owner == viewer"]], `
Ngân kiểm lịch sử tư vấn sửa xe. Người dùng b nhìn thấy phiên của a. Khách có thể đọc thông tin của người khác.|Ngan checks repair advice history. User b can see a's session. Other customers' details could leak.
viewer mô phỏng danh tính đã xác thực. private đang bỏ qua phép kiểm chủ.|viewer simulates a verified identity. private skips the ownership check.
Sửa \`GET /private/{owner}\` nhận viewer chuỗi.~Trả 200 với \`{"owner": "a"}\` cho chủ a, còn người khác nhận 404 với \`{"detail": "missing"}\`.|Fix \`GET /private/{owner}\` \`with\` string viewer.~Return 200 \`with\` \`{"owner": "a"}\` for owner a and 404 \`with\` \`{"detail": "missing"}\` for others.
Hai tên phải có quan hệ gì?|How must the names relate?
Kiểm trước khi trả dữ liệu.|Check before returning data.
Hàm so a với b và trả 404. Với a và a, nó trả tên chủ.|The handler compares a \`with\` b and returns 404. Matching a \`with\` a returns the owner.
Kiểm đường dẫn đúng chưa đủ vì ai cũng có thể biết mã. Ngân sẽ gửi nhầm phiên.|A valid path alone is insufficient. Ngan could return someone else's session.
Bài dùng query giả lập. Máy thật lấy danh tính từ phiên và kiểm quyền trên mỗi bản ghi.|The query is a simulation. Real servers derive identity from a session and check every record.
Bạn chỉ kiểm viewer có chữ. Tên khác vẫn có chữ.|You check that viewer is nonempty. Other names also qualify.
Bạn trả 403 để dễ hiểu. Hợp đồng giấu sự tồn tại bằng 404.|You use 403 for clarity. The contract hides existence \`with\` 404.`)
]);
