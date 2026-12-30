import { lesson,pack,base,get,pieces,chunks,streamOpt,sse,wire } from './_stream.mjs';
const model=base+`log=[]
from contextlib import aclosing
async def model():
    try:
        for word in ["one","two","three"]:
            await asyncio.sleep(1)
            log.append(word)
            yield word
    finally:log.append("stop")
`;
const relay=model+`async def relay():
    async with aclosing(model()) as source:
        async for word in source:
            yield word
@app.get("/words")
def words():
    return StreamingResponse(relay())
`;
const tests=[pieces("/words",[[1,"one"],[2,"two"],[3,"three"]]),chunks("/words",["one"],",leave_after=1"),["log",["one","stop"],'client.pieces("GET","/words",leave_after=1)']];
const opt=streamOpt("/words",["ba chữ one, two, three","one, two and three"]);
export default lesson('fa-7-3-stream-llm', '7.3 Model streams', pack('stream', [
  ["Ba chữ đầu|Three words",
    relay,
    [1,2,3].map(n=>["len(client.pieces('GET','/words',leave_after="+n+"))",n]),
    null,
    opt],
  ["Truyền từng chữ|Word relay",
    relay,
    tests,
    [["yield word\n@app","yield word.upper()\n@app"],["yield word\n@app","await asyncio.sleep(1)\n            yield word\n@app"],["yield word\n@app","yield str(word)\n@app"]],
    opt],
  ["Nguồn bị lỗi|Source failure",
    base.replace("import asyncio","")+`async def source():
    yield "hello"
    raise ValueError("offline")
async def relay():
    try:
        async for word in source():yield f"data: {word}\\n\\n"
    except ValueError:yield "event: error\\ndata: offline\\n\\n"
@app.get("/live")
def live():return StreamingResponse(relay(),media_type="text/event-stream")
`,
    [chunks("/live",["data: hello\n\n","event: error\ndata: offline\n\n"]),chunks("/live",["data: hello\n\n"],",leave_after=1"),["client.get('/live').status_code",200]],
    [["except ValueError:yield","except ValueError:pass #"],["event: error","event: done"],["except ValueError:yield","except ValueError:\n        yield"]],
    streamOpt("/live",["sự kiện hello rồi error","hello followed by error"])],
  ["Phòng nghe trống|Empty room",
    relay,
    tests,
    [["async for word in source:\n            yield word","words=[word async for word in source]\n        for word in words:yield word"],["yield word\n@app","yield word+'!'\n@app"],["yield word\n@app","yield f'{word}'\n@app"]],
    opt]
]));
