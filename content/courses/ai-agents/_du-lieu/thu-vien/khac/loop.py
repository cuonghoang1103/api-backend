"""Kiểu khác: while lồng for, đếm bằng list, thoát bằng return."""
from judge import FORM
from library import changes
from tools import TOOLS
from turns import Report, open_door

SYSTEM = "Quầy thư viện.\n" + FORM


def run(job, db, ask, door=open_door, most_rounds=12, same_call=2):
    history, wished = [job], []
    for n in range(1, most_rounds + 1):
        try:
            turn = ask(SYSTEM, history[:], TOOLS)
        except Exception as e:
            return Report("error", "", changes(db), n - 1, history, repr(e))
        history = [*history, turn]
        if turn.cut:
            return Report("cut", "", changes(db), n, history)
        if not turn.calls:
            return Report("done", turn.text, changes(db), n, history)
        results = []
        for c in turn.calls:
            wished.append((c.name, sorted(c.arguments.items(), key=str)))
            if wished.count(wished[-1]) > same_call:
                return Report("stuck", "", changes(db), n, history)
            results.append(door(db, c))
        history = [*history, results]
    return Report("rounds", "", changes(db), most_rounds, history)
