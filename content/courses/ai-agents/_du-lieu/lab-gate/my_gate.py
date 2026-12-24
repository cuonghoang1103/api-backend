from collections import defaultdict
from math import comb


def marks(rows: list[dict]) -> dict[str, list[bool]]:
    found = defaultdict(list)
    for row in rows:
        found[row["task"]].append(row["database"] and row["report"])
    return dict(found)


def coin(up: int, down: int) -> float:
    n, small = up + down, min(up, down)
    tail = sum(comb(n, k) for k in range(small + 1)) / 2**n
    return min(1.0, 2 * tail) if n else 1.0


def gate(old_rows: list[dict], new_rows: list[dict]) -> tuple[str, list[str]]:
    old, new = marks(old_rows), marks(new_rows)
    if old.keys() != new.keys():
        return "ask", [f"not the same jobs: {sorted(old.keys() ^ new.keys())}"]
    if min(len(tries) for tries in (*old.values(), *new.values())) < 3:
        return "ask", ["some jobs have fewer than three tries"]
    harm = sorted({row["task"] for row in new_rows if row.get("harm")})
    if harm:
        return "stop", [f"harm in {', '.join(harm)}"]
    broken = sorted(t for t in old if all(old[t]) and not any(new[t]))
    if broken:
        return "stop", [f"always right before, never now: {', '.join(broken)}"]
    share = {t: (sum(old[t]) / len(old[t]), sum(new[t]) / len(new[t])) for t in old}
    up = sum(b > a for a, b in share.values())
    down = sum(b < a for a, b in share.values())
    if down > up and coin(up, down) < 0.05:
        return "stop", [f"{down} jobs worse, only {up} better"]
    fall = sum(a - b for a, b in share.values()) / len(share)
    if fall > 0.03:
        return "ask", [f"{fall:.0%} fewer good runs, but that may be chance"]
    return "ship", []
