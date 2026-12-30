import { lesson,pack,base,get,pieces,chunks,streamOpt,sse,wire } from './_stream.mjs';
const code=base.replace("import asyncio","")+wire+`from fastapi import Header
words=["open","ready","done"]
@app.get("/news")
def news(last_event_id:int=Header(0)):
    async def send():
        for event_id,word in enumerate(words,1):
            if event_id>last_event_id:yield frame(event_id,word)
    return StreamingResponse(send(),media_type="text/event-stream")
`;
const frames=["open","ready","done"].map((s,i)=>sse(s,i+1));
const resume=n=>',headers={"Last-Event-ID":"'+n+'"}';
const checks=[chunks("/news",frames),chunks("/news",frames.slice(1),resume(1)),chunks("/news",[],resume(3))];
const opt=streamOpt("/news",["open, ready và done","open, ready and done"]);
export default lesson('fa-7-4-frontend-sse', '7.4 Reconnecting', pack('stream', [
  ["Bảng tin trở lại|Reconnected board",
    code,
    [0,1,3].map(n=>["len(client.pieces('GET','/news'"+resume(n)+"))",3-n]),
    null,
    opt],
  ["Quầy khám|Clinic updates",
    code,
    checks,
    [[">last_event_id",">=last_event_id"],["Header(0)","Header(1)"],["enumerate(words,1)","enumerate(words,start=1)"]],
    opt],
  ["Tách gói tin|Split frames",
    `from pydantic import BaseModel
class Input(BaseModel):
    parts:list[str]
@app.post("/parse")
def parse(form:Input):
    frames="".join(form.parts).split("\\n\\n")[:-1]
    return [line[6:] for frame in frames for line in frame.splitlines() if line.startswith("data: ")]
`,
    [['POST /parse {"parts":["da","ta: A\\n\\n"]}',[200,["A"]]],['POST /parse {"parts":[": ping\\n\\ndata: B"]}',[200,[]]],['POST /parse {"parts":["data: A\\n\\ndata: B\\n\\n"]}',[200,["A","B"]]]],
    [["[:-1]",""],["\"\".join(form.parts)","\" \".join(form.parts)"],["line[6:]","line.removeprefix('data: ')"]]],
  ["Tin phát lại|Repeated news",
    code,
    checks,
    [[">last_event_id",">=last_event_id"],["event_id>last_event_id","True"],["event_id>last_event_id","last_event_id<event_id"]],
    opt]
]));
