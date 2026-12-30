import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const core = `from fastapi.responses import JSONResponse

class Closed(Exception):
    pass

def enter(day):
    if day == "sun":
        raise Closed()
    return {"open": True}
`;
const gate = core + `@app.exception_handler(Closed)
async def closed(request, exc):
    return JSONResponse({"code": "rest"}, status_code=409)

@app.get("/gate/{day}")
def gate(day: str):
    return enter(day)
`;
export default lesson("fa-8-1-exception-handler", "8.1 — Custom exception handlers", [
  read("Ngày nghỉ|Closing day", gate, [
    status("/gate/mon",200), status("/gate/sun",409), status("/other",404)
  ], `
Tài trực cổng vườn ươm. Chủ nhật, khách thấy thông báo từ chối và hỏi anh liệu họ có gõ sai địa chỉ trang đặt lịch hay không. Tài mở mã để tìm xem hai trường hợp ấy có cùng mã lỗi không.|A visitor tries to book a nursery tour on Sunday and calls Tai at the gate. Did she use the wrong link, or is the nursery closed? Tai checks how the API tells those cases apart.
\`gate\` gọi \`enter\` với tên ngày. Nếu vườn nghỉ, \`enter\` ném ngoại lệ \`Closed\` và FastAPI chuyển nó cho hàm \`closed\` đã đăng ký.|The route calls \`enter\` with the day. FastAPI has a handler named \`closed\` for the business exception \`Closed\`.
Lần theo từng đường dẫn trước khi đọc điều kiện trong \`enter\`. Ghi mã HTTP mà mỗi lệnh lấy từ \`status_code\`.|Check whether each request matches a route before tracing \`enter\`. Record the HTTP status from each call.
Đường dẫn nào không tới được \`gate\`?|Which request never reaches \`gate\`?
Hãy xem \`closed\` được đăng ký cho loại lỗi nào.|Look at the exception type registered for \`closed\`.
Với \`mon\`, \`enter\` trả từ điển nên FastAPI gửi 200. Với \`sun\`, hàm ném \`Closed\` và \`closed\` tạo phản hồi 409. Đường \`/other\` không khớp nên FastAPI tự trả 404.|Monday reaches the return statement and gets 200. Sunday raises \`Closed\`, so the registered handler sends 409. The last request matches no route and gets 404 before any of that code runs.
Thấy chữ \`raise\`, bạn có thể nghĩ máy chủ hỏng. Nhưng nếu Tài báo lỗi 500 cho khách, họ sẽ chờ máy hoạt động lại thay vì chọn ngày khác.|An exception can look like a server failure. Telling the visitor to wait for a repair would waste her time when she could simply pick another day.
Nếu thêm quầy đặt lịch qua điện thoại, nhóm vẫn dùng lại được \`enter\`. Quầy có thể đọc lịch nghỉ cho khách mà không cần hiểu mã HTTP.|A phone desk can reuse \`enter\`. Its software could turn the same exception into a spoken message without knowing anything about HTTP.
Bạn chọn 409 cho đường lạ vì cũng bị từ chối. Hàm \`closed\` chỉ xử lý \`Closed\`.|You use 409 for a bad link because access failed. The handler only catches \`Closed\`.
Bạn ghi \`rest\` vì thấy nó trong phản hồi. Lệnh chỉ lấy mã HTTP.|You record \`rest\` from the body. The command reads the status alone.`),
  exercise("Lịch tưới|Watering schedule", core + `@app.exception_handler(Closed)
async def rest(request, exc):
    return JSONResponse({"code": "paused", "message": "wait"}, status_code=423)

@app.get("/water/{day}")
def water(day: str):
    return enter(day)
`, [get("/water/mon",{open:true}),["GET /water/sun",[423,{code:"paused",message:"wait"}]],get("/water/fri",{open:true})],
  [["423","409"],["paused","rest"],["status_code=423","status_code=423, headers={}"]], `
Lệ đặt giờ tưới cho vườn rau. Chủ nhật đội bảo trì khóa van, nhưng máy hẹn lại báo hỏng đường ống. Lệ muốn máy nhận ra ngày nghỉ để chuyển lượt tưới sang hôm sau.|Le's irrigation timer reports a broken pipe every Sunday. That is the day the crew closes the valves for maintenance. A separate reply would let the timer reschedule the watering.
Hàm \`enter(day)\` trả trạng thái mở hoặc ném \`Closed\` khi ngày là \`sun\`. Bạn đã có lớp \`JSONResponse\` để tạo phản hồi với mã HTTP riêng.|The supplied \`enter(day)\` reports an open valve or raises \`Closed\` on \`sun\`. Use \`JSONResponse\` to set the status and body together.
Viết \`water\` cho \`GET /water/{day}\`, nhận ngày dạng chuỗi rồi gọi \`enter\`.~Khi mở, trả 200 với \`{"open": true}\`.~Đăng ký \`rest\` để xử lý \`Closed\` và trả 423 với \`{"code": "paused", "message": "wait"}\`.|Implement \`water\` at \`GET /water/{day}\`. Pass the string day to \`enter\`.~Return 200 with \`{"open": true}\` when open.~Register \`rest\` for \`Closed\` and send 423 with \`{"code": "paused", "message": "wait"}\`.
Hàm nào nên biết khách đang gọi qua HTTP?|Which function needs to know the caller uses HTTP?
Hãy xem FastAPI đưa hai đối số nào vào hàm xử lý ngoại lệ.|Consider what FastAPI passes to an exception handler besides the exception.
Khi nhận \`sun\`, \`water\` gọi \`enter\` và dừng ngay tại ngoại lệ. FastAPI tìm hàm \`rest\` theo lớp \`Closed\` rồi gửi nguyên phản hồi 423 mà hàm tạo ra.|For \`sun\`, the call to \`enter\` raises before \`water\` can return. FastAPI looks up \`Closed\` and sends the response built by \`rest\`, including its 423 status.
Trong endpoint, trả từ điển thường là đủ. Nếu làm vậy trong trình xử lý lỗi, FastAPI không có đối tượng phản hồi để gửi và máy hẹn vẫn báo sự cố.|A plain dictionary works in most routes. An exception handler must supply a response object, or the timer can still see a server error.
Khi thêm nhiều van, nhóm có thể giữ nguyên mã \`paused\` và dịch riêng lời nhắn. Máy hẹn dựa vào mã ổn định nên không cần cập nhật theo ngôn ngữ.|A second site may need messages in another language. Keeping \`paused\` stable lets the timer act on the code even when the wording changes.
Bạn bắt mọi ngoại lệ vì muốn máy luôn hẹn lại. Lỗi động cơ thật cũng sẽ bị báo là ngày nghỉ.|You catch everything to keep the timer running. Even a real motor fault would look like maintenance.
Bạn trả 200 vì đã xử lý được lỗi. Máy hẹn sẽ coi van đang mở.|You send 200 because the error was handled. The timer takes that as permission to water.`),
  fix("Số tra cứu|Lookup number", `from fastapi import Request
from fastapi.responses import JSONResponse

log = []

@app.exception_handler(ValueError)
async def failed(request: Request, exc: ValueError):
    number = len(log) + 1
    log.append(str(exc))
    return JSONResponse({"ticket": number}, status_code=500)

@app.get("/scale/{item}")
def scale(item: str):
    raise ValueError("motor " + item)
`, [["GET /scale/a",[500,{ticket:1}]],["GET /scale/b",[500,{ticket:2}],"client.get('/scale/a')"],["log",["motor a"],"client.get('/scale/a')"]],
  [['{"ticket": number}','{"ticket": number, "error": str(exc)}'],["len(log) + 1","1"],["len(log) + 1","1 + len(log)"]], `
Phú sửa cân ở xưởng gốm. Khách gọi đến đọc cả đoạn báo lỗi động cơ, nhưng Phú vẫn không biết đó là lượt cân nào. Anh cần một số ngắn để đối chiếu với nhật ký mà không để lộ thông tin thiết bị.|The pottery scale shows a long motor message when it fails. Customers read it out over the phone, but Phu still cannot locate their attempts. He wants a short reference that points to the right log entry.
\`scale\` ném \`ValueError\` kèm tên món. Hàm \`failed\` đánh số và ghi lỗi vào \`log\`, nhưng đang gửi cả nội dung ngoại lệ cho khách.|The route raises \`ValueError\` with the item name. Its handler \`failed\` numbers the incident and logs it, then exposes the exception text in the reply.
Sửa \`GET /scale/{item}\` để mỗi lỗi khi cân một món có tên \`item\` dạng chuỗi trả 500 chỉ với trường \`ticket\`. Lỗi đầu nhận \`{"ticket": 1}\`.~Giữ lời báo gốc trong \`log\`, mỗi lỗi một dòng. Số vé tăng theo thứ tự ghi.|Fix \`GET /scale/{item}\` to return 500 with only a \`ticket\` field. The first failure gets \`{"ticket": 1}\`.~Keep the original message in \`log\` once per failure. Number tickets in insertion order.
Phú cần đọc dòng nào để tìm lỗi số 1?|Where should Phu look for incident 1?
Hãy so hai nơi dùng \`str(exc)\` trước khi sửa.|Compare the two uses of \`str(exc)\`.
Khi có lượt cân món \`a\`, hàm \`scale\` ném \`ValueError\` với lời báo \`motor a\`. FastAPI chuyển ngoại lệ sang \`failed\`, nơi lấy độ dài sổ cộng một, ghi thông báo rồi trả vé 1. Lượt kế tiếp thấy sổ đã có một dòng nên cấp vé 2.|The scale raises \`motor a\` for item \`a\`. The handler adds one to the current log length, records the message and returns ticket 1. The next call sees one entry and issues ticket 2.
Chép nguyên lỗi vào JSON giúp lập trình viên thử nhanh. Khi máy đặt ở quầy, khách sẽ thấy cả chi tiết kỹ thuật mà họ không thể dùng để sửa cân.|Echoing the exception makes local debugging convenient. At a public counter it exposes internal details without helping the customer fix the scale.
Số dòng chỉ có nghĩa trong một tiến trình. Nếu hai máy cùng cấp vé 1, Phú cần mã yêu cầu duy nhất và một nơi tra cứu chung.|Two workers could each issue ticket 1. In production a unique request ID in a shared log gives support a reliable lookup.
Bạn bỏ dòng ghi lỗi để giấu thông tin. Phú sẽ không tìm được sự cố từ số vé.|You remove logging to protect details. The ticket then points nowhere.
Bạn dùng số 1 vì mỗi lượt chỉ có một lỗi. Sổ giữ cả các lượt trước.|You use 1 because a call has one failure. The log keeps earlier calls too.`)
]);
