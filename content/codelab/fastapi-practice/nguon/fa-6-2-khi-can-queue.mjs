import { lesson,pack,get,post,error,status,answer } from './_pack.mjs';
const base=`import sqlite3
db=sqlite3.connect(":memory:",check_same_thread=False)
db.execute("CREATE TABLE jobs(id INTEGER PRIMARY KEY, state TEXT)")
db.executemany("INSERT INTO jobs VALUES (?,?)",[
    (1,"ready"),
    (2,"ready"),
])
db.commit()
`;
const take=base+`@app.post("/take")
def take():
    with db:
        row=db.execute("UPDATE jobs SET state='busy' WHERE id=("
            "SELECT id FROM jobs WHERE state='ready' ORDER BY id LIMIT 1) "
            "RETURNING id").fetchone()
    return {"id":row[0] if row else None}
`;
const once='client.post("/take")';
const calls=[post("/take",{id:1}),post("/take",{id:2},once),post("/take",{id:null},once+"\n"+once)];
export default lesson('fa-6-2-khi-can-queue', '6.2 Queue', pack('job', [
  ["Rút phích|Unplugged",
    `queue=[]
@app.post("/add")
def add():queue.append("print")
@app.post("/restart")
def restart():queue.clear()
@app.get("/size")
def size():return len(queue)
`,
    [answer("/size",0),answer("/size",1,'client.post("/add")'),answer("/size",0,'client.post("/add")\nclient.post("/restart")')],
    null],
  ["Việc chờ in|Print queue",
    base+`@app.post("/add/{job_id}")
def add(job_id:int):
    try:
        with db:db.execute("INSERT INTO jobs VALUES (?,'ready')",(job_id,))
    except sqlite3.IntegrityError as exc:raise HTTPException(409,"duplicate") from exc
    return {"id":job_id}
@app.get("/pending")
def pending():
    return [row[0] for row in db.execute("SELECT id FROM jobs WHERE state='ready' ORDER BY id")]
`,
    [post("/add/3",{id:3}),get("/pending",[1,2,3],'client.post("/add/3")'),error("POST /add/1",409,"duplicate"),get("/pending",[1,2])],
    [["'ready')\",(job_id,","'busy')\",(job_id,"],["409","500"],["return {\"id\":job_id}","return dict(id=job_id)"]]],
  ["Nhận việc|Claim a job",
    take,
    [...calls,["[r.json()['id'] for r in client.together(('POST','/take'),('POST','/take'))]",[1,2]]],
    [["state='busy'","state='ready'"],["ORDER BY id","ORDER BY id DESC"],["row[0] if row else None","None if row is None else row[0]"]]],
  ["Máy in bận|Busy printer",
    take,
    calls,
    [["WHERE state='ready'","WHERE 1=1"],["state='busy'","state='ready'"],["ORDER BY id LIMIT","ORDER BY id ASC LIMIT"]]]
]));
