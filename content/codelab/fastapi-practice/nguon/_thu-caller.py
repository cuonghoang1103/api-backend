import asyncio
import caller
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.testclient import TestClient

app = FastAPI()
log = []


@app.websocket("/echo")
async def echo(ws: WebSocket):
    await ws.accept()
    try:
        await ws.send_text(await ws.receive_text())
        await asyncio.sleep(5)
        await ws.send_json(await ws.receive_json())
        await ws.receive_text()
    except WebSocketDisconnect as exc:
        log.append(exc.code)


@app.websocket("/gate")
async def gate(ws: WebSocket):
    if ws.query_params.get("open") != "yes":
        await ws.close(1008)
        return
    await ws.accept()
    await ws.send_text(ws.headers["x-room"])
    await ws.close(1001)


with TestClient(app) as client:
    start = caller.now()
    with client.websocket_connect("/echo") as ws:
        ws.send_text("chào")
        assert ws.receive_text() == "chào"
        ws.send_json({"n": 2})
        assert ws.receive_json() == {"n": 2}
        assert caller.now() - start == 5
        ws.close(1002)
    assert log == [1002]
    try:
        with client.websocket_connect("/gate"):
            raise AssertionError("accepted")
    except WebSocketDisconnect as exc:
        assert exc.code == 1008
    with client.websocket_connect("/gate?open=yes", headers={"X-Room": "A"}) as ws:
        assert ws.receive_text() == "A"
        try:
            ws.receive_text()
            raise AssertionError("still connected")
        except WebSocketDisconnect as exc:
            assert exc.code == 1001
print("OK: text, JSON, clock, disconnect, refusal, query, headers, server close")
