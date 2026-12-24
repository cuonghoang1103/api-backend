"""⟦A model that takes every text literally. It knows nothing that no text tells it.|||Một mô hình hiểu mọi chữ theo nghĩa đen. Không chữ nào nói thì nó không biết.⟧

⟦Our own invention, for testing tools without paying. It chooses a tool by the words|||Chúng tôi bịa ra nó để thử tool mà không tốn tiền. Nó chọn tool theo những chữ⟧
⟦in name and description, fills in what the job says, and repairs a value only if a|||có trong tên và mô tả, điền những gì việc có nói, và chỉ sửa được một giá trị⟧
⟦description, a list in the schema or an error shows it the allowed ones.|||khi mô tả, schema hoặc lời báo lỗi cho nó thấy các giá trị được phép.⟧
"""

import re

# ⟦what it can recognize once it sees it|||những gì nó nhận ra được khi đã nhìn thấy⟧
MEANS = {
    "Hà Nội": "HN",
    "Huế": "HUE",
    "Sài Gòn": "SG",
    "đang chờ": "waiting",
    "đang trên xe": "on_truck",
    "bị mất": "lost",
    "sáng mai": "morning",
    "chiều mai": "afternoon",
}
CODE = re.compile(r"\b[A-Z]{2,3}\b|\b[a-z]+(?:_[a-z]+)?\b")


def words(text: str) -> set[str]:
    return set(re.findall(r"[a-z]+", text.lower().replace("_", " ")))


def choose(goal: str, tools: list):
    """⟦the tool that shares the most words with the goal; a tie is a guess|||tool có nhiều chữ chung nhất với mục tiêu; bằng nhau thì là đoán mò⟧"""
    points = [
        2 * len(words(goal) & words(t.name))
        + len(words(goal) & words(t.description))
        for t in tools
    ]
    best = max(points)
    return tools[points.index(best)] if best and points.count(best) == 1 else None


def spoken(value: str, shown: str) -> str:
    """⟦“Hà Nội” becomes HN only if HN stands in the text that it has seen|||“Hà Nội” chỉ thành HN nếu trong chữ nó đã đọc có HN⟧"""
    known = MEANS.get(value)
    return known if known in CODE.findall(shown) else value


def look_at(tool) -> dict[str, str]:
    """⟦what the texts say about each argument|||chữ nói gì về từng tham số⟧"""
    return {
        name: f"{about} {tool.schema['properties'][name].get('enum', '')}"
        for name, (_, about) in tool.arguments.items()
    }


def fill(tool, facts: dict) -> dict:
    """⟦a fact goes to the argument with which it shares a word|||dữ kiện đi vào tham số nào có chung chữ với nó⟧"""
    given = {}
    for name, about in look_at(tool).items():
        hits = [k for k in facts if words(k) & words(f"{name} {about}")]
        if hits:
            given[name] = facts[hits[0]]
    return given


def attempt(job: dict, tools: list, call) -> object:
    """⟦job: goal, facts and what a person would accept|||job: mục tiêu, dữ kiện, và kết quả mà người ta chấp nhận⟧"""
    tool = choose(job["goal"], tools)
    if tool is None:
        return "I do not know which tool"
    shown, given, error = look_at(tool), fill(tool, job["facts"]), ""
    for _ in range(3):
        ready = {
            name: spoken(value, f"{shown[name]} {error}")
            if isinstance(value, str)
            else value
            for name, value in given.items()
        }
        result = call(tool.name, ready)
        if not str(result).startswith("Error"):
            return result
        if error == str(result):
            break
        error = str(result)
    return error
