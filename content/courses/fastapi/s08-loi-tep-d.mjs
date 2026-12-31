/** Chương 8, Bài 8.6: cache với Redis. Mọi output chạy thật (30/12/2026): redis-py 8.2.1, fakeredis 2.42.1 làm máy Redis để tập (tệp cho sẵn shelf.py). */
import { bai, h, p, ul, bang, bay, kexau, chay, ma } from './_chung.mjs';
import MA from './_ma.mjs';

const B6 = bai({
  so: '8.6', slug: 'fa-8-6-cache-redis', ten: ['Caching with Redis: response caching, invalidation and caching LLM answers', 'Cache với Redis: cache phản hồi, xoá cache đúng lúc và cache câu trả lời LLM'],
  h2: ['The note next to the telephone', 'Mẩu giấy cạnh điện thoại'],
  moTa: 'Con số tính mất nửa giây, hỏi một nghìn lần mỗi phút: ghi ra giấy là xong. Rồi tới ba chuyện khó: xoá mẩu giấy mà vẫn ra số cũ, năm mươi người cùng đi đếm một lúc, và Redis sập. Cuối cùng là cache câu trả lời của mô hình, nơi thiếu một chữ trong khoá là khách này đọc thư của khách kia.',
  lead: ['“How many parcels are out in Hue?” The dispatcher counts through the shelves, half a minute. Two minutes later the next one asks the same. After the third time she writes the number on a note and puts it next to the telephone. That is a cache. From now on she is fast, and from now on there is a new question which did not exist before: **is the note still right?**', '“Ở Huế còn bao nhiêu kiện đang đi giao?” Chị điều phối đi đếm dọc các kệ, mất nửa phút. Hai phút sau lại có người hỏi y như vậy. Tới lần thứ ba chị ghi con số ra giấy, đặt cạnh điện thoại. Đó là cache. Từ giờ chị trả lời rất nhanh, và từ giờ có một câu hỏi mới mà trước đó không hề có: **mẩu giấy còn đúng không?**'],
  khoi: [
    h('1. Look first, then count', '1. Nhìn giấy trước, rồi mới đếm'),
    p('The note has to lie where all workers can see it, so not in a dictionary of one process. The usual place is **Redis**, a database that keeps everything in memory and can let entries expire by itself. You do not have to install one for this lesson: the ready-made `shelf.py` starts a small imitation (`fakeredis`) that speaks the same language. The code that talks to it is the real one.', 'Mẩu giấy phải nằm ở chỗ mọi worker đều nhìn thấy, vậy không phải trong dictionary của một tiến trình. Chỗ quen thuộc là **Redis**, một cơ sở dữ liệu giữ mọi thứ trong bộ nhớ và biết tự cho mục hết hạn. Bài này bạn không phải cài gì: tệp cho sẵn `shelf.py` bật một bản mô phỏng nhỏ (`fakeredis`) nói đúng ngôn ngữ đó. Còn mã nói chuyện với nó là mã thật.'),
    ma('python', MA['shelf.py'].ma, 'shelf.py'),
    p('The pattern is called **cache-aside**: look at the note; if there is one, use it; if not, do the work and write a new one. `ex=60` is its lifetime (TTL, time to live):', 'Khuôn này tên là **cache-aside**: nhìn mẩu giấy; có thì dùng; không có thì làm việc rồi ghi tờ mới. `ex=60` là tuổi thọ của nó (TTL, time to live):'),
    chay({ id: '8-6-dung', o: '8-6-board', motLan: true, co: ['world.py', 'shelf.py'], app: 'main:app', tep: { 'main.py': `
import asyncio
import json
import time
from collections import Counter
from contextlib import asynccontextmanager

import redis.asyncio as redis
from fastapi import FastAPI, Response

import shelf
from world import parcels

store = redis.from_url(shelf.URL, decode_responses=True)


@asynccontextmanager
async def lifespan(app: FastAPI):
    shelf.start()  # ⟦only for practising; a real Redis runs by itself|||chỉ để tập; Redis thật tự chạy riêng⟧
    yield
    await store.aclose()


app = FastAPI(lifespan=lifespan)


async def count(depot: str) -> dict[str, int]:
    await asyncio.sleep(0.5)  # ⟦in the place of a heavy query|||đóng vai một câu truy vấn nặng⟧
    ours = [p for p in parcels().values() if p["depot"] == depot]
    return dict(sorted(Counter(p["status"] for p in ours).items()))


@app.get("/board/{depot}")
async def board(depot: str, response: Response) -> dict[str, int]:
    start = time.perf_counter()
    key = f"tradon:board:{depot}"
    note = await store.get(key)
    if note is None:
        numbers = await count(depot)
        await store.set(key, json.dumps(numbers), ex=60)
    else:
        numbers = json.loads(note)
    response.headers["x-cache"] = "miss" if note is None else "hit"
    response.headers["x-took"] = f"{(time.perf_counter() - start) * 1000:.1f} ms"
    return numbers
`, 'look.py': `
import httpx2

for depot in ("HUE", "HUE", "HUE", "HN"):
    answer = httpx2.get(f"http://127.0.0.1:8000/board/{depot}")
    print(answer.headers["x-cache"], answer.headers["x-took"], answer.json())
` }, lenh: 'uv run look.py' }),
    p('These milliseconds were measured with the **pretend Redis** that comes with the lesson, in the same process and on the same machine. A real one is reached over the network and will show other numbers. What matters is the order of magnitude: half a second of counting against one short question to Redis. To try it with a real Redis, set `REDIS_URL` as `shelf.py` says; we have not run that here.', 'Mấy con số mili giây này đo với **Redis giả** đi kèm bài học, chạy ngay trong cùng tiến trình, cùng một máy. Redis thật thì phải qua mạng, con số sẽ khác. Thứ đáng nhìn là độ chênh: nửa giây đi đếm so với một câu hỏi ngắn tới Redis. Muốn thử với Redis thật thì đặt `REDIS_URL` như `shelf.py` dặn; ở đây chúng tôi chưa chạy cách đó.'),
    p('**hit** means found, **miss** means not there. The name of the key follows a fixed plan, from the large to the small: whose program, what, which one. And think about the lifetime as a promise: “this figure may be up to 60 seconds old”. For a board on the wall that is fine. For the amount a driver has to collect it is not, and then you do not cache at all.', '**hit** là tìm thấy, **miss** là không có. Tên khoá đi theo một quy ước cố định, từ lớn tới nhỏ: chương trình nào, cái gì, cụ thể là cái nào. Và hãy xem tuổi thọ là một lời hứa: “con số này có thể cũ tới 60 giây”. Với bảng treo tường thì được. Với số tiền tài xế phải thu thì không, và khi đó bạn đừng cache.'),
    h('2. Threw it away, and it is still old', '2. Vứt đi rồi mà vẫn cũ'),
    p('Whoever cannot wait 60 seconds throws the note away as soon as something changes: `delete` after the commit. That is right, and it still leaves a gap. Somebody may just have been on the way back with the old number:', 'Ai không chờ được 60 giây thì vứt mẩu giấy đi ngay khi có thay đổi: `delete` sau khi commit. Như vậy là đúng, mà vẫn còn một kẽ hở. Có thể lúc đó ai đó đang trên đường quay về với con số cũ:'),
    chay({ id: '8-6-dua', o: '8-6-race', co: ['shelf.py'], tep: { 'race.py': `
import asyncio

import redis.asyncio as redis

import shelf

store = redis.from_url(shelf.URL, decode_responses=True)
on_truck = 7


async def count() -> int:
    number = on_truck  # ⟦the database has answered …|||cơ sở dữ liệu trả lời rồi …⟧
    await asyncio.sleep(0.2)  # ⟦… and the answer is on its way|||… và câu trả lời đang trên đường về⟧
    return number


async def read_plain():
    await store.set("board:HUE", await count(), ex=60)


async def change_plain():
    await store.delete("board:HUE")


async def read_numbered():
    edition = await store.get("edition:HUE") or 0  # ⟦BEFORE counting|||TRƯỚC khi đếm⟧
    await store.set(f"board:HUE:{edition}", await count(), ex=60)


async def change_numbered():
    await store.incr("edition:HUE")


async def current_note():
    edition = await store.get("edition:HUE") or 0
    return await store.get(f"board:HUE:{edition}")


async def story():
    global on_truck
    reader = asyncio.create_task(read_plain())
    await asyncio.sleep(0.1)
    on_truck = 8
    await change_plain()
    await reader
    print("thrown away:   really", on_truck, "note", await store.get("board:HUE"))

    reader = asyncio.create_task(read_numbered())
    await asyncio.sleep(0.1)
    on_truck = 9
    await change_numbered()
    await reader
    print("new edition:   really", on_truck, "note", await current_note())
    await read_numbered()
    print("next reader:   really", on_truck, "note", await current_note())


shelf.start()
asyncio.run(story())
` }, lenh: 'uv run race.py' }),
    p('In the first story the wrong 7 stays for a whole minute, although the change was properly announced. In the second, the reader notes the number of the edition **before** counting. Its 8 lands in edition 0, which nobody opens any more. Old editions disappear by themselves, thanks to the TTL. That is why there is always a lifetime, even if you throw away by hand: it is the net under everything you forget. More on this gap: [Redis 6.4](/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan).', 'Ở câu chuyện đầu, con số 7 sai nằm đó suốt một phút, dù thay đổi đã được báo đàng hoàng. Ở câu chuyện thứ hai, người đọc ghi lại số của ấn bản (edition) **trước khi** đếm. Con số 8 của họ rơi vào ấn bản 0, thứ chẳng còn ai mở. Ấn bản cũ tự biến mất nhờ TTL. Vì vậy lúc nào cũng đặt tuổi thọ, kể cả khi bạn tự tay vứt: nó là tấm lưới đỡ mọi thứ bạn quên. Đọc thêm về kẽ hở này: [Redis 6.4](/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan).'),
    h('3. Fifty go off to count', '3. Năm mươi người cùng đi đếm'),
    p('A popular note expires, and in the same second fifty people ask. All of them see nothing, all of them count. This is a **stampede**, and it hits the database exactly when there is most going on. The cure: one takes the pencil, the others wait beside the telephone. The pencil is a key that only one can create, `SET … NX`:', 'Mẩu giấy ai cũng cần vừa hết hạn, và đúng giây đó năm mươi người hỏi. Ai cũng thấy trống, ai cũng đi đếm. Đó là **giẫm đạp** (stampede), và nó đánh vào cơ sở dữ liệu đúng lúc đông nhất. Cách chữa: một người cầm bút, những người khác đứng chờ cạnh điện thoại. Cây bút là một khoá mà chỉ một người tạo được, `SET … NX`:'),
    chay({ id: '8-6-dam', o: '8-6-herd', co: ['shelf.py'], tep: { 'herd.py': `
import asyncio
import secrets
from contextlib import suppress

import redis.asyncio as redis

import shelf

store = redis.from_url(shelf.URL, decode_responses=True)
PENCIL = "board:pencil"
counted = 0


async def count() -> int:
    global counted
    counted += 1
    await asyncio.sleep(0.3)
    return 7


async def plain() -> int:
    note = await store.get("plain")
    if note is None:
        note = await count()
        await store.set("plain", note, ex=60)
    return int(note)


async def put_back(mine: str) -> None:
    async with store.pipeline() as line:
        await line.watch(PENCIL)  # ⟦touched by somebody from here on: no delete|||từ đây có ai đụng vào thì không xoá⟧
        if await line.get(PENCIL) == mine:
            line.multi()
            line.delete(PENCIL)
            with suppress(redis.WatchError):
                await line.execute()


async def with_pencil() -> int:
    mine = secrets.token_hex(8)  # ⟦my mark on the pencil|||dấu riêng của tôi trên cây bút⟧
    for _ in range(100):
        pencil = await store.set(PENCIL, mine, nx=True, ex=10)
        note = await store.get("board")  # ⟦look AFTER reaching for the pencil|||nhìn SAU khi với lấy bút⟧
        if note is None and pencil:
            note = await count()
            await store.set("board", note, ex=60)
        if pencil:
            await put_back(mine)
        if note is not None:
            return int(note)
        await asyncio.sleep(0.05)
    return await count()  # ⟦waited for five seconds: do it yourself|||chờ năm giây rồi: tự làm vậy⟧


async def story():
    global counted
    for ask in (plain, with_pencil):
        counted = 0
        seen = set(await asyncio.gather(*(ask() for _ in range(50))))
        print(f"{ask.__name__:<12} {counted:>2} times counted, answers {seen}")


shelf.start()
asyncio.run(story())
` }, lenh: 'uv run herd.py' }),
    p('The pencil has a lifetime too (`ex=10`), because its owner may die with it in his hand. But then somebody slow may come back when the pencil has long expired and is in the hand of the next one, and a plain `delete` would take it from him. That is why everyone writes a mark of their own on it, and `put_back` only deletes a pencil with that mark; comparing and deleting count as **one** step thanks to `watch`. (On a real Redis, `store.lock("board:pencil", timeout=10)` from redis-py does the same.) And the note is looked at **after** reaching for the pencil. The other way round, somebody sees an empty desk, meanwhile the first one finishes and puts the pencil back, and the second takes it and counts once more. Two more ways, for very large sites: [Redis 6.3](/courses/redis/learn?lessonSlug=rd-6-3-giam-dap).', 'Cây bút cũng có tuổi thọ (`ex=10`), vì người cầm có thể chết khi bút còn trong tay. Nhưng thế thì có người làm chậm, quay lại lúc bút đã hết hạn và đang ở tay người sau, mà một lệnh `delete` trơn sẽ giật mất bút của người đó. Vì vậy ai cũng ghi dấu riêng lên bút, và `put_back` chỉ xoá cây bút mang đúng dấu đó; nhờ `watch` mà so và xoá được tính là **một** bước. (Với Redis thật, `store.lock("board:pencil", timeout=10)` của redis-py làm đúng việc này.) Và phải nhìn mẩu giấy **sau khi** với lấy bút. Làm ngược lại thì có người thấy bàn trống, đúng lúc đó người thứ nhất làm xong và trả bút, người thứ hai cầm lên và đếm thêm lần nữa. Còn hai cách nữa cho trang rất lớn: [Redis 6.3](/courses/redis/learn?lessonSlug=rd-6-3-giam-dap).'),
    bay(['the cache as a new way to die', 'cache thành thêm một cách để chết'], 'Redis is down, and your route answers 500, although the database is in perfect health. A cache is a help, not a condition: catch `redis.RedisError`, count yourself, and give the connection a short deadline (`socket_connect_timeout=0.2, socket_timeout=0.2`), otherwise every request hangs before it notices. The second surprise comes with a crowd: from its 101st connection on, the client of today reports `Too many connections` instead of waiting. With `redis.BlockingConnectionPool.from_url(…)` the call waits in line. And test once what happens to your database **without** the cache; if it cannot bear that, the note has long become a load-bearing wall.', 'Redis sập, và đường của bạn trả 500, dù cơ sở dữ liệu vẫn khoẻ mạnh. Cache là người giúp việc, không phải điều kiện: bắt `redis.RedisError`, tự đi đếm, và cho kết nối một thời hạn ngắn (`socket_connect_timeout=0.2, socket_timeout=0.2`), không thì yêu cầu nào cũng treo một lúc rồi mới biết. Bất ngờ thứ hai đến khi đông người: từ kết nối thứ 101, client hiện nay báo `Too many connections` chứ không chờ. Dùng `redis.BlockingConnectionPool.from_url(…)` thì lời gọi sẽ xếp hàng. Và hãy thử một lần xem cơ sở dữ liệu ra sao khi **không có** cache; nếu nó không chịu nổi thì mẩu giấy đã thành bức tường chịu lực từ lâu rồi.'),
    h('4. Notes with answers of the model', '4. Mẩu giấy ghi câu trả lời của mô hình'),
    p('An answer of a language model takes seconds and costs money, and people ask the same things: “Where is my parcel?” An ideal case for a cache, and the most dangerous one. What the key does **not** contain, the cache regards as irrelevant. Three keys, two customers, a pretend model:', 'Câu trả lời của mô hình ngôn ngữ mất vài giây và tốn tiền, mà người ta thì hỏi những câu giống nhau: “Hàng của tôi đâu rồi?” Trường hợp lý tưởng cho cache, và cũng nguy hiểm nhất. Thứ gì **không** nằm trong khoá thì cache coi như không quan trọng. Ba kiểu khoá, hai khách hàng, một mô hình giả:'),
    chay({ id: '8-6-llm', o: '8-6-answers', co: ['shelf.py'], tep: { 'answers.py': `
import asyncio
import hashlib
import json

import redis.asyncio as redis

import shelf

store = redis.from_url(shelf.URL, decode_responses=True)
MODEL, PROMPT = "sao-mai-small", "v3"
paid = 0


async def model(facts: dict, question: str) -> str:
    """⟦a pretend model: it only puts the facts into a sentence|||mô hình giả: nó chỉ đặt dữ kiện vào câu⟧"""
    global paid
    paid += 1
    return f"{facts['name']}, {facts['code']} goes to {facts['address']}."


def careless(facts: dict, question: str) -> list:
    return [question]


def exact(facts: dict, question: str) -> list:
    return [MODEL, PROMPT, facts, question]


def tidy(facts: dict, question: str) -> list:
    question = " ".join(question.lower().split()).rstrip("?!. ")
    return [MODEL, PROMPT, facts, question]


async def answer(facts: dict, question: str, parts) -> str:
    text = json.dumps(parts(facts, question), sort_keys=True, ensure_ascii=False)
    key = f"{parts.__name__}:{hashlib.sha256(text.encode()).hexdigest()}"
    note = await store.get(key)
    if note is None:
        note = await model(facts, question)
        await store.set(key, note, ex=3600)
    return note


AN = {"name": "An", "code": "SM-2001", "address": "12 Lime Lane"}
BO = {"name": "Bo", "code": "SM-2052", "address": "7 Rose Road"}
ASKED = [(AN, "Where is my parcel?"), (BO, "Where is my parcel?")]
ASKED += [(BO, "where is  my parcel"), (BO, "Where is my parcel?")]


async def story():
    global paid
    for parts in (careless, exact, tidy):
        paid = 0
        for facts, question in ASKED[:2]:
            print(f"{facts['name']} reads:", await answer(facts, question, parts))
        for facts, question in ASKED[2:]:
            await answer(facts, question, parts)
        print(f"-- {parts.__name__}: 4 questions, {paid} paid for")


shelf.start()
asyncio.run(story())
` }, lenh: 'uv run answers.py' }),
    ul(['Into the key belongs **everything the answer depends on**: the model, the version of your prompt, the facts, the question. If An moves, the address in the facts is different, and the old note simply is not found any more; you do not even have to throw it away. But that only holds for what is **in** the facts: our example does not contain the status, so an answer that mentions the status needs it in there as well.', 'Trong khoá phải có **mọi thứ mà câu trả lời phụ thuộc vào**: mô hình, phiên bản prompt, dữ kiện, câu hỏi. An đổi địa chỉ thì dữ kiện khác đi, và mẩu giấy cũ đơn giản là không được tìm thấy nữa; bạn còn chẳng phải vứt nó. Nhưng chỉ đúng với thứ **có** trong dữ kiện: ví dụ này chưa có trạng thái đơn, nên câu trả lời nào nhắc tới trạng thái thì phải đưa cả trạng thái vào.'],
      ['Do not cache what was broken off or failed: half an answer, served for an hour, is worse than a second attempt.', 'Đừng cache câu bị đứt giữa chừng hay bị lỗi: nửa câu trả lời mà phát đi suốt một giờ thì tệ hơn là hỏi lại lần nữa.'],
      ['There are also caches that find “similar” questions by their meaning. “Can I still cancel?” and “Can I no longer cancel?” are very similar. Only with measurements, never for anything that concerns one person.', 'Cũng có loại cache tìm câu hỏi “na ná” theo nghĩa. “Tôi còn huỷ được không?” và “Tôi hết huỷ được rồi à?” rất giống nhau. Chỉ dùng khi đã đo đạc, và không bao giờ dùng cho chuyện của riêng một người.']),
    kexau('The first two lines of the output are no invented horror: Bo reads the name and the address of An. Nobody has broken in, the program itself has handed it over, and it does so to everybody who asks the same question. The same happens one floor further out: if your answer passes a CDN or the cache of a company network, **that** one also has a key, usually only the address. `GET /me` with `Cache-Control: public`, and the next one sees the profile of the previous one.\nDefence: ask of every key “who may see this?”, and if the answer is not “everybody”, then the person belongs in it. Write `Cache-Control: private, no-store` on personal answers yourself, do not leave it to chance. And save as JSON, not with `pickle`: whoever can write into your Redis could otherwise let your server run any code the moment it reads the note.', 'Hai dòng đầu của output không phải chuyện bịa để doạ: Bo đọc được tên và địa chỉ của An. Chẳng ai đột nhập cả, chính chương trình đưa ra, và nó đưa cho bất kỳ ai hỏi đúng câu đó. Ra ngoài thêm một tầng cũng vậy: câu trả lời của bạn đi qua CDN hay bộ đệm của mạng công ty thì **nó** cũng có khoá, thường chỉ là địa chỉ. `GET /me` mà mang `Cache-Control: public` là người sau thấy hồ sơ của người trước.\nCách phòng: với mỗi khoá hãy hỏi “ai được xem cái này?”, và nếu câu trả lời không phải “mọi người” thì phải có người đó trong khoá. Tự tay ghi `Cache-Control: private, no-store` lên các câu trả lời riêng tư, đừng phó mặc. Và lưu bằng JSON, đừng dùng `pickle`: không thì ai ghi được vào Redis của bạn là khiến máy chủ chạy mã tuỳ ý ngay lúc nó đọc mẩu giấy.'),
  ],
  lab: { phut: 80, viec: [
    ['Build a cache that the whole project can use. In `cached.py`: a class `Cache(store, name)` with `await cache.get_or_make(key, make, seconds=60)`. `make` is a function without parameters that has to be awaited; what it returns can be written as JSON. The note lies under `name:key`.', 'Dựng một cái cache cho cả dự án dùng chung. Trong `cached.py`: lớp `Cache(store, name)` có `await cache.get_or_make(key, make, seconds=60)`. `make` là một hàm không tham số, phải await; thứ nó trả về ghi được thành JSON. Mẩu giấy nằm ở khoá `name:key`.'],
    ['Fifty at once: `make` runs a single time. If it takes longer than two seconds, whoever is waiting does the work himself.', 'Năm mươi người cùng lúc: `make` chỉ chạy một lần. Nếu nó lâu hơn hai giây thì ai đang chờ sẽ tự làm lấy.'],
    ['“There is no such parcel” (`None`) is an answer as well and gets a note, but one that lasts 5 seconds at most. Otherwise a stranger only needs to ask for invented codes, and each one goes through to the database.', '“Không có đơn đó” (`None`) cũng là một câu trả lời và cũng được ghi giấy, nhưng tờ đó sống tối đa 5 giây. Không thì người lạ chỉ việc hỏi mã bịa, và lần nào cũng lọt tới cơ sở dữ liệu.'],
    ['If `make` raises an exception, nothing is noted, the pencil is back at once, and the next one tries for himself. Only ever put back your **own** pencil: whoever took longer than its 10 seconds must not delete the one of his successor.', '`make` ném ngoại lệ thì không ghi gì cả, bút được trả lại ngay, và người kế tiếp tự thử. Chỉ trả cây bút **của mình**: ai làm lâu hơn 10 giây tuổi thọ của bút thì không được xoá nhầm bút của người sau.'],
    ['If Redis is away, whether before, or while `make` is running, there is still an answer.', 'Redis đi vắng, dù từ trước hay ngay trong lúc `make` đang chạy, thì vẫn có câu trả lời.'],
  ], dat: ['`try_it.py` gives the output below.', '`try_it.py` ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '8-6-lab', o: '8-6-lab', co: ['shelf.py'], tep: { 'cached.py': `
import asyncio
import json
import secrets
from collections.abc import Awaitable, Callable
from contextlib import suppress

from redis import RedisError, WatchError


class Cache:
    def __init__(self, store, name: str):
        self.store, self.name = store, name

    async def put_back(self, pencil: str, mark: str) -> None:
        """⟦Only our own: if it has expired, it may be somebody else's by now.|||Chỉ bút của mình: bút hết hạn thì giờ có thể là của người khác.⟧"""
        async with self.store.pipeline() as line:
            await line.watch(pencil)
            if await line.get(pencil) == mark:
                line.multi()
                line.delete(pencil)
                with suppress(WatchError):
                    await line.execute()

    async def get_or_make(
        self, key: str, make: Callable[[], Awaitable], seconds: int = 60
    ):
        note, pencil = f"{self.name}:{key}", f"{self.name}:{key}:pencil"
        mark, mine = secrets.token_hex(8), False
        try:
            for _ in range(40):
                mine = await self.store.set(pencil, mark, nx=True, ex=10)
                text = await self.store.get(note)
                if text is not None:
                    if mine:
                        await self.put_back(pencil, mark)
                    return json.loads(text)
                if mine:
                    break
                await asyncio.sleep(0.05)
        except RedisError:
            mine = False
        try:
            value = await make()
            if value is None:
                seconds = min(seconds, 5)
            with suppress(RedisError):
                await self.store.set(note, json.dumps(value), ex=seconds)
            return value
        finally:
            if mine:
                with suppress(RedisError):
                    await self.put_back(pencil, mark)
`, 'try_it.py': `
#---
import asyncio
import time

import redis.asyncio as redis

import shelf
from cached import Cache

FAST = {"socket_connect_timeout": 0.2, "socket_timeout": 0.2, "retry": None}
store = redis.from_url(shelf.URL, decode_responses=True, **FAST)
away = redis.from_url("redis://127.0.0.1:1/0", decode_responses=True, **FAST)
cache = Cache(store, "tradon")
made = 0


def maker(value, seconds=0.0, error=None):
    async def make():
        global made
        made += 1
        await asyncio.sleep(seconds)
        if error:
            raise error
        return value

    return make


async def tell(what, *asked):
    global made
    made = 0
    start = time.perf_counter()
    answers = await asyncio.gather(*asked, return_exceptions=True)
    shown = sorted({repr(answer) for answer in answers})
    late = " (took too long)" if time.perf_counter() - start > 5 else ""
    print(f"{what:<18} made {made}, answers {', '.join(shown)}{late}")


async def story():
    get = cache.get_or_make
    board = maker({"on_truck": 7}, 0.3)
    await tell("fifty at once", *(get("board", board) for _ in range(50)))
    await tell("and afterwards", *(get("board", board) for _ in range(50)))
    print("lasts", await store.ttl("tradon:board"), "s, keys", await store.keys())

    for value in (None, 0, [], False):
        key = f"empty {value}"
        await get(key, maker(value))
        await tell(f"noted: {value}", get(key, maker("again?")))
    print("None lasts", await store.ttl("tradon:empty None"), "s")

    trouble = maker(None, 0.1, ValueError("database down"))
    await tell("make fails", get("bad", trouble))
    await tell("the next one", get("bad", maker("fine")))
    await tell("slow, 2.5 s", *(get("slow", maker("late", 2.5)) for _ in range(3)))

    async def too_long():  # ⟦meanwhile our pencil expires, the next one takes it|||trong lúc đó bút hết hạn, người sau cầm lên⟧
        for key in await store.keys("*sleepy*"):
            await store.set(key, "somebody else", ex=10)
        return "done"

    await get("sleepy", too_long)
    left = [await store.get(key) for key in await store.keys("*sleepy*")]
    print("their pencil      ", "stays" if "somebody else" in left else "gone!")

    nobody = Cache(away, "tradon")
    await tell("Redis is away", nobody.get_or_make("board", board))

    async def pull_the_plug():
        global made
        made += 1
        store.connection_pool = away.connection_pool
        return "made anyway"

    await tell("goes meanwhile", get("plug", pull_the_plug))


shelf.start()
asyncio.run(story())
` }, lenh: 'uv run try_it.py' })] },
  tu: [['cache', 'A copy of a result, kept so that you need not work it out again.', 'Bản sao của một kết quả, giữ lại để khỏi phải tính lần nữa.'], ['hit / miss', 'Found in the cache / not found.', 'Có trong cache / không có.'], ['TTL', 'How long an entry lives.', 'Một mục sống được bao lâu.'], ['invalidation', 'To declare an old copy worthless.', 'Tuyên bố bản sao cũ không còn giá trị.', 'làm mất hiệu lực'], ['cache stampede', 'Many find it empty at the same moment, and all do the work.', 'Nhiều người cùng thấy trống một lúc, và ai cũng đi làm.', 'giẫm đạp']],
  chot: [['A cache gives you speed and a new question: is it still right?', 'Cache cho bạn tốc độ và một câu hỏi mới: nó còn đúng không?'], ['Everything the answer depends on belongs in the key, the person first of all.', 'Mọi thứ câu trả lời phụ thuộc vào đều phải nằm trong khoá, trước hết là con người.'], ['Without the cache slower, but never broken.', 'Không có cache thì chậm hơn, nhưng không bao giờ hỏng.']],
  nguon: [['redis-py: asyncio', ['The client from this lesson.', 'Client dùng trong bài.'], 'https://redis.io/docs/latest/develop/clients/redis-py/'], ['Redis: SET', ['`NX`, `EX` and the other options.', '`NX`, `EX` và các tuỳ chọn khác.'], 'https://redis.io/docs/latest/commands/set/'], ['Redis 6.1', ['Four patterns of caching compared.', 'So sánh bốn khuôn cache.'], '/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon'], ['MDN: Cache-Control', ['`private`, `no-store` and what they really mean.', '`private`, `no-store` và nghĩa thật của chúng.'], 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control']],
});

export default [B6];
