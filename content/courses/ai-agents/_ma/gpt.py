"""⟦The same three words, for GPT and everybody who copies its form.|||Vẫn ba từ đó, cho GPT và những bên chép theo kiểu của nó.⟧"""

import json

from tools import Tool
from turns import Call, History, Turn
from wire import KEY, post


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
            "max_completion_tokens": 2000,
            # ⟦this API takes tools only without "thinking first"|||API này chỉ nhận tool khi tắt phần "suy nghĩ trước"⟧
            "reasoning_effort": "none",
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
        {"authorization": f"Bearer {KEY}"},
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
