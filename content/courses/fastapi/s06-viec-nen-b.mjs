/** Chương 6, Bài 6.3 và 6.4: việc theo giờ, việc hỏng. Mọi output chạy thật (30/12/2026): APScheduler 3.11.4, SQLAlchemy 2.1.10, PostgreSQL 18. */
import { bai, h, p, ul, bang, bay, kexau, hinh, ma, chay } from './_chung.mjs';

const READY = ['world.py', 'pg.py', 'stock.py'];
const TABLES_63 = `
from datetime import date, datetime

from sqlalchemy import DateTime, create_engine, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from pg import url

engine = create_engine(url(), pool_pre_ping=True)


class Base(DeclarativeBase):
    type_annotation_map = {datetime: DateTime(timezone=True), dict: JSONB}


class Parcel(Base):
    __tablename__ = "parcels"
    code: Mapped[str] = mapped_column(primary_key=True)
    sender: Mapped[str]
    status: Mapped[str]
    promised: Mapped[date]


class Job(Base):
    __tablename__ = "jobs"
    id: Mapped[int] = mapped_column(primary_key=True)
    kind: Mapped[str]
    data: Mapped[dict]
    made: Mapped[datetime] = mapped_column(server_default=func.now())
    done: Mapped[datetime | None] = mapped_column(index=True)


class Run(Base):
    """⟦which work has been done for which day|||việc nào đã làm cho ngày nào⟧"""

    __tablename__ = "runs"
    work: Mapped[str] = mapped_column(primary_key=True)
    day: Mapped[date] = mapped_column(primary_key=True)
    at: Mapped[datetime] = mapped_column(server_default=func.now())
`;
const START = `
import pg
from stock import fill
from tables import Base, engine

pg.empty()
fill(engine, Base.metadata)
`;

const B3 = bai({
  so: '6.3', slug: 'fa-6-3-scheduled-job', ten: ['Scheduled and periodic jobs', 'Tác vụ chạy định kỳ'],
  h2: ['Every morning at seven, exactly once', 'Bảy giờ sáng mỗi ngày, đúng một lần'],
  moTa: 'Đặt đồng hồ ngay trong ứng dụng rồi bật ba worker: đếm xem khách nhận mấy lá thư; đưa việc ra một câu lệnh do cron gọi và cho nó một bảng ghi ngày đã làm, để chạy ba lần cùng lúc vẫn chỉ có một lần; ngày nào khi máy chủ sống theo giờ UTC; và làm bù những ngày máy tắt.',
  lead: ['Every morning at seven the shops are to hear which of their parcels are late. “Every morning” sounds simple. But who looks at the clock? And what if three people look at the same clock, or nobody because the server was being restarted at seven? This lesson is about two words: **at** seven, and **once**.', 'Mỗi sáng bảy giờ, các tiệm cần được báo đơn nào của họ đang trễ. “Mỗi sáng” nghe đơn giản. Nhưng ai nhìn đồng hồ? Và nếu ba người cùng nhìn một cái đồng hồ thì sao, hoặc không ai nhìn vì đúng bảy giờ máy chủ đang khởi động lại? Bài này xoay quanh hai chữ: **lúc** bảy giờ, và **một lần**.'],
  khoi: [
    h('1. A clock inside the application', '1. Đồng hồ nằm trong ứng dụng'),
    p('APScheduler is a clock for Python programs. It starts with the application (in `lifespan`, Lesson 3.4) and calls a function at the right time. So that we do not have to wait until morning, ours rings every two seconds, and instead of sending mail it writes a line. `count.py` starts the server, once with one worker and once with three, as you would do it on a real machine, and counts the lines of a single ring:', 'APScheduler là cái đồng hồ dành cho chương trình Python. Nó khởi động cùng ứng dụng (trong `lifespan`, Bài 3.4) và gọi một hàm đúng giờ. Để khỏi chờ tới sáng, đồng hồ của ta reo mỗi hai giây, và thay vì gửi thư thì nó ghi một dòng. `count.py` bật máy chủ, một lần với một worker, một lần với ba worker như trên máy thật, rồi đếm số dòng của đúng một lần reo:'),
    chay({ id: '6-3-dong-ho', o: '6-3-clock', motLan: true, tep: { 'clock.py': `
import os
from contextlib import asynccontextmanager
from datetime import datetime
from pathlib import Path

from apscheduler.schedulers.background import BackgroundScheduler
from fastapi import FastAPI

LETTERS = Path(__file__).parent / "letters.txt"


def remind() -> None:
    with LETTERS.open("a") as file:
        file.write(f"{datetime.now():%H:%M:%S} process {os.getpid()}\\n")


@asynccontextmanager
async def lifespan(app: FastAPI):
    clock = BackgroundScheduler()
    clock.add_job(remind, "cron", second="*/2")  # ⟦for real: hour=7|||làm thật: hour=7⟧
    clock.start()
    yield
    clock.shutdown()


app = FastAPI(lifespan=lifespan)
`, 'count.py': `
import subprocess
import sys
import time
from collections import Counter

from clock import LETTERS

for workers in ("1", "3"):
    LETTERS.write_text("")
    words = "-m uvicorn clock:app --port 8123 --log-level critical --workers"
    server = subprocess.Popen([sys.executable, *words.split(), workers])
    time.sleep(8)
    server.terminate()
    server.wait()
    rings = Counter(line.split()[0] for line in LETTERS.read_text().splitlines())
    print(f"workers: {workers}, letters per ring:", max(rings.values()))
` }, lenh: 'uv run count.py' }),
    p('Three workers are three processes, and each has started its own clock (Lesson 3.4). Every shop gets three letters. With two servers of three workers each it would be six. On your own computer, with one worker, you would never have noticed.', 'Ba worker là ba tiến trình, và mỗi tiến trình bật đồng hồ riêng của nó (Bài 3.4). Mỗi tiệm nhận ba lá thư. Hai máy chủ, mỗi máy ba worker, thì là sáu. Trên máy của bạn, với một worker, bạn sẽ chẳng bao giờ nhận ra.'),
    p('And there is a second trouble. This clock lives in memory. If you deploy a new version at 6:59:58 and it is up at 7:00:05, seven o’clock has passed for the new process; it knows nothing of it and waits for tomorrow. No error, no line anywhere.', 'Còn rắc rối thứ hai. Cái đồng hồ này sống trong bộ nhớ. Bạn triển khai bản mới lúc 6:59:58, nó chạy lại lúc 7:00:05, thì với tiến trình mới bảy giờ đã qua mất; nó không hay biết gì và chờ tới mai. Không lỗi, không một dòng ghi nào.'),
    h('2. A command, and a table that remembers', '2. Một câu lệnh, và một cái bảng biết nhớ'),
    p('So we separate the two questions. **When?** is answered by something outside the application that exists only once: cron on the server, the scheduler of your cloud. **Once?** is answered by the database, since it is the only one everybody asks. The work itself becomes an ordinary command that takes the day as an argument:', 'Vậy ta tách hai câu hỏi ra. **Khi nào?** để cho một thứ nằm ngoài ứng dụng và chỉ có một cái trả lời: cron trên máy chủ, hay bộ lập lịch của nhà cung cấp cloud. **Một lần?** để cơ sở dữ liệu trả lời, vì đó là nơi duy nhất mà ai cũng hỏi. Còn bản thân công việc thành một câu lệnh bình thường, nhận ngày làm tham số:'),
    chay({ id: '6-3-lenh', o: '6-3-morning', co: READY, tep: { 'tables.py': TABLES_63, 'start.py': START, 'morning.py': `
"""uv run morning.py [2026-12-24]"""

import sys
from collections import Counter
from datetime import date, datetime
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from tables import Job, Parcel, Run, engine
from world import people

HOME = ZoneInfo("Asia/Ho_Chi_Minh")


def first(db: Session, work: str, day: date) -> bool:
    """⟦True for exactly one caller per work and day|||True cho đúng một người gọi, mỗi việc mỗi ngày⟧"""
    mark = insert(Run).values(work=work, day=day).on_conflict_do_nothing()
    return db.scalar(mark.returning(Run.day)) is not None


def remind(db: Session, day: date) -> int | None:
    if not first(db, "late", day):
        return None
    late = select(Parcel.sender).where(
        Parcel.promised < day, Parcel.status.in_(["waiting", "on_truck"])
    )
    shops = Counter(db.scalars(late))
    for shop, number in sorted(shops.items()):
        to, text = people()[shop]["email"], f"{number} late on {day}"
        db.add(Job(kind="mail", data={"to": to, "text": text}))
    db.commit()  # ⟦the mark and the letters: both or neither|||dấu và thư: có cả hai hoặc không có gì⟧
    return len(shops)


if __name__ == "__main__":
    today = datetime.now(HOME).date()
    day = date.fromisoformat(sys.argv[1]) if sys.argv[1:] else today
    with Session(engine) as db:
        letters = remind(db, day)
    done = "already done" if letters is None else f"{letters} letters"
    print(f"{day}: {done}")
`, 'thrice.py': `
import subprocess
import sys

words = [sys.executable, "morning.py", "2026-12-25"]
three = [subprocess.Popen(words, stdout=subprocess.PIPE) for _ in range(3)]
print(*sorted(p.communicate()[0].decode().strip() for p in three), sep="\\n")
` }, lenh: ['uv run start.py', 'uv run morning.py 2026-12-24', 'uv run morning.py 2026-12-24', 'uv run thrice.py'] }),
    p('The heart is `first()`. The table `runs` has the pair (work, day) as its primary key, so there can be only one line for “late, 24 December”. `ON CONFLICT DO NOTHING` turns “that is already there” from an error into the answer “not you”. If three come at the same moment, two of them wait until the first has committed (Lesson 4.5), and then hear no.', 'Trái tim nằm ở `first()`. Bảng `runs` lấy cặp (việc, ngày) làm khoá chính, nên chỉ có thể có một dòng cho “late, 24 tháng 12”. `ON CONFLICT DO NOTHING` biến chuyện “đã có rồi” từ một lỗi thành câu trả lời “không phải bạn”. Nếu ba người tới cùng lúc thì hai người chờ cho người đầu commit xong (Bài 4.5), rồi nghe chữ không.'),
    bay(['the mark in its own transaction', 'dấu nằm trong giao dịch riêng'], 'If you commit after `first()` and only then write the letters, a crash in between leaves the note “done” and no letter. Nobody will do the work again, because the table says that it has been done. Mark and work belong in one transaction; if the work falls, the mark falls with it, and the next attempt may begin.', 'Nếu bạn commit ngay sau `first()` rồi mới viết thư, thì chết giữa chừng sẽ để lại chữ “đã làm” mà không có lá thư nào. Không ai làm lại nữa, vì cái bảng nói đã làm rồi. Dấu và việc phải nằm trong một giao dịch; việc đổ thì dấu đổ theo, và lần thử sau được phép bắt đầu.'),
    p('Note also what `morning.py` does **not** do: it does not send any mail. It writes jobs, and the worker of Lesson 6.2 sends them. That is why everything fits into one short transaction.', 'Để ý cả điều `morning.py` **không** làm: nó không gửi thư. Nó ghi việc, còn worker ở Bài 6.2 gửi. Nhờ vậy mọi thứ nằm gọn trong một giao dịch ngắn.'),
    h('3. Who calls it at seven?', '3. Ai gọi nó lúc bảy giờ?'),
    p('On a Linux server this is one line in `crontab -e`. We have not run it here (you do not want to wait until morning), so read it as a pattern:', 'Trên máy chủ Linux, đó là một dòng trong `crontab -e`. Ở đây chúng tôi không chạy nó (bạn đâu muốn chờ tới sáng), nên hãy đọc như một cái mẫu:'),
    ma('text', `
# ⟦minute hour day month weekday|||phút giờ ngày tháng thứ⟧
0 7 * * *  cd /srv/tra-don && uv run morning.py >> morning.log 2>&1
`, ''),
    p('Cron looks at the clock of the **server**, and most servers live in UTC. Then 7 in this line means 14:00 in Hue. And there is a second mistake that only shows itself in the early morning:', 'Cron nhìn đồng hồ của **máy chủ**, mà phần lớn máy chủ sống theo giờ UTC. Khi đó số 7 trong dòng này là 14 giờ ở Huế. Và còn một lỗi thứ hai, chỉ lộ ra lúc sáng sớm:'),
    chay({ id: '6-3-gio', tep: { 'zone.py': `
from datetime import UTC, datetime
from zoneinfo import ZoneInfo

HOME = ZoneInfo("Asia/Ho_Chi_Minh")
for hour in (6, 7):
    now = datetime(2026, 12, 24, hour, tzinfo=HOME)
    server = now.astimezone(UTC)
    print(f"in Hue {now:%d.%m. %H:%M}   on the server {server:%d.%m. %H:%M}")
` }, lenh: 'uv run zone.py' }),
    p('At six in the morning, for the server it is still **yesterday**. `date.today()` would write the reminder for the wrong day. Hence `datetime.now(HOME).date()`: always say whose “today” you mean.', 'Sáu giờ sáng ở ta, với máy chủ vẫn còn là **hôm qua**. `date.today()` sẽ viết lời nhắc cho sai ngày. Vì thế mới có `datetime.now(HOME).date()`: luôn nói rõ “hôm nay” của ai.'),
    bang([['The clock', 'Cái đồng hồ'], ['Good', 'Hay'], ['Watch out', 'Coi chừng']],
      [['in the app (APScheduler)', 'trong ứng dụng (APScheduler)'], ['nothing to set up; fine for “refresh this cache every minute”, which each process may do for itself', 'không phải dựng gì; hợp với “cứ một phút làm mới cache này”, việc mà tiến trình nào tự lo cho tiến trình đó cũng được'], ['once per process; forgets everything on restart; a run that is late by more than `misfire_grace_time` (one second unless you say otherwise) is dropped', 'mỗi tiến trình một lần; khởi động lại là quên sạch; lượt chạy trễ quá `misfire_grace_time` (một giây, nếu bạn không đổi) thì bị bỏ']],
      ['cron', ['on every Linux server; a plain command that you can also start by hand', 'máy Linux nào cũng có; một câu lệnh trơn, gọi tay cũng được'], ['if the machine was off at seven, seven is gone; errors land in a log nobody reads', 'bảy giờ máy tắt thì bảy giờ mất luôn; lỗi rơi vào tệp nhật ký không ai đọc']],
      [['the cloud’s scheduler', 'bộ lập lịch của cloud'], ['not tied to one machine', 'không dính vào một máy nào'], ['many promise only “at least once”; then you need the table `runs` all the more', 'nhiều nơi chỉ hứa “ít nhất một lần”; khi đó càng cần bảng `runs`']]),
    kexau('Many schedulers cannot start a command, they can only call an address. So people build `GET /tasks/morning`, tell nobody, and believe that this is a secret. It is in the documentation page, in the logs, and in the first word list of every scanner. Whoever finds it presses it a thousand times: a thousand reports, or a thousand letters to your customers.\nDefence: prefer a command to an address. If it has to be an address: POST, a secret in a header compared with `secrets.compare_digest` (its duration does not betray how much was right), `include_in_schema=False`. And `first()` once more: whoever presses a thousand times still gets one single run.', 'Nhiều bộ lập lịch không chạy được câu lệnh, chỉ gọi được một địa chỉ. Thế là người ta dựng `GET /tasks/morning`, không nói với ai, và tin rằng như vậy là bí mật. Nó nằm trong trang tài liệu, trong nhật ký, và trong danh sách từ đầu tiên của mọi máy quét. Ai tìm ra thì bấm một nghìn lần: một nghìn bản báo cáo, hoặc một nghìn lá thư tới khách của bạn.\nCách phòng: ưu tiên câu lệnh hơn địa chỉ. Nếu buộc phải là địa chỉ: dùng POST, một bí mật trong header so bằng `secrets.compare_digest` (thời gian so không để lộ đã đúng được bao nhiêu), `include_in_schema=False`. Và lại là `first()`: bấm một nghìn lần cũng chỉ có đúng một lượt chạy.'),
  ],
  lab: { phut: 45, viec: [
    ['The server was off over the weekend. In `catch.py` (folder `6-3-morning`) write `catch_up(db, work, name, today, at_most=3)`. `work(db, day)` does the work of one day and does not commit. Your function does it for all days that are missing since the last marked one, up to and including today, oldest first, and returns the list of the days done.', 'Cuối tuần máy chủ tắt. Trong `catch.py` (thư mục `6-3-morning`), viết `catch_up(db, work, name, today, at_most=3)`. `work(db, day)` làm việc của một ngày và không commit. Hàm của bạn làm nó cho mọi ngày còn thiếu kể từ ngày được đánh dấu gần nhất, tính cả hôm nay, ngày cũ làm trước, rồi trả về danh sách các ngày đã làm.'],
    ['If more than `at_most` days are missing, only the youngest ones count: nobody needs a reminder from three weeks ago. If nothing has ever been marked, only today is done.', 'Nếu thiếu hơn `at_most` ngày thì chỉ tính những ngày gần nhất: không ai cần lời nhắc của ba tuần trước. Nếu chưa từng có dấu nào thì chỉ làm hôm nay.'],
    ['Each day is a transaction of its own. If the work of a day fails, that day stays unmarked, nothing of it remains in the tables, the days after it are **not** done, and the exception goes on to the caller.', 'Mỗi ngày là một giao dịch riêng. Việc của ngày nào hỏng thì ngày đó không được đánh dấu, không để lại gì trong các bảng, các ngày sau nó **không** được làm, và ngoại lệ đi tiếp tới người gọi.'],
  ], dat: ['the test gives the output below.', 'bài test ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '6-3-lab', o: '6-3-morning', co: READY, tep: { 'catch.py': `
from collections.abc import Callable
from datetime import date, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from morning import first
from tables import Run


def catch_up(
    db: Session,
    work: Callable[[Session, date], None],
    name: str,
    today: date,
    at_most: int = 3,
) -> list[date]:
    last = db.scalar(select(func.max(Run.day)).where(Run.work == name))
    missing = 1 if last is None else min((today - last).days, at_most)
    done = []
    for back in range(missing - 1, -1, -1):
        day = today - timedelta(days=back)
        try:
            if first(db, name, day):
                work(db, day)
                done.append(day)
            db.commit()
        except Exception:
            db.rollback()
            raise
    return done
`, 'try_catch.py': `
#---
from datetime import date

import start  # noqa: F401
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from catch import catch_up
from tables import Job, engine

broken = set()


def report(db: Session, day: date) -> None:
    db.add(Job(kind="report", data={"day": str(day)}))
    db.flush()
    if day.day in broken:
        raise RuntimeError(f"no paper on {day}")


def morning(day: int) -> str:
    with Session(engine) as db:
        try:
            days = catch_up(db, report, "report", date(2026, 12, day))
            said = str([d.day for d in days])
        except RuntimeError as error:
            said = str(error)
    with Session(engine) as db:
        jobs = db.scalar(select(func.count()).select_from(Job))
    return f"{day} December: {said}, jobs in the table: {jobs}"


print(morning(10), "| the very first time")
print(morning(10), "| again")
print(morning(12), "| one day was missing")
print(morning(20), "| a week was missing")
broken.add(22)
print(morning(23), "| 21 works, 22 does not")
broken.clear()
print(morning(23), "| the printer has paper again")
` }, lenh: 'uv run try_catch.py' })] },
  tu: [['idempotent', 'Doing it twice has the same effect as doing it once.', 'Làm hai lần thì kết quả vẫn như làm một lần.', 'lặp lại vô hại'], ['cron', 'The clock of a Linux server that starts commands.', 'Cái đồng hồ của máy chủ Linux, tới giờ thì chạy lệnh.', 'bộ hẹn giờ'], ['misfire', 'A run whose moment has passed unused.', 'Một lượt chạy đã lỡ giờ.', 'lỡ lượt']],
  chot: [['A clock in the app rings once per process.', 'Đồng hồ trong ứng dụng thì mỗi tiến trình reo một lần.'], ['A command with a day as its argument can be repeated and caught up.', 'Câu lệnh nhận ngày làm tham số thì làm lại được, làm bù được.'], ['Mark and work in the same transaction.', 'Dấu và việc trong cùng một giao dịch.']],
  nguon: [['APScheduler 3: User guide', ['Missed runs, `coalesce`, and why two schedulers must not share a job store.', 'Lượt chạy bị lỡ, `coalesce`, và vì sao hai bộ lập lịch không được dùng chung kho việc.'], 'https://apscheduler.readthedocs.io/en/3.x/userguide.html'], ['PostgreSQL: INSERT … ON CONFLICT', ['The clause behind `first()`.', 'Mệnh đề đứng sau `first()`.'], 'https://www.postgresql.org/docs/current/sql-insert.html']],
  lien: [[['Background Jobs 4.1', 'Background Jobs 4.1'], ['Cron on several machines, and other ways to pick exactly one.', 'Cron khi có nhiều máy, và những cách khác để chọn đúng một.'], '/courses/background-jobs/learn?lessonSlug=job-4-1-cron'], [['Background Jobs 3.2', 'Background Jobs 3.2'], ['More patterns for work that may be repeated.', 'Thêm khuôn mẫu cho việc được phép lặp lại.'], '/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent']],
});

const TABLES_64 = `
from datetime import datetime

from sqlalchemy import DateTime, create_engine, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from pg import url

engine = create_engine(url(), pool_pre_ping=True)


class Base(DeclarativeBase):
    type_annotation_map = {datetime: DateTime(timezone=True), dict: JSONB}


class Job(Base):
    __tablename__ = "jobs"
    id: Mapped[int] = mapped_column(primary_key=True)
    kind: Mapped[str]
    data: Mapped[dict]
    # ⟦state: waiting, done, dead|||state: waiting (chờ), done (xong), dead (chết)⟧
    state: Mapped[str] = mapped_column(default="waiting")
    tries: Mapped[int] = mapped_column(default=0)
    due: Mapped[datetime] = mapped_column(server_default=func.now(), index=True)
    error: Mapped[str | None]
`;
const POST_64 = `
"""⟦A pretend post office with moods.|||Một bưu điện giả, có lúc giở chứng.⟧"""

import json
import os
from pathlib import Path

BOOK = Path(__file__).parent / "post.json"  # ⟦how often each address was tried|||mỗi địa chỉ đã được thử mấy lần⟧


class Busy(Exception):
    """⟦temporary: try again later|||tạm thời: lát nữa thử lại⟧"""


class NoSuchAddress(Exception):
    """⟦permanent: trying again is pointless|||vĩnh viễn: thử lại cũng vô ích⟧"""


def send(to: str) -> None:
    calls = json.loads(BOOK.read_text()) if BOOK.exists() else {}
    calls[to] = calls.get(to, 0) + 1
    BOOK.write_text(json.dumps(calls))
    if to.startswith("busy-twice") and calls[to] <= 2:
        raise Busy("try again later")
    if to.startswith("always-busy"):
        raise Busy("try again later")
    if to.startswith("moved-away"):
        raise NoSuchAddress("nobody by that name")
    if to.startswith("bomb"):
        os._exit(1)  # ⟦the process is gone, no except and no finally|||tiến trình biến mất, không except, không finally⟧
`;
const WORKER_64 = `
import random
from datetime import datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from post import Busy, NoSuchAddress, send
from tables import Job, engine

LEASE = timedelta(minutes=2)
MOST = 5


def claim(db: Session, now: datetime) -> Job | None:
    """⟦step 1: take a job, count the attempt, commit|||bước 1: nhận việc, đếm lần thử, commit⟧"""
    query = select(Job).where(Job.state == "waiting", Job.due <= now)
    query = query.order_by(Job.due, Job.id).limit(1)
    job = db.scalar(query.with_for_update(skip_locked=True))
    if job is None:
        return None
    job.tries += 1
    job.due = now + LEASE  # ⟦if I die, it is free again then|||nếu tôi chết thì tới lúc đó nó lại trống⟧
    if job.tries > MOST:
        job.state, job.error = "dead", "the worker died with it"
    db.commit()
    return job


def pause(tries: int) -> timedelta:
    """⟦1, 2, 4, 8 … minutes, and a little chance|||1, 2, 4, 8 … phút, cộng một chút may rủi⟧"""
    return timedelta(minutes=2 ** (tries - 1)) * random.uniform(1, 1.2)


def step(now: datetime) -> str | None:
    with Session(engine, expire_on_commit=False) as db:
        job = claim(db, now)
        if job is None or job.state == "dead":
            return job and f"{job.id} dead: {job.error}"
        try:
            send(job.data["to"])  # ⟦step 2: no transaction is open here|||bước 2: lúc này không có giao dịch nào mở⟧
            job.state, job.error = "done", None
        except NoSuchAddress as error:
            job.state, job.error = "dead", str(error)
        except Busy as error:
            job.error = str(error)
            job.due = now + pause(job.tries)
            if job.tries == MOST:
                job.state = "dead"
        db.commit()  # ⟦step 3: the result|||bước 3: kết quả⟧
        return f"{job.id} try {job.tries}: {job.error or 'sent'} -> {job.state}"
`;

const B4 = bai({
  so: '6.4', slug: 'fa-6-4-xu-ly-loi-job', ten: ['Error handling in background work', 'Xử lý lỗi trong tác vụ nền'],
  h2: ['The letter nobody can deliver', 'Lá thư không ai giao được'],
  moTa: 'Một địa chỉ sai làm cả hàng đợi đứng lại: nhìn nó xảy ra rồi sửa. Lỗi tạm thời thì thử lại, cách nhau ngày một xa; lỗi vĩnh viễn thì thôi ngay; việc giết luôn worker thì phải đếm lần thử trước khi làm. Cuối cùng: ai được báo khi một việc chết, và làm lại nó bằng tay thế nào.',
  lead: ['In a request, an error has a witness: somebody sits in front of the screen and sees the 500. In the background nobody is watching. An error there is either handled by your code, or it is not handled at all. We will meet three kinds of bad luck: the one that passes, the one that stays, and the one that takes the worker with it.', 'Trong một yêu cầu, lỗi có nhân chứng: có người ngồi trước màn hình và thấy số 500. Ở phía sau thì không ai nhìn. Lỗi ở đó hoặc được mã của bạn xử lý, hoặc không ai xử lý cả. Ta sẽ gặp ba loại xui: loại rồi sẽ qua, loại ở lại mãi, và loại kéo luôn worker đi theo.'],
  khoi: [
    h('1. One bad letter holds up all the others', '1. Một lá thư hỏng chặn tất cả'),
    p('The worker of Lesson 6.2 always takes the oldest open job. Give it three letters, the second with an address that does not exist. `naive.py` restarts the worker whenever it falls over, just as Docker or systemd would do:', 'Worker ở Bài 6.2 luôn lấy việc cũ nhất còn mở. Đưa cho nó ba lá thư, lá thứ hai có địa chỉ không tồn tại. `naive.py` bật lại worker mỗi khi nó ngã, y như Docker hay systemd sẽ làm:'),
    chay({ id: '6-4-ngay-tho', o: '6-4-post', co: ['pg.py'], tep: { 'post.py': POST_64, 'tables.py': TABLES_64, 'start.py': `
import pg
from post import BOOK
from tables import Base, engine

pg.empty()
Base.metadata.create_all(engine)
BOOK.write_text("{}")
`, 'naive.py': `
import start  # noqa: F401
from sqlalchemy import select
from sqlalchemy.orm import Session

from post import send
from tables import Job, engine


def worker() -> None:
    query = select(Job).where(Job.state == "waiting").order_by(Job.id).limit(1)
    while True:
        with Session(engine) as db:
            job = db.scalar(query.with_for_update(skip_locked=True))
            if job is None:
                return
            send(job.data["to"])
            job.state = "done"
            db.commit()


with Session(engine) as db:
    for to in ("lan", "moved-away", "minh"):
        db.add(Job(kind="mail", data={"to": to}))
        db.flush()
    db.commit()

for start_number in range(1, 5):
    try:
        worker()
    except Exception as error:
        print(f"start {start_number}: {type(error).__name__}: {error}")
with Session(engine) as db:
    for job in db.scalars(select(Job).order_by(Job.id)):
        print(job.id, job.data["to"], job.state)
` }, lenh: 'uv run naive.py' }),
    p('Letter 3 has done nothing wrong and will never be sent. Such a job is called a **poison pill**: every worker that swallows it falls over, gets up, and swallows it again.', 'Lá thư 3 chẳng làm gì sai mà không bao giờ được gửi. Việc như thế gọi là **viên thuốc độc** (poison pill): worker nào nuốt vào cũng ngã, đứng dậy, rồi lại nuốt tiếp.'),
    h('2. Which error is it?', '2. Đó là loại lỗi nào?'),
    bang([['Kind', 'Loại'], ['Examples', 'Ví dụ'], ['What to do', 'Làm gì']],
      [['temporary', 'tạm thời'], ['timeout, connection refused, 503, 429', 'quá giờ, không kết nối được, 503, 429'], ['try again later, with growing pauses, up to a limit', 'lát nữa thử lại, nghỉ ngày một lâu, có giới hạn']],
      [['permanent', 'vĩnh viễn'], ['address unknown, 400, 404, 422', 'không có địa chỉ, 400, 404, 422'], ['stop at once and tell a human', 'dừng ngay và báo cho người']],
      [['a bug of ours', 'lỗi do mã của ta'], ['`KeyError`, `TypeError`', '`KeyError`, `TypeError`'], ['like temporary: after the next deployment it may work', 'coi như tạm thời: sau lần triển khai tới có thể chạy được']],
      [['fatal', 'chết người'], ['memory full, `kill -9`, power cut', 'hết bộ nhớ, `kill -9`, cúp điện'], ['your code does not get to say anything any more; see part 3', 'mã của bạn không kịp nói gì nữa; xem phần 3']]),
    p('Why growing pauses? If the post office is overloaded and a thousand workers knock again every second, it will never get back on its feet. And why the bit of chance in `pause()`? A thousand jobs that failed at the same moment would otherwise all come back at the same moment too.', 'Vì sao phải nghỉ ngày một lâu? Bưu điện đang quá tải mà một nghìn worker cứ mỗi giây lại gõ cửa thì nó không bao giờ gượng dậy được. Còn chút may rủi trong `pause()`? Không có nó thì một nghìn việc cùng hỏng một lúc sẽ cùng quay lại một lúc.'),
    h('3. Count first, then work', '3. Đếm trước, làm sau'),
    p('The fatal kind is the tricky one. If you count the attempt **after** the work, a job that kills the process is never counted, and the pill stays poisonous for ever. So: three steps, two commits. Between them no transaction is open; the job is protected by a time limit instead of a lock, a **lease**.', 'Loại chết người mới khó. Nếu bạn đếm lần thử **sau** khi làm, thì việc nào giết tiến trình sẽ chẳng bao giờ được đếm, và viên thuốc độc mãi. Vậy: ba bước, hai lần commit. Giữa hai lần đó không có giao dịch nào mở; việc được giữ bằng một thời hạn thay vì một cái khoá, gọi là **lease** (thuê có hạn).'),
    hinh(`
   1 claim            2 send              3 result
 ┌───────────┐                         ┌───────────┐
 │ tries + 1 │   seconds, minutes,     │ done      │
 │ due + 2m  │   no transaction open   │ dead      │
 │ COMMIT    │                         │ due later │
 └───────────┘          ×              │ COMMIT    │
                        │              └───────────┘
                        └ if it dies here: after 2 minutes the
                          job is free again, and the try is counted
`, `
   1 nhận             2 gửi               3 kết quả
 ┌───────────┐                         ┌───────────┐
 │ tries + 1 │   vài giây, vài phút,   │ done      │
 │ due + 2m  │   không giao dịch nào mở│ dead      │
 │ COMMIT    │                         │ due dời đi│
 └───────────┘          ×              │ COMMIT    │
                        │              └───────────┘
                        └ chết ở đây: 2 phút sau việc lại trống,
                          và lần thử đã được đếm
`),
    p('`night.py` plays a whole night in an instant: it passes its own `now` to the worker and moves it forward minute by minute. The worker runs as a process of its own each time, because the bomb is real:', '`night.py` diễn cả một đêm trong chớp mắt: nó đưa `now` của riêng mình cho worker và vặn tới từng phút. Mỗi lần worker chạy trong một tiến trình riêng, vì quả bom là bom thật:'),
    chay({ id: '6-4-dem', o: '6-4-post', co: ['pg.py'], tep: { 'worker.py': WORKER_64, 'night.py': `
import multiprocessing as mp
from datetime import UTC, datetime, timedelta

from sqlalchemy.orm import Session

import worker
from tables import Job, engine

START = datetime(2026, 12, 24, 22, tzinfo=UTC)


def shift(first: int, said) -> None:
    """⟦works from this minute until morning, or until it dies|||làm từ phút này tới sáng, hoặc tới khi chết⟧"""
    worker.pause = lambda tries: timedelta(minutes=2 ** (tries - 1))
    for minute in range(first, 60):
        said.put((minute, None))
        while line := worker.step(START + timedelta(minutes=minute)):
            said.put((minute, line))
    said.put((60, None))


if __name__ == "__main__":
    import start  # noqa: F401

    with Session(engine) as db:
        for to in ("moved-away", "busy-twice", "bomb", "always-busy", "lan"):
            db.add(Job(kind="mail", data={"to": to}, due=START))
            db.flush()
        db.commit()
    minute, spawn = 0, mp.get_context("spawn")
    while minute < 60:
        said = spawn.SimpleQueue()
        process = spawn.Process(target=shift, args=(minute, said))
        process.start()
        process.join()
        while not said.empty():
            minute, line = said.get()
            if line:
                print(f"22:{minute:02}  {line}")
        if minute < 60:
            print(f"22:{minute:02}  *** the worker has died ***")
` }, lenh: 'uv run night.py' }),
    ul(['**moved-away** is out after one attempt; **lan** does not have to wait for anybody.', '**moved-away** bị loại sau một lần thử; **lan** không phải chờ ai cả.'],
      ['**busy-twice** comes back after one minute, then after two more, and gets through.', '**busy-twice** quay lại sau một phút, rồi thêm hai phút nữa, và đi trót lọt.'],
      ['**The bomb** kills five workers, two minutes apart, and is then recognised: `the worker died with it`. A sixth never happens.', '**Quả bom** giết năm worker, cách nhau hai phút, rồi bị nhận mặt: `the worker died with it`. Không có lần thứ sáu.'],
      ['Between two deaths the others go on working. The queue has not stood still for a moment.', 'Giữa hai lần chết, các việc khác vẫn chạy tiếp. Hàng đợi không đứng lại phút nào.']),
    bay(['a lease that is too short', 'thời hạn quá ngắn'], 'If the work takes three minutes and the lease two, a second worker takes the job while the first is still at it, and the letter goes out twice. The lease has to be clearly longer than the longest honest run; and each call to the outside needs a timeout of its own, so that “longest” exists at all. `httpx2` stops after 5 seconds of silence unless you say otherwise; many other libraries wait for ever.', 'Việc mất ba phút mà thời hạn chỉ hai phút thì worker thứ hai nhận việc trong lúc worker đầu vẫn đang làm, và lá thư đi hai lần. Thời hạn phải dài hơn hẳn lượt chạy đàng hoàng lâu nhất; và mỗi lần gọi ra ngoài phải có giới hạn giờ (timeout) riêng, có vậy mới tồn tại cái gọi là “lâu nhất”. `httpx2` dừng sau 5 giây im lặng nếu bạn không đổi; nhiều thư viện khác chờ mãi mãi.'),
    h('4. And who hears about it?', '4. Rồi ai được biết?'),
    p('A dead job is a question to a human. It needs three things: a place where one can see it (`SELECT … WHERE state = \'dead\'` is enough), somebody who is told, and a way to try again after the cause has been repaired. Two numbers tell you almost everything about the health of a queue:', 'Một việc đã chết là một câu hỏi dành cho con người. Nó cần ba thứ: một chỗ để nhìn thấy (`SELECT … WHERE state = \'dead\'` là đủ), một người được báo, và một cách làm lại sau khi đã sửa nguyên nhân. Hai con số nói gần hết về sức khoẻ của hàng đợi:'),
    chay({ id: '6-4-khoe', o: '6-4-post', co: ['pg.py'], truoc: ['uv run night.py'], tep: { 'health.py': `
from datetime import UTC, datetime

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from tables import Job, engine

now = datetime(2026, 12, 24, 23, 30, tzinfo=UTC)
with Session(engine) as db:
    db.add(Job(kind="mail", data={"to": "x"}, due=now.replace(minute=18)))
    db.flush()
    dead = select(func.count()).where(Job.state == "dead")
    open_now = (Job.state == "waiting", Job.due <= now)
    oldest = db.scalar(select(func.min(Job.due)).where(*open_now))
    waited = now - oldest if oldest else "no time"  # ⟦None: nothing is due|||None: chưa có gì tới hạn⟧
    print("dead jobs:", db.scalar(dead))
    print("the oldest has been waiting for", waited)
` }, lenh: ['uv run health.py'] }),
    p('The **age of the oldest job** is better than the length of the queue. Ten thousand jobs are fine if they are gone in a minute; three jobs are an alarm if they have been lying there for an hour: probably no worker is running at all. Lesson 10.5 puts such numbers where you can see them.', '**Tuổi của việc cũ nhất** hữu ích hơn độ dài hàng đợi. Mười nghìn việc vẫn ổn nếu một phút là hết; ba việc đã là báo động nếu chúng nằm đó cả tiếng: chắc là chẳng có worker nào đang chạy. Bài 10.5 đặt những con số như thế vào chỗ bạn nhìn thấy được.'),
    kexau('Retries multiply. One order with a webhook to the address of the attacker’s choice, their server always answers 500, and you knock five times for each event; from ten thousand orders come fifty thousand calls, and if the address belongs to somebody else, you are attacking them. And the column `error` is a treasure chest: whoever stores the whole exception text stores addresses, tokens from URLs, sometimes passwords from connection strings, and shows them later on the admin page.\nDefence: a limit on attempts and on open jobs per customer; after many failures in a row switch off the target, not only the job; into `error` goes a short text from your own list, at most a few hundred characters; and targets chosen by customers are checked against internal addresses (SSRF, Lesson 12.3).', 'Thử lại là phép nhân. Một đơn hàng có webhook trỏ tới địa chỉ do kẻ xấu chọn, máy chủ của nó luôn trả 500, và bạn gõ cửa năm lần cho mỗi sự kiện; mười nghìn đơn thành năm mươi nghìn lượt gọi, và nếu địa chỉ đó là của người khác thì chính bạn đang tấn công họ. Còn cột `error` là cái rương kho báu: ai lưu nguyên văn ngoại lệ là lưu cả địa chỉ, token nằm trong URL, có khi cả mật khẩu trong chuỗi kết nối, rồi sau đó bày hết lên trang quản trị.\nCách phòng: có trần cho số lần thử và số việc còn mở của mỗi khách; hỏng nhiều lần liên tiếp thì tắt cả nơi nhận, không chỉ tắt từng việc; trong `error` chỉ ghi một câu ngắn từ danh sách của bạn, nhiều nhất vài trăm ký tự; và địa chỉ do khách chọn phải được kiểm để không trỏ vào bên trong (SSRF, Bài 12.3).'),
  ],
  lab: { phut: 50, viec: [
    ['In `better.py` (folder `6-4-post`) write `step(now, send)`, like the one above, but the post office is passed in and can now say how long it wants to be left alone: `Busy("…", after=600)` means “not before 600 seconds”. Your pause is then at least that long. `Busy` without `after` as before: 1, 2, 4, 8 minutes, exactly, without chance.', 'Trong `better.py` (thư mục `6-4-post`), viết `step(now, send)` giống ở trên, nhưng bưu điện được đưa vào làm tham số và giờ biết nói nó muốn được yên bao lâu: `Busy("…", after=600)` nghĩa là “chưa tới 600 giây thì đừng quay lại”. Khi đó bạn nghỉ ít nhất chừng ấy. `Busy` không có `after` thì như cũ: đúng 1, 2, 4, 8 phút, không may rủi.'],
    ['Any other exception counts as a bug of ours: try again like `Busy`, but only the name of its class goes into `error`.', 'Mọi ngoại lệ khác tính là lỗi do mã của ta: thử lại như `Busy`, nhưng chỉ ghi tên lớp của nó vào `error`.'],
    ['A letter may have an expiry date, `data["until"]` (ISO text). When that has passed, the job is dead with the error `too late`, without another call.', 'Lá thư có thể có hạn, `data["until"]` (chuỗi ISO). Quá hạn thì việc chết với lỗi `too late`, không gọi thêm lần nào.'],
    ['`again(job_id, now)` brings a dead job back to life: `True`, five fresh attempts, due at once. For all others `False`, and nothing changes.', '`again(job_id, now)` làm một việc đã chết sống lại: trả `True`, có năm lần thử mới, đến hạn ngay. Với các việc khác thì `False` và không đổi gì.'],
  ], dat: ['the test gives the output below.', 'bài test ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '6-4-lab', o: '6-4-post', co: ['pg.py'], tep: { 'better.py': `
from collections.abc import Callable
from datetime import datetime, timedelta

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from tables import Job, engine

LEASE, MOST = timedelta(minutes=2), 5


class Busy(Exception):
    def __init__(self, text: str, after: float = 0):
        super().__init__(text)
        self.after = after


class NoSuchAddress(Exception):
    pass


def claim(db: Session, now: datetime) -> Job | None:
    query = select(Job).where(Job.state == "waiting", Job.due <= now)
    query = query.order_by(Job.due, Job.id).limit(1)
    job = db.scalar(query.with_for_update(skip_locked=True))
    if job is None:
        return None
    until = job.data.get("until")
    if until and datetime.fromisoformat(until) < now:
        job.state, job.error = "dead", "too late"
    elif job.tries == MOST:
        job.state, job.error = "dead", "the worker died with it"
    else:
        job.tries, job.due = job.tries + 1, now + LEASE
    db.commit()
    return job


def step(now: datetime, send: Callable[[str], None]) -> Job | None:
    with Session(engine, expire_on_commit=False) as db:
        job = claim(db, now)
        if job is None or job.state == "dead":
            return job
        pause = timedelta(minutes=2 ** (job.tries - 1))
        try:
            send(job.data["to"])
            job.state, job.error = "done", None
        except NoSuchAddress as error:
            job.state, job.error = "dead", str(error)
        except Exception as error:
            job.error = type(error).__name__
            if isinstance(error, Busy):
                job.error = str(error)
                pause = max(pause, timedelta(seconds=error.after))
            job.due = now + pause
            if job.tries == MOST:
                job.state = "dead"
        db.commit()
        return job


def again(job_id: int, now: datetime) -> bool:
    change = update(Job).where(Job.id == job_id, Job.state == "dead")
    change = change.values(state="waiting", tries=0, due=now)
    with Session(engine) as db, db.begin():
        return db.execute(change).rowcount == 1
`, 'try_better.py': `
#---
from datetime import UTC, datetime, timedelta

import start  # noqa: F401
from sqlalchemy import select
from sqlalchemy.orm import Session

from better import Busy, NoSuchAddress, again, step
from tables import Job, engine

NOON = datetime(2026, 12, 24, 12, tzinfo=UTC)


def night(to: str, minutes: int, said: list, since: int = 0) -> str:
    """what happens to one letter, minute by minute"""
    def send(address: str) -> None:
        answer = said.pop(0) if said else None
        if answer:
            raise answer

    story = []
    for minute in range(since, since + minutes):
        while job := step(NOON + timedelta(minutes=minute), send):
            story.append(f"{minute}:{job.error or 'sent'}")
    with Session(engine) as db:
        state = db.scalar(select(Job.state).where(Job.data["to"].astext == to))
    return f"{' '.join(story)} -> {state}"


def letter(to: str, **more) -> int:
    with Session(engine) as db, db.begin():
        job = Job(kind="mail", data={"to": to, **more}, due=NOON)
        db.add(job)
        db.flush()
        return job.id


letter("a"), print("busy, bug:   ", night("a", 60, [Busy("busy"), KeyError("lan")]))
letter("b"), print("please wait: ", night("b", 60, [Busy("busy", after=600)]))
number = letter("c")
print("never:       ", night("c", 60, [Busy("busy")] * 9))
print("again:       ", again(number, NOON), again(number, NOON), again(99, NOON))
print("then:        ", night("c", 60, [Busy("busy")]))
letter("d"), print("moved:       ", night("d", 60, [NoSuchAddress("moved")]))
letter("e", until=(NOON + timedelta(minutes=5)).isoformat())
print("only today:  ", night("e", 60, [Busy("busy")] * 9))
` }, lenh: 'uv run try_better.py' })] },
  tu: [['backoff', 'Pauses between attempts that grow.', 'Khoảng nghỉ giữa các lần thử, ngày một dài.', 'lùi dần'], ['jitter', 'A little chance in the pause, so that not everybody comes at once.', 'Chút may rủi trong khoảng nghỉ, để mọi người không tới cùng lúc.', 'độ lệch ngẫu nhiên'], ['dead letter', 'A job that has been given up and waits for a human.', 'Việc đã bị bỏ cuộc, đang chờ người xem.', 'thư chết'], ['lease', 'The right to a job, with an end date.', 'Quyền giữ một việc, có hạn.', 'thuê có hạn']],
  chot: [['First ask which kind of error it is, then decide whether to try again.', 'Hỏi lỗi thuộc loại nào trước, rồi mới quyết có thử lại không.'], ['Count the attempt before the work, in a commit of its own.', 'Đếm lần thử trước khi làm, bằng một lần commit riêng.'], ['A dead job without a reader is a lost job.', 'Việc đã chết mà không ai đọc thì cũng như mất.']],
  nguon: [['AWS: Exponential Backoff And Jitter', ['Why chance in the pause helps, with curves.', 'Vì sao chút may rủi trong khoảng nghỉ có ích, kèm đồ thị.'], 'https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/']],
  lien: [[['Background Jobs 2.2', 'Background Jobs 2.2'], ['Poison pills and what to do with dead jobs.', 'Viên thuốc độc và cách xử lý việc đã chết.'], '/courses/background-jobs/learn?lessonSlug=job-2-2-doc'], [['Background Jobs 2.3', 'Background Jobs 2.3'], ['Jobs that hang and workers that die.', 'Việc bị treo và worker bị chết.'], '/courses/background-jobs/learn?lessonSlug=job-2-3-stalled']],
});

export default [B3, B4];
