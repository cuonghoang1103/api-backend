/** Chương 4, Bài 4.1 và 4.2: PostgreSQL qua SQLModel rồi SQLAlchemy. Mọi output chạy thật (30/12/2026): FastAPI 0.168.4, SQLAlchemy 2.1.10, SQLModel 0.0.51, psycopg 3.3.11, PostgreSQL 18. */
import { bai, h, p, ul, ol, bang, bay, kexau, hinh, ma, chay } from './_chung.mjs';

const PG = ['pg.py'];
const KHO = ['world.py', 'pg.py', 'stock.py', 'ask.py'];

const DON = `
from typing import Annotated

from pydantic import StringConstraints
from sqlmodel import Field, SQLModel

Code = Annotated[str, StringConstraints(pattern=r"^SM-[0-9]{4}$")]


class ParcelBase(SQLModel):
    code: Code
    receiver: str = Field(min_length=1, max_length=80)
    weight_kg: float = Field(gt=0, le=30)


class ParcelIn(ParcelBase):
    model_config = {"extra": "forbid"}


class Parcel(ParcelBase, table=True):
    __tablename__ = "parcels"
    code: str = Field(primary_key=True)
    fee: int
    status: str = "waiting"
    internal_note: str | None = None


class ParcelOut(ParcelBase):
    fee: int
    status: str
`;

export const B1 = bai({
  so: '4.1', slug: 'fa-4-1-sqlmodel-co-ban', ten: ['SQLModel: one model for API and database', 'SQLModel: một model dùng chung cho API và database'],
  h2: ['An archive that remembers', 'Một phòng lưu trữ biết nhớ'],
  moTa: 'PostgreSQL thật bằng một lệnh cài, không cần Docker; chạy chương trình ba lần để thấy biến thì quên còn bảng thì nhớ; một lớp Python thành một bảng, nhìn từng câu SQL thật sự được gửi; dùng một lớp cho cả API lẫn bảng thì kiện hàng nặng âm 2,5 kg và cước 0 đồng vẫn được lưu; tách thành bốn lớp cùng họ; và hai con đường khiến số điện thoại của khách chui vào nhật ký lỗi.',
  lead: ['Until now every restart has wiped the slate. A parcel was reported lost, the server started again, and the parcel was back on the truck. From today on, things stay: the pretend archive goes, a real PostgreSQL comes. The first part of this lesson is pleasant. In the second part a parcel of minus 2.5 kilograms walks in through the front door.', 'Tới giờ, cứ khởi động lại là mọi thứ trắng tinh. Một đơn vừa báo thất lạc, máy chủ bật lại, thế là đơn đó lại nằm trên xe. Từ hôm nay thì mọi thứ ở lại: phòng lưu trữ giả ra về, PostgreSQL thật bước vào. Phần đầu bài này dễ chịu. Tới phần hai, một kiện hàng nặng âm 2,5 kg đi thẳng vào cửa chính.'],
  khoi: [
    h('1. PostgreSQL, with one command', '1. PostgreSQL, bằng một lệnh'),
    p('In the folder `tra-don` (not in an example folder) type `uv sync --group db`. That downloads about 35 MB: SQLAlchemy, SQLModel, Alembic, and a complete PostgreSQL 18 in a Python package. Nothing is installed in your system, no Docker, no password. The server and all its data live in the folder `tra-don/pg`.', 'Trong thư mục `tra-don` (không phải thư mục ví dụ), gõ `uv sync --group db`. Lệnh đó tải chừng 35 MB: SQLAlchemy, SQLModel, Alembic, và nguyên một PostgreSQL 18 gói trong một gói Python. Không cài gì vào hệ thống, không Docker, không mật khẩu. Máy chủ và toàn bộ dữ liệu của nó nằm trong thư mục `tra-don/pg`.'),
    ul(['No `pg.py` in your folder? Then you downloaded the project before Chapter 4 existed. Fetch it again in [Lesson 0.1](/courses/fastapi/learn?lessonSlug=fa-0-1-cai-dat) and copy your folder `lessons` over.', 'Không thấy `pg.py` trong thư mục? Vậy bạn đã tải dự án từ trước khi có Chương 4. Tải lại ở [Bài 0.1](/courses/fastapi/learn?lessonSlug=fa-0-1-cai-dat) rồi chép thư mục `lessons` của bạn sang.'],
      ['**No space in the path.** On macOS and Linux this package does not start if there is a space somewhere in the path, as in `My Projects/tra-don`. Accents are no problem.', '**Đường dẫn không được có dấu cách.** Trên macOS và Linux, gói này không khởi động được nếu đường dẫn có dấu cách, như `Bai tap/tra-don`. Chữ có dấu tiếng Việt thì không sao.'],
      ['You already have a PostgreSQL, or the package does not run on your computer? Then read the block at the end of this part.', 'Bạn có sẵn PostgreSQL, hoặc gói này không chạy trên máy bạn? Đọc khối ở cuối mục này.']),
    p('Now the smallest program that shows the difference. It writes the same visitor into a list and into a table. Run it three times:', 'Giờ tới chương trình nhỏ nhất cho thấy sự khác nhau. Nó ghi cùng một vị khách vào một danh sách và vào một bảng. Chạy nó ba lần:'),
    chay({ id: '4-1-nho', o: '4-1-memory', co: PG, tep: { 'visits.py': `
from sqlmodel import Field, Session, SQLModel, create_engine, func, select

from pg import url


class Visit(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str


engine = create_engine(url())
SQLModel.metadata.create_all(engine)  # ⟦makes the table if it is not there|||chưa có bảng thì tạo⟧
in_memory = []

in_memory.append("Lan")
with Session(engine) as session:
    session.add(Visit(name="Lan"))
    session.commit()
    in_table = session.scalar(select(func.count(Visit.id)))
print("list:", len(in_memory), "  table:", in_table)
` }, lenh: ['uv run pg.py --empty', 'uv run visits.py', 'uv run visits.py', 'uv run visits.py'] }),
    p('The list begins at zero each time, the table goes on counting. The data are not in your program any more. They are in **another program** that keeps running when yours ends, and yours talks to it over a connection:', 'Lần nào danh sách cũng bắt đầu từ số 0, còn bảng thì đếm tiếp. Dữ liệu không còn nằm trong chương trình của bạn nữa. Nó nằm trong **một chương trình khác**, vẫn chạy khi chương trình của bạn đã xong, và hai bên nói chuyện qua một kết nối:'),
    hinh(`
  your program                    PostgreSQL
 ┌──────────────────────┐        ┌───────────────┐
 │ Session   one visit  │        │ keeps running │
 │   │                  │        │               │
 │ engine    the pool ══╪══SQL══▶│ tables        │
 │           of lines   │◀═rows══│   │           │
 └──────────────────────┘        └───┼───────────┘
   ends, forgets                     ▼
                                  files in pg/
`, `
  chương trình của bạn            PostgreSQL
 ┌──────────────────────┐        ┌───────────────┐
 │ Session   một lượt   │        │ vẫn chạy tiếp │
 │   │                  │        │               │
 │ engine    bể         ╪══SQL══▶│ các bảng      │
 │           kết nối    │◀═dòng══│   │           │
 └──────────────────────┘        └───┼───────────┘
   xong là quên                      ▼
                                  tệp trong pg/
`),
    bang([['Name', 'Tên'], ['What it is', 'Là gì'], ['How many', 'Bao nhiêu cái'], ['In Chapter 3 it was', 'Ở Chương 3 nó là']],
      ['`engine`', ['knows the address and keeps the connections', 'biết địa chỉ và giữ các kết nối'], ['one for the whole program', 'một cho cả chương trình'], ['the archive', 'phòng lưu trữ']],
      ['`Session`', ['one piece of work, from beginning to end', 'một phần việc, từ đầu tới cuối'], ['one per request', 'mỗi yêu cầu một cái'], ['a desk', 'một cái bàn']],
      ['`commit()`', ['from now on it counts, for everybody', 'từ giờ có hiệu lực, với tất cả mọi người'], ['one per piece of work', 'mỗi phần việc một lần'], ['the stamp', 'con dấu']]),
    bay(['the example says something else the second time', 'chạy lần hai thì ra khác'], 'From this chapter on your examples remember. Order SM-3001 a second time and you get 409 instead of 201; that is right, it is there already. To begin again: stop your server, type `uv run pg.py --empty` in the folder of the example, start the server. It empties only the database of this one folder.', 'Từ chương này, các ví dụ của bạn biết nhớ. Đặt đơn SM-3001 lần thứ hai thì nhận 409 thay vì 201; vậy là đúng, vì đơn đã có rồi. Muốn làm lại từ đầu: tắt máy chủ của bạn, gõ `uv run pg.py --empty` trong thư mục ví dụ, rồi bật lại máy chủ. Lệnh đó chỉ xoá sạch cơ sở dữ liệu của đúng thư mục này.'),
    p('**If the package does not run on your computer.** We have run it on a Mac. Its makers offer it for Windows and Linux too, but we have not tried it there. Any other PostgreSQL will do, and nothing changes in the lessons except one address. Take one of these two:', '**Nếu gói này không chạy trên máy bạn.** Chúng tôi đã chạy nó trên Mac. Nhóm làm gói có bản cho Windows và Linux, nhưng chúng tôi chưa thử ở đó. PostgreSQL nào khác cũng được, và trong bài không có gì đổi ngoài đúng một địa chỉ. Chọn một trong hai cách:'),
    ul(['**Installed.** Take the installer for your system from [postgresql.org](https://www.postgresql.org/download/) (version 16 or newer). It asks for a password for the user `postgres` and proposes port 5432.', '**Cài thẳng.** Lấy bộ cài cho hệ điều hành của bạn ở [postgresql.org](https://www.postgresql.org/download/) (bản 16 trở lên). Nó hỏi mật khẩu cho người dùng `postgres` và gợi ý cổng 5432.'],
      ['**In Docker**, if you have it already: `docker run --name tradon-pg -e POSTGRES_PASSWORD=tradon -p 5433:5432 -d postgres:18`. Here the port is 5433.', '**Bằng Docker**, nếu bạn đã có sẵn: `docker run --name tradon-pg -e POSTGRES_PASSWORD=tradon -p 5433:5432 -d postgres:18`. Ở đây cổng là 5433.']),
    p('Then tell `pg.py` the address. It is the only place that knows it; every example asks `pg.url()`. Do this in **each** terminal, before the examples:', 'Rồi báo địa chỉ cho `pg.py`. Đó là nơi duy nhất biết địa chỉ; ví dụ nào cũng hỏi `pg.url()`. Gõ trong **từng** cửa sổ lệnh, trước khi chạy ví dụ:'),
    ma('text', `
⟦Windows (PowerShell)|||Windows (PowerShell)⟧
  $env:PG_SERVER = "postgresql://postgres:tradon@localhost:5433"
⟦macOS, Linux|||macOS, Linux⟧
  export PG_SERVER=postgresql://postgres:tradon@localhost:5433
⟦both: does it answer?|||cả hai: nó có trả lời không?⟧
  uv run pg.py
`),
    p('Put your own password and port there. `pg.py` only touches databases whose names begin with `lesson_`; `--stop` leaves your server alone. If even `uv sync --group db` fails because of the package, leave it out: `uv sync --group db --no-install-package pixeltable-pgserver`. (We wrote all outputs of this chapter down over this very road, `PG_SERVER` with an installed PostgreSQL 18 on a Mac. The Docker line and Windows we have not tried.)', 'Thay mật khẩu và cổng của bạn vào. `pg.py` chỉ đụng tới những cơ sở dữ liệu có tên bắt đầu bằng `lesson_`; `--stop` không tắt máy chủ của bạn. Nếu ngay lệnh `uv sync --group db` cũng hỏng vì gói này thì bỏ nó ra: `uv sync --group db --no-install-package pixeltable-pgserver`. (Mọi output của chương này được ghi lại bằng đúng con đường đó: `PG_SERVER` với PostgreSQL 18 cài sẵn trên Mac. Dòng Docker và Windows thì chúng tôi chưa thử.)'),
    h('2. A class becomes a table', '2. Một lớp thành một bảng'),
    p('`table=True` turns the class into a table, each field into a column. `str` becomes `VARCHAR`, `X | None` allows an empty cell. You do not have to believe that: SQLAlchemy, on which SQLModel stands, calls a function before it sends anything, and there we listen.', '`table=True` biến lớp thành bảng, mỗi trường thành một cột. `str` thành `VARCHAR`, `X | None` thì cho phép ô trống. Bạn không cần tin suông: SQLAlchemy, thứ nằm bên dưới SQLModel, gọi một hàm trước khi gửi bất cứ câu nào, và ta nghe lén ở đó.'),
    chay({ id: '4-1-nghe-len', o: '4-1-listen', co: PG, tep: { 'listen.py': `
from datetime import date

from sqlalchemy import event
from sqlmodel import Field, Session, SQLModel, create_engine, select

from pg import url


class Parcel(SQLModel, table=True):
    __tablename__ = "parcels"
    code: str = Field(primary_key=True)
    receiver: str
    fee: int = 15_000
    promised: date | None = None


engine = create_engine(url())
SQLModel.metadata.drop_all(engine)


@event.listens_for(engine, "before_cursor_execute")
def show(connection, cursor, statement, values, context, many):
    if "pg_catalog" not in statement:  # ⟦its own questions about the tables|||câu nó tự hỏi về các bảng⟧
        print("   ", " ".join(statement.split()), dict(values) or "")


print("create_all")
SQLModel.metadata.create_all(engine)
with Session(engine) as session:
    print("add")
    lan = Parcel(code="SM-3001", receiver="Lan")
    session.add(lan)
    print("commit")
    session.commit()
    print("lan.fee")
    print("  =", lan.fee)
    print("select")
    cheap = select(Parcel).where(Parcel.fee < 20_000).order_by(Parcel.code)
    print("  =", [parcel.receiver for parcel in session.exec(cheap)])
` }, lenh: 'uv run listen.py' }),
    p('Four things to see here:', 'Có bốn điều đáng nhìn:'),
    ol(['`add` sends nothing. The session only notes down what it will have to do; the `INSERT` goes out at the `commit`. That is the pencil from Lesson 3.2.', '`add` không gửi gì. Session chỉ ghi lại việc phải làm; câu `INSERT` đi vào lúc `commit`. Đó chính là bút chì ở Bài 3.2.'],
      ['The values travel **beside** the command, not in it: `%(code)s` here, `SM-3001` there. Whatever a caller writes into a name stays a name and never becomes a command. (Lesson 12.2 shows how people destroy this protection with their own hands.)', 'Giá trị đi **bên cạnh** câu lệnh, không nằm trong câu lệnh: `%(code)s` ở đây, `SM-3001` ở kia. Bên gọi viết gì vào ô tên thì nó vẫn là cái tên, không bao giờ thành lệnh. (Bài 12.2 cho thấy người ta tự tay phá lớp bảo vệ này ra sao.)'],
      ['After `commit`, the harmless `lan.fee` sends a `SELECT`. The session throws its copy away at the commit, because somebody else may have changed the row in the meantime. Remember this one; it comes back with a bang in Lesson 4.2.', 'Sau `commit`, chỉ đọc `lan.fee` thôi mà nó gửi một câu `SELECT`. Lúc commit, session vứt bản sao của mình đi, vì có thể người khác vừa sửa dòng đó. Nhớ lấy chuyện này; tới Bài 4.2 nó quay lại rất ồn ào.'],
      ['`Parcel.fee < 20_000` is not True or False. The class overloads `<` and builds a piece of SQL out of it.', '`Parcel.fee < 20_000` không ra True hay False. Lớp này định nghĩa lại dấu `<` để dựng ra một mẩu SQL.']),
    bay(['the object is suddenly empty', 'đối tượng bỗng trống trơn'], '`print(lan)` right after `commit()` shows an empty line, and you think that nothing was saved. The data are there; printing just does not trigger the `SELECT`. `session.refresh(lan)` fetches the row on purpose.', '`print(lan)` ngay sau `commit()` in ra một dòng trống, và bạn tưởng chưa lưu được gì. Dữ liệu vẫn còn; chỉ là lệnh in không kích hoạt câu `SELECT`. `session.refresh(lan)` chủ động lấy dòng đó về.'),
    h('3. One class for everything?', '3. Một lớp cho tất cả?'),
    p('A SQLModel class is a Pydantic model as well. So one could use the table as the form of the request, too: one class, no copying. It is what the name promises. Let us send five forms to such a route and then look into the table:', 'Lớp SQLModel cũng là một model Pydantic. Vậy có thể lấy luôn bảng làm tờ khai của yêu cầu: một lớp, khỏi chép lại. Cái tên của nó hứa đúng như thế. Ta gửi năm tờ khai vào một đường như vậy, rồi nhìn vào bảng:'),
    chay({ id: '4-1-mot-lop', o: '4-1-one', co: PG, tep: { 'one_class.py': `
from typing import Annotated

from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import StringConstraints
from sqlmodel import Field, Session, SQLModel, create_engine

from pg import url

Code = Annotated[str, StringConstraints(pattern=r"^SM-[0-9]{4}$")]


class Parcel(SQLModel, table=True):
    __tablename__ = "parcels"
    code: Code = Field(primary_key=True)
    receiver: str
    weight_kg: float = Field(gt=0, le=30)
    fee: int = 15_000
    status: str = "waiting"


engine = create_engine(url())
SQLModel.metadata.drop_all(engine)
SQLModel.metadata.create_all(engine)
app = FastAPI()


@app.post("/parcels")
def send(parcel: Parcel):
    with Session(engine) as session:
        session.add(parcel)
        session.commit()
        return "saved"


client = TestClient(app, raise_server_exceptions=False)
for form in (
    {"code": "SM-3001", "receiver": "Lan", "weight_kg": 2.5},
    {"code": "SM-3002", "receiver": "Minh", "weight_kg": -2.5},
    {"code": "XX-1", "receiver": "Ngọc", "weight_kg": 9000},
    {"code": "SM-3004", "receiver": "Sơn", "weight_kg": 4, "fee": 0,
     "status": "delivered"},
    {"code": "SM-3005", "weight_kg": 1},
):
    answer = client.post("/parcels", json=form)
    print(answer.status_code, answer.text, form)
` }, lenh: ['uv run one_class.py', 'uv run pg.py "select * from parcels order by code"'] }),
    p('A parcel of minus 2.5 kilograms. A code `XX-1`. A parcel that is already delivered and costs nothing, because the sender wrote it into the form. And where a field is missing, the database refuses, and the caller gets a 500 instead of a 422. All the rules stand in the class, `gt=0`, the pattern of the code, and none of them was asked.', 'Một kiện hàng nặng âm 2,5 kg. Một mã đơn là `XX-1`. Một đơn vừa gửi đã giao xong mà không mất đồng cước nào, vì người gửi tự điền như thế. Còn chỗ thiếu trường thì cơ sở dữ liệu từ chối, và bên gọi nhận 500 thay vì 422. Mọi luật đều nằm trong lớp, `gt=0`, mẫu của mã đơn, mà không luật nào được hỏi tới.'),
    p('That is no bug, it is a decision of SQLModel: **building an object of a class with `table=True` checks nothing** (only `Parcel.model_validate(…)` does, and nobody calls it here). The rows that come out of the database are taken as they are. As a request form, such a class is an open door.', 'Đó không phải lỗi, mà là lựa chọn của SQLModel: **dựng đối tượng từ lớp có `table=True` thì không kiểm gì cả** (chỉ `Parcel.model_validate(…)` mới kiểm, mà ở đây không ai gọi nó). Dòng nào lấy ra từ cơ sở dữ liệu thì nó nhận nguyên như vậy. Đem lớp ấy làm tờ khai thì chẳng khác nào mở toang cửa.'),
    h('4. A family of four', '4. Một nhà bốn lớp'),
    p('Think of the counter of the depot. There is the slip that the customer fills in, the card in the cabinet, and the receipt they take home. Three papers, with some lines in common. So we write the common lines once and inherit them:', 'Hãy nghĩ tới quầy gửi hàng. Có tờ phiếu khách điền, có tấm thẻ nằm trong tủ, và có biên nhận khách cầm về. Ba tờ giấy, chung nhau vài dòng. Vậy ta viết phần chung một lần rồi kế thừa:'),
    chay({ id: '4-1-mot-nha', o: '4-1-family', co: ['pg.py', 'ask.py'], app: 'main:app', tep: { 'shapes.py': DON, 'main.py': `
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, SQLModel, create_engine

from pg import url
from shapes import Parcel, ParcelIn, ParcelOut

engine = create_engine(url())


@asynccontextmanager
async def lifespan(app: FastAPI):
    SQLModel.metadata.create_all(engine)
    yield
    engine.dispose()


app = FastAPI(title="Tra Đơn", lifespan=lifespan)


def get_session():
    with Session(engine) as session:
        yield session


Db = Annotated[Session, Depends(get_session)]


@app.post("/parcels", status_code=201, response_model=ParcelOut)
def send(form: ParcelIn, db: Db):
    fee = 15_000 + 3_000 * int(form.weight_kg)
    parcel = Parcel(**form.model_dump(), fee=fee)
    db.add(parcel)
    try:
        db.commit()
    except IntegrityError:
        raise HTTPException(409, f"{form.code} is taken") from None
    db.refresh(parcel)
    return parcel


@app.get("/parcels/{code}", response_model=ParcelOut)
def show(code: str, db: Db):
    parcel = db.get(Parcel, code)
    if parcel is None:
        raise HTTPException(404, f"no parcel {code}")
    return parcel
` }, lenh: ['uv run ask.py POST /parcels code=SM-3001 receiver=Lan weight_kg:=2.5', 'uv run ask.py POST /parcels code=SM-3001 receiver=Minh weight_kg:=1', 'uv run ask.py POST /parcels code=SM-3002 receiver=Minh weight_kg:=-2.5 ⟨9⟩', 'uv run ask.py POST /parcels code=SM-3004 receiver=Sơn weight_kg:=4 fee:=0 ⟨9⟩', 'uv run ask.py POST /parcels code=XX-1 receiver=An weight_kg:=1 ⟨9⟩', 'uv run ask.py /parcels/SM-3001'] }),
    p('`ParcelIn` has no `table=True`, so it checks. It does not know `fee` and `status`, so nobody can set them from outside. `ParcelOut` does not know `internal_note`, so it does not go out. Only `Parcel` is a table, and only our own code ever builds one. `db.get(Parcel, code)` looks for a row by its primary key and gives `None` if there is none.', '`ParcelIn` không có `table=True` nên nó kiểm thật. Nó không biết `fee` và `status` nên không ai đặt được hai trường đó từ bên ngoài. `ParcelOut` không biết `internal_note` nên trường ấy không lọt ra. Chỉ `Parcel` là bảng, và chỉ mã của ta mới dựng nó. `db.get(Parcel, code)` tìm một dòng theo khoá chính, không có thì trả `None`.'),
    p('Look at the 409 as well. We did not first ask “is the code still free?”. We write, and let the database refuse: the primary key can exist only once, whoever comes at whatever moment. Why asking first is not enough, you will measure in Lesson 4.5.', 'Nhìn cả số 409 nữa. Ta không hỏi trước “mã này còn trống không?”. Ta cứ ghi, rồi để cơ sở dữ liệu từ chối: khoá chính chỉ có một, dù ai tới vào lúc nào. Vì sao hỏi trước là chưa đủ thì tới Bài 4.5 bạn sẽ tự đo.'),
    bay(['the pattern that nobody checks', 'cái mẫu không ai kiểm'], 'Many examples write the pattern into SQLModel’s own `Field`: `code: str = Field(regex=r"^SM-[0-9]{4}$")`. In the version of this course (0.0.51) that does **nothing**: no error, no warning, and `XX-1` goes through, also in a class without `table=True`. And `Field(pattern=…)`, as you know it from Pydantic, is a `TypeError`. With `StringConstraints` as above it works. We only noticed because a test sent a wrong code. So send every rule at least one value that it must refuse.', 'Nhiều ví dụ viết mẫu vào `Field` của SQLModel: `code: str = Field(regex=r"^SM-[0-9]{4}$")`. Ở phiên bản của khoá này (0.0.51), dòng đó **không làm gì cả**: không lỗi, không cảnh báo, và `XX-1` lọt qua, kể cả với lớp không có `table=True`. Còn `Field(pattern=…)` quen thuộc bên Pydantic thì ra `TypeError`. Dùng `StringConstraints` như trên thì được. Chúng tôi chỉ phát hiện ra nhờ một bài test gửi mã sai. Vậy luật nào bạn cũng nên gửi thử ít nhất một giá trị mà nó phải từ chối.'),
    h('5. SQLModel or SQLAlchemy?', '5. SQLModel hay SQLAlchemy?'),
    p('SQLModel is a thin layer. Below it works SQLAlchemy, which has existed since 2006. We have just seen that the “one class” turns into four; what remains of the advantage is that the common lines are inherited.', 'SQLModel là một lớp mỏng. Bên dưới là SQLAlchemy, có từ năm 2006. Ta vừa thấy “một lớp” rốt cuộc thành bốn; cái lợi còn lại là phần chung được kế thừa.'),
    bang(['', 'SQLModel', 'SQLAlchemy + Pydantic'],
      [['You write', 'Bạn viết'], ['one family of classes', 'một họ lớp'], ['tables with `Mapped[…]`, forms with `BaseModel`', 'bảng bằng `Mapped[…]`, tờ khai bằng `BaseModel`']],
      [['Mixing up form and table', 'Nhầm tờ khai với bảng'], ['easy, and silent', 'dễ nhầm, và im lặng'], ['impossible, FastAPI refuses at the start', 'không thể, FastAPI từ chối lúc khởi động']],
      [['Relations, locks, version numbers', 'Quan hệ, khoá dòng, số phiên bản'], ['go down to SQLAlchemy', 'phải xuống tận SQLAlchemy'], ['at home here', 'có sẵn ở đây']],
      [['Where you meet it', 'Bạn gặp nó ở đâu'], ['FastAPI’s own tutorial, small services', 'hướng dẫn của chính FastAPI, dịch vụ nhỏ'], ['most larger Python projects', 'phần lớn dự án Python cỡ lớn']]),
    p('You should be able to read both. From the next lesson on, this course uses SQLAlchemy for the tables and Pydantic for the forms, because the hard parts (relations, two people at once) live there.', 'Bạn nên đọc được cả hai. Từ bài sau, khoá này dùng SQLAlchemy cho bảng và Pydantic cho tờ khai, vì các phần khó (quan hệ, hai người cùng lúc) nằm ở đó.'),
    h('6. What your log knows about Lan', '6. Nhật ký của bạn biết gì về Lan'),
    p('One statement fails, and the message goes into the log. We look for the customer’s telephone number in it:', 'Một câu lệnh hỏng, và thông báo lỗi đi vào nhật ký. Ta tìm số điện thoại của khách trong đó:'),
    chay({ id: '4-1-nhat-ky', o: '4-1-log', co: PG, tep: { 'log.py': `
from sqlalchemy import create_engine, text
from sqlalchemy.exc import DBAPIError

from pg import url

LAN = {"receiver": "Lan", "phone": "0000 123 456"}
INSERT = text("INSERT INTO parcels (receiver, phone) VALUES (:receiver, :phone)")

with create_engine(url()).begin() as connection:
    connection.execute(text("DROP TABLE IF EXISTS parcels"))
    columns = "code text NOT NULL, receiver text, phone text"
    connection.execute(text(f"CREATE TABLE parcels ({columns})"))

for hidden in (False, True):
    engine = create_engine(url(), hide_parameters=hidden)
    try:
        with engine.begin() as connection:
            connection.execute(INSERT, LAN)
    except DBAPIError as error:
        print("hide_parameters =", hidden)
        for line in str(error).splitlines():
            print("  ", "LEAK" if "0000 123" in line else "    ", line[:66])
        kind, why = type(error.orig).__name__, error.orig.diag
        print("   safe:", kind, why.table_name, why.column_name)
` }, lenh: 'uv run log.py' }),
    p('Two sources, not one. SQLAlchemy adds the values that it has sent; `hide_parameters=True` stops that. But PostgreSQL itself quotes the whole refused row in its line `DETAIL`, and this text comes along in the error as well. So do not write `str(error)` into a log that others can read. The name of the error, the table and the column are enough to find the mistake.', 'Có hai nguồn, không phải một. SQLAlchemy ghi kèm các giá trị nó đã gửi; `hide_parameters=True` chặn được chuyện đó. Nhưng chính PostgreSQL cũng chép nguyên dòng bị từ chối vào dòng `DETAIL`, và đoạn chữ này đi theo lỗi luôn. Vậy đừng ghi `str(error)` vào nhật ký mà người khác đọc được. Tên lỗi, tên bảng và tên cột là đủ để tìm ra chỗ sai.'),
    kexau('Hardly anybody breaks into a well guarded database. They look for its copies. The address with the password in the middle, `postgresql://tradon:…@db/tradon`, stands in a forgotten test file on GitHub. The telephone numbers stand in the error log, and the log is read by three service companies and kept for years.\nDefence: the address comes from the settings as in Lesson 2.3, never from the code (SQLAlchemy prints `***` for the password, a plain `print(url())` does not); `echo=True` only on your own computer; and errors go into the log by name, table and column, not by their full text.', 'Hiếm ai đi phá một cơ sở dữ liệu được canh kỹ. Họ đi tìm bản sao của nó. Địa chỉ có mật khẩu nằm giữa, `postgresql://tradon:…@db/tradon`, nằm trong một tệp test bị bỏ quên trên GitHub. Số điện thoại thì nằm trong nhật ký lỗi, mà nhật ký có ba công ty dịch vụ cùng đọc và giữ mấy năm liền.\nCách phòng: địa chỉ lấy từ cấu hình như Bài 2.3, không bao giờ viết trong mã (SQLAlchemy in mật khẩu thành `***`, còn `print(url())` trơn thì không); `echo=True` chỉ dùng trên máy mình; và lỗi vào nhật ký bằng tên lỗi, bảng và cột, đừng ghi nguyên văn.'),
  ],
  lab: { phut: 45, viec: [
    ['In `garage.py`: the trucks of Sao Mai Express. The common part has `plate` (pattern `^[0-9]{2}[A-Z]-[0-9]{5}$`), `depot` (one of `HN`, `HUE`, `SG`) and `load_kg` (100 to 5000). The table `Truck` (name `trucks`, primary key `plate`) also has `mileage`, which begins at 0, and `workshop_note`, which may be empty. `TruckIn` refuses every unknown field. `TruckOut` shows all but the note.', 'Trong `garage.py`: xe tải của Sao Mai Express. Phần chung gồm `plate` (mẫu `^[0-9]{2}[A-Z]-[0-9]{5}$`), `depot` (một trong `HN`, `HUE`, `SG`) và `load_kg` (100 tới 5000). Bảng `Truck` (tên bảng `trucks`, khoá chính `plate`) có thêm `mileage`, bắt đầu từ 0, và `workshop_note`, được để trống. `TruckIn` từ chối mọi trường lạ. `TruckOut` cho xem tất cả trừ ghi chú.'],
    ['`POST /trucks` answers 201 with the truck, or 409 if the plate is taken. `GET /trucks?depot=HN` gives a list, the strongest truck first; without `depot`, all of them.', '`POST /trucks` trả 201 kèm chiếc xe, hoặc 409 nếu biển số đã có. `GET /trucks?depot=HN` trả về danh sách, xe chở khoẻ nhất đứng đầu; không có `depot` thì trả tất cả.'],
    ['The tables are made when the server starts. Every session is closed, whatever happens.', 'Các bảng được tạo lúc máy chủ khởi động. Session nào cũng được đóng, dù chuyện gì xảy ra.'],
  ], dat: ['the test gives the output below; the last line counts the connections that are still lent out.', 'bài test ra đúng kết quả bên dưới; dòng cuối đếm số kết nối còn đang bị mượn.'],
  giai: [chay({ id: '4-1-lab', o: '4-1-garage', co: PG, tep: { 'garage.py': `
from contextlib import asynccontextmanager
from typing import Annotated, Literal

from fastapi import Depends, FastAPI, HTTPException
from pydantic import StringConstraints
from sqlalchemy.exc import IntegrityError
from sqlmodel import Field, Session, SQLModel, create_engine, select

from pg import url


Plate = Annotated[str, StringConstraints(pattern=r"^[0-9]{2}[A-Z]-[0-9]{5}$")]


class TruckBase(SQLModel):
    plate: Plate
    depot: Literal["HN", "HUE", "SG"]
    load_kg: int = Field(ge=100, le=5000)


class TruckIn(TruckBase):
    model_config = {"extra": "forbid"}


class Truck(TruckBase, table=True):
    __tablename__ = "trucks"
    plate: str = Field(primary_key=True)
    depot: str
    mileage: int = 0
    workshop_note: str | None = None


class TruckOut(TruckBase):
    mileage: int


engine = create_engine(url())


@asynccontextmanager
async def lifespan(app: FastAPI):
    SQLModel.metadata.create_all(engine)
    yield
    engine.dispose()


app = FastAPI(lifespan=lifespan)


def get_session():
    with Session(engine) as session:
        yield session


Db = Annotated[Session, Depends(get_session)]


@app.post("/trucks", status_code=201, response_model=TruckOut)
def buy(form: TruckIn, db: Db):
    truck = Truck(**form.model_dump())
    db.add(truck)
    try:
        db.commit()
    except IntegrityError:
        raise HTTPException(409, f"{form.plate} is taken") from None
    db.refresh(truck)
    return truck


@app.get("/trucks", response_model=list[TruckOut])
def garage(db: Db, depot: str | None = None):
    query = select(Truck).order_by(Truck.load_kg.desc(), Truck.plate)
    if depot:
        query = query.where(Truck.depot == depot)
    return db.exec(query).all()
`, 'try_garage.py': `
#---
from fastapi.testclient import TestClient

from garage import app, engine
from pg import empty

empty()
with TestClient(app) as client:
    for form in (
        {"plate": "29H-10001", "depot": "HN", "load_kg": 900},
        {"plate": "29H-10002", "depot": "HN", "load_kg": 2500},
        {"plate": "51C-30001", "depot": "SG", "load_kg": 1500},
        {"plate": "51C-30001", "depot": "SG", "load_kg": 1500},
        {"plate": "51C-30002", "depot": "DN", "load_kg": 1500},
        {"plate": "51C-30003", "depot": "SG", "load_kg": 50, "mileage": 7},
        {"plate": "truck 9", "depot": "SG", "load_kg": 900},
    ):
        answer = client.post("/trucks", json=form)
        body = answer.json()
        if answer.status_code == 422:
            body = [error["loc"][-1] for error in body["detail"]]
        print(answer.status_code, body)
    print([truck["plate"] for truck in client.get("/trucks?depot=HN").json()])
    print([truck["load_kg"] for truck in client.get("/trucks").json()])
    print("still lent out:", engine.pool.checkedout())
` }, lenh: 'uv run try_garage.py' })] },
  tu: [['ORM', 'A layer that turns rows into objects and back.', 'Lớp trung gian biến dòng thành đối tượng và ngược lại.'], ['engine', 'Knows the address of the database and keeps the connections.', 'Biết địa chỉ cơ sở dữ liệu và giữ các kết nối.'], ['primary key', 'The column by which a row is known; no two are equal.', 'Cột để nhận ra một dòng; không có hai dòng trùng nhau.', 'khoá chính'], ['parameter', 'A value that travels beside the SQL, not in it.', 'Giá trị đi bên cạnh câu SQL, không nằm trong đó.', 'tham số']],
  chot: [['A class with `table=True` checks nothing; never use it as a form.', 'Lớp có `table=True` không kiểm gì; đừng bao giờ dùng nó làm tờ khai.'], ['Three papers: what comes in, what is kept, what goes out.', 'Ba tờ giấy: thứ gửi vào, thứ cất giữ, thứ trả ra.'], ['Let the database refuse duplicates, and answer 409.', 'Để cơ sở dữ liệu từ chối trùng lặp, rồi trả 409.']],
  nguon: [['FastAPI: SQL databases', ['The same family of classes in the official tutorial.', 'Cũng họ lớp này trong hướng dẫn chính thức.'], 'https://fastapi.tiangolo.com/tutorial/sql-databases/'], ['SQLModel: Multiple models with FastAPI', ['Why the one class becomes several.', 'Vì sao một lớp lại thành nhiều lớp.'], 'https://sqlmodel.tiangolo.com/tutorial/fastapi/multiple-models/']],
  lien: [[['PostgreSQL 0.4', 'PostgreSQL 0.4'], ['A server you talk to in SQL.', 'Một máy chủ mà bạn nói chuyện bằng SQL.'], '/courses/postgresql/learn?lessonSlug=postgresql-0-4-mo-hinh'], [['Python 10.5', 'Python 10.5'], ['SQL, parameters and transactions without an ORM.', 'SQL, tham số và giao dịch khi chưa có ORM.'], '/courses/python/learn?lessonSlug=py-10-5-sql']],
});

const TABLES = `
from datetime import date

from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Parcel(Base):
    __tablename__ = "parcels"

    code: Mapped[str] = mapped_column(primary_key=True)
    receiver: Mapped[str]
    depot: Mapped[str]
    weight_kg: Mapped[float]
    fee: Mapped[int]
    status: Mapped[str]
    driver: Mapped[str | None]
    promised: Mapped[date]
`;

export const B2 = bai({
  so: '4.2', slug: 'fa-4-2-sqlalchemy-async', ten: ['Async SQLAlchemy 2.1 sessions', 'Session bất đồng bộ với SQLAlchemy 2.1'],
  h2: ['Fifteen lines to the archive', 'Mười lăm đường dây tới phòng lưu trữ'],
  moTa: 'Bảng viết bằng SQLAlchemy 2.1 và câu hỏi viết bằng select(); cùng một API theo kiểu bất đồng bộ; đo nhiều cách viết với một trăm người hỏi cùng lúc: async không nhanh hơn def, số kết nối trong bể mới quyết định, còn trộn hai kiểu thì máy chủ chết đứng mười hai giây; ba cú vấp của người mới, thấy tận mắt; và hai cái trần để một câu truy vấn chậm không kéo sập tất cả.',
  lead: ['“Use async, it is faster.” You will hear this sentence often. In this lesson we measure it. A hundred people ask at the same moment, once with `def`, once with `await`. The result will surprise you, and afterwards you know which number really decides.', '“Dùng async đi, nhanh hơn.” Bạn sẽ nghe câu này nhiều. Bài này ta đem nó ra đo. Một trăm người hỏi cùng một lúc, một lần với `def`, một lần với `await`. Kết quả sẽ làm bạn ngạc nhiên, và sau đó bạn biết con số nào mới thật sự quyết định.'],
  khoi: [
    h('1. The table, and how to ask it', '1. Cái bảng, và cách hỏi nó'),
    p('This is what a table looks like in SQLAlchemy itself. `Mapped[str]` is a column that must not be empty, `Mapped[str | None]` one that may. `stock.py` from your project folder reads `data/` and fills every table that is called `parcels`, `people`, `events` or `depots`; it takes only the columns that you have declared.', 'Bảng viết bằng chính SQLAlchemy trông như dưới đây. `Mapped[str]` là cột không được trống, `Mapped[str | None]` là cột được phép trống. `stock.py` có sẵn trong thư mục dự án đọc `data/` rồi đổ đầy những bảng tên `parcels`, `people`, `events` hay `depots`; nó chỉ lấy những cột bạn đã khai.'),
    chay({ id: '4-2-hoi', o: '4-2-select', co: ['world.py', 'pg.py', 'stock.py'], tep: { 'tables.py': TABLES, 'questions.py': `
from sqlalchemy import create_engine, func, select
from sqlalchemy.orm import Session

from pg import url
from stock import fill
from tables import Base, Parcel

engine = create_engine(url())
fill(engine, Base.metadata)

with Session(engine) as db:
    one = db.get(Parcel, "SM-2001")
    print("get        ", one.code, one.status, one.promised)

    query = select(Parcel).where(Parcel.depot == "HUE", Parcel.weight_kg > 7)
    heavy = db.scalars(query.order_by(Parcel.code)).all()
    print("scalars    ", [parcel.code for parcel in heavy])

    count = select(func.count(Parcel.code)).where(Parcel.status == "lost")
    print("scalar     ", db.scalar(count))

    pairs = select(Parcel.code, Parcel.fee).order_by(Parcel.fee.desc(), Parcel.code)
    print("execute    ", db.execute(pairs.limit(2)).all())

    whole = select(Parcel).where(Parcel.code == "SM-2001")
    row = db.execute(whole).first()
    print("the trap   ", type(row).__name__, len(row), row[0].code)

    nobody = select(Parcel).where(Parcel.code == "SM-0001")
    print("none       ", db.scalars(nobody).one_or_none())
` }, lenh: 'uv run questions.py' }),
    bang([['You want', 'Bạn muốn'], ['Write', 'Viết']],
      [['one row by its primary key', 'một dòng theo khoá chính'], '`db.get(Parcel, code)`'],
      [['a list of objects', 'một danh sách đối tượng'], '`db.scalars(select(Parcel)…).all()`'],
      [['a single number', 'một con số'], '`db.scalar(select(func.count(…)))`'],
      [['several columns', 'nhiều cột'], '`db.execute(select(Parcel.code, Parcel.fee))`'],
      [['exactly one or none', 'đúng một hoặc không có'], '`db.scalars(…).one_or_none()`']),
    p('`execute` always gives **rows**, even if a row holds only one object. Hence the trap: `row.code` does not exist, `row[0].code` does. With whole objects, take `scalars`. And if you meet `db.query(Parcel).filter(…)` on the net: that is the style from before 2020. It still runs, but it knows no `await`.', '`execute` lúc nào cũng trả về **dòng**, kể cả khi dòng chỉ có một đối tượng. Vì vậy mới có cái bẫy: không có `row.code`, chỉ có `row[0].code`. Lấy nguyên đối tượng thì dùng `scalars`. Còn nếu gặp `db.query(Parcel).filter(…)` trên mạng: đó là lối viết từ trước năm 2020. Nó vẫn chạy, nhưng không biết `await`.'),
    h('2. The same with `await`', '2. Vẫn vậy, thêm `await`'),
    p('Three names change: `create_async_engine`, `AsyncSession`, and `await` in front of everything that talks to the database. The queries themselves stay letter for letter the same.', 'Có ba cái tên thay đổi: `create_async_engine`, `AsyncSession`, và chữ `await` đứng trước mọi thứ có nói chuyện với cơ sở dữ liệu. Bản thân các câu truy vấn thì giữ nguyên từng chữ.'),
    chay({ id: '4-2-async', o: '4-2-select', co: KHO, app: 'main:app', tep: { 'main.py': `
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from sqlalchemy import create_engine, func, select
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from pg import url
from stock import fill
from tables import Base, Parcel

engine = create_async_engine(url())
new_session = async_sessionmaker(engine, expire_on_commit=False)


@asynccontextmanager
async def lifespan(app: FastAPI):
    fill(create_engine(url()), Base.metadata)  # ⟦fresh data at every start|||mỗi lần bật là dữ liệu mới⟧
    yield
    await engine.dispose()


app = FastAPI(title="Tra Đơn", lifespan=lifespan)


async def get_db():
    async with new_session() as db:
        yield db


Db = Annotated[AsyncSession, Depends(get_db)]


@app.get("/depots/{depot}/waiting")
async def waiting(depot: str, db: Db) -> int:
    query = select(func.count(Parcel.code))
    here = Parcel.depot == depot, Parcel.status == "waiting"
    return await db.scalar(query.where(*here))


@app.post("/parcels/{code}/lost")
async def lost(code: str, db: Db):
    parcel = await db.get(Parcel, code)
    if parcel is None:
        raise HTTPException(404, f"no parcel {code}")
    if parcel.status != "on_truck":
        raise HTTPException(409, f"{code} is {parcel.status}")
    parcel.status = "lost"
    await db.commit()
    return {"code": parcel.code, "status": parcel.status}
` }, lenh: ['uv run ask.py /depots/HN/waiting', 'uv run ask.py POST /parcels/SM-2014/lost', 'uv run ask.py POST /parcels/SM-2014/lost'] }),
    p('Nobody wrote an `UPDATE`. The session notices that `parcel.status` has changed and sends it at the `commit`. `async_sessionmaker` is a mould: every `new_session()` comes out with the same settings. What `expire_on_commit=False` is for, you will see in part 4.', 'Không ai viết câu `UPDATE` cả. Session thấy `parcel.status` đã đổi và gửi nó đi lúc `commit`. `async_sessionmaker` là cái khuôn: `new_session()` nào đúc ra cũng cùng một thiết lập. Còn `expire_on_commit=False` để làm gì thì tới mục 4 bạn sẽ thấy.'),
    h('3. A hundred people: we measure', '3. Một trăm người: ta đem đo'),
    p('Three routes do the same thing: they let PostgreSQL wait for 0.1 seconds, as if the query were a slow one. Before you go on reading, write down your guess for each line. We measure twice, because in the first round the connections still have to be opened; the second round counts.', 'Ba đường cùng làm một việc: bắt PostgreSQL chờ 0,1 giây, coi như câu truy vấn chậm. Trước khi đọc tiếp, hãy ghi ra dự đoán của bạn cho từng dòng. Ta đo hai lượt, vì lượt đầu còn phải mở kết nối; lượt sau mới tính.'),
    chay({ id: '4-2-do', o: '4-2-measure', motLan: true, co: ['pg.py', 'many.py'], app: 'main:app', tep: { 'main.py': `
from typing import Annotated

from fastapi import Depends, FastAPI
from sqlalchemy import create_engine, text
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import Session

from pg import url

SLOW = text("SELECT pg_sleep(0.1)")
plain = create_engine(url())
eventual = create_async_engine(url())  # ⟦5 lines, at most 10 more|||5 đường dây, thêm tối đa 10⟧
wide = create_async_engine(url(), pool_size=50, max_overflow=0)
app = FastAPI()


def plain_db():
    with Session(plain) as db:
        yield db


async def eventual_db():
    async with AsyncSession(eventual) as db:
        yield db


async def wide_db():
    async with AsyncSession(wide) as db:
        yield db


@app.get("/def")
def one(db: Annotated[Session, Depends(plain_db)]):
    db.execute(SLOW)


@app.get("/await")
async def two(db: Annotated[AsyncSession, Depends(eventual_db)]):
    await db.execute(SLOW)


@app.get("/await-wide")
async def three(db: Annotated[AsyncSession, Depends(wide_db)]):
    await db.execute(SLOW)
` }, lenh: ['uv run many.py /def /await /await-wide', 'uv run many.py /def /await /await-wide'] }),
    p('`def` and `await` are about equally fast. Both have an engine with the usual pool: 5 connections, at most 10 more in a rush. 100 requests over 15 lines, 0.1 seconds each, that makes 7 rounds, about 0.7 seconds. `await` cannot change that; it only waits more cheaply. With 50 lines it takes two rounds.', '`def` và `await` nhanh xấp xỉ nhau. Cả hai đều có engine với bể mặc định: 5 kết nối, lúc đông thêm tối đa 10. 100 yêu cầu qua 15 đường dây, mỗi lượt 0,1 giây, thành 7 đợt, chừng 0,7 giây. `await` không đổi được chuyện đó; nó chỉ chờ rẻ hơn. Có 50 đường dây thì chỉ mất hai đợt.'),
    hinh(`
 100 requests
 ○○○○○○○○○○○○○○○○○○○…
   │     wait in line (pool_timeout: 30 s)
   ▼
 ┌─ pool ───────────────────────┐
 │ ■■■■■ + ■■■■■■■■■■           │  15 lines
 └───────────┬──────────────────┘
             ▼
        PostgreSQL               max. 100
        for ALL programs together
`, `
 100 yêu cầu
 ○○○○○○○○○○○○○○○○○○○…
   │     xếp hàng chờ (pool_timeout: 30 s)
   ▼
 ┌─ bể kết nối ─────────────────┐
 │ ■■■■■ + ■■■■■■■■■■           │  15 đường dây
 └───────────┬──────────────────┘
             ▼
        PostgreSQL               tối đa 100
        cho TẤT CẢ chương trình cộng lại
`),
    p('So simply take a pool of 500? No. PostgreSQL accepts 100 connections by default, from all programs together. Four workers with 15 each already make 60, and during the next release the old and the new version run at the same time. Calculate **workers × (`pool_size` + `max_overflow`)** and leave room.', 'Vậy cứ đặt bể 500 là xong? Không. PostgreSQL mặc định nhận 100 kết nối, tính chung mọi chương trình. Bốn worker, mỗi cái 15, đã là 60, và lúc đổi bản thì bản cũ với bản mới chạy cùng lúc. Hãy tính **số worker × (`pool_size` + `max_overflow`)** rồi chừa chỗ.'),
    p('And what if you mix the two: an ordinary `Session` inside an `async def`? No type checker complains, and with one visitor it works perfectly. Now twenty come at once, two times in a row. So that you do not have to wait for minutes, the pool gives up after 2 seconds instead of the usual 30:', 'Còn nếu trộn hai thứ: một `Session` thường nằm trong `async def`? Không công cụ kiểm kiểu nào kêu, và một người dùng thì nó chạy ngon lành. Giờ cho hai mươi người vào cùng lúc, hai lượt liền nhau. Để bạn khỏi phải chờ mấy phút, bể ở đây bỏ cuộc sau 2 giây thay vì 30 giây như mặc định:'),
    chay({ id: '4-2-tron', o: '4-2-mixed', motLan: true, co: ['pg.py', 'many.py'], app: 'main:app', tep: { 'main.py': `
from typing import Annotated

from fastapi import Depends, FastAPI
from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session

from pg import url

engine = create_engine(url(), pool_timeout=2)
app = FastAPI()


def get_db():
    with Session(engine) as db:
        yield db


@app.get("/mixed")
async def mixed(db: Annotated[Session, Depends(get_db)]):
    db.execute(text("SELECT pg_sleep(0.1)"))  # ⟦waits without await|||chờ mà không await⟧
` }, lenh: ['uv run many.py -n 20 /mixed', 'uv run many.py -n 20 /mixed'] }),
    p('In the first round the server was **dead** for almost twelve seconds, for everybody, and then came the errors. Fifteen requests took the fifteen lines, one after the other. The sixteenth waits for a free line, and it waits on the event loop. Giving a line back is work for the same event loop. So everybody waits for everybody, until the pool gives up, once for each request that is left. With the usual 30 seconds that would be two and a half minutes.', 'Ở lượt đầu, máy chủ **chết đứng** gần mười hai giây với tất cả mọi người, rồi mới tới lỗi. Mười lăm yêu cầu lần lượt lấy hết mười lăm đường dây. Yêu cầu thứ mười sáu chờ một đường dây trống, và nó chờ ngay trên vòng lặp sự kiện. Mà việc trả đường dây lại là việc của chính vòng lặp đó. Thế là ai cũng chờ ai, cho tới khi bể bỏ cuộc, mỗi yêu cầu còn lại một lần. Với 30 giây như mặc định thì thành hai phút rưỡi.'),
    p('In the second round it went well, only slowly: twenty times 0.1 seconds, neatly in a row. That is what makes this mistake so nasty. Whether it locks depends on who gives their line back in time. In your test it passes; on Monday morning it does not.', 'Tới lượt hai thì lại qua được, chỉ là chậm: hai mươi lần 0,1 giây, xếp hàng ngay ngắn. Lỗi này khó chịu ở chỗ đó. Có khoá hay không còn tuỳ ai kịp trả đường dây. Lúc bạn thử thì nó qua; sáng thứ hai thì không.'),
    bang([['Your route', 'Đường của bạn'], ['Session', 'Session'], ['', '']],
      ['`def`', '`Session`', ['good; runs in a thread', 'tốt; chạy trong một luồng']],
      ['`async def`', ['`AsyncSession` with `await`', '`AsyncSession` kèm `await`'], ['good; holds no thread while waiting', 'tốt; lúc chờ không giữ luồng nào']],
      ['`async def`', '`Session`', ['**never**: it holds up everybody and can lock itself in', '**không bao giờ**: giữ chân tất cả và có thể tự khoá mình']]),
    p('Which of the two good ones? `def` is simpler and forgives more. `await` pays when a request waits for several things (a database, another service, a model that writes word by word as in Chapter 7) or when very many wait at the same time. Do not mix them within one project without need.', 'Hai cách tốt thì chọn cách nào? `def` đơn giản hơn và dễ tha lỗi hơn. `await` đáng công khi một yêu cầu phải chờ nhiều thứ (cơ sở dữ liệu, dịch vụ khác, mô hình viết từng chữ như ở Chương 7) hoặc khi có rất nhiều người cùng chờ. Không có lý do thì đừng trộn cả hai trong một dự án.'),
    h('4. Three stumbles', '4. Ba cú vấp'),
    chay({ id: '4-2-vap', o: '4-2-select', co: ['world.py', 'pg.py', 'stock.py'], tep: { 'stumble.py': `
import asyncio

from sqlalchemy import create_engine, func, select
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine

from pg import url
from stock import fill
from tables import Base, Parcel

COUNT = select(func.count(Parcel.code))


async def main():
    engine = create_async_engine(url())
    print("1. one session, three questions at the same time")
    async with AsyncSession(engine) as db:
        three = (db.scalar(COUNT) for _ in range(3))
        for answer in await asyncio.gather(*three, return_exceptions=True):
            print("  ", str(answer))

    print("2. reading after the commit")
    async with AsyncSession(engine) as db:
        parcel = await db.get(Parcel, "SM-2001")
        await db.commit()
        try:
            print(parcel.status)
        except Exception as error:
            print("  ", str(error).splitlines()[0])

    print("3. the forgotten await")
    async with AsyncSession(engine) as db:
        answer = db.scalar(COUNT)
        print("  ", type(answer).__name__)
        print("  ", await answer)
    await engine.dispose()


fill(create_engine(url()), Base.metadata)
# ⟦on Windows, psycopg needs this kind of loop|||trên Windows, psycopg cần kiểu vòng lặp này⟧
asyncio.run(main(), loop_factory=asyncio.SelectorEventLoop)
` }, lenh: 'uv run stumble.py' }),
    ol(['**One session is one conversation.** Three questions at once over one line do not work. The mean part: when a connection is already open, the same line often passes without an error, and you only see the message on a bad day. Do not rely on it. One session per task, or one question after the other.', '**Một session là một cuộc nói chuyện.** Hỏi ba câu cùng lúc trên một đường dây thì không được. Oái oăm ở chỗ: khi đã có sẵn kết nối thì đúng dòng đó thường lại chạy qua mà không báo lỗi, và bạn chỉ thấy thông báo vào một ngày xui. Đừng trông vào điều đó. Mỗi việc một session, hoặc hỏi lần lượt từng câu.'],
      ['**MissingGreenlet.** After the commit the session has thrown its copy away (Lesson 4.1), so reading `parcel.status` wants to send a `SELECT`. But an attribute cannot `await`. `expire_on_commit=False` keeps the copy, and `await db.refresh(parcel)` fetches a new one. The words “greenlet” and “unexpected place” always mean: somewhere a query is hidden in front of which there is no `await`.', '**MissingGreenlet.** Sau commit, session đã vứt bản sao (Bài 4.1), nên đọc `parcel.status` là đòi gửi một câu `SELECT`. Mà một thuộc tính thì không `await` được. `expire_on_commit=False` giữ lại bản sao, còn `await db.refresh(parcel)` thì lấy bản mới. Gặp chữ “greenlet” và “unexpected place” thì luôn hiểu là: đâu đó có một câu truy vấn ẩn mà phía trước không có `await`.'],
      ['**The forgotten `await`** gives you a `coroutine` instead of a number. In a condition it is even treacherous: `if db.scalar(…):` is always true.', '**Quên `await`** thì bạn nhận một `coroutine` thay vì con số. Trong câu điều kiện nó còn hiểm hơn: `if db.scalar(…):` lúc nào cũng đúng.']),
    bay(['works with `dev`, fails with `run`', 'chạy `dev` thì được, chạy `run` thì hỏng'], 'Only on Windows: psycopg refuses the event loop that Python prefers there (`Psycopg cannot use the ProactorEventLoop`). `fastapi dev` happens to choose another one, `fastapi run` does not. Start it with `uv run uvicorn main:app --loop asyncio:SelectorEventLoop`. We have read this in the source code of both; we have no Windows computer to try it.', 'Chỉ xảy ra trên Windows: psycopg từ chối kiểu vòng lặp mà Python ưa dùng ở đó (`Psycopg cannot use the ProactorEventLoop`). `fastapi dev` tình cờ chọn kiểu khác, còn `fastapi run` thì không. Hãy bật bằng `uv run uvicorn main:app --loop asyncio:SelectorEventLoop`. Điều này chúng tôi đọc trong mã nguồn của cả hai; chúng tôi không có máy Windows để thử.'),
    h('5. Two ceilings', '5. Hai cái trần'),
    p('A pool is a shared thing. One slow question takes a line away from all others. Therefore every engine that faces the public needs two ceilings: how long may a question take, and how long does one wait for a line?', 'Bể kết nối là của chung. Một câu hỏi chậm lấy mất một đường dây của tất cả người khác. Vì vậy engine nào phục vụ công chúng cũng cần hai cái trần: một câu hỏi được phép kéo dài bao lâu, và chờ một đường dây bao lâu thì thôi?'),
    chay({ id: '4-2-tran', o: '4-2-ceilings', motLan: true, co: ['pg.py', 'ask.py', 'many.py'], app: 'main:app', tep: { 'main.py': `
from typing import Annotated

from fastapi import Depends, FastAPI, Request
from fastapi.responses import JSONResponse
from psycopg.errors import QueryCanceled
from sqlalchemy import text
from sqlalchemy.exc import OperationalError, TimeoutError
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine

from pg import url

engine = create_async_engine(
    url(),
    pool_size=3,
    max_overflow=0,
    pool_timeout=0.5,  # ⟦seconds in the line|||số giây đứng chờ⟧
    connect_args={"options": "-c statement_timeout=1000"},  # ⟦milliseconds|||mili giây⟧
)
app = FastAPI()


@app.exception_handler(TimeoutError)
@app.exception_handler(OperationalError)
def busy(request: Request, error: Exception):
    slow = isinstance(getattr(error, "orig", None), QueryCanceled)
    why = "this question takes too long" if slow else "too many people, come back"
    return JSONResponse({"detail": why}, 503, headers={"Retry-After": "2"})


async def get_db():
    async with AsyncSession(engine) as db:
        yield db


@app.get("/report")
async def report(seconds: float, db: Annotated[AsyncSession, Depends(get_db)]):
    await db.execute(text("SELECT pg_sleep(:s)"), {"s": seconds})
    return "here it is"
` }, lenh: ['uv run ask.py /report seconds==0.1', 'uv run ask.py /report seconds==20', 'uv run many.py -n 12 "/report?seconds=0.4"'] }),
    p('The report of twenty seconds is stopped after one, by PostgreSQL itself, and the line is free again. Of the twelve people, some get their answer and the others a quick, honest 503 instead of half a minute of silence. How long the line may be is a question for Chapter 13.', 'Bản báo cáo hai mươi giây bị chính PostgreSQL dừng sau một giây, và đường dây lại trống. Trong mười hai người, một số nhận được câu trả lời, số còn lại nhận 503 thật nhanh và thật thà, thay vì nửa phút im lặng. Hàng chờ nên dài tới đâu là chuyện của Chương 13.'),
    kexau('Without the two ceilings, nobody has to break in to switch you off. The attacker looks for the one slow page, a search without an index, a report over the whole year, and opens it fifteen times. After that no line is free. The log-in, the tracking, `/health` with its little `SELECT 1`: everything waits 30 seconds and then fails, and your monitoring says “the database is down”, although it is bored.\nDefence: `statement_timeout` and a short `pool_timeout` as above; a `limit` with a ceiling on every list; reports in the background (Chapter 6); and `/health` must not wait for the pool.', 'Không có hai cái trần thì chẳng ai cần đột nhập mới tắt được bạn. Kẻ xấu tìm đúng một trang chậm, một ô tìm kiếm không có chỉ mục, một báo cáo cả năm, rồi mở nó mười lăm lần. Thế là không còn đường dây nào trống. Đăng nhập, tra đơn, `/health` với câu `SELECT 1` bé xíu: tất cả chờ 30 giây rồi hỏng, và hệ thống theo dõi báo “cơ sở dữ liệu chết rồi”, trong khi nó đang ngồi chơi.\nCách phòng: `statement_timeout` và `pool_timeout` ngắn như trên; danh sách nào cũng có `limit` kèm trần; báo cáo thì chạy nền (Chương 6); và `/health` không được đứng chờ bể kết nối.'),
  ],
  lab: { phut: 45, viec: [
    ['In `board.py` (next to `tables.py` of this lesson) with `AsyncSession`: `GET /drivers/{driver}/parcels` gives the codes of all parcels of this driver, sorted; `?status=on_truck` narrows it down. A driver without parcels gives an empty list.', 'Trong `board.py` (đặt cạnh `tables.py` của bài này), dùng `AsyncSession`: `GET /drivers/{driver}/parcels` trả về mã mọi đơn của tài xế đó, đã sắp xếp; `?status=on_truck` thì lọc bớt. Tài xế không có đơn nào thì trả danh sách rỗng.'],
    ['`GET /depots/{depot}/takings`: `{"parcels": …, "fees": …}`, the number and the sum of the fees of the delivered parcels, with **one** query (`func.sum`). For an unknown depot both are 0; careful, `sum` over nothing is not 0.', '`GET /depots/{depot}/takings`: `{"parcels": …, "fees": …}`, là số đơn đã giao và tổng cước của chúng, chỉ bằng **một** câu truy vấn (`func.sum`). Kho lạ thì cả hai bằng 0; coi chừng, `sum` trên không có gì thì không ra 0.'],
    ['`POST /parcels/{code}/handover` with the form `{"driver": "D03"}`: only a `waiting` parcel can be handed over (404, 409); it is then `on_truck` with this driver. The answer has `code`, `driver` and `status`, read **after** the commit.', '`POST /parcels/{code}/handover` với tờ khai `{"driver": "D03"}`: chỉ đơn đang `waiting` mới giao cho tài xế được (404, 409); sau đó nó thành `on_truck` với tài xế ấy. Câu trả lời gồm `code`, `driver` và `status`, đọc **sau** commit.'],
  ], dat: ['the test gives the output below, and no line is lent out at the end.', 'bài test ra đúng kết quả bên dưới, và cuối cùng không còn đường dây nào bị mượn.'],
  giai: [chay({ id: '4-2-lab', o: '4-2-select', co: ['world.py', 'pg.py', 'stock.py'], tep: { 'board.py': `
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from pg import url
from tables import Parcel

engine = create_async_engine(url())
new_session = async_sessionmaker(engine, expire_on_commit=False)
app = FastAPI()


class Handover(BaseModel):
    driver: str


async def get_db():
    async with new_session() as db:
        yield db


Db = Annotated[AsyncSession, Depends(get_db)]


@app.get("/drivers/{driver}/parcels")
async def of_driver(driver: str, db: Db, status: str | None = None) -> list[str]:
    query = select(Parcel.code).where(Parcel.driver == driver)
    if status:
        query = query.where(Parcel.status == status)
    return (await db.scalars(query.order_by(Parcel.code))).all()


@app.get("/depots/{depot}/takings")
async def takings(depot: str, db: Db):
    fees = func.coalesce(func.sum(Parcel.fee), 0)
    query = select(func.count(Parcel.code), fees)
    query = query.where(Parcel.depot == depot, Parcel.status == "delivered")
    count, total = (await db.execute(query)).one()
    return {"parcels": count, "fees": total}


@app.post("/parcels/{code}/handover")
async def handover(code: str, form: Handover, db: Db):
    parcel = await db.get(Parcel, code)
    if parcel is None:
        raise HTTPException(404, f"no parcel {code}")
    if parcel.status != "waiting":
        raise HTTPException(409, f"{code} is {parcel.status}")
    parcel.status, parcel.driver = "on_truck", form.driver
    await db.commit()
    return {"code": code, "driver": parcel.driver, "status": parcel.status}
`, 'try_board.py': `
#---
import asyncio

from fastapi.testclient import TestClient
from sqlalchemy import create_engine

from board import app, engine
from pg import url
from stock import fill
from tables import Base

fill(create_engine(url()), Base.metadata)
loop = {"loop_factory": asyncio.SelectorEventLoop}  # ⟦for Windows|||cho Windows⟧
with TestClient(app, backend_options=loop) as client:
    for path in (
        "/drivers/D03/parcels?status=on_truck", "/drivers/D99/parcels",
        "/depots/HUE/takings", "/depots/DN/takings",
    ):
        print(path, client.get(path).json())
    for code in ("SM-2006", "SM-2006", "SM-0001"):
        path = f"/parcels/{code}/handover"
        answer = client.post(path, json={"driver": "D03"})
        print(answer.status_code, answer.json())
    print(client.get("/drivers/D03/parcels?status=on_truck").json())
print("still lent out:", engine.pool.checkedout())
` }, lenh: 'uv run try_board.py' })] },
  tu: [['pool', 'Connections that are kept ready and lent out in turn.', 'Các kết nối giữ sẵn, cho mượn luân phiên.', 'bể kết nối'], ['`Mapped`', 'Says that an attribute is a column of the table.', 'Cho biết một thuộc tính là một cột của bảng.'], ['`expire_on_commit`', 'Whether the session throws its copies away at the commit.', 'Session có vứt bản sao lúc commit hay không.'], ['`statement_timeout`', 'After this time PostgreSQL stops a question by itself.', 'Quá thời gian này thì PostgreSQL tự dừng câu hỏi.']],
  chot: [['`await` waits more cheaply, not faster; the pool decides.', '`await` chờ rẻ hơn chứ không nhanh hơn; bể kết nối mới quyết định.'], ['Never a plain `Session` in an `async def`.', 'Không bao giờ dùng `Session` thường trong `async def`.'], ['One session per request, one question at a time.', 'Mỗi yêu cầu một session, mỗi lúc một câu hỏi.'], ['Two ceilings: for the question and for the line.', 'Hai cái trần: cho câu hỏi và cho hàng chờ.']],
  nguon: [['SQLAlchemy: Asynchronous I/O', ['AsyncSession, expired attributes, concurrent tasks.', 'AsyncSession, thuộc tính hết hạn, nhiều việc cùng lúc.'], 'https://docs.sqlalchemy.org/en/21/orm/extensions/asyncio.html'], ['SQLAlchemy: Connection pooling', ['Size, overflow and waiting time.', 'Kích thước, phần dư và thời gian chờ.'], 'https://docs.sqlalchemy.org/en/21/core/pooling.html']],
  lien: [[['PostgreSQL 14.1', 'PostgreSQL 14.1'], ['What a connection costs on the side of the server.', 'Một kết nối tốn những gì ở phía máy chủ.'], '/courses/postgresql/learn?lessonSlug=postgresql-14-1-gia-ket-noi'], [['Python 9.1', 'Python 9.1'], ['async and await from the beginning.', 'async và await từ đầu.'], '/courses/python/learn?lessonSlug=py-9-1-async-await']],
});

export default [B1, B2];
