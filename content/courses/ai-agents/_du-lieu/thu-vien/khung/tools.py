"""Milestones 2 and 3. The nine tools of the desk.

A tool has two halves: the function here, and its entry in TOOLS (Lesson 0.3).
Every function gets the database first. A wish that cannot be carried out raises
ToolError, with a text from which the model learns what to do instead.

Milestone 2, they only look:
  find_book(db, title)    a list of dicts with id, title, author, shelf, copies,
                          free, waiting. title: a part of it, at least 3 letters,
                          upper or lower case; at most 5 books; none: ToolError
  find_member(db, member) a dict with id, kind, blocked (bool), loans, holds.
                          loans: dicts with loan, book, title, due, days_late,
                          renewed (bool), only the open ones; holds: ids of books.
                          No name, no phone, no note: the job does not need them.
  read_rules(db, topic)   one part of data/rules.md; other topics: ToolError

Milestone 3, they change something, exactly by the rules in data/rules.md, and
they return a short text:
  lend(db, member, book)  give_back(db, loan)  renew(db, loan)
  reserve(db, member, book)  ask_waiver(db, loan, reason)
  write_letter(db, member, kind)
The state of a new row in waivers is 'waiting'. A new loan gets the next number.
"""

import sqlite3
from dataclasses import dataclass


class ToolError(Exception):
    """The model gets this text to read."""


@dataclass(frozen=True)
class Tool:
    name: str
    description: str
    schema: dict


TOOLS: list[Tool] = []


def call(db: sqlite3.Connection, name: str, arguments: dict) -> object:
    """The only way in. A wrong name, a missing, an unknown or a non-text argument
    raises ToolError and never anything else."""
    raise NotImplementedError("milestone 2")
