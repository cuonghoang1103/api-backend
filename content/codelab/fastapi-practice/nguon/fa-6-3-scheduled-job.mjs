import { lesson,pack,get,post,error,status,answer } from './_pack.mjs';
const clock=`import asyncio
import lab_clock as caller
async def tick(seconds):
    await asyncio.sleep(seconds)
    return int(caller.now())
`;
const once=`runs = set()
log = []
@app.post("/run/{day}")
def run(day:int):
    if day not in runs:
        runs.add(day)
        log.append(day)
    return {"count":len(log)}
`;
const calls=[post("/run/1",{count:1}),post("/run/1",{count:1},'client.post("/run/1")'),post("/run/2",{count:2},'client.post("/run/1")')];
export default lesson('fa-6-3-scheduled-job', '6.3 Scheduling', pack('job', [
  ["Ba đồng hồ|Three clocks",
    `log = []
@app.post("/tick/{workers}")
def fire(workers:int):
    for _ in range(workers):log.append("mail")
    return len(log)
`,
    [1,2,3].map(n=>["client.post('/tick/"+n+"').json()",n]),
    null,
    {sample:"POST /tick/1"}],
  ["Lời nhắc mỗi ngày|Daily reminder",
    once,
    calls,
    [["if day not in runs:","if True:"],["runs.add(day)","pass"],["if day not in runs:","if day not in log:"]]],
  ["Đèn bật đúng giờ|Lights on time",
    clock+`start=caller.now()
@app.get("/light")
async def light(wait:int):
    await tick(wait)
    return {"on":caller.now()-start>=3}
`,
    [get("/light?wait=2",{on:false}),get("/light?wait=3",{on:true}),get("/light?wait=1",{on:true},'client.get("/light?wait=2")')],
    [[">=3",">3"],["caller.now()-start","wait"],["await tick(wait)","await asyncio.sleep(wait)"]]],
  ["Chạy bù|Catch-up run",
    once,
    [...calls,["log",[1,2],"client.post('/run/1')\nclient.post('/run/1')\nclient.post('/run/2')"]],
    [["if day not in runs:","if True:"],["runs.add(day)","runs.clear()"],["len(log)","len(runs)"]]]
]));
