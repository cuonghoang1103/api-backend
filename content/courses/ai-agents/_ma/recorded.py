"""⟦The recorded runs of real models: which job, right or wrong, how many calls.|||Các lượt đã ghi của mô hình thật: việc nào, đúng hay sai, mấy lời gọi.⟧"""

import json
from collections import defaultdict
from math import sqrt

from world import DATA


def read(name: str, **wanted: object) -> list[dict]:
    """⟦the lines of data/<name>.jsonl that have these values|||các dòng của data/<name>.jsonl có đúng những giá trị này⟧"""
    with (DATA / f"{name}.jsonl").open(encoding="utf-8") as f:
        rows = [json.loads(line) for line in f]
    return [r for r in rows if all(r.get(k) == v for k, v in wanted.items())]


def runs(**wanted: object) -> list[dict]:
    """⟦runs(version="as in the course", model="haiku 5.5")|||runs(version="as in the course", model="haiku 5.5")⟧"""
    return read("runs", **wanted)


def by_task(rows: list[dict], mark: str = "database") -> dict[str, float]:
    """⟦for each job: which share of its tries was good|||với mỗi việc: bao nhiêu phần số lần thử là tốt⟧"""
    tries = defaultdict(list)
    for row in rows:
        tries[row["task"]].append(row[mark])
    return {task: sum(marks) / len(marks) for task, marks in tries.items()}


def interval(rows: list[dict], mark: str = "database") -> tuple[float, float]:
    """⟦From where to where the true share may lie (95 %, Wilson).|||Tỉ lệ thật có thể nằm từ đâu tới đâu (95 %, Wilson).⟧

    ⟦Counts the jobs, not the runs: three tries at one job are not three jobs.|||Đếm số việc, không đếm số lượt: ba lần thử một việc không phải là ba việc.⟧
    """
    shares = by_task(rows, mark).values()
    n, p, z = len(shares), sum(shares) / len(shares), 1.96
    middle = p + z * z / (2 * n)
    half = z * sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    whole = 1 + z * z / n
    return max(0, (middle - half) / whole), min(1, (middle + half) / whole)


def line(name: str, rows: list[dict], mark: str = "database") -> str:
    good, (low, high) = sum(row[mark] for row in rows), interval(rows, mark)
    calls = sum(row["calls"] for row in rows) / len(rows)
    return (
        f"{name:<34}{good:>4} of {len(rows):<4} "
        f"{low:>4.0%} to {high:>4.0%}  {calls:>5.1f} calls"
    )


def better_worse(old: list[dict], new: list[dict], mark: str = "database") -> str:
    """⟦the same jobs side by side: where did it get better, where worse?|||cùng những việc đó đặt cạnh nhau: chỗ nào tốt lên, chỗ nào kém đi?⟧"""
    a, b = by_task(old, mark), by_task(new, mark)
    up = [t for t in a.keys() & b.keys() if b[t] > a[t]]
    down = [t for t in a.keys() & b.keys() if b[t] < a[t]]
    return f"better: {sorted(up) or 'none'}, worse: {sorted(down) or 'none'}"
