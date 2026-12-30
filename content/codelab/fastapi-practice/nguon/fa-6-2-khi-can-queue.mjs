import { lesson,pack,get,post,error,status,answer } from './_pack.mjs';
const base=`import sqlite3
db=sqlite3.connect(":memory:",check_same_thread=False)
db.execute("CREATE TABLE jobs(id INTEGER PRIMARY KEY, state TEXT)")
db.executemany("INSERT INTO jobs VALUES (?,?)",[(1,"ready"),(2,"ready")])
db.commit()
`;
const take=base+`@app.post("/take")
def take():
    with db:
        row=db.execute("UPDATE jobs SET state='busy' WHERE id=(SELECT id FROM jobs WHERE state='ready' ORDER BY id LIMIT 1) RETURNING id").fetchone()
    return {"id":row[0] if row else None}
`;
const once='client.post("/take")';
const calls=[post("/take",{id:1}),post("/take",{id:2},once),post("/take",{id:null},once+"\n"+once)];
export default lesson('fa-6-2-khi-can-queue', '6.2 Queue', pack('job', 
 {hints:"Việc chưa xong đang nằm ở đâu?|Where is pending work stored?~Theo dấu trạng thái sau mỗi lượt nhận.|Trace state after each claim.",tip:"SQLite trong RAM chỉ minh họa giao dịch. Kho bền cần tệp hoặc máy chủ dữ liệu.|In-memory SQLite illustrates transactions. Durable work needs a file or database server."},[
 ["Rút phích|Unplugged","Tân chạy máy in ở quầy. Khi tiến trình chết, danh sách việc trong bộ nhớ biến mất.|Tan runs a printer. A process crash clears its in-memory queue.",
 "Đọc số việc còn lại sau từng nhóm.|Record the remaining jobs after each group.",
 `queue=[]
@app.post("/add")
def add():queue.append("print")
@app.post("/restart")
def restart():queue.clear()
@app.get("/size")
def size():return len(queue)
`,
 [answer("/size",0),answer("/size",1,'client.post("/add")'),answer("/size",0,'client.post("/add")\nclient.post("/restart")')],null,
 "Lượt đầu có 0 việc. Thêm một việc cho kết quả 1, nhưng sau khởi động lại số việc về 0.|The first count is zero. Adding one gives 1 and restarting returns it to zero.",
 "Bạn tin đã nhận là đã lưu. Tân mất lệnh in khi máy tắt.|You assume acceptance means persistence. Tan loses the print job.~Bạn nghĩ restart chỉ đổi kết nối. Bộ nhớ của tiến trình đã mất.|You expect only a reconnect. Process memory is gone."],
 ["Việc chờ in|Print queue","Mỹ nhận yêu cầu in nhãn ở xưởng. Chị cần ghi lệnh vào bảng trước khi báo đã nhận.|My accepts label requests. She needs to store jobs before confirming.",
 "POST /add/{n} ghi mã nguyên n với trạng thái ready. Trả 200 {id:n} hoặc 409 detail duplicate.|POST /add/{n} stores integer n as ready. Return 200 {id:n} or 409 detail duplicate.~GET /pending trả 200 danh sách mã ready tăng dần.|GET /pending returns 200 with sorted ready IDs.",
 base+`@app.post("/add/{n}")
def add(n:int):
    try:
        with db:db.execute("INSERT INTO jobs VALUES (?,'ready')",(n,))
    except sqlite3.IntegrityError:raise HTTPException(409,"duplicate")
    return {"id":n}
@app.get("/pending")
def pending():
    return [r[0] for r in db.execute("SELECT id FROM jobs WHERE state='ready' ORDER BY id")]
`,
 [post("/add/3",{id:3}),get("/pending",[1,2,3],'client.post("/add/3")'),error("POST /add/1",409,"duplicate"),get("/pending",[1,2])],
 [["'ready')\",(n,","'busy')\",(n,"],["409","500"],["return {\"id\":n}","return dict(id=n)"]],
 "Hàm thêm dòng rồi kết thúc giao dịch. Danh sách chờ chỉ đọc trạng thái ready.|The handler inserts and commits. Pending reads only ready rows.",
 "Bạn ghi busy vì đã nhận lệnh. Mỹ không thấy việc chờ.|You mark it busy. My sees no pending job.~Bạn trả 500 khi trùng. Quầy không biết mã đã tồn tại.|You send 500 for duplicates. Staff cannot identify the conflict."],
 ["Nhận việc|Claim a job","Nhật điều phối hai máy in. Mỗi máy cần nhận một việc khác nhau dù cùng hỏi.|Nhat runs two printers. Each should claim a different job even when both ask at once.",
 "POST /take nhận mã ready nhỏ nhất và chuyển sang busy trong một UPDATE. Trả 200 {id}, hết việc trả {id:null}.|POST /take claims the smallest ready ID in one UPDATE. Return 200 {id}, or {id:null} when empty.",
 take,[...calls,["[r.json()['id'] for r in client.together(('POST','/take'),('POST','/take'))]",[1,2]]],
 [["state='busy'","state='ready'"],["ORDER BY id","ORDER BY id DESC"],["row[0] if row else None","None if row is None else row[0]"]],
 "Câu UPDATE chọn một dòng và đổi trạng thái ngay. RETURNING cho biết máy nào nhận mã nào.|UPDATE selects and changes one row. RETURNING identifies the claimed job.",
 "Bạn giữ ready vì máy chưa in. Nhật sẽ in trùng nhãn.|You keep ready until printing. Nhat prints twice.~Bạn lấy mã mới nhất. Việc cũ có thể chờ mãi.|You choose newest first. Older jobs may starve."],
 ["Máy in bận|Busy printer","Hà thấy hai máy nhận cùng một nhãn. Chị cần loại việc đã nhận khỏi lượt tiếp theo.|Ha sees both printers claim the same label. A claimed job must leave the ready queue.",
 "Sửa POST /take để chuyển mã ready nhỏ nhất sang busy và trả 200 {id}. Khi hết trả {id:null}.|Fix POST /take to mark the smallest ready ID busy and return 200 {id}. Empty queues return {id:null}.",
 take,calls,[["WHERE state='ready'","WHERE 1=1"],["state='busy'","state='ready'"],["ORDER BY id LIMIT","ORDER BY id ASC LIMIT"]],
 "Mỗi lần nhận, máy chỉ xét việc ready. Khi không còn dòng nào, nó báo null.|Each claim considers only ready jobs. The empty queue yields null.",
 "Bạn chọn mọi trạng thái vì thấy mã đầu tiên đúng. Hà nhận trùng ở lượt sau.|You select all states. Ha gets a duplicate on the next call.~Bạn giữ trạng thái ban đầu. Việc không bao giờ rời hàng.|You leave state unchanged. Jobs never leave the queue.",{tip:"PostgreSQL có thể dùng FOR UPDATE SKIP LOCKED cho nhiều worker. SQLite không có khóa dòng này.|PostgreSQL offers FOR UPDATE SKIP LOCKED for workers. SQLite lacks that row lock."}] ]));
