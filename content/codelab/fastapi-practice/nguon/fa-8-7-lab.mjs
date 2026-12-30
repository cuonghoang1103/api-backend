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
  exercise("Ảnh bàn giao|Handover image", portal, [get("/proofs",{count:0}),[ok,[200,{id:"1"}]],[send({pieces:["PIC"]}),[200,{id:"2"}],"client.post('/proof',json={'name':'a','pieces':['PIC']})"],[send({pieces:["PIC","123456"]}),[413,{code:"large",ticket:1}]],[send({pieces:["bad"]}),[415,{code:"type",ticket:1}]],[fail,[503,{code:"disk",ticket:1}]],["records",{},replay],["log",["disk"],replay]], [["records[key] = data","pass"],["if packet.broken:","if False:"],["len(data) + len(piece)","len(piece + data)"]], `
Hải nhận ảnh xác nhận bàn giao nhà. Đường truyền có thể ngắt sau mẩu đầu. Nếu kho ghi một ảnh dở, người mua sẽ tưởng đã nhận đủ hồ sơ.|Hai receives handover photos. A transfer can fail after the first piece. A partial record could look like a complete handover.
Packet có name, pieces là các đoạn ASCII và broken mặc định sai. records chứa dữ liệu đã lưu. reject ghi mã vào log và trả mã lỗi cùng số thứ tự ticket.|Packet has name, ASCII pieces and broken defaulting to \`false\`. records stores complete data. reject logs a code and returns it \`with\` a numbered ticket.
Viết \`GET /proofs\` trả 200 với \`{"count": 0}\` khi kho trống.~Viết \`POST /proof\` nhận Packet. Nối các mẩu đến tối đa 8 ký tự, vượt trần thì gọi reject với large và 413.~Nếu thiếu tiền tố PIC, dùng type và 415. Nếu broken đúng, dùng disk và 503.~Khi lỗi, không ghi records. Khi thành công, lưu chuỗi dưới mã tăng từ 1 dạng chữ và trả 200 với \`{"id": "1"}\` ở lượt đầu.|Write \`GET /proofs\` returning 200 \`with\` \`{"count": 0}\` when empty.~Write \`POST /proof\` for Packet. Join pieces up to eight characters and reject \`with\` large and 413 above that limit.~Reject missing PIC \`with\` type and 415. Use disk and 503 if broken is \`true\`.~Leave records alone on errors. On success save under a string ID starting at 1 and return 200 \`with\` \`{"id": "1"}\` first.
Khi nào biết ảnh hoàn chỉnh?|When is the photo complete?
Hãy kiểm từng mẩu trước khi nối.|Check each piece before joining.
Hàm cộng kích thước trước khi nối. Khi gặp lỗi đĩa, reject ghi disk và trả 503 với ticket 1. Kho vẫn trống.|The handler checks size before joining. Disk failure logs disk and returns 503 \`with\` ticket 1. The store stays empty.
Ghi hồ sơ trước giúp tra tiến độ. Nếu đĩa hỏng, Hải sẽ thấy ảnh chưa tồn tại trong danh sách.|Early records help track progress. A disk failure would list a photo that never arrived.
Các mẩu \`JSON\` đã nằm trong RAM và PIC chỉ mô phỏng dấu ảnh. Cổng thật phải giới hạn lúc đọc, xác minh ảnh và đổi tên tệp tạm sau khi ghi xong.|\`JSON\` chunks are already in RAM and PIC is a mock signature. A real gate limits reads, validates images and renames a temporary file after writing.
Bạn đếm từng mẩu riêng vì mỗi mẩu nhỏ. Tổng có thể vượt trần.|You check pieces separately because each is small. Their total can exceed the limit.
Bạn lưu theo name vì khách đã đặt tên. Hai khách có thể dùng cùng tên.|You store by name because the client supplied it. Two visitors can reuse it.`, {groups:groups(2,3,3),sample:ok,tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi thử POST /proof với name là a và pieces là [\"PIC\"], bạn sẽ thấy 200 với mã 1.|Save main.py, run fastapi dev, open /docs and send name a and pieces [\"PIC\"] to POST /proof. Expect 200 and ID 1."})
]);
