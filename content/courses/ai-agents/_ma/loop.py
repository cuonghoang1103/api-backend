"""⟦An agent in its smallest form.|||Agent ở dạng nhỏ nhất.⟧"""

import json
import sqlite3
import sys

from claim import FORM
from model import Call, History, Result, ask
from tools import TOOLS, ToolError, call
from world import TODAY, open_night

SYSTEM = f"""\
You work the night shift at the parcel service Sao Mai Express.
It is {TODAY}, 22:00.
Do the job that a colleague gives you, with the tools you have, and nothing more.
Read the rules of the company before you change anything.
When you are finished, answer in Vietnamese in one to three sentences:
what you did, or why it cannot be done.
{FORM}"""


def use(db: sqlite3.Connection, wanted: Call) -> Result:
    try:
        found = call(db, wanted.name, wanted.arguments)
    except ToolError as e:
        return Result(wanted, f"Error: {e}", error=True)
    if isinstance(found, str):
        return Result(wanted, found)
    return Result(wanted, json.dumps(found, ensure_ascii=False))


def run(job: str, db: sqlite3.Connection) -> str:
    history: History = [job]
    for _ in range(12):
        turn = ask(SYSTEM, history, TOOLS)
        history.append(turn)
        if not turn.calls:
            return turn.text
        for wanted in turn.calls:
            print(
                "  ", wanted.name, json.dumps(wanted.arguments, ensure_ascii=False)
            )
        history.append([use(db, wanted) for wanted in turn.calls])
    return "stopped after 12 rounds"


if __name__ == "__main__":
    print(run(sys.argv[1], open_night()))
