import { lesson,pack,base,get,pieces,chunks,streamOpt,sse,wire } from './_stream.mjs';
const code=base+wire+`from fastapi import Header
words=["open","ready","done"]
@app.get("/news")
def news(last_event_id:int=Header(0)):
    async def send():
        for n,word in enumerate(words,1):
            if n>last_event_id:yield frame(n,word)
    return StreamingResponse(send(),media_type="text/event-stream")
`;
const frames=["open","ready","done"].map((s,i)=>sse(s,i+1));
const resume=n=>',headers={"Last-Event-ID":"'+n+'"}';
const checks=[chunks("/news",frames),chunks("/news",frames.slice(1),resume(1)),chunks("/news",[],resume(3))];
const opt=streamOpt("/news",["open, ready và done","open, ready and done"]);
export default lesson('fa-7-4-frontend-sse', '7.4 Reconnecting', pack('stream', 
 {hints:"Mã cuối là mẩu đã nhận hay mẩu sắp nhận?|Is the last ID already received?~Đọc header Last-Event-ID trước khi phát.|Read Last-Event-ID before sending.",tip:"EventSource tự nối lại với mã cuối. Khi kết thúc, giao diện cần đóng kết nối.|EventSource reconnects with the last ID. The screen should close it when done."},[
 ["Bảng tin trở lại|Reconnected board","Nhàn theo dõi bảng tin qua điện thoại. Sau khi mất sóng, chị cần biết bao nhiêu tin sẽ hiện lại.|Nhan watches news on a phone. After a dropout she needs to know how many items remain.",
 "Đọc mã cuối rồi ghi số mẩu từng lượt.|Read the last ID and record chunk counts.",code,
 [0,1,3].map(n=>["len(client.pieces('GET','/news'"+resume(n)+"))",3-n]),null,
 "Mã 0 cho cả ba tin. Mã 1 giữ hai tin sau, mã 3 không còn gì để gửi.|ID 0 gives all three. ID 1 leaves two and ID 3 leaves nothing.",
 "Bạn tính cả mẩu cuối. Nhàn sẽ thấy tin lặp.|You include the last item. Nhan sees duplicate news.~Bạn tưởng mã 3 bắt đầu từ 3. Mẩu 3 đã nhận.|You start at 3. Item 3 has already arrived.",opt],
 ["Quầy khám|Clinic updates","Thu nhận tin gọi số ở phòng khám. Máy khách nối lại nhiều lần và cần bỏ qua các tin đã nhận.|Thu watches a clinic queue. Reconnecting clients must skip messages already received.",
 "GET /news trả 200 text/event-stream. Gửi open, ready, done với id 1, 2, 3 theo mẫu SSE.|GET /news returns 200 text/event-stream with open, ready and done as IDs 1, 2, 3.~Chỉ gửi id lớn hơn Last-Event-ID, mặc định 0.|Send only IDs above Last-Event-ID, default 0.",
 code,checks,[[">last_event_id",">=last_event_id"],["Header(0)","Header(1)"],["enumerate(words,1)","enumerate(words,start=1)"]],
 "FastAPI đọc header rồi nguồn lọc từng mã. Khi mã cuối là 1, hai mẩu sau được gửi nguyên số thứ tự.|FastAPI parses the header and the source filters IDs. After ID 1 the next two retain their numbers.",
 "Bạn lấy cả mốc cuối vì nó nằm trong khoảng. Thu thấy thông báo trùng.|You include the boundary. Thu sees duplicates.~Bạn mặc định 1. Khách mới bỏ mất tin đầu.|You default to 1. New clients miss the first message.",opt],
 ["Tách gói tin|Split frames","Dũng viết bộ đọc cho màn hình bến tàu. Một gói dữ liệu có thể chỉ chứa nửa sự kiện.|Dung builds a ferry display reader. A packet may hold only half an event.",
 "POST /parse nhận JSON {parts:[…]} gồm các chuỗi. Ghép theo thứ tự rồi trả 200 với danh sách nội dung data của các khung đã kết thúc bằng hai newline.|POST /parse takes {parts:[…]} strings. Join in order and return 200 with data values from frames ending in two newlines.~Bỏ chú thích và mẩu cuối chưa đủ.|Ignore comments and unfinished tails.",
 base+`from pydantic import BaseModel
class Input(BaseModel):
    parts:list[str]
@app.post("/parse")
def parse(form:Input):
    frames="".join(form.parts).split("\\n\\n")[:-1]
    return [line[6:] for frame in frames for line in frame.splitlines() if line.startswith("data: ")]
`,
 [['POST /parse {"parts":["da","ta: A\\n\\n"]}',[200,["A"]]],['POST /parse {"parts":[": ping\\n\\ndata: B"]}',[200,[]]],['POST /parse {"parts":["data: A\\n\\ndata: B\\n\\n"]}',[200,["A","B"]]]],
 [["[:-1]",""],["\"\".join(form.parts)","\" \".join(form.parts)"],["line[6:]","line.removeprefix('data: ')"]],
 "Hàm ghép các mẩu rồi tách tại dòng trống. Nó chỉ lấy dòng data của sự kiện hoàn chỉnh.|The handler joins chunks and splits on blank lines. It takes data only from completed events.",
 "Bạn đọc cả đuôi chưa đủ. Dũng sẽ hiện nửa tin.|You read the incomplete tail. Dung shows partial news.~Bạn thêm dấu cách giữa các mẩu. Tên trường có thể bị cắt đôi.|You insert spaces. A field name can split.",{tip:"Bài này chỉ dùng một dòng data mỗi sự kiện. Bộ đọc đầy đủ còn phải ghép nhiều dòng data.|This exercise uses one data line per frame. Full readers must join multiple data lines."}],
 ["Tin phát lại|Repeated news","Hoàng mở lại bảng trạng thái khi tàu về bến. Tin cuối trước lúc đứt mạng lại xuất hiện.|Hoang reconnects a status display at the dock. The last message appears twice.",
 "Sửa GET /news trả 200 text/event-stream. Giữ id gốc và chỉ gửi mẩu sau Last-Event-ID, mặc định 0.|Fix GET /news to return 200 text/event-stream. Keep IDs and send only items after Last-Event-ID, default 0.",
 code,checks,[[">last_event_id",">=last_event_id"],["n>last_event_id","True"],["n>last_event_id","last_event_id<n"]],
 "Id cho biết mẩu đã nhận. Từ đó máy chủ chọn các mẩu chưa gửi cho lần nối lại.|The ID identifies the last received message. The server selects later chunks on reconnect.",
 "Bạn dùng dấu bằng vì muốn gửi từ mốc cũ. Hoàng nhận lại tin đã đọc.|You include the old ID. Hoang receives it twice.~Bạn phát toàn bộ khi nối lại. Cả bảng bị lặp.|You replay everything. The whole board duplicates.",opt] ]));
