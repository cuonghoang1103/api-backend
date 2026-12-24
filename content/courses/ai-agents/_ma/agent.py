"""⟦The loop with brakes: it always ends, and it says why.|||Vòng lặp có phanh: lúc nào cũng kết thúc, và nói rõ vì sao.⟧"""

import json
import sqlite3
import time
from collections import Counter
from collections.abc import Callable
from dataclasses import dataclass

from loop import SYSTEM, use
from model import Call, History, Result, Turn, ask
from tools import TOOLS
from world import changes

# ⟦dollars for a million tokens in and out, on 24 December 2026|||đô la cho một triệu token vào và ra, ngày 24/12/2026⟧
PRICES = {"claude-haiku-5-5": (0.10, 0.50), "claude-sonnet-5-5": (2.00, 10.00)}


@dataclass(frozen=True)
class Limits:
    rounds: int = 12
    seconds: float = 90
    dollars: float = 0.02
    # ⟦the same call with the same arguments, so often and not once more|||cùng một lời gọi, cùng tham số, tối đa chừng này lần⟧
    same_call: int = 2


@dataclass(frozen=True)
class Report:
    answer: str
    # ⟦done, rounds, time, money, stuck or cut|||done, rounds, time, money, stuck hoặc cut⟧
    reason: str
    # ⟦what is changed stays changed, also after a stop|||cái gì đã đổi thì vẫn đổi, kể cả khi bị dừng⟧
    changed: list[tuple]
    rounds: int
    dollars: float
    history: History


def price(name: str, turn: Turn) -> float:
    tokens_in, tokens_out = PRICES.get(name, (0.0, 0.0))
    return (turn.tokens_in * tokens_in + turn.tokens_out * tokens_out) / 1_000_000


def run(
    job: str,
    db: sqlite3.Connection,
    name: str,
    limits: Limits = Limits(),
    ask: Callable[..., Turn] = ask,
    use: Callable[[sqlite3.Connection, Call], Result] = use,
    clock: Callable[[], float] = time.monotonic,
) -> Report:
    history: History = [job]
    seen: Counter[str] = Counter()
    begin, dollars, rounds, reason, answer = clock(), 0.0, 0, "", ""
    while not reason:
        # ⟦the brakes are looked at before money is spent, not afterwards|||xem phanh trước khi tiêu tiền, không phải sau đó⟧
        if rounds >= limits.rounds:
            reason = "rounds"
        elif clock() - begin >= limits.seconds:
            reason = "time"
        elif dollars >= limits.dollars:
            reason = "money"
        if reason:
            break
        turn = ask(SYSTEM, history, TOOLS, name)
        rounds += 1
        dollars += price(name, turn)
        history.append(turn)
        if turn.cut:
            reason = "cut"
        elif not turn.calls:
            reason, answer = "done", turn.text
        else:
            for call in turn.calls:
                seen[json.dumps([call.name, call.arguments], sort_keys=True)] += 1
            if max(seen.values()) > limits.same_call:
                reason = "stuck"
            else:
                history.append([use(db, call) for call in turn.calls])
    return Report(answer, reason, changes(db), rounds, dollars, history)
