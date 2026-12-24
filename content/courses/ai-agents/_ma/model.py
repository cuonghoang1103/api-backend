"""⟦One door to all models. The rest of the course only imports from here.|||Một cánh cửa tới mọi mô hình. Phần còn lại của khoá chỉ import từ đây.⟧"""

import os

from claude import ask_claude
from gpt import ask_gpt
from tools import Tool
from turns import Call, History, Result, Turn

__all__ = ["Call", "History", "Result", "Turn", "ask"]
MODEL = os.environ.get("AGENT_MODEL", "claude-haiku-5-5")


def ask(
    system: str, history: History, tools: list[Tool], name: str = MODEL
) -> Turn:
    speak = ask_gpt if name.startswith("gpt") else ask_claude
    return speak(name, system, history, tools)
