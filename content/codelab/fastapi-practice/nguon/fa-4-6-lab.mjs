import { lesson, make, init,get,post,error,groups } from './_short.mjs';
const q=make('db');
const base=init("CREATE TABLE tools(id INTEGER PRIMARY KEY, name TEXT UNIQUE, qty INTEGER CHECK(qty>=0))","INSERT INTO tools VALUES (1,'Saw',2),(2,'Drill',1)");
const order=init("CREATE TABLE tickets(id INTEGER PRIMARY KEY, version INTEGER, owner TEXT)","INSERT INTO tickets VALUES (1,1,'A'),(2,1,'B')");
export default lesson('fa-4-6-lab', '4.6 Lab: stock', [
  q("Kho dụng cụ|Tool stock",
    base+`from sqlalchemy.exc import IntegrityError
@app.get("/tools")
def tools():
    with Session(engine) as session:
        return list(session.scalars(text("SELECT name FROM tools ORDER BY id")))
@app.post("/tools/{name}")
def add(name:str):
    try:
        with engine.begin() as connection:
            connection.execute(text("INSERT INTO tools(name,qty) VALUES (:name,1)"),{"name":name})
    except IntegrityError as exc:raise HTTPException(409,"duplicate") from exc
    return {"name":name}
@app.post("/take/{name}")
def take(name:str):
    with engine.begin() as connection:
        result=connection.execute(text("UPDATE tools SET qty=qty-1 WHERE name=:name AND qty>0"),{"name":name})
        if not result.rowcount:raise HTTPException(409,"empty")
        return {"left":connection.scalar(text("SELECT qty FROM tools WHERE name=:name"),{"name":name})}
`,
    [get("/tools",["Saw","Drill"]),get("/tools",["Saw","Drill","File"],'client.post("/tools/File")'),post("/tools/File",{name:"File"}),post("/take/Saw",{left:1}),post("/take/Drill",{left:0}),error("POST /tools/Saw",409,"duplicate"),error("POST /take/Drill",409,"empty",'client.post("/take/Drill")'),error("POST /take/Key",409,"empty")],
    [["qty>0","qty>=0"],["if not result.rowcount","if False"],["return {\"name\":name}","return dict(name=name)"]],
    {groups:groups(2,3,3)}),
  q("Đổi người giữ vé|Ticket transfer",
    order+`with engine.begin() as connection:
    connection.execute(text("CREATE TABLE history(name TEXT)"))
@app.get("/ticket/{ticket_id}")
def ticket(ticket_id:int):
    with Session(engine) as session:
        row=session.execute(text("SELECT owner,version FROM tickets WHERE id=:ticket_id"),{"ticket_id":ticket_id}).mappings().first()
    if row is None:raise HTTPException(404,"missing")
    return row
@app.post("/ticket/{ticket_id}")
def transfer(ticket_id:int,owner:str,version:int):
    with engine.begin() as connection:
        result=connection.execute(text("UPDATE tickets SET owner=:owner,version=version+1 "
             "WHERE id=:ticket_id AND version=:version"),{"ticket_id":ticket_id,"version":version,"owner":owner})
        if not result.rowcount:raise HTTPException(409,"stale")
        connection.execute(text("INSERT INTO history VALUES (:name)"),{"name":owner})
    return {"version":version+1}
@app.get("/history")
def history():
    with Session(engine) as session:return list(session.scalars(text("SELECT name FROM history ORDER BY rowid")))
`,
    [get("/ticket/1",{owner:"A",version:1}),get("/history",[]),post("/ticket/1?owner=C&version=1",{version:2}),get("/ticket/1",{owner:"C",version:2},'client.post("/ticket/1?owner=C&version=1")'),get("/history",["C"],'client.post("/ticket/1?owner=C&version=1")'),error("GET /ticket/8",404,"missing"),error("POST /ticket/1?owner=D&version=1",409,"stale",'client.post("/ticket/1?owner=C&version=1")'),get("/history",["C"],'client.post("/ticket/1?owner=C&version=1")\nclient.post("/ticket/1?owner=D&version=1")')],
    [["AND version=:version",""],["version=version+1","version=version"],["if not result.rowcount","if result.rowcount==0"]],
    {groups:groups(2,3,3)})
]);
