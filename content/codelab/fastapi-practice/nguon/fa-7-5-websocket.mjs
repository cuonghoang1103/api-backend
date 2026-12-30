import { lesson,pack,get,pieces,chunks,streamOpt,sse,wire } from './_stream.mjs';
const base=`from fastapi import WebSocket,WebSocketDisconnect
log=[]
def ask(text,path="/talk"):
    with client.websocket_connect(path) as ws:
        ws.send_text(text)
        return ws.receive_text()
`;
const code=base+`@app.websocket("/talk")
async def talk(ws:WebSocket):
    await ws.accept()
    try:
        while True:
            text=await ws.receive_text()
            await ws.send_text("reply:"+text)
    except WebSocketDisconnect:log.append("closed")
`;
const tests=[['ask("hi")',"reply:hi"],['ask("bye")',"reply:bye"],["log",["closed"],'ask("hi")']];
const opts={localCode:`from fastapi.testclient import TestClient
from main import app
with TestClient(app) as client:
    with client.websocket_connect("/talk") as ws:
        ws.send_text("hi")
        print(ws.receive_text())
`,tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs để xem các đường HTTP rồi chạy python try_api.py để thấy reply:hi.|Save main.py, run fastapi dev, open /docs for HTTP routes and run python try_api.py to see reply:hi."};
export default lesson('fa-7-5-websocket', '7.5 WebSocket', pack('stream', 
 {hints:"Bên nào gửi trước?|Which side sends first?~Theo từng lượt trên cùng kết nối.|Trace messages on one connection.",tip:"WebSocket cho phép hai chiều. Trước khi nhận kết nối thật, kiểm danh tính và Origin.|WebSocket is bidirectional. Check identity and Origin before accepting real connections."},[
 ["Bộ đàm|Radio link","Vân dùng bộ đàm trên web để hỏi kho. Chị cần biết câu trả lời ứng với từng tin.|Van uses a web radio to contact a store. She needs to match replies to messages.",
 "Theo lời gọi ask rồi ghi chuỗi trả về.|Trace ask and record each reply.",code,
 [...tests.slice(0,2),['ask("A")',"reply:A"]],null,
 "Mỗi lượt mở kết nối và gửi một tin. Ba câu nhận về lần lượt là reply:hi, reply:bye và reply:A.|Each call opens a connection and sends a message. The replies are reply:hi, reply:bye and reply:A.",
 "Bạn nghĩ máy gửi lời chào trước. Vân phải gửi tin trước.|You expect a greeting first. Van must send first.~Bạn bỏ tiền tố vì chỉ đọc nội dung. Máy trả cả tiền tố.|You omit the prefix. The reply includes it.",opts],
 ["Quầy đối đáp|Reply desk","Phượng nhận tin nhắn tại quầy trợ giúp. Một khách có thể gửi nhiều câu trên cùng đường dây.|Phuong handles help messages. A visitor may send several questions on one connection.",
 "Mở WebSocket /talk. Nhận chữ và trả reply: nối với nguyên văn tin cho mỗi lượt.|Accept WebSocket /talk and return reply: followed by each incoming text.~Khi ngắt, ghi closed một lần vào log.|Log closed once on disconnect.",
 code,[...tests,["messages",["reply:a","reply:b"],'with client.websocket_connect("/talk") as ws:\n    messages=[]\n    for text in ["a","b"]:\n        ws.send_text(text)\n        messages.append(ws.receive_text())']],
 [["\"reply:\"+text","text"],["log.append(\"closed\")","pass"],["\"reply:\"+text","f'reply:{text}'"]],
 "Talk chấp nhận kết nối rồi lặp nhận và trả. Khi khách rời đi, ngoại lệ ngắt kết nối đi vào nhánh ghi log.|Talk accepts and loops over messages. A disconnect triggers the logging branch.",
 "Bạn gửi nguyên tin vì nghĩ là tiếng vọng. Phượng cần tiền tố.|You echo the text alone. Phuong needs the prefix.~Bạn bỏ xử lý lúc ngắt. Nhật ký thiếu lần đóng.|You ignore disconnects. The log misses closure.",opts],
 ["Bộ đếm vé|Ticket counter","Lâm gửi số ghế qua WebSocket. Màn hình cần nhận JSON với số vé gấp đôi số ghế.|Lam sends seat counts over WebSocket. The screen expects a JSON reply with twice the count.",
 "WebSocket /count nhận JSON {seats} với số nguyên dương. Trả {tickets} bằng hai lần seats. Dữ liệu sai đóng mã 1008.|WebSocket /count takes JSON {seats} with a positive integer. Return {tickets} twice seats. Close invalid messages with 1008.",
 base+`from pydantic import BaseModel,Field,ValidationError
class Order(BaseModel):
    seats:int=Field(gt=0,strict=True)
@app.websocket("/count")
async def count(ws:WebSocket):
    await ws.accept()
    try:order=Order.model_validate(await ws.receive_json())
    except ValidationError:
        await ws.close(1008)
        return
    await ws.send_json({"tickets":order.seats*2})
def quote(value):
    try:
        with client.websocket_connect("/count") as ws:
            ws.send_json({"seats":value})
            return ws.receive_json()
    except WebSocketDisconnect as exc:return exc.code
`,
 [["quote(2)",{tickets:4}],["quote(0)",1008],["quote(True)",1008],["quote(4)",{tickets:8}]],
 [["gt=0","ge=0"],["strict=True","strict=False"],["order.seats*2","2*order.seats"]],
 "Hàm nhận JSON rồi kiểm kiểu của từng tin. Số hợp lệ được nhân đôi, còn số sai làm đóng kết nối.|The handler reads JSON and validates each message. It doubles a valid count and closes on invalid data.",
 "Bạn nhận cả số 0 vì là số nguyên. Lâm sẽ phát phiếu rỗng.|You accept zero. Lam issues an empty order.~Bạn nhận True vì nó đổi thành 1. Màn hình có thể đặt nhầm vé.|You accept True as 1. The screen may book by mistake.",{...opts,localCode:opts.localCode.replace('/talk','/count').replace('ws.send_text("hi")','ws.send_json({"seats":2})').replace('receive_text','receive_json'),tryIt:'Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi chạy python try_api.py để thấy tickets bằng 4.|Save main.py, run fastapi dev, open /docs and run python try_api.py to see tickets equal to 4.'}],
 ["Khách rời phòng|Leaving the room","Hà đếm lượt khách rời phòng chat. Mỗi người ngắt kết nối mà sổ không ghi gì.|Ha counts departures from a chat room. Disconnects leave no record.",
 "Sửa WebSocket /talk nhận chữ và trả reply: nối với tin. Ghi closed một lần khi khách đóng.|Fix WebSocket /talk to reply with reply: plus text. Log closed once on disconnect.",
 code,tests,[["log.append(\"closed\")","pass"],["\"reply:\"+text","text"],["log.append(\"closed\")","log.extend(['closed'])"]],
 "Vòng nhận chờ tin tiếp theo. Khi khách đóng, WebSocketDisconnect báo cho hàm ghi sổ.|The loop waits for the next message. WebSocketDisconnect signals the departure.",
 "Bạn bỏ qua ngoại lệ vì khách đã đi. Hà không biết phòng còn ai.|You ignore the exception. Ha loses the room count.~Bạn gửi tin không có tiền tố. Màn hình không nhận dạng được.|You drop the prefix. The screen cannot identify replies.",opts] ]));
