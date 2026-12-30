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
Linh thử gửi tin cho thợ mộc. Cô thay dịch vụ gửi trong một test. Lượt sau cần trở lại bản thật.|Linh tests messages for carpenters. She replaces the sender in one test. The next needs the original.
sender trả hàm tạo chuỗi. Cả hai bản chỉ mô phỏng gửi tin.|sender returns a function. Both versions simulate sending.
Theo từng thay đổi của \`dependency_overrides\` rồi ghi \`JSON\` của \`GET /note/a\`.|Trace \`dependency_overrides\` and record each \`GET /note/a\` \`JSON\`.
Khóa trong từ điển là gì?|What is the dictionary key?
clear xóa điều gì?|What does clear remove?
Lượt đầu cho sent:a. Bản thay thế cho mock:a. Sau clear, sender lại cho sent:a.|The first call gives sent:a. The replacement gives mock:a. After clear the original returns sent:a again.
Thay hàm toàn cục có vẻ nhanh. Linh dễ quên phục hồi và test tiếp theo dùng nhầm bản.|Replacing a global function looks quick. Forgetting restoration affects the next test.
Fixture thật nên dọn overrides trong \`finally\`. Lỗi giữa test cũng không làm hỏng lượt sau.|A real fixture clears overrides in \`finally\`. A failed test then leaves the next one clean.
Bạn dùng tên chuỗi làm khóa. \`FastAPI\` dùng đối tượng hàm.|You use a string key. \`FastAPI\` uses the function object.
Bạn nghĩ clear xóa route. Nó chỉ xóa bản thay thế.|You expect clear to remove the route. It only removes overrides.`),
  exercise("Sổ tin nhắn|Message recorder", fake, calls, [["= replacement","= sender"],["log.append(text)","pass"],["log.append(text)","log.extend([text])"]], `
Đạt thử báo giờ nhận gỗ. Mỗi tin gửi thật đều tốn tiền. Anh muốn ghi lại nội dung trước khi bật dịch vụ.|Dat tests timber pickup notices. Each real message costs money. He needs a record before enabling delivery.
note nhận hàm gửi qua sender. log là danh sách trống.|note receives a sender function. log starts empty.
Thay sender bằng dependency trả hàm ghi text vào log rồi trả mock: nối với text.~Giữ \`GET /note/{text}\` trả 200 với \`{"status": "mock:a"}\` cho a.|Override sender \`with\` a dependency returning a function that logs text and returns mock: plus text.~Keep \`GET /note/{text}\` returning 200 \`with\` \`{"status": "mock:a"}\` for a.
sender trả gì?|What does sender return?
Hãy thay hàm cấp dịch vụ thay vì sửa note.|Replace the provider without editing note.
\`FastAPI\` gọi replacement rồi đưa hàm send cho note. send ghi a và trả mock:a.|\`FastAPI\` calls replacement and injects send into note. send logs a and returns mock:a.
Ghi trực tiếp lúc đăng ký có vẻ tiện. Đạt chưa biết nội dung từng lượt lúc đó.|Logging at registration looks convenient. Dat does not yet know the message.
Bản giả chỉ ghi chữ. Test tích hợp cần kiểm cả dịch vụ thật ở môi trường riêng.|The fake records text only. Integration tests need an isolated real service.
Bạn gọi replacement khi gán vì cần hàm. \`FastAPI\` cần chính dependency.|You call replacement during assignment. \`FastAPI\` needs the dependency itself.
Bạn thay toàn bộ note để dễ thử. Lỗi ở note sẽ bị che.|You replace note for convenience. That hides bugs in note.`, {start:base+"log=[]\n"}),
  fix("Giao dịch thử|Trial transaction", db, [post("/trial/a",{count:1}),get("/count",0,"client.post('/trial/a')"),post("/trial/b",{count:1},"client.post('/trial/a')")], [["connection.rollback()","connection.commit()"],["return {\"count\": count}","return {\"count\": 0}"],["connection.rollback()","connection.execute('ROLLBACK')"]], `
Nhàn thử sổ nhận hàng. Dữ liệu thử còn lại sau khi đóng test. Ca sau báo sai số kiện.|Nhan tests a receiving desk. Trial data remains after the test. The next shift sees a wrong count.
trial chèn một dòng rồi commit. \`SQLite\` lưu bảng notes trong RAM.|trial inserts a row and commits. \`SQLite\` keeps notes in memory.
Sửa \`POST /trial/{text}\` để trả 200 với \`{"count": 1}\` trong lúc thử.~Sau đó hủy giao dịch để \`GET /count\` trả 200 với 0.|Fix \`POST /trial/{text}\` to return 200 \`with\` \`{"count": 1}\` during the trial.~Roll back so \`GET /count\` returns 200 \`with\` 0 afterward.
Lúc nào cần đếm?|When should you count?
Hãy hủy thay vì xác nhận giao dịch.|Roll back instead of committing.
Hàm ghi a và đếm được 1. rollback hủy dòng vừa ghi nên lượt sau đọc 0.|The handler inserts a and counts 1. rollback removes this write so the next read gets 0.
commit trông giống bước kết thúc đúng. Nó giữ lại dòng thử và Nhàn sẽ đếm trùng.|commit looks like normal cleanup. It preserves the trial row and inflates the next count.
Test thật cần cơ sở dữ liệu riêng. Với \`PostgreSQL\` hãy kiểm cả kết nối mà ứng dụng dùng để ghi.|Real tests need a separate database. For \`PostgreSQL\` also check which connection writes.
Bạn hủy trước khi đếm vì muốn dọn sớm. Kết quả sẽ là 0.|You roll back before counting. The result becomes 0.
Bạn xóa cả bảng vì chỉ có dữ liệu thử. Test sau cần bảng đó.|You drop the table because it is temporary. The next test needs it.`)
]);
