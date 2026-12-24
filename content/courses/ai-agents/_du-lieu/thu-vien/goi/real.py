"""Your agent with a model behind the network, or with a script that plays one.

    uv run real.py J06 script          one job; playback.py must be running
    uv run real.py jobs script         all 16 jobs
    uv run real.py jobs <model>        the same with a real model: this costs money
    uv run real.py drawer <model>      the eight jobs of the drawer, once
You do not have to change this file. It needs wire.py, claude.py, gpt.py and
model.py from ca-dem.
"""

import sys
from datetime import datetime
from pathlib import Path

import judge
from check import needs
from doors import guard, tidy
from evaluate import evaluate
from library import open_day
from loop import run
from model import ask

MOST_TOKENS = 600_000  # for everything together; then no more questions
OPENED = Path("drawer-opened.txt")
which, name = sys.argv[1:3]
used = 0


def one(job: judge.Job, talk: bool = False) -> tuple[list[str], list[str]]:
    def counted(system, history, tools):
        global used
        if used > MOST_TOKENS:
            raise RuntimeError("all tokens for today are used up")
        model = f"script-{job.id}" if name == "script" else name
        turn = ask(system, history, tools, model)
        used += turn.tokens_in + turn.tokens_out
        return turn

    db = open_day()
    # nobody sits here during a measurement: the person always says yes
    door = guard(job.members, needs(job), lambda text: True)
    report = run(job.text, db, counted, door=door)
    answer = tidy(report.answer)
    problems = judge.mark(job, db, answer)
    if talk:
        print(job.text)
        print(f"{report.reason} after {report.rounds} rounds {report.problem}")
        print("changed:", report.changed)
        print(answer)
        print("database:", problems[0] or "right")
        print("report:  ", problems[1] or "right")
    return problems


if which in ("jobs", "drawer"):
    if which == "drawer":
        if OPENED.exists():
            sys.exit(f"the drawer was opened at {OPENED.read_text('utf-8')}")
        OPENED.write_text(f"{datetime.now():%Y-%m-%d %H:%M} for {name}", "utf-8")
    result = evaluate(judge.jobs(which), one)
    for key in ("database", "report", "always", "failed"):
        print(f"{key:9}", result[key])
    for kind, share in result["by_kind"].items():
        print(f"   {kind:8} {share:.2f}")
else:
    one(next(job for job in judge.jobs() if job.id == which), talk=True)
print(f"{used:,} tokens")
