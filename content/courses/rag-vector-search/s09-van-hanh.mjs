/** Chương 9: giữ cho nó sống. Đo thật trên PostgreSQL 18.4; nhật ký 28 ngày trong 9.3 và 9.5 là số bịa, bài ghi rõ. */
import { bai, h, p, ul, ol, bang, bay, kexau, o, dong, hinh, ma, chay, giai, lay, quiz } from './_chung.mjs';
import MA from './_ma.mjs';

const KHO = ['data.py', 'embed.py', 'measure.py', 'vector_cache.py', 'cutting.py', 'structure.py', 'read_pdf.py', 'ingest.py', 'db.py', 'tables.sql', 'words.sql', 'sync.py', 'room.py'];
const TRO = [...KHO, 'nearest.py', 'fulltext.py', 'hybrid.py', 'restore.py', 'find.py', 'candidates.py', 'ask.py', 'judge.py', 'retrieve.py', 'sources.py', 'answer.py', 'check.py', 'assistant.py'];

const B1 = bai({
  so: '9.1', slug: 'rag-9-1-incremental-index', ten: ['Incremental indexing on document changes', 'Đánh index tăng dần khi tài liệu thay đổi'],
  h2: ['Minutes instead of a night, and a new model without a bad day', 'Vài phút thay vì một đêm, và đổi mô hình không phải chịu ngày nào dở'],
  moTa: 'Chỉ nạp lại tệp vừa đổi: hàng đợi nằm ngay trong PostgreSQL, SKIP LOCKED, lưu năm lần vẫn là một việc, hỏng thì thử lại muộn dần; việc nào vẫn để cho ca đêm; đổi mô hình embedding: đo thật kho lẫn hai mô hình hỏng tới đâu, và cách đổi bằng cột thứ hai: điền, lần lưu nào cũng ghi cả hai cột, kiểm không còn ô trống, rồi tráo một lần.',
  lead: ['At ten in the morning human resources correct a wrong number in the handbook. `sync.py` runs at half past two at night. For sixteen hours the assistant quotes the wrong number, with source and highlighted words.', 'Mười giờ sáng, phòng nhân sự sửa một con số sai trong sổ tay. `sync.py` chạy lúc hai rưỡi đêm. Suốt mười sáu tiếng, trợ lý trích con số sai, có nguồn, có tô sáng hẳn hoi.'],
  khoi: [
    h('1. A list of work inside PostgreSQL', '1. Danh sách việc nằm ngay trong PostgreSQL'),
    p('Whoever saves a file writes a line into the table `jobs`. A worker takes one line, reads this one file, and removes the line. For a few hundred changes a day PostgreSQL is enough as a queue; when you need more, and why jobs may run twice, is the subject of [Background Jobs](/courses/background-jobs).', 'Ai lưu một tệp thì ghi một dòng vào bảng `jobs`. Một người thợ lấy một dòng, đọc đúng tệp đó, rồi xoá dòng. Mỗi ngày vài trăm thay đổi thì PostgreSQL làm hàng đợi là đủ; khi nào cần hơn, và vì sao một việc có thể chạy hai lần, là chuyện của khoá [Background Jobs](/courses/background-jobs).'),
    dong([['1', '1'], ['Somebody saves', 'Có người lưu tệp'], ['`want`: one line for each file', '`want`: mỗi tệp một dòng']], [['2', '2'], ['A worker takes it', 'Một người thợ nhận'], ['`work`: reads this one file', '`work`: đọc đúng tệp đó']], [['3', '3'], ['Worked?', 'Được không?'], ['yes: rules changed, line gone; no: old rules stay, later again', 'được: quy định đổi, xoá dòng; hỏng: quy định cũ còn nguyên, để sau']], [['4', '4'], ['At night', 'Ban đêm'], ['`sync.py` compares everything', '`sync.py` so lại tất cả']]),
    ma('sql', MA['jobs.sql'].ma, 'jobs.sql'),
    ma('python', MA['jobs.py'].ma, 'jobs.py'),
    ul(['**`origin` is the primary key**: somebody saves the file five times in a minute, and it is still one job.', '**`origin` là khoá chính**: có người lưu tệp năm lần trong một phút thì vẫn là một việc.'],
      ['**`FOR UPDATE SKIP LOCKED`**: two workers never take the same line; the second one goes on to the next.', '**`FOR UPDATE SKIP LOCKED`**: hai người thợ không bao giờ lấy cùng một dòng; người thứ hai bước sang dòng kế.'],
      ['**Saved again while the worker is reading?** `want` waits for the lock, and then writes a new line. Nothing gets lost.', '**Đang đọc thì tệp lại được lưu?** `want` chờ khoá được nhả rồi ghi một dòng mới. Không mất gì.'],
      ['**Failed: later, and always later.** After 1, 2, 4, 8 minutes, then no more; Lesson 9.5 tells a person.', '**Hỏng thì để sau, và mỗi lần một muộn hơn.** Sau 1, 2, 4, 8 phút, rồi thôi; Bài 9.5 sẽ báo cho người.'],
      ['**Rules missing in the file? Then nothing is deleted.** Somebody may have opened a file of which only a part has arrived. And one cut no check can see: the last rule, broken off in the middle of a sentence. So whoever writes a file writes it under another name, renames it when it is complete, and only then calls `want`.', '**Tệp thiếu quy định? Vậy thì không xoá gì.** Có khi tệp mới chép tới một phần. Và có một kiểu đứt mà không phép kiểm nào thấy: quy định cuối cùng bị cụt giữa câu. Vì vậy ai ghi tệp thì ghi dưới tên khác, đủ rồi mới đổi tên, và lúc đó mới gọi `want`.']),
    p('In operation a small program calls `work` again and again, and sleeps for five seconds whenever it gives back nothing. Here is one day at Sao Mai:', 'Lúc chạy thật, một chương trình nhỏ gọi `work` liên tục, và ngủ năm giây mỗi khi hàm trả về rỗng. Đây là một ngày ở Sao Mai:'),
    chay({ id: '9-1-ngay', pg: true, co: [...KHO, 'jobs.sql', 'jobs.py'], tep: { 'a_day.py': `
import shutil
from pathlib import Path
from tempfile import mkdtemp

from ingest import one_file
from jobs import want, work
from room import enter
from sync import everything, prepare, sync

folder = Path(mkdtemp()) / "handbook"
shutil.copytree("data/handbook", folder)


def edit(name: str, old: str, new: str) -> None:
    text = (folder / name).read_text("utf-8")
    assert old in text
    (folder / name).write_text(text.replace(old, new, 1), "utf-8")


def read(origin: str):
    return one_file(folder / origin.removeprefix("handbook/"))


with enter() as db:
    db.execute("DROP TABLE IF EXISTS pieces, passages, jobs")
    store = prepare(db)
    sync(db, everything(folder), store)
    db.execute(Path("jobs.sql").read_text("utf-8").encode())

    edit("so-tay-nhan-vien-2026.md", "nghỉ 5 ngày", "nghỉ 6 ngày")
    for _ in range(5):
        want(db, "handbook/so-tay-nhan-vien-2026.md")
    edit("cong-tac-phi.md", "tu_ngay: 2025-07-01", "tu_ngay:")
    want(db, "handbook/cong-tac-phi.md")
    text = (folder / "tien-thu-ho.md").read_text("utf-8")
    (folder / "tien-thu-ho.md").write_text(text[: text.index("## 2")], "utf-8")
    want(db, "handbook/tien-thu-ho.md")

    print(*db.execute("SELECT count(*) FROM jobs").fetchone(), "jobs")
    while result := work(db, read, store):
        print("  ", result)
    left = db.execute("SELECT origin FROM jobs ORDER BY 1").fetchall()
    print("left:", *(origin for (origin,) in left))
    print(*db.execute("SELECT count(*) FROM passages").fetchone(), "rules")
` }, lenh: 'uv run a_day.py' }),
    p('Three jobs from seven savings. The right file was brought in; the one without a date and the one of which only the beginning had arrived stay in the list, and their old rules stay in the collection.', 'Bảy lần lưu, ba việc. Tệp đúng đã vào; tệp thiếu ngày và tệp mới tới được phần đầu ở lại danh sách, còn quy định cũ của chúng vẫn nằm trong kho.'),
    p('The night run does not become superfluous. It compares **everything**, finds what no message has announced, and it alone may delete: whole files, with the limit of Lesson 4.3, and single rules only when a person has said yes (Lesson 9.5). Quick by day, thorough at night.', 'Lượt chạy đêm không vì thế mà thừa. Nó so **tất cả**, tìm ra những gì không ai báo, và chỉ nó mới được xoá: cả tệp thì có chốt chặn của Bài 4.3, còn từng quy định lẻ thì chỉ khi có người đồng ý (Bài 9.5). Ban ngày nhanh, ban đêm kỹ.'),
    h('2. A new embedding model', '2. Mô hình embedding mới'),
    p('Every few months a better model appears. The vectors of two models have the same length and nothing else in common (Lesson 1.1). What happens if the change runs through the table row by row, while people are asking? We mix on purpose: 28 normal questions, only vectors, best five:', 'Cứ vài tháng lại có mô hình tốt hơn. Vector của hai mô hình dài bằng nhau, và ngoài ra không có gì chung (Bài 1.1). Nếu việc đổi chạy dần từng dòng trong bảng, trong lúc mọi người vẫn hỏi, thì sao? Ta cố ý trộn: 28 câu thường, chỉ dùng vector, năm hạng đầu:'),
    chay({ id: '9-1-tron', pg: true, co: [...KHO, 'nearest.py'], tep: { 'mixed.py': `
import random
from datetime import date

from cutting import model
from data import questions
from embed import Embedder
from measure import first_hit
from nearest import nearest
from room import enter
from sync import everything, prepare, sync

old = model()
new = Embedder("model/paraphrase", "", "", limit=128)
SET = "UPDATE pieces SET next = %s WHERE passage_id = %s AND part = %s"
MOVE = "UPDATE pieces SET embedding = next WHERE passage_id = %s AND part = %s"

with enter() as db:
    db.execute("DROP TABLE IF EXISTS pieces, passages, jobs")
    sync(db, everything(), prepare(db))
    # ⟦the new vectors wait in a column of their own, nobody uses them yet|||vector mới đợi ở một cột riêng, chưa ai dùng⟧
    db.execute("ALTER TABLE pieces ADD COLUMN next vector(384)")
    query = "SELECT passage_id, part, text FROM pieces ORDER BY 1, 2"
    rows = db.execute(query).fetchall()
    vectors = new.passages([text for *_, text in rows])
    db.cursor().executemany(SET, [(v, *row[:2]) for v, row in zip(vectors, rows)])

    def hits(asker: Embedder) -> int:
        places = [first_hit(nearest(db, asker.questions([q.text])[0],
                                    date.fromisoformat(q.as_of), q.role), q)
                  for q in questions("normal")]
        return sum(place is not None for place in places)

    random.Random(1).shuffle(rows)
    done = 0
    print("new vectors   asked with the old model   with the new one")
    for share in (0, 0.1, 0.5, 0.9, 1):
        end = round(share * len(rows))
        db.cursor().executemany(MOVE, [row[:2] for row in rows[done:end]])
        done = end
        print(f"{share:>11.0%}{hits(old):>20} of 28{hits(new):>15} of 28")
` }, lenh: 'uv run mixed.py' }),
    p('In the middle **both** fail: 11 and 16. No error message, every query gives five rows. And look at the two corners: the new model reaches 21, the old one 25. The change would not even have been worth it, and one only sees that when it is finished.', 'Ở giữa chừng, **cả hai** đều hỏng: 11 và 16. Không báo lỗi nào, truy vấn nào cũng ra đủ năm dòng. Và nhìn hai góc: mô hình mới đạt 21, mô hình cũ 25. Đổi như vậy còn chẳng đáng, mà làm xong mới thấy.'),
    hinh(`
 1. today                embedding  (old)  ◀── all questions

 2. fill and measure     embedding  (old)  ◀── all questions
                         next       (new)  ◀── only your question list

 3. exchange once        embedding  (new)  ◀── all questions
                         previous   (old)      way back, for one week
`, `
 1. hôm nay              embedding  (cũ)   ◀── mọi câu hỏi

 2. điền và đo           embedding  (cũ)   ◀── mọi câu hỏi
                         next       (mới)  ◀── chỉ bộ câu hỏi mẫu của bạn

 3. tráo một lần         embedding  (mới)  ◀── mọi câu hỏi
                         previous   (cũ)       đường lùi, giữ một tuần
`),
    ma('python', MA['change_model.py'].ma, 'change_model.py'),
    ol(['**Fill** the column `next` in the background. Nobody notices anything.', '**Điền** cột `next` ở phía sau. Không ai nhận ra gì.'],
      ['**Write both, always.** `sync.py` and the workers know only `embedding`. So `fill` runs after every save as well, as long as there are two columns. Forget this, and exactly the rules that were just changed silently vanish from the search.', '**Luôn ghi cả hai.** `sync.py` và những người thợ chỉ biết `embedding`. Vì vậy trong suốt thời gian có hai cột, lần lưu nào xong cũng phải chạy `fill`. Quên điều này thì đúng những quy định vừa sửa sẽ lặng lẽ biến mất khỏi khâu tìm.'],
      ['**Measure** with your question list against `next`. Worse? Drop the column, done.', '**Đo** bằng bộ câu hỏi trên `next`. Kém hơn? Bỏ cột đó, xong.'],
      ['**Exchange** in one transaction. `SET NOT NULL` is the check: one empty place, and nothing happens. The name of the model hangs on the column as a comment and moves with it, so the program can ask `asks_with` which model to use.', '**Tráo** trong một giao dịch. `SET NOT NULL` chính là phép kiểm: còn một ô trống thì không có gì xảy ra. Tên mô hình gắn vào cột như một lời ghi chú và đi theo cột, nên chương trình hỏi `asks_with` là biết phải dùng mô hình nào.'],
      ['**Change the writers at the same moment.** `RECIPE` and `model()` in `cutting.py` have to follow, and the workers have to be started anew. `work` begins with `check_model` for this reason, and so does the night run of Lesson 9.5: an old program is refused, instead of quietly mixing old vectors into the new column. The first night then calculates everything anew; after it run `fill` for `previous`.', '**Đổi bên ghi cùng lúc đó.** `RECIPE` và `model()` trong `cutting.py` phải đổi theo, và phải khởi động lại những người thợ. Vì vậy `work` mở đầu bằng `check_model`, ca đêm ở Bài 9.5 cũng vậy: chương trình cũ bị từ chối, thay vì lặng lẽ trộn vector cũ vào cột mới. Đêm đầu sẽ tính lại tất cả; sau đó chạy `fill` cho `previous`.'],
      ['**Keep** the old column for a week, and go on filling it. Otherwise the way back lacks every rule of that week.', '**Giữ** cột cũ một tuần, và vẫn điền tiếp cho nó. Không thì đường lùi thiếu mọi quy định của tuần đó.']),
    chay({ id: '9-1-trao', pg: true, co: [...KHO, 'nearest.py', 'jobs.sql', 'jobs.py', 'change_model.py'], tep: { 'new_model.py': `
from datetime import date
from pathlib import Path

from change_model import begin, exchange, fill
from cutting import RECIPE, model
from embed import Embedder
from ingest import one_file
from jobs import asks_with, want, work
from nearest import nearest
from room import enter
from sync import everything, prepare, sync
from vector_cache import Cache

HANDBOOK = "handbook/so-tay-nhan-vien-2026.md"
EMPTY = "SELECT count(*) FROM pieces WHERE {} IS NULL"
OLD, NEW = model(), Embedder("model/paraphrase", "", "", 128)
MODELS = {RECIPE: OLD, "paraphrase||128": NEW}


def save_the_handbook(db, store, words: str) -> None:
    def read(origin):
        file = Path("data") / origin
        copy = Path("changed.md")
        text = file.read_text("utf-8").replace("nghỉ 5 ngày", words)
        copy.write_text(text, "utf-8")
        return one_file(copy)

    want(db, HANDBOOK)
    print("saved:", work(db, read, store))


def place(db) -> int | None:
    vector = MODELS[asks_with(db)].questions(["Kết hôn được nghỉ mấy ngày?"])[0]
    found = nearest(db, vector, date(2026, 12, 23), "nhan-vien")
    ids = [row.id for row in found]
    return ids.index("ST26-3") + 1 if "ST26-3" in ids else None


with enter() as db:
    db.execute("DROP TABLE IF EXISTS pieces, passages, jobs")
    store = prepare(db)
    sync(db, everything(), store)
    db.execute(Path("jobs.sql").read_text("utf-8").encode())
    begin(db, *MODELS)
    print("filled:", fill(db, "next", NEW), "| asks with", asks_with(db), place(db))
    save_the_handbook(db, store, "nghỉ 6 ngày")
    print("empty in next:", *db.execute(EMPTY.format("next")).fetchone())
    late = exchange(db, NEW)
    print("exchanged,", late, "filled late | asks with", asks_with(db), place(db))
    try:
        save_the_handbook(db, store, "nghỉ 7 ngày")
    except ValueError as e:
        print("old worker:", e)
    store = Cache("index/cache.db", asks_with(db), NEW.passages)
    save_the_handbook(db, store, "nghỉ 7 ngày")
    print("way back, filled:", fill(db, "previous", OLD), "| place", place(db))
` }, lenh: 'uv run new_model.py' }),
    p('“Empty in next: 1” is the rule about weddings, changed while we were filling. Without the second `fill` it would have been in no result after the exchange, and the last line shows the same for the way back. (That the new model finds fewer, 21 against 25, does not change: with these two you would stop after measuring.)', '“Empty in next: 1” chính là quy định về nghỉ cưới, bị sửa trong lúc ta đang điền. Không có lần `fill` thứ hai thì tráo xong nó không còn trong kết quả nào, và dòng cuối cho thấy đường lùi cũng vậy. (Mô hình mới vẫn tìm được ít hơn, 21 so với 25: với hai mô hình này thì đo xong là bạn dừng.)'),
    bay(['the cutter has changed as well', 'dao cắt cũng đã đổi'], 'Somebody sets the longest piece from 300 to 200, and only files that are saved from now on are cut in the new way. After half a year the collection is a mixture that nobody can explain. In our `fingerprint` the recipe is included (Lesson 4.3): when it changes, the next night run cuts everything anew. Test that before you need it.', 'Có người đổi độ dài mẩu từ 300 xuống 200, và chỉ những tệp lưu từ giờ trở đi mới được cắt kiểu mới. Nửa năm sau, kho là một mớ trộn không ai giải thích nổi. Trong `fingerprint` của ta có cả công thức (Bài 4.3): công thức đổi thì lượt chạy đêm kế tiếp cắt lại tất cả. Hãy thử điều đó trước khi cần tới.'),
    kexau('Now a change is live after seconds, a false one as well. Whoever gets hold of a password of human resources for ten minutes can let the assistant say something, and undo it before the night run sees it.\nDefence: speed needs a trace. Keep in the log which file was read when and by whom it was saved, and for rules about money let a second person release the change.', 'Giờ thay đổi có hiệu lực sau vài giây, thay đổi sai cũng vậy. Kẻ nắm được mật khẩu phòng nhân sự trong mười phút có thể cho trợ lý nói một điều gì đó, rồi xoá dấu trước khi lượt chạy đêm nhìn thấy.\nCách phòng: đã nhanh thì phải có dấu vết. Ghi vào nhật ký tệp nào được đọc lúc nào và ai đã lưu, còn quy định về tiền thì để người thứ hai duyệt.'),
  ],
  lab: { phut: 45, viec: [
    ['The queue in your head, without a database. Write the class `Queue` with a clock that you turn yourself: `want(name, now)`, `take(now)`: the name of the next job, or `None`; `done(name)`; `failed(name, now)`.', 'Cái hàng đợi trong đầu bạn, không cần cơ sở dữ liệu. Viết lớp `Queue` có đồng hồ do bạn tự vặn: `want(name, now)`, `take(now)`: tên việc kế tiếp hoặc `None`; `done(name)`; `failed(name, now)`.'],
    ['Rules: one job for each name; the one that has waited longest comes first; a job that somebody has taken is not given out again. After the 1st, 2nd, 3rd … failure it may be taken again after 1, 2, 4 … minutes; after 5 failures never.', 'Luật: mỗi tên một việc; việc đợi lâu nhất ra trước; việc đã có người lấy thì không phát ra nữa. Sau lần hỏng thứ 1, 2, 3 … thì sau 1, 2, 4 … phút mới được lấy lại; hỏng 5 lần thì thôi hẳn.'],
    ['`want` for a job that is just being worked on must not get lost: after `done` it is there again. A new `want` also forgives all failures.', '`want` cho việc đang có người làm thì không được mất: sau `done` nó lại có mặt. `want` mới cũng xoá hết các lần hỏng.'],
  ], dat: ['the class gives the output below.', 'lớp cho đúng kết quả bên dưới.'],
  giai: [chay({ id: '9-1-lab', tep: { 'my_queue.py': `
from dataclasses import dataclass


@dataclass
class Job:
    wanted: float
    not_before: float
    tries: int = 0
    taken: bool = False
    again: float | None = None


class Queue:
    def __init__(self) -> None:
        self.jobs: dict[str, Job] = {}

    def want(self, name: str, now: float) -> None:
        job = self.jobs.get(name)
        if job and job.taken:
            job.again = now
        else:
            self.jobs[name] = Job(now, now)

    def take(self, now: float) -> str | None:
        free = [(job.wanted, name) for name, job in self.jobs.items()
                if not job.taken and job.tries < 5 and job.not_before <= now]
        if not free:
            return None
        name = min(free)[1]
        self.jobs[name].taken = True
        return name

    def done(self, name: str) -> None:
        again = self.jobs.pop(name).again
        if again is not None:
            self.want(name, again)

    def failed(self, name: str, now: float) -> None:
        job = self.jobs[name]
        if job.again is not None:
            self.jobs[name] = Job(job.again, job.again)
            return
        job.not_before = now + 2**job.tries
        job.tries, job.taken = job.tries + 1, False


#---
q = Queue()
for name, now in (("b", 0), ("a", 1), ("b", 2)):
    q.want(name, now)
print(q.take(3), q.take(3), q.take(3))
q.want("a", 4)
q.done("a"), q.done("b")
print(q.take(5), q.take(5))
moments, now = [], 5
while now < 60:
    if q.take(now) or now == 5:
        moments.append(now)
        q.failed("a", now)
    now += 1
print(moments)
q.want("a", 60)
print(q.take(60))
` }, lenh: 'python3 my_queue.py' })] },
  tu: [['queue', 'A list of work that others take from.', 'Danh sách việc để người khác tới lấy.', 'hàng đợi'], ['SKIP LOCKED', 'Pass over rows that somebody else is working on.', 'Bỏ qua dòng mà người khác đang làm.'], ['blue-green', 'The new version stands ready beside the old one; then one exchange.', 'Bản mới dựng sẵn cạnh bản cũ, rồi tráo một lần.', 'dựng song song rồi tráo']],
  chot: [['By day read only what has changed, at night compare everything.', 'Ban ngày chỉ đọc cái vừa đổi, ban đêm so lại tất cả.'], ['Never mix the vectors of two models in one column.', 'Không bao giờ trộn vector của hai mô hình trong một cột.'], ['Fill beside it, measure, exchange once, keep the way back.', 'Điền bên cạnh, đo, tráo một lần, giữ đường lùi.']],
  lien: [[['Background Jobs', 'Background Jobs'], ['Queues, retries, jobs that run twice, outbox.', 'Hàng đợi, thử lại, việc chạy hai lần, outbox.'], '/courses/background-jobs']],
});

const B2 = bai({
  so: '9.2', slug: 'rag-9-2-xoa-du-lieu', ten: ['Deleting and expiring stale content', 'Xoá và loại bỏ nội dung đã cũ'],
  h2: ['Gone from the search is not yet gone', 'Tìm không ra chưa phải là đã mất'],
  moTa: 'Hết hiệu lực và bị xoá là hai chuyện: quy định cũ phải ở lại, quy định sắp hết mà chưa có bản thay thì phải báo; xoá thật một người khỏi hệ thống: lần theo một cái tên qua bảng, tệp, câu trả lời ghi sẵn; sau DELETE, và cả sau VACUUM thường, chữ vẫn có thể còn trong tệp và trong chỉ mục trên đĩa; danh sách mười chỗ phải tìm.',
  lead: ['A driver leaves the company and demands that his name disappears from the system. You delete the file with the disciplinary cases, start `sync.py`, ask the assistant: nothing. Done? We follow his name.', 'Một tài xế nghỉ việc và yêu cầu xoá tên mình khỏi hệ thống. Bạn xoá tệp hồ sơ kỷ luật, chạy `sync.py`, hỏi trợ lý: không có gì. Xong chưa? Ta lần theo cái tên đó.'],
  khoi: [
    h('1. Expired is not deleted', '1. Hết hiệu lực không phải là bị xoá'),
    bang(['', ['Expired', 'Hết hiệu lực'], ['To be deleted', 'Phải xoá']],
      [['example', 'ví dụ'], ['the handbook of 2024', 'sổ tay 2024'], ['the name of somebody who has a right to it', 'tên của người có quyền đòi xoá']],
      [['what we do', 'ta làm gì'], ['`valid_to`; the sieve of the date does the rest', '`valid_to`; cái sàng về ngày lo phần còn lại'], ['remove it from **everywhere**', 'gỡ khỏi **mọi nơi**']],
      [['why', 'vì sao'], ['“How many days did I have in 2025?” is a question that people ask, sometimes in court', '“Năm 2025 tôi được bao nhiêu ngày?” là câu người ta có hỏi, đôi khi trước toà'], ['the law, or a promise', 'vì luật, hoặc vì đã hứa']]),
    p('The danger with expired rules is not that they stay. It is the day after: the old one has ended and nobody has written the new one. From this day on the assistant says honestly “not in the documents”, about vacation. So look ahead:', 'Mối nguy của quy định hết hạn không phải là nó còn nằm lại. Mà là ngày hôm sau: bản cũ đã hết, bản mới chưa ai viết. Từ hôm đó trợ lý thật thà nói “không có trong tài liệu”, về chuyện nghỉ phép. Vì vậy hãy nhìn trước:'),
    ma('python', MA['ending.py'].ma, 'ending.py'),
    p('A successor is a rule of the same kind of document (the letters at the beginning of the id) with the same title, valid from the next day. That is a guess: if somebody renames the chapter, you get a false alarm, and that is the harmless direction.', 'Bản thay là quy định thuộc cùng loại tài liệu (các chữ cái đầu của mã), cùng tiêu đề, có hiệu lực từ ngay hôm sau. Đây chỉ là phỏng đoán: ai đó đổi tên mục thì bạn nhận một báo động nhầm, và nhầm theo chiều đó thì vô hại.'),
    chay({ id: '9-2-het', pg: true, co: [...KHO, 'ending.py'], tep: { 'look_ahead.py': `
from datetime import date

from ending import ending
from room import enter
from sync import everything, prepare, sync

with enter() as db:
    db.execute("DROP TABLE IF EXISTS pieces, passages, jobs")
    sync(db, everything(), prepare(db))
    # ⟦what if somebody had forgotten the new page about remote work?|||nếu có người quên trang mới về làm việc từ xa thì sao?⟧
    db.execute("DELETE FROM passages WHERE id = 'ST26-6'")
    for today in (date(2025, 12, 10), date(2026, 6, 10), date(2026, 12, 23)):
        rows = ending(db, today)
        print(f"on {today}: {len(rows)} rules end within 30 days")
        for id, title, last, follower in rows:
            if follower is None:
                print(f"   NOTHING follows {id} after {last}: {title}")
` }, lenh: 'uv run look_ahead.py' }),
    h('2. Follow a name', '2. Lần theo một cái tên'),
    p('The name of our (invented) driver stands in one file. We load everything, delete his file, bring the collection up to date, and then search for the name in every table and every file:', 'Tên anh tài xế (bịa) của ta nằm trong một tệp. Ta nạp mọi thứ, xoá tệp đó, cập nhật kho, rồi tìm cái tên trong mọi bảng và mọi tệp:'),
    chay({ id: '9-2-ten', pg: true, co: KHO, tep: { 'follow.py': `
import shutil
from pathlib import Path
from tempfile import mkdtemp

from psycopg import sql
from room import enter
from sync import everything, prepare, sync

NAME = "Trần Văn Khải"
COLUMNS = """
SELECT table_name, column_name FROM information_schema.columns
WHERE table_schema = 'public' AND data_type IN ('text', 'jsonb', 'ARRAY')
"""
# ⟦the raw files of the table and of its indexes (only for the administrator)|||tệp thô của bảng và của các chỉ mục (chỉ quản trị viên xem được)⟧
RAW = """
SELECT relname FROM pg_class
WHERE (oid = 'pieces'::regclass
       OR oid IN (SELECT indexrelid FROM pg_index
                  WHERE indrelid = 'pieces'::regclass))
  AND (position(convert_to(%(word)s, 'UTF8') IN
                pg_read_binary_file(pg_relation_filepath(oid))) > 0
       OR position(convert_to(lower(%(word)s), 'UTF8') IN
                   pg_read_binary_file(pg_relation_filepath(oid))) > 0)
ORDER BY 1
"""


def in_tables(db) -> list[str]:
    result = []
    for table, column in db.execute(COLUMNS).fetchall():
        query = sql.SQL("SELECT count(*) FROM {} WHERE strpos({}::text, %s) > 0")
        query = query.format(sql.Identifier(table), sql.Identifier(column))
        if n := db.execute(query, [NAME]).fetchone()[0]:
            result.append(f"{table}.{column} ({n})")
    return result


def on_disk(db) -> str:
    db.execute("CHECKPOINT")
    rows = db.execute(RAW, {"word": NAME.split()[-1]}).fetchall()
    return ", ".join(name for (name,) in rows) or "nothing found"


folder = Path(mkdtemp()) / "handbook"
shutil.copytree("data/handbook", folder)
with enter() as db:
    db.execute("DROP TABLE IF EXISTS pieces, passages, jobs")
    store = prepare(db)
    sync(db, everything(folder), store)
    print("before:      ", *in_tables(db), "| on the disk:", on_disk(db))
    (folder / "ho-so-ky-luat-2026.md").unlink()
    sync(db, everything(folder), store, most_lost=0.1)
    still = on_disk(db)
    print("deleted:     ", *in_tables(db) or ["nothing"], "| on the disk:", still)
    for command in ("VACUUM", "VACUUM FULL"):
        db.execute(f"{command} pieces")
        print(f"{command + ':':<13}", "nothing | on the disk:", on_disk(db))
print("files:")
for file in sorted(Path("data").rglob("*")):
    if file.is_file() and NAME.encode() in file.read_bytes():
        print("  ", file)
` }, lenh: 'uv run follow.py' }),
    p('Three surprises. **On the disk** the name is still there after `DELETE`: PostgreSQL only marks the row as dead. A plain `VACUUM` marks the space as free; the words may still lie in the gap, and in the index. `VACUUM FULL` writes the table and its indexes anew; it locks the table, so run it at night. And our probe does not see compressed text, and most of our pieces are stored compressed: not found is **not yet proven**. **In the recorded answers** of the course it stands word by word, because the assistant had answered human resources. And in the **question list**, as the expected answer. (The handbook file and `passages.jsonl` appear because we worked on a copy of the folder.)', 'Ba điều bất ngờ. **Trên đĩa**, cái tên vẫn còn sau `DELETE`: PostgreSQL chỉ đánh dấu dòng đã chết. `VACUUM` thường chỉ đánh dấu chỗ đó dùng lại được; chữ có thể còn nằm trong khoảng trống, và trong chỉ mục. `VACUUM FULL` viết lại cả bảng lẫn chỉ mục; nó khoá bảng, nên chạy ban đêm. Phép dò của ta cũng không thấy chữ đã bị nén, mà phần lớn mẩu của ta được lưu dạng nén: không tìm thấy **chưa phải là đã chứng minh**. **Trong các câu trả lời ghi sẵn** của khoá, nó nằm nguyên văn, vì trợ lý từng trả lời phòng nhân sự. Và trong **bộ câu hỏi**, ở phần đáp án. (Tệp sổ tay và `passages.jsonl` có mặt vì ta làm trên một bản chép của thư mục.)'),
    h('3. The list of places', '3. Danh sách các chỗ phải tìm'),
    ol(['the document, and its older versions in git', 'tài liệu, và các bản cũ của nó trong git'], ['the table, its search column and its vectors (a vector is calculated from the text: it goes, too)', 'bảng, cột tìm kiếm và vector (vector tính từ chữ: cũng phải xoá)'], ['dead rows, free space and indexes, until the table is written anew (`VACUUM FULL`)', 'dòng chết, chỗ trống và chỉ mục, tới khi bảng được viết lại (`VACUUM FULL`)'], ['the cache of vectors (`index/cache.db`)', 'bộ nhớ đệm vector (`index/cache.db`)'], ['the cache of answers (Lesson 9.4), recorded answers', 'bộ nhớ đệm câu trả lời (Bài 9.4), câu trả lời ghi sẵn'], ['logs and error messages', 'nhật ký và lời báo lỗi'], ['question lists and test data', 'bộ câu hỏi và dữ liệu thử'], ['backups, and the write-ahead log of PostgreSQL: they do not forget what you delete. They expire by date; say honestly when, and after restoring one, delete again', 'bản sao lưu, và nhật ký ghi trước (WAL) của PostgreSQL: chúng không quên theo bạn. Chúng hết hạn theo ngày; hãy nói thật là ngày nào, và mỗi lần khôi phục thì phải xoá lại'], ['the provider of the model: how long does he keep requests?', 'nhà cung cấp mô hình: họ giữ yêu cầu bao lâu?'], ['copies on laptops', 'bản chép trên laptop']),
    p('Write this list for **your** system while it is still small, and put a program like `follow.py` beside it. When somebody asks, there is a deadline, and nobody finds ten places in a hurry. (Chapter 11 has more on personal data.)', 'Hãy viết danh sách này cho hệ thống **của bạn** khi nó còn nhỏ, và đặt cạnh nó một chương trình như `follow.py`. Khi có người yêu cầu thì sẽ có thời hạn, và không ai tìm kịp mười chỗ trong lúc vội. (Chương 11 nói thêm về dữ liệu cá nhân.)'),
    bay(['orphans', 'mẩu mồ côi'], 'In systems with a separate vector database the text is deleted in one place, and its vector stays in the other. The search finds it, the text behind it is missing, and somewhere an empty source appears. With us this cannot happen: `REFERENCES … ON DELETE CASCADE` (Lesson 4.1). If you have two stores, count both every night and compare.', 'Ở các hệ dùng cơ sở dữ liệu vector riêng, chữ bị xoá ở chỗ này mà vector còn ở chỗ kia. Tìm vẫn ra nó, chữ phía sau thì không có, và đâu đó hiện một nguồn trống. Ở chỗ ta thì không thể: `REFERENCES … ON DELETE CASCADE` (Bài 4.1). Nếu bạn có hai kho, hãy đếm cả hai mỗi đêm rồi so.'),
    kexau('“Please delete everything about Trần Văn Khải”, writes somebody from a private address. If you obey, the only trace of the missing 2.3 million may be gone.\nDefence: whoever demands a deletion proves who he is; the request goes to human resources, not to the programmer; and the log keeps **that** something was deleted, when and by whose decision, without the content.', '“Đề nghị xoá mọi thứ về Trần Văn Khải”, ai đó viết từ một địa chỉ riêng. Làm theo thì có khi mất luôn dấu vết duy nhất của 2,3 triệu bị thiếu.\nCách phòng: ai đòi xoá thì phải chứng minh mình là ai; yêu cầu đi tới phòng nhân sự, không tới lập trình viên; và nhật ký giữ lại **việc** đã xoá, lúc nào, ai quyết định, không giữ nội dung.'),
  ],
  lab: { phut: 40, viec: [
    ['Write `problems(versions, start, end)`: `versions` is a list of `(first, last)`, `last` may be `None` (open). Days are `date`. Result: a list of `("gap", from, to)` and `("double", from, to)` between `start` and `end`, both included, in order.', 'Viết `problems(versions, start, end)`: `versions` là danh sách `(ngày đầu, ngày cuối)`, ngày cuối có thể là `None` (chưa hết hạn). Ngày là `date`. Kết quả: danh sách `("gap", từ, tới)` và `("double", từ, tới)` trong khoảng `start` tới `end`, tính cả hai đầu, theo thứ tự.'],
    ['A gap: no version is in force. Double: more than one is.', 'Gap: không có bản nào hiệu lực. Double: có hơn một bản cùng hiệu lực.'],
    ['Do not walk through every single day: only the days on which something begins or ends matter.', 'Đừng đi qua từng ngày một: chỉ những ngày có gì đó bắt đầu hay kết thúc mới quan trọng.'],
  ], dat: ['the function gives the output below.', 'hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '9-2-lab', tep: { 'versions.py': `
from datetime import date, timedelta

type Version = tuple[date, date | None]
DAY = timedelta(days=1)


def problems(versions: list[Version], start: date, end: date) -> list[tuple]:
    borders = {start, end + DAY}
    for first, last in versions:
        borders |= {first} | ({last + DAY} if last else set())
    days = sorted(d for d in borders if start <= d <= end + DAY)
    result: list[tuple] = []
    for day, following in zip(days, days[1:]):
        valid = sum(first <= day and (last is None or day <= last)
                    for first, last in versions)
        name = {0: "gap", 1: ""}.get(valid, "double")
        if not name:
            continue
        if result and result[-1][0] == name and result[-1][2] + DAY == day:
            result[-1] = (name, result[-1][1], following - DAY)
        else:
            result.append((name, day, following - DAY))
    return result


#---
def show(*versions):
    dates = [tuple(d and date.fromisoformat(d) for d in v) for v in versions]
    found = problems(dates, date(2026, 1, 1), date(2026, 12, 31))
    print([f"{name} {a:%d/%m}-{b:%d/%m}" for name, a, b in found])


show(("2024-01-01", None))
show(("2024-01-01", "2026-06-30"), ("2026-07-01", None))
show(("2024-01-01", "2026-06-30"), ("2026-08-15", None))
show(("2024-01-01", "2026-07-10"), ("2026-07-01", "2026-11-30"))
show(("2026-01-01", None), ("2026-02-01", None), ("2026-02-10", "2026-03-01"))
show()
` }, lenh: 'python3 versions.py' })] },
  tu: [['VACUUM', 'Makes the space of dead rows usable again; `FULL` writes the table anew.', 'Cho dùng lại chỗ của dòng chết; `FULL` thì viết lại cả bảng.', 'dọn dòng chết'], ['orphan', 'A vector whose text no longer exists.', 'Vector mà chữ của nó không còn.', 'mồ côi'], ['retention', 'How long something is kept before it is deleted.', 'Giữ một thứ bao lâu trước khi xoá.', 'thời hạn lưu giữ']],
  chot: [['Expired rules stay, with their last day. Look ahead for rules without a successor.', 'Quy định hết hạn thì ở lại, kèm ngày cuối. Nhìn trước xem quy định nào chưa có bản thay.'], ['Deleting means: everywhere, and you can prove it.', 'Xoá nghĩa là ở mọi nơi, và chứng minh được.'], ['After `DELETE` and `VACUUM` the words may still be on the disk; `VACUUM FULL` writes the table anew.', 'Sau `DELETE` và `VACUUM`, chữ vẫn có thể còn trên đĩa; `VACUUM FULL` mới viết lại bảng.']],
  lien: [[['PostgreSQL 14.3: VACUUM', 'PostgreSQL 14.3: VACUUM'], ['Why dead rows exist at all.', 'Vì sao lại có dòng chết.'], '/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat']],
});

const B3 = bai({
  so: '9.3', slug: 'rag-9-3-giam-sat', ten: ['Monitoring retrieval quality in production', 'Giám sát chất lượng tìm kiếm ở production'],
  h2: ['Nobody calls you when it slowly becomes worse', 'Nó dở dần thì chẳng ai gọi cho bạn'],
  moTa: 'Ghi gì cho mỗi câu hỏi mà không ghi lại ai hỏi gì: kết cục, quy định đã trích, số câu bị bỏ, thời gian từng bước; bốn tín hiệu đáng nhìn; hôm qua 7 trên 40 câu im lặng, có bất thường không: tính bằng xác suất thay vì đoán; quy định được trích lần đầu; phản hồi của người dùng nói được gì và không nói được gì.',
  lead: ['On Tuesday a new scanner delivers PDF files without text, and a third of the rules slowly disappears. No error, no red light. The assistant says “not in the documents” a little more often. After three weeks somebody mentions it in the canteen.', 'Thứ Ba, chiếc máy quét mới xuất ra các tệp PDF không có chữ, và một phần ba quy định dần biến mất. Không lỗi, không đèn đỏ. Trợ lý chỉ nói “không có trong tài liệu” nhiều hơn chút. Ba tuần sau có người nhắc tới ở căng tin.'],
  khoi: [
    h('1. What to write down', '1. Ghi lại những gì'),
    ma('sql', MA['watch.sql'].ma, 'watch.sql'),
    ma('python', MA['watch.py'].ma, 'watch.py'),
    p('One line for each question, and in it **neither the question nor the name**. “Đang mang bầu thì có bị cho nghỉ việc không?” is nobody’s business. You lose something by this: you do not see which words people use (Lesson 8.4 needs them). So **ask**: a button “This did not help me, my question may be read” is worth more than ten thousand questions collected in secret. The time is cut to the hour for the same reason: “the rule about pregnancy, at 10:32” laid beside the log of the web server is a name.', 'Mỗi câu hỏi một dòng, và trong đó **không có câu hỏi, cũng không có tên**. “Đang mang bầu thì có bị cho nghỉ việc không?” không phải chuyện của ai cả. Làm vậy thì bạn mất một thứ: không thấy người ta dùng từ gì (Bài 8.4 cần). Vì vậy hãy **xin phép**: một nút “Câu trả lời này chưa giúp được tôi, câu hỏi của tôi được phép đọc” đáng giá hơn mười nghìn câu hỏi thu lén. Giờ cũng chỉ ghi tới giờ chẵn vì lý do đó: “quy định về thai sản, lúc 10:32” đặt cạnh nhật ký máy chủ web là ra một cái tên.'),
    h('2. Four signals', '2. Bốn tín hiệu'),
    bang([['Signal', 'Tín hiệu'], ['Rises when', 'Tăng khi']],
      [['share of `silent`', 'tỉ lệ `silent`'], ['documents are missing, a new subject comes up, the sieve is too tight', 'thiếu tài liệu, có chủ đề mới, cái sàng quá chặt']],
      [['share of `broken`; and the fallback of Lesson 6.4, which has its own line in the log', 'tỉ lệ `broken`; và đường lùi của Bài 6.4, có dòng riêng trong nhật ký'], ['the provider, the key, the form of the answer', 'nhà cung cấp, khoá, khuôn câu trả lời']],
      [['`dropped` sentences', 'số câu bị `dropped`'], ['the model has been changed, or somebody has changed the prompt', 'mô hình bị đổi, hoặc có người sửa lời hỏi']],
      [['time of each step', 'thời gian từng bước'], ['the collection grows, the provider is overloaded', 'kho lớn lên, nhà cung cấp quá tải']]),
    chay({ id: '9-3-chay', pg: true, motLan: true, co: [...TRO, 'watch.sql', 'watch.py'], tep: { 'replay.py': `
from datetime import date
from pathlib import Path
from statistics import median

from data import questions
from room import enter
from sync import everything, prepare, sync
from watch import Watched

with enter() as db:
    db.execute("DROP TABLE IF EXISTS pieces, passages, jobs, asked")
    sync(db, everything(), prepare(db))
    db.execute(Path("watch.sql").read_text("utf-8").encode())
    assistant = Watched(db)
    for q in questions():
        assistant.reply(q.text, date.fromisoformat(q.as_of), q.role)

    query = "SELECT outcome, count(*) FROM asked GROUP BY 1 ORDER BY 1"
    print(dict(db.execute(query).fetchall()))
    (dropped,) = db.execute("SELECT sum(dropped) FROM asked").fetchone()
    print("sentences dropped:", dropped)
    times = [ms for (ms,) in db.execute("SELECT ms FROM asked")]
    for step in ("search", "judge", "answer"):
        values = [ms[step] for ms in times if step in ms]
        print(f"{step:<8}{median(values):6.1f} ms, asked {len(values)} times")
    query = """SELECT id, count(*) FROM asked, unnest(quoted) AS id
               GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT 3"""
    print("most quoted:", dict(db.execute(query).fetchall()))
` }, lenh: 'uv run replay.py 2>/dev/null', win: 'uv run replay.py' }),
    p('(Judge and answer take almost no time here, because they are recorded. With you these two lines will be the largest.)', '(Giám khảo và phần trả lời ở đây gần như không tốn thời gian, vì là câu ghi sẵn. Ở chỗ bạn, hai dòng đó sẽ lớn nhất.)'),
    h('3. Is that unusual?', '3. Như vậy có bất thường không?'),
    p('In the last four weeks 134 of 1,120 questions were met with silence, 12%. Yesterday it was 7 of 40, that is 17.5%. Alarm? Do not guess, calculate: if nothing has changed, how often do 7 or more of 40 happen by themselves?', 'Bốn tuần qua, 134 trên 1.120 câu bị im lặng, 12%. Hôm qua là 7 trên 40, tức 17,5%. Báo động không? Đừng đoán, hãy tính: nếu không có gì đổi, bao lâu thì tự nhiên có 7 câu trở lên trên 40?'),
    chay({ id: '9-3-la', co: [...TRO, 'watch.py'], tep: { 'unusual.py': `
from watch import chance

for silent in (5, 7, 9, 12, 15):
    p = chance(silent, 40, 134, 1120)
    print(f"{silent:>2} of 40: chance {p:6.2%}, once in {1 / p:>6,.0f} days",
          "-> ring the bell" if p < 0.001 else "")
` }, lenh: 'uv run unusual.py' }),
    p('7 of 40 happens about once in five days: nothing. 12 of 40 happens once in five hundred days: rare, but with several signals you meet it every few months, so it does not ring yet. If you ring at 5%, the bell rings on every twentieth normal day, for each signal, and after a month nobody hears it any more. We ring at **one in a thousand**.', '7 trên 40 thì cứ năm ngày gặp một lần: không có gì. 12 trên 40 thì năm trăm ngày mới gặp một lần: hiếm, nhưng có nhiều tín hiệu thì vài tháng cũng gặp, nên chưa rung chuông. Đặt chuông ở mức 5% thì cứ hai mươi ngày bình thường nó kêu một lần, cho mỗi tín hiệu, và sau một tháng chẳng ai nghe nữa. Ta đặt ở mức **một phần nghìn**.'),
    bay(['only thumbs up and down', 'chỉ có ngón cái lên và xuống'], 'One in fifty presses a button, mostly the angry ones, and “thumbs up” means “I like the answer”, not “it is right”. Whoever is told “3 days” for the death of his wife, and had asked about his mother-in-law, is content: the number even is right. Thumbs are good for finding questions for your list, bad as a measure.', 'Năm mươi người mới có một người bấm nút, phần lớn là người bực mình, và “ngón cái lên” nghĩa là “tôi thích câu này”, không phải “câu này đúng”. Người hỏi về mẹ vợ mà được trả lời “vợ mất, 3 ngày” vẫn hài lòng: con số còn đúng nữa là khác. Ngón cái hữu ích để tìm câu cho bộ câu hỏi, còn làm thước đo thì dở.'),
    kexau('Look at one more thing: which rule was quoted today **for the first time ever**? Usually it is a new document. Sometimes it is a file that somebody has slipped in, and it shows itself at the first question that it was written for.\nThe morning report of Lesson 9.5 lists these ids. It is two lines of SQL, and no question list can replace it.', 'Nhìn thêm một thứ: hôm nay có quy định nào được trích **lần đầu tiên từ trước tới nay**? Thường đó là tài liệu mới. Đôi khi là một tệp ai đó lén bỏ vào, và nó lộ diện ở đúng câu hỏi mà nó được viết ra để chờ.\nBản tin sáng ở Bài 9.5 liệt kê các mã này. Chỉ vài dòng SQL, mà không bộ câu hỏi nào thay được.'),
  ],
  lab: { phut: 40, viec: [
    ['Write `quantile(values, q)`: the smallest value that at least the share `q` of all values does not exceed. `quantile(times, 0.95)` is p95.', 'Viết `quantile(values, q)`: giá trị nhỏ nhất mà ít nhất tỉ lệ `q` của mọi giá trị không vượt quá. `quantile(times, 0.95)` chính là p95.'],
    ['Write `slowest_step(events)`: `events` is a list of dicts `{"search": ms, "judge": ms, …}`, a step may be missing. Result: `(step, p95)` of the step with the largest p95, on a tie the first by name.', 'Viết `slowest_step(events)`: `events` là danh sách dict `{"search": ms, "judge": ms, …}`, có thể thiếu bước. Kết quả: `(bước, p95)` của bước có p95 lớn nhất, bằng nhau thì lấy tên đứng trước theo bảng chữ cái.'],
    ['Write `days_to_ring(shares, usual, limit)`: the numbers of the days (from 1) on which a share is above `limit` times the `usual` one **for the second day in a row**. One bad day does not ring.', 'Viết `days_to_ring(shares, usual, limit)`: số thứ tự những ngày (từ 1) mà tỉ lệ vượt `limit` lần mức `usual` **ngày thứ hai liên tiếp**. Một ngày xấu lẻ loi thì không kêu.'],
  ], dat: ['the functions give the output below.', 'các hàm ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '9-3-lab', tep: { 'signals.py': `
from itertools import pairwise
from math import ceil


def quantile(values: list[float], q: float) -> float:
    ordered = sorted(values)
    return ordered[max(ceil(q * len(ordered)), 1) - 1]


def slowest_step(events: list[dict[str, float]]) -> tuple[str, float]:
    steps = sorted({step for event in events for step in event})
    p95 = {s: quantile([e[s] for e in events if s in e], 0.95) for s in steps}
    return max(p95.items(), key=lambda x: x[1])


def days_to_ring(shares: list[float], usual: float, limit: float) -> list[int]:
    high = [share > limit * usual for share in shares]
    return [day for day, (a, b) in enumerate(pairwise(high), start=2) if a and b]


#---
times = [120, 90, 100, 2000, 110, 95, 105, 98, 102, 101]
print([quantile(times, q) for q in (0, 0.5, 0.9, 0.95, 1)], quantile([7], 0.95))
events = [{"search": 10, "judge": 900}, {"search": 1200}, {"search": 12}]
print(slowest_step(events))
print(slowest_step([{"b": 5, "a": 5}]))
print(days_to_ring([0.1, 0.3, 0.1, 0.3, 0.3, 0.3, 0.1], usual=0.12, limit=2))
` }, lenh: 'python3 signals.py' })] },
  tu: [['signal', 'A number whose change means something.', 'Con số mà khi nó đổi thì có ý nghĩa.', 'tín hiệu'], ['alarm fatigue', 'Too many alarms, so nobody listens any more.', 'Báo động nhiều quá nên không ai nghe nữa.', 'nhờn báo động'], ['p50, p95', 'Half, or 95 of 100, are at least this fast.', 'Một nửa, hoặc 95 trên 100, nhanh ít nhất chừng này.']],
  chot: [['Write down outcomes, not questions.', 'Ghi kết cục, đừng ghi câu hỏi.'], ['Calculate whether a day is unusual.', 'Tính xem một ngày có bất thường không, đừng đoán.'], ['A bell that rings often is no bell.', 'Chuông kêu suốt thì không còn là chuông.']],
  lien: [[['Observability & Monitoring', 'Observability & Monitoring'], ['Prometheus, Grafana, alerts.', 'Prometheus, Grafana, cảnh báo.'], '/courses/observability-monitoring'], [['MLOps & LLMOps, Chapter 9', 'MLOps & LLMOps, Chương 9'], ['Tracing of single model calls.', 'Lần vết từng lần gọi mô hình.'], '/courses/mlops-llmops']],
});

const B4 = bai({
  so: '9.4', slug: 'rag-9-4-chi-phi-quy-mo', ten: ['Cost at scale: embeddings, storage, rerank calls', 'Chi phí khi mở rộng quy mô: embedding, lưu trữ, gọi rerank'],
  h2: ['First the bill, then the saving', 'Xem hoá đơn trước, rồi mới tiết kiệm'],
  moTa: 'Đếm token của một câu hỏi qua cả hai lần gọi mô hình rồi nhân lên: 1.000 câu hết mười mấy xu hay hơn hai đô tuỳ mô hình; khoản nào lớn theo tài liệu, khoản nào theo câu hỏi, khoản nào ai cũng quên; nhớ câu trả lời cũ: khoá phải gồm vai, ngày và phiên bản kho, thiếu vai là lộ bảng lương; vì sao "câu gần giống thì dùng lại câu cũ" trả lời sai: đo thật, câu trái nghĩa còn giống nhau hơn câu đồng nghĩa.',
  lead: ['Somebody reads that a cache saves 70% of the cost of language models, and spends two weeks on building one. Our assistant costs 20 cents a month. Before you save, write the bill.', 'Có người đọc thấy bộ nhớ đệm tiết kiệm 70% chi phí mô hình ngôn ngữ, và bỏ hai tuần ra xây. Trợ lý của ta tốn 20 xu một tháng. Trước khi tiết kiệm, hãy viết hoá đơn.'],
  khoi: [
    h('1. The bill of one question', '1. Hoá đơn của một câu hỏi'),
    p('Lesson 6.4 looked at the judge alone. Now the whole way: we put scales at both doors to the model and send all practice questions through.', 'Bài 6.4 chỉ xét riêng giám khảo. Giờ là trọn con đường: ta đặt cân ở cả hai cửa ra mô hình rồi cho mọi câu của phần tập đi qua.'),
    chay({ id: '9-4-gia', pg: true, truoc: ['uv run sync.py'], co: TRO, tep: { 'bill.py': `
from collections import Counter
from datetime import date

import answer
import judge
from assistant import Assistant
from cutting import model
from data import questions
from db import connect

# ⟦dollars for a million tokens (read, written): Anthropic, 24 December 2026|||đô la cho một triệu token (đọc, viết): Anthropic, 24/12/2026⟧
PRICE = {"Haiku 5.5": (0.10, 0.50), "Sonnet 5.6": (2.00, 10.00)}
total: Counter = Counter()


def counted(step: str, ask):
    def with_scales(system: str, user: str, **more) -> str:
        said = ask(system, user, **more)
        for what, text in (("read", system + user), ("written", said)):
            total[step, what] += len(model().tokens(text))
        return said

    return with_scales


judge.ask = counted("judge", judge.ask)
answer.ask = counted("answer", answer.ask)
asked = questions()
with connect() as db:
    assistant = Assistant(db)
    for q in asked:
        assistant.reply(q.text, date.fromisoformat(q.as_of), q.role)


def dollars(step: str, name: str) -> float:
    """⟦for 1,000 questions|||cho 1.000 câu hỏi⟧"""
    read, written = PRICE[name]
    paid = total[step, "read"] * read + total[step, "written"] * written
    return paid / 1000 / len(asked)


for step in ("judge", "answer"):
    r, w = (total[step, x] / len(asked) for x in ("read", "written"))
    print(f"{step:<7}reads {r:5.0f}, writes {w:4.0f} tokens for each question")
print("for 1,000 questions:")
for name in PRICE:
    both = dollars("judge", "Haiku 5.5") + dollars("answer", name)
    print(f"   judge Haiku 5.5, answer {name:<11}{both:6.2f} dollars")
` }, lenh: 'uv run bill.py 2>/dev/null', win: 'uv run bill.py' }),
    p('(Counted with our own tokenizer; Claude cuts texts differently, so take it as an estimate. The real numbers stand in the field `usage` of every reply.) Sao Mai asks 40 questions a day, 1,200 a month: about **20 cents**, or 2.60 dollars with the large model. Whoever wants to save here saves his own working time.', '(Đếm bằng bộ tách chữ của ta; Claude cắt chữ khác, nên coi là ước lượng. Con số thật nằm trong trường `usage` của mỗi lần trả lời.) Sao Mai hỏi 40 câu một ngày, 1.200 câu một tháng: chừng **20 xu**, hoặc 2,60 đô với mô hình lớn. Ở mức này, thứ đáng tiết kiệm là giờ công của chính bạn.'),
    h('2. What grows with what', '2. Khoản nào lớn theo cái gì'),
    bang([['Grows with', 'Lớn theo'], ['What', 'Khoản'], ['First remedy', 'Cách chữa đầu tiên']],
      [['number of documents', 'số tài liệu'], ['vectors on the disk and in memory (Lesson 3.6), calculated once', 'vector trên đĩa và trong bộ nhớ (Bài 3.6), tính một lần'], ['`halfvec`; sieve first (4.4)', '`halfvec`; sàng trước (4.4)']],
      [['changes of documents', 'số lần sửa tài liệu'], ['calculating again', 'tính lại vector'], ['fingerprints and a cache of vectors (1.4, 4.3)', 'dấu vân tay và bộ nhớ đệm vector (1.4, 4.3)']],
      [['number of questions', 'số câu hỏi'], ['judge and answer, **the largest item** as soon as many people ask', 'giám khảo và câu trả lời, **khoản lớn nhất** khi có nhiều người hỏi'], ['cheap model for the judge, fewer and shorter passages (6.4)', 'mô hình rẻ làm giám khảo, ít đoạn hơn và ngắn hơn (6.4)']],
      [['nothing at all', 'không theo gì cả'], ['the server that runs day and night; the person who looks after the question list', 'máy chủ chạy ngày đêm; người trông bộ câu hỏi'], ['the cheapest server that is enough; and pay the person', 'máy chủ rẻ nhất mà đủ; còn người thì phải trả công']]),
    p('Set a **limit** in any case: dollars for each day, and questions for each person and minute. Not because of the 20 cents, but because of the night on which a loop asks 200,000 times. [MLOps & LLMOps](/courses/mlops-llmops) builds this.', 'Dù thế nào cũng đặt **trần**: số đô mỗi ngày, và số câu mỗi người mỗi phút. Không phải vì 20 xu, mà vì cái đêm một vòng lặp hỏi 200.000 lần. Khoá [MLOps & LLMOps](/courses/mlops-llmops) dựng phần này.'),
    h('3. The same question again', '3. Lại câu hỏi đó'),
    p('With 100,000 questions a day and the large model the bill is more than 200 dollars a day, and then remembering answers is worth it. The difficult thing about a cache is the key: **everything** on which the answer depends has to be in it.', 'Với 100.000 câu một ngày và mô hình lớn thì hoá đơn hơn 200 đô mỗi ngày, lúc đó nhớ lại câu trả lời mới đáng. Cái khó của bộ nhớ đệm là khoá: **mọi thứ** mà câu trả lời phụ thuộc đều phải nằm trong đó.'),
    ma('sql', MA['answer_cache.sql'].ma, 'answer_cache.sql'),
    ma('python', MA['answer_cache.py'].ma, 'answer_cache.py'),
    chay({ id: '9-4-nho', pg: true, co: [...TRO, 'answer_cache.sql', 'answer_cache.py'], tep: { 'twice.py': `
from datetime import date
from pathlib import Path

from answer_cache import Cached
from assistant import Assistant
from room import enter
from sync import everything, prepare, sync


class Careless(Cached):
    """⟦somebody finds the key too long and leaves out the role|||có người thấy khoá dài quá nên bỏ vai đi⟧"""

    def key(self, question: str, day: date, role: str) -> str:
        return super().key(question, day, "everybody")


TODAY = date(2026, 12, 23)
WAGE = "Trưởng bộ phận lương cao nhất là bao nhiêu?"
WEDDING = "Tôi sắp cưới vợ thì được nghỉ mấy ngày?"


def say(cache: Cached, question: str, role: str) -> None:
    before = cache.hits
    reply = cache.reply(question, TODAY, role)
    said = " ".join(c.text for c in reply.answer.claims) or reply.answer.missing
    where = "cache" if cache.hits > before else "model"
    print(f"  {where} | {role:<9} | {said[:62]}")


with enter() as db:
    db.execute("DROP TABLE IF EXISTS pieces, passages, jobs, answer_cache")
    sync(db, everything(), prepare(db))
    db.execute(Path("answer_cache.sql").read_text("utf-8").encode())
    for kind in (Cached, Careless):
        print(kind.__name__)
        db.execute("DELETE FROM answer_cache")
        cache = kind(db, Assistant(db))
        say(cache, WEDDING, "nhan-vien")
        say(cache, WEDDING.lower() + " ", "nhan-vien")
        say(cache, WAGE, "nhan-su")
        say(cache, WAGE, "nhan-vien")
    old = cache.key(WEDDING, TODAY, "")
    db.execute("DELETE FROM passages WHERE id = 'KL26-1'")
    print("another collection, another key:", cache.key(WEDDING, TODAY, "") != old)
` }, lenh: 'uv run twice.py 2>/dev/null', win: 'uv run twice.py' }),
    p('In the last line of `Careless` a driver reads the wage of the head of department. Search, sieve and prompt are all right; the leak sits **in front of** them. Every cache that somebody puts before the assistant, also the one of a web server, needs the role in its key.', 'Ở dòng cuối của `Careless`, một tài xế đọc được lương trưởng bộ phận. Tìm, sàng, lời hỏi đều đúng; chỗ lộ nằm **phía trước** chúng. Bộ nhớ đệm nào đặt trước trợ lý, kể cả của máy chủ web, cũng phải có vai trong khoá.'),
    p('The version of the collection stands in the key as well: after a change nobody gets the old answer. But the old rows still lie in the table, with whatever was in them, so the night run also empties `answer_cache` of everything older than a day (number 5 of the list in Lesson 9.2). And the log of Lesson 9.3 belongs **outside** the cache (`watched.assistant = Cached(db, watched.assistant)`); the other way round the most popular questions vanish from your numbers.', 'Phiên bản của kho cũng nằm trong khoá: có thay đổi thì không ai nhận câu cũ nữa. Nhưng các dòng cũ vẫn nằm trong bảng, cùng mọi thứ trong đó, nên lượt chạy đêm xoá luôn khỏi `answer_cache` những gì quá một ngày (mục 5 trong danh sách ở Bài 9.2). Còn nhật ký của Bài 9.3 phải đứng **ngoài** bộ nhớ đệm (`watched.assistant = Cached(db, watched.assistant)`); lắp ngược lại thì những câu hay được hỏi nhất biến mất khỏi các con số của bạn.'),
    h('4. A similar question is not the same question', '4. Câu gần giống không phải là cùng một câu'),
    p('People rarely type the same letters twice. So the next idea, often recommended, is a **semantic cache**: if a new question is similar enough to an old one, give the old answer. We have the vectors anyway. Four pairs that mean the same, five that do not:', 'Người ta hiếm khi gõ hai lần y hệt. Vì vậy có ý tiếp theo, hay được khuyên dùng, là **bộ nhớ đệm theo nghĩa**: câu mới đủ giống một câu cũ thì trả câu cũ. Vector thì ta có sẵn rồi. Bốn cặp cùng nghĩa, năm cặp khác nghĩa:'),
    chay({ id: '9-4-giong', co: KHO, tep: { 'similar.py': `
from cutting import model

SAME = [
    ("Tôi được nghỉ phép mấy ngày một năm?", "Mỗi năm tôi có bao nhiêu ngày phép?"),
    ("Tôi cưới vợ được nghỉ mấy ngày?", "Lấy vợ thì tôi được nghỉ bao lâu?"),
    ("Lương trả ngày mấy?", "Khi nào có lương?"),
    ("Làm mất hàng thì đền bao nhiêu?", "Hàng bị mất tôi phải bồi thường thế nào?"),
]
DIFFERENT = [
    ("Có được làm thêm giờ không?", "Có bắt buộc làm thêm giờ không?"),
    ("Tôi cưới vợ được nghỉ mấy ngày?", "Con tôi cưới được nghỉ mấy ngày?"),
    ("Đi muộn 10 phút có bị phạt không?", "Đi muộn 40 phút có bị phạt không?"),
    ("Tài xế xe máy lương bao nhiêu?", "Tài xế xe tải lương bao nhiêu?"),
    ("Tôi được nghỉ khi vợ sinh không?", "Tôi được nghỉ khi vợ mất không?"),
]
for name, pairs in (("the same", SAME), ("different", DIFFERENT)):
    print(name)
    for a, b in pairs:
        x, y = model().questions([a, b])
        print(f"  {x @ y:.3f}  {a} | {b}")
` }, lenh: 'uv run similar.py' }),
    p('The questions with **different** answers are more alike than those with the same one: one word is exchanged, “được” (may I) for “bắt buộc” (do I have to), 10 for 40, birth for death. No limit separates the two lists. With 0.95 the cache would answer all five wrongly and would not recognise one of the four real repetitions. (We chose these pairs to show the trap; count on your own log. A better model moves the numbers, the danger remains.)', 'Các câu có đáp án **khác** nhau lại giống nhau hơn các câu cùng đáp án: chỉ thay một chữ, “được” thành “bắt buộc”, 10 thành 40, sinh thành mất. Không ngưỡng nào tách nổi hai danh sách. Đặt 0,95 thì bộ nhớ đệm trả lời sai cả năm cặp dưới, mà không nhận ra cặp nào trong bốn cặp lặp thật. (Các cặp này được chọn để thấy cái bẫy; hãy đếm trên nhật ký của bạn. Mô hình tốt hơn thì con số đổi, mối nguy vẫn còn.)'),
    bay(['the cache hides the repair', 'bộ nhớ đệm che mất chỗ đã sửa'], 'You correct the prompt, test with the question that was wrong, and get the wrong answer again: out of the cache. After an hour you “repair” something that was right. That is why `SYSTEM` stands in our key. Whatever else you change later (the model, the judge, the check), put its version in as well.', 'Bạn sửa lời hỏi, thử lại đúng câu từng sai, và lại nhận câu sai: lấy từ bộ nhớ đệm. Một tiếng sau, bạn “sửa” một thứ vốn đang đúng. Vì vậy `SYSTEM` nằm trong khoá của ta. Sau này đổi gì khác (mô hình, giám khảo, phép kiểm) thì cũng đưa phiên bản của nó vào.'),
    kexau('Costs are a target as well. A program that sends the longest allowed question ten times a second does not steal anything and breaks nothing; it only lets you pay. This is called “denial of wallet”.\nDefence: a limit for the length of the question, for each person and minute, and for the dollars of the day; and at the limit the assistant says “back tomorrow” instead of going on in silence.', 'Chi phí cũng là mục tiêu tấn công. Một chương trình gửi câu dài hết mức cho phép, mười lần mỗi giây, không trộm gì và không phá gì; nó chỉ bắt bạn trả tiền. Người ta gọi là “denial of wallet”.\nCách phòng: giới hạn độ dài câu hỏi, số câu mỗi người mỗi phút, và số đô mỗi ngày; chạm trần thì trợ lý nói “mai quay lại nhé” chứ không lặng lẽ chạy tiếp.'),
  ],
  lab: { phut: 40, viec: [
    ['Write `monthly(questions, read, written, prices, hits=0.0)`: dollars for a month with this many questions, if each reads and writes this many tokens; `prices` is `(read, written)` in dollars for a million; `hits` is the share that comes from the cache and costs nothing. Rounded to 2 places.', 'Viết `monthly(questions, read, written, prices, hits=0.0)`: số đô một tháng với từng ấy câu hỏi, mỗi câu đọc và viết từng ấy token; `prices` là `(đọc, viết)` tính bằng đô cho một triệu; `hits` là tỉ lệ lấy được từ bộ nhớ đệm, không tốn gì. Làm tròn 2 chữ số.'],
    ['Write `months_until_worth(hours, wage, saved)`: after how many full months has the work (hours × dollars per hour) paid for itself? `None` if nothing is saved.', 'Viết `months_until_worth(hours, wage, saved)`: sau bao nhiêu tháng tròn thì công bỏ ra (giờ × đô mỗi giờ) được bù lại? `None` nếu không tiết kiệm được gì.'],
    ['Decide with both: a cache costs 30 hours at 10 dollars and answers 25% of the questions. Is it worth it for Sao Mai (1,200 questions a month) and for a bank (3,000,000), both with the large model?', 'Dùng cả hai để quyết: một bộ nhớ đệm tốn 30 giờ công, mỗi giờ 10 đô, và đỡ được 25% số câu. Có đáng không với Sao Mai (1.200 câu một tháng) và với một ngân hàng (3.000.000 câu), cả hai dùng mô hình lớn?'],
  ], dat: ['the functions give the output below, and you can say your two decisions in one sentence each.', 'các hàm ra đúng kết quả bên dưới, và bạn nói được hai quyết định của mình, mỗi cái một câu.'],
  giai: [chay({ id: '9-4-lab', tep: { 'worth_it.py': `
from math import ceil


def monthly(questions: int, read: int, written: int,
            prices: tuple[float, float], hits: float = 0.0) -> float:
    paid = questions * (1 - hits)
    return round(paid * (read * prices[0] + written * prices[1]) / 1_000_000, 2)


def months_until_worth(hours: float, wage: float, saved: float) -> int | None:
    return ceil(hours * wage / saved) if saved > 0 else None


#---
LARGE = (2.00, 10.00)
print(monthly(1000, 1000, 100, (1, 5)), monthly(1000, 1000, 100, (1, 5), hits=0.5))
print(months_until_worth(10, 10, 100), months_until_worth(10, 10, 99),
      months_until_worth(10, 10, 0))
for name, n in (("Sao Mai", 1200), ("bank", 3_000_000)):
    paid = monthly(n, 400, 140, LARGE)
    saved = paid - monthly(n, 400, 140, LARGE, hits=0.25)
    months = months_until_worth(30, 10, saved)
    print(f"{name}: {paid:,.2f} dollars a month, {saved:,.2f} saved, "
          f"paid for itself in month {months}")
` }, lenh: 'python3 worth_it.py' }), p('Sao Mai: no; the work would have paid for itself when the grandchildren of the drivers ask. The bank: yes, within the first month, and then it needs the right key even more.', 'Sao Mai: không; công bỏ ra chỉ được bù lại khi tới lượt cháu của các tài xế hỏi. Ngân hàng: có, ngay trong tháng đầu, và khi đó cái khoá đúng lại càng quan trọng.')] },
  tu: [['cache key', 'What a remembered answer is found by.', 'Thứ dùng để tìm lại câu đã nhớ.', 'khoá của bộ nhớ đệm'], ['semantic cache', 'Reuses the answer to a similar question.', 'Dùng lại câu trả lời của một câu hỏi gần giống.', 'bộ nhớ đệm theo nghĩa'], ['denial of wallet', 'An attack that only makes you pay.', 'Kiểu tấn công chỉ để bắt bạn trả tiền.', 'tấn công vào ví']],
  chot: [['Write the bill before you save.', 'Viết hoá đơn trước rồi hãy tiết kiệm.'], ['Role, day and version of the collection belong in the key.', 'Vai, ngày và phiên bản của kho phải nằm trong khoá.'], ['Similar questions may have opposite answers.', 'Câu hỏi gần giống có thể có đáp án trái ngược.']],
  lien: [[['MLOps & LLMOps', 'MLOps & LLMOps'], ['Limits for tokens and dollars, counting usage.', 'Trần token và trần tiền, đếm lượng dùng.'], '/courses/mlops-llmops'], [['Price list of Anthropic', 'Bảng giá của Anthropic'], ['Read on 24 December 2026. Prices change.', 'Đọc ngày 24/12/2026. Giá có thay đổi.'], 'https://platform.claude.com/docs/en/about-claude/pricing']],
});

const TEST_TRONG = `
from dataclasses import replace
from datetime import date, datetime, time, timedelta, timezone
from pathlib import Path

import numpy as np
import pytest

import answer_cache
import room
import sure
from answer import Answer, Claim
from answer_cache import Cached
from assistant import BROKEN, Reply
from data import Passage
from db import connect
from jobs import want, work
from morning import concerns
from night import night
from sources import Source
from sure import soon, warned
from watch import NOTE, Watched, chance

TODAY = date(2026, 3, 4)
VIET_NAM = timezone(timedelta(hours=7))
TABLES = ("tables.sql", "words.sql", "jobs.sql", "watch.sql", "answer_cache.sql",
          "night.sql")
NAMES = ("pieces", "passages", "jobs", "asked", "answer_cache", "runs")


class Ones:
    """⟦instead of the model|||thế chỗ mô hình⟧"""

    recipe = "ones"

    def get(self, texts):
        return np.ones((len(texts), 384), dtype=np.float32)


def rule(id, text="14 days.", title="Leave", start="2026-01-01", end=""):
    return Passage(id, "Handbook", title, text, start, end, "moi-nguoi", True)


@pytest.fixture
def db():
    with room.enter() as db:
        db.execute(f"DROP TABLE IF EXISTS {', '.join(NAMES)}")
        for file in TABLES:
            db.execute(Path(file).read_text("utf-8").encode())
        # ⟦whoever waits for a lock gets an error, not a test that hangs|||ai chờ khoá thì nhận lỗi, chứ test không treo⟧
        db.execute("SET lock_timeout = '3s'")
        yield db


def put(db, *rules, origin="a.md"):
    want(db, origin)
    return work(db, lambda origin: list(rules), Ones())


def there(db):
    return dict(db.execute("SELECT passage_id, text FROM pieces").fetchall())


def broken(origin):
    raise ValueError("no date")


# ⟦jobs.py|||jobs.py⟧
def test_saved_five_times_is_one_job_and_the_list_gets_empty(db):
    for _ in range(4):
        want(db, "a.md")
    same = rule("A-2")
    assert put(db, rule("A-1"), same) == "a.md: 2 of 2 written"
    assert put(db, rule("A-1", "15 days."), same) == "a.md: 1 of 2 written"
    assert "15 days." in there(db)["A-1"]
    assert work(db, broken, Ones()) == ""


def test_a_broken_file_keeps_its_old_rules_and_waits(db):
    put(db, rule("A-1"))
    want(db, "a.md")
    assert work(db, broken, Ones()) == "a.md: ValueError, try 1"
    assert list(there(db)) == ["A-1"] and work(db, broken, Ones()) == ""
    db.execute("UPDATE jobs SET not_before = now() - interval '1 second'")
    assert work(db, broken, Ones()) == "a.md: ValueError, try 2"
    minutes = "SELECT round(extract(epoch FROM not_before - now()) / 60) FROM jobs"
    assert db.execute(minutes).fetchone()[0] == 2
    db.execute("UPDATE jobs SET tries = 5, not_before = now() - interval '1 h'")
    assert work(db, broken, Ones()) == ""
    assert put(db, rule("A-1", "16 days.")) == "a.md: 1 of 1 written"


def test_the_list_keeps_the_kind_of_the_error_and_not_its_words(db):
    def secret(origin):
        raise ValueError("wage of Mr Khải: 28.000.000")

    want(db, "a.md")
    work(db, secret, Ones())
    assert db.execute("SELECT problem FROM jobs").fetchone() == ("ValueError",)


def test_who_has_waited_longest_comes_first(db):
    for name in ("c.md", "a.md", "b.md"):
        want(db, name)
    order = [work(db, lambda o: [rule(o[0].upper())], Ones())[:4] for _ in range(3)]
    assert order == ["c.md", "a.md", "b.md"]


@pytest.mark.parametrize("arrived", [0, 1, 4])
def test_a_part_of_a_file_deletes_nothing(db, arrived):
    rules = [rule(f"A-{n}") for n in range(1, 6)]
    put(db, *rules)
    assert "ValueError" in put(db, *rules[:arrived]) and len(there(db)) == 5


def test_an_error_in_the_middle_leaves_no_half_of_the_new_rules(db):
    put(db, rule("A-1"), rule("A-2"))
    bad = rule("A-2", end="2020-01-01")
    assert "CheckViolation" in put(db, rule("A-1", "99 days."), bad)
    assert "14 days." in there(db)["A-1"]


def test_a_rule_of_another_file_is_not_taken_over(db):
    put(db, rule("A-1"))
    assert "ValueError" in put(db, rule("A-1", "99 days."), origin="b.md")
    assert "14 days." in there(db)["A-1"]


def test_two_workers_and_the_night_run(db):
    want(db, "a.md"), want(db, "b.md")
    seen = []
    with connect() as other:
        other.execute("SET lock_timeout = '3s'")

        def read(origin):
            if not seen:
                seen.append(origin)
                seen.append(work(other, lambda o: [rule("B-1")], Ones()))
            return [rule("A-1")]

        assert work(db, read, Ones()) == "a.md: 1 of 1 written"
        assert seen == ["a.md", "b.md: 1 of 1 written"]
        want(db, "a.md")
        other.execute("SELECT pg_advisory_lock(20261223)")
        assert work(db, read, Ones()) == ""


# ⟦night.py|||night.py⟧
def test_the_night_waits_for_a_worker_and_leaves_a_trace(db):
    readers = {"a.md": lambda: [rule("A-1")]}
    with connect() as worker:
        shared = "SELECT pg_advisory_lock_shared(20261223)"
        worker.execute(shared)
        with pytest.raises(RuntimeError):
            night(db, readers, Ones(), tries=2, pause=0)
        assert db.execute("SELECT count(*) FROM runs").fetchone() == (0,)

        def leave(seconds):
            # ⟦the worker has finished while the night was waiting|||người thợ xong việc trong lúc ca đêm đang đợi⟧
            worker.execute("SELECT pg_advisory_unlock_shared(20261223)")

        with pytest.MonkeyPatch.context() as patch:
            patch.setattr("night.time.sleep", leave)
            assert night(db, readers, Ones()) == {}
    rows = db.execute("SELECT name, problems, deleted FROM runs").fetchall()
    assert rows == [("night", [], 0)]


def test_fewer_rules_than_yesterday_need_a_person(db):
    rules = [rule(f"A-{n}") for n in range(1, 21)]
    full, cut = {"a.md": lambda: rules}, {"a.md": lambda: rules[:19]}
    last = "SELECT problems, deleted FROM runs ORDER BY at DESC LIMIT 1"
    assert night(db, full, Ones()) == {}
    assert night(db, cut, Ones()) == {"a.md": "ValueError: 1 rules are missing"}
    assert len(there(db)) == 20
    assert db.execute(last).fetchone() == (["could not use a.md"], 0)
    assert night(db, cut, Ones(), may_lose=["a.md"]) == {}
    assert len(there(db)) == 19 and db.execute(last).fetchone() == ([], 1)


def test_a_source_that_is_gone_is_kept_and_the_report_says_why(db):
    night(db, {"law": lambda: [rule("A-1")], "a.md": lambda: [rule("B-1")]}, Ones())
    night(db, {"a.md": lambda: [rule("B-1")]}, Ones())
    last = "SELECT problems, deleted FROM runs ORDER BY at DESC LIMIT 1"
    line = "deleted nothing: 1 of 1 from law would vanish"
    assert db.execute(last).fetchone() == ([line], 0) and len(there(db)) == 2


def test_a_rule_that_moves_stops_the_night_and_says_why(db):
    night(db, {"a.md": lambda: [rule("A-1"), rule("A-2")]}, Ones())
    moved = {"a.md": lambda: [rule("A-1")], "b.md": lambda: [rule("A-2", "new")]}
    assert night(db, moved, Ones()) == {"everything": "A-2 from a.md and b.md"}
    assert "new" not in there(db)["A-2"]
    last = "SELECT problems FROM runs ORDER BY at DESC LIMIT 1"
    assert db.execute(last).fetchone() == (["stopped: A-2 from a.md and b.md"],)
    assert night(db, moved, Ones(), may_lose=["a.md"]) == {}
    assert "new" in there(db)["A-2"]


def test_the_night_never_writes_with_another_model(db):
    db.execute("COMMENT ON COLUMN pieces.embedding IS 'new'")
    with pytest.raises(ValueError, match="holds 'new', you write 'ones'"):
        night(db, {"a.md": lambda: [rule("A-1")]}, Ones())
    with pytest.raises(ValueError, match="holds 'new'"):
        put(db, rule("A-1"))
    db.execute("COMMENT ON COLUMN pieces.embedding IS 'ones'")
    assert night(db, {"a.md": lambda: [rule("A-1")]}, Ones()) == {}


def test_what_the_night_has_read_needs_no_job(db):
    db.execute("INSERT INTO jobs (origin, tries) VALUES ('a.md', 5), ('b.md', 5)")

    def saved_again():
        want(db, "c.md")
        return [rule("C-1")]

    readers = {"a.md": lambda: [rule("A-1")], "b.md": lambda: broken("b.md"),
               "c.md": saved_again}
    want(db, "c.md")
    assert list(night(db, readers, Ones())) == ["b.md"]
    left = db.execute("SELECT origin FROM jobs ORDER BY 1").fetchall()
    assert left == [("b.md",), ("c.md",)]


# ⟦watch.py and morning.py|||watch.py và morning.py⟧
def ask_some(db, day, *outcomes, quoted=(), clock=time(12)):
    noon = datetime.combine(day, clock, VIET_NAM)
    for outcome in outcomes:
        db.execute(NOTE, [outcome, 0, list(quoted), "{}"])
    db.execute("UPDATE asked SET at = %s WHERE at > now() - interval '1 h'", [noon])


@pytest.fixture
def month(db):
    """⟦four quiet weeks: 40 questions a day, 4 of them silent|||bốn tuần yên ổn: mỗi ngày 40 câu, 4 câu im lặng⟧"""
    for n in range(2, 30):
        day = ["answered"] * 36 + ["silent"] * 4
        ask_some(db, TODAY - timedelta(days=n), *day, quoted=["A-1"])
    ran(db, TODAY)
    return db


def ran(db, day, problems=(), deleted=0, name="night"):
    at = datetime.combine(day, time(2, 40), VIET_NAM)
    values = [name, at, list(problems), deleted]
    db.execute("INSERT INTO runs VALUES (%s, %s, %s, %s)", values)


YESTERDAY = TODAY - timedelta(days=1)


def test_chance_means_so_many_or_more():
    # ⟦nothing known before: half and half, like a coin|||chưa biết gì trước đó: một nửa một nửa, như đồng xu⟧
    assert chance(1, 2, 0, 0) == pytest.approx(3 / 4)
    assert chance(0, 5, 3, 10) == pytest.approx(1)


def test_a_normal_day_is_quiet(month):
    ask_some(month, YESTERDAY, *["answered"] * 31, *["silent"] * 9, quoted=["A-1"])
    assert concerns(month, TODAY) == []


def test_a_bad_day_rings_only_the_right_bell(month):
    ask_some(month, YESTERDAY, *["answered"] * 25, *["silent"] * 15, quoted=["A-1"])
    assert concerns(month, TODAY) == ["silent: 15 of 40, before 112 of 1120"]


def test_only_yesterday_counts_from_midnight_to_midnight(month):
    ask_some(month, TODAY, *["broken"] * 30, clock=time(0, 1))
    ask_some(month, YESTERDAY - timedelta(days=1), "broken", clock=time(23, 59))
    ask_some(month, YESTERDAY, "answered", clock=time(0, 1))
    assert concerns(month, TODAY) == []
    ask_some(month, YESTERDAY, *["broken"] * 9, clock=time(23, 59))
    assert concerns(month, TODAY) == ["broken: 9 of 10, before 1 of 1121"]


def test_silence_of_the_employees_is_a_message_too(month):
    assert concerns(month, TODAY) == [
        "nobody asked anything yesterday: is the assistant running?"]
    # ⟦the first of March 2026 was a Sunday|||mùng 1 tháng 3 năm 2026 là Chủ nhật⟧
    month.execute("DELETE FROM asked WHERE at > '2026-03-01'")
    assert concerns(month, date(2026, 3, 2)) == []
    month.execute("DELETE FROM asked WHERE at > '2026-02-28'")
    assert len(concerns(month, date(2026, 3, 1))) == 1


def test_a_night_without_a_run_is_seen(month):
    ask_some(month, YESTERDAY, "answered", quoted=["A-1"])
    month.execute("DELETE FROM runs")
    begin = "no night run since midnight, the last one: "
    assert concerns(month, TODAY) == [begin + "never"]
    ran(month, YESTERDAY)
    ran(month, TODAY, name="evaluate")
    assert concerns(month, TODAY) == [begin + "03/03 02:40"]
    ran(month, TODAY, ["could not use b.md"], 7)
    assert concerns(month, TODAY) == [
        "the night run could not use b.md",
        "the night run deleted 7 rules: was that wanted?"]


def test_first_quoted_files_that_fail_and_rules_that_end(month):
    ask_some(month, YESTERDAY, "answered", quoted=["A-1", "X-9"])
    put(month, rule("A-1", title="1", end="2026-03-20"), origin="a.md")
    put(month, rule("B-1", title="2", end="2026-03-20"),
        rule("B-2", title="2", start="2026-03-21"), origin="b.md")
    put(month, rule("C-1", title="3", end="2026-04-20"), origin="c.md")
    put(month, rule("D-1", title="4", end="2026-03-25"),
        rule("D-2", title="4", start="2026-04-01"), origin="gap.md")
    put(month, rule("E-1", title="5", end="2026-03-26"), origin="e1.md")
    put(month, rule("F-1", title="5", start="2026-03-27"), origin="f1.md")
    chat = replace(rule("G-1", title="6", end="2026-03-27"), binding=False)
    put(month, chat, origin="g.md")
    month.execute("INSERT INTO jobs (origin, tries, problem) "
                  "VALUES ('d.md', 2, 'E'), ('e.md', 3, 'ValueError')")
    assert concerns(month, TODAY) == [
        "file is not read: e.md (ValueError)",
        "ends on 2026-03-20 without a successor: A-1",
        "ends on 2026-03-25 without a successor: D-1",
        "ends on 2026-03-26 without a successor: E-1",
        "quoted for the first time: X-9"]


SOURCE = Source("A-1", 1, "Leave", "14 days.", "Handbook", "a.md", TODAY, None)


class Fake:
    def __init__(self, *replies):
        self.replies, self.asked = iter(replies), []

    def reply(self, question, day, role):
        self.asked.append((question, day, role))
        return next(self.replies)


def reply(text, *sources):
    return Reply(Answer((Claim(text, 1, "14 days."),), "x"), list(sources), 1)


def test_the_log_knows_what_happened_but_not_what_was_asked(db):
    watched = Watched(db)
    watched.assistant = Fake(reply("14", SOURCE), Reply(BROKEN, []),
                             Reply(Answer((), "x"), []))
    private = "Đang mang bầu thì có bị cho nghỉ việc không?"
    for _ in range(3):
        watched.reply(private, TODAY, "ke-toan")
    assert watched.assistant.asked == [(private, TODAY, "ke-toan")] * 3
    rows = db.execute("SELECT outcome, dropped, quoted FROM asked").fetchall()
    assert rows == [("answered", 1, ["A-1"]), ("broken", 0, []), ("silent", 0, [])]
    everything = str(db.execute("SELECT * FROM asked").fetchall())
    assert "bầu" not in everything and "ke-toan" not in everything
    minutes = db.execute("SELECT DISTINCT extract(minute FROM at) FROM asked")
    assert minutes.fetchall() == [(0,)]


# ⟦sure.py|||sure.py⟧
@pytest.fixture
def law_until_february(tmp_path, monkeypatch):
    monkeypatch.setattr(sure, "LIST", tmp_path / "sure_until.csv")
    assert soon(date(2030, 1, 1)) == []
    sure.LIST.write_text("law;2027-02-28\\n", "utf-8")


LAW = replace(SOURCE, origin="law")


@pytest.mark.parametrize("day, sources, says", [
    ("2025-07-01", [LAW], False), ("2027-02-28", [LAW], False),
    ("2027-03-01", [LAW], True), ("2028-01-01", [LAW], True),
    ("2027-03-01", [SOURCE], False), ("2027-03-01", [SOURCE, LAW], True)])
def test_no_certainty_after_the_last_day(law_until_february, day, sources, says):
    claims = tuple(Claim("14", n, "14 days.") for n in range(1, len(sources) + 1))
    plain = Reply(Answer(claims, "Còn thiếu."), sources)
    told = warned(plain, date.fromisoformat(day))
    assert told.answer.claims == claims
    assert told.answer.missing.startswith("Còn thiếu.")
    assert ("28/02/2027" in told.answer.missing) == says
    assert warned(told, date.fromisoformat(day)) == told


def test_nothing_quoted_nothing_added(law_until_february):
    for answer in (BROKEN, Answer((), "Không có trong tài liệu.")):
        assert warned(Reply(answer, [LAW]), date(2028, 1, 1)).answer == answer


def test_the_report_knows_it_thirty_days_before(law_until_february, month):
    assert soon(date(2027, 1, 28)) == [] and len(soon(date(2027, 1, 29))) == 1
    line = "law: our text is sure only until 2027-02-28"
    assert concerns(month, date(2027, 3, 5))[-1] == line


# ⟦answer_cache.py|||answer_cache.py⟧
def test_the_cache_gives_back_exactly_the_same(db):
    first = reply("14", SOURCE)
    cache = Cached(db, Fake(first))
    assert cache.reply("Nghỉ mấy ngày?", TODAY, "a") == first
    assert cache.assistant.asked == [("Nghỉ mấy ngày?", TODAY, "a")]
    assert cache.reply(" nghỉ  mấy ngày ", TODAY, "a") == first and cache.hits == 1


def test_what_the_answer_depends_on_stands_in_the_key(db, monkeypatch):
    put(db, rule("A-1"))
    cache = Cached(db, Fake(*(reply(str(n), SOURCE) for n in range(5))))

    def ask(day=TODAY, role="a"):
        return cache.reply("?x", day, role).answer.claims[0].text

    assert [ask(), ask(role="b"), ask(day=YESTERDAY), ask()] == ["0", "1", "2", "0"]
    put(db, rule("A-1", "15 days."))
    assert ask() == "3"
    monkeypatch.setattr(answer_cache, "SYSTEM", "another prompt")
    assert ask() == "4"


def test_an_error_is_not_remembered(db):
    good = reply("14", SOURCE)
    cache = Cached(db, Fake(Reply(BROKEN, []), good))
    cache.reply("x", TODAY, "a")
    assert cache.reply("x", TODAY, "a") == good
`;

const BAD_MORNING = `
import random
from datetime import date, datetime, time, timedelta
from pathlib import Path

from morning import VIET_NAM, concerns
from room import enter
from sync import everything, prepare, sync

TODAY = date(2025, 12, 10)
dice = random.Random(9)
NOTE = "INSERT INTO asked VALUES (%s, %s, 0, %s, '{}')"


def a_day(db, day: date, silent: float, usual: list[str]) -> None:
    """⟦40 invented questions between eight and five|||40 câu hỏi bịa, từ tám giờ tới năm giờ chiều⟧"""
    start = datetime.combine(day, time(), VIET_NAM)
    for _ in range(40):
        at = start + timedelta(minutes=dice.randrange(480, 1020))
        quiet = dice.random() < silent
        db.execute(NOTE, [at, "silent" if quiet else "answered",
                          [] if quiet else [dice.choice(usual)]])


def show(day: str, lines: list[str]) -> None:
    print(f"{day}, half past six:", *lines or ["(nothing)"], sep="\\n   ")


with enter() as db:
    db.execute("DROP TABLE IF EXISTS pieces, passages, jobs, asked, runs")
    sync(db, everything(), prepare(db))
    for file in ("jobs.sql", "watch.sql", "night.sql"):
        db.execute(Path(file).read_text("utf-8").encode())
    usual = ["ST24-2", "ST24-3", "ST24-5", "BLLD-98", "BLLD-113"]
    for n in range(30, 1, -1):
        a_day(db, TODAY - timedelta(days=n), 0.12, usual)

    tuesday = datetime.combine(TODAY - timedelta(days=1), time(2, 30), VIET_NAM)
    db.execute("INSERT INTO runs VALUES ('night', %s, '{}', 0)", [tuesday])
    show("Tuesday", concerns(db, TODAY - timedelta(days=1)))
    # ⟦the new scanner, the forgotten page, a file slipped in, and no night run|||máy quét mới, trang bị quên, một tệp ai lén bỏ vào, và đêm qua không chạy⟧
    a_day(db, TODAY - timedelta(days=1), 0.40, [*usual, "NB-7"])
    db.execute("INSERT INTO jobs (origin, tries, problem) VALUES "
               "('handbook/lam-them-gio.md', 3, 'ValueError')")
    db.execute("DELETE FROM passages WHERE id = 'ST26-6'")
    show("Wednesday", concerns(db, TODAY))
`;

const B5 = bai({
  so: '9.5', slug: 'rag-9-5-lab', ten: ['Lab: half past six in the morning', 'Lab: sáu rưỡi sáng'],
  h2: ['One page that says what needs a person today', 'Một trang cho biết hôm nay việc gì cần đến người'],
  moTa: 'Lab: gộp hàng đợi, nhật ký, quy định sắp hết hạn thành một bản tin sáng: chỉ in việc cần người, lúc nào cũng kèm ngày giờ để biết nó còn chạy; luật rung chuông tính bằng xác suất; bộ test cho cả chương với đồ giả: hai người thợ cùng lúc, tệp chép dở, nhật ký không lộ câu hỏi, bộ nhớ đệm theo vai; rồi một buổi sáng xấu trời được dựng lại từ đầu tới cuối.',
  lead: ['A dashboard with twelve curves is looked at in the first week, and never again. What we need is the opposite: a page that is one line long on most days, and on the others says who has to do what.', 'Bảng điều khiển mười hai đường cong được xem đúng tuần đầu tiên, rồi thôi. Ta cần điều ngược lại: một trang hầu hết các ngày chỉ có một dòng, và những ngày còn lại thì nói rõ ai phải làm gì.'],
  khoi: [
    h('1. The night and the morning', '1. Ban đêm và buổi sáng'),
    ol(['02:30 `night.py`: compare everything (Lesson 4.3). If a worker of Lesson 9.1 is just reading a file, it waits for him, up to ten minutes; then the workers wait. Files that were read well tonight leave the list of work.', '02:30 `night.py`: so lại tất cả (Bài 4.3). Nếu có người thợ của Bài 9.1 đang đọc dở một tệp thì nó đợi, tối đa mười phút; sau đó tới lượt thợ đợi. Tệp nào đêm nay đọc tốt thì ra khỏi danh sách việc.'],
      ['After that: throw out of `answer_cache` what is older than a day, and if human resources had something deleted: `VACUUM FULL`.', 'Sau đó: bỏ khỏi `answer_cache` những gì quá một ngày, và nếu phòng nhân sự có yêu cầu xoá thì `VACUUM FULL`.'],
      ['`evaluate.py` (Lesson 8.5): is the assistant still as good as yesterday, with the documents of today?', '`evaluate.py` (Bài 8.5): với tài liệu hôm nay, trợ lý còn tốt như hôm qua không?'],
      ['06:30 `morning.py`: this lab.', '06:30 `morning.py`: chính là lab này.']),
    ma('sql', MA['night.sql'].ma, 'night.sql'),
    ma('python', MA['night.py'].ma, 'night.py'),
    p('**A file that has fewer rules than yesterday stops the deletion.** The limit of Lesson 4.3 counts by folder: five rules of 56 are less than a tenth, and half a handbook would be gone in the morning. But rules that run out **stay** (Lesson 9.2). So a rule that has vanished from a file is a mistake, or a decision, and a decision has a person: she looks, and starts `uv run night.py handbook/so-tay-nhan-vien-2026.md`. Without this the old rules stay and the file stands in the report. A rule that has **moved** to another file is found in two places then; the whole run stops, writes nothing, and the report says which rule and which two files. The same command releases it, with the name of the file that has lost the rule.', '**Tệp ít quy định hơn hôm qua thì không được xoá gì.** Chốt chặn của Bài 4.3 tính theo thư mục: năm trên 56 quy định chưa tới một phần mười, và sáng ra sổ tay mất một nửa. Mà quy định hết hạn thì vẫn **ở lại** (Bài 9.2). Vậy một quy định biến khỏi tệp hoặc là lỗi, hoặc là một quyết định, và quyết định thì phải có người: người đó xem rồi chạy `uv run night.py handbook/so-tay-nhan-vien-2026.md`. Chưa ai làm vậy thì quy định cũ còn nguyên và tệp nằm trong bản tin. Một quy định **chuyển** sang tệp khác thì lúc đó có mặt ở hai nơi; cả lượt chạy dừng, chưa ghi gì, và bản tin nói rõ quy định nào, hai tệp nào. Cũng lệnh đó cho phép, kèm tên tệp vừa mất quy định.'),
    p('How a computer starts something at half past two by itself stands in [Linux & Bash](/courses/linux-bash); on Windows it is the Task Scheduler.', 'Làm sao để máy tự chạy một việc lúc hai rưỡi sáng thì có trong khoá [Linux & Bash](/courses/linux-bash); trên Windows là Task Scheduler.'),
    h('2. What the page contains', '2. Trang đó gồm những gì'),
    bang([['Line', 'Dòng'], ['Only if', 'Chỉ khi']],
      [['`silent` or `broken`: how many of how many, and before', '`silent` hoặc `broken`: bao nhiêu trên bao nhiêu, và trước đó'], ['yesterday would happen by chance on fewer than one day in 1,000 (`chance`, 28 days before)', 'chuyện hôm qua tình cờ gặp chưa tới một trong 1.000 ngày (`chance`, so với 28 ngày trước)']],
      [['no night run', 'đêm qua không chạy'], ['the last line in `runs` is older than midnight', 'dòng cuối trong `runs` cũ hơn nửa đêm']],
      [['the night run could not use a file, or has deleted something', 'ca đêm có tệp không dùng được, hoặc đã xoá thứ gì đó'], ['always; deleting is rare enough', 'lúc nào cũng báo; việc xoá đủ hiếm để báo mỗi lần']],
      [['nobody asked anything', 'không ai hỏi gì'], ['zero questions yesterday, and yesterday was no Sunday. All other signals are quiet then! (On a public holiday it rings for nothing.)', 'hôm qua không có câu nào, mà hôm qua không phải Chủ nhật. Lúc đó mọi tín hiệu khác đều im! (Ngày lễ thì nó kêu nhầm.)']],
      [['a file is not read', 'một tệp không đọc được'], ['three tries or more', 'đã thử từ ba lần']],
      [['a rule ends without a successor', 'quy định hết hạn mà chưa có bản thay'], ['within 30 days (Lesson 9.2)', 'trong vòng 30 ngày (Bài 9.2)']],
      [['a rule was quoted for the first time', 'một quy định được trích lần đầu'], ['yesterday, and never before (Lesson 9.3)', 'hôm qua, và chưa từng trước đó (Bài 9.3)']],
      [['a document is sure only until a certain day', 'tài liệu chỉ chắc tới một ngày nào đó'], ['this day is 30 days away or nearer', 'còn 30 ngày hoặc ít hơn']]),
    p('One more line comes from ourselves. Sometimes we know today that a document will be out of date: a law has been passed that changes it next March. That day belongs into a file, `data/sure_until.csv`, and not into somebody’s memory:', 'Còn một dòng nữa do chính ta ghi. Có khi hôm nay ta đã biết một tài liệu sắp cũ: một luật vừa được thông qua sẽ sửa nó vào tháng Ba tới. Ngày đó phải nằm trong một tệp, `data/sure_until.csv`, chứ không nằm trong trí nhớ của ai:'),
    ma('python', MA['sure.py'].ma, 'sure.py'),
    p('`morning.py` calls `soon`; `warned` is for the assistant, which must not sound sure when it is asked about a later day. Without the file both do nothing. (Lesson 10.2 brings the first entry, Lesson 11.4 builds `warned` in.)', '`morning.py` gọi `soon`; còn `warned` dành cho trợ lý, để nó không nói chắc nịch khi được hỏi về một ngày sau đó. Không có tệp thì cả hai không làm gì. (Bài 10.2 thêm dòng đầu tiên, Bài 11.4 gắn `warned` vào.)'),
    p('**And if `morning.py` itself does not run?** Then the page is empty as well, and everybody is happy. So it always prints a first line with date and time, also on a quiet day. No line from today means: no report, and that is an alarm.', '**Còn nếu chính `morning.py` không chạy?** Khi đó trang cũng trống, và ai cũng vui. Vì vậy dòng đầu luôn ghi ngày giờ, kể cả ngày yên ổn. Không thấy dòng của hôm nay nghĩa là chưa có bản tin, và đó là một báo động.'),
    h('3. A bad morning, ready to use', '3. Một buổi sáng xấu trời, dựng sẵn'),
    p('This program invents four quiet weeks and one bad day. It takes `concerns` and `VIET_NAM` (the time zone, seven hours before UTC) from **your** `morning.py`; with the fixed die you must get exactly the page further below.', 'Chương trình này bịa ra bốn tuần yên ổn và một ngày tồi tệ. Nó lấy `concerns` và `VIET_NAM` (múi giờ, sớm hơn UTC bảy tiếng) từ `morning.py` **của bạn**; xúc xắc đã cố định nên bạn phải ra đúng trang ở phía dưới.'),
    ma('python', BAD_MORNING, 'bad_morning.py'),
    h('4. How to mark your work', '4. Tự chấm điểm'),
    bang([['Points', 'Điểm'], ['For', 'Cho việc']],
      ['3', ['the page below comes out, and nothing on a normal day', 'ra đúng trang bên dưới, và không có dòng nào vào một ngày bình thường']],
      ['2', ['tests for the list of work: a broken file, half a file, two workers', 'test cho danh sách việc: tệp hỏng, tệp chép dở, hai người thợ']],
      ['2', ['a test that the log contains neither question nor role', 'test rằng nhật ký không chứa câu hỏi, cũng không chứa vai']],
      ['2', ['tests for the key of the cache: role, day, collection', 'test cho khoá của bộ nhớ đệm: vai, ngày, kho']],
      ['1', ['you broke three places on purpose and a test turned red each time', 'bạn cố ý phá ba chỗ và lần nào cũng có test đỏ']]),
  ],
  lab: { phut: 120, viec: [
    ['Write `morning.py` with `concerns(db, today)`: a list of lines in the order of the table; the program prints a line with date and time, then these lines (or that nothing needs you), and gives exit code 1 if there are any. A day begins at midnight, here in Viet Nam.', 'Viết `morning.py` có `concerns(db, today)`: danh sách các dòng theo thứ tự trong bảng; chương trình in một dòng ngày giờ, rồi các dòng đó (hoặc báo hôm nay không có việc), và trả mã thoát 1 nếu có dòng nào. Một ngày bắt đầu lúc nửa đêm, giờ Việt Nam.'],
    ['Write `test_upkeep.py` for `jobs.py`, `night.py`, `watch.py`, `answer_cache.py` and `morning.py`. No test needs a model.', 'Viết `test_upkeep.py` cho `jobs.py`, `night.py`, `watch.py`, `answer_cache.py` và `morning.py`. Không test nào cần mô hình.'],
    ['Then run `bad_morning.py`: a Tuesday on which everything of this chapter happens at once.', 'Rồi chạy `bad_morning.py`: một ngày thứ Ba mà mọi chuyện trong chương này xảy ra cùng lúc.'],
  ], dat: ['you have at least 8 of the 10 points in the table above.', 'bạn được ít nhất 8 trên 10 điểm trong bảng phía trên.'],
  giai: [
    ma('python', MA['morning.py'].ma, 'morning.py'),
    chay({ id: '9-5-sang', pg: true, co: [...TRO, 'jobs.sql', 'jobs.py', 'ending.py', 'watch.sql', 'watch.py', 'night.sql', 'sure.py', 'morning.py'], tep: { 'bad_morning.py': BAD_MORNING }, an: ['bad_morning.py'], lenh: 'uv run bad_morning.py' }),
    chay({ id: '9-5-test', pg: true, co: [...TRO, 'jobs.sql', 'jobs.py', 'change_model.py', 'ending.py', 'watch.sql', 'watch.py', 'answer_cache.sql', 'answer_cache.py', 'night.sql', 'night.py', 'sure.py', 'morning.py'], tep: { 'test_upkeep.py': TEST_TRONG }, lenh: 'uv run pytest -q test_upkeep.py' }),
    p('Five lines, five different jobs: the first two are for you, the third for whoever saved the file, the fourth for human resources, the last for the person who may say whether there is a rule `NB-7` at all. A page like this is read, because on the other days it is one line long.', 'Năm dòng, năm việc khác nhau: hai dòng đầu của bạn, dòng ba của người đã lưu tệp, dòng bốn của phòng nhân sự, dòng cuối của người trả lời được là có quy định nào tên `NB-7` hay không. Trang như vậy mới có người đọc, vì những ngày khác nó chỉ có một dòng.'),
    p('(The weeks are invented, with a die that gives 12% silence, and 40% on the last day. How your real days look, nobody can tell you in advance: let it run for four weeks before you trust the bell.)', '(Các tuần này là bịa, dùng xúc xắc cho 12% im lặng, và 40% ở ngày cuối. Ngày thật của bạn ra sao thì không ai nói trước được: cho nó chạy bốn tuần rồi hãy tin cái chuông.)')] },
  tu: [['runbook', 'For every alarm: who does what.', 'Mỗi báo động ghi sẵn: ai làm gì.', 'sổ tay xử lý'], ['dead man’s switch', 'An alarm that rings because nothing comes any more.', 'Chuông kêu vì không còn thấy gì tới nữa.', 'chuông báo khi im bặt']],
  chot: [['“Nothing needs you today”, with date and time, is the best report.', '“Hôm nay không có việc”, kèm ngày giờ, là bản tin hay nhất.'], ['Every line needs somebody who can do something about it.', 'Mỗi dòng phải có người làm được gì đó với nó.'], ['No questions at all is an alarm as well.', 'Không có câu hỏi nào cũng là một báo động.']],
  lien: [[['Observability & Monitoring', 'Observability & Monitoring'], ['When one page is no longer enough.', 'Khi một trang không còn đủ.'], '/courses/observability-monitoring']],
});

const B6 = quiz({
  so: '9.6', slug: 'rag-9-6-quiz', ten: ['Chapter 9 quiz', 'Kiểm tra Chương 9'],
  moTa: '10 câu: hàng đợi trong PostgreSQL, việc của ca đêm, đổi mô hình embedding, hết hiệu lực và xoá, dòng chết trên đĩa, ghi nhật ký gì, khi nào rung chuông, khoá của bộ nhớ đệm, câu gần giống, hoá đơn.',
  lead: ['Ten questions about the time after the first day.', 'Mười câu về quãng thời gian sau ngày đầu tiên.'],
  tuKiem: [['A changed file is live within minutes, a broken one does no harm.', 'Tệp vừa sửa có hiệu lực sau vài phút, tệp hỏng thì không gây hại.'], ['I could prove that a name is gone.', 'Tôi chứng minh được một cái tên đã biến mất.'], ['I know what a month costs, and what it depends on.', 'Tôi biết một tháng tốn bao nhiêu và phụ thuộc vào gì.']],
  vt: [2, 0, 3, 1, 1, 3, 0, 2, 3, 1],
  cau: [
    [['A file is saved five times in one minute. How many jobs stand in our list?', 'Một tệp được lưu năm lần trong một phút. Trong danh sách có mấy việc?'], [['One, because the file is the primary key', 'Một, vì tên tệp là khoá chính'], ['Five, and four of them find no change', 'Năm, và bốn việc trong đó không thấy gì đổi'], ['None until the night run begins', 'Chưa có, phải đợi tới lượt chạy đêm'], ['Two, the first and the last one', 'Hai, lần đầu và lần cuối']], ['`ON CONFLICT (origin) DO UPDATE`: the line is there already and only gets a new time.', '`ON CONFLICT (origin) DO UPDATE`: dòng đó có sẵn rồi, chỉ được ghi lại giờ mới.']],
    [['Why does the night run stay, although changes come in within minutes?', 'Thay đổi đã vào trong vài phút, sao vẫn giữ lượt chạy đêm?'], [['It finds what nobody has announced', 'Nó tìm ra những gì không ai báo'], ['It calculates vectors more exactly', 'Nó tính vector chính xác hơn'], ['PostgreSQL deletes the queue every night', 'PostgreSQL xoá hàng đợi mỗi đêm'], ['Workers are not allowed to write rules', 'Thợ không được phép ghi quy định']], ['Lost messages, deleted files, a changed recipe: only a comparison of everything shows them.', 'Tin báo bị mất, tệp bị xoá, công thức đã đổi: chỉ khi so lại tất cả mới thấy.']],
    [['Half of the vectors come from the new embedding model, half from the old one. What happens?', 'Nửa số vector từ mô hình embedding mới, nửa từ mô hình cũ. Chuyện gì xảy ra?'], [['Five results each time, but worse ones for both', 'Lần nào cũng đủ năm kết quả, nhưng dở hơn với cả hai'], ['PostgreSQL reports different dimensions', 'PostgreSQL báo khác số chiều'], ['The new vectors always come first', 'Vector mới luôn đứng đầu'], ['Nothing, distances are the same in all models', 'Không sao, khoảng cách ở mô hình nào cũng như nhau']], ['11 and 16 of 28, without any message. Fill a second column and exchange once.', '11 và 16 trên 28, không một lời báo. Hãy điền cột thứ hai rồi tráo một lần.']],
    [['The handbook of 2024 has ended. What do we do with its rules?', 'Sổ tay 2024 đã hết hiệu lực. Làm gì với các quy định của nó?'], [['Keep them, with their last day', 'Giữ lại, kèm ngày cuối cùng'], ['Delete them, so that nobody quotes them', 'Xoá đi để không ai trích nữa'], ['Overwrite them with the text of 2026', 'Ghi đè bằng chữ của bản 2026'], ['Move them behind the new ones in the prompt', 'Xếp chúng sau bản mới trong lời hỏi']], ['Somebody may ask about 2025. For today the sieve leaves them out.', 'Có thể có người hỏi về năm 2025. Còn với hôm nay thì cái sàng đã bỏ chúng ra.']],
    [['You have run `DELETE` for a person’s rows. Where may the name still be?', 'Bạn đã chạy `DELETE` các dòng của một người. Cái tên còn có thể ở đâu?'], [['In the files of the table, until it is written anew', 'Trong tệp của bảng, cho tới khi bảng được viết lại'], ['Nowhere, that is what DELETE means', 'Không đâu cả, DELETE nghĩa là vậy'], ['Only in the memory of the browser', 'Chỉ trong bộ nhớ của trình duyệt'], ['In the primary key of the other rows', 'Trong khoá chính của các dòng khác']], ['And in caches, logs, question lists and backups. That is why Lesson 9.2 has a list.', 'Và trong bộ nhớ đệm, nhật ký, bộ câu hỏi, bản sao lưu. Vì thế Bài 9.2 mới có một danh sách.']],
    [['Which of these does our log **not** contain?', 'Nhật ký của ta **không** chứa thứ nào?'], [['The question', 'Câu hỏi'], ['The ids of the quoted rules', 'Mã các quy định đã trích'], ['The time of each step', 'Thời gian từng bước'], ['How many sentences were dropped', 'Số câu đã bị bỏ']], ['A question can tell more about somebody than a name. Ask people for permission instead.', 'Câu hỏi có khi nói về một người nhiều hơn cả cái tên. Muốn đọc thì hãy xin phép.']],
    [['Usually 12% are silent. Yesterday 7 of 40 were. What do you do?', 'Bình thường 12% câu bị im lặng. Hôm qua là 7 trên 40. Bạn làm gì?'], [['Nothing; this happens every few days by chance', 'Không gì cả; vài ngày lại tình cờ gặp một lần'], ['Ring the bell, because 17.5% is more than 12%', 'Rung chuông, vì 17,5% lớn hơn 12%'], ['Take a larger model', 'Đổi sang mô hình lớn hơn'], ['Delete the log and start again', 'Xoá nhật ký rồi ghi lại từ đầu']], ['Calculate how often chance alone does this: about one day in five.', 'Tính xem riêng tình cờ thì bao lâu gặp một lần: chừng năm ngày một lần.']],
    [['Somebody leaves the role out of the key of the answer cache. What is the first damage?', 'Có người bỏ vai ra khỏi khoá của bộ nhớ đệm câu trả lời. Hỏng gì trước tiên?'], [['A driver may read an answer for human resources', 'Tài xế có thể đọc câu trả lời dành cho phòng nhân sự'], ['Every question goes to the model twice', 'Câu nào cũng phải hỏi mô hình hai lần'], ['The answers have no sources any more', 'Câu trả lời không còn nguồn'], ['The cache never finds anything', 'Bộ nhớ đệm không tìm thấy gì nữa']], ['The cache stands before the search and its sieve; nobody checks after it.', 'Bộ nhớ đệm đứng trước khâu tìm và cái sàng; sau nó không còn ai kiểm.']],
    [['Why is “similar enough, so take the old answer” dangerous?', 'Vì sao “đủ giống thì lấy câu cũ” lại nguy hiểm?'], [['One changed word can turn the answer round', 'Đổi một chữ là đáp án có thể đảo ngược'], ['Vectors cannot be compared with each other', 'Không so được hai vector với nhau'], ['It takes longer than asking the model', 'Lâu hơn cả hỏi mô hình'], ['Similar questions never come up', 'Không bao giờ có hai câu gần giống nhau']], ['“May I work overtime?” and “Do I have to work overtime?” were the most similar pair of all.', '“Có được làm thêm giờ không?” và “Có bắt buộc làm thêm giờ không?” là cặp giống nhau nhất trong cả bảng.']],
    [['40 questions a day. Somebody offers to build a cache in two weeks. What do you look at first?', 'Mỗi ngày 40 câu. Có người đề nghị xây bộ nhớ đệm trong hai tuần. Bạn xem gì trước?'], [['What a month costs today', 'Hiện một tháng tốn bao nhiêu'], ['Which database is the fastest for it', 'Cơ sở dữ liệu nào nhanh nhất cho việc đó'], ['How many vectors fit into memory', 'Bộ nhớ chứa được bao nhiêu vector'], ['Whether the judge can be left out', 'Có bỏ được giám khảo không']], ['About 20 cents. The work would never pay for itself.', 'Khoảng 20 xu. Công bỏ ra không bao giờ bù lại được.']],
  ],
});

export default [B1, B2, B3, B4, B5, B6];
