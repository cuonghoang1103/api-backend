"""⟦Writes down what happens in a run: spans, one line of JSON each.|||Ghi lại những gì xảy ra trong một lượt chạy: các đoạn, mỗi đoạn một dòng JSON.⟧

⟦Names after the OpenTelemetry conventions for generative AI (state: development).|||Tên theo quy ước OpenTelemetry cho AI tạo sinh (trạng thái: đang phát triển).⟧
"""

import json
import time
from contextlib import contextmanager
from pathlib import Path


class Trace:
    def __init__(self, file: Path, run: str, clock=time.monotonic):
        self.file, self.run, self.clock = file, run, clock
        self.open: list[int] = []  # ⟦spans that have begun and not ended|||các đoạn đã mở mà chưa đóng⟧
        self.count = 0

    @contextmanager
    def span(self, name: str, **facts):
        self.count += 1
        me, parent = self.count, self.open[-1] if self.open else None
        self.open.append(me)
        begin, about = self.clock(), dict(facts)
        try:
            yield about  # ⟦the block may add facts to it|||khối bên trong được thêm dữ kiện vào đây⟧
        except Exception as e:
            about["error.type"] = type(e).__name__
            raise
        finally:
            self.open.pop()
            line = {
                "run": self.run, "id": me, "parent": parent, "name": name,
                "begin": round(begin, 3), "seconds": round(self.clock() - begin, 3),
                **about,
            }
            with self.file.open("a", encoding="utf-8") as f:
                f.write(json.dumps(line, ensure_ascii=False) + "\n")

    def ask(self, ask):
        """⟦wraps the call to the model|||bọc lời gọi tới mô hình⟧"""
        def traced(system, history, tools, name):
            with self.span(f"chat {name}") as about:
                turn = ask(system, history, tools, name)
                about["gen_ai.usage.input_tokens"] = turn.tokens_in
                about["gen_ai.usage.output_tokens"] = turn.tokens_out
                about["calls"] = [call.name for call in turn.calls]
                return turn

        return traced

    def use(self, use):
        """⟦wraps the execution of a tool|||bọc việc chạy một tool⟧"""
        def traced(db, call):
            with self.span(f"execute_tool {call.name}") as about:
                about["gen_ai.tool.call.arguments"] = call.arguments
                result = use(db, call)
                if result.error:
                    about["error.type"] = "ToolError"
                    about["said"] = result.text
                return result

        return traced


def tree(file: Path, run: str) -> str:
    """⟦the spans of one run as an indented list|||các đoạn của một lượt chạy, thụt lề theo cấp⟧"""
    lines = [json.loads(line) for line in file.read_text("utf-8").splitlines()]
    spans = {s["id"]: s for s in lines if s["run"] == run}
    out = []

    def show(parent, depth):
        for s in sorted(spans.values(), key=lambda s: s["id"]):
            if s["parent"] == parent:
                more = s.get("gen_ai.tool.call.arguments") or s.get("calls") or ""
                bad = f"  !! {s['error.type']}" if "error.type" in s else ""
                text = json.dumps(more, ensure_ascii=False) if more else ""
                where = "  " * depth + s["name"]
                out.append(f"{s['seconds']:>6.2f} s {where} {text}{bad}")
                show(s["id"], depth + 1)

    show(None, 0)
    return "\n".join(line.rstrip() for line in out)
