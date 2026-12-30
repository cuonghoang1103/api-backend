import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const timing = `@app.get("/flush")
def flush(seconds: int):
    return seconds // 3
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
  read("Nhịp lưu|Save interval", timing, [number("/flush?seconds=2",0),number("/flush?seconds=3",1),number("/flush?seconds=8",2)], `
Linh ghi lời dẫn cho hướng dẫn viên. Mỗi chữ từng tạo một lượt ghi. Cô đang thử chuyển sang lưu theo thời gian.|Linh records guide narration. Every word used to trigger a write. She is testing timed saves.
flush đếm các mốc ba giây đã qua, chưa tính lần lưu cuối.|flush counts three-second intervals, excluding the final save.
Theo phép chia của \`GET /flush\` rồi ghi số lượt lưu.|Trace division in \`GET /flush\` and record save counts.
Mốc đầu ở đâu?|When is the first save?
Phần dư có tạo thêm lượt không?|Does a remainder add a save?
Giây 2 chưa có lượt nào. Giây 3 có một lượt. Giây 8 đã qua hai mốc.|Second 2 has no save. Second 3 has one. Second 8 has passed two intervals.
Đếm cả đoạn cuối nghe hợp lý. Linh sẽ tính thừa khi nguồn vẫn đang phát.|Counting the final fragment sounds natural. Linh overcounts while the source is still live.
Bài chỉ đếm mốc. Nguồn thật cần lưu phần còn lại khi kết thúc hoặc khi ngắt.|This counts intervals only. A live source must save remaining text on completion or disconnect.
Bạn làm tròn lên vì còn chữ. Mốc kế chưa tới.|You round up for remaining text. The next interval has not arrived.
Bạn đếm từng giây vì đầu vào là giây. Mỗi chu kỳ dài ba giây.|You count each second. Each interval lasts three seconds.`),
  exercise("Lưu rồi báo|Save before confirmation", save, [post("/finish/a?text=hi",{done:true}),["[saved,log]",[{a:"hi"},["save","done"]],"client.post('/finish/a?text=hi')"],["saved",{"b":"hello"},"client.post('/finish/b?text=hello')"]], [["log.append(\"save\")\n    log.append(\"done\")","log.append(\"done\")\n    log.append(\"save\")"],["saved[key] = text","pass"],["saved[key] = text","saved.update({key: text})"]], `
Tuấn ghi câu trả lời cho dịch vụ tư vấn cây trồng. Khách thấy báo xong rồi tải lại trang. Nội dung chưa lưu khiến khách phải hỏi lần nữa.|Tuan stores advice replies. A customer reloads after seeing completion. Missing text forces another question.
saved là kho giả theo mã. log ghi thứ tự lưu và báo xong.|saved is a mock store by ID. log records saves and confirmations.
Viết \`POST /finish/{key}\` nhận mã và query text kiểu chuỗi.~Lưu text vào saved theo key rồi ghi save và done theo thứ tự vào log.~Trả 200 với \`{"done": true}\`.|Write \`POST /finish/{key}\` \`with\` a string key and query text.~Save text by key in saved, then log save and done in order.~Return 200 \`with\` \`{"done": true}\`.
Khi nào khách có thể tải lại?|When can clients reload?
Hãy ghi dữ liệu trước dấu done.|Write data before the done marker.
Hàm lưu hi dưới mã a. Nó ghi save rồi done trước khi báo thành công.|The handler stores hi under a. It logs save then done before confirming success.
Báo sớm làm màn hình phản hồi nhanh. Khách tải lại có thể chưa thấy nội dung.|Confirming early makes the screen responsive. A reload can miss the reply.
Kho giả ghi tức thì. Với cơ sở dữ liệu, hãy đợi commit và trả kết nối trước khi gửi sự kiện cuối.|The fake store writes instantly. In a database, commit and release the connection before sending the last event.
Bạn chỉ ghi log vì nó chứng minh đã xử lý. Khách đọc saved.|You log processing alone. The reader uses saved.
Bạn dùng mã cố định vì chỉ thử a. Tin khác sẽ ghi đè.|You hard-code a for the sample. Other replies overwrite it.`),
  fix("Nút dừng|Stop button", end, [post("/stop/A",{stopped:true}),error("POST /stop/A",404,"missing","client.post('/stop/A')"),post("/stop/B",{stopped:true},"client.post('/stop/A')")], [["active.remove(owner)","pass"],["active.remove(owner)","active.clear()"],["active.remove(owner)","active.discard(owner)"]], `
Đan quản lý hai phiên hỏi đáp trên máy chung. Khách A bấm dừng mà máy vẫn tiếp tục tạo chữ. Hóa đơn tăng dù khách không còn nghe.|Dan manages two assistant sessions. A presses stop but generation continues. Charges rise after departure.
active giữ A và B. stop kiểm tên nhưng chưa cập nhật tập.|active holds A and B. stop checks the name but leaves the set unchanged.
Sửa \`POST /stop/{owner}\` để bỏ đúng tên chuỗi và trả 200 với \`{"stopped": true}\`.~Tên không còn hoạt động nhận 404 với \`{"detail": "missing"}\`.|Fix \`POST /stop/{owner}\` to remove that string and return 200 \`with\` \`{"stopped": true}\`.~Inactive names get 404 \`with\` \`{"detail": "missing"}\`.
Lượt dừng thứ hai thấy gì?|What does the second stop see?
Hãy giữ nguyên mục của phiên còn lại.|Remove only the selected entry.
A có trong tập nên hàm xóa A. Lượt dừng lại nhận 404 còn B vẫn hoạt động.|A is present so the handler removes A. A repeat gets 404 and B remains active.
Trả xác nhận có vẻ đủ vì màn hình đã dừng. Máy vẫn giữ A nên công việc tiếp tục.|Confirmation looks enough because the screen stops. The server still holds A and keeps working.
Tập này mô phỏng quyền chạy. Hệ thống thật phải hủy tác vụ, đóng nguồn và lưu phần đã nhận.|The set models active work. A real service must cancel the task, close the source and save partial output.
Bạn xóa cả tập để chắc chắn. B cũng bị ngắt.|You clear the set for safety. B is also disconnected.
Bạn trả 200 khi thiếu tên vì bấm lại. Hợp đồng yêu cầu 404.|You return 200 on repeated clicks. The contract requires 404.`)
, 
  exercise("Bản ghi lời dẫn|Narration record", live, [
    ["[text for _, text in client.pieces('GET','/reply/a')]", ["sun","rise","now","done"]],
    ["[saved,log]", [{a:"sun rise now"},["checkpoint","save","close"]], complete],
    ["[saved,log]", [{a:"sun"},["partial","close"]], short],
    ["[saved,log]", [{a:"sun rise"},["checkpoint","close"]], short.replace("=1","=2")],
    ["saved", {b:"sun rise now"},complete.replace("/a","/b")],
  ], [
    ['if len(parts) % 2 == 0:', 'if True:'],
    ['log.append("partial")', 'pass'],
    ['len(parts) % 2 == 0', 'not len(parts) % 2'],
  ], `
Mai làm trợ lý thuyết minh cho một triển lãm ánh sáng. Khách có thể đóng màn hình giữa câu rồi mở lại trên máy khác. Nếu phần đã nghe chưa được lưu, khách phải tìm lại điểm dừng.|Mai builds an audio guide for a light show. Visitors can leave mid-sentence and resume at another screen. Without a saved reply they lose their place.
Hàm words phát ba chữ cách nhau một giây. saved giả lập kho theo mã và log ghi từng lần lưu. Mỗi lượt thử dùng một mã mới.|words yields three words a second apart. saved simulates storage by key and log records writes. Each trial uses a new key.
Viết \`GET /reply/{key}\` để trả 200 và phát riêng từng chữ từ words, rồi phát done khi hoàn tất.~Sau mỗi hai chữ, lưu toàn bộ phần đã nhận vào saved[key], nối bằng dấu cách, rồi ghi checkpoint vào log.~Lưu câu đầy đủ và ghi save trước khi phát done. Nếu khách rời sớm, chỉ lưu phần chưa lưu và ghi partial khi cần.~Ghi close đúng một lần khi kết thúc.|Write \`GET /reply/{key}\` to return 200 and stream each word from words, then send done on completion.~After every two words save all received words joined by spaces in saved[key] and log checkpoint.~Save the full reply and log save before sending done. On early departure save any unsaved text and log partial only when needed.~Log close exactly once at the end.
Điều gì xảy ra nếu khách rời ngay sau chữ đầu?|What happens if the listener leaves after one word?
Hãy so phần đang giữ với bản đã lưu trong finally.|Compare the current text to the stored copy in finally.
Sau hai chữ, hàm lưu sun rise và ghi checkpoint. Chữ thứ ba được phát rồi bản đủ được lưu trước khi khách nhận done. Nếu khách rời sau chữ đầu, \`finally\` lưu sun và ghi close.|After two words the handler stores sun rise and logs checkpoint. It sends the third word and saves the full text before done. If the listener leaves after one word, \`finally\` saves sun and logs close.
Chỉ lưu cuối câu giúp giảm lượt ghi. Nhưng khi mất kết nối, Mai sẽ không tìm thấy phần đã đọc.|Saving only at the end reduces writes. After a lost connection Mai cannot find the partial text.
Bài dùng hai chữ để dễ quan sát. Dịch vụ thật thường lưu theo thời gian, mở giao dịch ngắn cho mỗi lần lưu rồi trả kết nối trước khi đợi chữ tiếp theo.|The lab uses two words for visibility. Real services often save by time and release each short transaction before waiting for the next word.
Bạn ghi partial sau mọi lần ngắt vì muốn an toàn. Nếu vừa lưu checkpoint thì sẽ ghi trùng.|You always log partial on disconnect. A fresh checkpoint would be duplicated.
Bạn phát done rồi mới lưu vì muốn báo nhanh. Khách có thể tải lại trước lúc dữ liệu được ghi.|You send done before saving for speed. A reload can happen before the write.`, {
    sample: "GET /reply/a",
    tryIt: "Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi gọi GET /reply/a để thấy 200 với sunrisenowdone.|Save main.py, run fastapi dev, open /docs and try GET /reply/a for 200 with sunrisenowdone.",
  })
]);
