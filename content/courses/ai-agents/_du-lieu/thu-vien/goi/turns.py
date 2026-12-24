"""The words of Lesson 1.1. You do not have to change this file."""

import json
import sqlite3
from dataclasses import dataclass, field


@dataclass(frozen=True)
class Call:
    id: str
    name: str
    arguments: dict


@dataclass(frozen=True)
class Result:
    call: Call
    text: str
    error: bool = False


@dataclass(frozen=True)
class Turn:
    """what the model has said once: text, or tools it wants, or both"""

    text: str
    calls: list[Call] = field(default_factory=list)
    tokens_in: int = 0
    tokens_out: int = 0
    cut: bool = False
    raw: object = None


# a text of a person, a turn of the model, or the results of its calls
type History = list[str | Turn | list[Result]]


@dataclass(frozen=True)
class Report:
    reason: str  # done, rounds, stuck, cut or error
    answer: str  # what the model has said at the end; empty if it did not finish
    changed: list[tuple]  # from library.changes
    rounds: int  # how many answers of the model arrived
    history: History
    problem: str = ""  # for reason "error": what happened, for you, not for users


def open_door(db: sqlite3.Connection, call: Call) -> Result:
    """A door that lets everything through. It never raises."""
    import tools

    try:
        found = tools.call(db, call.name, call.arguments)
    except tools.ToolError as e:
        return Result(call, f"Error: {e}", error=True)
    except Exception:  # a bug in a tool must not end the whole job
        return Result(call, "Error: the tool did not work", error=True)
    text = (
        found if isinstance(found, str) else json.dumps(found, ensure_ascii=False)
    )
    return Result(call, text)
