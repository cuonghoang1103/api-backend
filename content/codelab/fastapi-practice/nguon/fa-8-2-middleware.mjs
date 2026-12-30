import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const source = `log = []

@app.middleware("http")
async def trace(request, call_next):
    log.append("in")
    response = await call_next(request)
    log.append("out")
    return response

@app.get("/show")
def show():
    log.append("show")
    return log
`;
const door = `from fastapi.responses import JSONResponse

@app.middleware("http")
async def block(request, call_next):
    if request.url.path == "/closed":
        return JSONResponse({"closed": True}, status_code=403)
    return await call_next(request)

@app.get("/open")
def opened():
    return {"open": True}
`;
const stamp = `@app.middleware("http")
async def stamp(request, call_next):
    response = await call_next(request)
    response.headers["X-Desk"] = request.url.path
    return response

@app.get("/pass")
def issue():
    return {"ok": True}
`;
export default lesson("fa-8-2-middleware", "8.2 — Writing middleware", [
  read("Dấu chân|Footsteps", source, [["log",["in","show","out"],"client.get('/show')"],["log",["in","out"],"client.get('/missing')"],["log",[]]], `
Lân muốn đếm khách đến rạp xiếc qua trang xem lịch. Có người gõ sai địa chỉ và nhận 404, nhưng bộ đếm vẫn tăng. Anh đọc lại nhật ký để biết những lượt đó đã đi qua đâu.|Lan counts visits to the circus schedule. A mistyped link gives a 404, yet the visit counter goes up. He wants to see which parts of the app handled that request.
\`trace\` là middleware, tức lớp chạy quanh yêu cầu. Nó ghi vào \`log\` trước và sau \`call_next\`. Riêng \`show\` ghi thêm dấu khi có người mở \`/show\`.|The middleware \`trace\` logs both sides of \`call_next\`. Only the \`/show\` route adds the mark from \`show\`.
Đọc từng nhóm từ lúc gửi yêu cầu đến lúc xem \`log\`. Ghi cả danh sách theo thứ tự, kể cả khi không gọi API.|Follow each group through to the final read of \`log\`. Record the whole list, even when the group makes no request.
Hàm nào chạy trước khi FastAPI tìm đường dẫn?|What runs before routing?
Khi không có đường phù hợp, \`call_next\` vẫn nhận được gì?|What does \`call_next\` get for an unknown path?
Lượt đầu ghi \`in\` rồi gọi \`show\`, sau đó \`trace\` ghi \`out\`. Lượt thứ hai vẫn đi qua lớp ngoài nhưng không chạy \`show\` nên chỉ có \`in\` và \`out\`. Nhóm cuối không gọi gì nên sổ trống.|For the first call, \`trace\` writes \`in\`, the route writes \`show\` and the returning response triggers \`out\`. The missing route skips \`show\` but still logs both outer marks. The last group reads an untouched list.
Đọc phần thân trả về từ \`show\` có vẻ đủ vì hàm trả chính danh sách ấy. FastAPI đã tạo JSON trước lúc ghi \`out\`, nên Lân sẽ bỏ sót dấu cuối.|The response looks like the log because \`show\` returns that very list. Serialization happens before \`out\` is appended, so the body misses the last mark.
Nếu thêm một lớp đếm bên ngoài, lớp đăng ký sau cùng sẽ chạy trước khi vào và sau cùng khi ra. Nhóm có thể dùng thứ tự này để đo cả thời gian kiểm quyền.|The last middleware added wraps earlier layers. A timer added last can include time spent checking permissions.
Bạn bỏ \`out\` vì tưởng 404 làm hàm dừng. Đây vẫn là một phản hồi đi ngược qua \`trace\`.|You omit \`out\` because 404 looks like a crash. It is still a response that passes back through \`trace\`.
Bạn cộng dồn vì \`log\` là biến toàn cục. Mỗi nhóm nạp lại ứng dụng.|You carry over a global list. Each group starts a fresh app.`),
  exercise("Cửa tạm khóa|Locked entrance", door, [get("/open",{open:true}),["GET /closed",[403,{closed:true}]],error("GET /x",404,"Not Found")], [["403","401"],["/closed","/open"],["return await call_next(request)","response = await call_next(request)\n    return response"]], `
Tú điều hành khu leo núi có hai lối vào. Đội bảo trì đã rào một lối nhưng khách vẫn đặt được lượt qua đường dẫn cũ. Tú muốn chặn ngay từ cửa và giữ nguyên dịch vụ ở lối còn lại.|One climbing entrance is closed for repairs, but people are still booking through an old link. Tu needs to stop those requests before they reach a route. The other entrance must stay open.
Hàm \`opened\` phục vụ \`/open\`. Bạn có thể dùng \`JSONResponse\` để trả mã và nội dung trực tiếp từ middleware.|The route \`opened\` serves \`/open\`. A middleware can return a \`JSONResponse\` directly without running the next handler.
Đăng ký middleware HTTP \`block\` để kiểm đường dẫn của yêu cầu.~Với \`GET /closed\`, trả 403 cùng \`{"closed": true}\` ngay tại middleware.~Chuyển các đường khác đi tiếp. Giữ \`/open\` trả 200 với \`{"open": true}\` và đường lạ trả 404.|Register HTTP middleware \`block\` to inspect the path.~For \`GET /closed\` return 403 with \`{"closed": true}\` directly.~Forward other requests. Keep 200 with \`{"open": true}\` for \`/open\` and 404 for missing routes.
Đường dẫn nằm ở thuộc tính nào của yêu cầu?|Where does the request store its path?
Hãy quyết định có gọi \`call_next\` hay không trước khi chuyển yêu cầu.|Decide whether to call \`call_next\` before handing off the request.
Khi thấy \`request.url.path\` là \`/closed\`, hàm tạo phản hồi 403 và kết thúc. Với \`/open\`, nó chờ \`call_next\` xử lý rồi trả kết quả của \`opened\`. Đường lạ cũng đi tiếp nên FastAPI tự trả 404.|For \`/closed\` the middleware returns 403 immediately. For \`/open\` it awaits the next handler and passes back its reply. Unknown paths also continue to the router, which returns 404.
Trong hàm xử lý đường dẫn, bạn thường ném \`HTTPException\`. Middleware này nằm ngoài lớp bắt ngoại lệ đó nên khách có thể nhận 500 thay vì lời từ chối rõ ràng.|Raising \`HTTPException\` is familiar from route handlers. This middleware sits outside that exception handler, so visitors may see a server error instead of a clear refusal.
Đóng cả lối vào là việc chung nên đặt ở middleware khá tiện. Khi mỗi khách có quyền khác nhau, đội của Tú có thể kiểm từng thẻ bằng dependency ngay tại đường bán vé.|A whole entrance can be closed in middleware. Individual ticket permissions belong closer to the booking route, where a dependency can check each pass.
Bạn chặn cả trang vì đang sửa một cửa. Khách đi lối mở vẫn cần đặt được lượt.|You block the whole site during repairs. The open entrance still needs bookings.
Bạn gọi \`call_next\` trước để lấy phản hồi. Lúc ấy thao tác bên trong có thể đã thực hiện xong.|You call \`call_next\` first to get a response. By then the inner operation may already have run.`),
  fix("Mã trên vé|Ticket header", stamp, [["client.get('/pass').headers.get('X-Desk')","/pass"],["client.get('/lost').headers.get('X-Desk')","/lost"],get("/pass",{ok:true})], [["request.url.path","'/pass'"],["X-Desk","X-Other"],["request.url.path","request.scope['path']"]], `
Hoài nhận cuộc gọi từ khách dùng máy bán vé ở bến phà. Khách đọc nhãn \`/pass\` trên phản hồi 404, nhưng Hoài thử đường đó thì máy vẫn bán vé bình thường. Anh nghi nhãn đang ghi sai đường dẫn.|A ferry customer reports a 404 labeled \`/pass\`. Hoai tries that route and gets a ticket without trouble. He suspects the label on the error is misleading.
Middleware \`stamp\` chờ phản hồi từ ứng dụng rồi gắn header \`X-Desk\`. Dòng gắn nhãn đang dùng cố định \`/pass\`, cũng là đường của hàm \`issue\`.|The middleware \`stamp\` waits for a response and writes \`X-Desk\`. It currently uses the ticket route \`/pass\` for every request.
Sửa \`stamp\` để \`X-Desk\` chứa đường dẫn thực tế của từng yêu cầu, kể cả đường lạ.~Giữ \`GET /pass\` trả 200 với \`{"ok": true}\`. Lượt gọi \`/lost\` vẫn nhận 404.|Fix \`stamp\` so \`X-Desk\` holds the actual path even on errors.~Keep \`GET /pass\` at 200 with \`{"ok": true}\`. The missing \`/lost\` route must still give 404.
Khi hàm nhận phản hồi, nó còn giữ đối tượng nào từ lúc vào?|What does the middleware still have when the response comes back?
Hãy đọc phần đường dẫn của \`request.url\`, bỏ qua query.|Read the path from \`request.url\` without the query string.
Lượt \`/lost\` đi vào \`stamp\` rồi nhận phản hồi 404 từ bộ định tuyến. Hàm lấy \`request.url.path\` và gắn \`/lost\` vào header trước khi trả về. Với \`/pass\`, cùng dòng lệnh đó ghi đúng nhãn bán vé.|The router sends a 404 back to \`stamp\` for \`/lost\`. The middleware copies \`request.url.path\` into the header and returns the response. The same line labels successful ticket requests correctly.
Ghi cố định có vẻ hợp lý khi chỉ thử đường bán vé. Đến lúc khách gọi nhầm đường, Hoài sẽ tra một lượt thành công và bỏ qua lỗi thật.|A constant passes every test of the ticket route alone. When a customer follows a broken link, Hoai investigates the wrong endpoint.
Đọc header lúc \`call_next\` trả về là đủ cho bài này. Nếu muốn đo thời gian tải cả tệp, đội cần theo dõi lần gửi thân cuối ở tầng ASGI vì dữ liệu có thể vẫn đang truyền.|The response headers are ready when \`call_next\` returns. Measuring a whole download requires watching the final ASGI body send, since the stream may still be running.
Bạn thêm đường dẫn vào JSON vì khách cần đọc nó. Máy quầy đang tìm trong header.|You put the path in JSON for visibility. The desk reads a header.
Bạn chỉ gắn nhãn khi thấy 200 vì đường đã khớp. Hoài cần nhãn nhất khi gặp 404.|You label successful calls because they matched. Hoai needs the label most on a 404.`, {sample:"GET /pass",tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi gọi GET /pass để thấy header X-Desk là /pass.|Save main.py, run fastapi dev, open /docs and call GET /pass to see X-Desk set to /pass."})
]);
