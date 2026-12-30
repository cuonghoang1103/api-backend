import { lesson,pack,base,get,pieces,chunks,streamOpt,sse,wire } from './_stream.mjs';
const csv=base+`async def rows(ticket_count):
    yield "id\\n"
    for ticket_id in range(ticket_count):
        await asyncio.sleep(1)
        yield f"{ticket_id}\\n"
@app.get("/csv")
def export(n:int=2):
    return StreamingResponse(rows(n),media_type="text/csv")
`;
const calls=[chunks("/csv",["id\n","0\n","1\n"]),chunks("/csv?n=0",["id\n"]),pieces("/csv?n=1",[[0,"id\n"],[1,"0\n"]])];
export default lesson('fa-7-1-streamingresponse', '7.1 Streaming responses', pack('stream', [
  ["Tệp điểm danh|Attendance file",
    csv,
    [pieces("/csv?n=0",[[0,"id\n"]]),pieces("/csv?n=1",[[0,"id\n"],[1,"0\n"]]),pieces("/csv",[[0,"id\n"],[1,"0\n"],[2,"1\n"]])],
    null,
    {sample:"GET /csv"}],
  ["Bảng số vé|Ticket CSV",
    csv,
    [...calls,["client.get('/csv').headers['content-type'].split(';')[0]","text/csv"]],
    [["yield \"id\\n\"","pass"],["range(ticket_count)","range(ticket_count+1)"],["yield f\"{ticket_id}\\n\"","yield str(ticket_id)+'\\n'"]],
    {...streamOpt("/csv",["ba dòng id, 0, 1","three lines id, 0, 1"])}],
  ["Dừng đọc|Stop reading",
    base+`log=[]
async def levels():
    try:
        for level in range(3):
            yield str(level)
            await asyncio.sleep(1)
    finally:log.append("close")
@app.get("/levels")
def view():
    return StreamingResponse(levels())
`,
    [pieces("/levels",[[0,"0"],[1,"1"],[2,"2"]]),chunks("/levels",["0"],",leave_after=1"),["log",["close"],'client.pieces("GET","/levels",leave_after=1)'],["log",["close"],'client.get("/levels")']],
    [["finally:log.append(\"close\")","finally:pass"],["range(3)","range(4)"],["yield str(level)","yield f'{level}'"]],
    {...streamOpt("/levels",["chuỗi 012","012"]),}],
  ["Bản xuất bị gom|Buffered export",
    csv,
    calls,
    [["return StreamingResponse(rows(n),media_type=\"text/csv\")","return StreamingResponse(iter(['id\\n'+''.join(f'{ticket_id}\\n' for ticket_id in range(n))]))"],["await asyncio.sleep(1)","pass"],["yield f\"{ticket_id}\\n\"","yield str(ticket_id)+'\\n'"]],
    {...streamOpt("/csv",["ba dòng id, 0, 1","three lines id, 0, 1"])}]
]));
