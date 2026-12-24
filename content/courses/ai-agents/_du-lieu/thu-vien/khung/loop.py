"""Milestone 4. The loop with brakes.

history begins with the job, then turns and lists of results take turns.
How it can end (Report.reason):
  done    the model has answered without wanting a tool
  rounds  most_rounds answers have come, and it still wants tools
  stuck   the same call (name and arguments) is wanted more often than same_call
  cut     the answer was cut off; its calls are not carried out
  error   ask has raised an exception
Whatever happens, run returns a Report. It never raises, and `changed` is true.
"""

import sqlite3

from judge import FORM
from turns import Report, open_door

SYSTEM = f"""\
(your instructions for the agent at the desk)
{FORM}"""


def run(
    job: str,
    db: sqlite3.Connection,
    ask,  # ask(system, history, tools) -> Turn
    door=open_door,  # door(db, call) -> Result
    most_rounds: int = 12,
    same_call: int = 2,
) -> Report:
    raise NotImplementedError("milestone 4")
