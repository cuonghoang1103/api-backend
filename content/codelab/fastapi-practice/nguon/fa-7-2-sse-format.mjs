import { lesson,pack,base,get,pieces,chunks,streamOpt,sse,wire } from './_stream.mjs';
const code=base.replace("import asyncio","")+wire+`async def events():
    for event_id,word in enumerate(["red","blue"],1):
        yield frame(event_id,word)
@app.get("/colors")
def colors():
    return StreamingResponse(events(),media_type="text/event-stream")
`;
const frames=[sse("red",1),sse("blue",2)];
const checks=[chunks("/colors",frames),chunks("/colors",[frames[0]],",leave_after=1"),["client.get('/colors').headers['content-type'].split(';')[0]","text/event-stream"]];
export default lesson('fa-7-2-sse-format', '7.2 SSE frames', pack('stream', [
  ["Bảng màu|Colour board",
    code,
    [chunks("/colors",frames),chunks("/colors",[frames[0]],",leave_after=1"),chunks("/colors",[sse("red",1)],"","def frame(event_id,word):return f'id: {event_id}\\ndata: {word}\\n\\n'\norig=events\nasync def events():yield frame(1,'red')")],
    null,
    {sample:"GET /colors"}],
  ["Bảng chuyển màu|Colour changes",
    code,
    checks,
    [["data: {word}","value: {word}"],["id: {event_id}","id: 1"],["enumerate([\"red\",\"blue\"],1)","enumerate(('red','blue'),start=1)"]],
    streamOpt("/colors",["hai sự kiện red và blue","two events red and blue"])],
  ["Nhịp trực|Heartbeat",
    base+`async def pulse():
    for _ in range(2):
        await asyncio.sleep(2)
        yield ": ping\\n\\n"
    yield "data: done\\n\\n"
@app.get("/pulse")
def feed():
    return StreamingResponse(pulse(),media_type="text/event-stream")
`,
    [pieces("/pulse",[[2,": ping\n\n"],[4,": ping\n\n"],[4,"data: done\n\n"]]),chunks("/pulse",[": ping\n\n"],",leave_after=1"),["client.get('/pulse').status_code",200]],
    [["sleep(2)","sleep(1)"],[": ping","data: ping"],["range(2)","(1,2)"]],
    streamOpt("/pulse",["hai nhịp và done","two heartbeats and done"])],
  ["Mất dấu kết|Missing boundary",
    code,
    checks,
    [["{word}\\n\\n","{word}\\n"],["text/event-stream","text/plain"],["{word}\\n\\n","{word}\\n\" + \"\\n"]],
    streamOpt("/colors",["red và blue","red and blue"])]
]));
