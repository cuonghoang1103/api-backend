import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const room = `@app.get("/room")
def room(active: int, limit: int):
    return active < limit
`;
const door = `from fastapi.responses import JSONResponse

@app.post("/admit")
def admit(active: int, limit: int):
    if active >= limit:
        return JSONResponse({"detail": "busy"}, status_code=503, headers={"Retry-After": "3"})
    return {"accepted": True}
`;
const clock = `@app.get("/retry")
def retry(slot: int):
    return {"delay": 3 + slot % 3}
`;
export default lesson("fa-13-3-tu-choi-tu-te", "13.3 — Ceilings, and refusing politely", [
  read("Hạn nhận việc|Admission limit", room, [number("/room?active=2&limit=3",true),number("/room?active=3&limit=3",false),number("/room?active=4&limit=3",false)], `
Quỳnh mở dịch vụ in tranh khổ lớn. Mỗi máy chỉ chịu được ba lượt. Cô cần biết khi nào cổng ngừng nhận.|Quynh runs large-format printing. Each machine handles three jobs. She checks when admission stops.
active là số việc đang chạy và limit là mức tối đa.|active counts running jobs and limit is the maximum.
Theo điều kiện \`GET /room\` rồi ghi ba giá trị boolean.|Trace \`GET /room\` and record three booleans.
Có chỗ khi đã bằng trần không?|Is there room at the limit?
Hãy xem điều kiện còn đúng khi hai số bằng nhau không.|Check the strict comparison.
Hai việc còn chỗ nên trả \`true\`. Ba việc vừa đầy nên trả \`false\`. Bốn việc cũng nhận \`false\`.|Two jobs leave room and give \`true\`. Three fill the limit and give \`false\`. Four also give \`false\`.
Cho nhận khi bằng trần nghe hợp lý. Nhưng lượt mới sẽ vượt sức máy in.|Allowing equality seems reasonable. The next job exceeds capacity.
Cờ giả chỉ phản ánh một thời điểm. Máy thật cần giữ chỗ trước khi nhận việc và giải phóng khi xong.|The flag models one instant. A real service must reserve a slot and release it afterward.
Bạn chọn \`true\` tại 3 vì máy chạy được ba lượt. Lượt mới là lượt thứ tư.|You choose \`true\` at 3 because three can run. A new job would be fourth.
Bạn ghi số chỗ vì đang tính sức chứa. Hàm trả boolean.|You count slots. The function returns a boolean.`),
  exercise("Hẹn quay lại|Retry later", door, [post("/admit?active=1&limit=2",{accepted:true}),error("POST /admit?active=2&limit=2",503,"busy"),["client.post('/admit?active=5&limit=2').headers.get('Retry-After')","3"]], [["active >= limit","active > limit"],["503","429"],["active >= limit","limit <= active"]], `
Tấn vận hành máy dựng mô hình gỗ. Hàng đợi dài khiến khách rời trước khi có kết quả. Anh muốn từ chối ngay lúc máy đầy.|Tan runs a wood model renderer. Long waits cause customers to leave. He wants immediate rejection at capacity.
active và limit mô phỏng lượng việc và sức chứa.|active and limit simulate load and capacity.
Viết \`POST /admit\` nhận active và limit nguyên không âm.~Nếu active nhỏ hơn limit, trả 200 với \`{"accepted": true}\`.~Nếu đầy, trả 503 với \`{"detail": "busy"}\` và \`Retry-After\` bằng 3 giây.|Write \`POST /admit\` \`with\` nonnegative integers active and limit.~Below capacity return 200 \`with\` \`{"accepted": true}\`.~At capacity return 503 \`with\` \`{"detail": "busy"}\` and \`Retry-After\` of 3 seconds.
Khách cần chờ bao lâu?|How long should the client wait?
Dùng phản hồi có cả mã và header.|Use a response with status and headers.
Khi hai việc chiếm hai chỗ, hàm trả 503 ngay. Header cho máy khách biết nên chờ ba giây.|At two jobs for two slots the handler returns 503. The header advises waiting three seconds.
Xếp mọi lượt vào hàng nghe công bằng. Nhiều khách sẽ rời trước khi máy bắt đầu.|Queuing every call seems fair. Many customers leave before work starts.
Mức tải ở đây là giả. Cổng thật cần đặt trần trước nguồn lực hẹp và giải phóng chỗ khi khách rời.|Load is simulated. Real gates limit work before the bottleneck and release slots on departure.
Bạn trả 429 vì có giới hạn. Đây là máy quá tải nên dùng 503.|You use 429 for a limit. This service uses 503 for overload.
Bạn ghi 3 trong \`JSON\` vì dễ thấy. Máy đọc \`Retry-After\`.|You put 3 in \`JSON\`. The client reads \`Retry-After\`.`),
  fix("Cùng giờ quay lại|Retry crowd", clock, [get("/retry?slot=0",{delay:3}),get("/retry?slot=1",{delay:4}),get("/retry?slot=5",{delay:5})], [["3 + slot % 3","3"],["slot % 3","slot"],["3 + slot % 3","slot % 3 + 3"]], `
Hiền quản lý máy nhận đề nghị mượn hội trường. Tất cả máy khách cùng quay lại sau ba giây. Cổng lại quá tải đúng lúc vừa hồi phục.|Hien runs hall requests. All clients retry after three seconds. The service overloads again as it recovers.
slot là số thứ tự máy khách. retry đang trả 3 cố định.|slot is a client sequence number. retry always returns 3.
Sửa \`GET /retry\` nhận slot nguyên không âm.~Trả 200 với delay bằng 3 cộng phần dư khi chia slot cho 3.|Fix \`GET /retry\` for nonnegative integer slot.~Return 200 \`with\` delay equal to 3 plus the remainder of slot divided by 3.
Phần dư có thể bằng mấy?|Which remainders are possible?
Hãy thử slot bằng 5.|Try slot 5.
Số 5 chia 3 dư 2. Hàm cộng 3 nên máy đó đợi 5 giây.|Five leaves remainder two. Adding three gives a five-second delay.
Hẹn cùng một mốc dễ thông báo. Các máy sẽ cùng quay lại và làm nghẽn cổng.|One deadline is easy to announce. Clients return together and overload the gate.
Bài chia máy thành ba nhóm cố định. Máy thật có thể thêm độ lệch ngẫu nhiên và giới hạn lượt thử.|This uses three fixed groups. Real clients can add random jitter and cap retries.
Bạn cộng cả slot vì muốn tách máy. Máy cuối có thể chờ quá lâu.|You add the full slot to spread clients. Late slots wait too long.
Bạn chỉ lấy phần dư vì cần ba nhóm. Một nhóm sẽ thử ngay.|You use only the remainder. One group retries immediately.`)
]);
