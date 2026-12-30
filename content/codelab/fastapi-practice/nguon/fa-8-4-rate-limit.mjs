import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const base = `from fastapi.responses import JSONResponse

hits = {}

@app.post("/scan/{user}")
def scan(user: str, second: int):
    window = second // 10
    key = (user, window)
    count = hits.get(key, 0)
    if count >= 2:
        return JSONResponse(
            {"detail": "wait"}, status_code=429,
            headers={"Retry-After": str(10 - second % 10)},
        )
    hits[key] = count + 1
    return {"left": 1 - count}
`;
const two = 'client.post("/scan/A?second=8")\nclient.post("/scan/A?second=9")';
const calls = [post("/scan/A?second=8",{left:1}),post("/scan/A?second=9",{left:0},two.split("\n")[0]),error("POST /scan/A?second=9",429,"wait",two),post("/scan/A?second=10",{left:1},two),post("/scan/B?second=9",{left:1},two),["client.post('/scan/A?second=9').headers.get('Retry-After')","1",two]];
const readCode = `@app.get("/slot")
def slot(second: int):
    return second // 10
`;
const key = `from fastapi import Header

@app.get("/peer/{address}")
def peer(address: str, x_forwarded_for: str | None = Header(None)):
    if address == "relay" and x_forwarded_for:
        return {"key": x_forwarded_for}
    return {"key": address}
`;
const forwarded = address => ['reply(client.get("/peer/'+address+'",headers={"X-Forwarded-For":"blue"}))',[200,{key:address==="relay"?"blue":address}]];
export default lesson("fa-8-4-rate-limit", "8.4 — Basic rate limiting", [
  read("Mép giờ|Window edge", readCode, [number("/slot?second=8",0),number("/slot?second=9",0),number("/slot?second=10",1)], `
Bảo đo lượt quét ở vườn trái cây. Máy chia thời gian thành ô mười giây. Anh muốn biết lượt nào bắt đầu ô mới.|Bao counts scans in an orchard. The reader uses ten-second slots. He needs to locate the next boundary.
slot chia số giây cho 10 bằng phép chia nguyên.|slot divides seconds by 10 using integer division.
Theo second rồi ghi ba số \`JSON\` từ \`GET /slot\`.|Trace second and record the three \`JSON\` numbers from \`GET /slot\`.
Dấu // bỏ phần nào?|What does // discard?
Mốc 10 thuộc ô nào?|Which slot contains 10?
Giây 8 và 9 cùng cho 0. Giây 10 chia hết cho 10 nên cho 1.|Seconds 8 and 9 give 0. Second 10 divides evenly and gives 1.
Làm tròn nghe hợp lý khi đo thời gian. Máy lại chuyển ô sớm và đếm thiếu lượt.|Rounding seems natural for time. It changes slots early and undercounts.
Cửa sổ cố định cho phép hai đợt sát mép. Xô token có thể trải đều lượt theo thời gian.|Fixed windows allow bursts at edges. A token bucket spreads requests over time.
Bạn đếm ô từ 1 vì có ô đầu. Phép chia bắt đầu ở 0.|You start at 1 for the first slot. Division starts at 0.
Bạn dùng phần dư để tìm ô. Phần dư chỉ vị trí trong ô.|You use the remainder for the slot. It locates a point inside the slot.`),
  exercise("Máy quét thẻ|Card scanner", base, calls, [["count >= 2","count > 2"],["key = (user, window)","key = window"],["1 - count","2 - hits[key]"]], `
Trang cho khách quét thẻ vào khu trò chơi. Một thẻ gửi dồn làm máy chậm. Cô cần giới hạn riêng từng người.|Trang manages scans at an arcade. One card floods the reader. She needs a limit per visitor.
hits là từ điển trống. second mô phỏng số giây kể từ lúc mở cửa.|hits starts empty. second simulates seconds since opening.
Viết \`POST /scan/{user}\` nhận query second nguyên không âm.~Mỗi người được hai lượt trong từng ô 10 giây từ mốc 0. Trả 200 với \`{"left": 1}\` rồi \`{"left": 0}\`.~Từ lượt ba trả 429 với \`{"detail": "wait"}\` và header \`Retry-After\` bằng số giây tới ô kế.|Write \`POST /scan/{user}\` \`with\` nonnegative integer query second.~Allow two calls per user per ten-second slot from zero. Return 200 \`with\` \`{"left": 1}\` then \`{"left": 0}\`.~Further calls get 429 \`with\` \`{"detail": "wait"}\` and \`Retry-After\` in seconds to the next slot.
Khóa đếm cần những gì?|What belongs in the counter key?
Hãy xét số lượt cũ trước khi tăng.|Check the previous count before incrementing.
Lượt thứ ba của A lúc 9 thấy bộ đếm đã bằng 2. Hàm trả 429 và hẹn một giây nữa.|A's third scan at 9 finds two earlier calls. It returns 429 and asks for one second.
Đếm chung tiết kiệm bộ nhớ. Nhưng B sẽ bị chặn vì A đã dùng hết lượt.|One shared count saves space. B would be blocked by A's activity.
Ba worker có ba từ điển riêng. Cổng thật cần bộ đếm chung với thao tác tăng nguyên tử.|Three workers have separate dictionaries. A real gate needs a shared atomic counter.
Bạn đếm theo giây vì dữ liệu là giây. Mỗi ô kéo dài 10 giây.|You count by second because input uses seconds. Slots last ten seconds.
Bạn trả 10 vì cửa sổ dài 10. Khách chỉ cần đợi phần còn lại.|You return 10 for the full slot. Only the remainder matters.`),
  fix("Địa chỉ chuyển tiếp|Forwarded address", key, [get("/peer/red",{key:"red"}),forwarded("red"),forwarded("relay"),get("/peer/relay",{key:"relay"})], [["address == \"relay\" and ",""],["and x_forwarded_for","and False"],["if address == \"relay\" and x_forwarded_for:","if x_forwarded_for and address == \"relay\":"]], `
Thịnh đếm lượt theo máy gửi. Một máy tự khai địa chỉ khác. Quầy tính nhầm lượt của khách bên cạnh.|Thinh counts by sending terminal. One terminal claims another address. The desk charges the wrong visitor.
address giả lập địa chỉ bên nối trực tiếp. Chỉ relay là proxy tin cậy.|address simulates the immediate peer. Only relay is a trusted proxy.
Sửa \`GET /peer/{address}\` để trả 200 với \`{"key": "red"}\` cho red.~Chỉ dùng \`X-Forwarded-For\` khi address là relay và header có giá trị.|Fix \`GET /peer/{address}\` to return 200 \`with\` \`{"key": "red"}\` for red.~Use \`X-Forwarded-For\` only for relay \`with\` a nonempty header.
Ai có thể gửi header?|Who can send the header?
Kiểm bên nối trực tiếp trước.|Check the immediate peer first.
Với red, hàm giữ red dù header ghi blue. Với relay, hàm dùng blue do proxy chuyển tới.|For red the handler keeps red despite blue in the header. For relay it accepts blue from the proxy.
Tin header giúp thấy khách sau proxy. Nếu tin mọi máy, Thịnh có thể tính nhầm người.|The header identifies clients behind a proxy. Trusting everyone misattributes requests.
Địa chỉ đường dẫn chỉ là dữ liệu giả. Máy thật lấy địa chỉ kết nối và cấu hình proxy được tin cậy.|The path is simulated input. Real servers use peer addresses and trusted proxy settings.
Bạn luôn dùng address để tránh giả mạo. Mọi khách sau relay sẽ chung một khóa.|You always use address for safety. All clients behind relay share a key.
Bạn tin header vì tên chuẩn. Bất kỳ máy nào cũng có thể gửi nó.|You trust the standard header name. Any client can send it.`)
]);
