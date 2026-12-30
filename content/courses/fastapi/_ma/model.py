"""⟦A pretend language model. It costs nothing, but it has a meter.|||Một mô hình ngôn ngữ giả. Không tốn tiền, nhưng có đồng hồ đếm.⟧

⟦model.start() lets it run along inside your own program, at http://127.0.0.1:9000|||model.start() cho nó chạy ké trong chương trình của bạn, ở http://127.0.0.1:9000⟧

POST /v1/complete  {"prompt": "…"}   ⟦an SSE stream|||một dòng SSE⟧
    data: {"text": "Your "}          ⟦one word every 0.1 seconds|||mỗi 0,1 giây một từ⟧
    data: {"stop": "end", "tokens": 12}
GET  /meter        {"tokens": 12, "open": 0}     DELETE /meter

GET  /last         {"prompt": "…"}   ⟦what it was sent last|||thứ nó nhận được lần cuối⟧

⟦Words in the last line of the prompt change its mood:|||Vài từ trong dòng cuối của lời nhắc làm nó đổi tính:⟧
    long     ⟦does not stop by itself|||không tự dừng⟧
    busy     ⟦answers 503|||trả 503⟧
    freeze   ⟦falls silent after five words|||im bặt sau năm từ⟧
    cut      ⟦the line breaks after five words|||đứt dây sau năm từ⟧
"""

import asyncio
import json
import threading
import time
from itertools import cycle

import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

PORT = 9000
URL = f"http://127.0.0.1:{PORT}"
ANSWER = "Your parcel is on the truck and will be with you today before six ."
WORDS = ANSWER.split()
app = FastAPI()
meter = {"tokens": 0, "open": 0}
last = {"prompt": ""}


class Question(BaseModel):
    prompt: str


async def speak(prompt: str):
    meter["open"] += 1
    prompt = prompt.rpartition("\n")[2]  # ⟦the newest question|||câu hỏi mới nhất⟧
    try:
        words = cycle(WORDS) if "long" in prompt else WORDS
        for number, word in enumerate(words, 1):
            await asyncio.sleep(0.1)
            if number == 6 and "cut" in prompt:
                raise ConnectionError("the pretend model has fallen over")
            if number == 6 and "freeze" in prompt:
                await asyncio.sleep(3600)
            meter["tokens"] += 1
            yield f"data: {json.dumps({'text': word + ' '})}\n\n"
        yield f"data: {json.dumps({'stop': 'end', 'tokens': len(WORDS)})}\n\n"
    finally:
        meter["open"] -= 1


@app.post("/v1/complete")
async def complete(question: Question):
    last["prompt"] = question.prompt
    if "busy" in question.prompt.rpartition("\n")[2]:
        raise HTTPException(503, "too many questions at the moment")
    answer = speak(question.prompt)
    return StreamingResponse(answer, media_type="text/event-stream")


@app.get("/last")
async def read_last() -> dict:
    return last


@app.get("/meter")
async def read() -> dict:
    return meter


@app.delete("/meter")
async def clear() -> dict:
    meter["tokens"] = 0
    return meter


def start(port: int = PORT) -> None:
    config = uvicorn.Config(app, port=port, log_level="critical")
    server = uvicorn.Server(config)
    threading.Thread(target=server.run, daemon=True).start()
    for _ in range(100):
        if server.started:
            return
        time.sleep(0.05)
    raise RuntimeError(f"port {port} is not free")
