/** Chương 5, phần vận hành — 5.4 cấu hình, 5.5 log, 5.6 ngày giờ và module re. */
import { bai, h, p, ul, ol, bang, js, bay, kexau, o, dong, tang, hinh, ma, chay, repl, vet, giai } from './_chung.mjs';

const B4 = bai({
  so: '5.4', slug: 'py-5-4-env-config', ten: ['Environment variables and configuration', 'Biến môi trường và cấu hình'],
  h2: ['The same program on three computers, without touching the code', 'Cùng một chương trình trên ba máy, không đụng vào mã'],
  moTa: 'Thứ gì là cấu hình, thứ gì là mã; os.environ luôn là chuỗi; đọc hết một lần lúc khởi động và báo đủ mọi thiếu sót; tệp TOML cho phần không bí mật; .env và python-dotenv; bí mật không nằm trong mã, trong log, trong lịch sử git.',
  lead: ['Folder, address of the service, limits, passwords: they differ between your laptop, the test server and the real one. If they stand in the code, every move is a change of the program, and sooner or later a password lies in git. This lesson puts them into one place that is read once and checked at the start.', 'Thư mục, địa chỉ dịch vụ, hạn mức, mật khẩu: những thứ này khác nhau giữa laptop của bạn, máy thử và máy thật. Để trong mã thì mỗi lần chuyển máy là một lần sửa chương trình, và sớm muộn gì cũng có mật khẩu nằm trong git. Bài này gom chúng về một chỗ, đọc một lần và kiểm ngay lúc khởi động.'],
  khoi: [
    h('1. What is configuration?', '1. Thứ gì là cấu hình?'),
    bang([['Belongs into', 'Để ở đâu'], ['Examples', 'Ví dụ'], ['Because', 'Vì sao']], [['the code', 'trong mã'], ['names of the columns, rules', 'tên cột, các luật'], ['the same everywhere, tested', 'ở đâu cũng như nhau, có kiểm thử']], [['a settings file in git', 'tệp cấu hình trong git'], ['folders, limits, list of branches', 'thư mục, hạn mức, danh sách chi nhánh'], ['the office may change it', 'văn phòng sửa được']], [['the environment', 'biến môi trường'], ['passwords, tokens, address of the database', 'mật khẩu, token, địa chỉ cơ sở dữ liệu'], ['secret, or different on each computer', 'bí mật, hoặc khác nhau ở mỗi máy']]),
    h('2. The environment', '2. Biến môi trường'),
    chay({ id: '5-4-env', tep: { 'show.py': `
import os

print(repr(os.environ.get("LIMIT")), repr(os.environ.get("LIMIT", "50")))
debug = os.environ.get("DEBUG", "")
print("DEBUG is", bool(debug), "with the value", repr(debug))
` }, lenh: ['python3 show.py', 'LIMIT=20 DEBUG=false python3 show.py'], win: '$env:LIMIT="20"; $env:DEBUG="false"; python show.py' }),
    p('Every program receives a table of names and **texts** from the one that started it. `LIMIT` is `"20"` and not 20, and `DEBUG=false` is a text that is not empty, therefore true. Whoever writes `if os.environ.get("DEBUG"):` has switched it on forever.', 'Chương trình nào cũng nhận từ nơi khởi động nó một bảng gồm tên và **chuỗi**. `LIMIT` là `"20"` chứ không phải 20, còn `DEBUG=false` là một chuỗi không rỗng, tức là đúng. Ai viết `if os.environ.get("DEBUG"):` là đã bật nó vĩnh viễn.'),
    h('3. Read once, complain completely', '3. Đọc một lần, báo thiếu cho đủ'),
    chay({ id: '5-4-settings', tep: { 'settings.py': `
import os
from dataclasses import dataclass, field


class ConfigError(Exception):
    pass


@dataclass(frozen=True)
class Settings:
    api_url: str
    api_key: str = field(repr=False)      # ⟦never shown by print or in a log|||không bao giờ hiện khi print hay ghi log⟧
    limit: int = 50
    debug: bool = False


def load(env=os.environ):
    problems = []
    for name in ("API_URL", "API_KEY"):
        if not env.get(name):
            problems.append(f"{name} is missing")
    limit = env.get("LIMIT", "50")
    if not limit.isdecimal():
        problems.append(f"LIMIT must be a number, got {limit!r}")
    if problems:
        raise ConfigError("; ".join(problems))
    debug = env.get("DEBUG", "").lower() in ("1", "true", "yes")
    return Settings(env["API_URL"], env["API_KEY"], int(limit), debug)


if __name__ == "__main__":
    good = {"API_URL": "https://api.example", "API_KEY": "s3cret", "DEBUG": "false"}
    print(load(good))
    try:
        load({"LIMIT": "many"})
    except ConfigError as e:
        print("cannot start:", e)
` }, lenh: 'python3 settings.py' }),
    ul(['**All** problems at once: nobody wants to start a server five times to find five missing names.', 'Báo **mọi** vấn đề cùng lúc: chẳng ai muốn khởi động máy chủ năm lần để tìm ra năm cái tên bị thiếu.'], ['At the start, not at midnight: a missing key must stop the program now and not when the first order arrives.', 'Báo lúc khởi động, không phải lúc nửa đêm: thiếu khoá thì dừng ngay, đừng đợi tới khi có đơn đầu tiên.'], ['The rest of the program receives the `Settings` object. Only this one file knows `os.environ`, and tests pass a small dict.', 'Phần còn lại của chương trình nhận đối tượng `Settings`. Chỉ mình tệp này biết tới `os.environ`, còn khi kiểm thử thì đưa vào một dict nhỏ.']),
    h('4. A file that people can change', '4. Tệp cấu hình cho người sửa'),
    chay({ id: '5-4-toml', tep: { 'report.toml': `
# ⟦the office may change this file|||văn phòng được sửa tệp này⟧
inbox = "inbox"
late_after_minutes = 60

[branches]
HN = "hanoi@example.com"
DN = "danang@example.com"
`, 'use.py': `
import tomllib
from pathlib import Path

config = tomllib.loads(Path("report.toml").read_text(encoding="utf-8"))
print(config["late_after_minutes"] + 1, config["branches"]["DN"])
` }, lenh: 'python3 use.py' }),
    p('TOML has comments, numbers and tables, and `tomllib` is part of Python (reading only). You know the format already from `pyproject.toml`. JSON is a bad choice here, because it allows no comments.', 'TOML có chú thích, có số và có bảng, và `tomllib` nằm sẵn trong Python (chỉ đọc). Bạn đã quen định dạng này qua `pyproject.toml`. JSON không hợp ở đây vì không cho viết chú thích.'),
    h('5. .env on your own computer', '5. Tệp .env trên máy mình'),
    chay({ id: '5-4-dotenv', tep: { '.env.example': `
API_URL=https://api.example
API_KEY=put-your-key-here
`, '.env': `
API_URL=https://api.example
API_KEY=only-on-my-computer
`, 'main.py': `
import os

from dotenv import load_dotenv

load_dotenv()                                  # ⟦real variables win over the file|||biến môi trường thật thắng tệp⟧
print(os.environ["API_URL"], len(os.environ["API_KEY"]))
` }, an: ['.env'], lenh: ['python3 main.py', 'API_URL=https://test.example python3 main.py'], win: '$env:API_URL="https://test.example"; python main.py' }),
    p('`python -m pip install python-dotenv` (here 1.2). Into git goes `.env.example` with the names, never `.env`; the line `.env` in `.gitignore` is written **before** the file is created. On servers and in GitHub Actions the values are set by the system, and no file exists.', '`python -m pip install python-dotenv` (ở đây là bản 1.2). Đưa vào git tệp `.env.example` chỉ có tên biến, không bao giờ đưa `.env`; dòng `.env` trong `.gitignore` phải viết **trước** khi tạo tệp. Trên máy chủ và trong GitHub Actions, giá trị do hệ thống đặt, không có tệp nào cả.'),
    js(['`process.env.LIMIT`', '`os.environ.get("LIMIT")`', ['`os.environ["LIMIT"]` raises a KeyError.', '`os.environ["LIMIT"]` thì báo KeyError.']], ['`dotenv`', '`python-dotenv`', ''], ['`zod` for env', '`pydantic-settings`', ['The FastAPI world uses it; here a dataclass is enough.', 'Bên FastAPI hay dùng; ở đây dataclass là đủ.']]),
    bay(['a secret as default value', 'để bí mật làm giá trị mặc định'], '`os.environ.get("API_KEY", "sk-live-…")` is a password in the code with a detour. And a default such as `"sqlite:///test.db"` for the database makes the real program work on test data for days, because nothing fails. For secrets and addresses: no default, but an error.', '`os.environ.get("API_KEY", "sk-live-…")` vẫn là để mật khẩu trong mã, chỉ đi đường vòng. Còn mặc định kiểu `"sqlite:///test.db"` cho cơ sở dữ liệu thì khiến chương trình thật chạy trên dữ liệu thử suốt mấy ngày, vì chẳng có gì báo lỗi. Với bí mật và địa chỉ: không đặt mặc định, thiếu thì báo lỗi.'),
    kexau('Programs that search public code for keys find a new one within minutes, day and night. Deleting the line in the next commit does not help: the history keeps it. Other leaks: `print(os.environ)` in a log, an error report with all variables, a screenshot.\nDefence: a key that was once in git is burnt, so **make a new one first** and clean up afterwards. `field(repr=False)` for secrets, a scanner such as gitleaks before each commit, and keys that may only do what this program needs.', 'Các chương trình quét mã công khai tìm khoá thấy khoá mới chỉ sau vài phút, cả ngày lẫn đêm. Xoá dòng đó ở commit sau không có ích gì: lịch sử vẫn giữ. Những chỗ rò khác: `print(os.environ)` trong log, báo cáo lỗi kèm mọi biến, một tấm ảnh chụp màn hình.\nCách phòng: khoá đã từng nằm trong git là coi như cháy, vậy **tạo khoá mới trước** rồi mới dọn dẹp. Dùng `field(repr=False)` cho bí mật, chạy bộ quét như gitleaks trước mỗi commit, và cấp khoá chỉ đủ quyền cho đúng việc của chương trình này.'),
  ],
  lab: { phut: 25, viec: [
    ['Write `load(env)` for the morning report: `INBOX` (required), `MAIL_TO` (required, must contain `@`), `TIMEOUT` (seconds, a whole number from 1 to 60, default 10), `DRY_RUN` (true for `1`, `true`, `yes`, otherwise false).', 'Viết `load(env)` cho báo cáo buổi sáng: `INBOX` (bắt buộc), `MAIL_TO` (bắt buộc, phải có `@`), `TIMEOUT` (giây, số nguyên từ 1 tới 60, mặc định 10), `DRY_RUN` (đúng khi là `1`, `true`, `yes`, còn lại là sai).'],
    ['The result is a frozen dataclass. All problems are reported in one `ConfigError`.', 'Kết quả là một dataclass đóng băng. Mọi vấn đề được báo trong một `ConfigError`.'],
  ], dat: ['you get the output below, and `load` can be tested without touching the real environment.', 'ra đúng kết quả bên dưới, và thử được `load` mà không đụng tới biến môi trường thật.'],
  giai: [chay({ id: '5-4-lab', tep: { 'report_settings.py': `
from dataclasses import dataclass


class ConfigError(Exception):
    pass


@dataclass(frozen=True)
class Settings:
    inbox: str
    mail_to: str
    timeout: int
    dry_run: bool


def load(env):
    problems = []
    inbox, mail_to = env.get("INBOX", ""), env.get("MAIL_TO", "")
    if not inbox:
        problems.append("INBOX is missing")
    if "@" not in mail_to:
        problems.append(f"MAIL_TO must be an address, got {mail_to!r}")
    timeout = env.get("TIMEOUT", "10")
    if not (timeout.isdecimal() and 1 <= int(timeout) <= 60):
        problems.append(f"TIMEOUT must be 1 to 60, got {timeout!r}")
    if problems:
        raise ConfigError("; ".join(problems))
    dry_run = env.get("DRY_RUN", "").lower() in ("1", "true", "yes")
    return Settings(inbox, mail_to, int(timeout), dry_run)


#---
base = {"INBOX": "in", "MAIL_TO": "boss@example.com"}
print(load(base))
print(load({**base, "TIMEOUT": "60", "DRY_RUN": "False"}))
wrong = {"INBOX": "in", "TIMEOUT": "ten", "MAIL_TO": "boss"}
for bad in ({}, {**base, "TIMEOUT": "0"}, wrong):
    try:
        load(bad)
    except ConfigError as e:
        print("refused:", e)
` }, lenh: 'python3 report_settings.py' })] },
  tu: [['environment variable', 'A name with a text that a program gets from outside.', 'Cái tên kèm một chuỗi mà chương trình nhận từ bên ngoài.', 'biến môi trường'], ['.env', 'A file with such variables for your own computer only.', 'Tệp chứa các biến đó, chỉ dành cho máy của bạn.'], ['TOML', 'A format for settings with comments and types.', 'Định dạng cấu hình có chú thích và có kiểu.'], ['secret', 'What gives access: password, token, key.', 'Thứ mở được cửa: mật khẩu, token, khoá.', 'bí mật']],
  chot: [['Values from the environment are texts; `"false"` is true.', 'Giá trị từ môi trường là chuỗi; `"false"` là đúng.'], ['Read once at the start, report all problems together.', 'Đọc một lần lúc khởi động, báo mọi vấn đề cùng lúc.'], ['Secrets have no default and no place in git.', 'Bí mật không có mặc định và không có chỗ trong git.'], ['A leaked key is replaced first, cleaned up later.', 'Khoá bị lộ thì thay trước, dọn sau.']],
  nguon: [['os.environ', ['The table of the environment.', 'Bảng biến môi trường.'], 'https://docs.python.org/3/library/os.html#os.environ'], ['tomllib', ['Reading TOML.', 'Đọc TOML.'], 'https://docs.python.org/3/library/tomllib.html'], ['The Twelve-Factor App: Config', ['Why configuration belongs into the environment.', 'Vì sao cấu hình nên nằm ở môi trường.'], 'https://12factor.net/config']],
});

const B5 = bai({
  so: '5.5', slug: 'py-5-5-logging', ten: ['Logging done right: the logging module, levels, handlers and structured logs instead of print', 'Ghi log cho đúng: module logging, mức log, handler và log có cấu trúc thay cho print'],
  h2: ['At seven in the morning nobody looks at the screen', 'Bảy giờ sáng chẳng có ai ngồi nhìn màn hình'],
  moTa: 'print khác log chỗ nào; getLogger(__name__) và cây logger; cấu hình ở đúng một chỗ; ra màn hình và ra tệp có xoay vòng; logger.exception; tham số %s thay f-string; log JSON từng dòng; không ghi bí mật; log của thư viện.',
  lead: ['`print` is for the person who sits in front of the program. A log is for the person who comes later and asks what happened: when, how bad, in which part, with which order. What good log lines contain and how to search them is taught in the course [Logs from A to Z](/courses/log-tu-a-den-z); here you learn how Python writes them.', '`print` dành cho người đang ngồi trước chương trình. Log dành cho người tới sau và hỏi chuyện gì đã xảy ra: lúc nào, nặng cỡ nào, ở phần nào, với đơn nào. Một dòng log tốt gồm những gì và tìm trong log ra sao đã có ở khoá [Log từ A đến Z](/courses/log-tu-a-den-z); ở đây bạn học cách Python ghi ra chúng.'],
  khoi: [
    h('1. One logger per module, one configuration', '1. Mỗi module một logger, cấu hình chỉ một lần'),
    chay({ id: '5-5-dau', tep: { 'orders.py': `
import logging

log = logging.getLogger(__name__)            # ⟦the name is "orders"|||tên là "orders"⟧


def load(rows):
    good = 0
    for number, row in enumerate(rows, start=1):
        if not row.isdecimal():
            log.warning("row %d skipped: %r", number, row)
            continue
        log.debug("row %d ok", number)
        good += 1
    log.info("%d of %d rows loaded", good, len(rows))
    return good
`, 'main.py': `
import logging

import orders

line = "%(levelname)-7s %(name)s: %(message)s"
logging.basicConfig(level=logging.INFO, format=line)
orders.load(["120", "abc", "80"])
` }, lenh: 'python3 main.py' }),
    ul(['Modules only **write** (`getLogger(__name__)`). The program that is started decides **where to and how much**, once, at the beginning.', 'Module chỉ **ghi** (`getLogger(__name__)`). Chương trình được khởi động mới quyết định **ghi đi đâu và bao nhiêu**, một lần, ngay từ đầu.'], ['The debug line did not appear, because the level is `INFO`. Nobody has to delete it; tomorrow you change one word and see everything.', 'Dòng debug không hiện vì mức đang là `INFO`. Không ai phải xoá nó; ngày mai chỉ cần đổi một chữ là thấy hết.'], ['The arguments stand behind the text (`%d`, `%r`, `%s`), not in an f-string: they are inserted only if the line is really written, and tools can group equal messages.', 'Đối số đứng sau chuỗi (`%d`, `%r`, `%s`), không đặt trong f-string: chỉ khi dòng thật sự được ghi thì chúng mới được chèn vào, và công cụ gom được các dòng cùng loại.']),
    bang([['Level', 'Mức'], ['Use it for', 'Dùng khi']], ['`DEBUG`', ['details for the search for an error', 'chi tiết để đi tìm lỗi']], ['`INFO`', ['the normal steps: started, 120 rows, finished', 'các bước bình thường: bắt đầu, 120 dòng, xong']], ['`WARNING`', ['strange, but it goes on: a row was skipped', 'lạ nhưng vẫn chạy tiếp: bỏ qua một dòng']], ['`ERROR`', ['a task failed: the report for Hue is missing', 'một việc hỏng: thiếu báo cáo Huế']], ['`CRITICAL`', ['the program cannot go on', 'chương trình không chạy tiếp được']]),
    h('2. The tree', '2. Cây logger'),
    hinh(`
root                       handlers live here: screen, file
 +-- orders                log.warning("...") travels upwards
 |    +-- orders.parsing
 +-- httpx                 a library that talks too much: set it to WARNING
`, `
root                       handler nằm ở đây: màn hình, tệp
 +-- orders                log.warning("...") đi ngược lên trên
 |    +-- orders.parsing
 +-- httpx                 một thư viện, nói nhiều quá thì đặt mức WARNING
`),
    p('The points in the names make a tree. A message climbs from its logger to the root, and the handlers there write it. Therefore one configuration at the root is enough for the whole program, and `logging.getLogger("httpx").setLevel(logging.WARNING)` quiets one branch.', 'Dấu chấm trong tên tạo thành cây. Tin nhắn leo từ logger của nó lên gốc, và handler ở đó ghi ra. Vì vậy chỉ cần cấu hình một lần ở gốc là đủ cho cả chương trình, còn `logging.getLogger("httpx").setLevel(logging.WARNING)` thì làm một nhánh im bớt.'),
    h('3. Screen and file, with rotation', '3. Màn hình và tệp, có xoay vòng'),
    chay({ id: '5-5-tep', tep: { 'log_setup.py': `
import logging
import sys
from logging.handlers import RotatingFileHandler


def set_up(path, level=logging.INFO):
    line = logging.Formatter("%(asctime)s %(levelname)s %(name)s: %(message)s")
    screen = logging.StreamHandler(sys.stderr)
    screen.setLevel(logging.WARNING)      # ⟦the screen gets only trouble|||màn hình chỉ nhận chuyện xấu⟧
    # ⟦at most 4 files of 1 MB each: the disk cannot fill up|||nhiều nhất 4 tệp, mỗi tệp 1 MB: đĩa không thể đầy⟧
    file = RotatingFileHandler(
        path, maxBytes=1_000_000, backupCount=3, encoding="utf-8")
    for handler in (screen, file):
        handler.setFormatter(line)
        logging.getLogger().addHandler(handler)
    logging.getLogger().setLevel(level)
`, 'main.py': `
import logging

from log_setup import set_up

log = logging.getLogger("report")
set_up("report.log")
log.info("started")
log.warning("no orders from Hue")
with open("report.log", encoding="utf-8") as f:
    for line in f:
        print("file:", line[24:].rstrip())
` }, lenh: 'python3 main.py 2>/dev/null', win: 'python main.py 2>$null' }),
    p('Logs go to standard error, so that the result on standard output stays clean for the next program (here it was switched off to show the file only). Without rotation a talkative program fills the disk one night, and then the database stops as well. In containers write to the screen only; the system collects it. `%(asctime)s` is the clock of the **computer**, without a zone. If several machines write logs, set `logging.Formatter.converter = time.gmtime` once, and all of them write UTC (Lesson 5.6 tells why).', 'Log ghi ra đầu ra lỗi, để kết quả ở đầu ra chuẩn vẫn sạch cho chương trình kế tiếp (ở đây tắt nó đi để chỉ xem phần trong tệp). Không xoay vòng thì có đêm một chương trình nói nhiều làm đầy đĩa, và cơ sở dữ liệu cũng dừng theo. Trong container thì chỉ ghi ra màn hình; hệ thống sẽ tự gom. `%(asctime)s` là giờ của **máy**, không ghi múi giờ. Nhiều máy cùng ghi log thì đặt một lần `logging.Formatter.converter = time.gmtime`, thế là máy nào cũng ghi giờ UTC (Bài 5.6 nói vì sao).'),
    h('4. Errors with their traceback', '4. Lỗi kèm traceback'),
    chay({ id: '5-5-loi', tep: { 'nightly.py': `
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("nightly")


def report(branch):
    prices = {"HN": 120}
    return prices[branch]


for branch in ("HUE", "HN"):
    try:
        log.info("report for %s: %d", branch, report(branch))
    except KeyError:
        log.exception("report for %s failed", branch)     # ⟦ERROR + traceback|||ERROR + traceback⟧
` }, lenh: 'python3 nightly.py' }),
    p('`log.exception` belongs into an `except` block and adds the traceback by itself. Log an error **once**, where it is handled. Whoever logs it on each floor and raises it again gets the same story four times.', '`log.exception` dùng trong khối `except` và tự kèm traceback. Mỗi lỗi chỉ ghi log **một lần**, ở nơi xử lý nó. Tầng nào cũng ghi rồi lại ném tiếp thì cùng một chuyện hiện ra bốn lần.'),
    h('5. Lines for machines: JSON', '5. Dòng log cho máy đọc: JSON'),
    chay({ id: '5-5-json', tep: { 'json_log.py': `
import json
import logging


class JsonLine(logging.Formatter):
    def format(self, record):
        row = {
            "level": record.levelname,
            "logger": record.name,
            "msg": record.getMessage(),
            **getattr(record, "data", {}),
        }
        if record.exc_info:
            row["error"] = self.formatException(record.exc_info)
        return json.dumps(row, ensure_ascii=False)


handler = logging.StreamHandler()
handler.setFormatter(JsonLine())
logging.basicConfig(level=logging.INFO, handlers=[handler])
log = logging.getLogger("orders")
data = {"order": "SM-7", "minutes": 42, "city": "Hà Nội"}
log.info("order delivered", extra={"data": data})
` }, lenh: 'python3 json_log.py' }),
    p('A program that collects logs can now answer “all orders above 60 minutes in Hanoi” without guessing where the number stands. In production add the time (`record.created`, in UTC) and a number for the run, so that the lines of one run can be found together. (`getattr(record, "data", {})` reads the attribute `data`, or gives `{}` if there is none.)', 'Chương trình gom log giờ trả lời được “mọi đơn trên 60 phút ở Hà Nội” mà không phải đoán con số nằm ở đâu. Khi chạy thật thì thêm thời điểm (`record.created`, theo UTC) và mã số của lượt chạy, để tìm được các dòng của cùng một lượt. (`getattr(record, "data", {})` đọc thuộc tính `data`, không có thì cho `{}`.)'),
    js(['`console.log`', '`print` / `log.info`', ''], ['`pino`, `winston`', '`logging`', ['Part of the standard library.', 'Có sẵn trong thư viện chuẩn.']], ['`logger.child({ order })`', '`logging.LoggerAdapter`', ['Adds the same data to every line.', 'Thêm cùng dữ liệu vào mọi dòng.']]),
    bay(['`basicConfig` does nothing the second time', '`basicConfig` gọi lần hai không có tác dụng'], 'If the root already has a handler (a library was faster, or a notebook), the call is ignored without a word, and your format never appears. Call it first, right behind the imports, or use `force=True`.', 'Nếu gốc đã có handler (một thư viện nhanh tay hơn, hoặc đang trong notebook) thì lời gọi bị bỏ qua mà không nói gì, và định dạng của bạn không bao giờ hiện ra. Hãy gọi nó đầu tiên, ngay sau các dòng import, hoặc dùng `force=True`.'),
    kexau('Logs are read by many people and kept for a long time, which makes them a favourite target: tokens in addresses (`?key=…`), full phone numbers, the body of a login request. The second trick works the other way round: a user name such as `lan\\nERROR payment refused` writes a false line into your log.\nDefence: log codes, not people; hide secrets with a filter at the handler, not by good intentions at 200 places. `%r` or JSON turns line ends into `\\n`, so no false line can appear.', 'Log có nhiều người đọc và được giữ lâu, nên là mục tiêu ưa thích: token nằm trong địa chỉ (`?key=…`), số điện thoại đầy đủ, cả phần thân của request đăng nhập. Mẹo thứ hai đi theo chiều ngược lại: tên người dùng kiểu `lan\\nERROR payment refused` ghi một dòng giả vào log của bạn.\nCách phòng: ghi mã, đừng ghi người; che bí mật bằng một bộ lọc đặt ở handler, đừng trông vào sự cẩn thận ở 200 chỗ. `%r` hoặc JSON biến chỗ xuống dòng thành `\\n`, nên không tạo được dòng giả.'),
  ],
  lab: { phut: 30, viec: [
    ['Write a filter class `HideKeys(logging.Filter)`: its method `filter(self, record)` replaces the value behind `key=` by `***` in the finished message and returns `True`. Hint: `record.getMessage()` gives the text; set `record.msg` to the new text and `record.args` to `()`.', 'Viết lớp lọc `HideKeys(logging.Filter)`: phương thức `filter(self, record)` thay giá trị sau `key=` bằng `***` trong lời nhắn đã ghép xong, rồi trả về `True`. Gợi ý: `record.getMessage()` cho chuỗi; gán `record.msg` bằng chuỗi mới và `record.args` bằng `()`.'],
    ['Attach it to a `StreamHandler` with the format `%(levelname)s %(name)s %(message)s`, and add the handler to the root.', 'Gắn nó vào một `StreamHandler` có định dạng `%(levelname)s %(name)s %(message)s`, rồi thêm handler vào gốc.'],
    ['Log a call with a key, an error with its traceback, and a name that contains a line end, with `%r`.', 'Ghi log một lời gọi có khoá, một lỗi kèm traceback, và một cái tên có chứa ký tự xuống dòng, dùng `%r`.'],
  ], dat: ['you get the output below: no key, and the false `ERROR` stays inside its line.', 'ra đúng kết quả bên dưới: không lộ khoá, và chữ `ERROR` giả nằm yên trong dòng của nó.'],
  giai: [chay({ id: '5-5-lab', tep: { 'safe_log.py': `
import logging


class HideKeys(logging.Filter):
    def filter(self, record):
        words = []
        for word in record.getMessage().split(" "):
            before, mark, _ = word.partition("key=")
            words.append(before + mark + "***" if mark else word)
        record.msg, record.args = " ".join(words), ()
        return True                         # ⟦True: the line is written|||True: dòng này được ghi⟧


handler = logging.StreamHandler()
handler.setFormatter(logging.Formatter("%(levelname)s %(name)s %(message)s"))
handler.addFilter(HideKeys())
logging.getLogger().addHandler(handler)
logging.getLogger().setLevel(logging.INFO)

#---
log = logging.getLogger("client")
log.info("GET %s took %d ms", "https://api.example/orders?key=abc123", 80)
log.warning("login of %r refused", "lan\\nERROR payment refused")
try:
    int("x")
except ValueError:
    log.exception("bad answer")
` }, lenh: 'python3 safe_log.py' }), p('One hole remains: the filter sees the message, not the traceback. If the error text itself contains the address with the key, it is written in full. In real programs hide the key in the formatter as well, after `super().format(record)`, or better: do not put keys into addresses, but into a header.', 'Còn một lỗ hổng: bộ lọc chỉ thấy lời nhắn, không thấy traceback. Nếu lời báo lỗi có chứa địa chỉ kèm khoá thì nó vẫn được ghi ra nguyên vẹn. Trong chương trình thật hãy che thêm ở formatter, sau `super().format(record)`; tốt hơn nữa là đừng để khoá trong địa chỉ mà gửi qua header.')] },
  tu: [['logger', 'The object that a module writes to; named like the module.', 'Đối tượng mà module ghi vào; mang tên của module.'], ['handler', 'Decides where a line goes: screen, file, service.', 'Quyết định dòng log đi đâu: màn hình, tệp, dịch vụ.'], ['formatter', 'Decides what a line looks like.', 'Quyết định dòng log trông thế nào.'], ['rotation', 'Starting a new file and deleting the oldest one.', 'Mở tệp mới và xoá tệp cũ nhất.', 'xoay vòng'], ['structured log', 'Each line is a record with named fields, usually JSON.', 'Mỗi dòng là một bản ghi có tên trường, thường là JSON.', 'log có cấu trúc']],
  chot: [['`log = logging.getLogger(__name__)` in every module, configuration only in the program.', 'Module nào cũng `log = logging.getLogger(__name__)`, cấu hình chỉ ở chương trình chính.'], ['`log.info("%d rows", n)`, not an f-string.', '`log.info("%d rows", n)`, không dùng f-string.'], ['`log.exception` once, where the error is handled.', '`log.exception` một lần, ở nơi xử lý lỗi.'], ['Rotate files and hide secrets at the handler.', 'Xoay vòng tệp và che bí mật ngay ở handler.']],
  nguon: [['Logging HOWTO', ['The tutorial for beginners and advanced users.', 'Hướng dẫn cho người mới và người đã quen.'], 'https://docs.python.org/3/howto/logging.html'], ['Logging Cookbook', ['Rotation, JSON, filters.', 'Xoay vòng, JSON, bộ lọc.'], 'https://docs.python.org/3/howto/logging-cookbook.html']],
  lien: [[['Structured logs: the names of the fields', 'Log có cấu trúc: tên các trường'], ['Which fields every line should have, in Logs from A to Z.', 'Dòng log nào cũng nên có những trường gì, ở khoá Log từ A đến Z.'], '/courses/log-tu-a-den-z/learn?lessonSlug=log-10-8-log-cau-truc']],
});

const B6 = bai({
  so: '5.6', slug: 'py-5-6-datetime-regex', ten: ['Dates, times, time zones and regular expressions', 'Ngày giờ, múi giờ và biểu thức chính quy'],
  h2: ['Two tools that look easy and cost a weekend', 'Hai công cụ trông dễ mà ngốn cả cuối tuần'],
  moTa: 'date, datetime, timedelta; giờ có và không có múi giờ, zoneinfo, luôn lưu UTC; kỳ báo cáo trọn tháng, tuần; ISO 8601; module re: chuỗi thô, fullmatch, search, finditer, nhóm có tên, sub bằng hàm; khi nào không cần regex.',
  lead: ['The syntax of regular expressions and the pitfalls of time zones in JavaScript have lessons of their own on this site. This lesson is about what is different in Python, and about the two questions of every report: “which day does this order belong to?” and “where in the text is the number?”.', 'Cú pháp biểu thức chính quy và bẫy múi giờ trong JavaScript đã có bài riêng trên trang này. Bài này nói về chỗ Python khác đi, và về hai câu hỏi của mọi báo cáo: “đơn này thuộc ngày nào?” và “con số nằm ở đâu trong đoạn chữ?”.'],
  khoi: [
    h('1. Days', '1. Ngày'),
    chay({ id: '5-6-ngay', tep: { 'days.py': `
from datetime import date, timedelta

day = date(2026, 12, 23)
print(day, day.weekday(), day.isoweekday(), f"{day:%d/%m/%Y}")
print(day + timedelta(days=10), (date(2027, 2, 17) - day).days)
print(date.fromisoformat("2026-12-23") == day, day < date(2027, 1, 1))


def month_of(day):
    """⟦first day of the month, first day of the next one|||ngày đầu tháng, ngày đầu tháng sau⟧"""
    first = day.replace(day=1)
    after = (first + timedelta(days=32)).replace(day=1)
    return first, after


print(*month_of(day), *month_of(date(2028, 2, 29)))
` }, lenh: 'python3 days.py' }),
    ul(['Months count from 1, not from 0 as in JavaScript. `weekday()` is 0 for Monday, `isoweekday()` is 1.', 'Tháng đếm từ 1, không phải từ 0 như JavaScript. `weekday()` cho thứ Hai là 0, `isoweekday()` cho 1.'], ['There is no `timedelta(months=1)`, because a month has no fixed length. `replace(day=1)` plus a jump of 32 days always lands in the next month.', 'Không có `timedelta(months=1)`, vì tháng không có độ dài cố định. `replace(day=1)` cộng một bước nhảy 32 ngày thì luôn rơi vào tháng sau.'], ['Periods as “from, **excluding** the end”: `first <= day < after`. Then no order is counted twice and none falls between two months, not even the one at 23:59:59.7.', 'Khoảng thời gian viết kiểu “từ đầu, **không gồm** cuối”: `first <= day < after`. Như vậy không đơn nào bị đếm hai lần và không đơn nào lọt giữa hai tháng, kể cả đơn lúc 23:59:59,7.']),
    h('2. A moment needs a zone', '2. Một thời điểm phải có múi giờ'),
    chay({ id: '5-6-mui', tep: { 'zones.py': `
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

VN = ZoneInfo("Asia/Ho_Chi_Minh")

sent = datetime(2026, 12, 31, 18, 30, tzinfo=timezone.utc)
local = sent.astimezone(VN)
print(sent.isoformat(), "->", local.isoformat())
print("report day:", sent.date(), "in UTC,", local.date(), "in Vietnam")

naive = datetime(2026, 12, 31, 18, 30)
try:
    print(sent > naive)
except TypeError as e:
    print(e)
print(datetime.fromisoformat("2026-12-31T18:30:00Z") == sent)
print(datetime(2026, 7, 1, 12, tzinfo=ZoneInfo("Europe/Berlin")).utcoffset(),
      datetime(2026, 12, 1, 12, tzinfo=ZoneInfo("Europe/Berlin")).utcoffset())
` }, lenh: 'python3 zones.py' }),
    p('The order of half past six in the evening UTC belongs to **next year** in Vietnam. A `datetime` without a zone is called naive: a clock on the wall, but nobody says in which country. Python refuses to compare the two kinds, and that is good.', 'Đơn lúc sáu rưỡi tối giờ UTC thì ở Việt Nam đã thuộc về **năm sau**. `datetime` không có múi giờ gọi là naive: một cái đồng hồ treo tường mà không ai nói nó ở nước nào. Python từ chối so hai loại với nhau, và như vậy là tốt.'),
    dong([['in', 'vào'], ['add the zone at once', 'gắn múi giờ ngay'], '`fromisoformat`, `replace(tzinfo=VN)`'], [['store, calculate', 'lưu, tính'], 'UTC', '`datetime.now(timezone.utc)`'], [['out', 'ra'], ['local time for people', 'giờ địa phương cho người đọc'], '`astimezone(VN)`']),
    ul(['Now: `datetime.now(timezone.utc)`. The old `utcnow()` gives a naive value and is deprecated.', 'Lấy giờ hiện tại: `datetime.now(timezone.utc)`. Hàm cũ `utcnow()` cho giá trị naive và đã bị khuyến cáo bỏ.'], ['`replace(tzinfo=VN)` says “this clock is in Vietnam”, `astimezone(VN)` calculates the time there. Mixing them up shifts everything by seven hours.', '`replace(tzinfo=VN)` nghĩa là “đồng hồ này ở Việt Nam”, còn `astimezone(VN)` là đổi sang giờ ở đó. Lẫn hai cái là lệch hết bảy tiếng.'], ['Vietnam has no summer time, your customers may have. Take zones by name, never as a fixed `+1`. On Windows the names need `python -m pip install tzdata`.', 'Việt Nam không có giờ mùa hè, nhưng khách của bạn có thể có. Hãy lấy múi giờ theo tên, đừng ghi cứng `+1`. Trên Windows cần `python -m pip install tzdata` để có các tên này.']),
    h('3. The module re', '3. Module re'),
    chay({ id: '5-6-re', tep: { 'find.py': `
import re

text = "tt HD-12 va hd 7, 135.000d, sdt 0912345678"

print(re.search(r"hd[- ]?(\\d+)", text, re.IGNORECASE))
print(re.findall(r"hd[- ]?(\\d+)", text, re.IGNORECASE))
for m in re.finditer(r"hd[- ]?(\\d+)", text, re.IGNORECASE):
    print(m[0], "->", m[1], "at", m.start())

print(bool(re.match(r"\\d{3}", "123abc")), bool(re.fullmatch(r"\\d{3}", "123abc")))
print(re.search(r"HD-(\\d+)", "nothing here"))
` }, lenh: 'python3 find.py' }),
    bang([['You want', 'Bạn cần'], ['Write', 'Viết'], ['Result', 'Kết quả']], [['is the **whole** text of this form?', '**cả** chuỗi có đúng dạng không?'], '`re.fullmatch(p, s)`', ['match or None', 'match hoặc None']], [['the first place', 'chỗ đầu tiên'], '`re.search(p, s)`', ['match or None', 'match hoặc None']], [['all places', 'mọi chỗ'], '`re.finditer(p, s)`', ['one match after the other', 'từng match một']], [['replace', 'thay'], '`re.sub(p, new, s)`', ['a new text', 'chuỗi mới']]),
    ul(['Patterns are raw strings, `r"\\d+"`: the backslashes reach `re` untouched.', 'Mẫu viết bằng chuỗi thô, `r"\\d+"`: dấu gạch chéo tới tay `re` còn nguyên vẹn.'], ['`match` checks the beginning only; since Python 3.15 it also has the clearer name `re.prefixmatch`. For checking input take `fullmatch`; `$` also accepts a line end behind the text.', '`match` chỉ kiểm phần đầu; từ Python 3.15 nó có thêm cái tên rõ hơn là `re.prefixmatch`. Kiểm đầu vào thì dùng `fullmatch`; dấu `$` còn chấp nhận cả ký tự xuống dòng ở cuối.'], ['Without a hit you get `None`, and `None[1]` is a TypeError. Always ask first: `if m := …` is allowed, two lines are clearer.', 'Không tìm thấy thì nhận `None`, mà `None[1]` là TypeError. Luôn hỏi trước: viết `if m := …` cũng được, viết hai dòng thì rõ hơn.']),
    h('4. Groups with names, and a function as replacement', '4. Nhóm có tên, và thay bằng một hàm'),
    chay({ id: '5-6-nhom', tep: { 'log_line.py': `
import re

LINE = re.compile(r"""
    (?P<day>\\d{4}-\\d\\d-\\d\\d)\\s+          # 2026-12-23
    (?P<level>[A-Z]+)\\s+                  # WARNING
    (?P<text>.*)                         # everything else
""", re.VERBOSE)

m = LINE.fullmatch("2026-12-23 WARNING call 0912345678 again")
print(m["level"], "|", m.groupdict())


def hide(match):
    number = match[0]
    return number[:3] + "*" * (len(number) - 5) + number[-2:]


print(re.sub(r"\\b0\\d{9}\\b", hide, m["text"]))
` }, lenh: 'python3 log_line.py' }),
    p('`re.VERBOSE` allows spaces and comments inside the pattern; a pattern with more than one idea deserves it. `re.compile` gives the pattern a name. In `re.sub` a function receives each hit and returns its replacement.', '`re.VERBOSE` cho phép viết dấu cách và chú thích ngay trong mẫu; mẫu nào có hơn một ý thì nên dùng. `re.compile` đặt tên cho mẫu. Trong `re.sub`, một hàm nhận từng chỗ khớp và trả về phần thay thế.'),
    js(['`new Date(2026, 11, 23)`', '`date(2026, 12, 23)`', ['Months from 1.', 'Tháng tính từ 1.']], ['`Date.now()`', '`time.time()`', ['Seconds, not milliseconds.', 'Giây, không phải mili giây.']], ['`Temporal.ZonedDateTime`', '`datetime(…, tzinfo=ZoneInfo(…))`', ''], ['`/(\\d+)/g.exec(s)`', '`re.finditer(r"(\\d+)", s)`', ''], ['`(?<year>\\d+)`', '`(?P<year>\\d+)`', ['With a P.', 'Có chữ P.']], ['`s.replace(re, fn)`', '`re.sub(re, fn, s)`', ['The text comes last.', 'Chuỗi đứng cuối.']]),
    bay(['a regular expression for everything', 'việc gì cũng dùng regex'], '`"SM-" in code`, `code.startswith("SM-")`, `line.split(";")` and `text.isdecimal()` are shorter and nobody has to decode them. For HTML take a parser, for dates `strptime`, for addresses of mail a simple check for `@` and a confirmation mail.', '`"SM-" in code`, `code.startswith("SM-")`, `line.split(";")` và `text.isdecimal()` vừa ngắn vừa không ai phải giải mã. HTML thì dùng bộ phân tích, ngày tháng thì dùng `strptime`, địa chỉ email thì kiểm có `@` rồi gửi thư xác nhận.'),
    kexau('Some patterns take seconds for 30 characters, because they try every way of splitting: `(a+)+$` on `aaaa…b`. An attacker sends such a text to a form and one request occupies the whole server (ReDoS). With dates the attack is quieter: a voucher “valid until 31/12”, checked with the clock of the server in UTC, lives seven hours longer in Vietnam.\nDefence: no nested repetitions, a limit for the length **before** the pattern, and `re` never with patterns that come from users. For deadlines store the moment with its zone.', 'Có những mẫu mất hàng giây cho 30 ký tự, vì nó thử mọi cách chia: `(a+)+$` gặp `aaaa…b`. Kẻ tấn công gửi một chuỗi như vậy vào form, và một request chiếm trọn máy chủ (ReDoS). Với ngày tháng thì đòn kín đáo hơn: phiếu “dùng tới hết 31/12”, kiểm bằng đồng hồ máy chủ chạy UTC, ở Việt Nam sống thêm bảy tiếng.\nCách phòng: không lồng hai phép lặp, chặn độ dài **trước** khi dùng mẫu, và không bao giờ đưa mẫu do người dùng gõ vào `re`. Với hạn chót thì lưu thời điểm kèm múi giờ.'),
  ],
  lab: { phut: 40, viec: [
    ['Write `events(text)` for lines such as `2026-12-23T17:30:00Z SM-7 delivered`: it returns a list of `(moment, code, state)` with an aware `datetime`, and ignores lines of another form. Codes look like `SM-7`, states are small letters.', 'Viết `events(text)` cho các dòng kiểu `2026-12-23T17:30:00Z SM-7 delivered`: trả về list các `(thời_điểm, mã, trạng_thái)` với `datetime` có múi giờ, và bỏ qua dòng có dạng khác. Mã kiểu `SM-7`, trạng thái là chữ thường.'],
    ['Write `per_day(events)`: how many `delivered` per **Vietnamese** calendar day, as a dict `"2026-12-24": 2`.', 'Viết `per_day(events)`: có bao nhiêu `delivered` trong mỗi ngày theo lịch **Việt Nam**, dạng dict `"2026-12-24": 2`.'],
    ['Write `last_month(today)`: the first day of the previous month and the first day of this month.', 'Viết `last_month(today)`: ngày đầu của tháng trước và ngày đầu của tháng này.'],
  ], dat: ['you get the output below: 17:30 UTC counts for the 24th.', 'ra đúng kết quả bên dưới: 17:30 UTC tính cho ngày 24.'],
  giai: [chay({ id: '5-6-lab', tep: { 'per_day.py': `
import re
from collections import Counter
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

VN = ZoneInfo("Asia/Ho_Chi_Minh")
LINE = re.compile(r"(?P<at>\\S+Z) (?P<code>SM-\\d+) (?P<state>[a-z]+)")


def events(text):
    found = []
    for line in text.splitlines():
        m = LINE.fullmatch(line.strip())
        if m:
            found.append((datetime.fromisoformat(m["at"]), m["code"], m["state"]))
    return found


def per_day(events):
    days = Counter()
    for moment, _, state in events:
        if state == "delivered":
            days[moment.astimezone(VN).date().isoformat()] += 1
    return dict(days)


def last_month(today):
    this = today.replace(day=1)
    return (this - timedelta(days=1)).replace(day=1), this


#---
text = """2026-12-23T16:59:00Z SM-1 delivered
2026-12-23T17:30:00Z SM-7 delivered
2026-12-24T01:00:00Z SM-8 delivered
2026-12-24T02:00:00Z SM-9 failed
backup finished"""
found = events(text)
print(len(found), found[1])
print(per_day(found))
print(*last_month(date(2027, 1, 15)), *last_month(date(2028, 3, 31)))
` }, lenh: 'python3 per_day.py' })] },
  tu: [['naive / aware', 'A `datetime` without or with a time zone.', '`datetime` không có hoặc có múi giờ.'], ['UTC', 'The common clock of all computers, without summer time.', 'Đồng hồ chung của mọi máy tính, không có giờ mùa hè.'], ['ISO 8601', '`2026-12-23T17:30:00Z`: sorts correctly as text.', '`2026-12-23T17:30:00Z`: sắp như chuỗi vẫn đúng thứ tự.'], ['named group', '`(?P<name>…)`: a part of the match with a name.', '`(?P<tên>…)`: một phần của chỗ khớp, có tên.', 'nhóm có tên'], ['raw string', '`r"…"`: a backslash is just a backslash.', '`r"…"`: dấu gạch chéo chỉ là dấu gạch chéo.', 'chuỗi thô']],
  chot: [['Store UTC, show local time, never compare without a zone.', 'Lưu UTC, hiện giờ địa phương, không so khi thiếu múi giờ.'], ['Periods: from the first day, excluding the day after the last.', 'Khoảng thời gian: từ ngày đầu, không gồm ngày ngay sau ngày cuối.'], ['`fullmatch` for checking, `finditer` for finding.', '`fullmatch` để kiểm, `finditer` để tìm.'], ['A named group and `re.VERBOSE` make patterns readable.', 'Nhóm có tên và `re.VERBOSE` làm cho mẫu đọc được.']],
  nguon: [['datetime', ['Aware and naive objects.', 'Đối tượng có và không có múi giờ.'], 'https://docs.python.org/3/library/datetime.html'], ['zoneinfo', ['Time zones by name.', 'Múi giờ theo tên.'], 'https://docs.python.org/3/library/zoneinfo.html'], ['Regular Expression HOWTO', ['From the basics to verbose patterns.', 'Từ căn bản tới mẫu nhiều dòng.'], 'https://docs.python.org/3/howto/regex.html']],
  lien: [[['Regular expressions: the complete syntax', 'Biểu thức chính quy: cú pháp đầy đủ'], ['Classes, repetitions, groups, in the IDE course.', 'Lớp ký tự, lượng từ, nhóm, ở khoá IDE và đồ nghề.'], '/courses/ide-va-do-nghe-dev/learn?lessonSlug=ide-4-1-cu-phap'], [['Patterns that hang a server: ReDoS', 'Mẫu làm treo máy chủ: ReDoS'], ['Measured, in the same course.', 'Có đo thật, ở cùng khoá đó.'], '/courses/ide-va-do-nghe-dev/learn?lessonSlug=ide-4-5-redos']],
});

export default [B4, B5, B6];
