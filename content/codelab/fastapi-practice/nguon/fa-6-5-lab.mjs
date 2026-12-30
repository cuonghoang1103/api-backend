import { lesson,pack,get,post,error,groups } from './_pack.mjs';
const base=`import sqlite3
db=sqlite3.connect(":memory:",check_same_thread=False)
db.execute("CREATE TABLE sales(id INTEGER PRIMARY KEY)")
db.execute("CREATE TABLE outbox(id INTEGER PRIMARY KEY)")
db.commit()
def write_notice(n):
    db.execute("INSERT INTO outbox VALUES (?)",(n,))
def ids(table):
    return [r[0] for r in db.execute("SELECT id FROM "+table+" ORDER BY id")]
`;
const send='client.post("/sale/3")';
const run='client.post("/work")';
export default lesson('fa-6-5-lab', '6.5 Lab: outbox', pack('job', 
 {hints:"Hai thay đổi nào phải thành công cùng nhau?|Which changes must succeed together?~Nếu mất câu trả lời thì bên nhận biết tin trùng thế nào?|How does the receiver detect duplicates after a lost reply?",tip:"Hộp thư đi giữ tin cạnh dữ liệu nghiệp vụ. Khóa chống lặp cần được lưu ở bên nhận.|An outbox stores messages with business data. The receiver must persist deduplication keys."},[
 ["Sổ bán và hộp thư|Sales and outbox","Nga ghi lượt bán ở quầy bánh. Mỗi lượt phải tạo một thông báo cho kho, kể cả khi máy gửi thư chưa chạy.|Nga records bakery sales. Each sale needs a warehouse notice even when the sender is offline.",
 "GET /state trả 200 {sales,outbox} là hai danh sách mã tăng dần.|GET /state returns 200 {sales,outbox} with sorted IDs.~POST /sale/{n} ghi mã nguyên vào cả hai bảng trong một giao dịch. Trả 200 {id:n}, trùng nhận 409 detail duplicate.|POST /sale/{n} writes integer n to both tables in one transaction. Return 200 {id:n} or 409 detail duplicate.~Nếu write_notice(n) ném ValueError, hủy cả hai ghi và trả 503 detail offline.|If write_notice(n) raises ValueError roll back both and return 503 detail offline.",
 base+`@app.get("/state")
def state():
    return {"sales":ids("sales"),"outbox":ids("outbox")}
@app.post("/sale/{n}")
def sale(n:int):
    try:
        with db:
            db.execute("INSERT INTO sales VALUES (?)",(n,))
            write_notice(n)
    except sqlite3.IntegrityError:raise HTTPException(409,"duplicate")
    except ValueError:raise HTTPException(503,"offline")
    return {"id":n}
`,
 [get("/state",{sales:[],outbox:[]}),get("/state",{sales:[3],outbox:[3]},send),post("/sale/3",{id:3}),get("/state",{sales:[2,3],outbox:[2,3]},send+'\nclient.post("/sale/2")'),error("POST /sale/3",409,"duplicate",send),error("POST /sale/3",503,"offline","def write_notice(n):raise ValueError()"),get("/state",{sales:[],outbox:[]},"def write_notice(n):raise ValueError()\n"+send)],
 [["write_notice(n)\n    except","pass\n    except"],["            write_notice(n)","            db.commit()\n            write_notice(n)"],["return {\"id\":n}","return dict(id=n)"]],
 "Hàm mở giao dịch và thêm lượt bán cùng tin chờ. Nếu ghi tin hỏng, SQLite hủy cả hai thay đổi.|The handler inserts a sale and pending message together. SQLite rolls both back on failure.",
 "Bạn chỉ ghi lượt bán. Nga sẽ không báo được kho.|You write only the sale. Nga cannot notify stock staff.~Bạn commit giữa hai bước. Kho mất tin khi bước sau lỗi.|You commit halfway. The warehouse misses a failed notice.",{groups:groups(2,2,3)}],
 ["Bản tin thất lạc|Lost acknowledgement","Khang chuyển tin cho quầy vé bên cạnh. Có lần quầy đã nhận nhưng câu xác nhận bị mất, nên Khang phải gửi lại mà không tạo vé thứ hai.|Khang sends messages to a ticket office. A lost acknowledgement requires a retry without issuing another ticket.",
 "GET /state trả 200 {pending,received} với mã chờ và mã đã nhận tăng dần.|GET /state returns 200 {pending,received} with sorted IDs.~POST /work lấy mã chờ nhỏ nhất. Gọi deliver(n), chỉ bỏ mã khỏi hàng khi xác nhận. Trả 200 {id,done}, hết việc trả {id:null,done:false}.|POST /work sends the smallest pending ID with deliver(n). Remove only after acknowledgement. Return 200 {id,done} or {id:null,done:false} when empty.~Bên nhận chỉ ghi mỗi mã một lần. Lần đầu mã 1 mất xác nhận, lần sau thành công.|Record each ID once. ID 1 loses its first acknowledgement and succeeds on retry.",
 `pending=[1,2]
received=[]
lost={1}
def deliver(n):
    if n not in received:received.append(n)
    if n in lost:
        lost.remove(n)
        return False
    return True
@app.get("/state")
def state():
    return {"pending":pending,"received":received}
@app.post("/work")
def work():
    if not pending:return {"id":None,"done":False}
    n=pending[0]
    ok=deliver(n)
    if ok:pending.pop(0)
    return {"id":n,"done":ok}
`,
 [get("/state",{pending:[1,2],received:[]}),get("/state",{pending:[1,2],received:[1]},run),post("/work",{id:1,done:false}),post("/work",{id:1,done:true},run),get("/state",{pending:[2],received:[1]},run+"\n"+run),post("/work",{id:2,done:true},run+"\n"+run),post("/work",{id:null,done:false},[run,run,run].join("\n")),get("/state",{pending:[],received:[1,2]},[run,run,run].join("\n"))],
 [["if ok:pending.pop(0)","pending.pop(0)"],["if n not in received:","if True:"],["pending.pop(0)","pending.remove(n)"]],
 "Lần đầu bên nhận ghi mã 1 nhưng chưa xác nhận. Lượt sau dùng lại mã đó, bỏ qua ghi trùng rồi xóa việc đã xong.|The receiver records ID 1 but loses its acknowledgement. The retry skips duplicate work and clears the pending item.",
 "Bạn xóa việc trước khi có xác nhận. Khang không thể gửi lại.|You remove work before acknowledgement. Khang cannot retry.~Bạn ghi mọi lần nhận. Quầy phát hai vé.|You record every delivery. The office issues two tickets.",{groups:groups(2,3,3)}] ]));
