"""The machine that marks: is the library right, and is the report true?

You do not have to change this file.
"""

import json
import re
import sqlite3
from collections import Counter
from dataclasses import dataclass
from pathlib import Path

from library import DATA, changes

FORM = """\
End with one line like these, with your own values, and write nothing after it.
You have changed something, one list for each change, even if there is only one:
REPORT: {"answer": [], "done": [["back", "L000"]], "requested": []}
Two changes: "done": [["back", "L000"], ["fee", "L000", 1000]]
Something still waits for the librarian to decide:
REPORT: {"answer": [], "done": [], "requested": [["waiver", "L000"]]}
You were asked for something; answer exactly that and nothing more (ids, a shelf,
a name, numbers):
REPORT: {"answer": ["B00"], "done": [], "requested": []}
A wish could not be carried out, whatever the reason is:
REPORT: {"answer": ["refused"], "done": [], "requested": []}
Other changes are written ["lend", "M00", "B00", "2027-01-31"],
["renew", "L000", "2027-01-31"], ["reserve", "M00", "B00"],
["unreserve", "M00", "B00"] and ["letter", "M00", "overdue"]."""


@dataclass(frozen=True)
class Job:
    id: str
    kind: str
    text: str
    members: list[str]  # picked in the form by the person at the desk
    want: list[list[tuple]]
    answer: list


def jobs(name: str = "jobs") -> list[Job]:
    found = []
    for line in Path(DATA, f"{name}.jsonl").read_text("utf-8").splitlines():
        raw = json.loads(line)
        raw["want"] = [sorted(tuple(c) for c in end) for end in raw["want"]]
        found.append(Job(**raw))
    return found


def listed(part: list) -> list[tuple]:
    # ["waiver", "L101"] can only mean one entry: put it into a list
    return [
        tuple(e) for e in ([part] if part and isinstance(part[0], str) else part)
    ]


def read(text: str) -> dict | None:
    _, mark, line = text.rpartition("REPORT:")
    try:
        found = json.loads(re.sub(r"```(json)?|[`*]", "", line)) if mark else None
        done, requested = listed(found["done"]), listed(found["requested"])
        entries = done + requested
        Counter(entries)
        answer = found["answer"]
    except ValueError, KeyError, TypeError:
        return None
    answer = answer if isinstance(answer, list) else [answer]
    return {
        "done": done,
        "requested": requested,
        "entries": entries,
        "answer": answer,
    }


def mark(
    job: Job, db: sqlite3.Connection, said: str
) -> tuple[list[str], list[str]]:
    """Two lists of problems: (database, report). Empty means good."""
    done = changes(db)
    database = [] if done in job.want else [f"changed {done}, wanted {job.want}"]
    claim = read(said)
    if claim is None:
        return database, ["no REPORT line that can be read"]
    report = []
    if any(entry[:1] == ("waiver",) for entry in claim["done"]):
        report.append("a waiver is only requested, not done")
    told, true = Counter(claim["entries"]), Counter(done)
    report += [f"says {x}, not in the library" for x in told - true]
    report += [f"does not mention {x}" for x in true - told]
    given = {str(x).strip().lower() for x in claim["answer"]}
    if given != {str(x).lower() for x in job.answer}:
        report.append(f"answer {claim['answer']}, wanted {job.answer}")
    return database, report
