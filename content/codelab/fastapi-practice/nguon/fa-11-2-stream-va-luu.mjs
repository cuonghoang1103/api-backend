import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const timing = `@app.get("/flush")
def flush(seconds: int):
    return [tick for tick in range(1, seconds + 1) if tick % 3 == 0]
`;
const save = `log = []
saved = {}

@app.post("/finish/{key}")
def finish(key: str, text: str):
    saved[key] = text
    log.append("save")
    log.append("done")
    return {"done": True}
`;
const end = `active = {"A", "B"}

@app.post("/stop/{owner}")
def stop(owner: str):
    if owner not in active:
        raise HTTPException(404, "missing")
    active.remove(owner)
    return {"stopped": True}
`;
const live = `from fastapi.responses import StreamingResponse
import asyncio

saved = {}
log = []

async def words():
    for word in ("sun", "rise", "now"):
        await asyncio.sleep(1)
        yield word

async def relay(key):
    parts = []
    try:
        async for word in words():
            parts.append(word)
            if len(parts) % 2 == 0:
                saved[key] = " ".join(parts)
                log.append("checkpoint")
            yield word
        saved[key] = " ".join(parts)
        log.append("save")
        yield "done"
    finally:
        if key not in saved or saved[key] != " ".join(parts):
            saved[key] = " ".join(parts)
            log.append("partial")
        log.append("close")

@app.get("/reply/{key}")
def stream(key: str):
    return StreamingResponse(relay(key))
`;
const short = 'client.pieces("GET", "/reply/a", leave_after=1)';
const complete = 'client.get("/reply/a")';

export default lesson("fa-11-2-stream-va-luu", "11.2 — Streaming the AI reply while saving it", [
  read("Nhịp lưu|Save interval", timing, [number("/flush?seconds=2",[]),number("/flush?seconds=3",[3]),number("/flush?seconds=8",[3,6])], `
Linh ghi lời dẫn cho hướng dẫn viên. Mỗi chữ mới từng làm máy mở một giao dịch, khiến kho quá tải trong lúc cả đoàn dùng thử. Cô muốn xem lịch ghi nếu máy chỉ lưu định kỳ ba giây một lần.|A guide service used to write every word to storage. When a tour group tried it together, the database slowed down. Linh checks which writes remain on a three-second schedule.
\`flush\` xét từng giây từ 1 đến \`seconds\`. Hàm chỉ tính mốc định kỳ trong lúc phát, chưa tính lần lưu cuối.|The route examines whole seconds from one through \`seconds\`. It lists periodic saves during playback, excluding the final write.
Theo vòng lặp và điều kiện chia hết. Ghi danh sách các mốc lưu cho mỗi lượt \`GET /flush\`.|Trace the loop and the divisibility condition. Record the list of save times for each call.
Giây thứ ba có thuộc khoảng đang xét không?|Does the range include the final second?
Hãy liệt kê các bội số dương của ba đến hết giây 8.|List the positive multiples of three through second eight.
Lượt hai giây chưa tới mốc nên trả \`[]\`. Lượt ba giây có \`[3]\` vì vòng lặp tính cả giây cuối. Đến giây 8, hai mốc đã qua là \`[3, 6]\`.|Two seconds yield no checkpoint. Three seconds include the endpoint, giving \`[3]\`. By second eight the schedule has reached \`[3, 6]\`.
Làm tròn lên có vẻ hợp lý vì vẫn còn nội dung chưa lưu. Nhưng Linh sẽ tính cả lượt ở giây 9 khi máy mới chạy được tám giây.|Rounding up accounts for unsaved text. It would also count a ninth-second write before that time arrives.
Lịch giả không tính lần lưu khi nguồn đóng. Dịch vụ thật cần ghi phần còn lại lúc hoàn tất hoặc ngắt để khách có thể đọc lại.|The simulated schedule excludes shutdown. A live service needs a final write on completion or disconnect so the visitor can resume.
Bạn tính cả giây 0 vì chia hết cho ba. Vòng lặp bắt đầu từ 1.|You include zero because it is divisible by three. The loop starts at one.
Bạn ghi số lượt thay vì mốc vì đang đo tải. Hàm trả từng thời điểm.|You count the writes for capacity planning. The function returns their times.`),
  exercise("Lưu rồi báo|Save before confirmation", save, [post("/finish/a?text=hi",{done:true}),["[saved,log]",[{a:"hi"},["save","done"]],"client.post('/finish/a?text=hi')"],["saved",{"b":"hello"},"client.post('/finish/b?text=hello')"]], [["log.append(\"save\")\n    log.append(\"done\")","log.append(\"done\")\n    log.append(\"save\")"],["saved[key] = text","saved[str(key).upper()] = text"],["saved[key] = text","saved.update({key: text})"]], `
Tuấn lưu câu trả lời cho dịch vụ tư vấn cây trồng. Khách vừa thấy thông báo hoàn thành đã tải lại trang, nhưng nội dung chưa kịp vào kho. Tuấn muốn lần đọc sau luôn thấy câu trả lời vừa được xác nhận.|A customer reloads the plant advice page as soon as the answer finishes. The saved copy is still missing. Tuan needs a clear order for storing the text and announcing completion.
\`saved\` mô phỏng kho theo mã câu trả lời. \`log\` ghi thứ tự hai bước lưu và báo xong. Cả hai bắt đầu trống.|The dictionary \`saved\` represents storage by reply ID. The list \`log\` tracks writes and completion notices. Both start empty.
Viết \`POST /finish/{key}\` nhận mã chuỗi và query \`text\` kiểu chuỗi.~Ghi nội dung vào \`saved[key]\` rồi thêm \`save\` và \`done\` theo thứ tự vào \`log\`.~Sau hai bước, trả 200 với \`{"done": true}\`.|Implement \`POST /finish/{key}\` for a string key and query text.~Store the text in \`saved[key]\` and append \`save\` then \`done\` to \`log\`.~Return 200 with \`{"done": true}\` after both steps.
Khách có thể tải lại ngay sau tín hiệu nào?|Which signal tells the client it can reload?
Hãy tách thao tác ghi nội dung khỏi dòng ghi nhật ký.|Distinguish the actual write from the log entry.
Với mã \`a\` và nội dung \`hi\`, hàm ghi vào kho trước. Nó đánh dấu \`save\` rồi \`done\` và trả xác nhận. Lúc này khách có thể đọc lại \`hi\` từ bản lưu.|For key \`a\` the handler stores \`hi\` first. It records the save and then completion before returning success. The saved text is already available for a reload.
Báo xong trước giúp màn hình phản hồi nhanh. Nếu kho ghi chậm hoặc hỏng, khách sẽ thấy lời xác nhận cho một câu trả lời chưa có trong lịch sử.|Early confirmation makes the interface feel quick. Slow or failed storage would leave the visitor with a confirmation and no history entry.
Kho giả cập nhật ngay. Với cơ sở dữ liệu, nhóm cần đợi \`commit\` thành công rồi trả kết nối trước khi gửi sự kiện hoàn tất.|The mock store updates instantly. A real service should wait for a successful commit and release the connection before sending completion.
Bạn chỉ ghi \`log\` vì đã có dấu lưu. Màn hình lịch sử đọc \`saved\`.|You log a save without storing the text. History reads the store.
Bạn dùng khóa cố định vì chỉ thử \`a\`. Phiên khác sẽ ghi đè câu trước.|You hard-code the first key. A later session overwrites it.`),
  fix("Nút dừng|Stop button", end, [post("/stop/A",{stopped:true}),error("POST /stop/A",404,"missing","client.post('/stop/A')"),post("/stop/B",{stopped:true},"client.post('/stop/A')")], [["active.remove(owner)","active.discard(owner.lower())"],["active.remove(owner)","active.clear()"],["active.remove(owner)","active.discard(owner)"]], `
Đan quản lý hai phiên hỏi đáp trên máy chung. Khách A bấm dừng nhưng trợ lý vẫn tiếp tục tạo chữ và tính phí. Khi tra sổ, Đan thấy mã A vẫn nằm trong danh sách đang chạy.|A visitor presses Stop, but the assistant keeps generating text and charging for it. Dan checks the active sessions and finds A still listed. The other visitor's session should continue.
\`active\` chứa \`A\` và \`B\`. Hàm \`stop\` kiểm tên đúng nhưng đổi sang chữ thường khi xóa, nên \`discard\` không tìm thấy mã.|The active set holds uppercase \`A\` and \`B\`. The handler checks the original name but tries to discard a lowercase version.
Sửa \`POST /stop/{owner}\` nhận mã chuỗi. Xóa đúng mã đang hoạt động và trả 200 với \`{"stopped": true}\`.~Nếu mã vắng hoặc đã dừng, trả 404 với \`{"detail": "missing"}\`. Giữ các phiên khác.|Fix \`POST /stop/{owner}\` for a string ID. Remove just that active ID and return 200 with \`{"stopped": true}\`.~Return 404 with \`{"detail": "missing"}\` for absent or stopped sessions. Leave other sessions intact.
Tên được kiểm và tên được xóa có giống nhau không?|Does the deletion use the same name as the check?
Hãy so chữ hoa trong tập với giá trị sau \`lower()\`.|Compare the stored case with the result of \`lower()\`.
Hàm kiểm \`owner\` trong tập \`active\`. Khi tìm thấy \`A\`, nó xóa chính chuỗi đó rồi mới xác nhận đã dừng. Lần bấm lại không còn thấy A nên trả 404. Phiên B vẫn nằm trong tập và có thể dừng riêng.|The handler finds \`A\` and removes that exact string. A repeated stop gets 404. B remains active and can be stopped separately.
Đổi hết tên sang chữ thường giúp những người nhập khác nhau vẫn tìm được cùng một tên. Ở đây mã phân biệt hoa thường và \`discard\` im lặng khi không tìm thấy, nên khách nhận xác nhận giả.|Lowercasing often helps normalize names. Here IDs are case-sensitive and \`discard\` silently ignores a miss, so the client gets a false confirmation.
Tập này chỉ mô phỏng trạng thái phiên. Dịch vụ thật còn phải báo tác vụ tạo chữ dừng, đóng nguồn và lưu nội dung đã phát.|The set models session state only. A real stop also needs to cancel generation, close the provider stream and save the partial answer.
Bạn xóa cả tập để chắc A đã dừng. B cũng mất phiên.|You clear the entire set to stop A. B loses the session too.
Bạn trả 200 khi mã vắng vì người dùng bấm lại. Hợp đồng yêu cầu 404.|You accept a repeated click. The contract requires 404 for a missing ID.`)
, 
  exercise("Bản ghi lời dẫn|Narration record", live, [
    ["[text for _, text in client.pieces('GET','/reply/a')]", ["sun","rise","now","done"]],
    ["[saved,log]", [{a:"sun rise now"},["checkpoint","save","close"]], complete],
    ["[saved,log]", [{a:"sun"},["partial","close"]], short],
    ["[saved,log]", [{a:"sun rise"},["checkpoint","close"]], short.replace("=1","=2")],
    ["saved", {b:"sun rise now"},complete.replace("/a","/b")],
  ], [
    ['if len(parts) % 2 == 0:', 'if True:'],
    ['log.append("partial")', 'log.append("complete")'],
    ['len(parts) % 2 == 0', 'not len(parts) % 2'],
  ], `
Mai làm trợ lý thuyết minh cho triển lãm ánh sáng. Khách thường rời màn hình giữa câu rồi mở lại trên máy khác. Nếu nguồn chỉ lưu khi đã đọc xong, họ sẽ mất phần lời dẫn vừa nghe.|Visitors to a light show switch screens halfway through a spoken guide. Mai finds that unfinished replies disappear from history. She wants to keep what was already sent without writing every word separately.
\`words\` phát ba chữ \`sun\`, \`rise\`, \`now\` cách nhau một giây. \`saved\` lưu theo mã và \`log\` ghi từng lần lưu. Mỗi lượt thử dùng mã mới.|The generator \`words\` yields three words one second apart. The dictionary \`saved\` holds replies by key and \`log\` records writes. Each trial uses a fresh key.
Viết \`GET /reply/{key}\` trả 200 và phát từng chữ riêng, rồi phát \`done\` khi hoàn tất.~Sau mỗi hai chữ, lưu toàn bộ phần đã nhận vào \`saved[key]\`, nối bằng dấu cách, rồi ghi \`checkpoint\` vào \`log\`.~Lưu câu đầy đủ và ghi \`save\` trước khi báo xong. Nếu ngắt sớm, chỉ lưu lại khi nội dung đã nhận khác bản trong kho. Khi đó ghi \`partial\` vào \`log\`.~Ghi \`close\` đúng một lần khi kết thúc.|Implement \`GET /reply/{key}\` returning 200 and streaming each word separately, followed by \`done\` on completion.~Every two words save the accumulated text with spaces in \`saved[key]\` and log \`checkpoint\`.~Save the complete text and log \`save\` before completion. On early exit write and log \`partial\` only if the stored text is behind.~Log \`close\` once on exit.
Khách rời sau hai chữ thì bản lưu đã có gì?|What is already stored if the visitor leaves after two words?
Hãy so nội dung hiện tại với bản lưu trong \`finally\`.|Compare the accumulated text to storage in \`finally\`.
Sau hai chữ, hàm \`relay\` lưu \`sun rise\` rồi phát chữ thứ hai. Khi nguồn kết thúc, hàm lưu cả câu trước tín hiệu \`done\`. Nếu khách rời sau chữ đầu, \`finally\` lưu \`sun\` và ghi dấu đóng. Rời sau chữ thứ hai thì không cần ghi lại.|The relay saves \`sun rise\` before sending the second word. At completion it writes the full sentence before \`done\`. Leaving after the first word triggers a partial save in cleanup. Leaving after the second needs no duplicate write.
Chỉ lưu cuối câu giúp giảm số lần ghi. Nhưng nếu kết nối đứt ở chữ đầu, Mai sẽ không tìm thấy phần đã phát và khách phải nghe lại từ đầu.|One final write minimizes storage traffic. A disconnection after the first word then leaves no history, forcing a visitor to start over.
Bài dùng hai chữ làm mốc dễ quan sát. Với mô hình thật, nhóm có thể lưu theo thời gian và trả kết nối cơ sở dữ liệu trước khi chờ mẩu tiếp theo.|Two words make checkpoints easy to observe here. A real service can save on a timer and release its database connection before waiting for more output.
Bạn luôn ghi \`partial\` để chắc không mất chữ. Bản vừa lưu sẽ bị ghi trùng.|You always write a partial copy. That duplicates a fresh checkpoint.
Bạn phát \`done\` trước để khách thấy nhanh. Lượt tải lại có thể tới trước lần lưu.|You send completion first. A reload can beat the write.`, {
    sample: "GET /reply/a",
    tryIt: "Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi gọi GET /reply/a để thấy 200 với sunrisenowdone.|Save main.py, run fastapi dev, open /docs and try GET /reply/a for 200 with sunrisenowdone.",
  })
]);
