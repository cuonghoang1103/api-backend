import { lesson,pack,get,post,error,status,answer } from './_pack.mjs';
const base=`from fastapi import BackgroundTasks
import asyncio
log=[]
async def send(name):
    await asyncio.sleep(2)
    log.append(name)
`;
const route=base+`@app.post("/send/{name}",status_code=202)
def schedule(name:str,tasks:BackgroundTasks):
    tasks.add_task(send,name)
    return {"queued":name}
`;
const sent=name=>["[reply(client.post('/send/"+name+"')),log]",[[202,{queued:name}],[name]]];
export default lesson('fa-6-1-background-tasks', '6.1 Background tasks', pack('job', [
  ["Thư hẹn|Reminder mail",
    route+`@app.get("/log")
def entries():return log
`,
    [answer("/log",[]),answer("/log",["A"],'client.post("/send/A")'),answer("/log",["A","B"],'client.post("/send/A")\nclient.post("/send/B")')],
    null,
    {sample:"GET /log"}],
  ["Lời nhắc lấy đồ|Pickup reminder",
    route,
    [sent("An"),sent("Ly"),["[reply(client.post('/send/A')),caller.now()-t==2]",[[202,{queued:"A"}],true],"t=caller.now()"],
 ["[int(parts[0][0]),log]",[0,["A"]],"parts=client.pieces('POST','/send/A')"]],
    [["tasks.add_task(send,name)","pass"],["tasks.add_task(send,name)","tasks.add_task(send,'An')"],["tasks.add_task(send,name)","tasks.add_task(send,name=name)"]],
    {examples:[["POST /send/An",[202,{queued:"An"}]],["POST /send/Ly",[202,{queued:"Ly"}]]],sample:"POST /send/An",tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi thử POST /send/An để thấy 202 và queued là An.|Save main.py, run fastapi dev, open /docs and try POST /send/An for 202 and queued An."}],
  ["Hai việc sau quầy|Two follow-ups",
    base+`@app.post("/visit/{name}")
def visit(name:str,tasks:BackgroundTasks):
    tasks.add_task(send,name)
    tasks.add_task(send,"print")
    return {"accepted":True}
`,
    [post("/visit/A",{accepted:true}),["log",["A","print"],'client.post("/visit/A")'],["[log,caller.now()-t==4]",[["B","print"],true],"t=caller.now()\nclient.post('/visit/B')"]],
    [["tasks.add_task(send,name)","pass"],["tasks.add_task(send,\"print\")","pass"],["tasks.add_task(send,name)","tasks.add_task(send,name=name)"]]],
  ["Việc thứ hai|Second task",
    `from fastapi import BackgroundTasks
log = []
def deliver(name):
    if name=="bad":raise ValueError("offline")
    log.append(name)
def safe(name):
    try:deliver(name)
    except ValueError:log.append("failed")
@app.post("/notify/{name}")
def notify(name:str,tasks:BackgroundTasks):
    tasks.add_task(safe,name)
    tasks.add_task(log.append,"done")
    return {"accepted":True}
`,
    [post("/notify/ok",{accepted:true}),["log",["failed","done"],'client.post("/notify/bad")'],["log",["ok","done"],'client.post("/notify/ok")']],
    [["tasks.add_task(safe,name)","tasks.add_task(deliver,name)"],["log.append(\"failed\")","pass"],["try:deliver(name)","try:\n        deliver(name)"]]]
]));
