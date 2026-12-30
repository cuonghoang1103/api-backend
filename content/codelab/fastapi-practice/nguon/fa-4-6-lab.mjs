import { lesson, make, init,get,post,error,groups } from './_short.mjs';
const q=make('db');
const base=init("CREATE TABLE tools(id INTEGER PRIMARY KEY, name TEXT UNIQUE, qty INTEGER CHECK(qty>=0))","INSERT INTO tools VALUES (1,'Saw',2),(2,'Drill',1)");
const order=init("CREATE TABLE tickets(id INTEGER PRIMARY KEY, version INTEGER, owner TEXT)","INSERT INTO tickets VALUES (1,1,'A'),(2,1,'B')");
export default lesson('fa-4-6-lab', '4.6 Lab: stock', [

 q("Kho dụng cụ|Tool stock","Hậu bàn giao kho cho hai ca. Mỗi ca cần xem hàng còn lại, thêm dụng cụ mới và xuất hàng mà không làm âm kho.|Hau hands tools to two shifts. Staff need to list stock, register tools and issue items without going negative.",
 "GET /tools trả 200 với danh sách tên theo id.|GET /tools returns 200 with names ordered by ID.~POST /tools/{name} thêm dụng cụ số lượng 1, trả 200 {name}. Mã trùng nhận 409 detail duplicate.|POST /tools/{name} adds one, returning 200 {name}. Duplicates get 409 detail duplicate.~POST /take/{name} trừ một món khi còn, trả 200 {left}. Thiếu hoặc hết trả 409 detail empty.|POST /take/{name} decrements available stock and returns 200 {left}. Missing or empty stock gets 409 detail empty.",
 base+`from sqlalchemy.exc import IntegrityError
@app.get("/tools")
def tools():
    with Session(engine) as s:
        return list(s.scalars(text("SELECT name FROM tools ORDER BY id")))
@app.post("/tools/{name}")
def add(name:str):
    try:
        with engine.begin() as c:
            c.execute(text("INSERT INTO tools(name,qty) VALUES (:n,1)"),{"n":name})
    except IntegrityError:raise HTTPException(409,"duplicate")
    return {"name":name}
@app.post("/take/{name}")
def take(name:str):
    with engine.begin() as c:
        r=c.execute(text("UPDATE tools SET qty=qty-1 WHERE name=:n AND qty>0"),{"n":name})
        if not r.rowcount:raise HTTPException(409,"empty")
        return {"left":c.scalar(text("SELECT qty FROM tools WHERE name=:n"),{"n":name})}
`,
 [get("/tools",["Saw","Drill"]),get("/tools",["Saw","Drill","File"],'client.post("/tools/File")'),post("/tools/File",{name:"File"}),post("/take/Saw",{left:1}),post("/take/Drill",{left:0}),error("POST /tools/Saw",409,"duplicate"),error("POST /take/Drill",409,"empty",'client.post("/take/Drill")'),error("POST /take/Key",409,"empty")],
 [["qty>0","qty>=0"],["if not r.rowcount","if False"],["return {\"name\":name}","return dict(name=name)"]],
 "Tách thao tác thêm khỏi xuất hàng.|Separate registration and issuing.~Kiểm số dòng sửa trước khi đọc tồn.|Check affected rows before reading stock.",
 "Danh sách đọc tên theo mã. Lượt thêm dựa vào UNIQUE, còn lượt xuất dùng UPDATE có điều kiện và đọc số còn lại trong cùng giao dịch.|The list reads names by ID. Creation relies on UNIQUE and issuing uses a conditional update followed by a read in the same transaction.",
 "Bạn cho phép xuất khi còn 0. Hậu nhận lỗi bảng thay vì thông báo hết hàng.|You issue at zero. Hau gets a constraint error instead of an empty-stock message.~Bạn bỏ qua số dòng sửa. Mã lạ sẽ trả kết quả sai.|You skip row count. Unknown tools give a wrong result.",
 "Thử cả hai ca cùng xin món cuối.|Test both shifts requesting the last item.",{groups:groups(2,3,3)}),
 q("Đổi người giữ vé|Ticket transfer","Yến quản lý vé buổi diễn. Nhân viên cần chuyển vé và ghi lại người nhận, kể cả lúc hai quầy cùng sửa một vé.|Yen runs a concert desk. A transfer must update the owner and record it even when two desks edit the same ticket.",
 "GET /ticket/{n} trả 200 {owner,version} hoặc 404 detail missing.|GET /ticket/{n} returns 200 {owner,version} or 404 detail missing.~POST /ticket/{n}?owner=C&version=1 nhận tên và phiên bản nguyên. Chỉ đổi khi khớp, tăng version, trả 200 {version} mới hoặc 409 detail stale.|POST /ticket/{n}?owner=C&version=1 takes a name and integer version. Update only on a match and return 200 with new {version} or 409 detail stale.~Ghi tên mới vào history trong cùng giao dịch. GET /history trả 200 với danh sách tên theo thứ tự ghi.|Record the new name in history in the same transaction. GET /history returns 200 with names in insertion order.",
 order+`with engine.begin() as c:
    c.execute(text("CREATE TABLE history(name TEXT)"))
@app.get("/ticket/{n}")
def ticket(n:int):
    with Session(engine) as s:
        row=s.execute(text("SELECT owner,version FROM tickets WHERE id=:n"),{"n":n}).mappings().first()
    if row is None:raise HTTPException(404,"missing")
    return row
@app.post("/ticket/{n}")
def transfer(n:int,owner:str,version:int):
    with engine.begin() as c:
        r=c.execute(text("UPDATE tickets SET owner=:owner,version=version+1 WHERE id=:n AND version=:v"),{"n":n,"v":version,"owner":owner})
        if not r.rowcount:raise HTTPException(409,"stale")
        c.execute(text("INSERT INTO history VALUES (:name)"),{"name":owner})
    return {"version":version+1}
@app.get("/history")
def history():
    with Session(engine) as s:return list(s.scalars(text("SELECT name FROM history ORDER BY rowid")))
`,
 [get("/ticket/1",{owner:"A",version:1}),get("/history",[]),post("/ticket/1?owner=C&version=1",{version:2}),get("/ticket/1",{owner:"C",version:2},'client.post("/ticket/1?owner=C&version=1")'),get("/history",["C"],'client.post("/ticket/1?owner=C&version=1")'),error("GET /ticket/8",404,"missing"),error("POST /ticket/1?owner=D&version=1",409,"stale",'client.post("/ticket/1?owner=C&version=1")'),get("/history",["C"],'client.post("/ticket/1?owner=C&version=1")\nclient.post("/ticket/1?owner=D&version=1")')],
 [["AND version=:v",""],["version=version+1","version=version"],["if not r.rowcount","if r.rowcount==0"]],
 "Theo dõi một lượt ghi từ bản cũ đến lịch sử.|Trace a write from version to history.~Lượt bị từ chối có được ghi tên không?|Should a rejected transfer add a name?",
 "Hàm đọc trả chủ và phiên bản. Lượt chuyển chỉ ghi lịch sử sau khi sửa đúng một dòng, rồi commit cả hai việc.|The read returns owner and version. A transfer logs the name only after updating one row and commits both changes.",
 "Bạn bỏ điều kiện phiên bản vì mã vé đã đủ. Yến sẽ mất thay đổi của quầy trước.|You rely on ID alone. Yen loses a previous edit.~Bạn giữ nguyên phiên bản vì chỉ đổi tên. Máy khác vẫn ghi được bản cũ.|You leave version unchanged. Another desk can still write stale data.",
 "PostgreSQL cần cột thứ tự riêng thay cho rowid.|Use an explicit ordering key instead of SQLite rowid on PostgreSQL.",{groups:groups(2,3,3)}),
]);
