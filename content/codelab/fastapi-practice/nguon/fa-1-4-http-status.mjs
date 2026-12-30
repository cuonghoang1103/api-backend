import { modun, app, read, write } from './_fa.mjs';

export default modun('fa-1-4-http-status', '1.4 HTTP status', [

  read('A broken turnstile|||Cổng xoay bị hỏng',
    'A stadium app checks a gate. Predict the HTTP codes, even when the handler returns an error object.|||Ứng dụng sân vận động kiểm tra cổng. Đoán mã HTTP kể cả khi hàm trả về một đối tượng lỗi.',
    app + `from fastapi import HTTPException

@app.get("/gates/{n}")
def gate(n: int):
    if n == 1:
        return HTTPException(404, "missing")
    if n == 2:
        raise HTTPException(409, "blocked")
    return {"open": False}, 403
`,
    [['get("/gates/1")',200],['get("/gates/2")',409],['get("/gates/3")',200]],
    [['Returning an exception is not raising it.|||Trả về đối tượng lỗi khác với ném lỗi.',[404,409,200]],['The tuple becomes JSON.|||Tuple được đổi thành JSON.',[200,409,403]]],
    'Which branch actually raises?|||Nhánh nào thực sự ném lỗi?',
    'Only raise interrupts the normal 200 reply. A tuple does not set an HTTP status here.|||Chỉ raise ngắt câu trả lời 200 bình thường. Tuple ở đây không đặt mã HTTP.'),
  write('A new locker|||Tủ đồ mới',
    'The attendant adds a locker. The screen needs its address to print a label.|||Nhân viên thêm tủ đồ. Màn hình cần địa chỉ để in nhãn.',
    'Write `create(n)` for `POST /lockers/{n}` with integer n. Return 201 `{"id":n}` and Location `/lockers/{n}`. Invalid n gets 422.|||Viết `create(n)` cho `POST /lockers/{n}` với n nguyên. Trả 201 `{"id":n}` và header Location `/lockers/{n}`. Sai kiểu nhận 422.',
    app + `from fastapi import Response

@app.post("/lockers/{n}", status_code=201)
def create(n: int, response: Response):
    response.headers["Location"] = f"/lockers/{n}"
    return {"id": n}
`,
    [['post("/lockers/2")',201,{id:2},'', ['r.headers.get("location")','/lockers/2']],
     ['post("/lockers/9")',201,{id:9},'', ['r.headers.get("location")','/lockers/9']],['post("/lockers/x")',422,['path.n']]],
    [['Creation needs 201.|||Tạo mới cần mã 201.','201','200'],['Use the new address.|||Dùng địa chỉ vừa tạo.','f"/lockers/{n}"','"/lockers"']],
    ['return {"id": n}','return dict(id=n)'],
    'Inject Response to set the header.|||Nhận Response để đặt header.',
    'The decorator sets the status. The response parameter lets you add a header without building the JSON by hand.|||Dòng trang trí đặt mã HTTP. Tham số response cho phép thêm header mà vẫn để FastAPI tạo JSON.'),
  write('Cancel a rehearsal|||Hủy buổi tập',
    'The studio lets a band cancel a booking only before it starts. A second cancellation should find nothing.|||Phòng tập cho ban nhạc hủy lịch trước giờ bắt đầu. Hủy lần nữa thì lịch đã biến mất.',
    'Write `cancel` for `DELETE /slots/{code}`. A is free to cancel, B has started. Delete A and return 204 with no body. B gets 409 `{"detail":"started"}`. Missing gets 404 `{"detail":"missing"}`.|||Viết `cancel` cho `DELETE /slots/{code}`. A hủy được, B đã bắt đầu. Xóa A, trả 204 không thân. B nhận 409 `{"detail":"started"}`. Không có lịch thì 404 `{"detail":"missing"}`.',
    app + `from fastapi import HTTPException, Response

slots = {"A": False, "B": True}

@app.delete("/slots/{code}", status_code=204)
def cancel(code: str):
    if code not in slots:
        raise HTTPException(404, "missing")
    if slots[code]:
        raise HTTPException(409, "started")
    del slots[code]
    return Response(status_code=204)
`,
    [['delete("/slots/A")',204,''],['delete("/slots/B")',409,{detail:'started'}],['delete("/slots/X")',404,{detail:'missing'}],
     ['delete("/slots/A")',404,{detail:'missing'},'client.delete("/slots/A")']],
    [['Keep the change between calls.|||Giữ thay đổi giữa hai lần gọi.','del slots[code]','pass'],['A conflict differs from a missing booking.|||Lịch đã bắt đầu khác với lịch không tồn tại.','409','404']],
    ['del slots[code]','slots.pop(code)'],
    'Look up the code before checking its state.|||Tìm mã trước khi kiểm tra trạng thái.',
    'An empty 204 has no JSON. The next request reads the updated collection.|||Mã 204 không có JSON. Yêu cầu tiếp theo đọc danh sách đã cập nhật.',{kho:'MEDIUM'}),
  write('One error format|||Một dạng báo lỗi',
    'A reading app shows raw input in error reports. Fix the handler so the screen receives a short, safe error.|||Ứng dụng đọc sách đưa cả dữ liệu người dùng vào báo lỗi. Sửa bộ xử lý để màn hình nhận câu báo ngắn gọn.',
    'Keep `book` at `GET /books/{n}`. Integer 1 returns 200 `{"title":"Rain"}`. For 404, 405 and 422 send `application/problem+json` with only `status` and `detail`. Use the HTTP error detail, or `invalid` for 422. Preserve Allow.|||Giữ `book` ở `GET /books/{n}`. Số nguyên 1 trả 200 `{"title":"Rain"}`. Với 404, 405 và 422, trả `application/problem+json` chỉ gồm `status` và `detail`. Dùng chi tiết lỗi HTTP, riêng 422 dùng `invalid`. Giữ header Allow.',
    app + `from fastapi import HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as WebError

@app.exception_handler(WebError)
async def error(request, exc):
    return JSONResponse({"status": exc.status_code, "detail": exc.detail},
                        status_code=exc.status_code, headers=exc.headers,
                        media_type="application/problem+json")

@app.exception_handler(RequestValidationError)
async def invalid(request, exc):
    return await error(request, WebError(422, "invalid"))

@app.get("/books/{n}")
def book(n: int):
    if n != 1:
        raise HTTPException(404, "missing")
    return {"title": "Rain"}
`,
    [['get("/books/1")',200,{title:'Rain'}],['get("/books/2")',404,{status:404,detail:'missing'},'', ['r.headers["content-type"]','application/problem+json']],
     ['get("/none")',404,{status:404,detail:'Not Found'}],['post("/books/1")',405,{status:405,detail:'Method Not Allowed'},'', ['r.headers.get("allow")','GET']],
     ['get("/books/private")',422,{status:422,detail:'invalid'}]],
    [['Do not echo the bad value.|||Đừng gửi lại dữ liệu sai.','WebError(422, "invalid")','WebError(422, str(exc))'],['Keep the original headers.|||Giữ header ban đầu.','headers=exc.headers','headers=None']],
    ['return await error(request, WebError(422, "invalid"))','return JSONResponse({"status": 422, "detail": "invalid"}, 422, media_type="application/problem+json")'],
    'Use the Starlette error class for missing paths too.|||Dùng lớp lỗi của Starlette để bắt cả đường không tồn tại.',
    'A fixed message avoids leaking bad input. Passing the headers through preserves the allowed method.|||Câu báo cố định tránh lộ dữ liệu sai. Chuyển tiếp header giữ được phương thức cho phép.',{fix:true}),
]);
