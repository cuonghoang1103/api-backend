import json
import math
from statistics import mean

def generate():
    for node, total, slow in [("A", 100, 1), ("B", 900, 20)]:
        for i in range(total):
            yield json.dumps({
                "node": node, "route": "/book", "ms": 800 if i < slow else 10,
                "status": 503 if i < slow else 200,
            })

def percentile(values, q):
    ordered = sorted(values)
    return ordered[math.ceil(q * len(ordered)) - 1]

def report(label, rows):
    times = [r["ms"] for r in rows]
    bad = sum(r["status"] >= 500 for r in rows)
    p50, p95, p99 = [percentile(times, q) for q in (0.5, 0.95, 0.99)]
    print(label, "n", len(rows), "rps", len(rows)/10, "bad", bad,
          "error_pct", round(100*bad/len(rows), 2),
          "mean_ms", round(mean(times), 2), "p50", p50, "p95", p95, "p99", p99)
    return p99

rows = [json.loads(line) for line in generate()]
ends = [report(node, [r for r in rows if r["node"] == node]) for node in ("A", "B")]
print("mean_of_p99", mean(ends))
report("all", rows)
# Independent pool counters sampled at the same instant.
for node, busy, capacity, waiting in [("A", 3, 10, 0), ("B", 10, 10, 7)]:
    print(node, "busy_pct", 100*busy/capacity, "waiting", waiting)
