import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const base = `import asyncio
remaining = 1

@app.post("/claim")
async def claim():
    global remaining
    await asyncio.sleep(0)
    if remaining == 0:
        raise HTTPException(409, "gone")
    remaining -= 1
    return {"left": remaining}
`;
const pair = "[item.status_code for item in client.together(('POST','/claim'),('POST','/claim'))]";
const calls = [post("/claim",{left:0}),error("POST /claim",409,"gone","client.post('/claim')"),[pair,[200,409]]];
const life = `from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app):
    app.state.ready = True
    yield
    app.state.ready = False

app = FastAPI(lifespan=lifespan)
app.state.ready = False

@app.get("/ready")
def ready():
    return app.state.ready
`;
export default lesson("fa-9-2-async-client", "9.2 — httpx.AsyncClient for async endpoint tests", [
  read("Cửa mở lúc nào|Opening time", life, [number("/ready",false),["seen",true,"with TestClient(app) as opened:\n    seen = opened.get('/ready').json()"],number("/ready",false,"with TestClient(app): pass")], `
Tú thử máy đọc bản đồ. Trước giờ mở cửa màn hình báo chưa sẵn sàng. Cô muốn biết lúc nào bộ thử bật máy.|Tu tests a map reader. Before opening it reports unavailable. She wants to know when the test starts it.
lifespan bật ready khi vào và tắt khi ra.|lifespan sets ready on entry and clears it on exit.
Theo khối \`with\` rồi ghi ba giá trị từ \`GET /ready\`.|Follow the \`with\` block and record three \`GET /ready\` values.
client thường có chạy lifespan không?|Does a plain client run lifespan?
seen được đọc trước hay sau khi thoát khối?|Is seen read before or after exit?
Lượt đầu trả \`false\`. Trong \`with\` máy bật nên seen là \`true\`. Ra khỏi khối thì ready lại là \`false\`.|The first call gives \`false\`. Inside \`with\` the reader is ready, so seen is \`true\`. On exit it is \`false\` again.
Tạo \`TestClient\` có vẻ đủ để mở máy. Tú sẽ thử lúc dữ liệu chưa nạp.|Creating \`TestClient\` seems enough. Tu would test before data loads.
\`ASGITransport\` cũng không tự chạy lifespan. Test async cần quản lý bước mở và đóng riêng.|\`ASGITransport\` also skips lifespan. Async tests must manage startup and shutdown separately.
Bạn chọn \`true\` cho lượt cuối vì từng mở. Khối đã đóng.|You keep \`true\` because startup ran. The block exited.
Bạn đọc seen sau khi tắt và chọn \`false\`. Biến giữ kết quả trước đó.|You choose \`false\` after shutdown. seen holds the earlier value.`),
  exercise("Hai tay cùng lấy|Two pickups", base, calls, [["remaining -= 1","remaining = 1"],["409","403"],["remaining -= 1","remaining = remaining - 1"]], `
Nghĩa cấp kính thiên văn cho người quan sát. Hai trạm có thể đặt cùng lúc. Trạm thua cần biết ngay để đổi lịch.|Nghia assigns a telescope. Two stations can request it together. The losing station needs to reschedule.
remaining là số kính còn lại, ban đầu bằng 1. asyncio cho phép tạm nhường lượt.|remaining starts at 1. asyncio allows yielding control.
Viết \`POST /claim\` bất đồng bộ. Chờ asyncio.sleep(0) rồi kiểm và trừ một kính liền nhau.~Trả 200 với \`{"left": 0}\` hoặc 409 với \`{"detail": "gone"}\` nếu hết.|Write async \`POST /claim\`. Await asyncio.sleep(0), then check and decrement together.~Return 200 \`with\` \`{"left": 0}\` or 409 \`with\` \`{"detail": "gone"}\` when empty.
Có điểm chờ nào giữa kiểm và ghi?|Is there a wait between check and write?
Hãy thử hai yêu cầu bằng client.together.|Try two calls with client.together.
Hai lượt nhường quyền rồi chạy tiếp. Lượt đầu trừ xuống 0, lượt sau thấy hết và trả 409.|Both calls yield and resume. The first takes the last item and the second gets 409.
Đọc trước rồi chờ nghe tiện. Hai trạm có thể cùng thấy 1 và nhận cùng kính.|Reading before waiting looks convenient. Both stations may see 1 and book the same telescope.
\`client.together\` mô phỏng một vòng lặp. Nhiều worker cần giao dịch chung để bảo vệ lượt cấp.|\`client.together\` simulates one loop. Multiple workers need a shared transaction.
Bạn đặt lại 1 vì muốn mở ca mới. Lượt thứ hai vẫn đặt được.|You reset to 1 for a new shift. The next call still gets a telescope.
Bạn trả 404 vì không còn kính. Kính tồn tại nhưng đã được cấp.|You return 404 for no stock. The item exists but is assigned.`),
  fix("Lượt nhường sai chỗ|Misplaced wait", base, calls, [["    await asyncio.sleep(0)\n    if remaining == 0:\n        raise HTTPException(409, \"gone\")","    if remaining == 0:\n        raise HTTPException(409, \"gone\")\n    await asyncio.sleep(0)"],["remaining -= 1","remaining += 1"],["remaining == 0","remaining <= 0"]], `
Thanh cấp chìa khóa cho phòng thu âm. Thử từng người đều đúng. Hai người đến cùng lúc lại cùng nhận chìa khóa.|Thanh assigns a studio key. Sequential tests pass. Two simultaneous visitors both receive it.
claim kiểm remaining trước khi nhường vòng lặp. Số ban đầu là 1.|claim checks remaining before yielding. It starts at 1.
Sửa \`POST /claim\` để hai lượt đồng thời chỉ có một lượt nhận 200 với \`{"left": 0}\`.~Lượt còn lại phải nhận 409 với \`{"detail": "gone"}\`.|Fix \`POST /claim\` so only one concurrent call gets 200 \`with\` \`{"left": 0}\`.~The other gets 409 \`with\` \`{"detail": "gone"}\`.
Lượt thứ hai chạy khi nào?|When does the second call run?
Chuyển điểm chờ ra trước phép kiểm.|Move the wait before the check.
Sau khi nhường lượt, yêu cầu đầu kiểm và trừ không ngắt quãng. Yêu cầu sau đọc 0 nên dừng.|After yielding, the first checks and decrements without interruption. The next reads 0 and stops.
Chờ trước khi cập nhật có vẻ vô hại. Trong lúc chờ, cả hai đã qua phép kiểm và Thanh cấp trùng.|Waiting before updating looks harmless. Both pass the check while waiting, causing duplicate allocation.
Với \`AsyncClient\` thật, nhóm có thể dùng gather để chạy đồng thời. Ca thử cần từng trượt trên bản lỗi mới có giá trị.|Real \`AsyncClient\` tests can use gather. First confirm the test fails on broken code.
Bạn bỏ kiểm vì tưởng vòng lặp tuần tự. Lượt sau vẫn trừ số 0.|You skip the check because the loop is sequential. Later calls still subtract from zero.
Bạn chỉ thử từng lượt vì dễ đọc. Lỗi tranh chấp không xuất hiện.|You test sequentially for simplicity. The race stays hidden.`)
]);
