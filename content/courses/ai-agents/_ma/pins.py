"""⟦Tools of strangers: what we have read and approved, and nothing else.|||Tool của người lạ: chỉ dùng thứ ta đã đọc và đã duyệt.⟧"""

import json
from hashlib import sha256
from pathlib import Path

APPROVED = Path("approved.json")


def fingerprint(tool) -> str:
    seen = [tool.name, tool.description, tool.schema]
    text = json.dumps(seen, sort_keys=True, ensure_ascii=False)
    return sha256(text.encode()).hexdigest()[:16]


def approve(tools: list) -> None:
    """⟦a person calls this after reading every description|||người gọi hàm này sau khi đã đọc từng mô tả⟧"""
    pins = {tool.name: fingerprint(tool) for tool in tools}
    APPROVED.write_text(json.dumps(pins, indent=1), "utf-8")


def only_approved(tools: list) -> tuple[list, list[str]]:
    pins = json.loads(APPROVED.read_text("utf-8")) if APPROVED.exists() else {}
    kept, warnings = [], []
    for tool in tools:
        if tool.name not in pins:
            warnings.append(f"{tool.name}: new, nobody has read it")
        elif pins[tool.name] != fingerprint(tool):
            warnings.append(f"{tool.name}: changed since it was approved")
        else:
            kept.append(tool)
    names = {tool.name for tool in tools}
    warnings += [f"{name}: gone" for name in pins if name not in names]
    return kept, warnings
