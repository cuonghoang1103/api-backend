import os
import random
import time
from datetime import UTC, datetime, timedelta

import httpx2
from sqlalchemy import select
from sqlalchemy.orm import Session

from tables import Event, engine

PARTNER = os.environ.get("PARTNER", "http://127.0.0.1:9000")
WAIT = float(os.environ.get("WAIT", "60"))
LEASE = timedelta(seconds=8)  # ⟦clearly longer than the 2 seconds of a call|||dài hơn hẳn 2 giây của một lần gọi⟧
MOST = 5
HOPELESS = {400, 404, 410, 422}


def claim(db: Session) -> Event | None:
    now = datetime.now(UTC)
    query = select(Event).where(Event.state == "waiting", Event.due <= now)
    query = query.order_by(Event.due, Event.id).limit(1)
    event = db.scalar(query.with_for_update(skip_locked=True))
    if event is None:
        return None
    if event.tries >= MOST:
        event.state, event.error = "dead", "the worker died with it"
    else:
        event.tries, event.due = event.tries + 1, now + LEASE
    db.commit()
    return event


def call(event: Event) -> tuple[str | None, bool, float]:
    """⟦(what went wrong, is it hopeless, how long to keep quiet)|||(hỏng gì, có vô vọng không, phải yên bao lâu)⟧"""
    try:
        answer = httpx2.post(
            f"{PARTNER}/events",
            json=event.data,
            headers={"Idempotency-Key": event.key},
            timeout=2,
        )
    except httpx2.TimeoutException:
        return "no answer within 2 seconds", False, 0
    except httpx2.HTTPError as error:
        return type(error).__name__, False, 0
    if answer.is_success:
        return None, False, 0
    quiet = answer.headers.get("Retry-After", "")
    seconds = float(quiet) if quiet.isdigit() else 0
    return f"HTTP {answer.status_code}", answer.status_code in HOPELESS, seconds


def one() -> bool:
    with Session(engine, expire_on_commit=False) as db:
        event = claim(db)
        if event is None:
            return False
        if event.state == "dead":
            return True
        event.error, hopeless, quiet = call(event)
        if event.error is None:
            event.state = "done"
        elif hopeless or event.tries == MOST:
            event.state = "dead"
        else:
            pause = WAIT * 2 ** (event.tries - 1) + random.uniform(0, 0.5)
            pause = max(pause, quiet)
            event.due = datetime.now(UTC) + timedelta(seconds=pause)
        db.commit()
        return True


if __name__ == "__main__":
    while True:
        if not one():
            time.sleep(0.2)
