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
Lân đo đường đi của khách trong rạp xiếc. Anh đặt bộ ghi ở cửa. Anh muốn biết người đi nhầm cửa có được đếm không.|Lan tracks circus visitors. He adds a logger at the gate. He wants to count wrong turns too.
Middleware trace bọc mọi lượt gọi. show ghi thêm một dấu.|Middleware trace wraps each request. show adds a mark.
Theo \`call_next\` rồi ghi log sau mỗi nhóm.|Follow \`call_next\` and record each log.
Ai ghi in?|Who writes in?
Đường lạ có gọi show không?|Does a missing route call show?
Lượt show ghi in, show rồi out. Đường lạ chỉ ghi in và out. Nhóm cuối không gọi nên sổ trống.|The first call logs in, show and out. A missing path logs in and out. No request leaves an empty log.
Đọc \`JSON\` có vẻ đủ vì show trả danh sách. Lân sẽ bỏ sót dấu cuối.|The \`JSON\` looks sufficient because show returns a list. Lan misses the last mark.
Đội có thể thêm một lớp đếm ngoài cùng. Lớp thêm cuối sẽ vào trước và ra sau.|A team can add an outer meter. The last layer added enters first and exits last.
Bạn bỏ out khi gặp 404. Phản hồi vẫn đi ra.|You skip out for 404. A response still returns.
Bạn cộng dồn vì log dùng chung. Mỗi nhóm bắt đầu mới.|You add the groups because log is shared. Each group starts fresh.`),
  exercise("Cửa tạm khóa|Locked entrance", door, [get("/open",{open:true}),["GET /closed",[403,{closed:true}]],error("GET /x",404,"Not Found")], [["403","401"],["/closed","/open"],["return await call_next(request)","response = await call_next(request)\n    return response"]], `
Tú mở khu leo núi. Một cửa đang sửa nhưng khách vẫn đến. Tú muốn chặn đường đó trước khi máy xử lý vé.|Tu opens a climbing park. One entrance is under repair but visitors keep arriving. He needs to stop that route before ticketing.
Đường open báo mở. \`JSONResponse\` tạo phản hồi trực tiếp.|The open route reports success. \`JSONResponse\` builds a direct reply.
Viết \`middleware\` HTTP block.~Với \`GET /closed\`, trả 403 cùng \`{"closed": true}\`.~Chuyển mọi đường khác đi tiếp, giữ 200 ở /open và 404 ở đường lạ.|Write HTTP \`middleware\` block.~Return 403 \`with\` \`{"closed": true}\` for \`GET /closed\`.~Forward other paths, preserving 200 for /open and 404 for unknown paths.
Đường dẫn nằm ở đâu?|Where is the path?
Kiểm request.url.path trước call_next.|Check request.url.path before call_next.
Lớp ngoài đọc đường dẫn. Khi thấy /closed, nó trả \`JSONResponse\` ngay.|The outer layer reads the path. For /closed it returns \`JSONResponse\` immediately.
Ném \`HTTPException\` quen thuộc trong endpoint. Ở lớp ngoài khách có thể nhận 500 vì trình xử lý nằm sâu hơn.|Raising \`HTTPException\` works in routes. Here the handler is inside the layer and visitors may get 500.
Cửa thật cần kiểm quyền từng khách ở endpoint. Middleware hợp với việc đóng toàn bộ lối vào.|Real gates check individual rights at the route. Middleware suits a full closure.
Bạn chặn mọi đường vì đang sửa. Cửa open vẫn hoạt động.|You block all paths during repairs. The open entrance still works.
Bạn gọi \`call_next\` trước vì cần phản hồi. Vé có thể đã bán.|You call next first to get a reply. The ticket may already be sold.`),
  fix("Mã trên vé|Ticket header", stamp, [["client.get('/pass').headers.get('X-Desk')","/pass"],["client.get('/lost').headers.get('X-Desk')","/lost"],get("/pass",{ok:true})], [["request.url.path","'/pass'"],["X-Desk","X-Other"],["request.url.path","request.scope['path']"]], `
Hoài quản lý máy cấp vé ở bến phà. Cả lượt lỗi cũng mang nhãn cửa bán vé. Nhân viên tra nhầm đường khi khách gọi tới.|Hoai runs a ferry pass machine. Even errors carry the sales route label. Staff look up the wrong path.
stamp đã nhận phản hồi nhưng ghi cố định /pass vào \`X-Desk\`.|stamp gets a response but hard-codes /pass in \`X-Desk\`.
Sửa stamp để header \`X-Desk\` mang đường dẫn thật của mọi yêu cầu.~Giữ \`GET /pass\` trả 200 với \`{"ok": true}\` và đường lạ trả 404.|Fix stamp to put the actual path in \`X-Desk\` on every response.~Keep \`GET /pass\` at 200 \`with\` \`{"ok": true}\` and unknown paths at 404.
Đường nào đang bị ghi sai?|Which path gets mislabeled?
Hãy lấy đường dẫn từ request của lượt hiện tại.|Use the current request.
Lượt /lost đi qua stamp và nhận 404. Hàm gắn /lost vào header trước khi trả cho máy.|The /lost call passes through stamp and gets 404. The function adds /lost to its header.
Ghi cố định có vẻ đúng khi chỉ thử cửa bán vé. Khi tra lỗi, Hoài lại thấy nhãn của lượt thành công.|A constant works when testing sales alone. Hoai sees the success label on a failure.
Đo thời gian cả luồng cần theo dõi lần gửi cuối ở tầng ASGI. Lúc \`call_next\` trả về, phần thân có thể vẫn đang chạy.|Full stream timing needs the final ASGI send. The body can still be running when \`call_next\` returns.
Bạn sửa \`JSON\` để thêm đường dẫn. Quầy đọc header.|You change \`JSON\` to show the path. The desk reads a header.
Bạn chỉ gắn nhãn cho 200. Hoài cần cả lỗi 404.|You tag only 200. Hoai also needs 404.`, {sample:"GET /pass",tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi gọi GET /pass để thấy header X-Desk là /pass.|Save main.py, run fastapi dev, open /docs and call GET /pass to see X-Desk set to /pass."})
]);
