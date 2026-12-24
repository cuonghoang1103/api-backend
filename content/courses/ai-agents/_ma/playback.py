"""⟦Plays back recorded answers of real models, in both languages of the big APIs.|||Phát lại câu trả lời đã ghi của mô hình thật, theo cả hai kiểu API lớn.⟧

uv run playback.py            ⟦then leave it running|||rồi cứ để nó chạy⟧
"""

import hashlib
import json
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import ClassVar

ANSWERS = Path("data/answers.jsonl")
SCRIPTS = Path("data/scripts.json")
CLAUDE, GPT = "/v1/messages", "/v1/chat/completions"
# ⟦fields that do not change what the model reads|||những trường không làm thay đổi điều mô hình đọc⟧
IGNORED = {"stream", "metadata", "user", "store", "service_tier"}


def key(path: str, run: int, body: dict) -> str:
    kept = {name: value for name, value in body.items() if name not in IGNORED}
    text = json.dumps([path, run, kept], sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(text.encode()).hexdigest()[:24]


def split_address(path: str) -> tuple[str, int, str]:
    """⟦/run/3/v1/messages: the third recording of the same question;|||/run/3/v1/messages: bản ghi thứ ba của cùng một câu hỏi;⟧
    ⟦/script/refund/v1/messages: the script, whatever model is named|||/script/refund/v1/messages: kịch bản, bất kể tên mô hình là gì⟧"""
    if path.startswith(("/run/", "/script/")):
        _, kind, which, rest = path.split("/", 3)
        return f"/{rest}", *((int(which), "") if kind == "run" else (1, which))
    return path, 1, ""


def broken_pair(messages: list[dict]) -> str | None:
    """⟦both APIs refuse a call without its result, and the reverse; so do we|||cả hai API đều từ chối lời gọi thiếu kết quả, và ngược lại; ta cũng vậy⟧"""
    open_calls: set[str] = set()
    for message in messages:
        content = message.get("content")
        blocks = content if isinstance(content, list) else []
        results = {b["tool_use_id"] for b in blocks if b["type"] == "tool_result"}
        if message["role"] == "tool":
            results = {message["tool_call_id"]}
        if unknown := results - open_calls:
            return f"a result for {', '.join(sorted(unknown))}, but no such call"
        open_calls -= results
        if message["role"] == "tool":
            continue
        # ⟦several user messages with results in a row count as one|||nhiều tin user liền nhau chỉ chứa kết quả thì tính là một⟧
        only_results = blocks and all(b["type"] == "tool_result" for b in blocks)
        if open_calls and not only_results:
            return f"no result for {', '.join(sorted(open_calls))}"
        open_calls |= {b["id"] for b in blocks if b.get("type") == "tool_use"}
        open_calls |= {c["id"] for c in message.get("tool_calls") or []}
    return f"no result for {', '.join(sorted(open_calls))}" if open_calls else None


def from_script(path: str, body: dict) -> dict:
    """⟦a "model" that we have written ourselves, for trying out the wiring|||một "mô hình" do chính ta viết, để thử đường dây⟧"""
    steps = json.loads(SCRIPTS.read_text("utf-8"))[
        body["model"].split("script-")[1]
    ]
    n = sum(m["role"] == "assistant" for m in body["messages"])
    step = steps[min(n, len(steps) - 1)]
    calls = [
        (f"call_{n}_{i}", *call) for i, call in enumerate(step.get("calls", []))
    ]
    text = step.get("text", "")
    # ⟦one token is about four letters: only an estimate|||một token chừng bốn chữ cái: chỉ là ước lượng⟧
    used = [len(json.dumps(x, ensure_ascii=False)) // 4 for x in (body, step)]
    if path == CLAUDE:
        blocks = [{"type": "text", "text": text}] if text else []
        blocks += [
            {"type": "tool_use", "id": id, "name": name, "input": arguments}
            for id, name, arguments in calls
        ]
        return {
            "id": f"msg_{n}",
            "type": "message",
            "role": "assistant",
            "model": body["model"],
            "content": blocks,
            "stop_reason": "tool_use" if calls else "end_turn",
            "stop_sequence": None,
            "usage": {"input_tokens": used[0], "output_tokens": used[1]},
        }
    message = {"role": "assistant", "content": text or None}
    if calls:
        message["tool_calls"] = [
            {
                "id": id,
                "type": "function",
                "function": {"name": name, "arguments": json.dumps(arguments)},
            }
            for id, name, arguments in calls
        ]
    return {
        "id": f"chat_{n}",
        "object": "chat.completion",
        "created": 0,
        "model": body["model"],
        "choices": [
            {
                "index": 0,
                "message": message,
                "finish_reason": "tool_calls" if calls else "stop",
            }
        ],
        "usage": {
            "prompt_tokens": used[0],
            "completion_tokens": used[1],
            "total_tokens": sum(used),
        },
    }


def recorded() -> dict[str, dict]:
    if not ANSWERS.exists():
        return {}
    lines = ANSWERS.read_text("utf-8").splitlines()
    return {row["key"]: row["answer"] for row in map(json.loads, lines)}


def reply(raw_path: str, body: dict, known: dict[str, dict]) -> tuple[int, dict]:
    path, run, script = split_address(raw_path)
    if script:
        body = body | {"model": f"script-{script}"}
    if path not in (CLAUDE, GPT):
        return 404, error(f"no such address: {path}")
    if problem := broken_pair(body["messages"]):
        return 400, error(problem)
    if "script-" in body["model"]:
        try:
            return 200, from_script(path, body)
        except KeyError as e:
            return 404, error(f"no script {e} in {SCRIPTS}")
    if answer := known.get(key(path, run, body)):
        return 200, answer
    return 404, error(
        "this question has not been recorded. Undo your change, take a model "
        "script-..., or set AGENT_URL and AGENT_KEY to a real provider"
    )


def error(message: str) -> dict:
    return {"type": "error", "error": {"type": "playback", "message": message}}


class Handler(BaseHTTPRequestHandler):
    known: ClassVar[dict[str, dict]] = {}
    log: ClassVar[Path | None] = None

    def do_POST(self) -> None:
        body = json.loads(self.rfile.read(int(self.headers["content-length"])))
        status, answer = reply(self.path, body, self.known)
        if self.log:
            with self.log.open("a", encoding="utf-8") as f:
                f.write(json.dumps(body, ensure_ascii=False) + "\n")
        data = json.dumps(answer, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *arguments: object) -> None:
        pass


if __name__ == "__main__":
    Handler.known = recorded()
    # ⟦uv run playback.py asked.jsonl: write down what was sent|||uv run playback.py asked.jsonl: chép lại những gì đã được gửi⟧
    Handler.log = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    if Handler.log:
        Handler.log.write_text("", "utf-8")
    print(
        f"{len(Handler.known)} recorded answers, http://127.0.0.1:8750", flush=True
    )
    ThreadingHTTPServer(("127.0.0.1", 8750), Handler).serve_forever()
