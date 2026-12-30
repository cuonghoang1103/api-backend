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
Tài trực cổng vườn ươm. Chủ nhật vườn nghỉ. Anh cần phân biệt ngày nghỉ với lỗi sai địa chỉ để hướng dẫn khách.|Tai staffs a nursery gate. It closes on Sundays. He needs to tell a closure from a wrong address.
Hàm enter ném Closed khi gặp sun. \`FastAPI\` đã đăng ký trình xử lý closed.|The function enter raises Closed for sun. \`FastAPI\` registers the handler closed.
Lần theo đường dẫn, hàm enter rồi trình xử lý lỗi. Ghi ba mã HTTP.|Follow routing, enter and the error handler. Record the three HTTP codes.
Ngày nào vào được?|Which day admits visitors?
Đường lạ có gọi enter không?|Does a missing route call enter?
Thứ hai trả 200 vì hàm trả dữ liệu. Chủ nhật ném Closed nên closed trả 409. Đường lạ nhận 404 ngay khi tìm đường.|Monday returns data \`with\` 200. Sunday raises Closed and gets 409. The missing route gives 404 during routing.
Thấy ngoại lệ, Tài dễ nghĩ máy hỏng. Ở đây vườn nghỉ theo lịch nên khách nhận mã nghiệp vụ.|The exception may look like a crash. The scheduled closure gives a business error instead.
Vườn có thể dùng chung Closed cho cửa phụ. Nhân viên chỉ cần sửa thông báo tại một nơi.|A side gate can also raise Closed. Staff then edit the message in one place.
Bạn chọn 500 vì thấy raise. Trình xử lý đã nhận lỗi này.|You choose 500 for raise. A handler catches it.
Bạn chọn 409 cho mọi lỗi vì có closed. Hàm chỉ xử lý Closed.|You use 409 for every failure. The handler only covers Closed.`),
  exercise("Lịch tưới|Watering schedule", core + `@app.exception_handler(Closed)
async def rest(request, exc):
    return JSONResponse({"code": "paused", "message": "wait"}, status_code=423)

@app.get("/water/{day}")
def water(day: str):
    return enter(day)
`, [get("/water/mon",{open:true}),["GET /water/sun",[423,{code:"paused",message:"wait"}]],get("/water/fri",{open:true})],
  [["423","409"],["paused","rest"],["status_code=423","status_code=423, headers={}"]], `
Lệ đặt giờ tưới cây. Chủ nhật đội bảo trì khóa van. Máy hẹn cần biết lúc nào phải hoãn thay vì báo vỡ ống.|Le schedules irrigation. Maintenance shuts the valves on Sunday. The timer needs to postpone instead of reporting a burst pipe.
Hàm enter trả trạng thái mở hoặc ném Closed cho ngày sun.|The enter function returns an open state or raises Closed for sun.
Viết \`GET /water/{day}\` với ngày dạng chuỗi và gọi enter.~Trả 200 với \`{"open": true}\` khi mở.~Đăng ký trình xử lý Closed trả 423 với \`{"code": "paused", "message": "wait"}\`.|Write \`GET /water/{day}\` \`with\` a string day and call enter.~Return 200 \`with\` \`{"open": true}\` when open.~Register a Closed handler returning 423 \`with\` \`{"code": "paused", "message": "wait"}\`.
Phần nào biết về HTTP?|Which part knows HTTP?
Hãy đăng ký hàm nhận request và ngoại lệ.|Register a handler taking the request and exception.
Lượt sun dừng ở enter. \`FastAPI\` chuyển Closed cho rest, nơi tạo \`JSONResponse\` với mã 423.|The sun call stops inside enter. \`FastAPI\` sends Closed to rest, which builds a 423 \`JSONResponse\`.
Trả một từ điển có vẻ đủ vì \`FastAPI\` thường đổi nó thành \`JSON\`. Trình xử lý ngoại lệ cần một phản hồi hoàn chỉnh để máy hẹn đọc được mã.|A dictionary looks sufficient because \`FastAPI\` normally converts it. An exception handler needs a complete response \`with\` the status.
Khi thêm van khác, đội có thể dùng chung mã paused. Máy hẹn vẫn hiểu mã dù lời nhắn đổi sang tiếng khác.|Another valve can reuse paused. The timer still understands it if the message is translated.
Bạn đổi enter để trả 423 vì nó phát hiện ngày nghỉ. Hàm nghiệp vụ cần dùng được ngoài HTTP.|You put 423 inside enter because it detects closure. The core must also work outside HTTP.
Bạn trả 200 vì đã bắt lỗi. Máy hẹn sẽ tưởng van mở.|You return 200 because you handled the error. The timer assumes the valve opened.`),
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
Cân ở xưởng gốm báo lỗi động cơ. Bản cũ gửi cả chi tiết máy cho khách. Phú chỉ muốn khách đọc số sự cố để anh tra sổ.|A pottery scale reports a motor error. The old reply exposes machine details. Phu wants a number he can look up instead.
scale ném ValueError. failed lưu thông báo vào log và đánh số từ 1.|The scale raises ValueError. The handler failed logs the message and numbers incidents from 1.
Sửa \`GET /scale/{item}\` để trả 500 chỉ với \`{"ticket": 1}\` ở lỗi đầu.~Tăng số theo từng lỗi và giữ nguyên thông báo trong log.|Fix \`GET /scale/{item}\` to return 500 \`with\` only \`{"ticket": 1}\` for the first error.~Increment the number per failure and keep the original message in log.
Khách cần biết gì?|What does the customer need?
Hãy tách nội dung gửi khách khỏi nội dung ghi sổ.|Separate the public response from the log entry.
Mã a làm cân ném lỗi. failed ghi motor a rồi chỉ gửi số 1, nên Phú tra được dòng đầu.|Item a raises an error. The handler logs motor a and sends only 1, so Phu can find the first entry.
Chép lỗi ra ngoài giúp thử nhanh. Khách lại nhìn thấy thông tin thiết bị vốn chỉ dành cho thợ.|Copying errors helps during testing. Customers then see details meant for technicians.
Số dòng chỉ dùng được trong một tiến trình. Khi có nhiều máy, nhóm dùng mã yêu cầu duy nhất trong log chung.|Line numbers work in one process. Multiple servers need unique request IDs in shared logs.
Bạn bỏ log để giấu lỗi. Phú sẽ không tra được số.|You remove the log to hide errors. Phu loses the lookup.
Bạn luôn trả 1 vì mỗi lượt chỉ có một lỗi. Sổ tiếp tục tăng qua các lượt.|You always return 1 for one error per call. The log grows across calls.`)
]);
