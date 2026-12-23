"""⟦The only file that knows how Claude and GPT want to be spoken to.|||Tệp duy nhất biết phải nói chuyện với Claude và GPT theo kiểu nào.⟧"""

import json
import os
from dataclasses import dataclass, field

import httpx

from tools import Tool

URL = os.environ.get("AGENT_URL", "http://127.0.0.1:8750")
MODEL = os.environ.get("AGENT_MODEL", "claude-haiku-5-5")


@dataclass(frozen=True)
class Call:
    id: str
    name: str
    arguments: dict


@dataclass(frozen=True)
class Result:
    call: Call
    text: str
    error: bool = False


@dataclass(frozen=True)
class Turn:
    """⟦what the model has said once: text, or tools it wants, or both|||một lần mô hình lên tiếng: chữ, hoặc tool nó muốn dùng, hoặc cả hai⟧"""

    text: str
    calls: list[Call] = field(default_factory=list)
    tokens_in: int = 0
    tokens_out: int = 0
    cut: bool = False
    # ⟦the answer exactly as it came: it has to be sent back like this|||câu trả lời đúng như lúc nhận: phải gửi trả lại y như vậy⟧
    raw: object = None


# ⟦history: a text of a person, a turn of the model, or the results of its calls|||lịch sử: chữ của người, một lượt của mô hình, hoặc kết quả các lời gọi⟧
type History = list[str | Turn | list[Result]]


def post(path: str, body: dict, headers: dict) -> dict:
    answer = httpx.post(f"{URL}{path}", json=body, headers=headers, timeout=60)
    if answer.status_code != 200:
        raise RuntimeError(
            f"{answer.status_code}: {answer.json()['error']['message']}"
        )
    return answer.json()


def ask_claude(name: str, system: str, history: History, tools: list[Tool]) -> Turn:
    messages = []
    for item in history:
        if isinstance(item, str):
            messages.append({"role": "user", "content": item})
        elif isinstance(item, Turn):
            messages.append({"role": "assistant", "content": item.raw})
        else:
            results = [
                {
                    "type": "tool_result",
                    "tool_use_id": r.call.id,
                    "content": r.text,
                    "is_error": r.error,
                }
                for r in item
            ]
            messages.append({"role": "user", "content": results})
    said = post(
        "/v1/messages",
        {
            "model": name,
            "max_tokens": 2000,
            "system": system,
            "messages": messages,
            "tools": [
                {
                    "name": tool.name,
                    "description": tool.description,
                    "input_schema": tool.schema,
                }
                for tool in tools
            ],
        },
        {
            "x-api-key": os.environ.get("AGENT_KEY", "none"),
            "anthropic-version": "2023-06-01",
        },
    )
    blocks = said["content"]
    return Turn(
        "".join(b["text"] for b in blocks if b["type"] == "text"),
        [
            Call(b["id"], b["name"], b["input"])
            for b in blocks
            if b["type"] == "tool_use"
        ],
        said["usage"]["input_tokens"],
        said["usage"]["output_tokens"],
        said["stop_reason"] == "max_tokens",
        blocks,
    )


def ask_gpt(name: str, system: str, history: History, tools: list[Tool]) -> Turn:
    messages = [{"role": "system", "content": system}]
    for item in history:
        if isinstance(item, str):
            messages.append({"role": "user", "content": item})
        elif isinstance(item, Turn):
            messages.append(item.raw)
        else:
            # ⟦here every result is a message of its own, and errors are plain text|||ở đây mỗi kết quả là một tin riêng, và lỗi chỉ là chữ thường⟧
            messages += [
                {"role": "tool", "tool_call_id": r.call.id, "content": r.text}
                for r in item
            ]
    said = post(
        "/v1/chat/completions",
        {
            "model": name,
            "messages": messages,
            "tools": [
                {
                    "type": "function",
                    "function": {
                        "name": tool.name,
                        "description": tool.description,
                        "parameters": tool.schema,
                    },
                }
                for tool in tools
            ],
        },
        {"authorization": f"Bearer {os.environ.get('AGENT_KEY', 'none')}"},
    )
    choice = said["choices"][0]
    message = choice["message"]
    calls = [
        Call(c["id"], c["function"]["name"], arguments(c["function"]["arguments"]))
        for c in message.get("tool_calls") or []
    ]
    return Turn(
        message.get("content") or "",
        calls,
        said["usage"]["prompt_tokens"],
        said["usage"]["completion_tokens"],
        choice["finish_reason"] == "length",
        message,
    )


def arguments(text: str) -> dict:
    """⟦GPT sends the arguments as text; it can be broken|||GPT gửi tham số dưới dạng chữ; chữ đó có thể hỏng⟧"""
    try:
        found = json.loads(text)
    except json.JSONDecodeError:
        found = None
    return found if isinstance(found, dict) else {"not valid JSON": text}


def ask(
    system: str, history: History, tools: list[Tool], name: str = MODEL
) -> Turn:
    speak = ask_gpt if name.startswith("gpt") else ask_claude
    return speak(name, system, history, tools)
