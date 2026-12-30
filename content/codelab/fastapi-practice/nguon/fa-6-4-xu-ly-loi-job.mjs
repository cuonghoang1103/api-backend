import { lesson,pack,get,post,error,status,answer } from './_pack.mjs';
const base=`import asyncio
import lab_clock as caller
log=[]
async def deliver(attempt):
    log.append(attempt)
    return attempt>=3
`;
const retry=base+`@app.post("/send")
async def send():
    start=caller.now()
    for attempt in range(1,4):
        if await deliver(attempt):return {"sent":True,"seconds":int(caller.now()-start)}
        if attempt<3:await asyncio.sleep(2**attempt)
    return {"sent":False,"seconds":int(caller.now()-start)}
`;
const tests=[post("/send",{sent:true,seconds:6}),["[reply(client.post('/send')),log]",[[200,{sent:false,seconds:6}],[1,2,3]],"async def deliver(attempt):\n    log.append(attempt)\n    return False"],post("/send",{sent:true,seconds:0},"async def deliver(attempt):return True")];
export default lesson('fa-6-4-xu-ly-loi-job', '6.4 Retries', pack('job', [
  ["Ba lượt gọi|Three attempts",
    retry,
    [["client.post('/send').json()['seconds']",6],["client.post('/send').json()['seconds']",0,"async def deliver(attempt):return True"],["client.post('/send').json()['seconds']",2,"async def deliver(attempt):return attempt==2"]],
    null,
    {sample:"POST /send"}],
  ["Lỗi địa chỉ|Address failure",
    `log = []
@app.post("/mail/{kind}")
def mail(kind:str):
    state={"bad":"dead","ok":"sent","busy":"retry"}[kind]
    log.append(state)
    return {"state":state}
`,
    [post("/mail/ok",{state:"sent"}),post("/mail/bad",{state:"dead"}),post("/mail/busy",{state:"retry"}),["log",["dead"],'client.post("/mail/bad")']],
    [["\"bad\":\"dead\"","\"bad\":\"retry\""],["log.append(state)","pass"],["return {\"state\":state}","return dict(state=state)"]]],
  ["Máy nhận bận|Busy receiver",
    retry,
    tests,
    [["range(1,4)","range(1,3)"],["2**attempt","2"],["2**attempt","1<<attempt"]]],
  ["Lần nghỉ thừa|Extra delay",
    retry,
    tests,
    [["if attempt<3:","if True:"],["range(1,4)","range(1,5)"],["if attempt<3:","if attempt!=3:"]]]
]));
