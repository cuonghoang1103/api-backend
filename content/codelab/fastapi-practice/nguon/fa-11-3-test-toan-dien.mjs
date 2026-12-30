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
Uyên thử trợ lý tra cứu nhạc cụ. Cô thay dịch vụ trả lời bằng hàm viết hoa để biết trước kết quả. Sau khi thử xong, cô muốn biết lời đáp tiếp theo có còn đi qua bản giả không.|Uyen tests a musical instrument guide. She substitutes an uppercase function to get a predictable reply. After cleanup she checks which provider serves the next question.
\`model\` cấp hàm thêm tiền tố \`answer:\`. Bản thay thế trong \`app.dependency_overrides\` cấp hàm đổi nội dung thành chữ hoa.|The original provider adds \`answer:\`. The override supplies a function that converts the input to uppercase.
Theo từng thay đổi trong bảng dependency, rồi ghi đối tượng JSON của mỗi lượt \`GET /ask\`.|Trace each dependency change and record the JSON object returned by each request.
Lượt nào thực sự có bản thay thế?|Which request has an active override?
Sau \`clear()\`, FastAPI tìm hàm ở đâu?|Where does FastAPI look after clearing overrides?
Lượt đầu nhận \`{"text": "answer:a"}\`. Khi thay mô hình, \`b\` thành \`B\` nên lượt hai nhận \`{"text": "B"}\`. Sau khi dọn bảng, lượt cuối lại nhận \`{"text": "answer:c"}\`.|The original function produces \`answer:a\`. The second call uses the fake and returns uppercase \`B\` in the text field. Clearing the override restores the prefix for \`c\`.
Gọi thẳng \`model\` giúp kiểm chuỗi nhanh. Nhưng Uyên sẽ bỏ qua bước cấp dependency và không phát hiện được đường dẫn đang dùng nhầm hàm.|Calling the provider directly makes a quick string check. It misses whether the route actually receives the intended callable.
Cả hai hàm ở đây đều giả lập. Một bộ test thật còn cần kiểm lỗi từ nhà cung cấp và cách API phản hồi khi nguồn dừng giữa chừng.|Both providers are simulated. A real suite should cover provider failures and interrupted responses.
Bạn giữ tiền tố ở lượt hai vì đường dẫn không đổi. Hàm được cấp đã đổi.|You keep the prefix on the same route. Its provider has changed.
Bạn ghi chuỗi trần vì mô hình trả chữ. \`ask\` bọc chữ trong đối tượng.|You record raw text. The route wraps it in an object.`),
  exercise("Khôi phục sau thử|Restore after testing", test, cases, [["app.dependency_overrides.pop(model, None)","app.dependency_overrides.pop(verify, None)"],["text.upper()","text.lower()"],["app.dependency_overrides.pop(model, None)","del app.dependency_overrides[model]"]], `
Khoa thử trợ lý pha chế bằng một mô hình giả. Một phép kiểm giữa chừng bị lỗi và các ca tiếp theo đều nhận chữ hoa. Anh muốn dọn bản thay thế ngay cả khi test không chạy đến cuối.|A failed test leaves Khoa's beverage assistant using an uppercase fake. Later tests report unrelated failures. He needs cleanup that still runs when an assertion stops the test.
\`ask\` lấy hàm trả lời qua \`Depends(model)\`. Hàm gốc thêm \`answer:\` vào nội dung. Bạn nhận một \`TestClient\` để gọi API trong hàm kiểm.|The route gets its reply function from \`model\`. The default adds \`answer:\`. The grader passes a client to your test.
Viết \`verify(client)\` để thay \`model\` bằng dependency cấp hàm viết hoa.~Dùng \`assert\` kiểm \`GET /ask?text=tea\` trả 200 với \`{"text": "TEA"}\`.~Gỡ riêng bản thay thế đó ngay cả khi kiểm trượt. Để lỗi thoát ra và trả \`True\` khi đạt.|Write \`verify(client)\` to override \`model\` with a provider that returns an uppercase function.~Assert that \`GET /ask?text=tea\` gives 200 with \`{"text": "TEA"}\`.~Remove that override even on failure. Let assertion failures propagate and return \`True\` on success.
Dòng nào vẫn chạy khi phép kiểm ném ngoại lệ?|Which cleanup code runs after an assertion raises?
Hãy đặt việc gỡ dependency trong \`finally\`.|Use \`finally\` to remove the provider.
Hàm đặt bản thay thế vào \`app.dependency_overrides\` dưới khóa \`model\`. Khi truy vấn \`tea\`, FastAPI dùng hàm viết hoa mà bản thay thế cung cấp. Nó kiểm kết quả chữ hoa và gỡ mục \`model\` trong \`finally\`. Lượt gọi tiếp theo nhận lại tiền tố ban đầu.|The test registers the fake and sends \`tea\`. It checks the uppercase reply and removes the override in \`finally\`. A later call receives the original prefix again.
Gỡ ở cuối hàm có vẻ đủ khi mọi phép kiểm đạt. Nếu một phép kiểm trượt, Khoa sẽ mất thời gian tìm các lỗi phát sinh từ bản giả còn sót lại.|Cleanup at the end works on a passing run. An assertion failure can leave the fake active and send Khoa chasing unrelated errors.
Ở dự án lớn, fixture có thể giữ và khôi phục cấu hình cũ của từng test. Nếu đã có bản thay thế trước đó, nhóm cần khôi phục nó thay vì xóa luôn.|A fixture can preserve each test's initial configuration. If a previous override existed, restore it rather than deleting it.
Bạn xóa cả bảng vì chỉ thấy một mô hình. Test khác có thể đang thay dịch vụ khác.|You clear the whole table. Other services may also have overrides.
Bạn gọi hàm thay thế lúc gán vì muốn lấy kết quả. FastAPI cần hàm cấp dependency.|You call the fake when registering it. FastAPI needs the provider itself.`, opts),
  fix("Phiên của ai|Whose session", check, [get("/private/a?viewer=a",{owner:"a"}),error("GET /private/a?viewer=b",404,"missing"),error("GET /private/b?viewer=a",404,"missing")], [["owner != viewer","False"],["404","403"],["owner != viewer","not owner == viewer"]], `
Ngân kiểm lịch sử tư vấn sửa xe. Khi thử bằng tài khoản B, cô vẫn mở được phiên của A. Nếu lỗi này lên quầy, khách có thể xem thông tin liên hệ và lịch hẹn của người khác.|Ngan checks a repair assistant using two customer accounts. Account B can open A's session. That could expose private contact details and appointments.
\`viewer\` giả lập danh tính đã xác thực. \`owner\` đến từ đường dẫn, còn hàm \`private\` hiện bỏ qua phép so sánh hai tên.|The path gives the owner and the query simulates a verified viewer. The current route skips the ownership check.
Sửa \`GET /private/{owner}\` nhận query \`viewer\` dạng chuỗi.~Khi hai tên khớp, trả 200 với tên chủ như \`{"owner": "a"}\`. Nếu khác, trả 404 với \`{"detail": "missing"}\`.|Fix \`GET /private/{owner}\` with string query \`viewer\`.~For matching names return 200 with the owner, such as \`{"owner": "a"}\`. Otherwise return 404 with \`{"detail": "missing"}\`.
Đường dẫn cho biết ai đang xem hay ai sở hữu dữ liệu?|Does the path identify the viewer or the owner?
Hãy kiểm hai giá trị trước khi tạo JSON.|Check the two values before building the response.
Khi B hỏi phiên A, hai tên khác nhau nên hàm báo 404 trước khi trả dữ liệu. Khi A đọc phiên của mình, phép kiểm qua và JSON chứa tên A.|A request from B for A's session fails the ownership check and receives 404. When A reads the same session, the names match and the response contains the owner.
Kiểm mã phiên có hợp lệ chưa đủ vì khách có thể biết mã của người khác. Ngân sẽ vẫn gửi nhầm thông tin nếu không đối chiếu người đọc.|A valid session identifier alone proves little about access. Another person may know it and receive someone else's record.
Ở bài này tên đến từ query để dễ thử. Máy thật lấy danh tính từ phiên đã kiểm và tra chủ sở hữu trong kho, không tin tên do khách tự khai.|The query is a test stand-in. A real service verifies the caller's session and reads ownership from storage rather than accepting a claimed identity.
Bạn chỉ kiểm \`viewer\` có chữ vì muốn loại lượt ẩn danh. Người khác cũng có tên.|You accept any nonempty viewer. Other users have names too.
Bạn dùng 403 để giải thích thiếu quyền. Hợp đồng dùng 404 để không xác nhận phiên tồn tại.|You use 403 for clarity. This contract conceals existence with 404.`)
]);
