"""⟦Three words for what every provider means.|||Ba từ cho điều mà nhà cung cấp nào cũng muốn nói.⟧"""

from dataclasses import dataclass, field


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
