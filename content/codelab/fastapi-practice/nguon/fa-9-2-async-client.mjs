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
  read("Cửa mở lúc nào|Opening time", life, [number("/ready",false),["seen",true,"with TestClient(app) as opened:\n    seen = opened.get('/ready').json()"],number("/ready",false,"with TestClient(app):\n    opened = app.state.ready")], `
Tú thử máy đọc bản đồ trước giờ mở cửa. Trang kiểm tra báo chưa sẵn sàng dù cô vừa tạo một \`TestClient\`. Cô muốn biết lúc nào ứng dụng thực sự chạy phần khởi động.|Tu creates a test client for a map kiosk and immediately sees a failed readiness check. She expected the startup code to have run. She compares three ways of using the client.
Hàm \`lifespan\` quản lý lúc mở và đóng ứng dụng. Nó bật \`app.state.ready\` trước \`yield\` và tắt cờ khi thoát khỏi khối. Hàm \`ready\` trả giá trị hiện tại của cờ này.|The lifespan handler sets the readiness flag on entry and clears it on exit. The route reads that flag directly.
Theo từng nhóm từ lúc tạo client đến khi đọc kết quả. Ở nhóm giữa, hãy ghi giá trị đã lưu trong \`seen\`.|Trace each group from client creation to the last expression. For the middle group record the value saved in \`seen\`.
Tạo client có giống với bước vào khối \`with TestClient(app)\` không?|Does constructing a client enter its context?
Khi đọc \`seen\`, giá trị được lấy từ lúc nào?|When was the value of \`seen\` captured?
Lượt đầu dùng client thường nên cờ vẫn sai. Nhóm hai vào khối \`with TestClient(app)\`, ứng dụng bật cờ và lưu \`True\` vào \`seen\`. Nhóm ba đã ra khỏi khối trước lúc gọi nên nhận \`False\`.|The plain client leaves the flag false. Inside the context, startup sets it to true and the second group saves that value. The final group exits before reading and gets false again.
Tạo \`TestClient\` trông giống khởi động máy vì đã gọi được API. Nếu bỏ khối quản lý vòng đời, Tú có thể thử đường đọc khi bản đồ chưa được nạp.|The ability to call a route makes construction look like startup. Tu could test the map reader before any map data loads.
Với \`AsyncClient\` và \`ASGITransport\`, nhóm cũng cần quản lý lifespan riêng. Một phép kiểm trong lúc chạy và một phép kiểm sau khi đóng giúp phát hiện tài nguyên chưa được dọn.|An async test using \`ASGITransport\` needs separate lifespan management. Checking state during and after the context can reveal a resource left open.
Bạn chọn đúng cho lượt cuối vì máy từng mở. Bước đóng đã đổi cờ.|You keep the startup value for the last call. Shutdown has reset it.
Bạn đọc lại cờ thay vì \`seen\` vì khối đã đóng. Biến ấy giữ kết quả cũ.|You reread the flag after shutdown. The saved value still reflects the earlier call.`),
  exercise("Hai tay cùng lấy|Two pickups", base, calls, [["remaining -= 1","remaining = 1"],["409","403"],["remaining -= 1","remaining = remaining - 1"]], `
Câu lạc bộ thiên văn chỉ còn một kính cho mượn. Tuần trước hai trạm cùng đặt được chiếc kính ấy rồi mới phát hiện trùng lịch khi đến nhận. Nghĩa cần máy xác nhận cho đúng một trạm và báo hết ngay cho trạm còn lại.|Two observatories booked the same loan telescope last week. Both received confirmations and discovered the clash at pickup. Nghia needs a single successful booking even when both requests arrive together.
\`remaining\` bắt đầu bằng 1. \`asyncio\` cho phép hàm nhường lượt để yêu cầu khác chạy. Bạn có thể dùng \`client.together\` để thử hai lượt cùng lúc trong một vòng lặp sự kiện.|The counter \`remaining\` starts at one. The test client can run two requests together on one event loop using \`client.together\`.
Viết hàm bất đồng bộ \`claim\` cho \`POST /claim\`, không nhận body.~Chờ \`asyncio.sleep(0)\` trước khi kiểm số kính. Nếu còn, trừ một ngay rồi trả 200 với \`{"left": 0}\`.~Nếu đã hết, giữ nguyên số 0 và trả 409 với \`{"detail": "gone"}\`.|Implement async \`claim\` at \`POST /claim\` with no body.~Await \`asyncio.sleep(0)\` before checking stock. If available, deduct one immediately and return 200 with \`{"left": 0}\`.~When empty leave the count at zero and return 409 with \`{"detail": "gone"}\`.
Lúc nào yêu cầu thứ hai có thể chạy xen vào?|Where can the other request run?
Hãy giữ bước kiểm và bước trừ liền nhau, không chờ ở giữa.|Keep the check and decrement together without a wait.
Hai yêu cầu nhường lượt ở \`await asyncio.sleep(0)\` rồi lần lượt chạy tiếp. Từ lúc kiểm \`remaining\` đến lúc trừ không còn lệnh \`await\` nào. Vòng lặp sự kiện chỉ chuyển sang lượt kia khi hàm nhường quyền chạy, nên trạm đầu lấy kính và trạm sau thấy 0. Máy trả 200 cho trạm đầu và 409 cho trạm sau.|Both requests yield at \`await asyncio.sleep(0)\`. The first one to resume checks and decrements without yielding again. The second sees zero, so only one station gets 200 and the other gets 409.
Đọc số kính trước khi chờ có vẻ tiết kiệm công nếu kho đã hết. Khi còn một chiếc, cả hai trạm cùng đọc được 1 rồi mới nhường lượt, nên cả hai đều tin mình đã đặt được.|Checking early could save a wait on an empty shelf. With one telescope left, both requests could read one before either subtracts it and both would confirm a booking.
Ở đây chỉ có một vòng lặp sự kiện. Nếu chạy nhiều worker, mỗi tiến trình giữ một bản \`remaining\` riêng. Kho thật cần kiểm và trừ trong một câu lệnh cơ sở dữ liệu dùng chung.|This works on one event loop. Separate workers have separate copies of the counter. A real inventory service can check and decrement the shared row in one database statement.
Bạn đặt lại \`remaining\` trong hàm vì mỗi lượt cần khởi tạo. Trạm sau sẽ thấy kính đã được cấp.|You reset the count inside the function. The next station sees the same telescope again.
Bạn trả 404 vì không còn kính. Đường đặt vẫn tồn tại và hợp đồng dùng 409.|You use 404 for no stock. The reservation route exists and expects 409.`),
  fix("Lượt nhường sai chỗ|Misplaced wait", base, calls, [["    await asyncio.sleep(0)\n    if remaining == 0:\n        raise HTTPException(409, \"gone\")","    if remaining == 0:\n        raise HTTPException(409, \"gone\")\n    await asyncio.sleep(0)"],["remaining -= 1","remaining += 1"],["remaining == 0","remaining <= 0"]], `
Thanh cấp chìa khóa phòng thu cho từng ban nhạc. Các lượt thử lần lượt đều đúng, nhưng khi hai nhóm đến cùng lúc, cả hai cùng nhận xác nhận. Anh nghi lỗi nằm ở chỗ hàm tạm dừng để nhường lượt.|Thanh assigns the only studio key. Sequential tests always pass, but two bands arriving together both get confirmation. He suspects a pause in the handler lets another request slip in.
\`claim\` kiểm \`remaining\` rồi mới gọi \`asyncio.sleep(0)\`. Ban đầu còn một chìa và mỗi lượt thành công trừ một.|The counter starts at one. The handler checks it before yielding control, then decrements it on success.
Sửa \`POST /claim\` để hai lượt đồng thời chỉ có một lượt nhận 200 với \`{"left": 0}\`.~Lượt kia nhận 409 với \`{"detail": "gone"}\`. Giữ điểm nhường lượt và cả quy tắc này khi gọi lần lượt.|Fix \`POST /claim\` so just one simultaneous request receives 200 with \`{"left": 0}\`.~The other must get 409 with \`{"detail": "gone"}\`. Keep the yield point and the same behavior for sequential requests.
Lượt thứ hai thấy số nào khi lượt đầu đang chờ?|What does the second request see while the first waits?
Hãy di chuyển điểm chờ tới trước bước quyết định.|Move the wait ahead of the decision.
Hai yêu cầu cùng nhường lượt ở \`await asyncio.sleep(0)\`. Khi chạy tiếp, yêu cầu đầu thấy \`remaining\` bằng 1 và trừ ngay xuống 0, chưa nhường cho lượt kia. Yêu cầu sau chạy tới phép kiểm thì đã hết chìa nên nhận 409 trước khi trừ.|The first request resumes, sees one key and immediately takes it. When the next request reaches the check it sees zero and returns 409 before subtracting.
Bản cũ kiểm sớm để từ chối nhanh nếu đã hết. Khi chỉ thử từng lượt, Thanh thấy đúng một khách nhận được chìa. Nhưng cả hai lượt có thể qua phép kiểm trước khi lượt nào cập nhật số lượng, nên Thanh nhận hai xác nhận cho một chìa.|The old code checks early to reject an empty desk quickly. Both calls can pass that check before the first update, producing two confirmations for one key.
\`client.together\` mô phỏng các lượt trên một vòng lặp. Với \`AsyncClient\`, nhóm có thể dùng \`gather\` và thử lại trên bản lỗi để chắc ca kiểm thật sự phát hiện tranh chấp.|The local client simulates one loop. An async test can use \`gather\` and run against the broken version first to confirm it actually exposes the race.
Bạn bỏ điều kiện vì nghĩ vòng lặp chạy tuần tự. Lượt sau vẫn phải kiểm số 0.|You assume sequential execution makes the check unnecessary. The second call must still detect zero.
Bạn chỉ thử lần lượt vì dễ đọc kết quả. Đó là cách lỗi đã lọt qua lần trước.|You test sequentially because it is easier to follow. That is how this bug escaped.`)
]);
