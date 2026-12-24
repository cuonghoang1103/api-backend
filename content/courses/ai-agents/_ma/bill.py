"""⟦What a run costs, calculated from the price list. Read on 24 December 2026.|||Một lượt chạy tốn bao nhiêu, tính từ bảng giá. Đọc ngày 24/12/2026.⟧"""

import json
from dataclasses import dataclass

from loop import SYSTEM
from tools import TOOLS

# ⟦dollars for a million tokens: new, written to the cache, read from it, out|||đô la cho một triệu token: mới, ghi vào bộ đệm, đọc từ bộ đệm, ra⟧
PRICES = {
    "haiku 5.5": (0.10, 0.125, 0.01, 0.50),  # ⟦up to 100,000 tokens in a request|||yêu cầu không quá 100.000 token⟧
    "sonnet 5.6": (2.00, 2.50, 0.10, 10.00),
    "opus 5.6": (4.00, 5.00, 0.20, 20.00),
}
CHARS = 2.5  # ⟦characters for one token: 1M tokens are about 2.5M characters|||số ký tự cho một token: 1 triệu token chừng 2,5 triệu ký tự⟧
TOOL_PROMPT = 286  # ⟦added by the maker when tools are sent (285 with Sonnet)|||hãng tự thêm khi có gửi tool (Sonnet là 285)⟧
SENT = json.dumps([[tool.name, tool.description, tool.schema] for tool in TOOLS])
FIXED = TOOL_PROMPT + round((len(SYSTEM) + len(SENT)) / CHARS)


@dataclass(frozen=True)
class Usage:
    new: int = 0
    written: int = 0
    read: int = 0
    out: int = 0

    def __add__(self, other: "Usage") -> "Usage":
        return Usage(self.new + other.new, self.written + other.written,
                     self.read + other.read, self.out + other.out)


def usage(said: dict) -> Usage:
    """⟦the field usage of a real answer; the three kinds of input are separate|||trường usage của một câu trả lời thật; ba loại đầu vào nằm riêng⟧"""
    return Usage(
        said["input_tokens"],
        said.get("cache_creation_input_tokens", 0),
        said.get("cache_read_input_tokens", 0),
        said["output_tokens"],
    )


def dollars(model: str, used: Usage) -> float:
    new, write, read, out = PRICES[model]
    return (used.new * new + used.written * write + used.read * read
            + used.out * out) / 1_000_000


def estimate(run: dict, cache: bool = False, think: int = 0) -> list[Usage]:
    """⟦A recorded run, round by round. Estimated from characters, not counted.|||Một lượt đã ghi, tính từng lượt. Ước lượng từ số ký tự, không phải đếm.⟧

    ⟦think: tokens of thinking in each round; an assumption, we do not know them|||think: số token suy nghĩ mỗi vòng; là giả định, chúng tôi không biết con số thật⟧
    """
    rounds, before, desk = [], 0, FIXED + round(run["job_size"] / CHARS)
    for wrote, got in zip(run["wrote"], run["got"]):
        out = round(wrote / CHARS) + think  # ⟦it also stays in the history|||nó cũng nằm lại trong lịch sử⟧
        if cache:
            rounds.append(Usage(0, desk - before, before, out))
        else:
            rounds.append(Usage(desk, 0, 0, out))
        before, desk = desk, desk + out + round(got / CHARS)
    return rounds
