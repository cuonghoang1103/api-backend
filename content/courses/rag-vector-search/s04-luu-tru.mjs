/** Chương 4: lưu và truy vấn, bằng SQL và Prisma 7. Đo thật trên PostgreSQL 18.4, pgvector 1.0.0, Prisma 7.10.1. */
import { bai, h, p, ul, ol, bang, bay, kexau, o, dong, hinh, ma, chay, giai, lay, quiz } from './_chung.mjs';
import MA from './_ma.mjs';

const DONG_BO = ['data.py', 'embed.py', 'measure.py', 'vector_cache.py', 'cutting.py', 'structure.py', 'read_pdf.py', 'ingest.py', 'db.py', 'tables.sql', 'sync.py'];
const NHIEU = ['data.py', 'embed.py', 'measure.py', 'vector_cache.py', 'cutting.py', 'cut.py', 'structure.py', 'db.py', 'many.py', 'recall.py'];
const PRISMA_CONFIG = `
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: { url: env("DATABASE_URL") },
});
`;
const PRISMA_KHUNG = `
generator client {
  provider = "prisma-client"
  output   = "../generated"
}

datasource db {
  provider = "postgresql"
}
`;
const SEARCH_TS = `
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/client.ts";

export const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

export async function embed(question: string): Promise<number[]> {
  const answer = await fetch("http://127.0.0.1:8101/embeddings", {
    method: "POST",
    body: JSON.stringify({ model: "e5-small", input: [\`query: \${question}\`] }),
  });
  if (!answer.ok) throw new Error(\`embedding server: \${answer.status}\`);
  return (await answer.json()).data[0].embedding;
}

type Hit = { id: string; part: number; title: string; cosine: number };

export function nearest(vector: number[], day: string, role: string, k = 5) {
  // ⟦"[0.1,0.2,…]" is how pgvector writes a vector|||"[0.1,0.2,…]" là cách pgvector viết một vector⟧
  const q = JSON.stringify(vector);
  return prisma.$queryRaw<Hit[]>\`
    SELECT p.id, c.part, p.title, 1 - (c.embedding <=> \${q}::vector) AS cosine
    FROM pieces c JOIN passages p ON p.id = c.passage_id
    WHERE p.valid_from <= \${day}::date
      AND (p.valid_to IS NULL OR p.valid_to >= \${day}::date)
      AND p.access IN ('moi-nguoi', \${role}) AND p.binding
    ORDER BY c.embedding <=> \${q}::vector
    LIMIT \${Math.min(k, 20)}\`;
}
`;
const CONFTEST = `
import pytest

import room


@pytest.fixture
def db():
    with room.enter() as db:
        db.execute("DROP TABLE IF EXISTS pieces, passages")
        yield db
`;
const TEST_SYNC = `
from dataclasses import replace

import numpy as np
import pytest

from data import Passage
from db import connect
from sync import prepare, sync

LEAVE = Passage(
    "A-1", "Handbook", "1. Leave", "14 days.", "2026-01-01", "", "moi-nguoi", True
)
CARD = replace(LEAVE, id="A-2", title="2. Card", text="50.000.")
SALARY = replace(
    LEAVE, id="B-1", title="1. Salary", text="28.000.000.", access="nhan-su"
)


class Fake:
    """⟦instead of the model: fast, and it can break on request|||thế chỗ mô hình: nhanh, và hỏng khi được bảo⟧"""

    def __init__(self):
        self.calls = []

    def get(self, texts):
        self.calls += texts
        if any("BOOM" in text for text in texts):
            raise RuntimeError("model gone")
        return np.ones((len(texts), 384), dtype=np.float32)


def files(**content):
    return {name: (lambda x=x: x) for name, x in content.items()}


def broken():
    raise ValueError("no date")


def texts(db):
    query = "SELECT passage_id, text FROM pieces ORDER BY 1, part"
    rows = db.execute(query).fetchall()
    return {id: text.split("\\n")[1] for id, text in rows}


@pytest.fixture
def store(db):
    prepare(db)
    return Fake()


def test_there_and_back_again(db, store):
    monday = files(a=[LEAVE, CARD], b=[SALARY])
    tuesday = files(a=[replace(LEAVE, text="15 days."), CARD], b=[SALARY])
    sync(db, monday, store)
    assert sync(db, tuesday, store)[0] == {"same": 2, "changed": 1, "deleted": 0}
    assert texts(db)["A-1"] == "15 days."
    assert sync(db, monday, store)[0] == {"same": 2, "changed": 1, "deleted": 0}
    assert texts(db)["A-1"] == "14 days."


def test_a_second_run_calculates_nothing(db, store):
    sync(db, files(a=[LEAVE, CARD]), store)
    store.calls.clear()
    sync(db, files(a=[LEAVE, CARD]), store)
    assert store.calls == []


def test_only_a_label_changes(db, store):
    sync(db, files(b=[SALARY]), store)
    sync(db, files(b=[replace(SALARY, access="moi-nguoi")]), store)
    assert db.execute("SELECT access FROM passages").fetchall() == [("moi-nguoi",)]


def test_a_broken_file_stops_nobody_and_deletes_nothing(db, store):
    sync(db, files(a=[LEAVE, CARD], b=[SALARY]), store)
    readers = {"a": broken, **files(b=[replace(SALARY, text="30.000.000.")])}
    count, problems = sync(db, readers, store)
    assert problems == {"a": "ValueError: no date"}
    assert texts(db) == {"A-1": "14 days.", "A-2": "50.000.", "B-1": "30.000.000."}


def test_deleted_means_deleted(db, store):
    sync(db, files(a=[LEAVE, CARD], b=[SALARY]), store)
    sync(db, files(a=[LEAVE], b=[SALARY]), store, most_lost=0.5)
    assert texts(db).keys() == {"A-1", "B-1"}


def test_an_empty_folder_does_not_empty_the_collection(db, store):
    sync(db, files(a=[LEAVE, CARD], b=[SALARY]), store)
    count, problems = sync(db, {}, store)
    assert problems == {"delete": "3 of 3 would vanish, nothing deleted"}
    assert len(texts(db)) == 3


def test_a_crash_leaves_the_old_rule(db, store):
    sync(db, files(a=[LEAVE, CARD]), store)
    with pytest.raises(RuntimeError):
        sync(db, files(a=[replace(LEAVE, text="BOOM"), CARD]), store)
    assert texts(db)["A-1"] == "14 days."
    assert sync(db, files(a=[LEAVE, CARD]), store)[0]["same"] == 2


def test_readers_never_see_half_a_rule(db, store):
    sync(db, files(a=[LEAVE]), store)
    seen = []
    with connect() as reader:
        class Vectors(list):
            def __iter__(self):
                # ⟦here the old pieces are gone and the new ones not yet there|||lúc này mẩu cũ đã xoá, mẩu mới chưa có⟧
                seen.append(texts(reader))
                return super().__iter__()

        class Slow(Fake):
            def get(self, new):
                return Vectors(super().get(new))

        sync(db, files(a=[replace(LEAVE, text="15 days.")]), Slow())
        seen.append(texts(reader))
    assert seen == [{"A-1": "14 days."}, {"A-1": "15 days."}]


def test_two_at_once(db, store):
    lock = "SELECT pg_try_advisory_lock(20261223)"
    with connect() as other:
        assert other.execute(lock).fetchone() == (True,)
        with pytest.raises(RuntimeError, match="another sync"):
            sync(db, files(a=[LEAVE]), store)
        other.execute("SELECT pg_advisory_unlock(20261223)")
        # ⟦db stays connected: is the door open again?|||db vẫn còn kết nối: cửa đã mở lại chưa?⟧
        sync(db, files(a=[LEAVE]), store)
        assert other.execute(lock).fetchone() == (True,)
`;
const PHA = `
import re
import subprocess
from pathlib import Path

file = Path("sync.py")
good = file.read_text("utf-8")
CHANGES = (
    ("ignore the lock", "if lock != (True,):", "if False:"),
    ("never unlock", 'db.execute("SELECT pg_advisory_unlock(20261223)")', "pass"),
    ("broken = deleted", " and origin not in problems", ""),
    ("no upper limit", "if len(gone) > most_lost * len(there):", "if False:"),
    ("no transaction", "with db.transaction():", "if True:"),
    ("never delete a rule", "DELETE FROM passages", "SELECT FROM passages"),
    ("keep old pieces", "DELETE FROM pieces", "SELECT FROM pieces"),
    ("labels do not count", "asdict(p)]", "p.text]"),
    ("known is good enough", "== (origin, fingerprint(p))", "is not None"),
    ("one error stops all", "except Exception as e:", "except KeyError as e:"),
)
for name, old, new in CHANGES:
    assert good.count(old) == 1, name
    try:
        file.write_text(good.replace(old, new), "utf-8")
        run = subprocess.run(["uv", "run", "pytest", "-q"],
                             capture_output=True, text=True)
        if run.returncode not in (0, 1):
            raise SystemExit(run.stdout)
        red = re.findall(r"^(?:FAILED|ERROR) .*?::(\\w+)", run.stdout, re.M)
        print(f"{name:<21} {len(red)} red: {red[0] if red else 'NOBODY NOTICED'}")
    finally:
        file.write_text(good, "utf-8")
`;
const WEB = { 'web/prisma.config.ts': PRISMA_CONFIG, 'web/prisma/schema.prisma': PRISMA_KHUNG, 'web/search.ts': SEARCH_TS };
const ANWEB = Object.keys(WEB);

const B1 = bai({
  so: '4.1', slug: 'rag-4-1-schema-vector', ten: ['Modeling chunks in Prisma', 'Mô hình hoá chunk trong Prisma'],
  h2: ['One fact, one place', 'Một sự thật, một chỗ'],
  moTa: 'Tách bảng: quy định mang nhãn, mẩu mang chữ và vector; khoá ngoại xoá dây chuyền; lược đồ Prisma cho cột vector bằng Unsupported; hai cái bẫy thật: db pull làm rơi số chiều, và migration tiếp theo đòi xoá index vector; vì sao khoá này dùng Prisma 7 khi bản 8 vừa ra.',
  lead: ['Article 219 lies in the table in ten chunks, and each of them carries its own copy of the date. Now a law ends on 30 June. Ten rows have to be changed, and if one is forgotten, a tenth of the article is valid for ever.', 'Điều 219 nằm trong bảng thành mười đoạn, và đoạn nào cũng mang một bản sao của ngày hiệu lực. Giờ điều luật hết hạn ngày 30/6. Phải sửa mười dòng, và quên một dòng thì một phần mười của điều luật có hiệu lực mãi mãi.'],
  khoi: [
    h('1. Two tables', '1. Hai bảng'),
    ma('sql', MA['tables.sql'].ma, 'tables.sql'),
    ul(['**`passages`**: one row per rule, with everything on the label. A date is changed in **one** place.', '**`passages`**: mỗi quy định một dòng, kèm mọi thứ trên nhãn. Đổi ngày thì đổi ở **một** chỗ.'],
      ['**`pieces`**: what the model reads, and the vector. `REFERENCES passages` refuses a piece without a rule, `ON DELETE CASCADE` takes the pieces away together with their rule.', '**`pieces`**: phần chữ mô hình đọc, và vector. `REFERENCES passages` từ chối mẩu nào không có quy định, `ON DELETE CASCADE` xoá quy định thì các mẩu đi theo.'],
      ['`CHECK (valid_to >= valid_from)`: a rule that ends before it begins cannot be stored, whoever writes the program.', '`CHECK (valid_to >= valid_from)`: quy định hết hạn trước khi bắt đầu thì không lưu được, bất kể ai viết chương trình.'],
      ['`origin` says from which file the rule comes, `fingerprint` whether something has changed. Lesson 4.3 needs both.', '`origin` ghi quy định tới từ tệp nào, `fingerprint` cho biết có gì đổi không. Bài 4.3 cần cả hai.']),
    p('The table `chunks` of Chapter 3 has done its duty. From here on we work with these two, and `uv run sync.py` (Lesson 4.3) fills them.', 'Bảng `chunks` của Chương 3 đã xong việc. Từ đây ta dùng hai bảng này, và `uv run sync.py` (Bài 4.3) sẽ nạp chúng.'),
    h('2. The same tables, seen by Prisma', '2. Cũng hai bảng đó, qua mắt Prisma'),
    p('The website of Sao Mai is written in TypeScript with [Prisma](/courses/prisma-orm). It does not need a second database; it looks at the same tables. (If you do not work with Node.js, read the text of 4.1 and 4.2 and leave out the commands; nothing later depends on them.)', 'Trang web của Sao Mai viết bằng TypeScript với [Prisma](/courses/prisma-orm). Nó không cần cơ sở dữ liệu thứ hai; nó nhìn vào chính hai bảng này. (Nếu bạn không dùng Node.js thì đọc phần chữ của 4.1 và 4.2, bỏ qua các lệnh; các bài sau không phụ thuộc vào chúng.)'),
    o('**Write `prisma@7`, with the number.** Prisma 8 came out on 22 December 2026, one day before this lesson was written. Since then a plain `npx prisma` fetches version 8, and its tool knows neither `schema.prisma` nor `db pull`. Version 7 is supported until June 2028, and our course [Prisma ORM](/courses/prisma-orm) teaches the same schema language.', '**Hãy viết `prisma@7`, có con số.** Prisma 8 ra ngày 22/12/2026, một ngày trước khi bài này được viết. Từ đó, gõ `npx prisma` không là lấy bản 8, và công cụ của nó không biết `schema.prisma` lẫn `db pull`. Bản 7 được hỗ trợ tới tháng 6/2028, và khoá [Prisma ORM](/courses/prisma-orm) của trang này dạy đúng ngôn ngữ lược đồ đó.', 'warn'),
    ma('bash', `
mkdir web
cd web
npm init -y
npm pkg set type=module
npm install prisma@7 @prisma/client@7 @prisma/adapter-pg@7 pg tsx typescript
mkdir prisma
`),
    p('Prisma has no address of its own as `db.py` has. If you took the Docker way in Lesson 3.1, tell it once per window: `export DATABASE_URL="postgresql://postgres@127.0.0.1:5433/saomai"`, in PowerShell `$env:DATABASE_URL = "postgresql://postgres@127.0.0.1:5433/saomai"`.', 'Prisma không có sẵn địa chỉ như `db.py`. Nếu ở Bài 3.1 bạn đi đường Docker thì mỗi cửa sổ hãy khai một lần: `export DATABASE_URL="postgresql://postgres@127.0.0.1:5433/saomai"`, trong PowerShell là `$env:DATABASE_URL = "postgresql://postgres@127.0.0.1:5433/saomai"`.'),
    ma('typescript', PRISMA_CONFIG, 'web/prisma.config.ts'),
    ma('plaintext', PRISMA_KHUNG, 'web/prisma/schema.prisma'),
    p('The tables exist already, so Prisma may read them itself:', 'Bảng đã có sẵn, nên cứ để Prisma tự đọc:'),
    chay({ id: '4-1-pull', pg: true, node: true, motLan: true, truoc: ['uv run sync.py'], co: DONG_BO, tep: { 'web/prisma.config.ts': PRISMA_CONFIG, 'web/prisma/schema.prisma': PRISMA_KHUNG }, an: ['web/prisma.config.ts', 'web/prisma/schema.prisma'], lenh: ['cd web', 'npx prisma db pull', 'sed -n "9,40p" prisma/schema.prisma'], win: ['cd web', 'npx prisma db pull', 'Get-Content prisma\\\\schema.prisma'] }),
    p('Prisma has no type for vectors, so it writes `Unsupported("vector")` and warns: this field does not exist in the generated client. You can neither read nor write `embedding` with `findMany` and `create`; and because the column is `NOT NULL`, `prisma.pieces.create` does not exist at all. Everything about the label works as usual. That is a sensible division: labels with Prisma, vectors with SQL.', 'Prisma không có kiểu cho vector, nên nó ghi `Unsupported("vector")` và cảnh báo: trường này không có trong client sinh ra. Bạn không đọc, không ghi được `embedding` bằng `findMany` hay `create`; và vì cột đó `NOT NULL`, `prisma.pieces.create` không hề tồn tại. Mọi thứ về nhãn thì dùng như thường. Chia việc như vậy là hợp lý: nhãn dùng Prisma, vector dùng SQL.'),
    h('3. Two traps in the migration', '3. Hai cái bẫy trong migration'),
    p('First: the dimension has got lost. The database says `vector(384)`, the schema only `vector`. Write `Unsupported("vector(384)")` by hand, otherwise the next **new** database accepts vectors of any length.', 'Một: số chiều đã rơi mất. Cơ sở dữ liệu ghi `vector(384)`, lược đồ chỉ còn `vector`. Hãy tự sửa thành `Unsupported("vector(384)")`, không thì cơ sở dữ liệu **mới** kế tiếp sẽ nhận vector dài bao nhiêu cũng được.'),
    p('Second, and worse. Somebody creates the vector index with SQL. A week later somebody else changes a harmless column and lets Prisma write the migration:', 'Hai, và tệ hơn. Có người tạo index vector bằng SQL. Một tuần sau, người khác đổi một cột vô hại và để Prisma viết migration:'),
    chay({ id: '4-1-drop', pg: true, node: true, motLan: true, truoc: ['uv run sync.py', 'cd web && npx prisma db pull', 'uv run sql.py index.sql'], co: [...DONG_BO, 'sql.py'], tep: { 'web/prisma.config.ts': PRISMA_CONFIG, 'web/prisma/schema.prisma': PRISMA_KHUNG, 'index.sql': `
CREATE INDEX pieces_hnsw ON pieces USING hnsw (embedding vector_cosine_ops);
` }, an: ['web/prisma.config.ts', 'web/prisma/schema.prisma'], lenh: ['cd web', 'npx prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script'] }),
    p('Prisma compares the database with the schema, finds an index that it does not know, and wants to **drop** it. The search still gives right answers afterwards, only suddenly many times slower, and nobody connects this with the harmless column. So: read every generated migration before it runs, and write the index into a migration by hand, `CREATE EXTENSION` and `CREATE INDEX … USING hnsw` included. How to do this: [Prisma ORM, Chapter 6](/courses/prisma-orm).', 'Prisma so cơ sở dữ liệu với lược đồ, thấy một index mà nó không biết, và muốn **xoá** đi. Sau đó tìm kiếm vẫn đúng, chỉ là bỗng dưng chậm đi nhiều lần, và không ai nối chuyện này với cái cột vô hại kia. Vậy: đọc mọi migration được sinh ra trước khi chạy nó, và tự viết index vào migration, kể cả `CREATE EXTENSION` và `CREATE INDEX … USING hnsw`. Cách làm: [Prisma ORM, Chương 6](/courses/prisma-orm).'),
    bay(['prisma migrate reset', 'prisma migrate reset'], 'When Prisma sees something that does not fit to its history, it offers to reset the database: **all tables are deleted**. On your laptop that costs a minute of `sync.py`. On the server it costs the collection, the questions of the users and the evening. Never answer yes to this question while `DATABASE_URL` points to anything but your own computer.', 'Khi thấy thứ gì không khớp với lịch sử của mình, Prisma đề nghị reset cơ sở dữ liệu: **xoá sạch mọi bảng**. Trên laptop thì mất một phút chạy `sync.py`. Trên máy chủ thì mất kho, mất câu hỏi của người dùng, và mất cả buổi tối. Đừng bao giờ trả lời yes cho câu hỏi này khi `DATABASE_URL` trỏ tới bất cứ đâu ngoài máy của bạn.'),
    kexau('The website now has a connection with which it can also **write** labels. One forgotten check in an admin page, `access` in a form that nobody expected, and the salary table is open to everybody, by an ordinary `UPDATE` that leaves no trace.\nDefence: the website gets a database user that may only read these two tables; only `sync.py` writes. Then a mistake in the website is an error message, not a leak.', 'Trang web giờ có một kết nối mà nó còn **ghi** được cả nhãn. Quên một phép kiểm ở trang quản trị, một ô `access` không ai ngờ nằm trong biểu mẫu, là bảng lương mở cho mọi người, bằng một câu `UPDATE` bình thường không để lại dấu vết.\nCách phòng: trang web dùng một người dùng cơ sở dữ liệu chỉ được đọc hai bảng này; chỉ `sync.py` được ghi. Khi đó sơ suất ở trang web là một dòng lỗi, không phải một vụ rò rỉ.'),
  ],
  lab: { phut: 40, viec: [
    ['A migration that drops something should not run unseen. Write `dangers(sql)` in Python: a list of the dangerous statements in a generated migration, each as `(kind, name)`, in their order. Dangerous are `DROP INDEX`, `DROP TABLE`, and `ALTER TABLE x DROP COLUMN y` (name: `x.y`).', 'Migration nào xoá thứ gì thì không được chạy khi chưa ai xem. Viết `dangers(sql)` bằng Python: danh sách các câu nguy hiểm trong một migration được sinh ra, mỗi câu là `(loại, tên)`, theo thứ tự. Nguy hiểm là `DROP INDEX`, `DROP TABLE`, và `ALTER TABLE x DROP COLUMN y` (tên: `x.y`).'],
    ['Prisma writes names in double quotes; hand-written SQL does not. Both must work, upper and lower case too. Lines that begin with `--` are comments and do not count.', 'Prisma viết tên trong ngoặc kép; SQL viết tay thì không. Cả hai đều phải nhận ra, chữ hoa chữ thường cũng vậy. Dòng bắt đầu bằng `--` là chú thích, không tính.'],
    ['Write `may_run(sql, allowed)`: raises `ValueError` with all dangerous names that are not in `allowed`, otherwise gives back `True`.', 'Viết `may_run(sql, allowed)`: ném `ValueError` kèm mọi tên nguy hiểm không có trong `allowed`, còn lại thì trả về `True`.'],
  ], dat: ['the functions give the output below.', 'các hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '4-1-lab', tep: { 'dangers.py': `
import re

NAME = r'"?(\\w+)"?'
MAYBE = r"(?:IF\\s+EXISTS\\s+)?"
RULES = (
    ("DROP INDEX", rf"DROP\\s+INDEX\\s+(?:CONCURRENTLY\\s+)?{MAYBE}{NAME}"),
    ("DROP TABLE", rf"DROP\\s+TABLE\\s+{MAYBE}{NAME}"),
    ("DROP COLUMN", rf"ALTER\\s+TABLE\\s+{NAME}\\s+DROP\\s+COLUMN\\s+{NAME}"),
)


def dangers(sql: str) -> list[tuple[str, str]]:
    lines = [x for x in sql.splitlines() if not x.lstrip().startswith("--")]
    text = "\\n".join(lines)
    found = [
        (match.start(), kind, ".".join(match.groups()))
        for kind, rule in RULES
        for match in re.finditer(rule, text, re.IGNORECASE)
    ]
    return [(kind, name) for _, kind, name in sorted(found)]


def may_run(sql: str, allowed: set[str]) -> bool:
    bad = [name for _, name in dangers(sql) if name not in allowed]
    if bad:
        raise ValueError(f"look at this first: {', '.join(bad)}")
    return True


#---
prisma = """-- DropIndex
DROP INDEX "pieces_hnsw";

-- AlterTable
ALTER TABLE "passages" DROP COLUMN "origin";
"""
by_hand = "ALTER TABLE passages ADD note text;\\ndrop table if exists old_chunks;"
print(dangers(prisma))
print(dangers(by_hand), dangers("-- DROP TABLE passages;"))
print(may_run(by_hand, {"old_chunks"}))
try:
    may_run(prisma, {"passages.origin"})
except ValueError as e:
    print(e)
` }, lenh: 'python3 dangers.py' })] },
  tu: [['foreign key', 'A column that must point to an existing row.', 'Cột bắt buộc trỏ tới một dòng có thật.', 'khoá ngoại'], ['introspection', 'Reading the schema out of an existing database.', 'Đọc lược đồ ra từ cơ sở dữ liệu có sẵn.', 'đọc ngược lược đồ'], ['migration', 'A file with SQL that changes the tables, kept in git.', 'Tệp SQL thay đổi bảng, giữ trong git.']],
  chot: [['The label stands once, at the rule; the pieces point to it.', 'Nhãn nằm một chỗ, ở quy định; các mẩu trỏ về đó.'], ['Prisma for the labels, SQL for the vectors.', 'Nhãn dùng Prisma, vector dùng SQL.'], ['Read generated migrations: Prisma drops what it does not know.', 'Hãy đọc migration được sinh ra: Prisma xoá thứ nó không biết.']],
  nguon: [['Prisma: release status', ['Which version you get, and how long 7 is supported.', 'Bạn đang nhận bản nào, và bản 7 được hỗ trợ tới bao giờ.'], 'https://www.prisma.io/docs/orm/release-status']],
  lien: [[['Prisma ORM: Unsupported and special types', 'Prisma ORM: Unsupported và các kiểu đặc biệt'], ['Lesson 2.5 there.', 'Bài 2.5 bên đó.'], '/courses/prisma-orm']],
});

const B2 = bai({
  so: '4.2', slug: 'rag-4-2-raw-query', ten: ['Raw SQL for vector search inside Prisma', 'SQL thô cho tìm kiếm vector trong Prisma'],
  h2: ['A backtick between you and the salary table', 'Một dấu nháy ngược giữa bạn và bảng lương'],
  moTa: 'Truy vấn vector trong Prisma bằng $queryRaw dạng nhãn mẫu: tham số an toàn, ép kiểu ::vector, kiểu kết quả là lời hứa; vector của câu hỏi lấy từ máy chủ embedding nhỏ của Bài 1.2; chạy thật cuộc tấn công làm lộ sổ kỷ luật qua $queryRawUnsafe, và vì sao chỉ khác nhau một chữ.',
  lead: ['The website has the question, Python has the model, PostgreSQL has the vectors. Three programs, two connections, forty lines of TypeScript.', 'Trang web có câu hỏi, Python có mô hình, PostgreSQL có vector. Ba chương trình, hai kết nối, bốn mươi dòng TypeScript.'],
  khoi: [
    h('1. Who does what', '1. Ai làm việc gì'),
    dong([['1', '1'], ['Question', 'Câu hỏi'], ['web page', 'trang web']], [['2', '2'], ['Vector', 'Vector'], ['`embed_server.py`, Lesson 1.2', '`embed_server.py`, Bài 1.2']], [['3', '3'], ['Five pieces', 'Năm mẩu'], ['PostgreSQL, by `$queryRaw`', 'PostgreSQL, qua `$queryRaw`']], [['4', '4'], ['Answer', 'Câu trả lời'], ['Chapter 7', 'Chương 7']]),
    p('The question must go through **the same** model as the passages, with the prefix `query: `. So we do not look for a second model in the npm world; the little server of Lesson 1.2 does it. Start it in another window: `uv run embed_server.py`.', 'Câu hỏi phải đi qua **đúng** mô hình đã tính các đoạn, kèm tiền tố `query: `. Vì vậy ta không tìm một mô hình thứ hai trong thế giới npm; máy chủ nhỏ của Bài 1.2 lo việc này. Khởi động nó ở một cửa sổ khác: `uv run embed_server.py`.'),
    ma('typescript', SEARCH_TS, 'web/search.ts'),
    chay({ id: '4-2-hoi', pg: true, node: true, motLan: true, nen: { lenh: 'uv run embed_server.py', cong: 8101 }, truoc: ['uv run sync.py', 'cd web && npx prisma db pull && npx prisma generate'], co: [...DONG_BO, 'embed_server.py'], tep: { ...WEB, 'web/ask.ts': `
import { embed, nearest, prisma } from "./search.ts";

const question = "Tôi sắp cưới vợ thì được nghỉ mấy ngày?";
const vector = await embed(question);
const role = "nhan-vien";
for (const day of ["2026-12-23", "2025-10-15"]) {
  const hits = await nearest(vector, day, role, 2);
  console.log(day, role);
  for (const x of hits) console.log("  ", x.cosine.toFixed(3), x.id, x.title);
}
// labels: Prisma as you know it
const secret = await prisma.passages.findMany({
  where: { access: "nhan-su" },
  select: { id: true },
});
console.log("only for HR:", secret.map((x) => x.id).join(" "));
await prisma.$disconnect();
` }, an: ANWEB, lenh: ['cd web', 'npx prisma generate ⟨1⟩', 'npx tsx ask.ts'] }),
    p('The same numbers as in Lesson 3.3: 0.883 and 0.889. If a second program gives other numbers for the same question, look at the prefix first.', 'Đúng các con số của Bài 3.3: 0,883 và 0,889. Chương trình thứ hai mà cho số khác với cùng câu hỏi thì xem cái tiền tố trước tiên.'),
    ul(['**`$queryRaw` followed by a backtick** is not a string. Prisma receives the pieces of text and the values apart, and sends `$1`, `$2` … to PostgreSQL. The values never become SQL.', '**`$queryRaw` đi liền dấu nháy ngược** không phải là một chuỗi. Prisma nhận phần chữ và các giá trị riêng nhau, rồi gửi `$1`, `$2` … cho PostgreSQL. Giá trị không bao giờ biến thành SQL.'],
      ['**`${q}::vector`**: the driver sends text, and PostgreSQL has to be told what it is. The same for `::date`.', '**`${q}::vector`**: trình điều khiển gửi chữ, và phải nói cho PostgreSQL biết đó là gì. `::date` cũng vậy.'],
      ['**`$queryRaw<Hit[]>` is a promise that nobody checks.** If you write `cosin` in the SQL, TypeScript stays silent and `hit.cosine` is `undefined`. Check the first row, or use TypedSQL.', '**`$queryRaw<Hit[]>` là lời hứa không ai kiểm.** Gõ nhầm `cosin` trong SQL thì TypeScript im lặng và `hit.cosine` là `undefined`. Hãy kiểm dòng đầu tiên, hoặc dùng TypedSQL.']),
    h('2. The attack, really run', '2. Cuộc tấn công, chạy thật'),
    p('Prisma has a sister function that takes a finished string: `$queryRawUnsafe`. Some people take it because the other one “does not work” with a table name or a list. Suppose the role comes from a header that the browser sends. We attack **our own** database:', 'Prisma có một hàm chị em nhận chuỗi làm sẵn: `$queryRawUnsafe`. Có người dùng nó vì hàm kia “không chạy” với tên bảng hay danh sách. Giả sử vai của người dùng tới từ một header do trình duyệt gửi. Ta tấn công cơ sở dữ liệu **của chính mình**:'),
    chay({ id: '4-2-tan-cong', pg: true, node: true, motLan: true, truoc: ['uv run sync.py', 'cd web && npx prisma db pull && npx prisma generate'], co: DONG_BO, tep: { ...WEB, 'web/attack.ts': `
import { prisma } from "./search.ts";

type Row = { id: string };
const show = (name: string, rows: Row[]) =>
  console.log(name, rows.length, "secret rules", rows.map((x) => x.id).join(" "));

for (const role of ["nhan-vien", "x') OR p.access IN ('nhan-su"]) {
  console.log("role:", role);
  show("  glued: ", await prisma.$queryRawUnsafe<Row[]>(
    \`SELECT id FROM passages p
     WHERE p.access <> 'moi-nguoi' AND p.access IN ('moi-nguoi', '\${role}')\`));
  show("  values:", await prisma.$queryRaw<Row[]>\`
    SELECT id FROM passages p
    WHERE p.access <> 'moi-nguoi' AND p.access IN ('moi-nguoi', \${role})\`);
}
await prisma.$disconnect();
` }, an: ANWEB, lenh: ['cd web', 'npx tsx attack.ts'] }),
    p('The two queries look the same in the editor. In the first one the quotation mark of the attacker closes ours, and his `OR` becomes part of the question. In the second one his text is only a strange role that nobody has. For names of columns, which cannot be parameters, take a list of your own: `const column = { newest: "valid_from", name: "title" }[choice]`.', 'Trong trình soạn thảo, hai truy vấn trông như nhau. Ở cái đầu, dấu nháy của kẻ tấn công đóng dấu nháy của ta, và chữ `OR` của hắn thành một phần câu hỏi. Ở cái sau, đoạn chữ đó chỉ là một vai lạ mà không ai có. Còn tên cột thì không làm tham số được; hãy dùng danh sách của riêng bạn: `const column = { newest: "valid_from", name: "title" }[choice]`.'),
    bay(['the role comes from the browser', 'vai do trình duyệt gửi tới'], 'Even the safe query is worthless if the role is read from the request. `role=nhan-su` is then not an attack, only a polite wish. Who somebody is must come from the login on the server, and from nowhere else.', 'Truy vấn an toàn cũng vô dụng nếu vai được đọc từ yêu cầu gửi lên. Khi đó `role=nhan-su` không phải tấn công, chỉ là một lời xin lịch sự. Ai là ai phải lấy từ phiên đăng nhập trên máy chủ, và không lấy từ đâu khác.'),
    kexau('`LIMIT ${k}` with `k` from the address line: the attacker writes 100000, and with one request he has the whole collection that he is allowed to see, ready to be sold to your competitor.\nDefence: an upper limit in the program (`Math.min(k, 20)`), and a limit of questions per person and hour.', '`LIMIT ${k}` với `k` lấy từ thanh địa chỉ: kẻ tấn công ghi 100000, và chỉ một yêu cầu là hắn có cả phần kho mà hắn được xem, sẵn sàng bán cho đối thủ của bạn.\nCách phòng: chặn trên trong chương trình (`Math.min(k, 20)`), và giới hạn số câu hỏi mỗi người mỗi giờ.'),
  ],
  lab: { phut: 40, viec: [
    ['See with your own eyes what the backtick does. Write in JavaScript a function `sql` that is used as a tag, like `` sql`SELECT … WHERE a = ${x}` ``, and gives back `{ text, values }`: in `text` every value is replaced by `$1`, `$2` …, `values` is the list of the values.', 'Tự mắt xem dấu nháy ngược làm gì. Viết bằng JavaScript hàm `sql` dùng làm nhãn mẫu, như `` sql`SELECT … WHERE a = ${x}` ``, trả về `{ text, values }`: trong `text`, mỗi giá trị được thay bằng `$1`, `$2` …, còn `values` là danh sách giá trị.'],
    ['If a value is itself the result of `sql`, it is a piece of SQL: its text is inserted, its values are numbered on.', 'Nếu một giá trị lại chính là kết quả của `sql` thì đó là một mẩu SQL: chèn chữ của nó vào, và đánh số tiếp các giá trị của nó.'],
    ['Called like an ordinary function with a string, `sql("SELECT …")`, it throws `TypeError("use it as a tag")`.', 'Gọi như hàm thường với một chuỗi, `sql("SELECT …")`, thì ném `TypeError("use it as a tag")`.'],
  ], dat: ['the function gives the output below.', 'hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '4-2-lab', tep: { 'tag.mjs': `
class Sql {
  constructor(text, values) {
    this.text = text;
    this.values = values;
  }
}

function sql(parts, ...inserted) {
  if (!Array.isArray(parts?.raw)) throw new TypeError("use it as a tag");
  let text = parts[0];
  const values = [];
  inserted.forEach((x, n) => {
    if (x instanceof Sql) {
      text += x.text.replace(/\\$(\\d+)/g, (_, i) => \`$\${values.length + Number(i)}\`);
      values.push(...x.values);
    } else {
      values.push(x);
      text += \`$\${values.length}\`;
    }
    text += parts[n + 1];
  });
  return new Sql(text, values);
}

const show = ({ text, values }) => console.log(text, "|", JSON.stringify(values));
#---
const role = "x') OR p.access IN ('nhan-su";
show(sql\`SELECT 1\`);
show(sql\`WHERE access = \${role} AND day <= \${"2026-12-23"}\`);
const sieve = sql\`valid_from <= \${"2026-12-23"} AND access = \${"nhan-vien"}\`;
show(sql\`SELECT \${"x"} WHERE \${sieve} LIMIT \${5}\`);
try {
  sql("SELECT 1");
} catch (e) {
  console.log(e.name + ":", e.message);
}
` }, lenh: 'node tag.mjs' })] },
  tu: [['tagged template', 'A function that receives the text and the values of a backtick string apart.', 'Hàm nhận riêng phần chữ và phần giá trị của một chuỗi nháy ngược.', 'nhãn mẫu'], ['SQL injection', 'Text of a stranger becomes part of the command.', 'Chữ của người lạ trở thành một phần câu lệnh.', 'chèn SQL'], ['cast', '`::vector` tells PostgreSQL what a text is meant to be.', '`::vector` cho PostgreSQL biết đoạn chữ này là gì.', 'ép kiểu']],
  chot: [['`$queryRaw` with a backtick, never `Unsafe` with values from outside.', '`$queryRaw` với nháy ngược, không bao giờ dùng `Unsafe` với giá trị từ bên ngoài.'], ['Same model, same prefix for the question, in every language.', 'Câu hỏi: cùng mô hình, cùng tiền tố, dù viết bằng ngôn ngữ nào.'], ['The role comes from the login, not from the request.', 'Vai lấy từ phiên đăng nhập, không lấy từ yêu cầu gửi lên.']],
  lien: [[['Prisma ORM, Chapter 10: raw SQL and TypedSQL', 'Prisma ORM, Chương 10: SQL thô và TypedSQL'], ['All four raw functions, and queries that the compiler checks.', 'Cả bốn hàm thô, và truy vấn được trình biên dịch kiểm.'], '/courses/prisma-orm']],
});

const B3 = bai({
  so: '4.3', slug: 'rag-4-3-upsert-chunk', ten: ['Ingestion pipeline: upsert chunks idempotently', 'Pipeline nạp dữ liệu: upsert chunk không trùng lặp'],
  h2: ['A program that you may start as often as you like', 'Một chương trình muốn chạy bao nhiêu lần cũng được'],
  moTa: 'Đồng bộ thay vì nạp lại: dấu vân tay cho mỗi quy định, chỉ đụng cái đã đổi; sửa rồi sửa trở lại; tệp hỏng không chặn cả lô và không bị coi là đã xoá; thư mục biến mất không được làm trống kho; người đang hỏi không bao giờ thấy nửa quy định; hai lượt chạy cùng lúc.',
  lead: ['`load.py` threw everything away and started again. With 297 rules this takes a moment, and in this moment nobody can ask anything. What we want is a program that looks: what is new, what is different, what is gone? And that does exactly this and no more, on Monday, on Tuesday, and when somebody starts it twice by mistake.', '`load.py` vứt hết rồi làm lại từ đầu. Với 297 quy định thì chỉ mất một lát, nhưng trong lát đó không ai hỏi được gì. Thứ ta muốn là một chương trình biết nhìn: cái gì mới, cái gì khác, cái gì đã mất? Rồi làm đúng chừng đó, không hơn, vào thứ Hai, vào thứ Ba, và cả khi ai đó lỡ chạy hai lần.'],
  khoi: [
    h('1. Compare fingerprints', '1. So dấu vân tay'),
    p('Every rule gets a fingerprint over **everything** on which its rows depend: text, labels, the way of cutting, the model (Lesson 1.4). The same fingerprint: nothing to do. Another one: replace the rule. No longer in the documents: delete it.', 'Mỗi quy định có một dấu vân tay trên **mọi thứ** mà các dòng của nó phụ thuộc: chữ, nhãn, cách cắt, mô hình (Bài 1.4). Cùng dấu: không phải làm gì. Khác dấu: thay quy định đó. Không còn trong tài liệu: xoá.'),
    ma('python', MA['sync.py'].ma, 'sync.py'),
    h('2. A week at Sao Mai', '2. Một tuần ở Sao Mai'),
    p('We copy the handbook into a folder and let things happen to it that happen in real life: a change, the change withdrawn, a date forgotten, a file deleted, and at the end the network drive is not there.', 'Ta chép sổ tay ra một thư mục rồi để xảy ra với nó những chuyện ngoài đời vẫn xảy ra: một lần sửa, rút lại lần sửa, quên ghi ngày, xoá một tệp, và cuối cùng là ổ đĩa mạng không kết nối được.'),
    chay({ id: '4-3-tuan', pg: true, co: DONG_BO, tep: { 'week.py': `
import shutil
from pathlib import Path

from db import connect
from sync import everything, prepare, sync

folder = Path("week")
shutil.copytree("data/handbook", folder)
handbook = folder / "so-tay-nhan-vien-2026.md"
monday = handbook.read_text("utf-8")


def write(old: str, new: str) -> None:
    handbook.write_text(monday.replace(old, new), "utf-8")


with connect() as db:
    store = prepare(db)

    def show(day: str) -> None:
        count, problems = sync(db, everything(folder), store)
        wedding = "SELECT text FROM pieces WHERE passage_id = 'ST26-3'"
        (text,) = db.execute(wedding).fetchone()
        days = text.split("kết hôn được nghỉ ")[1][:6]
        touched = ", ".join(f"{name} {n}" for name, n in count.items() if n)
        print(f"{day:<17}{touched:<22} wedding: {days}")
        for origin, reason in problems.items():
            print(f"   ! {origin}: {reason}")

    show("Monday")
    show("Monday again")
    write("nghỉ 5 ngày", "nghỉ 6 ngày")
    show("6 days")
    write("", "")
    show("back to 5")
    write("tu_ngay: 2026-01-01", "tu_ngay:")
    show("date forgotten")
    write("", "")
    (folder / "tin-nhan-truong-ca.md").unlink()
    show("chat deleted")
    shutil.rmtree(folder)
    show("drive not there")
` }, lenh: 'uv run week.py' }),
    ul(['**“back to 5” is a change, too.** A program that remembers “I have seen this text before” would skip it, and 6 days would stay for ever. Compare with what is in the database **now**, never with everything that has ever been there.', '**“back to 5” cũng là một lần đổi.** Chương trình nào nhớ kiểu “đoạn này mình từng thấy rồi” sẽ bỏ qua nó, và 6 ngày ở lại mãi mãi. Hãy so với thứ đang nằm trong cơ sở dữ liệu **lúc này**, đừng so với mọi thứ từng có.'],
      ['**A broken file is not a deleted file.** Somebody forgets the date in one of 15 files. The other 14 are brought up to date, the broken one keeps its old state, and the program ends with an error so that somebody looks.', '**Tệp hỏng không phải tệp đã xoá.** Có người quên ghi ngày ở một trong 15 tệp. 14 tệp kia vẫn được cập nhật, tệp hỏng giữ trạng thái cũ, và chương trình kết thúc bằng mã lỗi để có người vào xem.'],
      ['**An empty folder is not the wish to delete everything.** If more than a tenth of the rules would vanish, nothing is deleted, and a person decides (`most_lost`).', '**Thư mục trống không phải là lời yêu cầu xoá sạch.** Nếu hơn một phần mười số quy định sắp biến mất thì không xoá gì cả, để người quyết định (`most_lost`).']),
    h('3. While somebody is asking', '3. Trong lúc có người đang hỏi'),
    p('Look at `save`: first the vectors are calculated, which takes long and touches nothing. Then follow, in **one** transaction, the label, the deleting of the old pieces and the writing of the new ones. Whoever asks in between sees the old rule, complete; a moment later the new one, complete. If the power fails in the middle, PostgreSQL throws the half away.', 'Nhìn vào `save`: trước hết tính vector, việc này lâu và không đụng tới gì. Sau đó, trong **một** giao dịch, là cái nhãn, việc xoá các mẩu cũ và ghi các mẩu mới. Ai hỏi xen vào giữa thì thấy quy định cũ, trọn vẹn; một lát sau thì thấy quy định mới, trọn vẹn. Mất điện giữa chừng thì PostgreSQL vứt phần dở dang đi.'),
    p('`pg_try_advisory_lock` is a “please do not disturb” sign on the door: if two people start `sync.py` at the same time, the second one gets an error instead of a race.', '`pg_try_advisory_lock` là tấm biển “đang làm việc” treo ở cửa: hai người cùng chạy `sync.py` một lúc thì người thứ hai nhận lỗi, thay vì hai bên giẫm lên nhau.'),
    bay(['INSERT … ON CONFLICT alone', 'chỉ có INSERT … ON CONFLICT'], '“Upsert” is the word in every tutorial: insert, or update if it is there. It never deletes. Article 70 has three pieces; suppose a shorter version has two. Then piece 3 of the old text stays in the collection: in force, easy to find, and wrong. That is why `save` first deletes all pieces of a rule and then writes the new ones.', '“Upsert” là chữ có trong mọi bài hướng dẫn: chèn, hoặc cập nhật nếu đã có. Nó không bao giờ xoá. Điều 70 có ba mẩu; giả sử bản mới ngắn hơn, còn hai. Khi đó mẩu 3 của bản cũ vẫn nằm trong kho: còn hiệu lực, dễ tìm ra, và sai. Vì vậy `save` xoá hết các mẩu của một quy định rồi mới ghi các mẩu mới.'),
    kexau('Who can write into the folder decides what the assistant says tomorrow morning, without ever touching the database. And a file that carries the code of somebody else, `ma: ST26`, would replace rules of the real handbook, because the last one wins.\nDefence: the folder belongs to few people, and changes run through git, so that everything has a name and a day. And an id that comes from **two** origins must stop the program. You write this check now.', 'Ai ghi được vào thư mục thì quyết định sáng mai trợ lý nói gì, mà chẳng cần đụng tới cơ sở dữ liệu. Và một tệp mang mã của người khác, `ma: ST26`, sẽ thay luôn quy định của sổ tay thật, vì cái tới sau thắng.\nCách phòng: thư mục chỉ ít người được ghi, và mọi thay đổi đi qua git để cái gì cũng có tên và ngày. Còn một mã tới từ **hai** nguồn thì phải làm chương trình dừng. Phép kiểm đó bạn viết ngay bây giờ.'),
  ],
  lab: { phut: 45, viec: [
    ['Plan before you act. Write `plan(there, wanted)`: `there` is a dict id → fingerprint (the database), `wanted` a list of `(origin, id, fingerprint)` (the documents). Result: a dict with the sorted lists `new`, `changed`, `gone`, and the number `same`.', 'Lập kế hoạch trước khi làm. Viết `plan(there, wanted)`: `there` là dict mã → dấu vân tay (cơ sở dữ liệu), `wanted` là danh sách `(nguồn, mã, dấu vân tay)` (tài liệu). Kết quả: dict có các danh sách đã sắp xếp `new`, `changed`, `gone`, và số `same`.'],
    ['An id that comes from two origins, or twice from one, is a `ValueError` that names the id and the origins in order.', 'Một mã tới từ hai nguồn, hoặc hai lần từ một nguồn, thì ném `ValueError` có nêu mã và các nguồn theo thứ tự.'],
    ['Write `check(steps, total, most_lost)`: `ValueError("… of … would vanish")` if more than this share of `total` would be deleted; otherwise it gives the steps back. `total = 0` is never an error.', 'Viết `check(steps, total, most_lost)`: ném `ValueError("… of … would vanish")` nếu số bị xoá vượt tỉ lệ này của `total`; còn lại thì trả về kế hoạch. `total = 0` thì không bao giờ là lỗi.'],
  ], dat: ['the functions give the output below.', 'các hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '4-3-lab', tep: { 'plan.py': `
type Wanted = list[tuple[str, str, str]]


def plan(there: dict[str, str], wanted: Wanted) -> dict:
    origins: dict[str, list[str]] = {}
    marks: dict[str, str] = {}
    for origin, id, mark in wanted:
        origins.setdefault(id, []).append(origin)
        marks[id] = mark
    for id, names in origins.items():
        if len(names) > 1:
            raise ValueError(f"{id} comes from {' and '.join(names)}")
    return {
        "new": sorted(marks.keys() - there.keys()),
        "changed": sorted(i for i in marks if there.get(i, marks[i]) != marks[i]),
        "gone": sorted(there.keys() - marks.keys()),
        "same": sum(there.get(i) == mark for i, mark in marks.items()),
    }


def check(steps: dict, total: int, most_lost: float) -> dict:
    gone = len(steps["gone"])
    if total and gone > most_lost * total:
        raise ValueError(f"{gone} of {total} would vanish")
    return steps


#---
there = {"A-1": "m1", "A-2": "m2", "B-1": "m3"}
tuesday = [("a.md", "A-1", "m1"), ("a.md", "A-2", "m9"), ("c.md", "C-1", "m4")]
print(plan(there, tuesday))
print(plan({}, tuesday)["new"], check(plan({}, []), 0, 0.1))
for do in (lambda: check(plan(there, tuesday), 3, 0.1),
           lambda: check(plan(there, []), 3, 0.5),
           lambda: plan(there, [*tuesday, ("evil.md", "A-1", "m1")])):
    try:
        print(do())
    except ValueError as e:
        print("stop:", e)
print(check(plan(there, tuesday), 3, 0.34)["gone"])
` }, lenh: 'python3 plan.py' })] },
  tu: [['idempotent', 'Doing it twice has the same result as doing it once.', 'Làm hai lần thì kết quả như làm một lần.', 'luỹ đẳng'], ['upsert', 'Insert, or update if it is already there.', 'Chèn, hoặc cập nhật nếu đã có.'], ['transaction', 'Several steps that happen together or not at all.', 'Nhiều bước cùng xảy ra, hoặc không bước nào.', 'giao dịch']],
  chot: [['Compare with the present state, touch only the difference.', 'So với trạng thái hiện tại, chỉ đụng tới phần khác.'], ['Broken is not deleted, and empty is not “delete everything”.', 'Hỏng không phải là đã xoá, trống không phải là “xoá sạch”.'], ['Calculate first, then write a whole rule in one transaction.', 'Tính trước, rồi ghi trọn một quy định trong một giao dịch.']],
  lien: [[['Background jobs', 'Việc chạy nền'], ['When the documents change every minute and not every week.', 'Khi tài liệu đổi mỗi phút chứ không phải mỗi tuần.'], '/courses/background-jobs']],
});

const B4 = bai({
  so: '4.4', slug: 'rag-4-4-loc-metadata', ten: ['Filtering by metadata before vector search', 'Lọc theo metadata trước khi tìm kiếm vector'],
  h2: ['The cheapest comparison is the one that is not made', 'Phép so rẻ nhất là phép so không phải làm'],
  moTa: 'Nhãn ở một bảng, vector ở bảng kia: để PostgreSQL lọc trước rồi mới so; đo trên 100.000 mẩu của 200 khách hàng; index thường trên cột lọc quan trọng hơn index vector; index một phần cho điều kiện lặp lại; đọc kế hoạch để biết thật sự phải so bao nhiêu vector.',
  lead: ['Suppose Sao Mai sells its assistant. After a year there are 200 companies in the same tables, with 500 pieces each. Every question concerns one company. The other 99,500 vectors must not be searched, neither for speed nor for the lawyers.', 'Giả sử Sao Mai đem bán trợ lý của mình. Sau một năm có 200 công ty nằm chung trong hai bảng này, mỗi công ty 500 mẩu. Câu hỏi nào cũng chỉ thuộc về một công ty. 99.500 vector còn lại không được đem ra tìm, vì tốc độ, và vì luật sư.'],
  khoi: [
    h('1. The search over two tables', '1. Tìm trên hai bảng'),
    ma('python', MA['nearest.py'].ma, 'nearest.py'),
    p('In which order does PostgreSQL work here? It decides itself: first all distances and then the labels, or first the labels and then only the distances of the rest. You can see it, and you can influence it with ordinary indexes. To try it we need the 200 companies:', 'Ở đây PostgreSQL làm theo thứ tự nào? Nó tự quyết: tính hết khoảng cách rồi mới xét nhãn, hoặc xét nhãn trước rồi chỉ tính khoảng cách của phần còn lại. Bạn nhìn thấy được, và tác động được bằng index thường. Muốn thử thì cần 200 công ty:'),
    chay({ id: '4-4-khach', pg: true, motLan: true, truoc: ['uv run many.py'], co: NHIEU, tep: { 'labels.sql': `
-- ⟦invented labels for the invented vectors of Lesson 3.2|||nhãn bịa cho các vector bịa của Bài 3.2⟧
CREATE TABLE docs AS
SELECT id, id % 200 AS customer,
       CASE WHEN id % 3 = 0 THEN date '2025-12-31' END AS valid_to
FROM many;
ALTER TABLE docs ADD PRIMARY KEY (id);
CREATE TABLE vecs AS SELECT id AS doc_id, v AS embedding FROM many;
CREATE INDEX ON vecs (doc_id);
ANALYZE docs, vecs;
`, 'customers.py': `
from pathlib import Path

from db import connect
from recall import ask, our_questions

asked = our_questions()
SEARCH = """
    SELECT d.id FROM vecs v JOIN docs d ON d.id = v.doc_id
    WHERE d.customer = 7 AND (d.valid_to IS NULL OR d.valid_to >= '2026-12-23')
    ORDER BY v.embedding <=> %s LIMIT 5"""
with connect() as db:
    db.execute(Path("labels.sql").read_text("utf-8").encode())

    def show(name: str) -> None:
        _, ms = ask(db, SEARCH, asked)
        print(f"{name}: {ms:.1f} ms")
        explain = "EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, BUFFERS OFF) "
        for (line,) in db.execute(explain + SEARCH, [asked[0]]).fetchall():
            if "Scan" in line:
                print("   ", line.strip(" ->"))

    show("no index on the labels")
    db.execute("CREATE INDEX ON docs (customer)")
    db.execute("ANALYZE docs")
    show("index on customer")
` }, lenh: 'uv run customers.py' }),
    p(`Both times PostgreSQL has chosen well: first the labels, then the distances. The decisive number is \`rows=333\`: of 100,000 vectors only the 333 that belong to customer 7 and are still in force have been compared. There is no vector index here at all, and none is needed.`, `Cả hai lần PostgreSQL đều chọn đúng: xét nhãn trước, tính khoảng cách sau. Con số quyết định là \`rows=333\`: trong 100.000 vector, chỉ 333 cái thuộc khách 7 và còn hiệu lực là phải đem ra so. Ở đây không hề có index vector nào, và cũng không cần.`),
    p(`What was slow in the first case is reading 100,000 **labels** to find the 333 (\`Seq Scan on docs\`). An ordinary index on \`customer\` removes that: ${lay('4-4-khach', /no index on the labels: ([\d.]+)/)} ms become ${lay('4-4-khach', /index on customer: ([\d.]+)/)}. So the first index that a RAG system needs is not HNSW. It is the one on the column by which everybody sieves.`, `Thứ chậm ở trường hợp đầu là đọc 100.000 cái **nhãn** để tìm ra 333 dòng (\`Seq Scan on docs\`). Một index thường trên \`customer\` xoá bỏ việc đó: ${lay('4-4-khach', /no index on the labels: ([\d.]+)/)} ms còn ${lay('4-4-khach', /index on customer: ([\d.]+)/)}. Vậy index đầu tiên mà một hệ RAG cần không phải HNSW. Nó là index trên cột mà ai cũng lọc theo.`),
    h('2. Conditions that every question has', '2. Điều kiện mà câu hỏi nào cũng có'),
    p('Most questions are about **today**. An index may contain only the rows that matter for them, a partial index:', 'Phần lớn câu hỏi là về **hôm nay**. Index có thể chỉ chứa những dòng cần cho các câu đó, gọi là index một phần:'),
    ma('sql', `
-- ⟦only binding rules without an end: small, and always in memory|||chỉ quy định bắt buộc và chưa có ngày hết hạn: nhỏ, luôn nằm trong bộ nhớ⟧
CREATE INDEX passages_now ON passages (access)
WHERE valid_to IS NULL AND binding;

-- ⟦one graph for one very large customer; the label must stand in the same table|||một mạng riêng cho một khách rất lớn; nhãn phải nằm cùng bảng⟧
CREATE INDEX vecs_c7 ON vecs USING hnsw (embedding vector_cosine_ops)
WHERE customer = 7;
`),
    p('The second one shows the limit of the two tables: an index sees only **its own** table. If a customer grows to millions of pieces and needs an index for his vectors, then `customer` has to stand in `pieces` as well. That is a copy, against the rule of Lesson 4.1, and it is allowed on two conditions: the label practically never changes, and only `sync.py` writes it. For dates and rights do not do it.', 'Cái thứ hai cho thấy giới hạn của việc tách hai bảng: index chỉ nhìn thấy **bảng của nó**. Nếu một khách lớn tới hàng triệu mẩu và cần index cho vector của mình, thì `customer` phải có mặt cả trong `pieces`. Đó là một bản sao, trái với luật ở Bài 4.1, và được phép với hai điều kiện: nhãn đó hầu như không bao giờ đổi, và chỉ `sync.py` được ghi nó. Với ngày và quyền thì đừng làm vậy.'),
    h('3. Three sizes, three answers', '3. Ba cỡ, ba câu trả lời'),
    bang([['After the sieve remain', 'Qua sàng còn lại'], ['Do this', 'Làm thế này']],
      [['up to some ten thousand pieces', 'tới vài chục nghìn mẩu'], ['ordinary index on the label, exact comparison', 'index thường trên nhãn, so chính xác']],
      [['much more, always for the same few values', 'nhiều hơn hẳn, luôn là vài giá trị quen'], ['a partial HNSW index for each value, or a table divided by it (`PARTITION BY LIST`)', 'mỗi giá trị một index HNSW một phần, hoặc chia bảng theo nó (`PARTITION BY LIST`)']],
      [['nearly everything', 'gần như tất cả'], ['HNSW, the sieve in `WHERE`, iterative scan; measure recall **with** the sieve', 'HNSW, sàng trong `WHERE`, quét lặp; đo recall **khi có** cái sàng']]),
    bay(['the test with one customer', 'thử với đúng một khách hàng'], 'On your laptop there is one company, the sieve throws out nothing, and every query is fast and complete. The first small customer with 20 pieces among 100,000 gets two answers instead of five, or waits. Put invented customers into the test database, big ones and tiny ones.', 'Trên laptop của bạn chỉ có một công ty, cái sàng không bỏ gì, truy vấn nào cũng nhanh và đủ. Khách nhỏ đầu tiên, có 20 mẩu giữa 100.000, sẽ nhận hai câu trả lời thay vì năm, hoặc phải chờ. Hãy bỏ các khách hàng bịa vào cơ sở dữ liệu thử, khách lớn lẫn khách tí hon.'),
    kexau('Two hundred companies in one table, and **one** query in which somebody forgets `customer = …`. Not an attack, only a Friday afternoon: and company 7 reads the wages of company 12.\nDefence: do not rely on the memory of programmers. PostgreSQL can hang the condition on the table itself (Row Level Security), so that a query without it gives nothing. Chapter 11 builds this.', 'Hai trăm công ty trong một bảng, và **một** truy vấn mà ai đó quên `customer = …`. Không phải tấn công, chỉ là một chiều thứ Sáu: và công ty 7 đọc được bảng lương của công ty 12.\nCách phòng: đừng trông vào trí nhớ của lập trình viên. PostgreSQL treo được điều kiện ngay trên bảng (Row Level Security), để truy vấn nào thiếu nó thì không nhận được gì. Chương 11 dựng cái này.'),
  ],
  lab: { phut: 45, viec: [
    ['How does PostgreSQL decide? With an estimate. Write `cost(rows, share, way)`: the number of rows that are read plus the number of distances × 5 (let a distance cost five times as much as looking at a label). `"labels first"`: with an ordinary index only the allowed rows are read (rounded up), then their distances are calculated. `"all distances"`: every row is read, every distance calculated.', 'PostgreSQL quyết định thế nào? Bằng ước lượng. Viết `cost(rows, share, way)`: số dòng phải đọc cộng số khoảng cách × 5 (coi như tính một khoảng cách tốn gấp năm lần nhìn một cái nhãn). `"labels first"`: nhờ index thường, chỉ đọc các dòng được phép (làm tròn lên) rồi tính khoảng cách của chúng. `"all distances"`: đọc mọi dòng, tính mọi khoảng cách.'],
    ['`"vector index"`: the index looks at 40 candidates at a time and goes on until 5 allowed ones are found: on average `5 / share` candidates, rounded up to the next multiple of 40, at most all rows. Each costs one row and one distance, and all of it four times, because the jumps through the graph are expensive.', '`"vector index"`: index xem mỗi lần 40 ứng viên và đi tiếp tới khi đủ 5 cái được phép: trung bình `5 / share` ứng viên, làm tròn lên bội số kế tiếp của 40, nhiều nhất là mọi dòng. Mỗi ứng viên tốn một dòng và một khoảng cách, rồi tất cả nhân bốn, vì nhảy trong mạng thì đắt.'],
    ['Write `best(rows, share)`: the name of the cheapest way; on a tie the one that comes first in the order above.', 'Viết `best(rows, share)`: tên cách rẻ nhất; bằng nhau thì lấy cách đứng trước theo thứ tự trên.'],
  ], dat: ['the functions give the output below. (The factors 5 and 4 are invented for this exercise; PostgreSQL has its own, and more of them.)', 'các hàm ra đúng kết quả bên dưới. (Hệ số 5 và 4 là bịa cho bài tập này; PostgreSQL có hệ số riêng, và nhiều hơn.)'],
  giai: [chay({ id: '4-4-lab', tep: { 'planner.py': `
from math import ceil

WAYS = ("labels first", "all distances", "vector index")
DISTANCE, JUMP = 5, 4


def cost(rows: int, share: float, way: str) -> int:
    if way == "labels first":
        return ceil(rows * share) * (1 + DISTANCE)
    if way == "all distances":
        return rows * (1 + DISTANCE)
    candidates = min(rows, ceil(5 / share / 40) * 40)
    return candidates * (1 + DISTANCE) * JUMP


def best(rows: int, share: float) -> str:
    return min(WAYS, key=lambda way: cost(rows, share, way))


#---
for rows, share in ((100, 1.0), (100_000, 0.005), (100_000, 0.5),
                    (100_000, 0.00002), (5_000_000, 0.005), (5_000_000, 0.0001)):
    prices = [cost(rows, share, way) for way in WAYS]
    print(f"{rows:>8} {share:<8} {prices}  {best(rows, share)}")
` }, lenh: 'python3 planner.py' }), p('Look at the line with five million rows and one customer in 200: on paper the vector index is six times cheaper than looking at the labels first, and a planner takes it. What no estimate contains is **recall**: the index pays with missing rows, and only you can measure that.', 'Nhìn dòng năm triệu dòng và một khách trên 200: trên giấy, index vector rẻ hơn hẳn cách xét nhãn trước, và bộ lập kế hoạch sẽ chọn nó. Thứ không có trong ước lượng nào là **recall**: index trả giá bằng những dòng bị sót, và chỉ bạn mới đo được điều đó.')] },
  tu: [['selectivity', 'Which share of the rows passes the condition.', 'Bao nhiêu phần số dòng lọt qua điều kiện.', 'độ chọn lọc'], ['partial index', 'An index with a `WHERE`: contains only some of the rows.', 'Index có `WHERE`: chỉ chứa một phần các dòng.', 'index một phần'], ['partition', 'One table in several pieces, divided by a value.', 'Một bảng gồm nhiều phần, chia theo một giá trị.', 'chia bảng']],
  chot: [['First an ordinary index on what everybody sieves by.', 'Trước hết là index thường trên thứ mà ai cũng lọc theo.'], ['Read in the plan how many vectors are really compared.', 'Đọc trong kế hoạch xem thật sự phải so bao nhiêu vector.'], ['Test with many customers, among them a tiny one.', 'Thử với nhiều khách hàng, trong đó có một khách tí hon.']],
  lien: [[['PostgreSQL 10.1: reading EXPLAIN', 'PostgreSQL 10.1: đọc EXPLAIN'], ['Nodes, rows, loops.', 'Nút, số dòng, số vòng.'], '/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain']],
});

const B5 = bai({
  so: '4.5', slug: 'rag-4-5-lab', ten: ['Lab: load, change, delete, and nothing is lost', 'Lab: nạp, sửa, xoá, và không mất gì'],
  h2: ['Break it on Friday, not on Monday', 'Phá nó vào thứ Sáu, đừng để tới thứ Hai'],
  moTa: 'Lab: chín test cho chương trình đồng bộ, dùng mô hình giả cho nhanh: đi rồi quay lại, tệp hỏng, thư mục trống, mô hình chết giữa chừng, người đọc xen vào giữa giao dịch, hai lượt chạy cùng lúc; sau đó phá mười chỗ trong mã xem test có bắt.',
  lead: ['A synchronisation runs at night, alone. If it makes a mistake, nobody sits beside it. So everything that can happen at night has to happen in a test first, during the day, while you are watching.', 'Chương trình đồng bộ chạy ban đêm, một mình. Nó làm sai thì không ai ngồi cạnh. Vì vậy mọi thứ có thể xảy ra ban đêm phải xảy ra trong test trước, giữa ban ngày, khi bạn đang nhìn.'],
  khoi: [
    h('1. Tests without the model', '1. Test không cần mô hình'),
    p('For these tests the vectors do not matter. A small stand-in with the same method `get` makes them fast, notes down what was calculated, and breaks when we want it to. `sync` does not notice the difference, because it only knows `store.get(texts)`.', 'Với các test này, vector ra sao không quan trọng. Một vật thế chỗ nhỏ có cùng phương thức `get` làm chúng chạy nhanh, ghi lại đã tính những gì, và hỏng khi ta muốn nó hỏng. `sync` không nhận ra khác biệt, vì nó chỉ biết `store.get(texts)`.'),
    h('2. What has to be tested', '2. Phải thử những gì'),
    ol(['A change, and the change **back**.', 'Một lần sửa, rồi sửa **trở lại**.'], ['A second run calculates nothing.', 'Lần chạy thứ hai không tính gì.'], ['Only a label changes, and arrives.', 'Chỉ đổi một cái nhãn, và thay đổi đó tới nơi.'], ['A broken file: the others are brought up to date, its own rules stay.', 'Một tệp hỏng: các tệp khác vẫn cập nhật, quy định của nó giữ nguyên.'], ['A deleted rule is gone, with all its pieces.', 'Quy định bị xoá thì biến mất, cùng mọi mẩu của nó.'], ['An empty folder deletes nothing.', 'Thư mục trống không xoá gì.'], ['The model dies in the middle: the old rule is still there, and the next run succeeds.', 'Mô hình chết giữa chừng: quy định cũ vẫn còn, và lần chạy sau thành công.'], ['Somebody reads at the very moment when the old pieces are deleted and the new ones are not yet written.', 'Có người đọc đúng lúc các mẩu cũ đã xoá mà mẩu mới chưa ghi.'], ['Two runs at once; and afterwards the door is open again.', 'Hai lượt chạy cùng lúc; và xong việc thì cửa phải mở lại.']),
    h('3. How to mark your work', '3. Tự chấm điểm'),
    bang([['Points', 'Điểm'], ['For', 'Cho việc']],
      ['5', ['nine tests, all green, without the real model', 'chín test, xanh hết, không cần mô hình thật']],
      ['5', ['`break_sync.py` finds at least one red test for each of the ten changes', '`break_sync.py` tìm được ít nhất một test đỏ cho mỗi thay đổi trong mười thay đổi']]),
  ],
  lab: { phut: 90, viec: [
    ['Write `conftest.py` with `room.enter()` from Lesson 3.6, but with empty tables for every single test. These tests delete rules by design; they must never meet the real ones.', 'Viết `conftest.py` dùng `room.enter()` của Bài 3.6, nhưng mỗi test bắt đầu với bảng trống. Các test này cố ý xoá quy định; chúng không bao giờ được gặp bảng thật.'],
    ['Write `test_sync.py` with the nine points. For point 8 you need an idea: `save` reads the list of vectors exactly between the deleting and the writing.', 'Viết `test_sync.py` cho chín điểm trên. Điểm 8 cần một ý hay: `save` đọc danh sách vector đúng vào khoảng giữa lúc xoá và lúc ghi.'],
    ['Write `break_sync.py`: ten changes in `sync.py`, each alone, each time all tests. Which change does nobody notice at first?', 'Viết `break_sync.py`: mười thay đổi trong `sync.py`, mỗi lần một cái, lần nào cũng chạy hết test. Thay đổi nào lúc đầu không ai nhận ra?'],
  ], dat: ['you have at least 8 of the 10 points in the table above.', 'bạn được ít nhất 8 trên 10 điểm trong bảng phía trên.'],
  giai: [
    chay({ id: '4-5-test', pg: true, co: [...DONG_BO, 'room.py'], tep: { 'conftest.py': CONFTEST, 'test_sync.py': TEST_SYNC }, lenh: 'uv run pytest -q' }),
    chay({ id: '4-5-pha', pg: true, motLan: true, co: [...DONG_BO, 'room.py'], tep: { 'conftest.py': CONFTEST, 'test_sync.py': TEST_SYNC, 'break_sync.py': PHA }, an: ['conftest.py', 'test_sync.py'], lenh: 'uv run break_sync.py' }),
    p('In our first version the change “never unlock” stayed green: the connection of the test ended, the lock went with it, and nobody noticed. In a program that keeps its connection open the door would have stayed shut. The last lines of `test_two_at_once` exist because of this.', 'Ở bản đầu tiên của chúng tôi, thay đổi “never unlock” vẫn xanh: kết nối của test kết thúc, cái khoá mất theo, nên không ai nhận ra. Trong một chương trình giữ kết nối mở thì cửa sẽ đóng luôn. Mấy dòng cuối của `test_two_at_once` có mặt vì chuyện này.')] },
  tu: [['stand-in, fake', 'A simple object that behaves like the real one, only for tests.', 'Vật đơn giản cư xử như đồ thật, chỉ dùng cho test.', 'vật thế chỗ'], ['advisory lock', 'A sign on the door that all programs have agreed to respect.', 'Tấm biển ở cửa mà mọi chương trình đã hẹn nhau tôn trọng.', 'khoá hẹn trước']],
  chot: [['What happens at night is tested during the day.', 'Chuyện xảy ra ban đêm thì thử giữa ban ngày.'], ['There and back again: A, B, A.', 'Đi rồi quay lại: A, B, A.'], ['Break the program to test the tests.', 'Phá chương trình để thử chính các test.']],
});

const B6 = quiz({
  so: '4.6', slug: 'rag-4-6-quiz', ten: ['Chapter 4 quiz', 'Kiểm tra Chương 4'],
  moTa: '10 câu: nhãn nằm ở đâu, Unsupported, migration xoá index, $queryRaw, vai từ trình duyệt, quay lại bản cũ, tệp hỏng, upsert không xoá, lọc trước, tính trước giao dịch.',
  lead: ['Ten questions about storing, asking and keeping in step.', 'Mười câu về lưu, hỏi và giữ cho khớp.'],
  tuKiem: [['I can change the date of a rule in one place.', 'Tôi đổi được ngày của một quy định ở đúng một chỗ.'], ['My sync may run twice, or stop in the middle.', 'Chương trình đồng bộ của tôi chạy hai lần hay dừng giữa chừng đều được.'], ['No text of a stranger becomes part of my SQL.', 'Không chữ nào của người lạ trở thành một phần SQL của tôi.']],
  vt: [1, 3, 0, 2, 0, 3, 1, 2, 3, 0],
  cau: [
    [['Why does valid_to stand in passages and not in pieces?', 'Vì sao valid_to nằm ở passages chứ không ở pieces?'], [['One change then covers all the pieces', 'Đổi một chỗ là mọi mẩu đều theo'], ['Dates cannot stand beside a vector', 'Ngày không nằm cạnh vector được'], ['The search would find too many pieces', 'Tìm kiếm sẽ ra quá nhiều mẩu'], ['Prisma allows only one date per table', 'Prisma chỉ cho mỗi bảng một ngày']], ['Ten copies of a fact are ten chances to forget one.', 'Mười bản sao của một sự thật là mười cơ hội để quên một bản.']],
    [['Prisma shows embedding as Unsupported("vector"). What follows from this?', 'Prisma hiện embedding là Unsupported("vector"). Điều đó có nghĩa gì?'], [['You read and write it with SQL', 'Đọc và ghi nó bằng SQL'], ['The database refuses vectors from now on', 'Từ giờ cơ sở dữ liệu từ chối vector'], ['Prisma cannot be used for this database', 'Không dùng được Prisma với cơ sở dữ liệu này'], ['The column must be turned into text first', 'Phải đổi cột đó thành chữ trước đã']], ['The client leaves this field out; everything else works as usual.', 'Client bỏ trường này ra; mọi thứ khác vẫn dùng như thường.']],
    [['A generated migration contains DROP INDEX "pieces_hnsw". Why?', 'Migration được sinh ra có DROP INDEX "pieces_hnsw". Vì sao?'], [['Prisma does not know this index', 'Prisma không biết index này'], ['The index has become too old and slow', 'Index đã quá cũ và chậm'], ['pgvector 1.0 no longer supports HNSW', 'pgvector 1.0 không còn hỗ trợ HNSW'], ['Somebody has deleted the vectors before', 'Trước đó có người đã xoá các vector']], ['It was created by SQL and is not in the schema, so Prisma tidies it away. Read migrations before they run.', 'Nó được tạo bằng SQL và không có trong lược đồ, nên Prisma dọn đi. Hãy đọc migration trước khi chạy.']],
    [['What makes $queryRaw followed by a backtick safe?', 'Điều gì làm cho $queryRaw đi liền dấu nháy ngược an toàn?'], [['Text and values are sent apart', 'Chữ và giá trị được gửi riêng'], ['Quotation marks are deleted from the value', 'Dấu nháy bị xoá khỏi giá trị'], ['TypeScript checks the value beforehand', 'TypeScript kiểm giá trị từ trước'], ['The query runs without the right to write', 'Truy vấn chạy mà không có quyền ghi']], ['PostgreSQL gets $1 and, separately, the value. It never becomes a part of the command.', 'PostgreSQL nhận $1 và, tách riêng, giá trị. Giá trị không bao giờ thành một phần câu lệnh.']],
    [['The query is safe, but role is read from a header of the browser. Is the salary table protected?', 'Truy vấn an toàn, nhưng role đọc từ header của trình duyệt. Bảng lương có được bảo vệ không?'], [['No, anybody can write nhan-su there', 'Không, ai cũng ghi được nhan-su vào đó'], ['Yes, because $queryRaw prevents injection', 'Có, vì $queryRaw đã chặn chèn SQL'], ['Yes, as long as the page uses HTTPS', 'Có, miễn là trang dùng HTTPS'], ['No, but only if the index is missing', 'Không, nhưng chỉ khi thiếu index']], ['Who somebody is must come from the login on the server.', 'Ai là ai phải lấy từ phiên đăng nhập trên máy chủ.']],
    [['Monday 5 days, Tuesday 6 days, Wednesday 5 again. Which program stays wrongly at 6?', 'Thứ Hai 5 ngày, thứ Ba 6 ngày, thứ Tư lại 5. Chương trình nào kẹt sai ở 6?'], [['One that skips every text seen before', 'Cái bỏ qua mọi đoạn từng thấy'], ['One that compares with the present state', 'Cái so với trạng thái hiện tại'], ['One that loads everything anew each day', 'Cái ngày nào cũng nạp lại toàn bộ'], ['One that keeps a cache for the vectors', 'Cái giữ bộ nhớ đệm cho vector']], ['Seen before is not the same as present now.', 'Từng thấy không giống với đang có.']],
    [['One of 15 files has no date. What should the nightly run do?', 'Một trong 15 tệp thiếu ngày. Lượt chạy đêm nên làm gì?'], [['Update the rest, keep its old rules, report it', 'Cập nhật phần còn lại, giữ quy định cũ của nó, báo lỗi'], ['Stop at once and change nothing in the database', 'Dừng ngay và không đổi gì trong cơ sở dữ liệu cả'], ['Delete the rules of this file and go on in silence', 'Xoá quy định của tệp đó rồi lặng lẽ làm tiếp như không'], ['Take the date of today for the file and go on', 'Lấy ngày hôm nay làm ngày của tệp rồi làm tiếp']], ['One broken file must not stop 14 good ones, and broken is not deleted.', 'Một tệp hỏng không được chặn 14 tệp tốt, và hỏng không phải là đã xoá.']],
    [['A rule had three pieces, the new version has two. The program only uses INSERT … ON CONFLICT DO UPDATE. What remains?', 'Một quy định có ba mẩu, bản mới còn hai. Chương trình chỉ dùng INSERT … ON CONFLICT DO UPDATE. Còn sót gì?'], [['The third piece of the old version', 'Mẩu thứ ba của bản cũ'], ['Two copies of the first new piece', 'Hai bản sao của mẩu mới thứ nhất'], ['Nothing, the third one is overwritten', 'Không gì cả, mẩu thứ ba bị ghi đè'], ['An empty row in place of the third piece', 'Một dòng trống thay cho mẩu thứ ba']], ['An upsert never deletes. The old piece can still be found.', 'Upsert không bao giờ xoá. Mẩu cũ vẫn bị tìm ra.']],
    [['200 customers with 500 pieces each. What helps the search for one customer most?', '200 khách, mỗi khách 500 mẩu. Cái gì giúp việc tìm cho một khách nhiều nhất?'], [['An ordinary index on customer', 'Index thường trên customer'], ['A larger value for hnsw.ef_search', 'Giá trị lớn hơn cho hnsw.ef_search'], ['A vector with twice as many numbers', 'Vector có số chiều gấp đôi'], ['LIMIT 1000 and then sieving in Python', 'LIMIT 1000 rồi lọc bằng Python']], ['Then only 500 distances are calculated, exactly and without loss.', 'Khi đó chỉ phải tính 500 khoảng cách, chính xác và không mất gì.']],
    [['The vectors of a rule are calculated before the transaction begins. Why?', 'Vector của một quy định được tính trước khi giao dịch bắt đầu. Vì sao?'], [['So that the transaction stays short', 'Để giao dịch ngắn'], ['Inside it no Python code may run', 'Trong giao dịch không được chạy mã Python'], ['Otherwise the vectors would be rounded', 'Nếu không thì vector bị làm tròn'], ['Because a transaction can hold only one row', 'Vì một giao dịch chỉ chứa được một dòng']], ['And if the model fails, nothing has been touched yet.', 'Và nếu mô hình hỏng thì chưa có gì bị đụng tới.']],
  ],
});

export default [B1, B2, B3, B4, B5, B6];
