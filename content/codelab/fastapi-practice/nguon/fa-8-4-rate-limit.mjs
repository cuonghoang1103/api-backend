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
    window = second // 10
    return {"window": window, "reset_in": (window + 1) * 10 - second}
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
  read("Mép giờ|Window edge", readCode, [number("/slot?second=8",{window:0,reset_in:2}),number("/slot?second=9",{window:0,reset_in:1}),number("/slot?second=10",{window:1,reset_in:10})], `
Bảo đặt máy quét ở vườn trái cây. Mỗi khách chỉ được quét hai lần trong một khoảng mười giây. Một khách vừa hết lượt ở giây thứ 9 mà sang giây thứ 10 đã quét được tiếp. Bảo cần giải thích cho nhân viên vì sao máy chỉ bắt khách đợi một giây.|Bao's orchard scanner allows two scans per ten-second window. A visitor uses the last scan at second nine and can scan again at second ten. Bao wants to explain the one-second wait to the staff.
\`slot\` nhận \`second\` tính từ lúc mở cửa. Máy chia thời gian thành từng khoảng 10 giây, bắt đầu từ giây 0. Trường \`reset_in\` cho biết còn bao nhiêu giây đến khoảng tiếp theo.|The route takes elapsed seconds in \`second\`. Each ten-second window starts at a multiple of ten. The field \`reset_in\` counts down to the next boundary.
Với từng lượt \`GET /slot\`, tính số thứ tự \`window\` trước, rồi tính số giây đến mốc tiếp theo. Ghi cả hai trường trong JSON.|For each \`GET /slot\` call, calculate \`window\` first. Then work out the seconds to the next boundary and record both fields.
Ô đầu bao gồm những giây nào?|Which seconds belong to the first window?
Phép \`//\` giữ phần nguyên hay phần dư?|Does \`//\` keep the quotient or remainder?
Ở giây 8 và 9, phép chia nguyên cho 10 đều cho số thứ tự 0. Mốc tiếp theo là giây 10, nên hai lượt còn phải đợi lần lượt 2 và 1 giây. Khi đồng hồ sang giây 10, máy chuyển sang khoảng 1 và tính thời gian đến giây 20, tức còn 10 giây.|Integer division puts seconds eight and nine in window zero. The next boundary is ten, so the two waits are two seconds and one second. At ten the window changes to one and the next reset is at twenty, a full ten seconds away.
Nếu làm tròn tới số gần nhất, máy sẽ đổi ô ngay giữa khoảng đầu. Bảo sẽ thấy khách được quét thêm khi lẽ ra còn phải đợi.|Rounding to the nearest number would change windows halfway through. Visitors could scan again while the first window should still apply.
Khách có thể quét hai lần ở giây 9 rồi thêm hai lần ở giây 10. Nếu muốn tránh bốn lượt dồn vào hai giây, đội của Bảo có thể cấp lại từng lượt sau mỗi năm giây.|Fixed windows still allow four scans around a boundary. A token bucket can refill gradually when the scanner needs smoother traffic.
Bạn đánh số từ 1 vì đây là ô đầu. Phép chia cho kết quả 0 ở giây đầu tiên.|You start at 1 for the first slot. The quotient is zero at startup.
Bạn nghĩ đến đúng giây 10 thì \`reset_in\` bằng 0. Lúc đó máy đã sang khoảng mới nên còn 10 giây đến lần mở lượt tiếp theo.|You expect zero seconds left at ten. The new window has already begun, so the next reset is ten seconds away.`),
  exercise("Máy quét thẻ|Card scanner", base, calls, [["count >= 2","count > 2"],["key = (user, window)","key = window"],["1 - count","2 - hits[key]"]], `
Trang phụ trách máy quét thẻ tại khu trò chơi. Một máy gửi lại liên tục khiến cả hàng phải đợi. Trang muốn giới hạn từng khách và báo chính xác lúc nào họ được thử lại.|An arcade terminal keeps retrying a scan, delaying everyone in line. Trang wants to limit each cardholder separately. The terminal also needs to know when a retry can succeed.
\`hits\` là từ điển rỗng để đếm lượt. Query \`second\` giả lập số giây đã trôi qua, còn \`user\` là mã người quét.|The dictionary \`hits\` starts empty. The query value \`second\` represents elapsed seconds and \`user\` identifies the cardholder.
Viết \`POST /scan/{user}\` nhận mã chuỗi và \`second\` nguyên không âm.~Mỗi người được quét hai lần trong từng khoảng 10 giây, bắt đầu từ giây 0. Trả 200 với \`{"left": 1}\` rồi \`{"left": 0}\`.~Từ lượt ba trong cùng ô, trả 429 với \`{"detail": "wait"}\` và header \`Retry-After\` bằng số giây còn lại đến ô mới.|Implement \`POST /scan/{user}\` with a string ID and nonnegative integer \`second\`.~Allow two scans per person in each ten-second window starting at zero. Return 200 with \`{"left": 1}\` then \`{"left": 0}\`.~Reject further scans in the window with 429 and \`{"detail": "wait"}\`. Set \`Retry-After\` to the seconds until the next window.
Hai lượt ở giây 8 và 9 có chung khóa nào?|Which key should seconds 8 and 9 share?
Hãy tính số giây còn lại từ phần dư của phép chia cho 10.|Use the remainder after dividing by ten to find the next boundary.
Ở giây 8 và 9, phép chia nguyên cho 10 đều cho 0 nên hai lượt đầu của A dùng chung khóa \`("A", 0)\`. Lượt thứ ba ở giây 9 đọc được số 2 từ \`hits\`. Hàm trả 429 và đặt \`Retry-After\` bằng 1 vì còn một giây đến mốc 10. Sang giây 10, khóa mới chưa có lượt nào nên A được quét tiếp.|At second 9 the third scan finds two hits for A in window zero. The handler returns 429 and a one-second delay. At second 10 a new key allows another scan.
Dùng mỗi số ô làm khóa giúp bảng nhỏ hơn. Nhưng khi A dùng hết hai lượt, B cũng bị chặn dù chưa quét lần nào.|A single counter per window saves space. Once A uses both scans, B would be refused without having scanned at all.
Mỗi worker có bộ nhớ riêng nên ba tiến trình có thể cho A sáu lượt. Nếu dùng Redis, nhóm cần kiểm hạn mức và tăng bộ đếm trong cùng một thao tác để hai máy không cùng cấp lượt cuối.|Three workers with private counters could admit six scans. A shared counter must check and increment atomically.
Bạn đếm theo giây vì đó là đầu vào. Máy sẽ cho hai lượt mỗi giây.|You count by second because that is the input. That allows two scans every second.
Bạn trả 10 vì ô dài mười giây. Khách ở giây 9 chỉ cần chờ một giây.|You return ten for the window length. At second nine only one second remains.`),
  fix("Địa chỉ chuyển tiếp|Forwarded address", key, [get("/peer/red",{key:"red"}),forwarded("red"),forwarded("relay"),get("/peer/relay",{key:"relay"})], [["address == \"relay\" and ",""],["and x_forwarded_for","and False"],["if address == \"relay\" and x_forwarded_for:","if x_forwarded_for and address == \"relay\":"]], `
Thịnh tính lượt quét theo máy gửi. Một máy khai địa chỉ của khách bên cạnh và quầy cộng nhầm lượt cho người đó. Anh cần phân biệt lời khai của máy khách với thông tin do cổng chuyển tiếp cung cấp.|Thinh tracks scans by terminal. A terminal supplied another visitor's address and the desk charged that visitor's quota. Thinh needs to know which forwarded information to trust.
\`address\` giả lập bên nối trực tiếp. Chỉ \`relay\` là proxy tin cậy. Hàm \`peer\` đang nhận \`X-Forwarded-For\` từ bất kỳ máy nào.|The path value \`address\` represents the immediate peer. Only \`relay\` is trusted. The current handler accepts \`X-Forwarded-For\` from everyone.
Sửa \`GET /peer/{address}\` để trả 200 với trường \`key\` chứa địa chỉ dạng chuỗi.~Chỉ dùng header khi bên nối là \`relay\` và header có giá trị. Với \`red\`, trả \`{"key": "red"}\` dù máy khai \`blue\`.|Fix \`GET /peer/{address}\` to return 200 with the address in \`key\`.~Use a nonempty forwarded header only from \`relay\`. A direct request from \`red\` gets \`{"key": "red"}\` even if it claims \`blue\`.
Ai thực sự gửi yêu cầu tới máy chủ?|Who made the immediate connection?
Hãy xét cả nguồn gửi và giá trị header.|Check both the sender and the header value.
Khi \`red\` gửi \`blue\`, điều kiện đầu sai nên hàm giữ \`red\`. Nếu chính \`relay\` chuyển thông tin ấy, hàm dùng \`blue\`. Khi proxy không gửi header, hàm trả tên proxy.|A direct request from \`red\` fails the trust check and keeps \`red\`. The same header from \`relay\` yields \`blue\`. Without that header the proxy name remains the key.
Tin header giúp phân biệt khách phía sau cổng. Nếu tin cả máy nối trực tiếp, Thịnh có thể trừ lượt của người chưa tới quầy.|Forwarded addresses distinguish clients behind a proxy. Trusting a direct caller lets one visitor consume another's quota.
Bài dùng tên giả và một địa chỉ duy nhất. Máy thật lấy địa chỉ từ kết nối, cấu hình proxy đáng tin và xử lý chuỗi địa chỉ theo cách cổng thực sự ghi.|This exercise models one address. Real services use the connection peer and a trusted proxy list, with rules for the chain of addresses supplied by the gateway.
Bạn luôn lấy \`address\` để tránh khai sai. Khách qua cùng cổng sẽ chung hạn mức.|You always use \`address\` for safety. Everyone behind the gateway shares a limit.
Bạn tin header vì tên đã chuẩn hóa. Bất kỳ máy khách nào cũng gửi được tên đó.|You trust the standard header name. Any client can send it.`)
]);
