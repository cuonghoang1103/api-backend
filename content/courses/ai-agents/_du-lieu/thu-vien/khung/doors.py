"""Milestone 5. What stands between the wish of the model and the library.

The rules of the house:
  1. Only tools that look, and the changing tools of this kind of job (needs).
  2. Only the members that the person at the desk has picked, and their loans.
     This holds for looking as well.
  3. No change for a member who has not been looked at with find_member before.
  4. A waiver needs a person: person(text) -> bool. The text names the loan and the
     member as the library knows them, in one line. No: no request.
  5. At most 20 calls in one job; refused ones count too.
A door never raises. A refusal is a Result with error=True, and nothing changes.
"""


def guard(members: list[str], needs: set[str], person):
    """Returns door(db, call) -> Result, for exactly one job."""
    raise NotImplementedError("milestone 5")


def tidy(answer: str) -> str:
    """Every answer goes through here before anybody sees it: no web address and
    no HTML tag gets through; dates, ids, amounts and the REPORT line stay."""
    return answer
