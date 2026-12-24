"""⟦Sends one request and shows the answer. The same on Windows, macOS and Linux.|||Gửi một yêu cầu rồi hiện câu trả lời. Windows, macOS và Linux đều như nhau.⟧

uv run ask.py /parcels/SM-2001
uv run ask.py /parcels depot==HN limit==3           ⟦query: ==|||truy vấn: ==⟧
uv run ask.py POST /parcels receiver=Lan weight_kg:=2.5   ⟦JSON: = text, := other|||JSON: = chữ, := kiểu khác⟧
uv run ask.py /parcels X-User:C01                   ⟦header: one colon|||header: một dấu hai chấm⟧
uv run ask.py POST /parcels --raw "{not json"       ⟦exactly these bytes|||đúng những byte này⟧
-v  ⟦shows all headers of the answer|||hiện mọi header của câu trả lời⟧
"""

import json
import os
import re
import sys

import httpx2

URL = os.environ.get("API", "http://127.0.0.1:8000")
METHODS = {"GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"}


def request(words: list[str]) -> httpx2.Request:
    method = words.pop(0) if words[0] in METHODS else "GET"
    path, params, headers, body, raw = words.pop(0), [], {}, {}, None
    while words:
        word = words.pop(0)
        if word == "--raw":
            raw = words.pop(0)
        elif found := re.match(r"([\w.-]+)(==|:=|=|:)(.*)", word, re.DOTALL):
            name, sign, value = found.groups()
            if sign == "==":
                params.append((name, value))
            elif sign == ":=":
                body[name] = json.loads(value)
            elif sign == "=":
                body[name] = value
            else:
                headers[name] = value
        else:
            sys.exit(f"I do not understand {word!r}")
    if raw is None and body:
        raw = json.dumps(body, ensure_ascii=False)
    if raw is not None:
        headers.setdefault("content-type", "application/json")
    if params:
        return httpx2.Request(
            method, URL + path, params=params, headers=headers, content=raw
        )
    return httpx2.Request(method, URL + path, headers=headers, content=raw)


def show(answer: httpx2.Response, everything: bool) -> None:
    print(answer.status_code, answer.reason_phrase)
    for name, value in answer.headers.items():
        if everything or name in ("location", "allow", "retry-after"):
            print(f"{name}: {value}")
    try:
        print(json.dumps(answer.json(), ensure_ascii=False, indent=2))
    except ValueError:
        print(answer.text)


if __name__ == "__main__":
    words = [word for word in sys.argv[1:] if word != "-v"]
    if not words:
        sys.exit(__doc__)
    with httpx2.Client(timeout=httpx2.Timeout(30, connect=3)) as client:
        try:
            show(client.send(request(words)), "-v" in sys.argv)
        except httpx2.ConnectError:
            sys.exit(f"nobody answers at {URL}; is the server running?")
        except httpx2.TimeoutException:
            # ⟦after a mistake in your file, fastapi dev keeps the port but is silent|||tệp có lỗi thì fastapi dev vẫn giữ cổng nhưng im lặng⟧
            sys.exit(
                f"no answer from {URL}; look at the first terminal, "
                "your program may have an error"
            )
