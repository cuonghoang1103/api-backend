import { lesson,pack,get,post,error,groups } from './_pack.mjs';
const base=`import sqlite3
db=sqlite3.connect(":memory:",check_same_thread=False)
db.execute("CREATE TABLE sales(id INTEGER PRIMARY KEY)")
db.execute("CREATE TABLE outbox(id INTEGER PRIMARY KEY)")
db.commit()
def write_notice(sale_id):
    db.execute("INSERT INTO outbox VALUES (?)",(sale_id,))
def ids(table):
    return [row[0] for row in db.execute("SELECT id FROM "+table+" ORDER BY id")]
`;
const send='client.post("/sale/3")';
const run='client.post("/work")';
export default lesson('fa-6-5-lab', '6.5 Lab: outbox', pack('job', [
  ["Sổ bán và hộp thư|Sales and outbox",
    base+`@app.get("/state")
def state():
    return {"sales":ids("sales"),"outbox":ids("outbox")}
@app.post("/sale/{sale_id}")
def sale(sale_id:int):
    try:
        with db:
            db.execute("INSERT INTO sales VALUES (?)",(sale_id,))
            write_notice(sale_id)
    except sqlite3.IntegrityError as exc:raise HTTPException(409,"duplicate") from exc
    except ValueError as exc:raise HTTPException(503,"offline") from exc
    return {"id":sale_id}
`,
    [get("/state",{sales:[],outbox:[]}),get("/state",{sales:[3],outbox:[3]},send),post("/sale/3",{id:3}),get("/state",{sales:[2,3],outbox:[2,3]},send+'\nclient.post("/sale/2")'),error("POST /sale/3",409,"duplicate",send),error("POST /sale/3",503,"offline","def write_notice(sale_id):raise ValueError()"),get("/state",{sales:[],outbox:[]},"def write_notice(sale_id):raise ValueError()\n"+send)],
    [["write_notice(sale_id)\n    except","pass\n    except"],["            write_notice(sale_id)","            db.commit()\n            write_notice(sale_id)"],["return {\"id\":sale_id}","return dict(id=sale_id)"]],
    {groups:groups(2,2,3)}],
  ["Bản tin thất lạc|Lost acknowledgement",
    `pending=[1,2]
received=[]
lost={1}
def deliver(message_id):
    if message_id not in received:received.append(message_id)
    if message_id in lost:
        lost.remove(message_id)
        return False
    return True
@app.get("/state")
def state():
    return {"pending":pending,"received":received}
@app.post("/work")
def work():
    if not pending:return {"id":None,"done":False}
    message_id=pending[0]
    ok=deliver(message_id)
    if ok:pending.pop(0)
    return {"id":message_id,"done":ok}
`,
    [get("/state",{pending:[1,2],received:[]}),get("/state",{pending:[1,2],received:[1]},run),post("/work",{id:1,done:false}),post("/work",{id:1,done:true},run),get("/state",{pending:[2],received:[1]},run+"\n"+run),post("/work",{id:2,done:true},run+"\n"+run),post("/work",{id:null,done:false},[run,run,run].join("\n")),get("/state",{pending:[],received:[1,2]},[run,run,run].join("\n"))],
    [["if ok:pending.pop(0)","pending.pop(0)"],["if message_id not in received:","if True:"],["pending.pop(0)","pending.remove(message_id)"]],
    {groups:groups(2,3,3)}]
]));
