import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const base = `from fastapi import Depends
from typing import Annotated, Callable

def sender():
    return lambda text: "sent:" + text

@app.get("/note/{text}")
def note(text: str, send: Annotated[Callable, Depends(sender)]):
    return {"status": send(text)}
`;
const mock = 'app.dependency_overrides[sender] = lambda: lambda text: "mock:" + text';
const fake = base + `log = []

def replacement():
    def send(text):
        log.append(text)
        return "mock:" + text
    return send

app.dependency_overrides[sender] = replacement
`;
const calls = [get("/note/a",{status:"mock:a"}),get("/note/b",{status:"mock:b"}),["log",["a"],"client.get('/note/a')"]];
const db = `import sqlite3
connection = sqlite3.connect(":memory:", check_same_thread=False)
connection.execute("CREATE TABLE notes(value TEXT)")

@app.post("/trial/{text}")
def trial(text: str):
    connection.execute("INSERT INTO notes VALUES (?)", (text,))
    count = connection.execute("SELECT count(*) FROM notes").fetchone()[0]
    connection.rollback()
    return {"count": count}

@app.get("/count")
def count_notes():
    return connection.execute("SELECT count(*) FROM notes").fetchone()[0]
`;
export default lesson("fa-9-3-override-dep", "9.3 — Overriding dependencies in tests", [
  read("Người đóng thế|Stand-in", base, [number("/note/a",{status:"sent:a"}),number("/note/a",{status:"mock:a"},mock),number("/note/a",{status:"sent:a"},mock+"\napp.dependency_overrides.clear()")], `
Linh thử trang gửi tin cho thợ mộc. Cô thay dịch vụ gửi bằng một hàm giả để tránh phát tin thật. Khi chuyển sang ca kiểm tiếp theo, cô muốn chắc rằng ứng dụng đã dùng lại hàm ban đầu.|Linh tests workshop notifications without sending real messages. She substitutes a fake sender for one test. Before the next test starts, she wants to know whether the original is back.
\`sender\` cấp hàm nối tiền tố \`sent:\`. Bản thay thế trong \`app.dependency_overrides\` cấp hàm dùng \`mock:\`. Cả hai chỉ tạo chuỗi.|The provider \`sender\` returns a function that adds \`sent:\`. A test override supplies one that adds \`mock:\` instead. Neither sends a message.
Đọc các dòng thay dependency trước mỗi lượt \`GET /note/a\`. Ghi đối tượng JSON mà khách nhận được.|Trace the overrides before each \`GET /note/a\` and record the full JSON object.
FastAPI tra hàm nào khi nhận yêu cầu?|Which callable does FastAPI look up?
Sau \`clear()\`, khóa của \`sender\` còn không?|Does the override for \`sender\` survive \`clear()\`?
Lượt đầu nhận \`{"status": "sent:a"}\`. Khi có bản thay thế, FastAPI gọi hàm mới nên lượt hai nhận \`{"status": "mock:a"}\`. Sau khi xóa bản thay thế, lượt cuối lại nhận \`sent:a\`.|The first call gets \`{"status": "sent:a"}\`. The override changes the injected sender and the second call gets \`{"status": "mock:a"}\`. Clearing it restores the original response.
Gán lại tên \`sender\` có vẻ nhanh hơn. Nhưng đường dẫn đã giữ tham chiếu tới hàm cũ, nên Linh có thể vẫn gọi dịch vụ cần tránh.|Rebinding the variable looks like a shortcut. The route already holds the original callable, so a test could still contact the service it meant to avoid.
Nếu dùng fixture, nhóm có thể gỡ bản thay thế trong \`finally\`. Như vậy dù kiểm tra giữa chừng bị lỗi, ca sau vẫn nhận đúng dịch vụ.|A fixture can remove the override in \`finally\`. A failed assertion then leaves the next test with the original service.
Bạn dùng chuỗi tên làm khóa vì dễ đọc. FastAPI cần chính đối tượng hàm.|You key the override by a name. FastAPI looks up the function object.
Bạn nghĩ \`clear\` xóa cả đường dẫn. Nó chỉ dọn các bản thay thế.|You expect \`clear\` to delete routes. It only clears overrides.`),
  exercise("Sổ tin nhắn|Message recorder", fake, calls, [["= replacement","= sender"],["log.append(text)","log.append(text.upper())"],["log.append(text)","log.extend([text])"]], `
Đạt muốn thử tin báo giờ nhận gỗ trước khi bật dịch vụ trả phí. Anh cần biết nội dung thật mà đường dẫn gửi đi. Nếu thay cả API bằng bản giả, anh sẽ không phát hiện được lỗi ghép tin ở đó.|A timber yard pays for each pickup notice. Dat wants to see the message the route would send without using the paid service. Replacing the whole route would hide message errors.
\`note\` nhận hàm gửi qua \`Depends(sender)\`. Hàm gốc trả chuỗi bắt đầu bằng \`sent:\` và \`log\` đang trống.|The existing route uses \`Depends(sender)\` to obtain a callable. Its default result begins with \`sent:\`. The log starts empty.
Đăng ký \`replacement\` trong \`app.dependency_overrides\` để thay \`sender\`.~Hàm được cấp phải ghi \`text\` một lần vào \`log\` rồi trả \`mock:\` nối với nội dung đó.~Giữ \`GET /note/{text}\` trả 200 với \`{"status": "mock:a"}\` cho \`a\`.|Register \`replacement\` as an override for \`sender\`.~The injected function must log \`text\` once and return \`mock:\` followed by that text.~Keep \`GET /note/{text}\` at 200 with \`{"status": "mock:a"}\` for \`a\`.
\`sender\` trả nội dung hay trả một hàm?|Does \`sender\` return text or a function?
Hãy đặt bước ghi sổ trong hàm nhận tin nhắn.|Log inside the callable that receives the message.
Khi khách gọi \`/note/a\`, FastAPI chạy \`replacement\` để lấy hàm gửi. \`note\` gọi hàm đó với \`a\`, nên sổ thêm một dòng và JSON chứa \`mock:a\`.|FastAPI calls the replacement provider for \`/note/a\`. The route passes \`a\` to its returned function. That function records the message and supplies \`mock:a\` for the response.
Ghi sổ ngay khi đăng ký bản giả có vẻ tiện. Lúc ấy Đạt chưa biết khách sẽ gửi gì, nên nhật ký không thể phản ánh từng lượt.|Logging at registration seems convenient. There is no customer message yet, so the log cannot show what each request sent.
Bản giả cho phép kiểm nội dung mà không tốn tiền. Đội vẫn nên thử riêng trường hợp nhà cung cấp từ chối tin hoặc trả lời quá chậm.|A fake makes content checks free. Separate integration tests can cover provider rejection and slow responses.
Bạn gọi \`replacement()\` khi gán vì muốn lấy hàm. FastAPI sẽ gọi giá trị đó như dependency.|You call the provider at registration. FastAPI would treat its result as the dependency.
Bạn sửa \`note\` để gọi bản giả. Test sẽ bỏ qua cách cấp hàm thật.|You change the route to call the fake directly. That bypasses dependency injection.`, {start:base+"log=[]\n"}),
  fix("Giao dịch thử|Trial transaction", db, [post("/trial/a",{count:1}),get("/count",0,"client.post('/trial/a')"),post("/trial/b",{count:1},"client.post('/trial/a')")], [["connection.rollback()","connection.commit()"],["return {\"count\": count}","return {\"count\": 0}"],["connection.rollback()","connection.execute('ROLLBACK')"]], `
Nhàn thử nhập kiện hàng trước giờ mở cửa. Sau mỗi lần thử, sổ lại có thêm một kiện mà kho chưa nhận. Cô muốn xem số dòng trong giao dịch rồi hủy toàn bộ thay đổi của lượt thử.|Nhan rehearses intake before opening. Each rehearsal leaves a parcel in the register that never arrived. She needs to see the trial count and then undo the write.
Bảng \`notes\` trống nằm trong SQLite. \`trial\` đang chèn, đếm rồi xác nhận giao dịch bằng \`commit\`. \`count_notes\` đọc số dòng còn lại.|The in-memory SQLite table \`notes\` starts empty. The trial inserts and counts a row, then commits it. The count route reports what remains.
Sửa \`POST /trial/{text}\` nhận chuỗi để đếm sau khi ghi rồi hủy giao dịch. Trả 200 với \`{"count": 1}\` khi thử trên bảng trống.~Sau lượt thử, \`GET /count\` phải trả 200 với số \`0\`.|Fix \`POST /trial/{text}\` to count after inserting and roll back the transaction. Return 200 with \`{"count": 1}\` on an empty table.~After the trial, \`GET /count\` must return 200 with the number \`0\`.
Phiên đang ghi có thấy dòng chưa xác nhận không?|Can a transaction read its own uncommitted row?
Nên hủy giao dịch trước hay sau khi lấy số đếm?|When should the rollback happen relative to the count?
Hàm chèn \`a\` rồi đếm ngay trên cùng kết nối nên thấy một dòng. \`rollback\` hủy dòng đó nhưng biến \`count\` vẫn giữ số 1. Lần đọc sau thấy bảng trống.|The insert and count use one connection, so the trial sees its own row. Rolling back removes the row while the local count remains one. A later read finds an empty table.
\`commit\` trông giống bước kết thúc cần có sau mọi lần ghi. Với dữ liệu thử, nó làm kiện giả tồn tại và ca sau của Nhàn sẽ đếm thừa.|Committing looks like normal cleanup after a write. Here it makes the test parcel permanent and inflates the next count.
Test thật cần cơ sở dữ liệu riêng. Nếu ứng dụng tự mở kết nối khác và đã xác nhận giao dịch, thao tác hủy ở kết nối của test không dọn được dòng ấy.|Real tests need an isolated database. A rollback on the test connection cannot undo a commit made on another connection.
Bạn hủy trước khi đếm để dọn sớm. Thông tin thử sẽ biến mất trước lúc đọc.|You roll back before counting. The trial data disappears too soon.
Bạn xóa cả bảng vì nó chỉ dùng để thử. Ca sau vẫn cần cấu trúc bảng.|You drop the test table. The next test still needs its schema.`)
]);
