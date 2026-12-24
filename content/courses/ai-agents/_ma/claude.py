"""⟦Our three words, spoken the way Claude wants to hear them.|||Ba từ của ta, nói theo kiểu Claude muốn nghe.⟧"""

from tools import Tool
from turns import Call, History, Turn
from wire import KEY, post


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
            "x-api-key": KEY,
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
