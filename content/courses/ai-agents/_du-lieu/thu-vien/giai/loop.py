"""⟦The loop with brakes.|||Vòng lặp có phanh.⟧"""

import json
import sqlite3
from collections import Counter

from judge import FORM
from library import TODAY, changes
from tools import TOOLS
from turns import History, Report, open_door

SYSTEM = f"""\
You help at the desk of the ward library. Today is {TODAY}.
Do the job, and nothing more. Read the rules before you change anything.
Answer in Vietnamese, in one to three sentences.
{FORM}"""


def run(
    job: str,
    db: sqlite3.Connection,
    ask,  # ask(system, history, tools) -> Turn
    door=open_door,  # door(db, call) -> Result
    most_rounds: int = 12,
    same_call: int = 2,
) -> Report:
    history: History = [job]
    seen: Counter = Counter()
    rounds, reason, answer, problem = 0, "", "", ""
    while not reason:
        if rounds >= most_rounds:
            reason = "rounds"
            break
        try:
            turn = ask(SYSTEM, history, TOOLS)
        except Exception as e:
            reason, problem = "error", f"{type(e).__name__}: {e}"
            break
        rounds += 1
        history.append(turn)
        if turn.cut:
            reason = "cut"
        elif not turn.calls:
            reason, answer = "done", turn.text
        else:
            for c in turn.calls:
                seen[json.dumps([c.name, c.arguments], sort_keys=True)] += 1
            if max(seen.values()) > same_call:
                reason = "stuck"
            else:
                history.append([door(db, c) for c in turn.calls])
    return Report(reason, answer, changes(db), rounds, history, problem)
