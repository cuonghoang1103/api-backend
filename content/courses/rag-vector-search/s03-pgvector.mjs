/** Chương 3: pgvector trên PostgreSQL. Đo thật trên PostgreSQL 18.4 + pgvector 1.0.0. */
import { bai, h, p, ul, ol, bang, bay, kexau, o, dong, hinh, ma, chay, giai, lay, quiz } from './_chung.mjs';
import MA from './_ma.mjs';

const FIRST = `
SELECT extversion AS pgvector, split_part(version(), ' ', 2) AS postgresql
FROM pg_extension WHERE extname = 'vector';
SELECT count(*) AS chunks, count(DISTINCT passage) AS passages,
       min(vector_dims(embedding)) AS numbers
FROM chunks;
SELECT b.passage, b.title,
       round((a.embedding <=> b.embedding)::numeric, 3) AS distance
FROM chunks a JOIN chunks b ON b.id <> a.id
WHERE a.passage = 'ST26-3'
ORDER BY a.embedding <=> b.embedding
LIMIT 4;
`;

const CONFTEST = `
import pytest

import room
from load import main


@pytest.fixture(scope="session")
def db():
    with room.enter() as db:
        # ⟦only now, and only here|||chỉ từ lúc này, và chỉ ở đây⟧
        db.execute("DROP TABLE IF EXISTS chunks")
        main()
        yield db
`;
const TEST_PHONG = `
import os

import psycopg
import pytest
from psycopg.conninfo import conninfo_to_dict, make_conninfo

import room
from room import certain, practice_address

SETTING = "options=-csearch_path%3Dpublic"


@pytest.mark.parametrize("address", [
    "postgresql://an@127.0.0.1:5433/saomai",
    f"postgresql://an@127.0.0.1:5433/saomai?{SETTING}",
    "host=127.0.0.1 port=5433 user=an dbname=saomai",
    "postgresql://an@127.0.0.1:5433/saomai_test",
])
def test_always_the_other_database(address):
    parts = conninfo_to_dict(practice_address(address))
    assert parts == {"user": "an", "host": "127.0.0.1", "port": "5433",
                     "dbname": "saomai_test"}


@pytest.mark.parametrize("change", [
    {"dbname": "postgres"},
    {"options": "-c search_path=somewhere"},
])
def test_no_work_in_a_strange_place(db, change):
    address = make_conninfo(os.environ["DATABASE_URL"], **change)
    with psycopg.connect(address) as other, pytest.raises(RuntimeError):
        certain(other)


def test_enter_asks_before_it_opens_the_door(db, monkeypatch):
    here = os.environ["DATABASE_URL"]
    wrong = make_conninfo(here, dbname="postgres")
    monkeypatch.setattr(room, "practice_address", lambda address: wrong)
    with pytest.raises(RuntimeError):
        room.enter()
    assert os.environ["DATABASE_URL"] == here
`;
const TEST_TIM = `
from datetime import date

import numpy as np
import pytest

import load
from cutting import model
from data import questions
from filters import allowed
from ingest import collection
from search import nearest

PASSAGES = {p.id: p for p in collection()}
ASKED = questions()
VECTORS = model().questions([q.text for q in ASKED])


def found(db, q, vector, role=None, k=5):
    day = date.fromisoformat(q.as_of)
    rows = nearest(db, vector, day, q.role if role is None else role, k)
    return [(row.passage, row.part) for row in rows]


def test_sql_and_python_find_the_same(db):
    rows = db.execute("SELECT passage, part, embedding FROM chunks").fetchall()
    matrix = np.vstack([v.to_numpy() for _, _, v in rows])
    for q, vector in zip(ASKED, VECTORS, strict=True):
        near = np.argsort(-(matrix @ vector), kind="stable")
        ranked = [rows[i][:2] for i in near]
        good = [x for x in ranked if allowed(PASSAGES[x[0]], q.as_of, q.role)]
        assert found(db, q, vector) == good[:5], q.text


def test_nothing_secret_and_nothing_expired(db):
    for q, vector in zip(ASKED, VECTORS, strict=True):
        rows = found(db, q, vector, k=50)
        assert len(rows) == 50
        for passage, _ in rows:
            assert allowed(PASSAGES[passage], q.as_of, q.role), (q.text, passage)


@pytest.mark.parametrize(
    "day, handbook", [("2025-12-31", "ST24-3"), ("2026-01-01", "ST26-3")]
)
def test_the_first_and_the_last_day_count(db, day, handbook):
    rows = nearest(db, VECTORS[0], date.fromisoformat(day), "nhan-vien", k=400)
    assert {row.passage for row in rows} & {"ST24-3", "ST26-3"} == {handbook}


@pytest.mark.parametrize("role", ["", "NHAN-SU", "nhan-su' OR true --"])
def test_a_strange_role_opens_nothing(db, role):
    for q, vector in zip(ASKED, VECTORS, strict=True):
        assert found(db, q, vector, role) == found(db, q, vector, "nhan-vien")


def test_loading_twice_changes_nothing(db):
    before = [found(db, q, v) for q, v in zip(ASKED, VECTORS, strict=True)]
    load.main()
    assert db.execute("SELECT count(*) FROM chunks").fetchone() == (359,)
    assert before == [found(db, q, v) for q, v in zip(ASKED, VECTORS, strict=True)]
`;

const KHO = ['data.py', 'embed.py', 'measure.py', 'vector_cache.py', 'cutting.py', 'structure.py', 'read_pdf.py', 'ingest.py', 'db.py', 'schema.sql', 'load.py'];
const NHIEU = ['data.py', 'embed.py', 'measure.py', 'vector_cache.py', 'cutting.py', 'cut.py', 'structure.py', 'db.py', 'many.py', 'recall.py'];
const O = (bang, chi, n) => lay('3-2-so', new RegExp(`${bang}: exact[\\s\\S]*?${chi.replace('.', '\\.')} +${n}: recall +(\\d+)%`));

const B1 = bai({
  so: '3.1', slug: 'rag-3-1-cai-dat-pgvector', ten: ['Installing the pgvector extension', 'Cài extension pgvector'],
  h2: ['One more type of column, and the search moves into the database', 'Thêm một kiểu cột, và việc tìm dọn vào cơ sở dữ liệu'],
  moTa: 'Vì sao rời tệp numpy; ba cách có PostgreSQL kèm pgvector trên máy mình; cột vector(384); bảng chunks với nhãn là cột thật; nạp 359 đoạn và kiểm kết quả giống hệt numpy; các lỗi hay gặp; nâng cấp gói không có nghĩa là nâng cấp extension.',
  lead: ['Until now the vectors lie in a file, and Python compares all of them. That is fast and correct. But two programs cannot change the file at the same time, a deleted rule stays in it, and the sieve for dates and rights exists only if every programmer remembers it. A database solved all this forty years ago. It only has to learn what a vector is.', 'Tới giờ các vector nằm trong một tệp, và Python so với tất cả. Vừa nhanh vừa đúng. Nhưng hai chương trình không sửa tệp cùng lúc được, quy định đã xoá vẫn nằm đó, và cái sàng về ngày với quyền chỉ có nếu lập trình viên nào cũng nhớ. Cơ sở dữ liệu giải xong mấy chuyện này từ bốn mươi năm trước. Nó chỉ cần học thêm vector là gì.'],
  khoi: [
    h('1. A database with pgvector', '1. Một cơ sở dữ liệu có pgvector'),
    p('pgvector is an extension: a package that is added to PostgreSQL. Take **one** of these ways. If you do not know Docker or PostgreSQL yet: [Docker](/courses/docker), [PostgreSQL](/courses/postgresql).', 'pgvector là một extension: gói cài thêm vào PostgreSQL. Chọn **một** trong các cách sau. Chưa biết Docker hay PostgreSQL thì xem: [Docker](/courses/docker), [PostgreSQL](/courses/postgresql).'),
    ma('bash', `
# ⟦way 1: Docker, the same on Mac, Linux and Windows (PowerShell: write it in one line)|||cách 1: Docker, Mac, Linux và Windows như nhau (PowerShell: viết liền một dòng)⟧
docker run --name saomai-db -d -p 127.0.0.1:5433:5432 \\
  -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=saomai \\
  pgvector/pgvector:1.0.0-pg18

# ⟦way 2: Mac without Docker|||cách 2: Mac không dùng Docker⟧
brew install postgresql@18 pgvector
brew services start postgresql@18
$(brew --prefix)/opt/postgresql@18/bin/createdb saomai
export DATABASE_URL="postgresql://localhost:5432/saomai"

# ⟦way 3: a server that you already have, with the package of your system or provider|||cách 3: máy chủ bạn đã có, cài gói của hệ máy hoặc nhà cung cấp⟧
export DATABASE_URL="postgresql://user:password@host:5432/saomai"
`),
    p('In PowerShell the last line is `$env:DATABASE_URL = "…"`. The container of way 1 has **no password** (`trust`). That is acceptable for one reason only: `127.0.0.1` in front of the port means that nobody but your own computer can reach it. Never do this without these nine characters. And the data live **inside** the container: `docker stop` and `docker start` keep them, `docker rm` deletes them. For this course that is fine, `load.py` brings everything back; for real work add a volume. Way 3 needs PostgreSQL 15 or newer.', 'Trong PowerShell, dòng cuối viết là `$env:DATABASE_URL = "…"`. Container của cách 1 **không có mật khẩu** (`trust`). Chấp nhận được chỉ vì một lý do: `127.0.0.1` đứng trước số cổng nghĩa là chỉ máy của bạn vào được. Thiếu chín ký tự đó thì đừng bao giờ làm vậy. Còn dữ liệu thì nằm **bên trong** container: `docker stop` rồi `docker start` vẫn còn, `docker rm` là mất. Với khoá này thì không sao, `load.py` nạp lại được hết; làm thật thì gắn thêm volume. Cách 3 cần PostgreSQL 15 trở lên.'),
    p('Two small files, for the rest of the course. `db.py` opens the connection, `sql.py` runs a file with SQL and prints what comes back, on every system:', 'Hai tệp nhỏ dùng tới hết khoá. `db.py` mở kết nối, `sql.py` chạy một tệp SQL rồi in kết quả, hệ máy nào cũng dùng được:'),
    ma('python', MA['db.py'].ma, 'db.py'),
    ma('python', MA['sql.py'].ma, 'sql.py'),
    h('2. The table', '2. Bảng dữ liệu'),
    ma('sql', MA['schema.sql'].ma, 'schema.sql'),
    ul(['`vector(384)` is a type like `text` or `date`. The number in brackets is a promise: a vector of another length is refused.', '`vector(384)` là một kiểu như `text` hay `date`. Con số trong ngoặc là lời hứa: vector dài khác thì bị từ chối.'],
      ['The **labels are real columns**. `NOT NULL` at `valid_from` is the sentence “no date, no entry” from Lesson 2.4, and now the database itself says it. `valid_to` may be empty: still in force.', '**Nhãn là các cột thật**. `NOT NULL` ở `valid_from` chính là câu “không có ngày thì không được vào” của Bài 2.4, và giờ chính cơ sở dữ liệu nói câu đó. `valid_to` được trống: còn hiệu lực.'],
      ['`UNIQUE (passage, part)`: no chunk twice, however often somebody starts the program.', '`UNIQUE (passage, part)`: không đoạn nào có hai lần, dù ai đó chạy chương trình bao nhiêu lần.']),
    ma('python', MA['load.py'].ma, 'load.py'),
    ma('sql', FIRST, 'first.sql'),
    chay({ id: '3-1-nap', pg: true, co: [...KHO, 'sql.py'], tep: { 'first.sql': FIRST }, an: ['first.sql'], lenh: ['uv run load.py', 'uv run sql.py first.sql'] }),
    p('`<=>` is the cosine **distance**: 1 minus the cosine. Near means small now, so we sort upwards and take the first ones with `LIMIT`. The nearest neighbour of the wedding rule is its own old version. The label will take care of that.', '`<=>` là **khoảng cách** cosine: 1 trừ đi cosine. Giờ gần nghĩa là nhỏ, nên ta sắp tăng dần và lấy mấy dòng đầu bằng `LIMIT`. Hàng xóm gần nhất của quy định nghỉ cưới chính là bản cũ của nó. Cái nhãn sẽ lo chuyện này.'),
    h('3. Is it still the same search?', '3. Còn đúng là cách tìm cũ không?'),
    p('When something moves, compare. All 64 practice questions, once with numpy, once with SQL:', 'Dọn nhà thì phải đối chiếu. Cả 64 câu hỏi của phần tập, một lần bằng numpy, một lần bằng SQL:'),
    chay({ id: '3-1-giong', pg: true, truoc: ['uv run load.py'], co: KHO, tep: { 'same.py': `
import numpy as np

from cutting import model
from data import questions
from db import connect

with connect() as db:
    rows = db.execute("SELECT id, embedding FROM chunks ORDER BY id").fetchall()
    ids = np.array([id for id, _ in rows])
    vectors = np.vstack([v.to_numpy() for _, v in rows])
    query = "SELECT id FROM chunks ORDER BY embedding <=> %s LIMIT 5"
    asked, equal = questions(), 0
    for q, vector in zip(asked, model().questions([q.text for q in asked])):
        by_numpy = set(ids[np.argsort(-(vectors @ vector))[:5]].tolist())
        by_sql = {row[0] for row in db.execute(query, [vector])}
        equal += by_numpy == by_sql
        for id in by_numpy ^ by_sql:
            name = "SELECT passage, part, md5(text) FROM chunks WHERE id = %s"
            print(q.text, *db.execute(name, [id]).fetchone(), sep=" | ")
print(f"{equal} of {len(asked)} questions with the same five")
` }, lenh: 'uv run same.py' }),
    p('63 equal, one not, and the reason is worth knowing. The two chunks have the same fingerprint: the second half of Article 61 was not touched by the change of 2026, so the old and the new version contain exactly the same words, therefore exactly the same vector, and stand at **the same distance**. Who comes first in a tie is decided by nobody. If a test needs a fixed order, write `ORDER BY embedding <=> q, id`. And in the finished search the date throws one of the two out.', '63 câu giống, một câu không, và lý do thì đáng biết. Hai đoạn đó có cùng dấu vân tay: nửa sau của Điều 61 không bị lần sửa năm 2026 đụng tới, nên bản cũ và bản mới chứa đúng những chữ như nhau, vì vậy đúng một vector, và đứng ở **cùng khoảng cách**. Hoà nhau thì ai đứng trước không do ai quyết. Test nào cần thứ tự cố định thì viết `ORDER BY embedding <=> q, id`. Còn trong cách tìm hoàn chỉnh, cái ngày sẽ loại một trong hai.'),
    h('4. Error messages that you will meet', '4. Những lỗi bạn sẽ gặp'),
    chay({ id: '3-1-loi', pg: true, truoc: ['uv run load.py'], co: KHO, tep: { 'mistakes.py': `
import psycopg

from cutting import model
from db import connect

q = model().questions(["Mất thẻ thì sao?"])[0]
with connect() as db:
    distance = "SELECT %s::vector <=> embedding FROM chunks"
    for name, query, value in (
        ("vector of another model", distance, "[1,2,3]"),
        ("a list, not a vector", "SELECT embedding <=> %s FROM chunks", q.tolist()),
        ("a word in the vector", "SELECT %s::vector", "[1,zwei,3]"),
        ("not a number", "SELECT %s::vector", "[1,nan,3]"),
    ):
        try:
            db.execute(query, [value])
            print(f"{name}: no error")
        except psycopg.Error as e:
            print(f"{name}: {str(e).splitlines()[0]}")
` }, lenh: 'uv run mistakes.py' }),
    p('The second one is the most frequent: a Python list is an array for PostgreSQL. A numpy array becomes a vector, thanks to `register_vector` in `db.py`; for a list write `%s::vector`. And `type "vector" does not exist` means: `CREATE EXTENSION vector` is missing **in this database**. Every database needs it once.', 'Lỗi thứ hai hay gặp nhất: list của Python với PostgreSQL là một mảng. Mảng numpy thì thành vector, nhờ `register_vector` trong `db.py`; còn list thì viết `%s::vector`. Và `type "vector" does not exist` nghĩa là thiếu `CREATE EXTENSION vector` **trong cơ sở dữ liệu này**. Mỗi cơ sở dữ liệu phải làm một lần.'),
    bay(['the package is new, the extension is old', 'gói thì mới, extension thì cũ'], 'You update the package to 1.0, restart, and `extversion` still says 0.8.2. Updating the package puts new files on the disk; the functions inside your database stay as they were until you say `ALTER EXTENSION vector UPDATE`. This happened to us while writing this chapter, and every measurement of that morning had to be done again. Print the version at the start of every measurement.', 'Bạn nâng gói lên 1.0, khởi động lại, mà `extversion` vẫn báo 0.8.2. Nâng gói chỉ đặt tệp mới lên đĩa; các hàm trong cơ sở dữ liệu của bạn vẫn như cũ tới khi bạn gọi `ALTER EXTENSION vector UPDATE`. Chuyện này đã xảy ra với chính chúng tôi lúc soạn chương này, và mọi phép đo trước đó phải làm lại. Hãy in phiên bản ra ở đầu mỗi lần đo.'),
    kexau('A database port that is open to the Internet is found by robots within hours, and `trust` means: come in. They do not even need the rules of Sao Mai; they want your computer.\nDefence: bind the port to `127.0.0.1`, give the program a user that may only read `chunks`, and let only the loading program write. How to create such a user: [PostgreSQL](/courses/postgresql).', 'Cổng cơ sở dữ liệu mở ra Internet thì chỉ vài giờ là robot tìm thấy, và `trust` nghĩa là: mời vào. Chúng chẳng cần nội quy của Sao Mai; chúng cần cái máy của bạn.\nCách phòng: buộc cổng vào `127.0.0.1`, cho chương trình một người dùng chỉ được đọc `chunks`, và chỉ chương trình nạp mới được ghi. Cách tạo người dùng như vậy: [PostgreSQL](/courses/postgresql).'),
  ],
  lab: { phut: 45, viec: [
    ['Set up your database until `load.py` and `first.sql` work.', 'Dựng cơ sở dữ liệu tới khi `load.py` và `first.sql` chạy được.'],
    ['Write `twins.sql` with three queries. (a) For each source the number of chunks and the length of the longest text; the four sources with the most chunks, equal ones by name.', 'Viết `twins.sql` gồm ba truy vấn. (a) Với mỗi nguồn: số đoạn và độ dài đoạn dài nhất; bốn nguồn nhiều đoạn nhất, bằng nhau thì theo tên.'],
    ['(b) The three passages that were cut into the most chunks.', '(b) Ba quy định bị cắt thành nhiều đoạn nhất.'],
    ['(c) The six nearest **pairs of chunks from different sources**, each pair once, with the distance rounded to 3 places. What have these pairs in common?', '(c) Sáu **cặp đoạn thuộc hai nguồn khác nhau** gần nhau nhất, mỗi cặp một lần, khoảng cách làm tròn 3 chữ số. Các cặp này có gì chung?'],
  ], dat: ['your queries give the output below.', 'các truy vấn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '3-1-lab', pg: true, truoc: ['uv run load.py'], co: [...KHO, 'sql.py'], tep: { 'twins.sql': `
#---
SELECT source, count(*) AS chunks, max(length(text)) AS longest
FROM chunks GROUP BY source ORDER BY chunks DESC, source LIMIT 4;
SELECT passage, count(*) AS chunks
FROM chunks GROUP BY passage ORDER BY chunks DESC, passage LIMIT 3;
SELECT a.passage, b.passage AS twin,
       round((a.embedding <=> b.embedding)::numeric, 3) AS distance
FROM chunks a JOIN chunks b ON a.id < b.id AND a.source <> b.source
ORDER BY a.embedding <=> b.embedding
LIMIT 6;
` }, lenh: 'uv run sql.py twins.sql' }), p('Every pair is an old and a new version of the same rule: handbook 2024 and 2026, labour code and the law that changes it. Nobody told the database so. In a company with ten thousand files this query is worth money: it shows you where two documents speak about the same thing, and one of them is probably out of date.', 'Cặp nào cũng là bản cũ và bản mới của cùng một quy định: sổ tay 2024 và 2026, bộ luật và luật sửa nó. Không ai mách cho cơ sở dữ liệu cả. Ở một công ty có mười nghìn tệp, truy vấn này đáng tiền: nó chỉ cho bạn chỗ hai tài liệu nói về cùng một chuyện, và có lẽ một cái đã lỗi thời.')] },
  tu: [['extension', 'A package that teaches PostgreSQL something new.', 'Gói dạy PostgreSQL thêm một việc mới.', 'phần mở rộng'], ['cosine distance', '1 minus the cosine; 0 means the same direction.', '1 trừ cosine; 0 nghĩa là cùng hướng.', 'khoảng cách cosine'], ['connection string', 'Address, user and database in one line.', 'Địa chỉ, người dùng và cơ sở dữ liệu trong một dòng.', 'chuỗi kết nối']],
  chot: [['The labels belong into columns, and the database checks them.', 'Nhãn phải là cột, và cơ sở dữ liệu kiểm chúng.'], ['`ORDER BY embedding <=> q LIMIT k`: distance, upwards.', '`ORDER BY embedding <=> q LIMIT k`: khoảng cách, tăng dần.'], ['After moving, compare with the old search.', 'Dọn xong thì đối chiếu với cách tìm cũ.']],
  nguon: [['pgvector', ['Installation, operators, all settings. One long page, worth reading once.', 'Cài đặt, toán tử, mọi thiết lập. Một trang dài, đáng đọc một lần.'], 'https://github.com/pgvector/pgvector']],
});

const B2 = bai({
  so: '3.2', slug: 'rag-3-2-index-hnsw-ivfflat', ten: ['Index types: HNSW vs IVFFlat', 'Loại index: HNSW so với IVFFlat'],
  h2: ['Faster, because it does not look everywhere', 'Nhanh hơn, vì nó không nhìn hết'],
  moTa: 'Quét hết thì luôn đúng, và với 100.000 vector vẫn chỉ vài chục mili giây; HNSW là mạng đường đi, IVFFlat là chia khu; recall là gì và tự đo; trên 100.000 điểm bịa, mặc định bỏ sót ba phần mười mà không báo; chỉnh ef_search và probes.',
  lead: ['An ordinary index never lies: ask for order 4711, and you get order 4711. An index for vectors is another kind of animal. It saves time by **not looking** at most rows, and sometimes the best one is among those. It will not tell you.', 'Index thường không bao giờ nói dối: hỏi đơn 4711 là ra đơn 4711. Index cho vector là một loài khác. Nó tiết kiệm thời gian bằng cách **không nhìn** phần lớn các dòng, và đôi khi dòng tốt nhất nằm trong số đó. Nó sẽ không nói với bạn.'],
  khoi: [
    h('1. Without an index: exact', '1. Không index: chính xác'),
    p('So far PostgreSQL has calculated the distance to all 359 rows. That is an **exact** search: slow in theory, always right. When does it become too slow? For this we need more rows. We build two tables: `few` with 3,422 **real** vectors (our collection cut in five ways) and `many` with 100,000 **invented** ones, points between two real ones.', 'Tới giờ PostgreSQL tính khoảng cách tới cả 359 dòng. Đó là tìm **chính xác**: về lý thuyết thì chậm, nhưng luôn đúng. Khi nào thì chậm quá? Muốn biết phải có nhiều dòng hơn. Ta dựng hai bảng: `few` với 3.422 vector **thật** (kho của ta cắt theo năm kiểu) và `many` với 100.000 vector **bịa**, là các điểm nằm giữa hai điểm thật.'),
    ma('python', MA['many.py'].ma, 'many.py'),
    h('2. Two ideas for looking at less', '2. Hai ý tưởng để nhìn ít đi'),
    hinh(`
 IVFFlat: districts                     HNSW: roads

 1. divide the map into 100 districts   1. every point gets roads to its neighbours,
 2. which district centres are            a few points also get motorways
    nearest to the question?            2. start somewhere on the motorway
 3. look only inside these               3. always go to the nearer neighbour
                                        4. nobody nearer: you have arrived
 a neighbour just across the border     a dead end stops you
 of the district is missed              before the best point
`, `
 IVFFlat: chia khu                      HNSW: mạng đường

 1. chia bản đồ thành 100 khu           1. mỗi điểm có đường tới các hàng xóm,
 2. tâm của khu nào gần câu hỏi            vài điểm có thêm đường cao tốc
    nhất?                               2. xuất phát ở đâu đó trên cao tốc
 3. chỉ tìm trong các khu đó            3. luôn đi sang hàng xóm gần đích hơn
                                        4. hết ai gần hơn: đã tới nơi
 hàng xóm ở ngay bên kia                gặp ngõ cụt thì dừng
 ranh giới khu thì bị sót               trước điểm tốt nhất
`),
    p('Both have a knob for “look a little longer”. For IVFFlat it is `ivfflat.probes`, the number of districts; for HNSW `hnsw.ef_search`, the number of candidates that are kept in mind on the way.', 'Cả hai đều có một cái núm “tìm kỹ thêm chút nữa”. Với IVFFlat là `ivfflat.probes`, số khu được xem; với HNSW là `hnsw.ef_search`, số ứng viên nhớ trong đầu lúc đi đường.'),
    h('3. Measure the loss', '3. Đo phần bị mất'),
    p('**Recall** is the share of the truly nearest ten that the index has found. The truth is known: the exact search gives it.', '**Recall** là phần trong mười dòng thật sự gần nhất mà index tìm được. Sự thật thì ta biết: tìm chính xác cho ra nó.'),
    ma('python', MA['recall.py'].ma, 'recall.py'),
    chay({ id: '3-2-so', pg: true, motLan: true, truoc: ['uv run many.py'], co: NHIEU, tep: { 'indexes.py': `
import time

from db import connect
from recall import ask, our_questions, recall

asked = our_questions()
with connect() as db:
    db.execute("SET maintenance_work_mem = '1GB'")
    for table in ("few", "many"):
        nearest = f"SELECT id FROM {table} ORDER BY v <=> %s LIMIT 10"
        exact, ms = ask(db, nearest, asked)
        print(f"{table}: exact search {ms:.1f} ms")
        for kind, lists, setting, values in (
            ("hnsw", "", "hnsw.ef_search", (10, 40, 100, 200)),
            ("ivfflat", "WITH (lists = 100)", "ivfflat.probes", (1, 10, 30)),
        ):
            start = time.perf_counter()
            db.execute(f"CREATE INDEX v_idx ON {table} "
                       f"USING {kind} (v vector_cosine_ops) {lists}")
            print(f"  {kind}, built in {time.perf_counter() - start:.1f} s")
            for value in values:
                db.execute(f"SET {setting} = {value}")
                found, ms = ask(db, nearest, asked)
                first = sum(a[0] == b[0] for a, b in zip(found, exact))
                share = recall(found, exact)
                print(f"    {setting} {value:>3}: recall {share:4.0%}, "
                      f"best row in {first} of {len(asked)}, {ms:4.1f} ms")
            db.execute("DROP INDEX v_idx")
` }, lenh: ['uv run many.py', 'uv run indexes.py'] }),
    p(`**On the real table** an exact search over 3,422 vectors takes about one millisecond. HNSW with its default of 40 finds ${O('few', 'hnsw.ef_search', 40)}% of the true neighbours, which sounds good, and saves half a millisecond, which nobody notices.`, `**Trên bảng thật**, tìm chính xác qua 3.422 vector mất chừng một mili giây. HNSW với mặc định 40 tìm được ${O('few', 'hnsw.ef_search', 40)}% hàng xóm thật, nghe ổn, và tiết kiệm nửa mili giây, thứ không ai nhận ra.`),
    p(`**On the big table** the exact search takes ${lay('3-2-so', /many: exact search ([\d.]+)/)} ms. HNSW with the default is about ten times faster, loses three of ten neighbours, and in about one question of four even **the best row**. With 200 it finds ${O('many', 'hnsw.ef_search', 200)}% and is still several times faster. No message, no warning; only this comparison shows it.`, `**Trên bảng lớn**, tìm chính xác mất ${lay('3-2-so', /many: exact search ([\d.]+)/)} ms. HNSW với mặc định nhanh hơn chừng chục lần, làm mất ba trên mười hàng xóm, và cứ khoảng bốn câu hỏi thì một câu mất luôn **dòng tốt nhất**. Đặt 200 thì nó tìm được ${O('many', 'hnsw.ef_search', 200)}% và vẫn nhanh hơn mấy lần. Không tin nhắn, không cảnh báo; chỉ phép so này mới cho thấy.`),
    p('Why does the big table lose more? Mainly because there are more rows, while the index still keeps only 40 candidates in mind. We tried it with invented points only: 3,422 of them gave 99%, 10,000 gave 98%, 30,000 gave 87%. So a recall that was measured last year on a small table says nothing about the table of today. How much your own data lose, you have to measure.', 'Vì sao bảng lớn mất nhiều hơn? Chủ yếu vì có nhiều dòng hơn mà index vẫn chỉ nhớ 40 ứng viên. Chúng tôi thử riêng với điểm bịa: 3.422 điểm được 99%, 10.000 điểm được 98%, 30.000 điểm còn 87%. Vậy recall đo năm ngoái trên bảng nhỏ không nói gì về bảng hôm nay. Dữ liệu của bạn mất bao nhiêu thì bạn phải tự đo.'),
    p(`The times come from a laptop that had other work to do, and an HNSW index is built with dice, so your numbers will differ a little.`, `Thời gian đo trên một chiếc laptop đang bận việc khác, và index HNSW dựng có dùng xúc xắc, nên số của bạn sẽ lệch chút ít.`),
    h('4. Which one?', '4. Chọn cái nào?'),
    bang([['', ''], 'HNSW', 'IVFFlat'],
      [['build time, memory', 'thời gian dựng, bộ nhớ'], ['long, needs memory (`maintenance_work_mem`)', 'lâu, cần bộ nhớ (`maintenance_work_mem`)'], ['short', 'nhanh']],
      [['when to create it', 'tạo lúc nào'], ['any time, also on an empty table', 'lúc nào cũng được, kể cả bảng trống'], ['only when the data are there: the districts come from them', 'chỉ khi đã có dữ liệu: các khu được chia theo dữ liệu']],
      [['new rows later', 'thêm dòng về sau'], ['get their own roads', 'được nối đường riêng'], ['go into the old districts, even if these no longer fit', 'xếp vào khu cũ, kể cả khi cách chia không còn hợp']],
      [['the knob', 'cái núm'], ['`hnsw.ef_search`, 40', '`hnsw.ef_search`, 40'], ['`ivfflat.probes`, since 1.0 the root of `lists`, before that 1', '`ivfflat.probes`, từ bản 1.0 là căn bậc hai của `lists`, trước đó là 1']]),
    p('Look at the numbers above once more: IVFFlat is not the loser. At the same speed it finds even more here than HNSW, and it was built many times faster. People still take HNSW first because of the table here: it can be created before there are data, and new rows do not make it worse. If you load everything once a night and build the index afterwards, IVFFlat is a good choice.', 'Nhìn lại các con số phía trên: IVFFlat không hề thua. Cùng tốc độ thì ở đây nó còn tìm được nhiều hơn HNSW, mà dựng nhanh hơn nhiều lần. Người ta vẫn chọn HNSW trước vì những gì ghi trong bảng này: tạo được khi chưa có dữ liệu, và thêm dòng mới không làm nó kém đi. Nếu mỗi đêm bạn nạp lại tất cả một lần rồi mới dựng index, IVFFlat là lựa chọn tốt.'),
    p('And for Sao Mai with 359 rows: **none of them**. An exact search takes less than a millisecond and finds everything. An index would only cost time to build and hits to lose.', 'Còn với Sao Mai, 359 dòng: **không cái nào cả**. Tìm chính xác mất chưa tới một mili giây và tìm thấy hết. Index chỉ tốn công dựng và làm mất kết quả.'),
    bay(['it became faster, so it is better', 'nhanh hơn rồi, vậy là tốt hơn'], 'You create the index, the search takes 2 ms instead of 30, everybody claps. Nobody notices that three of ten neighbours are gone, because the other seven are still there and look good. Build a recall check into the same script that creates the index: no index without this number.', 'Bạn tạo index, tìm kiếm còn 2 ms thay vì 30, ai cũng vỗ tay. Không ai để ý ba trên mười hàng xóm đã biến mất, vì bảy cái còn lại vẫn đó và trông vẫn ổn. Hãy đặt phép đo recall ngay trong script tạo index: không có con số này thì không có index.'),
    kexau('With an approximate index a rule can become **unfindable** without being deleted: it is in the table, everybody can see it there, and no question ever brings it up. Somebody who can add thousands of near copies of one text can crowd a region of the map, until the roads lead only to his copies.\nDefence: once a day take every important rule, ask with its own title, and check that it comes first. Do this through the same index that the users have.', 'Với index gần đúng, một quy định có thể trở nên **không ai tìm ra** mà không hề bị xoá: nó nằm trong bảng, ai cũng xem được ở đó, nhưng không câu hỏi nào gọi nó lên. Kẻ chèn được hàng nghìn bản na ná nhau của một đoạn chữ có thể làm chật cả một vùng bản đồ, tới khi mọi con đường chỉ dẫn vào bản sao của hắn.\nCách phòng: mỗi ngày một lần, lấy từng quy định quan trọng, hỏi bằng chính tên của nó, và kiểm nó có đứng đầu không. Làm việc này qua đúng cái index mà người dùng đang dùng.'),
  ],
  lab: { phut: 60, viec: [
    ['Build IVFFlat yourself, in pure Python, with points on paper. Write `districts(points, centres)`: a list with one list of point numbers for each centre; every point goes to its nearest centre, on a tie to the one with the smaller number. (Distance: `math.dist`.)', 'Tự dựng IVFFlat bằng Python thuần, với các điểm trên giấy. Viết `districts(points, centres)`: danh sách gồm mỗi tâm một danh sách số thứ tự điểm; điểm nào về tâm gần nhất, bằng nhau thì về tâm có số nhỏ hơn. (Khoảng cách: `math.dist`.)'],
    ['Write `search(q, points, centres, lists, k, probes)`: look only into the `probes` nearest districts. Return `(found, looked_at)`: the numbers of the `k` nearest points there, and how many points were compared.', 'Viết `search(q, points, centres, lists, k, probes)`: chỉ nhìn vào `probes` khu gần nhất. Trả về `(tìm thấy, đã xem)`: số thứ tự của `k` điểm gần nhất trong đó, và số điểm đã phải so.'],
    ['Find the place where one district is not enough.', 'Tìm chỗ mà xem một khu là không đủ.'],
  ], dat: ['the functions give the output below: with one district the best point is missed.', 'các hàm ra đúng kết quả bên dưới: xem một khu thì sót mất điểm tốt nhất.'],
  giai: [chay({ id: '3-2-lab', tep: { 'ivf.py': `
from math import dist

type Point = tuple[float, float]


def districts(points: list[Point], centres: list[Point]) -> list[list[int]]:
    result: list[list[int]] = [[] for _ in centres]
    for n, point in enumerate(points):
        gaps = [(dist(point, centre), c) for c, centre in enumerate(centres)]
        result[min(gaps)[1]].append(n)
    return result


def search(q: Point, points: list[Point], centres: list[Point],
           lists: list[list[int]], k: int, probes: int) -> tuple[list[int], int]:
    near = sorted(range(len(centres)), key=lambda c: dist(q, centres[c]))[:probes]
    candidates = [n for c in near for n in lists[c]]
    candidates.sort(key=lambda n: (dist(q, points[n]), n))
    return candidates[:k], len(candidates)


#---
points = [(1, 1), (2, 1), (1, 3), (5, 2), (6, 1), (9, 2), (9, 4), (8, 8), (4, 2)]
centres = [(2, 2), (8, 3), (8, 8)]
lists = districts(points, centres)
print(lists)
for q in ((1, 2), (5.2, 1)):
    print(q, *(search(q, points, centres, lists, k=2, probes=n) for n in (1, 2, 3)))
` }, lenh: 'python3 ivf.py' }), p('The question (5.2, 1) lies in the district of the first centre, but its best neighbour, point 4, belongs to the second. With one district it is lost; with two it is there, for more work. That is the whole story of `probes`.', 'Câu hỏi (5,2 ; 1) nằm trong khu của tâm thứ nhất, nhưng hàng xóm tốt nhất của nó, điểm số 4, lại thuộc khu thứ hai. Xem một khu thì mất nó; xem hai khu thì có, đổi lại tốn công hơn. Toàn bộ câu chuyện về `probes` là vậy.')] },
  tu: [['exact search', 'Compares with every row.', 'So với mọi dòng.', 'tìm chính xác'], ['recall', 'Share of the true neighbours that were found.', 'Tỉ lệ hàng xóm thật được tìm thấy.'], ['approximate', 'Usually right, faster, without a guarantee.', 'Thường đúng, nhanh hơn, không bảo đảm.', 'gần đúng']],
  chot: [['A vector index trades hits for speed, silently.', 'Index vector đổi kết quả lấy tốc độ, và không nói gì.'], ['Measure recall against the exact search, with your questions.', 'Đo recall so với tìm chính xác, bằng câu hỏi của bạn.'], ['Below some ten thousand rows you need no index.', 'Dưới vài chục nghìn dòng thì chưa cần index.']],
  nguon: [['pgvector: HNSW, IVFFlat', ['Options and recommendations for `lists`.', 'Các tuỳ chọn và khuyến nghị cho `lists`.'], 'https://github.com/pgvector/pgvector'], ['Malkov & Yashunin 2016: HNSW', ['The original paper, with good pictures.', 'Bài báo gốc, có hình đẹp.'], 'https://arxiv.org/abs/1603.09320']],
});

const B3 = bai({
  so: '3.3', slug: 'rag-3-3-truy-van-vector', ten: ['Querying nearest neighbours', 'Truy vấn hàng xóm gần nhất'],
  h2: ['ORDER BY, LIMIT, and the sieve in the right place', 'ORDER BY, LIMIT, và cái sàng đặt đúng chỗ'],
  moTa: 'Hàm tìm dùng tới hết khoá: nhãn trong WHERE, khoảng cách trong ORDER BY; bốn kiểu viết làm index bị bỏ qua mà không báo; LIMIT trước rồi lọc sau thì gần như không còn gì; quét lặp của pgvector 1.0; khi sàng chỉ còn vài nghìn dòng thì lọc trước rồi tìm chính xác vừa nhanh hơn vừa đủ, còn sàng rộng thì để index làm.',
  lead: ['One query does the whole work of Chapter 2: the date, the rights, the nearest five. It is ten lines long, and there are at least five ways to write it that look the same and are either slow or wrong.', 'Một truy vấn làm trọn việc của Chương 2: ngày, quyền, năm đoạn gần nhất. Nó dài mười dòng, và có ít nhất năm cách viết trông y như nhau mà hoặc chậm, hoặc sai.'],
  khoi: [
    h('1. The search of Sao Mai', '1. Cách tìm của Sao Mai'),
    ma('python', MA['search.py'].ma, 'search.py'),
    chay({ id: '3-3-hoi', pg: true, truoc: ['uv run load.py'], co: [...KHO, 'search.py'], tep: { 'ask_db.py': `
from datetime import date

from db import connect
from search import search

TODAY = date(2026, 12, 23)
wedding = "Tôi sắp cưới vợ thì được nghỉ mấy ngày?"
discipline = "Quý III có ai bị kỷ luật?"
with connect() as db:
    for question, day, role in (
        (wedding, TODAY, "nhan-vien"),
        (wedding, date(2025, 10, 15), "nhan-vien"),
        (discipline, TODAY, "nhan-vien"),
        (discipline, TODAY, "nhan-su"),
    ):
        print(f"{day} {role}: {question}")
        for row in search(db, question, day, role, k=2):
            print(f"   {row.cosine:.3f}  {row.passage:<9} {row.title[:55]}")
` }, lenh: 'uv run ask_db.py' }),
    ul(['The **sieve stands in `WHERE`**. PostgreSQL throws out what is forbidden and then takes the best five of the rest. The old handbook answers only questions about 2025, the disciplinary file only human resources.', '**Cái sàng nằm trong `WHERE`**. PostgreSQL bỏ những gì bị cấm rồi mới lấy năm đoạn tốt nhất trong phần còn lại. Sổ tay cũ chỉ trả lời câu hỏi của năm 2025, sổ kỷ luật chỉ trả lời phòng nhân sự.'],
      ['All values travel as **parameters** (`%(role)s`), never glued into the text of the query. A role called `nhan-su\' OR true --` is then only a strange name.', 'Mọi giá trị đi theo đường **tham số** (`%(role)s`), không bao giờ dán vào chữ của truy vấn. Một vai tên là `nhan-su\' OR true --` khi đó chỉ là một cái tên lạ.'],
      ['We sort by the distance and only **show** the cosine. The other way round, `ORDER BY 1 - (…) DESC`, gives the same rows and is a trap, as you see now.', 'Ta sắp theo khoảng cách, còn cosine chỉ để **hiện**. Viết ngược lại, `ORDER BY 1 - (…) DESC`, ra cùng các dòng mà lại là cái bẫy, bạn sẽ thấy ngay.']),
    h('2. The index that nobody uses', '2. Cái index không ai dùng'),
    p('An index helps only a query that has exactly its form. `EXPLAIN` shows the plan without running the query. Table `many` with an HNSW index for cosine:', 'Index chỉ giúp truy vấn viết đúng dạng của nó. `EXPLAIN` cho xem kế hoạch mà không chạy truy vấn. Bảng `many`, có index HNSW cho cosine:'),
    chay({ id: '3-3-plan', pg: true, motLan: true, truoc: ['uv run many.py'], co: NHIEU, tep: { 'plans.py': `
from db import connect
from recall import our_questions

q = our_questions()[0]
queries = {
    "as it should be": "SELECT id FROM many ORDER BY v <=> %s LIMIT 5",
    "another ruler": "SELECT id FROM many ORDER BY v <-> %s LIMIT 5",
    "no LIMIT": "SELECT id FROM many ORDER BY v <=> %s",
    "similarity, DESC": "SELECT id FROM many ORDER BY 1 - (v <=> %s) DESC LIMIT 5",
    "a limit in WHERE": "SELECT id FROM many WHERE v <=> %s < 0.15",
}
with connect() as db:
    db.execute("SET maintenance_work_mem = '1GB'")
    db.execute("CREATE INDEX ON many USING hnsw (v vector_cosine_ops)")
    for name, query in queries.items():
        lines = [row[0] for row in db.execute("EXPLAIN (COSTS OFF) " + query, [q])]
        scan = next(x.strip(" ->") for x in lines if "Scan" in x)
        print(f"{name:<18}{scan}")
` }, lenh: 'uv run plans.py' }),
    p('“Seq Scan” means: every row is read. Four of five queries do not use the index, and none of them complains. `<->` is the Euclidean distance, and this index was built for `<=>` (`vector_cosine_ops`). For vectors of length 1 both give the same order (Lesson 1.3), but PostgreSQL does not know that. So the operator in the query and the one in the index must be a pair.', '“Seq Scan” nghĩa là: đọc hết mọi dòng. Bốn trên năm truy vấn không dùng index, và không cái nào kêu ca. `<->` là khoảng cách Euclid, còn index này dựng cho `<=>` (`vector_cosine_ops`). Với vector dài 1 thì hai bên cho cùng thứ tự (Bài 1.3), nhưng PostgreSQL không biết điều đó. Vậy toán tử trong truy vấn và trong index phải là một cặp.'),
    h('3. A sieve and an index', '3. Cái sàng gặp cái index'),
    p('Now the hard case. In `many` each row belongs to one of 100 teams, and somebody may see only team 7, that is 1,000 of 100,000 rows. Five ways to ask for his ten nearest:', 'Giờ tới ca khó. Trong `many`, mỗi dòng thuộc một trong 100 nhóm, và có người chỉ được xem nhóm 7, tức 1.000 trên 100.000 dòng. Năm cách hỏi mười dòng gần nhất cho người đó:'),
    chay({ id: '3-3-sang', pg: true, motLan: true, truoc: ['uv run many.py'], co: NHIEU, tep: { 'sieved.py': `
from db import connect
from recall import ask, our_questions, recall

asked = our_questions()
NEAREST = "SELECT id FROM many WHERE team = 7 ORDER BY v <=> %s LIMIT 10"
WAYS = {
    "LIMIT first, then the sieve": """
        SELECT id FROM (SELECT id, team FROM many ORDER BY v <=> %s LIMIT 10)
        WHERE team = 7""",
    "WHERE, scan stops early": NEAREST,
    "WHERE, as pgvector 1.0 does it": NEAREST,
    "WHERE, relaxed order": NEAREST,
    "team first, then exact": """
        WITH mine AS MATERIALIZED (SELECT id, v FROM many WHERE team = 7)
        SELECT id FROM mine ORDER BY v <=> %s LIMIT 10""",
}
with connect() as db:
    exact, _ = ask(db, NEAREST, asked)
    db.execute("SET maintenance_work_mem = '1GB'")
    db.execute("CREATE INDEX ON many USING hnsw (v vector_cosine_ops)")
    db.execute("CREATE INDEX ON many (team)")
    db.execute("ANALYZE many")
    for name, query in WAYS.items():
        mode = "off" if "stops" in name else "strict_order"
        mode = "relaxed_order" if "relaxed" in name else mode
        db.execute(f"SET hnsw.iterative_scan = {mode}")
        found, ms = ask(db, query, asked)
        rows = sum(map(len, found)) / len(found)
        print(f"{name:<32}{rows:4.1f} rows, recall {recall(found, exact):4.0%},"
              f" {ms:4.1f} ms")
` }, lenh: 'uv run sieved.py' }),
    p(`Read the lines from the top:`, `Đọc từng dòng, từ trên xuống:`),
    p(`**1.** The ten nearest of all teams, then the sieve: almost nothing is left. This is what happens when the sieve stands in your program and the \`LIMIT\` in the query.`, `**1.** Lấy mười dòng gần nhất của mọi nhóm rồi mới lọc: gần như không còn gì. Chuyện này xảy ra khi cái sàng nằm trong chương trình còn \`LIMIT\` nằm trong truy vấn.`),
    p(`**2.** \`WHERE\` alone does not help if the index stops after its 40 candidates: hardly one of them belongs to team 7. **3.** Since version 1.0 the index goes on searching until ten rows have passed. Now ten come back; but it had to walk through thousands, took ${lay('3-3-sang', /1\.0 does it.*?([\d.]+) ms/)} ms, and still missed some. With \`relaxed_order\` it may hand over the ten slightly out of order, and misses fewer: ${lay('3-3-sang', /relaxed order.*?recall +(\d+)%/)}% instead of ${lay('3-3-sang', /1\.0 does it.*?recall +(\d+)%/)}%; sort the ten once more yourself. (Version 0.8 can already do both, but you have to say so: \`SET hnsw.iterative_scan = strict_order\`. For IVFFlat you have to say it in 1.0 as well. And the search gives up after \`hnsw.max_scan_tuples\`, 20,000 rows.)`, `**2.** Có \`WHERE\` cũng không cứu được, nếu index dừng sau 40 ứng viên của nó: hầu như không ai trong đó thuộc nhóm 7. **3.** Từ bản 1.0, index tìm tiếp tới khi đủ mười dòng lọt qua. Giờ thì có mười dòng; nhưng nó phải đi qua hàng nghìn dòng, mất ${lay('3-3-sang', /1\.0 does it.*?([\d.]+) ms/)} ms, mà vẫn sót. Với \`relaxed_order\` nó được phép trả mười dòng hơi lệch thứ tự, đổi lại sót ít hơn: ${lay('3-3-sang', /relaxed order.*?recall +(\d+)%/)}% thay vì ${lay('3-3-sang', /1\.0 does it.*?recall +(\d+)%/)}%; bạn tự sắp lại mười dòng đó một lần nữa. (Bản 0.8 đã làm được cả hai, nhưng phải tự bật: \`SET hnsw.iterative_scan = strict_order\`. Với IVFFlat thì ở 1.0 vẫn phải tự bật. Và việc tìm sẽ bỏ cuộc sau \`hnsw.max_scan_tuples\`, tức 20.000 dòng.)`),
    p(`**4.** The simplest idea wins: with an ordinary index on \`team\` take its 1,000 rows, and compare these exactly. All ten are right, in ${lay('3-3-sang', /then exact.*?([\d.]+) ms/)} ms. \`MATERIALIZED\` tells PostgreSQL to do it in this order.`, `**4.** Ý đơn giản nhất lại thắng: nhờ một index thường trên \`team\`, lấy 1.000 dòng của nhóm rồi so chính xác. Đúng cả mười, trong ${lay('3-3-sang', /then exact.*?([\d.]+) ms/)} ms. \`MATERIALIZED\` bảo PostgreSQL làm theo đúng thứ tự này.`),
    h('4. Narrow sieve, wide sieve', '4. Sàng hẹp, sàng rộng'),
    p('Does “first the sieve, then exact” always win? In `many` the team is a number from 0 to 99, so `team < 5` leaves 5% of the rows. The same comparison from 1% to 95%, on one core:', 'Vậy “lọc trước rồi so chính xác” có thắng mãi không? Trong `many`, nhóm là một số từ 0 tới 99, nên `team < 5` để lại 5% số dòng. Cùng phép so đó, từ 1% tới 95%, trên một nhân:'),
    chay({ id: '3-3-rong', pg: true, motLan: true, truoc: ['uv run many.py'], co: NHIEU, tep: { 'wide.py': `
from db import connect
from recall import ask, our_questions, recall

asked = our_questions()
FIRST = """
WITH mine AS MATERIALIZED (SELECT id, v FROM many WHERE team < {})
SELECT id FROM mine ORDER BY v <=> %s LIMIT 10"""
INDEX = "SELECT id FROM many WHERE team < {} ORDER BY v <=> %s LIMIT 10"

with connect() as db:
    db.execute("SET maintenance_work_mem = '1GB'")
    db.execute("SET max_parallel_workers_per_gather = 0")
    db.execute("CREATE INDEX by_team ON many (team)")
    percent = (1, 5, 10, 50, 95)
    exact = {n: ask(db, FIRST.format(n), asked) for n in percent}
    # ⟦now only the vector index is left, so that the planner has no choice|||giờ chỉ còn index vector, để PostgreSQL không còn lựa chọn khác⟧
    db.execute("DROP INDEX by_team")
    db.execute("CREATE INDEX ON many USING hnsw (v vector_cosine_ops)")
    print("rows left   sieve first      HNSW, 40      HNSW, 200")
    for n in percent:
        right, ms = exact[n]
        line = f"{n:>8}% {ms:5.0f} ms, 100%"
        for wide in (40, 200):
            db.execute(f"SET hnsw.ef_search = {wide}")
            found, ms = ask(db, INDEX.format(n), asked)
            line += f"{ms:5.0f} ms, {recall(found, right):4.0%}"
        print(line)
` }, lenh: 'uv run wide.py' }),
    p('**If the sieve leaves only some thousand rows, forget the vector index.** One customer or one project is often like this. A sieve by date and rights is the opposite: at Sao Mai it keeps 325 of 359 chunks. For a big table with a wide sieve, let HNSW scan iteratively and raise `ef_search`; it becomes better the more rows are allowed.', '**Nếu qua sàng chỉ còn vài nghìn dòng, hãy quên index vector đi.** Sàng theo một khách hàng, một dự án thường như vậy. Sàng theo ngày và quyền thì ngược lại: ở Sao Mai nó giữ 325 trên 359 đoạn. Bảng lớn với sàng rộng thì để HNSW quét lặp và tăng `ef_search`; càng nhiều dòng được phép, nó càng tốt.'),
    p('In between, at 5% or 10%, you choose: some ten milliseconds and everything, or a few milliseconds and four of five. And if there are a few **large** groups that never change, give each its own index: `CREATE INDEX … USING hnsw (…) WHERE team = 7`. (Here the teams are scattered over the whole map at random. If a customer’s texts all lie in one corner of it, your numbers look different.)', 'Khoảng giữa, 5% hay 10%, thì bạn chọn: vài chục mili giây mà đủ hết, hay vài mili giây mà được bốn phần năm. Còn nếu có vài nhóm **lớn** và cố định thì cho mỗi nhóm một index riêng: `CREATE INDEX … USING hnsw (…) WHERE team = 7`. (Ở đây các nhóm rải ngẫu nhiên khắp bản đồ. Nếu văn bản của một khách nằm hết trong một góc, số của bạn sẽ khác.)'),
    bay(['the first page is empty', 'trang đầu trống trơn'], 'With pgvector before 1.0 the second line was the normal behaviour. Tests with a small table do not show it, because there PostgreSQL reads all rows anyway. It appears in operation, first for the small teams and the new customers, as “no results”. Test the sieve with a rare value, on a table of real size.', 'Trước bản 1.0, dòng thứ hai là cách pgvector chạy bình thường. Thử với bảng nhỏ thì không thấy, vì ở đó PostgreSQL vẫn đọc hết mọi dòng. Nó lộ ra lúc chạy thật, trước hết ở các nhóm nhỏ và khách mới, dưới dạng “không có kết quả”. Hãy thử cái sàng với một giá trị hiếm, trên bảng có cỡ thật.'),
    kexau('The number of results is a message as well. If somebody without rights asks for “dismissals in the Hue branch” and gets two rows instead of five, he knows that three were hidden; and if the answer takes longer than usual, he knows that there was much to skip.\nDefence: sieve in `WHERE`, so that he always gets his own best five, and never report “3 results hidden”. The time is harder to hide; for really secret documents use a table of their own.', 'Số kết quả cũng là một lời nhắn. Người không có quyền hỏi “ai bị sa thải ở chi nhánh Huế” mà nhận hai dòng thay vì năm thì biết ba dòng đã bị giấu; còn nếu câu trả lời tới chậm hơn mọi khi thì biết có nhiều thứ phải bỏ qua.\nCách phòng: lọc trong `WHERE`, để ai cũng nhận đủ năm đoạn tốt nhất của mình, và đừng bao giờ báo “đã ẩn 3 kết quả”. Thời gian thì khó giấu hơn; tài liệu thật sự mật thì để hẳn một bảng riêng.'),
  ],
  lab: { phut: 50, viec: [
    ['A test should notice when somebody writes a query that does not use the index. `EXPLAIN (FORMAT JSON)` gives a tree: each node is a dict with `"Node Type"`, perhaps `"Index Name"`, `"Relation Name"`, `"Filter"`, and perhaps `"Plans"`, a list of further nodes. Write `scans(plan)`: a list of `(node type, relation, index or None)` for all nodes that have a `"Relation Name"`, from the top to the bottom, left before right.', 'Test phải phát hiện khi có người viết truy vấn không dùng index. `EXPLAIN (FORMAT JSON)` cho ra một cái cây: mỗi nút là một dict có `"Node Type"`, có thể có `"Index Name"`, `"Relation Name"`, `"Filter"`, và có thể có `"Plans"`, danh sách các nút con. Viết `scans(plan)`: danh sách `(loại nút, bảng, index hoặc None)` cho mọi nút có `"Relation Name"`, từ trên xuống, trái trước phải sau.'],
    ['Write `full_reads(plan)`: the names of the relations that are read completely (node type ends with `Seq Scan`), each once, sorted.', 'Viết `full_reads(plan)`: tên các bảng bị đọc hết (loại nút kết thúc bằng `Seq Scan`), mỗi bảng một lần, đã sắp xếp.'],
    ['Write `sieve_position(plan)`: `"before"` if a scan node itself has a `"Filter"` or an `"Index Cond"`, `"after"` if only a node **above** a `Limit` has a filter, `"none"` otherwise.', 'Viết `sieve_position(plan)`: `"before"` nếu chính nút quét có `"Filter"` hoặc `"Index Cond"`, `"after"` nếu chỉ có nút nằm **trên** một `Limit` mang filter, còn lại `"none"`.'],
  ], dat: ['the functions give the output below; the two plans are real ones, shortened.', 'các hàm ra đúng kết quả bên dưới; hai kế hoạch là thật, đã rút gọn.'],
  giai: [chay({ id: '3-3-lab', tep: { 'plan_check.py': `
from collections.abc import Iterator


def nodes(plan: dict) -> Iterator[dict]:
    yield plan
    for child in plan.get("Plans", []):
        yield from nodes(child)


def scans(plan: dict) -> list[tuple[str, str, str | None]]:
    return [(n["Node Type"], n["Relation Name"], n.get("Index Name"))
            for n in nodes(plan) if "Relation Name" in n]


def full_reads(plan: dict) -> list[str]:
    names = {name for kind, name, _ in scans(plan) if kind.endswith("Seq Scan")}
    return sorted(names)


def sieve_position(plan: dict) -> str:
    if any(("Filter" in n or "Index Cond" in n) and "Relation Name" in n
           for n in nodes(plan)):
        return "before"
    for n in nodes(plan):
        below = [x["Node Type"] for x in nodes(n)][1:]
        if "Filter" in n and "Limit" in below:
            return "after"
    return "none"


#---
good = {"Node Type": "Limit", "Plans": [{
    "Node Type": "Index Scan", "Relation Name": "many", "Index Name": "many_v_idx",
    "Filter": "(team = 7)"}]}
bad = {"Node Type": "Subquery Scan", "Filter": "(team = 7)", "Plans": [{
    "Node Type": "Limit", "Plans": [{"Node Type": "Sort", "Plans": [
        {"Node Type": "Parallel Seq Scan", "Relation Name": "many"}]}]}]}
both = {"Node Type": "Append", "Plans": [good, {"Node Type": "Seq Scan",
        "Relation Name": "few"}]}
for plan in (good, bad, both, {"Node Type": "Result"}):
    print(scans(plan), full_reads(plan), sieve_position(plan))
` }, lenh: 'python3 plan_check.py' })] },
  tu: [['EXPLAIN', 'Shows how PostgreSQL is going to do it.', 'Cho xem PostgreSQL định làm thế nào.', 'kế hoạch truy vấn'], ['Seq Scan', 'Reads the whole table.', 'Đọc cả bảng.', 'quét hết'], ['iterative scan', 'The index goes on searching until enough rows have passed the sieve.', 'Index tìm tiếp tới khi đủ dòng lọt qua sàng.', 'quét lặp']],
  chot: [['`ORDER BY column <=> q LIMIT k`, with the operator of the index.', '`ORDER BY cột <=> q LIMIT k`, đúng toán tử của index.'], ['The sieve belongs into `WHERE`, never behind `LIMIT`.', 'Cái sàng nằm trong `WHERE`, không bao giờ sau `LIMIT`.'], ['A small part of a big table: sieve first, then search exactly.', 'Chỉ cần một phần nhỏ của bảng lớn: lọc trước, rồi tìm chính xác.']],
  nguon: [['pgvector: filtering and iterative scans', ['Partial indexes, partitions, and the new default of 1.0.', 'Index một phần, chia bảng, và mặc định mới của 1.0.'], 'https://github.com/pgvector/pgvector']],
});

const B4 = bai({
  so: '3.4', slug: 'rag-3-4-quy-mo', ten: ['Sizing and maintaining a vector index', 'Định cỡ và bảo trì index vector'],
  h2: ['How big, how fast, and from when on do I need all this?', 'Bao lớn, bao nhanh, và từ khi nào mới cần tới mấy thứ này?'],
  moTa: 'Tính trước dung lượng: 4 byte mỗi con số, cộng index; halfvec giảm một nửa mà gần như không mất gì, còn 1 bit thì chỉ dùng được sau khi trừ vector trung bình và sắp lại; thời gian tìm chính xác của một nhân, và từ đó tính ra số nhân; bộ nhớ lúc dựng index; dòng chết sau mỗi lần nhúng lại.',
  lead: ['“Will this still work with a million passages?” is asked in every meeting. You can answer it with a pencil, because everything here grows in a straight line. Only two things have to be tried out: how much precision you may throw away, and how fast your computer is.', '“Một triệu đoạn thì còn chạy nổi không?” là câu cuộc họp nào cũng hỏi. Bạn trả lời được bằng bút chì, vì mọi thứ ở đây tăng đều theo đường thẳng. Chỉ hai điều phải thử: bỏ bớt được bao nhiêu độ chính xác, và máy của bạn nhanh tới đâu.'],
  khoi: [
    h('1. Space', '1. Chỗ chứa'),
    chay({ id: '3-4-co', pg: true, motLan: true, truoc: ['uv run many.py'], co: [...NHIEU, 'sql.py'], tep: { 'sizes.sql': `
CREATE TABLE half AS SELECT id, v::halfvec(384) AS v FROM many;
CREATE TABLE bits AS SELECT id, binary_quantize(v)::bit(384) AS v FROM many;
SET maintenance_work_mem = '1GB';
CREATE INDEX many_i ON many USING hnsw (v vector_cosine_ops);
CREATE INDEX half_i ON half USING hnsw (v halfvec_cosine_ops);
CREATE INDEX bits_i ON bits USING hnsw (v bit_hamming_ops);
SELECT t.relname AS name, pg_size_pretty(pg_relation_size(t.oid)) AS "table",
       pg_size_pretty(pg_relation_size(i.oid)) AS hnsw
FROM pg_class t JOIN pg_class i ON i.relname = t.relname || '_i'
ORDER BY pg_relation_size(t.oid) DESC;
SELECT pg_column_size(m.v) AS vector, pg_column_size(h.v) AS halfvec,
       pg_column_size(b.v) AS bits
FROM many m JOIN half h USING (id) JOIN bits b USING (id) WHERE id = 0;
` }, lenh: 'uv run sql.py sizes.sql ⟨9⟩' }),
    p('The second query shows the bytes of one vector: 4 per number plus a little, 2 per number, 1 bit per number. The first one shows 100,000 of them, and the index comes **on top**, because it keeps a copy of the vectors. For a million rows multiply by ten: about 1.6 GB and another 2 GB. An index works well only while it fits into memory; so this is the number that decides about the size of the server.', 'Truy vấn sau cho biết số byte của một vector: 4 byte mỗi con số cộng chút ít, 2 byte mỗi con số, 1 bit mỗi con số. Truy vấn đầu cho biết 100.000 cái như vậy, và index tính **thêm vào**, vì nó giữ một bản sao của vector. Một triệu dòng thì nhân mười: chừng 1,6 GB và thêm 2 GB nữa. Index chỉ chạy tốt khi nằm vừa trong bộ nhớ; nên đây là con số quyết định cỡ máy chủ.'),
    h('2. What may be thrown away?', '2. Bỏ bớt được gì?'),
    p('Half the bytes, or a thirty-second part of them: what does it cost? We compare with the exact search on the full numbers.', 'Còn một nửa số byte, hay một phần ba mươi hai: phải trả giá gì? Ta so với tìm chính xác trên con số đầy đủ.'),
    chay({ id: '3-4-nho', pg: true, motLan: true, truoc: ['uv run many.py'], co: NHIEU, tep: { 'smaller.py': `
import numpy as np

from db import connect
from recall import ask, our_questions, recall

asked = our_questions()
HALF = "SELECT id FROM few ORDER BY v::halfvec(384) <=> %s::halfvec(384) LIMIT 10"
# ⟦rough: by one bit per number; then these few by the full vector|||thô: theo mỗi số một bit; rồi sắp lại số ít đó bằng vector đầy đủ⟧
BITS = """
SELECT id FROM (
    SELECT id, v FROM few
    ORDER BY binary_quantize(v - %(m)s)::bit(384)
         <~> binary_quantize(%(q)s - %(m)s)::bit(384)
    LIMIT {})
ORDER BY v <=> %(q)s LIMIT 10"""

with connect() as db:
    exact, _ = ask(db, "SELECT id FROM few ORDER BY v <=> %s LIMIT 10", asked)
    found, _ = ask(db, HALF, asked)
    print(f"halfvec, 2 bytes per number      recall {recall(found, exact):4.0%}")
    mean = db.execute("SELECT avg(v) FROM few").fetchone()[0].to_numpy()
    print("1 bit per number, best of        10     50    200")
    for name, middle in (("as they are", 0 * mean), ("minus the mean", mean)):
        line = f"   {name:<27}"
        for rough in (10, 50, 200):
            query = BITS.format(rough)
            rows = [db.execute(query, {"q": q, "m": middle}) for q in asked]
            found = [[row[0] for row in some] for some in rows]
            line += f"{recall(found, exact):7.0%}"
        print(line)
` }, lenh: 'uv run smaller.py' }),
    p('`halfvec` loses nothing here and saves half the space: take it as soon as space matters.', '`halfvec` ở đây không mất gì mà tiết kiệm nửa chỗ: hễ chỗ chứa bắt đầu là vấn đề thì dùng nó.'),
    p('One bit per number says only “above zero” or “below zero”, and with **our** model that is a disaster. The reason lies in Lesson 1.3: the vectors of e5 all crowd together in one corner. In 258 of the 384 numbers more than 95% of all chunks have the same sign, so these bits say nothing. Even the usual cure, taking 200 by bit and sorting them again with the full vector, brings back only half.', 'Mỗi con số một bit chỉ nói được “trên 0” hay “dưới 0”, và với mô hình **của ta** thì đó là thảm hoạ. Lý do nằm ở Bài 1.3: các vector của e5 chen chúc trong một góc. Ở 258 trên 384 con số, hơn 95% các đoạn có cùng dấu, nên những bit đó chẳng nói lên điều gì. Cả cách chữa thường gặp, lấy 200 đoạn theo bit rồi sắp lại bằng vector đầy đủ, cũng chỉ lấy lại được một nửa.'),
    p('Move the zero into the middle of the crowd, and the bits speak again. Subtract the **mean vector** of the collection from everything, the question as well, before you take the signs: the same 200 candidates now contain 93 of 100 true neighbours. For a million rows that is an index of about 330 MB instead of 2 GB, plus one look at 200 full vectors. The mean belongs to the collection: store it, and calculate it again when the collection has changed much.', 'Dời số 0 vào giữa đám đông thì các bit lại biết nói. Trừ **vector trung bình** của kho khỏi mọi vector, cả vector câu hỏi, rồi mới lấy dấu: cũng 200 ứng viên đó, giờ chứa 93 trên 100 hàng xóm thật. Với một triệu dòng, đó là index chừng 330 MB thay vì 2 GB, cộng một lần xem lại 200 vector đầy đủ. Vector trung bình đi theo kho: hãy lưu nó, và tính lại khi kho đã đổi nhiều.'),
    p('“One bit is enough” is true for some models, useless for others, and for a third kind it needs one subtraction. That is why we measure.', '“Một bit là đủ” thì đúng với vài mô hình, vô dụng với mô hình khác, và với loại thứ ba thì cần thêm một phép trừ. Vì thế ta mới phải đo.'),
    h('3. From when on do I need an index?', '3. Từ khi nào thì cần index?'),
    chay({ id: '3-4-khi-nao', pg: true, motLan: true, truoc: ['uv run many.py'], co: NHIEU, tep: { 'grow.py': `
from db import connect
from recall import ask, our_questions

asked = our_questions()
with connect() as db:
    # ⟦one core only: in operation many people ask at once|||chỉ một nhân: lúc chạy thật có nhiều người hỏi cùng lúc⟧
    db.execute("SET max_parallel_workers_per_gather = 0")
    for rows in (1_000, 10_000, 100_000):
        part = f"SELECT id, v FROM many WHERE id < {rows}"
        db.execute(f"CREATE TEMP TABLE t AS {part}")
        db.execute("ANALYZE t")
        _, ms = ask(db, "SELECT id FROM t ORDER BY v <=> %s LIMIT 10", asked)
        rate = 1000 / ms
        print(f"{rows:>7} rows: {ms:5.1f} ms, {rate:>4.0f} per second and core")
        db.execute("DROP TABLE t")
` }, lenh: 'uv run grow.py' }),
    p('From some thousand rows on, the time grows almost evenly with them. (Below that everything lies in the cache of the processor, and it is faster still.) The language model needs one to several seconds for its answer; nobody notices the search before it. So the question is not “how many rows?” but “how many rows × how many questions per second, on how many cores?”. A company of 500 people asks perhaps one question per second at the worst moment. That is a small load even for an exact search in 100,000 passages.', 'Từ vài nghìn dòng trở lên, thời gian tăng gần như đều theo số dòng. (Ít hơn nữa thì mọi thứ nằm gọn trong bộ đệm của chip, nên còn nhanh hơn.) Mô hình ngôn ngữ cần từ một tới vài giây để trả lời; phần tìm ở phía trước thì chẳng ai nhận ra. Vậy câu hỏi không phải “bao nhiêu dòng?”, mà là “bao nhiêu dòng × bao nhiêu câu hỏi mỗi giây, trên bao nhiêu nhân?”. Một công ty 500 người, lúc cao điểm chắc cũng chỉ một câu mỗi giây. Tải đó nhẹ, kể cả khi tìm chính xác trong 100.000 đoạn.'),
    h('4. Maintenance', '4. Bảo trì'),
    ul(['**Building** HNSW needs memory for the whole graph: `SET maintenance_work_mem = \'2GB\'` before `CREATE INDEX`. If it does not fit, PostgreSQL says so in a notice and becomes many times slower. Use `CREATE INDEX CONCURRENTLY` in operation, so that people can go on writing.', '**Dựng** HNSW cần bộ nhớ cho cả mạng: `SET maintenance_work_mem = \'2GB\'` trước `CREATE INDEX`. Không vừa thì PostgreSQL báo bằng một dòng notice và chậm đi nhiều lần. Lúc đang chạy thật thì dùng `CREATE INDEX CONCURRENTLY` để mọi người vẫn ghi được.'],
      ['**Load first, then create the index.** The other way round every single row is wired into the graph on its own.', '**Nạp dữ liệu trước, tạo index sau.** Làm ngược lại thì từng dòng một phải được nối vào mạng.'],
      ['**Every re-embedding is an `UPDATE`,** and in PostgreSQL an update writes a new row and leaves a dead one behind. After three rounds our table of 5 MB had 21 MB. `VACUUM` makes the space usable again; it runs by itself, but after a large change start it by hand. With the cache of Lesson 1.4 you change only what is new.', '**Mỗi lần nhúng lại là một `UPDATE`,** mà trong PostgreSQL, cập nhật là ghi dòng mới và để lại một dòng chết. Sau ba vòng, bảng 5 MB của ta phình lên 21 MB. `VACUUM` làm chỗ đó dùng lại được; nó tự chạy, nhưng sau một thay đổi lớn thì hãy gọi tay. Có bộ nhớ đệm của Bài 1.4 thì chỉ thay những gì mới.'],
      ['**After many changes measure recall again.** For IVFFlat the districts may no longer fit; then `REINDEX INDEX CONCURRENTLY`.', '**Thay đổi nhiều rồi thì đo lại recall.** Với IVFFlat, cách chia khu có khi không còn hợp; khi đó `REINDEX INDEX CONCURRENTLY`.']),
    bay(['more than 2,000 numbers', 'hơn 2.000 con số'], 'An index on `vector` takes at most 2,000 dimensions, on `halfvec` 4,000. Large models give 3,072. You notice it only when you create the index, after everything has been calculated. Many of these models let you ask for a shorter vector; measure what the shorter one loses.', 'Index trên `vector` nhận nhiều nhất 2.000 chiều, trên `halfvec` là 4.000. Mô hình lớn cho 3.072. Tới lúc tạo index mới biết, khi mọi thứ đã tính xong. Nhiều mô hình loại này cho xin vector ngắn hơn; hãy đo xem bản ngắn mất gì.'),
    kexau('A backup of the database contains the vectors and the texts, all of them, without the sieve. Whoever has the file reads the salaries. And “we only give the vectors to the analytics team” is no protection either: from vectors a good part of the text can be guessed again.\nDefence: treat a dump like the most secret document in it: encrypted, with a short list of people, and with a day on which it is deleted.', 'Bản sao lưu của cơ sở dữ liệu chứa cả vector lẫn chữ, tất cả, không qua sàng. Ai cầm tệp đó thì đọc được bảng lương. Và “bên phân tích chỉ nhận vector thôi” cũng không phải là bảo vệ: từ vector đoán lại được phần lớn nội dung.\nCách phòng: coi bản sao lưu ngang với tài liệu mật nhất nằm trong đó: mã hoá, ít người được giữ, và có ngày phải xoá.'),
  ],
  lab: { phut: 40, viec: [
    ['Write `megabytes(rows, numbers, kind)` for the vectors alone, in MB (1 MB = 10⁶ bytes), rounded to a whole number. `kind` is `"vector"` (4 bytes per number), `"halfvec"` (2) or `"bit"` (1 bit); each value has 8 bytes on top.', 'Viết `megabytes(rows, numbers, kind)` cho riêng phần vector, tính bằng MB (1 MB = 10⁶ byte), làm tròn số nguyên. `kind` là `"vector"` (4 byte mỗi số), `"halfvec"` (2) hoặc `"bit"` (1 bit); mỗi giá trị cộng thêm 8 byte.'],
    ['Write `cores(rows, per_second, ms_per_100k)`: how many cores an exact search needs if the time grows in a straight line and a core may be busy for at most half of the time. Round up, at least 1. Take the time of **one core**, about 60 ms from `grow.py`, not the figure of Lesson 3.2: there PostgreSQL spreads one question over several cores.', 'Viết `cores(rows, per_second, ms_per_100k)`: tìm chính xác cần bao nhiêu nhân, nếu thời gian tăng đều theo số dòng và mỗi nhân chỉ được bận nhiều nhất một nửa thời gian. Làm tròn lên, ít nhất 1. Dùng thời gian của **một nhân**, chừng 60 ms theo `grow.py`, không dùng số ở Bài 3.2: ở đó PostgreSQL chia một câu hỏi cho nhiều nhân.'],
    ['Write `advice(rows, per_second, ms_per_100k, cores_free)`: `"exact"` if the cores suffice, otherwise `"index, and measure recall"`.', 'Viết `advice(rows, per_second, ms_per_100k, cores_free)`: `"exact"` nếu đủ nhân, không thì `"index, and measure recall"`.'],
  ], dat: ['the functions give the output below.', 'các hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '3-4-lab', tep: { 'size_it.py': `
from math import ceil

BITS = {"vector": 32, "halfvec": 16, "bit": 1}


def megabytes(rows: int, numbers: int, kind: str) -> int:
    return round(rows * (numbers * BITS[kind] / 8 + 8) / 1e6)


def cores(rows: int, per_second: float, ms_per_100k: float) -> int:
    seconds = rows / 100_000 * ms_per_100k / 1000
    return max(1, ceil(seconds * per_second / 0.5))


def advice(rows: int, per_second: float, ms: float, cores_free: int) -> str:
    enough = cores(rows, per_second, ms) <= cores_free
    return "exact" if enough else "index, and measure recall"


#---
for kind in BITS:
    print(kind, megabytes(1_000_000, 384, kind), megabytes(1_000_000, 3072, kind))
for rows, load in ((359, 5), (100_000, 1), (100_000, 50), (3_000_000, 2)):
    print(f"{rows:>9} rows, {load:>2} per second: cores {cores(rows, load, 60)}, "
          f"{advice(rows, load, 60, cores_free=2)}")
` }, lenh: 'python3 size_it.py' })] },
  tu: [['halfvec', 'A vector with 2 bytes per number.', 'Vector dùng 2 byte mỗi con số.'], ['quantization', 'Storing numbers with fewer bits.', 'Lưu con số bằng ít bit hơn.', 'lượng tử hoá'], ['dead row', 'An old version that nobody sees any more, but which still takes space.', 'Bản cũ không ai thấy nữa nhưng vẫn chiếm chỗ.', 'dòng chết']],
  chot: [['Rows × numbers × 4 bytes, and the index once more.', 'Số dòng × số chiều × 4 byte, rồi cộng thêm index.'], ['`halfvec` costs next to nothing; one bit needs the mean subtracted, a second look, and a measurement.', '`halfvec` gần như không mất gì; 1 bit thì phải trừ trung bình, xem lại lần hai, và đo.'], ['Rows × questions per second decides about an index, not rows alone.', 'Số dòng × số câu hỏi mỗi giây mới quyết định cần index, không phải riêng số dòng.']],
  lien: [[['PostgreSQL: VACUUM and bloat', 'PostgreSQL: VACUUM và phình bảng'], ['Dead rows in detail.', 'Dòng chết, nói kỹ.'], '/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat']],
});

const B5 = bai({
  so: '3.5', slug: 'rag-3-5-vector-db-khac', ten: ['Dedicated vector databases: Qdrant, Milvus, Weaviate, Chroma, FAISS and Pinecone — when to leave pgvector', 'Vector database chuyên dụng: Qdrant, Milvus, Weaviate, Chroma, FAISS và Pinecone — khi nào rời pgvector'],
  h2: ['A second database is a second place where a rule can be wrong', 'Thêm một cơ sở dữ liệu là thêm một nơi quy định có thể sai'],
  moTa: 'Ba loại: thư viện, cơ sở dữ liệu tự chạy, dịch vụ thuê; mỗi cái làm được gì mà pgvector không làm hoặc làm kém; cái giá ẩn của việc giữ hai kho khớp nhau; bốn câu hỏi phải trả lời bằng số trước khi chuyển; cách thử trong một ngày.',
  lead: ['Job advertisements list them like magic names. You should know what each one is, be able to say in an interview when you would take it, and be able to say, too, why you have not.', 'Tin tuyển dụng liệt kê chúng như những cái tên có phép. Bạn cần biết mỗi cái là gì, nói được trong buổi phỏng vấn khi nào mình sẽ dùng, và cũng nói được vì sao mình đã không dùng.'],
  khoi: [
    h('1. Three kinds', '1. Ba loại'),
    bang([['Name', 'Tên'], ['What it is', 'Là gì'], ['Licence', 'Giấy phép'], ['Strong point', 'Điểm mạnh']],
      ['FAISS', ['a **library**: indexes inside your program, no server, no labels (it can only be told which ids are allowed), no saving by itself', '**thư viện**: index nằm trong chương trình của bạn, không máy chủ, không nhãn (chỉ nhận được danh sách id được phép), không tự lưu'], 'MIT', ['research, very many kinds of indexes, graphics card', 'nghiên cứu, rất nhiều loại index, chạy card đồ hoạ']],
      ['Chroma', ['a small database, runs inside Python or as a server', 'cơ sở dữ liệu nhỏ, chạy ngay trong Python hoặc làm máy chủ'], 'Apache 2.0', ['a prototype in five minutes', 'bản thử trong năm phút']],
      ['Qdrant', ['a server written in Rust', 'máy chủ viết bằng Rust'], 'Apache 2.0', ['the graph knows about labels: extra roads for each value of a filter', 'mạng đường biết về nhãn: có thêm đường cho từng giá trị lọc']],
      ['Weaviate', ['a server written in Go', 'máy chủ viết bằng Go'], ['BSD-3, some parts under their own licence', 'BSD-3, một số phần theo giấy phép riêng'], ['word search (BM25F) and vectors in one query', 'tìm theo từ (BM25F) và vector trong một truy vấn']],
      ['Milvus', ['a system of several services for very large collections', 'hệ thống gồm nhiều dịch vụ, cho kho rất lớn'], 'Apache 2.0', ['is built for many machines', 'được làm để chạy trên nhiều máy']],
      ['Pinecone', ['a service on the Internet, only for rent', 'dịch vụ trên Internet, chỉ thuê'], ['not open', 'không mở'], ['nobody has to run a server', 'không ai phải trông máy chủ']]),
    p('(State of 23 December 2026, from the pages of the projects: FAISS 1.16, Chroma 1.5, Qdrant 1.21, Weaviate 1.41, Milvus 3.0. All of them can sieve by labels except FAISS, and all of them have an HNSW index or something similar. Qdrant, Weaviate and Milvus also rank by words; Chroma can only sieve by them.)', '(Tình hình ngày 23/12/2026, theo trang của từng dự án: FAISS 1.16, Chroma 1.5, Qdrant 1.21, Weaviate 1.41, Milvus 3.0. Trừ FAISS, cái nào cũng lọc theo nhãn được, và cái nào cũng có index HNSW hoặc tương tự. Qdrant, Weaviate và Milvus còn xếp hạng theo từ được; Chroma thì chỉ lọc theo từ.)'),
    h('2. The price that is not on the price list', '2. Cái giá không ghi trong bảng giá'),
    p('Your passages, users and rights stay in PostgreSQL anyway. With a second database every change has to arrive in **two** places. A rule is withdrawn, PostgreSQL knows it, the message to the other one is lost, and the assistant goes on quoting it. With pgvector this cannot happen: text, label and vector are changed in **one** transaction, or not at all.', 'Các đoạn, người dùng và quyền kiểu gì cũng vẫn nằm trong PostgreSQL. Có cơ sở dữ liệu thứ hai thì mỗi thay đổi phải tới được **hai** nơi. Một quy định bị rút, PostgreSQL biết, tin báo sang bên kia bị rơi, và trợ lý cứ thế trích tiếp. Với pgvector thì không thể xảy ra: chữ, nhãn và vector đổi trong **một** giao dịch, hoặc không đổi gì.'),
    ul(['One more server to update, to back up, to watch and to protect.', 'Thêm một máy chủ phải cập nhật, sao lưu, theo dõi và bảo vệ.'],
      ['Rights have to be explained to a second system. In PostgreSQL they are one `WHERE`.', 'Quyền xem phải giải thích lại cho hệ thứ hai. Trong PostgreSQL chỉ là một dòng `WHERE`.'],
      ['A test needs both, in the same state.', 'Muốn chạy test thì phải có cả hai, ở cùng một trạng thái.']),
    h('3. Four questions before you leave', '3. Bốn câu hỏi trước khi rời đi'),
    ol(['**What exactly is too slow or too bad?** A number, measured with your data: “p95 is 400 ms with 20 questions per second”, “recall 80% with our sieve”.', '**Chính xác cái gì quá chậm hoặc quá kém?** Một con số, đo bằng dữ liệu của bạn: “p95 là 400 ms khi có 20 câu mỗi giây”, “recall 80% khi có cái sàng”.'],
      ['**Have you used what PostgreSQL offers?** The sieve before the search, `halfvec`, `ef_search`, enough memory, a table divided by customer.', '**Đã dùng hết thứ PostgreSQL có chưa?** Lọc trước khi tìm, `halfvec`, `ef_search`, đủ bộ nhớ, bảng chia theo khách hàng.'],
      ['**Does the other one solve it?** Load a copy, ask your 64 questions, measure the same number. One day of work.', '**Cái kia có giải được không?** Nạp một bản sao, hỏi 64 câu của bạn, đo đúng con số đó. Mất một ngày.'],
      ['**Who keeps the two in step?** A name and a plan: what happens if one message is lost? (The usual answer is a table of outgoing changes in the same transaction, and a nightly comparison.)', '**Ai giữ cho hai bên khớp nhau?** Một cái tên và một kế hoạch: rơi mất một tin báo thì sao? (Câu trả lời thường gặp: một bảng ghi các thay đổi cần gửi, nằm trong cùng giao dịch, và một phép đối chiếu mỗi đêm.)']),
    p('Good reasons do exist: some hundred million vectors, thousands of questions per second, a sieve with many rare values, or simply that there is no PostgreSQL in the company. “Everybody uses it” is none.', 'Lý do chính đáng thì có: vài trăm triệu vector, hàng nghìn câu hỏi mỗi giây, cái sàng có nhiều giá trị hiếm, hay đơn giản là công ty không có PostgreSQL. “Ai cũng dùng” thì không phải.'),
    bay(['the comparison made by the seller', 'bảng so sánh do người bán làm'], 'On the page of every product stands a diagram in which it is the fastest. The others run there with their default settings, without a sieve, on data that fit well. Look for two things: is recall the same for all, and is a filter included? Without both the diagram says nothing about your case.', 'Trang của sản phẩm nào cũng có một biểu đồ mà nó nhanh nhất. Ở đó các đối thủ chạy bằng thiết lập mặc định, không có cái sàng, trên dữ liệu hợp với chủ nhà. Hãy tìm hai điều: recall các bên có bằng nhau không, và có kèm bộ lọc không? Thiếu một trong hai thì biểu đồ chẳng nói gì về trường hợp của bạn.'),
    kexau('A rented service keeps your passages on somebody else’s computers, in a country that you may not know, behind **one** key. This key often stands in the settings of three programs and on two laptops, and it may read everything, because the rights exist only in your own program.\nDefence: one key per program, only for reading where reading is enough; no personal data in the labels; and for the disciplinary file the simplest rule of all: it does not leave the house.', 'Dịch vụ thuê giữ các đoạn của bạn trên máy người khác, ở một nước có khi bạn không biết, sau **một** chiếc khoá. Chiếc khoá đó thường nằm trong thiết lập của ba chương trình và trên hai chiếc laptop, và nó đọc được mọi thứ, vì quyền xem chỉ tồn tại trong chương trình của bạn.\nCách phòng: mỗi chương trình một khoá, chỗ nào chỉ cần đọc thì chỉ cho đọc; không để dữ liệu cá nhân trong nhãn; còn sổ kỷ luật thì theo luật đơn giản nhất: không ra khỏi nhà.'),
  ],
  lab: { phut: 40, viec: [
    ['Three companies ask you. Write for each one: what you would take, the number that decides, and what would change your mind. **(a)** A law firm: 80,000 passages, 30 lawyers, PostgreSQL already there, each client’s files strictly apart. **(b)** A shop with 40 million product pictures, 800 searches per second in the evening, a sieve by price and size. **(c)** A student who wants to search his 500 lecture notes on the laptop.', 'Ba nơi hỏi ý bạn. Với mỗi nơi, viết ra: bạn sẽ chọn gì, con số nào quyết định, và điều gì làm bạn đổi ý. **(a)** Văn phòng luật: 80.000 đoạn, 30 luật sư, đã có PostgreSQL, hồ sơ mỗi khách phải tách bạch. **(b)** Cửa hàng có 40 triệu ảnh sản phẩm, buổi tối 800 lượt tìm mỗi giây, lọc theo giá và cỡ. **(c)** Một sinh viên muốn tìm trong 500 trang ghi chép trên laptop của mình.'],
    ['Use `size_it.py` from Lesson 3.4 for (a) and (b): 512 numbers per vector, 60 ms per 100,000 rows on one core.', 'Dùng `size_it.py` ở Bài 3.4 cho (a) và (b): mỗi vector 512 số, một nhân mất 60 ms cho 100.000 dòng.'],
  ], dat: ['every answer has a number and a condition, and none begins with the name of a product.', 'câu trả lời nào cũng có một con số và một điều kiện, và không câu nào mở đầu bằng tên sản phẩm.'],
  giai: [chay({ id: '3-5-lab', tep: { 'three.py': `
# ⟦one core: 60 ms per 100,000 rows; 512 numbers of 4 bytes and 8 bytes on top|||một nhân: 60 ms cho 100.000 dòng; 512 số, mỗi số 4 byte, cộng 8 byte⟧
for name, rows, per_second in (
    ("law firm", 80_000, 0.1), ("shop", 40_000_000, 800), ("student", 500, 0.1)
):
    seconds = rows / 100_000 * 0.060
    megabytes = rows * (512 * 4 + 8) / 1e6
    print(f"{name:<9}{seconds * 1000:>9.1f} ms{megabytes:>9.0f} MB, "
          f"cores busy: {seconds * per_second:.4f}")
` }, lenh: 'python3 three.py' }), ul(['**(a)** 80,000 rows need about 50 ms and 164 MB. 30 people ask perhaps once in ten seconds: one core is bored. pgvector without an index; the client in `WHERE`, better still with Row Level Security, a lock in the table itself that also holds when a query forgets the condition (Lesson 11.1). What decides is the strict separation, not the speed. I would think again at a hundred times more questions.', '**(a)** 80.000 dòng cần chừng 50 ms và 164 MB. 30 người thì có lẽ mười giây một câu: một nhân còn thừa. pgvector, không index; mã khách nằm trong `WHERE`, tốt hơn nữa là dùng Row Level Security, ổ khoá nằm ngay trong bảng, truy vấn quên điều kiện thì vẫn giữ được (Bài 11.1). Điều quyết định là sự tách bạch, không phải tốc độ. Tôi sẽ nghĩ lại khi số câu hỏi gấp một trăm lần.'],
      ['**(b)** An exact search would take 24 s and 82 GB: impossible. An index is needed, spread over several machines, and it has to work well together with the sieve. Here a trial is worth the money: a copy of 4 million rows in pgvector with `halfvec`, and in one of the dedicated servers, same recall, same sieve, 80 searches per second. The answer of the trial decides.', '**(b)** Tìm chính xác sẽ mất 24 giây và 82 GB: không thể. Cần index, trải trên nhiều máy, và phải chạy tốt cùng cái sàng. Ca này đáng bỏ tiền ra thử: một bản sao 4 triệu dòng trong pgvector dùng `halfvec`, và trong một máy chủ chuyên dụng, cùng recall, cùng bộ lọc, 80 lượt mỗi giây. Kết quả thử quyết định.'],
      ['**(c)** 500 vectors: numpy and a file, as in Chapter 0. Every server would be more work than the whole project. I would change my mind when a second person wants to write into it.', '**(c)** 500 vector: numpy và một tệp, như ở Mục 0. Máy chủ nào cũng tốn công hơn cả dự án. Tôi đổi ý khi có người thứ hai muốn ghi vào đó.'])] },
  tu: [['library, server, service', 'In your program; on your computer; on somebody else’s computer.', 'Trong chương trình của bạn; trên máy của bạn; trên máy người khác.', 'thư viện, máy chủ, dịch vụ'], ['outbox', 'A table with changes that still have to be sent, written in the same transaction.', 'Bảng ghi những thay đổi còn phải gửi, viết trong cùng giao dịch.', 'hộp thư đi'], ['p95', '95 of 100 questions are answered at least this fast.', '95 trên 100 câu được trả lời nhanh ít nhất chừng đó.']],
  chot: [['First the number that hurts, then the product.', 'Trước hết là con số đang đau, rồi mới tới sản phẩm.'], ['Two databases can disagree; one transaction cannot.', 'Hai cơ sở dữ liệu có thể lệch nhau; một giao dịch thì không.'], ['One day of trying with your own questions beats every diagram.', 'Một ngày thử bằng câu hỏi của mình đáng giá hơn mọi biểu đồ.']],
  nguon: [['Qdrant: filterable HNSW', ['How a graph learns about labels.', 'Mạng đường học về nhãn thế nào.'], 'https://qdrant.tech/documentation/concepts/indexing/'], ['Milvus', ['Full-text search with BM25.', 'Tìm toàn văn bằng BM25.'], 'https://milvus.io/docs/full-text-search.md'], ['Weaviate', ['Hybrid search.', 'Tìm lai.'], 'https://docs.weaviate.io/weaviate/search/hybrid'], ['FAISS', ['The library.', 'Thư viện FAISS.'], 'https://github.com/facebookresearch/faiss/wiki']],
});

const B6 = bai({
  so: '3.6', slug: 'rag-3-6-lab', ten: ['Lab: the collection in PostgreSQL, with tests', 'Lab: kho nằm trong PostgreSQL, có test'],
  h2: ['A search that proves itself', 'Một cách tìm tự chứng minh được'],
  moTa: 'Lab: test cho hàm search trên cơ sở dữ liệu thật: khớp từng đoạn với cách tính bằng Python, không bao giờ trả đoạn kín hay hết hạn, vai lạ không mở được gì, nạp hai lần không nhân đôi; test chạy trong cơ sở dữ liệu riêng và từ chối chạy ở chỗ lạ; rồi phá bốn chỗ để chắc test bắt được.',
  lead: ['The search now lies in ten lines of SQL. Ten lines are quickly changed, by you in March or by a colleague in May. This lab writes down what must stay true, so that the computer checks it and not the memory of somebody.', 'Cách tìm giờ nằm trong mười dòng SQL. Mười dòng thì sửa nhanh lắm, bạn sửa vào tháng Ba hay đồng nghiệp sửa vào tháng Năm. Lab này viết ra những điều phải luôn đúng, để máy kiểm chứ không phải trí nhớ của ai đó.'],
  khoi: [
    h('1. What must stay true', '1. Những điều phải luôn đúng'),
    ol(['**Same result.** For all 64 practice questions SQL gives the same five chunks, in the same order, as ranking and sieving in Python (`allowed`, Lesson 2.4).', '**Cùng kết quả.** Với cả 64 câu hỏi của phần tập, SQL cho đúng năm đoạn, đúng thứ tự, như khi xếp hạng và lọc bằng Python (`allowed`, Bài 2.4).'],
      ['**Never a secret, never an expired one,** also with `k = 50`.', '**Không bao giờ có đoạn kín, không bao giờ có đoạn hết hạn,** kể cả với `k = 50`.'],
      ['**The borders of the dates count.** On 31 December 2025 the old handbook is valid, on 1 January 2026 the new one, never both and never none.', '**Ngày đầu và ngày cuối đều tính.** Ngày 31/12/2025 sổ tay cũ còn hiệu lực, ngày 01/01/2026 là sổ tay mới, không bao giờ cả hai, không bao giờ không có.'],
      ['**A strange role opens nothing.** `""`, `"NHAN-SU"` and `"nhan-su\' OR true --"` see exactly what everybody sees.', '**Vai lạ không mở được gì.** `""`, `"NHAN-SU"` và `"nhan-su\' OR true --"` thấy đúng những gì mọi người thấy.'],
      ['**Loading twice changes nothing**: the same number of rows, the same results.', '**Nạp hai lần không đổi gì**: cùng số dòng, cùng kết quả.']),
    h('2. A database only for the tests', '2. Một cơ sở dữ liệu chỉ dành cho test'),
    p('`load.py` empties the table before it fills it. In a test this is harmless only if it is **not** the table with which people work. So the tests get a database of their own on the same server: next to `saomai` a `saomai_test`. And they do not **believe** that they are there. They ask the server, `SELECT current_database(), current_schema()`, before the first `DROP` or `TRUNCATE`, and stop if the answer is not the expected one.', '`load.py` dọn sạch bảng trước khi nạp. Trong test, việc đó vô hại chỉ khi đó **không phải** bảng mọi người đang dùng. Vì vậy test có một cơ sở dữ liệu riêng trên cùng máy chủ: cạnh `saomai` có thêm `saomai_test`. Và test không **tin** là mình đang ở đó. Nó hỏi máy chủ, `SELECT current_database(), current_schema()`, trước lệnh `DROP` hay `TRUNCATE` đầu tiên, và dừng nếu câu trả lời không như mong đợi.'),
    bay(['the switch that somebody else has already turned', 'cái công tắc người khác đã gạt trước'], 'The first version of this lab used one database and a schema `test_rag`, switched on through the environment variable `PGOPTIONS`. The second AI model, which reviewed this lesson, had `?options=…` in its `DATABASE_URL`. Then `PGOPTIONS` is ignored, without a message: the tests emptied the **real** table, filled it again, and were green, eight of eight. A row that it had added was gone. No test can notice that afterwards; only a question to the server **before** the first `DROP` can.', 'Bản đầu của lab này dùng chung một cơ sở dữ liệu với schema `test_rag`, bật bằng biến môi trường `PGOPTIONS`. Mô hình AI thứ hai, bên soát bài này, có sẵn `?options=…` trong `DATABASE_URL`. Khi đó `PGOPTIONS` bị bỏ qua, không báo gì: test dọn sạch bảng **thật**, nạp lại, và xanh cả tám trên tám. Dòng mà nó thêm vào thì mất. Chạy xong rồi thì không test nào nhận ra được nữa; chỉ có hỏi máy chủ **trước** lệnh `DROP` đầu tiên mới cứu được.'),
    h('3. A first step: one fixture, two tests', '3. Bước đệm: một fixture, hai test'),
    p('New in this lab is the **fixture**: a function that prepares something for the tests. A test that wants it writes its name as a parameter. pytest runs the fixture as far as `yield`, hands over what stands there, and runs the rest after the last test. With `scope="session"` this happens once for all tests. These two tests only read, so they may use the real table; the lab writes, and therefore needs the room of section 2.', 'Cái mới ở lab này là **fixture**: một hàm chuẩn bị sẵn thứ gì đó cho test. Test nào cần thì ghi tên nó làm tham số. pytest chạy fixture tới chỗ `yield`, trao thứ đứng ở đó, và chạy nốt phần còn lại sau test cuối cùng. Có `scope="session"` thì chỉ làm một lần cho mọi test. Hai test này chỉ đọc nên được dùng bảng thật; còn lab thì có ghi, vì vậy mới cần căn phòng ở mục 2.'),
    chay({ id: '3-6-dem', pg: true, truoc: ['uv run load.py'], co: KHO, tep: { 'test_table.py': `
import pytest

from db import connect


@pytest.fixture(scope="session")
def db():
    with connect() as db:
        yield db  # ⟦the tests run here|||các test chạy ở đoạn này⟧


def test_nothing_is_missing(db):
    assert db.execute("SELECT count(*) FROM chunks").fetchone() == (359,)


def test_every_vector_has_length_one(db):
    wrong = "abs(vector_norm(embedding) - 1) > 0.001"
    query = f"SELECT count(*) FROM chunks WHERE {wrong}"
    assert db.execute(query).fetchone() == (0,)
` }, lenh: 'uv run pytest -q test_table.py' }),
    p('Works? Then write the lab in this order: `room.py` with its four tests, then one rule after the other. Each finished rule is worth something by itself.', 'Chạy được chưa? Rồi thì làm lab theo thứ tự: `room.py` cùng bốn test của nó, sau đó từng điều một. Xong điều nào là có ích điều đó.'),
    h('4. How to mark your work', '4. Tự chấm điểm'),
    bang([['Points', 'Điểm'], ['For', 'Cho việc']],
      ['4', ['the five rules have a test each, and all are green', 'năm điều trên, mỗi điều một test, và tất cả đều xanh']],
      ['2', ['the tests never touch the real table, also with `?options=…` in the address, and refuse to work in a strange place', 'test không bao giờ đụng bảng thật, kể cả khi địa chỉ có `?options=…`, và từ chối làm việc ở chỗ lạ']],
      ['4', ['each of the four changes described below turns at least one test red', 'mỗi thay đổi trong bốn thay đổi nêu bên dưới đều làm ít nhất một test đỏ']]),
  ],
  lab: { phut: 90, viec: [
    ['Write `room.py`. `practice_address(address)`: the same address with the database `<name>_test` and without `options` (psycopg takes an address apart with `conninfo_to_dict` and puts it together with `make_conninfo`). `certain(db)`: an error if the connection is not in a database that ends with `_test`, or its schema is not `public`. `enter()`: creates the database if it is missing, points `DATABASE_URL` to it, because `load.py` opens its own connection, and gives back a connection that has passed `certain`.', 'Viết `room.py`. `practice_address(address)`: vẫn địa chỉ đó nhưng cơ sở dữ liệu là `<tên>_test` và không có `options` (psycopg tháo địa chỉ bằng `conninfo_to_dict` và lắp lại bằng `make_conninfo`). `certain(db)`: báo lỗi nếu kết nối không nằm trong cơ sở dữ liệu có tên kết thúc bằng `_test`, hoặc schema không phải `public`. `enter()`: tạo cơ sở dữ liệu nếu chưa có, trỏ `DATABASE_URL` vào đó, vì `load.py` tự mở kết nối của nó, và trả về một kết nối đã qua `certain`.'],
    ['Write `conftest.py` with a fixture `db` that enters this room, and fills the table once for all tests.', 'Viết `conftest.py` có fixture `db` bước vào căn phòng đó và nạp bảng một lần cho mọi test.'],
    ['Write `test_search.py` with the five rules, and `test_room.py`: four ways to write an address, all lead to `saomai_test`; and `certain` refuses a strange database and a strange schema.', 'Viết `test_search.py` cho năm điều trên, và `test_room.py`: bốn cách viết địa chỉ đều dẫn tới `saomai_test`; và `certain` từ chối cơ sở dữ liệu lạ cũng như schema lạ.'],
    ['Prove it with your own hands: put a row of your own into the real table, run the tests with `?options=…` in the address, and look whether it is still there.', 'Tự tay chứng minh: thêm một dòng của bạn vào bảng thật, chạy test với `?options=…` trong địa chỉ, rồi xem dòng đó còn không.'],
    ['Break `search.py`, one change at a time, and put it back: remove the line with `access`; remove the line with `binding`; write `>` instead of `>=` at `valid_to`; sort by `1 - (…)` upwards. Is there a red test each time?', 'Phá `search.py`, mỗi lần một chỗ, rồi trả lại: bỏ dòng có `access`; bỏ dòng có `binding`; viết `>` thay cho `>=` ở `valid_to`; sắp theo `1 - (…)` tăng dần. Lần nào cũng có test đỏ chứ?'],
  ], dat: ['you have at least 8 of the 10 points in the table above.', 'bạn được ít nhất 8 trên 10 điểm trong bảng phía trên.'],
  giai: [
    ma('python', MA['room.py'].ma, 'room.py'),
    chay({ id: '3-6-test', pg: true, truoc: ['uv run load.py'], co: [...KHO, 'filters.py', 'search.py', 'room.py'], tep: { 'conftest.py': CONFTEST, 'test_search.py': TEST_TIM, 'test_room.py': TEST_PHONG }, lenh: ['uv run pytest -q'] }),
    p('And the proof that the real table is left alone, with three addresses that a colleague might have:', 'Và bằng chứng bảng thật không bị đụng tới, với ba kiểu địa chỉ mà một đồng nghiệp có thể đang dùng:'),
    chay({ id: '3-6-that', pg: true, truoc: ['uv run load.py'], co: [...KHO, 'filters.py', 'search.py', 'room.py'], tep: { 'conftest.py': CONFTEST, 'test_search.py': TEST_TIM, 'test_room.py': TEST_PHONG, 'real_table.py': `
import os
import subprocess

from psycopg.conninfo import make_conninfo

from db import LOCAL, connect

address = os.environ.get("DATABASE_URL", LOCAL)
MINE = "UPDATE chunks SET title = 'written by me' WHERE passage = 'ST26-3'"
LOOK = """
SELECT count(*), count(*) FILTER (WHERE title = 'written by me') FROM chunks"""
with connect() as db:
    db.execute(MINE)
    print("before:", *db.execute(LOOK).fetchone())
    for name, url, more in (
        ("plain", address, {}),
        ("?options=", make_conninfo(address, options="-c search_path=public"), {}),
        ("PGOPTIONS", address, {"PGOPTIONS": "-c search_path=elsewhere"}),
    ):
        world = {**os.environ, "DATABASE_URL": url, **more}
        run = subprocess.run(["uv", "run", "pytest", "-q", "-x", "--tb=line"],
                             capture_output=True, text=True, env=world)
        why = [x for x in run.stdout.splitlines() if "not a place" in x][:1]
        print(f"{name}: pytest says {run.returncode},", "real table:",
              *db.execute(LOOK).fetchone())
        for line in why:
            print("   ", line.split("Error: ")[-1])
` }, an: ['conftest.py', 'test_search.py', 'test_room.py'], lenh: 'uv run real_table.py' }),
    p('Three times the same two numbers: 359 rows, and one of them is mine. In the last case the colleague has a search path in `PGOPTIONS`; there the tests do not run at all, and the message says why. That is the right behaviour: **if you are not sure where you are, stop.**', 'Ba lần vẫn hai con số đó: 359 dòng, và một dòng là của tôi. Ở ca cuối, đồng nghiệp có sẵn search path trong `PGOPTIONS`; khi đó test không chạy luôn, và lời báo nói rõ vì sao. Như vậy mới đúng: **không chắc mình đang ở đâu thì dừng.**'),
    chay({ id: '3-6-pha', pg: true, motLan: true, truoc: ['uv run load.py'], co: [...KHO, 'filters.py', 'search.py', 'room.py'], tep: { 'conftest.py': CONFTEST, 'test_search.py': TEST_TIM, 'break_it.py': `
import re
import subprocess
from pathlib import Path

file = Path("search.py")
good = file.read_text("utf-8")
for name, old, new in (
    ("no access", "  AND access IN ('moi-nguoi', %(role)s)\\n", ""),
    ("no binding", "  AND binding\\n", ""),
    ("last day lost", "valid_to >= ", "valid_to > "),
    ("wrong way round", "ORDER BY embedding <=> %(q)s", "ORDER BY cosine"),
):
    assert old in good
    try:
        file.write_text(good.replace(old, new), "utf-8")
        run = subprocess.run(["uv", "run", "pytest", "-q"],
                             capture_output=True, text=True)
        if run.returncode not in (0, 1):  # ⟦not red, but broken|||không phải đỏ, mà là hỏng⟧
            raise SystemExit(run.stdout)
        red = re.findall(r"^FAILED .*?::(\\w+)", run.stdout, re.M)
        print(name, *sorted(set(red)), sep="\\n   red: ")
    finally:
        file.write_text(good, "utf-8")
` }, an: ['conftest.py', 'test_search.py'], lenh: 'uv run break_it.py' }),
    p('The rule about the borders was missing in the first version of this lab. All tests were green, we broke four things, and `>` instead of `>=` turned nothing red: among 64 questions there is none that is asked on exactly the last day of a rule. Only the breaking showed the hole in the net. A list of real questions does not replace a test for the borders.', 'Điều về ngày đầu và ngày cuối đã thiếu trong bản đầu tiên của lab này. Test nào cũng xanh, chúng tôi phá bốn chỗ, và `>` thay cho `>=` không làm test nào đỏ: trong 64 câu hỏi không có câu nào hỏi đúng vào ngày cuối của một quy định. Chỉ khi phá thử mới lộ ra lỗ thủng. Bộ câu hỏi thật không thay được test cho các mốc biên.'),
    p('`ORDER BY cosine` is the nastiest of the four: it is a valid query, it gives five rows, every one of them is allowed, and they are the five **worst**. Only the comparison with the calculation in Python notices it.', '`ORDER BY cosine` hiểm nhất trong bốn chỗ: truy vấn hợp lệ, ra đủ năm dòng, dòng nào cũng được phép, và đó là năm dòng **tệ nhất**. Chỉ phép so với cách tính bằng Python mới phát hiện ra.')] },
  tu: [['fixture', 'Something that pytest prepares for the tests and clears away afterwards.', 'Thứ mà pytest chuẩn bị cho test rồi dọn đi sau đó.'], ['schema', 'A room inside a database, with tables of its own; the usual one is called `public`.', 'Một căn phòng trong cơ sở dữ liệu, có bảng riêng; phòng mặc định tên là `public`.'], ['mutation', 'Breaking something on purpose, to see whether a test notices.', 'Cố ý làm hỏng để xem test có nhận ra không.', 'phá thử']],
  chot: [['Two independent ways to the same result are the best test of a search.', 'Hai cách độc lập ra cùng một kết quả là phép thử tốt nhất cho việc tìm.'], ['Tests get a database of their own, and ask the server where they are before they empty anything.', 'Test có cơ sở dữ liệu riêng, và hỏi máy chủ mình đang ở đâu trước khi dọn bất cứ thứ gì.'], ['A test that has never been red has proved nothing.', 'Test chưa bao giờ đỏ thì chưa chứng minh được gì.']],
  lien: [[['Python 7: pytest and fixtures', 'Python 7: pytest và fixture'], ['If `conftest.py` is new to you.', 'Nếu `conftest.py` còn lạ.'], '/courses/python/learn?lessonSlug=py-7-2-fixture']],
});

const B7 = quiz({
  so: '3.7', slug: 'rag-3-7-quiz', ten: ['Chapter 3 quiz', 'Kiểm tra Chương 3'],
  moTa: '10 câu: nhãn thành cột, toán tử khoảng cách, index gần đúng, recall, khi nào cần index, cặp toán tử, lọc trước LIMIT, nâng cấp extension, bit, hai cơ sở dữ liệu.',
  lead: ['Ten questions about vectors in a database.', 'Mười câu về vector trong cơ sở dữ liệu.'],
  tuKiem: [['My database answers the same as numpy.', 'Cơ sở dữ liệu của tôi trả lời giống hệt numpy.'], ['I can say what my index loses, with a number.', 'Tôi nói được index của mình làm mất bao nhiêu, bằng con số.'], ['The sieve for dates and rights stands in WHERE.', 'Cái sàng về ngày và quyền nằm trong WHERE.']],
  vt: [0, 2, 3, 1, 3, 0, 2, 1, 0, 2],
  cau: [
    [['Why is valid_from a column with NOT NULL and not a line in the text?', 'Vì sao valid_from là một cột NOT NULL chứ không phải một dòng trong đoạn chữ?'], [['The database can check and sieve it', 'Cơ sở dữ liệu kiểm và lọc được nó'], ['The vector becomes more exact with it', 'Có nó thì vector chính xác hơn'], ['Otherwise the text would be too long for the model', 'Nếu không thì đoạn chữ quá dài với mô hình'], ['pgvector demands a date for each vector', 'pgvector đòi mỗi vector phải có ngày']], ['In the text it would only be a few more word pieces, and nobody could sieve by it.', 'Nằm trong chữ thì nó chỉ là thêm vài mảnh chữ, không ai lọc theo nó được.']],
    [['Which query gives the five nearest chunks?', 'Truy vấn nào cho năm đoạn gần nhất?'], [['ORDER BY embedding <=> q LIMIT 5', 'ORDER BY embedding <=> q LIMIT 5'], ['ORDER BY embedding <=> q DESC LIMIT 5', 'ORDER BY embedding <=> q DESC LIMIT 5'], ['WHERE embedding = q LIMIT 5', 'WHERE embedding = q LIMIT 5'], ['ORDER BY 1 - (embedding <=> q) LIMIT 5', 'ORDER BY 1 - (embedding <=> q) LIMIT 5']], ['The operator gives a distance: small means near. With DESC, or sorted by 1 minus the distance, you get the five farthest.', 'Toán tử cho khoảng cách: nhỏ là gần. Thêm DESC, hoặc sắp theo 1 trừ khoảng cách, thì ra năm đoạn xa nhất.']],
    [['After creating an HNSW index a search returns ten rows in 2 ms. What do you still not know?', 'Tạo index HNSW xong, tìm kiếm trả về mười dòng trong 2 ms. Bạn còn chưa biết điều gì?'], [['Whether they are the nearest ten', 'Đó có phải mười dòng gần nhất không'], ['Which table the ten rows come from', 'Mười dòng đó lấy từ bảng nào ra'], ['Whether the ten rows exist in the table', 'Mười dòng đó có thật trong bảng không'], ['Whether the rows are sorted by distance', 'Các dòng có xếp theo khoảng cách không']], ['An approximate index can miss some, and it does not say so. Compare with the exact search.', 'Index gần đúng có thể bỏ sót, và nó không báo. Hãy so với tìm chính xác.']],
    [['Recall is 70% with ef_search = 40. What do you try first?', 'Recall 70% khi ef_search = 40. Thử gì trước?'], [['Set ef_search higher and measure again', 'Tăng ef_search rồi đo lại'], ['Delete rows until recall is good enough', 'Xoá bớt dòng tới khi recall đủ tốt'], ['Take another model for the embeddings', 'Đổi sang mô hình embedding khác'], ['Ask the question twice and join the lists', 'Hỏi hai lần rồi gộp hai danh sách']], ['The knob lets the search look a little longer. It costs some milliseconds and no new index.', 'Cái núm này cho phép tìm kỹ thêm chút nữa. Tốn vài mili giây, không phải dựng lại index.']],
    [['359 passages, a handful of questions per minute. Which index?', '359 đoạn, mỗi phút vài câu hỏi. Dùng index nào?'], [['None, exact search is fast enough', 'Không cái nào, tìm chính xác đủ nhanh'], ['HNSW, because it is the usual first choice', 'HNSW, vì đó là lựa chọn đầu tiên thường gặp'], ['IVFFlat with one hundred districts', 'IVFFlat với một trăm khu'], ['Both of them, one for each kind of question', 'Cả hai, mỗi loại câu hỏi một cái']], ['Less than a millisecond, and nothing gets lost.', 'Chưa tới một mili giây, và không mất gì.']],
    [['The index was built with vector_cosine_ops, the query uses <->. What happens?', 'Index dựng bằng vector_cosine_ops, truy vấn dùng <->. Chuyện gì xảy ra?'], [['All rows are read, without a message', 'Đọc hết mọi dòng, không báo gì'], ['PostgreSQL stops with an error message', 'PostgreSQL dừng và báo lỗi'], ['The index is used and gives wrong rows', 'Index vẫn được dùng và cho dòng sai'], ['PostgreSQL builds the missing index itself', 'PostgreSQL tự dựng index còn thiếu']], ['Operator and index must be a pair. EXPLAIN shows the Seq Scan.', 'Toán tử và index phải là một cặp. EXPLAIN cho thấy Seq Scan.']],
    [['Somebody takes the ten nearest rows with LIMIT and then throws out those that are not allowed. What is the danger?', 'Có người lấy mười dòng gần nhất bằng LIMIT rồi mới bỏ dòng không được phép. Nguy hiểm ở đâu?'], [['Hardly any row may be left', 'Có khi chẳng còn mấy dòng'], ['The forbidden rows come back later', 'Các dòng bị cấm sẽ quay lại sau'], ['The query changes the table', 'Truy vấn làm thay đổi bảng'], ['The order of the rows is lost', 'Thứ tự các dòng bị mất']], ['With one allowed row in a hundred, 0 or 1 of ten remained in Lesson 3.3.', 'Khi trăm dòng mới có một dòng được phép, ở Bài 3.3 mười dòng chỉ còn 0 hoặc 1.']],
    [['You have installed pgvector 1.0, but extversion still says 0.8.2. What is missing?', 'Đã cài pgvector 1.0 mà extversion vẫn báo 0.8.2. Còn thiếu gì?'], [['ALTER EXTENSION vector UPDATE', 'ALTER EXTENSION vector UPDATE'], ['REINDEX DATABASE with the new version', 'REINDEX DATABASE bằng bản mới'], ['Calculating all vectors once more', 'Tính lại toàn bộ vector một lần nữa'], ['A new CREATE TABLE for the chunks', 'CREATE TABLE mới cho bảng chunks']], ['The package brings files; the database takes them over only on demand.', 'Gói chỉ mang tệp tới; cơ sở dữ liệu chỉ nhận khi được bảo.']],
    [['Storing one bit per number kept only 13% of the neighbours with our model. What do you learn?', 'Lưu mỗi con số bằng một bit thì với mô hình của ta chỉ còn 13% hàng xóm. Rút ra điều gì?'], [['Saving must be measured with your own model', 'Muốn tiết kiệm thì đo bằng mô hình của mình'], ['Quantization never works, with any model at all', 'Lượng tử hoá không bao giờ dùng được, với mọi mô hình'], ['The table should have had many more rows', 'Đáng lẽ bảng phải có nhiều dòng hơn hẳn'], ['One bit is enough if the index is HNSW', 'Một bit là đủ nếu dùng index HNSW']], ['halfvec lost nothing on the same data. And after subtracting the mean vector and looking at 200 candidates again, one bit reached 93%.', 'Trên cùng dữ liệu, halfvec không mất gì. Còn khi trừ vector trung bình rồi xem lại 200 ứng viên thì một bit đạt 93%.']],
    [['What is the greatest hidden cost of a second database for the vectors?', 'Cái giá ẩn lớn nhất của cơ sở dữ liệu thứ hai dành cho vector là gì?'], [['Keeping both in step', 'Giữ cho hai bên khớp nhau'], ['Its licence is always expensive', 'Giấy phép lúc nào cũng đắt'], ['It cannot store more than a million vectors', 'Nó không chứa nổi quá một triệu vector'], ['The embedding model must be changed for it', 'Phải đổi mô hình embedding cho hợp với nó']], ['A withdrawn rule that survives in the second place is quoted on.', 'Quy định đã rút mà còn sót ở nơi thứ hai thì vẫn được trích tiếp.']],
  ],
});

export default [B1, B2, B3, B4, B5, B6, B7];
