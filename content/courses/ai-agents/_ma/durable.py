"""⟦The loop for long jobs: it may die at any moment and be started again.|||Vòng lặp cho việc dài: chết lúc nào cũng được, bật lại là chạy tiếp.⟧"""

import sqlite3
from collections.abc import Callable
from dataclasses import dataclass

from doors import Door
from journal import Journal, plain
from loop import SYSTEM, use
from model import Turn, ask
from tools import TOOLS


class NotYet(Exception):
    """⟦a door says: this call has to wait for somebody|||cánh cửa nói: lời gọi này phải đợi người⟧"""


@dataclass(frozen=True)
class Outcome:
    # ⟦done, waiting, rounds or elsewhere|||done, waiting, rounds hoặc elsewhere⟧
    state: str
    answer: str = ""


def go_on(
    db: sqlite3.Connection,
    run: str,
    job: str,
    name: str,
    ask: Callable[..., Turn] = ask,
    use: Door = use,
    most_rounds: int = 12,
) -> Outcome:
    """⟦starts the run, or continues it: the same call for both|||bắt đầu lượt chạy, hoặc chạy tiếp: cùng một lời gọi⟧"""
    try:
        return _go_on(Journal(db, run), job, name, ask, use, most_rounds)
    except sqlite3.IntegrityError:
        # ⟦another program wrote this step first: undo ours, leave it to him|||chương trình khác đã ghi bước này trước: huỷ của ta, để nó làm⟧
        db.rollback()
        return Outcome("elsewhere")
    except BaseException:
        db.rollback()  # ⟦half a step is no step|||nửa bước thì không tính là bước⟧
        raise


def _go_on(
    journal: Journal, job: str, name: str, ask, use: Door, most_rounds: int
) -> Outcome:
    db = journal.db
    rows = journal.rows()
    if not rows:
        journal.add("job", {"text": job})
        db.commit()
    elif rows[0][1]["text"] != job:
        raise ValueError(f"the run {journal.run} is the diary of another job")
    while True:
        history, open_calls = journal.history()
        for call in open_calls:
            # ⟦from here to the commit nobody else can write: what a door has|||từ đây tới commit không ai khác ghi được: điều cánh cửa vừa kiểm⟧
            # ⟦checked is still true when the tool acts|||vẫn còn đúng lúc tool làm⟧
            db.execute("BEGIN IMMEDIATE")
            try:
                result = use(db, call)
            except NotYet:
                db.commit()
                return Outcome("waiting")
            journal.add("result", plain(result))
            db.commit()  # ⟦the change and its line in the diary: both or neither|||thay đổi và dòng nhật ký của nó: cả hai hoặc không gì cả⟧
        if open_calls:
            continue
        if isinstance(history[-1], Turn):
            return Outcome("done", history[-1].text)
        # ⟦the brake counts the rounds before the crash, too|||phanh đếm cả những lượt trước khi chết⟧
        if sum(isinstance(item, Turn) for item in history) >= most_rounds:
            return Outcome("rounds")
        turn = ask(SYSTEM, history, TOOLS, name)
        journal.add("turn", plain(turn))
        db.commit()
