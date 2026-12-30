import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const portal = `from pydantic import BaseModel
from fastapi.responses import JSONResponse

class Packet(BaseModel):
    name: str
    pieces: list[str]
    broken: bool = False

records = {}
log = []

def reject(code, status):
    log.append(code)
    return JSONResponse({"code": code, "ticket": len(log)}, status_code=status)

@app.post("/proof")
def proof(packet: Packet):
    data = ""
    for piece in packet.pieces:
        if len(data) + len(piece) > 8:
            return reject("large", 413)
        data += piece
    if not data.startswith("PIC"):
        return reject("type", 415)
    if packet.broken:
        return reject("disk", 503)
    key = str(len(records) + 1)
    records[key] = data
    return {"id": key}

@app.get("/proofs")
def count():
    return {"count": len(records)}
`;
const send = value => "POST /proof " + JSON.stringify({name:"a",...value});
const ok = send({pieces:["PIC","abc"]});
const fail = send({pieces:["PIC"],broken:true});
const replay = 'client.post("/proof", json={"name":"a","pieces":["PIC"],"broken":True})';
export default lesson("fa-8-7-lab", "8.7 — Lab 8: photos of the delivery", [
  exercise("Ảnh bàn giao|Handover image", portal, [get("/proofs",{count:0}),[ok,[200,{id:"1"}]],[send({pieces:["PIC"]}),[200,{id:"2"}],"client.post('/proof',json={'name':'a','pieces':['PIC']})"],[send({pieces:["PIC","123456"]}),[413,{code:"large",ticket:1}]],[send({pieces:["bad"]}),[415,{code:"type",ticket:1}]],[fail,[503,{code:"disk",ticket:1}]],["records",{},replay],["log",["disk"],replay]], [["records[key] = data","records.update({key: data} if packet.broken else {})"],["if packet.broken:","if False:"],["len(data) + len(piece)","len(piece + data)"]], `
Hải phụ trách hồ sơ bàn giao căn hộ. Một khách gửi ảnh nhưng ổ đĩa hỏng ngay trước lúc lưu, trong khi quầy vẫn báo đã nhận. Hải cần biết ảnh nào thực sự có trong kho và có số để tra từng lần từ chối.|A buyer sends a handover photo just as storage fails. The desk reports success, but Hai cannot find the image in the file. He needs a reliable count of completed uploads and a reference for every rejection.
\`Packet\` có \`name\` dạng chuỗi, \`pieces\` là danh sách đoạn ASCII và \`broken\` mặc định sai. \`records\` lưu ảnh, còn \`reject(code, status)\` ghi mã lỗi vào \`log\` và trả phản hồi có số \`ticket\`.|The input model \`Packet\` takes a string name, an ordered list of ASCII pieces and an optional failure flag \`broken\`. The store \`records\` starts empty. The helper \`reject\` logs a code and returns a numbered error.
Viết \`GET /proofs\` trả 200 với số ảnh đã lưu, ban đầu là \`{"count": 0}\`.~Viết \`POST /proof\` nhận \`Packet\`. Trước khi nối từng mẩu, tính độ dài sau khi nối. Nếu vượt 8 ký tự, gọi \`reject\` với mã \`large\` và trạng thái 413.~Nếu chuỗi không bắt đầu bằng \`PIC\`, gọi \`reject\` với mã \`type\` và trạng thái 415. Sau đó kiểm \`broken\`. Nếu cờ đúng, gọi \`reject\` với mã \`disk\` và trạng thái 503.~Khi lỗi, giữ nguyên kho. Khi thành công, lưu chuỗi theo mã dạng chữ tăng từ 1 và trả 200 với \`{"id": "1"}\` ở lượt đầu.|Implement \`GET /proofs\` for a 200 count of saved photos, initially \`{"count": 0}\`.~Accept \`Packet\` at \`POST /proof\`. Check the total before appending each piece and reject anything above eight characters with \`large\` and 413.~Reject a missing \`PIC\` prefix with \`type\` and 415. Then check \`broken\` and use \`disk\` and 503 on failure.~Leave storage untouched on rejection. On success save the joined text under a string ID starting at 1 and return 200 with \`{"id": "1"}\` first.
Nếu hai khách gửi cùng tên, kho phân biệt bằng gì?|What distinguishes two photos with the same name?
Hãy đặt mọi nhánh từ chối trước lệnh ghi vào \`records\`.|Place all rejection paths before the write to \`records\`.
Hàm cộng độ dài từng mẩu trước khi nối. Với \`PIC\` và cờ hỏng, dữ liệu qua kiểm kích thước và loại nhưng \`reject\` ghi \`disk\` rồi trả 503 cùng số vé. Chỉ lượt thành công mới làm số ảnh tăng.|The handler checks the combined length before each append. A broken upload starting with \`PIC\` passes the first two checks, then logs \`disk\` and returns a 503 ticket. Only a successful upload increases the count.
Ghi hồ sơ trước giúp quầy thấy tiến độ. Nếu bước lưu hỏng, Hải sẽ đếm cả ảnh chưa có và ký bàn giao khi hồ sơ còn thiếu.|An early record makes progress visible. A failed write would leave a phantom photo in the count, leading Hai to sign off an incomplete handover.
JSON đã vào bộ nhớ và \`PIC\` chỉ là dấu giả. Cổng thật cần giới hạn lúc nhận, giải mã ảnh, ghi tệp tạm rồi đổi tên trước khi công bố bản ghi.|The JSON is already in memory and \`PIC\` is a mock signature. A real service limits incoming bytes, decodes the image and renames a completed temporary file before publishing the record.
Bạn kiểm từng mẩu riêng vì mỗi mẩu nhỏ. Tổng vẫn có thể vượt trần.|You check each small piece separately. Their total can exceed the limit.
Bạn dùng \`name\` làm khóa để dễ tìm. Hai ảnh cùng tên sẽ ghi đè nhau.|You use the supplied name for easy lookup. Equal names overwrite each other.`, {groups:groups(2,3,3),sample:ok,tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi thử POST /proof với name là a và pieces là [\"PIC\"], bạn sẽ thấy 200 với mã 1.|Save main.py, run fastapi dev, open /docs and send name a and pieces [\"PIC\"] to POST /proof. Expect 200 and ID 1."})
]);
