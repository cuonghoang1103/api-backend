/** Chương 6, Lab 6 và bài kiểm. Bộ chấm chạy thật (30/12/2026): FastAPI 0.168.4, SQLAlchemy 2.1.10, httpx2, PostgreSQL 18. */
import fs from 'node:fs';
import { bai, h, p, ul, bang, bay, hinh, ma, chay, phaiRa, quiz } from './_chung.mjs';

const LG = (t) => fs.readFileSync(new URL(`./_du-lieu/lab6/a/${t}`, import.meta.url), 'utf8');
const TEP6 = ['tables.py', 'main.py', 'worker.py'];
const CHAM = chay({ id: '6-5-cham', o: '6-5-lab', motLan: true, co: ['world.py', 'pg.py', 'stock.py', 'check_lab6.py'], tep: Object.fromEntries(TEP6.map((t) => [t, LG(t)])), lenh: 'uv run check_lab6.py' });
const SO_LOI = 60;

const B5 = bai({
  so: '6.5', slug: 'fa-6-5-lab', ten: ['Lab 6: no message gets lost', 'Lab 6: không tin nào bị mất'],
  h2: ['Somebody is pulling plugs', 'Có người đang rút phích'],
  moTa: 'Dựng một hộp thư đi (outbox): báo cho công ty đối tác từng đơn đã giao, trong khi đối tác lúc lỗi, lúc im lặng, lúc xin yên, còn bộ chấm thì giết máy chủ và worker của bạn giữa chừng. Cuối đêm đếm: bao nhiêu tin mất, bao nhiêu tin thành hai.',
  lead: ['The shop chain “Lá Sen” wants to know at once when one of its parcels has arrived; it then pays out the money. A message that gets lost costs a shop its money. A message that counts twice pays it twice. The marker plays the partner, and it is not a nice one. It also has a second job: it goes through your machine room and pulls plugs.', 'Chuỗi cửa hàng “Lá Sen” muốn biết ngay khi đơn của họ tới nơi, để họ trả tiền cho tiệm. Tin bị mất thì tiệm mất tiền. Tin bị tính hai lần thì tiệm được trả hai lần. Bộ chấm đóng vai đối tác, mà là một đối tác chẳng dễ chịu gì. Nó còn kiêm việc thứ hai: đi dạo trong phòng máy của bạn và rút phích.'],
  khoi: [
    h('1. The idea', '1. Ý tưởng'),
    hinh(`
 driver ──▶ API ──┬─ parcels:  delivered ┐ one
                  └─ your box: a message ┘ transaction
                            │
              worker ◀──────┘        ┌──────────────┐
                 │   POST /events    │   partner    │
                 └──────────────────▶│ 200 503 429  │
                    Idempotency-Key  │ … or silence │
                                     └──────────────┘
`, `
 tài xế ──▶ API ──┬─ parcels:    delivered ┐ một
                  └─ hộp thư đi: một tin   ┘ giao dịch
                            │
              worker ◀──────┘        ┌──────────────┐
                 │   POST /events    │   đối tác    │
                 └──────────────────▶│ 200 503 429  │
                    Idempotency-Key  │ … hoặc im re │
                                     └──────────────┘
`),
    p('Nobody can promise “exactly once” across two companies: if the answer gets lost, you do not know whether the message arrived. So you promise two smaller things. **It goes out until somebody says yes**, and **each attempt carries the same key**. The partner writes the keys down and pays only for new ones. Together this is as good as exactly once.', 'Giữa hai công ty thì không ai hứa được “đúng một lần”: câu trả lời bị lạc là bạn không biết tin đã tới hay chưa. Vậy bạn hứa hai điều nhỏ hơn. **Gửi cho tới khi có người nói được rồi**, và **lần thử nào cũng mang cùng một khoá**. Đối tác ghi các khoá lại và chỉ trả tiền cho khoá mới. Hai điều ấy gộp lại thì tốt ngang với đúng một lần.'),
    h('2. What must be there', '2. Phải có những gì'),
    p('A new folder, `uv run fresh.py 6-5-lab`, with three files:', 'Một thư mục mới, `uv run fresh.py 6-5-lab`, gồm ba tệp:'),
    ul(['`tables.py` with `metadata`: the table `parcels` with at least `code`, `sender`, `depot`, `cod`, `status`; and your outbox, as you like it.', '`tables.py` có `metadata`: bảng `parcels` ít nhất gồm `code`, `sender`, `depot`, `cod`, `status`; và hộp thư đi, dựng thế nào tuỳ bạn.'],
      ['`main.py` with `app`. No login this time, so that you can concentrate on the messages.', '`main.py` có `app`. Lần này không có đăng nhập, để bạn dồn sức cho các tin nhắn.'],
      ['`worker.py`: `uv run worker.py` works until it is killed. Several may run at the same time.', '`worker.py`: `uv run worker.py` chạy cho tới khi bị giết. Có thể có vài cái chạy cùng lúc.']),
    bang([['Question', 'Câu hỏi'], ['Good answer', 'Câu trả lời tốt'], ['Refusals', 'Từ chối']],
      ['`GET /v1/health`', '`{"ok": true}`', ''],
      ['`POST /v1/parcels/{code}/delivered`', '`{"code", "status"}`', '404, 409'],
      ['`POST /v1/parcels/{code}/returned`', '`{"code", "status"}`', '404, 409'],
      ['`GET /v1/events`', ['a list, also with `?state=`', 'một danh sách, có thể kèm `?state=`'], ''],
      ['`POST /v1/events/{id}/retry`', '202', '404, 409']),
    ul(['**The two buttons** need a parcel that is `on_truck`; otherwise 409. Whoever presses the **same** button again gets 200 and the same answer, but no second event. Each parcel has at most one event.', '**Hai cái nút** cần đơn đang `on_truck`; không thì 409. Ai bấm lại **đúng** nút đó thì nhận 200 và câu trả lời y như cũ, nhưng không có sự kiện thứ hai. Mỗi đơn có nhiều nhất một sự kiện.'],
      ['**Status and event:** both or neither, whatever happens. The API itself never calls the partner.', '**Trạng thái và sự kiện:** có cả hai hoặc không có gì, dù chuyện gì xảy ra. API không bao giờ tự gọi đối tác.'],
      ['**An event in the list:** `id`, `code`, `kind` (`delivered`, `returned`), `state` (`waiting`, `done`, `dead`), `tries`, `error` (a short text in **your** words, `null` when done).', '**Một sự kiện trong danh sách:** `id`, `code`, `kind` (`delivered`, `returned`), `state` (`waiting`, `done`, `dead`), `tries`, `error` (một câu ngắn bằng lời **của bạn**, xong thì là `null`).']),
    h('3. What the worker does', '3. Worker làm gì'),
    p('It gets two environment variables: `PARTNER`, the address, and `WAIT`, the first pause in seconds (without it: 60). A new event goes out within two seconds:', 'Nó nhận hai biến môi trường: `PARTNER` là địa chỉ, `WAIT` là khoảng nghỉ đầu tiên tính bằng giây (không có thì 60). Sự kiện mới phải được gửi trong vòng hai giây:'),
    ma('text', `
POST {PARTNER}/events
Idempotency-Key: ⟦one per event, the same for every attempt|||mỗi sự kiện một khoá, lần thử nào cũng như nhau⟧

{"code": "SM-2001", "kind": "delivered", "cod": 45000, "at": "2026-12-24T09:30:00+00:00"}
`, ''),
    p('These four fields and nothing else. `at` is the moment of the button, with a time zone.', 'Bốn trường này, không gì khác. `at` là lúc bấm nút, có múi giờ.'),
    bang([['The partner says', 'Đối tác nói'], ['You', 'Bạn']],
      ['2xx', '`done`'],
      ['400, 404, 410, 422', ['`dead` at once', '`dead` ngay']],
      [['everything else, no connection, or 2 seconds of silence', 'mọi thứ khác, không nối được, hoặc im lặng 2 giây'], ['try again: pauses of at least `WAIT`, then 2, 4, 8 times that, at most a second more; after the fifth attempt `dead`', 'thử lại: nghỉ ít nhất `WAIT`, rồi gấp 2, 4, 8 lần, dư nhiều nhất một giây; sau lần thứ năm thì `dead`']],
      ['429, `Retry-After: 3`', ['the same, but not before 3 seconds', 'như trên, nhưng chưa tới 3 giây thì chưa quay lại']]),
    ul(['**While waiting for the partner** no transaction is open.', '**Trong lúc chờ đối tác** không có giao dịch nào mở.'],
      ['**If a worker dies** in the middle of a call, another takes over the event within ten seconds. The attempt counts in `tries`.', '**Worker chết** giữa một cuộc gọi thì worker khác nhận lại sự kiện trong vòng mười giây. Lần thử đó vẫn được tính vào `tries`.'],
      ['**If nobody dies**, two workers never send the same attempt, and after a 2xx the event does not go out again.', '**Không ai chết** thì không có hai worker nào gửi trùng cùng một lần thử, và đã nhận 2xx thì sự kiện không được gửi nữa.'],
      ['**`retry`** brings a dead event back with five fresh attempts and the old key; for others 409.', '**`retry`** làm sự kiện đã chết sống lại với năm lần thử mới và khoá cũ; sự kiện khác thì 409.']),
    h('4. The marker and the points', '4. Bộ chấm và thang điểm'),
    p('`check_lab6.py` **empties the database of this folder**, starts your worker itself, and takes about a minute. In the last group sixty parcels are reported while about once a second the server or a worker is killed. The driver presses again until there is an answer.', '`check_lab6.py` **xoá sạch cơ sở dữ liệu của thư mục này**, tự bật worker của bạn, và mất chừng một phút. Ở nhóm cuối, sáu mươi đơn được báo trong lúc cứ khoảng mỗi giây máy chủ hoặc một worker bị giết. Tài xế cứ bấm lại cho tới khi có câu trả lời.'),
    bang([['What', 'Phần'], ['Who marks', 'Ai chấm'], ['Points', 'Điểm']],
      [['Thirteen groups, 5 points each', 'Mười ba nhóm, mỗi nhóm 5 điểm'], '`check_lab6.py`', '65'],
      [['`plugs.md`: a list of all moments at which the plug can be pulled, from the button to `done`; for each one: what is in the tables, and who tidies up?', '`plugs.md`: danh sách mọi thời điểm có thể bị rút phích, từ lúc bấm nút tới `done`; mỗi thời điểm: trong bảng đang có gì, và ai dọn?'], ['a person', 'một người khác'], '15'],
      [['`test_outbox.py`: a test of your own that turns red when status and event are saved in two commits', '`test_outbox.py`: một test của riêng bạn, đỏ lên khi trạng thái và sự kiện được lưu bằng hai lần commit'], ['a person', 'một người khác'], '10'],
      [['The code: can one see the three steps claim, call, result?', 'Phần mã: có nhìn ra ba bước nhận, gọi, kết quả không?'], ['a person', 'một người khác'], '10']),
    p(`How far to trust it: two solutions of different build (threads and one message at a time; \`async\` and eight at a time) both get 65, and ${SO_LOI} mistakes that we planted ourselves, one after the other, all lose points. No stranger has tried it yet. The big night is a game of dice: a rare mistake may slip through once. Run it three times before you believe it.`, `Tin nó tới đâu: hai lời giải dựng khác kiểu nhau (luồng thường, mỗi lần một tin; \`async\`, mỗi lần tám tin) đều đủ 65 điểm, và ${SO_LOI} lỗi do chính chúng tôi cài vào lần lượt từng cái đều mất điểm. Chưa có người lạ nào thử nó. Đêm cuối là trò gieo xúc xắc: một lỗi hiếm có thể lọt một lần. Hãy chạy ba lượt rồi hẵng tin.`),
    phaiRa(CHAM),
    bay(['green on the good days', 'chỉ xanh vào ngày đẹp trời'], 'If the first five groups are green and the last three red, you have built what most companies have in production: it works as long as nothing happens. Start with `plugs.md`, not with the code. Whoever has the list can read off the three steps from it.', 'Nếu năm nhóm đầu xanh mà ba nhóm cuối đỏ thì bạn đã dựng đúng thứ mà phần lớn công ty đang chạy: nó chạy tốt chừng nào chưa có chuyện gì. Hãy bắt đầu từ `plugs.md`, đừng bắt đầu từ mã. Có danh sách đó rồi thì đọc ra được ngay ba bước.'),
    h('Stuck?', 'Bí à?'),
    bang([['Red group', 'Nhóm đỏ'], ['Look at', 'Xem lại']],
      [['both or neither', 'cả hai hoặc không'], ['Lesson 6.2, part 2: how many `commit()` does the button have?', 'Bài 6.2, mục 2: cái nút có mấy lần `commit()`?']],
      [['pressed eight times', 'bấm tám lần'], ['Lesson 4.5: lock the line, or put the condition into the `UPDATE`', 'Bài 4.5: khoá dòng, hoặc đưa điều kiện vào `UPDATE`']],
      [['growing pauses, five attempts', 'nghỉ ngày một dài, năm lần thử'], ['Lesson 6.4, part 3', 'Bài 6.4, mục 3']],
      [['says nothing at all', 'không nói gì cả'], ['`httpx2.post(…, timeout=2)`; and which exception comes then?', '`httpx2.post(…, timeout=2)`; và lúc đó ngoại lệ nào hiện ra?']],
      [['dies in the middle', 'chết giữa chừng'], ['the lease in Lesson 6.4: longer than one call, shorter than ten seconds', 'thời hạn thuê ở Bài 6.4: dài hơn một cuộc gọi, ngắn hơn mười giây']],
      [['your worker.py has ended by itself', 'worker.py tự kết thúc'], ['start it by hand: `uv run worker.py`, and read the last line', 'bật nó bằng tay: `uv run worker.py`, rồi đọc dòng cuối']]),
  ],
  lab: { phut: 180, viec: [
    ['Write `plugs.md` first: button, commit, claim, call, answer, result. What happens if the light goes out between two of them?', 'Viết `plugs.md` trước: bấm nút, commit, nhận việc, gọi, trả lời, ghi kết quả. Đèn tắt giữa hai bước thì sao?'],
    ['Build `tables.py` and `main.py` until the first three groups are green.', 'Dựng `tables.py` và `main.py` cho tới khi ba nhóm đầu xanh.'],
    ['Then `worker.py`, at first without retries; then the table of answers, line by line.', 'Rồi tới `worker.py`, lúc đầu chưa cần thử lại; sau đó làm bảng câu trả lời, từng dòng một.'],
    ['Run the marker three times in a row.', 'Chạy bộ chấm ba lượt liền.'],
  ], dat: ['65 of 65 from the machine, three times in a row, and a person has read your list of plugs.', 'đủ 65 trên 65 của máy, ba lượt liền, và có người đã đọc danh sách rút phích của bạn.'],
  giai: [p('One of many ways: three steps, two commits, a lease of eight seconds. The key is drawn once and lies in the row, so it survives every death. The second solution uses the random `id` of the event as its key and derives the state from two times, `sent` and `dead`.', 'Một trong nhiều cách: ba bước, hai lần commit, thời hạn thuê tám giây. Khoá được sinh một lần và nằm trong dòng, nên sống qua mọi cái chết. Lời giải thứ hai lấy luôn `id` ngẫu nhiên của sự kiện làm khoá, và suy ra trạng thái từ hai mốc giờ `sent` và `dead`.'), { ve: CHAM.ve }] },
  tu: [['outbox', 'A table with messages that still have to go out, written in the same transaction as the change.', 'Bảng chứa các tin còn phải gửi đi, ghi trong cùng giao dịch với thay đổi.', 'hộp thư đi'], ['idempotency key', 'A number by which the receiver recognises a repetition.', 'Con số giúp bên nhận nhận ra tin lặp lại.', 'khoá chống lặp']],
  chot: [['Nothing lost: write it down before you say yes.', 'Không mất: ghi xuống rồi mới gật đầu.'], ['Nothing doubled: the same key, and a receiver who remembers it.', 'Không đôi: cùng một khoá, và bên nhận biết nhớ.'], ['Test the bad days; the good ones look after themselves.', 'Hãy thử những ngày xấu trời; ngày đẹp thì tự nó ổn.']],
  nguon: [['Stripe: Idempotent requests', ['How a payment company asks for such keys.', 'Một công ty thanh toán đòi loại khoá này ra sao.'], 'https://docs.stripe.com/api/idempotent_requests'], ['microservices.io: Transactional outbox', ['The pattern and its relatives.', 'Khuôn mẫu này và họ hàng của nó.'], 'https://microservices.io/patterns/data/transactional-outbox.html']],
  lien: [[['Background Jobs 6.2', 'Background Jobs 6.2'], ['The same pattern in Node, with a real queue behind it.', 'Cùng khuôn mẫu này viết bằng Node, phía sau là hàng đợi thật.'], '/courses/background-jobs/learn?lessonSlug=job-6-2-outbox'], [['Background Jobs 6.1', 'Background Jobs 6.1'], ['Why writing to two places is so hard.', 'Vì sao ghi vào hai nơi lại khó đến vậy.'], '/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write']],
});

const B6 = quiz({
  so: '6.6', slug: 'fa-6-6-quiz', ten: ['Chapter 6 quiz', 'Kiểm tra Chương 6'],
  moTa: '10 câu: số 200 trước khi việc xong, việc thứ ba biến mất, session đóng muộn, bốn mươi luồng, SKIP LOCKED, đồng hồ trong ba worker, dấu và việc trong một giao dịch, lỗi vĩnh viễn, đếm trước khi làm, khoá chống lặp.',
  lead: ['Ten small situations behind the answer, where nobody is watching.', 'Mười tình huống nhỏ ở phía sau câu trả lời, nơi không ai nhìn.'],
  tuKiem: [['My Lab 6 has 65 points, three times in a row.', 'Lab 6 của tôi được 65 điểm, ba lượt liền.'], ['I can say at which moments my worker may die, and who tidies up.', 'Tôi nói được worker của mình có thể chết ở những lúc nào, và ai dọn.'], ['I know where I see dead jobs, and how I start one again.', 'Tôi biết xem các việc đã chết ở đâu, và làm lại một việc bằng cách nào.']],
  vt: [2, 0, 3, 1, 0, 3, 2, 1, 3, 0],
  cau: [
    [['A route does `tasks.add_task(send, address)` and answers 200. Then `send` raises an exception. What does the caller see?', 'Một đường gọi `tasks.add_task(send, address)` rồi trả 200. Sau đó `send` ném ngoại lệ. Bên gọi thấy gì?'], [['200, for the answer had already gone out', '200, vì câu trả lời đã đi trước rồi'], ['500, FastAPI waits for the tasks', '500, FastAPI chờ các việc nền'], ['200, and a second answer with the error', '200, rồi một câu trả lời thứ hai kèm lỗi'], ['202, since something is still open', '202, vì còn việc dang dở']], ['The error only stands in the log. Lesson 6.1.', 'Lỗi chỉ nằm trong nhật ký. Bài 6.1.']],
    [['Three tasks hang on one answer, and the second fails. What becomes of the third?', 'Ba việc nền treo vào một câu trả lời, việc thứ hai hỏng. Việc thứ ba ra sao?'], [['It never runs', 'Nó không bao giờ chạy'], ['It runs, each task stands alone', 'Nó vẫn chạy, mỗi việc độc lập'], ['It runs after the second has been tried again', 'Nó chạy sau khi việc thứ hai được thử lại'], ['It runs with the next request', 'Nó chạy cùng yêu cầu kế tiếp']], ['The list is worked through in one go; an exception ends it. Lesson 6.1.', 'Danh sách được làm một mạch; có ngoại lệ là dừng. Bài 6.1.']],
    [['A background task takes 20 seconds, and the route uses the usual `Depends(get_db)`. What does that mean for the pool?', 'Một việc nền mất 20 giây, và đường đó dùng `Depends(get_db)` bình thường. Với bể kết nối thì sao?'], [['The session stays open for 20 seconds more', 'Session bị giữ mở thêm 20 giây'], ['Nothing, it was closed before the answer', 'Không sao, nó đã đóng trước khi trả lời'], ['The task gets a connection of its own', 'Việc nền được cấp một kết nối riêng'], ['The pool grows by one for that time', 'Bể to thêm một chỗ trong lúc đó']], ['The part behind `yield` comes after the tasks; `scope="function"` closes earlier. Lesson 6.1.', 'Phần sau `yield` chạy sau các việc nền; `scope="function"` thì đóng sớm hơn. Bài 6.1.']],
    [['A hundred `def` tasks of one second each have just been started. Why does `/hello` suddenly take seconds?', 'Một trăm việc nền viết bằng `def`, mỗi việc một giây, vừa được khởi động. Vì sao `/hello` bỗng mất mấy giây?'], [['They share the forty threads with the routes', 'Chúng dùng chung bốn mươi luồng với các đường'], ['Python starts a new process for each task', 'Python mở một tiến trình mới cho mỗi việc'], ['The answers wait until all tasks are done', 'Các câu trả lời chờ tới khi mọi việc xong'], ['The database is locked for that time', 'Cơ sở dữ liệu bị khoá trong lúc đó']], ['“In the background” is the same process. Lesson 6.1.', '“Chạy nền” vẫn là tiến trình đó. Bài 6.1.']],
    [['Two workers run `SELECT … WHERE done IS NULL ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED` at the same time. What do they get?', 'Hai worker cùng lúc chạy `SELECT … WHERE done IS NULL ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED`. Chúng nhận được gì?'], [['Two different jobs', 'Hai việc khác nhau'], ['The same job, twice', 'Cùng một việc, hai lần'], ['One gets the job, the other an error', 'Một bên được việc, bên kia nhận lỗi'], ['One waits until the other has finished', 'Một bên chờ bên kia làm xong']], ['The second does not wait at a locked line but takes the next. Lesson 6.2.', 'Người thứ hai không chờ ở dòng bị khoá mà lấy dòng kế. Bài 6.2.']],
    [['The app starts an APScheduler in `lifespan` and runs with `--workers 4` on two servers. How often does the 7 o’clock mail go out?', 'Ứng dụng bật APScheduler trong `lifespan`, chạy `--workers 4` trên hai máy chủ. Lá thư bảy giờ đi mấy lần?'], [['Eight times', 'Tám lần'], ['Once', 'Một lần'], ['Twice, once per server', 'Hai lần, mỗi máy chủ một lần'], ['Four times, once per worker number', 'Bốn lần, mỗi số worker một lần']], ['Each process has its own clock: 4 × 2. Lesson 6.3.', 'Mỗi tiến trình có đồng hồ riêng: 4 × 2. Bài 6.3.']],
    [['The mark “done for today” is committed first, then the letters are written. The program dies in between. What happens at the next start?', 'Dấu “hôm nay đã làm” được commit trước, rồi mới viết thư. Chương trình chết ở giữa. Lần chạy sau thì sao?'], [['Nothing: the letters are missing for good', 'Không gì cả: các lá thư mất hẳn'], ['The letters are written now', 'Lúc này các lá thư mới được viết'], ['The mark is written a second time', 'Dấu được ghi lần thứ hai'], ['The database removes the mark by itself', 'Cơ sở dữ liệu tự gỡ dấu đó đi']], ['Mark and work belong in one transaction. Lesson 6.3.', 'Dấu và việc phải nằm trong một giao dịch. Bài 6.3.']],
    [['The partner answers a job with 422. What should the worker do?', 'Đối tác trả 422 cho một việc. Worker nên làm gì?'], [['Give it up and show it to a human', 'Bỏ cuộc và đưa cho người xem'], ['Try again in one minute', 'Một phút nữa thử lại'], ['Try again until it works', 'Thử lại tới khi được'], ['Delete the job, it was wrong', 'Xoá việc đó đi, vì nó sai']], ['The same message will be just as wrong tomorrow. Lesson 6.4.', 'Vẫn tin nhắn đó thì mai cũng sai y vậy. Bài 6.4.']],
    [['One job needs so much memory that the system kills the worker. `tries` is increased after the work. What do you see?', 'Có một việc ngốn bộ nhớ tới mức hệ điều hành giết worker. `tries` chỉ tăng sau khi làm xong. Bạn sẽ thấy gì?'], [['Repeated crashes, tries stays 0', 'Lặp lỗi, tries vẫn là 0'], ['After five attempts the job is dead', 'Sau năm lần thử thì việc đó chết'], ['The `except` writes down the error', '`except` ghi lại lỗi đó'], ['The job is skipped by `SKIP LOCKED`', '`SKIP LOCKED` bỏ qua việc đó']], ['Count first and commit, then work. Lesson 6.4.', 'Đếm trước và commit, rồi mới làm. Bài 6.4.']],
    [['Your message arrived, but the answer was lost, so you send it again. What keeps the partner from paying twice?', 'Tin của bạn đã tới, nhưng câu trả lời bị lạc, nên bạn gửi lại. Điều gì giữ cho đối tác không trả tiền hai lần?'], [['The same `Idempotency-Key` as before', '`Idempotency-Key` giống hệt lần trước'], ['A new key for each attempt', 'Khoá mới cho mỗi lần thử'], ['The time in the field `at`', 'Giờ ghi trong trường `at`'], ['HTTP itself removes repetitions', 'Bản thân HTTP loại các tin lặp']], ['You promise “at least once”, the key makes “once” of it. Lesson 6.5.', 'Bạn hứa “ít nhất một lần”, cái khoá biến nó thành “một lần”. Bài 6.5.']],
  ],
});

export default [B5, B6];
