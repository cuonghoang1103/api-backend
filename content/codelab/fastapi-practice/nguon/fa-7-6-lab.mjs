import { lesson,pack,base,get,post,pieces,chunks,streamOpt,sse,wire,groups } from './_stream.mjs';
const seq=base+wire+`from fastapi import Header
events=[]
@app.post("/add/{word}")
def add(word:str):
    events.append(word)
    return {"id":len(events)}
@app.get("/stream")
def stream(last_event_id:int=Header(0)):
    async def feed():
        for i,word in enumerate(events,1):
            if i>last_event_id:
                yield frame(i,json.dumps(word))
    return StreamingResponse(feed(),media_type="text/event-stream")
`;
const add='client.post("/add/Sun")';
const later=add+'\nclient.post("/add/Moon")';
const first=sse('"Sun"',1), second=sse('"Moon"',2);
const opt=streamOpt("/stream",["dòng rỗng khi chưa thêm tin","an empty stream before adding messages"]);
export default lesson('fa-7-6-lab', '7.6 Lab: replay and shutdown', pack('stream', 
 {hints:"Phần nào phải sống lâu hơn lần nghe?|Which state must outlive one listener?~Kiểm nội dung sau khi kết nối lại.|Check what arrives after reconnecting.",tip:"Hãy thử ngắt ở nhiều vị trí. Đừng dùng số thứ tự của riêng kết nối làm mã chung.|Disconnect at several points. Do not use per-connection counters as shared IDs."},[
 ["Bản tin nhà ga|Station bulletin","Tuyết thông báo giờ tàu cho hành khách. Mạng ở sân ga hay đứt nên mỗi lần nối lại phải tiếp tục đúng tin chưa đọc.|Tuyet sends station updates. Dropouts are common, so each reconnection must resume after the last item.",
 "POST /add/{word} lưu một tin, trả 200 {id} bắt đầu từ 1.|POST /add/{word} stores one item and returns 200 {id} starting at 1.~GET /stream trả 200 text/event-stream, mỗi mẩu gồm id và data là chuỗi JSON, kết thúc bằng dòng trống.|GET /stream returns 200 text/event-stream, with an ID and JSON string data per frame, ending in a blank line.~Chỉ phát mã lớn hơn Last-Event-ID, mặc định 0. Ngắt giữa chừng vẫn giữ tin.|Send IDs above Last-Event-ID, default 0. Keep messages on disconnect.",
 seq,
 [get("/stream",""),chunks("/stream",[first], "",add),post("/add/Sun",{id:1}),post("/add/Moon",{id:2},add),chunks("/stream",[first,second],"",later),chunks("/stream",[second],',headers={"Last-Event-ID":"1"}',later),chunks("/stream",[],',headers={"Last-Event-ID":"2"}',later),chunks("/stream",[second],',headers={"Last-Event-ID":"1"}',later+'\nclient.pieces("GET","/stream",leave_after=1)')],
 [["i>last_event_id","i>=last_event_id"],["json.dumps(word)","word"],["enumerate(events,1)","enumerate(events,start=1)"]],
 "Mỗi tin được lưu trước khi cấp mã. Khi máy khách quay lại, nguồn chọn các mã lớn hơn mốc đã nhận và giữ nguyên thứ tự.|Each message is stored before its ID is returned. Reconnecting clients receive only later IDs in order.",
 "Bạn phát lại cả mốc cuối. Tuyết sẽ thấy giờ tàu xuất hiện hai lần.|You include the last ID. Tuyet sees duplicate notices.~Bạn ghép chữ trực tiếp. Máy khách đang chờ chuỗi JSON.|You insert raw text. The receiver expects a JSON string.",{...opt,groups:groups(2,3,3)}],
 ["Buổi đọc thơ|Poetry reading","Mỹ phát từng câu thơ cho khán giả. Cô muốn dừng ngay khi khách rời đi và báo rõ nếu nguồn hỏng giữa chừng.|My streams lines of poetry. She needs immediate cleanup on disconnect and a clear signal for source errors.",
 "GET /poem trả 200 text/event-stream. Nguồn gửi one, two, three cách nhau một giây, bắt đầu ở giây 1.|GET /poem returns 200 text/event-stream. The source emits one, two, three at seconds 1, 2, 3.~Mỗi mẩu gồm id từ 1, data là chữ và dòng trống. Cuối dòng gửi event: done và data: ok.|Frame each word with an ID starting at 1, data and a blank line. End with event: done and data: ok.~Nếu query fail=true, nguồn hỏng sau chữ đầu. Gửi event: error và data: offline thay cho done. Luôn ghi stop khi kết thúc hoặc ngắt.|With fail=true the source fails after one word. Send event: error and data: offline instead of done. Always log stop on exit.",
 base+wire+`async def source(fail):
    for i,w in enumerate(["one","two","three"],1):
        await asyncio.sleep(1)
        if fail and i==2:raise ValueError("offline")
        log.append(w)
        yield frame(i,w)
async def relay(fail):
    try:
        async for item in source(fail):yield item
        yield "event: done\\ndata: ok\\n\\n"
    except ValueError:yield "event: error\\ndata: offline\\n\\n"
    finally:log.append("stop")
@app.get("/poem")
def poem(fail:bool=False):
    return StreamingResponse(relay(fail),media_type="text/event-stream")
`,
 [chunks("/poem",[sse("one",1),sse("two",2),sse("three",3),"event: done\ndata: ok\n\n"]),pieces("/poem",[[1,sse("one",1)]],",leave_after=1"),["client.get('/poem').status_code",200],["log",["one","two","three","stop"],'client.get("/poem")'],chunks("/poem?fail=true",[sse("one",1),"event: error\ndata: offline\n\n"]),["log",["one","stop"],'client.get("/poem?fail=true")'],["log",["one","stop"],'client.pieces("GET","/poem",leave_after=1)'],["log",["one","two","stop"],'client.pieces("GET","/poem",leave_after=2)']],
 [["event: error","event: done"],["finally:log.append(\"stop\")","finally:pass"],["await asyncio.sleep(1)","await asyncio.sleep(1.0)"]],
 "Relay phát từng câu rồi báo done nếu nguồn kết thúc bình thường. Nếu nguồn lỗi, nó báo error và luôn dọn nhật ký khi thoát.|Relay sends each line and reports done on success. A source failure sends error and cleanup runs on exit.",
 "Bạn báo done dù nguồn hỏng. Mỹ tưởng khách đã nghe hết bài.|You send done on failure. My thinks the audience heard everything.~Bạn chỉ dọn khi thành công. Lượt ngắt không có dấu stop.|You clean up only on success. Disconnects lack a stop entry.",{...streamOpt("/poem",["ba chữ rồi done","three words and done"]),groups:groups(2,2,4)}] ]));
