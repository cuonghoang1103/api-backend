"""Lời giải kiểu khác: bỏ hẳn các lượt cũ, thay bằng một tờ ghi chú do mã viết; chỉ giữ lượt cuối nguyên vẹn."""
import json
import re

from check_desk import size
from turns import Turn


def desk(history, limit):
    if size(history) <= limit:
        return history
    lines = [h for h in history[1:-2] if isinstance(h, str)]
    for item in history[1:-2]:
        if isinstance(item, list):
            for r in item:
                p = json.loads(r.text)
                line = f"{p['code']}: {p['weight_kg']} kg, {p['status']}"
                if p["status"] == "waiting" and re.search("sáng|17 giờ", p["note"]):
                    line += f", {p['note']}"
                lines.append(line)
    return [history[0], "Seen so far:\n" + "\n".join(lines), *history[-2:]]
