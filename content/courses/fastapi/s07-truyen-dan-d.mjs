/** Chương 7, Lab 7 và bài kiểm. Bộ chấm chạy thật (30/12/2026): FastAPI 0.168.4, Starlette 1.11.2, Uvicorn 0.58.0, httpx2. */
import fs from 'node:fs';
import { bai, h, p, ul, bang, bay, hinh, ma, chay, phaiRa, quiz } from './_chung.mjs';

const LG = (t) => fs.readFileSync(new URL(`./_du-lieu/lab7/a/${t}`, import.meta.url), 'utf8');
const CHAM = chay({ id: '7-6-cham', o: '7-6-lab', motLan: true, co: ['check_lab7.py'], tep: { 'main.py': LG('main.py') }, lenh: 'uv run check_lab7.py' });
const SO_LOI = 60;

const B6 = bai({
  so: '7.6', slug: 'fa-7-6-lab', ten: ['Lab 7: a stream that survives a broken connection', 'Lab 7: luồng dữ liệu sống sót khi đứt kết nối'],
  h2: ['The phone goes into the lift', 'Chiếc điện thoại đi vào thang máy'],
  moTa: 'Tách người viết khỏi người đọc: câu trả lời của mô hình được sinh và đánh số ở máy chủ, còn điện thoại rớt mạng bao nhiêu lần cũng quay lại đúng từ tiếp theo. Không ai nghe nữa thì cắt mô hình. Bộ chấm đóng cả vai mô hình lẫn chiếc điện thoại mất sóng.',
  lead: ['A customer asks the assistant of Sao Mai Express, the answer begins to flow, and then the lift door closes. In Lesson 7.3 that was the end: the line breaks, the model stops, and whoever comes back has to ask again, wait again, and you pay again. In this lab the answer goes on writing while the customer is in the lift. When they come out, they get the next word, not the first one.', 'Khách hỏi trợ lý của Sao Mai Express, câu trả lời bắt đầu chảy ra, rồi cửa thang máy đóng lại. Ở Bài 7.3 thì tới đó là hết: đường dây đứt, mô hình dừng, ai quay lại thì phải hỏi lại, chờ lại, và bạn trả tiền lại. Trong lab này, câu trả lời vẫn được viết tiếp trong lúc khách ở trong thang máy. Khi ra ngoài, họ nhận từ kế tiếp, không phải từ đầu tiên.'],
  khoi: [
    h('1. The idea', '1. Ý tưởng'),
    hinh(`
 POST /v1/answers ──▶ writer ◀── words ── model
                        │ appends
                        ▼
        1 Đơn │ 2 SM-2052 │ 3 đang │ 4 ở │ …
                        ▲       ▲
      reader after 0 ───┘       └─── reader after 3
        (first tab)               (out of the lift)
`, `
 POST /v1/answers ──▶ người viết ◀── từng từ ── mô hình
                        │ ghi nối vào
                        ▼
        1 Đơn │ 2 SM-2052 │ 3 đang │ 4 ở │ …
                        ▲       ▲
      đọc từ sau số 0 ──┘       └── đọc từ sau số 3
        (thẻ thứ nhất)            (vừa ra thang máy)
`),
    p('Until now, whoever was reading was also the one who kept the model running. Now there are two jobs. One **writer** per question: it talks to the model and appends to a list. Any number of **readers**: each has a finger on its place in the list and waits when it is at the end. The number of the place is the `id` of the event, and so `Last-Event-ID` is simply the place where the finger was.', 'Tới giờ, người đọc cũng chính là người giữ cho mô hình chạy. Nay tách thành hai việc. Mỗi câu hỏi có một **người viết**: nó nói chuyện với mô hình và ghi nối vào một danh sách. Còn **người đọc** thì bao nhiêu cũng được: mỗi người đặt ngón tay vào chỗ của mình trong danh sách, tới cuối thì chờ. Số thứ tự của chỗ đó là `id` của sự kiện, nên `Last-Event-ID` đơn giản là chỗ ngón tay đang đặt.'),
    h('2. The contract', '2. Hợp đồng'),
    p('A new folder, `uv run fresh.py 7-6-lab`, and one file, `main.py` with `app`. No database and no login; the answers live in memory, and you run a single process.', 'Một thư mục mới, `uv run fresh.py 7-6-lab`, và một tệp `main.py` có `app`. Không cơ sở dữ liệu, không đăng nhập; các câu trả lời nằm trong bộ nhớ, và bạn chạy đúng một tiến trình.'),
    bang([['Question', 'Câu hỏi'], ['Good answer', 'Câu trả lời tốt'], ['Refusals', 'Từ chối']],
      ['`GET /v1/health`', '`{"ok": true}`', ''],
      ['`POST /v1/answers` `{"text"}`', ['202 and `{"id"}`, at once; the writer is running', '202 và `{"id"}`, ngay lập tức; người viết đang chạy'], ['422: empty, or over 500 characters', '422: rỗng, hoặc hơn 500 ký tự']],
      ['`GET /v1/answers/{id}`', '`{"state", "text"}`', '404'],
      ['`GET /v1/answers/{id}/events`', ['the stream, from after `Last-Event-ID`', 'dòng chảy, tính từ sau `Last-Event-ID`'], ['404; 422 if the number is not a number or negative', '404; 422 nếu số đó không phải là số hoặc là số âm']],
      ['`DELETE /v1/answers/{id}`', ['204, also the second time', '204, bấm lần hai cũng vậy'], '404']),
    ul(['**`state`** is `writing`, `done`, `failed` or `stopped`; `text` is what has been written so far.', '**`state`** là `writing`, `done`, `failed` hoặc `stopped`; `text` là phần đã viết tới lúc này.'],
      ['**The events** are numbered 1, 2, 3 … without a gap. `word` with the word as `data`. At the end exactly one of `done` with `{"words": 15}` and `failed` with `{"reason": "…"}`, numbered as well.', '**Các sự kiện** đánh số 1, 2, 3 … không hở. `word` với `data` là từ đó. Cuối cùng có đúng một trong hai: `done` kèm `{"words": 15}`, hoặc `failed` kèm `{"reason": "…"}`, cũng được đánh số.'],
      ['**Whoever already has everything,** including the end, gets **204**. For `EventSource` that means: do not come back.', '**Ai đã có đủ mọi thứ,** kể cả sự kiện cuối, thì nhận **204**. Với `EventSource`, số đó nghĩa là: đừng quay lại nữa.'],
      ['**One question, one call to the model,** no matter how many people listen and how often they come back.', '**Một câu hỏi, một lần gọi mô hình,** dù bao nhiêu người nghe và quay lại bao nhiêu lần.']),
    h('3. When the writer stops', '3. Khi nào người viết dừng'),
    p('Three environment variables: `MODEL`, the address of the model (without it: `http://127.0.0.1:9000`), `GRACE` and `KEEP`, both in seconds (without them: 30 and 600). The model speaks as in Lesson 7.3:', 'Ba biến môi trường: `MODEL` là địa chỉ mô hình (không có thì `http://127.0.0.1:9000`), `GRACE` và `KEEP` đều tính bằng giây (không có thì 30 và 600). Mô hình nói như ở Bài 7.3:'),
    ma('text', `
POST {MODEL}/v1/complete  {"prompt": "⟦the question, unchanged|||câu hỏi, giữ nguyên⟧"}

data: {"text": "Đơn "}
data: {"stop": "end", "tokens": 15}
`, ''),
    bang([['What happens', 'Chuyện gì xảy ra'], ['The end', 'Kết thúc']],
      [['the model says `stop`, or 50 words are reached (then hang up)', 'mô hình nói `stop`, hoặc đủ 50 từ (khi đó cúp máy)'], '`done`'],
      [['the model answers something other than 200', 'mô hình trả mã khác 200'], '`failed`, `busy`'],
      [['nothing arrives from the model for one second', 'một giây không có gì tới từ mô hình'], '`failed`, `silent`'],
      [['the line ends without `stop`', 'đường dây hết mà không có `stop`'], '`failed`, `cut_off`'],
      [['nobody has listened for `GRACE` seconds, or nobody ever came', 'đã `GRACE` giây không có ai nghe, hoặc chưa từng có ai tới'], '`failed`, `stopped`'],
      ['`DELETE`', '`failed`, `stopped`']),
    ul(['In the last two cases `state` is `stopped`, and the line to the model is closed.', 'Ở hai trường hợp cuối, `state` là `stopped`, và đường dây tới mô hình được đóng.'],
      ['What has been written stays readable, whatever the end was. `KEEP` seconds after the end the answer is forgotten: 404.', 'Phần đã viết vẫn đọc được, dù kết thúc kiểu nào. Sau khi kết thúc `KEEP` giây thì câu trả lời bị quên: 404.'],
      ['The words of the exceptions stay in the log; outside there are only the four reasons.', 'Lời của các ngoại lệ ở lại trong nhật ký; ra ngoài chỉ có bốn lý do trên.']),
    h('4. The marker and the points', '4. Bộ chấm và thang điểm'),
    p('`check_lab7.py` starts your `main.py` itself, plays the model and the phone, and takes about half a minute.', '`check_lab7.py` tự bật `main.py` của bạn, đóng vai cả mô hình lẫn điện thoại, và mất chừng nửa phút.'),
    bang([['What', 'Phần'], ['Who marks', 'Ai chấm'], ['Points', 'Điểm']],
      [['Thirteen groups, 5 points each', 'Mười ba nhóm, mỗi nhóm 5 điểm'], '`check_lab7.py`', '65'],
      [['`web/index.html` with `EventSource`: a question, the words, a stop button. After F5 the same answer is there again (put the `id` into the address behind `#`)', '`web/index.html` dùng `EventSource`: ô hỏi, các từ hiện ra, nút dừng. Bấm F5 thì vẫn thấy lại câu trả lời đó (đặt `id` vào địa chỉ, sau dấu `#`)'], ['a person, who switches the Wi-Fi off and on', 'một người khác, tắt rồi bật Wi-Fi'], '15'],
      [['`test_lift.py`: a test of your own that turns red when a word is lost or doubled on coming back', '`test_lift.py`: một test của riêng bạn, đỏ lên khi quay lại mà mất hoặc lặp một từ'], ['a person', 'một người khác'], '10'],
      [['The code: are writer and reader separate? Is there one place only that ends an answer?', 'Phần mã: người viết và người đọc có tách nhau không? Có đúng một chỗ kết thúc câu trả lời không?'], ['a person', 'một người khác'], '10']),
    p(`How far to trust it: two solutions of different build (a common list with a bell and timers; a letterbox per reader and a cleaning loop) both get 65, and ${SO_LOI} mistakes that we planted ourselves, one after the other, all lose points. No stranger has tried it yet. It measures times; on a machine that is very busy a group may turn red for no reason. Then run it again.`, `Tin nó tới đâu: hai lời giải dựng khác kiểu nhau (một danh sách chung với cái chuông và hẹn giờ; mỗi người đọc một hòm thư và một vòng dọn dẹp) đều đủ 65 điểm, và ${SO_LOI} lỗi do chính chúng tôi cài vào lần lượt từng cái đều mất điểm. Chưa có người lạ nào thử nó. Nó có đo thời gian; máy đang quá bận thì một nhóm có thể đỏ oan. Khi đó hãy chạy lại.`),
    phaiRa(CHAM),
    bay(['the bell that nobody hears', 'cái chuông không ai nghe thấy'], 'The reader looks: nothing new. The writer appends a word and rings. Only now does the reader begin to wait, and it waits for ever, for the bell has already rung. Between “nothing new” and “I wait” there must be no `await`. In one event loop that is enough, since nobody else gets a turn there (Lesson 1.6).', 'Người đọc nhìn: chưa có gì mới. Người viết ghi một từ rồi rung chuông. Lúc này người đọc mới bắt đầu chờ, và nó chờ mãi, vì chuông đã rung mất rồi. Giữa “chưa có gì mới” và “tôi chờ đây” không được có chữ `await` nào. Trong một event loop thì vậy là đủ, vì ở khoảng đó không ai khác được tới lượt (Bài 1.6).'),
    h('Stuck?', 'Bí à?'),
    bang([['Red group', 'Nhóm đỏ'], ['Look at', 'Xem lại']],
      [['each word when it is spoken', 'từng từ ngay khi được nói'], ['do you collect first? `client.stream`, Lesson 7.3', 'bạn có gom trước không? `client.stream`, Bài 7.3']],
      [['404 and 422', '404 và 422'], ['check in a dependency, not inside the generator; Lesson 7.1, part 2', 'kiểm tra trong dependency, đừng để trong generator; Bài 7.1, mục 2']],
      [['gone after word 4', 'đi mất sau từ thứ 4'], ['the `id` is the place in the list; `Last-Event-ID: 4` begins with number 5', '`id` là chỗ trong danh sách; `Last-Event-ID: 4` thì bắt đầu từ số 5']],
      [['nobody listens', 'không ai nghe'], ['count the readers in `try … finally`; the last one to leave sets an alarm: `loop.call_later(GRACE, task.cancel)`', 'đếm người đọc trong `try … finally`; người cuối cùng đi ra thì đặt báo thức: `loop.call_later(GRACE, task.cancel)`']],
      [['back in time', 'quay lại kịp'], ['whoever comes in switches the alarm off: `.cancel()`', 'ai bước vào thì tắt báo thức: `.cancel()`']],
      [['the stop button', 'nút dừng'], ['`task.cancel()` raises `CancelledError` in the writer; that is where the last event is written', '`task.cancel()` ném `CancelledError` vào người viết; sự kiện cuối được ghi ở đó']],
      [['the model that never ends', 'mô hình nói mãi'], ['a `break` does not close the inner generator; `contextlib.aclosing` does', '`break` không đóng generator bên trong; `contextlib.aclosing` thì có']]),
    p('And with several processes, or if the answers have to survive a restart? Then the list moves out of memory: into a table with `answer_id`, `number`, `event`, or into a Redis stream. The contract stays the same, and that is the beauty of it.', 'Còn khi chạy nhiều tiến trình, hay khi câu trả lời phải sống qua lần khởi động lại? Khi đó danh sách dọn ra khỏi bộ nhớ: vào một bảng có `answer_id`, `number`, `event`, hoặc vào một stream của Redis. Hợp đồng vẫn y nguyên, và đó là cái hay của nó.'),
  ],
  lab: { phut: 180, viec: [
    ['Draw the list first, with one writer and two readers. Where does each of them wait?', 'Vẽ danh sách ra trước, với một người viết và hai người đọc. Mỗi người chờ ở chỗ nào?'],
    ['Build it without any stopping until the first seven groups are green.', 'Dựng phần chưa có chuyện dừng, tới khi bảy nhóm đầu xanh.'],
    ['Then the six ends in the table, one after the other.', 'Rồi tới sáu kiểu kết thúc trong bảng, từng cái một.'],
    ['Write the page and try it with the Wi-Fi switched off.', 'Viết trang web và thử lúc tắt Wi-Fi.'],
  ], dat: ['65 of 65 from the machine, and your page survives F5 and a lift.', 'đủ 65 trên 65 của máy, và trang của bạn sống qua F5 lẫn thang máy.'],
  giai: [p('One of many ways. The bell is an `asyncio.Event` that is thrown away after each ring; whoever waits holds the old one in their hand. There are two places where a timer can strike, and both only do `task.cancel()`: the end itself is written in `write` and nowhere else. And because a stop can come while the finished line is just being closed, `add` lets only the first end count.', 'Một trong nhiều cách. Cái chuông là một `asyncio.Event`, rung xong thì bỏ, thay cái mới; ai đang chờ thì cầm cái cũ trong tay. Có hai chỗ hẹn giờ có thể điểm, và cả hai chỉ gọi `task.cancel()`: sự kiện kết thúc được ghi trong `write`, không ở đâu khác. Và vì lệnh dừng có thể tới đúng lúc đang đóng đường dây của câu đã xong, `add` chỉ tính kết thúc đầu tiên.'), { ve: CHAM.ve }] },
  tu: [['resumable', 'Can be continued where it broke off.', 'Nối tiếp được từ chỗ bị đứt.', 'nối lại được'], ['grace period', 'The time you wait before you take somebody’s leaving seriously.', 'Khoảng thời gian bạn chờ trước khi coi là người ta đã đi thật.', 'thời gian chờ thêm'], ['fan-out', 'One source, many receivers.', 'Một nguồn, nhiều người nhận.', 'toả ra nhiều nơi']],
  chot: [['Separate the one who writes from those who read.', 'Tách người viết khỏi những người đọc.'], ['A number on every event, then coming back is easy.', 'Sự kiện nào cũng có số thì quay lại dễ dàng.'], ['Everything that is started needs somebody who ends it.', 'Thứ gì đã bật lên thì phải có người tắt nó.']],
  nguon: [['HTML standard: Last-Event-ID', ['Also says what 204 means.', 'Có nói cả ý nghĩa của số 204.'], 'https://html.spec.whatwg.org/multipage/server-sent-events.html#the-last-event-id-header'], ['Python: asyncio.Event', ['The bell.', 'Cái chuông.'], 'https://docs.python.org/3/library/asyncio-sync.html#event']],
  lien: [[['LLM Apps 3.4', 'LLM Apps 3.4'], ['Stopping a stream all the way to the model.', 'Dừng một dòng chảy tới tận mô hình.'], '/courses/llm-apps/learn?lessonSlug=llm-3-4-huy-stream']],
});

const B7 = quiz({
  so: '7.7', slug: 'fa-7-7-quiz', ten: ['Chapter 7 quiz', 'Kiểm tra Chương 7'],
  moTa: '10 câu: số 200 đã đi, bộ nhớ của tệp lớn, generator bị bỏ lại, dòng trống trong SSE, lỗi giữa dòng, mô hình nói cho phòng trống, EventSource quay lại mãi, nửa sự kiện, người ngủ gật trong phòng, và trang lạ mở WebSocket.',
  lead: ['Ten small situations on lines that stay open.', 'Mười tình huống nhỏ trên những đường dây để mở.'],
  tuKiem: [['My Lab 7 has 65 points, and I have tried the page with the Wi-Fi off.', 'Lab 7 của tôi được 65 điểm, và tôi đã thử trang web lúc tắt Wi-Fi.'], ['I can say for each of my streams who closes it, and when.', 'Với từng dòng chảy của mình, tôi nói được ai đóng nó và khi nào.'], ['I can explain why I take SSE here and a WebSocket there.', 'Tôi giải thích được vì sao chỗ này dùng SSE, chỗ kia dùng WebSocket.']],
  vt: [1, 3, 0, 2, 3, 1, 2, 0, 1, 2],
  cau: [
    [['A generator with `yield` raises `HTTPException(404)` before its first `yield`. What does the caller get?', 'Một generator có `yield` ném `HTTPException(404)` trước cả `yield` đầu tiên. Bên gọi nhận được gì?'], [['200, and then the line breaks', '200, rồi đường dây đứt'], ['404 with the usual body', '404 với phần thân như thường'], ['500, since a stream has no 404', '500, vì dòng chảy không có 404'], ['200 and an empty list', '200 và một danh sách rỗng']], ['The status has already gone out; check in a dependency. Lesson 7.1.', 'Mã trạng thái đã đi trước rồi; hãy kiểm tra trong dependency. Bài 7.1.']],
    [['An export of 100,000 lines yields each line on its own, in a `def` generator. What do you see?', 'Bản xuất 100.000 dòng `yield` từng dòng một, trong generator `def`. Bạn thấy gì?'], [['Little memory, but it takes very long', 'Ít bộ nhớ, nhưng rất lâu'], ['Much memory, but it is fast', 'Nhiều bộ nhớ, nhưng nhanh'], ['The first byte comes only at the end', 'Byte đầu tiên tới cuối mới tới'], ['The lines arrive in a mixed order', 'Các dòng tới nơi bị lộn xộn']], ['Each `yield` is a trip to a thread; pack a thousand lines together. Lesson 7.1.', 'Mỗi `yield` là một chuyến sang luồng khác; hãy gói một nghìn dòng lại. Bài 7.1.']],
    [['The listener leaves. The stream comes from a `def` generator with an open file in `with`. When is the file closed?', 'Người nghe bỏ đi. Dòng chảy đến từ một generator `def` có tệp đang mở trong `with`. Khi nào tệp được đóng?'], [['Some time, when Python tidies its memory', 'Một lúc nào đó, khi Python dọn bộ nhớ'], ['At once, with the connection', 'Ngay lập tức, cùng với kết nối'], ['After 15 seconds, with the next ping', 'Sau 15 giây, ở lần ping kế tiếp'], ['Never, not even at the end of the program', 'Không bao giờ, kể cả khi chương trình kết thúc']], ['`async def` is cancelled at its next `await`; `def` just lies there. Lesson 7.1.', '`async def` bị huỷ ở `await` kế tiếp; `def` thì nằm lại đó. Bài 7.1.']],
    [['What tells the browser that an SSE event is complete?', 'Điều gì báo cho trình duyệt rằng một sự kiện SSE đã trọn vẹn?'], [['An empty line', 'Một dòng trống'], ['The word `end:`', 'Từ khoá `end:`'], ['The end of the network packet', 'Hết gói tin mạng'], ['The next `event:`', 'Chữ `event:` kế tiếp']], ['The full stop of the telegram. Lesson 7.2.', 'Dấu chấm hết của bức điện. Bài 7.2.']],
    [['Your SSE generator fails after ten events. What should the reader get?', 'Generator SSE của bạn hỏng sau mười sự kiện. Người đọc nên nhận được gì?'], [['An event `failed` that you send yourself', 'Một sự kiện `failed` do chính bạn gửi'], ['The status 500, FastAPI does that', 'Mã 500, FastAPI lo việc đó'], ['The text of the exception as `data:`', 'Lời của ngoại lệ, đặt trong `data:`'], ['Nothing, the browser reports it by itself', 'Không gì cả, trình duyệt tự báo']], ['Catch it inside the generator; the details go into the log. Lesson 7.2.', 'Bắt lỗi ngay trong generator; chi tiết đi vào nhật ký. Bài 7.2.']],
    [['Someone closes the page in the middle of a long answer. How do you find out whether the model really stops?', 'Có người đóng trang giữa một câu trả lời dài. Làm sao biết mô hình có dừng thật không?'], [['Check token usage over time', 'Theo dõi mức dùng token'], ['Look whether the page shows new words', 'Xem trang có hiện từ mới không'], ['Look for status 499 in the log', 'Tìm mã 499 trong nhật ký'], ['It always stops, the line is closed', 'Nó luôn dừng, vì đường dây đã đóng']], ['Only the bill knows. Lesson 7.3.', 'Chỉ hoá đơn mới biết. Bài 7.3.']],
    [['A finished stream closes the connection, without a last event. What does `EventSource` do?', 'Dòng chảy xong thì đóng kết nối, không có sự kiện cuối. `EventSource` làm gì?'], [['It reconnects automatically', 'Tự kết nối lại'], ['It fires the event `done`', 'Nó phát sự kiện `done`'], ['It closes, everything is fine', 'Nó đóng lại, mọi thứ ổn'], ['It throws an exception in the page', 'Nó ném ngoại lệ trong trang']], ['Send `done` and call `close()`; or answer 204. Lessons 7.2 and 7.4.', 'Gửi `done` rồi gọi `close()`; hoặc trả 204. Bài 7.2 và 7.4.']],
    [['With `fetch`, `reader.read()` gives you `event: word\\ndata: "Hu`. What do you do with it?', 'Khi dùng `fetch`, `reader.read()` đưa cho bạn `event: word\\ndata: "Hu`. Bạn làm gì với nó?'], [['Keep it and put the next piece behind it', 'Giữ lại và nối mẩu sau vào'], ['Show `Hu`, the rest will come', 'Hiện `Hu`, phần còn lại sẽ tới'], ['Throw it away, it is damaged', 'Vứt đi, nó bị hỏng'], ['Ask the server for the event again', 'Hỏi lại máy chủ sự kiện đó']], ['A piece is not an event. Lesson 7.4.', 'Một mẩu không phải một sự kiện. Bài 7.4.']],
    [['In a WebSocket room one phone is in a tunnel. `for other in sockets: await other.send_text(…)`. What happens to the others?', 'Trong một phòng WebSocket, một chiếc điện thoại đang ở trong hầm. `for other in sockets: await other.send_text(…)`. Những người khác ra sao?'], [['They wait along with it', 'Họ phải chờ theo'], ['They notice nothing', 'Họ không thấy gì khác'], ['They are thrown out of the room', 'Họ bị đẩy khỏi phòng'], ['They get each message twice', 'Họ nhận mỗi tin hai lần']], ['A letterbox for each person. Lesson 7.5.', 'Mỗi người một hòm thư. Bài 7.5.']],
    [['A foreign page opens a WebSocket to your server, the browser adds the login cookie. What keeps it out?', 'Một trang lạ mở WebSocket tới máy chủ của bạn, trình duyệt gắn kèm cookie đăng nhập. Điều gì chặn được nó?'], [['An Origin allowlist', 'Danh sách Origin cho phép'], ['The CORS middleware', 'Middleware CORS'], ['`HttpOnly` on the cookie', '`HttpOnly` trên cookie'], ['Using `wss://` instead of `ws://`', 'Dùng `wss://` thay cho `ws://`']], ['CORS does not apply to WebSockets. Lesson 7.5.', 'CORS không áp dụng cho WebSocket. Bài 7.5.']],
  ],
});

export default [B6, B7];
