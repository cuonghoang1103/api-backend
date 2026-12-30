import { lesson,pack,base,get,post,pieces,chunks,streamOpt,sse,wire,groups } from './_stream.mjs';
const seq=base.replace("import asyncio","import json")+wire+`from fastapi import Header
events=[]
@app.post("/add/{word}")
def add(word:str):
    events.append(word)
    return {"id":len(events)}
@app.get("/stream")
def stream(last_event_id:int=Header(0)):
    async def feed():
        for event_id,word in enumerate(events,1):
            if event_id>last_event_id:
                yield frame(event_id,json.dumps(word))
    return StreamingResponse(feed(),media_type="text/event-stream")
`;
const add='client.post("/add/Sun")';
const later=add+'\nclient.post("/add/Moon")';
const first=sse('"Sun"',1), second=sse('"Moon"',2);
const opt=streamOpt("/stream",["dòng rỗng khi chưa thêm tin","an empty stream before adding messages"]);
export default lesson('fa-7-6-lab', '7.6 Lab: replay and shutdown', pack('stream', [
  ["Bản tin nhà ga|Station bulletin",
    seq,
    [get("/stream",""),chunks("/stream",[first], "",add),post("/add/Sun",{id:1}),post("/add/Moon",{id:2},add),chunks("/stream",[first,second],"",later),chunks("/stream",[second],',headers={"Last-Event-ID":"1"}',later),chunks("/stream",[],',headers={"Last-Event-ID":"2"}',later),chunks("/stream",[second],',headers={"Last-Event-ID":"1"}',later+'\nclient.pieces("GET","/stream",leave_after=1)')],
    [["event_id>last_event_id","event_id>=last_event_id"],["json.dumps(word)","word"],["enumerate(events,1)","enumerate(events,start=1)"]],
    {...opt,groups:groups(2,3,3)}],
  ["Buổi đọc thơ|Poetry reading",
    base+wire+`log=[]
async def source(fail):
    for event_id,word in enumerate(["one","two","three"],1):
        await asyncio.sleep(1)
        if fail and event_id==2:raise ValueError("offline")
        log.append(word)
        yield frame(event_id,word)
async def relay(fail):
    try:
        async for item in source(fail):yield item
        yield "event: done\\ndata: ok\\n\\n"
    except ValueError:yield "event: error\\ndata: offline\\n\\n"
    finally:log.append("stop")
@app.get("/poem")
def poem(fail:bool=False):
    return StreamingResponse(relay(fail),media_type="text/event-stream")
`,
    [chunks("/poem",[sse("one",1),sse("two",2),sse("three",3),"event: done\ndata: ok\n\n"]),pieces("/poem",[[1,sse("one",1)]],",leave_after=1"),["client.get('/poem').status_code",200],["log",["one","two","three","stop"],'client.get("/poem")'],chunks("/poem?fail=true",[sse("one",1),"event: error\ndata: offline\n\n"]),["log",["one","stop"],'client.get("/poem?fail=true")'],["log",["one","stop"],'client.pieces("GET","/poem",leave_after=1)'],["log",["one","two","stop"],'client.pieces("GET","/poem",leave_after=2)']],
    [["event: error","event: done"],["finally:log.append(\"stop\")","finally:pass"],["await asyncio.sleep(1)","await asyncio.sleep(1.0)"]],
    {...streamOpt("/poem",["ba chữ rồi done","three words and done"]),groups:groups(2,2,4)}]
]));
