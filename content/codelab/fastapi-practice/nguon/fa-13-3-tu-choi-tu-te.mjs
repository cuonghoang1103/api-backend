import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const room = `@app.get("/room")
def room(active: int, limit: int):
    return {"free": max(limit - active, 0), "accept": active < limit}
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
  read("Hạn nhận việc|Admission limit", room, [number("/room?active=2&limit=3",{free:1,accept:true}),number("/room?active=3&limit=3",{free:0,accept:false}),number("/room?active=4&limit=3",{free:0,accept:false})], `
Nhân viên trực đài phát thanh nhận yêu cầu chuyển băng ghi âm sang tệp số. Đài chỉ đủ máy để xử lý ba cuộn cùng lúc, nhưng lúc giảm giới hạn vẫn còn bốn cuộn đang chạy. Chị cần biết khi nào có thể nhận thêm để khỏi hứa với khách rồi bắt họ đợi.|A radio station can digitize three tapes at a time. When the supervisor lowers the limit, four tapes are still running. She needs to know when she can accept another tape without making a promise she cannot keep.
Hàm \`room\` ở \`GET /room\` nhận số lượt đang chạy \`active\` và giới hạn \`limit\`. Trường \`free\` đếm chỗ còn trống, còn \`accept\` cho biết có thể nhận thêm một lượt hay không.|The \`room\` handler reads \`active\` and \`limit\` at \`GET /room\`. Its response shows the open slots in \`free\` and whether another tape can start in \`accept\`.
Hãy tính hiệu trước khi đọc lời gọi \`max\`, rồi kiểm điều kiện nhận thêm. Mỗi kết quả gồm cả hai trường trong JSON.|Calculate the difference before applying \`max\`. Then check the admission condition and record both fields.
Đã có ba lượt chạy thì còn chỗ cho cuộn thứ tư không?|Can a fourth tape start when three are already running?
Khi hiệu âm, \`max\` chọn hiệu đó hay số 0?|What does \`max\` choose when the difference is negative?
Hai lượt đang chạy thì hiệu là 1, nên \`free\` bằng 1 và \`accept\` là \`true\`. Đến lượt thứ hai, ba máy đều bận nên hàm trả 0 chỗ và \`false\`. Với bốn lượt, hiệu là âm 1 nhưng \`max\` giữ số 0 và điều kiện nhận thêm vẫn sai.|At two active jobs there is one free slot and \`accept\` is \`true\`. At three jobs the station has no room, so the second call gives zero and \`false\`. At four jobs the difference is negative, but \`max\` keeps the free count at zero and the station still refuses another job.
Dấu nhỏ hơn hoặc bằng có vẻ hợp lý vì ba lượt vẫn nằm trong giới hạn. Nhưng câu hỏi là có thể nhận thêm hay không. Nếu nhận ở đúng mức ba, nhân viên sẽ hứa chạy cuộn thứ tư khi cả ba máy đều bận.|Three jobs are within the limit, so a comparison that includes equality can look right. The question is whether one more job fits. Accepting at three promises a fourth machine the station does not have.
Đây chỉ là ảnh chụp số lượt đang chạy. Nếu hai nhân viên cùng nhận cuộn cuối, hệ thống thật phải giữ chỗ ngay lúc kiểm để hai người không cùng thấy một chỗ trống.|This endpoint reports a snapshot. A real station would reserve the last slot as part of the check so two clerks could not both offer it.
Bạn trả âm 1 vì muốn báo vượt mức. \`free\` chỉ đếm chỗ trống và không âm.|You return minus one to show overload. The free count never goes below zero.
Bạn chọn \`true\` ở mức ba vì chưa vượt giới hạn. Thêm một lượt lúc đó sẽ vượt mức.|You choose \`true\` at three because the limit has not been exceeded. The next tape would exceed it.`),
  exercise("Hẹn quay lại|Retry later", door, [post("/admit?active=1&limit=2",{accepted:true}),error("POST /admit?active=2&limit=2",503,"busy"),["client.post('/admit?active=5&limit=2').headers.get('Retry-After')","3"]], [["active >= limit","active > limit"],["503","429"],["active >= limit","limit <= active"]], `
Tú vận hành dịch vụ đóng dấu thời gian cho bản ghi âm. Khi hai máy xử lý đều bận, ứng dụng của khách cứ gửi lại ngay và làm hàng chờ càng dài. Tú muốn báo rõ rằng dịch vụ đang bận và khách nên đợi ba giây trước khi thử lại.|Tu runs a service that adds timestamps to recordings. When both processors are busy, the client sends the same request again immediately. Tu wants the service to tell clients when to retry so those attempts stop piling up.
Mã đã nhập \`JSONResponse\` để bạn tự đặt mã trạng thái và header, tức thông tin kèm theo câu trả lời. Hai tham số \`active\` và \`limit\` lần lượt cho biết số lượt đang chạy và sức chứa của dịch vụ.|The starter imports \`JSONResponse\` so you can set the status and response headers. The query supplies the current job count in \`active\` and the service limit in \`limit\`.
Viết \`admit\` cho \`POST /admit\`, nhận \`active\` và \`limit\` là số nguyên không âm trên URL.~Nếu \`active\` nhỏ hơn \`limit\`, trả 200 với \`{"accepted": true}\`.~Nếu đã đầy hoặc vượt mức, trả 503 với \`{"detail": "busy"}\` và header \`Retry-After\` có giá trị \`"3"\`, tính bằng giây.|Write \`admit\` for \`POST /admit\` with nonnegative integer query parameters \`active\` and \`limit\`.~When the count is below the limit, return 200 with \`{"accepted": true}\`.~At or above the limit, return 503 with \`{"detail": "busy"}\` and a \`Retry-After\` header of \`"3"\` seconds.
Điều gì xảy ra nếu sức chứa bằng 0 và chưa có lượt nào chạy?|What should happen when the limit is zero and no jobs are running?
Làm sao đặt cả nội dung, mã trạng thái và header trên cùng một \`JSONResponse\`?|Which arguments to \`JSONResponse\` set the body, status and headers?
Khi một trong hai máy đang bận, hàm đi qua điều kiện từ chối và trả 200. Khi cả hai máy đều bận, \`JSONResponse\` gửi câu 503 kèm \`Retry-After\`. Ứng dụng của khách đọc số giây từ header để hẹn lần thử tiếp theo.|With one busy processor out of two, the rejection condition is false and FastAPI sends 200. At two jobs the handler builds a 503 response with \`Retry-After\`. The client can read the delay from that header and schedule its next attempt.
Bạn có thể chọn 429 vì thấy khách gửi quá nhiều yêu cầu. Ở đây cả dịch vụ đã hết chỗ, kể cả khách mới gửi lần đầu cũng phải đợi. Nếu chỉ báo lỗi theo hạn mức của từng khách, nhóm vận hành dễ tìm nhầm nguyên nhân.|Repeated requests might suggest a 429 response. Here the service is full even for a first-time caller. Reporting a client quota problem would send the support team looking in the wrong place.
Trong hệ thống thật, máy chủ phải đo tải và nhận việc dựa trên số chỗ của chính nó. Ở đây hai số trên URL chỉ giúp bạn thử các tình huống, còn ứng dụng của khách vẫn phải chủ động đọc header và chờ.|The query parameters let you simulate load. A production service would check its own capacity, and the client would still need to honor the delay.
Bạn dùng \`>\` vì chỉ muốn chặn khi vượt mức. Ngay lúc bằng nhau đã hết chỗ cho lượt mới.|You use \`>\` to block overload. At equality there is already no room for another job.
Bạn ghi số giây trong JSON vì khách đọc được nội dung. Ứng dụng của Tú tìm thời gian đợi trong header \`Retry-After\`.|You include the delay in the JSON body. Tu's client looks for the \`Retry-After\` header.`),
  fix("Cùng giờ quay lại|Retry crowd", clock, [get("/retry?slot=0",{delay:3}),get("/retry?slot=1",{delay:4}),get("/retry?slot=5",{delay:5})], [["3 + slot % 3","3"],["slot % 3","slot"],["3 + slot % 3","slot % 3 + 3"]], `
Các máy quét ở hội chợ cùng mất kết nối trong vài giây. Khi mạng trở lại, tất cả đều thử gửi sau đúng ba giây và lại làm nghẽn máy chủ. Phương muốn chia các máy thành ba nhóm để chúng quay lại cách nhau một giây.|A brief outage interrupts every scanner at a fair. They all retry three seconds later and overload the service again. Phuong wants to spread those retries across three seconds.
Hàm \`retry\` nhận số thứ tự máy qua \`slot\`. Mã cũ trả \`delay\` bằng 3 cho mọi máy, dù mỗi máy có một số thứ tự riêng.|The handler \`retry\` receives a scanner number in \`slot\`. It currently returns the same three-second delay for every scanner.
Sửa \`GET /retry\` để nhận \`slot\` là số nguyên không âm trên URL.~Trả 200 với JSON có \`delay\` bằng 3 giây cộng số dư khi chia \`slot\` cho 3. Các máy số 0, 1 và 2 lần lượt đợi 3, 4 và 5 giây.|Fix \`GET /retry\` to accept a nonnegative integer query parameter \`slot\`.~Return 200 with \`delay\` set to three seconds plus the remainder of dividing \`slot\` by three. Scanners 0, 1 and 2 should wait 3, 4 and 5 seconds.
Máy số 3 nên quay lại cùng nhóm với máy nào?|Which group should scanner 3 join?
Phép chia lấy dư cho 3 có thể cho những giá trị nào?|What are the possible remainders after division by three?
Khi máy số 5 gọi, phép chia cho 3 cho số dư 2. Hàm cộng 2 vào thời gian chờ tối thiểu rồi trả \`{"delay": 5}\`. Máy số 0 và số 1 lần lượt nhận 3 và 4 giây nên ba máy không còn quay lại cùng lúc.|Scanner 5 leaves a remainder of two when divided by three. The handler adds that to the minimum wait and returns \`{"delay": 5}\`. Scanners 0 and 1 get three and four seconds, spreading the three attempts out.
Một mốc chung dễ ghi trong cấu hình, và khi thử với một máy thì vẫn chạy ổn. Lúc mất mạng cả hội chợ, chính mốc đó khiến các máy tạo ra đợt tải thứ hai ngay khi dịch vụ vừa hồi phục.|A fixed delay works well in a test with one scanner. After a site-wide outage it sends the entire crowd back just as the service recovers.
Cách chia nhóm này chỉ hiệu quả khi số máy phân bố đều. Với nhiều máy khách tự do kết nối, nhóm thường thêm một khoảng chờ ngẫu nhiên và tăng thời gian đợi sau mỗi lần thất bại.|This scheme relies on a good spread of scanner numbers. For independent clients, teams often add a random delay and increase the wait after repeated failures.
Bạn cộng thẳng \`slot\` vì muốn mỗi máy có một giờ riêng. Máy số 100 sẽ phải đợi 103 giây, vượt xa khoảng đã hẹn.|You add the scanner number directly to give each device its own time. Scanner 100 then waits 103 seconds.
Bạn chỉ trả số dư vì nó chia được ba nhóm. Nhóm đầu sẽ thử lại ngay khi cần đợi ít nhất ba giây.|You return only the remainder to split the groups. The first group would retry immediately instead of waiting at least three seconds.`)
]);
