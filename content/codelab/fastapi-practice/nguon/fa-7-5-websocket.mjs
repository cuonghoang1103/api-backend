import { lesson,pack,get,pieces,chunks,streamOpt,sse,wire } from './_stream.mjs';
const base=`from fastapi import WebSocket,WebSocketDisconnect
log=[]

`;
const ask="def ask(text,path=\"/talk\"):\n    with client.websocket_connect(path) as ws:\n        ws.send_text(text)\n        return ws.receive_text()";
const quote="from fastapi import WebSocketDisconnect\n\ndef quote(value):\n    try:\n        with client.websocket_connect(\"/count\") as ws:\n            ws.send_json({\"seats\":value})\n            return ws.receive_json()\n    except WebSocketDisconnect as exc:return exc.code";
const code=base+`@app.websocket("/talk")
async def talk(connection:WebSocket):
    await connection.accept()
    try:
        while True:
            message=await connection.receive_text()
            await connection.send_text("reply:"+message)
    except WebSocketDisconnect:log.append("closed")
`;
const tests=[['ask("hi")',"reply:hi"],['ask("bye")',"reply:bye"],["log",["closed"],'ask("hi")']];
const opts={setup:ask,localCode:`from fastapi.testclient import TestClient
from main import app
with TestClient(app) as client:
    with client.websocket_connect("/talk") as ws:
        ws.send_text("hi")
        print(ws.receive_text())
`,tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs để xem các đường HTTP rồi chạy python try_api.py để thấy reply:hi.|Save main.py, run fastapi dev, open /docs for HTTP routes and run python try_api.py to see reply:hi."};
export default lesson('fa-7-5-websocket', '7.5 WebSocket', pack('stream', [
  ["Bộ đàm|Radio link",
    code,
    [...tests.slice(0,2),['ask("A")',"reply:A"]],
    null,
    opts],
  ["Quầy đối đáp|Reply desk",
    code,
    [...tests,["messages",["reply:a","reply:b"],'with client.websocket_connect("/talk") as ws:\n    messages=[]\n    for text in ["a","b"]:\n        ws.send_text(text)\n        messages.append(ws.receive_text())']],
    [["\"reply:\"+message","message"],["log.append(\"closed\")","pass"],["\"reply:\"+message","f'reply:{message}'"]],
    opts],
  ["Bộ đếm vé|Ticket counter",
    `from fastapi import WebSocket
from pydantic import BaseModel,Field,ValidationError
class Order(BaseModel):
    seats:int=Field(gt=0,strict=True)
@app.websocket("/count")
async def count(connection:WebSocket):
    await connection.accept()
    try:order=Order.model_validate(await connection.receive_json())
    except ValidationError:
        await connection.close(1008)
        return
    await connection.send_json({"tickets":order.seats*2})

`,
    [["quote(2)",{tickets:4}],["quote(0)",1008],["quote(True)",1008],["quote(4)",{tickets:8}]],
    [["gt=0","ge=0"],["strict=True","strict=False"],["order.seats*2","2*order.seats"]],
    {...opts,setup:quote,localCode:opts.localCode.replace('/talk','/count').replace('ws.send_text("hi")','ws.send_json({"seats":2})').replace('receive_text','receive_json'),tryIt:'Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi chạy python try_api.py để thấy tickets bằng 4.|Save main.py, run fastapi dev, open /docs and run python try_api.py to see tickets equal to 4.'}],
  ["Khách rời phòng|Leaving the room",
    code,
    tests,
    [["log.append(\"closed\")","pass"],["\"reply:\"+message","message"],["log.append(\"closed\")","log.extend(['closed'])"]],
    opts]
]));
