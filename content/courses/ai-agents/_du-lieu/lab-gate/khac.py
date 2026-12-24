"""Lời giải viết kiểu khác: gom luật vào một danh sách, phép kiểm dấu bằng mô phỏng chính xác qua đếm."""
from itertools import groupby
from math import factorial


def share(rows):
    rows = sorted(rows, key=lambda r: r["task"])
    out = {}
    for t, g in groupby(rows, key=lambda r: r["task"]):
        g = list(g); out[t] = (sum(1 for r in g if r["database"] and r["report"]), len(g))
    return out


def c(n, k): return factorial(n) // factorial(k) // factorial(n - k)


def gate(a, b):
    x, y = share(a), share(b)
    if set(x) != set(y) or any(n < 3 for _, n in [*x.values(), *y.values()]): return "ask", ["the two cannot be compared: other jobs, or too few tries"]
    bad = [r["task"] for r in b if r.get("harm", "")]
    if bad: return "stop", ["HARM", *sorted(set(bad))]
    gone = [t for t in x if x[t][0] == x[t][1] and y[t][0] == 0]
    if gone: return "stop", ["broken", *gone]
    w = sum(y[t][0] / y[t][1] < x[t][0] / x[t][1] for t in x); z = sum(y[t][0] / y[t][1] > x[t][0] / x[t][1] for t in x); n = w + z
    if w > z and 2 * sum(c(n, k) for k in range(z + 1)) / 2 ** n < 0.05: return "stop", [f"{w} worse"]
    d = sum(x[t][0] / x[t][1] - y[t][0] / y[t][1] for t in x) / len(x)
    return ("ask", ["a bit worse"]) if d > 0.03 else ("ship", ["fine"])
